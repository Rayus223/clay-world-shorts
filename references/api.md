# Engine API

```js
import { THREE, rnd, M, add, B, S, C, V, G, bill, stack, tree, house, supercar, bread } from '../engine/world.js';
import { cl, sm, eo, pop, mix, sin, PI, hop, guy, cit, peg, dsign, post, sack } from '../engine/rig.js';
import { shot, big, small, view, say } from '../engine/film.js';
export const KEYS = /^(rich|bread|\$.*)$/i;      // caption words in yellow
export const FIX = { '44.27': "there's" };        // replace the word starting at that time (two decimals)
shot(12.4, () => { /* build once */ return { s, up: (t, u) => { /* pose everything */ } }; });
```
`t` = seconds in the voice, `u` = seconds since the shot started. `up` must be a **pure function of t**: no counters, no `Math.random()`, because parts render in parallel. Use `rnd()` (seeded per shot) only while building. Start each `shot(` at the beginning of a line with a literal number: `render_all.py` reads them. Shots must be in time order, the first at 0.

## Stages
- `big(bg, sea?)` → `{ s, w, put }` ground close-up, planet radius 7. `put(obj, x, z, scale, faceY)`; the surface top is y=0, +z is toward the camera.
- `small(bg)` → `{ s, P, put }` whole planet, radius 2.75. `put(obj, a, b, scale, faceY)`: `a` = angle left/right from the top, `b` = angle toward the camera. Keep |a| < 1.3.
- `put` returns a holder: `.o` is the object, `.to(x, z)` moves it over the surface each frame.
- `s` = scene (world coordinates), for skies, falling things and signs.
- `view([camX,camY,camZ], [lookX,lookY,lookZ], shake, t)` every frame. Typical: `big` `[0,2.8,12..16]→[0,1.3,0]`, `small` `[0,2.6,24]→[0,1.3,0]`. Move slowly (`- u*.4`).
- `say(text, y, size, color, scale)` large 2D number for this frame, e.g. counters. y=250 is clear.

## Timing
`cl(t,a,b)` 0..1 clamp · `sm(t,a,b)` smoothstep · `eo(t,start,dur)` ease-out · `pop(t,start,dur)` overshoot scale-in · `mix(a,b,k)` · `hop(t,period)` repeated bounce. Never pass scale 0: use `pop(...) || .001` or toggle `.visible`.

## People
`guy({ suit, skin, hair, tie, hat:'top|straw|chef|cap|bucket|prop', capc, sash, apron, pack, pockets, shades, beard })`, `cit(i, opts)` = varied citizen, `peg(i)` = cheap one for crowds of 40+ (`.act(t, armsUp, hopHeight)`).

`g.pose(t, { ... })` every frame. All optional:
- `mood`: happy, grin, smug, flat, sad, shock, angry; `sleep: 1`
- `L`, `R`: hand targets `[x,y,z]` in body units (feet 0, shoulder y 1.38, head centre 1.94, total 2.4). Arms up `[±.72,2.25,.15]`, hips `[±.62,1.0,.18]`, holding `[±.42,1.05,.62]`, rubbing `[±.14,1.2,.62]`. Reach ≈ 1.0.
- `run`: phase (`t*20` sprint, `t*9` walk) · `sit: 1` with `y:-.5` for the ground · `kick`, `kickL` 0..1
- `jump`, `sq` (squash; use on landings), `lean`, `roll`, `twist`, head `nod`, `turn`, `tilt`

Attach props to `g.L`, `g.R` (hands), `g.head`, `g.body`, `g.inner` so they follow.

## Styles in code
Write colours as normal hex; each style remaps them (`tint` for objects, `tone` for backgrounds, both in `world.js`). When animating `s.background` yourself, wrap colours in `tone('#ffbf0f')`. In `comic`, lit materials are swapped for flat ones when a shot is built, so do not replace materials inside `up`. To add a look: add a palette and material branch in `world.js`, an optional `post` pass in `film.js`, and a caption font.

## Props
`bill(w)`, `stack(n,w)`, `sack(scale,label)`, `press()` (`.lev`, `.rol`), `house(wall,roof)`, `supercar(color)`, `bread()`, `sandwich()`, `plate(food)`, `table(w)`, `shop(name,color)`, `lounge()`, `parasol()` (`.top`), `wheat()`, `tree()`, `cloud(color,k)`, `glyph(ch,color,h)`.
`dsign(w,h,fontSize,bg,fg)` sign whose text changes: `.set('$950,000')`; `post(sign, height)` adds a pole.

Build new props from `add(group, geometry, colorOrMaterial, x,y,z, rx,ry,rz)` with `B` rounded box, `S` sphere, `C` cylinder, `G()` group, `M(color, roughness)` clay material. Rounded shapes and few parts keep the clay look. `window.FONT` is a three.js font for `TextGeometry` words.

## Worth copying from examples/millionaire/shots.js
| Need | Shot time |
|---|---|
| Hook: dancing on a planet, money rain | 0 |
| Crowd of 100 popping in with a counter | 5.08 |
| Machine shooting out money | 15.06 |
| Things dropping into hands with squash and shake | 18.12 |
| Thought bubble; crowd rising behind | 23.66 |
| Price sign flips and crowd reacts | 31.85 |
| Queue around a planet | 43.27 |
| Years counting while a jar fills and a beard grows | 46.05 |
| Mob running over someone | 52.63 |
| Stamps slamming | 59.45 |
| Sky turning dark, lightning | 61.79 |
| Shop crowd rush | 86.92 |
| Planet rolling between subjects | 95.72, 117.26 |
| Objects with legs in a chase, balloon lift | 126.84 |
| Big inflating 3D word | 131.06 |

The `fall()`, `drop()`, `land()` and `wave()` helpers are defined at the top of that file; copy them too.
