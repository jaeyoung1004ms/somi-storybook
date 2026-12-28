#!/usr/bin/env python3
"""있는 잠옷 두 벌에 새 색과 무늬를 입혀 새 잠옷으로 등록 (저장소 맨 위에서 실행, 피클 그림 없이).
L은 토끼 잠옷(긴소매 긴바지), S는 처음 입고 있는 분홍 잠옷(반소매 반바지). 새 잠옷은 G에 한 줄: 이름: (한글, 바탕, 천, 깃·소매 끝 색(S는 리본 색)). 천과 작은 그림은 closet_remix.py의 것을 씀. 확인은 /tmp/pj.jpg"""
import re,numpy as np,cv2
from PIL import Image
from closet_remix import *
def long():
    """토끼와 하트를 지운 천의 밝기, 투명도, 깃·단추 줄·소매 끝·발목 자리"""
    a=rd('d_bunnypj');al=a[...,3];c=lum(a).clip(0,255).astype('uint8');sz=c.shape
    RB=[(143,118,26,42),(287,118,26,42),(60,152,22,40),(376,165,22,40),(168,245,24,42),(266,266,24,42),(71,268,22,42),(357,270,24,42),(20,316,20,40),(410,316,20,40),(121,337,24,42),(315,357,24,42),(163,425,26,40),(261,434,26,40),(122,532,28,54),(309,530,28,52),(185,636,26,54),(250,636,26,54),(143,765,29,62),(292,768,29,62),(190,845,15,22),(345,202,10,10),(347,262,16,22),(87,197,10,10),(374,346,10,10)]
    inner=cv2.erode((al>200).astype('uint8'),np.ones((7,7)));band=np.zeros(sz,np.uint8);m=np.zeros(sz,np.uint8)
    for L in([(107,40),(105,120),(101,200),(96,260),(90,330)],[(332,40),(333,120),(336,200),(339,260),(343,330)]):cv2.polylines(band,[np.int32(L)],False,1,7)
    cv2.rectangle(band,(200,40),(232,392),1,-1)
    for x,y,p,q in RB:cv2.ellipse(m,(x,y),(p,q),0,0,360,1,-1)
    m&=inner&(1-band);c=cv2.inpaint(c,m,7,cv2.INPAINT_TELEA);w=cv2.GaussianBlur(m.astype(np.float32),(0,0),2)*(inner>0);c=(c*(1-w)+np.maximum(c,234)*w).astype('uint8')   # 가장자리의 진한 선이 번진 자국을 밝힘
    q=((cv2.medianBlur(c,41).astype(int)-c>7)&(inner>0)&(band==0)).astype('uint8');k,t,st,_=cv2.connectedComponentsWithStats(q)
    z=np.isin(t,[j for j in range(1,k) if 5<max(st[j,2],st[j,3])<34 and st[j,4]>18 and st[j,4]>.38*st[j,2]*st[j,3]]).astype('uint8');z[:46,120:320]=0;z[340:410]*=(np.abs(np.arange(sz[1])-216)<125)[None].astype('uint8');z[885:]=0
    c=cv2.inpaint(c,cv2.dilate(z,np.ones((9,9)))&inner&(1-band),5,cv2.INPAINT_TELEA)
    bh=cv2.morphologyEx(c,cv2.MORPH_BLACKHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(13,13)));k,t,st,ce=cv2.connectedComponentsWithStats(((bh<9)&(al>150)).astype('uint8'),connectivity=4)
    g=np.isin(t,[j for j in range(1,k) if st[j,4]>250 and st[j,1]+st[j,3]<64]).astype('uint8');g=np.pad(g,20);g=cv2.dilate(cv2.morphologyEx(g,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11))),np.ones((3,3)))[20:-20,20:-20]
    T=poly(sz,[[(0,345),(10,352),(36,367),(62,376),(66,420),(0,420)],[(432,345),(421,351),(396,367),(370,376),(366,420),(432,420)],[(120,876),(131,880),(150,888),(180,891),(209,887),(212,951),(120,951)],[(222,951),(222,887),(250,891),(282,888),(301,879),(312,876),(312,951)]])
    r=np.zeros(sz,np.uint8);cv2.rectangle(r,(206,48),(226,386),1,-1);r=cv2.dilate(r,np.ones((5,5)))
    return c.astype(np.float32),al,np.maximum(np.maximum(cv2.GaussianBlur(g.astype(np.float32),(0,0),.8),T),cv2.GaussianBlur(r.astype(np.float32),(0,0),.8))
def short():
    """처음 입고 있는 잠옷의 위아래를 한 장으로. 천 자리와 리본 자리도 함께"""
    B=Image.new('RGBA',(336,488));B.alpha_composite(Image.open(P%'s_pajama').convert('RGBA'),(34,354));B.alpha_composite(Image.open(P%'t_pajama').convert('RGBA'));a=np.array(B).astype(np.float32);al=a[...,3];u=a[...,:3].astype('uint8');inner=cv2.erode((al>200).astype('uint8'),np.ones((5,5)))
    wh=((a[...,1]>222)&(a[...,2]>200)&(al>60)).astype('uint8');k,t,st,_=cv2.connectedComponentsWithStats(wh);cr=np.isin(t,[j for j in range(1,k) if st[j,4]>170]).astype('uint8')
    bt=np.zeros(al.shape,np.uint8);[cv2.circle(bt,(168,y),6,1,-1) for y in(101,151,201,251,301)]
    bow=np.zeros(al.shape,np.uint8);cv2.fillPoly(bow,[np.int32([(134,28),(202,28),(202,62),(188,64),(186,88),(150,88),(152,64),(134,62)])],1);bow&=(1-cr);t=cv2.morphologyEx(((a[...,1]<184)&(bow>0)).astype('uint8'),cv2.MORPH_CLOSE,np.ones((3,3)));k,t,st,_=cv2.connectedComponentsWithStats(t);bow=(t==1+st[1:,4].argmax()).astype('uint8')
    d=np.abs(u.astype(int)-cv2.medianBlur(u,25)).max(-1);q=((d>9)&(inner>0)&(cr==0)&(bt==0)&(bow==0)).astype('uint8');k,t,st,_=cv2.connectedComponentsWithStats(q);z=np.isin(t,[j for j in range(1,k) if max(st[j,2],st[j,3])<18 and st[j,4]>.3*st[j,2]*st[j,3]]).astype('uint8');z=cv2.dilate(z,np.ones((5,5)));[cv2.ellipse(z,(x,y),(w,8),0,0,360,1,-1) for x,y,w in((186,151,7),(73,301,9),(184,451,9))];z&=inner&(1-cr)&(1-bt)&(1-cv2.dilate(bow,np.ones((3,3))))
    f=cv2.inpaint(u,z,4,cv2.INPAINT_TELEA);return f.astype(np.float32),al,cv2.GaussianBlur((cv2.dilate(cr,np.ones((3,3)))|bt).astype(np.float32),(0,0),.6),cv2.GaussianBlur(bow.astype(np.float32),(0,0),.6)
def lit(b,k):return b*np.minimum(k,1)+(255-b)*np.clip(k-1,0,1)*1.5
def cloud(d,S,x,y,r,t):[E(d,S,x+i*r,y+j*r,q*r,q*r,(255,255,255)) for i,j,q in((-.55,.12,.42),(0,-.12,.58),(.55,.12,.42),(0,.2,.45))]
def dot(c):return lambda d,S,x,y,r,t:E(d,S,x,y,r*.35,r*.35,c)
def lemon(d,S,x,y,r,t):E(d,S,x,y,r*.95,r*.68,(255,222,84),outline=(232,178,48),width=3);E(d,S,x+r*.92,y,r*.17,r*.14,(255,222,84));Pg(d,S,[(x-r*.8,y-r*.3),(x-r*.5,y-r*.85),(x,y-r*.8),(x-r*.35,y-r*.45)],(126,190,112))
W=(255,253,248)
G={'d_pjstar':('별밤 잠옷','L',lambda z:prints(grad(z,[(84,96,168),(104,108,186),(132,124,200)]),['v_star',twinkle,'v_moon',twinkle],14,50,50),(255,226,140)),
'd_pjcloud':('구름 잠옷','L',lambda z:prints(flat(z,(178,216,246)),[cloud,cloud,'v_rainbow'],19,68,58),W),
'd_pjberry':('딸기 잠옷','L',lambda z:prints(flat(z,(255,214,224)),[strawberry],15,58,54),W),
'd_pjcat':('고양이 잠옷','L',lambda z:prints(flat(z,(200,236,220)),['v_cat','v_heart'],19,62,58),(255,250,236)),
'd_pjbear':('곰돌이 잠옷','L',lambda z:prints(flat(z,(250,228,190)),['v_teddy',dot((222,168,120))],20,56,56),(206,160,120)),
'd_pjdog':('강아지 잠옷','L',lambda z:prints(flat(z,(255,232,150)),['v_dog',dot((255,255,255))],19,58,56),(150,200,236)),
'd_pjcheck':('빨간 체크 잠옷','L',lambda z:check(z,(232,92,104),20),W),
'd_pjmoon':('보라 달님 반팔 잠옷','S',lambda z:prints(flat(z,(204,190,246)),['v_moon',twinkle,'v_star',twinkle],12,44,42),(150,124,220)),
'd_pjduck':('노란 오리 반팔 잠옷','S',lambda z:prints(flat(z,(255,238,160)),['u_duck',dot((255,255,255))],15,46,44),(110,182,232)),
'd_pjcherry':('체리 반팔 잠옷','S',lambda z:prints(flat(z,(206,238,222)),[cherry],12,46,44),(230,74,92)),
'd_pjstripe':('하늘 줄무늬 반팔 잠옷','S',lambda z:stripe(z,(160,206,244),11),(92,152,220)),
'd_pjlemon':('레몬 반팔 잠옷','S',lambda z:prints(flat(z,(206,234,250)),[lemon],13,46,42),(255,206,70))}
def make():
    lc,la,lt=long();sf,sa,sw,sb=short();k=np.clip(lc/np.median(lc[la>220]),.12,1.08)[...,None];sl=sf@np.array([.3,.59,.11],np.float32);sk=np.clip(sl/np.median(sl[(sa>220)&(sw<.1)&(sb<.1)]),.12,1.1)[...,None]
    zb=rd('d_bunnypj_b')
    for n,(lb,src,f,c) in G.items():
        C=np.array(c,np.float32)
        if src=='L':b=f(la.shape);b=b*(1-lt[...,None])+C*lt[...,None];wr(n,lit(b,k),la);wr(n+'_b',C*np.clip(lum(zb)[...,None]/235,0,1)*.94,zb[...,3])
        else:o=lit(f(sa.shape),sk);g=np.clip(sl/178,.2,1.25)[...,None];o=o*(1-sb[...,None])+lit(np.broadcast_to(C,o.shape),g)*sb[...,None];o=o*(1-sw[...,None])+sf*sw[...,None];wr(n,o,sa)
def edit(M,s):
    for n,(lb,src,*_) in G.items():
        p=M['pos']
        if src=='L':p[n]=p['d_bunnypj'];p[n+'_b']=p['d_bunnypj_b']
        else:p[n]=p['t_pajama']
        if not re.search(r'\b'+n+":'",s):s=s.replace('const N={',"const N={%s:'%s',"%(n,lb),1)
        if not re.search(r"(summer|winter):'[^']*\b"+n+r"\b",s):s=re.sub(("winter" if src=='L' else 'summer')+":'",lambda m:m[0]+n+' ',s,count=1)
    return s
if __name__=='__main__':
    make();F.finish(edit)
    S=Image.new('RGB',(7*300,1240),(206,222,206))
    for i,n in enumerate(G):m=Image.open(P%n).convert('RGBA');m.thumbnail((290,640));S.paste(m,(i*300,0) if G[n][1]=='L' else ((i-7)*400,680),m)
    S.save('/tmp/pj.jpg')
