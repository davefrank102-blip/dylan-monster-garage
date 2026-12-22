from riglib import *
S=2; rigs={}
def prep(n,pl=10,pt=8,pr=10,pb=2):
    z=load(f'sprites/char-{n}.webp'); z=cv2.copyMakeBorder(z,pt,pb,pl,pr,cv2.BORDER_CONSTANT,value=(0,0,0,0)); Z=up(z,S); H,W=Z.shape[:2]
    return Z,H,W,(lambda pts,soft=1.0: poly((H,W),pts,S,soft,pl,pt))
def circ(H,W,cx,cy,r,pl,pt,soft=1.2):
    m=np.zeros((H,W),np.uint8); cv2.circle(m,(int((cx+pl)*S),int((cy+pt)*S)),int(r*S),255,-1,cv2.LINE_AA); return cv2.GaussianBlur(m,(0,0),soft).astype(np.float32)/255
# ---------- Sparky
Z,H,W,P=prep('sparky')
head=P([(40,-6),(150,-6),(145,60),(136,84),(124,100),(112,118),(104,124),(86,104),(72,90),(66,82),(58,78),(52,62),(50,40)],.8)
armW=P([(26,168),(44,176),(60,176),(76,166),(82,152),(82,142),(104,142),(110,156),(104,170),(94,184),(98,196),(90,208),(76,216),(64,230),(60,244),(36,244),(36,222),(52,206),(44,202),(28,206),(12,196),(14,178)],.8)
armR=P([(158,128),(166,130),(180,170),(196,196),(196,276),(152,276),(154,216),(152,190),(150,150)],.8)
body=inpaint(Z,np.maximum(armW,armR*P([(140,120),(166,120),(166,220),(140,220)],1)),4)
bm=np.clip(P([(44,150),(60,120),(156,120),(158,210),(156,260),(40,260),(40,200)],1),0,1)
body=withalpha(body,1-np.clip(armR-bm,0,1)); body=withalpha(body,1-np.clip(armW*(1-bm),0,1)*P([(-10,206),(42,206),(42,250),(-10,250)],.6))
hh=withalpha(Z,head)
bodyH=inpaint(body,head*P([(56,78),(150,78),(150,140),(56,140)],.5),5); bodyH=withalpha(bodyH,1-P([(0,-10),(200,-10),(200,60),(150,72),(136,88),(70,88),(56,74),(0,60)],1.5))
rigs['sparky']=pack('sparky',dict(body=bodyH,armR=withalpha(Z,armR),head=hh,armL=withalpha(Z,armW)),(W,H))
# ---------- Bolt
Z,H,W,P=prep('bolt')
head=P([(30,-8),(220,-8),(220,176),(150,192),(100,192),(36,176)],.8)
aL=P([(-8,204),(56,204),(64,222),(62,246),(54,262),(42,276),(44,312),(50,330),(46,348),(34,368),(-8,368)],.8)
aR=P([(200,204),(240,204),(272,280),(272,356),(224,356),(222,300),(206,276),(204,240),(199,226)],.8)
b=inpaint(Z,np.maximum(aL*P([(20,318),(60,318),(60,370),(20,370)],1),0),4)
keep=np.clip(1-aL-aR,0,1); trk=P([(38,326),(120,318),(120,420),(38,420)],.8); keep=np.maximum(keep,trk*(aL>0))
b=withalpha(b,keep*(1-head)); neck=np.zeros((H,W),np.float32)
rigs['bolt']=pack('bolt',dict(body=b,armL=withalpha(Z,aL),armR=withalpha(Z,aR),head=withalpha(Z,head)),(W,H))
# ---------- Ziggy (keeps his own look)
Z,H,W,P=prep('ziggy')
head=P([(30,-10),(170,-10),(150,70),(150,88),(136,98),(122,103),(100,103),(88,94),(76,86),(56,96),(40,70)],.8)
arm=P([(146,112),(154,106),(166,120),(170,112),(160,86),(185,84),(204,150),(204,184),(172,186),(152,160),(147,140)],.8)
b=withalpha(Z,(1-head)*(1-arm)); nk=Z.copy(); nm=P([(92,84),(134,84),(130,108),(94,108)],2); nb=inpaint(Z,head*P([(80,80),(140,80),(140,112),(80,112)],.5),5)
u=withalpha(nb,nm*(Z[...,3]/255.)); over(u,b); b=u
rigs['ziggy']=pack('ziggy',dict(body=b,arm=withalpha(Z,arm),head=withalpha(Z,head)),(W,H))
# ---------- Viper: larger upscale source is small, keep single body + head
Z,H,W,P=prep('viper')
head=P([(30,-8),(110,-8),(100,40),(96,58),(88,70),(76,74),(62,62),(54,54),(44,30)],.8)
nb=inpaint(Z,head*P([(50,52),(100,52),(100,80),(50,80)],.5),5); b=withalpha(nb,1-np.clip(head-P([(56,52),(94,52),(90,76),(60,72)],1.5),0,1))
rigs['viper']=pack('viper',dict(body=b,head=withalpha(Z,head)),(W,H))
# ---------- Rex
Z,H,W,P=prep('robodino',12,10,14,2)
head=P([(-8,-6),(200,-6),(200,140),(150,146),(136,142),(110,140),(60,152),(-8,140)],.9)
arm=P([(118,200),(150,198),(176,204),(182,212),(176,222),(150,222),(140,244),(120,244)],.9)
b=inpaint(Z,arm,4); 
hb=withalpha(b,1-head)
eyes=np.zeros((H,W,4),np.uint8)
def openeye(cx,cy,rx,ry,look=(-.18,.08)):
    T=8; w=int(rx*2.6*S*T/4)*4//4; 
    c=np.zeros((int(ry*3*S),int(rx*3*S),4),np.float32); hh_,ww_=c.shape[:2]; yy,xx=np.mgrid[0:hh_,0:ww_].astype(np.float32); X=(xx-ww_/2)/(rx*S); Y=(yy-hh_/2)/(ry*S); r=np.hypot(X,Y)
    al=np.clip((1.06-r)*rx*S,0,1); col=np.dstack([np.full_like(X,40),np.full_like(X,60),np.full_like(X,40)])
    white=np.clip((.96-r)*rx*S,0,1)[...,None]; shade=np.clip(1.02-.38*np.clip(-(Y)-.15,0,1)-.25*np.clip(r-.55,0,1),0,1)[...,None]
    col=col*(1-white)+np.array([205,238,250],np.float32)*shade*white
    ix,iy=X-look[0],Y-look[1]; ri=np.hypot(ix,iy); ir=np.clip((.6-ri)*rx*S,0,1)[...,None]; g=np.clip(ri/.6,0,1)[...,None]
    col=col*(1-ir)+(np.array([20,150,250],np.float32)*(1.1-g*.62)+np.array([0,30,20])*(np.maximum(iy,0)[...,None]*2))*ir
    pu=np.clip((.33-ri)*rx*S,0,1)[...,None]; col=col*(1-pu)+np.array([14,16,22])*pu
    hl=np.clip((.13-np.hypot(ix+.17,iy+.2))*rx*S,0,1)[...,None]; col=col*(1-hl)+255*hl
    c[...,:3]=col.clip(0,255); c[...,3]=al*255
    over(eyes,c.astype(np.uint8),int((cx+12)*S-ww_/2),int((cy+10)*S-hh_/2))
openeye(116,47,21,20); 
far=np.zeros((H,W),np.float32)
g1=circ(H,W,247,243,33,12,10); g2=circ(H,W,173,172,17,12,10)
rigs['rex']=pack('rex',dict(body=hb,gearA=withalpha(Z,g1),gearB=withalpha(Z,g2),arm=withalpha(Z,arm),head=withalpha(Z,head),eye=eyes),(W,H))
rigs['hero']=json.load(open('hero.json'))
json.dump(rigs,open('rigs.json','w'))
rows=[]
for n,o in dict(sparky=['body','armR','head','armL'],bolt=['body','armL','armR','head'],ziggy=['body','arm','head'],viper=['body','head'],rex=['body','gearA','gearB','arm','head','eye']).items():
    A=cv2.imread(OUT+n+'.webp',cv2.IMREAD_UNCHANGED); C=compose(rigs[n],A,o); base=compose(rigs[n],A,['body'])
    for X in(C,base):
        g=np.full((880,X.shape[1],4),(140,120,110,255),np.uint8); over(g,X,0,880-X.shape[0]); rows.append(g[...,:3])
im=np.hstack(rows); cv2.imwrite('npc_chk.png',cv2.resize(im,None,fx=.42,fy=.42,interpolation=cv2.INTER_AREA)); print(im.shape)
