"""소미가 부탁한 하나짜리 낮은 똥머리 두 가지(2026-12-26). 새 그림 없이 있던 머리로 만듦. 저장소 맨 위에서 실행, 이 뒤에 closet_hairfit.py를 실행.
  h_midbun  정수리 똥머리를 키워 머리 뒤로 낮추고 분홍 끈을 두름
  h_onebun  낮은 양쪽 똥머리에서 한쪽만 남김"""
T=open('tools/closet_hair5.py').read();exec(T[:T.index('RB=')].split('\n',1)[1])
A=lambda k:np.array(lay(k));I_=Image.fromarray;E=lambda:Image.new('RGBA',(1024,1536))
tb=A('h_topbun');bun=tb.copy();bun[119:]=0;head=tb.copy();head[:140]=0
c=I_(bun);bb=c.getchannel('A').getbbox();c=c.crop(bb);w=round(c.width*1.14);c=c.resize((w,round(c.height*1.14)),Image.LANCZOS)
t=E();t.alpha_composite(c,(512-w//2,152-c.height))
n=4;o=Image.new('RGBA',(260*n,120*n));d=ImageDraw.Draw(o);bx=lambda g:[(130-74+g)*n,(20+g)*n,(130+74-g)*n,(110-g)*n]
d.ellipse(bx(0),fill=(120,72,72,255));d.ellipse(bx(2.2),fill=(238,164,174,255));d.arc(bx(5),200,340,fill=(250,196,202,255),width=3*n)
for a in range(205,340,13):
    x=130+66*np.cos(np.radians(a));y=65+37*np.sin(np.radians(a));d.line([x*n,y*n,(130+(x-130)*.93)*n,(y+7)*n],fill=(214,128,142,255),width=int(1.4*n))
t.alpha_composite(o.resize((260,120),Image.LANCZOS),(512-130,84));u=np.array(t);u[150:]=0;t=I_(u);t.alpha_composite(skull);t.alpha_composite(I_(head));save('h_midbun',t)
lb=A('h_lowbuns');lb[xx>=512]=0;r=head.copy();r[xx<512]=0;t=skull.copy();t.alpha_composite(I_(r));u=np.array(t);u[xx<512]=0;t=I_(u);t.alpha_composite(I_(lb));save('h_onebun',t)
HN=[('h_onebun','한쪽 낮은 똥머리'),('h_midbun','낮은 동그란 똥머리')]
for n,l in HN: face([n,'body','front2']).save(G+n+'_full.webp',quality=88)
s=open(RT+'closet/index.html').read();i0=s.index('const META=')+11;i1=s.index(';\n',i0);s=s[:i0]+json.dumps(M,separators=(',',':'),ensure_ascii=False)+s[i1:]
if 'h_onebun:' not in s:
    s=s.replace('const N={','const N={'+','.join("%s:'%s'"%z for z in HN)+',',1).replace('const HAIR={','const HAIR={'+','.join("%s:['%s','','front2']"%(n,n) for n,_ in HN)+',',1)
    a="'h_twin','h_topbun'].includes(k)";assert a in s;s=s.replace(a,"'h_twin','h_topbun','h_midbun'].includes(k)")
open(RT+'closet/index.html','w').write(s)
w=open(RT+'closet/sw.js').read();w=re.sub(r"const IMGS = \[.*?\];",lambda m:"const IMGS = "+json.dumps(sorted(f[:-5] for f in os.listdir(G) if f.endswith('.webp')))+";",w,flags=re.S);open(RT+'closet/sw.js','w').write(w)
