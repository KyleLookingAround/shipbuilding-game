"""Birkenhead's real shape, bent into our own harbour. Map (c) OpenStreetMap contributors, ODbL; heights from the public Terrain Tiles set.
Writes place.json (coast, buildings, trees, terrain) and tex/land.jpg. World: +z inland (WSW), +x along the shore to the SSE, metres."""
import cv2,numpy as np,json,base64,math,os;os.chdir(os.path.dirname(os.path.abspath(__file__)))
from scipy.ndimage import gaussian_filter,map_coordinates,distance_transform_edt as edt
_t=open('../src/layout.js').read();LAY=json.loads(_t[_t.index('/*json*/')+8:_t.index('/*end*/')])   # our own site plan
M=cv2.imread('map/mosaic.png');H,W=M.shape[:2];S=.7953;MPP=156543.03*math.cos(math.radians(53.387))/65536/S
F=M.astype(int);near=lambda b,g,r,t:(np.abs(F-[b,g,r]).max(2)<=t);K=lambda n:np.ones((n,n),'u1')
hid=F.sum(2)==0
wat=(near(223,211,170,14)|((F[...,0]>F[...,2]+25)&(F[...,0]>140)&(np.abs(F[...,1]-F[...,2])<60)&(F[...,1]>120)&(F[...,2]<185))).astype('u1')
wat=cv2.morphologyEx(cv2.morphologyEx(wat,cv2.MORPH_CLOSE,K(7)),cv2.MORPH_OPEN,K(5))
n,l,st,_=cv2.connectedComponentsWithStats(wat);wat=np.isin(l,[i for i in range(1,n) if st[i,4]>900]).astype('u1')
n,l,st,_=cv2.connectedComponentsWithStats(1-wat);wat=1-np.isin(l,[i for i in range(1,n) if st[i,4]>9000]).astype('u1')
# frame: fit the shore near the old slipways
C=np.array([823.,872.]);ys=np.arange(840,915);xs=np.array([np.where(wat[y,700:])[0][0]+700 for y in ys]);a=np.polyfit(ys,xs,1);X=np.array([a[0],1.]);X/=np.linalg.norm(X);Z=np.array([-X[1],X[0]]);
O=np.array([np.polyval(a,C[1]),C[1]])+Z*(43/MPP)
w2p=lambda x,z:(O[0]+(X[0]*x+Z[0]*z)/MPP,O[1]+(X[1]*x+Z[1]*z)/MPP);p2w=lambda p:((np.asarray(p,float)-O)@X*MPP,(np.asarray(p,float)-O)@Z*MPP)
print('origin',O,'axis',X,'mpp',MPP)
# our own yard: solid ground from the quay back, the dry dock and its cut to the river
yy,xx=np.mgrid[0:H,0:W];wx,wz=p2w(np.stack([xx,yy],-1).reshape(-1,2));wx=wx.reshape(H,W);wz=wz.reshape(H,W)
poly=lambda P,m=0:(lambda a:(cv2.fillPoly(a,[np.round(np.array([w2p(x,z) for x,z in P])*16).astype(int)],1,shift=4),a)[1])(np.zeros((H,W),'u1'))>0
c0,z0,c1,z1=LAY['clear'];clear=(wx>c0)&(wx<c1)&(wz>z0)&(wz<z1);land=poly(LAY['land']);wat[(wx>-235)&(wx<c1)&(wz>-43)&(wz<z1)&(wz>0)]=0;wat[(wx>-165)&(wx<c1+60)&(wz<-43)&(wz>-260)]=1;wat[land]=0
isl=np.hypot((wx+330)/1.5,wz+560)<62+9*np.sin(np.arctan2(wz+560,wx+330)*5);wat[isl]=0;mole=0
box=clear
# heights
E=np.zeros((512,512));
for i in(0,1):
    for j in(0,1):e=cv2.imread(f'map/e{i}{j}.png').astype(float);E[j*256:j*256+256,i*256:i*256+256]=e[...,2]*256+e[...,1]+e[...,0]/256-32768
lon2=lambda L:(L+180)/360*4096*256;lat2=lambda L:(1-math.asinh(math.tan(math.radians(L)))/math.pi)/2*4096*256
ex=(xx-763.5)/S/16+lon2(-3.008)-2013*256;ey=(yy-(340+590))/S/16+lat2(53.3825)-1326*256
h=map_coordinates(gaussian_filter(np.maximum(E,4),1.4),[ey,ex],order=1,mode='nearest');h0=np.median(h[box&(wat==0)]);print('yard level',h0,'range',h.min(),h.max())
h=np.maximum(0,h-h0-1.5)*1.9;dw=edt(wat==0)*MPP;h*=np.clip((dw-20)/90,0,1);r=np.hypot(np.maximum(0,np.maximum(-150-wx,wx-250)),np.maximum(0,wz-140));h*=np.clip((r-10)/150,0,1)**1.3
h+=34*np.exp(-(((wx+20)/330)**2+((wz-420)/170)**2))*np.clip((wz-150)/160,0,1)**1.5   # a hill of our own behind the village
h[isl]=(7*np.clip(1-np.hypot((wx+330)/1.5,wz+560)/62,0,1)**.6)[isl]
# coast lines
wm=cv2.GaussianBlur(wat*255,(5,5),1);cs,_=cv2.findContours((wm<128).astype('u1'),cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);coast=[]
for c in cs:
    if len(c)<40:continue
    c=cv2.approxPolyDP(c,1.3,True)[:,0,:];x,z=p2w(c);edge=(c[:,0]<2)|(c[:,1]<2)|(c[:,0]>W-3)|(c[:,1]>H-3);coast.append(dict(p=[round(float(v),1) for q in zip(x,z) for v in q],e=[int(v) for v in edge]))
print('coast',len(coast),sum(len(c['e']) for c in coast))
# buildings
b=near(201,208,217,17)&(F[...,2]>F[...,0]+5);b=b.astype('u1');b=b.astype('u1');b[wat>0]=0;b[clear]=0
cs,_=cv2.findContours(b,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE);B=[]
rng=np.random.default_rng(1)
for c in cs:
    A=cv2.contourArea(c)
    if A<5:continue
    (cx,cy),(w,d),an=cv2.minAreaRect(c);w+=1.2;d+=1.2;x,z=p2w((cx,cy));x,z=float(x),float(z);fill=A/max(1,w*d);m2=A*MPP**2
    if min(w,d)<2.2 or fill<.4 or abs(x)>1500 or z<-3000:continue
    if w<d:w,d,an=d,w,an+90
    v=np.array([math.cos(math.radians(an)),math.sin(math.radians(an))]);ang=math.atan2(v@Z,v@X);k=1 if m2>1500 else 0
    if fill<.68:d*=fill/.75
    ht=(7+min(9,m2/1600)) if k else 5.4+rng.random()*1.2+(3 if m2>500 else 0)
    gy=float(h[min(H-1,max(0,int(cy))),min(W-1,max(0,int(cx)))]);B.append([round(x,1),round(z,1),round(w*MPP,1),round(d*MPP,1),round(-ang,3),k,round(ht,1),round(gy,1)])
print('buildings',len(B),'big',sum(q[5] for q in B))
# ground colours
Mm=cv2.medianBlur(M,5);G=Mm.astype(int);R,Gn,Bl=G[...,2],G[...,1],G[...,0];L=G.mean(2)
col=np.zeros((H,W,3));col[:]=(122,118,104)
green=(Gn>R+4)&(Gn>Bl+8);dirt=(abs(R-Gn)<14)&(R>Bl+14)&(L<205)&~green;road=(L>243)|((R>Gn+45)&(R>190))|((R>225)&(Bl<175)&(Gn>170)&~green);ind=(R>Gn+6)&(Bl>Gn+4)&(L>205);res=(abs(R-Bl)<9)&(L<232)&(L>205)&~green
noise=gaussian_filter(rng.standard_normal((H,W)),3);noise/=noise.std();n2=gaussian_filter(rng.standard_normal((H,W)),1);n2/=n2.std()
col[res]=(118,117,96);gard=res&(n2>.1);col[gard]=(96,118,62);col[green]=(98,124,58);col[green&(noise>.5)]=(82,108,48);col[dirt]=(118,102,76);col[ind]=(128,124,116);col[road]=(104,101,96);col[b>0]=(98,94,90);col[clear&(wat==0)&(wz>90)]=(96,116,62);col[(wat>0)]=(92,80,62)
col[(dw<9)&(wat==0)]=(126,120,108);col*=1+.06*noise[...,None]+.05*n2[...,None];col=cv2.GaussianBlur(col.astype('f4'),(3,3),.7)
TW=2048;TH=int(TW*H/W);cv2.imwrite('../assets/tex/land.jpg',cv2.resize(np.clip(col,0,255).astype('u1'),(TW,TH),interpolation=cv2.INTER_AREA)[...,::-1],[1,84])
# our own streets: terraces wherever the map is plain housing
occ=cv2.dilate((b>0).astype('u1'),K(5));rd=cv2.dilate(road.astype('u1'),K(3));N=0
def rot(x,z):return .35*math.sin(x*.0021+1)+.3*math.sin(z*.0027)
for gz_ in np.arange(-2900,1400,21.):
    for gx_ in np.arange(-1250,1000,33.):
        x=gx_+rng.normal(0,1.5);z=gz_+rng.normal(0,1);t=rot(x,z);x,z=x*math.cos(t)-z*math.sin(t)*.0+0,z
        if c0-12<x<c1+12 and z0<z<z1+12:continue
        w=float(rng.choice([16,22,27]));P=[w2p(x+u*math.cos(t)-v*math.sin(t),z+u*math.sin(t)+v*math.cos(t)) for u in(-w/2,0,w/2) for v in(-4,4)]
        if any(not(3<q[0]<W-3 and 3<q[1]<H-3) for q in P):continue
        I=[(int(q[1]),int(q[0])) for q in P]
        if any(wat[i] or occ[i] for i in I) or sum(bool(green[i] or dirt[i] or ind[i]) for i in I)>1 or sum(road[i] for i in I)>2 or dw[I[2]]<14:continue
        i=I[2];B.append([round(x,1),round(z,1),w,8.2,round(-t,3),0,round(5.6+rng.random(),1),round(float(h[i]),1)]);N+=1
        for i in I:occ[max(0,i[0]-3):i[0]+4,max(0,i[1]-3):i[1]+4]=1
print('streets added',N)
# trees where the map is green
gy,gx=np.where(green&(dw>8)&~box);i=rng.choice(len(gy),1500,replace=False);T=[]
for q in i:
    x,z=p2w((gx[q],gy[q]))
    if -1300<x<1300 and z>-1900 or rng.random()<.2:T.append([round(float(x),1),round(float(z),1),round(float(h[gy[q],gx[q]]),1)])
T=T[:900]
# terrain grid, finer round the yard
NX,NZ=250,250;ax=lambda n,lo,hi,c,p:np.array([c+(hi-c)*t**p if t>0 else c-(c-lo)*(-t)**p for t in np.linspace(-1,1,n)]);gx=ax(NX,-2600,2600,0,1.75);gz=ax(NZ,-4200,2600,20,1.8)
px,py=w2p(*np.meshgrid(gx,gz));cx=np.clip(px,0,W-1);cy=np.clip(py,0,H-1)
sd=(edt(wat==0)-edt(wat>0))*MPP;s=map_coordinates(sd,[cy,cx],order=1);hh=map_coordinates(h,[cy,cx],order=1);shore=np.maximum(-9,-2.3+s*.085);out=np.where(s>0,-.18+hh,shore)
gxx,gzz=np.meshgrid(gx,gz);out[(np.abs(gxx-60)<280)&(s<=0)&(gzz<-30)&(gzz>-300)]=-9
# under our own paving the ground drops away, so the creek and the dock can be cut through it
ld=edt(cv2.copyMakeBorder((land&(wz<200)).astype('u1'),0,0,0,0,cv2.BORDER_CONSTANT))*MPP;inl=map_coordinates(ld,[cy,cx],order=1);out[(inl>16)&(gzz<150)]=-14;out[(inl>2)&(gzz<-20)]=-14
q=np.round((out+20)*200).astype('<u2');uv=dict(o=[float(O[0]/W),float(O[1]/H)],X=[float(X[0]/MPP/W),float(X[1]/MPP/H)],Z=[float(Z[0]/MPP/W),float(Z[1]/MPP/H)])
json.dump(dict(coast=coast,b=B,t=T,gx=[round(float(v),1) for v in gx],gz=[round(float(v),1) for v in gz],h=base64.b64encode(q.tobytes()).decode(),uv=uv),open('../assets/place.json','w'),separators=(',',':'))
import os;print('KB',os.path.getsize('../assets/place.json')//1024,os.path.getsize('../assets/tex/land.jpg')//1024)
D=col.astype('u1')[...,::-1].copy()
for q in B:
    c=w2p(q[0],q[1]);t=-q[4];u=(X*math.cos(t)+Z*math.sin(t))*q[2]/2/MPP;v=(-X*math.sin(t)+Z*math.cos(t))*q[3]/2/MPP;cv2.polylines(D,[np.array([c+u+v,c+u-v,c-u-v,c-u+v]).astype(int)],True,(0,0,255) if q[5] else (255,255,255),1)
for c in coast:
    P=np.array(c['p']).reshape(-1,2);cv2.polylines(D,[np.array([w2p(*q) for q in P]).astype(int)],True,(0,255,255),1)
P=[w2p(*q) for q in LAY['land']];cv2.polylines(D,[np.array(P).astype(int)],True,(255,0,255),2);cv2.imwrite('map/debug.png',D[330:1271,300:1500])
