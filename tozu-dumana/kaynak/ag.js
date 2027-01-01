// Oda baglantisi (PeerJS/WebRTC). Odayi kuran sunucu gibidir: herkes ona baglanir.
const ONEK = 'tozudumana-v1-', HARF = 'ABCDEFGHJKLMNPRSTUVYZ';
export const kodUret = () => [...crypto.getRandomValues(new Uint8Array(4))].map(x => HARF[x % HARF.length]).join('');
export const kodTemiz = s => (s || '').toLocaleUpperCase('tr').replace(/İ/g, 'I').replace(/[^A-Z]/g, '').slice(0, 4);
const ayar = () => window.PEER_AYAR || {}, simdi = () => performance.now() / 1000;

export class Kurucu { // oda sahibi
  /** olay: {hazir(), durum(m), katil(id,veri,conn), ayril(id), gelen(id,m)} */
  constructor(kod, olay) { this.kod = kod; this.o = olay; this.c = new Map(); this.ac(); this.z = setInterval(() => { for (const [id, k] of this.c) if (simdi() - k.son > 8) this.kop(id, k) }, 2000) }
  ac() {
    const p = this.p = new Peer(ONEK + this.kod, ayar()); const onar = () => setTimeout(() => { if (this.p !== p || this.bitti) return; if (p.destroyed) this.ac(); else if (p.disconnected) p.reconnect() }, 2500);
    p.on('open', () => this.o.hazir()); p.on('disconnected', onar); p.on('error', e => { if (e.type === 'unavailable-id') { p.destroy(); if (!this.acildi) { this.kod = kodUret(); this.ac() } else onar() } else if (e.type !== 'peer-unavailable') { this.o.durum?.('sunucu'); onar() } }); p.on('open', () => this.acildi = true);
    p.on('connection', c => { let id = null; c.on('data', m => { if (m.t === 'ping') { if (id && this.c.get(id)?.c === c) this.c.get(id).son = simdi(); c.send({ t: 'pong', a: m.a, b: simdi() }); return } if (m.t === 'selam') { id = String(m.id || '').slice(0, 20); if (!id) return; const e = this.c.get(id); if (e && e.c !== c) { const x = e.c; this.c.delete(id); x.close() } this.c.set(id, { c, son: simdi() }); this.o.katil(id, m); return } if (id && this.c.get(id)?.c === c) { this.c.get(id).son = simdi(); this.o.gelen(id, m) } });
      const b = () => { const k = id && this.c.get(id); if (k && k.c === c) this.kop(id, k) }; c.on('close', b); c.on('error', b) });
  }
  kop(id, k) { this.c.delete(id); try { k.c.close() } catch { } this.o.ayril(id) }
  at(id, neden) { this.yolla(id, { t: 'at', neden }); const k = this.c.get(id); this.c.delete(id); setTimeout(() => k?.c.close(), 400) }
  yolla(id, m) { const c = this.c.get(id)?.c; if (c?.open) try { c.send(m) } catch { } }
  hepsine(m, tasma) { for (const { c } of this.c.values()) if (c.open && !(tasma && c.dataChannel?.bufferedAmount > 30000)) try { c.send(m) } catch { } }
  saat() { return simdi() }
  kapat() { this.bitti = true; clearInterval(this.z); this.hepsine({ t: 'at', neden: 'Oda sahibi odayı kapattı.' }); const p = this.p; setTimeout(() => p.destroy(), 500) }
}
export class Katilan {
  /** olay: {acik(), gelen(m), koptu(), yok(), sunucu()} */
  constructor(kod, selam, olay) { this.kod = kod; this.selam = selam; this.o = olay; this.fark = 0; this.rtt = 9; this.son = simdi(); this.bas = simdi(); this.ac(); this.z = setInterval(() => this.nabiz(), 1000) }
  ac() {
    this.p?.destroy(); this.c = null; this.dene = simdi(); const p = this.p = new Peer(ayar()), bu = () => this.p === p && !this.bitti;
    p.on('open', () => { if (!bu()) return; const c = this.c = p.connect(ONEK + this.kod, { reliable: false, serialization: 'json' }); c.on('open', () => { if (!bu()) return; this.son = simdi(); c.send({ t: 'selam', ...this.selam() }); for (let i = 0; i < 6; i++) setTimeout(() => this.ping(), i * 120); this.girdi = true; this.o.acik() }); c.on('data', m => { if (!bu()) return; this.son = simdi(); if (m.t === 'pong') return this.pong(m); this.o.gelen(m) }); c.on('close', () => { if (bu()) this.kopuk() }) });
    p.on('error', e => { if (!bu()) return; if (e.type === 'peer-unavailable') { if (!this.girdi || simdi() - this.kopT > 25) this.o.yok(!!this.girdi); } else this.o.sunucu?.(e.type) });
  }
  ping() { if (this.c?.open) this.c.send({ t: 'ping', a: simdi() }) }
  pong(m) { const s = simdi(), r = s - m.a; this.rtt = Math.min(this.rtt * 1.05 + .0005, 9); if (r <= this.rtt) { this.rtt = r; const f = m.b + r / 2 - s; this.fark = this.esit ? this.fark + (f - this.fark) * .5 : f; this.esit = true } this.gecikme = this.gecikme ? this.gecikme * .8 + r * .2 : r }
  nabiz() { this.ping(); const s = simdi(); if (this.girdi && s - this.son > 5) this.kopuk(); if (!this.girdi && s - this.dene > 15) { if (s - this.bas > 46) this.o.yok(false, true); else this.ac() } else if (this.kopT && s - this.dene > 5 && !this.c?.open) { if (s - this.kopT > 40) this.o.yok(true); else this.ac() } else if (this.c?.open && s - this.son < 2 && this.kopT) { this.kopT = 0 } }
  kopuk() { if (!this.kopT) { this.kopT = simdi(); this.o.koptu() } if (simdi() - this.dene > 4) this.ac() }
  yolla(m, tasma) { const c = this.c; if (c?.open && !(tasma && c.dataChannel?.bufferedAmount > 30000)) try { c.send(m) } catch { } }
  saat() { return simdi() + this.fark }
  kapat() { this.bitti = true; clearInterval(this.z); this.yolla({ t: 'cik' }); const p = this.p; setTimeout(() => p.destroy(), 400) }
}
