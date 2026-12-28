#!/usr/bin/env python3
"""색칠 놀이방 도안 만들기 (저장소 맨 위에서). 옷장 그림(closet/img)에서 선만 뽑아 장면을 짜고, 색칠할 칸을 나눔.
  python3 tools/paint_pages.py [이름 ...]             SCENES의 도안을 (다시) 만듦. 확인은 /tmp/pages.jpg
  python3 tools/paint_pages.py add 이름 "제목" 그림.png   피클이 그린 선 그림(흰 바탕, 검은 선)을 도안으로 넣음
  python3 tools/paint_pages.py again 이름 ...          넣어 둔 선 그림으로 칸만 다시 나눔(피클 도안용)
  python3 tools/paint_pages.py check [이름 ...]     물건과 배경이 한 칸으로 붙은 곳이 있는지 검사(옷장 그림으로 만든 도안)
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
            if not len(L):
                if (q&(A<.1)).sum()>120:z[q]=z.max()+1 # 씨앗이 없어도 눈에 보일 만한 조각은 따로 한 칸
                continue
            bad=q&~np.isin(z,L)
            if bad.any():ys,xs=np.where(q);b=np.s_[ys.min():ys.max()+1,xs.min():xs.max()+1];z[b]=np.where(bad[b],near(np.where(q[b]&~bad[b],z[b],0).astype(np.int32)),z[b])
    u,z=np.unique(z,return_inverse=True);return z.reshape(A.shape)+1
SAME=16  # 이보다 색이 비슷하면(Lab 거리) 선이 끊긴 이웃을 한 칸으로
class Page:
    def __init__(s):s.A=np.zeros((H,W),np.float32);s.O=np.zeros((H,W),np.int32);s.C=np.zeros((H,W,3),np.uint8);s.J=[]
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
def somi(k):
    """마을의 소미 (tools/plaza.py). 머리카락 둘레 선이 옅어서 진하게 그어 얼굴·소매와 나눔. 가을 옷의 체크무늬는 칸이 너무 잘아서 한 색으로"""
    a=np.array(Image.open(f'play/img/somi_{k}.webp').convert('RGBA'));h,w=a.shape[:2];z=h/560;o=lambda v:max(3,int(v*z)|1);q=cv2.cvtColor(cv2.bilateralFilter(a[...,:3].copy(),9,40,7),cv2.COLOR_RGB2HSV).astype(int);solid=a[...,3]>200;ys=np.arange(h)[:,None]*1.0/np.ones(w)
    def edge(m):
        n,l,s,_=cv2.connectedComponentsWithStats(m);m=np.isin(l,[t for t in range(1,n) if s[t,4]>700*z*z]).astype(np.uint8);m=(cv2.GaussianBlur(m*255,(0,0),2.2*z)>127).astype(np.uint8);r=a[...,:3].copy();cv2.drawContours(r,cv2.findContours(m,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)[0],-1,(30,16,14),o(3.2),cv2.LINE_AA);a[...,:3]=r
    if k=='autumn':
        m=((q[...,0]<24)&(q[...,1]>70)&(q[...,2]>85)&solid&(ys>.5*h)&(ys<.87*h)).astype(np.uint8);m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,E(o(9))),cv2.MORPH_OPEN,E(o(21)));n,l,s,_=cv2.connectedComponentsWithStats(m);m=(l==1+s[1:,4].argmax()).astype(np.uint8);a[m>0,:3]=(190,140,96);edge(m)
    hair=((q[...,2]<(145 if k=='autumn' else 182))&(q[...,1]>62)&(q[...,0]<24)&solid&(ys<.72*h)).astype(np.uint8);hair=cv2.morphologyEx(cv2.morphologyEx(hair,cv2.MORPH_CLOSE,E(o(5))),cv2.MORPH_OPEN,E(o(9)))
    n,l,s,_=cv2.connectedComponentsWithStats(hair);hair=np.isin(l,[t for t in range(1,n) if s[t,4]>1500*z*z]).astype(np.uint8)
    c=a[...,:3].astype(float);u=hair>0;c[u]=c[u]*.42+np.median(c[u],0)*.58;a[...,:3]=c.astype(np.uint8);edge(hair);return Image.fromarray(a)
def leaf(p,x,y,r,a=0):t=np.linspace(0,2*np.pi,30);u=r*np.cos(t);v=r*.45*np.sin(t)*(1.15-.35*np.cos(t));c,s=np.cos(a),np.sin(a);p.ink(np.c_[x+u*c-v*s,y+u*s+v*c],True,4,True);p.ink([(x-r*1.45*c,y-r*1.45*s),(x+r*.55*c,y+r*.55*s)],False,4)
def note_(p,x,y,r):p.ink([(x+r*.8,y),(x+r*.8,y-r*3.4),(x+r*2.4,y-r*2.9)],False,7);p.arc(x,y,r,r*.75,fill=True)
def kite(p,x,y,r):p.ink([(x-r,y-r*1.2),(x+r,y-r*1.2),(x+r,y+r*1.2),(x-r,y+r*1.2)],True,5,True);p.arc(x,y,r*.42,r*.42,w=4);p.ink([(x-r,y-r*1.2),(x-r*.3,y-r*.3)],False,4);p.ink([(x+r,y-r*1.2),(x+r*.3,y-r*.3)],False,4);p.ink([(x-r,y+r*.7),(x+r,y+r*.7)],False,4);p.ink([(x+t*r*1.1,y+r*1.2+t*r*2.2+14*np.sin(t*6)) for t in np.linspace(0,1.3,24)],False,4)
def snowman(p,x,y,r):
    p.arc(x,y-r,r,r,fill=True);p.arc(x,y-r*2.45,r*.72,r*.72,fill=True);p.ink([(x-r*.95,y-r*2.95),(x+r*.95,y-r*2.95),(x+r*.95,y-r*3.12),(x-r*.95,y-r*3.12)],True,5,True);p.ink([(x-r*.55,y-r*3.12),(x-r*.5,y-r*3.95),(x+r*.5,y-r*3.95),(x+r*.55,y-r*3.12)],True,5,True)
    for a in(-.27,.27):p.arc(x+r*a,y-r*2.6,r*.07,r*.09,w=8)
    p.ink([(x,y-r*2.48),(x+r*.62,y-r*2.32),(x,y-r*2.26)],True,4);[p.arc(x,y-r*b,r*.1,r*.1,w=5) for b in(1.45,1.05,.65)]
def s_hanbok(p):p.sun(1240,150,70);p.cloud(560,120,72);kite(p,250,250,95);kite(p,1010,230,72);p.hill([(0,650),(400,570),(900,640),(1400,570)]);p.hill([(0,810),(1400,800)]);p.tree(1270,820,440);p.put(somi('hanbok'),820,690,965);p.put(pic('v_rabbit'),430,260,960);p.put(pic('v_catdress'),430,1120,965)
def s_birthday(p):p.floor(770);p.ink([(0,70),(350,130),(700,150),(1050,130),(1400,70)],False,5);[p.ink([(x,y),(x+40,y+78),(x+80,y+4)],True,4,True) for x,y in((90,88),(260,117),(430,139),(890,143),(1060,126),(1230,100))];[p.put(pic('v_balloon'),340,x,y) for x,y in((130,560),(1280,560),(300,480))];p.put(somi('birthday'),800,700,965);p.put(pic('v_party'),440,300,960);p.put(pic('v_gift'),280,1010,970);p.put(pic('v_dogparty'),420,1220,965)
def s_spring(p):p.sun(170,150,68);p.cloud(560,120,72);p.cloud(1010,150,80);p.hill([(0,650),(500,560),(1000,640),(1400,560)]);p.tree(1240,800,560);p.hill([(0,800),(700,770),(1400,810)]);p.put(somi('spring'),780,620,965);p.put(pic('v_bunnydress'),470,1010,965);[p.flower(x,y,r,s) for x,y,r,s in((120,780,48,190),(270,840,42,130),(380,890,34,85),(1230,890,36,85),(1330,850,42,125))]
def s_summer(p):p.sun(180,150,72);p.cloud(560,120,76);p.ink([(-10,500),(W+10,500)],False,5);[p.ink([(x+t*70,y+12*np.sin(t*np.pi)) for t in np.linspace(0,2,20)],False,4) for x,y in((60,555),(300,540),(880,550),(1240,560))];p.hill([(0,650),(500,680),(1000,640),(1400,670)]);p.put(pic('u_palm'),720,1220,880);p.put(somi('summer'),780,640,965);p.put(pic('u_beachball'),210,250,950);p.put(pic('u_sandcastle'),330,965,965);p.put(pic('u_ducktube'),210,1255,975)
def s_autumn(p):p.cloud(300,130,80);p.cloud(1090,120,72);p.hill([(0,620),(450,540),(900,620),(1400,550)]);p.tree(210,820,620);p.tree(1230,810,520);p.hill([(0,800),(1400,790)]);p.put(somi('autumn'),800,690,965);p.put(pic('u_bench'),330,1130,930);p.put(pic('v_hamster'),330,330,965);[leaf(p,*q) for q in((470,250,34,.5),(830,140,30,2.2),(560,420,28,-.6),(980,360,34,1),(70,900,34,.3),(180,950,30,-.5),(940,950,32,.2),(1330,950,34,2.8))]
def s_winter(p):[p.flake(*q) for q in((90,110,16),(290,70,12),(420,200,18),(590,80,14),(860,110,17),(1040,60,14),(1210,190,18),(1320,80,14),(170,300,15),(980,280,14))];p.hill([(0,600),(400,520),(900,600),(1400,520)]);p.hill([(0,800),(700,770),(1400,800)]);snowman(p,1110,950,165);p.put(somi('winter'),790,600,965);p.put(pic('u_sled'),300,230,950);p.put(pic('v_dogscarf'),330,870,972)
def s_night(p):p.floor(740);p.put(pic('u_window'),430,300,480);p.put(pic('v_moon'),170,690,240);[p.star(*q) for q in((560,120,28),(860,110,32),(1010,230,24),(1290,140,30),(80,120,26))];p.put(pic('u_bed'),520,1050,880);p.put(somi('sleep'),760,480,965);p.put(pic('v_teddy'),330,150,965);p.put(pic('u_lamp'),420,760,860) if 0 else p.put(pic('v_catknit'),300,1290,975)
def s_music(p):p.floor(740);[note_(p,*q) for q in((130,250,26),(420,170,22),(700,230,26),(960,150,22),(1230,240,26))];p.put(pic('u_piano'),500,250,880);p.put(pic('u_drums'),470,1130,880);p.put(pic('v_catdress'),520,700,960);p.put(pic('y_uke'),330,930,970);p.put(pic('v_dogstripe'),400,470,970);p.put(pic('u_standmic'),430,840,900) if 0 else None;p.put(pic('v_bunnyhood'),370,1290,975)
def s_cafe(p):p.floor(720,140);p.put(pic('u_window'),380,200,440);p.put(pic('u_cakecase'),560,1130,880);p.put(pic('u_cafe'),470,620,900);p.put(pic('v_catberry'),520,260,960);p.put(pic('v_cocoa'),230,890,975);p.put(pic('v_macaron'),220,1290,980);[p.heart(*q) for q in((560,150,34),(800,110,28),(1010,190,30))]
def s_dress(p):
    p.floor(790);p.ink([(90,120),(1010,120)],False,9);
    for n,x in(('d_princess',220),('d_berry',540),('d_mermaid',850)):p.ink([(x,120),(x,165)],False,5);p.put(pic(n),560,x,715)
    p.put(pic('u_mirror'),720,1200,880);p.put(pic('f_glass_full'),200,230,960);p.put(pic('a_beret_full'),190,540,960);p.put(pic('b_bunny_full'),240,850,970)
def s_school(p):p.floor(760);p.put(pic('u_board'),470,480,560);p.put(pic('u_clock'),220,1010,310) if 0 else None;p.put(pic('u_bookshelf'),560,1200,860);p.put(pic('u_desk'),400,380,930);p.put(pic('v_dogstripe'),500,760,960);p.put(pic('u_globe'),300,1010,960);p.put(pic('u_backpack'),260,120,970);[p.star(*q) for q in((860,150,30),(1000,230,24),(100,170,28))]
def s_bath(p):p.floor(740,120);[p.arc(x,y,r,r,fill=True,w=4) for x,y,r in((120,160,46),(250,280,28),(420,130,36),(620,210,26),(780,110,42),(980,220,32),(1150,120,46),(1290,250,30))];p.put(pic('u_bath'),520,560,900);p.put(pic('u_duck'),230,180,960);p.put(pic('v_catknit'),450,1010,960);p.put(pic('u_shampoo'),230,1270,960);p.put(pic('v_chick'),250,780,975)
def ring(p,n,R0,f,off=0):
    """가운데(700,500)를 둘러싼 같은 모양 n개. f(칸 각도)는 [(반지름, 옆으로)] 점 목록"""
    for i in range(n):a=2*np.pi*(i+off)/n;c,s=np.cos(a),np.sin(a);p.ink([(700+(R0+r)*c-q*s,500+(R0+r)*s+q*c) for r,q in f],True,5,True)
def petal(L,w,tip=.55):t=np.linspace(0,np.pi,26);return [(L*(1-np.cos(a))/2,w*np.sin(a)*(1-tip*(1-np.cos(a))/2+.12)) for a in t]+[(L*(1-np.cos(a))/2,-w*np.sin(a)*(1-tip*(1-np.cos(a))/2+.12)) for a in t[::-1]]
def dots(p,n,R0,r,off=0):[p.arc(700+R0*np.cos(2*np.pi*(i+off)/n),500+R0*np.sin(2*np.pi*(i+off)/n),r,r,fill=True) for i in range(n)]
def corners(p,f):[f(x,y) for x,y in((130,130),(1270,130),(130,870),(1270,870))]
def s_mandala(p):
    corners(p,lambda x,y:p.flower(x,y,84));[p.heart(x,500,60) for x in(120,1280)];dots(p,16,452,24,.5);ring(p,16,300,petal(165,46));ring(p,16,296,petal(92,24));p.arc(700,500,300,300,fill=True);dots(p,24,272,17);p.arc(700,500,242,242,fill=True);ring(p,12,120,petal(118,38));ring(p,12,118,petal(62,18));p.arc(700,500,124,124,fill=True);ring(p,8,30,petal(88,27));p.arc(700,500,40,40,fill=True)
def s_snowman(p):
    corners(p,lambda x,y:p.star(x,y,92));[p.flake(x,y,r) for x,y,r in((110,400,26),(110,600,26),(180,500,40),(1290,400,26),(1290,600,26),(1220,500,40),(330,80,24),(330,920,24),(1070,80,24),(1070,920,24))]
    dm=lambda L,w:[(0,0),(L*.5,w),(L,0),(L*.5,-w)];ring(p,12,300,dm(170,44),.5);ring(p,6,250,dm(225,60));dots(p,12,402,20);p.arc(700,500,286,286,fill=True);ring(p,12,176,dm(100,34));ring(p,12,176,dm(82,20),.5);p.arc(700,500,180,180,fill=True);ring(p,6,60,dm(112,42),.5);ring(p,6,50,dm(118,34));p.star(700,500,66,6,.55)
def s_name(p):
    from PIL import ImageFont,ImageDraw
    from fontTools.ttLib import TTFont
    f=TTFont('closet/fonts/jua.woff2');f.flavor=None;f.save('/tmp/jua.ttf');m=Image.new('L',(W,H),0);ImageDraw.Draw(m).text((700,480),'소미',font=ImageFont.truetype('/tmp/jua.ttf',640),fill=255,anchor='mm');m=np.array(m)
    [p.star(*q) for q in((90,110,52),(700,70,34),(1310,110,52),(70,520,30),(1330,540,30))];[p.heart(*q) for q in((330,90,40),(1060,90,40),(700,905,44))];flowers(p,[(110,60),(1290,60)],965,70);p.put(pic('v_rabbit'),260,330,985);p.put(pic('v_cat'),260,1070,985)
    cs=cv2.findContours(m,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE);out=cv2.dilate(m,E(27));k=out>127;p.A[k]=0;p.O[k]=p.O.max()+1;[p.ink(c[:,0],True,5) for c in cv2.findContours(out,cv2.RETR_LIST,cv2.CHAIN_APPROX_NONE)[0]];n=p.O.max()+1;p.O[m>127]=n
    for c in cs[0]:p.ink(c[:,0],True,6)
    A=np.zeros((H,W),np.uint8);[cv2.line(A,(x,0),(x-500,H),255,4,cv2.LINE_AA) for x in range(0,2000,118)];q=(cv2.erode(m,E(3))>127);p.A[q]=np.maximum(p.A[q],A[q]/255.)
def s_tokyo(p):
    p.arc(1130,230,110,110,fill=True);p.cloud(250,120,78);p.cloud(740,110,60);p.ink([(330,650),(620,280),(660,262),(740,262),(780,280),(1090,650)],True,5,True);p.ink([(560,357),(610,410),(660,365),(705,420),(755,365),(800,410),(841,357)],False,5);p.hill([(0,640),(700,610),(1400,650)])
    for x in(985,1235):p.ink([(x-20,900),(x-15,470),(x+15,470),(x+20,900)],True,5,True)
    p.ink([(950,575),(1270,575),(1270,610),(950,610)],True,5,True);p.ink([(1092,500),(1128,500),(1128,575),(1092,575)],True,5,True);p.ink([(900,425),(1110,452),(1320,425),(1312,482),(1110,502),(908,482)],True,5,True);p.hill([(0,850),(700,820),(1400,850)]);p.tree(120,880,560);[p.flower(x,y,24) for x,y in((60,470),(150,440),(200,540),(90,570),(180,610))]
    p.put(somi('spring'),700,400,970);p.put(pic('v_catknit'),330,1110,975);p.put(pic('u_backpack'),230,730,975);[p.heart(*q) for q in((480,220,22),(930,150,22))]
def s_santa(p):[p.flake(*q) for q in((90,110,16),(420,70,14),(620,180,18),(860,80,14),(1300,100,16),(700,60,12))];p.floor(800);p.put(pic('u_tree'),820,1080,920);p.put(somi('xmas'),800,560,965);p.put(pic('v_gift'),300,210,970);p.put(pic('v_gift'),200,850,978);p.put(pic('v_catknit'),300,1290,978)
def s_dogs(p):p.sun(1250,130,62);p.cloud(480,120,76);p.hill([(0,640),(700,590),(1400,640)]);p.put(pic('u_doghouse'),600,260,800);p.hill([(0,780),(1400,770)],False);p.put(pic('v_dogparty'),430,1180,860);p.put(pic('v_dogscarf'),440,860,860);p.put(pic('v_dogstripe'),440,560,975);p.put(pic('v_dog'),400,1010,980);p.put(pic('u_ball'),150,300,970)
def s_cats(p):p.floor(740);p.put(pic('u_window'),400,1160,450);p.put(pic('u_cattower'),760,260,900);p.put(pic('v_catberry'),430,640,850);p.put(pic('v_catdress'),440,1120,870);p.put(pic('v_catknit'),400,860,975);p.put(pic('v_catwizard'),400,480,980) if 0 else p.put(pic('v_cat'),360,520,980);[p.heart(*q) for q in((560,140,30),(760,220,24),(900,110,28))]
def s_bakery(p):p.floor(740,140);p.put(pic('u_bread'),640,240,870);p.put(pic('u_counter'),500,760,900);p.put(pic('v_bunnyhood'),300,830,585) if 0 else None;p.put(pic('u_menu'),480,1240,930);p.put(pic('v_hamster'),380,480,975);p.put(pic('v_chick'),260,1030,978);[p.ink([(x,0),(x,70)]+[(x+58+58*np.cos(t),70+52*np.sin(t)) for t in np.linspace(np.pi,0,12)]+[(x+116,0)],False,5) for x in range(0,1400,116)]
def s_icecart(p):p.sun(170,140,66);p.cloud(980,120,76);p.hill([(0,650),(500,600),(1400,650)]);p.tree(1290,800,470);p.hill([(0,800),(1400,790)]);p.put(pic('u_icecart'),660,360,930);p.put(somi('summer'),720,890,965);p.put(pic('v_icecream'),330,1240,970);p.put(pic('v_hamster'),240,620,978)
def s_swing(p):p.cloud(170,120,66);p.cloud(1250,130,70);p.hill([(0,700),(700,660),(1400,700)]);p.put(pic('u_arch'),900,700,960);p.put(pic('v_bunnydress'),430,700,940);p.put(pic('u_flowerbed'),300,230,940);p.put(pic('u_flowerbed'),300,1180,940);[p.heart(*q) for q in((420,240,26),(1000,250,26))]
def s_kitchen(p):p.floor(760,140);p.put(pic('u_dishes'),330,330,400);p.put(pic('u_kitchen'),500,480,880);p.put(pic('u_fridge'),640,1190,880);p.put(pic('v_bunnyhood'),430,890,970);p.put(pic('v_cake'),220,200,985);p.put(pic('u_clock'),200,800,290)
def s_stars(p):[p.star(*q) for q in((110,130,34),(300,250,24),(480,90,30),(700,190,26),(880,80,32),(1010,260,24),(90,380,24))];p.put(pic('v_moon'),270,1220,320);p.hill([(0,620),(350,520),(700,620),(1100,530),(1400,600)]);p.hill([(0,790),(1400,780)]);p.put(pic('u_scope'),600,330,940);p.put(pic('v_catwizard'),540,730,960);p.put(pic('v_rabbit'),420,1080,965);p.put(pic('v_cocoa'),170,1300,970)
def s_playground(p):p.sun(1240,140,64);p.cloud(300,130,80);p.cloud(800,110,64);p.hill([(0,640),(700,600),(1400,640)]);p.put(pic('u_jungle'),580,260,830);p.put(pic('u_babyswing'),580,1140,830);p.put(pic('u_sandbox'),330,690,970);p.put(pic('v_dogstripe'),340,690,730);p.put(pic('v_chick'),230,1010,975);p.put(pic('u_bucket'),190,380,970)
def s_bike(p):p.cloud(240,140,78);p.cloud(1000,110,70);p.sun(660,150,58);p.hill([(0,620),(500,560),(1400,620)]);p.tree(170,790,560);p.hill([(0,790),(1400,780)]);p.put(pic('u_street'),760,1290,880);p.put(somi('autumn'),740,980,955);p.put(pic('u_bike'),470,550,965);p.put(pic('u_mailbox'),440,250,900) if 0 else p.put(pic('v_dogscarf'),320,200,975)
def s_idol(p):
    p.put(pic('u_mirrorball'),330,700,330);[p.ink([(700+a,300),(700+b,860),(700+c,860)],True,4) for a,b,c in((-150,-760,-520),(150,520,760))];p.floor(800);[p.put(pic('u_starlight'),620,x,900) for x in(170,1230)];p.put(somi('birthday'),660,700,940);p.put(pic('u_standmic'),560,470,960);p.put(pic('v_lightstick'),260,960,975);[p.star(*q) for q in((380,150,34),(1020,150,34),(330,400,26),(1070,400,26))]
def s_princess(p):p.floor(760);p.put(pic('u_wardrobe'),720,210,880);p.put(pic('u_vanity'),680,1160,900);p.put(pic('d_princess'),640,680,930);p.put(pic('v_catdress'),330,430,980);p.put(pic('v_bow'),190,680,260);[p.heart(*q) for q in((470,150,30),(890,150,30))];p.put(pic('f_glass_full'),130,900,980)
def s_fish(p):p.floor(840);p.put(pic('u_aquarium'),800,560,960);p.put(pic('v_catknit'),460,1190,970);[p.arc(x,y,r,r,fill=True) for x,y,r in((1060,150,34),(1180,260,24),(1290,140,30),(1120,370,20),(1320,330,22))]
def s_butterfly(p):p.sun(700,130,60);p.cloud(1240,120,66);p.hill([(0,760),(700,730),(1400,760)]);p.put(pic('j_fairy'),430,330,520);p.put(pic('j_fairy'),360,1040,620);[(p.arc(x,y,r*.3,r*1.3,fill=True),p.arc(x,y-r*1.6,r*.42,r*.42,fill=True),p.ink([(x-6,y-r*2),(x-r*.7,y-r*2.8)]),p.ink([(x+6,y-r*2),(x+r*.7,y-r*2.8)])) for x,y,r in((330,330,62),(1040,460,52))];[p.flower(*q) for q in((130,700,72,260),(440,740,58,220),(690,640,80,320),(940,790,54,180),(1260,720,74,250))]
def s_balloonride(p):
    [p.cloud(*q) for q in((180,180,84),(1230,260,90),(1150,760,96),(190,760,88))];p.arc(700,1130,1050,560,190,350);x,y,r=700,350,270;p.ink([(x-120,y+225),(x-70,730)]);p.ink([(x+120,y+225),(x+70,730)]);t=np.linspace(-np.pi*1.17,np.pi*.17,50);p.ink([(x+r*np.cos(a),y+r*np.sin(a)) for a in t]+[(x+110,y+240),(x-110,y+240)],True,6,True)
    for k in(.36,.74):p.ink([(x+r*k*np.cos(a),y+r*np.sin(a)) for a in np.linspace(-np.pi/2,np.pi*.31,26)]);p.ink([(x-r*k*np.cos(a),y+r*np.sin(a)) for a in np.linspace(-np.pi/2,np.pi*.31,26)])
    p.heart(x,y-20,74);p.put(pic('v_hamster'),230,628,850);p.put(pic('v_rabbit'),270,772,850);p.ink([(565,760),(835,760),(805,930),(595,930)],True,6,True);p.ink([(550,740),(850,740),(850,778),(550,778)],True,6,True);[p.ink([(x,778),(x+(700-x)*.1,930)],False,4) for x in(632,700,768)];[p.star(*q) for q in((390,420,30),(1010,520,28),(420,90,26),(1000,100,28))]
def s_donut(p):
    p.put(pic('u_donuttube'),760,480,900);p.put(pic('v_macaron'),470,1060,560);p.put(pic('v_donut'),330,1080,940) if 0 else p.put(pic('v_candyfloss'),430,1220,965);p.put(pic('v_hamster'),380,930,970);[p.star(*q) for q in((90,110,34),(870,90,28),(1310,90,32),(80,900,28))];[p.heart(*q) for q in((780,900,30),(100,500,26))]
def s_submarine(p):
    p.hill([(0,860),(350,810),(800,870),(1400,800)]);sw=lambda x,y,n:[p.ink([(x+k*34+16*np.sin(t*5+k),y-t*n*(1-.18*abs(k))) for t in np.linspace(0,1,16)]+[(x+k*34+26+16*np.sin(t*5+k),y-t*n*(1-.18*abs(k))) for t in np.linspace(.94,0,16)],True,4,True) for k in(-1,1,0)]
    sw(80,960,330);sw(1320,950,380)
    # 고래
    t=np.linspace(np.pi,2*np.pi,40);x,y=1010,250;p.ink([(x+230,y-20),(x+290,y-110),(x+240,y-150),(x+305,y-135),(x+372,y-160),(x+330,y-100),(x+262,y+45)],True,5,True);p.ink([(x+250*np.cos(a),y+150*np.sin(a)) for a in t]+[(x+250*np.cos(a),y+110*np.sin(a)) for a in np.linspace(0,np.pi,40)],True,5,True);p.ink([(x-246,y+18),(x-150,y+40),(x-20,y+44),(x+110,y+92)],False,5);[p.ink([(x-190+k*62,y+34+k*2),(x-176+k*62,y+84+k*4)],False,4) for k in range(4)];p.arc(x-150,y-20,10,12,w=12);p.ink([(x+10,y+60),(x+70,y+130),(x+110,y+70)],True,5,True)
    # 잠수함과 선장
    x,y=560,560;p.ink([(x-300,y-60),(x-390,y-130),(x-390,y+130),(x-300,y+60)],True,5,True);p.put(pic('v_dogparty'),330,x-20,y-120);p.ink([(x-130,y-215),(x+90,y-215),(x+120,y-90),(x-160,y-90)],True,6,True);p.arc(x-20,y-155,30,30);p.ink([(x+95,y-150),(x+150,y-150),(x+150,y-290),(x+215,y-290),(x+215,y-250),(x+180,y-250),(x+180,y-110),(x+95,y-110)],True,5,True)
    p.arc(x,y,340,165,fill=True,w=6);p.ink([(x+340*np.cos(a),y+165*np.sin(a)) for a in np.linspace(.38,np.pi-.38,40)],True,5);[(p.arc(x+a,y-25,62,62,fill=True),p.arc(x+a,y-25,42,42)) for a in(-180,0,180)];[p.star(x+a,y+108,24) for a in(-110,0,110)]
    # 문어
    x,y=1110,760;[p.ink([(x+k*34-20,y+20),(x+k*52-28,y+100),(x+k*78-20,y+150),(x+k*80+24,y+150),(x+k*56+26,y+90),(x+k*34+20,y+20)],True,5,True) for k in(-2.4,2.4,-1.2,1.2,0)];p.arc(x,y-60,128,118,fill=True);[p.arc(x+a,y-50,13,16,w=12) for a in(-44,44)];p.arc(x,y-24,22,16,10,170);[p.arc(x+a,y-20,19,12) for a in(-80,80)];p.star(x,y-128,30)
    for x,y,q in((160,200,46),(330,320,34),(720,140,40)):p.ink([(x+q*1.1,y),(x+q*2,y-q*.7),(x+q*2,y+q*.7)],True,4,True);p.arc(x,y,q*1.35,q*.8,fill=True,w=4);p.arc(x-q*.7,y-q*.15,4,5,w=8);p.arc(x+q*.1,y,q*.45,q*.7,-80,80,w=4)
    p.put(pic('u_treasure'),230,330,975);p.star(620,935,46);p.star(820,900,32);[p.arc(x,y,r,r,fill=True,w=4) for x,y,r in((420,90,24),(480,170,15),(900,470,20),(960,520,13),(250,440,16),(1280,440,22),(1330,520,14),(60,360,18))]
# 2026-12-28 도쿄 여행 도안 넷. 건물은 그림 없이 선으로 그림
def box(p,x0,y0,x1,y1,w=5):p.ink([(x0,y0),(x1,y0),(x1,y1),(x0,y1)],True,w,True)
def roof(p,cx,y,a,b,h,n=10,lift=.22,band=16):
    """일본식 기와지붕. 꼭대기 너비 a, 처마 너비 b(모두 반쪽), 높이 h, 기와 줄 n"""
    f=lambda u,v:(cx+u*(a+(b-a)*v**1.7),y+h*v-lift*h*abs(u)**4*v**3);U=np.linspace(-1,1,50);V=np.linspace(0,1,20);e=[f(u,1) for u in U]
    p.ink(e+[(q,r+band) for q,r in e[::-1]],True,5,True);p.ink([f(-1,v) for v in V]+e+[f(1,v) for v in V[::-1]],True,5,True)
    [p.ink([f(-1+2*i/n,v) for v in V],False,4) for i in range(1,n)]
def lantern(p,x,y,r):
    """매달린 종이 등불. y는 위쪽 테"""
    p.ink([(x,y-r*.5),(x,y)],False,4);p.arc(x,y+r*1.25,r,r*1.15,fill=True);[p.arc(x,y+r*1.25,r*k,r*1.15,-90,90,w=4) for k in(-.45,.45)];box(p,x-r*.5,y,x+r*.5,y+r*.3,4);box(p,x-r*.5,y+r*2.2,x+r*.5,y+r*2.5,4)
def smoke(p,x,y,k):t=np.linspace(0,1,30);g=lambda q:x+k*13*np.sin(q*8);p.ink([(g(q)-17*np.sqrt(1-q),y-q*190) for q in t]+[(g(q)+17*np.sqrt(1-q),y-q*190) for q in t[::-1]],True,4,True)
def dango(p,x,y,r,a=0):
    c,s=np.sin(a),np.cos(a);q=lambda d:(x+c*d,y-s*d);w=np.array([s,c])*5;A,B=np.array(q(-r*2.6)),np.array(q(r*5.2));p.ink([A-w,A+w,B+w,B-w],True,4,True);[p.arc(*q(d*r*1.85),r,r,fill=True) for d in(0,1,2)]
def fishcake(p,x,y,r):
    """붕어빵"""
    p.ink([(x+r*.8,y),(x+r*1.6,y-r*.62),(x+r*1.45,y),(x+r*1.6,y+r*.62)],True,5,True);p.arc(x,y,r,r*.62,fill=True);p.arc(x-r*.95,y,r*.55,r*.62,-52,52,w=4);p.arc(x-r*.62,y-r*.14,r*.05,r*.05,w=8);[p.arc(x+r*k,y,r*.2,r*.24,-80,80,w=4) for k in(.0,.32)];p.ink([(x-r*.1,y-r*.61),(x+r*.12,y-r*.9),(x+r*.42,y-r*.57)],False,5)
def s_kaminari(p):
    from PIL import ImageFont,ImageDraw
    p.cloud(110,110,56);p.cloud(1300,130,56);p.hill([(0,700),(1400,700)])
    for x0,x1 in((285,435),(965,1115)):
        box(p,x0,360,x1,850);[p.ink([(x0+(x1-x0)*k/3,360),(x0+(x1-x0)*k/3,640)],False,4) for k in(1,2)];p.ink([(x0,640),(x1,640)]);p.ink([(x0,745),(x1,745)])
    for x in(265,455,945,1135):box(p,x-34,330,x+34,840);box(p,x-46,820,x+46,868)
    box(p,170,300,1230,362);box(p,205,250,1195,300);[box(p,x-22,250,x+22,300,4) for x in range(265,1200,145)];roof(p,700,62,400,610,185,16);box(p,275,36,1125,68)
    p.hill([(0,866),(1400,866)]);[p.ink([(700+(x-700)*.8,866),(700+(x-700)*1.1,H+10)],False,4) for x in(-150,130,420,980,1270,1550)]
    p.ink([(690,362),(690,392)],False,5);p.ink([(710,362),(710,392)],False,5);x,y=700,580;p.arc(x,y,190,186,fill=True,w=6)
    for k in(-120,120):q=190*np.sqrt(1-(k/186)**2);p.ink([(x+q*np.cos(a),y+k+14*np.sin(a)) for a in np.linspace(0,np.pi,30)],False,4)
    box(p,592,388,808,430);box(p,592,732,808,776);[p.heart(700+d,754,13) for d in(-66,0,66)]
    m=Image.new('L',(W,H),0);d=ImageDraw.Draw(m);f=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',108);[d.text((700,q),c,font=f,fill=255,anchor='mm') for c,q in(('雷',535),('門',645))];p.A=np.maximum(p.A,np.array(m)/255.);p.J=[(620,482,780,698)]
    p.put(somi('winter'),580,290,972);p.put(pic('v_dogscarf'),370,1080,975)
def s_sensoji(p):
    p.sun(90,110,50);p.cloud(400,130,74);p.cloud(790,90,54);p.hill([(0,720),(700,690),(1400,720)]);p.tree(1345,810,360)
    x=1100;p.ink([(x-8,175),(x-5,30),(x+5,30),(x+8,175)],True,4,True);[p.arc(x,y,r,9,fill=True,w=4) for y,r in((150,34),(122,29),(94,24),(66,19))];p.arc(x,30,13,13,fill=True,w=4);box(p,x-170,800,x+170,850)
    for i in range(4,-1,-1):
        y=172+i*128;b=138+i*15;c=74+i*9;box(p,x-c,y+66,x+c,y+134);[p.ink([(x+c*k,y+66),(x+c*k,y+134)],False,4) for k in(-.4,.4)]
        roof(p,x,y,c*.62 if i==0 else c*.95,b,62,7,.3,12)
    x=430;box(p,150,560,710,790);[box(p,x+d-21,560,x+d+21,790) for d in(-250,-150,150,250)];box(p,x-128,610,x+128,790);[p.ink([(x+d,610),(x+d,790)],False,4) for d in(-64,0,64)];roof(p,x,300,190,400,240,14);box(p,x-215,276,x+215,308)
    [box(p,x-190-d,790+i*24,x+190+d,814+i*24) for i,d in enumerate((0,26,52))];lantern(p,x,585,50)
    p.hill([(0,858),(1400,858)]);[smoke(p,*q) for q in((750,740,1),(810,725,1),(870,740,1))]
    x=810;[p.ink([(x+k*105,960),(x+k*85,890),(x+k*55,890),(x+k*55,960)],True,5,True) for k in(-1,1)];p.ink([(x-125,740),(x+125,740),(x+105,880),(x+75,905),(x-75,905),(x-105,880)],True,5,True);box(p,x-141,712,x+141,746);p.flower(x,822,40)
    p.put(somi('spring'),620,300,972);p.put(pic('v_catknit'),300,1275,978)
def s_asakusa(p):
    p.cloud(700,250,52);p.hill([(0,640),(1400,640)]);[p.ink([(700+(q-700)*.12,650),(q,H+10)],False,4) for q in(60,1340)]
    for x0,x1,who in((-20,570,'v_hamster'),(830,1420,'v_rabbit')):
        m=(x0+x1)/2;box(p,x0+20,270,x1-20,700);[p.ink([(x0+20,y),(x1-20,y)],False,4) for y in(420,)];[box(p,x0+q,250,x0+q+30,900) for q in(20,540)];p.put(pic(who),340,m,690)
        w=(x1-x0)/6;[p.ink([(x0+i*w,190),(x0+i*w+w,190),(x0+i*w+w,290)]+[(x0+i*w+w/2+w/2*np.cos(t),290+36*np.sin(t)) for t in np.linspace(0,np.pi,14)],True,5,True) for i in range(6)];box(p,x0,150,x1,194)
        box(p,x0,640,x1,676);box(p,x0+16,676,x1-16,900);[p.ink([(x0+16+i*(x1-x0-32)/4,676),(x0+16+i*(x1-x0-32)/4,900)],False,4) for i in(1,2,3)]
    p.hill([(0,888),(1400,888)]);p.ink([(q,34+44*np.sin(q/1400*np.pi)) for q in range(-10,1411,20)],False,5);[lantern(p,q,34+44*np.sin(q/1400*np.pi)+16,36) for q in(90,330,570,830,1070,1310)]
    [dango(p,*q) for q in((62,590,22,-.12),(128,590,22,.12))];fishcake(p,455,606,56)
    p.arc(955,628,62,56,180,360,True);p.ink([(893,628),(1017,628)]);[p.ink([(955+d-26,628),(955+d+22,580)],False,4) for d in(-22,22)];[(p.arc(q,612,30,30,fill=True),p.star(q,612,13)) for q in(1240,1305,1368)]
    p.put(somi('autumn'),640,700,972);p.put(pic('v_dogstripe'),330,1130,975);p.put(pic('v_chick'),230,250,975)
def s_skytree(p):
    p.sun(120,120,56);p.cloud(440,150,80);p.cloud(1210,190,84);p.cloud(690,330,50)
    for x0,y0,x1,n in((-10,560,110,2),(110,500,215,2),(215,600,330,2),(330,530,440,2),(440,620,560,3),(560,560,660,2),(660,630,770,2),(990,610,1090,2),(1090,520,1200,2),(1200,590,1300,2),(1300,540,1410,2)):
        box(p,x0,y0,x1,780);w=(x1-x0)/(n*2+1);[box(p,x0+w*(2*i+1),y,x0+w*(2*i+2),y+30,4) for i in range(n) for y in range(y0+28,730,62)]
    x=880;hw=lambda y:36+(max(y,300)-300)**1.25/470**1.25*54;Y=[300,345,394,448,507,571,640,710,775]
    p.ink([(x-hw(y),y) for y in Y]+[(x+hw(y),y) for y in Y[::-1]],True,6,True)
    for a,b in zip(Y,Y[1:]):p.ink([(x-hw(a),a),(x+hw(a),a)],False,4);p.ink([(x-hw(a),a),(x,b)],False,4);p.ink([(x+hw(a),a),(x,b)],False,4)
    p.ink([(x-26,205),(x-30,250),(x+30,250),(x+26,205)],True,5,True);p.ink([(x-10,150),(x-7,18),(x+7,18),(x+10,150)],True,5,True);[box(p,x-15,y,x+15,y+13,4) for y in(60,100)]
    for y,t,b,h in((148,56,30,56),(246,84,40,66)):p.ink([(x-t,y),(x+t,y),(x+t,y+h*.45),(x+b,y+h),(x-b,y+h),(x-t,y+h*.45)],True,5,True);p.ink([(x-t,y+h*.45),(x+t,y+h*.45)],False,4);[p.ink([(x+t*k,y),(x+t*k,y+h*.45)],False,4) for k in(-.5,0,.5)]
    p.hill([(0,765),(1400,765)]);p.ink([(-10,790),(W+10,790)],False,5);[p.ink([(x+t*60,y+9*np.sin(t*np.pi)) for t in np.linspace(0,2,20)],False,4) for x,y in((560,830),(1240,835),(1190,945),(640,905))]
    x,y=960,890;box(p,x-190,y-110,x+170,y-20);[box(p,x-172+i*68,y-92,x-172+i*68+50,y-42,4) for i in range(5)];p.ink([(x-225,y-110),(x-190,y-142),(x+170,y-142),(x+205,y-110)],True,5,True)
    p.ink([(x-300,y-34),(x-215,y-20),(x+215,y-20),(x+300,y-44),(x+240,y+52),(x-230,y+52)],True,6,True);p.ink([(x-272,y+12),(x+264,y+12)],False,4)
    p.hill([(0,850),(420,862),(600,960),(700,1020),(1400,1030)]);p.put(somi('winter'),640,390,972);p.put(pic('v_catberry'),330,130,975)
# 2026-12-28 도쿄에서 본 간식 도안 셋(사용자 사진을 보고 새로 그림. 가게 이름과 캐릭터는 넣지 않음)
def turn(P,x,y,a=0):c,s=np.cos(a),np.sin(a);P=np.array(P,float);return np.c_[x+P[:,0]*c-P[:,1]*s,y+P[:,0]*s+P[:,1]*c]
def soft(P,n=3):
    """꺾인 점 목록을 둥글게"""
    P=np.array(P,float)
    for _ in range(n):Q=np.roll(P,-1,0);P=np.stack([P*.75+Q*.25,P*.25+Q*.75],1).reshape(-1,2)
    return P
def berry(p,x,y,r,a=0,cut=False,leaf=True):
    """딸기. a=0이면 뾰족한 쪽이 아래. cut은 반으로 자른 것"""
    t=np.linspace(0,2*np.pi,40);f=lambda k:np.c_[r*k*.86*np.sin(t)*(1+.34*np.cos(t)),-r*k*1.06*np.cos(t)];p.ink(turn(f(1),x,y,a),True,5,True)
    if cut:p.ink(turn(f(.62),x,y,a),True,4);p.ink(turn([(0,-r*.32),(0,r*.3)],x,y,a),False,4)
    else:[p.ink(turn([(q*r,w*r),(q*r,w*r+r*.07)],x,y,a),False,6) for q,w in((-.45,-.35),(0,-.3),(.45,-.35),(-.25,.05),(.25,.05),(0,.42))]
    if leaf and not cut:p.ink(turn([(r*q*(.62 if i%2 else .2),-r*(1.02+w)) for i,(q,w) in enumerate(((0,.42),(-.35,.2),(-3.2,.02),(-.6,-.12),(-1.2,-.42),(0,-.12),(1.2,-.42),(.6,-.12),(3.2,.02),(.35,.2)))],x,y,a),True,4,True)
def cream(p,x,y,r):p.arc(x,y,r,r*.46,fill=True);p.arc(x,y-r*.44,r*.72,r*.4,fill=True);p.drop(x,y-r*.86,r*.4)
def cherry(p,x,y,r):p.arc(x,y,r,r,fill=True);p.ink([(x+r*2.1*q*q-r*.1,y-r*.7-r*2.2*q) for q in np.linspace(0,1,14)],False,5);p.arc(x-r*.35,y-r*.3,r*.2,r*.14,180,300,w=4)
def face(p,x,y,r):[(p.arc(x+k*r,y,q*r*.11,q*r*.15,w=max(4,int(r*.07)))) for k in(-.5,.5) for q in(1,.55,.15)];p.arc(x,y+r*.12,r*.2,r*.17,15,165,w=5 if r>80 else 4);[p.arc(x+k*r,y+r*.34,r*.17,r*.11,w=4 if r>80 else 3) for k in(-.85,.85)]
def s_kidslunch(p):
    p.ink([(-10,90),(W+10,90)],False,5);[p.ink([(x,90),(x+45,165),(x+90,90)],True,4,True) for x in range(25,1400,140)];p.put(somi('birthday'),690,215,885);p.put(pic('v_chick'),330,1250,640)
    p.ink([(-10,610),(W+10,610),(W+10,H+10),(-10,H+10)],True,5,True);p.ink([(-10,960),(W+10,960)],False,5)
    # 음식(뒤에서 앞으로)
    p.ink(soft([(560+72*i,(330 if i%2 else 395)) for i in range(6)]+[(960,520),(960,660),(520,660),(510,480)],2),True,5,True);[p.ink([(620+130*i,440),(640+130*i,560)],False,4) for i in range(3)]
    for a,x,y in((-.25,585,470),(.02,668,450)):p.ink(turn(soft([(-34,-120),(34,-120),(34,130),(-34,130)],3),x,y,a),True,5,True);[p.ink(turn([(-16,q),(16,q-14)],x,y,a),False,4) for q in(-70,-30,10)]
    p.ink([(985,520),(985,205)],False,7);p.ink([(985,205),(1130,225),(1130,320),(985,305)],True,5,True);p.heart(1057,262,30)
    # 새우튀김
    x,y,a=815,470,.3;[p.ink(turn([(26*np.sin(q),-60+62*np.cos(q)) for q in np.linspace(0,2*np.pi,30)],*turn([(0,-128)],x,y,a)[0],a+k),True,5,True) for k in(-.5,.5)];t=np.linspace(0,2*np.pi,150);p.ink(turn(np.c_[(50+4*np.sin(19*t))*np.cos(t),(150+5*np.sin(19*t))*np.sin(t)],x,y,a),True,5,True);[p.ink(turn([(q,w),(q+13,w+9)],x,y,a),False,4) for q,w in((-20,-85),(12,-50),(-24,-15),(10,20),(-16,60))]
    # 밥
    p.ink([(890,660),(895,470)]+[(985+90*np.cos(q),470+82*np.sin(q)) for q in np.linspace(np.pi,2*np.pi,24)]+[(1080,660)],True,5,True);[p.ink([(q,w),(q+12,w+e)],False,5) for q,w,e in((915,500,8),(950,540,-8),(1010,510,8),(1045,545,-8),(925,580,-8),(985,590,8),(1045,600,8))];[p.arc(q,w,17,17,fill=True) for q,w in((965,430),(1003,430),(984,460))]
    # 햄버그
    p.arc(690,620,150,112,fill=True);p.ink(soft([(560,575),(600,520),(690,502),(790,522),(822,580),(795,625),(760,592),(730,632),(690,595),(645,630),(605,598)],3),True,5,True)
    # 자동차 도시락
    p.ink(soft([(430,640),(430,850),(1190,850),(1200,730),(1150,690),(1110,640)],2),True,6,True);p.ink([(452,684),(1115,684)],False,5);p.ink([(1098,684),(1098,850)],False,4);p.star(790,765,44);[p.heart(790+d,765,22) for d in(-110,110)]
    p.arc(1150,752,24,28,fill=True);box(p,1130,808,1222,846);box(p,410,808,500,846);[(p.arc(x,860,78,78,fill=True,w=6),p.arc(x,860,40,40),p.arc(x,860,13,13)) for x in(585,1000)]
    # 푸딩과 주스
    p.arc(180,945,165,30,fill=True);p.ink([(85,930),(118,790),(242,790),(275,930)]+[(180+95*np.cos(q),930+18*np.sin(q)) for q in np.linspace(0,np.pi,20)],True,5,True);p.ink([(110,822)]+[(118,790),(242,790),(250,822)]+[(250-140*q,824+20*abs(np.sin(q*3*np.pi))) for q in np.linspace(0,1,40)],True,5,True);p.arc(180,790,62,15,fill=True);cream(p,180,776,38);cherry(p,180,722,18)
    p.arc(1300,850,52,46,-90,90,w=5);p.arc(1300,850,30,25,-90,90,w=5);p.ink([(1215,780),(1230,945)]+[(1265+40*np.cos(q),945+10*np.sin(q)) for q in np.linspace(np.pi,0,14)]+[(1315,780)],True,5,True);p.arc(1265,780,50,16,fill=True);p.flower(1268,872,26)
def crepe(p,x,k):
    """크레이프. k: 0 딸기와 치즈케이크, 1 바나나와 초코, 2 키위와 망고. 뒤 → 과일 → 크림 → 앞 순서"""
    p.ink(soft([(x-195,350),(x-215,235),(x-150,165),(x-60,178),(x,140),(x+70,175),(x+155,160),(x+218,240),(x+195,350),(x,600)],3),True,5,True)
    def banana(a,y,b):t=np.linspace(0,2*np.pi,30);p.ink(turn(np.c_[44*np.cos(t),56*np.sin(t)],x+a,y,b),True,5,True);[p.ink(turn([(0,0),(15*np.cos(q),17*np.sin(q))],x+a,y,b),False,4) for q in(.5,2.6,4.7)]
    def kiwi(a,y):p.arc(x+a,y,54,54,fill=True);p.arc(x+a,y,18,17);[p.ink([(x+a+28*np.cos(q),y+28*np.sin(q)),(x+a+36*np.cos(q),y+36*np.sin(q))],False,5) for q in np.linspace(0,2*np.pi,11)[:-1]]
    def mango(a,y):X=x+a;box(p,X-36,y-20,X+20,y+36);p.ink([(X-36,y-20),(X-16,y-42),(X+40,y-42),(X+20,y-20)],True,5,True);p.ink([(X+40,y-42),(X+40,y+14),(X+20,y+36),(X+20,y-20)],True,5,True)
    if k==0:p.ink([(x+30,150),(x+165,140),(x+185,172),(x+125,360),(x+95,360)],True,5,True);p.ink([(x+30,150),(x+48,182),(x+185,172)],False,5);p.ink([(x+48,182),(x+108,360)],False,5);berry(p,x-60,190,56,2.95,True);berry(p,x-140,250,54,2.7,True)
    if k==1:banana(-60,185,-.15);banana(70,185,.2);banana(-142,250,-.35);banana(148,250,.35)
    if k==2:kiwi(-125,235);kiwi(125,235);berry(p,x-40,180,52,3.0,True);mango(50,180)
    p.arc(x,275,82,80,fill=True);p.ink([(x-81*np.cos(t),272-78*np.sin(t)) for t in np.linspace(0,np.pi,30)]+[(x+81-162*u,272+26*abs(np.sin(u*np.pi*3))) for u in np.linspace(0,1,50)],True,5,True);p.heart(x,242,18)
    [p.arc(x+a,352+18*(1-abs(a)/170),35,33,fill=True) for a in(-165,165,-112,112,-58,58,0)]
    if k==0:berry(p,x-95,345,42,.2);berry(p,x+95,345,42,-.2)
    if k==1:banana(-90,350,1.2);banana(90,350,-1.2)
    if k==2:berry(p,x-95,345,42,.2);mango(92,350)
    f=lambda y:204-(y-360)*.36;C=[(x-204+408*q,360+52*np.sin(q*np.pi)) for q in np.linspace(0,1,30)];p.ink(C+[(x+f(840),840),(x-f(840),840)],True,5,True);p.ink([(x-f(385)+(f(385)+f(610)*.86)*q,376+234*q**1.35) for q in np.linspace(0,1,20)],False,5)
    y=610;Z=[(x-f(y)-8+(2*f(y)+16)*i/10,y+(0 if i%2 else 24)) for i in range(11)];p.ink(Z+[(x+f(850)+6,850),(x-f(850)-6,850)],True,5,True);[p.heart(x+a,b,17) for a,b in((-42,680),(42,680),(0,735))]
def s_crepe(p):
    box(p,-10,0,W+10,70);[p.ink([(i*140,70)]+[(i*140+70-70*np.cos(t),70+44*np.sin(t)) for t in np.linspace(0,np.pi,14)]+[(i*140+140,70)],True,5,True) for i in range(10)]
    box(p,-10,560,W+10,600);[crepe(p,x,k) for k,x in enumerate((230,700,1170))]
    p.ink([(-10,770),(W+10,770),(W+10,H+10),(-10,H+10)],True,5,True);p.ink([(-10,800),(W+10,800)],False,5)
    for k,x in enumerate((230,700,1170)):
        box(p,x-105,820,x+105,960);
        if k==0:berry(p,x,897,42)
        if k==1:p.ink(soft([(x-72,858),(x-50,905),(x,925),(x+50,905),(x+72,858),(x+82,868),(x+62,925),(x,953),(x-62,925),(x-82,868)],2),True,5,True)
        if k==2:p.arc(x,890,54,50,fill=True);p.arc(x,890,19,17);[p.ink([(x+30*np.cos(q),890+28*np.sin(q)),(x+37*np.cos(q),890+34*np.sin(q))],False,5) for q in np.linspace(0,2*np.pi,11)[:-1]]
    p.put(pic('v_hamster'),270,465,980);p.put(pic('v_rabbit'),290,935,980)
def mochi(p,x,y,r):
    """딸기가 올라간 크림 모찌. y는 바닥. 벌어진 위쪽에 크림, 그 위에 딸기"""
    p.ink(soft([(x-r*.7,y),(x-r*1.12,y-r*.35),(x-r*1.02,y-r*.95),(x-r*.5,y-r*1.3),(x+r*.5,y-r*1.3),(x+r*1.02,y-r*.95),(x+r*1.12,y-r*.35),(x+r*.7,y)],3),True,6,True)
    berry(p,x,y-r*1.72,r*.62,np.pi,leaf=False)
    [p.arc(x+r*k,y-r*(1.2-.1*abs(k)),r*.2,r*.19,fill=True) for k in(-.6,.6,-.36,.36,-.12,.12)]
    face(p,x,y-r*.62,r*.62)
def s_mochi(p):
    p.ink([(-10,34),(W+10,34)],False,9);[(p.ink([(i*200+4,40),(i*200+196,40),(i*200+192,210),(i*200+8,210)],True,5,True),berry(p,i*200+100,128,38) if i%2 else p.flower(i*200+100,125,40)) for i in range(7)]
    p.put(somi('spring'),720,215,1010);p.put(pic('v_catberry'),520,1190,800)
    p.ink([(-10,730),(W+10,730),(W+10,H+10),(-10,H+10)],True,5,True);p.ink([(-10,975),(W+10,975)],False,5)
    # 가운데 큰 모찌와 받침
    box(p,560,730,850,785);p.ink([(440,672),(970,672),(940,735),(470,735)],True,5,True);mochi(p,705,676,205)
    p.arc(330,935,170,32,fill=True);mochi(p,330,930,92);p.arc(1080,935,170,32,fill=True);mochi(p,1080,930,92)
    # 찻잔과 딸기
    p.ink([(630,855),(648,950)]+[(705+57*np.cos(q),950+12*np.sin(q)) for q in np.linspace(np.pi,0,16)]+[(780,855)],True,5,True);p.arc(705,855,75,19,fill=True);p.arc(705,857,58,11);p.heart(705,912,18)
    berry(p,85,890,50,.3);berry(p,1325,890,50,-.3)
SCENES=dict(kidslunch=('꼬마 자동차 런치',s_kidslunch),crepe=('알록달록 크레이프 가게',s_crepe),mochi=('딸기 크림 모찌',s_mochi),kaminari=('아사쿠사 커다란 등불 문',s_kaminari),sensoji=('센소지 절과 오층탑',s_sensoji),asakusa=('아사쿠사 간식 거리',s_asakusa),skytree=('도쿄 스카이트리와 유람선',s_skytree),bunny=('토끼 소풍',s_bunny),party=('생일 파티',s_party),wizard=('마법사 고양이',s_wizard),xmas=('크리스마스',s_xmas),sweets=('달콤한 디저트',s_sweets),somi=('소미 인형의 밤',s_somi),rain=('비 오는 날',s_rain),teddy=('곰 인형의 방',s_teddy),rainbow=('무지개 언덕',s_rainbow),house=('예쁜 집',s_house),bee=('꿀벌 햄스터',s_bee),beach=('바닷가',s_beach),igloo=('눈 나라 이글루',s_igloo),horse=('놀이터 말',s_horse),garden=('꽃 정원',s_garden),camp=('별밤 캠핑',s_camp),hanbok=('설날 한복 소미',s_hanbok),birthday=('소미의 생일',s_birthday),spring=('봄 소풍 소미',s_spring),summer=('바닷가 소미',s_summer),autumn=('가을 소미',s_autumn),winter=('눈사람과 소미',s_winter),night=('잘 자요, 소미',s_night),music=('동물 음악회',s_music),cafe=('고양이 카페',s_cafe),dress=('드레스 가게',s_dress),school=('강아지의 교실',s_school),bath=('보글보글 목욕',s_bath),tokyo=('도쿄 여행 소미',s_tokyo),name=('소미 이름 꾸미기',s_name),idol=('무대 위의 소미',s_idol),mandala=('꽃 만다라',s_mandala),butterfly=('나비와 꽃밭',s_butterfly),princess=('공주님 방',s_princess),cats=('고양이 다섯 마리',s_cats),dogs=('강아지 친구들',s_dogs),icecart=('아이스크림 수레와 소미',s_icecart),balloonride=('열기구 여행',s_balloonride),santa=('산타 소미',s_santa),snowman=('눈꽃 만다라',s_snowman),bike=('자전거와 소미',s_bike),stars=('별 보는 밤',s_stars),swing=('장미 문과 토끼',s_swing),donut=('커다란 도넛',s_donut),bakery=('햄스터 빵집',s_bakery),kitchen=('토끼네 주방',s_kitchen),playground=('신나는 놀이터',s_playground),fish=('어항 속 물고기',s_fish),submarine=('강아지 선장의 바다 모험',s_submarine))
def save(n,A,O=None,C=None,J=()):
    z=seg(A,O,C)
    for x0,y0,x1,y1 in J:z[y0:y1,x0:x1]=z[y0,x0]  # 글자 속 빈틈을 바탕과 한 칸으로
    os.makedirs('paint/img',exist_ok=True);o=np.dstack([np.full((H,W,3),INK),A*255]).astype(np.uint8);Image.fromarray(o).save(f'paint/img/{n}.webp',quality=80,method=6,alpha_quality=80);Image.fromarray(np.dstack([z%256,z//256,z*0]).astype(np.uint8)).save(f'paint/img/{n}_z.webp',lossless=True,method=6);return z
def listing(add=None):
    p='paint/pages.js';old=dict(re.findall(r"^\['(\w+)','([^']*)'\]",open(p).read(),re.M)) if os.path.exists(p) else {}
    for k,(t,_) in SCENES.items():old[k]=t
    if add:old={add[0]:add[1],**old}
    open(p,'w').write('// 색칠 도안 목록 [이름, 제목]. tools/paint_pages.py가 적음\nconst PAGES=[\n'+''.join("['%s','%s'],\n"%(k,t.replace("'",'')) for k,t in old.items() if os.path.exists(f'paint/img/{k}.webp'))+'];\n')
if __name__=='__main__':
    a=sys.argv[1:];T=[]
    if a and a[0]=='kinds':
        P=re.findall(r"^\['(\w+)'",open('paint/pages.js').read(),re.M);K=re.findall(r"^\['\w+','[^']*','([^']*)'\]",open('paint/kinds.js').read(),re.M);S=set(' '.join(K).split());print('종류 없는 도안',[p for p in P if p not in S],'없는 도안',[s for s in S if s not in P]);sys.exit()
    if a and a[0]=='again':
        for n in a[1:]:A=np.array(Image.open(f'paint/img/{n}.webp').convert('RGBA'))[...,3]/255.;z=seg(A);Image.fromarray(np.dstack([z%256,z//256,z*0]).astype(np.uint8)).save(f'paint/img/{n}_z.webp',lossless=True,method=6);print(n,z.max())
        sys.exit()
    if a and a[0]=='check':
        for n in a[1:] or SCENES:
            p=Page();SCENES[n][1](p);z=np.array(Image.open(f'paint/img/{n}_z.webp').convert('RGB')).astype(int);z=z[...,0]+256*z[...,1];v=p.A<.1;bad=[]
            for k in np.unique(z):
                c=np.sort(np.unique(p.O[(z==k)&v],return_counts=True)[1])[::-1]
                if len(c)>1 and c[1]>150:bad.append((int(k),c[:3].tolist()))
            print(n,'붙은 칸',bad or '없음')
        sys.exit()
    if a and a[0]=='add':
        im=Image.open(a[3]).convert('L');w=W+36;h=round(im.height*w/im.width);full=h>=H*.94;w,h=(w,H) if full else (round(im.width*min(W/im.width,H/im.height)),round(im.height*min(W/im.width,H/im.height)));im=im.resize((w,h),Image.LANCZOS)  # 가로 3:2 그림은 양옆을 18씩 자르고 위아래로 5%까지 늘려 꽉 채움(여백에서 선이 꺾이지 않게)
        if full:im=im.crop((18,0,18+W,H))
        y0,x0=(H-im.height)//2,(W-im.width)//2;c=cv2.copyMakeBorder(np.array(im),y0,H-im.height-y0,x0,W-im.width-x0,cv2.BORDER_REPLICATE);L=cv2.GaussianBlur(np.array(c).astype(np.float32),(0,0),.8);todo={a[1]:(np.clip((225-L)/120,0,1),)};add=(a[1],a[2])
    else:
        N=a or list(SCENES);add=None
        todo={}
        for n in N:p=Page();SCENES[n][1](p);todo[n]=(p.A,p.O,p.C,p.J)
    for n,q in todo.items():
        A=q[0];z=save(n,*q);C=np.random.RandomState(3).randint(150,255,(z.max()+1,3));T.append(cv2.resize((C[z]*(1-A[...,None])+INK*A[...,None]).astype(np.uint8),(620,443),interpolation=cv2.INTER_AREA));print(n,z.max(),end=' ')
    while len(T)%4:T.append(np.full((443,620,3),255,np.uint8))
    Image.fromarray(np.vstack([np.hstack(T[i:i+4]) for i in range(0,len(T),4)])).save('/tmp/pages.jpg',quality=85);listing(add);print()
