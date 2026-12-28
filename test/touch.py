"""Finds things that touch when they shouldn't, as they're drawn. It opens a yard, runs it and prints what it finds, the most common first.
   python3 test/touch.py hang save.json     things that hang in the air: any part of a model that isn't standing on something
   python3 test/touch.py in save.json       people who stand in, or walk through, something solid, over a day (about a minute)
   python3 test/touch.py afloat save.json   ships and boats that go through each other or over land, over a day and a half
Not everything it prints is wrong. People sit on benches, step past bicycles and wait for the tram, and lamps hang from wires. Look at a place with look.py before changing it."""
import http.server, json, os, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Files(http.server.SimpleHTTPRequestHandler):
    def __init__(s, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def log_message(s, *a): pass

HANG = r"""()=>{const {G,W3}=SLIPWAY,out={},cache=new Map();
const isl=g=>{let r=cache.get(g);if(r)return r;const p=g.attributes.position,n=p.count,P=new Int32Array(n).map((_,i)=>i),f=i=>{while(P[i]!=i)i=P[i]=P[P[i]];return i},key=new Map();for(let i=0;i<n;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(2)).join();if(key.has(k))P[f(i)]=f(key.get(k));else key.set(k,i)}const I=g.index,m=I?I.count:n;for(let i=0;i<m;i+=3){const a=f(I?I.getX(i):i);P[f(I?I.getX(i+1):i+1)]=a;P[f(I?I.getX(i+2):i+2)]=f(a)}const M=new Map();for(let i=0;i<n;i++){const k=f(i);(M.get(k)||M.set(k,[]).get(k)).push([p.getX(i),p.getY(i),p.getZ(i)])}r=[...M.values()];cache.set(g,r);return r};
const V=W3.V;const add=(name,mat,g,L)=>{for(const pts of isl(g)){const b=[1e9,1e9,1e9,-1e9,-1e9,-1e9];let gap=1e9;const v=V(0,0,0);for(const q of pts){v.set(...q).applyMatrix4(mat);const A=[v.x,v.y,v.z];for(let i=0;i<3;i++){b[i]=Math.min(b[i],A[i]);b[i+3]=Math.max(b[i+3],A[i])}const h=(v.x>-80&&v.x<105&&v.z>-60&&v.z<100)?0:W3.at0(v.x,v.z);gap=Math.min(gap,v.y-h)}L.push({b,gap})}};
const groups=[];W3.scene.traverseVisible(o=>{if(o.isInstancedMesh){if(!o.name)return;const m=o.matrixWorld.clone();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);const k=o.name+'#'+i;let e=groups.find(x=>x.k==k);if(!e)groups.push(e={k,L:[]});add(o.name,m,o.geometry,e.L)}}else if(o.isGroup&&o.name&&/^(pl_|f_|c_|w_|r_|y_|p_|cot|room|roof|house|ex_)/.test(o.name)){const e={k:o.name,L:[]};o.updateWorldMatrix(true,true);for(const c of o.children)if(c.isMesh&&c.visible)add(o.name,c.matrixWorld,c.geometry,e.L);groups.push(e)}});
const res=[];for(const e of groups){const L=e.L;const ok=L.map(l=>l.gap<.25);let ch=1;while(ch){ch=0;for(let i=0;i<L.length;i++)if(!ok[i])for(let j=0;j<L.length;j++)if(ok[j]){const a=L[i].b,b=L[j].b,t=.1;if(a[0]-t<b[3]&&b[0]-t<a[3]&&a[1]-t<b[4]&&b[1]-t<a[4]&&a[2]-t<b[5]&&b[2]-t<a[5]){ok[i]=1;ch=1;break}}}
const F=L.filter((l,i)=>!ok[i]);if(F.length)res.push([e.k,F.length+'/'+L.length,F.slice(0,3).map(l=>({at:[(l.b[0]+l.b[3])/2,l.b[1],(l.b[2]+l.b[5])/2].map(v=>+v.toFixed(1)).join(),size:[l.b[3]-l.b[0],l.b[4]-l.b[1],l.b[5]-l.b[2]].map(v=>+v.toFixed(1)).join('x'),gap:+l.gap.toFixed(2)}))])}return [groups.length,res]}"""

IN = r"""([days,skip])=>{const {G,W3}=SLIPWAY,R=W3.R,rd=R.render;R.render=()=>{};const X0=-145,Z0=-62,W=260*4,H=225*4,out={},names={};const V=W3.V,no=new RegExp(skip);let map=new Uint8Array(W*H),old=null,who=[];
const tri=(A,B,C,id)=>{const lo=Math.min(A.y,B.y,C.y),hi=Math.max(A.y,B.y,C.y);const g=W3.at0((A.x+B.x+C.x)/3,(A.z+B.z+C.z)/3);if(hi<g+.5||lo>g+1.4)return;const l=Math.max(A.distanceTo(B),B.distanceTo(C),C.distanceTo(A)),n=Math.min(400,Math.ceil(l/.2));for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,w=1-u-v,y=A.y*w+B.y*u+C.y*v;if(y<g+.5||y>g+1.4)continue;const x=((A.x*w+B.x*u+C.x*v-X0)*4)|0,z=((A.z*w+B.z*u+C.z*v-Z0)*4)|0;if(x<0||z<0||x>=W||z>=H)continue;map[z*W+x]=id}};
const build=()=>{map=new Uint8Array(W*H);who=['?'];const v=[V(0,0,0),V(0,0,0),V(0,0,0)];const mesh=(o,mat,id)=>{const g=o.geometry,p=g.attributes.position,I=g.index,n=I?I.count:p.count;for(let i=0;i<n;i+=3){for(let k=0;k<3;k++)v[k].fromBufferAttribute(p,I?I.getX(i+k):i+k).applyMatrix4(mat);if(Math.max(v[0].x,v[1].x,v[2].x)<X0||Math.min(v[0].x,v[1].x,v[2].x)>X0+260||Math.max(v[0].z,v[1].z,v[2].z)<Z0||Math.min(v[0].z,v[1].z,v[2].z)>Z0+225)continue;tri(v[0],v[1],v[2],id)}};
const walk=(o,nm)=>{if(!o.visible)return;const k=o.name||nm;if(no.test(o.name))return;names[k]=1;if(o.isMesh&&!o.isSkinnedMesh&&!(o.material.transparent&&o.material.opacity<.1)){let id=who.indexOf(k);if(id<0){who.push(k);id=who.length-1}if(o.isInstancedMesh){const m=o.matrixWorld.clone();for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);m.premultiply(o.matrixWorld);mesh(o,m,Math.min(id,250))}}else mesh(o,o.matrixWorld,Math.min(id,250))}for(const c of o.children)walk(c,k)};W3.scene.updateMatrixWorld(true);walk(W3.scene,'')};
const last=new Map();let samples=0;for(let i=0;i<1700;i++){G.step(.1);G.EV.length=0;window.tick(1)}
for(let t=0;t<days*720;t+=24){build();for(let q=0;q<48;q++){for(let i=0;i<5;i++){G.step(.1);G.EV.length=0;window.tick(1)}for(const a of G.AG){if(a.out||a.off||a.h>.3||a.ride?.on)continue;const x=((a.x-X0)*4)|0,z=((a.z-Z0)*4)|0;if(x<1||z<1||x>=W-1||z>=H-1)continue;samples++;const L=last.get(a.id),still=L&&Math.hypot(L[0]-a.x,L[1]-a.z)<.05;last.set(a.id,[a.x,a.z]);const id=map[z*W+x];if(!id)continue;const k=(still?'stand ':'walk ')+Math.round(a.x/1.5)*1.5+','+Math.round(a.z/1.5)*1.5;const e=out[k]??={n:0,w:{},r:{},at:[a.x.toFixed(1),a.z.toFixed(1)]};e.n++;e.w[who[id]]=(e.w[who[id]]||0)+1;e.r[a.role]=(e.r[a.role]||0)+1}}}
R.render=rd;return[samples,out,Object.keys(names)]}"""

AFLOAT = r"""([days,every])=>{const {G,W3}=SLIPWAY,R=W3.R,rd=R.render;R.render=()=>{};const T=W3.scene.constructor,out={},size=new Map(),re=/^(vessel\d+|w_barge|w_pilot|w_life|w_dredge|tug|o_sweep|f_barge|c_ship)$/;
const V=W3.V;const len=g=>{let r=size.get(g);if(r)return r;const b=[1e9,1e9,-1e9,-1e9];const go=(o,m)=>{if(o.isMesh&&!o.load){o.geometry.computeBoundingBox();const q=o.geometry.boundingBox;for(const x of[q.min.x,q.max.x])for(const y of[q.min.y,q.max.y])for(const z of[q.min.z,q.max.z]){const v=V(x,y,z).applyMatrix4(m);b[0]=Math.min(b[0],v.x);b[1]=Math.min(b[1],v.z);b[2]=Math.max(b[2],v.x);b[3]=Math.max(b[3],v.z)}}for(const c of o.children){if(/w_dig|w_hook/.test(c.name))continue;c.updateMatrix();go(c,m.clone().multiply(c.matrix))}};const I=g.matrix.clone().identity();go(g,I);size.set(g,b);return b};
const shape=g=>{g.updateWorldMatrix(true,false);const e=g.matrixWorld.elements,b=len(g),s=Math.hypot(e[0],e[1],e[2]),c=[(b[0]+b[2])/2,(b[1]+b[3])/2],p=(x,z)=>[e[0]*x+e[8]*z+e[12],e[2]*x+e[10]*z+e[14]],o=p(...c),f=[e[0]/s,e[2]/s],w=[e[8]/s,e[10]/s],l=(b[2]-b[0])/2*s*.9,h=(b[3]-b[1])/2*s*.8;return{x:o[0],z:o[1],f,s:w,l,w:h,y:e[13],k:[[1,1],[1,-1],[-1,1],[-1,-1]].map(([a,d])=>[o[0]+f[0]*a*l+w[0]*d*h,o[1]+f[1]*a*l+w[1]*d*h])}};
const hit=(a,b)=>{if(Math.hypot(a.x-b.x,a.z-b.z)>a.l+b.l+4)return false;for(const o of[a,b]){const p=o==a?b:a;for(const[ax,h]of[[o.f,o.l],[o.s,o.w]]){const c=o.x*ax[0]+o.z*ax[1],v=p.k.map(k=>k[0]*ax[0]+k[1]*ax[1]-c);if(Math.min(...v)>h||Math.max(...v)<-h)return false}}return true};
let names={};const go=n=>{for(let i=0;i<n;i++){G.step(.1);G.EV.length=0;window.tick(1)}};go(1700);for(let t=0;t<days*720;t+=every){go(every*10);const L=[];W3.scene.traverseVisible(o=>{if(re.test(o.name)&&!re.test(o.parent?.name)){const s=shape(o);if(s.y>-9&&s.y<.8)L.push([o,s])}});for(const[o]of L)names[o.name]=(names[o.name]||0)+1;
for(let i=0;i<L.length;i++){for(let j=i+1;j<L.length;j++)if(hit(L[i][1],L[j][1])){const k=[L[i][0].name,L[j][0].name].sort().join('+');const e=out[k]??={n:0,at:[]};e.n++;if(e.at.length<4&&(!e.at.length||t-e.at.at(-1)[0]>40))e.at.push([t,Math.round(L[i][1].x),Math.round(L[i][1].z),Math.round(L[j][1].x),Math.round(L[j][1].z)])}
const s=L[i][1];const on=s.k.filter(([x,z])=>W3.at0(x,z)>s.y+2.5&&W3.at0(x,z)>.0).length;if(on){const e=out[L[i][0].name+' on land']??={n:0,at:[]};e.n++;if(e.at.length<4&&(!e.at.length||t-e.at.at(-1)[0]>40))e.at.push([t,Math.round(s.x),Math.round(s.z),on])}}}
R.render=rd;return[names,out]}"""

# time only passes when we say so, so a day takes a minute
STILL = "{let w=[],t0=performance.now();const r=window.requestAnimationFrame.bind(window);window.halt=0;window.requestAnimationFrame=f=>window.halt?(w.push(f),0):r(t=>{t0=t;window.halt?w.push(f):f(t)});window.tick=n=>{for(let i=0;i<n;i++){t0+=100;const q=w;w=[];for(const f of q)f(t0)}}}"
kind, saves = sys.argv[1], sys.argv[2:]; srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Files); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME') or ('/opt/pw-browsers/chromium' if os.path.exists('/opt/pw-browsers/chromium') else None), args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    g = b.new_page(viewport={'width': 300, 'height': 200}); g.on('pageerror', lambda e: print('ERROR', e)); g.add_init_script(STILL); g.add_init_script("localStorage.setItem('slipway-6', %s)" % json.dumps(open(saves[0]).read()))   # the land is made as the page opens, so every save given has to be on the same river as the first
    g.goto(f'http://127.0.0.1:{srv.server_address[1]}/'); g.wait_for_function('window.SLIPWAY&&SLIPWAY.W3.ready(3)&&SLIPWAY.W3.ready(16)', timeout=90000)
    for f in saves:
        g.evaluate('()=>{window.halt=0}'); g.evaluate("S=>{const {G}=SLIPWAY;G.load(G.upgrade(S));document.getElementById('go')?.click()}", json.load(open(f))); g.wait_for_timeout(4500); g.evaluate('()=>{window.halt=1}'); g.wait_for_timeout(300); print(os.path.basename(f))
        if kind == 'hang':
            many = {}
            for k, c, l in g.evaluate(HANG)[1]: many.setdefault(k.split('#')[0], []).append((c, l))
            for k, v in many.items(): print('  ', k, len(v), v[0][0], json.dumps(v[0][1])[:300])
        elif kind == 'in':
            for k, v in sorted(g.evaluate(IN, [1, '^(vessel|people|man|body)'])[1].items(), key=lambda q: -q[1]['n'])[:45]: print('  ', k, v['n'], v['w'], v['r'], v['at'])
        else:
            for k, v in sorted(g.evaluate(AFLOAT, [1, 3])[1].items(), key=lambda q: -q[1]['n']): print('  ', k, v['n'], v['at'])
    b.close()
