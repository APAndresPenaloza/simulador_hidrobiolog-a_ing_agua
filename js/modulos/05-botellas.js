/* U2. Productividad primaria con botellas clara y oscura. */
(function () {
  const M = HIDRO.motor, { N, frac } = M, CF = 0.375;
  HIDRO.modulo({
    id: 'botellas', grupo: 's1', unidad: 'U2', orden: 5, corto: 'Botellas clara y oscura', titulo: 'Botellas clara y oscura',
    idea: 'En la botella clara hay fotosíntesis y respiración; en la oscura, solo respiración. Al compararlas se separa lo que las algas producen de lo que se gasta.',
    controles: [
      { id: 'oi', et: 'Oxígeno inicial', un: 'mg/L', min: 5, max: 12, paso: 0.05, ini: 7 }, { id: 'oc', et: 'Oxígeno en la botella clara', un: 'mg/L', min: 4, max: 16, paso: 0.05, ini: 9 }, { id: 'oo', et: 'Oxígeno en la botella oscura', un: 'mg/L', min: 0, max: 10, paso: 0.05, ini: 6.2 },
      { id: 't', et: 'Tiempo de incubación', un: 'h', min: 1, max: 24, paso: 0.5, ini: 4 },
    ],
    escenarios: [['Embalse productivo', { oi: 7, oc: 9, oo: 6.2, t: 4 }], ['Lago pobre en nutrientes', { oi: 8, oc: 8.2, oo: 7.9, t: 6 }], ['Agua turbia', { oi: 6, oc: 5.6, oo: 5, t: 4 }], ['Floración', { oi: 8, oc: 14, oo: 6, t: 4 }]],
    calcular(p) { if (p.oo > p.oi) throw new Error('En la botella oscura no hay luz: su oxígeno no puede ser mayor que el inicial. Revisa las lecturas.'); if (p.oc < p.oo) throw new Error('La botella clara no puede terminar con menos oxígeno que la oscura: las dos respiran igual. Revisa las lecturas.'); const b = p.oc - p.oo, n = p.oc - p.oi, r = p.oi - p.oo; return { b, n, r, bh: b / p.t, nh: n / p.t, rh: r / p.t, C: (b / p.t) * CF * 1000 }; },
    resultados: (r) => [['Productividad bruta', N(r.bh, 3), 'mg O₂/L·h', { principal: 1 }], ['Productividad neta', N(r.nh, 3), 'mg O₂/L·h', { principal: 1 }], ['Respiración', N(r.rh, 3), 'mg O₂/L·h'], ['Carbono fijado', N(r.C, 3), 'mg C/m³·h', { nota: 'un mol de C por cada mol de O₂' }]],
    revision: (r) => [{ ok: r.n > 0, t: r.n > 0 ? 'Se produce más de lo que se respira: sobra energía para el resto de la red trófica.' : 'Se respira tanto o más de lo que se produce: esta agua gasta materia orgánica que llega de otro lado.' }],
    viendo: (r) => `En la botella clara, las algas ${r.n >= 0 ? 'soltaron más oxígeno del que se respiró' : 'no alcanzaron a reponer el oxígeno que se respiró'}. En la oscura, forrada, solo se gastó: bajó ${N(r.r, 3)} mg/L.`,
    ojo: 'La productividad bruta no es clara menos inicial: esa es la neta. La bruta es clara menos oscura, porque suma lo que las algas produjeron y volvieron a gastar.',
    modelo: (r, p) => [{ t: 'Productividad primaria bruta', f: `PPB = ${frac('OD<sub>clara</sub> − OD<sub>oscura</sub>', '<i>t</i>')}`, s: `(${N(p.oc)} − ${N(p.oo)}) ÷ ${N(p.t)} = <b>${N(r.bh)} mg O₂/L·h</b>` }, { t: 'Respiración', f: `R = ${frac('OD<sub>inicial</sub> − OD<sub>oscura</sub>', '<i>t</i>')}`, s: `(${N(p.oi)} − ${N(p.oo)}) ÷ ${N(p.t)} = <b>${N(r.rh)} mg O₂/L·h</b>` }, { t: 'Productividad primaria neta', f: 'PPN = PPB − R', s: `${N(r.bh)} − ${N(r.rh)} = <b>${N(r.nh)} mg O₂/L·h</b>` }, { t: 'En carbono', f: `mg C = mg O₂ × ${frac(12, 32)}`, s: `${N(r.bh)} × 0,375 × 1.000 = <b>${N(r.C)} mg C/m³·h</b>` }],
    grafica: (r) => ({ tipo: 'barras', titulo: 'La bruta es la neta más la respiración', cats: ['Bruta', 'Neta', 'Respiración'], ejeY: { et: 'Velocidad', un: 'mg O₂/L·h' }, series: [{ nombre: 'Velocidad', valores: [r.bh, r.nh, r.rh], colores: [5, 1, 2] }] }),
    reto(z) {
      const i = z.paso(6, 8, 0.1), c = i + z.paso(0.6, 3, 0.1), o = i - z.paso(0.4, 1.6, 0.1), h = z.de([2, 3, 4, 5, 6]), k = z.ent(0, 3), v = [c - o, c - i, i - o, (c - o) * CF * 1000][k] / h;
      return { q: `Botellas incubadas ${h} h: OD inicial ${N(i)}, clara ${N(c)} y oscura ${N(o)} mg/L. ¿Cuánto vale la ${['productividad bruta', 'productividad neta', 'respiración', 'productividad bruta en carbono (factor 0,375)'][k]} en ${k === 3 ? 'mg C/m³·h' : 'mg O₂/L·h'}?`, r: v, un: k === 3 ? 'mg C/m³·h' : 'mg O₂/L·h', abs: k === 3 ? 0 : 0.004, e: [`(${N(c)} − ${N(o)}) ÷ ${h} = ${N(v)}.`, `(${N(c)} − ${N(i)}) ÷ ${h} = ${N(v)}.`, `(${N(i)} − ${N(o)}) ÷ ${h} = ${N(v)}.`, `(${N(c)} − ${N(o)}) ÷ ${h} × 0,375 × 1.000 L/m³ = ${N(v)}.`][k] };
    },
    conceptos: [
      ['¿Por qué se forra la botella oscura?', ['Para impedir la fotosíntesis y medir solo la respiración', 'Para que el agua se mantenga más fría que la otra', 'Para matar las algas antes de medir', 'Para evitar que entre oxígeno del aire'], 'Sin luz, las algas y las bacterias solo consumen oxígeno.'],
      ['¿Qué productos deja la fotosíntesis del fitoplancton?', ['Materia orgánica y oxígeno', 'Dióxido de carbono y agua', 'Metano y amoníaco', 'Nitratos y calor'], '6CO₂ + 6H₂O + luz → C₆H₁₂O₆ + 6O₂.'],
      ['¿Qué parte de la producción queda disponible para el zooplancton?', ['La productividad primaria neta', 'La productividad primaria bruta', 'La respiración de las algas', 'La suma de la bruta y la respiración'], 'Es lo que queda después de que las algas gastan una parte en su propia respiración.'],
    ],
    escena: { cam: { az: 0.3, pol: 1.33, dist: 9.4, y: 1.95, ancho: 5.6 },
      crear(T, g) {
        const o = {}; o.c = T.columna({ w: 5.2, h: 3.6, d: 2.4, op: 0.5 }); g.add(o.c.g, T.en(T.astro(T.C.sol, 0.28), 2, 4.3, -0.8)); g.add(T.barra([-2.4, 3.78, 0], [2.4, 3.78, 0], 0.06, '#C98B4A'));
        o.b = [-1.55, 0, 1.55].map((x, i) => { const b = T.grupo(), osc = i === 2, v = T.cilindro(0.52, 0.52, 1.5, osc ? '#1C1F22' : '#E6FBFF', { op: osc ? 0.72 : 0.2, rug: 0.1 }); v.renderOrder = 4; b.add(v, T.en(T.cilindro(0.2, 0.46, 0.34, osc ? '#1C1F22' : '#E6FBFF', { op: osc ? 0.72 : 0.24 }), 0, 0.92, 0), T.en(T.cilindro(0.22, 0.22, 0.2, '#C98B4A'), 0, 1.16, 0), T.barra([0, 1.2, 0], [0, 2.1, 0], 0.018, '#EADFC4')); T.en(b, x, 1.65, 0.2); g.add(b); const al = T.enjambre({ n: 26, r: 0.06, color: T.C.alga, cil: { r: 0.48, h: 1.4 }, y0: -0.7, vel: 0.2, emis: 0.25 }), ox = T.enjambre({ n: 90, r: 0.04, color: T.C.ox, cil: { r: 0.48, h: 1.4 }, y0: -0.7, vel: 0.35, emis: 0.7 }); b.add(al.obj, ox.obj); const t = T.rot('', 0.32); T.en(t, x, 0.42, 0.9); g.add(t); return { ox, al, t }; }); return o;
      },
      actualizar(o, r, p) { const T = HIDRO.tres; o.c.pinta((u) => T.mez('#0C5A5C', '#8FD8D0', u)); [['inicial', p.oi], ['clara', p.oc], ['oscura', p.oo]].forEach(([n, v], i) => { o.b[i].ox.meta(v * 5.6); o.b[i].t.texto(`${n}: ${N(v)}`); }); },
      animar(o, t, dt) { o.c.ola(t); o.b.forEach((b, i) => { b.al.mover(dt); b.ox.mover(dt, i === 1 ? (P, U, a, d) => { P[a + 1] += 0.12 * d; if (P[a + 1] > 0.66) P[a + 1] = -0.65; } : null); }); } },
    casos: [{ que: 'Inicial 7, clara 9, oscura 6,2 en 4 h: bruta', calc: () => (9 - 6.2) / 4, ref: 0.7, tol: 1e-9, fuente: 'A mano' }],
  });
})();
