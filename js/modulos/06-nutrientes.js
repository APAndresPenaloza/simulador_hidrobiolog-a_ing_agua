/* U2. Crecimiento del fitoplancton y ley del mínimo. */
(function () {
  const M = HIDRO.motor, { N, frac } = M, KN = 14, KP = 3, KL = 80, NOM = ['nitrógeno', 'fósforo', 'luz'], eppley = (T) => 0.59 * 1.066 ** T;
  const calc = (p) => { const f = [M.monod(p.N, KN), M.monod(p.P, KP), M.monod(p.I, KL)], i = f.indexOf(Math.min(...f)), mx = eppley(p.T), mu = mx * f[i]; return { f, i, mx, mu, np: p.N / p.P, td: Math.LN2 / mu }; };
  HIDRO.modulo({
    id: 'nutrientes', grupo: 's1', unidad: 'U2', orden: 6, corto: 'Ley del mínimo', titulo: 'Crecimiento del fitoplancton y ley del mínimo',
    idea: 'Las algas crecen al ritmo que permite lo más escaso. Agregar cualquier otra cosa no sirve, como subir las tablas altas de un barril.',
    controles: [
      { id: 'N', et: 'Nitrógeno disponible', un: 'µg/L', min: 1, max: 2000, log: true, ini: 300 }, { id: 'P', et: 'Fósforo disponible', un: 'µg/L', min: 0.2, max: 200, log: true, ini: 4 },
      { id: 'I', et: 'Luz promedio en el agua', un: 'µmol/m²·s', min: 1, max: 1000, log: true, ini: 300 }, { id: 'T', et: 'Temperatura', un: '°C', min: 5, max: 35, paso: 0.5, ini: 27 },
    ],
    escenarios: [['Falta fósforo', { N: 300, P: 4, I: 300, T: 27 }], ['Llegan aguas residuales', { N: 1200, P: 120, I: 300, T: 27 }], ['Falta nitrógeno', { N: 6, P: 40, I: 300, T: 28 }], ['Agua turbia', { N: 600, P: 60, I: 15, T: 27 }]],
    calcular: calc,
    resultados: (r) => [['Lo que limita', NOM[r.i], '', { principal: 1 }], ['Crecimiento', N(r.mu, 3), 'día⁻¹', { principal: 1 }], ['Se duplican cada', N(r.td, 3), 'días'], ['Máximo a esta temperatura', N(r.mx, 3), 'día⁻¹'], ['Relación N:P en masa', N(r.np, 3), '']],
    revision: (r) => [{ ok: null, t: r.np > 7.2 ? 'Hay más de 7,2 g de nitrógeno por gramo de fósforo: de los dos, el escaso es el fósforo.' : 'Hay menos de 7,2 g de nitrógeno por gramo de fósforo: de los dos, el escaso es el nitrógeno, y eso favorece a las cianobacterias que lo fijan del aire.', f: 'Relación de Redfield: 16 N por 1 P en átomos, 7,2 en masa' }],
    viendo: (r) => `El barril se llena hasta la tabla más baja, la ${r.i === 2 ? 'de la luz' : 'del ' + NOM[r.i]}. Con ella las algas crecen al ${N(100 * r.f[r.i], 3)} % de su máximo.`,
    ojo: 'El que menos hay en µg/L no siempre es el que limita. Las algas necesitan unas 7 veces más nitrógeno que fósforo: cuenta lo que hay frente a lo que se necesita.',
    modelo: (r, p) => [{ t: 'Qué tan satisfecha está cada necesidad (Monod)', f: `<i>f</i> = ${frac('<i>C</i>', '<i>C</i> + <i>K</i>')}`, s: `N: ${N(p.N)} ÷ (${N(p.N)} + ${KN}) = ${N(r.f[0], 3)}<br>P: ${N(p.P)} ÷ (${N(p.P)} + ${KP}) = ${N(r.f[1], 3)}<br>Luz: ${N(p.I)} ÷ (${N(p.I)} + ${KL}) = ${N(r.f[2], 3)}` }, { t: 'Máximo según la temperatura (Eppley)', f: 'µ<sub>máx</sub> = 0,59·1,066<sup><i>T</i></sup>', s: `0,59 × 1,066<sup>${N(p.T)}</sup> = ${N(r.mx)} día⁻¹` }, { t: 'Ley del mínimo', f: 'µ = µ<sub>máx</sub>·mín(<i>f</i><sub>N</sub>, <i>f</i><sub>P</sub>, <i>f</i><sub>luz</sub>)', s: `${N(r.mx)} × ${N(r.f[r.i], 3)} = <b>${N(r.mu)} día⁻¹</b>. K cambia con la especie: aquí se usan valores típicos.` }],
    grafica: (r, p) => ({ titulo: 'Agregar fósforo ayuda hasta que limita otra cosa', ejeX: { et: 'Fósforo disponible', un: 'µg/L', min: 0, max: Math.max(40, p.P * 1.2) }, ejeY: { et: 'Crecimiento', un: 'día⁻¹', min: 0, max: r.mx * 1.05 }, series: [{ nombre: 'Crecimiento', color: 5, puntos: M.muestra((x) => calc({ ...p, P: Math.max(1e-6, x) }).mu, 0, Math.max(40, p.P * 1.2), 200) }], refs: [{ y: r.mx, et: 'máximo a esta temperatura', izq: true }], puntos: [{ x: p.P, y: r.mu, et: `${N(r.mu, 3)} día⁻¹` }] }),
    reto(z) {
      const t = z.ent(1, 3); if (t === 1) { const c = z.ent(2, 40), k = z.ent(2, 15), m = z.paso(0.8, 2.4, 0.2); return { q: `Un alga crece con µ<sub>máx</sub> = ${N(m)} día⁻¹ y K = ${k} µg/L de fósforo. Si hay ${c} µg/L, ¿cuál es su crecimiento en día⁻¹?`, r: (m * c) / (c + k), un: 'día⁻¹', e: `µ = ${N(m)} × ${c} ÷ (${c} + ${k}) = ${N((m * c) / (c + k))} día⁻¹.` }; }
      if (t === 2) { const m = z.paso(0.2, 1.4, 0.1); return { q: `Una población de algas crece a ${N(m)} día⁻¹. ¿Cada cuántos días se duplica?`, r: Math.LN2 / m, un: 'días', e: `t = ln 2 ÷ µ = 0,693 ÷ ${N(m)} = ${N(Math.LN2 / m)} días.` }; }
      const n = z.ent(40, 400), f = z.de([10, 20, 25]), c = z.de([10, 20, 50, 100]); return { q: `En una cámara Sedgwick-Rafter de 1 mL se cuentan ${n} diatomeas en 1/${f} de la cámara. La muestra estaba concentrada ${c} veces. ¿Cuántas células por mL tenía el agua?`, r: (n * f) / c, un: 'células/mL', e: `${n} × ${f} = ${N(n * f, 6)} células/mL en el concentrado; ÷ ${c} = ${N((n * f) / c, 6)} células/mL.` };
    },
    conceptos: [
      ['Un lago tiene mucho nitrógeno y casi nada de fósforo. ¿Qué medida frena mejor las algas?', ['Controlar la entrada de fósforo', 'Retirar parte del nitrógeno', 'Agregar más nitrógeno', 'Calentar el agua'], 'El recurso escaso manda: si el fósforo no aumenta, las algas no pueden crecer más.'],
      ['¿Qué grupo de microalgas tiene una pared de sílice llamada frústulo?', ['Las diatomeas', 'Las cianobacterias', 'Las clorofitas', 'Los dinoflagelados'], 'Por eso las diatomeas necesitan sílice además de nitrógeno y fósforo.'],
      ['¿Por qué algunas cianobacterias ganan cuando escasea el nitrógeno?', ['Porque pueden fijarlo del aire', 'Porque no necesitan fósforo', 'Porque viven sin luz', 'Porque comen otras algas'], 'La fijación de N₂ les da una ventaja que las demás algas no tienen.'],
      ['¿Qué se mide con más frecuencia para estimar la biomasa del fitoplancton?', ['La clorofila a', 'La conductividad', 'La dureza', 'Los cloruros'], 'Todas las algas fotosintéticas la tienen y es fácil de medir.'],
    ],
    escena: { cam: { az: 0.34, pol: 1.12, dist: 9, y: 1.6, ancho: 5 },
      crear(T, g) {
        const o = { d: [] }, n = 18, R = 1.35, C = ['#5CB7E8', '#FF9A5C', '#FFD25E']; g.add(T.en(T.sombra(2.6), 0, -0.02, 0), T.en(T.cilindro(R, R, 0.1, '#5A4128'), 0, 0.05, 0));
        for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2, k = Math.floor(i / 3) % 3, m = T.caja(0.47, 1, 0.1, i % 3 === 1 ? C[k] : '#A8794A', { rug: 0.75 }); m.rotation.y = -a + Math.PI / 2; m.position.set(R * Math.cos(a), 0.5, R * Math.sin(a)); g.add(m); o.d.push({ m, k }); }
        o.ag = T.cilindro(R * 0.96, R * 0.96, 1, '#6FBF4A', { op: 0.8, rug: 0.15 }); o.al = T.enjambre({ n: 70, r: 0.06, color: '#DDF59A', cil: { r: 1.2, h: 1 }, y0: 0.1, vel: 0.3, emis: 0.4 }); g.add(o.ag, o.al.obj); o.aros = [0.35].map((y) => { const a = T.aro(R + 0.07, 0.035, '#8C958F', { met: 0.6 }); a.rotation.x = Math.PI / 2; a.position.y = y; g.add(a); return a; });
        o.dia = [0, 1, 2, 3].map((i) => { const d = T.diatomea(i % 2, 0.95); g.add(d); return d; }); o.t = [0, 1, 2].map((k) => { const t = T.rot('', 0.32, C[k]); g.add(t); return { t }; }); return o;
      },
      actualizar(o, r) { const H = 3, h = r.f.map((x) => 0.35 + H * x); o.d.forEach(({ m, k }) => { m.scale.y = h[k]; m.position.y = h[k] / 2; }); const y = Math.min(...h) - 0.04; o.ag.scale.y = y - 0.1; o.ag.position.y = 0.1 + (y - 0.1) / 2; o.y = y; o.al.alto(y - 0.12); ['N', 'P', 'luz'].forEach((n, k) => { const a = [0.35, 1.4, 2.44][k]; o.t[k].t.texto(`${n} ${N(100 * r.f[k], 2)} %`).position.set((k === 1 ? 1.5 : 1.9) * Math.cos(a), h[k] + (k === 1 ? 0.02 : 0.3), (k === 1 ? 1.7 : 1.9) * Math.sin(a)); }); },
      animar(o, t, dt) { o.al.mover(dt); o.dia.forEach((d, i) => { const a = t * 0.25 + i * 1.57; d.position.set(0.75 * Math.cos(a), o.y + 0.05, 0.75 * Math.sin(a)); d.rotation.y = a * 2; }); } },
    casos: [{ que: 'Con C = K el crecimiento es la mitad del máximo', calc: () => M.monod(3, 3), ref: 0.5, tol: 1e-12, fuente: 'Definición de K' }, { que: 'Eppley: crecimiento máximo a 20 °C, día⁻¹', calc: () => eppley(20), ref: 0.851 * 1.066 ** 20 * Math.LN2, tol: 0.01, fuente: 'Eppley (1972): 0,851·1,066<sup>T</sup> duplicaciones por día' }],
  });
})();
