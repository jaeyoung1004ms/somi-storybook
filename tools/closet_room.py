#!/usr/bin/env python3
"""방 배경(1024x1536)을 놀이방용 넓은 그림 w_이름(3612x1240)과 옷장 배경 bg_이름으로 만듦.
사용: python3 tools/closet_room.py 그림.png 이름 종류   종류: tile(타일 벽+원근 체크 바닥) stripe(줄무늬 벽+원근 체크 바닥) wood(좌우로 접어 잇기) out(바깥)
바닥선(벽 아래 흰 몰딩의 끝)은 1118쯤이어야 함. 이음새가 안 보이게 무늬의 주기를 스스로 찾아 반복함."""
import sys
import numpy as np, cv2
FL=1118; BASE=1052; W=4096
def flat(a):  # 넓은 얼룩만 고르게
    m=cv2.GaussianBlur(a,(0,0),90,borderType=cv2.BORDER_REFLECT); return a*(a.mean((0,1))/m)
def period(s,lo,hi):
    s=s-cv2.GaussianBlur(s[None],(0,0),60)[0]; L=np.arange(lo,hi,.25); x=np.arange(len(s)); best=[]
    for p in L:
        e=[]
        for n in(1,2,3):
            k=x[x+n*p<len(s)-1]; v=np.interp(k+n*p,x,s); e.append(np.corrcoef(s[k],v)[0,1])
        best.append(np.mean(e))
    i=int(np.argmax(best)); return L[i],best[i]
def mirror(a):  # 흐린 가장자리를 잘라 내고 접어 이음
    a=cv2.resize(a[:,26:-26],(1024,a.shape[0]),interpolation=cv2.INTER_CUBIC); return np.concatenate([a,a[:,::-1],a,a[:,::-1]],1)
def loop(z,L0,B=26,go=9):  # 가로로 L마다 되풀이되게: 시작 띠와 가장 닮은 곳을 찾아 겹쳐 섞음
    a=z[:,:B+30]; c=[(np.abs(z[:,L:L+B+30]-a).mean(),L) for L in range(int(L0)-go,int(L0)+go+1) if L+B+30<=z.shape[1]]; e,L=min(c); o=z[:,:L].copy(); t=np.linspace(0,1,B)[None,:,None]; o[:,:B]=z[:,L:L+B]*(1-t)+z[:,:B]*t; print('  되풀이',L,round(float(e),1)); return o
def tilex(o,w,off=0): return o[:,(np.arange(w)+off)%o.shape[1]]
def wall(a,kind):
    w=flat(a[:BASE]); lum=w.mean(-1)
    if kind=='stripe':
        z=w[:,20:800]; p,c=period(z.mean((0,2)),45,90); n=int((z.shape[1]-2)/p); print('줄 주기',p,round(c,2),n)
        X=(np.arange(W)%(n*p)).astype(np.float32); return cv2.remap(z,X[None].repeat(BASE,0),np.arange(BASE,dtype=np.float32)[:,None].repeat(W,1),cv2.INTER_LINEAR)
    z=w[370:BASE-14,12:]; g=z.mean(-1); d=g-cv2.GaussianBlur(g,(0,0),50); F=np.abs(np.fft.rfft2(d))   # 체크는 두 칸이 한 주기
    q=[period(np.array([(d[:,x:x+1]*d[:,200:201]).mean() for x in range(d.shape[1])],np.float32),110,150)[0],period(np.array([(d[y:y+1]*d[200:201]).mean() for y in range(d.shape[0])],np.float32),110,150)[0]]
    px,py=q; o=loop(z,int((z.shape[1]-60)/px)*px); o=np.swapaxes(loop(np.swapaxes(o,0,1),int((z.shape[0]-60)/py)*py),0,1); print('타일 주기',px,py)
    return tilex(o,W)[(np.arange(BASE)-BASE+14)%o.shape[0]]
def floor(a,kind):
    f=flat(a[FL:]); h=f.shape[0]; y=np.arange(h)+FL; g=f.mean(-1); best=None
    N=400
    def un(im,cx,yv,R):
        X=np.linspace(-R,R,N); mx=(cx+X[None]*(y[:,None]-yv)).astype(np.float32); return cv2.remap(im,mx,np.arange(h,dtype=np.float32)[:,None].repeat(N,1),cv2.INTER_LINEAR)
    for yv in range(300,980,20):
        for cx in range(452,573,10):
            R=480/(1535-yv); u=un(g,cx,yv,R); e=np.abs(np.diff(u[12:],axis=1).mean(0)).mean()   # 세로 줄이 곧게 서면 커짐
            v=u[12:]-u[12:].mean(1,keepdims=True); s=np.abs(np.gradient(v,axis=1)); e=s.mean(0).std()/s.mean()
            if best is None or e>best[0]: best=(e,cx,yv)
    e,cx,yv=best; R=480/(1535-yv); u=un(g,cx,yv,R); v=u-u.mean(1,keepdims=True); s=np.abs(np.gradient(v,axis=1)).mean(0).astype(np.float32); p,c=period(s,12,130); print('바닥',best,'칸',p,round(c,2))
    # 원근을 펴서(가로 K칸/단위) 되풀이되는 무늬를 만든 뒤, 넓은 방에 맞게 다시 기울임
    K=900; q=p*2*R/(N-1); X=np.arange(int(2*R*K))/K-R; X=X[X>X[0]+(.0 if kind=='stripe' else R*1.04)] if kind!='stripe' else X
    z=cv2.remap(f,(cx+X[None]*(y[:,None]-yv)).astype(np.float32),np.arange(h,dtype=np.float32)[:,None].repeat(len(X),1),cv2.INTER_LINEAR)
    P=2*q*K; o=loop(z,int((len(X)-60)/P)*P)
    V=-1800.; x=np.arange(W)-W/2; s0=(FL-yv)*1.25/(FL-V); u=(x[None]/((y[:,None]-V)*s0)*K).astype(np.float32)%o.shape[1]
    o=np.concatenate([o,o[:,:4]],1); return cv2.remap(o,u.astype(np.float32),np.arange(h,dtype=np.float32)[:,None].repeat(W,1),cv2.INTER_LINEAR)
def main(f,name,kind):
    a=cv2.imread(f).astype(np.float32); assert a.shape[:2]==(1536,1024)
    if kind in('tile','stripe'):
        w=wall(a,kind); fl=floor(a,kind); b=mirror(flat(a[BASE:FL])); big=np.concatenate([w,b,fl]); big[BASE-2:BASE+2]=cv2.GaussianBlur(big[BASE-6:BASE+6],(1,5),1)[4:8]
        bg=np.concatenate([w[:,W//2-512:W//2+512],b[:,:1024],a[FL:]])
    else: big=mirror(a if kind=='out' else np.concatenate([flat(a[:760]),a[760:]])); bg=a
    s=3612/W; o=cv2.resize(big,(3612,round(1536*s)),interpolation=cv2.INTER_AREA); t=round(FL*s)-873; o=o[t:t+1240]
    if o.shape[0]<1240: o=np.pad(o,((0,1240-o.shape[0]),(0,0),(0,0)),'edge')
    cv2.imwrite(f'closet/img/w_{name}.webp',o.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84]); cv2.imwrite(f'closet/img/bg_{name}.webp',bg.clip(0,255).astype(np.uint8),[cv2.IMWRITE_WEBP_QUALITY,84])
if __name__=='__main__': main(*sys.argv[1:4])
