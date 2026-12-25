#!/usr/bin/env python3
"""색칠 놀이방 도안 만들기 (저장소 맨 위에서). 옷장 그림(closet/img)에서 선만 뽑아 장면을 짜고, 색칠할 칸을 나눔.
  python3 tools/paint_pages.py [이름 ...]             SCENES의 도안을 (다시) 만듦. 확인은 /tmp/pages.jpg
  python3 tools/paint_pages.py add 이름 "제목" 그림.png   피클이 그린 선 그림(흰 바탕, 검은 선)을 도안으로 넣음
  python3 tools/paint_pages.py again 이름 ...          넣어 둔 선 그림으로 칸만 다시 나눔(피클 도안용)
  python3 tools/paint_pages.py check                 물건과 배경이 한 칸으로 붙은 곳이 있는지 검사(옷장 그림으로 만든 도안)
결과: paint/img/이름.webp 선(투명 바탕), 이름_z.webp 칸 번호(빨강+초록*256, 0은 없음), paint/pages.js 목록. 그림을 바꾸면 paint/sw.js의 VERSION을 올릴 것."""
import sys,os,re,numpy as np,cv2
from PIL import Image
W,H=1400,1000;INK=np.array([84,56,62]);G='closet/img/'
E=lambda n:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(n,n))
def lines(im,h):
    f=h/im.height;im=im.convert('RGBa').resize((round(im.width*f),h),Image.LANCZOS).convert('RGBA');P=12;c=Image.new('RGBA',(im.width+2*P,h+2*P),(255,255,255,0));c.paste(im,(P,P))
    a=np.array(c);al=a[...,3:].astype(np.float32)/255;q=(a[...,:3]*al+255*(1-al)).astype(np.uint8);q=cv2.bilateralFilter(q,9,28,7);q=cv2.bilateralFilter(q,9,20,7);L=cv2.cvtColor(q,cv2.COLOR_RGB2LAB)[...,0]
    bh=cv2.morphologyEx(L,cv2.MORPH_BLACKHAT,E(max(9,int(h/42)|1))).astype(np.float32);hi=bh>34;lo=(bh>17).astype(np.uint8);n,lb,st,_=cv2.connectedComponentsWithStats(lo,connectivity=8);keep=np.zeros(n,bool);keep[np.unique(lb[hi])]=True;keep[0]=False
    for i in range(1,n):
        if st[i,4]<h*.09 or max(st[i,2],st[i,3])<h*.035:keep[i]=False
    m=keep[lb].astype(np.uint8);n,lb,st,_=cv2.connectedComponentsWithStats((L<95).astype(np.uint8));d=np.zeros_like(m)
    for i in range(1,n):
        if 30<st[i,4]<h*h*.004 and st[i,2]<h*.12 and st[i,3]<h*.12:d[lb==i]=1
    s=(al[...,0]>.5).astype(np.uint8);M=np.maximum.reduce([m,s-cv2.erode(np.pad(s,1),E(9))[1:-1,1:-1],d]);M=cv2.morphologyEx(M,cv2.MORPH_CLOSE,E(5));return np.clip((cv2.GaussianBlur(M.astype(np.float32),(0,0),1.7)-.36)/.22,0,1),s,cv2.cvtColor(q,cv2.COLOR_RGB2LAB)
def grow(d,z,L):
    """칸을 넓은 곳부터 좁은 곳으로(L), 선을 넘지 않고 번지게"""
    z=z.astype(np.float32);k=cv2.getStructuringElement(cv2.MORPH_CROSS,(3,3))
    for q in L:
        M=d>q
        while 1:
            x=(z==0)&M;g=cv2.dilate(z,k);x&=g>0
            if not x.any():break
            z[x]=g[x]
    return z.astype(np.int32)
def flood(d,mk):return near(grow(d,mk,[2.8,2.2,1.6,1,.5]))
def near(mk):
    bad=(mk<1).astype(np.uint8);_,lb=cv2.distanceTransformWithLabels(bad,cv2.DIST_L2,5,labelType=cv2.DIST_LABEL_PIXEL);t=np.zeros(lb.max()+1,np.int32);t[lb[bad==0]]=mk[bad==0];return t[lb]
def seg(A,O=None,C=None,r=3.4,wide=7,small=80):
    """선 그림 A를 칸으로 나눔. O(물건 번호)가 있으면 물건이 다른 곳은 선이 끊겨 있어도 절대 한 칸이 되지 않음.
    C(원래 그림의 Lab 색)가 있으면 선이 조금 끊긴 곳(wide)도 양쪽 색이 다르면(옷과 털 등) 나눔"""
    if O is None:O=np.zeros(A.shape,np.int32)
    e=np.zeros(A.shape,bool);e[:,1:]|=O[:,1:]!=O[:,:-1];e[1:]|=O[1:]!=O[:-1]
    d=cv2.distanceTransform(((A<=.45)&~e).astype(np.uint8),cv2.DIST_L2,5)
    def seeds(r,d):n,mk,st,_=cv2.connectedComponentsWithStats((d>r).astype(np.uint8),connectivity=4);ok=st[:,4]>=small;ok[0]=False;return np.where(ok,np.arange(n),0).astype(np.int32)[mk]
    f=seeds(r,d)
    if C is not None:
        w=seeds(wide,cv2.distanceTransform(((A<=.12)&~e).astype(np.uint8),cv2.DIST_L2,5));n=w.max()+1;own=np.zeros(n,np.int32);own[w[w>0]]=f[w>0]
        z=grow(d,w,np.arange(wide-.6,r,-.6).tolist()+[r]);miss=np.setdiff1d(np.unique(f),own);z=np.where(np.isin(f,miss)&(f>0),f+n,z)
        # 같은 칸이었던 이웃끼리 색이 비슷하면 다시 하나로
        v=(z>0)&(O>0)&(A<.05);u=np.unique(z);m={k:np.median(C[(z==k)&v],0).astype(float) if ((z==k)&v).any() else None for k in u if k};P={k:k for k in u}
        def top(k):
            while P[k]!=k:k=P[k]
            return k
        g=near(z);g[f==0]=0;pairs=set()
        for a,b,fa,fb in((g[:,1:],g[:,:-1],f[:,1:],f[:,:-1]),(g[1:],g[:-1],f[1:],f[:-1])):
            q=(a!=b)&(fa==fb)&(a>0)&(b>0);pairs|=set(zip(a[q].tolist(),b[q].tolist()))
        for a,b in pairs:
            if m.get(a) is None or m.get(b) is None or np.linalg.norm(m[a]-m[b])<SAME:P[top(a)]=top(b)
        t=np.zeros(max(u.max(),1)+1,np.int32)
        for k in u:t[k]=top(k)
        f=t[g]
    z=flood(d,f)
    # 물건 경계를 넘어간 곳을 되돌림. 씨앗이 없는 아주 작은 조각만 옆 칸에 붙임
    for o in np.unique(O):
        _,cc=cv2.connectedComponents((O==o).astype(np.uint8),connectivity=4)
        for k in range(1,cc.max()+1):
            q=cc==k;L=np.unique(f[q&(f>0)])
            if not len(L):continue
            bad=q&~np.isin(z,L)
            if bad.any():ys,xs=np.where(q);b=np.s_[ys.min():ys.max()+1,xs.min():xs.max()+1];z[b]=np.where(bad[b],near(np.where(q[b]&~bad[b],z[b],0).astype(np.int32)),z[b])
    u,z=np.unique(z,return_inverse=True);return z.reshape(A.shape)+1
SAME=16  # 이보다 색이 비슷하면(Lab 거리) 선이 끊긴 이웃을 한 칸으로
class Page:
    def __init__(s):s.A=np.zeros((H,W),np.float32);s.O=np.zeros((H,W),np.int32);s.C=np.zeros((H,W,3),np.uint8)
    def ink(s,pts,close=False,w=5,fill=False):
        """선(점 목록). fill이면 뒤의 선을 가림"""
        P=[(np.array(pts)*16).round().astype(np.int32)];
        if fill:m=np.zeros((H,W),np.uint8);cv2.fillPoly(m,P,255,cv2.LINE_AA,4);s.A*=1-m/255.;s.O[m>127]=s.O.max()+1
        m=np.zeros((H,W),np.uint8);cv2.polylines(m,P,close,255,w,cv2.LINE_AA,4);s.A=np.maximum(s.A,m/255.)
    def arc(s,x,y,rx,ry,a=0,b=360,fill=False,w=5):t=np.radians(np.linspace(a,b,max(12,int(abs(b-a)/5))));s.ink(np.c_[x+rx*np.cos(t),y+ry*np.sin(t)],abs(b-a)>=360,w,fill)
    def put(s,im,h,x,y):
        """그림을 가운데 x, 바닥 y에"""
        A,S,C=lines(im,h);S0=S;S=cv2.dilate(S,E(3));h2,w2=A.shape;X=int(x-w2/2);Y=int(y-h2+12);x0,y0,x1,y1=max(0,X),max(0,Y),min(W,X+w2),min(H,Y+h2);c=np.s_[y0-Y:y1-Y,x0-X:x1-X];t=s.A[y0:y1,x0:x1];t*=1-S[c];np.maximum(t,A[c],out=t);i=S0[c]>0;s.O[y0:y1,x0:x1][i]=s.O.max()+1;s.C[y0:y1,x0:x1][i]=C[c][i]
    def cloud(s,x,y,r):
        P=[]
        for cx,cy,q,a,b in((-1.25,.1,.62,110,275),(-.35,-.42,.78,195,325),(.65,-.18,.66,215,375),(1.3,.18,.5,280,445)):t=np.radians(np.linspace(a,b,18));P+=list(np.c_[x+r*(cx+q*np.cos(t)),y+r*(cy+q*np.sin(t))])
        P=[(a,min(b,y+r*.66)) for a,b in P];s.ink(P,True,5,True)
    def sun(s,x,y,r):
        s.arc(x,y,r,r,fill=True)
        for i in range(12):a=i*np.pi/6;c,q=np.cos(a),np.sin(a);u=lambda k,t:(x+r*k*np.cos(a+t),y+r*k*np.sin(a+t));s.ink([u(1.18,-.13),u(1.55,0),u(1.18,.13)],True,4)
    def hill(s,p,fill=True):X=np.linspace(-10,W+10,90);Y=np.interp(X,[a for a,b in p],[b for a,b in p]);k=np.hanning(17);k/=k.sum();Y=np.convolve(np.pad(Y,8,'edge'),k,'valid');s.ink([(-10,H+10)]+list(zip(X,Y))+[(W+10,H+10)],True,5,fill)
    def flower(s,x,y,r,stem=0):
        if stem:s.ink([(x,y),(x+4,y+stem)],False,5);t=np.radians(np.linspace(0,360,20));s.ink(np.c_[x+r*.95+r*.62*np.cos(t)*.9+r*.2*np.sin(t),y+stem*.62+r*.3*np.sin(t)-r*.35*np.cos(t)],True,4,True)
        for i in range(5):a=i*1.2566-1.57;s.arc(x+r*.72*np.cos(a),y+r*.72*np.sin(a),r*.52,r*.52,fill=True,w=4)
        s.arc(x,y,r*.42,r*.42,fill=True,w=4)
    def star(s,x,y,r,n=5,q=.5):s.ink([(x+(r*q if i%2 else r)*np.sin(i*np.pi/n),y-(r*q if i%2 else r)*np.cos(i*np.pi/n)) for i in range(2*n)],True,4,True)
    def heart(s,x,y,r):t=np.linspace(0,2*np.pi,50);s.ink(np.c_[x+r*np.sin(t)**3,y-r*(13*np.cos(t)-5*np.cos(2*t)-2*np.cos(3*t)-np.cos(4*t))/16],True,4,True)
    def drop(s,x,y,r):t=np.radians(np.linspace(-30,210,20));s.ink([(x,y-r*2)]+list(np.c_[x+r*np.cos(t),y+r*np.sin(t)]),True,4,True)
    def flake(s,x,y,r):s.arc(x,y,r,r,fill=True,w=4)
    def tree(s,x,y,h):s.ink([(x-h*.06,y),(x-h*.05,y-h*.45),(x+h*.05,y-h*.45),(x+h*.06,y)],True,5,True);[s.arc(x+a*h,y-b*h,r*h,r*h,fill=True) for a,b,r in((-.15,.5,.17),(.15,.5,.17),(0,.72,.2))];m=np.zeros((H,W),np.uint8);[cv2.circle(m,(int(x+a*h),int(y-b*h)),int(r*h-5),255,-1) for a,b,r in((-.15,.5,.17),(.15,.5,.17),(0,.72,.2))];s.A[m>0]=0;s.O[cv2.dilate(m,E(13))>0]=s.O.max()+1
    def floor(s,y,step=0):
        s.ink([(-10,y),(W+10,y)],False,5);s.ink([(-10,y+22),(W+10,y+22)],False,4)
        if step:[s.ink([(700+(x-700)*1.0,y+22),(700+(x-700)*1.9,H+10)],False,4) for x in range(-300,1800,step)]
def pic(n):return Image.open(G+n+'.webp').convert('RGBA')
def flowers(p,L,y,stem=60):
    for x,r in L:p.flower(x,y-stem-r*.4,r,stem)
def s_bunny(p):p.sun(1230,150,70);p.cloud(260,170,80);p.cloud(760,120,62);p.hill([(0,640),(400,560),(900,650),(1400,580)]);p.hill([(0,800),(600,760),(1400,810)]);p.tree(190,800,520);p.put(pic('v_bunnydress'),610,640,940);p.put(pic('v_bunnyhood'),520,960,930);flowers(p,[(330,40),(430,32),(1200,42),(1310,34)],950)
def s_wizard(p):p.put(pic('v_moon'),300,1180,360);[p.star(*q) for q in((120,130,36),(330,240,24),(520,110,30),(880,150,38),(210,420,26),(980,430,24),(1320,520,30))];p.hill([(0,820),(500,770),(1000,800),(1400,760)]);p.put(pic('v_catwizard'),700,640,945);p.put(pic('v_lightstick'),330,1010,930);p.put(pic('u_treasure'),260,1210,940);p.put(pic('u_lamp'),420,220,930)
def s_rain(p):p.cloud(260,150,100);p.cloud(720,120,110);p.cloud(1170,160,95);[p.drop(*q,15) for q in((130,370),(330,330),(250,520),(90,640),(760,290),(1090,350),(1260,420),(1330,620),(1010,300),(1340,300),(520,300))];p.hill([(0,830),(700,800),(1400,835)]);p.arc(330,930,190,34,fill=True);p.arc(1130,945,170,30,fill=True);p.put(pic('v_dograin'),640,560,935);p.put(pic('v_hamrain'),470,960,930)
def s_party(p):p.floor(760);[p.put(pic('v_balloon'),340,x,y) for x,y in((130,440),(270,540),(1290,430),(1160,560))];p.ink([(330,60),(520,130),(700,150),(880,130),(1070,60)],False,5);[p.ink([(x,y),(x+34,y+66),(x+66,y+4)],True,4,True) for x,y in((372,78),(480,116),(592,140),(706,148),(816,138),(930,108))];p.put(pic('v_party'),540,700,900);p.put(pic('v_dogparty'),520,300,955);p.put(pic('v_bunnydress'),500,1100,955);p.put(pic('v_gift'),230,560,975);p.put(pic('v_gift'),190,860,975)
def s_sweets(p):p.ink([(-10,700),(W+10,700)],False,5);[p.ink([(x,700)]+[(x+70-70*np.cos(t),700+62*np.sin(t)) for t in np.linspace(0,np.pi,14)],False,5) for x in range(0,1400,140)];[p.heart(*q) for q in((150,120,34),(420,90,26),(1240,110,34),(980,80,24))];p.put(pic('v_icecream'),560,170,690);p.put(pic('v_cake'),400,480,690);p.put(pic('v_macaron'),430,800,690);p.put(pic('v_lollipop'),560,1010,690);p.put(pic('v_candyfloss'),520,1240,690);p.put(pic('v_donut'),260,330,985);p.put(pic('v_cocoa'),240,700,985);p.put(pic('v_donut'),260,1070,985)
def s_teddy(p):p.floor(720,130);p.put(pic('u_window'),470,330,540);p.put(pic('u_toybox'),320,1200,860);p.put(pic('v_teddy'),660,690,955);p.put(pic('v_pinwheel'),340,1010,960);p.put(pic('u_ball'),190,400,960);p.put(pic('v_star'),210,1040,330);p.put(pic('v_heart'),150,1270,260)
def s_house(p):p.sun(150,140,66);p.cloud(480,120,66);p.cloud(1210,150,80);p.hill([(0,720),(700,690),(1400,730)]);p.tree(150,820,520);p.tree(1270,820,480);p.put(pic('u_dollhouse'),720,710,880);p.hill([(0,890),(1400,890)]);flowers(p,[(90,34),(200,40),(320,32),(1090,34),(1200,42),(1320,34)],975,44);p.put(pic('v_cat'),190,930,985)
def s_igloo(p):[p.flake(*q) for q in((90,110,16),(250,60,12),(330,220,18),(560,90,14),(760,150,17),(980,70,14),(1130,190,18),(1300,90,14),(1330,330,16),(80,380,15))];p.hill([(0,600),(300,520),(700,600),(1400,520)]);p.put(pic('u_igloo'),520,820,790);p.hill([(0,780),(1400,800)],False);p.put(pic('v_dogscarf'),480,300,955);p.put(pic('v_catknit'),430,1180,960);p.put(pic('v_catberry'),380,760,975)
def s_bee(p):p.sun(180,150,68);p.cloud(900,130,80);p.hill([(0,800),(700,770),(1400,810)]);[p.flower(x,y,r,s) for x,y,r,s in((170,600,82,330),(400,480,66,450),(1040,500,78,430),(1270,620,88,310))];p.put(pic('v_hambee'),620,715,930);p.ink([(541,681),(550,668),(557,652)]);p.ink([(889,686),(882,674),(876,660)]);[p.flower(x,y,r,s) for x,y,r,s in((300,860,38,120),(520,890,30,100),(930,880,36,110),(1160,890,32,100))]
def s_horse(p):p.cloud(240,150,80);p.cloud(1130,130,86);p.hill([(0,760),(1400,740)]);p.put(pic('u_slide'),560,250,900);p.put(pic('u_horse'),640,760,950);p.put(pic('v_balloon'),420,1120,620);p.put(pic('v_dogstripe'),360,1180,955)
def s_xmas(p):p.floor(780,150);p.put(pic('u_window'),420,1180,480);p.put(pic('u_tree'),800,330,900);p.put(pic('u_fireplace'),520,830,840);p.put(pic('v_gift'),250,170,975);p.put(pic('v_gift'),210,480,980);p.put(pic('v_dogscarf'),460,1150,970);p.put(pic('v_catberry'),360,760,980)
def s_somi(p):[p.star(*q) for q in((560,130,30),(860,90,24),(1010,250,28),(470,330,20))];p.put(pic('v_moon'),230,1230,300);p.floor(780);p.put(pic('u_bookshelf'),640,220,880);p.put(pic('u_somidoll'),680,690,955);p.put(pic('v_catwizard'),470,1110,960);p.put(pic('v_heart'),110,960,470)
def s_beach(p):p.sun(1230,150,70);p.cloud(420,130,76);p.ink([(-10,520),(W+10,520)],False,5);[p.ink([(x+t*70,y+12*np.sin(t*np.pi)) for t in np.linspace(0,2,20)],False,4) for x,y in((80,575),(420,560),(980,575),(1200,600))];p.hill([(0,650),(500,690),(1000,650),(1400,680)]);p.put(pic('u_parasol'),640,260,900);p.put(pic('u_sandcastle'),460,700,900);p.put(pic('u_ducktube'),320,1130,860);p.put(pic('v_chick'),260,1010,965);p.put(pic('u_donuttube'),230,440,975);p.put(pic('u_bucket'),190,1290,970)
def s_rainbow(p):[p.arc(700,640,r,r,180,360) for r in(590,515,440,365,290,215)];p.hill([(0,690),(700,630),(1400,690)]);[p.cloud(*q) for q in((190,610,120),(1210,610,120))];p.hill([(0,830),(700,800),(1400,840)]);p.put(pic('v_rabbit'),500,420,950);p.put(pic('v_chick'),360,720,955);p.put(pic('v_hamster'),400,1010,950);flowers(p,[(120,42),(220,34),(1210,40),(1310,34)],960)
def s_garden(p):p.cloud(260,130,76);p.sun(1240,140,64);p.hill([(0,720),(1400,700)]);p.put(pic('u_fountain'),640,1010,860);p.put(pic('u_flowercart'),560,440,900);p.put(pic('v_catdress'),420,1210,960);p.put(pic('v_bunnyhood'),360,790,970);flowers(p,[(80,36),(180,30)],980,40)
def s_camp(p):[p.star(*q) for q in((120,120,30),(400,80,24),(700,140,28),(1010,90,24))];p.put(pic('v_moon'),220,1230,270);p.hill([(0,520),(350,360),(700,520),(1050,380),(1400,540)]);p.hill([(0,730),(1400,720)]);p.tree(120,790,480);p.put(pic('u_tent'),560,480,880);p.put(pic('u_fire'),260,870,960);p.put(pic('v_teddy'),400,1130,930);p.put(pic('v_cat'),300,640,975)
SCENES=dict(bunny=('토끼 소풍',s_bunny),party=('생일 파티',s_party),wizard=('마법사 고양이',s_wizard),xmas=('크리스마스',s_xmas),sweets=('달콤한 디저트',s_sweets),somi=('소미 인형의 밤',s_somi),rain=('비 오는 날',s_rain),teddy=('곰 인형의 방',s_teddy),rainbow=('무지개 언덕',s_rainbow),house=('예쁜 집',s_house),bee=('꿀벌 햄스터',s_bee),beach=('바닷가',s_beach),igloo=('눈 나라 이글루',s_igloo),horse=('놀이터 말',s_horse),garden=('꽃 정원',s_garden),camp=('별밤 캠핑',s_camp))
def save(n,A,O=None,C=None):
    z=seg(A,O,C);os.makedirs('paint/img',exist_ok=True);o=np.dstack([np.full((H,W,3),INK),A*255]).astype(np.uint8);Image.fromarray(o).save(f'paint/img/{n}.webp',quality=80,method=6,alpha_quality=80);Image.fromarray(np.dstack([z%256,z//256,z*0]).astype(np.uint8)).save(f'paint/img/{n}_z.webp',lossless=True,method=6);return z
def listing(add=None):
    p='paint/pages.js';old=dict(re.findall(r"^\['(\w+)','([^']*)'\]",open(p).read(),re.M)) if os.path.exists(p) else {}
    for k,(t,_) in SCENES.items():old[k]=t
    if add:old={add[0]:add[1],**old}
    open(p,'w').write('// 색칠 도안 목록 [이름, 제목]. tools/paint_pages.py가 적음\nconst PAGES=[\n'+''.join("['%s','%s'],\n"%(k,t.replace("'",'')) for k,t in old.items() if os.path.exists(f'paint/img/{k}.webp'))+'];\n')
if __name__=='__main__':
    a=sys.argv[1:];T=[]
    if a and a[0]=='again':
        for n in a[1:]:A=np.array(Image.open(f'paint/img/{n}.webp').convert('RGBA'))[...,3]/255.;z=seg(A);Image.fromarray(np.dstack([z%256,z//256,z*0]).astype(np.uint8)).save(f'paint/img/{n}_z.webp',lossless=True,method=6);print(n,z.max())
        sys.exit()
    if a and a[0]=='check':
        for n in SCENES:
            p=Page();SCENES[n][1](p);z=np.array(Image.open(f'paint/img/{n}_z.webp').convert('RGB')).astype(int);z=z[...,0]+256*z[...,1];v=p.A<.1;bad=[]
            for k in np.unique(z):
                c=np.sort(np.unique(p.O[(z==k)&v],return_counts=True)[1])[::-1]
                if len(c)>1 and c[1]>150:bad.append((int(k),c[:3].tolist()))
            print(n,'붙은 칸',bad or '없음')
        sys.exit()
    if a and a[0]=='add':
        im=Image.open(a[3]).convert('L');f=min(W/im.width,H/im.height);im=im.resize((round(im.width*f),round(im.height*f)),Image.LANCZOS);c=Image.new('L',(W,H),255);c.paste(im,((W-im.width)//2,(H-im.height)//2));L=cv2.GaussianBlur(np.array(c).astype(np.float32),(0,0),.8);todo={a[1]:(np.clip((225-L)/120,0,1),)};add=(a[1],a[2])
    else:
        N=a or list(SCENES);add=None
        todo={}
        for n in N:p=Page();SCENES[n][1](p);todo[n]=(p.A,p.O,p.C)
    for n,q in todo.items():
        A=q[0];z=save(n,*q);C=np.random.RandomState(3).randint(150,255,(z.max()+1,3));T.append(cv2.resize((C[z]*(1-A[...,None])+INK*A[...,None]).astype(np.uint8),(620,443),interpolation=cv2.INTER_AREA));print(n,z.max(),end=' ')
    while len(T)%4:T.append(np.full((443,620,3),255,np.uint8))
    Image.fromarray(np.vstack([np.hstack(T[i:i+4]) for i in range(0,len(T),4)])).save('/tmp/pages.jpg',quality=85);listing(add);print()
