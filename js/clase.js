/* Clases paso a paso, página de inicio con el acuario y glosario.
   Cada clase se arma sola con js/basico.js: la idea en frases cortas, los pasos en la escena, una misión, las palabras y las preguntas. */
(function (G) {
  'use strict';
  const HIDRO = (G.HIDRO = G.HIDRO || {}), F = HIDRO.formato, { rico, esc } = F, K = (HIDRO.clase = {});
  /** Título en forma de pregunta y ser vivo que se gana al terminar. */
  K.INFO = {
    organismos: ['¿Quién vive en el agua?', 'una Daphnia'], partes: ['¿Qué partes tiene un lago?', 'una enea'], cadena: ['¿Quién se come a quién?', 'unas sardinas'], medidas: ['¿Qué quiere decir mg/L?', 'un copépodo'],
    luz: ['¿Hasta dónde llega la luz?', 'unas diatomeas'], oxigeno: ['¿Cómo respiran los peces?', 'un bocachico'], estratificacion: ['¿Por qué el fondo está frío?', 'un pez plateado'], ambientes: ['¿Río, lago o estuario?', 'una piedra con algas'], botellas: ['¿Cuánto oxígeno hacen las algas?', 'una elodea'], nutrientes: ['¿Qué necesitan las algas?', 'unas algas doradas'], trofico: ['¿Por qué un lago se pone verde?', 'un nenúfar'], dianoche: ['¿Qué pasa en el agua de noche?', 'un pez dorado'],
    red: ['¿Cómo se cuenta lo que casi no se ve?', 'un rotífero'], migracion: ['¿Quién juega a las escondidas?', 'más Daphnia'], pastoreo: ['¿Quién limpia el agua?', 'una Daphnia grande'], perifiton: ['¿Por qué resbalan las piedras?', 'un caracol'], zonacion: ['¿Dónde crece cada planta?', 'más plantas sumergidas'], buchon: ['¿Cómo se frena el buchón?', 'un buchón con flor'],
    bmwp: ['¿Qué animales avisan que el agua está limpia?', 'una efímera'], diversidad: ['¿Qué es un río variado?', 'una libélula joven'], vertimiento: ['¿Qué le hacen las aguas negras al río?', 'un gusano rojo'], energia: ['¿Por qué hay pocos peces grandes?', 'un bagre'], mercurio: ['¿Cómo llega el mercurio al pescado?', 'más sardinas'], peces: ['¿Cuándo se puede pescar un pez?', 'un bagre grande'],
  };
  /** Misiones: valores al empezar, qué hacer, cuándo se cumple, pista y una solución (la usa la prueba automática). */
  K.MISION = {
    organismos: [{ o: 'daphnia' }, 'Busca en la lista un ser vivo del bentos, es decir, uno que viva en el fondo.', (r) => r.o[2] === 'bentos', 'Prueba con un gusano, un caracol o un insecto joven.', { o: 'caracol' }],
    partes: [{ z: 'litoral' }, 'Encuentra la parte del lago con agua fría y oscura, donde no crecen algas.', (r, p) => p.z === 'profunda', 'Está debajo de las aguas abiertas.', { z: 'profunda' }],
    cadena: [{ q: 'normal' }, 'Haz que las algas aumenten. Escoge algo que pase en el lago.', (r) => r.q[2][0] > 150, '¿Qué pasa si falta el animal que se las come?', { q: 'daphnia' }],
    medidas: [{ m: 100, V: 2 }, 'Baja la concentración a 10 mg/L sin quitar nada: agrega agua.', (r, p) => r.c <= 10 && p.m >= 100, '100 mg repartidos en 10 litros son 10 mg en cada litro.', { m: 100, V: 10 }],
    luz: [{ s: 0.8, z: 3 }, 'Aclara el agua hasta que la luz llegue a más de 15 metros.', (r) => r.zf > 15, 'Mueve la barra del disco Secchi hacia la derecha.', { s: 8 }],
    oxigeno: [{ T: 30, h: 0, S: 0, O: 1 }, 'Salva a los peces: sube el oxígeno hasta que dejen la superficie y naden abajo.', (r, p) => p.O >= 4, 'Necesitan al menos 4 mg/L.', { O: 5 }],
    estratificacion: [{ Ts: 30, Tf: 24, zt: 7, H: 20, Do: 1, t: 60 }, 'Mezcla el embalse: enfría la superficie hasta que desaparezcan las capas.', (r) => !r.capas, 'El fondo está a 24 °C. Acerca la superficie a esa temperatura.', { Ts: 24.5 }],
    ambientes: [{ c: 'res', V: 5, Q: 2, mu: 0.4 }, 'Convierte esta laguna en un río: sube el caudal hasta que el agua se vaya en menos de un día.', (r, p) => p.c === 'res' && r.t < 1, 'Mueve la barra del caudal casi hasta el final.', { Q: 100 }],
    botellas: [{ oi: 7, oc: 6, oo: 5.5, t: 4 }, 'Haz que las algas de la botella clara ganen: que termine con más de 7, lo que tenía al comienzo.', (r) => r.n > 0, 'Sube el oxígeno de la botella clara.', { oc: 9 }],
    nutrientes: [{ N: 300, P: 1, I: 300, T: 27 }, 'Sube la tabla del fósforo (P) hasta que ya no sea la más baja del barril.', (r) => r.i !== 1, 'Mueve la barra del fósforo hacia la derecha.', { P: 60 }],
    trofico: [{ s: 0.5, c: 120, p: 100 }, 'Limpia el lago: baja la clorofila, que son las algas, hasta que el índice quede por debajo de 50.', (r) => r.b < 50, 'Necesitas menos de 7 µg/L de clorofila.', { c: 4 }],
    dianoche: [{ P: 2, R: 0.7, ka: 0.08, T: 28, h: 6 }, 'Busca una hora en que haya más de 10 mg/L de oxígeno.', (r) => r.O > 10, 'Tiene que haber pasado buena parte del día con sol.', { h: 15 }],
    red: [{ d: 0.3, L: 6, e: 100, Vm: 100, s: 10, n: 20 }, 'Cuenta más animales hasta que el error baje de 10 %.', (r) => r.err !== null && r.err < 10, 'Hay que contar unos 400.', { n: 420 }],
    migracion: [{ h: 12, s: 3, H: 25, Ic: 0.5 }, 'Mueve la hora hasta que todo el zooplancton suba a la superficie.', (r) => r.z <= 0.5, 'Suben cuando nadie los ve.', { h: 22 }],
    pastoreo: [{ D: 5, F: 15, x: 0, mu: 0.4, A: 60, t: 10 }, 'Agrega Daphnia hasta que el agua se aclare.', (r) => r.r <= 0, 'Con unas 30 por litro alcanza.', { D: 45 }],
    perifiton: [{ c: 'col', su: 'epiliton', t: 3, r: 0.35, K: 1000000 }, 'Deja pasar los días hasta que la capa viva llegue a la mitad de lo máximo.', (r, p) => p.c === 'col' && r.pc >= 50, 'Tarda unas tres semanas.', { t: 25 }],
    zonacion: [{ s: 0.4, m: 10, H: 8 }, 'Aclara el agua hasta que las plantas hundidas lleguen a más de 3 metros.', (r) => r.zc > 3, 'Mueve la barra del disco Secchi hacia la derecha.', { s: 4 }],
    buchon: [{ A: 5, td: 12, K: 40, c: 0, t: 60 }, 'Saca suficiente buchón cada día para que la mancha se achique.', (r, p) => p.c > r.hoy, 'Crece unas 0,25 hectáreas al día: hay que sacar más que eso.', { c: 0.4 }],
    bmwp: [{ k: 3, f: '0.0.0.0.0.0.0.0.5.0.0.0.0.22.34.210.95' }, 'Este río está mal. Escribe cuántos hay de las familias de 10 y 9 puntos hasta que el índice pase de 60.', (r) => r.B > 60, 'Basta con uno de cada una: Perlidae, Psephenidae, Gomphidae, Hydrobiosidae y Leptophlebiidae.', { f: '1.1.1.1.1.0.0.0.5.0.0.0.0.22.34.210.95' }],
    diversidad: [{ a: 12, b: 12, c: 12, d: 12, e: 190, f: 12 }, 'Quita gusanos rojos (quironómidos) hasta que el índice de Shannon pase de 1,5.', (r) => r.H > 1.5, 'Ninguno debe mandar sobre los demás.', { e: 20 }],
    vertimiento: [{ Q: 3, q: 400, Lv: 300, v: 0.3, H: 1.2, T: 25, x: 20 }, 'Reduce las aguas negras hasta que el oxígeno nunca baje de 4 mg/L.', (r) => r.Oc >= 4, 'Baja el caudal del vertimiento.', { q: 50 }],
    energia: [{ E: 1000, e: 10, n: 4, kg: 1 }, 'Haz que a los bagres les lleguen al menos 20 unidades de energía.', (r) => r.l[3] >= 20, 'Arriba llega la milésima parte de lo que hacen las algas.', { E: 25000 }],
    mercurio: [{ C: 0.02, f: 5, n: 3, g: 400, m: 65 }, 'Baja la contaminación hasta que el bagre tenga menos de 0,5 mg/kg, el límite para venderlo.', (r) => r.l[3] <= 0.5, 'El bagre tiene 125 veces lo de las algas.', { C: 0.002 }],
    peces: [{ Li: 45, k: 0.45, t: 0.5, b: 3, a: 0.012, Lm: 25 }, 'Deja crecer el pez hasta que pase la línea roja y se pueda pescar.', (r, p) => r.L >= p.Lm, 'Necesita casi dos años.', { t: 2.5 }],
  };
  /** Parte un texto en pantallas de una o dos frases. */
  K.trozos = (t) => { const o = []; for (const f of t.match(/[^.?!:]+(?:[:][^.?!]+)?[.?!]+(?=\s|$)|[^.?!]+$/g) || [t]) { const s = f.trim(), u = o[o.length - 1]; if (u && (u + ' ' + s).length <= 135) o[o.length - 1] = u + ' ' + s; else o.push(s); } return o; };
  /** Pantallas de la clase de un módulo. */
  K.armar = (m, z) => {
    const b = HIDRO.BASICO[m.id], p0 = { ...(m.extra || {}), ...Object.fromEntries(m.controles.map((c) => [c.id, c.ini])) };
    const pasos = b.pasos || m.escenarios.map(([n, v]) => { const p = { ...p0, ...v }; return [n, v, F.plano(m.viendo(m.calcular(p), p))]; }), ms = K.MISION[m.id], pr = (b.preg || m.conceptos).map((q) => HIDRO.concepto({ conceptos: [q] }, z));
    return [...K.trozos(b.exp || m.idea).map((t, i) => ({ t: 'idea', i, x: t, v: pasos[0][1] })), ...pasos.map(([n, v, x], i) => ({ t: 'paso', n, x, v, i, de: pasos.length })), { t: 'mision', x: ms[1], pista: ms[3], v: ms[0], ok: ms[2] }, { t: 'palabras', l: b.pal, v: pasos[pasos.length - 1][1] }, ...pr.map((q, i) => ({ t: 'preg', q, i, de: pr.length })), { t: 'fin' }];
  };
  if (typeof document === 'undefined') return;

  const $ = (id) => document.getElementById(id), hecho = () => { const d = HIDRO.lab.datos(); return (d.hecho = d.hecho || {}); }, orden = () => HIDRO.MODULOS, VOZ = 'speechSynthesis' in G;
  const ICO = { voz: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>', ok: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7"/></svg>', mal: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>' };
  let C = null, pista = 0;
  const callar = () => { if (VOZ) G.speechSynthesis.cancel(); };
  function leer(t) { if (!VOZ) return; const s = G.speechSynthesis; if (s.speaking) { s.cancel(); return; } const u = new SpeechSynthesisUtterance(t), v = s.getVoices().filter((q) => /^es/i.test(q.lang)); u.lang = 'es-CO'; u.voice = v.find((q) => /es.(CO|MX|US|419)/i.test(q.lang)) || v[0] || null; u.rate = 0.95; s.speak(u); }

  // ---------------------------------------------------------------- Clase
  K.abrir = (m, z, denuevo) => { if (!C || C.m !== m || denuevo) C = { m, l: K.armar(m, z), i: 0, z }; pintar(true); };
  K.cerrar = () => { callar(); document.body.classList.remove('corta', 'mision', 'finclase'); };
  K.enMision = () => !!C && C.l[C.i].t === 'mision';
  function pintar(primera) {
    callar(); clearTimeout(pista); const s = C.l[C.i], m = C.m, n = C.l.length - 1, tit = K.INFO[m.id][0], c = document.body.classList;
    c.toggle('corta', s.t === 'preg' || s.t === 'palabras'); c.toggle('mision', s.t === 'mision'); c.toggle('finclase', s.t === 'fin');
    if (s.v) HIDRO.lab.fijar(s.v);
    const cab = { idea: s.i ? '' : `<h1>${tit}</h1>`, paso: `<p class="cl-k">Mira la escena, ${s.i + 1} de ${s.de}</p><h1>${rico(s.n || '')}</h1>`, mision: '<p class="cl-k">Ahora te toca a ti</p><h1>Tu misión</h1>', palabras: '<h1>Palabras que ya conoces</h1>', preg: `<p class="cl-k">Pregunta ${s.i + 1} de ${s.de}</p>`, fin: '<h1>¡Terminaste esta clase!</h1>' }[s.t];
    const cuerpo = s.t === 'palabras' ? `<dl class="cl-pal">${s.l.map(([a, b]) => `<div><dt>${rico(a)}</dt><dd>${rico(b)}</dd></div>`).join('')}</dl>` : s.t === 'preg' ? `<h1 class="cl-q" id="cl-q">${rico(s.q.q)}</h1><div class="cl-ops">${s.q.ops.map((o, k) => `<button type="button" data-op="${k}">${rico(o)}</button>`).join('')}</div>` : s.t === 'fin' ? fin() : `<p class="cl-t">${rico(s.x)}</p>`;
    $('clase').innerHTML = `<div class="cl-b" role="progressbar" aria-label="Avance de la clase" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${C.i}">${C.l.slice(0, n).map((_, k) => `<i${k < C.i ? ' class="ya"' : k === C.i ? ' class="hoy"' : ''}></i>`).join('')}</div>${cab}${cuerpo}${s.t === 'fin' ? '' : `<div class="cl-ex">${VOZ ? `<button type="button" class="cl-voz" data-voz>${ICO.voz}Escuchar</button>` : ''}<button type="button" class="cl-lab" data-lab>Ir al laboratorio</button></div>`}`;
    $('clase-pie').innerHTML = s.t === 'fin' ? '' : `<div id="cl-res" role="status"></div><div class="cl-nav"><button type="button" class="btn sec" data-ir="-1"${C.i ? '' : ' disabled'}>Atrás</button><button type="button" class="btn" data-ir="1">Siguiente</button></div>`;
    if (s.t === 'preg' && s.dio !== undefined) marcar(s); else if (s.t === 'preg') sig(false, 'Escoge una'); if (s.t === 'mision') { K.tras(HIDRO.lab.estado().r, HIDRO.lab.estado().p); pista = setTimeout(() => { if (K.enMision() && !s.logro) $('cl-res').innerHTML = `<p class="cl-pista"><b>Pista:</b> ${rico(s.pista)}</p>`; }, 12000); }
    if (!primera) { G.scrollTo(0, 0); $('ficha').scrollTop = 0; $('clase').focus({ preventScroll: true }); }
  }
  const sig = (ok, t = 'Siguiente') => { const b = document.querySelector('[data-ir="1"]'); b.disabled = !ok; b.textContent = t; };
  // Resultado que se muestra durante la misión: el que hay que cambiar (por defecto, el primero).
  const LEE = { luz: 1, vertimiento: 1, red: 4, pastoreo: 1, botellas: 1, perifiton: 1 }, SIN = ['partes', 'cadena'], DICE = { luz: 'La luz llega hasta', bmwp: 'Puntos en total', trofico: 'Índice' };
  /** Después de cada cálculo revisa si la misión se cumplió. */
  K.tras = (r, p) => {
    if (!K.enMision() || !$('cl-res')) return; const s = C.l[C.i], pr = SIN.includes(C.m.id) ? null : C.m.resultados(r, p)[LEE[C.m.id] || 0]; let ok = false; try { ok = s.ok(r, p); } catch (e) { ok = false; }
    if (ok && !s.logro) { s.logro = true; clearTimeout(pista); $('cl-res').innerHTML = `<p class="cl-si">${ICO.ok}<span><b>¡Lo lograste!</b> Mira cómo cambió la escena.</span></p>`; } sig(true, s.logro ? 'Siguiente' : 'Saltar'); document.querySelector('[data-ir="1"]').classList.toggle('sec', !s.logro);
    let v = $('cl-v'); if (!v) { v = document.createElement('p'); v.id = 'cl-v'; v.className = 'cl-v'; $('clase').querySelector('.cl-t').after(v); } v.innerHTML = pr ? `${DICE[C.m.id] || rico(pr[0])}: <b>${typeof pr[1] === 'string' ? rico(pr[1]) : F.num(pr[1], (pr[3] || {}).d ?? 1)} ${rico(pr[2] || '')}</b>` : ''; v.hidden = !pr;
  };
  function marcar(s) {
    document.querySelectorAll('[data-op]').forEach((b, k) => { b.disabled = true; b.classList.toggle('si', k === s.q.r); b.classList.toggle('no', k === s.dio && k !== s.q.r); }); const ok = s.dio === s.q.r;
    $('cl-res').innerHTML = `<p class="${ok ? 'cl-si' : 'cl-no'}">${ok ? ICO.ok : ICO.mal}<span><b>${ok ? '¡Muy bien!' : 'Casi. La correcta es la verde.'}</b> ${rico(s.q.e)}</span></p>`; sig(true);
  }
  function fin() {
    const q = C.l.filter((s) => s.t === 'preg'), b = q.filter((s) => s.dio === s.q.r).length, h = hecho(), nuevo = h[C.m.id] === undefined, l = orden(), sg = l.slice(l.indexOf(C.m) + 1).concat(l).find((m) => h[m.id] === undefined && m !== C.m); h[C.m.id] = Math.max(h[C.m.id] || 0, b); HIDRO.lab.guardar(); K.riel(); verAcuario();
    return `<p class="cl-t">Acertaste <b>${b} de ${q.length}</b>.${nuevo ? ` Ganaste ${K.INFO[C.m.id][1]} para tu acuario. ¡Mira la escena!` : ''}</p><p class="cl-v">Tu acuario: <b>${Object.keys(h).filter((k) => K.INFO[k]).length} de ${l.length}</b></p><div class="cl-fin">${sg ? `<a class="btn" href="#${sg.id}">Siguiente clase: ${K.INFO[sg.id][0]}</a>` : ''}<button type="button" class="btn sec" data-otra>Repetir esta clase</button><button type="button" class="btn sec" data-lab>Abrir el laboratorio de este tema</button><a class="btn sec" href="#inicio">Volver al inicio</a></div>`;
  }
  K.iniciar = () => {
    $('ficha').addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b || !C || !document.body.classList.contains('enclase')) return; const s = C.l[C.i];
      if (b.dataset.ir) { C.i = Math.max(0, Math.min(C.l.length - 1, C.i + Number(b.dataset.ir))); pintar(); }
      else if (b.dataset.op !== undefined) { s.dio = Number(b.dataset.op); callar(); marcar(s); const n = document.querySelector('[data-ir="1"]'); n.focus({ preventScroll: true }); if (G.innerWidth < 900) $('cl-res').scrollIntoView({ block: 'nearest' }); }
      else if (b.dataset.voz !== undefined) leer([...$('clase').querySelectorAll('h1, .cl-t, dt, dd, [data-op]')].map((x) => x.textContent.replace(/[.?!]?$/, (q) => q || '.')).join(' '));
      else if (b.dataset.otra !== undefined) K.abrir(C.m, C.z, true); else if (b.dataset.lab !== undefined) HIDRO.lab.nivel('completo');
    });
    $('inicio').addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) HIDRO.lab.datos().nivel = 'basico'; });
    $('gl-b').oninput = palabras; G.addEventListener('pagehide', callar);
  };
  K.riel = () => { const h = hecho(); document.querySelectorAll('#lista a[data-id]').forEach((a) => a.classList.toggle('hecho', h[a.dataset.id] !== undefined)); };

  // ---------------------------------------------------------------- Inicio
  const PARTES = { s0: ['Desde cero', 'Empieza por aquí. No necesitas saber nada antes.'], s1: ['El agua y sus algas', 'Seguimiento 1, unidades 1 y 2'], s2: ['Animales diminutos y plantas', 'Seguimiento 2, unidades 3 y 4'], s3: ['Animales del fondo y peces', 'Seguimiento 3, unidades 5 y 6'] };
  K.inicio = () => {
    callar(); const h = hecho(), l = orden(), n = l.filter((m) => h[m.id] !== undefined).length, sg = l.find((m) => h[m.id] === undefined), IMG = HIDRO.MINIATURAS || {};
    $('in-t').innerHTML = `<h1>Aprende hidrobiología desde cero</h1><p>La hidrobiología estudia los seres vivos del agua. Son ${l.length} clases cortas, con dibujos que se mueven, y por cada una ganas un ser vivo para tu acuario.</p>${sg ? `<a class="btn" href="#${sg.id}">${n ? 'Seguir con' : 'Empezar'}: ${K.INFO[sg.id][0]}</a>` : '<a class="btn" href="#simulacro">Terminaste todas: prueba el simulacro</a>'}<p class="in-n"><span style="--k:${(100 * n) / l.length}%"></span>Tu acuario: ${n} de ${l.length}</p>`;
    $('in-l').innerHTML = Object.entries(PARTES).map(([g, [t, d]]) => `<section><h2>${t}</h2><p>${d}</p><ol>${l.filter((m) => m.grupo === g).map((m) => `<li><a href="#${m.id}"${h[m.id] !== undefined ? ' class="hecho"' : ''}>${IMG[m.id] ? `<img src="${IMG[m.id]}" alt="" width="320" height="200">` : ''}<span><b>${K.INFO[m.id][0]}</b><small>${h[m.id] !== undefined ? `${ICO.ok}Hecha: ${h[m.id]} de ${(HIDRO.BASICO[m.id].preg || m.conceptos).length} aciertos` : esc(F.plano(m.corto))}</small></span></a></li>`).join('')}</ol></section>`).join('');
    verAcuario();
  };
  const verAcuario = () => HIDRO.tres.mostrar('acuario', ACUARIO, hecho(), {});
  const ACUARIO = { cam: { az: 0.3, pol: 1.3, dist: 10.4, y: 1.95, ancho: 6.8 },
    crear(T, g) {
      const o = { v: {}, b: [] }, fijo = (id, m, x, y, z, ry = 0) => { T.en(m, x, y, z); m.rotation.y = ry; g.add(m); (o.v[id] = o.v[id] || []).push(m); }, nada = (id, l, y, vel, x = [-2.6, 2.6]) => { const b = T.banco(l, { x, y, z: [-0.95, 0.95] }, vel); g.add(b.g); o.b.push(b); (o.v[id] = o.v[id] || []).push(b.g); }, n = (k, f) => Array.from({ length: k }, (_, i) => f(i));
      o.c = T.columna({ w: 6.6, h: 3.6, d: 2.8, op: 0.6 }); o.c.pinta((u) => T.mez('#0A4A5C', '#86DCE4', u)); g.add(o.c.g); [[-0.8, -0.6, 0.55], [0.9, 0.7, 0.35], [2.5, -0.4, 0.5]].forEach(([x, z, r]) => g.add(T.en(T.piedra(r, r * 0.6, r * 0.8), x, r * 0.2, z)));
      o.al = T.enjambre({ n: 70, r: 0.035, color: T.C.alga, caja: [6.4, 3.5, 2.6], vel: 0.12, emis: 0.3 }); g.add(o.al.obj); nada('siempre', [T.pez('#E8C15A', 0.7)], [1.2, 2.8], 0.45);
      nada('organismos', [T.daphnia(0.8)], [1.6, 3.2], 0.2); [[-2.9, -0.9], [-2.6, 0.9], [2.9, -1]].forEach(([x, z]) => fijo('partes', T.enea(4.4), x, 0, z)); nada('cadena', n(4, () => T.pez('#B8DCEB', 0.5, 'sardina')), [2.3, 3.3], 0.7); nada('medidas', n(3, () => T.copepodo(0.7)), [1.5, 3.2], 0.25);
      nada('luz', n(5, (i) => T.diatomea(i % 2, 0.9)), [2.4, 3.4], 0.08); nada('oxigeno', [T.pez('#C9D3D8', 1)], [0.7, 1.8], 0.45); nada('estratificacion', [T.pez('#9FC4D8', 0.8)], [0.6, 2.2], 0.5); fijo('ambientes', T.grupo(T.piedra(0.5, 0.34, 0.42, '#6F8A5C'), ...n(12, (i) => T.barra([0.4 * Math.sin(i * 2.4) * 0.8, 0.24, 0.3 * Math.cos(i * 2.4)], [0.45 * Math.sin(i * 2.4), 0.55, 0.32 * Math.cos(i * 2.4)], 0.02, '#5FBF4A'))), 1.7, 0.1, 0.8);
      [[-1.7, -0.4], [-1.45, 0.1]].forEach(([x, z], i) => fijo('botellas', T.elodea(1.5 + 0.3 * i), x, 0, z)); nada('nutrientes', n(5, () => T.diatomea(1, 1)), [1.8, 3.3], 0.1); fijo('trofico', T.nenufar(3.5, 0.42), -1.5, 3.62, 0.7); nada('dianoche', [T.pez('#F0A63C', 0.95)], [1.2, 2.9], 0.5);
      nada('red', n(3, () => T.rotifero(0.8)), [1.6, 3.2], 0.15); nada('migracion', n(5, () => T.daphnia(0.65)), [0.8, 3.2], 0.22); nada('pastoreo', [T.daphnia(1.25)], [1.4, 2.8], 0.2); fijo('perifiton', T.bicho('cara', 1.1), -0.8, 0.42, -0.35, 0.6); [[2.1, -0.9], [1.8, -0.7], [2.3, -0.6]].forEach(([x, z], i) => fijo('zonacion', T.elodea(1.1 + 0.35 * i), x, 0, z)); fijo('buchon', T.buchon(1.5, true), 1.6, 3.62, 0.5);
      fijo('bmwp', T.bicho('efim', 1.2), 0.1, 0.02, 0.95, 0.5); fijo('diversidad', T.bicho('libe', 1.1), -1.9, 0.02, 0.95, -0.4); fijo('vertimiento', T.bicho('quir', 1.1), 2.6, 0.02, 0.95, 0.3); nada('energia', [T.pez('#A98B62', 1.3, 'bagre')], [0.5, 1], 0.3); nada('mercurio', n(5, () => T.pez('#D6E8EE', 0.42, 'sardina')), [2, 3.2], 0.75); nada('peces', [T.pez('#7E6A4C', 1.8, 'bagre')], [0.6, 1.5], 0.35); return o;
    },
    actualizar(o, h) { Object.entries(o.v).forEach(([k, l]) => l.forEach((m) => { m.visible = k === 'siempre' || h[k] !== undefined; })); }, animar(o, t, dt) { o.c.ola(t); o.al.mover(dt); o.b.forEach((b) => { if (b.g.visible) b.mover(t, dt); }); } };

  // ---------------------------------------------------------------- Glosario
  const llano = (t) => F.plano(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function palabras() {
    const q = llano($('gl-b').value.trim()), l = orden().flatMap((m) => HIDRO.BASICO[m.id].pal.map(([a, b]) => [a, b, m])).filter((x, i, y) => y.findIndex((z) => llano(z[0]) === llano(x[0])) === i).sort((a, b) => a[0].localeCompare(b[0], 'es')).filter((x) => !q || llano(x[0] + ' ' + x[1]).includes(q));
    $('gl-l').innerHTML = l.length ? l.map(([a, b, m]) => `<div><dt>${rico(a)}</dt><dd>${rico(b)} <a href="#${m.id}">Ver la clase</a></dd></div>`).join('') : '<p>No está esa palabra. Prueba con otra o con menos letras.</p>';
  }
  K.palabras = () => { callar(); $('gl-b').value = ''; palabras(); };
})(typeof window !== 'undefined' ? window : globalThis);
