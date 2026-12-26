"""Lines up one person for each movement and saves four moments of it to shots/people-0.png to 3. python3 test/people.py
Needs the same set-up as shot.py. The yard is stopped, so it takes under a minute."""
import http.server, os, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); mode = (sys.argv + ['new'])[1]; w, h = int((sys.argv + [0] * 3)[2] or 1300), int((sys.argv + [0] * 4)[3] or 420)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Quiet); threading.Thread(target=srv.serve_forever, daemon=True).start(); os.makedirs(ROOT + '/shots', exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME'), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); g = b.new_context(viewport={'width': w, 'height': h}).new_page(); errs = []
    g.on('pageerror', lambda e: errs.append(str(e))); g.on('console', lambda m: errs.append(m.text[:300]) if m.type == 'error' and 'ERR_FAILED' not in m.text else None)
    local = ROOT + '/node_modules/three/'
    if os.path.exists(local): g.route('**/npm/three@*/**', lambda r: r.fulfill(path=local + r.request.url.split('three@0.170.0/')[1], content_type='text/javascript'))
    g.add_init_script('const r=window.requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(t=>window.halt||f(t))'); g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_function('window.SLIPWAY', timeout=120000); g.click('#go')
    g.add_style_tag(content='#top,#views,#bar,#say,#goal,#tags,#over{visibility:hidden!important}')
    g.evaluate("""()=>{window.halt=1;const {G,W3}=SLIPWAY;const A=G.AG;A.length=0;
      const K=[['draw',{work:1,t:'draw'}],['cut',{work:1,t:'cut'}],['build',{work:1,t:'build'}],['build',{work:1,t:'build',id:3}],['fit',{work:1,t:'fit'}],['wire',{work:1,t:'wire'}],['paint',{work:1,t:'paint'}],['check',{work:1,t:'check'}],
        ['you',{go:4}],['man',{go:9}],['cut',{go:4,carry:'plate'}],['build',{hold:9,why:'hunt'}],['wire',{hold:9,cup:1}],['fit',{hold:9,say:'Tea?'}],['draw',{hold:1,id:33}],['paint',{hold:1,id:34}],['you',{st:1,id:35}]];
      K.forEach(([role,o],i)=>A.push({id:i+10,role,n:0,h:0,look:i,q:[],st:0,hold:0,x:-16+i%9*2.6+(i>8?1.2:0),z:-20+(i/9|0)*5,...o}));let now=performance.now();W3.setHour(.3);
      window.go=n=>{for(let i=0;i<n;i++){now+=33;for(const a of A)if(a.go){a.z-=a.go*.033;}W3.ctl.target.set(-5,1,-17.5);W3.cam.position.set(-8,6.5,-33);W3.frame(now)}};
      for(const a of A)if(a.go)a.z+=a.go*.033*17;go(9)}""")
    for f in range(4): g.evaluate('go(4)'); g.screenshot(path=f'{ROOT}/shots/people-{f}.png')
    print('errors', errs); b.close(); sys.exit(bool(errs))
