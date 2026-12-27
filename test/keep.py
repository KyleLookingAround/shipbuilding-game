"""Can anyone lose a yard, or be left with half an update? python3 test/keep.py [copies|offline]
Serves a copy of the game, then tries copies in files, a damaged save, no signal, an update on the title screen, an update while playing, and an update that only half arrived.
Set CHROME to use an installed Chrome."""
import http.server, json, os, shutil, subprocess, sys, tempfile, threading, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); W = tempfile.mkdtemp(); only = (sys.argv + [''])[1]; hits = []; up = [True]
for f in ('index.html', 'manifest.webmanifest', 'sw.js'): shutil.copy(f'{ROOT}/{f}', W)
for d in ('lib', 'src', 'assets', 'tools'): shutil.copytree(f'{ROOT}/{d}', f'{W}/{d}')
class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=W, **k)
    def log_message(s, *a): pass
    def do_GET(s):
        if up[0]: hits.append(s.path); super().do_GET()
        else: s.close_connection = True
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Quiet); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f'http://127.0.0.1:{srv.server_port}/'
def ok(t, v, want=True): print(('ok   ' if v == want else 'WRONG'), t, '' if v == want else f'{v!r}, not {want!r}', flush=True); bad.append(t) if v != want else 0
bad = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    # drawing in software is slow and nobody looks at these pages, so nothing is really drawn. Without draw, a page also stops after its first few frames
    def person(draw=True):
        c = b.new_context(viewport={'width': 390, 'height': 700}, accept_downloads=True); c.set_default_timeout(180000); g = c.new_page(); c.add_init_script("for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[k]=()=>{}"); draw or c.add_init_script('{let n=0;const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>n++<2?r(f):0}'); g.on('pageerror', lambda e: bad.append(str(e)) or print('ERROR', e)); return g
    def opened(g): g.wait_for_function('window.SLIPWAY')
    def halt(g): g.evaluate('window.requestAnimationFrame=()=>0')  # drawing in software is slow, and none of this needs it
    if only != 'offline':
        g = person(False); g.goto(U); opened(g); g.evaluate("SLIPWAY.G.S.cash=123456"); g.click('#go'); g.evaluate("SLIPWAY.show('copy')"); halt(g)
        with g.expect_download() as d: g.click('[data-copy=save]')
        f = W + '/' + d.value.suggested_filename; d.value.save_as(f); s = json.load(open(f)); ok('a copy lands in the downloads', s['cash'] >= 123456 and d.value.suggested_filename.startswith('slipway'))
        def pick(g, path):
            g.evaluate("SLIPWAY.show('copy')")
            with g.expect_file_chooser() as c: g.click('[data-copy=pick]')
            c.value.set_files(path); g.wait_for_selector('[data-copy=no]')
        h = person(False); h.goto(U); opened(h); h.evaluate('SLIPWAY.G.S.cash=77'); h.click('#go'); halt(h); open(W + '/holiday.txt', 'w').write('Dear diary'); pick(h, W + '/holiday.txt')
        ok('a file that isn’t a yard is turned away', 'isn’t a Slipway yard' in h.inner_text('#panel') and not h.query_selector('[data-copy=open]')); h.click('[data-copy=no]')
        pick(h, f); ok('it says what’s in the copy', '£123k' in h.inner_text('#panel'))
        with h.expect_navigation(): h.click('[data-copy=open]')
        opened(h); ok('the copy opens on another device', h.evaluate('SLIPWAY.G.S.cash') >= 123456); h.click('#go'); halt(h); h.evaluate("SLIPWAY.show('copy')")
        with h.expect_navigation(): h.click('[data-copy=back]')
        opened(h); ok('and the old yard comes back', h.evaluate('SLIPWAY.G.S.cash') < 5000); h.click('#go'); halt(h); h.evaluate("SLIPWAY.show('wipe')"); h.click('[data-wipe]'); h.evaluate("SLIPWAY.show('copy')")
        with h.expect_navigation(): h.click('[data-copy=back]')
        opened(h); ok('a wiped yard comes back too', h.evaluate('SLIPWAY.G.S.cash') < 5000 and h.inner_text('#go') == 'Back to work')
        for t, why in (('{"v":7,"cash":5', 'cut short'), (json.dumps({**s, 'v': 99}), 'from the future'), (json.dumps({**s, 'job': {'ship': 1}}), 'damaged inside')):
            h.evaluate("t=>{localStorage.setItem('slipway-6',t);Storage.prototype.setItem=()=>{}}", t); h.goto(U); opened(h); ok(f'a save that’s {why} starts a new yard', h.inner_text('#go'), 'Start work'); ok('  and the old one is kept', h.evaluate("localStorage.getItem('slipway-6-lost')"), t)
        h.click('#go'); halt(h); h.evaluate("SLIPWAY.show('copy')")
        with h.expect_download() as d: h.click('[data-copy=lost]')
        ok('and can be saved to a file', bool(d.value.suggested_filename)); g.context.close(); h.context.close()
    if only != 'copies':
        U += '?offline'; boat = 'SLIPWAY.G.SHIPS[0].n'; kept = "caches.open('slipway').then(c=>c.keys()).then(k=>k.length)"; made = ['Rowing boat']
        def write(n): f = W + '/src/content.js'; s = open(f).read(); assert f"n: '{made[-1]}'" in s; open(f, 'w').write(s.replace(f"n: '{made[-1]}'", f"n: '{n}'")); made.append(n); return s
        def push(n): s = write(n); subprocess.check_output(['node', W + '/tools/offline.mjs']); return s
        g = person(); g.goto(U); opened(g); hits.clear(); g.evaluate('navigator.serviceWorker.ready.then(()=>1)'); g.wait_for_timeout(500); n = g.evaluate(kept); ok('every file is kept', n > 70); ok('and fetched only once', len(hits), 0)
        up[0] = False; g.goto(U); opened(g); ok('opens without a signal', g.evaluate(boat), 'Rowing boat'); g.wait_for_function('SLIPWAY.W3.ready(9)'); ok('later ages too', True); ok('and the lettering', g.evaluate("document.fonts.load('16px Barlow').then(f=>f.length)"), 1); up[0] = True
        push('Second boat'); hits.clear(); g.goto(U); g.wait_for_function(f"window.SLIPWAY&&{boat}=='Second boat'"); ok('an update loads by itself on the title screen', True); ok('fetching only what changed', sorted({h.split('?')[0] for h in hits}), ['/src/content.js', '/sw.js']); ok('and drops the old files', g.evaluate(kept), n)
        g.click('#go'); push('Third boat'); g.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>1)'); g.wait_for_function("document.getElementById('say').textContent.includes('newer version')"); ok('while you’re playing it waits', g.evaluate(boat), 'Second boat')
        g.evaluate('SLIPWAY.G.S.cash=4321'); g.evaluate("SLIPWAY.show('more')"); halt(g)
        with g.expect_navigation(): g.click('[data-newer]')
        opened(g); ok('until you ask', g.evaluate(boat), 'Third boat'); ok('and the yard is still yours', g.evaluate('SLIPWAY.G.S.cash') >= 4321)
        old = push('Fourth boat'); open(W + '/src/content.js', 'w').write(old); g.goto(U); opened(g); g.wait_for_timeout(3000); ok('half an update changes nothing', g.evaluate(boat), 'Third boat')
    b.close()
shutil.rmtree(W); print('ALL WELL' if not bad else f'{len(bad)} WRONG'); sys.exit(bool(bad))
