/* Núcleo de la interfaz: estado, rutas, diálogos y las pantallas de Inicio, Materias, Materia y Tema. */
(function (g) {
  'use strict';
  const K = g.KL, P = g.KLP, esc = g.KLMd.esc;
  const A = g.A = { views: {}, actions: {}, mounts: {}, ui: {}, data: K.blank() };

  /* ---------- idioma ---------- */
  const LANGS = ['es', 'en', 'pt', 'fr'];
  let saved; try { saved = localStorage.getItem('koluva_lang'); } catch { /* privado */ }
  A.lang = LANGS.includes(saved) ? saved : LANGS.includes(navigator.language.slice(0, 2)) ? navigator.language.slice(0, 2) : 'es';
  A.pick = arr => arr[LANGS.indexOf(A.lang)] ?? arr[0];
  A.t = (key, vars) => { const entry = g.KLI18N[key]; let s = entry ? A.pick(entry) : key; for (const [k, v] of Object.entries(vars || {})) s = s.replace('{' + k + '}', v); return s; };
  const t = A.t;
  A.esc = esc;

  /* ---------- íconos ---------- */
  const I = {
    home: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1z"/>',
    cap: '<path d="M2 9l10-4 10 4-10 4z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M22 9v5"/>',
    notes: '<path d="M7 3h8l4 4v6M7 3a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h5M9 9h5M9 13h3"/><path d="m15 19 5-5 2 2-5 5h-2z"/>',
    pen: '<path d="m4 20 1-5L16 4l4 4L9 19zM14 6l4 4"/>',
    exam: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.500 13l2.500 2.500 4.500-5"/>',
    brain: '<path d="M12 5a3 3 0 0 0-6 .5A3.500 3.500 0 0 0 4 12a3.500 3.500 0 0 0 2.500 6A3 3 0 0 0 12 18.500zM12 5a3 3 0 0 1 6 .5A3.500 3.500 0 0 1 20 12a3.500 3.500 0 0 1-2.500 6A3 3 0 0 1 12 18.500zM12 5v13.500"/>',
    stats: '<path d="M4 20h16M6 20v-5M11 20v-9M16 20v-7M5 9l5-4 4 3 5-5"/>',
    folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
    book: '<path d="M12 6c-2-1.500-5-2-8-1v13c3-1 6-.5 8 1 2-1.500 5-2 8-1V5c-3-1-6-.5-8 1zM12 6v13"/>',
    cal: '<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    clock: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    half: '<circle cx="12" cy="12" r="9" stroke-dasharray="3.500 3.500"/>',
    dot: '<circle cx="12" cy="12" r="8.500" fill="currentColor" stroke="none"/>',
    again: '<path d="M4 12a8 8 0 1 1 2.500 5.800M4 20v-5h5"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    dots: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    up: '<path d="m6 15 6-6 6 6"/>',
    down: '<path d="m6 9 6 6 6-6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4.500-6 8-6s7 2 8 6"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    spark: '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  };
  A.icon = (name, cls = '') => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${I[name] || ''}</svg>`;
  const icon = A.icon;

  /* ---------- formato ---------- */
  A.pct = v => Math.round((v || 0) * 100) + '%';
  A.hours = min => min < 60 ? `${Math.round(min)} min` : `${Math.round(min / 6) / 10} h`;
  A.date = v => { if (!v) return ''; const d = new Date(String(v).length === 10 ? v + 'T00:00' : v); return Number.isNaN(d.getTime()) ? String(v) : d.toLocaleDateString(A.lang, { day: 'numeric', month: 'short', year: 'numeric' }); };
  A.bar = (v, label) => `<span class="bar" role="img" aria-label="${esc(label || A.pct(v))}"><i style="transform:scaleX(${Math.max(0, Math.min(1, v || 0))})"></i></span>`;
  A.empty = (text, button = '') => `<div class="empty"><p>${esc(text)}</p>${button}</div>`;
  A.btn = (label, action, id = '', cls = 'btn', extra = '') => `<button type="button" class="${cls}" data-a="${action}" data-id="${esc(id)}" ${extra}>${label}</button>`;
  A.subjectName = id => K.byId(A.data.subjects, id)?.name || '';
  A.statusLabel = s => g.KLI18N['status.' + s] ? t('status.' + s) : s;
  A.topicOptions = subjectId => [['', t('noTopic')], ...K.unitsOf(A.data, subjectId).flatMap(u => K.unitTopics(A.data, u.id).map(x => [x.id, (u.name ? u.name + ' · ' : '') + x.name]))];
  A.subjectOptions = () => [['', t('noSubject')], ...A.data.subjects.map(s => [s.id, s.name])];

  /* ---------- guardado ---------- */
  let saveTimer, chain = Promise.resolve();
  A.flush = () => { clearTimeout(saveTimer); saveTimer = null; return chain = chain.then(() => g.KLStore.save(A.data)).catch(() => A.toast(t('saveError'), true)); };
  A.save = () => { A.data.upd = Date.now(); clearTimeout(saveTimer); saveTimer = setTimeout(() => { A.flush(); A.sync?.soon(); }, 250); };
  A.touch = item => { item.upd = Date.now(); return item; };
  A.add = (list, item) => { const full = { id: K.uid(), upd: Date.now(), ...item }; A.data[list].push(full); return full; };
  A.commit = () => { A.save(); A.render(); };
  A.award = points => { A.data.points += points; const day = K.dateKey(new Date()); if (!A.data.activity.includes(day)) A.data.activity.push(day); };

  /* ---------- avisos y diálogos ---------- */
  A.toast = (message, bad) => { const el = document.querySelector('#toast'); el.textContent = message; el.className = bad ? 'show bad' : 'show'; clearTimeout(el.timer); el.timer = setTimeout(() => { el.className = ''; }, 3500); };
  A.modal = (html, mount) => {
    const d = document.createElement('dialog'); d.innerHTML = html; document.body.append(d);
    d.addEventListener('close', () => d.remove());
    d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); });
    d.showModal(); mount?.(d); return d;
  };
  A.confirm = (message, okLabel) => new Promise(resolve => {
    let ok = false;
    const d = A.modal(`<div class="dlg"><p>${esc(message)}</p><div class="row end"><button type="button" class="btn quiet" data-close>${t('cancel')}</button><button type="button" class="btn" data-ok>${esc(okLabel || t('delete'))}</button></div></div>`);
    d.querySelector('[data-ok]').onclick = () => { ok = true; d.close(); };
    d.addEventListener('close', () => resolve(ok));
  });
  /** Formulario en un diálogo. fields: {n,l,type,o,v,req,rows,hint,accept,min,max,step} */
  A.form = (title, fields, onSubmit, submitLabel) => {
    const field = f => {
      const v = f.v ?? '', req = f.req ? 'required' : '', attrs = `name="${f.n}" ${req} ${f.min !== undefined ? `min="${f.min}"` : ''} ${f.max !== undefined ? `max="${f.max}"` : ''} ${f.step ? `step="${f.step}"` : ''}`;
      let control;
      if (f.type === 'textarea') control = `<textarea ${attrs} rows="${f.rows || 3}">${esc(v)}</textarea>`;
      else if (f.type === 'select') control = `<select ${attrs}>${f.o.map(([val, label]) => `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(label)}</option>`).join('')}</select>`;
      else if (f.type === 'multi') control = `<span class="checks">${f.o.map(([val, label]) => `<label><input type="checkbox" name="${f.n}" value="${esc(val)}" ${(f.v || []).includes(val) ? 'checked' : ''}><span>${esc(label)}</span></label>`).join('') || `<small>${t('nothingYet')}</small>`}</span>`;
      else if (f.type === 'checkbox') return `<label class="check"><input type="checkbox" name="${f.n}" ${v ? 'checked' : ''}><span>${esc(f.l)}</span></label>`;
      else control = `<input ${attrs} type="${f.type || 'text'}" ${f.type === 'file' ? `accept="${f.accept || ''}"` : `value="${esc(v)}"`} ${f.type === 'text' || !f.type ? 'maxlength="300"' : ''}>`;
      return `<${f.type === 'multi' ? 'div' : 'label'} class="field"><span>${esc(f.l)}</span>${control}${f.hint ? `<small>${esc(f.hint)}</small>` : ''}</${f.type === 'multi' ? 'div' : 'label'}>`;
    };
    A.modal(`<form class="dlg"><h2>${esc(title)}</h2>${fields.filter(Boolean).map(field).join('')}<p class="form-error" role="alert"></p><div class="row end"><button type="button" class="btn quiet" data-close>${t('cancel')}</button><button class="btn">${esc(submitLabel || t('save'))}</button></div></form>`, d => {
      d.querySelector('form').onsubmit = async e => {
        e.preventDefault();
        const form = e.target, values = {};
        for (const f of fields.filter(Boolean)) {
          if (f.type === 'multi') values[f.n] = [...form.querySelectorAll(`[name="${f.n}"]:checked`)].map(x => x.value);
          else if (f.type === 'checkbox') values[f.n] = form.elements[f.n].checked;
          else if (f.type === 'file') values[f.n] = form.elements[f.n].files[0] || null;
          else values[f.n] = form.elements[f.n].value.trim();
          if (f.req && !values[f.n]) { form.querySelector('.form-error').textContent = t('required', { field: f.l }); return; }
        }
        try {
          const problem = await onSubmit(values);
          if (problem) { form.querySelector('.form-error').textContent = problem; return; }
          d.close(); A.commit();
        } catch { form.querySelector('.form-error').textContent = t('saveError'); }
      };
    });
  };

  /* ---------- adjuntos ---------- */
  A.attach = async file => { if (!file) return null; if (file.size > 40 * 1024 * 1024) throw Error('size'); const id = K.uid(); await g.KLStore.putFile(id, file); return { fileId: id, fileName: file.name.slice(0, 160), mime: file.type, size: file.size }; };
  A.openFile = async (id, name) => {
    const blob = await g.KLStore.getFile(id);
    if (!blob) return A.toast(t('fileMissing'), true);
    const url = URL.createObjectURL(blob), kind = blob.type.split('/')[0];
    const view = kind === 'image' ? `<img src="${url}" alt="">` : kind === 'video' ? `<video src="${url}" controls></video>` : kind === 'audio' ? `<audio src="${url}" controls></audio>` : blob.type === 'application/pdf' ? `<iframe src="${url}" title="${esc(name)}"></iframe>` : '';
    const d = A.modal(`<div class="dlg viewer"><h2>${esc(name)}</h2>${view}<div class="row end"><a class="btn quiet" href="${url}" download="${esc(name)}">${t('download')}</a><button type="button" class="btn" data-close>${t('close')}</button></div></div>`);
    d.addEventListener('close', () => URL.revokeObjectURL(url));
  };
  A.safeUrl = v => { try { const u = new URL(v); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } };
  A.openUrl = url => { const safe = A.safeUrl(url); if (!safe) return; if (g.learnHost) g.learnHost.openExternal(safe); else g.open(safe, '_blank', 'noopener,noreferrer'); };
  A.download = async (name, value) => {
    const text = typeof value === 'string' ? value : JSON.stringify(value, null, 2);
    if (g.learnHost) { if (await g.learnHost.saveFile(name, text)) A.toast(t('saved')); return; }
    const url = URL.createObjectURL(new Blob([text], { type: name.endsWith('.json') ? 'application/json' : 'text/markdown' })), link = document.createElement('a');
    link.href = url; link.download = name; link.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  A.copy = async text => { try { await navigator.clipboard.writeText(text); A.toast(t('copied')); } catch { A.modal(`<div class="dlg"><textarea rows="14" readonly>${esc(text)}</textarea><div class="row end"><button type="button" class="btn" data-close>${t('close')}</button></div></div>`, d => d.querySelector('textarea').select()); } };

  /* ---------- rutas ---------- */
  A.path = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
  A.go = path => { if (location.hash === '#/' + path) A.render(); else location.hash = '#/' + path; };
  const NAV = [['', 'home', 'navHome'], ['subjects', 'cap', 'navSubjects'], ['review', 'brain', 'navReview'], ['explora', 'compass', 'navExplore'], ['plan', 'cal', 'navPlan'], ['focus', 'clock', 'navFocus'], ['library', 'book', 'navLibrary'], ['stats', 'stats', 'navStats'], ['settings', 'gear', 'navSettings']];
  let shownPath = null;
  A.render = () => {
    const parts = A.path(), name = parts[0] || '';
    const view = A.views[name || 'home'] || A.views.home;
    document.documentElement.lang = A.lang;
    const main = document.querySelector('main'), key = parts.join('/'), same = key === shownPath, top = main.scrollTop;
    shownPath = key;
    main.className = same ? '' : 'enter';
    main.innerHTML = view(...parts.slice(1));
    main.scrollTop = same ? top : 0;
    const active = name === 's' || name === 't' ? 'subjects' : name === 'note' ? 'library' : name === 'run' || name === 'mock' ? 'review' : name;
    const due = K.dueCards(A.data).length;
    document.querySelector('.side nav').innerHTML = NAV.map(([path, ic, label]) => `<a class="nav-item" href="#/${path}" ${active === path ? 'aria-current="page"' : ''}>${icon(ic)}<span>${t(label)}</span>${path === 'review' && due ? `<b class="badge">${due > 99 ? '99+' : due}</b>` : ''}</a>`).join('');
    A.mounts[name || 'home']?.(main, ...parts.slice(1));
    g.KLMd.diagrams(main);
  };

  /* ---------- gráficos simples ---------- */
  A.ring = (value, label, big) => { const C = 2 * Math.PI * 42, v = Math.max(0, Math.min(1, value || 0)); return `<figure class="ring"><svg viewBox="0 0 100 100" role="img" aria-label="${esc(label)} ${A.pct(v)}"><circle class="bg" cx="50" cy="50" r="42"/><circle class="fg" cx="50" cy="50" r="42" stroke-dasharray="${(v * C).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="56" text-anchor="middle">${esc(big ?? A.pct(v))}</text></svg><figcaption>${esc(label)}</figcaption></figure>`; };
  A.columns = (items, label) => { const max = Math.max(1, ...items.map(x => x[1])), w = items.length * 40; return `<svg class="cols" viewBox="0 0 ${w} 120" role="img" aria-label="${esc(label)}">${items.map(([name, v, tip], i) => `<g><title>${esc(tip || name + ': ' + v)}</title><rect x="${i * 40 + 6}" y="${96 - v / max * 88}" width="28" height="${v ? Math.max(3, v / max * 88) : 0}" rx="6" style="--i:${i}"/><text x="${i * 40 + 20}" y="112" text-anchor="middle">${esc(name)}</text></g>`).join('')}</svg>`; };
  A.week = (subjectId, days = 7) => Array.from({ length: days }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - (days - 1 - i)); const key = K.dateKey(d), m = K.minutes(A.data, s => (!subjectId || s.subject === subjectId) && K.dateKey(new Date(s.at)) === key); return [d.toLocaleDateString(A.lang, { weekday: 'narrow' }), m, `${A.date(key)}: ${m} min`]; });

  /* ---------- Inicio ---------- */
  A.views.home = () => {
    const d = A.data, now = new Date(), today = K.dateKey(now);
    const hello = now.getHours() < 12 ? 'morning' : now.getHours() < 19 ? 'afternoon' : 'evening';
    const todayMin = K.minutes(d, s => K.dateKey(new Date(s.at)) === today), goal = d.settings.capacity;
    const week = A.week(), weekMin = week.reduce((a, x) => a + x[1], 0), prevMin = K.minutes(d, s => s.at < Date.now() - 7 * K.DAY && s.at >= Date.now() - 14 * K.DAY);
    const due = K.dueCards(d).length, queue = K.reviewQueue(d), acc = K.accuracy(d), next = K.nextTopic(d);
    const events = [...d.exams.filter(x => !x.done && x.date).map(x => ({ date: x.date, title: x.title, sub: A.subjectName(x.subject), kind: 'exam' })), ...d.tasks.filter(x => !x.done && x.date).map(x => ({ date: x.date, title: x.text, sub: A.subjectName(x.subject), kind: 'task' })), ...d.subjects.filter(s => s.goalDate && s.goalDate >= today).map(s => ({ date: s.goalDate, title: t('goalDate'), sub: s.name, kind: 'goal' }))].sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
    const days = date => Math.ceil((new Date(date.slice(0, 10) + 'T00:00') - new Date(today + 'T00:00')) / K.DAY);
    const last = [...d.topics].filter(x => x.last).sort((a, b) => b.last - a.last)[0];
    const resume = last || next;
    return `<header class="page-head"><div><h1>${t('hello.' + hello)}</h1><p class="mute">${now.toLocaleDateString(A.lang, { weekday: 'long', day: 'numeric', month: 'long' })}</p></div>${A.btn(icon('plus') + t('addSubject'), 'subject-new')}</header>
    ${!d.subjects.length ? `<section class="card welcome"><h2>${t('welcomeTitle')}</h2><p>${t('welcomeText')}</p><div class="row">${A.btn(t('addSubject'), 'subject-new')}${A.btn(t('fromTemplate'), 'template-pick', '', 'btn quiet')}${A.btn(t('importBackup'), 'import-pick', '', 'btn quiet')}</div></section>` : ''}
    <div class="grid kpis">
      <section class="card kpi">${A.ring(todayMin / goal, t('todayGoal'), `${todayMin}′`)}<small>${t('ofMinutes', { n: goal })}</small></section>
      <section class="card kpi"><span>${t('thisWeek')}</span><strong>${A.hours(weekMin)}</strong><small>${weekMin >= prevMin ? '+' : '−'}${A.hours(Math.abs(weekMin - prevMin))} ${t('vsPrev')}</small></section>
      <section class="card kpi"><span>${t('streak')}</span><strong>${K.streak(d)}</strong><small>${t('daysInRow')} · ${t('level')} ${Math.floor(d.points / 100) + 1}</small></section>
      <section class="card kpi"><span>${t('accuracy')}</span><strong>${acc === null ? '—' : A.pct(acc)}</strong><small>${t('inExercises')}</small></section>
    </div>
    <div class="grid two">
      <section class="card"><h2>${t('continue')}</h2>${resume ? `<a class="row-link" href="#/t/${esc(resume.id)}">${icon('book')}<span><b>${esc(resume.name)}</b><small>${esc(A.subjectName(resume.subject))}</small></span>${icon('right')}</a>` : A.empty(t('noTopicsYet'))}
        ${next && next.id !== resume?.id ? `<p class="sub-title">${t('recommended')}</p><a class="row-link" href="#/t/${esc(next.id)}">${icon('spark')}<span><b>${esc(next.name)}</b><small>${esc(A.subjectName(next.subject))}</small></span>${icon('right')}</a>` : ''}</section>
      <section class="card"><h2>${t('needsAttention')}</h2>${due || queue.length ? `<a class="row-link" href="#/review">${icon('again')}<span><b>${t('cardsDue', { n: due })}</b><small>${t('itemsQueue', { n: queue.length })}</small></span>${icon('right')}</a>` : A.empty(t('allClear'))}
        ${A.exploraDue?.() ? `<a class="row-link" href="#/explora">${icon('compass')}<span><b>${t('x.reviewExplore', { n: A.exploraDue() })}</b></span>${icon('right')}</a>` : ''}
        <ul class="list">${events.map(e => `<li class="${days(e.date) <= 3 ? 'hot' : ''}"><span><b>${esc(e.title)}</b><small>${esc(e.sub)} · ${A.date(e.date)}</small></span><em>${days(e.date) < 0 ? t('overdue') : days(e.date) === 0 ? t('today') : t('inDays', { n: days(e.date) })}</em></li>`).join('')}</ul></section>
      <section class="card"><h2>${t('minutesPerDay')}</h2>${A.columns(week, t('minutesPerDay'))}</section>
      <section class="card"><h2>${t('progressBySubject')}</h2>${d.subjects.length ? `<ul class="list">${d.subjects.map(s => `<li><a href="#/s/${esc(s.id)}">${esc(s.name)}</a>${A.bar(K.subjectProgress(d, s.id))}<em>${A.pct(K.subjectProgress(d, s.id))}</em></li>`).join('')}</ul>` : A.empty(t('noSubjects'))}</section>
    </div>`;
  };

  /* ---------- Materias ---------- */
  const typeOptions = () => K.TYPES.map(x => [x, A.pick(P.TYPE[x].name)]);
  A.subjectForm = (s = {}) => A.form(s.id ? t('editSubject') : t('addSubject'), [
    { n: 'name', l: t('subjectName'), v: s.name, req: true },
    { n: 'type', l: t('subjectType'), type: 'select', o: typeOptions(), v: s.type || 'general', hint: t('subjectTypeHint') },
    { n: 'program', l: t('program'), type: 'select', o: [['', '—'], ...A.data.programs.map(p => [p.id, p.name])], v: s.program },
    { n: 'institution', l: t('institution'), v: s.institution },
    { n: 'period', l: t('period'), v: s.period },
    { n: 'status', l: t('status'), type: 'select', o: [...new Set([...K.SUBJECT_STATUS, s.status || 'Cursando'])].map(x => [x, A.statusLabel(x)]), v: s.status || 'Cursando' },
    { n: 'custom', l: t('customStatus') },
    { n: 'grade', l: t('grade'), v: s.grade },
    { n: 'correlatives', l: t('correlatives'), v: s.correlatives },
    { n: 'goal', l: t('goal'), v: s.goal },
    { n: 'goalDate', l: t('goalDate'), type: 'date', v: s.goalDate },
    { n: 'scale', l: t('gradeScale'), type: 'number', v: s.scale || 10, min: 1, max: 100 },
    { n: 'pass', l: t('passMark'), type: 'number', v: s.pass ?? 6, min: 0, max: 100, step: '0.5' },
  ], v => {
    const { custom, ...rest } = v;
    const item = { ...rest, status: custom || v.status, scale: Number(v.scale) || 10, pass: Number(v.pass) || 6 };
    if (s.id) Object.assign(A.touch(s), item);
    else { const created = A.add('subjects', item); setTimeout(() => A.go('s/' + created.id)); }
  });

  A.views.subjects = () => {
    const d = A.data;
    const q = K.norm(A.ui.subjectQuery || ''), filter = A.ui.subjectFilter || '', sort = A.ui.subjectSort || 'name';
    const list = d.subjects.filter(s => (!q || K.norm(s.name + ' ' + (s.correlatives || '') + ' ' + (s.institution || '')).includes(q)) && (!filter || s.status === filter))
      .sort((a, b) => sort === 'progress' ? K.subjectProgress(d, b.id) - K.subjectProgress(d, a.id) : sort === 'date' ? String(a.goalDate || '9').localeCompare(String(b.goalDate || '9')) : String(a.name).localeCompare(String(b.name)));
    const card = s => `<a class="card subject" href="#/s/${esc(s.id)}"><span class="row between"><span class="pill">${esc(A.statusLabel(s.status || ''))}</span><small>${esc(A.pick(P.TYPE[s.type || 'general']?.name || P.TYPE.general.name))}</small></span><h3>${esc(s.name)}</h3><small>${esc([s.institution, s.period].filter(Boolean).join(' · '))}</small>${A.bar(K.subjectProgress(d, s.id))}<span class="row between"><small>${A.pct(K.subjectProgress(d, s.id))}</small><small>${A.hours(K.minutes(d, x => x.subject === s.id))}</small></span></a>`;
    const groups = [...d.programs.map(p => [p, list.filter(s => s.program === p.id)]), [null, list.filter(s => !K.byId(d.programs, s.program))]];
    return `<header class="page-head"><h1>${t('navSubjects')}</h1><div class="row">${A.btn(t('addProgram'), 'program-new', '', 'btn quiet')}${A.btn(t('fromTemplate'), 'template-pick', '', 'btn quiet')}${A.btn(icon('plus') + t('addSubject'), 'subject-new')}</div></header>
      <div class="toolbar"><input type="search" data-bind="subjectQuery" value="${esc(A.ui.subjectQuery || '')}" placeholder="${t('searchSubject')}" aria-label="${t('searchSubject')}">
      <select data-bind="subjectFilter" aria-label="${t('status')}"><option value="">${t('allStatuses')}</option>${[...new Set(d.subjects.map(s => s.status))].map(x => `<option value="${esc(x)}" ${x === filter ? 'selected' : ''}>${esc(A.statusLabel(x))}</option>`).join('')}</select>
      <select data-bind="subjectSort" aria-label="${t('sortBy')}">${[['name', 'sortName'], ['progress', 'sortProgress'], ['date', 'goalDate']].map(([v, k]) => `<option value="${v}" ${v === sort ? 'selected' : ''}>${t(k)}</option>`).join('')}</select></div>
      ${!d.subjects.length ? A.empty(t('noSubjects'), A.btn(t('addSubject'), 'subject-new')) : groups.filter(([p, l]) => p || l.length).map(([p, l]) => `${p ? `<div class="row between group"><h2>${esc(p.name)} <small>${esc(p.goal || '')}${p.goalDate ? ' · ' + A.date(p.goalDate) : ''}</small></h2>${A.btn(icon('dots'), 'program-edit', p.id, 'icon-btn', `aria-label="${t('edit')}"`)}</div>` : d.programs.length ? `<h2 class="group">${t('noProgram')}</h2>` : ''}<div class="grid cards">${l.map(card).join('') || A.empty(t('programEmpty'))}</div>`).join('')}`;
  };

  /* ---------- Materia (vista principal) ---------- */
  const STATE_ICON = { pending: 'dot', studying: 'half', practicing: 'half', review: 'again', mastered: 'check' };
  A.stateIcon = (progress, state) => `<span class="state ${state || (progress >= 1 ? 'mastered' : progress > 0 ? 'studying' : 'pending')}" title="${t('state.' + (state || (progress >= 1 ? 'mastered' : progress > 0 ? 'studying' : 'pending')))}">${icon(state ? STATE_ICON[state] : progress >= 1 ? 'check' : progress > 0 ? 'half' : 'dot')}</span>`;
  const TILES = [['notes', 'notes', 'tabNotes'], ['exercises', 'pen', 'tabExercises'], ['exams', 'exam', 'tabExams'], ['review', 'brain', 'tabReview'], ['stats', 'stats', 'tabStats'], ['material', 'folder', 'tabMaterial']];

  A.subjectHead = (s, title) => `<nav class="crumbs"><a href="#/subjects">${t('navSubjects')}</a><a href="#/s/${esc(s.id)}">${esc(s.name)}</a>${title ? `<span>${esc(title)}</span>` : ''}</nav>`;
  A.tabs = (s, current) => `<div class="tabs" role="navigation">${[['', 'book', 'tabSyllabus'], ...TILES, ['tool', 'spark', 'tool.' + P.TYPE[s.type || 'general'].tool]].map(([path, , label]) => `<a href="#/s/${esc(s.id)}${path ? '/' + path : ''}" ${current === path ? 'aria-current="page"' : ''}>${t(label)}</a>`).join('')}</div>`;

  A.views.s = (id, tab) => {
    const d = A.data, s = K.byId(d.subjects, id);
    if (!s) return A.empty(t('notFound'), `<a class="btn" href="#/subjects">${t('navSubjects')}</a>`);
    if (tab) return A.subjectHead(s, t(tab === 'tool' ? 'tool.' + P.TYPE[s.type || 'general'].tool : TILES.find(x => x[0] === tab)?.[2] || 'tabSyllabus')) + A.tabs(s, tab) + (A.subjectTabs[tab] ? A.subjectTabs[tab](s) : '');
    const progress = K.subjectProgress(d, id), units = K.unitsOf(d, id), acc = K.accuracy(d, id), type = P.TYPE[s.type || 'general'];
    const next = K.nextTopic(d, id), last = K.topicsOf(d, id).filter(x => x.last && x.state !== 'mastered').sort((a, b) => b.last - a.last)[0], resume = last || next;
    const open = A.ui.open ||= {};
    const topicRow = x => { const p = K.topicProgress(d, x), m = K.mastery(d, [x.id]), missing = K.missingPrereqs(d, x); return `<li class="topic" draggable="true" data-drag="topics" data-id="${esc(x.id)}">${A.stateIcon(p, x.state || 'pending')}<a href="#/t/${esc(x.id)}">${esc(x.name)}${missing.length ? `<small>${t('requires')} ${esc(missing.map(r => r.name).join(', '))}</small>` : ''}</a>${m === null ? '' : `<span class="pill" title="${t('mastery')}">${t('mastery')} ${A.pct(m)}</span>`}${A.bar(p)}<em>${A.pct(p)}</em><span class="moves">${A.btn(icon('up'), 'topic-up', x.id, 'icon-btn', `aria-label="${t('moveUp')}"`)}${A.btn(icon('down'), 'topic-down', x.id, 'icon-btn', `aria-label="${t('moveDown')}"`)}</span></li>`; };
    return `<section class="card subject-view">
      <header class="row between"><span class="row">${icon('cap', 'big')}<span><h1>${esc(s.name)}</h1><small>${esc([s.institution, s.period].filter(Boolean).join(' · ') || A.statusLabel(s.status || ''))}</small></span></span>${A.btn(icon('dots'), 'subject-menu', s.id, 'icon-btn', `aria-label="${t('options')}"`)}</header>
      <div class="metrics"><div><span>${t('progress')}</span><strong>${A.pct(progress)}</strong></div><div><span>${t('studied')}</span><strong>${A.hours(K.minutes(d, x => x.subject === id))}</strong></div><div><span>${t('performance')}</span><strong>${acc === null ? '—' : A.pct(acc)}</strong></div></div>
      ${A.bar(progress, t('progress') + ' ' + A.pct(progress))}
      <hr>
      <a class="row-link continue" href="${resume ? '#/t/' + esc(resume.id) : '#/s/' + esc(id)}" ${resume ? '' : 'data-a="unit-new" data-id="' + esc(id) + '"'}>${icon('book')}<span><b>${resume ? t('continueStudying') : t('addFirstUnit')}</b>${resume ? `<small>${esc(resume.name)}</small>` : ''}</span>${icon('right')}</a>
      <ul class="units">${units.length === 1 ? K.unitTopics(d, units[0].id).map(topicRow).join('') + `<li class="add">${A.btn(icon('plus') + t('addTopic'), 'topic-new', units[0].id, 'text-btn')}</li>` : units.map(u => { const p = K.unitProgress(d, u.id), topics = K.unitTopics(d, u.id), isOpen = open[u.id] ?? units.length === 1; return `<li class="unit" draggable="true" data-drag="units" data-id="${esc(u.id)}"><div class="unit-row">${A.stateIcon(p)}<button type="button" class="unit-name" data-a="unit-toggle" data-id="${esc(u.id)}" aria-expanded="${isOpen}">${esc(u.name || t('general'))}<small>${t('nTopics', { n: topics.length })}${u.hours ? ` · ${u.hours} h` : ''}</small></button>${A.bar(p)}<em>${A.pct(p)}</em>${A.btn(icon('dots'), 'unit-menu', u.id, 'icon-btn', `aria-label="${t('options')}"`)}</div>${isOpen ? `<ul>${topics.map(topicRow).join('')}<li class="add">${A.btn(icon('plus') + t('addTopic'), 'topic-new', u.id, 'text-btn')}</li></ul>` : ''}</li>`; }).join('')}</ul>
      <div class="row">${A.btn(icon('plus') + t('addUnit'), 'unit-new', id, 'text-btn')}${A.btn(t('importSyllabus'), 'outline-import', id, 'text-btn')}${A.btn(t('aiPlan'), 'ai-plan', id, 'text-btn')}</div>
      <hr>
      <div class="tiles">${TILES.map(([path, ic, label]) => `<a href="#/s/${esc(id)}/${path}">${icon(ic)}<span>${t(label)}</span></a>`).join('')}</div>
    </section>
    <section class="card"><h2>${t('howToStudy')}</h2><p class="mute">${esc(A.pick(type.name))}</p><ul class="methods">${type.methods.map(m => `<li><b>${esc(A.pick(P.METHOD[m][0]))}</b><small>${esc(A.pick(P.METHOD[m][1]))}</small></li>`).join('')}</ul><a class="btn quiet" href="#/s/${esc(id)}/tool">${t('tool.' + type.tool)}</a></section>`;
  };
  A.subjectTabs = {};

  /* ---------- Tema ---------- */
  A.views.t = id => {
    const d = A.data, x = K.byId(d.topics, id);
    if (!x) return A.empty(t('notFound'), `<a class="btn" href="#/subjects">${t('navSubjects')}</a>`);
    const s = K.byId(d.subjects, x.subject), lessons = d.lessons.filter(l => l.topic === id).sort((a, b) => (a.order || 0) - (b.order || 0));
    const m = K.mastery(d, [id]), p = K.topicProgress(d, x), missing = K.missingPrereqs(d, x);
    const notes = d.notes.filter(n => n.topic === id), exercises = d.exercises.filter(e => e.topic === id), cards = d.cards.filter(c => c.topic === id), files = d.materials.filter(f => f.topic === id);
    return `${s ? A.subjectHead(s, x.name) : ''}<header class="page-head"><h1>${esc(x.name)}</h1><div class="row">${A.btn(t('study25'), 'focus-topic', id)}${A.btn(t('edit'), 'topic-edit', id, 'btn quiet')}</div></header>
      ${missing.length ? `<p class="warn">${t('requires')} ${missing.map(r => `<a href="#/t/${esc(r.id)}">${esc(r.name)}</a>`).join(', ')}</p>` : ''}
      <section class="card"><div class="segmented" role="group" aria-label="${t('status')}">${K.STATES.map(st => `<button type="button" data-a="topic-state" data-id="${st}" aria-pressed="${(x.state || 'pending') === st}">${t('state.' + st)}</button>`).join('')}</div>
        <div class="metrics"><div><span>${t('progress')}</span><strong>${A.pct(p)}</strong></div><div><span>${t('mastery')}</span><strong>${m === null ? '—' : A.pct(m)}</strong></div><div><span>${t('studied')}</span><strong>${A.hours(K.minutes(d, q => q.topic === id))}</strong></div></div>${A.bar(p)}</section>
      <div class="grid two">
        <section class="card"><h2>${t('lessons')}</h2><ul class="list">${lessons.map(l => `<li><label class="check"><input type="checkbox" data-change="lesson" data-id="${esc(l.id)}" ${l.done ? 'checked' : ''}><span>${esc(l.name)}</span></label>${A.btn('×', 'remove', 'lessons:' + l.id, 'icon-btn', `aria-label="${t('delete')}"`)}</li>`).join('')}</ul>${A.btn(icon('plus') + t('addLesson'), 'lesson-new', id, 'text-btn')}</section>
        <section class="card"><h2>${t('tabNotes')}</h2><ul class="list">${notes.map(n => `<li><a href="#/note/${esc(n.id)}">${esc(n.title)}</a></li>`).join('')}</ul>${A.btn(icon('plus') + t('newNote'), 'note-new', x.subject + ':' + id, 'text-btn')}</section>
        <section class="card"><h2>${t('tabExercises')}</h2><p class="mute">${t('nExercises', { n: exercises.length })} · ${t('nCards', { n: cards.length })}</p><div class="row">${exercises.length ? A.btn(t('practice'), 'practice-topic', id) : ''}${cards.length ? A.btn(t('reviewCards'), 'cards-topic', id, 'btn quiet') : ''}${A.btn(t('addExercise'), 'exercise-new', x.subject + ':' + id, 'btn quiet')}${A.btn(t('addCard'), 'card-new', x.subject + ':' + id, 'btn quiet')}</div></section>
        <section class="card"><h2>${t('tabMaterial')}</h2><ul class="list">${files.map(A.materialRow).join('')}</ul>${A.btn(icon('plus') + t('addMaterial'), 'material-new', x.subject + ':' + id, 'text-btn')}</section>
      </div>`;
  };
})(self);
