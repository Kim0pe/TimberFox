// TimberFox for the web. Rules, numbers and assets come from the original 3D GameStudio A6 scripts (.wdl).
// World units and the Z-up axes are the original ones. "Ticks" are the engine's 1/16 second.
import * as THREE from './lib/three.module.js';
import { createModern } from './modern.js';
import { ANIME } from './anime.js';
import { createModernUI } from './modern-ui.js';
import { rivalMark, rivalTag } from './radar.js';
const $ = id => document.getElementById(id), rnd = n => Math.random() * n, int = Math.trunc;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), RAD = Math.PI / 180;
const TICKS = 16, TAU = Math.PI * 2;
const ROOM = { x0: -975, x1: 1007, y0: -960, y1: 960, wall: 330 };
const KIND = { white: { uv: 0, pts: 1 }, red: { uv: 1, pts: 3 }, gold: { uv: 2, pts: 10 }, black: { uv: 3, pts: -10 } };
const POWER = {
  1: { orb: 'green', icon: 'greenOn', info: 'greenPwr', name: 'Speed x2', word: 'SPEED UP!' },
  2: { orb: 'yellow', icon: 'yellOn', info: 'yellPwr', name: 'Blinded', word: 'BLINDED!' },
  3: { orb: 'red', icon: 'redOn', info: 'redPwr', name: 'Invincible', word: 'INVINCIBLE!' },
  4: { orb: 'blue', icon: 'blueOn', info: 'bluePwr', name: 'Double Pts', word: 'DOUBLE POINT!' },
  5: { orb: 'white', icon: 'whiteOn', info: 'whitePwr', name: 'Weapon Up', word: 'WEAPON UP!' } };
const isTouch = matchMedia('(pointer:coarse)').matches || new URLSearchParams(location.search).has('touch');
document.documentElement.classList.toggle('touch', isTouch);

/* ---------- renderer and light ---------- */
const renderer = new THREE.WebGLRenderer({ canvas: $('view'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.75 : 2));
renderer.shadowMap.enabled = true;
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(55, 1, 5, 6000);
camera.up.set(0, 0, 1);
const hemi = new THREE.HemisphereLight(0xdcefff, 0x6f7a55, 2.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff0d0, 2.4);
sun.castShadow = true; sun.shadow.mapSize.set(isTouch ? 1024 : 2048, isTouch ? 1024 : 2048);
Object.assign(sun.shadow.camera, { left: -620, right: 620, top: 620, bottom: -620, near: 50, far: 2400 });
sun.shadow.normalBias = 1.5;
scene.add(sun, sun.target);
const FOG = new THREE.Fog(0x8d9196, 100, 900), CLEAR = new THREE.Color(0x86c5f5);
scene.background = CLEAR;

/* ---------- Classic, Modern or Anime look ---------- */
// All run the same game. Classic draws the original models; Modern and Anime hide them and draw their own scene from the same state.
// `modern` is true for both of the new looks, because they share their menus, display and scene code.
const LOOKS = {
  classic: { hemi: [0xdcefff, 0x6f7a55, 2.1], sun: [0xfff0d0, 2.4], tone: THREE.NoToneMapping, radius: 1, bias: 1.5 },
  modern: { hemi: [0xe6f3ff, 0x9fb06a, 1.9], sun: [0xfff1d8, 2.7], tone: THREE.NeutralToneMapping, radius: 3, bias: 2.5 },
  anime: { hemi: [0xf0e6ff, 0xcdbcf0, 2.15], sun: [0xfff3dc, 1.35], tone: THREE.NoToneMapping, radius: 1, bias: 2.5, style: ANIME, fonts: ['40px "Reggae One"', ['40px "Reggae One"', 'ドカン']] } };
let chosen = 'modern', modern = true, M = null, U = null, ready = false; try { const k = localStorage.getItem('timberfox.look'); if (Object.hasOwn(LOOKS, k)) chosen = k; } catch {}
const classic = new THREE.Group(); scene.add(classic); // the original's scenery
const built = {}; // the scene and menus of each new look, made the first time it is chosen
const fx = (type, d) => { if (modern && M && inGame()) { M.fx[type]?.(d); U.fx(type, d); } };
const inGame = () => state === 'play' || state === 'end', inMenu = () => ['title', 'player', 'story'].includes(state);
const setFog = blind => { scene.fog = modern && M ? (blind ? M.mist : M.fog) : blind ? FOG : null; };
const inTime = (jobs, ms) => Promise.race([Promise.all(jobs), new Promise(f => setTimeout(f, ms))]).catch(() => {});
async function setLook(name) {
  chosen = name; modern = name !== 'classic'; try { localStorage.setItem('timberfox.look', name); } catch {}
  for (const b of $('look').children) { const on = b.dataset.look === name; b.setAttribute('aria-checked', on); b.tabIndex = on ? 0 : -1; }
  const L = LOOKS[name], root = document.documentElement; if (!ready) { root.classList.toggle('modern', modern); root.classList.toggle('anime', name === 'anime'); return; }
  if (modern && !built[name]) { // let the choice show first, then build
    const busy = on => { $('look').toggleAttribute('aria-busy', on); $('screens').inert = $('mScreens').inert = on; }; busy(true); await Promise.all([inTime((L.fonts ?? []).map(f => document.fonts.load(...[f].flat())), 2500), new Promise(f => setTimeout(f, 40))]); busy(false); if (chosen !== name) return;
    if (!built[name]) { renderer.toneMapping = L.tone; const m = createModern({ scene, renderer, ground, room: ROOM, HS, HX, isTouch, boxDist, style: L.style }); built[name] = { M: m, U: createModernUI({ M: m, POWER, ROOM, isTouch, camera, vec: new THREE.Vector3() }) }; }
  }
  root.classList.toggle('modern', modern); root.classList.toggle('anime', name === 'anime');
  if (modern) { ({ M, U } = built[name]); U.dress(); } for (const k in built) built[k].M.root.visible = k === name;
  classic.visible = group.visible = puffs.visible = world.sky.visible = !modern; renderer.toneMapping = L.tone;
  hemi.color.set(L.hemi[0]); hemi.groundColor.set(L.hemi[1]); hemi.intensity = L.hemi[2]; sun.color.set(L.sun[0]); sun.intensity = L.sun[1]; sun.shadow.radius = L.radius; sun.shadow.normalBias = L.bias;
  layout(); go('title');
}

/* ---------- sound ---------- */
const AC = window.AudioContext || window.webkitAudioContext, ac = AC && new AC();
const sfx = {}, music = new Audio(); music.loop = true; music.preload = 'auto';
let muted = false;
const play = (n, vol = 1) => { if (ac && sfx[n] && !muted && vol > .02 && !inMenu()) { const s = ac.createBufferSource(), g = ac.createGain(); g.gain.value = vol; s.buffer = sfx[n]; s.connect(g).connect(ac.destination); s.start(); return s; } };
let track = '';
function song(name, vol = 1, loop = true) {
  if (track !== name) { track = name; music.src = `audio/${name}.mp3`; }
  music.loop = loop; music.volume = vol; music.muted = muted;
  if (name) music.play().catch(() => {});
}
addEventListener('pointerdown', () => { ac?.resume(); if (track && music.paused && !music.ended && state !== 'pause') music.play().catch(() => {}); }, true);
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (state === 'play') pause(); music.pause(); } else if (track && !music.ended && state !== 'pause') music.play().catch(() => {}); });

/* ---------- loading ---------- */
const tex = {}, geo = {}; let man, bin, heights;
async function load() {
  const texNames = ['fox.jpg', 'blackfox.jpg', 'white_chix.jpg', 'crate.jpg', 'tree.png', 'terrain.jpg', 'wall.png', 'smoke.png', 'fire.png', ...Object.values(POWER).map(p => p.orb + '_orb.jpg')];
  const wavs = ['mallet1', 'vacuum', 'chickensucked', 'exp', 'boobytrap', 'powerup1', 'fox_howling', 'oh_no'];
  let done = 0; const total = texNames.length + wavs.length + 2;
  const tick = v => { done++; $('load').textContent = $('mLoad').textContent = `Loading ${Math.round(done / total * 100)}%`; return v; };
  const get = async u => { const r = await fetch(u); if (!r.ok) throw Error(u + ' ' + r.status); return r; };
  const L = new THREE.TextureLoader();
  await Promise.all([
    get('assets/models.json').then(r => r.json()).then(j => { man = j; tick(); }),
    get('assets/models-data.json').then(r => r.json()).then(j => { const t = atob(j.base64), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); bin = u.buffer; tick(); }),
    ...texNames.map(f => L.loadAsync('assets/' + f).then(t => {
      t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
      tex[f.split('.')[0]] = t; tick(); })),
    ...wavs.map(w => get(`audio/${w}.mp3`).then(r => r.arrayBuffer()).then(b => ac && ac.decodeAudioData(b)).then(b => { sfx[w] = b; }).catch(() => {}).then(tick))]);
  for (const k of ['fox', 'chix', 'crate', 'tree', 'orb']) geo[k] = buildModel(man[k]);
  buildWorld();
}
// One BufferGeometry per animation frame, all sharing index and UVs, as the original vertex animation did.
function buildModel(m) {
  const P = new Uint16Array(bin, m.oP, m.frames * m.pts * 3), G = new Uint16Array(bin, m.oG, m.verts), I = new Uint16Array(bin, m.oI, m.idx);
  const index = new THREE.BufferAttribute(I, 1), sets = m === man.chix ? 4 : 1, uvs = [];
  for (let s = 0; s < sets; s++) { const q = new Int16Array(bin, m.oUV + s * m.verts * 4, m.verts * 2), a = new Float32Array(q.length); for (let i = 0; i < a.length; i++) a[i] = q[i] / 2048; uvs.push(new THREE.BufferAttribute(a, 2)); }
  const out = uvs.map(() => []), pts = new Float32Array(m.pts * 3), nor = new Float32Array(m.pts * 3);
  for (let f = 0; f < m.frames; f++) {
    const o = f * m.pts * 3; nor.fill(0);
    for (let i = 0; i < pts.length; i++) pts[i] = P[o + i] * m.sc[i % 3] + m.lo[i % 3];
    for (let i = 0; i < I.length; i += 3) {
      const a = G[I[i]] * 3, b = G[I[i + 1]] * 3, c = G[I[i + 2]] * 3;
      const ux = pts[b] - pts[a], uy = pts[b + 1] - pts[a + 1], uz = pts[b + 2] - pts[a + 2], vx = pts[c] - pts[a], vy = pts[c + 1] - pts[a + 1], vz = pts[c + 2] - pts[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const k of [a, b, c]) { nor[k] += x; nor[k + 1] += y; nor[k + 2] += z; }
    }
    const p = new Float32Array(m.verts * 3), n = new Int8Array(m.verts * 4);
    for (let i = 0; i < m.verts; i++) { const g = G[i] * 3, l = Math.hypot(nor[g], nor[g + 1], nor[g + 2]) || 1; for (let c = 0; c < 3; c++) { p[i * 3 + c] = pts[g + c]; n[i * 4 + c] = nor[g + c] / l * 127; } }
    const pa = new THREE.BufferAttribute(p, 3), na = new THREE.BufferAttribute(n, 4, true);
    uvs.forEach((uv, s) => { const g = new THREE.BufferGeometry(); g.setIndex(index); g.setAttribute('position', pa); g.setAttribute('normal', na); g.setAttribute('uv', uv); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), m === man.tree ? 14 : 80); out[s].push(g); });
  }
  return sets > 1 ? out : out[0];
}

/* ---------- the arena: original height map, brick walls ---------- */
const HS = 7.977415 * 7.96875, HZ = 7.977415 * 0.00040594986, HX = 127.5 * 7.977415;
function ground(x, y) {
  const u = clamp((x + HX) / HS, 0, 31.999), v = clamp((HX - y) / HS, 0, 31.999), i = int(u), j = int(v), a = u - i, b = v - j, k = j * 33 + i;
  // same diagonal as the mesh below
  const h00 = heights[k], h10 = heights[k + 1], h01 = heights[k + 33], h11 = heights[k + 34];
  const h = a + b < 1 ? h00 + (h10 - h00) * a + (h01 - h00) * b : h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - b);
  return h * HZ - 144;
}
function buildWorld() {
  heights = new Uint16Array(bin, man.terrain.oZ, 1089);
  const p = [], uv = [], ix = [];
  for (let j = 0; j < 33; j++) for (let i = 0; i < 33; i++) { p.push(i * HS - HX, HX - j * HS, heights[j * 33 + i] * HZ - 144); uv.push(i / 32, j / 32); }
  for (let j = 0; j < 32; j++) for (let i = 0; i < 32; i++) { const k = j * 33 + i; ix.push(k, k + 33, k + 1, k + 1, k + 33, k + 34); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  // The original skin is one dark 256px texture. Keep it as the colour map, lift it, and add fine grass grain.
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.lineWidth = 2; x.fillStyle = "#aaa"; x.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) { const l = 70 + rnd(185) | 0, a = rnd(256), b = rnd(256); x.strokeStyle = `rgba(${l},${l},${l * .8 | 0},.5)`; x.beginPath(); x.moveTo(a, b); x.lineTo(a + rnd(5) - 2.5, b - 6 - rnd(12)); x.stroke(); }
  const grain = new THREE.CanvasTexture(c); grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.anisotropy = 8;
  const mat = new THREE.MeshLambertMaterial({ map: tex.terrain });
  mat.onBeforeCompile = s => { s.uniforms.grain = { value: grain }; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D grain;').replace('#include <map_fragment>', `
    vec3 base = texture2D(map, vMapUv).rgb; float l = smoothstep(.01, .16, base.g);
    vec3 grass = mix(vec3(.055,.17,.035), vec3(.22,.42,.09), l);
    diffuseColor.rgb = grass * (.35 + 1.3 * texture2D(grain, vMapUv * 17.).rgb);`); };
  const t = new THREE.Mesh(g, mat); t.receiveShadow = true; classic.add(t);
  const w = ROOM.x1 - ROOM.x0, d = ROOM.y1 - ROOM.y0, H = ROOM.wall + 150, cx = (ROOM.x0 + ROOM.x1) / 2;
  tex.wall.magFilter = THREE.LinearFilter;
  const wallMat = len => { const m = tex.wall.clone(); m.repeat.set(len / 128, H / 128); m.needsUpdate = true; return new THREE.MeshLambertMaterial({ map: m }); };
  const wx = wallMat(w), wy = wallMat(d), cap = new THREE.MeshLambertMaterial({ color: 0x777b78 });
  for (const [px, py, len, along] of [[cx, ROOM.y1 + 20, w + 80, 1], [cx, ROOM.y0 - 20, w + 80, 1], [ROOM.x0 - 20, 0, d, 0], [ROOM.x1 + 20, 0, d, 0]]) {
    const b = new THREE.BoxGeometry(along ? len : 40, along ? 40 : len, H), m = along ? wx : wy;
    // z-up boxes: turn the side faces' UVs so that the bricks lie flat
    const a = b.attributes.uv, n = b.attributes.normal, q = b.attributes.position;
    for (let i = 0; i < a.count; i++) if (Math.abs(n.getZ(i)) < .5) a.setXY(i, along ? q.getX(i) / len + .5 : q.getY(i) / len + .5, .5 - q.getZ(i) / H);
    const me = new THREE.Mesh(b, [m, m, m, m, cap, cap]); me.position.set(px, py, ROOM.wall - H / 2); classic.add(me);
  }
  // sky with clouds, in the colours of the story screen
  const sky = new THREE.Mesh(new THREE.SphereGeometry(3500, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { blind: { value: 0 } },
    vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform float blind;
      float h(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      void main(){ vec3 v=normalize(d); vec2 p=v.xy/(max(v.z,0.)+.25)*2.2; float c=n(p)*.55+n(p*2.1)*.3+n(p*4.3)*.15;
        vec3 col=mix(vec3(.72,.88,.99),vec3(.36,.66,.94),smoothstep(0.,.6,v.z)); col=mix(col,vec3(1.),smoothstep(.52,.68,c)*.9);
        gl_FragColor=vec4(mix(col,vec3(.553,.569,.588),blind),1.); }` }));
  scene.add(sky); world.sky = sky;
}

/* ---------- entities ---------- */
const world = { sky: null }, group = new THREE.Group(); scene.add(group);
const F = { walk: 0, hit: 21, shoot: 36, dizzy: 37 }; // frame offsets in the exported fox
let S = null, state = 'title', mode = 1;
const cam = { pan: 90, tilt: -18 }, keys = {}, ptr = {} /* act (the mouse: whatever weapon is out), smash, suck, shoot; each has a latched ...Tap twin */, stick = { x: 0, y: 0, m: 0 };
const mats = {};
function mat(name) { return mats[name] ||= new THREE.MeshLambertMaterial({ map: tex[name] }); }
function ent(g, m, scale, shadow = true) { const e = new THREE.Mesh(g, m); e.scale.setScalar(scale); e.castShadow = shadow; group.add(e); return e; }
const fade = (e, on) => { if (on && !e.own) { e.material = e.material.clone(); e.own = true; } e.material.transparent = on; e.material.opacity = on ? clamp(e.a / 100, 0, 1) : 1; };
function drop(e) { group.remove(e); if (e.own) e.material.dispose(); e.dead = true; }
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const angDiff = a => ((a + 180) % 360 + 360) % 360 - 180;
const pick = () => [int(rnd(1800) - 900), int(rnd(1800) - 900)];
const blocked = (x, y, r) => [...S.crates, ...S.trees, ...S.chix, S.rival, S.me].some(o => o && o.visible && Math.hypot(o.position.x - x, o.position.y - y) < r);

function newGame(m) {
  group.clear(); parts.length = 0; for (const f of suction) f.g.visible = false; mode = m;
  S = { white: 0, red: 0, gold: 0, black: 0, total: 0, cpu: 0, time: 200, crates: [], trees: [], chix: [], orbs: [], fly: [], shot: null, rival: null, me: null, spawn: 0,
    power: 0, powerT: 0, wordT: 0, weapon: 'mallet', mode: m, anim: 0, act: 'stand', vac: 0, vacSnd: 0 };
  const foxMat = n => mat(n).clone();
  const me = S.me = ent(geo.fox[0], foxMat(m === 1 ? 'fox' : 'blackfox'), 1.2); me.position.set(48, 48, ground(48, 48) + 43); me.pan = 90;
  cam.pan = 90; cam.tilt = -18;
  for (let i = 0; i < 3; i++) { let x, y, n = 0; do [x, y] = pick(); while (n++ < 60 && blocked(x, y, 150)); const t = ent(geo.tree[0], mat('tree'), 20); t.position.set(x, y, ground(x, y) - 4); S.trees.push(t); }
  // You play one brother and the computer plays the other. (The original left Player 2 without an opponent.)
  { const r = S.rival = ent(geo.fox[0], foxMat(m === 1 ? 'blackfox' : 'fox'), 1.2); r.a = 100; r.anim = 0; r.wait = 0; dropRival(); }
  // The original adds at most one crate of each kind per second. Start with a few so that there is something to hit at once.
  for (let i = 0; i < 9; i++) addCrate('chicken'); addCrate('power');
  setWeapon('mallet'); setPower(0); hud();
}
function dropRival() { const r = S.rival; r.visible = false; let x, y, n = 0; do [x, y] = pick(); while (n++ < 60 && blocked(x, y, 90)); r.position.set(x, y, ground(x, y) + 43); r.visible = true; r.hit = false; r.a = 100; fade(r, false); r.spin = 0; r.pan = rnd(360); r.rotation.z = r.pan * RAD; Object.assign(r, { goal: null, act: 'stand', think: 1, side: 0, still: 0, vx: 0, vy: 0 }); }

function addCrate(type) {
  const [x, y] = pick(); if (blocked(x, y, 85)) return; // the original also gives up when the spot is taken
  const c = ent(geo.crate[0], mat('crate'), 1); c.position.set(x, y, ground(x, y) - 2); c.type = type; c.a = 0; c.going = false; fade(c, true); S.crates.push(c);
}
const boxDist = (c, x, y) => Math.hypot(Math.max(Math.abs(x - c.position.x - 6.3) - 31, 0), Math.max(Math.abs(y - c.position.y - 3.5) - 31, 0));
function breakCrate(c, vol = 1) {
  const mine = !(S.rival.act === 'hit' && S.rival.goal === c); c.going = true; c.a = 100; fade(c, true); const p = c.position, by = (mine ? S.me : S.rival).position, dir = Math.atan2(p.y + 3.5 - by.y, p.x + 6.3 - by.x); // everything flies away from the blow
  fx('crate', { p, mine, dir });
  if (c.type === 'chicken') {
    const n = int(rnd(4)) + 1; for (let i = 0; i < n; i++) { const t = int(rnd(10)); addChicken(t === 0 ? 'black' : t === 1 || t === 9 ? 'gold' : t < 5 ? 'red' : 'white', p.x, p.y, p.z + 30, dir + (i - (n - 1) / 2) * .65 + rnd(.4) - .2); }
    burst('smoke', p, 60, 12); play('exp', vol);
  } else if (c.type === 'power') { addOrb(int(rnd(5)), p); play('exp', vol); }
  else {
    for (let i = 0; i < 4; i++) { const b = ent(geo.chix[3][20], mat('white_chix'), 1); b.position.set(p.x, p.y, p.z + 30); b.a = 100; b.anim = 0; launch(b, dir + (i + .5) * Math.PI / 2, 130, 350); S.fly.push(b); }
    burst('fire', p, 90, 15); play('boobytrap'); fx('trap', { p, safe: S.power === 3 });
    if (S.power !== 3) { S.black++; S.total -= 10; }
  }
}

function addChicken(kind, x, y, z, dir = rnd(TAU)) {
  const k = ent(geo.chix[KIND[kind].uv][20], mat('white_chix'), .8); k.position.set(x, y, z); k.kind = kind; k.a = 0; fade(k, true);
  Object.assign(k, { mode: 'fly', anim: rnd(100), turn: 0 }); launch(k, dir, 110 + rnd(50), 230 + rnd(60)); S.chix.push(k); turnChicken(k); return k;
}
function turnChicken(k) { k.dx = rnd(2048) - 1024 < k.position.x ? -1 : 1; k.dy = rnd(2048) - 1024 < k.position.y ? -1 : 1; k.turn = .5 + rnd(1.6); }
function addOrb(t, p) {
  const type = [1, 3, 2, 4, 5][t], o = ent(geo.orb[0], mat(POWER[type].orb + '_orb'), 4); o.type = type; o.a = 0; o.anim = 0; o.grow = -1; o.position.set(p.x, p.y, ground(p.x, p.y) + 45); fade(o, true); S.orbs.push(o);
}

/* ---------- smoke and fire ---------- */
const MAXP = 420, parts = [], pg = new THREE.BufferGeometry(), pPos = new Float32Array(MAXP * 3), pA = new Float32Array(MAXP * 2);
pg.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pg.setAttribute('info', new THREE.BufferAttribute(pA, 2));
let puffs;
function burst(kind, p, n, life = 25) { fx('burst', { kind, p, n }); for (let i = 0; i < n; i++) parts.push({ x: p.x + rnd(60) - 30, y: p.y + rnd(60) - 30, z: p.z + rnd(40), v: 2 + rnd(2), a: life, life, wait: rnd(life / 5), fire: kind === 'fire' ? 1 : 0 }); if (parts.length > MAXP) parts.splice(0, parts.length - MAXP); }
function initParts() {
  puffs = new THREE.Points(pg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: { s: { value: tex.smoke }, f: { value: tex.fire }, h: { value: 600 } },
    vertexShader: 'attribute vec2 info; varying vec2 i; uniform float h; void main(){ i=info; vec4 p=modelViewMatrix*vec4(position,1.); gl_PointSize=h*46./-p.z; gl_Position=projectionMatrix*p; }',
    fragmentShader: `uniform sampler2D s,f; varying vec2 i; void main(){ vec2 u=gl_PointCoord; float e=smoothstep(.5,.12,length(u-.5)); bool fire=i.y>.5; vec3 c=fire?texture2D(f,u).rgb*1.3:mix(vec3(.55),vec3(.95),texture2D(s,u).a); float a=e*i.x*(fire?1.:.6); gl_FragColor=vec4(c*a,fire?a*.25:a); }` }));
  puffs.frustumCulled = false; scene.add(puffs);
}
function stepParts(t) {
  let n = 0;
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; if (p.wait > 0) { p.wait -= t; continue; } p.z += p.v * t; p.a -= t; if (p.a <= 0) { parts.splice(i, 1); continue; } pPos.set([p.x, p.y, p.z], n * 3); pA.set([p.a / p.life * .55, p.fire], n * 2); n++; }
  pg.setDrawRange(0, n); pg.attributes.position.needsUpdate = pg.attributes.info.needsUpdate = true;
}

/* ---------- suction: rings and wisps of air drawn into the Big Sucker ---------- */
let suctionOn = true; try { suctionOn = localStorage.getItem('timberfox.suction') !== 'off'; } catch {}
const RINGS = 5, WISPS = 26, REACH = 230, zAxis = new THREE.Vector3(0, 0, 1), dummy = new THREE.Object3D();
class Suction {
  constructor() {
    this.g = new THREE.Group(); this.g.visible = false; this.phase = 0; scene.add(this.g);
    const torus = new THREE.TorusGeometry(1, .065, 6, 30);
    this.rings = Array.from({ length: RINGS }, () => { const m = new THREE.Mesh(torus, new THREE.MeshBasicMaterial({ color: 0xe9f7ff, transparent: true, depthWrite: false })); this.g.add(m); return m; });
    this.wisps = new THREE.InstancedMesh(new THREE.BoxGeometry(2.2, 2.2, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .75, depthWrite: false }), WISPS);
    this.wisps.frustumCulled = false; this.g.add(this.wisps); this.seed = Array.from({ length: WISPS }, () => [Math.random(), rnd(TAU), .35 + rnd(.6)]);
  }
  update(fox, dt) {
    this.g.visible = suctionOn && !!fox && fox.visible && !!fox.vac; if (!this.g.visible) return;
    const a = fox.rotation.z, p = fox.position, [f, l, h] = modern ? M.nozzle : [24, 9, 6], o = this.g.position.set(p.x + Math.cos(a) * f - Math.sin(a) * l, p.y + Math.sin(a) * f + Math.cos(a) * l, p.z + h);
    v3.set(Math.cos(a), Math.sin(a), 0); let len = REACH;
    if (fox.pull) { v3.copy(fox.pull.position).sub(o); len = clamp(v3.length(), 50, 350); v3.normalize(); }
    this.g.quaternion.setFromUnitVectors(zAxis, v3); this.phase = (this.phase + dt * 1.7) % 1;
    const wide = d => 5 + d * .27; // the funnel: narrow at the nozzle, wide at the far end
    this.rings.forEach((m, i) => { const u = 1 - (i / RINGS + this.phase) % 1, d = u * u * len; m.position.z = d; m.scale.setScalar(wide(d)); m.material.opacity = (modern ? .95 : .62) * Math.min(1, (1 - u) * 4) * (.35 + .65 * (1 - u)); });
    this.seed.forEach(([s, w, k], i) => { const u = 1 - (s + this.phase * 2) % 1, d = u * u * len, q = w + (1 - u) * 5, e = wide(d) * k; dummy.position.set(Math.cos(q) * e, Math.sin(q) * e, d); dummy.scale.set(modern ? 1.7 : 1, modern ? 1.7 : 1, 8 + 22 * u); dummy.updateMatrix(); this.wisps.setMatrixAt(i, dummy.matrix); });
    this.wisps.instanceMatrix.needsUpdate = true;
  }
}
const suction = [new Suction(), new Suction()], v3 = new THREE.Vector3();

/* ---------- player ---------- */
function setWeapon(w) { S.weapon = w; $('ptr').style.top = w === 'gun' ? '20px' : '65px'; $('bSmash').classList.toggle('sel', w === 'mallet'); $('bSuck').classList.toggle('sel', w === 'gun'); }
function setPower(p) {
  S.power = p; S.powerT = p ? 10 : 0; const d = POWER[p] || { icon: 'noneOn', info: 'noPwr', name: 'No Power Up' };
  $('powIcon').src = `ui/${d.icon}.png`; $('powName').textContent = d.name; $('wPow').dataset.info = d.info;
  S.me.material.emissive.set(p === 3 ? 0x777777 : p === 5 ? 0x777700 : 0);
  if (p) { say(d.word, 1); fx('power', { type: p }); }
}
function slide(o, dx, dy, r) { // move and slide along whatever is in the way
  const p = o.position; p.x += dx; p.y += dy;
  for (const c of S.crates) if (!c.going) push(p, c.position.x + 6.3, c.position.y + 3.5, 31, r);
  for (const t of S.trees) round(p, t.position, 16 + r);
  if (S.rival && S.rival.visible && o === S.me) round(p, S.rival.position, 18 + r);
  if (o === S.rival) round(p, S.me.position, 18 + r);
  p.x = clamp(p.x, ROOM.x0 + r, ROOM.x1 - r); p.y = clamp(p.y, ROOM.y0 + r, ROOM.y1 - r);
}
function round(p, q, r) { const x = p.x - q.x, y = p.y - q.y, d = Math.hypot(x, y); if (d < r) { const k = r / (d || 1); p.x = q.x + (d ? x : 1) * k; p.y = q.y + y * k; } }
function push(p, cx, cy, h, r) { const x = p.x - cx, y = p.y - cy, qx = clamp(x, -h, h), qy = clamp(y, -h, h), dx = x - qx, dy = y - qy, d = Math.hypot(dx, dy);
  if (d > 0) { if (d < r) { p.x = cx + qx + dx / d * r; p.y = cy + qy + dy / d * r; } } else if (Math.abs(x) > Math.abs(y)) p.x = cx + Math.sign(x) * (h + r); else p.y = cy + Math.sign(y || 1) * (h + r); }

function stepPlayer(t) {
  const me = S.me, p = me.position; let ix = 0, iy = 0, run = keys.ShiftLeft || keys.ShiftRight;
  if (keys.KeyW || keys.ArrowUp) iy++; if (keys.KeyS || keys.ArrowDown) iy--; if (keys.KeyA) ix--; if (keys.KeyD) ix++;
  if (stick.m > .2) { ix = stick.x; iy = stick.y; run = stick.m > .85; }
  if (keys.ArrowLeft) cam.pan += 7 * t; if (keys.ArrowRight) cam.pan -= 7 * t;
  const speed = S.power === 1 ? 2 : 1, moving = ix || iy, gun = S.weapon === 'gun';
  // Taps are latched, because a quick one can start and end between two frames.
  const smash = ptr.smashTap || (ptr.actTap && !gun), sucking = ptr.suck || ptr.suckTap || ((ptr.act || ptr.actTap) && gun);
  ptr.actTap = ptr.suckTap = false; me.vac = false; me.pull = null;
  if (S.act !== 'hit' && smash) { ptr.smashTap = false; setWeapon('mallet'); S.act = 'hit'; S.anim = 0; S.struck = false; play('mallet1'); }
  if (moving) {
    const want = cam.pan + Math.atan2(-ix, iy) / RAD, d = angDiff(want - me.pan), s = 20 * t; me.pan += Math.abs(d) < s ? d : Math.sign(d) * s;
    if (S.act !== 'hit') { const v = (run ? 30 : 10) * speed * t; slide(me, Math.cos(want * RAD) * v, Math.sin(want * RAD) * v, 19); }
  }
  let frame = 0; S.vac = 0;
  if (S.act === 'hit') { // swing: a short lunge while the mallet comes down
    const v = 10 * Math.sin((S.anim * 1.2 + 35) * RAD) * speed * t; slide(me, Math.cos(me.pan * RAD) * v, Math.sin(me.pan * RAD) * v, 19);
    S.anim += 5 * t; frame = F.hit + clamp(int(S.anim * .3 / 2), 0, 14);
    if (S.anim > 14 && !S.struck) { const hx = p.x + Math.cos(me.pan * RAD) * 26, hy = p.y + Math.sin(me.pan * RAD) * 26; let best = null, bd = 24;
      for (const c of S.crates) { const d = boxDist(c, hx, hy); if (!c.going && d < bd && Math.abs(c.position.z + 25 - p.z) < 75) { bd = d; best = c; } } if (best) { S.struck = true; breakCrate(best); } }
    if (S.anim >= 45) { S.act = 'stand'; S.anim = 0; }
  } else {
    if (moving) { S.anim = (S.anim + (run ? 16 : 10) * t) % 100; frame = F.walk + int(S.anim * .21); } else S.anim = 0;
    if (sucking) { if (!gun) setWeapon('gun'); S.vac = 1; me.vac = true; suck(t); }
    if (sucking || (S.weapon === 'gun' && (ptr.shoot || S.shot))) frame = F.shoot;
    if (ptr.shootTap) { ptr.shootTap = false; shoot(); }
  }
  if (S.vac && (S.vacSnd -= t / TICKS) <= 0) { const s = play('vacuum'); S.vacSnd = s ? s.buffer.duration : 1; } if (!S.vac) S.vacSnd = 0;
  me.geometry = geo.fox[frame]; me.rotation.z = me.pan * RAD;
  const gz = ground(p.x, p.y) + 43; p.z += (gz - p.z) * Math.min(1, t * (gz > p.z ? 2.5 : 1));
}
function suck(t) { // the nearest landed chicken in a 60 degree cone, 350 units deep, is pulled in
  const me = S.me, p = me.position; let best = null, bd = 350;
  for (const k of S.chix) { if (k.mode !== 'walk') continue; const d = k.position.distanceTo(p); if (d < bd && (d < 45 || Math.abs(angDiff(Math.atan2(k.position.y - p.y, k.position.x - p.x) / RAD - me.pan)) < 30)) { bd = d; best = k; } }
  if (!best) return;
  me.pull = best; best.pulled = .15; best.position.lerp(p, 1 - Math.exp(-t / (S.power === 5 ? 1 : 3)));
  if (best.position.distanceTo(p) < 42) {
    const k = KIND[best.kind], dp = S.power === 4 ? 2 : 1;
    if (best.kind === 'black') { play('boobytrap'); if (S.power !== 3) { S.black++; S.total -= 10; } } else { play('chickensucked'); S[best.kind]++; S.total += k.pts * dp; }
    fx('catch', { p: best.position, kind: best.kind, pts: best.kind === 'black' ? (S.power === 3 ? 0 : -10) : k.pts * dp, mine: true }); drop(best); S.chix.splice(S.chix.indexOf(best), 1);
  }
}
function shoot() { // also picks up the Big Sucker if the mallet is out, and says why nothing comes out
  if (S.weapon !== 'gun') setWeapon('gun');
  if (S.total <= 0) say('CATCH CHICKENS FIRST!<small>Each shot costs 1 point</small>', 1.8); else if (!S.shot) { S.me.geometry = geo.fox[F.shoot]; fire(); }
}
function say(html, secs) { $('word').innerHTML = html; $('word').classList.add('on'); U?.say(html); S.wordT = secs; }
function fire() { // costs one point and flies straight ahead until it meets something
  S.total--; const me = S.me; let a = me.pan;
  if (S.rival?.visible && !S.rival.hit) { // he moves, so a shot that is nearly right is led onto him
    const r = S.rival, q = r.position, w = dist(q, me.position) / 1500, d = angDiff(Math.atan2(q.y + r.vy * w - me.position.y, q.x + r.vx * w - me.position.x) / RAD - a); if (Math.abs(d) < (isTouch ? 16 : 10)) a += d; }
  const s = S.shot = ent(geo.chix[0][20], mat('white_chix'), .8); s.position.copy(me.position); s.dx = Math.cos(a * RAD); s.dy = Math.sin(a * RAD); s.t = 0; fx('shot', { p: me.position }); burst('smoke', { x: s.position.x + s.dx * 30, y: s.position.y + s.dy * 30, z: s.position.z - 10 }, 8);
}
function stepShot(t) {
  const s = S.shot; if (!s) return; s.t += t; s.rotation.z += 1.1 * t;
  for (let left = 94 * t; left > 0 && S.shot; left -= 15) {
    const p = s.position, m = Math.min(left, 15); p.x += s.dx * m; p.y += s.dy * m; let hit = p.x < ROOM.x0 || p.x > ROOM.x1 || p.y < ROOM.y0 || p.y > ROOM.y1 || p.z < ground(p.x, p.y) + 4;
    const r = S.rival;
    if (r && r.visible && !hit && dist(p, r.position) < 34 && Math.abs(p.z - r.position.z) < 75) { hit = true; if (!r.hit) { r.hit = true; r.anim = 0; r.spin = 0; fade(r, true); S.cpu = Math.max(0, S.cpu - 30); fx('rival', { p: r.position }); } }
    if (!hit) for (const c of S.crates) if (!c.going && boxDist(c, p.x, p.y) < 12 && Math.abs(p.z - c.position.z - 25) < 45) { hit = true; break; }
    if (!hit) for (const q of S.trees) if (dist(p, q.position) < 38) { hit = true; fx('tree', { i: S.trees.indexOf(q) }); if (int(rnd(10)) === 5) for (let i = 0; i < 3; i++) addChicken('gold', q.position.x + rnd(60) - 30, q.position.y + rnd(60) - 30, q.position.z + 200); break; }
    if (hit) { p.x = clamp(p.x, ROOM.x0, ROOM.x1); p.y = clamp(p.y, ROOM.y0, ROOM.y1); burst('smoke', p, 40); play('exp'); drop(s); S.shot = null; }
  }
}

/* ---------- everything else that moves ---------- */
function stepWorld(t) {
  const dt = t / TICKS, me = S.me;
  if ((S.spawn += dt) >= 1) { S.spawn = 0; const n = k => S.crates.filter(c => c.type === k).length; if (n('chicken') < 20) addCrate('chicken'); if (n('power') + S.orbs.length < 5) addCrate('power'); if (n('booby') < 2) addCrate('booby'); }
  S.crates = S.crates.filter(c => { if (c.going) { c.a -= 20 * t; fade(c, true); if (c.a <= 0) { drop(c); return false; } } else if (c.a < 100) { c.a += 20 * t; fade(c, c.a < 100); } return true; });
  S.fly = S.fly.filter(b => { const p = b.position; flight(b, dt); p.x += b.vx * dt; p.y += b.vy * dt; b.anim = (b.anim + 20 * t) % 100; b.geometry = geo.chix[3][20 + int(b.anim * .2)]; const up = p.z - ground(p.x, p.y) - 15; if (b.vz < 0) { b.a = clamp(up * 2, 0, 100); fade(b, b.a < 100); } if (b.a <= 0) { drop(b); return false; } return true; }); // the trap's four are gone before they land
  for (const k of S.chix) stepChicken(k, t, dt);
  S.orbs = S.orbs.filter(o => {
    o.anim = (o.anim + 2 * t) % 100; o.geometry = geo.orb[int(o.anim * .2)]; const s = o.scale.x + o.grow * .19 * t; if (s <= 3) o.grow = 1; if (s >= 4) o.grow = -1; o.scale.setScalar(clamp(s, 3, 4));
    if (o.taken) { o.a -= 25 * t; fade(o, true); if (o.a <= 0) { play('powerup1'); drop(o); return false; } return true; }
    if (o.a < 100) { o.a += 10 * t; fade(o, o.a < 100); }
    if (dist(o.position, me.position) < 52) { o.taken = true; o.a = 100; setPower(o.type); } return true; });
  if (S.power && (S.powerT -= dt) <= 0) setPower(0);
  if (S.wordT > 0 && (S.wordT -= dt) <= 0) { $('word').classList.remove('on'); U?.hush(); }
  const r = S.rival;
  if (r) {
    if (r.wait > 0) { if ((r.wait -= dt) <= 0) { dropRival(); play('fox_howling'); } }
    else {
      if (r.hit) { r.a -= 5 * t; r.spin += t; r.rotation.z += r.spin * .09 * t; r.anim = (r.anim + 6 * t) % 100; r.geometry = geo.fox[F.dizzy + int(r.anim * .13)]; fade(r, true); if (r.a <= 0) { r.visible = false; r.wait = 5; burst('smoke', r.position, 50); play('oh_no'); } }
      else stepRival(r, t, dt); }
  }
  stepParts(t); suction[0].update(me, dt); suction[1].update(r && !r.hit && !(r.wait > 0) ? r : null, dt);
}
// The computer's fox. In the original he stood still and gained a point a second. Now he earns his points with your rules:
// he smashes crates, vacuums up what comes out, and pauses to think in between. He knows which crates are his own booby traps.
const RIVAL = { speed: 14, think: .8, pull: 7, reach: 230 };
const near = r => .5 * clamp(1 - dist(r.position, S.me.position) / 1100, 0, 1);
function pickGoal(r) {
  let best = null, bd = 1e9;
  for (const k of S.chix) { if (k.kind === 'black' || k.mode !== 'walk' || k === r.skip) continue; const d = dist(k.position, r.position) - (k.kind === 'gold' ? 150 : 0); if (d < 700 && d < bd) { bd = d; best = k; } }
  if (!best) for (const c of S.crates) { if (c.type !== 'chicken' || c.going || c === r.skip) continue; const d = dist(c.position, r.position); if (d < bd) { bd = d; best = c; } }
  r.goal = best; r.goalT = 0; r.skip = null;
}
function stepRival(r, t, dt) {
  const p = r.position, x0 = p.x, y0 = p.y; let frame = 0; r.vac = false; r.pull = null;
  if (r.act === 'hit') {
    r.anim += 5 * t; frame = F.hit + clamp(int(r.anim * .15), 0, 14); const c = r.goal;
    if (r.anim > 14 && c && !c.going && !c.dead) breakCrate(c, near(r));
    if (r.anim >= 45) { r.act = 'stand'; r.anim = 0; r.goal = null; r.think = RIVAL.think; }
  } else if (r.think > 0) r.think -= dt;
  else {
    if (!r.goal || r.goal.dead || r.goal.going) pickGoal(r);
    const g = r.goal;
    if (g) {
      if ((r.goalT += dt) > 9) { r.skip = g; r.goal = null; } // cannot get there: try something else
      const crate = !g.kind, gx = g.position.x + (crate ? 6.3 : 0), gy = g.position.y + (crate ? 3.5 : 0), d = Math.hypot(gx - p.x, gy - p.y);
      const want = Math.atan2(gy - p.y, gx - p.x) / RAD, a = angDiff(want - r.pan), turn = 20 * t;
      if (!(r.side > 0)) r.pan += Math.abs(a) < turn ? a : Math.sign(a) * turn;
      if (crate && boxDist(g, p.x, p.y) < 24) { if (Math.abs(a) < 25) { r.act = 'hit'; r.anim = 0; play('mallet1', near(r)); } }
      else if (!crate && d < RIVAL.reach && Math.abs(a) < 30) {
        frame = F.shoot; r.vac = true; r.pull = g; g.pulled = .15; g.position.lerp(p, 1 - Math.exp(-t / RIVAL.pull));
        if (g.position.distanceTo(p) < 42) { S.cpu += KIND[g.kind].pts; play('chickensucked', near(r)); fx('catch', { p: g.position, kind: g.kind, pts: 0, mine: false }); drop(g); S.chix.splice(S.chix.indexOf(g), 1); r.goal = null; r.think = RIVAL.think; }
      } else {
        const m = (r.side > 0 ? r.pan + r.dodge : r.pan) * RAD, v = RIVAL.speed * t; r.side -= dt; slide(r, Math.cos(m) * v, Math.sin(m) * v, 19);
        r.still = Math.hypot(p.x - x0, p.y - y0) < v * .45 ? r.still + dt : 0; if (r.still > .25) { r.still = 0; r.side = .5 + rnd(.5); r.dodge = Math.random() < .5 ? 80 : -80; } // walk around what is in the way
        r.anim = (r.anim + 11 * t) % 100; frame = F.walk + int(r.anim * .21);
      }
    }
  }
  r.vx = (p.x - x0) / dt; r.vy = (p.y - y0) / dt; r.geometry = geo.fox[frame]; r.rotation.z = r.pan * RAD;
  const gz = ground(p.x, p.y) + 43; p.z += (gz - p.z) * Math.min(1, t * (gz > p.z ? 2.5 : 1));
}
function stepChicken(k, t, dt) {
  const p = k.position; if (k.a < 100) { k.a += 40 * t; fade(k, k.a < 100); }
  k.anim = (k.anim + (k.mode === 'walk' ? 12 : 20) * t) % 100; const set = geo.chix[KIND[k.kind].uv];
  if (k.mode === 'walk') {
    k.geometry = set[int(k.anim * .2)]; if (k.pulled > 0) { k.pulled -= dt; k.rotation.z += t * .8; const by = S.me.pull === k ? S.me : S.rival; if (suctionOn && by) k.scale.setScalar(.8 * clamp(dist(k.position, by.position) / 110, .4, 1)); return; }
    k.scale.setScalar(.8);
    if ((k.turn -= dt) <= 0) turnChicken(k);
    const x = p.x, y = p.y, v = 5.6 * t; slide(k, k.dx * v, k.dy * v, 10); if (Math.abs(p.x - x) < v * .4 || Math.abs(p.y - y) < v * .4) { if (Math.abs(p.x - x) < v * .4) k.dx *= -1; if (Math.abs(p.y - y) < v * .4) k.dy *= -1; k.turn = .6 + rnd(1); }
    const g = ground(p.x, p.y) + 15; if (p.z > g + 1) { k.vz -= 6 * t; p.z = Math.max(g, p.z + k.vz * t); } else { p.z = g; k.vz = 0; }
    k.rotation.z += angDiff((Math.atan2(k.dy, k.dx) / RAD + 90) - k.rotation.z / RAD) * RAD * Math.min(1, t * .5); return;
  }
  k.geometry = set[20 + int(k.anim * .2)]; flight(k, dt); slide(k, k.vx * dt, k.vy * dt, 10);
  const g = ground(p.x, p.y) + 15; if (k.vz < 0 && p.z <= g) { p.z = g + 2; k.mode = 'walk'; k.vz = 11; k.dx = Math.sign(k.vx) || 1; k.dy = Math.sign(k.vy) || 1; k.turn = .5 + rnd(1.2); } // lands with a small hop and runs on the way it was going
}
// Thrown into the air: straight out from the crate, up and over in an arc. Speeds are units a second; the wings soften the way down.
function launch(o, dir, out, up) { o.vx = Math.cos(dir) * out; o.vy = Math.sin(dir) * out; o.vz = up; o.rotation.z = dir + Math.PI / 2; }
function flight(o, dt) { const g = o.vz > 0 ? 760 : 520; o.position.z += o.vz * dt - g * dt * dt / 2; o.vz -= g * dt; }
function placeCamera() { // 400 units behind, pulled in where a wall or a hill is in the way. Modern has a low fence, so the camera may pass over it.
  const far = modern ? 370 : 400, room = modern ? -330 : 16, gz = modern ? M.height : ground;
  cam.tilt = clamp(cam.tilt, -30, -10); const p = S.me.position, a = cam.pan * RAD, b = cam.tilt * RAD, h = Math.cos(b) * far, up = 40 + Math.sin(-b) * far; let k = 1;
  const nx = -Math.cos(a) * h, ny = -Math.sin(a) * h;
  for (const [d, lo, hi, o] of [[nx, ROOM.x0 + room, ROOM.x1 - room, p.x], [ny, ROOM.y0 + room, ROOM.y1 - room, p.y]]) if (d) k = Math.min(k, Math.max(.06, ((d > 0 ? hi : lo) - o) / d));
  for (let i = 1; i <= 20; i++) { const q = i / 20 * k; if (p.z + 40 * Math.min(1, q * 6) + (up - 40) * q < gz(p.x + nx * q, p.y + ny * q) + 14) { k = Math.max(.12, (i - 1) / 20 * k); break; } }
  camera.position.set(p.x + nx * k, p.y + ny * k, p.z + 40 + (up - 40) * k + (1 - k) * 110); // rises to look over the fox when it is close
  camera.lookAt(v3.set(p.x, p.y, p.z + 40));
  if (modern) { const s = M.shake; if (s > .1) { camera.position.x += rnd(s) - s / 2; camera.position.y += rnd(s) - s / 2; camera.position.z += rnd(s) - s / 2; } M.fadeTrees(camera, p); M.sky.position.copy(camera.position); M.sky.material.uniforms.blind.value = scene.fog === M.mist ? 1 : 0; }
  light(p); world.sky.position.copy(camera.position); world.sky.material.uniforms.blind.value = scene.fog ? 1 : 0;
}
const sunTo = new THREE.Vector3(420, 520, -900).normalize(), sunX = new THREE.Vector3(0, 0, 1).cross(sunTo).normalize(), sunY = sunTo.clone().cross(sunX);
function light(p) { // the sun follows in whole shadow pixels, so that still shadows do not shimmer
  const q = sun.target.position.copy(p), u = 1240 / sun.shadow.mapSize.x; for (const a of [sunX, sunY]) { const d = q.dot(a); q.addScaledVector(a, Math.round(d / u) * u - d); } sun.position.set(q.x - 420, q.y - 520, q.z + 900);
}

/* ---------- heads-up display ---------- */
const rc = $('radar').getContext('2d'), rImg = new Image(); rImg.src = 'ui/radar.png'; rc.scale(2, 2); // drawn as 256 x 256, twice as sharp
const HEAD = { 1: [24, 401, 76], 2: [28, 316, 78] }; // the rival's head in WinnerScn.png [x, y, size], by who you play
const warm = ['WinnerScn', 'LoserScn', 'HighScoreScn', 'exit', 'restart', ...Object.values(POWER).flatMap(p => [p.icon, p.info])].map(n => { const i = new Image(); i.src = `ui/${n}.png`; return i; }); // no pop-in later
window.TFwarm = warm; const shown = {};
const put = (id, v) => { if (shown[id] !== v) { shown[id] = v; $(id).textContent = v; } };
function hud() {
  $('bShoot').classList.toggle('empty', S.total <= 0); if (modern) { U?.hud(S, cam); return; }
  // the panel's art has Fedor on the left and Bedros on the right, whoever you play
  const [fedor, bedros] = mode === 1 ? [S.total, S.cpu] : [S.cpu, S.total];
  put('tFedor', fedor + ' pt'); put('tBedros', bedros + ' pt'); put('tTime', Math.max(0, Math.ceil(S.time)) + ' s');
  put('nW', S.white + ' White'); put('nR', S.red + ' Red'); put('nG', S.gold + ' Gold'); put('nB', S.black + ' Black');
  rc.clearRect(0, 0, 256, 256); if (rImg.complete && rImg.width) rc.drawImage(rImg, 0, 0, 256, 256);
  const p = S.me.position, c = Math.cos((90 - cam.pan) * RAD), s = Math.sin((90 - cam.pan) * RAD);
  const dot = (q, col, r) => { let x = (q.x - p.x) / 9, y = (q.y - p.y) / 9; const X = x * c - y * s, Y = x * s + y * c; if (Math.hypot(X, Y) < 118) { rc.fillStyle = col; rc.beginPath(); rc.arc(128 + X, 128 - Y, r, 0, TAU); rc.fill(); } };
  for (const k of S.chix) if (k.mode === 'walk') dot(k.position, '#ff2a1a', 5); dot(p, '#60e060', 6);
  put('rTag', rivalTag(S, mode === 1 ? 'Bedros' : 'Fedor'));
  if (S.rival?.visible) { const q = S.rival.position, x = (q.x - p.x) / 9, y = (q.y - p.y) / 9, [a, b, w] = HEAD[mode]; rivalMark(rc, { h: 128, R: 126, r: 27, X: 128 + x * c - y * s, Y: 128 - x * s - y * c, face: n => rc.drawImage(warm[0], a, b, w, w, -n / 2, -n / 2, n, n) }); }
}

/* ---------- screens ---------- */
const show = (id, on = true) => { $(id).hidden = !on; };
let big = 1;
const SHIFT = { title: [[-.2, .02], [0, -.09]], player: [[0, .1], [0, .08]], story: [[.24, 0], [0, .33]], end: [[.2, 0], [0, .3]] }; // where Modern's menus leave room for the foxes [wide, tall]
function layout() {
  const w = innerWidth, h = innerHeight, port = w < h; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = port ? 68 : 50; const [sx, sy] = modern && SHIFT[state]?.[+port] || [0, 0]; if (sx || sy) camera.setViewOffset(w, h, sx * w, sy * h, w, h); else camera.clearViewOffset(); camera.updateProjectionMatrix();
  M?.layout(h * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * RAD / 2)));
  if (puffs) puffs.material.uniforms.h.value = h * renderer.getPixelRatio() / (2 * Math.tan(camera.fov * RAD / 2));
  document.documentElement.classList.toggle('port', port);
  $('hud').style.setProperty('--s', isTouch ? clamp(Math.min(w / (port ? 640 : 1100), h / (port ? 900 : 560)), .5, 1) : clamp(Math.min(w / 1024, h / 768), .55, 1.25));
  $('end').style.setProperty('--c', Math.min(1.3, w / 460, h / 520)); big = Math.min(h / 800, w / 1024);
  for (const [id, need] of [['sTitle', 560], ['sPlayer', 660], ['sStory', 1024]]) { const st = id === 'sStory', s = Math.min(h / (st ? 800 : 690), w / need); $(id).style.transform = `scale(${s}) translate(-50%,${st ? -50 : -46}%)`; }
  if (state === 'story' && !modern) { // the story picture names Bedros as the enemy, so Player 2 gets the text version
    const pic = big >= .7 && mode === 1; show('sStory', pic); show('sStoryText', !pic);
    for (const e of document.querySelectorAll('.foe')) e.textContent = mode === 1 ? 'Bedros' : 'Fedor';
  }
}
addEventListener('resize', layout);
function go(s) {
  state = s; for (const id of ['sTitle', 'sPlayer', 'sStory', 'sStoryText', 'paused', 'end', 'mEnd']) show(id, false);
  const menu = inMenu(); show('screens', menu && !modern); show('mScreens', menu && modern); show('hud', !menu && !modern); show('mHud', s === 'play' && modern); show('touch', isTouch && s === 'play'); show('look', s === 'title');
  document.documentElement.dataset.state = s; $('word').classList.remove('on'); U?.hush();
  if (s === 'title') { show('sTitle'); song('start'); } if (s === 'player') { show('sPlayer'); song('start'); } layout();
  if (modern && M) { if (menu && !(S && S.menu)) stage(); if (s === 'title') M.setFocus(0); if (s === 'player') M.setFocus(0); if (s === 'story') { M.setFocus(mode); U.how(mode); } }
  if (s === 'pause') show('paused'); if (s === 'end') show(modern ? 'mEnd' : 'end'); setFog((s === 'pause' && !modern) || ((s === 'play' || s === 'pause') && S.power === 2));
}
function stage() { // Modern's menus: the two foxes stand in the meadow among a few chickens
  newGame(1); S.menu = true; S.front = 0; let best = [0, 0], bs = 1e9;
  for (let x = -500; x <= 500; x += 100) for (let y = -200; y <= 500; y += 100) { let hi = -1e9, lo = 1e9; for (const [a, b] of [[0, 0], [60, 0], [-60, 0], [0, -120], [0, -260], [80, -200], [-80, -200], [0, 120]]) { const h = M.height(x + a, y + b); hi = Math.max(hi, h); lo = Math.min(lo, h); } if (hi - lo < bs) { bs = hi - lo; best = [x, y]; } } // the flattest spot
  const [x, y] = best; S.front = y - 40; [[S.me, -38, -84], [S.rival, 38, -96]].forEach(([f, dx, pan]) => { f.position.set(x + dx, y, ground(x + dx, y) + 43); f.pan = pan; f.rotation.z = pan * RAD; f.visible = true; });
  const clear = (o, r) => Math.hypot(o.position.x - x, o.position.y - y) > r && !(Math.abs(o.position.x - x) < 150 && o.position.y < y + 60);
  S.crates = S.crates.filter(c => clear(c, 120) || (drop(c), false)); for (const c of S.crates) { c.a = 100; fade(c, false); } S.trees.forEach((t, i) => { const p = [[-330, 420], [360, 560], [-700, 700]][i]; t.position.set(x + p[0], y + p[1], ground(x + p[0], y + p[1]) - 4); });
  for (let i = 0; i < 14; i++) { const a = rnd(360) * RAD, d = 130 + rnd(330), k = addChicken(['white', 'red', 'white', 'gold'][i % 4], x + Math.cos(a) * d, Math.max(y - 20, y + 160 + Math.sin(a) * d * .8), 0); k.a = 100; fade(k, false); k.mode = 'walk'; k.vz = 0; k.position.z = ground(k.position.x, k.position.y) + 15; }
}
let lockAt = 0;
function lock() { if (isTouch) return; lockAt = performance.now(); try { $('view').requestPointerLock?.()?.catch?.(() => {}); } catch {} }
const locked = () => document.pointerLockElement === $('view');
function pause() { if (state !== 'play') return; release(); go('pause'); music.pause(); document.exitPointerLock?.(); }
function resume() { if (state !== 'pause') return; show('info', false); go('play'); if (track) music.play().catch(() => {}); lock(); }
function release() { for (const k in keys) keys[k] = false; for (const k in ptr) ptr[k] = false; stick.m = stick.x = stick.y = 0; sid = lid = null; knob(); rest(); }
let high = [400, 350, 300, 250, 200];
try { const h = JSON.parse(localStorage.getItem('timberfox.high')); if (Array.isArray(h) && h.length === 5 && h.every(Number.isFinite)) high = h; } catch {}
function finish() {
  release(); document.exitPointerLock?.(); go('end'); const win = S.total > S.cpu; song(win ? 'Triumph' : 'lose', 1, false); $('word').classList.remove('on');
  let at = high.findIndex(h => S.total > h); if (at >= 0) { high.splice(at, 0, S.total); high.length = 5; try { localStorage.setItem('timberfox.high', JSON.stringify(high)); } catch {} }
  $('score').classList.toggle('lose', !win); const T = { eW: 'White Chickens : ' + S.white, eR: 'Red Chickens : ' + S.red, eG: 'Gold Chickens : ' + S.gold, eB: 'Black Chickens : ' + S.black, eF: "Fedor's Score : " + (mode === 1 ? S.total : S.cpu), eC: "Bedros' Score : " + (mode === 1 ? S.cpu : S.total) };
  for (const k in T) $(k).textContent = T[k];
  $('high').replaceChildren(...high.map((v, i) => { const s = document.createElement('span'); s.textContent = v; s.style.top = [104, 176, 250, 328, 402][i] + 'px'; if (i === at) s.className = 'new'; return s; }));
  U?.end(S, high, at); show('score'); show('high', false); show('again', false); endAt = performance.now();
}
let endAt = 0;
$('score').onclick = () => { if (performance.now() - endAt < 700) return; show('score', false); show('high'); };
$('high').onclick = () => { show('high', false); show('again'); };
$('bExit').onclick = () => go('title'); $('bRestart').onclick = () => go('player');
$('bStart').onclick = () => go('player'); $('bP1').onclick = () => { mode = 1; go('story'); }; $('bP2').onclick = () => { mode = 2; go('story'); };
const begin = () => { if (modern) { M.begin(); U.begin(mode); } newGame(mode); go('play'); if (modern) say('GO!', .9); song('chicken_dance', .6); lock(); };
for (const b of $('look').children) b.onclick = () => setLook(b.dataset.look);
$('look').onkeydown = e => { if (/^Arrow/.test(e.code)) { e.preventDefault(); const all = [...$('look').children], n = all.length, b = all[(all.findIndex(q => q.dataset.look === chosen) + (/Right|Down/.test(e.code) ? 1 : n - 1)) % n]; setLook(b.dataset.look); b.focus(); } };
$('mPlay').onclick = () => go('player'); $('mBack').onclick = $('mMenu').onclick = () => go('title'); $('mBack2').onclick = () => go('player'); $('mHelp').onclick = () => help(true); $('mGo').onclick = $('mAgain').onclick = () => begin(); $('mPause').onclick = () => pause();
for (const n of [1, 2]) { const b = $('mP' + n); b.onclick = () => { mode = n; go('story'); }; b.onmouseenter = b.onfocus = () => { if (state === 'player') M?.setFocus(n); }; b.onmouseleave = b.onblur = () => { if (state === 'player') M?.setFocus(0); }; }
$('mGun').onclick = () => setWeapon('gun'); $('mMal').onclick = () => setWeapon('mallet');
$('sStory').onclick = $('sStoryText').onclick = begin;
const help = (on = $('help').hidden) => { if (on && state === 'play') pause(); show('help', on); };
$('bCtl').onclick = $('pHelp').onclick = () => help(true); $('help').onclick = () => help(false);
$('pResume').onclick = resume; $('pQuit').onclick = () => go('title'); $('pauseBtn').onclick = pause;
$('pSound').onclick = () => { muted = !muted; music.muted = muted; $('pSound').textContent = 'Sound: ' + (muted ? 'off' : 'on'); };
const suctionLabel = () => { $('pSuction').textContent = 'Sucking effect: ' + (suctionOn ? 'on' : 'off'); }; suctionLabel();
$('pSuction').onclick = () => { suctionOn = !suctionOn; suctionLabel(); if (!suctionOn) for (const f of suction) f.g.visible = false; try { localStorage.setItem('timberfox.suction', suctionOn ? 'on' : 'off'); } catch {} };

/* ---------- input ---------- */
addEventListener('keydown', e => {
  if (state === 'play' || state === 'pause') { if (/^(Space|Arrow|F1|Tab)/.test(e.code)) e.preventDefault(); }
  if (e.repeat) return;
  if (e.code === 'F1') { e.preventDefault(); help(); return; }
  if (!$('help').hidden) { if (e.code === 'Escape' || e.code === 'Space') { e.preventDefault(); help(false); } return; }
  if (e.code === 'Space' || e.code === 'KeyP' || (e.code === 'Escape' && !locked())) { if (state === 'play') { pause(); document.activeElement?.blur?.(); } else if (state === 'pause' && e.target.tagName !== 'BUTTON') resume(); }
  if (state !== 'play') return; keys[e.code] = true; if (e.code === 'Digit1') setWeapon('gun'); if (e.code === 'Digit2') setWeapon('mallet');
});
addEventListener('keyup', e => { keys[e.code] = false; }); addEventListener('blur', () => { if (state === 'play') pause(); });
document.addEventListener('pointerlockchange', () => { if (!locked() && state === 'play') pause(); });
addEventListener('contextmenu', e => e.preventDefault());
const look = (dx, dy, k) => { cam.pan -= dx * k; cam.tilt = clamp(cam.tilt - dy * k * .6, -30, -10); };
const down = k => { ptr[k] = ptr[k + 'Tap'] = true; };
let sid = null, lid = null, lx = 0, ly = 0;
const rest = () => { const k = $('stick'); k.style.left = k.style.top = k.style.bottom = ''; k.classList.remove('on'); }; // Modern's stick appears where the thumb lands
const knob = () => { $('stick').firstElementChild.style.transform = `translate(${stick.x * 42}px,${-stick.y * 42}px)`; };
function steer(e) { const r = $('stick').getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / 48, y = -(e.clientY - r.top - r.height / 2) / 48; const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } stick.x = x; stick.y = y; stick.m = Math.min(1, m); knob(); }
$('view').addEventListener('pointerdown', e => {
  if (state !== 'play') return; window.focus();
  if (isTouch) { if (e.clientX < innerWidth * .45 && sid === null) { sid = e.pointerId; if (modern) { const k = $('stick'); k.style.left = clamp(e.clientX - 60, 4, innerWidth) + 'px'; k.style.top = clamp(e.clientY - 60, 4, innerHeight - 124) + 'px'; k.style.bottom = 'auto'; k.classList.add('on'); } steer(e); } else if (lid === null) { lid = e.pointerId; lx = e.clientX; ly = e.clientY; } return; }
  if (!locked() && performance.now() - lockAt > 1500) lock(); if (e.button === 0) down('act'); if (e.button === 2) down('shoot');
});
// while the pointer is locked, a second button arrives as pointermove, so read the mouse events
addEventListener('mousedown', e => { if (!isTouch && state === 'play' && e.target === $('view')) { if (e.button === 0) down('act'); if (e.button === 2) down('shoot'); } });
addEventListener('mouseup', e => { if (isTouch) return; if (e.button === 0) ptr.act = false; if (e.button === 2) ptr.shoot = false; });
addEventListener('mousemove', e => { if (!isTouch && state === 'play') look(clamp(e.movementX, -150, 150), clamp(e.movementY, -150, 150), .14); });
addEventListener('pointermove', e => { if (!isTouch) return; if (e.pointerId === sid) steer(e); else if (e.pointerId === lid) { look(e.clientX - lx, e.clientY - ly, .32); lx = e.clientX; ly = e.clientY; } });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === sid) { sid = null; stick.m = stick.x = stick.y = 0; knob(); rest(); } if (e.pointerId === lid) lid = null; });
for (const [id, k] of [['bSmash', 'smash'], ['bSuck', 'suck'], ['bShoot', 'shoot']]) { const b = $(id); b.addEventListener('pointerdown', e => { e.preventDefault(); b.setPointerCapture(e.pointerId); down(k); b.classList.add('dn'); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(n, () => { ptr[k] = false; b.classList.remove('dn'); }); }
$('wGun').onclick = () => setWeapon('gun'); $('wMal').onclick = () => setWeapon('mallet');
for (const b of document.querySelectorAll('[data-info]')) { b.onmouseenter = () => { if (isTouch) return; $('info').src = `ui/${b.dataset.info}.png`; show('info'); }; b.onmouseleave = () => show('info', false); }
document.addEventListener('touchmove', e => { if (!e.target.closest?.('#sStoryText,.menu,.sheet')) e.preventDefault(); }, { passive: false });
document.addEventListener('gesturestart', e => e.preventDefault());

/* ---------- main loop ---------- */
function step(dt) {
  const t = dt * TICKS; stepPlayer(t); stepShot(t); stepWorld(t); S.time -= dt; setFog(S.power === 2);
  if (S.time <= 0) finish();
}
let last = 0, slow = 0;
function frame(now) {
  const raw = now - last, dt = Math.min(.1, raw / 1000 || 0); last = now;
  if (modern && state === 'play' && raw < 200) { slow = clamp(slow + (raw > 24 ? 1 : -1.5), 0, 90); if (slow >= 90 && renderer.getPixelRatio() > 1) { slow = 0; renderer.setPixelRatio(Math.max(1, renderer.getPixelRatio() - .3)); layout(); } } // a slower device gets fewer pixels, not fewer frames
  if (state === 'play') { for (let left = dt; left > 1e-4 && state === 'play'; left -= 1 / 30) step(Math.min(left, 1 / 30)); placeCamera(); if (!modern) hud(); }
  if (modern && S) {
    if (inMenu()) { const t = dt * TICKS; for (const k of S.chix) { if (k.position.y < S.front) k.dy = 1; stepChicken(k, t, dt); } } // no chicken right in front of the lens
    M.update(state === 'pause' ? 0 : dt, S, state, S.mode); if (state === 'play') { hud(); U.frame(dt); }
    if (inMenu()) light(M.menuCamera(camera, dt, S, state, mode, innerWidth < innerHeight)); else if (state === 'end') { cam.pan += dt * 12; placeCamera(); }
  }
  if (S && (modern || ['play', 'pause', 'end'].includes(state))) renderer.render(scene, camera);
}
$('sTitle').classList.add('wait'); layout(); go('title');
setLook(chosen);
load().then(async () => {
  initParts(); try { await Promise.race([Promise.all([document.fonts.load('40px "Lilita One"'), document.fonts.load('800 20px Nunito')]), new Promise(f => setTimeout(f, 2500))]); } catch {}
  ready = true; await setLook(chosen); document.documentElement.classList.add('ready'); $('sTitle').classList.remove('wait'); renderer.setAnimationLoop(frame); window.TF = { setLook, get look() { return chosen; }, get M() { return M; }, scene, camera, suction, addChicken, get S() { return S; }, cam, ptr, keys, step, begin, go, finish, breakCrate, addOrb, frame, renderer, get state() { return state; } }; })
  .catch(e => { console.error(e); $('load').textContent = $('mLoad').textContent = 'The game could not load. Please refresh the page.'; });
