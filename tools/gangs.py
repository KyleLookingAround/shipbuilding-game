# People working together: what a rivet squad needs, a broom, a handcart, and the hut beside the ship. Loaded by models.py
TAR, PLANK = (.2, .19, .18), (.6, .5, .36)
# a forge you can carry up the staging: three legs, a pan of coals, and a fan with a crank to blow them hot
a = Asset('g_forge'); [a.rod('steel', (math.cos(t) * .2, math.sin(t) * .2, .56), (math.cos(t) * .32, math.sin(t) * .32, 0), .02, IRON, 5) for t in (.5, 2.6, 4.7)]
a.cyl('steel', 0, 0, .54, .24, .12, IRON, 12, r2=.32).ball('coal', 0, 0, .67, .26, WHITE, (1, 1, .28), 2); [a.ball('ember', math.cos(i * 2.4) * .06 * i ** .6, math.sin(i * 2.4) * .06 * i ** .6, .72, .055, WHITE, n=1) for i in range(9)]
a.cyl('steel', .34, 0, .42, .15, .09, IRON, 12, 'Y').rod('steel', (.34, 0, .42), (.12, 0, .56), .035, IRON, 6).rod('steel', (.34, -.07, .42), (.46, -.07, .42), .015, IRON, 5); export(a, ao=False)
# one hot rivet, and the bucket it's caught in
a = Asset('g_hot'); a.cyl('ember', 0, 0, -.09, .035, .16, WHITE, 6).ball('ember', 0, 0, .07, .062, WHITE, (1, 1, .7), 1); export(a, ao=False)
a = Asset('g_pail'); a.cyl('steel', 0, 0, 0, .1, .22, IRON, 10, r2=.14).cyl('dark', 0, 0, .215, .125, .01, WHITE, 10); export(a, ao=False)
# in their hands: tongs, and the heavy bar that's held against the back of a rivet while it's hammered
part('t_tongs', lambda a: a.rod('steel', (-.02, -.12, 0), (.02, .42, 0), .014, IRON, 5).rod('steel', (.02, -.12, 0), (-.02, .42, 0), .014, IRON, 5).rod('steel', (.02, .42, 0), (0, .52, 0), .014, IRON, 5))
part('t_dolly', lambda a: a.cyl('steel', 0, .16, -.03, .05, .5, (.52, .54, .56), 8, 'Y').cyl('steel', 0, .44, -.03, .075, .1, (.66, .68, .7), 10, 'Y'))
part('t_grind', lambda a: a.cyl('paint', 0, .08, -.02, .05, .34, (.16, .42, .48), 8, 'Y').cyl('steel', 0, .3, -.05, .1, .03, (.7, .7, .68), 14))
# a yard broom, held out in front of whoever's sweeping. Its middle is between their feet
a = Asset('g_broom'); a.rod('plank', (.12, .22, 1.18), (0, .92, .1), .018, PINE, 6).box('plank', 0, .95, .07, .56, .11, .06, OAK).box('plank', 0, .95, 0, .54, .1, .08, (.36, .24, .14)); export(a, ao=False)
# a handcart with two wheels. Whoever pushes it stands behind
a = Asset('y_barrow'); wheel(a, -.56, .1, .42); wheel(a, .56, .1, .42); a.rod('steel', (-.56, .1, .42), (.56, .1, .42), .03, IRON, 5).box('planks', 0, .15, .5, .92, 1.35, .07, PLANK)
[a.box('planks', s * .45, .15, .57, .05, 1.35, .22, PLANK) for s in (-1, 1)]; a.box('planks', 0, .82, .57, .92, .05, .3, PLANK); [a.rod('plank', (s * .36, -.5, .54), (s * .3, -1.25, .86), .03, OAK, 6) for s in (-1, 1)]; a.rod('plank', (-.3, -1.25, .86), (.3, -1.25, .86), .025, OAK, 6).rod('steel', (.3, -.42, .5), (.3, -.5, 0), .025, IRON, 5); export(a, ao=False)
# the hut: tarred boards and a tin roof, a stovepipe, a hatch with a counter, benches round a drum of hot coals, and a kettle on it
a = Asset('pl_hut'); a.box('planks', 0, .9, 0, 5, 2.4, 2.3, (.5, .4, .28)).box('dark', -1.4, -.31, .06, .92, .04, 1.95).box('plank', -1.4, -.33, .06, .8, .05, 1.88, (.2, .4, .4)).box('dark', .95, -.31, 1.05, 1.7, .04, .85).box('plank', .95, -.44, .98, 1.9, .34, .06, PINE).box('plank', .95, -.6, 1.95, 1.8, .7, .05, (.2, .4, .4), tilt=('X', .5))
[a.box('plank', x, -.33, 0, .1, .07, 2.3, OAK) for x in (-2.45, -.8, 2.45)]; a.box('steel', 0, .9, 2.34, 5.5, 3.1, .07, (.46, .5, .5), tilt=('X', -.1)); [a.box('steel', -2.5 + i * .5, .9, 2.39, .06, 3.08, .04, (.58, .62, .62), tilt=('X', -.1)) for i in range(11)]
a.cyl('steel', 1.9, 1.5, 2.2, .09, 1.2, IRON, 8).cyl('steel', 1.9, 1.5, 3.4, .16, .08, IRON, 8); a.box('lamp', -.55, -.42, 1.75, .16, .16, .24, (1, .9, .68)).box('steel', -.55, -.42, 1.99, .22, .22, .04, IRON)
for x, y in ((0, -4.1), (0, -1.5)): a.box('plank', x, y, .42, 3, .34, .06, PINE); [a.box('plank', x + s * 1.2, y, 0, .1, .3, .42, OAK) for s in (-1, 1)]
for x in (-2.3, 2.3): a.box('plank', x, -2.8, .42, .34, 1.7, .06, PINE); [a.box('plank', x, -2.8 + s * .6, 0, .3, .1, .42, OAK) for s in (-1, 1)]
a.cyl('steel', 0, -2.8, .1, .33, .72, (.5, .3, .2), 14).ring('steel', 0, -2.8, .34, .335, .02, (.4, .25, .18), 'Z', 14).ring('steel', 0, -2.8, .6, .335, .02, (.4, .25, .18), 'Z', 14).ball('coal', 0, -2.8, .8, .29, WHITE, (1, 1, .3), 2)
[a.ball('ember', math.cos(i * 2.4) * .07 * i ** .6, -2.8 + math.sin(i * 2.4) * .07 * i ** .6, .87, .06, WHITE, n=1) for i in range(11)]; [a.box('ember', math.cos(t) * .325, -2.8 + math.sin(t) * .325, .3, .07, .07, .1, WHITE, rot=t) for t in (.4, 1.5, 2.6, 3.7, 4.8, 5.9)]
a.box('steel', 0, -2.8, .93, .8, .06, .03, IRON).box('steel', 0, -2.8, .93, .06, .8, .03, IRON).cyl('steel', .04, -2.8, .96, .15, .19, (.3, .42, .5), 12, r2=.11).rod('steel', (.16, -2.8, 1.02), (.3, -2.8, 1.14), .025, (.3, .42, .5), 6).ring('steel', .04, -2.8, 1.17, .1, .012, IRON, 'Y', 10); export(a)
