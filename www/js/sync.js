/* Cuenta Koluva (la misma de Book) y sincronización opcional. Sin cuenta, la app funciona igual. */
(function (g) {
  'use strict';
  const A = g.A, K = g.KL, H = g.learnHost || null;
  const SESSION = H ? 'koluva_learn_session' : 'koluva_book_session', META = 'koluva_learn_sync';
  const readJson = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch { return null; } };
  let session = readJson(SESSION), meta = readJson(META) || {}, timer, running = false, again = false;
  const S = A.sync = { status: 'idle', email: meta.email || '' };

  const store = () => { try { session ? localStorage.setItem(SESSION, JSON.stringify(session)) : localStorage.removeItem(SESSION); localStorage.setItem(META, JSON.stringify(meta)); } catch { /* sin espacio */ } };
  const setStatus = status => { S.status = status; const el = document.querySelector('[data-sync]'); if (el) el.textContent = A.t('sync.' + status); };

  async function call(method, path, body, token) {
    if (H) return H.api(method, path, body, token);
    const headers = { 'Content-Type': 'application/json' }; if (token) headers.Authorization = 'Bearer ' + token;
    const r = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
    return { status: r.status, body: await r.json().catch(() => null) };
  }
  /** Llamada con sesión: renueva el token una vez si venció. */
  async function authed(method, path, body) {
    if (!session) return { status: 401, body: null };
    let r = await call(method, path, body, session.access_token);
    if (r.status === 401 && session.refresh_token) {
      const renewed = await call('POST', '/api/book/auth/refresh', { refresh_token: session.refresh_token });
      if (renewed.status === 200 && renewed.body?.access_token) { session = { access_token: renewed.body.access_token, refresh_token: renewed.body.refresh_token || session.refresh_token }; store(); r = await call(method, path, body, session.access_token); }
      else if (renewed.status === 400 || renewed.status === 401) { session = null; store(); }
    }
    return r;
  }
  S.signedIn = () => !!session;

  async function runSync() {
    const remote = await authed('GET', '/api/learn/state');
    if (remote.status === 401) return setStatus('signedOut');
    if (remote.status !== 200) return setStatus(remote.status === 404 || remote.status === 503 ? 'unavailable' : 'error');
    let { rev, data, user, email, consent } = remote.body;
    S.email = meta.email = email || '';
    if (!consent && !(await askConsent())) return;
    if (meta.user && meta.user !== user && (A.data.subjects.length || A.data.cards.length)) {
      const mine = await A.confirm(A.t('otherAccount'), A.t('mergeData'));
      if (!mine) { A.data = data ? K.normalize(data) : K.blank(); }
    }
    meta.user = user; store();
    for (let attempt = 0; attempt < 4; attempt++) {
      const stamp = A.data.upd, merged = data ? K.merge(A.data, data) : K.normalize(A.data);
      const put = await authed('PUT', '/api/learn/state', { rev, data: merged });
      if (put.status === 409) { ({ rev, data } = put.body); continue; }
      if (put.status === 413) return setStatus('tooBig');
      if (put.status !== 200) return setStatus('error');
      const changedHere = A.data.upd !== stamp;
      const before = JSON.stringify(A.data);
      A.data = changedHere ? K.merge(A.data, merged) : merged;
      if (changedHere) again = true;
      await A.flush();
      meta.last = Date.now(); store(); setStatus('ok');
      // no se vuelve a dibujar mientras la persona escribe
      if (before !== JSON.stringify(A.data) && !document.querySelector('dialog[open]') && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) A.render();
      return;
    }
    setStatus('error');
  }
  S.now = async () => {
    if (!session) return setStatus('signedOut');
    if (running) { again = true; return; }
    if (navigator.onLine === false) return setStatus('offline');
    running = true; setStatus('syncing');
    try { await runSync(); } catch { setStatus('offline'); }
    running = false;
    if (again) { again = false; S.soon(); }
  };
  S.soon = () => { if (!session) return; clearTimeout(timer); timer = setTimeout(S.now, 4000); };

  function askConsent() {
    return new Promise(resolve => {
      let done = false;
      const d = A.modal(`<div class="dlg"><h2>${A.t('consentTitle')}</h2><label class="check"><input type="checkbox" data-accept><span>${A.t('consentText')} <button type="button" class="text-btn" data-legal="terminos">${A.t('terms')}</button> · <button type="button" class="text-btn" data-legal="privacidad">${A.t('privacy')}</button></span></label><div class="row end"><button type="button" class="btn quiet" data-out>${A.t('signOut')}</button><button type="button" class="btn" data-ok disabled>${A.t('continueLabel')}</button></div></div>`);
      const ok = d.querySelector('[data-ok]');
      d.querySelector('[data-accept]').onchange = e => { ok.disabled = !e.target.checked; };
      d.querySelectorAll('[data-legal]').forEach(b => { b.onclick = () => A.openUrl('https://koluva.com/legal/' + b.dataset.legal); });
      ok.onclick = async () => { const r = await authed('POST', '/api/account/consent', { accept: true, app: 'web' }); if (r.status !== 200) return A.toast(A.t('sync.error'), true); done = true; d.close(); resolve(true); };
      d.querySelector('[data-out]').onclick = () => { d.close(); S.signOut(); };
      d.addEventListener('close', () => { if (!done) resolve(false); });
    });
  }

  const message = (r, fallback) => r.body?.error || A.t(fallback);
  S.password = async (mode, email, password, accepted) => {
    let r;
    try { r = await call('POST', `/api/book/auth/${mode}`, mode === 'signup' ? { email, password, accepted } : { email, password }); }
    catch { return A.t('noConnection'); }
    if (r.status >= 300) return message(r, 'authError');
    if (!r.body?.access_token) return A.t('checkMail');
    S.adopt(r.body); return '';
  };
  S.recover = async email => { try { const r = await call('POST', '/api/book/auth/recover', { email }); return r.status < 300 ? '' : message(r, 'authError'); } catch { return A.t('noConnection'); } };
  S.resend = async email => { try { await call('POST', '/api/book/auth/resend', { email }); } catch { /* sin red */ } };
  S.adopt = tokens => { session = { access_token: tokens.access_token, refresh_token: tokens.refresh_token }; store(); S.now().then(() => A.render()); A.render(); };
  S.signOut = async () => { try { await authed('POST', '/api/book/auth/logout', {}); } catch { /* sin red: igual se cierra acá */ } session = null; S.email = meta.email = ''; store(); setStatus('signedOut'); A.render(); };
  S.exportAccount = async () => { const r = await authed('GET', '/api/account/export'); if (r.status === 200) A.download('koluva-mis-datos.json', r.body); else A.toast(message(r, 'sync.error'), true); };

  const b64 = bytes => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  S.google = async () => {
    if (H) { const r = await H.google(); if (r?.error) A.toast(A.t('googleError'), true); return; }
    const verifier = b64(crypto.getRandomValues(new Uint8Array(32))), challenge = b64(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
    sessionStorage.setItem('koluva_book_google_verifier', verifier);
    sessionStorage.setItem('koluva_google_app', 'learn');
    location.assign('/api/book/auth/google?code_challenge=' + encodeURIComponent(challenge));
  };

  H?.onAuth(r => { if (r?.access_token) { S.adopt(r); A.toast(A.t('signedInOk')); } else A.toast(A.t('googleError'), true); });
  g.addEventListener('online', () => S.now());
  g.addEventListener('storage', e => { if (e.key === SESSION) { session = readJson(SESSION); if (session) S.now(); } });
})(self);
