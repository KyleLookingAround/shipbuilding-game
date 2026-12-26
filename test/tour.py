"""Photographs saved games on a phone and a computer, to look the whole game over. python3 test/tour.py folder [name ...]
folder holds saves from test/bot.mjs (SAVE=folder). Pictures go to shots/tour/. Give some of the names to do only those, so several can run side by side.
Set CHROME to use an installed Chrome, and SCALE=2 for pictures to show people. three.js comes from node_modules when it's there."""
import http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); src = sys.argv[1]; names = sys.argv[2:] or ['start'] + sorted(f[:-5] for f in os.listdir(src) if f.endswith('.json')); OUT = ROOT + '/shots/tour'; os.makedirs(OUT, exist_ok=True)
# which panels to open at which point. Every point gets the shop list too
PANELS = {'min5': ['changes'], 'min20': ['shop:cut', 'orders', 'chart', 'chain'], 'min45': ['changes', 'place:pub', 'more'], 'min80': ['build:crew', 'crane', 'place:rope'], 'age1': ['age', 'fleet', 'place:steel'], 'age2': ['age', 'place:hall', 'place:landing', 'chain'], 'age3': ['age', 'orders', 'place:chips'], 'age4': ['fleet', 'shop:fit'], 'end': ['changes', 'orders', 'more']}
class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Quiet); threading.Thread(target=srv.serve_forever, daemon=True).start(); bad = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME'), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); local = ROOT + '/node_modules/three/'
    for n in names:
        c = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=float(os.environ.get('SCALE', 1)), has_touch=True, is_mobile=True); g = c.new_page(); g.on('pageerror', lambda e: bad.append(n + ' ' + str(e)[:200]))
        if os.path.exists(local): g.route('**/npm/three@*/**', lambda r: r.fulfill(path=local + r.request.url.split('three@0.170.0/')[1], content_type='text/javascript'))
        if n != 'start': g.add_init_script("{const s=%s;s.at=Date.now();localStorage.setItem('slipway-6',JSON.stringify(s));}" % open(f'{src}/{n}.json').read())
        shot = lambda k: g.screenshot(path=f'{OUT}/{n}-{k}.jpg', type='jpeg', quality=82)
        def still():
            # software drawing is slow, so the camera takes a while to arrive
            last = None
            for _ in range(40):
                now = g.evaluate("SLIPWAY.W3.cam.position.toArray().map(v=>v.toFixed(1)).join()")
                if now == last: return
                last = now; g.wait_for_timeout(500)
        def view(v, k, wait=600, hour=None):
            g.evaluate(f"SLIPWAY.W3.view('{v}')" + (f";SLIPWAY.W3.setHour({hour})" if hour is not None else '')); g.wait_for_timeout(wait); still(); shot(k)
        g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_function('window.SLIPWAY', timeout=120000)
        if n == 'start': g.wait_for_timeout(1500); shot('0-title')
        g.click('#go'); late = g.evaluate('SLIPWAY.G.S.age > 0')
        if late: g.wait_for_function('SLIPWAY.W3.ready(14)', timeout=120000)
        g.wait_for_timeout(1500); still(); shot('1-opening'); view('yard', '2-yard', hour=.35); view('all', '3-all')
        if n in ('min20', 'age2', 'end'): view('all', '4-dusk', hour=.62); view('yard', '5-night', hour=.85)
        g.evaluate("SLIPWAY.W3.setHour(.3)")
        for i, k in enumerate(['build:yard'] + PANELS.get(n, [])): g.evaluate(f"SLIPWAY.show('{k}')"); g.wait_for_timeout(500); still(); shot(f'panel-{i}-' + k.replace(':', '-'))
        wide = g.evaluate('document.documentElement.scrollWidth-innerWidth'); wide and bad.append(f'{n} scrolls sideways by {wide}')
        g.evaluate("SLIPWAY.show('')"); g.set_viewport_size({'width': 1280, 'height': 720}); view('ship', '8-computer-ship', 1200); view('all', '9-computer-all'); c.close(); print(n, 'done', flush=True)
    print('errors', bad); b.close(); sys.exit(bool(bad))
