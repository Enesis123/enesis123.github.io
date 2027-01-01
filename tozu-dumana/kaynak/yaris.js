// Yarisin kendisi: kim nerede, esyalar, carpmalar, siralama. Ag bilmez: yolla() ve yay() disaridan verilir.
import { pistKur, kis, ara, aci } from './pist.js';
import { PISTLER } from './pistler.js';
import { aracKur, adimla, carpis, ruzgar, vur, hizlan, bayrak, ARACLAR, F, sv, HIZ } from './fizik.js';
import { botKur, botSur } from './bot.js';
import { ESYA, esyaCek } from './esya.js';
export const ADIM = 1 / 60, KUTU_T = 4, TERLIK_V = 47;
const y2 = x => Math.round(x * 100) / 100, y3 = x => Math.round(x * 1000) / 1000;

export class Yaris {
  /** k: [{id,ad,surucu,arac,renk,bot}], ben: id, yon: oda sahibi mi, saat(): ortak saat (sn) */
  constructor({ pist, tur, zorluk, k, ben, yon, saat, yolla, yay, gor }) {
    this.P = pistKur(PISTLER[pist]); this.pist = pist; this.tur = tur; this.yon = yon; this.saat = saat; this.yolla = yolla; this.yayDis = yay; this.gor = gor || (() => { });
    this.T0 = null; this.t = -9; this.ak = 0; this.sonSimdi = null; this.tuzak = new Map(); this.terlik = new Map(); this.no = 1; this.kutu = this.P.kutu.map(() => -99); this.bitis = []; this.sonT = null; this.kapandi = false; this.basD = -9;
    this.k = k.map((q, i) => ({ ...q, i, a: aracKur(this.P, q.arac, i), e: null, n: 0, eT: 0, bitti: 0, sira: i, b: botKur(i + 1, zorluk), uz: null, sonKutu: -9, agir: ARACLAR[q.arac].agir }));
    this.ben = this.k.find(q => q.id === ben) || null; this.g = { gaz: 0, fren: false, don: 0, drift: false, basti: false };
  }
  yerel(q) { return q === this.ben || (this.yon && q.bot) }
  esya(a) { return this.k.find(q => q.a === a)?.e }
  tamam(q) { return q.bitti > 0 }
  // ---- zaman
  guncelle() {
    const s = this.saat(); if (this.sonSimdi === null) this.sonSimdi = s; let g = s - this.sonSimdi; this.sonSimdi = s; if (g > 1.5) g = 1.5; if (g < 0) g = 0;
    const once = this.t; this.t = this.T0 === null ? -9 : s - this.T0;
    if (this.T0 !== null) { for (const n of [3, 2, 1, 0]) if (once < -n && this.t >= -n) this.gor('say', n) }
    this.ak += g; let n = 0; while (this.ak >= ADIM && n++ < 100) { this.ak -= ADIM; this.adim(ADIM) }
    this.sirala(); if (this.yon) this.hakem();
  }
  adim(dt) {
    const P = this.P, kos = this.t >= 0;
    for (const q of this.k) {
      const a = q.a;
      if (!this.yerel(q)) { this.uzaktan(q, dt); continue }
      if (!kos) { if (q === this.ben) { if (this.g.basti) { this.basD = this.t; this.g.basti = false } a.gaz = this.g.gaz } continue }
      let g, c = 1;
      if (q.bot || q.bitti) {
        botSur(q.b, a, P, this, dt); g = q.b.g;
        if (q.bot && !q.bitti) { const z = q.b.z, lider = this.enIyiInsan(); let f = lider ? kis((lider.a.ilerleme - a.ilerleme) / 500, -z.kac, z.yet) : 0; c = z.h * q.b.fark * (1 + f); this.botEsya(q, dt) } else c = .8;
      } else {
        g = this.g;
        if (this.basD > -9) { const u = -this.basD; if (u < .45) { hizlan(a, u < .2 ? 1.5 : .9, 1.36); a.olay.push('kalkis') } this.basD = -9 }
      }
      adimla(a, g, P, dt, c); if (g === this.g) g.basti = false;
      const digerleri = this.k.filter(r => r !== q);
      for (const r of digerleri) {
        const b = { x: r.a.x, y: r.a.y, z: r.a.z, v: r.a.v, mh: r.a.mh, agir: r.agir }, hl = this.halida(r);
        if (a.hali > 0) continue;
        const c2 = carpis(a, b); if (c2 > 6) a.olay.push('tos');
        if (c2 && hl && !q.bitti) this.darbe(q, r.i, 'hali');
      }
      if (!q.bitti && (!q.bot || q.b.z.d > .8)) ruzgar(a, digerleri.map(r => r.a), dt);
      if (q.eT > 0) { q.eT -= dt; if (q.eT <= 0 && q.e) this.gor('esya', q) }
      if (!q.bitti) this.topla(q);
      if (a.olay.length) { for (const o of a.olay) this.gor(o, q); a.olay.length = 0 }
      const tur = Math.floor(a.ilerleme / P.L); if (tur > (q.tur ?? 0) && tur > 0) { q.tur = tur; if (tur < this.tur) this.gor('tur', q, tur + 1) }
      if (!q.bitti && a.ilerleme >= this.tur * P.L) { const asim = (a.ilerleme - this.tur * P.L) / Math.max(5, a.v); q.bitti = Math.max(.01, this.t - asim); a.bitti = true; q.e = null; this.iste(q, { t: 'bitti', sure: y3(q.bitti) }); this.gor('bitir', q) }
    }
    for (const [id, m] of this.terlik) this.terlikUcur(id, m, dt);
  }
  halida(q) { return q.a.hali > 0 || (q.uz && q.uz.f & F.HALI) }
  enIyiInsan() { let e = null; for (const q of this.k) if (!q.bot && !q.bitti && (!e || q.a.ilerleme > e.a.ilerleme)) e = q; return e }
  sirala() {
    const l = [...this.k].sort((a, b) => a.bitti && b.bitti ? a.bitti - b.bitti : a.bitti ? -1 : b.bitti ? 1 : b.a.ilerleme - a.a.ilerleme); l.forEach((q, i) => q.sira = i); this.liste = l; return l;
  }
  // ---- uzaktaki araclar: hiz ve donusle tahmin, hatayi yumusat
  uzaktan(q, dt) {
    const u = q.uz, a = q.a; if (!u) return; const e = kis(this.saat() - u.t, 0, .45);
    const h = u.mh + u.w * e * .5, px = u.x + Math.sin(h) * u.v * e, pz = u.z + Math.cos(h) * u.v * e, mh = u.mh + u.w * e;
    a.x += Math.sin(mh) * u.v * dt * (e < .44 ? 1 : 0); a.z += Math.cos(mh) * u.v * dt * (e < .44 ? 1 : 0);
    const D = Math.hypot(px - a.x, pz - a.z), c = D > 14 ? 1 : 1 - Math.exp(-dt * 9); a.x += (px - a.x) * c; a.z += (pz - a.z) * c; a.mh += aci(mh - a.mh) * (1 - Math.exp(-dt * 12)); a.kay = ara(a.kay, u.kay, 1 - Math.exp(-dt * 10)); a.h = a.mh + a.kay; a.v = u.v; a.don = ara(a.don, u.don, .2);
    const b = this.P.bul(a.x, a.z, a.s); a.s = b.s; a.d = b.d; a.ilerleme = u.il + u.v * e;
    const hava = u.f & F.HAVA, yz = this.P.zemin(a.s, a.d) + (u.f & F.HALI ? .9 : 0); a.y = hava ? Math.max(yz, ara(a.y, u.y + u.vy * e - 10 * e * e, 1 - Math.exp(-dt * 14))) : ara(a.y, yz, 1 - Math.exp(-dt * 22)); a.yerde = !hava;
    a.drift = u.f & 1 ? 1 : u.f & 2 ? -1 : 0;
  }
  // ---- durum paketleri
  paketle(q) { const a = q.a, w = a.drift ? a.drift * (1 + .72 * a.don * a.drift) : a.don * 1.2 * kis(a.v / 9, 0, 1); return [q.i, y3(this.saat()), y2(a.x), y2(a.y), y2(a.z), y3(aci(a.mh)), y2(a.v), y2(w), y2(a.kay), y2(a.don), y2(a.vy), y2(a.ilerleme), bayrak(a), q.e && q.eT <= 0 ? 1 : 0] }
  paketler() { return this.k.filter(q => this.yerel(q)).map(q => this.paketle(q)) }
  hepsiPaket() { return this.k.map(q => this.yerel(q) ? this.paketle(q) : q.ham).filter(Boolean) }
  al(p) { const q = this.k[p[0]]; if (!q || this.yerel(q) || (q.uz && p[1] <= q.uz.t)) return; q.ham = p; const s = P => P; q.uz = { t: p[1], x: p[2], y: p[3], z: p[4], mh: p[5], v: p[6], w: p[7], kay: p[8], don: p[9], vy: p[10], il: p[11], f: p[12] }; q.elinde = p[13] }
  bayrak(q) { return this.yerel(q) ? bayrak(q.a) : q.uz ? q.uz.f : 0 }
  botaVer(id) { const q = this.k.find(r => r.id === id); if (!q || q.bot) return; q.bot = true; const a = q.a, u = q.uz; if (u) { a.ilerleme = u.il; a.v = u.v; a.mh = u.mh; a.yerde = true; a.vy = 0 } q.tur = Math.max(0, Math.floor(a.ilerleme / this.P.L)) }
  geriVer(id) { const q = this.k.find(r => r.id === id); if (!q || !q.bot) return null; q.bot = false; q.uz = null; return this.paketle(q) }
  benimOl(p) { const q = this.ben; if (!q || !p) return; const a = q.a; a.x = p[2]; a.y = p[3]; a.z = p[4]; a.mh = a.h = p[5]; a.v = p[6]; a.ilerleme = p[11]; const e = this.P.bul(a.x, a.z); a.s = e.s; a.d = e.d; q.tur = Math.max(0, Math.floor(a.ilerleme / this.P.L)) }
  // ---- istek -> oda sahibi -> herkese
  iste(q, m) { m.i = q.i; if (this.yon) this.istek(m); else this.yolla(m) }
  yay(m) { this.yayDis(m); this.olay(m) }
  istek(m) {
    const q = this.k[m.i]; if (!q || this.kapandi) return;
    if (m.t === 'al') { if (this.t - this.kutu[m.j] < KUTU_T) return; const s = this.sirala(), L = s[0].a.ilerleme; this.yay({ t: 'kutu', j: m.j, i: q.i, e: esyaCek(q.sira, s.length, L - q.a.ilerleme) }) }
    else if (m.t === 'karpuz') this.yay({ t: 'karpuz', id: this.no++, i: q.i, s: y2(m.s), d: y2(m.d) });
    else if (m.t === 'terlik') { const h = this.sirala().filter(r => r.a.ilerleme > m.il && r !== q && !r.bitti).pop(); this.yay({ t: 'terlik', id: this.no++, i: q.i, h: h ? h.i : -1, s: y2(m.s + 2.5), d: y2(m.d) }) }
    else if (m.t === 'yogurt') this.yay({ t: 'yogurt', i: q.i, h: this.sirala().filter(r => r.a.ilerleme > q.a.ilerleme && r !== q && !r.bitti).map(r => r.i) });
    else if (m.t === 'davul') { for (const [id, t] of this.tuzak) { const n = this.P.nokta(t.s, t.d); if (Math.hypot(n.x - m.x, n.z - m.z) < 15) this.yay({ t: 'tuzaksil', id }) } for (const [id, t] of this.terlik) if (t.h === q.i) this.yay({ t: 'terliksil', id }); this.yay({ t: 'davul', i: q.i, x: m.x, z: m.z }) }
    else if (m.t === 'tuzaksil') { if (this.tuzak.has(m.id)) this.yay(m) }
    else if (m.t === 'bitti') { if (!q.bitKayit) { q.bitKayit = true; this.bitis.push(q.i); this.yay(m) } }
    else this.yay(m); // cay, nazar, hali, sonuc
  }
  olay(m) {
    const q = this.k[m.i], b = q && this.yerel(q);
    switch (m.t) {
      case 'kutu': this.kutu[m.j] = this.t; if (b && !q.e) { q.e = m.e; q.n = ESYA[m.e].n; q.eT = 1.3; q.bekle = 0 } this.gor('kutu', q, m.j); break;
      case 'karpuz': this.tuzak.set(m.id, { s: this.P.sar(m.s), d: m.d, i: m.i, t: this.t }); this.gor('tuzak', q, m.id); break;
      case 'tuzaksil': this.tuzak.delete(m.id); this.gor('tuzaksil', q, m.id); break;
      case 'terlik': this.terlik.set(m.id, { s: this.P.sar(m.s), d: m.d, h: m.h, i: m.i, t: 0 }); this.gor('terlik', q, m.id); break;
      case 'terliksil': this.terlik.delete(m.id); this.gor('terliksil', null, m.id); break;
      case 'vur': { const h = this.k[m.h]; this.terlik.delete(m.id); this.gor('terliksil', h, m.id); if (this.yerel(h)) this.darbe(h, m.i, 'terlik'); break }
      case 'yogurt': this.gor('yogurt', q, m.h); for (const i of m.h) { const h = this.k[i]; if (this.yerel(h) && !h.bitti) { const a = h.a; if (a.hali > 0) continue; if (a.nazar > 0) { a.nazar = 0; this.gor('nazar', h); this.iste(h, { t: 'sonuc', k: m.i, tur: 'yogurt', r: 'nazar' }) } else { a.yogurt = 5; this.gor('yogurtlan', h); this.iste(h, { t: 'sonuc', k: m.i, tur: 'yogurt', r: 'oldu' }) } } } break;
      case 'davul': this.gor('davul', q, m); for (const h of this.k) if (h !== q && this.yerel(h) && !h.bitti && Math.hypot(h.a.x - m.x, h.a.z - m.z) < 15) { const r = this.darbe(h, m.i, 'davul'); if (r === 'oldu') { const dx = h.a.x - m.x, dz = h.a.z - m.z, D = Math.hypot(dx, dz) || 1; h.a.kx += dx / D * 13; h.a.kz += dz / D * 13 } } break;
      case 'bitti': q.bitti = m.sure; q.a.bitti = true; this.gor('bitti', q); break;
      case 'kapan': this.kapandi = true; for (const [i, s] of m.l) { const r = this.k[i]; r.bitti = s; r.a.bitti = true } this.sirala(); this.gor('kapan', null, m); break;
      default: this.gor(m.t, q, m);
    }
  }
  darbe(q, kim, tur) { const r = vur(q.a, tur === 'davul' ? .9 : 1.15); if (r !== 'yok') this.iste(q, { t: 'sonuc', k: kim, tur, r }); return r }
  topla(q) {
    const a = q.a, P = this.P;
    if (!q.e && this.t - q.sonKutu > .5 && a.hali <= 0) for (let j = 0; j < P.kutu.length; j++) { const b = P.kutu[j]; if (this.t - this.kutu[j] < KUTU_T) continue; const u = P.fark(a.s, b.s); if (Math.abs(u) < 1.7 && Math.abs(a.d - b.d) < 1.65 && a.y - P.zemin(b.s, b.d) < 2.6) { q.sonKutu = this.t; this.iste(q, { t: 'al', j }); if (!this.yon) { this.kutu[j] = this.t; this.gor('kutu', q, j) } break } }
    for (const [id, t] of this.tuzak) { if (t.i === q.i && this.t - t.t < .7) continue; if (Math.abs(P.fark(a.s, t.s)) < 1.35 && Math.abs(a.d - t.d) < 1.3 && a.y - P.zemin(t.s, t.d) < 1) { if (!this.yon) { this.tuzak.delete(id); this.gor('tuzaksil', q, id) } this.iste(q, { t: 'tuzaksil', id }); this.darbe(q, t.i, 'karpuz') } }
  }
  kullan(q = this.ben) {
    if (!q || !q.e || q.eT > 0 || q.bitti || this.t < 0 || q.a.takla > 0) return false; const a = q.a, e = q.e; q.n--; if (q.n <= 0) q.e = null;
    if (e === 'cay' || e === 'cay3') { hizlan(a, 1.5, 1.42); this.iste(q, { t: 'cay' }) }
    else if (e === 'karpuz') this.iste(q, { t: e, s: a.s - 2.4, d: a.d });
    else if (e === 'terlik') this.iste(q, { t: e, s: a.s, d: a.d, il: a.ilerleme });
    else if (e === 'nazar') { a.nazar = 9; this.iste(q, { t: e }) }
    else if (e === 'yogurt') this.iste(q, { t: e });
    else if (e === 'davul') this.iste(q, { t: e, x: y2(a.x), z: y2(a.z) });
    else if (e === 'hali') { a.hali = 5.2; a.turbo = 0; this.iste(q, { t: e }) }
    this.gor('kullan', q, e); return true;
  }
  botEsya(q, dt) {
    if (!q.e || q.eT > 0) return; q.bekle = (q.bekle || 0) + dt; if (q.bekle < q.b.esyaT * q.b.z.e) return; const a = q.a, P = this.P; let uy = true;
    if (q.e === 'karpuz') uy = this.k.some(r => r !== q && P.fark(a.s, r.a.s) > 2 && P.fark(a.s, r.a.s) < 22) || q.bekle > 9;
    else if (q.e === 'davul') uy = this.k.some(r => r !== q && Math.hypot(r.a.x - a.x, r.a.z - a.z) < 11) || q.bekle > 14;
    else if (q.e === 'terlik' || q.e === 'yogurt') uy = q.sira > 0;
    else if (q.e[0] === 'c') uy = Math.abs(P.al(P.k, a.s + 15)) < .02;
    if (uy) { q.bekle = 0; q.b.esyaT = .6 + q.b.r() * 3; this.kullan(q) }
  }
  terlikUcur(id, m, dt) {
    const P = this.P; m.t += dt; m.s = P.sar(m.s + TERLIK_V * dt); const h = this.k[m.h];
    if (h) {
      const u = P.fark(h.a.s, m.s); if (u < 30) m.d += kis(h.a.d - m.d, -dt * 14, dt * 14);
      if (u < 1.6) { if (u < 0) m.s = h.a.s; if (this.yon && Math.abs(h.a.d - m.d) < 1.6) return this.yay({ t: 'vur', id, i: m.i, h: m.h }) }
      if (this.yon && (h.bitti || m.t > 14)) return this.yay({ t: 'terliksil', id });
    } else if (this.yon) {
      for (const r of this.k) if (r.i !== m.i && !r.bitti && Math.abs(P.fark(r.a.s, m.s)) < 1.8 && Math.abs(r.a.d - m.d) < 1.9) return this.yay({ t: 'vur', id, i: m.i, h: r.i });
      if (m.t > 4) return this.yay({ t: 'terliksil', id });
    }
    if (m.t > 16) { this.terlik.delete(id); this.gor('terliksil', null, id) }
  }
  hakem() {
    if (this.kapandi || this.t < 0) return; const ins = this.k.filter(q => !q.bot), bit = ins.filter(q => q.bitti), ilk = this.k.filter(q => q.bitti).length;
    if (bit.length && this.sonT === null) { this.sonT = this.t + (ins.length > bit.length ? 35 : 0); if (ins.length > bit.length) this.yay({ t: 'sonsure', i: 0, T: this.sonT }) }
    if ((ins.length === bit.length && this.sonT !== null && this.t > Math.max(...bit.map(q => q.bitti), 0) + 3.2) || (this.sonT !== null && this.t > this.sonT && ins.length > bit.length) || (!ins.length && ilk === this.k.length)) {
      const l = this.sirala().map(q => [q.i, q.bitti || y3(this.t + (this.tur * this.P.L - q.a.ilerleme) / (HIZ * .9))]); this.yay({ t: 'kapan', l });
    }
  }
}
export { sv, F, PISTLER };
