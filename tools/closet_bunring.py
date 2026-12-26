"""똥머리에 두르는 고리 장식(item72, 2026-12-26)을 넣음. /tmp/up/item72.png 필요. 자리는 index.html의 BUN 표."""
import json,re,os,numpy as np,cv2
from PIL import Image
G='closet/img/';im=Image.open('/tmp/up/item72.png').convert('RGB')
L=[('p_scrunchie','분홍 곱창 머리끈'),('p_pearlring','진주 똥머리 고리'),('p_flowerring','꽃 똥머리 고리'),('p_starring','별 리본 똥머리 고리')]
s=open('closet/index.html').read();i=s.index('const META=')+11;j=s.index(';\n',i);M=json.loads(s[i:j])
for k,(n,l) in enumerate(L):
    a=np.array(im.crop((k%2*512,k//2*768,k%2*512+512,k//2*768+768))).astype(np.float32);bg=(a.min(2)>243).astype(np.uint8);c,lb,st,_=cv2.connectedComponentsWithStats(bg);bg=np.isin(lb,[t for t in range(1,c) if st[t,4]>2500])  # 바깥과 가운데 구멍
    al=cv2.GaussianBlur((~bg).astype(np.float32),(0,0),.9);al=np.clip((al-.35)/.5,0,1);d=np.where((al<1)[...,None],np.minimum(a,cv2.erode(a,np.ones((5,5)))),a)
    p=Image.fromarray(np.dstack([d,al*255]).astype(np.uint8));b=p.getchannel('A').point(lambda v:255*(v>20)).getbbox();x,y,r=(b[0]+b[2])/2,(b[1]+b[3])/2,max(b[2]-b[0],b[3]-b[1])/2;p=p.crop((round(x-r),round(y-r),round(x+r),round(y+r))).resize((300,300),Image.LANCZOS)
    p.save(G+n+'.webp',quality=92,method=5);p.save(G+n+'_full.webp',quality=90);M['pos'][n]=[362,30]
s=s[:i]+json.dumps(M,separators=(',',':'),ensure_ascii=False)+s[j:]
if 'p_scrunchie:' not in s:s=s.replace('const N={','const N={'+','.join("%s:'%s'"%z for z in L)+',',1)
open('closet/index.html','w').write(s)
w=open('closet/sw.js').read();w=re.sub(r"const IMGS = \[.*?\];",lambda m:"const IMGS = "+json.dumps(sorted(f[:-5] for f in os.listdir(G) if f.endswith('.webp')))+";",w,flags=re.S);open('closet/sw.js','w').write(w)
