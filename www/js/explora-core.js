/* Explorá: lógica pura de los cursos (preguntas, repaso, progreso, fusión). Sin DOM. */
(function (g, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else g.KLX = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const LANGS = ['es', 'en', 'pt', 'fr'];
  const MIN = 60000, DAY_MIN = 1440;
  const MASTERED = 21; // días de intervalo, igual criterio que el dominio de las materias
  const L = (v, lang) => Array.isArray(v) ? (v[LANGS.indexOf(lang)] || v[0]) : v === undefined ? '' : String(v);
  const norm = s => String(s ?? '').trim().toLocaleLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'`´.\-,]/g, ' ').replace(/\s+/g, ' ').trim();
  const bare = s => norm(s).replace(/^(el|la|los|las|the|le|les|o|os|as|l) /, '');

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  const shuffle = (list, rnd) => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* distancia de edición acotada: perdona un error de tipeo en palabras largas */
  function near(a, b) {
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    if (a.length === b.length) return a.slice(i + 1) === b.slice(i + 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
    const [s, l] = a.length < b.length ? [a, b] : [b, a];
    return s.slice(i) === l.slice(i + 1);
  }
  function checkTyped(item, text, lang, rev) {
    const t = bare(text); if (!t) return false;
    const target = rev ? item.q : item.a;
    const ok = [L(target, lang), ...(rev ? [] : (item.alt || []).flatMap(x => Array.isArray(x) ? x : [x]))].flatMap(x => String(x).split('|')).map(bare);
    return ok.some(o => o === t || (o.length >= 7 && !/\d/.test(o) && near(o, t)));
  }

  /** Candidatos parecidos primero: lista de similares, mismo grupo, misma sección, mismo tipo de respuesta. */
  function distractors(items, item, n, rnd, lang, rev) {
    const side = x => L(rev ? x.q : x.a, lang), mine = norm(side(item)), seen = new Set([mine]);
    const out = [];
    const take = list => { for (const x of shuffle(list, rnd)) { if (out.length >= n) return; const v = norm(side(x)); if (v && !seen.has(v)) { seen.add(v); out.push(x); } } };
    if (!rev && item.x) take(item.x.map(a => ({ a, q: '' })));
    if (item.at === 'year') {
      const y = Number(L(item.a, lang));
      const offsets = shuffle([1, 2, 3, 4, 5, 8, 10, 12, 15, 20, 25, 50], rnd);
      for (const o of offsets) { if (out.length >= n) break; const v = rnd() < .5 && y - o > 0 ? y - o : y + o; if (v <= 2025 && !seen.has(String(v))) { seen.add(String(v)); out.push({ a: String(v), q: '' }); } }
    }
    const same = items.filter(x => x !== item && x.k === item.k && x.at === item.at);
    if (item.like) take(same.filter(x => item.like.includes(x.id)));
    if (item.g) take(same.filter(x => x.g === item.g));
    take(same.filter(x => x.s === item.s));
    take(same);
    return out;
  }

  /** Pregunta lista para dibujar. mode: choice | rchoice (texto→respuesta al revés) | pick (elegir imagen) | type | tf */
  function question(course, item, mode, rnd, lang) {
    const items = course.items, rev = mode === 'rchoice';
    const ask = L(rev ? item.a : item.q, lang), ans = L(rev ? item.q : item.a, lang);
    const base = { id: item.id, mode, kind: item.k, rev, prompt: ask, img: rev ? '' : item.img || '', answer: ans, note: L(item.n, lang), src: item.src || course.src || '' };
    if (mode === 'type') return base;
    if (mode === 'tf') {
      const truth = rnd() < .5;
      const shown = truth ? ans : L(distractors(items, item, 1, rnd, lang)[0]?.a, lang);
      return { ...base, shown: shown || ans, truth: truth || !shown };
    }
    if (mode === 'pick') {
      const others = distractors(items, item, 3, rnd, lang);
      return { ...base, prompt: ans, img: '', options: shuffle([item, ...others], rnd).map(x => ({ img: x.img, label: L(x.a, lang), ok: x === item })) };
    }
    const others = distractors(items, item, 3, rnd, lang, rev);
    return { ...base, options: shuffle([item, ...others], rnd).map(x => ({ text: L(rev ? x.q : x.a, lang), ok: x === item })) };
  }

  /* ---------- progreso: it[id] = [repeticiones, intervalo días, ease x100, fallos, vence (min), visto (min)] ---------- */
  const blankRec = id => ({ id: 'x:' + id, it: {}, st: {}, best: 0, streak: 0, upd: 0 });
  function grade(rec, id, ok, now = Date.now(), strong = false) {
    const [reps = 0, interval = 0, ease = 230, lapses = 0, due = 0] = rec.it[id] || [];
    const m = Math.round(now / MIN);
    let v;
    if (!ok) v = [0, 0, Math.max(130, ease - 20), lapses + 1, m + 10, m];
    else if (rec.it[id] && due > m) v = [reps, interval, ease, lapses, due, m]; // adelantar el repaso no lo agranda
    else {
      const r = reps + 1;
      const next = r === 1 ? (strong ? 3 : 1) : r === 2 ? (strong ? 7 : 3) : Math.max(1, Math.round(interval * ease / 100 * (strong ? 1.2 : 1)));
      v = [r, Math.min(next, 3650), strong ? ease + 10 : ease, lapses, m + Math.min(next, 3650) * DAY_MIN, m];
    }
    rec.it[id] = v; rec.upd = now;
    return rec;
  }
  const isDue = (v, now = Date.now()) => !!v && v[4] <= now / MIN;
  function progress(items, rec, now = Date.now()) {
    const out = { total: items.length, seen: 0, mastered: 0, due: 0, wrong: 0, fresh: 0, score: 0 };
    for (const x of items) {
      const v = rec?.it[x.id];
      if (!v) { out.fresh++; continue; }
      out.seen++; if (v[1] >= MASTERED) out.mastered++; if (isDue(v, now)) out.due++; if (v[3] && v[0] < 2) out.wrong++;
      out.score += Math.min(1, v[1] / MASTERED);
    }
    out.score = out.total ? out.score / out.total : 0;
    return out;
  }
  /** Tanda de estudio: vencidas, luego nuevas, luego las menos vistas. */
  function session(items, rec, n, rnd, mode, now = Date.now()) {
    const v = x => rec?.it[x.id];
    if (mode === 'errors') return shuffle(items.filter(x => v(x) && v(x)[3] && v(x)[0] < 2), rnd).slice(0, n);
    if (mode === 'due') return shuffle(items.filter(x => isDue(v(x), now)), rnd).slice(0, n);
    const due = shuffle(items.filter(x => isDue(v(x), now)), rnd);
    const fresh = shuffle(items.filter(x => !v(x)), rnd);
    const rest = items.filter(x => v(x) && !isDue(v(x), now)).sort((a, b) => v(a)[5] - v(b)[5]);
    return shuffle([...due, ...fresh, ...rest].slice(0, n), rnd);
  }
  /** Orden cronológico (o por posición): n elementos con valores distintos. */
  function orderSet(items, rnd, n = 4) {
    const seen = new Set(), out = [];
    for (const x of shuffle(items.filter(i => Number.isFinite(i.y)), rnd)) { if (!seen.has(x.y)) { seen.add(x.y); out.push(x); } if (out.length === n) break; }
    return out;
  }

  /** Une dos registros del mismo curso sin perder repasos hechos en otro dispositivo. */
  function mergeRec(a, b) {
    const out = { ...((b.upd || 0) > (a.upd || 0) ? b : a), it: { ...a.it }, st: { ...a.st } };
    for (const [k, v] of Object.entries(b.it || {})) if (!out.it[k] || (v[5] || 0) > (out.it[k][5] || 0)) out.it[k] = v;
    for (const [k, v] of Object.entries(b.st || {})) out.st[k] = v.map((s, i) => Math.max(s || 0, out.st[k]?.[i] || 0));
    out.best = Math.max(a.best || 0, b.best || 0); out.streak = Math.max(a.streak || 0, b.streak || 0); out.upd = Math.max(a.upd || 0, b.upd || 0);
    return out;
  }

  return { LANGS, MASTERED, L, norm, rng, shuffle, checkTyped, distractors, question, blankRec, grade, isDue, progress, session, orderSet, mergeRec };
});
