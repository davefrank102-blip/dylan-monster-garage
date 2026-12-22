from riglib import *
import os; os.makedirs(OUT,exist_ok=True)
S=2; PT=22; PL=14; PR=14                      # padding in sprite px
z=load('sprites/char-ziggy.webp'); h,w=z.shape[:2]
z=cv2.copyMakeBorder(z,PT,2,PL,PR,cv2.BORDER_CONSTANT,value=(0,0,0,0)); Z=up(z,S); H,W=Z.shape[:2]
pl=lambda pts,soft=1.0: poly((H,W),pts,S,soft,PL,PT)
# --- body parts
headcut=pl([(30,-20),(180,-20),(150,70),(150,92),(140,94),(128,104),(112,108),(95,103),(84,92),(60,95),(40,70)],.8)
arm=pl([(146,112),(154,106),(166,120),(170,112),(160,86),(185,84),(202,150),(202,182),(172,184),(152,160),(147,140)],.8)
fore=pl([(158,152),(160,84),(190,84),(204,140),(203,186),(176,186),(166,176)],.8)   # forearm + hand
thumb=pl([(163,117),(163,86),(178,86),(178,113),(174,117)],.6)
torso=withalpha(Z,(1-headcut)*(1-arm))
# patch behind the lifted arm: extend torso edge
upper=withalpha(Z,arm*(1-pl([(160,146),(160,80),(205,80),(205,190),(182,190),(164,166)],.8)))
cv2.circle(up_m:=np.zeros((H,W),np.uint8),(int((183+PL)*S),int((168+PT)*S)),int(13*S),255,-1,cv2.LINE_AA)
elbow=withalpha(Z,(up_m/255.).astype(np.float32)*arm); over(upper,elbow)
forearm=withalpha(Z,fore*arm*(1-thumb)); th=withalpha(Z,pl([(161,120),(161,86),(180,86),(180,120)],.6)*arm)
# --- a relaxed arm, painted from the suit's own cloth: trouser leg becomes a sleeve, fist turned to hang
XY=lambda p:np.float32([[(a+PL)*S,(b+PT)*S] for a,b in p])
def warp(im,M): 
    q=im.astype(np.float32); al=q[...,3:]/255; q=np.dstack([q[...,:3]*al,q[...,3:]]); q=cv2.warpAffine(q,M,(W,H),flags=cv2.INTER_LINEAR); al=np.maximum(q[...,3:]/255,1e-3); return np.dstack([q[...,:3]/al,q[...,3:]]).clip(0,255).astype(np.uint8)
leg=withalpha(Z,pl([(117,238),(152,238),(158,300),(155,352),(122,354),(119,300)],.6))
slv=warp(leg,cv2.getAffineTransform(XY([(119,250),(151,250),(139,350)]),XY([(146,116),(173,112),(168,211)])))
slv=withalpha(slv,pl([(146,118),(150,110),(158,107),(166,110),(173,122),(178,150),(182,180),(183,209),(156,213),(151,180),(147,148)],1.2))
fist=withalpha(Z,pl([(159,112),(163,108),(181,106),(186,124),(187,136),(182,145),(170,144),(163,138)],.6)); c=np.float32
fist=warp(fist,cv2.getAffineTransform(XY([(174,142),(160,120),(186,120)]),XY([(169,207),(182,227),(158,227)])))
down=np.zeros((H,W,4),np.uint8); over(down,fist); over(down,slv)
yy0,xx0=np.mgrid[0:H,0:W]; ay=(yy0/S-PT); ax=(xx0/S-PL)
cuff=np.exp(-((ay-209)/2.6)**2)*.45+np.clip((156-ax+(ay-150)*.08)/14,0,1)*.4; down[...,:3]=(down[...,:3]*(1-np.clip(cuff,0,.8))[...,None]).astype(np.uint8)
ep=withalpha(Z,pl([(141,107),(150,107),(156,112),(158,118),(155,136),(147,130),(144,118)],.8)); over(down,ep)
downhand=pl([(150,210),(190,208),(192,250),(150,250)],1)
# --- head from the painted portrait
hd=cv2.imread('art/head_raw.png',cv2.IMREAD_UNCHANGED)      # 768, 2x portrait
sc=np.zeros(hd.shape[:2],np.uint8)
cv2.fillPoly(sc,[np.array([(134,226),(150,222),(168,240),(186,262),(214,273),(240,264),(250,240),(262,222),(284,224),(297,244),(300,262),(292,288),(286,304),(294,330),(301,384),(242,384),(245,336),(215,342),(196,338),(168,318),(150,300),(140,286),(122,268),(119,256),(126,240)],np.int32)*2],255,cv2.LINE_AA)
sc=cv2.GaussianBlur(sc,(0,0),1.4).astype(np.float32)/255
port=cv2.resize(load('portrait-dylan.webp'),(768,768),interpolation=cv2.INTER_LANCZOS4)
scarf=np.dstack([port,(sc*255).astype(np.uint8)])
# fringe on the scarf end
yy,xx=np.mgrid[0:768,0:768]; fr=np.clip((758-7*np.sin(xx*.9)-yy)/2,0,1); scarf[...,3]=(scarf[...,3]*fr).astype(np.uint8)
ha=hd[...,3].astype(np.float32)/255; ha*=(yy<530); headm=ha*(1-np.clip(sc*1.0,0,1))
head=np.dstack([hd[...,:3],(headm*255).astype(np.uint8)])
# neck under the scarf
neck=np.zeros((768,768),np.uint8); cv2.fillPoly(neck,[np.array([(178,232),(242,232),(240,300),(182,300)],np.int32)*2],255,cv2.LINE_AA)
skin=np.array([52,104,178],np.float32); shade=1-.45*np.clip((yy-480)/70,0,1)
nk=np.dstack([(skin*shade[...,None]).clip(0,255).astype(np.uint8),neck]); base=nk.copy(); over(base,head); head=base
K=.455; f=K*S/2; chin=(212,250); to=(115,101)
def place(im):
    s=cv2.resize(im,None,fx=f,fy=f,interpolation=cv2.INTER_AREA); C=np.zeros((H,W,4),np.uint8)
    over(C,s,int(round((to[0]+PL)*S-chin[0]*2*f)),int(round((to[1]+PT)*S-chin[1]*2*f))); return C
# --- hairstyles, all grown from the same painted hair
def polar(im,k,top=205):                                   # pull hair in toward the skull by k (1 = untouched)
    cx,cy,rx,ry=374.,300.,176.,196.; yy,xx=np.mgrid[0:768,0:768].astype(np.float32); dx,dy=(xx-cx)/rx,(yy-cy)/ry; r=np.hypot(dx,dy); f=np.where(r>1,(1+(r-1)/k)/np.maximum(r,1e-3),1)
    w=np.clip((top*2-yy)/60,0,1); f=1+(f-1)*w; p=im.astype(np.float32); al=p[...,3:]/255; p=np.dstack([p[...,:3]*al,p[...,3:]]); q=cv2.remap(p,(cx+(xx-cx)*f).astype(np.float32),(cy+(yy-cy)*f).astype(np.float32),cv2.INTER_LINEAR,borderValue=(0,0,0,0)); a2=np.maximum(q[...,3:]/255,1e-3); return np.dstack([q[...,:3]/a2,q[...,3:]]).clip(0,255).astype(np.uint8)
short=polar(head,.42); buzz=polar(head,.1)
tuft=port[40:200,190:560]                                  # a swatch of real brushwork, strands running down and out
def locks(shape,wave,rot=0,seed=1):
    yy,xx=np.mgrid[0:768,0:768].astype(np.float32); sw=cv2.rotate(cv2.resize(tuft,(420,230)),cv2.ROTATE_90_CLOCKWISE) if rot else cv2.resize(tuft,(420,520),interpolation=cv2.INTER_CUBIC)
    H2,W2=sw.shape[:2]; u=xx+wave*np.sin(yy*.022+seed+xx*.006)+1.5*np.sin(yy*.06+xx*.02); v=yy*.62; tri=lambda a,n: np.abs((a/n)%2-1)*(n-1)
    t=cv2.remap(sw,tri(u*1.35,W2).astype(np.float32),tri(v,H2).astype(np.float32),cv2.INTER_LINEAR).astype(np.float32)
    st=.86+.3*np.sin(u*.33+2*np.sin(yy*.012+seed))*np.sin(u*.12+.6); P0=np.array(shape,np.float32)*2; k_=np.linspace(0,len(P0),len(P0)*12,endpoint=False); i_=k_.astype(int); t_=(k_-i_)[:,None]; g_=lambda o:P0[(i_+o)%len(P0)]; P1=.5*(2*g_(0)+(g_(1)-g_(-1))*t_+(2*g_(-1)-5*g_(0)+4*g_(1)-g_(2))*t_**2+(3*g_(0)-g_(-1)-3*g_(1)+g_(2))*t_**3); m=np.zeros((768,768),np.uint8); cv2.fillPoly(m,[P1.astype(np.int32)],255,cv2.LINE_AA); d=cv2.distanceTransform(m,cv2.DIST_L2,5); st*=np.clip(.5+d/34,0,1); g=t.mean(2,keepdims=True); col=np.array([30,55,98],np.float32)*(.35+g/70)
    return np.dstack([(col*st[...,None]).clip(0,255).astype(np.uint8),cv2.GaussianBlur(m,(0,0),1.6)])
long_=locks([(84,120),(74,170),(62,220),(58,270),(66,316),(60,352),(78,342),(88,366),(100,344),(118,362),(126,330),(146,318),(150,250),(190,240),(250,240),(272,300),(282,340),(298,356),(306,334),(324,348),(326,312),(340,300),(334,250),(326,200),(316,150),(304,110),(200,60)],11)
tail=locks([(270,60),(300,52),(330,70),(350,110),(358,160),(352,210),(338,250),(330,282),(322,250),(310,262),(312,220),(316,180),(308,140),(290,110),(268,96)],7,seed=3)
band=np.zeros((768,768,4),np.uint8); cv2.ellipse(band,(566,150),(17,38),-28,0,360,(48,40,214,255),-1,cv2.LINE_AA); cv2.ellipse(band,(562,146),(8,26),-28,0,360,(110,100,250,255),-1,cv2.LINE_AA); over(tail,band)
rng=np.random.default_rng(5); curl=np.zeros((768,768,4),np.uint8); pts=[]
for ring,(R1,n,rad) in enumerate([(1.08,27,29),(.94,25,29),(.8,20,28),(.64,15,28),(.45,9,28)]):
    for i in range(n):
        a=np.pi*(1.02+.96*(i+.5*(ring%2))/(n-1))+rng.normal(0,.03) if ring else np.pi*(.93+1.14*i/(n-1)); pts.append((384+182*R1*np.cos(a),276+176*R1*np.sin(a),rad*(.9+.25*rng.random()),rng.random()*6))
for (cx,cy,rad,ph) in pts:
    if cy>196 and abs(cx-404)<172: continue
    cv2.circle(curl,(int(cx),int(cy)),int(rad+2),(12,24,44,255),-1,cv2.LINE_AA)
    for k in range(9):
        f_=1-k/9; c0=np.array([26,50,92])*(.55+.75*(k%3==1)+.35*(k%3==2)); a0=np.degrees(ph)+k*47; cv2.ellipse(curl,(int(cx+3*np.cos(ph+k)),int(cy+3*np.sin(ph+k))),(int(rad*f_),int(rad*f_*.9)),0,a0,a0+285,tuple(float(min(v,255)) for v in c0)+(255.,),max(2,int(rad*.12)),cv2.LINE_AA)
    cv2.ellipse(curl,(int(cx-rad*.25),int(cy-rad*.3)),(int(rad*.4),int(rad*.3)),-30,190,330,(70,120,190,255),3,cv2.LINE_AA)
curl[...,:3]=cv2.bilateralFilter(curl[...,:3],7,40,5)
Head=place(head); Scarf=place(scarf)
layers=dict(body=torso,hairLong=place(long_),hairTail=place(tail),headShort=place(short),headBuzz=place(buzz),hairCurl=place(curl),armUp=withalpha(Z,arm),armDown=down,head=Head,scarf=Scarf)
# hands share the face's pigment, so every skin tone matches head to hand
def tone(im,m):
    p=im[...,:3].astype(np.float32); L=p@np.array([.15,.5,.35],np.float32); k=(L/150.)[...,None]; t=np.array([92,142,208],np.float32)*k; mm=(m*.8)[...,None]; im[...,:3]=(p*(1-mm)+t*mm).clip(0,255).astype(np.uint8)
def org_(im): q=cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32); return np.clip((26-q[...,0])/6+.5,0,1)*np.clip((q[...,1]-90)/50,0,1)
tone(layers['body'],pl([(18,208),(30,204),(46,212),(52,224),(52,236),(36,234),(20,222)],1)*org_(layers['body'])); tone(layers['armDown'],downhand*org_(layers['armDown'])); tone(layers['armUp'],org_(layers['armUp'])*pl([(158,150),(160,80),(180,80),(186,124),(188,138),(182,146),(170,146)],1))
# --- material masks
def hsv(im): return cv2.cvtColor(im[...,:3],cv2.COLOR_BGR2HSV).astype(np.float32)
def band(x,a,b,s): return np.clip((x-a)/s+.5,0,1)*np.clip((b-x)/s+.5,0,1)
helmet=pl([(26,175),(32,160),(48,153),(66,152),(84,160),(95,178),(95,205),(88,225),(74,236),(60,234),(50,222),(38,212),(28,200)],1)
hand=pl([(18,208),(30,204),(46,212),(52,224),(52,236),(36,234),(20,222)],1)
A={};B={}
for k,im in layers.items():
    q=hsv(im); hh,ss,vv=q[...,0],q[...,1],q[...,2]; z0=np.zeros((H,W),np.float32)
    if k in('body','armUp','armDown'):
        teal=band(hh,62,125,14)*np.clip((ss-50)/50,0,1); lime=band(hh,27,58,7)*np.clip((ss-60)/50,0,1); org=np.clip((26-hh)/6+.5,0,1)*np.clip((ss-(60 if k!='x' else 90))/50,0,1)
        lime=np.clip(lime-teal,0,1); 
        hel=helmet*(1-hand) if k=='body' else z0
        skinm=(hand if k=='body' else z0)*org
        if k=='armUp': skinm=org*pl([(158,150),(160,80),(180,80),(186,124),(188,138),(182,146),(170,146)],1)
        if k=='armDown': skinm=org*downhand
        dark=np.clip((vv-34)/30,0,1)
        cl=(1-hel)
        A[k]=np.dstack([org*cl*(1-np.clip(skinm*1.2,0,1)),lime*cl,teal*cl])        # BGR: B=accent2 G=accent1 R=jacket
        visor=hel*np.clip((95-ss)/40,0,1)
        hp=hel*np.clip(org+lime,0,1); hs=hel*teal
        B[k]=[skinm,z0,hp,visor,hs]
    elif k in('hairLong','hairTail','hairCurl'):
        red=np.clip((im[...,2].astype(np.float32)-150)/30,0,1)*np.clip((60-im[...,1].astype(np.float32)+40)/30,0,1); A[k]=np.zeros((H,W,3),np.float32); B[k]=[z0,np.clip(1-red,0,1)*(im[...,3]>0),z0,z0,z0]
    elif k in('head','headShort','headBuzz'):
        # hair = dark brown, low value or upper region; skin = bright warm
        X=(np.arange(W)/S-PL-to[0])/K+chin[0]; Y=(np.arange(H)/S-PT-to[1])/K+chin[1]; X,Y=np.meshgrid(X,Y)
        face=np.zeros((768,768),np.uint8); cv2.fillPoly(face,[np.array([(134,190),(133,150),(136,128),(150,112),(165,96),(182,108),(200,112),(207,124),(222,106),(240,108),(262,118),(272,140),(276,160),(290,148),(299,160),(296,185),(284,200),(276,200),(270,222),(255,245),(235,262),(240,300),(180,300),(182,262),(160,244),(142,220),(118,216),(102,196),(100,176),(110,168),(124,176)],np.int32)*2],255,cv2.LINE_AA)
        face=place(np.dstack([np.zeros((768,768,3),np.uint8),cv2.GaussianBlur(face,(0,0),2)]))[...,3].astype(np.float32)/255
        bright=np.clip((vv-105)/45,0,1)
        eye=np.maximum(((X-171)/19)**2+((Y-160)/16)**2<1,((X-242)/18)**2+((Y-151)/16)**2<1).astype(np.float32); eye=cv2.GaussianBlur(eye,(0,0),1)
        mouth=np.zeros((768,768),np.uint8); cv2.fillPoly(mouth,[np.array([(178,203),(205,209),(246,198),(240,212),(226,222),(206,224),(190,216)],np.int32)*2],255,cv2.LINE_AA)
        mouth=place(np.dstack([np.zeros((768,768,3),np.uint8),mouth]))[...,3].astype(np.float32)/255
        sk=face*np.clip(bright*1.3,0,1)*(1-eye)*(1-mouth)
        brow=((Y>108)&(Y<150)&(((X>140)&(X<192))|((X>218)&(X<268)))).astype(np.float32)*face*(1-bright)*(1-eye)
        hairm=np.clip((1-face)*(Y<215)*np.clip((200-vv)/60+.4,0,1)+brow,0,1)*(1-sk)
        ears=(((X<134)|(X>272))&(Y>140)&(Y<222)).astype(np.float32); hairm*=1-ears*np.clip((vv-95)/30,0,1); sk=np.maximum(sk,ears*np.clip((vv-90)/30,0,1)*np.clip((ss-90)/30,0,1))
        sk=np.maximum(sk,(Y>225)*(face>.2)*np.clip((vv-40)/40,0,1))
        A[k]=np.zeros((H,W,3),np.float32); B[k]=[sk,hairm,z0,z0,z0]
    else: A[k]=np.zeros((H,W,3),np.float32); B[k]=[z0]*5
ma={k:(v*255).clip(0,255).astype(np.uint8) for k,v in A.items()}
# second mask: R=skin G=hair B=helmet ; visor/helmet stripes coded into blue band of mask-a where jacket masks are empty -> third image
mb={k:(np.dstack([v[2],v[1],v[0]])*255).clip(0,255).astype(np.uint8) for k,v in B.items()}
mc={k:(np.dstack([v[4],v[3],v[4]*0])*255).clip(0,255).astype(np.uint8) for k,v in B.items()}
import sys; ORDER=['body','armDown','head','scarf']
d=pack('hero',layers,(W,H),masks=(ma,mb)); d2=pack('hero',{k:v for k,v in layers.items()},(W,H),masks=(mc,mb))
os.replace(OUT+'hero-mask-a.png',OUT+'hero-mask-c.png'); pack('hero',layers,(W,H),masks=(ma,mb))
json.dump(d,open('hero.json','w')); print(d)
A0=cv2.imread(OUT+'hero.webp',cv2.IMREAD_UNCHANGED); C=compose(d,A0,ORDER)
bgc=np.full((H,W,4),(140,120,110,255),np.uint8); over(bgc,C)
sheet=[bgc[...,:3]]
for s in 'abc': 
    m=cv2.imread(OUT+f'hero-mask-{s}.png'); M=np.dstack([m,A0[...,3]]); sheet.append(compose(d,M,ORDER)[...,:3])
cv2.imwrite('hero_chk.png',cv2.resize(np.hstack(sheet),None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA))

var=dict(short=['body','armDown','headShort','scarf'],curly=['body','armDown','headShort','hairCurl','scarf'],wavy=['body','hairLong','armDown','head','scarf'],pony=['body','hairTail','armDown','head','scarf'],buzz=['body','armDown','headBuzz','scarf'])
cols=[]
for n,o in var.items():
    g=np.full((H,W,4),(140,120,110,255),np.uint8); over(g,compose(d,A0,o)); cols.append(g[:420,60:,:3])
cv2.imwrite('hair_chk.png',np.hstack(cols))
