/* Upgrades that make for fewer mistakes and better pay, where there's something to see. The evening class at the training school: people who have been to a lesson lately get less wrong.
   And the surveyor from Lloyd's, who taps their way along a finished ship before she goes and gives her the top rating that owners pay more for */
import * as G from './core.js'; import { GUESTS } from './goods.js'; import { life } from './town.js'; import { clock, END } from './day.js'; import { GATE, make, say, show } from './stages.js'; import { trek } from './rounds.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S;
/* ---- the evening class. A third of the day shift go each night, straight from work, and it stays with them for four days ---- */
export const CLASS = [END, END + 1.9]; const LASTS = 4, ROWS = 24, LESSONS = ['Measure twice, cut once', 'Left-hand threads', 'How to read a drawing', 'Why paint peels', 'Knots', 'What a good weld looks like', 'Asking before you start', 'Adding up'];
export const taught = a => { const p = S().pl.school && G.TRADES[a?.role] ? life(a) : null; return !!p && p.k != null && S().sys.day.n - p.k < LASTS; };
const night = a => ((life(a)?.p ?? a.id) + S().sys.day.n) % 3 == 1;
export const pupil = a => !!S().pl.school && !!G.TRADES[a.role] && night(a);
/* on the benches first, facing the board, then standing along the back */
const place = i => { const r = G.placeAt('school'); return i < ROWS ? r.at(-7.14 + i % 4 * 4.76 + (i % 24 > 11 ? .7 : -.7), -.42 + (i / 4 | 0) % 3 * 2.52) : r.at(-7.6 + (i - ROWS) % 9 * 1.9, 5.7); };
function lesson(a, dt, v, go) { const t = clock(); if (!S().pl.school || !G.TRADES[a.role] || t < CLASS[0] || t >= CLASS[1] || !night(a)) { if (a.sk == 'school') { a.sk = null; a.sit = false; if (a.heard > 6) { const p = life(a); if (p) p.k = S().sys.day.n; } a.heard = 0; } return false; }
  if (a.sk != 'school') { const u = new Set(G.AG.filter(o => o.sk == 'school').map(o => o.si)); let i = 0; while (u.has(i)) i++; if (i > 32) return false; a.sk = 'school'; a.si = i; a.heard = 0; } if (!go(a, place(a.si), dt, v)) { a.sit = false; return true; }
  a.use = 'idle'; a.sit = a.si < ROWS; a.face = G.placeAt('school').r ?? 0; a.heard = (a.heard || 0) + dt; if (!a.say && R() < dt * .02) { a.say = pick(['Oh! Now I see', 'So that’s why', 'Can you go back a bit?', 'What’s for tea?', 'I’ve been doing it wrong']); a.st = 2.4; } return true; }
const teacher = make(8100, 'teach', 1, ...GATE); let subject = 0;
function teach(dt) { const t = clock(), on = S().pl.school && t >= CLASS[0] - 1.2 && t < CLASS[1] + .1; if (!on) { if (GUESTS.includes(teacher) && trek(teacher, GATE, dt, 6)) show(teacher, false); teacher.wave = false; return; } if (!GUESTS.includes(teacher)) { [teacher.x, teacher.z] = GATE; teacher.v = null; subject = (S().sys.day.n * 3 + 1) % LESSONS.length; show(teacher, true); }
  const there = trek(teacher, G.placeAt('school').at(-2 + Math.sin(S().clk / 7) * 1.6, -4.1), dt, 5); teacher.wave = there && t > CLASS[0] + .3 && S().clk % 9 < 3; if (there && !teacher.say && t > CLASS[0] + .3 && R() < dt * .12) say(teacher, pick([LESSONS[subject], 'Any questions?', 'Who can tell me why?', 'Eyes on the board', LESSONS[subject]]), 2.8); }
/* ---- Lloyd's ---- */
const judge = Object.assign(make(8101, 'judge', 3, ...GATE), { grips: 'hammer' }), RATED = '100 A1'; export const rating = () => GUESTS.includes(judge) ? judge : null;
function inspect(dt, m) { const j = [S().quay, S().two?.roll >= 1 ? S().two : null, S().job].find(j => j && j.ship > 1 && j.gone == null && j.sea == null && m.seen != j.id && G.ended(j) > j.bl.length * .5 || j && m.seen != j.id && j == S().quay && j.tried), on = G.has('lloyds') && j; judge.work = false; if (!on) { m.at = 0; if (GUESTS.includes(judge) && trek(judge, GATE, dt, 6)) show(judge, false); return; }
  if (!GUESTS.includes(judge)) { [judge.x, judge.z] = GATE; judge.v = null; show(judge, true); } if (m.id != j.id) { m.id = j.id; m.at = 0; m.w = 0; } const L = G.SHIPS[j.ship].L, u = [-.4, -.13, .13, .4][m.at], p = j == S().quay ? [G.PIER.x + G.PIER.edge * .4, G.PIER.z - 6 - m.at * 9] : [u * L, G.berth(j.ship, j).front + 2.6]; judge.carry = 'clip';
  if (!trek(judge, p, dt, 6)) return; judge.work = true; judge.t = 'build'; m.w += dt; if (!judge.say && m.w > 1 && m.w < 1.4) say(judge, pick(['Tap, tap', 'Rings like a bell', 'Hm. Hmmm', 'Who did this one?', 'Very tidy']), 1.8); if (m.w < 3) return; m.w = 0; if (++m.at < 4) return; m.seen = j.id; say(judge, `${RATED}. As good as they come`, 4); }
/* ---- did it work? How long ships of one kind took before a change was made, and how long the next few took after it. Ships already begun don't count for either ---- */
const mean = A => A.reduce((x, y) => x + y, 0) / A.length; let look2 = 0;
function notice(m) { if (S().clk - look2 < 1 && S().clk >= look2) return; look2 = S().clk; const K = [...Object.keys(S().cards), ...Object.keys(S().pl).filter(k => S().pl[k])]; if (!m.had) { m.had = K; m.was = {}; return; } const r = S().log.at(-1); if (r && m.last != r.id) { m.last = r.id; for (const k in m.was) { const w = m.was[k]; if (w.ship == r.ship && r.id > w.id && w.n < 4) { w.b += r.secs; w.n++; } } } if (K.length == m.had.length) return;
  for (const k of K) if (!m.had.includes(k)) { const last = S().log.at(-1), L = last ? S().log.filter(r => r.ship == last.ship).slice(-4) : []; if (L.length) m.was[k] = { ship: last.ship, a: mean(L.map(r => r.secs)), id: S().job?.id ?? S().n, n: 0, b: 0 }; } m.had = K; }
/* before and after, in seconds, once two ships have been finished since */
export const proof = k => { const w = S().sys.care?.was?.[k]; return w && w.n > 1 ? { ship: w.ship, before: w.a, after: w.b / w.n, n: w.n } : null; };
G.hooks.lesson = lesson; G.hooks.taught = taught;
G.systems.push({ id: 'care', fresh: () => ({ seen: null, id: null, at: 0, w: 0 }), step(dt, m) { teach(dt); inspect(dt, m); notice(m); } });
