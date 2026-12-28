/* What's holding her up? Watches every unfinished section and notes, moment by moment, which trade has it and what it's waiting for.
   The step where sections spend longest is the one holding the ship up. Read by the board on the quay, the Board panel and the card that suggests what to buy. It never changes the yard. */
import * as G from './core.js'; import { GOODS, PLACES, LINKS } from './content.js';
const S = () => G.S, HALF = 45, fresh = () => ({ on: 0, at: {}, worst: null });
/* what a section can be waiting for. work: someone's on it. walk: someone's on the way. wait: everyone's busy. tea: they're on a break. home: that trade has nobody on nights */
/* fewer than half the hands the job wants */ const short = (a, j) => { const n = j != S().dock && !a.robot && !a.bot ? G.squad(j.ship, a.t) : 0; return n && (a.aid > S().clk - .5 ? a.aids : 0) < n / 2; };
const boss = (j, id) => G.AG.find(a => a.id == id && a.j == j);
/* sections nobody has begun only count when there's little else on the go: a queue at the start of a ship holds nothing up */
function seen(j) { const L = [], full = G.AG.filter(a => a.j == j && a.at == 'ship' && a.b && !a.fx && !a.stp?.join).length >= G.aboard(j.ship), used = new Set(j.bl.map(b => b.pad)), pads = [...Array(G.pads()).keys()].every(i => used.has(i)), busy = G.open(j), tea = {};
  const on = {}; for (const a of G.AG) if (G.TRADES[a.role] && !a.free) { on[a.role] = 1; if (a.use == 'idle') tea[a.role] = 1; }
  const who = (t, id, n = 1) => { const a = boss(j, id); L.push([t, a?.work ? a.fx ? 'redo' : short(a, j) ? 'gang' : 'work' : 'walk', n]); }, none = (t, st, b, n = 1) => L.push([t, G.hooks.short(t) && !b.mat ? 'goods' : st?.at == 'ship' && !st.join && full ? 'room' : st?.at == 'pad' && b.pad == null && pads ? 'pads' : !on[t] && S().st[t].w ? 'home' : tea[t] ? 'tea' : 'wait', n]);
  for (const b of j.bl) { const st = j.ch[b.s]; if (b.told) L.push([LINKS[b.told].b, 'talk', 1]); else if (b.fix) b.fix.c ? who(b.fix.t, b.fix.c) : none(b.fix.t, null, b); else if (!st || G.later(j, b.s)) continue; else if (st.t == 'lift') L.push(['crane', j.lift?.i == b.i ? 'work' : 'wait', 1]);
    else if (st.set) { const K = Object.keys(b.todo || {}); for (const k of K) b.todo[k].c ? who(k, b.todo[k].c, 1 / K.length) : none(k, { at: 'pad' }, { pad: 0, mat: b.todo[k].mat }, 1 / K.length); } else if (b.c) who(st.t, b.c); else if (b.dry > S().clk) L.push([st.t, 'dry', 1]); else if (b.s || b.p || busy < 3) none(st.t, st, b); }
  return L; }
let gap = 0;
G.systems.push({ id: 'board', fresh, step(dt, m) { const j = S().job; if (!j || j.gone != null || (gap += dt) < .3) return; const f = .5 ** (gap / HALF); m.on = m.on * f + gap; for (const t in m.at) for (const k in m.at[t]) if ((m.at[t][k] *= f) < 1e-3) delete m.at[t][k]; for (const [t, k, n] of G.jobs().flatMap(seen)) { const o = m.at[t] ??= {}; o[k] = (o[k] || 0) + gap * n; } gap = 0; } });
/* each step, busiest first: how many sections are there on average, and what they're doing. Then the slowest, and why */
export function look() { const j = S().job, m = S().sys.board; if (!j || !m || j.gone != null || m.on < 5) return null; const L = [];
  for (const t in m.at) { const p = {}; let n = 0; for (const k in m.at[t]) n += p[k] = m.at[t][k] / m.on; if (n > .04) L.push({ t, n, p }); }
  if (G.jobs().length < 2 && j.bl.every(b => b.s >= j.ch.length && !b.fix && !b.told)) return { L: [], w: null, why: null, done: 1 };
  L.sort((a, b) => b.n - a.n); const old = L.find(o => o.t == m.worst); if (L[0] && (!old || L[0].n > old.n * 1.2)) m.worst = L[0].t; const w = L.find(o => o.t == m.worst) || null; return { L, w, why: w && why(w, j) }; }
const got = a => { const [k, v] = a.split(':'); return G.price[k]?.(v) != null; };
/* why sections stop at this step, in a sentence, and what to press about it: something to buy, or a panel to open */
function why({ t, p }, j) { const s = S(), k = Object.keys(p).sort((a, b) => p[b] - p[a])[0], st = s.st[t], who = t == 'crane' ? '' : G.TRADES[t].who.toLowerCase() + 's', aloft = G.ASHORE.find(q => st && s.st[q].own && !s.ashore.includes(q));
  if (t == 'crane') return { k, s: 'It lifts one section at a time.', open: 'crane' };
  if (k == 'goods') { const g = Object.keys(GOODS).find(g => GOODS[g].n.toLowerCase() == G.hooks.short(t)) || { cut: 'plate', build: 'timber', fit: 'engine', wire: 'chip' }[t], c = Object.keys(PLACES).find(q => PLACES[q].makes == g); return { k, s: `They keep running out of ${GOODS[g].n.toLowerCase()}.`, buy: [c && !s.pl[c] && G.known(PLACES[c]) && 'place:' + c, c && 'more:' + c, 'cart:'].find(a => a && got(a)), open: 'chain' }; }
  if (k == 'room') return { k, s: `Only ${G.aboard(j.ship)} people fit aboard at once.`, ...aloft ? s.ashore.length < G.lifts() ? { open: 'shop:' + aloft } : { buy: got('crane:') ? 'crane:' : null, open: 'crane' } : { buy: 'tool:' + t } };
  if (k == 'pads') return { k, s: 'There’s no space left on the ground to start another section.', ...s.crane < 2 && got('crane:') ? { buy: 'crane:' } : { buy: 'tool:' + t } };
  if (k == 'talk') return { k, s: 'Problems are waiting for someone to sort them out. Tap the red markers.', buy: s.n > 3 && got('men:') ? 'men:' : null, open: 'shop:' + t };
  if (k == 'dry') return { k, s: 'The paint has to dry first. It’s slower at night.', ...G.has('spray') ? { buy: 'tool:' + t } : { open: 'changes' } };
  if (k == 'redo') return { k, s: 'Most of their time goes on putting mistakes right.', open: 'shop:' + t };
  if (k == 'tea') return { k, s: `Work is waiting while the ${who} are on a break.`, ...s.pl.canteen ? { open: 'changes' } : { buy: 'place:canteen' } };
  if (k == 'home') return { k, s: `The ${who} have gone home for the night.` + (st.w < 3 ? ' The third one you hire works nights.' : ''), ...st.w < 3 ? { buy: 'hire:' + t } : { buy: 'tool:' + t } };
  if (k == 'walk') return { k, s: `The ${who} spend longer getting there than doing the job.`, buy: ['place:lane', 'road:', 'place:trike', 'place:hoist', 'place:cable', 'place:pods'].find(a => got(a) && !(a[0] == 'p' && s.pl[a.slice(6)])) || null, open: 'day' };
  if (k == 'gang') { const n = G.gang(j.ship, t); return { k, s: `A section this size is a job for ${['', 'one', 'two', 'three', 'four'][n]}, and there’s often only one ${G.TRADES[t].who.toLowerCase()} on it. Anyone who’s free joins in.`, buy: st.w < G.most() ? 'hire:' + t : !s.pl.row ? 'place:row' : got('more:row') ? 'more:row' : 'tool:' + t }; }
  if (k == 'wait') return st.w < G.most() ? { k, s: st.w ? `There aren’t enough ${who} to go round.` : `There are no ${who} yet, so you do it all yourself.`, buy: 'hire:' + t } : { k, s: `Every one of the ${who} is busy` + (got('place:row') && !s.pl.row || got('more:row') ? ', and there’s nowhere for anyone else to live.' : '.'), buy: !s.pl.row ? 'place:row' : got('more:row') ? 'more:row' : 'tool:' + t };
  return { k, s: 'The job itself takes a long time.', buy: 'tool:' + t }; }
