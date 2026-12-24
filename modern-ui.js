// Menus, in-game display and result card of the Modern and Anime looks (each has its own pictures). It reads the game's state and never changes the rules.
import { icon, ORB } from './modern.js';
import { rivalMark, rivalTag } from './radar.js';
const $ = id => document.getElementById(id), TAU = Math.PI * 2, RAD = Math.PI / 180;
const NAME = { 1: 'Fedor', 2: 'Bedros' }, FACE = { 1: 'fox', 2: 'blackfox' }, HENS = ['white', 'red', 'gold', 'black'], DOT = { white: '#ffffff', red: '#ff6a3a', gold: '#ffd02e', black: '#5b4a86' };
export function createModernUI({ M, POWER, ROOM, isTouch, camera, vec }) {
  const pics = {}, pic = (what, bg) => { const k = what + bg; if (!pics[k]) { const c = pics[k] = document.createElement('canvas'); c.width = c.height = 160; M.portrait(c, what, bg); } return pics[k]; };
  const paint = (c, what, bg) => { c.width = c.height = 160; c.getContext('2d').drawImage(pic(what, bg), 0, 0); };
  const dress = () => { for (const c of document.querySelectorAll('canvas[data-pic]')) paint(c, c.dataset.pic, c.dataset.bg); }; dress();
  const shown = {}, put = (id, v) => { if (shown[id] === v) return false; shown[id] = v; $(id).textContent = v; return true; };
  const bump = e => { e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); };
  const map = $('mMap'), mc = map.getContext('2d'), ring = $('mRing'), LEN = 2 * Math.PI * 27; ring.style.strokeDasharray = LEN; mc.setTransform(2, 0, 0, 2, 0, 0); // drawn as 240 x 240, twice as sharp
  const pops = []; let mode = 1, power = 0, ghost = 0;
  function pop(p, text, cls) { if (pops.length > 14) pops.shift().e.remove(); const e = document.createElement('span'); e.textContent = text; e.className = cls; $('mPops').append(e); pops.push({ e, x: p.x, y: p.y, z: p.z + 40 + M.height(p.x, p.y) * 0, t: 0 }); }
  const fly = (kind, p) => { // the caught chicken flies to its counter
    vec.set(p.x, p.y, p.z).project(camera); const c = document.createElement('canvas'); paint(c, kind, '#d8ecff'); c.className = 'fly'; const b = $('mBag_' + kind).getBoundingClientRect(), x = (vec.x + 1) / 2 * innerWidth, y = (1 - vec.y) / 2 * innerHeight; $('mPops').append(c);
    const a = c.animate([{ transform: `translate(${x - 26}px,${y - 26}px) scale(1.1)`, opacity: 1 }, { transform: `translate(${(x + b.left) / 2 - 26}px,${Math.min(y, b.top) - 50}px) scale(1)`, opacity: 1, offset: .5 }, { transform: `translate(${b.left + 14 - 26}px,${b.top + 14 - 26}px) scale(.5)`, opacity: .6 }], { duration: 480, easing: 'ease-in' }); a.onfinish = a.oncancel = () => { c.remove(); bump($('mBag_' + kind)); };
  };
  return {
    dress, // puts this look's pictures back into the shared menus
    begin(m) { mode = m; for (const k in shown) delete shown[k]; for (const p of pops.splice(0)) p.e.remove(); $('mPops').replaceChildren(); paint($('mFaceMe'), FACE[m], m === 1 ? '#ffd9a6' : '#c9cdf2'); paint($('mFaceHim'), FACE[3 - m], m === 1 ? '#c9cdf2' : '#ffd9a6'); $('mHimName').textContent = NAME[3 - m]; $('mBoard').dataset.me = m; power = 0; },
    how(m) { $('mHowTitle').textContent = 'You are ' + NAME[m]; $('mHowText').textContent = m === 1 ? 'The harvest failed, and your brother Bedros is stealing the chickens of Chixland. Score more than he does before the time runs out.' : 'The harvest failed, and Foxville needs chickens. Score more than your brother Fedor does before the time runs out.'; for (const e of document.querySelectorAll('.mFoe')) e.textContent = NAME[3 - m]; },
    fx(type, d) {
      if (type === 'catch' && d.mine) { pop(d.p, (d.pts > 0 ? '+' : '') + d.pts, d.pts < 0 ? 'bad' : d.pts > 5 ? 'gold' : ''); fly(d.kind, d.p); }
      if (type === 'rival') pop(d.p, '−30', 'gold'); if (type === 'trap') pop(d.p, d.safe ? 'Safe!' : '−10', d.safe ? 'gold' : 'bad');
    },
    say(html) { const w = $('mWord'); w.innerHTML = html; w.classList.remove('on'); void w.offsetWidth; w.classList.add('on'); }, hush() { $('mWord').classList.remove('on'); },
    frame(dt) { // floating numbers
      for (let i = pops.length - 1; i >= 0; i--) { const p = pops[i]; p.t += dt; if (p.t > .95) { p.e.remove(); pops.splice(i, 1); continue; } vec.set(p.x, p.y, p.z + p.t * 46).project(camera); const u = p.t / .95; p.e.style.transform = `translate(${(vec.x + 1) / 2 * innerWidth}px,${(1 - vec.y) / 2 * innerHeight}px) translate(-50%,-50%) scale(${u < .15 ? .4 + u * 5.4 : 1.2 - Math.min(1, (u - .15) * 4) * .2})`; p.e.style.opacity = vec.z > 1 ? 0 : Math.min(1, (1 - u) * 3); }
    },
    hud(S, cam) {
      const left = Math.max(0, Math.ceil(S.time)); if (put('mMe', S.total)) bump($('mMe')); if (put('mHim', S.cpu)) bump($('mHim')); put('mTime', left); ring.style.strokeDashoffset = LEN * (1 - Math.max(0, S.time) / 200); $('mClock').classList.toggle('low', left <= 20);
      const sum = Math.max(S.total, 0) + Math.max(S.cpu, 0), k = sum ? Math.max(S.total, 0) / sum : .5; ghost += (k - ghost) * .15; $('mLead').firstElementChild.style.width = Math.round((.06 + .88 * ghost) * 1000) / 10 + '%';
      for (const h of HENS) put('mN_' + h, S[h]);
      if (power !== S.power) { power = S.power; $('mPow').hidden = !power; if (power) { const c = $('mPowIcon'), x = c.getContext('2d'); x.clearRect(0, 0, 96, 96); x.save(); x.translate(48, 48); icon(x, power, 58, power === 5 ? '#5566a8' : '#fff'); x.restore(); $('mPow').style.setProperty('--c', ORB[power].d); $('mPow').style.setProperty('--b', ORB[power].c); $('mPowName').textContent = POWER[power].name; } }
      if (power) $('mPowBar').style.transform = `scaleX(${Math.max(0, S.powerT / 10)})`;
      for (const [id, w] of [['mGun', 'gun'], ['mMal', 'mallet']]) $(id).classList.toggle('sel', S.weapon === w); $('mShot').classList.toggle('empty', S.total <= 0);
      // the map turns with the camera
      const x = mc, n = 240, h = n / 2, p = S.me.position, a = (90 - cam.pan) * RAD, c = Math.cos(a), s = Math.sin(a), R = h - 6, sc = R / 1000; x.clearRect(0, 0, n, n); x.save(); x.beginPath(); x.arc(h, h, R, 0, TAU); x.clip(); x.fillStyle = '#173a2fcc'; x.fillRect(0, 0, n, n);
      const at = (X, Y) => { const u = (X - p.x) * sc * 1.15, v = (Y - p.y) * sc * 1.15; return [h + u * c - v * s, h - (u * s + v * c)]; };
      x.fillStyle = '#6fc84bdd'; x.beginPath(); for (const [X, Y] of [[ROOM.x0, ROOM.y0], [ROOM.x1, ROOM.y0], [ROOM.x1, ROOM.y1], [ROOM.x0, ROOM.y1]]) x.lineTo(...at(X, Y)); x.closePath(); x.fill();
      const dot = (q, col, r, edge) => { const [X, Y] = at(q.x, q.y); x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fillStyle = col; x.fill(); if (edge) { x.lineWidth = 3; x.strokeStyle = edge; x.stroke(); } };
      x.fillStyle = '#8a5423'; for (const q of S.crates) if (!q.going) { const [X, Y] = at(q.position.x, q.position.y); x.fillRect(X - 5, Y - 5, 10, 10); } for (const t of S.trees) dot(t.position, '#2f8a3c', 9); for (const o of S.orbs) dot(o.position, ORB[o.type].c, 6, '#fff'); for (const q of S.chix) if (q.mode === 'walk') dot(q.position, DOT[q.kind], 5.5, '#1a2b20');
      x.save(); x.translate(h, h); x.rotate(-(S.me.pan - cam.pan) * RAD); x.fillStyle = '#fff'; x.strokeStyle = '#12332a'; x.lineWidth = 3; x.beginPath(); x.moveTo(0, -14); x.lineTo(10, 10); x.lineTo(0, 5); x.lineTo(-10, 10); x.closePath(); x.stroke(); x.fill(); x.restore(); x.restore();
      x.lineWidth = 6; x.strokeStyle = '#fff'; x.beginPath(); x.arc(h, h, R, 0, TAU); x.stroke();
      put('mTag', rivalTag(S, NAME[3 - mode]));
      if (S.rival?.visible) { const [X, Y] = at(S.rival.position.x, S.rival.position.y); rivalMark(x, { h, R, r: 27, X, Y, face: w => x.drawImage(pic(FACE[3 - mode], mode === 1 ? '#c9cdf2' : '#ffd9a6'), -w / 2, -w / 2, w, w) }); }
    },
    end(S, high, at) {
      const win = S.total > S.cpu, tie = S.total === S.cpu; $('mEnd').classList.toggle('lose', !win); $('mEndTitle').textContent = win ? 'You win!' : tie ? 'So close!' : NAME[3 - mode] + ' wins'; $('mEndSub').textContent = win ? `${S.total - S.cpu} ahead of ${NAME[3 - mode]}` : tie ? 'A tie goes to your rival' : `${S.cpu - S.total} behind. Try again?`;
      paint($('mEndMe'), FACE[mode], mode === 1 ? '#ffd9a6' : '#c9cdf2'); paint($('mEndHim'), FACE[3 - mode], mode === 1 ? '#c9cdf2' : '#ffd9a6'); $('mEndHimName').textContent = NAME[3 - mode];
      const t0 = performance.now(), count = () => { const u = Math.min(1, (performance.now() - t0) / 900), e = 1 - (1 - u) ** 3; $('mEndMeN').textContent = Math.round(S.total * e); $('mEndHimN').textContent = Math.round(S.cpu * e); if (u < 1) requestAnimationFrame(count); }; count();
      for (const h of HENS) $('mE_' + h).textContent = S[h]; $('mBest').replaceChildren(...high.map((v, i) => { const s = document.createElement('li'); s.textContent = v; if (i === at) s.className = 'new'; return s; }));
    }
  };
}
