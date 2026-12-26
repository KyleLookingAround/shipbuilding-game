/* Is the board on the quay right? Takes a saved yard, spends the same money on what the board says or on one of the other trades, and times the ships after that.
   node test/advice.mjs save.json [runs] */
import * as G from '../src/core.js'; import '../src/goods.js'; import { look } from '../src/board.js'; import { readFileSync } from 'node:fs';
const text = readFileSync(process.argv[2], 'utf8'), runs = +(process.argv[3] || 5), out = {}, got = {};
const play = (s, each) => { for (let i = 0; i < s * 10; i++) { G.step(.1); if (i % 20 == 0) each?.(); } };
for (const how of ['nothing', 'other', 'board']) { const T = []; for (let r = 0; r < runs; r++) { G.load(G.upgrade(JSON.parse(text))); const S = G.S; S.want = S.job.ship; S.auto = false; play(60); let n = 0;
    /* six things, whatever they cost. Each is what the board says, or the same sort of thing somewhere else */
    play(900, () => { if (n >= 6 || how == 'nothing' || S.clk % 40 > 4) return; const l = look(); if (!l?.why) return; const all = G.ORDER.filter(k => S.st[k].own && k != l.w.t), t = all[Math.random() * all.length | 0]; let a = l.why.buy; if (how == 'other') a = S.st[t].w < 8 && S.st[t].w <= G.sets(t) ? 'hire:' + t : 'tool:' + t; if (!a) return; S.cash = 1e15; if (G.buy(a)) { n++; (got[how] ??= []).push(a); } S.cash = 0; });
    const from = S.log[S.log.length - 1]?.id || 0; play(900); const L = S.log.filter(r => r.id > from + 1); T.push(L.reduce((a, r) => a + r.secs, 0) / Math.max(1, L.length)); }
  out[how] = Math.round(T.reduce((a, b) => a + b) / T.length) + 's (' + T.map(Math.round).join(' ') + ')'; }
console.log(process.argv[2].split('/').pop(), G.SHIPS[G.S.want].n, JSON.stringify(out), '\n  bought', [...new Set(got.board)].join(' '));
