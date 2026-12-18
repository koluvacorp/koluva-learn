'use strict';
// Coteja historia y ciencia con Wikipedia (es) y la tabla periódica con Wikidata. Deja la evidencia en el JSON indicado.
// Uso: node tools/verify-explora-facts.cjs <salida.json> [titulos.json {id: titulo}]
const fs = require('node:fs'), path = require('node:path');
for (const id of ['world', 'argentina', 'science']) require(`../www/explora/data/${id}.js`);
const D = globalThis.KLXDATA, out = process.argv[2], forced = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : {};
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const es = v => Array.isArray(v) ? v[0] : v;
const UA = { 'User-Agent': 'factcheck-script/1.0' }, wait = ms => new Promise(r => setTimeout(r, ms));
// hasta 50 artículos por consulta: pocas peticiones y sin cortes por ritmo
async function get(url, init) {
  for (let i = 0; i < 6; i++) { const r = await fetch(url, { headers: UA, ...init }); if (r.ok) return r.json(); await wait(Number(r.headers.get('retry-after')) * 1000 || 4000 * (i + 1)); }
  throw Error('HTTP ' + url);
}
const api = (host, q) => get(`https://${host}.wikipedia.org/w/api.php`, { method: 'POST', body: new URLSearchParams({ format: 'json', formatversion: '2', action: 'query', redirects: '1', ...q }) });
/** Pide propiedades de muchos títulos; devuelve Map título pedido -> página. */
async function batch(host, titles, q, size = 50) {
  const out = new Map();
  for (let i = 0; i < titles.length; i += size) {
    const part = titles.slice(i, i + size);
    let cont = {}; const pages = new Map(), alias = new Map();
    do {
      const j = await api(host, { ...q, ...cont, titles: part.join('|') });
      for (const m of [...(j.query.normalized || []), ...(j.query.redirects || [])]) alias.set(m.from, m.to);
      for (const p of j.query.pages) pages.set(p.title, { ...pages.get(p.title), ...p });
      cont = j.continue; await wait(1200);
    } while (cont);
    for (const t of part) { let k = t; for (let n = 0; n < 4 && alias.has(k); n++) k = alias.get(k); const p = pages.get(k); if (p && !p.missing) out.set(t, p); }
  }
  return out;
}
const plain = w => {
  let t = w.replace(/<!--[\s\S]*?-->/g, '').replace(/<ref[^>]*\/>/g, '').replace(/<ref[\s\S]*?<\/ref>/g, '');
  for (let i = 0; i < 4; i++) t = t.replace(/\{\{[^{}]*\}\}/g, m => ' ' + (m.match(/\d{4}/g) || []).join(' ') + ' ');
  return t.replace(/\[\[(?:Archivo|File|Imagen|Categoría):[^\]]*\]\]/gi, '').replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/'{2,}|<[^>]+>|^[=|!{}*#:]+/gm, ' ');
};
const STOP = new Set('para como donde cual quien sobre entre desde hasta primera primer comienza este esta fueron siglo anos'.split(' '));
const words = s => [...new Set(norm(s).match(/[a-z]{4,}/g) || [])].filter(w => !STOP.has(w)).map(w => w.slice(0, 5));

function check(item, p) {
  const isYear = item.k === 'year', subject = isYear ? item.e : es(item.q), answer = es(item.a);
  const needle = isYear ? new RegExp(`(^|\\D)${Math.abs(item.y)}(\\D|$)`) : null;
  const core = norm(answer).replace(/^(el|la|los|las) /, '');
  const has = s => needle ? needle.test(s) : norm(s).includes(core);
  const keys = words(subject).filter(k => !core.includes(k));
  let best = { score: -1, quote: '' };
  if (p) {
    const sentences = plain(p.revisions[0].slots.main.content).split(/(?<=[.!?])\s+|\n+/).filter(x => x.trim());
    sentences.forEach((x, i) => {
      if (!has(x)) return;
      const around = norm((sentences[i - 1] || '') + ' ' + x + ' ' + (sentences[i + 1] || ''));
      const score = keys.filter(k => around.includes(k)).length * 10 + keys.filter(k => norm(x).includes(k)).length;
      if (score > best.score) best = { score, quote: x.trim().replace(/\s+/g, ' ') };
    });
  }
  const at = needle ? best.quote.search(needle) : norm(best.quote).indexOf(core), from = Math.max(0, at - 70);
  return { id: item.id, c: item.c, ask: subject, answer: isYear ? item.y : answer, title: p?.title || '', score: best.score, keys: keys.length, quote: best.quote.slice(from, from + 150) };
}

async function elements() {
  const q = 'SELECT ?n ?sym ?es ?en ?pt ?fr WHERE { ?e wdt:P31 wd:Q11344; wdt:P1086 ?n; wdt:P246 ?sym. FILTER(?n<=118) ' + ['es', 'en', 'pt', 'fr'].map(l => `OPTIONAL{?e rdfs:label ?${l} FILTER(lang(?${l})="${l}")}`).join(' ') + ' }';
  const j = await get('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q));
  const wd = new Map(j.results.bindings.map(b => [Number(b.n.value), b]));
  const diff = [];
  for (const x of D.science.items.filter(i => i.k === 'element')) {
    const w = wd.get(x.y), sym = D.science.items.find(i => i.id === 'sym:' + x.y).a;
    if (!w) { diff.push({ z: x.y, missing: true }); continue; }
    if (w.sym.value !== sym) diff.push({ z: x.y, sym, wd: w.sym.value });
    ['es', 'en', 'pt', 'fr'].forEach((l, i) => { if (norm(x.e[i]) !== norm(w[l]?.value || '')) diff.push({ z: x.y, lang: l, ours: x.e[i], wd: w[l]?.value }); });
  }
  return { checked: wd.size, diff };
}

(async () => {
  const todo = [...D.world.items.map(x => ({ ...x, c: 'world' })), ...D.argentina.items.map(x => ({ ...x, c: 'argentina' })), ...D.science.items.filter(x => (x.s === 'solar' || x.s === 'body') && x.k !== 'orbit').map(x => ({ ...x, c: 'science' }))];
  const key = x => x.c + '/' + x.id;
  // el artículo citado en la ficha, salvo que se fuerce otro
  const title = x => forced[key(x)] || x.src.slice(x.src.indexOf(': ') + 2);
  const esTitle = title, pages = await batch('es', [...new Set(todo.map(esTitle))], { prop: 'revisions', rvprop: 'content', rvslots: 'main' }, 20);
  const facts = todo.map(x => check(x, pages.get(esTitle(x))));
  fs.writeFileSync(out, JSON.stringify({ facts, elements: await elements() }, null, 1));
  console.log(facts.length, 'fichas;', facts.filter(r => !r.title).length, 'sin artículo;', facts.filter(r => r.title && r.score < 0).length, 'sin evidencia');
})().catch(e => { console.error(e); process.exitCode = 1; });
