"""Tiling surface textures and a sky, all generated. <name>.jpg is colour, <name>_n.jpg is the matching normal map.
python3 tools/textures.py slate concrete   makes only those"""
import numpy as np, os, cv2, sys
from PIL import Image
from scipy.ndimage import gaussian_filter as gf, map_coordinates
R=np.random.default_rng(3);N=512;out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/tex');os.makedirs(out,exist_ok=True)
Y,X=np.mgrid[0:N,0:N]
def fbm(n=N,o=6,b=4,m=None):
    z=np.zeros((n,m or n))
    for i in range(o):
        g=R.standard_normal((min(n,b*2**i),min(m or n,b*2**i*((m or n)//n))));k=[a/c for a,c in zip(z.shape,g.shape)]
        yy,xx=np.mgrid[0:z.shape[0],0:z.shape[1]];z+=map_coordinates(g,[yy/k[0],xx/k[1]],order=3,mode='grid-wrap')/1.9**i
    return (z-z.min())/(z.max()-z.min())
def brush(a,r=4,k=2):
    """a painter's brush (Kuwahara): every spot takes the mean of whichever neighbouring patch is calmest, so noise turns into strokes with clean edges"""
    a=np.clip(a.astype('f4'),0,1);f=(cv2.getRotationMatrix2D((0,0),0,1));B=lambda z:cv2.blur(z,(r+1,r+1),borderType=cv2.BORDER_REPLICATE)
    for _ in range(k):
        p=2*r+4;z=np.pad(a,((p,p),(p,p),(0,0)),'wrap');g=z.mean(-1);M=B(z);V=B(g*g)-B(g)**2;best=None
        for dy,dx in((-1,-1),(-1,1),(1,-1),(1,1),(0,-1.4),(0,1.4),(-1.4,0),(1.4,0)):
            sh=(int(round(-dy*r/2)),int(round(-dx*r/2)));m=np.roll(M,sh,(0,1));v=np.roll(V,sh,(0,1))
            if best is None:best=(m.copy(),v.copy())
            else:w=v<best[1];best[0][w]=m[w];best[1][w]=v[w]
        a=best[0][p:-p,p:-p]
    return a
def save(name,rgb,h=None,s=2.,q=88,paint=3):
    if sys.argv[1:] and name not in sys.argv[1:]+['water']:return
    if paint:rgb=brush(np.asarray(rgb),paint)
    Image.fromarray(np.clip(rgb*255,0,255).astype('u1')).save(f'{out}/{name}.jpg',quality=q)
    if h is not None:
        dx=(np.roll(h,-1,1)-np.roll(h,1,1))*s*N/64;dy=(np.roll(h,-1,0)-np.roll(h,1,0))*s*N/64;l=np.sqrt(dx**2+dy**2+1)
        Image.fromarray(np.clip(np.stack([-dx/l,dy/l,1/l],-1)*127.5+127.5,0,255).astype('u1')).save(f'{out}/{name}_n.jpg',quality=88)
C=lambda *c:np.array(c)[None,None]
def bricks(nx,ny,mort,off=.5):
    r=Y*ny//N;x=(X*nx/N+(r%2)*off);c=np.floor(x)%nx;fx=(x%1)*N/nx;fy=(Y*ny/N%1)*N/ny
    d=np.minimum(np.minimum(fx,N/nx-fx),np.minimum(fy,N/ny-fy));e=np.clip((d-mort)/2,0,1);v=R.random((ny,nx))[r.astype(int),c.astype(int)];return e,v
n1,n2,n3=fbm(),fbm(o=7,b=16),fbm(o=5,b=3)
# brick, 2 m tile
e,v=bricks(8,26,1.3);b=C(.50,.25,.18)*(1+(v[...,None]-.5)*.55)+C(.05,.03,.02)*(n2[...,None]-.5)*3;b=b*(.82+.3*n1[...,None]);m=C(.56,.52,.46)*(.8+.3*n2[...,None])
save('brick',b*e[...,None]+m*(1-e[...,None]),gf(e,.7,mode='wrap')*.6+n2*.25,1.3)
# corrugated iron, 1.6 m tile
w=np.sin(X*2*np.pi*20/N);st1=gf(R.random((1,N)),(0,3),mode='wrap');st1=(st1-st1.min())/(st1.max()-st1.min());fall=np.abs((Y/N*2)%1-.0)
ru=np.clip((np.repeat(st1,N,0)*1.1+n1*.5-.95)*3,0,1)*np.clip(1.15-fall*1.25,0,1);lap=np.clip(1-np.abs((Y/N*2)%1-.02)*40,0,1);ru=ru[...,None]
save('corr',(C(.74,.75,.74)*(.84+.15*w[...,None])*(.93+.14*n3[...,None]))*(1-ru*.45)*(1-.35*lap[...,None])+C(.5,.32,.2)*ru*.42,w*.5+lap*.4,1.6)
# slates, 2 m tile. From far off a roof should read as rows, so slates hardly differ from each other and the shadow under each row does the work
e,v=bricks(8,8,1.0);Q=np.random.default_rng(11);ro=(Y*10//N).astype(int);co=np.floor((X*10/N+(ro%2)*.5)%10).astype(int);sh=Y*10/N%1;v=Q.random((10,10))[ro,co];hue=Q.random((10,10))[ro,co]
gx=(X*10/N+(ro%2)*.5)%1;gap=np.clip((np.minimum(gx,1-gx)*N/10-.4)/1.2,0,1);und=np.clip((1-sh)/.16,0,1)
save('slate',C(.30,.32,.355)*(.93+.13*v[...,None])*(1+(hue[...,None]>.86)*C(.10,.0,.04)-(hue[...,None]<.1)*C(.06,-.02,.03))*(.95+.1*n2[...,None])*(.8+.2*gap[...,None])*(.62+.38*und[...,None]),sh*.7+gap*.12+n2*.06,1.5,paint=2)
def wood(k,base):
    i=(Y*k//N).astype(int);v=R.random(k)[i];s=(X+v*900)%N;gr=map_coordinates(fbm(o=6,b=6),[(Y*5.)%N,s*.5],order=1,mode='grid-wrap');f=(Y*k/N%1)*N/k;e=np.clip((np.minimum(f,N/k-f)-.8)/1.6,0,1)
    return C(*base)*(.72+.4*v[...,None]*.6+.5*(gr[...,None]-.3))*(.4+.6*e[...,None]),e*.5+gr*.35
c,h=wood(10,(.84,.74,.62));save('plank',c,h,1.2);c,h=wood(8,(.42,.33,.26));save('planks',c*(.8+.4*n1[...,None]),h,1.2)
e,v=bricks(4,6,1.6,.5);w2=R.random((6,4))[(Y*6//N).astype(int),np.floor(X*4/N+((Y*6//N)%2)*.5).astype(int)%4]
save('concrete',C(.60,.575,.53)*(.86+.2*v[...,None])*(.93+.14*n2[...,None])*(.68+.32*gf(e,1.2,mode='wrap')[...,None])*(1+(w2[...,None]-.5)*C(.05,.0,-.06)),e*.5+n2*.12,.9)
e,v=bricks(10,14,2.0);e=gf(e,2.2,mode='wrap');save('cobble',C(.42,.41,.39)*(.65+.6*v[...,None])*(.75+.4*n2[...,None])*(.3+.7*e[...,None]),e*1.1+n2*.15,1.8)
# grass starts from a photograph: ambientCG Grass001, CC0
src=os.path.join(os.path.dirname(os.path.abspath(__file__)),'src/');g=cv2.resize(cv2.imread(src+'grass_ambientcg.jpg'),(768,768),interpolation=cv2.INTER_AREA)[...,::-1]/255.;Image.fromarray((brush(g,4)*255).astype('u1')).save(out+'/grass.jpg',quality=88)
cv2.imwrite(out+'/grass_n.jpg',cv2.resize(cv2.imread(src+'grass_ambientcg_n.jpg'),(512,512),interpolation=cv2.INTER_AREA),[1,84])
wet=np.clip((.46-n1)*7,0,1);save('mud',C(.31,.21,.13)*(.6+.7*n2[...,None])*(1-.45*wet[...,None]),n2*.8*(1-wet)+n1*.6,2.4)
save('cinder',C(.27,.25,.24)*(.4+1.1*fbm(o=8,b=48)[...,None]),fbm(o=8,b=48),2.)
st=np.clip((n3-.45)*2.2,0,1)[...,None]
# lime plaster, brushed on
trow=map_coordinates(fbm(o=6,b=10),[Y*.7%N,X*2.2%N],order=1,mode='grid-wrap');save('wash',C(.86,.845,.80)*(.9+.12*n1[...,None]+.1*(trow[...,None]-.5))*(1-.05*st),trow*.4+n2*.15,.7,paint=4)
e,v=bricks(3,5,.9,.33);rv=((X*3/N%1*18%1-.5)**2+((Y*5/N%1-.06)*9)**2<.16)|((X*3/N%1*18%1-.5)**2+((Y*5/N%1-.94)*9)**2<.16)
save('steel',C(.78,.78,.77)*(.88+.12*v[...,None])*(.8+.3*n2[...,None])*(.72+.28*e[...,None])*(1-.12*st),e*.35+rv*.3+n2*.06,1.1)
save('rust',C(.5,.29,.18)*(.6+.6*n2[...,None]+.3*n1[...,None]),n2,1.)
a=fbm(o=7,b=5);save('water',np.zeros((8,8,3)),a*1.0+fbm(o=5,b=14)*.35,2.2,paint=0);os.remove(out+'/water.jpg')
# house fronts: 4.4 m by 2.9 m of brick with one sash window, and the same with only the glow
B0=np.asarray(Image.open(out+'/brick.jpg')).astype(float)/255;br=np.roll(B0,40,1);ix=np.minimum((X*4.4/2).astype(int)%N,N-1);iy=(Y*2.9/2).astype(int)%N;hs=br[iy,ix]
ux=X/N*4.4;uy=(1-Y/N)*2.9
def rect(x0,x1,y0,y1):return(ux>x0)&(ux<x1)&(uy>y0)&(uy<y1)
hs[rect(1.35,3.05,.72,.86)]=(.80,.77,.70);hs[rect(1.4,3.0,2.3,2.5)]=(.74,.70,.62);fr=rect(1.5,2.9,.86,2.3);hs[fr]=(.93,.92,.88);gl=fr&~rect(0,1.58,0,9)&~rect(2.82,9,0,9)&~rect(2.17,2.23,0,9)&~rect(0,9,1.54,1.62)&~rect(0,9,.86,.94)&~rect(0,9,2.22,2.3)
hs[gl]=(.13,.17,.20);sh=gl&(uy>1.62)&(ux+uy*.4<2.75);hs[sh]=(.27,.33,.37);cu=gl&((ux<1.74)|(ux>2.66));hs[cu]=(.55,.52,.46);save('house',hs,paint=2)
em=np.zeros((N,N,3));em[gl]=(1,.72,.36);em[cu]=(.7,.4,.18);save('house_e',np.stack([gf(em[...,i],1.2) for i in range(3)],-1))
