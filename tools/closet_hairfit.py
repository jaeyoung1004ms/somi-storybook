#!/usr/bin/env python3
"""앞머리와 뒷머리의 머리통 윤곽을 하나로 맞추고 하얀 부스러기를 지움 (저장소 맨 위에서. 새 머리를 넣은 뒤 다시 실행해도 됨)
  python3 tools/closet_hairfit.py            모든 h_ r_ 그림
  python3 tools/closet_hairfit.py h_이름 ... 그 머리만
기준은 기본 앞머리(front, 묶은 머리는 front2). 머리통 가운데(512,240)에서 바깥으로 잰 거리를 기준에 맞춰 밀거나 당김. 귀 아래(y 270~345)로 갈수록 원래 모양을 지킴."""
import sys,json,re,os,numpy as np,cv2
from PIL import Image
G='closet/img/';C=(512.,240.);NA=1440
s=open('closet/index.html',encoding='utf-8').read();a=s.index('const META=')+11;b=s.index(';\n',a);M=json.loads(s[a:b]);HA={k:(p,o,f) for k,p,o,f in re.findall(r"(h_\w+):\['(\w*)','(\w*)','(\w+)'\]",s[s.index('const HAIR='):].split('\n')[0])}
def lay(k):
    c=Image.new('RGBA',(1024,1536));c.paste(Image.open(G+k+'.webp').convert('RGBA'),tuple(M['pos'][k]));return np.array(c)
def save(k,A,q=92):
    im=Image.fromarray(A.clip(0,255).astype(np.uint8));bb=im.getchannel('A').point(lambda v:255*(v>4)).getbbox();im.crop(bb).save(G+k+'.webp',quality=q,method=5);M['pos'][k]=[bb[0],bb[1]]
TH=np.arange(NA)*2*np.pi/NA
def radius(A): # 가운데에서 처음 바깥으로 나가는 거리(앞머리는 얼굴 자리가 비었으므로 가장 먼 곳에서 안쪽으로)
    r=np.arange(60,230,.5);X=C[0]+np.cos(TH)[:,None]*r;Y=C[1]+np.sin(TH)[:,None]*r;v=cv2.remap(A[...,3],X.astype(np.float32),Y.astype(np.float32),cv2.INTER_LINEAR)>128;return r,v
def outer(A):r,v=radius(A);return np.where(v.any(1),r[len(r)-1-np.argmax(v[:,::-1],1)],np.nan)
def first(A):r,v=radius(A);w=v[:,60:];e=np.argmax(~w,1);return np.where(w.all(1),999,r[60+e])
def smooth(v,sg=10):
    i=np.arange(NA);g=np.isfinite(v)
    if g.sum()<20:return np.zeros(NA)
    v=np.interp(i,i[g],v[g],period=NA);k=np.exp(-.5*(np.arange(-40,41)/sg)**2);k/=k.sum();return np.convolve(np.r_[v[-40:],v,v[:40]],k,'valid')
yy,xx=np.mgrid[0:1536,0:1024].astype(np.float32);RR=np.hypot(xx-C[0],yy-C[1]);AN=(np.arctan2(yy-C[1],xx-C[0])%(2*np.pi))*NA/(2*np.pi)
FADE=np.clip((345-yy)/75,0,1);FADE=FADE*FADE*(3-2*FADE);YE=C[1]+np.sin(TH)*125
def push(A,sh,R): # sh>0 이면 안쪽으로. 바깥 46px만 움직이고, 그 밖에 붙은 것(똥머리 등)은 통째로 따라감
    f=lambda t:cv2.remap(np.r_[t,t[:1]].astype(np.float32)[None],AN,np.zeros_like(AN),cv2.INTER_LINEAR);S=f(sh)*FADE;E=f(R);t=np.clip((RR-(E-46))/46,0,1);S=S*t*t*(3-2*t)
    S*=np.clip((330-RR)/90,0,1);q=np.maximum(RR,1);X=xx+S*(xx-C[0])/q;Y=yy+S*(yy-C[1])/q;P=A.astype(np.float32);P[...,:3]*=P[...,3:]/255;P=cv2.remap(P,X,Y,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT).clip(0,255);P[...,:3]*=255/np.maximum(P[...,3:],1);return P
def clean(A): # 머리카락 가장자리에 남은 흰 종이색을 지움
    A=A.astype(np.float32).copy();c=A[...,:3];lo=c.min(2);sat=c.max(2)-lo;al=A[...,3];pk=cv2.dilate(((c[...,0]-c[...,1]>28)&(al>60)).astype(np.uint8),np.ones((25,25),np.uint8))>0 # 리본 둘레는 건드리지 않음
    w=(sat<45)&~pk&(al>0);A[w&(lo>140)&(al<250),:3]=(96,76,66);A[w&(lo>140)&(al<250),3]*=.7;k=w&(lo>222)&(al>=250)&(cv2.dilate((al<120).astype(np.uint8),np.ones((13,13),np.uint8))>0);A[k,3]=0;return A
if __name__=='__main__':
    REF={f:smooth(outer(lay(f)),3) for f in('front','front2')};
    # 묶은 머리용 앞머리의 옆 끝: 귀 옆으로 튀어나온 모서리를 비스듬히 다듬음
    for k in[k for k in M['pos'] if k=='front2' or k[:2]=='r_' and k.endswith('_t')]:
        A=lay(k).astype(np.float32);A[...,3]*=np.where((yy>246)&(yy<290),np.clip((125.5-(yy-246)*.2-np.abs(xx-C[0]))/1.5,0,1),1);save(k,A)
    only=sys.argv[1:];UP=YE<262
    for k in sorted(M['pos']):
        if k[:2]!='r_' or only and k not in only:continue
        A=clean(lay(k));R=outer(A);f='front2' if k.endswith('_t') else 'front';d=R-REF[f];d=np.where(UP&(np.abs(d)<22),d,np.nan);print(k,'어긋남',np.nanmax(np.abs(d)).round(1));save(k,push(A,smooth(d,4),smooth(R,3)))
    for h,(p,o,f) in HA.items():
        if only and h not in only:continue
        A=clean(lay(p));R=first(A);T=np.where(f=='front2',np.interp(YE,[212,240],[-2,1.8]),-2);d=R-(REF[f]+T);d=np.where(UP&(d<24)&(d>(-24 if f=='front2' else -14)),d,np.nan);m=np.nanmax(d) if np.isfinite(d).any() else 0;print(h,'밖으로',round(float(m),1));sh=smooth(d,4);sh=np.where((f=='front2')&(YE>212),sh,np.maximum(sh,0));save(p,push(A,sh,np.where(R>900,REF[f],R)))
        if o:save(o,clean(lay(o)))
    s=s[:a]+json.dumps(M,separators=(',',':'))+s[b:];open('closet/index.html','w',encoding='utf-8').write(s)
