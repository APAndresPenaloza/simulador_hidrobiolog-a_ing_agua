/* Motor: ecuaciones de hidrobiología y ecología acuática. Cada función dice de dónde sale; las comprobaciones están en verificacion.js y en los módulos. */
(function (G) {
  'use strict';
  const HIDRO = (G.HIDRO = G.HIDRO || {}), { util } = HIDRO.formato, { exp, log, log10, max, min, sqrt, PI, sin } = Math;
  const N = (x, c = 4) => util(Math.abs(x) < 1e-9 ? 0 : x, c), frac = (a, b) => `<span class="frac"><span data-n>${a}</span><span data-d>${b}</span></span>`;
  /** Puntos [x, f(x)] entre a y b. */
  const muestra = (f, a, b, n = 120) => Array.from({ length: n + 1 }, (_, i) => { const x = a + ((b - a) * i) / n; return [x, f(x)]; });
  const M = { N, frac, muestra };

  // ------------------------------------------------------------ Medio físico
  /** Coeficiente de atenuación a partir del disco Secchi: k = 1,7 ÷ Secchi (Poole y Atkins, 1929). */
  M.kSecchi = (s) => 1.7 / s;
  M.luz = (I0, k, z) => I0 * exp(-k * z);
  /** Luz en la superficie a cada hora: medio seno entre las 6 y las 18. */
  M.sol = (h, I0) => (h > 6 && h < 18 ? I0 * sin((PI * (h - 6)) / 12) : 0);
  /** Presión del aire, atm, a h metros sobre el mar. */
  M.presion = (h) => exp(5.25 * log(1 - h / 44300));
  /** Oxígeno de saturación, mg/L: Benson y Krause, como en Standard Methods 4500-O. T en °C, h en m, S en g/kg. */
  M.odSat = (T, h = 0, S = 0) => {
    const K = T + 273.15, c = exp(-139.34411 + 1.575701e5 / K - 6.642308e7 / K ** 2 + 1.2438e10 / K ** 3 - 8.621949e11 / K ** 4 - S * (1.7674e-2 - 10.754 / K + 2140.7 / K ** 2));
    const P = M.presion(h), v = exp(11.8571 - 3840.7 / K - 216961 / K ** 2), t = 9.75e-4 - 1.426e-5 * T + 6.436e-8 * T * T;
    return (c * P * (1 - v / P) * (1 - t * P)) / ((1 - v) * (1 - t));
  };
  /** Densidad del agua dulce, kg/m³ (UNESCO, 1981). */
  M.densidad = (T) => 999.842594 + 6.793952e-2 * T - 9.09529e-3 * T ** 2 + 1.001685e-4 * T ** 3 - 1.120083e-6 * T ** 4 + 6.536332e-9 * T ** 5;
  /** Resistencia térmica relativa a la mezcla: cuántas veces la diferencia de densidad entre 4 y 5 °C. */
  M.rtr = (Ts, Tf) => (M.densidad(Tf) - M.densidad(Ts)) / (M.densidad(4) - M.densidad(5));

  // ------------------------------------------------------------ Productores
  M.monod = (c, k) => c / (c + k);
  /** Índice de estado trófico de Carlson (1977). Secchi en m; clorofila y fósforo en µg/L. */
  M.tsi = { sd: (s) => 60 - 14.41 * log(s), cl: (c) => 9.81 * log(c) + 30.6, pt: (p) => 14.42 * log(p) + 4.15 };
  M.trofia = (t) => (t < 40 ? 'Oligotrófico' : t < 50 ? 'Mesotrófico' : t < 70 ? 'Eutrófico' : 'Hipereutrófico');
  /** Un paso de Runge-Kutta de orden 4. */
  M.rk4 = (f, t, y, h) => { const a = f(t, y), b = f(t + h / 2, y + (h * a) / 2), c = f(t + h / 2, y + (h * b) / 2), d = f(t + h, y + h * c); return y + (h * (a + 2 * b + 2 * c + d)) / 6; };
  /** Oxígeno de un día que se repite: dO/dt = P(t) − R + ka·(Os − O). Devuelve [hora, OD] cada 0,25 h. */
  M.dia = ({ P, R, ka, Os }) => {
    const h = 0.25, f = (t, o) => M.sol(t % 24, P) - (o > 0 ? R : 0) + ka * (Os - o); let o = Os, d = 0, pts = [], ini;
    do { ini = o; pts = [[0, o]]; for (let i = 0; i < 96; i++) { o = max(0, M.rk4(f, i * h, o, h)); pts.push([(i + 1) * h, o]); } d++; } while (Math.abs(o - ini) > 1e-5 && d < 60);
    return pts;
  };
  /** Crecimiento logístico. */
  M.logistica = (N0, r, K, t) => K / (1 + (K / N0 - 1) * exp(-r * t));
  /** Algas con pastoreo: dA/dt = µA(1 − A/K) − gA. */
  M.pastoreo = (A0, mu, g, K, t) => { const r = mu - g, a = mu / K; if (Math.abs(r) < 1e-9) return A0 / (1 + a * A0 * t); const e = exp(r * t); return (r * A0 * e) / (r + a * A0 * (e - 1)); };
  /** Buchón de agua: logística con retiro constante c (ha/día). Devuelve [día, ha] cada día. */
  M.buchon = (A0, r, K, c, dias) => { let A = A0; const o = [[0, A]], f = (t, a) => (a > 0 ? r * a * (1 - a / K) - c : 0); for (let d = 1; d <= dias; d++) { for (let i = 0; i < 10 && A > 0; i++) A = max(0, M.rk4(f, 0, A, 0.1)); if (A < 1e-4) A = 0; o.push([d, A]); } return o; };
  /** Profundidad máxima de las macrófitas sumergidas con flores: √zc = 1,33·log₁₀(Secchi) + 1,40 (Chambers y Kalff, 1985). */
  M.zcMacro = (s) => max(0, 1.33 * log10(s) + 1.4) ** 2;

  // ------------------------------------------------------------ Bentos
  /** Familias con su puntaje BMWP/Col (Roldán, 2003). e: pertenece a Ephemeroptera, Plecoptera o Trichoptera. */
  M.FAM = [
    ['Perlidae', 'mosca de piedra', 10, 'plec', 1], ['Psephenidae', 'moneda de agua', 10, 'pseu', 0], ['Gomphidae', 'libélula', 10, 'libe', 0], ['Hydrobiosidae', 'tricóptero', 9, 'tric', 1], ['Leptophlebiidae', 'efímera', 9, 'efim', 1], ['Philopotamidae', 'tricóptero', 9, 'tric', 1], ['Leptoceridae', 'tricóptero con estuche', 8, 'estu', 1], ['Simuliidae', 'larva de jején', 8, 'simu', 0], ['Baetidae', 'efímera', 7, 'efim', 1], ['Hydropsychidae', 'tricóptero', 7, 'tric', 1],
    ['Elmidae', 'escarabajo', 6, 'esca', 0], ['Libellulidae', 'libélula', 6, 'libe', 0], ['Planorbiidae', 'caracol', 5, 'cara', 0], ['Glossiphoniidae', 'sanguijuela', 3, 'sang', 0], ['Physidae', 'caracol', 3, 'cara', 0], ['Chironomidae', 'quironómido rojo', 2, 'quir', 0], ['Tubificidae', 'lombriz de lodo', 1, 'tubi', 0],
  ];
  M.claseBMWP = (v) => (v > 100 ? ['Buena', 'I', 'aguas limpias'] : v > 60 ? ['Aceptable', 'II', 'aguas ligeramente contaminadas'] : v > 35 ? ['Dudosa', 'III', 'aguas moderadamente contaminadas'] : v > 15 ? ['Crítica', 'IV', 'aguas muy contaminadas'] : ['Muy crítica', 'V', 'aguas fuertemente contaminadas']);
  M.diversidad = (n) => { const v = n.filter((x) => x > 0), T = v.reduce((a, b) => a + b, 0), S = v.length, H = -v.reduce((a, x) => a + (x / T) * log(x / T), 0), D = v.reduce((a, x) => a + (x / T) ** 2, 0); return { T, S, H, H2: H / Math.LN2, D, J: S > 1 ? H / log(S) : null, max: log(S) }; };
  /** Streeter y Phelps: déficit después de t días. */
  M.deficit = (D0, L0, kd, ka, t) => (Math.abs(ka - kd) < 1e-6 ? (kd * t * L0 + D0) * exp(-kd * t) : ((kd * L0) / (ka - kd)) * (exp(-kd * t) - exp(-ka * t)) + D0 * exp(-ka * t));
  M.tCritico = (D0, L0, kd, ka) => { if (Math.abs(ka - kd) < 1e-6) return max(0, (1 - D0 / L0) / kd); const q = (ka / kd) * (1 - (D0 * (ka - kd)) / (kd * L0)); return q > 0 ? max(0, log(q) / (ka - kd)) : 0; };
  /** Reaireación de O'Connor y Dobbins, 1/día a 20 °C. v en m/s, H en m. */
  M.reaireacion = (v, H) => (3.93 * sqrt(v)) / H ** 1.5;

  // ------------------------------------------------------------ Peces y redes
  M.energia = (E, ef, niv) => E * (ef / 100) ** (niv - 1);
  M.bertalanffy = (Li, k, t) => Li * (1 - exp(-k * t));
  M.peso = (a, b, L) => a * L ** b;
  M.fulton = (W, L) => (100 * W) / L ** 3;
  HIDRO.motor = M;
})(typeof window !== 'undefined' ? window : globalThis);
