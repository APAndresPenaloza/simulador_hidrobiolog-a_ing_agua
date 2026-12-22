/* U6. Flujo de energía y pirámide trófica. */
(function () {
  const M = HIDRO.motor, { N, frac } = M, NIV = ['Fitoplancton', 'Zooplancton', 'Peces planctívoros', 'Peces piscívoros'];
  HIDRO.modulo({
    id: 'energia', grupo: 's3', unidad: 'U6', orden: 18, corto: 'Pirámide de energía', titulo: 'Flujo de energía en la red trófica',
    idea: 'De cada 100 unidades de energía, cerca de 10 pasan al siguiente nivel. El resto se va en respirar, moverse y en lo que nadie se come: por eso hay pocos peces grandes.',
    controles: [{ id: 'E', et: 'Producción del fitoplancton', un: 'kcal/m²·año', min: 500, max: 30000, log: true, ini: 10000 }, { id: 'e', et: 'Eficiencia de un nivel a otro', un: '%', min: 3, max: 25, paso: 1, ini: 10 }, { id: 'n', et: 'Nivel que se pesca', tipo: 'lista', ini: 4, ops: [[2, '2, zooplancton'], [3, '3, peces planctívoros'], [4, '4, peces piscívoros']] }, { id: 'kg', et: 'Pescado que se quiere producir', un: 'kg', min: 1, max: 100, paso: 1, ini: 1 }],
    escenarios: [['Ciénaga productiva', { E: 20000, e: 10, n: 4, kg: 1 }], ['Lago pobre en nutrientes', { E: 1000, e: 10, n: 4, kg: 1 }], ['Pescar más abajo en la red', { E: 10000, e: 10, n: 3, kg: 1 }], ['Red más eficiente', { E: 10000, e: 20, n: 4, kg: 1 }]],
    calcular(p) { const l = [1, 2, 3, 4].map((i) => M.energia(p.E, p.e, i)); return { l, En: l[p.n - 1], pc: (100 * l[p.n - 1]) / p.E, al: p.kg / (p.e / 100) ** (p.n - 1) }; },
    resultados: (r, p) => [[`Energía que llega al nivel ${p.n}`, N(r.En, 3), 'kcal/m²·año', { principal: 1 }], ['Algas para producir ese pescado', N(r.al, 3), 'kg', { principal: 1, }], ['Parte de la producción inicial', N(r.pc, 3), '%'], ...r.l.map((x, i) => [NIV[i], N(x, 3), 'kcal/m²·año'])],
    revision: (r, p) => [{ ok: p.e >= 5 && p.e <= 20, t: p.e >= 5 && p.e <= 20 ? 'La eficiencia está en el intervalo que se suele medir.' : 'Esa eficiencia es poco común en ecosistemas acuáticos.', f: 'Valor usual: cerca de 10 %, entre 5 y 20 %' }],
    viendo: (r, p) => `El volumen de cada bloque es proporcional a su energía. Arriba, los piscívoros reciben ${N(r.l[3], 3)} de las ${N(p.E)} kcal que fijaron las algas.`,
    ojo: 'La energía no se recicla como los nutrientes. Lo que un nivel gasta sale como calor: tiene que entrar energía nueva del sol todos los días.',
    modelo: (r, p) => [{ t: 'Energía en el nivel n', f: '<i>E</i><sub>n</sub> = <i>E</i>₁·<i>e</i><sup><i>n</i>−1</sup>', s: `${N(p.E)} × ${N(p.e / 100)}<sup>${p.n - 1}</sup> = <b>${N(r.En)} kcal/m²·año</b>` }, { t: 'Algas necesarias', f: `${frac('kg de pescado', '<i>e</i><sup><i>n</i>−1</sup>')}`, s: `${N(p.kg)} ÷ ${N(p.e / 100)}<sup>${p.n - 1}</sup> = <b>${N(r.al)} kg</b>, si un kilo de cada uno tuviera la misma energía` }],
    grafica: (r, p) => ({ titulo: 'Un poco más de eficiencia cambia mucho arriba', ejeX: { et: 'Eficiencia', un: '%', min: 3, max: 25 }, ejeY: { et: `Llega al nivel ${p.n}`, un: 'kcal/m²·año', min: 0, max: M.energia(p.E, 25, p.n) }, series: [{ nombre: 'Energía', color: 3, puntos: M.muestra((x) => M.energia(p.E, x, p.n), 3, 25) }], puntos: [{ x: p.e, y: r.En, et: N(r.En, 3) }] }),
    reto(z) {
      const E = z.paso(5000, 40000, 1000), n = z.ent(3, 4), e = z.de([5, 10, 15, 20]), t = z.ent(1, 3);
      if (t === 1) return { q: `Las algas de una ciénaga fijan ${N(E, 6)} kcal/m²·año. Con la regla del 10 %, ¿cuánto llega al nivel ${n} (las algas son el nivel 1)?`, r: M.energia(E, 10, n), un: 'kcal/m²·año', e: `${N(E, 6)} × 0,1${'⁰¹²³'[n - 1]} = ${N(M.energia(E, 10, n))} kcal/m²·año.` };
      if (t === 2) return { q: `El zooplancton recibe ${N((E * e) / 100, 6)} de las ${N(E, 6)} kcal/m²·año que fijan las algas. ¿Cuál es la eficiencia en %?`, r: e, un: '%', e: `${N((E * e) / 100, 6)} ÷ ${N(E, 6)} × 100 = ${e} %.` };
      const k = z.ent(2, 8); return { q: `¿Cuántos kg de algas sostienen ${k} kg de un pez del nivel ${n}, con eficiencia de 10 % en cada paso?`, r: k * 10 ** (n - 1), un: 'kg', e: `${k} ÷ 0,1${'⁰¹²³'[n - 1]} = ${N(k * 10 ** (n - 1), 5)} kg.` };
    },
    conceptos: [
      ['¿Por qué son raras las cadenas de más de cinco niveles?', ['Porque a los niveles altos les llega muy poca energía', 'Porque los peces grandes no caben en los lagos', 'Porque los depredadores no se reproducen', 'Porque la energía se acumula abajo y no sube'], 'Con 10 % por paso, al quinto nivel llega una diezmilésima parte.'],
      ['El bocachico se alimenta del lodo y la materia orgánica del fondo. ¿Qué gremio trófico es?', ['Detritívoro', 'Piscívoro', 'Planctívoro', 'Carnívoro tope'], 'Aprovecha materia que otros ya no usan y la devuelve a la red.'],
      ['En el río Magdalena, ¿qué es la subienda?', ['La migración de peces río arriba, en aguas bajas', 'El aumento del caudal por las lluvias', 'La época en que se prohíbe pescar', 'La marea que entra por la desembocadura'], 'Peces como el bocachico salen de las ciénagas y remontan el río; por eso importa que estén conectados.'],
      ['Se construye un dique que separa una ciénaga del río. ¿Qué le pasa a la pesca?', ['Baja, porque los peces no pueden entrar a criar ni salir a migrar', 'Sube, porque los peces quedan atrapados para siempre', 'No cambia, porque los peces viven toda la vida en el mismo sitio', 'Sube, porque la ciénaga queda sin depredadores'], 'Las ciénagas son criaderos: sin conexión, el ciclo de vida se corta.'],
    ],
    escena: { cam: { az: 0.55, pol: 1.16, dist: 10.8, y: 1.9, ancho: 6 },
      crear(T, g) {
        const o = {}; g.add(T.en(T.sombra(4), 0, -0.02, 0)); o.b = ['#5DAF46', '#F2C46B', '#6DB9DA', '#F08A4B'].map((c) => { const m = T.caja(1, 0.62, 1, c, { rug: 0.55 }); g.add(m); return m; }); o.v = [T.grupo(), T.grupo(), T.grupo(), T.grupo()];
        for (let i = 0; i < 16; i++) { const d = i % 2 ? T.diatomea(i % 4 === 1 ? 1 : 0, 1.2) : T.esfera(0.1, T.C.alga, { emis: 0.2 }), a = i * 0.39; d.a = a; o.v[0].add(d); } for (let i = 0; i < 5; i++) { const d = T.daphnia(0.85); d.a = i * 1.26; o.v[1].add(d); } for (let i = 0; i < 2; i++) { const d = T.pez('#A9D3E6', 0.8, 'sardina'); d.a = i * 3.14 + 0.6; o.v[2].add(d); } const b = T.pez('#A98B62', 1.7, 'bagre'); b.a = 0; o.v[3].add(b); g.add(...o.v); o.t = [0, 1, 2, 3].map(() => { const t = T.rot('', 0.3); g.add(t); return t; }); return o;
      },
      actualizar(o, r, p) { const A = 4.1 * Math.min(1, 0.55 + 0.45 * Math.log10(p.E / 500) / 1.78), h = 0.62; o.b.forEach((m, i) => { const l = A * Math.sqrt(r.l[i] / r.l[0]); m.scale.set(l, 1, l); m.position.y = h / 2 + i * (h + 0.02); o.t[i].texto(`${N(r.l[i], 3)} kcal`).position.set(-l / 2 - 0.35, h * (i + 0.75), l / 2 + 0.3); const prox = i < 3 ? A * Math.sqrt(r.l[i + 1] / r.l[0]) : 0; o.v[i].children.forEach((d) => { d.r = i < 3 ? (l + prox) / 4 : 0; }); o.v[i].position.y = h * (i + 1) + [0.14, 0.42, 0.3, 0.55][i]; }); },
      animar(o, t) { o.v.forEach((v, i) => v.children.forEach((d) => { const a = d.a + t * [0.08, 0.2, 0.4, 0][i]; if (i === 3) { d.position.set(0, 0.06 * Math.sin(t), 0); d.rotation.y = 0.5 + 0.25 * Math.sin(t * 0.5); } else { const q = Math.max(d.r * 1.25, 0.35); d.position.set(q * Math.cos(a), 0, q * Math.sin(a)); d.rotation.y = -a - Math.PI / 2; } if (d.cola) d.cola.rotation.y = 0.5 * Math.sin(t * 6 + i); })); } },
    casos: [{ que: '10.000 kcal con 10 %: nivel 4', calc: () => M.energia(10000, 10, 4), ref: 10, tol: 1e-9, fuente: 'A mano' }],
  });
})();
