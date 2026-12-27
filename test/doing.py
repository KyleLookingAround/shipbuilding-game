"""Draws where people walk and where they stand about, from what `OUT=folder node test/doing.mjs save.json` wrote.
   python3 test/doing.py folder out.png file.json [more.json]"""
import json, sys, os
from PIL import Image, ImageDraw, ImageFont
t = open(os.path.join(os.path.dirname(__file__), '../src/layout.js')).read(); L = json.loads(t[t.index('/*json*/') + 8:t.index('/*end*/')])
folder, out, *files = sys.argv[1:]; K = 3; X0, X1, Z0, Z1 = -160, 160, -80, 170; W, H = (X1 - X0) * K, (Z1 - Z0) * K; P = lambda x, z: ((x - X0) * K, (z - Z0) * K)
sheet = Image.new('RGB', (W * len(files), H + 40), '#efe9da'); font = ImageFont.load_default(20); small = ImageFont.load_default(13)
for i, f in enumerate(files):
    d = json.load(open(os.path.join(folder, f))); im = Image.new('RGB', (W, H), '#8fbcbf'); g = ImageDraw.Draw(im); g.polygon([P(*p) for p in L['land']], fill='#e3dac3'); g.polygon([P(*p) for p in L['creek']], fill='#8fbcbf'); g.polygon([P(*p) for p in L['green']], fill='#c3cf9f')
    for r in L['roads']: g.line([P(*p) for p in r['p']], fill='#d2c6a8', width=int(r['w'] * K))
    for name, (x, z, a) in L['rooms'].items(): g.rectangle([*P(x - 11, z - 6), *P(x + 11, z + 6)], fill='#b9ad95')
    lay = Image.new('RGBA', (W, H), (0, 0, 0, 0)); q = ImageDraw.Draw(lay); C = d['CELL']
    for kind, col in (('heat', (190, 50, 30)), ('stand', (20, 50, 110))):
        top = sorted(d[kind].values())[int(len(d[kind]) * .985)] if d[kind] else 1
        for c, v in d[kind].items():
            x, z = (int(n) * C for n in c.split(',')); a = min(1, v / top) ** .6; r = C / 2 if kind == 'heat' else .8 + 2.6 * a; X, Z = P(x, z)
            if kind == 'heat': q.rectangle([X - r * K, Z - r * K, X + r * K, Z + r * K], fill=(*col, int(230 * a)))
            else: q.ellipse([X - r * K, Z - r * K, X + r * K, Z + r * K], fill=(*col, int(190 * a)))
    im.paste(lay, (0, 0), lay); g = ImageDraw.Draw(im)
    for name, (x, z, a) in L['rooms'].items(): g.text(P(x, z), name, fill='#12303e', font=small, anchor='mm')
    for name in d['pl']:
        s = L['sites'].get(name)
        if s and X0 < s[0] < X1 and Z0 < s[1] < Z1: g.text(P(s[0], s[1]), name, fill='#7a4a10', font=small, anchor='mm')
    sheet.paste(im, (W * i, 40)); ImageDraw.Draw(sheet).text((W * i + 12, 8), f"{f.replace('.json', '')}   red: walking, blue: standing about", fill='#12303e', font=font)
sheet.save(out)
