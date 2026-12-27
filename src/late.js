/* Jobs for the ships of the clean age and after: the wind farm ship and her turbines at sea, the hydrogen ferry, the sweeper and how clean the river is, the floating farm and the floating town.
   tasks.js runs them with the rest. It hands late() what they share, and gets back what each kind does and how to put it in words. offshore.js and river.js draw what's here. */
import * as G from './core.js'; import { AT } from './content.js'; import { along, curve, measure, pay } from './goods.js'; import { LEN, clock } from './day.js'; import { comeOff, ply } from './wide.js'; import { say, show } from './stages.js';
const R = Math.random, pick = a => a[R() * a.length | 0], S = () => G.S, me = () => G.S?.sys.tasks, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), low = s => s[0].toLowerCase() + s.slice(1);

/* ---- turbines at sea ---- */
/* one for each trade's workshop. When its own is turning and there's a wind, that trade works faster. Now and then one stops, and only the ship can put it right */
export const MILLS = [0, 1, 2, 3, 4, 5, 6, 7].map(i => [470 + i % 4 * 105 + (i > 3 ? 52 : 0), i > 3 ? -815 : -695]), GAIN = .25, RIG = 42, MEND = 16;
export const mills = () => me()?.mills || [], turning = i => { const q = mills()[i]; return !!q && q.u >= 1 && !q.bad; };
const old = G.hooks.power; G.hooks.power = t => old(t) * (t && turning(G.ORDER.indexOf(t)) ? 1 + GAIN * G.hooks.wind() : 1);
/* them as things on the river, for a tap */
export const field = () => mills().map((q, i) => { const [x, z] = MILLS[i], n = 'the ' + low(shop(i)); return { id: 'mill' + i, m: 'mill', fix: 1, i, n: `Turbine ${i + 1}`, x, z, a: 0, v: 0, u: q.u, bad: q.bad, t: q.u < 1 ? `Going up. When it's finished it'll drive ${n}.`.replace(/'/g, '’') : q.bad ? `Stopped. Nobody can mend it but the wind farm ship. It drives ${n}.` : `Driving ${n}, which is working ${Math.round(GAIN * G.hooks.wind() * 100)}% faster in this wind.` }; });
const wear = (dt, m) => { for (const q of m.mills || []) if (q.u >= 1 && !q.bad && R() < dt / LEN * .1 * (S().sys.goods.gale > 0 ? 6 : 1)) q.bad = 1; };
const shop = i => G.label(G.ORDER[i]), next = m => { const M = m.mills ??= [], bad = M.findIndex(q => q.bad), part = M.findIndex(q => q.u < 1); return bad >= 0 ? bad : part >= 0 ? part : M.length < MILLS.length ? M.length : -1; };

/* ---- how clean the river is ---- */
/* 0 is clear and 1 is filthy. Every age has its own muck, and it comes back when nobody's clearing it. world.js colours the water by it */
const MUCK = [.5, .85, .75, .5, .42, .34]; export const muck = () => me()?.muck ?? MUCK[S()?.age || 0], clear = () => muck() < .15;
const settle = (dt, m, on) => { const to = Math.max(0, MUCK[S().age] - (S().pl.litter ? .08 : 0) - (S().pl.kelp ? .06 : 0) - (on(AT.hydrogen) ? .12 : 0)); m.muck ??= to; m.muck = clamp(m.muck + (to - m.muck) * dt / LEN * .3, 0, 1); };
const ROUND = [[-190, -262], [60, -262], [330, -278], [430, -330], [380, -420], [120, -440], [-60, -590], [-170, -480], [-215, -330]], REACH = 46;

/* ---- the farm and the town ---- */
/* where each is anchored, and the way in for its boat */
export const FARM = [-178, -905], TOWN = [300, -950]; const LINES = {}, WAY = { raft: [[-97.8, -51.5], [-98.5, -70], [-101, -110], [-100, -230], [-145, -480], [-160, -700], [-168, -886]], town: [[-78.4, -54.4], [-80, -74], [-94, -120], [-96, -215], [-30, -370], [150, -640], [262, -880], [292, -932]] };
const line = k => LINES[k] ??= measure(curve(WAY[k], 6)), KIND = { [AT.raft]: 'raft', [AT.town]: 'town' };
/* her boat, wherever it is. It lies at the landing by the creek, or alongside her */
export const boats = () => (me()?.on || []).filter(b => b.bt && !b.away).map(b => { const w = line(KIND[b.ship]), v = b.bt, [x, z, a] = along(w, v.d), town = b.ship == AT.town; return { id: 'boat' + b.id, m: 'tender', n: `The ${b.name}’s boat`, x, z, a: a + (v.dir < 0 ? Math.PI : 0), v: v.s || 0, h: 1.6, moored: !(v.s > .3), full: v.n > 0,
  t: v.go ? v.dir > 0 ? town ? 'Taking people home to the floating town.' : 'Taking two people out to work on the floating farm.' : town ? `Bringing ${v.n} people over from the floating town.` : 'Coming in from the floating farm with today’s crop.' : v.d < 1 ? 'At the landing by the creek.' : town ? 'Alongside the floating town.' : 'Alongside the farm while they work.' }; });
/* one trip there or back. True when it's in */
const cross = (v, k, V, dt) => { if (!v.go) return true; const at = ply(v, line(k), V, 0, dt); if (!at) return false; v.go = 0; v.s = 0; v.wait = 0; v.dir = at > 0 ? -1 : 1; return true; };
const UP = [[-78.6, -51], [-83, -49.4], [-83, -42.6], [-78.5, -41], [-78.5, -8]]; G.hooks.ashore = () => me()?.on.some(b => b.ship == AT.town && b.bt && !b.bt.go && b.bt.d < 1);
const TIMES = [[9.5, 13.4], [17.2, 22.3]];
G.hooks.greens = () => !!me()?.on.some(b => b.ship == AT.raft && b.s == 'stay'); export const lodgers = () => me()?.on.some(b => b.ship == AT.town && b.s == 'stay') ? 2 : 0;

export function late({ on, plot, trader, trip, turn_, team, call, board, leave, tread, road, ferries, stormy, busy, HIRE, FROM, EAST, leg }) {
  /* out to where she'll lie, and turned to lie there */
  const anchored = (b, [x, z], dt) => { if (b.s == 'stay') { b.v = 0; return true; } if (b.s != 'go') { b.s = 'go'; b.near = 0; plot(b, [...b.x > 300 ? [] : b.z > -190 ? [[b.x - 20, -205]] : [], [x + (b.x > x ? 90 : -90), z + 40], [x, z]]); } if (!b.near) { if (on(b, 9, dt)) b.near = 1; return false; } if (turn_(b, 0, dt, x, z)) { b.s = 'stay'; } return false; };
  return {
    step(dt, m) { wear(dt, m); settle(dt, m, k => busy(k).length); },
    DO: {
      /* a turbine at a time: she loads one at another port, jacks herself up beside the place and puts it together. When they're all up she goes to any that's stopped */
      wind(b, dt, m) { if (b.s == 'due') { const i = next(m); if (stormy() || i < 0) return; b.i = i; b.s = 'lay'; b.near = 0; const [x, z] = MILLS[i]; plot(b, [[940, -420], [x + 120, z + 40], [x, z + 23]]); return; }
        if (b.s == 'lay') { const [x, z] = MILLS[b.i]; if (!b.near) { if (on(b, leg(b), dt)) b.near = 1; return; } if (!turn_(b, Math.PI, dt, x, z + 23)) return; b.near = 0; b.s = 'rig'; b.w = 0; m.mills[b.i] ??= { u: 0, bad: 0 }; return; }
        if (b.s == 'rig') { const q = m.mills[b.i]; b.v = 0; if (stormy() || !q) return; b.w += dt; if (q.bad ? b.w < MEND : (q.u = Math.min(1, q.u + dt / RIG)) < 1) return; if (!q.bad) G.EV.push(['mill', G.ORDER[b.i], m.mills.length]); q.bad = 0; b.trips++; b.s = 'go'; plot(b, [[b.x - 40, b.z + 50], [b.x + 80, b.z + 110], [940, -400], EAST]); return; }
        trader(b, dt, 1); },
      /* the city line again, but half as long each way, and as busy at night as by day */
      hydrogen(b, dt, m) { ferries(b, dt, m, 27); },
      /* round and round the river, all day and all night. Anything floating in her way comes out of it. When the water's clear people come over to look for dolphins */
      sweeper(b, dt, m) { if (b.s != 'sweep') { b.s = 'sweep'; plot(b, ROUND.map(q => [...q])); } const end = on(b, stormy() ? 4 : 8.5, dt); m.muck = Math.max(0, (m.muck ?? 0) - dt / LEN * .24 * (stormy() ? .4 : 1) * (1 - .3 * b.wear));
        const o = S().sys.ocean; if (o?.bits) for (let i = o.bits.length; i--;) if (Math.hypot(o.bits[i].x - b.x, o.bits[i].z - b.z) < REACH) { o.bits.splice(i, 1); b.n = (b.n || 0) + 1; if (S().pl.litter) o.heap = Math.min(40, (o.heap || 0) + 1); }
        if (!end) return; b.trips++; plot(b, ROUND.map(q => [...q])); if (clear() && S().pl.ferry && clock() > 8 && clock() < 17) comeOff(3); },
      /* two people go out to her in the morning and bring back what's ripe. Half goes to the canteen and the rest is sold */
      raft(b, dt, m) { const L = team(b, 2, 'crew'), t = clock(), day = S().sys.day.n; for (const g of L) if (g.s == 'home' && tread(g, dt, g.carry ? 4 : 4.4)) { if (g.carry) { g.carry = null; if (g == L[0]) { const l = S().sys.land; l.larder = Math.min(80, (l.larder || 0) + 40); } else G.money(pay(.03), 'task:' + b.id, 'Vegetables'); g.path = road([g.x, g.z], FROM, []); g.w = 2; if (R() < .4) say(g, pick(['Lettuces, mostly', 'Mind, they’re wet', 'It’s lovely out there'])); continue; } g.s = 'off'; show(g, false); }
        if (!anchored(b, FARM, dt)) return; const v = b.bt ??= { d: 0, dir: 1, wait: 0, s: 0, go: 0, n: 0 }; if (!cross(v, 'raft', 11, dt)) return;
        if (v.d > 1) { b.done = day; if ((t > 14 || t < 5) && !stormy()) { v.go = 1; v.n = 6; } return; }
        if (v.n) { v.n = 0; b.trips++; L.forEach((g, i) => { leave(g, HIRE); g.w = i * 2; g.carry = 'box'; const to = G.LAYOUT.stops['yard:chip']; g.path = [...HIRE.slice(1).reverse(), ...road(HIRE[0], to, [])]; }); return; }
        if (L.some(g => g.s == 'down' || g.s == 'aboard')) { if (board(L, dt)) { if (stormy()) L.forEach(g => leave(g, HIRE)); else { v.go = 1; v.dir = 1; } } return; }
        if (t > 5.8 && t < 10 && b.done != day && !stormy()) call(b, L, HIRE); },
      /* people live on her. Her boat brings some over to the shops at mid morning and to the pub in the evening, and takes them home again */
      town(b, dt, m) { if (!anchored(b, TOWN, dt)) return; const v = b.bt ??= { d: line('town').L, dir: -1, wait: 0, s: 0, go: 0, n: 0 }; if (!cross(v, 'town', 15, dt)) return; const t = clock(), due = TIMES.some(([a, b]) => t > a && t < b);
        if (v.d < 1) { if (v.n) { comeOff(v.n, UP); v.n = 0; b.trips++; } if (!due && !stormy()) { v.dir = 1; v.go = 1; } return; }
        if (due && !stormy()) { v.n = 5 + (R() * 3 | 0); v.dir = -1; v.go = 1; } } },
    SAY: {
      wind: b => { const m = me(), n = mills().filter(q => q.u >= 1 && !q.bad).length, up = `${n || 'No'} turbine${n == 1 ? '' : 's'} turning.`; return b.s == 'lay' ? `On her way out ${m.mills[b.i]?.bad ? 'to mend the turbine' : 'with a turbine'} for the ${low(shop(b.i))}. ${up}` : b.s == 'rig' ? `${m.mills[b.i]?.bad ? 'Mending' : 'Putting up'} the turbine for the ${low(shop(b.i))}. ${up}` : b.s == 'due' ? `${next(m) < 0 ? 'All eight are up. Waiting until one needs mending.' : 'Waiting for the wind to drop.'} ${up}` : `${trip(b, 'Away loading the next turbine.')} ${up}`; },
      hydrogen: null, sweeper: b => `Going round the river. ${muck() > .6 ? 'The water’s filthy.' : muck() > .35 ? 'The water’s still cloudy.' : clear() ? 'The water’s clear, and there are dolphins.' : 'The water’s getting clearer.'}${b.n ? ` She has picked up ${b.n} piece${b.n == 1 ? '' : 's'} of litter.` : ''}`,
      raft: b => b.s != 'stay' ? 'Being taken out to where she’ll lie.' : b.bt?.d > 1 && !b.bt.go ? 'At anchor out in the river, with two people picking.' : 'At anchor out in the river. Two people row out every morning.', town: b => b.s != 'stay' ? 'On her way out to where she’ll lie.' : 'At anchor out in the river, with everybody at home.' } };
}
