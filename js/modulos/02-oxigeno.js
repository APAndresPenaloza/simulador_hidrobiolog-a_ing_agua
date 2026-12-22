/* U1. Oxígeno disuelto: saturación según temperatura, altura y sal. */
(function () {
  const M = HIDRO.motor, { N, frac } = M;
  HIDRO.modulo({
    id: 'oxigeno', grupo: 's1', unidad: 'U1', orden: 2, corto: 'Oxígeno disuelto', titulo: 'Oxígeno disuelto y saturación',
    idea: 'El agua caliente, salada o de tierras altas puede guardar menos oxígeno. Por eso un mismo valor en mg/L puede ser mucho en una ciénaga y poco en un páramo.',
    controles: [
      { id: 'T', et: 'Temperatura del agua', un: '°C', min: 0, max: 40, paso: 0.5, ini: 28 }, { id: 'h', et: 'Altura sobre el nivel del mar', un: 'm', min: 0, max: 4500, paso: 50, ini: 0 },
      { id: 'S', et: 'Salinidad', un: 'g/kg', min: 0, max: 36, paso: 0.5, ini: 0 }, { id: 'O', et: 'Oxígeno medido', un: 'mg/L', min: 0, max: 16, paso: 0.1, ini: 6.5 },
    ],
    escenarios: [['Río de montaña', { T: 14, h: 1800, S: 0, O: 8.2 }], ['Ciénaga al amanecer', { T: 29, h: 0, S: 8, O: 1.8 }], ['Laguna de páramo', { T: 8, h: 3700, S: 0, O: 7.4 }], ['Mar Caribe', { T: 28, h: 0, S: 36, O: 6.2 }], ['Algas al mediodía', { T: 30, h: 0, S: 0, O: 11 }]],
    calcular(p) { const s = M.odSat(p.T, p.h, p.S), b = M.odSat(p.T); return { s, b, pct: (100 * p.O) / s, d: s - p.O, P: M.presion(p.h), z: M.odSat(p.T, p.h, 0) }; },
    resultados: (r, p) => [['Porcentaje de saturación', N(r.pct, 3), '%', { principal: 1 }], ['Oxígeno de saturación', N(r.s, 3), 'mg/L', { principal: 1 }], [r.d >= 0 ? 'Déficit' : 'Exceso', N(Math.abs(r.d), 3), 'mg/L'], ['Presión del aire', N(r.P, 3), 'atm']],
    revision: (r, p) => [{ ok: p.O >= 4, t: p.O >= 4 ? 'Hay oxígeno suficiente para la mayoría de los peces de aguas cálidas.' : p.O >= 2 ? 'Los peces sensibles se estresan o se van.' : 'Hipoxia: hay riesgo de mortandad de peces.', f: 'Criterio usual: 4 mg/L en aguas cálidas y 5 mg/L en aguas frías' }, ...(r.pct > 110 ? [{ ok: null, t: 'Está sobresaturada: suele indicar fotosíntesis intensa de algas o plantas.' }] : [])],
    viendo: (r, p) => `Cada bolita blanca es oxígeno disuelto. Con ${N(p.T)} °C caben ${N(r.s, 3)} mg/L y hay ${N(p.O)}: ${r.pct > 110 ? 'el agua tiene más del que puede sostener y lo irá soltando al aire.' : p.O < 2 ? 'los peces suben a boquear a la superficie, donde el agua toca el aire.' : p.O < 4 ? 'los peces se acercan a la superficie.' : 'los peces nadan por toda la columna.'}`,
    ojo: 'mg/L y porcentaje de saturación no dicen lo mismo. 7 mg/L es casi el 100 % a 33 °C, pero solo el 59 % a 8 °C a nivel del mar.',
    modelo: (r, p) => [{ t: 'Saturación a nivel del mar y sin sal', f: 'Ecuación de Benson y Krause, en función de la temperatura', s: `A ${N(p.T)} °C: ${N(r.b)} mg/L` }, { t: 'Corrección por altura y por sal', f: 'Menos presión y más sal: cabe menos oxígeno', s: `Por la altura (${N(p.h)} m): ${N(r.z)} mg/L. Con ${N(p.S)} g/kg de sal: <b>${N(r.s)} mg/L</b>` }, { t: 'Porcentaje de saturación', f: `% = ${frac('OD medido', 'OD de saturación')} × 100`, s: `${N(p.O)} ÷ ${N(r.s)} × 100 = <b>${N(r.pct)} %</b>` }],
    grafica: (r, p) => ({ titulo: 'Cuánto oxígeno cabe según la temperatura', ejeX: { et: 'Temperatura', un: '°C', min: 0, max: 40 }, ejeY: { et: 'Oxígeno', un: 'mg/L', min: 0, max: 16 }, series: [{ nombre: 'Saturación con esta altura y sal', corto: 'saturación', color: 1, puntos: M.muestra((T) => M.odSat(T, p.h, p.S), 0, 40, 80) }, ...(p.h || p.S ? [{ nombre: 'A nivel del mar y sin sal', corto: 'nivel del mar', color: 5, guion: true, puntos: M.muestra((T) => M.odSat(T), 0, 40, 80) }] : [])], refs: [{ y: 4, et: '4 mg/L', izq: true }], puntos: [{ x: p.T, y: p.O, et: `${N(r.pct, 3)} %` }] }),
    reto(z) {
      const [T, s] = z.de([[10, 11.29], [15, 10.08], [20, 9.09], [25, 8.26], [28, 7.83], [30, 7.56]]), o = z.paso(2, 7, 0.1), f = z.paso(40, 110, 5);
      return z.ent(1, 2) === 1 ? { q: `A ${T} °C la saturación es ${N(s)} mg/L. Si en una quebrada se miden ${N(o)} mg/L, ¿cuál es el porcentaje de saturación?`, r: (100 * o) / s, un: '%', e: `${N(o)} ÷ ${N(s)} × 100 = ${N((100 * o) / s)} %.` } : { q: `Un sensor marca ${f} % de saturación en agua a ${T} °C, donde caben ${N(s)} mg/L. ¿Cuántos mg/L de oxígeno hay?`, r: (f * s) / 100, un: 'mg/L', e: `${N(s)} × ${f} ÷ 100 = ${N((f * s) / 100)} mg/L.` };
    },
    conceptos: [
      ['¿Por qué el calentamiento de un río es doblemente malo para los peces?', ['Cabe menos oxígeno y los organismos consumen más', 'Cabe más oxígeno, pero queda atrapado en el fondo', 'El agua caliente pierde los nutrientes y el alimento', 'El agua caliente pesa más y aplasta a los alevinos'], 'La solubilidad del oxígeno baja con la temperatura y la respiración aumenta.'],
      ['¿Qué ambiente suele tener el agua mejor oxigenada?', ['Un rápido de quebrada fría', 'El fondo de un embalse estratificado', 'Una ciénaga al amanecer', 'Un caño con aguas residuales'], 'La turbulencia mezcla aire con el agua, y el agua fría puede guardar más oxígeno.'],
      ['Dos lagos están a 15 °C: uno a nivel del mar y otro a 3.500 m. ¿Cuál guarda más oxígeno al saturarse?', ['El del nivel del mar, porque la presión del aire es mayor', 'El de 3.500 m, porque el aire es más puro', 'Los dos igual, porque la temperatura es la misma', 'El de 3.500 m, porque está más cerca del sol'], 'Lo que cabe es proporcional a la presión del oxígeno del aire, que baja con la altura.'],
      ['Los organismos que soportan cambios grandes de salinidad se llaman:', ['Eurihalinos', 'Estenohalinos', 'Euritermos', 'Anaerobios'], '«Euri» es amplio y «halino» se refiere a la sal.'],
    ],
    escena: { cam: { az: 0.42, pol: 1.3, dist: 9.8, y: 1.95, ancho: 6 },
      crear(T, g) { const o = {}; o.c = T.columna({ w: 5, h: 3.7, d: 2.6, op: 0.6 }); g.add(o.c.g); o.ox = T.enjambre({ n: 320, r: 0.045, color: T.C.ox, caja: [4.9, 3.65, 2.5], vel: 0.35, emis: 0.55 }); o.p = T.banco([0, 1, 2, 3, 4].map((i) => T.pez(i % 2 ? T.C.pez : '#E8C15A', 0.85 + 0.1 * i)), { x: [-1.9, 1.9], y: [0.5, 3.2], z: [-0.8, 0.8] }, 0.5); o.sal = T.enjambre({ n: 120, r: 0.03, color: '#FFE3A3', caja: [4.9, 3.6, 2.5], vel: 0.15 }); o.t = T.en(T.rot('', 0.42), 0, 4.35, 0); g.add(o.ox.obj, o.p.g, o.sal.obj, o.t); [[-1.8, -0.7], [-1.4, 0.7], [1.7, -0.6], [2, 0.6]].forEach(([x, z], i) => g.add(T.en(T.elodea(0.8 + 0.2 * i), x, 0, z))); return o; },
      actualizar(o, r, p) { const T = HIDRO.tres, u = p.T / 40; o.c.pinta((q) => T.mez('#0B4560', u > 0.6 ? '#7CC6A8' : '#6FC8E8', 0.25 + 0.75 * q)); o.ox.meta(p.O * 20); o.sal.meta(p.S * 3.3); o.p.caja.y = p.O < 2 ? [3.35, 3.62] : p.O < 4 ? [2.3, 3.4] : [0.5, 3.2]; o.p.vel = p.O < 2 ? 0.14 : p.O < 4 ? 0.3 : 0.55; o.t.texto(`${N(p.O)} de ${N(r.s, 3)} mg/L`); },
      animar(o, t, dt) { o.c.ola(t); o.ox.mover(dt); o.sal.mover(dt); o.p.mover(t, dt); } },
    casos: [{ que: 'Oxígeno de saturación a 0 °C, mg/L', calc: () => M.odSat(0), ref: 14.62, tol: 0.01, fuente: 'Standard Methods, tabla 4500-O' }, { que: '7 mg/L a 8 °C: % de saturación', calc: () => 700 / M.odSat(8), ref: 700 / 11.84, tol: 0.1, fuente: 'Tabla: 11,84 mg/L a 8 °C' }],
  });
})();
