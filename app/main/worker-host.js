'use strict';
// Background render worker host. Pulls the queue every minute, decides which jobs need a render,
// runs one task at a time in a child process and pushes status back to the repo.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { fork } = require('node:child_process');
const { EventEmitter } = require('node:events');

const MAX_LOG_LINES = 400;

class WorkerHost extends EventEmitter {
  constructor({ paths, queue, getSettings, execPath, hostname }) {
    super();
    this.paths = paths;
    this.queue = queue;
    this.getSettings = getSettings;
    this.execPath = execPath || process.execPath;
    this.hostname = hostname || os.hostname();
    this.localFile = path.join(paths.userData, 'local-state.json');
    try { this.local = JSON.parse(fs.readFileSync(this.localFile, 'utf8')); } catch { this.local = { renders: {}, stills: {} }; }
    this.child = null;
    this.current = null; // { slug, kind, stage, progress, ... }
    this.pending = []; // [{ kind, slug, requestId }]
    this.logs = {}; // key -> lines
    this.browser = { ready: false, downloading: false, percent: 0, error: null, checking: false };
    this.timer = null;
    this.pushError = null;
    this.stopped = false;
    this.busy = null;     // the task taken off the queue, set before any await (fixes three renders of one job, 9 Dec 2026)
    this.ticking = null;  // the queue check in progress: overlapping checks share it instead of planning twice
  }

  saveLocal() { fs.writeFileSync(this.localFile, JSON.stringify(this.local, null, 2)); }

  snapshot() {
    return {
      hostname: this.hostname,
      gpu: null,
      current: this.current,
      pending: this.pending.map((p) => ({ kind: p.kind, slug: p.slug })),
      browser: this.browser,
      local: this.local,
      pushError: this.pushError,
      paused: !this.getSettings().autoRender,
    };
  }

  // ---------- logs ----------
  logKey(kind, slug) { return kind === 'browser' ? 'browser' : `${kind}:${slug}`; }
  addLog(key, line, level = 'info') {
    const stamp = new Date().toTimeString().slice(0, 8);
    const entry = `${stamp} ${level === 'error' ? 'ERROR ' : level === 'warn' ? 'warn  ' : ''}${line}`;
    (this.logs[key] = this.logs[key] || []).push(entry);
    if (this.logs[key].length > MAX_LOG_LINES) this.logs[key].splice(0, this.logs[key].length - MAX_LOG_LINES);
    try { fs.appendFileSync(path.join(this.paths.logsDir, key.replace(/[^a-z0-9-]+/gi, '_') + '.log'), entry + '\n'); } catch { /* ignore */ }
    this.emit('log', { key, entry });
  }
  getLog(key) {
    if (this.logs[key] && this.logs[key].length) return this.logs[key];
    try { return fs.readFileSync(path.join(this.paths.logsDir, key.replace(/[^a-z0-9-]+/gi, '_') + '.log'), 'utf8').trim().split('\n').slice(-MAX_LOG_LINES); } catch { return []; }
  }

  // ---------- lifecycle ----------
  start() {
    this.ensureBrowser();
    const loop = async () => {
      if (this.stopped) return;
      await this.tick().catch((e) => this.addLog('sync', 'Sync failed: ' + e.message, 'error'));
      const sec = Math.max(30, Number(this.getSettings().syncIntervalSec) || 60);
      this.timer = setTimeout(loop, sec * 1000);
    };
    loop();
  }
  stop() { this.stopped = true; clearTimeout(this.timer); this.cancel(); }

  tick() {
    // The startup loop, the window's refresh and "Check the queue now" can all ask at once. One check at a time.
    if (this.ticking) return this.ticking;
    this.ticking = (async () => {
      try { await this.queue.sync(); }
      catch (e) {
        // offline or GitHub down: keep working from the last pulled copy
        this.addLog('sync', 'Sync failed: ' + e.message, 'warn');
        if (!this.queue.read().ready) throw e;
      }
      this.planRenders();
      this.next();
    })().finally(() => { this.ticking = null; });
    return this.ticking;
  }

  // ---------- browser ----------
  ensureBrowser() {
    if (this.browser.ready || this.browser.checking) return Promise.resolve(this.browser);
    this.browser.checking = true; this.browser.error = null;
    this.emit('change');
    return this.runChild({ cmd: 'ensure-browser', opts: this.childOpts() }, 'browser', null)
      .then(() => { this.browser = { ...this.browser, ready: true, downloading: false, percent: 1, checking: false }; })
      .catch((e) => { this.browser = { ...this.browser, ready: false, downloading: false, checking: false, error: e.message.split('\n')[0] }; })
      .finally(() => { this.emit('change'); this.next(); });
  }

  childOpts(extra = {}) {
    const s = this.getSettings();
    const testRange = process.env.STUDIO_TEST_FRAME_RANGE ? process.env.STUDIO_TEST_FRAME_RANGE.split('-').map(Number) : null; // for test runs only
    return { browserExecutable: s.browserExecutable || null, overrides: s.gl && s.gl !== 'angle' ? { gl: s.gl } : {}, ...(testRange ? { frameRange: testRange } : {}), ...extra };
  }

  // ---------- planning ----------
  requestIdOf(item) { return (item.status && item.status.requestId) || 'initial'; }

  needsRender(item) {
    const s = item.status || { state: 'queued' };
    const loc = this.local.renders[item.slug];
    const rid = this.requestIdOf(item);
    if (this.current && this.current.slug === item.slug && this.current.kind === 'render') return false;
    if (this.busy && this.busy.slug === item.slug && this.busy.kind === 'render') return false; // taken, still pushing its status
    if (this.pending.some((p) => p.kind === 'render' && p.slug === item.slug)) return false;
    if (loc && (loc.state === 'done' || loc.state === 'failed')) {
      // already handled here: same request, or a local run newer than the repo's request (its status push may have failed)
      if (loc.requestId === rid) return false;
      if (s.requestedAt ? (loc.finishedAt && loc.finishedAt > s.requestedAt) : rid === 'initial' || loc.requestId > rid) return false;
    }
    if (s.state === 'queued') return true;
    // crash recovery: this machine said "rendering" but nothing is running now
    if (s.state === 'rendering' && s.machine === this.hostname && !(loc && loc.requestId === rid && loc.recovered)) {
      this.local.renders[item.slug] = { ...(loc || {}), requestId: rid, recovered: true };
      this.saveLocal();
      return true;
    }
    return false;
  }

  planRenders() {
    if (!this.getSettings().autoRender) return;
    const jobs = [...this.queue.read().jobs].sort((a, b) => (b.job.priority || 0) - (a.job.priority || 0) || (a.job.number || 0) - (b.job.number || 0));
    for (const item of jobs) {
      if (this.needsRender(item)) {
        this.pending.push({ kind: 'render', slug: item.slug, requestId: this.requestIdOf(item) });
        this.addLog(this.logKey('render', item.slug), `Queued render of ${item.job.title}`);
      }
    }
    this.emit('change');
  }

  // One click "Render" / "Re-run": writes a new request id to the repo, then renders here right away.
  async requestRender(slug) {
    const requestId = new Date().toISOString();
    const status = { state: 'queued', requestId, requestedBy: this.hostname, requestedAt: requestId };
    try { await this.queue.writeJson(`jobs/${slug}/status.json`, status, `studio: re-run ${slug}`); this.pushError = null; }
    catch (e) { this.pushError = e.message; this.addLog(this.logKey('render', slug), 'Could not push the request: ' + e.message, 'warn'); }
    this.pending = this.pending.filter((p) => !(p.kind === 'render' && p.slug === slug));
    this.pending.push({ kind: 'render', slug, requestId });
    this.addLog(this.logKey('render', slug), 'Render requested');
    this.emit('change');
    this.next();
  }

  requestStills(slug) {
    if (this.pending.some((p) => p.kind === 'stills' && p.slug === slug)) return;
    this.pending.push({ kind: 'stills', slug });
    this.emit('change');
    this.next();
  }

  removePending(slug) {
    this.pending = this.pending.filter((p) => p.slug !== slug);
    this.emit('change');
  }

  cancel() {
    if (this.child) { try { this.child.send({ cmd: 'cancel' }); } catch { /* ignore */ } setTimeout(() => { if (this.child) this.child.kill(); }, 8000); }
  }

  // ---------- running ----------
  next() {
    // busy is set synchronously: runRender awaits the status push before it forks the worker, and a second next()
    // in that gap used to start the same job again (three renders of cats-choose on 9 Dec 2026)
    if (this.child || this.busy || this.stopped) return;
    if (!this.browser.ready) return;
    const task = this.pending.shift();
    if (!task) return;
    const item = this.queue.read().jobs.find((j) => j.slug === task.slug);
    if (!item) { this.next(); return; }
    this.busy = task;
    (task.kind === 'stills' ? this.runStills(item) : this.runRender(item, task.requestId)).finally(() => { this.busy = null; this.next(); });
  }

  outDirFor(job) { return path.join(this.getSettings().outputRoot, job.outputFolder); }

  async pushStatus(slug, status) {
    try { await this.queue.writeJson(`jobs/${slug}/status.json`, status, `studio: ${slug} ${status.state}`); this.pushError = null; }
    catch (e) { this.pushError = e.message; this.addLog(this.logKey('render', slug), 'Status not pushed: ' + e.message, 'warn'); }
    this.emit('change');
  }

  async runRender(item, requestId) {
    const { slug, job } = item;
    const key = this.logKey('render', slug);
    const startedAt = new Date().toISOString();
    const outDir = this.outDirFor(job);
    this.logs[key] = [];
    this.local.renders[slug] = { requestId, state: 'rendering', startedAt };
    this.saveLocal();
    await this.pushStatus(slug, { state: 'rendering', requestId, machine: this.hostname, startedAt });
    try {
      const task = { cmd: 'render', job, repoDir: this.queue.repoDir, workDir: path.join(this.paths.workRoot, slug), outDir, opts: this.childOpts() };
      let result;
      try {
        result = await this.runChild(task, 'render', slug);
      } catch (e) {
        // The worker process itself died (usually RAM). Start a fresh process at the retry concurrency.
        const retry = (job.render && job.render.retryConcurrency) || 1;
        if (!/Worker exited/.test(e.message) || this.stopped) throw e;
        this.addLog(key, `Starting a fresh worker at concurrency ${retry}`, 'warn');
        result = await this.runChild({ ...task, opts: this.childOpts({ overrides: { ...this.childOpts().overrides, concurrency: retry } }) }, 'render', slug);
      }
      const finishedAt = new Date().toISOString();
      this.local.renders[slug] = { requestId, state: 'done', startedAt, finishedAt, finalPath: result.finalPath, outDir, seconds: result.seconds };
      this.saveLocal();
      await this.pushStatus(slug, {
        state: 'done', requestId, machine: this.hostname, startedAt, finishedAt, renderSeconds: result.seconds,
        output: { folder: job.outputFolder, width: result.width, height: result.height, durationSec: Number(result.duration.toFixed(2)), audio: result.audio, bytes: result.bytes },
      });
      this.emit('rendered', { slug, result });
    } catch (e) {
      const finishedAt = new Date().toISOString();
      const msg = String(e.message || e).split('\n')[0];
      this.local.renders[slug] = { requestId, state: 'failed', startedAt, finishedAt, error: msg };
      this.saveLocal();
      await this.pushStatus(slug, { state: 'failed', requestId, machine: this.hostname, startedAt, finishedAt, error: msg, logTail: (this.logs[key] || []).slice(-30) });
      this.emit('failed', { slug, error: msg });
    }
  }

  async runStills(item) {
    const { slug, job, shots } = item;
    const frames = (shots && shots.length ? shots.map((s) => Math.floor((s.a + s.b) / 2)) : [0, Math.floor((job.frames || 60) / 2)]);
    const stillsDir = path.join(this.paths.stillsRoot, slug);
    try {
      fs.rmSync(stillsDir, { recursive: true, force: true });
      await this.runChild({ cmd: 'stills', job, repoDir: this.queue.repoDir, workDir: path.join(this.paths.workRoot, slug), stillsDir, frames, scale: 0.25, opts: this.childOpts() }, 'stills', slug);
      this.local.stills[slug] = { madeAt: new Date().toISOString(), head: this.queue.head };
      this.saveLocal();
    } catch (e) {
      this.addLog(this.logKey('stills', slug), 'Stills failed: ' + e.message.split('\n')[0], 'error');
    }
    this.emit('change');
  }

  runChild(task, kind, slug) {
    return new Promise((resolve, reject) => {
      const key = this.logKey(kind, slug);
      this.current = { kind, slug, stage: 'starting', progress: 0, startedAt: new Date().toISOString() };
      this.emit('change');
      const child = fork(this.paths.workerScript, [], {
        cwd: this.paths.remotionHome,
        execPath: this.execPath,
        env: { ...process.env, ELECTRON_RUN_AS_NODE: '1', STUDIO_RUNTIME_DIR: this.paths.runtimeDir },
        stdio: ['ignore', 'pipe', 'pipe', 'ipc'],
        windowsHide: true,
      });
      this.child = child;
      let settled = false;
      const finish = (err, result) => {
        if (settled) return; settled = true;
        this.child = null; this.current = null;
        this.emit('change');
        err ? reject(err) : resolve(result);
      };
      const pipeLines = (stream, level) => {
        let buf = '';
        stream.on('data', (d) => {
          buf += d.toString();
          const lines = buf.split(/\r?\n/); buf = lines.pop();
          for (const l of lines) if (l.trim() && !/differing memory amounts|Memory reported by|--memory flag|Using the lower amount/.test(l)) this.addLog(key, l.slice(0, 600), level);
        });
      };
      pipeLines(child.stdout, 'info');
      pipeLines(child.stderr, 'warn');
      child.on('message', (m) => {
        if (m.type === 'log') this.addLog(key, m.line, m.level);
        else if (m.type === 'progress') { this.current = { ...this.current, ...m, kind, slug }; this.emit('progress', this.current); }
        else if (m.type === 'browser-download') {
          if (!m.alreadyAvailable) this.browser = { ...this.browser, downloading: m.percent < 1, percent: m.percent, downloadedBytes: m.downloadedBytes, totalSizeInBytes: m.totalSizeInBytes };
          this.emit('progress', this.current);
        } else if (m.type === 'done') finish(null, m.result);
        else if (m.type === 'error') { this.addLog(key, m.error.split('\n').slice(0, 6).join(' | '), 'error'); finish(new Error(m.error)); }
      });
      child.on('exit', (code, signal) => { if (!settled) { const msg = `Worker exited (${signal || code})${code === 3221225477 || code === 134 ? ', probably out of memory' : ''}`; this.addLog(key, msg, 'error'); finish(new Error(msg)); } });
      child.on('error', (e) => { this.addLog(key, 'Could not start worker: ' + e.message, 'error'); finish(e); });
      child.send(task);
    });
  }
}

module.exports = { WorkerHost };
