#!/usr/bin/env python3
"""메이크업 방(closet/makeup.js) 그림 만들기: 원본은 originals 브랜치의 makeup/. 저장소 맨 위에서 python3 tools/closet_makeup.py 폴더
만드는 것(closet/img): mk_face 큰 얼굴, mk_shut 감은 눈 조각, mk_lip·mk_lid·mk_lids 칠할 자리(알파만), mk_t_* 도구, mk_s_* 스티커. 자리 값은 makeup.js의 맨 위 숫자와 같아야 함."""
import sys,numpy as np,cv2
from PIL import Image,ImageDraw,ImageFilter
sys.path.insert(0,'tools');import closet_fit as F
D=sys.argv[1]+'/';G='closet/img/'
def sv(i,n,q=88):i.save(G+n+'.webp',quality=q,method=6);print(n,i.size)
im=Image.open(D+'makeup01.png').convert('RGB');a=np.array(im).astype(np.uint8);v=((a.min(2)<244)|(a.max(2).astype(int)-a.min(2)>10)).astype(np.uint8);v=cv2.morphologyEx(v,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));n,l,st,_=cv2.connectedComponentsWithStats(1-v,connectivity=4)
bg=np.isin(l,[j for j in range(1,n) if j in set(l[0])|set(l[-1])|set(l[:,0])|set(l[:,-1])]);d=cv2.distanceTransform((~bg).astype(np.uint8),cv2.DIST_L2,5);A=np.clip((d-1.2)/1.6,0,1);A[1330:]*=np.clip((1410-np.arange(1330,1536))/80,0,1)[:,None]
sv(Image.fromarray(np.dstack([a,(A*255).astype(np.uint8)])).crop((60,120,984,1420)),'mk_face',90)
sv(Image.open(D+'makeup02.png').convert('RGB').crop((210,690,812,882)),'mk_shut',90)
def al(m,box,n):sv(Image.merge('RGBA',[Image.new('L',m.size,255)]*3+[m]).crop(box),n,90)
r=a.astype(int);z=np.clip((r[...,0]-r[...,1]-27)/20,0,1);w=np.zeros(z.shape);w[985:1050,420:606]=1;z*=w;z=cv2.morphologyEx(z.astype(np.float32),cv2.MORPH_CLOSE,np.ones((7,7),np.uint8));z=cv2.GaussianBlur(z,(0,0),1.2);al(Image.fromarray((z*255).astype(np.uint8)),(412,980,612,1056),'mk_lip')
V=lambda P:[(x/1.087+160,y/1.087+640) for x,y in P];MR=lambda P:[(762-x,y) for x,y in P]
def lid(P,n,bl):
    m=Image.new('L',(1024,1536));dr=ImageDraw.Draw(m)
    for q in(P,MR(P)):dr.polygon(V(q),fill=255)
    al(m.filter(ImageFilter.GaussianBlur(bl)),(210,660,812,860),n)
lid([(84,124),(104,88),(140,66),(190,56),(240,64),(272,90),(288,140),(262,122),(235,106),(195,98),(150,102),(118,118),(100,134)],'mk_lid',6)
lid([(100,176),(104,140),(132,108),(178,92),(228,96),(266,122),(288,168),(280,182),(240,190),(190,194),(140,190)],'mk_lids',7)
def cells(f,L,sz,p,h=0):
    s=Image.open(D+f+'.png').convert('RGB')
    for i,k in enumerate(L):
        if not k:continue
        x,y=i%2*512,i//2*768;q=F.cut(s,(x,y,x+512,y+768),h);q=q.crop(q.getbbox());q.thumbnail((sz,sz),Image.LANCZOS);sv(q,p+k,86)
cells('item35',['lip','blush','lid','glit'],230,'mk_t_');cells('item36',['foam','spray','towel',''],260,'mk_t_');cells('item42',['gloss','brush','comb','mirror'],230,'mk_t_')
cells('item36',['','','','pack'],760,'mk_t_')
q=Image.open(G+'mk_t_pack.webp').convert('RGBA');m=Image.new('L',(q.width*4,q.height*4),255);dr=ImageDraw.Draw(m)
for x,y,w,h in((116,188,82,51),(266,188,82,51),(191,336,99,40)):dr.ellipse([(x-w/2)*4,(y-h/2)*4,(x+w/2)*4,(y+h/2)*4],fill=0)
q.putalpha(Image.fromarray(np.minimum(np.array(q.getchannel('A')),np.array(m.resize(q.size,Image.LANCZOS)))));sv(q,'mk_t_pack')
cells('item37',['star','heart','daisy','butter'],220,'mk_s_');cells('item38',['snow','rainbow','gem','berry'],220,'mk_s_');cells('item39',['moon','pearl','bow','cat'],260,'mk_s_');cells('item40',['shoot','cloud','cherry','crown'],220,'mk_s_');cells('item41',['jewel','scale','vine','bunny'],300,'mk_s_')
b=Image.new('RGB',(1500,1500),(160,200,225));f=Image.open(G+'mk_face.webp');b.paste(f,(0,0),f);x=900
for j,n in enumerate(('mk_lip','mk_lid','mk_lids','mk_shut')):
    t=Image.open(G+n+'.webp').convert('RGBA')
    if n!='mk_shut':t=Image.merge('RGBA',[Image.new('L',t.size,c) for c in(200,40,80)]+[t.getchannel('A')])
    b.paste(t,(880,60+j*230),t)
t=Image.open(G+'mk_t_pack.webp');t.thumbnail((400,400));b.paste(t,(950,1000),t);b.resize((900,900)).save('/tmp/mk.jpg')
