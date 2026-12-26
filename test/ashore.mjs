/* does working ashore pay? The same yard builds the same ship with none or all of the trades finishing on the ground. node test/ashore.mjs */
import * as G from '../src/core.js'; import * as Q from '../src/goods.js';
const med = a => a.sort((x, y) => x - y)[a.length >> 1];
for (const [ship, w, t, crane] of [[3, 2, 1, 2], [4, 2, 1, 4], [5, 3, 1, 4], [6, 4, 2, 4], [7, 8, 8, 4]]) { const out = [];
  for (const set of [[], ['paint'], ['fit'], ['fit', 'wire', 'paint']]) { const T = [];
    for (let r = 0; r < 9; r++) { const s = G.fresh(); for (const k of G.ORDER) s.st[k] = { ...s.st[k], own: true, w, t }; s.crane = crane; s.road = 2; if (ship > 6) { s.age = 1; s.road = 4; s.pl.power = 1; for (const c of ['twin', 'bender', 'winch', 'spray', 'boards', 'carts', 'lights', 'whistle']) s.cards[c] = 1; } s.men = 2; s.ashore = set.filter(k => G.SHIPS[ship].need.includes(k)); s.want = ship; s.built = s.built.map((_, i) => i < ship ? 3 : 0); s.job = null; G.load(s); G.S.want = ship; let n = 0; while (G.S.job?.ship != ship && n++ < 20000) G.step(.1); let x = 0; G.EV.length = 0; while (!G.EV.some(e => e[0] == 'launch') && x < 3000) { if (G.S.job?.ready != null) break; G.step(.1); x += .1; } T.push(x); }
    out.push((set.join('+') || 'none') + ' ' + med(T).toFixed(0) + 's'); }
  console.log(G.SHIPS[ship].n.padEnd(16), out.join('  ')); }
