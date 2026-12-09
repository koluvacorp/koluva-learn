'use strict';
// Genera la PWA en <web>/public/learn/app a partir de www/. Uso: node tools/build-pwa.cjs <ruta a public>
const fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const root = path.resolve(__dirname, '..'), publicDir = path.resolve(process.argv[2] || '');
if (path.basename(publicDir) !== 'public' || !fs.existsSync(path.join(publicDir, 'learn'))) throw Error('Indicá la carpeta public del sitio.');
const out = path.join(publicDir, 'learn', 'app');
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'www'), out, { recursive: true });
const files = [], walk = dir => { for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const f = path.join(dir, e.name); if (e.isDirectory()) walk(f); else files.push(path.relative(out, f).replaceAll('\\', '/')); } };
walk(out);
const hash = crypto.createHash('sha256');
for (const f of files.sort()) hash.update(f).update(fs.readFileSync(path.join(out, f)));
const build = require('../package.json').version + '-' + hash.digest('hex').slice(0, 10);
// Cloudflare redirige index.html a la carpeta: se guarda como './'
const shell = files.filter(f => f !== 'sw.js' && f !== 'index.html');
const sw = path.join(out, 'sw.js');
fs.writeFileSync(sw, fs.readFileSync(sw, 'utf8').replace('__BUILD__', build).replace('/*__SHELL__*/', shell.map(f => `'${f}'`).join(', ')));
console.log(`PWA ${build}: ${files.length} archivos en ${out}`);
