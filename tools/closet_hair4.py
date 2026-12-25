"""머리 그림을 다시 다듬은 기록(2026-12-25): 붙은 리본 빼기, 머리통 모양 새로. 원본은 pickle-closet의 hair04. 이 뒤에 closet_hairfit.py를 실행했음."""
import re
T=open('tools/closet_hair3.py').read();exec(T[:T.index('# 높이 묶은 긴')])
lim=np.interp(yy,[152,185,205,214,222,232,240],[40,84,98,108,121,127,400]);skull=Image.fromarray(rim(q,(yy>150)&(dx<lim)))
def pinkmask(q):
    q=q.astype(int);return (q[...,0]-q[...,1]>30)&(q[...,3]>20)
# 1 높이 묶은 땋은 머리: 깨끗한 리본으로
i=cell(0);L=T[T.index('i=cell(0);b='):].split('\n')[0];exec(L)
t=Image.new('RGBA',(1024,1536));B=lay('p_bow');B=B if isinstance(B,Image.Image) else Image.fromarray(B)
t.alpha_composite(aff(big(b),(193*Z,110*Z),(598,168),.8,17));t.alpha_composite(skull);save('h_highbraid',t)
for k in('h_topbun','h_bow'):
    u=np.array(lay(k));u[(yy>150)&(yy<275)&(np.abs(dx)>70)]=0;u[(yy>121)&(yy<290)]=0;t=skull.copy();t.alpha_composite(Image.fromarray(u));save(k,t)
# 2 반묶음 두 가지: 붙어 있던 리본을 뺌
for k in('h_half','h_highwave'):
    q=np.array(lay(k));p=pinkmask(q);p=cv2.dilate(p.astype(np.uint8),np.ones((9,9),np.uint8))>0;ref=np.array(lay('front'))[...,3]>60;col=np.where(ref.any(0),ref.argmax(0),1536);top=(np.arange(1536)[:,None]<col[None]+3)&(np.arange(1536)[:,None]<158)&(np.abs(np.arange(1024)-512)[None]<92)
    q[...,3]=np.where(top,0,q[...,3]);save(k,Image.fromarray(q))
# 3 동그란 똥머리: 머리끈이 머리통에 자연스럽게 붙게 조금 내림
q=np.array(lay('h_topbun'));u=q.copy();u[121:]=0;u=np.roll(u,7,0);d=q.copy();d[:119]=0;t=Image.fromarray(u);t.alpha_composite(Image.fromarray(d));save('h_topbun',t)
# 4 포니테일: 잘린 머리끈을 온전하게
q=Image.fromarray(np.array(lay('h_pony')));e=Image.new('RGBA',(1024*3,1536*3));D=ImageDraw.Draw(e);D.ellipse([0,0,0,0]);o=Image.new('RGBA',(180,120));DD=ImageDraw.Draw(o);DD.rounded_rectangle([10,18,170,102],40,fill=(240,166,176,255),outline=(120,66,70,255),width=7);
o=o.resize((60,40),Image.LANCZOS).rotate(62,expand=True,resample=Image.BICUBIC);t=Image.new('RGBA',(1024,1536));t.alpha_composite(o,(int(620-o.width/2),int(108-o.height/2)));t.alpha_composite(q);save('h_pony',t)
i0=s.index('const META=')+11;i1=s.index(';\n',i0);s=s[:i0]+json.dumps(M,separators=(',',':'),ensure_ascii=False)+s[i1:]
s=s.replace("h_highwave:'리본 반묶음 웨이브'","h_highwave:'반묶음 웨이브'").replace("h_half:'리본 반묶음'","h_half:'땋은 반묶음'")
open('closet/index.html','w',encoding='utf-8').write(s)
