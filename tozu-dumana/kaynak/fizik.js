// Arac fizigi. Her oyuncu kendi aracini hesaplar, botlari oda sahibi hesaplar.
import { kis, ara, aci } from './pist.js';
export const ARACLAR = {
  simsek: { ad: 'Şimşek', not: 'Dengeli, her piste uyar', hiz: 1, ivme: 1, don: 1, agir: 1, p: [3, 3, 3] },
  ok: { ad: 'Ok', not: 'En hızlısı, toparlanması yavaş', hiz: 1.035, ivme: .8, don: .95, agir: .95, p: [5, 2, 2] },
  tosun: { ad: 'Tosun', not: 'Ağır, çarpanı savurur, yol dışında az yavaşlar', hiz: 1.01, ivme: .9, don: .93, agir: 1.5, toprak: .8, p: [4, 2, 2] },
  kuvet: { ad: 'Küvet', not: 'Çabuk kalkar, iyi döner', hiz: .972, ivme: 1.35, don: 1.1, agir: .85, p: [2, 5, 5] },
};
export const HIZ = 27, LIM_DRIFT = [.85, 1.9, 3.1], DRIFT_TURBO = [0, .75, 1.35, 2.1];
export const F = { SOL: 1, SAG: 2, TURBO: 4, TAKLA: 8, NAZAR: 16, HALI: 32, HAVA: 64, BITTI: 128, SV1: 256, SV2: 512, YOGURT: 1024, FREN: 2048, UCGEN: 4096 };

export function aracKur(P, tip, sira) {
  // baslangic izgarasi: ikili sira, cizginin gerisinde
  const s = P.sar(-9 - sira * 4.2), d = (sira % 2 ? -1 : 1) * 3.1, n = P.nokta(s, d), h = P.yon(s);
  return { tip, o: ARACLAR[tip], x: n.x, y: n.y, z: n.z, vy: 0, mh: h, h, v: 0, kx: 0, kz: 0, s, d, ilerleme: -9 - sira * 4.2, enIleri: 0, yerde: true, havaT: 0, hareketYaptim: false,
    don: 0, kay: 0, drift: 0, driftT: 0, zip: 0, turbo: 0, guc: 1, takla: 0, dokunma: 0, nazar: 0, hali: 0, yogurt: 0, ruzgar: 0, tersT: 0, duvar: 0, olay: [], gaz: 0, toprak: false };
}
export const sv = a => a.drift ? (a.driftT > LIM_DRIFT[2] ? 3 : a.driftT > LIM_DRIFT[1] ? 2 : a.driftT > LIM_DRIFT[0] ? 1 : 0) : 0;
export function hizlan(a, t, guc = 1.36) { if (t > a.turbo || guc > a.guc) { a.turbo = Math.max(t, a.turbo); a.guc = guc } a.v = Math.max(a.v, HIZ * a.o.hiz * 1.08) }
/** darbe: true ise carpildi */
export function vur(a, sure = 1.15) {
  if (a.hali > 0 || a.dokunma > 0) return 'yok';
  if (a.nazar > 0) { a.nazar = 0; a.dokunma = .6; a.olay.push('nazar'); return 'nazar' }
  a.takla = sure; a.dokunma = sure + 1.3; a.turbo = 0; a.drift = 0; a.driftT = 0; a.v *= .3; if (a.yerde) { a.vy = 5; a.yerde = false; a.havaT = 0 } a.olay.push('vurul'); return 'oldu';
}

/** g: {gaz 0-1, fren, don -1..1 (+ sol), drift (basili), basti (bu adimda basildi)} */
export function adimla(a, g, P, dt, carpan = 1) {
  const say = k => { if (a[k] > 0) a[k] = Math.max(0, a[k] - dt) };
  say('turbo'); say('dokunma'); say('nazar'); say('yogurt'); say('duvar');
  const halidaydi = a.hali > 0; say('hali'); if (halidaydi && !a.hali) { a.dokunma = 1; hizlan(a, .5) }
  let don = g.don, gaz = g.gaz;
  if (a.takla > 0) { say('takla'); gaz = 0; don = 0; a.drift = 0 }
  a.don += kis(don - a.don, -dt * 7, dt * 7);
  const w = P.al(P.w, a.s), disari = Math.abs(a.d) > w + .3 && a.yerde && !(a.hali > 0);
  a.toprak = disari;
  let vmax = HIZ * a.o.hiz * carpan;
  if (a.hali > 0) {
    // ucan hali kendi gider
    const s2 = a.s + 11, n = P.nokta(s2, a.d * .6), hh = Math.atan2(n.x - a.x, n.z - a.z); a.mh += kis(aci(hh - a.mh), -dt * 3.2, dt * 3.2); a.v = ara(a.v, 41, 1 - Math.exp(-dt * 3)); a.drift = 0; a.kay = ara(a.kay, 0, dt * 6);
  } else {
    if (a.turbo > 0) vmax *= a.guc; else a.guc = 1;
    if (disari && a.turbo <= 0) vmax *= a.o.toprak || .55;
    if (gaz > 0) { const iv = (a.turbo > 0 ? 46 : 15 * a.o.ivme) * (a.v < vmax ? Math.max(.16, 1 - a.v / vmax * .86) : 0); a.v += iv * gaz * dt }
    if (a.v > vmax) a.v = Math.max(vmax, a.v - (disari ? 34 : 13) * dt);
    if (g.fren) a.v -= (a.v > 0 ? 34 : a.v > -8 ? 12 : 0) * dt; else if (gaz <= 0) a.v -= Math.sign(a.v) * Math.min(Math.abs(a.v), (a.takla > 0 ? 16 : 7) * dt);
    if (a.v < 0 && gaz > 0) a.v += 30 * dt;
    // drift
    if (g.basti && a.yerde && a.takla <= 0 && a.v > 9) { a.vy = 3.4; a.yerde = false; a.havaT = 0; a.olay.push('zip') }
    else if (g.basti && !a.yerde && a.havaT > .1 && !a.numara && a.havaT + 0 < 3 && a.buyuk) { a.numara = true; a.olay.push('numara') }
    if (g.drift && !a.drift && Math.abs(don) > .25 && a.v > 13 && a.takla <= 0 && !disari) { a.drift = Math.sign(don); a.driftT = 0 }
    if (a.drift) {
      const e = sv(a); if (a.yerde) a.driftT += dt * (1 + .45 * don * a.drift); const y = sv(a); if (y > e) a.olay.push('sv' + y);
      if (!g.drift || a.v < 10) { const q = a.v < 10 ? 0 : sv(a); a.drift = 0; a.driftT = 0; if (q) { hizlan(a, DRIFT_TURBO[q], 1.3 + q * .03); a.olay.push('driftturbo') } }
    }
    const vo = kis(a.v / 9, -1, 1), hv = a.yerde ? 1 : .35;
    if (a.drift) { a.mh += a.drift * (1.0 + .72 * a.don * a.drift) * a.o.don * dt * (a.yerde ? 1 : .6); a.kay = ara(a.kay, a.drift * (.42 + .16 * a.don * a.drift), 1 - Math.exp(-dt * 7)) }
    else { a.mh += a.don * 1.38 * a.o.don * vo * hv * dt * (1 - .18 * kis(a.v / 36, 0, 1)); a.kay = ara(a.kay, a.don * .1 * kis(a.v / 20, 0, 1), 1 - Math.exp(-dt * 9)) }
  }
  // konum
  a.x += Math.sin(a.mh) * a.v * dt + a.kx * dt; a.z += Math.cos(a.mh) * a.v * dt + a.kz * dt;
  const so = Math.exp(-dt * 5); a.kx *= so; a.kz *= so;
  const e = P.bul(a.x, a.z, a.s), lim = P.sinir(e.s) - .95;
  if (Math.abs(e.d) > lim) {
    const yan = Math.sign(e.d), n = P.nokta(e.s, yan * lim), ht = P.yon(e.s), f = aci(a.mh - ht), ileri = Math.abs(f) < Math.PI / 2;
    a.x = n.x; a.z = n.z; e.d = yan * lim;
    const disa = Math.sin(f) * yan * Math.sign(a.v || 1); // + ise duvara dogru (sol = aci artar)
    if (disa > 0) {
      const sert = disa * Math.abs(a.v); a.v *= 1 - .3 * disa; const hedef = ileri ? ht : ht + Math.PI; a.mh += aci(hedef - a.mh) * (.35 + .5 * disa) * (a.v >= 0 ? 1 : 0);
      a.kx -= P.al(P.tz, e.s) * yan * (2 + sert * .28); a.kz += P.al(P.tx, e.s) * yan * (2 + sert * .28);
      if (sert > 7 && a.duvar <= 0) { a.olay.push('duvar'); a.duvar = .5; if (sert > 13) { a.drift = 0; a.driftT = 0 } }
    }
  }
  const ds = P.fark(e.s, a.s); if (Math.abs(ds) < 25) a.ilerleme += ds; a.s = e.s; a.d = e.d;
  const aer = aci(a.mh - P.yon(a.s)); a.tersT = Math.abs(aer) > 2.1 && a.v > 4 ? a.tersT + dt : 0;
  // dikey
  const yz = P.zemin(a.s, a.d) + (a.hali > 0 ? .9 : 0);
  if (a.yerde) {
    const hiz = (yz - a.y) / dt;
    if (a.y - yz > .12 + Math.abs(a.v) * .006) { a.yerde = false; a.havaT = 0; a.vy = Math.max(a.vy, 0); a.buyuk = a.vy > 3; a.numara = false; if (a.buyuk) a.olay.push('uc') }
    else { a.vy = kis(ara(a.vy, hiz, .35), -12, 8.5); a.y = yz }
  }
  if (!a.yerde) {
    a.havaT += dt; a.vy -= (a.hali > 0 ? 60 : 21) * dt; a.y += a.vy * dt;
    if (a.y <= yz) { a.y = yz; a.yerde = true; if (a.havaT > .35) a.olay.push('in'); if (a.numara) { a.numara = false; hizlan(a, .95, 1.34); a.olay.push('driftturbo') } a.buyuk = false; a.vy = 0 }
  }
  // turbo seritleri
  if (a.yerde && a.hali <= 0) for (const t of P.turbo) if (P.sar(a.s - t.s) < t.uz && Math.abs(a.d - t.d) < t.g + .7) { if (a.turbo < .8) a.olay.push('serit'); hizlan(a, .95, 1.4) }
  a.h = a.mh + a.kay;
}

/** iki arac carpismasi: yalniz a itilir. b: {x,z,y,v,mh,agir} */
export function carpis(a, b) {
  const dx = a.x - b.x, dz = a.z - b.z, D = Math.hypot(dx, dz); if (D > 2.15 || Math.abs(a.y - b.y) > 1.6) return 0;
  const nx = D > .01 ? dx / D : 1, nz = D > .01 ? dz / D : 0, it = (2.15 - D), or = b.agir / (a.o.agir + b.agir);
  a.x += nx * it * or; a.z += nz * it * or;
  const vx = Math.sin(a.mh) * a.v - Math.sin(b.mh) * b.v, vz = Math.cos(a.mh) * a.v - Math.cos(b.mh) * b.v, yak = -(vx * nx + vz * nz);
  if (yak > 0) { const g = (yak * .75 + 2.5) * or * 1.3; a.kx += nx * g; a.kz += nz * g; return yak }
  return .01;
}
/** onundekinin ruzgarina girme */
export function ruzgar(a, digerleri, dt) {
  let var_ = false; if (a.v > 19 && a.hali <= 0) for (const b of digerleri) { const dx = b.x - a.x, dz = b.z - a.z, i = dx * Math.sin(a.mh) + dz * Math.cos(a.mh), y = Math.abs(dx * Math.cos(a.mh) - dz * Math.sin(a.mh)); if (i > 2 && i < 15 && y < 1.5 && b.v > 15) { var_ = true; break } }
  a.ruzgar = var_ ? a.ruzgar + dt : Math.max(0, a.ruzgar - dt * 2);
  if (a.ruzgar > 1.5) { a.ruzgar = 0; hizlan(a, .9, 1.28); a.olay.push('ruzgar') }
}
export function bayrak(a) {
  const q = sv(a); return (a.drift > 0 ? 1 : a.drift < 0 ? 2 : 0) | (a.turbo > 0 ? 4 : 0) | (a.takla > 0 ? 8 : 0) | (a.nazar > 0 ? 16 : 0) | (a.hali > 0 ? 32 : 0) | (a.yerde ? 0 : 64) | (a.bitti ? 128 : 0) | (q & 1 ? 256 : 0) | (q & 2 ? 512 : 0) | (a.yogurt > 0 ? 1024 : 0);
}
