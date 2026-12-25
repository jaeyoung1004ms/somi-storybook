#!/usr/bin/env python3
"""직접 그린 무대 소품: 분홍 헤드셋 마이크, 하트 초커, 은색 스팽글 베레모, 하트 응원봉 (저장소 맨 위에서 실행).
인형 좌표에 cairo로 그리고 수채화 같은 얼룩을 입힘."""
import sys,math,numpy as np,cv2,cairocffi as C
sys.path.insert(0,'tools');import closet_fit as F
from PIL import Image
P='closet/img/%s.webp';INK=(.42,.27,.25);rng=np.random.default_rng(3)
def sheet(w,h,s=2):
    z=C.ImageSurface(C.FORMAT_ARGB32,int(w*s),int(h*s));c=C.Context(z);c.scale(s,s);c.set_line_join(C.LINE_JOIN_ROUND);c.set_line_cap(C.LINE_CAP_ROUND);return z,c
def out(z,wash=.05):   # ARGB -> RGBA, 물감 얼룩과 가장자리 진함
    a=np.frombuffer(bytes(z.get_data()),np.uint8).reshape(z.get_height(),z.get_stride()//4,4).astype(np.float32);al=a[...,3:];r=np.where(al>0,a[...,:3]*255/np.maximum(al,1),0)[...,::-1];h,w=al.shape[:2];n=np.zeros((h,w),np.float32)
    for k,g in((60,1),(18,.6),(4,.35)):q=cv2.resize(rng.normal(size=(h//k+3,w//k+3)).astype(np.float32),(w,h),interpolation=cv2.INTER_CUBIC);n+=q*g
    r=r*(1+wash*n[...,None]*.6);return Image.fromarray(np.dstack([r.clip(0,255),al[...,0]]).astype(np.uint8))
def grad(x0,y0,x1,y1,*st):
    g=C.LinearGradient(x0,y0,x1,y1)
    for i,q in enumerate(st):g.add_color_stop_rgba(i/(len(st)-1),*q)
    return g
def paint(c,fill,lw=2.4,ink=INK):
    c.set_source(fill) if hasattr(fill,'add_color_stop_rgba') else c.set_source_rgba(*fill);c.fill_preserve();c.set_source_rgba(*ink,1);c.set_line_width(lw);c.stroke()
def heart(c,x,y,s):   # 가운데 x,y 크기 s
    c.new_path();c.move_to(x,y+s*.95);c.curve_to(x-s*.35,y+s*.6,x-s*1.05,y+s*.2,x-s*1.02,y-s*.32);c.curve_to(x-s*.98,y-s*.95,x-s*.22,y-s*.98,x,y-s*.42);c.curve_to(x+s*.22,y-s*.98,x+s*.98,y-s*.95,x+s*1.02,y-s*.32);c.curve_to(x+s*1.05,y+s*.2,x+s*.35,y+s*.6,x,y+s*.95);c.close_path()
def rrect(c,x,y,w,h,r):
    c.new_path();c.arc(x+w-r,y+r,r,-math.pi/2,0);c.arc(x+w-r,y+h-r,r,0,math.pi/2);c.arc(x+r,y+h-r,r,math.pi/2,math.pi);c.arc(x+r,y+r,r,math.pi,1.5*math.pi);c.close_path()
def shine(c,pts,w,a=.75):
    c.new_path();c.move_to(*pts[0]);c.curve_to(*pts[1],*pts[2],*pts[3]);c.set_source_rgba(1,1,1,a);c.set_line_width(w);c.stroke()
PK=((1,.86,.9,1),(.98,.68,.77,1),(.91,.52,.65,1))
def headset():
    z,c=sheet(1024,440)
    def band(w,src):
        c.save();c.translate(512,270);c.scale(1,1.36);c.new_path();c.arc(0,0,117,math.pi*1.0,math.pi*2);c.restore();c.set_line_width(w);c.set_source(src) if hasattr(src,'add_color_stop_rgba') else c.set_source_rgba(*src);c.stroke()
    band(17,(*INK,1));band(12.5,grad(395,110,630,270,PK[0],PK[1],PK[2]))
    c.save();c.translate(512,270);c.scale(1,1.36);c.new_path();c.arc(0,0,118.5,math.pi*1.2,math.pi*1.52);c.restore();c.set_line_width(2.6);c.set_source_rgba(1,1,1,.7);c.stroke()
    # 마이크 대
    for w,q in((7.5,(*INK,1)),(4,(.86,.86,.9,1))):c.new_path();c.move_to(399,318);c.curve_to(402,352,428,369,462,360);c.set_line_width(w);c.set_source_rgba(*q);c.stroke()
    c.save();c.translate(470,357);c.rotate(-.35);rrect(c,-13,-8.5,26,17,8.5);paint(c,grad(0,-9,0,9,PK[1],PK[2],(.8,.4,.55,1)),2.2);c.restore();shine(c,[(463,354),(467,350),(472,349),(477,350)],2,.6)
    for x,d in((395,1),(629,-1)):
        rrect(c,x-13+d*9,256,20,62,10);paint(c,grad(0,256,0,318,(1,.97,.95,1),(.93,.85,.86,1)),2.2)
        rrect(c,x-16-d*2,250,30,74,14);paint(c,grad(x-16,250,x+16,324,*PK),2.4);heart(c,x-1-d*2,288,8.5);c.set_source_rgba(1,.98,.97,1);c.fill()
        shine(c,[(x-9-d*2,272),(x-9-d*2,265),(x-7-d*2,260),(x-3-d*2,258)],2.4)
    return out(z)
def choker():
    z,c=sheet(1024,480)
    c.new_path();c.move_to(476,384);c.curve_to(486,401,538,401,547,384);c.line_to(548,394);c.curve_to(538,412,486,412,475,394);c.close_path();paint(c,grad(476,0,548,0,(.2,.17,.2,1),(.38,.34,.38,1),(.2,.17,.2,1)),1.8,(.16,.11,.12));shine(c,[(488,398),(500,402),(520,402.500),(533,399)],1.3,.45)
    for d in(-1,1):   # 작은 리본
        c.new_path();c.move_to(512,405);c.curve_to(512+d*9,394,512+d*21,392,512+d*20,402);c.curve_to(512+d*21,413,512+d*9,415,512,406);c.close_path();paint(c,grad(0,393,0,415,(.42,.38,.42,1),(.22,.18,.22,1)),1.7,(.16,.11,.12))
    c.new_path();c.arc(512,413,3,0,7);c.set_source_rgba(.85,.85,.9,1);c.fill_preserve();c.set_source_rgba(*INK,1);c.set_line_width(1.300);c.stroke()
    heart(c,512,424,10);paint(c,grad(502,414,522,436,*PK),1.9);shine(c,[(506,424),(505,420),(507,418),(509,418)],2)
    return out(z,.03)
def stick():   # 360x760 세로 그림
    z,c=sheet(360,760,1.5)
    rrect(c,158,330,44,400,20);paint(c,grad(158,0,202,0,(1,1,1,1),(.98,.95,.97,1),(.84,.79,.86,1)),5)
    for y in(600,622,644):rrect(c,160,y,40,9,4);c.set_source_rgba(*PK[1]);c.fill()
    c.new_path();c.arc(180,470,11,0,7);paint(c,grad(170,460,192,482,*PK),3.5)
    rrect(c,136,322,88,38,15);paint(c,grad(136,0,224,0,*PK),5)
    heart(c,180,180,150);paint(c,grad(60,40,300,320,(1,.93,.96,1),(1,.76,.85,1),(.95,.58,.74,1)),6)
    heart(c,180,184,122);c.set_source(grad(80,70,280,300,(1,1,1,.55),(1,.85,.92,.25)));c.fill()
    heart(c,180,190,66);paint(c,grad(120,130,240,260,(1,.8,.86,1),(.95,.5,.66,1),(.86,.36,.55,1)),4)
    shine(c,[(66,170),(58,128),(80,92),(112,86)],11,.85);shine(c,[(136,184),(132,164),(142,152),(156,150)],6,.8)
    for x,y,s in((250,110,13),(272,190,9),(104,250,9),(228,268,8)):
        c.new_path()
        for j in range(8):q=s if j%2==0 else s*.34;c.line_to(x+q*math.sin(j*math.pi/4),y-q*math.cos(j*math.pi/4))
        c.close_path();c.set_source_rgba(1,1,.93,.95);c.fill()
    return out(z)
def beret():   # 분홍 베레모의 명암 + 은색 치마의 반짝이 무늬
    sp=cv2.imread('/tmp/up/idol01.png')[195:312,178:345][...,::-1]
    big=np.tile(np.concatenate([np.concatenate([sp,sp[:,::-1]],1),np.concatenate([sp[::-1],sp[::-1,::-1]],1)],0),(4,6,1)).astype(np.float32);r={}
    for e in('','_b','_full'):
        a=np.array(Image.open(P%('a_pinkberet'+e)).convert('RGBA')).astype(np.float32);l=(a[...,:3]@np.float32([.3,.59,.11]))/255;h,w=l.shape;k=np.clip((l-.45)/.4,0,1)[...,None]
        o=(big[:h,:w]*1.0)*(.62+.42*np.clip(l/.84,0,1.1)[...,None]) if e!='_b' else np.float32([150,150,162])*(.6+.6*l[...,None])
        o=a[...,:3]@np.float32([[.3]*3,[.59]*3,[.11]*3])*(1-k)*.9+o*k;r[e]=Image.fromarray(np.dstack([o.clip(0,255),a[...,3]]).astype(np.uint8))
    return r
def crop(im):b=im.getchannel('A').point(lambda v:255*(v>4)).getbbox();return im.crop(b),b
s,a,b,M=F.read();new={};lab={'a_headset':'분홍 헤드셋 마이크','n_choker':'하트 리본 초커','a_silverberet':'은색 반짝이 베레모','b_lightstick':'하트 응원봉'}
for n,im in(('a_headset',headset()),('n_choker',choker())):
    f,_=crop(im);f.thumbnail((300,300),Image.LANCZOS);f.save(P%(n+'_full'),quality=92);g,q=crop(im.resize((im.width//2,im.height//2),Image.LANCZOS));g.save(P%n,quality=94);new[n]=[q[0],q[1]]
for e,im in beret().items():
    im.save(P%('a_silverberet'+e),quality=92)
    if e!='_full':new['a_silverberet'+e]=M['pos']['a_pinkberet'+e]
st=stick();f,_=crop(st);k=f.copy();k.thumbnail((300,300),Image.LANCZOS);k.save(P%'b_lightstick_full',quality=92)
A,T,H=22,(284,848),330   # 기울기, 손 위치, 길이
g=f.resize((round(f.width*H/f.height),H),Image.LANCZOS);v=Image.new('RGBA',(900,900));v.paste(g,(450-g.width//2,450-round(H*.80)));v=v.rotate(A,Image.BICUBIC,center=(450,450));g,q=crop(v);g.save(P%'b_lightstick_b',quality=92);new['b_lightstick_b']=[T[0]-450+q[0],T[1]-450+q[1]]
# 스티커와 방에 놓는 물건
f.thumbnail((400,520),Image.LANCZOS);r=f.rotate(-14,Image.BICUBIC,expand=True);r,_=crop(r);r.save(P%'v_lightstick',quality=92);v=Image.new('RGBA',(r.width+20,r.height+20));v.paste(r,(10,10));al=np.array(v)[...,3];d=cv2.distanceTransform((al<128).astype(np.uint8),cv2.DIST_L2,5);o=Image.fromarray(np.dstack([np.full(al.shape+(3,),255,np.uint8),(np.clip(8.5-d,0,1)*255).astype(np.uint8)]));o.alpha_composite(v);o.thumbnail((330,330),Image.LANCZOS);o.save(P%'q_lightstick',quality=92)
def edit(M,s):
    M['pos'].update(new)
    for n,l in lab.items():
        if n+":'" not in s:s=s.replace('const N={',"const N={%s:'%s',"%(n,l),1)
    for key in('COVER','UNDER'):
        h='const %s=['%key
        if "'a_silverberet'" not in s[s.index(h):].split(']')[0]:s=s.replace(h,h+"'a_silverberet',",1)
    if 'q_lightstick:' not in s:s=s.replace('const PUT={',"const PUT={q_lightstick:['하트 응원봉',300],",1)
    return s
F.finish(edit)
