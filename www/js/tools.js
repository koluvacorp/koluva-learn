/* Herramienta propia de cada tipo de materia. */
(function (g) {
  'use strict';
  const A = g.A, K = g.KL, P = g.KLP, t = A.t, esc = A.esc, act = A.actions, icon = A.icon;
  const find = (list, id) => K.byId(A.data[list], id);
  const del = (list, id) => A.btn('×', 'remove', list + ':' + id, 'icon-btn', `aria-label="${t('delete')}"`);

  /* fórmulas, fragmentos de código y casos: fichas con campos distintos */
  const SHEETS = {
    formulas: { add: 'addFormula', fields: [['title', 'name', 'text'], ['body', 'formulaLatex', 'textarea'], ['use', 'whenToUse', 'textarea']], md: x => `$$${x.body}$$\n\n${x.use || ''}` },
    snippets: { add: 'addSnippet', fields: [['title', 'name', 'text'], ['body', 'code', 'textarea'], ['use', 'whenToUse', 'textarea']], md: x => '```\n' + x.body + '\n```\n\n' + (x.use || '') },
    cases: { add: 'addCase', fields: [['title', 'name', 'text'], ['body', 'facts', 'textarea'], ['issue', 'legalIssue', 'textarea'], ['rule', 'rule', 'textarea'], ['use', 'application', 'textarea'], ['conclusion', 'conclusion', 'textarea']], md: x => ['body:facts', 'issue:legalIssue', 'rule:rule', 'use:application', 'conclusion:conclusion'].map(p => p.split(':')).filter(([k]) => x[k]).map(([k, l]) => `**${t(l)}**\n\n${x[k]}`).join('\n\n') },
  };
  const sheetForm = (subject, kind, x) => A.form(t(SHEETS[kind].add), SHEETS[kind].fields.map(([n, l, type], i) => ({ n, l: t(l), type, v: x?.[n], req: i < 2, rows: 4 })), v => { if (x) Object.assign(A.touch(x), v); else A.add('formulas', { subject, kind, ...v }); });
  act['sheet-new'] = ref => { const [subject, kind] = ref.split(':'); sheetForm(subject, kind); };
  act['sheet-edit'] = id => { const x = find('formulas', id); sheetForm(x.subject, x.kind, x); };
  const sheet = (s, kind) => { const list = A.data.formulas.filter(x => x.subject === s.id && x.kind === kind); return `<div class="row">${A.btn(icon('plus') + t(SHEETS[kind].add), 'sheet-new', s.id + ':' + kind)}</div>${list.length ? `<div class="grid two">${list.map(x => `<section class="card"><header class="row between"><h3>${esc(x.title)}</h3><span>${A.btn(icon('pen'), 'sheet-edit', x.id, 'icon-btn', `aria-label="${t('edit')}"`)}${del('formulas', x.id)}</span></header>${g.KLMd.render(SHEETS[kind].md(x))}</section>`).join('')}</div>` : A.empty(t('empty.' + kind))}`; };

  /* línea de tiempo */
  const year = v => { const m = String(v).match(/-?\d+/); return m ? Number(m[0]) * (/a\.?\s?c|bc/i.test(v) ? -1 : 1) : 0; };
  act['event-new'] = subject => A.form(t('addEvent'), [{ n: 'when', l: t('whenLabel'), req: true, hint: t('whenHint') }, { n: 'title', l: t('name'), req: true }, { n: 'detail', l: t('causesEffects'), type: 'textarea' }], v => { A.add('events', { subject, ...v }); });
  act['timeline-quiz'] = subject => { A.ui.order = { subject, picked: [] }; A.render(); };
  act['timeline-pick'] = id => { const o = A.ui.order; if (!o.picked.includes(id)) o.picked.push(id); A.render(); };
  act['timeline-stop'] = () => { A.ui.order = null; A.render(); };
  const timeline = s => {
    const events = A.data.events.filter(e => e.subject === s.id).sort((a, b) => year(a.when) - year(b.when) || String(a.when).localeCompare(String(b.when))), o = A.ui.order?.subject === s.id ? A.ui.order : null;
    if (o) {
      const done = o.picked.length === events.length, ok = o.picked.filter((id, i) => year(find('events', id)?.when) === year(events[i].when)).length;
      return `<section class="card"><h2>${t('orderEvents')}</h2>${done ? `<p class="feedback ${ok === events.length ? 'ok' : 'no'}">${t('correctOf', { a: ok, b: events.length })}</p>` : ''}<ol class="timeline">${o.picked.map(id => `<li><b>${done ? esc(find('events', id).when) : ''}</b><span>${esc(find('events', id).title)}</span></li>`).join('')}</ol><div class="row">${[...events].sort((a, b) => a.title.localeCompare(b.title)).filter(e => !o.picked.includes(e.id)).map(e => A.btn(esc(e.title), 'timeline-pick', e.id, 'btn quiet')).join('')}</div><div class="row end">${A.btn(t('retry'), 'timeline-quiz', s.id, 'text-btn')}${A.btn(t('close'), 'timeline-stop', '', 'text-btn')}</div></section>`;
    }
    return `<div class="row">${A.btn(icon('plus') + t('addEvent'), 'event-new', s.id)}${events.length > 2 ? A.btn(t('orderEvents'), 'timeline-quiz', s.id, 'btn quiet') : ''}</div>${events.length ? `<section class="card"><ol class="timeline">${events.map(e => `<li><b>${esc(e.when)}</b><span>${esc(e.title)}<small>${esc(e.detail || '')}</small></span>${del('events', e.id)}</li>`).join('')}</ol></section>` : A.empty(t('empty.timeline'))}`;
  };

  /* imagen con rótulos tapados */
  act['occlusion-new'] = subject => A.form(t('addImage'), [{ n: 'title', l: t('name'), req: true }, { n: 'file', l: t('image'), type: 'file', accept: 'image/*', req: true }, { n: 'topic', l: t('topic'), type: 'select', o: A.topicOptions(subject) }], async v => {
    let file; try { file = await A.attach(v.file); } catch { return t('fileTooBig'); }
    const m = A.add('materials', { subject, topic: v.topic, title: v.title, type: 'image', occlusion: [], ...file }); A.ui.occ = { id: m.id, mode: 'edit' };
  });
  act['occ-open'] = ref => { const [id, mode] = ref.split(':'); A.ui.occ = { id, mode, shown: [] }; A.render(); };
  act['occ-reveal'] = i => { A.ui.occ.shown.push(Number(i)); A.render(); };
  act['occ-del'] = i => { const m = find('materials', A.ui.occ.id); m.occlusion.splice(Number(i), 1); A.touch(m); A.commit(); };
  const occlusion = s => {
    const list = A.data.materials.filter(m => m.subject === s.id && m.occlusion), cur = list.find(m => m.id === A.ui.occ?.id);
    const stage = cur ? `<section class="card"><header class="row between"><h2>${esc(cur.title)}</h2><span class="row">${A.btn(t('editLabels'), 'occ-open', cur.id + ':edit', 'text-btn')}${A.btn(t('study'), 'occ-open', cur.id + ':study', 'text-btn')}</span></header><p class="mute">${t(A.ui.occ.mode === 'edit' ? 'occHelpEdit' : 'occHelpStudy')}</p>
      <div class="occ" data-occ="${esc(cur.id)}"><img data-file="${esc(cur.fileId)}" alt="${esc(cur.title)}">${cur.occlusion.map((o, i) => { const hidden = A.ui.occ.mode === 'study' && !A.ui.occ.shown.includes(i); return `<button type="button" class="${hidden ? 'hide' : ''}" style="left:${Number(o.x)}%;top:${Number(o.y)}%" data-a="${A.ui.occ.mode === 'edit' ? 'occ-del' : 'occ-reveal'}" data-id="${i}">${hidden ? i + 1 : esc(o.label)}</button>`; }).join('')}</div></section>` : '';
    return `<div class="row">${A.btn(icon('plus') + t('addImage'), 'occlusion-new', s.id)}</div>${stage}${list.length ? `<section class="card"><ul class="list">${list.map(m => `<li><span class="grow">${A.btn(esc(m.title), 'occ-open', m.id + ':study', 'text-btn')}<small>${t('nLabels', { n: m.occlusion.length })}</small></span>${del('materials', m.id)}</li>`).join('')}</ul></section>` : A.empty(t('empty.occlusion'))}`;
  };

  /* oferta y demanda */
  const market = s => {
    const m = A.ui.market ||= { d: 0, s: 0 };
    return `<section class="card"><h2>${t('tool.market')}</h2><div class="grid two"><div data-market></div><div>
      <label class="field"><span>${t('demandShift')}</span><input type="range" min="-30" max="30" value="${m.d}" data-shift="d"></label>
      <label class="field"><span>${t('supplyShift')}</span><input type="range" min="-30" max="30" value="${m.s}" data-shift="s"></label>
      <p data-eq class="feedback" role="status"></p><p class="mute">${t('marketPrompt')}</p>${A.btn(t('explainIt'), 'feynman-new', s.id, 'btn quiet')}</div></div></section>`;
  };
  const drawMarket = root => {
    const m = A.ui.market, out = root.querySelector('[data-market]'); if (!out) return;
    /* demanda P = 90 + d - Q ; oferta P = 10 - s + Q */
    const q = (80 + m.d + m.s) / 2, p = 90 + m.d - q, X = v => 30 + v * 2.4, Y = v => 230 - v * 2;
    const line = (cls, a, b) => `<line class="${cls}" x1="${X(0)}" y1="${Y(a)}" x2="${X(100)}" y2="${Y(b)}"/>`;
    out.innerHTML = `<svg class="market" viewBox="0 0 280 260" role="img" aria-label="${esc(t('tool.market'))}"><defs><clipPath id="mk"><rect x="30" y="20" width="240" height="210"/></clipPath></defs><path class="axis" d="M30 20V230H270"/><text x="8" y="26">P</text><text x="262" y="246">Q</text><g clip-path="url(#mk)">${line('ghost', 90, -10)}${line('ghost', 10, 110)}${line('demand', 90 + m.d, -10 + m.d)}${line('supply', 10 - m.s, 110 - m.s)}</g><circle cx="${X(q)}" cy="${Y(p)}" r="5"/><path class="drop" d="M30 ${Y(p)}H${X(q)}V230"/><text x="${X(98)}" y="${Math.max(30, Y(-8 + m.d) - 6)}" class="demand">D</text><text x="${X(96)}" y="${Math.max(30, Y(106 - m.s))}" class="supply">S</text></svg>`;
    root.querySelector('[data-eq]').textContent = t('equilibrium', { p: Math.round(p), q: Math.round(q), dp: Math.round(p - 50), dq: Math.round(q - 40) });
  };

  /* vocabulario */
  act['vocab-new'] = subject => A.form(t('addWords'), [{ n: 'pairs', l: t('wordPairs'), type: 'textarea', rows: 8, req: true, hint: t('wordPairsHint') }, { n: 'voice', l: t('voiceLang'), type: 'select', o: [['en-US', 'English'], ['pt-BR', 'Português'], ['fr-FR', 'Français'], ['it-IT', 'Italiano'], ['de-DE', 'Deutsch'], ['es-ES', 'Español'], ['ja-JP', '日本語']], v: find('subjects', subject).voice || 'en-US' }, { n: 'reverse', l: t('alsoReverse'), type: 'checkbox', v: true }], v => {
    const pairs = v.pairs.split('\n').map(l => l.split(/\s*(?:=|;|\t| - )\s*/)).filter(p => p.length >= 2 && p[0] && p[1]);
    if (!pairs.length) return t('wordPairsHint');
    for (const [a, b] of pairs.slice(0, 300)) { A.add('cards', { subject, front: a, back: b, due: Date.now(), vocab: true }); if (v.reverse) A.add('cards', { subject, front: b, back: a, due: Date.now() }); }
    const s = find('subjects', subject); s.voice = v.voice; A.touch(s);
  });
  act.say = id => { const c = find('cards', id); A.speak(c.front, find('subjects', c.subject)?.voice); };
  const vocab = s => { const words = A.data.cards.filter(c => c.subject === s.id); return `<div class="row">${A.btn(icon('plus') + t('addWords'), 'vocab-new', s.id)}${words.length ? A.btn(t('reviewNow', { n: K.dueCards(A.data, Date.now(), s.id).length }), 'cards-due', s.id, 'btn quiet') : ''}</div>${words.length ? `<section class="card"><ul class="list">${words.slice(0, 300).map(c => `<li>${A.btn(t('listen'), 'say', c.id, 'text-btn')}<span class="grow"><b>${esc(c.front)}</b><small>${esc(c.back)}</small></span>${del('cards', c.id)}</li>`).join('')}</ul></section>` : A.empty(t('empty.vocab'))}`; };

  const feynman = s => `<div class="row">${A.btn(icon('plus') + t('feynman'), 'feynman-new', s.id)}</div><p class="mute">${esc(A.pick(P.METHOD.feynman[1]))}</p>${A.noteList(A.data.notes.filter(n => n.subject === s.id && n.type === 'feynman'))}`;

  const TOOL = { feynman, formulas: s => sheet(s, 'formulas'), snippets: s => sheet(s, 'snippets'), cases: s => sheet(s, 'cases'), timeline, occlusion, market, vocab };
  A.subjectTabs.tool = s => TOOL[P.TYPE[s.type || 'general'].tool](s);
  A.mounts.s = root => {
    drawMarket(root);
    root.querySelectorAll('[data-shift]').forEach(el => el.addEventListener('input', () => { A.ui.market[el.dataset.shift] = Number(el.value); drawMarket(root); }));
    root.querySelectorAll('img[data-file]').forEach(async img => { const blob = await g.KLStore.getFile(img.dataset.file); if (blob) img.src = URL.createObjectURL(blob); else img.alt = t('fileMissing'); });
    const stage = root.querySelector('.occ img');
    stage?.addEventListener('click', e => {
      if (A.ui.occ.mode !== 'edit') return;
      const box = stage.getBoundingClientRect(), x = Math.round((e.clientX - box.left) / box.width * 1000) / 10, y = Math.round((e.clientY - box.top) / box.height * 1000) / 10;
      const m = find('materials', A.ui.occ.id);
      A.form(t('labelName'), [{ n: 'label', l: t('name'), req: true }], v => { m.occlusion.push({ x, y, label: v.label.slice(0, 80) }); A.touch(m); });
    });
  };
})(self);
