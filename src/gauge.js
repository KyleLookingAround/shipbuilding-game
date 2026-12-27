/* How well the sections line up. Every step puts a section a few millimetres out: the drawing, the cutting, the heat of joining plates, and the lift. Whatever is left over is trimmed off by hand on the ship before it can be joined.
   Someone goes along each section on the ground and measures it. The yard learns from every one, and gets better at one of the four things at a time: the one you choose, or whichever is worst. Numbers are in content.js, under TRUE */
import * as G from './core.js'; import { CLOSE, FITS, GAUGES, NEED, TRUE } from './content.js'; import { GUESTS } from './goods.js'; import { GATE, make, say, show } from './stages.js'; import { trek } from './rounds.js'; import { patterns } from './before.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S, me = () => G.S.sys.gauge, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const SOURCES = Object.keys(TRUE); const OF = { draw: 'draw', cut: 'cut', build: 'heat', lift: 'lift' };
/* ---- how far out ---- */
/* how many steps better the yard is at something, and how far to the next one: [sections so far, sections needed] */
export const step = k => NEED.filter(n => (me()?.n[k] || 0) >= n).length, toNext = k => { const s = step(k), was = s ? NEED[s - 1] : 0; return s < NEED.length ? [me().n[k] - was, NEED[s] - was] : null; };
/* small ships don't go as far wrong, and each bigger mark goes a bit further */
const size = (ship, mk = 0) => Math.sqrt(G.SHIPS[ship].L / 124) * (1 + .06 * mk);
const owns = k => !!(S().pl[k] || G.has(k)), helps = (k, ship, i) => TRUE[k].help.filter(([h]) => h != 'loft' ? owns(h) : S().pl.loft && patterns(ship) > (i ?? G.SHIPS[ship].bl / 2));
const tools = k => k == 'lift' ? .88 ** (S().crane - 1) : Math.max(.6, .97 ** S().st[TRUE[k].by].t);
/* how far out one step usually leaves a section */
export const usual = (k, ship, mk = 0, i) => { const mm = TRUE[k].mm; return mm[Math.min(S().age, mm.length - 1)] * size(ship, mk) * .8 ** step(k) * tools(k) * helps(k, ship, i).reduce((p, h) => p * h[1], 1); };
/* what already makes a step better, and the first thing that would and isn't here yet */
export const helped = (k, ship) => ({ by: helps(k, ship).map(h => h[2]), next: TRUE[k].help.find(([h]) => !owns(h) && G.known(G.PLACES[h] || G.CARDS[h])) });
/* everything that has gone wrong with a section so far, in millimetres */
export const off = b => b.mm ? SOURCES.reduce((n, k) => n + (b.mm[k] || 0), 0) : 0;
/* a whole ship, on average: all of it, or what came from one step. Sections that haven't got that far don't count */
export const mean = (j, k) => { const L = j.bl.filter(b => k ? b.mm?.[k] != null : b.mm); return L.length ? L.reduce((n, b) => n + (k ? b.mm[k] : off(b)), 0) / L.length : 0; };
const extra = b => clamp((off(b) - CLOSE) * .006, 0, .25) * (b.mm.k ? .5 : 1), PLAIN = .15;
Object.assign(G.hooks, { /* a section from another yard: nobody there had your drawings */ gauge(j, b, t) { const k = OF[t]; if (k) (b.mm ??= {})[k] = Math.round(usual(k, j.ship, j.mk, b.i) * (t == 'lift' ? 1 : 1.3) * 10) / 10; },
  made(j, b, t) { const k = OF[t]; if (!k || j.ship < 2 || !j.ch.some(c => c.t == 'lift')) return; b.mm ??= {}; const roll = q => Math.round(usual(q, j.ship, j.mk, b.i) * (.6 + .8 * R()) * 10) / 10; b.mm[k] = roll(k);
    /* drawn ahead of time, or for a sister ship. Those drawings have been put right once already */ if (k != 'draw' && b.mm.draw == null) b.mm.draw = Math.round(roll('draw') * (b.tr.some(e => e.w == 'sister') ? 5 : 10)) / 10; },
  /* how much work joining a section is. Before a crane, or half way through an old save, nobody has measured anything */
  /* sections that are glued take half as long */ join: (j, b) => (b?.mm ? PLAIN + extra(b) : .22) * (G.has('glue') ? .5 : 1), trim: (j, b) => b.mm ? extra(b) / (PLAIN + extra(b)) : 0,
  /* parts cut and drawn to the right size are less likely not to fit */ fits: l => FITS[l] ? .92 ** step(FITS[l]) : 1,
  trimming(a, b) { const n = Math.round(off(b)); if (!a.say && R() < .5) say(a, pick([`${n} too long`, `Take ${n} off this edge`, 'It nearly fits', b.mm.k ? 'Cut to the chalk line' : 'Who measured this?']), 2); } });
/* a hull that lines up slips through the water, so owners pay up to a tenth more for her */
export const worth = g => .1 * clamp((15 - g) / 12, 0, 1);
const more = G.hooks.extra, paid = G.hooks.paid; G.hooks.extra = j => more(j) * (j.bl?.some(b => b.mm) ? 1 + worth(mean(j)) : 1); G.hooks.paid = j => { paid(j); if (j.res && j.bl?.some(b => b.mm)) j.res.gap = Math.round(mean(j) * 10) / 10; };
/* the last ships that were built in sections, oldest first, and whether the newest is the best of her kind */
export const past = () => S().log.filter(r => r.gap != null), record = r => { const L = past().filter(o => o.ship == r.ship && o.id != r.id); return r.gap != null && L.length > 0 && L.every(o => o.gap > r.gap); };
/* ---- getting better ---- */
const kind = () => S().job?.ship > 1 ? [S().job.ship, S().job.mk] : [Math.max(2, G.top()), S().mk];
export const worst = () => SOURCES.filter(k => toNext(k)).sort((a, b) => usual(b, ...kind()) - usual(a, ...kind()))[0] || null;
/* what the yard is working on now */
export const aim = () => me().on && toNext(me().on) ? me().on : worst(); export const choose = k => { me().on = k || null; };
function learn(m) { const k = aim(); if (!k) return; const was = step(k); m.n[k] += [0, 1, 1, 2, 3][m.lv]; if (step(k) > was) G.EV.push(['truer', k, step(k)]); }
/* a yard that was built before anyone measured anything has still learned something from all those ships */
function begin(m) { m.set = 1; const n = S().crane ? S().built.reduce((t, n, i) => t + (i > 1 ? n * G.SHIPS[i].bl : 0), 0) : 0; for (const k of SOURCES) m.n[k] = Math.min(80, Math.round(n * .06)); }
/* ---- whoever does the measuring: along the front of each section on the ground, from one end to the other. Two of them once there's a level ---- */
const TAKES = [0, 6, 3, 2.4, 1.4], REST = [[-80, -13], [-83, -13]]; export const CREW = [0, 1].map(i => ({ g: make(8110 + i, 'gauge', 2 + i, ...GATE), on: null, drone: { on: false, x: REST[i][0], y: 2, z: REST[i][1] }, legs: { on: false, x: 0, z: 0 } }));
const ready = (j, b) => { const iB = j.ch.findIndex(c => c.t == 'build'), iL = j.ch.findIndex(c => c.t == 'lift'); return iL > 0 && b.pad != null && b.mm && !b.mm.k && !b.told && !b.fix && (b.s > iB || b.s == iB && b.p > .5) && b.s <= iL && j.lift?.i != b.i; };
function next() { let best = null; for (const j of [S().job, S().two]) if (j && j.gone == null && j.ship > 1) for (const b of j.bl) if (ready(j, b) && !CREW.some(c => c.on?.b == b) && (!best || b.s + b.p > best.b.s + best.b.p)) best = { j, b, t: 0 }; return best; }
function measure(c, i, dt, m) { const { g, drone, legs } = c; legs.on = false; if (!m.lv || !S().crane || i && m.lv < 2) { drone.on = false; if (GUESTS.includes(g) && trek(g, GATE, dt, 6)) show(g, false); c.on = null; return; }
  if (!GUESTS.includes(g)) { [g.x, g.z] = REST[i]; g.v = null; g.goal = null; show(g, true); } if (c.on && !(ready(c.on.j, c.on.b) && [S().job, S().two].includes(c.on.j))) c.on = null; const on = c.on ??= next(), fly = m.lv > 3; g.carry = m.lv == 1 ? 'staff' : 'clip'; drone.on = fly;
  const float = (x, y, z) => { const d = Math.hypot(x - drone.x, z - drone.z), q = Math.min(1, 26 * dt / Math.max(.01, d)); drone.x += (x - drone.x) * q; drone.z += (z - drone.z) * q; drone.y += (y - drone.y) * Math.min(1, dt * 3); return d; };
  if (!on) { trek(g, REST[i], dt, 5); if (fly) float(REST[i][0], 3, REST[i][1] - 1.5); return; }
  const { j, b } = on, s = G.SHIPS[j.ship], w = s.L / s.bl, x0 = G.PAD(b.pad).x - w / 2, z = G.PAD(0).z + s.B / 2 + 2.6, u = clamp(on.t / TAKES[m.lv], 0, 1);
  if (fly) { trek(g, REST[i], dt, 5); if (float(x0 + w * u, s.H + 3.4, G.PAD(0).z) > 2.5) return; }
  else if (m.lv > 1) { if (!trek(g, [x0 + w / 2, z + 1.4], dt, 6)) return; Object.assign(legs, { on: true, x: x0 + w / 2, z: z + .4, laser: m.lv > 2, to: [x0 + w * u, G.PAD(0).z + s.B / 2, s.H] }); }
  else if (!on.at) { if (!trek(g, [x0, z], dt, 6)) return; on.at = 1; } else g.x = x0 + w * u;
  if ((on.t += dt) < TAKES[m.lv]) return; b.mm.k = 1; b.tr.push({ k: 'gauge', w: 'gauge', t0: S().clk - TAKES[m.lv], t1: S().clk, at: 'pad' }); if (b.tr.length > 40) b.tr.shift(); g.goal = null; const n = off(b); if (!g.say && R() < .5) say(g, n <= CLOSE ? pick(['Spot on', 'You couldn’t fit a hair in that']) : pick([`${Math.round(n)} out`, 'Trim it to the line', n < 9 ? 'Not bad at all' : 'It’s grown since Tuesday', 'Write that down']), 2.2); learn(m); c.on = null; }
G.systems.push({ id: 'gauge', fresh: () => ({ lv: 0, n: { draw: 0, cut: 0, heat: 0, lift: 0 }, on: null }), step(dt, m) { if (!m.set) begin(m); CREW.forEach((c, i) => measure(c, i, dt, m)); } });
/* the instrument in use, and the next one */
export const using = () => GAUGES[me()?.lv || 0], better = () => { const g = GAUGES[(me()?.lv || 0) + 1]; return g && G.known(g) ? g : null; };
