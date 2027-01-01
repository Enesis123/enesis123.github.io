// Pist matematigi: egri, yakin nokta, zemin yuksekligi. Three.js'e bagli degil, testte de calisir.
export const DS = 2;
export const kis = (x, a, b) => x < a ? a : x > b ? b : x;
export const ara = (a, b, t) => a + (b - a) * t;
export const yum = (a, b, x) => { const t = kis((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) };
export const aci = a => { a %= Math.PI * 2; return a > Math.PI ? a - Math.PI * 2 : a < -Math.PI ? a + Math.PI * 2 : a };
export const zar = t => () => { t |= 0; t = t + 0x6D2B79F5 | 0; let r = Math.imul(t ^ t >>> 15, 1 | t); r = r + Math.imul(r ^ r >>> 7, 61 | r) ^ r; return ((r ^ r >>> 14) >>> 0) / 4294967296 };

const katmul = (p, t) => {
  const n = p.length, i = Math.floor(t), f = t - i, P = k => p[((i + k) % n + n) % n];
  const a = P(-1), b = P(0), c = P(1), d = P(2), o = [];
  // merkezcil Catmull-Rom (x,z), digerleri yumusak ara deger
  const u = (q, r) => Math.sqrt(Math.hypot(q[0] - r[0], q[1] - r[1])) || 1e-3;
  const t0 = 0, t1 = u(a, b), t2 = t1 + u(b, c), t3 = t2 + u(c, d), T = ara(t1, t2, f);
  for (let k = 0; k < 2; k++) {
    const A1 = (t1 - T) / (t1 - t0) * a[k] + (T - t0) / (t1 - t0) * b[k], A2 = (t2 - T) / (t2 - t1) * b[k] + (T - t1) / (t2 - t1) * c[k], A3 = (t3 - T) / (t3 - t2) * c[k] + (T - t2) / (t3 - t2) * d[k];
    const B1 = (t2 - T) / (t2 - t0) * A1 + (T - t0) / (t2 - t0) * A2, B2 = (t3 - T) / (t3 - t1) * A2 + (T - t1) / (t3 - t1) * A3;
    o[k] = (t2 - T) / (t2 - t1) * B1 + (T - t1) / (t2 - t1) * B2;
  }
  const g = f * f * (3 - 2 * f); for (let k = 2; k < 5; k++) o[k] = ara(b[k], c[k], g);
  return o;
};
const duzle = (a, r, tekrar = 2) => { const n = a.length; for (let q = 0; q < tekrar; q++) { const b = Float32Array.from(a); for (let i = 0; i < n; i++) { let t = 0; for (let k = -r; k <= r; k++) t += b[(i + k + n) % n]; a[i] = t / (2 * r + 1) } } return a };

export function pistKur(T) {
  const p = T.nokta.map(q => [q[0], q[1], q[2] ?? 0, q[3] ?? T.yol ?? 7.5, q[4] ?? T.omuz ?? 4.5]);
  const ham = []; for (let i = 0; i < p.length; i++) for (let k = 0; k < 60; k++) ham.push(katmul(p, i + k / 60));
  const uz = [0]; for (let i = 1; i <= ham.length; i++) { const a = ham[i - 1], b = ham[i % ham.length]; uz.push(uz[i - 1] + Math.hypot(a[0] - b[0], a[1] - b[1])) }
  const L0 = uz[ham.length], n = Math.round(L0 / DS), ds = L0 / n;
  const A = () => new Float32Array(n), x = A(), z = A(), y = A(), w = A(), om = A(), tx = A(), tz = A(), h = A(), k = A();
  for (let i = 0, j = 0; i < n; i++) { const s = i * ds; while (uz[j + 1] < s) j++; const f = (s - uz[j]) / (uz[j + 1] - uz[j]), a = ham[j], b = ham[(j + 1) % ham.length]; x[i] = ara(a[0], b[0], f); z[i] = ara(a[1], b[1], f); y[i] = ara(a[2], b[2], f); w[i] = ara(a[3], b[3], f); om[i] = ara(a[4], b[4], f) }
  duzle(y, 6); duzle(w, 4); duzle(om, 4);
  for (let i = 0; i < n; i++) { const a = (i + 1) % n, b = (i - 1 + n) % n, l = Math.hypot(x[a] - x[b], z[a] - z[b]); tx[i] = (x[a] - x[b]) / l; tz[i] = (z[a] - z[b]) / l; h[i] = Math.atan2(tx[i], tz[i]) }
  for (let i = 0; i < n; i++) k[i] = aci(h[(i + 1) % n] - h[(i - 1 + n) % n]) / (2 * ds);
  duzle(k, 3);
  const L = n * ds, P = { T, n, ds, L, x, z, y, w, om, tx, tz, h, k };
  const S = q => ((q % L) + L) % L;
  P.sar = S;
  P.rampa = (T.rampa || []).map(r => ({ s: r[0] * L, d: r[1], g: r[2], uz: r[3], yuk: r[4] }));
  P.turbo = (T.turbo || []).map(r => ({ s: r[0] * L, d: r[1], g: 2.1, uz: 6 }));
  P.kutu = []; for (const r of T.kutu) for (const d of r[1]) P.kutu.push({ s: r[0] * L, d });
  P.kopru = new Uint8Array(n); for (const [a, b] of T.kopru || []) for (let i = Math.floor(a * n); i <= b * n; i++) P.kopru[i % n] = 1;
  const al = (A, s) => { const u = S(s) / ds, i = Math.floor(u) % n, f = u - Math.floor(u); return ara(A[i], A[(i + 1) % n], f) };
  P.al = al;
  P.yon = s => { const u = S(s) / ds, i = Math.floor(u) % n, f = u - Math.floor(u); return h[i] + aci(h[(i + 1) % n] - h[i]) * f };
  P.nokta = (s, d = 0) => { const u = S(s) / ds, i = Math.floor(u) % n, j = (i + 1) % n, f = u - Math.floor(u), a = ara(tx[i], tx[j], f), b = ara(tz[i], tz[j], f); return { x: ara(x[i], x[j], f) + b * d, z: ara(z[i], z[j], f) - a * d, y: P.zemin(s, d) } };
  P.sinir = s => al(w, s) + al(om, s);
  P.zemin = (s, d) => {
    let q = al(y, s);
    for (const r of P.rampa) { const u = S(s - r.s); if (u < r.uz && Math.abs(d - r.d) < r.g) q += r.yuk * (u / r.uz) ** 1.25 }
    return q;
  };
  /** en yakin pist noktasi: {s,d}. i0 verilirse yalniz civari aranir (ust gecitte karismasin) */
  P.bul = (X, Z, s0) => {
    let en = 1e9, bi = 0; const c = s0 === undefined ? 0 : Math.round(S(s0) / ds), r = s0 === undefined ? n >> 1 : 14;
    for (let q = -r; q <= r; q++) { const i = ((c + q) % n + n) % n, D = (x[i] - X) ** 2 + (z[i] - Z) ** 2; if (D < en) { en = D; bi = i } }
    const u = (X - x[bi]) * tx[bi] + (Z - z[bi]) * tz[bi];
    let i = bi, f = u / ds; if (f < 0) { i = (bi - 1 + n) % n; f += 1 } f = kis(f, 0, 1); const j = (i + 1) % n;
    const a = ara(tx[i], tx[j], f), b = ara(tz[i], tz[j], f), px = ara(x[i], x[j], f), pz = ara(z[i], z[j], f);
    return { s: S((i + f) * ds), d: (X - px) * b - (Z - pz) * a };
  };
  P.fark = (a, b) => { let q = S(a - b); return q > L / 2 ? q - L : q };
  return P;
}
