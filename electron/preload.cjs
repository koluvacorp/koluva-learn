'use strict';
const { contextBridge, ipcRenderer } = require('electron');
const inv = (c, ...a) => ipcRenderer.invoke('learn:' + c, ...a);
const on = (channel, cb) => { ipcRenderer.removeAllListeners(channel); ipcRenderer.on(channel, (_e, v) => cb(v)); };
contextBridge.exposeInMainWorld('learnHost', Object.freeze({
  version: ipcRenderer.sendSync('learn:version'),
  win: Object.freeze({ cmd: c => ipcRenderer.send('learn:win', String(c)), onState: cb => on('learn:win:state', cb) }),
  theme: dark => ipcRenderer.send('learn:theme', !!dark),
  load: () => inv('load'), loadBak: () => inv('loadBak'), save: t => inv('save', t),
  saveFile: (n, t) => inv('saveFile', n, t), openExternal: u => inv('openExternal', u),
  api: (m, r, b, t) => inv('api', m, r, b, t), google: () => inv('google'), onAuth: cb => on('learn:auth', cb),
  update: Object.freeze({ check: () => inv('upd:check'), download: m => inv('upd:download', m), install: () => inv('upd:install'), onProgress: cb => on('learn:upd:progress', cb) }),
}));
