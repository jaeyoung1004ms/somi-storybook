// 소미섬의 세계: 블록 목록, 도트 무늬, 섬 모양 만들기, 빛, 화면에 그릴 모양. 놀이는 game.js
// 블록 번호가 기록에 들어가므로 BL은 맨 뒤에만 더할 것. 무늬는 '함수:색:둘째색'으로 적으면 저절로 그려짐(TILE)
import * as T from '../lib/three.module.min.js';
export const N=64,H=36,SEA=7,A=N*N,NC=A*H,CH=16,CN=N/CH;
export const id=(x,y,z)=>x+z*N+y*A,inb=(x,y,z)=>x>=0&&x<N&&z>=0&&z<N&&y>=0&&y<H;
export const DIR=[[0,1],[1,0],[0,-1],[-1,0]];
// 모양: 0 네모, 1 풀꽃, 2 반 칸, 3 계단, 4 지붕, 5 문, 6 울타리, 7 횃불, 8 사다리, 9 물
// [이름, 모양, 무늬(위,옆,아래 또는 하나), 빛(0~15)]
export const BL=[null,
 ['잔디',0,'gtop:#8ecf6b,gside:#8ecf6b:#b98a5e,speck:#b98a5e'],['흙',0,'speck:#b98a5e'],['모래',0,'speck:#f1dfa8'],['돌',0,'stone:#a9abb8'],['조약돌',0,'cobble:#a4a6b4'],
 ['통나무',0,'ltop:#d9b07c:#8f6844,lside:#8f6844,ltop:#d9b07c:#8f6844'],['나뭇잎',0,'leaf:#5fae58'],['벚꽃 잎',0,'leaf:#f7a9c6'],['눈 덮인 땅',0,'gtop:#f7fbff,gside:#f7fbff:#b98a5e,speck:#b98a5e'],['눈',0,'gtop:#f7fbff'],
 ['얼음',0,'ice:#b5e0f7'],['물',9,'speck:#4fb0e8'],['맨 밑바닥',0,'cobble:#6d6a7c'],
 ['나무판',0,'plank:#dfae72'],['분홍 나무판',0,'plank:#f7afc4'],['하늘 나무판',0,'plank:#9fcff2'],['노란 나무판',0,'plank:#f8d878'],['민트 나무판',0,'plank:#a3dcc2'],['보라 나무판',0,'plank:#c3aeee'],['하얀 나무판',0,'plank:#f7efe4'],['초코 나무판',0,'plank:#8c6147'],
 ['빨간 벽돌',0,'brick:#d9705f'],['분홍 벽돌',0,'brick:#f093aa'],['하얀 벽돌',0,'brick:#eee6df'],['하늘 벽돌',0,'brick:#86b9e6'],['돌벽돌',0,'brick:#a2a3b2'],
 ['하얀 벽',0,'wool:#fdf8f0'],['분홍 벽',0,'wool:#fbc0d0'],['하늘 벽',0,'wool:#b7dcf7'],['노란 벽',0,'wool:#fbe49a'],['민트 벽',0,'wool:#b9e6cf'],['보라 벽',0,'wool:#d3c2f4'],['빨간 벽',0,'wool:#e8696b'],['까만 벽',0,'wool:#575060'],
 ['유리',0,'glass:#e6f6ff'],['분홍 유리',0,'glass:#ffb3cf'],['하늘 유리',0,'glass:#7cc4f5'],
 ['쿠키',0,'cookie:#e0a968'],['초콜릿',0,'choco:#7d4f3a'],['사탕',0,'candy:#fff:#f4708f'],['생크림',0,'wool:#fffaf2'],['딸기 크림',0,'speck:#ffbfd0'],['젤리',0,'jelly:#93dd84'],['무지개',0,'rain'],
 ['황금',0,'gem:#fbd04e'],['보석',0,'gem:#a98cf2'],['전등',0,'lamp:#ffe9a0',15],['별 전등',0,'star:#8d7be8',14],['책장',0,'plank:#dfae72,books,plank:#dfae72'],['호박등',0,'speck:#f0953f,pump:#f0953f,speck:#f0953f',14],
 ['체크 바닥',0,'check:#ffffff:#f7afc4'],['대리석',0,'marble:#f3eef2'],['짚단',0,'ltop:#f3d678:#d9ad4e,hay:#eac662,ltop:#f3d678:#d9ad4e'],['흙길',0,'cobble:#cfae83'],
 ['빨간 지붕',4,'roof:#df6464'],['분홍 지붕',4,'roof:#f48bac'],['하늘 지붕',4,'roof:#6fb0e8'],['보라 지붕',4,'roof:#9d85e2'],['민트 지붕',4,'roof:#73c7a6'],['초코 지붕',4,'roof:#8a5a43'],
 ['나무 계단',3,'plank:#dfae72'],['돌 계단',3,'brick:#a2a3b2'],['벽돌 계단',3,'brick:#d9705f'],['하얀 계단',3,'plank:#f7efe4'],['분홍 계단',3,'plank:#f7afc4'],
 ['나무 반 칸',2,'plank:#dfae72'],['돌 반 칸',2,'brick:#a2a3b2'],['하얀 반 칸',2,'plank:#f7efe4'],['분홍 반 칸',2,'plank:#f7afc4'],
 ['나무 문',5,'doorA:#c98a56,doorB:#c98a56'],['분홍 문',5,'doorA:#f48bac,doorB:#f48bac'],['하얀 문',5,'doorA:#f4ece2,doorB:#f4ece2'],
 ['나무 울타리',6,'plank:#dfae72'],['하얀 울타리',6,'plank:#f7efe4'],['사다리',8,'ladder:#c08a55'],['횃불',7,'torch',14],
 ['빨간 튤립',1,'tulip:#ee5b67'],['데이지',1,'daisy:#ffffff'],['라벤더',1,'lav:#a98cf2'],['해바라기',1,'daisy:#fbc638'],['분홍 꽃',1,'tulip:#f78fb3'],['풀',1,'grass:#6dbb58'],['버섯',1,'shroom:#e8584f'],['파란 꽃',1,'daisy:#7fb8f5'],
 ['단풍잎',0,'leaf:#f0964a'],['야자 잎',0,'leaf:#7cc35a'],['진한 잎',0,'leaf:#3f8a63'],['구름',0,'wool:#f3f8ff'],['밭 흙',0,'furrow:#9a6c4b']];
export const WATER=12,ROCK=13,GRASS=1,SHAPE=BL.map(b=>b?b[1]:-1),LIT=BL.map(b=>b?.[3]||0);
const isGlass=BL.map(b=>!!b&&b[2].startsWith('glass'));
export const SOLID=SHAPE.map((s,i)=>i>0&&s!==1&&s!==7&&s!==8&&s!==9);
const FULL=SHAPE.map((s,i)=>s===0&&!isGlass[i]),NAT=new Set([1,2,3,4,7,8,9,10,11,77,78,79,80,81,82,83,84,85,86,87]);
export const natural=b=>NAT.has(b)||b===WATER,leafy=b=>/잎/.test(BL[b]?.[0]||'');
// 빛이 지나가며 줄어드는 만큼. 99는 못 지나감
const LC=BL.map((b,i)=>!b?0:leafy(i)?1:FULL[i]?99:[0,0,2,2,3,1,0,0,0,1][b[1]]);
export const FLAT=i=>[1,5,7,8].includes(SHAPE[i]);
// ---------- 도트 무늬 ---------- 16x16
const rng=s=>{let a=2166136261;for(const c of String(s))a=Math.imul(a^c.charCodeAt(0),16777619);return()=>{a=Math.imul(a^a>>>15,a|1);a^=a+Math.imul(a^a>>>7,a|61);return((a^a>>>14)>>>0)/4294967296}};
const hex=c=>{c=c.slice(1);if(c.length===3)c=[...c].map(q=>q+q).join('');return[0,2,4].map(i=>parseInt(c.slice(i,i+2),16))},mix=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k),sh=(c,k)=>mix(c,k>0?[255,255,255]:[74,40,64],Math.abs(k));
function paint(key,img){const[fn,c1='#ffffff',c2]=key.split(':'),r=rng(key),c=hex(c1),d=c2?hex(c2):c,P=(x,y,q,a=255)=>{if(x<0||y<0||x>15||y>15)return;const i=(x+y*16)*4;img[i]=q[0];img[i+1]=q[1];img[i+2]=q[2];img[i+3]=a},each=f=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++){const q=f(x,y);if(q)P(x,y,q)}},amt=a=>[-a,-a/2,0,0,0,a/2,a][r()*7|0],spk=(q,a)=>sh(q,amt(a));
 const F={
  furrow:()=>each((x,y)=>spk(sh(c,[-.16,-.05,.07,.02][y%4]),.09)),speck:()=>each(()=>spk(c,.13)),gtop:()=>each(()=>spk(c,.16)),wool:()=>each((x,y)=>sh(c,((x+y)%4===0?-.045:(x-y+16)%4===0?.05:0)+amt(.03))),
  gside:()=>{const e=[...Array(16)].map(()=>3+(r()*3|0));each((x,y)=>y<e[x]?spk(c,.14):spk(d,.13))},
  stone:()=>{each(()=>spk(c,.06));for(let k=0;k<9;k++){let x=r()*16|0,y=r()*16|0,n=2+r()*4|0;const q=sh(c,r()<.5?-.16:.18);while(n--)P(x++&15,y,q)}},
  cobble:()=>{const S=[...Array(9)].map((_,i)=>[(i%3)*5.3+r()*4,(i/3|0)*5.3+r()*4,amt(.14)]);each((x,y)=>{let a=99,b=99,v=0;for(const[p,q,k]of S)for(const ox of[-16,0,16])for(const oy of[-16,0,16]){const D=Math.hypot(x-p-ox,y-q-oy);if(D<a){b=a;a=D;v=k}else if(D<b)b=D}return b-a<1.1?sh(c,-.28):sh(c,v+.05+amt(.04))})},
  ltop:()=>each((x,y)=>{const D=Math.max(Math.abs(x-7.5),Math.abs(y-7.5))|0;return D>=7?spk(d,.1):D%2?sh(c,-.14+amt(.05)):spk(c,.05)}),lside:()=>{const s=[...Array(16)].map(()=>amt(.2));each((x,y)=>sh(c,s[x]+(r()<.12?-.16:0)))},
  leaf:()=>each(()=>sh(c,[-.3,-.16,-.07,0,0,.12,.25][r()*7|0])),ice:()=>{each((x,y)=>sh(c,((x+y)%9<2?.4:0)+amt(.05)))},
  plank:()=>{const J=[4,12,8,14];each((x,y)=>{const w=y>>2;return y%4===3?sh(c,-.24):x===J[w]?sh(c,-.2):sh(c,amt(.06)+(w%2?.04:-.02))})},
  brick:()=>each((x,y)=>{const w=y>>2;return y%4===3||x%8===(w%2?3:7)?sh(c,.42):sh(c,[0,-.06,.05,-.03][(w*2+((x+(w%2?4:0))>>3))%4]+amt(.05))}),
  glass:()=>{each(()=>null);for(let i=0;i<16;i++)for(const[x,y]of[[i,0],[i,15],[0,i],[15,i]])P(x,y,sh(c,-.12));for(const[x,y]of[[3,6],[4,5],[5,4],[6,3],[4,8],[5,7],[6,6],[7,5],[8,4],[11,12],[12,11]])P(x,y,sh(c,.5));if(c1!=='#e6f6ff')each((x,y)=>(x+y)%2&&x>0&&x<15&&y>0&&y<15?sh(c,.15):null)},
  cookie:()=>{each(()=>spk(c,.08));for(const[x,y]of[[3,3],[10,2],[13,8],[6,8],[2,12],[9,13]])for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])P(x+a,y+b,[110,64,44])},
  choco:()=>each((x,y)=>{const a=x%8,b=y%8;return a===7||b===7?sh(c,-.3):a===0||b===0?sh(c,.25):sh(c,amt(.04))}),candy:()=>each((x,y)=>(x+y)%8<4?sh(d,amt(.05)):c),
  jelly:()=>{each((x,y)=>x===0||y===0||x===15||y===15?sh(c,-.15):spk(c,.05));for(const[x,y]of[[3,3],[4,3],[3,4],[10,9],[11,9]])P(x,y,[255,255,255])},
  rain:()=>each((x,y)=>sh(hex(['#ff8fa3','#ffbe85','#ffe27d','#a4df98','#93cdf6','#bfa8f2'][Math.min(5,y*6/16|0)]),amt(.05))),
  gem:()=>each((x,y)=>{const D=Math.abs(x-7.5)+Math.abs(y-7.5);return x===0||y===0?sh(c,.45):x===15||y===15?sh(c,-.25):D<4?sh(c,.55):D<7?sh(c,.22):spk(c,.08)}),
  lamp:()=>each((x,y)=>x===0||y===0||x===15||y===15?[214,160,82]:x===7||y===7?[240,196,110]:sh(c,.2+amt(.12))),
  star:()=>{each((x,y)=>x===0||y===0||x===15||y===15?sh(c,-.25):spk(c,.06));['0001000','0001000','1111111','0111110','0111110','0110110','1100011'].forEach((l,y)=>[...l].forEach((v,x)=>+v&&P(x+4,y+4,[255,236,140])))},
  books:()=>each((x,y)=>{const b=y%8;if(b===7||b===0)return[190,140,88];const k=(x*7+(y>>3)*5)%13;return x%3===2&&k%2?[110,74,52]:sh(hex(['#ee8394','#7fb8f0','#f7d06b','#93cf9c','#b79cf0'][((x/2|0)*3+(y>>3)*2)%5]),amt(.06))}),
  pump:()=>{each((x,y)=>sh(c,(x%4===0?-.15:0)+amt(.06)));['0110000110','1111001111','0000000000','0000110000','1000000001','1101111011','0111111110'].forEach((l,y)=>[...l].forEach((v,x)=>+v&&P(x+3,y+5,[255,232,120])))},
  check:()=>each((x,y)=>sh((x>>3)+(y>>3)&1?c:d,amt(.03))),marble:()=>{each(()=>spk(c,.03));let x=2;for(let y=0;y<16;y++){x+=r()*3-1|0;P(x&15,y,sh(c,-.17));P(x+8&15,(y+5)&15,sh(c,-.1))}},
  hay:()=>each((x,y)=>y===4||y===11?[200,100,80]:sh(c,((x*5+(y>>2))%3-1)*.12+amt(.06))),roof:()=>each((x,y)=>{const w=y>>2;return y%4===3?sh(c,-.28):(x+(w%2?2:0))%4===3?sh(c,-.16):sh(c,(y%4===0?.16:0)+amt(.05))}),
  doorA:()=>each((x,y)=>x===0||x===15||y===15?sh(c,-.3):x>2&&x<13&&y>1&&y<12?(x===3||y===2?sh(c,-.2):x===12||y===11?sh(c,.2):sh(c,-.05)):x===13&&y<2?[255,214,90]:spk(c,.05)),
  doorB:()=>each((x,y)=>x===0||x===15||y===0?sh(c,-.3):x>2&&x<13&&y>2&&y<11?(x===7||x===8||y===6?sh(c,-.12):[200,234,252]):x===13&&y>13?[255,214,90]:spk(c,.05)),
  ladder:()=>each((x,y)=>x===2||x===3||x===12||x===13?spk(c,.1):y%4===1&&x>1&&x<14?sh(c,.15):y%4===2&&x>1&&x<14?sh(c,-.15):null),
  torch:()=>each((x,y)=>x<7||x>8||y<6?null:y<8?[255,240,150]:y<9?[255,170,70]:sh(hex('#a9764a'),amt(.12))),
  tulip:()=>{stem(8,8);for(let y=3;y<8;y++)for(let x=6;x<11;x++)if(!(y===3&&x%2===1)&&!(y===7&&(x===6||x===10)))P(x,y,sh(c,x<8?.16:-.04))},
  daisy:()=>{stem(8,8);for(let y=2;y<9;y++)for(let x=5;x<12;x++){const D=Math.hypot(x-8,y-5);if(D<3.4)P(x,y,D<1.5?(c1==='#fbc638'?[132,84,50]:[255,205,80]):sh(c,(x+y)%3===0?-.1:0))}},
  lav:()=>{for(const[x,h]of[[5,5],[8,2],[11,4]]){for(let y=h+5;y<16;y++)P(x,y,[96,170,92]);for(let y=h;y<h+6;y++){P(x,y,sh(c,amt(.2)));P(x+(y%2?1:-1),y,sh(c,amt(.25)))}}},
  grass:()=>{for(let x=1;x<15;x++){const h=4+r()*8|0;if(x%3!==1)for(let y=15-h;y<16;y++)P(x+(y<12-h/2?r()*2|0:0),y,sh(c,amt(.18)))}},
  shroom:()=>{for(let y=9;y<16;y++)for(const x of[7,8])P(x,y,[250,236,214]);for(let y=4;y<10;y++)for(let x=3;x<13;x++)if(Math.hypot((x-7.5)/5,(y-9)/5)<1)P(x,y,(x*3+y*5)%11===0?[255,255,255]:sh(c,amt(.06)))}};
 const stem=(x,y0)=>{for(let y=y0;y<16;y++)P(x,y,[86,160,82]);P(x-1,12,[110,186,98]);P(x-2,11,[110,186,98]);P(x+1,13,[110,186,98]);P(x+2,12,[110,186,98])};F[fn]()}
const KEYS=[],TI=BL.map(b=>{if(!b)return[0,0,0];const t=b[2].split(',').map(k=>{let i=KEYS.indexOf(k);if(i<0)i=KEYS.push(k)-1;return i});return t.length===3?t:t.length===2?t:[t[0],t[0],t[0]]}),CO=16,RO=Math.ceil(KEYS.length/CO),RP=2**Math.ceil(Math.log2(RO)),AVG=[];
const TILE=KEYS.map((k,i)=>{const c=document.createElement('canvas');c.width=c.height=16;const x=c.getContext('2d'),d=x.createImageData(16,16);paint(k,d.data);x.putImageData(d,0,0);let n=0,q=[0,0,0];for(let j=0;j<1024;j+=4)if(d.data[j+3]){n++;for(let a=0;a<3;a++)q[a]+=d.data[j+a]}AVG[i]=q.map(v=>v/n/255);return c});
export const colorOf=b=>AVG[TI[b][1]]||[1,1,1];
// 무늬를 한 장에 모음. 칸 사이가 번지지 않게 둘레를 넉넉히 두고 작은 크기(밉맵) 네 장까지만
export const ATLAS=(()=>{const L=[0,1,2,3].map(l=>{const s=16>>l,c=document.createElement('canvas');c.width=CO*32>>l;c.height=RP*32>>l;const x=c.getContext('2d'),t=document.createElement('canvas');t.width=t.height=s;const y=t.getContext('2d');TILE.forEach((q,i)=>{y.clearRect(0,0,s,s);y.drawImage(q,0,0,s,s);const X=(i%CO)*2*s,Y=(i/CO|0)*2*s;x.save();x.beginPath();x.rect(X,Y,2*s,2*s);x.clip();for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)x.drawImage(t,X+s/2+a*s,Y+s/2+b*s);x.restore()});return c});const t=new T.CanvasTexture(L[0]);t.mipmaps=L;t.generateMipmaps=false;t.flipY=false;t.magFilter=T.NearestFilter;t.minFilter=T.NearestMipmapLinearFilter;t.colorSpace=T.NoColorSpace;return t})();
const uvO=(t,u,v)=>[((t%CO)*2+.5+u)/(CO*2),((t/CO|0)*2+.5+v)/(RP*2)];
// ---------- 상태 ----------
export const B=new Uint8Array(NC),Q=new Uint8Array(NC),LS=new Uint8Array(NC),LB=new Uint8Array(NC),dirtyC=new Uint8Array(CN*CN);
export const at=(x,y,z)=>inb(x,y,z)?B[id(x,y,z)]:0;
// 번호 q: 0~3 방향, 4 열림, 8 문 위쪽
const rotP=(x,z,r)=>{x-=.5;z-=.5;for(let i=0;i<(r&3);i++)[x,z]=[z,-x];return[x+.5,z+.5]};
const rotB=(b,r)=>{const[a,c]=rotP(b[0],b[2],r),[d,e]=rotP(b[3],b[5],r);return[Math.min(a,d),b[1],Math.min(c,e),Math.max(a,d),b[4],Math.max(c,e)]};
const CUBE=[[0,0,0,1,1,1]],RB=(l)=>[0,1,2,3].map(r=>l.map(b=>rotB(b,r))),STAIR=RB([[0,0,0,1,.5,1],[0,.5,0,1,1,.5]]),SLAB=[[0,0,0,1,.5,1]],DOOR=RB([[0,0,.4,1,1,.6]]),DOORO=RB([[0,0,0,.16,1,1]]),LAD=RB([[0,0,0,1,1,.1]]),PLANT=[[.2,0,.2,.8,.75,.8]],TORCH=[[.42,0,.42,.58,.65,.58]];
const joins=(x,y,z)=>DIR.map(([a,c])=>{const b=at(x+a,y,z+c);return FULL[b]||SHAPE[b]===6||isGlass[b]});
export function boxes(x,y,z){const i=id(x,y,z),b=B[i],r=Q[i];switch(SHAPE[b]){case 0:return CUBE;case 1:return PLANT;case 2:return SLAB;case 3:case 4:return STAIR[r&3];case 5:return(r&4?DOORO:DOOR)[r&3];case 7:return TORCH;case 8:return LAD[r&3];case 6:{const L=[[.37,0,.37,.63,1,.63]],j=joins(x,y,z);if(j[0])L.push([.42,.3,.6,.58,.9,1]);if(j[1])L.push([.6,.3,.42,1,.9,.58]);if(j[2])L.push([.42,.3,0,.58,.9,.4]);if(j[3])L.push([0,.3,.42,.4,.9,.58]);return L}}return[]}
// ---------- 빛 ---------- 하늘빛 LS와 등불 LB를 물 번지듯 퍼뜨림
const qu=new Int32Array(NC*2),ls=new Uint8Array(NC),lb=new Uint8Array(NC),hm=new Int16Array(A);
function spread(L,n){for(let h=0;h<n;h++){const i=qu[h],v=L[i]-1;if(v<=0)continue;const x=i%N,z=(i/N|0)%N,y=i/A|0;for(let d=0;d<6;d++){let j;if(d===0){if(x===0)continue;j=i-1}else if(d===1){if(x===N-1)continue;j=i+1}else if(d===2){if(z===0)continue;j=i-N}else if(d===3){if(z===N-1)continue;j=i+N}else if(d===4){if(y===0)continue;j=i-A}else{if(y===H-1)continue;j=i+A}const c=LC[B[j]];if(c===99)continue;const w=v-c;if(w>L[j]){L[j]=w;if(n<qu.length)qu[n++]=j}}}}
// 빛나는 가구의 자리(game.js의 items()가 적음)
export const LAMPS=[];
export function relight(all){ls.fill(0);lb.fill(0);let n=0;for(let c=0;c<A;c++){let y=H-1;while(y>=0&&LC[B[c+y*A]]===0){ls[c+y*A]=15;y--}hm[c]=y+1}
 for(let c=0;c<A;c++){const x=c%N,z=c/N|0;let m=hm[c]+1;if(x)m=Math.max(m,hm[c-1]);if(x<N-1)m=Math.max(m,hm[c+1]);if(z)m=Math.max(m,hm[c-N]);if(z<N-1)m=Math.max(m,hm[c+N]);for(let y=hm[c];y<Math.min(H,m);y++)qu[n++]=c+y*A}spread(ls,n);
 n=0;for(let i=0;i<NC;i++)if(LIT[B[i]]){lb[i]=LIT[B[i]];qu[n++]=i}for(const i of LAMPS)if(lb[i]<13&&LC[B[i]]<99){lb[i]=13;qu[n++]=i}if(n)spread(lb,n);
 for(let i=0;i<NC;i++)if(ls[i]!==LS[i]||lb[i]!==LB[i]){LS[i]=ls[i];LB[i]=lb[i];mark(i%N,(i/N|0)%N)}if(all)dirtyC.fill(1)}
export function mark(x,z){for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,-1],[1,-1],[-1,1]]){const X=x+a,Z=z+b;if(X>=0&&Z>=0&&X<N&&Z<N)dirtyC[(X>>4)+(Z>>4)*CN]=1}}
// ---------- 그릴 모양 ----------
const FC=[{n:[1,0,0],o:[1,0,1],u:[0,0,-1],v:[0,1,0],s:.7,t:1},{n:[-1,0,0],o:[0,0,0],u:[0,0,1],v:[0,1,0],s:.7,t:1},{n:[0,0,1],o:[0,0,1],u:[1,0,0],v:[0,1,0],s:.84,t:1},{n:[0,0,-1],o:[1,0,0],u:[-1,0,0],v:[0,1,0],s:.84,t:1},{n:[0,1,0],o:[0,1,1],u:[1,0,0],v:[0,0,-1],s:1,t:0},{n:[0,-1,0],o:[0,0,0],u:[1,0,0],v:[0,0,1],s:.56,t:2}];
const CR=[[0,0],[1,0],[1,1],[0,1]];
let P=[],U=[],L=[],I=[],ox=0,oz=0;const start=()=>{P=[];U=[];L=[];I=[]},vert=(x,y,z,t,u,v,s,a,b)=>{P.push(x,y,z);const q=uvO(t,u,v);U.push(q[0],q[1]);L.push(s,a,b)},quad=f=>{const o=P.length/3-4;f?I.push(o+1,o+2,o+3,o+1,o+3,o):I.push(o,o+1,o+2,o,o+2,o+3)};
const geo=()=>{if(!I.length)return null;const g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('lit',new T.Float32BufferAttribute(L,3));g.setIndex(I);return g};
const near=(i,x,y,z)=>{let a=LS[i],b=LB[i];for(const f of FC){const X=x+f.n[0],Y=y+f.n[1],Z=z+f.n[2];if(inb(X,Y,Z)){const j=id(X,Y,Z);if(LS[j]>a)a=LS[j];if(LB[j]>b)b=LB[j]}}return[a/15,b/15]};
function box(x,y,z,b,tiles,l,hide){FC.forEach((f,k)=>{if(hide&&hide(f,k))return;const t=tiles[f.t];for(const[p,q]of CR){const c=[0,1,2].map(a=>{const w=f.o[a]+f.u[a]*p+f.v[a]*q;return w>.5?b[a+3]:b[a]});const u=k===0?1-c[2]:k===1?c[2]:k===2?c[0]:k===3?1-c[0]:c[0],v=k<4?1-c[1]:k===4?c[2]:1-c[2];vert(x+c[0],y+c[1],z+c[2],t,u,v,f.s,l[0],l[1])}quad()})}
const flush=(b,f)=>f.n[0]>0?b[3]>.999:f.n[0]<0?b[0]<.001:f.n[1]>0?b[4]>.999:f.n[1]<0?b[1]<.001:f.n[2]>0?b[5]>.999:b[2]<.001;
function wedge(x,y,z,r,t,l,cul){const p=(a,b,c)=>{const[X,Z]=rotP(a,c,r);return[x+X,y+b,z+Z]},f=(pts,uv,s,k)=>{pts.forEach((q,i)=>vert(...p(...q),t,...uv[i],s,l[0],l[1]));if(pts.length===4)quad();else{const o=P.length/3-3;I.push(o,o+1,o+2)}},S=[[0,1],[1,1],[1,0],[0,0]],sd=[.84,.7,.84,.7],dir=k=>DIR[(k+r)&3];
 f([[0,0,1],[1,0,1],[1,1,0],[0,1,0]],S,.95);if(!cul(...dir(2),0))f([[1,0,0],[0,0,0],[0,1,0],[1,1,0]],S,sd[(2+r)&3]);if(!cul(0,0,-1))f([[0,0,0],[1,0,0],[1,0,1],[0,0,1]],S,.56);if(!cul(...dir(1),0))f([[1,0,1],[1,0,0],[1,1,0]],[[0,1],[1,1],[1,0]],sd[(1+r)&3]);if(!cul(...dir(3),0))f([[0,0,0],[0,0,1],[0,1,0]],[[0,1],[1,1],[0,0]],sd[(3+r)&3])}
function shape(x,y,z,b,r,l,cul,bx){const t=TI[b],s=SHAPE[b];
 if(s===1){for(const[a,c]of[[.146,.146],[.854,.146]]){const d=1-a,e=1-c;for(const w of[0,1]){const C=[[a,c],[d,e]];if(w)C.reverse();vert(x+C[0][0],y,z+C[0][1],t[0],0,1,.96,...l);vert(x+C[1][0],y,z+C[1][1],t[0],1,1,.96,...l);vert(x+C[1][0],y+1,z+C[1][1],t[0],1,0,.96,...l);vert(x+C[0][0],y+1,z+C[0][1],t[0],0,0,.96,...l);quad()}}return}
 if(s===4)return wedge(x,y,z,r&3,t[0],l,cul);
 if(s===5){const k=r&8?t[1]:t[0];return bx.forEach(q=>box(x,y,z,q,[k,k,k],l))}
 if(s===8){const p=(a,h)=>{const[X,Z]=rotP(a,.07,r);return[x+X,y+h,z+Z]};for(const w of[0,1]){const c=[[0,0],[1,0],[1,1],[0,1]];if(w)c.reverse();for(const[a,h]of c)vert(...p(a,h),t[0],a,1-h,.9,...l);quad()}return}
 if(s===7){FC.forEach((f,k)=>{if(k===5)return;const q=[.4375,0,.4375,.5625,.625,.5625];for(const[a,c]of CR){const e=[0,1,2].map(n=>{const w=f.o[n]+f.u[n]*a+f.v[n]*c;return w>.5?q[n+3]:q[n]});vert(x+e[0],y+e[1],z+e[2],t[0],k===4?.4375+a*.125:.4375+a*.125,k===4?.375+(1-c)*.125:1-c*.625,1.05,1,1)}quad()});return}
 bx.forEach(q=>box(x,y,z,q,t,l,f=>flush(q,f)&&cul(f.n[0],f.n[2],f.n[1])))}
const op=(x,y,z)=>y<0?1:inb(x,y,z)?FULL[B[id(x,y,z)]]?1:0:0;
export function chunk(cx,cz){start();const wp=[],wi=[];const wq=(c,f)=>{const o=wp.length/3;for(const p of c)wp.push(...p);wi.push(o,o+1,o+2,o,o+2,o+3)};
 for(let y=0;y<H;y++)for(let z=cz*CH;z<cz*CH+CH;z++)for(let x=cx*CH;x<cx*CH+CH;x++){const i=x+z*N+y*A,b=B[i];if(!b)continue;const s=SHAPE[b];
  if(b===WATER){const top=at(x,y+1,z)===WATER?1:.88;for(const f of FC){const X=x+f.n[0],Y=y+f.n[1],Z=z+f.n[2];if(!inb(X,Y,Z)||Y<0)continue;const c=B[id(X,Y,Z)];if(c===WATER||FULL[c]&&!(f.n[1]>0&&top<1))continue;if(f.n[1]<0&&FULL[c])continue;wq(CR.map(([p,q])=>[0,1,2].map(a=>{const w=f.o[a]+f.u[a]*p+f.v[a]*q;return[x,y,z][a]+(a===1?w*top:w)})))}continue}
  if(s===0){for(let k=0;k<6;k++){const f=FC[k],X=x+f.n[0],Y=y+f.n[1],Z=z+f.n[2];if(Y<0||X<0||Z<0||X>=N||Z>=N)continue;const j=Y<H?id(X,Y,Z):-1,c=j<0?0:B[j];if(FULL[c]||(isGlass[b]&&c===b))continue;const a0=[],l0=[];
    const e=j<0?15:LS[j],e2=j<0?0:LB[j];
    for(const[p,q]of CR){const a=p?1:-1,h=q?1:-1,ux=f.u[0]*a,uy=f.u[1]*a,uz=f.u[2]*a,vx=f.v[0]*h,vy=f.v[1]*h,vz=f.v[2]*h,s1=op(X+ux,Y+uy,Z+uz),s2=op(X+vx,Y+vy,Z+vz),s3=s1&&s2?1:op(X+ux+vx,Y+uy+vy,Z+uz+vz);let n=1,A1=e,A2=e2;const g=(o,X1,Y1,Z1)=>{if(o)return;n++;if(inb(X1,Y1,Z1)){const m=id(X1,Y1,Z1);A1+=LS[m];A2+=LB[m]}else{A1+=e;A2+=e2}};g(s1,X+ux,Y+uy,Z+uz);g(s2,X+vx,Y+vy,Z+vz);g(s3,X+ux+vx,Y+uy+vy,Z+uz+vz);a0.push(3-s1-s2-s3);l0.push(A1/n/15,LIT[b]?1:A2/n/15)}
    const t=TI[b][f.t];CR.forEach(([p,q],m)=>vert(x+f.o[0]+f.u[0]*p+f.v[0]*q,y+f.o[1]+f.u[1]*p+f.v[1]*q,z+f.o[2]+f.u[2]*p+f.v[2]*q,t,p,1-q,f.s*(LIT[b]?1:.55+a0[m]*.15),l0[m*2],l0[m*2+1]));quad(a0[0]+a0[2]<a0[1]+a0[3])}continue}
  const l=near(i,x,y,z);shape(x,y,z,b,Q[i],l,(a,c,d)=>!!op(x+a,y+d,z+c),s===1||s===4||s===7||s===8?null:boxes(x,y,z))}
 let w=null;if(wi.length){w=new T.BufferGeometry;w.setAttribute('position',new T.Float32BufferAttribute(wp,3));w.setIndex(wi)}return[geo(),w]}
// 손에 든 블록과 작은 그림에 쓰는 블록 하나
export function one(b){start();const s=SHAPE[b],l=[1,LIT[b]?1:0];if(s===0||s===9)box(0,0,0,CUBE[0],TI[b],l);else if(s===5){box(0,0,0,[0,0,.42,1,1,.58],[TI[b][0],TI[b][0],TI[b][0]],l);box(0,1,0,[0,0,.42,1,1,.58],[TI[b][1],TI[b][1],TI[b][1]],l)}else if(s===6){for(const q of[[.1,0,.4,.3,1,.6],[.7,0,.4,.9,1,.6],[0,.3,.44,1,.45,.56],[0,.68,.44,1,.83,.56]])box(0,0,0,q,TI[b],l)}else shape(0,0,0,b,0,l,()=>false,s===2?SLAB:s===3?STAIR[0]:null);return geo()}
// ---------- 색 입히는 법 ---------- uDay 하늘 밝기, uSky 하늘빛 색, uFog 먼 곳 색
export const UNI={map:{value:ATLAS},uDay:{value:1},uSky:{value:new T.Vector3(1,1,1)},uFog:{value:new T.Vector3(.66,.86,.96)},uNear:{value:38},uFar:{value:78},uT:{value:0}};
const LITF=`vec3 L=uSky*pow(lit.y,1.5)*uDay+vec3(1.,.86,.62)*pow(lit.z,1.35);L=min(L+.09,vec3(1.04));`;
export const BM=(u=UNI)=>new T.ShaderMaterial({uniforms:u,vertexShader:`attribute vec3 lit;varying vec3 vL;varying vec2 vU;varying float vD;uniform float uDay;uniform vec3 uSky;void main(){${LITF}vL=L*lit.x;vU=uv;vec4 p=modelViewMatrix*vec4(position,1.);vD=length(p.xyz);gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform sampler2D map;uniform vec3 uFog;uniform float uNear,uFar;varying vec3 vL;varying vec2 vU;varying float vD;void main(){vec4 c=texture2D(map,vU);if(c.a<.5)discard;gl_FragColor=vec4(mix(c.rgb/c.a*vL,uFog,smoothstep(uNear,uFar,vD)),1.);}`});
export const WM=new T.ShaderMaterial({uniforms:UNI,transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`varying vec3 vP;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vec4 p=viewMatrix*w;vD=length(p.xyz);gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform vec3 uFog,uSky;uniform float uNear,uFar,uDay,uT;varying vec3 vP;varying float vD;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}void main(){vec2 p=floor((vP.xz+vP.y*.7)*8.)/8.;float w=sin(p.x*.83+p.y*.31+uT*.8)+sin(p.y*1.27-p.x*.45-uT*.6)+sin(p.x*.37-p.y*.71+uT*.45);float s=smoothstep(2.35,2.7,w+h(p*8.)*.55);vec3 c=mix(vec3(.27,.66,.9),vec3(.36,.75,.95),h(p)*.5+w*.12);c=mix(c,vec3(.86,.97,1.),s*.34);c*=uSky*(.22+.78*uDay);gl_FragColor=vec4(mix(c,uFog,smoothstep(uNear,uFar,vD)),mix(.7,1.,smoothstep(24.,60.,vD)));}`});
export const SKYM=new T.ShaderMaterial({uniforms:{...UNI,uTop:{value:new T.Vector3(.4,.72,.95)},uStar:{value:0},uSun:{value:new T.Vector3(.4,.6,.5).normalize()},uSunC:{value:new T.Vector3(1,.96,.72)}},side:T.BackSide,depthWrite:false,depthTest:false,vertexShader:`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform vec3 uTop,uFog,uSun,uSunC;uniform float uStar;varying vec3 vP;float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}void main(){vec3 d=normalize(vP);vec3 c=mix(uFog,uTop,smoothstep(.0,.5,d.y));vec3 q=floor(d*70.);if(d.y>.05&&h(q)>.992)c+=uStar*(.4+.6*h(q+3.));vec3 r=normalize(cross(vec3(0.,1.,0.),uSun)),u=cross(uSun,r);float z=dot(d,uSun);vec2 s=vec2(dot(d,r),dot(d,u))/max(z,.01);if(z>0.&&max(abs(s.x),abs(s.y))<.085)c=uSunC;else if(z>0.)c+=(1.-uStar)*.16*smoothstep(.5,.0,length(s));gl_FragColor=vec4(c,1.);}`});
// ---------- 섬 모양 만들기 ----------
export const KIND=[['town','마을섬','동물 친구 넷이 벌써 살고 있어요'],['flower','벚꽃섬','분홍 벚나무와 꽃밭이 가득해요'],['green','초록섬','언덕과 연못이 있어요'],['snow','눈꽃섬','하얀 눈과 얼음 연못이 있어요'],['candy','과자섬','쿠키 땅에 사탕 나무가 자라요'],['flat','넓은 섬','평평해서 크게 짓기 좋아요']];
// 나무 [dx,dy,dz,블록]
export function tree(k,r=Math.random){const L=[],h={oak:4,cherry:4,maple:4,fir:7,palm:6,candy:5}[k]+(r()*2|0),t=k==='candy'?40:6,f={oak:7,cherry:8,maple:85,fir:87,palm:86,candy:42}[k];for(let y=0;y<h;y++)L.push([0,y,0,t]);const blob=(y,R)=>{for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)if((a||b||y>=h)&&!(Math.abs(a)===R&&Math.abs(b)===R&&(R>1?r()<.75:y>=h)))L.push([a,y,b,k==='candy'&&r()<.3?43:f])};
 if(k==='fir'){for(let y=2;y<h;y++)blob(y,(h-y)%2?1:Math.min(2,(h-y+2)>>1));L.push([0,h,0,f],[0,h+1,0,f])}else if(k==='palm'){L.push([0,h,0,f]);for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){L.push([a,h,b,f],[a*2,h,b*2,f],[a*3,h-1,b*3,f])}}else{blob(h-2,2);blob(h-1,2);blob(h,1);for(const[a,b]of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])L.push([a,h+1,b,f])}return L}
export function gen(kind,seed){const r=rng(kind+seed),G=[...Array(1024)].map(()=>r()),n2=(x,z,s)=>{x=x/s+40;z=z/s+40;const X=Math.floor(x),Z=Math.floor(z),a=x-X,b=z-Z,q=t=>t*t*(3-2*t),g=(p,o)=>G[(p&31)+(o&31)*32],u=q(a),v=q(b);return(g(X,Z)*(1-u)+g(X+1,Z)*u)*(1-v)+(g(X,Z+1)*(1-u)+g(X+1,Z+1)*u)*v};
 B.fill(0);Q.fill(0);const C=N/2,big=kind==='flat'||kind==='town',top={snow:9,candy:41}[kind]||GRASS,low=kind==='candy'?38:2,sand=kind==='candy'?42:3,rock=kind==='candy'?39:4,hs=r()<.5?-1:1,HX=C+hs*14,HZ=C-13,PX=C-hs*13,PZ=C-9,hh=new Int8Array(A);
 for(let z=0;z<N;z++)for(let x=0;x<N;x++){const d=Math.hypot(x-C+.5,z-C+.5)/(big?27.5:26)+(n2(x,z,9)-.5)*(big?.12:.42);let h;if(d<1){h=SEA+Math.min(2,Math.max(0,(1-d)*11|0));if(!big){const g=Math.hypot(x-HX,z-HZ);h+=Math.max(0,Math.round(8.5*Math.exp(-g*g/46)+(n2(x+9,z,5)-.5)*2*Math.exp(-g*g/60)))}}else h=Math.max(3,SEA-1-((d-1)*13|0));
  let pond=false;if(!big){const p=Math.hypot(x-PX,(z-PZ)*1.25)+(n2(x,z+20,4)-.5)*2;if(p<4.2&&h>=SEA){pond=true;h=SEA-(p<2.6?2:1)}else if(p<5.6&&h>SEA+1)h=SEA+1}hh[x+z*N]=h;const beach=h<=SEA||d>.93&&h<=SEA+1;
  for(let y=0;y<h;y++)B[id(x,y,z)]=y===0?ROCK:y===h-1?(beach?sand:h>SEA+7&&kind!=='flower'&&kind!=='candy'?(kind==='snow'?10:rock):top):y>h-4?(beach?sand:low):rock;for(let y=h;y<SEA;y++)B[id(x,y,z)]=pond&&kind==='snow'&&y===SEA-1?11:WATER}
 const flat=(x,z)=>Math.hypot(x-C,z-C-5)<(big?20:10.5),okT=(x,z)=>{const h=hh[x+z*N];return h>SEA&&B[id(x,h-1,z)]===top},used=[];
 const plant=(k,x,z)=>{const h=hh[x+z*N];if(used.some(([a,b])=>Math.hypot(a-x,b-z)<4.5))return false;used.push([x,z]);for(const[a,y,b,v]of tree(k,r)){const X=x+a,Y=h+y,Z=z+b;if(inb(X,Y,Z)&&(!B[id(X,Y,Z)]||v===6||v===40))B[id(X,Y,Z)]=v}return true};
 const TK={flower:['cherry','cherry','cherry','oak'],green:['oak','oak','maple','fir'],snow:['fir'],candy:['candy'],flat:['oak','cherry'],town:['cherry','oak','maple']}[kind];for(let i=0,n=0;i<500&&n<(kind==='town'?13:big?7:20);i++){const x=4+r()*(N-8)|0,z=4+r()*(N-8)|0;if(okT(x,z)&&!flat(x,z)&&plant(TK[r()*TK.length|0],x,z))n++}
 if(kind!=='snow'&&kind!=='candy')for(let i=0,n=0;i<600&&n<5;i++){const x=4+r()*(N-8)|0,z=4+r()*(N-8)|0,h=hh[x+z*N];if(h===SEA+1&&B[id(x,h-1,z)]===sand&&plant('palm',x,z))n++}
 const FL={flower:[77,78,79,81,84,82],green:[82,82,82,78,77,80,83],snow:[82],candy:[],flat:[82,78],town:[77,78,79,81,84,82]}[kind],den=kind==='flower'?.17:kind==='green'?.1:kind==='flat'?.03:kind==='town'?.12:.02;for(let z=1;z<N-1;z++)for(let x=1;x<N-1;x++){const h=hh[x+z*N],i=id(x,h,z);if(FL.length&&h<H&&!B[i]&&okT(x,z)&&r()<den*(flat(x,z)?.35:1.2)*(n2(x+50,z,6)*1.6+.2))B[i]=FL[(n2(x,z+50,7)*FL.length*1.3+r()*1.4|0)%FL.length]}
 let sx=C,sz=C+12;for(let z=C+16;z>C;z--)if(hh[C+z*N]>SEA){sz=z;break}return{x:C+.5,y:hh[C+sz*N],z:sz+.5,yaw:0,pitch:-.12}}
// ---------- 뚝딱 집 ---------- 앞은 +z, y 0이 땅 위 첫 칸. fl: 밑을 메움. 가구 [이름,x,y,z,돌림,색]
export const PLANS=[['hut','빨간 지붕 오두막'],['two','이층집'],['castle','공주 성'],['cookie','과자 집'],['light','등대'],['treeh','나무 위 집'],['bake','빵집'],['cafe','꽃집'],['plaza','마을 광장'],['playg','놀이터'],['farm','텃밭'],['museum','박물관'],['bridge','다리'],['t:oak','참나무'],['t:cherry','벚나무'],['t:maple','단풍나무'],['t:fir','전나무'],['t:palm','야자나무'],['t:candy','사탕 나무']];
// 이웃의 집. game.js가 friends.js의 VIL을 넣어 줌
export const HOUSES={};
export function plan(k){const L=[];if(k.startsWith('t:'))return{w:5,d:5,L:tree(k.slice(2)).map(([x,y,z,v])=>[x+2,y,z+2,v,0]),I:[],fl:false,h:9,soft:true};
 let I=[],w,d,fl=true,h=8,dx=0,dz=0;const b=(x,y,z,v,r=0)=>L.push([x-dx,y,z-dz,v,r]),bx=(x0,x1,z0,z1,y0,y1,v)=>{for(let y=y0;y<=y1;y++)for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)if(x===x0||x===x1||z===z0||z===z1)b(x,y,z,v)},slab=(x0,x1,z0,z1,y,v)=>{for(let z=z0;z<=z1;z++)for(let x=x0;x<=x1;x++)b(x,y,z,v)},door=(x,z,v=70)=>{b(x,0,z,v,0);b(x,1,z,v,8)},
  gable=(x0,x1,z0,z1,y,v,wl)=>{const n=(z1-z0+1)/2;for(let j=0;j<=n;j++)for(let x=x0-1;x<=x1+1;x++){b(x,y-1+j,z0-1+j,v,2);b(x,y-1+j,z1+1-j,v,0)}for(let j=1;j<n;j++)for(const x of[x0,x1])for(let z=z0+j;z<=z1-j;z++)b(x,y-1+j,z,wl)},posts=(x0,x1,z0,z1,y0,y1,v)=>{for(const x of[x0,x1])for(const z of[z0,z1])for(let y=y0;y<=y1;y++)b(x,y,z,v)};
 if(k==='hut'){w=9;d=8;h=7;slab(1,7,1,6,-1,14);bx(1,7,1,6,0,2,20);posts(1,7,1,6,0,2,6);gable(1,7,1,6,3,55,20);door(4,6);for(const[x,z]of[[2,6],[6,6],[1,3],[1,4],[7,3],[7,4],[3,1],[5,1]])b(x,1,z,35);b(4,3,3,47);I=[['bed',2,0,2,0,0],['rug',3,0,3,0,2],['sofa',5,0,2,0,1],['table',6,0,4,0,3],['plant',6,0,5,0,1]]}
 if(k==='two'){w=11;d=8;h=11;slab(1,9,1,6,-1,14);bx(1,9,1,6,0,2,28);posts(1,9,1,6,0,2,20);slab(1,9,1,6,3,20);bx(1,9,1,6,4,6,27);posts(1,9,1,6,4,6,28);gable(1,9,1,6,7,56,27);door(5,6,72);for(const x of[3,7]){b(x,1,6,35);b(x,5,6,35);b(x,5,1,35)}b(5,5,6,35);for(const x of[1,9])for(const z of[3,4]){b(x,1,z,35);b(x,5,z,35)}for(const x of[5,6,7])b(x,3,2,0);[5,6,7,8].forEach((x,y)=>b(x,y,2,64,3));for(const x of[5,6,7])b(x,4,3,74);b(3,2,3,47);b(3,6,3,47);I=[['sofa',2,0,2,0,1],['rug',2,0,4,0,3],['fridge',8,0,4,3,0],['stove',8,0,5,3,1],['dine',6,0,4,0,2],['bed2',2,4,2,0,0],['toybox',2,4,5,1,1],['desk',7,4,5,2,2]]}
 if(k==='castle'){dx=1;dz=0;w=14;d=14;h=12;slab(1,14,0,13,-1,52);for(const[x,z]of[[1,0],[12,0],[1,11],[12,11]]){bx(x,x+2,z,z+2,0,5,28);for(const[a,c,r]of[[1,2,0],[2,1,1],[1,0,2],[0,1,3]])b(x+a,6,z+c,58,r);for(const[a,c]of[[0,0],[2,0],[0,2],[2,2]])b(x+a,6,z+c,69);b(x+1,6,z+1,32);b(x+1,7,z+1,45);b(x+1,3,z===0?0:z+2,36)}
  for(let q=4;q<12;q++){for(let y=0;y<3;y++){b(q,y,1,27);b(q,y,12,27);b(2,y,q-1,27);b(13,y,q-1,27)}if(q%2){b(q,3,1,27);b(q,3,12,27);b(2,3,q-1,27);b(13,3,q-1,27)}}for(const x of[7,8])door(x,12,71);
  bx(5,10,3,7,0,4,28);slab(5,10,3,7,5,69);bx(6,9,4,6,5,7,28);b(7,7,6,36);b(8,7,6,36);slab(6,9,4,6,8,69);b(7,9,5,45);b(8,9,5,45);for(const x of[7,8])door(x,7,71);for(const[x,z]of[[6,7],[9,7],[5,5],[10,5]])b(x,2,z,36);b(7,4,5,48);b(8,4,5,48);for(let z=8;z<14;z++)for(const x of[7,8])b(x,-1,z,51);for(const x of[6,9])b(x,0,10,81);b(4,0,3,77);b(11,0,3,77);I=[['cano',6,0,4,0,0],['vanity',8,0,4,0,0],['ward',8,0,6,2,4],['fount',4,0,9,0,2],['bench',10,0,9,0,0]]}
 if(k==='cookie'){dx=3;dz=4;w=10;d=8;h=8;slab(4,11,5,10,-1,39);bx(4,11,5,10,0,2,38);posts(4,11,5,10,0,2,40);gable(4,11,5,10,3,60,41);for(let x=3;x<13;x++)if(x%2){b(x,3,11,42);b(x,3,4,42)}door(7,10,71);door(8,10,71);b(5,1,10,36);b(10,1,10,36);b(6,2,10,39);b(9,2,10,39);for(const x of[4,11])for(const z of[7,8])b(x,1,z,36);b(7,3,7,47);I=[['cake',5,0,6,0,0],['icecr',6,0,6,0,1],['dine',9,0,6,0,2],['rug',7,0,8,0,3],['plant',5,0,9,0,3]]}
 if(k==='light'){w=7;d=7;h=15;slab(1,5,1,5,-1,26);for(let y=0;y<9;y++)bx(1,5,1,5,y,y,(y/2|0)%2?33:27);door(3,5,72);for(const y of[3,6])for(const[x,z]of[[3,5],[1,3],[5,3]])b(x,y,z,35);slab(0,6,0,6,9,68);for(let y=0;y<10;y++)b(3,y,2,75,0);bx(0,6,0,6,10,10,74);b(3,10,4,47);b(3,11,4,47);b(3,10,3,0);posts(2,4,2,4,10,11,34);for(const[x,z,r]of[[3,4,0],[4,3,1],[3,2,2],[2,3,3]])b(x,12,z,55,r);for(const[x,z]of[[2,2],[4,2],[2,4],[4,4]])b(x,12,z,67);b(3,12,3,33);b(3,13,3,45)}
 if(k==='treeh'){w=7;d=7;h=13;fl=false;for(let y=0;y<9;y++)b(3,y,3,6);for(const[y,R]of[[8,3],[9,3],[10,2],[11,1]])for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++)if((a||c||y>8)&&!(Math.abs(a)===R&&Math.abs(c)===R))b(3+a,y,3+c,(a*3+c*5)%7===0?8:7);slab(1,5,1,5,4,14);bx(1,5,1,5,5,5,73);posts(1,5,1,5,5,7,6);for(let y=0;y<5;y++)b(3,y,4,75,0);b(2,7,2,47);b(4,7,4,47);I=[['teddy',2,5,2,0,3]]}
 if(k.startsWith('v:')){const v=HOUSES[k.slice(2)];w=7;d=8;h=7;slab(1,5,1,6,-1,14);bx(1,5,1,6,0,2,v.w);posts(1,5,1,6,0,2,v.w===14?6:20);gable(1,5,1,6,3,v.r,v.w);door(3,6,v.d);for(const z of[3,4])for(const x of[1,5])b(x,1,z,35);b(3,1,1,35);b(3,3,3,47);b(1,0,7,v.f);b(5,0,7,v.f);const two=['sofa','desk','shelf','piano','flowers'].includes(v.it);I=[['bed',2,0,2,0,v.n.length+v.r],[v.it,two?3:4,0,2,0,v.r],['rug',3,0,4,0,v.w]]}
 if(k==='museum'){w=17;d=14;h=7;slab(0,16,0,13,-1,52);bx(0,16,0,12,0,4,24);posts(0,16,0,12,0,4,52);slab(0,16,0,12,5,27);slab(5,11,3,9,5,35);bx(0,16,0,12,6,6,68);for(let x=0;x<17;x++)b(x,4,13,52);for(const x of[0,4,12,16])for(let y=0;y<4;y++)b(x,y,13,52);for(let x=7;x<10;x++)for(let y=0;y<3;y++)b(x,y,12,0);b(8,5,13,45);
  for(let z=1;z<12;z++){for(let y=0;y<4;y++)b(4,y,z,35);for(let x=1;x<4;x++){b(x,-1,z,3);for(let y=0;y<3;y++)b(x,y,z,12)}for(let x=13;x<16;x++)b(x,-1,z,1)}for(let z=2;z<11;z++)if(z%4!==2)for(const y of[1,2]){b(0,y,z,35);b(16,y,z,35)}for(const x of[2,14])for(const z of[3,9])b(x,5,z,47);for(const x of[6,10])b(x,5,11,47);b(8,5,1,47);[[13,1,77],[15,1,79],[14,3,81],[13,5,78],[15,5,80],[14,7,84],[13,9,79],[15,9,77],[14,11,81],[15,11,78]].forEach(([x,z,v])=>b(x,0,z,v));for(let z=4;z<11;z++)b(8,-1,z,51)}
 if(k==='bake'){w=9;d=8;h=7;slab(1,7,1,6,-1,51);bx(1,7,1,6,0,2,30);posts(1,7,1,6,0,2,20);gable(1,7,1,6,3,56,27);door(2,6,71);for(const x of[4,5,6]){b(x,1,6,35);b(x,2,6,38)}for(const z of[3,4])for(const x of[1,7])b(x,1,z,35);b(4,3,3,47);b(1,0,7,78);b(4,0,7,77);b(6,0,7,77);I=[['stove',2,0,2,0,1],['counter',3,0,2,0,3],['micro',4,0,2,0,0],['cake',4,0,4,0,0],['cake',5,0,4,0,2],['dine',5,0,2,0,3]]}
 if(k==='cafe'){w=9;d=8;h=7;slab(1,7,1,6,-1,14);bx(1,7,1,6,0,2,31);posts(1,7,1,6,0,2,20);gable(1,7,1,6,3,59,27);door(4,6,72);for(const x of[2,6]){b(x,1,6,35);b(x,1,1,35)}for(const z of[3,4])for(const x of[1,7])b(x,1,z,35);b(4,3,3,47);[77,78,79,81,84,80].forEach((v,i)=>b([1,2,3,5,6,7][i],0,7,v));I=[['flowers',2,0,2,0,0],['flowers',5,0,2,0,3],['plant',2,0,4,0,1],['plant',6,0,4,0,2],['table',4,0,3,0,0]]}
 if(k==='plaza'){w=10;d=10;h=4;for(let z=0;z<10;z++)for(let x=0;x<10;x++){const q=Math.max(Math.abs(x-4.5),Math.abs(z-4.5));b(x,-1,z,q>4?26:q>3?52:q>2?51:52)}[[0,0,77],[9,0,81],[0,9,78],[9,9,84]].forEach(([x,z,v])=>b(x,0,z,v));I=[['fount',4,0,4,0,2],['bench',4,0,1,0,0],['bench',4,0,8,2,0],['post',1,0,1,0,0],['post',8,0,1,0,0],['post',1,0,8,0,0],['post',8,0,8,0,0],['mail',8,0,5,3,0]]}
 if(k==='playg'){w=9;d=7;h=4;slab(1,7,1,5,-1,3);bx(0,8,0,6,0,0,74);b(4,0,6,0);I=[['slide',1,0,1,0,0],['swing',4,0,1,0,1],['tramp',3,0,3,0,2],['sand',6,0,3,0,3]]}
 if(k==='farm'){w=9;d=7;h=4;slab(1,7,1,5,-1,89);slab(1,7,3,3,-1,54);bx(0,8,0,6,0,0,73);b(4,0,6,0);b(4,-1,4,54);b(4,-1,5,54)}
 if(k==='bridge'){w=3;d=12;h=3;fl=false;slab(0,2,0,11,-1,14);for(let z=0;z<12;z++)for(const x of[0,2])b(x,0,z,73);for(const x of[0,2])for(const z of[0,11])b(x,1,z,76)}
 return{w,d,L,I:I.map(i=>[i[0],i[1]-dx,i[2],i[3]-dz,i[4],i[5]]),fl,h}}
// ---------- 기록 ---------- 같은 블록이 이어지는 수로 줄여 적음
export const pack=()=>{let s='',i=0;while(i<NC){const b=B[i];let j=i+1;while(j<NC&&B[j]===b)j++;s+=(j-i>1?(j-i).toString(36):'')+String.fromCharCode(192+b);i=j}let q='';for(let k=0,l=0;k<NC;k++)if(Q[k]&&B[k]){q+=(k-l).toString(36)+'.'+Q[k].toString(36)+',';l=k}return[s,q]};
export function unpack(s,q){B.fill(0);Q.fill(0);let i=0,n='';for(const c of String(s||'')){const v=c.charCodeAt(0);if(v<192){n+=c;continue}const e=Math.min(NC,i+(n?parseInt(n,36):1)),b=BL[v-192]?v-192:0;B.fill(b,i,e);i=e;n=''}let l=0;for(const p of String(q||'').split(',')){if(!p)continue;const[a,v]=p.split('.');l+=parseInt(a,36);if(l<NC)Q[l]=parseInt(v,36)}return i===NC}
