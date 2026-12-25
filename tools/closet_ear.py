#!/usr/bin/env python3
"""귀걸이를 귓불에 맞춤 (저장소 맨 위에서): python3 tools/closet_ear.py [e_이름 ...]  이름이 없으면 전부.
두 짝의 고리 맨 위를 재서 왼쪽 LX, 오른쪽 RX, 높이 TY에 오게 함(간격이 다르면 그림 가운데 빈 곳을 늘리거나 줄임). 확인은 closet_look.py"""
import sys,re,json,numpy as np
from PIL import Image
LX,RX,TY=417,606,303
F='closet/index.html';s=open(F).read()
for n in sys.argv[1:] or sorted(set(re.findall(r'"(e_\w+)":\[\d+,\d+\]',s))):
    p=f'closet/img/{n}.webp';im=Image.open(p).convert('RGBA');a=np.array(im);m=a[...,3]>90;h=a.shape[1]//2
    def hook(q):ys,xs=np.where(q);t=ys.min();return round(float(xs[ys<t+4].mean())),int(t)
    (l,t),(r,u)=hook(m[:,:h]),hook(m[:,h:]);r+=h;k=(RX-LX)-(r-l)
    if k:
        assert k>0 or not a[:,h+k//2:h-k//2+1,3].any(),n
        z=np.zeros((a.shape[0],max(k,0),4),np.uint8);a=np.hstack([a[:,:h],z,a[:,h:]]) if k>0 else np.hstack([a[:,:h+k],a[:,h:]])
        Image.fromarray(a).save(p,quality=92,method=6,exact=True)
    new=[LX-l,TY-min(t,u)];s=re.sub(r'"%s":\[\d+,\d+\]'%n,'"%s":%s'%(n,json.dumps(new,separators=(',',':'))),s,count=1);print(n,'간격',k,new)
open(F,'w').write(s)
