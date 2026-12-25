#!/usr/bin/env python3
"""모자 크기 줄이기: 이마에 닿는 앞쪽 챙 가운데를 고정하고 폭·높이 배율을 곱함 (저장소 맨 위에서 실행).
사용: python3 tools/closet_hatsize.py a_cap=.95,.82 a_beret=.88,.86"""
import sys,os,numpy as np
from PIL import Image
sys.path.insert(0,'tools');import closet_fit as F
P='closet/img/%s.webp'
s,a,b,M=F.read();new={}
for q in sys.argv[1:]:
    n,v=q.split('=');v=list(map(float,v.split(',')));sx,sy=v[:2];dy=v[2] if len(v)>2 else 0
    im=np.array(Image.open(P%n).convert('RGBA'))[...,3];x,y=M['pos'][n];by=y+int(np.where(im[:,512-x]>100)[0].max())
    for e in('','_b'):
        k=n+e
        if k not in M['pos']:continue
        i=Image.open(P%k).convert('RGBA');px,py=M['pos'][k];X=512+(px-512)*sx;Y=by+(py-by)*sy+dy;x0,y0=int(np.floor(X)),int(np.floor(Y))
        w,h=round(i.width*sx),round(i.height*sy);i.resize((w,h),Image.LANCZOS).save(P%k,quality=92,method=6);new[k]=[round(X),round(Y)]
    print(n,'챙',by)
def edit(M,s):M['pos'].update(new);return s
F.finish(edit)
