/* Explorá: ejercicios de matemática generados con parámetros al azar. La respuesta la calcula el código y cada uno trae su propia comprobación independiente. */
(function (g, f) { if (typeof module === 'object' && module.exports) module.exports = f(); else g.KLXM = f(); })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const nz = (r, a, b) => { let v = 0; while (!v) v = int(r, a, b); return v; };
  const one = (r, list) => list[Math.floor(r() * list.length)];
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  const round = (x, d = 2) => Math.round((x + Number.EPSILON) * 10 ** d) / 10 ** d;
  const frac = (n, d) => { const k = gcd(n, d) || 1, s = d < 0 ? -1 : 1; n = s * n / k; d = s * d / k; return d === 1 ? String(n) : `${n}/${d}`; };
  const val = s => { const [n, d] = String(s).split('/'); return d === undefined ? Number(n) : Number(n) / Number(d); };
  const signed = n => n < 0 ? `- ${-n}` : `+ ${n}`;
  const par = n => n < 0 ? `(${n})` : String(n);
  /** ax + b como texto prolijo */
  const lin = (a, b, x = 'x') => (a === 0 ? '' : a === 1 ? x : a === -1 ? '-' + x : a + x) + (b ? (a ? ` ${signed(b)}` : b) : a ? '' : '0');
  const poly2 = (a, b, c) => (a === 1 ? 'x^2' : a === -1 ? '-x^2' : a + 'x^2') + (b ? ` ${b < 0 ? '-' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}x` : '') + (c ? ` ${signed(c)}` : '');
  const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
  const deriv = (f, x) => (f(x + 1e-5) - f(x - 1e-5)) / 2e-5;
  const integral = (f, a, b) => { const n = 200, h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2); return s * h / 3; };

  const CALC = ['Calculá', 'Calculate', 'Calcule', 'Calculez'];
  const SOLVE = ['Hallá x', 'Solve for x', 'Encontre x', 'Trouvez x'];
  const SIMPL = ['Simplificá', 'Simplify', 'Simplifique', 'Simplifiez'];
  const EXPAND = ['Desarrollá', 'Expand', 'Desenvolva', 'Développez'];
  const DERIV = ['Derivá', 'Differentiate', 'Derive', 'Dérivez'];
  const tx = (es, en, pt, fr) => [es, en, pt, fr];

  /* Cada generador devuelve {t: enunciado, tex?, a: respuesta, w: errores típicos, check()} */
  const T = {};
  T.arith = [
    r => { const a = int(r, 3, 40), b = int(r, 3, 40), s = one(r, [1, -1]), [x, y] = s < 0 && b > a ? [b, a] : [a, b]; const v = x + s * y; return { t: CALC, tex: `${x} ${s < 0 ? '-' : '+'} ${y}`, a: v, w: [x - s * y, v + 10, v - 1], check: () => v - x === s * y }; },
    r => { const a = int(r, 3, 12), b = int(r, 3, 12), c = int(r, 2, 30); const v = a * b + c; return { t: CALC, tex: `${c} + ${a} \\times ${b}`, a: v, w: [(c + a) * b, v - a, a * b - c], check: () => (v - c) / a === b }; },
    r => { const d = int(r, 3, 12), q = int(r, 4, 25), e = int(r, 2, 9), f = int(r, 2, 9); const v = q - e * f; return { t: CALC, tex: `${d * q} \\div ${d} - ${e} \\times ${f}`, a: v, w: [(q - e) * f, q + e * f, v + d], check: () => (v + e * f) * d === d * q }; },
    r => { const a = nz(r, -12, 12), b = nz(r, -9, 9), c = nz(r, -9, 9), d = int(r, 2, 6); const v = (a - b * c) * d; return { t: CALC, tex: `\\left(${a} - ${par(b)} \\times ${par(c)}\\right) \\times ${d}`, a: v, w: [(a - b) * c * d, a - b * c * d, -v], check: () => v / d + b * c === a }; },
    r => { const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, 2, 5), d = int(r, 1, 20); const v = a ** 2 * c - b * (d - c); return { t: CALC, tex: `${a}^2 \\cdot ${c} - ${b}\\,(${d} - ${c})`, a: v, w: [(a * c) ** 2 - b * (d - c), a ** 2 * c - b * d - c, a ** 2 * c - b * d], check: () => v + b * d - b * c === a * a * c }; },
  ];
  T.frac = [
    r => { const d = int(r, 3, 12), a = int(r, 1, d - 1), b = int(r, 1, d - 1); return { t: CALC, tex: `\\frac{${a}}{${d}} + \\frac{${b}}{${d}}`, a: frac(a + b, d), w: [frac(a + b, 2 * d), frac(a * b, d), frac(a + b + 1, d)], check() { return near(val(this.a), a / d + b / d); } }; },
    r => { const p = one(r, [10, 20, 25, 50, 75, 5, 15, 30]), n = int(r, 2, 40) * 20; const v = p * n / 100; return { t: tx(`¿Cuánto es el ${p}% de ${n}?`, `What is ${p}% of ${n}?`, `Quanto é ${p}% de ${n}?`, `Combien font ${p} % de ${n} ?`), a: v, w: [n - v, v * 10, n / p], check: () => near(v * 100 / n, p) }; },
    r => { const b = int(r, 2, 9), d = int(r, 2, 9), a = int(r, 1, b - 1 || 1), c = int(r, 1, d - 1 || 1), s = one(r, [1, -1]); return { t: CALC, tex: `\\frac{${a}}{${b}} ${s < 0 ? '-' : '+'} \\frac{${c}}{${d}}`, a: frac(a * d + s * c * b, b * d), w: [frac(a + s * c, b + d), frac(a * c, b * d), frac(a * d - s * c * b, b * d)], check() { return near(val(this.a), a / b + s * c / d); } }; },
    r => { const a = int(r, 2, 9), b = int(r, 2, 9), c = int(r, 2, 9), d = int(r, 2, 9), div = r() < .5; return { t: CALC, tex: `\\frac{${a}}{${b}} ${div ? '\\div' : '\\times'} \\frac{${c}}{${d}}`, a: div ? frac(a * d, b * c) : frac(a * c, b * d), w: [div ? frac(a * c, b * d) : frac(a * d, b * c), frac(a + c, b + d), frac(b * c, a * d)], check() { return near(val(this.a), div ? (a / b) / (c / d) : (a / b) * (c / d)); } }; },
    r => { const base = int(r, 4, 60) * 100, up = one(r, [10, 20, 25, 50]), down = one(r, [10, 20, 40, 50]); const v = base * (100 + up) * (100 - down) / 10000; return { t: tx(`Un precio de ${base} sube ${up}% y después baja ${down}%. ¿Cuál es el precio final?`, `A price of ${base} rises ${up}% and then drops ${down}%. What is the final price?`, `Um preço de ${base} sobe ${up}% e depois cai ${down}%. Qual é o preço final?`, `Un prix de ${base} augmente de ${up} % puis baisse de ${down} %. Quel est le prix final ?`), a: v, w: [base * (100 + up - down) / 100, base * (100 + up) / 100, base * (100 - down) / 100], check: () => near(v / (1 - down / 100) / (1 + up / 100), base) }; },
  ];
  T.pow = [
    r => { const a = int(r, 2, 12), n = a > 6 ? 2 : int(r, 2, 3); const v = a ** n; return { t: CALC, tex: `${a}^{${n}}`, a: v, w: [a * n, a ** (n + 1), v + a], check: () => near(Math.log(v) / Math.log(a), n) }; },
    r => { const a = int(r, 2, 20); return { t: CALC, tex: `\\sqrt{${a * a}}`, a, w: [a * a / 2, a + 1, a - 1], check() { return this.a * this.a === a * a; } }; },
    r => { const b = int(r, 2, 5), m = int(r, 2, 5), n = int(r, 1, m - 1); const v = `${b}^{${2 * m - n}}`; return { t: SIMPL, tex: `\\frac{${b}^{${m}} \\cdot ${b}^{${m}}}{${b}^{${n}}}`, a: v, w: [`${b}^{${m * m - n}}`, `${b}^{${2 * m + n}}`, `${b}^{${m - n}}`], check: () => near(b ** m * b ** m / b ** n, b ** (2 * m - n)) }; },
    r => { const k = int(r, 2, 9), m = one(r, [2, 3, 5, 6, 7]); return { t: SIMPL, tex: `\\sqrt{${k * k * m}}`, a: `${k}√${m}`, w: [`${m}√${k}`, `${k * k}√${m}`, `${k + 1}√${m}`], check: () => near(k * Math.sqrt(m), Math.sqrt(k * k * m)) }; },
    r => { const b = one(r, [2, 3, 5]), x = int(r, 2, 5), c = int(r, -2, 2); return { t: SOLVE, tex: `${b}^{x ${c ? signed(c) : ''}} = ${b ** (x + c)}`, a: x, w: [x + c, x - c, x + 1], check() { return near(b ** (this.a + c), b ** (x + c)); } }; },
  ];
  T.alg = [
    r => { const x = int(r, -12, 20), b = nz(r, -15, 15); return { t: SOLVE, tex: `x ${signed(b)} = ${x + b}`, a: x, w: [x + 2 * b, -x, x + 1], check() { return this.a + b === x + b; } }; },
    r => { const x = nz(r, -10, 10), a = int(r, 2, 9), b = nz(r, -20, 20); return { t: SOLVE, tex: `${lin(a, b)} = ${a * x + b}`, a: x, w: [(a * x + 2 * b) / a, a * x, -x], check() { return a * this.a + b === a * x + b; } }; },
    r => { const x = nz(r, -8, 8), a = int(r, 2, 9), c = nz(r, -5, 1), b = nz(r, -9, 9); const d = a * x + b - c * x; return { t: SOLVE, tex: `${lin(a, b)} = ${lin(c, d)}`, a: x, w: [-x, round((d - b) / (a + c)), x + 1], check() { return a * this.a + b === c * this.a + d; } }; },
    r => { const p = nz(r, -9, 9), q = nz(r, -9, 9); return { t: EXPAND, tex: `(x ${signed(p)})(x ${signed(q)})`, a: poly2(1, p + q, p * q), w: [poly2(1, p * q, p + q), poly2(1, 0, p * q), poly2(1, -(p + q), p * q), poly2(1, p + q, -p * q), poly2(1, p + q, p * q + 1), poly2(1, p + q + 1, p * q), poly2(1, p + q - 1, p * q - 1)], check() { const x = 7; return (x + p) * (x + q) === x * x + (p + q) * x + p * q; } }; },
    r => { const p = int(r, -9, 9), q = int(r, p + 1, p + 12); const b = -(p + q), c = p * q; return { t: tx('Raíz mayor de la ecuación', 'Larger root of the equation', 'Maior raiz da equação', 'Plus grande racine de l’équation'), tex: `${poly2(1, b, c)} = 0`, a: q, w: [p, -q, -p, q + 1], check() { const x = this.a; return x * x + b * x + c === 0 && -b - x < x; } }; },
  ];
  T.geo = [
    r => { const a = int(r, 3, 30), b = int(r, 3, 30), per = r() < .5; const v = per ? 2 * (a + b) : a * b; return { t: per ? tx(`Perímetro de un rectángulo de ${a} por ${b}`, `Perimeter of a ${a} by ${b} rectangle`, `Perímetro de um retângulo de ${a} por ${b}`, `Périmètre d’un rectangle de ${a} sur ${b}`) : tx(`Área de un rectángulo de ${a} por ${b}`, `Area of a ${a} by ${b} rectangle`, `Área de um retângulo de ${a} por ${b}`, `Aire d’un rectangle de ${a} sur ${b}`), a: v, w: [per ? a * b : 2 * (a + b), a + b, v + a], check: () => near(per ? v / 2 - a : v / a, b) }; },
    r => { const b = int(r, 2, 15) * 2, h = int(r, 3, 20); const v = b * h / 2; return { t: tx(`Área de un triángulo de base ${b} y altura ${h}`, `Area of a triangle with base ${b} and height ${h}`, `Área de um triângulo de base ${b} e altura ${h}`, `Aire d’un triangle de base ${b} et de hauteur ${h}`), a: v, w: [b * h, b + h, v / 2], check: () => near(2 * v / b, h) }; },
    r => { const [x, y, z] = one(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25], [20, 21, 29]]), k = int(r, 1, 4), leg = r() < .5; return { t: leg ? tx(`Triángulo rectángulo: hipotenusa ${z * k} y un cateto ${x * k}. ¿Cuánto mide el otro cateto?`, `Right triangle: hypotenuse ${z * k}, one leg ${x * k}. Find the other leg.`, `Triângulo retângulo: hipotenusa ${z * k} e um cateto ${x * k}. Qual é o outro cateto?`, `Triangle rectangle : hypoténuse ${z * k}, un côté ${x * k}. Trouvez l’autre côté.`) : tx(`Triángulo rectángulo de catetos ${x * k} y ${y * k}. ¿Cuánto mide la hipotenusa?`, `Right triangle with legs ${x * k} and ${y * k}. Find the hypotenuse.`, `Triângulo retângulo de catetos ${x * k} e ${y * k}. Qual é a hipotenusa?`, `Triangle rectangle de côtés ${x * k} et ${y * k}. Trouvez l’hypoténuse.`), a: leg ? y * k : z * k, w: [leg ? (z - x) * k : (x + y) * k, leg ? y * k + 1 : z * k - 1, leg ? y * k + k + 1 : z * k + 2], check() { return leg ? near(Math.hypot(x * k, this.a), z * k) : near(Math.hypot(x * k, y * k), this.a); } }; },
    r => { const rad = int(r, 2, 15), len = r() < .5; const v = len ? 2 * rad : rad * rad; return { t: len ? tx(`Longitud de una circunferencia de radio ${rad}`, `Circumference of a circle with radius ${rad}`, `Comprimento de uma circunferência de raio ${rad}`, `Périmètre d’un cercle de rayon ${rad}`) : tx(`Área de un círculo de radio ${rad}`, `Area of a circle with radius ${rad}`, `Área de um círculo de raio ${rad}`, `Aire d’un disque de rayon ${rad}`), a: `${v}π`, w: [`${len ? rad * rad : 2 * rad}π`, `${rad}π`, `${v * 2}π`, `${v + 1}π`], check: () => near(v * Math.PI, len ? 2 * Math.PI * rad : Math.PI * rad ** 2) }; },
    r => { const rad = int(r, 2, 8), h = int(r, 2, 12) * 3, cone = r() < .5; const v = cone ? rad * rad * h / 3 : rad * rad * h; return { t: cone ? tx(`Volumen de un cono de radio ${rad} y altura ${h}`, `Volume of a cone with radius ${rad} and height ${h}`, `Volume de um cone de raio ${rad} e altura ${h}`, `Volume d’un cône de rayon ${rad} et de hauteur ${h}`) : tx(`Volumen de un cilindro de radio ${rad} y altura ${h}`, `Volume of a cylinder with radius ${rad} and height ${h}`, `Volume de um cilindro de raio ${rad} e altura ${h}`, `Volume d’un cylindre de rayon ${rad} et de hauteur ${h}`), a: `${v}π`, w: [`${cone ? v * 3 : v / 3}π`, `${2 * rad * h}π`, `${rad * h}π`, `${v + rad}π`], check: () => near(v * Math.PI, Math.PI * rad ** 2 * h / (cone ? 3 : 1)) }; },
  ];
  T.fun = [
    r => { const a = nz(r, -6, 9), b = int(r, -10, 10), x = int(r, -6, 8); const v = a * x + b; return { t: tx(`Si f(x) es la función de abajo, ¿cuánto vale f(${x})?`, `For the function below, what is f(${x})?`, `Para a função abaixo, quanto vale f(${x})?`, `Pour la fonction ci-dessous, que vaut f(${x}) ?`), tex: `f(x) = ${lin(a, b)}`, a: v, w: [a + x + b, a * x - b, -v], check: () => (v - b) / a === x }; },
    r => { const m = nz(r, -6, 6), x1 = int(r, -5, 5), x2 = x1 + int(r, 1, 6), b = int(r, -8, 8); const y1 = m * x1 + b, y2 = m * x2 + b; return { t: tx('Pendiente de la recta que pasa por los dos puntos', 'Slope of the line through both points', 'Inclinação da reta que passa pelos dois pontos', 'Pente de la droite passant par les deux points'), tex: `(${x1},\\,${y1}) \\quad (${x2},\\,${y2})`, a: m, w: [-m, y2 - y1, frac(1, m), m + 1], check() { return near(y1 + this.a * (x2 - x1), y2); } }; },
    r => { const a = nz(r, -3, 3), h = int(r, -6, 6), k = int(r, -9, 9); const b = -2 * a * h, c = a * h * h + k; return { t: tx('Coordenada x del vértice de la parábola', 'x coordinate of the parabola’s vertex', 'Coordenada x do vértice da parábola', 'Abscisse du sommet de la parabole'), tex: `f(x) = ${poly2(a, b, c)}`, a: h, w: [-h, k, b, h + 1], check() { const f = x => a * x * x + b * x + c; return near(f(this.a + 1), f(this.a - 1)); } }; },
    r => { const a = int(r, 2, 5), b = nz(r, -9, 9), c = int(r, 2, 4), d = nz(r, -6, 6), x = int(r, -4, 5); const inner = c * x + d, v = a * inner + b; return { t: tx(`Composición: ¿cuánto vale f(g(${x}))?`, `Composition: what is f(g(${x}))?`, `Composição: quanto vale f(g(${x}))?`, `Composition : que vaut f(g(${x})) ?`), tex: `f(x) = ${lin(a, b)} \\qquad g(x) = ${lin(c, d)}`, a: v, w: [c * (a * x + b) + d, (a * x + b) * inner, inner], check: () => (v - b) / a === c * x + d }; },
    r => { const a = int(r, 2, 6), b = nz(r, -12, 12), y = int(r, -8, 8); const x0 = a * y + b; return { t: tx(`¿Cuánto vale la función inversa en ${x0}?`, `What is the inverse function at ${x0}?`, `Quanto vale a função inversa em ${x0}?`, `Que vaut la fonction réciproque en ${x0} ?`), tex: `f(x) = ${lin(a, b)}`, a: y, w: [a * x0 + b, frac(x0 + b, a), -y, y + 1], check() { return a * this.a + b === x0; } }; },
  ];
  const ANG = [[0, '0', '1', '0'], [30, '1/2', '√3/2', '√3/3'], [45, '√2/2', '√2/2', '1'], [60, '√3/2', '1/2', '√3'], [90, '1', '0', null]];
  const VALUES = ['0', '1/2', '√2/2', '√3/2', '1', '√3/3', '√3', '-1/2', '-√2/2', '-√3/2', '-1', '-√3', '-√3/3'];
  const num = s => { const m = /^(-?)(√(\d+)|\d+)(?:\/(\d+))?$/.exec(s); return (m[1] ? -1 : 1) * (m[3] ? Math.sqrt(+m[3]) : +m[2]) / +(m[4] || 1); };
  const FN = [['sin', Math.sin, 1], ['cos', Math.cos, 2], ['tan', Math.tan, 3]];
  const others = (r, a, n = 4) => VALUES.map(v => [r(), v]).sort((x, y) => x[0] - y[0]).map(x => x[1]).filter(v => v !== a).slice(0, n);
  const neg = s => s === '0' ? s : s.startsWith('-') ? s.slice(1) : '-' + s;
  T.trig = [
    r => { const [x, y, z] = one(r, [[3, 4, 5], [5, 12, 13], [8, 15, 17], [7, 24, 25]]), w = one(r, ['sin', 'cos', 'tan']); const a = frac(...{ sin: [x, z], cos: [y, z], tan: [x, y] }[w]); return { t: tx(`Cateto opuesto ${x}, adyacente ${y}, hipotenusa ${z}. Hallá ${w}(α)`, `Opposite ${x}, adjacent ${y}, hypotenuse ${z}. Find ${w}(α)`, `Cateto oposto ${x}, adjacente ${y}, hipotenusa ${z}. Encontre ${w}(α)`, `Côté opposé ${x}, adjacent ${y}, hypoténuse ${z}. Trouvez ${w}(α)`), a, w: [frac(y, z), frac(x, z), frac(x, y), frac(z, x), frac(y, x)], check: () => near(val(a), Math[w](Math.asin(x / z))) }; },
    r => { const row = one(r, ANG.slice(1, 4)), [w, f, i] = one(r, FN); return { t: CALC, tex: `\\${w}\\,${row[0]}^\\circ`, a: row[i], w: others(r, row[i]), check: () => near(num(row[i]), f(row[0] * Math.PI / 180)) }; },
    r => { const row = one(r, ANG.slice(1, 4)), [w, f, i] = one(r, FN.slice(0, 2)), q = one(r, [2, 3, 4]); const deg = q === 2 ? 180 - row[0] : q === 3 ? 180 + row[0] : 360 - row[0]; const flip = w === 'sin' ? q > 2 : q < 4; const a = flip ? neg(row[i]) : row[i]; return { t: CALC, tex: `\\${w}\\,${deg}^\\circ`, a, w: [neg(a), ...others(r, a).filter(v => v !== neg(a))], check: () => near(num(a), f(deg * Math.PI / 180), 1e-9) }; },
    r => { const deg = one(r, [30, 45, 60, 90, 120, 135, 150, 210, 270, 300]), k = gcd(deg, 180), n = deg / k, d = 180 / k; const show = (p, q) => `${p === 1 ? '' : p}π${q === 1 ? '' : '/' + q}`; return { t: tx(`Pasá ${deg}° a radianes`, `Convert ${deg}° to radians`, `Converta ${deg}° para radianos`, `Convertissez ${deg}° en radians`), a: show(n, d), w: [show(d, n), show(n, d * 2), show(n * 2, d), show(n + 1, d), show(n, d + 1)], check: () => near(n / d * Math.PI, deg * Math.PI / 180) }; },
    r => { const [w, f, i] = one(r, FN.slice(0, 2)), row = one(r, ANG.slice(1, 4)); const [s1, s2] = w === 'sin' ? [row[0], 180 - row[0]] : [row[0], 360 - row[0]]; const show = (x, y) => `${x}° y ${y}°`.replace(' y ', ' ; '); return { t: tx('Soluciones entre 0° y 360°', 'Solutions between 0° and 360°', 'Soluções entre 0° e 360°', 'Solutions entre 0° et 360°'), tex: `\\${w}\\,x = ${row[i].replace(/√(\d)/, '\\sqrt{$1}')}`, a: show(s1, s2), w: [show(s1, 180 + s1), show(90 - s1, 90 + s1), show(s1, w === 'sin' ? 360 - s1 : 180 - s1), show(180 - s1, 180 + s1)], check: () => near(f(s1 * Math.PI / 180), num(row[i])) && near(f(s2 * Math.PI / 180), num(row[i])) && s1 !== s2 }; },
  ];
  const fact = n => n < 2 ? 1 : n * fact(n - 1);
  const comb = (n, k) => fact(n) / fact(k) / fact(n - k);
  T.stat = [
    r => { const n = one(r, [4, 5, 6]), list = Array.from({ length: n - 1 }, () => int(r, 2, 20)); const mean = int(r, 8, 14); let last = mean * n - list.reduce((a, b) => a + b, 0); if (last < 0) return T.stat[0](r); list.push(last); return { t: tx('Promedio de los datos', 'Mean of the data', 'Média dos dados', 'Moyenne des données'), tex: list.join(',\\;'), a: mean, w: [mean + 1, mean - 1, list.reduce((a, b) => a + b, 0), [...list].sort((a, b) => a - b)[Math.floor(n / 2)]], check: () => near(list.reduce((a, b) => a + b, 0) / n, mean) }; },
    r => { const red = int(r, 1, 9), blue = int(r, 1, 9); return { t: tx(`Una bolsa tiene ${red} bolas rojas y ${blue} azules. Probabilidad de sacar una roja`, `A bag has ${red} red and ${blue} blue balls. Probability of drawing a red one`, `Um saco tem ${red} bolas vermelhas e ${blue} azuis. Probabilidade de tirar uma vermelha`, `Un sac contient ${red} boules rouges et ${blue} bleues. Probabilité d’en tirer une rouge`), a: frac(red, red + blue), w: [frac(red, blue), frac(blue, red + blue), frac(1, red + blue), frac(red + 1, red + blue + 1)], check() { let hit = 0; for (let i = 0; i < red + blue; i++) if (i < red) hit++; return near(val(this.a), hit / (red + blue)); } }; },
    r => { const s = int(r, 4, 10); let n = 0; for (let i = 1; i <= 6; i++) for (let j = 1; j <= 6; j++) if (i + j === s) n++; return { t: tx(`Se tiran dos dados. Probabilidad de que sumen ${s}`, `Two dice are rolled. Probability that they add to ${s}`, `Dois dados são lançados. Probabilidade de a soma ser ${s}`, `On lance deux dés. Probabilité que la somme soit ${s}`), a: frac(n, 36), w: [frac(1, 11), frac(n + 1, 36), frac(s, 36), frac(n, 12), frac(n - 1, 36)], check() { return near(val(this.a), (6 - Math.abs(s - 7)) / 36); } }; },
    r => { const n = int(r, 4, 9), k = int(r, 2, 3); const v = comb(n, k); let c = 0; for (let m = 0; m < 1 << n; m++) if (m.toString(2).split('1').length - 1 === k) c++; return { t: tx(`¿De cuántas formas se eligen ${k} personas de un grupo de ${n}?`, `In how many ways can ${k} people be chosen from ${n}?`, `De quantas formas se escolhem ${k} pessoas de um grupo de ${n}?`, `De combien de façons choisir ${k} personnes parmi ${n} ?`), a: v, w: [fact(n) / fact(n - k), n * k, n ** k, v + n], check: () => c === v }; },
    r => { const red = int(r, 2, 7), blue = int(r, 2, 7), t = red + blue; return { t: tx(`Bolsa con ${red} rojas y ${blue} azules. Se sacan dos sin reponer. Probabilidad de que las dos sean rojas`, `${red} red and ${blue} blue balls. Two drawn without replacement. Probability both are red`, `${red} vermelhas e ${blue} azuis. Duas retiradas sem reposição. Probabilidade de ambas serem vermelhas`, `${red} rouges et ${blue} bleues. Deux tirages sans remise. Probabilité que les deux soient rouges`), a: frac(red * (red - 1), t * (t - 1)), w: [frac(red * red, t * t), frac(red, t), frac(red * (red - 1), t * t), frac(2 * red, t + 1)], check() { let hit = 0, all = 0; for (let i = 0; i < t; i++) for (let j = 0; j < t; j++) if (i !== j) { all++; if (i < red && j < red) hit++; } return near(val(this.a), hit / all); } }; },
  ];
  const LIM = ['Calculá el límite', 'Find the limit', 'Calcule o limite', 'Calculez la limite'];
  T.calc = [
    r => { const a = int(r, 2, 6), b = nz(r, -9, 9), x = int(r, -4, 5); const v = a * x + b; return { t: LIM, tex: `\\lim_{x \\to ${x}} (${lin(a, b)})`, a: v, w: [a + b, a * x - b, x, v + a], check: () => near(a * (x + 1e-9) + b, v) }; },
    r => { const a = int(r, 2, 9), n = int(r, 2, 6); const d = (c, e) => e === 1 ? `${c}x` : `${c}x^${e}`; return { t: DERIV, tex: `f(x) = ${a}x^{${n}}`, a: d(a * n, n - 1), w: [d(a, n - 1), d(a * n, n), d(a + n, n - 1), d(a * (n - 1), n - 1)], check: () => near(deriv(x => a * x ** n, 1.3), a * n * 1.3 ** (n - 1), 1e-4) }; },
    r => { const a = nz(r, -4, 5), b = nz(r, -8, 8), c = int(r, -9, 9), x = int(r, -3, 4); const v = 2 * a * x + b; return { t: tx(`Derivada en x = ${x}`, `Derivative at x = ${x}`, `Derivada em x = ${x}`, `Dérivée en x = ${x}`), tex: `f(x) = ${poly2(a, b, c)}`, a: v, w: [a * x * x + b * x + c, a * x + b, 2 * a * x, v + c], check: () => near(deriv(t => a * t * t + b * t + c, x), v, 1e-4) }; },
    r => { const k = int(r, 2, 9); return { t: LIM, tex: `\\lim_{x \\to ${k}} \\frac{x^2 - ${k * k}}{x - ${k}}`, a: 2 * k, w: [0, k, k * k, 2 * k + 1], check() { const x = k + 1e-6; return near((x * x - k * k) / (x - k), this.a, 1e-4); } }; },
    r => { const a = int(r, 1, 4) * 3, b = int(r, -3, 3) * 2, hi = int(r, 1, 4); const v = a / 3 * hi ** 3 + b / 2 * hi * hi; return { t: tx('Calculá la integral definida', 'Evaluate the definite integral', 'Calcule a integral definida', 'Calculez l’intégrale définie'), tex: `\\int_0^{${hi}} (${a}x^2 ${b ? `${b < 0 ? '-' : '+'} ${Math.abs(b)}x` : ''})\\,dx`, a: v, w: [a * hi * hi + b * hi, a * hi ** 3 + b * hi * hi, v + hi, v - b], check: () => near(integral(x => a * x * x + b * x, 0, hi), v) }; },
  ];

  const TOPICS = [
    ['arith', 'Aritmética', 'Arithmetic', 'Aritmética', 'Arithmétique'],
    ['frac', 'Fracciones y porcentajes', 'Fractions and percentages', 'Frações e porcentagens', 'Fractions et pourcentages'],
    ['pow', 'Potencias y raíces', 'Powers and roots', 'Potências e raízes', 'Puissances et racines'],
    ['alg', 'Álgebra', 'Algebra', 'Álgebra', 'Algèbre'],
    ['geo', 'Geometría', 'Geometry', 'Geometria', 'Géométrie'],
    ['fun', 'Funciones', 'Functions', 'Funções', 'Fonctions'],
    ['trig', 'Trigonometría', 'Trigonometry', 'Trigonometria', 'Trigonométrie'],
    ['stat', 'Probabilidad y estadística', 'Probability and statistics', 'Probabilidade e estatística', 'Probabilités et statistiques'],
    ['calc', 'Cálculo introductorio', 'Intro to calculus', 'Introdução ao cálculo', 'Initiation à l’analyse'],
  ].map(([id, ...name]) => ({ id, name }));

  const NUMERIC = /^-?\d+(\.\d+)?(\/\d+)?$/;
  /** Ejercicio listo: respuesta, 4 opciones distintas y comprobación. */
  function make(topic, level, r) {
    const x = T[topic][level - 1](r);
    const show = v => typeof v === 'number' ? String(round(v)) : v;
    const a = show(x.a), options = [a];
    const same = v => v === a || (NUMERIC.test(v) && NUMERIC.test(a) && near(val(v), val(a)));
    for (const w of x.w.filter(v => typeof v !== 'number' || Number.isFinite(v)).map(show)) if (options.length < 4 && !same(w) && !options.includes(w) && !/NaN|Infinity|undefined/.test(w)) options.push(w);
    // relleno cuando los errores típicos coinciden entre sí
    const filled = options.length < 4;
    for (let k = 1; options.length < 4; k++) {
      const m = /^(-?\d+(?:\.\d+)?)(.*)$/.exec(a);
      const v = m ? String(round(Number(m[1]) + (k % 2 ? 1 : -1) * Math.ceil(k / 2))) + m[2] : `${a} + ${k}`;
      if (!same(v) && !options.includes(v)) options.push(v);
    }
    for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [options[i], options[j]] = [options[j], options[i]]; }
    return { filled, topic, level, t: x.t, tex: x.tex || '', fig: x.fig || '', a, options, numeric: NUMERIC.test(a), check: () => x.check() };
  }
  /** Acepta "3/4", "0,75" o "x = 3". */
  function checkTyped(ex, text) {
    const s = String(text).trim().replace(/^x\s*=\s*/i, '').replace(/\s+/g, '').replace(',', '.').replace('−', '-');
    if (!NUMERIC.test(s)) return false;
    return Math.abs(val(s) - val(ex.a)) <= (ex.a.includes('.') || s.includes('.') ? .006 : 1e-9);
  }
  // h y T: para que explora-math2.js sume temas con las mismas herramientas
  const h = { int, nz, one, gcd, round, frac, val, signed, near, deriv, integral, fact, comb, CALC, SOLVE, DERIV, LIM, tx };
  return { TOPICS, make, checkTyped, T, h };
});
