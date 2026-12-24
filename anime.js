// The Anime look: ink outlines, flat two-tone shading, drawn faces, cherry blossoms, Mount Fuji and manga sound words.
// It is a style for createModern in modern.js, so the scene, the movement and all the rules stay shared.
import * as THREE from './lib/three.module.js';
import { Fox, TAU, RAD, V, C, back, damp, mix, step01, rnd, clamp, sq, bake, ball, rod, pill, roundBox, tube, blob, canvasTex, noise } from './modern.js';
const INK = '#24143a', FONT = '"Reggae One"', calm = matchMedia('(prefers-reduced-motion:reduce)'), small = matchMedia('(pointer:coarse)').matches; // small: phones get lighter shapes

/* ---------- cel shading and ink ---------- */
const steps = new THREE.DataTexture(new Uint8Array([0, 0, 0, 255, 255, 255, 255, 255]), 8, 1, THREE.RedFormat); steps.minFilter = steps.magFilter = THREE.NearestFilter; steps.needsUpdate = true;
function cel({ roughness, metalness, ...o } = {}, rim = .3) { // light or shade and nothing in between, with a hard bright edge on the lit side
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: steps, ...o });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', `float edgeK = step(.66, 1. - saturate(dot(normal, normalize(vViewPosition)))) * step(.15, normal.y); outgoingLight += edgeK * ${rim.toFixed(2)} * (diffuseColor.rgb * .6 + .25);\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'cel' + rim; return m;
}
// Every inked shape is drawn a second time, inside out and slightly fatter, in one dark colour.
function createInk() {
  const line = max => new THREE.ShaderMaterial({ side: THREE.BackSide, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), h: { value: 900 }, px: { value: 2.6 }, max: { value: max }, ink: { value: C(INK) } },
    vertexShader: `#include <common>
      #include <fog_pars_vertex>
      attribute float thin; uniform float h, px, max;
      void main(){ vec4 p = vec4(position, 1.); vec3 n = normal;
      #ifdef USE_INSTANCING
        p = instanceMatrix * p; n = mat3(instanceMatrix) * n;
      #endif
        vec4 mvPosition = modelViewMatrix * p; mvPosition.xyz += normalize(normalMatrix * n) * min(px * -mvPosition.z / h, max) * (1. - thin); gl_Position = projectionMatrix * mvPosition;
        #include <fog_vertex>
      }`,
    fragmentShader: `#include <common>
      #include <fog_pars_fragment>
      uniform vec3 ink; void main(){ gl_FragColor = vec4(ink, 1.);
        #include <colorspace_fragment>
        #include <fog_fragment>
      }` });
  const m = line(1.5), add = (o, k) => { k.frustumCulled = o.frustumCulled; o.add(k); return k; };
  const instanced = o => { const k = new THREE.InstancedMesh(o.geometry, m, o.instanceMatrix.count); k.instanceMatrix = o.instanceMatrix; k.count = o.count; k.frustumCulled = false; o.parent.add(k); return k; };
  return { mesh: o => add(o, new THREE.Mesh(o.geometry, m)), instanced, pool(p) { p.line = instanced(p.m); }, layout(h, k = 1) { m.uniforms.h.value = h; m.uniforms.px.value = 2.6 * k * Math.max(1, h / 1100); } }; // h: pixels per unit at distance 1
}

/* ---------- foxes ---------- */
const CAST = {
  fox: { fur: '#ff8526', deep: '#e25a12', face: '#fff6e6', sock: '#5a2620', coat: '#2f6bf0', trim: '#ffffff', scarf: '#ff2f4e', scarf2: '#c9143a', iris: ['#0b5a58', '#18b89a', '#a6ffd6'], mark: '#e0252f', tank: '#ffd23a' },
  blackfox: { fur: '#454a80', deep: '#2c2f5c', face: '#e3e0fa', sock: '#1d1a3a', coat: '#c8213f', trim: '#ffd34d', scarf: '#8f4dff', scarf2: '#5f27c9', iris: ['#6b0b22', '#f0314b', '#ffc46b'], mark: '#ffcf3f', tank: '#c9cfe6' } };
const faces = {};
function face(name, mood) { // painted flat, seen from the front; 0,0 is the middle of the head, 100 its half width
  return faces[name + mood] ||= canvasTex(512, 512, x => {
    const k = CAST[name]; x.fillStyle = k.fur; x.fillRect(0, 0, 512, 512); x.translate(256, 256); x.scale(2.56, 2.56); x.lineCap = x.lineJoin = 'round';
    // the pale lower face, with fur tips on the cheeks
    x.fillStyle = k.face; x.beginPath(); x.moveTo(0, -14); x.quadraticCurveTo(-14, -4, -26, -20); x.quadraticCurveTo(-44, -40, -66, -22); x.lineTo(-74, -8); x.lineTo(-92, -4); x.lineTo(-84, 10); x.lineTo(-104, 24); x.lineTo(-104, 104); x.lineTo(104, 104); x.lineTo(104, 24); x.lineTo(84, 10); x.lineTo(92, -4); x.lineTo(74, -8); x.lineTo(66, -22); x.quadraticCurveTo(44, -40, 26, -20); x.quadraticCurveTo(14, -4, 0, -14); x.fill();
    x.fillStyle = k.mark; for (const [a, h] of [[-.42, 17], [0, 24], [.42, 17]]) { x.save(); x.translate(0, -44); x.rotate(a); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(-7, -h * .5, 0, -h); x.quadraticCurveTo(7, -h * .5, 0, 0); x.fill(); x.restore(); }
    for (const s of [-1, 1]) {
      x.save(); x.translate(41 * s, 0); x.scale(s, 1); // drawn once, mirrored for the other side; +x is outwards
      x.fillStyle = '#ff7f8e88'; x.beginPath(); x.ellipse(18, 34, 15, 8, 0, 0, TAU); x.fill(); x.strokeStyle = '#f0485f'; x.lineWidth = 2; for (const q of [10, 17, 24]) { x.beginPath(); x.moveTo(q + 2, 30); x.lineTo(q - 2, 38); x.stroke(); }
      x.strokeStyle = INK; x.fillStyle = INK;
      if (mood === 'shut' || mood === 'happy') { x.lineWidth = 6.5; x.beginPath(); if (mood === 'happy') { x.moveTo(-20, 12); x.quadraticCurveTo(0, -24, 21, 12); } else { x.moveTo(-20, 6); x.quadraticCurveTo(0, 20, 21, 4); } x.stroke(); }
      else if (mood === 'dizzy') { x.lineWidth = 5; x.beginPath(); for (let a = 0; a < 17; a += .3) x.lineTo(Math.cos(a) * a * 1.25, Math.sin(a) * a * 1.4); x.stroke(); }
      else {
        const lid = mood === 'fierce' ? -12 : mood === 'sad' ? -14 : -30, eye = () => { x.beginPath(); x.moveTo(-18, mood === 'fierce' ? -4 : mood === 'sad' ? -18 : -14); x.quadraticCurveTo(-2, lid - 8, 21, mood === 'fierce' ? -24 : mood === 'sad' ? -4 : -17); x.quadraticCurveTo(23, 14, 12, 24); x.quadraticCurveTo(0, 30, -11, 24); x.quadraticCurveTo(-20, 12, -18, -14); x.closePath(); };
        x.save(); eye(); x.fillStyle = '#fff'; x.fill(); x.clip(); const g = x.createLinearGradient(0, -28, 0, 27); g.addColorStop(0, k.iris[0]); g.addColorStop(.42, k.iris[0]); g.addColorStop(.43, k.iris[1]); g.addColorStop(.75, k.iris[1]); g.addColorStop(.76, k.iris[2]); g.addColorStop(1, k.iris[2]);
        x.fillStyle = g; x.strokeStyle = INK; x.lineWidth = 3; x.beginPath(); x.ellipse(0, -1, 15.5, 26, 0, 0, TAU); x.fill(); x.stroke(); x.fillStyle = INK; x.beginPath(); x.ellipse(0, -2, 6.5, 12, 0, 0, TAU); x.fill();
        x.fillStyle = '#fff'; x.beginPath(); x.ellipse(-6 * s, -13, 6, 8, 0, 0, TAU); x.fill(); x.beginPath(); x.ellipse(7 * s, 11, 3.2, 4.4, 0, 0, TAU); x.fill(); x.restore();
        x.save(); eye(); x.strokeStyle = INK; x.lineWidth = 2.6; x.stroke(); x.restore(); x.lineWidth = 7; x.beginPath(); const [a, b] = mood === 'fierce' ? [-4, -25] : mood === 'sad' ? [-18, -5] : [-14, -18]; x.moveTo(-19, a); x.quadraticCurveTo(-2, lid - 9, 22, b); x.lineTo(30, b - 5); x.stroke();
        if (mood === 'sad') { x.fillStyle = '#7fd4ff'; x.strokeStyle = '#2f8fd8'; x.lineWidth = 2; x.beginPath(); x.moveTo(10, 24); x.quadraticCurveTo(0, 42, 10, 45); x.quadraticCurveTo(20, 42, 10, 24); x.fill(); x.stroke(); }
      }
      x.strokeStyle = k.sock; x.lineWidth = 6; x.beginPath(); if (mood === 'fierce') { x.moveTo(-17, -24); x.lineTo(24, -44); } else if (mood === 'sad' || mood === 'dizzy') { x.moveTo(-13, -45); x.quadraticCurveTo(4, -44, 20, -32); } else { x.moveTo(-9, -45); x.quadraticCurveTo(4, -54, 20, -45); } x.stroke(); x.restore();
    } });
}
const front = (() => { // the front half of a ball, with the picture projected straight onto it
  const n = 28, P = [], N = [], U = [], I = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const a = (i / n - .5) * Math.PI, b = (j / n - .5) * Math.PI, x = Math.cos(a) * Math.cos(b), y = Math.sin(a) * Math.cos(b), z = Math.sin(b); P.push(x * 20.15, y * 22.6, z * 18.6); const l = Math.hypot(x / 20, y / 22.5, z / 18.5); N.push(x / 20 / l, y / 22.5 / l, z / 18.5 / l); U.push(y * .5 + .5, z * .5 + .5); }
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; I.push(k, k + 1, k + n + 2, k, k + n + 2, k + n + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
})();
function foxParts(name) {
  const k = CAST[name], fur = C(k.fur), deep = C(k.deep), pale = C(k.face), sock = C(k.sock), coat = C(k.coat), S = ball(36, 24), s = ball(18, 12), spike = new THREE.ConeGeometry(1, 1, 14, 5).rotateX(Math.PI / 2);
  const ear = new THREE.ConeGeometry(1, 1, 22, 22).rotateX(Math.PI / 2); { const p = ear.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) + .5, r = Math.sqrt(Math.max(0, 1 - z ** 1.45)) / Math.max(1 - z, .001); if (z < .999) p.setXY(i, p.getX(i) * r, p.getY(i) * r); } ear.computeVertexNormals(); }
  const ears = side => [[ear, p => p.z > 43 ? sock : fur, [-3, 14 * side, 41], [6, 10, 30], [-.32 * side, -.08, 0]], [ear, 0xffa7a0, [1.2, 13.9 * side, 38.5], [3.6, 6, 20], [-.32 * side, -.08, 0], 1]];
  const tufts = side => [[spike, pale, [3, 21.5 * side, 13], [4.5, 5, 15], [-1.95 * side, 0, 0], .3], [spike, pale, [3, 19 * side, 7], [4, 4.5, 12], [-2.25 * side, 0, 0], .3]];
  const head = bake([S, k.fur, [0, 0, 19], [20, 22.5, 18.5]], [S, k.face, [15.5, 0, 10.2], [10.5, 7.6, 5.6], undefined, .45], [s, INK, [25.4, 0, 13], [2.6, 3.3, 2.4], undefined, 1], ...ears(1), ...ears(-1), ...tufts(1), ...tufts(-1),
    ...[[0, 0, 17, 1.0], [1, 6.5, 14, .8], [-1, -6.5, 14, .8]].map(([a, y, l, t]) => [spike, k.deep, [9 - Math.abs(a) * 2, y, 38.5], [4.2, 4.6, l], [-a * .5, t, 0], .2])); // a drawn-hair fringe
  const torso = bake([ball(small ? 72 : 110, small ? 44 : 64), p => { const open = p.z < 21 ? 0 : p.x - Math.abs(p.y) * .62; return open > 5.2 ? pale : open > 3.2 ? C(k.trim) : coat; }, [0, 0, 25], [13.5, 14.4, 17]], // a festival coat, open above the belt
    [new THREE.TorusGeometry(13.4, 2.4, 8, 32), k.trim, [0, 0, 21], [1, 1.06, 1.3]], [s, k.trim, [13, 3.5, 21], [3, 4.6, 3]], [s, k.trim, [13, -3.5, 21], [3, 4.6, 3]],
    [new THREE.TorusGeometry(11.4, 4.8, 12, 32), k.scarf, [0, 0, 39.5], [1, 1.05, .9]],
    [roundBox(15, 21, 24, 6, 3), k.tank, [-18, 0, 28]], [new THREE.TorusGeometry(7, 1.3, 8, 24), 0xffffff, [-25.7, 0, 29], 1, [0, Math.PI / 2, 0], 1], [s, k.scarf, [-25.2, 0, 29], [1.6, 4.6, 4.6], undefined, 1], [rod(3, 3, 7), 0x4a4670, [-18, 0, 42]], [s, 0x4a4670, [-18, 0, 45.5], [4.5, 4.5, 2.4]]);
  const arm = bake([pill(5.4, 9), p => p.z < -13.5 ? C(k.trim) : coat, [0, 0, -5.5], [1.08, 1.08, 1]], [s, k.fur, [0, 0, -15.5], [5.2, 4.9, 5.4]]), leg = bake([pill(5.4, 13), p => p.z > -7 ? fur : sock, [0, 0, -6.5]], [s, k.sock, [3.2, 0, -15.2], [8.4, 5.8, 4.8]]);
  const tg = tube([[0, 0, 0], [-13, 0, -2], [-28, 0, 7], [-38, 0, 26], [-34, 0, 50]], u => 3.5 + 12 * Math.sin(Math.min(1, u * 1.12) * Math.PI * .72) * (1 - u ** 5) - 3.2 * u ** 6, 60, 28);
  const tail = bake([tg, p => { const a = Math.atan2(p.y, p.x + 37); return p.z + p.x * .05 > 29 + 4.5 * Math.abs(((a * 7 / TAU + 9) % 1) * 2 - 1) ? pale : fur; }]); tail.computeVertexNormals();
  const ribbon = (dy, l, c) => { const g = tube([[0, 0, 0], [-l * .35, dy * .5, 2.5], [-l * .7, dy, -1.5], [-l, dy * 1.3, 2]], u => 3.4 + 1.8 * u, 22, 10), p = g.attributes.position, m = g.userData.curve, o = V(); for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 11) / 22; m.getPointAt(t, o); p.setZ(i, o.z + (p.getZ(i) - o.z) * .28); } g.computeVertexNormals(); return [g, c]; };
  return { head, torso, arm, leg, tail, flap: bake(ribbon(3, 44, k.scarf), ribbon(-7, 34, k.scarf2)) };
}
const skin = {}; const faceMat = name => skin[name] ||= cel({ vertexColors: false, map: face(name, 'open') });
const SMEAR = { vertexShader: 'varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader: `varying vec2 q; uniform float head, gone; void main(){ float r=length(q), a=(2.35-atan(q.y,q.x))/3.; float b=head-a; if(b<0.||a<gone||a<0.) discard; float w=1.-smoothstep(0.,.95,b); float mid=.8, d=abs(r-mid)/.2; if(d>w) discard; gl_FragColor=vec4(d>w*.62?vec3(.45,.86,1.):vec3(1.),1.); }` };
export class AnimeFox extends Fox {
  constructor(root, name, mat, tools, rich, ink) {
    super(root, name, mat, tools, rich, ink, foxParts(name)); this.name = name; this.mood = 'open';
    this.skin = rich ? faceMat(name).clone() : cel({ vertexColors: false, map: face(name, 'open') }); if (rich) for (const m of ['shut', 'happy', 'dizzy', 'fierce', 'sad']) this.skin.map = face(name, m); this.skin.map = face(name, 'open');
    const f = this.face = new THREE.Mesh(front, this.skin); f.position.z = 19; f.receiveShadow = false; this.head.add(f); this.head.scale.setScalar(1.08);
    const s = this.smear = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { head: { value: 0 }, gone: { value: 0 } }, ...SMEAR })); s.rotation.x = Math.PI / 2; s.position.set(6, -15, 36); s.scale.setScalar(64); s.visible = false; this.body.add(s);
  }
  pose(dt, x, y, z, pan, o = {}) {
    super.pose(dt, x, y, z, pan, o); const { act = 'stand', swing = 0 } = o;
    const mood = act === 'win' ? 'happy' : act === 'dizzy' || act === 'sad' ? act : act === 'hit' || o.vac ? 'fierce' : this.blink < .11 ? 'shut' : 'open'; if (mood !== this.mood) { this.mood = mood; this.skin.map = face(this.name, mood); }
    const t = act === 'hit' ? (swing - .19) / .3 : -1; this.smear.visible = t > 0 && t < 1; this.smear.material.uniforms.head.value = Math.min(1, t * 2.4); this.smear.material.uniforms.gone.value = clamp(t * 1.7 - .7, 0, 1);
    this.flap.rotation.z += Math.sin(this.t * 7) * .16; this.flap.rotation.x += Math.sin(this.t * 5) * .1;
  }
}

/* ---------- chickens and trees ---------- */
const HEN = { white: [0xffffff, 0xd9d6f2, INK], red: [0xf4603a, 0xb8301f, INK], gold: [0xffd42a, 0xf2960f, INK], black: [0x463a72, 0x2a2150, 0xff3355] };
function henGeo(kind) {
  const [b, w, e] = HEN[kind].map(C), s = ball(12, 8), evil = kind === 'black', red = 0xff2f45;
  return bake([ball(24, 16), p => p.z < -6 ? w : b, [0, 0, 0], [14.5, 13.2, 12.6]], [ball(20, 14), b, [7.5, 0, 12.5], [10.4, 10.4, 10.6]], ...[-1, 0, 1].map(i => [s, i ? w : b, [-14, i * 3.4, 8 - Math.abs(i) * 2], [5.6, 2.7, 8.6], [0, -.5, 0]]),
    ...[[12, 22, 2.8], [8, 24.4, 3.5], [4, 22.4, 2.8]].map(([x, z, r]) => [s, red, [x, 0, z], [r, 2, r * 1.2], undefined, .3]), [new THREE.ConeGeometry(2.8, 6.5, 12).rotateZ(-Math.PI / 2), 0xffb01a, [19.5, 0, 11.4], 1, undefined, .5], [s, red, [16.6, 0, 6.6], [1.8, 1.8, 2.8], undefined, .6],
    ...[1, -1].flatMap(i => [[s, e, [14.4, 6 * i, 14.2], [2.6, 2.5, 3.9], [0, 0, .35 * i], 1], [s, 0xffffff, [16.9, 6.1 * i, 15.8], [.6, 1, 1.3], undefined, 1], [s, 0xffffff, [16.9, 7.4 * i, 12.6], [.45, .6, .7], undefined, 1], ...(evil ? [[roundBox(6, 1.8, 2, .7), 0x140b26, [15.6, 6 * i, 18.6], 1, [0, .1, -.95 * i], 1]] : [[s, 0xff8fa0, [13.2, 8.8 * i, 9.6], [1.8, 1, 1.3], undefined, 1]])]));
}
const PINK = [0xf08ab4, 0xffb3d0, 0xffe0ec].map(C), PLAIN = [0xcfcfe0, 0xf0f0f6, 0xffffff].map(C);
function treeGeo(detail, far = false) { // cherry trees: clumps of blossom, each clump in three flat tones. The distant ones are white and get their colour per tree
  const pal = far ? PLAIN : PINK, bark = p => p.z < 20 ? C(0x4a2c48) : C(0x6b4358), L = [[0, 0, 214, 60], [54, 8, 178, 44], [-50, 22, 182, 46], [8, -54, 174, 45], [-16, 48, 210, 42], [26, -14, 250, 40], [-30, -24, 236, 34]];
  const trunk = bake([tube([[0, 0, -30], [0, 0, 20], [7, 2, 80], [-6, 0, 170]], u => 18 - 9 * Math.min(1, u * 1.8) + 14 * Math.max(0, .3 - u), 14, 12), bark], [tube([[4, 0, 85], [20, 4, 125], [46, 8, 168]], () => 5, 6, 8), bark], [tube([[3, 0, 95], [-16, 8, 130], [-42, 18, 170]], () => 4.5, 6, 8), bark]);
  const tone = r => (p, n) => { const k = n.z * .8 + (p.z - 200) / 170 + noise(p.x / 13 + 50, p.y / 13 + p.z / 17 + 50) * .55 - .2; return pal[k > .62 ? 2 : k > .02 ? 1 : 0]; };
  const leaves = bake(...L.map(([x, y, z, r]) => [blob(r, detail + (far || small ? 0 : 10), .1), tone(r), [x, y, z], [1, 1, .84]]),
    ...(far ? [] : L.flatMap(([x, y, z, r], i) => Array.from({ length: 9 }, (_, j) => { const a = j * 2.4 + i, u = Math.sin(j * 1.7 + i) * .7; return [ball(small ? 7 : 9, small ? 5 : 6), pal[1 + (j % 2)], [x + Math.cos(a) * r * Math.sqrt(1 - u * u), y + Math.sin(a) * r * Math.sqrt(1 - u * u), z + u * r * .84], 7 + j % 3 * 3]; }))));
  return { trunk, leaves };
}

/* ---------- far scenery ---------- */
function landmarks({ root, height }) {
  const mat = cel({}, .12), put = (g, x, y, z, s = 1, yaw = 0) => { const m = new THREE.Mesh(g, mat); m.position.set(x, y, height(x, y) + z); m.scale.setScalar(s); m.rotation.z = yaw; root.add(m); return m; }, red = 0xf0382c, dark = 0x2b1c3d;
  // torii: a shrine gate, repeated up the hill
  const beam = (w, d, h, lift, z, c) => { const g = roundBox(w, d, h, 3, 1).toNonIndexed(), q = new THREE.BoxGeometry(w, d, h, 24, 1, 1), p = q.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2); p.setZ(i, p.getZ(i) + lift * u * u * Math.abs(u)); p.setX(i, p.getX(i) + Math.sign(u) * (Math.abs(u) > .99 && p.getZ(i) > lift ? 8 : 0)); } q.computeVertexNormals(); g.dispose(); return [q, c, [0, 0, z]]; };
  const gate = bake(...[-1, 1].flatMap(s => [[rod(15, 12, 300, 20), red, [118 * s, 0, 140], 1, [0, -.045 * s, 0]], [rod(20, 20, 26, 20), dark, [124 * s, 0, 6]]]), beam(300, 20, 22, 0, 224, red), beam(350, 28, 22, 20, 288, red), beam(386, 38, 14, 24, 306, dark), [roundBox(34, 14, 46, 3), 0xffd34d, [0, 0, 256]], [roundBox(26, 17, 38, 3), dark, [0, 0, 256]]);
  for (let i = 0; i < 4; i++) put(gate, -330 - i * 30, 1900 + i * 160, -10, 1.15 - i * .05, .12);
  const lamp = bake([rod(26, 22, 14, 6), 0x9d9ab8, [0, 0, 7]], [rod(10, 9, 60, 10), 0xb9b6d0, [0, 0, 40]], [rod(12, 24, 12, 6), 0x9d9ab8, [0, 0, 74]], [roundBox(28, 28, 26, 3), 0xffe58a, [0, 0, 92]], ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [roundBox(6, 6, 28, 1), 0x9d9ab8, [13 * a, 13 * b, 92]]), [rod(32, 5, 20, 6), 0x7f7ca0, [0, 0, 115]], [ball(10, 8), 0x9d9ab8, [0, 0, 128], 6]);
  for (const [x, y] of [[-540, 1800], [-120, 1815], [-700, 1240], [250, 1240]]) put(lamp, x, y, -4, 1.15);
  // a five-storey pagoda
  const roof = r => { const g = new THREE.LatheGeometry([[0, 54], [r * .34, 40], [r * .62, 20], [r * .86, 6], [r * 1.06, 4], [r * 1.04, -3], [r * .5, -2]].reverse().map(p => new THREE.Vector2(...p)), 4).rotateX(Math.PI / 2).rotateZ(Math.PI / 4).toNonIndexed(); g.computeVertexNormals(); return g; };
  put(bake([roundBox(210, 210, 30, 4), 0xb9b6d0, [0, 0, 10]], ...[0, 1, 2, 3, 4].flatMap(i => { const w = 142 - i * 17, z = 24 + i * 92; return [[roundBox(w, w, 62, 3), 0xfff4e4, [0, 0, z + 30]], ...[-1, 0, 1].flatMap(k => [[roundBox(9, w + 6, 62, 2), red, [k * (w / 2 - 5), 0, z + 30]], [roundBox(w + 6, 9, 62, 2), red, [0, k * (w / 2 - 5), z + 30]]]), [roundBox(w + 8, w + 8, 9, 2), red, [0, 0, z + 4]], [roof(w * 1.12), 0x34507a, [0, 0, z + 64]]]; }), [rod(5, 2, 120, 10), 0xffcf3f, [0, 0, 540]], ...[0, 1, 2, 3, 4].map(i => [new THREE.TorusGeometry(12 - i * 1.5, 2.6, 6, 18), 0xffcf3f, [0, 0, 512 + i * 14]])), 1980, 420, -20, 1.25, .5);
}
let peak = null;
function clouds({ root, at, srnd }) { // piled-up summer clouds, and Mount Fuji behind them
  const L = [[0, 0, 0, 120], [112, 20, -18, 92], [-112, -10, -20, 88], [30, 20, 92, 92], [-52, 0, 70, 78], [92, 0, 74, 66], [200, 0, -42, 58], [-196, 0, -44, 54], [20, 0, 168, 58]];
  const c = bake(...L.map(([x, y, z, r]) => [blob(r, 16, .05), p => p.z < -34 ? C(0xc4d3f6) : C(0xffffff), [x, y, z]])), im = new THREE.InstancedMesh(c, cel({ fog: false }, 0), 15); im.frustumCulled = false;
  for (let i = 0; i < 15; i++) { const a = 1.5 + (i + srnd(.6)) / 15 * 5.6,  r = 3000 + srnd(900); /* the gap is for the mountain */ im.setMatrixAt(i, at(Math.cos(a) * r, Math.sin(a) * r, 430 + srnd(620), [1.5 + srnd(1.3), 1 + srnd(.5), .9 + srnd(.7)], a + Math.PI / 2)); } root.add(im);
  const n = 160, m = 44, P = [], K = [], I = [], c1 = new THREE.Color(), haze = C(0xd6ecff), rock = [C(0x5b78c4), C(0x4560ab)], snow = [C(0xffffff), C(0xcbd8f8)];
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const u = j / m, a = i / n * TAU, r = 130 + 2500 * u ** 1.55 * (1 + .03 * Math.sin(a * 9)), z = 1150 * (1 - u) + (j ? 0 : 14 * Math.sin(a * 5)); P.push(Math.cos(a) * r, Math.sin(a) * r, z);
    const zig = .27 + .11 * Math.abs(((a * 13 / TAU) % 1) * 2 - 1) + .05 * Math.sin(a * 7), side = Math.cos(a + .5) + .22 * Math.sin(a * 17 + u * 6) > .1 ? 1 : 0; c1.copy(u < zig ? snow[side] : rock[side]).lerp(haze, step01(.3, .85, u)); K.push(c1.r, c1.g, c1.b); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const k = j * (n + 1) + i; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); peak = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false })); peak.position.set(1250, 4500, 40); peak.frustumCulled = false; root.add(peak); peak.clouds = im; return im;
}
const SKY = `varying vec3 d; uniform float blind; float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); } float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
  void main(){ vec3 v=normalize(d); vec3 c=mix(vec3(1.,.93,.90),vec3(.62,.89,1.),smoothstep(-.02,.16,v.z)); c=mix(c,vec3(.20,.62,.98),smoothstep(.12,.5,v.z)); c=mix(c,vec3(.10,.36,.86),smoothstep(.45,1.,v.z));
    vec2 p=v.xy/(max(v.z,0.)+.18); float w=n(vec2(p.x*.7+p.y*.4,p.y*3.2-p.x*1.1))*.6+n(vec2(p.x*1.9,p.y*7.))*.4; c=mix(c,vec3(1.),smoothstep(.66,.69,w)*.55*smoothstep(.12,.3,v.z)); // brushed high cloud
    float s=max(dot(v,normalize(vec3(-.42,-.52,.62))),0.); c=mix(c,vec3(1.,.97,.8),smoothstep(.9972,.9978,s)); c+=vec3(1.,.8,.5)*pow(s,14.)*.22; gl_FragColor=vec4(mix(c,vec3(.925,.91,.965),blind),1.); }`;
function ground() { // three flat greens with hard borders. The mesh carries how lush (r) and how bare (g) each spot is
  const m = new THREE.MeshToonMaterial({ vertexColors: true, gradientMap: steps });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', 'float lush = vColor.r; vec3 g = lush < .34 ? vec3(.115,.42,.13) : lush < .56 ? vec3(.20,.56,.15) : vec3(.37,.71,.19); diffuseColor.rgb = vColor.g > .62 ? vec3(.78,.62,.36) : vColor.g > .5 ? vec3(.52,.60,.22) : g;'); }; m.customProgramCacheKey = () => 'celGround'; return m;
}
const PUFF = `varying vec3 c,i; void main(){ vec2 u=gl_PointCoord*2.-1.; if(i.z>1.5){ float s=sin(i.z),k=cos(i.z); u=mat2(k,s,-s,k)*u; if(abs(u.x)>.75||abs(u.y)>.42) discard; gl_FragColor=vec4(c,i.y); return; }
  float a=clamp(i.y*1.6,0.,1.); if(i.z>.5){ float r=pow(abs(u.x),.55)+pow(abs(u.y),.55); if(r>.98) discard; gl_FragColor=vec4(r<.62?vec3(1.):c,a); return; } // a four-pointed sparkle
  u*=1.2; float r=length(u); float hole=1.-smoothstep(0.,.55,i.y); if(r>.96||length(u-vec2(.25,.3))<hole*1.15) discard; vec3 q=r>.84?vec3(.14,.08,.23):length(u-vec2(-.18,-.22))<.62?c:c*vec3(.80,.78,.93); gl_FragColor=vec4(q,1.); }`; // an inked ball of smoke that is eaten away instead of fading

/* ---------- effects of its own: petals, focus lines, sound words ---------- */
const WORDS = { crash: ['ドカン！', '#ffd91f'], trap: ['ドーン！！', '#ff3b4e'], hit: ['バキッ！！', '#ff8a1f'], rustle: ['ザワッ', '#ffa9cd'], shine: ['キラーン！', '#5fe3ff'], gold: ['ピカッ！', '#ffe45c'] };
function extras({ root, time, player, isTouch, blind }) {
  const n = isTouch ? 110 : 200, B = 900, P = new Float32Array(n * 3), Q = new Float32Array(n * 2); for (let i = 0; i < n; i++) { P.set([rnd(B), rnd(B), rnd(B)], i * 3); Q.set([rnd(TAU), 5 + rnd(4)], i * 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('q', new THREE.BufferAttribute(Q, 2)); const h = { value: 900 };
  const petals = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time, me: player, h, blind }, vertexShader: `attribute vec2 q; uniform float time,h; uniform vec3 me; varying float a; varying float s; void main(){ a=q.x+time*(1.2+fract(q.x)*1.6); s=.35+.65*abs(cos(time*1.7+q.x*3.)); vec3 c=me+vec3(0.,0.,190.);
      vec3 p=position+vec3(-34.*time+22.*sin(time*.9+q.x),-22.*time+18.*cos(time*.7+q.x*2.),-42.*time); p=mod(p-c,${B}.)-${B / 2}.+c; vec4 m=modelViewMatrix*vec4(p,1.); gl_PointSize=min(h*q.y/-m.z*1.3,34.); gl_Position=projectionMatrix*m; }`,
    fragmentShader: 'varying float a,s; uniform float blind; void main(){ vec2 u=gl_PointCoord*2.-1.; float k=cos(a),z=sin(a); u=mat2(k,z,-z,k)*u; u.y/=s; float w=.62*sqrt(max(0.,1.-u.x*u.x))*(1.-.35*u.x); if(abs(u.y)>w||u.x>.78-abs(u.y)*.0&&abs(u.y)<.16) discard; gl_FragColor=vec4(mix(vec3(1.,.62,.78),vec3(1.,.86,.92),step(-.1,u.x)),.95*(1.-blind)); }' }));
  petals.frustumCulled = false; petals.renderOrder = 4; root.add(petals);
  const lines = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { k: { value: 0 }, tick: { value: 0 }, wide: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u=position.xy; gl_Position=vec4(position.xy,0.,1.); }',
    fragmentShader: `varying vec2 u; uniform float k,tick,wide; float h(float x){ return fract(sin(x*91.7+tick*17.3)*43758.5); } void main(){ vec2 p=u*vec2(wide,1.)/max(1.,min(wide,1.4)); float a=(atan(p.y,p.x)/6.28318+.5)*150., i=floor(a), f=abs(fract(a)-.5)*2., r=length(p), from=mix(1.25,.62,k)+h(i)*.5; float w=(r-from)*(.9+h(i+7.)*1.3); if(h(i+3.)<.35||f>w) discard; gl_FragColor=vec4(1.,1.,1.,.85*min(1.,k*2.)); }` }));
  lines.frustumCulled = false; lines.visible = false; lines.renderOrder = 9; root.add(lines);
  const tex = Object.fromEntries(Object.entries(WORDS).map(([k, [t, c]]) => [k, canvasTex(384, 192, x => { x.translate(192, 100); x.rotate(-.13); x.transform(1, 0, -.16, 1, 0, 0); let s = 92; x.font = `${s}px ${FONT},sans-serif`; s *= Math.min(1, 300 / x.measureText(t).width); x.font = `${s}px ${FONT},sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 30; x.strokeStyle = '#fff'; x.strokeText(t, 0, 0); x.lineWidth = 17; x.strokeStyle = INK; x.strokeText(t, 0, 0); x.fillStyle = c; x.fillText(t, 0, 0); })]));
  const signs = Array.from({ length: 5 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, fog: false })); s.visible = false; s.renderOrder = 8; s.t = 9; root.add(s); return s; }); let next = 0, burst = 0;
  const shout = (w, p, up = 95, size = 120) => { const s = signs[next++ % signs.length]; s.material.map = tex[w]; s.material.needsUpdate = true; s.t = 0; s.size = size; s.position.set(p.x, p.y, p.z + up); };
  const flash = v => { burst = Math.max(burst, v); };
  return {
    fx: { crate({ p, mine }) { if (mine) { shout('crash', p); flash(.45); } }, trap({ p }) { shout('trap', p, 120, 160); flash(.9); }, rival({ p }) { shout('hit', p, 135, 150); flash(1); }, power() { shout('shine', player.value, 135, 130); flash(.6); }, catch({ p, kind, mine }) { if (mine && kind === 'gold') shout('gold', p, 105, 100); }, tree() {} },
    update(dt, { S, state, runner }) {
      burst = damp(burst, 0, 4.5, dt); const run = state === 'play' && S.power === 1 && runner.v > 300 ? .5 : 0, k = calm.matches ? 0 : Math.max(burst, run), u = lines.material.uniforms; lines.visible = k > .05 && (state === 'play' || state === 'pause'); u.k.value = k; u.tick.value = Math.floor(time.value * 14) % 50; u.wide.value = innerWidth / innerHeight;
      h.value = innerHeight * Math.min(devicePixelRatio, 2); peak.visible = peak.clouds.visible = blind.value < .5;
      for (const s of signs) { s.t += dt; s.visible = s.t < .75; if (!s.visible) continue; const e = s.t < .2 ? back(s.t / .2) : 1; s.scale.set(s.size * e, s.size * e / 2, 1); s.position.z += dt * 24; s.material.opacity = clamp((.75 - s.t) * 6, 0, 1); }
    } };
}

export const ANIME = {
  material: cel, ink: createInk, Fox: AnimeFox, henGeo, treeGeo, landmarks, clouds, sky: SKY, ground, puff: PUFF, extras, line: INK, font: FONT, haze: 0xd6ecff,
  grass: [0x5fae58, 0x7cc75c, 0xa4dd68], bush: [0x2f8f4f, 0x4fb85a, 0x9fe070], fence: [0xf0402f, 0x2b1c3d, 0xf25a44],
  treeTint: h => C(h > .42 ? 0xffb3cf : h > .3 ? 0xffd9e6 : h > .12 ? 0x7fcf6a : 0x57b878),
  portraitLight(s, sun) { sun.color.set(0xfff3dc); sun.intensity = 1.25; for (const o of s.children) if (o.isHemisphereLight) { o.color.set(0xf3eaff); o.groundColor.set(0xd8c8f4); o.intensity = 2.2; } }
};
