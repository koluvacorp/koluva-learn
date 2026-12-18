'use strict';
// Genera los cursos de banderas y capitales. Uso: node tools/build-explora-geo.cjs <node_modules con flag-icons, world-countries, iso-3166-1>
const fs = require('node:fs'), path = require('node:path');
const root = path.resolve(__dirname, '..'), mods = path.resolve(process.argv[2] || path.join(root, 'node_modules'));
const G = require('./explora-src/geo.cjs');
const world = require(path.join(mods, 'world-countries'));
const iso = require(path.join(mods, 'iso-3166-1')).all();
const LANGS = ['es', 'en', 'pt', 'fr'];
const names = Object.fromEntries(LANGS.map(l => [l, new Intl.DisplayNames([l], { type: 'region' })]));
const nameOf = code => LANGS.map(l => G.NAME_FIX[l][code] || names[l].of(code));
// 193 miembros de la ONU + Santa Sede (independientes en la fuente) + Palestina
const list = world.filter(c => c.independent || c.cca2 === 'PS').sort((a, b) => a.cca2.localeCompare(b.cca2));
const sub = c => c.subregion || c.region;
const likeOf = code => [...new Set(G.LOOKALIKE.filter(g => g.includes(code)).flat())].filter(x => x !== code && list.some(c => c.cca2 === x));
const REGION = { Africa: ['África', 'Africa', 'África', 'Afrique'], Americas: ['América', 'Americas', 'América', 'Amérique'], Asia: ['Asia', 'Asia', 'Ásia', 'Asie'], Europe: ['Europa', 'Europe', 'Europa', 'Europe'], Oceania: ['Oceanía', 'Oceania', 'Oceania', 'Océanie'] };
const sections = Object.keys(REGION).map(id => ({ id, name: REGION[id] }));
const capitals = Object.fromEntries(G.CAPITALS.trim().split('\n').map(l => { const [c, ...v] = l.split('|'); return [c, v]; }));

const flagDir = path.join(root, 'www', 'explora', 'flags');
for (const f of fs.readdirSync(flagDir)) if (f.endsWith('.svg')) fs.unlinkSync(path.join(flagDir, f));
const flags = list.map(c => {
  const code = c.cca2, id = code.toLowerCase();
  fs.copyFileSync(path.join(mods, 'flag-icons', 'flags', '4x3', id + '.svg'), path.join(flagDir, id + '.svg'));
  const like = likeOf(code).map(x => 'fl:' + x);
  return { id: 'fl:' + code, k: 'flag', s: c.region, g: sub(c), img: `explora/flags/${id}.svg`, q: ['¿De qué país es esta bandera?', 'Which country is this flag?', 'De que país é esta bandeira?', 'De quel pays est ce drapeau ?'], a: nameOf(code), ...(G.NAME_ALT[code] && { alt: G.NAME_ALT[code] }), ...(like.length && { like }) };
});
const caps = [];
for (const c of list) {
  const code = c.cca2, name = nameOf(code);
  if (!G.NO_CAPITAL.includes(code)) {
    const en = code === 'ZA' ? 'Pretoria' : c.capital[0].replace('Washington D.C.', 'Washington, D.C.').replace('City of San Marino', 'San Marino');
    const loc = capitals[code];
    caps.push({ id: 'cap:' + code, k: 'capital', s: c.region, g: sub(c), q: name, a: loc ? [loc[0], en, loc[1], loc[2]] : en, ...(G.ALT[code] && { alt: G.ALT[code] }), ...(G.NOTES[code] && { n: G.NOTES[code] }) });
  }
  if (!G.TRANSCONTINENTAL.includes(code)) caps.push({ id: 'con:' + code, k: 'continent', s: c.region, g: 'continent', q: name, a: REGION[c.region], x: Object.keys(REGION).filter(r => r !== c.region).map(r => REGION[r]) });
}
const write = (id, course) => fs.writeFileSync(path.join(root, 'www', 'explora', 'data', id + '.js'), `/* Generado por tools/build-explora-geo.cjs. No editar a mano. */\n(globalThis.KLXDATA ||= {})['${id}'] = ${JSON.stringify(course).replace(/\},\{"id"/g, '},\n{"id"')};\n`);
write('flags', { id: 'flags', src: 'ISO 3166-1; flag-icons (MIT); nombres: Unicode CLDR', sections, items: flags });
write('capitals', { id: 'capitals', src: 'world-countries (ODbL, mledoze/countries); ISO 3166-1; nombres: Unicode CLDR', sections, items: caps });
fs.writeFileSync(path.join(root, 'tools', 'explora-src', 'iso3166.json'), JSON.stringify(iso.map(x => x.alpha2)));
fs.writeFileSync(path.join(root, 'tools', 'explora-src', 'capitals-source.json'), JSON.stringify(Object.fromEntries(list.map(c => [c.cca2, c.capital]))));
console.log(`banderas ${flags.length}, capitales/continentes ${caps.length}`);
