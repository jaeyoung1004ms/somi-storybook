#!/usr/bin/env python3
"""크로스백: 끈을 지우고 가방 몸통만 b_이름.webp로 만들고 자리(META.pos)를 적음. 끈은 index.html의 STRAP·strap()이 그림.
한 번 실행한 그림에는 다시 쓰지 말 것(원본은 깃 기록 f83bbbe). 새 가방은 아래 표에 한 줄 추가하고 python3 tools/closet_crossbag.py 이름 그림.png
표: 지울 곳(다각형들), 배율, 돌리기(도)"""
import re,sys,io,subprocess
import numpy as np,cv2
from PIL import Image,ImageDraw
CX,TOP=606,752  # 허리 옆 자리: 가방 가운데 x, 위 끝 y
T=dict(
clearheart=([[(0,0),(512,0),(512,342),(0,342)],[(0,300),(128,342),(108,368),(95,388),(87,412),(84,440),(84,480),(80,500),(0,500)],[(512,300),(404,342),(424,368),(437,388),(445,412),(448,440),(448,480),(452,500),(512,500)]],.36,0),
brown=([[(0,0),(216,0),(216,356),(0,356)]],.9,0),
bunny=([[(80,0),(108,0),(108,364),(92,382),(80,382)],[(0,0),(229,0),(229,354),(0,354)],[(184,0),(229,0),(229,374),(201,374),(188,358)]],.78,0),
bearbag=([[(0,0),(80,0),(80,284),(0,286)],[(184,0),(292,0),(292,345),(200,345),(198,326),(188,313)]],.62,9),
starbag=([[(0,0),(60,0),(60,302),(0,304)],[(160,0),(292,0),(292,350),(188,350),(173,340),(160,331)]],.64,10),
strawberry=([[(0,0),(43,0),(43,258),(22,274),(13,292),(0,292)],[(148,0),(253,0),(253,335),(156,335),(157,305),(148,290)]],.72,0),
cloud=([[(0,0),(60,0),(60,270),(44,276),(32,302),(28,312),(0,312)],[(207,0),(275,0),(275,326),(219,326),(208,318)]],.57,0),
catbag=([[(0,0),(274,0),(274,204),(62,204),(60,209),(40,209),(24,225),(24,262),(20,297),(0,300)],[(222,0),(274,0),(274,300),(224,300),(221,280)]],.6,0),
silverstar=([[(0,0),(512,0),(512,463),(0,463)],[(0,0),(160,0),(160,505),(138,512),(90,515),(0,515)],[(225,0),(512,0),(512,545),(285,545),(262,540),(232,520)]],.62,6),
pinklock=([[(0,0),(512,0),(512,504),(0,504)],[(258,0),(512,0),(512,548),(283,548),(270,530),(258,518)]],.62,5),
rainbowbag=([[(0,0),(110,0),(110,215),(80,229),(55,246),(36,268),(28,279),(0,279)],[(190,0),(288,0),(288,300),(247,300),(242,280),(233,262),(215,242),(190,224)]],.53,0))
def make(n,im):
    P,s,r=T[n];im=im.convert('RGBA')
    if n=='rainbowbag':  # 구름의 빈 곳 메우기
        a=np.array(im);z=a[350:390,68:98];h=z[...,3]<250;z[h]=(253,250,243,255);y,x=np.mgrid[350:390,68:98];z[((x-76)/22)**2+((y-368)/19)**2>1]=np.array(im)[350:390,68:98][((x-76)/22)**2+((y-368)/19)**2>1];im=Image.fromarray(a)
    K=4;m=Image.new('L',(im.width*K,im.height*K),255);d=ImageDraw.Draw(m)
    for p in P:d.polygon([(x*K,y*K) for x,y in p],fill=0)
    a=np.array(im);a[...,3]=np.minimum(a[...,3],np.array(m.resize(im.size,Image.LANCZOS)))
    k,l,c,_=cv2.connectedComponentsWithStats((a[...,3]>30).astype('uint8'));g=(l==1+np.argmax(c[1:,4])).astype('uint8');a[...,3]*=cv2.dilate(g,np.ones((3,3),'uint8'));im=Image.fromarray(a).convert('RGBa')
    if r:im=im.rotate(r,Image.BICUBIC,expand=True)
    im=im.convert('RGBA');im=im.crop(im.getchannel('A').point(lambda v:255*(v>40)).getbbox());im=im.convert('RGBa').resize((round(im.width*s),round(im.height*s)),Image.LANCZOS).convert('RGBA')
    im.save(f'closet/img/b_{n}.webp',quality=92);t=open('closet/index.html').read();t,k=re.subn(r'"b_%s":\[[0-9,-]+\]'%n,'"b_%s":[%d,%d]'%(n,CX-im.width//2,TOP),t);assert k==1,n;open('closet/index.html','w').write(t);print(n,im.size)
if len(sys.argv)>2:   # 그림이 네 칸 한 장이면 끝에 칸 번호(1~4). 흰 배경은 저절로 지움
    im=Image.open(sys.argv[2])
    if len(sys.argv)>3:
        sys.path.insert(0,'tools');from closet_fit import cut;c=int(sys.argv[3])-1;im=cut(im.convert('RGB'),(c%2*512,c//2*768,c%2*512+512,c//2*768+768),60)
    make(sys.argv[1],im)
else:
    for n in T:make(n,Image.open(io.BytesIO(subprocess.check_output(['git','show','f83bbbe:closet/img/b_%s.webp'%n]))))
