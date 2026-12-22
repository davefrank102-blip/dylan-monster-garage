import cv2, numpy as np, json
import os
HERE=os.path.dirname(os.path.abspath(__file__)); SRC=os.path.join(HERE,'..','..','public','art','')
OUT=SRC+'rigs/'
def load(n):  # full-body source paintings live beside these scripts, everything else in public/art
    alt=os.path.join(HERE,'source',os.path.basename(n)); return cv2.imread(alt if os.path.exists(alt) else SRC+n,cv2.IMREAD_UNCHANGED)
def up(im,S):
    p=im.astype(np.float32); 
    if p.shape[2]==4:
        a=p[...,3:]/255; p=np.dstack([p[...,:3]*a,p[...,3:]])
    q=cv2.resize(p,None,fx=S,fy=S,interpolation=cv2.INTER_CUBIC)
    if q.shape[2]==4:
        a=np.clip(q[...,3:],0,255); rgb=q[...,:3]/np.maximum(a/255,1e-3); q=np.dstack([rgb,a])
    q=np.clip(q,0,255)
    b=cv2.GaussianBlur(q[...,:3],(0,0),1.6); q[...,:3]=np.clip(q[...,:3]*1.55-b*.55,0,255)
    return q.astype(np.uint8)
def poly(shape,pts,S=1,soft=1.0,ox=0,oy=0):
    m=np.zeros(shape[:2],np.uint8); cv2.fillPoly(m,[np.round((np.array(pts,np.float32)+[ox,oy])*S).astype(np.int32)],255,cv2.LINE_AA)
    return cv2.GaussianBlur(m,(0,0),soft).astype(np.float32)/255 if soft else m.astype(np.float32)/255
def bleed(im,it=6):
    # push edge colour outward under transparent pixels so mesh edges never fringe
    rgb=im[...,:3].astype(np.float32); a=(im[...,3]>8).astype(np.float32); 
    for _ in range(it):
        k=np.ones((3,3),np.float32); s=cv2.filter2D(rgb*a[...,None],-1,k); n=cv2.filter2D(a,-1,k)
        f=(a==0)&(n>0); rgb[f]=s[f]/n[f][:,None]; a[f]=1
    return np.dstack([rgb.clip(0,255).astype(np.uint8),im[...,3]])
def withalpha(im,m): 
    r=im.copy(); r[...,3]=(im[...,3].astype(np.float32)*m).astype(np.uint8); return r
def inpaint(im,m,r=5):
    r2=im.copy(); mk=(m>.05).astype(np.uint8)*255; mk=cv2.dilate(mk,np.ones((5,5),np.uint8))
    r2[...,:3]=cv2.inpaint(im[...,:3],mk,r,cv2.INPAINT_TELEA); return r2
def clean(im,minpx=900):
    n,l,st,_=cv2.connectedComponentsWithStats((im[...,3]>24).astype(np.uint8))
    for i in range(1,n):
        if st[i,4]<minpx: im[...,3][cv2.dilate((l==i).astype(np.uint8),np.ones((5,5),np.uint8))>0]=0
    return im
def pack(name,layers,size,extra=None,masks=None,maxw=1024,q=90):
    layers={k:clean(v.copy()) for k,v in layers.items()}
    items=[]
    for k,im in layers.items():
        ys,xs=np.where(im[...,3]>4); x0,x1,y0,y1=max(xs.min()-2,0),min(xs.max()+3,im.shape[1]),max(ys.min()-2,0),min(ys.max()+3,im.shape[0])
        items.append([k,x0,y0,x1-x0,y1-y0])
    order=sorted(items,key=lambda t:-t[4]); x=y=rowh=0; pos={}; W=0
    for k,_,_,w,h in order:
        if x+w>maxw: x=0;y+=rowh+4;rowh=0
        pos[k]=(x,y); x+=w+4; rowh=max(rowh,h); W=max(W,x)
    H=y+rowh; W=(W+3)//4*4; H=(H+3)//4*4
    A=np.zeros((H,W,4),np.uint8); M=np.zeros((H,W,4),np.uint8); M2=M.copy(); meta={}
    for k,x0,y0,w,h in items:
        ax,ay=pos[k]; A[ay:ay+h,ax:ax+w]=bleed(layers[k][y0:y0+h,x0:x0+w]); meta[k]=[int(v) for v in(ax,ay,w,h,x0,y0)]
        if masks:
            for tgt,mk in((M,masks[0]),(M2,masks[1])):
                if k in mk: tgt[ay:ay+h,ax:ax+w,:3]=mk[k][y0:y0+h,x0:x0+w]; tgt[ay:ay+h,ax:ax+w,3]=255
    cv2.imwrite(OUT+name+'.webp',A,[cv2.IMWRITE_WEBP_QUALITY,q])
    if masks:
        for t,s in((M,'a'),(M2,'b')): cv2.imwrite(OUT+f'{name}-mask-{s}.png',t[...,:3],[cv2.IMWRITE_PNG_COMPRESSION,9])
    d=dict(w=int(size[0]),h=int(size[1]),aw=int(W),ah=int(H),layers=meta); d.update(extra or {}); return d
def over(dst,src,x=0,y=0):
    h,w=src.shape[:2]; X0,Y0=max(x,0),max(y,0); X1,Y1=min(x+w,dst.shape[1]),min(y+h,dst.shape[0])
    s=src[Y0-y:Y1-y,X0-x:X1-x].astype(np.float32); d=dst[Y0:Y1,X0:X1].astype(np.float32)
    a=s[...,3:]/255; da=d[...,3:]/255; oa=a+da*(1-a); rgb=(s[...,:3]*a+d[...,:3]*da*(1-a))/np.maximum(oa,1e-4)
    dst[Y0:Y1,X0:X1]=np.dstack([rgb,oa*255]).clip(0,255).astype(np.uint8)
def compose(d,img,order):
    C=np.zeros((d['h'],d['w'],4),np.uint8)
    for k in order: ax,ay,w,h,x,y=d['layers'][k]; over(C,img[ay:ay+h,ax:ax+w],x,y)
    return C
