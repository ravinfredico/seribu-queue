'use strict';
// The render queue is the GitHub repo itself. The app keeps a read-only shallow clone (isomorphic-git, so no
// Git install is needed) and writes small JSON files (status, review, ideas, autopilot) through the GitHub
// Contents API, which never conflicts with the clone.
const fs = require('node:fs');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const git = require('isomorphic-git');
const http = require('isomorphic-git/http/node');

const readJson = (p, fallback = null) => { try { return JSON.parse(fs.readFileSync(p, 'utf8')); } catch { return fallback; } };
const readText = (p) => { try { return fs.readFileSync(p, 'utf8'); } catch { return null; } };
const listDirs = (p) => { try { return fs.readdirSync(p, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name); } catch { return []; } };
const listFiles = (p, re) => { try { return fs.readdirSync(p).filter((f) => re.test(f)).sort(); } catch { return []; } };

class Queue extends EventEmitter {
  constructor({ repoDir, getSettings, getToken, fetchImpl }) {
    super();
    this.repoDir = repoDir;
    this.getSettings = getSettings;
    this.getToken = getToken;
    this.fetch = fetchImpl || globalThis.fetch;
    this.syncing = null;
    this.lastSync = null;
    this.lastError = null;
    this.head = null;
  }

  get url() { const s = this.getSettings(); return `https://github.com/${s.repoOwner}/${s.repoName}.git`; }
  onAuth() { const t = this.getToken(); return t ? { username: 'x-access-token', password: t } : undefined; }

  // ---------- pull ----------
  sync() {
    if (!this.syncing) this.syncing = this._sync().finally(() => { this.syncing = null; });
    return this.syncing;
  }

  async _sync() {
    const s = this.getSettings();
    const metaFile = path.join(path.dirname(this.repoDir), 'queue-meta.json');
    const meta = readJson(metaFile, {});
    const dir = this.repoDir;
    const branch = s.branch || 'main';
    const opts = { fs, http, dir, url: this.url, ref: branch, singleBranch: true, depth: 1, onAuth: () => this.onAuth() };
    try {
      if (!fs.existsSync(path.join(dir, '.git')) || meta.url !== this.url || meta.branch !== branch) {
        fs.rmSync(dir, { recursive: true, force: true });
        fs.mkdirSync(dir, { recursive: true });
        await git.clone(opts);
        fs.writeFileSync(metaFile, JSON.stringify({ url: this.url, branch }));
      } else {
        const res = await git.fetch(opts);
        const oid = res.fetchHead;
        if (oid) {
          await git.writeRef({ fs, dir, ref: `refs/heads/${branch}`, value: oid, force: true });
          await git.checkout({ fs, dir, ref: branch, force: true });
        }
      }
      const head = await git.resolveRef({ fs, dir, ref: 'HEAD' });
      const changed = head !== this.head;
      this.head = head;
      this.lastSync = new Date().toISOString();
      this.lastError = null;
      if (changed) this.emit('changed');
      this.emit('synced');
      return { head, changed };
    } catch (e) {
      this.lastError = e && e.message ? e.message : String(e);
      this.emit('synced');
      throw e;
    }
  }

  // ---------- read ----------
  read() {
    const dir = this.repoDir;
    const jobs = listDirs(path.join(dir, 'jobs')).map((slug) => {
      const jd = path.join(dir, 'jobs', slug);
      const job = readJson(path.join(jd, 'job.json'));
      if (!job) return null;
      const events = job.events ? readJson(path.join(dir, job.events)) : null;
      return {
        slug,
        job,
        status: readJson(path.join(jd, 'status.json')),
        review: readJson(path.join(jd, 'review.json')),
        post: readJson(path.join(jd, 'post.json')),
        stats: readJson(path.join(jd, 'stats.json')),
        caption: readText(path.join(jd, 'caption.txt')),
        script: readText(path.join(jd, 'script.md')),
        sources: readText(path.join(jd, 'sources.md')),
        repoStills: listFiles(path.join(jd, 'stills'), /\.(jpe?g|png)$/i).map((f) => path.join(jd, 'stills', f)),
        shots: events && Array.isArray(events.shots) ? events.shots : [],
        has: {
          mix: !!job.mix && fs.existsSync(path.join(dir, job.mix)),
          voice: !!job.projectDir && fs.existsSync(path.join(dir, job.projectDir, 'voice', 'voice.wav')),
          words: !!job.words && fs.existsSync(path.join(dir, job.words)),
          composition: (readText(path.join(dir, 'pipeline', 'remotion', 'src', 'Root.tsx')) || '').includes(`id="${job.compositionId}"`),
        },
      };
    }).filter(Boolean).sort((a, b) => (a.job.number || 0) - (b.job.number || 0));
    const ideas = listFiles(path.join(dir, 'ideas'), /\.json$/).map((f) => readJson(path.join(dir, 'ideas', f))).filter(Boolean)
      .map((i) => (i.scriptFile && !/\.\./.test(i.scriptFile) ? { ...i, scriptText: readText(path.join(dir, i.scriptFile)) } : i));
    const improvements = listFiles(path.join(dir, 'improvements'), /\.json$/).map((f) => readJson(path.join(dir, 'improvements', f))).filter(Boolean);
    const autopilot = readJson(path.join(dir, 'config', 'autopilot.json'), null);
    const cast = readJson(path.join(dir, 'config', 'cast.json'), null);
    return { jobs, ideas, improvements, autopilot, cast, head: this.head, lastSync: this.lastSync, syncError: this.lastError, ready: fs.existsSync(path.join(dir, '.git')) };
  }

  // ---------- write (GitHub Contents API) ----------
  async api(method, p, body) {
    const token = this.getToken();
    if (!token) throw new Error('Connect GitHub first (Settings, GitHub token) so the app can save to the queue.');
    // never use a cached response: a stale GET returns an old file sha and the next PUT is refused (409)
    const url = `https://api.github.com${p}` + (method === 'GET' ? `${p.includes('?') ? '&' : '?'}_=${Date.now()}` : '');
    const res = await this.fetch(url, {
      method,
      cache: 'no-store',
      headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'ShortsStudio', 'Cache-Control': 'no-cache', ...(body ? { 'Content-Type': 'application/json' } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json = null; try { json = text ? JSON.parse(text) : null; } catch { json = null; }
    if (!res.ok) { const e = new Error(`GitHub ${method} ${p}: ${res.status} ${(json && json.message) || text.slice(0, 200)}`); e.status = res.status; throw e; }
    return json;
  }

  async putFile(relPath, content, message) {
    const s = this.getSettings();
    const base = `/repos/${s.repoOwner}/${s.repoName}/contents/${relPath.split('/').map(encodeURIComponent).join('/')}`;
    const b64 = Buffer.from(content).toString('base64');
    let lastErr;
    for (let attempt = 0; attempt < 4; attempt++) {
      let sha, current = null;
      try { const got = await this.api('GET', `${base}?ref=${encodeURIComponent(s.branch)}`); sha = got.sha; current = got.content ? Buffer.from(got.content, 'base64').toString('base64') : null; } catch (e) { if (e.status !== 404) throw e; }
      if (current && current === b64) { this.emit('changed'); return { unchanged: true }; }
      try {
        const r = await this.api('PUT', base, { message, content: b64, branch: s.branch, ...(sha ? { sha } : {}) });
        // mirror into the local clone so the UI updates before the next pull
        const local = path.join(this.repoDir, relPath);
        fs.mkdirSync(path.dirname(local), { recursive: true });
        fs.writeFileSync(local, content);
        this.emit('changed');
        return r;
      } catch (e) {
        lastErr = e;
        if (e.status !== 409 && e.status !== 422) throw e;
        await new Promise((r) => setTimeout(r, 500 * (attempt + 1)));
      }
    }
    throw lastErr;
  }

  writeJson(relPath, obj, message) { return this.putFile(relPath, JSON.stringify(obj, null, 2) + '\n', message); }

  async checkToken() {
    const s = this.getSettings();
    const r = await this.api('GET', `/repos/${s.repoOwner}/${s.repoName}`);
    return { canPush: !!(r.permissions && r.permissions.push), private: r.private, defaultBranch: r.default_branch };
  }
}

module.exports = { Queue, readJson };
