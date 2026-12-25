# Wallet style (`--style wallet`)

A flat 2D world drawn on canvas: everyone is a wallet, the president is a safe in a top hat, and the ground is cut open. It has its own engine file (`engine/flat.js`) and its own way of writing shots, so clay `shots.js` files do not run in it, and the other way round.

```js
import { stage, wal, safe, tag, meter, pop, shot } from '../engine/flat.js';
export const KEYS = /^(rich|bread|\$.*)$/i;   // caption words hung on a yellow price tag
export const FIX = { '44.27': "there's" };     // replace the word starting at that time
shot(12.4, (t, T) => { stage({ sky: 'day' }, () => { wal(0, 0, 1, { mood: 'joy' }); }); meter('SAVED', '$250', GR); }, { in: 'whip' });
```
`t` = seconds since the shot started, `T` = seconds in the voice. A shot redraws everything each frame and must be a **pure function of time**: no counters, no `Math.random()`. Use `H(i)`, a fixed random number for each `i`. Start each `shot(` at the beginning of a line with a literal number, in time order, the first at 0. `in` is how it arrives: `whip` (camera whips along the street, default), `zoom` (for planet shots) or `cut`.

## Space
- The screen is 360×640 units (rendered ×3). Inside `stage`, the ground is y=0 and **up is negative**. At `z: 1` about x ±180 is visible; at zoom z it is ±180/z.
- `stage({ x, y, z, sky, floor, r }, draw)`: camera centre, zoom and tilt. `y: -92` is a good default. `sky`: day warm pink mint gold night storm red old. `floor`: street, grass or none.
- Captions sit at screen y=506, over the soil. Keep feet at y ≤ 60 and faces and signs higher.
- `meter(label, value, colour)` is the dark box at top left. Draw it after `stage`. It covers screen x 16–154, y 30–80, so keep hats and signs out of there.

## People
- `wal(x, ground, size, o)`: `k` colour, `mood` (ok joy happy sad tired cry shock fight smug greedy talk chew drool), `cash`, `empty`, `hat` (straw chef bucket cap slick prop bow), `beard`, `mus`, `shades`, `sit`, `back`, `flip`, `lx`/`ly` where the eyes look, `lh`/`rh`/`lf`/`rf` hand and foot positions, `lhold`/`rhold` a function that draws something in the hand.
- `safe(x, ground, size, o)`: the president. Same moods, plus `halo` and `dial` (spinning dial eyes).
- `mini(x, ground, size, colour, { i, up, cash, back, run, sad })`: cheap wallets for crowds.
- Movement: spread `...cheer(T)` or `...walk(T)` into the options; add `hop(T)` to the ground value.

## Props
`bill rain wad pile sack tag board post car home loaf shop ladder table plate press sandwich bubble heart stamp puff planet rim cloud glow big`. See `flat.js` for arguments and `examples/millionaire-wallet/shots.js` for each one in use: car on a price lift, climbing out of a hole, stampede, auction, cash chasing bread.

## What makes it work
- **Let height or depth mean money.** A price rises on a lift past painted marks; debt or years of saving is a hole to climb out of.
- Draw falling money *before* people and signs, or it covers faces.
- Beards, hats and tags are taller than they look: check stills for cropping and overlap.
- Any second without movement looks like a mistake. Add a bob, a wave or falling bills, then check with ffmpeg's `freezedetect`.
