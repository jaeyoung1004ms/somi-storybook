#!/usr/bin/env python3
"""있는 옷 그림에 새 색과 무늬를 입혀 새 옷으로 등록 (저장소 맨 위에서 실행). 피클 그림을 기다리지 않아도 됨.
belt()는 도복의 띠만 색칠(띠 색을 더할 때는 BELT에 한 줄), swim()은 물놀이 옷의 무늬를 지우고 새 무늬를 그림. 새 옷은 G에 한 줄. 위치·계절·묶음은 바탕 옷과 같게 적음."""
import re,sys,numpy as np,cv2
from PIL import Image,ImageDraw
sys.argv=sys.argv[:1];sys.path.insert(0,'tools')
import closet_fit as F
P='closet/img/%s.webp';rd=lambda n:np.array(Image.open(P%n).convert('RGBA')).astype(np.float32)
def wr(n,rgb,al):Image.fromarray(np.dstack([rgb.clip(0,255),al]).astype('uint8')).save(P%n,quality=90,method=6)
lum=lambda a:a[...,:3]@np.array([.3,.59,.11],np.float32)
def poly(sz,Ls,S=4):
    m=Image.new('L',(sz[1]*S,sz[0]*S));d=ImageDraw.Draw(m)
    for L in Ls:d.polygon([(x*S,y*S) for x,y in L],fill=255)
    return np.array(m.resize((sz[1],sz[0]),Image.LANCZOS)).astype(np.float32)/255
BELTP=[[(90+x/4,230+y/4) for x,y in L] for L in([(105,72),(230,115),(400,155),(400,175),(320,272),(240,268),(100,220)],[(545,155),(640,130),(835,75),(845,220),(740,255),(630,272),(540,172)],[(400,155),(430,135),(480,128),(520,132),(545,155),(515,210),(550,290),(480,312),(430,295),(405,245)],
  [(400,165),(350,215),(310,290),(250,460),(215,640),(190,780),(235,830),(295,878),(320,720),(360,440),(410,270),(405,240)],[(540,165),(590,205),(630,270),(690,430),(730,600),(762,745),(720,800),(665,845),(630,680),(590,450),(550,290),(515,210)])]
BELT={'d_dobokyellow':('노란 띠 태권도 도복',(255,208,58))}
def belt(n,c):
    a=rd('d_dobok');m=poly(a.shape[:2],BELTP)[...,None];k=np.clip(lum(a)/250,0,1)[...,None]
    o=np.array(c,np.float32)*k**.9*.97+a[...,:3]*.03;wr(n,a[...,:3]*(1-m)+o*m,a[...,3]);wr(n+'_b',rd('d_dobok_b')[...,:3],rd('d_dobok_b')[...,3])
# ---- 물놀이 옷 ----
CUT={'d_swimfish':402,'d_swimblue':312}   # 윗옷과 바지가 갈리는 높이
def clean(n):
    # 무늬를 지운 천의 밝기. 테두리 선은 그대로
    a=rd(n);rgb=a[...,:3].astype('uint8');al=a[...,3];inner=cv2.erode((al>200).astype('uint8'),np.ones((9,9)));h=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV).astype(int)
    l=lum(a)
    if n=='d_swimfish':
        r=a[...,0]-a[...,2];m=((a[...,1]-a[...,2]<-7)&(r<-22)|((r>22)&(l>140)))&(inner>0)&(np.arange(len(l))[:,None]<CUT[n]);m=cv2.morphologyEx(m.astype('uint8'),cv2.MORPH_OPEN,np.ones((3,3)))   # 파란 물고기와 주황 불가사리
        f=a[...,:3].clip(0,255).astype('uint8');q=((np.abs(f.astype(int)-cv2.medianBlur(f,61)).max(-1)>13)&(inner>0)).astype('uint8');k,t,st,_c=cv2.connectedComponentsWithStats(q);u=np.isin(t,[j for j in range(1,k) if max(st[j,2],st[j,3])<62 and min(st[j,2],st[j,3])>4]).astype('uint8')
        u|=cv2.dilate(m,np.ones((29,29)))&q;m=cv2.dilate(u,np.ones((9,9)))&inner;l=cv2.inpaint(l.clip(0,255).astype('uint8'),m,5,cv2.INPAINT_TELEA).astype(np.float32);s=np.zeros(l.shape,np.uint8);[cv2.polylines(s,[np.int32([(x*8,y*8) for x,y in L])],False,255,2,cv2.LINE_AA,3) for L in([(98,88),(101,130),(103,180),(103,234)],[(344,88),(341,130),(339,180),(339,234)])];l=np.minimum(l,255-s*.55);l[CUT[n]:]*=np.median(l[:CUT[n]][al[:CUT[n]]>220])/np.median(l[CUT[n]:][al[CUT[n]:]>220]);return l,al
    if n!='d_swimlemon':return np.minimum(l,np.median(l[al>220])),al   # 하얀 물방울은 바탕보다 밝으니 바탕 밝기로 눌러 지움
    inner=cv2.erode((al>200).astype('uint8'),np.ones((7,7)));m=((h[...,1]>112)&(h[...,2]>130))|((h[...,0]>32)&(h[...,1]>60))
    m=cv2.dilate((m&(inner>0)).astype('uint8'),cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11)))&inner;c=cv2.inpaint(l.clip(0,255).astype('uint8'),m,5,cv2.INPAINT_TELEA)
    for _ in range(2):   # 남은 꼭지와 테두리 조각(작고 어두운 점)
        q=((cv2.medianBlur(c,31).astype(int)-c>13)&(inner>0)).astype('uint8');k,t,st,_c=cv2.connectedComponentsWithStats(q);z=np.isin(t,[j for j in range(1,k) if max(st[j,2],st[j,3])<34]).astype('uint8');c=cv2.inpaint(c,cv2.dilate(z,np.ones((5,5)))&inner,5,cv2.INPAINT_TELEA)
    t=np.linspace(0,1,60);s=np.zeros((*l.shape,),np.uint8);cv2.polylines(s,[np.int32(np.c_[(87+204*t)*8,(247+18*4*t*(1-t))*8])],False,255,2,cv2.LINE_AA,3)   # 허리선은 레몬과 함께 지워져서 다시 그림
    return c.astype(np.float32)*(1-s/255*.42),al
def shade(l,al):md=np.median(l[al>220]);return np.clip(l/md,.12,1.12)[...,None]
def canvas(sz,S=3):i=Image.new('RGBA',(sz[1]*S,sz[0]*S),(0,0,0,0));return i,ImageDraw.Draw(i),S
def over(base,i):p=np.array(i.resize((base.shape[1],base.shape[0]),Image.LANCZOS)).astype(np.float32);q=p[...,3:]/255;return base*(1-q)+p[...,:3]*q
def grad(sz,L):y=np.linspace(0,1,sz[0])*(len(L)-1);i=np.minimum(y.astype(int),len(L)-2);f=(y-i)[:,None];L=np.array(L,np.float32);return np.repeat((L[i]*(1-f)+L[i+1]*f)[:,None],sz[1],1)
def mermaid(sz):
    b=grad(sz,[(168,232,220),(150,214,236),(190,186,244),(236,180,226)]);i,d,S=canvas(sz);r=17
    for j,y in enumerate(range(sz[0]+r,-r,-14)):
        for x in range(-r,sz[1]+r*2,r*2):X=x+(r if j%2 else 0);d.ellipse([(X-r)*S,(y-r)*S,(X+r)*S,(y+r)*S],fill=(255,255,255,26 if (x//r//2+j)%3 else 78),outline=(255,255,255,190),width=5)
    # 아래 비늘이 위 비늘 밑에 깔리게 위로 올라가며 그림
    return over(b,i)
def rainbow(sz):
    b=np.zeros((*sz,3),np.float32);C=[(255,178,190),(255,210,170),(255,238,170),(190,232,190),(175,218,250),(210,194,248)];i,d,S=canvas(sz);x=np.arange(0,sz[1]+8,4);w=30
    for j in range(-1,sz[0]//w+2):
        up=[(X*S,(j*w+5*np.sin(X/21))*S) for X in x];dn=[(X*S,((j+1)*w+5*np.sin(X/21))*S+2) for X in x[::-1]];d.polygon(up+dn,fill=C[j%6]+(255,));d.line(up,fill=(255,255,255,220),width=7)
    return over(b,i)
def flower(d,S,x,y,r,c,t):
    for k in range(5):
        a=t+k*2*np.pi/5;X,Y=x+np.cos(a)*r*.56,y+np.sin(a)*r*.56;d.ellipse([(X-r*.5)*S,(Y-r*.5)*S,(X+r*.5)*S,(Y+r*.5)*S],fill=c+(255,))
    for k in range(5):a=t+k*2*np.pi/5;d.line([(x*S,y*S),((x+np.cos(a)*r*.6)*S,(y+np.sin(a)*r*.6)*S)],fill=(226,92,120,150),width=4)
    d.ellipse([(x-r*.2)*S,(y-r*.2)*S,(x+r*.2)*S,(y+r*.2)*S],fill=(255,206,84,255))
def hawaii(sz):
    b=np.full((*sz,3),(255,196,176),np.float32);i,d,S=canvas(sz);G=np.random.default_rng(4);n=0
    for yy in range(24,sz[0]+30,62):
        n+=1
        for xx in range(8 if n%2 else 42,sz[1]+30,68):
            x,y=xx+G.integers(-5,6),yy+G.integers(-5,6);r=int(G.integers(17,22));t=G.random()*6
            for a in(t+.6,t+3.3):
                p=[(x+np.cos(a)*r*q-np.sin(a)*w,y+np.sin(a)*r*q+np.cos(a)*w) for q,w in((.5,0),(1.1,6),(1.65,0),(1.1,-6))];d.polygon([(X*S,Y*S) for X,Y in p],fill=(122,190,150,255))
            flower(d,S,x,y,r,[(255,255,255),(255,132,154),(255,244,214)][(n+xx//68)%3],t)
    return over(b,i)
# 작은 그림들: (그림판, 배율, x, y, 크기, 기울기)
def E(d,S,x,y,rx,ry,c,**k):d.ellipse([(x-rx)*S,(y-ry)*S,(x+rx)*S,(y+ry)*S],fill=c,**k)
def Pg(d,S,L,c,ol=None,w=3):
    L=[(x*S,y*S) for x,y in L];d.polygon(L,fill=c)
    if ol:d.line(L+[L[0]],fill=ol,width=w,joint='curve')
def strawberry(d,S,x,y,r,t):
    Pg(d,S,[(x+r*.8*np.sin(q)*(1-.25*np.cos(q)*-1 if np.cos(q)<0 else 1),y-r*.75*np.cos(q)*(1.25 if np.cos(q)<0 else .8)) for q in np.linspace(0,6.28,40)],(240,86,98),(190,60,74));[E(d,S,x+i*r*.33+(r*.16 if j%2 else 0),y-r*.15+j*r*.33,r*.05,r*.09,(255,232,170)) for j in range(3) for i in(-1,0,1) if not(j==2 and i==1)]
    [Pg(d,S,[(x,y-r*.62),(x+np.cos(q-.3)*r*.6,y-r*.6+np.sin(q-.3)*r*.3),(x+np.cos(q+.3)*r*.75,y-r*.55+np.sin(q+.3)*r*.4)],(110,176,104)) for q in np.linspace(-.3,3.45,5)]
def cherry(d,S,x,y,r,t):
    for s in(-1,1):d.line([((x+s*r*.45)*S,(y+r*.3)*S),((x+s*r*.12)*S,(y-r*.4)*S),((x+r*.2)*S,(y-r*.85)*S)],fill=(120,150,84),width=5,joint='curve');E(d,S,x+s*r*.45,y+r*.45,r*.4,r*.4,(226,58,76),outline=(176,40,58),width=3);E(d,S,x+s*r*.45-r*.13,y+r*.32,r*.09,r*.09,(255,214,220))
    Pg(d,S,[(x+r*.2,y-r*.85),(x+r*.55,y-r*1.05),(x+r*.95,y-r*.75),(x+r*.55,y-r*.65)],(118,184,108))
def daisy(d,S,x,y,r,t,c=(255,255,255),m=(255,204,72),n=9):
    for k in range(n):
        q=t+k*6.283/n;i,j=np.cos(q),np.sin(q);Pg(d,S,[(x+i*r*.2,y+j*r*.2),(x+i*r*.65-j*r*.2,y+j*r*.65+i*r*.2),(x+i*r,y+j*r),(x+i*r*.65+j*r*.2,y+j*r*.65-i*r*.2)],c,(214,196,170) if min(c)>230 else (226,160,40),2)
    E(d,S,x,y,r*.32,r*.32,m)
def sunflower(d,S,x,y,r,t):daisy(d,S,x,y,r,t,(255,204,64),(140,92,56),12)
def shell(d,S,x,y,r,t):
    c=[(255,196,206),(255,226,190),(206,196,246)][int(t*10)%3];o=tuple(int(v*.78) for v in c);L=[(x+np.sin(q)*r*(1+.07*np.cos(q*9)),y+r*.35-np.cos(q)*r) for q in np.linspace(-1.25,1.25,40)]+[(x+r*.22,y+r*.75),(x-r*.22,y+r*.75)];Pg(d,S,L,c,o,4);[d.line([(x*S,(y+r*.6)*S),((x+np.sin(q)*r*.88)*S,(y+r*.35-np.cos(q)*r*.88)*S)],fill=o,width=3) for q in(-.8,-.4,0,.4,.8)]
def butterfly(d,S,x,y,r,t):
    c=[(255,170,196),(150,200,250),(255,220,130)][int(t*10)%3]
    for s in(-1,1):E(d,S,x+s*r*.5,y-r*.28,r*.45,r*.42,c,outline=(255,255,255),width=4);E(d,S,x+s*r*.38,y+r*.38,r*.32,r*.32,tuple(int(v*.92) for v in c),outline=(255,255,255),width=4)
    E(d,S,x,y,r*.08,r*.55,(120,96,120))
def twinkle(d,S,x,y,r,t):Pg(d,S,[(x+np.cos(q*np.pi/4)*r*(1 if q%2==0 else .3),y+np.sin(q*np.pi/4)*r*(1 if q%2==0 else .3)) for q in range(8)],(255,248,214))
def prints(b,L,r=17,gx=60,gy=54,seed=3,tilt=14):
    # L의 그림을 엇갈려 놓음. 글자면 옷장 그림(closet/img), 아니면 위의 그리는 함수
    sz=b.shape;i,d,S=canvas(sz[:2]);G=np.random.default_rng(seed);n=0
    for j,y in enumerate(range(20,sz[0]+30,gy)):
        for x in range(6+(gx//2 if j%2 else 0),sz[1]+gx//2,gx):
            f=L[n%len(L)];n+=1;X,Y=x+int(G.integers(-3,4)),y+int(G.integers(-3,4));q=r*G.uniform(.9,1.1)
            if callable(f):f(d,S,X,Y,q,G.random()*6.28);continue
            p=Image.open(P%f).convert('RGBA');p.thumbnail((int(q*2.5*S),int(q*2.5*S)),Image.LANCZOS);p=p.rotate(float(G.uniform(-tilt,tilt)),Image.BICUBIC,expand=True);i.alpha_composite(p,(max(0,X*S-p.width//2),max(0,Y*S-p.height//2))) if X*S-p.width//2>=0 else i.alpha_composite(p.crop((p.width//2-X*S,0,p.width,p.height)),(0,max(0,Y*S-p.height//2)))
    return over(b,i)
flat=lambda sz,c:np.full((*sz,3),c,np.float32)
def check(sz,c,w=22):y,x=np.mgrid[:sz[0],:sz[1]];k=((x//w)%2+(y//w)%2)[...,None]/2;return 255*(1-k)+np.array(c,np.float32)*k
def stripe(sz,c,w=13,k=(255,255,255)):y=np.mgrid[:sz[0],:sz[1]][0];return np.where(((y//w)%2==0)[...,None],np.array(c,np.float32),np.array(k,np.float32))
def low(b,src,f):b[CUT[src]:]=f(b.shape[:2])[CUT[src]:];return b
def melon(sz):
    b=flat(sz,(250,128,136));i,d,S=canvas(sz);[E(d,S,x+(17 if j%2 else 0),y,2.6,4.6,(84,52,58)) for j,y in enumerate(range(24,CUT['d_swimblue'],32)) for x in range(8,sz[1],36)];b=over(b,i);y,x=np.mgrid[:sz[0],:sz[1]];g=(np.sin((x+5*np.sin(y/9))/7.5)>0)[...,None];g=np.where(g,np.array((116,186,120),np.float32),np.array((172,220,150),np.float32));b[CUT['d_swimblue']:]=g[CUT['d_swimblue']:];return b
def swim(n,src,f,lace=0,bow=None):
    l,al=clean(src);k=shade(l,al);b=f(al.shape);o=b*np.minimum(k,1)+(255-b)*np.clip(k-1,0,1)*1.5;z=rd(src+'_b');c=b[:40,al.shape[1]//2-60:al.shape[1]//2+60].reshape(-1,3).mean(0) if src!='d_swimlemon' else b[:120][al[:120]>200].mean(0)
    if lace:   # 치맛단의 하얀 레이스
        H,W=al.shape;i,d,S=canvas((H,W));bot=np.array([np.flatnonzero(al[:,x]>120).max() if (al[300:,x]>120).any() else 0 for x in range(W)]);X=np.flatnonzero(bot>330);bt=cv2.GaussianBlur(bot[X].astype(np.float32)[None],(0,0),5)[0]
        for u in(1,0):
            for x in range(X[0],X[-1]+8,15):y=np.interp(x,X,bt);E(d,S,x,y-17,9+u*1.3,9+u*1.3,(196,164,170) if u else (255,253,250))
        Pg(d,S,[(x,y-17) for x,y in zip(X[::4],bt[::4])]+[(x,y+20) for x,y in zip(X[::-4],bt[::-4])],(255,253,250))
        [E(d,S,x,np.interp(x,X,bt)-16,1.7,1.7,(232,206,212)) for x in range(X[0]+3,X[-1],15)];q=over(np.zeros((H,W,3),np.float32)-1,i);t=np.array(i.resize((W,H),Image.LANCZOS))[...,3:]/255.;t[:300]=0;w=q.clip(0,255)/np.maximum(t,.01);o=o*(1-t)+np.minimum(w,255)*np.clip(np.where(l[...,None]<np.median(l[al>220])*.72,k,k*.3+.7),0,1)*t
    if bow:   # 옷장의 리본 그림: (x, y, 너비, 색이나 None)
        x,y,w,c0=bow;p=Image.open(P%'v_bow').convert('RGBA');p=p.resize((w,round(w*p.height/p.width)),Image.LANCZOS);r=np.array(p).astype(np.float32)
        if c0:g=lum(r)[...,None];r[...,:3]=np.array(c0,np.float32)*np.clip(g/205,0,1)+(255-np.array(c0,np.float32))*np.clip((g-205)/50,0,1)*.45
        X,Y=x-p.width//2,y-p.height//2;t=r[...,3:]/255;s=np.s_[Y:Y+p.height,X:X+p.width];o[s]=o[s]*(1-t)+r[...,:3]*t
    wr(n,o,al);wr(n+'_b',c*np.clip(lum(z)[...,None]/235,0,1),z[...,3])
def ruffle(n,hue=132,sat=.98):
    for e in('','_b'):
        a=rd('d_swimpink'+e);h=cv2.cvtColor(a[...,:3].astype('uint8'),cv2.COLOR_RGB2HSV).astype(np.float32);p=np.clip((h[...,1]-27)/7,0,1)*((h[...,0]>150)|(h[...,0]<13))*(h[...,2]>120);q=h.copy();q[...,0]=np.where(p>0,hue,h[...,0]);q[...,1]=np.clip(h[...,1]*sat,0,255);o=cv2.cvtColor(q.clip(0,255).astype('uint8'),cv2.COLOR_HSV2RGB).astype(np.float32);p=cv2.GaussianBlur(p.astype(np.float32),(0,0),.7)[...,None];wr(n+e,a[...,:3]*(1-p)+np.minimum(o*1.02,255)*p,a[...,3])
A,B,C,R='d_swimlemon','d_swimblue','d_swimfish','d_swimpink';BW=(189,262,92)
# 이름: (한글, 바탕, 천, 레이스, 리본). 바탕 A 치마, B 반소매와 반바지, C 긴소매, R 퍼프소매(천 자리에 색상과 진하기)
G={'d_swimmermaid':('인어 비늘 물놀이 원피스',A,mermaid),'d_swimrainbow':('무지개 물결 물놀이 원피스',A,rainbow),'d_swimhawaii':('하와이 꽃 물놀이 옷',B,hawaii),'d_swimlilac':('보라 별 러플 물놀이 원피스',R,(132,.98)),
'd_swimberry':('딸기 레이스 물놀이 원피스',A,lambda z:prints(flat(z,(255,218,226)),[strawberry]),1,(189,262,92,(240,96,120))),
'd_swimcherry':('체리 리본 물놀이 원피스',A,lambda z:prints(flat(z,(255,250,238)),[cherry]),1,(189,262,96,(226,64,82))),
'd_swimsunny':('해바라기 물놀이 원피스',A,lambda z:prints(flat(z,(178,218,248)),[sunflower],19)),
'd_swimnight':('별밤 물놀이 원피스',A,lambda z:prints(grad(z,[(74,84,150),(104,100,182),(160,130,206)]),['v_star',twinkle,'v_moon',twinkle],13,46,46),1,(189,262,88,(255,214,110))),
'd_swimgingham':('분홍 체크 리본 물놀이 원피스',A,lambda z:check(z,(255,158,184)),1,(189,262,104,None)),
'd_swimheart':('하트 퐁퐁 물놀이 원피스',A,lambda z:prints(grad(z,[(255,236,242),(255,206,222)]),['v_heart'],13,50,46)),
'd_swimcat':('고양이 물놀이 원피스',A,lambda z:prints(flat(z,(196,236,222)),['v_cat','v_catdress'],19,64,60),0,(189,262,84,(255,158,140))),
'd_swimmacaron':('마카롱 물놀이 원피스',A,lambda z:prints(flat(z,(255,240,206)),['v_macaron','v_heart'],16,54,54),1,(189,262,88,(150,214,190))),
'd_swimbutterfly':('나비 정원 물놀이 원피스',A,lambda z:prints(grad(z,[(226,214,250),(244,214,240),(255,222,226)]),[butterfly],16,56,50),1),
'd_swimaurora':('오로라 반짝 물놀이 원피스',A,lambda z:prints(grad(z,[(178,240,220),(170,208,250),(206,178,248),(255,182,218)]),[twinkle],8,34,32),0,(189,262,92,(216,190,252))),
'd_swimmelon':('수박 물놀이 옷',B,melon),
'd_swimdonut':('도넛 물놀이 옷',B,lambda z:prints(flat(z,(190,226,246)),['v_donut'],18,62,58)),
'd_swimsailor':('세일러 줄무늬 물놀이 옷',B,lambda z:low(stripe(z,(92,122,184)),B,lambda q:flat(q,(92,122,184))),0,(187,64,84,(236,84,96))),
'd_swimduck':('노란 오리 물놀이 옷',B,lambda z:prints(flat(z,(198,232,246)),['u_ducktube','u_duck'],19,66,60)),
'd_swimbunny':('토끼 물놀이 옷',B,lambda z:prints(flat(z,(255,206,220)),['v_rabbit','v_heart'],18,58,60)),
'd_swimice':('아이스크림 물놀이 옷',B,lambda z:prints(flat(z,(192,236,218)),['v_icecream','v_lollipop'],19,58,62)),
'd_swimdaisy':('데이지 꽃 물놀이 옷',B,lambda z:prints(flat(z,(255,226,130)),[daisy],17,56,52)),
'd_swimshell':('조개 긴팔 물놀이 옷',C,lambda z:low(prints(flat(z,(222,212,250)),[shell],17,60,56),C,lambda q:flat(q,(186,170,236)))),
'd_swimpalm':('야자수 긴팔 물놀이 옷',C,lambda z:low(prints(grad(z,[(255,226,160),(255,196,170),(255,170,180)]),['u_palm'],24,70,66),C,lambda q:flat(q,(110,190,176)))),
'd_swimgalaxy':('은하수 긴팔 물놀이 옷',C,lambda z:prints(grad(z,[(82,84,160),(126,96,186),(196,120,196),(236,150,190)]),['v_star',twinkle,twinkle],11,40,38)),
'd_swimcloud':('무지개 구름 긴팔 물놀이 옷',C,lambda z:low(prints(flat(z,(200,228,250)),['v_rainbow'],21,72,60),C,lambda q:flat(q,(255,178,200)))),
'd_swimmint':('민트 별 러플 물놀이 원피스',R,(80,.8)),'d_swimsun':('노란 별 러플 물놀이 원피스',R,(23,1.15)),'d_swimsky':('하늘 별 러플 물놀이 원피스',R,(104,.95))}
def edit(M,s):
    for n,(lb,src) in {**{k:(v[0],'d_dobok') for k,v in BELT.items()},**{k:v[:2] for k,v in G.items()}}.items():
        for k in M:
            if isinstance(M[k],dict):
                for e in('','_b'):
                    if src+e in M[k]:M[k][n+e]=M[k][src+e]
        if not re.search(r'\b'+n+":'",s):s=s.replace('const N={',"const N={%s:'%s',"%(n,lb),1)
        L=s.split('\n')
        for i,l in enumerate(L):
            if re.match(r'const (SEASON|BARE|SETS)\b',l) and re.search(r'\b'+src+r'\b',l) and not re.search(r'\b'+n+r'\b',l):L[i]=re.sub(r"'"+src+r"'",lambda m:"'%s','%s'"%(n,src),l) if "'"+src+"'" in l else re.sub(r'\b'+src+r'\b',n+' '+src,l)
        s='\n'.join(L)
    return s
if __name__=='__main__':
    for n,(_,c) in BELT.items():belt(n,c)
    for n,v in G.items():ruffle(n,*v[2]) if v[1]==R else swim(n,*v[1:])
    F.finish(edit)
