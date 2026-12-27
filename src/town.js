/* The town. Everyone who works here has a name, a cottage, someone they go to the pub with and a seat of their own when they get there. They keep all four for good.
   People in core.js are made again each time a game is opened, so a life is kept by trade and number, not by the person drawn. */
import * as G from './core.js'; import { LINKS } from './content.js'; import { LAYOUT as L } from './layout.js'; import { nights } from './day.js';
const R = Math.random, S = () => G.S, me = () => G.S.sys.town, words = s => s.split(' ');
const FIRST = words('Ada Alf Amina Arthur Bea Billie Cass Cyril Daisy Dev Dot Edie Elsie Ernest Fern Frank Gus Hana Hattie Idris Iris Ivy Jack Joan Kit Kofi Len Lottie Mabel Marge Maud Mei Nell Ned Olive Omar Otis Pearl Percy Priya Queenie Ray Rosa Sid Stan Tilly Tom Una Vera Wilf Winnie Yusuf Zadie'), LAST = words('Ashdown Baines Barrow Bell Birch Boon Brine Carr Clegg Cobb Crane Dale Drake Eade Fell Finch Flint Frost Gill Grey Hale Harker Holt Hook Keel Kerr Lamb Locke Marsh Moss Nash Oakes Pike Pitt Quill Reed Rook Rudge Sands Shaw Stone Swann Tarr Thorne Tully Vane Ward Webb Wren Yates');
export const key = a => a.role + a.n, homes = () => L.homes, counts = a => (!!G.TRADES[a.role] || a.role == 'man') && !a.bot;
/* When a yard from before anyone had names is opened, nobody knows when its people came: t and c are empty.
   A life: first name, last name, cottage, friends' number and which of the two they are, ships launched when they came, the one on the slip that day, jobs done and mistakes spotted */
export function life(a) { if (!counts(a)) return null; const m = me(), k = key(a); if (!m.who[k]) { m.who[k] = settle(a, m); if (!m.old) G.EV.push(['joined', k]); } return m.who[k]; }
function settle(a, m) { const old = m.old && S().n > 0; const all = Object.values(m.who), H = homes().map((_, h) => all.filter(p => p.h == h)), few = Math.min(...H.map(p => p.length)), left = H.map((p, h) => h).filter(h => H[h].length == few), h = left[R() * left.length | 0], kin = H[h][0], pickOf = (n, used) => { const free = [...Array(n).keys()].filter(i => !used.includes(i)); return free.length ? free[R() * free.length | 0] : R() * n | 0; };
  const l = kin && R() < .5 ? kin.l : pickOf(LAST.length, all.map(p => p.l)); let f = pickOf(FIRST.length, all.map(p => p.f)); for (let i = 0; i < 99 && all.some(p => p.f == f && p.l == l); i++) f = R() * FIRST.length | 0;
  /* friends are from different trades and work the same hours */
  const w = nights(a) ? 1 : 0, alone = Object.entries(m.who).find(([k, p]) => p.w == w && p.r != a.role && !all.some(o => o != p && o.w == w && o.p == p.p))?.[1];
  return { f, l, h, w, r: a.role, p: alone ? alone.p : m.pairs[w]++, i: alone ? 1 : 0, t: old ? null : S().n, c: old ? null : S().job?.name ?? null, j: 0, s: 0 }; }
export const called = p => `${FIRST[p.f]} ${LAST[p.l]}`, first = p => FIRST[p.f];
export const find = k => G.AG.find(a => key(a) == k && counts(a));
export const friend = a => { const p = life(a), e = p && Object.entries(me().who).find(([, o]) => o != p && o.w == p.w && o.p == p.p); return e ? find(e[0]) : null; }, housemates = a => { const p = life(a); return Object.entries(me().who).filter(([k, o]) => o != p && o.h == p.h && find(k)).map(([, o]) => o); };
/* who has spotted how many mistakes, so a letter can say who did best */
export const tally = () => Object.fromEntries(Object.entries(me()?.who || {}).map(([k, p]) => [k, p.s])), sharpest = was => { const [k, n] = Object.entries(tally()).map(([k, n]) => [k, n - (was[k] || 0)]).sort((a, b) => b[1] - a[1])[0] || []; return n > 2 ? { name: called(me().who[k]), n } : null; };
/* the lanes have names, and cottages have numbers */
const lane = ([x]) => x > 25 ? 'Harbour Lane' : x < -100 ? 'Ropewalk' : 'Mill Lane', DOORS = L.homes.map((h, i) => `${1 + L.homes.filter((o, k) => k < i && lane(o) == lane(h)).length} ${lane(h)}`);
export const address = p => DOORS[p.h];
/* what they're up to, in a few words */
export function doing(a) { const q = a.q?.[0], j = a.j || S().job, who = o => { const p = o && counts(o) && life(o); return p ? first(p) : o?.role == 'you' ? 'you' : 'someone'; };
  if (a.off) return life(a)?.w ? 'Asleep at home' : 'At home'; if (a.in) return 'On the way to work'; if (a.free) return a.sk == 'pub' ? a.cup ? 'In the pub' : 'Off to the pub' : 'Walking home'; if (a.sk == 'canteen') return a.cup ? 'Having dinner' : 'Going for dinner'; if (a.sk == 'quay') return 'Come to watch the launch'; if (a.use == 'talk') return 'In the meeting';
  if (q?.t == 'tell') return `Telling ${who(G.AG.find(o => o.id == q.who))}: ${LINKS[q.l].n.toLowerCase()}`; if (q?.t == 'help') return 'Running to help'; if (q?.t == 'ask') return `Asking ${who(G.AG.find(o => o.id == q.who))} a question`; if (q?.t == 'sail' || a.out) return 'Out on trials'; if (a.run && a.q.length && !a.b) return 'Fetching for the next job';
  if (a.fx) return 'Putting a mistake right'; if (a.b) return a.j?.name ? `Working on ${a.j.name}` : 'Mending a ship in the dry dock'; if (a.tired || a.cup) return 'Having a cup of tea'; if (a.by && j) return `Waiting for the next job on ${j.name || 'the ship'}`; return 'Looking for something to do'; }
/* a seat in the pub for each pair, facing each other. The first six pairs are on the benches, the next ten in the garden, and the rest stand */
function regular(a, k) { const p = k == 'pub' && life(a); if (!p) return null; const q = p.p / 3 | 0, n = q - 6; return q < 6 ? q + p.i * 6 : S().pl.pub > 1 && n < 10 ? 12 + n + p.i * 10 : (S().pl.pub > 1 ? 32 + (n - 10) * 2 : 12 + n * 2) + p.i; }
Object.assign(G.hooks, { home: a => { const p = life(a); return p && homes()[p.h]; }, night: a => life(a)?.p ?? a.id, regular });
const seen = new WeakMap();
G.systems.push({ id: 'town', fresh: () => ({ who: {}, pairs: [0, 0], old: 1 }), step(dt, m) { for (const a of G.AG) { if (!counts(a)) continue; const p = life(a), was = seen.get(a), t = a.q[0]?.t == 'tell' ? a.q[0] : null, b = a.b || null; if (!was) { seen.set(a, { b, t }); continue; } if (b && b != was.b) p.j++; if (t && t != was.t) p.s++; if (b) was.b = b; was.t = t; } m.old = 0; } });
