// 메이크업 방: 큰 얼굴을 씻고(세안), 문질러 칠하고, 스티커를 붙임. ?go=makeup 으로 열림. 패션 배틀에서 꾸미는 중에도, 옷장의 표정 칸에서도 들어옴.
// 색·스티커 목록과 그리는 함수는 face.js. 칠하기는 정해진 자리 안에서만 보이고 거의 다 문지르면 깨끗하게 채워짐.
const MAKE=(()=>{const{ok,tint,lay,cheeks,twink,glit,stick,num,COL,NAME,GL,ST,SPOT,FACE,SHUT,LIP,LID}=FACEUP;
// ---- 화면 ----
document.head.insertAdjacentHTML('beforeend',`<style>
#mk{position:fixed;inset:0;z-index:8;background:#fbe3e6;display:grid;grid-template-columns:1fr 372px;grid-template-rows:minmax(0,1fr);color:#5b4037}#mk[hidden]{display:none}
#mkv{position:relative;overflow:hidden;touch-action:none}#mkv canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
#mk button{display:flex;align-items:center;justify-content:center;gap:7px;background:#fff;border-radius:25px;font-size:18px;white-space:nowrap}
#mkx{position:absolute;left:10px;top:10px;height:50px;padding:0 17px 0 13px}#mksay{position:absolute;left:50%;top:12px;transform:translateX(-50%);background:#fffffff2;border-radius:22px;padding:9px 20px;font-size:20px;text-align:center;line-height:1.25;max-width:calc(100% - 270px);width:max-content}
#mkt{position:absolute;width:110px;pointer-events:none;left:0;top:0;filter:none}#mkt[hidden]{display:none}
#mkring{position:absolute;display:flex;gap:6px;transform:translateX(-50%)}#mkring[hidden]{display:none}#mkring button{width:50px;height:50px;border-radius:50%;box-shadow:0 2px 0 #0002}
#mkp{min-height:0;background:#fff8f1;display:grid;grid-template-rows:auto minmax(0,1fr) auto;gap:12px;padding:12px;border-left:4px solid #fff}
#mktab{display:grid;grid-template-columns:repeat(5,1fr);gap:7px}#mk #mktab button{flex-direction:column;gap:2px;height:88px;border-radius:20px;font-size:15px;border:3px solid #f7d3da;padding:4px}#mktab img{width:46px;height:46px;object-fit:contain}#mk #mktab [aria-pressed=true]{border-color:var(--rose);background:#ffeef2}
#mkc{overflow:auto;display:grid;align-content:start;gap:12px;padding:3px}.mkcol{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;justify-items:center}#mk .mkcol button{width:66px;height:66px;border-radius:50%;border:5px solid #fff;box-shadow:0 0 0 2px #eecbd2;padding:0}#mk .mkcol [aria-pressed=true]{box-shadow:0 0 0 4px var(--rose)}
.mkst{display:grid;grid-template-columns:repeat(3,1fr);gap:9px}#mk .mkst button{height:96px;border-radius:18px;border:3px solid #f7d3da;padding:8px}.mkst img{width:100%;height:100%;object-fit:contain}
.mktool{display:grid;grid-template-columns:repeat(2,1fr);gap:10px}#mk .mktool button{flex-direction:column;height:136px;border-radius:22px;border:3px solid #f7d3da;font-size:17px}.mktool img{width:78px;height:78px;object-fit:contain}#mk .mktool [aria-pressed=true]{border-color:var(--rose);background:#ffeef2}
#mk .wipe{height:48px;border:2px solid #f3a5b4;justify-self:center;padding:0 18px}#mkend{display:flex;gap:9px}#mkend button{height:58px;flex:1;border:2px solid #f3a5b4}#mk #mkend .hot{background:var(--rose);color:#fff;flex:1.6;font-size:21px;border-color:var(--rose)}#mkend .hot .mi{stroke:#fff}
.battling #mkgo{display:none}#mkgo{grid-column:1/-1;display:flex!important;align-items:center;justify-content:center;gap:9px;height:62px!important;width:100%;border-radius:20px;font-size:20px;aspect-ratio:auto!important}#mkgo img{width:44px;height:44px;object-fit:contain}
@media(max-aspect-ratio:1/1){#mk{grid-template-columns:1fr;grid-template-rows:minmax(0,1fr) auto}#mkp{border-left:0;border-top:4px solid #fff;grid-template-rows:auto minmax(150px,24dvh) auto}#mkc{align-content:start}.mkcol{grid-template-columns:repeat(8,1fr)}.mkst{grid-template-columns:repeat(6,1fr)}.mktool{grid-template-columns:repeat(4,1fr)}}
@media(max-width:600px){#mkp{gap:8px;padding:8px}#mk #mktab button{height:64px;font-size:12.5px;border-width:2px;border-radius:15px}#mktab img{width:32px;height:32px}.mkcol{grid-template-columns:repeat(4,1fr);gap:10px}#mk .mkcol button{width:54px;height:54px}.mkst{grid-template-columns:repeat(5,1fr);gap:6px}#mk .mkst button{height:64px;padding:5px;border-width:2px}#mk .mktool button{height:98px;font-size:14px;border-width:2px}.mktool img{width:50px;height:50px}#mkend button{height:48px;font-size:16px}#mk #mkend .hot{font-size:18px}#mkx{height:42px;font-size:16px}#mksay{top:60px;max-width:calc(100% - 24px);font-size:17px;padding:6px 15px}#mkt{width:80px}#mkring button{width:42px;height:42px}}
@media(max-height:500px){#mk{grid-template-columns:1fr 330px}#mkp{padding:7px;gap:6px}#mk #mktab button{height:56px;font-size:12px}#mktab img{width:28px;height:28px}#mk .mkcol button{width:48px;height:48px}#mk .mkst button{height:62px}#mk .mktool button{height:78px;font-size:13px}.mktool img{width:40px;height:40px}#mkend button{height:42px}#mksay{font-size:16px;padding:5px 14px}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div id="mk" role="dialog" aria-modal="true" aria-label="메이크업 방" hidden><div id="mkv"><canvas role="img" aria-label="화장하는 얼굴"></canvas><img id="mkt" alt="" hidden><button id="mkx"></button><div id="mksay" role="status"></div><div id="mkring" role="group" aria-label="고른 스티커 바꾸기" hidden></div></div><div id="mkp"><div id="mktab" role="tablist"></div><div id="mkc"></div><div id="mkend"></div></div></div>`);
const M=$('mk'),V=$('mkv'),cv=V.querySelector('canvas'),x=cv.getContext('2d'),T=$('mkt'),R=$('mkring'),direct=/[?&]go=makeup/.test(location.search),calmly=matchMedia('(prefers-reduced-motion:reduce)').matches;
const TAB=[['w','foam','세안'],['l','lip','립'],['b','blush','볼'],['e','lid','눈'],['s','glit','장식']];
let m=null,tabk='w',col={l:COL.l[0],b:COL.b[0],e:COL.e[0]},gk=0,wash='foam',foam=[],drop=[],pack=0,cur=null,sel=-1,bits=[],shut=0,run=false,last=0,view=[1,0,0,1],back=null,down=null,hint=0,gl=false;
const blank=()=>({l:'',b:'',e:'',g:[],s:[]}),tell=t=>$('mksay').textContent=t;
// 칠하는 동안의 자국: 자리마다 문지른 곳만 보이다가 거의 다 칠하면 전체가 채워짐
const rub=document.createElement('canvas');rub.width=512;rub.height=768;const rx=rub.getContext('2d'),mix=document.createElement('canvas');mix.width=512;mix.height=768;const mx=mix.getContext('2d');let left=[],total=0;
const ZONE={l:()=>{const L=[];for(let a=430;a<=596;a+=14)for(let b=992;b<=1044;b+=13)if(Math.abs(a-512)/92+Math.abs(b-1014)/44<1.1)L.push([a,b]);return L},b:()=>{const L=[];for(const c of[325,699])for(let a=-60;a<=60;a+=24)for(let b=-40;b<=40;b+=20)L.push([c+a,915+b]);return L},e:()=>{const L=[];for(const c of[336,686])for(let a=-60;a<=60;a+=20)for(let b=-30;b<=30;b+=20)L.push([c+a,765+b]);return L}},SIZE={l:30,b:52,e:38};
function fresh(){rx.clearRect(0,0,512,768);left=ZONE[tabk]?ZONE[tabk]():[];total=left.length;cur=null}
function colour(c,k,v,a=1){if(!v)return;if(k==='l')lay(c,tint('mk_lip',v),LIP[0],LIP[1],a);if(k==='b')cheeks(c,v,a);if(k==='e'){lay(c,tint('mk_lid',v),LID[0],LID[1],a*(1-shut));lay(c,tint('mk_lids',v),LID[0],LID[1],a*shut)}}
function partial(){mx.globalCompositeOperation='source-over';mx.clearRect(0,0,512,768);mx.save();mx.scale(.5,.5);const v=col[tabk];if(tabk==='l')mx.drawImage(tint('mk_lip',v),...LIP);if(tabk==='e')mx.drawImage(tint('mk_lids',v),...LID);if(tabk==='b')cheeks(mx,v,1);mx.restore();mx.globalCompositeOperation='destination-in';mx.drawImage(rub,0,0);return mix}
function draw(n=performance.now()){const r=Math.min(1.6,devicePixelRatio||1),w=V.clientWidth,h=V.clientHeight;if(!w||!h)return;if(cv.width!==(w*r|0)||cv.height!==(h*r|0)){cv.width=w*r;cv.height=h*r}
  x.setTransform(r,0,0,r,0,0);x.imageSmoothingQuality='high';scene(x,'rmakeup',w,h);const top=w<600?96:62,k=Math.min((h-top-4)/1262,w/960),X=w/2-522*k,Y=top-128*k+Math.max(0,(h-top-1262*k)/2);view=[k,X,Y,r];
  x.save();x.translate(X,Y);x.scale(k,k);x.drawImage(I.mk_face,...FACE);if(shut>0){x.globalAlpha=shut;x.drawImage(I.mk_shut,...SHUT);x.globalAlpha=1}
  if(pack<1||tabk!=='w'){for(const q of'bel')colour(x,q,m[q],1);if(cur){x.save();x.globalCompositeOperation='multiply';x.globalAlpha=.9;x.drawImage(partial(),0,0,1024,1536);x.restore()}
    if(hint>0&&ZONE[tabk]&&!calmly){x.save();x.globalAlpha=hint*(.5+.5*Math.sin(n/260))*.55;const v=col[tabk];if(tabk==='l')x.drawImage(tint('mk_lip',v),...LIP);if(tabk==='e')x.drawImage(tint('mk_lids',v),...LID);if(tabk==='b')cheeks(x,v,.8);x.restore()}
    glit(x,m.g);stick(x,m.s);if(sel>=0&&m.s[sel]){const[,a,b,s]=m.s[sel];x.strokeStyle='#d9486e';x.lineWidth=3/k;x.setLineDash([10/k,8/k]);x.beginPath();x.arc(a,b,s*.56,0,7);x.stroke();x.setLineDash([])}}
  if(pack>0){x.save();x.globalAlpha=Math.min(1,pack)*.97;x.drawImage(I.mk_t_pack,512-191*1.86,794-188*1.455-(1-Math.min(1,pack))*260,384*1.86,443*1.455);x.restore()}
  for(const f of foam){x.fillStyle='#ffffffe8';x.strokeStyle='#b9d9ee';x.lineWidth=2;x.beginPath();x.arc(f[0],f[1],f[2],0,7);x.fill();x.stroke();x.fillStyle='#e4f3fc';x.beginPath();x.arc(f[0]-f[2]*.3,f[1]-f[2]*.3,f[2]*.24,0,7);x.fill()}
  for(const f of drop){x.fillStyle='#9fd3f5c8';x.strokeStyle='#6fb2de';x.lineWidth=1.6;x.beginPath();x.moveTo(f[0],f[1]-f[2]*1.5);x.quadraticCurveTo(f[0]+f[2]*1.25,f[1]+f[2]*.2,f[0],f[1]+f[2]);x.quadraticCurveTo(f[0]-f[2]*1.25,f[1]+f[2]*.2,f[0],f[1]-f[2]*1.5);x.fill();x.stroke()}
  for(const b of bits){x.fillStyle=b.c;x.globalAlpha=Math.max(0,1-b.t);twink(x,b.x,b.y,b.r*Math.sin(Math.PI*Math.min(1,b.t+.15)))}x.restore();ring()}
const busy=()=>bits.length||hint>0&&!calmly||(tabk==='e'?shut<1:pack>0?shut<1:shut>0)||pack>0&&pack<1;
function tick(n){if(M.hidden){run=false;return}const d=Math.min(.05,(n-last)/1000);last=n;bits=bits.filter(b=>{b.t+=d*1.1;b.x+=b.vx*d;b.y+=b.vy*d;return b.t<1});const to=tabk==='e'||pack>0?1:0;shut=calmly?to:shut+Math.sign(to-shut)*Math.min(Math.abs(to-shut),d*5);if(pack>0&&pack<1)pack=Math.min(1,pack+d*2.4);draw(n);if(busy())requestAnimationFrame(tick);else run=false}
function go(){if(run)return;run=true;last=performance.now();requestAnimationFrame(tick)}
function spark(L,n=26){if(calmly)return go();for(let i=0;i<n;i++){const[a,b]=L[Math.random()*L.length|0];bits.push({x:a+Math.random()*50-25,y:b+Math.random()*40-20,vx:Math.random()*90-45,vy:-20-Math.random()*80,r:9+Math.random()*13,t:-Math.random()*.25,c:['#ffd75e','#ff9fbd','#fff','#bfe3ff'][Math.random()*4|0]})}go()}
function ring(){const s=m.s[sel];R.hidden=!s||!!down;if(!s)return;const[k,X,Y]=view,y=Y+(s[2]+s[3]*.56)*k+8,h=V.clientHeight;R.style.left=Math.max(130,Math.min(V.clientWidth-130,X+s[1]*k))+'px';R.style.top=(y+56>h?Y+(s[2]-s[3]*.56)*k-60:y)+'px'}
R.innerHTML=[['small','작게'],['big','크게'],['right','돌리기'],['del','지우기']].map(([k,n])=>`<button data-r="${k}" aria-label="${n}">${ic(k)}</button>`).join('');
R.onclick=e=>{const b=e.target.closest('button'),s=m.s[sel];if(!b||!s)return;const k=b.dataset.r;if(k==='big')s[3]=Math.min(640,s[3]*1.18);if(k==='small')s[3]=Math.max(50,s[3]/1.18);if(k==='right')s[4]=(s[4]+Math.PI/8)%(Math.PI*2);if(k==='del'){m.s.splice(sel,1);sel=-1;SND.off()}else SND.tab();draw()};
const img=k=>`<img src="${url('mk_'+k)}" alt="">`,clean0=()=>!foam.length&&!drop.length;
const SAY={w:'얼굴에 거품을 문질러요',l:'색을 고르고 입술을 문질러요',b:'색을 고르고 양쪽 볼을 톡톡 문질러요',e:'눈을 감았어요. 눈두덩을 문질러요',s:'반짝이를 뿌리고 스티커를 붙여요'};
function ui(){$('mkx').innerHTML=ic(back?'closet':direct?'home':'closet')+(back?'꾸미기':direct?'놀이터':'옷장');$('mktab').innerHTML=TAB.map(t=>`<button role="tab" data-t="${t[0]}" aria-pressed="${t[0]===tabk}">${img('t_'+t[1])}${t[2]}</button>`).join('');
  $('mkend').innerHTML=`<button data-e="bare">${ic('reset')}맨얼굴</button><button class="hot" data-e="ok">${ic('done')}완성!</button>`;const c=$('mkc');
  if(tabk==='w')c.innerHTML=`<div class="mktool">${[['foam','거품 내기'],['spray','물 뿌리기'],['towel','닦기'],['pack','얼굴 팩']].map(([k,n])=>`<button data-w="${k}" aria-pressed="${k===wash}">${img('t_'+k)}${n}</button>`).join('')}</div>`;
  else if(tabk==='s')c.innerHTML=`<div class="mkcol">${GL.map((g,i)=>`<button data-g="${i}" aria-label="반짝이 ${['금색','은색','분홍','하늘색'][i]}" aria-pressed="${gl&&i===gk}" style="background:${g}"><svg viewBox="0 0 24 24" width="30"><path fill="#fff" d="M12 2l2.600 7.400L22 12l-7.400 2.600L12 22l-2.600-7.400L2 12l7.400-2.600Z"/></svg></button>`).join('')}</div><div class="mkst">${Object.keys(ST).map(k=>`<button data-s="${k}" aria-label="${ST[k]}">${img('s_'+k)}</button>`).join('')}</div>`;
  else c.innerHTML=`<div class="mkcol">${COL[tabk].map(v=>`<button data-c="${v}" aria-label="${NAME[tabk]} 색" aria-pressed="${v===col[tabk]}" style="background:${v}"></button>`).join('')}</div>${m[tabk]?`<button class="wipe" data-e="wipe">${ic('era')}${NAME[tabk]} 지우기</button>`:''}`}
const tool=()=>tabk==='w'?wash:tabk==='s'?(gl?'glit':''):tabk==='l'?'gloss':'brush';
function turn(k){tabk=k;sel=-1;T.hidden=true;hint=ZONE[k]?1:0;gl=false;if(k!=='w'){if(!clean0()){foam=[];drop=[]}pack=0}fresh();if(m[k]&&COL[k])col[k]=COL[k].includes(m[k])?m[k]:col[k];ui();tell(SAY[k]);go()}
// 얼굴 윤곽(mk_face를 1024x1536 자리에 놓은 좌표, 이마의 머리선부터 턱까지). 거품은 이 안을 빈틈없이 덮음
const SKIN=[[512,424],[600,440],[680,490],[742,562],[790,662],[810,762],[806,870],[786,952],[740,1022],[678,1078],[600,1130],[512,1162],[424,1130],[346,1078],[284,1022],[238,952],[216,870],[212,762],[232,662],[280,562],[344,490],[424,440]];
const inSkin=(a,b)=>{let c=false;for(let i=0,j=SKIN.length-1;i<SKIN.length;j=i++){const[p,q]=SKIN[i],[r,t]=SKIN[j];if((q>b)!==(t>b)&&a<(r-p)*(b-q)/(t-q)+p)c=!c}return c};
const grid=d=>{const L=[];for(let b=424;b<=1162;b+=d)for(let a=212;a<=810;a+=d)if(inSkin(a,b))L.push([a,b]);return L},ptsFace=grid(60);
// 가득 채운 거품: 안쪽은 촘촘한 방울, 윤곽을 따라 작은 방울
function lather(){const L=grid(36).map(([a,b])=>[a+Math.random()*10-5,b+Math.random()*10-5,32+Math.random()*10]);SKIN.forEach(([a,b],i)=>{const[c,d]=SKIN[(i+1)%SKIN.length],n=Math.ceil(Math.hypot(c-a,d-b)/30);for(let k=0;k<n;k++){const u=a+(c-a)*k/n,v=b+(d-b)*k/n;L.push([u+(512-u)*.03,v+(800-v)*.03,22+Math.random()*8])}});return L.sort(()=>Math.random()-.5)}
let todo=[];
function washing(X,Y){if(wash==='pack')return;const near=(p,r)=>Math.hypot(p[0]-X,p[1]-Y)<r,face=((X-512)/330)**2+((Y-820)/370)**2<1.1;
  if(wash==='foam'){if(!face)return;if(!todo.length)todo=ptsFace.slice();if(foam.length<230)for(let i=0;i<3;i++){const a=Math.random()*6.28,q=Math.random()*62;foam.push([X+Math.cos(a)*q,Y+Math.sin(a)*q,12+Math.random()*26])}todo=todo.filter(p=>!near(p,92));if(Math.random()<.2)note(500+Math.random()*500,0,.06,.03);
    if(todo.length<ptsFace.length*.22){foam.push(...lather());m=blank();todo=[];SND.wear();next('spray','보글보글! 이제 물을 뿌려요')}}
  else if(wash==='spray'){const n=foam.length;foam=foam.filter(p=>!near(p,125));if(n&&n>foam.length)for(let i=0;i<3&&drop.length<60;i++)drop.push([X+Math.random()*170-85,Y+Math.random()*150-75,8+Math.random()*9]);if(n&&foam.length<n&&foam.length<26){foam=[];SND.wear();next('towel','뽀득뽀득! 수건으로 닦아요')}}
  else if(wash==='towel'){const n=drop.length+foam.length;drop=drop.filter(p=>!near(p,115));foam=foam.filter(p=>!near(p,115));if(n&&drop.length+foam.length<4){drop=[];foam=[];SND.surprise();spark(ptsFace,40);next('pack','깨끗해졌어요! 팩도 해 볼까요?')}}
  draw()}
function next(k,t){wash=k;T.hidden=true;down=null;ui();tell(t)}
function painting(X,Y){const s=SIZE[tabk],hit=left.filter(p=>Math.hypot(p[0]-X,p[1]-Y)<s+8);if(hit.length||cur){hint=0;cur=1}const g=rx.createRadialGradient(X/2,Y/2,0,X/2,Y/2,s*.7);g.addColorStop(0,'#000000d0');g.addColorStop(.6,'#00000080');g.addColorStop(1,'#00000000');rx.fillStyle=g;rx.fillRect(X/2-s,Y/2-s,s*2,s*2);left=left.filter(p=>!hit.includes(p));
  if(total&&left.length<total*.2){const Z=ZONE[tabk]();m[tabk]=col[tabk];const k=tabk;fresh();down=null;T.hidden=true;SND.wear();spark(Z);ui();tell({l:'입술이 반짝! 예뻐요',b:'발그레! 사랑스러워요',e:'눈이 더 예뻐졌어요'}[k])}draw()}
const pos=e=>{const q=cv.getBoundingClientRect(),[k,X,Y]=view;return[(e.clientX-q.left-X)/k,(e.clientY-q.top-Y)/k,e.clientX-q.left,e.clientY-q.top]};
let lg=[0,0];const show=(X,Y)=>{const t=tool();if(!t||t==='pack')return;const s=url('mk_t_'+t);if(!T.src.endsWith(s.slice(4)))T.src=s;T.hidden=false;T.style.transform=`translate(${X-(t==='gloss'||t==='brush'||t==='glit'?18:55)}px,${Y-(t==='gloss'||t==='brush'?0:45)}px)`};
function use(e){const[X,Y,a,b]=pos(e);show(a,b);if(tabk==='w')washing(X,Y);else if(ZONE[tabk])painting(X,Y);else if(gl&&Math.hypot(X-lg[0],Y-lg[1])>30&&((X-512)/350)**2+((Y-800)/400)**2<1){lg=[X,Y];if(m.g.length<80){m.g.push([Math.round(X+Math.random()*16-8),Math.round(Y+Math.random()*16-8),gk]);note(1500+Math.random()*900,0,.12,.035);draw()}else tell('반짝이가 가득해요!')}}
cv.onpointerdown=e=>{if(down)return;const[X,Y]=pos(e);if(tabk==='s'&&!gl){let i=-1;for(let j=m.s.length-1;j>=0;j--){const s=m.s[j],p=I['mk_s_'+s[0]],z=s[3]/Math.max(p.width,p.height);if(Math.abs(X-s[1])<Math.max(45,p.width*z/2)&&Math.abs(Y-s[2])<Math.max(45,p.height*z/2)){i=j;break}}sel=i;if(i>=0){down={id:e.pointerId,dx:m.s[i][1]-X,dy:m.s[i][2]-Y};cv.setPointerCapture(e.pointerId)}draw();return}
  if(tabk==='w'&&wash==='pack'){if(pack>0){pack=0;SND.surprise();spark(ptsFace,46);tell('촉촉해졌어요! 이제 화장해 볼까요?')}else{foam=[];drop=[];pack=.01;SND.color();tell('쉿, 잠깐 쉬어요. 톡 누르면 팩을 떼요')}return go()}
  down={id:e.pointerId};cv.setPointerCapture(e.pointerId);lg=[-999,0];use(e)};
cv.onpointermove=e=>{if(!down||down.id!==e.pointerId)return;if(down.dx!==undefined){const[X,Y]=pos(e),s=m.s[sel];if(s){s[1]=num(X+down.dx,130,894);s[2]=num(Y+down.dy,300,1190);draw()}return}for(const q of e.getCoalescedEvents?.().slice(-4)||[e])if(down)use(q)};
cv.onpointerup=cv.onpointercancel=e=>{if(down&&down.id===e.pointerId)down=null;T.hidden=true;if(!M.hidden)draw()};
function open(from){back=from||null;m=ok(st.mk)||blank();m=JSON.parse(JSON.stringify(m));foam=[];drop=[];pack=0;shut=0;bits=[];todo=[];wash='foam';down=null;M.hidden=false;turn(m.l||m.b||m.e?'l':'w')}
function close(){M.hidden=true;T.hidden=true}
M.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.dataset.r)return;const d=b.dataset;
  if(b.id==='mkx'){SND.tab();if(direct&&!back)location.href='../play/';else close()}
  else if(d.t){SND.tab();turn(d.t)}else if(d.c){SND.color();col[tabk]=d.c;fresh();hint=1;ui();tell(SAY[tabk]);go()}
  else if(d.w){SND.tab();wash=d.w;pack=0;ui();tell({foam:SAY.w,spray:foam.length?'거품에 물을 뿌려요':'거품부터 내 볼까요?',towel:drop.length?'물방울을 닦아요':'물기가 없어요. 거품부터 내 볼까요?',pack:'얼굴을 톡 누르면 팩을 붙여요'}[d.w]);go()}
  else if(d.g){SND.tab();gl=!(gl&&gk===+d.g);gk=+d.g;sel=-1;ui();tell(gl?'얼굴을 문지르면 반짝이가 뿌려져요':SAY.s);draw()}
  else if(d.s){if(m.s.length>=12)return tell('스티커는 12개까지 붙일 수 있어요');gl=false;const p=SPOT[d.s]||[[322,900,110],[702,900,110],[512,600,110],[270,850,90],[754,850,90]][m.s.length%5];m.s.push([d.s,p[0],p[1],p[2],0]);sel=m.s.length-1;SND.wear();spark([[p[0],p[1]]],10);ui();tell('끌어서 옮겨 보세요');draw()}
  else if(d.e==='wipe'){m[tabk]='';SND.off();fresh();hint=1;ui();go()}
  else if(d.e==='bare'){m=blank();foam=[];drop=[];pack=0;sel=-1;SND.off();fresh();ui();tell('맨얼굴이 되었어요');draw()}
  else if(d.e==='ok'){sel=-1;const v=ok(m);close();set({...st,mk:v},v?'화장이 끝났어요. 정말 예뻐요!':'깨끗한 얼굴이에요');SND.surprise();if(v)NEWSBOX.confetti()}});
new ResizeObserver(()=>{if(!M.hidden)draw()}).observe(V);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!M.hidden)$('mkx').click()});
const rnd=()=>({l:pick(COL.l),b:pick(COL.b),e:pick(COL.e),g:[],s:Math.random()<.5?[[pick(['star','heart','daisy','butter','gem']),322,900,100,0]]:[]});
if(direct){if(window.picsReady)open();else window.onPics=()=>open()}
return{open,direct,rnd,get on(){return!M.hidden}}})();
