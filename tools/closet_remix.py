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
def clean(n):
    # 무늬를 지운 천의 밝기. 테두리 선은 그대로
    a=rd(n);rgb=a[...,:3].astype('uint8');al=a[...,3];inner=cv2.erode((al>200).astype('uint8'),np.ones((9,9)));h=cv2.cvtColor(rgb,cv2.COLOR_RGB2HSV).astype(int)
    l=lum(a)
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
def swim(n,src,f):
    l,al=clean(src);k=shade(l,al);b=f(al.shape);wr(n,b*np.minimum(k,1)+(255-b)*np.clip(k-1,0,1)*1.5,al);z=rd(src+'_b');c=f(al.shape)[:z.shape[0],:z.shape[1]].reshape(-1,3).mean(0);wr(n+'_b',c*np.clip(lum(z)[...,None]/235,0,1),z[...,3])
def lilac(n):
    for e in('','_b'):
        a=rd('d_swimpink'+e);h=cv2.cvtColor(a[...,:3].astype('uint8'),cv2.COLOR_RGB2HSV).astype(np.float32);p=np.clip((h[...,1]-24)/22,0,1)*((h[...,0]>150)|(h[...,0]<13))*(h[...,2]>120);q=h.copy();q[...,0]=np.where(p>0,132,h[...,0]);q[...,1]=np.clip(h[...,1]*.98,0,255);o=cv2.cvtColor(q.clip(0,255).astype('uint8'),cv2.COLOR_HSV2RGB).astype(np.float32);p=cv2.GaussianBlur(p.astype(np.float32),(0,0),.7)[...,None];o=np.minimum(o*np.array([1.03,1.0,1.03]),255);wr(n+e,a[...,:3]*(1-p)+o*p,a[...,3])
G={'d_swimmermaid':('인어 비늘 물놀이 원피스','d_swimlemon',mermaid),'d_swimrainbow':('무지개 물결 물놀이 원피스','d_swimlemon',rainbow),'d_swimhawaii':('하와이 꽃 물놀이 옷','d_swimblue',hawaii),'d_swimlilac':('보라 별 러플 물놀이 원피스','d_swimpink',None)}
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
    for n,(_,src,f) in G.items():swim(n,src,f) if f else lilac(n)
    F.finish(edit)
