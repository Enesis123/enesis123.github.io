// Yarisin goruntusu: araclar, kamera, toz, kivilcim, esyalar
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { kis, ara, aci, yum } from './pist.js';
import { F, HIZ } from './fizik.js';
import { Dunya } from './dunya.js';
import { AracGor, ag, RENKLER } from './model.js';
import { ESYA } from './esya.js';
const C = new THREE.Color(), V = new THREE.Vector3(), V2 = new THREE.Vector3();
const SVR = ['#ffffff', '#ffd23e', '#ff7a2e', '#4ff0e0'];
export const mobil = matchMedia('(pointer:coarse)').matches;

class Toz { // tek cizimde butun parcaciklar
  constructor(n, ek) { this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n); this.d = Array.from({ length: n }, () => ({ o: 0 }));
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('renk', new THREE.BufferAttribute(this.c, 4)); g.setAttribute('boy', new THREE.BufferAttribute(this.s, 1));
    const m = this.m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: ek ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { h: { value: 800 } }, vertexShader: 'attribute vec4 renk;attribute float boy;varying vec4 k;uniform float h;void main(){k=renk;vec4 p=modelViewMatrix*vec4(position,1.);gl_PointSize=min(boy*h/-p.z,h*.3);gl_Position=projectionMatrix*p;}', fragmentShader: `varying vec4 k;void main(){float r=length(gl_PointCoord-.5)*2.;float a=${ek ? 'pow(max(0.,1.-r),1.5)' : 'smoothstep(1.,.55,r)*(.82+.18*(1.-gl_PointCoord.y))'};if(a<.01)discard;gl_FragColor=vec4(k.rgb,k.a*a);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    this.o = new THREE.Points(g, m); this.o.frustumCulled = false; this.o.renderOrder = ek ? 6 : 5 }
  at(x, y, z, vx, vy, vz, om, b0, b1, renk, al = 1, yc = 0) { const d = this.d[this.i]; this.i = (this.i + 1) % this.n; C.set(renk); Object.assign(d, { x, y, z, vx, vy, vz, o: om, O: om, b0, b1, r: C.r, g: C.g, b: C.b, al, yc }) }
  guncelle(dt, H) { this.m.uniforms.h.value = H; const { p, c, s } = this; this.d.forEach((d, i) => { if (d.o <= 0) { s[i] = 0; return } d.o -= dt; d.vy -= d.yc * dt; d.x += d.vx * dt; d.y += d.vy * dt; d.z += d.vz * dt; const q = Math.exp(-dt * 2); d.vx *= q; d.vz *= q; const t = 1 - d.o / d.O; p[i * 3] = d.x; p[i * 3 + 1] = d.y; p[i * 3 + 2] = d.z; c[i * 4] = d.r; c[i * 4 + 1] = d.g; c[i * 4 + 2] = d.b; c[i * 4 + 3] = d.al * (1 - t * t); s[i] = ara(d.b0, d.b1, t) }); for (const k in this.g.attributes) this.g.attributes[k].needsUpdate = true }
}
class Iz { // lastik izi
  constructor(n) { this.n = n; this.i = 0; const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2); this.o = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: '#15121a', transparent: true, opacity: .3, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), n); this.o.frustumCulled = false; const M = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) this.o.setMatrixAt(i, M); this.M = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler() }
  koy(x, y, z, h, en, boy, eg = 0) { this.M.compose(V.set(x, y + .045, z), this.q.setFromEuler(this.e.set(eg, h, 0, 'YXZ')), V2.set(en, 1, boy)); this.o.setMatrixAt(this.i, this.M); this.i = (this.i + 1) % this.n; this.o.instanceMatrix.needsUpdate = true }
}

export class Cizer {
  constructor(tuval) {
    const r = this.r = new THREE.WebGLRenderer({ canvas: tuval, antialias: true, powerPreference: 'high-performance' }); r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.02; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
    this.kalite = mobil ? 1 : 2; this.tavan = mobil ? 1.75 : 2; this.oran = Math.min(devicePixelRatio || 1, this.tavan); this.s = new THREE.Scene(); this.k = new THREE.PerspectiveCamera(64, 1, .1, 1600); this.pm = new THREE.PMREMGenerator(r); this.ort = {}; this.yavas = 0; this.kar = 16; this.boy(); addEventListener('resize', () => this.boy()); window.visualViewport?.addEventListener('resize', () => this.boy());
  }
  boy() { const w = innerWidth, h = innerHeight; this.r.setPixelRatio(this.oran); this.r.setSize(w, h, false); this.k.aspect = w / h; this.k.updateProjectionMatrix(); this.H = h * this.oran }
  ortam(a, b, c, ad) { if (!this.ort[ad]) { const s = new THREE.Scene(), g = new THREE.SphereGeometry(10, 24, 16), P = g.attributes.position, r = [], A = new THREE.Color(a), B = new THREE.Color(b), D = new THREE.Color(c); for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 10; C.copy(y > 0 ? B : D); if (y > 0) C.lerp(A, yum(0, .6, y)); if (y > .8) C.multiplyScalar(2.4); r.push(C.r, C.g, C.b) } g.setAttribute('color', new THREE.Float32BufferAttribute(r, 3)); s.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }))); this.ort[ad] = this.pm.fromScene(s, .04).texture } return this.ort[ad] }
  /** kare suresine gore kaliteyi dusur */
  olc(ms) { if (ms > 200) return; this.kar = this.kar * .97 + ms * .03; this.yavas = this.kar > 23 ? this.yavas + ms : 0; if (this.yavas > 2500) { this.yavas = 0; this.kar = 16; if (this.oran > 1.01) { this.oran = Math.max(1, this.oran - .35); this.boy() } else if (this.kalite > 0) { this.kalite = 0; this.r.shadowMap.enabled = false; this.s.traverse(o => { if (o.material) o.material.needsUpdate = true }) } else if (this.oran > .7) { this.oran -= .15; this.boy() } } }
  // ---- garaj
  garaj() { this.bosalt(); const s = this.s; s.background = null; s.fog = null; this.r.setClearColor('#000000', 0); s.environment = this.ortam('#bfe6ff', '#ffffff', '#d9a06a', 'garaj'); const l = new THREE.DirectionalLight('#fff3dd', 3); l.position.set(4, 8, 6); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); const c = l.shadow.camera; c.left = c.bottom = -3; c.right = c.top = 3; l.shadow.bias = -.0008; l.shadow.normalBias = .03; const ic = new THREE.Group(); ic.add(l, new THREE.HemisphereLight('#dff1ff', '#b5713a', 1.3)); this.tabla = new THREE.Group(); const z = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.4, .3, 48).translate(0, -.15, 0), new THREE.MeshStandardMaterial({ color: '#23243a', roughness: .5 })), h = new THREE.Mesh(new THREE.TorusGeometry(2.27, .07, 10, 64).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#ffc91f', roughness: .35 })); z.receiveShadow = true; ic.add(this.tabla); this.tabla.add(z, h); s.add(ic); this.mod = 'garaj'; this.gz = ic; this.don = .7 }
  garajArac(tip, sur, renk) { this.ga?.cop(); this.ga = new AracGor(tip, sur, renk); this.tabla.add(this.ga.kok); this.ga.ezV = 2.4 }
  garajCiz(dt, kutu) { const k = this.k, g = this.ga; this.don += (this.surukle || 0) + dt * (this.tut ? 0 : .35); this.surukle = 0; this.tabla.rotation.y = this.don; if (g) { g.ezV += (-g.ezik * 190 - g.ezV * 13) * dt; g.ezik += g.ezV * dt; g.egim.scale.set(1 - g.ezik * .3, 1 + g.ezik, 1 - g.ezik * .3); g.kafa.rotation.y = Math.sin(performance.now() / 900) * .25; for (const w of g.tek) w.d.position.y = w.y } const a = kutu.width / kutu.height; k.fov = 30; k.position.set(0, 2.5, a < 1.3 ? 8 * 1.3 / Math.max(.55, a) : 8); k.lookAt(0, .58, 0); k.aspect = a; k.updateProjectionMatrix(); const H = innerHeight, r = this.r; r.setScissorTest(true); r.setViewport(kutu.left, H - kutu.bottom, kutu.width, kutu.height); r.setScissor(kutu.left, H - kutu.bottom, kutu.width, kutu.height); r.render(this.s, k); r.setScissorTest(false); r.setViewport(0, 0, innerWidth, H) }
  temizle() { this.r.setClearColor('#000', 0); this.r.clear() }
  ikonlar(suruculer) { // esya resimleri: modellerden bir kez cizilir
    const r = {}, s = new THREE.Scene(), k = new THREE.PerspectiveCamera(28, 1, .1, 50), W = 192, t = new THREE.WebGLRenderTarget(W, W, { samples: 4, colorSpace: THREE.SRGBColorSpace }); s.add(new THREE.HemisphereLight('#fff', '#c99', .9)); const l = new THREE.DirectionalLight('#fff', 2); l.position.set(2, 4, 3); s.add(l); s.environment = this.ortam('#bfe6ff', '#ffffff', '#d9a06a', 'garaj');
    const b = new Uint8Array(W * W * 4), c = document.createElement('canvas'); c.width = c.height = W; const x = c.getContext('2d'), tm = this.r.toneMapping;
    for (const ad of ['cay', 'karpuz', 'terlik', 'nazar', 'yogurt', 'davul', 'hali', 'cay3', ...suruculer.map(q => 's_' + q)]) { const su = ad.startsWith('s_'), G = new THREE.Group(), tek = ad === 'cay3' ? [[-.38, 0, -.2], [.38, 0, -.2], [0, 0, .32]] : [[0, 0, 0]]; for (const q of tek) { const m = ag([[su ? 'kafa_' + ad.slice(2) : 'e_' + (ad === 'cay3' ? 'cay' : ad)]]); m.position.set(...q); G.add(m) } if (ad === 'hali') G.scale.setScalar(.36); if (ad === 'terlik') { G.rotation.set(.35, .7, 0); G.position.y = .25 } if (ad === 'davul') G.rotation.y = .9; if (ad === 'karpuz') G.position.y = .1; if (ad === 'hali') { G.rotation.y = .6; G.position.y = .3 } s.add(G); if (su) { k.position.set(.85, .62, 1.75); k.lookAt(0, ad === 's_boncuk' ? .47 : ad === 's_laklak' ? .36 : .38, 0) } else { k.position.set(0, ad === 'hali' ? 2.3 : 1.25, 2.55); k.lookAt(0, .47, 0) } this.r.setRenderTarget(t); this.r.setClearColor('#000', 0); this.r.clear(); this.r.render(s, k); this.r.readRenderTargetPixels(t, 0, 0, W, W, b); this.r.setRenderTarget(null); const im = x.createImageData(W, W); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const a = (j * W + i) * 4, e = ((W - 1 - j) * W + i) * 4, al = b[a + 3] / 255, f = v => { v = al ? Math.min(1, v / 255 / al) : 0; return 255 * v }; im.data[e] = f(b[a]); im.data[e + 1] = f(b[a + 1]); im.data[e + 2] = f(b[a + 2]); im.data[e + 3] = b[a + 3] } x.putImageData(im, 0, 0); r[ad] = c.toDataURL(); s.remove(G) } t.dispose(); return r;
  }
  bosalt() { this.mod = null; this.ga?.cop(); this.ga = null; this.gz?.removeFromParent(); this.gz = null; this.d?.cop(); this.d = null; for (const g of this.ar || []) g.cop(); this.ar = null; this.s.clear() }
  // ---- yaris
  yaris(y) {
    this.bosalt(); this.mod = 'yaris'; this.y = y; const s = this.s, P = y.P, d = this.d = new Dunya(P, this.kalite); s.add(d.kok); s.fog = d.sis; const T = d.T; s.environment = this.ortam(T.gok[0], T.gok[2], T.kenar[0], P.T.anahtar); s.environmentIntensity = T.gece ? .9 : 1;
    this.ar = y.k.map(q => { const g = new AracGor(q.arac, q.surucu, q.renk); s.add(g.kok); g.kalkan = new THREE.Mesh(kalkanG, kalkanM); g.kalkan.visible = false; g.egim.add(g.kalkan); g.hali = ag([['e_hali']]); g.hali.visible = false; g.kok.add(g.hali); return g });
    this.toz = new Toz(mobil ? 420 : 800, false); this.kiv = new Toz(mobil ? 320 : 600, true); this.iz = new Iz(mobil ? 260 : 600); s.add(this.toz.o, this.kiv.o, this.iz.o);
    const n = P.kutu.length; this.lok = new THREE.InstancedMesh(new RoundedBoxGeometry(1.35, 1.35, 1.35, 3, .2), new THREE.MeshStandardMaterial({ color: '#ff5f9a', emissive: '#c21f63', emissiveIntensity: .35, transparent: true, opacity: .62, roughness: .12, depthWrite: false }), n); this.yil = new THREE.InstancedMesh(yildiz(), new THREE.MeshStandardMaterial({ color: '#ffd23e', emissive: '#ff9d00', emissiveIntensity: .6, roughness: .3 }), n); this.lok.frustumCulled = this.yil.frustumCulled = false; this.lok.renderOrder = 3; s.add(this.yil, this.lok); this.ky = P.kutu.map(k => P.nokta(k.s, k.d));
    this.tz = new Map(); this.tr = new Map(); this.halkalar = []; this.sars = 0; this.kam = null; this.zm = 0; this.kafaB = null; this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.E = new THREE.Euler();
    if (T.gece) { const f = this.far = new THREE.SpotLight('#ffe9bd', 130, 46, .5, .7, 1.4); s.add(f, f.target) } else this.far = null;
    this.r.compile(s, this.k);
  }
  olay(o, q, m) {
    const y = this.y, g = q && this.ar[q.i], a = q?.a;
    if (o === 'tuzak') { const t = y.tuzak.get(m), n = y.P.nokta(t.s, t.d), g = ag([['e_karpuz']]); g.position.set(n.x, n.y, n.z); g.rotation.y = m * 1.7; g.scale.setScalar(1.25); g.dog = 0; this.s.add(g); this.tz.set(m, g) }
    else if (o === 'tuzaksil') { const g = this.tz.get(m); if (g) { for (let i = 0; i < 12; i++) this.toz.at(g.position.x, g.position.y + .4, g.position.z, (Math.random() - .5) * 7, 3 + Math.random() * 4, (Math.random() - .5) * 7, .7, .28, .12, i % 3 ? '#ff4a55' : '#1f8a3d', 1, 14); g.removeFromParent(); this.tz.delete(m) } }
    else if (o === 'terlik') { const g = ag([['e_terlik']]); g.scale.setScalar(1.5); this.s.add(g); this.tr.set(m, g) }
    else if (o === 'terliksil') { const g = this.tr.get(m); if (g) { g.removeFromParent(); this.tr.delete(m) } }
    else if (o === 'kutu') { const p = this.ky[m]; for (let i = 0; i < 16; i++) this.toz.at(p.x, p.y + 1.1, p.z, (Math.random() - .5) * 9, Math.random() * 6, (Math.random() - .5) * 9, .6, .42, .1, i % 2 ? '#ff8fb8' : '#ffe3ee', 1, 9) }
    else if (o === 'davul') { const h = new THREE.Mesh(halkaG, new THREE.MeshBasicMaterial({ color: '#ffd23e', transparent: true, side: THREE.DoubleSide, depthWrite: false })); h.position.set(m.x, (a?.y || 0) + .6, m.z); h.o = 0; this.s.add(h); this.halkalar.push(h); if (q === y.ben || Math.hypot(this.k.position.x - m.x, this.k.position.z - m.z) < 30) this.sars = .6 }
    else if (o === 'vurul') { if (q === y.ben) this.sars = .7; this.yildizSac(a) } else if (o === 'duvar' || o === 'tos') { if (q === y.ben) this.sars = Math.max(this.sars, .25); for (let i = 0; i < 6; i++) this.kiv.at(a.x, a.y + .6, a.z, (Math.random() - .5) * 9, 2 + Math.random() * 4, (Math.random() - .5) * 9, .35, .4, .1, '#ffcf6b', 1, 12) }
    else if (o === 'in' && g) { g.ezV = -4.2; this.pof(a, 9) } else if (o === 'zip' && g) g.ezV = 2; else if (o === 'numara' && g) g.num = .5; else if ((o === 'cay' || o === 'driftturbo' || o === 'kalkis') && g) { g.ezV = 1.5; this.pof(a, 6) }
    else if (o === 'bitir' || (o === 'bitti' && q !== y.ben)) { for (let i = 0; i < (q === y.ben ? 90 : 24); i++) this.toz.at(a.x + (Math.random() - .5) * 12, a.y + 5 + Math.random() * 4, a.z + (Math.random() - .5) * 12, (Math.random() - .5) * 5, Math.random() * 2, (Math.random() - .5) * 5, 2 + Math.random(), .3, .22, ['#e02a3a', '#ffc91f', '#12a6a6', '#7b3fc4', '#3fa535'][i % 5], 1, 3) }
  }
  yildizSac(a) { for (let i = 0; i < 14; i++) this.kiv.at(a.x, a.y + 1.4, a.z, (Math.random() - .5) * 9, 2 + Math.random() * 6, (Math.random() - .5) * 9, .7, .8, .15, '#ffe27a', 1, 12) }
  pof(a, n) { for (let i = 0; i < n; i++) this.toz.at(a.x + (Math.random() - .5), a.y + .2, a.z + (Math.random() - .5), (Math.random() - .5) * 6, 1 + Math.random() * 1.5, (Math.random() - .5) * 6, .6, .6, 1.7, this.d.T.toz, .7) }
  ciz(dt, t, geri) {
    const y = this.y, P = y.P, toz = this.d.T.toz, ben = y.ben, kos = y.t >= 0;
    for (const q of y.k) {
      const a = q.a, g = this.ar[q.i], f = y.bayrak(q), K = g.kok, v = a.v, turbo = f & F.TURBO, hali = f & F.HALI, sv = (f & F.SV1 ? 1 : 0) + (f & F.SV2 ? 2 : 0), dr = f & 1 ? 1 : f & 2 ? -1 : 0, uz = Math.hypot(this.k.position.x - a.x, this.k.position.z - a.z);
      K.position.set(a.x, a.y, a.z); g.takla = f & F.TAKLA ? g.takla + dt * 13 : 0; K.rotation.y = a.h + g.takla;
      // egim: yol egimi ve donus yatmasi
      const h1 = P.zemin(a.s + 1.1, a.d), h0 = P.zemin(a.s - 1.1, a.d), yy = aci(a.h - P.yon(a.s)), eg = a.yerde ? Math.atan2(h1 - h0, 2.2) * Math.cos(yy) : kis(a.vy * .03, -.3, .35); g.egP = ara(g.egP, -eg - (turbo ? .05 : 0), 1 - Math.exp(-dt * 12)); g.egR = ara(g.egR, a.don * .05 * kis(v / 20, 0, 1) + dr * .07, 1 - Math.exp(-dt * 8));
      if (g.num > 0) { g.num -= dt; K.rotation.y += (1 - g.num / .5) * Math.PI * 2 }
      g.sek += dt * (8 + v * 1.3); const tit = kos || a.gaz ? Math.sin(g.sek * 3.1) * .012 : Math.sin(t * 38 + q.i) * .008; g.egim.rotation.set(g.egP, 0, g.egR); g.govde.position.y = tit + (a.toprak || (Math.abs(a.d) > P.al(P.w, a.s) && a.yerde) ? Math.sin(g.sek * 2.3) * .05 : 0);
      g.ezV += (-g.ezik * 210 - g.ezV * 14) * dt; g.ezik = kis(g.ezik + g.ezV * dt, -.35, .35); g.egim.scale.set(1 - g.ezik * .45, 1 + g.ezik, 1 - g.ezik * .45);
      g.kafa.rotation.set(0, a.don * .5 - a.kay * .5, -a.don * .12); g.kafa.position.y = g.kafaY + Math.sin(g.sek * 1.7) * .008; if (ben && q !== ben && q.sira === ben.sira - 1 && false) g.kafa.rotation.y += Math.PI;
      if (q === ben && geri) g.kafa.rotation.y += 2.4;
      for (const w of g.tek) { w.t.rotation.x += v / w.r * dt; w.d.rotation.y = w.on ? a.don * .42 - a.kay * .3 : 0; w.d.visible = true }
      for (const [i, m] of g.alev.entries()) { m.visible = !!turbo; if (turbo) m.scale.set(1, 1, .8 + Math.random() * .7 + Math.sin(t * 50 + i) * .2) }
      g.kalkan.visible = !!(f & F.NAZAR); if (g.kalkan.visible) { g.kalkan.rotation.y = t * 1.5; g.kalkan.scale.setScalar(1 + Math.sin(t * 5) * .03) } g.hali.visible = !!hali; if (hali) { g.hali.position.y = -.72 + Math.sin(t * 9) * .06; g.hali.rotation.x = Math.sin(t * 7) * .06 }
      // parcaciklar
      if (uz < 70 && dt > 0) {
        const s = Math.sin(a.h), c = Math.cos(a.h), ark = (yan, i) => [a.x - s * .95 + c * yan, a.y + .12, a.z - c * .95 - s * yan, i];
        if (a.yerde && Math.abs(v) > 6 && !hali) {
          const di = Math.abs(a.d) > P.al(P.w, a.s) + .2;
          if (dr || di) for (const yn of [.7, -.7]) { const [x, yy, z] = ark(yn); if (Math.random() < dt * (di ? 38 : 46)) this.toz.at(x, yy, z, (Math.random() - .5) * 2.4 - s * 2 + c * yn * 2.5, .9 + Math.random() * 1.6, (Math.random() - .5) * 2.4 - c * 2 - s * yn * 2.5, .75, .5, 2.1, di ? this.d.T.kenar[0] : toz, di ? .75 : .62); if (dr) { if (sv && Math.random() < dt * 95) this.kiv.at(x, yy, z, (Math.random() - .5) * 5 - s * 5 + c * yn * 4, 1.5 + Math.random() * 3.6, (Math.random() - .5) * 5 - c * 5 - s * yn * 4, .32, .34 + sv * .14, .06, SVR[sv], 1, 14); if (!di) { g.izT = (g.izT || 0) + Math.abs(v) * dt; if (g.izT > .55 && yn < 0) { for (const e of [.72, -.72]) { const r = ark(e); this.iz.koy(r[0], r[1] - .12, r[2], a.mh, .26, g.izT + .12, -Math.atan2(h1 - h0, 2.2)) } g.izT = 0 } } } }
          else if (v > 12 && Math.random() < dt * 9) { const [x, yy, z] = ark((Math.random() - .5) * 1.4); this.toz.at(x, yy, z, 0, .7, 0, .55, .3, 1, toz, .32) }
        }
        if (turbo) for (const e of g.egz) if (Math.random() < dt * 60) { V.copy(e); V.y += .05; g.govde.localToWorld(V); this.kiv.at(V.x, V.y, V.z, -s * 5 + (Math.random() - .5) * 2, Math.random(), -c * 5 + (Math.random() - .5) * 2, .28, .75, .1, Math.random() < .5 ? '#ff9a2e' : '#ffd86b', .9) }
        if (hali && Math.random() < dt * 50) this.kiv.at(a.x + (Math.random() - .5) * 2, a.y - .4, a.z + (Math.random() - .5) * 2, 0, .5, 0, .7, .5, .05, ['#ffd23e', '#ff6fa5', '#4fd6ff'][Math.random() * 3 | 0]);
        if (!kos && Math.random() < dt * 9) { V.copy(g.egz[0]); g.govde.localToWorld(V); this.toz.at(V.x, V.y, V.z, -s * 1.5, .6, -c * 1.5, .6, .2, .7, '#d9dbe2', .5) }
      }
    }
    // kutular
    const m = this.M, e = this.E; this.ky.forEach((p, i) => { const g = y.t - y.kutu[i], o = y.kutu[i] < -50 ? 1 : g < 4 ? 0 : kis((g - 4) * 4, 0, 1), b = p.y + 1.15 + Math.sin(t * 2.2 + i) * .13; m.compose(V.set(p.x, b, p.z), this.Q.setFromEuler(e.set(.35, t * 1.1 + i, .25)), V2.setScalar(o || .0001)); this.lok.setMatrixAt(i, m); m.compose(V, this.Q.setFromEuler(e.set(0, t * 2.4 + i, 0)), V2); this.yil.setMatrixAt(i, m) }); this.lok.instanceMatrix.needsUpdate = this.yil.instanceMatrix.needsUpdate = true;
    for (const g of this.tz.values()) { g.dog = Math.min(1, g.dog + dt * 5); g.scale.setScalar(1.25 * g.dog); g.rotation.z = Math.sin(t * 3 + g.position.x) * .1 }
    for (const [id, g] of this.tr) { const k = y.terlik.get(id); if (!k) continue; const n = P.nokta(k.s, k.d); g.position.set(n.x, n.y + 1 + Math.sin(t * 9) * .15, n.z); g.rotation.set(t * 15, P.yon(k.s), 0, 'YXZ'); if (Math.random() < dt * 40) this.kiv.at(n.x, n.y + 1, n.z, 0, .3, 0, .35, .7, .05, '#7fb4ff', .8) }
    this.halkalar = this.halkalar.filter(h => { h.o += dt * 2.1; h.scale.setScalar(1 + h.o * 15); h.material.opacity = 1 - h.o; if (h.o < 1) return true; h.removeFromParent(); h.material.dispose(); return false });
    this.toz.guncelle(dt, this.H); this.kiv.guncelle(dt, this.H); this.kamera(dt, t, geri); this.d.guncelle(t, this.hdf); this.d.gokO.position.copy(this.k.position);
    if (this.far && ben) { const a = ben.a; this.far.position.set(a.x + Math.sin(a.h) * .6, a.y + 1.6, a.z + Math.cos(a.h) * .6); this.far.target.position.set(a.x + Math.sin(a.h) * 14, a.y - .5, a.z + Math.cos(a.h) * 14) }
    this.r.render(this.s, this.k);
  }
  kamera(dt, t, geri) {
    const y = this.y, q = y.ben && !this.izle ? y.ben : y.liste?.[0] || y.k[0], a = q.a, k = this.k, P = y.P, dik = k.aspect < 1; let K = this.kam ||= { h: a.mh, y: a.y, u: 6.2, don: 0 };
    K.h += aci(a.mh + a.kay * .35 - K.h) * (1 - Math.exp(-dt * (a.takla > 0 ? 1.5 : 7))); K.y = ara(K.y, a.y, 1 - Math.exp(-dt * (a.yerde ? 13 : 7))); const hz = kis(a.v / HIZ, 0, 1.5), tb = y.bayrak(q) & (F.TURBO | F.HALI) ? 1 : 0; this.zm = ara(this.zm, tb, 1 - Math.exp(-dt * 5));
    let h = K.h, u = (dik ? 7.4 : 5.9) + hz * .5 + this.zm * .7, yk = (dik ? 3.7 : 2.75) + hz * .1, bak = 3.2;
    if (y.t < -3.2 && y.T0 !== null) { const e = yum(-5.2, -3.2, y.t); h += (1 - e) * 2.7; u += (1 - e) * 5; yk += (1 - e) * 2.5 } else if (y.T0 === null) { h += t * .15; u += 6; yk += 3 } if (q.bitti) { K.don += dt * .45; h += K.don; u += 1.2; bak = 0 } else K.don = 0; if (geri) { h += Math.PI; bak = 3 }
    this.sars = Math.max(0, this.sars - dt * 1.7); const s = this.sars * this.sars * .5;
    k.position.set(a.x - Math.sin(h) * u + (Math.random() - .5) * s, Math.max(K.y + yk, P.al(P.y, a.s) + 1.2) + (Math.random() - .5) * s, a.z - Math.cos(h) * u + (Math.random() - .5) * s); (this.hdf ||= new THREE.Vector3()).set(a.x, a.y, a.z); k.lookAt(a.x + Math.sin(h) * bak, K.y + 1.15, a.z + Math.cos(h) * bak); k.rotateZ(-a.don * .012 * hz);
    const f = (dik ? 70 : 62) + hz * 5 + this.zm * 13; if (Math.abs(k.fov - f) > .01 || k.aspect !== innerWidth / innerHeight) { k.fov = f; k.aspect = innerWidth / innerHeight; k.updateProjectionMatrix() }
    if (q === y.ben && this.zm > .4 && Math.random() < .8) { const r = 3 + Math.random() * 3, A = Math.random() * 6.28; V.set(Math.cos(A) * r * 1.5, Math.sin(A) * r, -14).applyMatrix4(k.matrixWorld); this.kiv.at(V.x, V.y, V.z, -Math.sin(a.mh) * 26, 0, -Math.cos(a.mh) * 26, .3, .05, .22, '#dff3ff', .55) }
  }
}
const kalkanG = new THREE.SphereGeometry(1.85, 26, 18).translate(0, .8, 0), halkaG = new THREE.RingGeometry(.82, 1, 48).rotateX(-Math.PI / 2);
const kalkanM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec3 n,v,p;void main(){p=normal;n=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);v=normalize(-q.xyz);gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec3 n,v,p;void main(){float f=pow(1.-abs(dot(n,v)),2.);float s=smoothstep(.35,.5,sin(p.y*14.));gl_FragColor=vec4(mix(vec3(.05,.2,.85),vec3(.5,.85,1.),f),.16+f*.75+s*.05);}' });
function yildiz() { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, r = i % 2 ? .2 : .44; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r) } s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: .12, bevelEnabled: true, bevelSize: .04, bevelThickness: .04, bevelSegments: 2 }).translate(0, 0, -.06) }
