"""머리 16가지를 넣은 예(2026-12-23): 앞머리 bangs01~02, 뒷머리 hair02~03. 새 머리는 B·HN 목록과 plain 줄을 바꿔서 씀.
fitw가 정수리 아래 여러 줄의 폭으로 배율과 가운데를 스스로 찾고, tone이 갈색을 기존 앞머리에 맞춤. sw.js 버전은 직접 올릴 것."""
import cv2,numpy as np,sys,os,json,re
from PIL import Image,ImageDraw,ImageFilter
RT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/';sys.path.insert(0,RT+'tools');os.chdir(RT)
from closet_fit import cut
G=RT+'closet/img/';IN='/home/claude/pc/inbox/'
s=open(RT+'closet/index.html').read();a=s.index('const META=')+11;b=s.index(';\n',a);M=json.loads(s[a:b])
def lay(n):
    t=Image.new('RGBA',(1024,1536));t.paste(Image.open(G+n+'.webp').convert('RGBA'),tuple(M['pos'][n]));return t
def pre(t): q=np.array(t).astype(np.float32);q[...,:3]*=q[...,3:]/255;return q
def un(q): q=q.copy();q[...,:3]/=np.maximum(q[...,3:]/255,1e-4);return Image.fromarray(q.clip(0,255).astype(np.uint8))
def src(sheet,c,holes=30):
    b=(c%2*416,c//2*624,c%2*416+416,c//2*624+624);return cut(Image.open(IN+sheet+'.png'),b,holes)
front=np.array(lay('front')).astype(np.float32);FM=[np.average(front[120:260,:,j],weights=front[120:260,:,3]) for j in range(3)]
def tone(i):  # 갈색을 기존 앞머리와 같게
    q=np.array(i).astype(np.float32);w=q[...,3]*((q[...,0]-q[...,1]<42)|(q[...,0]<150));m=[np.average(q[...,j],weights=w) for j in range(3)];k=np.array([f/x for f,x in zip(FM,m)]);k=np.clip(k,.85,1.12);q[...,:3]=np.where((w>0)[...,None],q[...,:3]*k,q[...,:3]);return Image.fromarray(q.clip(0,255).astype(np.uint8))
def warp(i,cx,sx,ys,yd):  # 세로는 마디(ys→yd), 가로는 고른 배율
    q=pre(i);y=np.arange(1536,dtype=np.float32);ys=np.array(ys,float);yd=np.array(yd,float);v=np.interp(y,yd,ys);k0=(ys[1]-ys[0])/(yd[1]-yd[0]);k1=(ys[-1]-ys[-2])/(yd[-1]-yd[-2]);v=np.where(y<yd[0],ys[0]+(y-yd[0])*k0,v);v=np.where(y>yd[-1],ys[-1]+(y-yd[-1])*k1,v)
    if sx<.9:q=cv2.GaussianBlur(q,(0,0),.35)
    mx=(cx+(np.arange(1024)-512)/sx).astype(np.float32)[None].repeat(1536,0);return un(cv2.remap(q,mx,v.astype(np.float32)[:,None].repeat(1024,1),cv2.INTER_CUBIC if sx>.9 else cv2.INTER_AREA*0+cv2.INTER_LINEAR,borderValue=(0,0,0,0)).clip(0,255))
def save(n,t,q=90):
    b=t.getchannel('A').point(lambda v:255*(v>5)).getbbox();t.crop(b).save(G+n+'.webp',quality=q,method=5);M['pos'][n]=[b[0],b[1]];print(n,b)
def edges(i,y): r=np.where(np.array(i)[int(y),:,3]>120)[0];return r.min(),r.max()
def fitw(i,ref,cx0=None,ytop=None):
    """정수리와, 정수리 아래 여러 줄의 폭으로 배율과 가운데를 찾음. ref: {인형 거리: 폭}"""
    A=np.array(i)[...,3]>120;top=ytop if ytop is not None else np.where(A.sum(1)>12)[0][0];best=None
    for sc in np.arange(.55,1.5,.005):
        e=[];c=[]
        for d,w in ref.items():
            l,r=edges(i,top+d/sc);e.append(abs((r-l)*sc-w));c.append((l+r)/2)
        if best is None or sum(e)<best[0]:best=(sum(e),sc,np.mean(c))
    return top,best[1],best[2]
body=np.array(lay('body'))[...,3]/255.;yy,xx=np.mgrid[0:1536,0:1024];dx=np.abs(xx-512)
# ---- 앞머리 ----
B=[('r_blunt','일자 앞머리','bangs01',0),('r_mid','가운데 가르마','bangs01',1),('r_swept','옆으로 넘긴 앞머리','bangs01',2),('r_up','뒤로 넘긴 머리','bangs01',3),('r_curl','동글게 말린 앞머리','bangs02',0),('r_short','짧은 앞머리','bangs02',1),('r_braid','땋아 넘긴 앞머리','bangs02',2),('r_wavy','물결 앞머리','bangs02',3)]
RF={40:173,60:200,80:217,100:230,120:238}
def face(ls):
    t=Image.new('RGBA',(1024,1536))
    for l in ls:
        if l not in M['pos']:continue
        u=lay(l)
        if l=='body':v=Image.new('L',t.size,0);ImageDraw.Draw(v).polygon([(380,100),(644,100),(644,330),(585,350),(545,381),(512,391),(479,381),(439,350),(380,330)],fill=255);q=np.array(u);q[...,3]=np.minimum(q[...,3],np.array(v));u=Image.fromarray(q)
        t.alpha_composite(u)
    t=t.crop(t.getbbox());t.thumbnail((240,240));return t
for n,l,sh,c in B:
    i=tone(src(sh,c,8));top,sc,cx=fitw(i,RF);print(n,'%.3f'%sc,cx,top)
    t=warp(i,cx,sc,[top,top+100],[119,119+100*sc]);q=np.array(t).astype(np.float32)
    q[...,3]*=1-(body*((yy>322)&(dx<74)))            # 얼굴 앞에 놓이면 안 되는 뒷머리 조각
    save(n,Image.fromarray(q.astype(np.uint8)))
    k=np.clip((272-yy)/22,0,1)*1.+(1-np.clip((272-yy)/22,0,1))*np.clip((97-dx)/5,0,1)*np.clip(((372 if sh=='bangs01' else 342)-yy)/(30 if sh=='bangs01' else 14),0,1)
    if n!='r_blunt':k*=1-((yy>330)&(dx<74))
    q[...,3]*=k;save(n+'_t',Image.fromarray(q.astype(np.uint8)));face(['body',n]).save(G+n+'_full.webp',quality=88)
face(['body','front']).save(G+'r_basic_full.webp',quality=88)
# ---- 뒷머리 ----
RB={30:158,60:203,90:227,120:241}
def back(n,sh,c,**k):
    i=tone(src(sh,c,k.get('holes',30)));top,sc,cx=fitw(i,k.get('ref',RB),ytop=k.get('top'));print(n,'%.3f'%sc,cx,top);return i,top,sc,cx
def plain(n,sh,c,bottom=None,**k):
    i,top,sc,cx=back(n,sh,c,**k);H=np.where((np.array(i)[...,3]>60).any(1))[0][-1];m=top+130/sc
    t=warp(i,cx,sc,[top,m,H],[118,248,bottom or 118+(H-top)*sc]);save(n,t);return t
plain('h_curl','hair02',0);plain('h_chin','hair02',1,bottom=425)
t=plain('h_verylong','hair03',0,bottom=880);q=np.array(t);q[(yy>835)&(dx<16)]=0;save('h_verylong',Image.fromarray(q));plain('h_princess','hair03',1)
def over(n,t,m):
    q=np.array(t).astype(np.float32);q[...,3]*=cv2.GaussianBlur(m.astype(np.float32),(0,0),.8);save(n+'_o',Image.fromarray(q.astype(np.uint8)))
t=plain('h_low','hair02',2);over('h_low',t,(yy>392)&(dx>40))
t=plain('h_loops','hair03',2)
# 묶은 머리의 뒤통수: 기존 똥머리(h_buns)의 둥근 부분만 씀
def rim(q,k):  # 잘린 가장자리에 외곽선을 넣음
    k=k.astype(np.float32);e=np.clip((cv2.GaussianBlur(k,(0,0),1.8)-.5)/.42,0,1);q=np.array(q).astype(np.float32);q[...,:3]*=(.45+.55*e)[...,None];q[...,3]*=cv2.GaussianBlur(k,(0,0),.7);return q.clip(0,255).astype(np.uint8)
q=np.array(lay('h_buns'));V=[np.where(q[y,512:,3]>120)[0].max() for y in(262,280,300)];print('skull',V)
lim=np.interp(yy,[152,165,185,205,225,245,262,270],[40,62,86,102,112,V[0]-2,V[0]+1,400]);skull=Image.fromarray(rim(q,(yy>150)&(dx<lim)))
# 동그란 똥머리: 앞머리 위로 보이게 올림
i=tone(src('hair02',3,8));u=np.array(warp(i,207.35,.885,[41,175],[156-134*.885,156]));u[...,3]=np.where((yy>150)|((yy>128)&(dx>62)),0,u[...,3]);t=Image.fromarray(u);t.alpha_composite(skull);save('h_topbun',t)
# 낮은 리본 머리: 꼬리는 등 뒤라 안 보이므로 한쪽 어깨 앞으로
i,top,sc,cx=back('h_bow','hair03',3);q=np.array(warp(i,cx,sc,[top,top+100],[118,118+100*sc]));Y=lambda v:118+(v-top)*sc
P=((q[...,0].astype(int)-q[...,1]>24)&(q[...,0]>118)&(yy>Y(215))&(yy<Y(345))&(dx<76)).astype(np.uint8);P=cv2.morphologyEx(cv2.dilate(P,np.ones((5,5))),cv2.MORPH_CLOSE,np.ones((5,5)))
tail=q.copy();tail[...,3]=np.where((P>0)|((yy>Y(246))&(dx<np.interp(yy,[Y(246),Y(262),Y(300),Y(420),1536],[8,34,60,75,95]))),q[...,3],0)
n,lb,st,_=cv2.connectedComponentsWithStats((tail[...,3]>40).astype(np.uint8));tail[...,3]=np.where(lb==1+np.argmax(st[1:,4]),tail[...,3],0)
root=rim(q,(((xx-512)/36.)**2+((yy-Y(250))/48.)**2<1)&(yy<Y(256)));0;root[...,3]=np.where(P==0,root[...,3],0)
R=cv2.getRotationMatrix2D((512.,float(Y(246))),-4,.86);R[0,2]+=70;R[1,2]+=396-Y(246)
mv=lambda z:un(cv2.warpAffine(pre(Image.fromarray(z)),R,(1024,1536),flags=cv2.INTER_CUBIC).clip(0,255))
t=skull.copy();t.alpha_composite(mv(root));t.alpha_composite(mv(tail));save('h_bow',t);save('h_bow_o',mv(tail))
# ---- 등록 ----
HN=[('h_curl','뽀글 단발',0),('h_chin','짧은 단발',0),('h_verylong','아주 긴 머리',0),('h_princess','공주 머리',0),('h_low','낮은 양갈래',0),('h_loops','땋은 고리 머리',1),('h_topbun','동그란 똥머리',1),('h_bow','옆으로 묶은 리본 머리',1)]
for n,l,ti in HN: face([n,'body',n+'_o','front2' if ti else 'front']).save(G+n+'_full.webp',quality=88)
s=s[:a]+json.dumps(M,separators=(',',':'),ensure_ascii=False)+s[b:]
if 'r_blunt:' not in s:
    def r(x,y,c=1):
        global s;assert s.count(x)==c,(x,s.count(x));s=s.replace(x,y)
    r("const N={","const N={r_basic:'기본 앞머리',"+','.join("%s:'%s'"%(n,l) for n,l,*_ in B)+','+','.join("%s:'%s'"%(n,l) for n,l,_ in HN)+',')
    r("const HAIR={","const HAIR={"+','.join("%s:['%s','%s','%s']"%(n,n,n+'_o' if n+'_o' in M['pos'] else '','front2' if t else 'front') for n,_,t in HN)+',')
    r("// hair colours as dark","// the fringe is chosen on its own (o.r); tied hair uses the version without the long side pieces\nconst fringe=o=>{const f=HAIR[o.h][2];return !o.r||o.r==='r_basic'?f:o.r+(f==='front2'?'_t':'')};\n// hair colours as dark")
    r("hair(c,hr[2],o.c)","hair(c,fringe(o),o.c)")
    r("['h','머리'],","['h','머리'],['r','앞머리'],")
    r("h:'h_long',g:''","h:'h_long',r:'r_basic',g:''")
    r("of 'dtsofhgapenmbxyjl'","of 'dtsofhrgapenmbxyjl'")
    r("g!=='h'&&g!=='x'&&o[g]===k","g!=='h'&&g!=='r'&&g!=='x'&&o[g]===k")
    r("const NEAR={h:[-10,470],","const NEAR={h:[-10,470],r:[60,430],")
    r("(tab==='h'?`<div id=\"dye\">","(tab==='h'||tab==='r'?`<div id=\"dye\">")
    r("'fhgapenmbxjl'.includes(kd)","'fhrgapenmbxjl'.includes(kd)")
    r("set({bg:st.bg,h:st.h,c:st.c}","set({bg:st.bg,h:st.h,r:st.r,c:st.c}")
    r("h:g('h'),c:st.c,","h:g('h'),r:pick(['r_basic',g('r'),g('r')]),c:st.c,")
    r("HAIR[q]?HAIR[q][0]:q,","HAIR[q]?HAIR[q][0]:q==='r_basic'?'front':q,")
    r("'h_twin'].includes(k)","'h_twin','h_topbun'].includes(k)")
    j=open(RT+'closet/rig.js').read();assert j.count('hair(fq,hr[2],o.c)')==1;open(RT+'closet/rig.js','w').write(j.replace('hair(fq,hr[2],o.c)','hair(fq,fringe(o),o.c)'))
open(RT+'closet/index.html','w').write(s)
w=open(RT+'closet/sw.js').read();w=re.sub(r"const IMGS = \[.*?\];",lambda m:"const IMGS = "+json.dumps(sorted(f[:-5] for f in os.listdir(G) if f.endswith('.webp')))+";",w,flags=re.S);open(RT+'closet/sw.js','w').write(w)
