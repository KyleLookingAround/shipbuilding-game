/* Carts keeping out of each other's way: which side of the street they drive on, the gap behind the one in front, giving way to the tram, and where each one stands when there's nothing to fetch.
   goods.js decides where a cart goes. This only says exactly where on the road it is, and when it has to wait. */
import * as G from './core.js'; import { along, way } from './goods.js'; import { LINES, RACKS } from './ride.js'; import { LAYOUT as L } from './layout.js';
const LANE = 1.4, KERB = 4.2, LONG = 5.4, PATIENCE = 5, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/* how far a point is from the tram's track, and the nearest bit of it */
const track = (x, z) => { const P = LINES.tram.P; let b = [1e9]; for (let i = 1; i < P.length; i++) { const p = P[i - 1], u = P[i][0] - p[0], v = P[i][1] - p[1], t = clamp(((x - p[0]) * u + (z - p[1]) * v) / (u * u + v * v || 1), 0, 1), X = p[0] + u * t, Z = p[1] + v * t, d = Math.hypot(x - X, z - Z); if (d < b[0]) b = [d, X, Z]; } return b; };
/* the tram has one side of the street to itself, so once it's running both lanes for carts move over */
const moved = w => w.over ??= { L: w.L, c: w.c, P: w.P.map(([x, z]) => { const [d, X, Z] = track(x, z), k = clamp((5.5 - d) / 2.3, 0, 1) * .9 / (d || 1); return [x + (x - X) * k, z + (z - Z) * k]; }) };
export const onRoad = (w, d, side = LANE) => { const [x, z, a] = along(LINES.tram.on() ? moved(w) : w, d); return [x + Math.sin(a) * side, z + Math.cos(a) * side, a]; };
/* which road a cart is on. One that's loading is still at the end of the way it came by */
const going = c => c.s == 3 || c.s == 4 ? way(c.from, c.to) : c.s == 5 ? way(c.to, c.from) : way(c.at, c.from), waiting = c => !c.s || c.s == 1 && !c.d && !!c.park;
export const cartSpot = c => waiting(c) ? c.park || onRoad(way(c.at, c.at == 'west' ? 'mine' : 'west'), 4, KERB) : c.s == 2 ? c.stood || onRoad(way(c.at, c.at == 'west' ? 'mine' : 'west'), 0) : onRoad(going(c), c.s == 4 ? 1e9 : c.d);
/* a place at the kerb, off the tram's track, clear of workshops, doorways, shelters and stops, and with nobody in it */
const DOORS = L.edges.map(e => e.split(' ')).filter(([a, b]) => /in/.test(a + b)).map(e => e.map(k => L.nodes[k])).filter(([a, b]) => a && b), by = ([p, q], x, z) => { const u = q[0] - p[0], v = q[1] - p[1], t = clamp(((x - p[0]) * u + (z - p[1]) * v) / (u * u + v * v || 1), 0, 1); return Math.hypot(x - p[0] - u * t, z - p[1] - v * t); };
const roomy = (x, z) => track(x, z)[0] > 2.9 && !DOORS.some(e => by(e, x, z) < 3.4) && !RACKS.some(r => Math.hypot(r.x - x, r.z - z) < 5) && !LINES.tram.stops.some(s => Math.hypot(s.x - x, s.z - z) < 4.6) && !Object.values(G.ROOMS).some(r => { const [u, v] = r.of(x, z); return Math.abs(u) < 12.5 && Math.abs(v) < 9; }), ROADS = L.roads.flatMap(r => r.p);
export function park(c, all) { const w = way(c.at, c.at == 'west' ? 'mine' : 'west'); let first = null; for (let n = 0; n < 16; n++) for (const side of [KERB, -KERB]) { const d = 4 + n * 6.6; if (d > w.L) break; const p = onRoad(w, d, side); first ??= p; if (roomy(p[0], p[1]) && !all.some(o => o != c && o.park && waiting(o) && Math.hypot(o.park[0] - p[0], o.park[1] - p[1]) < 6.2) && !ROADS.some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 3)) return c.park = p.map(v => +v.toFixed(2)); } return c.park = first.map(v => +v.toFixed(2)); }
/* where each one is, worked out once a step */
const AT = new Map(); let trams = [];
export function look(all) { AT.clear(); for (const c of all) { if (!c.s && !c.park) park(c, all); if (!waiting(c)) AT.set(c, cartSpot(c)); } const T = LINES.tram; trams = []; if (T.on()) for (let i = 0; i < T.n; i++) for (const t of [0, .5, 1]) trams.push(T.car(i, G.S.clk + t)); }
/* does this one have to wait? Behind whoever's in front, for a tram about to cross, or to pull out. Nobody waits for ever, so two that are stuck sort themselves out */
export function held(c, dt) {
  const [x, z, a] = AT.get(c) || onRoad(going(c), c.d), u = Math.cos(a), v = -Math.sin(a), rel = (X, Z) => [(X - x) * u + (Z - z) * v, (X - x) * -v + (Z - z) * u];
  let w = false; for (const [o, [X, Z, b]] of AT) { if (o == c) continue; const [f, l] = rel(X, Z); if (Math.abs(l) > 1.6 || f > LONG + 1.2 || f < -.4 && !(waiting(c) && f > -LONG)) continue; const still = o.s == 2 || o.s == 4; if (!still && Math.cos(a - b) < -.2) continue; if (f > .4 || waiting(c) || o.id < c.id) { w = true; break; } }
  if (!w && !waiting(c)) w = trams.some(t => { const [f, l] = rel(t.x, t.z); return f > 2.6 && f < LONG + 2.4 && Math.abs(l) < 2; });
  if (!w) { c.wait = 0; if (waiting(c)) { c.park = null; AT.set(c, [x, z, a]); } return false; }
  c.wait = (c.wait || 0) + dt; if (c.wait > PATIENCE + 2.5) c.wait = 0; return c.wait < PATIENCE; }
