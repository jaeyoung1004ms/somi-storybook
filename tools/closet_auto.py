#!/usr/bin/env python3
"""옷 그림을 재서 인형에 저절로 맞춰 넣기 (저장소 맨 위에서 실행). 좌표를 눈으로 재지 않아도 됨.
사용: python3 tools/closet_auto.py /tmp/up/그림.png "d_이름:한글" "t_이름:한글" "s_이름:한글" "f_이름:한글"   (왼쪽 위, 오른쪽 위, 왼쪽 아래, 오른쪽 아래. 건너뛸 칸은 -)
 한글 뒤에 고칠 값: ;ye=소매끝 ;waist=허리 ;neck=앞목선 ;hem=인형에서 밑단 ;x=--dye 0,20 --season summer   (앞 셋은 그림의 y좌표)
 끝나면 /tmp/auto.jpg에 입힌 모습이 나옴. d 한 벌, t 상의, o 여민 겉옷, s 치마·바지, f 신발. 모자·가방은 closet_fit.py add, 가구는 closet_intake.py."""
import sys,os,re,subprocess,numpy as np,cv2
A=sys.argv[1:];sys.argv=sys.argv[:1];sys.path.insert(0,'tools')
src=open('tools/closet_warp5.py').read();exec(src[:src.index("I1='/tmp/up/idol01.png'")].replace('os.path.abspath(__file__)','os.path.abspath("tools/x")'))
def mask(a,b):
    x0,y0,x1,y1=b;m=np.zeros(a.shape[:2],np.uint8);c=a[y0:y1,x0:x1].astype(int);bg=((c.min(-1)>238)&(c.max(-1)-c.min(-1)<12)).astype(np.uint8);bg=cv2.copyMakeBorder(bg,1,1,1,1,cv2.BORDER_CONSTANT,value=1);l=cv2.connectedComponents(bg,connectivity=4)[1];k=(l!=l[0,0])[1:-1,1:-1].astype(np.uint8)
    n,l,st,_=cv2.connectedComponentsWithStats(k)
    for j in range(1,n):
        if st[j,4]<400:k[l==j]=0
    m[y0:y1,x0:x1]=k;return m
def runs(r):d=np.flatnonzero(np.diff(np.concatenate([[0],r,[0]])));return [(p,q) for p,q in zip(d[::2],d[1::2]) if q-p>3]
def split(m):   # 이웃 칸으로 넘어온 그림까지 생각해 네 덩어리로
    n,l,st,ce=cv2.connectedComponentsWithStats(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((25,25),np.uint8)));B=[None]*4
    for j in range(1,n):
        if st[j,4]<3000:continue
        i=int(ce[j][0]>512)+2*int(ce[j][1]>768);x,y,w,h=st[j,:4];q=B[i];B[i]=(x,y,x+w,y+h) if q is None else (min(q[0],x),min(q[1],y),max(q[2],x+w),max(q[3],y+h))
    return B
def neck(a,m,mid,top,ye,o):
    w=int((ye-top)*.75);xs=range(int(mid-w),int(mid+w));t={x:np.argmax(m[top:ye,x]) if m[top:ye,x].any() else 999 for x in xs};L=min((x for x in xs if x<mid-12),key=lambda x:(t[x],-x));R=min((x for x in xs if x>mid+12),key=lambda x:(t[x],x))
    g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY)[:,int(mid)-3:int(mid)+4].mean(1);y0=top+t[int(mid)];q=o.get('neck')
    if not q:
        q=y0+10
        while q<y0+90 and not(g[q]<g[q-6:q+7].max()-45 and g[q]<=g[q-2:q+3].min()+1):q+=1
        if q>=y0+88:q=y0+30
    return [E(L+7,R-7,top,q-2)]
def torso(k,nm,lb,f,a,b,m,o):
    x0,top,x1,bot=b;mid=(x0+x1)/2;H=bot-top;bk=None
    if nm[0]=='o':   # 열린 앞섶은 재는 동안만 메움. 가운데 위쪽 깃 안쪽은 목 뒤로
        c=int(mid);m=m.copy();col=m[top:bot,c];q=int(np.argmax(col)) if col.any() else H;e=q
        while e<H and col[e]:e+=1
        op=[]
        for y in range(top,bot):
            u=runs(m[y]);l=[z for z in u if z[1]<=c];g=[z for z in u if z[0]>c]
            if l and g and g[0][0]-l[-1][1]<(x1-x0)*.42:op.append((y,l[-1][1],g[0][0]));m[y,l[-1][1]:g[0][0]]=1
        w=[z for z in op if z[0]>=top+e+1][:1]
        bk=[[(w[0][1]+1,top-9),(w[0][1]+1,top+e+1),(w[0][2]-1,top+e+1),(w[0][2]-1,top-9)]] if w and e<H*.25 else []
    out=np.zeros(1536);body=np.zeros(1536);n3=[]
    for y in range(top,bot):
        r=runs(m[y])
        if not r:continue
        out[y]=(r[-1][1]-r[0][0])/2;c=[q for q in r if q[0]-4<=mid<=q[1]+4];body[y]=(c[0][1]-c[0][0])/2 if c else 0
        if len(r)>2 and c:n3.append(y)
    G=[]   # 소매는 처음으로 이어지는 틈까지만(아래 프릴 사이 틈은 뺌)
    for y in n3:
        if G and y-G[-1][-1]<=12:G[-1].append(y)
        else:G.append([y])
    n3=next((g for g in G if len(g)>H*.04),[])
    if n3:   # 밑단보다 긴 소매는 소매가 끝나는 줄까지
        e=n3[-1];bb=np.median([body[y] for y in n3])
        for y in range(e+1,bot):
            u=runs(m[y])
            if len(u)>1 and u[0][1]<mid-bb*.6 and u[-1][0]>mid+bb*.6:e=y
            elif y-e>40:break
        ye=o.get('ye') or e;z=[y for y in n3 if body[y]>20]
    else:   # 틈 없이 붙은 소매: 폭이 갑자기 줄어드는 줄
        ye=o.get('ye') or max(range(top+int(H*.15),bot-int(H*.12)),key=lambda y:out[y]-out[y+14])+4;z=list(range(min(bot-2,ye+16),min(bot-1,ye+50)))
    bh=float(np.median([body[y] for y in z[-60:]]));bh=bh if bh>40 else out[top+int(H*.4)]*.55
    so=max(out[max(top,ye-60):ye+1].max(),bh*1.4);near=[(r[-1][0]-r[0][1])/2 for y in z[-40:] for r in[runs(m[y])] if len(r)>2];si=float(np.median(near)) if near else bh*1.12;lng=(ye-top)/bh>2.5;yd=802 if lng else 403+(ye-top)/bh*97;yd=min(yd,802);wide=max(so+10,out.max()+2);K=[0,bh,max(si,bh+6),so,wide];e=(wide-so)
    Z=lambda b1,g1,s1,t=.92:[0,b1,g1,s1,s1+e*t];rows=[(top,403,Z(117,131,min(so*1.02,206)))]
    if k=='d':
        p=range(ye+max(4,int(H*.09)),min(bot,ye+int(H*.32)));wa=o.get('waist') or min(p,key=lambda y:body[y] if body[y]>30 else 9e9);wb=body[wa] or bh;s=247/(wa-top);hem=o.get('hem') or min(650+(bot-wa)*s*.92,1240);r=wb/bh;rows+=[(ye,min(yd,640),Z(104,115,183)),(wa,650,Z(109/r,109/r+14,198)),(bot,hem,Z(107,121,202))]
        if ye>wa:rows=[rows[0],rows[2],rows[1][:1]+(max(yd,700),)+rows[1][2:],rows[3]]
    else:
        hb=max((y for y in range(top,bot) if body[y]>30),default=bot);h=o.get('hem') or (802 if not lng else np.clip(403+(hb-top)*399/(ye-top),690,815));A1=(ye,yd,Z(112,150,226) if lng else Z(104,115,183));B1=(hb,h,Z(112,126 if not lng else 148,200 if not lng else 226));rows+=sorted([A1,B1]) if abs(ye-hb)>25 else [(max(ye,hb),802,Z(112,150,226))]
    print(nm,dict(ye=int(ye),몸반폭=round(bh),소매='긴' if lng else '짧은',rows=[(int(q[0]),round(float(q[1]))) for q in rows]));wear(nm,lb,f,b,mid,K,rows,o.get('x',''),neck(a,m,mid,top,ye,o) if bk is None else bk)
def lower(nm,lb,f,a,b,m,o):
    x0,top,x1,bot=b;w=runs(m[top+12]);ht=(w[-1][1]-w[0][0])/2;mid=(w[-1][1]+w[0][0])/2;mx=max((x1-x0)/2,ht+8);legs=runs(m[bot-14]);pants=len(legs)==2 and legs[1][0]-legs[0][1]>5
    if not pants:s=108/ht;hem=o.get('hem') or min(645+(bot-top)*s*.95,1240);K=[0,ht,mx];R=[(top,645,[0,108,mx*s]),(bot,hem,[0,106,mx*s*.98])]
    else:
        gi=(legs[1][0]-legs[0][1])/2;cr=next(y for y in range(top+30,bot) if len(runs(m[y]))>=2);lng=(bot-top)/ht>3.6;cr=min(cr,top+int((bot-top)*(.34 if lng else .7)));K=[0,gi,ht,mx];s=107/ht;R=[(top,645,[0,gi*s,107,mx*s]),(cr,850 if lng else 830,[0,12,105,min(mx*s,190)]),(bot,o.get('hem') or (1345 if lng else 915),[0,11,76 if lng else 105,min(mx*.67,155) if lng else min(mx*s*.86,170)])]
    print(nm,'바지' if pants else '치마',[(int(q[0]),round(float(q[1]))) for q in R]);wear(nm,lb,f,b,mid,K,R,o.get('x',''))
def shoes(nm,lb,f,a,b,m,o):
    x0,top,x1,bot=b;s=182/(x1-x0);h=(bot-top)*s;sy=s if not 205<h<262 else 205/(bot-top);s=s*(1.03 if h>=262 else 1);p=[];g=cv2.cvtColor(a,cv2.COLOR_BGR2GRAY);y=top+int((bot-top)*.07);mid=(x0+x1)/2
    for q in(0,1):
        r=[z for z in runs(m[y]) if (z[0]+z[1])/2<mid] if q==0 else [z for z in runs(m[y]) if (z[0]+z[1])/2>=mid]
        if not r:continue
        l,e=r[0][0],r[-1][1];c=(l+e)//2;v=g[:,c-3:c+4].mean(1);t=top+int(np.argmax(m[top:,c]));d=o.get('neck') or t+max(9,int((e-l)*.13))
        while d<t+int((e-l)*.42) and not(v[d]<v[d-6:d+7].max()-40 and v[d]<=v[d-2:d+3].min()+1):d+=1
        p.append(E(l+6,e-6,t+(d-t)*.45,d-2,2,int((d-t)*.45)+14))
    print(nm,'신발 배율',round(s,3),round(sy,3));item(nm,lb,f,b,f'--scale {s:.3f},{sy:.3f} '+o.get('x',''),p)
def main(f,L):
    a=cv2.imread(f);B=split(mask(a,(0,0,1024,1536)));N=[]
    for i,t in enumerate(L):
        if t=='-' or B[i] is None:continue
        h,*r=t.split(';');nm,lb=h.split(':');o={}
        for q in r:u,v=q.split('=',1);o[u]=v if u=='x' else int(v)
        x0,y0,x1,y1=B[i];b=(max(0,x0-3),max(0,y0-3),min(1024,x1+3),min(1536,y1+3));w=np.full_like(a,255);w[b[1]:b[3],b[0]:b[2]]=a[b[1]:b[3],b[0]:b[2]];g='/tmp/auto%d.png'%i;cv2.imwrite(g,w);m=mask(w,b);k=nm[0];c=(x0,y0,x1,y1)
        if k in'dto':torso('d' if k=='d' else 't',nm,lb,g,w,c,m,o)
        elif k=='s':lower(nm,lb,g,w,c,m,o)
        elif k=='f':shoes(nm,lb,g,w,c,m,o)
        N.append(nm)
    subprocess.run(['python3','tools/closet_fit.py','preview','/tmp/auto.jpg',*N],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);print('/tmp/auto.jpg')
main(A[0],A[1:]) if A else print(__doc__)
