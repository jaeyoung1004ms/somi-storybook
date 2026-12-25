#!/usr/bin/env python3
"""시계·팔찌(w_)를 손목에 맞추기 (저장소 맨 위에서). python3 tools/closet_wrist.py w_이름 "한글" 그림.png 칸 [너비=48] [위에서 지울 비율=0]
손목은 화면 오른쪽 팔 (705,800), 20도 기울어 있음. 줄이 팔 밖으로 나온 부분을 잘라 손목에 감긴 것처럼 만듦."""
import sys,json,subprocess,numpy as np
from PIL import Image
nm,lb,f,c=sys.argv[1:5];w=float(sys.argv[5]) if len(sys.argv)>5 else 48;up=float(sys.argv[6]) if len(sys.argv)>6 else 0
F0=f;im=np.array(Image.open(f).convert('RGB'))[(int(c)-1)//2*768:((int(c)-1)//2+1)*768,(int(c)-1)%2*512:((int(c)-1)%2+1)*512];x=np.flatnonzero((im.min(-1)<235).any(0))
yy=np.flatnonzero((im.min(-1)<235).any(1));m=(x[0]+x[-1])//2
if up:   # 팔 앞으로 말려 올라온 줄 끝을 지움(가운데 시계 판은 남김)
    e=yy[0]+int((yy[-1]-yy[0])*up);im=im.copy();im[:e,:m-100]=255;im[:e,m+100:]=255
g=np.full((768,512,3),255,np.uint8);g[:]=im;f='/tmp/wrist.png';Image.fromarray(g).save(f)
r=subprocess.run(['python3','tools/closet_fit.py','add',nm,lb,f,'--scale','%.4f'%(w/(x[-1]-x[0])),'--rot','20','--holes','150'],capture_output=True,text=True)
if r.returncode:sys.exit(r.stderr[-800:])
s=open('closet/index.html').read();a=s.index('const META=')+11;M=json.loads(s[a:s.index(';\n',a)])['pos']
t=Image.open(sys.argv[3]).convert('RGB').crop(((int(c)-1)%2*512,(int(c)-1)//2*768,((int(c)-1)%2+1)*512,((int(c)-1)//2+1)*768)).crop((int(x[0])-4,int(yy[0])-4,int(x[-1])+5,int(yy[-1])+5));t.thumbnail((240,240));t.save('closet/img/%s_full.webp'%nm,quality=88)   # 목록에는 온전한 그림
def lay(k):e=Image.new('RGBA',(1024,1536));e.paste(Image.open('closet/img/%s.webp'%k).convert('RGBA'),tuple(M[k]));return np.array(e)
if 1:
    b=lay('body')[...,3];g=Image.open('closet/img/%s.webp'%nm).convert('RGBA');q=np.array(g);X,Y=M[nm]
    for y in range(q.shape[0]):
        r=np.flatnonzero(b[Y+y,640:800]>128)+640
        if len(r):lo,hi=r.min()-3-X,r.max()+3-X;q[y,:max(0,lo),3]=0;q[y,max(0,hi+1):,3]=0
    Image.fromarray(q).save('closet/img/%s.webp'%nm,quality=92,method=5)
print(nm,M[nm])
