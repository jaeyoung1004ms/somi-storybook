// 미션 도장판. 미션마다 할 일 두 가지를 옷 이름으로 확인하고, 다 하면 별 도장. 세 개마다 특별한 옷이 열림(GIFT, index.html).
const MISSION=(()=>{
const has=(o,g,re)=>[...g].some(k=>o[k]&&re.test(N[o[k]])),one=(o,g,L)=>[...g].some(k=>L.split(' ').includes(o[k]));
const warm=o=>o.o&&SEASON.winter.includes(o.o),cool=o=>[...'dts'].some(k=>o[k]&&SEASON.summer.includes(o[k])),yellow=o=>[...'dtsofapmbgelnj'].filter(k=>o[k]&&((o.k||{})[k]?o.k[k]==='yellow':/노란|병아리|레몬|금색|금빛|꿀벌/.test(N[o[k]]))).length;
// [이름표, 아이콘, 짧은 제목, 이야기, [할 일, 확인, 열어 줄 칸]...]
const L=[
['snow','winter','눈 오는 날','눈 오는 날 놀러 가요!',['따뜻한 겉옷',warm,'o'],['목도리나 털모자',o=>o.m&&o.m!=='m_heart'||one(o,'a','a_pompom a_muffs a_santa a_bear a_bunnycap a_berryhat'),'m']],
['picnic','mflower','봄 소풍','봄 정원으로 소풍 가요!',['꽃이 있는 옷',o=>has(o,'dtso',/꽃|데이지|튤립|장미|수국/),'d'],['모자나 꽃 장식',o=>o.a||has(o,'p',/꽃|화관/),'a']],
['party','mcake','생일 파티','친구 생일 파티에 가요!',['예쁜 원피스나 치마',o=>o.d||has(o,'s',/치마/),'d'],['고깔모자나 왕관',o=>o.a==='a_party'||has(o,'p',/왕관/),'a']],
['sea','msea','바닷가','시원한 바닷가에 가요!',['여름옷',cool,'d'],['샌들',o=>has(o,'f',/샌들/),'f']],
['book','mbook','도서관','도서관에 책 읽으러 가요!',['안경',o=>o.g&&!/선글라스|물안경/.test(N[o.g]),'g'],['가방',o=>o.b,'b']],
['yellow','myellow','노란색 찾기','노란색을 좋아하는 날이에요!',['노란 것 한 가지',o=>yellow(o)>0,'t'],['노란 것 두 가지',o=>yellow(o)>1,'f']],
['star','night','별 보는 밤','별을 보러 가요!',['밤에 입을 겉옷',o=>o.o,'o'],['별이 있는 것',o=>has(o,'dtsofapemnbgjl',/별|은하수/),'e']],
['rain','mrain','비 오는 날','비가 주룩주룩 와요!',['비옷',o=>/비옷/.test(N[o.o]||''),'o'],['장화',o=>has(o,'f',/장화/),'f']],
['hanbok','mhan','한복 입는 날','할머니 댁에 세배하러 가요!',['한복',o=>has(o,'d',/한복/)||o.t==='t_jeogori'&&o.s==='s_chima','d'],['꽃신이나 댕기, 노리개',o=>one(o,'fpn','f_kkotsin p_baetssi n_norigae'),'f']],
['ballet','mballet','발레 공연','오늘은 발레 공연을 해요!',['발레복',o=>has(o,'d',/발레/)||o.s==='s_tutu','d'],['발레 슈즈',o=>o.f==='f_ballet','f']],
['ball','ac','무도회','성에서 무도회가 열려요!',['드레스',o=>has(o,'d',/드레스/),'d'],['유리 구두나 왕관',o=>has(o,'f',/유리/)||has(o,'p',/왕관/),'f']],
['sleep','msleep','잠잘 시간','이제 코 잘 시간이에요!',['잠옷',o=>o.d&&/잠옷/.test(N[o.d])||!o.d&&!o.t&&!o.s&&!o.o,'d'],['슬리퍼나 졸린 얼굴',o=>has(o,'f',/슬리퍼/)||o.x==='x_sleepy','f']]];
const cur=()=>L.find(m=>m[0]===more.now),ok=(m,i)=>!!m[4+i][1](st);
let was=[],busy=false;
const bar=$('mbar'),box=$('mcard');
function ui(){const m=cur();bar.hidden=!m;if(m)bar.innerHTML=`<button data-m="card">${ic(m[1])}<b>${m[2]}</b></button>`+[0,1].map(i=>`<button data-m="${i}" class="${ok(m,i)?'ok':''}" aria-label="${m[4+i][0]}, ${ok(m,i)?'했어요':'아직이에요'}">${ic(ok(m,i)?'done':'todo')}${m[4+i][0]}</button>`).join('')}
function card(gift){const n=more.done.length,g=gift&&GIFT.find(x=>x[0]===gift);
  box.firstElementChild.innerHTML=g?`<h2>특별한 옷이 열렸어요!</h2><img src="${url(full(gift))}" alt="${N[gift]}"><p>${N[gift]}</p><div class="row"><button data-wear="${gift}" class="hot">${ic('closet')}입어 보기</button><button data-close="1">${ic('shut')}닫기</button></div>`
  :`<h2>별 도장 ${n}개</h2><div class="stamps">${L.map(m=>`<button data-go="${m[0]}" class="${more.done.includes(m[0])?'got':''}" aria-pressed="${m[0]===more.now}" aria-label="${m[2]}${more.done.includes(m[0])?', 도장 받음':''}">${ic(m[1])}<span>${m[2]}</span>${more.done.includes(m[0])?'<i>'+ic('st')+'</i>':''}</button>`).join('')}</div><div class="gifts">${GIFT.map(([k,z])=>`<button ${n>=z?`data-wear="${k}"`:'disabled'} aria-label="${n>=z?N[k]:`도장 ${z}개 모으면 열려요`}">${n>=z?`<img src="${url(full(k))}" alt="">`:ic('gift')}<span>${ic('st')}${z}</span></button>`).join('')}</div><div class="row">${BATTLE.open()?`<button data-battle="1" class="hot">${ic('walk')}패션 배틀</button>`:''}<button data-close="1">${ic('shut')}닫기</button>${cur()?`<button data-stop="1">${ic('del')}미션 그만하기</button>`:''}</div>`;
  box.hidden=false;box.querySelector('.hot,[data-go],[data-close]').focus({preventScroll:true})}
const close=()=>{box.hidden=true};
// 옷을 바꿀 때마다 확인
function check(){const m=cur();if(!m||busy)return ui();const now=[ok(m,0),ok(m,1)];ui();if(now[0]&&now[1]){busy=true;const first=!more.done.includes(m[0]);if(first)more.done.push(m[0]);more.now='';keepMore();const g=first&&GIFT.find(x=>x[1]===more.done.length);
    setTimeout(()=>{busy=false;SND.surprise();say(first?'성공! 별 도장 받았어요':'또 성공! 정말 잘해요');twinkle(['body'],40);ui();setTimeout(()=>{if($('card').hidden&&!root0()){items();card(g&&g[0])}},g?900:1500)},450)}
  else if(now.some((v,i)=>v&&!was[i]))setTimeout(()=>SND.color(),350);was=now}
const root0=()=>!$('room').hidden;
function show(k){sel=-1;far=false;if('gapenmbjw'.includes(k)){tab='ac';ac=k}else if(k==='l'||k==='f'){tab='f';fk=k}else tab=k;season='all';sub=[];tabsUI();draw(false);items();$('items').scrollTop=0;$('tabs').querySelector('[aria-selected=true]').scrollIntoView({inline:'center',block:'nearest'})}
bar.onclick=e=>{const b=e.target.closest('button');if(!b)return;SND.tab();if(b.dataset.m==='card')card();else{const m=cur();if(m)show(m[4+ +b.dataset.m][2])}};
box.onclick=e=>{if(e.target===box)return close();const b=e.target.closest('button');if(!b)return;const d=b.dataset;
  if(d.go){more.now=d.go;keepMore();close();const m=cur();was=[ok(m,0),ok(m,1)];SND.color();say(m[3]);if(was[0]&&was[1])check();else{ui();show(m[4+(was[0]?1:0)][2])}}
  else if(d.battle){close();BATTLE.start()}
  else if(d.wear){close();show(d.wear[0]);if(st[d.wear[0]]!==d.wear)wear(d.wear)}
  else if(d.stop){more.now='';keepMore();close();ui();SND.off()}else close()};
addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden)close()});
$('mission').onclick=()=>{SND.tab();card()};
ui();return{check,L,show}})();
window.missionCheck=MISSION.check;
