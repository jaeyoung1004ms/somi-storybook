#!/usr/bin/env python3
"""목 안쪽에 옷 뒷면이 그려진 옷: 넣은 그림에서 그 부분만 비침. python3 tools/closet_neck.py [이름 ...]
좌표는 인형 (412,380)부터 200x200을 4배로 본 것. 옷을 다시 맞췄으면 한 번 더 돌릴 것."""
import re,json,sys
from PIL import Image,ImageDraw,ImageFilter
CUT=dict(
d_denimstar=[(214,60),(214,170),(234,214),(266,266),(304,316),(340,350),(398,378),(462,346),(500,310),(540,250),(566,196),(582,120),(582,60)],
d_greencheck=[(193,60),(197,175),(199,238),(218,288),(262,336),(322,368),(400,382),(478,368),(540,334),(582,286),(601,232),(606,175),(610,60)])
s=open('closet/index.html').read();a=s.index('const META=')+11;P=json.loads(s[a:s.index(';\n',a)])['pos']
for n in sys.argv[1:] or CUT:
    f=f'closet/img/{n}.webp';g=Image.open(f).convert('RGBA');x,y=P[n]
    m=Image.new('L',(g.width*4,g.height*4),0);ImageDraw.Draw(m).polygon([((412+px/4-x)*4,(380+py/4-y)*4) for px,py in CUT[n]],fill=255)
    m=m.resize(g.size,1);al=g.getchannel('A');al.paste(0,mask=m);g.putalpha(al);g.save(f,quality=90,method=6);print(n)
    # 옷 어깨가 인형보다 낮아 살이 비치는 곳은 옷 윗부분을 위로 늘려 덮음
    import numpy as np
    from scipy.ndimage import gaussian_filter1d,maximum_filter1d
    body=Image.open('closet/img/body.webp').convert('RGBA');bx,by=P['body'];B=np.array(body)[...,3]>120
    a=np.array(g);H,W=a.shape[:2];up=np.zeros(W)
    for c in range(W):
        X=x+c
        if not 30<=abs(X-512)<=100 or not 0<=X-bx<B.shape[1]:continue
        o=np.flatnonzero(a[:,c,3]>128);bb=np.flatnonzero(B[max(0,395-by):480-by,X-bx])
        if len(o) and len(bb):
            d=y+o[0]-(max(395,by)+bb[0])
            if 0<d<=34:up[c]=d+3
    up=gaussian_filter1d(maximum_filter1d(up,9),7)*np.clip((np.abs(x+np.arange(W)-512)-40)/28,0,1);pad=40;z=np.zeros((H+pad,W,4),np.uint8);z[pad:]=a
    for c in np.flatnonzero(up>.5):
        o=np.flatnonzero(a[:,c,3]>128)
        if not len(o):continue
        t=o[0]+pad;u=int(round(up[c]));e=t+45
        if u<1 or e>H+pad:continue
        src=np.linspace(t,e-1,e-t+u);i=np.floor(src).astype(int);fr=(src-i)[:,None];col=z[:,c].astype(float)
        z[t-u:e,c]=(col[i]*(1-fr)+col[np.minimum(i+1,H+pad-1)]*fr).round()
    # 늘린 만큼 위 여백을 두되 위치(META)는 그대로이게, 자리가 남을 때만 올려 붙임
    top=np.flatnonzero(z[:pad,:,3].max(1)>8);cut=pad-(top[0] if len(top) else pad)
    Image.fromarray(z[pad-cut:]).save(f,quality=90,method=6)
    if cut:
        s2=open('closet/index.html').read();s2,k=re.subn(r'("?%s"?:\[%d,)%d\]'%(n,x,y),lambda q:q.group(1)+'%d]'%(y-cut),s2);assert k==1;open('closet/index.html','w').write(s2);s=s2;P[n]=[x,y-cut]
    print(n,'어깨',int(up.max()),'px')
