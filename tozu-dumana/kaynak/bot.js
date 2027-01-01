// h: en yuksek hiz carpani (1 = oyuncu). yet: geride kalinca aldigi ek, kac: one kacinca yavaslama. Duz yolda hicbir bot oyuncudan hizli degil.
// Bilgisayar surucu: pisti ileri bakarak izler, virajda drift atar, tuzaktan kacar.
import { kis, aci, zar } from './pist.js';
export const ZOR = { kolay: { h: .84, d: .15, e: 2.4, yet: 0, kac: .1 }, orta: { h: .9, d: .4, e: 1.7, yet: .015, kac: .09 }, zor: { h: .965, d: .85, e: 1, yet: .025, kac: .05 } };
export const botKur = (i, zorluk) => { const r = zar(i * 977 + 13); return { r, z: ZOR[zorluk] || ZOR.orta, yan: (r() - .5) * 5, yanT: 0, drift: false, sureT: 0, esyaT: 1 + r() * 2, fark: .985 + r() * .03, g: { gaz: 1, fren: false, don: 0, drift: false, basti: false }, takil: 0 } };
export function botSur(b, a, P, yaris, dt) {
  const g = b.g; g.basti = false; g.fren = false; g.gaz = 1;
  b.yanT -= dt; if (b.yanT < 0) { b.yanT = 1.5 + b.r() * 3; b.yan = (b.r() - .5) * 7 }
  const bak = 7 + Math.abs(a.v) * .42, s2 = a.s + bak, k1 = P.al(P.k, a.s + 6), k2 = P.al(P.k, a.s + 16), k3 = P.al(P.k, a.s + 26), ko = (k1 + k2 + k3) / 3;
  let hd = kis(ko * 130, -4.6, 4.6) + b.yan * (Math.abs(ko) > .012 ? .25 : 1);
  for (const t of P.turbo) { const u = P.sar(t.s - a.s); if (u < 30) hd = t.d }
  for (const t of yaris.tuzak.values()) { const u = P.sar(t.s - a.s); if (u < 20 && Math.abs(t.d - hd) < 2.2) hd += hd > t.d ? 2.6 : -2.6 }
  if (!yaris.esya(a)) for (const q of P.kutu) { const u = P.sar(q.s - a.s); if (u > 2 && u < 42 && Math.abs(q.d - hd) < 5) { hd = q.d; break } }
  const w = P.al(P.w, s2) - 1.2; hd = kis(hd, -w, w);
  const n = P.nokta(s2, hd), er = aci(Math.atan2(n.x - a.x, n.z - a.z) - a.mh);
  let don = kis(er * 2.7, -1, 1);
  if (a.yogurt > 0) don = kis(don + Math.sin(yaris.t * 5 + a.x) * .5, -1, 1);
  const sert = Math.abs((k1 + k2) / 2) > .029 && Math.sign(k1) === Math.sign(k2);
  if (!b.drift && sert && Math.abs(don) > .3 && Math.sign(don) === Math.sign(k1) && a.v > 18 && a.yerde && b.r() < b.z.d * .12) { b.drift = true; b.sureT = 0; g.basti = true }
  if (b.drift) { b.sureT += dt; if ((Math.abs(k1) < .014 && Math.abs(k2) < .018) || Math.abs(er) > .9 || (b.sureT > .3 && !a.drift) || er * a.drift < -.22 || b.sureT > 3.4) b.drift = false; if (a.drift) don = kis((er * 3.4 - a.drift * .35), -1, 1) }
  if (a.buyuk && !a.yerde && a.havaT > .25 && b.r() < .03 * b.z.d) g.basti = true;
  g.drift = b.drift; g.don = don;
  // takildiysa geri al
  if (Math.abs(a.v) < 3 && yaris.t > 3 && a.takla <= 0) b.takil += dt; else b.takil = Math.max(0, b.takil - dt);
  if (b.takil > 1.2) { a.mh = P.yon(a.s); a.v = 8; b.takil = 0 }
  if (Math.abs(aci(a.mh - P.yon(a.s))) > 1.7 && a.takla <= 0) a.mh += aci(P.yon(a.s) - a.mh) * dt * 3;
}
