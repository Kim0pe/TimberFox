// The Modern look. It only draws: every rule, number and position still comes from game.js, so all looks play the same.
// createModern also takes a style (see anime.js) that swaps the materials, characters and scenery while the scene itself stays shared.
// All artwork here is built in code from smooth shapes. World units and the Z-up axes are the original ones.
import * as THREE from './lib/three.module.js';
export const TAU = Math.PI * 2, RAD = Math.PI / 180, rnd = n => Math.random() * n, sq = v => v * v;
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, step01 = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z), C = h => new THREE.Color(h);
export const back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; // a pop that overshoots a little
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
// a repeatable random, so that the scenery is the same every time
let seed = 7; const srnd = (n = 1) => { seed = (seed * 16807) % 2147483647; return seed / 2147483647 * n; };
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export const noise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = step01(0, 1, x - i), b = step01(0, 1, y - j); return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b); };

/* ---------- shapes ---------- */
// Joins coloured parts into one geometry. A part is [geometry, colour or (point, normal) => colour, position, scale, rotation, thin].
// thin (0..1) takes away that much of the part's ink outline, in styles that draw one.
export function bake(...parts) {
  const P = [], N = [], K = [], I = [], T = [], inked = parts.some(p => p[5]); const m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = V(), n = V(), c = new THREE.Color();
  for (const [g, col, p = [0, 0, 0], s = 1, r = [0, 0, 0], thin = 0] of parts) {
    m.compose(V(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), Array.isArray(s) ? V(...s) : V(s, s, s)); nm.getNormalMatrix(m);
    const a = g.attributes, base = P.length / 3;
    for (let i = 0; i < a.position.count; i++) {
      v.fromBufferAttribute(a.position, i).applyMatrix4(m); n.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize();
      if (typeof col === 'function') c.copy(col(v, n)); else if (a.color) c.fromBufferAttribute(a.color, i); else c.set(col);
      P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); K.push(c.r, c.g, c.b); if (inked) T.push(thin);
    }
    if (g.index) for (let i = 0; i < g.index.count; i++) I.push(g.index.getX(i) + base); else for (let i = 0; i < a.position.count; i++) I.push(i + base);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); if (inked) g.setAttribute('thin', new THREE.Float32BufferAttribute(T, 1)); g.setIndex(I); return g;
}
export const ball = (w = 24, h = 16) => new THREE.SphereGeometry(1, w, h), rod = (r0, r1, l, n = 16) => new THREE.CylinderGeometry(r1, r0, l, n).rotateX(Math.PI / 2); // along Z
export const pill = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 16).rotateX(Math.PI / 2);
export function roundBox(w, d, h, r, s = 2) { // a box with soft edges
  const g = new THREE.BoxGeometry(w, d, h, s * 2, s * 2, s * 2), p = g.attributes.position, n = g.attributes.normal, v = V(), q = V(), H = [w / 2, d / 2, h / 2];
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); // move the cuts into the rounded border
    v.set(...['x', 'y', 'z'].map((a, k) => { const t = v[a] / H[k], b = Math.abs(t) > .999 ? 1 : Math.abs(t) < .001 ? 0 : 1 - r * .55 / H[k]; return Math.sign(t) * b * H[k]; }));
    q.set(clamp(v.x, -H[0] + r, H[0] - r), clamp(v.y, -H[1] + r, H[1] - r), clamp(v.z, -H[2] + r, H[2] - r)); v.sub(q).normalize(); n.setXYZ(i, v.x, v.y, v.z); q.addScaledVector(v, r); p.setXYZ(i, q.x, q.y, q.z);
  }
  return g;
}
export function tube(points, radius, seg = 24, side = 14) { // a tube along a curve whose thickness changes
  const c = new THREE.CatmullRomCurve3(points.map(p => V(...p))), g = new THREE.TubeGeometry(c, seg, 1, side), p = g.attributes.position, n = g.attributes.normal, v = V(), o = V();
  for (let i = 0; i < p.count; i++) { const t = Math.floor(i / (side + 1)) / seg; c.getPointAt(t, o); v.fromBufferAttribute(n, i); o.addScaledVector(v, radius(t)); p.setXYZ(i, o.x, o.y, o.z); }
  g.userData.curve = c; return g;
}
export function blob(r, detail, rough) { // a rounded lump of leaves
  const g = ball(detail, detail * .7 | 0), p = g.attributes.position, v = V();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const k = r * (1 + rough * (Math.sin(v.x * 4 + r) * Math.sin(v.y * 5 + r) * Math.cos(v.z * 4))); p.setXYZ(i, v.x * k, v.y * k, v.z * k); }
  return g;
}

/* ---------- materials ---------- */
function toyLike(o = {}, rim = .32) { // a matte toy-like surface with a light edge
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, ...o });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float rimK = pow(1. - saturate(dot(normal, normalize(vViewPosition))), 3.); outgoingLight += rimK * ${rim.toFixed(2)} * (diffuseColor.rgb * .7 + .3);\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'soft' + rim; return m;
}
class Pool { // many copies of one shape in one draw call
  constructor(root, g, m, max, shadow = true) { const i = this.m = new THREE.InstancedMesh(g, m, max); i.castShadow = shadow; i.frustumCulled = false; i.count = 0; this.max = max; root.add(i); }
  start() { this.n = 0; } add(mat, col) { if (this.n >= this.max) return; this.m.setMatrixAt(this.n, mat); if (col) this.m.setColorAt(this.n, col); this.n++; }
  end() { this.m.count = this.n; if (this.line) this.line.count = this.n; this.m.instanceMatrix.needsUpdate = true; if (this.m.instanceColor) this.m.instanceColor.needsUpdate = true; }
}

/* ---------- foxes ---------- */
const LOOK = {
  fox: { fur: 0xff7a1f, deep: 0xd9500c, face: 0xfff1df, sock: 0x4a2414, scarf: 0x1fa3ff, scarf2: 0x0f74cf, eye: 0x2a1408, tank: 0x27c4b0 },
  blackfox: { fur: 0x3c4258, deep: 0x23273a, face: 0xb9c0d6, sock: 0x171a28, scarf: 0xff3b4e, scarf2: 0xc21a35, eye: 0x120a10, tank: 0x8b5cf6 } };
function foxParts(name) {
  const k = LOOK[name], fur = C(k.fur), deep = C(k.deep), face = C(k.face), sock = C(k.sock), t = new THREE.Color();
  const headCol = (p, n) => t.copy(fur).lerp(face, step01(-1.5, 2.5, (p.x - 8) * .55 - (p.z - 17) * .85 + Math.abs(p.y) * .32)).lerp(deep, .35 * step01(28, 42, p.z)).clone();
  const bodyCol = p => t.copy(fur).lerp(deep, .5 * step01(24, 8, p.z)).lerp(face, step01(5, 9, p.x - Math.abs(p.y) * .35)).clone();
  const earCol = p => t.copy(fur).lerp(sock, step01(41, 49, p.z)).clone();
  const S = ball(36, 24), s = ball(20, 14), ear = new THREE.ConeGeometry(1, 1, 24, 8).rotateX(Math.PI / 2);
  { const p = ear.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + .5, r = Math.sqrt(Math.max(0, 1 - z ** 1.7)) / Math.max(1 - z, .001); if (z < .999) p.setXY(i, p.getX(i) * r, p.getY(i) * r); } ear.computeVertexNormals(); } // rounded ears
  const e = side => [[ear, earCol, [-3, 13.5 * side, 40], [5.5, 8.5, 23], [-.3 * side, -.1, 0]], [ear, 0xffb39a, [.2, 13.3 * side, 38.5], [3.4, 5.2, 16], [-.3 * side, -.1, 0]]];
  const head = bake([S, headCol, [0, 0, 19], [20, 22.5, 18.5]], [S, face, [17, 0, 12], [12, 9.5, 7.6]], [s, 0x1c1013, [28.4, 0, 15], [3.4, 4, 3]], [s, face, [4, 17, 12], [9, 8, 8]], [s, face, [4, -17, 12], [9, 8, 8]], ...e(1), ...e(-1),
    [s, deep, [17.6, 9, 31], [1.8, 4.4, 1.5], [-.25, .5, .3]], [s, deep, [17.6, -9, 31], [1.8, 4.4, 1.5], [.25, .5, -.3]]);
  const eye = side => [[s, k.eye, [18, 8.8 * side, 21.8], [3, 3.9, 5.6]], [s, 0xffffff, [20.7, 7.8 * side, 24], [.9, 1.4, 1.7]], [s, 0xffffff, [20.6, 10 * side, 19.6], [.6, .8, .9]]];
  const eyes = bake(...[1, -1].flatMap(eye).map(q => [q[0], q[1], [q[2][0], q[2][1], q[2][2] - 21.8], q[3]]));
  const torso = bake([S, bodyCol, [0, 0, 25], [13.5, 14, 17]],
    [new THREE.TorusGeometry(11.4, 4.6, 12, 32), k.scarf, [0, 0, 39.5], [1, 1.05, .9]], [s, k.scarf2, [9.5, 6, 37.5], [4.6, 4.6, 4.6]],
    // the vacuum's tank on the back
    [roundBox(15, 21, 24, 6, 3), k.tank, [-17.5, 0, 28]], [new THREE.TorusGeometry(7, 1.5, 8, 24), 0xffffff, [-25.2, 0, 29], 1, [0, Math.PI / 2, 0]], [s, 0xffd54a, [-24.6, 0, 29], [2, 4.4, 4.4]], [rod(3, 3, 7), 0x5b6478, [-17.5, 0, 42]], [s, 0x5b6478, [-17.5, 0, 45.5], [4.5, 4.5, 2.4]]);
  const limb = (r, l, c1, foot) => bake([pill(r, l), p => t.copy(p.z > -l * .55 ? fur : sock).clone(), [0, 0, -l / 2]], ...(foot ? [[s, sock, [3.2, 0, -l - r * .4], [8, 5.6, 4.6]]] : [[s, sock, [0, 0, -l - 1], [5.1, 4.8, 5.4]]]));
  const tg = tube([[0, 0, 0], [-13, 0, -2], [-26, 0, 7], [-34, 0, 24], [-33, 0, 42]], u => 3.5 + 9.5 * Math.sin(Math.min(1, u * 1.15) * Math.PI * .72) * (1 - u ** 7) - 3.4 * u ** 7, 34, 20);
  const tail = bake([tg, p => t.copy(fur).lerp(face, step01(26, 31, p.z + p.x * .06 + Math.sin(p.y * 1.3) * 1.2)).clone()]); tail.computeVertexNormals();
  const flap = bake([roundBox(20, 8, 2.6, 1.2, 3), k.scarf, [-10, 0, 0]], [roundBox(15, 7, 2.4, 1.1, 3), k.scarf2, [-8, 4, -3], 1, [0, -.25, .3]]);
  return { head, eyes, torso, arm: limb(4.6, 14, 0, false), leg: limb(5.4, 13, 0, true), tail, flap };
}
const gunGeo = () => { const t = new THREE.LatheGeometry([[0, 0], [5.5, 0], [7, 2], [7, 13], [5, 16], [5, 21], [9, 29], [12, 33], [12.6, 35], [11, 35], [7, 29], [0, 27]].map(p => new THREE.Vector2(...p)), 28).rotateX(Math.PI / 2).rotateY(Math.PI / 2);
  return bake([t, p => C(p.x > 26 ? 0xffc22e : p.x > 14 ? 0x5b6478 : 0xff5a3c)], [roundBox(6, 5, 9, 2), 0x39415a, [5, 0, -8], 1, [0, .25, 0]], [ball(16, 12), 0xffffff, [7, 0, 7], [4, 2.4, 2.4]]); };
const malletGeo = () => bake([rod(1.9, 2.3, 34), 0xb87943, [0, 0, 13]], [rod(10, 10, 27, 28), 0xe3a566, [0, 0, 32], 1, [0, Math.PI / 2, 0]], ...[-1, 1].flatMap(s => [[new THREE.TorusGeometry(10, 1.9, 8, 28), 0xe23b3b, [s * 9, 0, 32], 1, [0, Math.PI / 2, 0]], [ball(20, 10), 0xf4c48c, [s * 13.4, 0, 32], [1.6, 9, 9]]]));

export class Fox {
  constructor(root, name, mat, tools, rich = true, ink = null, P = foxParts(name)) {
    const me = (g, to, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = rich; to.add(m); ink?.mesh(m); return m; };
    this.root = new THREE.Group(); root.add(this.root); this.body = new THREE.Group(); this.root.add(this.body);
    this.torso = me(P.torso, this.body); this.head = me(P.head, this.body, 1, 0, 40); this.eyes = P.eyes ? me(P.eyes, this.head, 0, 0, 21.8) : new THREE.Object3D(); this.eyes.castShadow = false;
    this.tail = me(P.tail, this.body, -9, 0, 14); this.flap = me(P.flap, this.body, -8, 5, 40);
    this.armL = me(P.arm, this.body, 1, 13.5, 34); this.armR = me(P.arm, this.body, 1, -13.5, 34); this.legL = me(P.leg, this.root, 0, 7, 17); this.legR = me(P.leg, this.root, 0, -7, 17);
    this.gun = me(tools.gun, this.body, 6, 12, 28); this.grip = new THREE.Group(); this.grip.position.z = -14; this.armR.add(this.grip); this.mallet = me(tools.mallet, this.grip);
    this.phase = rnd(9); this.t = rnd(20); this.v = 0; this.lean = 0; this.sway = 0; this.blink = 2; this.vac = 0; this.lx = null; this.lp = 0; this.hop = 0; this.squash = 0;
  }
  // act: 'stand' | 'hit' | 'dizzy' | 'win' | 'sad'; swing: 0..1 through a mallet blow
  pose(dt, x, y, z, pan, { act = 'stand', swing = 0, gun = false, vac = false, grow = 1, hold = true } = {}) {
    this.t += dt; const R = this.root, B = this.body, t = this.t;
    if (dt > 0) { const v = this.lx === null ? 0 : Math.min(700, Math.hypot(x - this.lx, y - this.ly) / dt); this.v = damp(this.v, v, 14, dt); let d = ((pan - this.lp + 540) % 360) - 180; this.lean = damp(this.lean, clamp(d / dt * .0011, -.3, .3), 8, dt); }
    this.lx = x; this.ly = y; this.lp = pan;
    const m = clamp(this.v / 170, 0, 1), fast = clamp((this.v - 180) / 300, 0, 1); this.phase += dt * (4 + this.v * .05) * (m > .05 ? 1 : 0); const w = this.phase, sn = Math.sin(w), idle = Math.sin(t * 2.4);
    this.squash = damp(this.squash, 0, 9, dt); this.vac = damp(this.vac, vac ? 1 : 0, 12, dt);
    R.position.set(x, y, z + (act === 'win' ? Math.abs(Math.sin(t * 6)) * 24 : 0)); R.rotation.set(0, 0, pan * RAD); const q = this.squash; R.scale.set(1 + q * .22, 1 + q * .22, 1 - q * .25).multiplyScalar(1.08 * grow); R.visible = grow > .02;
    B.position.z = Math.abs(Math.cos(w)) * 5 * m + idle * .5 * (1 - m); B.rotation.set(-this.lean * m, m * .1 + fast * .16 - this.vac * .06, sn * .07 * m);
    B.scale.set(1, 1, 1 + idle * .012 * (1 - m)); this.legL.rotation.y = -sn * (.85 + fast * .35) * m; this.legR.rotation.y = sn * (.85 + fast * .35) * m; this.legL.position.z = 17 + Math.max(0, Math.cos(w)) * 3 * m; this.legR.position.z = 17 + Math.max(0, -Math.cos(w)) * 3 * m;
    this.head.rotation.set(idle * .03 * (1 - m) + this.lean * .5, -m * .06 - fast * .12, -this.lean * .9 + Math.sin(t * .8) * .12 * (1 - m)); this.head.position.z = 40 + Math.sin(w * 2 + 1) * .8 * m;
    this.tail.rotation.set(Math.sin(t * 2.2) * .12, m * .28 + fast * .25, Math.sin(m > .3 ? w : t * 2.2) * (.18 + .12 * m)); this.flap.rotation.set(Math.sin(w * 2 + t) * .15 * m, .95 - m * .75 - fast * .35 + Math.sin(t * 9) * .1 * m, Math.sin(t * 3) * .1);
    if ((this.blink -= dt) < 0) this.blink = 1.8 + rnd(3); this.eyes.scale.set(1, 1, this.blink < .11 ? .12 : 1);
    let aL = sn * .8 * m, aR = hold ? -.85 + sn * .16 * m + idle * .03 : -sn * .8 * m, wrist = -.95, sL = .16, sR = -.16;
    this.gun.visible = gun; this.mallet.visible = !gun && hold && act !== 'dizzy' && act !== 'win' && act !== 'sad'; this.grip.rotation.x = act === 'hit' ? 0 : .62;
    if (gun) { aL = -1.25; sL = -.1; aR = -sn * .6 * m - .9; sR = .55; const k = this.vac; this.gun.position.set(8 - k * 1.5 + Math.sin(t * 60) * .5 * k, 11 + Math.sin(t * 47) * .4 * k, 28); this.gun.rotation.set(0, 0, 0); this.gun.scale.set(1, 1 + Math.sin(t * 30) * .05 * k, 1 + Math.sin(t * 30) * .05 * k); this.torso.scale.setScalar(1 + Math.sin(t * 40) * .008 * k); } else this.torso.scale.setScalar(1);
    if (act === 'hit') { // up and back, slam, settle
      const u = step01(0, .2, swing), s = sq(clamp((swing - .2) / .13, 0, 1)), e = step01(.55, 1, swing);
      aR = mix(mix(mix(-.85, -3.3, u), -.95, s), -.85, e); wrist = mix(mix(mix(-.72, .7, u), 1.35, s), -.72, e); sR = mix(-.16, .1, u * (1 - e)); aL = mix(-.4, -1.2, u * (1 - e)); B.rotation.y += mix(-.28 * u, .42, s) * (1 - e); B.position.z += 5 * u * (1 - s);
    } else if (act === 'dizzy') { aL = aR = -2.6 + Math.sin(t * 20) * .3; sL = .5; sR = -.5; B.rotation.set(Math.sin(t * 12) * .25, Math.cos(t * 12) * .25, 0); this.eyes.scale.set(1, 1, .25); }
    else if (act === 'win') { aL = -2.9 + Math.sin(t * 12) * .25; aR = -2.9 - Math.sin(t * 12) * .25; sL = .4; sR = -.4; wrist = 0; } else if (act === 'sad') { this.head.rotation.y = .42; aL = aR = .1; wrist = -1.9; this.eyes.scale.set(1, 1, .45); }
    this.armL.rotation.set(sL, aL, 0); this.armR.rotation.set(sR, aR, 0); this.mallet.rotation.set(0, wrist + Math.PI / 2, 0);
  }
}

/* ---------- chickens, crates, trees ---------- */
const HEN = { white: { b: 0xfffaf0, w: 0xe9dfd0, e: 0x221a1a }, red: { b: 0xd9542b, w: 0xa8341a, e: 0x221010 }, gold: { b: 0xffc421, w: 0xf09a0a, e: 0x3a2200 }, black: { b: 0x3a3150, w: 0x231c36, e: 0xff3344 } };
function henGeo(kind) {
  const k = HEN[kind], s = ball(12, 8), b = C(k.b), w = C(k.w), t = new THREE.Color(), dark = kind === 'black';
  const col = p => t.copy(b).lerp(w, .75 * step01(1, -12, p.z)).clone(), red = 0xf0342f;
  return bake([ball(24, 14), col, [0, 0, 0], [14.5, 12.8, 12.6]], [ball(18, 12), k.b, [8, 0, 12], [9, 8.8, 9.6]], ...[-1, 0, 1].map(i => [s, i ? k.w : k.b, [-14, i * 3.2, 8 - Math.abs(i) * 2], [5.4, 2.6, 8], [0, -.5, 0]]),
    ...[[12, 20.6, 2.6], [8, 22.6, 3.2], [4, 20.8, 2.6]].map(([x, z, r]) => [s, red, [x, 0, z], [r, 1.9, r * 1.15]]), [new THREE.ConeGeometry(2.9, 7, 14).rotateZ(-Math.PI / 2), 0xffa21a, [19, 0, 11.6]], [s, red, [16, 0, 6.8], [2, 1.8, 3]],
    ...[1, -1].flatMap(i => [[s, k.e, [14.4, 5.3 * i, 14.4], [2, 1.8, 2.5]], [s, 0xffffff, [15.9, 5.4 * i, 15.6], .75], ...(dark ? [[roundBox(5.5, 1.7, 1.7, .7), 0x140f20, [14.8, 5.4 * i, 18], 1, [0, .1, -.95 * i]]] : [[s, C(0xff9a86).lerp(b, .35), [13.4, 7.2 * i, 10.4], [1.7, 1, 1.4]]])]));
}
function crateGeo(lite) {
  const W = 62, H = 50, a = 0xf0b56c, d = 0xd98f45, dark = 0x8a4d1e, f = 0xc97a34, P = [[roundBox(W - 7, W - 7, H - 7, 2, 1), dark, [0, 0, H / 2]]];
  const beam = (x, y, z, w, dd, h) => P.push([roundBox(w, dd, h, 2.6, lite ? 1 : 2), f, [x, y, z]]), e = W / 2 - 4;
  for (const x of [-e, e]) for (const y of [-e, e]) beam(x, y, H / 2, 9, 9, H);
  for (const z of [4, H - 4]) for (const s of [-e, e]) { beam(s, 0, z, 8.4, W - 12, 8.4); beam(0, s, z, W - 12, 8.4, 8.4); }
  for (let i = -1; i <= 1; i++) { const c = i ? d : a; for (const s of [-1, 1]) { P.push([roundBox(4, 14.5, H - 10, 1.2, 1), c, [s * (W / 2 - 4.6), i * 15.4, H / 2]], [roundBox(14.5, 4, H - 10, 1.2, 1), c, [i * 15.4, s * (W / 2 - 4.6), H / 2]]); } P.push([roundBox(14.5, W - 14, 4, 1.2, 1), c, [i * 15.4, 0, H - 4.6]]); }
  for (const s of [-1, 1]) { P.push([roundBox(3.6, 62, 7, 1.4, 1), f, [s * (W / 2 - 2), 0, H / 2], 1, [.62, 0, 0]], [roundBox(62, 3.6, 7, 1.4, 1), f, [0, s * (W / 2 - 2), H / 2], 1, [0, .62, 0]]); }
  return bake(...P);
}
const GREEN = [C(0x2f9e44), C(0x74cf4a), C(0xb6ec62)];
const leafCol = (lo, hi, LEAF = GREEN) => (p, n) => { const k = clamp((p.z - lo) / (hi - lo) * .75 + n.z * .3, 0, 1); return (k < .5 ? LEAF[0].clone().lerp(LEAF[1], k * 2) : LEAF[1].clone().lerp(LEAF[2], k * 2 - 1)); };
function treeGeo(detail) {
  const bark = p => C(0x7a4a2a).lerp(C(0xa8703f), step01(0, 150, p.z)), L = [[0, 0, 205, 62], [46, 10, 172, 44], [-42, 22, 176, 46], [6, -46, 168, 45], [-14, 40, 214, 40], [22, -14, 246, 40]];
  const trunk = bake([tube([[0, 0, -30], [0, 0, 20], [4, 2, 80], [-3, 0, 170]], u => 20 - 10 * Math.min(1, u * 1.8) + 14 * Math.max(0, .3 - u), 14, 12), bark], [tube([[2, 0, 95], [16, 4, 130], [36, 8, 165]], () => 5, 6, 8), bark]);
  const leaves = bake(...L.map(([x, y, z, r]) => [blob(r, detail, .07), leafCol(125, 285), [x, y, z], [1, 1, .86]]), ...(detail > 16 ? [[52, 30, 158], [-50, -8, 150], [20, -78, 150], [-22, 66, 190], [38, -44, 196], [-64, 34, 188], [66, -8, 190]].map(p => [ball(12, 8), 0xff4b3a, p, 7.5]) : []));
  return { trunk, leaves };
}

/* ---------- pictures drawn on canvases ---------- */
export const canvasTex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
export const ORB = { 1: { c: '#2fd05a', d: '#0f8f3a' }, 2: { c: '#ffd02e', d: '#d98a00' }, 3: { c: '#ff4f56', d: '#b81530' }, 4: { c: '#3aa0ff', d: '#1059c9' }, 5: { c: '#ffffff', d: '#9fb2d8' } };
export function icon(x, type, s, col = '#fff') { // power-up signs, centred, about s wide
  x.save(); x.scale(s / 24, s / 24); x.fillStyle = x.strokeStyle = col; x.lineWidth = 2.6; x.lineCap = x.lineJoin = 'round'; x.beginPath();
  if (type === 1) { x.moveTo(2, -11); x.lineTo(-7, 2); x.lineTo(-1, 2); x.lineTo(-2, 11); x.lineTo(7, -3); x.lineTo(1, -3); x.closePath(); x.fill(); }
  else if (type === 2) { x.moveTo(-10, 0); x.quadraticCurveTo(0, -9, 10, 0); x.quadraticCurveTo(0, 9, -10, 0); x.stroke(); x.beginPath(); x.arc(0, 0, 2.6, 0, TAU); x.fill(); x.beginPath(); x.moveTo(-8, 8); x.lineTo(8, -8); x.stroke(); }
  else if (type === 3) { x.moveTo(0, -11); x.lineTo(9, -7); x.quadraticCurveTo(9, 6, 0, 11); x.quadraticCurveTo(-9, 6, -9, -7); x.closePath(); x.fill(); }
  else if (type === 4) { x.font = '900 17px "Lilita One",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('x2', 0, 1); }
  else { x.moveTo(0, -10); x.lineTo(9, 0); x.lineTo(4, 0); x.lineTo(4, 10); x.lineTo(-4, 10); x.lineTo(-4, 0); x.lineTo(-9, 0); x.closePath(); x.fill(); }
  x.restore();
}
const orbTex = (type, line) => canvasTex(160, 160, x => {
  const k = ORB[type]; x.translate(80, 80); let g = x.createRadialGradient(0, 0, 40, 0, 0, 80); g.addColorStop(0, k.c); g.addColorStop(.12, k.c + '99'); g.addColorStop(1, k.c + '00'); x.fillStyle = g; x.fillRect(-80, -80, 160, 160);
  g = x.createRadialGradient(-14, -18, 6, 0, 0, 52); g.addColorStop(0, k.c); g.addColorStop(.75, k.c); g.addColorStop(1, k.d); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 50, 0, TAU); x.fill(); x.lineWidth = 5; x.strokeStyle = '#ffffffd0'; x.stroke(); if (line) { x.lineWidth = 7; x.strokeStyle = line; x.beginPath(); x.arc(0, 0, 55, 0, TAU); x.stroke(); }
  icon(x, type, 54, type === 5 ? '#5566a8' : '#fff'); x.fillStyle = '#ffffff70'; x.beginPath(); x.ellipse(-14, -32, 20, 8, -.4, 0, TAU); x.fill(); });
const tagTex = (text, col, font = '"Lilita One"') => canvasTex(256, 96, x => { x.font = `44px ${font},"Arial Black",sans-serif`; const w = x.measureText(text).width + 44; x.fillStyle = col; x.beginPath(); x.roundRect(128 - w / 2, 8, w, 58, 29); x.fill(); x.beginPath(); x.moveTo(114, 64); x.lineTo(142, 64); x.lineTo(128, 84); x.fill(); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, 128, 39); });

/* ---------- the whole Modern scene ---------- */
export function createModern({ scene, renderer, ground, room: ROOM, HS, HX, isTouch, boxDist, style: K = {} }) {
  seed = 7; const soft = K.material ?? toyLike, ink = K.ink?.(), FoxKind = K.Fox ?? Fox, pool = (...a) => { const p = new Pool(...a); ink?.pool(p); return p; };
  const root = new THREE.Group(); root.visible = false; scene.add(root);
  const time = { value: 0 }, player = { value: V() }, D = new THREE.Object3D(); D.rotation.order = 'ZYX';
  const at = (x, y, z, s = 1, yaw = 0, pitch = 0, roll = 0) => { D.position.set(x, y, z); Array.isArray(s) ? D.scale.set(...s) : D.scale.setScalar(s); D.rotation.set(roll, pitch, yaw); D.updateMatrix(); return D.matrix; };

  /* the meadow: the original height map drawn as a smooth surface, with rolling hills outside the fence */
  const H = (i, j) => ground(clamp(i, 0, 32) * HS - HX, HX - clamp(j, 0, 32) * HS), cr = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
  const nodes = []; for (let j = -2; j < 36; j++) for (let i = -2; i < 36; i++) nodes.push(H(i, j)); const nd = (i, j) => nodes[(j + 2) * 38 + i + 2];
  function height(x, y) {
    const u = clamp((x + HX) / HS, 0, 31.999), v = clamp((HX - y) / HS, 0, 31.999), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, r = k => cr(nd(i - 1, j + k), nd(i, j + k), nd(i + 1, j + k), nd(i + 2, j + k), a);
    const h = cr(r(-1), r(0), r(1), r(2), b), out = Math.max(Math.abs(x) - HX, Math.abs(y) - HX, 0); if (!out) return h;
    const far = Math.hypot(Math.max(Math.abs(x) - HX, 0), Math.max(Math.abs(y) - HX, 0));
    return mix(h, -70 + noise(x / 620 + 9, y / 620 + 4) * 210 + far * .075, step01(0, 620, far));
  }
  const [G3, G1, G2] = (K.grass ?? [0x4ca14a, 0x68b84a, 0x9fd663]).map(C), sand = C(0xd9c07a);
  const lush = (x, y) => noise(x / 210 + 3, y / 210 + 8) * .65 + noise(x / 70, y / 70) * .35, grassAt = (x, y, c = new THREE.Color()) => { const n = lush(x, y); c.copy(G3).lerp(G1, step01(.18, .48, n)).lerp(G2, step01(.45, .8, n)); return c; };
  {
    const n = 176, inner = 60, P = [], L = [], I = [], c = new THREE.Color(), ax = i => { const k = i - n / 2, a = Math.abs(k); return Math.sign(k) * (a <= inner ? a * HX / inner : HX + ((a - inner) / (n / 2 - inner)) ** 1.9 * 3300); };
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const x = ax(i), y = ax(j); P.push(x, y, height(x, y)); grassAt(x, y, c); const e = Math.min(Math.abs(Math.abs(x) - HX - 10), 1e4), side = Math.abs(x) < HX + 60 && Math.abs(y) < HX + 60 ? Math.min(Math.abs(x - ROOM.x0), Math.abs(x - ROOM.x1), Math.abs(y - ROOM.y0), Math.abs(y - ROOM.y1)) : e; const bare = step01(46, 8, side + noise(x / 30, y / 30) * 26); c.lerp(sand, .34 * bare); if (K.ground) c.setRGB(lush(x, y), bare, 0); L.push(c.r, c.g, c.b); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; I.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(L, 3)); g.setIndex(I); g.computeVertexNormals();
    const m = new THREE.Mesh(g, K.ground?.() ?? new THREE.MeshLambertMaterial({ vertexColors: true })); m.receiveShadow = true; root.add(m);
  }
  { // grass that sways and bends away from the fox
    const n = isTouch ? 3600 : 8000, P = [], L = [], I = [], N = [];
    for (let b = 0; b < 6; b++) { const a = b / 6 * TAU, r = 3 + (b % 3), x = Math.cos(a) * r, y = Math.sin(a) * r, h = 9 + b * 37 % 6, w = 1.5, px = -Math.sin(a) * w, py = Math.cos(a) * w, lx = Math.cos(a) * 4, ly = Math.sin(a) * 4, k = P.length / 3; P.push(x - px, y - py, -2, x + px, y + py, -2, x - px * .7 + lx * .35, y - py * .7 + ly * .35, h * .55, x + px * .7 + lx * .35, y + py * .7 + ly * .35, h * .55, x + lx, y + ly, h); for (const s of [.8, .8, 1.02, 1.02, 1.3]) { L.push(s, s, s * .92); N.push(0, 0, 1); } I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2, k + 2, k + 3, k + 4); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(L, 3)); g.setIndex(I);
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    m.onBeforeCompile = s => { s.uniforms.time = time; s.uniforms.fox = player; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float time; uniform vec3 fox;').replace('#include <begin_vertex>', `vec3 transformed = position; vec2 root = instanceMatrix[3].xy; float up = max(position.z, 0.);
      transformed.xy += up * (.16 * sin(time * 1.7 + root.x * .012 + root.y * .009) + .06 * sin(time * 4.1 + root.x * .05)); vec2 away = root - fox.xy; float d = length(away); transformed.xy += up * away / max(d, 1.) * smoothstep(62., 12., d) * 1.1; transformed.z *= 1. - .45 * smoothstep(46., 8., d);`)
      .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0., 0., 1.);'); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); };
    const im = new THREE.InstancedMesh(g, m, n), c = new THREE.Color(); im.receiveShadow = true; im.frustumCulled = false;
    for (let i = 0, tries = 0; i < n && tries < n * 9; tries++) { const x = srnd(2700) - 1350, y = srnd(2700) - 1350; if (noise(x / 95 + 40, y / 95) < srnd(.85)) continue; im.setMatrixAt(i, at(x, y, height(x, y), .75 + srnd(.75), srnd(TAU))); im.setColorAt(i, grassAt(x, y, c).multiplyScalar(1.02 + srnd(.16))); i++; }
    root.add(im);
    const pet = bake([ball(6, 3), 0xffffff, [0, 0, 11], [1, 1, .6]], ...[0, 1, 2, 3, 4].map(i => [ball(5, 3), 0xffffff, [Math.cos(i * TAU / 5) * 2.6, Math.sin(i * TAU / 5) * 2.6, 10.6], [2, 1.7, .8], [0, 0, i * TAU / 5]]), [rod(.4, .4, 11, 5), 0x59a83c, [0, 0, 5]]);
    const fl = new THREE.InstancedMesh(pet, new THREE.MeshLambertMaterial({ vertexColors: true }), 340), cols = [0xffffff, 0xffe04a, 0xff8fb8, 0xb79bff, 0xff7a5c].map(C);
    for (let i = 0; i < 340; i++) { const p = i % 7 ? null : [srnd(2300) - 1150, srnd(2300) - 1150]; if (p) fl.at = p; const x = fl.at[0] + srnd(130) - 65, y = fl.at[1] + srnd(130) - 65; fl.setMatrixAt(i, at(x, y, height(x, y), .9 + srnd(.6), srnd(6), srnd(.3))); fl.setColorAt(i, cols[(i / 7 | 0) % 5]); }
    root.add(fl);
  }
  /* fence, trees, barn, windmill, clouds, sky */
  const wood = soft({ roughness: .85 }, .15), toy = soft({ roughness: .55 }), leaf = soft({ roughness: .9 }, .2);
  {
    const [c1, c2, c3] = K.fence ?? [0xfff6e6, 0xffd9a8, 0xf6e6cf], post = bake([roundBox(12, 12, 74, 3.5), c1, [0, 0, 26]], [ball(14, 10), c2, [0, 0, 66], [8, 8, 6]]), rail = bake([roundBox(1, 5, 9, .4, 1), c3]), A = [], B = [];
    for (const [x0, y0, x1, y1] of [[ROOM.x0, ROOM.y0, ROOM.x1, ROOM.y0], [ROOM.x1, ROOM.y0, ROOM.x1, ROOM.y1], [ROOM.x1, ROOM.y1, ROOM.x0, ROOM.y1], [ROOM.x0, ROOM.y1, ROOM.x0, ROOM.y0]]) for (let i = 0; i < 24; i++) {
      const p = k => { const x = mix(x0, x1, k / 24), y = mix(y0, y1, k / 24); return V(x, y, height(x, y)); }, a = p(i), b = p(i + 1), d = b.clone().sub(a), l = d.length(); A.push(at(a.x, a.y, a.z, 1, 0).clone());
      for (const z of [22, 46]) B.push(at((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2 + z, [l, 1, 1], Math.atan2(d.y, d.x), -Math.asin(d.z / l)).clone()); }
    for (const [g, L] of [[post, A], [rail, B]]) { const m = new THREE.InstancedMesh(g, wood, L.length); L.forEach((q, i) => m.setMatrixAt(i, q)); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; root.add(m); if (g === post) ink?.instanced(m); }
  }
  const mound = []; // outer trees and bushes
  { const far = (K.treeGeo ?? treeGeo)(isTouch ? 9 : 12, true), n = 110, T = new THREE.InstancedMesh(far.trunk, wood, n), L = new THREE.InstancedMesh(far.leaves, leaf, n), tint = new THREE.Color(); T.frustumCulled = L.frustumCulled = false;
    for (let i = 0; i < n; i++) { let x, y, k = 0; do { const a = srnd(TAU), r = 1750 + sq(srnd()) * 1900; x = Math.cos(a) * r * 1.05; y = Math.sin(a) * r * 1.05; } while (k++ < 20 && (Math.max(Math.abs(x), Math.abs(y)) < 1380 || Math.hypot(x + 300, y - 1950) < 480 || Math.hypot(x - 1980, y - 420) < 380)); const s = .85 + srnd(.8), q = at(x, y, height(x, y) - 6, [s, s, s * (.9 + srnd(.3))], srnd(TAU)); T.setMatrixAt(i, q); L.setMatrixAt(i, q); const h = srnd(); L.setColorAt(i, K.treeTint ? K.treeTint(h) : h > .86 ? tint.set(0xffb27a) : h > .74 ? tint.set(0xffc6dd) : tint.setHSL(.24 + srnd(.08), .5, .82 + srnd(.12))); }
    root.add(T, L);
    const bush = bake([blob(26, 14, .08), leafCol(-6, 34, K.bush?.map(C)), [0, 0, 8], [1, 1, .8]], [blob(19, 12, .08), leafCol(-6, 34, K.bush?.map(C)), [22, 8, 5], [1, 1, .8]], [blob(17, 12, .08), leafCol(-6, 34, K.bush?.map(C)), [-20, -6, 4], [1, 1, .85]]), b = new THREE.InstancedMesh(bush, leaf, 70); b.frustumCulled = false;
    for (let i = 0; i < 70; i++) { const s = i % 4, u = srnd(2300) - 1150, o = 1060 + srnd(70), x = s < 2 ? u : (s === 2 ? o : -o), y = s < 2 ? (s ? o : -o) : u; b.setMatrixAt(i, at(x, y, height(x, y), .7 + srnd(.9), srnd(6))); } root.add(b); }
  let sails, extra = null;
  if (K.landmarks) K.landmarks({ root, height, at });
  else { const gable = (w, h, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2 - 34, h * .55); s.lineTo(0, h); s.lineTo(-w / 2 + 34, h * .55); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: 4, bevelThickness: 4, bevelSegments: 3 }).rotateX(Math.PI / 2); };
    const barn = new THREE.Mesh(bake([roundBox(300, 380, 190, 6), 0xd9483b, [0, 0, 80]], [gable(300, 150, 380), 0xd9483b, [0, 190, 172]], [gable(344, 172, 410), 0x5a6178, [0, 205, 178], [1, 1, 1]], [gable(292, 146, 430), 0xe65a4a, [0, 215, 172]], [roundBox(120, 10, 130, 3), 0xfff3e2, [0, -190, 62]], [roundBox(104, 14, 118, 3), 0xb8362c, [0, -190, 60]], ...[.72, -.72].map(a => [roundBox(150, 16, 10, 3), 0xfff3e2, [0, -190, 60], 1, [0, a, 0]]), [roundBox(56, 12, 56, 3), 0xfff3e2, [0, -214, 220]], [roundBox(40, 14, 40, 3), 0x4a2a22, [0, -215, 220]]), wood);
    barn.position.set(-300, 1950, height(-300, 1950) - 14); barn.rotation.z = -.15; barn.scale.setScalar(1.15); root.add(barn);
    const mill = new THREE.Mesh(bake([rod(74, 46, 300, 28), p => C(0xfff1da).lerp(C(0xe9cfa8), step01(140, 0, p.z)), [0, 0, 130]], [new THREE.ConeGeometry(62, 80, 28).rotateX(Math.PI / 2), 0xe2604c, [0, 0, 318]], [roundBox(14, 44, 70, 4), 0x9a5a34, [-70, 0, 30]], [roundBox(10, 26, 30, 4), 0x6fb7e8, [-58, 0, 170]], [rod(9, 9, 60), 0x6b4a34, [-60, 0, 268], 1, [0, Math.PI / 2, 0]]), wood);
    mill.position.set(1980, 420, height(1980, 420) - 10); mill.scale.setScalar(1.3); root.add(mill); sails = new THREE.Mesh(bake([ball(16, 12), 0xffd45a, [0, 0, 0], 14], ...[0, 1, 2, 3].flatMap(i => { const a = i * Math.PI / 2, q = (r, o) => [-0, Math.cos(a) * r - Math.sin(a) * o, Math.sin(a) * r + Math.cos(a) * o]; return [[roundBox(6, 180, 8, 2, 1), 0x8a5a38, q(90, 0), 1, [a, 0, 0]], [roundBox(4, 128, 38, 2, 1), 0xfffaf0, q(112, 20), 1, [a, 0, 0]]]; })), wood); sails.position.set(-94, 0, 268); mill.add(sails); }
  if (K.clouds) mound.push(K.clouds({ root, at, srnd }));
  else { const c = bake([blob(120, 18, .04), 0xffffff], [blob(88, 16, .04), 0xffffff, [115, 20, -20]], [blob(80, 16, .04), 0xffffff, [-110, -10, -22]], [blob(64, 14, .04), 0xffffff, [40, 30, 62]], [blob(54, 12, .04), 0xffffff, [190, 0, -40]]), m = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9ab8d8, emissiveIntensity: .42, fog: false }), im = new THREE.InstancedMesh(c, m, 16); im.frustumCulled = false;
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU + srnd(.3), r = 2900 + srnd(900); im.setMatrixAt(i, at(Math.cos(a) * r, Math.sin(a) * r, 620 + srnd(760), [1.2 + srnd(1.1), .9 + srnd(.5), .55 + srnd(.3)], a + Math.PI / 2)); } root.add(im); mound.push(im); }
  const sky = new THREE.Mesh(new THREE.SphereGeometry(5200, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { blind: { value: 0 } }, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: K.sky ?? 'varying vec3 d; uniform float blind; void main(){ vec3 v=normalize(d); vec3 c=mix(vec3(.83,.95,1.),vec3(.45,.78,1.),smoothstep(-.02,.28,v.z)); c=mix(c,vec3(.20,.52,.95),smoothstep(.2,.9,v.z)); float s=max(dot(v,normalize(vec3(-.42,-.52,.62))),0.); c+=vec3(1.,.85,.55)*(pow(s,260.)*1.2+pow(s,8.)*.16); gl_FragColor=vec4(mix(c,vec3(.93,.91,.97),blind),1.); }' }));
  sky.renderOrder = -1; root.add(sky);
  const fog = new THREE.Fog(K.haze ?? 0xcfeeff, 1500, 5200), mist = new THREE.Fog(0xece8f6, 90, 620);

  /* things that move */
  const tools = { gun: gunGeo(), mallet: malletGeo() }, view = { fox: new FoxKind(root, 'fox', toy, tools, true, ink), blackfox: new FoxKind(root, 'blackfox', toy, tools, true, ink) };
  const hens = Object.fromEntries(Object.keys(HEN).map(k => [k, pool(root, (K.henGeo ?? henGeo)(k), k === 'gold' ? soft({ roughness: .35, metalness: .15, emissive: 0x7a4a00, emissiveIntensity: .35 }) : toy, 70)]));
  const wings = pool(root, bake([ball(16, 10), 0xffffff, [-1.5, 0, -5], [8.5, 2.3, 7]]), toy, 260, false), feet = pool(root, bake(...[1, -1].map(s => [rod(1.1, 1.1, 9, 8), 0xff9a1a, [0, 0, -4.5]]).slice(0, 1), [ball(10, 6), 0xff9a1a, [2.2, 0, -9], [4.4, 3.4, 1.2]]), toy, 260, false);
  const cg = crateGeo(isTouch), crates = pool(root, cg, wood, 60); crates.m.receiveShadow = true; const chips = pool(root, bake([roundBox(22, 7, 4, 1.4, 1), 0xffffff]), wood, 140); const bits = [];
  const tree = (K.treeGeo ?? treeGeo)(22), trees = [0, 1, 2].map(() => { const g = new THREE.Group(), t = new THREE.Mesh(tree.trunk, wood), l = new THREE.Mesh(tree.leaves, soft({ roughness: .9, transparent: false }, .2)); t.castShadow = l.castShadow = t.receiveShadow = true; g.add(t, l); g.leaves = l; g.line = ink?.mesh(l); ink?.mesh(t); g.wob = 0; root.add(g); return g; });
  const orbs = Array.from({ length: 12 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); s.visible = false; root.add(s); return s; }), orbT = Object.fromEntries([1, 2, 3, 4, 5].map(t => [t, orbTex(t, K.line)]));
  const outline = new THREE.Mesh(roundBox(67, 67, 55, 5, 3), new THREE.MeshBasicMaterial({ color: 0xfff07a, side: THREE.BackSide, fog: false })); outline.visible = false; root.add(outline);
  const glow = new THREE.Mesh(ball(28, 20), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { c: { value: C(0xffffff) }, k: { value: 0 } }, vertexShader: 'varying float f; void main(){ vec4 p=modelViewMatrix*vec4(position,1.); f=1.-abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz))); gl_Position=projectionMatrix*p; }', fragmentShader: 'varying float f; uniform vec3 c; uniform float k; void main(){ gl_FragColor=vec4(c*(pow(f,2.2)*.95+.07)*k,1.); }' })); root.add(glow);
  const stars = new Pool(root, bake([ball(10, 8), 0xffe14a]), new THREE.MeshBasicMaterial({ vertexColors: true }), 5, false);
  const tag = Object.fromEntries([['fox', 'Fedor', '#e8641a'], ['blackfox', 'Bedros', '#4b4f78'], ['you', 'You', '#1fa34a']].map(([k, t, c]) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tagTex(t, c, K.font), transparent: true, depthWrite: false, depthTest: k !== 'you' })); s.scale.set(74, 27.7, 1); s.visible = false; root.add(s); return [k, s]; }));

  /* soft puffs, sparks and confetti */
  const MAX = 420, pts = [], pg = new THREE.BufferGeometry(), A = { position: 3, col: 3, info: 3 }; for (const k in A) pg.setAttribute(k, new THREE.BufferAttribute(new Float32Array(MAX * A[k]), A[k]));
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { h: { value: 600 } }, vertexShader: 'attribute vec3 col, info; varying vec3 c; varying vec3 i; uniform float h; void main(){ c=col; i=info; vec4 p=modelViewMatrix*vec4(position,1.); gl_PointSize=min(h*info.x/-p.z, 220.); gl_Position=projectionMatrix*p; }',
    fragmentShader: K.puff ?? 'varying vec3 c,i; void main(){ vec2 u=gl_PointCoord*2.-1.; if(i.z>1.5){ float a=i.z; float s=sin(a),k=cos(a); u=mat2(k,s,-s,k)*u; if(abs(u.x)>.75||abs(u.y)>.42) discard; gl_FragColor=vec4(c,i.y); return; } float r=length(u); float a=smoothstep(1.,mix(.72,.1,i.z),r)*i.y; gl_FragColor=vec4(c*(1.-.16*smoothstep(-.4,1.,u.y)*(1.-i.z)),a); }' });
  const puffs = new THREE.Points(pg, pm); puffs.frustumCulled = false; puffs.renderOrder = 5; root.add(puffs);
  // kind: 0 soft ball, 1 glow, 2 or more a turning paper scrap
  const puff = (x, y, z, col, o) => { if (pts.length >= MAX) pts.shift(); const c = C(col).convertLinearToSRGB(); pts.push({ x, y, z, vx: 0, vy: 0, vz: 0, g: 0, drag: 2, size: 30, grow: 0, life: .6, t: 0, a: .9, kind: 0, r: c.r, gr: c.g, b: c.b, ...o }); };
  const ringOf = (n, p, f) => { for (let i = 0; i < n; i++) { const a = i / n * TAU + rnd(.6); f(Math.cos(a), Math.sin(a), p); } };
  let shake = 0, youT = 0, hitstop = 0, wasPow = 0;
  const poof = (p, z, n, size, cols, sp = 120, life = .45) => ringOf(n, p, (x, y) => puff(p.x + x * 14, p.y + y * 14, z + rnd(24), cols[rnd(cols.length) | 0], { vx: x * sp * (.5 + rnd(.7)), vy: y * sp * (.5 + rnd(.7)), vz: 20 + rnd(90), drag: 4, size: size * (.6 + rnd(.7)), grow: 26, life: life + rnd(life * .8) }));
  const fx = {
    burst({ kind, p, n }) { if (kind === 'fire') { poof(p, p.z + 12, 16, 60, [0xffd23a, 0xff8a1f, 0xff4d2e, 0x5a4a6a], 190); shake = Math.max(shake, 9); } else if (n < 60) poof(p, p.z, Math.max(5, n / 4 | 0), 34, [0xffffff, 0xf3ead8, 0xe6f3ff]); },
    crate({ p, mine, dir }) {
      const x = p.x + 6.3, y = p.y + 3.5, z = p.z + height(p.x, p.y) - ground(p.x, p.y); poof({ x, y }, z + 14, 12, 46, [0xfff4dc, 0xf1d7a8, 0xe5c48c], 170, .28); if (mine) shake = Math.max(shake, 5);
      for (let i = 0; i < 16; i++) { const a = i % 4 ? dir + rnd(2.4) - 1.2 : rnd(TAU), v = 90 + rnd(170); if (bits.length >= 140) bits.shift(); bits.push({ x: x + rnd(44) - 22, y: y + rnd(44) - 22, z: z + 8 + rnd(40), vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 110 + rnd(150), a: rnd(6), b: rnd(6), s: rnd(20) - 10, k: .6 + rnd(.75), t: .8 + rnd(.35), c: C([0xf0b56c, 0xc97a34, 0xe09a4e, 0x8a4d1e][i % 4]) }); }
    },
    catch({ p, kind, mine }) { const k = kind === 'black' ? [0x4b3d6e, 0xff4a5c] : kind === 'gold' ? [0xffe27a, 0xffc021] : kind === 'red' ? [0xff9a6a, 0xffd0b0] : [0xffffff, 0xdff2ff]; ringOf(mine ? 12 : 5, p, (x, y) => puff(p.x, p.y, p.z + 6, k[rnd(2) | 0], { vx: x * 130, vy: y * 130, vz: 60 + rnd(120), g: 260, size: kind === 'gold' ? 26 : 15, life: .55, kind: kind === 'gold' ? 1 : 0 })); if (mine) view[me].squash = .6; if (mine && kind === 'black') shake = 9; },
    shot({ p }) { view[me].squash = -.4; const a = view[me].root.rotation.z; poof({ x: p.x + Math.cos(a) * 52, y: p.y + Math.sin(a) * 52 }, p.z - 14, 6, 20, [0xffffff, 0xffe9a0], 80); }, tree({ i }) { if (trees[i]) trees[i].wob = 1; ringOf(12, trees[i]?.position || V(), (x, y, p) => puff(p.x + x * 50, p.y + y * 50, p.z + 170 + rnd(50), [0x74cf4a, 0x2f9e44, 0xb6ec62][rnd(3) | 0], { vx: x * 40, vy: y * 40, g: 90, size: 14, life: 1.1, kind: 2 + rnd(6) })); },
    rival({ p }) { shake = 6; ringOf(16, p, (x, y) => puff(p.x, p.y, p.z + 20, [0xffe14a, 0xffffff, 0xff8a3a][rnd(3) | 0], { vx: x * 220, vy: y * 220, vz: rnd(200), g: 300, size: 24, life: .6, kind: 1 })); },
    power({ type }) { const p = player.value; ringOf(18, p, (x, y) => puff(p.x + x * 20, p.y + y * 20, p.z + 10, C(ORB[type].c), { vx: x * 90, vy: y * 90, vz: 120 + rnd(120), size: 28, life: .7, kind: 1 })); },
    confetti() { const p = player.value; for (let i = 0; i < 5; i++) puff(p.x + rnd(420) - 210, p.y + rnd(420) - 210, p.z + 260, [0xff5a6e, 0xffd23a, 0x3ac7ff, 0x7ee05a, 0xb98bff][rnd(5) | 0], { vx: rnd(60) - 30, vy: rnd(60) - 30, vz: -20, g: 60, drag: .8, size: 17, life: 3, kind: 2 + rnd(6), a: 1 }); }
  };
  if (K.extras) { extra = K.extras({ root, time, player, isTouch, blind: sky.material.uniforms.blind }); for (const k in extra.fx) { const f = fx[k]; fx[k] = d => { f?.(d); extra.fx[k](d); }; } } // a style's own effects come on top
  let me = 'fox', him = 'blackfox', dust = 0;
  const lift = p => height(p.x, p.y) - ground(p.x, p.y), M = new THREE.Matrix4(), W = new THREE.Matrix4();
  const pop = e => e.a >= 100 || !e.own ? 1 : back(clamp(e.a / 100, 0, 1));
  function hen(k, dt) {
    const p = k.position, z = p.z + lift(p), walk = k.mode === 'walk', kind = k.kind || 'white', pulled = k.pulled > 0, ph = (k.ph = (k.ph ?? rnd(9)) + dt * (walk ? pulled ? 34 : 15 : 30)), s = 1.08 * pop(k) * (walk ? k.scale.x / .8 : 1), yaw = k.rotation.z - Math.PI / 2;
    M.copy(at(p.x, p.y, z + (walk && !pulled ? Math.abs(Math.sin(ph)) * 3 : 0) + 1.5, [s * (pulled ? 1.18 : 1), s * (pulled ? .9 : 1), s * (pulled ? .9 : 1)], yaw, walk ? Math.sin(ph * 2) * .05 : k.vz === undefined ? -.25 : -.15 - .3 * clamp(k.vz / 280, -.8, 1), walk ? Math.sin(ph) * .1 : 0)); hens[kind].add(M);
    const c = C(HEN[kind].w), flap = walk && !pulled ? .12 + Math.max(0, Math.sin(ph * .13)) * .15 : 1.1 + Math.sin(ph) * .8;
    for (const i of [1, -1]) { wings.add(W.multiplyMatrices(M, at(-1, 11.5 * i, 5, 1, 0, 0, i * flap)), c); feet.add(W.multiplyMatrices(M, at(0, 5 * i, -8, 1, 0, walk ? Math.sin(ph) * .8 * i : .7))); }
  }
  let focus = 0; const eyeAt = V(), eyeTo = V(), tmp = V();
  return {
    root, fog, mist, height, fx, view, sky, get shake() { return shake; }, kick(v) { shake = Math.max(shake, v); }, nozzle: [40, 11, -10], begin() { youT = 3.5; pts.length = bits.length = 0; shake = 0; }, setFocus(n) { focus = n; },
    layout(h) { pm.uniforms.h.value = h; ink?.layout(h); },
    update(dt, S, state, mode) {
      me = mode === 1 ? 'fox' : 'blackfox'; him = mode === 1 ? 'blackfox' : 'fox'; time.value += dt; const m = S.me, p = m.position, z = p.z + lift(p) - 43, menu = state === 'title' || state === 'player' || state === 'story', over = state === 'end', won = S.total > S.cpu; player.value.set(p.x, p.y, z);
      // the two foxes
      const gun = S.weapon === 'gun'; view[me].pose(dt, p.x, p.y, z, m.pan, menu ? { act: focus === mode ? 'win' : 'stand', hold: false, grow: state === 'story' && focus !== mode ? 0 : 1 } : over ? { act: won ? 'win' : 'sad' } : { act: S.act === 'hit' ? 'hit' : 'stand', swing: S.anim / 45, gun, vac: m.vac });
      const r = S.rival, q = r.position, rz = q.z + lift(q) - 43, out = !r.visible, dz = r.hit && !out;
      view[him].pose(dt, q.x, q.y, rz, r.rotation.z / RAD, { act: menu ? focus && focus !== mode ? 'win' : 'stand' : over ? won ? 'sad' : 'win' : dz ? 'dizzy' : r.act === 'hit' ? 'hit' : 'stand', swing: r.anim / 45, gun: !!r.vac, vac: r.vac, hold: !menu, grow: out || (state === 'story' && focus === mode) ? 0 : dz ? .15 + .85 * clamp(r.a / 60, 0, 1) : 1 });
      stars.start(); if (dz) for (let i = 0; i < 5; i++) { const a = time.value * 7 + i / 5 * TAU; stars.add(at(q.x + Math.cos(a) * 26, q.y + Math.sin(a) * 26, rz + 100 + Math.sin(a * 2) * 4, 3.6)); } stars.end();
      tag[him].visible = !menu && !over && !out && sky.position.distanceTo(q) > 270; tag[him].position.set(q.x, q.y, rz + 124); tag[me].visible = false; youT -= dt; tag.you.visible = !menu && !over && youT > 0; tag.you.position.set(p.x, p.y, z + 124 + Math.sin(time.value * 5) * 4);
      if (view[me].v > 260 && (dust -= dt) < 0 && !menu) { dust = .05; const a = m.pan * RAD; puff(p.x - Math.cos(a) * 14 + rnd(10) - 5, p.y - Math.sin(a) * 14 + rnd(10) - 5, z + 5, S.power === 1 ? 0x9dffb4 : 0xf4ead2, { vz: 26, size: 20, grow: 40, life: .42, a: .6 }); }
      const pw = !menu && !over ? S.power : 0; glow.material.uniforms.k.value = damp(glow.material.uniforms.k.value, pw && pw !== 2 ? .75 + Math.sin(time.value * 9) * .2 : 0, 8, dt); if (pw) glow.material.uniforms.c.value.set(ORB[pw].c); glow.visible = glow.material.uniforms.k.value > .02; glow.position.set(p.x, p.y, z + 44); glow.scale.set(46, 46, 58);
      // chickens, the four that fly out of a booby trap, and a shot
      for (const k in hens) hens[k].start(); wings.start(); feet.start(); for (const k of S.chix) hen(k, dt); for (const b of S.fly) { b.kind = 'black'; b.mode = 'fly'; hen(b, dt); }
      if (S.shot) { S.shot.mode = 'fly'; hen(S.shot, dt); if (dt) puff(S.shot.position.x, S.shot.position.y, S.shot.position.z + lift(S.shot.position), 0xffffff, { size: 22, grow: -20, life: .3, a: .6 }); } for (const k in hens) hens[k].end(); wings.end(); feet.end();
      // crates, with an outline on the one the mallet would reach
      let best = null, bd = 24; const hx = p.x + Math.cos(m.pan * RAD) * 26, hy = p.y + Math.sin(m.pan * RAD) * 26; crates.start();
      for (const c of S.crates) { if (c.going) continue; const cp = c.position; crates.add(at(cp.x + 6.3, cp.y + 3.5, cp.z + lift(cp), c.a >= 100 ? 1 : back(clamp(c.a / 100, .01, 1)))); const d = boxDist(c, hx, hy); if (d < bd && Math.abs(cp.z + 25 - p.z) < 75) { bd = d; best = c; } } crates.end();
      outline.visible = !!best && state === 'play'; if (best) outline.position.set(best.position.x + 6.3, best.position.y + 3.5, best.position.z + lift(best.position) + 25);
      S.trees.forEach((t, i) => { const g = trees[i]; g.position.copy(t.position); g.position.z += lift(t.position); g.wob = damp(g.wob, 0, 2.5, dt); g.rotation.set(Math.sin(time.value * 1.1 + i) * .012 + Math.sin(time.value * 26) * .05 * g.wob, Math.cos(time.value * .9 + i) * .012, i * 2.1); });
      orbs.forEach((s, i) => { const o = S.orbs[i]; s.visible = !!o; if (!o) return; s.material.map !== orbT[o.type] && (s.material.map = orbT[o.type], s.material.needsUpdate = true); const k = (o.taken ? 1 + (1 - clamp(o.a / 100, 0, 1)) * .8 : clamp(o.a / 100, .01, 1)) * 74; s.material.opacity = o.taken ? clamp(o.a / 100, 0, 1) : 1; s.scale.set(k, k, 1); s.position.set(o.position.x, o.position.y, o.position.z + lift(o.position) + Math.sin(time.value * 3 + i) * 6 + 4); });
      // splinters and puffs
      chips.start(); for (let i = bits.length - 1; i >= 0; i--) { const b = bits[i]; if ((b.t -= dt) <= 0) { bits.splice(i, 1); continue; } const g = height(b.x, b.y) + 2; b.vz -= 900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.z < g) { b.z = g; if (b.vz < -90) { b.vz *= -.3; b.vx *= .55; b.vy *= .55; b.s *= .5; } else { b.vz = b.s = 0; b.vx = damp(b.vx, 0, 12, dt); b.vy = damp(b.vy, 0, 12, dt); b.b = damp(b.b, Math.round(b.b / Math.PI) * Math.PI, 18, dt); } } b.a += b.s * dt; b.b += b.s * .7 * dt; chips.add(at(b.x, b.y, b.z, b.k * Math.min(1, b.t * 5), b.a, b.b), b.c); } chips.end();
      if (over && won) fx.confetti(); const a = pg.attributes; let n = 0;
      for (let i = pts.length - 1; i >= 0; i--) { const e = pts[i]; if ((e.t += dt) >= e.life) { pts.splice(i, 1); continue; } const d = Math.exp(-e.drag * dt); e.vx *= d; e.vy *= d; e.vz = e.vz * d - e.g * dt; e.x += e.vx * dt; e.y += e.vy * dt; e.z += e.vz * dt; e.size = Math.max(1, e.size + e.grow * dt); const u = e.t / e.life; a.position.setXYZ(n, e.x, e.y, e.z); a.col.setXYZ(n, e.r, e.gr, e.b); a.info.setXYZ(n, e.size, e.a * (1 - u * u), e.kind >= 2 ? e.kind + e.t * 5 : e.kind); n++; }
      pg.setDrawRange(0, n); for (const k in A) a[k].needsUpdate = true;
      shake = Math.max(0, damp(shake, 0, 7, dt) - dt * 2); if (sails) sails.rotation.x = time.value * .5; mound[0].rotation.z = time.value * .004; extra?.update(dt, { S, state, runner: view[me] });
    },
    // the camera behind the menus: both foxes up close, or the one that was picked
    menuCamera(cam, dt, S, state, mode, port) {
      const p = S.me.position, q = S.rival.position, mid = tmp.copy(p).add(q).multiplyScalar(.5), z = height(mid.x, mid.y), solo = state === 'story' ? (mode === 1 ? p : q) : mid, a = -90 * RAD + Math.sin(time.value * .25) * .16, d = state === 'story' ? (port ? 270 : 200) : port ? 265 : 235;
      eyeTo.set(solo.x, solo.y, z + 46); const to = V(solo.x + Math.cos(a) * d, solo.y + Math.sin(a) * d, Math.max(z + 74, height(solo.x + Math.cos(a) * d, solo.y + Math.sin(a) * d) + 34));
      if (!dt || eyeAt.distanceTo(to) > 700) eyeAt.copy(to); else eyeAt.lerp(to, 1 - Math.exp(-4 * dt)); cam.position.copy(eyeAt); cam.lookAt(eyeTo); sky.position.copy(cam.position); return eyeTo;
    },
    fadeTrees(cam, p) { for (const g of trees) { const x = cam.position.x, y = cam.position.y, dx = p.x - x, dy = p.y - y, l2 = dx * dx + dy * dy, u = clamp(((g.position.x - x) * dx + (g.position.y - y) * dy) / l2, 0, 1), d = Math.hypot(x + dx * u - g.position.x, y + dy * u - g.position.y), hide = d < 95 && u < .93 && cam.position.z < g.position.z + 330, m = g.leaves.material; g.op = damp(g.op ?? 1, hide ? .22 : 1, 8, .033); if ((g.op < .98) !== m.transparent) { m.transparent = g.op < .98; m.depthWrite = !m.transparent; m.needsUpdate = true; } m.opacity = m.transparent ? g.op : 1; if (g.line) g.line.visible = !m.transparent; } },
    // a small picture of a fox, a chicken or a crate for the menus, drawn once
    portrait(canvas, what, bg) {
      const s = new THREE.Scene(), c = new THREE.PerspectiveCamera(26, 1, 1, 900), sun = new THREE.DirectionalLight(0xfff2dc, 2.6), old = renderer.getSize(new THREE.Vector2()), pr = renderer.getPixelRatio(), n = canvas.width; c.up.set(0, 0, 1); sun.position.set(80, 60, 130); s.add(sun, new THREE.HemisphereLight(0xffffff, 0xffc89a, 2.2)); if (bg) s.background = C(bg); K.portraitLight?.(s, sun); ink?.layout(n / (2 * Math.tan(13 * RAD)), .6);
      if (LOOK[what]) { const f = new FoxKind(s, what, toy, tools, false, ink); f.pose(0, 0, 0, 0, 0, { act: 'stand' }); f.mallet.visible = f.gun.visible = f.armR.visible = f.armL.visible = false; f.root.rotation.z = -.32; c.position.set(172, 0, 78); c.lookAt(0, 0, 66); }
      else if (what === 'crate') { const m = new THREE.Mesh(cg, wood); m.rotation.z = .6; s.add(m); c.position.set(190, 0, 100); c.lookAt(0, 0, 22); }
      else { const g = new THREE.Group(), b = new THREE.Mesh(hens[what].m.geometry, hens[what].m.material), w = C(HEN[what].w); g.add(b); ink?.mesh(b); for (const i of [1, -1]) { const o = new THREE.Mesh(wings.m.geometry, soft({ color: w })); o.position.set(-1, 11.5 * i, 5); o.rotation.x = i * .15; const l = new THREE.Mesh(feet.m.geometry, toy); l.position.set(0, 5 * i, -8); g.add(o, l); ink?.mesh(o); ink?.mesh(l); } g.rotation.z = -.55; s.add(g); c.position.set(112, 0, 22); c.lookAt(0, 0, 3); }
      const x = canvas.getContext('2d'); renderer.setPixelRatio(1); renderer.setSize(n, n, false); renderer.render(s, c); x.drawImage(renderer.domElement, 0, 0, n, n); renderer.setPixelRatio(pr); renderer.setSize(old.x, old.y, false); ink?.layout(pm.uniforms.h.value);
    }
  };
}
