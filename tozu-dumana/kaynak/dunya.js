// Pistin 3D dunyasi: yol, zemin, deniz, duvar, dekor
import * as THREE from 'three';
import { kis, ara, yum, zar, aci } from './pist.js';
import { TEMA } from './tema.js';
import { geometri, ag, MAT } from './model.js';
const C = s => new THREE.Color(s);
const tuval = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t };
function yolDoku(tip) {
  return tuval(512, 512, (x, W, H) => {
    const r = zar(5), z = { asfalt: '#63615f', toprak: '#b98a62', parke: '#6d6480' }[tip]; x.fillStyle = z; x.fillRect(0, 0, W, H);
    if (tip === 'parke') { for (let j = 0; j < 16; j++) for (let i = 0; i < 17; i++) { const s = r(); x.fillStyle = `hsl(${262 + s * 26} ${13 + s * 10}% ${40 + r() * 13}%)`; x.beginPath(); x.roundRect(i * 32 - (j % 2) * 16 + 1.5, j * 32 + 1.5, 29, 29, 6); x.fill() } }
    else { for (let i = 0; i < 14000; i++) { const a = r(); x.fillStyle = a < .5 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.08)'; x.fillRect(r() * W, r() * H, 1 + r() * 1.6, 1 + r() * 1.6) } if (tip === 'toprak') for (const q of [.27, .36, .64, .73]) { const g = x.createLinearGradient(W * q - 16, 0, W * q + 16, 0); g.addColorStop(0, '#0000'); g.addColorStop(.5, 'rgba(90,50,25,.22)'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(W * q - 16, 0, 32, H) } }
    const cz = tip === 'toprak' ? '#fff0d4' : tip === 'parke' ? '#ffd879' : '#ffffff'; x.fillStyle = cz; x.globalAlpha = .9; x.fillRect(12, 0, 9, H); x.fillRect(W - 21, 0, 9, H); x.globalAlpha = .75; x.fillRect(W / 2 - 4, 0, 8, H * .5); x.globalAlpha = 1;
  });
}
const okDoku = (a, b) => tuval(128, 128, (x, W, H) => { x.fillStyle = a; x.fillRect(0, 0, W, H); x.strokeStyle = b; x.lineWidth = 24; x.lineJoin = 'miter'; for (const y of [-64, 0, 64, 128]) { x.beginPath(); x.moveTo(8, y + 62); x.lineTo(64, y + 14); x.lineTo(120, y + 62); x.stroke() } });

export class Dunya {
  constructor(P, kalite) {
    this.P = P; const T = this.T = TEMA[P.T.anahtar], G = this.kok = new THREE.Group(); this.anim = []; this.r = zar(P.T.ad.length * 91 + 7); this.kalite = kalite; this.parlar = [];
    this.gok(); this.yol(); this.zeminKur(); if (T.deniz) this.deniz(); this.duvar(); this.seritler(); this.dekorKur(); this.uzak(); if (T.bulut) this.bulutlar(T.bulut); if (this.parlar.length) this.parilti();
  }
  ekle(g, m, golge = false, alir = true) { const o = new THREE.Mesh(g, m); o.castShadow = golge; o.receiveShadow = alir; this.kok.add(o); return o }
  gok() {
    const T = this.T, g = new THREE.SphereGeometry(900, 32, 20), y = T.gunes[2], d = new THREE.Vector3(...y).normalize();
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { a: { value: C(T.gok[0]) }, b: { value: C(T.gok[1]) }, c: { value: C(T.gok[2]) }, d: { value: d }, gc: { value: C(T.gunes[0]) }, gece: { value: T.gece ? 1 : 0 } }, vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 v;uniform vec3 a,b,c,d,gc;uniform float gece;float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
      void main(){vec3 n=normalize(v);float y=max(n.y,0.);vec3 k=mix(c,b,smoothstep(0.,.22,y));k=mix(k,a,smoothstep(.15,.75,y));float s=max(dot(n,d),0.);k+=gc*(gece>.5?smoothstep(.9988,.9991,s)*1.4+pow(s,90.)*.25:smoothstep(.9985,.9992,s)*1.5+pow(s,24.)*.28);
      if(gece>.5){vec3 q=floor(n*150.);float e=h(q);vec3 f=fract(n*150.)-.5;k+=step(.9935,e)*smoothstep(.32,.0,length(f))*smoothstep(.04,.3,y)*(.5+e*40.-39.3);}gl_FragColor=vec4(k,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}` });
    const o = new THREE.Mesh(g, m); o.renderOrder = -10; o.frustumCulled = false; this.gokO = o; this.kok.add(o);
    this.sis = new THREE.Fog(T.sis[0], T.sis[1], T.sis[2]); this.yarim = new THREE.HemisphereLight(T.ufuk[0], T.ufuk[1], T.ufuk[2]); this.kok.add(this.yarim);
    const l = this.gunes = new THREE.DirectionalLight(T.gunes[0], T.gunes[1]); this.gy = d; l.castShadow = true; const q = this.kalite > 1 ? 2048 : 1024; l.shadow.mapSize.set(q, q); const c = l.shadow.camera; c.left = c.bottom = -46; c.right = c.top = 46; c.near = 1; c.far = 190; l.shadow.bias = -.0006; l.shadow.normalBias = .05; l.shadow.intensity = T.gece ? .6 : .82; this.kok.add(l, l.target);
  }
  /** yol boyunca serit: f(i) -> [yanal0, yanal1, y0, y1] */
  serit(a0, a1, ya = 0, yb = 0, renk, uvz, kos) {
    const P = this.P, n = P.n, v = [], u = [], c = [], ix = []; const g0 = typeof a0 === 'function' ? a0 : () => a0, g1 = typeof a1 === 'function' ? a1 : () => a1;
    for (let i = 0; i <= n; i++) { const j = i % n, A = g0(j), B = g1(j); for (const [d, y] of [[A, ya], [B, yb]]) { v.push(P.x[j] + P.tz[j] * d, P.y[j] + y, P.z[j] - P.tx[j] * d) } const V = i * P.ds / (uvz || 12); u.push(0, V, 1, V); if (renk) { const q = renk(j); c.push(q.r, q.g, q.b, q.r, q.g, q.b) } if (i < n && (!kos || kos(j))) { const b = i * 2; ix.push(b, b + 2, b + 1, b + 1, b + 2, b + 3) } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); if (renk) g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
  }
  yol() {
    const P = this.P, T = this.T, k0 = C(T.kenar[0]), k1 = C(T.kenar[1]), L = i => P.w[i] + P.om[i] + .7;
    // + sol: ucgen yonu icin sagdan sola
    this.ekle(this.serit(i => -P.w[i], i => P.w[i], .02, .02, null, 13), new THREE.MeshStandardMaterial({ map: yolDoku(T.doku), roughness: 1, envMapIntensity: .12 }));
    const km = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .3, side: THREE.DoubleSide }), r = i => (i >> 2) & 1 ? k0 : k1;
    this.ekle(this.serit(i => P.w[i] - .05, L, .0, -.04, r), km); this.ekle(this.serit(i => -L(i), i => -P.w[i] + .05, -.04, 0, r), km);
    const a = C(T.kerb[0]), b = C(T.kerb[1]), vir = new Uint8Array(P.n); for (let i = 0; i < P.n; i++) if (Math.abs(P.k[i]) > .017) for (let q = -4; q <= 4; q++) vir[(i + q + P.n) % P.n] = 1;
    const kc = i => (i & 1) ? a : b, kk = i => vir[i]; for (const s of [1, -1]) { const A = i => s > 0 ? P.w[i] - .15 : -P.w[i] - .75, B = i => s > 0 ? P.w[i] + .75 : -P.w[i] + .15; const g = this.serit(A, B, s > 0 ? .1 : .05, s > 0 ? .05 : .1, kc, 0, kk).toNonIndexed(); const c = g.attributes.color; for (let i = 0; i < c.count; i += 6) for (let q = 1; q < 6; q++) c.setXYZ(i + q, c.getX(i), c.getY(i), c.getZ(i)); this.ekle(g, km) }
    if (T.gece !== undefined || P.T.kopru) { const kp = i => P.kopru[i]; if (P.T.kopru) { const t = new THREE.MeshStandardMaterial({ color: '#b98259', roughness: 1, side: THREE.DoubleSide }); for (const s of [1, -1]) this.ekle(this.serit(i => s * L(i), i => s * (L(i) - .01), .1, -1.5, null, 0, kp), t, true); this.ekle(this.serit(i => L(i), i => -L(i), -1.5, -1.5, null, 0, kp), t, true) } }
    // baslangic damasi
    const d = tuval(256, 64, (x, W, H) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) & 1 ? '#15161c' : '#fff'; x.fillRect(i * 16, j * 16, 16, 16) } }); this.ekle(this.parca(0, 3.2, -P.w[0], P.w[0], .05), new THREE.MeshStandardMaterial({ map: d, roughness: .9 }));
  }
  /** s'den baslayan, zemine oturan kucuk yuzey (v: ileri) */
  parca(s, uz, d0, d1, y, n = Math.max(2, Math.ceil(uz / 1.5)), m = 4) { const P = this.P, v = [], u = [], ix = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= m; i++) { const q = P.nokta(s + uz * j / n, ara(d0, d1, i / m)); v.push(q.x, q.y + y, q.z); u.push(1 - i / m, j / n) } for (let j = 0; j < n; j++) for (let i = 0; i < m; i++) { const a = j * (m + 1) + i, b = a + m + 1; ix.push(a, b, a + 1, a + 1, b, b + 1) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); g.computeVertexNormals(); return g }
  enYakin(x, z) { const P = this.P; let e = 1e9, w = 0, t = 0, lim = 0; for (let i = 0; i < P.n; i += 2) { if (P.kopru[i]) continue; const d2 = (P.x[i] - x) ** 2 + (P.z[i] - z) ** 2, q = 1 / (d2 + 2) ** 3; w += q; t += q * P.y[i]; if (d2 < e) { e = d2; lim = P.w[i] + P.om[i] } } return [Math.sqrt(e), t / w, lim] }
  yuk(x, z) { const [d, y, l] = this.enYakin(x, z); return ara(y - .5, this.T.taban(x, z), yum(l + 1.5, l + 26, d)) }
  bosMu(x, z, r) { const P = this.P; for (let i = 0; i < P.n; i++) if ((P.x[i] - x) ** 2 + (P.z[i] - z) ** 2 < (P.w[i] + P.om[i] + r + .8) ** 2) return false; for (const q of this.dolu) if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < (q[2] + r) ** 2) return false; return true }
  zeminKur() {
    const P = this.P, T = this.T; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < P.n; i++) { x0 = Math.min(x0, P.x[i]); x1 = Math.max(x1, P.x[i]); z0 = Math.min(z0, P.z[i]); z1 = Math.max(z1, P.z[i]) } const m = 130; x0 -= m; x1 += m; z0 -= m; z1 += m; this.sin = [x0, x1, z0, z1];
    const a = Math.round((x1 - x0) / 4), b = Math.round((z1 - z0) / 4), v = [], c = [], ix = [], k = C(0), r = zar(3);
    for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const x = ara(x0, x1, i / a), z = ara(z0, z1, j / b), h = this.yuk(x, z); v.push(x, h, z); const g = Math.sin(x * .09) * Math.cos(z * .11) + (r() - .5) * .5; k.set(T.renk(h, x, z, g)).multiplyScalar(.93 + r() * .12); c.push(k.r, k.g, k.b) }
    for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const q = j * (a + 1) + i; ix.push(q, q + a + 1, q + 1, q + 1, q + a + 1, q + a + 2) }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); this.ekle(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .25 }));
  }
  deniz() {
    const n = 90, W = 1500, g = new THREE.PlaneGeometry(W, W, n, n).rotateX(-Math.PI / 2), P = g.attributes.position, d = [], r = s => Math.sign(s) * (Math.abs(s) / (W / 2)) ** 2.1 * (W / 2);
    for (let i = 0; i < P.count; i++) { const x = r(P.getX(i)) + 20, z = r(P.getZ(i)) + 90; P.setX(i, x); P.setZ(i, z); d.push(Math.abs(x) < 330 && z < 330 && z > -260 ? -this.yuk(x, z) : 6) } g.setAttribute('der', new THREE.Float32BufferAttribute(d, 1));
    const m = new THREE.ShaderMaterial({ fog: true, transparent: true, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { t: { value: 0 }, a: { value: C('#0d74b8') }, b: { value: C('#35cfd6') }, g: { value: this.gy } }]),
      vertexShader: '#include <fog_pars_vertex>\nattribute float der;varying float d;varying vec3 w;uniform float t;void main(){d=der;vec3 p=position;p.y+=sin(p.x*.11+t*1.1)*.13+cos(p.z*.13+t*.9)*.13;w=p;vec4 mvPosition=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
      fragmentShader: `#include <fog_pars_fragment>\nvarying float d;varying vec3 w;uniform float t;uniform vec3 a,b,g;void main(){vec3 k=mix(b,a,smoothstep(.3,4.,d));vec2 p=w.xz;float q=sin(p.x*.55+sin(p.y*.4+t)*1.3+t*.8)*sin(p.y*.62+sin(p.x*.33-t*.7)*1.4);k+=smoothstep(.72,.95,q)*.22;float e=d-.45-.28*sin(t*.9+p.x*.12)-.12*sin(p.x*.7+p.y*.5);k=mix(k,vec3(1.),1.-smoothstep(.0,.3,abs(e-.1)));vec3 n=normalize(vec3(cos(p.x*.9+t)*.12,1.,sin(p.y*.8+t*1.2)*.12));vec3 v=normalize(cameraPosition-w);k+=pow(max(dot(reflect(-g,n),v),0.),90.)*.8;gl_FragColor=vec4(k,smoothstep(-.1,.5,d)*.35+.62);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}` });
    this.kok.add(new THREE.Mesh(g, m)); this.anim.push(t => m.uniforms.t.value = t);
  }
  duvar() {
    const P = this.P, a = C(this.T.duvar[0]), b = C(this.T.duvar[1]), m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, side: THREE.DoubleSide }), L = i => P.w[i] + P.om[i], R = i => (Math.floor(i / 3) & 1) ? a : b;
    for (const s of [1, -1]) { const v = [], c = [], ix = []; for (let i = 0; i < P.n; i++) { const j = (i + 1) % P.n, k = R(i), q = v.length / 3; for (const o of [i, j]) for (const [d, y] of [[0, -.4], [.0, .82], [.42, .82], [.42, -2.2]]) { const D = s * (L(o) + d); v.push(P.x[o] + P.tz[o] * D, P.y[o] + y, P.z[o] - P.tx[o] * D); const f = y > 0 ? 1 : .62; c.push(k.r * f, k.g * f, k.b * f) } for (let e = 0; e < 3; e++) ix.push(q + e, q + e + 1, q + e + 4, q + e + 1, q + e + 5, q + e + 4) }
      let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.setIndex(ix); g = g.toNonIndexed(); g.computeVertexNormals(); this.ekle(g, m, true) }
  }
  seritler() {
    const P = this.P; if (P.turbo.length) { const t = okDoku('#0a7ff0', '#8ff7ff'), m = new THREE.MeshBasicMaterial({ map: t, toneMapped: false }); t.repeat.set(1, 1.5); for (const q of P.turbo) this.ekle(this.parca(q.s, q.uz, q.d - q.g, q.d + q.g, .07), m, false, false); this.anim.push(z => t.offset.y = -(z * 1.9 % 1)) }
    if (P.rampa.length) { const t = okDoku('#ff7a1a', '#ffe08a'), m = new THREE.MeshStandardMaterial({ map: t, roughness: .6 }), y = new THREE.MeshStandardMaterial({ color: '#b5481a', roughness: .8, side: THREE.DoubleSide }); t.repeat.set(5, 2);
      for (const q of P.rampa) { const u = q.uz - .05, w = Math.min(q.g, P.al(P.w, q.s)); this.ekle(this.parca(q.s, u, q.d - w, q.d + w, .06, 12), m, true); const a = P.nokta(q.s + u, q.d - w), b = P.nokta(q.s + u, q.d + w), v = [a.x, a.y + .06, a.z, b.x, b.y + .06, b.z, a.x, a.y - q.yuk - .3, a.z, b.x, b.y - q.yuk - .3, b.z]; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setIndex([0, 1, 2, 1, 3, 2]); g.computeVertexNormals(); this.ekle(g, y, true);
        for (const s of [-1, 1]) { const V = [], I = []; for (let i = 0; i <= 8; i++) { const c = P.nokta(q.s + u * i / 8, q.d + s * w); V.push(c.x, c.y + .06, c.z, c.x, P.al(P.y, q.s + u * i / 8) - .1, c.z); if (i < 8) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) } } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); h.setIndex(I); h.computeVertexNormals(); this.ekle(h, y) } } }
  }
  dekorKur() {
    this.dolu = []; const ins = new Map(), P = this.P, W = this, r = this.r, M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
    const koy = (ad, x, y, z, a, o, renk) => { const k = ad + '|' + (renk || []).join(); if (!ins.has(k)) ins.set(k, { ad, renk, l: [] }); ins.get(k).l.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(Y, a), new THREE.Vector3(o, o, o))) };
    let aday = null;
    const D = {
      r, koy(ad, yr, renk, o = 1) { const R = yr * o; let { x, z, a } = aday; if (aday.sira) { const l = P.sinir(aday.s) + aday.pay + R * .0, n = P.nokta(aday.s, aday.yan * l); x = n.x; z = n.z; a = Math.atan2(P.nokta(aday.s).x - x, P.nokta(aday.s).z - z) } if (!W.bosMu(x, z, Math.min(R, aday.sira ? aday.pay - .6 : R))) return; if (!aday.sira || R > 3) W.dolu.push([x, z, R]); else W.dolu.push([x, z, R * .9]); const e = R * .6; let h = Math.min(W.yuk(x, z), W.yuk(x + e, z + e), W.yuk(x - e, z - e), W.yuk(x + e, z - e), W.yuk(x - e, z + e)); koy(ad, x, h, z, a, o, renk) },
      sira(a, b, ad, yan, pay, f) { for (let s = a * P.L; s < b * P.L; s += ad) { aday = { sira: true, s, yan, pay }; f() } },
      sac(n, f, kos) { const [x0, x1, z0, z1] = W.sin; for (let i = 0; i < n; i++) { const x = ara(x0 + 20, x1 - 20, r()), z = ara(z0 + 20, z1 - 20, r()); if (kos && !kos(W.yuk(x, z))) continue; aday = { x, z, a: r() * 6.28 }; f() } },
      nokta(ad, x, z, a, o = 1, renk, y, yuz) { W.dolu.push([x, z, 4]); if (yuz) { const g = ag([[ad, null, renk]]); g.position.set(x, y, z); g.rotation.y = a; g.scale.setScalar(o); W.kok.add(g); W.anim.push(t => { g.position.y = y + Math.sin(t * 1.1 + x) * .14; g.rotation.z = Math.sin(t * .9 + z) * .05 }) } else koy(ad, x, W.yuk(x, z), z, a, o, renk) },
      balon(x, z, y, o, renk) { const g = ag([['balon', null, renk]], false); g.scale.setScalar(o); W.kok.add(g); const f = r() * 9; W.anim.push(t => g.position.set(x + Math.sin(t * .05 + f) * 9, y + Math.sin(t * .23 + f) * 1.6, z + Math.cos(t * .04 + f) * 9)) },
      kediler(n) { for (let i = 0; i < n; i++) { const s = r() * P.L, y = r() < .5 ? 1 : -1, c = P.nokta(s, y * (P.sinir(s) + .22)); koy(['kedi1', 'kedi2', 'kedi3'][r() * 3 | 0], c.x, P.al(P.y, s) + .82, c.z, Math.atan2(P.nokta(s).x - c.x, P.nokta(s).z - c.z), .62) } },
      ip(s, h, parcaF) { const l = P.sinir(s) + .2, A = P.nokta(s, -l), B = P.nokta(s, l), y = P.al(P.y, s), N = 9, v = []; for (let i = 0; i <= N; i++) { const t = i / N, c = [ara(A.x, B.x, t), y + h - Math.sin(t * Math.PI) * 1.3, ara(A.z, B.z, t)]; v.push(...c); if (i && i < N) parcaF(c, i, Math.atan2(B.x - A.x, B.z - A.z)) } for (const q of [A, B]) D.dir.push([q.x, y, q.z, h]); D.ipler.push(v) },
      dir: [], ipler: [], fl: [],
      fenerler(s0) { const s = s0 * P.L, R = [['#ffb13d'], ['#ff5d6c'], ['#4fd6ff'], ['#ffe27a'], ['#b98bff'], ['#6dff9f']], b = r() * 6 | 0; D.ip(s, 6.2, (c, i) => { if (i % 2) return; const k = R[(b + i) % 6]; koy('asma', c[0], c[1], c[2], 0, 1.15, k); W.parlar.push(c[0], c[1] - .6, c[2], k[0]) }); for (const d of [-3.4, 3.4]) { const k = R[(b + (d > 0 ? 6 : 2)) % 6][0]; const g = W.parca(s - 5, 10, d - 4, d + 4, .045, 6, 4); (W.isikG ||= []).push([g, k]) } },
      flamalar(l, R) { for (const s of l) D.ip(s * P.L, 6.4, (c, i, a) => D.fl.push([c, a, R[i % R.length]])) },
    };
    this.T.dekor(D);
    const t = P.nokta(0), yo = P.yon(0); koy('tak', t.x, P.y[0], t.z, yo, Math.max(1, (P.sinir(0) + .9) / 10.3), [P.T.anahtar === 'carsi' ? '#7b2f8f' : P.T.anahtar === 'peri' ? '#b3402c' : '#1f6fd6']);
    // kopru ayaklari
    if (P.T.kopru) { const m = new THREE.MeshStandardMaterial({ color: '#b98259', roughness: 1 }); for (let i = 0; i < P.n; i += 9) if (P.kopru[i]) { let u = true; for (let j = 0; j < P.n; j++) if (!P.kopru[j] && Math.hypot(P.x[j] - P.x[i], P.z[j] - P.z[i]) < P.w[j] + P.om[j] + 3.5) u = false; const h = this.yuk(P.x[i], P.z[i]), H = P.y[i] - 1.4 - h; if (u && H > 1.5) for (const d of [-7, 7]) { const o = this.ekle(new THREE.CylinderGeometry(1.1, 1.5, H + 2, 10), m, true); o.position.set(P.x[i] + P.tz[i] * d, h + H / 2 - 1, P.z[i] - P.tx[i] * d) } } }
    for (const { ad, renk, l } of ins.values()) { const g = geometri([[ad, null, renk]]); for (const s in g) { const o = new THREE.InstancedMesh(g[s], MAT[s], l.length); l.forEach((m, i) => o.setMatrixAt(i, m)); o.castShadow = s !== 'i' && ad !== 'asma'; o.receiveShadow = s === 'm'; o.computeBoundingSphere(); this.kok.add(o) } }
    if (D.ipler.length) { const v = []; for (const p of D.ipler) for (let i = 0; i + 5 < p.length; i += 3) v.push(p[i], p[i + 1], p[i + 2], p[i + 3], p[i + 4], p[i + 5]); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); this.kok.add(new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: '#2a2230' }))); const o = new THREE.InstancedMesh(new THREE.CylinderGeometry(.11, .14, 1, 7).translate(0, .5, 0), new THREE.MeshStandardMaterial({ color: this.T.gece ? '#3a2d4a' : '#ffffff', roughness: .7 }), D.dir.length); D.dir.forEach((d, i) => o.setMatrixAt(i, M.compose(new THREE.Vector3(d[0], d[1], d[2]), q.identity(), new THREE.Vector3(1, d[3], 1)))); o.castShadow = true; this.kok.add(o) }
    if (D.fl.length) { const v = [], c = []; for (const [p, a, k] of D.fl) { const s = Math.sin(a) * .62, z = Math.cos(a) * .62, K = C(k); v.push(p[0] - s, p[1], p[2] - z, p[0] + s, p[1], p[2] + z, p[0], p[1] - 1.35, p[2]); for (let i = 0; i < 3; i++) c.push(K.r, K.g, K.b) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); this.ekle(g, new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: .9 })) }
    if (this.isikG) { const t = tuval(64, 64, (x, W) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(1, '#000'); x.fillStyle = g; x.fillRect(0, 0, W, W) }), ms = {}; for (const [g, k] of this.isikG) this.ekle(g, ms[k] ||= new THREE.MeshBasicMaterial({ map: t, color: k, blending: THREE.AdditiveBlending, transparent: true, opacity: .34, depthWrite: false, fog: false }), false, false) }
  }
  parilti() {
    const p = this.parlar, v = [], c = []; for (let i = 0; i < p.length; i += 4) { v.push(p[i], p[i + 1], p[i + 2]); const k = C(p[i + 3]); c.push(k.r, k.g, k.b) } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    const t = tuval(64, 64, (x, W) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.3, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, W, W) }); this.kok.add(new THREE.Points(g, new THREE.PointsMaterial({ size: 5.2, map: t, vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .55 })));
  }
  uzak() {
    const r = zar(9), T = this.T, a = P => P.T.anahtar, an = a(this.P), v = []; const G = new THREE.Group(); let g, m, n, M = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
    if (an === 'sahil') { g = new THREE.IcosahedronGeometry(1, 3); m = new THREE.MeshStandardMaterial({ color: '#5f9a5c', roughness: 1 }); n = 40 } else if (an === 'peri') { g = new THREE.CylinderGeometry(.62, 1, 1, 9).translate(0, .5, 0); m = new THREE.MeshStandardMaterial({ color: '#c98b62', roughness: 1, flatShading: true }); n = 34 } else { g = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0); const t = tuval(64, 128, (x, W, H) => { x.fillStyle = '#1b1740'; x.fillRect(0, 0, W, H); for (let j = 0; j < 12; j++) for (let i = 0; i < 6; i++) if (r() < .42) { x.fillStyle = ['#ffd27a', '#ffb45a', '#9fd8ff'][r() * 3 | 0]; x.fillRect(i * 10 + 4, j * 10 + 5, 5, 6) } }); m = new THREE.MeshBasicMaterial({ map: t, color: '#b9a8ff' }); n = 90 }
    const o = new THREE.InstancedMesh(g, m, n); let j = 0;
    for (let i = 0; i < n; i++) { const A = an === 'sahil' ? Math.PI * (.52 + .95 * i / n) : i / n * 6.283, R = an === 'carsi' ? 255 + r() * 60 : 350 + r() * 90, x = Math.cos(A) * R * 1.1, z = Math.sin(A) * R, s = an === 'carsi' ? new THREE.Vector3(14 + r() * 12, 18 + r() * 42, 14 + r() * 12) : new THREE.Vector3(60 + r() * 60, 34 + r() * 62, 60 + r() * 60); if (an === 'sahil' && z > 60) continue; o.setMatrixAt(j++, M.compose(new THREE.Vector3(x, -3, z), q.setFromAxisAngle(Y, r() * 6), s)) } o.count = j; o.frustumCulled = false; this.kok.add(o);
  }
  bulutlar(n) {
    const r = zar(21), g = new THREE.IcosahedronGeometry(1, 2), m = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1, emissive: this.P.T.anahtar === 'peri' ? '#ff9d6b' : '#bfe3ff', emissiveIntensity: .35, fog: false }), o = new THREE.InstancedMesh(g, m, n * 7), M = new THREE.Matrix4(), q = new THREE.Quaternion(); let j = 0;
    for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r(), R = 360 + r() * 160, x = Math.cos(a) * R, z = Math.sin(a) * R, y = 110 + r() * 90; for (let k = 0; k < 7; k++) { const s = 11 + r() * 15; o.setMatrixAt(j++, M.compose(new THREE.Vector3(x + (k - 3) * 15 * (-Math.sin(a)) , y + (r() - .3) * 9, z + (k - 3) * 15 * Math.cos(a)), q, new THREE.Vector3(s, s * .62, s))) } } o.frustumCulled = false; this.kok.add(o); this.anim.push(t => o.rotation.y = t * .002);
  }
  guncelle(t, h) { for (const f of this.anim) f(t); this.gunes.target.position.copy(h); this.gunes.position.copy(h).addScaledVector(this.gy, 95) }
  cop() { this.kok.traverse(o => { if (o.isMesh || o.isPoints || o.isLine) { o.geometry.dispose(); if (!Object.values(MAT).includes(o.material)) { o.material.map?.dispose(); o.material.dispose() } } }); this.gunes.shadow.map?.dispose(); this.kok.removeFromParent() }
}
