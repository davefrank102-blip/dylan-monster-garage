import cv2,numpy as np
from riglib import SRC,up
v=cv2.imread('vip.png',-1); m=np.zeros(v.shape[:2],np.uint8)
for p in [[(166,22),(186,62),(238,72),(206,106),(211,156),(168,139),(115,159),(124,112),(86,76),(142,66)],[(232,66),(278,66),(278,90),(232,90)],[(333,21),(352,62),(402,76),(367,108),(379,159),(338,139),(289,157),(292,110),(262,76),(314,64)],[(22,76),(95,66),(98,84),(30,92)],[(394,70),(416,76),(416,88),(392,84)]]: cv2.fillPoly(m,[np.array(p,np.int32)],255,cv2.LINE_AA)
v[...,3]=cv2.GaussianBlur(m,(0,0),.8); C=np.zeros((256,256,4),np.uint8); s=cv2.resize(v,(250,119),interpolation=cv2.INTER_AREA); C[68:187,3:253]=s
cv2.imwrite(SRC+'items/glasses.webp',C,[cv2.IMWRITE_WEBP_QUALITY,92])
