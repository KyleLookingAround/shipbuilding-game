"""Can anyone lose a yard, or be left with half an update? python3 test/keep.py [copies|rivers|offline|back]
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
    def end_headers(s): s.send_header('Cache-Control', 'max-age=600'); super().end_headers()  # as GitHub Pages does. Without it the browser guesses from how old each file is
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
        c = b.new_context(viewport={'width': 390, 'height': 700}, accept_downloads=True); c.set_default_timeout(180000); g = c.new_page(); g.on('requestfailed', lambda r: print('NOT FETCHED', r.url[-60:], r.failure, flush=True) if up[0] else None); c.add_init_script("for(const k of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced'])WebGL2RenderingContext.prototype[k]=()=>{}"); draw or c.add_init_script('{let n=0;const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>n++<2?r(f):0}'); g.on('pageerror', lambda e: bad.append(str(e)) or print('ERROR', e)); return g
    # asked by the clock, not by frames: some of these pages stop after two frames, and then a wait that counts frames never ends
    def opened(g):
        try: g.wait_for_function('window.SLIPWAY', polling=200)
        except Exception: print('WRONG a page never opened. It says:', g.evaluate("document.readyState+' '+document.body.innerText.slice(0,300)"), flush=True); raise
    def halt(g): g.evaluate('window.requestAnimationFrame=()=>0')  # drawing in software is slow, and none of this needs it
    if only in ('', 'back'):
        s = json.load(open(os.environ.get('SAVE'))) if os.environ.get('SAVE') else None; ago = lambda h: "t=>{const s=JSON.parse(localStorage.getItem('slipway-6'));s.at=Date.now()-%d;Storage.prototype.setItem.call(localStorage,'slipway-6',JSON.stringify(s))}" % (h * 3600000)
        g = person(); g.goto(U); opened(g)
        if not s: g.evaluate("()=>{const {G}=SLIPWAY,s=G.fresh();for(const k of G.ORDER)s.st[k]={own:true,w:5,t:6};for(const k of ['forest','rope','stores','canteen'])s.pl[k]=1;s.crane=3;s.road=4;s.carts=4;s.men=2;s.want=3;s.built=s.built.map((n,i)=>i<5?1:0);s.cash=1e6;G.load(s);for(let i=0;i<9000;i++){G.step(.1);G.EV.length=0}}")
        g.click('#go'); s = s or g.evaluate('JSON.parse(JSON.stringify(SLIPWAY.G.S))'); s['bank'] = 0
        def back(hours):
            s['at'] = time.time() * 1000 - hours * 3600000; c = person(); c.context.add_init_script('if(!localStorage.getItem("slipway-6"))localStorage.setItem("slipway-6",%s)' % json.dumps(json.dumps(s))); c.goto(U); opened(c); return c
        h = back(8); ok('it says there’s a letter', 'written to you' in h.inner_text('#it')); clk = h.evaluate('SLIPWAY.G.S.clk'); t = time.time(); h.click('#go'); h.wait_for_selector('#lapse:not([hidden])'); h.wait_for_selector('.let'); took = time.time() - t; n = h.evaluate('SLIPWAY.G.S.clk') - clk; bank = h.evaluate('SLIPWAY.G.S.bank')
        print(f'     {n:.0f} s of the yard went by in {took:.0f} s'); ok('some of the day is played, and quickly', 5 < n < 760 and took < 40); ok('the rest is in the bank', abs(bank + n - 8 * 3600) < 90); ok('the letter says something', len(h.inner_text('.let')) > 60); ok('there’s one thing to decide', len(h.query_selector_all('[data-reply]')), 2)
        h.evaluate("SLIPWAY.show('')"); h.evaluate("SLIPWAY.show('more')"); ok('the letter can be found again', h.query_selector('[data-p=letter]') is not None); h.click('[data-p=letter]'); h.click('[data-reply=a]'); ok('an answer is taken once', h.evaluate('SLIPWAY.G.S.sys.back.ask'), None); ok('and the letter is put away', h.is_hidden('#panel'))
        # tapping someone on the map says who they are, and the camera can go along with them
        h.evaluate("()=>{const {G,W3}=SLIPWAY;W3.follow(G.AG.find(a=>a.v&&!a.off&&!a.bot&&a.role!='you'&&G.TRADES[a.role]),.5)}"); h.wait_for_timeout(3000); h.evaluate('SLIPWAY.W3.follow(null)')
        # someone can walk behind a crane between looking and tapping, so it gets four goes
        at = None
        for go in range(4):
            at = h.evaluate("()=>{const {G,W3}=SLIPWAY;let b=null;for(const a of G.AG){if(!a.v||a.off||a.role=='you'||a.bot)continue;const q=W3.project(a.v.x,a.v.y+1.2,a.v.z);if(q.on&&q.d<185&&q.x>20&&q.x<330&&q.y>200&&q.y<620&&document.elementFromPoint(q.x,q.y)?.id=='gl'&&(!b||Math.random()<.4))b=[q.x,q.y]}return b}")
            if at:
                h.mouse.click(*at)
                try: h.wait_for_selector('.me', timeout=8000); break
                except Exception: h.evaluate("SLIPWAY.show('')")
            h.wait_for_timeout(1500)
        ok('someone is in view', at is not None); ok('a tap on someone says who they are', len(h.inner_text('#panel h2')) > 4)
        n = h.inner_text('#panel h2'); h.click('[data-follow]'); h.wait_for_selector('#goal .por'); ok('and you can go along with them', n in h.inner_text('#goal') and h.evaluate('!!SLIPWAY.W3.trailing()')); h.click('#goal [data-follow]'); ok('until you stop', h.evaluate('SLIPWAY.W3.trailing()'), None)
        h = back(8); h.click('#go'); h.click('#lapse'); h.wait_for_selector('.let'); ok('a tap skips it, and nothing is lost', h.evaluate('SLIPWAY.G.S.bank') > 8 * 3600 - 700)
        h = back(.01); h.click('#go'); h.wait_for_timeout(1500); ok('a minute away is nothing to write about', h.query_selector('.let'), None); g.context.close(); h.context.close()
    if only in ('', 'rivers'):
        g = person(False); g.goto(U); opened(g); g.click('#go'); halt(g); g.evaluate("()=>{const {G}=SLIPWAY;G.S.cash=555555;G.S.earned=4e8;G.S.built[6]=1;G.S.n=20}"); here = lambda g: g.evaluate("SLIPWAY.G.S.sys.rivers.at"); plans = lambda g: g.evaluate("SLIPWAY.G.S.plans")
        def go(g, k):
            g.evaluate("SLIPWAY.show('yards')")
            with g.expect_navigation(): g.click(f'[data-river={k}]')
            opened(g); g.click('#go'); halt(g)
        go(g, 'fjord'); ok('a yard on the fjord is new', here(g) == 'fjord' and g.evaluate('SLIPWAY.G.S.cash') < 5000); n = plans(g); ok('your plans came too', n > 0)
        g.evaluate("SLIPWAY.G.S.cash=4321"); g.evaluate("SLIPWAY.show('copy')")
        with g.expect_download() as d: g.click('[data-copy=save]')
        f = W + '/both.txt'; d.value.save_as(f); ok('a copy has both yards in it', list(json.load(open(f)).get('kept', {})), ['home'])
        go(g, 'home'); ok('the first one is as you left it', here(g) == 'home' and g.evaluate('SLIPWAY.G.S.cash') >= 555555); ok('and the plans aren’t paid twice', plans(g), n); go(g, 'fjord'); ok('so is the second', here(g) == 'fjord' and 4300 < g.evaluate('SLIPWAY.G.S.cash') < 9000)
        g.goto(U); opened(g); g.click('#go'); g.evaluate("()=>{const f=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k.includes('-at-'))throw 0;f.call(this,k,v)};SLIPWAY.show('yards')}"); g.click('[data-river=home]'); g.wait_for_timeout(1500); ok('with no room it stays where it is', here(g), 'fjord'); ok('and the other yard is still there', g.evaluate("!!localStorage.getItem('slipway-6-at-home')")); g.context.close()
        h = person(False); h.goto(U); opened(h); h.click('#go'); halt(h); h.evaluate("SLIPWAY.show('copy')")
        with h.expect_file_chooser() as c: h.click('[data-copy=pick]')
        c.value.set_files(f); h.wait_for_selector('[data-copy=open]')
        with h.expect_navigation(): h.click('[data-copy=open]')
        opened(h); h.click('#go'); halt(h); ok('it opens on another device, on the fjord', here(h) == 'fjord'); go(h, 'home'); ok('and home is there too', h.evaluate('SLIPWAY.G.S.cash') >= 555555); h.context.close()
    if only in ('', 'copies'):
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
    if only in ('', 'offline'):
        U += '?offline'; boat = 'SLIPWAY.G.SHIPS[0].n'; kept = "caches.open('slipway').then(c=>c.keys()).then(k=>k.length)"; made = ['Rowing boat']
        def write(n): f = W + '/src/content.js'; s = open(f).read(); assert f"n: '{made[-1]}'" in s; open(f, 'w').write(s.replace(f"n: '{made[-1]}'", f"n: '{n}'")); made.append(n); return s
        def push(n): s = write(n); subprocess.check_output(['node', W + '/tools/offline.mjs']); return s
        g = person(); hits.clear(); g.goto(U); opened(g); g.evaluate('navigator.serviceWorker.ready.then(()=>1)'); g.wait_for_timeout(500); n = g.evaluate(kept); ok('every file is kept', n > 70); L = [h.split('?')[0] for h in hits]; ok('and fetched only once', sorted({h for h in L if L.count(h) > 1}), [])
        up[0] = False; g.goto(U); opened(g); ok('opens without a signal', g.evaluate(boat), 'Rowing boat'); g.wait_for_function('SLIPWAY.W3.ready(9)'); ok('later ages too', True); ok('and the lettering', g.evaluate("document.fonts.load('16px Barlow').then(f=>f.length)"), 1); up[0] = True
        push('Second boat'); hits.clear(); g.goto(U); g.wait_for_function(f"window.SLIPWAY&&{boat}=='Second boat'"); ok('an update loads by itself on the title screen', True); ok('fetching only what changed', sorted({h.split('?')[0] for h in hits}), ['/src/content.js', '/sw.js']); ok('and drops the old files', g.evaluate(kept), n)
        g.click('#go'); push('Third boat'); g.evaluate('navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>1)'); g.wait_for_function("document.getElementById('say').textContent.includes('newer version')"); ok('while you’re playing it waits', g.evaluate(boat), 'Second boat')
        g.evaluate('SLIPWAY.G.S.cash=4321'); g.evaluate("SLIPWAY.show('more')"); halt(g)
        with g.expect_navigation(): g.click('[data-newer]')
        opened(g); ok('until you ask', g.evaluate(boat), 'Third boat'); ok('and the yard is still yours', g.evaluate('SLIPWAY.G.S.cash') >= 4321)
        old = push('Fourth boat'); open(W + '/src/content.js', 'w').write(old); g.goto(U); opened(g); g.wait_for_timeout(3000); ok('half an update changes nothing', g.evaluate(boat), 'Third boat')
    b.close()
shutil.rmtree(W); print('ALL WELL' if not bad else f'{len(bad)} WRONG'); sys.exit(bool(bad))
