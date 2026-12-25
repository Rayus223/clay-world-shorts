// Animated clay people and helpers. Every pose is a pure function of time.
import { THREE, M, add, B, S, C, V, G, SUIT, SK, rnd } from './world.js';
export const cl = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a))), sm = (t, a, b) => { const x = cl(t, a, b); return x * x * (3 - 2 * x); }, eo = (t, a, d = .4) => 1 - (1 - cl(t, a, a + d)) ** 3;
export const pop = (t, a, d = .38) => { const x = cl(t, a, a + d); return x <= 0 ? 0 : x >= 1 ? 1 : 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; }, mix = (a, b, k) => a + (b - a) * k, sin = Math.sin, PI = Math.PI;
export const mix3 = (a, b, k) => [mix(a[0], b[0], k), mix(a[1], b[1], k), mix(a[2], b[2], k)], hop = (t, p = .5) => Math.abs(sin(t / p * PI));
const gc = {}, geo = (k, f) => { if (!gc[k]) { gc[k] = f(); gc[k].shared = 1; } return gc[k]; };
const sp = (r, n = 26) => geo('s' + r + n, () => new THREE.SphereGeometry(r, n, Math.round(n * .7))), cy = r => geo('c' + r, () => new THREE.CylinderGeometry(r, r, 1, 16)), cap = (r, l) => geo('k' + r + l, () => new THREE.CapsuleGeometry(r, l, 8, 20));
const UP = V(0, 1, 0), tA = V(0, 0, 0), tB = V(0, 0, 0), tD = V(0, 0, 0);
function seg(m, a, b) { tD.copy(b).sub(a); const l = tD.length() || .001; m.position.copy(a).addScaledVector(tD, .5); m.quaternion.setFromUnitVectors(UP, tD.divideScalar(l)); m.scale.set(1, l, 1); }
function limb(g, r, col) { const o = [add(g, cy(r), col), add(g, cy(r), col), add(g, sp(r, 14), col), add(g, sp(r, 14), col)]; return (a, h, bend, L) => { const d = a.distanceTo(h), k = Math.sqrt(Math.max(.0008, L * L - d * d / 4)); tB.copy(a).add(h).multiplyScalar(.5).addScaledVector(bend, Math.min(k, .34)); seg(o[0], a, tB); seg(o[1], tB, h); o[2].position.copy(tB); o[3].position.copy(a); }; }
export function guy(o = {}) {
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
export function dsign(w, h, size, bg = '#fff6e6', fg = '#2a2628') { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const g = G(); add(g, B(w + .14, h + .14, .12, .06), bg); const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: .8 })); p.position.z = .066; g.add(p); let last; g.set = (s, col = fg) => { if (s + col === last) return g; last = s + col; x.fillStyle = bg; x.fillRect(0, 0, 512, c.height); x.fillStyle = col; let z = size; x.font = `700 ${z}px Fredoka`; const wd = x.measureText(s).width; if (wd > 470) { z *= 470 / wd; x.font = `700 ${z}px Fredoka`; } x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 256, c.height / 2 + z * .04); t.needsUpdate = true; return g; }; return g; }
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
