"""네일 가게의 어린이 손(왼손)을 도형으로 그림: python3 tools/nail_hand.py → nail/img/hand.webp (1024x1320)
손가락은 짧고 통통하게, 주름 없이 보조개만. 모양을 바꾸면 끝에 찍히는 NA·RI를 nail/nail.js에 옮길 것"""
import os,math,numpy as np,cv2
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
W,H,S=1024,1320,2
Y,X=np.mgrid[0:H*S,0:W*S].astype(np.float32)/S
def cone(a,b,ra,rb): # 굵기가 바뀌는 둥근 막대까지의 거리
    ax,ay=a;bx,by=b;dx,dy=bx-ax,by-ay;t=np.clip(((X-ax)*dx+(Y-ay)*dy)/max(dx*dx+dy*dy,1e-6),0,1)
    return np.hypot(X-ax-t*dx,Y-ay-t*dy)-(ra+(rb-ra)*t)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
# 새끼 → 검지: (뿌리, 끝, 뿌리 굵기, 끝 굵기)
F=[((345,815),(196,590),62,47),((418,745),(350,438),67,53),((515,725),(510,372),69,55),((610,745),(676,432),69,54)]
TH=[((625,985),(752,850),108,76),((752,850),(836,728),76,62)]
palm=smin(cone((405,830),(605,830),122,118),cone((462,945),(545,950),168,168),60)
palm=smin(palm,cone((500,990),(502,1420),158,142),70)
fd=[cone(*f) for f in F];th=smin(cone(*TH[0]),cone(*TH[1]),14)
d=palm
for f in fd: d=smin(d,f,22)
d=smin(d,th,40)
def blur(m,s): return cv2.GaussianBlur(m,(0,0),s*S)
d=blur(d.astype(np.float32),7) # 윤곽의 울퉁불퉁한 곳을 둥글게
a=np.clip(.5-d*S,0,1)
col=lambda c:np.array(c,np.float32)
img=np.zeros((H*S,W*S,3),np.float32)+col((253,226,206))
def paint(m,c): 
    global img;m=np.clip(m,0,1)[...,None];img=img*(1-m)+col(c)*m
# 가장자리로 갈수록 살짝 복숭아빛
depth=blur(np.clip(-d/52,0,1).astype(np.float32),9)
paint((1-depth)*.85,(244,188,164))
# 손가락마다 가운데 밝은 빛과 옆 그늘(손가락끼리 구분)
for i,(p,q,ra,rb) in enumerate(F):
    o=fd[i];tip=(q[0],q[1]);mid=((p[0]+q[0])/2,(p[1]+q[1])/2)
    paint(blur(np.clip(-cone(mid,((mid[0]+q[0])/2,(mid[1]+q[1])/2),rb*.30,rb*.22)/6,0,1).astype(np.float32),15)*.75,(255,242,228))
    others=np.minimum.reduce([fd[j] for j in range(4) if j!=i])
    paint(blur(((np.abs(o)<9)&(others<22)&(Y<p[1]-55)).astype(np.float32),5)*.8,(232,160,136))
    paint(blur(np.clip(-cone(tip,tip,rb*.55,rb*.55)/10,0,1).astype(np.float32),12)*.35,(250,168,154))  # 발그레한 손끝
paint(blur(np.clip(-cone((440,900),(540,1010),70,60)/30,0,1).astype(np.float32),45)*.7,(255,240,224))
paint(blur(((np.abs(th)<12)&(palm<10)&(Y<900)&(X>640)).astype(np.float32),10)*.55,(236,168,142))
# 손가락 뿌리의 보조개, 마디의 옅은 선
def arc(c,rx,ry,a0,a1,ang,w,colr,al):
    m=np.zeros((H*S,W*S),np.uint8);cv2.ellipse(m,(int(c[0]*S),int(c[1]*S)),(int(rx*S),int(ry*S)),ang,a0,a1,255,int(w*S),cv2.LINE_AA)
    paint(blur(m.astype(np.float32)/255,1.6)*al,colr)
for x,y in [(382,848),(462,818),(548,812),(630,832)]:
    paint(blur(np.clip(-cone((x-3,y),(x+3,y),13,13)/8,0,1).astype(np.float32),8)*.6,(240,170,146))
    arc((x,y-3),13,9,35,145,0,4,(214,138,118),.55)
for (p,q,ra,rb) in F:
    t=.56;x,y=p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t;an=math.degrees(math.atan2(q[0]-p[0],p[1]-q[1]))
    arc((x,y),22,8,45,135,an,3.2,(220,146,124),.45)
# 수채화 결
r=np.random.default_rng(7)
for s,k in ((22,7),(6,4),(1.2,3)):
    n=blur(r.standard_normal((H*S,W*S)).astype(np.float32),s);img+=(n/n.std()*k*.5)[...,None]*col((.6,1,1))
# 윤곽선
paint(np.clip(1-np.abs(d+2.0)/2.4,0,1)*.9,(186,114,88))
paint(blur(np.clip(1-np.abs(d+5)/6,0,1).astype(np.float32),3)*.3,(214,140,112))
a=a*np.clip((1310-Y)/110,0,1)
out=np.dstack([np.clip(img,0,255),a*255]).astype(np.uint8)
Image.fromarray(out,'RGBA').resize((W,H),Image.LANCZOS).save('nail/img/hand.webp',quality=92,method=6)
# 손톱과 반지 자리
NA=[];RI=[]
for p,q,ra,rb in F+[TH[1]]:
    L=math.hypot(q[0]-p[0],q[1]-p[1]);u=((q[0]-p[0])/L,(q[1]-p[1])/L);an=round(math.degrees(math.atan2(u[0],-u[1])))
    w=round(rb*1.30);l=round(w*1.20);o=rb-7-l/2
    NA.append([round(q[0]+u[0]*o),round(q[1]+u[1]*o),w,l,an])
for (p,q,ra,rb),t in zip(F,(.55,.57,.57,.57)):
    an=round(math.degrees(math.atan2(q[0]-p[0],p[1]-q[1])))
    RI.append([round(p[0]+(q[0]-p[0])*t),round(p[1]+(q[1]-p[1])*t),round(2*(ra+(rb-ra)*t))-2,an])
(p,q,ra,rb),t=TH[1],.32
RI.append([round(p[0]+(q[0]-p[0])*t),round(p[1]+(q[1]-p[1])*t),round(2*(ra+(rb-ra)*t))-2,round(math.degrees(math.atan2(q[0]-p[0],p[1]-q[1])))])
print('NA=',NA,'\nRI=',RI)
