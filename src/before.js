/* The work done before any plate is cut.
   Mould loft: someone chalks each section full size on the floor and makes a wooden pattern of it. Build that kind of ship again and it's quicker to draw and cut, with fewer mistakes.
   Towing tank: two people pull a small model of the next ship through a long tank of water. Much of what they learn would have been a surprise at her trials.
   What they find out is kept for good. */
import * as G from './core.js'; import { GUESTS } from './goods.js'; import { LINKS, SHIPS } from './content.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S, me = () => S().sys.before;
const make = (id, role, look) => ({ id, role, look, mine: 1, x: 0, z: 0, h: 0, hold: 0, st: 0, carry: null });
const go = (g, [x, z], dt, v) => { const m = Math.hypot(x - g.x, z - g.z), d = v * dt; if (m <= d) { g.x = x; g.z = z; return true; } g.x += (x - g.x) / m * d; g.z += (z - g.z) / m * d; return false; };
const say = (g, s, t = 2.2) => { g.say = s; g.st = t; }, hush = (g, dt) => { if (g.st > 0 && (g.st -= dt) <= 0) g.say = null; };
/* puts someone at their place of work, or takes them away if it isn't there */
const post = (g, k, u, v, h = 0) => { const i = GUESTS.indexOf(g); if (!S().pl[k]) { if (i >= 0) GUESTS.splice(i, 1); return false; } if (i < 0) { [g.x, g.z] = G.placeAt(k).at(u, v); g.h = h; g.v = null; GUESTS.push(g); } return true; };

/* ---- the mould loft ---- */
const CHALK = 4.5, lofts = make(8020, 'loft', 1); export const patterns = ship => me()?.pat[ship] || 0;
/* the next pattern to make: a section that has been drawn, of a ship that's on the go */
const want = m => { for (const j of [S().job, S().two, S().quay]) { if (!j || j.gone != null || j.ship < 2) continue; const n = m.pat[j.ship] || 0, d = j.ch.findIndex(c => c.t == 'draw'); if (d >= 0 && n < j.bl.length && j.bl[n].s > d) return { ship: j.ship, i: n }; } return null; };
/* where on the floor each section is chalked, and where its pattern hangs */
export const FLOOR = { u: -.6, v: .9, L: 10.4, W: 4.2 }, mark = (i, n) => [FLOOR.u - FLOOR.L / 2 + 1 + (i + .5) / n * (FLOOR.L - 2), FLOOR.v + .5], peg = i => [-5.2 + i % 10 * 1.02, -2.55, i / 10 | 0];
function loft(m, dt) { if (!post(lofts, 'loft', 0, 1.4, .08)) return; hush(lofts, dt); const P = G.placeAt('loft'), g = lofts, w = m.on; g.work = false;
  if (!w) { g.carry = null; if (m.on = want(m)) { m.p = 0; m.hang = 0; } else if (go(g, P.at(4.4, 1.2), dt, 3) && !g.say && R() < dt * .02) say(g, pick(['That’s all of her', 'Mind the chalk', 'Waiting on the drawings'])); return; }
  const n = SHIPS[w.ship].bl; if (!m.hang) { if (go(g, P.at(...mark(w.i, n)), dt, 3.4)) { g.work = true; g.t = 'chalk'; if ((m.p += dt / CHALK) >= 1) { m.p = 1; m.hang = 1; g.carry = 'mould'; } } return; }
  const [u, v] = peg(w.i); if (go(g, P.at(u, v + .9), dt, 3)) { g.carry = null; if ((m.pat[w.ship] || 0) == w.i) m.pat[w.ship] = w.i + 1; m.on = null; if (m.pat[w.ship] == n) { say(g, 'That’s the whole ship', 3); G.EV.push(['patterns', w.ship]); } } }

/* ---- the towing tank ---- */
export const RUNS = 6, TOW = { u: 2, half: 9.6, v: 2, h: .52 }; const key = (ship, mk) => ship + '.' + mk, tow = make(8021, 'crew', 2), note = make(8022, 'trial', 0); note.carry = 'clip';
export const runs = (ship, mk) => me()?.run[key(ship, mk)] || 0;
/* the ship on the slip if she hasn't been tested, then the one ordered next */
const next = m => { const s = S(), j = s.job, L = [j && j.gone == null && [j.ship, j.mk], [s.want == null ? G.top() : Math.min(s.want, G.top()), s.mk]]; return L.find(o => o && o[0] > 1 && !(m.run[key(...o)] >= RUNS)); };
const finds = ['She digs her bow in', 'Too much wake', 'She wanders at speed', 'The stern sits low'], fine = ['Smooth as you like', 'Eleven seconds', 'Lovely. Again', 'Hardly a ripple'];
function tank(m, dt) { const here = post(tow, 'tank', TOW.u - TOW.half, TOW.v, TOW.h); if (!post(note, 'tank', TOW.u - TOW.half - 1.5, TOW.v, TOW.h) || !here) return; hush(tow, dt); hush(note, dt); const P = G.placeAt('tank'), at = d => P.at(Math.max(-9.4, Math.min(13.4, TOW.u + m.x + m.dir * d)), TOW.v);
  if (!m.k || m.k.done) { const o = next(m); if (o) { m.k = { ship: o[0], mk: o[1] }; m.pause = 2.5; } else { if (!tow.say && R() < dt * .015) say(tow, pick(['Nothing new to test', 'My feet are wet', 'Shall I top it up?'])); } }
  if (m.pause > 0) { m.pause -= dt; go(tow, at(2.9), dt, 2.4); go(note, at(-.4), dt, 2.4); return; } if (!m.k || m.k.done) return;
  m.x += m.dir * 1.9 * dt; const end = Math.abs(m.x) >= TOW.half && Math.sign(m.x) == m.dir; if (end) m.x = TOW.half * m.dir; go(tow, at(2.9), dt, 3); go(note, at(-.4), dt, 3); if (!end) return;
  const q = key(m.k.ship, m.k.mk), n = m.run[q] = (m.run[q] || 0) + 1, L = Object.keys(LINKS).filter(l => LINKS[l].a == 'trial' && G.applies(l, m.k.ship)); m.dir *= -1; m.pause = 2.6;
  if (R() < .34 && L.length) { S().ins++; G.learn(pick(L)); say(note, pick(finds)); } else say(note, pick(fine)); if (n >= RUNS) { m.k.done = 1; const w = worst(m.k.ship); if (w) (m.weak ??= {})[q] = w; G.EV.push(['towed', m.k.ship, w]); } }

G.hooks.shape = (ship, i) => !!S().pl.loft && patterns(ship) > i;
/* a model shows where a ship will give trouble: whatever goes wrong most on her, with what the yard knows now. Everybody keeps an eye out for it, so it happens a third less often on her */
const worst = ship => Object.keys(LINKS).filter(l => G.applies(l, ship) && G.known(LINKS[l]) && S().st[LINKS[l].a]?.own).sort((a, b) => G.fault(b) - G.fault(a))[0] || null;
export const weak = j => j && S().pl.tank && me()?.weak?.[key(j.ship, j.mk)] || null; G.hooks.warned = l => weak(S().job) == l ? .66 : 1;
G.hooks.towed = (ship, mk) => S().pl.tank ? Math.min(1, runs(ship, mk) / RUNS) : 0;
const list = L => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1], low = n => /^Mersey/.test(n) ? n : n[0].toLowerCase() + n.slice(1);
const words = G.hooks.status; G.hooks.status = k => { const m = me(); if (k == 'loft') { const w = m.on?.ship ?? S().job?.ship, n = patterns(w), all = Object.keys(m.pat).filter(q => m.pat[q] >= SHIPS[q].bl).map(q => low(SHIPS[q].n)); return w > 1 && n < SHIPS[w].bl ? `${n} of ${SHIPS[w].bl} patterns made for the ${low(SHIPS[w].n)}.` + (all.length ? ` Finished: ${list(all)}.` : '') : all.length ? `Every pattern is on the wall for these: ${list(all)}.` : 'Waiting for a ship with drawings.'; }
  if (k == 'tank') { const o = m.k; const w = weak(S().job), said = w ? ` It says to watch ${S().job.name} for this: ${low(LINKS[w].n)}.` : ''; return !o ? 'Waiting for a new kind of ship.' : o.done ? `The ${low(SHIPS[o.ship].n)} is tested. Waiting for a new kind of ship.${said}` : `Testing a model of the ${low(SHIPS[o.ship].n)}. ${runs(o.ship, o.mk)} of ${RUNS} runs done.`; } return words(k); };
G.systems.push({ id: 'before', fresh: () => ({ pat: {}, on: null, p: 0, hang: 0, run: {}, k: null, x: -TOW.half, dir: 1, pause: 0 }), step(dt, m) { loft(m, dt); tank(m, dt); } });
