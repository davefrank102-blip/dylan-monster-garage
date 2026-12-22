import cv2, numpy as np
import os; R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','public','art','')
im=cv2.imread(R+'portrait-dylan.webp')            # 384
S=2; big=cv2.resize(im,None,fx=S,fy=S,interpolation=cv2.INTER_LANCZOS4)
H,W=big.shape[:2]
m=np.full((H,W),cv2.GC_BGD,np.uint8)
def P(pts,v): cv2.fillPoly(m,[np.array(pts,np.int32)*S],v)
# probable region: generous head + scarf outline
P([(64,100),(75,75),(90,40),(118,18),(170,6),(200,0),(240,0),(275,18),(300,50),(320,64),(318,120),(308,160),(300,195),(285,222),(300,240),(304,275),(296,330),(302,384),(236,384),(236,345),(215,345),(180,335),(150,320),(130,290),(114,270),(118,245),(128,222),(105,205),(95,180),(76,150)],cv2.GC_PR_BGD)
P([(76,95),(95,55),(125,30),(175,18),(235,14),(270,35),(295,65),(306,100),(300,150),(290,190),(276,215),(294,245),(292,280),(290,325),(296,384),(243,384),(243,335),(215,336),(185,325),(155,300),(125,270),(126,240),(140,222),(110,200),(98,170),(82,140)],cv2.GC_PR_FGD)
# certain
P([(92,95),(110,65),(140,45),(190,35),(240,38),(270,60),(290,95),(288,140),(278,180),(270,215),(285,250),(280,280),(270,300),(285,340),(288,380),(250,380),(250,330),(220,330),(190,310),(160,290),(132,265),(140,235),(150,225),(135,205),(112,190),(104,175),(92,140)],cv2.GC_FGD)
bg=np.zeros((1,65)); fg=np.zeros((1,65))
cv2.grabCut(big,m,None,bg,fg,8,cv2.GC_INIT_WITH_MASK)
a=((m==1)|(m==3)).astype(np.uint8)
n,l,st,_=cv2.connectedComponentsWithStats(a); a=(l==1+np.argmax(st[1:,4])).astype(np.uint8)
inv=1-a; n,l,st,_=cv2.connectedComponentsWithStats(inv)
for i in range(1,n):
    if st[i,4]<4000: a[l==i]=1
af=cv2.GaussianBlur(a.astype(np.float32),(0,0),1.3); af=np.clip((af-.35)/.5,0,1)
rgba=np.dstack([big,(af*255).astype(np.uint8)])
cv2.imwrite('art/head_raw.png',rgba)
chk=np.full((H,W,3),(140,120,110),np.uint8).astype(np.float32); A=af[...,None]
cv2.imwrite('head_chk.png',(chk*(1-A)+big*A).astype(np.uint8))
