// Butun sesler burada uretilir, ses dosyasi yok. Muzik: hicaz makaminda kisa dongu, darbuka ve baglama benzeri tel.
let c = null, ana, efk, muz, gur, kapali = false, motor = null, calan = null;
export const sesDurum = () => !kapali;
export function sesAc() {
  if (c) { if (c.state !== 'running') c.resume?.(); return } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); ana = c.createDynamicsCompressor(); const g = c.createGain(); ana.connect(g); g.connect(c.destination); ana.cikis = g; g.gain.value = kapali ? 0 : .8;
  efk = c.createGain(); efk.gain.value = .8; efk.connect(ana); muz = c.createGain(); muz.gain.value = .34; muz.connect(ana);
  gur = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = gur.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (bekleyen) muzikCal(...bekleyen);
}
let bekleyen = null;
export function sesKapat(k) { kapali = k; if (c) ana.cikis.gain.setTargetAtTime(k ? 0 : .8, c.currentTime, .05) }
const zarf = (g, t, a, v, s) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + s) };
function ton(f0, f1, s, v = .3, tip = 'triangle', ge = 0, hd = efk) { const t = c.currentTime + ge, o = c.createOscillator(), g = c.createGain(); o.type = tip; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + s); zarf(g, t, .008, v, s); o.connect(g).connect(hd); o.start(t); o.stop(t + s + .1) }
function his(f0, f1, s, v = .3, Q = 1, tip = 'bandpass', ge = 0, hd = efk) { const t = c.currentTime + ge, b = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); b.buffer = gur; b.loop = true; f.type = tip; f.Q.value = Q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + s); zarf(g, t, .01, v, s); b.connect(f).connect(g).connect(hd); b.start(t, Math.random()); b.stop(t + s + .1) }
const E = {
  say: () => ton(440, 440, .22, .35, 'square'), basla: () => { ton(880, 880, .6, .32, 'square'); ton(1320, 1320, .6, .2, 'square') },
  zip: () => ton(260, 520, .12, .16), sv1: () => ton(620, 930, .14, .14, 'sine'), sv2: () => ton(780, 1250, .16, .16, 'sine'), sv3: () => ton(980, 1700, .2, .18, 'sine'),
  turbo: () => { his(500, 3800, .7, .4, .8); ton(130, 420, .6, .22, 'sawtooth') }, kutu: () => [0, 4, 7, 12].forEach((n, i) => ton(620 * 2 ** (n / 12), 620 * 2 ** (n / 12), .13, .14, 'triangle', i * .05)),
  tik: () => ton(1500, 1500, .03, .07, 'square'), esya: () => { ton(880, 880, .1, .18); ton(1318, 1318, .22, .18, 'triangle', .09) },
  vurul: () => { ton(720, 90, .8, .3, 'sawtooth'); his(900, 200, .5, .4) }, duvar: () => { ton(150, 60, .16, .4); his(700, 200, .14, .3) }, tos: () => { ton(210, 90, .12, .3); his(1200, 400, .08, .18) },
  terlik: () => { his(900, 2600, .28, .35, 3); his(900, 2600, .28, .3, 3, 'bandpass', .3) }, uyari: () => { ton(1180, 1180, .09, .2, 'square'); ton(1180, 1180, .09, .2, 'square', .16) }, saplak: () => { his(2600, 500, .13, .7, .6); ton(320, 90, .16, .4) },
  davul: () => { for (let i = 0; i < 3; i++) { ton(150, 44, .4, .7, 'sine', i * .11); his(500, 120, .12, .3, 1, 'bandpass', i * .11) } }, nazar: () => { ton(1046, 1568, .5, .16, 'sine'); ton(1568, 2093, .6, .12, 'sine', .07) }, kir: () => { his(5200, 2600, .35, .4, 2); ton(2100, 900, .3, .15, 'sine') },
  yogurt: () => { his(700, 180, .3, .6, 1.4); ton(260, 80, .22, .3, 'sine') }, hali: () => [0, 1, 4, 5, 7, 8, 11, 12].forEach((n, i) => ton(330 * 2 ** (n / 12), 330 * 2 ** (n / 12), .2, .13, 'sawtooth', i * .06)), birak: () => ton(500, 260, .14, .18),
  tur: () => [0, 7, 12].forEach((n, i) => ton(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), .18, .2, 'square', i * .09)), son: () => [0, 0, 7, 12, 7, 12].forEach((n, i) => ton(587 * 2 ** (n / 12), 587 * 2 ** (n / 12), .13, .2, 'square', i * .09)),
  bitir: () => [0, 4, 7, 12, 7, 12, 16].forEach((n, i) => ton(523 * 2 ** (n / 12), 523 * 2 ** (n / 12), i === 6 ? .9 : .2, .24, 'square', i * .13)), dugme: () => ton(520, 700, .07, .13), in: () => { ton(110, 60, .12, .3); his(300, 120, .1, .2) },
};
export const cal = (ad, v) => { if (c && !kapali && c.state === 'running') E[ad]?.(v) };
export function motorGuncelle(d) { // d: {v 0-1.5, turbo, drift, toprak} | null
  if (!c || c.state !== 'running') return; const t = c.currentTime;
  if (!motor) { const o = c.createOscillator(), o2 = c.createOscillator(), f = c.createBiquadFilter(), g = c.createGain(), b = c.createBufferSource(), bf = c.createBiquadFilter(), bg = c.createGain(); o.type = 'sawtooth'; o2.type = 'square'; f.type = 'lowpass'; f.frequency.value = 500; g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g).connect(efk); b.buffer = gur; b.loop = true; bf.type = 'bandpass'; bf.Q.value = 2.5; bg.gain.value = 0; b.connect(bf).connect(bg).connect(efk); o.start(); o2.start(); b.start(); motor = { o, o2, f, g, bf, bg } }
  const m = motor; if (!d) { m.g.gain.setTargetAtTime(0, t, .1); m.bg.gain.setTargetAtTime(0, t, .1); return }
  const vit = d.v * 3.2, dev = .45 + (vit % 1) * .35 + d.v * .35, h = 52 + dev * 105 + (d.turbo ? 40 : 0); m.o.frequency.setTargetAtTime(h, t, .05); m.o2.frequency.setTargetAtTime(h * .502, t, .05); m.f.frequency.setTargetAtTime(330 + d.v * 900 + (d.turbo ? 900 : 0), t, .06); m.g.gain.setTargetAtTime(.055 + d.v * .03, t, .08);
  m.bf.frequency.setTargetAtTime(d.toprak ? 320 : 1500 + d.v * 500, t, .05); m.bg.gain.setTargetAtTime(d.toprak ? .22 * Math.min(1, d.v) : d.drift ? .13 : 0, t, .05);
}
// ---- muzik
const HIC = [0, 1, 4, 5, 7, 8, 10, 12, 13, 16, 17, 19]; // hicaz dizisi
const SARKI = {
  menu: { b: 104, k: 57, z: 'x..x..x.x..x..x.', e: ['0.2.4.3.2...1.0.', '2.3.4.5.4...3.2.', '4.5.7.5.4.3.2.1.', '2.1.0...0.......'], bas: [0, 0, 5, 0] },
  sahil: { b: 152, k: 62, z: 'x.sxx.s.x.sxx.ss', e: ['7.5.4.5.7...4.5.', '4.3.2.3.4...2...', '7.8.9.8.7.5.4.5.', '4.3.2.1.0...0.2.', '4.4.5.7.5.4.3.4.', '5.5.7.8.7.5.4.5.', '9.8.7.5.4.5.7.5.', '4.2.1.2.0.......'], bas: [0, 0, 5, 0, 0, 5, 7, 0] },
  peri: { b: 138, k: 57, z: 'x..sx.s.x..sx.ss', e: ['0...2.3.4...5.4.', '3.2.3.4.2...0...', '4...5.7.8...7.5.', '4.5.4.3.2...2.3.', '7.7.8.7.5.4.5.7.', '5.4.3.4.2...4.5.', '7.5.4.3.2.3.4.2.', '1.2.1.0.0.......'], bas: [0, 0, 5, 0, 7, 5, 0, 0] },
  carsi: { b: 160, k: 52, z: 'x.ssx.x.x.ssx.ss', e: ['4.4.3.2.3.4.5.4.', '3.3.2.1.2...0.1.', '2.3.4.5.7.5.4.3.', '4.3.2.1.0...4.5.', '7.8.7.5.7...4.5.', '7.9.8.7.5...3.4.', '5.7.5.4.3.4.3.2.', '1.2.3.1.0.......'], bas: [0, 1, 5, 0, 0, 5, 1, 0] },
};
const f = n => 440 * 2 ** ((n - 69) / 12), TEL = new Map();
function tel(n) { if (TEL.has(n)) return TEL.get(n); const sr = c.sampleRate, N = Math.round(sr / f(n)), L = Math.floor(sr * .75), b = c.createBuffer(1, L, sr), d = b.getChannelData(0), r = new Float32Array(N); for (let i = 0; i < N; i++) r[i] = Math.random() * 2 - 1; let y = 0; for (let i = 0; i < L; i++) { const j = i % N, v = r[j]; r[j] = (v + r[(j + 1) % N]) * .4975; y = y * .2 + v * .8; d[i] = y * (1 - i / L) } TEL.set(n, b); return b }
const telCal = (n, t, v) => { const s = c.createBufferSource(), g = c.createGain(); s.buffer = tel(n); g.gain.value = v; s.connect(g).connect(muz); s.start(t) };
export function muzikCal(ad, hiz = 1) {
  bekleyen = [ad, hiz]; if (!c) return; if (calan && calan.ad === ad) { calan.hiz = hiz; return } muzikDur(true); bekleyen = [ad, hiz]; const S = SARKI[ad]; if (!S) return; const m = calan = { ad, hiz, i: 0, t: c.currentTime + .1 };
  m.z = setInterval(() => {
    if (c.state !== 'running') { m.t = c.currentTime + .1; return } if (m.t < c.currentTime - .3) m.t = c.currentTime + .05;
    while (m.t < c.currentTime + .25) {
      const a = 60 / (S.b * m.hiz) / 4 * (S.b > 120 ? 1 : 1), i = m.i++, o = Math.floor(i / 16) % S.e.length, k = i % 16, q = m.t - c.currentTime, tur = Math.floor(i / 16 / S.e.length), e = S.e[o][k], z = S.z[k];
      if (z === 'x') { ton(k % 8 ? 190 : 120, k % 8 ? 130 : 52, .16, k % 8 ? .35 : .75, 'sine', q, muz) } else if (z === 's') his(3200, 2600, .05, .32, 1.2, 'bandpass', q, muz); if (ad !== 'menu' && k % 2) his(8200, 8000, .025, .1, 1, 'highpass', q, muz);
      if (e !== '.') { const n = S.k + HIC[parseInt(e, 36)]; telCal(n + 12, m.t, .5); telCal(n + 12, m.t + a * .5, .2); if (tur % 2) ton(f(n + 24), f(n + 24), .14, .09, 'square', q, muz) }
      if (k % 4 === 0 || (k % 8 === 6 && ad !== 'menu')) { const n = S.k - 12 + S.bas[o] + (k === 8 ? 7 : 0); ton(f(n), f(n), .2, .42, 'triangle', q, muz) }
      m.t += a * (S.b > 120 ? 1 : 1);
    }
  }, 60);
}
export function muzikDur(ic) { if (!ic) bekleyen = null; if (calan) { clearInterval(calan.z); calan = null } }
document.addEventListener('visibilitychange', () => { if (c) document.hidden ? c.suspend() : c.resume() });
