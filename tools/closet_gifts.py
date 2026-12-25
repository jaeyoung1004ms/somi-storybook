#!/usr/bin/env python3
"""미션 도장 선물 옷: 있는 그림에 색이 흐르는 무늬를 입혀 새 옷으로 만듦 (저장소 맨 위에서 실행)."""
import json,re,os,numpy as np
from PIL import Image,ImageDraw
P='closet/img/%s.webp'
def stops(t,L):
    L=np.array(L,float);x=np.clip(t,0,1)*(len(L)-1);i=np.minimum(x.astype(int),len(L)-2);f=(x-i)[...,None];return L[i]*(1-f)+L[i+1]*f
def tint(src,dst,L,axis='y',deep=1.,stars=0,keep=None,gain=1.):
    im=Image.open(P%src).convert('RGBA');a=np.array(im).astype(float);h,w=a.shape[:2];y,x=np.mgrid[:h,:w];t={'y':y/h,'x':x/w,'r':np.abs(x/w-.5)*1.4+y/h*.3}[axis]
    c=stops(t,L);l=(a[...,:3]@[.3,.59,.11])/255;m=np.median(l[a[...,3]>200]);k=np.clip(1+(l-m)*2.1*gain,.18,1.6)[...,None]
    o=np.where(k<1,c*k,c+(255-c)*np.clip(k-1,0,1)*.9);o=a[...,:3]*(1-deep)+o*deep
    if keep is not None:q=keep(a)[...,None];o=o*(1-q)+a[...,:3]*q
    r=Image.fromarray(np.dstack([o.clip(0,255),a[...,3]]).astype('uint8'))
    if stars:
        rng=np.random.default_rng(7);z=Image.new('RGBA',(w*3,h*3));d=ImageDraw.Draw(z);n=0
        while n<stars:
            X,Y=rng.integers(12,w-12),int(h*(.22+.76*rng.random()**.8));s=rng.choice([2.2,3,4.5,7],p=[.4,.3,.2,.1])
            if a[max(0,Y-9):Y+10,max(0,X-9):X+10,3].min()<200:continue
            pts=[]
            for j in range(8):q=s if j%2==0 else s*.33;pts.append(((X+q*np.sin(j*np.pi/4))*3,(Y-q*np.cos(j*np.pi/4))*3))
            d.polygon(pts,fill=(255,240,180,245) if n%3 else (255,255,255,245));n+=1
        r.alpha_composite(z.resize((w,h),Image.LANCZOS))
    r.save(P%dst,quality=90,method=6)
G={'d_galaxy':('d_princess','은하수 드레스'),'f_rainbowglass':('f_glass','무지개 유리 구두'),'j_aurora':('j_fairy','오로라 날개'),'p_rainbowtiara':('p_tiara','무지개 보석 왕관')}
RB=[(255,150,170),(255,196,130),(250,225,120),(150,220,150),(140,200,250),(190,160,245)]
names=[]
for d,(s,_) in G.items():
    for e in('','_b','_full'):
        if not os.path.exists(P%(s+e)):continue
        names.append(d+e)
        if d[0]=='d':tint(s+e,d+e,[(64,58,128),(88,74,160),(150,104,196),(236,146,196)],stars=0 if e else 90)
        elif d[0]=='f':tint(s+e,d+e,RB,'x',.75)
        elif d[0]=='j':tint(s+e,d+e,[(120,226,200),(130,200,250),(176,150,245),(250,160,215)],'r',.95)
        else:tint(s+e,d+e,RB,'x',.95,keep=lambda a:np.clip((a[...,0]-a[...,2]-38)/14,0,1)*0+np.clip((a[...,0]-a[...,2]-45)/20,0,1)*.55)
p='closet/index.html';h=open(p).read();i=h.index('const META=')+11;j=h.index(';\n',i);M=json.loads(h[i:j])
for d,(s,_) in G.items():
    for e in('','_b'):
        for k in M:
            if s+e in M[k]:M[k][d+e]=M[k][s+e]
h=h[:i]+json.dumps(M,separators=(',',':'),ensure_ascii=False)+h[j:]
for d,(_,n) in G.items():
    if f'{d}:' not in h:h=h.replace('const N={','const N={%s:%r,'%(d,n),1)
if "'d_galaxy'" not in h:h=h.replace("const BARE=[","const BARE=['d_galaxy',",1)
open(p,'w').write(h)
p='closet/sw.js';s=open(p).read()
for n in names:
    if f'"{n}"' not in s:s=s.replace('const IMGS = [','const IMGS = ["%s", '%n,1)
open(p,'w').write(s);print(names)
