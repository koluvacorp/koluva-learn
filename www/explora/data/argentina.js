/* Historia argentina. Solo hechos de consenso; referencia por ficha: Encyclopaedia Britannica y materiales de Educ.ar / Archivo General de la Nación. */
(function () {
  'use strict';
  // año|época|hecho|referencia
  const EVENTS = `
1516|col|Juan Díaz de Solís llega al Río de la Plata|Río de la Plata
1536|col|Pedro de Mendoza funda por primera vez Buenos Aires|Buenos Aires, fundación
1553|col|Fundación de Santiago del Estero|Santiago del Estero
1573|col|Fundación de Córdoba y de Santa Fe|Córdoba y Santa Fe
1580|col|Juan de Garay funda por segunda vez Buenos Aires|Juan de Garay
1613|col|Se crea la Universidad de Córdoba|Universidad Nacional de Córdoba
1776|col|Creación del Virreinato del Río de la Plata|Viceroyalty of the Río de la Plata
1806|ind|Primera invasión inglesa a Buenos Aires|Invasiones inglesas
1807|ind|Segunda invasión inglesa a Buenos Aires|Invasiones inglesas
1810|ind|Revolución de Mayo y Primera Junta de gobierno|Revolución de Mayo
1812|ind|Belgrano enarbola por primera vez la bandera|Bandera de la Argentina
1813|ind|La Asamblea del Año XIII aprueba la libertad de vientres|Asamblea del Año XIII
1816|ind|Declaración de la Independencia en Tucumán|Congreso de Tucumán
1817|ind|El Ejército de los Andes cruza la cordillera|Cruce de los Andes
1818|ind|Batalla de Maipú|Battle of Maipú
1820|org|Batalla de Cepeda y caída del Directorio|Batalla de Cepeda
1826|org|Rivadavia asume como primer presidente|Bernardino Rivadavia
1828|org|Fusilamiento de Manuel Dorrego|Manuel Dorrego
1833|org|Gran Bretaña ocupa las islas Malvinas|Falkland Islands
1845|org|Combate de la Vuelta de Obligado|Vuelta de Obligado
1852|org|Batalla de Caseros y fin del gobierno de Rosas|Battle of Caseros
1853|org|Se sanciona la Constitución Nacional|Constitución de 1853
1861|org|Batalla de Pavón|Batalla de Pavón
1862|org|Mitre asume como presidente de la nación unificada|Bartolomé Mitre
1865|org|Comienza la Guerra del Paraguay (Triple Alianza)|Paraguayan War
1869|mod|Primer censo nacional|Censo 1869
1879|mod|Campaña al Desierto de Roca|Conquest of the Desert
1880|mod|Buenos Aires se federaliza como capital del país|Federalización de Buenos Aires
1884|mod|Se sanciona la Ley 1420 de educación común|Ley 1420
1890|mod|Revolución del Parque|Revolución del Parque
1912|mod|Se sanciona la Ley Sáenz Peña de voto secreto y obligatorio|Ley Sáenz Peña
1916|sxx|Hipólito Yrigoyen asume la presidencia|Hipólito Yrigoyen
1918|sxx|Reforma Universitaria de Córdoba|Reforma Universitaria
1919|sxx|Semana Trágica en Buenos Aires|Semana Trágica
1930|sxx|Primer golpe de Estado encabezado por Uriburu|Golpe de 1930
1943|sxx|Golpe de Estado del GOU|Revolución del 43
1945|sxx|Movilización del 17 de octubre por Perón|17 de octubre
1946|sxx|Perón asume su primera presidencia|Juan Perón
1947|sxx|Se aprueba el voto femenino|Ley 13.010
1949|sxx|Reforma constitucional del primer peronismo|Constitución de 1949
1951|sxx|Las mujeres votan por primera vez en una elección nacional|Voto femenino
1952|sxx|Muere Eva Perón|Eva Perón
1955|sxx|Golpe de Estado que derroca a Perón|Revolución Libertadora
1958|sxx|Frondizi asume la presidencia|Arturo Frondizi
1963|sxx|Illia asume la presidencia|Arturo Illia
1966|sxx|Golpe de Estado de Onganía|Revolución Argentina
1969|sxx|Cordobazo|Cordobazo
1973|sxx|Perón regresa y asume su tercera presidencia|Perón, 1973
1974|sxx|Muere Perón y asume Isabel Martínez de Perón|Isabel Perón
1976|sxx|Comienza la última dictadura militar|Proceso de Reorganización Nacional
1977|sxx|Las Madres de Plaza de Mayo comienzan sus rondas|Madres de Plaza de Mayo
1978|sxx|Argentina gana su primer Mundial de fútbol|FIFA World Cup 1978
1982|sxx|Guerra de Malvinas|Falklands War
1983|dem|Regreso de la democracia: asume Alfonsín|Raúl Alfonsín
1985|dem|Juicio a las Juntas Militares|Juicio a las Juntas
1986|dem|Argentina gana el Mundial de México|FIFA World Cup 1986
1989|dem|Menem asume la presidencia|Carlos Menem
1991|dem|Plan de Convertibilidad|Convertibilidad
1994|dem|Reforma de la Constitución Nacional|Reforma de 1994
2001|dem|Crisis de diciembre y renuncia de De la Rúa|Crisis de 2001
2003|dem|Néstor Kirchner asume la presidencia|Néstor Kirchner
2010|dem|Se aprueba el matrimonio igualitario|Ley 26.618
2015|dem|Mauricio Macri asume la presidencia|Mauricio Macri
2022|dem|Argentina gana el Mundial de Catar|FIFA World Cup 2022
`;
  // id|época|tipo de respuesta|pregunta|respuesta|referencia
  const FACTS = `
p1|col|persona|¿Quién fue el primer virrey del Río de la Plata?|Pedro de Cevallos|Cevallos
p2|col|persona|¿Qué virrey huyó con los caudales durante la primera invasión inglesa?|Rafael de Sobremonte|Sobremonte
p3|ind|persona|¿Quién encabezó la reconquista de Buenos Aires en 1806?|Santiago de Liniers|Liniers
p4|ind|persona|¿Quién presidió la Primera Junta?|Cornelio Saavedra|Saavedra
p5|ind|persona|¿Quién fue el secretario más radical de la Primera Junta?|Mariano Moreno|Mariano Moreno
p6|ind|persona|¿Quién creó la bandera argentina?|Manuel Belgrano|Belgrano
p7|ind|persona|¿Quién condujo el cruce de los Andes para liberar Chile y Perú?|José de San Martín|San Martín
p8|ind|persona|¿Quién lideró la resistencia gaucha en Salta?|Martín Miguel de Güemes|Güemes
p9|ind|persona|¿Qué mujer combatió en el Alto Perú y fue ascendida a teniente coronel?|Juana Azurduy|Juana Azurduy
p10|ind|persona|¿Quién compuso la música del Himno Nacional?|Blas Parera|Himno Nacional
p11|ind|persona|¿Quién escribió la letra del Himno Nacional?|Vicente López y Planes|Himno Nacional
p12|org|persona|¿Quién gobernó la provincia de Buenos Aires con la suma del poder público?|Juan Manuel de Rosas|Rosas
p13|org|persona|¿Quién derrotó a Rosas en Caseros?|Justo José de Urquiza|Urquiza
p14|org|persona|¿Quién inspiró la Constitución de 1853 con sus Bases?|Juan Bautista Alberdi|Alberdi
p15|org|persona|¿Quién escribió Facundo?|Domingo Faustino Sarmiento|Sarmiento
p16|org|persona|¿Quién escribió El matadero?|Esteban Echeverría|Echeverría
p17|org|persona|¿Qué caudillo riojano es el protagonista del libro Facundo?|Facundo Quiroga|Quiroga
p18|mod|persona|¿Quién escribió el Martín Fierro?|José Hernández|Martín Fierro
p19|mod|persona|¿Quién encabezó la Campaña al Desierto y fue dos veces presidente?|Julio Argentino Roca|Roca
p20|mod|persona|¿Quién fundó la Unión Cívica Radical?|Leandro N. Alem|Alem
p21|mod|persona|¿Qué presidente promovió la ley de voto secreto y obligatorio?|Roque Sáenz Peña|Sáenz Peña
p22|mod|persona|¿Qué científico argentino exploró la Patagonia y fue perito en el límite con Chile?|Francisco P. Moreno|Perito Moreno
p23|mod|persona|¿Quién fue la primera médica argentina?|Cecilia Grierson|Cecilia Grierson
p24|mod|persona|¿Quién fue la primera mujer en votar en Argentina?|Julieta Lanteri|Julieta Lanteri
p25|sxx|persona|¿Qué médico argentino recibió el Nobel de Medicina en 1947?|Bernardo Houssay|Houssay
p26|sxx|persona|¿Qué argentino recibió el Nobel de Química en 1970?|Luis Federico Leloir|Leloir
p27|sxx|persona|¿Quién ganó el primer Nobel argentino, el de la Paz, en 1936?|Carlos Saavedra Lamas|Saavedra Lamas
p28|sxx|persona|¿Quién recibió el Nobel de la Paz en 1980?|Adolfo Pérez Esquivel|Pérez Esquivel
p29|sxx|persona|¿Qué médico argentino desarrolló la técnica del bypass coronario?|René Favaloro|Favaloro
p30|sxx|persona|¿Quién escribió Ficciones?|Jorge Luis Borges|Borges
p31|sxx|persona|¿Quién escribió Rayuela?|Julio Cortázar|Cortázar
p32|sxx|persona|¿Quién es la autora de poemas como Manuelita la tortuga?|María Elena Walsh|María Elena Walsh
p33|sxx|persona|¿Quién escribió El túnel?|Ernesto Sabato|Sabato
p34|sxx|persona|¿Qué tanguero compuso Adiós Nonino?|Astor Piazzolla|Piazzolla
p35|sxx|persona|¿Qué cantor de tango murió en Medellín en 1935?|Carlos Gardel|Gardel
p36|sxx|persona|¿Quién creó a Mafalda?|Quino|Quino
p37|sxx|persona|¿Quién fue el primer presidente tras el golpe de 1976?|Jorge Rafael Videla|Videla
p38|dem|cosa|¿Qué comisión presidió Sabato para investigar los desaparecidos?|La CONADEP|CONADEP
p39|dem|persona|¿Qué fiscal pronunció la frase «Nunca más» en el Juicio a las Juntas?|Julio César Strassera|Strassera
p40|dem|persona|¿Quién fue la primera mujer elegida presidenta de Argentina?|Cristina Fernández de Kirchner|Cristina Fernández
l1|col|lugar|¿Cuál fue la capital del Virreinato del Río de la Plata?|Buenos Aires|Virreinato
l2|ind|lugar|¿En qué ciudad se declaró la Independencia?|San Miguel de Tucumán|Congreso de Tucumán
l3|ind|lugar|¿En qué ciudad preparó San Martín el Ejército de los Andes?|Mendoza|Plumerillo
l4|ind|lugar|¿Dónde nació José de San Martín?|Yapeyú|Yapeyú
l5|org|lugar|¿En qué ciudad se sancionó la Constitución de 1853?|Santa Fe|Constitución de 1853
l6|org|lugar|¿Qué ciudad fue capital de la Confederación Argentina?|Paraná|Paraná
l7|sxx|lugar|¿Qué islas reclama Argentina y ocupó militarmente en 1982?|Las Islas Malvinas|Falklands War
l8|mod|lugar|¿En qué provincia están las cataratas del Iguazú?|Misiones|Iguazú
l9|col|lugar|¿Qué plaza porteña es el centro de la historia política argentina?|La Plaza de Mayo|Plaza de Mayo
c1|col|cosa|¿Cómo se llamaba el cabildo que debatió el 22 de mayo de 1810?|Cabildo abierto|Cabildo abierto
c2|ind|cosa|¿Cómo se llamó el gobierno de tres miembros que siguió a las Juntas?|El Triunvirato|Primer Triunvirato
c3|ind|cosa|¿Qué cargo reemplazó al Triunvirato en 1814?|El Directorio|Directorio
c4|org|cosa|¿Qué dos bandos se enfrentaron durante gran parte del siglo XIX?|Unitarios y federales|Unitarios y federales
c5|org|cosa|¿Qué sistema de gobierno establece la Constitución Nacional?|Representativo, republicano y federal|Constitución Nacional art. 1
c6|mod|cosa|¿Qué gran corriente de población llegó al país entre 1870 y 1930, sobre todo de Italia y España?|La inmigración europea|Inmigración en Argentina
c7|mod|cosa|¿Cómo se llama el período de 1880 a 1916 del orden conservador?|La República conservadora|Régimen oligárquico
c8|sxx|cosa|¿Qué nombre recibe el período de 1930 a 1943, marcado por el fraude?|La Década Infame|Década Infame
c9|sxx|cosa|¿Qué movimiento político fundó Juan Domingo Perón?|El Justicialismo|Peronismo
c10|sxx|cosa|¿Qué fundación dirigida por Eva Perón hizo obras sociales?|La Fundación Eva Perón|Fundación Eva Perón
c11|sxx|cosa|¿Cómo se llama a las personas secuestradas por la dictadura cuyo paradero no se informó?|Desaparecidos|Desaparecidos
c12|dem|cosa|¿Qué informe de la CONADEP documentó las violaciones a los derechos humanos?|Nunca más|Nunca Más
c13|dem|cosa|¿Qué restricción bancaria de 2001 limitó el retiro de dinero?|El corralito|Corralito
c14|dem|cosa|¿Qué fecha se conmemora como Día de la Memoria por la Verdad y la Justicia?|El 24 de marzo|Día de la Memoria
c15|ind|cosa|¿Qué fecha se conmemora la Independencia?|El 9 de julio|Independencia
c16|ind|cosa|¿Qué fecha se recuerda la Revolución de Mayo?|El 25 de mayo|Revolución de Mayo
c17|sxx|cosa|¿Qué fecha se recuerda al veterano y caído en la guerra de Malvinas?|El 2 de abril|Día del Veterano
c18|org|cosa|¿Qué fecha conmemora la Soberanía Nacional por la Vuelta de Obligado?|El 20 de noviembre|Día de la Soberanía
`;
  const items = [];
  EVENTS.trim().split('\n').forEach((l, i) => {
    const [y, s, e, ref] = l.split('|');
    items.push({ id: 'e' + y + '-' + i, k: 'year', at: 'year', s, y: +y, e, q: `¿En qué año? ${e}`, a: y, src: 'Britannica / Educ.ar: ' + ref });
  });
  FACTS.trim().split('\n').forEach(l => {
    const [id, s, at, q, a, ref] = l.split('|');
    items.push({ id, k: 'fact', at, s, q, a, src: 'Britannica / Educ.ar: ' + ref });
  });
  (globalThis.KLXDATA ||= {}).argentina = {
    id: 'argentina', langs: ['es'], src: 'Encyclopaedia Britannica; Educ.ar; Archivo General de la Nación',
    sections: [['col', 'Colonia'], ['ind', 'Independencia'], ['org', 'Organización nacional'], ['mod', 'Argentina moderna'], ['sxx', 'Siglo XX'], ['dem', 'Democracia']].map(([id, name]) => ({ id, name })),
    items,
  };
})();
