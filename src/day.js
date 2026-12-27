/* The working day. One clock for the light, the people and the yard: they walk in from the cottages, meet outside their workshop, stop for dinner, talk things over in the afternoon and go home.
   The third, fifth and seventh person in each trade work nights. You never go home. The yard asks who's on duty through hooks in core.js. */
import * as G from './core.js'; import { LINKS } from './content.js'; import { LAYOUT as L } from './layout.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S, me = () => G.S.sys.day;
/* seconds in a day. h runs from 0 to 1 and is what the light goes by. The clock on the wall runs faster at night, so nights are short */
export const LEN = 720; const FACE = [[0, 6.5], /* evenings are when people see each other, so they aren't rushed */ [.66, 19.5], [.85, 23.5], [.9, 29], [.95, 30], [1, 30.5]];
export const clock = (h = me().h) => { let i = 0; while (FACE[i + 1][0] < h) i++; const [a, b] = FACE[i], [c, d] = FACE[i + 1]; return (b + (h - a) / (c - a) * (d - b)) % 24; };
/* the other way: where the light is at a time on the clock */
export const sunAt = t => { t = (t % 24 + 24) % 24; if (t < 6.5) t += 24; let i = 0; while (FACE[i + 1][1] < t) i++; const [a, b] = FACE[i], [c, d] = FACE[i + 1]; return a + (t - b) / (d - b) * (c - a); };
export const time = () => { const t = clock(); return `${String(t | 0).padStart(2, 0)}:${String((t % 1 * 12 | 0) * 5).padStart(2, 0)}`; };
/* the day's plan, in hours. Dinner has two sittings */
export const START = 7, END = 19, TALK = [14, 14.7], DINNER = [12, 12.55, 13.1];
export const nights = a => a.role == 'man' ? a.n % 3 == 2 : !!G.TRADES[a.role] && !a.bot && a.n > 1 && a.n % 2 == 0;
/* floodlights let each shift start an hour early and stay an hour late, so both are on at dawn and at dusk */
const over = () => G.has('lights') ? 1 : 0, working = a => { const t = clock(), o = over(); return nights(a) ? t >= END - o || t < START + o : t >= START - o && t < END + o - G.hooks.soon(a) || G.hooks.late(a); }, until = t => (sunAt(t) - me().h + 1) % 1 * LEN, since = t => (me().h - sunAt(t) + 1) % 1 * LEN;
/* the crowd: everyone gets the lowest free place of a kind, so nobody stands inside anyone else */
const spot = (a, k) => { if (a.sk != k) { const u = new Set(G.AG.filter(o => o.sk == k).map(o => o.si)); let i = G.hooks.regular(a, k) ?? 0; while (u.has(i)) i++; a.sk = k; a.si = i; } return a.si; };
const door = k => /* carts come right past these doors, so they stand inside, behind the benches */ ({ build: [-2, 3.9], paint: [-2, 3.9], cut: [-2, 3.9], wire: [-2, 3.9], draw: [0, -2] })[k] || [-G.ROOMS[k].s * 16.6, 1.5], HOMES = L.homes, home = a => G.hooks.home(a) || HOMES[(a.id * 7 + a.n) % HOMES.length];
const ring = a => { const r = G.ROOMS[a.role], [u, v] = door(a.role), w = a.n * .7 + .3; return r.at(u + Math.cos(w) * 1.9, v + Math.sin(w) * 1.6); };
const span = P => P.reduce((n, p, i) => i ? n + Math.hypot(p[0] - P[i - 1][0], p[1] - P[i - 1][1]) : 0, 0), stroll = v => Math.min(v, 7), pace = () => stroll(G.ROADS[S().road].v);
const sleep = a => { [a.x, a.z] = home(a); a.h = 0; a.off = a.free = true; a.path = []; a.to = a.sk = a.say = null; a.st = 0; a.cup = a.in = false; a.carry = a.bag = a.shop = null; };
const chat = (a, s, t) => { a.say = s; a.st = t; };
/* someone new. Hired at night, they start at once and go home with the next shift. When a game is opened, everyone is where they'd be at that hour */
function born(a, opening) { if (a.role == 'you' || a.bot) return; if (!opening) { a.keen = 1; return; } if (!working(a)) sleep(a); else if (G.TRADES[a.role]) [a.x, a.z] = G.seat(a.role, a.n); }
/* what someone does when they aren't building. Gives back true when they're busy with it */
function duty(a, dt, v, go) { if (a.bot || a.role == 'you' || a.role == 'owner') return false; a.sit = false; const m = me(), on = working(a), t = clock(), N = nights(a), start = (N ? END : START) - over();
  if (a.keen) { if (!on) return false; a.keen = 0; }
  if (a.off && a.stays && G.hooks.indoors(a)) return true;
  if (a.off && N && G.hooks.wakes(a)) a.off = false; if (a.off) { a.use = null; const w = until(start); if (!on && w > (a.trip ??= span([[a.x, a.z], ...G.route([a.x, a.z], a.role == 'man' ? [0, 7] : ring(a), 0)]) / pace()) + 5 + a.id * 37 % 50 / 4 + G.hooks.early(a)) return true; a.off = false; a.in = 1; a.trip = null; if (R() < .3) chat(a, pick(['Morning', 'Cold one', 'Is that rain?', 'Up already?']), 2.5); }
  /* the way in, and a word outside the workshop before anyone starts */
  if (a.in) { if (since(start) > LEN / 2 && G.hooks.calls(a, dt, stroll(v), go)) return true; const ago = since(start), late = ago < LEN / 2; if (a.role == 'man' || late && ago > 11) { a.in = a.free = false; return false; } if (go(a, ring(a), dt, stroll(v)) && late && !a.say && !(m.word?.[a.role] > 0)) { (m.word ??= {})[a.role] = 2.2; const l = worst(m); chat(a, pick(l && LINKS[l].b == a.role ? [`${LINKS[l].n} again`, 'Same trouble as last time'] : ['Mind the wet planks', 'Same again today', 'Who left the lamp on?', 'Right, off we go', 'Tide’s early', 'Easy on the paint']), 2.1); } a.use = null; return true; }
  if (!on) { a.free = true; a.use = null; a.carry = a.bag || null; a.tired = false;
    if (!N && G.hooks.lesson(a, dt, stroll(v), go)) return true;
    if (G.hooks.evening(a, dt, stroll(v), go)) return true;
    if (S().pl.pub && !N && G.hooks.out(a) == 'pub' && t >= END - 2 && t < 22 + over() + a.id % 5 * .15) { if (!settle(a, 'pub', dt, stroll(v), go)) return true; a.hold = 5; a.why = 'idle'; const o = G.AG.find(o => o != a && o.cup && o.hold > 0 && o.role != a.role && Math.hypot(o.x - a.x, o.z - a.z) < 14); if (o && R() < (S().pl.pub > 1 ? .3 : .18)) { S().ins++; chat(a, 'Here’s an idea…', 2.5); G.EV.push(['idea']); } else chat(a, pick(['Same again', 'Cheers', 'You’ll never guess', 'My round']), 2); if (R() < .3) G.money(G.going(G.top()) * .003, 'pub', 'A round'); return true; }
    if (a.sk) { a.sk = null; a.cup = false; } /* the shops, if they're open */ if (G.hooks.errand(a, dt, stroll(v), go)) return true; if (!a.path?.length && !a.say && R() < .05) chat(a, pick(['Night, all', 'See you tomorrow', 'Home time']), 2.4); if (go(a, home(a), dt, stroll(v))) sleep(a); return true; }
  a.free = false;
  /* dinner: half at a time, in the canteen if there is one, or at the bench with a sandwich */
  const D = N ? 1 : DINNER[0], w = DINNER[1] - DINNER[0], d = D + a.id % 2 * w; if (t >= d && t < d + w) { const tin = G.hooks.packed(a, dt, v, go); if (tin) return tin > 0; const c = S().pl.canteen; a.use = 'idle'; if (c ? !settle(a, 'canteen', dt, v, go) : !go(a, G.seat(a.role == 'man' ? 'build' : a.role, a.n), dt, v)) return true; a.cup = true; a.tired = false; a.hold = 1.2; a.why = 'idle'; if (c) G.hooks.dish(a); /* two trades at one table */ if (c && R() < .025 && G.AG.some(o => o != a && o.sit && o.role != a.role && o.si % 6 == a.si % 6 && o.sk == 'canteen')) { S().ins++; chat(a, 'Here’s an idea…', 2.5); G.EV.push(['idea']); } else if (!a.say && R() < .2) chat(a, pick(['Cheese again', 'Pass the salt', 'Any pie left?', 'Swap you', 'Two sugars']), 2); return true; }
  if (a.sk && a.sk != 'quay' && !a.tired) { a.sk = null; a.cup = false; }
  /* the afternoon meeting */
  if (m.talk && a.n == 0 && a.role != 'man' && t >= TALK[0] && t < TALK[1]) { const i = G.ORDER.indexOf(a.role); a.use = 'talk'; if (!go(a, G.ROOMS.draw.at(-7 + i * 2, -2.6 + i % 2 * .9), dt, v)) return true; a.met = 1; a.hold = .5; a.why = 'talk'; if (!a.say && R() < .12) chat(a, pick([...LINKS[m.talk].s, `${LINKS[m.talk].n}?`, 'It’s the same every ship', 'What if we asked first?']), 2.2); return true; }
  return false; }
/* tables: six long ones in the canteen, and three outside the pub, then the beer garden or standing room. Each is a place, the middle of its table, and whether you can sit */
const BENCH = [[-5, 7], [-1.5, 7.6], [3, 7]], ROUND = [[11.6, 5.6], [17, 5], [12, .4], [17.2, -.4], [14.4, -3]];
function table(a, k) { const i = spot(a, k), r = G.placeAt(k); let u, v, c = null; if (k == 'canteen') { const s = i / 6 & 7, x = [-6.85, -.14, 6.57][i % 3] + [-.65, .65, -1.9, 1.9][s >> 1], y = i % 6 < 3 ? 4.2 : .84; u = x; v = y + (s & 1 ? -.95 : .95); c = [x, y]; } else if (i < 12) { const [x, y] = BENCH[i % 3], s = i / 3 | 0; u = x + (s & 1 ? .45 : -.45); v = y + (s > 1 ? .95 : -.95); c = [u, y]; } else if (S().pl.pub > 1 && i < 32) { const [x, y] = ROUND[i % 5], t = [.5, 2.1, 3.6, 5.2][(i - 12) / 5 & 3]; u = x + Math.cos(t) * 1.25; v = y - Math.sin(t) * 1.25; c = [x, y]; } else { const n = i - 12; u = -7 + n % 9 * 1.9; v = 10.4 + (n / 9 | 0) * 1.9; }
  const p = r.at(u, v); if (c) { const q = r.at(...c); a.face = Math.atan2(p[0] - q[0], p[1] - q[1]); } a.seat = !!c; return p; }
/* on the way there, then sat down with something to drink */
const settle = (a, k, dt, v, go) => { if (!go(a, table(a, k), dt, v)) return false; a.sit = a.seat; return a.cup = true; };
/* when she's finished and waiting for the tide, everyone comes to watch her go */
const watch = (a, dt, v, go) => { const j = G.slip(); if (!j || j.gone == null && !j.ready && !j.bare) { if (a.sk == 'quay') a.sk = null; return false; } if (a.role == 'you' || a.bot || j.ship < 2) return false; const i = spot(a, 'quay'), r = i / 22 | 0; if (go(a, [(i % 22 >> 1) * (i % 2 ? 2.1 : -2.1) + (i % 2 ? 1.05 : -1.05) + r % 2, G.berth(j.ship, j).front + 4.4 + r * 1.7], dt, v) && !a.say && R() < dt * .05) chat(a, pick(['Isn’t she lovely', 'I painted that bit', 'Will she float?', 'Any minute now', 'Biggest one yet']), 2.4); return true; };
const worst = m => Object.keys(m.bad).filter(l => LINKS[l]).sort((a, b) => m.bad[b] - m.bad[a])[0];
const day = { id: 'day', fresh: () => ({ h: .2, n: 1, bad: {}, talk: null }), step(dt, m) { const was = clock(); let t = was;
    /* with nobody on nights, the dark hours go by quickly */
    const quiet = (was >= END + .5 || was < 6) && !G.AG.some(a => nights(a)); m.h += dt / LEN * (quiet ? 2.4 : 1); if (m.h >= 1) { m.h--; m.n++; } t = clock(); const at = T => was < T && t >= T && t - was < 1;
    for (const k in m.word || {}) m.word[k] -= dt; for (const T of [START, DINNER[0], END]) if (at(T)) G.EV.push(['hooter', T]);
    if (at(TALK[0])) { const l = worst(m); m.talk = l && S().st.draw.own && G.ORDER.filter(k => S().st[k].own && S().st[k].w).length > 2 ? l : null; for (const a of G.AG) a.met = 0; }
    if (m.talk && at(TALK[1])) { const n = G.AG.filter(a => a.met).length, l = m.talk; m.talk = null; if (n > 2) { G.EV.push(['meeting', l]); for (let i = Math.max(2, Math.min(8, m.bad[l])); i--;) G.learn(l); m.bad = {}; } } } };
G.systems.unshift(day); Object.assign(G.hooks, { duty, born, tea: settle, watch, found: l => { const b = me().bad; b[l] = (b[l] || 0) + 1; } });
