// 팔 뼈대: 옷 입은 그림에서 두 팔(소매 포함)만 떼어 어깨·팔꿈치에서 굽힙니다. 모든 옷이 같은 자세라 뼈대 하나로 다 움직입니다.
// 좌표는 인형 그림(1024×1536). 왼쪽 팔 = 화면 왼쪽. 오른쪽은 좌우를 뒤집어 씁니다.
// 인형이 소품을 들고 움직이는 놀이와 눌렀을 때의 반응. 지금은 꺼 둠(동작이 뻣뻣해서). true로 바꾸면 다시 켜짐.
const ACT=false;
const RIG=(()=>{
const SH=[408,478],EL=[356,668],GR=[290,857],dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),LU=dist(SH,EL),LF=dist(EL,GR),A0=Math.atan2(EL[1]-SH[1],EL[0]-SH[0]),A1=Math.atan2(GR[1]-EL[1],GR[0]-EL[0]);
const TOPS=[[440,425],[425,470],[414,540]],BODY=[...TOPS,[414,600],[412,640],[408,680],[390,720],[375,760],[362,800],[356,850],[340,920]],CLOTH=[[404,600],[394,650],[384,690],[376,720],[363,760],[350,800],[346,835],[341,870],[336,905]],LONG=['d_knit'],CAPE=['o_checkcape','o_cape','o_starcape'],Q=.62;
// things she can hold: height, the point that is held (parts of the picture), and how she holds it at time t (p = 1 while playing)
const s=Math.sin,lerp=(a,b,t)=>a+(b-a)*t,PROP={
y_uke:{h:540,at:[.5,.7],z:'mid',pose:(t,p)=>({L:[462+s(t*13)*6*p,742+s(t*13)*42*p],R:[628,676+s(t*3)*5*p],x:468,y:752,r:1.02+s(t*3)*.02*p,f:p?'x_happy':''})},
y_mic:{h:215,at:[.5,.66],z:'mid',pose:(t,p)=>({L:p>.5?[244+s(t*4)*20,730+s(t*4)*26,326,646]:null,R:[596,lerp(566,474,p)+s(t*4)*6*p,352,672],x:592,y:lerp(558,466,p)+s(t*4)*6*p,r:-.5,f:p>.5&&s(t*7)>-.2?'x_smile':p?'x_happy':''})},
y_wand:{h:330,at:[.5,.82],z:'mid',pose:(t,p)=>({R:[738+s(t*4.5)*46*p,548-Math.abs(s(t*2.2))*70*p,344,668],x:738+s(t*4.5)*46*p,y:548-Math.abs(s(t*2.2))*70*p,r:.22+s(t*4.5)*.55*p,f:p?'x_wink':''})},
y_umbrella:{h:780,at:[.6,.79],flip:1,z:'back',pose:(t,p)=>({R:[724,520+s(t*3)*8*p,346,668],x:724,y:516+s(t*3)*8*p,r:s(t*2)*.05*(p+.25),f:p?'x_smile':''})},
y_bouquet:{h:370,at:[.5,.74],z:'mid',pose:(t,p)=>({L:[478,772-60*p],R:[546,772-60*p],x:512,y:764-(60+s(t*3)*14)*p,r:s(t*2.4)*.07*p,f:p?'x_happy':''})},
y_bunny:{h:350,at:[.5,.72],z:'mid',pose:(t,p)=>({L:[446+s(t*2.6)*16*p,716],R:[578+s(t*2.6)*16*p,716],x:512+s(t*2.6)*18*p,y:716,r:s(t*2.6)*.1*p,f:p?'x_happy':''})},
y_mirror:{h:310,at:[.5,.84],z:'mid',pose:(t,p)=>({L:p>.5?[366+s(t*5)*8,372+s(t*5)*10,322,600]:null,R:[752,512-14*p,340,668],x:752,y:506-14*p,r:.2+s(t*2)*.05*p,f:p>.5?(s(t*2)>0?'x_wink':'x_smile'):''})},
y_camera:{h:215,at:[.42,.55],z:'mid',pose:(t,p)=>{const y=lerp(640,300,p),e=p>.4?[352,600]:[];return{L:[432,y+34,...e],R:[592,y+34,...e],x:512,y,r:s(t*2)*.03*p,f:p?'x_smile':''}}}};
const poly=(c,P,m)=>{c.beginPath();P.forEach(([x,y])=>c.lineTo(m?1024-x:x,y));c.closePath();c.fill()};
const masks={};
// where the arm ends and the body begins: a line down the gap, measured for each piece of clothing (META.arm)
function edge(n){if(n==='body'||n==='skin')return BODY;if(n[0]==='d'&&!LONG.includes(n))return[...TOPS,[404,600],...BODY.filter(p=>p[1]>=640)];const G=(META.arm||{})[n];if(!G)return[...TOPS,...CLOTH];const g=G.map(([y,x])=>[x,y]),a=g[0][1],b=g[g.length-1][1],last=g[g.length-1][0]-CLOTH.reduce((q,p)=>Math.abs(p[1]-b)<Math.abs(q[1]-b)?p:q)[0];return[...TOPS,...CLOTH.filter(p=>p[1]<a-15),...g,...CLOTH.filter(p=>p[1]>b+15).map(p=>[p[0]+last,p[1]])]}
function mask(n){if(masks[n])return masks[n];const short=n[0]==='d'&&!LONG.includes(n),end=short?650:n==='body'||n==='skin'?930:905,mk=from=>{const e=document.createElement('canvas');e.width=1024;e.height=1536;const c=e.getContext('2d'),P=edge(n).filter(p=>p[1]>=from&&p[1]<=end);P.unshift([P[0][0],from]);P.push([P[P.length-1][0],end]);for(const m of[0,1])poly(c,[...P,[90,end],[90,from]],m);return e};const inn=mk(425),q=inn.getContext('2d');q.globalCompositeOperation='source-over';q.clearRect(0,0,1024,1536);const E=edge(n);poly(q,[[E[0][0],425],...E,[E[E.length-1][0],930],[1024-E[E.length-1][0],930],...E.map(([x,y])=>[1024-x,y]).reverse(),[1024-E[0][0],425]]);return masks[n]={arm:mk(425),cut:mk(500),inn}}
const mkc=q=>{const e=document.createElement('canvas');e.width=1024*q;e.height=(1536+UP)*q;const c=e.getContext('2d');c.imageSmoothingQuality='high';c.scale(q,q);c.translate(0,UP);return[e,c]};
let sc=null;const store=new Map;
// split one outfit into body, arms and what lies in front (hair, glasses, hats)
function parts(o,q){const key=q+JSON.stringify({...o,y:'',j:'',q:0,bg:0});if(store.has(key))return store.get(key);const[T,tq]=mkc(q),[A,aq]=mkc(q),[F,fq]=mkc(q);
  if(!sc){const e=document.createElement('canvas');e.width=1024;e.height=1536;sc=[e,e.getContext('2d')]}
  coat=o.k||{};shoe=o.f;const tk=tucked(o),up=tk||BIB.includes(o.s),low=o.s||!o.d&&'s_pajama',w=[o.l,o.f,o.d,!up&&low,o.t||!o.d&&'t_pajama',up&&low,o.o].filter(Boolean),cl=n=>META.clip[n],hr=HAIR[o.h];
  const put=(k,clips)=>{const n=k.replace(/_b$/,''),z=n[0];if(!META.pos[k])return;if(!(n==='body'||n==='skin'||'dto'.includes(z))||CAPE.includes(n)){layer(tq,k,clips);return}
    const M=mask(n),c=sc[1];if(z!=='b'&&n!=='skin'){c.globalCompositeOperation='source-over';c.clearRect(0,0,1024,1536);layer(c,k,clips);c.globalCompositeOperation='destination-in';c.drawImage(M.inn,0,0);aq.globalCompositeOperation='destination-out';aq.drawImage(sc[0],0,0);aq.globalCompositeOperation='source-over'}for(const[dst,m,op]of[[aq,M.arm,'destination-in'],[tq,M.cut,'destination-out']]){c.globalCompositeOperation='source-over';c.clearRect(0,0,1024,1536);layer(c,k,clips);c.globalCompositeOperation=op;c.drawImage(m,0,0);dst.drawImage(sc[0],0,0)}};
  if(UNDER.includes(o.a))layer(tq,o.a+'_b',[]);bunRing(tq,o,hr[0],0);backHair(tq,hr[0],o);bunRing(tq,o,hr[0],1);w.forEach(n=>put(n+'_b',[]));for(const n of[o.a,o.m])if(n&&!UNDER.includes(n))layer(tq,n+'_b',[]);put('body',w.filter(cl));layer(tq,o.x,[]);if([o.d,o.t].some(n=>BARE.includes(n)))put('skin',o.o?[o.o]:[]);
  waist=tk?o.s:'';w.forEach(n=>put(n,o.o&&n!==o.o&&n[0]!=='s'?[o.o]:[]));waist='';for(const n of[o.b,o.n,o.m,o.w])if(n)layer(tq,n,[]);
  hair(fq,hr[1],o.c);const over=['g_heart','g_star','g_sky','g_rainbowheart'].includes(o.g);if(o.g&&!over)layer(fq,o.g,[]);hair(fq,fringe(o),o.c);bunRing(fq,o,hr[0],2);for(const n of[over&&o.g,o.e,o.a,!RINGS.includes(o.p)&&o.p])if(n)layer(fq,n,[]);
  const r={T,A,F,q};if(store.size>5)store.delete(store.keys().next().value);store.set(key,r);return r}
const sm=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
// elbow for a wanted hand position (left-arm coordinates); the elbow goes out and down
function bend(h){const d=Math.max(48,Math.min(LU+LF-3,dist(SH,h))),a=Math.atan2(h[1]-SH[1],h[0]-SH[0]),b=Math.acos(Math.max(-1,Math.min(1,(LU*LU+d*d-LF*LF)/(2*LU*d))));let best=null;
  for(const g of[b,-b]){const u=a+g,e=[SH[0]+Math.cos(u)*LU,SH[1]+Math.sin(u)*LU],v=-e[0]+e[1]*.8;if(!best||v>best[0])best=[v,u,e]}const e=best[2],H=[SH[0]+Math.cos(a)*d,SH[1]+Math.sin(a)*d];return[best[1],Math.atan2(H[1]-e[1],H[0]-e[0]),H]}
const via=(h,e)=>[Math.atan2(e[1]-SH[1],e[0]-SH[0]),Math.atan2(h[1]-e[1],h[0]-e[0]),h];
const near=(a,b)=>{while(a-b>Math.PI)a-=2*Math.PI;while(a-b<-Math.PI)a+=2*Math.PI;return a},STEP=17,FROM=-60,TO=LU+LF+74;
function rows(u,f,H){u=near(u,A0);f=near(f,u);const L=[];for(let v=FROM;v<=TO;v+=Math.abs(v-LU)<66?6:STEP){const k=sm((v-LU+62)/124),turn=sm((v+60)/90);L.push({v,r:lerp(A0,near(A1,A0),k),a:lerp(lerp(A0,u,turn),f,k)})}
  const walk=(g)=>{let i0=L.findIndex(z=>z.v>=0),p=[...SH],P=[];const s0=L[i0].v;p=[SH[0]+Math.cos(L[i0][g])*s0,SH[1]+Math.sin(L[i0][g])*s0];P[i0]=p;for(let i=i0+1;i<L.length;i++){const m=(L[i][g]+L[i-1][g])/2;const D=L[i].v-L[i-1].v;P[i]=p=[p[0]+Math.cos(m)*D,p[1]+Math.sin(m)*D]}p=P[i0];for(let i=i0-1;i>=0;i--){const m=(L[i][g]+L[i+1][g])/2;const D=L[i+1].v-L[i].v;P[i]=p=[p[0]-Math.cos(m)*D,p[1]-Math.sin(m)*D]}return P};
  const R=walk('r'),D=walk('a');for(const[P,g,want]of[[R,'r',GR],[D,'a',H]]){const at=L.findIndex(z=>z.v>=LU+LF),dx=want[0]-P[at][0],dy=want[1]-P[at][1];P.forEach((p,i)=>{const w=sm((L[i].v-LU*.4)/(LU*.6+LF*.6));p[0]+=dx*w;p[1]+=dy*w})}
  return L.map((z,i)=>{const wi=z.v<40?lerp(46,70,Math.max(0,z.v+60)/100):78,wo=z.v<LU?92:lerp(92,112,sm((z.v-LU)/90)),e=(P,a,w)=>[P[i][0]-Math.sin(a)*w,P[i][1]+Math.cos(a)*w];return{v:z.v,s:[e(R,z.r,wo),e(R,z.r,-wi)],d:[e(D,z.a,wo),e(D,z.a,-wi)]}})}
function tri(c,img,q,S,D){const[[x0,y0],[x1,y1],[x2,y2]]=S,[[X0,Y0],[X1,Y1],[X2,Y2]]=D,den=x0*(y1-y2)+x1*(y2-y0)+x2*(y0-y1);if(!den)return;const f=(a,b,e)=>[(a*(y1-y2)+b*(y2-y0)+e*(y0-y1))/den,(a*(x2-x1)+b*(x0-x2)+e*(x1-x0))/den,(a*(x1*y2-x2*y1)+b*(x2*y0-x0*y2)+e*(x0*y1-x1*y0))/den],[a,b,e]=f(X0,X1,X2),[a2,b2,e2]=f(Y0,Y1,Y2),la=Math.hypot(X1-X2,Y1-Y2),lb=Math.hypot(X0-X2,Y0-Y2),lc=Math.hypot(X0-X1,Y0-Y1),pe=la+lb+lc,ar=Math.abs((X1-X0)*(Y2-Y0)-(X2-X0)*(Y1-Y0));if(ar<1)return;const gx=(la*X0+lb*X1+lc*X2)/pe,gy=(la*Y0+lb*Y1+lc*Y2)/pe,g=Math.min(3,1+1.1*pe/ar);
  c.save();c.beginPath();for(const[X,Y]of D)c.lineTo(gx+(X-gx)*g,gy+(Y-gy)*g);c.closePath();c.clip();c.transform(a,a2,b,b2,e,e2);
  const lx=Math.max(0,Math.min(x0,x1,x2)-16),ly=Math.max(-UP,Math.min(y0,y1,y2)-16),hx=Math.min(1024,Math.max(x0,x1,x2)+16),hy=Math.min(1536,Math.max(y0,y1,y2)+16);if(hx>lx&&hy>ly)c.drawImage(img,lx*q,(ly+UP)*q,(hx-lx)*q,(hy-ly)*q,lx,ly,hx-lx,hy-ly);c.restore()}
function strip(c,p,side,G,lo,hi){if(!G)return;c.save();for(let i=0;i<G.length-1;i++){if(G[i].v<lo||G[i].v>=hi)continue;const a=G[i],b=G[i+1],m=([x,y])=>side?[1024-x,y]:[x,y],s4=[a.s[0],a.s[1],b.s[1],b.s[0]].map(m),d4=[a.d[0],a.d[1],b.d[1],b.d[0]].map(m);tri(c,p.A,p.q,[s4[0],s4[1],s4[2]],[d4[0],d4[1],d4[2]]);tri(c,p.A,p.q,[s4[0],s4[2],s4[3]],[d4[0],d4[2],d4[3]])}c.restore()}
function thing(c,n,z){const i=I[n],P=PROP[n];if(!i)return;const h=P.h,w=h*i.width/i.height;c.save();c.translate(z.x,z.y);c.rotate(z.r);if(P.flip)c.scale(-1,1);c.drawImage(i,-w*(P.flip?1-P.at[0]:P.at[0]),-h*P.at[1],w,h);c.restore()}
function wings(c,n,flap){const i=I[n],p=META.pos[n];if(!i||!p)return;c.save();c.translate(512,0);c.scale(1-flap,1+flap*.12);c.drawImage(i,p[0]-512,p[1]);c.restore()}
// draw her in doll coordinates. body(img) lets the play room shorten the legs when she sits
function draw(c,o,n,t,play,{q=1,flap=0,body}={}){body=body||((c,i)=>c.drawImage(i,0,-UP,1024,1536+UP));if(o.j)wings(c,o.j,flap);
  const P=PROP[n],z=P.pose(t,play),p=parts(z.f&&!o.keepFace?{...o,x:z.f}:o,q),cape=CAPE.includes(o.o),arm=(h,m)=>{const g=h?(m?[1024-h[0],h[1]]:h):GR,b=h?h[2]?via(g,[h[2],h[3]]):bend(g):[A0,A1,GR];return rows(...b)},L=arm(z.L,0),R=arm(z.R,1);
  if(P.z==='back')thing(c,n,z);body(c,p.T);if(!cape){strip(c,p,0,L,-99,LU+12);strip(c,p,1,R,-99,LU+12)}body(c,p.F);if(P.z==='mid')thing(c,n,z);const lo=cape?LU+40:LU-2;strip(c,p,0,L,lo,999);strip(c,p,1,R,lo,999);return z}
return{draw,edge,CAPE,LONG,PROP,wings,Q,clear:()=>store.clear()}})();
