import { Cizer, mobil } from './sahne.js';
import { modelYukle, RENKLER, SURUCULER } from './model.js';
import { Yaris, PISTLER } from './yaris.js';
import { ARACLAR, HIZ, F, sv } from './fizik.js';
import { ESYA } from './esya.js';
import { pistKur, kis, aci } from './pist.js';
import { Kurucu, Katilan, kodUret, kodTemiz } from './ag.js';
import * as K from './kontrol.js';
import * as S from './ses.js';
import { botSur } from './bot.js';
const $ = id => document.getElementById(id), es = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const depo = { al(k, v) { try { return JSON.parse(localStorage.getItem('toz-' + k)) ?? v } catch { return v } }, yaz(k, v) { try { localStorage.setItem('toz-' + k, JSON.stringify(v)) } catch { } } };
const PUAN = [15, 12, 10, 8, 6, 4, 2, 1], BOTAD = ['Zıpır', 'Fırtına', 'Cingöz', 'Dolap', 'Gıcır', 'Tekin', 'Pusat', 'Şaşkın'], simdi = () => performance.now() / 1000;
const TEMAR = { sahil: ['#1f86e0', '#efd9a2'], peri: ['#e07b4a', '#ffe0ae'], carsi: ['#3a2a78', '#ffc94d'] };
let BEN; try { BEN = sessionStorage.getItem('toz-id') || Math.random().toString(36).slice(2, 10); sessionStorage.setItem('toz-id', BEN) } catch { BEN = Math.random().toString(36).slice(2, 10) }
const SK = Object.keys(SURUCULER), AK = Object.keys(ARACLAR), rs = n => Math.random() * n | 0;
const gar = Object.assign({ ad: '', surucu: SK[rs(8)], arac: AK[rs(4)], renk: rs(10) }, depo.al('garaj', {})); if (!SURUCULER[gar.surucu]) gar.surucu = SK[0]; if (!ARACLAR[gar.arac]) gar.arac = AK[0]; if (!RENKLER[gar.renk]) gar.renk = 0;
let cz, ik = {}, ekran = 'yukle', oda = null, mod = null, kur = null, kat = null, Y = null, bilgi = null, hazirlar = new Set(), yNo = 0, hazirT = null, sonuc = null, gecis = false;

// ---------- ekranlar
function goster(e) { ekran = e; for (const q of ['yukle', 'giris', 'lobi', 'yaris', 'sonuc']) $(q).hidden = q !== e && !(e === 'sonuc' && q === 'yaris' && false); document.body.dataset.ekran = e; K.kontrolAcik(e === 'yaris'); $('garaj').hidden = !(e === 'giris' || e === 'lobi'); if (e === 'giris' || e === 'lobi') { $(e).querySelector('.garajyer').append($('garaj')); if (cz.mod !== 'garaj') { cz.garaj(); garajYenile() } S.muzikCal('menu'); scrollTo(0, 0) } }
function garajYenile() { cz.garajArac(gar.arac, gar.surucu, gar.renk) }
const coz = m => { $('uyari').textContent = m; $('uyari').hidden = !m; clearTimeout(coz.z); if (m) coz.z = setTimeout(() => $('uyari').hidden = true, 6000) };
function garajKur() {
  $('suruculer').innerHTML = SK.map(k => `<button type="button" data-s="${k}" aria-label="${SURUCULER[k]}"><img src="${ik['s_' + k]}" alt=""></button>`).join('');
  $('araclar').innerHTML = AK.map(k => `<button type="button" data-a="${k}">${ARACLAR[k].ad}</button>`).join('');
  $('renkler').innerHTML = RENKLER.map((r, i) => `<button type="button" data-r="${i}" aria-label="${r[0]}" style="--a:${r[1]};--b:${r[2]}"></button>`).join('');
  const isle = () => { for (const b of $('garaj').querySelectorAll('button[data-s],button[data-a],button[data-r]')) b.setAttribute('aria-pressed', b.dataset.s === gar.surucu || b.dataset.a === gar.arac || b.dataset.r === String(gar.renk)); const a = ARACLAR[gar.arac]; $('aracnot').textContent = a.not; $('surad').textContent = SURUCULER[gar.surucu]; $('degerler').innerHTML = ['Hız', 'Kalkış', 'Dönüş'].map((n, i) => `<div><span>${n}</span><i style="--n:${a.p[i]}"></i></div>`).join('') };
  $('garaj').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if (d.s) gar.surucu = d.s; else if (d.a) gar.arac = d.a; else if (d.r) gar.renk = +d.r; else return; depo.yaz('garaj', gar); S.cal('dugme'); isle(); garajYenile(); benGuncelle() }); isle();
  const v = $('vitrin'); let x = null; v.addEventListener('pointerdown', e => { x = e.clientX; cz.tut = true; v.setPointerCapture(e.pointerId) }); v.addEventListener('pointermove', e => { if (x !== null) { cz.surukle = (cz.surukle || 0) + (e.clientX - x) * .011; x = e.clientX } }); for (const q of ['pointerup', 'pointercancel']) v.addEventListener(q, () => { x = null; cz.tut = false });
}
const benVeri = () => ({ id: BEN, ad: gar.ad || SURUCULER[gar.surucu], surucu: gar.surucu, arac: gar.arac, renk: gar.renk });
const temiz = m => ({ id: m.id, ad: String(m.ad || 'Misafir').slice(0, 14), surucu: SURUCULER[m.surucu] ? m.surucu : SK[0], arac: ARACLAR[m.arac] ? m.arac : AK[0], renk: RENKLER[m.renk] ? m.renk : 0 });
function benGuncelle() { if (!oda) return; const b = oda.oy.find(o => o.id === BEN); if (b) Object.assign(b, benVeri()); if (mod === 'katilan') kat.yolla({ t: 'ben', ...benVeri() }); else odaYay() }
function adAl() { gar.ad = $('ad').value.trim().slice(0, 14); depo.yaz('garaj', gar); S.sesAc(); return true }

// ---------- oda
const yeniOda = kod => ({ kod, no: 0, durum: 'lobi', ayar: Object.assign({ pist: 0, tur: 3, bot: true, zorluk: 'orta' }, depo.al('ayar', {})), oy: [{ ...benVeri(), puan: 0, bag: true }] });
function tekBasina() { adAl(); mod = 'tek'; oda = yeniOda(null); oda.ayar.bot = true; lobiCiz(); goster('lobi') }
function odaKur() {
  adAl(); if (!window.Peer) return coz('Bağlantı dosyası yüklenmedi. Sayfayı yenile.'); mod = 'kurucu'; oda = yeniOda(kodUret()); oda.acik = false; lobiCiz(); goster('lobi');
  kur = new Kurucu(oda.kod, { hazir() { if (!oda) return; oda.kod = kur.kod; oda.acik = true; adres(oda.kod); lobiCiz() }, durum() { if (oda && !oda.acik) coz('Eşleşme sunucusuna bağlanılamadı, tekrar deneniyor.') },
    katil(id, m) {
      let o = oda.oy.find(q => q.id === id); if (!o) { if (oda.oy.length >= 8) return kur.at(id, 'Oda dolu, en fazla 8 kişi girebilir.'); o = { ...temiz({ ...m, id }), puan: 0, bag: true }; oda.oy.push(o); bildir(`${o.ad} odaya girdi`) } else { Object.assign(o, temiz({ ...m, id })); o.bag = true }
      kur.yolla(id, { t: 'oda', o: odaPaket() }); if (Y && bilgi && Y.k.some(q => q.id === id) && !Y.kapandi) { const p = Y.geriVer(id); kur.yolla(id, { t: 'yaris', b: bilgi, T0: Y.T0, p: Y.T0 === null ? null : p, tz: [...Y.tuzak].map(([i, t]) => [i, t.s, t.d, t.i]), bt: Y.k.filter(q => q.bitti).map(q => [q.i, q.bitti]) }) } odaYay();
    },
    ayril(id) { const o = oda?.oy.find(q => q.id === id); if (!o) return; o.bag = false; if (Y && !Y.kapandi) { Y.botaVer(id); hazirlar.add(id); bildir(`${o.ad} koptu, aracını bot sürüyor`) } else if (oda.durum === 'lobi') { setTimeout(() => { if (oda && !o.bag) { oda.oy = oda.oy.filter(q => q !== o); odaYay() } }, 12000) } odaYay() },
    gelen(id, m) { if (m.t === 'k') { for (const p of m.p) { const q = Y?.k[p[0]]; if (q && q.id === id && m.no === bilgi?.no) Y.al(p) } } else if (m.t === 'i') { if (Y && m.no === bilgi?.no && Y.k[m.m.i]?.id === id) Y.istek(m.m) } else if (m.t === 'hazir') { if (m.no === bilgi?.no) hazirlar.add(id) } else if (m.t === 'ben') { const o = oda.oy.find(q => q.id === id); if (o) Object.assign(o, temiz({ ...m, id })); odaYay() } else if (m.t === 'cik') { const o = oda.oy.find(q => q.id === id); kur.c.delete(id); if (o) { if (Y && !Y.kapandi) { Y.botaVer(id); hazirlar.add(id) } oda.oy = oda.oy.filter(q => q !== o); bildir(`${o.ad} çıktı`); odaYay() } } } });
}
function katilOda(kod) {
  adAl(); kod = kodTemiz(kod); if (kod.length !== 4) { $('kod').focus(); return coz('Oda kodu 4 harf. Arkadaşının ekranında yazıyor.') } if (!window.Peer) return coz('Bağlantı dosyası yüklenmedi. Sayfayı yenile.'); $('bKatil').disabled = true; $('bKatil').textContent = 'Bağlanıyor…'; const birak = () => { $('bKatil').disabled = false; $('bKatil').textContent = 'Katıl' };
  mod = 'katilan'; kat = new Katilan(kod, benVeri, {
    acik() { birak(); $('kopuk').hidden = true }, koptu() { $('kopuk').hidden = false }, yok(girmisti, zaman) { birak(); cikis(girmisti ? 'Odayla bağlantı koptu.' : zaman ? 'Odaya bağlanılamadı. İkiniz de internetinizi kontrol edip tekrar deneyin.' : 'Bu kodla açık bir oda yok. Kodu kontrol et.', true) }, sunucu() { },
    gelen(m) {
      if (m.t === 'h') { if (Y && m.no === bilgi?.no) { if (Y.T0 === null && m.T0 != null) Y.T0 = m.T0; for (const p of m.p) Y.al(p) } } else if (m.t === 'o') { if (Y && m.no === bilgi?.no) Y.olay(m.m) } else if (m.t === 'go') { if (Y && m.no === bilgi?.no) Y.T0 = m.T0 }
      else if (m.t === 'oda') { if (oda && m.o.no < oda.no) return; const ilk = !oda; oda = m.o; oda.acik = true; if (ilk) { adres(oda.kod); if (!Y) goster('lobi') } if (ekran === 'lobi') lobiCiz(); if (ekran === 'sonuc') { if (oda.durum === 'lobi') lobiyeDon(); else sonucCiz() } }
      else if (m.t === 'yaris') { if (Y && bilgi?.no === m.b.no) { if (m.p) { Y.T0 = m.T0; Y.benimOl(m.p) } } else yarisAc(m.b).then(() => { if (!Y) return; if (m.T0 !== null && m.T0 !== undefined) { Y.T0 = m.T0; for (const [i, s, d, k] of m.tz || []) Y.olay({ t: 'karpuz', id: i, s, d, i: k }); for (const [i, s] of m.bt || []) { Y.k[i].bitti = s; Y.k[i].a.bitti = true } if (m.p) Y.benimOl(m.p) } }) }
      else if (m.t === 'at') cikis(m.neden, true);
    },
  });
}
const odaPaket = () => ({ kod: oda.kod, no: oda.no, durum: oda.durum, ayar: oda.ayar, oy: oda.oy, sonuc: oda.sonuc });
function odaYay() { if (!oda) return; oda.no++; if (mod === 'kurucu') kur.hepsine({ t: 'oda', o: odaPaket() }); if (ekran === 'lobi') lobiCiz(); if (ekran === 'sonuc') sonucCiz() }
function adres(kod) { try { history.replaceState(null, '', kod ? '?oda=' + kod : location.pathname) } catch { } }
function cikis(neden, zorla) { if (Y) { Y = null; S.motorGuncelle(null); S.muzikDur() } bilgi = null; kur?.kapat(); kat?.kapat(); kur = kat = null; oda = null; mod = null; hazirT = null; adres(null); $('kopuk').hidden = true; $('menu').hidden = true; $('bKatil').disabled = false; $('bKatil').textContent = 'Katıl'; goster('giris'); coz(neden || '') }
const davet = () => location.origin + location.pathname + '?oda=' + oda.kod;
async function paylas() { const u = davet(); S.cal('dugme'); if (mobil && navigator.share) { try { await navigator.share({ title: 'Tozu Dumana', text: `Yarışa gel, oda kodu ${oda.kod}`, url: u }); return } catch (e) { if (e.name === 'AbortError') return } } try { await navigator.clipboard.writeText(u); $('bDavet').textContent = 'Link kopyalandı' } catch { prompt('Davet linki', u) } setTimeout(() => $('bDavet').textContent = 'Davet linki gönder', 2200) }
const hakem = () => mod !== 'katilan';
const harita = PISTLER.map(p => { const P = pistKur(p); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < P.n; i++) { x0 = Math.min(x0, P.x[i]); x1 = Math.max(x1, P.x[i]); z0 = Math.min(z0, P.z[i]); z1 = Math.max(z1, P.z[i]) } let d = ''; for (let i = 0; i < P.n; i += 4) d += (i ? 'L' : 'M') + P.x[i].toFixed(0) + ' ' + P.z[i].toFixed(0); return { d: d + 'Z', x0, z0, w: x1 - x0, h: z1 - z0, bx: P.x[0], bz: P.z[0] } });
function lobiCiz() {
  const h = hakem(), a = oda.ayar; $('lobiBas').textContent = mod === 'tek' ? 'Tek başına' : 'Oda kodu'; $('odaKod').hidden = mod === 'tek'; $('odaKod').textContent = oda.acik ? oda.kod : '····'; $('bDavet').hidden = mod === 'tek'; $('bDavet').disabled = !oda.acik;
  $('oyuncular').hidden = mod === 'tek'; $('oyuncular').innerHTML = oda.oy.map((o, i) => `<li class="${o.bag ? '' : 'yok'}" style="--a:${RENKLER[o.renk][1]}"><img src="${ik['s_' + o.surucu]}" alt=""><b>${es(o.ad)}</b><span>${o.bag ? (i === 0 ? 'Oda sahibi' : o.id === BEN ? 'Sen' : ARACLAR[o.arac].ad) : 'Koptu'}</span>${o.puan ? `<em>${o.puan} puan</em>` : ''}</li>`).join('') + (oda.oy.length < 8 ? `<li class="bosyer">${8 - oda.oy.length} boş yer${a.bot ? ', bot oturur' : ''}</li>` : '');
  $('pistler').innerHTML = PISTLER.map((p, i) => { const m = harita[i], r = TEMAR[p.anahtar]; return `<button type="button" data-p="${i}" aria-pressed="${a.pist === i}" ${h ? '' : 'disabled'} style="--a:${r[0]};--b:${r[1]}"><svg viewBox="${m.x0 - 22} ${m.z0 - 22} ${m.w + 44} ${m.h + 44}" aria-hidden="true"><path d="${m.d}"/><circle cx="${m.bx}" cy="${m.bz}" r="13"/></svg><b>${p.ad}</b><span>${p.zorluk}</span></button>` }).join('');
  const se = (ad, l, v) => `<div class="secim" role="group" aria-label="${ad}"><span>${ad}</span><div>${l.map(([d, y]) => `<button type="button" data-k="${ad}" data-v="${d}" aria-pressed="${String(v) === String(d)}" ${h ? '' : 'disabled'}>${y}</button>`).join('')}</div></div>`;
  $('ayarlar').innerHTML = se('Tur', [[2, 2], [3, 3], [4, 4], [5, 5]], a.tur) + se('Botlar', [...(mod === 'tek' ? [] : [['yok', 'Yok']]), ['kolay', 'Kolay'], ['orta', 'Orta'], ['zor', 'Zor']], a.bot ? a.zorluk : 'yok');
  $('bBasla').hidden = !h; $('bBasla').disabled = mod === 'kurucu' && !oda.acik; $('bekle').hidden = h; $('bekle').textContent = oda.durum === 'yaris' ? 'Yarış sürüyor, sonrakine gireceksin.' : 'Oda sahibi başlatınca yarış açılır.';
}
function bildir(m) { const d = document.createElement('div'); d.textContent = m; $('bildirim').append(d); setTimeout(() => d.remove(), 3500) }

// ---------- yaris
function basla() {
  if (!hakem() || gecis) return; S.sesAc(); const a = oda.ayar; let k = oda.oy.filter(o => o.bag).map(({ id, ad, surucu, arac, renk }) => ({ id, ad, surucu, arac, renk, bot: false }));
  if (a.bot) { const bs = SK.filter(s => !k.some(q => q.surucu === s)).sort(() => Math.random() - .5), br = RENKLER.map((_, i) => i).filter(i => !k.some(q => q.renk === i)).sort(() => Math.random() - .5), ba = [...BOTAD].sort(() => Math.random() - .5); for (let i = 0; k.length < 8; i++) k.push({ id: 'bot' + i, ad: ba[i], surucu: bs[i % bs.length] || SK[i], arac: AK[rs(4)], renk: br[i % br.length] ?? i, bot: true }) }
  // insanlar arkada baslar, puani yuksek olan daha arkada
  const pu = id => oda.oy.find(o => o.id === id)?.puan || 0; k = k.map(q => [q, q.bot ? -1 + Math.random() * .5 : pu(q.id) + Math.random()]).sort((x, y) => x[1] - y[1]).map(q => q[0]);
  const b = { no: Date.now(), pist: a.pist, tur: a.tur, zorluk: a.zorluk, k }; hazirlar = new Set(); hazirT = simdi() + 25; oda.durum = 'yaris'; kur?.hepsine({ t: 'yaris', b }); odaYay(); yarisAc(b);
}
async function yarisAc(b) {
  gecis = true; bilgi = b; sonuc = null; goster('yukle'); $('yukleYazi').textContent = PISTLER[b.pist].ad + ' hazırlanıyor'; S.muzikDur(); await new Promise(r => setTimeout(r, 60)); if (bilgi !== b) { gecis = false; return }
  Y = new Yaris({ ...b, ben: BEN, yon: hakem(), saat: () => kat ? kat.saat() : simdi(), yolla: m => kat?.yolla({ t: 'i', no: b.no, m }), yay: m => kur?.hepsine({ t: 'o', no: b.no, m }), gor: gorsel }); cz.yaris(Y); hudKur(); goster('yaris'); gecis = false; sonKare = 0; S.muzikCal(PISTLER[b.pist].anahtar); if (kat) kat.yolla({ t: 'hazir', no: b.no }); hazirlar.add(BEN);
}
function goDene() { if (!Y || Y.T0 !== null || !hakem()) return; const hep = Y.k.filter(q => !q.bot).every(q => hazirlar.has(q.id)); if (hep || simdi() > hazirT) { Y.T0 = simdi() + 5.6; kur?.hepsine({ t: 'go', no: bilgi.no, T0: Y.T0 }) } }
const AD = q => `<b style="--a:${RENKLER[q.renk][1]}">${es(q === Y.ben ? 'Sen' : q.ad)}</b>`;
function akis(h) { const d = document.createElement('div'); d.innerHTML = h; $('akis').prepend(d); while ($('akis').children.length > 4) $('akis').lastChild.remove(); setTimeout(() => d.remove(), 4200) }
function buyuk(m, s = '', t = 1100) { const e = $('buyuk'); e.textContent = m; e.className = s; void e.offsetWidth; e.classList.add('gel'); clearTimeout(buyuk.z); buyuk.z = setTimeout(() => { e.className = ''; e.textContent = '' }, t) }
function gorsel(o, q, m) {
  if (!Y || !cz.ar) return; const ben = Y.ben, b = q && q === ben, yk = q?.a && ben && Math.hypot(q.a.x - ben.a.x, q.a.z - ben.a.z) < 38; if (o !== 'say') cz.olay(o, q, m);
  switch (o) {
    case 'say': q ? buyuk(q, 'say', 900) : buyuk('Bas gaza!', 'git', 1200); S.cal(q ? 'say' : 'basla'); break;
    case 'tur': if (b) { const son = m === Y.tur; buyuk(son ? 'Son tur!' : m + '. tur', 'tur', 1500); S.cal(son ? 'son' : 'tur'); if (son) S.muzikCal(PISTLER[Y.pist].anahtar, 1.1) } break;
    case 'kutu': if (b) S.cal('kutu'); break; case 'esya': if (b) S.cal('esya'); break;
    case 'cay': if (!b && yk) S.cal('turbo'); break; case 'driftturbo': case 'serit': case 'ruzgar': case 'kalkis': if (b) { S.cal('turbo'); if (o === 'kalkis') buyuk('Süper kalkış!', 'tur', 900); if (o === 'ruzgar') buyuk('Rüzgâr turbosu', 'kucuk', 800) } break;
    case 'zip': case 'sv1': case 'sv2': case 'sv3': case 'duvar': case 'tos': case 'in': if (b) S.cal(o); break; case 'numara': if (b) S.cal('sv2'); break;
    case 'kullan': if (b) S.cal({ cay: 'turbo', cay3: 'turbo', karpuz: 'birak', terlik: 'terlik', nazar: 'nazar', yogurt: 'birak', davul: 'davul', hali: 'hali' }[m]); break;
    case 'terlik': { const t = Y.terlik.get(m); if (t && ben && t.h === ben.i) { S.cal('uyari') } break }
    case 'davul': if (!b && yk) S.cal('davul'); break; case 'yogurtlan': if (b) { S.cal('yogurt'); yogurtla() } break;
    case 'vurul': if (b) { S.cal('vurul'); navigator.vibrate?.(160) } else if (yk) S.cal('saplak'); break; case 'nazar': if (b && Y.ben.a.nazar <= 0) S.cal('kir'); break;
    case 'sonuc': { const k = Y.k[m.k], im = `<img src="${ik[m.tur]}" alt="${ESYA[m.tur].ad}">`; akis(m.r === 'nazar' ? `${AD(q)}<img src="${ik.nazar}" alt="nazar boncuğu">${im}` : m.k === m.i ? `${AD(q)}${im}` : `${AD(k)}${im}${AD(q)}`); break }
    case 'hali': if (!b) akis(`${AD(q)}<img src="${ik.hali}" alt="uçan halı">`); break;
    case 'bitir': if (b) { S.cal('bitir'); S.muzikDur(); setTimeout(() => Y && !Y.kapandi && buyuk(`${q.sira + 1}. oldun!`, 'git', 2600), 60) } break;
    case 'bitti': if (!b) akis(`${AD(q)} bitirdi`); break; case 'sonsure': Y.sonT = m.T; break;
    case 'kapan': yarisBitti(m); break;
  }
}
function yarisBitti(m) {
  const y = Y; sonuc = { l: m.l, k: bilgi.k }; if (hakem()) { m.l.forEach(([i], s) => { const o = oda.oy.find(q => q.id === y.k[i].id); if (o) o.puan += PUAN[s] || 0 }); oda.durum = 'sonuc'; oda.ayar.pist = (oda.ayar.pist + 1) % PISTLER.length; odaYay() }
  setTimeout(() => { if (Y !== y) return; S.motorGuncelle(null); S.muzikCal('menu'); goster('sonuc'); sonucCiz() }, 900);
}
const sure = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(2).padStart(5, '0')}`;
function sonucCiz() { if (!sonuc) return; const h = hakem(); $('sBaslik').textContent = PISTLER[bilgi.pist].ad; $('tablo').innerHTML = sonuc.l.map(([i, s], n) => { const q = sonuc.k[i], o = oda?.oy.find(r => r.id === q.id); return `<li class="${q.id === BEN ? 'ben' : ''}" style="--a:${RENKLER[q.renk][1]};--n:${n}"><i>${n + 1}</i><img src="${ik['s_' + q.surucu]}" alt=""><b>${es(q.ad)}</b><span>${sure(s)}</span><em>+${PUAN[n]}${o && mod !== 'tek' ? ` <small>(${o.puan})</small>` : ''}</em></li>` }).join(''); $('bDevam').hidden = !h; $('bTekrar').hidden = !h; $('sBekle').hidden = h }
function lobiyeDon() { Y = null; bilgi = null; if (hakem()) { oda.durum = 'lobi'; oda.oy = oda.oy.filter(o => o.bag); odaYay() } lobiCiz(); goster('lobi') }

// ---------- gosterge
let hm, hc, et = [], sonKare = 0, sonSira = -1, rulet = 0;
function hudKur() { hc = $('harita'); const m = hm = harita[Y.pist], W = 168, o = W / Math.max(m.w, m.h) * .88; hm.o = o; const r = devicePixelRatio > 1 ? 2 : 1; hc.width = W * r; hc.height = W * r; hc.r = r; hc.ox = (W - m.w * o) / 2 - m.x0 * o; hc.oz = (W - m.h * o) / 2 - m.z0 * o; $('akis').innerHTML = ''; $('etiketler').innerHTML = ''; et = Y.k.map(q => { if (q === Y.ben) return null; const d = document.createElement('div'); d.textContent = q.ad; d.style.setProperty('--a', RENKLER[q.renk][1]); if (q.bot) d.className = 'bot'; $('etiketler').append(d); return d }); $('yogurt').className = ''; $('buyuk').textContent = ''; $('menu').hidden = true; sonSira = -1; $('ipucu').hidden = depo.al('ipucu', 0) > 2; depo.yaz('ipucu', depo.al('ipucu', 0) + 1) }
function yogurtla() { const y = $('yogurt'); y.className = ''; y.innerHTML = Array.from({ length: 9 }, (_, i) => { const s = 24 + Math.random() * 26; return `<i style="left:${8 + (i % 3) * 32 + Math.random() * 16}%;top:${4 + (i / 3 | 0) * 27 + Math.random() * 14}%;width:${s}vmin;height:${s * (.8 + Math.random() * .35)}vmin;border-radius:${[0, 0, 0, 0].map(() => 38 + Math.random() * 26 + '%').join(' ')};--d:${Math.random() * .25}s;--k:${8 + Math.random() * 22}vh"></i>` }).join(''); void y.offsetWidth; y.className = 'var' }
const yaz = (e, t) => { if (e._y !== t) { e._y = t; e.textContent = t } };
function hud(dt, t) {
  const b = Y.ben; if (!b) return; const a = b.a, s = b.sira; if (s !== sonSira) { const e = $('sira'); e.innerHTML = `${s + 1}<small>/${Y.k.length}</small>`; e.dataset.s = s < 3 ? s : 3; e.classList.remove('deg'); void e.offsetWidth; e.classList.add('deg'); sonSira = s }
  yaz($('tur'), `Tur ${kis(Math.floor(a.ilerleme / Y.P.L) + 1, 1, Y.tur)}/${Y.tur}`); yaz($('sure'), sure(Math.max(0, b.bitti || Y.t))); yaz($('hiz'), String(Math.round(Math.abs(a.v) * 3.9)));
  const e = $('esyaIc'); let g = ''; if (b.e) { if (b.eT > 0) { rulet += dt * 14; g = Object.keys(ESYA)[Math.floor(rulet) % 8]; if (Math.floor(rulet) !== Math.floor(rulet - dt * 14)) S.cal('tik') } else g = b.e === 'cay3' && b.n < 3 ? 'cay' : b.e } if (e._g !== g) { e._g = g; e.style.backgroundImage = g ? `url(${ik[g]})` : '' } $('esya').classList.toggle('dolu', !!b.e && b.eT <= 0); yaz($('esyaN'), b.e === 'cay3' && b.eT <= 0 ? '×' + b.n : ''); yaz($('esyaAd'), b.e && b.eT <= 0 ? ESYA[b.e].is : '');
  const tl = [...Y.terlik.values()].find(k => k.h === b.i); $('tehlike').hidden = !tl; if (tl) $('tehlike').style.setProperty('--h', kis(Y.P.sar(a.s - tl.s) / 60, .12, 1)); $('ters').hidden = a.tersT < .7 || !!b.bitti;
  yaz($('kalan'), Y.sonT && b.bitti === 0 && Y.t < Y.sonT ? `Bitmesine ${Math.ceil(Y.sonT - Y.t)}` : b.bitti && !Y.kapandi && Y.k.some(q => !q.bot && !q.bitti) ? 'Diğerleri bekleniyor' : Y.T0 === null ? 'Diğerleri yükleniyor' : ''); const q = sv(a); $('gosterge').dataset.sv = a.drift ? q : 'yok';
  if (Y.t > 9 && !$('ipucu').hidden) $('ipucu').hidden = true;
  // harita
  const x = hc.getContext('2d'), r = hc.r, o = hm.o; x.setTransform(r, 0, 0, r, 0, 0); x.clearRect(0, 0, 168, 168); x.save(); x.translate(hc.ox, hc.oz); x.scale(o, o); const p = hm.p ||= new Path2D(hm.d); x.lineJoin = 'round'; x.lineWidth = 11 / o; x.strokeStyle = '#1d1b3acc'; x.stroke(p); x.lineWidth = 6.5 / o; x.strokeStyle = '#fff'; x.stroke(p); x.restore();
  for (const k of [...Y.liste].reverse()) { const X = k.a.x * o + hc.ox, Z = k.a.z * o + hc.oz, w = k === b ? 7.5 : k.bot ? 4.2 : 5.8; x.beginPath(); x.arc(X, Z, w, 0, 7); x.fillStyle = RENKLER[k.renk][1]; x.fill(); x.lineWidth = k === b ? 3 : 1.6; x.strokeStyle = k === b ? '#1d1b3a' : '#fff'; x.stroke() }
  // isim etiketleri
  const V = cz.etV ||= cz.k.position.clone(), G = innerWidth, H = innerHeight; Y.k.forEach((k, i) => { const d = et[i]; if (!d) return; const u = Math.hypot(k.a.x - cz.k.position.x, k.a.z - cz.k.position.z); let v = u < (k.bot ? 26 : 75) && u > 3; if (v) { V.set(k.a.x, k.a.y + 2.35, k.a.z).project(cz.k); v = V.z < 1 && Math.abs(V.x) < 1.05 && Math.abs(V.y) < 1 } if (d._v !== v) { d._v = v; d.style.display = v ? '' : 'none' } if (v) d.style.transform = `translate(-50%,-100%) translate(${((V.x + 1) / 2 * G).toFixed(1)}px,${((1 - V.y) / 2 * H).toFixed(1)}px) scale(${kis(14 / u, .55, 1).toFixed(2)})` });
}
// ---------- dongu
function kare(ms) {
  requestAnimationFrame(kare); const dt = sonKare ? Math.min(.1, (ms - sonKare) / 1000) : .016, ham = ms - sonKare; sonKare = ms; if (!cz) return;
  if ((ekran === 'giris' || ekran === 'lobi') && cz.mod === 'garaj') { const r = $('vitrin').getBoundingClientRect(); cz.r.clear(); if (r.bottom > 0 && r.top < innerHeight && r.width > 10) cz.garajCiz(dt, r); return }
  if (!Y || (ekran !== 'yaris' && ekran !== 'sonuc') || cz.mod !== 'yaris') { if (ekran === 'yukle') cz.r.clear(); return }
  const g = K.oku(dt); if (Y.ben) { Object.assign(Y.g, { gaz: g.gaz, fren: g.fren, don: g.don, drift: g.drift }); if (g.basti) { Y.g.basti = true; g.basti = false } } Y.guncelle(); if (!Y) return; cz.ciz(dt, ms / 1000, g.geri); if (ekran === 'yaris') { hud(dt, ms / 1000); cz.olc(ham); const a = Y.ben?.a; S.motorGuncelle(a && ekran === 'yaris' && !Y.ben.bitti ? { v: Y.t < 0 ? (a.gaz ? .5 : .05) : Math.abs(a.v) / HIZ, turbo: a.turbo > 0, drift: a.drift && a.yerde, toprak: a.toprak } : null) }
}
function tik() { goDene(); if (!Y) return; if (document.hidden) { Y.g.gaz = 0; Y.guncelle(); if (!Y) return } if (kur) kur.hepsine({ t: 'h', no: bilgi.no, T0: Y.T0, p: Y.hepsiPaket() }, true); else if (kat && Y.ben && !Y.ben.bot) kat.yolla({ t: 'k', no: bilgi.no, p: Y.paketler() }, true) }
function saatKur() { try { const w = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),50)']))); w.onmessage = tik; w.onerror = () => setInterval(tik, 50) } catch { setInterval(tik, 50) } }
const uyanik = () => navigator.wakeLock?.request('screen').catch(() => { }); document.addEventListener('visibilitychange', () => { if (!document.hidden && oda) uyanik(); sonKare = 0 });

// ---------- dugmeler
function dugmeler() {
  $('ad').value = gar.ad; $('ad').addEventListener('change', () => { adAl(); benGuncelle() }); $('bTek').onclick = tekBasina; $('bKur').onclick = () => { odaKur(); uyanik() }; $('katilF').onsubmit = e => { e.preventDefault(); katilOda($('kod').value); uyanik() }; $('kod').addEventListener('input', e => e.target.value = kodTemiz(e.target.value)); $('bDavet').onclick = paylas; $('bBasla').onclick = basla; $('bCik').onclick = () => { cikis() };
  $('pistler').onclick = e => { const b = e.target.closest('button'); if (!b || !hakem()) return; oda.ayar.pist = +b.dataset.p; S.cal('dugme'); depo.yaz('ayar', oda.ayar); odaYay() };
  $('ayarlar').onclick = e => { const b = e.target.closest('button'); if (!b || !hakem()) return; const v = b.dataset.v; if (b.dataset.k === 'Tur') oda.ayar.tur = +v; else if (v === 'yok') oda.ayar.bot = false; else { oda.ayar.bot = true; oda.ayar.zorluk = v } S.cal('dugme'); depo.yaz('ayar', oda.ayar); odaYay() };
  $('bDevam').onclick = basla; $('bTekrar').onclick = lobiyeDon; $('bSonCik').onclick = () => cikis(); const menu = () => { $('menu').hidden = !$('menu').hidden }; K.bagla(() => Y?.kullan(), menu); $('bMenu').onclick = menu; $('bDon').onclick = menu; $('bAyril').onclick = () => cikis();
  const sesY = () => { for (const b of document.querySelectorAll('.bSes')) b.textContent = S.sesDurum() ? 'Sesi kapat' : 'Sesi aç' }; for (const b of document.querySelectorAll('.bSes')) b.onclick = () => { S.sesAc(); S.sesKapat(S.sesDurum()); depo.yaz('sessiz', !S.sesDurum()); sesY() }; if (depo.al('sessiz', false)) S.sesKapat(true); sesY();
  for (const o of ['pointerdown', 'keydown']) addEventListener(o, S.sesAc); K.dokunmatik(); document.addEventListener('gesturestart', e => e.preventDefault()); document.addEventListener('contextmenu', e => { if (ekran === 'yaris') e.preventDefault() });
  addEventListener('beforeunload', e => { if (kur && oda && oda.oy.length > 1) e.preventDefault() }); addEventListener('pagehide', () => { if (!kur) kat?.yolla({ t: 'cik' }) });
}
async function ac() {
  try { cz = new Cizer($('tuval')) } catch (e) { $('yukleYazi').textContent = 'Bu tarayıcı 3D çizimi açamadı. Tarayıcıyı güncelle ya da başka bir tarayıcıda dene.'; return }
  try { await modelYukle(o => $('cubuk').style.setProperty('--o', o)) } catch (e) { console.error(e); $('yukleYazi').textContent = 'Oyun dosyaları inmedi. İnterneti kontrol edip sayfayı yenile.'; return }
  ik = cz.ikonlar(SK); $('tehlike').innerHTML = `<img src="${ik.terlik}" alt="Terlik geliyor">`; garajKur(); dugmeler(); saatKur(); requestAnimationFrame(kare); goster('giris'); $('cubuk').hidden = true;
  const k = kodTemiz(new URLSearchParams(location.search).get('oda')); if (k.length === 4) { $('kod').value = k; $('giris').classList.add('davetli'); $('davetYazi').hidden = false; $('davetYazi').textContent = `${k} odasına davetlisin. Aracını seç, Katıl'a bas.` }
  window.TOZ = { bot: botSur, S, get Y() { return Y }, get oda() { return oda }, cz, K, get kat() { return kat }, get kur() { return kur } };
}
ac();
