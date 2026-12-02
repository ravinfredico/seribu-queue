'use strict';
const { app } = require('electron');
const path = require('node:path');
const fs = require('node:fs');

const appRoot = path.join(__dirname, '..');

function resolvePaths() {
  const packaged = app.isPackaged;
  const userData = app.getPath('userData');
  const p = {
    packaged,
    appRoot,
    userData,
    runtimeDir: process.env.STUDIO_RUNTIME_DIR || (packaged ? path.join(process.resourcesPath, 'runtime') : path.join(appRoot, 'runtime')),
    workerScript: packaged ? path.join(process.resourcesPath, 'worker', 'render-worker.js') : path.join(appRoot, 'worker', 'render-worker.js'),
    repoDir: path.join(userData, 'queue'),
    workRoot: path.join(userData, 'work'),
    stillsRoot: path.join(userData, 'stills'),
    logsDir: path.join(userData, 'logs'),
    // Remotion keeps its downloaded browser in <nearest package.json>/node_modules/.remotion, so the worker runs
    // with this folder as its working directory. It lives in userData, so app updates don't wipe the browser.
    remotionHome: path.join(userData, 'remotion-home'),
    assetsDir: path.join(appRoot, 'renderer', 'assets'),
    iconPng: path.join(appRoot, 'build', 'icon.png'),
    trayPng: path.join(appRoot, 'build', 'tray.png'),
  };
  for (const d of [p.workRoot, p.stillsRoot, p.logsDir, p.remotionHome]) fs.mkdirSync(d, { recursive: true });
  const pkg = path.join(p.remotionHome, 'package.json');
  if (!fs.existsSync(pkg)) fs.writeFileSync(pkg, JSON.stringify({ name: 'shorts-studio-remotion-home', private: true }, null, 2));
  return p;
}

module.exports = { resolvePaths };
