"""Looks at the game in a real browser and saves pictures to shots/. python3 test/shot.py [new|late] [width] [height]
Needs: pip install playwright && playwright install chromium. Set CHROME to use an installed Chrome.
If three.js cannot be fetched from the CDN, run `npm i three@0.170.0` here and the local copy is used."""
import http.server, os, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); mode = (sys.argv + ['new'])[1]; w, h = int((sys.argv + [0] * 3)[2] or 390), int((sys.argv + [0] * 4)[3] or 844)
LATE = """()=>{const {G}=SLIPWAY,S=G.fresh();for(const k of G.ORDER)S.st[k]={own:true,w:5,t:3};for(const k in G.PLACES)S.pl[k]=1;S.road=3;S.crane=4;S.rail=2;S.men=3;S.ashore=[...G.ASHORE];S.built=G.SHIPS.map(()=>2);S.n=26;S.mk=1;S.cash=4e5;S.ins=40;S.book=1;S.want=G.SHIPS.length-1;for(const l in G.LINKS)S.exp[l]=9;G.load(S);for(let i=0;i<3800;i++)G.step(.08)}"""
class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Quiet); threading.Thread(target=srv.serve_forever, daemon=True).start(); os.makedirs(ROOT + '/shots', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME'), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); g = b.new_context(viewport={'width': w, 'height': h}).new_page(); errs = []
    g.on('pageerror', lambda e: errs.append(str(e))); g.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
    local = ROOT + '/node_modules/three/'
    if os.path.exists(local): g.route('**/npm/three@*/**', lambda r: r.fulfill(path=local + r.request.url.split('three@0.170.0/')[1], content_type='text/javascript'))
    g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_function('window.SLIPWAY', timeout=120000); g.click('#go')
    if mode == 'late': g.evaluate(LATE)
    for name, hour, view in [('ship', .2, 'ship'), ('yard', .35, 'yard'), ('dusk', .62, 'all'), ('night', .8, 'yard')]:
        g.evaluate(f"SLIPWAY.W3.setHour({hour});SLIPWAY.W3.view('{view}')"); g.wait_for_timeout(9000); g.screenshot(path=f'{ROOT}/shots/{mode}-{name}.png')
    print('errors', errs, 'draw calls', g.evaluate('SLIPWAY.W3.R.info.render.calls'), 'sideways scroll', g.evaluate('document.documentElement.scrollWidth-innerWidth')); b.close(); sys.exit(bool(errs))
