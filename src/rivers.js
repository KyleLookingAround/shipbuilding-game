/* Which river the yard is on, and what's different there. The numbers in words are RIVERS in content.js, and shores.js draws the land.
   Every river has something good, something hard, and one ship that nobody else builds, which puts the hard part right once she's working there.
   You can have a yard on each. The ones you aren't at wait for you, and send a ship with what they're best at making. Which yard is where is kept in m.yards, and the yards themselves are kept by saves.js. */
import * as G from './core.js'; import { AT, GOODS, RIVERS, SHIPS } from './content.js'; import { along, curve, measure } from './goods.js'; import { YEAR, yearAt } from './land.js'; import { LEN } from './day.js'; import { busy } from './tasks.js';
const S = () => G.S, me = () => G.S?.sys.rivers, ss = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, P = () => G.TIDE * 4;
export const here = () => me()?.at || 'home', river = () => RIVERS[here()];
G.hooks.river = here;

/* ---- the fjord: ice ---- */
/* how thick the ice is, from 0 to 1. It sets in the last weeks of autumn, and goes in spring */
export const FREEZE = [.735, .77, .93, .97], ice = () => { if (here() != 'fjord') return 0; const y = yearAt(); return ss(FREEZE[0], FREEZE[1], y) * (1 - ss(FREEZE[2], FREEZE[3], y)); };
G.hooks.icy = ice; const SOLID = .4, OPEN = 60, EVERY = 230, own = () => busy(AT.ice).length > 0;
/* how clear the way through is, from 0 to 1. The harbour board's icebreaker cuts it now and then, and it soon sets again. Yours never lets it */
export const cut = () => { const m = me(); return !m ? 0 : own() ? 1 : m.brk ? ss(.2, .45, m.brk.d / way().L) : ss(0, 14, m.cut); };
export const frozen = () => ice() > SOLID && !(cut() > .8);
/* the way the board's icebreaker comes: in from the sea, along the front of the yard, round, and out again */
let W = null; export const way = () => W ||= measure(curve([[985, -330], [560, -250], [300, -196], [60, -182], [-70, -186], [-112, -214], [-70, -240], [80, -236], [330, -262], [600, -330], [985, -352]], 4)); const V = 15;
function icy(dt, m) { m.cut = Math.max(0, (m.cut || 0) - dt); if (m.brk) { const a = m.brk.d; m.brk.d += V * dt; if (a < way().L * .45 && m.brk.d >= way().L * .45) { m.cut = OPEN; G.EV.push(['ice', 'cut']); } if (m.brk.d >= way().L) m.brk = null; return; }
  const on = ice() > SOLID; if (on != !!m.froze) { m.froze = on; G.EV.push(['ice', on ? own() ? 'held' : 'set' : 'gone']); m.next = 30; } if (!on || own()) return; if ((m.next = (m.next ?? EVERY) - dt * (1 + .2 * G.perk('tide'))) <= 0) { m.next = EVERY; m.brk = { d: 0 }; } }
export const cutter = () => { const b = me()?.brk; if (!b) return null; const [x, z, a] = along(way(), b.d); return { x, z, a, v: V }; };

/* ---- the delta: spring tides, floods and mud ---- */
/* every fourth high water is a spring tide. How big the tide is, against the one at home */
const spring = t => (1 + Math.cos(t / P() * 2 * Math.PI)) / 2; const BIG = .5, MORE = 1.77, SPAN = 15, DIG = LEN * 2, BANK = -.12;
export const dug = () => here() == 'delta' ? Math.min(1, (me().dug || 0) / DIG) : 0, deep = () => dug() >= 1;
G.hooks.range = () => { const k = here(); return k == 'delta' ? BIG + MORE * spring(S().clk) : k == 'fjord' ? .25 : k == 'isle' ? .4 : 1; };
/* the bank keeps the top of a spring tide out */ G.hooks.brim = () => deep() ? BANK : 9;
export const flooded = () => here() == 'delta' && G.level() > .02;
const toSpring = () => { const f = S().clk % P(); return f < SPAN || f > P() - SPAN ? 0 : P() - SPAN - f; };
G.hooks.water = () => { const k = here(); if (k == 'fjord') return !frozen() ? 0 : me().brk ? Math.max(1, (way().L * .42 - me().brk.d) / V) : Math.max(1, me().next + way().L * .42 / V); if (k == 'delta' && (G.slip()?.ship ?? 0) >= AT.cargo && !deep()) return toSpring(); return null; };
function muddy(dt, m) { const up = flooded(); if (up && !m.wet) { const s = S().sys.supply; if (s) s.clean = 0; G.EV.push(['flood']); } m.wet = up; if (busy(AT.digger).some(b => b.s == 'dig')) { const was = deep(); m.dug = Math.min(DIG, (m.dug || 0) + dt); if (deep() && !was) G.EV.push(['bank']); } }
/* wading, everyone goes at half the pace */ const vim = G.hooks.vim; G.hooks.vim = a => vim(a) * (flooded() && !a.g ? .5 : 1);

/* ---- what things cost, how the paint dries and how long it blows ---- */
const COST = { fjord: g => g == 'timber' ? .5 : 1, delta: () => .67, isle: () => 1.5 }, price = G.hooks.price; G.hooks.price = g => price(g) * (COST[here()]?.(g) || 1);
const dries = G.hooks.dries; G.hooks.dries = b => dries(b) * (here() == 'isle' ? .5 : 1); G.hooks.storm = () => here() == 'isle' ? 2 : 1;
/* people like to come here */ export const lure = () => here() == 'isle' ? 2 : 1; const crowd = G.hooks.crowd; G.hooks.crowd = () => crowd() * lure() + (here() == 'isle' ? 3 : 0);

/* ---- your other yards ---- */
/* what's worth remembering about a yard you're leaving */
export const sum = () => { const s = S(), k = river().ship; return { age: s.age, n: s.built.reduce((a, b) => a + b, 0), own: k ? s.built[AT[k]] : 0, best: G.top(), mk: s.mk, name: s.log.at(-1)?.name || s.job?.name, at: Date.now() }; };
export const ready = () => S().built[AT.liner] > 0 || S().mk > 0 || Object.keys(me().yards).length > 0, others = () => Object.entries(me()?.yards || {});
const AGAIN = LEN * 3, FIRST = LEN * .25, LOADS = 10, ROOM = 6;
/* the next yard with a ship ready to send. Its first one is for you to keep */
function parcel() { const m = me(), t = others().find(([k, y]) => (y.t ?? FIRST) <= 0 && !((S().sys.goods.quay?.[RIVERS[k].sends] || 0) >= ROOM)); if (!t || frozen() || S().sys.goods.gale > 0) return null; const [k, y] = t; y.t = AGAIN; const ship = y.own ? AT[RIVERS[k].ship] : AT.cargo, name = y.name || 'Good Intent', g = RIVERS[k].sends, keep = !y.gave; G.EV.push(['parcel', k, name, g, keep]); m.come = { k, name, ship, mk: y.mk || 0, keep }; return { ship, name, n: LOADS, of: LOADS, g, b: 0, yard: k }; }
const next = G.hooks.next; G.hooks.next = () => parcel() || (frozen() ? null : next()); const visitor = G.hooks.visitor; G.hooks.visitor = () => frozen() ? null : visitor();
function post(dt, m) { for (const [, y] of others()) y.t = (y.t ?? FIRST) - dt; const c = m.come, q = S().sys.goods.call; if (c && (!q || q.yard != c.k || q.s == 'out')) { if (q?.yard == c.k && c.keep && m.yards[c.k] && S().fleet.length < G.berths()) { m.yards[c.k].gave = 1; S().fleet.push({ id: 0, ship: c.ship, mk: c.mk, name: c.name, t: 40, paid: 1 }); G.EV.push(['given', c.name]); } m.come = null; } }
/* a new yard on another river. Plans and what you've bought with them come too, and so does the register */
const share = (s, o, n) => { const m = s.sys.rivers, was = m.yards || {}, all = { ...o.sys.rivers.yards, [o.sys.rivers.at]: sum() }; delete all[m.at]; /* what each has sent here before is this yard's own business */ m.yards = Object.fromEntries(Object.entries(all).map(([k, y]) => [k, { ...y, t: was[k]?.t, gave: was[k]?.gave }])); s.plans = o.plans + n; s.perks = o.perks; s.seen = o.seen; m.told = 1; return s; };
export function found(k) { const o = S(), n = G.plansFor(), s = G.fresh(o), v = G.hooks.moved(o).lives; if (v) s.sys.lives = v; s.sys.rivers = { ...fresh(), at: k }; return share(s, o, n); }
/* back to one you have already. s is that yard, as it was left */
export function rejoin(s) { return share(s, S(), G.plansFor()); }
/* what's been claimed from the one you're leaving, so going to and fro doesn't pay twice */ export const settle = () => { S().got = (S().got || 0) + G.plansFor(); };

const moved = G.hooks.moved; G.hooks.moved = old => ({ ...moved(old), ...(old?.sys?.rivers ? { rivers: { ...fresh(), at: old.sys.rivers.at, yards: old.sys.rivers.yards } } : {}) });
/* ---- in words ---- */
const time = s => s < 60 ? `${Math.ceil(s)} seconds` : `${Math.round(s / 60)} minute${Math.round(s / 60) == 1 ? '' : 's'}`;
export const news = () => { const k = here(); if (k == 'fjord') return own() && ice() > SOLID ? 'Frozen over, but your icebreaker is keeping a way through.' : frozen() ? me().brk ? 'Frozen over. An icebreaker is on her way in.' : `Frozen over. The harbour board’s icebreaker comes in ${time(me().next)}.` : ice() > SOLID ? 'There’s a way through the ice, for now.' : ice() > 0 ? 'Ice is forming at the edges.' : 'The water’s clear. Ships can go whenever they’re ready.';
  if (k == 'delta') return flooded() ? 'The river’s over the quay. It won’t stay long.' : deep() ? 'The channel’s deep, and the bank keeps the river out.' : `Spring tide in ${time(toSpring() || 1)}.` + (me().dug > 0 ? ` The channel’s ${Math.round(dug() * 100)}% dug.` : ''); if (k == 'isle') return S().sys.goods.gale > 0 ? 'It’s blowing hard. It’ll be a while yet.' : 'Warm, with a steady wind.'; return ''; };
const fresh = () => ({ at: 'home', yards: {}, cut: 0, next: 30, brk: null, dug: 0 });
G.systems.push({ id: 'rivers', fresh, step(dt, m) { const k = here(); if (k == 'fjord') icy(dt, m); if (k == 'delta') muddy(dt, m); post(dt, m); if (!m.told && ready()) { m.told = 1; G.EV.push(['rivers']); } } });
