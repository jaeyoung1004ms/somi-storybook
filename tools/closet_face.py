#!/usr/bin/env python3
"""표정 넣기: 견본(samples/face-sample.png)을 보고 그린 얼굴 4개짜리 그림에서 눈·볼·입만 오려 x_이름으로. 저장소 맨 위에서 실행.
사용: python3 tools/closet_face.py 그림(1024x1536).png x_a:이름 x_b:이름 x_c:이름 x_d:이름"""
import sys,json,re,numpy as np,cv2
from PIL import Image
sys.path.insert(0,'tools');import closet_fit as F
P='closet/img/%s.webp'
def main(f,L):
    s,a,b,M=F.read();ref=Image.new('RGBA',(1024,1536),'white')
    for n in('back','body','front'):ref.alpha_composite(F.canvas(Image.open(P%n).convert('RGBA'),M['pos'][n]))
    def mark(v,nb=9):   # 귀 바깥 끝 둘, 턱 끝, 정수리
        v=v.astype(int);k=((v[...,0]>225)&(v[...,1]>180)&(v[...,1]<246)&(v[...,2]>140)&(v[...,0]-v[...,2]>14)).astype(np.uint8);k=cv2.morphologyEx(k,cv2.MORPH_OPEN,np.ones((3,3),np.uint8));w=np.where(v.min(-1)<170);top=w[0].min();n,l,st,_=cv2.connectedComponentsWithStats(k)
        big=[q for q in range(1,n) if st[q,4]>60];x=min(st[q,0] for q in big);X=max(st[q,0]+st[q,2] for q in big);mid=int((x+X)/2);return x,X,top,mid
    def chin(v,mid,y0):   # 가운데 줄에서 입 아래 처음 만나는 턱선
        g=v[:,mid-3:mid+4].mean((1,2));y=y0
        while g[y]>150:y+=1
        return y
    R=np.array(ref.convert('RGB'));r=R[90:400,350:674];x,X,top,mid=mark(r);c0=chin(r,mid,265);print('기준',x,X,top,c0)
    sh=np.array(Image.open(f).convert('RGB'));O={}
    for i,t in enumerate(L):
        n,lb=t.split(':');c=sh[i//2*768:i//2*768+768,i%2*512:i%2*512+512];u,U,tp,md=mark(c);kx=(U-u)/(X-x);cy=chin(c,md,int(tp+(265-top)*kx));ky=(cy-tp)/(c0-top)
        if abs(ky/kx-1)>.04:ky=kx;cy=tp+(c0-top)*ky   # 혀나 입을 턱으로 잘못 본 경우
        print(n,u,U,tp,cy,'배율',round(kx,3),round(ky,3))
        A=np.array([[kx,0,(u+U)/2-(x+X)/2*kx],[0,ky,cy-c0*ky]],np.float32);q=cv2.warpAffine(cv2.GaussianBlur(c,(0,0),.5*kx),A,(324,330),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderValue=(255,255,255)).astype(np.float32);O[n]=(lb,q)
    x0,y0=M['pos']['x_happy'];K=np.array(Image.open(P%'x_happy').convert('RGBA'))[...,3].astype(np.float32)/255;h,w=K.shape;oy,ox=y0-90,x0-350
    bd=np.array(F.canvas(Image.open(P%'body').convert('RGBA'),M['pos']['body']).convert('RGB')).astype(np.float32)[y0:y0+h,x0:x0+w]
    for n,(lb,q) in O.items():
        z=q[oy:oy+h,ox:ox+w];al=K.copy()
        skin=lambda v:(v[...,0]>228)&(v[...,1]>195)&(v[...,2]>165)
        ok=(al>.9)&skin(z)&skin(bd);ok[:60]=False;d=np.median((bd-z)[ok],0);z=z+d   # 살색 맞추기
        dark=((z.mean(-1)<150)|(np.abs(z-z.mean(-1,keepdims=True)).max(-1)<14)&(z.mean(-1)<205)).astype(np.uint8)
        # 앞머리가 덮는 위쪽: 눈썹보다 위의 머리카락은 빼고, 원래 이마가 보이게
        lab,cn=cv2.connectedComponents(dark)[1],0;hair=np.isin(lab,[v for v in np.unique(np.concatenate([lab[int(h*.12)],lab[0],lab[int(h*.18)]])) if v]);hair=cv2.dilate(hair.astype(np.uint8),np.ones((7,7)));al*=1-cv2.GaussianBlur(hair.astype(np.float32),(0,0),2)
        Image.fromarray(np.dstack([z.clip(0,255),al*255]).astype(np.uint8)).save(P%n,quality=92,method=6)
    for n in O:   # 목록에 보일 얼굴
        v=Image.new('RGBA',(1024,1536),'white')
        for m,q in(('back',M['pos']['back']),('body',M['pos']['body']),(n,[x0,y0]),('front',M['pos']['front'])):v.alpha_composite(F.canvas(Image.open(P%m).convert('RGBA'),q))
        v.crop((372,112,652,392)).save(P%(n+'_full'),quality=90,method=5)
    def edit(M,s):
        for n,(lb,_) in O.items():
            M['pos'][n]=[x0,y0]
            if n+':' not in s:s=s.replace('const N={',"const N={%s:'%s',"%(n,lb),1)
        return s
    F.finish(edit)
if __name__=='__main__':main(sys.argv[1],sys.argv[2:])
