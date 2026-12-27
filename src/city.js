/* The city over the water. It grows with the ships you launch: each one that calls there starts a building, and the building takes her name. More people in the city means more of them on the ferry.
   From the container age it wants a bridge. Piers and towers go up first, and your own lifting ship brings the deck. When it opens, the merchant's lorries come over it.
   skyline.js draws all this. */
import * as G from './core.js'; import { AT, BIG, SHIPS } from './content.js'; import { along, curve, measure } from './goods.js'; import { LEN, clock } from './day.js'; import { registered } from './lives.js'; import { cleared } from './line.js'; import './land.js';
const S = () => G.S, me = () => G.S.sys.city, clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---- plots ---- */
/* four rows of streets behind the quay, and a new quarter further west. x, z, and which row */
export const LOTS = [[-1491, 14, 'a'], [-1520, 14, 'b'], [-1547, 11, 'c'], [-1575, 10, 'd'], [-1603, 10, 'e']].flatMap(([z, n, r]) => Array.from({ length: n + 1 }, (_, i) => [-76 + 27 * i, z, r])).filter(([x, , r]) => r != 'a' || x < 70 || x > 95).concat([-1553, -1580, -1607, -1634].flatMap(z => [-606, -580, -554, -528].map(x => [x, z, 'w']))), MIDDLE = [66, -1520], QUAY = { x0: -96, x1: 312, z0: -1479, z1: -1436 }, HALL = [85, -1493], BERTH = [205, -1436];
/* the map's own buildings make way for these */
export const cityLand = (x, z) => x > -98 && x < 322 && z > -1628 && z < -1430 || x > -628 && x < -510 && z > -1652 && z < -1538;
/* what goes up. m is how it's drawn, h how high, p how many people it brings, t how long it takes, and in which rows it likes to be */
export const KIND = {
  ware: { n: 'Warehouse', m: 'c_ware', h: 17, p: 60, t: 50, at: 'ab' }, house: { n: 'Terrace', m: 'c_house', h: 12, p: 240, t: 40, at: 'edc' }, shop: { n: 'Market', m: 'c_shop', h: 13, p: 90, t: 45, at: 'ab' }, hotel: { n: 'Hotel', m: 'c_hotel', h: 34, p: 500, t: 80, at: 'ab' }, office: { n: 'House', m: 'c_office', h: 53, p: 900, t: 90, at: 'bc' },
  slab: { n: 'Court', m: 'c_slab', h: 49, p: 1100, t: 80, at: 'cbe' }, block: { n: 'Heights', m: 'c_block', h: 66, p: 1300, t: 90, at: 'cdw' }, glass: { n: 'Tower', m: 'c_glass', h: 120, p: 2600, t: 110, at: 'dwe' }, twist: { n: 'Building', m: 'c_twist', h: 95, p: 2200, t: 100, at: 'dwc' }, spire: { n: 'Spire', m: 'city3a', h: 230, p: 9000, t: 150, at: 'we' }, garden: { n: 'Gardens', m: 'c_garden', h: 60, p: 3000, t: 110, at: 'bcd' } };
/* what each kind of ship brings, one after another. Only every third small boat brings anything */
const BRINGS = [['shop', 'house'], ['house', 'shop'], ['shop', 'ware', 'house'], ['ware', 'house'], ['house', 'house', 'shop'], ['ware', 'office', 'slab'], ['hotel', 'slab', 'office'], ['block', 'ware', 'slab'], ['office', 'block'], ['twist', 'slab', 'office'], ['hotel', 'glass', 'slab', 'block'], ['garden', 'slab'], ['twist', 'garden'], ['garden', 'shop', 'slab'], ['garden', 'twist', 'house'], ['garden', 'glass'], ['spire', 'garden', 'twist']], SMALL = 3, brings = (k, n) => BRINGS[k][(k > SMALL ? n : n / 3 | 0) % BRINGS[k].length];
const OLD = [[0, 'ware'], [2, 'ware'], [3, 'house'], [7, 'ware'], [9, 'ware'], [12, 'house'], [15, 'shop'], [18, 'house'], [24, 'ware'], [30, 'house'], [36, 'house'], [43, 'house'], [46, 'house'], [52, 'house'], [57, 'house'], [60, 'house']];
/* where the next one goes: the nearest free plot to the ferry that it likes. When those are full, something smaller comes down, or the oldest of its own kind */
function plot(m, k) { const at = KIND[k].at, near = i => Math.hypot(LOTS[i][0] - MIDDLE[0], LOTS[i][1] - MIDDLE[1]) + at.indexOf(LOTS[i][2]) * 45, used = new Set(m.b.map(b => b[0])), like = LOTS.map((_, i) => i).filter(i => at.includes(LOTS[i][2])), free = like.filter(i => !used.has(i)).sort((a, b) => near(a) - near(b)); if (free.length) return free[0]; const on = m.b.filter(b => like.includes(b[0])), small = on.filter(b => KIND[b[1]].h < KIND[k].h).sort((a, b) => KIND[a[1]].h - KIND[b[1]].h)[0] || on.find(b => b[1] == k); return small ? small[0] : -1; }
function raise(m, k, name) { const i = plot(m, k); if (i < 0) return null; m.b = m.b.filter(b => b[0] != i); return { i, k, n: name, p: 0 }; }
/* ships launched before the city knew about them have already done their bit */
function begin() { const m = Object.assign(me(), { b: OLD.map(([i, k]) => [i, k, 0]), set: 1 }), R = registered(), T = []; S().built.forEach((n, k) => { const named = R.filter(e => e.k == k).slice(-n); for (let i = 0; i < n; i++) if (k > SMALL || i % 3 == 0) T.push([k, named[i]?.n, i]); }); for (const [k, n, i] of T.slice(-90)) { const u = raise(m, brings(k, i), n || 1); if (u) m.b.push([u.i, u.k, u.n]); } if (S().age > BIG || S().built[AT.lifter]) m.br = 1; else if (S().built[AT.container]) m.br = .5; if (m.br == 1) m.open = 1; }
const paid = G.hooks.paid; G.hooks.paid = j => { paid(j); const m = me(), r = j.res; if (!m?.set || !r) return; /* she calls there on her way out, unless she's staying with you */ if (!r.kept) m.call = { k: r.ship, n: r.name, t: -50 }; if (r.ship > SMALL || S().built[r.ship] % 3 == 1) m.q.push([r.ship, r.name, 50, Math.max(0, S().built[r.ship] - 1)]); /* a kind of ship nobody has seen before, or a new mark of one, gets fireworks */ const key = r.ship + '.' + (r.mk || 0); if (!m.seen.includes(key)) { m.seen.push(key); if (r.ship > SMALL) m.fw = r.name; } };
export const people = () => { const m = me(); return !m?.set ? 0 : 8000 + m.b.reduce((n, b) => n + KIND[b[1]].p, 0); }, /* the last part of each is the ship it's named after: 0 if it was always there, 1 if nobody wrote her name down */
  named = () => me()?.b.filter(b => b[2]?.length) || [], title = b => b[2] ? b[2].length ? `${b[2]} ${KIND[b[1]].n}` : `The ${KIND[b[1]].n.toLowerCase()}` : { ware: 'An old warehouse', house: 'Old houses', shop: 'The old market' }[b[1]];
/* more people over there, more on each ferry */
G.hooks.crowd = () => Math.min(5, (people() - 9500) / 4500 | 0);

/* ---- the bridge ---- */
/* from the town on our side, over the houses and the river, and down into the city's hinterland. Up to 60 metres, so ships go under it */
const WAY = [[-540, 640], [-590, 470], [-640, 290], [-682, 110], [-704, -80], [-706, -300], [-692, -900], [-676, -1450], [-664, -1640], [-640, -1860], [-590, -2080]], HIGH = 60; let W = null; export const span = () => W ??= measure(curve(WAY, 6));
let U = null; const ends = () => U ??= (() => { const w = span(), at = z => { let d = 0; while (d < w.L && along(w, d)[1] > z) d += 2; return d; }; return { s: at(-110), t1: at(-480), t2: at(-1080), n: at(-1480), mid: at(-780) }; })();
export const marks = () => ends(), rise = d => { const e = ends(), L = span().L, s = v => v * v * (3 - 2 * v); return d < e.s ? 5 + (HIGH - 5) * s(clamp(d / e.s, 0, 1)) : d > e.n ? 6.4 + (HIGH - 6.4) * s(clamp((L - d) / (L - e.n), 0, 1)) : HIGH; };
/* where it stands on something: every fifty metres or so on the way up, and one either side of the towers. None on the railway */
let L_ = null; export const legs = () => L_ ??= (() => { const w = span(), e = ends(), A = [e.t1 - 300, e.t2 + 300], put = d => { for (let q = 0; q < 24; q += 6) { const [x, z] = along(w, d + q); if (!cleared(x, z, 12, 12)) { A.push(d + q); return; } } }; for (let d = 60; d < e.s + 20; d += 52) put(d); for (let d = e.n; d < w.L - 50; d += 52) put(d); return A; })();
/* a house in the way of a leg, or too tall for the road over it */
export function beneath(x, z, r = 0, h = 0) { if (x > -520 || x < -760) return false; const w = span(); for (let d = 0; d < w.L; d += 12) { const [a, b] = along(w, d), q = Math.hypot(a - x, b - z); if (q < r + 10 && rise(d) < h + 7) return true; } return legs().some(d => { const [a, b] = along(w, d); return Math.hypot(a - x, b - z) < r + 5; }); }
/* how far each part has got, 0 to 1, from how far the whole thing has */
export const parts = p => ({ piers: clamp(p / .2, 0, 1), towers: clamp((p - .14) / .26, 0, 1), cables: clamp((p - .4) / .1, 0, 1), deck: clamp((p - .5) / .5, 0, 1) });
function bridge(m, dt) { if (!(m.br > 0) && !S().built[AT.container]) return; if (m.br >= 1) { if (!m.open) { m.open = 1; m.fw = 'bridge'; G.EV.push(['bridge', 1]); } return; } if (!m.br) G.EV.push(['bridge', 0]); const was = m.br || 0, mine = S().built[AT.lifter] > 0, p = m.br < .5 ? 1 / 1500 : mine ? 1 / 1300 : 1 / 5000; m.br = Math.min(1, (m.br || 0) + dt * p); if (was < .5 && m.br >= .5) G.EV.push(['bridge', mine ? .6 : .5]); }
/* the deck goes across from our side, a section at a time. The lifting ship that works on it is your last one */
export const SECTIONS = 68;
export const lifter = () => { const m = me(); if (!m || !(m.br >= .5 && m.br < 1) || !S().built[AT.lifter]) return null; const e = registered().findLast(e => e.k == AT.lifter), x = ends(), n = parts(m.br).deck * SECTIONS, [px, pz] = along(span(), x.s + (n | 0) / SECTIONS * (x.n - x.s)); return { n: e?.n || SHIPS[AT.lifter].n, x: px + 34, z: clamp(pz, -1455, -250), at: pz, up: n % 1 }; };
const smooth = G.hooks.smooth; G.hooks.smooth = c => smooth(c) * (c.m && me()?.open ? 1.5 : 1);

/* ---- things that move ---- */
/* trams go along the front street and back, with a stop every so often. Where each one is comes from the clock, so nothing needs saving */
export const TRAM = { x0: -84, x1: 304, z: -1470, n: 3 }; const STOPS = 5, STAY = 7, V = 8, leg = (TRAM.x1 - TRAM.x0) / STOPS, HOP = leg / V + STAY, LOOP = HOP * STOPS * 2;
export const tram = i => { const t = (S().clk + i * LOOP / TRAM.n) % LOOP, h = t / HOP | 0, f = clamp((t % HOP) / (HOP - STAY), 0, 1), e = f * f * (3 - 2 * f), back = h >= STOPS, at = back ? STOPS * 2 - h - e : h + e; return { x: TRAM.x0 + at * leg, z: TRAM.z + (back ? 2.6 : -2.6), a: back ? Math.PI : 0, stop: f >= 1, to: back ? 'the west' : 'the east', near: Math.round(at) }; };
/* the wheel goes up once there are enough people to fill it */
export const wheel = () => (me()?.b.length || 0) >= 18;
/* cars, buses and lorries on the bridge, both ways */
export const CARS = 14, car = i => { const w = span(), L = w.L, d0 = (S().clk * 15 + i * 2 * L / CARS + (i * 97 % 40)) % (2 * L), way = d0 < L ? 1 : -1, d = way > 0 ? d0 : 2 * L - d0, [x, z, a] = along(w, d); return { d, way, x: x + Math.sin(a) * 3.2 * way, z: z + Math.cos(a) * 3.2 * way, a: way > 0 ? a : a + Math.PI, y: rise(d), k: i % 3, end: Math.min(d, L - d) }; };

/* the ship you've just sold, tied up at the quay to load. She comes in from the sea and goes back to it */
const STAY_ = 480, INTO = 45; export const caller = () => { const c = me()?.call; if (!c || c.t < 0) return null; const s = v => v * v * (3 - 2 * v), u = c.t < INTO ? 1 - s(c.t / INTO) : c.t > STAY_ - INTO ? s((c.t - STAY_ + INTO) / INTO) : 0; return { ...c, x: BERTH[0] + u * 620, z: BERTH[1] + SHIPS[c.k].B / 2 + 2 + u * 90, a: Math.PI - u * .12, in: u == 0 }; };

/* the city stays where it is when you move to a new yard */
const moved = G.hooks.moved; G.hooks.moved = old => { const m = old?.sys?.city; return { ...moved(old), ...(m?.set ? { city: { ...m, q: [], up: null, call: null, fw: 0, show: 0 } } : {}) }; };

/* ---- in words ---- */
const DOES = { ware: 'It’s full of what ships bring.', house: 'People who came for work live here, and some come over on the ferry.', shop: 'It sells fish, cloth and anything off a boat.', hotel: 'Passengers sleep here before they sail.', office: 'Shipping clerks work on every floor.', slab: 'Flats, with a view of your slip.', block: 'Flats and offices.', glass: 'Whoever’s at the top can see your cranes.', twist: 'It turns with the wind, a little.', spire: 'Forty thousand people live in it.', garden: 'A tower that’s mostly trees.' };
export function sights() { const m = me(), L = []; if (!m?.set) return L; m.b.forEach(b => { const [x, z] = LOTS[b[0]]; L.push({ id: 'city' + b[0], x, z, h: KIND[b[1]].h, ship: b[2] || '', n: title(b), t: `${b[2] ? b[2].length ? `It went up after ${b[2]} called here, so it has her name.` : 'It went up after one of your ships called here.' : 'It was here before your yard was.'} ${DOES[b[1]]}` }); });
  if (m.up) { const [x, z] = LOTS[m.up.i]; L.push({ id: 'city' + m.up.i, x, z, h: 20, n: `The ${m.up.n} ${KIND[m.up.k].n}`, t: `Going up now, ${Math.round(m.up.p * 100)}% done. It’ll be named after ${m.up.n}, which called here.` }); }
  for (let i = 0; i < TRAM.n; i++) { const t = tram(i); L.push({ id: 'tram' + i, x: t.x, z: t.z, h: 4, n: S().age ? `Tram ${i + 1}` : `Horse tram ${i + 1}`, t: t.stop ? `At a stop, on its way to ${t.to} end of the quay.` : `On its way to ${t.to} end of the quay.`, move: 1 }); }
  if (m.br > 0) L.push({ id: 'bridge', x: -700, z: -480, h: 90, n: 'The bridge', t: bridgeWords() }); const c = caller(); if (c) L.push({ id: 'call', x: c.x, z: c.z, h: 14, n: c.n, k: c.k, t: c.in ? 'Tied up at the city’s quay, taking on stores before her first voyage. You built her.' : c.t < INTO ? 'Coming in to the city’s quay for stores. You built her.' : 'Off to sea for the first time. You built her.', move: 1 }); const l = lifter(); if (l) L.push({ id: 'lifter', x: l.x, z: l.z, h: 20, n: l.n, t: 'Your lifting ship, putting the bridge’s deck in place a section at a time.', move: 1 }); return L; }
export const bridgeWords = () => { const m = me(), p = parts(m.br); return m.open ? 'Open. The merchant’s lorries come over it, and get to your yard half as fast again.' : m.br < .4 ? `The towers are ${Math.round(p.towers * 100)}% up.` : m.br < .5 ? 'They’re spinning the cables.' : `The deck is ${Math.round(p.deck * 100)}% across. ${S().built[AT.lifter] ? 'Your lifting ship is bringing it.' : 'It’s slow going without a lifting ship. Build one and she’ll do it four times as fast.'}`; };
export const cityWords = () => { const m = me(), n = named().length; return `${people().toLocaleString('en-GB')} people. ${n ? `${n} ${n > 1 ? 'buildings have' : 'building has'} the name of a ship you built.` : 'Nothing there has your ships’ names on it yet.'}`; };

/* ---- a step ---- */
G.systems.push({ id: 'city', fresh: () => ({ b: [], q: [], up: null, call: null, br: 0, open: 0, seen: [], fw: 0, show: 0 }), step(dt, m) { if (!m.set) { begin(); for (const e of registered()) { const k = e.k + '.' + (e.m || 0); if (!m.seen.includes(k)) m.seen.push(k); } }
  const c = m.call; if (c && ((c.t += dt) > STAY_ || G.S.sys.line?.ship?.n == c.n)) m.call = null; for (const q of m.q) q[2] -= dt; if (!m.up && m.q.length && m.q[0][2] <= 0) { const [k, n, , i] = m.q.shift(); m.up = raise(m, brings(k, i), n); if (m.up) G.EV.push(['raise', n, m.up.k]); }
  if (m.up && (m.up.p += dt / KIND[m.up.k].t * (1 + Math.min(2, m.q.length * .5))) >= 1) { m.b.push([m.up.i, m.up.k, m.up.n]); m.up = null; }
  bridge(m, dt); /* fireworks wait for dark */ const t = clock(); if (m.fw && t > 21 && t < 22.5) { G.EV.push(['fireworks', m.fw]); m.fw = 0; m.show = 40; } if (m.show > 0) m.show -= dt; } });
