/* The working ocean, from 2055. The tide turbines and how hard the tide's running, the boats that pick up litter and the works that makes parts of it, the reef and the glass boat out to it,
   the floating towns you've sold, tied together out past the island, and the drones that lift things off the water. offshore.js draws it all. None of it holds the yard up. */
import * as G from './core.js'; import { AT, OCEAN, LINKS } from './content.js'; import { along, curve, land, measure, pay } from './goods.js'; import { LANES, anchor } from './voyages.js'; import { blocked, comeOff, helm, ply, pose } from './wide.js'; import { registered } from './lives.js'; import { friend, port } from './sea.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S, me = () => G.S?.sys.ocean, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), stormy = () => S().sys.goods?.gale > 0;

/* ---- the tide ---- */
/* it runs hardest half way between high and low water, and hardly at all at either. run() is which way: over 0 it's coming in, and the river goes east */
export const run = () => -Math.sin(S().clk / G.TIDE * 2 * Math.PI), flow = () => Math.abs(run()), SLACK = .34;
/* four of the ten come with the extension */
export const TURBINES = [530, 572, 614, 656, 698, 740, 782, 824, 866, 908].map(x => [x, -172]);
G.hooks.power = () => S().pl.tide ? 1 + (S().pl.tide > 1 ? .5 : .3) * (flow() < SLACK ? 0 : flow()) : 1;

/* ---- litter ---- */
/* bits drift up and down on the tide. A boat goes to the nearest one no other boat's after, and home when it's full. The works presses each one into a part */
/* it lies north and south, with its boats on the west side, so there's room for a gas ship one way and the fishing boats the other */ export const WORKS = [-240, -150], BERTHS = [-165, -153, -141, -129].map(z => [-252.8, z]), FULL = 10, STORE = 14; const MOST = 24;
/* the island, the reef and the turbines, as x, z and how far each reaches */
const SHOALS = [[-350, -555, 175, 125], [80, -725, 66, 60], [719, -172, 230, 26]], inside = (x, z, k = 1) => SHOALS.some(([X, Z, a, b]) => ((x - X) / a / k) ** 2 + ((z - Z) / b / k) ** 2 < 1);
const clear = (x, z, X, Z) => { for (let i = 1; i < 12; i++) if (inside(x + (X - x) * i / 12, z + (Z - z) * i / 12)) return false; return true; };
function litter(m, dt) { const n = S().pl.litter ? S().pl.litter > 1 ? 4 : 2 : 0, sweep = run() * 2.4; if (S().age < OCEAN) { m.bits.length = 0; return; }
  if (m.bits.length < MOST && (m.drop = (m.drop || 0) - dt) <= 0) { m.drop = 3 + R() * 5; const x = -420 + R() * 780, z = -178 - R() * (x > 40 ? 640 : 250); if (!inside(x, z, 1.1)) m.bits.push({ i: m.bit = (m.bit || 0) + 1, x, z, k: R() * 4 | 0, t: 0 }); }
  for (let i = m.bits.length; i--;) { const b = m.bits[i]; b.t += dt; b.x += (sweep + Math.sin(b.t * .11 + b.i) * .5) * dt; b.z += Math.cos(b.t * .07 + b.i * 2) * .5 * dt; if (Math.abs(b.x) > 560 || inside(b.x, b.z)) m.bits.splice(i, 1); }
  while (m.boats.length < n) { const [x, z] = BERTHS[m.boats.length]; m.boats.push({ x, z, a: Math.PI / 2, v: 0, n: 0, s: 'in', t: 2 + m.boats.length * 6, to: 0 }); } m.boats.length = Math.min(m.boats.length, n);
  m.boats.forEach((b, i) => { const [hx, hz] = BERTHS[i];
    /* they give way to big ships, though not for ever */ const nose = b.v > .5 && blocked(b.x + Math.cos(b.a) * 34, b.z - Math.sin(b.a) * 34, 6) && !blocked(b.x, b.z, 6) && (b.stop || 0) < 25; b.stop = nose ? (b.stop || 0) + dt : Math.max(0, (b.stop || 0) - dt * .3); const V = nose ? .6 : 12;
    if (b.s == 'in' && Math.hypot(b.x - hx, b.z - hz) > 9) b.s = 'home';
    if (b.s == 'in') { b.v = 0; if (b.n > 0) { if ((b.t -= dt) <= 0) { b.t = .8; b.n--; m.heap++; } } else if ((b.t -= dt) <= 0 && !stormy() && m.made < STORE) { b.s = 'go'; b.to = 0; } return; }
    if (b.s == 'home') { if (helm(b, hx, hz, V, dt) < 3) { b.s = 'in'; b.t = 1.5; } return; }
    let q = m.bits.find(q => q.i == b.to); if (!q) { let far = 1e9; for (const o of m.bits) { const d = Math.hypot(o.x - b.x, o.z - b.z); if (d < far && !m.boats.some(p => p != b && p.to == o.i) && clear(b.x, b.z, o.x, o.z) && clear(o.x, o.z, hx, hz)) { far = d; q = o; } } b.to = q?.i || 0; }
    if (stormy() || b.n >= FULL || !q && b.n) { b.s = 'home'; b.to = 0; return; } if (!q) { b.v = 0; return; }
    if (helm(b, q.x, q.z, V, dt) < 7) { m.bits.splice(m.bits.indexOf(q), 1); b.n++; b.to = 0; b.dip = S().clk; m.got = (m.got || 0) + 1; } });
  /* the presses */ m.on = 0; if (n) for (let i = 0; i < n / 2; i++) { if (m.heap > i && m.made < STORE) { m.on++; if ((m.press[i] = (m.press[i] || 0) + dt) > 8) { m.press[i] = 0; m.heap--; m.made++; } } }
  const y = S().sys.goods.yard; y.reel ??= 0; if (n && m.made >= 4 && y.reel < 12 && !m.fly.some(f => f.g == 'reel')) { const k = Math.min(6, m.made); m.made -= k; const [x, z] = G.LAYOUT.piles['yard:reel']; m.fly.push({ g: 'reel', n: k, w: [[WORKS[0], 7, WORKS[1]], [x, 2, z], [WORKS[0], 7, WORKS[1]]], i: 0, d: 0, give: 0 }); } }
G.hooks.reel = () => { const y = S().sys.goods?.yard; return !!S().pl.litter && y?.reel > 0 && (y.reel--, true); };

/* ---- drones ---- */
/* each has a list of places to go. It has its load until it's been given up at the end of leg give, and from the end of the one before */
export const HIGH = 46, SPEED = 27, legs = f => Math.hypot(f.w[f.i + 1][0] - f.w[f.i][0], f.w[f.i + 1][2] - f.w[f.i][2]);
export const flown = f => { const a = f.w[f.i], b = f.w[f.i + 1], L = legs(f), u = clamp((f.d - 40) / L, 0, 1), up = clamp(f.d / 40, 0, 1), dn = clamp((L + 80 - f.d) / 40, 0, 1), k = Math.min(up, dn), e = k * k * (3 - 2 * k), y0 = u < .5 ? a[1] : b[1]; return { x: a[0] + (b[0] - a[0]) * u, y: y0 + (HIGH - y0) * e, z: a[2] + (b[2] - a[2]) * u, a: Math.atan2(-(b[2] - a[2]), b[0] - a[0]), v: k, has: f.i == f.give }; };
const PAD = () => { const p = G.placeAt('space'), [x, z] = p.at(-16, 16); return [x, 3, z]; };
function fly(m, dt) { for (let i = m.fly.length; i--;) { const f = m.fly[i]; f.d += SPEED * dt; if (f.d < legs(f) + 80) continue; f.d = 0; if (f.i == f.give) { if (f.g == 'reel') land('reel', f.n); else { const a = S().sys.goods.at.space; if (a) a.in[f.g] = Math.min(12, (a.in[f.g] || 0) + f.n); } } if (++f.i >= f.w.length - 1) m.fly.splice(i, 1); } }

/* ---- your own ships coming home ---- */
G.hooks.docked = (f, i) => { const m = me(), p = f.go && port(f.go); if (!m || !p) return;
  /* a list of what went wrong out there. The yard learns from it, and so doesn't have to make the mistake itself */ if (G.has('home') && R() < .5) { const L = Object.keys(LINKS).filter(k => (LINKS[k].age || 0) <= S().age && G.stage(k) < 4); if (L.length) { const l = pick(L); G.learn(l); G.EV.push(['wrote', f.name, l]); } }
  /* engine parts from Hamburg and chips from Port Said, for the spaceport */ if (S().pl.space && (p.g == 'engine' || p.g == 'chip') && i < LANES.length) { const a = S().sys.goods.at.space; if ((a?.in[p.g] || 0) < 10) { const at = PAD(); m.fly.push({ g: p.g, n: 3, w: [at, [anchor(i), 12, LANES[i]], at], i: 0, d: 0, give: 1 }); } } };

/* ---- the reef ---- */
/* it takes twenty minutes or so to grow over. The more there is to see, the more people come */
export const REEF = [80, -725], OUT = { glass: [[137, -66], [160, -112], [232, -196], [270, -330], [262, -520], [200, -640], [138, -690]], haven: [[30, -1392], [-60, -1250], [-150, -1050], [-196, -890], [-230, -806]] };
const LINES = {}, line = k => LINES[k] ??= measure(curve(OUT[k], 6));
function reef(m, dt) { if (!S().pl.reef) { m.glass = null; return; } m.grow = Math.min(1, (m.grow || 0) + dt / 1200); const v = m.glass ??= { d: 0, dir: 1, wait: 10, s: 0, n: 0 }; if (stormy() && v.wait > 0 && v.wait < 2 && v.d < 1) v.wait = 2;
  /* the people who've seen it pay as they come ashore, and stay to look round if there's a ferry to take them home */
  const at = ply(v, line('glass'), 13, v.dir > 0 && v.d < 1 ? 26 : 18, dt); if (at < 0 && v.n) { G.money(pay(.006) * v.n, 'reef', 'Reef trip'); if (S().pl.ferry) comeOff(Math.min(4, v.n)); m.seen = (m.seen || 0) + v.n; v.n = 0; } if (v.wait > 0 && v.wait < 8 && v.d < 1 && !v.n) v.n = 5 + Math.round(6 * m.grow) + (R() * 4 | 0); }

/* ---- the towns that float ---- */
/* every one you sell is towed out past the island and tied to the last. Three abreast, between the island and the bridge */
export const HAVEN = [-306, -800], ROW = 3, berthed = i => [HAVEN[0] - 132 * (i % ROW), HAVEN[1] - 34 * (i / ROW | 0)], TOW = 90, towns = () => registered().filter(e => e.k == AT.town && e.y == S().yard && (e.f == 0 || e.f == 3)), RAFT = 24;
function haven(m, dt) { const L = towns(); if (m.towns.length < L.length) { const e = L[m.towns.length]; /* sold in a yard from before there was anywhere to go */ m.towns.push({ n: e.n, t: L.length - m.towns.length > 1 ? TOW : 0 }); if (m.towns.at(-1).t == 0) G.EV.push(['raft', e.n, m.towns.length]); } for (const t of m.towns) if (t.t < TOW) t.t = Math.min(TOW, t.t + dt); if (m.towns.some(t => t.t >= TOW)) ply(m.taxi ??= { d: 0, dir: 1, wait: 5, s: 0 }, line('haven'), 16, 14, dt); }
/* where each one is. A new one comes up the river behind a tug, under the bridge */
export const raft = () => (me()?.towns || []).slice(0, RAFT).map((t, i) => { const [x, z] = berthed(i), q = Math.max(0, 1 - t.t / TOW), e = q * q; return { n: t.n, i, x: x - 900 * e, z: z - 60 * e, a: 0, in: t.t < TOW, v: q * 14 }; });

/* ---- in words ---- */
const pl = (n, s) => `${n} ${s}${n == 1 ? '' : 's'}`, tidal = () => flow() < SLACK ? 'Slack water. The blades are up, waiting for the tide to turn.' : `The tide’s ${run() > 0 ? 'coming in' : 'going out'}. Everyone’s working ${Math.round((G.hooks.power() - 1) * 100)}% faster.`;
export function offshore() { const m = me(), L = []; if (!m) return L; const p = S().pl;
  if (p.tide) TURBINES.slice(0, p.tide > 1 ? 10 : 6).forEach(([x, z], i) => L.push({ id: 'turb' + i, m: 'tide', fix: 1, n: 'Tide turbine', x, z, a: 0, v: 0, t: tidal() }));
  if (p.litter) { m.boats.forEach((b, i) => L.push({ id: 'sweep' + i, m: 'sweep', p: 'litter', n: 'Litter boat', x: b.x, z: b.z, a: b.a, v: b.v, load: b.n / FULL, dip: b.dip, t: b.s == 'in' ? b.n ? 'Tipping out what she’s picked up.' : stormy() ? 'Staying in until it blows over.' : m.made >= STORE ? 'Waiting. The works is full.' : 'About to go out.' : b.s == 'home' ? `Going back to the works with ${pl(b.n, 'bit')} of litter.` : b.to ? `Going to pick something up. ${b.n ? `${pl(b.n, 'bit')} aboard.` : ''}` : 'Looking for litter.' })); L.push({ id: 'works', m: 'works', p: 'litter', fix: 1, n: 'Sorting works', x: WORKS[0], z: WORKS[1], a: 0, v: 0, on: m.on, heap: m.heap, made: m.made, t: G.hooks.status('litter') }); }
  if (p.reef) { const v = m.glass; if (v) { const [x, z, a] = pose(v, line('glass')); L.push({ id: 'glass', m: 'glass', p: 'reef', n: 'The glass boat', x, z, a, v: v.s, t: v.d < 1 ? 'At our landing. She goes out to the reef soon.' : v.s < .1 ? 'Stopped over the reef, with everyone looking down.' : v.dir > 0 ? `Taking ${v.n} people out to the reef.` : `Bringing ${v.n} people back.` }); } L.push({ id: 'reef', m: 'reef', fix: 1, n: 'The reef', x: REEF[0], z: REEF[1], a: 0, v: 0, t: G.hooks.status('reef') }); }
  for (const t of raft()) L.push({ id: 'town' + t.i, m: 'town', fix: t.in ? 0 : 1, n: t.n, x: t.x, z: t.z, a: t.a, v: t.v, t: t.in ? 'Being towed out past the island to join the others.' : m.towns.length > 1 ? `One of ${m.towns.length} towns tied together at Raft Town.` : 'On her own out here so far. The next town you sell will tie up to her.' });
  if (m.taxi) { const v = m.taxi, [x, z, a] = pose(v, line('haven')); L.push({ id: 'taxi', m: 'taxi', n: 'The town boat', x, z, a, v: v.s, t: v.s < .1 ? v.d < 1 ? 'At the city.' : 'At Raft Town.' : v.dir > 0 ? 'Taking people home to Raft Town.' : 'Bringing people over to the city.' }); }
  m.fly.forEach((f, i) => { const o = flown(f), w = f.g == 'reel' ? 'printed parts' : f.g == 'engine' ? 'engine parts' : 'chips'; L.push({ id: 'lift' + i, m: 'lift', p: f.g == 'reel' ? 'litter' : 'space', n: 'Cargo drone', ...o, g: f.g, t: o.has ? f.g == 'reel' ? `Bringing ${f.n} ${w} from the sorting works.` : `Lifting ${w} off your ship to the spaceport.` : f.i < f.give ? `Going out to your ship for ${w}.` : 'Going back.' }); });
  return L; }
const was = G.hooks.status; G.hooks.status = k => { const m = me(), y = S().sys.goods?.yard; return !m ? was(k) : k == 'tide' ? tidal() : k == 'litter' ? `${m.got ? `${m.got} bits of litter out of the river so far. ` : ''}${m.on ? 'Pressing it into parts.' : m.heap ? 'Full of finished parts.' : 'Waiting for the boats.'} ${m.made} made here, and ${y?.reel || 0} in the yard.` : k == 'reef' ? `${m.grow > .95 ? 'Grown right over, and full of fish.' : m.grow > .5 ? 'The grass has taken, and the dolphins have found it.' : m.grow > .12 ? 'The first grass is showing.' : 'Bare hulls, so far.'}${m.seen ? ` ${m.seen} people have been out to see it.` : ''}` : was(k); };
/* there's no port until there's a town */
export const settled = () => (me()?.towns || []).filter(t => t.t >= TOW).length;
G.systems.push({ id: 'ocean', fresh: () => ({ bits: [], boats: [], heap: 0, made: 0, press: [0, 0], fly: [], grow: 0, glass: null, towns: [], taxi: null }), step(dt, m) { litter(m, dt); fly(m, dt); reef(m, dt); haven(m, dt); } });
