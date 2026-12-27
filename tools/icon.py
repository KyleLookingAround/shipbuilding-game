"""Draws the app icon: python3 tools/icon.py. Everything that matters sits in the middle four fifths, so a phone can cut it round."""
import os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SVG = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%"><defs><linearGradient id="s" x2="0" y2="1"><stop offset="0" stop-color="#a9c3c4"/><stop offset=".72" stop-color="#f3dfb4"/></linearGradient><clipPath id="h"><path id="b" d="M256 452C200 420 150 330 122 196Q256 232 390 196C362 330 312 420 256 452Z"/></clipPath></defs>
<rect width="512" height="512" fill="url(#s)"/><circle cx="256" cy="214" r="150" fill="#f4ba3c"/>
<path d="M0 352Q60 340 128 352T256 352T384 352T512 352V512H0Z" fill="#1f7f88"/>
<path d="M214 60H298L302 168H210Z" fill="#c4432b"/><path d="M213 60H299L300 88H212Z" fill="#12303e"/>
<path d="M170 150H342V214H170Z" fill="#f6faf8"/><path d="M196 122H316V152H196Z" fill="#e6eeed"/><g fill="#12303e"><path d="M182 164h20v15h-20zM214 164h20v15h-20zM246 164h20v15h-20zM278 164h20v15h-20zM310 164h20v15h-20z"/><path d="M206 131h100v11h-100z"/></g>
<g clip-path="url(#h)"><rect x="100" y="180" width="312" height="290" fill="#12303e"/><path d="M256 180H412V470H256Z" fill="#1d4557"/><rect x="100" y="346" width="312" height="10" fill="#f6faf8"/><rect x="100" y="356" width="156" height="120" fill="#a8381f"/><rect x="256" y="356" width="156" height="120" fill="#c4432b"/></g>
<path d="M122 196Q256 232 390 196L388 209Q256 245 124 209Z" fill="#f6faf8"/><circle cx="196" cy="262" r="8" fill="#0c2430"/><circle cx="316" cy="262" r="8" fill="#0c2430"/>
<path d="M0 404Q64 388 128 404T256 404T384 404T512 404V512H0Z" fill="#17666e"/><path d="M150 412Q206 382 256 418Q306 382 362 412Q312 404 256 436Q200 404 150 412Z" fill="#dff0ee"/><path d="M0 446Q64 432 128 446T256 446T384 446T512 446V512H0Z" fill="#12525b"/></svg>"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None))
    for n in (192, 512): g = b.new_page(viewport={'width': n, 'height': n}); g.set_content('<body style="margin:0">' + SVG); g.screenshot(path=f'{ROOT}/assets/ui/icon-{n}.png')
    b.close()
