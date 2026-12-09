/* Guardado: en Windows, archivo con copia .bak; en la web, localStorage. Los adjuntos van a IndexedDB en las dos. */
(function (g) {
  'use strict';
  const KEY = 'koluva_learn_v2', OLD = 'koluva_learn_v1', H = g.learnHost || null;
  let db;
  const open = () => db || (db = new Promise((res, rej) => { const r = indexedDB.open('koluva-learn', 1); r.onupgradeneeded = () => r.result.createObjectStore('files'); r.onsuccess = () => res(r.result); r.onerror = () => { db = null; rej(r.error); }; }));
  const tx = async (mode, run) => { const d = await open(); return new Promise((res, rej) => { const t = d.transaction('files', mode), req = run(t.objectStore('files')); t.oncomplete = () => res(req.result); t.onerror = t.onabort = () => rej(t.error); }); };

  const read = text => { try { const v = JSON.parse(text); return v && v.version === 2 ? v : null; } catch { return null; } };

  g.KLStore = {
    host: H,
    async load() {
      const raw = H ? await H.load() : localStorage.getItem(KEY);
      let data = raw && read(raw);
      if (!data && H) data = read(await H.loadBak());
      if (data) return g.KL.normalize(data);
      // si había algo guardado pero no se puede leer, se conserva aparte antes de seguir
      if (raw) localStorage.setItem(KEY + '_corrupt', raw);
      try { const old = JSON.parse(localStorage.getItem(OLD)); if (old?.version === 1) return g.KL.migrateV1(old); } catch { /* sin datos previos */ }
      return g.KL.blank();
    },
    async save(data) {
      const text = JSON.stringify(data);
      if (H) await H.save(text); else localStorage.setItem(KEY, text);
    },
    putFile: (id, blob) => tx('readwrite', s => s.put(blob, id)),
    getFile: id => tx('readonly', s => s.get(id)),
    delFile: id => tx('readwrite', s => s.delete(id)),
    async allFiles(ids) {
      const out = {};
      for (const id of ids) { const b = await this.getFile(id); if (b) out[id] = await new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(r.error); r.readAsDataURL(b); }); }
      return out;
    },
    async restoreFiles(files) {
      for (const [id, url] of Object.entries(files || {})) {
        const m = /^data:([\w.+/-]*)(?:;[^,;]*)*;base64,([A-Za-z0-9+/=]*)$/.exec(String(url)); if (!m) continue;
        const bin = atob(m[2]), bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        await this.putFile(id, new Blob([bytes], { type: m[1] }));
      }
    },
  };
})(self);
