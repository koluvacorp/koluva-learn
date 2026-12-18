/* Koluva Learn: lógica pura (datos, migración, progreso, repaso, importación, exportación, fusión). Sin DOM. */
(function (g, f) { if (typeof module === 'object' && module.exports) module.exports = f(require('./explora-core.js')); else g.KL = f(g.KLX); })(typeof self !== 'undefined' ? self : this, function (X) {
  'use strict';
  const DAY = 86400000;
  const LISTS = ['programs', 'subjects', 'units', 'topics', 'lessons', 'notes', 'materials', 'exercises', 'attempts', 'exams', 'mocks', 'cards', 'errors', 'sessions', 'tasks', 'concepts', 'interruptions', 'templates', 'events', 'formulas', 'explora'];
  const STATES = ['pending', 'studying', 'practicing', 'review', 'mastered'];
  const STATE_WEIGHT = { pending: 0, studying: .25, practicing: .55, review: .7, mastered: 1 };
  const SUBJECT_STATUS = ['Cursando', 'Regular', 'Promocionada', 'Aprobada', 'Final pendiente', 'Libre', 'Equivalencia'];
  const TYPES = ['general', 'math', 'science', 'economics', 'history', 'language', 'programming', 'law'];
  const EXTYPES = ['open', 'choice', 'tf', 'num', 'text', 'code', 'essay'];

  const uid = () => (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : 'id-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10));
  const dateKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const str = (v, max = 20000) => String(v ?? '').slice(0, max);
  const norm = s => str(s).trim().toLocaleLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');

  function blank() {
    const d = { version: 2, rev: 0, upd: 0, points: 0, activity: [], deleted: {}, settings: { capacity: 120, notify: true, motion: 'on', theme: 'system', opening: true, upd: 0 } };
    for (const k of LISTS) d[k] = [];
    return d;
  }

  /** Normaliza cualquier estado v2: listas válidas, objetos con id. Nunca lanza. */
  function normalize(input) {
    const d = blank(), v = input && typeof input === 'object' ? input : {};
    for (const k of LISTS) d[k] = Array.isArray(v[k]) ? v[k].filter(x => x && typeof x === 'object' && !Array.isArray(x)).map(x => (typeof x.id === 'string' && x.id ? x : { ...x, id: uid() })) : [];
    d.points = Number.isFinite(v.points) ? v.points : 0;
    d.upd = Number.isFinite(v.upd) ? v.upd : 0;
    d.rev = Number.isFinite(v.rev) ? v.rev : 0;
    d.activity = Array.isArray(v.activity) ? v.activity.filter(x => typeof x === 'string') : [];
    d.deleted = v.deleted && typeof v.deleted === 'object' ? { ...v.deleted } : {};
    d.settings = { ...d.settings, ...(v.settings && typeof v.settings === 'object' ? v.settings : {}) };
    d.settings.capacity = clamp(Number(d.settings.capacity) || 120, 30, 720);
    return d;
  }

  /** Pasa los datos de la primera versión (koluva_learn_v1) al formato nuevo sin perder nada. */
  function migrateV1(old, now = Date.now()) {
    const d = blank(), arr = k => Array.isArray(old?.[k]) ? old[k].filter(x => x && typeof x === 'object') : [];
    const id = x => (typeof x.id === 'string' && x.id ? x.id : uid());
    d.subjects = arr('subjects').map(x => ({ ...x, id: id(x), name: str(x.name, 200), type: 'general', status: x.status || 'Cursando', period: x.year || '', upd: now }));
    d.cards = arr('cards').map(x => ({ ...x, id: id(x), subject: x.subject || '', upd: now }));
    d.tasks = arr('tasks').map(x => ({ ...x, id: id(x), upd: now }));
    d.exams = arr('exams').map(x => ({ ...x, id: id(x), upd: now }));
    d.notes = arr('notes').map(x => ({ ...x, id: id(x), body: str(x.body), upd: x.created || now }));
    d.materials = arr('materials').map(x => ({ ...x, id: id(x), upd: now }));
    d.sessions = arr('sessions').map(x => ({ ...x, id: id(x) }));
    d.concepts = arr('concepts').map(x => ({ ...x, id: id(x) }));
    d.interruptions = arr('interruptions').map(x => ({ ...x, id: id(x) }));
    d.errors = arr('errors').map(x => ({ id: id(x), subject: '', card: x.card, what: str(x.front), correction: str(x.answer), source: 'quiz', at: Date.parse(x.date) || now, upd: now }));
    d.points = Number.isFinite(old?.points) ? old.points : 0;
    d.activity = Array.isArray(old?.activity) ? old.activity.filter(x => typeof x === 'string') : [];
    if (Number.isFinite(old?.capacityMinutes)) d.settings.capacity = clamp(old.capacityMinutes, 30, 720);
    d.upd = now;
    return d;
  }

  /* ---------- progreso y dominio ---------- */
  const byId = (list, id) => list.find(x => x.id === id);
  const topicsOf = (d, subjectId) => d.topics.filter(t => t.subject === subjectId);
  const unitsOf = (d, subjectId) => d.units.filter(u => u.subject === subjectId).sort((a, b) => (a.order || 0) - (b.order || 0));
  const unitTopics = (d, unitId) => d.topics.filter(t => t.unit === unitId).sort((a, b) => (a.order || 0) - (b.order || 0));

  /** Cuánto del tema está recorrido (0..1): estado y clases hechas, lo que sea mayor. */
  function topicProgress(d, t) {
    const lessons = d.lessons.filter(l => l.topic === t.id);
    const byLessons = lessons.length ? lessons.filter(l => l.done).length / lessons.length * .8 : 0;
    return t.state === 'mastered' ? 1 : Math.max(STATE_WEIGHT[t.state] || 0, byLessons);
  }
  const avg = list => list.length ? list.reduce((a, b) => a + b, 0) / list.length : 0;
  const unitProgress = (d, unitId) => avg(unitTopics(d, unitId).map(t => topicProgress(d, t)));
  function subjectProgress(d, subjectId) {
    const units = unitsOf(d, subjectId).map(u => unitTopics(d, u.id)).filter(l => l.length);
    return avg(units.flat().map(t => topicProgress(d, t)));
  }

  /** Dominio (0..1 o null si no hay evidencia): últimos intentos y retención de tarjetas. No depende del % recorrido. */
  function mastery(d, topicIds) {
    const ids = new Set(topicIds), ex = new Set(d.exercises.filter(e => ids.has(e.topic)).map(e => e.id));
    const tries = d.attempts.filter(a => ex.has(a.exercise) && a.ok !== null && a.ok !== undefined).sort((a, b) => a.at - b.at).slice(-20);
    const cards = d.cards.filter(c => ids.has(c.topic) && (c.repetitions || c.lapses));
    let sum = 0, w = 0;
    tries.forEach((a, i) => { const k = 1 + i / tries.length; sum += (a.ok ? 1 : 0) * k; w += k; });
    for (const c of cards) { sum += clamp((c.interval || 0) / 21, 0, 1); w += 1; }
    return w ? sum / w : null;
  }
  function accuracy(d, subjectId) {
    const ex = new Set(d.exercises.filter(e => !subjectId || e.subject === subjectId).map(e => e.id));
    const tries = d.attempts.filter(a => ex.has(a.exercise) && (a.ok === true || a.ok === false));
    return tries.length ? tries.filter(a => a.ok).length / tries.length : null;
  }
  const minutes = (d, filter) => d.sessions.filter(filter || (() => true)).reduce((a, s) => a + (Number(s.minutes) || 0), 0);

  function streak(d, now = new Date()) {
    const days = new Set(d.activity);
    for (const s of d.sessions) if (s.at) days.add(dateKey(new Date(s.at)));
    const day = new Date(now);
    if (!days.has(dateKey(day))) day.setDate(day.getDate() - 1);
    let n = 0; while (days.has(dateKey(day))) { n++; day.setDate(day.getDate() - 1); }
    return n;
  }

  /* ---------- repetición espaciada (mismos intervalos que la versión anterior) ---------- */
  function rateCard(card, rating, now = Date.now()) {
    const c = { ...card, upd: now, shownBack: false };
    if (rating === 'again') { c.interval = 0; c.repetitions = 0; c.lapses = (c.lapses || 0) + 1; c.ease = Math.max(1.3, (c.ease || 2.3) - .2); c.due = now + 10 * 60000; return c; }
    const ease = c.ease || 2.3;
    c.repetitions = (c.repetitions || 0) + 1;
    if (rating === 'hard') { c.interval = Math.max(1, Math.round((c.interval || 1) * 1.2)); c.ease = Math.max(1.3, ease - .1); }
    else {
      c.interval = rating === 'easy' ? Math.max(4, Math.round((c.interval || 1) * ease * 1.3)) : c.repetitions === 1 ? 1 : c.repetitions === 2 ? 3 : Math.max(1, Math.round((c.interval || 3) * ease));
      c.ease = rating === 'easy' ? ease + .15 : ease;
    }
    c.due = now + c.interval * DAY;
    return c;
  }
  const dueCards = (d, now = Date.now(), subjectId) => d.cards.filter(c => (!subjectId || c.subject === subjectId) && (!c.due || c.due <= now));

  /** Ejercicios cuyo último intento fue incorrecto. */
  function failedExercises(d, subjectId) {
    const last = new Map();
    for (const a of [...d.attempts].sort((x, y) => x.at - y.at)) if (a.ok === true || a.ok === false) last.set(a.exercise, a.ok);
    return d.exercises.filter(e => (!subjectId || e.subject === subjectId) && last.get(e.id) === false);
  }

  /** Cola inteligente: tarjetas vencidas, ejercicios fallados y temas que piden repaso o se enfriaron. */
  function reviewQueue(d, now = Date.now(), subjectId) {
    const q = [];
    const cards = dueCards(d, now, subjectId);
    if (cards.length) q.push({ kind: 'cards', count: cards.length, priority: 3 });
    for (const e of failedExercises(d, subjectId)) q.push({ kind: 'exercise', id: e.id, topic: e.topic, subject: e.subject, priority: 4 });
    for (const t of d.topics) {
      if (subjectId && t.subject !== subjectId) continue;
      const cold = t.state === 'mastered' && t.last && now - t.last > 21 * DAY;
      const m = mastery(d, [t.id]);
      if (t.state === 'review' || cold || (m !== null && m < .6 && t.state !== 'pending')) q.push({ kind: 'topic', id: t.id, topic: t.id, subject: t.subject, priority: t.state === 'review' ? 5 : cold ? 1 : 2 });
    }
    return q.sort((a, b) => b.priority - a.priority);
  }

  const missingPrereqs = (d, t) => (t.prereqs || []).map(id => byId(d.topics, id)).filter(p => p && p.state !== 'mastered' && topicProgress(d, p) < .55);

  /** Próximo tema que conviene estudiar: prerrequisitos listos, empezado antes que nuevo, examen más cercano primero. */
  function nextTopic(d, subjectId, now = new Date()) {
    const today = dateKey(now);
    const exam = id => [...d.exams.filter(e => e.subject === id && !e.done && e.date).map(e => e.date.slice(0, 10)), byId(d.subjects, id)?.goalDate].filter(x => x && x >= today).sort()[0] || '9999';
    const rank = t => ({ review: 0, practicing: 1, studying: 2, pending: 3 })[t.state || 'pending'];
    const order = t => (byId(d.units, t.unit)?.order || 0) * 10000 + (t.order || 0);
    const done = new Set(d.subjects.filter(s => ['Aprobada', 'Promocionada', 'Equivalencia'].includes(s.status)).map(s => s.id));
    return d.topics.filter(t => t.state !== 'mastered' && (subjectId ? t.subject === subjectId : !done.has(t.subject)) && !missingPrereqs(d, t).length)
      .sort((a, b) => exam(a.subject).localeCompare(exam(b.subject)) || rank(a) - rank(b) || order(a) - order(b))[0] || null;
  }

  /* ---------- corrección ---------- */
  /** true/false si se puede corregir solo; null si requiere corrección manual. */
  function autoGrade(ex, answer) {
    const a = str(answer).trim();
    if (!a) return false;
    if (ex.type === 'choice' || ex.type === 'tf') return norm(a) === norm(ex.answer);
    if (ex.type === 'num') {
      const num = s => { const t = str(s).trim().replace(',', '.'); const m = t.match(/^(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)$/); return m ? Number(m[1]) / Number(m[2]) : t === '' ? NaN : Number(t); };
      const x = num(a), y = num(ex.answer);
      if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
      return Math.abs(x - y) <= Math.max(1e-9, Math.abs(y) * .001, Number(ex.tolerance) || 0);
    }
    if (ex.type === 'text') return str(ex.answer).split('|').some(o => norm(o) === norm(a));
    return null;
  }
  function scoreMock(items, scale = 10, pass = 6) {
    const total = items.reduce((a, i) => a + (Number(i.points) || 1), 0);
    const got = items.reduce((a, i) => a + (Number(i.points) || 1) * (i.credit ?? (i.ok ? 1 : 0)), 0);
    const score = total ? Math.round(got / total * scale * 100) / 100 : 0;
    return { score, scale, pass, passed: score >= pass, pending: items.filter(i => i.ok === null && i.credit === undefined).length };
  }

  /* ---------- importación ---------- */
  /** Temario en texto: "# Unidad", "- Tema" y "  - Clase" (también numeración o sangría). */
  function parseOutline(text) {
    const units = []; let unit = null, topic = null;
    for (const raw of str(text, 200000).split(/\r?\n/)) {
      if (!raw.trim()) continue;
      const indent = raw.match(/^[ \t]*/)[0].replace(/\t/g, '  ').length;
      const head = raw.trim().match(/^(#{1,6})\s+(.*)$/);
      const name = (head ? head[2] : raw.trim().replace(/^([-*+•]|\d+(\.\d+)*[.)]?)\s+/, '')).replace(/\*\*/g, '').trim().slice(0, 200);
      if (!name) continue;
      const isUnit = head ? head[1].length <= 2 : indent === 0 && /^(unidad|unit|unité|unidade|módulo|modulo|module|capítulo|capitulo|chapter|bloque)\b/i.test(name);
      if (isUnit || !unit) {
        if (!isUnit && !head) { unit = { name: '', topics: [] }; units.push(unit); topic = { name, lessons: [] }; unit.topics.push(topic); continue; }
        unit = { name, topics: [] }; units.push(unit); topic = null; continue;
      }
      if (head ? head[1].length === 3 : indent < 2 || !topic) { topic = { name, lessons: [] }; unit.topics.push(topic); } else topic.lessons.push(name);
    }
    return units;
  }

  /** Extrae el JSON de una respuesta de IA (con o sin bloque de código). */
  function parseJson(text) {
    const s = str(text, 3_000_000).trim(), fence = s.match(/```(?:json)?\s*([\s\S]*?)```/);
    for (const c of [s, fence?.[1], s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1)]) { if (!c) continue; try { return JSON.parse(c); } catch { /* sigue */ } }
    return null;
  }

  const addTombstone = (d, id) => { d.deleted[id] = Date.now(); };

  /** Agrega un plan (de IA, plantilla o texto) a una materia. Devuelve cuántas cosas entraron. */
  function importPlan(d, plan, subjectId, now = Date.now()) {
    const out = { units: 0, topics: 0, lessons: 0, exercises: 0, cards: 0, notes: 0 };
    const list = v => Array.isArray(v) ? v.slice(0, 2000) : [];
    const names = new Map(d.topics.filter(t => t.subject === subjectId).map(t => [norm(t.name), t]));
    const pending = [];
    let uo = d.units.filter(u => u.subject === subjectId).length;
    const addExercise = (x, topicId) => {
      if (!x || typeof x.prompt !== 'string' || !x.prompt.trim()) return;
      const type = EXTYPES.includes(x.type) ? x.type : 'open';
      d.exercises.push({ id: uid(), subject: subjectId, topic: topicId, type, prompt: str(x.prompt), options: list(x.options).map(o => str(o, 500)), answer: str(x.answer), solution: str(x.solution), hints: list(x.hints).map(h => str(h, 2000)), difficulty: clamp(Number(x.difficulty) || 2, 1, 3), upd: now }); out.exercises++;
    };
    const addCard = (x, topicId) => { if (x && typeof x.front === 'string' && typeof x.back === 'string') { d.cards.push({ id: uid(), subject: subjectId, topic: topicId, front: str(x.front, 2000), back: str(x.back, 4000), explanation: str(x.explanation, 4000), due: now, upd: now }); out.cards++; } };
    const addNote = (x, topicId) => { if (x && typeof x.body === 'string') { d.notes.unshift({ id: uid(), subject: subjectId, topic: topicId, title: str(x.title || '—', 200), body: str(x.body, 100000), type: 'note', created: now, upd: now }); out.notes++; } };
    for (const u of list(plan?.units)) {
      if (!u || !Array.isArray(u.topics)) continue;
      let unit = d.units.find(x => x.subject === subjectId && norm(x.name) === norm(u.name || ''));
      if (!unit) { unit = { id: uid(), subject: subjectId, name: str(u.name, 200), order: uo++, hours: Number(u.hours) || 0, upd: now }; d.units.push(unit); out.units++; }
      for (const t of list(u.topics)) {
        const tn = str(typeof t === 'string' ? t : t?.name, 200).trim(); if (!tn) continue;
        let topic = names.get(norm(tn));
        if (!topic) { topic = { id: uid(), subject: subjectId, unit: unit.id, name: tn, order: d.topics.filter(x => x.unit === unit.id).length, state: 'pending', prereqs: [], minutes: Number(t?.minutes) || 0, upd: now }; d.topics.push(topic); names.set(norm(tn), topic); out.topics++; }
        if (typeof t === 'string') continue;
        if (Array.isArray(t.prerequisites)) pending.push([topic, t.prerequisites]);
        for (const l of list(t.lessons)) { const ln = str(typeof l === 'string' ? l : l?.name, 200).trim(); if (!ln || d.lessons.some(x => x.topic === topic.id && norm(x.name) === norm(ln))) continue; d.lessons.push({ id: uid(), topic: topic.id, name: ln, order: d.lessons.filter(x => x.topic === topic.id).length, done: false, upd: now }); out.lessons++; }
        list(t.exercises).forEach(x => addExercise(x, topic.id));
        list(t.cards).forEach(x => addCard(x, topic.id));
        list(t.notes).forEach(x => addNote(x, topic.id));
      }
    }
    for (const [topic, req] of pending) topic.prereqs = req.map(n => names.get(norm(n))?.id).filter(id => id && id !== topic.id);
    list(plan?.exercises).forEach(x => addExercise(x, names.get(norm(x?.topic || ''))?.id || ''));
    list(plan?.cards).forEach(x => addCard(x, names.get(norm(x?.topic || ''))?.id || ''));
    list(plan?.notes).forEach(x => addNote(x, names.get(norm(x?.topic || ''))?.id || ''));
    return out;
  }

  /** Correcciones que devuelve una IA externa. */
  function importReview(d, review, now = Date.now()) {
    let applied = 0;
    for (const r of Array.isArray(review?.results) ? review.results.slice(0, 500) : []) {
      const a = byId(d.attempts, r?.attemptId); if (!a) continue;
      a.credit = clamp(Number(r.score), 0, 1); if (!Number.isFinite(a.credit)) a.credit = r.ok ? 1 : 0;
      a.ok = typeof r.ok === 'boolean' ? r.ok : a.credit >= .6; a.feedback = str(r.feedback, 4000); a.upd = now; applied++;
      const ex = byId(d.exercises, a.exercise);
      if (!a.ok && ex) d.errors.push({ id: uid(), subject: ex.subject, topic: ex.topic, source: 'ai', what: ex.prompt, correction: a.feedback || ex.solution || ex.answer, at: now, upd: now });
      if (a.mock) { const m = byId(d.mocks, a.mock); if (m) { const it = m.items.find(i => i.attempt === a.id); if (it) { it.ok = a.ok; it.credit = a.credit; Object.assign(m, scoreMock(m.items, m.scale, m.pass), { upd: now }); } } }
    }
    for (const e of Array.isArray(review?.errors) ? review.errors.slice(0, 200) : []) if (e?.what) { d.errors.push({ id: uid(), subject: str(review.subjectId, 80), source: 'ai', what: str(e.what, 4000), correction: str(e.correction, 4000), at: now, upd: now }); applied++; }
    return applied;
  }

  /** Contexto en Markdown para pegar en ChatGPT o Claude, sin API. */
  function aiContext(d, subjectId) {
    const s = byId(d.subjects, subjectId); if (!s) return '';
    const L = [`# Contexto de estudio: ${s.name}`, '', `Tipo de materia: ${s.type || 'general'}${s.institution ? ` · ${s.institution}` : ''}`, `Progreso: ${Math.round(subjectProgress(d, subjectId) * 100)}% · Tiempo: ${Math.round(minutes(d, x => x.subject === subjectId) / 6) / 10} h`, '', '## Temas'];
    for (const u of unitsOf(d, subjectId)) {
      L.push(`### ${u.name || 'General'}`);
      for (const t of unitTopics(d, u.id)) { const m = mastery(d, [t.id]); L.push(`- ${t.name}: ${t.state || 'pending'}${m === null ? '' : ` (dominio ${Math.round(m * 100)}%)`}`); }
    }
    const errs = d.errors.filter(e => e.subject === subjectId && !e.resolved).slice(-30);
    if (errs.length) { L.push('', '## Errores sin resolver'); for (const e of errs) L.push(`- ${str(e.what, 300)} → ${str(e.correction, 300)}`); }
    const open = d.attempts.filter(a => (a.ok === null || a.ok === undefined) && byId(d.exercises, a.exercise)?.subject === subjectId).slice(-20);
    if (open.length) { L.push('', '## Respuestas sin corregir'); for (const a of open) L.push(`- attemptId: ${a.id}`, `  Consigna: ${str(byId(d.exercises, a.exercise).prompt, 800)}`, `  Mi respuesta: ${str(a.answer || a.work, 1500)}`); L.push('', 'Corregilas y devolveme solo este JSON: {"type":"koluva-learn-review","results":[{"attemptId":"…","ok":true,"score":0.0,"feedback":"…"}]}'); }
    return L.join('\n');
  }

  function aiPlanPrompt(subjectName, type) {
    return `Armá un plan de estudio para "${subjectName || '[materia]'}" (tipo: ${type || 'general'}). Devolveme SOLO un JSON con este formato, usando Markdown y LaTeX ($...$) dentro de los textos:
{"type":"koluva-learn-plan","units":[{"name":"Unidad 1","hours":8,"topics":[{"name":"Tema","minutes":90,"prerequisites":["nombre de otro tema"],"lessons":["Clase 1"],"notes":[{"title":"…","body":"…"}],"cards":[{"front":"…","back":"…"}],"exercises":[{"type":"open|choice|tf|num|text|code|essay","prompt":"…","options":["…"],"answer":"…","solution":"…","hints":["pista 1","pista 2"],"difficulty":1}]}]}]}]}`;
  }

  /* ---------- fusión para sincronizar ---------- */
  /** Une dos estados registro por registro: gana el más nuevo; lo borrado queda borrado. */
  function merge(a, b) {
    const x = normalize(a), y = normalize(b), out = normalize(y.upd > x.upd ? y : x);
    const deleted = { ...x.deleted };
    for (const [id, at] of Object.entries(y.deleted)) deleted[id] = Math.max(deleted[id] || 0, at);
    for (const k of LISTS) {
      const map = new Map();
      for (const item of [...x[k], ...y[k]]) { const prev = map.get(item.id); if (prev && k === 'explora') map.set(item.id, X.mergeRec(prev, item)); else if (!prev || (item.upd || item.at || 0) > (prev.upd || prev.at || 0)) map.set(item.id, item); }
      out[k] = [...map.values()].filter(item => !deleted[item.id] || (item.upd || 0) > deleted[item.id]);
    }
    out.deleted = deleted;
    out.activity = [...new Set([...x.activity, ...y.activity])].sort();
    out.points = Math.max(x.points, y.points);
    out.settings = (y.settings.upd || 0) > (x.settings.upd || 0) ? y.settings : x.settings;
    out.upd = Math.max(x.upd, y.upd);
    return out;
  }

  /** Borra una materia, unidad o tema con todo lo que cuelga. */
  function removeTree(d, kind, id) {
    const drop = (list, test) => { for (const item of d[list].filter(test)) addTombstone(d, item.id); d[list] = d[list].filter(item => !test(item)); };
    if (kind === 'subjects') {
      const topics = new Set(topicsOf(d, id).map(t => t.id));
      drop('lessons', l => topics.has(l.topic));
      for (const k of ['units', 'topics', 'notes', 'materials', 'exercises', 'exams', 'mocks', 'cards', 'errors', 'tasks', 'events', 'formulas']) drop(k, x => x.subject === id);
      const left = new Set(d.exercises.map(e => e.id)); drop('attempts', a => !left.has(a.exercise));
    } else if (kind === 'units') {
      for (const t of unitTopics(d, id)) removeTree(d, 'topics', t.id);
    } else if (kind === 'topics') {
      drop('lessons', l => l.topic === id);
      for (const k of ['notes', 'materials', 'exercises', 'cards', 'errors']) for (const x of d[k]) if (x.topic === id) x.topic = '';
      for (const t of d.topics) if (t.prereqs?.includes(id)) t.prereqs = t.prereqs.filter(p => p !== id);
    } else if (kind === 'concepts') {
      const node = byId(d.concepts, id); for (const c of d.concepts) if (c.parent === id) c.parent = node?.parent || '';
    } else if (kind === 'programs') {
      for (const s of d.subjects) if (s.program === id) s.program = '';
    }
    drop(kind, x => x.id === id);
  }

  return { DAY, LISTS, STATES, TYPES, EXTYPES, SUBJECT_STATUS, uid, dateKey, clamp, norm, blank, normalize, migrateV1, byId, topicsOf, unitsOf, unitTopics, topicProgress, unitProgress, subjectProgress, mastery, accuracy, minutes, streak, rateCard, dueCards, failedExercises, reviewQueue, missingPrereqs, nextTopic, autoGrade, scoreMock, parseOutline, parseJson, importPlan, importReview, aiContext, aiPlanPrompt, merge, removeTree, addTombstone };
});
