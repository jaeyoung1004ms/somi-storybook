"""뒷머리 4가지(hair05, 2026-12-26). 이 뒤에 closet_hairfit.py를 실행. 칸 좌표는 512x768."""
T0=open('tools/closet_hair3.py').read();exec(T0[:T0.index('# 높이 묶은 긴')].replace('hair04','hair05'))
T4=open('tools/closet_hair4.py').read();exec(T4[T4.index('lim='):T4.index('def pinkmask')])   # 다듬은 머리통
RB={30:158,60:203,90:227,120:241};S4=Image.open('/tmp/up/hair05.png').convert('RGB');Z=1
def put(n,c,bottom=None):
    i=cell(c);top,sc,cx=fitw(i,RB);H=np.where((np.array(i)[...,3]>60).any(1))[0][-1];print(n,round(sc,3),cx,top,H);t=warp(i,cx,sc,[top,top+130/sc,H],[118,248,bottom or 118+(H-top)*sc]);save(n,t);return t
t=put('h_shoulderbraid',0);k=(yy>388)&(xx<np.interp(yy,[388,400,415,435,460,490],[446,466,481,491,497,700]));o=Image.fromarray(rim(np.array(t),k));save('h_shoulderbraid_o',o)
put('h_lowbuns',1);put('h_wavebob',2)
i=cell(3);b=cutp(i,[(209,172),(214,150),(228,138),(256,130),(286,138),(299,152),(304,172),(319,200),(327,230),(330,260),(328,285),(323,320),(323,360),(334,395),(353,436),(400,450),(512,470),(512,768),(0,768),(0,470),(110,450),(156,432),(171,395),(185,360),(186,320),(181,285),(183,240),(191,205)])
t=Image.new('RGBA',(1024,1536));t.alpha_composite(aff(big(b),(257,150),(590,150),.68,20));t.alpha_composite(skull);save('h_wavepony',t)
HN=[('h_shoulderbraid','어깨로 내린 땋은 머리',1),('h_lowbuns','낮은 양쪽 똥머리',1),('h_wavebob','물결 단발',0),('h_wavepony','굵은 웨이브 포니테일',1)]
for n,l,ti in HN: face([n,'body',n+'_o','front2' if ti else 'front']).save(G+n+'_full.webp',quality=88)
s=open(RT+'closet/index.html').read();i0=s.index('const META=')+11;i1=s.index(';\n',i0);s=s[:i0]+json.dumps(M,separators=(',',':'),ensure_ascii=False)+s[i1:]
if 'h_shoulderbraid:' not in s:
    s=s.replace('const N={','const N={'+','.join("%s:'%s'"%(n,l) for n,l,_ in HN)+',',1);s=s.replace('const HAIR={','const HAIR={'+','.join("%s:['%s','%s','%s']"%(n,n,n+'_o' if n=='h_shoulderbraid' else '','front2' if t else 'front') for n,_,t in HN)+',',1)
    assert "HATHAIR={" in s;s=s.replace("HATHAIR={","HATHAIR={h_wavepony:'h_side',",1)
open(RT+'closet/index.html','w').write(s)
w=open(RT+'closet/sw.js').read();w=re.sub(r"const IMGS = \[.*?\];",lambda m:"const IMGS = "+json.dumps(sorted(f[:-5] for f in os.listdir(G) if f.endswith('.webp')))+";",w,flags=re.S);open(RT+'closet/sw.js','w').write(w)
