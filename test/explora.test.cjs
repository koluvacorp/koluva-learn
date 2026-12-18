'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const X = require('../www/js/explora-core.js'), M = require('../www/js/explora-math.js'), K = require('../www/js/core.js'), katex = require('katex');
require('../www/js/explora-math2.js');
const root = path.join(__dirname, '..', 'www');
for (const id of ['flags', 'capitals', 'world', 'argentina', 'science']) require(`../www/explora/data/${id}.js`);
const D = globalThis.KLXDATA;

test('banderas: ISO 3166-1, sin faltantes ni sobrantes y cada SVG carga', () => {
  const iso = new Set(require('../tools/explora-src/iso3166.json')), source = require('../tools/explora-src/capitals-source.json');
  const codes = D.flags.items.map(x => x.id.slice(3));
  assert.equal(codes.length, 195); assert.equal(new Set(codes).size, 195);
  assert.deepEqual(codes.filter(c => !iso.has(c)), []);
  assert.deepEqual([...codes].sort(), Object.keys(source).sort());
  const files = fs.readdirSync(path.join(root, 'explora', 'flags')).filter(f => f.endsWith('.svg'));
  assert.deepEqual(files.sort(), codes.map(c => c.toLowerCase() + '.svg').sort());
  for (const f of files) { const s = fs.readFileSync(path.join(root, 'explora', 'flags', f), 'utf8'); assert.match(s, /^<svg[^>]+viewBox=/, f); assert.ok(s.trim().endsWith('</svg>'), f); assert.doesNotMatch(s, /<script|onload=/i, f); }
});

test('capitales: coinciden con la fuente en inglés', () => {
  const source = require('../tools/explora-src/capitals-source.json');
  for (const x of D.capitals.items.filter(i => i.k === 'capital')) {
    const code = x.id.slice(4), en = X.L(x.a, 'en');
    const fixed = { US: 'Washington, D.C.', SM: 'San Marino', ZA: 'Pretoria' }[code];
    assert.ok(fixed === en || source[code].includes(en), code + ' ' + en);
  }
});

test('tabla periódica: 118 símbolos únicos en orden', () => {
  const sym = D.science.items.filter(x => x.k === 'symbol'), num = D.science.items.filter(x => x.k === 'element');
  assert.equal(sym.length, 118); assert.equal(num.length, 118); assert.equal(new Set(sym.map(x => x.a)).size, 118);
  for (const [z, s] of [[1, 'H'], [26, 'Fe'], [47, 'Ag'], [79, 'Au'], [82, 'Pb'], [92, 'U'], [118, 'Og']]) assert.equal(sym[z - 1].a, s);
});

test('fichas completas y preguntas válidas en todos los modos', () => {
  for (const c of Object.values(D)) {
    assert.equal(new Set(c.items.map(x => x.id)).size, c.items.length, c.id);
    for (const [n, x] of c.items.entries()) {
      assert.ok(x.src || c.src, x.id);
      assert.ok(c.sections.some(s => s.id === x.s), c.id + ' ' + x.id);
      for (const lang of c.langs || X.LANGS) {
        assert.ok(X.L(x.q, lang) && X.L(x.a, lang), x.id + ' ' + lang);
        for (const mode of ['choice', 'tf', 'type', ...(x.img ? ['pick'] : []), ...(x.k === 'capital' ? ['rchoice'] : [])]) {
          const q = X.question(c, x, mode, X.rng(n + 7), lang);
          if (q.options) {
            assert.equal(q.options.length, 4, `${c.id} ${x.id} ${mode} ${lang}`);
            assert.equal(q.options.filter(o => o.ok).length, 1);
            assert.equal(new Set(q.options.map(o => o.text ?? o.img)).size, 4, x.id + ' ' + mode);
          }
          if (mode === 'tf') assert.equal(q.truth, X.norm(q.shown) === X.norm(q.answer), x.id);
        }
        assert.ok(X.checkTyped(x, X.L(x.a, lang).split('|')[0], lang), x.id);
      }
    }
  }
  assert.ok(D.world.items.length >= 140, 'universal ' + D.world.items.length);
  assert.ok(D.argentina.items.length >= 125, 'argentina ' + D.argentina.items.length);
});

test('escribir: tolera tildes, artículo y un error de tipeo; no acepta otra cosa', () => {
  const ar = D.flags.items.find(x => x.id === 'fl:AR'), at = D.flags.items.find(x => x.id === 'fl:AT');
  assert.ok(X.checkTyped(ar, 'argentina', 'es')); assert.ok(X.checkTyped(ar, 'Argentna', 'es'));
  assert.ok(!X.checkTyped(at, 'Australia', 'es'));
});

test('matemática: respuestas comprobadas, 4 opciones distintas, 4 idiomas', () => {
  for (const { id } of M.TOPICS) for (let level = 1; level <= 5; level++) for (let seed = 1; seed <= 600; seed++) {
    const ex = M.make(id, level, X.rng(seed * 31 + level)), where = `${id} ${level} seed ${seed}: ${ex.tex || ex.t[0]} => ${ex.a} ${ex.options}`;
    assert.ok(ex.check(), where);
    assert.equal(new Set(ex.options).size, 4, where);
    assert.equal(ex.options.filter(o => o === ex.a).length, 1, where);
    assert.doesNotMatch(ex.options.join() + ex.tex + ex.fig + ex.t.join(), /NaN|undefined|Infinity|\[object/, where);
    assert.ok(ex.numeric || !ex.filled || /^-?\d/.test(ex.a), 'relleno ' + where);
    if (seed <= 60) for (const o of [ex.tex, ...(ex.numeric ? [] : ex.options)]) if (o.includes('\\')) katex.renderToString(o.replace(/√(\d+)/g, '\\sqrt{$1}').replace(/π/g, '\\pi '), { throwOnError: true, strict: false });
    assert.equal(ex.t.length, 4, where);
    if (ex.numeric) { assert.ok(M.checkTyped(ex, ex.a), where); assert.equal(ex.options.filter(o => M.checkTyped(ex, o)).length, 1, where); }
  }
});

test('teoría: cada ficha tiene tema, nivel, 4 opciones distintas y fuente', () => {
  require('../www/explora/data/theory.js');
  const items = D.theory.items, topics = new Set(M.TOPICS.map(x => x.id));
  assert.ok(items.length >= 150, 'teoría ' + items.length);
  assert.equal(new Set(items.map(x => x.q)).size, items.length);
  for (const x of items) {
    assert.ok(topics.has(x.topic), x.topic); assert.ok(x.level >= 1 && x.level <= 5, x.q);
    assert.equal(new Set([x.a, ...x.w]).size, 4, x.q); assert.ok(x.why && x.src.startsWith('Wikipedia (es): '), x.q);
  }
});

test('repaso: acierto espacia, fallo vuelve en 10 min, adelantar no agranda', () => {
  const rec = X.blankRec('flags'), now = 1_800_000_000_000;
  X.grade(rec, 'a', true, now); assert.equal(rec.it.a[1], 1);
  X.grade(rec, 'a', true, now + 1000); assert.equal(rec.it.a[0], 1);
  X.grade(rec, 'a', true, now + 2 * K.DAY); assert.equal(rec.it.a[1], 3);
  X.grade(rec, 'a', false, now + 6 * K.DAY); assert.equal(rec.it.a[1], 0); assert.equal(rec.it.a[3], 1);
  assert.ok(X.isDue(rec.it.a, now + 6 * K.DAY + 11 * 60000));
});

test('sincronizar: no se pierden repasos ni estrellas de otro dispositivo', () => {
  const a = K.blank(), b = K.blank();
  a.explora.push({ id: 'x:flags', upd: 2, it: { p: [1, 1, 230, 0, 5, 10] }, st: { arith: [1, 0] }, best: 3 });
  b.explora.push({ id: 'x:flags', upd: 1, it: { q: [1, 1, 230, 0, 5, 9] }, st: { arith: [0, 1] }, best: 9 });
  const m = K.merge(a, b).explora[0];
  assert.deepEqual(Object.keys(m.it).sort(), ['p', 'q']); assert.deepEqual(m.st.arith, [1, 1]); assert.equal(m.best, 9);
});
