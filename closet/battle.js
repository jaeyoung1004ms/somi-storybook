// 패션 배틀: 주제를 뽑고, 옷장 옷으로 꾸미고, 컴퓨터 상대와 런웨이에서 겨룸. ?go=battle 로 열림.
// 상대도 소미와 똑같은 계산(judge)으로 점수를 받음. 져도 잃는 것은 없음. 기록은 localStorage 'somi-battle'.
// 꾸미는 동안 원래 입고 있던 옷은 rec.back에 두었다가 끝나면 돌려놓음(중간에 꺼져도 다음에 열 때 돌아옴).
const BATTLE_OPEN='2026-12-30'; // 옷장 미션 창에 '패션 배틀' 단추가 보이기 시작하는 날. 비어 있으면 닫힘
const BATTLE=(()=>{
// [이름표, 제목, 아이콘, 한마디, 이름에 이 말이 있으면 주제에 맞음, 귀띔]
const TH=[
['idol','아이돌 무대','st','조명이 켜지면 노래를 불러요!',/무대|반짝|스팽글|오로라|은하|별빛|마이크|헤드셋|응원봉|사슬|라이더|제복|점프슈트|은색|은별|노란 반짝|큰 별|두꺼운|별 앵클|별 롱/,'무대 옷, 반짝이, 마이크'],
['ball','공주 무도회','ac','성에서 무도회가 열려요!',/드레스|공주|왕관|보석|진주|유리 구두|요정|벨벳|볼레로|긴 튤|조개 손|무도회|금빛|티아라|레이스 구두/,'드레스, 왕관, 유리 구두'],
['snow','눈 오는 날','winter','하얀 눈이 펑펑 와요!',/(?<!깃)털|눈꽃|패딩|목도리|니트|스키|산타|코트|크리스마스|뽀글이|스케이트|겨울/,'코트, 털모자, 목도리'],
['sea','여름 바닷가','msea','파도가 찰싹, 바다로 가요!',/물놀이|밀짚|조개|비치|수박|레몬|샌들|선캡|수영|민소매|물결|어깨끈|라탄|인어|물고기|청 반바지|여름|바다|선글라스|물안경/,'물놀이 옷, 샌들, 선글라스'],
['flower','꽃 축제','mflower','온 마을에 꽃이 피었어요!',/꽃(?!신)|데이지|장미|튤립|수국|나비|나뭇잎|단풍/,'꽃무늬 옷, 꽃 장식'],
['sweet','달콤한 디저트','mcake','달콤한 냄새가 솔솔 나요!',/딸기|케이크|체리|레몬|수박|제빵|요리사|사탕|도넛|아이스크림|마카롱|디저트|초콜릿/,'딸기, 케이크, 체리'],
['sport','신나는 운동회','mission','영차영차, 힘을 내요!',/운동|축구|농구|테니스|야구|체육|조깅|레깅스|선캡|헬멧|롤러|도복|승마|스키|발레|응원/,'운동복, 운동화, 모자'],
['school','학교 가는 날','mbook','친구들을 만나러 가요!',/교복|세일러|체크|블라우스|조끼|운동화|베레모|안경|크로스백|메리제인|주름치마|면바지|카디건/,'블라우스, 체크, 안경, 가방'],
['magic','마법 학교','night','주문을 외우면 별이 반짝!',/마법|별|망토|날개|요술|달|은하|우주/,'별, 망토, 날개, 요술봉'],
['animal','동물 친구들','heart','동물 친구들이 놀러 왔어요!',/고양이|토끼|곰|병아리|개구리|꿀벌|공룡|물고기|무당벌레|나비|공작|강아지|햄스터|판다/,'고양이, 토끼, 곰돌이'],
['rainbow','알록달록 무지개','fill','비가 그치고 무지개가 떴어요!',/무지개|알록달록|오색|색동|오로라|조각보/,'무지개, 색동, 알록달록']];
// 상대: 이름, 머리, 앞머리, 머리색, 표정, 겨냥하는 점수, 인사
const RV=[['콩이','h_bob','r_basic','black','x_smile',14,'안녕! 같이 놀자!'],['보리','h_twin','r_basic','brown','x_happy',16,'나도 옷 입기 좋아해!'],['단비','h_pony','r_basic','blonde','x_wink',18,'오늘은 자신 있어!'],['체리','h_buns','r_basic','red','x_grin',19,'내 비밀 옷을 보여 줄게!'],['소라','h_wave','r_basic','brown','x_smile',21,'바람처럼 멋지게 걸을 거야!'],['루비','h_braid','r_basic','black','x_sparkle',22,'반짝반짝, 준비됐어?'],['하늘','h_side','r_basic','blonde','x_wink',23,'구름처럼 사뿐사뿐!'],['벨라','h_half','r_basic','brown','x_happy',24,'무대는 내가 제일 좋아해!'],['세라','h_princess','r_basic','purple','x_smile',25,'우아하게 겨뤄 보자!'],['별여왕','h_highwave','r_basic','pink','x_sparkle',26,'나를 이기면 네가 챔피언!']];
const JG=[['마법사 고양이','q_catwizard','주제'],['토끼 선생님','q_bunnydress','색'],['멋쟁이 강아지','q_dogparty','소품']];
const EXTRA='fapgnmebjylw',SLOT={d:'옷',t:'윗옷',s:'아래옷',o:'겉옷',f:'신발',a:'모자',p:'머리 장식',g:'안경',n:'목걸이',m:'목도리',e:'귀걸이',b:'가방',j:'날개',w:'손목 장식',y:'손에 드는 것',l:'양말'};
let rec={win:0,play:0,last:[],back:null};try{const r=JSON.parse(localStorage.getItem('somi-battle')||'{}');rec={win:+r.win||0,play:+r.play||0,last:Array.isArray(r.last)?r.last:[],back:r.back||null}}catch(e){}
const put=()=>{try{localStorage.setItem('somi-battle',JSON.stringify(rec))}catch(e){}};
if(rec.back){st=clean(rec.back);rec.back=null;put();keep()}
const quiet=matchMedia('(prefers-reduced-motion:reduce)').matches,direct=/[?&]go=battle/.test(location.search);
const iga=(w,a,b)=>{const c=w.charCodeAt(w.length-1)-0xAC00;return w+(c>=0&&c<11172&&c%28?a:b)};

// ---- 채점 ----
const hue=(o,s)=>{const c=(o.k||{})[s];if(!c||!CC[c])return tone(o[s]);const[r,g,b]=CC[c][2],M=Math.max(r,g,b),m=Math.min(r,g,b),D=M-m,h=D<8?0:(M===r?(g-b)/D:M===g?(b-r)/D+2:(r-g)/D+4)*Math.PI/3;return[h,D/255,(M+m)/510]};
const fight=(o,a,b)=>{const[h,s]=hue(o,a),[H,S]=hue(o,b);let d=Math.abs(h-H);if(d>Math.PI)d=2*Math.PI-d;return Math.min(s,S)*4*Math.sin(Math.min(d,Math.PI*.72)/.72/2)**2};
function judge(o,T){
  const hit=s=>o[s]&&T[4].test(N[o[s]]),main=o.d?(hit('d')?5:0):(hit('t')?2.5:0)+(hit('s')?2.5:0),cover=hit('o')?2:0,more=[...EXTRA].filter(hit);
  const th=Math.min(10,Math.round(2+Math.min(5,main+cover)+Math.min(3,more.length)));
  const got=[...'dtso'+EXTRA].filter(hit).map(s=>N[o[s]]);
  const thWhy=th>=9?`${iga(got[0],'이','가')} 주제에 꼭 맞아요!`:!got.length?`주제에 맞는 옷이 안 보여요. ${T[5]} 같은 걸 찾아봐요.`:main+cover<2.5?`${iga(got[0],'은','는')} 좋아요! 옷도 주제에 맞춰 봐요.`:more.length<3?`옷이 좋아요! ${T[5]}처럼 어울리는 걸 더해 봐요.`:'좋아요! 주제에 맞는 걸 더 찾아봐요.';
  // 색: 가장 다투는 두 가지와 전체 평균
  const L=['d','t','s','o','m','a','p','f','b','l'].filter(s=>o[s]);let worst=0,W2=null,sum=0,n=0;L.forEach((a,i)=>L.slice(i+1).forEach(b=>{const v=fight(o,a,b)*('dtso'.includes(a)&&'dtso'.includes(b)?1.4:1);sum+=v;n++;if(v>worst){worst=v;W2=[a,b]}}));
  const mean=n?sum/n:0;let co=Math.round(10.4-mean*9-worst*2.3);co=Math.max(3,Math.min(L.length<3?8:10,co));
  const coWhy=co>=8&&L.length>2?'색이 사이좋게 어울려요!':L.length<3&&co>6?'색이 얌전해요. 색을 하나 더 넣어 볼까요?':W2?`${iga(SLOT[W2[0]],'과','와')} ${SLOT[W2[1]]} 색이 서로 튀어요. 비슷한 색으로 바꿔 봐요.`:'색이 잘 어울려요!';
  const A=[...EXTRA].filter(s=>o[s]),c=A.length,ac=[2,4,6,8,9,10,10][Math.min(6,c)]-(c>7?2:0)-(!o.f?1:0);
  const acWhy=c>7?'소품이 조금 많아요. 하나만 빼 볼까요?':!o.f?'앗, 맨발이에요! 신발을 신어 봐요.':c>=5?`소품이 ${c}가지! 구석구석 멋져요!`:`소품이 ${c}가지예요. ${['b','n','e','g','l'].concat(o.a||o.p?[]:['p']).filter(s=>!o[s]).slice(-1).map(s=>iga(SLOT[s],'을','를'))[0]||'소품을'} 더해 봐요.`;
  return{s:[th,co,Math.max(1,ac)],why:[thWhy,coWhy,acWhy],sum:th+co+Math.max(1,ac)}}

// ---- 상대 옷: 주제에 맞춰 여러 벌 입어 보고, 겨냥한 점수에 가장 가까운 것을 고름 ----
function rival(r,T){const all=open1().filter(k=>!'hrx'.includes(k[0])),fit=g=>all.filter(k=>k[0]===g&&T[4].test(N[k])&&(g!=='a'||!COVER.includes(k)));let best=null,b=1e9;const skill=.45+(r[5]-14)/12*.55;
  for(let i=0;i<140;i++){const o=outfit(Math.random(),T[0]==='snow'||T[0]==='sea'?T[0]==='snow':Math.random()<.4);if(!o||!(o.d||o.t&&o.s))continue;
    if(Math.random()<skill){const D=fit('d');if(D.length&&(Math.random()<.7||T[0]==='ball')){o.d=pick(D);o.t=o.s='';o.o=o.m=''}}
    for(const g of'fnebjgylw'){if(g==='n'&&o.m||g==='e'&&COVER.includes(o.a)||g==='g'&&o.g)continue;if(Math.random()<skill*(g==='f'?1:g==='y'||g==='g'?.3:.55)){const L=fit(g);if(L.length)o[g]=pick(L)}}
    if(!o.a&&!o.p&&Math.random()<skill||Math.random()<skill*.5){const g=pick('ap'),L=fit(g);if(L.length){o.a=o.p='';o[g]=pick(L)}}
    if(o.b&&o.y)o.y='';o.h=r[1];o.r=r[2];o.c=r[3];o.x=r[4];o.q=[];o.k={};if(r[5]>18)o.mk=MAKE.rnd();const c=clean(o),j=judge(c,T),v=Math.abs(j.sum-r[5])+Math.max(0,(r[5]>17?7:5)-j.s[0])*.5+Math.random()*.4;if(v<b){b=v;best=c}}
  return best}

// ---- 화면 ----
document.head.insertAdjacentHTML('beforeend',`<style>
#bt{position:fixed;inset:0;z-index:7;background:#fff0f4;display:grid;place-items:center;overflow:auto;padding:14px;color:#5b4037}#bt[hidden],#bbar[hidden]{display:none!important}#bt.show{padding:0;overflow:hidden;background:#2c1f3a;display:block}
#bt .home{position:absolute;left:10px;top:10px}#bt button,#bbar button{display:flex;align-items:center;justify-content:center;gap:7px;height:54px;padding:0 22px;border-radius:27px;background:#fff;font-size:19px;white-space:nowrap}#bt .home{height:50px;padding:0 16px 0 12px}#bt .hot,#bbar .hot{background:var(--rose);color:#fff}#bt .hot .mi,#bbar .hot .mi{stroke:#fff}
.blob{width:min(760px,100%);display:grid;gap:14px;justify-items:center;text-align:center;padding-top:52px}.blob h2{margin:0;font-weight:400;font-size:clamp(26px,5vw,36px);color:#c2335c}.blob p{margin:0;font-size:20px;line-height:1.35}
.bwho{display:flex;align-items:center;gap:16px;background:#fff;border-radius:26px;padding:10px 22px 10px 12px;text-align:left}.bwho canvas{width:112px;height:112px;border-radius:50%;background:#e8f3fc;flex:none}.bwho b{font-weight:400;font-size:25px;color:#c2335c;display:block}.bwho span{font-size:18px}
.btro{display:flex;gap:6px;flex-wrap:wrap;justify-content:center}.btro i{width:38px;height:38px;border-radius:50%;background:#fff;display:grid;place-items:center;opacity:.55}.btro i.on{opacity:1;background:#fff1c4}.btro img{width:26px;height:26px;object-fit:contain}.btro i{position:relative}.btro .gf:not(.on){opacity:.9}.btro .gf:not(.on) img{display:none}#bjud #bend .prize{width:auto;height:clamp(96px,18vh,160px);background:#fffffff2;border-radius:22px;padding:8px}.btro i:not(.on) img{filter:grayscale(1);opacity:.35}
.bcards{display:flex;gap:14px;justify-content:center}#bt .bcards button{width:clamp(96px,26vw,150px);height:clamp(130px,34vw,196px);border-radius:22px;padding:8px;flex-direction:column;white-space:normal;line-height:1.2;font-size:19px;border:4px solid #fff;background:repeating-linear-gradient(45deg,#f9b9c8 0 12px,#fbc9d5 12px 24px);color:#5b4037}#bt .bcards button.open{opacity:1;word-break:keep-all;background:#fff;border-color:var(--rose)}#bt .bcards button:disabled:not(.open){opacity:.35}.bcards .mi{--z:46px}.bcards em{font-style:normal;font-size:54px;color:#fff}
#bbar{position:absolute;left:10px;top:76px;display:grid;gap:7px;justify-items:start;max-width:46%;z-index:2}#bbar button{height:auto;min-height:44px;padding:5px 15px 5px 10px;border-radius:22px;font-size:17px;line-height:1.2;text-align:left;white-space:normal;background:#fffffff0}#bbar small{display:block;font-size:14px;color:#8a6a5d}
.battling #mission,.battling #goroom,.battling #design,.battling #home,.battling #mbar,.battling #rand{display:none!important}
#bt.show>canvas{position:absolute;inset:0}.bname{position:absolute;top:12px;transform:translateX(-50%);background:#fffffff2;border-radius:20px;padding:6px 18px;font-size:20px;text-align:center;line-height:1.15;white-space:nowrap}.bname b{display:block;font-weight:400;font-size:30px;color:#c2335c}.bname.win{background:#fff1c4;box-shadow:0 0 0 4px #ffd75e}
#bjud{position:absolute;left:0;right:0;bottom:0;padding:0 12px 12px;display:grid;grid-template-columns:repeat(3,1fr);gap:10px}#bjud .j{background:#fffffff5;border-radius:20px;padding:8px 12px;display:grid;grid-template-columns:64px 1fr;column-gap:10px;align-items:center;opacity:0;transform:translateY(24px);transition:.35s}#bjud .j.on{opacity:1;transform:none}#bjud img{width:64px;height:64px;object-fit:contain;grid-row:1/3}#bjud .n{font-size:16px;color:#8a6a5d;display:flex;justify-content:space-between;align-items:center;gap:6px}#bjud .n b{font-weight:400;font-size:24px;color:#c2335c}#bjud .n u{text-decoration:none;font-size:18px;color:#7b6bb0}#bjud .w{font-size:16.5px;line-height:1.3}
#bend{grid-column:1/-1;display:grid;gap:8px;justify-items:center}#bend[hidden]{display:none}#bend h2{margin:0;font-weight:400;font-size:clamp(24px,4.5vw,34px);color:#c2335c;background:#fffffff2;border-radius:24px;padding:4px 24px;text-align:center}#bend div{display:flex;gap:10px;flex-wrap:wrap;justify-content:center}
@media(max-width:700px){#bjud{grid-template-columns:1fr;gap:6px;padding:0 8px 8px}#bjud .j{grid-template-columns:46px 1fr;padding:5px 10px;border-radius:16px}#bjud img{width:46px;height:46px}#bjud .n{font-size:14px}#bjud .n b{font-size:20px}#bjud .n u{font-size:15px}#bjud .w{font-size:14.5px}#bend button{height:46px!important;padding:0 14px!important;font-size:16.5px!important;gap:5px!important}.bname{font-size:16px;padding:4px 14px}.bname b{font-size:24px}#bbar{top:80px;gap:5px}#bbar button{font-size:14.5px;min-height:38px;padding:4px 11px 4px 8px}#bbar small{display:none}#bbar .mi{--z:21px}}
@media(max-height:500px){.blob{gap:7px;padding-top:6px}.bwho canvas{width:64px;height:64px}#bt .bcards button{height:96px;font-size:15px}.bcards .mi{--z:28px}#bbar{top:58px}#bjud img{width:40px;height:40px}#bjud .j{grid-template-columns:40px 1fr;padding:4px 9px}#bjud .w{font-size:13px}#bjud .n b{font-size:18px}#bend button{height:42px!important}}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="bt" role="dialog" aria-modal="true" aria-label="패션 배틀" hidden></div>');
$('stage').insertAdjacentHTML('beforeend','<div id="bbar" role="group" aria-label="패션 배틀" hidden></div>');
const B=$('bt'),bar=$('bbar');let T=null,R=null,foe=null,loop=0,ld=leaveDoll,mc=window.missionCheck;
const tro=()=>`<div class="btro" aria-label="트로피 ${Math.min(rec.win,RV.length)}개">${RV.map((r,i)=>{const g=BGIFT.find(x=>x[1]===i+1);return`<i class="${i<rec.win?'on':''}${g?' gf':''}"><img src="${url(g&&i<rec.win?full(g[0]):'u_trophy')}" alt="">${g&&i>=rec.win?ic('gift'):''}</i>`}).join('')}</div>`;
function lobby(){off();loop++;B.className='';B.hidden=false;R=RV[rec.win<RV.length?rec.win:Math.random()*4+6|0];T=null;const L=TH.filter(t=>!rec.last.includes(t[0])).sort(()=>Math.random()-.5).slice(0,3);
  B.innerHTML=`<button class="home" data-b="out">${ic(direct?'home':'closet')}${direct?'놀이터':'옷장'}</button><div class="blob"><h2>패션 배틀</h2><div class="bwho"><canvas width="224" height="224" aria-hidden="true"></canvas><div><b>${rec.win<RV.length?rec.win+1+'번째 상대, ':'챔피언에게 도전! '}${R[0]}</b><span>${R[6]}</span></div></div>${tro()}<p id="bmsg">카드를 한 장 뽑아서 주제를 정해요</p><div class="bcards">${L.map((t,i)=>`<button data-c="${t[0]}" aria-label="${i+1}번째 카드"><em>?</em></button>`).join('')}</div><button class="hot" data-b="go" hidden>${ic('closet')}꾸미러 가기</button></div>`;
  B.querySelector('.hot').style.display='none';
  const c=B.querySelector('canvas'),x=c.getContext('2d'),e=dress(clean({t:'t_blouse',s:'s_pink',f:'f_pink',h:R[1],r:R[2],c:R[3],x:R[4]}));x.imageSmoothingQuality='high';x.drawImage(e,512-250,UP+60,500,500,0,0,224,224)}
function flip(b){if(T)return;T=TH.find(t=>t[0]===b.dataset.c);b.classList.add('open');b.innerHTML=ic(T[2])+`<span>${T[1]}</span>`;b.setAttribute('aria-label',T[1]);for(const o of B.querySelectorAll('.bcards button'))o.disabled=true;SND.surprise();b.animate?.([{transform:'rotateY(90deg)'},{transform:'none'}],{duration:quiet?0:260});$('bmsg').textContent=T[3];const g=B.querySelector('.hot');g.hidden=false;g.style.display='';g.scrollIntoView({block:'nearest'})}
// 꾸미기: 기본 인형에서 시작
function start(){rec.last=[...rec.last,T[0]].slice(-5);foe=rival(R,T);if(!rec.back)rec.back=JSON.parse(JSON.stringify(st));put();leaveDoll=()=>{};window.missionCheck=null;const m=clean(rec.back);st=clean({h:m.h,r:m.r,c:m.c,x:m.x,mk:m.mk,bg:'rrunway'});hist=[];dressing();MISSION.show('d')}
function dressing(){loop++;B.hidden=true;document.body.classList.add('battling');bar.hidden=false;bar.innerHTML=`<button data-b="tip">${ic(T[2])}<span>${T[1]}<small>${T[5]}</small></span></button><button data-b="mk"><img src="${url('mk_t_lip')}" alt="" style="width:28px;height:28px;object-fit:contain">메이크업</button><button class="hot" data-b="walk">${ic('walk')}무대로 가기</button><button data-b="quit">${ic('shut')}그만하기</button>`;keep();draw('jump');items();say(innerWidth<700?T[5]+'!':T[3])}
function off(){if(!document.body.classList.contains('battling')&&!rec.back)return;document.body.classList.remove('battling');bar.hidden=true;leaveDoll=ld;window.missionCheck=mc;if(rec.back){st=clean({...rec.back,mk:st.mk});rec.back=null;put()}hist=[];keep();draw('jump');items()}
function out(){off();loop++;B.hidden=true;if(direct)location.href='../play/'}
// ---- 무대 ----
function cheer(){const a=audio();if(!a)return;const n=a.sampleRate*1.8|0,b=a.createBuffer(1,n,a.sampleRate),D=b.getChannelData(0);for(let k=0;k<130;k++){const s=Math.random()**1.4*n*.9|0,L=a.sampleRate*.012|0;for(let i=0;i<L&&s+i<n;i++)D[s+i]+=(Math.random()*2-1)*(1-i/L)**2*.5}const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=1500;f.Q.value=.6;g.gain.value=.3;s.buffer=b;s.connect(f).connect(g).connect(a.destination);s.start()}
function stage(){if(!(st.d||st.t&&st.s)){SND.off();say('옷을 먼저 입혀 주세요!');return MISSION.show(st.t?'s':'d')}
  const me=++loop,mine=clean({...st,q:[],bg:'rrunway'}),A=[dress(foe),dress(mine)],J=[judge(foe,T),judge(mine,T)],win=J[1].sum>=J[0].sum;B.hidden=false;B.className='show';
  B.innerHTML=`<canvas role="img" aria-label="런웨이 위의 ${R[0]}와 소미"></canvas><div class="bname" hidden>${R[0]}<b></b></div><div class="bname" hidden>소미<b></b></div><div id="bjud">${JG.map((j,i)=>`<div class="j"><img src="${url(j[1])}" alt=""><div class="n"><span>${j[2]} 점수</span><u>${R[0]} ${J[0].s[i]}</u><b>소미 ${J[1].s[i]}</b></div><div class="w">${J[1].why[i]}</div></div>`).join('')}<div id="bend" hidden></div></div>`;
  const c=B.firstChild,x=c.getContext('2d'),nm=B.querySelectorAll('.bname'),js=B.querySelectorAll('.j'),WALK=3.2,POSE=.9;let t0=0,step=0,fl=[],said=-1,done=false,room=0,seen=-1;
  const put1=(e,cx,fy,k,b)=>{x.fillStyle='#3a254433';x.beginPath();x.ellipse(cx,fy,230*k,34*k,0,0,7);x.fill();x.save();x.translate(cx+b*13*k,fy-Math.abs(b)*16*k);x.rotate(b*.022);x.scale(k,k);x.drawImage(e,-512,-1463-UP);x.restore()};
  const go=n=>{if(me!==loop||B.hidden)return;t0=t0||n;let t=(n-t0)/1000;const r=Math.min(2,devicePixelRatio||1),w=innerWidth,h=innerHeight;if(c.width!==(w*r|0)||c.height!==(h*r|0)){c.width=w*r;c.height=h*r;c.style.width=w+'px';c.style.height=h+'px';room=0}
    x.setTransform(r,0,0,r,0,0);x.imageSmoothingQuality='high';scene(x,'rrunway',w,h);const one=WALK+POSE,who=quiet?2:Math.floor(t/one),big=Math.min(h*.8/1400,w/640);
    x.save();x.globalCompositeOperation='screen';for(const s of[-1,1]){const X=w/2+s*w*.42,g=x.createLinearGradient(X,0,w/2,h*.85);g.addColorStop(0,'#fff6cf55');g.addColorStop(1,'#fff6cf00');x.fillStyle=g;x.beginPath();x.moveTo(X-20,0);x.lineTo(X+20,0);x.lineTo(w/2+w*.2,h*.87);x.lineTo(w/2-w*.2,h*.87);x.fill()}x.restore();
    if(who<2){const u=t-who*one,p=Math.min(1,u/WALK),q=p*p*(3-2*p),k=big*(.3+.7*q),b=p<1?Math.sin(u*7.5):0;if(seen!==who){seen=who;nm.forEach((e,i)=>{e.hidden=i!==who;e.style.left='50%'});if(who===1)cheer()}
      put1(A[who],w/2,h*(.6+.27*q),k,b);if(p<1&&Math.floor(u*2.4)!==step){step=Math.floor(u*2.4);note(180,0,.07,.05,'triangle')}
      if(Math.random()<.07)fl.push([Math.random()*w,h*(.35+Math.random()*.6),t])}
    else{const u=t-(quiet?0:2*one);if(seen!==2){seen=2;cheer();nm.forEach((e,i)=>{e.hidden=false;e.style.left=i?'73%':'27%'})}
      // 심사 칸이 차지하는 만큼 위로 올려 세움
      const n=Math.min(2,Math.floor((u-.7)/1.5));for(let i=0;i<=n;i++)if(!js[i].classList.contains('on')){js[i].classList.add('on');said=i;note(J[1].s[i]>=J[0].s[i]?880:660,0,.3,.1);nm.forEach((e,k)=>{e.lastChild.textContent=J[k].s.slice(0,i+1).reduce((a,b)=>a+b,0)+'점'})}
      if(u>5.4&&!done){done=true;finish()}
      const H=$('bjud').offsetHeight,want=h-H-14;room=room?room+(want-room)*(quiet?1:.12):want;const top=nm[0].offsetHeight+18,k=Math.min((room-top)/1440,w*.5/600,big),sway=quiet?0:Math.sin(t*2.2)*.12;put1(A[0],w*.27,room-8,k,done&&!win?sway*2:sway*.6);put1(A[1],w*.73,room-8,k,done&&win?sway*2:sway*.6);if(Math.random()<.04)fl.push([Math.random()*w,h*Math.random()*.6,t])}
    fl=quiet?[]:fl.filter(f=>t-f[2]<.35);x.save();x.globalCompositeOperation='screen';for(const[X,Y,s]of fl){const a=1-(t-s)/.35,q=30+90*a,g=x.createRadialGradient(X,Y,0,X,Y,q);g.addColorStop(0,`rgba(255,255,255,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(X-q,Y-q,q*2,q*2)}x.restore();requestAnimationFrame(go)};
  c.onclick=()=>{const one=WALK+POSE;if(!t0||quiet)return;const t=(performance.now()-t0)/1000;if(t<2*one)t0-=((Math.floor(t/one)+1)*one-t)*1000;else if(!done)t0-=1500};
  const finish=()=>{const first=win&&rec.win<RV.length;rec.play++;if(first)wins=++rec.win;put();const prize=first&&BGIFT.find(g=>g[1]===rec.win);nm[win?1:0].classList.add('win');const champ=first&&rec.win===RV.length,e=$('bend'),gap=J[1].sum-J[0].sum;
    // 졌을 때는 점수가 가장 벌어진 심사위원의 귀띔을 남김
    const low=[0,1,2].sort((a,b)=>(J[1].s[a]-J[0].s[a])-(J[1].s[b]-J[0].s[b]))[0];if(!win)js[low].style.boxShadow='0 0 0 4px #ffd75e';
    e.innerHTML=`${prize?`<img class="prize" src="${url(full(prize[0]))}" alt="">`:''}<h2>${champ?`소미가 패션 챔피언이에요! '${N[prize[0]]}' 선물도 받았어요`:win?(prize?`이겨서 '${N[prize[0]]}' 선물을 받았어요!`:gap?`소미가 이겼어요!${first?' 트로피를 받았어요':''}`:'똑같은 점수! 둘 다 일등이에요'):(gap>-6?`딱 ${-gap}점 차이!`:'아쉬워요!')+' 노란 칸을 보고 고쳐 봐요'}</h2><div>${win?`<button class="hot" data-b="next">${ic('mission')}다음 배틀</button>`:`<button class="hot" data-b="fix">${ic('closet')}다시 꾸미기</button>`}<button data-b="cam">${ic('cam')}사진</button><button data-b="out">${ic(direct?'home':'closet')}${direct?'놀이터':'옷장'}</button></div>`;e.hidden=false;
    if(win){SND.surprise();cheer();NEWSBOX.confetti()}else chime([659,587,659],.14,.08);e.querySelector('button').focus({preventScroll:true})};
  shotOf=mine;requestAnimationFrame(go)}
let shotOf=null;
const act=e=>{const b=e.target.closest('button');if(!b||b.disabled)return;if(b.dataset.c)return flip(b);const k=b.dataset.b;if(!k)return;if(k!=='walk')SND.tab();
  if(k==='go')start();else if(k==='mk')MAKE.open('battle');else if(k==='walk')stage();else if(k==='tip')say(`${T[5]} 같은 걸 찾아봐요!`);else if(k==='quit'||k==='next')lobby();else if(k==='fix')dressing();else if(k==='cam'){SND.photo();openCard(shotOf,true,'멋진 배틀이었어요!')}else if(k==='out')out()};
B.addEventListener('click',act);bar.addEventListener('click',act);
if(direct){B.hidden=false;B.innerHTML='<p style="font-size:22px">무대를 준비하는 중이에요</p>';/* 저장본으로 열면 그림이 먼저 준비될 수 있음 */if(window.picsReady)lobby();else window.onPics=lobby}
const open=()=>!!BATTLE_OPEN&&Date.now()>=Date.parse(BATTLE_OPEN+'T06:00:00+09:00');
return{open,start:lobby,direct,judge,rival,TH,RV}})();
