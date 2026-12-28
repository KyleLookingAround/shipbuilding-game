"""Takes pictures quickly. One browser stays open between runs with the game stopped, and it only draws the frames a picture needs.
   python3 test/look.py save.json out "name | when | seconds | looking at x,y,z | from x,y,z" ...
     when: any test of S, the saved state, such as  S.sys.voyages.s=='land'  The yard is run until it's true. Leave it empty for now.
           pass(4)  lets four seconds go by on screen without drawing them, for things that move only when they're drawn
     looking at can also be someone, such as  who('tea')  and a camera that starts with + is measured from there, such as  +5,4,9
   python3 test/look.py save.json out --phone "name | code to run | seconds"     a phone, with the interface, such as  show('fleet')
   python3 test/look.py stop
save.json can be - for a new game. Pictures go to shots/out-name.png, and all of them side by side to shots/out.png.
Changed files are picked up by themselves. The browser closes after 20 minutes with nothing to do. Set CHROME to use an installed Chrome."""
import http.client, http.server, json, os, re, subprocess, sys, threading, time
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); PORT = 8931; SHOTS = ROOT + '/shots'
GAME = "S=>{const {G}=SLIPWAY;G.load(S?G.upgrade(S):G.fresh())}"
RUN = "([w,x])=>{const {G}=SLIPWAY,f=w?(0,eval)('S=>'+w):()=>1;let n=0;while(!f(G.S)&&n<(+window.LONG||15000)){G.step(.1);n++}for(let i=0;i<x*10;i++)G.step(.1);G.EV.length=0;return n<(+window.LONG||15000)?n/10:-1}"
AIM = "async([S0,l,e])=>{const {G}=SLIPWAY,{GUESTS}=await import('/src/goods.js'),S=G.S,who=k=>{const a=[...GUESTS,...G.AG].find(a=>a.id==k||a.role==k);return a?[a.x,a.h+1.2,a.z]:[0,0,0]};const p=/^[-\\d., ]+$/.test(l)?l.split(',').map(Number):eval(l);const r=e.startsWith('+'),q=e.replace(/^\\+/,'').split(',').map(Number);return [p,r?q.map((v,i)=>v+p[i]):q]}"
DRAW = """([t,c,n])=>{const {G,W3}=SLIPWAY;for(const a of G.AG)a.v=null;if(t){W3.ctl.maxPolarAngle=3;W3.ctl.minPolarAngle=0;W3.to(W3.V(...t),W3.V(...c),.03)}window.tick(n)}"""
def stamp(): return max(os.stat(os.path.join(d, f)).st_mtime for r in ('src', 'lib', 'assets') for d, _, F in os.walk(f'{ROOT}/{r}') for f in F) + os.stat(ROOT + '/index.html').st_mtime
def serve():
    from playwright.sync_api import sync_playwright
    class Files(http.server.SimpleHTTPRequestHandler):
        def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
        def log_message(s, *a): pass
        def end_headers(s): s.send_header('Cache-Control', 'no-cache'); super().end_headers()   # so a rebuilt model is never the old one
    files = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Files); threading.Thread(target=files.serve_forever, daemon=True).start(); pages = {}; errs = []; last = [time.time()]
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        def page(phone, save):
            at = ((save or {}).get('sys', {}).get('rivers') or {}).get('at', 'home'); key = (phone, at)                # the land is made as the page opens, so there's a page for each river
            now = stamp(); g, was = pages.get(key, (None, 0))
            if not g:
                g = b.new_context(viewport={'width': 390, 'height': 844} if phone else {'width': 760, 'height': 560}).new_page(); g.on('pageerror', lambda e: errs.append(str(e)[:300])); g.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' else None)
                g.add_init_script("{let w=[],t0=performance.now();const r=window.requestAnimationFrame.bind(window);window.halt=1;window.requestAnimationFrame=f=>window.halt?(w.push(f),0):r(t=>{t0=t;window.halt?w.push(f):f(t)});window.tick=n=>{for(let i=0;i<n;i++){t0+=33;const q=w;w=[];for(const f of q)f(t0)}};window.quiet=n=>{const R=SLIPWAY.W3.R,d=R.render;R.render=()=>{};try{window.tick(n)}finally{R.render=d}};window.pass=s=>{window.quiet(s*30);return 1}}")
                if at != 'home': g.add_init_script(f"localStorage.setItem('slipway-6', {json.dumps(json.dumps(save))})")
            if was != now:
                g.goto(f'http://127.0.0.1:{files.server_port}/'); 
                for _ in range(600):                                                       # a mistake in the code shows at once, so don't wait two minutes for a page that won't come
                    if g.evaluate('!!window.SLIPWAY'): break
                    if errs: raise Exception('the page is broken: ' + errs[0])
                    g.wait_for_timeout(50)
                for _ in range(2400):                                                      # nothing is drawn while it loads: the frames nobody sees cost ten seconds
                    if g.evaluate("()=>{window.quiet(1);return !!SLIPWAY.W3.ready(14)}"): break
                    if errs: raise Exception('the page is broken: ' + errs[0])
                    g.wait_for_timeout(50)
                g.evaluate("()=>{window.halt=1;document.getElementById('go').click()}"); g.wait_for_timeout(300)
                if not phone: g.add_style_tag(content='#tags,#top,#bar,#views,#goal,#say{display:none!important}')
                pages[key] = (g, now)
            return g
        class Ask(http.server.BaseHTTPRequestHandler):
            def log_message(s, *a): pass
            def do_POST(s):
                last[0] = time.time(); q = json.loads(s.rfile.read(int(s.headers['content-length']))); out = []; errs.clear(); t = time.time()
                try:
                    g = page(q['phone'], q['save']); g.evaluate(GAME, q['save']); out.append(f'ready in {time.time() - t:.1f}s')
                    for v in q['views']:
                        t = time.time(); n, w, x, look, eye = (v + [''] * 5)[:5]
                        if q['phone']: g.evaluate("c=>{const {G,W3,show}=SLIPWAY;window.tick(2);eval(c)}", w); g.evaluate(RUN, ['', float(x or 0)]); g.evaluate(DRAW, [None, None, 3]); ran = 0
                        else: ran = g.evaluate(RUN, [w, float(x or 0)]); g.evaluate(DRAW, [*g.evaluate(AIM, [0, look, eye]), 3])
                        g.screenshot(path=f"{SHOTS}/{q['out']}-{n}.png"); out.append(f"{n}: {'never happened' if ran < 0 else f'after {ran:.0f}s in the yard'}, {time.time() - t:.1f}s")
                except Exception as e: out.append('WRONG ' + str(e)[:600]); pages.clear()
                r = json.dumps([out, sorted(set(errs))]).encode(); s.send_response(200); s.send_header('content-length', str(len(r))); s.end_headers(); s.wfile.write(r)
        asks = http.server.HTTPServer(('127.0.0.1', PORT), Ask); asks.timeout = 30
        while time.time() - last[0] < 1200: asks.handle_request()
        b.close()
def ask(q):
    for i in range(60):
        try: c = http.client.HTTPConnection('127.0.0.1', PORT, timeout=600); c.request('POST', '/', json.dumps(q)); return json.loads(c.getresponse().read())
        except ConnectionRefusedError:
            if not i: os.makedirs(SHOTS, exist_ok=True); subprocess.Popen([sys.executable, os.path.abspath(__file__), 'serve'], stdout=open(SHOTS + '/look.log', 'w'), stderr=subprocess.STDOUT, start_new_session=True)
            time.sleep(.5)
    sys.exit('the browser did not start. See shots/look.log')
A = sys.argv[1:]
if not A: print(__doc__)
elif A[0] == 'serve': serve()
elif A[0] == 'stop': subprocess.run(['pkill', '-f', 'test/look.py serve'])
else:
    phone = '--phone' in A; A = [a for a in A if a != '--phone']; t = time.time(); V = [[k.strip() for k in re.split(r' \|(?= |$)', v)] for v in A[2:]]; out, errs = ask({'save': None if A[0] == '-' else json.load(open(A[0])), 'out': A[1], 'phone': phone, 'views': V})
    print('\n'.join(out)); print('errors', errs, f'{time.time() - t:.1f}s in all')
    try:
        from PIL import Image
        I = [Image.open(f'{SHOTS}/{A[1]}-{v[0]}.png') for v in V]; n = len(I) if phone else min(2, len(I)); W, H = I[0].size; o = Image.new('RGB', (W * n, H * -(-len(I) // n)))
        for i, m in enumerate(I): o.paste(m, (W * (i % n), H * (i // n)))
        if not phone: o = o.resize((o.width * 3 // 4, o.height * 3 // 4))  # quicker to look at. Each picture is still there at full size
        o.save(f'{SHOTS}/{A[1]}.png')
    except (ImportError, FileNotFoundError): pass
    sys.exit(bool(errs) or any('WRONG' in l for l in out))
