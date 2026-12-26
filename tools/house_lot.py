"""마을 광장 공사장을 다 지은 소미네 집으로 바꾸는 그림(집이 열리는 날부터 배경 위에 덮음).
실행: python3 tools/house_lot.py 폴더   (폴더에 originals 브랜치의 village/ 네 장과 building/build05.png)
만드는 것(play/img): lot_계절_d·n 공사장 자리를 덮는 조각, t_계절_house 고르면 환해질 집, roof_계절 지붕 모양(색은 앱이 입힘). play/lot.js: 자리(%)"""
import sys,os,json;D0=sys.argv[1]
T=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'village.py')).read();T=T[T.index('import sys'):T.index('B={}\n')].replace("os.path.dirname(os.path.abspath(__file__))","%r"%os.path.dirname(os.path.abspath(__file__)))
sys.argv=['x',os.path.abspath(D0)];exec(T)
CX,BY,WD=2068,1352,452                      # 집의 가운데 x, 바닥 y, 너비(2400 기준)
SITE=np.int32([(1764,1120),(1850,1040),(1852,990),(1965,985),(1985,1000),(2085,940),(2135,915),(2260,905),(2372,975),(2372,1075),(2300,1085),(2296,1130),(2396,1165),(2396,1250),(2290,1300),(2110,1412),(1975,1385),(1960,1330),(1840,1318),(1764,1262)])
Y0,Y1,X0,X1=850,1470,1660,2400;B={}
def px(v):return [round(v[0]/W*100,2),round(v[1]/H*100,2),round(v[2]/W*100,2),round(v[3]/H*100,2)]
for s in('spring','summer','autumn','winter'):
    a=np.array(Image.open(f'{D}/somi-village-{s}.png').convert('RGB'));u=a[Y0:Y1,X0:X1];m=np.zeros(u.shape[:2],np.uint8);cv2.fillPoly(m,[SITE-[X0,Y0]],255)
    # 옆집 색이 번지지 않게 옆집도 비우고 메움
    z=(u.shape[1]//4,u.shape[0]//4);mm=m.copy();[cv2.fillPoly(mm,[np.int32(P[k])-[X0,Y0]],255) for k in('mail','closet')];v=cv2.inpaint(cv2.resize(cv2.medianBlur(u,9),z,interpolation=cv2.INTER_AREA),cv2.dilate(cv2.resize(mm,z),np.ones((5,5),np.uint8)),5,cv2.INPAINT_TELEA);v=cv2.GaussianBlur(cv2.resize(v,(u.shape[1],u.shape[0]),interpolation=cv2.INTER_CUBIC),(0,0),14)
    r=np.random.RandomState(3);n=cv2.GaussianBlur(r.normal(0,1,m.shape),(0,0),9);n=n/n.std()*2.4+r.normal(0,1.8,m.shape);g=cv2.GaussianBlur(m,(0,0),5)[...,None]/255;a[Y0:Y1,X0:X1]=np.clip(u*(1-g)+(v+n[...,None])*g,0,255)
    c,al=cutout('build05',s=='winter');k=WD/c.shape[1];c=cv2.resize(c,None,fx=k,fy=k,interpolation=cv2.INTER_CUBIC);al=cv2.resize(al,(c.shape[1],c.shape[0]),interpolation=cv2.INTER_CUBIC);x,y=CX-WD//2,BY-c.shape[0];h,w=c.shape[:2]
    # 지붕: 회색이고 위쪽인 곳. 밝게 해 두면 앱이 곱한 색이 맑게 나옴
    f=c.astype(np.float32);sat=f.max(2)-f.min(2);lum=f.mean(2);rm=((sat<26)&(lum<226)&(al>100)).astype(np.uint8);rm[int(h*.42):]=0;rm=cv2.morphologyEx(rm,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8));q,l,st,_=cv2.connectedComponentsWithStats(rm);rm=np.isin(l,[j for j in range(1,q) if st[j,4]>260]).astype(np.uint8)
    for x0,x1,y0_,y1_ in[(.12,.32,.24,.5),(.77,.93,.27,.5),(.645,.77,0,.135 if s=='winter' else .118)]:rm[int(h*y0_):int(h*y1_),int(w*x0):int(w*x1)]=0 # 창문과 굴뚝
    if s!='winter':rm=cv2.morphologyEx(rm,cv2.MORPH_CLOSE,np.ones((17,17),np.uint8))*(np.arange(h)[:,None]>h*.118).astype(np.uint8)|rm
    ra=cv2.GaussianBlur(rm*255,(0,0),1.1);t=ra[...,None]/255;c=(f*(1-t)+np.clip(f+(236-lum[rm>0].mean() if rm.any() else 0),0,255)*t).astype(np.uint8)
    sh=np.zeros((H,W),np.uint8);sh[y:y+h,x:x+w]=al;sh[:BY-190]=0;d=cv2.GaussianBlur(np.roll(np.roll(sh,14,0),12,1),(0,0),13).astype(np.float32)/255*.34;a=(a*(1-d[...,None]*(1-np.float32([.42,.46,.66])))).astype(np.uint8)
    o=a[y:y+h,x:x+w];g=al[...,None]/255;o[:]=(o*(1-g)+c*g).astype(np.uint8)
    WIN[:]=[(int(x+p*w),int(y+q_*h),int(r1*w),int(r2*h)) for p,q_,r1,r2 in[(.215,.40,.045,.055),(.565,.49,.045,.045),(.565,.72,.075,.055),(.845,.385,.035,.045),(.835,.72,.035,.06)]]
    lot=lambda im,f:Image.fromarray(np.dstack([im[Y0:Y1,X0:X1],np.clip(cv2.GaussianBlur(cv2.dilate(m,np.ones((61,61),np.uint8)),(0,0),9),0,255)])).resize((592,496),1).save('play/img/'+f,quality=86,method=6)
    lot(a,f'lot_{s}_d.webp');lot(night(a,s=='winter'),f'lot_{s}_n.webp')
    p=8;big=lambda im:cv2.copyMakeBorder(im,p,p,p,p,cv2.BORDER_CONSTANT);C=c.astype(np.float32);G_=C.mean(2,keepdims=True);C=np.clip((G_+(C-G_)*1.25)*1.03,0,255).astype(np.uint8)
    sz=(round((w+2*p)*.8),round((h+2*p)*.8));Image.fromarray(np.dstack([big(C),big(al)])).resize(sz,1).save(f'play/img/t_{s}_house.webp',quality=86,method=6);R=np.zeros((h+2*p,w+2*p,4),np.uint8);R[...,3]=big(ra);Image.fromarray(R).resize(sz,1).save(f'play/img/roof_{s}.webp',quality=80,method=6)
    B[s]=px((x-p,y-p,w+2*p,h+2*p))
open('play/lot.js','w').write('// tools/house_lot.py가 만듦: 다 지은 소미네 집의 자리(%)와 공사장을 덮는 조각의 자리\nconst BOX4='+json.dumps(B,separators=(',',':'))+',LOTBOX='+json.dumps(px((X0,Y0,X1-X0,Y1-Y0)))+';\n')
print(B)
