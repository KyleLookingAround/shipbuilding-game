"""The sky is a real one: "Immenstadter Horn" from Poly Haven (CC0). Everything above the trees is stretched down to the horizon.
python3 tools/sky.py immenstadter_horn_1k.hdr"""
import cv2,numpy as np,sys,os
i=cv2.imread(sys.argv[1],-1);H,W=i.shape[:2];t=np.clip(i*(.40/np.median(i[:200])),0,None);t=t/(1+t*.5);t=np.clip(t,0,1)**(1/2.2)
h,w=1024,2048;yy,xx=np.mgrid[0:h,0:w].astype('f4');el=np.clip(1-yy/(h/2),0,1);src=(1-(.38+.62*el**1.15))*H/2
o=cv2.remap(t.astype('f4'),(xx*W/w).astype('f4'),src.astype('f4'),cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP);o[:,:]=np.where((xx>w-24)[...,None],o*(1-(xx-(w-24))/24)[...,None]+o[:,:1]*((xx-(w-24))/24)[...,None],o)
hz=o[int(h*.47):int(h*.5)].mean((0,1));k=np.clip(1-el/.22,0,1)[...,None]**1.5;o=o*(1-k*.85)+hz*k*.85;o[h//2:]=hz*.62
cv2.imwrite(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/tex/sky.jpg'),np.clip(o*255,0,255).astype('u1'),[1,88])
