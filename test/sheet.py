"""Photographs models one by one onto a sheet with their names, all in the same light and to the same scale or not, to see which don't match.
python3 test/sheet.py out k_ pl_ mill church   (names, or beginnings of names; writes shots/out.png)"""
import base64, http.server, io, json, os, sys, threading
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.makedirs(ROOT + '/shots', exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Quiet); threading.Thread(target=srv.serve_forever, daemon=True).start()
W, H, COLS = 300, 220, 6
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); g = b.new_page(viewport={'width': 400, 'height': 300})
    g.goto(f'http://127.0.0.1:{srv.server_port}/'); g.wait_for_function('window.SLIPWAY&&SLIPWAY.W3.ready(14)', timeout=180000, polling=200)
    names = [n for n in g.evaluate('Object.keys(SLIPWAY.W3.geo)') if any(n == q or (q.endswith('_') and n.startswith(q)) for q in sys.argv[2:])]
    A = Image.new('RGB', (W * COLS, (H + 14) * -(-len(names) // COLS)), '#cfc8b4'); d = ImageDraw.Draw(A)
    for i, n in enumerate(names):
        q = g.evaluate('a=>SLIPWAY.W3.snap(...a)', [[[n]], W, H])[0]; m = Image.open(io.BytesIO(base64.b64decode(q.split(',')[1]))).convert('RGBA'); x, y = i % COLS * W, i // COLS * (H + 14); A.paste(m, (x, y + 14), m); d.text((x + 4, y + 2), n, fill='#222')
    A.save(f'{ROOT}/shots/{sys.argv[1]}.png'); print(len(names), 'models', A.size); b.close()
