import cv2,numpy as np
from riglib import SRC,over
O=SRC+'items/'
for n in('cup1','cup2','cup3'):
    c=cv2.imread(O+n+'.webp',-1); ys,xs=np.where(c[...,3]>30); q=c[max(ys.min()-4,0):ys.max()+5,max(xs.min()-4,0):xs.max()+5]; s=248/max(q.shape[:2]); q=cv2.resize(q,None,fx=s,fy=s,interpolation=cv2.INTER_CUBIC); C=np.zeros((256,256,4),np.uint8); over(C,q,(256-q.shape[1])//2,(256-q.shape[0])//2); cv2.imwrite(O+n+'-icon.webp',C,[cv2.IMWRITE_WEBP_QUALITY,90])
svg='''<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6b8"/><stop offset=".45" stop-color="#ffc21f"/><stop offset="1" stop-color="#e06a08"/></linearGradient><filter id="n" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency=".03" numOctaves="3" seed="4" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="5"/></filter></defs><g filter="url(#n)"><path d="M26 92H124V38L232 128L124 218V164H26Q18 164 18 156V100Q18 92 26 92Z" fill="#5a1d04" stroke="#5a1d04" stroke-width="18" stroke-linejoin="round"/><path d="M26 92H124V38L232 128L124 218V164H26Q18 164 18 156V100Q18 92 26 92Z" fill="url(#g)"/><path d="M34 104H136V66L200 120" fill="none" stroke="#fffbe0" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/></g></svg>'''
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome'); pg=b.new_page(); pg.set_content('<body style="margin:0">'+svg); d=pg.locator('svg').screenshot(omit_background=True); cv2.imwrite(O+'arrow.webp',cv2.imdecode(np.frombuffer(d,np.uint8),-1),[cv2.IMWRITE_WEBP_QUALITY,90]); b.close()
