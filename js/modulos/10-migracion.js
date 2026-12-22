/* U3. Migración vertical diaria del zooplancton. */
(function () {
  const M = HIDRO.motor, { N, frac } = M, hora = (h) => `${Math.floor(h) % 24}:${String(Math.round((h % 1) * 60)).padStart(2, '0')}`;
  const prof = (p, h) => { const I = M.sol(h, p.I), k = M.kSecchi(p.s); return Math.max(0.5, Math.min(p.H - 0.5, I > p.Ic ? Math.log(I / p.Ic) / k : 0.5)); };
  HIDRO.modulo({
    id: 'migracion', grupo: 's2', unidad: 'U3', orden: 10, corto: 'Migración vertical', titulo: 'Migración vertical del zooplancton',
    idea: 'De noche el zooplancton sube a comer algas; de día baja a lo oscuro, donde los peces no lo ven. Es un trato entre comer y no ser comido.',
    controles: [
      { id: 'h', et: 'Hora', un: 'h', min: 0, max: 24, paso: 0.25, ini: 12 }, { id: 's', et: 'Disco Secchi', un: 'm', min: 0.3, max: 12, log: true, ini: 3 }, { id: 'H', et: 'Profundidad del lago', un: 'm', min: 4, max: 60, paso: 1, ini: 25 },
      { id: 'Ic', et: 'Luz con la que un pez lo alcanza a ver', un: 'µmol/m²·s', min: 0.01, max: 20, log: true, ini: 0.5, ayuda: 'El zooplancton busca quedar por debajo de esta luz.' },
    ],
    extra: { I: 2000 },
    escenarios: [['Mediodía en un lago claro', { h: 12, s: 6, H: 40, Ic: 0.5 }], ['Medianoche', { h: 0, s: 6, H: 40, Ic: 0.5 }], ['Agua turbia al mediodía', { h: 12, s: 0.6, H: 25, Ic: 0.5 }], ['Lago poco profundo', { h: 12, s: 6, H: 6, Ic: 0.5 }]],
    calcular(p) { const I = M.sol(p.h, p.I), k = M.kSecchi(p.s), z = prof(p, p.h), zm = prof(p, 12), ideal = Math.max(0, Math.log(p.I / p.Ic) / k); return { I, k, z, zm, ideal, Iz: M.luz(I, k, z), am: zm - 0.5, v: ((zm - 0.5) * 100) / 60 }; },
    resultados: (r, p) => [[`Profundidad a las ${hora(p.h)}`, N(r.z, 3), 'm', { principal: 1 }], ['Recorrido entre noche y mediodía', N(r.am, 3), 'm', { principal: 1 }], ['Luz en la superficie', N(r.I, 3), 'µmol/m²·s'], ['Luz donde está', N(r.Iz, 3), 'µmol/m²·s']],
    revision: (r, p) => [{ ok: r.ideal <= p.H - 0.5, t: r.ideal <= p.H - 0.5 ? 'El lago es bastante hondo: encuentra refugio oscuro al mediodía.' : 'El lago es muy bajo o muy claro: ni en el fondo hay oscuridad suficiente y los peces lo ven.' }, { ok: null, t: 'Es un modelo simplificado: solo tiene en cuenta la luz. También influyen el oxígeno del fondo, la temperatura y el alimento.' }],
    viendo: (r, p) => (r.I > 0 ? `Hay sol: el zooplancton está a ${N(r.z, 3)} m, y los peces que cazan con la vista rondan la parte iluminada.` : 'Es de noche: el zooplancton sube a comer algas en la superficie, donde los peces casi no lo ven.'),
    ojo: 'No baja porque la luz le haga daño ni para hacer fotosíntesis, que no hace. Baja para que no lo vean.',
    modelo: (r, p) => [{ t: 'Luz a esa hora', f: `<i>I</i>₀ = 2.000·sen${frac('π(<i>h</i> − 6)', 12)}`, s: r.I > 0 ? `${N(r.I)} µmol/m²·s` : 'Es de noche: 0' }, { t: 'Profundidad donde la luz baja hasta el límite', f: `<i>z</i> = ${frac('ln(<i>I</i>₀ ÷ <i>I</i><sub>c</sub>)', '<i>k</i>')}, con <i>k</i> = 1,7 ÷ Secchi`, s: r.I > p.Ic ? `ln(${N(r.I)} ÷ ${N(p.Ic)}) ÷ ${N(r.k)} = ${N(Math.log(r.I / p.Ic) / r.k)} m; en este lago queda a <b>${N(r.z)} m</b>` : 'No hay luz que lo delate: sube a <b>0,5 m</b>' }],
    grafica: (r, p) => ({ titulo: 'Un viaje de ida y vuelta cada día', ejeX: { et: 'Hora', un: 'h', min: 0, max: 24, paso: 3 }, ejeY: { et: 'Metros bajo la superficie', min: -p.H, max: 0 }, series: [{ nombre: 'Zooplancton', color: 3, puntos: M.muestra((h) => -prof(p, h), 0, 24, 192) }], bandas: [{ x0: 0, x1: 6, tono: 'gris', abajo: true, et: 'noche' }, { x0: 18, x1: 24, tono: 'gris', abajo: true, et: 'noche' }], puntos: [{ x: p.h, y: -r.z, et: `${N(r.z, 3)} m` }] }),
    reto(z) {
      if (z.ent(1, 2) === 1) { const a = z.ent(8, 30), h = z.ent(2, 4); return { q: `Unas Daphnia bajan ${a} m en ${h} h al amanecer. ¿Cuál es su velocidad en mm/s?`, r: (a * 1000) / (h * 3600), un: 'mm/s', e: `${a * 1000} mm ÷ ${N(h * 3600, 6)} s = ${N((a * 1000) / (h * 3600))} mm/s.` }; }
      const k = z.paso(0.3, 1.5, 0.1), I = z.de([500, 1000, 2000]), c = z.de([0.5, 1, 2]), v = Math.log(I / c) / k; return { q: `La superficie recibe ${N(I, 5)} µmol/m²·s y k = ${N(k)} m⁻¹. ¿A cuántos metros la luz baja a ${N(c)} µmol/m²·s, donde el zooplancton queda a salvo?`, r: v, un: 'm', e: `z = ln(${N(I / c, 5)}) ÷ ${N(k)} = ${N(Math.log(I / c))} ÷ ${N(k)} = ${N(v)} m.` };
    },
    conceptos: [
      ['¿Por qué baja el zooplancton durante el día?', ['Para esconderse de los peces que cazan con la vista', 'Para buscar luz y hacer fotosíntesis', 'Porque el sol aumenta su peso', 'Porque en el fondo hay más algas'], 'En lo oscuro no lo ven. De noche sube, porque las algas están arriba.'],
      ['En un lago sin peces, ¿qué se espera de la migración vertical?', ['Que sea menor o desaparezca', 'Que sea mucho mayor', 'Que ocurra al revés, por la presión', 'Que se haga solo en sentido horizontal'], 'Sin depredadores visuales no vale la pena alejarse de la comida.'],
      ['¿Qué efecto tiene la migración sobre los nutrientes?', ['Lleva a lo profundo lo que se comió en la superficie', 'Sube los sedimentos del fondo a la superficie', 'Elimina el fósforo del lago', 'Convierte los nutrientes en oxígeno'], 'Come arriba y excreta abajo: conecta la superficie con el fondo.'],
    ],
    escena: { cam: { az: 0.36, pol: 1.3, dist: 11.2, y: 2.5, ancho: 6.2 },
      crear(T, g) { const o = { y: 2 }; o.c = T.columna({ w: 5, h: 4.4, d: 2.7, op: 0.86 }); o.sol = T.astro(); o.lu = T.astro(T.C.luna, 0.26); o.al = T.enjambre({ n: 130, r: 0.045, color: T.C.alga, caja: [4.8, 0.9, 2.5], vel: 0.12, emis: 0.3 }); o.al.obj.position.y = 3.45; o.z = T.banco(Array.from({ length: 22 }, (_, i) => (i % 3 ? T.daphnia(0.78) : T.copepodo(0.8))), { x: [-2.1, 2.1], y: [0.4, 1], z: [-1, 1] }, 0.25); o.p = T.banco([0, 1, 2].map((i) => T.pez(i % 2 ? T.C.pez2 : T.C.pez, 0.85, i === 1 ? 'sardina' : 'bocachico')), { x: [-1.9, 1.9], y: [2.6, 4], z: [-0.8, 0.8] }, 0.6); o.t = T.rot('', 0.4); g.add(o.c.g, o.sol, o.lu, o.al.obj, o.z.g, o.p.g, o.t); return o; },
      actualizar(o, r, p) { const T = HIDRO.tres, a = (Math.PI * (p.h - 6)) / 12, H = 4.4, l = Math.max(0, Math.sin(a)); [[o.sol, a], [o.lu, a + Math.PI]].forEach(([m, b]) => { m.position.set(-2.5 * Math.cos(b), 4.35 + 0.95 * Math.sin(b), -1); m.visible = Math.sin(b) > -0.02; }); const L = p.H; o.c.pinta((u) => T.mez('#03141D', '#7FD6E6', 0.12 * u + l * Math.pow(Math.exp(-r.k * (1 - u) * L), 0.3))); const y = H * (1 - r.z / p.H); o.z.caja.y = [Math.max(0.25, y - 0.45), Math.min(4.2, Math.max(0.7, y + 0.35))]; o.p.caja.y = l > 0 ? [Math.min(3.4, Math.max(1.4, y + 0.6)), 4.05] : [0.8, 3.6]; o.t.texto(`${hora(p.h)}   a ${N(r.z, 3)} m`).position.set(1.35, 4.85, 1.2); },
      animar(o, t, dt) { o.c.ola(t); o.al.mover(dt); o.z.mover(t, dt); o.p.mover(t, dt); } },
    casos: [{ que: 'I₀ = 2.000, límite 2 y k = 0,5: metros', calc: () => Math.log(1000) / 0.5, ref: 13.816, tol: 0.001, fuente: 'A mano: 3 × 2,3026 ÷ 0,5' }],
  });
})();
