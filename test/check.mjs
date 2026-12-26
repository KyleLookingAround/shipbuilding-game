/* quick checks that content fits together and saves survive. node test/check.mjs */
import assert from 'node:assert/strict'; import * as G from '../src/core.js'; import { readFileSync } from 'node:fs';
const T = Object.keys(G.TRADES); for (const l of Object.values(G.LINKS)) assert(T.includes(l.a) && T.includes(l.b) && l.s.length == 2, l.n);
const M = JSON.parse(readFileSync(new URL('../assets/models.json', import.meta.url))); assert.equal(M.ships.length, G.SHIPS.length, 'one model per ship');
G.SHIPS.forEach((s, i) => { assert(s.need.every(k => T.includes(k)), s.n); assert.equal(M.ships[i].n, s.bl, s.n + ' sections'); assert.equal(M.ships[i].L, s.L, s.n + ' length'); }); for (const k in G.SPOT) assert(M['room_' + k] && (G.TRADES[k] || G.PLACES[k]), k);
for (const [k, c] of Object.entries(G.CARDS)) assert(c.n && c.d && (G.WASTE[c.w] || ['tide', 'pay'].includes(c.w)), k);
G.load(G.fresh()); for (let i = 0; i < 6000; i++) G.step(.1); assert(G.S.n > 1, 'ships get built with nobody touching anything');
const s = JSON.parse(JSON.stringify(G.S)); delete s.sys; delete s.moor; s.cards.gone = 1; const u = G.upgrade(s); assert(u && u.moor === 0 && !u.cards.gone); G.load(u); for (let i = 0; i < 600; i++) G.step(.1);
G.systems.push({ id: 'demo', fresh: () => ({ t: 0 }), step: (dt, d) => { d.t += dt; } }); G.load(G.upgrade(JSON.parse(JSON.stringify(G.S)))); G.step(1); assert.equal(G.S.sys.demo.t, 1);
assert.equal(G.upgrade({ ...G.fresh(), v: 1 }), null); console.log('ok');
