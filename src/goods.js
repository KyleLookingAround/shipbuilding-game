/* Goods, and how they get about. Nothing here is a number ticking up: a thing is made somewhere, stands in a pile, rides on a cart or a boat, and is used up.
   Positions come from layout.js, recipes from PLACES in content.js. World.js draws what this holds. */
import * as G from './core.js'; import { LAYOUT as L } from './layout.js'; import { GOODS, PLACES, SHIPS, CHAIN } from './content.js';
const R = Math.random, S = () => G.S; let me = null;

/* ---- roads ---- */
/* the same smooth curve that the world draws (centripetal Catmull-Rom), as points a few metres apart */
export function curve(P, step = 3) { const Q = [[2 * P[0][0] - P[1][0], 2 * P[0][1] - P[1][1]], ...P, [2 * P[P.length - 1][0] - P[P.length - 2][0], 2 * P[P.length - 1][1] - P[P.length - 2][1]]], o = []; for (let i = 1; i < Q.length - 2; i++) { const p = [Q[i - 1], Q[i], Q[i + 1], Q[i + 2]], t = [0]; for (let k = 1; k < 4; k++) t[k] = t[k - 1] + Math.max(1e-4, Math.sqrt(Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]))); const n = Math.max(1, Math.round(Math.hypot(p[2][0] - p[1][0], p[2][1] - p[1][1]) / step)); for (let q = 0; q < n; q++) { const u = t[1] + (t[2] - t[1]) * q / n, m = (a, b, c, d) => a.map((v, i) => (v * (d - u) + b[i] * (u - c)) / (d - c)), A = m(p[0], p[1], t[0], t[1]), B = m(p[1], p[2], t[1], t[2]), C = m(p[2], p[3], t[2], t[3]), D = m(A, B, t[0], t[2]), E = m(B, C, t[1], t[3]); o.push(m(D, E, t[1], t[2])); } } o.push(P[P.length - 1]); return o; }
const V = [], E = [], far = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
{ const id = L.roads.map(r => curve(r.p, 4).map(p => { V.push(p); E.push([]); return V.length - 1; })), tie = (a, b) => { const d = far(V[a], V[b]); E[a].push([b, d]); E[b].push([a, d]); }; for (const I of id) for (let i = 1; i < I.length; i++) tie(I[i - 1], I[i]); for (const I of id) for (const e of [I[0], I[I.length - 1]]) { let b = -1, bd = 9; V.forEach((p, k) => { const d = far(p, V[e]), n = Math.abs(k - e); if (d < bd && (!I.includes(k) || n > 6)) { bd = d; b = k; } }); if (b >= 0) tie(e, b); } }
const nearest = p => V.reduce((b, q, i) => far(p, q) < far(p, V[b]) ? i : b, 0), STOP = {}, WAY = {}; for (const k in L.stops) STOP[k] = nearest(L.stops[k]);
const measure = P => { const c = [0]; for (let i = 1; i < P.length; i++) c.push(c[i - 1] + far(P[i], P[i - 1])); return { P, c, L: c[c.length - 1] }; };
/* the way by road between two stops */
export function way(a, b) { const key = a + '>' + b; if (WAY[key]) return WAY[key]; const D = V.map(() => 1e9), F = [], s = STOP[a], t = STOP[b], Q = new Set([s]); D[s] = 0; while (Q.size) { let u = -1; for (const q of Q) if (u < 0 || D[q] < D[u]) u = q; Q.delete(u); if (u == t) break; for (const [v, d] of E[u]) if (D[u] + d < D[v]) { D[v] = D[u] + d; F[v] = u; Q.add(v); } } const P = []; for (let u = t; u != null; u = F[u]) P.push(V[u]); return WAY[key] = measure(P.length > 1 ? P.reverse() : [V[s], [V[s][0] + 1, V[s][1]]]); }
/* a point d metres along: x, z and heading */
export function along(w, d) { d = Math.max(0, Math.min(w.L - .01, d)); let a = 0, b = w.c.length - 1; while (b - a > 1) { const m = a + b >> 1; w.c[m] > d ? b = m : a = m; } const f = (d - w.c[a]) / Math.max(1e-6, w.c[b] - w.c[a]), p = w.P[a], q = w.P[b]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, Math.atan2(-(q[1] - p[1]), q[0] - p[0])]; }
export const BOATS = Object.fromEntries(Object.entries(L.boats).map(([k, P]) => [k, measure(curve(P, 4))]));

/* ---- what a ship is made of ---- */
const useOf = (t, ship) => { const g = t == 'cut' ? 'plate' : t == 'build' ? 'timber' : t == 'fit' ? 'engine' : t == 'wire' ? 'chip' : null; return g && CHAIN[g].ships(ship) && !(g == 'plate' && ship < 2) ? g : null; };
export const perShip = (g, ship) => !CHAIN[g]?.ships(ship) ? 0 : g == 'rope' ? 2 : SHIPS[ship].bl;
export const unit = (g, ship = G.S.job?.ship ?? G.top()) => G.quote(ship) * GOODS[g].share / Math.max(1, g == 'rope' ? 2 : SHIPS[ship].bl);
export const pay = x => G.quote(G.top()) * x;
Object.assign(G.hooks, { has: (t, ship) => { const g = useOf(t, ship); return !g || me.yard[g] > 0; }, take(t, ship) { const g = useOf(t, ship); if (g) me.yard[g] = Math.max(0, me.yard[g] - 1); }, launch: j => j.ship < 2 || me.yard.rope > 1, launched(j) { if (j.ship > 1) me.yard.rope -= 2; me.last = me.bill; me.bill = 0; },
  short(t) { const j = S().job, g = j && useOf(t, j.ship); return g && me.yard[g] < 1 && j.bl.some(b => !b.c && !b.mat && (j.ch[b.s]?.t == t || b.todo?.[t])) ? GOODS[g].n.toLowerCase() : null; }, wind: () => me.wind, supper: () => S().pl.fish && me.fish > 0 && (me.fish--, true), coat: () => S().pl.kelp && me.yard.kelp > 0 && (me.yard.kelp--, true), sold(f) { if (S().pl.breaker) me.hulk += 12; } });

/* ---- the system ---- */
const at = k => me.at[k] ??= { out: 0, in: {}, p: 0, on: false }, SPEED = [8, 14, 19], HOLD = [6, 10, 14], kind = () => Math.min(2, S().age);
const coming = (to, g) => me.carts.reduce((n, c) => n + (c.to == to && c.g == g && c.s && c.s < 5 ? c.n || c.want : 0), 0);
/* how many of a thing the ship on the slip still needs */
const BY = { plate: 'cut', timber: 'build', engine: 'fit', chip: 'wire' };
function left(g, j) { if (!j) return 0; if (g == 'rope') return j.ship > 1 ? 2 : 0; if (!perShip(g, j.ship)) return 0; const t = BY[g], i = j.ch.findIndex(c => c.t == t && !c.join || c.set?.includes(t)); return i < 0 ? 0 : j.bl.filter(b => b.s < i || b.s == i && !(b.todo ? !b.todo[t] || b.todo[t].mat || b.todo[t].p > 0 : b.mat || b.p > 0)).length; }
/* every pile that wants filling: where, what, how much it holds or has coming, how much it would like */
function wants() { const j = S().job, ship = j?.ship ?? 0, W = [], pl = S().pl; for (const g of ['timber', 'plate', 'engine', 'chip', 'rope']) { const n = perShip(g, ship); if (n) W.push({ to: 'yard:' + g, g, have: me.yard[g] + coming('yard:' + g, g), like: left(g, j) + (S().pl[maker[g]] ? Math.ceil(n * .6) : g == 'rope' ? 2 : 1), need: left(g, j), w: 2, yard: 1 }); }
  if (pl.steel) W.push({ to: 'steel', g: 'ore', have: (at('steel').in.ore || 0) + coming('steel', 'ore'), like: 16, w: 1.3 }, { to: 'steel', g: 'scrap', have: (at('steel').in.scrap || 0) + coming('steel', 'scrap'), like: 12, w: 1.2 }); if (pl.foundry) W.push({ to: 'foundry', g: 'ore', have: (at('foundry').in.ore || 0) + coming('foundry', 'ore'), like: 12, w: 1.2 });
  if (pl.space) for (const g of ['engine', 'chip']) W.push({ to: 'space', g, have: (at('space').in[g] || 0) + coming('space', g), like: 9, w: .8 }); return W; }
const maker = Object.fromEntries(Object.keys(PLACES).filter(k => PLACES[k].makes).map(k => [PLACES[k].makes, k]));
function dispatch() { const W = wants(), own = me.carts.filter(c => !c.m), free = own.filter(c => !c.s), H = HOLD[kind()];
  for (const c of free) { let best = null, bs = .02; for (const w of W) { const k = maker[w.g]; if (!S().pl[k] || w.have >= w.like) continue; const left = at(k).out - me.carts.reduce((n, o) => n + (o.from == k && o.s == 1 ? o.want : 0), 0), n = Math.min(H, left, w.like - w.have + 2); if (n < Math.min(3, w.like - w.have)) continue; const d = way(c.at, k).L + way(k, w.to).L, s = w.w * (1 - w.have / w.like) * Math.min(1, n / H + .4) / (1 + d / 900); if (s > bs) { bs = s; best = { from: k, to: w.to, g: w.g, want: Math.floor(n), w }; } }
    if (S().pl.boxes && me.stack > 1) { const s = .25 + .8 * me.stack / 54; if (s > bs) best = { from: 'boxes', to: me.stack % 2 ? 'east' : 'west', g: 'box', want: 2 }; }
    if (best) { if (best.w) best.w.have += best.want; Object.assign(c, { from: best.from, to: best.to, g: best.g, want: best.want, n: 0, s: 1, d: 0 }); } }
  /* what nobody here can bring in time, a merchant does, for money */
  for (const w of W) { const k = maker[w.g], mine = S().pl[k]; if (w.g == 'scrap') continue; const low = w.yard ? Math.min(w.need, mine ? 2 : 99) : 2; if (w.have < low && !me.carts.some(c => c.m && c.to == w.to && c.g == w.g && c.s < 4)) { const n = w.yard ? Math.max(2, Math.min(mine ? 5 : 99, Math.ceil(w.like - w.have))) : 5; me.carts.push({ id: ++me.id, m: 1, at: me.id % 2 ? 'east' : 'west', from: me.id % 2 ? 'east' : 'west', to: w.to, g: w.g, n, s: 3, d: 0 }); } } }
function arrive(c) { const [k, g] = c.to.split(':'); if (c.m) { const cost = Math.round(unit(c.g) * c.n); me.bill += cost; S().cash = Math.max(0, S().cash - cost); G.EV.push(['money', -cost, 'stop:' + c.to, GOODS[c.g].n]); }
  if (k == 'yard') me.yard[g] += c.n; else if (c.g == 'box') G.money(pay(.006) * c.n, 'stop:' + c.to, 'Boxes away'); else at(k).in[c.g] = (at(k).in[c.g] || 0) + c.n; c.n = 0; }
function drive(c, dt) { const v = SPEED[kind()] * (c.m ? 1.5 : 1); if (c.s == 1) { const w = way(c.at, c.from); if ((c.d += v * dt) >= w.L || c.at == c.from) { c.at = c.from; c.s = 2; c.t = 1.6; } }
  else if (c.s == 2) { if ((c.t -= dt) <= 0) { if (c.g == 'box') { c.n = Math.min(c.want, me.stack); me.stack -= c.n; } else { const p = at(c.from); c.n = Math.min(HOLD[kind()], Math.floor(p.out), c.want + 2); p.out -= c.n; } c.d = 0; c.s = c.n ? 3 : 0; } }
  else if (c.s == 3) { if ((c.d += v * dt) >= way(c.from, c.to).L) { c.at = c.to; c.s = 4; c.t = 1.6; } } else if (c.s == 4) { if ((c.t -= dt) <= 0) { arrive(c); c.d = 0; c.s = c.m ? 5 : 0; } }
  else if (c.s == 5 && (c.d += v * dt) >= way(c.to, c.from).L) c.gone = 1; }
/* where a cart is now, for drawing */
export function whereCart(c) { return c.s == 1 ? along(way(c.at, c.from), c.d) : c.s == 3 ? along(way(c.from, c.to), c.d) : c.s == 5 ? along(way(c.to, c.from), c.d) : c.s == 4 ? along(way(c.from, c.to), 1e9) : along(way(c.at, c.at == 'west' ? 'mine' : 'west'), 0); }

export const GUESTS = [];
export const goods = { id: 'goods', fresh: () => ({ yard: { timber: 7, plate: 0, engine: 0, rope: 2, chip: 0, kelp: 0 }, at: {}, carts: [], id: 0, wind: .6, gust: 0, fish: 0, boats: [0, 23, 47], kelp: 0, stack: 0, call: null, wait: 5, hulk: 0, bill: 0, last: 0, tick: 0, rocket: 0, guest: 0, blow: 420, gale: 0, rough: 0, glut: 0 }),
  step(dt, m) { me = m; const s = S(), pl = s.pl; m.gust += dt * .05; m.wind = Math.max(0, Math.min(1, .55 + .33 * Math.sin(m.gust) + .2 * Math.sin(m.gust * 2.7 + 1)));
    /* now and then it blows a gale. Boats that are out come home, nobody sets off, and the fish are thick afterwards */
    m.gale ??= 0; m.rough ??= 0; m.glut ??= 0; m.blow ??= 420; if (m.gale > 0) { if ((m.gale -= dt) <= 0) { m.gale = 0; m.blow = 300 + R() * 240; if (pl.fish) { m.glut = 3; let q = 0; m.boats = m.boats.map(t => t < 2 ? -16 * q++ : t); } G.EV.push(['gale', false, !!pl.fish]); } } else if ((pl.fish || pl.kelp || pl.boxes) && (m.blow -= dt) <= 0) { m.gale = 50; G.EV.push(['gale', true]); }
    m.rough += Math.max(-dt / 14, Math.min(dt / 10, (m.gale > 0 ? 1 : 0) - m.rough)); m.wind = Math.max(m.wind, m.rough);
    /* makers */
    for (const k in pl) { const P = PLACES[k]; if (!pl[k] || !P?.makes || !P.sec) continue; const a = at(k), e = P.eats?.find(g => a.in[g] > 0); a.on = a.out < P.cap && (!P.eats || !!e || a.p > 0); if (!a.on) continue; if (P.eats && !a.p) { a.in[e]--; a.p = 1e-6; } a.p += dt / P.sec; if (a.p >= 1) { a.p = 0; a.out++; } }
    if (pl.breaker) { const a = at('breaker'); if (m.hulk <= 0 && (m.hw = (m.hw ?? 20) - dt) <= 0) { m.hulk = 12; m.hw = 45; } a.on = m.hulk > 0 && a.out < PLACES.breaker.cap; if (a.on && (a.p += dt / 6) >= 1) { a.p = 0; a.out++; m.hulk--; } }
    /* carts */
    const n = Object.keys(pl).reduce((q, k) => q + (pl[k] && PLACES[k]?.cart || 0), 0) + (s.carts || 0), own = m.carts.filter(c => !c.m); if (own.length < n) { const home = Object.keys(pl).filter(k => PLACES[k]?.cart && STOP[k] != null); m.carts.push({ id: ++m.id, at: home[m.id % home.length] || 'west', s: 0, d: 0, n: 0 }); }
    if ((m.tick += dt) > .5) { m.tick = 0; dispatch(); } for (const c of m.carts) if (c.s) drive(c, dt); m.carts = m.carts.filter(c => !c.gone);
    /* rowing boats after fish, and the boat to the sea farm */
    if (pl.fish) m.boats.forEach((t, i) => { if (m.gale > 0 && t < 2) return; t += dt; if (t > 74) { t = 0; const k = 1 + (R() * 3 | 0) + (m.glut > 0 ? 2 : 0); m.glut = Math.max(0, m.glut - 1); m.fish = Math.min(18, m.fish + k); G.money(pay(.011) * k, 'fish', 'Catch'); } m.boats[i] = t; });
    if (pl.kelp && !(m.gale > 0 && m.kelp < 2) && (m.kelp += dt) > 58) { m.kelp = 0; m.yard.kelp = Math.min(24, m.yard.kelp + 8); G.EV.push(['landed', 'yard:kelp']); }
    /* your ships at sea */
    s.fleet.forEach((f, i) => { f.t = (f.t ?? i * 17 % 80) + dt; const T = 96 + i % 5 * 13; if (f.t > T * .42 && !f.paid) { f.paid = 1; G.money(G.voyage(f), 'ship:' + i, f.name); } if (f.t > T) { f.t = 0; f.paid = 0; } });
    /* a ship at the terminal: in, unload box by box, away */
    if (pl.boxes) { const c = m.call; if (!c) { if (!(m.gale > 0) && (m.wait -= dt) < 0) { const own = s.fleet.filter(f => f.ship > 4), f = own.length && R() < .5 ? own[R() * own.length | 0] : null; m.call = { ship: f ? f.ship : 7, name: f?.name || null, hue: f ? f.name.length * 3 + f.ship : 3 + (R() * 5 | 0), n: 12, s: 'in', t: 0 }; } } else { c.t += dt; if (c.s == 'in' && c.t > 20) { c.s = 'work'; c.t = 0; } else if (c.s == 'work') { if (c.t > 2.6 && m.stack < 54) { c.t = 0; c.n--; m.stack++; if (c.n <= 0) { c.s = 'out'; } } } else if (c.s == 'out' && c.t > 20) { m.call = null; m.wait = 6 + R() * 10; } } }
    /* rockets go up when there is something to send */
    if (pl.space) { const a = at('space'); if (m.rocket > 0) { m.rocket += dt; if (m.rocket > 26) m.rocket = 0; } else if (a.in.engine >= 6 && a.in.chip >= 6) { a.in.engine -= 6; a.in.chip -= 6; m.rocket = .01; G.money(pay(.45), 'space', 'Lift-off'); G.EV.push(['rocket']); } }
    /* visitors walk down to the old steamer */
    const w = BOATS.visitors; if (pl.museum && (m.guest -= dt) < 0 && GUESTS.length < 12) { m.guest = 5 + R() * 7; GUESTS.push({ id: 9000 + (R() * 900 | 0), role: 'guest', x: w.P[0][0], z: w.P[0][1], h: 0, d: 0, dir: 1, hold: 0, look: R() * 4 | 0, off: R() * 2 - 1, st: 0 }); }
    for (let i = GUESTS.length; i--;) { const g = GUESTS[i]; if (!pl.museum) { GUESTS.splice(i, 1); continue; } if (g.hold > 0) { g.hold -= dt; continue; } g.d += dt * 4.4 * g.dir; const [x, z] = along(w, g.d); g.x = x + g.off; g.z = z + g.off * .6; if (g.dir > 0 && g.d >= w.L) { g.dir = -1; g.hold = 9 + R() * 8; G.money(pay(.007), 'museum', 'Ticket'); } else if (g.dir < 0 && g.d <= 0) GUESTS.splice(i, 1); } } };
G.systems.push(goods);
export const now = () => me = S().sys.goods;
/* a plain sentence or two about what a place is doing */
export function status(k) { const m = now(), P = PLACES[k], a = m.at[k], n = g => GOODS[g].n.toLowerCase(); if (P.makes && k != 'breaker') { if (!a) return 'Starting up.'; const e = P.eats?.map(g => `${a.in[g] || 0} ${n(g)}`).join(' and '); return `${a.out} ${n(P.makes)} ready to collect. ` + (P.eats ? a.on ? `${e} left to use.` : a.out >= P.cap ? 'No room for more until a cart comes.' : 'Waiting for ore.' : a.on ? 'Making more.' : 'No room for more until a cart comes.'); }
  return k == 'breaker' ? m.hulk > 0 ? `Cutting up a ship. ${m.hulk} loads left in her, ${a?.out || 0} ready to collect.` : 'Waiting for the next old ship.' : k == 'fish' ? `${m.fish} fish on the slab.` + (m.gale > 0 ? ' It’s blowing a gale, so boats are staying in.' : m.glut > 0 ? ' Big catches after the gale.' : '') : k == 'boxes' ? `${m.stack} boxes on the quay, room for 54. ` + (m.call ? m.call.s == 'work' ? `${m.call.n} still aboard ${m.call.name || 'the ship alongside'}.` : m.call.s == 'in' ? 'A ship is coming in.' : 'A ship is leaving.' : 'Nothing alongside.') : k == 'wind' ? `Blowing at ${Math.round(m.wind * 100)}%. Machines are running ${Math.round(m.wind * 30)}% faster.` : k == 'kelp' ? `${m.yard.kelp} bales at the paint shop.` : k == 'museum' ? `${GUESTS.length} visitors about.` : k == 'space' ? `${a?.in.engine || 0} of 6 engine parts and ${a?.in.chip || 0} of 6 chips for the next launch.` : ''; }
