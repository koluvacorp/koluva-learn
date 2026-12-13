/* Planificador, concentración, biblioteca, búsqueda, estadísticas, importación/IA y ajustes. */
(function (g) {
  'use strict';
  const A = g.A, K = g.KL, P = g.KLP, t = A.t, esc = A.esc, act = A.actions, icon = A.icon;
  const find = (list, id) => K.byId(A.data[list], id);

  /* ---------- planificador ---------- */
  act['task-new'] = date => A.form(t('addTask'), [
    { n: 'text', l: t('taskText'), req: true },
    { n: 'date', l: t('date'), type: 'date', v: date || '', hint: t('dateOptional') },
    { n: 'subject', l: t('subject'), type: 'select', o: A.subjectOptions() },
    { n: 'minutes', l: t('estimatedMinutes'), type: 'number', v: 30, min: 5, max: 600 },
    { n: 'difficulty', l: t('difficulty'), type: 'select', o: [['easy', t('easy')], ['medium', t('medium')], ['hard', t('hard')]], v: 'medium' },
  ], v => { A.add('tasks', { ...v, minutes: Number(v.minutes) || 30, done: false }); });
  A.changes.task = (id, el) => { const x = find('tasks', id); if (el.checked && !x.done) A.award(1); x.done = el.checked; A.touch(x); A.commit(); };
  A.changes.capacity = (id, el) => { A.data.settings.capacity = K.clamp(Number(el.value) || 120, 30, 720); A.data.settings.upd = Date.now(); A.commit(); };
  act['cal-shift'] = n => { const m = A.ui.month || new Date(); A.ui.month = new Date(m.getFullYear(), m.getMonth() + Number(n), 1); A.render(); };
  act['cal-day'] = key => { A.ui.day = A.ui.day === key ? '' : key; A.render(); };

  const taskRow = x => `<li class="${x.done ? 'resolved' : ''}"><label class="check grow"><input type="checkbox" data-change="task" data-id="${esc(x.id)}" ${x.done ? 'checked' : ''}><span>${esc(x.text)}<small>${esc([A.subjectName(x.subject), x.date ? A.date(x.date) : '', (x.minutes || 30) + ' min'].filter(Boolean).join(' · '))}</small></span></label>${A.btn('×', 'remove', 'tasks:' + x.id, 'icon-btn', `aria-label="${t('delete')}"`)}</li>`;

  A.views.plan = () => {
    const d = A.data, month = A.ui.month || new Date(), y = month.getFullYear(), m = month.getMonth(), today = K.dateKey(new Date());
    const first = (new Date(y, m, 1).getDay() + 6) % 7, length = new Date(y, m + 1, 0).getDate();
    const marks = new Map();
    const mark = (date, kind) => { if (!date) return; const k = date.slice(0, 10); (marks.get(k) || marks.set(k, new Set()).get(k)).add(kind); };
    d.exams.filter(x => !x.done).forEach(x => mark(x.date, 'exam')); d.tasks.filter(x => !x.done).forEach(x => mark(x.date, 'task')); d.subjects.forEach(s => mark(s.goalDate, 'goal'));
    d.sessions.forEach(s => mark(K.dateKey(new Date(s.at)), 'studied'));
    const cells = Array.from({ length: first }, () => '<span></span>').concat(Array.from({ length }, (_, i) => { const key = K.dateKey(new Date(y, m, i + 1)); return `<button type="button" data-a="cal-day" data-id="${key}" class="${key === today ? 'today' : ''} ${A.ui.day === key ? 'sel' : ''}" aria-label="${A.date(key)} ${[...(marks.get(key) || [])].map(k => t('mark.' + k)).join(', ')}">${i + 1}<i>${[...(marks.get(key) || [])].map(k => `<b class="${k}"></b>`).join('')}</i></button>`; }));
    const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2024, 0, 1 + i).toLocaleDateString(A.lang, { weekday: 'narrow' }));
    const day = A.ui.day, todayLoad = d.tasks.filter(x => x.date === today && !x.done).reduce((a, x) => a + (Number(x.minutes) || 30), 0);
    const tasks = d.tasks.filter(x => !day || x.date === day).sort((a, b) => Number(a.done) - Number(b.done) || String(a.date || '9').localeCompare(String(b.date || '9')) || (b.difficulty === 'hard') - (a.difficulty === 'hard'));
    const exams = d.exams.filter(x => !day || x.date?.slice(0, 10) === day).sort((a, b) => Number(a.done) - Number(b.done) || String(a.date).localeCompare(String(b.date)));
    const pending = d.subjects.map(s => { const topics = K.topicsOf(d, s.id).filter(x => x.state !== 'mastered'); const mins = K.unitsOf(d, s.id).reduce((a, u) => { const list = K.unitTopics(d, u.id), rest = 1 - K.unitProgress(d, u.id); return a + (u.hours ? u.hours * 60 * (list.length ? rest : 1) : list.reduce((b, x) => b + (x.minutes || 60) * (1 - K.topicProgress(d, x)), 0)); }, 0); const left = s.goalDate ? Math.max(0, Math.ceil((new Date(s.goalDate + 'T00:00') - new Date()) / K.DAY)) : null; return { s, topics: topics.length, mins, left }; }).filter(x => x.mins > 0);
    return `<header class="page-head"><h1>${t('navPlan')}</h1><div class="row">${A.btn(icon('plus') + t('addTask'), 'task-new', day || '')}${A.btn(t('addExam'), 'exam-new', '', 'btn quiet')}</div></header>
      <div class="grid two"><section class="card"><header class="row between">${A.btn('‹', 'cal-shift', -1, 'icon-btn', `aria-label="${t('prevMonth')}"`)}<h2>${month.toLocaleDateString(A.lang, { month: 'long', year: 'numeric' })}</h2>${A.btn('›', 'cal-shift', 1, 'icon-btn', `aria-label="${t('nextMonth')}"`)}</header><div class="cal">${weekdays.map(w => `<em>${w}</em>`).join('')}${cells.join('')}</div>
        <label class="field"><span>${t('dailyMinutes')}</span><input type="number" min="30" max="720" step="15" value="${d.settings.capacity}" data-change="capacity"></label>${A.bar(todayLoad / d.settings.capacity)}<small class="${todayLoad > d.settings.capacity ? 'warn' : 'mute'}">${t('loadToday', { a: todayLoad, b: d.settings.capacity })}</small></section>
      <section class="card"><h2>${t('tasks')}${day ? ' · ' + A.date(day) : ''}</h2><ul class="list">${tasks.slice(0, 100).map(taskRow).join('') || `<li>${t('noTasks')}</li>`}</ul><h2>${t('tabExams')}</h2><ul class="list">${exams.map(A.examRow).join('') || `<li>${t('noExams')}</li>`}</ul></section>
      <section class="card"><h2>${t('hoursNeeded')}</h2><ul class="list">${pending.map(x => `<li><span class="grow"><a href="#/s/${esc(x.s.id)}">${esc(x.s.name)}</a><small>${t('nTopics', { n: x.topics })}${x.left ? ' · ' + t('perDay', { n: Math.ceil(x.mins / x.left) }) : ''}</small></span><em>${A.hours(x.mins)}</em></li>`).join('') || `<li>${t('allClear')}</li>`}</ul><p class="mute">${t('flexiblePlan')}</p></section></div>`;
  };

  /* ---------- concentración (Pomodoro) ---------- */
  const F = { seconds: 25 * 60, left: 25 * 60, minutes: 25, deadline: 0, timer: null, rest: false, blocks: 0, subject: '', topic: '', noise: null, audio: null };
  const clockText = () => `${String(Math.floor(F.left / 60)).padStart(2, '0')}:${String(F.left % 60).padStart(2, '0')}`;
  const paint = () => { const out = document.querySelector('[data-timer]'); if (out) out.textContent = clockText(); const ring = document.querySelector('.focus-ring .fg'); if (ring) ring.style.strokeDasharray = `${(1 - F.left / F.seconds) * 264} 264`; document.title = F.timer ? `${clockText()} · Koluva Learn` : 'Koluva Learn'; };
  function logSession(seconds) { const minutes = Math.floor(seconds / 60); if (minutes < 1) return; A.add('sessions', { subject: F.subject, topic: F.topic, minutes, at: Date.now() }); const x = find('topics', F.topic); if (x) { x.last = Date.now(); if ((x.state || 'pending') === 'pending') x.state = 'studying'; A.touch(x); } A.award(minutes); A.save(); }
  const stop = () => { clearInterval(F.timer); F.timer = null; };
  function tick() {
    F.left = Math.max(0, Math.round((F.deadline - Date.now()) / 1000)); paint();
    if (F.left) return;
    stop();
    if (!F.rest) { logSession(F.seconds); F.blocks++; F.rest = true; F.seconds = F.left = (F.blocks % 4 === 0 ? 15 : 5) * 60; notify(t('blockDone'), t('takeBreak')); }
    else { F.rest = false; F.seconds = F.left = F.minutes * 60; notify(t('breakDone'), t('backToWork')); }
    A.render();
  }
  function notify(title, body) { A.toast(title + '. ' + body); if (A.data.settings.notify && g.Notification?.permission === 'granted') try { new Notification(title, { body }); } catch { /* Android: sin constructor */ } }
  act['focus-toggle'] = () => { if (F.timer) { stop(); } else { F.deadline = Date.now() + F.left * 1000; F.timer = setInterval(tick, 250); if (A.data.settings.notify && g.Notification?.permission === 'default') Notification.requestPermission(); } A.render(); };
  act['focus-save'] = () => { if (!F.rest) logSession(F.seconds - F.left); act['focus-reset'](); };
  act['focus-reset'] = () => { stop(); F.rest = false; F.seconds = F.left = F.minutes * 60; A.render(); };
  act['focus-mode'] = () => { document.body.classList.toggle('focus-mode'); A.render(); };
  act['focus-topic'] = id => { const x = find('topics', id); F.subject = x.subject; F.topic = id; if (!F.timer) act['focus-toggle'](); A.go('focus'); };
  act.interrupt = () => { A.add('interruptions', { at: Date.now() }); A.save(); A.toast(t('interruptionLogged')); };
  act.noise = () => {
    if (F.noise) { F.noise.stop(); F.audio.close(); F.noise = F.audio = null; return A.render(); }
    F.audio = new AudioContext();
    const buffer = F.audio.createBuffer(1, F.audio.sampleRate * 2, F.audio.sampleRate), channel = buffer.getChannelData(0);
    for (let i = 0; i < channel.length; i++) channel[i] = (Math.random() * 2 - 1) * .06;
    F.noise = F.audio.createBufferSource(); const gain = F.audio.createGain(); gain.gain.value = .08; F.noise.buffer = buffer; F.noise.loop = true; F.noise.connect(gain).connect(F.audio.destination); F.noise.start(); A.render();
  };
  A.changes['focus-minutes'] = (id, el) => { F.minutes = K.clamp(Number(el.value) || 25, 1, 180); if (!F.timer && !F.rest) F.seconds = F.left = F.minutes * 60; A.render(); };
  A.changes['focus-subject'] = (id, el) => { F.subject = el.value; F.topic = ''; A.render(); };
  A.changes['focus-topic'] = (id, el) => { F.topic = el.value; };
  A.views.focus = () => {
    const today = K.dateKey(new Date()), interruptions = A.data.interruptions.filter(x => K.dateKey(new Date(x.at)) === today).length;
    return `<header class="page-head"><h1>${t('navFocus')}</h1>${A.btn(t(document.body.classList.contains('focus-mode') ? 'exitFocus' : 'distractionFree'), 'focus-mode', '', 'btn quiet')}</header>
      <section class="card center focus"><p>${t(F.rest ? 'breakLabel' : 'focusBlock')}</p><div class="focus-ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle class="bg" cx="50" cy="50" r="42"/><circle class="fg" cx="50" cy="50" r="42" stroke-dasharray="${(1 - F.left / F.seconds) * 264} 264" transform="rotate(-90 50 50)"/></svg><strong data-timer role="timer">${clockText()}</strong></div>
      <div class="row center">${A.btn(t(F.timer ? 'pause' : F.left < F.seconds ? 'resume' : 'start'), 'focus-toggle')}${A.btn(t('reset'), 'focus-reset', '', 'btn quiet')}${!F.rest && F.seconds - F.left >= 60 ? A.btn(t('saveSession'), 'focus-save', '', 'btn quiet') : ''}</div>
      <div class="row center"><label class="field"><span>${t('minutesLabel')}</span><input type="number" min="1" max="180" value="${F.minutes}" data-change="focus-minutes"></label>
        <label class="field"><span>${t('subject')}</span><select data-change="focus-subject">${A.subjectOptions().map(([v, l]) => `<option value="${esc(v)}" ${v === F.subject ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>
        ${F.subject ? `<label class="field"><span>${t('topic')}</span><select data-change="focus-topic">${A.topicOptions(F.subject).map(([v, l]) => `<option value="${esc(v)}" ${v === F.topic ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></label>` : ''}</div>
      <div class="row center">${A.btn(t(F.noise ? 'soundOff' : 'soundOn'), 'noise', '', 'text-btn')}${A.btn(t('logInterruption'), 'interrupt', '', 'text-btn')}<small class="mute">${t('interruptionsToday', { n: interruptions })}</small></div></section>
      <section class="card"><h2>${t('sessionHistory')}</h2><ul class="list">${[...A.data.sessions].sort((a, b) => b.at - a.at).slice(0, 15).map(s => `<li><span class="grow">${esc(A.subjectName(s.subject) || t('noSubject'))}<small>${esc(find('topics', s.topic)?.name || '')} ${new Date(s.at).toLocaleString(A.lang, { dateStyle: 'medium', timeStyle: 'short' })}</small></span><em>${s.minutes} min</em>${A.btn('×', 'remove', 'sessions:' + s.id, 'icon-btn', `aria-label="${t('delete')}"`)}</li>`).join('') || `<li>${t('noSessions')}</li>`}</ul></section>`;
  };

  /* ---------- estadísticas ---------- */
  function heat() {
    const cells = [], now = new Date(), offset = (now.getDay() + 6) % 7, minutes = new Map();
    for (const s of A.data.sessions) { const k = K.dateKey(new Date(s.at)); minutes.set(k, (minutes.get(k) || 0) + s.minutes); }
    for (let w = 15; w >= 0; w--) for (let d = 0; d < 7; d++) { const n = w * 7 + offset - d; if (n < 0) continue; const key = K.dateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n)), m = minutes.get(key) || 0, on = m || A.data.activity.includes(key); cells.push(`<rect x="${(15 - w) * 14}" y="${d * 14}" width="11" height="11" rx="3" class="l${!on ? 0 : m >= 90 ? 4 : m >= 45 ? 3 : m >= 15 ? 2 : 1}"><title>${A.date(key)}: ${m} min</title></rect>`); }
    return `<svg class="heat" viewBox="0 0 224 98" role="img" aria-label="${t('consistency')}">${cells.join('')}</svg>`;
  }
  function statsBlock(subject) {
    const d = A.data, acc = K.accuracy(d, subject), minutes = K.minutes(d, s => !subject || s.subject === subject);
    const topics = d.topics.filter(x => !subject || x.subject === subject), mastery = topics.map(x => ({ x, m: K.mastery(d, [x.id]) })).filter(x => x.m !== null).sort((a, b) => a.m - b.m);
    const exIds = new Set(d.exercises.filter(e => !subject || e.subject === subject).map(e => e.id)), tries = d.attempts.filter(a => exIds.has(a.exercise) && (a.ok === true || a.ok === false));
    const weeks = Array.from({ length: 8 }, (_, i) => { const end = Date.now() - (7 - i) * 7 * K.DAY, list = tries.filter(a => a.at > end - 7 * K.DAY && a.at <= end); return [String(i + 1), list.length ? Math.round(list.filter(a => a.ok).length / list.length * 100) : 0, `${list.length} · ${list.length ? Math.round(list.filter(a => a.ok).length / list.length * 100) : 0}%`]; });
    const by = d.subjects.map(s => [s, K.minutes(d, x => x.subject === s.id)]).filter(x => x[1]).sort((a, b) => b[1] - a[1]), max = by[0]?.[1] || 1;
    const topicRow = ({ x, m }) => `<li><a class="grow" href="#/t/${esc(x.id)}">${esc(x.name)}</a>${A.bar(m)}<em>${A.pct(m)}</em></li>`;
    const states = K.STATES.map(s => [s, topics.filter(x => (x.state || 'pending') === s).length]);
    return `<div class="grid kpis"><section class="card kpi"><span>${t('hoursStudied')}</span><strong>${A.hours(minutes)}</strong></section><section class="card kpi"><span>${t('accuracy')}</span><strong>${acc === null ? '—' : A.pct(acc)}</strong><small>${t('nAttempts', { n: tries.length })}</small></section><section class="card kpi"><span>${t('pendingReview')}</span><strong>${K.reviewQueue(d, Date.now(), subject).length}</strong></section><section class="card kpi">${A.ring(subject ? K.subjectProgress(d, subject) : (d.subjects.length ? d.subjects.reduce((a, s) => a + K.subjectProgress(d, s.id), 0) / d.subjects.length : 0), t('goalProgress'))}</section></div>
      <div class="grid two"><section class="card"><h2>${t('minutesPerDay')}</h2>${A.columns(A.week(subject, 14), t('minutesPerDay'))}</section>
      <section class="card"><h2>${t('performanceTrend')}</h2><p class="mute">${t('last8weeks')}</p>${A.columns(weeks, t('performanceTrend'))}</section>
      <section class="card"><h2>${t('topicStates')}</h2><ul class="list">${states.map(([s, n]) => `<li><span class="grow">${t('state.' + s)}</span>${A.bar(topics.length ? n / topics.length : 0)}<em>${n}</em></li>`).join('')}</ul></section>
      <section class="card"><h2>${t('weakTopics')}</h2><ul class="list">${mastery.filter(x => x.m < .7).slice(0, 6).map(topicRow).join('') || `<li>${t('noData')}</li>`}</ul><h2>${t('strongTopics')}</h2><ul class="list">${mastery.filter(x => x.m >= .7).reverse().slice(0, 4).map(topicRow).join('') || `<li>${t('noData')}</li>`}</ul></section>
      ${subject ? '' : `<section class="card"><h2>${t('timeBySubject')}</h2><ul class="list">${by.map(([s, m]) => `<li><a class="grow" href="#/s/${esc(s.id)}">${esc(s.name)}</a>${A.bar(m / max)}<em>${A.hours(m)}</em></li>`).join('') || `<li>${t('noSessions')}</li>`}</ul></section><section class="card"><h2>${t('consistency')}</h2>${heat()}<p class="mute">${t('points_', { n: d.points })} · ${t('level')} ${Math.floor(d.points / 100) + 1} · ${t('streak')} ${K.streak(d)}</p></section>`}</div>`;
  }
  A.views.stats = () => `<header class="page-head"><h1>${t('navStats')}</h1></header>${statsBlock()}`;
  A.subjectTabs.stats = s => statsBlock(s.id);

  /* ---------- biblioteca, mapa, plantillas y búsqueda ---------- */
  act['concept-new'] = parent => A.form(t('addConcept'), [{ n: 'name', l: t('concept'), req: true }, { n: 'description', l: t('description') }, { n: 'parent', l: t('parentConcept'), type: 'select', o: [['', '—'], ...A.data.concepts.map(c => [c.id, c.name])], v: parent }], v => { A.add('concepts', v); A.award(1); });
  const tree = (parent, depth) => depth > 12 ? '' : A.data.concepts.filter(c => (c.parent || '') === parent).map(c => `<li><div class="row"><span class="grow"><b>${esc(c.name)}</b><small>${esc(c.description || '')}</small></span>${A.btn(icon('plus'), 'concept-new', c.id, 'icon-btn', `aria-label="${t('addConcept')}"`)}${A.btn('×', 'remove', 'concepts:' + c.id, 'icon-btn', `aria-label="${t('delete')}"`)}</div><ul>${tree(c.id, depth + 1)}</ul></li>`).join('');

  function search(query) {
    const q = K.norm(query); if (!q) return '';
    const d = A.data, hits = [];
    const add = (text, extra, href, kind) => { if (hits.length < 40 && K.norm(text + ' ' + (extra || '')).includes(q)) hits.push([href, text, kind]); };
    d.subjects.forEach(x => add(x.name, x.correlatives, 's/' + x.id, 'navSubjects'));
    d.topics.forEach(x => add(x.name, '', 't/' + x.id, 'topic'));
    d.notes.forEach(x => add(x.title, x.body, 'note/' + x.id, 'tabNotes'));
    d.exercises.forEach(x => add(x.prompt.slice(0, 120), x.solution, 's/' + x.subject + '/exercises', 'tabExercises'));
    d.cards.forEach(x => add(x.front.slice(0, 120), x.back, x.subject ? 's/' + x.subject + '/review' : 'review', 'cards'));
    d.materials.forEach(x => add(x.title, x.url, x.subject ? 's/' + x.subject + '/material' : 'library', 'tabMaterial'));
    d.tasks.forEach(x => add(x.text, '', 'plan', 'tasks'));
    d.exams.forEach(x => add(x.title, A.subjectName(x.subject), 'plan', 'tabExams'));
    d.concepts.forEach(x => add(x.name, x.description, 'library', 'conceptMap'));
    d.formulas.forEach(x => add(x.title, x.body, 's/' + x.subject + '/tool', 'tool.formulas'));
    d.events.forEach(x => add(x.title, x.detail, 's/' + x.subject + '/tool', 'tool.timeline'));
    return hits.length ? `<ul class="list">${hits.map(([href, text, kind]) => `<li><a class="grow" href="#/${esc(href)}">${esc(text)}</a><small class="pill">${t(kind)}</small></li>`).join('')}</ul>` : A.empty(t('noResults'));
  }
  A.views.library = () => {
    const d = A.data, loose = d.materials.filter(m => !m.subject);
    return `<header class="page-head"><h1>${t('navLibrary')}</h1><div class="row">${A.btn(icon('plus') + t('newNote'), 'note-new', '')}${A.btn(t('addConcept'), 'concept-new', '', 'btn quiet')}${A.btn(t('addMaterial'), 'material-new', '', 'btn quiet')}</div></header>
      <input type="search" class="search" data-search value="${esc(A.ui.query || '')}" placeholder="${t('searchAll')}" aria-label="${t('searchAll')}"><div data-results aria-live="polite">${search(A.ui.query || '')}</div>
      ${A.noteList([...d.notes].sort((a, b) => (b.upd || 0) - (a.upd || 0)))}
      <div class="grid two"><section class="card"><h2>${t('conceptMap')}</h2><ul class="tree">${tree('', 0) || `<li>${t('nothingYet')}</li>`}</ul></section>
      <section class="card"><h2>${t('templates')}</h2>${A.btn(t('fromTemplate'), 'template-pick', '', 'text-btn')}<ul class="list">${d.templates.map(x => `<li><span class="grow">${esc(x.name)}</span>${A.btn(t('use'), 'template-use', x.id, 'text-btn')}${A.btn('×', 'remove', 'templates:' + x.id, 'icon-btn', `aria-label="${t('delete')}"`)}</li>`).join('') || `<li>${t('noTemplates')}</li>`}</ul>
      ${loose.length ? `<h2>${t('tabMaterial')}</h2><ul class="list">${loose.map(A.materialRow).join('')}</ul>` : ''}</section></div>`;
  };
  A.mounts.library = root => root.querySelector('[data-search]').addEventListener('input', e => { A.ui.query = e.target.value; root.querySelector('[data-results]').innerHTML = search(e.target.value); });

  /* ---------- plantillas, temarios e IA ---------- */
  const fromTemplate = (name, type, plan) => { const s = A.add('subjects', { name, type, status: 'Cursando', scale: 10, pass: 6 }); K.importPlan(A.data, plan, s.id); A.save(); A.go('s/' + s.id); };
  act['template-use'] = id => { const x = find('templates', id); fromTemplate(x.name, x.type, x.plan); };
  act['template-pick'] = () => A.form(t('fromTemplate'), [{ n: 'i', l: t('templates'), type: 'select', o: P.BUILTIN.map((x, i) => [i, `${x.name} · ${A.pick(P.TYPE[x.type].name)}`]) }], v => { const x = P.BUILTIN[v.i]; setTimeout(() => fromTemplate(x.name, x.type, { units: [{ name: t('unit') + ' 1', topics: x.outline }] })); });

  const report = r => t('imported', { u: r.units, t: r.topics, e: r.exercises, c: r.cards, n: r.notes });
  const importText = (subject, text) => {
    const json = K.parseJson(text);
    if (json?.type === 'koluva-learn-review') return { message: t('reviewApplied', { n: K.importReview(A.data, { ...json, subjectId: subject }) }) };
    const plan = json ? (Array.isArray(json.units) || json.exercises || json.cards || json.notes ? json : null) : { units: K.parseOutline(text) };
    if (!plan) return null;
    const r = K.importPlan(A.data, plan, subject);
    return Object.values(r).some(Boolean) ? { message: report(r) } : null;
  };
  const importDialog = (subject, title, extra) => {
    A.modal(`<form class="dlg"><h2>${esc(title)}</h2><p class="mute">${t('importHelp')}</p>${extra || ''}<textarea name="text" rows="12" aria-label="${esc(title)}" placeholder="# ${t('unit')} 1&#10;- ${t('topic')}&#10;  - ${t('lesson')}"></textarea><label class="field"><span>${t('orFile')}</span><input type="file" accept=".json,.md,.txt"></label><p class="form-error" role="alert"></p><div class="row end"><button type="button" class="btn quiet" data-close>${t('cancel')}</button><button class="btn">${t('import')}</button></div></form>`, d => {
      d.querySelector('input[type=file]').onchange = async e => { const f = e.target.files[0]; if (f && f.size < 3e6) d.querySelector('textarea').value = await f.text(); };
      d.querySelector('[data-prompt]')?.addEventListener('click', () => { const s = find('subjects', subject); A.copy(K.aiPlanPrompt(s.name, s.type)); });
      d.querySelector('[data-context]')?.addEventListener('click', () => A.copy(K.aiContext(A.data, subject)));
      d.querySelector('form').onsubmit = e => {
        e.preventDefault();
        const result = importText(subject, e.target.elements.text.value);
        if (!result) { d.querySelector('.form-error').textContent = t('badFile'); return; }
        d.close(); A.commit(); A.toast(result.message);
      };
    });
  };
  act['outline-import'] = id => importDialog(id, t('importSyllabus'));
  act['ai-plan'] = id => importDialog(id, t('aiTitle'), `<ol class="steps"><li><button type="button" class="text-btn" data-prompt>${t('copyPrompt')}</button></li><li>${t('aiStep2')}</li><li>${t('aiStep3')}</li></ol><button type="button" class="btn quiet" data-context>${t('aiContext')}</button>`);
  act['ai-context'] = id => A.copy(K.aiContext(A.data, id));

  /* ---------- respaldos ---------- */
  act['export-backup'] = async () => {
    const ids = A.data.materials.map(m => m.fileId).concat(A.data.attempts.map(a => a.photo)).filter(Boolean);
    A.download('koluva-learn-respaldo.json', { ...A.data, files: await g.KLStore.allFiles(ids) });
  };
  act['import-pick'] = () => { const input = document.createElement('input'); input.type = 'file'; input.accept = '.json'; input.onchange = () => restore(input.files[0]); input.click(); };
  async function restore(file) {
    try {
      if (!file || file.size > 200e6) throw Error();
      const value = JSON.parse(await file.text());
      let incoming;
      if (value?.version === 1 && ['subjects', 'cards', 'tasks', 'notes'].every(k => Array.isArray(value[k]))) incoming = K.migrateV1(value);
      else if (value?.version === 2 && Array.isArray(value.subjects)) incoming = K.normalize(value);
      else throw Error();
      const empty = !A.data.subjects.length && !A.data.cards.length && !A.data.notes.length;
      if (!empty && !await A.confirm(t('restoreConfirm'), t('mergeData'))) return;
      await g.KLStore.restoreFiles(value.files);
      A.data = empty ? incoming : K.merge(A.data, incoming);
      A.commit(); A.toast(t('restored'));
    } catch { A.toast(t('badFile'), true); }
  }
  A.imports = {
    deck: async (file, subject) => {
      try {
        const v = JSON.parse(await file.text());
        if (v.type !== 'koluva-learn-deck' || v.version !== 1 || !Array.isArray(v.cards) || v.cards.length > 500 || !v.cards.every(c => c && typeof c.front === 'string' && typeof c.back === 'string')) throw Error();
        for (const c of v.cards) A.add('cards', { subject: subject || '', front: c.front, back: c.back, explanation: c.explanation || '', format: c.format || 'text', mediaUrl: c.mediaUrl || '', due: Date.now() });
        A.commit(); A.toast(t('restored'));
      } catch { A.toast(t('badFile'), true); }
    },
  };

  /* ---------- ajustes y cuenta ---------- */
  A.changes.setting = (key, el) => { A.data.settings[key] = el.type === 'checkbox' ? el.checked : el.value; A.data.settings.upd = Date.now(); A.applyPrefs(); A.commit(); };
  A.changes.lang = (id, el) => { A.lang = el.value; try { localStorage.setItem('koluva_lang', el.value); } catch { /* privado */ } A.render(); };
  /* modo rendimiento: por dispositivo, no se sincroniza */
  A.perf = () => { try { return localStorage.getItem('learn.perf') === '1'; } catch { return false; } };
  A.changes.perf = (id, el) => { try { localStorage.setItem('learn.perf', el.checked ? '1' : '0'); } catch (e) { el.checked = !el.checked; return A.toast(t('actionError') + ' ' + e.message, true); } A.applyPrefs(); };
  const showError = e => A.toast(t('actionError') + ' ' + String((e && e.message) || e).slice(0, 160), true);
  g.addEventListener('error', e => { if (e.error) showError(e.error); });
  g.addEventListener('unhandledrejection', e => showError(e.reason));
  A.applyPrefs = () => {
    const s = A.data.settings, root = document.documentElement;
    const dark = s.theme === 'dark' || (s.theme === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    const perf = A.perf(); root.toggleAttribute('data-perf', perf);
    root.dataset.motion = perf || s.motion === 'off' || (s.motion === 'system' && matchMedia('(prefers-reduced-motion: reduce)').matches) ? 'off' : 'on';
    try { localStorage.setItem('koluva_learn_prefs', JSON.stringify({ theme: s.theme, motion: s.motion, opening: s.opening })); } catch { /* privado */ }
    g.learnHost?.theme(dark);
  };

  let authMode = 'login';
  act['auth-mode'] = mode => { authMode = mode; A.render(); };
  act['auth-google'] = () => A.sync.google();
  act['sign-out'] = () => A.sync.signOut();
  act['sync-now'] = () => A.sync.now();
  act['account-export'] = () => A.sync.exportAccount();
  act.legal = page => A.openUrl('https://koluva.com/legal/' + page);
  act.site = path => A.openUrl('https://koluva.com/' + path);
  act.eye = () => { const inputs = document.querySelectorAll('[data-password]'); inputs.forEach(i => { i.type = i.type === 'password' ? 'text' : 'password'; }); };
  const GOOGLE = '<svg viewBox="0 0 48 48" class="g" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.500c0-1.400-.1-2.800-.4-4.100H24v7.800h11a9.400 9.400 0 0 1-4.200 6.200v5.100h6.800c4-3.700 6-9.100 6-15z"/><path fill="#34A853" d="M24 44c5.500 0 10.100-1.800 13.600-4.800l-6.800-5.100c-1.900 1.300-4.200 2-6.800 2-5.300 0-9.700-3.500-11.300-8.300H5.700v5.300A20.500 20.500 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.700 27.800a12.300 12.300 0 0 1 0-7.600v-5.300h-7a20.500 20.500 0 0 0 0 18.200z"/><path fill="#EA4335" d="M24 12c3 0 5.600 1 7.700 3l5.8-5.8A20.500 20.500 0 0 0 5.700 14.900l7 5.300C14.300 15.400 18.700 12 24 12z"/></svg>';

  function accountCard() {
    const S = A.sync;
    if (S.signedIn()) return `<section class="card"><h2>${t('account')}</h2><p>${esc(S.email || t('signedInOk'))}</p><p class="mute" data-sync>${t('sync.' + S.status)}</p><p class="mute">${t('filesLocal')}</p><div class="row">${A.btn(t('syncNow'), 'sync-now')}${A.btn(t('signOut'), 'sign-out', '', 'btn quiet')}${A.btn(t('downloadMyData'), 'account-export', '', 'text-btn')}${A.btn(t('manageAccount'), 'site', 'cuenta', 'text-btn')}</div></section>`;
    const signup = authMode === 'signup';
    return `<section class="card"><h2>${t('account')}</h2><p class="mute">${t('accountWhy')}</p><button type="button" class="btn quiet google" data-a="auth-google">${GOOGLE}${t('google')}</button>
      <form data-form="auth" class="stack"><label class="field"><span>${t('email')}</span><input type="email" name="email" autocomplete="email" required></label>
      <label class="field"><span>${t('password')}</span><span class="row nowrap"><input type="password" name="password" data-password autocomplete="${signup ? 'new-password' : 'current-password'}" minlength="${signup ? 8 : 1}" maxlength="128" required>${A.btn(t('show'), 'eye', '', 'text-btn')}</span></label>
      ${signup ? `<label class="field"><span>${t('password2')}</span><input type="password" name="password2" data-password autocomplete="new-password" required></label><label class="check"><input type="checkbox" name="accepted"><span>${t('consentText')} ${A.btn(t('terms'), 'legal', 'terminos', 'text-btn')} · ${A.btn(t('privacy'), 'legal', 'privacidad', 'text-btn')}</span></label>` : ''}
      <p class="form-error" role="alert"></p><button class="btn">${t(signup ? 'signUp' : 'signIn')}</button></form>
      <div class="row">${A.btn(t(signup ? 'haveAccount' : 'noAccount'), 'auth-mode', signup ? 'login' : 'signup', 'text-btn')}${signup ? '' : A.btn(t('forgot'), 'forgot', '', 'text-btn')}</div></section>`;
  }
  act.forgot = () => A.form(t('forgot'), [{ n: 'email', l: t('email'), type: 'email', req: true }], async v => { const error = await A.sync.recover(v.email); if (error) return error; A.toast(t('recoverSent')); }, t('send'));
  A.submits.auth = async form => {
    const f = new FormData(form), email = String(f.get('email')).trim(), password = String(f.get('password')), out = form.querySelector('.form-error'), button = form.querySelector('button:not([type])');
    if (authMode === 'signup') {
      if (password.length < 8) { out.textContent = t('passwordShort'); return; }
      if (password !== f.get('password2')) { out.textContent = t('passwordMismatch'); return; }
      if (!f.get('accepted')) { out.textContent = t('mustAccept'); return; }
    }
    button.disabled = true;
    const error = await A.sync.password(authMode, email, password, authMode === 'signup' ? true : undefined);
    button.disabled = false;
    if (error) { out.textContent = error; if (error === t('checkMail') && !out.nextElementSibling?.dataset.resend) { const b = document.createElement('button'); b.type = 'button'; b.className = 'text-btn'; b.dataset.resend = '1'; b.textContent = t('resend'); b.onclick = () => { A.sync.resend(email); A.toast(t('recoverSent')); }; out.after(b); } }
  };

  A.views.settings = () => {
    const s = A.data.settings;
    const select = (key, options) => `<select data-change="setting" data-id="${key}">${options.map(([v, l]) => `<option value="${v}" ${s[key] === v ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const check = (key, label) => `<label class="check"><input type="checkbox" data-change="setting" data-id="${key}" ${s[key] ? 'checked' : ''}><span>${label}</span></label>`;
    return `<header class="page-head"><h1>${t('navSettings')}</h1></header><div class="grid two">${accountCard()}
      <section class="card"><h2>${t('appearance')}</h2><label class="field"><span>${t('language')}</span><select data-change="lang">${[['es', 'Español'], ['en', 'English'], ['pt', 'Português'], ['fr', 'Français']].map(([v, l]) => `<option value="${v}" ${A.lang === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
        <label class="field"><span>${t('theme')}</span>${select('theme', [['system', t('system')], ['light', t('light')], ['dark', t('dark')]])}</label>
        <label class="field"><span>${t('motion')}</span>${select('motion', [['on', t('on')], ['system', t('system')], ['off', t('off')]])}</label>
        <label class="check"><input type="checkbox" data-change="perf" ${A.perf() ? 'checked' : ''}><span>${t('perfMode')}</span></label><p class="mute">${t('perfHelp')}</p>${check('opening', t('openingAnim'))}${check('notify', t('notifications'))}</section>
      <section class="card"><h2>${t('yourData')}</h2><p class="mute">${t('dataHint')}</p><div class="row">${A.btn(t('exportBackup'), 'export-backup')}${A.btn(t('importBackup'), 'import-pick', '', 'btn quiet')}${A.btn(t('exportDeck'), 'deck-export', '', 'text-btn')}</div></section>
      ${A.platformCard ? A.platformCard() : ''}</div>`;
  };
})(self);
