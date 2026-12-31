// 화장을 그리는 부분. 옷장 인형(index.html의 doll)과 메이크업 방(makeup.js)이 함께 씀. clean()이 쓰므로 index.html의 큰 스크립트보다 먼저 불러올 것.
// 화장은 옷차림 st.mk = {l 입술색, b 볼색, e 눈두덩색, g 반짝이 [[x,y,색번호]], s 스티커 [[이름,x,y,크기,돌림]]}. 자리는 모두 큰 얼굴 좌표(1024x1536).
// 인형 얼굴에는 AT만큼 줄여 그대로 그림. 그림은 tools/closet_makeup.py가 만듦(FACE·SHUT·LIP·LID는 그 안의 자른 자리와 같아야 함).
const FACEUP=(()=>{
const FACE=[60,120],SHUT=[210,690],LIP=[412,980],LID=[210,660],AT=[468.7-348.6*.2688,.2688,286.7-794.6*.2628,.2628];
// 앞의 여덟은 연한 색
const COL={l:['#ffc4d0','#ffb6bd','#ffbfa6','#f6adcc','#dfb0e2','#ff9fb0','#ff9f88','#d99c92','#f2788f','#e8436a','#d8273a','#f0805a','#c25a78','#a8457f','#f59ab5','#b5653f'],b:['#ffc2cf','#ffcdb0','#ffbcd9','#e9bde6','#ffb9b2','#ffd096','#d9b8fa','#ffa8b9','#ff8fa3','#ff9e7d','#f57fa8','#e88bc0','#ffb08a','#d98a8a','#ff6f8b','#f28a6a'],e:['#ffc6d8','#ffd3ae','#ffe58f','#c9ecb0','#b0e8dd','#bcdcff','#d5c4ff','#efc6f2','#f7a8c0','#c9a2ea','#8fc3f2','#8ed8b8','#f5c25e','#e08a62','#9a86d6','#5f9fd0','#3fb5b0','#e45d8f','#b98a6a','#8a8f9c']},NAME={l:'립',b:'볼터치',e:'아이섀도'};
const GL=['#ffd34d','#dfe6f2','#ff9fc6','#8fd4ff'],EG=[...GL,'#c9a2ff'],ST={star:'금색 별',heart:'하트',daisy:'데이지',butter:'나비',snow:'눈꽃',rainbow:'무지개',gem:'보석',berry:'딸기',moon:'초승달',pearl:'진주',bow:'리본',cat:'고양이 수염',shoot:'별똥별',cloud:'구름',cherry:'체리',crown:'왕관',jewel:'이마 보석',scale:'인어 비늘',vine:'꽃 넝쿨',bunny:'토끼 수염'};
const SPOT={cat:[511,925,440],bunny:[511,925,440],jewel:[511,560,300],crown:[511,560,170],vine:[330,900,190],scale:[700,900,190]};
const PIC=['face','shut','lip','lid','lids',...['lip','blush','lid','glit','foam','spray','towel','gloss','brush','comb','mirror','pack'].map(k=>'t_'+k),...Object.keys(ST).map(k=>'s_'+k)].map(k=>'mk_'+k);
const num=(v,a,b)=>Number.isFinite(+v)?Math.max(a,Math.min(b,Math.round(v*100)/100)):a,hex=v=>typeof v==='string'&&/^#[0-9a-f]{6}$/.test(v)?v:'';
function ok(m){if(!m||typeof m!=='object')return null;const r={l:hex(m.l),b:hex(m.b),e:hex(m.e),eg:num(m.eg,0,EG.length)|0,g:(Array.isArray(m.g)?m.g:[]).filter(Array.isArray).slice(0,80).map(p=>[num(p[0],0,1024),num(p[1],0,1536),num(p[2],0,3)|0]),s:(Array.isArray(m.s)?m.s:[]).filter(p=>Array.isArray(p)&&ST[p[0]]).slice(0,12).map(p=>[p[0],num(p[1],0,1024),num(p[2],0,1536),num(p[3],40,700),num(p[4],-7,7)])};return r.l||r.b||r.e||r.eg||r.g.length||r.s.length?r:null}
// 알파만 있는 그림에 색을 입힘
const dyes={};function tint(k,c){const id=k+c;if(dyes[id])return dyes[id];const i=typeof k==='string'?I[k]:k;if(!i)return null;const e=document.createElement('canvas');e.width=i.width;e.height=i.height;const x=e.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-in';x.fillStyle=c;x.fillRect(0,0,e.width,e.height);return typeof k==='string'?dyes[id]=e:e}
function lay(c,p,x,y,a){if(!p||a<=0)return;c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.85*a;c.drawImage(p,x,y);c.globalCompositeOperation='source-over';c.globalAlpha=.22*a;c.drawImage(p,x,y);c.restore()}
function cheeks(c,col,a){c.save();for(const x of[325,699]){for(const[op,k]of[['multiply',.5],['source-over',.2]]){c.globalCompositeOperation=op;const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,col+'ff');g.addColorStop(.45,col+'a8');g.addColorStop(1,col+'00');c.globalAlpha=k*a;c.fillStyle=g;c.save();c.translate(x,915);c.scale(92,66);c.beginPath();c.arc(0,0,1,0,7);c.fill();c.restore()}}c.restore()}
const twink=(c,x,y,r)=>{c.beginPath();for(let i=0;i<8;i++){const q=i%2?r*.34:r;c.lineTo(x+Math.cos(i*Math.PI/4)*q,y+Math.sin(i*Math.PI/4)*q)}c.closePath();c.fill()};
// 뿌린 반짝이와 스티커는 눈(눈동자와 속눈썹)을 덮지 않음
const BALL=[[330,796],[692,796]],BR=[100,60],onEye=(x,y,p=0)=>BALL.some(([a,b])=>((x-a)/(BR[0]+p))**2+((y-b)/(BR[1]+p))**2<1);
// 스티커를 눈 위로 끌면 눈 둘레로 비켜 감
function off(s){const p=s[3]*.35;for(const[a,b]of BALL){const rx=BR[0]+p,ry=BR[1]+p,dx=s[1]-a,dy=s[2]-b,q=Math.hypot(dx/rx,dy/ry);if(q<1){s[1]=a+(q?dx/q:0);s[2]=b+(q?dy/q:ry)}}}
function spare(c){c.beginPath();c.rect(-2000,-2000,6000,6000);for(const[a,b]of BALL){c.moveTo(a+BR[0],b);c.ellipse(a,b,BR[0],BR[1],0,0,Math.PI*2)}c.clip('evenodd')}
// 눈두덩 반짝이: 눈두덩 그림 안에만 뿌림. 자리는 늘 같음
const sparks={};function sparkle(k,n){const id=k+n;if(sparks[id])return sparks[id];const i=I[k];if(!i)return null;const w=i.width,h=i.height,e=document.createElement('canvas');e.width=w;e.height=h;const c=e.getContext('2d');c.drawImage(i,0,0);const d=c.getImageData(0,0,w,h).data;c.clearRect(0,0,w,h);
  let s=7;const rnd=()=>(s=s*16807%2147483647)/2147483647,dot=(x,y,r)=>{c.beginPath();c.arc(x,y,r,0,7);c.fill()};
  for(let got=0,t=0;got<170&&t<30000;t++){const x=rnd()*w|0,y=rnd()*h|0;if(d[(y*w+x)*4+3]<150)continue;got++;const big=got%11===0;c.fillStyle=got%4?EG[n-1]:'#ffffff';if(big){twink(c,x,y,10);c.fillStyle='#ffffff';dot(x,y,2.2)}else dot(x,y,1.6+rnd()*2)}
  return sparks[id]=e}
function shine(c,k,n,a){const p=n&&a>0&&sparkle(k,n);if(!p)return;c.save();c.globalAlpha=a;c.shadowColor=EG[n-1];c.shadowBlur=3;c.drawImage(p,LID[0],LID[1]);c.restore()}
function glit(c,G){c.save();spare(c);for(let i=0;i<G.length;i++){const[x,y,k]=G[i],r=9+i*7%5*1.6;c.fillStyle=GL[k];twink(c,x,y,r);c.fillStyle='#ffffffd8';c.beginPath();c.arc(x,y,r*.24,0,7);c.fill()}c.restore()}
function stick(c,L){c.save();spare(c);for(const[k,x,y,s,r]of L){const i=I['mk_s_'+k];if(!i)continue;const z=s/Math.max(i.width,i.height);c.save();c.translate(x,y);c.rotate(r);c.scale(z,z);c.drawImage(i,-i.width/2,-i.height/2);c.restore()}c.restore()}
// 표정마다 입 모양이 달라서, 인형 그림에서 입을 찾아 입술 자리를 만듦. 벌린 입은 둘레만 칠함
const mouths={};function mouth(x){if(mouths[x])return mouths[x];const X=466,Y=325,w=92,h=52,e=document.createElement('canvas');e.width=w;e.height=h;const c=e.getContext('2d',{willReadFrequently:true});for(const k of['body',x]){const p=META.pos[k];if(p&&I[k])c.drawImage(I[k],p[0]-X,p[1]-Y)}
  const D=c.getImageData(0,0,w,h),d=D.data,m=new Float32Array(w*h);for(let i=0;i<w*h;i++){const r=d[i*4],g=d[i*4+1],b=d[i*4+2];m[i]=(r-g>42||(r+g+b)/3<150)&&d[i*4+3]>200?1:0}
  const at=(M,a,b)=>a>=0&&b>=0&&a<w&&b<h?M[b*w+a]:0,F=new Float32Array(w*h);
  // 가까이 붙은 것끼리 묶어, 입 자리에 있는 가장 큰 덩어리만 남김(턱선, 볼의 빗금, 코는 뺌)
  const seen=new Uint8Array(w*h);let best=null;for(let s=0;s<w*h;s++){if(!m[s]||seen[s])continue;const L=[s];seen[s]=1;for(let q=0;q<L.length;q++){const a=L[q]%w,b=L[q]/w|0;for(let v=-2;v<=2;v++)for(let u=-2;u<=2;u++){const A=a+u,B=b+v,z=B*w+A;if(at(m,A,B)&&!seen[z]){seen[z]=1;L.push(z)}}}
    let l=w,r=0,t=h,u=0;for(const z of L){l=Math.min(l,z%w);r=Math.max(r,z%w);t=Math.min(t,z/w|0);u=Math.max(u,z/w|0)}if(r-l<68&&Math.abs((l+r)/2-46)<14&&t>2&&t<30&&(!best||L.length>best.L.length))best={L,t,u}}
  const tall=best&&best.u-best.t>17;if(best){const M=new Float32Array(w*h);for(const z of best.L)M[z]=1;for(let j=0;j<h;j++){let l=-1,r=-1;for(let i=0;i<w;i++)if(M[j*w+i]){if(l<0)l=i;r=i}if(l>=0)for(let i=l;i<=r;i++)F[j*w+i]=1}}
  const morph=(M,q,grow)=>{const R=new Float32Array(w*h);for(let j=0;j<h;j++)for(let i=0;i<w;i++){let v=grow?0:1;for(let b=-q;b<=q;b++)for(let a=-q;a<=q;a++)if(a*a+b*b<=q*q+1){const z=at(M,i+a,j+b);v=grow?Math.max(v,z):Math.min(v,z)}R[j*w+i]=v}return R},out=morph(F,1,true),inn=tall?morph(F,3,false):new Float32Array(w*h);
  for(let i=0;i<w*h;i++){let v=0,n=0;const a=i%w,b=i/w|0;for(let q=-1;q<=1;q++)for(let p=-1;p<=1;p++){v+=at(out,a+p,b+q)-at(inn,a+p,b+q)*.95;n++}d[i*4]=d[i*4+1]=d[i*4+2]=255;d[i*4+3]=Math.max(0,v/n)*235}c.putImageData(D,0,0);return mouths[x]={e,X,Y}}
// 표정마다 눈두덩 자리: [왼눈 감음, 오른눈 감음, 아래로 옮길 만큼]
const EYE={x_sleep:[1,1,0],x_happy:[1,1,-16],x_joy:[1,1,-38],x_wink:[0,1,-10],x_tongue:[1,0,-10],x_grin:[0,0,28],x_smile:[0,0,20],x_sleepy:[0,0,30]};
function eyes(c,col,g,x){const[l,r,d]=EYE[x]||[0,0,0];[l,r].forEach((s,i)=>{c.save();c.beginPath();c.rect(i?511:0,0,i?513:511,1536);c.clip();const k=s?'mk_lids':'mk_lid';c.translate(0,s||l===r?d:0);if(col)lay(c,tint(k,col),LID[0],LID[1],1);shine(c,k,g,1);c.restore()})}
// 인형 얼굴: skin은 표정 바로 위, deco는 앞머리 위
function skin(c,o){const m=o.mk;if(!m)return;c.save();c.translate(AT[0],AT[2]);c.scale(AT[1],AT[3]);if(m.b)cheeks(c,m.b,1);if(m.e||m.eg)eyes(c,m.e,m.eg,o.x);glit(c,m.g);c.restore();if(m.l){const q=mouth(o.x||'x_basic');lay(c,tint(q.e,m.l),q.X,q.Y,.95)}}
function deco(c,o){const m=o.mk;if(!m||!m.s.length)return;c.save();c.translate(AT[0],AT[2]);c.scale(AT[1],AT[3]);stick(c,m.s);c.restore()}

return{ok,skin,deco,tint,lay,cheeks,twink,glit,stick,shine,spare,onEye,off,num,COL,NAME,GL,EG,ST,SPOT,PIC,FACE,SHUT,LIP,LID}})();
