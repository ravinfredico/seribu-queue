'use strict';
const { app, BrowserWindow, Tray, Menu, ipcMain, dialog, shell, nativeImage, protocol, net, Notification, powerSaveBlocker } = require('electron');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const { Readable } = require('node:stream');

if (process.env.STUDIO_USER_DATA) app.setPath('userData', process.env.STUDIO_USER_DATA);
app.setAppUserModelId('com.seribu.shortsstudio');

protocol.registerSchemesAsPrivileged([{ scheme: 'studio', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, bypassCSP: false } }]);

if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }

const { resolvePaths } = require('./paths');
const { Store } = require('./store');
const { Queue } = require('./queue');
const { WorkerHost } = require('./worker-host');
const publishers = require('./publishers');

const DEFAULT_AUTOPILOT = {
  paused: false,
  rules: {
    oneADay: { on: true, name: 'Make 1 video a day', detail: 'Idea agent runs at 08:00' },
    autoApproveIdeas: { on: true, threshold: 8.5, name: 'Auto-approve strong ideas', detail: 'Score 8.5 or higher skips your inbox' },
    askBeforePosting: { on: true, name: 'Always ask me before posting', detail: 'Final review stays with you' },
    postWhenApproved: { on: true, name: 'Post as soon as approved', detail: 'Into the next open 19:00 slot' },
    weeklyImprovement: { on: true, name: 'Weekly improvement run', detail: 'Sundays 21:00' },
    reviewScripts: { on: true, name: 'I read every script first', detail: 'Production waits until you approve the script in the Script column' },
    bahasa: { on: false, name: 'Also make a Bahasa version', detail: 'Same render, Indonesian voice and caption' },
  },
};

let paths, store, queue, host, win, tray;
let quitting = false;
let updateState = { status: 'idle', message: '' };
const postNotes = {};
let blocker = null;

// ---------- state for the dashboard ----------
const fileUrl = (p) => 'studio://local/' + encodeURIComponent(p);
const listImages = (dir) => { try { return fs.readdirSync(dir).filter((f) => /\.(jpe?g|png)$/i.test(f)).sort().map((f) => path.join(dir, f)); } catch { return []; } };
const frameOf = (p) => { const m = /f?(\d+)\.(jpe?g|png)$/i.exec(path.basename(p)); return m ? Number(m[1]) : null; };

function buildState() {
  const q = queue.read();
  const s = store.get();
  const w = host.snapshot();
  const jobs = q.jobs.map((item) => {
    const outDir = path.join(s.outputRoot, item.job.outputFolder || item.slug);
    const finalPath = path.join(outDir, 'final.mp4');
    let finalStat = null; try { finalStat = fs.statSync(finalPath); } catch { /* not rendered */ }
    const localStills = listImages(path.join(paths.stillsRoot, item.slug));
    const stills = (localStills.length ? localStills : item.repoStills).map((p) => ({ url: fileUrl(p), frame: frameOf(p) }));
    const effectiveDate = (item.review && item.review.postDate) || item.job.postDate;
    const effectiveTime = (item.review && item.review.postTime) || item.job.postTime || s.postTime;
    return {
      slug: item.slug, job: item.job, status: item.status, review: item.review, post: item.post, stats: item.stats,
      caption: item.caption, script: item.script, sources: item.sources, shots: item.shots, has: item.has,
      stills, stillsSource: localStills.length ? 'local' : item.repoStills.length ? 'repo' : 'none',
      outDir, finalPath, hasFinal: !!finalStat, finalUrl: finalStat ? fileUrl(finalPath) + '?v=' + finalStat.mtimeMs : null,
      finalBytes: finalStat ? finalStat.size : null, finalAt: finalStat ? finalStat.mtime.toISOString() : null,
      local: w.local.renders[item.slug] || null,
      postDate: effectiveDate, postTime: effectiveTime,
      postNote: postNotes[item.slug] || null,
    };
  });
  return {
    jobs,
    ideas: q.ideas,
    improvements: q.improvements,
    cast: q.cast,
    autopilot: q.autopilot || DEFAULT_AUTOPILOT,
    settings: s,
    worker: w,
    queue: { head: q.head, lastSync: q.lastSync, syncError: q.syncError, ready: q.ready },
    publishers: publishers.list(),
    update: updateState,
    version: app.getVersion(),
    packaged: app.isPackaged,
    hostname: os.hostname(),
  };
}

let stateTimer = null;
function pushState() {
  clearTimeout(stateTimer);
  stateTimer = setTimeout(() => { if (win && !win.isDestroyed()) win.webContents.send('state', buildState()); updateTray(); }, 120);
}
function pushLive() {
  if (win && !win.isDestroyed()) win.webContents.send('live', { current: host.current, browser: host.browser });
}

// ---------- studio:// protocol (stills, final videos) ----------
function allowedPath(p) {
  const roots = [paths.repoDir, paths.stillsRoot, store.get().outputRoot].map((r) => path.resolve(r) + path.sep);
  const abs = path.resolve(p);
  return roots.some((r) => abs.startsWith(r));
}
function registerProtocol() {
  protocol.handle('studio', async (req) => {
    const u = new URL(req.url);
    const p = decodeURIComponent(u.pathname.replace(/^\//, ''));
    if (!allowedPath(p) || !fs.existsSync(p)) return new Response('Not found', { status: 404 });
    const stat = fs.statSync(p);
    const type = /\.mp4$/i.test(p) ? 'video/mp4' : /\.png$/i.test(p) ? 'image/png' : 'image/jpeg';
    const range = req.headers.get('range');
    if (range) {
      const m = /bytes=(\d*)-(\d*)/.exec(range);
      const start = m && m[1] ? Number(m[1]) : 0;
      const end = m && m[2] ? Math.min(Number(m[2]), stat.size - 1) : stat.size - 1;
      return new Response(Readable.toWeb(fs.createReadStream(p, { start, end })), {
        status: 206,
        headers: { 'Content-Type': type, 'Content-Length': String(end - start + 1), 'Content-Range': `bytes ${start}-${end}/${stat.size}`, 'Accept-Ranges': 'bytes' },
      });
    }
    return new Response(Readable.toWeb(fs.createReadStream(p)), { headers: { 'Content-Type': type, 'Content-Length': String(stat.size), 'Accept-Ranges': 'bytes' } });
  });
}

// ---------- window and tray ----------
function createWindow(show = true) {
  win = new BrowserWindow({
    width: 1440, height: 940, minWidth: 1024, minHeight: 680,
    show: false,
    backgroundColor: '#f4f5f7',
    title: 'Shorts Studio',
    icon: fs.existsSync(paths.iconPng) ? paths.iconPng : undefined,
    autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  win.removeMenu();
  win.loadFile(path.join(paths.appRoot, 'renderer', 'index.html'));
  win.once('ready-to-show', () => { if (show) win.show(); });
  win.on('close', (e) => {
    if (!quitting && store.get().closeToTray) {
      e.preventDefault();
      win.hide();
      if (!store.get().trayHintShown && Notification.isSupported()) {
        new Notification({ title: 'Shorts Studio is still running', body: 'The render worker keeps going in the tray. Right-click the tray icon to quit.' }).show();
        store.data.trayHintShown = true; store.set({});
      }
    }
  });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:\/\//.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file://')) { e.preventDefault(); if (/^https:\/\//.test(url)) shell.openExternal(url); } });
}

function showWindow() {
  if (!win || win.isDestroyed()) createWindow(true);
  else { if (win.isMinimized()) win.restore(); win.show(); win.focus(); }
}

function trayImage() {
  const p = fs.existsSync(paths.trayPng) ? paths.trayPng : paths.iconPng;
  const img = nativeImage.createFromPath(p);
  return img.isEmpty() ? img : img.resize({ width: 16, height: 16 });
}

function updateTray() {
  if (!tray) return;
  const s = store.get();
  const cur = host.current;
  const status = cur ? `${cur.kind === 'render' ? 'Rendering' : cur.kind === 'stills' ? 'Making stills' : 'Preparing'} ${cur.slug || ''} ${cur.progress ? Math.round(cur.progress * 100) + '%' : ''}`.trim()
    : s.autoRender ? 'Render worker: waiting for jobs' : 'Render worker: paused';
  tray.setToolTip(`Shorts Studio\n${status}`);
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Open Shorts Studio', click: showWindow },
    { label: status, enabled: false },
    { type: 'separator' },
    { label: s.autoRender ? 'Pause render worker' : 'Resume render worker', click: () => { store.set({ autoRender: !s.autoRender }); if (!s.autoRender) host.tick().catch(() => {}); pushState(); } },
    { label: 'Check the queue now', click: () => host.tick().catch(() => {}) },
    { label: 'Open videos folder', click: () => { fs.mkdirSync(s.outputRoot, { recursive: true }); shell.openPath(s.outputRoot); } },
    { type: 'separator' },
    { label: 'Start with Windows', type: 'checkbox', checked: !!s.startWithWindows, click: (mi) => { store.set({ startWithWindows: mi.checked }); applyLoginItem(); pushState(); } },
    { label: 'Check for updates', enabled: app.isPackaged, click: () => checkUpdates(true) },
    { type: 'separator' },
    { label: 'Quit', click: () => { quitting = true; app.quit(); } },
  ]));
}

function createTray() {
  tray = new Tray(trayImage());
  tray.on('click', showWindow);
  tray.on('double-click', showWindow);
  updateTray();
}

function applyLoginItem() {
  if (process.platform !== 'win32' && process.platform !== 'darwin') return;
  app.setLoginItemSettings({ openAtLogin: !!store.get().startWithWindows, args: ['--hidden'] });
}

// ---------- auto-update (GitHub Releases) ----------
let autoUpdater = null;
function setupUpdater() {
  if (!app.isPackaged) { updateState = { status: 'dev', message: 'Updates are checked in the installed app' }; return; }
  ({ autoUpdater } = require('electron-updater'));
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  const set = (status, message, extra = {}) => { updateState = { status, message, ...extra }; pushState(); };
  autoUpdater.on('checking-for-update', () => set('checking', 'Checking for updates'));
  autoUpdater.on('update-available', (i) => set('downloading', `Downloading version ${i.version}`, { version: i.version, percent: 0 }));
  autoUpdater.on('update-not-available', () => set('latest', 'You have the latest version'));
  autoUpdater.on('download-progress', (p) => set('downloading', `Downloading update ${Math.round(p.percent)}%`, { percent: p.percent / 100, version: updateState.version }));
  autoUpdater.on('update-downloaded', (i) => {
    set('ready', `Version ${i.version} is ready. It installs when you restart the app.`, { version: i.version });
    if (Notification.isSupported()) new Notification({ title: 'Shorts Studio update ready', body: `Version ${i.version} installs when you restart the app.` }).show();
  });
  autoUpdater.on('error', (e) => set('error', 'Update check failed: ' + String(e && e.message ? e.message : e).split('\n')[0]));
  setTimeout(() => checkUpdates(false), 15000);
  setInterval(() => checkUpdates(false), 4 * 3600 * 1000);
}
function checkUpdates() { if (autoUpdater) autoUpdater.checkForUpdates().catch(() => {}); }

// ---------- posting scheduler (publishers are stubs until accounts are connected) ----------
function dueAt(dateStr, timeStr) {
  const [y, m, d] = String(dateStr || '').split('-').map(Number);
  const [hh, mm] = String(timeStr || '19:00').split(':').map(Number);
  if (!y) return null;
  return new Date(y, m - 1, d, hh || 0, mm || 0);
}
async function postingTick() {
  const st = buildState();
  for (const j of st.jobs) {
    if (!j.review || !j.review.approved || (j.post && j.post.posted) || !j.hasFinal) continue;
    const when = dueAt(j.postDate, j.postTime);
    if (!when || when > new Date()) continue;
    const results = await publishers.publishDue({ store, log: (l) => host.addLog('post', l) }, {
      job: j.job, platforms: j.review.platforms || store.get().platforms,
      files: { video: j.finalPath, caption: j.caption, title: j.job.title },
    });
    const ok = Object.entries(results).filter(([, r]) => r.ok);
    if (ok.length) {
      await queue.writeJson(`jobs/${j.slug}/post.json`, { posted: true, postedAt: new Date().toISOString(), results }, `studio: posted ${j.slug}`).catch((e) => host.addLog('post', e.message, 'warn'));
    }
    const waiting = Object.values(results).filter((r) => r.waiting).map((r) => r.message);
    postNotes[j.slug] = waiting.length ? `Slot reached. Not posted: ${waiting.join(', ')}.` : null;
  }
  pushState();
}

// ---------- analytics: real numbers only ----------
// YouTube: public statistics via the YouTube Data API (API key). TikTok / Instagram: numbers Ravin types in from the
// apps, stored with source "manual". Nothing is estimated.
const ytId = (url) => { const m = /(?:youtu\.be\/|shorts\/|[?&]v=|embed\/)([A-Za-z0-9_-]{11})/.exec(String(url || '')); return m ? m[1] : null; };
async function ytFetch(pathAndQuery) {
  const key = store.getYoutubeKey();
  if (!key) throw new Error('Add a YouTube API key in Settings first');
  const res = await net.fetch(`https://www.googleapis.com/youtube/v3/${pathAndQuery}&key=${encodeURIComponent(key)}`, { cache: 'no-store' });
  const j = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error('YouTube: ' + ((j.error && j.error.message) || res.status));
  return j;
}
async function refreshStats() {
  if (!store.getYoutubeKey() || !store.getToken()) return;
  for (const j of queue.read().jobs) {
    const id = ytId(j.post && j.post.links && j.post.links.youtube);
    if (!id) continue;
    try {
      const r = await ytFetch(`videos?part=statistics&id=${id}`);
      const st = r.items && r.items[0] && r.items[0].statistics;
      if (!st) continue;
      const now = new Date().toISOString();
      const yt = { views: Number(st.viewCount || 0), likes: st.likeCount != null ? Number(st.likeCount) : null, comments: st.commentCount != null ? Number(st.commentCount) : null, source: 'youtube-api', fetchedAt: now };
      const prev = j.stats || {};
      const history = [...(prev.history || []), { at: now, platform: 'youtube', views: yt.views, likes: yt.likes, comments: yt.comments }].slice(-200);
      await queue.writeJson(`jobs/${j.slug}/stats.json`, { ...prev, youtube: yt, history }, `studio: youtube stats ${j.slug}`);
    } catch (e) { host.addLog('stats', `${j.slug}: ${e.message}`, 'warn'); }
  }
  pushState();
}

// ---------- IPC ----------
function handle(name, fn) {
  ipcMain.handle(name, async (_e, ...args) => {
    try { return { ok: true, value: await fn(...args) }; }
    catch (e) { return { ok: false, error: String(e && e.message ? e.message : e) }; }
  });
}
const findJob = (slug) => { const j = queue.read().jobs.find((x) => x.slug === slug); if (!j) throw new Error('Unknown video ' + slug); return j; };
const slugify = (t) => String(t).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'idea';

function registerIpc() {
  handle('state', () => buildState());
  handle('log', (key) => host.getLog(key));
  handle('settings:set', async (partial) => {
    const before = store.get();
    const after = store.set(partial);
    if (before.startWithWindows !== after.startWithWindows) applyLoginItem();
    if (before.branch !== after.branch || before.repoOwner !== after.repoOwner || before.repoName !== after.repoName) host.tick().catch(() => {});
    if (!before.autoRender && after.autoRender) host.tick().catch(() => {});
    pushState();
    return after;
  });
  handle('token:set', async (token) => {
    const t = String(token || '').trim();
    if (!t) { store.setToken(null); pushState(); return { removed: true }; }
    store.setToken(t);
    try {
      const r = await queue.checkToken();
      if (!r.canPush) { store.setToken(null); throw new Error('This token can read the repo but cannot write to it. Give it Contents: Read and write.'); }
      pushState();
      host.tick().catch(() => {});
      return r;
    } catch (e) { store.setToken(null); pushState(); throw e; }
  });
  handle('folder:choose', async () => {
    const r = await dialog.showOpenDialog(win, { title: 'Save finished videos to', defaultPath: store.get().outputRoot, properties: ['openDirectory', 'createDirectory'] });
    if (r.canceled || !r.filePaths[0]) return null;
    store.set({ outputRoot: r.filePaths[0] });
    pushState();
    return r.filePaths[0];
  });
  handle('open:path', async (p) => { if (!allowedPath(p) && path.resolve(p) !== path.resolve(store.get().outputRoot)) throw new Error('Not allowed'); fs.mkdirSync(p, { recursive: true }); const err = await shell.openPath(p); if (err) throw new Error(err); });
  handle('open:item', (p) => { if (!allowedPath(p)) throw new Error('Not allowed'); shell.showItemInFolder(p); });
  handle('open:external', (url) => { if (!/^https:\/\//.test(url)) throw new Error('Not allowed'); return shell.openExternal(url); });
  handle('open:logs', () => shell.openPath(paths.logsDir));
  handle('sync', () => host.tick());
  handle('render', async (slug) => { findJob(slug); await host.requestRender(slug); });
  handle('render:cancel', () => host.cancel());
  handle('render:remove', (slug) => host.removePending(slug));
  handle('stills', (slug) => { findJob(slug); host.requestStills(slug); });
  handle('browser:retry', () => { host.browser.ready = false; return host.ensureBrowser(); });
  handle('worker:pause', (paused) => { store.set({ autoRender: !paused }); if (!paused) host.tick().catch(() => {}); pushState(); });

  handle('idea:add', async ({ title, notes, style, language }) => {
    if (!title || !String(title).trim()) throw new Error('Give the idea a title');
    let id = `${new Date().toISOString().slice(0, 10)}-${slugify(title)}`;
    const taken = new Set(queue.read().ideas.map((i) => i.id));
    for (let n = 2; taken.has(id); n++) id = `${new Date().toISOString().slice(0, 10)}-${slugify(title)}-${n}`;
    const idea = { id, title: String(title).trim(), notes: String(notes || '').trim(), language: language || 'English', ...(String(style || '').trim() ? { style: String(style).trim(), styleBy: 'you' } : {}), score: null, sources: [], status: 'new', addedBy: 'you', pitchedAt: new Date().toISOString() };
    await queue.writeJson(`ideas/${id}.json`, idea, `studio: new idea ${id}`);
    return idea;
  });
  const decideIdea = async (id, status) => {
    const idea = queue.read().ideas.find((i) => i.id === id);
    if (!idea) throw new Error('Unknown idea');
    const { scriptText, ...stored } = idea;
    await queue.writeJson(`ideas/${id}.json`, { ...stored, status, decidedAt: new Date().toISOString() }, `studio: ${status} idea ${id}`);
  };
  handle('idea:approve', (id) => decideIdea(id, 'approved'));
  handle('idea:skip', (id) => decideIdea(id, 'skipped'));
  handle('idea:undo', (id) => decideIdea(id, 'new'));
  const decideScript = async (id, patch, msg) => {
    const idea = queue.read().ideas.find((i) => i.id === id);
    if (!idea) throw new Error('Unknown idea');
    const { scriptText, ...stored } = idea;
    await queue.writeJson(`ideas/${id}.json`, { ...stored, ...patch, scriptDecidedAt: new Date().toISOString() }, `studio: ${msg} ${id}`);
  };
  handle('idea:script-approve', (id) => decideScript(id, { scriptStatus: 'approved', scriptLocked: true }, 'approved script'));
  handle('idea:script-changes', ({ id, note }) => {
    if (!note || !String(note).trim()) throw new Error('Write what to change');
    return decideScript(id, { scriptStatus: 'changes', scriptNotes: String(note).trim(), scriptLocked: false }, 'script changes for');
  });

  handle('caption:save', async (slug, text) => { findJob(slug); await queue.putFile(`jobs/${slug}/caption.txt`, String(text).replace(/\r\n/g, '\n').trimEnd() + '\n', `studio: caption ${slug}`); });
  const writeReview = async (slug, patch, msg) => {
    const j = findJob(slug);
    const review = { postDate: j.job.postDate, postTime: j.job.postTime || store.get().postTime, platforms: store.get().platforms, ...(j.review || {}), ...patch };
    await queue.writeJson(`jobs/${slug}/review.json`, review, msg);
    return review;
  };
  handle('video:approve', (slug, opts = {}) => writeReview(slug, { approved: true, approvedAt: new Date().toISOString(), ...opts }, `studio: approve ${slug}`));
  handle('video:unapprove', (slug) => writeReview(slug, { approved: false, approvedAt: null }, `studio: unapprove ${slug}`));
  handle('video:platforms', (slug, platforms) => writeReview(slug, { platforms }, `studio: platforms ${slug}`));
  handle('schedule:move', async (slug, date, otherSlug, otherDate) => {
    await writeReview(slug, { postDate: date }, `studio: move ${slug} to ${date}`);
    if (otherSlug) await writeReview(otherSlug, { postDate: otherDate }, `studio: move ${otherSlug} to ${otherDate}`);
  });
  handle('autopilot:set', async (autopilot) => { await queue.writeJson('config/autopilot.json', autopilot, 'studio: autopilot rules'); });
  handle('improvement:set', async (id, status) => {
    const imp = queue.read().improvements.find((i) => i.id === id);
    if (!imp) throw new Error('Unknown proposal');
    await queue.writeJson(`improvements/${id}.json`, { ...imp, status, decidedAt: new Date().toISOString() }, `studio: ${status} proposal ${id}`);
  });
  handle('post:links', async (slug, links) => {
    const j = findJob(slug);
    const clean = Object.fromEntries(Object.entries(links || {}).map(([k, v]) => [k, String(v || '').trim()]).filter(([, v]) => /^https:\/\//.test(v)));
    const any = Object.keys(clean).length > 0;
    await queue.writeJson(`jobs/${slug}/post.json`, { ...(j.post || {}), posted: any, postedAt: (j.post && j.post.postedAt) || (any ? new Date().toISOString() : null), links: clean, by: 'manual upload' }, `studio: post links ${slug}`);
    refreshStats().catch(() => {});
  });
  handle('stats:manual', async (slug, platform, nums) => {
    const j = findJob(slug);
    if (!['tiktok', 'instagram', 'youtube'].includes(platform)) throw new Error('Unknown platform');
    const toNum = (v) => (v === '' || v == null ? null : Math.max(0, Math.round(Number(String(v).replace(/[.,\s]/g, '')))));
    const now = new Date().toISOString();
    const entry = { views: toNum(nums.views), likes: toNum(nums.likes), comments: toNum(nums.comments), shares: toNum(nums.shares), source: 'manual', enteredAt: now };
    const prev = j.stats || {};
    const history = [...(prev.history || []), { at: now, platform, ...entry }].slice(-200);
    await queue.writeJson(`jobs/${slug}/stats.json`, { ...prev, [platform]: entry, history }, `studio: ${platform} numbers ${slug}`);
  });
  handle('stats:refresh', () => refreshStats());
  handle('youtube:key', async (key) => {
    const k = String(key || '').trim();
    if (!k) { store.setYoutubeKey(null); pushState(); return { removed: true }; }
    store.setYoutubeKey(k);
    try { await ytFetch('videos?part=id&chart=mostPopular&maxResults=1'); pushState(); refreshStats().catch(() => {}); return { ok: true }; }
    catch (e) { store.setYoutubeKey(null); pushState(); throw e; }
  });
  handle('publisher:connect', (id) => publishers.byId[id].connect({ store }));
  handle('update:check', () => checkUpdates(true));
  handle('update:install', () => { quitting = true; if (autoUpdater) autoUpdater.quitAndInstall(false, true); });
}

// ---------- boot ----------
app.on('second-instance', showWindow);
app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', (e) => { if (!quitting) e.preventDefault(); });
app.on('will-quit', () => { if (host) host.stop(); });

app.whenReady().then(() => {
  paths = resolvePaths();
  store = new Store(paths.userData);
  queue = new Queue({ repoDir: paths.repoDir, getSettings: () => store.get(), getToken: () => store.getToken(), fetchImpl: (u, o) => net.fetch(u, o) });
  host = new WorkerHost({ paths, queue, getSettings: () => store.get() });
  registerProtocol();
  registerIpc();
  const hidden = process.argv.includes('--hidden');
  createWindow(!hidden);
  createTray();
  applyLoginItem();
  setupUpdater();

  queue.on('changed', pushState);
  queue.on('synced', pushState);
  host.on('change', () => {
    pushState(); pushLive();
    // keep Windows from sleeping mid-render
    if (host.current && blocker === null) blocker = powerSaveBlocker.start('prevent-app-suspension');
    if (!host.current && blocker !== null) { powerSaveBlocker.stop(blocker); blocker = null; }
  });
  host.on('progress', () => { pushLive(); updateTrayThrottled(); });
  host.on('log', (l) => { if (win && !win.isDestroyed()) win.webContents.send('log', l); });
  host.on('rendered', ({ slug, result }) => {
    if (Notification.isSupported()) {
      const n = new Notification({ title: 'Render finished', body: `${slug}: ${result.width}x${result.height}, ${result.duration.toFixed(1)} s, saved to ${result.outDir}` });
      n.on('click', () => shell.openPath(result.outDir));
      n.show();
    }
  });
  host.on('failed', ({ slug, error }) => { if (Notification.isSupported()) new Notification({ title: 'Render failed', body: `${slug}: ${error}` }).show(); });
  host.start();
  setInterval(() => postingTick().catch(() => {}), 60 * 1000);
  setTimeout(() => refreshStats().catch(() => {}), 30 * 1000);
  setInterval(() => refreshStats().catch(() => {}), 6 * 3600 * 1000);
});

let trayT = 0;
function updateTrayThrottled() { const n = Date.now(); if (n - trayT > 3000) { trayT = n; updateTray(); } }
