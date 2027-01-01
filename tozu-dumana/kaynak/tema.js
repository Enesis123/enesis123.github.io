// Uc pistin gorunusu: gok, isik, zemin renkleri, dekor yerlesimi
import { yum, kis, ara } from './pist.js';
const gur = (x, z) => Math.sin(x * .031 + 1.3) * Math.cos(z * .027 - .4) + .5 * Math.sin(x * .071 - z * .053) + .25 * Math.sin(x * .17 + z * .13);
export const TEMA = {
  sahil: {
    gok: ['#1f86e0', '#7fd0f7', '#e6f7ff'], sis: ['#cfeefb', 130, 560], gunes: ['#fff1d2', 3.1, [.55, .95, .45]], ufuk: ['#cdeeff', '#c9a76a', 1.25], doku: 'asfalt', kenar: ['#ead29a', '#dcc084'], duvar: ['#ffffff', '#2f7fd1'], kerb: ['#e63a33', '#ffffff'], toz: '#ecd6a4', deniz: true, ortam: .55, bulut: 9,
    taban(x, z) { const k = Math.min(106 + 5 * Math.sin(x * .035) - z, 176 + 6 * Math.sin(z * .04) - x), i = Math.max(0, k - 14); return k < 14 ? ara(-5, 1.7, yum(-16, 14, k)) : 1.7 + Math.min(20, i * .085) + gur(x, z) * Math.min(3.2, i * .03) },
    renk(h, x, z, g) { return h < .5 ? '#d9bd7c' : h < 2.1 + g * .4 ? '#efd9a2' : g > .2 ? '#7fb648' : '#6aa83f' },
    dekor(D) {
      const ev = ['#f4b942', '#ef7d57', '#f7e3c0', '#7fc4c9', '#f2a0b0', '#fffaf0'], R = D.r;
      D.sira(.30, .68, 9.5, 1, 6.2, () => D.koy(R() < .5 ? 'ev1' : 'ev2', 4.2, [ev[R() * 6 | 0], '#fff']));
      D.sira(.29, .7, 9.5, -1, 6.2, () => D.koy(R() < .55 ? 'ev1' : 'ev2', 4.2, [ev[R() * 6 | 0], '#fff']));
      D.sira(.93, 1.16, 8.5, -1, 5.5, () => D.koy('semsiye', 2.2, [['#e63a33', '#2f7fd1', '#ffb52e', '#1aa68c'][R() * 4 | 0], '#fff']));
      D.sira(.95, 1.14, 21, 1, 4, () => D.koy('simitci', 1.5)); D.sira(.97, 1.15, 14, 1, 2.2, () => D.koy('direk', .6, [['#e63a33', '#ffc23d', '#2f7fd1'][R() * 3 | 0]]));
      D.sira(.7, .95, 11, 1, 5, () => D.koy(R() < .6 ? 'cam' : 'servi', 2.2)); D.sira(.7, .93, 12, -1, 5, () => D.koy(R() < .7 ? 'cam' : 'kaya', 2.2)); D.sira(.14, .3, 13, -1, 4.5, () => D.koy(R() < .5 ? 'kaya' : 'cam', 2.2)); D.sira(.15, .3, 12, 1, 5, () => D.koy('servi', 1.4));
      D.sac(150, () => D.koy(R() < .5 ? 'cam' : R() < .6 ? 'servi' : 'cali', 2.2), h => h > 2.6); D.sac(60, () => D.koy('cali', 1), h => h > 2.4);
      for (const [x, z, a, c] of [[-120, 126, .5, '#1aa68c'], [-60, 132, 1.9, '#e63a33'], [0, 122, 1.2, '#2f7fd1'], [44, 140, 2.2, '#ffb52e'], [100, 124, .9, '#e63a33'], [185, 60, .2, '#2f7fd1'], [190, -10, 2.9, '#1aa68c'], [-20, 165, 1.6, '#7b3fc4']]) D.nokta('tekne', x, z, a, 1.15, [c, '#fff'], -.15, 'yuz');
      D.nokta('fener', 158, 92, 2.4, 1.35); D.kediler(14); D.flamalar([.02, .1], ['#e63a33', '#ffc23d', '#2f7fd1', '#ffffff']);
    },
  },
  peri: {
    gok: ['#4a5fae', '#f0a07a', '#ffe0ae'], sis: ['#f6c89c', 110, 520], gunes: ['#ffc98a', 3.3, [-.75, .5, .42]], ufuk: ['#ffd9bd', '#a8683f', 1.15], doku: 'toprak', kenar: ['#dca870', '#cf9a62'], duvar: ['#c79a6e', '#8f6242'], kerb: ['#b3402c', '#ffe7c2'], toz: '#e2b27c', ortam: .5, bulut: 6,
    taban(x, z) { const m = Math.hypot(x / 1.5, z), g = gur(x * 1.2, z * 1.2); return 5 + g * 3.5 + yum(.55, .8, g) * 7 + yum(130, 230, m) * 26 },
    renk(h, x, z, g) { const b = Math.sin(h * 1.5 + g); return b > .55 ? '#c98a5c' : b < -.5 ? '#f0c795' : '#e0ac78' },
    dekor(D) {
      const R = D.r, P = ['peri1', 'peri2', 'peri3'];
      D.sira(0, 1, 15, 1, 7, () => D.koy(P[R() * 3 | 0], 4, null, .75 + R() * .5)); D.sira(.01, 1, 15, -1, 7, () => D.koy(P[R() * 3 | 0], 4, null, .75 + R() * .5));
      D.sira(0, 1, 17, 1, 2.6, () => D.koy(R() < .5 ? 'testi' : 'cali', 1)); D.sira(.02, 1, 19, -1, 2.6, () => D.koy(R() < .4 ? 'testi' : 'kavak', 1));
      D.sac(110, () => D.koy(P[R() * 3 | 0], 4.4, null, .8 + R() * .9)); D.sac(90, () => D.koy(R() < .6 ? 'kavak' : 'kaya', 1.5));
      const b = [['#e02a3a', '#fff3dc'], ['#12a6a6', '#ffd23e'], ['#7b3fc4', '#ffd9f2'], ['#ff7a1a', '#fff3dc'], ['#2347c9', '#ffd23e'], ['#3fa535', '#fff3dc'], ['#ff6fa5', '#fff']];
      for (let i = 0; i < 16; i++) D.balon((R() - .5) * 420, (R() - .5) * 330, 26 + R() * 44, 1 + R() * .9, b[i % 7]);
      D.kediler(8); D.flamalar([.95, .04, .1], ['#e02a3a', '#ffd23e', '#12a6a6']);
    },
  },
  carsi: {
    gok: ['#0a0d2e', '#2a2260', '#5d3a86'], sis: ['#2b2458', 90, 420], gunes: ['#a9b8ff', 1.25, [.4, .9, -.35]], ufuk: ['#8d8cff', '#5b3a60', 1.75], doku: 'parke', kenar: ['#6b5672', '#5e4a66'], duvar: ['#d1495b', '#f2c14e'], kerb: ['#f2c14e', '#7a2f52'], toz: '#c9b3c9', gece: true, ortam: .5, bulut: 0,
    taban(x, z) { return 4 + gur(x * .6, z * .6) * 1.2 + yum(140, 260, Math.hypot(x / 1.3, z)) * 8 },
    renk(h, x, z, g) { return (Math.floor(x / 7) + Math.floor(z / 7)) & 1 ? '#584a68' : '#62536f' },
    dekor(D) {
      const R = D.r, b = ['#c8553d', '#3d7ea6', '#8c5e9c', '#d99a3c', '#3f8f7a', '#a8465f'], t = ['#e02a3a', '#12a6a6', '#ffc23d', '#7b3fc4', '#3fa535'];
      const dk = () => D.koy(R() < .5 ? 'dukkan1' : 'dukkan2', 4.1, [b[R() * 6 | 0], '#fff1dc']);
      D.nokta('kule', 60, -2, 0, 1.25); D.nokta('kule', -84, -66, 1, .95);
      const tz = () => D.koy(R() < .7 ? 'tezgah' : R() < .55 ? 'baharat' : 'simitci', 1.9, [t[R() * 5 | 0], '#fff']); D.sira(.02, 1, 25, 1, 2.7, tz); D.sira(.03, 1, 25, -1, 2.7, tz);
      D.sira(0, 1, 9, 1, 6.6, dk); D.sira(.003, 1, 9, -1, 6.6, dk);
      D.sac(170, () => D.koy(R() < .5 ? 'dukkan1' : 'dukkan2', 4.6, [b[R() * 6 | 0], '#fff1dc'], .9 + R() * .5)); D.kediler(16);
      for (let s = .012; s < 1; s += .0235) D.fenerler(s);
    },
  },
};
