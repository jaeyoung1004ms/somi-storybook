#!/usr/bin/env python3
"""긴소매 한 벌·바지 한 벌 맞춤(2026-12-26, idol04·05, wear24~26). closet_auto.py가 허리를 잘못 짚는 옷에 씀.
줄마다 그림의 몸통·소매·다리 폭을 저절로 재서 인형의 팔다리 폭에 맞춤. 눈금 그림에서 y만 읽어 적으면 됨.
표: 이름, 한글, 파일, 칸(1~4), 줄[(그림 y, 인형 y, 종류)], 치마 배율, 뒤로 보낼 곳, 그 밖의 선택
 종류 u 어깨처럼 소매가 붙은 줄 / s 소매와 몸통이 떨어진 줄 / k 몸통이나 치마만 / l 두 다리 / e 후드 귀(1.3배)
 긴소매 끝은 인형 y 802, 가랑이는 850, 긴바지 끝은 1345. 실행: python3 tools/closet_warp8.py [이름 ...]"""
import sys,json;sys.path.insert(0,'tools')
src=open('tools/closet_warp5.py').read();exec(src[:src.index("I1='/tmp/up/idol01.png'")].replace('os.path.abspath(__file__)','os.path.abspath("tools/x")'))
src=open('tools/closet_auto.py').read();ONLY=sys.argv[1:];sys.argv=sys.argv[:1];exec(src[src.index('def mask('):src.index('def torso(')])
from PIL import Image
_s=open('closet/index.html').read();_a=_s.index('const META=')+11;_P=json.loads(_s[_a:_s.index(';\n',_a)])['pos']
_c=Image.new('RGBA',(1024,1536));_c.paste(Image.open('closet/img/body.webp').convert('RGBA'),tuple(_P['body']));DOLL=np.array(_c)[...,3]>120
def half(m,y,mid):   # [다리 사이, 몸통, 소매 안쪽, 바깥]
    r=runs(m[y].astype(np.uint8))
    if not r:return None
    out=(r[-1][1]-r[0][0])/2;c=[q for q in r if q[0]-2<=mid<=q[1]+2]
    if c and len(r)>=3:return 0,(c[0][1]-c[0][0])/2,(r[-1][0]-r[0][1])/2,out
    if not c and len(r)>=2:
        R=[q for q in r if q[0]>mid];L=[q for q in r if q[1]<mid];return (R[0][0]-L[-1][1])/2,(R[0][1]-L[-1][0])/2,out if len(r)<4 else (R[-1][0]-L[0][1])/2,out
    return 0,None,None,out
def fit(nm,lb,f,cell,rows,sx=1.1,behind=(),x=''):
    if ONLY and nm not in ONLY:return
    a=cv2.imread(f)
    if nm in HOLE:P=HOLE[nm];cv2.fillPoly(a,[np.array(C(cell,q),np.int32) for q in (P if isinstance(P[0],list) else [P])],(255,255,255))
    B=split(mask(a,(0,0,1024,1536)))[cell-1];x0,y0,x1,y1=B;b=(max(0,x0-3),max(0,y0-3),min(1024,x1+3),min(1536,y1+3));w=np.full_like(a,255);w[b[1]:b[3],b[0]:b[2]]=a[b[1]:b[3],b[0]:b[2]];m=mask(w,b);mid=(x0+x1)/2
    rows=list(rows);CL=[]
    for i in range(len(rows)-1):   # 소매 끝이 다 끝난 다음 줄부터 치마로
        if rows[i][2]=='s' and rows[i+1][2]=='k':
            e=rows[i][0]
            while (half(m,e+1,mid) or [0,None])[1] and e<rows[i][0]+60:e+=1
            dy=rows[i][1];rows[i]=(e,dy,'s');rows[i+1]=(e+2,dy+3,'c');bb=half(m,e,mid)[1];CL.append((dy+2,min(bb*sx,1e3)));w[e+1:e+60][np.abs(np.arange(1024)-mid)[None].repeat(59,0)>bb+9+np.arange(59)[:,None]*.9]=255;m=mask(w,b)
    S=[];D=[];u=max([r for r in rows if r[2]=='u'],key=lambda r:(half(m,r[0],mid) or [0]*4)[3]);us=(half(DOLL,max(u[1],440),512)[3]+14)/half(m,u[0],mid)[3]   # 어깨 줄은 한 배율로
    for sy,dy,t in rows:
        q=half(m,sy,mid) or half(m,sy+4,mid);d=half(DOLL,int(min(max(dy,440),1440)),512);gi,bh,si,so=q
        if t=='u':s_=[1,so*.55,so*.68,so];o=so*us;d_=[1,o*.55,o*.68,o]
        elif t=='s':
            if bh is None:bh,si=so*.55,so*.62
            ai=d[2] if d[2] else d[3]*.68;ao=d[3]+13;s_=[1,bh,max(si,bh+3),so];bd=min(bh*sx,ai-9) if dy>=800 else min((d[1] or 112)+9,ai-9);cs=bd/bh;d_=[1,bd,ai-5,ao]
        elif t in'kce':o=so*dict(k=sx,c=locals().get('cs',sx),e=1.3)[t];s_=[1,so*.5,so*.75,so];d_=[1,o*.5,o*.75,o]
        else:
            o=(d[1] or 112)+13;g=max(3,min(d[0]-5,16));s_=[max(gi,1),max(gi,1)+(so-gi)*.4,max(gi,1)+(so-gi)*.7,so];d_=[g,g+(o-g)*.4,g+(o-g)*.7,o]
        S.append([0]+s_+[so+40]);D.append([0]+d_+[d_[-1]+40])
    S=np.array(S,float);D=np.array(D,float);ys=[r[0] for r in rows];yd=[r[1] for r in rows];X=np.arange(1024)-512.;mx=np.zeros((1536,1024),np.float32);my=np.zeros_like(mx);J=range(S.shape[1])
    at=lambda M,sy:[np.interp(sy,ys,M[:,j]) for j in J]
    for y in range(1536):sy=float(ip(y,yd,ys));my[y]=sy;mx[y]=mid+np.sign(X)*ip(abs(X),at(D,sy),at(S,sy))
    p='/tmp/g_%s.png'%nm;o=cv2.remap(w,mx,my,cv2.INTER_CUBIC,borderMode=cv2.BORDER_CONSTANT,borderValue=(255,255,255))
    for y,v in CL:   # 소매 끝 옆에 남는 가는 가로줄을 지움
        o[y:y+7][:,np.abs(X)>v+12]=255
        for c in np.flatnonzero(np.abs(X)>v+1):
            for p0,p1 in [(q0,q1) for q0,q1 in zip(*(lambda d:(d[::2],d[1::2]))(np.flatnonzero(np.diff(np.r_[0,(o[y-20:y+20,c].min(-1)<250).astype(int),0]))))]:
                if p1-p0<8:o[y-20+p0:y-20+p1,c]=255
    if nm in WIDEN:   # 소매 밑 몸통이 좁아 옆구리가 비는 옷: 가운데 몸통만 옆으로 늘림(소매와 리본은 그대로)
        ys_,ts=zip(*WIDEN[nm]);mm=mask(o,(0,0,1024,1536))>0;src=o.copy()
        for y in range(ys_[0],ys_[-1]):
            q=runs(mm[y].astype(np.uint8));c=[r for r in q if r[0]<=512<=r[1]]
            if not c:continue
            bh=min(512-c[0][0],c[0][1]-512);T=np.interp(y,ys_,ts)
            if bh<30 or bh>=T:continue
            X_=np.arange(1024)-512;i=np.flatnonzero(np.abs(X_)<=T);v=src[y,(512+np.round(X_[i]*(bh+1)/T)).astype(int)]
            put=(np.abs(X_[i])<=bh)|(~mm[y,i]);o[y,i[put]]=v[put]
    cv2.imwrite(p,o)
    tr=lambda q:(512+np.sign(q[0]-mid)*float(ip(abs(q[0]-mid),at(S,q[1]),at(D,q[1]))),float(ip(q[1],ys,yd)))
    add(nm,lb,p,'--anchor 512,600 --at 512,600 --scale 1 '+x,[[tr(q) for q in z] for z in behind]);print(nm,[tuple(int(v) for v in r[1:5]) for r in D])
U='/tmp/up/%s.png'
def C(c,P):ox,oy=(c-1)%2*512,(c-1)//2*768;return [(x+ox,y+oy) for x,y in P]
WIDEN=dict(d_roseribbon=[(524,76),(545,90),(575,97),(605,104),(640,108)])   # (인형 y, 몸통 반폭)
HOLE=dict(   # 하얗게 칠해진 목 구멍(칸 안 좌표)을 지움. 소매와 몸통 사이에 갇힌 흰 틈은 소매 끝에서 틈을 내 줌(여러 조각)
d_whiteruffle=[[(88,512),(93,512),(84,552),(78,552)],[(424,512),(429,512),(439,552),(433,552)]],
d_crew=[(246,136),(250,147),(263,157),(285,166),(297,167),(305,161),(314,150),(316,136),(318,124),(244,124)],
d_police=[(197,137),(200,147),(212,162),(228,176),(233,178),(240,176),(256,163),(268,150),(270,137),(272,126),(196,126)],
d_vet=[(247,67),(245,80),(239,88),(262,127),(281,148),(300,128),(321,88),(315,78),(314,64),(324,48),(236,48)],
d_painter=[(193,71),(194,84),(203,100),(222,111),(233,113),(245,111),(262,100),(272,84),(273,70),(276,57),(190,57)])
R=lambda *z:[(int(a),int(b),t) for a,b,t in z]
T=[
('d_swan','하얀 백조 공주 드레스','gown05',1,R((128,388,'u'),(190,470,'u'),(244,555,'u'),(258,580,'k'),(296,650,'k'),(678,1160,'k')),1.2,[]),
('d_roseribbon','분홍 장미 리본 공주 드레스','gown05',2,R((150,408,'u'),(240,520,'u'),(282,580,'u'),(300,604,'k'),(330,650,'k'),(676,1130,'k')),1.18,[E(203+512,309+512,140,187,2.2)]),
('d_auroranight','밤하늘 오로라 공주 드레스','gown04',4,R((831,403,'u'),(880,470,'u'),(960,590,'s'),(1005,650,'s'),(1076,802,'s'),(1092,826,'k'),(1402,1200,'k')),1.08,[E(190+512,322+512,826,866)]),
('d_neonpink','네온 분홍 무대 재킷 원피스','idol04',1,R((186,396,'u'),(240,460,'u'),(330,560,'s'),(440,668,'s'),(530,802,'s'),(540,814,'k'),(694,975,'k')),1.08,[]),
('d_greencheck','초록 체크 재킷 무대 옷','idol05',1,R((132,400,'u'),(200,470,'u'),(300,575,'s'),(494,802,'s'),(506,814,'k'),(694,990,'k')),1.08,[E(205,330,128,166)]),
('d_crew','비행기 승무원 옷','wear24',1,R((131,396,'u'),(200,466,'u'),(300,580,'s'),(448,802,'s'),(462,816,'k'),(676,1010,'k')),1.08,[]),
('d_vet','수의사 옷','wear24',3,R((826,396,'u'),(900,470,'u'),(990,575,'s'),(1125,802,'s'),(1140,818,'k'),(1246,985,'k'),(1262,1000,'l'),(1406,1300,'l')),1.05,[]),
('d_painter','화가 옷','wear24',4,R((832,398,'u'),(900,470,'u'),(990,560,'s'),(1062,660,'s'),(1128,802,'s'),(1142,816,'k'),(1352,1010,'k')),1.1,[]),
('d_catsuit','고양이 옷','wear25',1,R((124,403,'u'),(200,478,'u'),(300,590,'s'),(430,802,'s'),(446,820,'k'),(526,868,'k'),(560,900,'l'),(725,1345,'l')),.98,[E(200,345,120,160)]),
('d_panda','판다 옷','wear25',2,R((124,403,'u'),(200,478,'u'),(300,590,'s'),(430,802,'s'),(446,820,'k'),(522,868,'k'),(556,900,'l'),(725,1345,'l')),.98,[E(165+512,310+512,120,166)]),
('d_penguin','펭귄 옷','wear25',3,R((816,403,'u'),(890,478,'u'),(990,590,'s'),(1118,802,'s'),(1134,820,'k'),(1216,868,'k'),(1250,900,'l'),(1412,1345,'l')),.98,[E(195,340,812,852)]),
('d_chicksuit','병아리 옷','wear25',4,R((816,403,'u'),(890,478,'u'),(990,590,'s'),(1098,802,'s'),(1116,820,'k'),(1212,868,'k'),(1246,900,'l'),(1412,1345,'l')),.98,[E(153+512,300+512,812,850)]),
('d_cherrycardi','벚꽃 카디건 원피스','wear26',1,R((176,403,'u'),(240,470,'u'),(330,570,'s'),(518,802,'s'),(530,814,'k'),(714,1000,'k')),1.08,[]),
('d_police','경찰관 옷','wear24',2,R((133,398,'u'),(200,462,'u'),(308,573,'u'),(322,590,'k'),(398,655,'k'),(500,836,'k'),(530,866,'l'),(740,1345,'l')),1.09,[]),
('d_skysailor','하늘색 세일러 무대 옷','idol04',2,R((191,398,'u'),(270,470,'u'),(372,575,'u'),(386,592,'k'),(490,730,'k'),(620,868,'k'),(640,884,'l'),(680,925,'l')),1.02,[]),
('d_bunnyhood','분홍 토끼 후드 무대 옷','idol05',4,R((768,28,'e'),(885,190,'e'),(985,403,'u'),(1040,470,'u'),(1104,560,'u'),(1120,580,'k'),(1225,700,'k'),(1424,960,'k')),1.05,[C(4,[(100,0),(415,0),(415,205),(345,217),(310,235),(250,256),(190,235),(150,217),(90,205)])]),
# idol06·07 (2027-01-01)
('d_skyuniform','하늘색 제복 무대 옷','idol06',2,R((110,396,'u'),(200,470,'u'),(300,560,'s'),(405,650,'s'),(542,802,'s'),(552,814,'k'),(676,955,'k')),1.08,[E(724,810,88,132)]),
('d_goldbolero','금술 견장 스팽글 무대 옷','idol06',3,R((868,396,'u'),(930,455,'u'),(1040,556,'s'),(1145,650,'s'),(1295,802,'s'),(1308,814,'k'),(1420,935,'k'),(1462,975,'k')),1.08,[]),
('d_blackcrop','검정 스팽글 크롭 무대 옷','idol06',4,R((872,396,'u'),(935,458,'u'),(1040,555,'s'),(1180,676,'s'),(1295,802,'s'),(1308,814,'k'),(1420,945,'k')),1.08,[E(728,808,866,908)]),
('d_wingbolero','날개 견장 스팽글 무대 옷','idol07',1,R((100,396,'u'),(180,462,'u'),(320,580,'s'),(405,650,'s'),(545,802,'s'),(556,814,'k'),(590,868,'k'),(610,884,'l'),(648,925,'l')),1.08,[E(212,300,94,118)]),
('d_whiteruffle','하얀 금술 프릴 무대 옷','idol07',2,R((95,396,'u'),(190,470,'u'),(300,570,'s'),(400,650,'s'),(538,802,'s'),(550,814,'k'),(668,965,'k')),1.08,[E(724,800,88,126)]),
('d_redtassel','빨간 술 하얀 제복 무대 옷','idol07',4,R((862,396,'u'),(940,465,'u'),(1050,560,'s'),(1160,650,'s'),(1305,802,'s'),(1317,814,'k'),(1425,965,'k')),1.08,[E(724,812,855,892)]),
]
if __name__=='__main__':
    for n,l,f,c,r,s,b in T:fit(n,l,U%f,c,r,s,b,'--season winter' if n in('d_greencheck','d_panda','d_penguin','d_catsuit') else '')
