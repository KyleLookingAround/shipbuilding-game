/* People who turn up at certain moments as a ship is built: riggers who guide each lift, the owner when the keel is laid and at the launch, the signwriter who paints her name, and the crew who come to take her away.
   They're drawn with the visitors. They never hold the yard up. */
import * as G from './core.js'; import { GUESTS } from './goods.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S, GATE = [-66, -4.7];
const make = (id, role, look, x, z) => ({ id, role, look, mine: 1, x, z, h: 0, hold: 0, st: 0, carry: null });
const go = (g, [x, z], dt, v) => { const m = Math.hypot(x - g.x, z - g.z), d = v * dt; if (m <= d) { g.x = x; g.z = z; return true; } g.x += (x - g.x) / m * d; g.z += (z - g.z) / m * d; return false; };
const say = (g, s, t = 2.2) => { g.say = s; g.st = t; }, show = (g, on) => { const i = GUESTS.indexOf(g); if (on && i < 0) GUESTS.push(g); if (!on && i >= 0) GUESTS.splice(i, 1); return on; };
/* one rigger on the ground, who hooks each section on, and one on the quay, who brings it down */
const ground = make(8001, 'rig', 0, -60, -9), quay = make(8002, 'rig', 2, -40, -9); let last = null;
function rigging(j, dt) { const on = S().crane > 0 && j?.ship > 1 && j.gone == null; if (!show(ground, on) | !show(quay, on)) return; const s = G.SHIPS[j.ship], l = j.lift, b = l && j.bl[l.i], f = l ? l.t / l.d : 0, front = G.berth(j.ship).front;
  const next = b || j.bl.find(b => b.pad != null && j.ch[b.s + 1]?.t == 'lift') || j.bl.find(b => b.pad != null); ground.wave = !!l && f < .45; quay.wave = !!l && f >= .35;
  if (next) { const p = G.PAD(next.pad ?? 0); go(ground, [p.x + 4.6, p.z + s.B / 2 + 4], dt, l ? 11 : 6); go(quay, [G.secX(j.ship, next.i) + 2.4, front + 2.9], dt, l ? 12 : 6); }
  if (l && last != l) { last = l; if (R() < .6) say(ground, pick(['Take her up', 'Hooked on', 'Mind your heads', 'Up… up…'])); } if (l && f > .5 && !quay.say && l != quay.l) { quay.l = l; if (R() < .6) say(quay, pick(['Left a bit', 'Down… down… stop', 'Lovely', 'Gently now', 'Just like that'])); } }
/* the owner puts a coin under the first piece, for luck */
const owner = make(8003, 'owner', 1, ...GATE);
function keel(j, dt, m) { if (j && !m.k && m.keel != j.id && j.ship > 2 && j.gone == null && j.bl.some(b => b.s > 0) && !j.bl.some(b => b.s >= j.ch.length)) { m.keel = j.id; m.k = 1; [owner.x, owner.z] = GATE; owner.t = 0; } if (!show(owner, !!m.k)) return;
  const at = [G.secX(j.ship, j.bl.length / 2 | 0), G.berth(j.ship).front + 2.2]; if (m.k == 1 && go(owner, at, dt, 6)) { m.k = 2; owner.t = 5; say(owner, pick(['A penny for luck', 'Look after her', 'Lay her straight, now']), 3); G.EV.push(['keel', j.name]); } else if (m.k == 2 && (owner.t -= dt) <= 0) m.k = 3; else if (m.k == 3 && go(owner, GATE, dt, 6)) m.k = 0; }
/* how much of her is finished, and which section is at a place along her */
const fin = (j, b) => b.s >= j.ch.length && !b.fix && !b.told, share = j => j.bl.filter(b => fin(j, b)).length / j.bl.length, over = (j, x) => { const s = G.SHIPS[j.ship]; return j.bl[Math.max(0, Math.min(s.bl - 1, (x / s.L + .5) * s.bl | 0))]; };
/* the signwriter hangs over the side on a plank and paints her name, one letter at a time. BOW is how full each bow is, as in tools/ships.py, so the plank hangs close to the hull */
const BOW = [1.6, 1.7, 2, 2.2, 3.4, 4.6, 3.6, 3.8, 4, 3.8, 3, 2.8, 2.6, 2.2, 5], side = (k, x) => { const s = G.SHIPS[k], u = (.5 - x / s.L) * BOW[k], v = .82; return s.B / 2 * (1 - Math.max(0, 1 - u) ** (1.6 + 1.1 * v)) * v ** (.22 + .75 * (1 - Math.min(1, u * 1.1))); };
export const nameAt = j => { const s = G.SHIPS[j.ship], h = Math.max(.6, Math.min(1.9, s.H * .17)), w = Math.min(j.name.length * h * .62, s.L * .3); return { h, w, x: s.L * .37 - w, y: s.H * .82 }; };
/* how many letters of her name are on so far */
export const letters = j => { const m = S().sys.stages; return j.gone != null || m.done == j.id ? j.name.length : m.name == j.id ? m.n | 0 : 0; };
const sign = make(8004, 'sign', 3, ...GATE); sign.t = 'paint'; export const hanging = () => sign.up && GUESTS.includes(sign) ? sign : null;
function naming(j, dt, m) { const s = j && G.SHIPS[j.ship], q = j?.ship > 1 && nameAt(j), dry = q && Math.max(j.ch.findIndex(c => c.t == 'paint' || c.set?.includes('paint')), j.ch.findIndex(c => c.t == 'lift')), ok = x => { const b = over(j, x); return b.s > dry && !b.fix && !b.told; };
  if (q && j.gone == null && m.name != j.id && share(j) > .4) { m.name = j.id; m.n = 0; [sign.x, sign.z] = GATE; sign.h = 0; }
  const on = q && m.name == j.id && (m.done != j.id || sign.x > GATE[0] + 1) && j.gone == null; if (!show(sign, on)) { sign.up = false; return; } const G_ = G.berth(j.ship), foot = [q.x + q.w * (m.n / j.name.length), G_.front + 1.6]; sign.carry = 'brush'; sign.work = null;
  if (m.done == j.id) { sign.up = false; if (sign.h > 0) sign.h = Math.max(0, sign.h - dt * 4); else go(sign, GATE, dt, 6); return; }
  if (!sign.up) { if (go(sign, foot, dt, 6) && ok(q.x) && ok(q.x + q.w / 2) && ok(q.x + q.w)) sign.up = true; return; } const z = G_.z + side(j.ship, foot[0]) + .75, y = .95 + q.y - .9; if (sign.h < y) { sign.h = Math.min(y, sign.h + dt * 3.4); sign.z += (z - sign.z) * Math.min(1, dt * 2); return; }
  sign.x = foot[0]; sign.z = z; sign.work = true; sign.carry = null; m.n += dt * 1.1; if (!sign.say && R() < dt * .06) say(sign, pick(['Two Ls or one?', 'Steady hand…', 'Straight, is it?', 'Don’t jog me'])); if (m.n >= j.name.length) { m.done = j.id; sign.work = null; say(sign, `${j.name}. Looks well`, 3); } }
/* when she's nearly done, her crew walk down with their bags. Once that part of her is finished, they go up the ladder one after another */
const crew = [0, 1, 2, 3, 4, 5].map(i => make(8010 + i, 'crew', i % 4, ...GATE));
export const ladder = k => { const s = G.SHIPS[k], f = G.berth(k).front; return { x: -s.L * .3, z: f + .9, run: s.H * 1.3, up: s.H + .95 }; };
export const boarding = j => { const m = S().sys.stages; if (j.ship < 3 || j.gone != null || share(j) < .55) return false; if (m.up == j.id) return true; const l = ladder(j.ship); for (let x = l.x; x < l.x + l.run + 10; x += 3) if (!fin(j, over(j, x))) return false; m.up = j.id; return true; };
function sailors(j, dt) { const on = j?.ship > 2 && j.gone == null && share(j) > .4, l = on && ladder(j.ship), up = on && boarding(j);
  crew.forEach((c, i) => { if (on && !GUESTS.includes(c)) { c.x = GATE[0] - i * 2.4; c.z = GATE[1] + i % 2; c.h = 0; c.leg = -1; c.t = i * .8; } if (!show(c, on)) return; const wait = [l.x - 1.5 - i * 1.5, l.z + 1.6 + i % 2 * 1.2]; c.carry = 'box';
    if (c.leg < 0) { if (go(c, wait, dt, 5.5)) { c.carry = null; if (!c.say && R() < dt * .03) say(c, pick(['Which one’s my bunk?', 'She’s bigger than the last', 'Is there a cook?', 'Smells of paint', 'Bags I the top bunk'])); if (up && (c.t -= dt) <= 0) c.leg = 0; } }
    else if (c.leg == 0) { if (go(c, [l.x, l.z], dt, 4)) c.leg = 1; } else if (c.leg == 1) { const top = go(c, [l.x + l.run, l.z], dt, 3.4); c.h = l.up * Math.min(1, Math.max(0, (c.x - l.x) / l.run)); if (top) c.leg = 2; } else { c.h = l.up; if (go(c, [l.x + l.run + 2 + i * 1.6, l.z - 2.1], dt, 4)) { c.carry = null; c.wave = i % 3 == 0; } } if (c.leg < 2) c.wave = false; }); }
/* the owner comes back to see her go, and says what they think of it */
function handover(j, dt, m) { if (j?.ship > 2 && j.gone == null && share(j) > .8 && m.paid != j.id && !m.k) { m.paid = j.id; m.k = 4; [owner.x, owner.z] = GATE; } if (m.k == 4) { const l = G.SHIPS[j.ship].L; if (go(owner, [l * .06 + 1, G.berth(j.ship).front + 2.6], dt, 6) && !owner.say && R() < dt * .05) say(owner, pick(['So that’s her', 'She looks the part', 'My mother will be so proud'])); if (j.gone > .8) { m.k = 5; owner.t = 4; say(owner, j.res?.left < 0 ? pick(['Better late than never', 'I’d nearly given up']) : pick(['Worth every penny', 'Lovely job', 'She’s all mine'])); } } else if (m.k == 5 && (owner.t -= dt) <= 0) m.k = 3; }
G.systems.push({ id: 'stages', fresh: () => ({ keel: 0, k: 0, name: 0, done: 0, n: 0, paid: 0, up: 0 }), step(dt, m) { const j = S().job; for (const g of GUESTS) if (g.mine && g.st > 0 && (g.st -= dt) <= 0) g.say = null; rigging(j, dt); if (!j) m.k = 0; handover(j, dt, m); keel(j, dt, m); naming(j, dt, m); sailors(j, dt); } });
