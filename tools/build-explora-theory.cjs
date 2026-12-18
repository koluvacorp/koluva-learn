'use strict';
// Arma www/explora/data/theory.js desde tools/explora-src/theory.txt. Solo entra la ficha cuya evidencia aparece en el artículo citado.
// Uso: node tools/build-explora-theory.cjs [informe.txt]
const fs = require('node:fs'), path = require('node:path');
const root = path.join(__dirname, '..');
const rows = fs.readFileSync(path.join(__dirname, 'explora-src', 'theory.txt'), 'utf8').split(/\r?\n/).filter(l => l && !l.startsWith('#')).map((l, i) => {
  // la evidencia puede no tener barras verticales: son el separador
  const c = l.split('|');
  if (c.length < 10) throw Error('línea incompleta ' + (i + 1) + ': ' + l);
  const tail = c.slice(-6), head = c.slice(0, -6);
  const [topic, level, article, evidence] = head.slice(0, 4), q = head.slice(4).join('|');
  const [a, w1, w2, w3, why] = tail.slice(1);
  return { topic, level: Number(level), article, evidence, q: q ? q + '|' + tail[0] : tail[0], a, w: [w1, w2, w3], why };
});
const UA = { 'User-Agent': 'factcheck-script/1.0' }, wait = ms => new Promise(r => setTimeout(r, ms));
async function texts(titles) {
  const out = new Map();
  for (let i = 0; i < titles.length; i += 20) {
    const part = titles.slice(i, i + 20), alias = new Map(), pages = new Map();
    let cont = {};
    do {
      let r;
      for (let n = 0; ; n++) {
        r = await fetch('https://es.wikipedia.org/w/api.php', { method: 'POST', headers: UA, body: new URLSearchParams({ format: 'json', formatversion: '2', action: 'query', redirects: '1', prop: 'revisions', rvprop: 'content', rvslots: 'main', titles: part.join('|'), ...cont }) });
        if (r.ok || n === 5) break;
        await wait(4000 * (n + 1));
      }
      if (!r.ok) throw Error('HTTP ' + r.status);
      const j = await r.json();
      for (const m of [...(j.query.normalized || []), ...(j.query.redirects || [])]) alias.set(m.from, m.to);
      for (const p of j.query.pages) if (p.revisions) pages.set(p.title, p.revisions[0].slots.main.content);
      cont = j.continue; await wait(1000);
    } while (cont);
    for (const t of part) { let k = t; while (alias.has(k)) k = alias.get(k); out.set(t, pages.get(k) || ''); }
  }
  return out;
}
const plain = w => w.replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>/g, '').replace(/<ref[\s\S]*?<\/ref>/g, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'{2,}/g, '').replace(/&nbsp;/g, ' ');

(async () => {
  const pages = await texts([...new Set(rows.map(x => x.article))]);
  const ok = [], report = [];
  for (const x of rows) {
    const text = plain(pages.get(x.article) || ''), m = new RegExp(x.evidence, 'i').exec(text);
    report.push(`${m ? 'OK' : 'NO'}|${x.article}|${x.q} => ${x.a}|${m ? text.slice(Math.max(0, m.index - 100), m.index + 100).replace(/\s+/g, ' ') : ''}`);
    if (m) ok.push(x);
  }
  if (process.argv[2]) fs.writeFileSync(process.argv[2], report.join('\n'));
  const items = ok.map((x, i) => [`th:${x.topic}:${i}`, x.topic, x.level, x.q, x.a, x.w, x.why, x.article]);
  fs.writeFileSync(path.join(root, 'www', 'explora', 'data', 'theory.js'), `/* Teoría de matemática. Generado por tools/build-explora-theory.cjs: no editar a mano. */
(function () {
  'use strict';
  const rows = ${JSON.stringify(items).replace(/\],\["th:/g, '],\n["th:')};
  (globalThis.KLXDATA ||= {}).theory = { id: 'theory', langs: ['es'], src: 'Wikipedia en español', items: rows.map(([id, topic, level, q, a, w, why, article]) => ({ id, topic, level, q, a, w, why, src: 'Wikipedia (es): ' + article })) };
})();
`);
  console.log(rows.length, 'fichas,', ok.length, 'cotejadas,', rows.length - ok.length, 'afuera');
})().catch(e => { console.error(e); process.exitCode = 1; });
