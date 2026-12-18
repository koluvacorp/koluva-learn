/* Explorá: pantallas de los cursos de Koluva. La lógica está en explora-core.js y explora-math.js. */
(function (g) {
  'use strict';
  const A = g.A, K = g.KL, X = g.KLX, M = g.KLXM, t = A.t, esc = A.esc, act = A.actions;
  const COURSES = ['flags', 'capitals', 'world', 'argentina', 'science', 'math'];
  const ICONS = {
    flags: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
    capitals: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18"/>',
    world: '<path d="M6 3h12M6 21h12M7 3c0 5 10 5 10 9s-10 4-10 9M17 3c0 5-10 5-10 9s10 4 10 9"/>',
    argentina: '<path d="M4 20h16M6 20v-9M10 20v-9M14 20v-9M18 20v-9M3 9l9-6 9 6z"/>',
    science: '<circle cx="12" cy="12" r="2"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/>',
    math: '<path d="M5 7h6M8 4v6M14 7h6M5 15l5 5M10 15l-5 5M14 16h6M14 19h6"/>',
  };
  const svg = (body, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
  const STAR = '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 16.9l-5.4 2.9 1.1-6.1L3.2 9.4l6.1-.8z"/>';
  const lang = () => A.lang;
  const data = id => g.KLXDATA?.[id];
  const courseLang = c => c?.langs && !c.langs.includes(lang()) ? c.langs[0] : lang();
  const L = (v, c) => X.L(v, courseLang(c));

  /* ---------- datos (se cargan al entrar) ---------- */
  const loading = {};
  function load(id) {
    if (id === 'math') return load('theory');
    if (data(id)) return Promise.resolve();
    return loading[id] ||= new Promise((res, rej) => {
      const s = document.createElement('script'); s.src = `explora/data/${id}.js`;
      s.onload = () => data(id) ? res() : rej(Error(id));
      s.onerror = () => { s.remove(); delete loading[id]; rej(Error(id)); };
      document.head.append(s);
    });
  }
  const ensure = ids => {
    const missing = ids.map(id => id === 'math' ? 'theory' : id).filter(id => !data(id));
    if (missing.length) Promise.all(missing.map(load)).then(() => { if (A.path()[0] === 'explora' || !A.path()[0]) A.render(); }).catch(() => { A.ui.xfail = true; A.toast(t('x.loadError'), true); if (A.path()[0] === 'explora') A.render(); });
    return !missing.length;
  };
  A.mounts.explora = (main, id) => {
    ensure(id ? (COURSES.includes(id) ? [id] : []) : COURSES);
    const input = main.querySelector('[data-xinput]'); if (input && !input.disabled) input.focus({ preventScroll: true });
    else if (A.ui.xr?.answered && !A.ui.xr.done) main.querySelector('[data-a="x-next"]')?.focus({ preventScroll: true });
    if (A.ui.xr?.endAt && !A.ui.xr.done) tick();
  };
  act['x-retry'] = () => { A.ui.xfail = false; A.render(); };

  /* ---------- progreso ---------- */
  const rec = (id, create) => {
    let r = A.data.explora.find(x => x.id === 'x:' + id);
    if (!r && create) { r = X.blankRec(id); A.data.explora.push(r); }
    return r;
  };
  const stars = topic => rec('math')?.st?.[topic] || [0, 0, 0, 0, 0];
  const totalStars = () => M.TOPICS.reduce((n, x) => n + stars(x.id).filter(Boolean).length, 0);
  A.exploraDue = () => COURSES.reduce((n, id) => n + (data(id) ? X.progress(data(id).items, rec(id)).due : Object.values(rec(id)?.it || {}).filter(v => X.isDue(v)).length), 0);

  /* ---------- portada ---------- */
  function hub() {
    const card = id => {
      let value = 0, line = '', due = 0;
      if (id === 'math') { value = totalStars() / (M.TOPICS.length * 5); due = Object.values(rec(id)?.it || {}).filter(v => X.isDue(v)).length; line = t('x.starsOf', { n: totalStars(), t: M.TOPICS.length * 5 }); }
      else if (data(id)) { const p = X.progress(data(id).items, rec(id)); value = p.mastered / p.total; due = p.due; line = t('x.masteredOf', { n: p.mastered, t: p.total }); }
      return `<a class="card xcourse" href="#/explora/${id}"><span class="row between"><span class="xico">${svg(ICONS[id])}</span>${due ? `<span class="pill xdue">${t('x.dueToday')}: ${due}</span>` : ''}</span><h3>${t('x.' + id)}</h3><p class="mute">${t('x.' + id + '.d')}</p>${A.bar(value)}<small>${line || '&nbsp;'}</small></a>`;
    };
    return `<header class="page-head"><div><h1>${t('navExplore')}</h1><p class="mute">${t('x.intro')}</p></div></header><div class="grid cards">${COURSES.map(card).join('')}</div>`;
  }

  /* ---------- curso de fichas ---------- */
  const scoped = (c, sec) => sec ? c.items.filter(x => x.s === sec) : c.items;
  const modesOf = (c, items) => ['cards', 'choice', c.id === 'capitals' && 'rchoice', items.some(x => x.img) && 'pick', 'type', 'tf', items.some(x => Number.isFinite(x.y)) && 'order', 'timed', 'due', 'errors'].filter(Boolean);
  const secOf = id => (A.ui.xsec ||= {})[id] || '';
  function coursePage(c) {
    const r = rec(c.id), sec = secOf(c.id), items = scoped(c, sec), p = X.progress(items, r);
    const counts = { due: p.due, errors: p.wrong };
    return `<nav class="crumbs"><a href="#/explora">${t('navExplore')}</a><span>${t('x.' + c.id)}</span></nav>
      <header class="page-head"><div><h1>${t('x.' + c.id)}</h1><p class="mute">${c.langs && !c.langs.includes(lang()) ? t('x.onlyEs') : t('x.' + c.id + '.d')}</p></div>${A.btn(t('x.convert'), 'x-convert', c.id, 'btn quiet')}</header>
      <div class="segmented" role="group" aria-label="${t('x.section')}">${[{ id: '', name: t('x.all') }, ...c.sections].map(s => `<button type="button" data-a="x-sec" data-id="${c.id}:${s.id}" aria-pressed="${sec === s.id}">${esc(s.id ? L(s.name, c) : s.name)}</button>`).join('')}</div>
      <div class="grid kpis">
        <section class="card kpi">${A.ring(p.mastered / (p.total || 1), t('x.mastered'))}<small>${t('x.masteredOf', { n: p.mastered, t: p.total })}</small></section>
        <section class="card kpi"><span>${t('x.dueToday')}</span><strong>${p.due}</strong><small>${t('x.seen')}: ${p.seen}</small></section>
        <section class="card kpi"><span>${t('x.bestStreak')}</span><strong>${r?.streak || 0}</strong><small>${t('x.best')}: ${r?.best || 0}</small></section>
        ${c.sections.length > 1 && !sec ? `<section class="card kpi xsecs">${c.sections.map(s => { const q = X.progress(scoped(c, s.id), r); return `<span><small>${esc(L(s.name, c))}</small>${A.bar(q.score, L(s.name, c))}</span>`; }).join('')}</section>` : ''}
      </div>
      <h2>${t('x.modes')}</h2><div class="xmodes">${modesOf(c, items).map((m, i) => `<button type="button" class="card xmode" style="--i:${i}" data-a="x-start" data-id="${c.id}:${m}"><b>${t('x.' + m)}${counts[m] ? ` <span class="pill">${counts[m]}</span>` : ''}</b><small>${t('x.' + m + '.d')}</small></button>`).join('')}</div>
      <p class="mute xsource">${t('x.sources')}: ${esc(c.src)}${c.id === 'flags' ? ' · <a href="explora/flags/LICENSE-flag-icons.txt" target="_blank" rel="noopener">MIT</a>' : ''}</p>`;
  }
  act['x-sec'] = v => { const [id, sec] = v.split(':'); (A.ui.xsec ||= {})[id] = sec; A.render(); };

  /* ---------- matemática ---------- */
  const guided = () => { try { return localStorage.getItem('learn.xguided') === '1'; } catch { return false; } };
  const theory = () => data('theory')?.items || [];
  function mathPage() {
    const items = theory(), p = X.progress(items, rec('math'));
    return `<nav class="crumbs"><a href="#/explora">${t('navExplore')}</a><span>${t('x.math')}</span></nav>
      <header class="page-head"><div><h1>${t('x.math')}</h1><p class="mute">${t('x.mathHow')}</p></div>${A.btn(t('x.mix'), 'x-mix', '', 'btn')}</header>
      <section class="card"><div class="row between"><b>${t('x.starsOf', { n: totalStars(), t: M.TOPICS.length * 5 })}</b></div>${A.bar(totalStars() / (M.TOPICS.length * 5))}
        <label class="check"><input type="checkbox" data-change="xguided" ${guided() ? 'checked' : ''}><span>${t('x.guided')}</span></label>
        <label class="check"><input type="checkbox" data-change="xtyped" ${A.ui.xtyped ? 'checked' : ''}><span>${t('x.typedMode')}</span></label></section>
      <section class="card"><div class="row between"><b>${t('x.theory')}</b><small>${t('x.masteredOf', { n: p.mastered, t: p.total })}</small></div>${A.bar(p.mastered / (p.total || 1), t('x.theory'))}${lang() === 'es' ? '' : `<p class="mute">${t('x.onlyEs')}</p>`}
        <div class="row">${A.btn(t('x.theoryMix'), 'x-theory', ':choice', 'btn')}${A.btn(t('x.due') + (p.due ? ` (${p.due})` : ''), 'x-theory', ':due', 'btn quiet')}${A.btn(t('x.errors') + (p.wrong ? ` (${p.wrong})` : ''), 'x-theory', ':errors', 'btn quiet')}</div></section>
      <div class="grid two">${M.TOPICS.map(x => { const st = stars(x.id); return `<section class="card xtopic"><h3>${esc(X.L(x.name, lang()))}</h3><div class="xstars">${[1, 2, 3, 4, 5].map(n => { const locked = guided() && n > 1 && !st[n - 2]; return `<button type="button" class="xstar ${st[n - 1] ? 'on' : ''}" data-a="x-math" data-id="${x.id}:${n}" ${locked ? `disabled title="${t('x.locked')}"` : ''} aria-label="${t('x.level', { n })}">${svg(STAR)}<small>${n}</small></button>`; }).join('')}</div>${items.some(q => q.topic === x.id) ? A.btn(`${t('x.theory')} (${items.filter(q => q.topic === x.id).length})`, 'x-theory', x.id + ':choice', 'btn quiet xth') : ''}</section>`; }).join('')}</div>`;
  }
  A.changes.xguided = (id, el) => { try { localStorage.setItem('learn.xguided', el.checked ? '1' : '0'); } catch { A.toast(t('actionError'), true); } A.render(); };
  A.changes.xtyped = (id, el) => { A.ui.xtyped = el.checked; };

  /* ---------- sesión ---------- */
  const SIZE = 10, TIME = 60000;
  const rnd = () => X.rng(Math.floor(Math.random() * 2 ** 31));
  function start(run) {
    A.ui.xr = Object.assign({ i: 0, right: 0, streak: 0, best: 0, points: 0, wrong: [], answered: null, done: false, rnd: rnd() }, run);
    prepare(); A.go(`explora/${run.course}/play`);
  }
  act['x-start'] = v => {
    const [id, mode] = v.split(':'), c = data(id); if (!c) return;
    const items = scoped(c, secOf(id)), r = rec(id), random = rnd();
    let queue = [];
    if (mode === 'order') { if (!X.orderSet(items, random).length) return; queue = Array(5).fill(0); }
    else if (mode === 'timed') queue = X.shuffle(items, random);
    else queue = X.session(mode === 'rchoice' ? items.filter(x => x.k === 'capital') : mode === 'pick' ? items.filter(x => x.img) : items, r, SIZE, random, mode);
    if (!queue.length) return A.toast(t(mode === 'due' ? 'x.noDue' : mode === 'errors' ? 'x.noErrors' : 'x.noDue'), mode !== 'due' && mode !== 'errors');
    start({ course: id, mode, queue, items, endAt: mode === 'timed' ? Date.now() + TIME : 0 });
  };
  act['x-theory'] = v => {
    const [topic, mode] = v.split(':'), items = theory().filter(x => !topic || x.topic === topic), random = rnd();
    const queue = X.session(items, rec('math'), SIZE, random, mode);
    if (!queue.length) return A.toast(t(mode === 'errors' ? 'x.noErrors' : 'x.noDue'));
    start({ course: 'math', mode: 'theory', topic, sub: mode, queue });
  };
  act['x-math'] = v => { const [topic, level] = v.split(':'); start({ course: 'math', mode: 'math', topic, level: Number(level), queue: Array(SIZE).fill(0), typed: A.ui.xtyped }); };
  act['x-mix'] = () => start({ course: 'math', mode: 'math', mix: true, queue: Array(500).fill(0), endAt: Date.now() + TIME });
  act['x-again'] = () => {
    const run = A.ui.xr; if (!run) return;
    if (run.course !== 'math') return act['x-start'](`${run.course}:${run.mode}`);
    if (run.mode === 'theory') act['x-theory'](`${run.topic}:${run.sub}`); else if (run.mix) act['x-mix'](); else act['x-math'](`${run.topic}:${run.level}`);
  };

  /** Arma la pregunta actual. */
  function prepare() {
    const run = A.ui.xr, r = run.rnd; run.answered = null; run.shown = false;
    if (run.mode === 'theory') { const x = run.queue[run.i]; run.item = x; run.q = { a: x.a, options: X.shuffle([x.a, ...x.w], r) }; return; }
    if (run.course === 'math') {
      if (run.mix) { const open = M.TOPICS.map(x => x.id); const topic = open[Math.floor(r() * open.length)]; const earned = stars(topic).filter(Boolean).length; run.q = M.make(topic, Math.min(5, 1 + Math.floor(r() * Math.max(2, earned + 1))), r); }
      else run.q = M.make(run.topic, run.level, r);
      return;
    }
    const c = data(run.course);
    if (run.mode === 'order') {
      const set = X.orderSet(run.items, r);
      run.q = { set, order: X.shuffle(set, r) };
      if (run.q.order.every((x, i, a) => !i || a[i - 1].y < x.y)) run.q.order.reverse();
      return;
    }
    const item = run.queue[run.i];
    let mode = run.mode;
    if (mode === 'timed' || mode === 'due' || mode === 'errors') mode = item.img && r() < .5 ? 'pick' : 'choice';
    run.item = item;
    run.q = mode === 'cards' ? null : X.question({ ...c, items: c.items }, item, mode, r, courseLang(c));
  }

  /** Anota el resultado, guarda el progreso y muestra la corrección. */
  function answer(ok, chosen) {
    const run = A.ui.xr; if (!run || run.answered || run.done) return;
    run.answered = { ok, chosen };
    run.streak = ok ? run.streak + 1 : 0; run.best = Math.max(run.best, run.streak);
    if (ok) { run.right++; run.points += 10 + Math.min(10, run.streak - 1) * 2; }
    const r = rec(run.course, true);
    if (run.mode === 'theory' || (run.course !== 'math' && run.mode !== 'order')) { X.grade(r, run.item.id, ok, Date.now(), run.mode === 'type'); if (!ok) run.wrong.push(run.item); }
    r.streak = Math.max(r.streak || 0, run.best); r.upd = Date.now();
    if (run.mode === 'math' && !ok) run.wrong.push(run.q);
    A.save(); A.render();
    if (run.endAt) setTimeout(() => { if (A.ui.xr === run && !run.done) next(); }, ok ? 450 : 1100);
  }
  function next() {
    const run = A.ui.xr; if (!run) return;
    run.i++;
    if (run.i >= run.queue.length || (run.endAt && Date.now() >= run.endAt)) return finish();
    prepare(); A.render();
  }
  function finish() {
    const run = A.ui.xr; if (run.done) return; run.done = true;
    const r = rec(run.course, true), total = run.i;
    if (run.endAt) r.best = Math.max(r.best || 0, run.points);
    if (run.mode === 'math' && !run.mix && run.right >= 8) {
      const st = [...stars(run.topic)];
      if (!st[run.level - 1]) { st[run.level - 1] = 1; r.st = { ...r.st, [run.topic]: st }; run.earned = true; }
    }
    r.upd = Date.now();
    if (total) A.award(run.right);
    A.save(); A.render();
  }
  let clock;
  function tick() {
    clearInterval(clock);
    clock = setInterval(() => {
      const run = A.ui.xr, el = document.querySelector('[data-xclock]');
      if (!run || run.done || !el) return clearInterval(clock);
      const left = Math.max(0, run.endAt - Date.now());
      el.textContent = t('x.seconds', { n: Math.ceil(left / 1000) });
      el.nextElementSibling.firstElementChild.style.transform = `scaleX(${left / TIME})`;
      if (!left) { clearInterval(clock); finish(); }
    }, 250);
  }

  act['x-choose'] = i => { const run = A.ui.xr; if (run.course === 'math') { const v = run.q.options[i]; answer(v === run.q.a, Number(i)); } else answer(run.q.options[i].ok, Number(i)); };
  act['x-tf'] = v => answer((v === '1') === A.ui.xr.q.truth, v);
  act['x-flip'] = () => { A.ui.xr.shown = true; A.render(); };
  act['x-knew'] = v => { answer(v === '1'); next(); };
  act['x-next'] = () => next();
  act['x-move'] = v => { const [i, d] = v.split(':').map(Number), o = A.ui.xr.q.order, j = i + d; if (j < 0 || j >= o.length) return; [o[i], o[j]] = [o[j], o[i]]; A.render(); };
  act['x-order'] = () => answer(A.ui.xr.q.order.every((x, i, a) => !i || a[i - 1].y < x.y));
  A.submits ||= {};
  A.submits.xtype = form => {
    const run = A.ui.xr, text = form.elements.answer.value;
    if (!text.trim()) return form.elements.answer.focus();
    if (run.course === 'math') answer(M.checkTyped(run.q, text), text);
    else { const c = data(run.course); answer(X.checkTyped(run.item, text, courseLang(c)), text); }
  };

  /* ---------- dibujo de la sesión ---------- */
  const tex = s => {
    const v = String(s);
    if (v.includes('°')) return esc(v);
    let x = v.replace(/√(\d+)/g, '\\sqrt{$1}').replace(/π/g, '\\pi ').replace(/\^(\d+)/g, '^{$1}');
    x = x.replace(/^(-?)([^/\s]+)\/(\d+)$/, '$1\\frac{$2}{$3}');
    if (lang() !== 'en') x = x.replace(/(\d)\.(\d)/g, '$1{,}$2');
    return g.katex.renderToString(x, { throwOnError: false });
  };
  const flag = (img, alt) => `<img class="xflag" src="${esc(img)}" alt="${esc(alt || '')}">`;
  const feedback = (run, answerHtml, extra = '') => !run.answered ? '' : `<div class="feedback ${run.answered.ok ? 'ok' : 'no'}" role="status"><b>${run.answered.ok ? t('x.right') : t('x.wrong', { a: answerHtml })}</b>${extra}${run.endAt ? '' : `<div class="row end"><button type="button" class="btn" data-a="x-next">${t('x.next')}</button></div>`}</div>`;
  const state = (run, i, ok) => !run.answered ? '' : ok ? 'ok' : run.answered.chosen === i ? 'no' : 'dim';
  const typeForm = run => `<form data-form="xtype" class="xtype" autocomplete="off"><label class="field"><span>${t('x.yourAnswer')}</span><input name="answer" data-xinput value="${esc(run.answered?.chosen ?? '')}" ${run.answered ? 'disabled' : ''} autocapitalize="off" spellcheck="false"></label>${run.answered ? '' : `<button class="btn">${t('x.check')}</button>`}</form>`;

  function body(run) {
    const q = run.q;
    if (run.mode === 'theory') {
      const x = run.item;
      return `<p class="xask">${esc(x.q)}</p><div class="xopts">${q.options.map((o, i) => `<button type="button" class="xopt ${state(run, i, o === q.a)}" style="--i:${i}" data-a="x-choose" data-id="${i}" ${run.answered ? 'disabled' : ''}>${esc(o)}</button>`).join('')}</div>${feedback(run, esc(q.a), `<p class="mute">${esc(x.why)}</p><small>${t('x.source')}: ${esc(x.src)}</small>`)}`;
    }
    if (run.course === 'math') {
      const typed = run.typed && q.numeric;
      return `<p class="xask">${esc(X.L(q.t, lang()))}</p>${q.fig ? `<div class="xfig">${q.fig}</div>` : ''}${q.tex ? `<div class="xtex">${g.katex.renderToString(lang() === 'en' ? q.tex : q.tex.replace(/(\d)\.(\d)/g, '$1{,}$2'), { throwOnError: false, displayMode: true })}</div>` : ''}
        ${typed ? typeForm(run) : `<div class="xopts">${q.options.map((o, i) => `<button type="button" class="xopt ${state(run, i, o === q.a)}" style="--i:${i}" data-a="x-choose" data-id="${i}" ${run.answered ? 'disabled' : ''}>${tex(o)}</button>`).join('')}</div>`}
        ${feedback(run, tex(q.a))}`;
    }
    const c = data(run.course);
    if (run.mode === 'order') {
      const sec = c.sections.find(s => s.id === q.set[0].s);
      return `<p class="xask">${sec?.order && q.set.every(x => x.s === sec.id) ? esc(L(sec.order, c)) : t('x.orderTime')}</p>
        <ol class="xorder">${q.order.map((x, i) => `<li class="${run.answered ? (q.order[i] === [...q.set].sort((a, b) => a.y - b.y)[i] ? 'ok' : 'no') : ''}"><span>${esc(L(x.e, c))}${run.answered && x.k === 'year' ? ` <small>${esc(L(x.a, c))}</small>` : ''}</span>${run.answered ? '' : `${A.btn(A.icon('up'), 'x-move', i + ':-1', 'icon-btn', `aria-label="${t('x.up')}: ${esc(L(x.e, c))}"`)}${A.btn(A.icon('down'), 'x-move', i + ':1', 'icon-btn', `aria-label="${t('x.down')}: ${esc(L(x.e, c))}"`)}`}</li>`).join('')}</ol>
        ${run.answered ? feedback(run, esc([...q.set].sort((a, b) => a.y - b.y).map(x => L(x.e, c)).join(' · '))) : A.btn(t('x.check'), 'x-order')}`;
    }
    const item = run.item, src = `<small>${t('x.source')}: ${esc(item.src || c.src)}</small>`;
    if (run.mode === 'cards') {
      return `${item.img ? flag(item.img) : ''}<p class="xask">${esc(L(item.q, c))}</p>${run.shown ? `<hr><p class="xanswer">${esc(L(item.a, c))}</p>${item.n ? `<p class="mute">${esc(L(item.n, c))}</p>` : ''}${src}<div class="row rate">${A.btn(t('x.missed'), 'x-knew', '0', 'btn quiet')}${A.btn(t('x.knew'), 'x-knew', '1')}</div>` : A.btn(t('x.show'), 'x-flip')}`;
    }
    const note = `${q.note ? `<p class="mute">${esc(q.note)}</p>` : ''}${src}`, fb = feedback(run, esc(q.answer), note);
    const prompt = `${q.img ? flag(q.img) : ''}<p class="xask">${esc(q.prompt)}</p>`;
    if (q.mode === 'type') return prompt + typeForm(run) + fb;
    if (q.mode === 'tf') return `${prompt}<p class="mute">${t('x.answerIs')}</p><p class="xanswer">${esc(q.shown)}</p><div class="xopts two">${[['1', 'x.true'], ['0', 'x.false']].map(([v, k], i) => `<button type="button" class="xopt ${state(run, v, (v === '1') === q.truth)}" style="--i:${i}" data-a="x-tf" data-id="${v}" ${run.answered ? 'disabled' : ''}>${t(k)}</button>`).join('')}</div>${fb}`;
    return `${prompt}<div class="xopts ${q.mode === 'pick' ? 'flags' : ''}">${q.options.map((o, i) => `<button type="button" class="xopt ${state(run, i, o.ok)}" style="--i:${i}" data-a="x-choose" data-id="${i}" ${run.answered ? 'disabled' : ''} ${q.mode === 'pick' ? `aria-label="${run.answered ? esc(o.label) : i + 1}"` : ''}>${q.mode === 'pick' ? flag(o.img) + (run.answered ? `<small>${esc(o.label)}</small>` : '') : esc(o.text)}</button>`).join('')}</div>${fb}`;
  }

  function play(id) {
    const run = A.ui.xr;
    if (!run || run.course !== id) return A.empty(t('nothingRunning'), `<a class="btn" href="#/explora/${esc(id)}">${t('x.back')}</a>`);
    if (run.done) {
      const c = data(id), total = run.i;
      return `<section class="card center xend"><h1>${t('x.done')}</h1>${A.ring(total ? run.right / total : 0, t('x.score', { n: run.right, t: total }))}<p>${t('x.points', { n: run.points })} · ${t('x.streak', { n: run.best })}</p>${run.earned ? `<p class="xearned">${svg(STAR, 'big')}<b>${t('x.earned', { n: run.level })}</b></p>` : ''}
        ${run.wrong.length && c ? `<h2>${t('x.toReview')}</h2><ul class="list">${run.wrong.slice(0, 12).map(x => `<li><span>${x.img ? flag(x.img) : esc(L(x.e || x.q, c))}</span><b>${esc(L(x.a, c))}</b></li>`).join('')}</ul>` : ''}
        ${run.wrong.length && run.mode === 'theory' ? `<h2>${t('x.toReview')}</h2><ul class="list">${run.wrong.map(x => `<li><span>${esc(x.q)}</span><b>${esc(x.a)}</b></li>`).join('')}</ul>` : ''}
        ${run.wrong.length && !c && run.mode !== 'theory' ? `<h2>${t('x.toReview')}</h2><ul class="list">${run.wrong.slice(0, 10).map(x => `<li><span>${x.tex ? g.katex.renderToString(x.tex, { throwOnError: false }) : esc(X.L(x.t, lang()))}</span><b>${tex(x.a)}</b></li>`).join('')}</ul>` : ''}
        <div class="row center">${A.btn(t('x.again'), 'x-again')}<a class="btn quiet" href="#/explora/${esc(id)}">${t('x.back')}</a></div></section>`;
    }
    const head = run.endAt ? `<div class="row between xhead"><b data-xclock>${t('x.seconds', { n: Math.ceil(Math.max(0, run.endAt - Date.now()) / 1000) })}</b>${A.bar(Math.max(0, run.endAt - Date.now()) / TIME)}<b>${run.points}</b></div>` : `<div class="row between xhead"><small>${run.i + 1}/${run.queue.length}</small>${A.bar(run.i / run.queue.length)}<small>${t('x.streak', { n: run.streak })}</small></div>`;
    return `<nav class="crumbs"><a href="#/explora/${esc(id)}">${t('x.back')}</a><span>${run.mode === 'theory' ? t('x.theory') : run.course === 'math' && !run.mix ? esc(X.L(M.TOPICS.find(x => x.id === run.topic).name, lang())) + ' · ' + t('x.level', { n: run.level }) : t('x.' + (run.mix || run.mode === 'math' ? 'mix' : run.mode))}</span></nav>${head}<section class="card xplay ${run.answered ? '' : 'xin'}">${body(run)}</section>`;
  }

  A.views.explora = (id, sub) => {
    if (!id) return A.ui.xfail ? A.empty(t('x.loadError'), A.btn(t('x.retry'), 'x-retry')) : hub();
    if (!COURSES.includes(id)) return A.empty(t('notFound'), `<a class="btn" href="#/explora">${t('navExplore')}</a>`);
    if (id !== 'math' && !data(id)) return A.ui.xfail ? A.empty(t('x.loadError'), A.btn(t('x.retry'), 'x-retry')) : `<section class="card center" aria-busy="true"><p class="mute">${t('x.loading')}</p></section>`;
    if (sub === 'play') return play(id);
    return id === 'math' ? mathPage() : coursePage(data(id));
  };

  document.addEventListener('keydown', e => {
    const run = A.ui.xr;
    if (A.path()[0] !== 'explora' || A.path()[2] !== 'play' || !run || run.done || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || e.ctrlKey || e.metaKey || document.querySelector('dialog[open]')) return;
    if ('1234'.includes(e.key)) document.querySelector(`.xopt[data-id="${e.key - 1}"]:not(:disabled)`)?.click();
    else if (e.key === 'Enter' && e.target.tagName !== 'BUTTON' && e.target.tagName !== 'A') document.querySelector('[data-a="x-next"],[data-a="x-flip"]')?.click();
  });

  /* ---------- pasar a mis tarjetas ---------- */
  act['x-convert'] = id => {
    const c = data(id); if (!c) return;
    let s = A.data.subjects.find(x => x.explora === id);
    const have = new Set(A.data.cards.filter(x => s && x.subject === s.id).map(x => x.xid));
    const fresh = scoped(c, secOf(id)).filter(x => !have.has(x.id));
    if (!fresh.length) return A.toast(t('x.nothingNew'));
    s ||= A.add('subjects', { name: `${t('navExplore')}: ${t('x.' + id)}`, type: 'general', status: 'Cursando', explora: id });
    for (const x of fresh) A.add('cards', { subject: s.id, xid: x.id, front: L(x.q, c) + (x.img ? `\n\n![](https://koluva.com/learn/app/${x.img})` : ''), back: L(x.a, c), explanation: `${x.n ? L(x.n, c) + '\n\n' : ''}${t('x.source')}: ${x.src || c.src}`, due: Date.now() });
    A.commit(); A.toast(t('x.converted', { n: fresh.length }));
  };
})(self);
