/* What becomes of a ship. The person who names her and breaks a bottle on her bow, and the register: every ship you've ever built, how the job went and where she is now.
   Nobody here holds the yard up. If they're late for a launch, she goes without them. */
import * as G from './core.js'; import { GUESTS } from './goods.js'; import { walk } from './stages.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S, me = () => S().sys.lives, GATE = [-66, -4.7];
const go = (g, [x, z], dt, v) => { const m = Math.hypot(x - g.x, z - g.z), d = v * dt; if (m <= d) { g.x = x; g.z = z; return true; } g.x += (x - g.x) / m * d; g.z += (z - g.z) / m * d; return false; }, say = (g, s, t = 2.4) => { g.say = s; g.st = t; };

/* ---- the launch ---- */
/* the bottle hangs on a rope from her rail. SWING is how long it takes to reach her */
export const SWING = .55, guest = { id: 8006, role: 'guest', look: 2, mine: 1, x: 0, z: 0, h: 0, hold: 0, st: 0, carry: null };
/* where they stand, where the rope is tied, and where the bottle lands */
export const bow = (ship, j = G.slip()) => { const s = G.SHIPS[ship], x = s.L * .4, z = v => G.berth(ship, j).z + G.half(ship, x, v); return { x, stand: [x, z(.8) + 2.8], tie: [x, .95 + s.H, z(1)], hit: [x, .95 + s.H * .3, z(.35)] }; };
let on = null; export const bottle = () => on;
const close = j => { const n = j.bl.length, end = G.bound(j) ? j.wet : G.last(j); return j.bl.filter(b => b.s >= end && !b.fix && !b.told).length >= n * .65; };
function naming(dt) { const s = S(), j = G.slip(), i = GUESTS.indexOf(guest); if (guest.st > 0 && (guest.st -= dt) <= 0) guest.say = null;
  if (!on) { if (j && j.ship > 1 && j.gone == null && close(j)) { on = { id: j.id, name: j.name, ship: j.ship, s: 'walk', t: 0 }; [guest.x, guest.z] = GATE; guest.v = null; guest.wave = false; if (i < 0) GUESTS.push(guest); } else if (i >= 0) GUESTS.splice(i, 1); return; }
  on.t += dt; const off = [s.job, s.two, s.quay].find(j => j?.id == on.id), b = bow(on.ship, off ?? { roll: on.out }); on.out = off?.roll ?? on.out; const gone = !off || off.gone != null || off == s.quay;
  if (on.s == 'walk') { /* they hurry once she's ready to go */ if (walk(guest, b.stand, dt, off?.ready != null ? 9 : 6)) { on.s = 'wait'; say(guest, pick(['Is this the right end?', 'It’s heavier than it looks', 'I’ve been practising'])); } else if (gone) { on.s = 'bye'; on.t = 0; say(guest, pick(['Have I missed it?', 'Wait for me!'])); } }
  else if (on.s == 'wait') { if (gone) { on.s = 'swing'; on.t = 0; say(guest, `I name this ship ${on.name}!`, 3.4); } }
  else if (on.s == 'swing') { if (on.t > SWING) { on.s = 'bye'; on.t = 0; on.hit = 1; guest.wave = true; G.EV.push(['bottle', on.name]); } }
  else if (on.t > 5.5 && walk(guest, GATE, dt, 6)) on = null; else if (on.t > 5.5) guest.wave = false; }

/* ---- the register ---- */
/* one line for each ship: number, name, kind, size, price, tides to spare, problems, how sound she was, which yard, and what became of her: 0 sold, 1 in your fleet, 2 broken up, 3 sold on after sailing for you */
const line = r => ({ i: r.id, n: r.name, k: r.ship, m: r.mk, p: Math.round(r.pay || 0), l: r.left, b: r.back, q: r.q, y: S().yard, f: r.kept ? 1 : 0, v: 0 }), MOST = 900;
let look = 0, had = -1; function register(m) { const L = S().log, z = L.at(-1), F = [...S().fleet, ...G.hooks.others()]; if (z && z.id != m.last) { m.last = z.id; for (const r of L) if (!m.reg.some(e => e.i == r.id && e.y == S().yard)) m.reg.push(line(r)); while (m.reg.length > MOST) { const i = m.reg.findIndex(e => e.f != 1); m.reg.splice(Math.max(0, i), 1); } }
  /* voyages count up now and then, so look a few times a second, and at once when a ship comes or goes */ if (F.length == had && S().clk < look && S().clk > look - 1) return; had = F.length; look = S().clk + .3; const at = F.map(f => [f.id, f.name, f.trips, f.refits]).join(); if (at == m.at) return; m.at = at; const mine = new Set();
  /* names come round again, so go by her number. Ships kept before the register began have none */
  for (const f of F) { let e = f.id && m.reg.find(e => e.i == f.id && e.y == S().yard) || m.reg.findLast(e => e.n == f.name && e.k == f.ship && !mine.has(e)); if (!e) m.reg.push(e = line({ id: 0, name: f.name, ship: f.ship, mk: f.mk })); e.f = 1; e.v = f.trips || 0; if (f.refits) e.r = f.refits; mine.add(e); }
  for (const e of m.reg) if (e.f == 1 && !mine.has(e)) e.f = S().pl.breaker ? 2 : 3; }
export const registered = () => me()?.reg || [];
G.systems.push({ id: 'lives', fresh: () => ({ reg: [], last: 0, at: '' }), step(dt, m) { naming(dt); register(m); } });
/* the register goes with you to a new yard */
const moved = G.hooks.moved; G.hooks.moved = old => { const m = old?.sys?.lives; return m ? { ...moved(old), lives: { reg: m.reg.map(e => e.f == 1 ? { ...e, f: 3 } : e), last: 0, at: '' } } : moved(old); };
