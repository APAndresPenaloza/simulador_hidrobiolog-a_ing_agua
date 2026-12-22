/* U1. Luz en el agua: atenuación, disco Secchi y zona fótica. */
(function () {
  const M = HIDRO.motor, { N, frac } = M;
  HIDRO.modulo({
    id: 'luz', grupo: 's1', unidad: 'U1', orden: 1, corto: 'Luz y disco Secchi', titulo: 'Luz en el agua y disco Secchi',
    idea: 'El agua se va quedando con la luz: cada metro absorbe la misma fracción de la que le llega. Donde queda el 1 % termina la zona en que las algas pueden crecer.',
    controles: [
      { id: 's', et: 'Profundidad del disco Secchi', un: 'm', min: 0.2, max: 12, log: true, ini: 2, ayuda: 'Hasta dónde se alcanza a ver un disco blanco y negro.' },
      { id: 'z', et: 'Profundidad que se mide', un: 'm', min: 0, max: 30, paso: 0.1, ini: 3 },
      { id: 'I', et: 'Luz en la superficie', un: 'µmol/m²·s', min: 100, max: 2200, paso: 50, ini: 1800, ayuda: 'Al mediodía despejado llega cerca de 2.000.' },
    ],
    escenarios: [['Laguna de páramo clara', { s: 8, z: 10, I: 2000 }], ['Embalse', { s: 2, z: 3, I: 1800 }], ['Ciénaga verde', { s: 0.5, z: 1, I: 1800 }], ['Río crecido', { s: 0.2, z: 0.5, I: 1200 }]],
    calcular(p) { const k = M.kSecchi(p.s), I = M.luz(p.I, k, p.z); return { k, I, pct: (100 * I) / p.I, zf: Math.log(100) / k }; },
    resultados: (r, p) => [['Luz a esa profundidad', N(r.pct, 3), '%', { principal: 1 }], ['Fin de la zona fótica', N(r.zf, 3), 'm', { principal: 1 }], ['Luz que llega', N(r.I, 3), 'µmol/m²·s'], ['Coeficiente de atenuación, k', N(r.k, 3), 'm⁻¹']],
    revision: (r, p) => [{ ok: p.z <= r.zf, t: p.z <= r.zf ? 'El punto está dentro de la zona fótica.' : 'El punto está por debajo de la zona fótica: allí se respira más de lo que se produce.', f: 'Criterio usual: 1 % de la luz de superficie' }],
    viendo: (r, p) => (p.z <= r.zf ? `A ${N(p.z)} m queda ${N(r.pct, 3)} % de la luz. Las algas verdes viven encima del anillo amarillo, que marca el 1 % a ${N(r.zf, 3)} m.` : `A ${N(p.z)} m solo queda ${N(r.pct, 2)} % de la luz: el sensor está más abajo del anillo amarillo, donde las algas ya no crecen.`),
    ojo: 'La luz no baja en línea recta. Si a 1 m queda la mitad, a 2 m no queda cero: queda la mitad de la mitad, 25 %.',
    modelo: (r, p) => [{ t: 'Atenuación a partir del disco', f: `<i>k</i> = ${frac('1,7', '<i>z</i><sub>Secchi</sub>')}`, s: `1,7 ÷ ${N(p.s)} = <b>${N(r.k)} m⁻¹</b>` }, { t: 'Ley de Beer y Lambert', f: '<i>I</i>(<i>z</i>) = <i>I</i>₀·<i>e</i><sup>−<i>kz</i></sup>', s: `${N(p.I)} × <i>e</i><sup>−${N(r.k)} × ${N(p.z)}</sup> = <b>${N(r.I)} µmol/m²·s</b>` }, { t: 'Zona fótica: donde queda 1 %', f: `<i>z</i><sub>1 %</sub> = ${frac('ln 100', '<i>k</i>')} = ${frac('4,605', '<i>k</i>')}`, s: `4,605 ÷ ${N(r.k)} = <b>${N(r.zf)} m</b>, unas 2,7 veces el Secchi` }],
    grafica(r, p) { const L = Math.max(r.zf * 1.35, p.z * 1.08); return { titulo: 'La luz cae rápido cerca de la superficie', ejeX: { et: 'Profundidad', un: 'm', min: 0, max: L }, ejeY: { et: 'Luz', un: '% de la superficie', min: 0, max: 104 }, series: [{ nombre: 'Luz', color: 3, area: true, puntos: M.muestra((z) => 100 * Math.exp(-r.k * z), 0, L) }], refs: [{ x: r.zf, et: 'fin de la zona fótica', alto: 0.5 }, { x: p.s, et: 'Secchi', alto: 0.3 }], puntos: [{ x: p.z, y: r.pct, et: `${N(r.pct, 3)} %` }] }; },
    reto(z) {
      const t = z.ent(1, 3), s = z.paso(0.4, 5, 0.1), k = z.paso(0.3, 2.5, 0.1), h = z.paso(0.5, 4, 0.5);
      if (t === 1) return { q: `El disco Secchi se pierde de vista a ${N(s)} m. Con k = 1,7 ÷ Secchi, ¿hasta qué profundidad, en metros, llega la zona fótica (1 % de la luz)?`, r: (Math.log(100) * s) / 1.7, un: 'm', tol: 0.03, e: `k = 1,7 ÷ ${N(s)} = ${N(1.7 / s)} m⁻¹; z = 4,605 ÷ ${N(1.7 / s)} = ${N((Math.log(100) * s) / 1.7)} m.` };
      if (t === 2) { const v = 100 * Math.exp(-k * h); return { q: `En un lago k = ${N(k)} m⁻¹. ¿Qué porcentaje de la luz de superficie llega a ${N(h)} m?`, r: v, un: '%', tol: 0.03, abs: 0.02, e: `100·e<sup>−${N(k)} × ${N(h)}</sup> = 100·e<sup>−${N(k * h)}</sup> = ${N(v)} %.` }; }
      const f = z.de([50, 25, 20, 10]), kk = Math.log(100 / f) / h; return { q: `Un sensor mide ${f} % de la luz de superficie a ${N(h)} m de profundidad. ¿Cuánto vale k en m⁻¹?`, r: kk, un: 'm⁻¹', e: `k = ln(100 ÷ ${f}) ÷ ${N(h)} = ${N(Math.log(100 / f))} ÷ ${N(h)} = ${N(kk)} m⁻¹.` };
    },
    conceptos: [
      ['¿Qué marca el límite inferior de la zona fótica?', ['La profundidad donde queda cerca del 1 % de la luz de superficie', 'La profundidad donde el disco Secchi toca el fondo del lago', 'La profundidad donde la temperatura cambia más rápido', 'La profundidad donde se acaba por completo el oxígeno disuelto'], 'Con cerca del 1 % de la luz, la fotosíntesis apenas compensa la respiración de las algas.'],
      ['Después de una creciente, el disco Secchi de un embalse pasa de 2 m a 0,3 m sin que aumenten las algas. ¿Qué lo explica?', ['Los sedimentos en suspensión que trajo la creciente', 'El agua más fría, que deja pasar menos luz', 'El aumento del oxígeno disuelto en la superficie', 'La salida de nutrientes por el vertedero'], 'El Secchi mide transparencia: la bajan tanto las algas como los sólidos suspendidos.'],
      ['Si una laguna se vuelve más turbia, ¿qué les pasa a las plantas sumergidas?', ['Quedan limitadas a franjas menos profundas', 'Crecen a mayor profundidad para buscar nutrientes', 'No cambian, porque toman la luz por las raíces', 'Se vuelven flotantes en pocos días'], 'Con menos luz en el fondo, solo pueden vivir donde el agua es más baja.'],
    ],
    escena: { cam: { az: 0.4, pol: 1.3, dist: 10.6, y: 2.2, ancho: 6 },
      crear(T, g) {
        const o = {}; o.c = T.columna({ w: 5, h: 3.9, d: 2.6, op: 0.72 }); g.add(o.c.g); o.sol = T.en(T.astro(), -1.7, 4.95, -0.4); g.add(o.sol); o.bo = T.en(T.bote(), 1.1, 4.16, 0); g.add(o.bo);
        o.cu = T.cuerda(); o.di = T.secchi(); o.an = T.caja(5.04, 0.035, 2.64, T.C.sol, { op: 0.4, emis: 0.7 }); o.se = T.esfera(0.13, T.C.coral, { emis: 0.35 }); o.c2 = T.cuerda('#FFB9A2'); o.al = T.enjambre({ n: 150, r: 0.05, color: T.C.alga, caja: [4.8, 1, 2.4], vel: 0.12, emis: 0.3 }); g.add(o.cu, o.di, o.an, o.se, o.c2, o.al.obj);
        o.t1 = T.rot(); o.t2 = T.rot(); o.t3 = T.rot(); g.add(o.t1, o.t2, o.t3); return o;
      },
      actualizar(o, r, p) {
        const T = HIDRO.tres, L = Math.max(r.zf * 1.25, p.z * 1.08, p.s * 1.4), H = 3.9, Y = (z) => H * (1 - z / L), turb = Math.min(1, 0.5 / p.s);
        o.c.pinta((u) => T.mez('#052430', turb > 0.35 ? '#8FB85A' : '#7FD4E4', Math.pow(Math.exp(-r.k * (1 - u) * L), 0.45))); o.cu.va(1.1, 0.7, Y(p.s), 4.15); o.di.position.set(1.1, Y(p.s), 0.7); o.an.position.y = Y(r.zf); o.se.position.set(-0.7, Y(p.z), 0.9); o.c2.va(-0.7, 0.9, Y(p.z), H);
        const h = Math.max(0.3, H - Y(r.zf)); o.al.y = Y(r.zf); o.al.obj.position.y = o.al.y; o.al.alto(h).meta(40 + 110 * turb); for (let i = 0; i < 150; i++) o.al.P[3 * i + 1] = Math.random() * h;
        o.t1.texto(`Secchi ${N(p.s, 3)} m`).position.set(2.05, Y(p.s) + 0.24, 1.3); o.t2.texto(`1 %: ${N(r.zf, 3)} m`).position.set(-2.05, Y(r.zf) - 0.28, 1.3); o.t3.texto(r.pct < 0.01 ? 'casi 0 %' : `${N(r.pct, 3)} %`).position.set(-0.7, Y(p.z) + 0.33, 1.2);
      },
      animar(o, t, dt) { o.c.ola(t); o.al.mover(dt); o.bo.rotation.z = 0.05 * Math.sin(t * 1.3); } },
    casos: [{ que: 'Secchi de 1 m: zona fótica, m', calc: () => Math.log(100) / M.kSecchi(1), ref: 2.7, tol: 0.02, fuente: 'Regla usual: 2,7 × Secchi' }, { que: 'k = 0,5 m⁻¹ a 2 m: luz, %', calc: () => M.luz(100, 0.5, 2), ref: 36.788, tol: 0.001, fuente: 'A mano: 100 ÷ e' }],
  });
})();
