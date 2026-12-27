/* What is each upgrade really worth? Builds ships in a middling yard with and without it, and says how many seconds a ship it saves.
   node test/worth.mjs                 every upgrade, in the age it arrives
   node test/worth.mjs bender lights   only those
   HOURS=2 GAMES=4 are the defaults. The same numbered games are played with and without, so the difference is the upgrade and not luck. */
import { spawn } from 'node:child_process'; import { availableParallelism } from 'node:os';
const HOURS = +(process.env.HOURS || 2), GAMES = +(process.env.GAMES || 4), [, , ...want] = process.argv;
if (want[0] == '#') { process.env.SEED = want[3]; await import('./seed.mjs'); const G = await import('../src/core.js'), [, what, age] = want; await import('../src/goods.js');
  const s = G.fresh(), A = +age, SHIP = [6, 8, 10, 12, 14][A]; s.age = A; for (const k of G.ORDER) s.st[k] = { own: true, w: 5 + A, t: 4 + A };
  for (const k of ['pub', 'canteen', 'stores', 'forest', 'mine', 'foundry', 'steel', 'rope', 'loft', 'frames']) s.pl[k] = 1; if (A > 2) s.pl.chips = 1; if (A > 1) s.pl.hall = 1;
  s.carts = 6 + A * 2; s.crane = 2 + (A > 0); s.road = 4; s.rail = 2; s.men = 4 + A; s.want = SHIP; s.built.fill(2, 0, SHIP + 1); s.cash = 1e12;
  const [kind, k] = what.split(':'); if (kind == 'card') s.cards[k] = 1; if (kind == 'place') s.pl[k] = 1; if (kind == 'tool') for (const t of G.ORDER) s.st[t].t++; if (kind == 'hand') for (const t of G.ORDER) s.st[t].w++;
  G.load(s); const T = HOURS * 3600, U = {}, was = new Map, back = new Map; let made = 0, wrong = 0; const far = j => j.bl.reduce((n, b) => n + Math.min(1, (b.s + (b.fix ? 0 : b.p)) / j.ch.length), 0) / j.bl.length;
  for (let i = 0; i < T * 10; i++) { G.step(.1); G.EV.length = 0; if (G.S.job?.ask) G.answer(true); if (i % 20) continue; const q = G.S.job; if (q && G.S.want != SHIP) G.S.want = SHIP;
    for (const j of [q, G.S.quay]) if (j) { const f = far(j), o = was.get(j.id) || 0; if (f > o) { made += f - o; was.set(j.id, f); } wrong += j.back - (back.get(j.id) || 0); back.set(j.id, j.back); }
    for (const a of G.AG) if (!a.free && !a.off && !a.bot && G.TRADES[a.role]) { const u = a.b ? (a.q[0]?.t == 'work' ? 'work' : a.q[0]?.t == 'go' ? 'walk' : 'job') : a.use == 'wait' || !a.q.length ? 'wait' : a.use || 'other'; U[u] = (U[u] || 0) + 1; } }
  console.log(JSON.stringify({ made, wrong, U })); process.exit(0); }
const G = await import('../src/core.js'), L = [['nothing', 0], ['nothing', 1], ['nothing', 2], ['nothing', 3], ['nothing', 4], ['tool:', 0], ['hand:', 0]];
for (const k in G.CARDS) L.push(['card:' + k, G.CARDS[k].age || 0]); for (const k of ['power', 'school', 'board', 'fish', 'street', 'quay', 'bed', 'kelp', 'wind', 'fusion', 'twin', 'drones', 'bots']) if (G.PLACES[k]) L.push(['place:' + k, G.PLACES[k].age || 0]);
const run = L.filter(([k]) => k == 'nothing' || !want.length || want.some(w => k.split(':')[1] == w || k == w + ':')), ages = new Set(run.filter(r => r[0] != 'nothing').map(r => r[1])), jobs = [], out = {};
for (const r of run) if (r[0] != 'nothing' || ages.has(r[1])) for (let g = 1; g <= GAMES; g++) jobs.push([...r, g]);
await Promise.all(Array.from({ length: Math.min(jobs.length, availableParallelism()) }, async () => { while (jobs.length) { const [k, a, g] = jobs.shift(); await new Promise(ok => { const p = spawn(process.execPath, [process.argv[1], '#', k, a, g]); let o = ''; p.stdout.on('data', d => o += d); p.stderr.on('data', d => o += d); p.on('close', () => { try { (out[k + ' ' + a] ??= [])[g] = JSON.parse(o); } catch { console.log('WRONG', k, a, g, o.slice(0, 300)); } ok(); }); }); } }));
const mean = A => A.reduce((x, y) => x + y, 0) / A.length, secs = R => R.filter(Boolean).map(r => HOURS * 3600 / r.made), part = (R, u) => { const n = R.filter(Boolean), all = n.reduce((s, r) => s + Object.values(r.U).reduce((x, y) => x + y, 0), 0); return Math.round(n.reduce((s, r) => s + (r.U[u] || 0), 0) / all * 100) + '%'; };
console.log('upgrade'.padEnd(16), 'age  s a ship   saves     work walk wait fetch  mistakes a ship'); const rows = Object.keys(out).map(k => { const R = out[k], a = k.split(' ')[1], base = out['nothing ' + a], s = secs(R), b = secs(base), d = s.map((x, i) => (b[i] - x) / b[i] * 100), m = mean(d), sd = Math.sqrt(mean(d.map(x => (x - m) ** 2)) / Math.max(1, d.length - 1)); return [a, m, `${k.split(' ')[0].padEnd(16)} ${a}   ${mean(s).toFixed(0).padStart(6)}   ${k[0] == 'n' ? '            ' : `${m.toFixed(0).padStart(4)}% ±${sd.toFixed(0).padEnd(4)} `} ${['work', 'walk', 'wait', 'fetch'].map(u => part(R, u).padStart(4)).join(' ')}   ${mean(R.filter(Boolean).map(r => r.wrong / r.made)).toFixed(1)}`]; });
for (const r of rows.sort((x, y) => x[0] - y[0] || y[1] - x[1])) console.log(r[2]);
