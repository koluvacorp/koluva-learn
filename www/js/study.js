/* Contenido y estudio: altas y ediciones, apuntes, ejercicios, tarjetas, repaso, práctica y simulacros. */
(function (g) {
  'use strict';
  const A = g.A, K = g.KL, P = g.KLP, t = A.t, esc = A.esc, icon = A.icon, act = A.actions;
  const find = (list, id) => K.byId(A.data[list], id);
  const split = id => String(id).split(':');
  const shuffle = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
  const lines = v => String(v || '').split('\n').map(x => x.trim()).filter(Boolean);

  async function removeItem(list, id) {
    const item = find(list, id); if (!item) return false;
    if (!await A.confirm(t('confirmDelete', { name: item.name || item.title || item.text || item.front || (item.prompt || '').slice(0, 60) }))) return false;
    const before = new Set(A.data.materials.concat(A.data.attempts).map(x => x.fileId || x.photo).filter(Boolean));
    K.removeTree(A.data, list, id);
    const after = new Set(A.data.materials.concat(A.data.attempts).map(x => x.fileId || x.photo).filter(Boolean));
    for (const f of before) if (!after.has(f)) g.KLStore.delFile(f).catch(() => {});
    A.commit(); return true;
  }
  act.remove = async ref => { const [list, id] = split(ref); await removeItem(list, id); };

  /* ---------- programas, materias, unidades, temas, clases ---------- */
  const programForm = p => A.form(p?.id ? t('edit') : t('addProgram'), [
    { n: 'name', l: t('name'), v: p?.name, req: true },
    { n: 'kind', l: t('kind'), type: 'select', o: [['career', t('career')], ['course', t('course')], ['goal', t('learningGoal')]], v: p?.kind || 'career' },
    { n: 'goal', l: t('goal'), v: p?.goal },
    { n: 'goalDate', l: t('goalDate'), type: 'date', v: p?.goalDate },
  ], v => { if (p?.id) Object.assign(A.touch(p), v); else A.add('programs', v); });
  act['program-new'] = () => programForm();
  act['program-edit'] = id => { const p = find('programs', id); A.modal(`<div class="dlg menu"><h2>${esc(p.name)}</h2><button type="button" class="btn quiet" data-m="edit">${t('edit')}</button><button type="button" class="btn quiet" data-m="del">${t('delete')}</button></div>`, d => { d.querySelector('[data-m=edit]').onclick = () => { d.close(); programForm(p); }; d.querySelector('[data-m=del]').onclick = () => { d.close(); removeItem('programs', id); }; }); };
  act['subject-new'] = () => A.subjectForm();

  const menu = (title, options) => A.modal(`<div class="dlg menu"><h2>${esc(title)}</h2>${options.map(([label], i) => `<button type="button" class="btn quiet" data-m="${i}">${esc(label)}</button>`).join('')}<button type="button" class="text-btn" data-close>${t('close')}</button></div>`, d => d.querySelectorAll('[data-m]').forEach(b => { b.onclick = () => { d.close(); options[b.dataset.m][1](); }; }));
  act['subject-menu'] = id => {
    const s = find('subjects', id);
    menu(s.name, [
      [t('editSubject'), () => A.subjectForm(s)],
      [t('importSyllabus'), () => act['outline-import'](id)],
      [t('aiPlan'), () => act['ai-plan'](id)],
      [t('aiContext'), () => A.copy(K.aiContext(A.data, id))],
      [t('saveTemplate'), () => { const units = K.unitsOf(A.data, id).map(u => ({ name: u.name, hours: u.hours, topics: K.unitTopics(A.data, u.id).map(x => ({ name: x.name, minutes: x.minutes, lessons: A.data.lessons.filter(l => l.topic === x.id).map(l => l.name), prerequisites: (x.prereqs || []).map(p => find('topics', p)?.name).filter(Boolean) })) })); A.add('templates', { name: s.name, type: s.type || 'general', plan: { units } }); A.save(); A.toast(t('templateSaved')); }],
      [t('delete'), async () => { if (await removeItem('subjects', id)) A.go('subjects'); }],
    ]);
  };
  const unitForm = (subject, u) => A.form(u ? t('edit') : t('addUnit'), [{ n: 'name', l: t('name'), v: u?.name, req: true }, { n: 'hours', l: t('estimatedHours'), type: 'number', v: u?.hours || '', min: 0, step: '0.5' }],
    v => { const item = { name: v.name, hours: Number(v.hours) || 0 }; if (u) Object.assign(A.touch(u), item); else { const n = A.add('units', { subject, order: K.unitsOf(A.data, subject).length, ...item }); (A.ui.open ||= {})[n.id] = true; } });
  act['unit-new'] = id => unitForm(id);
  act['unit-toggle'] = id => { const open = A.ui.open ||= {}, u = find('units', id); open[id] = !(open[id] ?? K.unitsOf(A.data, u.subject).length === 1); A.render(); };
  act['unit-menu'] = id => { const u = find('units', id); menu(u.name || t('general'), [[t('edit'), () => unitForm(u.subject, u)], [t('addTopic'), () => act['topic-new'](id)], [t('moveUp'), () => move('units', id, -1)], [t('moveDown'), () => move('units', id, 1)], [t('practice'), () => A.startPractice(A.data.exercises.filter(e => K.unitTopics(A.data, id).some(x => x.id === e.topic)))], [t('delete'), () => removeItem('units', id)]]); };

  /* reordenar (arrastrar o con flechas) */
  const siblings = (list, item) => (list === 'units' ? K.unitsOf(A.data, item.subject) : K.unitTopics(A.data, item.unit));
  function place(list, id, targetId, after) {
    const item = find(list, id), target = find(list, targetId);
    if (!item || !target || item === target || (list === 'topics' && item.subject !== target.subject)) return;
    if (list === 'topics') item.unit = target.unit;
    const order = siblings(list, item).filter(x => x !== item);
    order.splice(order.indexOf(target) + (after ? 1 : 0), 0, item);
    order.forEach((x, i) => { x.order = i; A.touch(x); });
    A.commit();
  }
  function move(list, id, delta) { const item = find(list, id), order = siblings(list, item), other = order[order.indexOf(item) + delta]; if (other) place(list, id, other.id, delta > 0); }
  act['topic-up'] = id => move('topics', id, -1);
  act['topic-down'] = id => move('topics', id, 1);
  let dragged = null;
  document.addEventListener('dragstart', e => { const el = e.target.closest?.('[data-drag]'); if (!el) return; dragged = { list: el.dataset.drag, id: el.dataset.id }; e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', el.dataset.id); });
  document.addEventListener('dragover', e => { if (dragged && e.target.closest?.(`[data-drag="${dragged.list}"]`)) e.preventDefault(); });
  document.addEventListener('drop', e => { const el = dragged && e.target.closest?.(`[data-drag="${dragged.list}"]`); if (!el) return; e.preventDefault(); const box = el.getBoundingClientRect(); place(dragged.list, dragged.id, el.dataset.id, e.clientY > box.top + box.height / 2); dragged = null; });

  const topicForm = (unitId, x) => {
    const unit = find('units', x ? x.unit : unitId);
    A.form(x ? t('edit') : t('addTopic'), [
      { n: 'name', l: x ? t('name') : t('topicNames'), type: x ? 'text' : 'textarea', v: x?.name, req: true },
      x && { n: 'unit', l: t('unit'), type: 'select', o: K.unitsOf(A.data, unit.subject).map(u => [u.id, u.name || t('general')]), v: x.unit },
      { n: 'minutes', l: t('estimatedMinutes'), type: 'number', v: x?.minutes || '', min: 0 },
      x && { n: 'prereqs', l: t('prerequisites'), type: 'multi', o: K.topicsOf(A.data, unit.subject).filter(o => o.id !== x.id).map(o => [o.id, o.name]), v: x.prereqs || [] },
    ], v => {
      if (x) { Object.assign(A.touch(x), { name: v.name, unit: v.unit, minutes: Number(v.minutes) || 0, prereqs: v.prereqs }); return; }
      let order = K.unitTopics(A.data, unitId).length;
      for (const name of lines(v.name)) A.add('topics', { subject: unit.subject, unit: unitId, name: name.slice(0, 200), order: order++, state: 'pending', prereqs: [], minutes: Number(v.minutes) || 0 });
      (A.ui.open ||= {})[unitId] = true;
    });
    if (x) { const form = document.querySelector('dialog[open]:last-of-type form'), del = document.createElement('button'); del.type = 'button'; del.className = 'text-btn danger'; del.textContent = t('delete'); del.onclick = async () => { form.closest('dialog').close(); const subject = x.subject; if (await removeItem('topics', x.id)) A.go('s/' + subject); }; form.append(del); }
  };
  act['topic-new'] = id => topicForm(id);
  act['topic-edit'] = id => topicForm(null, find('topics', id));
  act['topic-state'] = state => { const x = find('topics', A.path()[1]); if (!x) return; if (state === 'mastered' && x.state !== 'mastered') A.award(5); x.state = state; x.last = Date.now(); A.touch(x); A.commit(); };
  act['lesson-new'] = topic => A.form(t('addLesson'), [{ n: 'name', l: t('lessonNames'), type: 'textarea', req: true }], v => { let order = A.data.lessons.filter(l => l.topic === topic).length; for (const name of lines(v.name)) A.add('lessons', { topic, name: name.slice(0, 200), order: order++, done: false }); });
  A.changes = {
    lesson: (id, el) => { const l = find('lessons', id); if (!l) return; l.done = el.checked; A.touch(l); const x = find('topics', l.topic); if (x) { x.last = Date.now(); if (el.checked && (x.state || 'pending') === 'pending') x.state = 'studying'; A.touch(x); } if (el.checked) A.award(2); A.commit(); },
  };

  /* ---------- apuntes ---------- */
  act['note-new'] = ref => {
    const [subject = '', topic = ''] = split(ref || ''), s = find('subjects', subject), type = P.TYPE[s?.type || 'general'];
    const note = A.add('notes', { subject, topic, title: topic ? find('topics', topic)?.name : t('newNote'), body: A.pick(type.note), type: 'note', created: Date.now(), bookmarks: [] });
    A.ui.editNote = note.id; A.save(); A.go('note/' + note.id);
  };
  act['feynman-new'] = ref => {
    const [subject = '', topic = ''] = split(ref || '');
    A.form(t('feynman'), [{ n: 'title', l: t('concept'), v: topic ? find('topics', topic)?.name : '', req: true }, { n: 'explain', l: t('explainSimple'), type: 'textarea', rows: 5, req: true }, { n: 'unclear', l: t('whatUnclear'), type: 'textarea' }, { n: 'analogy', l: t('analogy'), type: 'textarea' }],
      v => { A.add('notes', { subject, topic, title: `${t('feynman')}: ${v.title}`, body: `## ${t('explainSimple')}\n\n${v.explain}\n\n## ${t('whatUnclear')}\n\n${v.unclear}\n\n## ${t('analogy')}\n\n${v.analogy}`, type: 'feynman', created: Date.now() }); A.award(5); });
  };
  const TOOLS = [['H', '## '], ['B', '**', '**'], ['I', '_', '_'], ['•', '- '], ['1.', '1. '], ['“ ”', '> '], ['</>', '\n```\n', '\n```\n'], ['∑', '$', '$'], ['∫∫', '\n$$\n', '\n$$\n'], ['▦', '\n| A | B |\n|---|---|\n|  |  |\n'], ['⛓', '\n```mermaid\nflowchart TD\n  A --> B\n```\n'], ['▮▮', '\n```chart\nSerie: a=1, b=3, c=2\n```\n'], ['[[ ]]', '[[', ']]'], ['🔗', '[', '](https://)']];
  const noteList = (notes, withSubject) => notes.length ? `<div class="grid cards">${notes.map(n => `<a class="card note" href="#/note/${esc(n.id)}"><h3>${esc(n.title)}</h3><small>${esc([withSubject ? A.subjectName(n.subject) : '', find('topics', n.topic)?.name].filter(Boolean).join(' · '))}</small><p>${esc(String(n.body || '').replace(/[#*_`>|$\[\]-]/g, '').slice(0, 140))}</p></a>`).join('')}</div>` : A.empty(t('noNotes'));
  A.noteList = noteList;
  A.subjectTabs.notes = s => `<div class="row">${A.btn(icon('plus') + t('newNote'), 'note-new', s.id)}${A.btn(t('feynman'), 'feynman-new', s.id, 'btn quiet')}</div>${noteList(A.data.notes.filter(n => n.subject === s.id).sort((a, b) => (b.upd || 0) - (a.upd || 0)))}`;

  A.views.note = id => {
    const n = find('notes', id);
    if (!n) return A.empty(t('notFound'), `<a class="btn" href="#/library">${t('navLibrary')}</a>`);
    const s = find('subjects', n.subject), editing = A.ui.editNote === id;
    const head = `${s ? A.subjectHead(s, n.title) : `<nav class="crumbs"><a href="#/library">${t('navLibrary')}</a></nav>`}`;
    if (editing) return `${head}<section class="card editor"><input class="title-input" data-note="title" value="${esc(n.title)}" maxlength="200" aria-label="${t('name')}">
      <div class="row"><select data-note="subject" aria-label="${t('subject')}">${A.subjectOptions().map(([v, l]) => `<option value="${esc(v)}" ${v === n.subject ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select><select data-note="topic" aria-label="${t('topic')}">${(n.subject ? A.topicOptions(n.subject) : [['', t('noTopic')]]).map(([v, l]) => `<option value="${esc(v)}" ${v === n.topic ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>${A.btn(t('done'), 'note-done', id)}</div>
      <div class="md-tools" role="toolbar" aria-label="${t('format')}">${TOOLS.map(([label], i) => `<button type="button" data-a="md" data-id="${i}">${esc(label)}</button>`).join('')}<label class="file-btn">${t('image')}<input type="file" accept="image/*" data-note-image hidden></label></div>
      <div class="split"><textarea data-note="body" aria-label="${t('content')}" spellcheck="true">${esc(n.body)}</textarea><div class="preview" data-preview></div></div></section>`;
    const index = g.KLMd.headings(n.body), related = A.data.notes.filter(o => o.id !== id && (o.id === n.related || o.related === id || String(o.body).includes(`[[${n.title}]]`)));
    return `${head}<header class="page-head"><h1>${esc(n.title)}</h1><div class="row">${A.btn(t('edit'), 'note-edit', id)}${A.btn(t('bookmark'), 'note-mark', id, 'btn quiet')}${A.btn(t('delete'), 'note-del', id, 'btn quiet')}</div></header>
      <div class="reader"><aside>${index.length ? `<h3>${t('index')}</h3><ul>${index.map(h => `<li class="l${h.level}"><button type="button" class="text-btn" data-a="jump" data-id="${esc(h.id)}">${esc(h.text)}</button></li>`).join('')}</ul>` : ''}
        ${(n.bookmarks || []).length ? `<h3>${t('bookmarks')}</h3><ul>${n.bookmarks.map((b, i) => `<li><button type="button" class="text-btn" data-a="jump" data-id="${esc(b.id)}">${esc(b.text)}</button>${A.btn('×', 'note-unmark', i, 'icon-btn', `aria-label="${t('delete')}"`)}</li>`).join('')}</ul>` : ''}
        ${related.length ? `<h3>${t('related')}</h3><ul>${related.map(o => `<li><a href="#/note/${esc(o.id)}">${esc(o.title)}</a></li>`).join('')}</ul>` : ''}</aside>
        <article class="card">${g.KLMd.render(n.body)}</article></div>`;
  };
  A.hydrateImages = root => root.querySelectorAll('img[src^="https://file.koluva/"]').forEach(async img => { const blob = await g.KLStore.getFile(img.src.split('/').pop()); if (blob) img.src = URL.createObjectURL(blob); else img.alt = t('fileMissing'); });
  A.mounts.note = (root, id) => {
    const n = find('notes', id), preview = root.querySelector('[data-preview]');
    if (!n) return;
    A.hydrateImages(root);
    if (!preview) return;
    let timer;
    const update = () => { preview.innerHTML = g.KLMd.render(n.body); A.hydrateImages(preview); g.KLMd.diagrams(preview); };
    root.querySelectorAll('[data-note]').forEach(el => el.addEventListener(el.tagName === 'SELECT' ? 'change' : 'input', () => {
      n[el.dataset.note] = el.value; A.touch(n); if (el.dataset.note === 'subject') { n.topic = ''; A.save(); A.render(); return; } A.save(); clearTimeout(timer); timer = setTimeout(update, 200);
    }));
    root.querySelector('[data-note-image]').addEventListener('change', async e => {
      try { const f = await A.attach(e.target.files[0]); if (!f) return; A.add('materials', { subject: n.subject, topic: n.topic, title: f.fileName, type: 'image', ...f }); insert(root.querySelector('textarea[data-note]'), `\n![${f.fileName.replace(/[\[\]]/g, '')}](https://file.koluva/${f.fileId})\n`); }
      catch { A.toast(t('fileTooBig'), true); }
    });
    update();
  };
  function insert(area, before, after = '') { const a = area.selectionStart, b = area.selectionEnd; area.setRangeText(before + area.value.slice(a, b) + after, a, b, 'end'); area.focus(); area.dispatchEvent(new Event('input')); }
  act.md = i => { const [, before, after] = TOOLS[i]; insert(document.querySelector('textarea[data-note="body"]'), before, after); };
  act['note-edit'] = id => { A.ui.editNote = id; A.render(); };
  act['note-done'] = () => { A.ui.editNote = null; A.render(); };
  act['note-del'] = async id => { if (await removeItem('notes', id)) A.go('library'); };
  act['note-mark'] = id => {
    const n = find('notes', id), main = document.querySelector('main'), heads = [...main.querySelectorAll('.md h1, .md h2, .md h3')];
    const current = heads.filter(h => h.getBoundingClientRect().top < main.getBoundingClientRect().top + 160).pop() || heads[0];
    if (!current) return A.toast(t('noHeadings'), true);
    if (!(n.bookmarks ||= []).some(b => b.id === current.id)) n.bookmarks.push({ id: current.id, text: current.textContent.slice(0, 80) });
    A.touch(n); A.commit();
  };
  act['note-unmark'] = i => { const n = find('notes', A.path()[1]); n.bookmarks.splice(Number(i), 1); A.touch(n); A.commit(); };
  act.jump = id => document.getElementById(id)?.scrollIntoView({ block: 'start' });
  act.wiki = title => { const n = A.data.notes.find(o => K.norm(o.title) === K.norm(title)); if (n) A.go('note/' + n.id); else A.toast(t('noteNotFound', { title }), true); };

  /* ---------- material ---------- */
  A.materialRow = f => `<li><span class="row">${f.fileId ? A.btn(esc(f.title), 'file-open', f.id, 'text-btn') : A.btn(esc(f.title), 'link-open', f.id, 'text-btn')}<small class="pill">${esc(t('material.' + (f.type || 'link')))}</small></span>${A.btn('×', 'remove', 'materials:' + f.id, 'icon-btn', `aria-label="${t('delete')}"`)}</li>`;
  act['file-open'] = id => { const f = find('materials', id); A.openFile(f.fileId, f.title); };
  act['link-open'] = id => A.openUrl(find('materials', id).url);
  act['material-new'] = ref => {
    const [subject = '', topic = ''] = split(ref);
    A.form(t('addMaterial'), [
      { n: 'file', l: t('fileLabel'), type: 'file', accept: '.pdf,.doc,.docx,.odt,.ppt,.pptx,.xls,.xlsx,.txt,.md,image/*,video/*,audio/*', hint: t('fileHint') },
      { n: 'url', l: t('orLink'), type: 'url' },
      { n: 'title', l: t('name') },
      { n: 'type', l: t('kind'), type: 'select', o: ['document', 'pdf', 'video', 'image', 'link'].map(x => [x, t('material.' + x)]), v: 'document' },
      !topic && { n: 'topic', l: t('topic'), type: 'select', o: A.topicOptions(subject), v: '' },
    ], async v => {
      if (!v.file && !A.safeUrl(v.url)) return t('needFileOrLink');
      let file = null; if (v.file) { try { file = await A.attach(v.file); } catch { return t('fileTooBig'); } }
      const kind = file ? (file.mime === 'application/pdf' ? 'pdf' : file.mime.startsWith('video') ? 'video' : file.mime.startsWith('image') ? 'image' : 'document') : v.type;
      A.add('materials', { subject, topic: topic || v.topic || '', title: v.title || file?.fileName || v.url, url: file ? '' : A.safeUrl(v.url), type: kind, ...(file || {}) });
    });
  };
  A.subjectTabs.material = s => `<div class="row">${A.btn(icon('plus') + t('addMaterial'), 'material-new', s.id)}</div><section class="card"><ul class="list">${A.data.materials.filter(f => f.subject === s.id).map(A.materialRow).join('') || `<li>${t('noMaterial')}</li>`}</ul></section>`;

  /* ---------- ejercicios ---------- */
  const exerciseForm = (subject, topic, e) => {
    const s = find('subjects', subject), type = e?.type || P.TYPE[s?.type || 'general'].ex;
    A.form(e ? t('edit') : t('addExercise'), [
      { n: 'type', l: t('exerciseType'), type: 'select', o: K.EXTYPES.map(x => [x, t('ex.' + x)]), v: type },
      { n: 'topic', l: t('topic'), type: 'select', o: A.topicOptions(subject), v: e?.topic ?? topic },
      { n: 'prompt', l: t('prompt'), type: 'textarea', rows: 4, v: e?.prompt, req: true, hint: t('markdownHint') },
      { n: 'options', l: t('options'), type: 'textarea', v: (e?.options || []).join('\n'), hint: t('optionsHint') },
      { n: 'answer', l: t('answer'), type: 'textarea', rows: 2, v: e?.answer, hint: t('answerHint') },
      { n: 'solution', l: t('solution'), type: 'textarea', v: e?.solution },
      { n: 'hints', l: t('hintsLabel'), type: 'textarea', v: (e?.hints || []).join('\n'), hint: t('hintsHint') },
      { n: 'difficulty', l: t('difficulty'), type: 'select', o: [[1, t('easy')], [2, t('medium')], [3, t('hard')]], v: e?.difficulty || 2 },
    ], v => {
      let options = lines(v.options), answer = v.answer;
      if (v.type === 'tf') { options = [t('true'), t('false')]; if (!options.some(o => K.norm(o) === K.norm(answer))) return t('tfAnswer', { a: t('true'), b: t('false') }); }
      if (v.type === 'choice') { if (options.length < 2) return t('needOptions'); if (!options.some(o => K.norm(o) === K.norm(answer))) return t('answerInOptions'); }
      if ((v.type === 'num' || v.type === 'text') && !answer) return t('required', { field: t('answer') });
      const item = { ...v, options, difficulty: Number(v.difficulty), hints: lines(v.hints) };
      if (e) Object.assign(A.touch(e), item); else A.add('exercises', { subject, ...item });
    });
  };
  act['exercise-new'] = ref => { const [subject, topic = ''] = split(ref); exerciseForm(subject, topic); };
  act['exercise-edit'] = id => { const e = find('exercises', id); exerciseForm(e.subject, e.topic, e); };

  const lastTry = id => A.data.attempts.filter(a => a.exercise === id).sort((a, b) => b.at - a.at)[0];
  A.subjectTabs.exercises = s => {
    const d = A.data, f = A.ui.exFilter ||= {}, all = d.exercises.filter(e => e.subject === s.id), failed = new Set(K.failedExercises(d, s.id).map(e => e.id));
    const list = all.filter(e => (!f.topic || e.topic === f.topic) && (!f.level || String(e.difficulty) === f.level) && (!f.failed || failed.has(e.id)));
    const select = (key, options) => `<select data-bind="exFilter.${key}">${options.map(([v, l]) => `<option value="${esc(v)}" ${String(f[key] || '') === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    return `<div class="row">${A.btn(icon('plus') + t('addExercise'), 'exercise-new', s.id)}${all.length ? A.btn(t('practiceMixed'), 'practice-mixed', s.id, 'btn quiet') : ''}${failed.size ? A.btn(t('practiceFailed', { n: failed.size }), 'practice-failed', s.id, 'btn quiet') : ''}${A.btn(t('aiPlan'), 'ai-plan', s.id, 'text-btn')}</div>
      <div class="toolbar">${select('topic', [['', t('allTopics')], ...A.topicOptions(s.id).slice(1)])}${select('level', [['', t('allLevels')], ['1', t('easy')], ['2', t('medium')], ['3', t('hard')]])}${select('failed', [['', t('all')], ['1', t('onlyFailed')]])}</div>
      <section class="card"><ul class="list exercises">${list.map(e => { const a = lastTry(e.id); return `<li><span class="state ${!a ? 'pending' : a.ok === true ? 'mastered' : a.ok === false ? 'review' : 'studying'}">${icon(!a ? 'dot' : a.ok === true ? 'check' : a.ok === false ? 'again' : 'half')}</span><span class="grow">${A.btn(esc(e.prompt.replace(/\s+/g, ' ').slice(0, 130)), 'practice-one', e.id, 'text-btn')}<small>${esc([find('topics', e.topic)?.name, t('ex.' + e.type), t(['easy', 'medium', 'hard'][(e.difficulty || 2) - 1])].filter(Boolean).join(' · '))}</small></span>${A.btn(icon('pen'), 'exercise-edit', e.id, 'icon-btn', `aria-label="${t('edit')}"`)}${A.btn('×', 'remove', 'exercises:' + e.id, 'icon-btn', `aria-label="${t('delete')}"`)}</li>`; }).join('') || `<li>${t('noExercises')}</li>`}</ul></section>`;
  };

  /* ---------- práctica ---------- */
  A.startPractice = list => {
    if (!list.length) return A.toast(t('noExercises'), true);
    A.ui.run = { kind: 'practice', queue: list.map(e => e.id), index: 0, hints: 0, result: null, started: Date.now(), from: location.hash.slice(2) };
    A.go('run');
  };
  act['practice-one'] = id => A.startPractice([find('exercises', id)]);
  act['practice-topic'] = id => A.startPractice(A.data.exercises.filter(e => e.topic === id).sort((a, b) => a.difficulty - b.difficulty));
  act['practice-failed'] = id => A.startPractice(shuffle(K.failedExercises(A.data, id)));
  /* intercalada: un ejercicio de cada tema por vuelta */
  act['practice-mixed'] = id => {
    const groups = new Map();
    for (const e of shuffle(A.data.exercises.filter(x => x.subject === id))) (groups.get(e.topic) || groups.set(e.topic, []).get(e.topic)).push(e);
    const mixed = [], rows = shuffle([...groups.values()]);
    for (let i = 0; mixed.length < 20 && rows.some(r => r[i]); i++) for (const r of rows) if (r[i] && mixed.length < 20) mixed.push(r[i]);
    A.startPractice(mixed);
  };
  const answerControl = (e, value = '') => e.type === 'choice' || e.type === 'tf'
    ? `<fieldset class="choices"><legend class="sr">${t('answer')}</legend>${(e.options || []).map(o => `<label><input type="radio" name="answer" value="${esc(o)}" ${o === value ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}</fieldset>`
    : e.type === 'num' || e.type === 'text' ? `<label class="field"><span>${t('yourAnswer')}</span><input name="answer" value="${esc(value)}" autocomplete="off" ${e.type === 'num' ? 'inputmode="decimal"' : ''}></label>`
      : `<label class="field"><span>${t('yourAnswer')}</span><textarea name="answer" rows="${e.type === 'code' ? 10 : 6}" class="${e.type === 'code' ? 'mono' : ''}" spellcheck="${e.type !== 'code'}">${esc(value)}</textarea></label>`;
  const workControls = work => `<details ${work ? 'open' : ''}><summary>${t('workArea')}</summary><textarea name="work" rows="6" aria-label="${t('workArea')}">${esc(work || '')}</textarea></details><label class="field"><span>${t('photo')}</span><input type="file" name="photo" accept="image/*" capture="environment"></label>`;

  A.views.run = () => {
    const run = A.ui.run;
    if (!run) return A.empty(t('nothingRunning'), `<a class="btn" href="#/review">${t('navReview')}</a>`);
    if (run.kind === 'cards') return cardsView(run);
    const e = find('exercises', run.queue[run.index]);
    if (!e) {
      const done = run.queue.map(id => lastTry(id)).filter(a => a && a.at >= run.started), ok = done.filter(a => a.ok === true).length;
      return `<section class="card center"><h1>${t('sessionDone')}</h1>${A.ring(done.length ? ok / done.length : 0, t('correctOf', { a: ok, b: done.length }))}<a class="btn" href="#/${esc(run.from)}">${t('back')}</a></section>`;
    }
    const r = run.result;
    return `<nav class="crumbs"><a href="#/${esc(run.from)}">${t('back')}</a><span>${run.index + 1}/${run.queue.length} · ${esc([A.subjectName(e.subject), find('topics', e.topic)?.name].filter(Boolean).join(' · '))}</span></nav>
      ${A.bar(run.index / run.queue.length)}
      <section class="card">${g.KLMd.render(e.prompt)}
      <form data-form="attempt">${answerControl(e, r?.answer)}${workControls(r?.work)}
        ${(e.hints || []).slice(0, run.hints).map((h, i) => `<div class="hint"><b>${t('hint')} ${i + 1}</b>${g.KLMd.render(h)}</div>`).join('')}
        ${r ? '' : `<div class="row">${run.hints < (e.hints || []).length ? A.btn(t('showHint'), 'hint', '', 'btn quiet') : ''}<button class="btn">${t('checkAnswer')}</button>${A.btn(t('skip'), 'next', '', 'text-btn')}</div>`}</form>
      ${r ? `<div class="feedback ${r.ok === true ? 'ok' : r.ok === false ? 'no' : ''}" role="status"><b>${r.ok === true ? t('correct') : r.ok === false ? t('incorrect') : t('selfCheck')}</b>
        ${e.answer ? `<p>${t('expected')}</p>${g.KLMd.render(e.answer)}` : ''}${e.solution ? `<p>${t('solution')}</p>${g.KLMd.render(e.solution)}` : ''}
        <div class="row">${r.ok === null ? A.btn(t('iGotIt'), 'self', '1') + A.btn(t('iMissed'), 'self', '0', 'btn quiet') : ''}${r.ok === false ? A.btn(t('logError'), 'log-error', e.id, 'btn quiet') + A.btn(t('countAsRight'), 'self', '1', 'text-btn') : ''}${r.ok === null ? '' : A.btn(t('next'), 'next')}</div></div>` : ''}</section>`;
  };
  A.mounts.run = root => A.hydrateImages(root);

  A.submits = {
    attempt: async form => {
      const run = A.ui.run, e = find('exercises', run.queue[run.index]); if (!e || run.result) return;
      const data = new FormData(form), answer = String(data.get('answer') || '').trim(), work = String(data.get('work') || '').trim(), file = data.get('photo');
      if (!answer && !work && !file?.size) return A.toast(t('writeSomething'), true);
      let photo = ''; if (file?.size) { try { photo = (await A.attach(file)).fileId; } catch { return A.toast(t('fileTooBig'), true); } }
      const ok = K.autoGrade(e, answer);
      const attempt = A.add('attempts', { exercise: e.id, at: Date.now(), answer, work, photo, ok, hints: run.hints });
      run.result = { ok, answer, work, id: attempt.id };
      const x = find('topics', e.topic); if (x) { x.last = Date.now(); if ((x.state || 'pending') === 'pending') x.state = 'practicing'; A.touch(x); }
      A.award(ok ? 2 : 1); A.commit();
    },
  };
  act.hint = () => { A.ui.run.hints++; const form = document.querySelector('[data-form="attempt"]'), keep = new FormData(form); A.render(); const next = document.querySelector('[data-form="attempt"]'); for (const [k, v] of keep) { if (k === 'photo') continue; const el = next.elements[k]; if (el) el.value = v; } };
  act.next = () => { const run = A.ui.run; run.index++; run.result = null; run.hints = 0; A.render(); };
  act.self = value => { const run = A.ui.run, a = find('attempts', run.result.id); a.ok = value === '1'; A.touch(a); run.result.ok = a.ok; A.commit(); };
  act['log-error'] = exerciseId => { const e = find('exercises', exerciseId); errorForm({ subject: e.subject, topic: e.topic, what: e.prompt.slice(0, 500), correction: e.solution || e.answer, source: 'exercise' }); };
  const errorForm = (base, item) => A.form(t('logError'), [{ n: 'what', l: t('whatFailed'), type: 'textarea', v: item?.what ?? base?.what, req: true }, { n: 'correction', l: t('correction'), type: 'textarea', v: item?.correction ?? base?.correction }], v => { if (item) Object.assign(A.touch(item), v); else A.add('errors', { ...base, ...v, at: Date.now() }); });
  act['error-new'] = subject => errorForm({ subject, source: 'manual' });
  act['error-edit'] = id => errorForm(null, find('errors', id));
  act['error-done'] = id => { const e = find('errors', id); e.resolved = !e.resolved; A.touch(e); A.commit(); };

  /* ---------- tarjetas ---------- */
  const cardForm = (subject, topic, c) => A.form(c ? t('edit') : t('addCard'), [
    { n: 'front', l: t('front'), type: 'textarea', v: c?.front, req: true },
    { n: 'back', l: t('back_'), type: 'textarea', v: c?.back, req: true, hint: t('markdownHint') },
    { n: 'explanation', l: t('explanationLabel'), type: 'textarea', v: c?.explanation },
    { n: 'topic', l: t('topic'), type: 'select', o: A.topicOptions(subject), v: c?.topic ?? topic },
    { n: 'format', l: t('format'), type: 'select', o: [['text', t('text')], ['image', t('image')], ['audio', t('audio')], ['code', t('code')]], v: c?.format || 'text' },
    { n: 'mediaUrl', l: t('mediaUrl'), type: 'url', v: c?.mediaUrl },
    { n: 'reverse', l: t('alsoReverse'), type: 'checkbox' },
  ], v => {
    const { reverse, ...item } = v;
    if (item.mediaUrl && !A.safeUrl(item.mediaUrl)) return t('httpsOnly');
    if (c) Object.assign(A.touch(c), item); else A.add('cards', { subject, ...item, due: Date.now() });
    if (reverse) A.add('cards', { subject, topic: item.topic, front: item.back, back: item.front, due: Date.now() });
  });
  act['card-new'] = ref => { const [subject = '', topic = ''] = split(ref || ''); cardForm(subject, topic); };
  act['card-edit'] = id => { const c = find('cards', id); cardForm(c.subject || '', c.topic, c); };

  A.startCards = list => { if (!list.length) return A.toast(t('reviewDone')); A.ui.run = { kind: 'cards', queue: list.map(c => c.id), index: 0, shown: false, typed: '', from: location.hash.slice(2) }; A.go('run'); };
  act['cards-due'] = subject => A.startCards(shuffle(K.dueCards(A.data, Date.now(), subject || undefined)));
  act['cards-topic'] = topic => A.startCards(A.data.cards.filter(c => c.topic === topic));
  function cardsView(run) {
    const c = find('cards', run.queue[run.index]);
    if (!c) return `<section class="card center"><h1>${t('reviewDone')}</h1><a class="btn" href="#/${esc(run.from)}">${t('back')}</a></section>`;
    const s = find('subjects', c.subject), media = c.mediaUrl && A.safeUrl(c.mediaUrl);
    return `<nav class="crumbs"><a href="#/${esc(run.from)}">${t('back')}</a><span>${run.index + 1}/${run.queue.length} · ${esc(A.subjectName(c.subject))}</span></nav>${A.bar(run.index / run.queue.length)}
      <section class="card flash">${g.KLMd.render(c.front)}${s?.type === 'language' ? A.btn(t('listen'), 'speak', c.id, 'text-btn') : ''}
      ${run.shown ? `<hr>${run.typed ? `<p class="mute">${t('yourAnswer')}: ${esc(run.typed)}</p>` : ''}${c.format === 'code' ? `<pre><code>${esc(c.back)}</code></pre>` : g.KLMd.render(c.back)}${media && c.format === 'image' ? `<img src="${esc(media)}" alt="">` : ''}${media && c.format === 'audio' ? `<audio controls src="${esc(media)}"></audio>` : ''}${c.explanation ? g.KLMd.render(c.explanation) : ''}
        <div class="row rate">${[['again', 'again'], ['hard', 'hard'], ['good', 'good'], ['easy', 'easy']].map(([r, k], i) => A.btn(`${t(k)}<small>${i + 1}</small>`, 'rate', r, r === 'good' ? 'btn' : 'btn quiet')).join('')}</div>`
        : `<label class="field"><span>${t('recallFirst')}</span><textarea data-recall rows="3">${esc(run.typed)}</textarea></label><div class="row">${A.btn(t('showAnswer'), 'flip')}</div>`}
      </section><div class="row end">${A.btn(t('edit'), 'card-edit', c.id, 'text-btn')}</div>`;
  }
  act.flip = () => { const run = A.ui.run; run.typed = document.querySelector('[data-recall]')?.value || ''; run.shown = true; A.render(); };
  act.rate = rating => {
    const run = A.ui.run, i = A.data.cards.findIndex(c => c.id === run.queue[run.index]);
    if (i < 0) return;
    A.data.cards[i] = K.rateCard(A.data.cards[i], rating);
    if (rating === 'again' && run.queue.filter(id => id === A.data.cards[i].id).length < 3) run.queue.push(A.data.cards[i].id);
    if (rating !== 'again') A.award(rating === 'easy' ? 2 : 1);
    run.index++; run.shown = false; run.typed = ''; A.commit();
  };
  const speak = (text, lang) => { if (!g.speechSynthesis) return A.toast(t('noSpeech'), true); const u = new SpeechSynthesisUtterance(String(text).replace(/[#*_`$]/g, '')); if (lang) u.lang = lang; g.speechSynthesis.cancel(); g.speechSynthesis.speak(u); };
  A.speak = speak;
  act.speak = id => { const c = find('cards', id); speak(c.front, find('subjects', c.subject)?.voice); };

  act['deck-export'] = subject => A.download('koluva-learn-mazo.json', { type: 'koluva-learn-deck', version: 1, cards: A.data.cards.filter(c => !subject || c.subject === subject).slice(0, 500).map(({ front, back, explanation, format, mediaUrl }) => ({ front, back, explanation, format, mediaUrl })) });

  /* ---------- repaso ---------- */
  const queueList = queue => queue.length ? `<ul class="list">${queue.slice(0, 30).map(q => q.kind === 'cards' ? `<li><span>${t('cardsDue', { n: q.count })}</span></li>` : q.kind === 'exercise' ? `<li><span class="pill">${t('failedExercise')}</span><span class="grow">${A.btn(esc(find('exercises', q.id).prompt.slice(0, 100)), 'practice-one', q.id, 'text-btn')}</span></li>` : `<li><span class="pill">${t('topic')}</span><span class="grow"><a href="#/t/${esc(q.id)}">${esc(find('topics', q.id).name)}</a><small>${esc(A.subjectName(q.subject))}</small></span></li>`).join('')}</ul>` : A.empty(t('allClear'));
  const errorList = errors => errors.length ? `<ul class="list">${errors.slice(-40).reverse().map(e => `<li class="${e.resolved ? 'resolved' : ''}"><span class="grow"><b>${esc(String(e.what || e.front || '').slice(0, 160))}</b><small>${esc(String(e.correction || e.answer || '').slice(0, 200))}</small></span>${A.btn(e.resolved ? t('reopen') : t('resolved'), 'error-done', e.id, 'text-btn')}${A.btn(icon('pen'), 'error-edit', e.id, 'icon-btn', `aria-label="${t('edit')}"`)}${A.btn('×', 'remove', 'errors:' + e.id, 'icon-btn', `aria-label="${t('delete')}"`)}</li>`).join('')}</ul>` : A.empty(t('noErrors'));
  function reviewBlock(subject) {
    const d = A.data, cards = d.cards.filter(c => !subject || c.subject === subject), due = K.dueCards(d, Date.now(), subject).length;
    return `<div class="row">${A.btn(t('reviewNow', { n: due }), 'cards-due', subject || '')}${A.btn(icon('plus') + t('addCard'), 'card-new', subject || '', 'btn quiet')}${cards.length > 1 ? A.btn(t('quiz'), 'quiz-start', subject || '', 'btn quiet') : ''}${cards.length ? A.btn(t('exportDeck'), 'deck-export', subject || '', 'text-btn') : ''}<label class="text-btn file-btn">${t('importDeck')}<input type="file" accept=".json" data-import="deck" data-id="${esc(subject || '')}" hidden></label></div>
      <div class="grid two"><section class="card"><h2>${t('smartQueue')}</h2>${queueList(K.reviewQueue(d, Date.now(), subject))}</section>
      <section class="card"><h2>${t('errorLog')}</h2>${A.btn(t('logError'), 'error-new', subject || '', 'text-btn')}${errorList(d.errors.filter(e => !subject || e.subject === subject))}</section></div>
      <section class="card"><details><summary>${t('allCards', { n: cards.length })}</summary><ul class="list">${cards.slice(0, 500).map(c => `<li><span class="grow">${A.btn(esc((c.front || t('edit')).slice(0, 100)), 'card-edit', c.id, 'text-btn')}<small>${c.due > Date.now() ? A.date(K.dateKey(new Date(c.due))) : t('due')}</small></span>${A.btn('×', 'remove', 'cards:' + c.id, 'icon-btn', `aria-label="${t('delete')}"`)}</li>`).join('')}</ul></details></section>`;
  }
  A.views.review = () => `<header class="page-head"><h1>${t('navReview')}</h1></header>${reviewBlock()}`;
  A.subjectTabs.review = s => reviewBlock(s.id);

  /* cuestionario desde las tarjetas: opción múltiple, verdadero/falso o escrito */
  act['quiz-start'] = subject => A.form(t('quiz'), [{ n: 'mode', l: t('quizMode'), type: 'select', o: [['choice', t('ex.choice')], ['tf', t('ex.tf')], ['text', t('ex.text')]], v: 'choice' }], v => {
    const cards = A.data.cards.filter(c => !subject || c.subject === subject).sort((a, b) => (a.due || 0) - (b.due || 0)).slice(0, 10);
    const items = cards.map((c, i) => {
      const others = shuffle([...new Set(A.data.cards.map(x => x.back).filter(x => x !== c.back))]);
      if (v.mode === 'tf') { const real = i % 2 === 0 || !others.length; return { type: 'tf', prompt: `${c.front}\n\n> ${real ? c.back : others[0]}`, options: [t('true'), t('false')], answer: real ? t('true') : t('false'), card: c.id }; }
      return { type: v.mode, prompt: c.front, options: v.mode === 'choice' ? shuffle([c.back, ...others.slice(0, 3)]) : [], answer: c.back, card: c.id };
    });
    A.ui.run = { kind: 'quiz', items, index: 0, correct: 0, result: null, from: location.hash.slice(2) };
    setTimeout(() => A.go('quiz'));
  }, t('start'));
  A.views.quiz = () => {
    const run = A.ui.run;
    if (!run || run.kind !== 'quiz') return A.empty(t('nothingRunning'), `<a class="btn" href="#/review">${t('navReview')}</a>`);
    const q = run.items[run.index];
    if (!q) return `<section class="card center"><h1>${t('sessionDone')}</h1>${A.ring(run.correct / run.items.length, t('correctOf', { a: run.correct, b: run.items.length }))}<a class="btn" href="#/${esc(run.from)}">${t('back')}</a></section>`;
    return `<nav class="crumbs"><a href="#/${esc(run.from)}">${t('back')}</a><span>${run.index + 1}/${run.items.length}</span></nav>${A.bar(run.index / run.items.length)}<section class="card">${g.KLMd.render(q.prompt)}<form data-form="quiz">${answerControl(q, run.result?.answer)}${run.result ? '' : `<button class="btn">${t('checkAnswer')}</button>`}</form>
      ${run.result ? `<div class="feedback ${run.result.ok ? 'ok' : 'no'}" role="status"><b>${run.result.ok ? t('correct') : t('incorrect')}</b>${run.result.ok ? '' : `<p>${t('expected')}</p>${g.KLMd.render(q.answer)}`}<div class="row">${A.btn(t('next'), 'next')}</div></div>` : ''}</section>`;
  };
  A.submits.quiz = form => {
    const run = A.ui.run, q = run.items[run.index], answer = String(new FormData(form).get('answer') || '').trim();
    if (!answer || run.result) return;
    const ok = q.type === 'text' ? K.norm(answer) === K.norm(q.answer) : answer === q.answer;
    run.result = { ok, answer };
    if (ok) { run.correct++; A.award(2); } else { const card = find('cards', q.card); A.add('errors', { subject: card?.subject || '', topic: card?.topic || '', card: q.card, what: card?.front || q.prompt, correction: card?.back || q.answer, source: 'quiz', at: Date.now() }); }
    A.commit();
  };

  /* ---------- evaluaciones y simulacros ---------- */
  act['exam-new'] = subject => A.form(t('addExam'), [
    { n: 'title', l: t('name'), req: true },
    { n: 'date', l: t('date'), type: 'datetime-local', req: true },
    !subject && { n: 'subject', l: t('subject'), type: 'select', o: A.subjectOptions() },
    { n: 'type', l: t('kind'), type: 'select', o: ['partial', 'final', 'makeup', 'practical'].map(x => [x, t('exam.' + x)]), v: 'partial' },
  ], v => { A.add('exams', { ...v, subject: subject || v.subject || '', done: false }); });
  act['exam-done'] = id => { const x = find('exams', id); x.done = !x.done; A.touch(x); A.commit(); };
  act['mock-new'] = subject => {
    const pool = A.data.exercises.filter(e => e.subject === subject);
    if (!pool.length) return A.toast(t('needExercisesForMock'), true);
    A.form(t('newMock'), [
      { n: 'title', l: t('name'), v: `${t('mock')} ${A.data.mocks.filter(m => m.subject === subject).length + 1}`, req: true },
      { n: 'count', l: t('questionCount'), type: 'number', v: Math.min(10, pool.length), min: 1, max: pool.length },
      { n: 'minutes', l: t('timeLimit'), type: 'number', v: 60, min: 1, max: 600 },
      { n: 'level', l: t('difficulty'), type: 'select', o: [['', t('allLevels')], ['1', t('easy')], ['2', t('medium')], ['3', t('hard')]] },
      { n: 'topics', l: t('topicsOptional'), type: 'multi', o: A.topicOptions(subject).slice(1) },
    ], v => {
      const s = find('subjects', subject);
      const chosen = shuffle(pool.filter(e => (!v.level || String(e.difficulty) === v.level) && (!v.topics.length || v.topics.includes(e.topic)))).slice(0, Number(v.count) || 10);
      if (!chosen.length) return t('noExercisesMatch');
      const mock = A.add('mocks', { subject, title: v.title, minutes: Number(v.minutes) || 60, scale: s.scale || 10, pass: s.pass ?? 6, items: chosen.map(e => ({ ex: e.id, points: e.difficulty || 2, ok: null })), at: Date.now(), answers: {}, ends: Date.now() + (Number(v.minutes) || 60) * 60000, done: false });
      setTimeout(() => A.go('mock/' + mock.id));
    }, t('start'));
  };
  A.views.mock = id => {
    const m = find('mocks', id);
    if (!m) return A.empty(t('notFound'));
    const s = find('subjects', m.subject), head = s ? A.subjectHead(s, m.title) : '';
    if (!m.done) return `${head}<header class="page-head sticky"><h1>${esc(m.title)}</h1><strong class="clock" data-clock></strong></header><form data-form="mock">${m.items.map((it, i) => { const e = find('exercises', it.ex); return e ? `<section class="card"><p class="sub-title">${i + 1}. ${t('points', { n: it.points })}</p>${g.KLMd.render(e.prompt)}<div data-q="${esc(e.id)}">${answerControl(e, m.answers?.[e.id]).replace(/name="answer"/g, `name="q-${esc(e.id)}"`)}</div></section>` : ''; }).join('')}<div class="row end"><button class="btn">${t('submitExam')}</button></div></form>`;
    return `${head}<header class="page-head"><h1>${esc(m.title)}</h1><div class="row">${A.btn(t('retry'), 'mock-retry', id, 'btn quiet')}${A.btn(t('aiContext'), 'ai-context', m.subject, 'btn quiet')}</div></header>
      <section class="card center">${A.ring(m.score / m.scale, m.pending ? t('pendingGrade', { n: m.pending }) : m.passed ? t('passed') : t('failedResult'), String(m.score))}<p class="mute">${t('scoreOf', { a: m.score, b: m.scale, c: m.pass })} · ${A.hours(m.spent || 0)}</p></section>
      ${m.items.map((it, i) => { const e = find('exercises', it.ex), a = find('attempts', it.attempt); return e && a ? `<section class="card"><p class="sub-title">${i + 1}</p>${g.KLMd.render(e.prompt)}<p class="mute">${t('yourAnswer')}</p><pre>${esc(a.answer || '—')}</pre><div class="feedback ${it.ok === true ? 'ok' : it.ok === false ? 'no' : ''}"><b>${it.ok === true ? t('correct') : it.ok === false ? t('incorrect') : t('selfCheck')}</b>${e.answer ? g.KLMd.render(e.answer) : ''}${e.solution ? g.KLMd.render(e.solution) : ''}${a.feedback ? g.KLMd.render(a.feedback) : ''}<div class="row">${A.btn(t('iGotIt'), 'grade', `${id}:${i}:1`, 'text-btn')}${A.btn(t('iMissed'), 'grade', `${id}:${i}:0`, 'text-btn')}${A.btn(t('partialCredit'), 'grade', `${id}:${i}:0.5`, 'text-btn')}</div></div></section>` : ''; }).join('')}`;
  };
  let clock;
  A.mounts.mock = (root, id) => {
    clearInterval(clock);
    const m = find('mocks', id), form = root.querySelector('[data-form="mock"]'); if (!m || !form) return;
    form.addEventListener('input', e => { const key = e.target.name?.replace(/^q-/, ''); if (key) { m.answers[key] = e.target.value; A.touch(m); A.save(); } });
    const tick = () => { const out = root.querySelector('[data-clock]'); if (!out || A.path()[1] !== id) return clearInterval(clock); const left = Math.max(0, Math.round((m.ends - Date.now()) / 1000)); out.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`; if (!left) { clearInterval(clock); A.toast(t('timeUp'), true); finishMock(m); } };
    tick(); clock = setInterval(tick, 500);
  };
  function finishMock(m) {
    if (m.done) return;
    m.items = m.items.filter(it => find('exercises', it.ex));
    for (const it of m.items) {
      const e = find('exercises', it.ex), answer = String(m.answers?.[e.id] || '').trim(), ok = K.autoGrade(e, answer);
      it.attempt = A.add('attempts', { exercise: e.id, at: Date.now(), answer, ok, mock: m.id }).id; it.ok = ok;
    }
    Object.assign(m, K.scoreMock(m.items, m.scale, m.pass), { done: true, spent: Math.min(m.minutes, Math.max(1, Math.round((Date.now() - m.at) / 60000))) });
    A.touch(m);
    A.add('sessions', { subject: m.subject, minutes: m.spent, at: Date.now() });
    A.award(10); A.commit();
  }
  A.submits.mock = async () => { const m = find('mocks', A.path()[1]), missing = m.items.filter(it => !String(m.answers?.[it.ex] || '').trim()).length; if (!missing || await A.confirm(t('unanswered', { n: missing }), t('submitExam'))) finishMock(m); };
  act.grade = ref => { const [id, i, credit] = split(ref), m = find('mocks', id), it = m.items[i], a = find('attempts', it.attempt); it.credit = Number(credit); it.ok = it.credit === 1; a.ok = it.ok; a.credit = it.credit; A.touch(a); Object.assign(m, K.scoreMock(m.items, m.scale, m.pass)); A.touch(m); A.commit(); };
  act['mock-retry'] = id => { const m = find('mocks', id); const copy = A.add('mocks', { subject: m.subject, title: m.title, minutes: m.minutes, scale: m.scale, pass: m.pass, items: m.items.map(it => ({ ex: it.ex, points: it.points, ok: null })), at: Date.now(), answers: {}, ends: Date.now() + m.minutes * 60000, done: false }); A.save(); A.go('mock/' + copy.id); };

  A.examRow = x => `<li class="${x.done ? 'resolved' : ''}"><span class="grow"><b>${esc(x.title)}</b><small>${esc([A.subjectName(x.subject), t('exam.' + (x.type || 'partial')), A.date(x.date)].filter(Boolean).join(' · '))}</small></span>${A.btn(x.done ? t('reopen') : t('done'), 'exam-done', x.id, 'text-btn')}${A.btn('×', 'remove', 'exams:' + x.id, 'icon-btn', `aria-label="${t('delete')}"`)}</li>`;
  A.subjectTabs.exams = s => {
    const d = A.data, mocks = d.mocks.filter(m => m.subject === s.id).sort((a, b) => b.at - a.at), done = mocks.filter(m => m.done).reverse();
    return `<div class="row">${A.btn(t('newMock'), 'mock-new', s.id)}${A.btn(t('addExam'), 'exam-new', s.id, 'btn quiet')}</div>
      ${done.length > 1 ? `<section class="card"><h2>${t('compareAttempts')}</h2>${A.columns(done.slice(-12).map((m, i) => [String(i + 1), Math.round(m.score / m.scale * 100), `${m.title}: ${m.score}/${m.scale}`]), t('compareAttempts'))}</section>` : ''}
      <div class="grid two"><section class="card"><h2>${t('mockHistory')}</h2><ul class="list">${mocks.map(m => `<li><span class="grow"><a href="#/mock/${esc(m.id)}">${esc(m.title)}</a><small>${A.date(K.dateKey(new Date(m.at)))} · ${m.done ? `${m.score}/${m.scale}` : t('inProgress')}</small></span>${A.btn('×', 'remove', 'mocks:' + m.id, 'icon-btn', `aria-label="${t('delete')}"`)}</li>`).join('') || `<li>${t('noMocks')}</li>`}</ul></section>
      <section class="card"><h2>${t('examDates')}</h2><ul class="list">${d.exams.filter(x => x.subject === s.id).sort((a, b) => String(a.date).localeCompare(String(b.date))).map(A.examRow).join('') || `<li>${t('noExams')}</li>`}</ul></section></div>`;
  };
})(self);
