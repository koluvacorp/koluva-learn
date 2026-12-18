/* Historia universal. Solo hechos de consenso, cotejados con Wikipedia (es) el 2026-12-18. */
(function () {
  'use strict';
  // año|época|hecho|entrada de referencia   (año negativo = antes de Cristo)
  const EVENTS = `
-776|ant|Primeros Juegos Olímpicos registrados en Grecia|Olympic Games
-753|ant|Fundación de Roma según la tradición|Rome, founding
-509|ant|Comienzo de la República romana|Roman Republic
-490|ant|Batalla de Maratón|Battle of Marathon
-480|ant|Batalla de Salamina|Battle of Salamis
-336|ant|Alejandro Magno llega al trono de Macedonia|Alexander the Great
-221|ant|Qin Shi Huang unifica China|Qin dynasty
-44|ant|Asesinato de Julio César|Julius Caesar
-27|ant|Augusto se convierte en el primer emperador romano|Augustus
79|ant|Erupción del Vesubio que sepulta Pompeya|Pompeii
313|ant|Edicto de Milán: libertad de culto para los cristianos|Edict of Milan
476|ant|Caída del Imperio romano de Occidente|Fall of the Western Roman Empire
622|med|Hégira de Mahoma de La Meca a Medina|Hijrah
711|med|Comienza la conquista musulmana de la península ibérica|Spain, Muslim conquest
800|med|Carlomagno es coronado emperador|Charlemagne
1054|med|Cisma entre las Iglesias de Oriente y Occidente|Schism of 1054
1066|med|Batalla de Hastings|Battle of Hastings
1096|med|Comienza la Primera Cruzada|First Crusade
1215|med|Firma de la Carta Magna en Inglaterra|Magna Carta
1347|med|La peste negra llega a Europa|Black Death
1453|med|Caída de Constantinopla en manos otomanas|Fall of Constantinople
1492|mod|Primer viaje de Cristóbal Colón a América|Christopher Columbus
1498|mod|Vasco da Gama llega a la India por mar|Vasco da Gama
1517|mod|Lutero publica sus 95 tesis|Ninety-five Theses
1519|mod|Comienza la expedición de Magallanes para dar la vuelta al mundo|Magellan
1521|mod|Caída de Tenochtitlan|Tenochtitlan
1532|mod|Pizarro captura a Atahualpa en Cajamarca|Atahuallpa
1543|mod|Copérnico publica su teoría heliocéntrica|Copernicus
1588|mod|Derrota de la Armada Invencible|Spanish Armada
1618|mod|Comienza la Guerra de los Treinta Años|Thirty Years War
1648|mod|Paz de Westfalia|Peace of Westphalia
1687|mod|Newton publica los Principia|Principia
1689|mod|Declaración de Derechos inglesa|Bill of Rights 1689
1776|mod|Declaración de Independencia de Estados Unidos|Declaration of Independence
1789|mod|Toma de la Bastilla|French Revolution
1804|cont|Haití proclama su independencia|Haitian Revolution
1815|cont|Batalla de Waterloo|Battle of Waterloo
1822|cont|Independencia de Brasil|Brazil, independence
1848|cont|Publicación del Manifiesto comunista|Communist Manifesto
1859|cont|Darwin publica El origen de las especies|On the Origin of Species
1861|cont|Comienza la Guerra de Secesión estadounidense|American Civil War
1869|cont|Se inaugura el canal de Suez|Suez Canal
1871|cont|Unificación de Alemania como Imperio|German Empire
1885|cont|Conferencia de Berlín sobre el reparto de África concluye|Berlin West Africa Conference
1903|sxx|Primer vuelo controlado de los hermanos Wright|Wright brothers
1910|sxx|Comienza la Revolución mexicana|Mexican Revolution
1914|sxx|Comienza la Primera Guerra Mundial|World War I
1917|sxx|Revolución de Octubre en Rusia|Russian Revolution
1918|sxx|Armisticio que termina la Primera Guerra Mundial|Armistice 1918
1919|sxx|Tratado de Versalles|Treaty of Versailles
1922|sxx|Se crea la Unión Soviética|Soviet Union
1929|sxx|Crac de la bolsa de Nueva York|Great Depression
1936|sxx|Comienza la Guerra Civil española|Spanish Civil War
1939|sxx|Comienza la Segunda Guerra Mundial|World War II
1941|sxx|Ataque japonés a Pearl Harbor|Pearl Harbor attack
1944|sxx|Desembarco de Normandía|Normandy Invasion
1945|sxx|Termina la Segunda Guerra Mundial y nace la ONU|United Nations
1947|sxx|Independencia de la India|India, independence
1948|sxx|Declaración Universal de los Derechos Humanos|Universal Declaration of Human Rights
1949|sxx|Proclamación de la República Popular China|China, 1949
1953|sxx|Se describe la doble hélice del ADN|DNA structure
1957|sxx|La URSS lanza el Sputnik 1|Sputnik
1961|sxx|Yuri Gagarin es el primer ser humano en el espacio|Yuri Gagarin
1962|sxx|Crisis de los misiles de Cuba|Cuban Missile Crisis
1963|sxx|Asesinato de John F. Kennedy|John F. Kennedy
1969|sxx|El ser humano pisa la Luna por primera vez|Apollo 11
1973|sxx|Crisis del petróleo por el embargo árabe|Oil crisis 1973
1975|sxx|Termina la Guerra de Vietnam|Vietnam War
1979|sxx|Revolución islámica en Irán|Iranian Revolution
1986|sxx|Accidente nuclear de Chernóbil|Chernobyl disaster
1989|sxx|Caída del Muro de Berlín|Berlin Wall
1991|sxx|Disolución de la Unión Soviética|Collapse of the Soviet Union
1994|sxx|Nelson Mandela asume la presidencia de Sudáfrica|Nelson Mandela
2001|sxxi|Atentados del 11 de septiembre|September 11 attacks
2002|sxxi|Circulan los billetes y monedas de euro|Euro
2008|sxxi|Crisis financiera mundial con la quiebra de Lehman Brothers|Financial crisis 2007-08
2020|sxxi|La OMS declara la pandemia de covid-19|COVID-19 pandemic
`;
  // id|época|tipo de respuesta|pregunta|respuesta|referencia
  const FACTS = `
p1|ant|persona|¿Quién fue el maestro de Alejandro Magno?|Aristóteles|Aristotle
p2|ant|persona|¿Qué filósofo ateniense fue condenado a beber cicuta?|Sócrates|Socrates
p3|ant|persona|¿Quién escribió La República?|Platón|Plato
p4|ant|persona|¿Qué general cartaginés cruzó los Alpes con elefantes?|Aníbal|Hannibal
p5|ant|persona|¿A quién se le llama el padre de la historia?|Heródoto|Herodotus
p6|ant|persona|¿Quién fue la última reina del Egipto ptolemaico?|Cleopatra VII|Cleopatra
p7|ant|persona|¿Qué emperador romano legalizó el cristianismo?|Constantino I|Constantine I
p8|ant|persona|¿Qué rey de Babilonia es famoso por su código de leyes?|Hammurabi|Hammurabi
l1|ant|lugar|¿Entre qué ríos floreció Mesopotamia?|Tigris y Éufrates|Mesopotamia
l2|ant|lugar|¿Junto a qué río se desarrolló el antiguo Egipto?|El Nilo|Ancient Egypt
l3|ant|lugar|¿Cuál fue la capital del Imperio inca?|Cusco|Cuzco
l4|ant|lugar|¿Qué ciudad-estado griega era conocida por su disciplina militar?|Esparta|Sparta
l5|ant|lugar|¿Qué ciudad fue la gran rival de Roma en las guerras púnicas?|Cartago|Carthage
c1|ant|cosa|¿Qué escritura usaban los sumerios?|Cuneiforme|Cuneiform
c2|ant|cosa|¿Qué escritura usaban los antiguos egipcios en sus monumentos?|Jeroglíficos|Hieroglyphs
c3|ant|cosa|¿Qué piedra permitió descifrar los jeroglíficos?|La piedra de Rosetta|Rosetta Stone
c4|ant|cosa|¿Qué sistema de gobierno nació en Atenas?|La democracia|Athenian democracy
c5|ant|cosa|¿Qué gran obra defensiva se construyó en el norte de China?|La Gran Muralla|Great Wall of China
c6|ant|pueblo|¿Qué pueblo del Mediterráneo difundió un alfabeto que inspiró al griego?|Los fenicios|Phoenician alphabet
c7|ant|pueblo|¿Qué civilización de Mesoamérica desarrolló un sistema de numeración con el cero?|Los mayas|Maya civilization
c8|ant|pueblo|¿Qué pueblo construyó Machu Picchu?|Los incas|Machu Picchu
c9|med|pueblo|¿Qué pueblo nórdico navegó y saqueó Europa entre los siglos VIII y XI?|Los vikingos|Vikings
p9|med|persona|¿Quién fundó el Imperio mongol?|Gengis Kan|Genghis Khan
p10|med|persona|¿Qué viajero veneciano relató su estadía en la China de Kublai Kan?|Marco Polo|Marco Polo
p11|med|persona|¿Quién es el profeta del islam?|Mahoma|Muhammad
p12|med|persona|¿Qué joven francesa lideró tropas en la Guerra de los Cien Años?|Juana de Arco|Joan of Arc
p13|med|persona|¿Quién inventó la imprenta de tipos móviles en Europa?|Johannes Gutenberg|Gutenberg
p14|med|persona|¿Quién escribió la Divina comedia?|Dante Alighieri|Dante
c10|med|cosa|¿Cómo se llama el sistema de la Edad Media basado en señores y vasallos?|El feudalismo|Feudalism
c11|med|cosa|¿Qué enfrentó a Inglaterra y Francia entre 1337 y 1453?|La Guerra de los Cien Años|Hundred Years War
l6|med|lugar|¿Cuál era la capital del Imperio bizantino?|Constantinopla|Byzantine Empire
l7|med|lugar|¿Cuál era la capital del Imperio azteca?|Tenochtitlan|Aztec
p15|mod|persona|¿Quién pintó la Mona Lisa?|Leonardo da Vinci|Mona Lisa
p16|mod|persona|¿Quién pintó el techo de la Capilla Sixtina?|Miguel Ángel|Sistine Chapel
p17|mod|persona|¿Quién escribió Don Quijote de la Mancha?|Miguel de Cervantes|Don Quixote
p18|mod|persona|¿Quién escribió Hamlet?|William Shakespeare|Hamlet
p19|mod|persona|¿Qué científico italiano apoyó el heliocentrismo y fue juzgado por la Inquisición?|Galileo Galilei|Galileo
p20|mod|persona|¿Qué rey francés fue llamado el Rey Sol?|Luis XIV|Louis XIV
p21|mod|persona|¿Qué conquistador sometió al Imperio azteca?|Hernán Cortés|Cortes
p22|mod|persona|¿Qué conquistador sometió al Imperio inca?|Francisco Pizarro|Pizarro
p23|mod|persona|¿Quién escribió El contrato social?|Jean-Jacques Rousseau|Rousseau
p24|mod|persona|¿Quién escribió La riqueza de las naciones?|Adam Smith|Adam Smith
p25|mod|persona|¿Quién fue el primer presidente de Estados Unidos?|George Washington|Washington
c12|mod|cosa|¿Qué movimiento cultural europeo recuperó el saber clásico entre los siglos XIV y XVI?|El Renacimiento|Renaissance
c13|mod|cosa|¿Qué movimiento del siglo XVIII puso a la razón en el centro?|La Ilustración|Enlightenment
c14|mod|cosa|¿Qué movimiento religioso inició Martín Lutero?|La Reforma protestante|Reformation
c15|mod|cosa|¿Qué proceso transformó la producción con las máquinas, empezando en Gran Bretaña?|La Revolución Industrial|Industrial Revolution
c16|mod|cosa|¿Qué máquina perfeccionada por James Watt impulsó la industria?|La máquina de vapor|Watt steam engine
p26|cont|persona|¿Quién se coronó emperador de los franceses en 1804?|Napoleón Bonaparte|Napoleon
p27|cont|persona|¿Quién fue llamado el Libertador y dio nombre a Bolivia?|Simón Bolívar|Bolivar
p28|cont|persona|¿Qué presidente estadounidense proclamó la emancipación de los esclavos?|Abraham Lincoln|Lincoln
p29|cont|persona|¿Quién propuso la evolución por selección natural?|Charles Darwin|Darwin
p30|cont|persona|¿Qué canciller dirigió la unificación alemana?|Otto von Bismarck|Bismarck
p31|cont|persona|¿Quién escribió El capital?|Karl Marx|Marx
p32|cont|persona|¿Qué científica descubrió el polonio y el radio junto a Pierre Curie?|Marie Curie|Marie Curie
p33|cont|persona|¿Quién desarrolló la pasteurización?|Louis Pasteur|Pasteur
p34|cont|persona|¿Qué reina británica dio nombre a una época del siglo XIX?|Victoria|Queen Victoria
p35|sxx|persona|¿Quién formuló la teoría de la relatividad?|Albert Einstein|Einstein
p36|sxx|persona|¿Quién descubrió la penicilina?|Alexander Fleming|Fleming
p37|sxx|persona|¿Quién lideró la resistencia no violenta por la independencia de la India?|Mahatma Gandhi|Gandhi
p38|sxx|persona|¿Quién gobernaba Alemania durante la Segunda Guerra Mundial?|Adolf Hitler|Hitler
p39|sxx|persona|¿Quién fue primer ministro británico durante casi toda la Segunda Guerra Mundial?|Winston Churchill|Churchill
p40|sxx|persona|¿Qué activista estadounidense pronunció el discurso «I have a dream»?|Martin Luther King|Martin Luther King
p41|sxx|persona|¿Quién fue el primer hombre en caminar sobre la Luna?|Neil Armstrong|Armstrong
p42|sxx|persona|¿Quién encabezó la revolución bolchevique?|Vladimir Lenin|Lenin
p43|sxx|persona|¿Quién lideró la revolución que proclamó la República Popular China?|Mao Zedong|Mao
p44|sxx|persona|¿Qué líder soviético impulsó la perestroika?|Mijaíl Gorbachov|Gorbachev
p45|sxx|persona|¿Quién gobernó España como dictador tras la Guerra Civil?|Francisco Franco|Franco
c17|sxx|cosa|¿Cómo se llamó la tensión entre Estados Unidos y la URSS sin guerra directa?|La Guerra Fría|Cold War
c18|sxx|cosa|¿Qué plan estadounidense financió la reconstrucción de Europa occidental?|El Plan Marshall|Marshall Plan
c19|sxx|cosa|¿Cómo se llamó el genocidio de los judíos europeos por los nazis?|El Holocausto|Holocaust
c20|sxx|cosa|¿Qué sistema de segregación racial rigió en Sudáfrica?|El apartheid|Apartheid
c21|sxx|cosa|¿Qué organismo internacional antecedió a la ONU?|La Sociedad de Naciones|League of Nations
c22|sxx|cosa|¿Qué alianza militar occidental se creó en 1949?|La OTAN|NATO
c23|sxx|lugar|¿Sobre qué ciudad cayó la primera bomba atómica usada en guerra?|Hiroshima|Hiroshima
l8|sxx|lugar|¿En qué ciudad fue asesinado el archiduque Francisco Fernando?|Sarajevo|Franz Ferdinand
l9|sxxi|cosa|¿Qué red mundial creada en los años noventa popularizó el uso de internet?|La World Wide Web|World Wide Web
p46|sxxi|persona|¿Quién inventó la World Wide Web?|Tim Berners-Lee|Berners-Lee
`;
  const items = [];
  const year = y => y < 0 ? `${-y} a. C.` : String(y);
  EVENTS.trim().split('\n').forEach((l, i) => {
    const [y, s, e, ref] = l.split('|');
    items.push({ id: 'e' + (+y) + '-' + i, k: 'year', s, y: +y, e, q: `¿En qué año? ${e}`, a: year(+y), ...(+y > 0 && { at: 'year' }), src: 'Encyclopaedia Britannica: ' + ref });
  });
  FACTS.trim().split('\n').forEach(l => {
    const [id, s, at, q, a, ref] = l.split('|');
    items.push({ id, k: 'fact', at, s, q, a, src: 'Encyclopaedia Britannica: ' + ref });
  });
  // fuente cotejada de cada ficha (tools/verify-explora-facts.cjs, 2026-12-18)
  const SRC = {"e-776-0":"Juegos Olímpicos","e-753-1":"Fundación de Roma","e-509-2":"República romana","e-490-3":"Batalla de Maratón","e-480-4":"Batalla de Salamina","e-336-5":"Alejandro Magno","e-221-6":"Dinastía Qin","e-44-7":"Julio César","e-27-8":"Augusto","e79-9":"Pompeya","e313-10":"Edicto de Milán","e476-11":"Caída del Imperio romano de Occidente","e622-12":"Hégira","e711-13":"Conquista omeya de Hispania","e800-14":"Carlomagno","e1054-15":"Cisma de Oriente","e1066-16":"Batalla de Hastings","e1096-17":"Primera cruzada","e1215-18":"Carta Magna","e1347-19":"Peste negra","e1453-20":"Caída de Constantinopla","e1492-21":"Cristóbal Colón","e1498-22":"Vasco da Gama","e1517-23":"Las noventa y cinco tesis","e1519-24":"Fernando de Magallanes","e1521-25":"México-Tenochtitlan","e1532-26":"Atahualpa","e1543-27":"Nicolás Copérnico","e1588-28":"Armada Invencible","e1618-29":"Guerra de los Treinta Años","e1648-30":"Paz de Westfalia","e1687-31":"Philosophiæ naturalis principia mathematica","e1689-32":"Declaración de Derechos de 1689","e1776-33":"Declaración de independencia","e1789-34":"Revolución francesa","e1804-35":"Revolución haitiana","e1815-36":"Batalla de Waterloo","e1822-37":"Independencia de Brasil","e1848-38":"Manifiesto del Partido Comunista","e1859-39":"El origen de las especies","e1861-40":"Guerra de Secesión","e1869-41":"Canal de Suez","e1871-42":"Imperio alemán","e1885-43":"Conferencia de Berlín","e1903-44":"Hermanos Wright","e1910-45":"Revolución mexicana","e1914-46":"Primera Guerra Mundial","e1917-47":"Revolución rusa","e1918-48":"Armisticio del 11 de noviembre de 1918","e1919-49":"Tratado de Versalles (1919)","e1922-50":"Unión Soviética","e1929-51":"Gran Depresión","e1936-52":"Guerra civil española","e1939-53":"Segunda Guerra Mundial","e1941-54":"Ataque a Pearl Harbor","e1944-55":"Batalla de Normandía","e1945-56":"Organización de las Naciones Unidas","e1947-57":"Movimiento de independencia de la India","e1948-58":"Declaración Universal de los Derechos Humanos","e1949-59":"Proclamación de la República Popular China","e1953-60":"Ácido desoxirribonucleico","e1957-61":"Sputnik 1","e1961-62":"Yuri Gagarin","e1962-63":"Crisis de los misiles de Cuba","e1963-64":"John F. Kennedy","e1969-65":"Apolo 11","e1973-66":"Crisis del petróleo de 1973","e1975-67":"Guerra de Vietnam","e1979-68":"Revolución iraní","e1986-69":"Accidente de Chernóbil","e1989-70":"Muro de Berlín","e1991-71":"Disolución de la Unión Soviética","e1994-72":"Nelson Mandela","e2001-73":"Atentados del 11 de septiembre de 2001","e2002-74":"Euro","e2008-75":"Crisis financiera de 2007-2008","e2020-76":"Pandemia de COVID-19","p1":"Aristóteles","p2":"Sócrates","p3":"Platón","p4":"Aníbal","p5":"Heródoto","p6":"Cleopatra","p7":"Constantino I","p8":"Hammurabi","l1":"Mesopotamia","l2":"Antiguo Egipto","l3":"Cusco","l4":"Esparta","l5":"Cartago","c1":"Escritura cuneiforme","c2":"Jeroglíficos egipcios","c3":"Piedra de Rosetta","c4":"Democracia ateniense","c5":"Gran Muralla china","c6":"Alfabeto fenicio","c7":"Cultura maya","c8":"Machu Picchu","c9":"Vikingo","p9":"Gengis Kan","p10":"Marco Polo","p11":"Mahoma","p12":"Juana de Arco","p13":"Johannes Gutenberg","p14":"Dante Alighieri","c10":"Feudalismo","c11":"Guerra de los Cien Años","l6":"Imperio bizantino","l7":"Civilización mexica","p15":"La Gioconda","p16":"Capilla Sixtina","p17":"Don Quijote de la Mancha","p18":"Hamlet","p19":"Galileo Galilei","p20":"Luis XIV de Francia","p21":"Conquista de México-Tenochtitlan","p22":"Francisco Pizarro","p23":"Jean-Jacques Rousseau","p24":"Adam Smith","p25":"Washington","c12":"Renacimiento","c13":"Ilustración","c14":"Reforma protestante","c15":"Revolución Industrial","c16":"Máquina de vapor de Watt","p26":"Napoleón Bonaparte","p27":"Simón Bolívar","p28":"Lincoln","p29":"El origen de las especies","p30":"Bismarck","p31":"Karl Marx","p32":"Marie Curie","p33":"Pasteurización","p34":"Victoria del Reino Unido","p35":"Albert Einstein","p36":"Fleming (desambiguación)","p37":"Mahatma Gandhi","p38":"Adolf Hitler","p39":"Winston Churchill","p40":"Martin Luther King","p41":"Armstrong","p42":"Revolución de Octubre","p43":"Mao Zedong","p44":"Perestroika","p45":"Franco","c17":"Guerra Fría","c18":"Plan Marshall","c19":"Holocausto","c20":"Apartheid","c21":"Sociedad de las Naciones","c22":"OTAN","c23":"Hiroshima","l8":"Francisco Fernando de Austria","l9":"World Wide Web","p46":"World Wide Web"};
  for (const x of items) x.src = 'Wikipedia (es): ' + SRC[x.id];
  (globalThis.KLXDATA ||= {}).world = {
    id: 'world', langs: ['es'], src: 'Wikipedia en español (artículo indicado en cada ficha)',
    sections: [['ant', 'Antigüedad'], ['med', 'Edad Media'], ['mod', 'Edad Moderna'], ['cont', 'Siglo XIX'], ['sxx', 'Siglo XX'], ['sxxi', 'Siglo XXI']].map(([id, name]) => ({ id, name })),
    items,
  };
})();
