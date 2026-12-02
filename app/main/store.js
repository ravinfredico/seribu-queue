'use strict';
// Local settings (userData/settings.json) and the GitHub token (encrypted with Windows DPAPI via safeStorage).
const { app, safeStorage } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const DEFAULTS = () => ({
  repoOwner: 'ravinfredico',
  repoName: 'seribu-queue',
  branch: 'main',
  outputRoot: path.join(app.getPath('videos'), 'Seribu'),
  autoRender: true,
  syncIntervalSec: 60,
  startWithWindows: true,
  closeToTray: true,
  gl: 'angle',
  browserExecutable: null,
  platforms: { youtube: true, instagram: false, tiktok: true },
  postTime: '19:00',
  setupDone: false,
});

class Store {
  constructor(userData) {
    this.file = path.join(userData, 'settings.json');
    this.tokenFile = path.join(userData, 'github-token.bin');
    this.ytFile = path.join(userData, 'youtube-key.bin');
    this.data = DEFAULTS();
    try { Object.assign(this.data, JSON.parse(fs.readFileSync(this.file, 'utf8'))); } catch { /* first run */ }
  }
  get() { return { ...this.data, hasToken: this.hasToken(), hasYoutubeKey: fs.existsSync(this.ytFile) }; }
  getYoutubeKey() { return this.readSecret(this.ytFile); }
  setYoutubeKey(k) { this.writeSecret(this.ytFile, k); }
  readSecret(file) {
    try {
      const buf = fs.readFileSync(file);
      if (buf.subarray(0, 6).toString() === 'plain:') return buf.subarray(6).toString();
      return safeStorage.decryptString(buf);
    } catch { return null; }
  }
  writeSecret(file, v) {
    if (!v) { fs.rmSync(file, { force: true }); return; }
    fs.writeFileSync(file, safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(v) : Buffer.from('plain:' + v));
  }
  set(partial) {
    const allowed = Object.keys(DEFAULTS());
    for (const [k, v] of Object.entries(partial || {})) if (allowed.includes(k)) this.data[k] = v;
    fs.writeFileSync(this.file, JSON.stringify(this.data, null, 2));
    return this.get();
  }
  hasToken() { return fs.existsSync(this.tokenFile); }
  getToken() {
    if (process.env.STUDIO_GITHUB_TOKEN) return process.env.STUDIO_GITHUB_TOKEN;
    try {
      const buf = fs.readFileSync(this.tokenFile);
      if (buf.subarray(0, 6).toString() === 'plain:') return buf.subarray(6).toString();
      return safeStorage.decryptString(buf);
    } catch { return null; }
  }
  setToken(token) {
    if (!token) { fs.rmSync(this.tokenFile, { force: true }); return; }
    const buf = safeStorage.isEncryptionAvailable() ? safeStorage.encryptString(token) : Buffer.from('plain:' + token);
    fs.writeFileSync(this.tokenFile, buf);
  }
}

module.exports = { Store, DEFAULTS };
