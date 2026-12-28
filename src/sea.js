/* The sea beyond the river. A ship of yours that sails out is on her way to a port, and comes home when she's been. How long she's gone and what she's paid go by how far it is.
   Ports ask for things. The gale that reaches the yard crosses the chart first, so you can see it coming, and any ship it catches is slowed, knocked about and paid less.
   You choose where each one goes. Left alone, a captain picks. ui.js draws the chart and coast.js has the land. */
import * as G from './core.js'; import { settled } from './ocean.js'; import { ASKS, AT, CLEAN, PORTS, SHIPS } from './content.js'; import { CHART } from './coast.js'; import { along, curve, measure } from './goods.js'; import { span } from './voyages.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S, me = () => G.S.sys.sea;
/* where a place is on the chart. Far places are pulled in, the same way tools/chart.py does it */
export const spot = ([lat, lon]) => { const x = (lon - CHART.lon) * .72, y = CHART.lat - lat, r = Math.hypot(x, y) || 1e-9, k = CHART.size * r ** CHART.pow / r; return [CHART.x + x * k, CHART.y + y * k]; };
const HOME = [53.5, -3.4], WAY = {}; export const port = id => PORTS.find(p => p.id == id), course = id => WAY[id] ??= measure(curve([HOME, ...port(id).via, port(id).at].map(spot), 2)), home = spot(HOME);

/* ---- who can go where ---- */
/* small boats keep to the seas near home */
export const sort = (w, k) => w == 'any' || w == 'folk' && !!SHIPS[k].beds || w == 'small' && k > 0 && k < 4 || w == 'cargo' && k >= AT.cargo && !SHIPS[k].beds || w == 'box' && (k == AT.container || k == AT.wing) || w == 'lift' && (k == AT.lifter || k == AT.wind) || w == 'gas' && (k == AT.gas || k == AT.hydrogen);
/* the floating towns are only there once you've sold one */ export const there = p => !p.raft || settled() > 0;
export const reach = (k, p) => there(p) && p.sec <= (k < 2 ? 50 : k < 4 ? 155 : k == AT.ferry ? 165 : 999);
/* what she could bring the yard from there */
export const goods = (k, p) => p.g == 'folk' ? SHIPS[k].beds ? 'folk' : '' : p.g && k >= AT.cargo && !SHIPS[k].beds && (p.g != 'chip' || S().age >= CLEAN) ? p.g : '';
const MATCH = 1.15, FRIEND = .06, PRIZE = 2.5, LOST = .85; export const FRIENDS = 5;
export const asking = p => me()?.asks.find(a => a.p == p), friend = p => me()?.fr[p] || 0;
/* what a voyage there pays, against one along the coast */
export const worthIt = (f, p, a = asking(p.id)) => { const T = span(S().fleet.indexOf(f)); return .95 * (T + p.sec) / T * (sort(p.likes, f.ship) ? MATCH : 1) * (1 + FRIEND * friend(p.id)) * (a && sort(ASKS[a.i][1], f.ship) ? PRIZE : 1); };
/* where she'll go next: where you've said, or wherever her captain likes */
function decide(f) { if (f.way && !f.port && !f.go) f.port = PORTS.find(p => p.g == f.way)?.id; const to = f.once || f.port; f.once = 0; if (to && reach(f.ship, port(to))) return to; const L = PORTS.filter(p => reach(f.ship, p)), want = me().asks.filter(a => sort(ASKS[a.i][1], f.ship) && reach(f.ship, port(a.p)) && !S().fleet.some(o => o != f && o.go == a.p && o.sea != null && o.sea < port(a.p).sec / 2)); if (want.length && R() < .4) return pick(want).p; return pick(L.flatMap(p => sort(p.likes, f.ship) ? [p, p, p] : [p])).id; }

/* ---- weather ---- */
/* the next gale, from where it starts to where it dies away. q is how long until it's here, less than nothing until then */
const FROM = [[14, 236], [52, 96], [128, 8]], OFF = [[332, 14], [318, 70], [300, 6]], COMING = 300, STAYS = 50, GOING = 70; export const WIDE = 23;
export const gale = (ahead = 0) => { const w = me()?.st; if (!w) return null; const q = w.q + ahead; if (q > STAYS + GOING) return null; const [a, b, u] = q < 0 ? [FROM[w.p], home, 1 + q / COMING] : q < STAYS ? [home, home, 0] : [home, OFF[w.p], (q - STAYS) / GOING], e = u, bow = Math.sin(Math.PI * Math.max(0, Math.min(1, u))) * 14; return { x: a[0] + (b[0] - a[0]) * e, y: a[1] + (b[1] - a[1]) * e - bow, r: WIDE * Math.min(1, q < 0 ? .45 + (q + COMING) / 160 : 1, q > STAYS ? 1.1 - (q - STAYS) / GOING : 1), q }; };
function blow(m, dt) { const g = S().sys.goods, w = m.st; if (!w) { if (g.gale > 0 || g.brew && g.blow < COMING) m.st = { p: R() * 3 | 0, q: g.gale > 0 ? 0 : -g.blow }; return; } w.q = g.gale > 0 ? Math.max(0, w.q) + dt : w.q < 0 && g.blow < COMING + 60 ? -g.blow : w.q + dt; if (w.q > STAYS + GOING) m.st = null; }
/* where a ship of yours is on the chart, and which way she's heading */
export const whereabouts = f => { if (f.sea == null || !f.go) return null; const w = course(f.go), D = port(f.go).sec, u = f.sea / D, out = u < .47, q = out ? u / .47 : u > .53 ? (1 - u) / .47 : 1, [x, y, a] = along(w, w.L * Math.min(1, Math.max(0, q))); return { x, y, a: out || u <= .53 ? a : a + Math.PI, in: u >= .47 && u <= .53, back: u > .53 }; };
const caught = (x, y, g) => !!g && Math.hypot(x - g.x, y - g.y) < g.r;
/* would she run into it on the way? Looked at from where she lies, before she sets off */
function meets(f, id, from, lead) { const w = course(id), D = port(id).sec, half = D * .47; for (let t = 0; t < half; t += 6) { const g = gale(lead + t), q = from ? 1 - t / half : t / half; if (!g) return false; const [x, y] = along(w, w.L * q); if (caught(x, y, g)) return true; } return false; }

/* ---- a voyage ---- */
/* she's ready to leave her anchor. True if she should stay for now */
G.hooks.stay = (f, left) => { const m = me(); if (!m) return false; f.go = f.next ??= decide(f); if (!m.wait || (f.held || 0) > 220 || !meets(f, f.go, 0, left)) return false; f.held = (f.held || 0) + 1; return true; };
G.hooks.depart = f => { f.go = f.next || decide(f); f.next = null; f.held = 0; f.sea = 0; f.hit = 0; f.mul = 1; };
/* out at sea. True until she's back at the mouth of the river */
G.hooks.leg = (f, dt) => { const m = me(), p = port(f.go); if (!m || !p) return false; const was = f.sea / p.sec, at = whereabouts(f), g = gale(), wet = !at.in && caught(at.x, at.y, g);
  if (at.in && m.wait && was > .52 && (f.held || 0) < 220 && meets(f, f.go, 1, 0)) { f.held = (f.held || 0) + dt; return true; }
  f.sea += dt * (wet ? .55 : 1); if (wet) { f.hit = (f.hit || 0) + dt; f.blown = 1; if (f.hit > 10 && !f.lost) { f.lost = 1; G.EV.push(['caught', f.name]); } } const u = f.sea / p.sec;
  if (was < .5 && u >= .5) { f.mul = worthIt(f, p) * (f.lost ? LOST : 1); f.lost = 0; f.hit = 0; f.way = goods(f.ship, p); const a = asking(p.id); if (a && sort(ASKS[a.i][1], f.ship)) { m.asks.splice(m.asks.indexOf(a), 1); m.done = (m.done || 0) + 1; m.fr[p.id] = Math.min(FRIENDS, friend(p.id) + 1); f.won = 1; G.EV.push(['served', f.name, p.n, m.fr[p.id]]); } }
  if (u < 1) return true; if (f.lost) { f.mul *= LOST; f.lost = 0; } f.held = 0; return false; };
G.hooks.fare = f => f.mul || 1;

/* ---- what ports ask for ---- */
export const WAITS = [840, 480]; function ask(m, dt) { for (const a of m.asks) a.t -= dt; m.asks = m.asks.filter(a => a.t > 0); const F = S().fleet; if (!F.length || (m.n -= dt * (F.length > 5 ? 1.5 : 1)) > 0) return; m.n = 260 + R() * 160; if (m.asks.length > 2) return; const can = ([p, w]) => F.some(f => sort(w, f.ship) && reach(f.ship, port(p))), L = ASKS.map((a, i) => [...a, i]).filter(a => !asking(a[0]) && a[3] != m.last && there(port(a[0]))), mine = L.filter(can), l = pick(mine.length && R() < .85 ? mine : L); if (!l) return; m.last = l[3]; m.asks.push({ p: l[0], i: l[3], t: WAITS[0] + R() * WAITS[1] }); G.EV.push(['wanted', l[3]]); }
/* you've told her where to go: just next time, every time, or it's up to her */
export function send(f, id, how) { f.once = how == 1 ? id : 0; if (how == 2) f.port = id; else if (f.port == id || how == 0) f.port = 0; f.next = null; }
export const orders = (f, id) => f.once == id ? 1 : f.port == id ? 2 : 0;

/* the wing ship goes where you're known least, and each visit is worth a quarter of what answering a port's call is */
G.hooks.nextPort = () => PORTS.filter(p => friend(p.id) < FRIENDS).sort((a, b) => friend(a.id) - friend(b.id) || a.sec - b.sec)[0]?.id || PORTS[0].id; G.hooks.portName = k => port(k)?.n || k; G.hooks.called = (b, k) => { const m = me(); if (!m) return; const was = friend(k); m.fr[k] = Math.min(FRIENDS, was + .25); if (Math.floor(m.fr[k]) > Math.floor(was)) G.EV.push(['known', b.name, port(k).n]); };
G.systems.push({ id: 'sea', fresh: () => ({ asks: [], n: 90, fr: {}, st: null, wait: 1, done: 0, last: -1 }), step(dt, m) { blow(m, dt); ask(m, dt); } });

/* ---- in words ---- */
export const forecast = () => { const g = gale(); if (!g) return 'Fair everywhere.'; const min = Math.ceil(-g.q / 60); return g.q < 0 ? `There’s a gale out west. It’ll be here in ${min > 1 ? `about ${min} minutes` : 'under a minute'}.` : g.q < STAYS ? 'It’s blowing a gale here now.' : 'The gale has gone by. It’s heading for Norway.'; };
export const doing = f => { if (f.sea == null) { const n = f.next || f.go; return f.held ? `Waiting at anchor for the gale to pass, then off to ${port(n)?.n}.` : ''; } const p = port(f.go), w = whereabouts(f), left = Math.max(1, Math.round((p.sec - f.sea) / 60)); return caught(w.x, w.y, gale()) ? `In the gale, on her way ${w.back ? 'home from' : 'to'} ${p.n}.` : w.in ? f.held ? `Waiting in ${p.n} for the gale to pass.` : `In ${p.n}, loading.` : w.back ? `On her way home from ${p.n}, back in about ${left} min.` : `On her way to ${p.n}.`; };
G.hooks.doing = doing;
