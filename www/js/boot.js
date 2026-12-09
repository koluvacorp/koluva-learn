/* Arranque: carga datos, escucha eventos, PWA, actualizaciones y avisos. */
(function (g) {
  'use strict';
  const A = g.A, K = g.KL, H = g.learnHost || null, t = A.t, $ = s => document.querySelector(s);

  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]');
    if (el && !(el.tagName === 'A' && el.getAttribute('href') !== '#' && el.dataset.a !== 'unit-new')) { e.preventDefault(); A.actions[el.dataset.a]?.(el.dataset.id || ''); return; }
    const link = e.target.closest('.md a[href]');
    if (link && !link.getAttribute('href').startsWith('#')) { e.preventDefault(); A.openUrl(link.href); }
  });
  document.addEventListener('submit', e => { const kind = e.target.dataset.form; if (!kind) return; e.preventDefault(); A.submits[kind]?.(e.target); });
  document.addEventListener('change', e => {
    const el = e.target;
    if (el.dataset.change) A.changes[el.dataset.change]?.(el.dataset.id, el);
    else if (el.dataset.import) { A.imports[el.dataset.import](el.files[0], el.dataset.id); }
    else if (el.dataset.bind && el.tagName === 'SELECT') bind(el);
  });
  function bind(el) { const [a, b] = el.dataset.bind.split('.'); if (b) (A.ui[a] ||= {})[b] = el.value; else A.ui[a] = el.value; A.render(); const next = $(`[data-bind="${el.dataset.bind}"]`); next?.focus(); if (next?.type === 'search') next.setSelectionRange(next.value.length, next.value.length); }
  document.addEventListener('input', e => { if (e.target.dataset.bind && e.target.type === 'search') bind(e.target); });
  document.addEventListener('keydown', e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); A.go('library'); setTimeout(() => $('[data-search]')?.focus()); return; }
    if (typing || $('dialog[open]') || A.ui.run?.kind !== 'cards' || A.path()[0] !== 'run') return;
    if (e.key === ' ' && !A.ui.run.shown) { e.preventDefault(); A.actions.flip(); }
    else if (A.ui.run.shown && '1234'.includes(e.key)) A.actions.rate(['again', 'hard', 'good', 'easy'][e.key - 1]);
  });

  /* apuntes con imágenes propias */
  new MutationObserver(() => { if (document.querySelector('main .md img[src^="https://file.koluva/"]')) A.hydrateImages($('main')); }).observe($('main'), { childList: true, subtree: true });

  /* instalar como app (PWA) */
  let installEvent = null;
  g.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvent = e; if (A.path()[0] === 'settings') A.render(); });
  A.actions.install = async () => { if (!installEvent) return; await installEvent.prompt(); installEvent = null; A.render(); };

  /* actualizaciones de la app de Windows */
  const up = { status: '', version: '', pct: 0 };
  async function checkUpdate(silent) {
    try { const r = await H.update.check(); up.status = r.status; up.version = r.manifest?.version || ''; if (r.status === 'available') { up.manifest = r.manifest; A.toast(t('updateAvailable', { v: up.version })); } }
    catch { up.status = silent ? '' : 'failed'; }
    if (A.path()[0] === 'settings') A.render();
  }
  A.actions['update-check'] = () => checkUpdate(false);
  A.actions['update-install'] = async () => {
    try { up.status = 'downloading'; A.render(); H.update.onProgress(p => { up.pct = p.pct; const el = $('[data-pct]'); if (el) el.textContent = p.pct + '%'; }); await H.update.download(up.manifest); await A.flush(); await H.update.install(); }
    catch { up.status = 'failed'; A.render(); }
  };
  A.platformCard = () => {
    if (H) return `<section class="card"><h2>${t('updates')}</h2><p>Koluva Learn ${A.esc(H.version)}</p><p class="mute">${up.status === 'current' ? t('upToDate') : up.status === 'available' ? t('updateAvailable', { v: A.esc(up.version) }) : up.status === 'downloading' ? `${t('downloading')} <span data-pct>${up.pct}%</span>` : up.status === 'failed' || up.status === 'unpublished' ? t('updateFailed') : ''}</p><div class="row">${up.status === 'available' ? A.btn(t('installRestart'), 'update-install') : A.btn(t('checkUpdates'), 'update-check', '', 'btn quiet')}</div></section>`;
    return `<section class="card"><h2>${t('getApp')}</h2><p class="mute">${t('getAppText')}</p><div class="row">${installEvent ? A.btn(t('installPwa'), 'install') : ''}<a class="btn quiet" href="/learn#descargar">${t('downloadWindows')}</a></div><p class="mute">${t('iosHint')}</p></section>`;
  };

  /* aviso diario de repasos y exámenes (una vez por día) */
  function dailyNotice() {
    if (!A.data.settings.notify || !g.Notification || Notification.permission !== 'granted') return;
    const today = K.dateKey(new Date()); try { if (localStorage.getItem('koluva_learn_notice') === today) return; } catch { return; }
    const due = K.dueCards(A.data).length, soon = A.data.exams.filter(x => !x.done && x.date && x.date.slice(0, 10) >= today && new Date(x.date.slice(0, 10) + 'T00:00') - Date.now() < 3 * K.DAY);
    const parts = []; if (due) parts.push(t('cardsDue', { n: due })); for (const x of soon.slice(0, 3)) parts.push(`${x.title}: ${A.date(x.date)}`);
    if (!parts.length) return;
    try { const n = new Notification('Koluva Learn', { body: parts.join('\n') }); n.onclick = () => { g.focus(); A.go(due ? 'review' : 'plan'); }; localStorage.setItem('koluva_learn_notice', today); } catch { /* sin constructor en móviles */ }
  }

  async function start() {
    /* la app de Windows pide acá el acceso con Google: la vuelta la maneja /book/auth/callback */
    const desktop = !H && /^\?desktop-google=([A-Za-z0-9_-]{43})\.([A-Za-z0-9_-]{43})$/.exec(location.search);
    if (desktop) {
      sessionStorage.removeItem('koluva_book_google_verifier'); sessionStorage.removeItem('koluva_google_app');
      document.cookie = `koluva_g_app=learn.${desktop[2]}; Max-Age=600; Path=/; Secure; SameSite=Lax`;
      location.replace('/api/book/auth/google?code_challenge=' + desktop[1]); return;
    }
    A.data = await g.KLStore.load();
    A.applyPrefs();
    A.render();
    if (A.data.settings.opening && document.documentElement.dataset.motion !== 'off') g.KolivaIntro?.play({ iso: 'assets/koluva-learn-isotipo-white.svg', pattern: 'assets/koluva-isotipo-pattern.svg', color: '#C8102E', duration: 2000 });
    g.addEventListener('hashchange', () => A.render());
    g.addEventListener('beforeunload', () => { A.flush(); });
    document.addEventListener('visibilitychange', () => { if (document.hidden) A.flush(); else A.sync.now(); });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => A.applyPrefs());
    A.sync.now();
    dailyNotice();
    if (H) { H.win.onState(max => document.body.classList.toggle('maximized', max)); setTimeout(() => checkUpdate(true), 4000); setInterval(() => checkUpdate(true), 6 * 3600e3); }
    else if ('serviceWorker' in navigator && location.protocol === 'https:' || location.hostname === 'localhost') navigator.serviceWorker?.register('sw.js').catch(() => {});
  }
  if (H) { document.body.classList.add('desktop'); document.querySelectorAll('[data-win]').forEach(b => { b.onclick = () => H.win.cmd(b.dataset.win); }); }
  start();
})(self);
