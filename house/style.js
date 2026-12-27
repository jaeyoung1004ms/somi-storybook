// 소미네 집의 겉모양: 벽지, 바닥, 바깥벽, 지붕, 문, 창문, 마당 길. 기록에는 번호만 들어가니 목록은 모두 뒤에만 더할 것
import * as T from '../lib/three.module.min.js';
const W='#fffaf2',DK='#7a5a48';
// [이름, 색, 무늬, 무늬 색]
export const WALLS=[['분홍','#f9cdd6'],['크림','#fdeccd'],['민트','#c5e9da'],['하늘','#c6e2f7'],['라벤더','#dccff5'],['레몬','#fbeaa6'],['살구','#fcd3b6'],['하양','#fbf7f0'],
 ['분홍 줄무늬','#fde3e9','stripe','#f7b9c9'],['하늘 줄무늬','#e6f3fc','stripe','#afd6f3'],['민트 줄무늬','#e4f6ee','stripe','#aadfc8'],['딸기 물방울','#fbd3dc','dot','#ffffff'],['레몬 물방울','#fcefba','dot','#f7b98f'],['밤하늘 별','#8f97d8','star','#ffe88f'],['하트','#fff0f3','heart','#f48fa8'],['보라 하트','#e9e0fb','heart','#a98be4'],['꽃무늬','#eaf6e6','flower','#f79ab4'],['구름','#c9e6fa','cloud','#ffffff'],['반반 분홍','#fbd9e0','half',W],['반반 민트','#cdeee0','half',W],['분홍 벽돌','#f3b3b8','brick','#fde6e6'],['나무판','#e8c79a','log','#d9b382']];
export const FLOORS=[['나무','wood','#e3bb8c','#d9ae7d'],['진한 나무','wood','#b98a63','#ad7e58'],['하얀 타일','tile','#fbf8f2','#e6eef0'],['하늘 타일','tile','#e4f3fa','#bfe0f0'],['분홍 체크','tile','#fdeef1','#f7cdd7'],['민트 체크','tile','#eefaf4','#c3e8d7'],['보라 카펫','soft','#d8caf0','#d3c4ed'],['초록 카펫','soft','#bfe0b2','#b9dbab'],
 ['하얀 나무','wood','#f7efe4','#ece1d2'],['분홍 나무','wood','#f6cfd2','#efc0c5'],['초코 체크','tile','#f6e6d2','#b88a6a'],['체스판','tile','#fbf8f4','#8d8794'],['레몬 체크','tile','#fff8dc','#fbe08f'],['분홍 카펫','soft','#f9c3d0','#f6bac9'],['하늘 카펫','soft','#bcdff5','#b4d9f2'],['무지개','rain','','']];
const RB=['#f9b4c0','#fbd0a8','#fbe9a4','#c4e6b8','#b8dcf5','#d3c4f0'];
export const OUTS=[['크림','#fff1de'],['분홍','#fbd5dd'],['하늘','#cfe6f8'],['민트','#cdebdd'],['라벤더','#e0d5f6'],['빨간 벽돌','#dd8f7c','brick','#f7ddd2'],['분홍 벽돌','#f3b3b8','brick','#fde8e8'],['돌집','#c6c3cd','stone','#dedbe3'],['통나무집','#cf9d6b','log','#b98455'],['하얀 나무판','#fffdf8','side','#e6dfd6'],['하늘 나무판','#c4e0f3','side','#a9cde6'],['과자집','#e6b37a','cookie','#8a5a40'],['물방울','#fff3f5','dot','#f7a8bd']];
export const ROOFS=[['둥글게 모인 지붕'],['세모 지붕'],['뾰족 성 지붕'],['평평한 옥상'],['둥근 지붕']];
export const RCOL=[['딸기','#f58ba0'],['귤','#f7b074'],['레몬','#f6d471'],['새싹','#94cf87'],['하늘','#86c5ee'],['포도','#b09ae6'],['초코','#a5765a'],['눈','#f4f4fa'],['밤하늘','#6f7fc0']];
// 문과 창문의 열쇠는 d, d1, d2... / w, w1, w2...
export const DOORS=[['분홍 문','#f3a0b2'],['나무 문','#c4905c'],['하늘 문','#8fc6ec'],['빨간 하트 문','#ea7280','heart'],['유리 문','#fffaf2','glass'],['별 문','#9a87dc','star'],['민트 문','#8fd3b6'],['열린 길','','open']];
export const WINS=[['네모 창',''],['큰 창','big'],['동그란 창','round'],['꽃 창','box'],['커튼 창','curt'],['하트 창','heart'],['무지개 유리','stain']];
export const PATHS=[['돌길','#e4dfe6'],['나무 길','#dcb384'],['모래','#f6e4b8'],['꽃잔디','#a9d996'],['분홍 벽돌 길','#f2b6bb'],['무지개 길','#fff'],['하얀 자갈','#f6f2ec']];
export const isD=v=>!!v&&v[0]==='d',isW=v=>!!v&&v[0]==='w',keyOf=(c,n)=>n?c+n:c,numOf=v=>+v.slice(1)||0;
const hs=(()=>{const s=new T.Shape;s.moveTo(0,-.9);s.bezierCurveTo(-1.5,.2,-.8,1.15,0,.45);s.bezierCurveTo(.8,1.15,1.5,.2,0,-.9);return s})(),ss=(()=>{const s=new T.Shape;for(let i=0;i<10;i++){const a=Math.PI/2+i*Math.PI/5,r=i%2?.45:1;i?s.lineTo(Math.cos(a)*r,Math.sin(a)*r):s.moveTo(Math.cos(a)*r,Math.sin(a)*r)}return s})();
const shape=(s,r)=>{const g=new T.ShapeGeometry(s,6);g.scale(r,r,1);return g};
// 벽 한 칸. k 방향(h 가로, v 세로), Y 바닥, h 높이, A·B 양쪽 벽지, e 문이나 창문, H 다 보일 때 높이, shut 지붕을 덮었는지, outA 바깥이 A쪽인지
export function wall(b,gl,k,x,y,Y,h,A,B,e,o){const{H,TH,LOW,shut,outA,room}=o,t=TH/2;
  const bar=(u0,u1,y0,y1,w,c,off=0)=>{const L=u1-u0,m=(u0+u1)/2;k==='h'?b.flat(L,y1-y0,w,x+m,Y+y0,y+off,c):b.flat(w,y1-y0,L,x+off,Y+y0,y+m,c)};
  // 면에 붙이는 납작한 그림. s는 -1(위·왼쪽 면) 또는 1
  const put=(g,s,u,v,c,d=.004)=>{const q=s*(t+d);k==='h'?b.add(g,x+u,Y+v,y+q,c,0,s>0?0:Math.PI,0):b.add(g,x+q,Y+v,y+u,c,0,s*Math.PI/2,0)};
  const deco=(P,s,u0,u1,y0,y1)=>{const[,,pt,c]=P;if(!pt)return;const R=(a,c0,d,e1,q=c)=>{a=Math.max(a,u0);d=Math.min(d,u1);c0=Math.max(c0,y0);e1=Math.min(e1,y1);if(d-a>.004&&e1-c0>.004)put(new T.PlaneGeometry(d-a,e1-c0),s,(a+d)/2,(c0+e1)/2,q)},S=(g,u,v,r,q=c)=>{if(u-r>=u0-.01&&u+r<=u1+.01&&v-r>=y0&&v+r<=y1)put(g(),s,u,v,q,.006)},n=k==='h'?x:y;
    if(pt==='stripe')for(let i=0;i<4;i++)R(i*.25+.0625,0,i*.25+.1875,H);
    if(pt==='dot')for(let r=0;r<6;r++)for(let i=0;i<3;i++){const u=(i+(r%2?.75:.25))/2.5-.02,v=.2+r*.34;S(()=>new T.CircleGeometry(.055,12),u,v,.055)}
    if(pt==='star'||pt==='heart')for(let r=0;r<5;r++)for(let i=0;i<2;i++){const u=i*.5+(r%2?.37:.13),v=.22+r*.4,z=(r+i+n)%2?.075:.055;S(()=>shape(pt==='star'?ss:hs,z),u,v,z)}
    if(pt==='flower')for(let r=0;r<5;r++)for(let i=0;i<2;i++){const u=i*.5+(r%2?.37:.13),v=.22+r*.4,q=['#f79ab4','#f7c56b','#b79df0'][(r+i+n)%3];if(u-.09<u0||u+.09>u1||v-.09<y0||v+.09>y1)continue;for(let j=0;j<5;j++)put(new T.CircleGeometry(.036,8),s,u+Math.cos(j*1.257)*.045,v+Math.sin(j*1.257)*.045,q,.005);put(new T.CircleGeometry(.026,8),s,u,v,'#fff6c9',.008)}
    if(pt==='cloud')for(let r=0;r<3;r++){const u=(r+n)%2?.3:.7,v=.42+r*.6;if(u-.2<u0||u+.2>u1||v-.1<y0||v+.12>y1)continue;for(const[a,d,z]of[[-.11,0,.075],[0,.035,.1],[.11,0,.075]])put(new T.CircleGeometry(z,14),s,u+a,v+d,c,.005)}
    if(pt==='half'){R(-1,0,2,.8);R(-1,.8,2,.87,'#e9d8c4');for(let i=0;i<3;i++)R(i/3+.05,.12,i/3+.066,.72,'#e9d8c4')}
    if(pt==='brick'||pt==='stone'){const hh=pt==='stone'?.3:.2,m=pt==='stone'?2:3;for(let r=0;r*hh<H;r++){R(-1,r*hh+hh-.022,2,r*hh+hh);for(let i=0;i<=m;i++){const u=(i+(r%2?.5:0))/m;R(u-.011,r*hh,u+.011,r*hh+hh)}}}
    if(pt==='log')for(let r=0;r<11;r++)R(-1,r*.2+.15,2,r*.2+.2);
    if(pt==='side')for(let r=0;r<14;r++)R(-1,r*.16+.135,2,r*.16+.16);
    if(pt==='cookie')for(let r=0;r<6;r++)for(let i=0;i<2;i++){const u=i*.5+(r%2?.36:.14)+((r*7+i*3+n)%3-1)*.05,v=.2+r*.34,z=.045+(r+i+n)%3*.012;S(()=>new T.CircleGeometry(z,10),u,v,z)}};
  const seg=(u0,u1,y0,y1)=>{if(y1-y0<.01)return;const L=u1-u0,m=(u0+u1)/2;if(k==='h'){b.flat(L,y1-y0,t,x+m,Y+y0,y-t/2,A[1]);b.flat(L,y1-y0,t,x+m,Y+y0,y+t/2,B[1])}else{b.flat(t,y1-y0,L,x-t/2,Y+y0,y+m,A[1]);b.flat(t,y1-y0,L,x+t/2,Y+y0,y+m,B[1])}deco(A,-1,u0,u1,y0,y1);deco(B,1,u0,u1,y0,y1)};
  const glass=(u0,u1,y0,y1)=>{const L=u1-u0,m=(u0+u1)/2;k==='h'?gl.flat(L,y1-y0,.03,x+m,Y+y0,y,'#fff'):gl.flat(.03,y1-y0,L,x,Y+y0,y+m,'#fff')};
  const q0=-TH/2+.002,q1=1+TH/2-.002,full=h===H,os=outA?-1:1;
  if(isD(e)){const[,c,ty]=DOORS[numOf(e)]||DOORS[0],fc=ty==='open'?'#e2b98c':W;seg(q0,.1,0,h);seg(.9,q1,0,h);bar(.08,.16,0,Math.min(h,1.72),.18,fc);bar(.84,.92,0,Math.min(h,1.72),.18,fc);bar(.1,.9,-.01,.035,.2,'#e6cfae');
    if(full){seg(.1,.9,1.72,H);bar(.08,.92,1.64,1.74,.18,fc);if(ty!=='open'){if(shut){if(ty==='glass'){bar(.16,.84,.02,.2,.07,c);bar(.16,.84,1.52,1.64,.07,c);bar(.16,.25,.2,1.52,.07,c);bar(.75,.84,.2,1.52,.07,c);glass(.25,.75,.2,1.52)}else{bar(.16,.84,.02,1.64,.07,c);bar(.27,.73,.22,.72,.085,W);bar(.3,.7,.25,.69,.09,c);if(ty)for(const s of[-1,1])put(shape(ty==='star'?ss:hs,.15),s,.5,1.15,ty==='star'?'#ffe88f':W,-.02);else{bar(.27,.73,.92,1.44,.085,W);bar(.3,.7,.95,1.41,.09,c)}}bar(.72,.77,.8,.86,.13,'#f2c14e')}
      else{const s=room?-.38:.38,g=ty==='glass';if(k==='h'){b.box(.06,1.6,.66,x+.19,Y+.02,y+s,g?'#d9f0fa':c,.02);b.ball(.035,x+.24,Y+.82,y+s*1.6,'#f2c14e')}else{b.box(.66,1.6,.06,x+s,Y+.02,y+.19,g?'#d9f0fa':c,.02);b.ball(.035,x+s*1.6,Y+.82,y+.24,'#f2c14e')}
        if(ty==='heart'||ty==='star')for(const d of[-1,1])k==='h'?b.add(shape(ty==='star'?ss:hs,.15),x+.19+d*.034,Y+1.15,y+s,ty==='star'?'#ffe88f':W,0,d*Math.PI/2,0):b.add(shape(ty==='star'?ss:hs,.15),x+s,Y+1.15,y+.19+d*.034,ty==='star'?'#ffe88f':W,0,d>0?0:Math.PI,0)}}}}
  else if(isW(e)&&full){const ty=(WINS[numOf(e)]||WINS[0])[1];
    if(ty==='round'||ty==='heart'){seg(q0,q1,0,H);for(const s of[-1,1]){if(ty==='round'){put(new T.CircleGeometry(.37,28),s,.5,1.2,W,.012);put(new T.CircleGeometry(.29,28),s,.5,1.2,'#cfeefb',.02);put(new T.PlaneGeometry(.04,.58),s,.5,1.2,W,.032);put(new T.PlaneGeometry(.58,.04),s,.5,1.2,W,.034)}else{put(shape(hs,.42),s,.5,1.18,W,.012);put(shape(hs,.32),s,.5,1.18,'#e4f6ff',.02)}const g=ty==='round'?new T.CircleGeometry(.29,28):shape(hs,.32),q=s*(t+.045);k==='h'?gl.add(g,x+.5,Y+(ty==='round'?1.2:1.18),y+q,'#fff',0,s>0?0:Math.PI,0):gl.add(g,x+q,Y+(ty==='round'?1.2:1.18),y+.5,'#fff',0,s*Math.PI/2,0)}}
    else{const big=ty==='big',y0=big?.2:.72,y1=big?1.78:1.62;seg(q0,q1,0,y0);seg(q0,q1,y1,H);seg(q0,.14,y0,y1);seg(.86,q1,y0,y1);bar(.1,.9,y0-.04,y0+.04,.24,W);bar(.12,.88,y1-.04,y1+.02,.17,W);bar(.12,.18,y0,y1,.17,W);bar(.82,.88,y0,y1,.17,W);
      if(ty==='stain'){for(let i=0;i<4;i++)for(let j=0;j<4;j++)bar(.18+i*.16,.34+i*.16,y0+.04+j*.21,y0+.25+j*.21,.03,RB[(i+j*2)%6]);for(let i=1;i<4;i++){bar(.17+i*.16,.19+i*.16,y0,y1,.06,W);bar(.18,.82,y0+.03+i*.21,y0+.05+i*.21,.06,W)}}
      else{if(!big)bar(.16,.84,1.15,1.19,.08,W);bar(.48,.52,y0,y1,.08,W);glass(.15,.85,y0+.02,y1-.02)}
      if(ty==='box'){const s=os*.17;bar(.12,.88,.5,.68,.2,'#c98f63',s);for(let i=0;i<5;i++){const u=.2+i*.15,p=k==='h'?[x+u,y+s]:[x+s,y+u];b.ball(.075,p[0],Y+.72,p[1],'#7fc27a');b.ball(.05,p[0],Y+.8+i%2*.03,p[1],['#f79ab4','#fff','#f9d65c','#f79ab4','#c9a8f2'][i])}}
      if(ty==='curt')for(const s of[-1,1]){const f=s*.1;bar(.06,.94,1.62,1.67,.05,'#c98f63',f);bar(.1,.3,.66,1.64,.045,'#f79ab4',f);bar(.7,.9,.66,1.64,.045,'#f79ab4',f);bar(.15,.17,.66,1.64,.06,'#fbc3d2',f);bar(.24,.26,.66,1.64,.06,'#fbc3d2',f);bar(.74,.76,.66,1.64,.06,'#fbc3d2',f);bar(.83,.85,.66,1.64,.06,'#fbc3d2',f)}}}
  else{seg(q0,q1,0,h);if(isW(e))bar(.12,.88,h-.02,h+.05,.2,'#bfe6fa')}
  if(h===LOW)bar(q0,q1,h,h+.03,TH+.02,W);else bar(q0,q1,h,h+.05,TH+.03,W)}
const poly=(b,V,F,c)=>{for(const f of F){const P=[];for(let i=1;i<f.length-1;i++)P.push(...V[f[0]],...V[f[i]],...V[f[i+1]]);const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.computeVertexNormals();b.add(g,0,0,0,c)}};
// 네모 한 칸 위의 지붕. 첫 번째 네모(first)에만 굴뚝이나 깃발
export function roof(b,x,y,w,d,TY,st,c,O,first){const o=.38,X0=x-o,X1=x+w+o,Z0=y-o,Z1=y+d+o,lx=w>=d,mn=Math.min(w,d),y0=TY+.02,mx=(X0+X1)/2,mz=(Z0+Z1)/2,wl=O[1],chim=(px,pz,py)=>{b.box(.5,1,.5,px,py,pz,'#e9b49b',.03);b.box(.6,.12,.6,px,py+1,pz,W,.03)};
  if(st===3){b.box(w+.24,.14,d+.24,x+w/2,TY-.02,y+d/2,W,.03);b.flat(w-.1,.03,d-.1,x+w/2,TY+.115,y+d/2,'#efe3d2');const P=(X,Z,L,D)=>{b.box(L,.4,D,X,TY+.1,Z,c,.04);b.box(L+.08,.07,D+.08,X,TY+.5,Z,W,.03)};P(x+w/2,y,w+.16,.16);P(x+w/2,y+d,w+.16,.16);P(x,y+d/2,.16,d+.16);P(x+w,y+d/2,.16,d+.16);return}
  b.box(w+2*o,.12,d+2*o,x+w/2,TY-.06,y+d/2,W,.03);
  if(st===1||st===4){const h=st===1?Math.min(3,mn*.5+.4):Math.min(2.6,mn*.42+.35),S=(st===1?lx?Z1-Z0:X1-X0:lx?Z1-Z0:X1-X0)/2,N=st===1?2:14,pt=i=>{const a=Math.PI*i/N;return st===1?[(i-1)*S,i===1?h:0]:[-Math.cos(a)*S,Math.sin(a)*h]},L0=lx?X0:Z0,L1=lx?X1:Z1,C=lx?mz:mx,at=(l,[u,v])=>lx?[l,y0+v,C+u]:[C+u,y0+v,l];
    for(let i=0;i<N;i++){const p=pt(i),q=pt(i+1),V=[at(L0,p),at(L1,p),at(L1,q),at(L0,q)];poly(b,V,[lx?[3,2,1,0]:[0,1,2,3]],c)}
    // 양 끝의 세모(반달) 벽
    const e0=(lx?x:y)-.04,e1=(lx?x+w:y+d)+.04,k=.86;for(const[l,s]of[[e0,-1],[e1,1]]){const V=[];for(let i=0;i<=N;i++){const[u,v]=pt(i);V.push(at(l,[u*k,v*k]))}const I=V.map((_,i)=>i);poly(b,V,[(s>0)===lx?I:[...I].reverse()],wl);const m=at(l+s*.02,[0,h*.42]);b.add(new T.CircleGeometry(Math.min(.34,h*.2),22),...m,W,0,lx?s*Math.PI/2:s>0?0:Math.PI,0);const m2=at(l+s*.03,[0,h*.42]);b.add(new T.CircleGeometry(Math.min(.25,h*.15),22),...m2,'#bfe6fa',0,lx?s*Math.PI/2:s>0?0:Math.PI,0)}
    if(st===1){const a=at(L0,[0,h]),z=at(L1,[0,h]);b.box(lx?L1-L0+.06:.16,.1,lx?.16:L1-L0+.06,(a[0]+z[0])/2,a[1]-.05,(a[2]+z[2])/2,W,.03)}if(first)chim(lx?x+w*.25:x+w*.32,lx?y+d*.32:y+d*.25,TY+h*(st===1?.5:.65));return}
  const h=st===2?Math.min(5,mn*.75+1.6):Math.min(2.4,mn*.4+.5),ins=st===2?mn/2+o:mn/2+o,r=lx?[[X0+ins,mz],[X1-ins,mz]]:[[mx,Z0+ins],[mx,Z1-ins]],V=[[X0,y0,Z0],[X1,y0,Z0],[X1,y0,Z1],[X0,y0,Z1],[r[0][0],y0+h,r[0][1]],[r[1][0],y0+h,r[1][1]]];
  poly(b,V,lx?[[3,2,5,4],[1,0,4,5],[0,3,4],[2,1,5]]:[[2,1,4,5],[0,3,5,4],[1,0,4],[3,2,5]],c);
  if(st===2){for(const[a,z]of r){b.ball(.16,a,y0+h+.08,z,'#f2c14e');b.cyl(.025,.03,.8,a,y0+h+.1,z,W,8);b.add(new T.ConeGeometry(.17,.5,3),a+.26,y0+h+.72,z,'#f79ab4',0,0,-Math.PI/2)}for(const[a,z]of[[X0+.1,Z0+.1],[X1-.1,Z0+.1],[X1-.1,Z1-.1],[X0+.1,Z1-.1]]){b.cyl(.3,.3,.7,a,TY-.3,z,wl,14);b.cyl(.01,.42,.95,a,TY+.4,z,c,14);b.ball(.07,a,TY+1.38,z,'#f2c14e')}}
  else if(first)chim(x+w*.25,y+d*.35,TY+h*.35)}
// 마당 길 한 칸
export function path(b,x,y,n){const p=PATHS[n-1];if(!p)return;const f=(w,d,a,c,q,h=.02)=>b.flat(w,h,d,x+a,-.014,y+c,q),v=(x*7+y*13)%5;
  if(n===1){f(1,1,.5,.5,'#cfe0bb',.012);for(const[a,c,w,d]of(x+y)%2?[[.27,.27,.46,.46],[.76,.24,.42,.4],[.24,.76,.4,.42],[.73,.72,.48,.48]]:[[.5,.26,.92,.44],[.25,.75,.42,.44],[.74,.75,.46,.44]])b.box(w,.035,d,x+a,-.02,y+c,(v+w*10|0)%2?'#e4dfe6':'#d5cfd9',.015)}
  if(n===2)for(let k=0;k<4;k++)f(1,.235,.5,.125+k*.25,(x+k+y*3)%3?'#dcb384':'#cfa474');
  if(n===3){f(1,1,.5,.5,'#f6e4b8');for(let k=0;k<3;k++)f(.07,.07,(k*.37+v*.13)%1*.8+.1,(k*.51+v*.21)%1*.8+.1,'#e5cd96',.025)}
  if(n===4)for(let k=0;k<4;k++){const a=(k*.41+v*.17)%1*.8+.1,c=(k*.29+v*.31)%1*.8+.1,q=['#f79ab4','#fff','#f9dc86','#c9b2ee'][(k+v)%4];b.ball(.055,x+a,.045,y+c,q,1,.6,1);b.ball(.022,x+a,.075,y+c,'#f7b84e')}
  if(n===5)for(let r=0;r<4;r++)for(let k=0;k<2;k++)f(.47,.22,k*.5+.25,r*.25+.125,(k+r+x+y)%2?'#f2b6bb':'#eba3aa');
  if(n===6)for(let k=0;k<6;k++)f(1,1/6,.5,(k+.5)/6,RB[k]);
  if(n===7){f(1,1,.5,.5,'#ece6dd',.012);for(let k=0;k<9;k++)b.ball(.1,x+(k%3)*.32+.18+(k+v)%2*.05,-.005,y+(k/3|0)*.32+.18,k%2?'#fffdf9':'#e6dfd6',1.15,.3,1)}}
// 방 바닥 한 칸
export function floorTile(b,F,x,y,Y){if(F[1]==='wood')for(let k=0;k<3;k++)b.flat(1,.05,.325,x+.5,Y-.03,y+.17+k*.333,(x+k+y*2)%3?F[2]:F[3]);else if(F[1]==='rain')b.flat(1,.05,1,x+.5,Y-.03,y+.5,RB[(x+y)%6]);else b.flat(1,.05,1,x+.5,Y-.03,y+.5,(x+y)%2?F[2]:F[3])}
