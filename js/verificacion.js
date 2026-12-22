/* Comprobaciones contra valores que no salen de este código. */
(function (G) {
  'use strict';
  const HIDRO = (G.HIDRO = G.HIDRO || {}), M = HIDRO.motor, m = (que, calc, ref, tol, fuente) => ({ grupo: 'motor', que, calc, ref, tol, fuente });
  HIDRO.CASOS = [
    m('Oxígeno de saturación a 20 °C, mg/L', () => M.odSat(20), 9.09, 0.01, 'Standard Methods, tabla 4500-O'),
    m('Oxígeno de saturación a 30 °C, mg/L', () => M.odSat(30), 7.56, 0.01, 'Standard Methods, tabla 4500-O'),
    m('Oxígeno de saturación en el mar a 25 °C y 35 g/kg, mg/L', () => M.odSat(25, 0, 35), 6.75, 0.03, 'García y Gordon (1992)'),
    m('Densidad del agua a 25 °C, kg/m³', () => M.densidad(25), 997.047, 0.005, 'Tabla del CRC Handbook'),
    m('Densidad del agua a 4 °C, kg/m³', () => M.densidad(4), 999.975, 0.002, 'Tabla del CRC Handbook'),
    m('Presión a 2.600 m, atm', () => M.presion(2600), 0.728, 0.001, 'Atmósfera estándar: 73,8 kPa'),
    m('Pastoreo con g = 0: igual a la logística', () => M.pastoreo(5, 0.7, 0, 200, 6), M.logistica(5, 0.7, 200, 6), 1e-9, 'Otra ecuación'),
    m('Pastoreo: ecuación exacta frente a pasos cortos', () => M.pastoreo(20, 0.6, 0.45, 200, 5), (() => { let A = 20; for (let i = 0; i < 500; i++) A = M.rk4((t, a) => 0.6 * a * (1 - a / 200) - 0.45 * a, 0, A, 0.01); return A; })(), 1e-6, 'Integración numérica'),
    m('Buchón sin retiro a los 40 días: igual a la logística', () => M.buchon(1, Math.LN2 / 10, 50, 0, 40)[40][1], M.logistica(1, Math.LN2 / 10, 50, 40), 1e-4, 'Ecuación exacta'),
    m('Oxígeno promedio de un día', () => { const d = M.dia({ P: 1, R: 0.3, ka: 0.1, Os: 7.5 }).slice(1); return d.reduce((a, q) => a + q[1], 0) / d.length; }, 7.5 + (1 / Math.PI - 0.3) / 0.1, 0.005, 'Balance del día a mano: Os + (P<sub>máx</sub>/π − R) ÷ ka'),
  ];
  HIDRO.verificar = () => HIDRO.CASOS.map((c) => { let v; try { v = c.calc(); } catch (e) { v = NaN; } return { ...c, v, ok: Math.abs(v - c.ref) <= (c.tol || 0) + 1e-12 }; });
})(typeof window !== 'undefined' ? window : globalThis);
