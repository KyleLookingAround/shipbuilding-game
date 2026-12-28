"""Takes the pictures used in the panels: every ship from the side, every building and every trade, with the game's own models and light.
Writes assets/ui/ships.webp, assets/ui/places.webp and src/pictures.js. Run it after changing models or textures.
python3 tools/pictures.py   (needs playwright, like test/shot.py; set CHROME to use an installed browser)"""
import base64, http.server, io, json, os, sys, threading
import re, sys
from PIL import Image
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.makedirs(ROOT + '/assets/ui', exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Quiet); threading.Thread(target=srv.serve_forever, daemon=True).start()
def man(c, *x): return [['p_torso', 0, .86, 0, 0, c], ['p_head', 0, 1.48, 0, 0, c], ['p_hat', 0, 1.48, 0, 0, c], ['p_arm', -.25, 1.38, 0, 0, c], ['p_arm', .25, 1.38, 0, 0, c], *x]
SET = {k: [['room_' + k], ['wall_' + k], ['roof_' + k]] for k in 'build paint draw cut canteen fit power wire school check office trial'.split()}
SET.update({k: [['pl_' + k]] for k in 'fish pub rope steel forest mine foundry chips drones twin bots fusion landing board stores quay frames poster front hut slip2 ferry pilot lifeboat station sidings quarry'.split()})
SET.update(loft=[['pl_loft'], ['i_mould', -3, 1.6, -2.7], ['i_mould', -1, 1.6, -2.7], ['i_mould', 1, 1.6, -2.7]], farm=[['pl_farm'], ['f_team', -2, 0, 11]], tank=[['pl_tank']], wharf=[['pl_wharf'], ['w_jib', 0, 1.35, 0]], dredge=[['w_dredge'], ['w_dig', 5.4, 5.2, 5.5]], prop=[['pl_prop'], ['bogie', 5.4, .1, .5], ['screw', 5.4, 2.6, .5, -1.5708]], bed=[['pl_bed'], ['wheel', 2.7, 1.5, 0]], hall=[['pl_hall'], *[['arm', x, .8, 5] for x in (-10, -3, 4, 11)]], breaker=[['pl_breaker'], ['hulk']], kelp=[['pl_kelp']], wind=[['pl_wind', 0, 8], ['blades', 0, 64.4, 3.9]], radar=[['pl_radar'], ['dish', 0, 29]], space=[['pl_space'], ['rocket', 0, 4]], boxes=[['sts'], ['boxes', 6, 0, 26], ['boxes', -34, 0, 26]], museum=['ship', 3, 5], dock=['ship', 4, 4],
    crane1=[['crane1'], ['boom', 0, 1.9, -1.1, 0, None, -.55]], crane2=[['crane2']], crane3=[['crane']], crane4=[['crane4']], **{'road%d' % i: [['street', 0, 0, 0, i]] for i in range(1, 7)}, cart=[['v0']], truck=[['v1']], pod=[['v2']], rail=[['loco', 0, .32], ['wagon', -8.6, .32], ['steelload', -8.6, 1.4]], moor=[['bollard', 0, 0, 0], ['p_ropes', 1.4, 0, .6]])
for k, c in dict(you='#2aa3ad', men='#e06a2c', h_draw='#7a66a0', h_cut='#8a6a48', h_build='#c08a2e', h_fit='#46699a', h_wire='#6a9a44', h_paint='#e8ece9', h_check='#40525a', h_trial='#23467a').items(): SET[k] = man(c)
SET.update(gauge1=man('#3f7257', ['i_staff', .42, 1.05, .12]), gauge2=[['legs']], gauge3=[['legs2']], gauge4=[['drone']])
SET.update(tide=[['o_tower'], ['o_arm', 0, 11.5, 0], ['o_rotor', 2.9, 11.5, 11], ['o_rotor', 2.9, 11.5, -11]], litter=[['o_works'], ['o_sweep', 6, 0, 15]], reef=[['o_glass', 0, 0, 0], ['o_dolphin', 5, 1.6, 6], ['o_dolphin', -1, .9, 7.4]])
def bikes(*x): return [['y_bike', x0, .02, z, a, c] for x0, z, a, c in x]
SET.update(lane=[['street', 0, 0, 0, 3, [3, 5]], *bikes((-.7, .7, .1, '#c8412f'), (.7, -.8, 3.2, '#2f7f86'))], path=[['street', 0, 0, 0, 3, [2.4, 7]], ['bush', -2.6, 0, -2], ['bench', 2, 0, .6, 1.5]], trike=[['y_trike', 0, 0, 0, 0, '#e0a92c'], ['y_load']], trolley=[['y_tug', 0, 0, -3], ['y_trol'], ['y_crate'], ['y_trol', 0, 0, 2.6], ['y_crate', 0, 0, 2.6]], hoist=[*[['y_mast', 1, y, 0] for y in (0, 4)], ['y_cage', 0, 3, 0]], cable=[['y_cab', 0, 4.4, 0, 0, '#c8412f'], ['y_stn', 0, 0, 0]], pods=[['y_pod', 0, 0, 0], ['y_pod', 2.6, 0, 2.6]],
    road3=[['street', 0, 0, 0, 3, [5, 6]], *bikes((-1.3, .6, .15, '#c8412f'), (.2, -1.4, .1, '#e0a92c'), (1.5, 1.2, 3.2, '#2f7f86'))], road4=[['street', 0, 0, 0, 4], ['y_tram', 0, .05, 0]], road5=[['street', 0, 0, 0, 5], ['y_tram2', 1.8, .05, 0], *bikes((-2.2, 1.4, 0, '#c8412f'))])
SET.update(look0=[['k_wall0'], ['k_roof0']], look1=[['wall_cut'], ['roof_cut']], look2=[['k_wall2'], ['k_roof2a'], ['k_shut']], look3=[['k_wall3'], ['k_roof3c'], ['k_shut']], look4=[['k_wall4'], ['k_roof4b'], ['k_shut']], add_front=[['k_front']], add_bay=[['room_wire'], ['k_wall2'], ['k_bay2']], add_doors=[['room_fit'], ['k_wall2'], ['k_doors'], ['k_shut'], ['etruck', -13.5, .1, 0]], add_gallery=[['room_cut'], ['k_wall2'], ['k_shut'], ['k_gal']])
SET.update(relics=[['q_a'], ['q_ar']], wing_hall=[['q_b'], ['q_br']], wing_craft=[['q_c'], ['q_cr']], wing_seas=[['q_d'], ['q_dr']], wing_hard=[['q_e'], *[['q_block', x, 0, -22] for x in (-9, -5, -1, 3, 7)], ['q_stair', -14, 0, -13]])
CW, CH, COLS = 240, 168, 8
# the four rivers, for the page of your yards: a yard of 1968 on each, from where it shows best
YARD = """k=>{const {G}=SLIPWAY,S=G.fresh();for(const t of G.ORDER)S.st[t]={own:true,w:3,t:2};for(const p of ['canteen','school','quay','stores','landing','ferry','pub','station'])if(p in G.PLACES)S.pl[p]=1;S.age=1;S.road=3;S.crane=3;S.rail=1;S.built=G.SHIPS.map((_,i)=>i<8?2:0);S.n=20;S.cash=1e5;S.sys.day.n=3;S.sys.day.h=.2;S.sys.rivers.at=k;S.at=Date.now();return JSON.stringify(S)}"""
SEE = dict(home=((0, 30, -300), (70, 62, 150)), fjord=((0, 60, -300), (70, 62, 150)), delta=((-120, 0, 720), (-290, 80, 480)), isle=((-40, 50, -300), (70, 62, 150)))
# a frame is only drawn when it's asked for, so no time goes on pictures nobody looks at. quiet() lets the game go on without drawing
STILL = "{let w=[],t0=performance.now();window.requestAnimationFrame=f=>(w.push(f),0);window.tick=n=>{for(let i=0;i<n;i++){t0+=100;const q=w;w=[];for(const f of q)f(t0)}};window.quiet=n=>{const R=SLIPWAY.W3.R,d=R.render;R.render=()=>{};try{window.tick(n)}finally{R.render=d}}}"
def rivers(b):
    out = Image.new('RGB', (560, 280 * 4)); url = f'http://127.0.0.1:{srv.server_port}/'; g = b.new_page(); g.add_init_script(STILL); g.goto(url); g.wait_for_function('window.SLIPWAY', timeout=180000, polling=200); made = {k: g.evaluate(YARD, k) for k in SEE}; g.close()
    for i, k in enumerate(SEE):
        g = b.new_context(viewport={'width': 1120, 'height': 560}).new_page(); g.add_init_script(STILL); g.add_init_script("localStorage.setItem('slipway-6', %s)" % json.dumps(made[k])); g.goto(url); g.wait_for_function('window.SLIPWAY&&SLIPWAY.W3.ready(14)', timeout=180000, polling=200)
        g.add_style_tag(content='body>*:not(#host),#tags{display:none!important}'); g.evaluate("([t,c])=>{const {G,W3}=SLIPWAY;for(let i=0;i<300;i++)G.step(.1);W3.ctl.maxPolarAngle=3;document.getElementById('go')?.click();window.quiet(4);W3.to(W3.V(...t),W3.V(...c),.03);window.quiet(40);window.tick(3)}", [list(v) for v in SEE[k]]); out.paste(Image.open(io.BytesIO(g.screenshot())).convert('RGB').resize((560, 280), Image.LANCZOS), (0, 280 * i)); g.close()
    out.save(ROOT + '/assets/ui/rivers.webp', quality=80, method=6); print('rivers', out.size)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    if 'places' not in sys.argv: rivers(b)
    if 'rivers' in sys.argv: b.close(); sys.exit()
    g = b.new_page(viewport={'width': 400, 'height': 300}); g.add_init_script(STILL)
    g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_function('window.SLIPWAY&&SLIPWAY.W3.ready(14)', timeout=180000, polling=200); shot = lambda *a: g.evaluate('a=>SLIPWAY.W3.snap(...a)', list(a)); img = lambda u: Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGBA')
    # one sheet of ships as each is usually painted, then one for each hull colour, so a picture can match the real ship. The game fetches those as it needs them
    if 'places' in sys.argv:   # the ships haven't changed, so keep their sheets: python3 tools/pictures.py places
        t = open(ROOT + '/src/pictures.js').read(); ships = json.loads(re.search(r'SHIP_PICS = (\[.*?\]\]),', t).group(1)); q = json.loads(re.search(r'SHEET = (\{.*?\})', t).group(1)); W, y = q['w'], q['h']
    else:
        n = g.evaluate('SLIPWAY.G.SHIPS.length'); ships, y, W = [], 0, 460
        for i in range(n): _, sx, sy = shot(['ship', i, i], 64, 64, 1); w = min(W, round(190 * sx / sy)); h = round(w * sy / sx); ships.append([0, y, w, h]); y += h + 4
        for c in range(-1, 9):
            A = Image.new('RGBA', (W, y)); [A.paste(img(shot(['ship', i, i % 9 if c < 0 else c], w * 2, h * 2, 1)[0]).resize((w, h), Image.LANCZOS), (0, t)) for i, (_, t, w, h) in enumerate(ships)]; A.save(ROOT + '/assets/ui/ships%s.webp' % ('' if c < 0 else c), quality=80, method=6)
        print('ships', A.size)
    keys = list(SET); B = Image.new('RGBA', (CW * COLS, CH * -(-len(keys) // COLS)))
    for i, k in enumerate(keys): B.paste(img(shot(SET[k], CW * 2, CH * 2)[0]).resize((CW, CH), Image.LANCZOS), (i % COLS * CW, i // COLS * CH))
    B.save(ROOT + '/assets/ui/places.webp', quality=82, method=6); print('places', B.size, len(keys)); b.close()
open(ROOT + '/src/pictures.js', 'w').write('/* made by tools/pictures.py: where each picture sits on its sheet */\nexport const SHEET = %s, SHIP_PICS = %s,\n  PLACES_AT = %s;\n' % (json.dumps(dict(w=W, h=y, cols=COLS, rows=B.size[1] // CH)), json.dumps(ships), json.dumps({k: i for i, k in enumerate(keys)})))
