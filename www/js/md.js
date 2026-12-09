/* Markdown + LaTeX + diagramas + gráficos, siempre saneado: el contenido puede venir de una IA o de un archivo ajeno. */
(function (g) {
  'use strict';
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const slug = s => 'h-' + g.KL.norm(s).replace(/[^a-z0-9]+/g, '-').slice(0, 60);

  /** Bloque ```chart: "Título: etiqueta=valor, …" (barras). */
  function chart(src) {
    const rows = src.split('\n').filter(Boolean).map(line => {
      const [title, rest] = line.includes(':') ? [line.slice(0, line.indexOf(':')), line.slice(line.indexOf(':') + 1)] : ['', line];
      const pts = rest.split(',').map(p => p.split('=')).filter(p => p.length === 2 && Number.isFinite(Number(p[1]))).map(p => [p[0].trim(), Number(p[1])]);
      return { title: title.trim(), pts };
    }).filter(r => r.pts.length);
    return rows.map(r => {
      const max = Math.max(1, ...r.pts.map(p => Math.abs(p[1]))), w = r.pts.length * 56;
      return `<figure class="md-chart"><figcaption>${esc(r.title)}</figcaption><svg viewBox="0 0 ${w} 130" style="max-width:${w * 1.4}px" role="img" aria-label="${esc(r.title + ' ' + r.pts.map(p => p.join(' ')).join(', '))}">${r.pts.map(([l, v], i) => { const h = Math.abs(v) / max * 88; return `<rect x="${i * 56 + 10}" y="${104 - h}" width="36" height="${h}" rx="5"/><text x="${i * 56 + 28}" y="${99 - h}" text-anchor="middle">${esc(v)}</text><text x="${i * 56 + 28}" y="120" text-anchor="middle">${esc(l)}</text>`; }).join('')}</svg></figure>`;
    }).join('');
  }

  function render(source) {
    const math = [], blocks = [];
    // código primero (no tocar sus $), después fórmulas: marked no debe romper el LaTeX
    let text = String(source ?? '').replace(/```(\w*)\n([\s\S]*?)```|`[^`\n]*`/g, (m, lang, body) => { blocks.push({ m, lang, body }); return `\u0001B${blocks.length - 1}\u0001`; });
    text = text.replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|(?<![\\\w])\$(?!\s)([^$\n]+?)(?<!\s)\$(?!\d)/g, (m, a, b, c, d) => { math.push({ tex: a ?? b ?? c ?? d, display: a !== undefined || b !== undefined }); return `\u0001M${math.length - 1}\u0001`; });
    text = text.replace(/\[\[([^\]\n]+)\]\]/g, (m, title) => `<a href="#" data-a="wiki" data-id="${esc(title.trim())}">${esc(title.trim())}</a>`);
    text = text.replace(/\u0001B(\d+)\u0001/g, (m, i) => blocks[i].m);
    let html = g.DOMPurify.sanitize(g.marked.parse(text, { gfm: true, breaks: true }), { ADD_ATTR: ['data-a', 'data-id'], FORBID_TAGS: ['style', 'form', 'input', 'button'], FORBID_ATTR: ['style'] });
    html = html.replace(/<pre><code class="language-(mermaid|chart)">([\s\S]*?)<\/code><\/pre>/g, (m, kind, body) => {
      const raw = body.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
      return kind === 'chart' ? chart(raw) : `<div class="md-mermaid">${esc(raw)}</div>`;
    });
    html = html.replace(/<h([1-3])>([\s\S]*?)<\/h\1>/g, (m, n, t) => `<h${n} id="${slug(t.replace(/<[^>]+>/g, ''))}">${t}</h${n}>`);
    return `<div class="md">${html.replace(/\u0001M(\d+)\u0001/g, (m, i) => { try { return g.katex.renderToString(math[i].tex, { displayMode: math[i].display, throwOnError: false, trust: false }); } catch { return esc(math[i].tex); } })}</div>`;
  }

  const headings = source => String(source ?? '').replace(/```[\s\S]*?```/g, '').split('\n').map(l => l.match(/^(#{1,3})\s+(.+)$/)).filter(Boolean).map(m => ({ level: m[1].length, text: m[2].replace(/[*_`$]/g, ''), id: slug(m[2].replace(/[*_`]/g, '')) }));

  let loading;
  async function diagrams(root) {
    const nodes = root.querySelectorAll('.md-mermaid:not([data-done])'); if (!nodes.length) return;
    loading ||= new Promise((res, rej) => { const s = document.createElement('script'); s.src = 'vendor/mermaid.min.js'; s.onload = res; s.onerror = () => { loading = null; rej(Error('mermaid')); }; document.head.append(s); });
    try { await loading; } catch { return; }
    g.mermaid.initialize({ startOnLoad: false, securityLevel: 'strict', theme: document.documentElement.dataset.theme === 'dark' ? 'dark' : 'neutral' });
    let n = 0;
    for (const node of nodes) {
      node.dataset.done = '1';
      try { const { svg } = await g.mermaid.render('mm' + Date.now() + (n++), node.textContent); node.innerHTML = svg; } catch { node.classList.add('md-bad'); }
    }
  }
  g.KLMd = { render, headings, diagrams, esc };
})(self);
