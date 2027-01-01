// Klavye, oyun kolu, dokunmatik
import { kis } from './pist.js';
import { mobil } from './sahne.js';
const T = {}, $ = id => document.getElementById(id);
export const g = { gaz: 0, fren: false, don: 0, drift: false, basti: false, geri: false, dokun: mobil };
export let esyaBas = () => { }, kacis = () => { }; export const bagla = (e, k) => { esyaBas = e; kacis = k };
let acik = false; export const kontrolAcik = v => { acik = v; if (!v) { for (const k in T) T[k] = false; dk.don = 0; dk.drift = dk.fren = false } };
const ES = { ArrowUp: 'i', KeyW: 'i', ArrowDown: 'f', KeyS: 'f', ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', Space: 'd', KeyE: 'e', ShiftLeft: 'e', ShiftRight: 'e', Enter: 'e', KeyQ: 'b', KeyC: 'b', Escape: 'x' };
addEventListener('keydown', e => { if (!acik || e.target.matches?.('input')) return; const k = ES[e.code]; if (!k) return; e.preventDefault(); if (e.repeat) return; g.dokun = false; document.body.classList.remove('dokun'); T[k] = true; if (k === 'd') g.basti = true; if (k === 'e') esyaBas(); if (k === 'x') kacis() });
addEventListener('keyup', e => { const k = ES[e.code]; if (k) T[k] = false }); addEventListener('blur', () => { for (const k in T) T[k] = false });
const dk = { don: 0, drift: false, fren: false, geri: false }; const pd = {}; let don = 0;
export function dokunmatik() {
  const a = $('direksiyon'), t = $('topuz'); let id = null, x0 = 0; const son = e => { if (e.pointerId !== id) return; id = null; dk.don = 0; t.style.transform = ''; a.classList.remove('bas') };
  a.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; a.setPointerCapture(id); const r = a.getBoundingClientRect(), y = $('ray').getBoundingClientRect(); x0 = Math.abs(e.clientX - (y.left + y.width / 2)) < 42 ? y.left + y.width / 2 : e.clientX; a.classList.add('bas'); git(e) });
  const git = e => { if (e.pointerId !== id) return; const d = kis((e.clientX - x0) / 52, -1, 1); dk.don = -Math.sign(d) * Math.abs(d) ** 1.25; t.style.transform = `translateX(${d * 46}px)` }; a.addEventListener('pointermove', git); a.addEventListener('pointerup', son); a.addEventListener('pointercancel', son);
  const d = (id, b, s) => { const o = $(id); o.addEventListener('pointerdown', e => { e.preventDefault(); o.setPointerCapture(e.pointerId); o.classList.add('bas'); b() }); const f = () => { o.classList.remove('bas'); s?.() }; o.addEventListener('pointerup', f); o.addEventListener('pointercancel', f) };
  d('bDrift', () => { dk.drift = true; g.basti = true }, () => dk.drift = false); d('bFren', () => dk.fren = true, () => dk.fren = false); d('esya', () => esyaBas());
  addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { g.dokun = true; document.body.classList.add('dokun') } }, true); if (mobil) document.body.classList.add('dokun');
}
export function oku(dt) {
  let p = null; for (const q of navigator.getGamepads?.() || []) if (q?.connected && q.buttons.length > 6) { p = q; break }
  let h = (T.l ? 1 : 0) - (T.r ? 1 : 0), gaz = T.i ? 1 : 0, fren = !!T.f, drift = !!T.d, geri = !!T.b;
  if (p) { const b = i => p.buttons[i]?.pressed, x = p.axes[0]; if (Math.abs(x) > .14) h = -x; if (b(14)) h = 1; if (b(15)) h = -1; if (b(0) || p.buttons[7]?.value > .2) gaz = 1; if (b(1) || p.buttons[6]?.value > .3) fren = true; const s = b(5) || b(2); if (s && !pd.s) g.basti = true; pd.s = s; drift ||= s; const e = b(4) || b(3); if (e && !pd.e) esyaBas(); pd.e = e; geri ||= b(11); const m = b(9); if (m && !pd.m) kacis(); pd.m = m }
  if (g.dokun) { if (dk.don) h = dk.don; drift ||= dk.drift; fren ||= dk.fren; if (!fren) gaz = 1 }
  don = h; g.don = don; g.gaz = gaz; g.fren = fren && !(gaz && !g.dokun && false); if (fren) g.gaz = 0; g.drift = drift; g.geri = geri; return g;
}
