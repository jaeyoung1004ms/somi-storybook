#!/usr/bin/env python3
"""바지 골반을 날씬하게: 줄마다 바깥 반폭을 아래 표에 맞춰 줄임(가운데 고정, 넓히지는 않음). 여러 번 실행해도 됨.
사용: closet_pants.py s_이름=종류 ...  종류: slim 좁은 긴바지 / easy 보통 / wide 통바지 / short 반바지 (+3처럼 더할 수 있음)
새 바지는 index.html의 PANTS에도 이름을 넣을 것(바지 밖으로 나온 몸을 가림)."""
import re,sys,numpy as np
from PIL import Image
T=dict(slim=[(640,93),(690,98),(750,105),(800,110),(850,112),(900,111),(950,108),(1000,103),(1100,94),(1180,88),(1240,84),(1300,82)],
easy=[(640,94),(690,99),(750,107),(800,112),(850,115),(950,115),(1000,114),(1100,109),(1200,102),(1300,100)],
wide=[(640,95),(690,101),(750,109),(800,115),(850,119),(950,122),(1000,124),(1100,127),(1200,129),(1400,131)],
short=[(640,95),(690,101),(750,109),(800,114),(850,118),(900,121),(960,122)])
for q in sys.argv[1:]:
    k,m=q.split('=');m,_,p=m.partition('+');p=int(p or 0);s=open('closet/index.html').read();M=re.search(r'"%s":\[(-?\d+),(-?\d+)\]'%k,s);x0,y0=map(int,M.groups())
    im=Image.open(f'closet/img/{k}.webp').convert('RGBA');a=np.array(im)[...,3];f=np.ones(im.height);X=np.arange(im.width)+x0
    for r in range(im.height):
        y=r+y0;w=X[a[r]>100]
        if y<640 or not len(w):continue
        f[r]=min(1,(np.interp(y,*zip(*T[m]))+p)/max(512-w[0],w[-1]-511))
    i=max(0,640-y0);f[:i]=[1-(1-f[min(i+4,len(f)-1)])*max(0,1-(i-r)/60) for r in range(i)]
    g=np.convolve(np.pad(f,12,'edge'),np.ones(25)/25,'valid');P=im.convert('RGBa');o=Image.new('RGBa',im.size,(0,0,0,0));c=512-x0
    for r in range(im.height):
        w=im.width*g[r];o.paste(P.crop((0,r,im.width,r+1)).transform((im.width,1),Image.AFFINE,(1/g[r],0,c-c/g[r],0,1,0),Image.BICUBIC),(0,r))
    o=o.convert('RGBA');b=o.getchannel('A').point(lambda v:255*(v>6)).getbbox();o.crop(b).save(f'closet/img/{k}.webp',quality=94)
    s=s[:M.start()]+'"%s":[%d,%d]'%(k,x0+b[0],y0+b[1])+s[M.end():];open('closet/index.html','w').write(s);print(k,round(g.min(),2))
