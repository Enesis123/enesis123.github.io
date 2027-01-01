// GLB'leri okur, her parcayi tek renkli-kose geometriye indirir (az cizim cagrisi).
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
export const RENKLER = [
  ['Nar', '#e02a3a', '#fff3dc'], ['Turkuaz', '#12a6a6', '#fff3dc'], ['Limon', '#ffc91f', '#2b2d3a'], ['Lacivert', '#2347c9', '#ffd23e'], ['Çimen', '#3fa535', '#fff3dc'],
  ['Mandalina', '#ff7a1a', '#fff3dc'], ['Mor', '#7b3fc4', '#ffd9f2'], ['Pembe', '#ff6fa5', '#ffffff'], ['Kömür', '#33353f', '#ff5a3c'], ['Kar', '#f3f6fa', '#e02a3a'],
];
export const SURUCULER = { pamuk: 'Pamuk', karabas: 'Karabaş', kurnaz: 'Kurnaz', boncuk: 'Boncuk', hamsi: 'Hamsi', bal: 'Bal', laklak: 'Laklak', cil: 'Çil' };
export const MAT = {
  p: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .28, metalness: .05, envMapIntensity: 1.1 }),
  m: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, metalness: 0, envMapIntensity: .6 }),
  i: new THREE.MeshBasicMaterial({ vertexColors: true }),
};
const DUGUM = new Map(); const C = new THREE.Color();
export async function modelYukle(ilerle) {
  const y = new GLTFLoader(); y.setMeshoptDecoder(MeshoptDecoder); let n = 0;
  await Promise.all(['arac', 'surucu', 'esya', 'dekor'].map(async ad => { const g = await y.loadAsync(`model/${ad}.glb`); g.scene.updateMatrixWorld(true); g.scene.traverse(o => { if (o.name && !DUGUM.has(o.name)) DUGUM.set(o.name, o) }); ilerle?.(++n / 4) }));
}
export const dugum = ad => DUGUM.get(ad);
/** ekle: hedef {p,m,i} listelerine dugumun ucgenlerini yazar */
function dok(h, ad, kay, renk) {
  const d = DUGUM.get(ad); if (!d) throw new Error('model yok: ' + ad); const v = new THREE.Vector3(), nn = new THREE.Vector3(), N = new THREE.Matrix3();
  d.traverse(o => {
    if (!o.isMesh) return; const mad = o.material.name, s = mad[0], q = mad.slice(2), M = o.matrixWorld.clone(); if (kay) M.premultiply(kay); N.getNormalMatrix(M);
    if (q === 'BOYA') C.set(renk?.[0] || '#e9a23b'); else if (q === 'BOYA2') C.set(renk?.[1] || '#fff1dc'); else if (q === 'BOYA_I') C.set(renk?.[0] || '#ffc94d'); else C.copy(o.material.color);
    const g = o.geometry, P = g.attributes.position, Nr = g.attributes.normal, A = g.attributes.color, t = h[s], ix = g.index, b = t.p.length / 3, k = M.determinant() < 0;
    for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).applyMatrix4(M); nn.fromBufferAttribute(Nr, i).applyMatrix3(N).normalize(); const ao = A && s !== 'i' ? .32 + .68 * Math.min(1, A.getX(i) * 1.08) : 1; t.p.push(v.x, v.y, v.z); t.n.push(nn.x, nn.y, nn.z); t.c.push(C.r * ao, C.g * ao, C.b * ao) }
    for (let i = 0; i < ix.count; i += 3) k ? t.i.push(b + ix.getX(i), b + ix.getX(i + 2), b + ix.getX(i + 1)) : t.i.push(b + ix.getX(i), b + ix.getX(i + 1), b + ix.getX(i + 2));
  });
}
/** parcalar: [ad, matris?, renk?][] -> {p,m,i: BufferGeometry|undefined} */
export function geometri(parcalar) {
  const h = {}; for (const s of 'pmi') h[s] = { p: [], n: [], c: [], i: [] };
  for (const [ad, kay, renk] of parcalar) dok(h, ad, kay, renk);
  const r = {}; for (const s of 'pmi') if (h[s].p.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(h[s].p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(h[s].n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(h[s].c, 3)); g.setIndex(h[s].i); r[s] = g } return r;
}
export function ag(parcalar, golge = true) { const g = geometri(parcalar), G = new THREE.Group(); for (const s in g) { const m = new THREE.Mesh(g[s], MAT[s]); m.castShadow = golge && s !== 'i'; m.receiveShadow = s === 'm'; G.add(m) } return G }
const yer = (ad, k) => { const o = DUGUM.get(ad), p = DUGUM.get(k); return o && p ? o.getWorldPosition(new THREE.Vector3()) : null };
const mt = v => new THREE.Matrix4().makeTranslation(v.x, v.y, v.z);

/** surulebilir arac gorunumu */
export class AracGor {
  constructor(tip, surucu, renkNo) {
    const r = RENKLER[renkNo] || RENKLER[0], R = [r[1], r[2]], k = 'kart_' + tip; this.kok = new THREE.Group(); this.egim = new THREE.Group(); this.kok.add(this.egim); this.govde = new THREE.Group(); this.egim.add(this.govde); this.tip = tip;
    const otur = yer(tip + '_otur', k); this.govde.add(ag([[k, null, R], ['beden_' + surucu, mt(otur), R]]));
    this.kafa = ag([['kafa_' + surucu, null, R]]); this.kafa.position.copy(otur).add(new THREE.Vector3(0, .49, 0)); this.govde.add(this.kafa); this.kafaY = this.kafa.position.y;
    this.tek = []; for (const [y, on] of [['on', true], ['ar', false]]) for (const n of ['sol', 'sag']) { const p = yer(`${tip}_${y}_${n}`, k), d = new THREE.Group(), t = ag([[`tek_${tip}_${y}`, null, R]]); if (n === 'sag') t.scale.x = -1; d.position.copy(p); d.add(t); this.egim.add(d); this.tek.push({ d, t, on, r: p.y, y: p.y, sol: n === 'sol' }) }
    for (const w of this.tek) if (!w.sol) w.t.traverse(o => { if (o.isMesh) { o.geometry = o.geometry.clone(); const P = o.geometry.attributes.position, N = o.geometry.attributes.normal; for (let i = 0; i < P.count; i++) { P.setX(i, -P.getX(i)); N.setX(i, -N.getX(i)) } const x = o.geometry.index.array; for (let i = 0; i < x.length; i += 3) { const t = x[i + 1]; x[i + 1] = x[i + 2]; x[i + 2] = t } } }), w.t.scale.x = 1;
    this.egz = []; for (let i = 0; i < 3; i++) { const p = yer(`${tip}_egz${i}`, k); if (p) this.egz.push(p) }
    this.alev = this.egz.map(p => { const m = new THREE.Mesh(alevG, alevM); m.position.copy(p); m.visible = false; this.govde.add(m); return m });
    this.kok.scale.setScalar(1.14); this.ezik = 0; this.ezV = 0; this.don = 0; this.egP = 0; this.egR = 0; this.takla = 0; this.sek = Math.random() * 9;
  }
  golge(v) { this.kok.traverse(o => { if (o.isMesh && o.material !== MAT.i && o.material !== alevM) o.castShadow = v }) }
  cop() { this.kok.traverse(o => { if (o.geometry && o.geometry !== alevG) o.geometry.dispose() }); this.kok.removeFromParent() }
}
const alevG = new THREE.ConeGeometry(.2, 1.1, 10, 4).rotateX(-Math.PI / 2).translate(0, 0, -.5);
{ const P = alevG.attributes.position, c = []; for (let i = 0; i < P.count; i++) { const t = -P.getZ(i) / 1.05; C.setRGB(1, .95 - t * .55, .55 - t * .5); c.push(C.r, C.g, C.b) } alevG.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)) }
const alevM = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .9, blending: THREE.AdditiveBlending, depthWrite: false });
