import cv2,numpy as np
import os; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','art','')
g=cv2.imread(R+'bg-garage-floor.webp'); H,W=g.shape[:2]; X=lambda p:int(p*W/100); Y=lambda p:int(p*H/100)
src=g.copy()
fill=g.copy()
strip=src[Y(83):Y(99),X(40):X(99)]; strip=cv2.resize(strip,(strip.shape[1],int(strip.shape[0]*.8)),interpolation=cv2.INTER_AREA)
tile=np.vstack([strip[::-1],strip,strip[::-1]]); th=Y(84)-Y(48)
t=tile[:th]; t=np.hstack([t,t[:,::-1]]); fill[Y(48):Y(48)+t.shape[0],X(50):X(96)]=t[:,30:30+X(96)-X(50)]
# far left foot of the gate: flipped, smaller copy of the near right foot
foot=cv2.flip(src[Y(57):Y(76),X(91.6):X(99.6)],1); foot=cv2.resize(foot,None,fx=.72,fy=.72,interpolation=cv2.INTER_AREA)
m=np.zeros((H,W),np.uint8)
cv2.fillPoly(m,[np.array([(57,69),(58,63),(61,58),(66,56),(69,51),(73,50),(78,50.5),(82.5,54),(84.4,59),(86,64),(89,67),(90,73),(88,79),(82,82),(74,82),(66,79),(60,79.5),(57.3,75)])*[W/100,H/100]],255) if False else cv2.fillPoly(m,[np.round(np.array([(57,69),(58,63),(61,58),(66,56),(69,51),(73,50),(78,50.5),(82.5,54),(84.4,59),(86,64),(89,67),(90,73),(88,79),(82,82),(74,82),(66,79),(60,79.5),(57.3,75)])*[W/100,H/100]).astype(np.int32)],255)
m=cv2.dilate(m,np.ones((23,23),np.uint8)); 
# match low-frequency light between patch and surroundings, then feather
mm=(m>0)
def low(im,valid):
    v=valid.astype(np.float32); s=cv2.GaussianBlur(im.astype(np.float32)*v[...,None],(0,0),42); n=cv2.GaussianBlur(v,(0,0),42); return s/np.maximum(n,1e-3)[...,None]
valid=~mm; valid[:Y(50)]=False
target=low(g,valid); have=low(fill,mm); gain=np.clip(target/np.maximum(have,1),.45,2.6)
pf=(fill*gain).clip(0,255)
a=cv2.GaussianBlur(m,(0,0),5)[...,None]/255.; out=(g*(1-a)+pf*a).astype(np.uint8)
fh,fw=foot.shape[:2]; fx,fy=X(80.2),Y(55.5); fm=np.zeros((fh,fw),np.uint8); gray=foot.max(2)
cv2.fillPoly(fm,[np.round(np.array([(.28,0),(.62,0),(.66,.3),(.8,.42),(.95,.7),(.98,.97),(.05,.97),(.02,.8),(.2,.6)])*[fw,fh]).astype(np.int32)],255); fm=cv2.GaussianBlur(fm,(0,0),1.2)[...,None]/255.
r=out[fy:fy+fh,fx:fx+fw]; out[fy:fy+fh,fx:fx+fw]=(r*(1-fm)+foot*fm).astype(np.uint8)
cv2.imwrite(R+'bg-garage-open.webp',out,[cv2.IMWRITE_WEBP_QUALITY,88]); cv2.imwrite('g_chk.png',out[Y(30):,X(35):])
