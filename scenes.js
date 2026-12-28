/* Nine places along one road. Each scene is drawn around its own middle, with the ground at y = 0 and up negative.
   p runs 0 to 1 while the scene is on screen, t is seconds, W is how wide the view is (a phone is about 460). */
let W = 460;
// everything Riri can change by touching the scenes
const PLAY = { swirl: 0, swing: { a: .2, v: 0 }, spin: -9, laugh: -9, wish: -9, gust: -9, love: -9, near: 0, held: false };
const bits = [];                                       // petals, popcorn, hearts, sparks: { x, y, vx, vy, g, life, max, kind, col, s }
const spray = (n, fn) => { for (let i = 0; i < n && bits.length < 420; i++) { const b = { g: 0, life: 0, max: 1.6, s: 1, vx: 0, vy: 0, r: Math.random() * 6, ...fn(i) }; bits.push(b); } };
const rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
function glow(c, x, y, r, col, al = 1) { if (col.length === 4) col = '#' + [...col.slice(1)].map(v => v + v).join(''); const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(.35, col + '66'); g.addColorStop(1, col + '00'); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha *= al; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
function fade(c, y0, y1, a, b) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
function burst(x, y) { const col = pick(['#ff7fa3', '#ffd36b', '#8fe3ff', '#c9a8ff', '#ffb27a', '#9dffc9']), two = pick(['#fff', '#ffe9b8', col]); spray(64, i => { const a = i / 64 * TAU, v = i % 3 ? rnd(150, 170) : rnd(70, 90); return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 34, drag: 1.5, max: rnd(1.5, 2.3), kind: 'spark', col: i % 3 ? col : two, s: 1.1 }; }); bits.push({ x, y, vx: 0, vy: 0, g: 0, life: 0, max: .5, kind: 'flash', col, s: 1, r: 0 }); }
const wob = (t, sp, am, ph = 0) => Math.sin(t * sp + ph) * am;
function box(c, x, y, w, h, r, col) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = col; c.fill(); }
function poly(c, pts, col) { c.beginPath(); c.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]); c.closePath(); c.fillStyle = col; c.fill(); }
function heart(c, x, y, s, col, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-14, -2, -8, -12, 0, -5); c.bezierCurveTo(8, -12, 14, -2, 0, 8); c.fillStyle = col; c.fill(); c.restore(); }
function hearts(c, x, y, t, n, cols, rise = 90) { for (let i = 0; i < n; i++) { const u = (t * .28 + i / n) % 1; c.globalAlpha = Math.sin(u * Math.PI); heart(c, x + Math.sin(u * 5 + i * 2) * 24 + (i % 3 - 1) * 14, y - u * rise, .8 + i % 3 * .35, cols[i % cols.length], wob(t, 1, .3, i)); } c.globalAlpha = 1; }
function cup(c, x, y, s, col, fro, more = 0, t = 0) {
  c.save(); c.translate(x, y); c.scale(s, s);
  const T = [[-10, 19]]; for (let i = 0; i < more; i++) T.push([-19 - i * 9, 18 - i * .8]); T.push([-19 - more * 9, 14], [-27 - more * 9, 8]);
  T.forEach(q => q.push(Math.sin(t * 3 + q[0] * .06) * more * .5 * -q[0] * .02));
  for (const [dy, r, dx] of T) { blob(c, dx, dy, r, 8, fro); blob(c, dx - r * .3, dy - 3, r * .4, 2, '#fff'); c.lineWidth = 1.6; c.strokeStyle = 'rgba(120,20,60,.3)'; c.stroke(); }
  poly(c, [-20, -9, 20, -9, 14, 22, -14, 22], col); line(c, [-19, -8, 19, -8], 4, '#fff'); heart(c, 0, 8, .7, '#fff');
  c.restore();
}
function phone(c, x, y, rot) { c.save(); c.translate(x, y); c.rotate(rot); box(c, -8, -17, 16, 34, 4, '#15152c'); box(c, -6, -14, 12, 27, 2, '#bfe6ff'); c.restore(); }
function bulbs(c, x0, x1, y, sag, t, al = .7) {
  c.beginPath(); c.moveTo(x0, y); c.quadraticCurveTo((x0 + x1) / 2, y + sag * 2, x1, y); c.lineWidth = 2.5; c.strokeStyle = 'rgba(0,0,0,.45)'; c.stroke();
  const n = Math.round(Math.abs(x1 - x0) / 42);
  for (let i = 1; i < n; i++) { const u = i / n, x = lerp(x0, x1, u), yy = y + sag * 4 * u * (1 - u) + 8; glow(c, x, yy, 40, '#ffb347', al); c.globalAlpha = .75 + wob(t, 2.2, .25, i * 1.7); blob(c, x, yy, 6, 7, '#fff1b8'); c.globalAlpha = 1; }
}
function plant(c, x, s, col, pot) { c.save(); c.translate(x, 0); c.scale(s, s); for (let i = -3; i <= 3; i++) { c.save(); c.translate(0, -44); c.rotate(i * .36); blob(c, 0, -44 + Math.abs(i) * 5, 11, 42, i % 2 ? col[0] : col[1]); c.restore(); } poly(c, [-24, -50, 24, -50, 17, 0, -17, 0], pot); c.restore(); }
function room(c, wall, skirt, half) {
  c.fillStyle = wall; c.fillRect(-half, -900, half * 2, 900); c.fillStyle = skirt; c.fillRect(-half, -26, half * 2, 26);
  for (const d of [-1, 1]) { c.fillRect(d * half - 9, -900, 18, 900); }
  c.fillStyle = fade(c, -900, 0, 'rgba(255,255,255,.22)', 'rgba(60,10,70,.26)'); c.fillRect(-half, -900, half * 2, 900);
}
function windowNight(c, x, y, w, h, frame, sky) { box(c, x - 9, y - 9, w + 18, h + 18, 8, frame); box(c, x, y, w, h, 3, sky); c.fillStyle = frame; c.fillRect(x + w / 2 - 3, y, 6, h); c.fillRect(x, y + h * .45, w, 6); }
function acacia(c, x, s, trunk, leaf) {
  c.save(); c.translate(x, 0); c.scale(s, s); c.lineCap = 'round';
  c.strokeStyle = trunk; for (const [w, a, b, d, e] of [[17, 0, -110, 0, -170], [11, 0, -110, -70, -225], [11, 0, -110, 78, -232], [7, 0, -165, 26, -240]]) { c.lineWidth = w; c.beginPath(); c.moveTo(0, 6); c.lineTo(a, b); c.quadraticCurveTo(a, b - 50, d, e); c.stroke(); }
  for (const [a, b, r, q] of [[-70, -240, 95, 24], [72, -250, 105, 26], [0, -272, 110, 27]]) blob(c, a, b, r, q, leaf); c.restore();
}
function sofa(c, x, w, col, dark, seat) { box(c, x - w / 2, -165, w, 150, 26, dark); box(c, x - w / 2 + 24, -86, w - 48, 56, 14, col); box(c, x - w / 2 - 14, -118, 44, 104, 20, col); box(c, x + w / 2 - 30, -118, 44, 104, 20, col); for (const d of [-1, 1]) c.fillStyle = '#2b1a3f', c.fillRect(x + d * (w / 2 - 26) - 5, -16, 10, 16); }

// two people walking to the right, hand in hand; d is distance walked
function walking(d, t, gap = 60) {
  const one = (x, ph) => { const f = d / 30 + ph, lift = q => -Math.max(0, Math.cos(q)) * 20; return pose({ x, hy: -124 + Math.abs(Math.sin(f)) * -5, yaw: .55, lean: .03, fax: Math.sin(f) * 34, fay: lift(f), fbx: -Math.sin(f) * 34, fby: lift(f + Math.PI), ka: -.42, kb: -.42, sway: -4 + Math.sin(f * 2) * 3, tilt: Math.sin(f) * .03, eyes: Math.sin(t * .9 + ph) > .985 ? 1 : 0, mouth: .45 + Math.sin(t * .7 + ph * 2) * .3 }); };
  const him = one(-gap, 0), her = one(gap, .5), s = Math.sin(d / 30) * 6;
  Object.assign(him, { bx: gap / 1.05 - 3, by: -128 + s, eb: -1, ax: -40 + Math.sin(d / 30) * 22, ay: -138, yaw: .7 });
  Object.assign(her, { ax: -gap - 3, ay: -134 + s, ea: 1, bx: 36 + Math.sin(d / 30) * 22, by: -138, yaw: .35 });
  return { him, her };
}
const spoon = (t, ph, rest, mouth) => { const u = ease((Math.sin(t * 1.5 + ph) - .2) * 1.6); return [lerp(rest[0], mouth[0], u), lerp(rest[1], mouth[1], u)]; };
const HIM_S = 1.05;

let tree;
function blossom() {                                   // the jacaranda, painted once: dark petals underneath, light on top
  if (tree) return tree; tree = document.createElement('canvas'); tree.width = 1440; tree.height = 680; const g = tree.getContext('2d'); g.scale(2, 2);
  let n = 9; const R = () => (n = n * 16807 % 2147483647) / 2147483647;
  const lumps = [[110, 215, 74], [215, 175, 92], [335, 160, 92], [450, 170, 84], [550, 190, 72], [625, 225, 52], [60, 255, 46]];
  ['#4a2b8c', '#6a42b4', '#8a5fd0', '#ab86e6', '#d3bafa', '#fbe9ff'].forEach((col, l) => { for (const [x, y, r] of lumps) for (let i = 0; i < 95 - l * 12; i++) { const a = R() * TAU, q = Math.sqrt(R()) * r * (1.06 - l * .1); blob(g, x + Math.cos(a) * q - l * 5, y + Math.sin(a) * q * .62 - l * 9 + 14, 9.5 - l, 6.5 - l * .8, col, R() * 3); } });
  return tree;
}

const SCENES = [
{ // froyo
  sky: ['#55b1f0', '#9bd8f8', '#fff0e6', '#ffd3da'], hill: '#8fd0b4', ground: '#cf3b68', rope: '#fff4f6', edge: '#f3a5bd', ink: '#10265a', lit: '#fff4d8', dark: '#5a3f9a',
  back(c, p, t) {
    box(c, -205, -470, 640, 470, 10, '#fff'); box(c, -185, -345, 400, 345, 6, '#ffe3ea'); box(c, 245, -345, 160, 345, 6, '#8ed8cb');
    for (let i = 0; i < 4; i++) { const x = -150 + i * 62; box(c, x - 25, -318, 50, 62, 8, ['#0fa587', '#ffb52e', '#d63f6c', '#7b4bb8'][i]); cup(c, x, -280, .72, '#fff', ['#d9f7ee', '#fff0c4', '#ffd0df', '#e5d3ff'][i]); }
    c.fillStyle = fade(c, -405, -200, 'rgba(90,40,120,.38)', 'rgba(90,40,120,0)'); c.fillRect(-205, -405, 640, 205);
    poly(c, [245, -250, 330, -345, 372, -345, 245, -205], 'rgba(255,255,255,.4)');
    for (let i = 0; i < 16; i++) { const x = -222 + i * 42; c.fillStyle = i % 2 ? '#fff' : '#d63f6c'; c.beginPath(); c.moveTo(x + 6, -470); c.lineTo(x + 48, -470); c.lineTo(x + 42, -405); c.arc(x + 21, -405, 21, 0, Math.PI); c.closePath(); c.fill(); }
    // counter and the machine the whole road pours from
    box(c, 108, -128, 330, 128, 8, '#d63f6c'); box(c, 98, -140, 350, 18, 9, '#fff');
    box(c, 134, -330, 84, 190, 16, '#eef3f5'); box(c, 144, -318, 64, 52, 8, '#0fa587'); heart(c, 176, -291, 1.5, '#fff'); box(c, 164, -262, 24, 30, 6, '#a9b8bf'); line(c, [176, -244, 204 + wob(t, 2, 2), -236], 7, '#5b6a72');
  },
  pour: true,
  pose(p, t) {
    const come = ease(p / .45), him = pose({ s: HIM_S, x: lerp(-165, -66, come), yaw: .6, eyes: 0, mouth: .5, sway: 0 }), her = pose({ x: 48, yaw: lerp(-.3, -.6, come), mouth: lerp(.15, 1, ease((p - .3) * 3)), eyes: p > .55 && Math.sin(t * .9) > -.1 ? 1 : 0, sway: wob(t, 1.4, 2), tilt: wob(t, 1.2, .04) });
    const st = Math.sin(come * 9) * 26 * (come < 1 ? 1 : 0); him.fax += st; him.fbx -= st;
    const e = spoon(t, 0, [10, -168], [-8, -238]); her.ax = -20; her.ay = -158; her.bx = p < .55 ? e[0] : 14; her.by = p < .55 ? e[1] : -170;
    const got = ease((p - .5) * 6), wave = [66, -246 + wob(t, 9, 9)];
    him.bx = lerp(wave[0] - wob(t, 9, 9), 22, got); him.by = lerp(wave[1], -158, got); him.eb = lerp(-.8, -1, got);
    const h = spoon(t, 2, [-4, -170], [6, -232]); him.ax = lerp(-38, h[0], got); him.ay = lerp(-132, h[1], got); him.mouth = lerp(.7, .5, got); him.got = got;
    return { him, her };
  },
  props(c, H, p, t) { cup(c, H.her[0][0], H.her[0][1] - 8, .95, '#7b4bb8', '#ffd0df', PLAY.swirl, t); line(c, [...H.her[1], H.her[1][0] - 9, H.her[1][1] - 15], 4, '#ffb52e'); const g = ease((p - .5) * 6); if (g > .1) { cup(c, H.him[1][0], H.him[1][1] - 8, .95 * g, '#7b4bb8', '#fff0c4'); line(c, [...H.him[0], H.him[0][0] + 9, H.him[0][1] - 15], 4, '#ffb52e'); hearts(c, -8, -330, t, 5, ['#d63f6c', '#fff']); } }
},
{ // dates
  sky: ['#191146', '#4a2370', '#c04d7d', '#ffa36b'], hill: '#4f2160', ground: '#220c2b', rope: '#cfa7ec', edge: '#9a6bc4', stars: .5, city: 1, ink: '#ffe9d2', lit: '#ffb36b', dark: '#2b1260',
  back(c, p, t) {
    const h = Math.max(W / 2 + 40, 420);
    for (const d of [-1, 1]) { line(c, [d * 215, 0, d * 215, -450], 9, '#1b0922'); }
    bulbs(c, -215, 215, -446, 34, t); bulbs(c, 215, Math.min(h + 120, 520), -446, 26, t); bulbs(c, -h - 120, -215, -446, 26, t);
    for (const d of [-1, 1]) { for (const x of [118]) { box(c, d * x - 34, -178, 68, 100, 16, '#e25a4e'); box(c, d * x - 36, -84, 72, 16, 8, '#c4443e'); line(c, [d * x - 27, -70, d * x - 32, 0], 7, '#1b0922'); line(c, [d * x + 27, -70, d * x + 32, 0], 7, '#1b0922'); } }
    plant(c, -340, 1.3, ['#2c7a5b', '#1e5e48'], '#e25a4e'); plant(c, 340, 1.3, ['#2c7a5b', '#1e5e48'], '#e25a4e');
  },
  pose(p, t) {
    const clink = ease((p - .3) * 5) * ease((.75 - p) * 5), sit = d => ({ hy: -84, fax: d * 30 - 10, fbx: d * 30 + 12, ka: -d * .7, kb: -d * .7, yaw: d * .75, lean: d * .05 });
    const him = pose({ ...sit(1), s: HIM_S, x: -118, bx: lerp(62, 100, clink), by: lerp(-118, -196, clink), eb: -1, ax: 42, ay: -108, ea: 1, mouth: .4 + wob(t, 3, .3), eyes: 0 });
    const her = pose({ ...sit(-1), x: 118, ax: lerp(-66, -104, clink), ay: lerp(-122, -206, clink), ea: 1, bx: -42, by: -112, eb: -1, mouth: .75 + wob(t, 2, .25), eyes: Math.sin(t * .8) > .3 ? 1 : 0, sway: wob(t, 1.4, 2), tilt: wob(t, 1.1, .05) });
    return { him, her };
  },
  props(c, H, p, t) {
    line(c, [0, -90, 0, 0], 12, '#1b0922'); poly(c, [-88, -106, 88, -106, 98, -46, 64, -60, 32, -44, 0, -60, -32, -44, -64, -60, -98, -46], '#fff'); box(c, -92, -112, 184, 12, 6, '#ffe9ef');
    glow(c, 0, -160, 210 + wob(t, 7, 8), '#ff9a3c', .6); box(c, -7, -146, 14, 36, 3, '#fff3dc'); blob(c, wob(t, 8, 1.4), -158, 5, 12 + wob(t, 11, 1.5), '#ffb52e'); blob(c, 0, -153, 2.6, 6, '#fff');
    for (const d of [-1, 1]) { blob(c, d * 46, -113, 25, 5, '#d8b9e8'); blob(c, d * 46, -117, 14, 6, '#e8894a'); }
    const [gx, gy] = H.him[1], [hx, hy] = H.her[0];
    for (const [x, y] of [[gx, gy], [hx, hy]]) { poly(c, [x - 11, y - 34, x + 11, y - 34, x + 6, y - 11, x - 6, y - 11], 'rgba(255,255,255,.45)'); poly(c, [x - 9, y - 27, x + 9, y - 27, x + 5, y - 12, x - 5, y - 12], '#ff6f61'); line(c, [x, y - 11, x, y + 6], 3, 'rgba(255,255,255,.7)'); }
    if (p > .42 && p < .7) for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + t; line(c, [Math.cos(a) * 22, -238 + Math.sin(a) * 22, Math.cos(a) * 32, -238 + Math.sin(a) * 32], 3, '#ffe08a'); }
  }
},
{ // the park, a swing under a jacaranda
  sky: ['#58b7ee', '#a5def7', '#eefadf', '#d8f0b0'], hill: '#7cc474', ground: '#3c7d3a', rope: '#a9d86a', edge: '#6da83e', ink: '#0d3a3a', lit: '#fff7c2', dark: '#1f5a6e',
  back(c, p, t) {
    c.lineCap = 'round'; c.strokeStyle = '#5a3d35';
    c.lineWidth = 46; c.beginPath(); c.moveTo(-178, 10); c.quadraticCurveTo(-150, -200, -168, -430); c.stroke();
    c.lineWidth = 22; c.beginPath(); c.moveTo(-162, -300); c.quadraticCurveTo(-60, -440, 190, -452); c.stroke();
    c.drawImage(blossom(), -390, -640, 720, 340);
    for (let i = 0; i < 26; i++) blob(c, -240 + (i * 97 % 520), -4 + i % 3 * 3, 8, 3.4, '#a981e0');
    for (const x of [-420, 330, 470]) { blob(c, x, -26, 56, 36, '#4f9a48'); blob(c, x + 40, -20, 44, 28, '#63b057'); }
  },
  sw(t) { const a = PLAY.swing.a; return { a, x: 78 - Math.sin(a) * 345, y: -440 + Math.cos(a) * 345 }; },
  pose(p, t) {
    const { a, x, y } = this.sw(t), kick = clamp(-a * 3, -1, 1), near = ease(a * 3 + .3);
    const her = pose({ x: 0, hx: x, hy: y - 6, lean: a * .9 - .05, yaw: .15, fax: x + 28 + kick * 34, fay: y + 100 - Math.abs(kick) * 26, fbx: x + 50 + kick * 34, fby: y + 98 - Math.abs(kick) * 30, ka: -.8, kb: -.8, ax: x - 50, ay: y - 104, bx: x + 50, by: y - 104, ea: -1, eb: 1, eyes: a < .02 ? 1 : 0, mouth: 1, sway: PLAY.swing.v * 26, tilt: -a * .3 });
    const reach = clamp((x - 40 - -146) / HIM_S, 40, 82);
    const him = pose({ s: HIM_S, x: -146, yaw: .75, lean: .1 + (1 - near) * .05, bx: reach, by: -178, ax: reach - 16, ay: -160, ea: -1, eb: -1, mouth: .8, fax: -28, fbx: 16, eyes: Math.sin(t) > .95 ? 1 : 0 });
    return { him, her };
  },
  mid(c, t) { const { a, x, y } = this.sw(t); for (const d of [-45, 45]) line(c, [78 + d, -445, x + d * Math.cos(a), y + d * Math.sin(a)], 4, '#f0dcae'); line(c, [x - 52 * Math.cos(a), y - 52 * Math.sin(a) + 5, x + 52 * Math.cos(a), y + 52 * Math.sin(a) + 5], 11, '#b5652d'); },
  front(c, p, t) { for (let i = 0; i < 18; i++) { const u = (t * .09 + i * .137) % 1; c.globalAlpha = Math.min(1, (1 - u) * 5); blob(c, -260 + (i * 71 % 520) + wob(t, 1.1, 18, i), -430 + u * 430, 6, 3.6, i % 2 ? '#a981e0' : '#7f51bd', t + i); } c.globalAlpha = 1; }
},
{ // her place
  sky: ['#ffb27a', '#ffd09a', '#ffe6bd', '#ffe6bd'], hill: '#eaa06c', ground: '#7a3524', rope: '#ffe2b0', edge: '#dca35c', ink: '#4f1d12', lit: '#ffd89a', dark: '#6b2444',
  back(c, p, t) {
    room(c, '#f9c592', '#c96f45', 420); c.globalAlpha = .5; for (let x = -390; x < 400; x += 60) { c.fillStyle = '#f5b67c'; c.fillRect(x, -900, 22, 874); } c.globalAlpha = 1;
    windowNight(c, -196, -432, 120, 140, '#fff', '#2d2f6e'); blob(c, -160, -396, 13, 13, '#fff3c4'); bulbs(c, -40, 215, -430, 26, t, .22); bulbs(c, -420, -215, -430, 26, t, .22); bulbs(c, 215, 420, -430, 26, t, .22);
    for (const [x, y, w, h, q] of [[20, -370, 62, 76, '#0fa587'], [98, -352, 76, 58, '#d63f6c']]) { box(c, x, y, w, h, 3, '#fff'); box(c, x + 7, y + 7, w - 14, h - 14, 2, q); heart(c, x + w / 2, y + h / 2, 1.3, '#fff'); }
    blob(c, 0, 4, 230, 14, '#d63f6c'); sofa(c, 0, 330, '#0f8f8a', '#0b6d6c'); plant(c, -290, 1.35, ['#3c8f55', '#2b7044'], '#fff'); line(c, [300, 0, 300, -300], 8, '#7a3524'); poly(c, [262, -290, 338, -290, 320, -360, 280, -360], '#ffe9b8'); glow(c, 300, -310, 260, '#ffb867', .5); glow(c, 0, -400, 300, '#ffb867', .22);
  },
  pose(p, t) {
    const near = ease((p - .25) * 2), br = wob(t, 1.5, 1.5), look = Math.sin(t * .6) > -.4, ha = t - PLAY.laugh < 2.2;
    return { him: pose({ s: HIM_S, x: -52, hy: -90, yaw: look ? .7 : .1, lean: .03, tilt: near * .06, bx: 62, by: -152 + br, eb: -1, ax: -30, ay: -96, ea: 1, mouth: .25 + near * .3, eyes: 0, fax: -26, fbx: 14, ka: .7, kb: -.1 }),
      her: pose({ x: 44, hy: -88 + br * .4, yaw: -.1, lean: -.05 - near * .15, tilt: -near * .22, ax: -22, ay: -112, bx: 8, by: -112 - ease(Math.sin(t * 1.2) * 1.4) * 86, eb: -1, ea: 1, fax: -14, fbx: 24, kb: -.6, ka: .1, mouth: ha || Math.sin(t * .7) > .2 ? 1 : .2, eyes: ha || Math.sin(t * .7) > .3 ? 1 : 0, sway: ha ? wob(t, 14, 3) : 1 }) };
  },
  props(c, H, p, t) { const x = 34, y = -106; for (let i = 0; i < 12; i++) blob(c, x - 24 + (i * 17 % 50), y - 14 - (i * 7 % 13), 8, 7, i % 3 ? '#fff6d8' : '#ffe08a'); poly(c, [x - 32, y - 12, x + 32, y - 12, x + 20, y + 20, x - 20, y + 20], '#d63f6c'); line(c, [x - 30, y - 11, x + 30, y - 11], 4, '#fff'); },
  front(c, p, t) { c.globalAlpha = .1 + Math.abs(wob(t, 2.3, .05) + wob(t, 5.1, .04)); poly(c, [-420, 0, 420, 0, 200, -330, -200, -330], '#9fd8ff'); c.globalAlpha = 1; }
},
{ // his place
  sky: ['#4fb4dc', '#8ad4ec', '#c8f0f4', '#c8f0f4'], hill: '#3aa3c4', ground: '#124a6b', rope: '#e2f8ff', edge: '#7cc4dc', ink: '#062f47', lit: '#ffd59a', dark: '#17386e',
  back(c, p, t) {
    room(c, '#76cbe3', '#1f7ba0', 420); windowNight(c, 76, -432, 120, 140, '#fff', '#ffcf7a'); poly(c, [76, -292, 76, -330, 110, -352, 150, -328, 196, -346, 196, -292], '#f08a4b');
    box(c, -200, -338, 150, 12, 5, '#a8532b'); for (let i = 0; i < 8; i++) box(c, -194 + i * 14, -338 - 42 - i * 7 % 18, 12, 42 + i * 7 % 18, 2, ['#d63f6c', '#fff', '#ffb52e', '#124a6b'][i % 4]); blob(c, -66, -350, 9, 12, '#0fa587');
    const b = Math.abs(Math.sin(t * 4)) * (t - PLAY.spin < 2.4 ? 11 : 5); box(c, 168, -128, 62, 128, 10, '#123247'); blob(c, 199, -94, 16 + b * .5, 16 + b * .5, '#ffb52e'); blob(c, 199, -40, 22 + b, 22 + b, '#ffb52e'); blob(c, 199, -40, 9, 9, '#123247'); blob(c, 199, -94, 6, 6, '#123247');
    blob(c, 0, 5, 170, 15, '#ffb52e'); line(c, [-300, 0, -300, -290], 8, '#123247'); poly(c, [-338, -280, -262, -280, -280, -350, -320, -350], '#ffe9b8'); c.save(); c.globalCompositeOperation = 'lighter'; poly(c, [80, -430, 192, -430, 30, 0, -190, 0], 'rgba(255,190,110,.2)'); c.restore(); glow(c, 136, -360, 170, '#ffb867', .5);
    const sp = clamp(1 - (t - PLAY.spin) / 2.4); if (sp) for (let i = 0; i < 5; i++) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = sp * .3; const a = Math.sin(t * 2 + i * 1.3) * 160; poly(c, [i * 90 - 190, -760, i * 90 - 170, -760, i * 60 - 60 + a, 0, i * 60 - 180 + a, 0], ['#ff7fa3', '#ffd36b', '#8fe3ff', '#c9a8ff', '#9dffc9'][i]); c.restore(); } plant(c, 330, 1.3, ['#2c8b63', '#1e6b50'], '#d63f6c');
  },
  pose(p, t) {
    const b = t * 4, bob = -Math.abs(Math.sin(b)) * 9, st = Math.sin(b) * 13, since = t - PLAY.spin, sp = since < 2.4, up = sp ? ease(Math.min(since, 2.4 - since) * 4) : ease(Math.sin(t * .8) * 2.2);
    return { him: pose({ s: HIM_S, x: -64, hy: -124 + bob * .6, hx: st * .5, lean: Math.sin(b) * .05, yaw: .6, fax: -22 - st * .4, fay: Math.min(0, Math.sin(b) * 14), fbx: 20 - st * .4, fby: Math.min(0, -Math.sin(b) * 14), bx: 60, by: lerp(-150, -290, up), eb: lerp(-1, 1, up), ax: lerp(32, -52, up), ay: lerp(-140, -196 + st, up), ea: lerp(1, .8, up), mouth: .9, eyes: Math.sin(t * 1.1) > .5 ? 1 : 0, tilt: Math.sin(b) * .05 }),
      her: pose({ x: 58, hy: -124 + bob, hx: -st * .6, lean: -Math.sin(b) * .06, yaw: lerp(-.6, Math.sin(sp ? since * 7.85 : t * 5), up), fax: -18 + st * .5, fay: Math.min(0, -Math.sin(b) * 16), fbx: 18 + st * .5, fby: Math.min(0, Math.sin(b) * 16), ax: lerp(-59, -52, up), ay: lerp(-157, -304, up), ea: lerp(1, -1, up), bx: lerp(-28, 56, up), by: lerp(-146, -190 - st, up), eb: -1, mouth: 1, eyes: Math.sin(t * .9) > -.3 ? 1 : 0, sway: Math.sin(b) * (sp ? 22 : 9), tilt: -Math.sin(b) * .06 }) };
  },
  front(c, p, t) { for (let i = 0; i < 6; i++) { const u = (t * .22 + i / 6) % 1, x = 190 - u * (90 + i % 3 * 60), y = -150 - u * 230; c.globalAlpha = Math.sin(u * Math.PI); blob(c, x, y, 7, 5.5, '#fff', -.4); line(c, [x + 6, y - 2, x + 6, y - 27, x + 17, y - 20], 3.4, '#fff'); } c.globalAlpha = 1; }
},
{ // walks, the road keeps moving
  sky: ['#f98a4b', '#ffb15a', '#ffd98a', '#fff0b8'], hill: '#e07a3c', ground: '#7d2417', rope: '#ffe07a', edge: '#eda63a', ink: '#561605', lit: '#fff0a8', dark: '#7a1f3a', travel: 900,
  back(c, p, t) {
    for (const [x, s] of [[-330, 1.05], [190, 1.25], [560, .95], [1010, 1.3], [1330, 1]]) acacia(c, x, s, '#5e1b12', '#8f2f18');
    for (let i = 0; i < 46; i++) { const x = -400 + i * 41; for (const d of [-5, 0, 5]) line(c, [x, 2, x + d + wob(t, 1.6, 3, i), -20 - i * 7 % 16], 3, '#a8391f'); }
  },
  follow: true, pose: (p, t) => null,
  front(c, p, t) { }
},
{ // calls, two lit windows and a line between them
  sky: ['#0b0f40', '#25226c', '#5a3c94', '#c0689a'], hill: '#211f66', ground: '#0c0e36', rope: '#9ca6ff', edge: '#6570dc', city: 1, ink: '#eef0ff', lit: '#b9c4ff', dark: '#0c0e4a', stars: 1,
  back(c, p, t) { for (const [d, wall] of [[-1, '#2f7fb0'], [1, '#e08a55']]) { const x = d * 122, y = d < 0 ? 0 : -52; c.fillStyle = wall; c.fillRect(x - 96, -440, 192, 440); c.globalAlpha = .35; blob(c, x + d * 50, -330, 80, 80, '#ffe9a8'); c.globalAlpha = 1; box(c, x + d * 56 - 14, -372, 28, 24, 8, '#ffe9a8'); } },
  pose(p, t) {
    const turn = Math.sin(t * 1.1) > 0, talk = Math.abs(Math.sin(t * 7)) * .8 + .1;
    return { him: pose({ s: .82, x: -122, y: -62, yaw: .35, tilt: .1 + wob(t, .9, .04), ax: -50, ay: -262, ea: 1.1, bx: 34, by: -150 + (turn ? wob(t, 4, 14) : 0), eb: -1, mouth: turn ? talk : .3, eyes: Math.sin(t * .8) > .9 ? 1 : 0 }),
      her: pose({ s: .8, x: 122, y: -110, yaw: -.3, tilt: -.12 + wob(t, .8, .05), bx: 48, by: -264, eb: -1.1, ax: -26, ay: -160, ea: 1, mouth: turn ? .9 : talk, eyes: turn ? 1 : 0, sway: 2 }) };
  },
  props(c, H, p, t) { phone(c, H.him[0][0] + 2, H.him[0][1] - 6, .2); phone(c, H.her[1][0] - 2, H.her[1][1] - 6, -.2); },
  front(c, p, t) {
    for (const d of [-1, 1]) {
      const x = d * 122, wy = d < 0 ? -340 : -385, wall = d < 0 ? '#23276f' : '#3a2a78';
      c.beginPath(); c.rect(x - 102, -455 - (d > 0 ? 30 : 0), 204, 460 + (d > 0 ? 30 : 0)); c.roundRect(x - 74, wy, 148, 206, 74); c.fillStyle = wall; c.fill('evenodd');
      c.beginPath(); c.roundRect(x - 74, wy, 148, 206, 74); c.lineWidth = 9; c.strokeStyle = '#f4f1ff'; c.stroke(); box(c, x - 88, wy + 202, 176, 16, 6, '#f4f1ff');
      for (let i = 0; i < 7; i++) blob(c, x - 60 + i * 20, wy + 198 - i % 2 * 7, 13, 11, i % 2 ? '#0fa587' : '#0b7f69'); for (let i = 0; i < 4; i++) blob(c, x - 48 + i * 32, wy + 190, 6, 6, '#ff7fa3');
      box(c, x - 22, -86, 44, 90, 22, d < 0 ? '#d63f6c' : '#0fa587'); blob(c, x + 12, -40, 3.5, 3.5, '#ffe08a'); for (const q of [-66, 66]) { box(c, x + q - 17, -84, 34, 44, 4, '#ffd98a'); glow(c, x + q, -62, 60, '#ffb35c', .5); } glow(c, x, wy + 90, 150, '#ffb35c', .28);
    }
    // the line
    const P = [-56, -215, -20, -60, 20, -470, 58, -268], at = u => { const v = 1 - u, a = v * v * v, b = 3 * v * v * u, d = 3 * v * u * u, e = u * u * u; return [a * P[0] + b * P[2] + d * P[4] + e * P[6], a * P[1] + b * P[3] + d * P[5] + e * P[7]]; };
    c.beginPath(); c.moveTo(P[0], P[1]); c.bezierCurveTo(...P.slice(2)); glow(c, 0, -270, 150, '#8f9bff', t - PLAY.love < 2.5 ? .8 : .3); c.lineWidth = 11; c.strokeStyle = '#6570dc'; c.stroke(); c.lineWidth = 6; c.strokeStyle = '#c3caff'; c.stroke();
    const dir = Math.sin(t * 1.1) > 0; for (let i = 0; i < 3; i++) { let u = (t * (t - PLAY.love < 2.5 ? 1.1 : .4) + i / 3) % 1; const [x, y] = at(dir ? u : 1 - u); heart(c, x, y, 1.5 * Math.sin(u * Math.PI) + .2, '#ff7fa3'); }
  }
},
{ // long distance
  sky: ['#040b2b', '#0e2357', '#28549a', '#86b6dc'], hill: '#143468', ground: '#0b2a5c', rope: '#ffb3c7', edge: '#e57c9b', ink: '#eaf3ff', lit: '#cfe6ff', dark: '#06123e', stars: 1, sea: 1,
  gap(p) { return lerp(lerp(82, Math.min(W * .5 - 84, 330), ease(p * 1.6)), 56, ease(PLAY.near)); },
  back(c, p, t) {
    const g = this.gap(p), y = wob(t, .9, 4);
    glow(c, 0, -405, 330, '#9cc4ff', .55); blob(c, 0, -405, 62, 62, '#fff6d0'); for (const [a, b, r] of [[-20, -418, 12], [18, -390, 16], [14, -430, 7]]) blob(c, a, b, r, r, '#f0e0a8');
    c.globalAlpha = .35; for (let i = 0; i < 8; i++) box(c, -46 + i * 4 + wob(t, 1.3, 8, i), 16 + i * 15, 92 - i * 8, 5, 3, '#fff6d0'); c.globalAlpha = 1;
    // pink road, thrown across the sky
    const n = PLAY.near > .85 ? -1 : Math.round(g / 5); for (let i = 0; i <= n; i++) { const u = i / n; if (u > p * 2.2) break; const x = lerp(-g + 38, g - 38, u), h = -110 - Math.sin(u * Math.PI) * 130 - 20; c.globalAlpha = .95; blob(c, x, h, 8, 6, i % 2 ? '#ffb3c7' : '#ff8fb0', -.5); } c.globalAlpha = 1;
    const u = (t * .16) % 1; if (PLAY.near < .7) glow(c, 0, -150, g, '#ff8fb0', .25); const px = lerp(-g + 38, g - 38, u), py = -130 - Math.sin(u * Math.PI) * 130 - 16, r = -Math.cos(u * Math.PI) * .7;
    if (p > .4 && PLAY.near < .6) { c.save(); c.translate(px, py); c.rotate(r); blob(c, 0, 0, 23, 6.5, '#fff'); poly(c, [-3, 0, 7, 0, -8, 20, -14, 20], '#d6e4f7'); poly(c, [-3, -2, 5, -2, -8, -15, -13, -15], '#d6e4f7'); poly(c, [-22, -2, -14, -3, -23, -14, -28, -14], '#ff7fa3'); c.restore(); }
    for (const d of [-1, 1]) { c.save(); c.translate(d * g, y * d); poly(c, [-88, 6, 88, 6, 58, 36, 14, 52, -40, 42], '#5b3a2e'); blob(c, 0, 4, 90, 15, '#4f9a48'); blob(c, 0, 0, 82, 11, '#6dbb5a'); const x = d * 56; line(c, [x, 0, x + d * 5, -58, x + d * 2, -116], 8, '#6b4433'); for (let i = 0; i < 6; i++) { c.save(); c.translate(x + d * 2, -116); c.rotate(i / 6 * Math.PI * 1.3 - 2.05 + wob(t, 1.2, .05, i)); blob(c, 0, -26, 8, 28, i % 2 ? '#2f8a57' : '#24734a'); c.restore(); } c.restore(); }
  },
  pose(p, t) {
    const g = this.gap(p), y = wob(t, .9, 4), w = ease(Math.sin(t * .7) * 2), s = .6;
    const e = ease(PLAY.near * 1.6 - .6), o = { him: pose({ s: s * 1.05, x: -g - 6, y: -y, yaw: .7, tilt: -.1, bx: 34, by: -190, eb: -1, ax: lerp(-36, -62, w), ay: lerp(-134, -250 + wob(t, 8, 9), w), ea: 1, mouth: .4 }),
      her: pose({ s, x: g + 6, y, yaw: -.7, tilt: .1, ax: -34, ay: -190, ea: 1, bx: lerp(36, 62, 1 - w), by: lerp(-134, -250 + wob(t, 8, 9), 1 - w), eb: -1, mouth: .5, eyes: w > .5 ? 1 : 0, sway: 5 + wob(t, 1.3, 3) }) };
    if (e) { o.him = mix(o.him, pose({ s: .7, x: -26, yaw: .9, lean: .06, eyes: 1, mouth: .6, bx: 70, by: -170, ax: 34, ay: -150 }), e); o.her = mix(o.her, pose({ s: .67, x: 26, yaw: -.3, lean: -.05, tilt: -.14, eyes: 1, mouth: 1, ax: -60, ay: -165, bx: -18, by: -150 }), e); }
    return o;
  },
  props(c, H) { if (PLAY.near > .6) return; for (const [x, y] of [H.him[1], H.her[0]]) { blob(c, x, y - 8, 17, 17, 'rgba(191,230,255,.3)'); c.save(); c.translate(x, y - 7); c.scale(.65, .65); phone(c, 0, 0, 0); c.restore(); } }
},
{ // together
  sky: ['#150e3e', '#3a1c68', '#8f3b80', '#ff8a78'], hill: '#4a2268', ground: '#34134e', stars: .8, city: 1, rope: '#fff4f6', edge: '#f3a5bd', ink: '#fff0dc', lit: '#ffc27a', dark: '#2c1058',
  back(c, p, t) {
    const r = ease(p * 2.2); glow(c, 0, -330, 360, '#ff9a6b', .5);
    for (const d of [-1, 1]) for (let i = 0; i < (W > 900 && d > 0 ? 8 : W > 900 ? 5 : 4); i++) { const x = d * (165 + i * 78), y = -430 + Math.sin(i * 1.4) * 26 + wob(t, 1.2, 4, i); glow(c, x, y, 70, '#ff7a4a', .6); blob(c, x, y, 17, 22, i % 2 ? '#ff7a5c' : '#ffb35c'); blob(c, x, y, 9, 21, i % 2 ? '#ff9a7c' : '#ffd08a'); c.fillStyle = '#3a1430'; c.fillRect(x - 8, y - 24, 16, 4); c.fillRect(x - 8, y + 20, 16, 4); }
    for (const d of [-1, 1]) { c.save(); c.translate(d * 120, -262); c.rotate(d * .42); line(c, [0, 0, 0, -120], 13, '#ffb52e'); blob(c, 0, -140, 20, 30, '#ffb52e'); blob(c, 0, -142, 13, 22, '#ffd06b'); c.restore(); }
    const tiers = [[-262, 192, 40], [-306, 154, 36], [-346, 114, 32], [-380, 76, 27], [-405, 40, 21]];
    tiers.forEach(([y, w, h], i) => { const q = ease(r * 6 - i); if (q <= 0) return; blob(c, 0, y + 9, w * q, h * q, '#ee87a8', -.05); blob(c, 0, y, w * q, h * q, i % 2 ? '#ffb9ce' : '#ffc9d9', -.05); c.globalAlpha = .7; blob(c, -w * .35, y - h * .4, w * .4 * q, 5 * q, '#fff', -.08); c.globalAlpha = 1; });
    if (r > .9) { heart(c, 0, -436 + wob(t, 2, 3), 2.6, '#d63f6c'); for (let i = 0; i < 24; i++) { const T = tiers[i % 4], a = (i * .73) % 2 - 1; c.save(); c.translate(a * T[1] * .8, T[0] + 8 + i % 3 * 6); c.rotate(i); box(c, -7, -2.5, 14, 5, 2.5, ['#0fa587', '#ffb52e', '#7b4bb8', '#fff'][i % 4]); c.restore(); } }
    poly(c, [-200, -250, 200, -250, 150, 4, -150, 4], '#0fa587'); poly(c, [-187, -180, 187, -180, 172, -104, -172, -104], '#e9b548'); for (let i = 0; i < 9; i++) blob(c, -152 + i * 38, -142, 11, 24, i % 2 ? '#b3301c' : '#0b8069', i % 2 ? .6 : -.6); line(c, [-187, -182, 187, -182], 5, '#b3301c'); line(c, [-172, -102, 172, -102], 5, '#b3301c'); box(c, -210, -264, 420, 22, 11, '#fff');
  },
  pose(p, t) {
    const k = ease((p - .35) * 4), b = wob(t, 1.6, 2);
    return { him: pose({ s: HIM_S, x: lerp(-90, -45, k), yaw: lerp(.6, 1, k), lean: k * .09, tilt: k * .12, eyes: k, mouth: lerp(.7, 0, k), bx: lerp(44, 88, k), by: lerp(-140, -168, k), eb: -1, ax: lerp(-40, 30, k), ay: lerp(-134, -150, k), hy: -126 + b * .4 }),
      her: pose({ x: lerp(90, 45, k), yaw: lerp(-.6, .1, k), lean: -k * .03, tilt: -k * .05, eyes: k, mouth: 1, ax: lerp(-40, -26, k), ay: lerp(-138, -168, k), bx: lerp(38, -14, k), by: lerp(-134, -150, k), hy: -126 + b * .5, sway: wob(t, 1.4, 3) }) };
  },
  front(c, p, t) { if (p > .4) hearts(c, 0, -300, t, 7, ['#d63f6c', '#fff', '#ffb52e'], 110); }
}];
SCENES.forEach((s, i) => { s.zoom = [.06, .1, 0, .16, .1, .1, 0, 0, .04][i]; });

// what each touch does. x and y are inside the scene; x and y are missing when the button is used instead
const TOUCH = [
  { say: 'More swirl, please', go(x, y) { PLAY.swirl = PLAY.swirl >= 6 ? 0 : PLAY.swirl + 1; spray(PLAY.swirl ? 12 : 40, () => ({ x: rnd(20, 60), y: -230 - PLAY.swirl * 8, vx: rnd(-110, 110), vy: rnd(-230, -60), g: 420, kind: 'sprinkle', col: pick(['#0fa587', '#ffb52e', '#d63f6c', '#7b4bb8', '#fff']) })); } },
  { say: 'Catch a shooting star', go(x = rnd(-60, 160), y = -560) { PLAY.wish = clockNow(); const Y = Math.min(y, -470); bits.push({ x: x + 150, y: Y - 60, vx: -420, vy: 170, g: 0, life: 0, max: 1.1, kind: 'comet', col: '#fff', s: 1, r: 0 }); spray(16, () => ({ x: x + rnd(-60, 100), y: Y + rnd(-50, 30), vy: rnd(10, 40), vx: rnd(-20, 20), kind: 'spark', col: '#ffe9b8', max: rnd(.8, 1.8) })); } },
  { say: 'Push the swing', go() { const s = PLAY.swing; s.v += (s.v >= 0 ? 1 : -1) * .75; spray(26, () => ({ x: rnd(-230, 230), y: rnd(-460, -400), vx: rnd(-50, 50), vy: rnd(30, 90), g: 10, max: rnd(2, 4), kind: 'petal', col: pick(['#a981e0', '#c9a8f2', '#7f51bd']) })); } },
  { say: 'Throw popcorn', go() { PLAY.laugh = clockNow(); spray(26, () => ({ x: rnd(15, 55), y: -122, vx: rnd(-150, 150), vy: rnd(-430, -210), g: 640, max: 1.5, kind: 'corn', col: pick(['#fff6d8', '#ffe08a', '#fff']) })); } },
  { say: 'Take me for a spin', go() { PLAY.spin = clockNow(); spray(22, () => ({ x: rnd(-150, 200), y: rnd(-220, -60), vx: rnd(-40, 40), vy: rnd(-120, -50), max: rnd(1.2, 2.4), kind: pick(['note', 'heart']), col: pick(['#fff', '#ffd36b', '#ff7fa3']) })); } },
  { say: 'Let the wind in', go() { PLAY.gust = clockNow(); spray(9, i => ({ x: rnd(-230, -40), y: rnd(-430, -350), vx: rnd(120, 200), vy: rnd(-110, -60), max: 5, kind: 'bird', col: '#5e1b12', s: rnd(.7, 1.3) })); spray(44, () => ({ x: rnd(-W * .7, 40), y: rnd(-330, 0), vx: rnd(130, 330), vy: rnd(-50, 25), max: rnd(1.6, 3), kind: 'petal', col: pick(['#ffe9a0', '#ff7a4a', '#fff4cf', '#ffc04a']) })); } },
  { say: 'Send some love', go() { PLAY.love = clockNow(); for (const [x, y] of [[-122, -260], [122, -310]]) spray(13, () => ({ x: x + rnd(-40, 40), y, vx: rnd(-60, 60), vy: rnd(-190, -70), g: -10, max: rnd(1.2, 2.2), kind: 'heart', col: pick(['#ff7fa3', '#ffc3d3', '#fff']) })); } },
  { say: 'Pull us closer', go() { if (PLAY.held) { spray(16, () => ({ x: rnd(-50, 50), y: -220, vx: rnd(-60, 60), vy: rnd(-150, -60), kind: 'heart', col: '#ff8fb0', max: 2 })); return; } PLAY.pull = (PLAY.pull || 0) + .27; spray(12, () => ({ x: rnd(-90, 90), y: rnd(-290, -200), vx: rnd(-30, 30), vy: rnd(-30, 30), kind: 'spark', col: '#ffb3c7', max: 1.2 })); } },
  { say: 'Light the sky', go(x = rnd(-130, 130), y = rnd(-660, -540)) { y = Math.min(y, -400); bits.push({ x: x * .7, y: -270, vx: (x * .3) / .75, vy: (y + 270) / .75, g: 0, life: 0, max: .75, kind: 'rocket', col: '#ffe9b8', s: 1, r: 0, to: [x, y] }); } },
];
let clockNow = () => 0;
function drawBit(c, b) {
  const q = b.life / b.max, al = Math.min(1, (1 - q) * 3), k = b.kind; c.save(); c.globalAlpha = al; c.translate(b.x, b.y);
  if (k === 'heart') heart(c, 0, 0, 1.3 * b.s, b.col, Math.sin(b.r + b.life * 3) * .3);
  else if (k === 'petal') { c.rotate(b.r + b.life * 2.4); blob(c, 0, 0, 7, 3.8 * Math.abs(Math.cos(b.life * 3 + b.r)) + .8, b.col); }
  else if (k === 'corn') { c.rotate(b.r + b.life * 6); blob(c, -4, 0, 6, 5.5, b.col); blob(c, 4, 1, 6, 5.5, b.col); blob(c, 0, -4, 5.5, 5, '#fff'); }
  else if (k === 'sprinkle') { c.rotate(b.r + b.life * 7); box(c, -7, -2.5, 14, 5, 2.5, b.col); }
  else if (k === 'note') { blob(c, 0, 0, 7, 5.5, b.col, -.4); line(c, [6, -2, 6, -27, 17, -20], 3.4, b.col); }
  else if (k === 'bird') { const f = Math.sin(b.life * 13 + b.r) * 9; c.scale(b.s, b.s); c.beginPath(); c.moveTo(-17, -f); c.quadraticCurveTo(-7, -f * .3 - 5, 0, 0); c.quadraticCurveTo(7, -f * .3 - 5, 17, -f); c.lineWidth = 4; c.strokeStyle = b.col; c.stroke(); }
  else {
    c.globalCompositeOperation = 'lighter';
    if (k === 'flash') { c.globalAlpha = 1 - q; glow(c, 0, 0, 240, b.col, 1); }
    else { const n = k === 'comet' ? .3 : k === 'rocket' ? .1 : .075; line(c, [0, 0, -b.vx * n, -b.vy * n], (k === 'spark' ? 2.6 : 4) * b.s * (1 - q * .5), b.col); if (k !== 'spark') glow(c, 0, 0, 40, b.col, 1); }
  }
  c.restore();
}
