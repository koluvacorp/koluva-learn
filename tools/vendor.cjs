'use strict';
// Copia las librerías de render a www/vendor: la app funciona sin internet y sin CDN.
const fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '..'), nm = p => path.join(root, 'node_modules', p), out = p => path.join(root, 'www/vendor', p);
fs.mkdirSync(out('fonts'), { recursive: true });
for (const [from, to] of [['katex/dist/katex.min.js', 'katex.min.js'], ['katex/dist/katex.min.css', 'katex.min.css'], ['marked/marked.min.js', 'marked.min.js'], ['dompurify/dist/purify.min.js', 'purify.min.js'], ['mermaid/dist/mermaid.min.js', 'mermaid.min.js']]) fs.copyFileSync(nm(from), out(to));
for (const f of fs.readdirSync(nm('katex/dist/fonts'))) if (f.endsWith('.woff2')) fs.copyFileSync(nm('katex/dist/fonts/' + f), out('fonts/' + f));
console.log('vendor ok');
