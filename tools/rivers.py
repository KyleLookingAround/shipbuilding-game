# What stands and floats on the other rivers: trees, huts, local boats, broken ice and the timber slide. Loaded by models.py
import math, random
# a palm: a bent trunk and nine long leaves, each folded down its middle
a = Asset('e_palm'); T = [(math.sin(i / 7 * 1.3) * .9, 0, i / 7 * 6.4) for i in range(8)]
for i, (p, q) in enumerate(zip(T, T[1:])): a.rod('plank', (p[0], p[1], p[2] - .3 * (i == 0)), q, .21 - i * .014, (.62, .5, .36), 6)
X, _, Z = T[-1]; a.ball('strap', X, 0, Z - .12, .26, (.3, .19, .09), n=1); [a.ball('strap', X + .24 * math.cos(k * 2.1), .24 * math.sin(k * 2.1), Z - .28, .14, (.42, .24, .1), n=1) for k in range(3)]
for k in range(9):
    t = k * 2.4; c, s = math.cos(t), math.sin(t); l = 2.7 + (k % 3) * .3; u = .75 - (k % 3) * .4; P = []
    for i in range(5): f = i / 4; r = f * l; z = Z + u * r - .36 * r * r * (.8 + (k % 3) * .16); w = .44 * math.sin(math.pi * min(1, .12 + f * .88)) + .03; P += [(X + c * r - s * w, s * r + c * w, z - w * .5), (X + c * r, s * r, z), (X + c * r + s * w, s * r - c * w, z - w * .5)]
    a.poly('leaf', P, [q for i in range(4) for q in ((i * 3, i * 3 + 1, i * 3 + 4, i * 3 + 3), (i * 3 + 1, i * 3 + 2, i * 3 + 5, i * 3 + 4))], [gr(.075, .15, .03), gr(.1, .18, .035), gr(.13, .19, .045)][k % 3])
export(a, ao=False)
# a tall dark pine, simple because there are a thousand of them
a = Asset('e_pine'); a.cyl('plank', 0, 0, -1, .3, 3, (.34, .25, .19), 5); [a.cyl('leaf', 0, 0, 1 + i * 2.6, 2.3 - i * .55, 4.3 - i * .3, [gr(.028, .062, .026), gr(.034, .075, .03), gr(.042, .088, .034)][i], 6, r2=.05) for i in range(3)]; export(a, ao=False)
# the fjord: a red cabin with grass on its roof, and a landing stage
def pitched(a, m, w, d, z, h, c, over=.35):
    a.poly(m, [(-w / 2 - over, -d / 2 - over, z - .12), (w / 2 + over, -d / 2 - over, z - .12), (w / 2 + over, 0, z + h), (-w / 2 - over, 0, z + h), (w / 2 + over, d / 2 + over, z - .12), (-w / 2 - over, d / 2 + over, z - .12)], [(0, 1, 2, 3), (3, 2, 4, 5)], c)
def gabled(a, m, w, d, z, h, c):
    for s in (1, -1): a.poly(m, [(s * w / 2, -d / 2, z), (s * w / 2, d / 2, z), (s * w / 2, 0, z + h)], [(0, 1, 2)], c)
a = Asset('e_cabin'); a.box('concrete', 0, 0, -1.4, 7.4, 5.2, 1.9, (.8, .8, .8)).box('plank', 0, 0, .5, 7, 4.8, 2.7, (.52, .1, .05)); gabled(a, 'plank', 7, 4.8, 3.2, 2, (.52, .1, .05)); pitched(a, 'plank', 7, 4.8, 3.2, 2.06, (.4, .3, .2)); pitched(a, 'leaf', 6.9, 4.7, 3.42, 2.08, gr(.12, .15, .045), .3)
for x in (-2.2, 2.2): a.box('glass', x, 2.42, 1.4, 1.1, .06, 1.1); [a.box('paint', x + u, 2.45, 1.3, .13, .07, 1.3, CREAM) for u in (-.6, 0, .6)]; [a.box('paint', x, 2.45, 1.3 + v, 1.3, .07, .13, CREAM) for v in (0, 1.2)]
a.box('paint', 0, 2.43, .5, 1, .07, 2.1, (.12, .3, .3)).box('brick', 1.8, -.4, 4.2, .7, .7, 1.8, (.9, .8, .75)); export(a)
# the delta: a house on legs with a straw roof
STRAW, BAM = (.72, .55, .28), (.74, .6, .34)
a = Asset('e_stilt'); [a.cyl('plank', x, y, -6, .13, 8.2, (.5, .4, .3), 6) for x in (-3, 0, 3) for y in (-2.2, 2.2, 4)]; a.box('plank', 0, .9, 2.1, 7.2, 6.8, .18, (.62, .48, .32)).box('plank', 0, 0, 2.28, 6, 4.4, 2.3, BAM); gabled(a, 'plank', 6, 4.4, 4.58, 2.1, BAM); pitched(a, 'sail', 6, 4.4, 4.55, 2.3, STRAW, .8); pitched(a, 'sail', 6, 4.4, 4.4, 2.25, (.5, .36, .17), .74)
a.box('strap', 0, 2.22, 2.28, 1, .06, 1.9, (.16, .1, .06)); [a.box('strap', x, 2.22, 3, .9, .06, .8, (.2, .13, .08)) for x in (-1.9, 1.9)]; [a.rod('plank', (x, 4.2, -5), (x, 4.2, 3.1), .06, BAM, 5) for x in (2.1, 2.7)]; [a.rod('plank', (2.1, 4.2, -4.6 + i * .62), (2.7, 4.2, -4.6 + i * .62), .04, BAM, 4) for i in range(12)]; [a.rod('plank', (-3.4, 4.2, 2.3 + z), (1.9, 4.2, 2.3 + z), .05, BAM, 5) for z in (.5, .95)]; export(a)
# the island: a painted beach hut, white here and given its colour as it's put down, and a parasol
a = Asset('e_beach'); [a.cyl('plank', x, y, -.8, .12, 1.3, (.6, .5, .38), 6) for x in (-1.9, 1.9) for y in (-1.6, 1.6)]; a.box('plank', 0, .5, .45, 4.4, 4.6, .16, (.76, .62, .44)).box('paint', 0, -.2, .6, 3.8, 3, 2.1, WHITE); gabled(a, 'paint', 3.8, 3, 2.7, 1.3, WHITE); pitched(a, 'sail', 3.8, 3, 2.68, 1.5, (.66, .5, .26), .7); a.box('strap', 0, 1.32, .6, .95, .06, 1.7, (.1, .2, .24)); [a.box('strap', x, 1.32, 1.35, .7, .06, .7, (.1, .2, .24)) for x in (-1.25, 1.25)]; export(a)
a = Asset('e_shade'); a.cyl('plank', 0, 0, -.3, .05, 2.6, OAK, 5)
for k in range(8): t, u = k * math.pi / 4, (k + 1) * math.pi / 4; a.poly('sail', [(0, 0, 2.55), (1.5 * math.cos(t), 1.5 * math.sin(t), 2), (1.5 * math.cos(u), 1.5 * math.sin(u), 2)], [(0, 1, 2)], WHITE if k % 2 else (.9, .3, .16))
export(a, ao=False)
# the local boats, all pointing along +x and floating at 0
def skiff(a, L, B, H, c, m='plank', bow=.9, T=.4, inside=(.5, .38, .24)):
    n = 9; P, F = [], []
    for i in range(n):
        f = i / (n - 1) * 2 - 1; w = B / 2 * (1 - abs(f) ** 2.6 * .94); z = H + bow * abs(f) ** 3
        P += [(f * L / 2, -w, z), (f * L / 2, -w * .55, -T * (1 - abs(f) ** 4)), (f * L / 2, w * .55, -T * (1 - abs(f) ** 4)), (f * L / 2, w, z), (f * L / 2 * .97, w * .82, z - .06), (f * L / 2 * .97, w * .5, z - .34), (f * L / 2 * .97, -w * .5, z - .34), (f * L / 2 * .97, -w * .82, z - .06)]
    for i in range(n - 1): b = i * 8; F += [(b + k, b + k + 8, b + k + 9, b + k + 1) for k in range(3)]
    a.poly(m, P, F, c); a.poly('plank', P, [(i * 8 + k, i * 8 + k + 8, i * 8 + k + 9, i * 8 + k + 1) for i in range(n - 1) for k in (3, 4, 5, 6)], inside); return a
a = skiff(Asset('e_fish'), 11, 3.6, 1.2, (.9, .88, .8), 'paint', 1, .7); a.box('paint', -1.9, 0, .9, 2.7, 2, 2.1, WHITE, bev=.08).box('glass', -.6, 0, 2, .12, 1.7, .7).box('paint', -1.9, 0, 3, 3, 2.3, .14, (.66, .13, .07)).cyl('plank', 1.6, 0, .8, .09, 5, OAK, 6).rod('plank', (1.6, 0, 2), (4.6, 0, 4.6), .06, OAK, 5).rod('rope', (1.6, 0, 5.8), (5.2, 0, 1.9), .02).rod('rope', (1.6, 0, 5.8), (-5.2, 0, 1.9), .02).box('plank', 3, 0, 1, 1.2, 1.1, .5, (.3, .5, .6)); export(a)
a = skiff(Asset('e_samp'), 9.5, 2.3, .7, (.4, .28, .17), 'plank', .8, .35)
for i in range(7): t, u = math.pi * i / 7, math.pi * (i + 1) / 7; a.poly('sail', [(-2.4, math.cos(t) * 1.1, .6 + math.sin(t) * 1.35), (1.4, math.cos(t) * 1.1, .6 + math.sin(t) * 1.35), (1.4, math.cos(u) * 1.1, .6 + math.sin(u) * 1.35), (-2.4, math.cos(u) * 1.1, .6 + math.sin(u) * 1.35)], [(0, 1, 2, 3)], STRAW if i % 2 else (.6, .44, .22))
a.rod('plank', (-4.2, 0, 1.7), (-6.6, .8, -.6), .05, BAM, 5); [a.ball('paint', 2.6 + i * .5, (i % 2 - .5) * .7, .75, .3, [(.86, .4, .1), (.3, .5, .12), (.8, .2, .12)][i % 3], n=1) for i in range(4)]; export(a)
a = skiff(Asset('e_outr'), 8.5, 1, .75, (.72, .24, .1), 'paint', .5, .35); a.rod('plank', (-3, 2.6, .1), (3, 2.6, .1), .16, BAM, 6); [a.rod('plank', (x, -.4, .8), (x, 2.6, .2), .05, BAM, 5) for x in (-1.6, 1.6)]
a.rod('plank', (1.8, 0, .5), (-.4, 0, 6.6), .06, BAM, 5).rod('plank', (1.8, 0, .7), (-3.6, 0, 3), .05, BAM, 5).poly('sail', [(1.7, 0, .9), (-.35, 0, 6.4), (-2.6, .3, 5), (-3.4, 0, 3)], [(0, 1, 2, 3)], (.92, .62, .2)).poly('sail', [(.9, .05, 3), (.4, .05, 4.4), (-2.6, .33, 4.3), (-2.9, .2, 3.7)], [(0, 1, 2, 3)], (.8, .2, .1)); export(a, ao=False)
# broken ice: a slab with seven sides, about two metres across
a = Asset('e_floe'); r = random.Random(4); Q = [(math.cos(k * .9) * r.uniform(.8, 1.15), math.sin(k * .9) * r.uniform(.8, 1.15)) for k in range(7)]
a.poly('paint', [(x, y, .16) for x, y in Q] + [(x * 1.04, y * 1.04, -.3) for x, y in Q], [tuple(range(7))] + [(k, k + 7, (k + 1) % 7 + 7, (k + 1) % 7) for k in range(7)], (.8, .87, .92)); export(a, ao=False)
# the timber slide: ten metres of trough on legs, and a log to go down it
a = Asset('e_slide'); a.box('plank', 0, 0, 0, 10, 1, .1, (.6, .48, .34)); [a.box('plank', 0, s * .55, 0, 10, .1, .6, (.68, .55, .4)) for s in (-1, 1)]; [a.box('plank', x, 0, -.2, .2, 1.7, .2, (.5, .4, .28)) for x in (-4, 0, 4)]; export(a)
a = Asset('e_log'); a.cyl('plank', 0, 0, .34, .28, 5, (.62, .44, .27), 9, 'X'); export(a, ao=False)
