/* The shops: a fishmonger, a baker and a coal merchant, across from the fish market. Carts bring flour and coal, and the fishmonger fetches his own crates from over the way.
   People call in on the way home, wait their turn and carry one thing away. Each does something real at work the next day:
   a loaf is dinner at the job, so there's no walk to the canteen. A warm cottage means no tea break before dinner. A fish supper sometimes ends in an idea. */
import * as G from './core.js'; import { GUESTS } from './goods.js'; import { life } from './town.js'; import { clock, nights, START, END } from './day.js'; import { season } from './land.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S, me = () => G.S.sys.shops, raw = () => (G.S.sys.goods.at.street ??= { out: 0, in: {}, p: 0, on: false }).in;
/* where each stands along the front, how long it takes to serve someone, how many nights a sack of coal lasts and how many dinners a loaf makes */
export const FRONT = [-7, 0, 7], SERVE = 1.5, SACK = 4, LOAF = 2, OPEN = [6, 21]; const FISH = 0, BREAD = 1, COAL = 2, OVEN = 3.2, SHELF = 20;
const P = () => G.placeAt('street'), stock = k => k == BREAD ? me().bread : raw()[k ? 'coal' : 'fish'] || 0, hours = () => clock() >= OPEN[0] && clock() < OPEN[1];
export const trading = k => !!S().pl.street && hours() && stock(k) >= 1, baking = () => !!S().pl.street && me().bread < SHELF && (raw().flour || 0) > 0, warm = h => !!S().pl.street && (!!S().pl.wind || G.hooks.gas() || me().fire[h] > 0);

/* ---- the people behind the counters ---- */
const keepers = [['fishman', 1], ['baker', 0], ['coalman', 3]].map(([role, look], i) => ({ id: 8060 + i, role, look, mine: 1, shop: i, x: 0, z: 0, h: 0, hold: 0, st: 0, carry: null }));
const hop = (g, [x, z], d) => { const m = Math.hypot(x - g.x, z - g.z); if (m <= d) { g.x = x; g.z = z; return true; } g.x += (x - g.x) / m * d; g.z += (z - g.z) / m * d; return false; };
const LINES = [['Lovely bit of cod', 'Fresh off the boat', 'Mind the bones'], ['Still warm', 'Last of the crusty ones', 'One loaf or two?'], ['Mind your back', 'That’ll see you to Friday', 'Watch your clean shirt']];
function keep(g, dt) { if (g.st > 0 && (g.st -= dt) <= 0) g.say = null; if (!GUESTS.includes(g)) { [g.x, g.z] = P().at(FRONT[g.shop], 3.7); g.v = null; GUESTS.push(g); }
  /* the fishmonger goes over to the market when the slab is getting empty */
  if (g.shop == FISH) { const m = S().sys.goods, F = G.placeAt('fish').at(-4, 9.3), side = P().at(-11.2, 4.2);
    if (!g.go && hours() && stock(FISH) < 5 && m.fish > 1 && S().pl.fish && !line[FISH].length) { g.go = [side, F]; g.out = 1; }
    if (g.go) { if (hop(g, g.go[0], dt * 3.6)) { g.go.shift(); if (!g.go.length) { if (g.out) { const n = Math.min(4, Math.floor(m.fish)); m.fish -= n; g.got = n; g.carry = n ? 'box' : null; g.out = 0; g.go = [side, P().at(FRONT[FISH], 3.7)]; } else { raw().fish = (raw().fish || 0) + (g.got || 0); g.got = 0; g.carry = null; g.go = null; } } } return; } }
  hop(g, P().at(FRONT[g.shop], 3.7), dt * 3); g.face = P().r; }

/* ---- people calling in on the way home ---- */
let line = [[], [], []]; const LATE = ['Sold out', 'Shut already?', 'Too late again'];
export const queue = k => line[k].length;
const stand = (k, i) => P().at(FRONT[k] + 2.3 - i % 6 * 1.12, 5.9 + (i / 6 | 0) * 1.25), say = (a, s, t) => { a.say = s; a.st = t; };
function choose(a, p) { if (!hours() || clock() > OPEN[1] - .4) return null; const room = k => trading(k) && line[k].length < stock(k);
  if (!warm(p.h) && room(COAL) && !G.AG.some(o => o != a && o.shop == COAL && life(o)?.h == p.h)) return COAL; if (!(p.b > 0) && room(BREAD)) return BREAD; return room(FISH) && R() < .7 ? FISH : null; }
/* boxes from your own container ship: things from far away. With no number, is there room for more? */
G.hooks.foreign = n => { const m = me(); if (!S().pl.street || !m) return false; if (n) m.far = (m.far || 0) + n * 6; return (m.far || 0) < 30; };
function sell(k, a, p) { const m = me(), W = [['parcel', 'Fish for tea'], ['loaf', 'A loaf'], ['sack', 'A sack of coal']][k]; if (k == BREAD) { m.bread--; p.b = LOAF; } else raw()[k ? 'coal' : 'fish']--; /* a sack goes further in summer and not so far in winter */ if (k == COAL) m.fire[p.h] = SACK + [0, 2, 0, -1][season()]; if (k == FISH) p.k = 1;
  a.bag = W[0]; m.sold[k]++; { const far = me().far > 0; if (far) me().far--; G.money(G.going(G.top()) * .0012 * (far ? 3 : 1), 'street', far ? W[1] + ' and oranges' : W[1]); } if (R() < .5) say(keepers[k], pick(LINES[k]), 2); }
function errand(a, dt, v, go) { const p = S().pl.street && life(a); if (!p) return false; const n = S().sys.day.n; if (a.shop == null) { if (a.called === n) return false; a.called = n; const k = choose(a, p); if (k == null) return false; a.shop = k; a.wait = 0; }
  const k = a.shop, L = line[k], i = L.indexOf(a); if (!trading(k)) { a.shop = null; if (!a.say) say(a, pick(LATE), 2); return false; }
  if (i < 0) { if (go(a, stand(k, L.length), dt, v) || L.length && Math.hypot(a.x - stand(k, L.length)[0], a.z - stand(k, L.length)[1]) < 2) { L.push(a); a.path = []; a.to = null; } return true; }
  /* shuffle up as the line moves */
  if (!hop(a, stand(k, i), dt * 2.6)) return true; const c = P().at(FRONT[k], 3.7); a.face = Math.atan2(c[0] - a.x, c[1] - a.z); a.use = null;
  if (!i && !keepers[k].go && (a.wait += dt) > SERVE) { sell(k, a, p); a.shop = null; a.face = null; L.shift(); } return true; }

/* ---- what it does at work ---- */
/* dinner out of a tin, wherever they've got to. 0 is no tin, 1 is still eating and -1 is finished */
function packed(a, dt) { const p = S().pl.street && life(a); if (!p) return 0; const n = S().sys.day.n; if (a.ate === n) return -1; if (!(p.b > 0)) return 0; a.lunch = (a.lunch ?? 7) - dt; a.bite = S().clk; a.use = a.why = 'idle'; a.tired = false; a.carry = 'loaf'; if (!a.say && R() < dt * .12) say(a, pick(['Cheese and pickle', 'Best bit’s the crust', 'No queue out here', 'Swap you half']), 2);
  if (a.lunch > 0) return 1; finish(a, p); return -1; }
function finish(a, p) { a.lunch = a.carry = null; p.b--; a.ate = S().sys.day.n; me().tins++; G.hooks.dish(a); }
/* nobody who slept in a warm cottage stops for tea before dinner */
const fed = G.hooks.rested, rested = a => { const p = S().pl.street && life(a), t = clock(); return fed(a) || !!p && (nights(a) ? t >= END || t < 1 : t >= START && t < 12) && warm(p.h); };

G.systems.push({ id: 'shops', fresh: () => ({ bread: 0, oven: 0, fire: {}, sold: [0, 0, 0], tins: 0, day: 0 }), step(dt, m) { const on = !!S().pl.street; for (const g of keepers) { const i = GUESTS.indexOf(g); if (on) keep(g, dt); else if (i >= 0) GUESTS.splice(i, 1); } if (!on) return;
  line = line.map((L, k) => L.filter(a => a.shop == k && a.free && !a.off && G.AG.includes(a)));
  if (baking() && (m.oven += dt) > OVEN) { m.oven = 0; raw().flour--; m.bread += 4; }
  if (S().sys.day.n != m.day) { m.day = S().sys.day.n; for (const h in m.fire) if (--m.fire[h] <= 0) delete m.fire[h]; }
  /* fish is good for the brain */
  for (const a of G.AG) { const p = a.free || a.off || a.role == 'you' ? null : life(a); if (a.shop != null && !a.free) a.shop = null; /* dinner cut short still counts */ if (a.lunch != null && S().clk - a.bite > .5) finish(a, life(a)); if (p?.k) { p.k = 0; if (R() < .35) { S().ins++; say(a, ['It came to me over supper…', 'I thought of something last night', 'I woke up knowing how', 'My neighbour had an idea'][a.id % 4], 2.6); G.EV.push(['idea']); } } } } });

/* what the carts are asked for. The town waits its turn behind the ship */
const others = G.hooks.wanted, wanted = () => { if (!S().pl.street) return others(); const W = [...others(), { to: 'street', g: 'flour', have: raw().flour || 0, like: 9, w: .95 }]; if (S().pl.mine && !S().pl.wind) W.push({ to: 'street', g: 'coal', have: raw().coal || 0, like: 14, w: 1 }); return W; };
const status = G.hooks.status, left = (n, one, many) => n ? `${n} ${n == 1 ? one : many} left.` : 'Sold out.';
Object.assign(G.hooks, { errand, packed, rested, wanted, status: k => { if (k != 'street') return status(k); const H = new Set(G.AG.map(a => life(a)?.h).filter(h => h != null)), n = [...H].filter(warm).length;
  return `${hours() ? 'Open.' : 'Shut until six.'} <br>Fishmonger: ${S().pl.fish ? left(Math.floor(stock(FISH)), 'supper', 'suppers') : 'nothing to sell until there’s a fish market.'}<br>Baker: ${left(me().bread, 'loaf', 'loaves')}${baking() ? ' More in the oven.' : raw().flour ? '' : ' Waiting for a cart of flour.'}<br>Coal: ${S().pl.wind ? 'nobody needs it now. The wind farm heats the cottages.' : G.hooks.gas() ? 'nobody needs it while there’s gas in the holders.' : S().pl.mine ? left(Math.floor(stock(COAL)), 'sack', 'sacks') + (stock(COAL) < 1 ? ' Waiting for a cart.' : '') : 'nothing to sell until there’s a mine.'}<br>${n} of ${H.size} cottages are warm.`; } });
