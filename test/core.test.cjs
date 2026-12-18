'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const K = require('../www/js/core.js'), P = require('../www/js/presets.js'), I = require('../www/js/i18n.js');

test('migra los datos de la versión anterior sin perder nada', () => {
  const d = K.migrateV1({ version: 1, subjects: [{ id: 's', name: 'Álgebra', status: 'Regular', year: '1', correlatives: 'x' }], cards: [{ id: 'c', front: 'a', back: 'b', due: 5, interval: 3 }], tasks: [{ id: 't', text: 'leer' }], notes: [{ id: 'n', title: 'T', body: 'B' }], errors: [{ id: 'e', card: 'c', front: 'a', answer: 'b' }], activity: ['2026-01-01'], points: 40, capacityMinutes: 90 });
  assert.equal(d.subjects[0].status, 'Regular'); assert.equal(d.subjects[0].period, '1'); assert.equal(d.cards[0].interval, 3);
  assert.equal(d.tasks.length, 1); assert.equal(d.notes[0].body, 'B'); assert.equal(d.errors[0].what, 'a'); assert.equal(d.points, 40); assert.equal(d.settings.capacity, 90);
});

test('importa temario en texto y plan JSON con prerrequisitos', () => {
  const units = K.parseOutline('# Unidad 1\n- Conjuntos\n  - Clase A\n- Reales\n# Unidad 2\n- Polinomios');
  assert.deepEqual(units.map(u => [u.name, u.topics.length]), [['Unidad 1', 2], ['Unidad 2', 1]]);
  assert.deepEqual(units[0].topics[0].lessons, ['Clase A']);
  assert.equal(K.parseOutline('Aritmética\nConjuntos')[0].topics.length, 2);
  const d = K.blank(), plan = K.parseJson('```json\n{"units":[{"name":"U","topics":[{"name":"A"},{"name":"B","prerequisites":["A"],"cards":[{"front":"f","back":"b"}],"exercises":[{"type":"num","prompt":"1+1","answer":"2"}]}]}]}\n```');
  const r = K.importPlan(d, plan, 's');
  assert.deepEqual([r.units, r.topics, r.cards, r.exercises], [1, 2, 1, 1]);
  assert.equal(d.topics[1].prereqs[0], d.topics[0].id);
  assert.equal(K.nextTopic(d, 's').name, 'A');
  assert.equal(K.importPlan(d, plan, 's').topics, 0, 'no duplica temas');
});

test('corrige solo lo que puede', () => {
  assert.equal(K.autoGrade({ type: 'num', answer: '1/2' }, '0,5'), true);
  assert.equal(K.autoGrade({ type: 'text', answer: 'ADN|ácido' }, 'acido'), true);
  assert.equal(K.autoGrade({ type: 'essay', answer: '' }, 'texto'), null);
  assert.equal(K.autoGrade({ type: 'choice', answer: 'b' }, 'a'), false);
  assert.deepEqual(K.scoreMock([{ points: 1, ok: true }, { points: 3, ok: false }]), { score: 2.5, scale: 10, pass: 6, passed: false, pending: 0 });
});

test('repaso espaciado conserva los intervalos anteriores', () => {
  let c = K.rateCard({ id: 'c' }, 'good', 0); assert.equal(c.interval, 1);
  c = K.rateCard(c, 'good', 0); assert.equal(c.interval, 3);
  c = K.rateCard(c, 'again', 0); assert.equal(c.due, 600000);
});

test('fusión: gana lo más nuevo y lo borrado no vuelve', () => {
  const a = K.blank(); a.subjects.push({ id: '1', name: 'viejo', upd: 1 }, { id: '2', name: 'borrar', upd: 1 }); a.upd = 1;
  const b = K.normalize(JSON.parse(JSON.stringify(a))); b.subjects[0] = { id: '1', name: 'nuevo', upd: 5 }; K.removeTree(b, 'subjects', '2'); b.upd = 5;
  for (const m of [K.merge(a, b), K.merge(b, a)]) assert.deepEqual(m.subjects.map(s => s.name), ['nuevo']);
});

// Explorá suma sus textos al mismo diccionario
globalThis.KLI18N = I; require('../www/js/explora-i18n.js');
test('textos completos en los 4 idiomas y sin claves faltantes', () => {
  for (const [k, v] of Object.entries(I)) assert.ok(v.length === 4 && v.every(Boolean), k);
  const src = fs.readdirSync(path.join(__dirname, '../www/js')).map(f => fs.readFileSync(path.join(__dirname, '../www/js', f), 'utf8')).join('\n');
  const used = [...src.matchAll(/(?<![\w.])(?:t|A\.t)\('([\w.]+)'(?!\s*\+)/g)].map(m => m[1]);
  const dynamic = [...K.STATES.map(x => 'state.' + x), ...K.EXTYPES.map(x => 'ex.' + x), ...K.SUBJECT_STATUS.map(x => 'status.' + x), ...Object.values(P.TYPE).map(x => 'tool.' + x.tool),
    'hello.morning', 'hello.afternoon', 'hello.evening', 'easy', 'medium', 'hard', 'again', 'good', 'exam.partial', 'exam.final', 'exam.makeup', 'exam.practical', 'material.link', 'material.document', 'material.pdf', 'material.video', 'material.image',
    'addFormula', 'addSnippet', 'addCase', 'formulaLatex', 'whenToUse', 'code', 'facts', 'legalIssue', 'rule', 'application', 'conclusion', 'empty.formulas', 'empty.snippets', 'empty.cases', 'occHelpEdit', 'occHelpStudy', 'mark.exam', 'mark.task', 'mark.goal', 'mark.studied',
    'exitFocus', 'distractionFree', 'breakLabel', 'focusBlock', 'pause', 'resume', 'start', 'soundOff', 'soundOn', ...['idle', 'syncing', 'ok', 'offline', 'error', 'unavailable', 'tooBig', 'signedOut'].map(x => 'sync.' + x), 'signUp', 'signIn', 'haveAccount', 'noAccount', 'authError',
    'tabSyllabus', 'tabNotes', 'tabExercises', 'tabExams', 'tabReview', 'tabStats', 'tabMaterial', 'navHome', 'navSubjects', 'navReview', 'navPlan', 'navFocus', 'navLibrary', 'navStats', 'navSettings', 'cards', 'tasks', 'topic', 'conceptMap', 'back_', 'navExplore', ...['flags', 'capitals', 'world', 'argentina', 'science', 'math'].flatMap(x => ['x.' + x, 'x.' + x + '.d']), ...['cards', 'choice', 'rchoice', 'pick', 'type', 'tf', 'order', 'timed', 'due', 'errors'].flatMap(x => ['x.' + x, 'x.' + x + '.d']), 'x.mix'];
  assert.deepEqual([...new Set([...used, ...dynamic])].filter(k => !I[k]), []);
});

test('plantillas válidas', () => { for (const x of P.BUILTIN) assert.ok(P.TYPE[x.type] && x.outline.length); });
