"""아이돌 머리 4가지(hair04, 2026-12-24). 뒤에서 본 리본은 정수리 위로 살짝 보이게 올려 그림."""
T0=open('tools/closet_hair2.py').read()
exec(T0[:T0.index('# ---- 앞머리 ----')].replace('os.path.abspath(__file__)','os.path.abspath("tools/x")'))
exec(T0[T0.index('def face(ls):'):T0.index('for n,l,sh,c in B:')]);exec(T0[T0.index('def over('):T0.index("t=plain('h_low'")]);exec(T0[T0.index('def rim('):T0.index("q=np.array(lay('h_buns'))")])
q=np.array(lay('h_buns'));V=[np.where(q[y,512:,3]>120)[0].max() for y in(262,280,300)]
lim=np.interp(yy,[152,165,185,205,225,245,262,270],[40,62,86,102,112,V[0]-2,V[0]+1,400]);skull=Image.fromarray(rim(q,(yy>150)&(dx<lim)))
S4=Image.open('/tmp/up/hair04.png').convert('RGB')
def cell(c,h=30):x,y=c%2*512,c//2*768;return tone(cut(S4,(x,y,x+512,y+768),h))
Z=1024/770.
def big(q):n,l,st,_=cv2.connectedComponentsWithStats((q[...,3]>40).astype(np.uint8));q=q.copy();q[...,3]=np.where(l==1+np.argmax(st[1:,4]),q[...,3],0);return q
def aff(q,c,to,s,r):
    R=cv2.getRotationMatrix2D(c,r,s);R[0,2]+=to[0]-c[0];R[1,2]+=to[1]-c[1];p=pre(Image.fromarray(q));p=cv2.GaussianBlur(p,(0,0),.4);return un(cv2.warpAffine(p,R,(1024,1536),flags=cv2.INTER_LINEAR).clip(0,255))
def poly(i,P):m=Image.new('L',i.size,0);ImageDraw.Draw(m).polygon([(x*Z,y*Z) for x,y in P],fill=255);return np.array(m)>0
def cutp(i,P):return rim(np.array(i),poly(i,P))
def pink(i):  # 리본만
    a=np.array(i).astype(int);m=((a[...,0]-a[...,1]>38)&(a[...,0]>150)&(a[...,3]>60)).astype(np.uint8);m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));return cv2.dilate(m,np.ones((5,5),np.uint8))>0
def bow(i,ymax):
    m=pink(i);y=np.arange(m.shape[0])[:,None];m&=y<ymax*Z;q=np.array(i);q[...,3]=np.where(m,q[...,3],0);return big(q)
# 높이 묶은 긴 땋은 머리: 정수리 옆에서 나와 어깨 옆으로 늘어짐
i=cell(0);b=cutp(i,[(172,108),(186,98),(202,100),(212,122),(220,150),(229,185),(222,222),(231,262),(223,300),(229,335),(222,380),(216,430),(214,470),(224,520),(200,562),(182,562),(160,520),(172,470),(166,420),(161,360),(166,318),(156,285),(164,245),(155,205),(165,160)])
t=Image.new('RGBA',(1024,1536));t.alpha_composite(aff(big(b),(193*Z,110*Z),(598,168),.8,17));t.alpha_composite(skull);t.alpha_composite(aff(bow(i,215),(192*Z,97*Z),(588,150),.62,-30));save('h_highbraid',t)
# 양쪽 똥머리와 긴 옆머리
i=cell(1);sc=241/(239*Z);t=warp(i,(577.5-385)*Z,sc,[137*Z,300*Z],[118,118+163*Z*sc]);save('h_sidebuns',t)
# 리본을 함께 땋은 양갈래
i=cell(2);y0=597-577.5;sc=.8;t=warp(i,192.5*Z,sc,[y0*Z,(y0+300)*Z],[118,118+300*Z*sc]);save('h_ribbonbraid',t);over('h_ribbonbraid',t,(yy>392)&(dx>40))
# 반만 높이 묶은 굵은 웨이브
i=cell(3);y0=622-577.5;sc=.8;t=warp(i,(577.5-385)*Z,sc,[y0*Z,(y0+300)*Z],[118,118+300*Z*sc]);o=aff(bow(i,130),((577.5-385)*Z,(633-577.5)*Z),(512,106),.8,0);o.alpha_composite(t);save('h_highwave',o)
HN=[('h_highbraid','높이 묶은 땋은 머리',1),('h_sidebuns','양쪽 똥머리 긴 옆머리',1),('h_ribbonbraid','리본 땋은 양갈래',0),('h_highwave','리본 반묶음 웨이브',0)]
for n,l,ti in HN: face([n,'body',n+'_o','front2' if ti else 'front']).save(G+n+'_full.webp',quality=88)
s=s[:a]+json.dumps(M,separators=(',',':'),ensure_ascii=False)+s[b0:] if False else s
i0=s.index('const META=')+11;i1=s.index(';\n',i0);s=s[:i0]+json.dumps(M,separators=(',',':'),ensure_ascii=False)+s[i1:]
if 'h_highbraid:' not in s:
    s=s.replace('const N={','const N={'+','.join("%s:'%s'"%(n,l) for n,l,_ in HN)+',',1);s=s.replace('const HAIR={','const HAIR={'+','.join("%s:['%s','%s','%s']"%(n,n,n+'_o' if n=='h_ribbonbraid' else '','front2' if t else 'front') for n,_,t in HN)+',',1)
    x="const hairOf=o=>HAIR[";assert s.count(x)==1
    s=s.replace(x,"const HATHAIR={h_highbraid:'h_side',h_sidebuns:'h_chin',h_highwave:'h_wave'},hairOf=o=>HAIR[COVER.includes(o.a)&&HATHAIR[o.h]?HATHAIR[o.h]:")
open(RT+'closet/index.html','w').write(s)
w=open(RT+'closet/sw.js').read()
print([n for n,_,_ in HN if n not in w])
