# The working ocean: tide turbines, litter boats and the works, the reef, the glass boat, dolphins, cargo drones, and the towns tied together. Loaded by models.py
YE, OC, SHELL, RUST_, LIME = (.96, .72, .1), (.05, .42, .44), (.94, .96, .95), (.42, .2, .11), (.55, .78, .3)
def two(a, m, P, F, c): a.poly(m, P, F, c); a.poly(m, P, [f[::-1] for f in F], c); return a   # seen from both sides
# ---- the tide. The arm slides up and down the tower and the blades are under the water when it's down
a = Asset('o_tower'); a.cyl('steel', 0, 0, -13, 1.7, 33, YE, 20).cyl('paint', 0, 0, 3, 1.74, 3, SHELL, 20).cyl('paint', 0, 0, 17, 1.74, 1.4, (.8, .2, .08), 20).cyl('steel', 0, 0, 20, 2.9, .3, IRON, 20).box('paint', 0, 0, 20.3, 3, 3, 2.3, SHELL, bev=.2).box('glass', 0, 0, 21, 3.06, 2.4, .9); a.ring('steel', 0, 0, 21.3, 2.8, .05, SHELL, 'Z', 20); [a.rod('steel', (math.cos(k * .785) * 2.8, math.sin(k * .785) * 2.8, 20.2), (math.cos(k * .785) * 2.8, math.sin(k * .785) * 2.8, 21.3), .05, SHELL, 4) for k in range(8)]; a.cyl('steel', 0, 0, 22.6, .08, 3, SHELL, 6).cyl('glow', 0, 0, 20.02, 3, .16, (.4, 1, .85), 20); [a.rod('steel', (1.9, y, -3), (1.9, y, 20), .07, IRON, 4) for y in (-.35, .35)]; [a.rod('steel', (1.9, -.35, z), (1.9, .35, z), .04, IRON, 4) for z in range(-2, 20)]; export(a, ao=False)
a = Asset('o_arm'); a.cyl('steel', 0, 0, -1.2, 2.3, 2.4, IRON, 20)
for s in (-1, 1):
    a.poly('steel', [(-1, s * 2, -.7), (1, s * 2, -.7), (1, s * 2, .7), (-1, s * 2, .7), (-.5, s * 11, -.35), (.5, s * 11, -.35), (.5, s * 11, .35), (-.5, s * 11, .35)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7), (4, 5, 6, 7)], YE); a.cyl('steel', .2, s * 11, 0, 1.05, 5, SHELL, 16, 'X').ball('steel', -2.3, s * 11, 0, 1.05, SHELL, (1, 1, 1), 2)
export(a, ao=False)
a = Asset('o_rotor'); a.ball('steel', .3, 0, 0, .95, (.8, .2, .08), (1.4, 1, 1), 2)
for s in (-1, 1): a.poly('steel', [(-.3, -.75, s * .6), (.25, .75, s * .6), (.12, .55, s * 7.6), (-.1, -.3, s * 7.6), (-.05, -.75, s * .6), (.5, .75, s * .6), (.2, .55, s * 7.6), (0, -.3, s * 7.6)], [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)], IRON if s > 0 else (.2, .22, .24))
export(a, ao=False)
# ---- litter. Bigger than life, or nobody would see it
a = Asset('o_bit0'); a.cyl('paint', 0, 0, -.1, .62, 1.9, (.12, .4, .62), 12, 'X').cyl('paint', -.3, 0, -.1, .66, .12, (.09, .3, .5), 12, 'X').cyl('paint', .4, 0, -.1, .66, .12, (.09, .3, .5), 12, 'X').box('paint', 1.6, .8, -.1, .9, .5, .3, (.9, .88, .8), rot=.6); export(a, ao=False)
a = Asset('o_bit1'); a.box('plank', 0, 0, -.2, 1.7, 1.3, .7, (.8, .3, .16), rot=.3).box('plank', 0, 0, .48, 1.8, .14, .1, (.6, .2, .1), rot=.3); [a.cyl('glass', -1.5 + i * .8, 1.2 - i * .3, 0, .18, .9, WHITE, 8, 'X', rot=i) for i in range(3)]; export(a, ao=False)
a = Asset('o_bit2'); [a.ball('paint', math.cos(k * 1.05) * 1.3, math.sin(k * 1.05) * 1.1, .1, .3, (.95, .5, .1), (1, 1, 1), 1) for k in range(6)]; a.ball('rope', 0, 0, -.1, 1.2, (.25, .55, .5), (1, .85, .3), 2); export(a, ao=False)
a = Asset('o_bit3'); [a.box('plank', i * .3 - .5, i * .7 - .7, 0, 2.6, .5, .14, (.62, .5, .36), rot=.2 * i - .3) for i in range(3)]; a.box('sail', .2, .2, .14, 1.4, 1, .1, (.92, .92, .88), rot=.7); export(a, ao=False)
# the boat: two hulls, a belt between them that dips into the water, and a bin
a = Asset('o_sweep')
for s in (-1, 1): a.poly('paint', [(-6, s * 2.3 - .8, -.8), (4.4, s * 2.3 - .8, -.8), (6.2, s * 2.3, .1), (4.4, s * 2.3 + .8, -.8), (-6, s * 2.3 + .8, -.8), (-6, s * 2.3 - .8, .9), (4.4, s * 2.3 - .8, .9), (6.4, s * 2.3, 1.1), (4.4, s * 2.3 + .8, .9), (-6, s * 2.3 + .8, .9)], [(0, 1, 6, 5), (1, 2, 7, 6), (2, 3, 8, 7), (3, 4, 9, 8), (4, 0, 5, 9), (5, 6, 7, 8, 9), (4, 3, 2, 1, 0)], OC)
a.box('steel', -1.6, 0, .75, 8.8, 5.6, .18, (.7, .74, .74)); a.box('paint', -4.6, 0, .9, 2.4, 3.2, 2.3, SHELL, bev=.15).box('glass', -4.6, 0, 2, 2.46, 3.26, .8).box('panel', -4.6, 0, 3.24, 2.6, 3.6, .1); [a.box('paint', -.6, s * 1.9, .9, 4.6, .16, 1.3, YE) for s in (-1, 1)]; [a.box('paint', x, 0, .9, .16, 3.8, 1.3, YE) for x in (-2.9, 1.7)]; a.cyl('steel', -4.6, 0, 3.3, .05, 1.6, IRON, 5); export(a, ao=False)
a = Asset('o_belt'); a.box('steel', 1.9, 0, -.12, 4.2, 2.7, .24, (.22, .24, .25)); [a.box('paint', .1 + k * .6, 0, .1, .12, 2.7, .16, YE) for k in range(7)]; export(a, ao=False)
a = Asset('o_haul'); [a.box('paint' if k % 3 else 'plank', rn.uniform(-1.9, 1.9), rn.uniform(-1.4, 1.4), rn.uniform(-.2, .5), rn.uniform(.6, 1.2), rn.uniform(.4, .9), rn.uniform(.3, .7), rn.choice([(.12, .4, .62), (.8, .3, .16), (.9, .88, .8), (.25, .55, .5), (.95, .5, .1)]), rot=rn.random() * 3, bev=.06) for k in range(26)]; export(a, ao=False)
# the works, on a float
a = Asset('o_works'); a.box('steel', 0, 0, -1.4, 38, 17, 2.2, (.3, .4, .43), bev=.3).box('planks', 0, 0, .8, 37, 16, .1, (.75, .72, .66)); [a.box('paint', x, s * 8.55, -.4, 2.4, .5, 1, (.12, .12, .13)) for x in (-14, -5, 5, 14) for s in (-1, 1)]
a.box('corr', -5, 0, .9, 15, 10, 5.4, (.55, .82, .74)); vault(a, 'corr', -12.5, 2.5, -5, 5, 6.3, 2.6, (.93, .95, .93), wall='corr', wc=(.55, .82, .74)); [a.box('glass', -10 + i * 3.4, s * 5.03, 3.2, 2.4, .1, 1.5) for i in range(4) for s in (-1, 1)]; a.box('ember', 2.55, 0, 1, .1, 3.4, 3.2, (1, .8, .5)); a.box('paint', -5, -5.1, 5, 9, .12, .9, SHELL).box('paint', -5, 5.1, 5, 9, .12, .9, SHELL)
two(a, 'steel', [(6, -3.6, 5), (13, -3.6, 5), (13, 3.6, 5), (6, 3.6, 5), (8, -1.4, 2), (11, -1.4, 2), (11, 1.4, 2), (8, 1.4, 2)], [(0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)], YE); [a.rod('steel', (x, y, .9), (x, y, 5), .14, IRON, 5) for x in (6.2, 12.8) for y in (-3.4, 3.4)]; a.box('steel', 5.4, 0, 1.9, 5.2, 1.6, .3, (.22, .24, .25))
a.cyl('steel', 15.6, 5.4, .9, .3, 8, YE, 10); a.rod('steel', (15.6, 5.4, 8.6), (9.6, 1, 10), .18, YE, 6).rod('steel', (9.6, 1, 10), (9.6, 1, 6.4), .05, IRON, 4); a.cyl('concrete', -15.6, 0, .9, 3, .2, (.2, .45, .42), 24).ring('paint', -15.6, 0, 1.12, 2.3, .07, SHELL, 'Z', 24); [a.box('panel', -10 + i * 3.4, 0, 8.86, 2.8, 3, .1) for i in range(4)]
[a.rod('steel', (x, s * 8.2, .9), (x, s * 8.2, 1.9), .05, SHELL, 4) for x in range(-18, 19, 3) for s in (-1, 1)]; export(a, sub=2.4, reach=3)
a = Asset('o_works2'); a.box('steel', -31, 0, -1.4, 23, 15, 2.2, (.3, .4, .43), bev=.3).box('planks', -31, 0, .8, 22, 14, .1, (.75, .72, .66)).box('corr', -31, 0, .9, 15, 9, 5, (.5, .74, .82)); vault(a, 'corr', -38.5, -23.5, -4.5, 4.5, 5.9, 2.4, (.93, .95, .93), wall='corr', wc=(.5, .74, .82)); [a.box('glass', -36 + i * 3.4, s * 4.53, 3, 2.4, .1, 1.5) for i in range(4) for s in (-1, 1)]; [a.cyl('paint', -21.8, y, .9, 1, 3.4, SHELL, 14) for y in (-3.4, 0, 3.4)]; export(a, sub=2.4, reach=3)
a = Asset('u_reel'); a.box('paint', 0, 0, 0, .95, .75, .12, (.3, .33, .34)); [a.cyl('paint', x, y, .12, .17, .34, c, 10) for x, y, c in ((-.28, -.17, OC), (.02, -.17, YE), (.3, -.17, OC), (-.28, .19, SHELL), (.02, .19, OC), (.3, .19, (.9, .36, .16)))]; done(a, 0)
# ---- the drone, and what it carries
a = Asset('o_drone'); a.ball('paint', 0, 0, 0, 1, SHELL, (1.5, 1, .5), 2).box('paint', .2, 0, .28, 1.6, 1.1, .3, OC, bev=.1).box('glow', 1.36, 0, -.05, .16, .8, .14, (.4, 1, .85))
for x in (-2.4, 2.4):
    for y in (-2.4, 2.4): a.rod('steel', (x * .25, y * .25, .1), (x, y, .35), .11, IRON, 6).cyl('steel', x, y, .2, .2, .5, IRON, 8).ring('paint', x, y, .5, 1.7, .08, OC, 'Z', 18)
[a.rod('steel', (x, s * .5, -.3), (x * 1.6, s * 1.1, -1.1), .06, IRON, 4) for x in (-.8, .8) for s in (-1, 1)]; export(a, ao=False)
a = Asset('o_fan'); a.cyl('glass', 0, 0, 0, 1.62, .03, WHITE, 18).box('steel', 0, 0, .02, 3.1, .22, .05, (.3, .33, .35)); export(a, ao=False)
a = Asset('o_crate'); a.box('plank', 0, 0, -3.6, 2.3, 1.6, 1.5, (.86, .7, .46)).box('strap', 0, 0, -3.62, .14, 1.64, 1.54, (.9, .8, .5)); [a.rod('steel', (x, 0, -2.1), (0, 0, -.4), .04, IRON, 4) for x in (-1, 1)]; export(a, ao=False)
# ---- the reef: three old hulls, sunk with their ribs showing. Low water is about -5, high about -2
a = Asset('o_reef')
for x, y, r, L_, W_, H_ in ((-24, 8, .4, 46, 11, 8.5), (20, -10, -.5, 38, 9, 7), (12, 24, 2.3, 30, 8, 6.4)):
    c, s = math.cos(r), math.sin(r); P = lambda u, v, z: (x + u * c - v * s, y + u * s + v * c, z)
    for sg in (-1, 1):
        for k in range(8):
            u0, u1 = -.5 + k / 8, -.5 + (k + 1) / 8; w = lambda u: W_ / 2 * max(.04, 1 - abs(u * 2) ** 3); h = lambda u, k: -9 + H_ * (.55 + .45 * abs(math.sin(k * 2.7 + x)))
            if k in (3, 6) and sg > 0: continue
            two(a, 'steel', [P(u0 * L_, sg * w(u0) * .7, -11), P(u1 * L_, sg * w(u1) * .7, -11), P(u1 * L_, sg * w(u1), h(u1, k)), P(u0 * L_, sg * w(u0), h(u0, k))], [(0, 1, 2, 3)], (.4, .22, .14) if k % 2 else RUST_)
        for k in range(1, 12): u = -.5 + k / 12; w_ = W_ / 2 * max(.04, 1 - abs(u * 2) ** 3); a.rod('steel', P(u * L_, sg * w_ * .72, -11), P(u * L_, sg * w_ * 1.02, -9 + H_ * (1.12 if k % 3 else .8)), .24, (.34, .2, .14), 5)
    a.rod('steel', P(L_ * .15, 0, -10), P(L_ * .15 + 1.4, .6, 4 + H_ * .4), .3, (.45, .3, .2), 7); a.box('steel', *P(-L_ * .3, 0, 0)[:2], -10, 7, 5.4, 8.4, (.46, .27, .17), rot=r)
[a.ball('concrete', rn.uniform(-46, 46), rn.uniform(-36, 36), -8.6, rn.uniform(2, 4.4), (.62, .56, .47), (1.3, 1, .9), 1) for k in range(16)]; [a.cyl('paint', x, y, -9, .22, 13, YE, 8).box('paint', x + .9, y, 2.8, 1.8, .06, 1.1, (.9, .35, .15)) for x, y in ((-54, -6), (50, 8), (0, -40), (0, 44))]; export(a, ao=False)
a = Asset('o_grass')
for k in range(44): q = rn.random() * 6.28; r = math.sqrt(rn.random()); z = rn.uniform(1.6, 2.7); a.ball('leaf', math.cos(q) * r * 48, math.sin(q) * r * 36, z, rn.uniform(1.6, 4), rn.choice([(.34, .5, .28), (.42, .52, .24), (.26, .44, .34)]), (rn.uniform(1, 1.8), 1, .3), 1)
for k in range(150):
    q = rn.random() * 6.28; r = math.sqrt(rn.random()); x, y = math.cos(q) * r * 50, math.sin(q) * r * 38; h = rn.uniform(4.4, 7.6); g = rn.choice([(.1, .26, .07), (.2, .34, .07), (.06, .2, .09)])
    for j in range(4): t = j * 1.57 + k; two(a, 'paint', [(x + math.cos(t) * 1.1, y + math.sin(t) * 1.1, 0), (x + math.cos(t + 1.3) * 1.1, y + math.sin(t + 1.3) * 1.1, 0), (x + math.cos(t) * 2.4, y + math.sin(t) * 2.4, h * (1 - j * .1))], [(0, 1, 2)], g)
for k in range(34): q = rn.random() * 6.28; r = math.sqrt(rn.random()) * .9; a.ball('paint', math.cos(q) * r * 48, math.sin(q) * r * 36, rn.uniform(1.6, 3.8), rn.uniform(.5, 1.1), rn.choice([(.93, .45, .36), (.95, .68, .3), (.8, .4, .6), (.96, .86, .7)]), (1, 1, .7), 1)
export(a, ao=False)
a = Asset('o_dolphin'); B_ = (.09, .15, .2); a.ball('paint', 0, 0, 0, .62, B_, (2.7, .95, .95), 2).ball('paint', .1, 0, -.18, .5, (.42, .47, .48), (2.6, .9, .9), 2).ball('paint', 1.75, 0, -.08, .24, B_, (1.8, .8, .7), 1); two(a, 'paint', [(.2, 0, .5), (-.5, 0, .52), (-.55, 0, 1.15)], [(0, 1, 2)], B_); two(a, 'paint', [(-1.5, 0, 0), (-2.4, .75, .1), (-2.05, 0, .06), (-2.4, -.75, .1)], [(0, 1, 2), (0, 2, 3)], B_); [two(a, 'paint', [(.8, s * .45, -.15), (.3, s * .5, -.2), (.2, s * 1.2, -.5)], [(0, 1, 2)], B_) for s in (-1, 1)]; export(a, ao=False)
a = Asset('o_glass'); hull(a, 15, 4.8, 1.5, (.9, .93, .92), T=.7, low=OC); a.box('deck', -.6, 0, 1.5, 11.6, 4, .1).box('glass', -1, 0, 1.6, 9.6, 3.7, 2.1).box('paint', -1, 0, 3.7, 10.4, 4.3, .18, SHELL).box('panel', -1, 0, 3.9, 8.6, 3.4, .08); [a.box('paint', -5.6 + i * 2.4, s * 1.87, 1.6, .12, .1, 2.1, SHELL) for i in range(5) for s in (-1, 1)]; [a.box('sail', -4.6 + i * 1.5, s * 1.1, 1.62, .5, 1, .5, (.95, .5, .2)) for i in range(5) for s in (-1, 1)]; a.box('paint', 5, 0, 1.55, 1.5, 1.6, 1.1, OC, bev=.1).box('paint', 0, -2.42, .72, 13, .08, .22, YE).box('paint', 0, 2.42, .72, 13, .08, .22, YE); a.cyl('steel', -6.8, 0, 1.5, .05, 2.4, IRON, 5); two(a, 'sail', [(-6.8, 0, 3.9), (-6.8, 0, 3), (-8.2, 0, 3.4)], [(0, 1, 2)], (.9, .35, .15)); export(a, ao=False)
# ---- a floating town seen from far off, and the bridges that tie them together
a = Asset('o_town'); a.poly('hull', [(x, y * w, z) for z, w in ((-6, .8), (5.6, 1)) for x, y in ((-62, 10), (50, 12.5), (62, 0), (50, -12.5), (-62, -10))], [(0, 1, 6, 5), (1, 2, 7, 6), (2, 3, 8, 7), (3, 4, 9, 8), (4, 0, 5, 9), (5, 6, 7, 8, 9)], (.55, .4, .16)); a.box('concrete', -4, 0, 5.6, 108, 22, 1, (.93, .95, .95)).box('leaf', -4, 0, 6.6, 104, 20.6, .12, (.75, 1, .65)).box('glow', -4, 0, 5.8, 108.2, 22.2, .3, (.55, .95, 1))
for x, w, n in ((-42, 14, 4), (-24, 15, 7), (-4, 16, 9), (17, 15, 6), (36, 13, 3)):
    for f in range(n): r = 1 - f / n * .5; a.box('wash', x, 0, 6.6 + f * 3.1, w * r, 18 * r, .7, WHITE).box('pane', x, 0, 7.3 + f * 3.1, w * r - 1.4, 16.6 * r, 2.4, WHITE)
    a.box('leaf', x, 0, 6.6 + n * 3.1, w * .5, 8, .5, (.7, 1, .6))
[a.ball('leaf', rn.uniform(-54, 46), rn.choice([-1, 1]) * rn.uniform(8, 10), 8, 1.4, (.85, 1, .75), (1, 1, 1.1), 1) for k in range(20)]; a.ball('glass', -4, 0, 35, 4.2, WHITE, (1, 1, .8), 2); export(a, sub=6, reach=6)
a = Asset('o_link'); a.box('planks', 0, 0, 6.4, 5, 11, .3, (.8, .72, .56)); [a.rod('steel', (x, s * 5.4, 6.7), (x, s * 5.4, 7.8), .06, SHELL, 4) for x in (-2.4, 0, 2.4) for s in (-1, 1)]; [a.rod('steel', (x, -5.4, 7.8), (x, 5.4, 7.8), .06, SHELL, 4) for x in (-2.4, 2.4)]; export(a, ao=False)
