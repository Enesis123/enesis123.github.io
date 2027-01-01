// Efektler burada uretilir, muzikler muzik/ klasorundeki dosyalardan calar.
let c = null, ana, efk, muz, gur, kapali = false, motor = null, calan = null;
export const muzikBilgi = () => ({ c: c?.state, calan: calan && { ad: calan.ad, hiz: calan.s.playbackRate.value }, t: c?.currentTime });
export const sesDurum = () => !kapali;
export function sesAc() {
  if (c) { if (c.state !== 'running') c.resume?.(); return } const A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); ana = c.createDynamicsCompressor(); const g = c.createGain(); ana.connect(g); g.connect(c.destination); ana.cikis = g; g.gain.value = kapali ? 0 : .8;
  efk = c.createGain(); efk.gain.value = .8; efk.connect(ana); muz = c.createGain(); muz.gain.value = .5; muz.connect(ana);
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
// ---- muzik: muzik/*.mp3 (kaynak/muzik/bestele.py uretir). Dosyada basta 0,5 sn pay var, dongu 0,5 -> 0,5 + sure.
const SURE = { garaj: 76.8, sahil: 89.6, peri: 99.2, carsi: 99.2 }; let tampon = null, sonIstek = 0;
const indir = ad => tampon?.ad === ad ? tampon.p : (tampon = { ad, p: fetch(`muzik/${ad}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).then(b => new Promise((o, h) => c.decodeAudioData(b, o, h))) }).p;
export async function muzikCal(ad, hiz = 1) {
  if (ad === 'menu') ad = 'garaj'; bekleyen = [ad, hiz]; if (!c) return;
  if (calan?.ad === ad) { if (calan.hiz !== hiz) { calan.hiz = hiz; calan.s.playbackRate.setTargetAtTime(hiz, c.currentTime, .25) } return }
  const no = ++sonIstek; sus(.35); let b; try { b = await indir(ad) } catch { if (tampon?.ad === ad) tampon = null; return } if (no !== sonIstek || !bekleyen) return;
  const s = c.createBufferSource(), g = c.createGain(), t = c.currentTime; hiz = bekleyen[1]; s.buffer = b; s.loop = true; s.loopStart = .5; s.loopEnd = .5 + SURE[ad]; s.playbackRate.value = hiz; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(1, t + .12); s.connect(g).connect(muz); s.start(t, .49); calan = { ad, hiz, s, g };
}
function sus(f) { if (!calan) return; const { s, g } = calan, t = c.currentTime; calan = null; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, f / 3); s.stop(t + f * 2) }
export function muzikDur() { bekleyen = null; sonIstek++; sus(.5) }
document.addEventListener('visibilitychange', () => { if (c) document.hidden ? c.suspend() : c.resume() });
