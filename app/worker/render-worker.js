// Shorts Studio render worker. Runs as a separate Node process (Electron with ELECTRON_RUN_AS_NODE=1),
// one process per task, so a crashed or out-of-memory render never takes the app down.
// Talks to the app over process.send / process.on('message').
//
// Tasks:
//   { cmd: 'ensure-browser' }
//   { cmd: 'render', job, repoDir, workDir, outDir, opts }
//   { cmd: 'stills', job, repoDir, workDir, stillsDir, frames, scale, opts }
//   { cmd: 'cancel' }
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { createRequire } = require('node:module');

const RUNTIME_DIR = process.env.STUDIO_RUNTIME_DIR;
if (!RUNTIME_DIR) throw new Error('STUDIO_RUNTIME_DIR is not set');
const rq = createRequire(path.join(RUNTIME_DIR, 'package.json'));

const send = (msg) => { try { process.send && process.send(msg); } catch { /* parent gone */ } };
const log = (line, level = 'info') => send({ type: 'log', level, line: String(line) });
let lastProgressAt = 0;
const progress = (stage, value, extra = {}, force = false) => {
  const now = Date.now();
  if (!force && now - lastProgressAt < 400) return;
  lastProgressAt = now;
  send({ type: 'progress', stage, progress: value, ...extra });
};

let cancel = null;
process.on('message', (m) => {
  if (!m || typeof m !== 'object') return;
  if (m.cmd === 'cancel') { log('Cancel requested'); if (cancel) cancel.cancel(); return; }
  run(m).then(
    (result) => { send({ type: 'done', result }); setTimeout(() => process.exit(0), 200); },
    (err) => { send({ type: 'error', error: err && err.stack ? err.stack : String(err) }); setTimeout(() => process.exit(1), 200); },
  );
});
process.on('disconnect', () => process.exit(0));

async function run(task) {
  if (task.cmd === 'ensure-browser') return ensureBrowser(task.opts || {});
  if (task.cmd === 'render') return render(task);
  if (task.cmd === 'stills') return stills(task);
  throw new Error('Unknown task ' + task.cmd);
}

// ---------- browser (Chrome Headless Shell) ----------
function onBrowserDownload() {
  return () => {
    let announced = false;
    return {
      version: null,
      onProgress: (p) => {
        if (!p.alreadyAvailable && !announced) { announced = true; log('Downloading the headless browser Remotion needs (one time only)'); }
        send({ type: 'browser-download', percent: p.percent, downloadedBytes: p.downloadedBytes, totalSizeInBytes: p.totalSizeInBytes, alreadyAvailable: p.alreadyAvailable });
      },
    };
  };
}

async function ensureBrowser(opts) {
  const { ensureBrowser } = rq('@remotion/renderer');
  const status = await ensureBrowser({ browserExecutable: opts.browserExecutable || null, onBrowserDownload: onBrowserDownload(), logLevel: 'info' });
  log('Browser ready: ' + JSON.stringify(status));
  return status;
}

// ---------- project prep ----------
// Copies the Remotion project from the synced queue repo into a scratch folder and links the bundled
// runtime node_modules next to it, so webpack resolves react, three and remotion from the app.
function rmrf(p) { fs.rmSync(p, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); }

function prepareProject(repoDir, workDir) {
  const src = path.join(repoDir, 'pipeline', 'remotion');
  const dst = path.join(workDir, 'project');
  rmrf(path.join(dst, 'src'));
  rmrf(path.join(dst, 'public'));
  fs.mkdirSync(dst, { recursive: true });
  fs.cpSync(path.join(src, 'src'), path.join(dst, 'src'), { recursive: true });
  if (fs.existsSync(path.join(src, 'public'))) fs.cpSync(path.join(src, 'public'), path.join(dst, 'public'), { recursive: true });
  else fs.mkdirSync(path.join(dst, 'public'), { recursive: true });
  for (const f of ['tsconfig.json']) if (fs.existsSync(path.join(src, f))) fs.copyFileSync(path.join(src, f), path.join(dst, f));
  fs.writeFileSync(path.join(dst, 'package.json'), JSON.stringify({ name: 'studio-render-project', private: true }, null, 2));
  const nm = path.join(dst, 'node_modules');
  const target = path.join(RUNTIME_DIR, 'node_modules');
  let ok = false;
  try { ok = fs.realpathSync(nm) === fs.realpathSync(target); } catch { ok = false; }
  if (!ok) {
    try { fs.unlinkSync(nm); } catch { rmrf(nm); }
    fs.symlinkSync(target, nm, process.platform === 'win32' ? 'junction' : 'dir');
  }
  return dst;
}

async function bundleProject(projectDir, workDir) {
  const { bundle } = rq('@remotion/bundler');
  progress('bundling', 0, {}, true);
  log('Bundling the Remotion project');
  const serveUrl = await bundle({
    entryPoint: path.join(projectDir, 'src', 'index.ts'),
    rootDir: projectDir,
    publicDir: path.join(projectDir, 'public'),
    outDir: path.join(workDir, 'bundle'),
    enableCaching: false, // the webpack cache would land in the install folder (via the junction) and grow by ~900 MB
    onProgress: (p) => progress('bundling', p / 100),
    webpackOverride: (c) => ({
      ...c,
      resolve: { ...c.resolve, modules: [path.join(RUNTIME_DIR, 'node_modules'), 'node_modules', ...((c.resolve && c.resolve.modules) || [])] },
    }),
  });
  log('Bundle ready');
  return serveUrl;
}

function chromium(opts) {
  return { gl: opts.gl || 'angle', ...(opts.chromiumOptions || {}) };
}

function onBrowserLog(l) {
  if (l.type === 'error') log('[browser] ' + String(l.text).slice(0, 400), 'warn');
}

// ---------- render ----------
async function render({ job, repoDir, workDir, outDir, opts = {} }) {
  const R = rq('@remotion/renderer');
  const t0 = Date.now();
  const r = { scale: 1.3333333333333333, crf: 16, codec: 'h264', concurrency: 2, retryConcurrency: 1, timeoutMs: 120000, gl: 'angle', ...(job.render || {}), ...(opts.overrides || {}) };
  log(`Job ${job.slug}: ${job.compositionId}, scale ${r.scale}, crf ${r.crf}, gl ${r.gl}, concurrency ${r.concurrency} (retry ${r.retryConcurrency})`);

  progress('preparing', 0, {}, true);
  await ensureBrowser(opts);
  fs.mkdirSync(workDir, { recursive: true });
  const projectDir = prepareProject(repoDir, workDir);
  const serveUrl = await bundleProject(projectDir, workDir);

  const chromiumOptions = chromium(r);
  const common = { serveUrl, chromiumOptions, browserExecutable: opts.browserExecutable || null, timeoutInMilliseconds: r.timeoutMs, logLevel: 'warn', onBrowserLog };
  progress('selecting', 0, {}, true);
  const composition = await R.selectComposition({ ...common, id: job.compositionId, inputProps: job.inputProps || {} });
  const frameRange = opts.frameRange || null;
  const totalFrames = frameRange ? frameRange[1] - frameRange[0] + 1 : composition.durationInFrames;
  log(`Composition ${composition.id}: ${composition.width}x${composition.height} @${composition.fps}, ${composition.durationInFrames} frames${frameRange ? `, test range ${frameRange[0]}-${frameRange[1]}` : ''}`);

  const videoPath = path.join(workDir, 'video.mp4');
  const attempts = [...new Set([r.concurrency, r.retryConcurrency].filter(Boolean))];
  let lastErr = null;
  for (let i = 0; i < attempts.length; i++) {
    const conc = attempts[i];
    cancel = R.makeCancelSignal();
    log(`Rendering with concurrency ${conc}${i ? ' (retry)' : ''}`);
    progress('rendering', 0, { renderedFrames: 0, totalFrames, concurrency: conc, attempt: i + 1 }, true);
    try {
      await R.renderMedia({
        ...common,
        composition,
        inputProps: job.inputProps || {},
        codec: r.codec,
        crf: r.crf,
        scale: r.scale,
        concurrency: conc,
        imageFormat: 'jpeg',
        jpegQuality: 90,
        frameRange,
        outputLocation: videoPath,
        overwrite: true,
        muted: true,
        cancelSignal: cancel.cancelSignal,
        onProgress: (p) => progress('rendering', p.progress, { renderedFrames: p.renderedFrames, encodedFrames: p.encodedFrames, totalFrames, eta: p.renderEstimatedTime, stitchStage: p.stitchStage, concurrency: conc, attempt: i + 1 }),
      });
      lastErr = null;
      break;
    } catch (e) {
      lastErr = e;
      log(`Render failed at concurrency ${conc}: ${e && e.message ? e.message : e}`, 'error');
      if (String(e && e.message).toLowerCase().includes('cancel')) throw e;
    }
  }
  if (lastErr) throw lastErr;
  progress('rendering', 1, { renderedFrames: totalFrames, totalFrames }, true);

  // ---------- mux the sound mix ----------
  progress('muxing', 0, {}, true);
  const mix = path.join(repoDir, job.mix);
  if (!fs.existsSync(mix)) throw new Error('Sound mix not found: ' + job.mix);
  fs.mkdirSync(outDir, { recursive: true });
  const partial = path.join(outDir, 'final.partial.mp4');
  const finalPath = path.join(outDir, 'final.mp4');
  log('Adding the sound mix');
  await R.RenderInternals.callFf({
    bin: 'ffmpeg',
    args: ['-y', '-i', videoPath, '-i', mix, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', partial],
    indent: false, logLevel: 'warn', binariesDirectory: null, cancelSignal: undefined,
  });
  try { fs.rmSync(finalPath, { force: true }); } catch { /* in use */ }
  fs.renameSync(partial, finalPath);

  // ---------- post files ----------
  progress('saving', 0, {}, true);
  const jobDir = path.join(repoDir, 'jobs', job.slug);
  for (const f of ['caption.txt', 'script.md', 'sources.md']) {
    const s = path.join(jobDir, f);
    if (fs.existsSync(s)) fs.copyFileSync(s, path.join(outDir, f));
    else log(`Missing ${f} in jobs/${job.slug}`, 'warn');
  }

  // ---------- check ----------
  const meta = await probe(finalPath);
  try { fs.rmSync(videoPath, { force: true }); } catch { /* ignore */ }
  const seconds = Math.round((Date.now() - t0) / 1000);
  log(`Saved ${finalPath} (${meta.width}x${meta.height}, ${meta.duration.toFixed(2)} s, audio: ${meta.audio ? 'yes' : 'NO'}) in ${seconds} s`);
  if (!meta.audio) throw new Error('The final file has no audio track');
  return { finalPath, outDir, seconds, ...meta };
}

async function probe(file) {
  const R = rq('@remotion/renderer');
  const res = await R.RenderInternals.callFf({
    bin: 'ffprobe',
    args: ['-v', 'error', '-show_entries', 'stream=codec_type,width,height:format=duration', '-of', 'json', file],
    indent: false, logLevel: 'warn', binariesDirectory: null, cancelSignal: undefined,
  });
  const j = JSON.parse(res.stdout);
  const v = (j.streams || []).find((s) => s.codec_type === 'video') || {};
  return { width: v.width || 0, height: v.height || 0, duration: Number(j.format && j.format.duration) || 0, audio: (j.streams || []).some((s) => s.codec_type === 'audio'), bytes: fs.statSync(file).size };
}

// ---------- storyboard stills ----------
async function stills({ job, repoDir, workDir, stillsDir, frames, scale = 0.25, opts = {} }) {
  const R = rq('@remotion/renderer');
  const r = { gl: 'angle', timeoutMs: 120000, ...(job.render || {}), ...(opts.overrides || {}) };
  await ensureBrowser(opts);
  fs.mkdirSync(workDir, { recursive: true });
  const projectDir = prepareProject(repoDir, workDir);
  const serveUrl = await bundleProject(projectDir, workDir);
  const common = { serveUrl, chromiumOptions: chromium(r), browserExecutable: opts.browserExecutable || null, timeoutInMilliseconds: r.timeoutMs, logLevel: 'warn', onBrowserLog };
  const composition = await R.selectComposition({ ...common, id: job.compositionId, inputProps: job.inputProps || {} });
  fs.mkdirSync(stillsDir, { recursive: true });
  const puppeteerInstance = await R.openBrowser('chrome', { chromiumOptions: common.chromiumOptions, browserExecutable: common.browserExecutable, logLevel: 'warn' });
  const out = [];
  try {
    for (let i = 0; i < frames.length; i++) {
      const f = frames[i];
      progress('stills', i / frames.length, { frame: f, done: i, total: frames.length }, true);
      const file = path.join(stillsDir, `f${String(f).padStart(5, '0')}.jpg`);
      const t = Date.now();
      await R.renderStill({ ...common, puppeteerInstance, composition, inputProps: job.inputProps || {}, frame: f, output: file, imageFormat: 'jpeg', jpegQuality: 85, scale, overwrite: true });
      log(`Still frame ${f} (${((Date.now() - t) / 1000).toFixed(1)} s)`);
      out.push(file);
    }
  } finally {
    await puppeteerInstance.close({ silent: true }).catch(() => {});
  }
  progress('stills', 1, { done: frames.length, total: frames.length }, true);
  return { stills: out };
}

module.exports = { prepareProject };
if (!process.send) {
  // Allow a plain `node render-worker.js task.json` run for testing.
  const file = process.argv[2];
  if (file) {
    process.send = (m) => { if (m.type === 'log') console.log(m.line); else if (m.type !== 'progress' || Math.random() < 0.05) console.log(JSON.stringify(m)); return true; };
    run(JSON.parse(fs.readFileSync(file, 'utf8'))).then((r) => { console.log('RESULT', JSON.stringify(r)); process.exit(0); }, (e) => { console.error(e); process.exit(1); });
  }
}
void os;
