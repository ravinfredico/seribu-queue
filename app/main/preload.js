'use strict';
const { contextBridge, ipcRenderer } = require('electron');

const call = async (name, ...args) => {
  const r = await ipcRenderer.invoke(name, ...args);
  if (!r.ok) throw new Error(r.error);
  return r.value;
};

contextBridge.exposeInMainWorld('studio', {
  call,
  onState: (fn) => ipcRenderer.on('state', (_e, s) => fn(s)),
  onLive: (fn) => ipcRenderer.on('live', (_e, s) => fn(s)),
  onLog: (fn) => ipcRenderer.on('log', (_e, l) => fn(l)),
});
