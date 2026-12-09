'use strict';
const { app, BrowserWindow, ipcMain, dialog, shell, Menu, session, net, nativeTheme } = require('electron');
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto'), { spawn } = require('node:child_process');
const update = require('./update.cjs');
const rel = require('../release.config.json'), pkg = require('../package.json');
const SITE = 'https://koluva.com', MAX = 60 * 1024 * 1024;
// rutas de la API que la ventana puede pedir; las llamadas salen del proceso principal (sin CORS)
const API = /^\/api\/(book\/auth\/(login|signup|refresh|logout|recover|resend)|account\/(consent|export)|learn\/state)$/;
let win, pendingInstaller = null, manifest = null, google = null;

app.setAppUserModelId(rel.appId);
if (!app.requestSingleInstanceLock()) app.quit();
if (app.isPackaged) app.setAsDefaultProtocolClient('koluva-learn');
app.on('second-instance', (_e, argv) => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } deepLink(argv.find(a => a.startsWith('koluva-learn://'))); });

const dataFile = () => path.join(app.getPath('userData'), 'learn-data.json');
const readSafe = f => { try { const s = fs.statSync(f); return s.isFile() && s.size <= MAX ? fs.readFileSync(f, 'utf8') : null; } catch { return null; } };

function createWindow() {
  win = new BrowserWindow({
    width: 1280, height: 840, minWidth: 420, minHeight: 600, show: false, backgroundColor: '#0f0f10', title: 'Koluva Learn', titleBarStyle: 'hidden',
    icon: path.join(__dirname, '../www/assets/app-icon.png'),
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), contextIsolation: true, nodeIntegration: false, sandbox: true, plugins: true, devTools: !app.isPackaged },
  });
  Menu.setApplicationMenu(null);
  win.loadFile(path.join(__dirname, '../www/index.html'));
  win.once('ready-to-show', () => { if (!process.env.KOLUVA_LEARN_HIDDEN) win.show(); }); // oculta solo en pruebas
  // solo navegación interna por hash
  win.webContents.on('will-navigate', e => e.preventDefault());
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.on('maximize', () => win.webContents.send('learn:win:state', true));
  win.on('unmaximize', () => win.webContents.send('learn:win:state', false));
  win.on('closed', () => { win = null; });
}

app.whenReady().then(() => {
  const allowed = new Set(['notifications', 'clipboard-sanitized-write']);
  session.defaultSession.setPermissionRequestHandler((_wc, perm, cb) => cb(allowed.has(perm)));
  createWindow();
});
app.on('window-all-closed', () => app.quit());

/* ----- datos: escritura atómica con copia .bak ----- */
ipcMain.handle('learn:load', () => readSafe(dataFile()));
ipcMain.handle('learn:loadBak', () => readSafe(dataFile() + '.bak'));
ipcMain.handle('learn:save', (_e, text) => {
  if (typeof text !== 'string' || text.length > MAX) throw Error('save');
  const f = dataFile(), tmp = f + '.tmp';
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(tmp, text, { mode: 0o600 });
  if (fs.existsSync(f)) fs.copyFileSync(f, f + '.bak');
  fs.renameSync(tmp, f);
  return true;
});
ipcMain.handle('learn:saveFile', async (_e, name, text) => {
  if (typeof name !== 'string' || typeof text !== 'string' || text.length > 300 * 1024 * 1024) throw Error('save');
  const safe = path.basename(name).replace(/[<>:"/\\|?*\x00-\x1f]/g, '_'), ext = path.extname(safe).slice(1) || 'txt';
  const r = await dialog.showSaveDialog(win, { defaultPath: path.join(app.getPath('documents'), safe), filters: [{ name: ext.toUpperCase(), extensions: [ext] }] });
  if (r.canceled || !r.filePath) return false;
  fs.writeFileSync(r.filePath, text, 'utf8');
  return true;
});
ipcMain.handle('learn:openExternal', (_e, url) => {
  let u; try { u = new URL(url); } catch { return false; }
  if (u.protocol !== 'https:' || u.username || u.password) return false;
  shell.openExternal(u.href); return true;
});
ipcMain.on('learn:win', (_e, cmd) => {
  if (!win) return;
  if (cmd === 'min') win.minimize(); else if (cmd === 'max') { if (win.isMaximized()) win.unmaximize(); else win.maximize(); } else if (cmd === 'close') win.close();
});
ipcMain.on('learn:theme', (_e, dark) => { nativeTheme.themeSource = dark ? 'dark' : 'light'; });
ipcMain.on('learn:version', e => { e.returnValue = pkg.version; });

/* ----- cuenta ----- */
async function callApi(method, route, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = 'Bearer ' + token;
  const r = await net.fetch(SITE + route, { method, headers, body: body === undefined ? undefined : JSON.stringify(body), credentials: 'omit', redirect: 'error', signal: AbortSignal.timeout(30000) });
  return { status: r.status, body: await r.json().catch(() => null) };
}
ipcMain.handle('learn:api', (_e, method, route, body, token) => {
  if (!['GET', 'POST', 'PUT'].includes(method) || typeof route !== 'string' || !API.test(route)) throw Error('route');
  return callApi(method, route, body, typeof token === 'string' ? token : undefined);
});
const b64 = buf => buf.toString('base64url');
ipcMain.handle('learn:google', async () => {
  const verifier = b64(crypto.randomBytes(32)), state = b64(crypto.randomBytes(32)), challenge = b64(crypto.createHash('sha256').update(verifier).digest());
  google = { verifier, state, until: Date.now() + 10 * 60000 };
  await shell.openExternal(`${SITE}/learn/app/?desktop-google=${challenge}.${state}`);
  return { started: true };
});
async function deepLink(link) {
  if (!link || !google || !win) return;
  let u; try { u = new URL(link); } catch { return; }
  const pending = google;
  if (u.hostname !== 'auth' || u.searchParams.get('state') !== pending.state || Date.now() > pending.until) return;
  google = null;
  const code = u.searchParams.get('code');
  let result = null;
  if (code) { try { const r = await callApi('POST', '/api/book/auth/exchange', { auth_code: code, code_verifier: pending.verifier }); if (r.status === 200) result = { access_token: r.body.access_token, refresh_token: r.body.refresh_token }; } catch { /* sin red */ } }
  win.webContents.send('learn:auth', result || { error: true });
}

/* ----- actualizaciones firmadas ----- */
ipcMain.handle('learn:upd:check', async () => {
  const jwk = JSON.parse(fs.readFileSync(path.join(__dirname, '../www/assets/update-public.json'), 'utf8'));
  const r = await update.check({ jwk, repo: rel.repo, channel: rel.channelTag, current: pkg.version });
  manifest = r.status === 'available' ? r.manifest : null;
  return r;
});
ipcMain.handle('learn:upd:download', async (e, wanted) => {
  // se usa el manifiesto ya verificado en memoria, nunca el que envía la ventana
  if (!manifest || wanted?.version !== manifest.version) throw Error('check');
  pendingInstaller = await update.download(manifest, path.join(app.getPath('userData'), 'updates'), p => e.sender.send('learn:upd:progress', p));
  return true;
});
ipcMain.handle('learn:upd:install', () => {
  if (!pendingInstaller || !fs.existsSync(pendingInstaller)) throw Error('installer');
  spawn(pendingInstaller, ['/S', '--updated', '--force-run', '/currentuser'], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  setTimeout(() => app.quit(), 400);
  return true;
});
