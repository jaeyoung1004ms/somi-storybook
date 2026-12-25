// 소미의 시계탑: 바늘을 돌리면 시각에 맞춰 하늘이 바뀜. 놀이 네 가지: 마음껏 돌리기, 바늘 맞추기, 몇 시 몇 분 읽기, 얼마나 지났나
// 시각은 하루를 분으로 센 값 T(0~1439). 긴바늘을 돌리면 짧은바늘이 함께 움직임
const LV=[null,{n:'1단계',t:'몇 시, 몇 시 30분',s:'1학년 때 배운 시계'},{n:'2단계',t:'5분씩 세기',s:'숫자 한 칸은 5분'},{n:'3단계',t:'1분까지 읽기',s:'작은 눈금 한 칸은 1분'},{n:'4단계',t:'몇 분 전',s:'2시 55분은 3시 5분 전'}];
const TAB=[['free','마음껏'],['set','맞추기'],['read','읽기'],['gone','얼마나']];
const DAY=[[0,'쿨쿨, 꿈나라에 있을 시간이에요','sleep'],[390,'해가 떠요. 기지개를 쭉!',''],[450,'냠냠, 아침밥 먹을 시간이에요',''],[510,'학교 가는 길이에요',''],[540,'학교에서 공부해요',''],[730,'기다리던 점심시간이에요',''],[790,'학교에서 공부해요',''],[840,'신나게 놀 시간이에요',''],[960,'간식 먹을까요?',''],[1000,'숙제도 하고 책도 읽어요',''],[1090,'온 가족이 저녁을 먹어요',''],[1150,'가족과 도란도란 이야기해요',''],[1230,'이 닦고 잠옷 입을 시간이에요',''],[1290,'잘 자요, 소미','']];
// 맞추기 문제에 붙는 이야기: [가장 이른 때, 가장 늦은 때, 말]
const DO=[[420,500,'소미가 일어나요'],[450,510,'아침밥을 먹어요'],[500,540,'학교에 가요'],[540,700,'교실에서 공부해요'],[720,780,'점심을 먹어요'],[840,1000,'놀이터에서 놀아요'],[900,1010,'간식을 먹어요'],[1000,1080,'동화책을 읽어요'],[1080,1140,'저녁밥을 먹어요'],[1140,1230,'그림을 그려요'],[1230,1290,'잠자리에 들어요']];
const GONE=['그림을 그렸어요','책을 읽었어요','자전거를 탔어요','블록을 쌓았어요','숙제를 했어요','쿠키를 구웠어요','공원에서 놀았어요'];
const KEY='somi-clock';let S={v:1,lv:1,star:0,nums:1,...get(KEY,{})};if(!LV[S.lv])S.lv=1;const save=()=>put(KEY,S);
const H=['열두','한','두','세','네','다섯','여섯','일곱','여덟','아홉','열','열한'],D=['','일','이','삼','사','오','육','칠','팔','구'];
const h12=t=>Math.floor(t/60)%12||12,part=t=>t<60||t>=1260?'밤':t<360?'새벽':t<720?'오전':t<1080?'오후':'저녁',ampm=t=>t<720?'오전':'오후',cl=t=>`${h12(t)}시${t%60?` ${t%60}분`:''}`,sino=n=>(n>9?(n>19?D[n/10|0]:'')+'십':'')+D[n%10],read=t=>`${H[Math.floor(t/60)%12]} 시${t%60?` ${sino(t%60)} 분`:''}`,mod=(a,n)=>(a%n+n)%n;
let T=(()=>{const d=new Date;return d.getHours()*60+d.getMinutes()})(),tab='free',Q=null,n=0,tries=0,lock=false,clean=true;
const m=new Date().getMonth()+1,sea=m===12||m<3?'winter':m<6?'spring':m<9?'summer':'autumn';$('skyD').style.backgroundImage=`url(../play/img/village_${sea}_d.webp)`;$('skyN').style.backgroundImage=`url(../play/img/village_${sea}_n.webp)`;
// ---- 시계 그림 ----
const pol=(a,r)=>[200+Math.sin(a*Math.PI/180)*r,200-Math.cos(a*Math.PI/180)*r];
function face(){let s='<defs><radialGradient id="fc"><stop offset="0" stop-color="#fffdf6"/><stop offset="1" stop-color="#fff3da"/></radialGradient></defs><circle cx="200" cy="200" r="196" fill="#c99560" stroke="#8f633a" stroke-width="4"/><circle cx="200" cy="200" r="181" fill="#ecc896"/><circle cx="200" cy="200" r="172" fill="url(#fc)" stroke="#b98a55" stroke-width="3"/>';
  for(let i=0;i<60;i++){const[a,b]=pol(i*6,168),[c,d]=pol(i*6,i%5?160:153);s+=`<path d="M${a} ${b}L${c} ${d}" stroke="${i%5?'#b39a80':'#6d4b35'}" stroke-width="${i%5?1.8:4}" stroke-linecap="round"/>`}
  for(let i=1;i<=12;i++){const[x,y]=pol(i*30,130);s+=`<text x="${x}" y="${y}" font-size="33" fill="#5a3f33">${i}</text>`;const[X,Y]=pol(i*30,184);s+=`<text class="mn" x="${X}" y="${Y}" font-size="16" fill="#274d85">${i===12?0:i*5}</text>`}
  s+='<g id="hh"><path d="M200 212 192 200 196 122 200 112 204 122 208 200Z" fill="#d9486e" stroke="#a02c4e" stroke-width="2.500" stroke-linejoin="round"/><path class="hand" d="M200 200V100" stroke="transparent" stroke-width="46"/></g><g id="mh"><path d="M200 222 194 200 197 72 200 58 203 72 206 200Z" fill="#3f6fb3" stroke="#274d85" stroke-width="2.500" stroke-linejoin="round"/><path class="hand" d="M200 190V34" stroke="transparent" stroke-width="46"/></g><circle cx="200" cy="200" r="11" fill="#ffd75e" stroke="#8f633a" stroke-width="3"/>';$('clk').innerHTML=s}
function show(){$('hh').setAttribute('transform',`rotate(${T/2%360} 200 200)`);$('mh').setAttribute('transform',`rotate(${T%60*6} 200 200)`);document.querySelectorAll('.mn').forEach(e=>e.style.display=S.nums?'':'none');
  // 하늘: 6시~7시에 밝아지고 18시~19시에 어두워짐
  const day=Math.max(0,Math.min(1,T<720?(T-345)/75:(1155-T)/75)),g=Math.max(0,1-Math.abs(T-385)/70,1-Math.abs(T-1110)/75);$('skyN').style.opacity=1-day;$('glow').style.opacity=g*.55;
  const sun=T>=360&&T<1140,k=sun?(T-360)/780:mod(T-1140,1440)/660,o=$('orb').style;wide=innerWidth>innerHeight;o.left=(wide?52+42*k:6+88*k)+'%';o.top=(wide?32-20*Math.sin(k*Math.PI):13-3*Math.sin(k*Math.PI))+'%';o.backgroundImage=sun?SUN:`url(${G}v_moon.webp)`;
  $('clk').setAttribute('aria-label',Q&&tab!=='set'?'시계':`시계 ${ampm(T)} ${cl(T)}`);if(tab==='free')freeSay()}
const SUN=`url("data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><g stroke="#ffb84d" stroke-width="7" stroke-linecap="round">'+Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return`<path d="M${50+Math.cos(a)*37} ${50+Math.sin(a)*37}L${50+Math.cos(a)*45} ${50+Math.sin(a)*45}"/>`}).join('')+'</g><circle cx="50" cy="50" r="28" fill="#ffe07a" stroke="#f2a83c" stroke-width="3"/><circle cx="41" cy="47" r="3" fill="#8a5a2a"/><circle cx="59" cy="47" r="3" fill="#8a5a2a"/><path d="M42 57q8 8 16 0" fill="none" stroke="#8a5a2a" stroke-width="3" stroke-linecap="round"/></svg>')}")`;
// ---- 바늘 돌리기 ----
const snap=()=>tab==='free'||tab==='gone'?(S.lv<3?5:1):S.lv===1?30:S.lv===2?5:1;let grab=null,ang=0,raw=0;
const angle=e=>{const r=$('clk').getBoundingClientRect(),s=Math.min(r.width,r.height);return[mod(Math.atan2(e.clientX-r.left-r.width/2,-(e.clientY-r.top-r.height/2))*180/Math.PI,360),Math.hypot(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2)/s*400]};
$('clk').onpointerdown=e=>{if(lock)return;const[a,r]=angle(e);if(r>200)return;const dm=Math.abs(mod(a-T%60*6+180,360)-180),dh=Math.abs(mod(a-T/2+180,360)-180);grab=r<112&&dh<dm?'h':'m';ang=a;raw=T;clean=false;try{$('clk').setPointerCapture(e.pointerId)}catch(x){}e.preventDefault()};
$('clk').onpointermove=e=>{if(!grab)return;const[a]=angle(e);let d=mod(a-ang+180,360)-180;ang=a;raw=mod(raw+(grab==='m'?d/6:d*2),1440);const s=snap(),t=mod(Math.round(raw/s)*s,1440);if(t!==T){if(Math.floor(t/s)!==Math.floor(T/s))note(1200,0,.03,.03,'square');T=t;show()}};
$('clk').onpointerup=$('clk').onpointercancel=()=>{if(grab&&tab==='free'&&T%60===0)SND.bong(1);grab=null};
const turn=v=>{if(lock)return;const s=snap();clean=false;T=mod(Math.round(T/s)*s+v,1440);SND.tap();show()};
// ---- 놀이 ----
const ask=t=>$('ask').innerHTML=t,tip=t=>$('tip').innerHTML=t||'';
function chrome(){$('purse').innerHTML=ic('st')+`별 ${S.star}개`;$('lvb').textContent=LV[S.lv].n;$('nums').textContent=S.nums?'분 숫자 끄기':'분 숫자 켜기';$('tabs').innerHTML=TAB.map(([k,t])=>`<button data-t="${k}" aria-pressed="${k===tab}">${t}</button>`).join('');$('stars').innerHTML=tab==='free'?'':Array.from({length:5},(_,i)=>`<span style="opacity:${i<n?1:.2}">${ic('st').replace('class="mi"','class="mi" style="--z:32px"')}</span>`).join('')}
const turnRow=()=>{const s=snap();return`<button class="b" data-v="${-s}">◀ ${s}분</button><button class="b" data-v="${s}">${s}분 ▶</button>`};
function freeSay(){const d=[...DAY].reverse().find(x=>T>=x[0]);ask(`<div><b>${part(T)} ${cl(T)}</b><small>${read(T)}</small><small style="color:var(--ink);margin-top:5px">${d[1]}</small></div>`)}
function start(){lock=false;tries=0;clean=true;tip('');$('opts').innerHTML='';Q=null;chrome();if(tab==='free'){$('act').innerHTML=turnRow()+'<button class="b hot" data-a="now">지금 시각</button>';show();return}
  ({set:askSet,read:askRead,gone:askGone})[tab]()}
const rnd=(a,b,s)=>Math.ceil(a/s)*s+R(Math.floor(b/s)-Math.ceil(a/s)+1)*s;
function minute(){return S.lv===1?pick([0,30]):S.lv===2?5*(1+R(11)):S.lv===3?pick([1,2,3,4,6,7,8,9])+10*R(6):pick([50,55,45,55,50])}
function askSet(){let t,d;do{d=pick(DO);t=S.lv===1?rnd(d[0],d[1],30):Math.floor(rnd(d[0],d[1],60)/60)*60+minute()}while(t<d[0]||t>d[1]||Q&&Q.t===t);Q={t};
  T=mod(Math.floor(t/60)*60+pick([-120,-60,120])+(S.lv===1?0:R(12)*5),1440);if(T%720===t%720)T=mod(T+60,1440);const w=S.lv===4?`${h12(t+60)}시 ${60-t%60}분 전`:cl(t);Q.w=w;
  ask(`<div><small>${d[2]}</small>${ampm(t)} <b>${w}</b><small>바늘을 돌려서 맞춰 주세요</small></div>`);$('act').innerHTML=turnRow()+'<button class="b hot" data-a="ok">다 맞췄어요</button>';show()}
function checkSet(){if(T%720===Q.t%720){win(`딩동댕! <b>${cl(Q.t)}</b><small>${read(Q.t)}</small>${S.lv===4?`<small>${Q.w}과 같은 시각이에요</small>`:''}`);return}tries++;SND.hm();$('clk').classList.remove('no');$('clk').getBoundingClientRect();$('clk').classList.add('no');const mi=Q.t%60,same=T%60===mi;
  if(tries===1)tip(same?'긴바늘은 맞았어요! 짧은바늘을 다시 볼까요?':S.lv===4?`${h12(Q.t+60)}시가 되려면 ${60-mi}분이 더 있어야 해요`:'파란 긴바늘이 분, 빨간 짧은바늘이 시예요');
  else tip(same?`긴바늘을 한 바퀴 돌리면 한 시간이 바뀌어요. 짧은바늘이 ${h12(Q.t)}${mi?`${josaNum(h12(Q.t))} ${h12(Q.t+60)} 사이에`:'에'} 오게 해요`:mi%5?`긴바늘을 숫자 ${mi/5|0||12}에서 작은 눈금 ${mi%5}칸 더 가게 해요`:`긴바늘이 숫자 ${mi/5||12}에 오게 해요`)}
function choices(ok,wrong,f){const o=[ok];for(const w of wrong)if(o.length<4&&!o.some(x=>f(x)===f(w)))o.push(w);Q.f=f;Q.ok=ok;Q.o=shuffle(o);$('opts').innerHTML=Q.o.map((x,i)=>`<button data-o="${i}">${f(x)}</button>`).join('')}
function askRead(){let t;do t=60*(1+R(12))+minute();while(Q&&Q.t===t);t=mod(t+(R(2)?360:0),1440);Q={t};T=t;lock=true;const mi=t%60,sw=mod(Math.round(mi/5)||12,12)*60+(h12(t)%12)*5;
  const f=S.lv===4?x=>`${h12(x+60)}시 ${60-x%60}분 전`:cl;ask(`<div>${S.lv===4?'몇 시 <b>몇 분 전</b>일까요?':'<b>몇 시 몇 분</b>일까요?'}</div>`);
  // 헷갈리기 쉬운 것: 한 시간 뒤, 두 바늘을 바꿔 읽기, 분을 다르게 읽기
  const alt=S.lv===1?[mi?t-30:t+30,t+60,t-60,t+90]:S.lv===4?[t+60,t-60,Math.floor(t/60)*60+(mi===50?55:50),t+120]:[t+60,sw%60?sw:t-60,Math.floor(t/60)*60+mod(mi+(S.lv===3?1:5),60),t-60,t+120];
  choices(t,alt.map(x=>mod(x,1440)).filter(x=>S.lv!==4||x%60),f);$('act').innerHTML='';show()}
function askGone(){const s=S.lv===1?30:S.lv===2?5:S.lv===3?5:10,long=S.lv>=3;let a=rnd(540,1080,S.lv===1?30:10),g=S.lv===1?pick([30,60,90,120]):S.lv===2?5*(2+R(10)):S.lv===3?5*(5+R(16)):10*(6+R(10));Q={t:a+g,a,g};T=a;
  const f=x=>x<60?`${x}분`:`${x/60|0}시간${x%60?` ${x%60}분`:''}`;ask(`<div><small>${ampm(a)===ampm(a+g)?ampm(a)+'에 있었던 일이에요':'오전에 시작해서 오후에 끝났어요'}</small><b>${cl(a)}</b>부터 <b>${cl(a+g)}</b>까지 ${pick(GONE)}</div>`);
  choices(g,shuffle([g+s,g>s?g-s:g+3*s,g+2*s,g+60]),f);$('act').innerHTML=turnRow()+'<button class="b" data-a="back">처음으로</button>';tip('시계를 돌려서 세어 봐도 돼요. 지금은 시작한 시각이에요.');show()}
function choose(b){const x=Q.o[+b.dataset.o];if(x===Q.ok){b.classList.add('yes');if(tab==='gone'){T=Q.t;show();win(`딩동댕! <b>${Q.f(x)}</b> 동안이에요`)}else win(`딩동댕! <b>${Q.f(x)}</b><small>${read(Q.t)}</small>`);return}
  tries++;b.disabled=true;b.classList.add('bad');SND.hm();if(tab==='gone'){const e=Math.ceil(Q.a/60)*60;tip(e>Q.a&&e<Q.t?`${cl(Q.a)}부터 ${cl(e)}까지 ${Q.f(e-Q.a)}, ${cl(e)}부터 ${cl(Q.t)}까지 ${Q.f(Q.t-e)}`:Q.g>=60?`${cl(Q.a)}에서 한 시간이 지나면 ${cl(Q.a+60)}예요`:'긴바늘이 지나간 칸을 5분씩 세어 봐요');return}
  const mi=Q.t%60;tip(tries===1?(mi?`빨간 짧은바늘이 ${h12(Q.t)}${josaNum(h12(Q.t))} ${h12(Q.t+60)} 사이에 있어요. 아직 ${h12(Q.t+60)}시가 안 됐어요`:'긴바늘이 12에 있으면 몇 시예요'):S.lv===4?`긴바늘이 12까지 ${60-mi}분 남았어요`:`파란 긴바늘은 ${mi}분을 가리켜요`)}
const josaNum=h=>[2,4,5,9,12].includes(h)?'와':'과'; // 이 사 오 구 십이
function win(t){lock=true;SND.good();confetti(18);n++;S.star++;save();chrome();ask(`<div>${t}</div>`);tip('');document.querySelectorAll('#opts button').forEach(b=>b.disabled=true);$('act').innerHTML=`<button class="b big hot" data-a="next">${n<5?'다음 문제':'다 했어요!'}</button>`}
function next(){if(n<5){start();return}n=0;SND.win();confetti(60);card(`<h2>별 다섯 개를 모았어요!</h2><p>시계탑에 모은 별이 모두 ${S.star}개예요</p><div class="row">${S.lv<4?'<button class="b" data-k="up">다음 단계 해 보기</button>':''}<button class="b hot" data-k="ok">또 할래요</button></div>`,k=>{if(k==='up'){S.lv++;if(S.lv>2)S.nums=0;save()}start()},1).dataset.lock=1}
$('tabs').onclick=e=>{const b=e.target.closest('button');if(!b)return;SND.tap();tab=b.dataset.t;n=0;start()};$('opts').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)choose(b)};
$('act').onclick=e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.a;if(b.dataset.v)turn(+b.dataset.v);else if(a==='ok')checkSet();else if(a==='next'){SND.tap();next()}else if(a==='back'){SND.tap();T=Q.a;show()}else if(a==='now'){SND.tap();const d=new Date;T=d.getHours()*60+d.getMinutes();show()}};
$('nums').onclick=()=>{SND.tap();S.nums=S.nums?0:1;save();chrome();show()};
$('lvb').onclick=()=>{SND.tap();card(`<h2>어떤 시계로 놀까요?</h2><div class="lv">${LV.slice(1).map((l,i)=>`<button data-k="${i+1}" aria-pressed="${S.lv===i+1}">${l.n} ${l.t}<small>${l.s}</small></button>`).join('')}</div>`,k=>{S.lv=+k;save();n=0;start()})};
face();homeBtn();start();
