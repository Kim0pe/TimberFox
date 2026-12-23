// The rival's mark on the radar, shared by both looks. It reads the game's state and never changes the rules.
const TAU = Math.PI * 2, RED = '#ff2f45', STEP = 50; // STEP: world units shown as 1 m
const still = matchMedia('(prefers-reduced-motion:reduce)');
const metres = (me, rival) => Math.max(1, Math.round(Math.hypot(rival.x - me.x, rival.y - me.y) / STEP));
// Text beside the radar: who the rival is and how far away
export const rivalTag = (S, name) => S.rival?.visible ? `${name} ${metres(S.me.position, S.rival.position)} m` : `${name} is out`;
// x: 2D context, h: centre of the radar, R: its radius, r: size of the mark, X and Y: the rival's place on it, face(size): draws his head around 0,0
export function rivalMark(x, { h, R, r, X, Y, face }) {
  let u = X - h, v = Y - h; const d = Math.hypot(u, v), rim = R - r - 9, far = d > rim;
  if (far) { u *= rim / d; v *= rim / d; } // out of range: he waits at the edge, with an arrow pointing his way
  x.save(); x.translate(h + u, h + v);
  if (!still.matches) { const near = 1 - Math.min(1, d / rim), k = performance.now() / (1300 - 700 * near) % 1; x.globalAlpha = 1 - k; x.strokeStyle = RED; x.lineWidth = 4; x.beginPath(); x.arc(0, 0, r + k * r, 0, TAU); x.stroke(); x.globalAlpha = 1; }
  if (far) { x.save(); x.rotate(Math.atan2(v, u)); x.fillStyle = RED; x.beginPath(); x.moveTo(r + 12, 0); x.lineTo(r * .55, -r * .85); x.lineTo(r * .55, r * .85); x.closePath(); x.fill(); x.restore(); }
  x.save(); x.beginPath(); x.arc(0, 0, r, 0, TAU); x.clip(); face(r * 2); x.restore();
  x.lineWidth = 4; x.strokeStyle = RED; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.stroke(); x.restore();
}
