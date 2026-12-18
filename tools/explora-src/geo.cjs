'use strict';
// Capitales en es|pt|fr cuando difieren del inglés de la fuente; código ISO -> [es, pt, fr].
const CAPITALS = `
AE|Abu Dabi|Abu Dhabi|Abou Dabi
DZ|Argel|Argel|Alger
JO|Amán|Amã|Amman
AD|Andorra la Vieja|Andorra-a-Velha|Andorre-la-Vieille
TR|Ankara|Ancara|Ankara
PY|Asunción|Assunção|Asunción
GR|Atenas|Atenas|Athènes
IQ|Bagdad|Bagdá|Bagdad
TH|Bangkok|Banguecoque|Bangkok
CN|Pekín|Pequim|Pékin
LB|Beirut|Beirute|Beyrouth
RS|Belgrado|Belgrado|Belgrade
CH|Berna|Berna|Berne
GW|Bisáu|Bissau|Bissau
BR|Brasilia|Brasília|Brasilia
BE|Bruselas|Bruxelas|Bruxelles
RO|Bucarest|Bucareste|Bucarest
EG|El Cairo|Cairo|Le Caire
DK|Copenhague|Copenhague|Copenhague
SY|Damasco|Damasco|Damas
BD|Daca|Daca|Dacca
IE|Dublín|Dublin|Dublin
CU|La Habana|Havana|La Havane
FI|Helsinki|Helsinque|Helsinki
ID|Yakarta|Jacarta|Jakarta
AF|Kabul|Cabul|Kaboul
NP|Katmandú|Catmandu|Katmandou
SD|Jartum|Cartum|Khartoum
UA|Kiev|Kiev|Kiev
PT|Lisboa|Lisboa|Lisbonne
GB|Londres|Londres|Londres
LU|Luxemburgo|Luxemburgo|Luxembourg
PH|Manila|Manila|Manille
MX|Ciudad de México|Cidade do México|Mexico
SO|Mogadiscio|Mogadíscio|Mogadiscio
RU|Moscú|Moscou|Moscou
OM|Mascate|Mascate|Mascate
MM|Naipyidó|Naypyidaw|Naypyidaw
IN|Nueva Delhi|Nova Délhi|New Delhi
CY|Nicosia|Nicósia|Nicosie
PA|Ciudad de Panamá|Cidade do Panamá|Panama
KH|Nom Pen|Phnom Penh|Phnom Penh
HT|Puerto Príncipe|Porto Príncipe|Port-au-Prince
MU|Port Louis|Port Louis|Port-Louis
TT|Puerto España|Porto Espanha|Port-d’Espagne
VU|Port Vila|Port Vila|Port-Vila
CZ|Praga|Praga|Prague
KP|Pionyang|Pyongyang|Pyongyang
IT|Roma|Roma|Rome
IS|Reikiavik|Reiquiavique|Reykjavik
SA|Riad|Riade|Riyad
YE|Saná|Sanaa|Sanaa
KR|Seúl|Seul|Séoul
SG|Singapur|Singapura|Singapour
BG|Sofía|Sófia|Sofia
SE|Estocolmo|Estocolmo|Stockholm
UZ|Taskent|Tashkent|Tachkent
GE|Tiflis|Tbilisi|Tbilissi
IR|Teherán|Teerã|Téhéran
JP|Tokio|Tóquio|Tokyo
LY|Trípoli|Trípoli|Tripoli
TN|Túnez|Túnis|Tunis
VA|Ciudad del Vaticano|Cidade do Vaticano|Cité du Vatican
AT|Viena|Viena|Vienne
LA|Vientián|Vienciana|Vientiane
PL|Varsovia|Varsóvia|Varsovie
US|Washington D. C.|Washington|Washington
CM|Yaundé|Iaundé|Yaoundé
AM|Ereván|Erevã|Erevan
CI|Yamusukro|Yamoussoukro|Yamoussoukro
MN|Ulán Bator|Ulan Bator|Oulan-Bator
MT|La Valeta|Valeta|La Valette
LT|Vilna|Vilnius|Vilnius
GH|Acra|Acra|Accra
ET|Adís Abeba|Adis Abeba|Addis-Abeba
TM|Asjabad|Asgabate|Achgabat
AZ|Bakú|Baku|Bakou
KG|Biskek|Bisqueque|Bichkek
CO|Bogotá|Bogotá|Bogota
TJ|Dusambé|Duchambe|Douchanbé
GT|Ciudad de Guatemala|Cidade da Guatemala|Guatemala
VN|Hanói|Hanói|Hanoï
KW|Kuwait|Cidade do Kuwait|Koweït
SI|Liubliana|Liubliana|Ljubljana
MC|Mónaco|Mônaco|Monaco
TD|Yamena|Djamena|N’Djamena
MR|Nuakchot|Nouakchott|Nouakchott
SM|San Marino|San Marino|Saint-Marin
ST|Santo Tomé|São Tomé|São Tomé
MK|Skopie|Escópia|Skopje
KI|Tarawa Sur|Taraua do Sul|Tarawa-Sud
ZA|Pretoria|Pretória|Pretoria
`;
/* Capitales con sede compartida o dato discutido: se aclaran en la ficha y se aceptan variantes. */
const ALT = { BO: ['La Paz'], ZA: ['Cape Town', 'Ciudad del Cabo', 'Cidade do Cabo', 'Le Cap', 'Bloemfontein'], LK: ['Sri Jayawardenepura Kotte', 'Kotte'], SZ: ['Mbabane'], NL: ['La Haya', 'The Hague'], BJ: ['Cotonou'], CI: ['Abidjan', 'Abiyán'], TZ: ['Dar es Salaam'], BI: ['Buyumbura', 'Bujumbura'], AE: ['Abu Dabi', 'Abu Dhabi'], UA: ['Kyiv'] };
const NOTES = {
  BO: ['Sucre es la capital constitucional; La Paz es la sede de gobierno.', 'Sucre is the constitutional capital; La Paz is the seat of government.', 'Sucre é a capital constitucional; La Paz é a sede do governo.', 'Sucre est la capitale constitutionnelle ; La Paz est le siège du gouvernement.'],
  ZA: ['Sudáfrica reparte sus poderes en tres ciudades: Pretoria, Ciudad del Cabo y Bloemfontein.', 'South Africa splits its powers across Pretoria, Cape Town and Bloemfontein.', 'A África do Sul divide os poderes entre Pretória, Cidade do Cabo e Bloemfontein.', 'L’Afrique du Sud répartit ses pouvoirs entre Pretoria, Le Cap et Bloemfontein.'],
  LK: ['Colombo es el centro principal; el parlamento está en Sri Jayawardenepura Kotte.', 'Colombo is the main city; parliament sits in Sri Jayawardenepura Kotte.', 'Colombo é a principal cidade; o parlamento fica em Sri Jayawardenepura Kotte.', 'Colombo est la ville principale ; le parlement siège à Sri Jayawardenepura Kotte.'],
  NL: ['El gobierno tiene su sede en La Haya.', 'The government sits in The Hague.', 'O governo tem sede em Haia.', 'Le gouvernement siège à La Haye.'],
  BJ: ['La sede del gobierno está en Cotonú.', 'The government sits in Cotonou.', 'A sede do governo fica em Cotonou.', 'Le gouvernement siège à Cotonou.'],
  SZ: ['Mbabane es la sede administrativa.', 'Mbabane is the administrative capital.', 'Mbabane é a capital administrativa.', 'Mbabane est la capitale administrative.'],
};
// Sin pregunta de capital: estatus discutido.
const NO_CAPITAL = ['IL', 'PS'];
// Países que abarcan dos continentes: sin pregunta de continente.
const TRANSCONTINENTAL = ['RU', 'TR', 'KZ', 'EG', 'AZ', 'GE', 'AM', 'CY', 'ID'];
const NAME_FIX = { es: { CI: 'Costa de Marfil', PS: 'Palestina', MM: 'Myanmar', CD: 'República Democrática del Congo', CG: 'República del Congo' }, en: { PS: 'Palestine', MM: 'Myanmar', CD: 'Democratic Republic of the Congo', CG: 'Republic of the Congo' }, pt: { PS: 'Palestina', MM: 'Mianmar', CD: 'República Democrática do Congo', CG: 'República do Congo' }, fr: { PS: 'Palestine', MM: 'Birmanie', CD: 'République démocratique du Congo', CG: 'République du Congo' } };
const NAME_ALT = { US: ['USA', 'EEUU', 'EE UU', 'Estados Unidos de América'], GB: ['UK', 'Gran Bretaña', 'Great Britain', 'Inglaterra'], CD: ['RD Congo', 'Congo Kinshasa', 'DR Congo'], CG: ['Congo Brazzaville', 'Congo'], CI: ['Ivory Coast', 'Costa de Marfil'], CZ: ['República Checa', 'Czech Republic'], MM: ['Birmania', 'Burma'], SZ: ['Swazilandia'], TL: ['Timor Oriental', 'East Timor'], NL: ['Holanda', 'Holland'], VA: ['Santa Sede', 'Vaticano'], KR: ['Corea del Sur', 'South Korea'], KP: ['Corea del Norte', 'North Korea'], MK: ['Macedonia'], CV: ['Cabo Verde'] };
// Banderas que se confunden entre sí: se usan como opciones.
const LOOKALIKE = [['ID', 'MC', 'PL', 'SG'], ['RO', 'TD', 'AD', 'MD'], ['IE', 'CI', 'IT', 'MX'], ['AU', 'NZ', 'TV', 'FJ'], ['ML', 'GN', 'SN', 'CM'], ['VE', 'CO', 'EC'], ['NL', 'LU', 'RU', 'SI', 'SK'], ['AT', 'LV', 'PE', 'LB'], ['NO', 'IS', 'DK', 'SE', 'FI'], ['JO', 'PS', 'SD', 'KW', 'AE'], ['IN', 'NE'], ['EG', 'IQ', 'SY', 'YE'], ['SV', 'NI', 'HN', 'GT', 'AR'], ['US', 'LR', 'MY'], ['CU', 'PR', 'CL'], ['BE', 'DE'], ['BG', 'HU', 'IT'], ['QA', 'BH'], ['GH', 'BO', 'ET'], ['TR', 'TN'], ['CN', 'VN'], ['AR', 'UY']];
module.exports = { CAPITALS, ALT, NOTES, NO_CAPITAL, TRANSCONTINENTAL, NAME_FIX, NAME_ALT, LOOKALIKE };
