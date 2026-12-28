/* The two of them, drawn as puppets. A pose is a flat object of numbers, so any two poses can be blended.
   Coordinates: feet at 0,0, up is negative. "a" is the limb on the left of the screen, "b" the one on the right. */
const TAU = Math.PI * 2, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => { t = clamp(t); return t * t * (3 - 2 * t); };

const STAND = { x: 0, y: 0, s: 1, hx: 0, hy: -128, lean: 0, tilt: 0, yaw: 0, ax: -38, ay: -132, bx: 38, by: -132, ea: 1, eb: -1,
  fax: -17, fay: 0, fbx: 17, fby: 0, ka: .4, kb: -.4, eyes: 0, mouth: 0, sway: 0 };
const pose = o => ({ ...STAND, ...o });
const mix = (p, q, t) => { const r = {}; for (const k in STAND) r[k] = lerp(p[k], q[k], t); return r; };

const HER = { skin: '#a8683f', shade: '#8b5030', glow: '#c4804f', top: '#0fa587', topShade: '#0b8069', shoe: '#fff', her: true };
const HIM = { skin: '#b67a52', shade: '#96603e', glow: '#cf946a', top: '#fffaf2', topShade: '#ddd2c6', leg: '#2c3a5c', shoe: '#fff', her: false };
const DARK = '#1c100d', GOLD = '#f4c14f';

function joint(ax, ay, bx, by, l, bend) {           // where the elbow or knee goes
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1;
  const m = Math.min(d, l * 2 - .5); bx = ax + dx / d * m; by = ay + dy / d * m;
  const h = Math.sqrt(l * l - m * m / 4) * bend;
  return [(ax + bx) / 2 - dy / d * h, (ay + by) / 2 + dx / d * h, bx, by];
}
function elbow(ax, ay, bx, by, l, side) {             // elbows hang down and out, whatever the hand does
  const d = Math.hypot(bx - ax, by - ay) || 1, px = -(by - ay) / d, py = (bx - ax) / d;
  return joint(ax, ay, bx, by, l, clamp((px * side * .75 + py * .66) * 3.2, -1, 1));
}
const INK = '#3b1a22';
function line(c, pts, w, col) {
  c.beginPath(); c.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
  c.lineWidth = w; c.strokeStyle = col; c.stroke();
}
function blob(c, x, y, rx, ry, col, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); c.fillStyle = col; c.fill(); }

function person(c, k, p) {
  c.save(); c.translate(p.x, p.y); c.scale(p.s, p.s);
  c.lineCap = c.lineJoin = 'round';
  const cs = Math.cos(p.lean), sn = Math.sin(p.lean);
  const T = (x, y) => [p.hx + x * cs - y * sn, p.hy + x * sn + y * cs];      // body space to puppet space
  const sh = k.her ? 25 : 31, [sax, say] = T(-sh, -84), [sbx, sby] = T(sh, -84);
  const [la, lay] = T(-13, 0), [lb, lby] = T(13, 0);
  const A = joint(la, lay, p.fax, p.fay - 8, 64, p.ka), B = joint(lb, lby, p.fbx, p.fby - 8, 64, p.kb);

  // legs and shoes
  for (const [hx, hy, J] of [[la, lay, A], [lb, lby, B]]) {
    const lw = k.her ? 17 : 23; line(c, [hx, hy, ...J], lw + 3.2, INK); line(c, [hx, hy, ...J], lw, k.her ? k.shade : '#1f2a48'); line(c, [hx - 2.5, hy, J[0] - 2.5, J[1], J[2] - 2.5, J[3]], lw - 5, k.her ? k.skin : k.leg);
    const f = p.yaw * 7;
    c.beginPath(); c.ellipse(J[2] + f, J[3] + 3, 17, 9, 0, Math.PI, 0); c.lineTo(J[2] + f + 17, J[3] + 8); c.lineTo(J[2] + f - 17, J[3] + 8); c.fillStyle = k.shoe; c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.fill();
    line(c, [J[2] + f - 15, J[3] + 8, J[2] + f + 15, J[3] + 8], 3, '#d9527c');
  }

  // body
  if (k.her) {
    const skirt = g => { line(c, [la, lay, lerp(la, A[0], .92), lerp(lay, A[1], .92)], 38 + g, INK); line(c, [lb, lby, lerp(lb, B[0], .92), lerp(lby, B[1], .92)], 38 + g, INK); }; skirt(3.2);
    line(c, [la, lay, lerp(la, A[0], .92), lerp(lay, A[1], .92)], 38, k.top); line(c, [lb, lby, lerp(lb, B[0], .92), lerp(lby, B[1], .92)], 38, k.top);
    c.beginPath(); c.moveTo(la - 12, lay - 6); c.lineTo(A[0] - 14, A[1]); c.lineTo(B[0] + 14, B[1]); c.lineTo(lb + 12, lby - 6); c.fillStyle = k.top; c.fill();
    // the printed band from her green dress
    const u = .74, bx0 = lerp(la - 14, A[0] - 17, u), by0 = lerp(lay, A[1], u), bx1 = lerp(lb + 14, B[0] + 17, u), by1 = lerp(lby, B[1], u);
    c.lineCap = 'butt'; line(c, [bx0, by0, bx1, by1], 21, '#b3301c'); line(c, [bx0, by0, bx1, by1], 16, '#e9b548');
    for (let i = 1; i < 6; i++) blob(c, lerp(bx0, bx1, i / 6), lerp(by0, by1, i / 6), 4, 5.5, i % 2 ? '#c23a20' : k.top, .6);
    c.lineCap = 'round';
  }
  const neck = T(0, -100);
  line(c, [...T(0, -80), ...neck], 21, k.shade);
  c.beginPath(); c.moveTo(...T(-sh - 3, -78)); c.quadraticCurveTo(...T(-sh, -95), ...T(-11, -95)); c.lineTo(...T(11, -95));
  c.quadraticCurveTo(...T(sh, -95), ...T(sh + 3, -78));
  const w = k.her ? 19 : 26; c.quadraticCurveTo(...T(w, -40), ...T(k.her ? 27 : 27, 4)); c.lineTo(...T(k.her ? -27 : -27, 4)); c.quadraticCurveTo(...T(-w, -40), ...T(-sh - 3, -78));
  c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.fillStyle = k.top; c.fill();
  c.save(); c.clip(); c.globalAlpha = .55; c.beginPath(); c.moveTo(...T(8, -100)); c.quadraticCurveTo(...T(26, -50), ...T(10, 8)); c.lineTo(...T(50, 8)); c.lineTo(...T(50, -100)); c.closePath(); c.fillStyle = k.topShade; c.fill(); blob(c, ...T(0, -92), 30, 15, k.topShade); c.restore();
  c.beginPath(); c.moveTo(...T(-12, -96)); c.quadraticCurveTo(...T(p.yaw * 5, k.her ? -72 : -76), ...T(12, -96)); c.fillStyle = k.skin; c.fill();
  if (k.her) {
    line(c, [...T(-20, -42), ...T(20, -42)], 10, '#e9b548'); line(c, [...T(-20, -48), ...T(20, -48)], 2, '#b3301c'); line(c, [...T(-20, -36), ...T(20, -36)], 2, '#b3301c');
  } else {
    const o = p.yaw * 5;
    line(c, [...T(o, -78), ...T(o, 2)], 2, k.topShade);
    for (let i = 0; i < 4; i++) blob(c, ...T(o + 4, -66 + i * 19), 2, 2, '#b9a999');
    line(c, [...T(12, -58), ...T(23, -58), ...T(23, -43), ...T(12, -43), ...T(12, -58)], 1.6, k.topShade);
    for (const d of [-1, 1]) { c.beginPath(); c.moveTo(...T(d * 10, -101)); c.lineTo(...T(d * 21, -90)); c.lineTo(...T(d * 12, -76)); c.lineTo(...T(o * .5, -80)); c.closePath(); c.fillStyle = '#fff'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = k.topShade; c.stroke(); }
  }

  head(c, k, p, T(0, -134));

  // arms over everything, so hands can hold things
  const hands = [];
  for (const [sx, sy, hx, hy, e] of [[sax, say, p.ax, p.ay, -1], [sbx, sby, p.bx, p.by, 1]]) {
    const J = elbow(sx, sy, hx, hy, 50, e);
    line(c, [sx, sy, ...J], 15.6, INK); blob(c, J[2], J[3], 10.6, 10.6, INK); line(c, [sx, sy, ...J], 12.6, k.shade); line(c, [sx - 1.5, sy - 1, J[0] - 1.5, J[1] - 1, J[2] - 1.5, J[3] - 1], 9.5, k.skin);
    const q = k.her ? .42 : 1, ex = lerp(sx, J[0], q), ey = lerp(sy, J[1], q);
    line(c, [sx, sy, ex, ey], 21.4, INK); line(c, [sx, sy, ex, ey], 18.4, k.topShade); line(c, [sx - 2, sy - 1, ex - 2, ey - 1], 14.5, k.top);
    if (!k.her) line(c, [J[0], J[1], lerp(J[0], J[2], .25), lerp(J[1], J[3], .25)], 17, k.top);
    blob(c, J[2], J[3], 9, 9, k.shade); blob(c, J[2] - 1, J[3] - 1, 7.6, 7.6, k.skin);
    if (k.her) blob(c, lerp(J[0], J[2], .84), lerp(J[1], J[3], .84), 3, 3, GOLD);
    hands.push([J[2], J[3]]);
  }
  c.restore();
  return hands.map(([x, y]) => [p.x + x * p.s, p.y + y * p.s]);
}

function twist(c, x0, y0, cx, cy, x1, y1, w, tone) {  // one of her copper twists
  c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1);
  c.lineWidth = w; c.strokeStyle = '#43190f'; c.stroke();
  c.lineWidth = w - 2.6; c.strokeStyle = tone; c.stroke();
  c.setLineDash([2.5, 5.5]); c.lineWidth = w - 4.5; c.strokeStyle = '#f0a964'; c.stroke(); c.setLineDash([]);
}

function head(c, k, p, [x, y]) {
  c.save(); c.translate(x, y); c.rotate(p.lean * .5 + p.tilt); c.scale(.93, .93);
  const f = p.yaw * 11, sw = p.sway, tones = ['#b5622f', '#cc7638', '#9c5127'];

  if (k.her) {                                       // hair behind her face
    blob(c, -f * .4, -10, 49, 48, '#3a1c12');
    for (let i = 0; i < 15; i++) { const u = i / 7 - 1, a = Math.abs(u); twist(c, u * 40 - f * .4, -22, u * 62 - f * .5, 12, u * 55 - f * .7 + sw * (1.2 - a * .3), 58 + (i * 7 % 5) * 4 - a * 12, 10, tones[i % 3]); }
  } else {                                           // swept back, a few curls loose at the nape
    blob(c, -f * .5, -12, 46, 45, DARK);
    { const d = p.yaw > .1 ? -1 : 1; blob(c, d * 37 + sw * .5, 30, 11, 16, DARK, d * .3); } c.lineWidth = 2.4; c.strokeStyle = DARK;
    for (let i = 0; i < 9; i++) { const d = p.yaw > .1 ? -1 : 1; c.beginPath(); c.arc(d * (34 + i % 3 * 6) + sw * .5, 24 + (i / 3 | 0) * 9, 5.5, 0, TAU); c.stroke(); }
  }
  // ears
  for (const d of [-1, 1]) { const ex = d * 42 - f * .45; blob(c, ex, 6, 8, 11, k.shade); blob(c, ex - d, 6, 5.5, 8, k.skin); if (k.her) { c.beginPath(); c.arc(ex + d, 18, 5, 0, TAU); c.lineWidth = 2.4; c.strokeStyle = GOLD; c.stroke(); } }
  // face
  const face = () => { c.beginPath(); c.moveTo(-41, -8); c.bezierCurveTo(-42, -62, 42, -62, 41, -8); c.bezierCurveTo(42, 22, 27, k.her ? 47 : 50, 0 + f * .25, k.her ? 49 : 52); c.bezierCurveTo(-27, k.her ? 47 : 50, -42, 22, -41, -8); c.closePath(); };
  face(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.fillStyle = k.skin; c.fill();
  c.save(); face(); c.clip();
  blob(c, f - 24, 17, 14, 11, k.glow); blob(c, f + 24, 17, 14, 11, k.glow); blob(c, f, -30, 20, 9, k.glow);
  c.globalAlpha = .5; c.beginPath(); c.moveTo(-50, -60); c.lineTo(50, -60); c.lineTo(50, 60); c.lineTo(20, 60); c.quadraticCurveTo(38, 30, 37 + f * .2, -6); c.quadraticCurveTo(34 + f * .3, -24, 24 + f * .5, -29); c.quadraticCurveTo(f * .5, -38, -24 + f * .5, -29); c.quadraticCurveTo(-35 + f * .3, -22, -38, 0); c.lineTo(-50, 0); c.closePath(); c.fillStyle = k.shade; c.fill(); c.globalAlpha = 1;
  if (k.her) { c.globalAlpha = .35; blob(c, f - 25, 18, 10, 7, '#d4553f'); blob(c, f + 25, 18, 10, 7, '#d4553f'); c.globalAlpha = 1; }
  if (!k.her) {                                      // chin beard
    c.beginPath(); c.moveTo(f - 27, 33); c.quadraticCurveTo(f - 19, 33, f - 15, 38); c.quadraticCurveTo(f, 43, f + 15, 38); c.quadraticCurveTo(f + 19, 33, f + 27, 33); c.lineTo(f + 26, 70); c.lineTo(f - 26, 70); c.fillStyle = '#251612'; c.fill();
    // short sides and hairline
    c.beginPath(); c.moveTo(-60, -70); c.lineTo(60, -70); c.lineTo(60, 2); c.lineTo(39, -2); c.quadraticCurveTo(40 + f * .3, -30, 26 + f * .5, -39); c.quadraticCurveTo(f * .5, -48, -26 + f * .5, -39); c.quadraticCurveTo(-40 + f * .3, -30, -39, -2); c.lineTo(-60, 2); c.fillStyle = DARK; c.fill();
  }
  c.restore();

  // eyes
  const shut = clamp(p.eyes);
  for (const d of [-1, 1]) {
    const ex = f * 1.25 + d * 18.5, ey = -3;
    if (k.her) { c.globalAlpha = .4; blob(c, ex, ey - 6, 11, 6, '#5c3040'); c.globalAlpha = 1; }
    if (shut < .6) {
      const o = 1 - shut * 1.3, ew = 10.5, eh = (k.her ? 12 : 9.5) * o, ix = ex + p.yaw * 3;
      c.save(); c.beginPath(); c.moveTo(ex - ew, ey + 1); c.quadraticCurveTo(ex - ew * .6, ey - eh * 1.15, ex, ey - eh); c.quadraticCurveTo(ex + ew * .8, ey - eh * .95, ex + ew, ey + 1); c.quadraticCurveTo(ex + ew * .4, ey + eh * .85, ex, ey + eh * .8); c.quadraticCurveTo(ex - ew * .5, ey + eh * .85, ex - ew, ey + 1); c.closePath(); c.fillStyle = '#fffaf5'; c.fill(); c.clip();
      blob(c, ix, ey - 1, 7.6, 9.6, '#241009'); blob(c, ix, ey + 3, 6, 5.8, '#7a3d1c'); blob(c, ix, ey + 5, 4.4, 3.2, '#c97b3a'); blob(c, ix, ey - 1, 3.4, 4.2, '#160805');
      c.globalAlpha = .35; c.fillStyle = '#5a2b34'; c.fillRect(ex - 12, ey - eh - 2, 24, 5.5); c.globalAlpha = 1;
      blob(c, ix + 2.6, ey - 4.6, 2.9, 3.3, '#fff'); blob(c, ix - 2.8, ey + 3.4, 1.5, 1.7, '#fff'); c.restore();
      c.beginPath(); c.moveTo(ex - 11, ey + 1); c.quadraticCurveTo(ex - ew * .6, ey - eh * 1.2, ex, ey - eh - .5); c.quadraticCurveTo(ex + ew * .8, ey - eh, ex + 11, ey + 1);
    } else { c.beginPath(); c.moveTo(ex - 10, ey - 1); c.quadraticCurveTo(ex, ey + (k.her ? 9 : -10), ex + 10, ey - 1); }
    c.lineWidth = k.her ? 3.6 : 3; c.strokeStyle = DARK; c.stroke();
    if (k.her) line(c, [ex + d * 10, ey, ex + d * 15, ey - 4], 2.6, DARK);
    c.beginPath(); c.moveTo(ex - d * 9, ey - 18); c.quadraticCurveTo(ex + d * 3, ey - (k.her ? 24 : 24), ex + d * 13, ey - 15); c.lineWidth = k.her ? 3.6 : 6; c.strokeStyle = k.her ? '#3a2017' : DARK; c.stroke();
  }
  // nose
  c.beginPath(); c.moveTo(f * 1.5 - 8, 11); c.quadraticCurveTo(f * 1.5 - 7, 17, f * 1.5, 16); c.quadraticCurveTo(f * 1.5 + 7, 17, f * 1.5 + 8, 11); c.lineWidth = 2.8; c.strokeStyle = k.shade; c.stroke();

  // mouth
  const m = clamp(p.mouth), mx = f * 1.3, my = k.her ? 30 : 29, mw = lerp(k.her ? 13 : 14, k.her ? 21 : 19, m), open = m * 13;
  if (!k.her) { c.beginPath(); c.moveTo(mx - mw - 3, my - 3); c.quadraticCurveTo(mx - 10, my - 9, mx, my - 6 + m * 2); c.quadraticCurveTo(mx + 10, my - 9, mx + mw + 3, my - 3); c.lineWidth = 3.2; c.strokeStyle = '#2b1914'; c.stroke(); }
  if (m > .12) {
    const lips = g => { c.beginPath(); c.moveTo(mx - mw - g, my - 6 - g * .3); c.quadraticCurveTo(mx, my + 5 - g * 1.4, mx + mw + g, my - 6 - g * .3); c.quadraticCurveTo(mx, my + open * 1.6 + 8 + g * 1.5, mx - mw - g, my - 6 - g * .3); c.closePath(); };
    lips(2.4); c.fillStyle = k.her ? '#9a4650' : '#94504a'; c.fill();
    lips(0); c.fillStyle = '#5a1822'; c.fill(); c.save(); c.clip(); blob(c, mx, my + open * .15, mw, 3 + open * .5, '#fff'); c.restore();
  } else {
    c.beginPath(); c.moveTo(mx - mw, my - 4); c.quadraticCurveTo(mx, my + 8, mx + mw, my - 4); c.quadraticCurveTo(mx, my + 17, mx - mw, my - 4); c.fillStyle = k.her ? '#a5505a' : '#a2605a'; c.fill();
    c.beginPath(); c.moveTo(mx - mw, my - 4); c.quadraticCurveTo(mx, my + 8, mx + mw, my - 4); c.lineWidth = 2.4; c.strokeStyle = '#5a2520'; c.stroke();
  }
  if (k.her) {                                       // gold septum ring and nose hoop
    c.strokeStyle = GOLD; c.lineWidth = 2.6; c.beginPath(); c.arc(f * 1.5, 17.5, 4.4, 0, Math.PI); c.stroke();
    c.lineWidth = 2.2; c.beginPath(); c.arc(f * 1.5 - 9, 12.5, 3, 1.2, 5); c.stroke();
    // dark roots, then twists swept over the top
    c.beginPath(); c.moveTo(-43, -2); c.bezierCurveTo(-46, -66, 46, -66, 43, -2); c.quadraticCurveTo(38 + f * .3, -30, 24 + f * .5, -37); c.quadraticCurveTo(f * .5, -46, -24 + f * .5, -37); c.quadraticCurveTo(-38 + f * .3, -30, -43, -2); c.fillStyle = '#2a140e'; c.fill();
    for (let i = 0; i < 13; i++) { const u = i / 6 - 1, q = 1 - u * u; twist(c, u * 38 + f * .45, -14 - q * 29, u * 50 + f * .1, -34 - q * 34, u * 57 - f * .5 + sw * .3, -8 - q * 50 + (i % 2) * 5, 10, tones[(i + 1) % 3]); }
  } else {                                           // combed back, with flyaway curls
    c.strokeStyle = '#4d3a3c'; c.lineWidth = 2; for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 8 + f * .5, -44 + Math.abs(i) * 1.4); c.quadraticCurveTo(i * 11, -52 + Math.abs(i) * 1.6, i * 12 - f * .7, -56 + Math.abs(i) * 2.6); c.stroke(); }
    c.strokeStyle = DARK; c.lineWidth = 1.5;
    for (let i = 0; i < 11; i++) { const a = Math.PI * (1.06 + i / 10 * .88), q = 45 + (i * 5 % 3) * 1.5, X = Math.cos(a) * q - f * .4 + sw * .3, Y = -11 + Math.sin(a) * q; c.beginPath(); c.moveTo(X, Y); c.bezierCurveTo(X + Math.cos(a) * 9, Y - 9, X + Math.cos(a) * 13 + 6, Y - 5, X + Math.cos(a) * 8 + 4, Y - 1); c.stroke(); }
  }
  c.restore();
}
