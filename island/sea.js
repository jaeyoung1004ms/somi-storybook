// 소미섬의 바닷속(2026-12-28 사용자 부탁: 코랄 아일랜드처럼). 바닥의 쓰레기를 치우면 그 자리에 산호가 자라고 물고기가 돌아옴
// CORAL: 열쇠:[이름, 흔한 정도, 도감 글, 모양]. 열쇠는 기록(h.co [x,y,z,열쇠], S.cor)에 들어가니 바꾸지 말 것. 도감 글은 사실만
import*as T from'../lib/three.module.min.js';
const W='#fffaf2',GR='#5fae7a';
const stem=(b,x0,y0,z0,x1,y1,z1,r0,r1,c)=>{const d=new T.Vector3(x1-x0,y1-y0,z1-z0),L=d.length(),g=new T.CylinderGeometry(r1,r0,L,7);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()));b.add(g,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,c)};
export const CORAL={
 stag:['사슴뿔산호',7,'가지가 사슴뿔처럼 갈라져요. 산호는 식물이 아니라 동물이에요',b=>{for(let i=0;i<7;i++){const a=i*.9,x=Math.cos(a)*.3,z=Math.sin(a)*.3,h=.45+i%3*.12;stem(b,x*.2,0,z*.2,x,h,z,.055,.04,'#ff8f78');for(const s of[-1,1])stem(b,x*.7,h*.68,z*.7,x*.9+s*.14,h+.12,z*.9+s*.05,.035,.022,'#ffb09c')}}],
 brain:['뇌산호',6,'주름진 모습이 뇌를 닮았어요. 수백 년을 살기도 해요',b=>{b.ball(.36,0,.2,0,'#f2a0c0',1,.8,1);for(let i=0;i<5;i++)b.add(new T.TorusGeometry(.34-Math.abs(i-2)*.06,.022,5,18,Math.PI),0,.2+0,-.24+i*.12,'#d9789f')}],
 fan:['부채산호',5,'부채처럼 넓게 펴고, 물결에 실려 온 먹이를 걸러 먹어요',b=>{stem(b,0,0,0,0,.25,0,.05,.045,'#8f6ad0');for(let i=-4;i<5;i++){const a=i*.27;stem(b,0,.22,0,Math.sin(a)*.62,.22+Math.cos(a)*.62,0,.028,.014,'#a98cf2')}for(const r of[.26,.42,.56])for(let i=-4;i<4;i++){const a=i*.27,q=a+.27;stem(b,Math.sin(a)*r,.22+Math.cos(a)*r,0,Math.sin(q)*r,.22+Math.cos(q)*r,0,.013,.013,'#c3aef6')}}],
 table:['탁자산호',5,'탁자처럼 넓적해서 작은 물고기들이 밑에 숨어 쉬어요',b=>{b.cyl(.09,.16,.3,0,0,0,'#5fb8b0',10);b.cyl(.55,.36,.1,0,.28,0,'#7fd6c8',18);for(let i=0;i<14;i++)b.cyl(.025,.035,.08,Math.cos(i*2.4)*(.1+i*.03),.37,Math.sin(i*2.4)*(.1+i*.03),'#c8f4ea',6)}],
 mush:['버섯산호',5,'버섯의 갓을 뒤집어 놓은 것처럼 생겼어요. 바닥에 붙지 않고 사는 것도 많아요',b=>{for(const[x,z,k,c]of[[-.2,.05,.3,'#ffb25c'],[.26,-.1,.22,'#ffd36b'],[.1,.3,.17,'#ff9f6b']]){b.ball(k,x,.07,z,c,1,.42,1);for(let i=0;i<10;i++){const a=i*.628;stem(b,x+Math.cos(a)*k*.25,.07+k*.41,z+Math.sin(a)*k*.25,x+Math.cos(a)*k*.92,.07+k*.16,z+Math.sin(a)*k*.92,.012,.012,W)}}}],
 bub:['거품산호',4,'낮에는 물방울 같은 주머니를 부풀려서 햇빛을 받아요',b=>{b.ball(.26,0,.08,0,'#8a9ac0',1.2,.5,1);for(let i=0;i<20;i++){const a=i*2.4,r=.05+i*.016;b.ball(.085+i%3*.015,Math.cos(a)*r,.3-r*.45,Math.sin(a)*r,i%3?'#d8f0ff':'#b8dcf8')}}],
 anem:['말미잘',4,'산호의 친척이에요. 흰동가리가 이 속에 숨어 살아요',b=>{b.cyl(.2,.24,.22,0,0,0,'#e8688c',14);for(let i=0;i<20;i++){const a=i*2.4,r=.04+i*.009;stem(b,Math.cos(a)*r,.2,Math.sin(a)*r,Math.cos(a+.3)*r*2.1,.46+(20-i)*.006,Math.sin(a+.3)*r*2.1,.026,.022,'#ffb3cf');b.ball(.034,Math.cos(a+.3)*r*2.1,.47+(20-i)*.006,Math.sin(a+.3)*r*2.1,'#c8f08a')}}],
 rainb:['무지개 산호',1,'소미섬에만 살아요. 바다가 아주 깨끗할 때 나타나요',b=>{['#ff8fa3','#ffbe85','#ffe27d','#a4df98','#93cdf6','#bfa8f2'].forEach((c,i)=>{const a=i*1.047,x=Math.cos(a)*.26,z=Math.sin(a)*.26;stem(b,x*.3,0,z*.3,x,.5+i%2*.14,z,.06,.045,c);b.ball(.09,x,.54+i%2*.14,z,c);b.ball(.03,x,.63+i%2*.14,z,W)});b.ball(.12,0,.34,0,W)}]};
export function pickCoral(got){const L=Object.keys(CORAL).map(k=>[k,CORAL[k][1]*(got[k]?1:2.2)]);let r=Math.random()*L.reduce((a,x)=>a+x[1],0);for(const[k,w]of L)if((r-=w)<0)return k;return'stag'}
// 바닥의 쓰레기 여섯 가지
export const TRASH=['유리병','깡통','비닐봉지','버려진 그물','종이컵','헌 타이어'];
export const trash=(b,k)=>{if(k===0){b.cyl(.11,.11,.36,0,.1,0,'#7cc8a0',12,0,1.3);b.cyl(.045,.06,.14,.24,.2,0,'#7cc8a0',10,0,1.3);b.cyl(.05,.05,.04,.33,.27,0,'#c9955c',10,0,1.3)}
 else if(k===1){b.cyl(.13,.13,.32,0,.03,0,'#e0646c',14,.5,.6);b.cyl(.125,.125,.33,0,.025,0,'#c3c8d8',14,.5,.6)}
 else if(k===2){b.ball(.24,0,.2,0,'#e8f0f8',1,1,.7);for(const s of[-1,1])b.ball(.07,s*.13,.45,0,'#e8f0f8',.7,1.6,.5);b.ball(.1,0,.24,.13,'#7fb8f0',1.2,.8,.4)}
 else if(k===3){for(let i=-3;i<4;i++){stem(b,-.4,.06+Math.abs(i)*.02,i*.11,.4,.1-Math.abs(i)*.01,i*.11,.014,.014,'#b8a27a');stem(b,i*.12,.08,-.36,i*.12,.09,.36,.014,.014,'#b8a27a')}b.ball(.09,.38,.12,.3,'#f0953f');b.ball(.09,-.38,.12,-.28,'#f0953f')}
 else if(k===4){b.cyl(.15,.11,.34,0,.03,0,W,14,.2,1.1);b.cyl(.135,.128,.12,0,.14,0,'#c98a56',14,.2,1.1)}
 else{b.add(new T.TorusGeometry(.26,.11,10,22),0,.16,0,'#4a4654',1.25);b.add(new T.TorusGeometry(.26,.115,4,22),0,.16,0,'#5e5a6a',1.25)}
 b.ball(.05,.3,.04,-.2,GR,2,.5,1)};
// 산호가 이만큼 자라면 [수, 말, 선물(craft.js의 SP)]
export const REEF=[[4,'작은 물고기들이 돌아왔어요!','shchair'],[10,'바다거북이 놀러 오기 시작했어요!','coral'],[18,'가오리와 해마도 이사 왔어요!','tank'],[28,'소미섬 바다가 세상에서 가장 예쁜 산호 정원이 됐어요!','gemf']];
export const SCHOOL=['clown','blue','sebream','blue','clown','sebream','blue','turtle','clown','jelly','ray','horse','blue','turtle','sebream','rainb'];
