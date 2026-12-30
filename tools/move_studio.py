"""디자인 공방을 마을 광장에서 반짝이 거리로 옮김(2026-12-30, 한 번만 쓴 도구. 다른 건물을 옮길 때 본보기).
실행: python3 tools/move_studio.py 원본폴더 새폴더   원본폴더에 somi-village-계절.png 네 장
새폴더에 공방을 지운 네 장과 studio.png(왼쪽 위 눈 없음, 오른쪽 위 눈 쌓임. village.py의 LOT에 넣는 모양)"""
import sys,os,re,numpy as np,cv2
from PIL import Image
A,B=sys.argv[1:3];os.makedirs(B,exist_ok=True);
P=[(1486,403),(1502,408),(1528,428),(1530,372),(1543,367),(1557,376),(1568,424),(1606,413),(1607,372),(1621,372),(1624,413),(1658,420),(1672,372),(1690,362),(1705,378),(1692,424),(1728,432),(1734,410),(1748,405),(1760,420),(1742,452),(1775,520),(1767,582),(1752,596),(1766,650),(1787,670),(1788,756),(1722,758),(1710,738),(1612,748),(1612,762),(1520,760),(1513,738),(1460,728),(1398,712),(1392,680),(1418,628),(1460,634),(1473,582),(1449,540),(1457,488),(1498,450),(1472,424)];X,Y=1300,300 # 아래 좌표는 (1300,300)에서 잰 것
R=lambda s:np.array(Image.open(f'{A}/somi-village-{s}.png').convert('RGB'))
PIN=[((185,120),(217,180)),((242,80),(264,154)),((313,78),(313,142)),((387,80),(360,176)),((444,120),(402,182))]
def pins(m,w,q):
    for a,b in PIN:cv2.line(m,a,b,255,w,cv2.LINE_AA);cv2.circle(m,a,q,255,-1,cv2.LINE_AA)
def bush(m,d=0):cv2.ellipse(m,(129,366),(36+d,36+d),0,0,360,255,-1);cv2.ellipse(m,(168,401),(44+d,34+d),0,0,360,255,-1)
def shape(): # 여름 그림에서 초록과 파랑이 아닌 곳이 집. 바늘과 덤불은 따로
    a=R('summer')[Y:Y+560,X:X+800].astype(int);k=np.zeros((560,800),np.uint8);cv2.fillPoly(k,[np.int32(P)-[X,Y]],255);k[:112]=0;m=((a[...,0]>=a[...,1]-3)&(k>0)).astype(np.uint8)
    m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((3,3))),cv2.MORPH_CLOSE,np.ones((7,7)));n,l,st,_=cv2.connectedComponentsWithStats(m);m=(l==1+st[1:,4].argmax()).astype(np.uint8);c=max(cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea);m=np.zeros_like(m);cv2.fillPoly(m,[c],255);pins(m,7,12);bush(m)
    o=np.zeros((1500,2400),np.uint8);o[Y:Y+560,X:X+800]=m;return cv2.GaussianBlur(o,(0,0),.8)
SHAPE=shape()
def cut(s):
    a=R(s);m=SHAPE;x0,y0=np.min(P,0)-6;x1,y1=np.max(P,0)+6;c=np.minimum(a[y0:y1,x0:x1],236).astype(np.float32);g=m[y0:y1,x0:x1,None]/255;return c*g+255*(1-g)
o=np.full((1536,1024,3),255,np.uint8)
for i,s in enumerate(('summer','winter')):
    c=cut(s);z=490/c.shape[1];c=cv2.resize(c,None,fx=z,fy=z,interpolation=cv2.INTER_CUBIC);c=np.clip(c,0,255).astype(np.uint8);o[60:60+c.shape[0],i*512+11:i*512+11+490]=c
Image.fromarray(o).save(f'{B}/studio.png')
W=800;H=560
def erase(s):
    a=R(s);u=a[Y:Y+H,X:X+W].astype(np.float32);m=np.zeros((H,W),np.uint8);m=cv2.dilate((SHAPE[Y:Y+H,X:X+W]>8).astype(np.uint8)*255,np.ones((11,11)));m[:100]=0;pn=np.zeros((H,W),np.uint8);pins(pn,12,15);pn[108:]=0;u=cv2.inpaint(u.astype(np.uint8),pn,5,cv2.INPAINT_TELEA).astype(np.float32)
    cv2.fillPoly(m,[np.int32([(345,415),(520,415),(520,492),(345,492)])],255);m[392:446,480:548]=255
    keep=np.zeros((H,W),np.uint8);bush(keep,-2);m[keep>0]=0
    tree=np.zeros((H,W),np.uint8);
    if s=='spring':cv2.ellipse(tree,(508,249),(73,64),0,0,360,255,-1);cv2.fillPoly(tree,[np.int32([(490,300),(516,300),(516,384),(490,384)])],255)
    else:cv2.fillPoly(tree,[np.int32([(501,148),(518,190),(540,225),(540,245),(556,275),(572,322),(550,342),(515,350),(515,384),(489,384),(489,350),(455,342),(432,322),(448,275),(463,245),(463,225),(484,190)])],255)
    # 색: 나무·덤불·가로등 색이 번지지 않게 가리고 넓게 메움
    k=m.copy();k[cv2.dilate(tree,np.ones((25,25)))>0]=255;k[cv2.dilate(keep,np.ones((13,13)))>0]=255;k[250:440,0:60]=255;k[440:,495:]=255;k[150:,560:]=255;k[448:,150:300]=255;k[250:320,:170]=255
    hy=lambda x:np.interp(x,[0,150,330,470,800],[205,196,178,170,120]);xs=np.arange(W);top=np.arange(H)[:,None]<hy(xs)[None]
    q=8;low=np.zeros_like(u)
    for z,sel in((0,top),(1,~top)):
        kk=k.copy();kk[~sel]=255
        if z==0:kk[60:,300:]=255;kk[:,440:]=255;kk[60:,70:170]=255
        sm=cv2.resize(cv2.medianBlur(u.astype(np.uint8),9),(W//q,H//q),interpolation=cv2.INTER_AREA);ks=(cv2.resize(kk,(W//q,H//q),interpolation=cv2.INTER_AREA)>8).astype(np.uint8)
        v=cv2.GaussianBlur(cv2.resize(cv2.inpaint(sm,ks,6,cv2.INPAINT_TELEA),(W,H),interpolation=cv2.INTER_CUBIC),(0,0),9);low=np.where(sel[...,None],v,low)
    # 종이 결: 앞쪽 잔디밭(눈밭)에서 가져옴
    rn=np.random.RandomState(5);t=cv2.GaussianBlur(rn.normal(0,1,(H,W)).astype(np.float32),(0,0),11);t=t/t.std()*2.6+cv2.GaussianBlur(rn.normal(0,1,(H,W)).astype(np.float32),(0,0),1.1)*4.5;t=t[...,None];new=low+t
    hl=np.zeros((H,W),np.float32);cv2.polylines(hl,[np.int32(np.stack([xs,hy(xs)],1))],False,1,2,cv2.LINE_AA);new-=cv2.GaussianBlur(hl,(0,0),.8)[...,None]*26
    g=cv2.GaussianBlur(m,(0,0),2.5)[...,None]/255;g=np.maximum(g,(m>0)[...,None]);r=u*(1-g)+new*g
    # 오른쪽 나무의 가려졌던 왼쪽 반: 오른쪽 반을 뒤집어 채움
    ax=503;half=u[140:392,ax:ax+72][:,::-1];hm=np.zeros((H,W),np.uint8);tr=tree.copy();tr[:,ax:]=0;hm[(tr>0)&(m>0)]=255;hm=cv2.GaussianBlur(hm,(0,0),1.5)[140:392,ax-72:ax,None]/255;r[140:392,ax-72:ax]=r[140:392,ax-72:ax]*(1-hm)+half*hm
    # 언덕 너머 덤불과 나무, 길이 끝나는 자리: 옆의 것을 같은 높이로 옮겨 심음
    def plant(sx,sy,w,h,dx,dy,flip,pts):
        c=u[sy:sy+h,sx:sx+w];c=c[:,::-1] if flip else c;pm=np.zeros((h,w),np.uint8);p=np.int32(pts);p[:,0]=w-1-p[:,0] if flip else p[:,0];cv2.fillPoly(pm,[p],255);pm=cv2.GaussianBlur(pm,(0,0),1.6)[...,None]/255;d=r[dy:dy+h,dx:dx+w];d[:]=d*(1-pm)+c*pm
    T=[(28,2),(40,30),(52,70),(60,100),(61,134),(2,134),(4,112),(12,80),(20,40)]
    for dx,dy,f in((140,66,1),(272,50,0),(404,40,1),(350,44,0),(312,47,1),(238,54,0),(178,62,1)):plant(94,64,72,140,dx,dy,f,T)
    sh=np.zeros((H,W),np.float32);cv2.ellipse(sh,(508,386),(52,9),0,0,360,1,-1);cv2.ellipse(sh,(212,326),(46,8),0,0,360,1,-1);sh=cv2.GaussianBlur(sh,(0,0),4)[...,None]*(1-cv2.GaussianBlur(tree,(0,0),1)[...,None]/255);r*=1-sh*np.float32([.16,.12,.08])
    # 문 앞에 있던 길은 짧게 끝냄
    pc=np.median(u[486:500,215:240].reshape(-1,3),0);pt=np.zeros((H,W),np.uint8);cv2.fillPoly(pt,[np.int32([(206,470),(214,452),(232,442),(252,446),(262,460),(284,470),(262,482),(206,482)])],255);pt=cv2.GaussianBlur(pt,(0,0),3)[...,None]/255*g;r=r*(1-pt)+(pc+t)*pt
    # 길이 끝나는 자리에 큰 나무를 한 그루 더
    z=.86;c=r[140:400,430:578];pm=cv2.GaussianBlur(tree,(0,0),1.2)[140:400,430:578];c=cv2.resize(c[:,::-1],None,fx=z,fy=z,interpolation=cv2.INTER_AREA);pm=cv2.resize(pm[:,::-1],None,fx=z,fy=z,interpolation=cv2.INTER_AREA)[...,None]/255;dx,dy=146,116;d=r[dy:dy+c.shape[0],dx:dx+c.shape[1]];d[:]=d*(1-pm)+c*pm
    bk=cv2.GaussianBlur(keep,(0,0),1)[...,None]/255;r=r*(1-bk)+u*bk
    a[Y:Y+H,X:X+W]=np.clip(r,0,255);Image.fromarray(a).save(f'{B}/somi-village-{s}.png')
for s in('spring','summer','autumn','winter'):erase(s)
