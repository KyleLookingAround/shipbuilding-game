# What the boats with jobs on the river need: a landing stage for the ones that are for hire, a boat harbour, and somebody to steer. Loaded by models.py
# x goes along the shore and y out into the river. The landing stage floats, so its water level is 0. The jetty stands on the bottom, with its deck level with the quay
TAR, NET = (.2, .18, .17), (.25, .42, .42)
a = Asset('j_float'); a.box('plank', 0, 0, .3, 15, 3.2, .24, PINE); [a.box('steel', x, 0, -.35, 3.2, 2.8, .66, (.3, .36, .4), bev=.12) for x in (-5.6, -1.9, 1.9, 5.6)]
for x in (-7.2, 7.2): a.cyl('plank', x, -1.9, -7, .2, 11.4, TAR, 9)                                # the posts it slides up and down on
[a.cyl('plank', x, 1.3, .5, .12, .55, OAK, 8) for x in (-6, -2.4, 1.2, 4.8)]                         # something to tie up to
a.box('plank', -5.6, -1.1, .92, 1.7, .5, .07, OAK); [a.box('plank', -5.6 + x, -1.1, .54, .1, .44, .4, OAK) for x in (-.7, .7)]
[a.rod('plank', (-1.4 + i * .32, -1.25, .55), (-1.3 + i * .32, -1.38, 2.7), .05, PINE, 5) for i in range(5)]; a.rod('plank', (-1.8, -1.36, 1.7), (.4, -1.36, 1.7), .05, OAK, 5)   # oars in a rack
a.box('plank', 1.9, -1.3, .54, .1, .1, 1.9, OAK).box('plank', 3.9, -1.3, .54, .1, .1, 1.9, OAK).box('paint', 2.9, -1.26, 1.5, 2.3, .09, .9, (.1, .3, .42)).box('paint', 2.9, -1.2, 1.62, 2.06, .06, .16, CREAM).box('paint', 2.9, -1.2, 1.92, 2.06, .06, .3, CREAM)
a.ring('paint', -3.4, -1.32, 1.25, .34, .09, (.9, .3, .16), 'Y', 14); a.box('plank', -3.4, -1.4, .5, .1, .08, 1.2, OAK); export(a, ao=False)
a = Asset('j_ramp'); a.box('plank', 3.7, 0, -.08, 7.4, 1.5, .14, OAK); [a.box('plank', .4 + i * .52, 0, .06, .08, 1.4, .05, PINE) for i in range(14)]
for y in (-.72, .72): a.rod('paint', (0, y, 1), (7.4, y, 1), .05, CREAM, 5); [a.rod('paint', (x, y, 0), (x, y, 1), .04, CREAM, 4) for x in (0, 1.85, 3.7, 5.55, 7.4)]
export(a, ao=False)
# ---- the boat harbour: a long jetty on piles, with nets, boxes and pots along it, and the sailing club's hut at the root
a = Asset('j_jetty'); a.box('planks', .7, 0, -.3, 47.6, 4, .3, (.84, .74, .6)); [a.box('plank', .7, y, -.75, 47.6, .3, .45, OAK) for y in (-1.6, 1.6)]
for i in range(9):
    x = -22.4 + i * 5.7; [a.cyl('plank', x, y, -9.5, .27, 10.2 if i % 2 else 9.4, TAR, 9) for y in (-2.1, 2.1)]; a.rod('plank', (x, -2, -5), (x, 2, -1), .12, OAK, 5).rod('plank', (x, 2, -5), (x, -2, -1), .12, OAK, 5)
for x, y in ((-19.5, 2), (-8, 2), (3, 2), (-19.5, -2), (-3, -2)): a.cyl('steel', x, y * .82, 0, .16, .5, IRON, 9).cyl('steel', x, y * .82, .42, .26, .1, IRON, 9)
for x, y in ((-14, 2.2), (4.5, 2.2), (-14, -2.2)): [a.rod('steel', (x + d, y, -7), (x + d, y, .9), .05, (.62, .3, .2), 5) for d in (-.28, .28)]; [a.rod('steel', (x - .28, y, -6.6 + j * .55), (x + .28, y, -6.6 + j * .55), .035, (.62, .3, .2), 4) for j in range(13)]
[a.box('plank', x, 1.1, z, 1, .7, .3, c) for x, z, c in ((-16.6, 0, PINE), (-16.6, .31, (.5, .36, .24)), (-15.5, 0, (.3, .45, .44)), (-6, 0, PINE), (-6, .31, PINE), (-6, .62, (.3, .45, .44)))]
[a.cyl('plank', x, y, .32, .32, .8, (.5, .38, .26), 10, 'X') for x, y in ((1.2, -1.1), (2.1, -1.2), (1.6, -.4))]; a.ball('paint', 1.6, -.9, .85, .24, (.9, .42, .16), n=1)
a.rod('plank', (-11.5, -1.5, 0), (-11.5, -1.5, 1.9), .06, OAK, 5).rod('plank', (-8.2, -1.5, 0), (-8.2, -1.5, 1.9), .06, OAK, 5).rod('plank', (-11.7, -1.5, 1.85), (-8, -1.5, 1.85), .05, OAK, 5)   # nets hung up to dry
two(a, 'cloth', [(-11.4, -1.5, 1.82), (-8.3, -1.5, 1.82), (-8.5, -1.3, .5), (-9.8, -1.62, .25), (-11.2, -1.3, .45)], [(0, 1, 2, 3, 4)], NET); [a.ball('paint', -11 + i * .62, -1.42, .5 + (i % 2) * .1, .1, (.9, .42, .16), n=1) for i in range(5)]
for x in (-21.6, -1, 19): a.rod('steel', (x, 1.75, 0), (x, 1.75, 3.9), .07, (.16, .26, .3), 6).rod('steel', (x, 1.75, 3.85), (x, 1, 4.05), .045, (.16, .26, .3), 5).ball('lamp', x, .95, 3.88, .17, n=1)
a.box('paint', 30.5, 8.6, 0, 5, 3.4, 2.4, (.24, .44, .42)); gable(a, 'corr', 27.9, 33.1, 6.8, 10.4, 2.4, 1.2, (.62, .27, .18), 'paint', (.24, .44, .42)); a.box('paint', 27.96, 8.6, 0, .08, 1.1, 2, CREAM).box('paint', 27.96, 10, 1, .06, .8, .8, (.16, .26, .3))
a.rod('paint', (27.2, 12, 0), (27.2, 12, 7.5), .07, CREAM, 6); two(a, 'sail', [(27.2, 12, 7.4), (27.2, 12, 6.3), (25.4, 12.1, 6.85)], [(0, 1, 2)], (.86, .3, .16)); export(a)
# somebody at the tiller
a = Asset('j_sit'); driver(a, 0, .12, (.86, .4, .18)); a.rod('plank', (-.9, 0, .5), (-.1, .16, .55), .04, OAK, 5); export(a, ao=False)
# ---- the gas berth: the jetty carried further out to a platform with two arms for a gas ship, posts to lie against, and a pipe ashore to the two holders on the headland. 0, 0 is the jetty's own
PIPE, HOLD = (.84, .7, .34), (.42, .52, .5)
a = Asset('j_gas'); a.box('planks', -26.9, 0, -.3, 7.8, 4, .3, (.84, .74, .6)); a.box('steel', -33.2, 0, -.5, 5.6, 17, .5, (.46, .5, .5), bev=.08)
for x, y in ((-28.5, -1.7), (-28.5, 1.7), (-31.2, -7.6), (-31.2, 0), (-31.2, 7.6), (-35.2, -7.6), (-35.2, 0), (-35.2, 7.6)): a.cyl('steel', x, y, -11, .32, 10.6, (.3, .36, .4), 10)
for y in (-46, -27, 27, 46):
    a.cyl('steel', -34.4, y, -11, 1.1, 11.4, (.36, .42, .44), 14).cyl('steel', -34.4, y, .4, 1.3, .35, (.86, .72, .2), 14).cyl('steel', -34.4, y, .75, .22, .6, IRON, 9).cyl('steel', -34.4, y, 1.3, .38, .14, IRON, 9)
    a.box('paint', -35.7, y, -3.2, .5, 1.6, 3.4, (.2, .2, .22))
for s_ in (-1, 1):
    for q, r in ((8.5, 26), (28, 45)): a.box('steel', -34, s_ * (q + r) / 2, -.12, 1.1, r - q, .14, (.5, .54, .54)); [a.rod('steel', (-34 + d, s_ * q, .95), (-34 + d, s_ * r, .95), .04, (.86, .72, .2), 5) for d in (-.5, .5)]; [a.rod('steel', (-34 + d, s_ * (q + (r - q) * i / 5), 0), (-34 + d, s_ * (q + (r - q) * i / 5), .95), .035, (.86, .72, .2), 4) for i in range(6) for d in (-.5, .5)]
for y in (-4, 4): a.cyl('steel', -34.2, y, 0, .5, 1, (.4, .46, .46), 12); a.rod('steel', (-34.2, y, .5), (-32, y, .5), .22, PIPE, 9)
a.rod('steel', (-32, -4, .5), (-32, 4, .5), .22, PIPE, 9).rod('steel', (-32, 2.62, .5), (-30, 2.62, -.42), .22, PIPE, 9).rod('steel', (-30, 2.62, -.42), (22.2, 2.62, -.42), .22, PIPE, 9).rod('steel', (22.2, 2.62, -.42), (23.6, 2.62, .5), .22, PIPE, 9).rod('steel', (23.6, 2.62, .5), (35, 2.62, .5), .22, PIPE, 9)
a.rod('steel', (35, 2.62, .5), (37.2, .6, .5), .22, PIPE, 9).rod('steel', (35, 2.62, .5), (36.4, 15, .5), .22, PIPE, 9)
for x, y in ((25, 2.62), (30, 2.62), (35, 2.62), (35.7, 9)): a.box('steel', x, y, 0, .5, .5, .34, (.5, .52, .52)); a.ring('paint', x, y, .5, .26, .06, (.8, .3, .2), 'X' if y < 3 else 'Y', 10)
a.ball('lamp', -31, -7.4, 4.1, .2, n=1).rod('steel', (-31, -7.4, 0), (-31, -7.4, 4), .08, (.16, .26, .3), 6); a.box('paint', -31.6, 6.4, 0, 1.7, 2.2, 2.3, (.8, .3, .2)).box('paint', -31.6, 6.4, 2.3, 2.1, 2.6, .14, CREAM); export(a)
# the arm that reaches over to her. It points at the ship along -x when she's being emptied, and is swung round along the platform when she isn't
a = Asset('j_arm'); a.cyl('steel', 0, 0, 1, .3, 5.2, (.9, .88, .8), 12).ball('steel', 0, 0, 6.3, .44, (.8, .3, .2)); a.rod('steel', (1.8, 0, 6.6), (-6.6, 0, 8.4), .2, (.9, .88, .8), 9).box('steel', 2, 0, 6.1, .9, .8, .9, (.36, .42, .44)); a.rod('steel', (-6.6, 0, 8.4), (-7, 0, 4.4), .17, (.9, .88, .8), 9).ball('steel', -6.6, 0, 8.4, .3, (.8, .3, .2)).cyl('steel', -7, 0, 4, .3, .5, (.8, .3, .2), 10); a.rod('steel', (0, 0, 8.6), (-5, 0, 8.05), .05, IRON, 5).rod('steel', (0, 0, 6.3), (0, 0, 8.6), .1, IRON, 6); export(a, ao=False)
# a gasholder in two parts: the tank with its frame, and the bell that floats up inside it as it fills
a = Asset('j_holder'); a.cyl('steel', 0, 0, 0, 8.4, 4, (.34, .43, .42), 32); a.ring('steel', 0, 0, 4, 8.4, .16, (.86, .8, .62), 'Z', 32)
for i in range(10): t = i * math.pi / 5; c, d = math.cos(t), math.sin(t); a.rod('steel', (c * 8.7, d * 8.7, 0), (c * 8.7, d * 8.7, 14.4), .19, HOLD, 7)
for z in (8, 11.2, 14.2): a.ring('steel', 0, 0, z, 8.7, .12, HOLD, 'Z', 30)
[a.rod('steel', (math.cos(t) * 8.7, math.sin(t) * 8.7, z), (math.cos(t + math.pi / 5) * 8.7, math.sin(t + math.pi / 5) * 8.7, z + 3.1), .05, HOLD, 4) for i in range(10) for t in (i * math.pi / 5,) for z in (8, 11.1)]; export(a)
a = Asset('j_bell'); a.cyl('steel', 0, 0, 0, 7.6, 9.2, (.62, .36, .26), 32).cyl('steel', 0, 0, 9.2, 7.6, 1, (.56, .33, .25), 32, r2=1.2)
for z in (2.6, 5.4, 8.2): a.ring('steel', 0, 0, z, 7.62, .07, (.5, .3, .24), 'Z', 32)
[a.box('steel', math.cos(i * math.pi / 5) * 7.9, math.sin(i * math.pi / 5) * 7.9, 8.6, .7, .5, .6, IRON, rot=i * math.pi / 5) for i in range(10)]; export(a)
# what the wind farm ship stands on when she's jacked up: her four legs, as they are under her
a = Asset('j_legs')
for x in (-34, 16):
    for y in (-7.4, 7.4): lattice(a, (x, y, -22), (x, y, 1), 2.6, (.95, .78, .2), 10); a.cyl('steel', x, y, -22, 2.2, .8, (.7, .6, .2), 14)
export(a)
