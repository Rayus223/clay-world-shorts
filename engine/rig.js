// Animated clay people and helpers. Every pose is a pure function of time.
import { SM, CM, tint, THREE, M, add, B, S, C, V, G, SUIT, SK, rnd } from './world.js';
export const cl = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), sm = (t, a, b) => { const x = cl(t, a, b); return x * x * (3 - 2 * x); }, eo = (t, a, d = .4) => 1 - (1 - cl(t, a, a + d)) ** 3;
export const pop = (t, a, d = .38) => { const x = cl(t, a, a + d); return x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; }, mix = (a, b, k) => a + (b - a) * k, sin = Math.sin, PI = Math.PI;
export const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], hop = (t, p = .5) => Math.abs(sin(t / p * PI));
const gc = {}, geo = (k, f) => { if (!gc[k]) { gc[k] = f(); gc[k].shared = 1; } return gc[k]; };
const sp = (r, n = 26) => geo('s' + r + n, () => new THREE.SphereGeometry(r, n, Math.round(n * .7))), cy = r => geo('c' + r, () => new THREE.CylinderGeometry(r, r, 1, 16)), cap = (r, l) => geo('k' + r + l, () => new THREE.CapsuleGeometry(r, l, 8, 20));
const UP = V(0, 1, 0), tA = V(0, 0, 0), tB = V(0, 0, 0), tD = V(0, 0, 0);
function seg(m, a, b) { tD.copy(b).sub(a); const l = tD.length() || .001; m.position.copy(a).addScaledVector(tD, .5); m.quaternion.setFromUnitVectors(UP, tD.divideScalar(l)); m.scale.set(1, l, 1); }
function limb(g, r, col) { const o = [add(g, cy(r), col), add(g, cy(r), col), add(g, sp(r, 14), col), add(g, sp(r, 14), col)]; return (a, h, bend, L) => { const d = a.distanceTo(h), k = Math.sqrt(Math.max(.0008, L * L - d * d / 4)); tB.copy(a).add(h).multiplyScalar(.5).addScaledVector(bend, Math.min(k, .34)); seg(o[0], a, tB); seg(o[1], tB, h); o[2].position.copy(tB); o[3].position.copy(a); }; }
export const guy = (o = {}) => SM || CM ? puppet(o) : smooth(o);
function smooth(o) {
  const g = G(), I = G(); g.add(I); const suit = o.suit || '#2a2628', skin = o.skin || '#e8b48a';
  const U = G(); I.add(U); const b = add(U, cap(.36, .42), suit, 0, 1.12, 0); b.scale.z = .78;
  const legs = [limb(I, .145, suit), limb(I, .145, suit)], shoes = [-1, 1].map(() => { const s = add(I, sp(.17, 18), '#1b1718'); s.scale.set(.95, .62, 1.5); return s; });
  const arms = [limb(U, .105, suit), limb(U, .105, suit)], hands = [-1, 1].map(() => { const h = G(); U.add(h); add(h, sp(.135, 18), skin); return h; });
  if (o.tie) { const sh = add(U, sp(.3), '#fff6e6', 0, 1.24, .13); sh.scale.set(.5, .95, .62); const t = add(U, cap(.055, .34), o.tie, 0, 1.17, .335, -.08); t.scale.z = .6; add(U, sp(.07, 14), o.tie, 0, 1.42, .29); }
  if (o.apron) add(U, geo('apron', () => B(.52, .66, .1, .05)), '#fff6e6', 0, 1.02, .27);
  if (o.sash) add(U, geo('sash', () => new THREE.TorusGeometry(.42, .055, 10, 40)), '#2f6fd0', 0, 1.15, .02, PI / 2 - .1, .62, 0).scale.set(1, .85, 1.6);
  if (o.pockets) for (const s of [-1, 1]) add(U, sp(.13, 14), '#fff6e6', s * .42, .82, .1).scale.set(1, .8, .4);
  if (o.pack) add(U, geo('pack', () => B(.75, .75, .5, .08)), '#c98a4a', 0, 1.35, -.52);
  const H = G(); H.position.set(0, 1.94, .02); U.add(H); add(H, sp(.46, 32), skin);
  const eyes = [], brows = []; for (const s of [-1, 1]) { const e = G(); e.position.set(s * .16, .03, .425); H.add(e); const p = add(e, sp(.075, 16), M('#1b1718', .3)); p.scale.set(.85, 1.25, .5); add(e, sp(.022, 8), M('#ffffff', .3), .025, .04, .043); eyes.push(e); brows.push(add(H, cap(.026, .14), '#4a2f22')); }
  const mc = M('#6d241e', .5), arc = (r, n) => geo(n, () => new THREE.TorusGeometry(r, .026, 10, 24, PI)); const half = geo('half', () => new THREE.SphereGeometry(.15, 24, 14, 0, PI * 2, PI / 2, PI / 2));
  const mo = { happy: add(H, arc(.12, 'm1'), mc, 0, -.1, .43, -.15, 0, PI), sad: add(H, arc(.1, 'm2'), mc, 0, -.25, .39, .25), shock: add(H, sp(.085, 16), mc, 0, -.19, .4), grin: add(H, half, mc, 0, -.1, .405), flat: add(H, cap(.024, .14), mc, 0, -.17, .425, 0, 0, PI / 2) }; mo.shock.scale.set(.85, 1.25, .5); mo.grin.scale.set(1.05, 1.05, .35);
  if (o.hat === 'top') { add(H, C(.44, .44, .06), '#1b1718', 0, .36, 0); add(H, C(.29, .27, .46), '#1b1718', 0, .6, 0); add(H, C(.295, .285, .1), '#d8372c', 0, .44, 0); }
  if (o.hat === 'straw') { add(H, C(.7, .74, .06), '#e2b04a', 0, .3, 0); add(H, S(.36), '#eec263', 0, .33, 0).scale.y = .8; add(H, C(.365, .37, .09), '#c2402f', 0, .37, 0); }
  if (o.hat === 'chef') { add(H, C(.33, .3, .3), '#fffaf0', 0, .48, 0); for (let i = 0; i < 5; i++) add(H, S(.2), '#fffaf0', Math.cos(i * 1.257) * .2, .72, sin(i * 1.257) * .2); }
  if (o.hat === 'cap') { add(H, new THREE.SphereGeometry(.485, 28, 14, 0, PI * 2, 0, 1.25), o.capc || '#d8372c', 0, .06, -.01); add(H, B(.5, .06, .4, .03), o.capc || '#d8372c', 0, .24, .52, .12); }
  if (o.hat === 'bucket') { add(H, C(.4, .47, .34), '#e8d9a8', 0, .36, 0); add(H, C(.62, .7, .07), '#e8d9a8', 0, .22, 0, -.1); }
  if (o.hat === 'prop') { add(H, new THREE.SphereGeometry(.485, 28, 14, 0, PI * 2, 0, 1.2), '#3b9a63', 0, .06, -.01); add(H, C(.03, .03, .2), '#ffc933', 0, .6, 0); g.prop = add(H, B(.7, .03, .12, .015), '#d8372c', 0, .7, 0); }
  if (o.hair) { const q = add(H, sp(.475), o.hair, 0, .08, -.06); q.scale.set(1, .93, .95); }
  if (o.shades) { for (const s of [-1, 1]) add(H, B(.27, .18, .08, .05), M('#1b1718', .25), s * .17, .04, .45); add(H, B(.2, .04, .05, .02), M('#1b1718', .25), 0, .08, .47); }
  if (o.beard) { g.beard = add(H, S(.33), '#f4efe6', 0, -.34, .2); g.beard.scale.set(1, .9, .6); }
  Object.assign(g, { head: H, body: U, inner: I, L: hands[0], R: hands[1], ph: rnd() * 9 });
  const bA = [V(-.6, -.6, -.35).normalize(), V(.6, -.6, -.35).normalize()], bL = V(0, 0, 1);
  g.pose = (t, p = {}) => {
    const m = p.mood || 'happy'; for (const k in mo) mo[k].visible = k === (m === 'angry' ? 'sad' : m === 'smug' ? 'happy' : m);
    const bl = ((t + g.ph) % 3.1) < .11 ? .12 : 1, w = m === 'shock' ? 1.35 : 1; eyes.forEach(e => e.scale.set(w, (p.sleep ? .1 : w * bl), 1));
    brows.forEach((q, i) => { const s = i ? 1 : -1; q.position.set(s * .17, .21 + (m === 'shock' ? .07 : 0) + (m === 'smug' && i ? .07 : 0), .39); q.rotation.set(-.4, 0, PI / 2 + s * (m === 'sad' ? -.42 : m === 'angry' ? .45 : m === 'smug' ? .25 : -.08)); });
    const run = p.run, br = sin(t * 2.6 + g.ph) * .012, F = [];
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; let f; if (p.sit) f = [s * .2, .5, .95]; else if (run != null) { const a = run + i * PI; f = [s * .19, .1 + Math.max(0, Math.cos(a)) * .3, sin(a) * .42]; } else f = [s * .2, .1, 0]; const k = i ? p.kick : p.kickL; if (k) f = [f[0] + s * k * .55, f[1] + k * .5, f[2] + k * .15]; F.push(f); }
    const bob = br + (run != null ? Math.abs(sin(run)) * .1 : 0) + (p.y || 0);
    U.position.y = bob; U.rotation.set(p.lean || 0, p.twist || 0, p.roll || 0);
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; const h = V(s * .17, .85 + bob, 0), f = V(...F[i]); legs[i](h, f, bL, .42); shoes[i].position.set(f.x, f.y - .02, f.z + .09); shoes[i].rotation.x = p.sit ? -.9 : 0;
      let q = i ? p.R : p.L; if (!q) q = run != null ? [s * .55, 1.02 + .1 * sin(run), -s * sin(run) * .42 + .1] : [s * .6, .78, .15 + br * 2]; const hv = V(...q); arms[i](V(s * .33, 1.38, 0), hv, bA[i], .5); hands[i].position.copy(hv); }
    H.rotation.set((p.nod || 0) + br, p.turn || 0, p.tilt || 0); I.position.y = p.jump || 0; const sq = p.sq || 0; I.scale.set(1 + sq * .5, 1 - sq, 1 + sq * .5); if (g.prop) g.prop.rotation.y = t * 14;
  };
  g.pose(0); return g;
}
export const HAIR = ['#2b1d17', '#6b3f22', '#c98a2e', '#1b1718'];
export const cit = (i, o = {}) => guy({ suit: SUIT[i % 8], skin: SK[(i * 3) % 4], hair: HAIR[(i * 5) % 4], ...o });
// tiny cheap person for crowds of 100
export function peg(i) { const g = G(), I = G(); g.add(I); const s = SUIT[i % 8], k = SK[(i * 3) % 4]; add(I, cap(.36, .8), s, 0, .82, 0); add(I, sp(.46, 18), k, 0, 1.94, .02); add(I, sp(.475, 18), HAIR[(i * 5) % 4], 0, 2.02, -.05).scale.set(1, .93, .95); for (const q of [-1, 1]) add(I, sp(.08, 8), '#1b1718', q * .16, 1.97, .43); const A = [-1, 1].map(q => { const p = G(); p.position.set(q * .34, 1.4, 0); I.add(p); add(p, cap(.11, .6), s, 0, -.36, 0); add(p, sp(.14, 10), k, 0, -.78, 0); return p; }); g.ph = rnd() * 9; g.act = (t, up = 1, h = .35) => { I.position.y = hop(t + g.ph, .42) * h; A.forEach((a, j) => { a.rotation.z = (j ? 1 : -1) * (up ? 2.6 + sin(t * 11 + g.ph) * .3 : .25); }); }; g.act(0, 0, 0); return g; }
// sign with text that can change
export function dsign(w, h, size, bg = '#fff6e6', fg = '#2a2628') { const B0 = bg; bg = tint(bg); fg = tint(fg); const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = G(); add(g, B(w + .14, h + .14, .12, .06), B0); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })); p.position.z = SM ? .13 : .066; g.add(p); let last; g.set = (s, col = fg) => { if (s + col === last) return g; last = s + col; x.fillStyle = bg; x.fillRect(0, 0, 512, c.height); x.fillStyle = col; let z = size; x.font = `${SM || CM ? 400 : 700} ${z}px ${SM || CM ? '"Lilita One"' : 'Fredoka'}`; const wd = x.measureText(s).width; if (wd > 470) { z *= 470 / wd; x.font = `${SM || CM ? 400 : 700} ${z}px ${SM || CM ? '"Lilita One"' : 'Fredoka'}`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 256, c.height / 2 + z * .04); t.needsUpdate = true; return g; }; return g; }
export const post = (g, h, y = 0) => add(g, C(.05, .05, h), '#8a5a34', 0, y - h / 2, -.1);
export function sack(k = 1, txt = '$1M') { const g = G(); add(g, S(.42), '#d9b06a', 0, .38, 0).scale.set(1, .92, .85); add(g, C(.14, .2, .16), '#d9b06a', 0, .78, 0); add(g, new THREE.TorusGeometry(.15, .035, 8, 20), '#8a5a34', 0, .73, 0, PI / 2); add(g, C(.24, .13, .14), '#e3be7c', 0, .9, 0); const s = dsign(.42, .24, 190, '#d9b06a', '#2f7a3d').set(txt); s.position.set(0, .38, .36); s.scale.set(1.15, 1.15, .4); g.add(s); g.scale.setScalar(k); return g; }
export function press() { const g = G(); add(g, B(2.1, 1.5, 1.2, .14), '#d8573c', 0, .85, 0); add(g, B(2.3, .2, 1.4, .08), '#2a2628', 0, .1, 0); add(g, B(1.3, .16, .1, .04), '#1b1718', -.2, .55, .6); g.rol = [-.55, .15].map(x => add(g, C(.24, .24, 1.0), M('#d9dde2', .3), x, 1.72, 0, PI / 2)); for (const r of g.rol) add(r, B(.1, 1.02, .5, .03), '#8b949c'); g.lev = G(); g.lev.position.set(1.12, .95, .2); g.add(g.lev); add(g.lev, C(.045, .045, .8), M('#d9dde2', .3), 0, .4, 0); add(g.lev, S(.13), M('#ffc933', .3), 0, .85, 0); return g; }
export function cloud(col = '#fff', k = 1) { const g = G(); for (const [x, y, r] of [[0, 0, .5], [.5, -.08, .38], [-.5, -.1, .4], [.22, .25, .36], [-.25, .2, .34]]) add(g, S(r), col, x, y, 0); g.scale.setScalar(k); return g; }
export function lounge() { const g = G(); add(g, B(.85, .12, 1.3, .05), '#d8372c', 0, .55, .2, -.05); add(g, B(.85, .12, 1.25, .05), '#fff6e6', 0, 1.02, -.78, .95); for (const [x, z] of [[-.36, .7], [.36, .7], [-.36, -.3], [.36, -.3]]) add(g, C(.045, .045, .55), '#8a5a34', x, .27, z); return g; }
export function parasol() { const g = G(); add(g, C(.05, .05, 2.6), '#fff6e6', 0, 1.3, 0); g.top = G(); g.top.position.y = 1.45; g.add(g.top); for (let i = 0; i < 8; i++) add(g.top, new THREE.SphereGeometry(1.35, 14, 12, i * PI / 4, PI / 4, 0, 1.1), new THREE.MeshPhysicalMaterial({ color: i % 2 ? '#fff6e6' : '#d8372c', roughness: .7, side: 2 })); return g; }
export function shop(name, col) { const g = G(); add(g, B(4.1, 2.5, 1.4, .12), '#fff1d6', 0, 1.25, -.3); for (let i = 0; i < 9; i++) add(g, B(.47, .14, .9, .06), i % 2 ? '#fff6e6' : col, -1.88 + i * .47, 1.78, .65, .45); const q = dsign(2.7, .52, 66, col, '#fff6e6').set(name); q.position.set(0, 2.45, .5); g.add(q); add(g, B(3.4, 1.15, .1, .05), new THREE.MeshStandardMaterial({ color: '#4d6b78', roughness: .5 }), 0, .95, .42); add(g, B(3.7, .55, .5, .06), '#8a5a34', 0, .3, .85); return g; }
export function wheat() { const g = G(); for (const k of [-1, 0, 1]) { add(g, cap(.03, .36), '#b9963f', k * .1, .24, 0, 0, 0, -k * .4); add(g, cap(.06, .14), '#e2b04a', k * .2, .5, 0, 0, 0, -k * .4); } return g; }
export function table(w = 2.4, col = '#a8693a') { const g = G(); add(g, B(w, .14, 1.1, .06), col, 0, .95, 0); for (const x of [-1, 1]) for (const z of [-1, 1]) add(g, C(.06, .06, .9), col, x * (w / 2 - .15), .45, z * .4); return g; }
export function plate(food) { const g = G(); add(g, C(.42, .3, .07), M('#ffffff', .35), 0, .04, 0); add(g, C(.3, .3, .02), M('#e4eaf0', .35), 0, .075, 0); if (food) { add(g, S(.24), '#fffdf5', -.08, .09, .02).scale.set(1, .15, .85); add(g, S(.1), M('#ffb21a', .35), -.06, .13, .03).scale.y = .7; add(g, B(.26, .07, .28, .04), '#c9803a', .2, .14, -.05, .2, .3, .1); } return g; }
export function sandwich() { const g = G(); add(g, B(.8, .16, .6, .07), '#d9a05a', 0, .1, 0); add(g, B(.86, .05, .66, .02), '#7cc04a', 0, .2, 0); add(g, B(.8, .07, .6, .03), '#d8573c', 0, .25, 0); add(g, B(.84, .05, .62, .02), '#ffd23f', 0, .31, 0); add(g, B(.8, .2, .6, .09), '#d9a05a', 0, .42, 0); return g; }

// floating letter with no background (?, Z, !)
export function glyph(ch, col, h = .6) { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.font = '700 210px Fredoka'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = col; x.fillText(ch, 128, 140); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = G(); g.add(new THREE.Mesh(new THREE.PlaneGeometry(h, h), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false }))); return g; }

// ---- cartoon puppet (comic and stopmotion styles): same pose() controls as the smooth clay person, different sculpt
let pn = 0;
function puppet(o) {
  const g = G(), I = G(); g.add(I); const suit = o.suit || '#2a2628', skin = o.skin || '#e8b48a', n = pn++, v = [.98, 1.22, .86, 1.1, 1.32][(o.tie || o.sash ? 0 : n) % 5], tall = [1, .93, 1.1, 1.0, .9][(o.tie || o.sash ? 0 : n) % 5]; const U = G(); I.add(U);
  const nose = '#' + new THREE.Color(tint(skin)).lerp(new THREE.Color('#c2503c'), .28).getHexString();
  const b = add(U, geo('torso', () => { const q = new THREE.LatheGeometry([[0, .62], [.3, .64], [.43, .8], [.42, 1.0], [.34, 1.25], [.24, 1.45], [.12, 1.56], [0, 1.57]].map(([x, y]) => new THREE.Vector2(x, y)), 26); return q; }), suit); b.scale.set(v, 1, v * .85);
  const legs = [limb(I, .125, o.tie ? suit : '#4a4550'), limb(I, .125, o.tie ? suit : '#4a4550')], shoes = [-1, 1].map(() => { const s = add(I, sp(.17, 18), '#5a3a28'); s.scale.set(1.1, .7, 1.65); return s; });
  const arms = [limb(U, .1, suit), limb(U, .1, suit)], hands = [-1, 1].map(s => { const h = G(); U.add(h); add(h, sp(.125, 14), skin); for (const k of [-1, 0, 1]) add(h, sp(.055, 8), skin, k * .085, .11, 0).scale.y = 1.7; add(h, sp(.05, 8), skin, -s * .13, .02, .04); return h; });
  const rad = y => v * (y > 1.25 ? .34 - (y - 1.25) * .5 : y > 1 ? .42 - (y - 1) * .32 : .43);
  if (o.tie) { const sh = add(U, sp(.3), '#fff6e6', 0, 1.2, .13); sh.scale.set(.55, 1.05, .82); const t = add(U, cap(.06, .32), o.tie, 0, 1.12, .385, -.12); t.scale.z = .5; add(U, sp(.075, 12), o.tie, 0, 1.38, .33); }
  else if (!o.apron && n % 3 === 0) for (const y of [.88, 1.06, 1.24]) add(U, new THREE.TorusGeometry(rad(y) - .015, .035, 8, 28), '#f2e2c0', 0, y, 0, PI / 2).scale.set(1, .85, 1);
  else if (!o.apron) for (const y of [.9, 1.08, 1.26]) add(U, sp(.04, 8), '#f2e2c0', 0, y, rad(y) * .87);
  if (o.apron) add(U, geo('apron', () => B(.52, .66, .1, .05)), '#fff6e6', 0, 1.0, .36);
  if (o.sash) add(U, geo('sash2', () => new THREE.TorusGeometry(.46, .06, 10, 40)), '#d9a62e', 0, 1.1, .02, PI / 2 - .1, .62, 0).scale.set(1, .92, 1.6);
  if (o.pockets) for (const s of [-1, 1]) add(U, sp(.13, 14), '#fff6e6', s * .43 * v, .84, .12).scale.set(1, .8, .4);
  if (o.pack) add(U, geo('pack', () => B(.75, .75, .5, .08)), '#c98a4a', 0, 1.3, -.58);
  const H = G(); H.position.set(0, 1.94, .02); U.add(H); add(U, cap(.13, .1), skin, 0, 1.55, 0);
  const sk = add(H, sp(.44, 32), skin); sk.scale.set(.93 * (v > 1.15 ? 1.1 : 1), 1.08 * tall, .95); const jw = add(H, sp(.33, 20), skin, 0, -.2, .09); jw.scale.set(1.08, .72, .95); for (const s of [-1, 1]) add(H, sp(.1, 12), skin, s * .43 * (v > 1.15 ? 1.08 : 1), -.02, 0).scale.set(.6, 1.1, .9);
  add(H, sp(.115, 16), nose, 0, -.05, .47).scale.set([1, 1.35, .85, 1.15, 1.05][n % 5], [1, .9, 1.45, 1, 1.2][n % 5], 1.05);
  const eyes = [], lids = [], pup = [], brows = [], lidG = geo('lid', () => new THREE.SphereGeometry(.162, 20, 12, 0, PI * 2, 0, PI / 2));
  for (const s of [-1, 1]) { const e = G(); e.position.set(s * .145, .13, .345); H.add(e); add(e, sp(.15, 20), M('#fffdf6', .3)); const p = add(e, sp(.052, 12), M('#1b1718', .3), 0, 0, .132); pup.push(p); lids.push(add(e, lidG, skin)); eyes.push(e); const w = add(H, cap(.036, .17), o.beard ? '#e8e2d6' : o.hair || '#4a2f22'); brows.push(w); }
  const mc = M('#5c1f1d', .5), arc = (r, k) => geo(k, () => new THREE.TorusGeometry(r, .024, 10, 24, PI)), half = geo('half2', () => new THREE.SphereGeometry(.19, 24, 14, 0, PI * 2, PI / 2, PI / 2)); const mg = G(); mg.position.set(0, -.17, .395); H.add(mg);
  const grin = G(); mg.add(grin); add(grin, half, mc, 0, .02, 0).scale.set(1.15, .85, .32); add(grin, geo('teeth', () => B(.34, .06, .05, .02)), M('#fffdf6', .35), 0, -.01, .045); add(grin, sp(.07, 10), '#c9605a', 0, -.1, .025).scale.set(1.3, .6, .4);
  const mo = { happy: add(mg, arc(.15, 'n1'), mc, 0, .03, .02, -.15, 0, PI), sad: add(mg, arc(.12, 'n2'), mc, 0, -.13, .01, .2), shock: add(mg, sp(.1, 16), mc, 0, -.05, 0), grin, flat: add(mg, cap(.024, .2), mc, .02, -.03, .02, 0, 0, PI / 2 + .1) }; mo.shock.scale.set(.85, 1.25, .5);
  if (o.hat === 'top') { add(H, C(.5, .5, .06), '#1b1718', 0, .38, 0, 0, 0, .06); add(H, C(.33, .28, .52), '#1b1718', .02, .66, 0, 0, 0, .06); add(H, C(.3, .295, .11), '#d9a62e', .01, .47, 0, 0, 0, .06); for (const s of [-1, 1]) add(H, sp(.12, 12), '#8d8a96', s * .41, -.12, .1).scale.set(.6, 1.7, .9); }
  if (o.hat === 'straw') { add(H, C(.74, .78, .06), '#e2b04a', 0, .34, 0, .05); add(H, S(.35), '#eec263', 0, .36, 0).scale.y = .8; add(H, C(.36, .37, .09), '#c2402f', 0, .42, 0); }
  if (o.hat === 'chef') { add(H, C(.33, .3, .3), '#fffaf0', 0, .52, 0); for (let i = 0; i < 5; i++) add(H, S(.21), '#fffaf0', Math.cos(i * 1.257) * .2, .76, sin(i * 1.257) * .2); }
  if (o.hat === 'cap') { add(H, new THREE.SphereGeometry(.46, 28, 14, 0, PI * 2, 0, 1.2), o.capc || '#d8372c', 0, .16, -.03); add(H, B(.52, .06, .42, .03), o.capc || '#d8372c', 0, .36, .45, .1); }
  if (o.hat === 'bucket') { add(H, C(.4, .46, .34), '#e8d9a8', 0, .42, 0); add(H, C(.62, .72, .07), '#e8d9a8', 0, .28, -.02, -.12); }
  if (o.hat === 'prop') { add(H, new THREE.SphereGeometry(.46, 28, 14, 0, PI * 2, 0, 1.15), '#3b9a63', 0, .16, -.03); add(H, C(.03, .03, .2), '#ffc933', 0, .68, 0); g.prop = add(H, B(.7, .04, .13, .015), '#d8372c', 0, .78, 0); }
  if (o.hair) { const k = n % 4, L = k === 0 ? [[0, .42, -.05, .24], [.22, .35, -.05, .2], [-.22, .35, -.05, .2], [.36, .16, -.12, .17], [-.36, .16, -.12, .17], [0, .2, -.32, .3], [.2, 0, -.32, .22], [-.2, 0, -.32, .22]] : k === 1 ? [[0, .52, .02, .13], [.07, .62, .02, .09], [-.05, .45, .1, .12], [0, .25, -.28, .3], [.3, .2, -.2, .17], [-.3, .2, -.2, .17]] : k === 2 ? [[.12, .42, .1, .19], [-.12, .43, .06, .21], [.3, .33, 0, .18], [-.3, .33, 0, .18], [0, .3, -.24, .32], [.4, .05, -.1, .16], [-.4, .05, -.1, .16], [.4, -.17, -.1, .14], [-.4, -.17, -.1, .14], [0, 0, -.34, .3]] : [[-.18, .4, .12, .2], [.05, .46, .12, .2], [.25, .38, .08, .17], [0, .28, -.22, .34], [.36, .15, -.1, .15], [-.36, .15, -.1, .15]]; for (const [x, y, z, r] of L) add(H, geo('h' + r, () => new THREE.SphereGeometry(r, 14, 10)), o.hair, x, y, z); }
  if (o.shades) { for (const s of [-1, 1]) add(H, B(.32, .24, .08, .06), M('#1b1718', .25), s * .18, .12, .5); add(H, B(.2, .05, .05, .02), M('#1b1718', .25), 0, .16, .52); }
  if (o.beard) { g.beard = G(); g.beard.position.set(0, -.36, .2); H.add(g.beard); for (const [x, y, r] of [[0, -.08, .2], [.17, 0, .16], [-.17, 0, .16], [.09, -.2, .14], [-.09, -.2, .14], [0, -.3, .1]]) add(g.beard, S(r), '#f4efe6', x, y, 0); }
  Object.assign(g, { head: H, body: U, inner: I, L: hands[0], R: hands[1], ph: rnd() * 9 });
  const bA = [V(-.6, -.6, -.35).normalize(), V(.6, -.6, -.35).normalize()], bL = V(0, 0, 1);
  g.pose = (t, p = {}) => {
    const m = p.mood || 'happy', q = Math.round(t * 12), j = k => CM ? Math.sin(t * 2.4 + g.ph + k * 1.3) * .35 : Math.sin(q * 12.9898 + g.ph * 7 + k * 78.2) * .5; // tiny hand-placed wobble each pose
    for (const k in mo) mo[k].visible = k === (m === 'angry' ? 'sad' : m === 'smug' ? 'happy' : m); const bl = ((t + g.ph) % 2.7) < .17, big = m === 'shock' ? 1.22 : 1;
    const cv = p.sleep || bl ? 1.35 : m === 'sad' ? .15 : m === 'angry' || m === 'smug' || m === 'flat' ? .1 : -.55; eyes.forEach((e, i) => { const s = i ? 1 : -1; e.scale.setScalar(big); lids[i].rotation.set(cv, 0, m === 'sad' ? -s * .4 : m === 'angry' ? s * .4 : 0); lids[i].visible = m !== 'shock' || bl; const lx = Math.sin((p.turn || 0)) * .06 + (((Math.floor(t * .9 + g.ph) * 7) % 3) - 1) * .022; pup[i].position.set(lx, m === 'sad' ? -.035 : (p.nod || 0) < -.1 ? .05 : 0, .128); pup[i].scale.setScalar(m === 'shock' ? .7 : 1.1); });
    brows.forEach((w, i) => { const s = i ? 1 : -1; w.position.set(s * .16, .33 + (m === 'shock' ? .1 : m === 'grin' ? .05 : 0) + (m === 'smug' && i ? .09 : 0) - (m === 'angry' ? .04 : 0), .37); w.rotation.set(-.3, 0, PI / 2 + s * (m === 'sad' ? -.5 : m === 'angry' ? .5 : m === 'smug' ? .25 : -.12)); });
    if (m === 'grin') grin.scale.set(1, .85 + .3 * Math.abs(j(3)), 1);
    const run = p.run, F = []; for (let i = 0; i < 2; i++) { const s = i ? 1 : -1; let f; if (p.sit) f = [s * .2, .5, .95]; else if (run != null) { const a = run + i * PI; f = [s * .19, .1 + Math.max(0, Math.cos(a)) * .3, sin(a) * .42]; } else f = [s * .21, .1, 0]; const k = i ? p.kick : p.kickL; if (k) f = [f[0] + s * k * .55, f[1] + k * .5, f[2] + k * .15]; F.push(f); }
    const bob = (run != null ? Math.abs(sin(run)) * .1 : 0) + (p.y || 0) + j(1) * .012; U.position.y = bob; U.rotation.set(p.lean || 0, p.twist || 0, (p.roll || 0) + j(2) * .018);
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, h = V(s * .17, .78 + bob, 0), f = V(...F[i]); legs[i](h, f, bL, .42); shoes[i].position.set(f.x, f.y - .02, f.z + .09); shoes[i].rotation.set(p.sit ? -.9 : 0, s * .2, 0);
      let k = i ? p.R : p.L; if (!k) k = run != null ? [s * .55, 1.02 + .1 * sin(run), -s * sin(run) * .42 + .1] : [s * .62 * Math.max(1, v), .74, .15]; const hv = V(...k); hv.y += j(4 + i) * .02; arms[i](V(s * .27, 1.36, 0), hv, bA[i], .52); hands[i].position.copy(hv); hands[i].rotation.z = hv.y > 1.6 ? -s * .25 : s * 2.8; for (const c of hands[i].children) if (c.isGroup) c.rotation.z = -hands[i].rotation.z; }
    H.rotation.set((p.nod || 0), p.turn || 0, (p.tilt || 0) + j(6) * .022); I.position.y = p.jump || 0; const sq = p.sq || 0; I.scale.set(1 + sq * .5, 1 - sq, 1 + sq * .5); if (g.prop) g.prop.rotation.y = t * 14;
  };
  g.pose(0); return g;
}
