// Esyalar ve siraya gore cikma ihtimalleri
export const ESYA = {
  cay: { ad: 'Tavşan kanı çay', is: 'Hızlandırır', n: 1 },
  cay3: { ad: 'Üç çay', is: 'Üç kez hızlandırır', n: 3, model: 'cay' },
  karpuz: { ad: 'Karpuz kabuğu', is: 'Arkana bırak, basan kayar', n: 1 },
  terlik: { ad: 'Terlik', is: 'Öndekinin peşinden gider', n: 1 },
  nazar: { ad: 'Nazar boncuğu', is: 'Bir saldırıyı durdurur', n: 1 },
  yogurt: { ad: 'Yoğurt', is: 'Öndekilerin ekranına sıçrar', n: 1 },
  davul: { ad: 'Davul', is: 'Yakındakileri savurur', n: 1 },
  hali: { ad: 'Uçan halı', is: 'Seni alıp öne taşır', n: 1 },
};
//               cay karpuz terlik nazar yogurt davul cay3 hali
const T = [[      2,    6,     0,    5,    0,     2,   0,   0],
  [               3,    3,     4,    3,    1,     2,   0,   0],
  [               3,    1.5,   5,    1.5,  2,     2,   2,   0],
  [               2,    .5,    5,    1,    3,     1.5, 4,   1],
  [               1,    0,     3,    .5,   3,     1,   5,   4.5]];
const S = ['cay', 'karpuz', 'terlik', 'nazar', 'yogurt', 'davul', 'cay3', 'hali'];
/** sira 0 = birinci. geri: liderin kac birim gerisinde */
export function esyaCek(sira, n, geri, r = Math.random) {
  let q = n < 2 ? 1 : sira === 0 ? 0 : 1 + Math.min(3, (sira - 1) / Math.max(1, n - 2) * 3); if (geri < 60 && q > 3) q = 3; if (geri < 22 && q > 2) q = 2;
  const a = Math.floor(q), f = q - a, w = T[a].map((x, i) => x * (1 - f) + (T[a + 1] || T[a])[i] * f); let t = w.reduce((x, y) => x + y) * r();
  for (let i = 0; i < 8; i++) { t -= w[i]; if (t <= 0) return S[i] } return 'cay';
}
