/* Slipway: the simulation. No drawing in here, so it can be run and tested on its own.
   Positions are metres in the world: x along the shore, z inland, the road runs down x = 0. */
import { TRADES, ORDER, ASHORE, PLACES, SPOT, NEXT, LINKS, SHIPS, TRAITS, ROADS, CRANES, RAIL, CARDS, WASTE, TIDE, WANTS, PERKS, NAMES } from './content.js';
export * from './content.js';
export const perkCost = k => 2 ** (S.perks[k] || 0);
const R = Math.random, pick = a => a[R() * a.length | 0];

export let S, AG = [], EV = [];
/* extra systems plug in here: { id, fresh() -> starting state, step(dt, state) }. Their state is saved under S.sys[id] */
export const systems = [];
/* old saves are brought up to date one version at a time. When the shape of a save changes, raise VERSION and add a step */
export const VERSION = 6, migrations = { /* 6: s => { ...; s.v = 7; } */ };
export function upgrade(s) { while (s.v < VERSION && migrations[s.v]) migrations[s.v](s); const d = fresh(); for (const k in d) s[k] ??= d[k]; for (const k of ORDER) s.st[k] ??= d.st[k]; for (const l in LINKS) s.exp[l] ??= 0; SHIPS.forEach((_, i) => s.built[i] ??= 0); s.cards = Object.fromEntries(Object.entries(s.cards).filter(([k]) => CARDS[k])); s.hand = s.hand.filter(k => CARDS[k]); if (s.job && !SHIPS[s.job.ship]) s.job = null; for (const y of systems) s.sys[y.id] ??= y.fresh(); return s.v == VERSION ? s : null; }
export const has = k => !!S.cards[k], lv = k => S.cards[k] || 0, perk = k => S.perks[k] || 0;
export const owned = k => TRADES[k] ? S.st[k].own : !!S.pl[k];
export function fresh(old) {
  const s = { v: VERSION, sys: {}, cash: 80, ins: 0, clk: 14, st: {}, pl: {}, cards: {}, picks: 0, hand: [], road: 0, crane: 0, rail: 0, men: 0, moor: 0, ashore: [], built: SHIPS.map(() => 0), log: [], n: 0, book: 0, mk: 0, big: 0, job: null, dock: null, exp: {}, fleet: [], keep: false, want: null, earned: 0, auto: true, perks: old ? old.perks : {}, plans: old ? old.plans : 0, yard: old ? old.yard + 1 : 1, bank: old ? old.bank : 0, seen: old ? old.seen : {} };
  for (const k of ORDER) s.st[k] = { own: !TRADES[k].cost, w: 0, t: 0 };
  const p = s.perks; for (const l in LINKS) s.exp[l] = p.book ? STAGES[Math.min(STAGES.length, p.book) - 1] : 0;
  if (p.start) { s.cash += 400 * 4 ** p.start; s.road = Math.min(4, p.start); s.crane = Math.min(4, p.start); } if (p.folk) for (const k of ORDER) s.st[k].w = p.folk;
  for (const y of systems) s.sys[y.id] = y.fresh();
  return s;
}
/* problems teach the yard. Each stage of a procedure takes a fifth off how often that problem happens */
export const STAGES = [4, 12, 30, 70, 150, 320, 700, 1500], stage = l => STAGES.filter(n => (S.exp[l] || 0) >= n).length;
export function load(s) { S = s; AG.length = 0; EV.length = 0; TR.s = 'away'; TR.t = 12; id = 0; for (const j of [S.job, S.dock]) if (j) for (const b of j.bl) { b.c = 0; for (const e of b.tr) e.t1 ??= S.clk; for (const k in b.todo || {}) b.todo[k].c = 0; if (b.fix) b.fix.c = 0; if (b.told) { b.fix ??= { t: LINKS[b.told].b, l: b.told, p: 0, c: 0 }; b.told = null; } } if (!S.job) take(offer()); }

/* ---- prices and buying ---- */
export const price = {
  hire: k => Math.round(45 * TRADES[k].k * 1.7 ** S.st[k].w), tool: k => Math.round(70 * TRADES[k].k * 2.3 ** S.st[k].t),
  shop: k => TRADES[k].cost, place: k => PLACES[k].cost, road: () => ROADS[S.road + 1]?.c, crane: () => CRANES[S.crane + 1]?.c, rail: () => RAIL[S.rail]?.c, men: () => S.men < 6 ? Math.round(650 * 3.6 ** S.men) : null, moor: () => S.moor < 8 ? Math.round(2500 * 3.4 ** S.moor) : null };
export function canBuy(a) { const [t, k] = a.split(':'), c = price[t]?.(k); if (c == null || S.cash < c) return false;
  return t == 'hire' ? S.st[k].own && S.st[k].w < 8 : t == 'tool' ? S.st[k].own : t == 'shop' ? !S.st[k].own : t == 'place' ? !S.pl[k] : true; }
export function buy(a) { if (!canBuy(a)) return false; const [t, k] = a.split(':'); S.cash -= price[t](k);
  if (t == 'hire') S.st[k].w++; if (t == 'tool') S.st[k].t++; if (t == 'shop') S.st[k].own = true; if (t == 'place') S.pl[k] = 1; if (t == 'road') S.road++; if (t == 'crane') S.crane++; if (t == 'rail') S.rail++; if (t == 'men') S.men++; if (t == 'moor') S.moor++;
  EV.push(['buy', a]); return true; }
/* which trades finish their work on the ground: limited by what the crane can lift */
export const lifts = () => Math.max(0, S.crane - 1);
export function setAshore(k, on) { S.ashore = S.ashore.filter(x => x != k); if (on) { S.ashore.push(k); while (S.ashore.length > lifts()) S.ashore.shift(); } }

/* ---- the plan for a ship: an ordered list of steps, each with a trade and a place ---- */
export const LOC = { shop: 1, pad: .8, ship: 2.67 };
export function plan(ship) { const n = SHIPS[ship].need, has_ = k => n.includes(k), P = []; const ground = S.crane > 0 && ship > 1, A = ground ? S.ashore.filter(has_) : [];
  if (has_('draw')) P.push({ t: 'draw', at: 'shop' }); if (has_('cut')) P.push({ t: 'cut', at: 'shop' });
  if (ground) { P.push({ t: 'build', at: 'pad' }); if (A.length) P.push({ t: 'outfit', at: 'pad', set: ASHORE.filter(k => A.includes(k)) }); P.push({ t: 'lift', at: 'crane' }, { t: 'build', at: 'ship', join: 1 }); }
  else P.push({ t: 'build', at: 'ship' });
  for (const k of ASHORE) if (has_(k) && !A.includes(k)) P.push({ t: k, at: 'ship' });
  if (has_('check')) P.push({ t: 'check', at: 'ship' }); if (has_('trial')) P.push({ t: 'trial', at: 'ship' });
  return P; }
export const pads = () => S.crane ? Math.min(4, S.crane + 2) : 0;
export const top = () => { let t = 0; for (let i = 1; i < SHIPS.length; i++) if (SHIPS[i].need.every(k => S.st[k].own) && (i < 2 || S.built[i - 1] >= 1)) t = i; return t; };
/* a mark is a whole step up in size: tougher ships, better paid. Launching a liner opens the next one */
export const mkW = m => 1.42 ** m, mkP = m => 1.95 ** m, linersFor = m => 1 + Math.min(9, m);
export const quote = (ship, mk = S.mk, tr = 'plain') => Math.round(SHIPS[ship].pay * mkP(mk) * TRAITS[tr].pay * (has('lloyds') ? 1.2 : 1) * 1.08 ** lv('name') * 1.3 ** perk('purse'));
export function offer() { const t = top(), ship = S.want == null ? t : Math.min(S.want, t), T = Object.keys(TRAITS).filter(k => t > 1 || k == 'plain' || k == 'hurry' || k == 'patient'); return { ship, mk: S.mk, tr: S.n ? pick(T) : 'plain' }; }
export function take(o) { const s = SHIPS[o.ship], t = TRAITS[o.tr]; S.n++;
  S.job = { ...o, id: S.n, name: NAMES[(S.n * 7 + S.yard * 3) % NAMES.length], ch: plan(o.ship), t0: S.clk, due: Math.max(1, s.due + t.due), back: 0, missed: 0, saved: 0, extra: 0, asks: o.tr == 'fickle' ? 2 : 0, ask: null, use: {}, lead: [], fixT: [], w: s.w * mkW(o.mk) * (o.tr == 'navy' ? 1.33 : 1), keep: S.keep,
    bl: Array.from({ length: s.bl }, (_, i) => ({ i, s: 0, p: 0, c: 0, hid: [], tr: [] })) };
  EV.push(['start']); }
export const highs = t => Math.floor(t / TIDE), tideNow = () => Math.cos(S.clk / TIDE * 2 * Math.PI);
export const slack = () => { const f = S.clk % TIDE, w = Math.min(30, (has('tugs') ? 20 : 11) + 3 * perk('tide')); return f < w || f > TIDE - w; };
export const toHigh = () => { const f = S.clk % TIDE, w = (has('tugs') ? 20 : 11) + 3 * Math.min(4, perk('tide')); return f < w || f > TIDE - w ? 0 : TIDE - w - f; };
export const tidesLeft = j => j.due - (highs(S.clk + 12) - highs(j.t0 + 12));

/* ---- where things are ---- */
export const ROOM = { w: 22, d: 12.3 }, rowZ = r => 8.5 + 13.44 * r;
export const room = k => ({ x: SPOT[k][0] * 15.8, z: rowZ(SPOT[k][1]), s: SPOT[k][0] });
const seat = (k, n) => { const r = room(k); return [r.x - 7.7 + (n % 4) * 5, r.z + (n % 8 > 3 ? 5 : 1.8)]; };
const tray = k => { const r = room(k); return [r.x - r.s * 9, r.z + 2]; };
export const berth = ship => { const s = SHIPS[ship], front = ship < 2 ? -7.4 : -14; return { z: front - s.B / 2, front, y: .95 }; };
export const PAD = i => ({ x: -78 - i * 18, z: -24 });
export const DOCK = { z: 102, y: -8.05, deep: -9 };
export const secX = (ship, i) => { const s = SHIPS[ship]; return ((i + .5) / s.bl - .5) * s.L; };
/* the exact place to stand for a step: x, z and height */
function site(j, b, at, t, a) { const s = SHIPS[j.ship], q = berth(j.ship), side = a.id % 2 ? .9 : -.9;
  if (at == 'shop') return [...seat(t, a.role == t ? a.n : 7 - a.id % 4), 0];
  if (at == 'pad') { const p = PAD(b.pad ?? 0), up = t == 'paint' || t == 'build' && b.i % 2 ? s.H * .4 : t == 'build' ? 0 : s.H + .1; return [p.x + side, t == 'build' || t == 'paint' ? p.z + s.B / 2 + 1.2 : p.z + s.B * .15, up]; }
  if (j == S.dock) return [secX(j.ship, b.i) + side, DOCK.z + s.B / 2 + 1.2, DOCK.deep + (b.i % 2 ? s.H * .4 : 0)];
  const x = secX(j.ship, b.i) + (s.L < 10 ? side * .4 : side); if (j.ship < 2) return [x, q.front + .9, 0];
  if (t == 'build') return [x, q.front + 1.2, b.i % 2 ? s.H * .42 + .9 : 0]; if (t == 'paint') return [x, q.front + 1.2, s.H * .36 + .9]; return [x, q.front - 1.2 - s.B * .15, s.H + 1]; }
const zone = p => p[1] < -4.4 ? 0 : p[1] > 83 ? 1 : 2, QZ = [-4.7, 83.4];
function route(p, q, l) { const o = [], a = zone(p), b = zone(q), row = z => Math.round((z - 8.5) / 13.44), same = a == b && (a < 2 || row(p[1]) == row(q[1]) && (p[0] > 4.5) == (q[0] > 4.5) && (p[0] < -4.5) == (q[0] < -4.5));
  if (!same) { if (a < 2) o.push([p[0], QZ[a], 0], [l, QZ[a], 0]); else if (Math.abs(p[0]) > 4.5) o.push([l, p[1], 0]); if (b < 2) o.push([l, QZ[b], 0], [q[0], QZ[b], 0]); else o.push([l, q[1], 0]); }
  else if (a < 2 && Math.abs(p[0] - q[0]) > 2) o.push([p[0], QZ[a], 0], [q[0], QZ[a], 0]);
  o.push(q.length > 2 ? q : [...q, 0]); return o; }
function go(a, to, dt, v) { if (!a.to || Math.hypot(a.to[0] - to[0], a.to[1] - to[1]) > 1.6) { a.to = to; a.path = route([a.x, a.z], to, a.lane); }
  let d = dt * v; while (d > 0 && a.path.length) { const [x, z, h] = a.path[0], m = Math.hypot(x - a.x, z - a.z, (h - a.h) * .7); if (m <= d) { a.x = x; a.z = z; a.h = h; d -= m; a.path.shift(); } else { const f = d / m; a.x += (x - a.x) * f; a.z += (z - a.z) * f; a.h += (h - a.h) * f; d = 0; } }
  if (!a.path.length) { a.to = null; return true; } return false; }

/* ---- people ---- */
let id = 0;
export const TR = { x: -300, s: 'away', t: 12, load: 0, eng: 0, w: 0 };
const say = (a, t, s) => { a.say = t; a.st = s; };
export const you = () => AG.find(a => a.role == 'you');
function crew() { const W = [['you', 0]]; for (let n = 0; n < S.men; n++) W.push(['man', n]);
  for (const k of ORDER) if (S.st[k].own) for (let n = 0; n < S.st[k].w + (has('appr') ? 1 : 0); n++) W.push([k, n, n >= S.st[k].w]);
  for (const [k, n, half] of W) { let a = AG.find(a => a.role == k && a.n == n); if (!a) { const p = TRADES[k] ? [ -60, -4.7] : [2, 4]; a = { id: ++id, role: k, n, x: p[0], z: p[1], h: 0, q: [], hold: 0, lane: (id * 7 % 5) - 2, look: id * 5 % 4, say: null, st: 0 }; AG.push(a); } a.half = half; }
}
const fault = l => { const k = LINKS[l]; return Math.min(.9, k.p * (k.b == 'draw' && has('copies') ? .5 : 1) * (has('rates') ? 1.4 : 1) * (has('slack') ? .5 : 1) * (has('templ') ? .67 : 1) * (has('wip') ? .67 : 1) * (has('noblame') ? .8 : 1) * (S.pl.school ? .75 : 1) * (S.crane && S.job && S.job.ship > 1 ? .9 : 1) * .94 ** lv('eyes') * .8 ** stage(l) * (1 + .1 * (S.job ? S.job.mk : 0))); };
const log = (b, e) => { b.tr.push(e); if (b.tr.length > 40) b.tr.shift(); }, shut = b => { const e = b.tr[b.tr.length - 1]; if (e && e.t1 == null) e.t1 = S.clk; };
const close = a => { if (a.ev) a.ev.t1 = S.clk; a.ev = null; };
const drop = a => { if (a.fx) a.fx.c = 0; else if (a.part) a.part.c = 0; else if (a.b) a.b.c = 0; close(a); a.b = a.j = a.fx = a.stp = a.part = a.carry = null; a.tool = false; a.q = []; };
export const open = j => j.bl.filter(b => b.s < j.ch.length && (b.s > 0 || b.p > 0 || b.c)).length;
/* ladders and tight spaces: only so many can work aboard at once */
export const aboard = ship => ship < 2 ? 9 : Math.max(2, Math.round(SHIPS[ship].bl / 4) + 1);
/* choose the next thing to do */
function find(a) { const J = [S.job, S.dock].filter(j => j && j.gone == null), free = (j, t) => {
    const f = j.bl.find(b => b.fix && b.fix.t == t && !b.fix.c && !b.told); if (f) return { j, b: f, fx: f.fix };
    const m = j.bl.find(b => !b.fix && !b.told && b.todo?.[t] && !b.todo[t].c); if (m) return { j, b: m, st: { t, at: 'pad', part: 1 }, part: m.todo[t] };
    const B = j.bl.filter(b => !b.c && !b.fix && !b.told && b.s < j.ch.length && j.ch[b.s].t == t); if (!B.length) return null;
    const b = B.sort((p, q) => q.s - p.s || p.i - q.i).find(b => { const st = j.ch[b.s]; if (st.at == 'pad' && b.pad == null) { const u = new Set(j.bl.map(b => b.pad)); let i = 0; while (u.has(i)) i++; return i < pads(); } if (st.at == 'ship' && !st.join && j != S.dock && AG.filter(o => o != a && o.j == j && o.at == 'ship' && o.b && !o.fx && !o.stp?.join).length >= aboard(j.ship)) return false; if (b.s == 0 && !b.p && has('wip') && j != S.dock) return open(j) < 5; return true; });
    return b ? { j, b, st: j.ch[b.s] } : null; };
  let r = null, t = null; const T = a.role == 'you' ? ORDER : [a.role];
  if (a.role == 'man') return false;
  const L = a.role == 'you' ? T.filter(k => S.st[k].own).sort((p, q) => S.st[p].w - S.st[q].w || ORDER.indexOf(q) - ORDER.indexOf(p)) : T;
  for (const j of J) { for (const k of L) if ((r = free(j, k))) { t = k; break; } if (r) break; }
  if (!r && a.role != 'you' && has('cross')) for (const j of J) { for (const k of ['cut', 'build', 'fit', 'wire', 'paint']) if (S.st[k].own && (r = free(j, k))) { t = k; break; } if (r) break; }
  if (!r) return false; const { j, b, fx, st, part } = r; a.b = b; a.part = part || null; a.j = j; a.t = t; a.fx = fx || null; a.stp = st || null; if (fx) fx.c = a.id; else if (part) part.c = a.id; else b.c = a.id;
  const at = fx ? (t == 'draw' ? 'shop' : where(j, b)) : st.at; if (st && st.at == 'pad' && b.pad == null) { const u = new Set(j.bl.map(b => b.pad)); let i = 0; while (u.has(i)) i++; b.pad = i; }
  a.at = at; const src = t == 'cut' ? 'draw' : t == 'build' && !st?.join && !fx ? (b.rail ? 'rail' : S.st.cut.own && j.ship > 1 ? 'cut' : S.st.draw.own ? 'draw' : 'build') : t;
  const item = { cut: 'plan', build: 'plate', fit: 'pipe', wire: 'reel', paint: 'tin', check: 'clip', trial: 'clip' }[t]; a.q = [];
  if (item && at != 'crane' && !(at == 'pad' && t != 'build') && !(has('carts') && R() < .7)) /* on the ground, parts are laid out ready */ a.q.push({ t: 'go', to: src == 'rail' ? [-14 - b.i % 3 * 7.9, -3.6] : src == 'draw' || src == 'cut' ? tray(src) : seat(src, a.id % 4) }, { t: 'take', item });
  a.q.push({ t: 'go', to: site(j, b, at, t, a) }, { t: 'work' }); return true; }
export const where = (j, b) => { if (j == S.dock) return 'ship'; let p = 'shop'; for (let i = 0; i <= Math.min(b.s, j.ch.length - 1); i++) { const q = j.ch[i].at; if (q == 'pad') p = 'pad'; if (q == 'ship') p = 'ship'; if (i == b.s && q == 'shop') p = 'shop'; } return p; };
const speed = (a, t, at) => 1.25 ** S.st[t].t * 1.06 ** lv('knack') * 1.25 ** perk('hands') * (S.pl.power ? 1.2 : 1) * (has('rates') ? 1.35 : 1) * (has('slack') ? .9 : 1) * (at == 'ship' && has('lights') ? 1.4 : 1) * (t == 'fit' && has('bender') ? 1.7 : t == 'paint' && has('spray') ? 1.7 : t == 'check' && has('xray') ? 2 : 1) * (a.half ? .5 : 1) * (a.role != t && a.role != 'you' ? .8 : 1);
export const sets = k => 1 + 2 * S.st[k].t;
function done(a) { const { b, j, t, fx, part } = a; close(a); if (!part) b.p = 0; a.part = null; a.carry = null; a.tool = false; if (R() < (has('whistle') ? .05 : .26)) a.tired = true;
  if (fx) { j.fixT.push(S.clk - fx.t0); if (fx.l && !fx.more) learn(fx.l); if (fx.more && fx.more != t) { b.fix = { ...fx, t: fx.more, more: null, p: 0, c: 0 }; } else { b.fix = null; next(j, b); } a.b = a.j = a.fx = null; a.q = []; return; }
  if (part) delete b.todo[t]; else b.c = 0; let F = null; const st = a.stp, B = [b]; if (part) ; else if (t == 'cut' && has('twin') || t == 'wire' && has('winch')) { const o = j.bl.find(o => o != b && !o.c && !o.fix && !o.told && o.s == b.s); if (o) { log(o, { k: t, w: 'machine', t0: S.clk, t1: S.clk, at: st.at }); B.push(o); } }
  if (j != S.dock) for (const q of B) { /* mistakes are made here, and found later by whoever they get in the way of */
    if (!st.join) for (const l in LINKS) if (LINKS[l].b == t && (q.todo?.[LINKS[l].a] || j.ch.slice(q.s + 1).some(s => s.t == LINKS[l].a)) && R() < fault(l)) { if (has('self') && R() < .5) { a.hold = 1.2; say(a, 'Spotted it, fixed it', 1.8); S.ins += has('noblame') ? 2 : 1; } else q.hid.push(l); }
    const f = q.hid.find(l => LINKS[l].a == t || t == 'check' && (has('xray') || R() < .85)); if (f && !F) { q.hid = q.hid.filter(l => l != f); F = [q, f]; } else next(j, q); }
  if (F) { if (F[0].told || F[0].fix) { F[0].hid.push(F[1]); next(j, F[0]); a.b = a.j = null; a.q = []; return; } found(a, j, ...F); return; }
  if (j == S.dock) next(j, b);
  a.b = a.j = null; a.q = [];
  if (has('crews') && !part && j == S.job && b.s < j.ch.length && !b.fix && !b.told) { const n = j.ch[b.s]; if (['build', 'fit', 'wire', 'paint'].includes(n.t) && n.at != 'crane' && st.at != 'shop' && !b.c) { b.c = a.id; a.b = b; a.j = j; a.t = n.t; a.stp = n; a.at = n.at; a.fx = null; a.q = [{ t: 'go', to: site(j, b, n.at, n.t, a) }, { t: 'work' }]; } } }
function found(a, j, b, l) { j.back++; S.ins += has('noblame') ? 2 : 1; b.told = l; b.t2 = S.clk; b.bad = 1; log(b, { l, k: a.t, t0: S.clk }); a.carry = 'bad'; const T = LINKS[l].b, C = AG.filter(o => o.role == T).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0] || you();
  a.b = b; a.j = j; a.q = [{ t: 'tell', l, who: C.id, x: a.x, z: a.z, h: a.h }]; EV.push(['problem', l]); }
function next(j, b) { if (b.todo) { if (Object.keys(b.todo).length || b.fix || b.told) return; b.todo = null; } b.s++; const set = j.ch[b.s]?.set; if (set) b.todo = Object.fromEntries(set.map(k => [k, { p: 0, c: 0 }])); if (b.s < j.ch.length && j.ch[b.s].t == 'check' && has('approve') && R() < .5) b.s++; if (b.s >= j.ch.length && j == S.job) { j.missed += b.hid.length; j.lead.push(S.clk - (b.tr[0]?.t0 ?? S.clk)); } }
/* you get to the person with the problem before the slow way finishes */
const learn = l => { if (!l) return; const a = stage(l); S.exp[l] = (S.exp[l] || 0) + 1; if (stage(l) > a) EV.push(['procedure', l, a + 1]); };
function settle(a) { const b = a.b; shut(b); const e = b.tr[b.tr.length - 1]; if (e) e.you = 1; b.told = null; b.c = 0; a.carry = null; a.q = []; S.ins++; learn(b.tr[b.tr.length - 1]?.l); if (S.job) S.job.saved++; next(a.j, b); a.b = a.j = null; say(a, 'Of course. Thanks', 1.6); EV.push(['saved']); }
export function rescue(aid) { const y = you(), a = AG.find(o => o.id == aid); if (!y || !a || a == y || a.q[0]?.t != 'tell' || y.q[0]?.t == 'tell') return; if (y.b) drop(y); y.hold = 0; y.q = [{ t: 'help', who: aid }]; }
function tick(a, dt) { a.use = null; a.work = false; if (a.st > 0 && (a.st -= dt) <= 0) a.say = null;
  const run = (a.role == 'you' && has('bike') || a.role == 'man' ? 1.6 : a.role == 'you' ? 1.35 : 1) * (has('lamps') && (a.fx || a.q[0]?.t == 'tell') ? 1.7 : 1), v = ROADS[S.road].v * run;
  if (a.hold > 0) { a.hold -= dt; a.use = a.why || 'talk'; if (a.hold <= 0) { a.why = null; a.cup = false; } return; }
  if (a.role == 'owner') { const j = S.job; if (a.bye) { if (go(a, [-60, -4.7], dt, 6)) a.dead = 1; } else if (go(a, [6, -4.7], dt, 6)) say(a, j?.ask ? `Could we have ${j.ask.w}?` : 'Splendid', 1); return; }
  if (a.role == 'man' && !a.q.length) { const busy = new Set(AG.filter(o => o.q[0]?.t == 'help').map(o => o.q[0].who)), o = AG.filter(o => o.q[0]?.t == 'tell' && !busy.has(o.id)).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z))[0]; if (o) a.q = [{ t: 'help', who: o.id }]; else go(a, [[3, -4.7], [-3, -4.7], [3, 30], [-3, 45], [-70, -4.7], [3, 70]][a.n % 6], dt, v * .5); return; }
  if (!a.q.length && a.tired) { a.use = 'idle'; if (S.pl.canteen) { const r = room('canteen'); if (!go(a, [r.x - 8 + (a.id * 7 % 6) * 3.3, r.z + (a.id % 2 ? 1.6 : 5)], dt, v)) return; a.tired = false; a.hold = 2.2; a.why = 'idle'; a.cup = true; const o = AG.find(o => o != a && o.cup && o.hold > 0 && o.role != a.role); if (o && R() < .4) { S.ins++; say(a, "Here's an idea…", 2.2); EV.push(['idea']); } else say(a, pick(['Pass the milk', 'Two sugars', 'Seen the tide?']), 2); return; }
    a.tired = false; a.hold = 3.5 + R() * 3; a.why = 'idle'; say(a, pick(['Tea break', 'What was next?', 'Lovely day', 'Back in a minute']), 2.4); return; }
  if (!a.q.length && !find(a)) { const p = a.role == 'you' ? [2, 1.2] : seat(a.role, a.n); a.carry = null; if (go(a, p, dt, v * .7) && R() < dt * .02) say(a, pick(['Tea?', 'Quiet today', 'Nice boat', '…']), 2); return; }
  const s = a.q[0]; if (!s) return; a.use = 'walk';
  if (s.t == 'go') { if (go(a, s.to, dt, v)) a.q.shift(); }
  else if (s.t == 'take') { a.carry = s.item; a.q.shift(); a.hold = (has('boards') ? .4 : 2.3) * (.6 + R() * .8); a.why = 'hunt'; if (a.hold > 1.8) say(a, pick(['Where did I put it?', 'It was here…', 'Not that one']), a.hold); }
  else if (s.t == 'work') { const { b, j, t, at, fx } = a, need = ['cut', 'build', 'fit', 'wire', 'paint'].includes(t);
    if (need && !a.tool) { if (AG.filter(o => o.tool && o.t == t).length >= sets(t)) { a.use = 'wait'; if (!a.say && R() < dt * .3) say(a, pick(["Who's got the tools?", 'Still waiting', 'After you, then']), 2); return; } a.tool = true; }
    a.work = true; a.use = fx ? 'redo' : 'work'; if (!a.ev) log(b, a.ev = { k: t, w: a.role, r: fx ? 1 : 0, t0: S.clk, at });
    const W = TRADES[t].sec * j.w * (fx ? 1.1 * (has('small') ? .34 : 1) : a.stp.join ? .22 : 1) * (at == 'ship' && (j.ship < 2 || j == S.dock) ? 1 : LOC[at] ?? 1), o = fx || a.part || b; o.p += dt * speed(a, t, at) / W; a.p = o.p; if (o.p >= 1) done(a); }
  else if (s.t == 'help') { const o = AG.find(o => o.id == s.who); if (!o || o.q[0]?.t != 'tell') { a.q = []; return; } if (go(a, [o.x + .8, o.z, o.h], dt, v) || Math.hypot(a.x - o.x, a.z - o.z) < 2.4) { a.to = null; a.hold = .7; say(a, 'Try it like this', 1.6); settle(o); a.q = []; } }
  else if (s.t == 'tell') { const o = AG.find(o => o.id == s.who) || you(), ph = has('phone'); if (s.left == null) { if (o != a && !ph && !go(a, [o.x + (a.x < o.x ? -1.2 : 1.2), o.z, o.h], dt, v) && Math.hypot(a.x - o.x, a.z - o.z) > 2) return; a.to = null; if (o != a && o.hold > 0) { a.use = 'wait'; return; } s.left = s.d = 6; s.ph = ph && o != a; if (o != a) { o.hold = s.d; o.why = 'talk'; o.to = null; } say(a, LINKS[s.l].s[0], 2.2); }
    a.use = 'talk'; s.left -= dt; if (!s.r && s.left < 1.9) { s.r = 1; a.say = null; say(o, LINKS[s.l].s[1], 1.9); }
    if (s.left <= 0) { const b = a.b, T = LINKS[s.l].b; shut(b); b.told = null; b.c = 0; b.fix = { t: T, l: s.l, p: 0, c: 0, t0: b.t2, more: T == 'draw' ? a.t : null }; a.carry = null; a.b = a.j = null; a.q = []; } } }
function train(dt) { if (!S.rail) return; const T = TR, j = S.job; if (T.s == 'away') { if ((T.t -= dt) <= 0) { T.s = 'in'; T.x = -300; T.load = 3; T.eng = S.rail > 1 ? 3 : 0; T.w = 0; EV.push(['toot']); } }
  else if (T.s == 'in') { T.x += dt * Math.max(2, Math.min(38, (-4.5 - T.x) * .55)); if (T.x > -4.8) { T.x = -4.6; T.s = 'stop'; T.t = 1.5; } }
  else if (T.s == 'stop') { T.w += dt; if ((T.t -= dt) <= 0) { T.t = 1.3; const ok = b => !b.c && !b.fix && !b.told, b = T.load && j && j.gone == null && j.bl.find(b => ok(b) && j.ch[b.s]?.t == 'cut'), f = T.eng && j && j.gone == null && j.bl.find(b => ok(b) && j.ch[b.s]?.t == 'fit' && b.p < .5); if (b) { log(b, { k: 'cut', w: 'train', t0: S.clk, t1: S.clk }); b.rail = 1; b.p = 0; b.s++; T.load--; } else if (f) { f.p = .5; T.eng--; } else if (T.w > 14 || !T.load && !T.eng) T.s = 'out'; } }
  else { T.x -= dt * Math.max(2, Math.min(38, (-4 - T.x) * .6)); if (T.x < -300) { T.s = 'away'; T.t = 34; } } }
function crane(dt) { const j = S.job; if (!j || j.gone != null) return; if (!j.lift) { const b = j.bl.find(b => b.s < j.ch.length && j.ch[b.s].t == 'lift' && !b.fix && !b.told); if (b) { j.lift = { i: b.i, t: 0, d: 2.6 + S.ashore.length * .5 }; log(b, { k: 'lift', w: 'crane', t0: S.clk }); } }
  else { const l = j.lift, b = j.bl[l.i]; l.t += dt; if (l.t >= l.d) { shut(b); b.pad = null; j.lift = null; next(j, b); } } }
/* repairs come and go on the tide */
function dock() { if (!S.pl.dock) return; const d = S.dock; if (!d) { if (slack()) { const top = Math.max(2, S.built.findLastIndex(n => n)), ship = Math.min(5, 2 + (R() * (top - 1) | 0)), n = SHIPS[ship].bl, T = ['build', 'paint', 'fit', 'wire'].filter(k => S.st[k].own); S.dock = { ship, mk: S.mk, w: SHIPS[ship].w * mkW(S.mk), ch: [{ t: 'any', at: 'ship' }], pay: Math.round(quote(ship) * .3), fixT: [], lead: [], repair: 1, bl: Array.from({ length: n }, (_, i) => ({ i, s: 0, p: 0, c: 0, hid: [], tr: [], fix: R() < .55 ? { t: pick(T), p: 0, c: 0, t0: S.clk } : null })) }; S.dock.bl.forEach(b => { if (!b.fix) b.s = 1; }); EV.push(['arrive']); } }
  else if (d.gone == null && d.bl.every(b => b.s >= 1) && slack()) { d.gone = 0; S.cash += d.pay; S.earned += d.pay; EV.push(['repaired', d.pay]); } }
/* ships you keep sail for you and pay by the minute */
export const berths = () => 2 + S.moor, rate = f => quote(f.ship, f.mk) / 900, income = () => S.fleet.reduce((a, f) => a + rate(f), 0);
let shop = 0;
function office(dt) { if (!S.pl.office || !S.auto || (shop += dt) < 3) return; shop = 0; const A = []; for (const k of ORDER) if (S.st[k].own) A.push('hire:' + k, 'tool:' + k); A.push('road:', 'men:', 'rail:'); const c = a => { const [t, k] = a.split(':'); return price[t](k) ?? 1e99; }, b = A.filter(a => canBuy(a) && c(a) < S.cash * .3).sort((a, b) => c(a) - c(b))[0]; if (b) buy(b); }
export function step(dt) { S.clk += dt; const inc = income() * dt; S.cash += inc; S.earned += inc; crew(); office(dt); for (const y of systems) y.step?.(dt, S.sys[y.id]); const j = S.job;
  if (S.dock?.gone != null) { S.dock.gone += dt; if (S.dock.gone > 6) S.dock = null; } train(dt); crane(dt); dock();
  for (const a of AG) { tick(a, dt); if (a.use && j && a.role != 'owner') j.use[a.use] = (j.use[a.use] || 0) + dt; } for (let i = AG.length; i--;) if (AG[i].dead) AG.splice(i, 1);
  if (!j) return; if (j.gone != null) { j.gone += dt; if (j.gone > 5.5) { S.job = null; take(offer()); } return; }
  const D = j.bl.filter(b => b.s >= j.ch.length && !b.fix && !b.told).length;
  if (j.asks && !j.ask && D >= 2 && D < j.bl.length && R() < dt * .15) { j.asks--; j.ask = { w: pick(WANTS), n: has('cabin') ? 1 : 2 }; AG.push({ id: ++id, role: 'owner', n: 0, x: -60, z: -4.7, h: 0, q: [], hold: 0, lane: 0, look: 1 }); EV.push(['ask']); j.askT = S.clk; }
  if (j.ask && S.clk - j.askT > 40) answer(false);
  if (!j.ask) for (const a of AG) if (a.role == 'owner') a.bye = 1;
  if (D == j.bl.length) { j.ask = null; j.ready ??= S.clk; if (slack()) { for (const a of AG) if (a.role != 'owner' && R() < .6) say(a, pick(['Hooray!', 'There she goes', 'Well done all']), 4); pay(j); } } }
export function answer(y) { const j = S.job; if (!j?.ask) return; if (y) { j.extra += has('cabin') ? .5 : .25; j.bl.filter(b => b.s >= j.ch.length && !b.fix).slice(0, j.ask.n).forEach(b => { b.s = j.ch.length - 1; b.fix = { t: 'paint', more: 'build', p: 0, c: 0, t0: S.clk, own: 1 }; }); } j.ask = null; }
function pay(j) { const s = SHIPS[j.ship], q = Math.max(30, Math.round(100 - 100 * j.missed / j.bl.length)), left = tidesLeft(j), time = left > 0 ? 1 + .2 * Math.min(4, left) : Math.max(.4, 1 + .2 * left);
  const p = Math.round(quote(j.ship, j.mk, j.tr) * time * (1 + j.extra) * (j.tr == 'fussy' ? (q == 100 ? 1.6 : .67) : .6 + .4 * q / 100)); const kept = j.keep = S.keep && j.ship > 1;
  if (kept) { S.fleet.push({ ship: j.ship, mk: j.mk, name: j.name }); S.fleet.sort((a, b) => rate(b) - rate(a)); while (S.fleet.length > berths()) { const o = S.fleet.pop(); S.cash += quote(o.ship, o.mk) * .4; } S.cash += p * .1; } else { S.cash += p; S.earned += p; }
  S.built[j.ship]++; const lessons = 2 + j.ship + j.mk + (q == 100 ? 1 : 0); S.ins += lessons;
  const T = Object.values(j.use).reduce((a, b) => a + b, 0) || 1, av = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
  j.res = { id: j.id, name: j.name, ship: j.ship, mk: j.mk, tr: j.tr, pay: p, kept, q, left, lessons, secs: (j.ready ?? S.clk) - j.t0, eff: (j.use.work || 0) / T, use: Object.fromEntries(Object.entries(j.use).map(([k, v]) => [k, v / T])), back: j.back, saved: j.saved, m: { freq: j.bl.length * 60 / Math.max(10, S.clk - j.t0), lead: av(j.lead), fail: 100 * j.bl.filter(b => b.bad).length / j.bl.length, restore: av(j.fixT) } };
  S.log.push(j.res); if (S.log.length > 30) S.log.shift(); j.gone = 0; EV.push(['launch', j.res]);
  if (j.ship == SHIPS.length - 1 && j.mk == S.mk && ++S.big >= linersFor(S.mk)) { S.mk++; S.big = 0; EV.push(['mark', S.mk]); } if (S.n >= 4 && !S.book) { S.book = 1; EV.push(['book']); } S.hand = S.hand.length ? S.hand : deal(); }
/* ---- changes: bought with lessons, whenever you like ---- */
export const worst = r => Object.entries(r.use).filter(([k]) => k != 'work').sort((a, b) => b[1] - a[1])[0]?.[0] || 'walk';
export const cardCost = () => Math.round(4 + S.picks * 1.6 + S.picks ** 2 * .1);
export function deal(n = 3) { const r = S.log[S.log.length - 1], w = r ? worst(r) : 'walk', own = Object.fromEntries(ORDER.map(k => [k, S.st[k].own])), P = Object.keys(CARDS).filter(k => { const c = CARDS[k]; return (c.many ? S.picks > 7 : !has(k)) && (!c.book || S.book) && (!c.need || c.need(own)) && (!c.rare || S.picks > 2); }), H = [];
  const t = P.filter(k => CARDS[k].w == w); if (t.length) H.push(pick(t)); while (H.length < Math.min(n, P.length)) { const c = pick(P); if (!H.includes(c)) H.push(c); } return H; }
export function choose(k) { const c = cardCost(); if (!S.hand.includes(k) || S.ins < c) return false; S.ins -= c; S.picks++; S.cards[k] = lv(k) + 1; S.hand = deal(); EV.push(['card', k]); return true; }
export function reroll() { if (S.ins < 2) return; S.ins -= 2; S.hand = deal(); }
/* ---- a new yard ---- */
export const plansFor = () => S.mk ? Math.floor((S.earned / 200000) ** .32) : 0;
export function move() { const n = plansFor(); if (!n) return false; const o = { ...S, plans: S.plans + n }; load(fresh(o)); return true; }
export function learnPerk(k) { const c = perkCost(k); if (S.plans < c) return false; S.plans -= c; S.perks[k] = perk(k) + 1; return true; }
