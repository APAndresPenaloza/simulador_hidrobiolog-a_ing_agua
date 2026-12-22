/* U3. Muestreo de zooplancton con red. */
(function () {
  const M = HIDRO.motor, { N, frac } = M, vol = (d, L, e = 100) => (Math.PI * (d / 2) ** 2 * L * e) / 100;
  HIDRO.modulo({
    id: 'red', grupo: 's2', unidad: 'U3', orden: 9, corto: 'Red de zooplancton', titulo: 'Contar zooplancton con una red',
    idea: 'La red filtra un cilindro de agua. Se cuenta una parte pequeña bajo el microscopio y se regresa, paso a paso, a los organismos por metro cúbico del lago.',
    controles: [
      { id: 'd', et: 'Diámetro de la boca', un: 'm', min: 0.1, max: 1, paso: 0.05, ini: 0.3 }, { id: 'L', et: 'Recorrido de la red', un: 'm', min: 1, max: 40, paso: 0.5, ini: 6 }, { id: 'e', et: 'Eficiencia de filtración', un: '%', min: 30, max: 100, paso: 5, ini: 85, ayuda: 'Baja cuando la malla se tapa con algas.' },
      { id: 'Vm', et: 'Volumen al que se lleva la muestra', un: 'mL', min: 50, max: 500, paso: 10, ini: 100 }, { id: 's', et: 'Submuestra que se cuenta', un: 'mL', min: 1, max: 20, paso: 1, ini: 5 }, { id: 'n', et: 'Organismos contados', un: '', min: 0, max: 600, paso: 1, ini: 120 },
    ],
    escenarios: [['Embalse', { d: 0.3, L: 6, e: 85, Vm: 100, s: 5, n: 120 }], ['Ciénaga productiva', { d: 0.3, L: 2, e: 60, Vm: 250, s: 2, n: 380 }], ['Lago de montaña', { d: 0.5, L: 20, e: 95, Vm: 100, s: 10, n: 45 }], ['Conteo muy bajo', { d: 0.3, L: 6, e: 85, Vm: 100, s: 1, n: 8 }]],
    calcular(p) { const V = vol(p.d, p.L, p.e), tot = (p.n * p.Vm) / p.s; return { V, tot, D: tot / V, err: p.n ? 196 / Math.sqrt(p.n) : null }; },
    resultados: (r) => [['Densidad', N(r.D, 3), 'ind/m³', { principal: 1 }], ['Por litro', N(r.D / 1000, 3), 'ind/L', { principal: 1 }], ['Agua filtrada', N(r.V, 3), 'm³'], ['Organismos en toda la muestra', N(r.tot, 4), ''], ['Error del conteo', r.err === null ? 'sin conteo' : `± ${N(r.err, 2)}`, r.err === null ? '' : '%', { nota: 'con 95 % de confianza' }]],
    revision: (r, p) => [{ ok: p.n >= 100, t: p.n >= 100 ? 'Se contaron 100 o más: el error queda por debajo de 20 %.' : 'Se contaron menos de 100: conviene contar otra submuestra.', f: 'Criterio usual de conteo; supone una muestra bien mezclada' }],
    viendo: (r, p) => `La red sube ${N(p.L)} m y filtra ${N(r.V * 1000, 3)} litros, el cilindro claro. Todo lo que había ahí queda en el frasco del final.`,
    ojo: 'Cuida el sentido de cada paso: al regresar de la submuestra a la muestra se multiplica; al pasar a densidad se divide por el agua filtrada, no por la del frasco.',
    modelo: (r, p) => [{ t: 'Agua que pasó por la red', f: '<i>V</i> = π·<i>r</i>²·<i>L</i>·eficiencia', s: `π × ${N(p.d / 2)}² × ${N(p.L)} × ${N(p.e / 100)} = <b>${N(r.V)} m³</b>` }, { t: 'Organismos en toda la muestra', f: `<i>N</i> = <i>n</i>·${frac('<i>V</i><sub>muestra</sub>', '<i>V</i><sub>submuestra</sub>')}`, s: `${N(p.n)} × ${N(p.Vm)} ÷ ${N(p.s)} = <b>${N(r.tot, 5)}</b>` }, { t: 'Densidad en el lago', f: `<i>D</i> = ${frac('<i>N</i>', '<i>V</i>')}`, s: `${N(r.tot, 5)} ÷ ${N(r.V)} = <b>${N(r.D)} ind/m³</b>` }, ...(r.err === null ? [] : [{ t: 'Error por contar pocos', f: `± ${frac('1,96', '√<i>n</i>')} × 100`, s: `196 ÷ √${N(p.n)} = <b>± ${N(r.err, 3)} %</b>` }])],
    grafica: (r, p) => ({ titulo: 'Contar más reduce el error, cada vez menos', ejeX: { et: 'Organismos contados', min: 0, max: 600 }, ejeY: { et: 'Error', un: '%', min: 0, max: 70 }, series: [{ nombre: 'Error', color: 2, puntos: M.muestra((x) => 196 / Math.sqrt(x), 5, 600, 200) }], refs: [{ x: 100, et: '100 organismos', alto: 0.3 }], puntos: p.n >= 8 ? [{ x: p.n, y: r.err, et: `± ${N(r.err, 2)} %` }] : [] }),
    reto(z) {
      const t = z.ent(1, 3), d = z.de([0.2, 0.3, 0.4, 0.5]), L = z.ent(2, 12), n = z.ent(40, 400), Vm = z.de([100, 200, 250]), s = z.de([1, 2, 5]), V = vol(d, L);
      if (t === 1) return { q: `Una red de ${N(d)} m de diámetro se sube ${L} m. Si filtra toda el agua que encuentra, ¿cuántos m³ filtró?`, r: V, un: 'm³', e: `V = π × ${N(d / 2)}² × ${L} = ${N(V)} m³.` };
      if (t === 2) return { q: `En ${s} mL de una muestra de ${Vm} mL se contaron ${n} copépodos. ¿Cuántos hay en toda la muestra?`, r: (n * Vm) / s, tol: 0.005, e: `${n} × ${Vm} ÷ ${s} = ${N((n * Vm) / s, 6)}.` };
      return { q: `Una red de ${N(d)} m de diámetro recorrió ${L} m y atrapó ${n * 10} cladóceros en total. ¿Cuál es la densidad en ind/m³?`, r: (n * 10) / V, un: 'ind/m³', tol: 0.03, e: `V = ${N(V)} m³; ${n * 10} ÷ ${N(V)} = ${N((n * 10) / V)} ind/m³.` };
    },
    conceptos: [
      ['¿Qué grupo del zooplancton tiene caparazón transparente y nada a saltos con sus antenas?', ['Los cladóceros, como Daphnia', 'Los rotíferos', 'Los copépodos', 'Los ciliados'], 'Los rotíferos tienen una corona de cilios, y los copépodos, cuerpo segmentado y antenas largas.'],
      ['¿Qué es el meroplancton?', ['El que vive en el plancton solo una parte de su vida', 'El que vive siempre en el plancton', 'El que vive pegado a las piedras', 'El plancton que hace fotosíntesis'], 'Por ejemplo, las larvas de peces y crustáceos. El holoplancton pasa ahí toda su vida.'],
      ['Si la malla de la red es muy gruesa, ¿qué grupo queda subestimado?', ['Los rotíferos', 'Los copépodos adultos', 'Las larvas de peces', 'Las Daphnia grandes'], 'Los rotíferos son los más pequeños y se escapan por los huecos.'],
    ],
    escena: { cam: { az: 0.4, pol: 1.28, dist: 10.8, y: 2.3, ancho: 5.8 },
      crear(T, g) {
        const o = {}; o.c = T.columna({ w: 4.8, h: 4.2, d: 2.8, op: 0.6 }); o.bo = T.en(T.bote(1.1), 0, 4.48, 0); o.r = T.grupo(); const c = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.16, 1.3, 32, 1, true), T.mat('#F4F0DC', { op: 0.5, lado: 2 })); c.position.y = -0.65; const a = T.aro(1, 0.05, '#FF7A52'); a.rotation.x = Math.PI / 2; o.r.add(c, a, T.en(T.cilindro(0.17, 0.17, 0.34, '#FFD25E', { op: 0.9 }), 0, -1.44, 0)); for (let i = 0; i < 3; i++) o.r.add(T.barra([Math.cos(i * 2.1), 0, Math.sin(i * 2.1)], [0, 0.85, 0], 0.016, '#EADFC4'));
        o.ci = T.cilindro(1, 1, 1, '#FFFFFF', { op: 0.16, emis: 0.3 }); o.cu = T.cuerda(); o.z = T.banco(Array.from({ length: 30 }, (_, i) => [T.daphnia, T.copepodo, T.rotifero][i % 3](0.72)), { x: [-2.1, 2.1], y: [0.3, 3.9], z: [-1.1, 1.1] }, 0.22); o.t = T.rot('', 0.4); g.add(o.c.g, o.bo, o.r, o.ci, o.cu, o.z.g, o.t); return o;
      },
      actualizar(o, r, p) { const T = HIDRO.tres; o.R = 0.32 + 0.55 * p.d; o.y0 = 3.85 - 2.1 * Math.min(1, 0.25 + p.L / 24); o.r.scale.setScalar(o.R); o.ci.scale.set(o.R, 4.1 - o.y0, o.R); o.ci.position.y = (4.1 + o.y0) / 2; o.c.pinta((u) => T.mez('#0B4552', '#7CCFC9', u)); o.z.meta(Math.max(2, Math.min(30, 6 * Math.log10(1 + r.D / 20) + 2))); o.t.texto(`${N(r.D, 3)} ind/m³`).position.set(0, 5.25, 0); o.pon(o.y0); },
      animar(o, t, dt) { o.c.ola(t); o.z.mover(t, dt); o.pon(o.y0 + (4 - o.y0) * Math.min(1, ((t % 6) / 6) * 1.2)); } },
    casos: [{ que: 'Red de 0,5 m en 10 m: m³', calc: () => vol(0.5, 10), ref: 1.9635, tol: 1e-4, fuente: 'A mano: π × 0,0625 × 10' }],
  });
  const m = HIDRO.MODULOS.find((q) => q.id === 'red'), crear = m.escena.crear; m.escena.crear = (T, g) => { const o = crear(T, g); o.pon = (y) => { o.r.position.y = y; o.cu.va(0, 0, y + 0.85 * o.R, 4.5); }; return o; };
})();
