"""Tiling surface textures and a sky, all generated. <name>.jpg is colour, <name>_n.jpg is the matching normal map."""
import numpy as np, os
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
def save(name,rgb,h=None,s=2.,q=86):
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
w=np.sin(X*2*np.pi*20/N);ru=np.clip((n1*.6+n3*.6-.62)*4,0,1)[...,None]
save('corr',(C(.72,.74,.74)*(.86+.1*w[...,None]+.12*n2[...,None]))*(1-ru*.6)+C(.44,.26,.16)*ru*.6,w*.5+n2*.1,1.6)
e,v=bricks(8,8,1.0);sh=(Y*8/N%1);save('slate',C(.27,.29,.33)*(.75+.5*v[...,None])*(.8+.4*n2[...,None])*(.55+.45*e[...,None]),sh*.6+e*.3+n2*.15,1.4)
def wood(k,base):
    i=(Y*k//N).astype(int);v=R.random(k)[i];s=(X+v*900)%N;gr=map_coordinates(fbm(o=6,b=6),[(Y*5.)%N,s*.5],order=1,mode='grid-wrap');f=(Y*k/N%1)*N/k;e=np.clip((np.minimum(f,N/k-f)-.8)/1.6,0,1)
    return C(*base)*(.72+.4*v[...,None]*.6+.5*(gr[...,None]-.3))*(.4+.6*e[...,None]),e*.5+gr*.35
c,h=wood(10,(.84,.74,.62));save('plank',c,h,1.2);c,h=wood(8,(.42,.33,.26));save('planks',c*(.8+.4*n1[...,None]),h,1.2)
j=np.minimum(np.minimum(X%256,256-X%256),np.minimum(Y%256,256-Y%256));jt=np.clip(j/2.5,0,1);st=np.clip((n3-.45)*2.2,0,1)[...,None]
save('concrete',C(.58,.56,.52)*(.78+.3*n2[...,None]+.12*n1[...,None])*(1-.28*st)*(.6+.4*jt[...,None]),jt*.4+n2*.3,1.)
e,v=bricks(10,14,2.0);e=gf(e,2.2,mode='wrap');save('cobble',C(.42,.41,.39)*(.65+.6*v[...,None])*(.75+.4*n2[...,None])*(.3+.7*e[...,None]),e*1.1+n2*.15,1.8)
g=fbm(o=8,b=24);save('grass',(C(.25,.33,.12)*(.6+.8*g[...,None])*(1-.35*n3[...,None])+C(.42,.38,.18)*np.clip(n1-.5,0,1)[...,None]*.7),g,1.6)
wet=np.clip((.46-n1)*7,0,1);save('mud',C(.31,.21,.13)*(.6+.7*n2[...,None])*(1-.45*wet[...,None]),n2*.8*(1-wet)+n1*.6,2.4)
save('cinder',C(.27,.25,.24)*(.4+1.1*fbm(o=8,b=48)[...,None]),fbm(o=8,b=48),2.)
e,v=bricks(3,5,.9,.33);rv=((X*3/N%1*18%1-.5)**2+((Y*5/N%1-.06)*9)**2<.16)|((X*3/N%1*18%1-.5)**2+((Y*5/N%1-.94)*9)**2<.16)
save('steel',C(.78,.78,.77)*(.88+.12*v[...,None])*(.8+.3*n2[...,None])*(.72+.28*e[...,None])*(1-.12*st),e*.35+rv*.3+n2*.06,1.1)
save('rust',C(.5,.29,.18)*(.6+.6*n2[...,None]+.3*n1[...,None]),n2,1.)
a=fbm(o=7,b=5);save('water',np.zeros((8,8,3)),a*1.0+fbm(o=5,b=14)*.35,2.2);os.remove(out+'/water.jpg')
# house fronts: 4.4 m by 2.9 m of brick with one sash window, and the same with only the glow
B0=np.asarray(Image.open(out+'/brick.jpg')).astype(float)/255;br=np.roll(B0,40,1);ix=np.minimum((X*4.4/2).astype(int)%N,N-1);iy=(Y*2.9/2).astype(int)%N;hs=br[iy,ix]
ux=X/N*4.4;uy=(1-Y/N)*2.9
def rect(x0,x1,y0,y1):return(ux>x0)&(ux<x1)&(uy>y0)&(uy<y1)
hs[rect(1.35,3.05,.72,.86)]=(.80,.77,.70);hs[rect(1.4,3.0,2.3,2.5)]=(.74,.70,.62);fr=rect(1.5,2.9,.86,2.3);hs[fr]=(.93,.92,.88);gl=fr&~rect(0,1.58,0,9)&~rect(2.82,9,0,9)&~rect(2.17,2.23,0,9)&~rect(0,9,1.54,1.62)&~rect(0,9,.86,.94)&~rect(0,9,2.22,2.3)
hs[gl]=(.13,.17,.20);sh=gl&(uy>1.62)&(ux+uy*.4<2.75);hs[sh]=(.27,.33,.37);cu=gl&((ux<1.74)|(ux>2.66));hs[cu]=(.55,.52,.46);save('house',hs)
em=np.zeros((N,N,3));em[gl]=(1,.72,.36);em[cu]=(.7,.4,.18);save('house_e',np.stack([gf(em[...,i],1.2) for i in range(3)],-1))
# sky: 2048 x 1024, cloud noise laid out on a flat layer so it recedes to the horizon
W,Hh=2048,1024;v,u=np.mgrid[0:Hh,0:W];el=(.5-v/Hh)*np.pi;az=u/W*2*np.pi;s=np.clip(np.sin(el),0,1)
sky=(1-s[...,None])**3.2;col=C(.20,.42,.72)*(1-sky)+C(.80,.86,.90)*sky
big=fbm(1024,8,5);k=1/np.maximum(s,.035);d=map_coordinates(big,[(np.cos(az)*k*70+300)%1024,(np.sin(az)*k*70+500)%1024],order=1,mode='grid-wrap')
d2=map_coordinates(big,[(np.cos(az)*k*70+306)%1024,(np.sin(az)*k*70+508)%1024],order=1,mode='grid-wrap')
al=np.clip((d-.53)*4.2,0,1)*np.clip(s*9,0,1);lit=np.clip(.86+(d-d2)*5,.55,1.05)
col=col*(1-al[...,None]*.92)+C(1,.985,.96)*lit[...,None]*al[...,None]*.92
sun=np.arccos(np.clip(np.sin(el)*np.sin(.86)+np.cos(el)*np.cos(.86)*np.cos(az-2.35),-1,1));col+=C(1,.93,.78)*(np.exp(-(sun/.16)**1.2)*.5)[...,None]
col[v>Hh/2]=(C(.44,.5,.5)*1.)[0,0];save('sky',col,q=88)
