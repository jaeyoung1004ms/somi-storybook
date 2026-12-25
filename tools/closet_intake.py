#!/usr/bin/env python3
"""소미의 옷장 방 꾸미기용 가구 그림 넣기. 흰 배경에 4칸(2x2)으로 그린 한 장을 자동으로 잘라 closet/img/에 저장한다.
사용: python3 tools/closet_intake.py 그림.png u_bed2:h2 u_sofa2 u_rug2:s.55 -      (읽는 순서대로 이름 4개, - 는 건너뛰기)
  :h1/:h2 흰 틈 뚫기(조심/많이), :s.55 러그처럼 납작하게, 그림에 회색 그림자가 있으면 맨 뒤에 --shadow
그다음 closet/room.js의 T(이름·높이·종류)와 DR(서랍), 필요하면 TOP·SIT·LIT·DY에 추가하고 closet/sw.js의 IMGS와 VERSION을 고친다."""
import sys
import numpy as np, cv2
from PIL import Image
def one(k,b,holes,sq=1):
    x0,y0,x1,y1=b; a=np.array(Image.open(k).convert('RGB').crop(b)).astype(np.float32); lo=a.min(-1); sat=a.max(-1)-lo; lum=a.mean(-1)
    loose=((lo>246)&(sat<6)).astype(np.uint8); n,lb,st,_=cv2.connectedComponentsWithStats(loose,connectivity=4); ed=set(lb[0])|set(lb[-1])|set(lb[:,0])|set(lb[:,-1]); ed.discard(0) if lb.max()==0 else None
    B=np.isin(lb,[j for j in ed if j and st[j,4]>30]).astype(np.uint8)
    if holes:
        s=((lo>(250 if holes==1 else 246))&(sat<(4 if holes==1 else 7))).astype(np.uint8); n,lh,sh,_=cv2.connectedComponentsWithStats(s,connectivity=4)
        for j in range(1,n):
            if sh[j,4]>(90 if holes==1 else 40) and a[lh==j].mean()>(253 if holes==1 else 251.5): B|=(lh==j).astype(np.uint8)
    if False:  # glowing lights: fade the glow instead of keeping its white
        al=np.clip((253-lo)/75,0,1); al[al<.05]=0; q=np.maximum(al,.08)[...,None]; i=Image.fromarray(np.dstack([np.clip((a-253*(1-q))/q,0,255),al*255]).round().astype(np.uint8)); return i.crop(i.getbbox())
    d=cv2.distanceTransform(1-B,cv2.DIST_L2,5); al=np.ones(lum.shape,np.float32); e=d<=2.3; al[e]=np.clip((252-lum[e])/80,0,1); al[B>0]=0
    n,lb,st,_=cv2.connectedComponentsWithStats((al>.15).astype(np.uint8)); al[np.isin(lb,[j for j in range(1,n) if st[j,4]<60])]=0
    q=np.maximum(al,.08)[...,None]; rgb=np.clip((a-253*(1-q))/q,0,255); i=Image.fromarray(np.dstack([rgb,al*255]).round().astype(np.uint8)); i=i.crop(i.getbbox())
    if sq!=1:i=i.convert('RGBa').resize((i.width,round(i.height*sq)),Image.LANCZOS).convert('RGBA')
    return i
def boxes(a):
    m=((a.min(-1)<232)|(a.max(-1).astype(int)-a.min(-1)>16)).astype(np.uint8); m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3))); m=cv2.dilate(m,np.ones((25,25))); n,l,s,c=cv2.connectedComponentsWithStats(m); H,W=m.shape; B=[None]*4
    for j in range(1,n):
        if s[j,4]<4000: continue
        q=(c[j][1]>H/2)*2+(c[j][0]>W/2); x,y,w,h=s[j,:4]; b=(x,y,x+w,y+h); B[q]=b if B[q] is None else (min(B[q][0],b[0]),min(B[q][1],b[1]),max(B[q][2],b[2]),max(B[q][3],b[3]))
    return B
def shadow(im,b):
    a=np.array(im.crop(b).convert('RGB')).astype(np.float32); lum=a.mean(-1); sat=a.max(-1)-a.min(-1); m=((lum>205)&(sat<20)).astype(np.uint8); n,l=cv2.connectedComponents(m,connectivity=4); e=np.unique(np.concatenate([l[0],l[-1],l[:,0],l[:,-1]])); g=np.isin(l,e[e>0]); al=np.ones(lum.shape,np.float32); al[g]=np.clip((250-lum[g])/190,0,1); d=cv2.distanceTransform((~g).astype(np.uint8),cv2.DIST_L2,3)
    rgb=a.copy(); rgb[g]=(70,50,46); ed=(~g)&(d<=1.5); al[ed]=np.clip((250-lum[ed])/70,.3,1); return Image.fromarray(np.dstack([rgb,al*255]).astype(np.uint8))

if __name__=='__main__':
    A=[x for x in sys.argv[1:] if x!='--shadow']; f=A[0]; im=Image.open(f).convert('RGB')
    for nm,b in zip(A[1:],boxes(np.array(im))):
        if nm=='-' or not b: print('건너뜀',nm); continue
        n,*o=nm.split(':'); h=int(o[0][1]) if o and o[0][0]=='h' else 0; q=float(o[0][1:]) if o and o[0][0]=='s' else 1
        i=shadow(im,b) if '--shadow' in sys.argv else one(f,b,h,q)
        i=i.crop(i.getchannel('A').point(lambda v:255*(v>8)).getbbox()); i.save(f'closet/img/{n}.webp',quality=89); print(n,i.size)
