/* Shorts Studio dashboard. Plain JS, no build step. State comes from the main process over IPC. */
'use strict';

const api = window.studio;
let S = null; // full state from main
let live = { current: null, browser: null };
const ui = {
  screen: (location.hash || '#pipeline').slice(1),
  studioSlug: null,
  stillIdx: 0,
  castSel: 0,
  weekOffset: 0,
  dirty: false,
  logKey: null,
};
const logs = {}; // key -> lines (live)

// ---------- helpers ----------
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const $ = (sel, root = document) => root.querySelector(sel);
const pct = (x) => `${Math.max(0, Math.min(100, Math.round((x || 0) * 100)))}%`;
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const parseYmd = (s) => { const [y, m, d] = String(s || '').split('-').map(Number); return y ? new Date(y, m - 1, d) : null; };
const fmtDate = (s) => { const d = parseYmd(s); return d ? `${DAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}` : 'No date'; };
const fmtDur = (sec) => { if (!sec && sec !== 0) return ''; const s = Math.round(sec); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const fmtBytes = (b) => (b ? (b / 1048576).toFixed(1) + ' MB' : '');
const ago = (iso) => { if (!iso) return 'never'; const s = Math.round((Date.now() - new Date(iso)) / 1000); if (s < 60) return `${s} s ago`; if (s < 3600) return `${Math.round(s / 60)} min ago`; return new Date(iso).toLocaleString(); };
const timeOf = (sec) => fmtDur(sec);

function toast(msg, err = false) {
  const t = $('#toast');
  t.textContent = msg; t.className = 'show' + (err ? ' err' : '');
  clearTimeout(toast._t); toast._t = setTimeout(() => { t.className = ''; }, err ? 6000 : 2600);
}

async function act(name, ...args) {
  try { return await api.call(name, ...args); }
  catch (e) { toast(e.message, true); throw e; }
}

const fmtNum = (n) => (n == null ? null : n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1).replace(/\.0$/, '') + 'K' : n.toLocaleString('en-US'));
const STAT_PLATS = [['youtube', 'YouTube'], ['tiktok', 'TikTok'], ['instagram', 'Instagram']];
function statTotal(j, field) {
  const st = j.stats || {}; let sum = null; const parts = [];
  for (const [k, name] of STAT_PLATS) { const v = st[k] && st[k][field]; if (v != null) { sum = (sum || 0) + v; parts.push(`${name} ${fmtNum(v)}${st[k].source === 'manual' ? ' (typed in)' : ''}`); } }
  return { sum, detail: parts.join(' · ') };
}
const PLAT_NAMES = { tiktok: 'TikTok', youtube: 'Shorts', instagram: 'Reels' };
const platList = (p) => Object.entries(p || {}).filter(([, on]) => on).map(([k]) => PLAT_NAMES[k] || k).join(', ') || 'No platforms';

// ---------- job helpers ----------
function stageOf(j) {
  if (j.post && j.post.posted) return 'posted';
  if (j.review && j.review.approved) return 'scheduled';
  if ((j.status && j.status.state === 'done') || j.hasFinal) return 'review';
  return 'producing';
}
// true when this computer finished a render more recently than the request in the repo (e.g. the status push failed)
function localIsNewer(j) {
  const loc = j.local; const s = j.status || {};
  if (!loc || !loc.finishedAt || (loc.state !== 'done' && loc.state !== 'failed')) return false;
  const rid = s.requestId || 'initial';
  return loc.requestId === rid || rid === 'initial' || (s.requestedAt && loc.finishedAt > s.requestedAt) || (!s.requestedAt && loc.requestId > rid);
}
function isCurrent(j, kind = 'render') { const c = live.current || (S && S.worker.current); return c && c.slug === j.slug && c.kind === kind; }
function isPending(j, kind = 'render') { return S.worker.pending.some((p) => p.slug === j.slug && p.kind === kind); }
function renderStateText(j) {
  const c = live.current || S.worker.current;
  if (c && c.slug === j.slug && c.kind === 'render') {
    const st = { starting: 'Starting', preparing: 'Preparing', bundling: 'Bundling', selecting: 'Opening the composition', rendering: 'Rendering', muxing: 'Adding the sound mix', saving: 'Saving files' }[c.stage] || c.stage;
    const frames = c.stage === 'rendering' && c.totalFrames ? ` · frame ${c.renderedFrames || 0} of ${c.totalFrames}` : '';
    const conc = c.stage === 'rendering' && c.concurrency ? ` · ${c.concurrency} tab${c.concurrency > 1 ? 's' : ''}` : '';
    return `${st} ${c.stage === 'rendering' || c.stage === 'bundling' ? pct(c.progress) : ''}${frames}${conc}`.trim();
  }
  if (isPending(j)) return 'Waiting in line on this computer';
  const s = j.status || {};
  const loc = j.local;
  if (localIsNewer(j)) return loc.state === 'done' ? `Rendered here ${new Date(loc.finishedAt).toLocaleString()}` : `Failed here: ${loc.error}`;
  if (s.state === 'failed') return `Failed: ${s.error || 'see the log'}`;
  if (s.state === 'rendering') return s.machine && s.machine !== S.hostname ? `Rendering on ${s.machine}` : 'Rendering';
  if (s.state === 'done') return `Rendered ${s.finishedAt ? new Date(s.finishedAt).toLocaleString() : ''}${s.machine ? ' on ' + s.machine : ''}`;
  if (loc && loc.state === 'failed') return `Failed here: ${loc.error}`;
  if (s.state === 'queued' || !s.state) return S.worker.browser.ready ? (S.settings.autoRender ? 'Queued, starts on the next check' : 'Queued, worker paused') : 'Queued, waiting for the render browser';
  return s.state;
}
function renderProgress(j) {
  const c = live.current || S.worker.current;
  if (c && c.slug === j.slug && c.kind === 'render') {
    const order = ['starting', 'preparing', 'bundling', 'selecting', 'rendering', 'muxing', 'saving'];
    if (c.stage === 'rendering') return 0.1 + 0.85 * (c.progress || 0);
    if (c.stage === 'bundling') return 0.02 + 0.06 * (c.progress || 0);
    return Math.max(0, order.indexOf(c.stage)) / order.length * (c.stage === 'muxing' || c.stage === 'saving' ? 1 : 0.1);
  }
  if (localIsNewer(j)) return j.local.state === 'done' ? 1 : 0;
  return j.status && j.status.state === 'done' ? 1 : 0;
}
const firstStill = (j) => (j.stills[0] ? j.stills[0].url : '');
const scriptLines = (md) => {
  if (!md) return [];
  const m = /##\s*Script[^\n]*\n([\s\S]*?)(\n##\s|$)/.exec(md);
  return (m ? m[1] : md).split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#'));
};

// ---------- sidebar worker card ----------
function workerCard() {
  if (!S) return '';
  const w = S.worker; const b = live.browser || w.browser; const c = live.current || w.current;
  let status;
  if (b && b.downloading) status = `<div class="warn">● Downloading render browser ${pct(b.percent)}</div><div class="bar"><div style="width:${pct(b.percent)}"></div></div>`;
  else if (b && b.error) status = `<div class="bad">● Render browser missing</div>`;
  else if (b && !b.ready) status = `<div class="warn">● Getting ready</div>`;
  else if (c && c.kind === 'render') status = `<div class="ok">● Rendering ${esc(c.slug)} ${c.stage === 'rendering' ? pct(c.progress) : ''}</div><div class="bar"><div style="width:${pct(c.stage === 'rendering' ? c.progress : 0.02)}"></div></div>`;
  else if (c && c.kind === 'stills') status = `<div class="ok">● Making stills for ${esc(c.slug)}</div>`;
  else if (!S.settings.autoRender) status = `<div class="warn">● Paused</div>`;
  else status = `<div class="ok">● Online, waiting for jobs</div>`;
  const q = S.queue;
  return `<div class="t">Render worker</div><div class="s">${esc(S.hostname)}</div>${status}
    <div class="s small" style="margin-top:6px">Queue checked ${esc(ago(q.lastSync))}${q.syncError ? ' · <span class="bad">sync error</span>' : ''}</div>`;
}

// ---------- banners ----------
function banners() {
  const out = [];
  const b = live.browser || S.worker.browser;
  if (b.downloading) out.push(`<div class="banner info"><b>Getting the render browser ready</b><span>One-time download, about 100 MB${b.totalSizeInBytes ? ` (${fmtBytes(b.downloadedBytes)} of ${fmtBytes(b.totalSizeInBytes)})` : ''}</span><div class="bar"><div data-live="browser" style="width:${pct(b.percent)}"></div></div><b data-live="browser-pct">${pct(b.percent)}</b></div>`);
  else if (b.error) out.push(`<div class="banner bad"><span><b>The render browser could not be downloaded.</b> ${esc(b.error)}</span><button class="btn sm" data-act="browser-retry">Try again</button></div>`);
  else if (!b.ready) out.push(`<div class="banner info"><b>Checking the render browser</b><span>This takes a moment on first launch.</span></div>`);
  if (!S.settings.hasToken) out.push(`<div class="banner warn"><span><b>Connect GitHub</b> so the app can save approvals and push render status to the queue. Rendering works without it.</span><button class="btn sm primary" data-act="settings">Connect</button></div>`);
  if (S.worker.pushError && S.settings.hasToken) out.push(`<div class="banner warn"><span><b>Could not save to GitHub:</b> ${esc(S.worker.pushError)}</span></div>`);
  if (S.queue.syncError) out.push(`<div class="banner bad"><span><b>Could not pull the queue:</b> ${esc(S.queue.syncError)}</span><button class="btn sm" data-act="sync">Try again</button></div>`);
  if (S.update && S.update.status === 'ready') out.push(`<div class="banner ok"><span><b>Update ready.</b> ${esc(S.update.message)}</span><button class="btn sm primary" data-act="update-install">Restart now</button></div>`);
  return out.join('');
}

// ---------- screens ----------
const STEPS = [['Ideas', 'Agent'], ['Approve idea', 'You'], ['Script + fact-check', 'Agent'], ['Cast and set', 'You'], ['Voice + timing', 'Auto'], ['Shot plan', 'Agent'], ['Render + sound', 'Auto'], ['Critic + QA', 'Agent'], ['Final review', 'You'], ['Schedule + post', 'Auto'], ['Analytics + improve', 'Agent']];

function ideaLook(i) {
  const cast = (i.cast || []).map((c) => (typeof c === 'string' ? c : c.name + (c.look ? ` (${c.look})` : ''))).join(', ');
  const tags = [i.engine, i.world, i.setting, i.rakaRole && 'Raka: ' + i.rakaRole].filter(Boolean).map((t) => `<span class="pill grey">${esc(t)}</span>`).join(' ');
  const test = i.test ? `<span class="pill ${i.test.arm === 'test' ? 'info' : 'grey'}">${esc(i.test.arm === 'test' ? 'Test: ' + i.test.variable : 'Control')} · ${esc(i.test.postDate || '')}</span> ` : '';
  return `${test || tags ? `<div class="small" style="display:flex;flex-wrap:wrap;gap:4px">${test}${tags}</div>` : ''}<div class="small"><span class="pill grey">Style: ${esc(i.style || 'agent picks')}</span>${i.styleNotes ? ` <span class="muted">${esc(i.styleNotes)}</span>` : ''}</div>${cast ? `<div class="meta">Cast: ${esc(cast)}</div>` : ''}`;
}

function screenPipeline() {
  const jobs = S.jobs;
  const ideasNew = S.ideas.filter((i) => i.status === 'new' || !i.status).sort((a, b) => (b.score || 0) - (a.score || 0));
  const ideasApproved = S.ideas.filter((i) => i.status === 'approved' && !jobs.some((j) => j.job.ideaId === i.id));
  const by = { producing: [], review: [], scheduled: [], posted: [] };
  for (const j of jobs) by[stageOf(j)].push(j);
  by.scheduled.sort((a, b) => String(a.postDate).localeCompare(String(b.postDate)));
  const next = by.scheduled.find((j) => parseYmd(j.postDate) >= new Date(new Date().toDateString()));
  const ap = S.autopilot;
  const col = (title, n, body) => `<div class="col"><h3>${esc(title)} · ${n}</h3>${body || '<div class="empty">Nothing here</div>'}</div>`;

  const ideaCards = ideasNew.map((i) => `<div class="bcard">
      <div class="row small muted" style="justify-content:space-between"><span>${i.addedBy === 'you' ? 'Your idea' : 'Idea agent'}</span><b style="color:var(--ink)">${i.score != null ? 'Score ' + esc(i.score) : 'Not scored'}</b></div>
      <div class="title">${esc(i.title)}</div>
      ${i.hook ? `<div class="small" style="font-style:italic">"${esc(i.hook)}"</div>` : ''}
      ${i.pitch || i.notes ? `<div class="meta">${esc(i.pitch || i.notes)}</div>` : ''}
      ${ideaLook(i)}
      <div class="meta">${(i.sources || []).length} sources${(i.sources || []).slice(0, 3).map((src, k) => ` · <a href="${esc(src.url)}" data-ext="${esc(src.url)}" style="color:var(--blue)">${k + 1}</a>`).join('')} · ${esc(i.language || 'English')}</div>
      <div class="row"><button class="btn sm primary" style="flex:1" data-act="idea-approve" data-id="${esc(i.id)}">Approve</button><button class="btn sm ghost" style="flex:1" data-act="idea-skip" data-id="${esc(i.id)}">Skip</button></div>
    </div>`).join('') + `<button class="btn sm ghost" data-act="idea-new">+ Add an idea</button>`;
  const scriptState = (i) => i.scriptStatus === 'review' ? ['Script ready for you to read', 'var(--amber)']
    : i.scriptStatus === 'changes' ? ['Rewriting with your notes', 'var(--muted)']
    : i.scriptStatus === 'approved' ? ['Script approved. Production next.', 'var(--green)']
    : ['Waiting for the script agent', 'var(--muted)'];
  const scriptCards = ideasApproved.map((i) => { const [t, c] = scriptState(i); return `<div class="bcard"><div class="title">${esc(i.title)}</div><div class="meta" style="color:${c};font-weight:600">${esc(t)}</div>${ideaLook(i)}<div class="row">${i.scriptText ? `<button class="btn sm ${i.scriptStatus === 'review' ? 'primary' : 'ghost'}" style="flex:1" data-act="script-read" data-id="${esc(i.id)}">Read script</button>` : ''}${i.scriptStatus === 'approved' ? '' : `<button class="btn sm ghost" data-act="idea-undo" data-id="${esc(i.id)}">Undo</button>`}</div></div>`; }).join('');
  const prodCards = by.producing.map((j) => {
    const failed = localIsNewer(j) ? j.local.state === 'failed' : (j.status && j.status.state === 'failed');
    const busy = isCurrent(j) || isPending(j);
    return `<div class="bcard">
      <div class="title">${esc(j.job.title)}</div>
      <div class="meta" data-live-text="${esc(j.slug)}" style="${failed ? 'color:var(--red);font-weight:600' : ''}">${esc(renderStateText(j))}</div>
      <div class="bar"><div data-live-bar="${esc(j.slug)}" style="width:${pct(renderProgress(j))}"></div></div>
      <div class="row">${busy ? '' : `<button class="btn sm primary" data-act="render" data-slug="${esc(j.slug)}">${failed ? 'Re-run' : 'Render now'}</button>`}<button class="btn sm ghost" data-act="open-studio" data-slug="${esc(j.slug)}">Open</button></div>
    </div>`;
  }).join('');
  const reviewCards = by.review.map((j) => `<button type="button" class="bcard review" data-act="open-studio" data-slug="${esc(j.slug)}">
      ${firstStill(j) ? `<img class="thumb" src="${esc(firstStill(j))}" alt="">` : '<div class="thumb"></div>'}
      <div style="display:flex;flex-direction:column;gap:4px"><div class="title">${esc(j.job.title)}</div><div class="meta">${esc(fmtDur(j.status && j.status.output ? j.status.output.durationSec : j.job.durationSec))}${j.hasFinal ? ' · final.mp4 saved' : ' · rendered on ' + esc((j.status && j.status.machine) || 'another computer')}</div><div class="small" style="font-weight:600;color:var(--blue)">Open to review →</div></div>
    </button>`).join('');
  const schedCards = by.scheduled.map((j) => `<div class="bcard"><div class="title">${esc(j.job.title)}</div><div class="meta">${esc(fmtDate(j.postDate))} ${esc(j.postTime)} · ${esc(platList(j.review.platforms))}</div>${j.postNote ? `<div class="small" style="color:var(--amber)">${esc(j.postNote)}</div>` : ''}</div>`).join('');
  const postedCards = by.posted.map((j) => `<div class="bcard"><div class="title">${esc(j.job.title)}</div><div class="meta">${esc(fmtDate((j.post.postedAt || '').slice(0, 10)))} · ${statTotal(j, 'views').sum != null ? fmtNum(statTotal(j, 'views').sum) + ' views' : 'no numbers yet'}</div></div>`).join('');

  return `${banners()}
  <header class="head"><div><h1>Pipeline</h1><p>Every video, from idea to posted. Autopilot is <b style="color:${ap.paused ? 'var(--amber)' : 'var(--green)'}">${ap.paused ? 'paused' : 'on'}</b>: ${ap.rules.oneADay && ap.rules.oneADay.on ? ((ap.rules.oneADay.perDay || 1) + (ap.rules.oneADay.perDay > 1 ? ' videos' : ' video') + ' a day') : 'no daily video'}, you approve ideas and finals.</p></div>
    <div class="row"><button class="btn" data-act="autopilot-pause">${ap.paused ? 'Resume autopilot' : 'Pause autopilot'}</button><button class="btn primary" data-act="idea-new">+ New idea</button></div></header>
  <section class="grid cols-4" aria-label="This week">
    <div class="card stat"><div class="k">Ideas waiting</div><div class="v">${ideasNew.length}</div></div>
    <div class="card stat"><div class="k">In production</div><div class="v">${by.producing.length + ideasApproved.length}</div></div>
    <div class="card stat"><div class="k">Scheduled</div><div class="v">${by.scheduled.length}</div></div>
    <div class="card stat"><div class="k">Next post</div><div class="v" style="font-size:${next ? 24 : 28}px">${next ? esc(fmtDate(next.postDate).split(' ').slice(0, 1).join('') + ' ' + next.postTime) : 'None'}</div></div>
  </section>
  <section class="card" aria-label="How a video moves">
    <div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="margin:0">How a video moves</h2><div class="small muted"><span class="tag agent">Agent</span> Claude step · <span class="tag auto">Auto</span> app · <span class="tag you">You</span> approval</div></div>
    <div class="steps">${STEPS.map(([n, t], i) => `<div class="step"><span class="n">${i + 1}</span><span class="nm">${esc(n)}</span><span class="tag ${t.toLowerCase()}">${t}</span></div>`).join('')}</div>
  </section>
  <section class="board-wrap" aria-label="Board"><div class="board">
    ${col('Ideas', ideasNew.length, ideaCards)}
    ${col('Script', ideasApproved.length, scriptCards)}
    ${col('Producing', by.producing.length, prodCards)}
    ${col('Your review', by.review.length, reviewCards)}
    ${col('Scheduled', by.scheduled.length, schedCards)}
    ${col('Posted', by.posted.length, postedCards)}
  </div></section>`;
}

function screenStudio() {
  if (!S.jobs.length) return `${banners()}<header class="head"><h1>Video studio</h1></header><div class="card muted">No videos in the queue yet.</div>`;
  const j = S.jobs.find((x) => x.slug === ui.studioSlug) || S.jobs.find((x) => stageOf(x) === 'review') || S.jobs[0];
  ui.studioSlug = j.slug;
  const job = j.job;
  const lines = scriptLines(j.script);
  const busy = isCurrent(j) || isPending(j);
  const rendered = j.hasFinal || (j.status && j.status.state === 'done') || (localIsNewer(j) && j.local.state === 'done');
  const approved = j.review && j.review.approved;
  const stills = j.stills;
  if (ui.stillIdx >= stills.length) ui.stillIdx = 0;
  const sel = stills[ui.stillIdx];
  const shotOf = (frame) => { const i = j.shots.findIndex((s) => frame >= s.a && frame < s.b); return i >= 0 ? i + 1 : null; };
  const cast = (S.cast && S.cast.characters) || [];
  const castNames = (job.cast || []).map((id) => (cast.find((c) => c.id === id) || { name: id }).name).join(', ');
  const out = j.status && j.status.output;
  const stillsBusy = isCurrent(j, 'stills') || isPending(j, 'stills');
  const check = [
    ['Script', !!j.script, lines.length ? `${lines.length} lines` : 'missing'],
    ['Sources', !!j.sources, j.sources ? 'sources.md' : 'missing'],
    ['Voice', j.has.voice, j.has.voice ? 'voice.wav' : 'missing'],
    ['Word timing', j.has.words, j.has.words ? 'words.json' : 'missing'],
    ['Shot plan', j.shots.length > 0 && j.has.composition, j.shots.length ? `${j.shots.length} shots, ${j.shots.filter((s) => s.xfade).length} crossfades` : 'missing'],
    ['Storyboard stills', stills.length > 0, stills.length ? `${stills.length} frames${j.stillsSource === 'repo' ? ' (from the queue)' : ''}` : 'not made yet'],
    ['Sound mix', j.has.mix, j.has.mix ? 'mix.wav' : 'missing'],
    ['Render', !!rendered, rendered ? (out ? `${out.width}×${out.height} · ${fmtDur(out.durationSec)}` : 'done') : (j.status && j.status.state) || 'queued'],
    ['Saved to output folder', j.hasFinal, j.hasFinal ? fmtBytes(j.finalBytes) : 'not on this computer yet'],
  ];
  const logKey = `render:${j.slug}`;
  ui.logKey = logKey;
  return `${banners()}
  <div class="tabs" role="tablist" aria-label="Videos">${S.jobs.map((x) => `<button class="tab ${x.slug === j.slug ? 'on' : ''}" role="tab" aria-selected="${x.slug === j.slug}" data-act="studio-pick" data-slug="${esc(x.slug)}">#${esc(x.job.number || '')} ${esc(x.job.title)}</button>`).join('')}</div>
  <header class="head"><div>
      <h1>${esc(job.title)}</h1>
      <p>${esc(job.language || 'English')} · ${esc(fmtDur(out ? out.durationSec : job.durationSec))} · ${esc(job.frames)} frames · Template "${esc(job.template || '')}" · Cast: ${esc(castNames)}</p>
    </div>
    <div class="row">
      ${busy ? `<button class="btn danger" data-act="cancel">${isCurrent(j) ? 'Stop render' : 'Remove from line'}</button>` : `<button class="btn" data-act="render" data-slug="${esc(j.slug)}">${rendered || (j.status && j.status.state === 'failed') ? 'Re-run render' : 'Render now'}</button>`}
      ${approved ? `<button class="btn good" data-act="unapprove" data-slug="${esc(j.slug)}">✓ Scheduled ${esc(fmtDate(j.postDate))} ${esc(j.postTime)}</button>`
        : `<button class="btn primary" data-act="approve" data-slug="${esc(j.slug)}" ${rendered ? '' : 'disabled title="Render it first"'}>Approve and schedule</button>`}
    </div></header>
  <div class="split">
    <section class="card a script" aria-label="Script">
      <div class="row" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0">Script</h2><span class="pill ok">${j.sources ? 'Sources attached' : 'No sources'}</span></div>
      <ol>${lines.map((l, i) => `<li><span class="n">${i + 1}</span><span>${esc(l)}</span></li>`).join('')}</ol>
      <details><summary>Facts and sources</summary><div class="sources">${esc((j.sources || '').replace(/^# .*\n+/, ''))}</div></details>
    </section>
    <section class="b" aria-label="Video">
      <div class="card">
        <div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="margin:0">${j.hasFinal ? 'Final video' : 'Storyboard'} · ${j.shots.length} shots</h2>
          <button class="btn sm ghost" data-act="stills" data-slug="${esc(j.slug)}" ${stillsBusy ? 'disabled' : ''}>${stillsBusy ? 'Making stills…' : stills.length ? 'Remake stills from the latest code' : 'Make storyboard stills'}</button></div>
        <div class="viewer">
          ${j.hasFinal ? `<video controls preload="metadata" src="${esc(j.finalUrl)}" ${firstStill(j) ? `poster="${esc(firstStill(j))}"` : ''}></video>` : ''}
          ${sel ? `<img class="big" src="${esc(sel.url)}" alt="Storyboard frame ${esc(sel.frame)}">` : `<div class="big" style="display:flex;align-items:center;justify-content:center;color:#c9bfd0;padding:20px;text-align:center">No stills yet</div>`}
          <div style="flex:1;min-width:220px;display:flex;flex-direction:column;gap:10px">
            ${sel ? `<div><b>Shot ${esc(shotOf(sel.frame) || '?')}</b> <span class="muted">· frame ${esc(sel.frame)} · ${esc(timeOf(sel.frame / (job.fps || 30)))}</span></div>` : ''}
            <div class="small muted">Stills come from the real composition at the middle of each shot, rendered by the worker.</div>
            <div class="card" style="padding:12px">
              <div class="small" style="font-weight:600;margin-bottom:6px">Render</div>
              <div class="small" data-live-text="${esc(j.slug)}">${esc(renderStateText(j))}</div>
              <div class="bar" style="margin-top:8px"><div data-live-bar="${esc(j.slug)}" style="width:${pct(renderProgress(j))}"></div></div>
              <div class="small muted" style="margin-top:8px">2K ${esc(Math.round((job.width || 1080) * (job.render ? job.render.scale : 1)))}×${esc(Math.round((job.height || 1920) * (job.render ? job.render.scale : 1)))} · crf ${esc(job.render ? job.render.crf : '')} · ${esc(S.settings.gl || 'angle')} · ${esc(job.render ? job.render.concurrency : 2)} tabs, retry at ${esc(job.render ? job.render.retryConcurrency : 1)}</div>
            </div>
          </div>
        </div>
        <div class="stills" style="margin-top:12px">${stills.map((s, i) => `<button type="button" class="still ${i === ui.stillIdx ? 'on' : ''}" data-act="still" data-i="${i}" aria-label="Shot ${esc(shotOf(s.frame) || i + 1)}"><img src="${esc(s.url)}" alt="" loading="lazy"><span>Shot ${esc(shotOf(s.frame) || i + 1)} · ${esc(timeOf(s.frame / (job.fps || 30)))}</span></button>`).join('')}</div>
      </div>
      <div class="grid cols-2">
        <div class="card"><h2>Production</h2><ul class="checklist">${check.map(([k, ok, note]) => `<li><span><span class="${ok ? 'y' : 'x'}">${ok ? '✓' : '○'}</span> ${esc(k)}</span><span class="muted" style="text-align:right">${esc(note)}</span></li>`).join('')}</ul></div>
        <div class="card" style="display:flex;flex-direction:column;gap:10px">
          <h2 style="margin:0">Post details</h2>
          <label class="f" for="cap">Caption and hashtags</label>
          <textarea id="cap" rows="5" data-slug="${esc(j.slug)}">${esc((j.caption || '').trim())}</textarea>
          <div class="row"><button class="btn sm primary" data-act="caption-save" data-slug="${esc(j.slug)}">Save caption</button><span class="small muted">Saved to caption.txt in the queue and the output folder</span></div>
          <div class="small muted">Output folder <code>${esc(j.outDir)}</code></div>
          <div class="row"><button class="btn sm ghost" data-act="open-out" data-path="${esc(j.outDir)}">Open folder</button>${j.hasFinal ? `<button class="btn sm ghost" data-act="show-final" data-path="${esc(j.finalPath)}">Show final.mp4</button>` : ''}</div>
        </div>
      </div>
      <div class="card" style="display:flex;flex-direction:column;gap:12px">
        <div class="row" style="justify-content:space-between"><h2 style="margin:0">Posted and numbers</h2>${j.post && j.post.posted ? '<span class="pill ok">Posted</span>' : '<span class="pill grey">Not posted yet</span>'}</div>
        <div class="small muted">After you upload the video, paste its links here. YouTube numbers update by themselves every 6 hours (needs a YouTube API key in Settings). For TikTok and Instagram, type the numbers from the app.</div>
        <div class="grid cols-2" style="grid-template-columns:repeat(3,minmax(0,1fr))">
          ${STAT_PLATS.map(([k, name]) => `<label class="f">${name} link<input type="text" data-link="${k}" placeholder="https://..." value="${esc((j.post && j.post.links && j.post.links[k]) || '')}"></label>`).join('')}
        </div>
        <div class="row"><button class="btn sm primary" data-act="links-save" data-slug="${esc(j.slug)}">Save links</button>${S.settings.hasYoutubeKey ? `<button class="btn sm ghost" data-act="stats-refresh">Update YouTube numbers now</button>` : ''}</div>
        ${['tiktok', 'instagram'].filter((k) => j.post && j.post.links && j.post.links[k]).map((k) => { const cur = (j.stats && j.stats[k]) || {}; return `<div style="border-top:1px solid var(--line);padding-top:10px">
          <div class="small" style="font-weight:600;margin-bottom:6px">${k === 'tiktok' ? 'TikTok' : 'Instagram'} numbers ${cur.enteredAt ? `<span class="muted">· last typed ${esc(new Date(cur.enteredAt).toLocaleString())}</span>` : ''}</div>
          <div class="row" style="flex-wrap:nowrap">${['views', 'likes', 'comments', 'shares'].map((f) => `<label class="f" style="flex:1">${f}<input type="text" inputmode="numeric" data-num="${k}:${f}" value="${cur[f] != null ? cur[f] : ''}"></label>`).join('')}
          <button class="btn sm primary" style="align-self:flex-end" data-act="stats-save" data-slug="${esc(j.slug)}" data-p="${k}">Save</button></div></div>`; }).join('')}
        ${j.stats && j.stats.youtube ? `<div class="small">YouTube: <b>${fmtNum(j.stats.youtube.views)}</b> views · ${fmtNum(j.stats.youtube.likes) ?? '-'} likes · ${fmtNum(j.stats.youtube.comments) ?? '-'} comments <span class="muted">(read ${esc(new Date(j.stats.youtube.fetchedAt).toLocaleString())})</span></div>` : ''}
      </div>
      <div class="card"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h2 style="margin:0">Render log</h2><button class="btn sm ghost" data-act="open-logs">Open log files</button></div>
        <pre class="log" id="log" data-key="${esc(logKey)}">${esc((logs[logKey] || []).join('\n') || (j.status && j.status.logTail ? j.status.logTail.join('\n') : 'No log yet. It fills in live while this video renders.'))}</pre></div>
    </section>
  </div>`;
}

function screenCast() {
  const c = S.cast || { characters: [], sets: [], templates: [], expressions: [] };
  const chars = c.characters || [];
  if (ui.castSel >= chars.length) ui.castSel = 0;
  const sel = chars[ui.castSel];
  const usedIn = sel ? S.jobs.filter((j) => (j.job.cast || []).includes(sel.of || sel.id)).map((j) => j.job.title) : [];
  return `${banners()}
  <header class="head"><div><h1>Characters and sets</h1><p>Every character and set made so far. Nothing is limited to this list: new episodes bring new characters, worlds and styles, and they get added here.</p></div></header>
  <div class="split">
    <section class="b" aria-label="Cast" style="flex:2 1 560px"><div class="cast-grid">
      ${chars.map((ch, i) => `<button type="button" class="cast-card ${i === ui.castSel ? 'on' : ''}" data-act="cast" data-i="${i}"><img src="assets/cast/${esc(ch.image)}" alt="${esc(ch.name)}"><div class="nm">${esc(ch.name)}</div><div class="small muted">${esc(ch.role)}</div>${ch.style ? `<span class="pill grey" style="margin-top:4px">${esc(ch.style)}</span>` : ''}</button>`).join('')}
    </div></section>
    ${sel ? `<aside class="card a" aria-label="Character" style="display:flex;flex-direction:column;gap:14px">
      <h2 style="margin:0;font-size:20px">${esc(sel.name)}</h2>
      <div class="small"><b>Style:</b> ${esc(sel.style || 'not recorded')}</div>
      <div class="small muted">${esc(c.style || '')}</div>
      <div><div class="small" style="font-weight:600;color:var(--muted);margin-bottom:8px">Colours</div>
        <div class="row">${Object.entries(sel.colors || {}).map(([k, v]) => `<div style="text-align:center"><span class="swatch" style="background:${esc(v)}"></span><div class="small muted">${esc(k)}</div></div>`).join('')}</div></div>
      <div class="small"><b>Expressions ready:</b> ${esc((c.expressions || []).join(', '))}</div>
      <div class="small"><b>In videos:</b> ${esc(usedIn.join(', ') || 'none yet')}</div>
      <div class="small muted">Defined in <code>${esc(sel.source || c.source || '')}</code>. Ask Claude for any change or a brand new character, in any style.</div>
    </aside>` : ''}
  </div>
  <section class="grid cols-2">
    <div class="card"><h2>Sets</h2><div class="chips">${(c.sets || []).map((s) => `<span class="chip">${esc(s)}</span>`).join('')}</div></div>
    <div class="card"><h2>Story templates</h2><ul style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px;font-size:13px">${(c.templates || []).map((t) => `<li><b>${esc(t.name)}</b> · ${esc(t.about)}${t.usedBy ? ` <span class="muted">(${esc((S.jobs.find((j) => j.slug === t.usedBy) || { job: { title: t.usedBy } }).job.title)})</span>` : ''}</li>`).join('')}</ul></div>
  </section>`;
}

function weekStart(offset) {
  const d = new Date(); d.setHours(0, 0, 0, 0);
  const dow = (d.getDay() + 6) % 7; // Monday = 0
  d.setDate(d.getDate() - dow + offset * 7);
  return d;
}
function screenSchedule() {
  const start = weekStart(ui.weekOffset);
  const today = ymd(new Date());
  const days = [...Array(7)].map((_, i) => { const d = new Date(start); d.setDate(d.getDate() + i); return d; });
  const upcoming = S.jobs.filter((j) => !(j.post && j.post.posted)).sort((a, b) => String(a.postDate).localeCompare(String(b.postDate)));
  const slotState = (j) => { const st = stageOf(j); return st === 'scheduled' ? ['Approved', 'var(--blue)'] : st === 'review' ? ['Waiting for your review', '#9a6a00'] : st === 'posted' ? ['Posted', 'var(--green)'] : ['In production', 'var(--muted)']; };
  const s = S.settings;
  return `${banners()}
  <header class="head"><div><h1>Schedule and publish</h1><p>Week of ${start.getDate()} ${MONTHS[start.getMonth()]} ${start.getFullYear()} · posting slot ${esc(s.postTime)} · drag a video to another day to move it</p></div>
    <div class="row"><button class="btn" data-act="week" data-d="-1">← Last week</button><button class="btn" data-act="week" data-d="0">This week</button><button class="btn" data-act="week" data-d="1">Next week →</button></div></header>
  <section class="week-wrap" aria-label="Week"><div class="week">
    ${days.map((d) => { const key = ymd(d); const vids = S.jobs.filter((j) => j.postDate === key); return `<div class="day ${key === today ? 'today' : ''}" data-drop="${key}">
      <div class="row small" style="justify-content:space-between"><b>${DAYS[d.getDay()]}</b><span class="muted">${d.getDate()} ${MONTHS[d.getMonth()]}</span></div>
      ${vids.map((j) => { const [t, c] = slotState(j); return `<div class="slot" draggable="true" data-drag="${esc(j.slug)}"><div class="small" style="font-weight:700">${esc(j.postTime)}</div><div style="font-size:13px;font-weight:600;line-height:1.35">${esc(j.job.title)}</div><div class="small muted">${esc(platList((j.review && j.review.platforms) || s.platforms))}</div><div class="small" style="font-weight:600;color:${c}">${esc(t)}</div></div>`; }).join('')}
      ${vids.length ? '' : '<div class="empty">Open slot</div>'}
    </div>`; }).join('')}
  </div></section>
  <div class="split">
    <section class="card b" aria-label="Order" style="flex:1 1 380px">
      <h2>Posting order</h2>
      <div class="order">${upcoming.map((j, i) => `<div class="order-row"><div class="t"><div style="font-weight:600">${esc(j.job.title)}</div><div class="small muted">${esc(fmtDate(j.postDate))} ${esc(j.postTime)} · ${esc(slotState(j)[0])}</div></div>
        <button class="icon-btn" aria-label="Move earlier" data-act="order" data-i="${i}" data-d="-1" ${i === 0 ? 'disabled' : ''}>↑</button><button class="icon-btn" aria-label="Move later" data-act="order" data-i="${i}" data-d="1" ${i === upcoming.length - 1 ? 'disabled' : ''}>↓</button></div>`).join('') || '<div class="empty">No videos waiting to post</div>'}</div>
      <div class="small muted" style="margin-top:8px">Moving a video swaps its date with its neighbour.</div>
    </section>
    <section class="card b" aria-label="Accounts" style="flex:2 1 460px">
      <h2>Where videos go</h2>
      <div style="display:flex;flex-direction:column;gap:10px">${S.publishers.map((p) => `<div class="plat"><div style="min-width:0;flex:1 1 260px"><div style="font-weight:600;font-size:15px">${esc(p.name)} <span class="pill ${p.connected ? 'ok' : 'grey'}">${p.connected ? 'Connected' : 'Not connected'}</span></div><div class="small muted" style="margin-top:2px">${esc(p.how)}</div></div>
        <div class="row"><button class="btn sm ghost" data-act="connect" data-id="${esc(p.id)}">Connect</button><button class="toggle ${s.platforms[p.id] ? 'on' : ''}" data-act="platform" data-id="${esc(p.id)}" aria-pressed="${!!s.platforms[p.id]}">${s.platforms[p.id] ? 'On' : 'Off'}</button></div></div>`).join('')}</div>
      <div class="small muted" style="margin-top:10px">Posting is not connected yet. Approved videos wait in their slot and are never posted without an account.</div>
    </section>
    <section class="card a" aria-label="Output folder" style="display:flex;flex-direction:column;gap:10px">
      <h2 style="margin:0">Output folder</h2>
      <label class="f">Save finished videos to<input type="text" readonly value="${esc(s.outputRoot)}"></label>
      <div class="row"><button class="btn sm primary" data-act="choose-folder">Change…</button><button class="btn sm ghost" data-act="open-out" data-path="${esc(s.outputRoot)}">Open</button></div>
      <div class="small" style="line-height:1.6">Each video gets its own folder:<code style="display:block;padding:10px;margin-top:6px;white-space:pre-line">${esc((S.jobs[0] && S.jobs[0].job.outputFolder) || 'date_slug')}/
  final.mp4
  caption.txt
  script.md
  sources.md</code></div>
    </section>
  </div>`;
}

function screenInsights() {
  const ap = S.autopilot;
  const rows = S.jobs.filter((j) => j.post && j.post.posted);
  const imps = S.improvements || [];
  return `${banners()}
  <header class="head"><div><h1>Analytics and autopilot</h1><p>Real numbers for every posted video. Every Sunday the improvement agent reads them, researches hooks that work right now, and proposes changes to the playbook.</p></div></header>
  <section class="card" aria-label="Video performance">
    <div class="row" style="justify-content:space-between;margin-bottom:12px"><h2 style="margin:0">Video performance</h2>${S.settings.hasYoutubeKey ? '<button class="btn sm ghost" data-act="stats-refresh">Update YouTube numbers</button>' : '<button class="btn sm ghost" data-act="settings">Add YouTube API key</button>'}</div>
    <div style="overflow-x:auto"><table><thead><tr><th>Video</th><th>Posted</th><th>Views</th><th>Likes</th><th>Comments</th><th>Shares</th><th>Avg watched</th></tr></thead><tbody>
      ${(rows.length ? rows : S.jobs).map((j) => { const cell = (f) => { const t = statTotal(j, f); return t.sum == null ? '<td class="ph">[none yet]</td>' : `<td title="${esc(t.detail)}"><b>${fmtNum(t.sum)}</b><div class="small muted">${esc(t.detail)}</div></td>`; };
        return `<tr><td><a href="#studio" data-act="open-studio" data-slug="${esc(j.slug)}">${esc(j.job.title)}</a></td><td>${j.post && j.post.posted ? esc(fmtDate((j.post.postedAt || '').slice(0, 10))) : '<span class="muted">Not posted</span>'}</td>${cell('views')}${cell('likes')}${cell('comments')}${cell('shares')}<td class="ph" title="Needs YouTube Analytics (account sign-in), added with posting">[needs account access]</td></tr>`; }).join('') || '<tr><td colspan="7" class="muted">No videos yet.</td></tr>'}
    </tbody></table></div>
    <p class="small muted" style="margin:10px 0 0">Only real numbers: YouTube read from the YouTube API, TikTok and Instagram as you typed them (marked "typed in"). Paste a video's links in Video studio to start tracking it. The weekly improvement agent reads these numbers.</p>
  </section>
  <div class="split">
    <section class="card b" aria-label="Proposals" style="flex:2 1 520px">
      <h2>Improvement agent · proposals</h2>
      ${imps.length ? imps.map((p) => `<div class="rule"><div><div class="small muted">${esc(p.area)}</div><div style="font-weight:600">${esc(p.change)}</div><div class="small muted">${esc(p.why)}</div></div>
        ${p.status === 'applied' ? '<span class="pill ok">Added to the playbook</span>' : p.status === 'dismissed' ? '<span class="pill grey">Dismissed</span>' : `<div class="row"><button class="btn sm primary" data-act="imp" data-id="${esc(p.id)}" data-s="applied">Apply</button><button class="btn sm ghost" data-act="imp" data-id="${esc(p.id)}" data-s="dismissed">Dismiss</button></div>`}</div>`).join('')
        : '<div class="empty">No proposals yet. The weekly hook research runs Sundays at 20:32 and adds its proposals here.</div>'}
    </section>
    <section class="card a" aria-label="Autopilot rules">
      <div class="row" style="justify-content:space-between"><h2 style="margin:0">Autopilot rules</h2><button class="btn sm ghost" data-act="autopilot-pause">${ap.paused ? 'Resume' : 'Pause all'}</button></div>
      ${Object.entries(ap.rules).map(([k, r]) => `<div class="rule"><div><div style="font-weight:600">${esc(r.name)}</div><div class="small muted">${esc(r.detail)}</div></div><button class="toggle ${r.on ? 'on' : ''}" data-act="rule" data-k="${esc(k)}" aria-pressed="${!!r.on}" aria-label="${esc(r.name)}">${r.on ? 'On' : 'Off'}</button></div>`).join('')}
      <div class="small muted" style="margin-top:8px">Saved to config/autopilot.json in the queue, where the agents read them.</div>
    </section>
  </div>`;
}

// ---------- render ----------
function render(force = false) {
  if (!S) return;
  const ae = document.activeElement;
  if (!force && ae && (ae.tagName === 'TEXTAREA' || (ae.tagName === 'INPUT' && ae.type !== 'button')) && $('#main').contains(ae)) { ui.dirty = true; renderLive(); return; }
  ui.dirty = false;
  document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('active', a.dataset.nav === ui.screen));
  const main = $('#main');
  const scroll = main.scrollTop;
  const logEl = $('#log'); const logAtBottom = !logEl || logEl.scrollTop + logEl.clientHeight >= logEl.scrollHeight - 20;
  const fn = { pipeline: screenPipeline, studio: screenStudio, cast: screenCast, schedule: screenSchedule, insights: screenInsights }[ui.screen] || screenPipeline;
  const video = $('video', main); const vt = video ? { src: video.getAttribute('src'), t: video.currentTime, paused: video.paused } : null;
  main.innerHTML = fn();
  main.scrollTop = scroll;
  const nv = $('video', main); if (nv && vt && vt.src === nv.getAttribute('src')) { nv.currentTime = vt.t; if (!vt.paused) nv.play().catch(() => {}); }
  const nl = $('#log'); if (nl && logAtBottom) nl.scrollTop = nl.scrollHeight;
  $('#worker-card').innerHTML = workerCard();
  if (ui.screen === 'studio' && ui.logKey && !logs[ui.logKey]) loadLog(ui.logKey);
}
function renderLive() {
  if (!S) return;
  $('#worker-card').innerHTML = workerCard();
  const b = live.browser || S.worker.browser;
  document.querySelectorAll('[data-live="browser"]').forEach((el) => { el.style.width = pct(b.percent); });
  document.querySelectorAll('[data-live="browser-pct"]').forEach((el) => { el.textContent = pct(b.percent); });
  for (const j of S.jobs) {
    document.querySelectorAll(`[data-live-text="${CSS.escape(j.slug)}"]`).forEach((el) => { el.textContent = renderStateText(j); });
    document.querySelectorAll(`[data-live-bar="${CSS.escape(j.slug)}"]`).forEach((el) => { el.style.width = pct(renderProgress(j)); });
  }
}
async function loadLog(key) {
  try { logs[key] = await api.call('log', key); const el = $('#log'); if (el && el.dataset.key === key && logs[key].length) { el.textContent = logs[key].join('\n'); el.scrollTop = el.scrollHeight; } } catch { /* ignore */ }
}

// ---------- modals ----------
function modal(html) {
  $('#modal-root').innerHTML = `<div class="modal-bg" data-act="modal-close-bg"><div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  const first = $('#modal-root input, #modal-root textarea, #modal-root button'); if (first) first.focus();
}
const closeModal = () => { $('#modal-root').innerHTML = ''; if (ui.dirty) render(); };

function settingsModal() {
  const s = S.settings;
  const tokenUrl = `https://github.com/settings/personal-access-tokens/new`;
  modal(`<h2>Settings</h2>
    <div class="card" style="display:flex;flex-direction:column;gap:10px">
      <div class="row" style="justify-content:space-between"><b>GitHub</b><span class="pill ${s.hasToken ? 'ok' : 'warn'}">${s.hasToken ? 'Connected' : 'Not connected'}</span></div>
      <div class="small muted">The app reads the queue from <code>${esc(s.repoOwner)}/${esc(s.repoName)}</code> and needs a token to save approvals and render status there. The token is encrypted on this computer.</div>
      <ol>
        <li><a href="${tokenUrl}" data-ext="${tokenUrl}">Open GitHub's new token page</a> (sign in if asked).</li>
        <li>Name it "Shorts Studio", set Expiration to what you like, Repository access: <b>Only select repositories</b>, pick <b>${esc(s.repoName)}</b>.</li>
        <li>Under Permissions, Repository permissions, set <b>Contents</b> to <b>Read and write</b>.</li>
        <li>Click Generate token, copy it, paste it below.</li>
      </ol>
      <label class="f" for="tok">Token</label>
      <div class="row" style="flex-wrap:nowrap"><input id="tok" type="password" placeholder="${s.hasToken ? 'Saved. Paste a new one to replace it.' : 'github_pat_...'}" autocomplete="off"><button class="btn primary" data-act="token-save">Save</button></div>
      ${s.hasToken ? '<button class="btn sm ghost" data-act="token-remove" style="align-self:flex-start">Disconnect GitHub</button>' : ''}
    </div>
    <div class="card" style="display:flex;flex-direction:column;gap:10px">
      <div class="row" style="justify-content:space-between"><b>YouTube numbers</b><span class="pill ${s.hasYoutubeKey ? 'ok' : 'grey'}">${s.hasYoutubeKey ? 'Key saved' : 'No key'}</span></div>
      <div class="small muted">A free key lets the app read views, likes and comments of your YouTube videos. It cannot post or change anything.</div>
      <ol>
        <li><a href="https://console.cloud.google.com/apis/library/youtube.googleapis.com" data-ext="https://console.cloud.google.com/apis/library/youtube.googleapis.com">Open YouTube Data API v3</a> in Google Cloud (create a project if asked) and click <b>Enable</b>.</li>
        <li>Go to <a href="https://console.cloud.google.com/apis/credentials" data-ext="https://console.cloud.google.com/apis/credentials">Credentials</a>, click <b>Create credentials</b>, <b>API key</b>, and copy it.</li>
        <li>Paste it below and click Save.</li>
      </ol>
      <div class="row" style="flex-wrap:nowrap"><input id="ytkey" type="password" placeholder="${s.hasYoutubeKey ? 'Saved. Paste a new one to replace it.' : 'AIza...'}" autocomplete="off"><button class="btn primary" data-act="ytkey-save">Save</button></div>
    </div>
    <div class="grid cols-2">
      <label class="f">Queue branch<input id="set-branch" type="text" value="${esc(s.branch)}"></label>
      <label class="f">Graphics backend<select id="set-gl">${['angle', 'angle-egl', 'egl', 'vulkan', 'swangle', 'swiftshader'].map((g) => `<option ${g === s.gl ? 'selected' : ''}>${g}</option>`).join('')}</select></label>
    </div>
    <div class="rule"><div><b>Render new jobs automatically</b><div class="small muted">Checks the queue every minute</div></div><button class="toggle ${s.autoRender ? 'on' : ''}" data-act="set-toggle" data-k="autoRender">${s.autoRender ? 'On' : 'Off'}</button></div>
    <div class="rule"><div><b>Start with Windows</b><div class="small muted">Opens in the tray when you sign in</div></div><button class="toggle ${s.startWithWindows ? 'on' : ''}" data-act="set-toggle" data-k="startWithWindows">${s.startWithWindows ? 'On' : 'Off'}</button></div>
    <div class="rule"><div><b>Keep running in the tray when closed</b><div class="small muted">The worker keeps rendering</div></div><button class="toggle ${s.closeToTray ? 'on' : ''}" data-act="set-toggle" data-k="closeToTray">${s.closeToTray ? 'On' : 'Off'}</button></div>
    <div class="row" style="justify-content:space-between"><span class="small muted">Version ${esc(S.version)} · ${esc(S.update.message || '')}</span>
      <div class="row"><button class="btn sm ghost" data-act="update-check" ${S.packaged ? '' : 'disabled'}>Check for updates</button><button class="btn sm ghost" data-act="open-logs">Log files</button></div></div>
    <div class="row" style="justify-content:flex-end"><button class="btn" data-act="settings-save">Save and close</button></div>`);
}

function scriptModal(id) {
  const i = S.ideas.find((x) => x.id === id); if (!i) return;
  modal(`<h2>${esc(i.title)}: script</h2>
    ${ideaLook(i)}
    <pre style="white-space:pre-wrap;max-height:52vh;overflow:auto;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:12px;font:13px/1.55 Inter,sans-serif">${esc(i.scriptText || 'No script yet.')}</pre>
    ${i.scriptStatus === 'approved' ? '<div class="small" style="color:var(--green);font-weight:600">Approved. Production uses it word for word.</div>' : `
    <label class="f">Changes you want (optional)<textarea id="script-note" rows="3" placeholder="e.g. make line 1 stronger, cut the bridge beat">${esc(i.scriptNotes || '')}</textarea></label>
    <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-act="modal-close">Close</button><button class="btn" data-act="script-changes" data-id="${esc(i.id)}">Ask for changes</button><button class="btn primary" data-act="script-approve" data-id="${esc(i.id)}">Approve script</button></div>`}`);
}

function ideaModal() {
  modal(`<h2>New idea</h2>
    <label class="f">Title<input id="idea-title" type="text" placeholder="What the video is about"></label>
    <label class="f">Notes and sources (optional)<textarea id="idea-notes" rows="4"></textarea></label>
    <label class="f">Style (optional)<input id="idea-style" type="text" list="idea-styles" placeholder="Leave empty and the agent picks one that fits the story"><datalist id="idea-styles"><option>blocky 3D</option><option>2D flat cartoon</option><option>3D toon</option><option>3D clay</option><option>paper cutout</option><option>knitted</option><option>watercolor 2D</option><option>pixel art</option><option>anime 2D</option></datalist></label>
    <label class="f">Language<select id="idea-lang"><option>English</option><option>Bahasa</option></select></label>
    <div class="small muted">Saved to ideas/ in the queue. The script agent picks up approved ideas.</div>
    <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-act="modal-close">Cancel</button><button class="btn primary" data-act="idea-save">Add idea</button></div>`);
}

function approveModal(j) {
  const s = S.settings;
  const plats = (j.review && j.review.platforms) || s.platforms;
  modal(`<h2>Approve and schedule</h2>
    <div><b>${esc(j.job.title)}</b></div>
    <div class="grid cols-2"><label class="f">Post date<input id="ap-date" type="date" value="${esc(j.postDate)}"></label><label class="f">Time<input id="ap-time" type="text" value="${esc(j.postTime)}"></label></div>
    <div class="f" style="font-size:12px;font-weight:600;color:var(--muted)">Platforms</div>
    <div class="row">${S.publishers.map((p) => `<label class="chip"><input type="checkbox" data-plat="${esc(p.id)}" ${plats[p.id] ? 'checked' : ''}> ${esc(p.name)}</label>`).join('')}</div>
    <div class="small muted">Nothing is posted until the accounts are connected. Approving puts it in the slot.</div>
    <div class="row" style="justify-content:flex-end"><button class="btn ghost" data-act="modal-close">Cancel</button><button class="btn primary" data-act="approve-save" data-slug="${esc(j.slug)}">Approve</button></div>`);
}

// ---------- events ----------
async function swapDates(a, b) {
  await act('schedule:move', a.slug, b.postDate, b.slug, a.postDate);
  toast('Schedule updated');
}

document.addEventListener('click', async (e) => {
  const ext = e.target.closest('[data-ext]');
  if (ext) { e.preventDefault(); act('open:external', ext.dataset.ext); return; }
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const a = el.dataset.act;
  if (a === 'modal-close-bg' && e.target !== el) return;
  const job = (slug) => S.jobs.find((j) => j.slug === slug);
  // one click = one action: ignore repeat clicks while a save is still running
  if (el.dataset.busy) return;
  const isBtn = el.tagName === 'BUTTON';
  if (isBtn) { el.dataset.busy = '1'; el.disabled = true; }
  try {
    switch (a) {
      case 'settings': settingsModal(); break;
      case 'modal-close': case 'modal-close-bg': closeModal(); break;
      case 'sync': await act('sync'); toast('Queue checked'); break;
      case 'browser-retry': act('browser:retry'); break;
      case 'update-install': act('update:install'); break;
      case 'update-check': await act('update:check'); toast('Checking for updates'); break;
      case 'open-logs': act('open:logs'); break;
      case 'render': await act('render', el.dataset.slug); toast('Render started'); break;
      case 'cancel': await act('render:cancel'); await act('render:remove', ui.studioSlug); toast('Stopping'); break;
      case 'stills': await act('stills', el.dataset.slug); toast('Making storyboard stills'); break;
      case 'open-studio': ui.studioSlug = el.dataset.slug; location.hash = '#studio'; break;
      case 'studio-pick': ui.studioSlug = el.dataset.slug; ui.stillIdx = 0; logs[`render:${el.dataset.slug}`] = undefined; render(true); break;
      case 'still': ui.stillIdx = Number(el.dataset.i); render(true); break;
      case 'cast': ui.castSel = Number(el.dataset.i); render(true); break;
      case 'week': ui.weekOffset = Number(el.dataset.d) === 0 ? 0 : ui.weekOffset + Number(el.dataset.d); render(true); break;
      case 'idea-new': ideaModal(); break;
      case 'idea-save': {
        await act('idea:add', { title: $('#idea-title').value, notes: $('#idea-notes').value, style: $('#idea-style').value, language: $('#idea-lang').value });
        closeModal(); toast('Idea added'); break;
      }
      case 'idea-approve': await act('idea:approve', el.dataset.id); toast('Approved. The script agent writes it next, then you read it.'); break;
      case 'idea-skip': await act('idea:skip', el.dataset.id); toast('Skipped'); break;
      case 'idea-undo': await act('idea:undo', el.dataset.id); break;
      case 'script-read': scriptModal(el.dataset.id); break;
      case 'script-approve': await act('idea:script-approve', el.dataset.id); closeModal(); toast('Script approved. Production builds it next.'); break;
      case 'script-changes': await act('idea:script-changes', { id: el.dataset.id, note: $('#script-note').value }); closeModal(); toast('Sent. The script agent rewrites it next run.'); break;
      case 'approve': approveModal(job(el.dataset.slug)); break;
      case 'approve-save': {
        const platforms = {}; document.querySelectorAll('[data-plat]').forEach((c) => { platforms[c.dataset.plat] = c.checked; });
        await act('video:approve', el.dataset.slug, { postDate: $('#ap-date').value, postTime: $('#ap-time').value || S.settings.postTime, platforms });
        closeModal(); toast('Approved and scheduled'); break;
      }
      case 'unapprove': if (confirm('Take this video out of its slot?')) { await act('video:unapprove', el.dataset.slug); toast('Back in review'); } break;
      case 'caption-save': await act('caption:save', el.dataset.slug, $('#cap').value); toast('Caption saved'); break;
      case 'open-out': act('open:path', el.dataset.path); break;
      case 'show-final': act('open:item', el.dataset.path); break;
      case 'choose-folder': { const p = await act('folder:choose'); if (p) toast('Videos will be saved to ' + p); break; }
      case 'platform': { const p = { ...S.settings.platforms, [el.dataset.id]: !S.settings.platforms[el.dataset.id] }; await act('settings:set', { platforms: p }); break; }
      case 'connect': await act('publisher:connect', el.dataset.id); break;
      case 'order': {
        const up = S.jobs.filter((j) => !(j.post && j.post.posted)).sort((x, y) => String(x.postDate).localeCompare(String(y.postDate)));
        const i = Number(el.dataset.i); const k = i + Number(el.dataset.d);
        if (up[i] && up[k]) await swapDates(up[i], up[k]);
        break;
      }
      case 'autopilot-pause': await act('autopilot:set', { ...S.autopilot, paused: !S.autopilot.paused }); break;
      case 'rule': { const r = S.autopilot.rules[el.dataset.k]; await act('autopilot:set', { ...S.autopilot, rules: { ...S.autopilot.rules, [el.dataset.k]: { ...r, on: !r.on } } }); break; }
      case 'imp': await act('improvement:set', el.dataset.id, el.dataset.s); break;
      case 'token-save': {
        const v = $('#tok').value.trim(); if (!v) { toast('Paste the token first', true); break; }
        el.disabled = true; el.textContent = 'Checking…';
        try { await act('token:set', v); toast('GitHub connected'); settingsModal(); } catch { el.disabled = false; el.textContent = 'Save'; }
        break;
      }
      case 'links-save': {
        const links = {}; document.querySelectorAll('[data-link]').forEach((i) => { links[i.dataset.link] = i.value; });
        const bad = Object.values(links).filter((v) => v.trim() && !/^https:\/\//.test(v.trim()));
        if (bad.length) { toast('Links must start with https://', true); break; }
        await act('post:links', el.dataset.slug, links); toast('Links saved'); break;
      }
      case 'stats-save': {
        const k = el.dataset.p; const nums = {};
        document.querySelectorAll(`[data-num^="${k}:"]`).forEach((i) => { nums[i.dataset.num.split(':')[1]] = i.value.trim(); });
        await act('stats:manual', el.dataset.slug, k, nums); toast('Numbers saved'); break;
      }
      case 'stats-refresh': await act('stats:refresh'); toast('YouTube numbers updated'); break;
      case 'ytkey-save': {
        const v = $('#ytkey').value.trim(); if (!v) { toast('Paste the key first', true); break; }
        await act('youtube:key', v); toast('YouTube key saved'); settingsModal(); break;
      }
      case 'token-remove': await act('token:set', ''); settingsModal(); break;
      case 'set-toggle': { const k = el.dataset.k; await act('settings:set', { [k]: !S.settings[k] }); settingsModal(); break; }
      case 'settings-save': {
        const branch = $('#set-branch').value.trim() || 'main'; const gl = $('#set-gl').value;
        if (branch !== S.settings.branch || gl !== S.settings.gl) await act('settings:set', { branch, gl });
        closeModal(); break;
      }
      default: break;
    }
  } catch { /* toast already shown */ }
  finally { if (isBtn && el.isConnected) { delete el.dataset.busy; el.disabled = false; } }
});

document.addEventListener('focusout', () => { setTimeout(() => { if (ui.dirty && !$('#modal-root').innerHTML) render(); }, 50); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('#modal-root').innerHTML) closeModal(); });

// drag and drop on the week calendar
document.addEventListener('dragstart', (e) => { const d = e.target.closest('[data-drag]'); if (d) { e.dataTransfer.setData('text/plain', d.dataset.drag); e.dataTransfer.effectAllowed = 'move'; } });
document.addEventListener('dragover', (e) => { const d = e.target.closest('[data-drop]'); if (d) { e.preventDefault(); d.classList.add('drop'); } });
document.addEventListener('dragleave', (e) => { const d = e.target.closest('[data-drop]'); if (d && !d.contains(e.relatedTarget)) d.classList.remove('drop'); });
document.addEventListener('drop', async (e) => {
  const d = e.target.closest('[data-drop]'); if (!d) return;
  e.preventDefault(); d.classList.remove('drop');
  const slug = e.dataTransfer.getData('text/plain'); const date = d.dataset.drop;
  const j = S.jobs.find((x) => x.slug === slug); if (!j || j.postDate === date) return;
  const other = S.jobs.find((x) => x.postDate === date && x.slug !== slug);
  try { await act('schedule:move', slug, date, other ? other.slug : null, other ? j.postDate : null); toast(other ? 'Swapped days' : 'Moved'); } catch { /* shown */ }
});

window.addEventListener('hashchange', () => { ui.screen = (location.hash || '#pipeline').slice(1); $('#main').scrollTop = 0; render(true); });

// ---------- wiring ----------
api.onState((s) => { S = s; if (s.worker) live = { current: s.worker.current, browser: s.worker.browser }; render(); });
api.onLive((l) => { live = l; renderLive(); });
api.onLog(({ key, entry }) => {
  (logs[key] = logs[key] || []).push(entry);
  if (logs[key].length > 400) logs[key].shift();
  const el = $('#log');
  if (el && el.dataset.key === key) {
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 20;
    if (logs[key].length === 1) el.textContent = entry; else el.textContent += '\n' + entry;
    if (atBottom) el.scrollTop = el.scrollHeight;
  }
});
api.call('state').then((s) => { S = s; live = { current: s.worker.current, browser: s.worker.browser }; render(true); if (!s.settings.hasToken && !s.settings.setupDone) { settingsModal(); api.call('settings:set', { setupDone: true }); } });
setInterval(() => { if (S) $('#worker-card').innerHTML = workerCard(); }, 15000);
