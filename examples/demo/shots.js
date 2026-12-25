// Starter episode: replace with your own shots. Times are seconds in vo.mp3 (see words.json).
import { THREE, rnd, M, add, B, S, C, V, G, bill, stack, tree, house, supercar, bread } from '../engine/world.js';
import { cl, sm, eo, pop, mix, sin, PI, hop, guy, cit, peg, dsign, post, sack, cloud } from '../engine/rig.js';
import { shot, big, small, view, say } from '../engine/film.js';
export const KEYS = /^(everyone|\$.*|rich|bread|one)$/i; // words shown in yellow
export const FIX = {}; // { '12.34': 'word' } corrects the caption word that starts at 12.34
shot(0, () => { const { s, P, put } = small('#ffbf0f'); const boss = put(guy({ hat: 'top', sash: 1, tie: '#d8372c' }), 0, .12, .95).o; const cs = [-.95, -.6, .6, .95].map((a, i) => put(cit(i), a, .2, .4).o); put(house(), -1.2, -.1, .5); put(tree(), 1.2, 0, .6);
  return { s, up: (t, u) => { P.rotation.y = sin(t) * .12; boss.pose(t, { mood: 'grin', L: [-.72, 2.25 + sin(t * 9) * .16, .15], R: [.72, 2.25, .15], jump: hop(t, .42) * .25 }); cs.forEach((c, i) => c.pose(t, { mood: 'happy', jump: hop(t + i * .13, .4) * .3 })); view([0, 2.6, 24 - u * .4], [0, 1.35, 0]); } }; });
shot(2.4, () => { const { s, put } = big('#ff8f6b'); const a = put(cit(4), -.6, .4, 1).o, b = bread(), sg = dsign(1.7, .55, 118, '#ffc933').set('$10,000'); put(b, 1.0, .8, 1.3); s.add(sg);
  return { s, up: (t, u) => { a.pose(t, { mood: u > .6 ? 'shock' : 'happy', turn: .4, R: [.7, 1.5, .5] }); sg.scale.setScalar(pop(u, .5) || .001); sg.position.set(.9, 2.1, .6); view([0, 2.7, 13 - u * .4], [0, 1.3, 0]); } }; });
