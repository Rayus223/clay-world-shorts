// Engine: runs shots (each a pure function of time) and draws captions from the voice's word timings.
import { THREE, R, cam, reseed, V, G, S, add, M, planet, base } from './world.js';
import { cl, eo } from './rig.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
export const SHOTS = [];
export const shot = (t0, build) => SHOTS.push({ t0, build });
// ---- placing things: big(bg) = ground close-up (planet radius 7), small(bg) = whole planet in frame (radius 2.75)
export function big(bg, sea) { const s = base(bg), w = G(); w.position.y = -7; s.add(w); if (sea) add(w, new THREE.SphereGeometry(7, 90, 64), '#2f83bd'); else add(w, new THREE.SphereGeometry(7.05, 110, 80), '#8fc244');
  const put = (o, x, z = 0, k = 1, face = 0) => { const h = G(), n = V(0, 0, 0); h.add(o); w.add(h); h.o = o; o.scale.setScalar(k); o.rotation.y = face; h.to = (x, z = 0) => { const a = x / 7, b = z / 7; n.set(Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)); h.position.copy(n).multiplyScalar(7.03); h.quaternion.setFromUnitVectors(V(0, 1, 0), n); return h; }; return h.to(x, z); };
  return { s, w, put }; }
export function small(bg) { const s = base(bg), P = G(); s.add(P); P.add(planet(2.75));
  const put = (o, a, b = 0, k = 1, face = 0) => { const h = G(), n = V(0, 0, 0); h.add(o); P.add(h); h.o = o; o.scale.setScalar(k); o.rotation.y = face; h.to = (a, b = 0) => { n.set(Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)); h.position.copy(n).multiplyScalar(2.772); h.quaternion.setFromUnitVectors(V(0, 1, 0), n); return h; }; return h.to(a, b); };
  return { s, P, put }; }
export const view = (p, t, shake = 0, T = 0) => { cam.position.set(p[0] + Math.sin(T * 71) * shake, p[1] + Math.sin(T * 83) * shake, p[2]); cam.lookAt(...t); };
// ---- captions
let CH = [];
export function makeCaptions(W, keys, fix = {}) { CH = []; let c = []; W = W.map(([a, b, w]) => { const f = fix[a.toFixed(2)]; return [a, b, f || w]; }); const fl = () => { if (c.length) CH.push(c); c = []; };
  W.forEach((w, i) => { c.push(w); const L = c.map(x => x[2]).join(' ').length, nx = W[i + 1]; if (/[.,?!]$/.test(w[2]) || !nx || L + 1 + nx[2].length > 21 || (c.length >= 4) || nx[0] - w[1] > .5) fl(); });
  for (let i = 0; i + 1 < CH.length; i++) if (CH[i + 1].length === 1 && CH[i + 1][0][2].length < 6 && !/[.?!,]$/.test(CH[i].at(-1)[2]) && CH[i].concat(CH[i + 1]).map(x => x[2]).join(' ').length < 25) { CH[i].push(...CH[i + 1]); CH.splice(i + 1, 1); }
  CH.forEach(c => c.forEach(w => { w[3] = keys.test(w[2].replace(/[.,?!]/g, '')); })); }
const cv = document.getElementById('c'), c = cv.getContext('2d', { willReadFrequently: false });
function captions(T) { let k = -1; for (let i = 0; i < CH.length; i++) if (T >= CH[i][0][0] - .06) k = i; if (k < 0) return; const w = CH[k], end = CH[k].at(-1)[1] + .55; if (T > end) return;
  let z = 80; const F = () => { c.font = `700 ${z}px Fredoka`; }; F(); const txt = w.map(x => x[2].replace(/[,.]$/, '')), sp = () => c.measureText(' ').width; let W = txt.map(s => c.measureText(s).width), tot = () => W.reduce((a, b) => a + b, 0) + sp() * (w.length - 1); if (tot() > 900) { z *= 900 / tot(); F(); W = txt.map(s => c.measureText(s).width); }
  const a = eo(T, w[0][0] - .06, .16), y = 1500; c.save(); c.translate(540, y); c.scale(.8 + .2 * a, .8 + .2 * a); c.globalAlpha = Math.min(1, a * 1.6); c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round'; c.lineWidth = z * .27; c.strokeStyle = '#2a2628';
  for (const pass of [0, 1]) { let x = -tot() / 2; txt.forEach((s, i) => { if (pass) { c.fillStyle = w[i][3] ? '#ffd23f' : T < w[i][0] - .04 ? '#d9cfc0' : '#fff8ea'; c.fillText(s, x, 0); } else c.strokeText(s, x, 0); x += W[i] + sp(); }); } c.restore(); }
// big number drawn over the picture, used rarely
export const hud = []; export const say = (s, y, z, col = '#fff8ea', k = 1) => hud.push([s, y, z, col, k]);
let cur = -1, up, scene;
const free = s => s.traverse(o => { if (o.geometry && !o.geometry.shared) o.geometry.dispose(); if (o.material?.map && !o.material.map.keep) { o.material.map.dispose(); o.material.dispose(); } });
window.drawAt = T => { let i = 0; while (i + 1 < SHOTS.length && T >= SHOTS[i + 1].t0 - 1e-4) i++; if (i !== cur) { if (scene) free(scene); reseed(11 + i * 97); const o = SHOTS[i].build(); scene = o.s; up = o.up; cur = i; }
  hud.length = 0; cam.fov = 30; const u = T - SHOTS[i].t0; up(T, u); cam.fov *= 1 + .05 * (1 - eo(u, 0, .28)) * (i ? 1 : 0); cam.setViewOffset(1080, 1920, 0, 130, 1080, 1920); cam.updateProjectionMatrix(); R.render(scene, cam); c.drawImage(R.domElement, 0, 0);
  for (const [s, y, z, col, k] of hud) if (k > 0) { c.save(); c.translate(540, y); c.scale(k, k); c.font = `700 ${z}px Fredoka`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = z * .22; c.strokeStyle = '#2a2628'; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); }
  captions(T); };
window.grab = T => new Promise(r => { drawAt(T); cv.toBlob(b => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }, 'image/jpeg', .94); });
const ep = new URLSearchParams(location.search).get('ep');
window.ready = (async () => { const fl = await document.fonts.load('700 40px Fredoka', '$A1'); if (!fl.length) throw new Error('Fredoka font missing: run npm install in engine/');
  window.FONT = await new Promise((r, j) => new FontLoader().load('node_modules/three/examples/fonts/helvetiker_bold.typeface.json', r, undefined, j)); // for 3D words
  const m = await import(ep); makeCaptions(window.WORDS, m.KEYS || /^$/, m.FIX); window.STARTS = SHOTS.map(s => s.t0); return 1; })();
window.readyFlag = 1;
