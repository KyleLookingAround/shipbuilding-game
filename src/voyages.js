/* Your own ships at sea, and what they bring home. Each sails in, drops anchor, pays and goes out again.
   Send one for timber, steel or parts and three hands row out to meet her, load what she's brought, row it up the creek and carry it to the pile. Send one for passengers and they come ashore for the day.
   There's one boat. A ship that gets no boat, or finds the pile full, sells her cargo elsewhere and pays in full. */
import * as G from './core.js'; import { AT, CLEAN, GOODS, SHIPS } from './content.js'; import { LAYOUT as L } from './layout.js'; import { GUESTS, along, curve, land, measure, need, pay, unit } from './goods.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S, me = () => S().sys.voyages, ease = x => (x = Math.max(0, Math.min(1, x)), x * x * (3 - 2 * x));

/* ---- at sea ---- */
export const LANES = [-206, -235, -264, -306, -352, -400, -450, -500], anchor = i => -10 + i * 53 % 130, span = i => 96 + i % 5 * 13; G.hooks.passage = span;
/* the lanes aren't straight. In the west they swing north to keep off the shore: south of the island, then the inner four under the bridge's side span and the others through the middle. In the east they leave room for the tide turbines */
const BENDS = [[-1500, -570, -600, -630, -660, -715, -750, -785, -825], [-1100, -545, -575, -605, -635, -690, -725, -760, -800], [-703, -338, -368, -398, -430, -532, -565, -600, -640], [-330, -225, -252, -279, -310, -345, -384, -416, -446], [-40, ...LANES], [200, ...LANES], [430, -240, -267, -294, -326, -362, -405, -452, -500], [1600, -240, -267, -294, -326, -362, -405, -452, -500]];
const knot = (n, i) => { const j = Math.max(0, Math.min(6, Math.floor(i))); return BENDS[n][j + 1] + (BENDS[n][j + 2] - BENDS[n][j + 1]) * (i - j); }, slope = (n, i) => (knot(n + 1, i) - knot(n, i)) / (BENDS[n + 1][0] - BENDS[n][0]), lean = (n, i) => { if (!n || n == BENDS.length - 1) return 0; const a = slope(n - 1, i), b = slope(n, i); return a * b <= 0 ? 0 : 2 * a * b / (a + b); };
/* how far across the river lane i is at x, and which way a ship going east along it points. i can be between two lanes */
export const course = (i, x) => { x = Math.max(-1500, Math.min(1599, x)); let n = 0; while (x >= BENDS[n + 1][0]) n++; const h = BENDS[n + 1][0] - BENDS[n][0], t = (x - BENDS[n][0]) / h, a = knot(n, i), b = knot(n + 1, i), p = lean(n, i) * h, q = lean(n + 1, i) * h, z = a * (1 + 2 * t) * (1 - t) ** 2 + p * t * (1 - t) ** 2 + b * t * t * (3 - 2 * t) + q * t * t * (t - 1), d = (6 * t * (t - 1) * (a - b) + p * (1 - t) * (1 - 3 * t) + q * t * (3 * t - 2)) / h; return [z, Math.atan2(-d, 1)]; };
/* which lane something off the yard at z is in, counting the gaps between */
export const inLane = z => { let j = 0; while (j < 6 && LANES[j + 1] > z) j++; return j + (LANES[j] - z) / (LANES[j] - LANES[j + 1]); };
/* where one of them is in her lane: in from the west, at anchor, then out to sea */
export const sailed = (f, i) => { const t = (f.t || 0) / span(i), X = anchor(i); return t < .42 ? X - 1150 * (1 - t / .42) ** 2 : t < .52 ? X : X + 1250 * ((t - .52) / .48) ** 2; };
const MOUTH = -378, clear = () => { const q = S().quay; return !(G.calling(q) || G.atSea(q)); };
/* everyone keeps out of the way of a ship on trials: they slow down before they reach her, then make up the time */
function pace(f, i, T, dt) { const stop = T * .42 * (1 - Math.sqrt((anchor(i) - MOUTH) / 1150)), v = f.v ?? 1, to = !clear() && f.t < stop ? Math.min(1, (stop - f.t) / 5) : (f.lag > 0 ? 1.5 : 1) * (f.t < T * .42 ? G.hooks.going(f) : 1); f.v = to < v ? to : Math.min(to, v + dt * .4); f.lag = Math.max(0, (f.lag || 0) + ((f.t < T * .42 ? G.hooks.going(f) : 1) - f.v) * dt); return f.v * dt; }
/* in words, for her panel */
export const sailing = (f, i) => { const u = f.t / span(i); return f.due ? 'Waiting for your dry dock.' : f.sea != null || f.held ? G.hooks.doing(f) : u < .42 ? f.pil ? 'Coming home, with a pilot aboard.' : 'Coming home up the river.' : u < .52 ? 'At anchor, being paid off.' : 'Outward bound.'; };
/* what a ship can be sent for */
export const folk = f => !!SHIPS[f.ship].beds, ways = f => folk(f) ? ['', 'folk'] : f.ship >= AT.cargo ? ['', 'timber', 'plate', 'engine', ...S().age >= CLEAN ? ['chip'] : []] : [''];
/* she pays half the merchant's price for what she lands */
export const LOADS = 8, fare = f => G.voyage(f) * G.hooks.fare(f), loads = (f, g = f.way) => !g || g == 'folk' ? 0 : Math.max(1, Math.min(LOADS + G.hooks.tow(), Math.floor(fare(f) * .8 / (unit(g) * .5)))), takes = (f, g = f.way) => fare(f) - loads(f, g) * (g && g != 'folk' ? unit(g) * .5 : 0);
/* is one of your ships bringing this in? Then the merchant only fills the gaps */
export const bringing = g => S().fleet.some(f => f.way == g && !f.away), ashore = g => { const m = me(); return m && m.g == g && m.s == 'land' ? m.n + m.h : 0; };
const key = f => f.name + '|' + f.ship;
function sail(m, dt) { S().fleet.forEach((f, i) => { if (f.away) return; const T = span(i), met = m.f == key(f) && (m.s == 'out' || m.s == 'load'); f.t ??= i * 17 % 80; if (f.sea != null) { if (G.hooks.leg(f, dt)) return; f.sea = null; f.t = 0; f.paid = 0; weather(f); if (f.away) return; } /* in a gale she may stay at anchor. She looks again every second */ if (f.t >= T * .5 && f.t < T * .52 && (f.look = (f.look || 0) - dt) <= 0) f.look = G.hooks.stay(f, T * .48) ? 1 : -.01; if (!(met && f.t >= T * .48) && !(f.t >= T * .5 && f.look > 0)) f.t += pace(f, i, T, dt); if (f.t > T * .52) f.look = 0; if (f.t > T * .42 && !f.paid) { f.paid = 1; f.trips = (f.trips || 0) + 1; G.money(met ? takes(f, m.g) : fare(f), 'ship:' + i, f.name); G.hooks.docked(f, i); f.won = 0; } if (S().sys.goods.rough > .6 && f.sea == null) f.blown = 1; if (f.t > T) { G.hooks.depart(f); if (f.sea == null) weather(f); } }); }

/* ---- rust ---- */
/* every voyage wears her a little, and a gale wears her more. Past TIRED she's due in your dry dock, which is kept free for her. Until it is, she goes on working. Each refit leaves some rust behind, so after a few there's no saving her */
export const TIRED = .6, REFITS = 4, old = f => (f.refits || 0) >= REFITS;
function weather(f) { f.wear = Math.min(1, (f.wear || 0) + .025 + (f.blown ? .03 : 0)); f.blown = 0; if (f.wear >= TIRED && !old(f) && S().pl.dock && !S().dock && !S().fleet.some(o => o.due)) f.due = f.away = 1; }
G.hooks.refit = () => S().fleet.find(f => f.due); G.hooks.booked = () => S().fleet.some(f => f.wear >= TIRED - .03 && !old(f)); G.hooks.refitted = f => { f.refits = (f.refits || 0) + 1; f.wear = f.refits * .1; f.due = 0; f.t = 0; f.paid = 0; f.sea = null; };

/* ---- the boat ---- */
/* the steps go down the creek wall, half a metre for every metre along */
export const STEPS = { x: -66.25, z: -16, n: 11 }, level = () => G.level(), V = 9;
const stair = z => z > STEPS.z ? 0 : (z - STEPS.z) * .5, off = () => STEPS.z + (level() + .5) * 2, TOP = [[-66.2, -15.6], [-64, -13.5], [-64, -6]], REST = [[-63.2, -19.5], [-61.6, -18.6], [-62.2, -21]], SEAT = [[-2.6, 0], [.2, 0], [1.9, 0]];
const PATH = []; export const lane = i => PATH[i] ??= measure(curve([...L.boats.hands, [anchor(i) - 30, LANES[i] + 24], [anchor(i) + 6, LANES[i] + 15]], 3));
/* where she is and which way she points. She backs down the creek and swings round in open water */
export function boatAt() { const m = me(), w = lane(m.i), [x, z, a] = along(w, m.d); return [x, z, a + Math.PI * (m.s == 'out' ? 1 - ease((m.d - 34) / 34) : m.s == 'load' ? ease(m.t / 5) : 1)]; }
const hands = [0, 1, 2].map(i => ({ id: 8050 + i, role: 'crew', look: i, mine: 1, x: 0, z: 0, h: 0, hold: 0, st: 0, carry: null })), ITEM = { timber: 'plank', plate: 'plate', engine: 'pipe', chip: 'box' }, say = (g, s, t = 2.2) => { g.say = s; g.st = t; };
/* walk along a list of points, up and down the steps */
function walk(g, dt, v = 4.6) { let d = v * dt; while (d > 0 && g.path.length) { const [x, z] = g.path[0], m = Math.hypot(x - g.x, z - g.z); if (m <= d) { g.x = x; g.z = z; d -= m; g.path.shift(); } else { g.x += (x - g.x) / m * d; g.z += (z - g.z) / m * d; d = 0; } } g.h = g.x < -65.4 && g.z > -40 && g.z < STEPS.z ? Math.max(stair(g.z), level() + .3) : 0; return !g.path.length; }
const seat = i => { const [x, z, a] = boatAt(), [u, w] = SEAT[i]; return [x + Math.cos(a) * u + Math.sin(a) * w, z - Math.sin(a) * u + Math.cos(a) * w]; };
const aboard = (g, i, dt) => { [g.x, g.z] = seat(i); g.h = level() + .28; g.out = 1; g.path = []; const a = boatAt()[2], way = i ? 1 : -1; g.face = Math.atan2(way * Math.cos(a), -way * Math.sin(a)); g.work = i > 0 && (me().s == 'out' || me().s == 'back'); g.t = 'row'; }, stand = g => { g.out = 0; g.work = false; };
const spot = g => { const [x, z] = L.piles['yard:' + g], n = Math.hypot(x + 64, z + 6); return [x + (-64 - x) / n * 3, z + (-6 - z) / n * 3]; };
function crew(m, dt) { const on = m.on; if (!on) { for (const g of hands) { const i = GUESTS.indexOf(g); if (i >= 0) GUESTS.splice(i, 1); } return; }
  hands.forEach((g, i) => { if (!GUESTS.includes(g)) { [g.x, g.z] = REST[i]; g.h = 0; g.v = null; g.carry = null; g.path = []; g.s = 'rest'; stand(g); GUESTS.push(g); if (m.s == 'land' && m.h > 0) { m.n += m.h; m.h = 0; } } if (g.st > 0 && (g.st -= dt) <= 0) g.say = null; g.path ??= [];
    if (m.s == 'out' || m.s == 'load' || m.s == 'back') { g.s = 'boat'; g.carry = null; aboard(g, i, dt); return; }
    if (m.s == 'call') { if (g.s != 'boat') { if (g.s != 'board') { g.s = 'board'; stand(g); g.path = [TOP[1], TOP[0], [STEPS.x, off()]]; } if (walk(g, dt)) g.s = 'boat'; } else aboard(g, i, dt); return; }
    if (m.s == 'land') { if (g.s == 'boat' || g.s == 'rest' || g.s == 'board') { stand(g); if (g.wait > 0) { g.wait -= dt; aboard(g, i, dt); return; } if (m.n > 0) { m.n--; m.h++; g.carry = ITEM[m.g]; const p = spot(m.g); [g.x, g.z] = [STEPS.x, off()]; g.path = [...TOP, ...G.route(TOP[2], p, i * .5 - .5).map(q => [q[0], q[1]])]; g.s = 'up'; } else { g.s = 'done'; g.path = [[STEPS.x, off()], TOP[0], REST[i]]; } }
      else if (g.s == 'up') { if (walk(g, dt)) { g.carry = null; m.h--; land(m.g, 1); if (R() < .3) say(g, pick(['That’s heavy', 'Where d’you want it?', 'More where that came from'])); g.path = [...G.route([g.x, g.z], TOP[2], .5 - i * .5).map(q => [q[0], q[1]]), TOP[1], ...m.n > 0 ? [TOP[0], [STEPS.x, off()]] : [REST[i]]]; g.s = 'down'; } }
      else if (g.s == 'down') { if (walk(g, dt)) g.s = m.n > 0 ? 'boat' : 'done'; } else if (g.s == 'done') { stand(g); walk(g, dt); } return; }
    if (g.s != 'rest') { stand(g); g.s = 'rest'; g.path = g.h < -.1 ? [TOP[0], REST[i]] : [REST[i]]; } if (walk(g, dt) && !g.say && R() < dt * .012) say(g, pick(['Quiet today', 'Any sign of her?', 'Tide’s turning', 'Good weather for it'])); }); }
/* the next ship to meet: on her way in, with something you've room for */
function next() { const F = S().fleet, m = S().sys.goods; if (m.rough > .15) return -1; return F.findIndex((f, i) => { if (!f.way || f.away || i > 7) return false; const T = span(i); if (f.sea != null || f.t < T * .1 || f.t > T * .34) return false; if (f.way == 'folk') return trippers.length < 5; const w = need(f.way); return !!w && w.have + 2 <= w.like; }); }
function row(m, dt) { const F = S().fleet; m.on ||= F.some(f => f.way); if (m.on && m.s == 'home' && !F.some(f => f.way)) m.on = false; const i = F.findIndex(f => key(f) == m.f), f = F[i], w = lane(m.i);
  if (m.s == 'home') { m.d = 0; if (!m.on) return; const n = next(); if (n >= 0) Object.assign(m, { s: 'call', f: key(F[n]), i: n, g: F[n].way, n: 0, h: 0, t: 0 }); }
  else if (m.s == 'call') { m.t += dt; if (hands.every(g => g.s == 'boat')) { m.s = 'out'; m.t = 0; } else if (m.t > 30) m.s = 'home'; }
  else if (m.s == 'out') { m.d += V * dt * Math.min(1, .3 + m.d / 25); if (m.d >= w.L) { m.d = w.L; m.s = 'load'; m.t = 0; } }
  else if (m.s == 'load') { if (!f || f.away || f.t > span(i) * .6) { m.t += dt; if (m.t > 5) m.s = 'back'; } else if (f.t >= span(i) * .42) { m.t += dt; const want = m.g == 'folk' ? 4 : loads(f, m.g); if (m.t > 5 + m.n * 1.1) { if (m.n < want) m.n++; else m.s = 'back'; } } }
  else if (m.s == 'back') { m.d -= V * .9 * dt * Math.min(1, .3 + m.d / 20); if (m.d <= .05) { m.d = 0; m.t = 0; if (m.g == 'folk') { while (m.n > 0) { m.n--; trip(m.n); } } m.s = 'land'; m.h = 0; hands.forEach((g, i) => g.wait = .4 + i * 1.6); } }
  else if (m.s == 'land' && m.n <= 0 && m.h <= 0) { m.s = 'home'; m.f = null; m.g = null; } }

/* ---- passengers: up the steps, a walk to something of yours, then home by the bridge ---- */
const trippers = [], SEE = { pub: [38, 131], fish: [-84, 83], museum: [-111, 44], relics: [-181, 92] }, LOOK = [[-52, -9.5], [-24, -4], [8, -4], [-47, 40]];
function trip(i) { const p = S().pl, K = Object.keys(SEE).filter(k => p[k] && !(k == 'museum' && p.relics)), k = i % 4 && K.length ? pick(K) : null, to = k ? [SEE[k][0] + R() * 4 - 2, SEE[k][1] + R() * 3] : pick(LOOK), g = { id: 9100 + (R() * 800 | 0), role: 'guest', mine: 1, k, x: STEPS.x, z: off() - .8 * i, h: level() + .3, look: R() * 4 | 0, hold: 0, st: 0, carry: null, s: 'go', w: i * 1.4 };
  const via = k == 'museum' ? SEE.fish : to; g.path = [...TOP, ...G.route(TOP[2], via, R() - .5).map(q => [q[0], q[1]])]; if (k == 'museum') g.path.push([-115, 84], [-115, 60], [-111, 44]); g.back = [...g.path.slice(3).reverse(), [-70, -4.7], [-138, -4.7]]; trippers.push(g); GUESTS.push(g); }
function visit(dt) { for (let i = trippers.length; i--;) { const g = trippers[i]; if (g.st > 0 && (g.st -= dt) <= 0) g.say = null; if (g.w > 0) { g.w -= dt; continue; } if (g.s == 'go') { if (walk(g, dt, 4.2)) { g.s = 'see'; g.hold = 8 + R() * 8; if (g.k) { if (g.k != 'relics') G.money(pay(.01), g.k, g.k == 'pub' ? 'A round' : g.k == 'fish' ? 'Fish supper' : 'Ticket'); } else if (R() < .5) say(g, pick(['Look at the size of it', 'My aunt sailed in one of those', 'Is that the ship?']), 3); } } else if (g.s == 'see') { if ((g.hold -= dt) <= 0) { g.s = 'home'; g.path = g.back; } } else if (walk(g, dt, 4.2) || !GUESTS.includes(g)) { trippers.splice(i, 1); const q = GUESTS.indexOf(g); if (q >= 0) GUESTS.splice(q, 1); } } }

let yard = null; G.systems.push({ id: 'voyages', fresh: () => ({ on: false, s: 'home', d: 0, i: 0, f: null, g: null, n: 0, h: 0, t: 0 }), step(dt, m) { if (yard != S()) { yard = S(); for (const g of [...hands, ...trippers.splice(0)]) { const i = GUESTS.indexOf(g); if (i >= 0) GUESTS.splice(i, 1); } } sail(m, dt); row(m, dt); crew(m, dt); visit(dt); } });
