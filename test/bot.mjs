/* Plays the game by itself to check pacing. node test/bot.mjs [hours] [style]
   styles: all, lazy (never taps a problem or moves work ashore), afloat (never moves work ashore) */
import * as G from '../src/core.js'; import * as Q from '../src/goods.js';
const hours = +(process.argv[2] || 2), lazy = process.argv[3] == 'lazy'; G.load(G.fresh());
let t = 0, bt = 0, still = 0, sig = '', last = ''; const good = ['self', 'crews', 'templ', 'carts', 'lamps', 'small', 'appr', 'boards', 'knack', 'lloyds', 'name'], mark = [], dt = .1;
const f = n => n >= 1e6 ? n.toExponential(1) : Math.round(n);
while (t < hours * 3600) { G.step(dt); t += dt; const s = G.S;
  for (const [k, a] of G.EV.splice(0)) { if (k == 'age') console.log((t / 60).toFixed(0).padStart(5) + 'm', '====', G.AGES[a].n); if (k == 'launch' && !mark.includes(a.ship + '.' + a.mk)) { mark.push(a.ship + '.' + a.mk); if (a.mk < 2 || a.ship == G.SHIPS.length - 1) console.log((t / 60).toFixed(0).padStart(5) + 'm', G.SHIPS[a.ship].n, 'mk' + a.mk, 'secs', Math.round(a.secs), 'tides', a.left, 'eff', Math.round(a.eff * 100) + '%', 'problems', a.back, 'settled', a.saved, 'pay', f(a.pay), 'materials', f(G.S.sys.goods.last), 'cash', f(s.cash), 'picks', s.picks, 'men', s.men, 'stage', Object.keys(G.LINKS).map(G.stage).join('')); } }
  if (Math.random() < .02 && !lazy) { const p = G.AG.find(a => a.q[0]?.t == 'tell'), y = G.you(); if (p && y && y.q[0]?.t != 'help') G.rescue(p.id); if (s.job?.ask) G.answer(true); }
  if ((bt += dt) > 2) { bt = 0; if (s.ins >= G.cardCost() && s.hand.length) G.choose(s.hand.find(c => good.includes(c)) || s.hand[0]);
    const nx = G.NEXT.find(k => !s.st[k].own), A = []; for (const k of G.ORDER) if (s.st[k].own) { A.push('hire:' + k); if (s.st[k].t <= s.st[k].w) A.push('tool:' + k); } A.push('cart:', 'road:', 'rail:', 'crane:', 'men:', 'moor:'); const row = Math.max(...G.ORDER.filter(k => s.st[k].own).map(k => G.SPOT[k][1])) + 1; for (const k in G.PLACES) if (!s.pl[k] && G.known(G.PLACES[k]) && (k == 'dock' ? s.st.wire.own : !G.SPOT[k] || G.SPOT[k][1] <= row)) A.push('place:' + k); A.push('age:');
    if (nx && G.canBuy('shop:' + nx)) G.buy('shop:' + nx); else { const c = a => G.price[a.split(':')[0]](a.split(':')[1]) ?? 1e99, cap = nx ? G.TRADES[nx].cost * .45 : 1e99, b = A.filter(a => G.canBuy(a) && c(a) < cap).sort((a, b) => c(a) - c(b))[0]; if (b) G.buy(b); }
    if (!lazy && process.argv[3] != 'afloat') for (const k of ['paint', 'fit', 'wire']) if (s.st[k].own && !s.ashore.includes(k) && s.ashore.length < G.lifts()) G.setAshore(k, true);
    s.keep = s.fleet.length < G.berths() && s.job?.ship > 2;
    const g = JSON.stringify([s.job?.bl.map(b => [b.s, +b.p.toFixed(5), b.fix && +b.fix.p.toFixed(5), b.todo]), s.job?.gone]); if (g == sig && s.job?.ready == null) { if (++still > 40) { console.log('STUCK', t, g, JSON.stringify(G.AG.map(a => [a.role, a.q[0]?.t, +a.hold.toFixed(1), a.t]))); process.exit(1); } } else still = 0; sig = g; } }
console.log('end', hours + 'h mark', G.S.mk, 'ships', G.S.n, 'earned', f(G.S.earned), 'plans if you move', G.plansFor(), 'bought in', f(G.S.sys.goods.last), 'carts', G.S.sys.goods.carts.length, 'people', G.AG.length);
