/* The village keeps up with the yard. Every ship you launch pays for a few cottages to be done up, and two handymen go round with a ladder and do them one at a time.
   They also make the green by the canteen into something new in each age, and plant trees, which take an hour to grow up. The postwoman goes to every door in the morning, and there's a cat. lanes.js draws all of it.
   COTS in layout.js is every cottage: which of the five kinds, x, height, z, which way round, and size. If the lanes ever move, make that list again */
import * as G from './core.js'; import { LAYOUT as L } from './layout.js'; import { curve, GUESTS } from './goods.js'; import { clock } from './day.js'; import { GATE, make, say, show } from './stages.js'; import { trek } from './rounds.js'; import { byPost, posted } from './orders.js';
const S = () => G.S, me = () => G.S?.sys.cottages, R = Math.random, pick = a => a[R() * a.length | 0], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
export const COTS = L.cots, /* how wide, deep and tall each kind is, how high its roof goes above that, and where the door is */ KIND = [null, { w: 9, d: 6.5, h: 4.9, r: 2.6, o: 0 }, { w: 8, d: 6.2, h: 4.7, r: 3, o: 2 }, { w: 11, d: 6.6, h: 5.2, r: 2.6, o: 1.375 }, { w: 7, d: 6, h: 3, r: 3.2, o: 1.75 }, { w: 13, d: 7, h: 5.4, r: 2.8, o: 1.625 }];
/* somewhere beside a cottage, in metres: along it, and away from the lane */
export const beside = (i, u, v) => { const [, x, , z, r, s] = COTS[i], c = Math.cos(r) * s, n = Math.sin(r) * s; return [x + u * c + v * n, z - u * n + v * c]; };
export const front = i => { const k = KIND[COTS[i][0]]; return beside(i, k.o + 1.6, -k.d / 2 - 1.7); };
/* the green by the canteen, and places where a tree can go */
export const GREEN = [29, 70.5], TREES = [[-134, 21], [-125, 17], [-132, 33], [-122, 34], [74, 113], [60, 113], [52, 122], [82, 107], [-96, 110], [-97, 126], [-57, 137], [-46, 137], [116, 104], [-115, 22]];
const SEEDS = [150, 700, 2600, 8000, 20000, 50000], EACH = 5, HOUR = 3600, WORK = { cot: 16, green: 40, tree: 8 };
export const treeCost = () => SEEDS[S().age], canPlant = () => me().trees.length + me().q.filter(o => o.k == 'tree').length < TREES.length, grown = t => Math.min(1, (S().clk - t) / HOUR);
export function plant() { const m = me(), c = treeCost(); if (!canPlant() || S().cash < c) return false; S().cash -= c; const used = new Set([...m.trees.map(t => t[0]), ...m.q.filter(o => o.k == 'tree').map(o => o.i)]); m.q.push({ k: 'tree', i: TREES.findIndex((_, i) => !used.has(i)), t: 0 }); return true; }
const launched = () => S().built.reduce((a, b) => a + b, 0);
/* how much of the yard's own green is grass yet. A new yard starts on cinders */
export const lawn = () => me()?.old ? 1 : Math.min(1, launched() / 4);
/* the ones left longest first, and of those the nearest to the last, so they work their way along a lane */
const gap = (i, j) => Math.hypot(COTS[i][1] - COTS[j][1], COTS[i][3] - COTS[j][3]);
function pledge() { const m = me(), a = S().age; if (!a) return; let last = m.q.filter(o => o.k == 'cot').at(-1)?.i ?? m.last; for (let n = 0; n < EACH; n++) { const A = COTS.map((_, i) => i).filter(i => m.l[i] < a && !m.q.some(o => o.k == 'cot' && o.i == i)).sort((p, q) => m.l[p] - m.l[q] || gap(p, last) - gap(q, last)); if (!A.length) return; m.q.push({ k: 'cot', i: last = A[0], to: a, t: 0 }); } }
const paid = G.hooks.paid; G.hooks.paid = j => { paid(j); if (me()) pledge(); };
/* ---- the two handymen. Up the hill there's only the lane to follow, so they keep to it ---- */
const pair = [0, 1].map(i => make(8500 + i, 'mason', i + 1, ...GATE)), HILL = curve(L.roads[7].p, 3);
const way = (g, to) => { const up = p => p[1] > 170 && p[0] > -60 && p[0] < 60, a = [g.x, g.z], near = p => HILL.reduce((b, q, i) => far(q, p) < far(HILL[b], p) ? i : b, 0); if (!up(to) && !up(a)) return null; if (far(a, to) < 4) return [to]; const i = up(a) ? near(a) : 0, j = up(to) ? near(to) : 0, P = i < j ? HILL.slice(i, j + 1) : HILL.slice(j, i + 1).reverse(); return [...(up(a) ? [] : G.route(a, HILL[0], .5)), ...P, ...(up(to) ? [to] : G.route(HILL[0], to, .5))].map(p => [p[0], p[1]]); };
const walk = (g, to, dt, v) => { if (far([g.x, g.z], to) < .3) return true; if (!g.goal || far(g.goal, to) > 1) { const P = way(g, to); if (P) { g.goal = to; g.road = P; } } return trek(g, to, dt, v); };
export const spot = (o, i) => o.k == 'cot' ? i ? beside(o.i, KIND[COTS[o.i][0]].o - 1.5, -KIND[COTS[o.i][0]].d / 2 - 1.9) : front(o.i) : o.k == 'tree' ? [TREES[o.i][0] + (i ? 1.3 : -1.3), TREES[o.i][1] + .6] : [GREEN[0] - 9 + ((o.t / 8 | 0) + i * 2) % 4 * 6, GREEN[1] + (i ? 5.6 : -4.2)];
/* what they're doing, and whether they're there yet: lanes.js puts up the ladder */
export const job = () => { const m = me(); return m?.at ? m.q[0] : null; };
function handymen(dt, m) { const t = clock(), o = t > 6 && t < 20.5 && m.q[0]; m.at = 0;
  if (!o) { for (const g of pair) if (GUESTS.includes(g)) { g.work = false; g.carry = null; if (walk(g, GATE, dt, 7)) show(g, false); } return; }
  pair.forEach((g, i) => { if (!GUESTS.includes(g)) { [g.x, g.z] = [GATE[0] - i * 2, GATE[1] + i]; g.goal = null; show(g, true); } const p = spot(o, i); g.work = false; if (walk(g, p, dt, 7.5)) { g.carry = null; g.work = true; g.t = o.k == 'cot' ? i ? 'paint' : 'build' : 'cut'; const c = o.k == 'cot' ? [COTS[o.i][1], COTS[o.i][3]] : o.k == 'tree' ? TREES[o.i] : GREEN; g.face = Math.atan2(c[0] - g.x, c[1] - g.z); m.at++; if (!g.say && R() < dt * .05) say(g, pick(o.k == 'tree' ? ['Hold it straight', 'Is that deep enough?'] : o.k == 'green' ? ['Mind the roots', 'This’ll look nice', 'Pass the string'] : ['Lovely view up here', 'Pass the brush', 'They’ll like that', 'Who had the hammer?', 'Tea would be nice'])); } else g.carry = o.k == 'tree' ? 'plank' : i ? 'box' : 'plank'; });
  /* nobody waits for ever: if one of them can't get there it still gets done, only slower */
  o.t += dt * (m.at ? .4 + .3 * m.at : .08); if (o.t < WORK[o.k]) return; m.q.shift(); m.at = 0;
  if (o.k == 'cot') { m.l[o.i] = o.to; m.last = o.i; if (m.l.every(l => l >= S().age)) G.EV.push(['lanes', 'all']); } if (o.k == 'green') { m.g = o.to; G.EV.push(['lanes', 'green', o.to]); } if (o.k == 'tree') m.trees.push([o.i, S().clk]); }
/* ---- the post. Every door on the lanes, nearest first, starting from the shops ---- */
export const post = make(8510, 'post', 1, 0, 0); post.carry = 'clip'; const DEPOT = G.placeAt('street').at(3, 6.6), DOORS = (() => { const A = [...L.homes], P = []; let p = [-120, 118]; while (A.length) { const i = A.reduce((b, q, i) => far(q, p) < far(A[b], p) ? i : b, 0); p = A.splice(i, 1)[0]; P.push(p); } return P; })();
let round = { n: -1, i: 0, w: 0 };
function letters(dt) { const t = clock(), n = S().sys.day.n; if (round.n != n && t > 7.4 && t < 9) round = { n, i: 0, w: 0, o: R() < .4 ? byPost() : null }; const out = round.n == n && t < 15;
  if (!out || round.i > DOORS.length) { if (GUESTS.includes(post) && trek(post, DEPOT, dt, 6)) show(post, false); return; }
  if (!GUESTS.includes(post)) { [post.x, post.z] = DEPOT; post.goal = null; show(post, true); }
  /* an order goes up to the yard first */ if (round.o) { const r = G.room(S().pl.office ? 'office' : 'draw'); if (!trek(post, r.at(0, 7.4), dt, 6.6)) return; if ((round.w += dt) < 1.4) { if (!post.say) say(post, pick(['One for the yard', 'It’s got a ship on the stamp', 'Somebody wants a boat'])); return; } posted(round.o); round.o = null; round.w = 0; }
  const last = round.i == DOORS.length, to = last ? G.placeAt('street').at(3, 7) : DOORS[round.i]; if (!trek(post, to, dt, 6.6)) return; if ((round.w += dt) < .9) return; round.w = 0; round.i++; if (!last && !post.say && R() < .22) say(post, pick(['A parcel for you!', 'Only bills', 'One from your mother', 'Lovely morning', 'Sign here, please', 'A postcard! Lucky you'])); }
/* ---- the cat. It sleeps where it's warm, and goes to see about the fish ---- */
export const cat = { x: -48.6, z: 5, h: 0, s: 'sleep', t: 20, on: -1 }; const PERCH = [{ x: -44, z: 5.2, y: .02, warm: 1 }, { x: 7, z: 70, y: .55 }, { x: 18, z: 33, y: .55 }, { x: -86.6, z: 80.4, y: .02, fish: 1 }, { x: 24.5, z: 60.6, y: .02 }, { x: -55, z: 66, y: .55 }];
function prowl(dt) { const c = cat; if (c.s != 'walk') { if ((c.t -= dt) > 0) return; const night = clock() > 19 || clock() < 6; c.on = night && c.on != 0 ? 0 : pick(PERCH.map((p, i) => i).filter(i => i != c.on)); c.s = 'walk'; c.h = 0; c.goal = null; } const p = PERCH[c.on], x = c.x, z = c.z; if (!trek(c, [p.x, p.z], dt, 3.4)) { if (c.x != x || c.z != z) c.r = Math.atan2(c.x - x, c.z - z); return; } c.h = p.y; c.s = p.fish || R() < .4 ? 'sit' : 'sleep'; c.t = c.s == 'sit' ? 18 + R() * 20 : 50 + R() * 70; }
/* for the village's page */
export const state = () => { const m = me(), a = S().age, n = m.l.filter(l => l >= a).length, o = m.q[0]; return { n, of: COTS.length, left: m.q.filter(o => o.k == 'cot').length, trees: m.trees.length, busy: !o ? '' : o.k == 'cot' ? 'The two handymen are doing one up now.' : o.k == 'tree' ? 'The two handymen are planting a tree.' : 'The two handymen are busy on the green by the canteen.' }; };
G.systems.push({ id: 'cottages', /* l: which age each cottage has got to. last: the one done last. g: what the green is, and -1 is pegs and cinders. A yard from before this was already part of the way */
  fresh: () => ({ l: COTS.map(() => 0), last: 14, g: -1, q: [], trees: [], old: 0, at: 0, new: 1 }),
  step(dt, m) { const a = S().age; if (m.new) { m.new = 0; if (S().clk > 20) { m.old = 1; m.g = a; m.l = COTS.map((_, i) => Math.max(0, a - (i * 13 % 7 < 3 ? 1 : i * 13 % 7 < 5 ? 2 : 0))); } }
    const want = a || (launched() > 3 ? 0 : -1); if (m.g < want && !m.q.some(o => o.k == 'green')) m.q.unshift({ k: 'green', to: want, t: 0 });
    handymen(dt, m); letters(dt); prowl(dt); } });
