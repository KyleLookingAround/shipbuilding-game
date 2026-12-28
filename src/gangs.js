/* People working together. Who does what in a gang on a big ship, the hut beside her where they wait and have their tea, the labourers' round with a handcart and a broom, and everyone stopping to cheer a launch.
   How many a job wants, who joins and what they're worth are squad(), team(), muck() and hands() in core.js. people.js draws what's said here. */
import * as G from './core.js'; import { TIERS } from './content.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S, far = (a, x, z) => Math.hypot(a.x - x, a.z - z), chat = (a, L, t = 2.2) => { a.say = pick(L); a.st = t; };

/* ---- what each one is doing. While ships are riveted, one heats, one throws, one holds a heavy bar behind the rivet, and whoever's in charge hammers it. Later they're welded, so one holds the plate still and one grinds the last seam smooth ---- */
const RIVETS = ['hold', 'heat', 'throw', 'hold'], WELDS = ['brace', 'grind', 'brace', 'grind'], REST = { cut: 'brace', fit: 'brace', wire: 'pull', check: 'tape', trial: 'tape' };
const WORDS = { hold: 'Holding up rivets for', heat: 'Heating rivets for', throw: 'Throwing hot rivets to', brace: 'Holding it steady for', grind: 'Grinding the welds for', pull: 'Pulling cable with', tape: 'Holding the tape for' };
const riveted = () => !S().age || TIERS.findLastIndex(t => t <= S().st.build.t) < 6;
export const gig = a => !a.mate || a.half || !a.work ? null : a.t == 'build' ? (riveted() ? RIVETS : WELDS)[a.nth || 0] : REST[a.t] || null;
export const gigging = a => { const k = gig(a); return k ? WORDS[k] : a.work ? 'Working with' : 'Going to help'; };

/* ---- the hut. Ten can sit round the coals and the rest stand. People have their tea there when it's nearer than the canteen, and wait there for their next job. Anyone who works at a bench waits at the bench ---- */
const SEATS = [[-.95, 4.1], [0, 4.1], [.95, 4.1], [-.95, 1.5], [0, 1.5], [.95, 1.5], [-2.3, 2.35], [-2.3, 3.25], [2.3, 2.35], [2.3, 3.25]], FIRE = [0, 2.8], BENCH = new Set(['draw', 'cut']);
export const hut = () => S().pl.hut ? G.placeAt('hut') : null, /* nookT is until when their seat's theirs */ inHut = a => a.nookT > S().clk;
const YARNS = ['Budge up', 'Kettle’s on', 'Cold hands, warm tea', 'Who’s next?', 'My feet have gone', 'Five more minutes', 'Is that my mug?', 'They’ll shout when they want us', 'Put another shovel on'];
function sit(a, dt, v, go) { const p = hut(); if (!inHut(a) || a.nook == null) { const u = new Set(G.AG.filter(o => o != a && inHut(o)).map(o => o.nook)); a.nook = 0; while (u.has(a.nook)) a.nook++; } a.nookT = S().clk + .25; const i = a.nook, s = SEATS[i] || /* never on the railway */ [(i % 2 ? 1 : -1) * (3.3 + ((i - 10) / 6 | 0) * .9), .9 + ((i - 10) / 2 | 0) % 3 * 1.1], q = p.at(...s), f = p.at(...FIRE);
  if (!go(a, q, dt, v)) return a.sit = false; /* a way they were already on can end short */ if (far(a, ...q) > 1.2) { a.to = null; return a.sit = false; } a.sit = i < SEATS.length; a.face = Math.atan2(q[0] - f[0], q[1] - f[1]); return true; }
const tea = G.hooks.tea; G.hooks.tea = (a, k, dt, v, go) => { const p = k == 'canteen' && !a.mug && hut(), c = p && G.placeAt('canteen'); if (!p || !inHut(a) && far(a, p.x, p.z) > far(a, c.x, c.z)) return tea(a, k, dt, v, go); if (!sit(a, dt, v, go)) return false; me().teas++; a.nookT = S().clk + 2.6; a.brew = 1; return a.cup = true; };
/* nothing to do, so they sit down where they'll be called from */
G.hooks.linger = (a, dt, v, go) => { if (!hut() || BENCH.has(a.role) || !G.TRADES[a.role] || a.bot || a.half) return false; if (sit(a, dt, v, go)) { a.use = 'idle'; a.cup = true; if (!a.say && R() < dt * .03) chat(a, YARNS); } else a.cup = false; return true; };

/* ---- labourers. When nobody's short of hands they bring what the next jobs need, three things at a time on a handcart, and when there's nothing to bring they sweep. The first of them is the foreman, who stays free for problems ---- */
const LINES = ['Mind your feet', 'Who left this here?', 'I’ve only just done that bit', 'It’s all sawdust', 'Coming through'];
const spots = () => { const j = S().job, L = G.ORDER.filter(k => S().st[k].own && k != 'trial').map(k => { const r = G.room(k); return r.at(-r.s * 14.2, 1.6); }); L.push([3, -4.7], [-20, -4.7], [44, -4.7]); if (j?.ship > 1) for (const u of [-.3, .05, .35]) L.push([G.SHIPS[j.ship].L * u, G.berth(j.ship).front + 5]); return L; };
export const sweeping = a => a.swept > S().clk - .4;
G.hooks.round = (a, dt, v, go) => { const o = a.sweep ??= { i: a.n * 5, t: 0 }, L = spots(), p = L[(o.i * 7 + a.n) % L.length]; if (o.t <= 0) { if (!go(a, p, dt, v * .6)) return true; o.t = 7 + R() * 4; o.x = a.x; } o.t -= dt; a.swept = S().clk; a.use = 'work'; a.x = o.x + Math.sin(o.t * .5) * 1.3; a.face = 0; if (!a.say && R() < dt * .03) chat(a, LINES); if (o.t <= 0) { o.i++; a.to = null; } return true; };

/* ---- a launch. People with nothing to do come down to watch her (day.js), and everyone else stops where they are and cheers her down ---- */
const HEAR = 150, CRIES = ['There she goes!', 'Hooray!', 'Hip hip…', 'She floats!', 'I did that rivet', 'Good luck to her'];
const me = () => S().sys.gangs; function cheer(m) { for (const j of [S().job, S().two]) if (j?.gone != null && j.ship > 0 && m.last != j.id) { m.last = j.id; const z = G.berth(j.ship, j).z; for (const a of G.AG) if (!a.off && !a.in && !a.free && !a.bot && !a.out && a.role != 'you' && !(a.hold > 0) && a.q[0]?.t != 'tell' && far(a, 0, z) < HEAR) { a.hold = 2.6 + R() * 2.4; a.why = 'cheer'; if (R() < .22) chat(a, CRIES, 2.6); } } }
G.systems.push({ id: 'gangs', fresh: () => ({ last: 0, teas: 0 }), step(dt, m) { cheer(m); for (const a of G.AG) if (a.nook != null && (!inHut(a) || !a.tired && !(a.hold > 0) && (a.brew || a.b || a.mate || a.q.length))) { a.nook = null; a.brew = 0; a.nookT = 0; a.sit = false; if (!(a.hold > 0)) a.cup = false; } } });
