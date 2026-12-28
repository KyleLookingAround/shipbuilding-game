"""Counts what each frame asks of the graphics chip: the picture every frame, and the shadows every second frame. python3 test/perf.py [new|late] [width] [height]
A software renderer says nothing about frame rate, so this counts draw calls and triangles instead. Needs the same set-up as shot.py.
RIVER=fjord does the same on another river, and RIVER=home,fjord,isle does several. Add `why` at the end to list what the calls are spent on.
AGAINST=folder counts another copy of the game beside this one, such as the live one. Both play the same yard, because the dice are seeded."""
import http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); why = 'why' in sys.argv; A = [a for a in sys.argv if a != 'why']; mode = (A + ['late'])[1]; w, h = int((A + [0] * 3)[2] or 390), int((A + [0] * 4)[3] or 844)
LATE = [l for l in open(ROOT + '/test/shot.py') if l.startswith('LATE = ')][0].split('"""')[1]
COUNT = """why=>{const {W3}=SLIPWAY,R=W3.R,scene=W3.B.cut.room.parent,N={},name=m=>{let k='';for(let o=m;o&&o!=scene;o=o.parent)k=(o.name||o.type)+(k?' > '+k:'');return k+' ['+(m.isInstancedMesh?'x'+m.count:'')+(m.geometry.index||m.geometry.attributes.position).count/3+']'},add=(m,i)=>{const k=name(m);(N[k]??=[0,0])[i]++};
if(why)scene.traverse(m=>{if(m.isMesh||m.isPoints){const p=m.onBeforeRender;m.onBeforeRender=()=>add(m,0);m.onBeforeShadow=()=>add(m,1);m.was=p}});
const I=R.info.render,go=shadows=>{R.shadowMap.needsUpdate=shadows;R.render(scene,W3.cam)};R.info.autoReset=false;R.info.reset();go(false);const main=I.calls,tm=I.triangles;R.info.reset();for(const k in N)delete N[k];go(true);const all=I.calls,t=I.triangles;R.info.autoReset=true;
if(why)scene.traverse(m=>{if(m.was){m.onBeforeRender=m.was;m.onBeforeShadow=()=>{};delete m.was}});
return {main,shadow:all-main,tm,ts:t-tm,why:Object.entries(N).sort((a,b)=>b[1][0]+b[1][1]-a[1][0]-a[1][1])}}"""
STOP = """{let w=[],t0=performance.now(),s=7;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};const r=window.requestAnimationFrame.bind(window);window.halt=0;window.requestAnimationFrame=f=>window.halt?(w.push(f),0):r(t=>{t0=t;window.halt?w.push(f):f(t)});window.pass=n=>{const R=SLIPWAY.W3.R,d=R.render;R.render=()=>{};for(let i=0;i<n;i++){if(i>n-4)R.render=d;t0+=33;const q=w;w=[];for(const f of q)f(t0)}}}"""   # the game only moves when it's told to, and nothing's drawn that isn't counted
def serve(root):
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def __init__(s, *a, **k): super().__init__(*a, directory=root, **k)
        def log_message(s, *a): pass
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Quiet); threading.Thread(target=srv.serve_forever, daemon=True).start(); return f'http://127.0.0.1:{srv.server_port}/'
def count(b, url, river, name):
    c = b.new_context(viewport={'width': w, 'height': h}); g = c.new_page(); g.set_default_timeout(180000); g.add_init_script(STOP)
    if river != 'home': g.goto(url); g.wait_for_function('window.SLIPWAY', timeout=120000); g.add_init_script("localStorage.setItem('slipway-6', %s)" % json.dumps(g.evaluate("k=>{const s=JSON.parse(JSON.stringify(SLIPWAY.G.S));s.sys.rivers.at=k;return JSON.stringify(s)}", river)))
    g.goto(url); g.wait_for_function('window.SLIPWAY', timeout=120000); g.click('#go'); g.wait_for_function('SLIPWAY.W3.ready(9)', timeout=120000); g.evaluate('window.halt=1'); g.wait_for_timeout(100)
    if mode == 'late': g.evaluate(LATE)
    if river != 'home': g.evaluate('k=>{SLIPWAY.G.S.sys.rivers.at=k}', river)
    for view in ['ship', 'yard', 'all']:
        r = g.evaluate(f"why=>{{SLIPWAY.W3.setHour(.2);SLIPWAY.W3.view('{view}');window.pass(150);return ({COUNT})(why)}}", why)
        print(f"{name}{river:6}{mode:5}{view:5} picture {r['main']:4} calls {r['tm']:9,} triangles   shadows {r['shadow']:4} calls {r['ts']:9,} triangles   average frame {r['main'] + r['shadow'] // 2} calls", flush=True)
        for k, (a, s) in r['why']: print(f'   {a:4} {s:4}  {k}')
    c.close()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); here, other = serve(ROOT), os.environ.get('AGAINST'); there = other and serve(other)
    for river in (os.environ.get('RIVER') or 'home').split(','):
        count(b, here, river, 'this   ' if other else '')
        if other: count(b, there, river, 'other  ')
    b.close()
