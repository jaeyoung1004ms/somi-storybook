"""소미가 부탁한 똥머리 여덟 가지(hair06·hair07, 2026-12-26). /tmp/up에 원본이 있어야 함. 이 뒤에 closet_hairfit.py h_이름 ...을 실행.
눈으로 잰 값은 한 칸을 310x465로 줄인 그림 기준. 옆 똥머리(side)는 가운데 x, y, 반지름, 얼굴 밖으로 옮길 만큼."""
T=open('tools/closet_hair5.py').read();exec(T[:T.index('RB=')].split('\n',1)[1])
E=lambda:Image.new('RGBA',(1024,1536));f=512/310
def get(n,c):
    global S4;S4=Image.open('/tmp/up/%s.png'%n).convert('RGB');return cell(c)
def put(n,sh,c,cx,sc,ys,yd,side=None,sk=True):
    ys=[y*f for y in ys];cx*=f;t=warp(get(sh,c),cx,sc,ys,yd);s=skull.copy() if sk else E();s.alpha_composite(t)
    if side:
        x,y,r,mv=side;X=512+(x*f-cx)*sc;Y=float(np.interp(y*f,ys,yd));R=r*f*sc;q=np.array(t).astype(np.float32);q[...,3]*=np.clip((R-np.hypot(xx-X,yy-Y))/2,0,1)
        s.alpha_composite(Image.fromarray(q.astype(np.uint8)),(max(mv,0),0),(max(-mv,0),0));print(n,'똥머리',round(X+mv),round(Y),round(R))
    return s
def top(sh,c,sb,ys,band,wd):  # 정수리 큰 똥머리: 똥머리는 화면 위로 넘치지 않게 작게(sb), 머리통은 제 크기로
    y0=band-(ys[1]-ys[0])*f*sb;i=get(sh,c);Y=[y*f for y in ys];u=np.array(warp(i,155*f,sb,Y,[y0,band,415]));u[band+14:]=0;u=rim(u,yy<np.interp(dx,*wd));v=np.array(warp(i,155*f,.70,Y,[y0,band,415]));v[:150]=0;v[dx>lim]=0
    s=skull.copy();s.alpha_composite(Image.fromarray(v));s.alpha_composite(Image.fromarray(u));return s
save('h_bigbun',top('hair06',0,.67,[62,186,403],140,([0,48,56,63,70,78,90],[150,150,132,122,117,121,127])));save('h_ballerina',top('hair06',2,.62,[76,208,392],139,([0,20,40,55,70,78,88],[146,144,134,123,108,95,60])))
# 반묶음: 뒤통수의 똥머리를 앞에서 보이게 위로 올림
i=get('hair06',1);t=warp(i,155*f,.79,[55*f,130*f,408*f],[118,118+75*f*.79,600]);b=np.array(i).astype(np.float32);Y0,X0=np.mgrid[0:b.shape[0],0:b.shape[1]];b[...,3]*=np.clip((1-np.hypot((X0-155*f)/(43.5*f),(Y0-109*f)/(38.5*f)))*70/2,0,1)
u=aff(b.astype(np.uint8),(155*f,110*f),(512,93),.86,0);s=t.copy();s.alpha_composite(u);save('h_halfbun',s)
save('h_wavebuns',put('h_wavebuns','hair06',3,155,.79,[76,151,407],[118,118+75*f*.79,610],sk=False))
save('h_nicebun',put('h_nicebun','hair07',0,155,.80,[90,133,373],[60,126,415]))
save('h_rosebun',put('h_rosebun','hair07',1,143,.71,[110,353],[118,402],(222,300,50,30)))
save('h_softbun',put('h_softbun','hair07',2,165,.71,[98,342],[118,402],(92,305,50,-24)))
t=put('h_strandbun','hair07',3,147,.71,[45,283,420],[118,396,556],(225,238,50,26));k=(yy>388)&(xx<480);o=Image.fromarray(rim(np.array(t),k));save('h_strandbun_o',o);save('h_strandbun',t)
HN=[('h_nicebun','동그란 낮은 똥머리',1),('h_rosebun','땋은 꽃 똥머리',1),('h_softbun','느슨한 옆 똥머리',1),('h_strandbun','한 가닥 내린 옆 똥머리',1),('h_bigbun','폭신한 왕똥머리',1),('h_ballerina','발레리나 똥머리',1),('h_halfbun','반묶음 똥머리',0),('h_wavebuns','똥머리 두 개 긴 웨이브',0)]
for n,l,ti in HN: face([n,'body',n+'_o','front2' if ti else 'front']).save(G+n+'_full.webp',quality=88)
s=open(RT+'closet/index.html').read();i0=s.index('const META=')+11;i1=s.index(';\n',i0);s=s[:i0]+json.dumps(M,separators=(',',':'),ensure_ascii=False)+s[i1:]
if 'h_nicebun:' not in s:
    s=s.replace('const N={','const N={'+','.join("%s:'%s'"%z[:2] for z in HN)+',',1).replace('const HAIR={','const HAIR={'+','.join("%s:['%s','%s','%s']"%(n,n,n+'_o' if n=='h_strandbun' else '','front2' if ti else 'front') for n,_,ti in HN)+',',1)
    a="'h_topbun','h_midbun'].includes(k)";assert a in s;s=s.replace(a,"'h_topbun','h_midbun','h_nicebun','h_bigbun','h_ballerina'].includes(k)")
    s=s.replace("HATHAIR={","HATHAIR={h_halfbun:'h_long',h_wavebuns:'h_wave',",1)
    s=s.replace("'topbun midbun onebun lowbuns buns sidebuns'","'nicebun midbun rosebun onebun softbun strandbun topbun bigbun ballerina halfbun lowbuns buns sidebuns wavebuns'")
open(RT+'closet/index.html','w').write(s)
w=open(RT+'closet/sw.js').read();w=re.sub(r"const IMGS = \[.*?\];",lambda m:"const IMGS = "+json.dumps(sorted(f[:-5] for f in os.listdir(G) if f.endswith('.webp')))+";",w,flags=re.S);open(RT+'closet/sw.js','w').write(w)
