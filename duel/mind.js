// 머리싸움 종목(기억력·논리력). duel.js보다 먼저 불러와 GAMES 앞에 붙음. 가운데 판(#tbl)을 함께 쓰는 종목은 table()로 시작
// 판 위의 단추는 data-t, 누르면 tap(번호, 단추)이 불림. 차례는 turn(누구)
let tap=null,who=0,refit=null;
const tb=()=>$('tbl');
function table(html,side){document.body.classList.add('shared');frame(side);tb().innerHTML=html}
function turn(p,t){who=p;both(q=>{el(q).classList.toggle('now',q===p);say(q,q===p?(t||'내 차례예요!'):'기다려요')})}
// 판에 가장 크게 들어가는 칸 크기. r은 칸의 세로/가로
function fit(n,r=1,gap=8){const w=tb().clientWidth-16,h=tb().clientHeight-(document.body.classList.contains('sbs')?74:14);let b=[0,1];for(let c=1;c<=n;c++){const k=Math.ceil(n/c),s=Math.min((w-(c-1)*gap)/c,(h-(k-1)*gap)/k/r);if(s>b[0]+.5&&(n%c===0||n%c>c/2))b=[s,c]}return[Math.floor(Math.min(b[0],170)),b[1]]}
addEventListener('resize',()=>setTimeout(()=>refit?.(),60));
// 과일 카드 그림(직접 그린 것)
const FRUIT=[['사과','<path d="M20 11c-9-6-17 1-16 11 1 9 7 15 12 14 2-1 5-1 7 0 5 1 12-5 13-14 1-10-7-17-16-11Z" fill="#f0484a"/><path d="M20 11c0-4 1-6 3-8" stroke="#7a4a2c" stroke-width="2.500" fill="none"/><path d="M22 8c3-5 8-5 10-4-1 4-6 6-10 4Z" fill="#5cb85a"/><path d="M9 18c1-3 3-4 5-4" stroke="#fff" stroke-width="2.500" fill="none"/>'],
['귤','<circle cx="20" cy="22" r="15.500" fill="#ff9a2e"/><path d="M20 9c-4 0-7-2-8-4 4-2 8 0 8 4Zm0 0c4 0 7-2 8-4-4-2-8 0-8 4Z" fill="#4da552"/><path d="M10 19c1-3 3-5 6-6" stroke="#fff" stroke-width="2.500" fill="none"/><g fill="#e07b12"><circle cx="24" cy="26" r="1"/><circle cx="17" cy="29" r="1"/><circle cx="28" cy="21" r="1"/></g>'],
['포도','<path d="M20 9V3" stroke="#7a4a2c" stroke-width="2.500"/><path d="M20 7c4-5 9-4 11-2-2 4-7 5-11 2Z" fill="#5cb85a"/><g fill="#8a5fd0" stroke="#6d45b3" stroke-width="1"><circle cx="11" cy="15" r="6"/><circle cx="20" cy="14" r="6"/><circle cx="29" cy="15" r="6"/><circle cx="15.500" cy="23" r="6"/><circle cx="24.500" cy="23" r="6"/><circle cx="20" cy="31" r="6"/></g>'],
['수박','<path d="M3 12h34c0 12-8 21-17 21S3 24 3 12Z" fill="#3f9d4f"/><path d="M6 12h28c0 10-7 17.500-14 17.500S6 22 6 12Z" fill="#eaf7d8"/><path d="M8 12h24c0 8.500-6 15-12 15S8 20.500 8 12Z" fill="#ff5f6d"/><g fill="#4a2a2a"><ellipse cx="14" cy="16" rx="1.200" ry="2"/><ellipse cx="20" cy="21" rx="1.200" ry="2"/><ellipse cx="26" cy="16" rx="1.200" ry="2"/></g>']];
const PIP=[[],[[50,50]],[[28,28],[72,72]],[[25,24],[50,50],[75,76]],[[27,27],[73,27],[27,73],[73,73]],[[24,24],[76,24],[50,50],[24,76],[76,76]]];
const fcard=([f,n])=>`<svg class="fc" viewBox="0 0 120 120" role="img" aria-label="${FRUIT[f][0]} ${n}개"><rect x="2" y="2" width="116" height="116" rx="16" fill="#fffdf7" stroke="#e8d3a6" stroke-width="3"/>${PIP[n].map(([x,y])=>`<svg x="${x*1.2-18}" y="${y*1.2-18}" width="36" height="36" viewBox="0 0 40 40">${FRUIT[f][1]}</svg>`).join('')}</svg>`;
const CANDY=['#ff7f9f','#ffb52e','#6cc46f','#66aef0','#a987e8'];
const candy=i=>`<svg viewBox="0 0 60 40"><path d="M16 20 3 9v22ZM44 20 57 9v22Z" fill="${CANDY[i%5]}" stroke="#0002"/><circle cx="30" cy="20" r="15" fill="${CANDY[i%5]}"/><path d="M22 10c4 6 4 14 0 20M32 6c4 8 4 20 0 28" stroke="#fff" stroke-width="3.500" fill="none" opacity=".75"/></svg>`;
// ---- 규칙 문제 [늘어놓기, 정답, 보기, 까닭] ----
const seq=(f,n)=>Array.from({length:n},(_,i)=>f(i));
function near(a){const s=new Set([a]);for(let g=0;s.size<4&&g<99;g++){const v=a+pick([-10,-5,-3,-2,-1,1,2,3,5,10]);if(v>0)s.add(v)}return shuffle([...s])}
const numQ=(L,why)=>{const a=L.pop();return[L.map(x=>`<b>${x}</b>`),String(a),near(a).map(x=>[String(x),x]),why]};
function picQ(hard){const P=shuffle(['v_star','v_heart','v_moon','v_dog','v_cat','v_rabbit','v_cake','v_donut','v_balloon','v_chick']),T=pick(hard?['ABAC','ABBA','AABC','ABCB','AABBC']:['AB','AAB','ABB','ABC','AABB']),n=T.length,len=Math.max(6,Math.min(9,n*2))+R(2),at=i=>P[T.charCodeAt(i%n)-65],a=at(len);return[seq(i=>im(at(i)),len),a,shuffle(P.slice(0,4)).map(x=>[x,im(x)]),`${n}개씩 되풀이돼요`]}
function somiQ(){const v=S.lv,k=R(v?8:5);if(k<3)return picQ(v>0&&R(2));
  if(k===3||k===5){const d=pick(v?[2,3,4,5,6,10]:[1,2,5,10]),s=1+R(v?12:6);return numQ(seq(i=>s+i*d,6),`${d}씩 커져요`)}
  if(k===4){const d=pick(v?[2,3,5]:[1,2]),s=d*6+R(8)+1;return numQ(seq(i=>s-i*d,6),`${d}씩 작아져요`)}
  if(k===6){const s=1+R(4);return numQ(seq(i=>s+i*(i+1)/2,6),'1, 2, 3… 점점 더 크게 커져요')}
  if(v===2){const s=1+R(3);return numQ(seq(i=>s*2**i,6),'두 배씩 커져요')}
  const a=1+R(5),b=pick([2,3]);return numQ(seq(i=>a+Math.floor(i/2)*(b+1)+(i%2?1:0),7),`1, ${b}, 1, ${b}만큼 번갈아 커져요`)}
function dadQ(){const k=R(8),s=2+R(5);return numQ(...[
  ()=>[seq(i=>s*2**i+3,6),'커지는 수가 두 배씩 늘어요'],()=>[seq(i=>(i+s)**2,6),'같은 수를 두 번 곱한 수예요'],
  ()=>{const L=[s,s+1+R(4)];while(L.length<7)L.push(L.at(-1)+L.at(-2));return[L,'앞의 두 수를 더해요']},
  ()=>[seq(i=>s+i*(i+1),7),'2, 4, 6… 점점 더 크게 커져요'],()=>{const L=[s+4];while(L.length<7)L.push(L.length%2?L.at(-1)*2:L.at(-1)-3);return[L,'두 배 하고, 3을 빼요']},
  ()=>{const a=3+R(5),b=40+R(9);return[seq(i=>i%2?b-(i-1)/2*4:a+i/2*7,8),'한 칸씩 건너뛰어 보면 7씩 커지고 4씩 작아져요']},
  ()=>[seq(i=>[2,3,5,7,11,13,17,19,23,29,31][i+s-2],6),'1과 자기로만 나누어지는 수예요'],()=>[seq(i=>(i+1)*(i+s),6),'커지는 수가 2씩 늘어요']][k]())}
// ---- 종목 ----
const BELL='<svg viewBox="0 0 120 90"><ellipse cx="60" cy="80" rx="54" ry="9" fill="#a8703a"/><path d="M12 74c0-32 20-50 48-50s48 18 48 50Z" fill="#ffc93c"/><path d="M24 66c2-20 12-30 26-33" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".8"/><circle cx="60" cy="17" r="10" fill="#e39b1d"/></svg>';
const MIND=[
{k:'pair',n:'같은 그림 찾기',i:'v_cat',s:'카드를 뒤집어 짝을 찾아요',how:'차례대로 카드를 두 장씩 뒤집어요. 짝을 찾으면 한 번 더! 많이 모으면 이겨요.',run(){goal=99;unit='쌍';const N=[10,12,15][S.lv],W=shuffle(WORDS.filter(w=>w[2][0]==='v'||w[2][0]==='y')).slice(0,N),D=shuffle([...W,...W]);let open=[],left=N;
  table(`<div class="cards">${D.map((w,i)=>`<button class="mc" data-t="${i}" aria-label="카드 ${i+1}"><span><i></i><u>${im(w[2])}</u></span></button>`).join('')}</div>`);refit=()=>{const g=tb().querySelector('.cards');if(!g)return;const[s,c]=fit(N*2);g.style.cssText=`--s:${s}px;grid-template-columns:repeat(${c},${s}px)`};refit();turn(0,'소미부터! 두 장을 뒤집어요');
  tap=(i,b)=>{if(open.length===2||b.classList.contains('up'))return;SND.tap();b.classList.add('up');open.push([i,b]);if(open.length<2)return;const[a,c]=open,p=who;
    if(D[a[0]]===D[c[0]])later(()=>{[a,c].forEach(x=>x[1].classList.add('got','g'+p));pts[p]++;redots();SND.coin();open=[];if(!--left){tap=null;return later(()=>done(pts[0]===pts[1]?-1:pts[0]>pts[1]?0:1),1300)}turn(p,`${D[a[0]][1]}! 한 번 더!`)},480);
    else later(()=>{SND.hm();[a,c].forEach(x=>x[1].classList.remove('up'));open=[];turn(1-p)},1350)}}},
{k:'bell',n:'과일 종 치기',i:BELL,s:'같은 과일이 다섯 개면 땡!',how:'펼쳐진 카드에서 같은 과일이 딱 다섯 개가 되면 종을 쳐요! 쌓인 카드를 모두 가져가요. 잘못 치면 상대에게 두 장을 줘요.',run(){goal=99;unit='장';const K=S.lv?3:2,bell='<button class="bell" data-a="1" aria-label="종">'+BELL+'</button>';
  let cards=Array(K).fill(null),pile=0,deck=S.lv?54:44,slot=0,dry=0,lock=false,wait=0;const five=()=>FRUIT.findIndex((_,f)=>cards.reduce((a,c)=>a+(c&&c[0]===f?c[1]:0),0)===5);
  table(`<div class="bt"><div class="fs">${cards.map(()=>'<span></span>').join('')}</div><p></p></div>`,()=>bell);
  const info=()=>{tb().querySelector('p').textContent=`쌓인 카드 ${pile}장 · 남은 카드 ${deck}장`},mk=()=>{const rnd=()=>[R(4),pick([1,1,1,2,2,2,3,3,4,5])];let c=rnd();const old=cards[slot];if(dry>=4){for(let g=0;g<60;g++){cards[slot]=c;if(five()>=0)break;c=rnd()}cards[slot]=old}return c};
  refit=()=>{const w=tb().clientWidth-24,h=tb().clientHeight-(document.body.classList.contains('sbs')?110:44);tb().style.setProperty('--s',Math.floor(Math.min((w-(K-1)*12)/K,h,250))+'px')};refit();info();both(p=>say(p,'같은 과일 다섯 개!'));
  const end=()=>{on=null;done(pts[0]===pts[1]?-1:pts[0]>pts[1]?0:1)};
  const flip=()=>{if(!deck)return end();const c=mk();cards[slot]=c;const b=tb().querySelectorAll('.fs span')[slot];b.innerHTML=fcard(c);slot=(slot+1)%K;deck--;pile++;info();SND.tap();const y=five()>=0;dry=y?0:dry+1;clearTimeout(wait);if(y)ice(1,250+S.h*330);wait=later(flip,y?5200:S.lv===2?1500:1900)};
  on=(p,v,b)=>{if(lock)return;const f=five(),ok=f>=0;lock=true;clearTimeout(wait);b.classList.add('ding');later(()=>b.classList.remove('ding'),420);[1320,1760,2640].forEach((x,i)=>note(x,i*.03,.9,.07));
    if(ok){pts[p]+=pile;say(p,`${FRUIT[f][0]} 다섯 개! ${pile}장`);say(1-p,'아깝다!');tb().querySelectorAll('.fs span').forEach((x,i)=>x.classList.toggle('hit',cards[i]?.[0]===f));later(SND.good,250)}else{const n=Math.min(2,pts[p]);pts[p]-=n;pts[1-p]+=n;say(p,'앗, 다섯 개가 아니에요!');say(1-p,n?`${n}장 받았어요!`:'잘 참았어요!');SND.hm()}redots();
    later(()=>{lock=false;if(ok){cards=Array(K).fill(null);pile=0;slot=0;tb().querySelectorAll('.fs span').forEach(x=>{x.innerHTML='';x.className=''});info()}both(q=>say(q,'같은 과일 다섯 개!'));wait=later(flip,ok?700:900)},ok?2000:1700)};later(flip,900)}},
{k:'four',n:'네 개 잇기',i:'<svg viewBox="0 0 100 80"><rect width="100" height="80" rx="12" fill="#5b8fd8"/><g fill="#e7f0fc"><circle cx="20" cy="22" r="11"/><circle cx="50" cy="22" r="11"/></g><g fill="#ff6f91"><circle cx="80" cy="22" r="11"/><circle cx="50" cy="57" r="11"/></g><circle cx="20" cy="57" r="11" fill="#ffc93c"/><circle cx="80" cy="57" r="11" fill="#ffc93c"/></svg>',s:'구슬 네 개를 한 줄로',how:'차례대로 구슬을 떨어뜨려요. 가로, 세로, 비스듬히 네 개를 먼저 이으면 이겨요! 두 판을 먼저 이겨야 해요.',run(){goal=2;let first=0,rd=0;const start=()=>{rd++;const B=Array.from({length:7},()=>[]);table(`<div class="c4">${B.map((_,c)=>`<button data-t="${c}" aria-label="${c+1}번째 줄">${'<i></i>'.repeat(6)}</button>`).join('')}</div>`);refit=()=>{const w=tb().clientWidth-30,h=tb().clientHeight-(document.body.classList.contains('sbs')?90:26);tb().style.setProperty('--s',Math.floor(Math.min(w/7,h/6,110))+'px')};refit();
   const cell=(c,r)=>tb().querySelectorAll('.c4 button')[c].children[5-r],go=p=>{turn(p);clearInterval(tick);$('tm').firstElementChild.style.width='0';if(p)clock(24-S.h*4,()=>{const L=B.map((x,i)=>i).filter(i=>B[i].length<6);say(1,'시간이 다 됐어요!');drop(pick(L))})};
   const drop=c=>{if(B[c].length>=6)return;const p=who,r=B[c].push(p)-1,x=cell(c,r);x.className='p'+p;x.style.setProperty('--f',-(6-r)*105+'%');SND.tap();clearInterval(tick);
     for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const L=[[c,r]];for(const s of[1,-1])for(let i=1;i<7;i++){const a=c+dx*i*s,b=r+dy*i*s;if(B[a]?.[b]!==p)break;L.push([a,b])}if(L.length>=4){tap=null;first=1-p;later(()=>{L.forEach(q=>cell(...q).classList.add('win'));say(p,'네 개를 이었어요!');say(1-p,'다음 판은 내가 먼저!');win1(p,()=>later(start,2600))},420);return}}
     if(B.every(x=>x.length===6)){tap=null;both(q=>say(q,'판이 꽉 찼어요. 비겼어요!'));return later(()=>rd>=5?done(pts[0]===pts[1]?-1:pts[0]>pts[1]?0:1):start(),2000)}go(1-p)};
   tap=c=>drop(+c);go(first)};start()}},
{k:'nim',n:'마지막 사탕',i:'v_lollipop',s:'한 개부터 세 개까지 골라 가져가요',how:'차례대로 사탕을 한 개, 두 개, 세 개 가운데 골라 가져가요. 마지막 사탕을 가져가면 이겨요! 세 판을 먼저 이겨야 해요.',run(){goal=3;let rd=0;const start=()=>{let n;do n=10+R(4)+Math.min(rd,3)*2;while(n%4===0);rd++;table(`<div class="cd">${seq(i=>`<span>${candy(i)}</span>`,n).join('')}</div>`,()=>btns([1,2,3].map(x=>[x,x+'개']),'n3'));refit=()=>{const g=tb().querySelector('.cd');if(!g)return;const[s,c]=fit(n,.7);g.style.cssText=`--s:${Math.min(s,120)}px;grid-template-columns:repeat(${c},${Math.min(s,120)}px)`};refit();
   const go=p=>{turn(p,`${n}개 남았어요`);both(q=>bd(q).querySelectorAll('button').forEach(b=>b.classList.toggle('wait',q!==p||+b.dataset.a>n)))};
   on=(p,v,b)=>{if(p!==who)return;const k=+v;if(k>n)return;SND.tap();const L=[...tb().querySelectorAll('.cd span:not(.out)')].slice(-k);L.forEach((x,i)=>later(()=>{x.classList.add('out',p?'u':'d');SND.coin()},i*160));n-=k;const keep=on;on=null;bd(p).querySelectorAll('button').forEach(x=>x.classList.add('wait'));
     later(()=>{if(n){on=keep;return go(1-p)}say(p,'마지막 사탕은 내 거!');say(1-p,'비밀: 상대 차례에 4개가 남게 해 봐요');win1(p,()=>later(start,3400))},k*160+350)};go(0)};start()}},
{k:'gone',n:'사라진 물건',i:'y_camera',s:'잘 봐 두었다가 없어진 것 찾기',how:'물건을 잘 봐 두세요! 가렸다가 다시 보여 주면 하나가 사라져요. 없어진 것을 먼저 찾으면 이겨요.',run(){goal=5;let rd=0;const next=()=>{const n=[Math.min(8,4+S.lv+Math.floor(rd/2)),Math.min(12,7+S.h+Math.floor(rd/2))],Q=[0,1].map(p=>{const L=shuffle(WORDS.filter(w=>w[2]!=='v_balloon')),a=L.slice(0,n[p]),g=pick(a);return{a,g,o:shuffle([g,...L.slice(n[p],n[p]+3)])}});rd++;const show=(p,L)=>`<div class="its">${L.map(w=>`<span>${im(w[2])}</span>`).join('')}</div>`;
   frame(p=>show(p,Q[p].a));both(p=>say(p,`${n[p]}개를 잘 봐 두세요!`));on=null;clock(6+rd*.4,()=>{both(p=>{bd(p).innerHTML='<div class="cur"></div>';say(p,'하나가 사라져요…')});SND.tap();
    later(()=>{both(p=>{const q=Q[p];bd(p).innerHTML=show(p,shuffle(q.a.filter(w=>w!==q.g)))+btns(q.o.map(w=>[w[0],im(w[2])]));say(p,'무엇이 없어졌을까요?')});const d=bd(1).querySelector('.as');d.classList.add('wait');later(()=>d.classList.remove('wait'),500+S.h*500);
     on=(p,v,b)=>{const q=Q[p];if(v===q.g[0]){on=null;b.classList.add('ok');say(p,`맞아요, ${q.g[1]}!`);say(1-p,`내 답은 ${Q[1-p].g[1]}`);win1(p,()=>later(next,2300))}else{b.classList.add('bad');SND.hm();say(p,'그건 처음부터 없었어요!');ice(p,2000)}}},1300)})};next()}},
{k:'rule',n:'규칙 탐정',i:'y_mirror',s:'다음에 올 것을 알아내요',how:'늘어선 것을 보고 규칙을 찾아요. 물음표에 들어갈 것을 고르세요. 일곱 문제를 먼저 풀면 이겨요!',run(){goal=7;const Q=[],mk=p=>{const q=p?dadQ():somiQ(),key=q[0].join();if(Q[p]&&Q[p].key===key)return mk(p);Q[p]={a:q[1],w:q[3],key};bd(p).innerHTML=`<div class="sq">${q[0].map(x=>`<span>${x}</span>`).join('')}<span class="h">?</span></div>`+btns(q[2])};frame();both(mk);both(p=>say(p,'어떤 규칙일까요?'));
  on=(p,v,b)=>{if(v===Q[p].a){b.classList.add('ok');say(p,Q[p].w+'!');pts[p]++;redots();SND.coin();if(pts[p]>=goal){on=null;return later(()=>done(p),1000)}ice(p,1100+(p?S.h*300:0));later(()=>mk(p),1100+(p?S.h*300:0))}else{b.classList.add('bad');SND.hm();[...bd(p).querySelectorAll('[data-a]')].find(x=>x.dataset.a===Q[p].a)?.classList.add('ok');say(p,Q[p].w);ice(p,3000);later(()=>mk(p),3000)}}}}];
