#!/usr/bin/env python3
"""새 무늬 양말을 있는 그림으로 만듦(피클 그림을 기다리지 않아도 됨). 흰 바탕 양말 세 길이에 색을 곱하고 옷장 그림을 작게 줄여 얹음.
  python3 tools/sock_make.py look            전부 모아 보기 /tmp/socks.jpg (저장하지 않음)
  python3 tools/sock_make.py add [이름 ...]   옷장에 넣음(없는 것만, 이름을 적으면 그것만 다시)
양말을 더하려면 SOCK에 한 줄. 바탕: S 짧은(고양이 양말) K 무릎(하트 무릎 양말) L 긴(딸기 긴 양말)"""
import sys,os,json,math,subprocess,cv2,numpy as np
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');I='closet/img/';Z=3
h=open('closet/index.html',encoding='utf-8').read();i=h.index('const META=')+11;POS=json.loads(h[i:h.index(';\n',i)])['pos']
def base(n,skip):  # 모양만 가져온 흰 양말: 발목 단은 원래 그림(색은 뺌), 그 아래는 무늬 자국이 남지 않게 가장자리 그늘과 외곽선을 새로 그림
    a=np.array(Image.open(I+n+'.webp').convert('RGBA')).astype(np.float32);H,W=a.shape[:2];a=np.clip(cv2.resize(a,None,fx=Z,fy=Z,interpolation=cv2.INTER_CUBIC),0,255);al=cv2.GaussianBlur(cv2.morphologyEx(cv2.copyMakeBorder(a[...,3],40,40,40,40,cv2.BORDER_CONSTANT),cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(19,19))),(0,0),1.5)[40:-40,40:-40]
    g=a[...,:3].min(2,keepdims=True)*.25+a[...,:3].mean(2,keepdims=True)*.75;cuff=np.clip(g*1.04,0,255)/255*np.float32([255,251,243]);cuff=np.where(g<170,g/170*np.float32([176,150,128]),cuff)
    d=cv2.distanceTransform((al>128).astype(np.uint8),cv2.DIST_L2,5)[...,None]/Z;x=np.arange(W*Z)[None,:,None]/Z;side=np.where(x<W/2,1,-1)
    dx=cv2.Sobel(cv2.GaussianBlur(d,(0,0),16),-1,1,0,ksize=5)[...,None];dx/=np.abs(dx).max()+1e-6
    s=1.02-.17*np.exp(-d/7)-.04*np.clip(dx*side,0,1);body=s*np.float32([255,250,240])+(1-s)*np.float32([-10,-25,-25]);w=np.clip((2.3-d)/1.1,0,1);body=body*(1-w)+np.float32([150,120,98])*w
    y=np.arange(H*Z)[:,None,None]/Z/H;t=np.clip((y-skip)/.012,0,1);return np.dstack([cuff*(1-t)+body*t,al])
BASE={'S':('l_cat',.13),'K':('l_heartknee',.04),'L':('l_berrylong',.03)};C={}
def B(k):
    if k not in C:
        n,s=BASE[k];o=base(n,s);H,W=o.shape[:2];m=o[...,3]>128;U=np.zeros((H,W),np.float32);HW=np.ones((H,W),np.float32);leg=np.zeros((H,W),np.int8);mid=W//2
        for y in range(H):
            for s_,(x0,x1) in enumerate(((0,mid),(mid,W))):
                q=np.where(m[y,x0:x1])[0]
                if len(q):l,r=q[0]+x0,q[-1]+x0;U[y,x0:x1]=np.arange(x0,x1)-(l+r)/2;HW[y,x0:x1]=max((r-l)/2,1);leg[y,x0:x1]=s_
        C[k]=(o,U/Z,HW/Z,leg,np.arange(H)[:,None]*np.ones((1,W))/Z)
    return C[k]
P=dict(white=(255,250,238),cream=(255,246,226),pink=(255,212,220),rose=(248,172,186),red=(234,124,122),mint=(198,234,216),sky=(192,221,244),blue=(150,184,226),navy=(110,124,172),lemon=(255,234,160),lav=(218,204,242),purple=(180,158,218),peach=(255,219,194),beige=(236,212,182),choco=(178,140,114),black=(116,110,124),green=(156,202,160))
def rot(U,Y,a):a=math.radians(a);return U*math.cos(a)+Y*math.sin(a),-U*math.sin(a)+Y*math.cos(a)
# 무늬: (U 가운데에서 가로, Y 세로, 반너비, 높이) -> 어디를 어떤 색으로
def stripe(p,c,duty=.5,top=0):return lambda U,Y,W,H:[((Y+U*U/W/9)%p<p*duty)&(Y>top),c]
def bands(ys,w,c):return lambda U,Y,W,H:[np.any([np.abs(Y+U*U/W/9-H*y)<w/2 for y in ys],0),c]
def slant(p,c):return lambda U,Y,W,H:[(rot(U,Y,38)[1]%p<p*.45),c]
def check(p,c):return lambda U,Y,W,H:[((U+p/4)%p<p/2),c,.5,((Y)%p<p/2),c,.5]
def argyle(c1,c2,a=34,b=50):return lambda U,Y,W,H:[(np.abs((U+a/2)%a-a/2)/a+np.abs((Y+b/2)%b-b/2)/b<.5),c1,.85,((np.abs((np.abs(U)/a+Y/b)%1-.5)<.022)|(np.abs((-np.abs(U)/a+Y/b)%1-.5)<.022)),c2,.9]
def dots(p,r,c):return lambda U,Y,W,H:[(np.hypot((U+(np.floor(Y/p)%2)*p/2+p/2)%p-p/2,Y%p-p/2)<r),c]
def toe(k,c):return lambda U,Y,W,H:[(Y>H*{'S':.80,'K':.915,'L':.94}[k]+U*U/W/14),c]
def cuff(k,c):return lambda U,Y,W,H:[(Y<H*{'S':.105,'K':.04,'L':.028}[k]+U*U/W/12),c]
def art(n):
    if n=='daisy' or n=='snow':
        S=240;a=np.zeros((S,S,4),np.uint8);c=S//2
        if n=='daisy':
            for i in range(8):t=i*math.pi/4;p=(int(c+58*math.cos(t)),int(c+58*math.sin(t)));cv2.ellipse(a,p,(44,26),i*45,0,360,(196,160,150,255),-1,cv2.LINE_AA);cv2.ellipse(a,p,(38,20),i*45,0,360,(255,255,255,255),-1,cv2.LINE_AA)
            cv2.circle(a,(c,c),33,(200,150,70,255),-1,cv2.LINE_AA);cv2.circle(a,(c,c),27,(255,214,102,255),-1,cv2.LINE_AA)
        else:
            for i in range(6):
                t=i*math.pi/3;e=(int(c+100*math.cos(t)),int(c+100*math.sin(t)));cv2.line(a,(c,c),e,(255,255,255,255),14,cv2.LINE_AA)
                for q in(.55,.8):
                    m=(c+100*q*math.cos(t),c+100*q*math.sin(t))
                    for s in(-1,1):cv2.line(a,(int(m[0]),int(m[1])),(int(m[0]+32*math.cos(t+s*.9)),int(m[1]+32*math.sin(t+s*.9))),(255,255,255,255),11,cv2.LINE_AA)
        return a.astype(np.float32)
    n,_,part=n.partition(':');im=Image.open(I+n+'.webp').convert('RGBA');im=im.crop(im.getbbox())
    if part:f=float(part);im=im.crop((0,0,im.width,int(im.height*f)));im=im.crop(im.getbbox())
    a=np.array(im).astype(np.float32)
    if part:  # 얼굴만: 턱을 둥글게 자르고 같은 갈색 선을 두름
        H,W=a.shape[:2];q=np.where(a[int(H*.74),:,3]>128)[0];l,rr=q[0],q[-1];u=np.abs((np.arange(W)-(l+rr)/2)/((rr-l)/2)).clip(0,1);yb=H*(.985-.34*u**2.8);Y=np.arange(H)[:,None];in_=np.clip(yb-Y,0,1);ln=np.clip(H*.022-np.abs(yb-H*.018-Y),0,1)*(a[...,3]>60);a[...,3]*=in_;a[...,:3]=a[...,:3]*(1-ln[...,None])+np.float32([128,92,68])*ln[...,None]
    return a
def paste(o,k,n,pts,size):  # pts: (바깥쪽이 +인 가로 -1~1, 세로 0~1, 기울기)
    b,U,HW,leg,Y=B(k);H,W=b.shape[:2];g=art(n);s=size*Z/max(g.shape[:2]);inn=cv2.erode((b[...,3]>200).astype(np.uint8),np.ones((3*Z,3*Z)))
    for L in(0,1):
        for u,v,r in pts:
            y=int(v*H);q=np.where((b[min(y,H-1),:,3]>128)&(leg[min(y,H-1)]==L))[0]
            if not len(q):continue
            x=(q[0]+q[-1])/2+(u if L else -u)*(q[-1]-q[0])/2;M=cv2.getRotationMatrix2D((g.shape[1]/2,g.shape[0]/2),r if L else -r,s);M[0,2]+=x-g.shape[1]/2;M[1,2]+=y-g.shape[0]/2
            pm=g.copy();pm[...,:3]*=pm[...,3:]/255;w=cv2.warpAffine(pm,M,(W,H),flags=cv2.INTER_AREA if s<.5 else cv2.INTER_LINEAR);t=w[...,3:]/255*(inn*(leg==L))[...,None]
            o[...,:3]=o[...,:3]*(1-t)+w[...,:3]*(inn*(leg==L))[...,None]*(b[...,:3]/252).clip(0,1)**.6
def scat(n,step,seed=0,top=.1,end=.97):  # 고르게 흩뿌린 자리
    r=np.random.RandomState(seed);a=[];y=top;j=0
    while y<end:a.append(((-.42,.42)[j%2]+r.uniform(-.1,.1),y,r.uniform(-18,18)));y+=step;j+=1
    return a
def make(name):
    lb,k,c,pat,arts,_=SOCK[name];b,U,HW,leg,Y=B(k);o=b.copy();f=(o[...,:3]/np.float32([253,249,240])).clip(0,1);col=np.ones_like(f)*np.float32(P[c])/255
    for p in pat:
        q=p(U,Y,HW,b.shape[0]/Z);q=q if len(q)>2 else [q[0],q[1],1]
        for m,cc,al in zip(q[::3],q[1::3],q[2::3]):t=m[...,None]*al;t=cv2.GaussianBlur(t.astype(np.float32),(0,0),1.2)[...,None];col=col*(1-t)+np.float32(P[cc])/255*t
    o[...,:3]=f*col*255
    for n,pts,s in arts:paste(o,k,n,pts,s)
    H,W=o.shape[:2];pm=o.copy();pm[...,:3]*=pm[...,3:]/255;pm=cv2.resize(pm,(W//Z,H//Z),interpolation=cv2.INTER_AREA);al=pm[...,3:];pm[...,:3]=np.where(al>0,pm[...,:3]/np.maximum(al,1)*255,0);return Image.fromarray(np.clip(pm,0,255).astype(np.uint8)),k
face=lambda v=.32:[(0,v,0)]
SOCK={ # 이름: (한글, 바탕, 바탕색, 무늬, 얹을 그림, 색 바꾸기)
'l_plain':('단색 짧은 양말','S','white',[],[],'all'),
'l_plainlong':('단색 긴 양말','L','white',[],[],'all'),
'l_teddy':('곰돌이 양말','S','beige',[toe('S','choco')],[('v_teddy:.45',face(.27),52)],''),
'l_panda':('판다 양말','S','white',[toe('S','black'),cuff('S','black')],[('v_panda:.53',face(.27),52)],''),
'l_bunnysock':('토끼 양말','S','pink',[toe('S','white')],[('v_rabbit:.60',face(.27),54)],''),
'l_chicksock':('병아리 양말','S','lemon',[toe('S','peach')],[('v_chick',face(.29),52)],''),
'l_hamster':('햄스터 양말','S','sky',[toe('S','white'),cuff('S','white')],[('v_hamster:.47',face(.28),50)],''),
'l_donut':('도넛 양말','S','cream',[toe('S','rose'),cuff('S','rose')],[('v_donut',[(-.42,.24,0),(.40,.40,20),(-.35,.57,-15),(.3,.72,10)],27)],''),
'l_rainbowsock':('무지개 양말','S','sky',[toe('S','white')],[('v_rainbow',[(0,.30,0),(0,.58,0)],52)],''),
'l_redstripe':('꼬마 줄무늬 양말','S','white',[stripe(26,'red',.5,22)],[],''),
'l_nightknee':('밤하늘 무릎 양말','K','navy',[cuff('K','lemon')],[('v_star',scat('',.125,1),23),('v_moon',[(.3,.17,0),(-.35,.55,0)],25)],''),
'l_lollipop':('사탕 무릎 양말','K','mint',[cuff('K','white'),toe('K','white')],[('v_lollipop',scat('',.15,3),38)],''),
'l_ribbonknee':('분홍 리본 무릎 양말','K','white',[cuff('K','rose'),toe('K','rose')],[('v_bow',[(0,.11,0)],56),('v_bow',scat('',.13,5,.28),19)],''),
'l_schoolknee':('교복 두 줄 무릎 양말','K','white',[bands([.075,.125],10,'navy')],[],''),
'l_argyle':('마름모 무릎 양말','K','cream',[argyle('rose','navy'),cuff('K','navy'),toe('K','navy')],[],''),
'l_snowknee':('눈꽃 무릎 양말','K','blue',[cuff('K','white'),toe('K','white')],[('snow',scat('',.115,2),27)],''),
'l_macaron':('마카롱 무릎 양말','K','lav',[cuff('K','white')],[('v_macaron',scat('',.145,7),32)],''),
'l_candylong':('사탕 지팡이 긴 양말','L','white',[slant(38,'red'),cuff('L','green'),toe('L','green')],[],''),
'l_daisylong':('데이지 긴 양말','L','green',[cuff('L','white')],[('daisy',scat('',.085,4,.08),27)],''),
'l_heartlong':('하트 긴 양말','L','rose',[cuff('L','white'),toe('L','white')],[('v_heart',scat('',.095,6,.09),23)],''),
'l_magiclong':('마법사 긴 양말','L','purple',[stripe(34,'black',.5,14)],[('v_star',[(0,.09,0)],30)],''),
'l_checklong':('하늘 체크 긴 양말','L','white',[check(30,'blue'),cuff('L','blue'),toe('L','blue')],[],''),
'l_icecream':('아이스크림 긴 양말','L','peach',[cuff('L','white'),toe('L','white')],[('v_icecream',scat('',.105,8,.1),38)],''),
'l_dotlong':('알록달록 물방울 긴 양말','L','white',[dots(30,8,'sky'),lambda U,Y,W,H:[(np.hypot((U+15)%30-15,(Y+15)%60-15)<8),'rose'],lambda U,Y,W,H:[(np.hypot(U%30-15,(Y+45)%60-15)<8),'lemon'],cuff('L','lemon')],[],''),
}
if __name__=='__main__':
    m=sys.argv[1] if len(sys.argv)>1 else 'look';pick=sys.argv[2:] or [n for n in SOCK if m=='look' or n not in POS]
    if m=='look':
        o=Image.new('RGB',(8*240,-(-len(pick)//8)*520),'#c9d6e6')
        for j,n in enumerate(pick):g,_=make(n);o.paste(g,(j%8*240+8,j//8*520+8),g)
        o.save('/tmp/socks.jpg',quality=92)
    else:
        for n in pick:
            g,k=make(n);x,y=POS[BASE[k][0]][:2];cv=Image.new('RGB',(1024,1536),'white');cv.paste(g,(x,y),g);f=f'/tmp/g_{n}.png';cv.save(f)
            subprocess.run(['python3','tools/closet_fit.py','add',n,SOCK[n][0],f,'--anchor','512,600','--at','512,600','--scale','1']+(['--dye',SOCK[n][5]] if SOCK[n][5] else []),check=True,stdout=subprocess.DEVNULL);print(n,SOCK[n][0])
