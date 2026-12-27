/* Jobs on the river. Any ship you build can stay and work here instead of being sold: the rowing boats are for hire, the dinghies teach people to sail, the fishing boats fish.
   Each is a real boat with somewhere to lie and somewhere to go, and what it does for you happens when it gets there. What each kind does, in words, is TASKS in content.js.
   m.on holds them, m.plan the kinds you've asked the yard to build next. They rust, come in for a refit and wear out, and while one's away nobody does her job. river.js draws them. */
import * as G from './core.js'; import { AT, SHIPS, TASKS } from './content.js'; import { GUESTS, pay } from './goods.js'; import { REFITS, TIRED, boatAt, level } from './voyages.js'; import { LANDING, blocked, comeOff, crossing, helm, ply, pose } from './wide.js'; import { make, say, show } from './stages.js'; import { LEN, clock } from './day.js'; import { open as asking } from './orders.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S, me = () => G.S?.sys.tasks, HALF = Math.PI / 2, TAU = Math.PI * 2, stormy = () => S().sys.goods.rough > .1 || S().sys.goods.gale > 0;
export const task = k => TASKS[SHIPS[k].id], all = k => me()?.on.filter(b => b.ship == k) || [];
/* ones that are here to do it, and not in the dry dock */
export const busy = k => all(k).filter(b => !b.away);
const coming = k => [S().job, S().two, S().quay].filter(j => j?.task && j.ship == k && j.gone == null).length, planned = k => me().plan.filter(q => q == k).length;
/* is there work for one more, and somewhere for her to do it? */
export const lacks = k => { const t = task(k); return t?.at && !S().pl[t.at] ? t.at : null; }, full = k => all(k).length + coming(k) + planned(k) >= (task(k)?.most || 0);

/* ---- where they lie ---- */
/* a landing stage off the quay by the creek for the boats that are for hire, and a boat harbour on the empty side of the headland for the rest */
export const FLOAT = [-88, -49.6], JETTY = [-228, -62], WALL = 1.424;
const BERTH = { rowing: [[-92, -55.1, HALF], [-88.4, -55.1, HALF], [-84.8, -55.1, HALF]], dinghy: [0, 1, 2, 3].map(i => [-211.2 - i * 3.7, -54.6, -HALF]), fishing: [[-221, -67.7, Math.PI], [-243, -67.7, Math.PI], [-243, -56.3, Math.PI]], tug: [[-208.4, -90, WALL], [-204.2, -121, WALL]] };
const nth = b => all(b.ship).indexOf(b), berth = b => { const L = BERTH[SHIPS[b.ship].id]; return L && L[nth(b) % L.length]; };
/* in and out of the harbour: round the end of the headland, and clear of the pier */
const GATE = [[-226, -112], [-223, -166], [-196, -200]], inside = b => b.x < -192 && b.z > -190, STEPS = [[-78.5, -8], [-78.5, -41], [-83, -42.6], [-83, -49.4]], QUAY = [[-150, -7], [-176, -14], [-203, -46], [-206.5, -61]];
/* the way there, a point at a time */
const plot = (b, P, dock) => { const L = [], small = b.ship == AT.rowing; if (dock) { if (!inside(b) && !small) { if (b.x > -60 && b.z > -150) L.push([Math.min(b.x, 0) - 20, -150]); if (b.x > -130) L.push([-124, -214]); L.push(...[...GATE].reverse()); } } else if (inside(b)) L.push(...GATE); b.way = [...L, ...P]; return b; };
/* the first of a kind leads and the others hang back, so they don't sail through each other */ const hang = b => all(b.ship).slice(0, nth(b)).some(o => !o.away && !(o.s == 'home' && o.in) && Math.hypot(o.x - b.x, o.z - b.z) < SHIPS[b.ship].L * 1.2 + 9);
function on(b, V, dt) { if (!b.way?.length) { b.v = 0; return true; } if (b.ship < 4 && hang(b)) V *= .25; const q = b.v > .5 && (b.stop || 0) < 25 && blocked(b.x + Math.cos(b.a) * 34, b.z - Math.sin(b.a) * 34, 6) && !blocked(b.x, b.z, 6); b.stop = q ? (b.stop || 0) + dt : Math.max(0, (b.stop || 0) - dt * .3);
  const [x, z] = b.way[0], d = helm(b, x, z, q ? .6 : V, dt); if (d < (b.way.length > 1 ? 16 : 2.2)) b.way.shift(); return !b.way.length; }
/* back to her own berth, and turned the right way in it. True when she's there */
function home(b, V, dt) { const q = berth(b); if (b.s != 'home') { b.s = 'home'; plot(b, [[q[0], q[1] - (q[1] < -60 ? 9 : 0)], [q[0], q[1]]], 1); b.in = 0; } if (!b.in) { if (on(b, V, dt)) b.in = 1; return false; }
  let e = (q[2] - b.a) % (Math.PI * 2); e = e > Math.PI ? e - Math.PI * 2 : e < -Math.PI ? e + Math.PI * 2 : e; b.a += Math.max(-dt * .5, Math.min(dt * .5, e)); b.v = 0; b.x += (q[0] - b.x) * Math.min(1, dt); b.z += (q[1] - b.z) * Math.min(1, dt); return Math.abs(e) < .05; }

/* ---- the people who go out in them ---- */
const folk = new Map(), LINES = { crew: ['Morning', 'Mind the ropes', 'Fair weather for it'], home: ['Good catch', 'Heavy, this', 'Who wants cod?'], sail: ['We went right over!', 'I steered', 'Can we go again?'], hire: ['My arms ache', 'Lovely out there', 'We saw a seal'] };
const road = (a, b, more) => [...G.route(a, b, R() - .5).map(q => [q[0], q[1]]), ...more];
/* a list of points to walk along. True at the end of it */
function tread(g, dt, v = 4.3) { if (g.st > 0 && (g.st -= dt) <= 0) g.say = null; if (g.w > 0) { g.w -= dt; return false; } let d = v * dt; while (d > 0 && g.path.length) { const [x, z] = g.path[0], m = Math.hypot(x - g.x, z - g.z); if (m <= d) { g.x = x; g.z = z; d -= m; g.path.shift(); } else { g.x += (x - g.x) / m * d; g.z += (z - g.z) / m * d; d = 0; } } g.h = g.z < -42.8 && g.x > -110 ? Math.min(1, (-42.8 - g.z) / 6) * (level() + .55) : 0; return !g.path.length; }
/* the people who belong to a boat, made again when a game is opened. They come from the village and go back to it */
const FROM = [-66, 86], team = (b, n, role) => { let L = folk.get(b.id); if (!L) folk.set(b.id, L = Array.from({ length: n }, (_, i) => Object.assign(make(8300 + b.id % 60 * 4 + i, role, b.id + i, ...FROM), { s: 'off', path: [] }))); return L; };
const call = (b, L, to) => L.forEach((g, i) => { if (g.s == 'off') { [g.x, g.z] = FROM; g.x += i; g.v = null; g.w = i * 1.6; g.carry = null; g.path = road(FROM, to[0], to.slice(1)); g.s = 'down'; show(g, true); } });
const leave = (g, to) => { [g.x, g.z] = to.at(-1); g.v = null; g.path = [...to.slice(1).reverse(), ...road(to[0], FROM, [])]; g.s = 'home'; show(g, true); };
/* on the way down until they're all aboard, then out of sight. True when everyone is */
const board = (L, dt) => { for (const g of L) if (g.s == 'down' && tread(g, dt)) { g.s = 'aboard'; show(g, false); } return L.every(g => g.s == 'aboard'); };
const away = (L, dt) => { for (const g of L) if (g.s == 'home' && tread(g, dt)) { g.s = 'off'; show(g, false); } };
const JET = b => [[-140, -4.7], ...QUAY, [berth(b)[0], -62]], HIRE = [[-70, -4.7], ...STEPS, [FLOAT[0], -50.6]];

/* ---- what each kind does ---- */
const DAWN = 5.5, NOON = 12.4, HOLD = 12, GROUNDS = [[60, -555], [330, -600], [-70, -700]], LAP = [[-204, -184], [-110, -193], [-20, -195], [52, -193], [-20, -199], [-110, -200]], PULL = [[[-86, -76], [-84, -116], [-62, -128], [-72, -96]], [[-90, -80], [-88, -124], [-94, -178], [-70, -150]], [[-82, -78], [-66, -112], [-84, -140], [-90, -100]]];
/* the fish: they come back by themselves, faster when the water's clean and there's a reef, and every boat takes some */
export const shoal = () => me()?.fish ?? 1;
/* how many races there have been, and whether there's one on. river.js draws it */
const today = () => S().sys.day.n + (clock() < 6.5 ? 1 : 0); export const raceDay = () => today() % 3 == 1;
const DO = {
  /* someone comes down from the village, takes her out and brings her back. When the hands go out to a ship she goes with them, and brings back some of what's landed */
  rowing(b, dt, m) { const L = team(b, 1, 'guest'), t = clock(), h = S().sys.voyages, i = nth(b), g = L[0]; away(L, dt);
    if (b.s == 'tow') { const [x, z, a] = boatAt(), far = 10 + i * 7; if (h.s == 'home' || h.s == 'land' || h.g == 'folk' || (h.s == 'back' && z > -100)) { home(b, 5, dt); return; } const X = x - Math.cos(a) * far * (h.s == 'load' ? 0 : 1) + (h.s == 'load' ? far * .9 : 0), Z = Math.min(-66, z + Math.sin(a) * far * (h.s == 'load' ? 0 : 1)); helm(b, X, Z, 10.5, dt); return; }
    if (b.s == 'out') { if (on(b, 3.6, dt) || stormy()) { b.back = 1; home(b, 4, dt); } return; }
    if (!home(b, 4, dt)) return;
    if (b.back) { b.back = 0; b.trips++; G.money(pay(.006), 'task:' + b.id, 'Boat hire'); if (g.s == 'aboard' || g.s == 'off') leave(g, HIRE); if (R() < .4) say(g, pick(LINES.hire)); return; }
    if (h.s == 'out' && h.g != 'folk' && g.s != 'down') { b.s = 'tow'; if (g.s == 'aboard') { leave(g, HIRE); } return; }
    if (g.s == 'down' || g.s == 'aboard') { if (board(L, dt)) { if (stormy()) { leave(g, HIRE); return; } b.way = PULL[i % 3].slice(); if (R() < .5) b.way.reverse(); b.s = 'out'; } return; }
    if (g.s == 'off' && t > 9.5 && t < 17 && !stormy() && (b.w = (b.w ?? 10 + i * 25) - dt) <= 0) { b.w = 25 + R() * 60; call(b, L, HIRE); } },
  /* a youngster from the village in each, up and down in front of the yard. On race days they're out at the marks instead */
  dinghy(b, dt, m) { const L = team(b, 1, 'guest'), t = clock(), g = L[0], day = today(); away(L, dt);
    if (b.s == 'race') { if (t > 17 || t < 8 || stormy()) { b.x = -90; b.z = -560; b.trips++; b.done = day; b.s = 'over'; if (R() < .3) { S().ins++; G.EV.push(['won', b.name]); } home(b, 7, dt); } return; }
    if (b.s == 'out') { const V = 4.4 + 3.4 * S().sys.goods.wind; if (on(b, V * (raceDay() ? 1.4 : 1), dt)) { if (raceDay() && b.to && t < 15 && !stormy()) { b.s = 'race'; b.to = 0; return; } if (t > 15 || stormy() || t < 7) { b.done = day; home(b, V, dt); } else b.way = LAP.slice(); } return; }
    if (!home(b, 5, dt)) return;
    if (g.s == 'aboard' || (b.done == day && b.got != day)) { if (b.done == day && b.got != day) { b.got = day; b.trips++; leave(g, JET(b)); if (R() < .6) say(g, pick(LINES.sail)); if (!raceDay()) taught(m); return; } }
    if (g.s == 'down' || g.s == 'aboard') { if (board(L, dt)) { if (stormy()) { leave(g, JET(b)); return; } b.s = 'out'; b.to = raceDay() ? 1 : 0; plot(b, b.to ? [[-150, -330], [-120, -560]] : LAP.slice()); } return; }
    if (g.s == 'off' && t > 7.6 && t < 12 && b.done != day && !stormy()) call(b, L, JET(b)); },
  /* out at dawn, home after noon. The crew carry the boxes up to the market themselves */
  fishing(b, dt, m) { const L = team(b, 3, 'crew'), t = clock(), day = today(), i = nth(b); 
    for (const g of L) if (g.s == 'home' && tread(g, dt, g.carry ? 4 : 4.4)) { if (g.carry) { sold(b, g.n); g.carry = null; g.n = 0; } g.s = 'off'; show(g, false); }
    if (b.s == 'out') { if (on(b, 11, dt)) { b.s = 'fish'; b.r = 0; } else if (stormy()) home(b, 13, dt); return; }
    if (b.s == 'fish') { b.r += dt * .06; const [x, z] = GROUNDS[i % 3]; helm(b, x + Math.cos(b.r) * 42, z - Math.sin(b.r) * 34, 3.4, dt); b.n = Math.min(HOLD, (b.n || 0) + dt * .085 * shoal() * (1 - .4 * b.wear) * (S().pl.reef ? 1.3 : 1)); if (t > NOON || t < 4 || stormy()) home(b, 11, dt); return; }
    if (!home(b, 11, dt)) return;
    if (b.n >= 1 || (b.n > 0 && b.done != day)) { const n = Math.max(1, Math.round(b.n)); b.n = 0; b.done = day; b.trips++; m.fish = Math.max(.08, m.fish - n * .006); L.forEach((g, i) => { leave(g, JET(b)); g.w = i * 2; g.n = (n + 2 - i) / 3 | 0; if (S().pl.fish && g.n) { g.carry = 'box'; g.path = [...JET(b).slice(1).reverse(), ...road([-140, -4.7], [-88, 92], [])]; if (R() < .4) say(g, pick(LINES.home)); } else { sold(b, g.n); g.n = 0; } }); return; }
    if (L.some(g => g.s == 'down' || g.s == 'aboard')) { if (board(L, dt)) { if (stormy() || t > 11) L.forEach(g => leave(g, JET(b))); else { b.s = 'out'; plot(b, [GROUNDS[i % 3]]); } } return; }
    if (t > DAWN - 1.9 && t < 9.5 && b.done != day && !stormy()) call(b, L, JET(b)); },
  /* goes to meet ships for the terminal and the landing, and sees them in. Before a launch she stands by off the slip */
  tug(b, dt, m) { const g = S().sys.goods, i = nth(b), j = G.slip(), up = j && (j.ready || j.bare) && j.gone == null, c = guest(m, b);
    if (c && b.s != 'by') { if (b.s != 'tow') { b.s = 'tow'; b.on = 0; b.way = []; } const [x, z] = G.hooks.berthing(c), s = SHIPS[c.ship ?? AT.cruise], X = x + s.L * .22, Z = z - s.B / 2 - SHIPS[b.ship].L / 2 + 1;
      /* bow against her side, pushing her over to the quay */ if (b.on) { const f = Math.min(1, dt * 2.4), e = (((-HALF - b.a) % TAU) + TAU * 1.5) % TAU - TAU / 2; b.v = Math.hypot(X - b.x, Z - b.z) * f / dt; b.x += (X - b.x) * f; b.z += (Z - b.z) * f; b.a += Math.max(-dt * 1.6, Math.min(dt * 1.6, e)); return; }
      helm(b, Math.min(X, 318), Z - 6, 19, dt); if (Math.hypot(X - b.x, Z - b.z) < 34) { b.on = 1; c.tug = 1; } return; }
    if (b.s == 'tow') { if (b.on) { b.trips++; G.money(pay(.014), 'task:' + b.id, 'Towage'); } b.on = 0; b.s = 'back'; }
    if (up) { if (b.s != 'by') { b.s = 'by'; b.on = 0; plot(b, [[-124, -214], [i ? -92 : 118, i ? -150 : -146]]); } if (on(b, 13, dt)) b.on = 1; return; }
    if (b.s == 'by') { b.trips++; b.on = 0; b.s = 'back'; }
    /* by day she waits down the river for the next one */ const t = clock(), q = S().pl; if ((q.boxes || q.landing) && t > 6 && t < 20.5 && !(g.gale > 0)) { if (b.s != 'wait') { b.s = 'wait'; plot(b, b.x < 60 ? [[-124, -214], [312 + i * 60, -236]] : [[312 + i * 60, -236]]); } on(b, 13, dt); return; } home(b, 11, dt); },
  /* over to the city and back, like the old one but bigger. She waits outside if there's another at the landing */
  ferry(b, dt, m) { ferries(b, dt, m, 15); } };
/* the next ship coming in that isn't yours and nobody has gone to meet */
const guest = (m, b) => { const g = S().sys.goods; return [g.call, g.visit].find(c => c && c.s == 'in' && !c.name && !c.met && (c.by == null || c.by == b.id) && (b.s != 'home' || c.t < 9) && ((c.by = b.id), 1)); };
/* the market pays for what's carried up to it, and it goes on the slab. Without one it's sold off the boat */
const sold = (b, n) => { if (!n) return; const g = S().sys.goods; if (S().pl.fish) g.fish = Math.min(24, g.fish + n); G.money(pay(.017) * n, S().pl.fish ? 'fish' : 'task:' + b.id, 'Catch'); };
/* four fine days in a boat and somebody's ready for work. If the yard has no room for them, they tell you what they've learned */
function taught(m) { m.taught = (m.taught || 0) + 1; if (m.taught < 4) return; m.taught = 0; const L = G.ORDER.filter(k => S().st[k].own && S().st[k].w < G.most()).sort((a, b) => S().st[a].w - S().st[b].w); if (L[0]) { S().st[L[0]].w++; G.EV.push(['learner', L[0]]); } else { S().ins += 2; G.EV.push(['learner', null]); } }
/* on the city line, going to and fro like the old ferry. b.r is how far along it she is. She waits outside if there's another at the landing */
function ferries(b, dt, m, V) { const w = crossing(), t = clock(); if (b.s != 'line') { const at = [w.P[0][0], w.P[0][1]], free = !m.on.some(o => o != b && !o.away && (o.s == 'line' ? o.r.d < 90 : o.s == 'go' && o.near)); if (b.s != 'go') { b.s = 'go'; b.near = 0; plot(b, [[52 - nth(b) * 60, -150]]); } if (on(b, 12, dt) && !b.near) { if (free) { b.near = 1; b.way = [at]; } return; } if (b.near && !b.way.length) { b.s = 'line'; b.r = { d: 0, dir: 1, wait: 12, s: 0 }; } return; }
  const v = b.r, end = v.dir > 0 ? w.L : 0, left = Math.abs(end - v.d), late = !(v.wait > 0) && left < 100 && left > 60 && [...S().sys.wide.ferry.filter(o => o.k == 'ferry'), ...m.on.filter(o => o != b && o.s == 'line' && !o.away).map(o => o.r)].some(o => o.wait > 0 && Math.abs(o.d - end) < 3), at = late ? (v.s = 0) : ply(v, w, V * (1 - .3 * b.wear), 18, dt);
  [b.x, b.z, b.a] = pose(v, w); b.v = v.s;
  if (at < 0) { G.money(pay(.0045) * b.n, 'task:' + b.id, 'Fares'); comeOff(Math.min(6, b.n)); if (asking() && t > 7.5 && t < 17 && R() < .4) S().sys.orders.sea = 1; b.trips++; } if (at) b.n = 0;
  if (v.wait > 0 && v.wait < 9 && !b.n) b.n = v.d > 1 ? (t > 21 || t < 5 ? 1 : 5 + G.hooks.crowd()) + (R() * 5 | 0) : 2 + (R() * 3 | 0); }

/* ---- taking one on, and letting one go ---- */
/* where a ship is when she's yours: just off the slip, alongside the pier, or at anchor if she's been to sea */
export function join(f, from) { const m = me(), b = { id: f.id || 1e5 + (m.id = (m.id || 0) + 1), ship: f.ship, mk: f.mk || 0, name: f.name, wear: f.wear || 0, refits: f.refits || 0, trips: 0, x: 0, z: -110, a: 0, v: 0, s: 'new', t: 4, w: null, n: 0 }; [b.x, b.z, b.a] = from; m.on.push(b); return b; }
const slid = j => { if (j == S().quay) { const q = G.moored(j.ship); return [q.x, q.z, HALF]; } const z = G.berth(j.ship, j).z; return [0, z - (58 + SHIPS[j.ship].B - Math.abs(z + 14) * .3), 0]; };
G.hooks.given = j => { const m = me(); if (!m || !j.task || !task(j.ship) || all(j.ship).length >= task(j.ship).most) return false; const b = join(j, slid(j)); if (j == S().quay) b.t = 0; G.EV.push(['task', b.ship, b.name]); return true; };
/* what you've asked for is built next, unless you've picked somebody's order since */
const order = G.hooks.order; G.hooks.order = () => { const m = me(), i = m && !S().sys.orders?.next ? m.plan.findIndex(k => k <= G.top() && !lacks(k)) : -1; return i < 0 ? order() : { ship: m.plan.splice(i, 1)[0], mk: S().mk, tr: 'plain', who: null, task: 1 }; };
/* a kind asked for, or not wanted after all */
export function want(k) { const m = me(), i = m.plan.indexOf(k), j = [S().job, S().two].find(j => j?.task && j.ship == k && j.gone == null); if (i >= 0) m.plan.splice(i, 1); else if (!full(k) && !lacks(k)) m.plan.push(k); else if (j) j.task = 0; }
export const wanted = k => me() ? planned(k) + coming(k) : 0;
/* off to sea to earn, if there's a mooring for her, or sold */
const gone = b => { const m = me(); m.on.splice(m.on.indexOf(b), 1); for (const g of folk.get(b.id) || []) show(g, false); folk.delete(b.id); };
export const canSail = b => b.ship > 1 && !b.away && S().fleet.length < G.berths();
export function toSea(b) { if (!canSail(b)) return; gone(b); S().fleet.push({ id: b.id < 1e5 ? b.id : 0, ship: b.ship, mk: b.mk, name: b.name, wear: b.wear, refits: b.refits, t: 50, paid: 1 }); S().fleet.sort((a, b) => G.voyage(b) - G.voyage(a)); }
export const canStay = f => f && !f.due && task(f.ship) && !lacks(f.ship) && !full(f.ship);
export function stay(f) { if (!canStay(f)) return; const F = S().fleet; F.splice(F.indexOf(f), 1); join(f, [-160, -215, 0]).t = 0; }
export function sell(b) { gone(b); if (b.ship > 1) G.hooks.sold(b); S().cash += G.worth(b); }

/* ---- rust ---- */
/* a day's work wears her a little. The bigger boats come in to your dry dock to be put right, a few times. The small ones are just worn out in the end, and so is anything that can't be mended again */
const DAILY = .045, MOUTH = [[60, -150], [150, -104], [163, -64]], small = b => b.ship < 2, past = b => small(b) || (b.refits || 0) >= REFITS || !S().pl.dock;
function weather(b, dt, m) { if (b.s != 'home') b.wear = Math.min(1, b.wear + dt / LEN * DAILY * (small(b) ? .8 : 1) * (S().sys.goods.gale > 0 ? 2 : 1));
  if (b.wear >= 1 && past(b)) { gone(b); if (!small(b)) { G.hooks.sold(b); S().cash += G.worth(b); } if (!busy(b.ship).length) m.lost = { k: b.ship, n: b.name }; G.EV.push(['worn', b.name, b.ship, b.trips]); return; }
  if (b.wear >= TIRED && !past(b) && !b.away && b.s == 'home' && b.in && !S().dock && !S().fleet.some(f => f.due) && !m.on.some(o => o.due || o.s == 'dock')) { b.s = 'dock'; plot(b, MOUTH); } }
const other = G.hooks.refit; G.hooks.refit = () => other() || me()?.on.find(b => b.due); const booked = G.hooks.booked; G.hooks.booked = () => booked() || !!me()?.on.some(b => b.wear >= TIRED - .02 && !past(b));
const mended = G.hooks.refitted; G.hooks.refitted = b => { if (!me()?.on.includes(b)) { mended(b); return; } b.refits = (b.refits || 0) + 1; b.wear = b.refits * .1; b.due = 0; b.s = 'back'; [b.x, b.z] = MOUTH[2]; b.a = HALF; };
G.hooks.others = () => me()?.on || []; G.hooks.beds = () => busy(AT.ferry).length > 1 ? 1 : 0; G.hooks.tow = () => busy(AT.rowing).filter(b => b.s == 'home' || b.s == 'tow').length * 3; G.hooks.steam = () => busy(AT.tug).filter(b => b.s == 'by' && b.on).length;

/* ---- what the village misses ---- */
/* now and then somebody says what they'd like to see on the river. It's never more than that */
function miss(dt, m) { if ((m.ask -= dt) > 0) return; m.ask = LEN * (1.6 + R()); const L = SHIPS.map((_, k) => k).filter(k => task(k) && k <= G.top() && !lacks(k) && !all(k).length && !wanted(k) && k != m.said), l = m.lost && L.includes(m.lost.k) ? m.lost.k : L.length ? pick(L) : null; if (l == null || S().built[1] < 1) { m.said = null; return; } m.said = l; G.EV.push(['missed', l, m.lost?.k == l ? m.lost.n : null]); }

/* ---- what each is doing, in words ---- */
const SAY = {
  rowing: b => b.s == 'out' ? 'Out on the river with somebody on their day off.' : b.s == 'tow' ? 'Out with the hands, bringing in what a ship has brought.' : 'At the landing stage, waiting for somebody to take her out.',
  dinghy: b => b.s == 'race' ? 'Racing, out round the marks.' : b.s == 'out' ? raceDay() ? 'On her way out to the race.' : 'Out with a youngster at the tiller.' : 'In the boat harbour with her sail down.',
  fishing: b => b.s == 'fish' ? `Fishing, with ${b.n | 0 ? `${b.n | 0} box${(b.n | 0) == 1 ? '' : 'es'} so far` : 'nothing yet'}.${shoal() < .45 ? ' The fish are getting scarce.' : ''}` : b.s == 'out' ? 'On her way out to the fishing grounds.' : b.n >= 1 ? `Coming home with ${Math.round(b.n)} box${Math.round(b.n) == 1 ? '' : 'es'}.` : stormy() ? 'Staying in until it stops blowing.' : 'In the boat harbour. She goes out at dawn.',
  tug: b => b.s == 'by' ? 'Standing by for the launch.' : b.s == 'tow' ? b.on ? 'Bringing a ship in.' : 'Going out to meet a ship.' : b.s == 'wait' ? 'Waiting down the river for the next ship in.' : b.in ? 'In the boat harbour, with steam up.' : 'On her way back to the boat harbour.',
  ferry: b => b.s != 'line' ? 'On her way to the landing.' : b.r.wait > 0 ? b.r.d < 1 ? 'At our landing, taking people on.' : 'At the city, taking people on.' : b.r.dir > 0 ? 'On her way to the city.' : `Bringing ${b.n} ${b.n == 1 ? 'person' : 'people'} over.` };
export const words = b => b.due ? S().dock?.refit && S().dock.name == b.name ? 'In your dry dock, being put right.' : 'Waiting for your dry dock.' : b.s == 'dock' ? 'On her way to the dry dock.' : b.s == 'new' ? 'Just launched.' : SAY[SHIPS[b.ship].id](b);
export const tending = () => (me()?.on || []).filter(b => !b.away).map(b => ({ id: 'task' + b.id, m: 'task', k: b.ship, b, n: b.name, x: b.x, z: b.z, a: b.a, v: Math.abs(b.v || 0), moored: b.s == 'home' && !!b.in, in: b.s == 'race' || (b.s == 'new' && b.t > .2), t: words(b) }));
let yard = null;
G.systems.push({ id: 'tasks', fresh: () => ({ on: [], plan: [], id: 0, fish: 1, taught: 0, ask: LEN, said: null, lost: null }), step(dt, m) { if (yard != S()) { yard = S(); for (const L of folk.values()) for (const g of L) show(g, false); folk.clear(); }
  m.fish = Math.min(1, m.fish + dt / LEN * (.18 + (S().pl.reef ? .1 : 0)) * (1.15 - m.fish)); miss(dt, m);
  for (const b of [...m.on]) { if (b.s == 'dock') { if (on(b, 9, dt)) b.due = b.away = 1; continue; } if (b.due) continue; if (b.away) b.away = 0; if (b.s == 'new' && (b.t -= dt) > 0) continue; weather(b, dt, m); if (m.on.includes(b) && b.s != 'dock') DO[SHIPS[b.ship].id](b, dt, m); } } });
