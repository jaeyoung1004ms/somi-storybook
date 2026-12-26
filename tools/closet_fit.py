#!/usr/bin/env python3
"""소미의 옷장: 옷·모자·소품을 인형에 맞춰 넣는 도구 (저장소 맨 위에서 실행)

  넣기      python3 tools/closet_fit.py add t_new "새 티셔츠" 그림.png --cell 1 --scale 1.1
  고치기    python3 tools/closet_fit.py move a_new --dx 3 --dy -5 --scale 0.95
  미리보기  python3 tools/closet_fit.py preview 결과.png t_new+s_jean a_new+h_bob     (한 벌에 여러 이름은 +로)

add 선택: --cell 1~4   2x2로 그린 그림의 칸(왼쪽 위부터). 안 쓰면 그림 전체
          --at x,y     인형(1024x1536)에서 기준점이 놓일 곳. --anchor x,y 는 그림에서의 기준점(기본: 칸 안 물건의 위쪽 가운데, 모자는 아래쪽 가운데)
          --scale s 또는 sx,sy    --rot 도    --holes n(이보다 큰 흰 틈을 뚫음, 예 60)
          --behind "x,y x,y ..."  몸 뒤로 보낼 부분을 그림 좌표로(목둘레 안쪽, 후드 안쪽 등). 여러 번 쓸 수 있음
          --band       머리띠: 머리 윤곽에 맞춰 휘고 끝을 숨기고 그림자를 넣음
          --cover      머리를 덮는 모자(묶은 머리 윗부분을 모자 속으로 숨김)    --hand 손에 드는 가방
          --season summer|winter    --dye H,범위 또는 all (색 바꾸기)
인형 기준점: 목 512,402 / 허리 512,655 / 발바닥 512,1463 / 모자 챙이나 접단 512,222 / 머리띠 꼭대기 512,136 / 왼손 284,846
넣은 뒤 index.html(META, N, SEASON, DY)과 sw.js(IMGS, VERSION)를 스스로 고친다. 미리보기로 한 번 확인하고 올릴 것."""
import argparse, json, os, re, subprocess, sys, threading, http.server, functools
import numpy as np, cv2
from PIL import Image, ImageChops, ImageDraw
R='closet/'; IMG=R+'img/'
# 종류별 기본: 놓을 곳, 크기
AT=dict(d=(512,402,1.1),t=(512,402,1.1),o=(512,400,1.15),s=(512,655,.95),f=(512,1463,.7),a=(512,222,.77),p=(512,136,.65),g=(512,291,.44),n=(512,397,.29),m=(512,391,.58),b=(284,846,.5),l=(512,1456,.6),j=(512,560,1.75),e=(512,322,.2),h=(512,119,1),w=(705,800,.12))
def read():
    s=open(R+'index.html').read(); a=s.index('const META=')+11; b=s.index(';\n',a); return s,a,b,json.loads(s[a:b])
def cut(im,box,holes=0):
    x0,y0,x1,y1=box; a=np.array(im.convert('RGB')).astype(np.float32)[y0:y1,x0:x1]; lo=a.min(-1); sat=a.max(-1)-lo; lum=a.mean(-1)
    bg=((lo>243)&(sat<9)).astype(np.uint8); n,lb,st,_=cv2.connectedComponentsWithStats(bg,connectivity=4)
    edge=set(lb[0])|set(lb[-1])|set(lb[:,0])|set(lb[:,-1]); ok=[j for j in range(1,n) if j in edge or (holes and st[j,4]>=holes)]
    B=np.isin(lb,ok).astype(np.uint8); d=cv2.distanceTransform(1-B,cv2.DIST_L2,5)
    al=np.ones(lum.shape,np.float32); e=d<=2.3; al[e]=np.clip((252-lum[e])/80,0,1); al[B>0]=0
    n,lb,st,_=cv2.connectedComponentsWithStats((al>.15).astype(np.uint8)); al[np.isin(lb,[j for j in range(1,n) if st[j,4]<45])]=0
    q=np.maximum(al,.08)[...,None]; rgb=np.clip((a-253*(1-q))/q,0,255)
    return Image.fromarray(np.dstack([rgb,al*255]).round().astype(np.uint8))
def poly(im,box,pts):
    m=Image.new('L',(im.width*4,im.height*4),0); ImageDraw.Draw(m).polygon([((x-box[0])*4,(y-box[1])*4) for x,y in pts],fill=255); return m.resize(im.size,Image.LANCZOS)
def mul(im,m): o=im.copy(); o.putalpha(ImageChops.multiply(im.getchannel('A'),m)); return o
def clipof(im,p):
    al=np.array(im)[...,3]>128; ys=np.where(al.any(1))[0]; l=np.array([np.where(r)[0].min() if r.any() else 9999 for r in al]); lim=int(np.argmin(l)); out=[]
    for y in range(int(ys[0])+6,lim-4,8):
        x=np.where(al[y])[0]
        if len(x): out.append([y+p[1],int(x.min())+2+p[0],int(x.max())-2+p[0]])
    return out
def put(im,box,anchor,at,sx,sy,rot=0):
    ax,ay=anchor[0]-box[0],anchor[1]-box[1]
    if rot:
        P=max(im.size)*2; t=Image.new('RGBA',(P,P)); t.paste(im,(round(P/2-ax),round(P/2-ay))); im=t.convert('RGBa').rotate(rot,Image.BICUBIC).convert('RGBA'); ax=ay=P/2
    r=im.convert('RGBa').resize((round(im.width*sx),round(im.height*sy)),Image.LANCZOS).convert('RGBA'); q=r.getbbox(); return r.crop(q),(round(at[0]-ax*sx)+q[0],round(at[1]-ay*sy)+q[1])
def canvas(i,p): t=Image.new('RGBA',(1024,1536)); t.paste(i,(int(p[0]),int(p[1]))); return t
def band(i,p,M,c=138,sq=.74,ys=182,ye=231,mg=4):
    """머리띠를 머리 윤곽에 맞춤: c 꼭대기 줄, sq 아래쪽을 납작하게, ys~ye 양 끝이 숨는 줄"""
    def lay(ns):
        d=np.zeros((1536,1024),np.uint8)
        for n in ns: d=np.maximum(d,np.array(canvas(Image.open(IMG+n+'.webp').convert('RGBA'),M['pos'][n]))[...,3])
        return d
    sm=lambda v:np.convolve(np.pad(v,9,'edge'),np.ones(19)/19,'valid'); Y=range(120,330); L=[];Q=[]
    for ns in (['h_bob','front'],['back','front'],['h_braid','h_braid_o','front']):
        d=lay(ns)>120; L.append([np.where(d[y,:512])[0].min() if d[y,:512].any() else 512 for y in Y]); Q.append([np.where(d[y,512:])[0].max()+512 if d[y,512:].any() else 512 for y in Y])
    XL,XR=sm(np.max(L,0)),sm(np.min(Q,0)); at=lambda V,y:np.interp(y,np.arange(120,330),V); head=lay(['h_bob','front'])
    a=np.array(canvas(i,p)).astype(np.float32); a[...,:3]*=a[...,3:]/255; y=np.arange(1536,dtype=np.float32); X=np.arange(1024,dtype=np.float32); src=np.where(y<c,y,c+(y-c)/sq).astype(np.float32)
    o=cv2.remap(a,X[None].repeat(1536,0),src[:,None].repeat(1024,1),cv2.INTER_LINEAR); FS=[]
    for s,V in((-1,XL),(1,XR)):
        f=[]
        for r in range(ys,ye):
            h=np.where(o[r,:,3]>110)[0]; h=h[h<512] if s<0 else h[h>512]; w=abs((h.max() if s>0 else h.min())-512) if len(h) else 0; f.append((abs(at(V,r)-512)+mg*(1-(r-ys)/(ye-ys))**.8)/w if w>40 else np.nan)
        f=np.array(f); g=np.isfinite(f)
        if not g.any(): sys.exit('머리띠 끝을 못 찾았어요. --at 이나 --scale 을 조금 바꿔 보세요.')
        f=np.clip(sm(np.interp(np.arange(len(f)),np.where(g)[0],f[g])),.8,1.45); FS.append(np.concatenate([np.full(ys,f[0]),f,np.full(1536-ye,f[-1])]))
    mx=np.stack([512+(X-512)/np.where(X<512,FS[0][r],FS[1][r]) for r in range(1536)]).astype(np.float32); o=cv2.remap(o,mx,y[:,None].repeat(1024,1),cv2.INTER_LINEAR)
    d=np.where(X[None]<512,512-at(XL,y)[:,None],at(XR,y)[:,None]-512)-np.abs(X[None]-512); t=np.clip((y-(ye-34))/34,0,1)[:,None]; k=np.where(t>0,np.clip((26*(1-t)**.8-2-d)/1.5,0,1),1); k=np.where(y[:,None]>ye,0,k); o*=k[...,None]; o[...,:3]*=(1-.25*t)[...,None]
    al=o[...,3]/255; s=cv2.GaussianBlur(np.roll(al,7,0),(0,0),5)*.42; s[:c-14]=0; s=s*(cv2.erode(head,np.ones((3,3)))/255.)*np.clip((255-y[:,None])/30,0,1)*np.clip((d-1)/4,0,1); q=al+s*(1-al)
    rgb=(o[...,:3]+np.array([38,26,34])*(s*(1-al))[...,None])/np.maximum(q,1e-4)[...,None]; r=Image.fromarray(np.dstack([rgb,q*255]).clip(0,255).astype(np.uint8)); b=r.getchannel('A').point(lambda v:255*(v>5)).getbbox(); return r.crop(b),b[:2]
def armedge(n,i,p):
    """소매와 몸통 사이 틈(팔 뼈대용)"""
    D=[(600,404),(650,394),(690,384),(720,376),(760,363),(800,350),(835,346)]; b=np.array(i)[...,3]; G=[]
    for y in range(610,850,20):
        r=y-p[1]
        if not 0<=r<b.shape[0]: continue
        x=np.where(b[r,:max(0,512-p[0])]>60)[0]+p[0]; d=np.interp(y,*zip(*D)); c=[(int(x[j])+int(x[j+1]))//2 for j in np.where(np.diff(x)>1)[0]] if len(x) else []; c=[v for v in c if abs(v-d)<36]
        if c: G.append([y,min(c,key=lambda v:abs(v-d))])
    return G
def finish(edit):
    """index.html을 고치고 서비스 워커의 그림 목록과 버전을 맞춤"""
    s,a,b,M=read(); s2=edit(M,s[b:]); open(R+'index.html','w').write(s[:a]+json.dumps(M,separators=(',',':'),ensure_ascii=False)+s2)
    w=open(R+'sw.js').read(); w=re.sub(r"const IMGS = \[.*?\];","const IMGS = "+json.dumps(sorted(f[:-5] for f in os.listdir(IMG) if f.endswith('.webp')))+";",w,flags=re.S); v=int(re.search(r"closet-v(\d+)",w)[1])
    if not subprocess.run(['git','diff','--quiet','HEAD','--',R+'sw.js']).returncode: v+=1   # 올리기 전까지는 버전을 한 번만 올림
    open(R+'sw.js','w').write(re.sub(r"closet-v\d+",f"closet-v{v}",w)); print('sw closet-v%d'%v)
xy=lambda t:tuple(float(v) for v in t.split(','))
def add(q):
    k=q.name[0]
    if not re.fullmatch(r'[a-z]_[a-z_]+',q.name) or k not in AT: sys.exit('이름은 t_new처럼 종류 글자_영어 소문자')
    old=re.search(r'[{,]%s:\'([^\']*)\''%q.name,open(R+'index.html').read())
    if old and old[1]!=q.label: sys.exit('이미 있는 이름: %s(%s). 다른 이름을 쓸 것'%(q.name,old[1]))
    im=Image.open(q.sheet).convert('RGB'); W,H=im.size; box=(0,0,W,H)
    if q.cell: cx,cy=(q.cell-1)%2,(q.cell-1)//2; box=(cx*W//2,cy*H//2,(cx+1)*W//2,(cy+1)*H//2)
    i=cut(im,box,q.holes); bb=i.getbbox(); full=i.crop(bb); box=(box[0]+bb[0],box[1]+bb[1],box[0]+bb[2],box[1]+bb[3]); i=full
    x,y,sc=AT[k]; at=xy(q.at) if q.at else (x,y); sx,sy=(xy(q.scale)*2)[:2] if q.scale else (sc,sc); an=xy(q.anchor) if q.anchor else ((box[0]+box[2])/2,box[3] if k in 'afl' else (box[1]+box[3])/2 if k in 'gjw' else box[1]); _,_,_,M=read(); O={}
    if q.behind:
        m=Image.new('L',i.size,0)
        for t in q.behind: m=ImageChops.lighter(m,poly(i,box,[xy(v) for v in t.split()]))
        O[q.name+'_b']=put(mul(i,m),box,an,at,sx,sy,q.rot); i=mul(i,ImageChops.invert(m))
    O[q.name]=put(i,box,an,at,sx,sy,q.rot)
    if q.band: O[q.name]=band(*O[q.name],M)
    if k=='b' and q.hand: O[q.name+'_b']=O.pop(q.name)
    for n,(r,p) in O.items(): r.save(IMG+n+'.webp',quality=88,method=5); print(n,r.size,'위치',tuple(map(int,p)))
    if k in 'fhgapenmbxjlw': t=full.copy(); t.thumbnail((240,240)); t.save(IMG+q.name+'_full.webp',quality=88)
    def edit(M,s):
        for n,(r,p) in O.items(): M['pos'][n]=[int(p[0]),int(p[1])]
        if k in 'to' and q.name in O: M['clip'][q.name]=clipof(*[O[q.name][0],tuple(map(int,O[q.name][1]))])
        if q.name in O and (k in 'to'): M.setdefault('arm',{})[q.name]=armedge(q.name,O[q.name][0],tuple(map(int,O[q.name][1]))) or M.get('arm',{}).pop(q.name,None) or []
        if M.get('arm',{}).get(q.name)==[]: del M['arm'][q.name]
        if not re.search(r'\b'+q.name+r":'",s): s=s.replace('const N={',"const N={%s:'%s',"%(q.name,q.label.replace("'",'')),1)
        if q.season and q.name not in s[s.index('const SEASON={'):].split('\n')[0]: j=s.index(q.season+":'",s.index('const SEASON={'))+len(q.season)+2; s=s[:j]+q.name+' '+s[j:]
        if q.dye and not re.search(r'\b'+q.name+r":(\[|'all)",s): s=s.replace('DY={','DY={%s:%s,'%(q.name,"'all'" if q.dye=='all' else '['+q.dye+']'),1)
        if q.cover and "'"+q.name+"'" not in s[s.index('const COVER=['):].split(']')[0]: s=s.replace('const COVER=[',"const COVER=['%s',"%q.name,1)
        return s
    finish(edit)
def move(q):
    ns=[n for n in (q.name,q.name+'_b',q.name+'_h') if os.path.exists(IMG+n+'.webp')]
    if not ns: sys.exit('그런 그림이 없어요')
    def edit(M,s):
        c=(512,M['pos'][ns[0]][1])
        for n in ns:
            r=Image.open(IMG+n+'.webp').convert('RGBA'); x,y=M['pos'][n]
            if q.scale!=1: r=r.convert('RGBa').resize((round(r.width*q.scale),round(r.height*q.scale)),Image.LANCZOS).convert('RGBA'); r.save(IMG+n+'.webp',quality=90,method=5)
            M['pos'][n]=[round(c[0]+(x-c[0])*q.scale+q.dx),round(c[1]+(y-c[1])*q.scale+q.dy)]; print(n,M['pos'][n])
            if n in M['clip']: M['clip'][n]=clipof(r,tuple(M['pos'][n]))
        return s
    finish(edit)
def preview(q):
    from playwright.sync_api import sync_playwright
    H=functools.partial(type('Q',(http.server.SimpleHTTPRequestHandler,),dict(log_message=lambda *a:None)),directory='.'); srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),H); threading.Thread(target=srv.serve_forever,daemon=True).start()
    with sync_playwright() as p:
        ch='/usr/bin/google-chrome'; b=p.chromium.launch(args=['--no-sandbox'],**({'executable_path':ch} if os.path.exists(ch) else {})); W=min(4,len(q.looks))*490; g=b.new_page(viewport={'width':W,'height':((len(q.looks)+3)//4)*760}); bad=[]; g.on('response',lambda r:bad.append(r.url) if r.status==404 else None)
        g.goto(f'http://127.0.0.1:{srv.server_port}/closet/'); g.wait_for_function("Object.keys(I).length>=Object.keys(META.pos).length",timeout=20000)
        g.evaluate("""([L,face])=>{const e=document.createElement('canvas');e.width=innerWidth;e.height=innerHeight;e.style='position:fixed;inset:0;z-index:99;width:100%;height:100%';document.body.append(e);const c=e.getContext('2d');c.fillStyle='#cfe3ee';c.fillRect(0,0,e.width,e.height);c.imageSmoothingQuality='high';L.forEach((t,i)=>{const o={...clean({})};for(const n of t.split('+'))if(n)o[n[0]]=n;c.save();c.translate(i%4*490,(i/4|0)*760);c.beginPath();c.rect(0,0,488,758);c.clip();if(face){c.scale(1.6,1.6);c.translate(-359,30)}else{c.scale(.47,.47);c.translate(8,105)}c.drawImage(dress(o),0,-UP);c.restore()})}""",[q.looks,q.face]); g.screenshot(path='/tmp/_pv.png'); b.close(); im=Image.open('/tmp/_pv.png').convert('RGB'); im=im if q.big else im.resize((im.width//2,im.height//2),Image.LANCZOS); im.save(q.out,quality=88); print(q.out,'빠진 그림:',sorted(set(bad)) or '없음')
if __name__=='__main__':
    P=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter); S=P.add_subparsers(dest='cmd',required=True)
    a=S.add_parser('add'); [a.add_argument(n) for n in('name','label','sheet')]; a.add_argument('--cell',type=int); [a.add_argument('--'+n) for n in('at','anchor','scale','season','dye')]; a.add_argument('--rot',type=float,default=0); a.add_argument('--holes',type=int,default=0); a.add_argument('--behind',action='append'); a.add_argument('--band',action='store_true'); a.add_argument('--cover',action='store_true'); a.add_argument('--hand',action='store_true',help='손에 드는 가방(손 뒤로)')
    m=S.add_parser('move'); m.add_argument('name'); [m.add_argument('--'+n,type=float,default=d) for n,d in(('dx',0),('dy',0),('scale',1))]
    v=S.add_parser('preview'); v.add_argument('out'); v.add_argument('looks',nargs='+'); v.add_argument('--face',action='store_true',help='얼굴 가까이'); v.add_argument('--big',action='store_true',help='두 배 크기(기본은 작게)')
    q=P.parse_args(); globals()[q.cmd](q)
