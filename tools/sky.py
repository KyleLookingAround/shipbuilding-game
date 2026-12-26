"""The sky is a real one: "Immenstadter Horn" from Poly Haven (CC0). Everything above the trees is stretched down to the horizon, the last treetops are painted out,
and its colours are changed to a poster's: warm cream clouds on pale sea blue. The haze at the horizon is drawn by the game, in src/world.js.
python3 tools/sky.py immenstadter_horn_1k.hdr    or give it an old sky.jpg to change only the colours"""
import cv2,numpy as np,sys,os
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/tex/sky.jpg');h,w=1024,2048;yy,xx=np.mgrid[0:h,0:w].astype('f4');el=np.clip(1-yy/(h/2),0,1)
def stretch(f):
    i=cv2.imread(f,-1);H,W=i.shape[:2];t=np.clip(i*(.40/np.median(i[:200])),0,None);t=t/(1+t*.5);t=np.clip(t,0,1)**(1/2.2);src=(1-(.38+.62*el**1.15))*H/2
    o=cv2.remap(t.astype('f4'),(xx*W/w).astype('f4'),src.astype('f4'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP);o[:,:]=np.where((xx>w-24)[...,None],o*(1-(xx-(w-24))/24)[...,None]+o[:,:1]*((xx-(w-24))/24)[...,None],o)
    hz=o[int(h*.47):int(h*.5)].mean((0,1));k=np.clip(1-el/.22,0,1)[...,None]**1.5;return o*(1-k*.85)+hz*k*.85
def colour(o):
    top=(np.clip(o[:h//2],0,1)*255).astype('u1');g=top.astype('f4').mean(2);soft=cv2.GaussianBlur(g,(0,0),60);tree=((g<soft-28)&(yy[:h//2]>h*.39)).astype('u1');tree=cv2.dilate(tree,np.ones((25,25),'u1'));top=cv2.inpaint(top,tree,9,cv2.INPAINT_TELEA)
    l=np.clip((top.astype('f4').mean(2)/255-.38)/.62,0,1)[...,None];blue=np.array([198,178,132],'f4');cream=np.array([222,240,250],'f4');o=np.empty((h,w,3),'f4');o[:h//2]=blue+(cream-blue)*l**.8;o[h//2:]=(94,107,112);return o
f=sys.argv[1];o=colour(cv2.imread(f).astype('f4')/255 if f.endswith('.jpg') else stretch(f));cv2.imwrite(OUT,np.clip(o,0,255).astype('u1'),[1,88])
