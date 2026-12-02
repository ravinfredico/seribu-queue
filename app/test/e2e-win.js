// End-to-end test of the INSTALLED app on the Windows build runner:
// first-launch browser download, queue pull, automatic render of the queued jobs (short frame range),
// mux, output folder, and a screenshot of every screen.
// usage: node e2e-win.js <path to Shorts Studio.exe> <branch> <outDir for screenshots>
'use strict';
const { _electron: electron } = require('playwright-core');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const [exe, branch, shots] = process.argv.slice(2);
const base = path.join(process.env.RUNNER_TEMP || os.tmpdir(), 'Shorts Studio e2e');
const userData = path.join(base, 'user data');
const videos = path.join(base, 'Videos', 'Seribu');
fs.rmSync(base, { recursive: true, force: true });
fs.mkdirSync(userData, { recursive: true });
fs.mkdirSync(shots, { recursive: true });
fs.writeFileSync(path.join(userData, 'settings.json'), JSON.stringify({ branch, autoRender: true, outputRoot: videos, setupDone: true, startWithWindows: false, closeToTray: false }));

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
(async () => {
  const app = await electron.launch({ executablePath: exe, args: [], env: { ...process.env, STUDIO_USER_DATA: userData, STUDIO_TEST_FRAME_RANGE: '0-14' }, timeout: 120000 });
  const win = await app.firstWindow();
  win.on('pageerror', (e) => console.log('[pageerror]', e.message));
  await win.setViewportSize({ width: 1440, height: 940 });
  await win.waitForSelector('.board', { timeout: 120000 });
  await sleep(4000);
  await win.screenshot({ path: path.join(shots, '0-first-launch.png') });

  const state = () => win.evaluate(() => window.studio.call('state'));
  // The real queue may be empty, so add a small local test job (untracked files survive the app's pulls).
  for (let i = 0; i < 60 && !(await state()).queue.ready; i++) await sleep(2000);
  const repo = path.join(userData, 'queue');
  const jd = path.join(repo, 'jobs', 'e2e-test');
  fs.mkdirSync(jd, { recursive: true });
  const comp = /id="(\w+)"/.exec(fs.readFileSync(path.join(repo, 'pipeline/remotion/src/Root.tsx'), 'utf8'))[1];
  const mix = ['pipeline/krismon-short/audio/mix.wav', 'pipeline/seribu-short/audio/mix.wav'].find((m) => fs.existsSync(path.join(repo, m)));
  fs.writeFileSync(path.join(jd, 'job.json'), JSON.stringify({ slug: 'e2e-test', number: 999, title: 'E2E test', compositionId: comp, outputFolder: 'e2e-test', postDate: '2026-12-31', postTime: '19:00', mix, frames: 15, fps: 30, render: { codec: 'h264', crf: 16, scale: 1.3333333333333333, gl: 'angle', concurrency: 2, retryConcurrency: 1, timeoutMs: 120000 } }));
  fs.writeFileSync(path.join(jd, 'status.json'), JSON.stringify({ state: 'queued', requestId: 'initial' }));
  for (const f of ['caption.txt', 'script.md', 'sources.md']) fs.writeFileSync(path.join(jd, f), 'e2e test\n');
  await win.evaluate(() => window.studio.call('sync'));
  console.log(`test job uses ${comp} and ${mix}`);
  const t0 = Date.now();
  let last = '';
  for (;;) {
    const s = await state();
    const b = s.worker.browser;
    const line = `browser ready=${b.ready} ${b.downloading ? Math.round(b.percent * 100) + '%' : ''} ${b.error || ''} | current=${s.worker.current ? s.worker.current.slug + ' ' + s.worker.current.stage + ' ' + Math.round((s.worker.current.progress || 0) * 100) + '%' : '-'} | finals=${s.jobs.filter((j) => j.hasFinal).length}/${s.jobs.length} | sync=${s.queue.lastSync} ${s.queue.syncError || ''}`;
    if (line !== last) { console.log(`${Math.round((Date.now() - t0) / 1000)}s ${line}`); last = line; }
    if (b.error) throw new Error('Browser download failed: ' + b.error);
    if (s.jobs.length && s.jobs.every((j) => j.hasFinal || (j.local && j.local.state === 'failed'))) break;
    if (Date.now() - t0 > 30 * 60 * 1000) throw new Error('Timed out waiting for renders');
    if (b.downloading && !fs.existsSync(path.join(shots, '1-browser-download.png'))) await win.screenshot({ path: path.join(shots, '1-browser-download.png') });
    await sleep(3000);
  }
  const s = await state();
  for (const k of s.jobs.map((j) => `render:${j.slug}`)) {
    console.log(`----- ${k}`);
    console.log((await win.evaluate((key) => window.studio.call('log', key), k)).join('\n'));
  }
  for (const [i, screen] of ['pipeline', 'studio', 'cast', 'schedule', 'insights'].entries()) {
    await win.evaluate((h) => { location.hash = h; }, '#' + screen);
    await sleep(1500);
    await win.screenshot({ path: path.join(shots, `${i + 2}-${screen}.png`) });
  }
  const failed = s.jobs.filter((j) => !j.hasFinal);
  for (const j of s.jobs) {
    const files = j.hasFinal ? fs.readdirSync(j.outDir) : [];
    console.log(`${j.slug}: ${j.hasFinal ? 'final.mp4 ' + j.finalBytes + ' bytes' : 'NO FINAL ' + JSON.stringify(j.local)} | files: ${files.join(', ')}`);
  }
  await app.evaluate(({ app: a }) => a.exit(0)).catch(() => {});
  if (failed.length) throw new Error('Renders failed: ' + failed.map((j) => j.slug).join(', '));
  console.log('E2E OK');
})().catch((e) => { console.error('E2E FAILED:', e.message); process.exit(1); });
