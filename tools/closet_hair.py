"""뒷머리 넣기 예(2026-12-23, hair01). 정수리를 512,118에 맞추고, 머리 폭은 정수리에서 30·60·90·120 아래가 155·200·224·238이 되는 크기로 넣음.
어깨 앞으로 내려오는 부분은 _o, 목록 그림 _full은 얼굴을 넣어 만듦. 새 머리는 index.html의 HAIR에 [뒤, 앞(_o), 앞머리]로 등록. 묶은 머리는 front2를 쓰고 backHair 목록에 추가."""
import cv2,subprocess,re,json,sys
import numpy as np
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import os,sys
RT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';S='/home/claude/pc/inbox/hair01.png'
def add(n,l,box,x):
    a=cv2.imread(S);m=np.full_like(a,255);x0,y0,x1,y1=box;m[y0:y1,x0:x1]=a[y0:y1,x0:x1];p='/tmp/%s.png'%n;cv2.imwrite(p,m)
    subprocess.run(['python3','tools/closet_fit.py','add',n,l,p]+x.split(),cwd=RT,check=True)
add('h_wave','굵은 웨이브',(0,0,415,600),'--anchor 210,49 --at 512,118 --scale 1.22 --holes 40')
add('h_twin','높은 양갈래',(416,0,832,600),'--anchor 624,84 --at 512,118 --scale 1.26 --holes 40')
add('h_half','리본 반묶음',(0,600,415,1248),'--anchor 208,668 --at 512,118 --scale 1.17 --holes 40')
add('h_side','옆으로 땋은 머리',(440,600,832,1248),'--anchor 620,649 --at 512,117 --scale .97,1.06 --holes 40')
s=open(RT+'closet/index.html').read();a=s.index('const META=')+11;b=s.index(';\n',a);M=json.loads(s[a:b])
G=RT+'closet/img/'
# 옆 땋은 머리: 어깨 앞으로 내려오는 부분
i=Image.open(G+'h_side.webp').convert('RGBA');px,py=M['pos']['h_side'];f=lambda x,y:((512+(x-620)*.97)-px,(117+(y-649)*1.06)-py)
m=Image.new('L',i.size,0);ImageDraw.Draw(m).polygon([(x-px,y-py) for x,y in[(549,380),(700,370),(720,500),(720,760),(520,760),(540,470),(566,441),(557,431),(551,416),(548,398)]],fill=255);m=m.filter(ImageFilter.GaussianBlur(1))
e=np.array(m.filter(ImageFilter.GaussianBlur(2.2))).astype(float)/255;e=np.clip((e-.5)/.42,0,1);e[:max(0,int(392-py))]=1;q=np.array(i).astype(float);q[...,:3]*=(.42+.58*e)[...,None];o=Image.fromarray(q.astype(np.uint8));o.putalpha(ImageChops.multiply(i.getchannel('A'),m));bb=o.getbbox();o.crop(bb).save(G+'h_side_o.webp',quality=90);M['pos']['h_side_o']=[px+bb[0],py+bb[1]]
# 반묶음 리본은 얼굴 뒤라 안 보이므로, 같은 리본을 머리 위로 살짝 보이게 올림
i=Image.open(G+'h_half.webp').convert('RGBA');px,py=M['pos']['h_half'];A=np.array(i).astype(int)
c=(np.array([130,805,285,865])-[208,668,208,668])*1.17+[512-px,118-py]*2;c=[int(v) for v in c];r=i.crop(c);q=np.array(r).astype(int)
pk=((q[...,0]-q[...,2]>25)&(q[...,0]>170)).astype(np.uint8);pk=cv2.morphologyEx(pk,cv2.MORPH_CLOSE,np.ones((7,7)));n,lb,st,_=cv2.connectedComponentsWithStats(pk);pk=(lb==1+np.argmax(st[1:,4])).astype(np.uint8);pk=cv2.dilate(pk,np.ones((3,3)),iterations=2);pk=cv2.morphologyEx(cv2.copyMakeBorder(pk,9,9,9,9,cv2.BORDER_CONSTANT),cv2.MORPH_OPEN,cv2.getStructuringElement(2,(7,7)))[9:-9,9:-9]
r.putalpha(Image.fromarray((cv2.GaussianBlur(pk*255.,(0,0),1)*(q[...,3]/255)).astype(np.uint8)));r=r.crop(r.getbbox());print('bow',r.size)
F=np.array(i).astype(float);P=((F[...,0]-F[...,1]>24)&(F[...,0]>118)).astype(np.uint8);x0,y0=int(512-px+(128-208)*1.17),int(118-py+(800-668)*1.17);Z=np.zeros_like(P);Z[y0:y0+178,x0:x0+192]=1;P*=Z;P=cv2.dilate(cv2.morphologyEx(P,cv2.MORPH_CLOSE,np.ones((9,9))),np.ones((5,5)));L=cv2.GaussianBlur(F[...,:3].mean(-1),(0,0),3);B=np.stack([78+(L-120)*.12,63+(L-120)*.1,54+(L-120)*.09],-1);K=cv2.GaussianBlur(P*1.,(0,0),1.5)[...,None];F[...,:3]=F[...,:3]*(1-K)+B*K;i=Image.fromarray(F.clip(0,255).astype(np.uint8))
top=26;n=Image.new('RGBA',(i.width,i.height+top));cx=512-px;n.alpha_composite(r,(int(cx-r.width/2),4));n.alpha_composite(i,(0,top));n.save(G+'h_half.webp',quality=90);M['pos']['h_half']=[px,py-top]
t=n.copy();t.thumbnail((240,240));t.save(G+'h_half_full.webp',quality=88)
for k,fr in(('h_wave','front'),('h_twin','front2'),('h_half','front'),('h_side','front')):
    t=Image.new('RGBA',(1024,1536))
    for l in(k,'body',k+'_o',fr):
        if l not in M['pos']:continue
        u=Image.new('RGBA',t.size);u.paste(Image.open(G+l+'.webp').convert('RGBA'),tuple(M['pos'][l]))
        if l=='body':v=Image.new('L',t.size,0);ImageDraw.Draw(v).polygon([(380,100),(644,100),(644,330),(585,350),(545,381),(512,391),(479,381),(439,350),(380,330)],fill=255);u.putalpha(ImageChops.multiply(u.getchannel('A'),v))
        t.alpha_composite(u)
    t=t.crop(t.getbbox());t.thumbnail((240,240));t.save(G+k+'_full.webp',quality=88)
s=s[:a]+json.dumps(M,separators=(',',':'),ensure_ascii=False)+s[b:]
if 'h_wave:[' not in s:
    s=s.replace("const HAIR={","const HAIR={h_wave:['h_wave','','front'],h_twin:['h_twin','','front2'],h_half:['h_half','','front'],h_side:['h_side','h_side_o','front'],",1)
    s=s.replace("k!=='h_buns'&&k!=='h_pony')return","!['h_buns','h_pony','h_twin'].includes(k))return",1)
open(RT+'closet/index.html','w').write(s)
w=open(RT+'closet/sw.js').read();import os
w=re.sub(r"const IMGS = \[.*?\];",lambda m:"const IMGS = "+json.dumps(sorted(f[:-5] for f in os.listdir(G) if f.endswith('.webp')))+";",w,flags=re.S);open(RT+'closet/sw.js','w').write(w)
