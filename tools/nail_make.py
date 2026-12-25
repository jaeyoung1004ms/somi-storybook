"""네일 가게 그림 만들기: python3 tools/nail_make.py 폴더   (nail01, item43~48, room10.png가 있는 폴더 → nail/img/*.webp)
손은 왼손 한 장만 쓰고 오른손은 앱이 뒤집음. 새 장식은 S에 그림과 이름 네 개(왼위, 오른위, 왼아래, 오른아래)를 더하고 nail/nail.js의 CH에도 적을 것"""
import sys,os,numpy as np,cv2
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');D=sys.argv[1]
S=dict(item43=['b0','b1','b2','b3'],item44=['brush','file','dryer','bowl'],item45=['star','gem','daisy','ribbon'],item46=['berry','cat','rainbow','snow'],item47=['pearl','fly','moon','cherry'],item48=['r0','r1','r2','r3'])
def cut(i,small=160):
    bg=(i.min(2)>239).astype(np.uint8);bg=np.pad(bg,1,constant_values=1);l=cv2.connectedComponents(bg,connectivity=4)[1];m=(l!=l[0,0]).astype(np.uint8)[1:-1,1:-1]
    n,l,st,_=cv2.connectedComponentsWithStats(m);m=np.isin(l,[k for k in range(1,n) if st[k,4]>small]).astype(np.uint8)
    return cv2.GaussianBlur(cv2.erode(m,np.ones((3,3),np.uint8))*255,(0,0),.8)
def sv(i,a,f,z):
    y,x=np.where(a>20);y0,y1,x0,x1=y.min(),y.max()+1,x.min(),x.max()+1;m=Image.fromarray(np.dstack([i,a])[y0:y1,x0:x1]);m.thumbnail((z,z),Image.LANCZOS);m.save(f'nail/img/{f}.webp',quality=88,method=6);print(f,m.size)
for f,N in S.items():
    A=np.array(Image.open(f'{D}/{f}.png').convert('RGB'))
    for k,n in enumerate(N):
        i=A[768*(k//2):768*(k//2+1),512*(k%2):512*(k%2+1)];a=cut(i)
        if n=='cherry': # 줄기 사이의 흰 바탕도 뺌
            w=cv2.morphologyEx((i.min(2)>246).astype(np.uint8),cv2.MORPH_OPEN,np.ones((9,9)));w[430:]=0;a=np.where(cv2.dilate(w,np.ones((5,5)))>0,0,a).astype(np.uint8)
        if n[0]=='r' and n[1:].isdigit(): # 반지: 손가락 뒤로 돌아가는 윗부분은 뺌
            w=[(np.where(r>128)[0].ptp() if (r>128).any() else 0) for r in a] if hasattr(np.ndarray,'ptp') else [(np.ptp(np.where(r>128)[0]) if (r>128).any() else 0) for r in a];a=a.copy();a[:int(np.argmax(w))]=0
        sv(i,a,n,300 if n in('dryer',) or n[0]=='r' and n[1:].isdigit() else 240)
i=np.array(Image.open(f'{D}/nail01.png').convert('RGB'));a=cut(i).astype(np.float32);a*=np.clip((1310-np.arange(1536))/110,0,1)[:,None];Image.fromarray(np.dstack([i,a.astype(np.uint8)])).crop((0,0,1024,1320)).save('nail/img/hand.webp',quality=90,method=6)
Image.open(f'{D}/room10.png').convert('RGB').save('nail/img/bg.webp',quality=82,method=6)
