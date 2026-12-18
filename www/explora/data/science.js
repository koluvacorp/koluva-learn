/* Ciencia: elementos cotejados con Wikidata; sistema solar y cuerpo humano con Wikipedia (es), 2026-12-18. */
(function () {
  'use strict';
  // símbolo|es|en|pt|fr, en orden de número atómico (IUPAC 2016, 118 elementos)
  const EL = `H|Hidrógeno|Hydrogen|Hidrogênio|Hydrogène
He|Helio|Helium|Hélio|Hélium
Li|Litio|Lithium|Lítio|Lithium
Be|Berilio|Beryllium|Berílio|Béryllium
B|Boro|Boron|Boro|Bore
C|Carbono|Carbon|Carbono|Carbone
N|Nitrógeno|Nitrogen|Nitrogênio|Azote
O|Oxígeno|Oxygen|Oxigênio|Oxygène
F|Flúor|Fluorine|Flúor|Fluor
Ne|Neón|Neon|Neônio|Néon
Na|Sodio|Sodium|Sódio|Sodium
Mg|Magnesio|Magnesium|Magnésio|Magnésium
Al|Aluminio|Aluminium|Alumínio|Aluminium
Si|Silicio|Silicon|Silício|Silicium
P|Fósforo|Phosphorus|Fósforo|Phosphore
S|Azufre|Sulfur|Enxofre|Soufre
Cl|Cloro|Chlorine|Cloro|Chlore
Ar|Argón|Argon|Argônio|Argon
K|Potasio|Potassium|Potássio|Potassium
Ca|Calcio|Calcium|Cálcio|Calcium
Sc|Escandio|Scandium|Escândio|Scandium
Ti|Titanio|Titanium|Titânio|Titane
V|Vanadio|Vanadium|Vanádio|Vanadium
Cr|Cromo|Chromium|Cromo|Chrome
Mn|Manganeso|Manganese|Manganês|Manganèse
Fe|Hierro|Iron|Ferro|Fer
Co|Cobalto|Cobalt|Cobalto|Cobalt
Ni|Níquel|Nickel|Níquel|Nickel
Cu|Cobre|Copper|Cobre|Cuivre
Zn|Zinc|Zinc|Zinco|Zinc
Ga|Galio|Gallium|Gálio|Gallium
Ge|Germanio|Germanium|Germânio|Germanium
As|Arsénico|Arsenic|Arsênio|Arsenic
Se|Selenio|Selenium|Selênio|Sélénium
Br|Bromo|Bromine|Bromo|Brome
Kr|Kriptón|Krypton|Criptônio|Krypton
Rb|Rubidio|Rubidium|Rubídio|Rubidium
Sr|Estroncio|Strontium|Estrôncio|Strontium
Y|Itrio|Yttrium|Ítrio|Yttrium
Zr|Circonio|Zirconium|Zircônio|Zirconium
Nb|Niobio|Niobium|Nióbio|Niobium
Mo|Molibdeno|Molybdenum|Molibdênio|Molybdène
Tc|Tecnecio|Technetium|Tecnécio|Technétium
Ru|Rutenio|Ruthenium|Rutênio|Ruthénium
Rh|Rodio|Rhodium|Ródio|Rhodium
Pd|Paladio|Palladium|Paládio|Palladium
Ag|Plata|Silver|Prata|Argent
Cd|Cadmio|Cadmium|Cádmio|Cadmium
In|Indio|Indium|Índio|Indium
Sn|Estaño|Tin|Estanho|Étain
Sb|Antimonio|Antimony|Antimônio|Antimoine
Te|Telurio|Tellurium|Telúrio|Tellure
I|Yodo|Iodine|Iodo|Iode
Xe|Xenón|Xenon|Xenônio|Xénon
Cs|Cesio|Caesium|Césio|Césium
Ba|Bario|Barium|Bário|Baryum
La|Lantano|Lanthanum|Lantânio|Lanthane
Ce|Cerio|Cerium|Cério|Cérium
Pr|Praseodimio|Praseodymium|Praseodímio|Praséodyme
Nd|Neodimio|Neodymium|Neodímio|Néodyme
Pm|Prometio|Promethium|Promécio|Prométhium
Sm|Samario|Samarium|Samário|Samarium
Eu|Europio|Europium|Európio|Europium
Gd|Gadolinio|Gadolinium|Gadolínio|Gadolinium
Tb|Terbio|Terbium|Térbio|Terbium
Dy|Disprosio|Dysprosium|Disprósio|Dysprosium
Ho|Holmio|Holmium|Hólmio|Holmium
Er|Erbio|Erbium|Érbio|Erbium
Tm|Tulio|Thulium|Túlio|Thulium
Yb|Iterbio|Ytterbium|Itérbio|Ytterbium
Lu|Lutecio|Lutetium|Lutécio|Lutécium
Hf|Hafnio|Hafnium|Háfnio|Hafnium
Ta|Tantalio|Tantalum|Tântalo|Tantale
W|Wolframio|Tungsten|Tungstênio|Tungstène
Re|Renio|Rhenium|Rênio|Rhénium
Os|Osmio|Osmium|Ósmio|Osmium
Ir|Iridio|Iridium|Irídio|Iridium
Pt|Platino|Platinum|Platina|Platine
Au|Oro|Gold|Ouro|Or
Hg|Mercurio|Mercury|Mercúrio|Mercure
Tl|Talio|Thallium|Tálio|Thallium
Pb|Plomo|Lead|Chumbo|Plomb
Bi|Bismuto|Bismuth|Bismuto|Bismuth
Po|Polonio|Polonium|Polônio|Polonium
At|Astato|Astatine|Astato|Astate
Rn|Radón|Radon|Radônio|Radon
Fr|Francio|Francium|Frâncio|Francium
Ra|Radio|Radium|Rádio|Radium
Ac|Actinio|Actinium|Actínio|Actinium
Th|Torio|Thorium|Tório|Thorium
Pa|Protactinio|Protactinium|Protactínio|Protactinium
U|Uranio|Uranium|Urânio|Uranium
Np|Neptunio|Neptunium|Netúnio|Neptunium
Pu|Plutonio|Plutonium|Plutônio|Plutonium
Am|Americio|Americium|Amerício|Américium
Cm|Curio|Curium|Cúrio|Curium
Bk|Berkelio|Berkelium|Berquélio|Berkélium
Cf|Californio|Californium|Califórnio|Californium
Es|Einstenio|Einsteinium|Einstênio|Einsteinium
Fm|Fermio|Fermium|Férmio|Fermium
Md|Mendelevio|Mendelevium|Mendelévio|Mendélévium
No|Nobelio|Nobelium|Nobélio|Nobélium
Lr|Laurencio|Lawrencium|Laurêncio|Lawrencium
Rf|Rutherfordio|Rutherfordium|Rutherfórdio|Rutherfordium
Db|Dubnio|Dubnium|Dúbnio|Dubnium
Sg|Seaborgio|Seaborgium|Seabórgio|Seaborgium
Bh|Bohrio|Bohrium|Bóhrio|Bohrium
Hs|Hasio|Hassium|Hássio|Hassium
Mt|Meitnerio|Meitnerium|Meitnério|Meitnérium
Ds|Darmstadtio|Darmstadtium|Darmstádtio|Darmstadtium
Rg|Roentgenio|Roentgenium|Roentgênio|Roentgenium
Cn|Copernicio|Copernicium|Copernício|Copernicium
Nh|Nihonio|Nihonium|Nihônio|Nihonium
Fl|Flerovio|Flerovium|Fleróvio|Flérovium
Mc|Moscovio|Moscovium|Moscóvio|Moscovium
Lv|Livermorio|Livermorium|Livermório|Livermorium
Ts|Teneso|Tennessine|Tennesso|Tennesse
Og|Oganesón|Oganesson|Oganessônio|Oganesson`.split('\n').map(l => l.split('|'));

  const items = [];
  EL.forEach(([sym, ...names], i) => {
    const z = i + 1, g = 'p' + Math.min(6, Math.ceil(z / 20));
    const who = names;
    items.push({ id: 'sym:' + z, k: 'symbol', s: 'elements', g, q: who.map((n, l) => [`Símbolo químico de: ${n}`, `Chemical symbol of: ${n}`, `Símbolo químico de: ${n}`, `Symbole chimique de : ${n}`][l]), a: sym });
    items.push({ id: 'num:' + z, k: 'element', s: 'elements', g, y: z, e: names, q: [`¿Qué elemento tiene número atómico ${z}?`, `Which element has atomic number ${z}?`, `Que elemento tem número atômico ${z}?`, `Quel élément a le numéro atomique ${z} ?`], a: names });
  });

  // cada fila: id|grupo|pregunta es|en|pt|fr|respuesta es|en|pt|fr
  const rows = (s, src, text) => text.trim().split('\n').forEach(line => {
    const [id, k, ...v] = line.split('|');
    items.push({ id: s + ':' + id, k, s, q: v.slice(0, 4), a: v.slice(4, 8), src });
  });
  rows('solar', 'NASA Solar System Exploration', `
center|body|¿Qué estrella está en el centro del sistema solar?|Which star is at the centre of the solar system?|Que estrela fica no centro do sistema solar?|Quelle étoile est au centre du système solaire ?|El Sol|The Sun|O Sol|Le Soleil
first|planet|¿Cuál es el planeta más cercano al Sol?|Which planet is closest to the Sun?|Qual é o planeta mais próximo do Sol?|Quelle planète est la plus proche du Soleil ?|Mercurio|Mercury|Mercúrio|Mercure
hot|planet|¿Cuál es el planeta más caliente en su superficie?|Which planet has the hottest surface?|Qual planeta tem a superfície mais quente?|Quelle planète a la surface la plus chaude ?|Venus|Venus|Vênus|Vénus
big|planet|¿Cuál es el planeta más grande?|Which is the largest planet?|Qual é o maior planeta?|Quelle est la plus grande planète ?|Júpiter|Jupiter|Júpiter|Jupiter
red|planet|¿A qué planeta se lo llama el planeta rojo?|Which is known as the red planet?|Qual é chamado de planeta vermelho?|Quelle planète est surnommée la planète rouge ?|Marte|Mars|Marte|Mars
rings|planet|¿Qué planeta tiene los anillos más visibles?|Which planet has the most prominent rings?|Qual planeta tem os anéis mais visíveis?|Quelle planète a les anneaux les plus visibles ?|Saturno|Saturn|Saturno|Saturne
tilt|planet|¿Qué planeta gira casi acostado sobre su eje?|Which planet spins almost on its side?|Qual planeta gira quase deitado?|Quelle planète tourne presque couchée sur son axe ?|Urano|Uranus|Urano|Uranus
far|planet|¿Cuál es el planeta más lejano al Sol?|Which planet is farthest from the Sun?|Qual é o planeta mais distante do Sol?|Quelle planète est la plus éloignée du Soleil ?|Neptuno|Neptune|Netuno|Neptune
life|planet|¿Cuál es el tercer planeta desde el Sol?|Which is the third planet from the Sun?|Qual é o terceiro planeta a partir do Sol?|Quelle est la troisième planète à partir du Soleil ?|La Tierra|Earth|Terra|La Terre
titan|moon|¿Cuál es la luna más grande de Saturno?|What is Saturn's largest moon?|Qual é a maior lua de Saturno?|Quelle est la plus grande lune de Saturne ?|Titán|Titan|Titã|Titan
gany|moon|¿Cuál es la luna más grande del sistema solar?|What is the largest moon in the solar system?|Qual é a maior lua do sistema solar?|Quelle est la plus grande lune du système solaire ?|Ganimedes|Ganymede|Ganimedes|Ganymède
europa|moon|¿Qué luna de Júpiter tiene un océano bajo una corteza de hielo y lleva nombre de continente?|Which moon of Jupiter, named like a continent, hides an ocean under ice?|Qual lua de Júpiter, com nome de continente, esconde um oceano sob o gelo?|Quelle lune de Jupiter, au nom d'un continent, cache un océan sous la glace ?|Europa|Europa|Europa|Europe
phobos|moon|¿Cuál es la mayor de las dos lunas de Marte?|Which is the larger of Mars's two moons?|Qual é a maior das duas luas de Marte?|Quelle est la plus grande des deux lunes de Mars ?|Fobos|Phobos|Fobos|Phobos
pluto|planet|¿Qué planeta enano fue considerado planeta hasta 2006?|Which dwarf planet was classed as a planet until 2006?|Qual planeta anão era considerado planeta até 2006?|Quelle planète naine était classée planète jusqu'en 2006 ?|Plutón|Pluto|Plutão|Pluton
ceres|planet|¿Cuál es el planeta enano del cinturón de asteroides?|Which dwarf planet sits in the asteroid belt?|Qual planeta anão fica no cinturão de asteroides?|Quelle planète naine se trouve dans la ceinture d'astéroïdes ?|Ceres|Ceres|Ceres|Cérès
galaxy|body|¿En qué galaxia está el sistema solar?|Which galaxy contains the solar system?|Em qual galáxia está o sistema solar?|Dans quelle galaxie se trouve le système solaire ?|La Vía Láctea|The Milky Way|Via Láctea|La Voie lactée
olymp|body|¿Cómo se llama el mayor volcán de Marte?|What is the largest volcano on Mars called?|Como se chama o maior vulcão de Marte?|Comment s'appelle le plus grand volcan de Mars ?|Monte Olimpo|Olympus Mons|Monte Olimpo|Olympus Mons
kuiper|body|¿Cómo se llama el cinturón de cuerpos helados más allá de Neptuno?|What is the belt of icy bodies beyond Neptune called?|Como se chama o cinturão de corpos gelados além de Netuno?|Comment s'appelle la ceinture de corps glacés au-delà de Neptune ?|El cinturón de Kuiper|The Kuiper belt|O cinturão de Kuiper|La ceinture de Kuiper
light|number|¿Cuánto tarda aproximadamente la luz del Sol en llegar a la Tierra?|About how long does sunlight take to reach Earth?|Quanto tempo, aproximadamente, a luz do Sol leva até a Terra?|Combien de temps environ la lumière du Soleil met-elle pour atteindre la Terre ?|8 minutos|8 minutes|8 minutos|8 minutes
count|number|¿Cuántos planetas tiene el sistema solar?|How many planets are in the solar system?|Quantos planetas tem o sistema solar?|Combien de planètes compte le système solaire ?|8|8|8|8
year|number|¿Cuánto tarda la Tierra en dar una vuelta al Sol?|How long does Earth take to orbit the Sun?|Quanto a Terra leva para dar uma volta no Sol?|Combien de temps la Terre met-elle pour faire le tour du Soleil ?|365 días y cerca de 6 horas|365 days and about 6 hours|365 dias e cerca de 6 horas|365 jours et environ 6 heures
`);
  rows('body', 'OpenStax, Anatomy and Physiology', `
pump|organ|¿Qué órgano bombea la sangre?|Which organ pumps blood?|Qual órgão bombeia o sangue?|Quel organe pompe le sang ?|El corazón|The heart|O coração|Le cœur
filter|organ|¿Qué órganos filtran la sangre y producen orina?|Which organs filter blood and make urine?|Quais órgãos filtram o sangue e produzem urina?|Quels organes filtrent le sang et produisent l'urine ?|Los riñones|The kidneys|Os rins|Les reins
gas|organ|¿En qué órganos se intercambian oxígeno y dióxido de carbono?|In which organs are oxygen and carbon dioxide exchanged?|Em quais órgãos ocorre a troca de oxigênio e gás carbônico?|Dans quels organes s'échangent l'oxygène et le dioxyde de carbone ?|Los pulmones|The lungs|Os pulmões|Les poumons
bile|organ|¿Qué órgano produce la bilis?|Which organ produces bile?|Qual órgão produz a bile?|Quel organe produit la bile ?|El hígado|The liver|O fígado|Le foie
store|organ|¿Qué órgano almacena la bilis?|Which organ stores bile?|Qual órgão armazena a bile?|Quel organe stocke la bile ?|La vesícula biliar|The gallbladder|A vesícula biliar|La vésicule biliaire
insulin|organ|¿Qué órgano produce la insulina?|Which organ produces insulin?|Qual órgão produz insulina?|Quel organe produit l'insuline ?|El páncreas|The pancreas|O pâncreas|Le pancréas
absorb|organ|¿Dónde se absorbe la mayor parte de los nutrientes?|Where are most nutrients absorbed?|Onde a maior parte dos nutrientes é absorvida?|Où la plupart des nutriments sont-ils absorbés ?|El intestino delgado|The small intestine|O intestino delgado|L'intestin grêle
water|organ|¿Dónde se reabsorbe el agua antes de formar las heces?|Where is water reabsorbed before stool forms?|Onde a água é reabsorvida antes de formar as fezes?|Où l'eau est-elle réabsorbée avant la formation des selles ?|El intestino grueso|The large intestine|O intestino grosso|Le gros intestin
largest|organ|¿Cuál es el órgano más grande del cuerpo?|What is the largest organ of the body?|Qual é o maior órgão do corpo?|Quel est le plus grand organe du corps ?|La piel|The skin|A pele|La peau
balance|organ|¿Qué parte del encéfalo coordina el equilibrio y los movimientos?|Which part of the brain coordinates balance and movement?|Que parte do encéfalo coordena o equilíbrio e os movimentos?|Quelle partie de l'encéphale coordonne l'équilibre et les mouvements ?|El cerebelo|The cerebellum|O cerebelo|Le cervelet
breath|organ|¿Qué músculo es el principal de la respiración?|What is the main muscle of breathing?|Qual é o principal músculo da respiração?|Quel est le principal muscle de la respiration ?|El diafragma|The diaphragm|O diafragma|Le diaphragme
femur|bone|¿Cuál es el hueso más largo del cuerpo?|What is the longest bone in the body?|Qual é o osso mais longo do corpo?|Quel est l'os le plus long du corps ?|El fémur|The femur|O fêmur|Le fémur
stapes|bone|¿Cuál es el hueso más pequeño del cuerpo?|What is the smallest bone in the body?|Qual é o menor osso do corpo?|Quel est le plus petit os du corps ?|El estribo|The stapes|O estribo|L'étrier
knee|bone|¿Cómo se llama el hueso de la rodilla?|What is the kneecap bone called?|Como se chama o osso do joelho?|Comment s'appelle l'os du genou ?|La rótula|The patella|A patela|La rotule
collar|bone|¿Qué hueso une el esternón con el hombro?|Which bone links the sternum to the shoulder?|Qual osso liga o esterno ao ombro?|Quel os relie le sternum à l'épaule ?|La clavícula|The clavicle|A clavícula|La clavicule
red|cell|¿Qué células transportan el oxígeno en la sangre?|Which cells carry oxygen in the blood?|Quais células transportam oxigênio no sangue?|Quelles cellules transportent l'oxygène dans le sang ?|Los glóbulos rojos|Red blood cells|As hemácias|Les globules rouges
white|cell|¿Qué células defienden al cuerpo de las infecciones?|Which cells defend the body against infection?|Quais células defendem o corpo de infecções?|Quelles cellules défendent le corps contre les infections ?|Los glóbulos blancos|White blood cells|Os leucócitos|Les globules blancs
plate|cell|¿Qué componentes de la sangre ayudan a coagular?|Which blood components help clotting?|Que componentes do sangue ajudam a coagular?|Quels éléments du sang aident à coaguler ?|Las plaquetas|Platelets|As plaquetas|Les plaquettes
neuron|cell|¿Cuál es la célula básica del sistema nervioso?|What is the basic cell of the nervous system?|Qual é a célula básica do sistema nervoso?|Quelle est la cellule de base du système nerveux ?|La neurona|The neuron|O neurônio|Le neurone
hemo|molecule|¿Qué proteína de los glóbulos rojos une el oxígeno?|Which protein in red cells binds oxygen?|Qual proteína das hemácias se liga ao oxigênio?|Quelle protéine des globules rouges fixe l'oxygène ?|La hemoglobina|Haemoglobin|A hemoglobina|L'hémoglobine
bones|number|¿Cuántos huesos tiene normalmente un adulto?|How many bones does an adult usually have?|Quantos ossos um adulto normalmente tem?|Combien d'os un adulte a-t-il généralement ?|206|206|206|206
chrom|number|¿Cuántos cromosomas tiene una célula humana típica?|How many chromosomes does a typical human cell have?|Quantos cromossomos tem uma célula humana típica?|Combien de chromosomes compte une cellule humaine typique ?|46|46|46|46
heart4|number|¿Cuántas cavidades tiene el corazón humano?|How many chambers does the human heart have?|Quantas cavidades tem o coração humano?|Combien de cavités compte le cœur humain ?|4|4|4|4
teeth|number|¿Cuántos dientes tiene la dentadura adulta completa?|How many teeth are in a full adult set?|Quantos dentes tem a dentição adulta completa?|Combien de dents compte la dentition adulte complète ?|32|32|32|32
vit|molecule|¿Qué vitamina produce la piel con la luz solar?|Which vitamin does skin make with sunlight?|Qual vitamina a pele produz com a luz do sol?|Quelle vitamine la peau fabrique-t-elle grâce au soleil ?|La vitamina D|Vitamin D|A vitamina D|La vitamine D
glucose|molecule|¿Qué azúcar es la principal fuente de energía de las células?|Which sugar is the main energy source for cells?|Qual açúcar é a principal fonte de energia das células?|Quel sucre est la principale source d'énergie des cellules ?|La glucosa|Glucose|A glicose|Le glucose
dna|molecule|¿Qué molécula guarda la información genética?|Which molecule stores genetic information?|Qual molécula guarda a informação genética?|Quelle molécule contient l'information génétique ?|El ADN|DNA|O DNA|L'ADN
`);
  const X4 = { 'solar:light': [['1 segundo', '1 second', '1 segundo', '1 seconde'], ['1 hora', '1 hour', '1 hora', '1 heure'], ['1 día', '1 day', '1 dia', '1 jour']], 'solar:count': ['7', '9', '10'], 'solar:year': [['30 días', '30 days', '30 dias', '30 jours'], ['24 horas', '24 hours', '24 horas', '24 heures'], ['12 años', '12 years', '12 anos', '12 ans']] };
  for (const x of items) if (X4[x.id]) x.x = X4[x.id];
  // orden de los planetas desde el Sol (para el modo ordenar)
  [['Mercurio', 'Mercury', 'Mercúrio', 'Mercure'], ['Venus', 'Venus', 'Vênus', 'Vénus'], ['La Tierra', 'Earth', 'Terra', 'La Terre'], ['Marte', 'Mars', 'Marte', 'Mars'], ['Júpiter', 'Jupiter', 'Júpiter', 'Jupiter'], ['Saturno', 'Saturn', 'Saturno', 'Saturne'], ['Urano', 'Uranus', 'Urano', 'Uranus'], ['Neptuno', 'Neptune', 'Netuno', 'Neptune']]
    .forEach((n, i) => items.push({ id: 'orbit:' + (i + 1), k: 'orbit', s: 'solar', y: i + 1, e: n, q: n.map((x, l) => [`¿En qué posición desde el Sol está ${x}?`, `What position from the Sun is ${x}?`, `Em que posição a partir do Sol está ${x}?`, `À quelle position à partir du Soleil se trouve ${x} ?`][l]), a: String(i + 1), x: ['1', '2', '3', '4', '5', '6', '7', '8'].filter(p => p !== String(i + 1)), src: 'NASA Solar System Exploration' }));

  // fuente cotejada de cada ficha (tools/verify-explora-facts.cjs, 2026-12-18)
  const SRC = {"solar:center":"Sol","solar:first":"Mercurio (planeta)","solar:hot":"Venus (planeta)","solar:big":"Júpiter (planeta)","solar:red":"Marte (planeta)","solar:rings":"Saturno (planeta)","solar:tilt":"Urano (planeta)","solar:far":"Neptuno (planeta)","solar:life":"Tierra","solar:titan":"Titán","solar:gany":"Ganimedes","solar:europa":"Europa (satélite)","solar:phobos":"Fobos (satélite)","solar:pluto":"Plutón (planeta enano)","solar:ceres":"Ceres","solar:galaxy":"Vía Láctea","solar:olymp":"Olympus Mons","solar:kuiper":"Cinturón de Kuiper","solar:light":"Unidad astronómica","solar:count":"Sistema solar","solar:year":"Año","body:pump":"Corazón","body:filter":"Riñón","body:gas":"Pulmón","body:bile":"Hígado","body:store":"Vesícula biliar","body:insulin":"Páncreas","body:absorb":"Intestino delgado","body:water":"Intestino grueso","body:largest":"Piel","body:balance":"Cerebelo","body:breath":"Diafragma (anatomía)","body:femur":"Fémur","body:stapes":"Estribo (anatomía)","body:knee":"Rótula","body:collar":"Clavícula","body:red":"Eritrocito","body:white":"Leucocito","body:plate":"Plaqueta","body:neuron":"Neurona","body:hemo":"Hemoglobina","body:bones":"Esqueleto humano","body:chrom":"Cromosoma","body:heart4":"Corazón","body:teeth":"Diente humano","body:vit":"Vitamina D","body:glucose":"Glucosa","body:dna":"Ácido desoxirribonucleico"};
  for (const x of items) x.src = SRC[x.id] ? 'Wikipedia (es): ' + SRC[x.id] : x.s === 'solar' ? 'Wikipedia (es): Sistema solar' : 'Wikidata, elementos químicos (P1086, P246)';
  (globalThis.KLXDATA ||= {}).science = {
    id: 'science', src: 'Wikidata (elementos) y Wikipedia en español (artículo indicado en cada ficha)',
    sections: [{ id: 'elements', name: ['Tabla periódica', 'Periodic table', 'Tabela periódica', 'Tableau périodique'], order: ['Ordená por número atómico', 'Order by atomic number', 'Ordene por número atômico', 'Classez par numéro atomique'] }, { id: 'solar', name: ['Sistema solar', 'Solar system', 'Sistema solar', 'Système solaire'], order: ['Ordená desde el más cercano al Sol', 'Order from closest to the Sun', 'Ordene do mais próximo ao Sol', 'Classez du plus proche au plus loin du Soleil'] }, { id: 'body', name: ['Cuerpo humano', 'Human body', 'Corpo humano', 'Corps humain'] }],
    items,
  };
})();
