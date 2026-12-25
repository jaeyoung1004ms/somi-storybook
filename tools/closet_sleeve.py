#!/usr/bin/env python3
"""짧게 그려진 긴소매를 손목(y 795)까지 늘림. 소매만 팔을 따라 세로로 펴고 몸통은 그대로. 한 번만 실행할 것.
사용: python3 tools/closet_sleeve.py t_이름=소매끝y ..."""
import re,sys,numpy as np,cv2
from PIL import Image
AX=[(440,382),(480,371),(540,366),(600,358),(660,341),(720,324),(780,308),(810,290)]
CL=[(425,470),(414,540),(404,600),(394,650),(384,690),(376,720),(363,760),(350,800)]
xl=lambda y:np.interp(y,[a for a,_ in AX],[b for _,b in AX]);ed=lambda y:np.interp(y,[b for _,b in CL],[a for a,_ in CL])
Y0,END=500,795
for q in sys.argv[1:]:
    n,e=q.split('=');e=int(e);s=open('closet/index.html').read();P=re.search(r'"%s":\[(-?\d+),(-?\d+)\]'%n,s);px,py=map(int,P.groups())
    A=re.search(r'"arm":\{(.*?)\]\]\}',s)[1]+']]';G=re.search(r'"%s":(\[\[.*?\]\])'%n,A);G=eval(G[1]) if G else []
    def E(y):
        v=ed(y)
        if len(G):v=np.interp(y,[600]+[a for a,_ in G],[404]+[b for _,b in G]) if y>600 else v
        return v
    im=Image.open(f'closet/img/{n}.webp').convert('RGBA');c=Image.new('RGBA',(1024,1536));c.paste(im,(px,py));a=np.array(c.convert('RGBa')).astype('float32');out=a.copy()
    k=(END-Y0)/(e-Y0);yy=np.arange(1536);ys=np.where(yy>Y0,Y0+(yy-Y0)/k,yy)
    X=np.arange(1024)
    for side in(0,1):
        b=a[:,::-1] if side else a;sl=b.copy();to=b.copy()
        for y in range(Y0,1536):
            m=np.clip(E(y)+1.5-X,0,1)[:,None];sl[y]*=m;to[y]*=np.clip(X-(E(y)-3),0,1)[:,None]
        mx=np.zeros((1536,1024),'float32');my=np.zeros_like(mx)
        for y in range(1536):mx[y]=X-(xl(y)-xl(ys[y])if y>Y0 else 0);my[y]=ys[y]
        w=cv2.remap(sl,mx,my,cv2.INTER_CUBIC,borderValue=(0,0,0,0)).clip(0,255);r=w+to*(1-w[...,3:]/255);r[:Y0]=b[:Y0]
        if side:r=r[:,::-1];out[:,512:]=r[:,512:]
        else:out[:,:512]=r[:,:512]
    o=Image.fromarray(np.minimum(out,out[...,3:]).clip(0,255).astype('uint8'),'RGBa').convert('RGBA');bb=o.getchannel('A').point(lambda v:255*(v>6)).getbbox();o.crop(bb).save(f'closet/img/{n}.webp',quality=92)
    s=s[:P.start()]+'"%s":[%d,%d]'%(n,bb[0],bb[1])+s[P.end():];open('closet/index.html','w').write(s);print(n,bb)
