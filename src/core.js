/* Slipway: the simulation. No drawing in here, so it can be run and tested on its own.
   Positions are metres in the world: x along the shore, z inland, the road runs down x = 0. */
import { TIERS, TOOLS, AT, TRADES, ORDER, ASHORE, PLACES, SPOT, NEXT, LINKS, SHIPS, TRAITS, ROADS, CRANES, RAIL, CARDS, WASTE, TIDE, WANTS, PERKS, NAMES, AGES, CHAIN, EXTRA, CABIN, ASKING, GAUGES } from './content.js';
import { LAYOUT } from './layout.js';
export { LAYOUT };
export * from './content.js';
export const perkCost = k => 2 ** (S.perks[k] || 0);
const R = Math.random, pick = a => a[R() * a.length | 0];

export let S, AG = [], EV = [];
/* extra systems plug in here: { id, fresh() -> starting state, step(dt, state) }. Their state is saved under S.sys[id] */
export const systems = [];
/* old saves are brought up to date one version at a time. When the shape of a save changes, raise VERSION and add a step */
export const VERSION = 9;
/* new ships in the middle of the list: everything a save remembers by position moves along */
const moreShips = (s, at, n, built) => { const f = i => i != null && i >= at ? i + n : i; s.built.splice(at, 0, ...Array(n).fill(built)); s.want = f(s.want); for (const o of [s.job, s.two, s.dock, s.quay, ...(s.owed || []), s.sys?.goods?.call, ...(s.fleet || []), ...(s.log || []), s.last]) if (o && o.ship != null) o.ship = f(o.ship);
  /* and everything the plug-ins remember */ const y = s.sys || {}; for (const o of [y.cast?.b, y.cast?.pit, y.gear?.ahead, ...(y.orders?.c || []), ...(y.orders?.table || []), ...Object.values(y.orders?.own || {})]) if (o && o.ship != null) o.ship = f(o.ship); for (const o of [...(y.lives?.reg || []), y.line?.ship, y.city?.call]) if (o) o.k = f(o.k); for (const q of y.city?.q || []) q[0] = f(q[0]);
  const key = k => { const [a, b] = String(k).split('.'); return b == null ? '' + f(+a) : f(+a) + '.' + b; }; if (y.city?.seen) y.city.seen = y.city.seen.map(key); for (const k of ['pat', 'run']) if (y.before?.[k]) y.before[k] = Object.fromEntries(Object.entries(y.before[k]).map(([a, v]) => [key(a), v])); };
export const migrations = {
  /* the big ships, between the container age and clean and connected. Yards already past it count as having built them, and prices beyond it are seven times what they were */
  6: s => { const past = s.age > 1; moreShips(s, 9, 2, past ? 5 : 0); if (past) { s.age++; s.cash *= 7; } s.v = 7; },
  /* the working ocean, between clean and connected and the far shore. The same again */
  7: s => { const past = s.age > 3; moreShips(s, 13, 2, past ? 6 : 0); if (past) { s.age++; s.cash *= 7; } s.v = 8; },
  /* after the review: two changes went, and their lessons come back. A sharper eye is part of the tool box, and both paths are one */
  8: s => { const C = s.cards || {}; let n = 0; for (const k of ['bike', 'pallets']) if (C[k]) { delete C[k]; s.picks = Math.max(0, s.picks - 1); n += Math.round(4 + s.picks * 1.6 + s.picks ** 2 * .1); } if (n) { s.ins += n; s.tidy = n; } if (C.eyes) { C.knack = (C.knack || 0) + C.eyes; delete C.eyes; } if (s.pl?.lane || s.pl?.path) s.pl.lane = s.pl.path = 1; s.v = 9; } };
export function upgrade(s) { while (s.v < VERSION && migrations[s.v]) migrations[s.v](s); const d = fresh(); for (const k in d) s[k] ??= d[k]; for (const k of ORDER) s.st[k] ??= d.st[k]; for (const l in LINKS) s.exp[l] ??= LINKS[l].age < s.age ? 30 : 0; SHIPS.forEach((_, i) => s.built[i] ??= 0); s.cards = Object.fromEntries(Object.entries(s.cards).filter(([k]) => CARDS[k])); s.hand = s.hand.filter(k => CARDS[k] && !CARDS[k].gone); if (s.job && !SHIPS[s.job.ship]) s.job = null; for (const y of systems) s.sys[y.id] ??= y.fresh(); return s.v == VERSION ? s : null; }
export const has = k => !!S.cards[k], lv = k => S.cards[k] || 0, perk = k => S.perks[k] || 0;
/* names move with the times */
export const label = k => { let n = (TRADES[k] || PLACES[k]).n; for (let i = 1; i <= S.age; i++) n = AGES[i].names?.[k] ?? n; return n; };
/* is this thing of our time yet? */
/* gone: taken out of the game, but kept in the list so old saves still open */ export const known = x => !x?.gone && (!x?.age || x.age <= S.age) && (!x?.with || (S.st[x.with] ? S.st[x.with].own : !!S.pl[x.with]));
/* has this works been extended? */
export const bigger = k => S.pl[k] > 1;
export const owned = k => TRADES[k] ? S.st[k].own : !!S.pl[k];
export function fresh(old) {
  const s = { v: VERSION, sys: {}, cash: 80, ins: 0, clk: 14, st: {}, pl: {}, cards: {}, picks: 0, hand: [], road: 0, crane: 0, rail: 0, men: 0, moor: 0, ashore: [], built: SHIPS.map(() => 0), log: [], n: 0, book: 0, mk: 0, big: 0, job: null, two: null, first: 0, last: null, dock: null, quay: null, owed: [], exp: {}, age: 0, carts: 0, fleet: [], keep: false, want: null, earned: 0, got: 0, auto: true, perks: old ? old.perks : {}, plans: old ? old.plans : 0, yard: old ? old.yard + 1 : 1, bank: old ? old.bank : 0, seen: old ? old.seen : {} };
  for (const k of ORDER) s.st[k] = { own: !TRADES[k].cost, w: 0, t: 0 };
  const p = s.perks; for (const l in LINKS) s.exp[l] = p.book ? STAGES[Math.min(STAGES.length, p.book) - 1] : 0;
  if (p.start) { s.cash += 400 * 4 ** p.start; s.road = Math.min(4, p.start); s.crane = Math.min(4, p.start); } if (p.folk) for (const k of ORDER) s.st[k].w = p.folk;
  for (const y of systems) s.sys[y.id] = y.fresh();
  return s;
}
/* problems teach the yard. Each stage of a procedure takes a fifth off how often that problem happens */
export const STAGES = [4, 12, 30, 70, 150, 320, 700, 1500], stage = l => STAGES.filter(n => (S.exp[l] || 0) >= n).length;
export function load(s) { S = s; AG.length = 0; EV.length = 0; opening = true; TR.s = 'away'; TR.t = 12; id = 0; for (const j of [S.job, S.two, S.dock, S.quay]) if (j) for (const b of j.bl) { b.c = 0; for (const o of [b.kit, b.asked, b.made]) for (const k in o) if (o[k] < 0) delete o[k]; for (const e of b.tr) e.t1 ??= S.clk; for (const k in b.todo || {}) b.todo[k].c = 0; if (b.fix) b.fix.c = 0; if (b.told) { b.fix ??= { t: LINKS[b.told].b, l: b.told, p: 0, c: 0 }; b.told = null; } } if (S.quay && !atSea(S.quay)) S.quay.call = null; if (!S.job) take(offer()); }

/* ---- prices and buying ---- */
export const price = {
  /* people are easier to find once there's somewhere for them to live, so the ninth costs less than the eighth did */
  hire: k => Math.round(45 * TRADES[k].k * 1.7 ** (S.st[k].w < 8 ? S.st[k].w : 6 + (S.st[k].w - 8) * .5)), tool: k => Math.round(70 * TRADES[k].k * 2.3 ** S.st[k].t),
  shop: k => TRADES[k].cost, place: k => PLACES[k].cost, more: k => S.pl[k] == 1 && PLACES[k].more && known(PLACES[k].more) ? PLACES[k].more.cost : null, road: () => known(ROADS[S.road + 1]) ? ROADS[S.road + 1]?.c : null, age: () => ageReady() ? AGES[S.age + 1].cost : null, crane: () => CRANES[S.crane + 1]?.c, rail: () => RAIL[S.rail]?.c, men: () => S.men < 6 ? Math.round(650 * 3.6 ** S.men) : null, cart: () => S.carts < 8 && Object.keys(S.pl).some(k => PLACES[k]?.cart) ? Math.round(700 * 3.3 ** S.carts) : null, gauge: () => { const g = S.crane && GAUGES[(S.sys.gauge?.lv || 0) + 1]; return g && known(g) ? g.c : null; }, moor: () => S.moor < 8 ? Math.round(2500 * 3.4 ** S.moor) : null };
/* how many can join each trade: eight, and two more for each new row of cottages */
export const most = () => 8 + 2 * (S.pl.row || 0) + (S.pl.station ? 1 : 0) + hooks.beds();
export function canBuy(a) { const [t, k] = a.split(':'), c = price[t]?.(k); if (c == null || S.cash < c) return false;
  return t == 'hire' ? S.st[k].own && S.st[k].w < most() : t == 'tool' ? S.st[k].own : t == 'shop' ? !S.st[k].own : t == 'place' ? !S.pl[k] && known(PLACES[k]) : true; }
export function buy(a) { if (!canBuy(a)) return false; const [t, k] = a.split(':'); S.cash -= price[t](k);
  if (t == 'hire') S.st[k].w++; if (t == 'tool') S.st[k].t++; if (t == 'shop') S.st[k].own = true; if (t == 'place') { if (k == 'lane') S.pl.path = 1; S.pl[k] = 1; if (k == 'dock') S.wreck = S.clk; } if (t == 'more') S.pl[k] = 2; if (t == 'road') S.road++; if (t == 'crane') S.crane++; if (t == 'rail') S.rail++; if (t == 'men') S.men++; if (t == 'moor') S.moor++; if (t == 'gauge') S.sys.gauge.lv++; if (t == 'cart') S.carts++; if (t == 'age') { S.age++; EV.push(['age', S.age]); }
  hooks.bought(t, k); EV.push(['buy', a]); return true; }
/* what still stands between you and the next age: [what, have, want] */
export const ageNeeds = () => { const a = AGES[S.age + 1]; if (!a) return []; const i = SHIPS.findLastIndex(s => !s.river && (s.age || 0) <= S.age), L = [[SHIPS[i], Math.min(1, S.built[i]), 1]]; if (a.fleet) L.push([a.fleet, Math.min(a.fleet.n, S.fleet.filter(f => SHIPS[f.ship].age >= a.fleet.age).length), a.fleet.n]); return L; };
export const ageReady = () => !!AGES[S.age + 1] && ageNeeds().every(([, have, want]) => have >= want);
/* which trades finish their work on the ground: limited by what the crane can lift */
export const lifts = () => Math.max(0, S.crane - 1);
export function setAshore(k, on) { S.ashore = S.ashore.filter(x => x != k); if (on) { S.ashore.push(k); while (S.ashore.length > lifts()) S.ashore.shift(); } }

/* ---- the plan for a ship: an ordered list of steps, each with a trade and a place ---- */
export const LOC = { shop: 1, pad: .8, ship: 2.67 };
/* with a fitting-out quay the hull is painted first, because the rest can be done afloat */
export function plan(ship) { const n = SHIPS[ship].need, has_ = k => n.includes(k), P = []; const ground = S.crane > 0 && ship > 1, A = ground ? S.ashore.filter(has_) : [];
  if (has_('draw')) P.push({ t: 'draw', at: 'shop' }); if (has_('cut')) P.push({ t: 'cut', at: 'shop' });
  if (ground) { P.push({ t: 'build', at: 'pad' }); if (A.length) P.push({ t: 'outfit', at: 'pad', set: ASHORE.filter(k => A.includes(k)) }); P.push({ t: 'lift', at: 'crane' }, { t: 'build', at: 'ship', join: 1 }); }
  else P.push({ t: 'build', at: 'ship' });
  for (const k of S.pl.quay && ship > 1 ? ['paint', ...ASHORE.filter(k => k != 'paint')] : ASHORE) if (has_(k) && !A.includes(k)) P.push({ t: k, at: 'ship' });
  if (has_('check')) P.push({ t: 'check', at: 'ship' }); if (has_('trial')) P.push({ t: 'trial', at: 'ship' });
  return P; }
/* four spaces on the ground, and two sections to a space once the container age brings heavier lifting gear */
export const pads = () => S.crane ? Math.min(4, S.crane + 2) * (S.age ? 2 : 1) : 0;
/* the ships any yard can build, one after another. After them in SHIPS are the ones that belong to a river: rivers.js says which one this is */
export const LADDER = SHIPS.findIndex(s => s.river);
export const able = k => SHIPS[k].river ? SHIPS[k].river == hooks.river() && top() >= AT.cargo && S.built[AT.cargo] > 0 : k <= top();
/* what those are worth and how long they take: a quarter more than the best of the others, for as much work */
{ let was = null, at = -1, best = AT.cargo; const lead = () => { if (!S || was == S && at == S.clk) return SHIPS[best]; was = S; at = S.clk; return SHIPS[best = Math.max(AT.cargo, top())]; }; for (const s of SHIPS) if (s.river) { for (const p of ['long', 'load', 'min', 'age']) Object.defineProperty(s, p, { get: () => lead()[p] }); Object.defineProperty(s, 'pay', { get: () => lead().pay * 1.25 }); Object.defineProperty(s, 'w', { get: () => lead().w * lead().bl / s.bl }); } }
export const top = () => { let t = 0; for (let i = 1; i < LADDER; i++) if (SHIPS[i].need.every(k => S.st[k].own) && known(SHIPS[i]) && (i < 2 || S.built[i - 1] >= (SHIPS[i].after || 1))) t = i; return t; };
/* a mark is a whole step up in size: tougher ships, better paid. Launching a liner opens the next one */
export const mkW = m => 1.42 ** m, mkP = m => 1.95 ** m, linersFor = m => 1 + Math.min(9, m);
/* what the yard asks of the goods system in goods.js. take can say how much of the job the goods have already done. Without it, there is always enough of everything */
export const hooks = { /* gear.js: a mistake that didn't happen, and what stopped it */ saved() {}, /* rivers.js: which river this is, how big its tides are, how many seconds until there's water to launch in when that isn't up to the tide, what things cost here, and how long a gale blows */ river: () => 'home', icy: () => 0, /* sea.js: where the wing ship calls next, and being remembered there. orders.js: a clerk takes the works office's order round to the workshop, if one's free */ nextPort: () => null, called() {}, portName: k => k, bill: () => false, /* wide.js: seconds until the fog's thin enough to launch in */ mist: () => 0, range: () => 1, brim: () => 9, water: () => null, price: () => 1, storm: () => 1, given: () => false, /* gangs.js: waiting by the stove, and what a labourer does when there's nothing to bring */ linger: () => false, round: () => false, others: () => [], beds: () => 0, /* works.js: something was bought, a designer on a workshop's gallery, more benches in a second bay and where they are, the rails a trolley waits on */ bought() {}, clerk: () => null, bay: () => 0, bench: () => null, dock: () => null, tow: () => 0, steam: () => 0, berthing: () => null, gauge() {}, gas: () => false, /* friends.js: is somebody out this evening and where, still in somebody's house, working late, setting off early to call for a friend. How fond two people are, from -100 to 100 */ evening: () => false, indoors: () => false, late: () => false, early: () => 0, calls: () => false, soon: () => 0, trippers: () => false, wakes: () => false, out: () => null, outing: () => null, fond: () => 0, carries: () => false, greens: () => false, ashore: () => false, next: () => null, visitor: () => null, foreign: () => false, creek: () => false, ways: () => null, carry: () => 0, mind: () => false, rung: () => .5, trod() {}, smooth: () => 1, vim: () => 1, crowd: () => 0, stay: () => false, depart: f => { f.t = 0; f.paid = 0; }, leg: () => false, fare: () => 1, doing: () => '', dish() {}, lesson: () => false, taught: () => false, needed: () => false, spare: () => false, task: () => false, head: () => 0, leave: () => false, has: () => true, take() {}, launch: () => true, launched() {}, short: () => null, wind: () => .67, supper: () => false, coat: () => false, reel: () => false, power: () => 1, docked() {}, made() {}, join: () => .22, trim: () => 0, trimming() {}, fits: () => 1, sold() {}, duty: () => false, born() {}, found() {}, watch: () => false, keeper: () => null, shape: () => false, towed: () => 0, /* before.js: how much less often a thing goes wrong when the tank has warned about it */ warned: () => 1, held: () => false, extra: () => 1, moved: () => ({}), refit: () => null, booked: () => false, refitted() {}, status: () => '', dries: () => 0, eyed: () => 1, leaning: () => false, order: () => null, paid() {}, home: () => null, errand: () => false, packed: () => 0, rested: () => false, wanted: () => [], night: a => a.id, regular: () => null, barged: () => false, afloat: () => 0, going: () => 1, depth: () => 1, passage: () => 100, rail: () => 99, halt: () => false, gate: () => false, commutes: () => false, tea: (a, k, dt, v, go) => go(a, room(k).at(-8 + (a.id * 7 % 6) * 3.3, 5.6), dt, v) };
/* what a ship is worth by the minute, whatever size she is. Things that happen by the clock are paid by this, because a big ship's price is for all the time she takes */
/* about how many minutes one takes: the last few you built, or what's usual if you haven't */
export const minutes = k => { const L = S.log.filter(r => r.ship == k && r.mk == S.mk).slice(-3); return L.length ? Math.max(1, Math.round(L.reduce((n, r) => n + r.secs, 0) / L.length / 60)) : SHIPS[k].min; };
export const going = (ship, mk) => quote(ship, mk) / (SHIPS[ship].long || 1);
export const quote = (ship, mk = S.mk, tr = 'plain') => Math.round(SHIPS[ship].pay * 1.12 * mkP(mk) * TRAITS[tr].pay * (has('lloyds') ? 1.2 : 1)  * 1.08 ** lv('name') * 1.3 ** perk('purse'));
export function offer() { const o = hooks.order(); if (o) return o; const t = top(), ship = S.want == null ? t : SHIPS[S.want].river ? able(S.want) ? S.want : t : Math.min(S.want, t), T = Object.keys(TRAITS).filter(k => t > 1 || k == 'plain' || k == 'hurry' || k == 'patient'); return { ship, mk: S.mk, tr: S.n ? pick(T) : 'plain' }; }
/* which of the nine hull colours a ship has. It goes with the name, so she keeps it from the slip to the sea */
export const hue = o => o?.name ? [...o.name].reduce((a, c) => a * 31 + c.charCodeAt(0) >>> 0, 7) % 9 : (o?.ship || 0) % 9;
/* the next name on the list that isn't on a ship already */
function christen() { const used = new Set([...S.fleet, ...hooks.others(), ...S.owed, S.dock, S.quay, S.two, S.job].map(f => f?.name)); let i = S.n * 7 + S.yard * 3; while (used.has(NAMES[i % NAMES.length]) && i < 1e6) i += 7; return NAMES[i % NAMES.length]; }
export function take(o) { const s = SHIPS[o.ship], t = TRAITS[o.tr], ch = plan(o.ship), q = S.pl.quay && o.ship > 1; S.n++;
  /* a sister of the ship before: every other drawing can be used again, mistakes already put right */ const e = S.last, sis = o.ship > 1 && ch[0].t == 'draw' && e?.ship == o.ship && e.mk == o.mk ? e.name : null;
  /* wet: the first step that can be done afloat. Building two at once takes longer for each, and owners know it */
  S.job = { ...o, id: S.n, name: christen(), ch, wet: q ? 1 + ch.findLastIndex(c => c.t == 'paint' || c.set || c.t == 'build') : 0, t0: S.clk, due: Math.max(1, s.due + t.due) + (q ? 2 : 0) + (S.pl.slip2 && o.ship > 1 ? 1 : 0), sis, back: 0, missed: 0, saved: 0, extra: 0, asks: o.tr == 'fickle' ? 2 : 0, ask: null, use: {}, lead: [], fixT: [], w: s.w * mkW(o.mk) * (o.tr == 'navy' ? 1.33 : 1), keep: S.keep,
    bl: Array.from({ length: s.bl }, (_, i) => ({ i, s: sis && i % 2 ? 1 : 0, p: 0, c: 0, hid: [], tr: sis && i % 2 ? [{ k: 'draw', w: 'sister', t0: S.clk, t1: S.clk, at: 'shop' }] : [] })) };
  S.last = { ship: o.ship, mk: o.mk, name: S.job.name }; EV.push(['start', S.job.name, sis]); }
export const highs = t => Math.floor(t / TIDE), tideNow = () => Math.cos(S.clk / TIDE * 2 * Math.PI), /* how high the water is, in metres. The quay is at 0 */ level = () => Math.min(hooks.brim(), -3.5 + tideNow() * 1.65 * hooks.range());
const window_ = () => Math.min(34, ((has('tugs') ? 20 : 11) + 4 * hooks.steam()) * (S.pl.radar ? 1.5 : 1) * hooks.depth(slip()?.ship ?? 0) + 3 * perk('tide'));
export const slack = () => { if (hooks.mist() > 0) return false; const o = hooks.water(); if (o != null) return !(o > 0); const f = S.clk % TIDE, w = window_(); return f < w || f > TIDE - w; };
/* seconds until a ship can go */ export const toHigh = () => { const o = hooks.water(), q = hooks.mist(); if (o != null) return Math.max(o, q); const f = (S.clk + q) % TIDE, w = window_(); return q + (f < w || f > TIDE - w ? 0 : TIDE - w - f); };
export const tidesLeft = j => j.due - (highs(S.clk + 12) - highs(j.t0 + 12));

/* ---- where things are: all of it comes from layout.js ---- */
const L = LAYOUT, turn = (x, z, r) => { const c = Math.cos(r), n = Math.sin(r); return { x, z, r, at: (u, v) => [x + u * c + v * n, z - u * n + v * c], of: (px, pz) => [(px - x) * c - (pz - z) * n, (px - x) * n + (pz - z) * c] }; };
export const ROOM = { w: 22, d: 12.3 }, ROOMS = Object.fromEntries(Object.entries(L.rooms).map(([k, [x, z, r]]) => [k, { ...turn(x, z, r), s: SPOT[k][0], k }]));
export const room = k => ROOMS[k];
/* where a place stands, workshop or not */
export const placeAt = k => ROOMS[k] || { ...turn(...L.sites[k]), s: 0 };
/* where people stand in a workshop: at the four benches, then behind them, clear of the big machine at 6.7, 3.4 and of the second row of drawing desks */
const FLOOR = [[-7.7, 1.8], [-2.7, 1.8], [2.3, 1.8], [7.3, 1.8], [-7.7, 5], [-2.7, 5], [2.3, 5], [8.4, 5.6], [-5.2, 3.4], [-.2, 3.4], [3.2, 3.4], [9.9, 3.2]];
export const seat = (k, n) => { const [u, v] = FLOOR[n %= 12]; return room(k).at(u, v + (k != 'draw' || n < 4 || n == 7 ? 0 : n < 7 ? .5 : -.35)); };
const tray = k => room(k).at(-room(k).s * 9, 2);
/* the second slip is a deck outside the first, over the river. A hull that stands complete is rolled out on to it, OUT metres in ROLL seconds, and the next keel goes down behind her. j.roll goes from 0 to 1, and stays with her until she's launched */
export const OUT = 38, ROLL = 14, rolled = j => j?.roll == null ? 0 : OUT * soft(j.roll), slip = () => S.two || S.job;
export const berth = (ship, j) => { const s = SHIPS[ship], front = (ship < 2 ? -7.4 : -14) - rolled(j); return { z: front - s.B / 2, front, y: .95 }; };
export const SPACE = i => ({ x: -86.5 - i * 17.5, z: -24 }), PAD = i => S?.age ? { x: SPACE(i >> 1).x + (i % 2 ? -4.2 : 4.2), z: -24 } : SPACE(i);
/* the dry dock has its own axes: u runs inland from the gate, v towards the yard */
export const DOCK = { ...turn(L.dock.x, L.dock.z, -L.dock.a), L: L.dock.L, W: L.dock.W, y: -8.05, deep: -9 };
export const secX = (ship, i) => { const s = SHIPS[ship]; return ((i + .5) / s.bl - .5) * s.L; };
/* a pier runs out into the river west of the creek. The ship being finished lies along it, bow to the river, and rises and falls with the tide. DRAFT is how deep each one sits, as in tools/ships.py */
export const DRAFT = [.25, .3, 1.7, 2.6, 3.6, 5.2, 5.6, 6.2, 5, 6, 5.4, 5, 3.8, 5, 4.4, 5.4, 6, 5.6, 4, 5]; export const PIER = { ...turn(...L.sites.quay), edge: 3.2, L: 132, SAIL: 16 };
export const moored = ship => { const s = SHIPS[ship]; return { x: PIER.x + PIER.edge + .8 + s.B / 2, z: PIER.z - 5 - s.L / 2, deck: level() - DRAFT[ship] + s.H }; };
/* two gangways, from the pier up over the rail: foot, then top */
export const gangway = (ship, n) => { const m = moored(ship), z = m.z + (n ? -1 : 1) * SHIPS[ship].L * .24; return [[PIER.x + PIER.edge - .9, z + 4, .05], [m.x - SHIPS[ship].B / 2 + .3, z - 4, m.deck + 1.1]]; };
/* sea trials. A ship finished at the pier takes the captain, the surveyor and the owner out into the river: flat out, once round, and back in stern first. If they've practised on a screen, she skips the circle */
export const SEA = [16, 32, 22]; const CIRCLE = 75, FAR_OUT = -292, soft = u => u * u * (3 - 2 * u), inn = u => Math.max(0, Math.min(1, u));
export const outFor = j => SEA[0] + (j.brief ? 0 : SEA[1]) + SEA[2], atSea = j => !!j && j.sea != null && !j.tried, calling = j => !!j && j.call != null && j.sea == null && !j.tried;
export const trip = j => { const m = moored(j.ship), t = S.clk - j.sea, [A, B, C] = SEA; if (t < A) { const u = inn(t / A); return { x: m.x, z: m.z + (FAR_OUT - m.z) * (j.brief ? soft(u) : u * u), r: Math.PI / 2, v: u }; } const b = j.brief ? 0 : B;
  if (t < A + b) { const u = (t - A) / b, f = 2 * Math.PI * (u * 1.6 - u * u * .6); return { x: m.x - CIRCLE + CIRCLE * Math.cos(f), z: FAR_OUT - CIRCLE * Math.sin(f), r: Math.PI / 2 + f, v: 1 - u * .7 }; } return { x: m.x, z: FAR_OUT + (m.z - FAR_OUT) * soft(inn((t - A - b) / C)), r: Math.PI / 2, v: 0, back: 1 }; };
/* the step where a section is as finished as it can be for now. At the pier, the trials come after everything else and are done all at once */
const tryout = j => j == S.quay && !j.tried ? j.ch.findIndex(c => c.t == 'trial') : -1;
export const last = j => { const i = tryout(j); return i < 0 ? j.ch.length : i; };
export const alongside = () => S.quay && S.quay.gone == null && S.clk - S.quay.slid > PIER.SAIL && !atSea(S.quay);
/* will she go to the pier? Not if there's a ship there already, or she's nearly finished here. What's done afloat waits until she's in the water, so the slip is free sooner */
export const bound = j => !!j.wet && (j == S.two || j == S.job && !S.two) && !!S.pl.quay && !S.quay && ended(j) < j.bl.length * .8, later = (j, i) => i >= j.wet && bound(j) || i >= last(j) && i < j.ch.length;
/* the ships being built: first the one that's nearly done */
export const jobs = () => { const L = [alongside() && !calling(S.quay) ? S.quay : null, S.two?.roll >= 1 ? S.two : null, S.job].filter(j => j && j.gone == null && (j.clr == null || j.roll >= 1)); /* unless you say the new one comes first */ return S.first ? L.reverse() : L; };
/* on the ground beside a section, whether she's on the slip or at the pier */
export const below = (j, i, dx = 0, out = 2.6) => { if (j != S.quay) return [secX(j.ship, i) + dx, berth(j.ship, j).front + out, 0]; const m = moored(j.ship); return [PIER.x + PIER.edge - out, m.z - secX(j.ship, i) + dx, 0]; };
/* half her width at deck level, x metres forward of the middle. BOW and STERN are how full each end is, as in tools/ships.py. People aboard stand just inside the rail, where you can see them */
const BOW = [1.6, 1.7, 2, 2.2, 3.4, 4.6, 3.6, 3.8, 4, 3.8, 3, 2.8, 2.6, 3.4, 4.6, 2.2, 5, 3, 6, 2.2], STERN = [2.2, 2.8, 3, 3, 6, 5, 4, 6, 7, 6, 6, 7, 6, 7, 6, 3.4, 6, 4.6, 7, 2.8];
export const half = (ship, x, v = 1) => { const s = SHIPS[ship], t = Math.max(.001, Math.min(.999, x / s.L + .5)), b = (1 - t) * BOW[ship], e = Math.min(1, t * STERN[ship]), fine = Math.min(1, b * 1.1, .35 + t * STERN[ship]); return s.B / 2 * (1 - (1 - e) ** 2.2) * (.62 + .38 * e) * (1 - Math.max(0, 1 - b) ** (1.6 + 1.1 * v)) * v ** (.22 + .75 * (1 - fine)); };
const rail = (ship, x) => Math.max(.2, half(ship, x) - .9);
/* the exact place to stand for a step: x, z and height */
export function site(j, b, at, t, a) { const s = SHIPS[j.ship], q = berth(j.ship, j), side = a.id % 2 ? .9 : -.9;
  if (at == 'ship' && j == S.quay) { const m = moored(j.ship); return t == 'build' || t == 'paint' ? below(j, b.i, side, .6) : [m.x - rail(j.ship, secX(j.ship, b.i) - side), m.z - secX(j.ship, b.i) + side, m.deck]; }
  if (at == 'shop') return [...seat(t, a.bot ? 9 : a.role == t ? a.n : [10, 8, 5, 6, 9, 4][a.id % 6]), 0];
  if (at == 'pad') { const p = PAD(b.pad ?? 0), up = t == 'paint' ? lift3(s, 1 + a.id % 2) : t == 'build' ? b.i % 2 ? lift3(s, 1) : 0 : s.H + .55; return [p.x + side, t == 'build' || t == 'paint' ? p.z + s.B / 2 + 1.2 : p.z + s.B * .15, up]; }
  if (j == S.dock) return [...DOCK.at(secX(j.ship, b.i) + side, s.B / 2 + 1.2), DOCK.deep];
  const x = secX(j.ship, b.i) + (s.L < 10 ? side * .4 : side); if (j.ship < 2) return [x, q.front + .9, 0];
  if (t == 'build') return [x, q.front + 1.2, b.i % 2 ? lift3(s, 1) : 0]; if (t == 'paint') return [x, q.front + 1.2, lift3(s, 1 + a.id % 2)]; return [x, q.z + rail(j.ship, x), s.H + 1]; }
/* streets: nodes joined by edges, with each workshop door on the nearest corner. People step out to the street, follow it, and step in */
const N = {}, E = [], QUAY = -4.7, DV = L.dock.W / 2 + 2.5; for (const k in L.nodes) N[k] = L.nodes[k];
/* round either end of the first slip to the second */
/* s0 to s3, d0 to d2, c1 and in_ are made here, so layout.js can't use those names */
{ Object.assign(N, { s0: [-63.8, -4.7], s1: [-63.8, -46], s2: [66.5, -46], s3: [66.5, -4.7] }); E.push(['q1', 's0', 'quay'], ['s0', 'q2', 'quay'], ['q3', 's3', 'quay'], ['s3', 'q4', 'quay'], ['s0', 's1', 'side'], ['s3', 's2', 'side'], ['s1', 's2', 'deck']); }
/* the way along the dock stops short of the wiring shop, which stands across the far end of it, and the road joins it at the nearest place */
{ const [p, q] = L.dockway, end = [58, 56, 54, 52, 50, 48, 46, 44, 42, 40, 38, 36, 34, 32, 30].find(u => { const [x, z] = DOCK.at(u, DV), [a, b] = ROOMS.wire.of(x, z); return Math.abs(a) > 12.2 || Math.abs(b) > 7.2; }), mid = Math.min(end, DOCK.of(...N[q])[0]); N.d0 = DOCK.at(-58, DV); N.d1 = DOCK.at(end, DV); N.d2 = DOCK.at(mid, DV); E.push(['d0', 'd2', 'dock'], ['d2', 'd1', 'dock'], [p, 'd0'], ['d2', q]); for (const e of L.edges) { const [a, b] = e.split(' '); E.push([a, b, a[0] == 'q' && b[0] == 'q' ? 'quay' : '']); } for (const k in ROOMS) { const r = ROOMS[k]; N['in_' + k] = r.at(-r.s * 12.6, 0); /* round the corner of the inspection shop, not through it */ if (k == 'check') { N.c1 = r.at(-r.s * 13.4, -7.6); E.push(['in_check', 'c1', 'door'], ['c1', L.doors[k], 'door']); } else E.push(['in_' + k, L.doors[k], 'door']); } }
/* short cuts people find for themselves: between the paint shop and the cutting shed to the quay, and over the grass to the canteen's other door. Until one's paved it's mud, so it's slow, and nothing with wheels can use it */
const MUD = { lane: { m: 'mud', k: 'lane' }, path: { m: 'mud', k: 'path' } }; { const r = ROOMS.canteen; Object.assign(N, { k1: [36, 13.5], qm: [36, -4.7], g1: [16.5, 31], in2: r.at(r.s * 12.6, 0) }); E.push(['q2', 'qm', 'quay'], ['qm', 'q3', 'quay'], ['m', 'k1', 'lane'], ['k1', 'qm', 'lane'], ['n', 'g1', 'path'], ['g1', 'in2', 'path']); }
export const CUTS = { lane: ['m', 'k1', 'qm'].map(k => N[k]), path: ['n', 'g1', 'in2'].map(k => N[k]) };
const NK = Object.keys(N), len = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), paved = k => !!S?.pl[k];
/* the shortest way between any two corners, once for feet and once for wheels. Worked out again when a short cut is paved */
let NETS = [], laid = -1; function net(wheels) { const D = {}, V = {}, B = {}; for (const a of NK) { D[a] = {}; V[a] = {}; for (const b of NK) D[a][b] = a == b ? 0 : 1e9; } for (const [a, b, k] of E) { const raw = MUD[k] && !paved(k); if (raw) B[a + b] = B[b + a] = MUD[k]; if (raw && wheels) continue; D[a][b] = D[b][a] = len(N[a], N[b]) * (raw ? 1 / SLOW : 1); V[a][b] = b; V[b][a] = a; }
  for (const k of NK) for (const a of NK) { const ak = D[a][k]; if (ak < 1e8) for (const b of NK) if (ak + D[k][b] < D[a][b] - 1e-6) { D[a][b] = ak + D[k][b]; V[a][b] = V[a][k]; } } return { D, V, B }; }
export const SLOW = .6, streets = () => laid; const survey = () => { const k = (paved('lane') ? 1 : 0) + (paved('path') ? 2 : 0); if (k == laid) return; laid = k; NETS = [net(0), net(1)]; };
const onto = (p, e) => { const a = N[e[0]], b = N[e[1]], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz))); return [a[0] + dx * t, a[1] + dz * t]; };
/* the same roads as plain numbers, because everyone who sets off looks through all of them */
const LINE = E.map(e => { const a = N[e[0]], b = N[e[1]], dx = b[0] - a[0], dz = b[1] - a[1]; return { e, k: e[2], x: a[0], z: a[1], dx, dz, n: dx * dx + dz * dz }; });
/* the edges someone could be nearest to, by where they're standing. This is worked out thousands of times a minute */
const NEAREST = { any: LINE.filter(o => !['door', 'deck', 'side', 'lane', 'path'].includes(o.k)), ...Object.fromEntries(['dock', 'deck', 'quay'].map(k => [k, LINE.filter(o => o.k == k)])) };
/* the open side of a workshop has a post two metres either side of the middle, and a wall or a big door past that. Nobody walks into one */
const posts = v => Math.abs(v) > 1.2 ? Math.sign(v) * (Math.abs(v) < 2 ? 1.2 : 2.8) : v;
const inside = (r, p, m = 0) => { const [u, v] = r.of(p[0], p[1]); return Math.abs(u) < 11.4 + m && Math.abs(v) < 6.4 + m; };
/* how someone at p gets on to the network: the points to pass, then the edge they join and where */
function join(p) { for (const k in ROOMS) { const r = ROOMS[k]; if (Math.abs(p[0] - r.x) > 13.2 || Math.abs(p[1] - r.z) > 13.2 || !inside(r, p)) continue; const [, v] = r.of(p[0], p[1]); return { id: k, pre: [r.at(-r.s * 12.6, posts(v))], e: E.find(e => e[0] == 'in_' + k), q: N['in_' + k] }; }
  if (p[1] < PIER.z && p[0] < PIER.x + 40) { const e = E.find(e => e[0] == 'q0' && e[1] == 'q1'); const up = S.quay && p[0] > PIER.x + PIER.edge + .5, m = up && moored(S.quay.ship); return { id: up ? 'deck' : 'pier', pre: up ? gangway(S.quay.ship, p[1] < m.z ? 1 : 0).reverse() : [[PIER.x + 1.5, p[1]]], e, q: onto([PIER.x + 1, 0], e) }; }
  const [du, dv] = DOCK.of(p[0], p[1]); let kind = null; if (Math.abs(du) < DOCK.L / 2 + 3 && Math.abs(dv) < DV + 1) kind = 'dock'; else if (S?.pl.slip2 && p[1] < -42 && Math.abs(p[0]) < 72) kind = 'deck'; else if (p[1] < -4.4 && p[0] < 84) kind = 'quay';
  let best = null, bd = 1e18; for (const o of NEAREST[kind || 'any']) { const u = p[0] - o.x, w = p[1] - o.z; let t = (u * o.dx + w * o.dz) / o.n; t = t < 0 ? 0 : t > 1 ? 1 : t; const a = u - o.dx * t, b = w - o.dz * t, d = a * a + b * b; if (d < bd) { bd = d; best = o; } } return { id: kind, pre: [], e: best.e, q: onto(p, best.e) }; }
/* ladders. There's one up the staging at every section on the slip, and it's the only way up or down. RUNGS says how far out its foot stands and how far it leans */
export const RUNGS = { foot: 3.35, lean: 1.2 }; const lift3 = (s, n) => (s.H + .9) * n / 3;
export const climb = p => p[2] > .5 ? S.two?.roll >= 1 && up_(S.two, p) || up_(S.job, p) || null : null;
/* a ladder goes up with each bay of staging. When the staging comes down most of them go too, but one in six stays until she's launched, for the people who still have work on deck */
export const laddered = (j, b) => b.up == null || b.up > .3 || b.i % 6 == 2 && b.s > j.ch.findIndex(c => c.t == (j.ch.some(c => c.t == 'lift') ? 'lift' : 'build'));
const up_ = (j, p) => { if (!j || j.ship < 2 || j.gone != null) return null; const s = SHIPS[j.ship], yard = p[0] < -74 && j == S.job, F = yard ? PAD(0).z + s.B / 2 : berth(j.ship, j).front; if (p[1] > F + RUNGS.foot + .5 || p[1] < F - s.B - 1 || !yard && Math.abs(p[0]) > s.L / 2 + 2) return null;
  /* at the pads it's the one they're nearest. Those count down from -10, so they're never next to a section on the slip */ let i, x; if (yard) { let n = 0; for (let k = 1; k < 12; k++) if (Math.abs(PAD(k).x - p[0]) < Math.abs(PAD(n).x - p[0])) n = k; if (Math.abs(PAD(n).x - p[0]) > s.L / s.bl) return null; i = -10 - n * 2; x = PAD(n).x; } else { i = Math.max(0, Math.min(s.bl - 1, Math.floor((p[0] / s.L + .5) * s.bl))); x = secX(j.ship, i); }
  /* on deck, it's the nearest one that's there, and then along the deck */ let k = i; if (!yard && p[1] < F - .2 && !laddered(j, j.bl[i])) for (let d = 1; d < s.bl; d++) { const b = [j.bl[i - d], j.bl[i + d]].find(b => b && laddered(j, b)); if (b) { k = b.i; x = secX(j.ship, k); break; } }
  const z = F + RUNGS.foot + .3, two = j == S.two ? 100 : 0; return { i: i + two, k: k + two, foot: [x, z, 0], top: [x, z - RUNGS.lean * p[2] / (s.H + .9), p[2]], on: k == i ? [] : [[x, F - 1.3, p[2]]] }; };
/* the canteen has a door on each side, so take whichever's nearer */
const doors_ = J => J.id != 'canteen' ? [J] : [J, { id: 'canteen', pre: J.pre.map(p => { const r = ROOMS.canteen, [, v] = r.of(...p); return r.at(r.s * 12.6, posts(v)); }), e: E.find(e => e[1] == 'in2'), q: N.in2 }];
export function route(p, q, l, wheels = 0) { const U = climb(p), W = climb(q); if (U && W && (Math.abs(U.i - W.i) < 2 || U.k == W.k && U.on[0] && W.on[0])) return [q]; if (U || W) return [...U ? [...U.on, U.top, U.foot] : [], ...route(U ? U.foot : [p[0], p[1]], W ? W.foot : q, l, wheels), ...W ? [W.top, ...W.on, q] : []];
  survey(); const { D, V, B: raw } = NETS[wheels]; let A = join(p), B = join(q); const o = [], end = q.length > 2 ? q : [...q, 0], add = ([x, z, h = 0], w = 0, mud) => o.push(mud ? [x + l * .3, z + l * .2, h, mud] : [x + l * .55 * w, z + l * .45 * w, h]);
  if (A.id && A.id == B.id && ROOMS[A.id]) return [end]; if (['pier', 'deck'].includes(A.id) && ['pier', 'deck'].includes(B.id)) { if (len(p, q) > 3 && (A.id == 'pier' || B.id == 'pier')) { for (const c of A.pre) add(c); for (const c of B.pre.reverse()) add(c); } o.push(end); return o; }
  let bd = 1e9, bi, bj; if (A.e != B.e) { let bA, bB; for (const a of doors_(A)) for (const b of doors_(B)) for (const i of a.q == N.in2 ? [1] : [0, 1]) for (const j of b.q == N.in2 ? [1] : [0, 1]) { const d = len(a.q, N[a.e[i]]) + D[a.e[i]][b.e[j]] + len(N[b.e[j]], b.q) + (a.pre[0] ? len(p, a.pre[0]) : 0) + (b.pre[0] ? len(q, b.pre[0]) : 0); if (d < bd) { bd = d; bi = a.e[i]; bj = b.e[j]; bA = a; bB = b; } } A = bA; B = bB; }
  for (const c of A.pre) add(c); if (A.e == B.e) { if (len(A.q, B.q) > 2 || A.id == 'dock') { add(A.q); add(B.q); } }
  else { if (A.e[2] != 'door' && A.q != N.in2) add(A.q); let k = bi; add(N[k], 1); while (k != bj) { const w = V[k][bj]; add(N[w], 1, raw[k + w]); k = w; } if (B.e[2] != 'door' && B.q != N.in2) add(B.q); }
  for (const c of B.pre.reverse()) add(c); o.push(end); return o; }
/* walking, or whatever's quicker. A fourth number on a point of the path is how they get there: mud underfoot, or a ride, which ride.js looks after. RUN is as fast as anyone goes on foot */
export const RUN = 9.5; export function go(a, to, dt, v) { if (!a.to || Math.hypot(a.to[0] - to[0], a.to[1] - to[1]) > (a.ride?.on ? 14 : 1.6) || !a.ride?.on && Math.abs((a.to[2] || 0) - (to[2] || 0)) > .8) { a.to = to; a.path = hooks.ways(a, to, v) || route([a.x, a.z, a.h], to, a.lane); }
  if (a.path.length && hooks.mind(a, a.path[0])) return false; v = Math.min(v, RUN); let d = dt * v; while (d > 0 && a.path.length) { const [x, z, h, g] = a.path[0]; if (g && g.m != 'mud') { d = hooks.carry(a, g, d / v) * v; continue; } const m = Math.hypot(x - a.x, z - a.z, (h - a.h) * hooks.rung()) / (g ? SLOW : 1); if (m <= d) { a.x = x; a.z = z; a.h = h; d -= m; a.path.shift(); if (g) hooks.trod(g.k); } else { const f = d / m; a.x += (x - a.x) * f; a.z += (z - a.z) * f; a.h += (h - a.h) * f; d = 0; } }
  if (!a.path.length) { a.to = null; return true; } return false; }

/* ---- people ---- */
let id = 0, opening = true;
export const TR = { x: -1270, s: 'away', t: 12, load: 0, eng: 0, w: 0 };
const say = (a, t, s) => { a.say = t; a.st = s; };
export const you = () => AG.find(a => a.role == 'you');
const OLD = 31; export const veteran = a => a.n >= OLD && !!TRADES[a.role];
let staff = ''; function crew() { let sig = S.men + '.' + (S.cards.appr || 0) + '.' + (S.pl.bots || 0) + '.' + perk('hands'); for (const k of ORDER) sig += '.' + (S.st[k].own ? S.st[k].w : -1); if (sig == staff && !opening && AG.length) return; staff = sig; const W = [['you', 0]]; for (let n = 0; n < S.men; n++) W.push(['man', n]);
  for (const k of ORDER) if (S.st[k].own) for (let n = 0; n < S.st[k].w + (has('appr') ? 1 : 0); n++) W.push([k, n, n >= S.st[k].w]);
  /* old hands who came with you from your last yard, over and above the people you hire */ for (const k of ORDER) if (S.st[k].own) for (let i = 0; i < Math.min(4, perk('hands')); i++) W.push([k, OLD + i * 2, false]);
  if (S.pl.bots) for (const k of ORDER) if (S.st[k].own) W.push([k, 20, false, 1]);
  for (const [k, n, half, bot] of W) { let a = AG.find(a => a.role == k && a.n == n); if (!a) { const p = TRADES[k] ? [ -60, -4.7] : [2, 4]; a = { id: ++id, role: k, n, x: p[0], z: p[1], h: 0, q: [], hold: 0, lane: (id * 7 % 5) - 2, look: id * 5 % 4, say: null, st: 0 }; AG.push(a); a.bot = bot; hooks.born(a, opening); } a.half = half; a.bot = bot; }
  opening = false; }
/* problems that belong to a later age don't turn up on older ships */
export const applies = (l, ship) => (LINKS[l].age || 0) <= (SHIPS[ship].age || 0);
/* everything the yard does to get fewer mistakes. A problem that came with a new age escapes most of it at first: how much counts grows with each stage of its procedure, up to all of it */
export const habit = l => LINKS[l].age ? Math.min(1, stage(l) / 4) : 1;
const care = l => { const k = LINKS[l]; return (S.pl.twin ? .67 : 1) * (has('yellow') ? .8 : 1) * (has('predict') ? .75 : 1) * (k.b == 'draw' && has('cad') ? .7 : 1) * (k.b == 'draw' && has('copies') ? .5 : 1) * (has('templ') ? .67 : 1) * (has('wip') ? .67 : 1) * (has('noblame') ? .8 : 1) * (S.pl.stores && k.b != 'draw' && k.b != 'cut' ? .85 : 1) * (S.crane && S.job && S.job.ship > 1 ? .9 : 1) * .94 ** lv('knack'); };
export const fault = l => Math.min(.9, LINKS[l].p * (has('rates') ? 1.4 : 1) * care(l) ** habit(l) * .8 ** stage(l) * hooks.fits(l) * hooks.warned(l) * (1 + .1 * (S.job ? S.job.mk : 0)));
const log = (b, e) => { b.tr.push(e); if (b.tr.length > 40) b.tr.shift(); }, shut = b => { const e = b.tr[b.tr.length - 1]; if (e && e.t1 == null) e.t1 = S.clk; };
const close = a => { if (a.ev) a.ev.t1 = S.clk; a.ev = null; };
const drop = a => { a.push = 0; if (a.fx) a.fx.c = 0; else if (a.part) a.part.c = 0; else if (a.b) a.b.c = 0; close(a); a.b = a.j = a.fx = a.stp = a.part = a.carry = null; a.tool = false; a.q = []; };
export const open = j => { const w = bound(j) ? j.wet : 99; return j.bl.filter(b => b.s < j.ch.length && b.s < w && (b.s > 0 || b.p > 0 || b.c)).length; };
/* ladders and tight spaces: only so many can work aboard at once. */
export const aboard = ship => ship < 2 ? 9 : Math.max(2, Math.round(SHIPS[ship].bl / 4) + 1) + (loads(ship) >> 1);
/* what someone needs in their hands for a step, and where it comes from: its own material, then something from the stores. On the ground, material is laid out ready */
function list(j, b, st, t, at, fx) { const L = [], i = { cut: 'plan', build: 'plate', fit: 'pipe', wire: 'reel', paint: 'tin', check: 'clip', trial: 'clip' }[t], src = t == 'cut' ? 'draw' : t == 'build' && !st?.join && !fx ? (b.rail ? 'rail' : S.st.cut.own && j.ship > 1 ? 'cut' : S.st.draw.own ? 'draw' : 'build') : t;
  if (t == 'cut' && !fx && shaped(j, b)) L.push({ k: t, i: 'mould', src: 'loft' }); else if (i && at != 'crane' && !(at == 'pad' && t != 'build')) L.push({ k: t, i, src }); if (EXTRA[t] && !fx && !st?.join && at != 'shop' && j != S.dock && SHIPS[j.ship].need.includes('cut')) L.push({ k: t + '+', i: (t == 'fit' && SHIPS[j.ship].beds && CABIN[b.i % 3] || EXTRA[t]).i, src: 'stores' }); /* parts printed beside the job need no fetching */ return has('print') && t != 'cut' ? [] : L; }
/* the place to stand to get it. Before there are stores, it's a heap by the creek */
const stop = ({ src }, a) => src == 'loft' ? placeAt('loft').at(-4.6 + a.id % 5 * 1.7, -1.5) : src == 'stores' ? S.pl.stores ? placeAt('stores').at(-3.6 + a.id % 5 * 1.8, a.id % 2 ? 3.6 : -3.6) : placeAt('heap').at(-2 + a.id % 4 * 1.4, a.id % 2 ? 3 : -2) : src == 'rail' ? [-14 - a.id % 3 * 7.9, -3.6] : src == 'draw' || src == 'cut' ? tray(src) : /* between the benches, so as not to stand on whoever's working there */ room(src).at(-5.2 + a.id % 3 * 4.6, 2.6);
export const gap = j => { const u = new Set(j.bl.map(b => b.pad)); let i = 0; while (u.has(i)) i++; return i; };
/* spare hands. With nothing to build, and someone else of the same trade standing by, people fetch what the next jobs will need */
/* everything the next few jobs on a ship will need that nobody has brought yet, and where to leave it */
function* missing(j, id) { for (const b of [...j.bl].sort((p, q) => q.s - p.s || p.i - q.i)) { if (b.told || b.fix) continue; for (let s = b.s; s < Math.min(j.ch.length, b.s + 3); s++) { const st = j.ch[s]; if (st.at == 'crane' || later(j, s) || st.at != 'ship' && b.s == 0 && !b.c && !b.p && open(j) > 4) break; for (const t of st.set ? Object.keys(s == b.s ? b.todo || {} : Object.fromEntries(st.set.map(k => [k, 1]))) : [st.t]) { if (s == b.s && (b.c || b.todo?.[t]?.c)) continue;
      const W = list(j, b, st, t, st.at).filter(w => !b.kit?.[w.k]); if (W.length) yield { b, t, W, at: st.at == 'shop' ? tray(t) : st.at == 'pad' ? [PAD(b.pad ?? gap(j)).x + id % 4 - 1.5, PAD(0).z + SHIPS[j.ship].B / 2 + 2.4] : below(j, b.i, id % 5 * .6 - 1.2) }; } } } }
/* a carrier tricycle takes three things, if they come from the same place and go to the same ship */
/* labourers have a handcart, and bring things for anyone */
function fetch(a) { if (a.role == 'you' || a.wait > S.clk) return false; a.wait = S.clk + .6; if (a.role != 'man' && !AG.some(o => o != a && o.role == a.role && !o.free && !o.in && !o.b && !o.q.length)) return false; const J = jobs(), most = a.role == 'man' || S.pl.trike && !a.bot ? 3 : 1;
  for (const j of J) { let src = null, n = 0; for (const { b, t, W, at: [x, z] } of missing(j, a.id)) { const w = src ? W.find(w => w.src == src) : W.find(w => w.src != t) || W[0]; if (!w) continue; (b.kit ??= {})[w.k] = -a.id; if (!src) { src = w.src; a.q = [{ t: 'go', to: stop(w, a) }, { t: 'take', item: w.i, src }]; } a.q.push({ t: 'go', to: [x, z, 0] }, { t: 'put', b, k: w.k }); if (++n >= most) break; }
    if (n) { a.push = most > 1 ? n : 0; a.run = true; a.by = null; return true; } } return J.some(j => enquire(a, j)); }
/* small things left where they're wanted, near a spot: up to n of them. The trolleys do this */
export function leave(p, r, n) { let k = 0; for (const j of jobs()) for (const { b, W, at } of missing(j, 1)) { if (k >= n) return k; if (Math.hypot(at[0] - p[0], at[1] - p[1]) > r) continue; for (const w of W) if (k < n && !['plan', 'plate', 'mould'].includes(w.i)) { (b.kit ??= {})[w.k] = 1; k++; } } return k; }
/* nothing to carry, so they ask the person who'd find the mistake, before anyone makes it. That halves the chance of it in that section */
function enquire(a, j) { if (has('rates')) return false; for (const b of j.bl) { if (b.told || b.fix) continue; for (let s = b.s; s < Math.min(j.ch.length, b.s + 3); s++) { const st = j.ch[s]; if (st.join || !(st.t == a.role && !(s == b.s && b.c) || st.set?.includes(a.role) && (s > b.s || b.todo?.[a.role] && !b.todo[a.role].c))) continue;
      for (const l in LINKS) { const k = LINKS[l]; if (k.b != a.role || b.asked?.[l] || !applies(l, j.ship) || !j.ch.slice(s).some(q => q.t == k.a || q.set?.includes(k.a))) continue; const o = AG.filter(o => o.role == k.a && !o.free && !o.in && !o.out && o.q[0]?.t != 'tell' && !o.asks && /* people who've fallen out don't ask each other, and a friend is worth the walk */ hooks.fond(a, o) > -15).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - hooks.fond(a, p) * .3 - Math.hypot(q.x - a.x, q.z - a.z) + hooks.fond(a, q) * .3)[0]; if (!o) continue;
        (b.asked ??= {})[l] = -a.id; o.asks = a.id; a.q = [{ t: 'ask', who: o.id, l, b }]; a.run = true; a.by = null; return true; } } } return false; }
/* waiting beside the next job, so there's nobody to send for when it's ready. On the quay below, if the section isn't up yet */
/* an apprentice goes where someone of their trade is working, and passes them things. Both get on with it a good deal quicker */
/* each pair of hands makes a job half as quick again. Counted afresh every step */
/* how many more than whoever's in charge a job on a ship really wants. None on the first boats. On a liner it's one, but four to rivet a seam. A full gang from the container age */
export const squad = (k, t) => { const l = loads(k); return l < 2 ? 0 : l < 4 && t != 'build' ? Math.min(1, TRADES[t].gang) : TRADES[t].gang; };
/* what the people helping are worth. On a small boat each pair of hands makes it half as quick again. A big ship's section wants a full gang: that's full pace, and somebody on their own gets on with it at a fraction of that */
export function hands(a, t) { const n = a.aid > S.clk - .5 ? a.aids : 0, k = a.b && a.j && a.j != S.dock && !a.robot && !a.bot && a.role != 'you' ? squad(a.j.ship, t) : 0; return k ? (1 + n) / (1 + k) * 2 : 1 + .5 * n; }
function lend(o, n = 1) { if (o.aid != S.clk) { o.aids = o.aid > S.clk - .5 && o.an || 1; o.an = 0; o.aid = S.clk; } o.an += n; }
/* a section of a big ship is a job for a gang. Anyone with nothing of their own to start goes and joins in, up to this many beside whoever is in charge of it */
export const gang = (k, t) => loads(k) < 2 ? 0 : squad(k, t) + 1;
const helped = o => AG.filter(q => q.mate == o.id && !q.half).length, leads = o => o.b && !o.free && !o.robot && !o.bot && loads(o.j.ship) > 1 && o.j != S.dock && o.q.at(-1)?.t == 'work';
/* finds a gang to join: their own trade's first, and the one that's shortest of hands. Anyone can hold the other end, but only of something on the ship or beside it, and it's worth less */
function team(a) { if (a.look3 > S.clk) return false; a.look3 = S.clk + .4; const o = AG.filter(o => o != a && leads(o) && (o.t == a.role || o.at != 'shop')).map(o => [o, helped(o)]).filter(([o, n]) => n < squad(o.j.ship, o.t) + (o.t == a.role ? 1 : 0)).sort(([p, m], [q, n]) => (q.t == a.role) - (p.t == a.role) || m - n || Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0]?.[0]; if (!o) return false; a.mate = o.id; a.lost = null; a.nth = [0, 1, 2, 3].find(i => !AG.some(q => q != a && q.mate == o.id && q.nth == i)) ?? 0; return true; }
/* with a gang. It stays together from one job to the next */
function muck(a, dt, v) { const o = a.mate && AG.find(o => o.id == a.mate); if (!o) { a.mate = 0; return false; } if (!o.b && !o.off && !o.free && !o.q.length && (a.lost ??= S.clk) > S.clk - 1.5) { a.use = 'wait'; return true; } a.lost = null; if (!leads(o) || o.t != a.role && o.at == 'shop' || /* the next job may want fewer */ a.nth > squad(o.j.ship, o.t)) { a.mate = 0; return false; }
  a.carry = null; a.by = null; const s = [...site(o.j, o.b, o.at, o.t, o)]; s[0] += [-1.3, 2.9, 1.5, -2.7][a.nth ??= 0]; if (go(a, s, dt, v)) { a.t = o.t; if (o.work && Math.hypot(a.x - o.x, a.z - o.z) < 4) { lend(o, a.role == o.t ? 1 : .7); a.work = true; a.use = 'work'; a.face = o.face; } else a.use = 'wait'; } else a.use = 'walk'; return true;
}
function mate(a, dt, v) { let o = AG.find(o => o.id == a.mate); if (!o || !o.b || o.free || o.q[0]?.t == 'tell') { a.mate = 0; if (a.look3 > S.clk) return false; a.look3 = S.clk + .4; o = AG.filter(o => o.role == a.role && !o.half && !o.bot && o.b && !o.free && o.q.at(-1)?.t == 'work' && !AG.some(q => q.mate == o.id)).sort((p, q) => /* the same person every time, if they're about */ (q.n == a.n % S.st[a.role].w) - (p.n == a.n % S.st[a.role].w) || Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0]; if (!o) return false; a.mate = o.id; }
  a.run = true; const s = [...site(o.j, o.b, o.at, o.t, o)]; s[0] += (a.id % 2 ? 1 : -1) * (o.at == 'shop' ? .8 : 1.1); if (go(a, s, dt, v) || Math.hypot(a.x - o.x, a.z - o.z) < 3) { a.use = 'fetch'; if (o.work && Math.hypot(a.x - o.x, a.z - o.z) < 4) { lend(o); if (!a.say && R() < dt * .06) say(a, pick(['Which one’s that?', 'Here you go', 'Can I try?', 'Left hand or right?']), 1.8); } } return true; }
function standby(a, dt, v) { if (a.role == 'you' || a.bot || a.half) return false; return jobs().some(j => stand(a, j, dt, v)); }
function stand(a, j, dt, v) { const t = a.role, ahead = b => { if (b.s >= j.ch.length || b.told) return null; for (let s = b.s; s < Math.min(j.ch.length, b.s + 3); s++) if ((j.ch[s].t == t || (s == b.s ? b.todo?.[t] : j.ch[s].set?.includes(t))) && j.ch[s].at != 'shop' && (j.ch[s].at != 'pad' || b.pad != null)) return j.ch[s]; return null; };
  if (a.by && !j.bl.includes(a.by)) return false; if (a.by && (a.by.by?.[t] != a.id || !ahead(a.by))) a.by = null;
  if (!a.by && !(a.look2 > S.clk)) { a.look2 = S.clk + 1; const b = [...j.bl].sort((p, q) => q.s - p.s || p.i - q.i).find(b => (b.s || b.p || b.c) && ahead(b) && !AG.some(o => o.by == b && o.role == t && b.by?.[t] == o.id)); if (b) { a.by = b; (b.by ??= {})[t] = a.id; } }
  if (!a.by) return false; const st = ahead(a.by), up = st.at == 'ship' && where(j, a.by) == 'ship'; a.carry = null; const k = ORDER.indexOf(t); go(a, up ? site(j, a.by, 'ship', t, a) : st.at == 'pad' ? [PAD(a.by.pad).x - 3 + k, PAD(a.by.pad).z + SHIPS[j.ship].B / 2 + 2.6, 0] : below(j, a.by.i, -1.6 + k * .5, j == S.quay ? 1.8 : 3.2), dt, v * .8); return true; }
/* asking whoever is there. They answer if they've a moment */
const ask = (a, src) => { const L = ASKING[src]; if (!L || R() > .75) return; if (src == 'stores' && !S.pl.stores) return; say(a, pick(L[0]), 1.7); const o = src == 'stores' || src == 'loft' ? hooks.keeper(src) : AG.find(o => o != a && o.role == src && !o.free && !o.off && Math.hypot(o.x - a.x, o.z - a.z) < 16 && !o.say); if (o) { o.say = pick(L[1]); o.st = 2.6; } };
/* choose the next thing to do */
/* she has to be in and the dock pumped dry before anyone can start */
export const DRY = 8; const dry = () => S.dock && S.dock.gone == null && S.clk - (S.dock.t0 ?? 0) > DRY;
/* the ship on the slip comes first, but one of your own can't be left in the dry dock for ever */
function find(a) { const d = dry() && S.dock, long = d && d.refit && S.clk - d.t0 > 100, J = [long && d, ...jobs(), !long && d].filter(Boolean), free = (j, t, spare = 0) => {
    const f = j.bl.find(b => b.fix && b.fix.t == t && !b.fix.c && !b.told); if (f) return { j, b: f, fx: f.fix };
    const m = j.bl.find(b => !b.fix && !b.told && b.todo?.[t] && !b.todo[t].c && (b.todo[t].mat || b.todo[t].p > 0 || hooks.has(t, j.ship))); if (m) return { j, b: m, st: { t, at: 'pad', part: 1 }, part: m.todo[t] };
    const B = j.bl.filter(b => !b.c && !b.fix && !b.told && !(b.dry > S.clk) && b.s < j.ch.length && j.ch[b.s].t == t && !later(j, b.s) && (b.mat || b.p > 0 || j == S.dock || j.ch[b.s].join || hooks.has(t, j.ship)) && !(b.by?.[t] && b.by[t] != a.id && AG.some(o => o.id == b.by[t] && o.by == b))); if (!B.length) return null;
    const b = B.sort((p, q) => (q == a.by) - (p == a.by) || (q.made?.[t] == 1) - (p.made?.[t] == 1) || q.s - p.s || p.i - q.i).find(b => { const st = j.ch[b.s]; if (st.at == 'pad' && b.pad == null) return gap(j) < pads(); if (st.at == 'ship' && !st.join && j != S.dock && AG.filter(o => o != a && o.j == j && o.at == 'ship' && o.b && !o.fx && !o.stp?.join).length >= aboard(j.ship) - spare) return false; if (b.s == 0 && !b.p && has('wip') && j != S.dock) return open(j) < pads() + aboard(j.ship) + 2; return true; });
    return b ? { j, b, st: j.ch[b.s] } : null; };
  /* how many sections a trade could start on now, beyond what its own people are free to take */
  const over = k => { let n = 0; for (const j of J) if (j != S.dock) n += j.bl.filter(b => !b.c && !b.fix && !b.told && !(b.dry > S.clk) && (b.todo?.[k] ? !b.todo[k].c : j.ch[b.s]?.t == k && !later(j, b.s))).length; return n < 2 ? 0 : n - AG.filter(o => o.role == k && !o.free && !o.off && !o.in && !o.b && !o.q.length).length; };
  let r = null, t = null; const T = a.role == 'you' ? ORDER : [a.role];
  if (a.role == 'man' || a.half) return false;
  const L = a.role == 'you' ? T.filter(k => S.st[k].own).sort((p, q) => S.st[p].w - S.st[q].w || ORDER.indexOf(q) - ORDER.indexOf(p)) : T;
  for (const j of J) { for (const k of L) if ((r = free(j, k))) { t = k; break; } if (r) break; }
  /* nobody leaves their own trade short to help another */ if (!r && a.role != 'you' && has('cross') && !a.by && !hooks.needed(a)) for (const j of J) { for (const k of ['cut', 'build', 'fit', 'wire', 'paint'].filter(k => S.st[k].own && k != a.role).map(k => [k, over(k)]).filter(q => q[1] > 1).sort((p, q) => q[1] - p[1]).map(q => q[0])) { r = free(j, k, 2); if (r) { t = k; break; } } if (r) break; }
  if (!r) return false; let made = 0; const { j, b, fx, st, part } = r; a.by = null; a.b = b; a.part = part || null; a.j = j; a.t = t; a.fx = fx || null; a.stp = st || null; if (fx) fx.c = a.id; else { const o = part || b; o.c = a.id; if (j != S.dock && !st.join && !(o.p > 0)) { if (!o.mat) { const half = hooks.take(t, j.ship, o); if (half) o.p = half; o.mat = 1; } /* parts made beforehand are waiting beside it */ made = hooks.head(b, t); if (made) o.p = 1 - (1 - o.p) * (1 - made); } } a.coat = t == 'paint' && j != S.dock && hooks.coat(); a.reel = (t == 'fit' || t == 'wire') && !fx && j != S.dock && j.ship > 1 && hooks.reel();
  const at = fx ? (t == 'draw' ? 'shop' : where(j, b)) : st.at; if (st && st.at == 'pad' && b.pad == null) b.pad = gap(j);
  a.at = at; a.q = []; const K = fx ? null : b.kit; for (const w of list(j, b, st, t, at, !!fx)) if (!K?.[w.k] && !made && !(has('carts') && R() < .7) && !(S.pl.drones && R() < .85) && !(R() > .9 ** lv('knack'))) a.q.push({ t: 'go', to: stop(w, a) }, { t: 'take', item: w.i, src: w.src });
  a.q.push({ t: 'go', to: site(j, b, at, t, a) }, { t: 'work' }); return true; }
export const where = (j, b) => { if (j == S.dock) return 'ship'; let p = 'shop'; for (let i = 0; i <= Math.min(b.s, j.ch.length - 1); i++) { const q = j.ch[i].at; if (q == 'pad') p = 'pad'; if (q == 'ship') p = 'ship'; if (i == b.s && q == 'shop') p = 'shop'; } return p; };
/* a section the mould loft has a pattern for. Plates cut to a pattern fit first time, so building is quicker too */
const FIRM = { draw: 2.5, cut: 1.5, build: 1.25 };
const shaped = (j, b) => !!b && j != S.dock && hooks.shape(j.ship, b.i);
export const speed = (a, t, at) => (FIRM[t] && !a.fx && shaped(a.j, a.b) ? FIRM[t] : 1) * 1.25 ** S.st[t].t * 1.06 ** lv('knack') * (S.pl.power ? 1.2 : 1) * (t == 'paint' && has('spray') ? 1.4 : t == 'fit' && has('bender') ? 1.5 : 1) * (S.pl.wind ? 1 + .3 * hooks.wind() : 1) * (S.pl.fusion ? 1.4 : 1) * (at == 'ship' && has('swarm') ? 1.6 : 1) * (a.coat ? 1.4 : 1) * (a.reel ? 1.5 : 1) * hooks.power(t) * (t == 'trial' && !a.fx && a.b?.slick ? 1.6 : 1) * (t == 'trial' && a.j?.drill > 2 ? 2 : 1) * hooks.eyed(a) * hooks.vim(a) * (t == 'build' && !a.fx && a.b?.bent ? 1.35 : 1) * (a.half ? .5 : 1) * hands(a, t) * (a.role != t && a.role != 'you' ? .8 : 1);
/* what a trade is using at some level, and which place in the list that is */
export const tier = l => TIERS.findLastIndex(t => t <= l), toolName = (k, l) => { const i = tier(l), m = l - TIERS[i]; return TOOLS[k][i] + (m ? `, mark ${m + 1}` : ''); };
export const sets = k => 1 + 2 * S.st[k].t + hooks.bay(k);
/* is there a section this trade could start on now? */
const waiting = t => jobs().some(j => j.bl.some(b => !b.c && !b.fix && !b.told && (b.todo?.[t] ? !b.todo[t].c : j.ch[b.s]?.t == t && !later(j, b.s))));
/* how much of a step gets done in dt */
/* how many loads of steel, engines and cable one section takes. A big ship's sections are big, so whoever is on the job goes back for more */
export const loads = k => SHIPS[k].load || 1;
/* putting a mistake right: a whole section again on a small boat, a few plates of it on a big one */ const redone = j => 1.1 / Math.max(1, j == S.dock ? 1 : loads(j.ship) / 2);
const HEAVY = { cut: 1, build: 1, fit: 1, wire: 1 }, trips = a => a.fx || a.stp?.join || a.j == S.dock || !HEAVY[a.t] ? 1 : loads(a.j.ship);
/* the next load. True while they're off to get it, or waiting for it to come */
function again(a, o) {
  const n = trips(a), l = Math.floor(o.p * n + 1e-6); if (n < 2 || (o.ld ??= l) >= l) return false; const { b, j, t, at } = a;
  if (!hooks.has(t, j.ship)) { a.use = 'wait'; a.tool = false; b.out = t; if (!a.say && R() < .02) say(a, pick(['Waiting for the next load', 'We’ve run out', 'More on its way', 'Any sign of that cart?', 'That’s the last of it', 'Take five', 'Who’s fetching?', 'Soon as it’s here']), 2); return true; }
  b.out = null; o.ld = l; hooks.take(t, j.ship, o, 1); if (t == 'fit' || t == 'wire') a.reel = hooks.reel(); const w = list(j, b, a.stp, t, at)[0]; if (!w || has('carts') && R() < .7 || S.pl.drones && R() < .85 || R() > .9 ** lv('knack')) return false;
  a.tool = false; a.q = [{ t: 'go', to: stop(w, a) }, { t: 'take', item: w.i, src: w.src }, { t: 'go', to: site(j, b, at, t, a) }, { t: 'work' }]; return true;
}
export const share = ({ t, j, at, stp, part, fx, ...a }, dt) => Math.min(dt * speed({ t, j, fx, ...a }, t, at) / (TRADES[t].sec * j.w * (fx ? redone(j) * (has('small') ? .34 : 1) : stp?.join ? hooks.join(j, a.b) : 1) * (at == 'ship' && (j.ship < 2 || j == S.dock) ? 1 : LOC[at] ?? 1)), dt / 2 / trips({ t, j, stp, fx }));
/* some machines do more than one section at a time: which change brings them, and how many more */
const WIDE = { cut: ['twin', 1], wire: ['winch', 1], paint: ['spray', 1], check: ['xray', 2], draw: ['cad', 2] };
export function done(a) { const { b, j, t, fx, part } = a; close(a); /* an engine that has been run ashore has fewer faults left in it */ const ran = (part || b).ran ? .25 : 1; if (!part) { b.p = 0; b.ran = 0; } a.part = null; a.carry = null; a.tool = false; if (!has('rates') && R() < (has('whistle') ? .03 : .16)) a.tired = !a.bot && !hooks.rested(a);
  /* nothing grows on seaweed paint, so she slips through the water and the captain is done sooner */ if (t == 'paint' && a.coat) b.slick = 1; if (t == 'paint' && !part && j != S.dock) b.dry = S.clk + hooks.dries(b) * (a.coat ? .1 : 1);
  if (fx) { j.fixT.push(S.clk - fx.t0); if (fx.l && !fx.more) learn(fx.l); if (fx.more && fx.more != t) { b.fix = { ...fx, t: fx.more, more: null, p: 0, c: 0 }; } else { b.fix = null; /* stay: it was put right before that step was begun, so there's nothing to skip */ if (!fx.stay) next(j, b); } a.b = a.j = a.fx = null; a.q = []; return; }
  if (has('slack') && !a.bot && !a.robot && !a.stp?.join) { a.hold = Math.max(a.hold, .8); a.why = 'look'; }
  if (part) delete b.todo[t]; else b.c = 0; if (b.kit) { delete b.kit[t]; delete b.kit[t + '+']; } let F = null; const st = a.stp, B = [b], [wide, more] = WIDE[t] || []; if (wide && has(wide) && j != S.dock) for (const o of j.bl) { if (B.length > more) break; if (o == b || o.c || o.fix || o.told || o.dry > S.clk || later(j, o.s) || (part ? !o.todo?.[t] || o.todo[t].c : o.s != b.s || o.todo)) continue; log(o, { k: t, w: 'machine', t0: S.clk, t1: S.clk, at: st.at }); if (part) delete o.todo[t]; hooks.head(o, t); if (t == 'paint' && a.coat) o.slick = 1; if (t == 'paint') o.dry = S.clk + hooks.dries(o) * (a.coat ? .1 : 1); B.push(o); }
  if (j != S.dock) for (const q of B) { if (!st?.join) hooks.made(j, q, t); /* mistakes are made here, and found later by whoever they get in the way of */
    if (!st.join) for (const l in LINKS) if (LINKS[l].b == t && applies(l, j.ship) && (q.todo?.[LINKS[l].a] || j.ch.slice(q.s + 1).some(s => s.t == LINKS[l].a || s.set?.includes(LINKS[l].a)))) { const p = fault(l) * ran * (veteran(a) ? .25 : a.robot && has('cobots') ? .5 : 1) * (hooks.taught(a) ? .6 : 1) * (q.asked?.[l] == 1 ? .5 : q.asked?.[l] == 2 ? .35 : 1) * ((t == 'draw' || t == 'cut') && shaped(j, q) ? .5 : 1) * (t == 'draw' && q.ok ? .4 : 1) * (t == 'build' && q.clean ? .65 : 1) * (LINKS[l].a == 'trial' ? 1 - .6 * hooks.towed(j.ship, j.mk) : 1); if (R() >= p) hooks.saved(a, j, q, p); else if (has('slack') && R() < .5) { a.hold = 1.6; a.why = 'work'; say(a, pick(['No, that’s not right', 'I’ll do that bit again', 'Glad I looked']), 2); } else if (has('self') && R() < .5 * habit(l)) { a.hold = 1.2; say(a, 'Spotted it, fixed it', 1.8); S.ins += has('noblame') ? 2 : 1; } else q.hid.push(l); }
    const f = q.hid.find(l => LINKS[l].a == t || t == 'check' && (has('xray') || R() < .85)); if (f && !F) { q.hid = q.hid.filter(l => l != f); F = [q, f]; } /* two bad ones at once: the second is looked at again */ else if (!f || t != 'check') next(j, q); }
  if (F) { if (F[0].told || F[0].fix) { F[0].hid.push(F[1]); next(j, F[0]); a.b = a.j = null; a.q = []; return; } found(a, j, ...F); return; }
  if (j == S.dock) next(j, b);
  a.b = a.j = null; a.q = [];
  if (has('crews') && !a.robot && !part && j != S.dock && (a.role == j.ch[b.s]?.t || !waiting(a.role) && /* and nobody of that trade is free and nearly there already */ !AG.some(o => o.role == j.ch[b.s]?.t && !o.free && !o.off && !o.in && !o.b && !o.q.length && Math.hypot(o.x - a.x, o.z - a.z) < 15)) && b.s < j.ch.length && !b.fix && !b.told) { const n = j.ch[b.s]; if (['build', 'fit', 'wire', 'paint'].includes(n.t) && n.at != 'crane' && st.at != 'shop' && !b.c) { b.c = a.id; a.b = b; a.j = j; a.t = n.t; a.stp = n; a.at = n.at; a.fx = null; if (!n.join) b.p = Math.max(b.p, hooks.head(b, n.t)); a.q = [{ t: 'go', to: site(j, b, n.at, n.t, a) }, { t: 'work' }]; } } }
function found(a, j, b, l) { j.back++; S.ins += has('noblame') ? 2 : 1; b.told = l; b.t2 = S.clk; b.bad = 1; log(b, { l, k: a.t, t0: S.clk }); a.carry = 'bad'; const T = LINKS[l].b, C = AG.filter(o => o.role == T && !o.free).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0] || you();
  a.b = b; a.j = j; /* a designer on the gallery of their own shop is nearer than the drawing office */ a.q = [{ t: 'tell', l, who: T == 'draw' && hooks.clerk(a.role) ? 'up' : C.id, x: a.x, z: a.z, h: a.h }]; EV.push(['problem', l]); hooks.found(l); }
function next(j, b) { if (b.todo) { if (Object.keys(b.todo).length || b.fix || b.told) return; b.todo = null; } b.s++; b.mat = 0; b.ld = b.out = null; const set = j.ch[b.s]?.set; if (set) b.todo = Object.fromEntries(set.map(k => [k, { p: 0, c: 0 }])); if (b.s < j.ch.length && j.ch[b.s].t == 'check' && has('approve') && R() < .5) b.s++; if (b.s >= j.ch.length && j != S.dock) { j.missed += b.hid.length; j.lead.push(S.clk - (b.tr[0]?.t0 ?? S.clk)); } }
/* you get to the person with the problem before the slow way finishes */
export const learn = l => { if (!l) return; const a = stage(l); S.exp[l] = (S.exp[l] || 0) + 1; if (stage(l) > a) EV.push(['procedure', l, a + 1]); };
function settle(a) { const b = a.b; shut(b); const e = b.tr[b.tr.length - 1]; if (e) e.you = 1; b.told = null; b.c = 0; a.carry = null; a.q = []; S.ins++; learn(b.tr[b.tr.length - 1]?.l); if (a.j && a.j != S.dock) a.j.saved++; next(a.j, b); a.b = a.j = null; say(a, 'Of course. Thanks', 1.6); EV.push(['saved']); }
export function rescue(aid) { const y = you(), a = AG.find(o => o.id == aid); if (!y || !a || a == y || y.out || a.q[0]?.t != 'tell' || y.q[0]?.t == 'tell') return; if (y.b) drop(y); y.hold = 0; y.q = [{ t: 'help', who: aid }]; }
function tick(a, dt) { a.use = null; a.work = false; if (a.st > 0 && (a.st -= dt) <= 0) a.say = null;
  const run = (a.role == 'you' ? 1.35 : 1) * (has('lamps') && (a.fx || a.q[0]?.t == 'tell') ? 1.7 : has('rates') && TRADES[a.role] && a.q.length ? 1.3 : 1), v = ROADS[S.road].v * run * hooks.vim(a);
  if (a.hold > 0) { a.hold -= dt; a.use = a.why || 'talk'; if (a.hold <= 0) { a.why = null; a.cup = false; } return; }
  if (!a.q.length && hooks.duty(a, dt, v, go)) { a.by = null; return; }
  if (a.role == 'owner') { const j = asking(); if (a.bye) { if (go(a, [-60, -4.7], dt, 6)) a.dead = 1; } else if (go(a, [6, -4.7], dt, 6)) say(a, j?.ask ? `Could we have ${j.ask.w}?` : 'Splendid', 1); return; }
  if (a.role == 'man' && !a.q.length) { const L = AG.filter(o => o.q[0]?.t == 'tell'), busy = L.length && new Set(AG.filter(o => o.q[0]?.t == 'help').map(o => o.q[0].who)), o = L.length && L.filter(o => !busy.has(o.id)).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0]; if (o) a.q = [{ t: 'help', who: o.id }]; else if (!(a.mate && muck(a, dt, v) || team(a) && muck(a, dt, v) || a.n && fetch(a) || hooks.round(a, dt, v, go))) go(a, [[3, -4.7], [-20, -4.7], [15, 20], [-14, 48], [-70, -4.7], [30, 90]][a.n % 6], dt, v * .5); return; }
  if (!a.q.length && a.tired) { a.use = 'idle'; if (S.pl.canteen) { if (!hooks.tea(a, 'canteen', dt, v, go)) return; a.tired = false; a.hold = hooks.supper() ? 1.2 : 2.2; a.why = 'idle'; a.cup = true; const o = AG.find(o => o != a && o.cup && o.hold > 0 && o.role != a.role); if (o && R() < .4) { S.ins++; say(a, "Here's an idea…", 2.2); EV.push(['idea']); } else say(a, pick(['Pass the milk', 'Two sugars', 'Seen the tide?']), 2); return; }
    a.tired = false; a.hold = 3.5 + R() * 3; a.why = 'idle'; say(a, pick(['Tea break', 'What was next?', 'Lovely day', 'Back in a minute']), 2.4); return; }
  if (!a.q.length && a.half && mate(a, dt, v)) return;
  /* first the gang they're in, then a job of their own, and then anybody's gang */
  if (!a.q.length && !a.half && !a.bot && TRADES[a.role]) { if (a.mate && muck(a, dt, v)) return; if (!(a.look4 > S.clk) && (a.look4 = S.clk + .3, !find(a)) && team(a) && muck(a, dt, v)) return; }
  if (!a.q.length && (a.look6 > S.clk || (a.look6 = S.clk + .3, !((a.role == 'you' || a.bot) && find(a)) && !hooks.spare(a) && !fetch(a)))) { if (hooks.watch(a, dt, v, go)) { a.by = null; return; } if (standby(a, dt, v)) return; const gone = hooks.short(a.role); if (gone && !a.say && R() < dt * .3) say(a, `No ${gone} left`, 2.2);
    if (hooks.linger(a, dt, v * .8, go)) return;
    const p = a.role == 'you' ? [3, 5] : seat(a.role, a.bot ? 9 : a.n); a.carry = null; if (go(a, p, dt, v * .7) && R() < dt * .02) say(a, pick(['Tea?', 'Quiet today', 'Nice boat', '…']), 2); return; }
  const s = a.q[0]; if (!s) return; if (!a.half) a.mate = 0; a.use = a.run ? 'fetch' : 'walk'; if (hooks.task(a, s, dt)) return;
  if (s.t == 'go') { if (go(a, s.to, dt, v)) a.q.shift(); }
  else if (s.t == 'take') { const shelf = s.src == 'stores' && S.pl.stores || s.src == 'loft'; a.carry = s.item; a.q.shift(); a.hold = shelf ? 1.1 : (has('boards') ? .25 : 2.3) * (.6 + R() * .8); a.why = shelf ? 'talk' : 'hunt'; if (a.hold > 1.8) say(a, pick(['Where did I put it?', 'It was here…', 'Not that one']), a.hold); else ask(a, s.src); }
  else if (s.t == 'ask') { const o = AG.find(o => o.id == s.who), end = ok => { if (ok) s.b.asked[s.l] = o && hooks.fond(a, o) > 44 ? 2 : 1; else delete s.b.asked[s.l]; if (o) o.asks = 0; a.q = []; a.run = false; a.to = null; }; if (!o || o.free || sails(o)) return end(false); a.use = 'fetch';
    if (s.left == null) { if (!go(a, [o.x + (a.x < o.x ? -1.2 : 1.2), o.z, o.h], dt, v) && Math.hypot(a.x - o.x, a.z - o.z) > 1.8) return; a.to = null; s.left = 3.2; say(a, LINKS[s.l].ask[0], 1.7); } a.why = 'talk'; a.chat = 1; s.left -= dt; if (s.left < 1.5 && !s.r) { s.r = 1; a.say = null; say(o, LINKS[s.l].ask[1], 1.6); } if (s.left <= 0) { a.chat = 0; end(true); } }
  else if (s.t == 'sail') { const j = S.quay; if (!j || j.tried || j.gone != null) { a.q = []; a.out = null; a.run = false; return; } if (!a.out) { a.use = 'wait'; return; } const p = trip(j), c = Math.cos(p.r), n = Math.sin(p.r), [u, w] = a.out; a.use = 'work'; a.x = p.x + u * c + w * n; a.z = p.z - u * n + w * c; a.h = moored(j.ship).deck; a.face = Math.atan2(-c, n); if (!a.say && R() < dt * .12) say(a, pick(p.back ? ['Gently now', 'Slow astern', 'A bit to port'] : ['Full ahead!', 'Hard over', 'Listen to that engine', 'She handles well', 'Hold on to your hats', 'What’s that rattle?']), 2.2); }
  else if (s.t == 'put') { a.q.shift(); if (a.push > 1 && a.q.some(q => q.t == 'put')) a.push--; else { a.carry = null; a.run = false; a.push = 0; } if (s.b.kit?.[s.k] < 0) s.b.kit[s.k] = 1; a.hold = .5; a.why = 'talk'; const o = AG.find(o => o != a && !o.free && !o.say && Math.hypot(o.x - a.x, o.z - a.z) < 6); if (o && R() < .5) { say(a, pick(ASKING.drop[0]), 1.6); say(o, pick(ASKING.drop[1]), 2.4); } }
  else if (s.t == 'work') { const { b, j, t, at, fx } = a, need = ['cut', 'build', 'fit', 'wire', 'paint'].includes(t);
    if (need && !a.tool) { if (AG.filter(o => o.tool && o.t == t).length >= sets(t)) { a.use = 'wait'; if (!a.say && R() < dt * .3) say(a, pick(["Who's got the tools?", 'Still waiting', 'After you, then']), 2); return; } a.tool = true; }
    a.work = true; if (j == S.quay && at == 'ship' && t != 'build' && t != 'paint') a.h = moored(j.ship).deck; /* what's too long is trimmed off first, and then it's joined */ const off = !fx && a.stp?.join && b.p < hooks.trim(j, b); a.use = fx ? 'redo' : off ? 'trim' : 'work'; if (a.ev?.k == 'trim' && !off) { a.ev.t1 = S.clk; a.ev = null; } if (!a.ev) { log(b, a.ev = { k: off ? 'trim' : t, w: a.role, r: fx ? 1 : 0, t0: S.clk, at }); if (off) hooks.trimming(a, b); }
    if (again(a, fx || a.part || b)) return;
    const W = TRADES[t].sec * j.w * (fx ? redone(j) * (has('small') ? .34 : 1) : a.stp.join ? hooks.join(j, b) : 1) * (at == 'ship' && (j.ship < 2 || j == S.dock) ? 1 : LOC[at] ?? 1), o = fx || a.part || b, did = dt * speed(a, t, at); (j.did ??= {})[t] = (j.did[t] || 0) + did; o.p += Math.min(did / W, dt / (a.stp?.join ? 1.2 : 2) / trips(a)); /* nothing is too quick to see */ a.p = o.p; if (o.p >= 1) done(a); else if (hooks.leave(a, o)) { a.b = a.j = a.stp = a.part = null; a.tool = false; a.q = []; } }
  else if (s.t == 'help') { const o = AG.find(o => o.id == s.who); if (!o || o.q[0]?.t != 'tell') { a.q = []; return; } /* a foreman with a speaking tube needn't walk over */ if (has('phone') && a.role == 'man') { a.to = null; a.hold = 5; a.why = 'talk'; say(a, 'Try it like this', 2.4); settle(o); a.q = []; } else if (go(a, [o.x + .8, o.z, o.h], dt, v) || Math.hypot(a.x - o.x, a.z - o.z) < 2.4) { a.to = null; a.hold = .7; say(a, 'Try it like this', 1.6); settle(o); a.q = []; } }
  else if (s.t == 'tell') { const up = s.who == 'up' && hooks.clerk(a.role), o = up || AG.find(o => o.id == s.who) || you(), ph = has('phone'); if (s.left == null) { if (o.out && !ph) { a.use = 'wait'; return; } if (o != a && !ph && !go(a, o.foot || [o.x + (a.x < o.x ? -1.2 : 1.2), o.z, o.h], dt, v) && Math.hypot(a.x - o.x, a.z - o.z) > 2) return; a.to = null; if (o != a && o.hold > 0 && !has('mail')) { a.use = 'wait'; return; } s.left = s.d = has('headset') ? 3 : 6; s.ph = ph && o != a; if (o != a && !has('mail')) { o.hold = s.d; o.why = 'talk'; o.to = null; } say(a, LINKS[s.l].s[0], 2.2); }
    a.use = 'talk'; s.left -= dt; if (!s.r && s.left < 1.9) { s.r = 1; a.say = null; say(o, LINKS[s.l].s[1], 1.9); }
    if (s.left <= 0) { const b = a.b, T = LINKS[s.l].b; shut(b); b.told = null; b.c = 0; /* they've changed the drawing there and then, so what's left is to make it match */ if (up) up.did = (up.did || 0) + 1; b.fix = { t: up ? a.t : T, l: s.l, p: 0, c: 0, t0: b.t2, more: T == 'draw' && !up ? a.t : null }; a.carry = null; a.b = a.j = null; a.q = []; } } }
/* it comes from town, a kilometre and more away, along the track in line.js */
const FAR_ = 1270;
function train(dt) { if (!S.rail) return; const T = TR, j = S.job; if (T.s == 'away') { if ((T.t -= dt) <= 0) { T.s = 'in'; T.x = -FAR_; T.got = 0; T.load = 3; T.eng = S.rail > 1 ? 3 : 0; T.w = 0; } }
  else if (T.s == 'in') { if (hooks.halt(T, dt)) return; const was = T.x; T.x += dt * Math.min(hooks.rail(T, 1), Math.max(2, Math.min(44, (-4.5 - T.x) * .55))); if (was < -300 && T.x >= -300) EV.push(['toot']); if (T.x > -4.8) { T.x = -4.6; T.s = 'stop'; T.t = 1.5; } }
  else if (T.s == 'stop') { T.w += dt; if ((T.t -= dt) <= 0) { T.t = 1.3; const ok = b => !b.c && !b.fix && !b.told, b = T.load && j && j.gone == null && j.bl.find(b => ok(b) && j.ch[b.s]?.t == 'cut'), f = T.eng && j && j.gone == null && j.bl.find(b => ok(b) && j.ch[b.s]?.t == 'fit' && b.p < .5); if (b) { log(b, { k: 'cut', w: 'train', t0: S.clk, t1: S.clk }); b.rail = 1; b.p = 0; hooks.made(j, b, 'cut'); b.s++; T.load--; } else if (f) { f.p = .5; T.eng--; } else if (T.w > 14 || !T.load && !T.eng) T.s = 'out'; } }
  else { T.x -= dt * Math.min(hooks.rail(T, -1), Math.max(2, Math.min(44, (-4 - T.x) * .6))); if (T.x < -FAR_) { T.s = 'away'; T.t = 5; } } }
export const HAUL = 20;
/* a section made in another yard, set down in its place. It counts as lifted */ export function setDown(j, b) { b.s = j.ch.findIndex(c => c.t == 'lift'); b.c = 0; b.p = 0; b.pad = null; for (const t of ['draw', 'cut', 'build']) hooks.gauge(j, b, t); log(b, { k: 'lift', w: 'crane', t0: S.clk, t1: S.clk }); hooks.gauge(j, b, 'lift'); next(j, b); }
function crane(dt) { const j = S.job; if (!j || j.gone != null) return; if (!j.lift) { const b = j.bl.find(b => b.s < j.ch.length && j.ch[b.s].t == 'lift' && !b.fix && !b.told); if (b) { j.lift = { i: b.i, t: 0, d: (2.6 + S.ashore.length * .5) * CRANES[S.crane].v }; log(b, { k: 'lift', w: 'crane', t0: S.clk }); } }
  else { const l = j.lift, b = j.bl[l.i]; l.t += dt; if (l.t >= l.d) { shut(b); b.pad = null; j.lift = null; hooks.made(j, b, 'lift'); next(j, b); } } }
/* faults nobody found go to sea with her. Later she comes home, the trades who made them put them right for nothing, and the owner hands over what they'd held back */
function promise(j, held) { if (!S.pl.dock || j.ship < 2) return; const F = j.bl.flatMap(b => b.hid).slice(0, j.bl.length); if (!F.length) return; S.owed.push({ ship: j.ship, mk: j.mk, name: j.name, pay: Math.round(held), F, t: S.clk + 40 + R() * 80 }); if (S.owed.length > 3) S.owed.shift(); }
function comeBack(o) { const n = SHIPS[o.ship].bl, at = new Map(o.F.map((l, i) => [(i * 7 + 2) % n, l])); while (at.size < o.F.length) at.set([...Array(n).keys()].find(i => !at.has(i)), o.F[at.size]); const f = S.fleet.find(f => f.name == o.name); if (f) f.away = 1;
  S.dock = { ship: o.ship, mk: o.mk, name: o.name, w: SHIPS[o.ship].w * mkW(o.mk), ch: [{ t: 'any', at: 'ship' }], pay: o.pay, t0: S.clk, n: o.F.length, found: o.found, fixT: [], lead: [], owed: 1, bl: Array.from({ length: n }, (_, i) => ({ i, s: at.has(i) ? 0 : 1, p: 0, c: 0, hid: [], tr: [], fix: at.has(i) ? { t: LINKS[at.get(i)].b, l: at.get(i), p: 0, c: 0, t0: S.clk } : null })) }; EV.push(['back', o.name, o.F.length, o.found]); }
/* repairs come and go on the tide */
/* there's an old ship rotting in the dry dock when you get here. Once it's yours a boat tows her away, along towed(). Nothing can come in until she's out */
export const TOW = 78, wreck = () => !S.pl.dock ? 0 : S.wreck != null && S.clk - S.wreck < TOW ? Math.max(1e-6, (S.clk - S.wreck) / TOW) : null;
function dock() { if (!S.pl.dock || wreck() < .5 && wreck() != null) return; const d = S.dock; if (!d) { if (slack()) { const o = S.owed.findIndex(o => o.t < S.clk); if (o >= 0) { comeBack(S.owed.splice(o, 1)[0]); return; } const old = hooks.refit(); if (old) { refit(old); return; } if (hooks.booked()) return; const top = Math.max(2, S.built.findLastIndex(n => n)), ship = Math.min(5, 2 + (R() * (top - 1) | 0)), n = SHIPS[ship].bl, T = ['build', 'paint', 'fit', 'wire'].filter(k => S.st[k].own); S.dock = { ship, mk: S.mk, w: SHIPS[ship].w * mkW(S.mk), ch: [{ t: 'any', at: 'ship' }], pay: Math.round(quote(ship) * .3), t0: S.clk, fixT: [], lead: [], repair: 1, bl: Array.from({ length: n }, (_, i) => ({ i, s: 0, p: 0, c: 0, hid: [], tr: [], fix: R() < .55 ? { t: pick(T), p: 0, c: 0, t0: S.clk } : null })) }; S.dock.bl.forEach(b => { if (!b.fix) b.s = 1; }); EV.push(['arrive']); } }
  else if (dry() && d.bl.every(b => b.s >= 1) && slack()) { d.gone = 0; S.cash += d.pay; S.earned += d.pay; if (d.owed || d.refit) { const f = [...S.fleet, ...hooks.others()].find(f => f.name == d.name && !d.refit == !f.due); if (f) { f.away = 0; if (d.refit) hooks.refitted(f); } if (d.owed) S.ins += d.n; } EV.push(['repaired', d.pay, d.owed || d.refit ? d.name : null, d.n, d.found]); } }
/* ships you keep go to sea, and pay when they come home */
/* a rusty ship is slow and takes less cargo, down to half pay */
export const berths = () => 2 + S.moor, voyage = f => going(f.ship, f.mk) * .155 * (1 - .5 * (f.wear || 0)), worth = f => Math.round(quote(f.ship, f.mk) * .4 * (1 - .5 * (f.wear || 0)));
export function letGo(i) { const [o] = S.fleet.splice(i, 1); if (!o) return; hooks.sold(o); S.cash += worth(o); }
/* one of your own, home to be scraped, painted and patched */
function refit(f) { const T = ['paint', 'paint', 'build', 'paint', 'fit'].map(k => S.st[k].own ? k : 'paint'); f.away = 1; S.dock = { ship: f.ship, mk: f.mk, name: f.name, w: SHIPS[f.ship].w * mkW(f.mk), ch: [{ t: 'any', at: 'ship' }], pay: 0, t0: S.clk, fixT: [], lead: [], refit: 1, wear: f.wear, jobs: SHIPS[f.ship].bl + 1 >> 1, bl: Array.from({ length: SHIPS[f.ship].bl }, (_, i) => ({ i, s: i % 2, p: 0, c: 0, hid: [], tr: [], fix: i % 2 ? null : { t: T[i / 2 % 5], p: 0, c: 0, t0: S.clk } })) }; EV.push(['refit', f.name]); }
/* money only ever arrives because something happened somewhere: at a place, or at a spot on the map */
export const money = (n, at, why) => { n = Math.max(1, Math.round(n)); S.cash += n; S.earned += n; EV.push(['money', n, at, why]); };
let shop = 0;
function office(dt) { if (!S.pl.office || !S.auto || (shop += dt) < 3) return; shop = 0; const A = []; for (const k of ORDER) if (S.st[k].own) A.push('hire:' + k, 'tool:' + k); A.push('road:', 'men:', 'rail:'); const c = a => { const [t, k] = a.split(':'); return price[t](k) ?? 1e99; }, b = A.filter(a => canBuy(a) && c(a) < S.cash * .3).sort((a, b) => c(a) - c(b))[0]; if (b && !hooks.bill(b)) buy(b); }
export function step(dt) { S.clk += dt; crew(); office(dt);  for (const y of systems) y.step?.(dt, S.sys[y.id]); const j = S.job;
  const k = S.quay; if (k?.gone != null) { k.gone += dt; if (k.gone > 5.5) S.quay = null; } else if (atSea(k)) { if (!AG.some(a => a.out)) steer(k); if (S.clk - k.sea >= outFor(k)) docked(k); } else if (alongside()) tend(k, dt);
  if (S.dock?.gone != null) { S.dock.gone += dt; if (S.dock.gone > 6) S.dock = null; } train(dt); crane(dt); dock();
  rides(); for (const a of AG) { if (!withHer(a)) tick(a, dt); if (a.use && j && a.role != 'owner' && !a.free) j.use[a.use] = (j.use[a.use] || 0) + dt; } for (let i = AG.length; i--;) if (AG[i].dead) AG.splice(i, 1);
  const w = S.two; if (w?.gone != null) { w.gone += dt; if (w.gone > 5.5) S.two = null; } else if (w?.roll < 1) w.roll = Math.min(1, w.roll + dt / ROLL); else if (w) slipping(w, dt);
  if (!j) return; if (j.gone != null) { j.gone += dt; if (j.gone > 5.5) { S.job = null; take(offer()); } return; }
  if (!S.pl.slip2) slipping(j, dt); else if (stands(j)) rollOut(j); else tend(j, dt); }
/* does she stand complete, with nothing on the ground or on the hook, and is there room outside? */
const stands = j => { if (S.two || j.lift || hooks.held(j)) return false; const l = j.ch.findIndex(c => c.t == 'lift'), i = l < 0 ? j.ch.findIndex(c => c.t == 'build') : l; return j.bl.every(b => b.s > i && b.pad == null && !b.told); };
/* who's up on her: on deck, or on the staging and ladders */
const upOn = (j, deck) => { const s = SHIPS[j.ship], q = berth(j.ship, j); return AG.filter(a => !a.off && a.h > .5 && !a.ride?.on && Math.abs(a.x) < s.L / 2 + 2 && a.z > q.front - s.B - 1 && (deck ? a.z < q.front - .2 : a.z < q.front + 4.5 && a.z >= q.front - .2)); };
/* anyone on deck when she's rolled out goes with her, and gets off at the other side */
function withHer(a) { const j = a.aboard == null ? null : S.job?.id == a.aboard ? S.job : S.two; if (!j || j.id != a.aboard || j.roll >= 1 || j.gone != null) { if (a.aboard != null) a.aboard = a.bz = null; return false; } const { z } = berth(j.ship, j); a.z += z - (a.bz ?? z); a.bz = z; a.path = []; a.to = null; a.use = 'wait'; a.work = false; return true; }
function rollOut(j) { if (j.clr == null) { j.clr = S.clk; clearOff(j, ['Mind your backs!', 'She’s moving!', 'Steady…', 'Keep her straight']); for (const a of upOn(j, 1)) a.aboard = j.id; } /* the ladders have to be clear first */ if (upOn(j).length && S.clk - j.clr < 12) return; j.roll = 0; S.two = j; S.job = null; EV.push(['roll', j.name]); take(offer()); }
function slipping(j, dt) {
  /* ready to go down the slip as a bare hull? */
  if (bound(j) && j.bl.every(b => b.s >= j.wet && !b.fix && !b.told)) { j.bare ??= S.clk; if (slack() && S.clk - j.bare > 5 && (S.clk - j.bare > 25 || !upOn(j).length && !upOn(j, 1).length) && hooks.launch(j) && !hooks.held(j)) { hooks.launched(j); slide(j); return; } } else j.bare = null;
  tend(j, dt); }
export const ended = j => j.bl.filter(b => b.s >= last(j) && !b.fix && !b.told).length;
/* the ship whose owner is asking for something */
export const asking = () => [S.job, S.two, S.quay].find(j => j?.ask && j.gone == null);
function tend(j, dt) { const D = ended(j);
  if (j.asks && !asking() && D >= 2 && D < j.bl.length && R() < dt * .15) { j.asks--; j.ask = { w: pick(WANTS), n: has('cabin') ? 1 : 2 }; AG.push({ id: ++id, role: 'owner', n: 0, x: -60, z: -4.7, h: 0, q: [], hold: 0, lane: 0, look: 1 }); EV.push(['ask']); j.askT = S.clk; }
  if (j.ask && S.clk - j.askT > 40) answer(false); const inside_ = j == S.job && S.pl.slip2;
  if (!asking()) for (const a of AG) if (a.role == 'owner') a.bye = 1;
  if (D == j.bl.length && tryout(j) >= 0) { j.ask = null; if (!hooks.leaning(j)) muster(j); return; }
  /* finished, but there's a ship in front of her */ if (D == j.bl.length && inside_) { j.ask = null; return; }
  if (D == j.bl.length) { j.ask = null; j.ready ??= S.clk; /* a few seconds for everyone to gather. From the pier she can go on any tide */ if (S.clk - j.ready > (j.ship > 1 ? 5 : 0) && (j == S.quay || slack() && hooks.launch(j) && !hooks.held(j))) { if (j != S.quay) hooks.launched(j); for (const a of AG) if (a.role != 'owner' && R() < .6) say(a, pick(['Hooray!', 'There she goes', 'Well done all']), 4); pay(j); } } }
/* the captain and the surveyor are called, everyone else gets off, and she goes */
const sails = a => a.q.some(q => q.t == 'sail'), deckhand = a => a.z < PIER.z && a.x > PIER.x + PIER.edge + .5 && a.x < PIER.x + 40;
/* a ship at the pier goes up and down with the tide, and so does anyone standing on her */ let floor = null; function rides() { const q = S.quay, d = alongside() ? moored(q.ship).deck : null; if (d != null && floor?.id == q.id) for (const a of AG) if (deckhand(a) && !a.path?.length) a.h += d - floor.d; floor = d == null ? null : { id: q.id, d }; }
function muster(j) { if (j.call == null) { j.call = S.clk; EV.push(['muster', j.name]); } const t = S.clk - j.call, n = j.bl.length, m = moored(j.ship);
  ['trial', 'check', 'trial', 'trial', 'trial'].forEach((k, i) => { if (!S.st[k].own || AG.some(a => sails(a) && a.q.at(-1).k == i)) return; const L = AG.filter(o => o.role == k && !o.free && !o.in && !o.half && o.q[0]?.t != 'tell' && !(o.hold > 0) && (t > 6 && i < 2 || !o.q.length && !o.b)).sort((p, q) => Math.hypot(p.x - m.x, p.z - m.z) - Math.hypot(q.x - m.x, q.z - m.z)), o = L[0] || (i || t < 10 ? null : you()); if (!o || o.q[0]?.t == 'tell') return; if (o.b) drop(o); o.by = null; o.run = true; o.carry = i == 1 ? 'clip' : null; o.q = [{ t: 'go', to: site(j, j.bl[Math.max(0, Math.round(n * .72) - (i >> 1) - 1)], 'ship', 'trial', { id: i }) }, { t: 'sail', k: i }]; });
  const R1 = AG.filter(sails), set = R1.every(a => a.q[0].t == 'sail' || a.q.at(-1).k > 1 && t > 12), off = AG.filter(a => deckhand(a) && !sails(a)); if (t < 6 || !(set && R1.length && !off.length) && t < 45) return;
  for (const a of off) { drop(a); a.x = PIER.x + 1; a.h = 0; a.path = []; a.to = null; } for (const a of R1) if (a.q[0].t == 'sail' || deckhand(a) && a.h > m.deck - .3) { a.q = a.q.slice(-1); a.out = [m.z - a.z, a.x - m.x]; a.to = null; } else { a.q = []; a.run = false; } j.brief = j.drill > 2 ? 1 : 0; j.sea = S.clk; EV.push(['sea', j.name]); }
/* a game opened while she's out: whoever took her is still at the wheel */
function steer(j) { ['trial', 'check'].forEach((k, i) => { const a = AG.find(o => o.role == k && !o.b) || (i ? null : you()); if (!a) return; if (a.b) drop(a); a.off = a.free = a.in = false; a.keen = 1; a.q = [{ t: 'sail', k: i }]; a.path = []; a.to = null; a.out = [-SHIPS[j.ship].L * .2 + i * 2, -rail(j.ship, -SHIPS[j.ship].L * .2)]; }); }
/* back at the pier. What they found out there goes straight to whoever can put it right */
function docked(j) { const i = tryout(j); let n = 0; for (const b of j.bl) { if (b.s != i || b.fix) continue; log(b, { k: 'trial', w: 'trial', t0: j.sea, t1: S.clk, at: 'ship' }); const f = b.hid.find(l => LINKS[l].a == 'trial'); if (!f) { next(j, b); continue; } n++; b.hid = b.hid.filter(l => l != f); b.bad = 1; j.back++; S.ins += has('noblame') ? 2 : 1; hooks.found(f); b.fix = { t: LINKS[f].b, l: f, p: 0, c: 0, t0: S.clk, more: LINKS[f].b == 'draw' ? 'build' : null }; }
  j.tried = 1; for (const a of AG) if (a.out) { a.out = null; a.q = []; a.run = false; a.carry = null; } EV.push(['home', j.name, n]); }
/* down the slip and round to the pier. Everyone aboard gets off first, and picks the job up again when she's tied up */
function slide(j) { clearOff(j, ['Hooray!', 'There she goes', 'She floats!']); j.slid = S.clk; j.bare = null; S.quay = j; EV.push(['slide', j.name]); if (j == S.two) S.two = null; else { S.job = null; take(offer()); } }
function clearOff(j, words) { for (const a of AG) { if (a.j == j) drop(a); if (a.run && j.bl.includes(a.q.at(-1)?.b)) { a.q = []; a.run = false; a.carry = null; } if (j.bl.includes(a.by)) a.by = null; a.asks = 0; if (R() < .5) say(a, pick(words), 4); }
  for (const b of j.bl) { b.c = 0; b.by = null; for (const o of [b.kit, b.asked, b.made]) for (const k in o) if (o[k] < 0) delete o[k]; for (const k in b.todo || {}) b.todo[k].c = 0; shut(b); } }
export function answer(y) { const j = asking(); if (!j) return; if (y) { j.extra += has('cabin') ? .5 : .25; j.bl.filter(b => b.s >= last(j) && !b.fix).slice(0, j.ask.n).forEach(b => { b.s = j.ch.length - 1; b.fix = { t: 'paint', more: 'build', p: 0, c: 0, t0: S.clk, own: 1 }; }); } j.ask = null; }
function pay(j) { const s = SHIPS[j.ship], q = Math.max(30, Math.round(100 - 100 * j.missed / j.bl.length)), left = tidesLeft(j), time = left > 0 ? 1 + .2 * Math.min(4, left) : Math.max(.4, 1 + .2 * left);
  const p = Math.round(quote(j.ship, j.mk, j.tr) * time * (1 + j.extra) * hooks.extra(j) * (j.tr == 'fussy' ? (q == 100 ? 1.6 : .67) : .6 + .4 * q / 100)); const river = !j.who && hooks.given(j), kept = j.keep = river ? 2 : S.keep && j.ship > 1 && !j.who; promise(j, kept ? 0 : p * .4 * (1 - q / 100) / (.6 + .4 * q / 100));
  if (kept) { if (!river) { S.fleet.push({ id: j.id, ship: j.ship, mk: j.mk, name: j.name }); S.fleet.sort((a, b) => voyage(b) - voyage(a)); while (S.fleet.length > berths()) letGo(S.fleet.length - 1); } S.cash += p * .1; } else { S.cash += p; S.earned += p; }
  S.built[j.ship]++; const lessons = Math.round((2 + j.ship + j.mk + (q == 100 ? 1 : 0)) * (s.long || 1)); S.ins += lessons;
  const T = Object.values(j.use).reduce((a, b) => a + b, 0) || 1, av = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  j.res = { id: j.id, name: j.name, ship: j.ship, mk: j.mk, tr: j.tr, who: j.who, pay: p, kept, q, left, lessons, secs: (j.ready ?? S.clk) - j.t0, eff: (j.use.work || 0) / T, use: Object.fromEntries(Object.entries(j.use).map(([k, v]) => [k, v / T])), back: j.back, saved: j.saved, m: { freq: j.bl.length * 60 / Math.max(10, S.clk - j.t0), lead: av(j.lead), fail: 100 * j.bl.filter(b => b.bad).length / j.bl.length, restore: av(j.fixT) } };
  S.log.push(j.res); if (S.log.length > 30) S.log.shift(); j.gone = 0; hooks.paid(j); EV.push(['launch', j.res]);
  if (j.ship == LADDER - 1 && j.mk == S.mk && ++S.big >= linersFor(S.mk)) { S.mk++; S.big = 0; EV.push(['mark', S.mk]); } if (S.n >= 4 && !S.book) { S.book = 1; EV.push(['book']); } S.hand = S.hand.length ? S.hand : deal(); }
/* ---- changes: bought with lessons, whenever you like ---- */
export const worst = r => Object.entries(r.use).filter(([k]) => k != 'work' && k != 'fetch' && k != 'trim').sort((a, b) => b[1] - a[1])[0]?.[0] || 'walk';
export const cardCost = () => Math.round(4 + S.picks * 1.6 + S.picks ** 2 * .1);
export function deal(n = 3) { const r = S.log[S.log.length - 1], w = r ? worst(r) : 'walk', own = Object.fromEntries(ORDER.map(k => [k, S.st[k].own])), P = Object.keys(CARDS).filter(k => { const c = CARDS[k]; return (c.many ? S.picks > 7 : !has(k)) && (!c.book || S.book) && (!c.need || c.need(own)) && (!c.rare || S.picks > 2) && (!c.after || has(c.after)) && known(c); }), H = [];
  const t = P.filter(k => CARDS[k].w == w); if (t.length) H.push(pick(t)); while (H.length < Math.min(n, P.length)) { const c = pick(P); if (!H.includes(c)) H.push(c); } return H; }
export function choose(k) { const c = cardCost(); if (!S.hand.includes(k) || S.ins < c) return false; S.ins -= c; S.picks++; S.cards[k] = lv(k) + 1; S.hand = deal(); EV.push(['card', k]); return true; }
export function reroll() { if (S.ins < 2) return; S.ins -= 2; S.hand = deal(); }
/* ---- a new yard ---- */
/* plans for what this yard has done since you last left it */ export const plansFor = () => S.mk || S.built[AT.liner] ? Math.max(0, Math.floor((S.earned / 200000) ** .32) - (S.got || 0)) : 0;
export function move() { const n = plansFor(); if (!n) return false; const o = { ...S, plans: S.plans + n }, s = fresh(o); Object.assign(s.sys, hooks.moved(o)); load(s); return true; }
export function learnPerk(k) { const c = perkCost(k); if (S.plans < c) return false; S.plans -= c; S.perks[k] = perk(k) + 1; return true; }
