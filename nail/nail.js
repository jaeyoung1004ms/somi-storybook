// 소미 네일 가게: 씻기 → 다듬기 → 색칠 → 장식 → 말리기 → 반지 → 완성. 차례대로 하면 되고, 아래 단추로 어디든 갈 수 있음
// 기록 somi-nail {h 두 손, s 지금 손, o 주문, al 앨범, ok 해낸 주문}. 손톱 {k 모양, l 길이, c 색, p 무늬, q 무늬 색, d 장식 [[이름,x,y,크기,각도]]}. 손톱 안 자리는 너비 100, 뿌리가 0
// 색은 COL, 무늬는 PAT, 장식은 CH, 주문은 OR에 뒤로 이어 적으면 늘어남. 그림은 tools/nail_make.py
const COL=[['red','빨강','#e2394a','red'],['pink','분홍','#f77fa6','pink'],['baby','연분홍','#fcc3d2','pink'],['coral','살구','#ff9478','orange'],['orange','주황','#ff9a3c','orange'],['yellow','노랑','#ffd84f','yellow'],['mint','민트','#7fd8bf','green'],['green','초록','#58ab6c','green'],['sky','하늘','#86cdf3','blue'],['blue','파랑','#4a78d8','blue'],['lav','연보라','#c0a4ec','purple'],['purple','보라','#8a57c6','purple'],['choco','초코','#875339','brown'],['white','하양','#fffdf8','white'],['gold','금색','#e3b34c','gold'],['black','까망','#46404f','black']];
// 반지 그림에서 가운데 장식만 오려 내는 테두리 (그림 너비 300 기준)
const CR=[[[97,52],[122,27],[178,27],[203,52],[150,121]],[[150,13],[180,22],[203,50],[198,90],[175,117],[125,117],[101,90],[96,50],[120,22]],[[91,38],[121,27],[150,11],[180,27],[210,38],[197,108],[103,108]],[[101,60],[102,20],[126,32],[150,29],[174,32],[198,20],[199,60],[211,80],[182,108],[150,116],[118,108],[89,80]]];
const PAT=[['','한 가지 색'],['glit','반짝이'],['dot','물방울'],['line','줄무늬'],['heart','하트'],['check','체크'],['french','손톱 끝'],['fade','스르르']],PC=['#ffffff',...COL.filter(c=>c[0]!=='white').map(c=>c[2])];
const CH=[['star','별'],['gem','보석 하트'],['daisy','꽃'],['ribbon','리본'],['berry','딸기'],['cat','고양이'],['rainbow','무지개'],['snow','눈꽃'],['pearl','진주'],['fly','나비'],['moon','달'],['cherry','체리']],RG=[['r0','하늘 보석 반지'],['r1','꽃 반지'],['r2','왕관 반지'],['r3','고양이 반지']];
// 손톱 [가운데 x, y, 너비, 길이, 기울기], 반지 자리 [가운데 x, y, 손가락 폭, 기울기](손 그림의 윤곽을 잰 값). 왼손 그림(1024x1320) 기준이고 오른손은 뒤집음. 새끼 → 엄지
const NA=[[194,587,61,73,-34],[349,434,69,83,-12],[510,367,72,86,-1],[677,427,70,84,12],[840,723,81,97,35]],RI=[[263,691,104,-34],[379,570,115,-12],[512,524,119,-1],[648,567,118,12],[779,810,136,35]],FN=['새끼손가락','넷째 손가락','가운뎃손가락','둘째 손가락','엄지손가락'];
// 주문 [번호, 이름, 그림, 바라는 것 [글, 맞는지]]
const cnt=(H,f)=>H.n.filter(f).length,hue=(H,...g)=>cnt(H,n=>g.includes((COL.find(c=>c[0]===n.c)||[])[3])),dec=(H,k)=>H.n.reduce((a,n)=>a+n.d.filter(d=>d[0]===k).length,0),pat=(H,...p)=>cnt(H,n=>n.c&&p.includes(n.p)),ring=(H,k)=>Object.values(H.r).includes(k);
const OR=[['berry','딸기 파티','berry',[['빨강이나 분홍 손톱 3개',H=>hue(H,'red','pink')>=3],['딸기 장식 2개',H=>dec(H,'berry')>=2],['물방울무늬 1개',H=>pat(H,'dot')>=1]]],
 ['snow','눈 오는 날','snow',[['하늘색이나 하얀색 손톱 3개',H=>hue(H,'blue','white')>=3],['눈꽃 장식 2개',H=>dec(H,'snow')>=2],['반짝이 손톱 1개',H=>pat(H,'glit')>=1]]],
 ['cat','고양이 카페','cat',[['고양이 장식 2개',H=>dec(H,'cat')>=2],['초코색 손톱 1개',H=>hue(H,'brown')>=1],['고양이 반지',H=>ring(H,'r3')]]],
 ['night','별이 빛나는 밤','moon',[['파란색이나 보라색 손톱 3개',H=>hue(H,'blue','purple')>=3],['달 장식 1개',H=>dec(H,'moon')>=1],['별 장식 2개',H=>dec(H,'star')>=2]]],
 ['garden','꽃밭 소풍','daisy',[['꽃 장식 2개',H=>dec(H,'daisy')>=2],['노랑이나 초록 손톱 2개',H=>hue(H,'yellow','green')>=2],['꽃 반지',H=>ring(H,'r1')]]],
 ['rain','비 갠 하늘','rainbow',[['다섯 손톱 모두 다른 색',H=>new Set(H.n.map(n=>n.c).filter(Boolean)).size>=5],['무지개 장식 1개',H=>dec(H,'rainbow')>=1]]],
 ['ball','공주님 무도회','gem',[['분홍색 손톱 3개',H=>hue(H,'pink')>=3],['보석 하트 2개',H=>dec(H,'gem')>=2],['왕관 반지',H=>ring(H,'r2')]]],
 ['sea','바닷속 나라','pearl',[['파랑이나 초록 손톱 3개',H=>hue(H,'blue','green')>=3],['진주 장식 3개',H=>dec(H,'pearl')>=3],['하늘 보석 반지',H=>ring(H,'r0')]]],
 ['fly','나비의 춤','fly',[['나비 장식 2개',H=>dec(H,'fly')>=2],['보라색 손톱 2개',H=>hue(H,'purple')>=2],['스르르 무늬 1개',H=>pat(H,'fade')>=1]]],
 ['cake','체리 케이크','cherry',[['하얀 손톱 2개',H=>hue(H,'white')>=2],['체리 장식 2개',H=>dec(H,'cherry')>=2],['줄무늬나 체크 1개',H=>pat(H,'line','check')>=1]]]];
const KEY='somi-nail',nail=()=>({k:'',l:0,c:'',p:'',q:'#ffffff',d:[]}),hand=()=>({n:NA.map(nail),r:{},w:0,y:0});
let S={h:[hand(),hand()],s:0,o:'',al:[],ok:[],...get(KEY,{})};
const save=()=>{if(!put(KEY,S))toast('저장할 자리가 모자라요. 앨범에서 하나를 지워 주세요')},H=()=>S.h[S.s],order=()=>OR.find(o=>o[0]===S.o),colOf=k=>(COL.find(c=>c[0]===k)||[])[2];
let step=0,tb='c',f=3,pq=null,col='pink',shp='round',len=0,rg='r0',sel=-1,P=null,ptr=null,bub=[],dust=[],drag=null,dry=null,busy=false,rinse=0;
const STEP=['씻기','다듬기','색칠','장식','말리기','반지'];
// ---- 그림 ----
const IM={},load=n=>new Promise(r=>{const i=new Image;i.onload=()=>r(IM[n]=i);i.onerror=()=>r(null);i.src=`img/${n}.webp`});
const U=2.2,CW=190*U|0,CHH=330*U|0,LEN=n=>n.k?(n.l?170:134):118; // 손톱 한 개를 그리는 작은 판: 1단위 = U픽셀, 뿌리는 아래에서 25
function shape(x,k,L){x.beginPath();x.moveTo(-50,20);x.bezierCurveTo(-48,4,-24,0,0,0);x.bezierCurveTo(24,0,48,4,50,20);
  if(k==='square'){x.lineTo(48,L-12);x.quadraticCurveTo(47.500,L,36,L);x.lineTo(-36,L);x.quadraticCurveTo(-47.500,L,-48,L-12)}else if(k==='almond'){x.bezierCurveTo(54,L*.55,36,L*.86,11,L-4);x.quadraticCurveTo(0,L+3,-11,L-4);x.bezierCurveTo(-36,L*.86,-54,L*.55,-50,20)}else{x.lineTo(49,L-46);x.bezierCurveTo(48,L-10,25,L,0,L);x.bezierCurveTo(-25,L,-48,L-10,-49,L-46)}x.closePath()}
const board=()=>{const c=document.createElement('canvas');c.width=CW;c.height=CHH;const x=c.getContext('2d');x.setTransform(U,0,0,-U,CW/2,CHH-25*U);return[c,x]};
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
// 색과 무늬 한 겹 (손톱 모양으로 오려짐)
function coat(x,c,p,q,k,L){const C=colOf(c)||'#fff';x.save();shape(x,k,L);x.clip();x.fillStyle=C;x.fillRect(-60,-5,120,L+12);x.fillStyle=x.strokeStyle=q;
  if(p==='glit'){const r=rnd(77);for(let i=0;i<190;i++){x.fillStyle=['#ffffff',q,q,'#ffffffb0'][i%4];x.beginPath();x.arc(-50+r()*100,r()*L,r()*2.300+.7,0,7);x.fill()}for(let i=0;i<9;i++){const a=-40+r()*80,b=12+r()*(L-24),z=5+r()*5;x.fillStyle='#fff';x.beginPath();for(let j=0;j<8;j++){const t=j*.7854,d=j%2?z*.28:z;x.lineTo(a+Math.cos(t)*d,b+Math.sin(t)*d)}x.fill()}}
  else if(p==='dot'){for(let j=0;j*21<L+20;j++)for(let i=-3;i<4;i++){x.beginPath();x.arc(i*25+(j%2?12.500:0),8+j*21,6,0,7);x.fill()}}
  else if(p==='line'){x.lineWidth=8;for(let j=-6;j*22<L+60;j++){x.beginPath();x.moveTo(-60,j*22);x.lineTo(60,j*22+44);x.stroke()}}
  else if(p==='heart'){for(let j=0;j*34<L+20;j++)for(let i=-1;i<2;i++){const a=i*38+(j%2?19:0),b=16+j*34,z=9;x.beginPath();x.moveTo(a,b-z);x.bezierCurveTo(a-z*1.700,b+z*.2,a-z*.8,b+z*1.300,a,b+z*.45);x.bezierCurveTo(a+z*.8,b+z*1.300,a+z*1.700,b+z*.2,a,b-z);x.fill()}}
  else if(p==='check'){x.globalAlpha=.5;for(let i=-3;i<3;i++)x.fillRect(i*32+6,-5,16,L+15);for(let j=0;j*32<L+20;j++)x.fillRect(-60,j*32+4,120,16)}
  else if(p==='french'){x.beginPath();x.moveTo(-60,L*.66);x.quadraticCurveTo(0,L*.86,60,L*.66);x.lineTo(60,L+10);x.lineTo(-60,L+10);x.fill()}
  else if(p==='fade'){const g=x.createLinearGradient(0,L*.12,0,L*.95);g.addColorStop(0,q+'00');g.addColorStop(1,q);x.fillStyle=g;x.fillRect(-60,-5,120,L+12)}x.restore()}
// 손톱 하나: 맨손톱 + 칠 + 칠하는 중인 색 + 윤기
function draw1(n,wet,shine){const[c,x]=board(),L=LEN(n);shape(x,n.k,L);const g=x.createLinearGradient(0,0,0,L);g.addColorStop(0,'#fbd3c9');g.addColorStop(.8,'#f6bcb2');x.fillStyle=g;x.fill();
  if(n.k){x.save();shape(x,n.k,L);x.clip();x.fillStyle='#fffaf4';x.beginPath();x.moveTo(-60,112);x.quadraticCurveTo(0,132,60,112);x.lineTo(60,L+9);x.lineTo(-60,L+9);x.fill();x.restore()}
  if(n.c)coat(x,n.c,n.p,n.q,n.k,L);if(wet){const[t,y]=board();coat(y,wet.c,'','#fff',n.k,L);y.setTransform(1,0,0,1,0,0);y.globalCompositeOperation='destination-in';y.drawImage(wet.m,0,0);x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(t,0,0);x.restore()}
  x.save();shape(x,n.k,L);x.clip();const s=x.createLinearGradient(-50,0,50,0);s.addColorStop(0,'#5a203022');s.addColorStop(.2,'#fff0');s.addColorStop(.8,'#fff0');s.addColorStop(1,'#5a203030');x.fillStyle=s;x.fillRect(-60,-5,120,L+12);
  x.fillStyle=n.c?(shine?'#ffffffa8':'#ffffff70'):'#ffffff58';x.beginPath();x.ellipse(-24,L*.56,5.500,L*.27,.04,0,7);x.fill();if(shine){x.beginPath();x.ellipse(-22,L*.2,4.500,6,0,0,7);x.fill()}x.restore();shape(x,n.k,L);x.strokeStyle='#a8605080';x.lineWidth=2;x.stroke();return c}
// 손톱이 살에 박혀 보이게: 뿌리를 덮는 살과 양옆의 옅은 골
function seat(x,L){x.lineCap='round';const root=(dy,lw,c)=>{x.strokeStyle=c;x.lineWidth=lw;x.beginPath();x.moveTo(-53,-24+dy);x.bezierCurveTo(-48,-3+dy,-24,3+dy,0,3+dy);x.bezierCurveTo(24,3+dy,48,-3+dy,53,-24+dy);x.stroke()};
  root(5,11,'#fbd9c6');root(-1,3.500,'#c77f6c99');x.strokeStyle='#d48f7a66';x.lineWidth=5;for(const k of[-1,1]){x.beginPath();x.moveTo(k*53,-22);x.quadraticCurveTo(k*55,-L*.42,k*47,-L*.66);x.stroke()}}
const cache=new Map,look=(n,y)=>{const k=[n.k,n.l,n.c,n.p,n.q,y].join();if(!cache.has(k)){if(cache.size>60)cache.clear();cache.set(k,draw1(n,null,y))}return cache.get(k)};
const pos=(i,s)=>{const a=NA[i];return s?[1024-a[0],a[1],a[2],a[3],-a[4]]:a},rpos=(i,s)=>{const a=RI[i];return s?[1024-a[0],a[1],a[2],-a[3]]:a};
// 손톱 자리로 옮김: 뿌리가 (0,0), 위가 -y, 1단위 = 너비/100
function into(x,i,s){const[a,b,w,l,t]=pos(i,s);x.translate(a,b);x.rotate(t*Math.PI/180);x.translate(0,l/2);x.scale(w/100,w/100)}
function paintHand(x,h,s,live){x.save();if(s){x.translate(1024,0);x.scale(-1,1)}x.drawImage(IM.hand,0,0);x.restore();
  for(let i=0;i<5;i++){const n=h.n[i];x.save();into(x,i,s);const c=live&&P&&P.f===i?draw1(n,P,h.y):look(n,h.y);x.drawImage(c,-CW/2/U,-(CHH/U-25),CW/U,CHH/U);seat(x,LEN(n));n.d.forEach(([k,a,b,z,r],j)=>{const m=IM[k];if(!m)return;const q=z/Math.max(m.width,m.height);x.save();x.translate(a,-b);x.rotate(r*Math.PI/180);x.shadowColor='#4a203055';x.shadowBlur=live?0:4;x.drawImage(m,-m.width*q/2,-m.height*q/2,m.width*q,m.height*q);x.restore();if(live&&step===3&&i===f&&j===sel){x.save();x.translate(a,-b);x.strokeStyle='#d9486e';x.lineWidth=2;x.setLineDash([7,5]);x.beginPath();x.arc(0,0,z*.62,0,7);x.stroke();x.restore()}});x.restore()}
  for(const i in h.r){const m=IM[h.r[i]];if(!m)continue;const[a,b,w,t]=rpos(i,s);x.save();x.translate(a,b);x.rotate(t*Math.PI/180);wearRing(x,m,+h.r[i][1],w);x.restore()}}
// 손가락을 감싸는 금 띠 + 가운데 장식
function wearRing(x,m,k,w){const e=w/2-1.500,bow=12,band=(dy,lw,c)=>{x.strokeStyle=c;x.lineWidth=lw;x.beginPath();x.moveTo(-e,-bow+dy);x.quadraticCurveTo(0,bow+dy,e,-bow+dy);x.stroke()};
  x.lineCap='butt';band(7,11,'#8a4a2a30');band(0,15,'#a8742c');band(0,11,'#f0c766');band(-2,3.500,'#fff0b4');
  const z=Math.min(66,w*.56)/110,q=m.width/300;x.translate(-150*z,-64*z);x.beginPath();CR[k].forEach(([a,b],j)=>x[j?'lineTo':'moveTo'](a*z,b*z));x.closePath();x.save();x.clip();x.drawImage(m,0,0,m.width,m.height,0,0,300*z,m.height/q*z);x.restore()}
// 말리는 기계: 손가락이 들어가는 입구(기계 그림 900x627 기준)와 놓는 자리(손 그림 기준)
const DW=1150,DK=DW/900,DT=-146,DO=[[140,605],[150,520],[170,430],[200,370],[250,320],[320,286],[430,276],[560,286],[640,318],[700,370],[730,430],[750,505],[761,605]];
const ease=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
function drying(x,t){const m=IM.dryer,mid=S.s?504:520,left=mid-DW/2,H2=DW*m.height/m.width,dy=520*(t<.45?ease(t/.45):1-ease((t-.45)/.85)),al=Math.min(1,t/.4,Math.max(0,(4.1-t)/.5));
  const hole=()=>{x.beginPath();DO.forEach(([a,b],j)=>x[j?'lineTo':'moveTo'](left+a*DK,DT+b*DK));x.lineTo(left+761*DK,DT+H2+2);x.lineTo(left+140*DK,DT+H2+2);x.closePath()};
  const hand=()=>{x.save();x.translate(0,dy);paintHand(x,H(),S.s);x.restore()};
  hand();x.save();x.globalAlpha=al;x.drawImage(m,left,DT,DW,H2);x.restore();
  x.save();hole();x.rect(-400,DT+H2-3,1900,2200);x.clip();hand();x.restore();
  if(t>1.200&&t<3.400){const on=Math.min(1,(t-1.200)/.3,(3.400-t)/.3),k=on*(.34+.1*Math.sin(t*7));x.save();hole();x.clip();x.translate(mid,DT+385*DK);x.scale(1.450,1);const g=x.createRadialGradient(0,0,10,0,0,290);g.addColorStop(0,`rgba(196,150,255,${k})`);g.addColorStop(.6,`rgba(255,170,230,${k*.6})`);g.addColorStop(1,'rgba(255,170,230,0)');x.fillStyle=g;x.beginPath();x.arc(0,0,290,0,7);x.fill();x.restore();
    // 남은 시간: 기계 위의 두 단추에 불이 켜짐
    for(const[a,b]of[[376,108],[526,108]]){x.fillStyle=`rgba(150,110,255,${on*(.55+.35*Math.sin(t*7+a))})`;x.beginPath();x.ellipse(left+a*DK,DT+b*DK,34,17,0,0,7);x.fill()}}}
// ---- 화면 ----
const cv=$('cv'),cx=cv.getContext('2d');let cam=null,raf=0,last=0,vw=1,vh=1,dpr=1;
const zoomed=()=>step===2||step===3;
function aim(){if(dry!=null){const z=Math.min(vw/1190,vh/1120),top=Math.min(DT-70/z,1290-vh/z);return[S.s?504:520,top+vh/z/2,z]}if(zoomed()){const[a,b,w,l,t]=pos(f,S.s),r=t*Math.PI/180,n=H().n[f],m=(n.k&&n.l?90:74)*w/100-l/2,z=Math.min(vh/300,vw/330);return[a+Math.sin(r)*m,b-Math.cos(r)*m+8/z,z]}
  const z=Math.min(vw/880,vh/930),hh=vh/z,top=hh>1090?1250-hh:196-62/z;return[512,top+hh/2,z]}
function size(){const r=$('stg').getBoundingClientRect();dpr=Math.min(2,devicePixelRatio||1);vw=r.width;vh=r.height;cv.width=vw*dpr;cv.height=vh*dpr;cam=aim();ask()}
const ask=()=>{if(!raf)raf=requestAnimationFrame(frame)};
function frame(now){raf=0;const dt=Math.min(.05,(now-last)/1000);last=now;if(!cam)return;const T=aim();let mov=false;for(let i=0;i<3;i++){const d=T[i]-cam[i];if(Math.abs(d)>(i<2?.4:.002)){cam[i]+=calm?d:d*Math.min(1,dt*9);mov=true}else cam[i]=T[i]}
  cx.setTransform(1,0,0,1,0,0);cx.clearRect(0,0,cv.width,cv.height);const z=cam[2]*dpr;cx.setTransform(z,0,0,z,cv.width/2-cam[0]*z,cv.height/2-cam[1]*z);cx.imageSmoothingQuality='high';if(!IM.hand)return;if(dry==null)paintHand(cx,H(),S.s,1);else drying(cx,dry);
  for(const b of bub){if(rinse){b.v=(b.v||0)+dt*900;b.y+=b.v*dt;b.o-=dt*.9}b.s+=(b.r-b.s)*Math.min(1,dt*8);cx.globalAlpha=Math.max(0,b.o);const g=cx.createRadialGradient(b.x-b.s*.3,b.y-b.s*.35,0,b.x,b.y,Math.max(.1,b.s));g.addColorStop(0,'#ffffff');g.addColorStop(.6,'#f4fbffd0');g.addColorStop(.9,'#d9ecfbcc');g.addColorStop(1,'#a9cdeccc');cx.fillStyle=g;cx.beginPath();cx.arc(b.x,b.y,Math.max(.1,b.s),0,7);cx.fill();if(Math.abs(b.r-b.s)>.3)mov=true}cx.globalAlpha=1;
  if(rinse){mov=true;cx.strokeStyle='#bfe2f8b0';cx.lineWidth=7;cx.lineCap='round';for(let i=0;i<26;i++){const X=130+i*31,y=((now*1.500+i*377)%1300);cx.beginPath();cx.moveTo(X,y);cx.lineTo(X,y+58);cx.stroke()}bub=bub.filter(b=>b.o>0)}
  dust=dust.filter(d=>(d.t+=dt)<d.l);for(const d of dust){mov=true;d.x+=d.vx*dt;d.y+=d.vy*dt;d.vy+=d.g*dt;cx.globalAlpha=1-d.t/d.l;cx.fillStyle=d.c;cx.beginPath();if(d.k)for(let j=0;j<8;j++){const a=j*.7854+d.t*2,r=j%2?d.r*.34:d.r;cx.lineTo(d.x+Math.cos(a)*r,d.y+Math.sin(a)*r)}else cx.arc(d.x,d.y,d.r,0,7);cx.fill()}cx.globalAlpha=1;
  if(dry!=null){mov=true;dry+=dt;if(dry>4.100){dry=null;dried()}}
  if(ptr&&ptr.d){const u=1/cam[2];if(step===1){const m=IM.file,h=190*u,w=h*m.width/m.height;cx.save();cx.translate(ptr.x,ptr.y);cx.rotate(1.150+Math.sin(now/70)*.05);cx.drawImage(m,-w/2,-h*.3,w,h);cx.restore()}else if(step===2){const m=IM.brush,h=210*u,w=h*m.width/m.height;cx.save();cx.translate(ptr.x,ptr.y);cx.rotate(.5);cx.drawImage(m,-w/2,-h+6*u,w,h);cx.fillStyle=colOf(col);cx.beginPath();cx.ellipse(0,-6*u,6.500*u,15*u,0,0,7);cx.fill();cx.restore()}}
  // 처음 할 곳을 알려 주는 동그라미
  if(hint()&&!ptr?.d){mov=true;const k=.5+.5*Math.sin(now/260);cx.strokeStyle=`rgba(217,72,110,${.35+.5*k})`;cx.lineWidth=5/cam[2]*1.200;for(const[a,b,r]of hint()){cx.beginPath();cx.arc(a,b,r+k*8,0,7);cx.stroke()}}
  if(mov)ask()}
function hint(){if(busy)return null;if(step===0&&!H().w&&!bub.length)return[[S.s?544:480,820,120]];if(step===1){const l=H().n.map((n,i)=>n.k?null:pos(i,S.s)).filter(Boolean);return l.length===5?l.slice(2,3).map(p=>[p[0],p[1],62]):null}if(step===5&&!Object.keys(H().r).length)return[0,1,2,3,4].map(i=>rpos(i,S.s)).map(p=>[p[0],p[1],50]);return null}
const spark=(x,y,n=12,r=60)=>{for(let i=0;i<n;i++){const a=i/n*6.283,v=r*(1.500+Math.random());dust.push({k:1,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:60,r:r*(.1+Math.random()*.09),t:0,l:.7+Math.random()*.4,c:['#ffd75e','#ff9fbd','#fff3b8','#b9dcff'][i%4]})}ask()};
// ---- 손가락으로 ----
const world=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left-vw/2)/cam[2]+cam[0],(e.clientY-r.top-vh/2)/cam[2]+cam[1]]};
const local=(x,y,i)=>{const[a,b,w,l,t]=pos(i,S.s),r=-t*Math.PI/180,X=x-a,Y=y-b;return[(X*Math.cos(r)-Y*Math.sin(r))*100/w,(l/2-(X*Math.sin(r)+Y*Math.cos(r)))*100/w]};
const near=(x,y,L,d)=>{let k=-1,m=d;L.forEach((p,i)=>{const q=Math.hypot(p[0]-x,p[1]-y);if(q<m){m=q;k=i}});return k};
cv.onpointerdown=e=>{if(!e.isPrimary||busy||!cam)return;try{cv.setPointerCapture(e.pointerId)}catch(q){}e.preventDefault();const[x,y]=world(e);ptr={x,y,d:1,g:0};
  if(step===3){const n=H().n[f],[a,b]=local(x,y,f);sel=-1;for(let j=n.d.length;j--;)if(Math.hypot(n.d[j][1]-a,n.d[j][2]-b)<Math.max(26,n.d[j][3]*.55)){sel=j;drag=[n.d[j][1]-a,n.d[j][2]-b];SND.tap();break}bar()}
  else if(step===5){const i=near(x,y,[0,1,2,3,4].map(i=>rpos(i,S.s)),150);if(i>=0)wear(i)}else rub(x,y,1);ask()};
cv.onpointermove=e=>{if(!ptr?.d||!e.isPrimary)return;const[x,y]=world(e);if(step===3){if(drag&&sel>=0){const[a,b]=local(x,y,f),n=H().n[f],o=n.d[sel];o[1]=Math.max(-52,Math.min(52,a+drag[0]));o[2]=Math.max(0,Math.min(LEN(n)+6,b+drag[1]))}}else{const X=ptr.x,Y=ptr.y,d=Math.hypot(x-X,y-Y),k=Math.max(1,Math.ceil(d/(step===2?5:40)));for(let i=1;i<=k;i++)rub(X+(x-X)*i/k,Y+(y-Y)*i/k,d/k/40)}ptr.x=x;ptr.y=y;ask()};
cv.onpointerup=cv.onpointercancel=()=>{if(ptr)ptr.d=0;if(drag){drag=null;save()}ask()};
let snd=0;const rasp=(a,b,v)=>{const n=performance.now();if(n-snd<110)return;snd=n;note(a+R(b),0,.07,v,'triangle')};
function rub(x,y,g){if(step===0){if(H().w&&bub.length===0&&g<1)return;if(x<120||x>900||y<200||y>1240)return;const N=1+R(2);for(let i=0;i<N&&bub.length<130;i++)bub.push({x:x+R(110)-55,y:y+R(110)-55,r:14+R(26),s:2,o:.95});rasp(700,500,.03);ptr.g+=g;if(bub.length>=46&&!$('ln').querySelector('.hot'))tools();return}
  if(step===1){const i=near(x,y,NA.map((_,i)=>pos(i,S.s)),85);if(i<0)return;const n=H().n[i];if(n.k===shp&&n.l===len)return;rasp(240,60,.05);ptr.f===i||(ptr.f=i,ptr.g=0);ptr.g+=Math.max(.12,g);const p=pos(i,S.s);dust.push({x:p[0]+R(40)-20,y:p[1]-30,vx:R(80)-40,vy:20,g:200,r:2+R(3),t:0,l:.6,c:'#fff'});if(ptr.g>1.600){Object.assign(n,{k:shp,l:len});ptr.g=0;H().y=0;clampD(n);spark(p[0],p[1]-20,9,40);SND.good();save();tools()}return}
  if(step===2){const[a,b]=local(x,y,f),n=H().n[f],L=LEN(n);if(Math.abs(a)>75||b<-25||b>L+25)return;if(!P||P.f!==f||P.c!==col){if(n.c===col&&(!P||P.f!==f)){return}const[m]=board(),q=[];for(let i=-40;i<=40;i+=10)for(let j=8;j<L-6;j+=12)q.push([i,j,0]);P={f,c:col,m,q};}
    const y2=P.m.getContext('2d');y2.fillStyle='#000';y2.beginPath();y2.ellipse(a,b,19,24,0,0,7);y2.fill();for(const q of P.q)if(!q[2]&&((q[0]-a)/19)**2+((q[1]-b)/24)**2<1)q[2]=1;rasp(500,120,.02);if(P.q.filter(q=>q[2]).length>P.q.length*.8){n.c=P.c;if(n.q===colOf(n.c))n.q=n.c==='white'?'#f77fa6':'#ffffff';P=null;H().y=0;const p=pos(f,S.s);spark(p[0],p[1],14,46);SND.good();save();tb='p';tools();fingers();tick()}}}
const clampD=n=>n.d.forEach(o=>o[2]=Math.min(o[2],LEN(n)-8));
function wear(i){const h=H();if(!rg){delete h.r[i];SND.tap()}else if(h.r[i]===rg){delete h.r[i];SND.tap()}else{h.r[i]=rg;const p=rpos(i,S.s);spark(p[0],p[1],14,60);SND.coin()}save();tools();tick();ask()}
// ---- 아래 판 ----
const SAY=[()=>H().w&&!bub.length?'손이 뽀득뽀득 깨끗해요!':bub.length>=46?'거품이 가득! 물로 헹궈요':'손을 쓱쓱 문질러 거품을 내요',()=>H().n.every(n=>n.k)?'예쁜 모양이 되었어요!':'모양을 고르고, 손톱을 쓱쓱 문질러요',()=>H().n[f].c?`${FN[f]} 완성! 무늬도 골라 봐요`:`색을 고르고 ${FN[f]} 손톱을 칠해요`,()=>H().n[f].d.length?'손가락으로 끌어서 옮길 수 있어요':'붙이고 싶은 장식을 눌러요',()=>H().y?'반짝반짝, 다 말랐어요!':'기계에 손을 넣고 말려요',()=>Object.keys(H().r).length?'다른 손가락에도 끼워 볼까요?':'반지를 고르고 손가락을 눌러요'];
// 고른 무늬 색은 무늬를 바꿔도 그대로. 바탕색과 같아 안 보일 때만 하양이나 분홍
const qFor=n=>pq&&pq!==colOf(n.c)?pq:n.c==='white'?'#f77fa6':'#ffffff';
const did=i=>[H().w,H().n.every(n=>n.k),H().n.every(n=>n.c),H().n.some(n=>n.d.length),H().y,Object.keys(H().r).length][i];
const trim=c=>{const k=document.createElement('canvas');k.width=112*U|0;k.height=214*U|0;k.getContext('2d').drawImage(c,-(CW-k.width)/2,-(CHH-k.height-18*U));return k};
const prev=(p,q,c)=>{const[k,x]=board();coat(x,c,p,q,'round',152);x.save();shape(x,'round',152);x.strokeStyle='#8a4a4a9c';x.lineWidth=3;x.stroke();x.restore();return k};
function tools(){const l=$('ln'),n=H().n[f],sc=[l,l.querySelector('.r1'),l.querySelector('.r2')].map(e=>e?e.scrollLeft:0),same=l.dataset.s===step+tb;l.dataset.s=step+tb;l.className='ln'+([0,1,4,5].includes(step)?' c':'')+(step===2&&tb==='p'&&n.c?' two':'');$('say').textContent=SAY[step]();
  if(step===0)l.innerHTML=bub.length>=46?'<button class="b big hot" data-a="rinse">물로 헹구기</button>':`<img src="img/bowl.webp" alt="" style="height:86px"><span style="font-size:20px">${H().w?'다시 씻고 싶으면 문질러요':'비누 거품으로 깨끗하게!'}</span>`;
  else if(step===1)l.innerHTML=[['round','동글'],['square','네모'],['almond','뾰족']].map(([k,t])=>`<button class="pt" data-k="${k}" aria-pressed="${k===shp}">${t}</button>`).join('')+'<span class="sep"></span>'+['짧게','길게'].map((t,i)=>`<button class="pt" data-l="${i}" aria-pressed="${i===len}">${t}</button>`).join('')+'<span class="sep"></span><button class="b" data-a="shape">모두 이 모양으로</button>';
  else if(step===2){if(!n.c)tb='c';l.innerHTML=(n.c?`<div class="tb"><button data-t="c" aria-pressed="${tb==='c'}">색</button><button data-t="p" aria-pressed="${tb==='p'}">무늬</button></div>`:'')+(tb==='p'?'<div class="pr"><div class="r1"><button class="b" data-a="same">다섯 손톱<br>모두 똑같이</button>'+PAT.map(([k,t])=>`<button class="pt" data-p="${k}" aria-pressed="${k===n.p}">${t}</button>`).join('')+'</div>'+(n.p?'<div class="r2"><span>무늬 색</span>'+PC.map(c=>`<button class="dt" data-q="${c}" style="background:${c}" aria-label="무늬 색" aria-pressed="${c===n.q}"></button>`).join('')+'</div>':'')+'</div>':COL.map(([k,t,c],i)=>`<button class="bt" data-c="${k}" aria-label="${t}" aria-pressed="${k===col}"><i style="--u:url(img/b${i%4}.webp);--c:${c}"></i></button>`).join(''))}
  else if(step===3)l.innerHTML=CH.map(([k,t])=>`<button class="pt" data-d="${k}"><img src="img/${k}.webp" alt="">${t}</button>`).join('');
  else if(step===4)l.innerHTML=`<img src="img/dryer.webp" alt="" style="height:80px"><button class="b big hot" data-a="dry">${H().y?'한 번 더 말리기':'말리기 시작!'}</button>`;
  else l.innerHTML=RG.map(([k,t])=>`<button class="pt" style="width:122px" data-r="${k}" aria-pressed="${k===rg}"><img src="img/${k}.webp" alt="" style="height:44px;max-width:104px">${t}</button>`).join('');
  l.querySelectorAll('.pt[data-k],.pt[data-l],.pt[data-p]').forEach(b=>{const d=b.dataset;let c;if(d.p!=null)c=prev(d.p,d.p===n.p?n.q:qFor(n),n.c);else c=draw1({k:d.k||shp,l:d.l!=null?+d.l:len,c:'',p:''});b.prepend(trim(c))});[l,l.querySelector('.r1'),l.querySelector('.r2')].forEach((e,i)=>{if(e)e.scrollLeft=same?sc[i]:0});steps()}
function steps(){$('st').innerHTML=STEP.map((t,i)=>`<button data-i="${i}" class="${did(i)?'ok':''}" ${i===step?'aria-current="step"':''}>${t}</button>`).join('')+`<button class="b hot" data-i="next">${step===5?'완성!':'다음 ▶'}</button>`}
function fingers(){const z=zoomed();$('pv').hidden=$('nx').hidden=$('fd').hidden=!z;if(z)$('fd').innerHTML=(S.s?[4,3,2,1,0]:[0,1,2,3,4]).map(i=>`<button data-f="${i}" aria-label="${FN[i]}" aria-pressed="${i===f}" style="${H().n[i].c?'--c:'+colOf(H().n[i].c):''}"></button>`).join('')}
function bar(){const o=step===3&&H().n[f].d[sel];$('sb').hidden=!o;if(step===3)$('fd').hidden=!!o;if(o)$('sb').innerHTML=[['big','크게'],['small','작게'],['turn','돌리기'],['del','빼기']].map(([k,t])=>`<button class="b" data-x="${k}">${t}</button>`).join('');ask()}
function goStep(i){step=i;tb='c';P=null;sel=-1;if(i!==0)bub=[];tools();fingers();bar();ask()}
function finger(i){f=i;tb='c';P=null;sel=-1;tools();fingers();bar();ask()}
$('st').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;SND.tap();const i=b.dataset.i;if(i==='next')step===5?finish():goStep(step+1);else goStep(+i)};
$('fd').onclick=e=>{const b=e.target.closest('button');if(b){SND.tap();finger(+b.dataset.f)}};
const side=d=>{SND.tap();if(S.s)d=-d;finger((f+d+5)%5)};$('pv').onclick=()=>side(-1);$('nx').onclick=()=>side(1);
$('ln').onclick=e=>{const b=e.target.closest('button');if(!b||busy)return;const d=b.dataset,h=H(),n=h.n[f];
  if(d.a==='rinse'){busy=true;rinse=1;H().w=1;[0,.2,.4,.6,.8].forEach(t=>note(900+R(400),t,.25,.03,'triangle'));ask();setTimeout(()=>{rinse=0;bub=[];busy=false;SND.good();spark(512,700,18,150);save();tools()},1300);return}
  if(d.a==='dry'){if(busy)return;busy=true;dry=0;last=performance.now();[0,.9,1.500,2.100,2.700].forEach(t=>note(330+t*60,t,.5,.04));ask();return}SND.tap();
  if(d.a==='shape'){h.n.forEach((n,i)=>{Object.assign(n,{k:shp,l:len});clampD(n);const p=pos(i,S.s);spark(p[0],p[1]-20,6,36)});h.y=0;SND.good()}else if(d.a==='same'){h.n.forEach((m,i)=>{if(i!==f)Object.assign(m,{c:n.c,p:n.p,q:n.q})});h.y=0;SND.good();toast('다섯 손톱을 똑같이 칠했어요!');fingers()}
  else if(d.t)tb=d.t;else if(d.k)shp=d.k;else if(d.l!=null)len=+d.l;else if(d.c){col=d.c;P=null;if(n.c===col)toast('이미 이 색이에요. 다른 색을 골라 봐요!')}else if(d.p!=null){if(d.p!==n.p)n.q=qFor(n);n.p=d.p}else if(d.q){if(d.q===colOf(n.c))toast('바탕이랑 같은 색이라 안 보여요. 다른 색을 골라 봐요!');else pq=n.q=d.q}
  else if(d.d){if(n.d.length>=6){toast('한 손톱에 6개까지 붙여요');return}const L=LEN(n),A=[.5,.22,.78,.36,.64,.9];n.d.push([d.d,n.d.length>2?(n.d.length%2?-22:22):0,L*A[n.d.length],n.k&&n.l?60:48,0]);sel=n.d.length-1;bar()}else if(d.r)rg=d.r;
  save();tools();tick();ask()};
$('sb').onclick=e=>{const k=e.target.closest('button')?.dataset.x,n=H().n[f],o=n.d[sel];if(!k||!o)return;SND.tap();if(k==='big')o[3]=Math.min(110,o[3]*1.180);else if(k==='small')o[3]=Math.max(24,o[3]/1.180);else if(k==='turn')o[4]=(o[4]+30)%360;else{n.d.splice(sel,1);sel=-1}save();bar();tools();tick()};
function dried(){busy=false;H().y=1;for(let i=0;i<5;i++){const p=pos(i,S.s);spark(p[0],p[1]-20,8,46)}SND.win();save();tools()}
// ---- 주문 카드 ----
let met=0;const score=(h,o=order())=>o?o[3].filter(w=>w[1](h)).length:0;
function tick(){const o=order(),b=$('ord');b.hidden=!o;if(!o)return;const m=score(H());b.innerHTML=ic('st')+`주문 ${m}/${o[3].length}`;if(m>met){SND.bell();toast(`주문 ${o[3].length}개 가운데 ${m}개를 해냈어요!`)}met=m}
const wish=(o,h)=>`<ul class="wl">${o[3].map(w=>{const y=w[1](h);return`<li class="${y?'y':''}"><i>${y?'✓':''}</i>${w[0]}</li>`}).join('')}</ul>`;
$('ord').onclick=()=>{SND.tap();const o=order();card(`<h2>${o[1]} 주문</h2><div><img src="img/${o[2]}.webp" alt="" style="height:80px"></div>${wish(o,H())}<div class="row"><button class="b" data-k="off">주문 그만하기</button><button class="b hot" data-k="ok">계속하기</button></div>`,k=>{if(k==='off'){S.o='';save();tick()}})};
function orders(){card(`<h2>어떤 주문을 받을까요?</h2><div class="ods">${OR.map(o=>`<button data-k="${o[0]}">${S.ok.includes(o[0])?ic('st'):''}<img src="img/${o[2]}.webp" alt="">${o[1]}</button>`).join('')}</div><div class="row"><button class="b" data-k="x">뒤로</button></div>`,k=>{setTimeout(()=>{if(k==='x')return start();begin(k);const o=order();card(`<h2>${o[1]}</h2><p>이렇게 꾸며 주세요!</p>${wish(o,H())}<div class="row"><button class="b big hot" data-k="ok">시작!</button></div>`)},0)},1)}
function begin(o){S.h=[hand(),hand()];S.s=0;S.o=o||'';met=0;f=3;save();tick();goStep(0)}
const fresh=()=>JSON.stringify(S.h)===JSON.stringify([hand(),hand()]);
function start(){card(`<h2>소미 네일 가게에 어서 와요!</h2><div id="two"><button data-k="free"><img src="img/b1.webp" alt="" style="filter:sepia(1) saturate(5) hue-rotate(290deg)">마음대로 꾸미기<small>하고 싶은 대로 예쁘게</small></button><button data-k="ord"><img src="img/berry.webp" alt="">주문 받기<small>바라는 대로 꾸며 줘요</small></button></div>${fresh()?'':'<div class="row"><button class="b" data-k="go">하던 손 이어서 하기</button></div>'}`,k=>{if(k==='free')begin('');else if(k==='ord')setTimeout(orders,0);else{tick();goStep(H().w?H().n.every(n=>n.k)?2:1:0)}},1).dataset.lock=1}
// ---- 완성과 앨범 ----
function photo(h,s,w,t){const c=document.createElement('canvas');c.width=w;c.height=w*1.180|0;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,c.height);g.addColorStop(0,'#e9dcfa');g.addColorStop(1,'#ffe3ec');x.fillStyle=g;x.fillRect(0,0,w,c.height);const z=w/960;x.fillStyle='#ffffff90';const r=rnd(9);for(let i=0;i<34;i++){x.beginPath();x.arc(r()*w,r()*c.height,(2+r()*7)*z,0,7);x.fill()}x.save();x.scale(z,z);x.translate(-32,-125);paintHand(x,h,s);x.restore();if(t){x.fillStyle='#ffffffd9';x.fillRect(0,c.height-104*z,w,104*z);x.fillStyle='#8a57c6';x.textAlign='center';x.font=`${52*z}px Jua,sans-serif`;x.fillText(t,w/2,c.height-36*z)}return c}
function finish(){const h=H(),o=order(),m=score(h),all=o&&m===o[3].length;if(!h.n.some(n=>n.c)){toast('손톱을 하나라도 칠하면 완성할 수 있어요!');return goStep(2)}SND.win();confetti(70);if(all&&!S.ok.includes(o[0]))S.ok.push(o[0]);
  const it={h:JSON.parse(JSON.stringify(h)),s:S.s,t:Date.now(),o:all?o[0]:''},j=JSON.stringify(it.h);if(!S.al.some(a=>JSON.stringify(a.h)===j&&a.s===it.s)){S.al.unshift(it);S.al.length=Math.min(48,S.al.length)}save();
  const c=card(`<div id="fin" style="display:grid;gap:12px"><h2>${o?all?'주문을 모두 해냈어요!':'예쁘게 완성했어요!':'짜잔, 예쁜 네일 완성!'}</h2><div class="ph"></div>${o&&!all?`<p>주문을 ${m}개 해냈어요. 더 꾸며 볼까요?</p>${wish(o,h)}`:''}<div class="row">${o&&!all?'<button class="b hot" data-k="more">더 꾸미기</button>':''}<button class="b" data-k="other">다른 손도 하기</button><button class="b" data-k="pic">사진 저장</button><button class="b ${o&&!all?'':'hot'}" data-k="new">새로 하기</button></div></div>`,k=>{if(k==='pic'){savePhoto(photo(h,S.s,1000,'소미 네일 가게'),'somi-nail.jpg');return true}if(k==='other'){S.s=S.s?0:1;met=score(H());save();tick();goStep(0)}else if(k==='new')setTimeout(()=>{S.h=[hand(),hand()];S.o='';save();tick();goStep(0);start()},0);else tick()});c.querySelector('.ph').append(photo(h,S.s,720))}
function album(){const c=card(`<h2>네일 앨범</h2>${S.al.length?`<div class="ods">${S.al.map((a,i)=>`<button data-k="${i}">${a.o?ic('st'):''}</button>`).join('')}</div>`:'<p>아직 비어 있어요. 네일을 완성하면 여기에 모여요!</p>'}<div class="row"><button class="b hot" data-k="x">닫기</button></div>`,k=>{if(k==='x')return;const a=S.al[+k];setTimeout(()=>{const d=card('<div class="ph"></div><div class="row"><button class="b" data-k="del">지우기</button><button class="b" data-k="edit">다시 꾸미기</button><button class="b hot" data-k="pic">사진 저장</button></div>',q=>{if(q==='pic'){savePhoto(photo(a.h,a.s,1000,'소미 네일 가게'),'somi-nail.jpg');return true}if(q==='del'){S.al=S.al.filter(z=>z!==a);save();setTimeout(album,0)}else{S.s=a.s;S.h[a.s]=JSON.parse(JSON.stringify(a.h));S.o='';save();tick();goStep(2)}});d.querySelector('.card').id='fin';d.querySelector('.ph').append(photo(a.h,a.s,640))},0)});c.querySelectorAll('.ods button').forEach((b,i)=>b.prepend(photo(S.al[i].h,S.al[i].s,240)))}
$('alb').innerHTML=ic('cam')+'앨범';$('alb').onclick=()=>{SND.tap();album()};homeBtn();document.oncontextmenu=e=>e.preventDefault();
Promise.all(['hand','brush','file','dryer',...CH.map(c=>c[0]),...RG.map(c=>c[0])].map(load)).then(()=>{size();goStep(0);start()});new ResizeObserver(size).observe($('stg'));
