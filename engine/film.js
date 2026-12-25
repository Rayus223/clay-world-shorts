// Engine: runs shots (each a pure function of time) and draws captions from the voice's word timings.
import { SM, CM, toon, tint, THREE, R, cam, reseed, V, G, S, add, M, planet, base } from './world.js';
import { cl, eo, cloud } from './rig.js';
import { FontLoader } from 'three/addons/loaders/FontLoader.js';
export const SHOTS = [];
export const shot = (t0, build) => SHOTS.push({ t0, build });
// ---- placing things: big(bg) = ground close-up (planet radius 7), small(bg) = whole planet in frame (radius 2.75)
export function big(bg, sea) { const s = base(bg), w = G(); w.position.y = -7; s.add(w); if (sea) add(w, new THREE.SphereGeometry(7, 90, 64), '#2f83bd'); else add(w, new THREE.SphereGeometry(7.05, 110, 80), '#8fc244');
  if (SM && !sea) { const L = s.background.getHSL({}).l > .25; for (const [x, z, r, q] of [[-2.6, -5.5, 2.1, 0], [2.4, -6.2, 2.5, 1], [.1, -8, 2.9, 2]]) { const h = add(s, S(r), L ? ['#6b8a45', '#7f9d4a', '#5c7a4a'][q] : '#3a4a4a', x, -3.3 + r * .55, z); h.scale.y = .95; } if (L) for (const [x, y, k] of [[-1.7, 4.3, .55], [1.75, 4.75, .7]]) { const c = cloud('#f6ead2', k); c.position.set(x, y, -4); s.add(c); add(c, new THREE.CylinderGeometry(.012, .012, 6, 5), '#8a7a66', 0, 3.2, 0); } }
  if (CM && !sea) { const L = s.background.getHSL({}).l > .2; for (const [x, z, r, q] of [[-2.7, -6, 2.2, 0], [2.5, -6.8, 2.7, 1]]) { const h = add(s, S(r), L ? ['#4fb84a', '#5fc957'][q] : '#3d3a7a', x, -3.3 + r * .55, z); h.castShadow = h.receiveShadow = false; } if (L) for (const [x, y, k] of [[-1.75, 4.2, .55], [1.8, 4.7, .7]]) { const c = cloud('#ffffff', k); c.scale.z = k * .3; c.position.set(x, y, -5); s.add(c); } }
  const put = (o, x, z = 0, k = 1, face = 0) => { const h = G(), n = V(0, 0, 0); h.add(o); w.add(h); h.o = o; o.scale.setScalar(k); o.rotation.y = face; h.to = (x, z = 0) => { const a = x / 7, b = z / 7; n.set(Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)); h.position.copy(n).multiplyScalar(7.03); h.quaternion.setFromUnitVectors(V(0, 1, 0), n); return h; }; return h.to(x, z); };
  return { s, w, put }; }
export function small(bg) { const s = base(bg), P = G(); s.add(P); P.add(planet(2.75));
  const put = (o, a, b = 0, k = 1, face = 0) => { const h = G(), n = V(0, 0, 0); h.add(o); P.add(h); h.o = o; o.scale.setScalar(k); o.rotation.y = face; h.to = (a, b = 0) => { n.set(Math.sin(a) * Math.cos(b), Math.cos(a) * Math.cos(b), Math.sin(b)); h.position.copy(n).multiplyScalar(2.772); h.quaternion.setFromUnitVectors(V(0, 1, 0), n); return h; }; return h.to(a, b); };
  return { s, P, put }; }
export const view = (p, t, shake = 0, T = 0) => { cam.position.set(p[0] + Math.sin(T * 71) * shake, p[1] + Math.sin(T * 83) * shake, p[2]); cam.lookAt(...t); target.set(...t); };
// ---- captions
let CH = [];
export function makeCaptions(W, keys, fix = {}) { CH = []; let c = []; W = W.map(([a, b, w]) => { const f = fix[a.toFixed(2)]; return [a, b, f || w]; }); const fl = () => { if (c.length) CH.push(c); c = []; };
  W.forEach((w, i) => { c.push(w); const L = c.map(x => x[2]).join(' ').length, nx = W[i + 1]; if (/[.,?!]$/.test(w[2]) || !nx || L + 1 + nx[2].length > 21 || (c.length >= 4) || nx[0] - w[1] > .5) fl(); });
  for (let i = 0; i + 1 < CH.length; i++) if (CH[i + 1].length === 1 && CH[i + 1][0][2].length < 6 && !/[.?!,]$/.test(CH[i].at(-1)[2]) && CH[i].concat(CH[i + 1]).map(x => x[2]).join(' ').length < 25) { CH[i].push(...CH[i + 1]); CH.splice(i + 1, 1); }
  CH.forEach(c => c.forEach(w => { w[3] = keys.test(w[2].replace(/[.,?!]/g, '')); })); }
const FONT = z => CM ? `400 ${z}px Bangers` : SM ? `400 ${z}px "Lilita One"` : `700 ${z}px Fredoka`;
const cv = document.getElementById('c'), c = cv.getContext('2d', { willReadFrequently: false });
function captions(T) { let k = -1; for (let i = 0; i < CH.length; i++) if (T >= CH[i][0][0] - .06) k = i; if (k < 0) return; const w = CH[k], end = CH[k].at(-1)[1] + .55; if (T > end) return;
  let z = CM ? 104 : 80; const F = () => { c.font = FONT(z); }; F(); const txt = w.map(x => { const s = x[2].replace(/[,.]$/, ''); return CM ? s.toUpperCase() : s; }), sp = () => c.measureText(' ').width; let W = txt.map(s => c.measureText(s).width), tot = () => W.reduce((a, b) => a + b, 0) + sp() * (w.length - 1); if (tot() > 900) { z *= 900 / tot(); F(); W = txt.map(s => c.measureText(s).width); }
  const a = eo(T, w[0][0] - .06, .16), y = 1500; c.save(); c.translate(540, y); c.scale(.8 + .2 * a, .8 + .2 * a); if (CM) c.rotate(k % 2 ? -.022 : .022); c.globalAlpha = Math.min(1, a * 1.6); c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round'; c.lineWidth = z * .27; c.strokeStyle = CM ? '#1c1930' : '#2a2628';
  for (const pass of [0, 1]) { let x = -tot() / 2; txt.forEach((s, i) => { if (pass) { c.fillStyle = w[i][3] ? '#ffd23f' : T < w[i][0] - .04 ? '#d9cfc0' : '#fff8ea'; c.fillText(s, x, 0); } else c.strokeText(s, x, 0); x += W[i] + sp(); }); } c.restore(); }
// big number drawn over the picture, used rarely
export const hud = []; export const say = (s, y, z, col = '#fff8ea', k = 1) => hud.push([s, y, z, col, k]);
// stop-motion finish: soft focus away from the subject, painted backdrop, vignette, film grain
let post; const target = new THREE.Vector3(); if (SM) { const rt = new THREE.WebGLRenderTarget(1080, 1920, { samples: 4, type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(1080, 1920) });
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: rt.texture }, d: { value: rt.depthTexture }, bg: { value: new THREE.Color() }, f: { value: 12 }, seed: { value: 0 }, soft: { value: 1 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 u; uniform sampler2D a, d; uniform vec3 bg; uniform float f, seed, soft;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); } float n(vec2 p){ vec2 i = floor(p), q = fract(p); q = q * q * (3. - 2. * q); return mix(mix(h(i), h(i + vec2(1, 0)), q.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), q.x), q.y); }
    float z(vec2 p){ float r = texture2D(d, p).x; return .1 * 90. / (90. - r * 89.9); }
    float coc(float q){ float k = abs(q - f); return q > f ? clamp((k - 1.6) / 7., 0., 1.) * 11. * soft : clamp((k - 2.2) / 5., 0., 1.) * 9. * soft; }
    vec4 at(vec2 p){ vec4 c = texture2D(a, p); return c; }
    void main(){ float zc = z(u), r = coc(min(zc, f + 12.)); vec4 s = at(u); float w = 1.;
      for (int i = 0; i < 28; i++) { float k = sqrt((float(i) + .5) / 28.) * 11., t = float(i) * 2.39996; vec2 p = u + vec2(cos(t), sin(t)) * k / vec2(1080., 1920.); float q = z(p), rs = coc(min(q, f + 12.)); if (q > zc) rs = min(rs, r); float ww = smoothstep(k - 1.5, k + .5, rs); s += at(p) * ww; w += ww; } s /= w;
      vec2 c = u - vec2(.42, .62); vec3 back = bg * (1.18 - dot(c, c) * 1.1) * (.93 + .1 * n(u * vec2(9., 60.)) + .05 * n(u * vec2(300., 500.)));
      gl_FragColor = vec4(s.rgb / max(s.a, .001), 1.);
      #include <tonemapping_fragment>
      vec3 o = mix(back, gl_FragColor.rgb, clamp(s.a, 0., 1.)); vec2 v = u - .5; o *= 1.04 - dot(v, v) * .62; o *= vec3(1.03, 1., .95); gl_FragColor = vec4(o, 1.);
      #include <colorspace_fragment>
      gl_FragColor.rgb += (h(u * 1000. + seed) - .5) * .022; }` });
  const qs = new THREE.Scene(), qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); qm.frustumCulled = false; qs.add(qm); const qc = new THREE.Camera();
  post = (s, T) => { const b = s.background; m.uniforms.bg.value.copy(b); m.uniforms.f.value = cam.position.distanceTo(target); m.uniforms.soft.value = cam.position.z > 19 ? .7 : 1; m.uniforms.seed.value = Math.round(T * 12) % 7; s.background = null; R.setClearColor(0, 0); R.setRenderTarget(rt); R.render(s, cam); R.setRenderTarget(null); s.background = b; R.render(qs, qc); }; }
// comic finish: ink lines from depth + surface direction, sun rays and print dots behind
if (CM) { const opt = { samples: 4, type: THREE.HalfFloatType }, rt = new THREE.WebGLRenderTarget(1080, 1920, { ...opt, depthTexture: new THREE.DepthTexture(1080, 1920) }), rn = new THREE.WebGLRenderTarget(1080, 1920, { type: THREE.HalfFloatType }), nm = new THREE.MeshNormalMaterial({ side: THREE.DoubleSide });
  const m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: rt.texture }, d: { value: rt.depthTexture }, nn: { value: rn.texture }, bg: { value: new THREE.Color() }, f: { value: 12 }, t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = vec4(position.xy, 0., 1.); }',
    fragmentShader: `varying vec2 u; uniform sampler2D a, d, nn; uniform vec3 bg; uniform float f, t;
    float z(vec2 p){ return 9. / (90. - texture2D(d, p).x * 89.9); } vec3 nr(vec2 p){ return texture2D(nn, p).xyz * 2. - 1.; }
    void main(){ vec4 s = texture2D(a, u); float z0 = min(z(u), 60.), w = clamp(50. / f, 1.5, 4.4), e = 0., g = 0.; vec3 n0 = nr(u);
      for (int i = 0; i < 8; i++) { float k = float(i) * .7853982; vec2 o = vec2(cos(k), sin(k)) * w / vec2(1080., 1920.); float q = min(z(u + o), 60.); e += smoothstep(.10, .30, (q - z0) / (1. + z0 * .02)); if (z0 < 50. && q < 50. && abs(q - z0) < .35) g += smoothstep(.55, 1.0, 1. - dot(n0, nr(u + o))); }
      float ink = max(smoothstep(.6, 2.2, e), smoothstep(1.2, 3., g) * .9);
      vec2 c = (u - vec2(.5, .60)) * vec2(1., 1.7778); float an = atan(c.y, c.x) + t * .06, rr = length(c); float ray = smoothstep(-.06, .06, sin(an * 14.)); vec3 back = mix(bg, mix(bg, vec3(1.), .17), ray * smoothstep(.05, .5, rr));
      vec2 h = mat2(.7071, -.7071, .7071, .7071) * (u * vec2(1080., 1920.)) / 26.; float dot_ = length(fract(h) - .5), sz = .44 * smoothstep(.42, 0., u.y) + .30 * smoothstep(.82, 1.05, u.y); back = mix(back, bg * .72, 1. - smoothstep(sz - .05, sz + .05, dot_));
      vec3 o = mix(back, s.rgb / max(s.a, .001), clamp(s.a, 0., 1.)); o = mix(o, vec3(.012, .009, .03), ink); gl_FragColor = vec4(o, 1.);
      #include <colorspace_fragment>
    }` });
  const qs = new THREE.Scene(), qm = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); qm.frustumCulled = false; qs.add(qm); const qc = new THREE.Camera();
  post = (s, T) => { const b = s.background, U = m.uniforms; U.bg.value.copy(b); U.f.value = cam.position.distanceTo(target); U.t.value = T; s.background = null; R.setClearColor(0, 0); R.shadowMap.autoUpdate = true; R.setRenderTarget(rt); R.render(s, cam);
    R.shadowMap.autoUpdate = false; s.overrideMaterial = nm; R.setRenderTarget(rn); R.render(s, cam); s.overrideMaterial = null; R.setRenderTarget(null); s.background = b; R.render(qs, qc); }; }
// swap every lit material in a new scene for its flat version
const flatten = s => s.traverse(o => { if (o.material && !Array.isArray(o.material)) o.material = toon(o.material); if (o.isSpotLight) o.intensity *= .2; });
let cur = -1, up, scene, last;
const free = s => s.traverse(o => { if (o.geometry && !o.geometry.shared) o.geometry.dispose(); if (o.material?.map && !o.material.map.keep) { o.material.map.dispose(); o.material.dispose(); } });
window.drawAt = T => { let i = 0; while (i + 1 < SHOTS.length && T >= SHOTS[i + 1].t0 - 1e-4) i++; if (i !== cur) { if (scene) free(scene); reseed(11 + i * 97); const o = SHOTS[i].build(); scene = o.s; up = o.up; cur = i; if (CM) flatten(scene); }
  const T0 = T; if (SM) T = Math.max(SHOTS[i].t0, Math.floor((T + .04) * 12) / 12); // 12 poses a second
  const same = SM && last === i + '|' + T; last = i + '|' + T; hud.length = 0; cam.fov = 30; const u = T - SHOTS[i].t0; if (!same) { up(T, u); hud.keep = [...hud]; } else hud.push(...hud.keep); cam.fov *= 1 + .05 * (1 - eo(u, 0, .28)) * (i ? 1 : 0); cam.setViewOffset(1080, 1920, 0, 130, 1080, 1920); cam.updateProjectionMatrix(); if (!same) post ? post(scene, T) : R.render(scene, cam); c.drawImage(R.domElement, 0, 0);
  for (const [s, y, z, col, k] of hud) if (k > 0) { c.save(); c.translate(540, y); c.scale(k, k); c.font = FONT(z); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = z * .22; c.strokeStyle = '#2a2628'; c.strokeText(s, 0, 0); c.fillStyle = col; c.fillText(s, 0, 0); c.restore(); }
  captions(T0); };
window.grab = T => new Promise(r => { drawAt(T); cv.toBlob(b => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(b); }, 'image/jpeg', .94); });
const ep = new URLSearchParams(location.search).get('ep');
window.ready = (async () => { const fl = await document.fonts.load(FONT(40), '$A1'); if (SM || CM) await document.fonts.load('400 40px "Lilita One"', '$A1'); if (!fl.length) throw new Error('Caption font missing: run npm install in engine/');
  window.FONT = await new Promise((r, j) => new FontLoader().load('node_modules/three/examples/fonts/helvetiker_bold.typeface.json', r, undefined, j)); // for 3D words
  const m = await import(ep); makeCaptions(window.WORDS, m.KEYS || /^$/, m.FIX); window.STARTS = SHOTS.map(s => s.t0); return 1; })();
window.readyFlag = 1;
