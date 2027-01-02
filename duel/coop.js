// 아빠랑 소미랑: 한편이 되어 하는 협동 놀이. 지는 것도 시간 제한도 없음. duel.js보다 먼저 불러옴
// 새 놀이는 COOP에 한 덩어리 더하기(run이 끝나면 win(별 1~3, 한 줄)). 기록 somi-duel의 c(함께 성공한 수), co(놀이별 가장 많은 별)
const ready=(title,how,go)=>{const r=[0,0];frame(()=>`<div class="rdy"><h2>${title}</h2><p>${how}</p><button class="b big hot" data-a="go">준비됐어요!</button></div>`);
  on=(p,v,b)=>{if(r[p])return;r[p]=1;SND.tap();b.classList.add('done');b.textContent='좋아요!';if(r[0]&&r[1]){on=null;later(go,400)}}};
const inTeam=g=>{clear();team=g;pts=[0,0];goal=0;bar();ready(g.n,g.how,()=>g.run())};
function win(stars,msg){const g=team;clear();goal=0;pts=[0,0];S.c=(S.c||0)+1;S.co={...S.co,[g.k]:Math.max(S.co?.[g.k]||0,stars)};save();bar();SND.win();confetti(70);
  frame(()=>`<div class="rdy"><h2>함께 해냈어요! <span class="stars">${'★'.repeat(stars)}<i>${'★'.repeat(3-stars)}</i></span></h2><p>${msg}</p><div class="row"><button class="b" data-a="m">다른 놀이</button><button class="b big hot" data-a="r">한 번 더</button></div></div>`);
  on=(p,v)=>{on=null;SND.tap();v==='r'?inTeam(g):teamMenu()}}
// 두 사람 모두에게 같은 진행 점
const step=(n,of)=>{goal=of;pts=[n,n];redots()};
const flipped=p=>p===1&&document.body.classList.contains('face2');
const arrow=(d,p)=>`<svg viewBox="0 0 24 24" class="ar" style="transform:rotate(${{u:0,r:90,d:180,l:270}[d]+(flipped(p)?180:0)}deg)"><path d="M12 3 22 20H2Z"/></svg>`;
const size=()=>({w:tb().clientWidth-18,h:tb().clientHeight-(document.body.classList.contains('sbs')?76:16)});
// ---- 요리 재료 ----
const FOOD={bun:['빵','<path d="M5 20C5 4 55 4 55 20Z" fill="#f0b35a"/><g fill="#fff3d0"><ellipse cx="20" cy="11" rx="2.500" ry="1.500"/><ellipse cx="32" cy="9" rx="2.500" ry="1.500"/><ellipse cx="41" cy="13" rx="2.500" ry="1.500"/></g>'],
  patty:['고기','<rect x="4" y="5" width="52" height="13" rx="6.500" fill="#8a5232"/><path d="M14 10h6M28 13h7M41 9h5" stroke="#5f3520" stroke-width="2.500"/>'],
  cheese:['치즈','<path d="M4 7h52v6l-9 9-8-9H22l-5 6-5-6H4Z" fill="#ffd23f"/>'],
  lettuce:['양상추','<path d="M3 12q6-9 12-3 5-8 12-1 6-8 12 0 7-6 12 0 7 0 6 6-6 7-12 2-6 7-13 1-6 7-13 0-6 5-11 0-9 0-5-5Z" fill="#6cc46f"/>'],
  tomato:['토마토','<rect x="7" y="6" width="46" height="12" rx="6" fill="#f0524a"/><path d="M15 12h6M27 12h6M39 12h6" stroke="#ffb3a8" stroke-width="3" stroke-linecap="round"/>'],
  egg:['달걀','<path d="M4 15c0-7 12-6 18-8s24-2 28 3 10 11-4 11-20 2-30 0S4 20 4 15Z" fill="#fff" stroke="#e8d3a6"/><ellipse cx="31" cy="12" rx="9" ry="6" fill="#ffb52e"/>']};
const food=k=>`<svg viewBox="0 0 60 24">${FOOD[k][1]}</svg>`;
// ---- 말로 알려 주는 그림 색 ----
const TILE=['#fff','#ff6f91','#ffc93c','#5aa9ee','#5ec576'],TN=['빈칸','분홍','노랑','파랑','초록'];
const COOP=[
{k:'maze',n:'둘이서 미로',i:'v_star',s:'한 사람은 위아래, 한 사람은 옆',how:'구슬을 집까지 데려가요. 소미와 아빠가 누를 수 있는 방향이 달라요. 별도 모두 주워요!',run(){let rd=0;const start=()=>{const[W,H]=[[5,5],[7,6],[9,7]][S.lv].map(v=>v+(rd?1:0)),open=Array.from({length:W*H},()=>new Set),seen=new Set([0]),st=[0],D={u:[0,-1,'d'],d:[0,1,'u'],l:[-1,0,'r'],r:[1,0,'l']};
  while(st.length){const c=st.at(-1),x=c%W,y=c/W|0,N=Object.entries(D).filter(([k,[a,b]])=>x+a>=0&&x+a<W&&y+b>=0&&y+b<H&&!seen.has(c+a+b*W));if(!N.length){st.pop();continue}const[k,[a,b,o]]=pick(N),n=c+a+b*W;open[c].add(k);open[n].add(o);seen.add(n);st.push(n)}
  let at=0,done_=false;const stars=new Set(shuffle([...Array(W*H).keys()].slice(1,-1)).slice(0,3)),swap=rd%2,keys=p=>(p^swap)?['l','r']:['u','d'];
  table('<div class="mz"></div>',p=>`<div class="as n2">${(flipped(p)?[...keys(p)].reverse():keys(p)).map(d=>`<button data-a="${d}" aria-label="${{u:'위',d:'아래',l:'왼쪽',r:'오른쪽'}[d]}">${arrow(d,p)}</button>`).join('')}</div>`);
  both(p=>say(p,(p^swap)?'나는 왼쪽·오른쪽!':'나는 위·아래!'));step(rd,3);
  const draw=()=>{const g=tb().querySelector('.mz');if(!g)return;const{w,h}=size(),s=Math.floor(Math.min(w/W,h/H,90));let v='';open.forEach((o,c)=>{const x=c%W*s,y=(c/W|0)*s;if(!o.has('u'))v+=`M${x} ${y}h${s}`;if(!o.has('l'))v+=`M${x} ${y}v${s}`});v+=`M0 ${H*s}h${W*s}M${W*s} 0v${H*s}`;
    const mid=c=>[c%W*s+s/2,(c/W|0)*s+s/2],img=(c,u,k=.74)=>{const[x,y]=mid(c);return`<image href="${G+u}.webp" x="${x-s*k/2}" y="${y-s*k/2}" width="${s*k}" height="${s*k}"/>`},[bx,by]=mid(at);
    g.innerHTML=`<svg width="${W*s+8}" height="${H*s+8}" viewBox="-4 -4 ${W*s+8} ${H*s+8}"><rect width="${W*s}" height="${H*s}" fill="#fffdf7"/>${img(W*H-1,'u_dollhouse',.95)}${[...stars].map(c=>img(c,'v_star')).join('')}<circle cx="${bx}" cy="${by}" r="${s*.3}" fill="#ff6f91" stroke="#fff" stroke-width="3"/><path d="${v}" stroke="#a8703a" stroke-width="${Math.max(4,s*.12)}" stroke-linecap="round" fill="none"/></svg>`};refit=draw;draw();
  on=(p,d,b)=>{if(done_||!keys(p).includes(d))return;if(!open[at].has(d)){SND.hm();return}const[a,c]=D[d];at+=a+c*W;note(520+(p?0:140),0,.08,.07,'triangle');if(stars.delete(at))SND.coin();
    if(at===W*H-1){if(stars.size){say(0,`별 ${stars.size}개가 남았어요!`);say(1,`별 ${stars.size}개가 남았어요!`)}else{done_=true;on=null;SND.good();draw();step(++rd,3);return later(rd<3?start:()=>win(3,'미로 세 개를 모두 빠져나왔어요. 방향을 서로 알려 줬나요?'),1300)}}draw()}};start()}},
{k:'float',n:'풍선 떨어뜨리지 않기',i:'v_balloon',s:'둘이 받쳐서 별을 모아요',how:'손가락으로 내 받침대를 움직여 풍선을 상대에게 튕겨 줘요. 풍선이 별에 닿으면 모여요. 놓쳐도 괜찮아요!',run(){const NEED=[8,10,12][S.lv];let got=0,miss=0,raf=0;const T0=T;
  table('<canvas class="fl"></canvas>',()=>'');both(p=>say(p,'내 받침대를 움직여요'));step(0,NEED);
  const cv=tb().querySelector('canvas'),x=cv.getContext('2d'),side=document.body.classList.contains('sbs'),img=k=>{const i=new Image;i.src=G+k+'.webp';return i},BI=img('v_balloon'),SI=img('v_star');let W=0,H=0,U=0,pad=[.5,.5],ball,star,wait=40;
  // 계산은 늘 '위(상대)아래(소미)'로 하고, 나란히 앉으면 그릴 때만 옆으로 돌림
  let A=0,B=0;const resize=()=>{const{w,h}=size();cv.width=Math.min(w,side?h*1.6:h);cv.height=side?Math.min(h,w):h;A=side?cv.height:cv.width;B=side?cv.width:cv.height;U=Math.min(A,B)};refit=resize;resize();
  const XY=(a,b)=>side?[b,a]:[a,b],serve=d=>{ball={a:.5,b:.5,va:(R(2)?1:-1)*.0022,vb:d*[.0046,.0056,.0064][S.lv]};wait=50},newStar=()=>{star={a:.15+Math.random()*.7,b:.3+Math.random()*.4}};serve(1);newStar();
  const move=e=>{if(e.type==='pointermove'&&!e.buttons&&e.pointerType==='mouse')return;e.preventDefault();const r=cv.getBoundingClientRect(),px=(e.clientX-r.left)*cv.width/r.width,py=(e.clientY-r.top)*cv.height/r.height,a=(side?py:px)/A,b=side?px/B:py/B;pad[b>.5?0:1]=Math.max(.1,Math.min(.9,a))};cv.onpointerdown=cv.onpointermove=move;
  const PW=[.3,.26,.23][S.lv];let last=performance.now();const tick_=now=>{if(T!==T0||!cv.isConnected)return;const k=Math.min(3,(now-last)/16.7);last=now;
    if(wait>0)wait-=k;else{ball.a+=ball.va*k;ball.b+=ball.vb*k;if(ball.a<.07&&ball.va<0||ball.a>.93&&ball.va>0)ball.va*=-1;
      for(const[p,line,dir]of[[0,.9,1],[1,.1,-1]]){const y=ball.b+dir*.055;if(ball.vb*dir>0&&(y-line)*dir>=0&&(y-line)*dir<.05&&Math.abs(ball.a-pad[p])<PW/2+.05){ball.vb*=-1;ball.va=(ball.a-pad[p])*.022+(Math.random()-.5)*.0016;note(p?440:587,0,.15,.1,'triangle')}}
      if(ball.b>1.08||ball.b<-.08){miss++;SND.hm();serve(ball.b>1?-1:1)}
      if(Math.hypot((ball.a-star.a)*A,(ball.b-star.b)*B)<U*.11){got++;SND.coin();step(got,NEED);newStar();if(got>=NEED){cancelAnimationFrame(raf);return later(()=>win(miss<3?3:miss<8?2:1,`별 ${NEED}개를 모았어요! 서로 잘 받쳐 줬어요.`),500)}}}
    x.clearRect(0,0,cv.width,cv.height);x.fillStyle='#dff1ff';x.beginPath();x.roundRect(0,0,cv.width,cv.height,24);x.fill();
    for(const[p,line]of[[0,.9],[1,.1]]){const[c,d]=XY(pad[p]*A,line*B),l=PW*A,t=U*.045;x.fillStyle=p?'#5aa9ee':'#ff7f9f';x.beginPath();x.roundRect(c-(side?t:l)/2,d-(side?l:t)/2,side?t:l,side?l:t,t/2);x.fill()}
    const put_=(i,a,b,s)=>{const[c,d]=XY(a*A,b*B),r=i.naturalWidth?i.naturalHeight/i.naturalWidth:1,w=r>1?s/r:s,h=r>1?s:s*r;if(i.complete)x.drawImage(i,c-w/2,d-h/2,w,h)};put_(SI,star.a,star.b,U*.13);put_(BI,ball.a,ball.b,U*.17);raf=requestAnimationFrame(tick_)};raf=requestAnimationFrame(tick_)}},
{k:'sum',n:'합쳐서 딱!',i:'y_camera',s:'내 수와 네 수를 더해 맞춰요',how:'가운데 수가 되도록 각자 카드를 하나씩 골라요. 서로 어떤 수가 있는지 말해 봐요!',run(){const OF=8;let n=0,miss=0;const next=()=>{const lv=S.lv,hi=[9,30,60][lv],num=()=>1+R(hi),set=v=>{const s=new Set([v]);while(s.size<(lv?5:4))s.add(num());return shuffle([...s])};const a=num(),b=num(),t=a+b,H=[set(a),set(b)],sel=[null,null];
   table(`<div class="tg"><small>둘이 합쳐서</small><b>${t}</b></div>`,p=>btns(H[p].map(v=>[v,v]),lv?'n5':'n4'));both(q=>say(q,'카드 하나를 골라요'));step(n,OF);
   on=(p,v,b)=>{SND.tap();sel[p]=+v;bd(p).querySelectorAll('[data-a]').forEach(x=>x.classList.toggle('me',x===b));if(sel[0]==null||sel[1]==null){say(p,'골랐어요! 기다려요');return}const s=sel[0]+sel[1];tb().querySelector('.tg').innerHTML=`<small>${sel[0]} + ${sel[1]} =</small><b class="${s===t?'y':'x'}">${s}</b>`;
     if(s===t){on=null;SND.good();confetti(18);both(q=>say(q,'딱 맞았어요!'));step(++n,OF);later(n<OF?next:()=>win(miss<2?3:miss<6?2:1,'여덟 번 모두 맞췄어요!'),1500)}else{miss++;SND.hm();both(q=>say(q,s>t?`${s-t}만큼 커요. 바꿔 봐요`:`${t-s}만큼 작아요. 바꿔 봐요`))}}};next()}},
{k:'cook',n:'둘이 요리사',i:'v_cake',s:'주문대로 번갈아 쌓아요',how:'손님 주문을 보고 아래부터 차례로 쌓아요. 재료를 반씩 나눠 가졌으니 "네 차례야!" 하고 알려 줘요.',run(){const OF=5;let n=0,miss=0;const next=()=>{const all=shuffle(Object.keys(FOOD).filter(k=>k!=='bun')).slice(0,S.lv?5:4),K=shuffle(['bun',...all]),half=[K.filter((_,i)=>i%2===0),K.filter((_,i)=>i%2===1)];
   const len=[3,4,5][S.lv]+(n>2?1:0),mid=[];while(mid.length<len){const k=pick(all);if(mid.at(-1)!==k)mid.push(k)}const order=['bun',...mid,'bun'],made=[];let hide=false;
   const draw=()=>{const g=tb().querySelector('.ck');if(!g)return;const{w,h}=size(),s=Math.floor(Math.min(w/2.3,(h-34)/(order.length*.3+.3),190));g.style.setProperty('--s',s+'px');
     g.innerHTML=`<div><small>주문 ${n+1}</small>${hide?'<button data-t="see">다시 보기</button>':[...order].reverse().map(food).join('')}</div><div class="pl"><small>우리가 만드는 중</small>${[...made].reverse().map(food).join('')}<i></i></div>`};
   table('<div class="ck"></div>',p=>btns(half[p].map(k=>[k,food(k)+`<span class="sm">${FOOD[k][0]}</span>`]),'n3'));refit=draw;draw();step(n,OF);both(q=>say(q,'맨 아래부터 쌓아요!'));
   const cover=()=>{if(S.lv)later(()=>{hide=true;draw();both(q=>say(q,'기억나요? 서로 말해 줘요'))},S.lv===2?5000:8000)};cover();
   tap=v=>{if(v==='see'&&hide){hide=false;SND.tap();draw();later(()=>{hide=true;draw()},3000)}};
   on=(p,v,b)=>{if(v!==order[made.length]){miss++;SND.hm();b.classList.add('bad');later(()=>b.classList.remove('bad'),700);say(p,'지금 차례의 재료가 아니에요');return}made.push(v);note(500+made.length*60,0,.15,.08,'triangle');draw();
     if(made.length===order.length){on=tap=null;hide=false;SND.good();confetti(18);both(q=>say(q,pick(['맛있겠다!','손님이 좋아해요!','완성!'])));step(++n,OF);later(n<OF?next:()=>win(miss<3?3:miss<8?2:1,'햄버거 다섯 개를 함께 만들었어요!'),1600)}}};next()}},
{k:'tell',n:'말로 알려 줘',i:'y_mirror',s:'네 그림은 내가 알아!',how:'내 칸에 보이는 작은 그림은 상대가 칠해야 할 그림이에요. 손가락으로 가리키지 말고 말로만 알려 주세요!',run(){const OF=3;let n=0,miss=0;const next=()=>{const N=[3,4,4][S.lv]+(S.lv===1&&n===2?0:0),C=[3,4,5][S.lv],T_=[0,1].map(()=>{const a=Array(N*N).fill(0);for(const i of shuffle([...a.keys()]).slice(0,Math.round(N*N*(.4+n*.08))))a[i]=1+R(C-1);return a}),M=[0,1].map(()=>Array(N*N).fill(0));let over=false;
   const grid=(a,tag,p)=>`<div class="gr" style="--n:${N}">${a.map((v,i)=>`<${tag} ${tag==='button'?`data-t="${p}.${i}" aria-label="${(i/N|0)+1}째 줄 ${i%N+1}째 칸 ${TN[v]}"`:''} style="background:${TILE[v]}"></${tag}>`).join('')}</div>`;
   table('<div class="two"></div>',p=>`<div class="hint"><span>${OPP[S.o]===NM(p)?'소미':OPP[S.o]}에게<br>말해 줄 그림</span>${grid(T_[1-p],'i')}</div>`);step(n,OF);both(q=>say(q,'누를 때마다 색이 바뀌어요'));
   const draw=()=>{const g=tb().querySelector('.two');if(!g)return;const{w,h}=size(),side=document.body.classList.contains('sbs'),s=Math.floor(Math.min((w-18)/2,h-26,330));g.style.setProperty('--s',s+'px');g.innerHTML=(side?[0,1]:[0,1]).map(p=>`<div class="${p?'o':''}"><b>${NM(p)}</b>${grid(M[p],'button',p)}</div>`).join('')};refit=draw;draw();
   tap=v=>{if(over)return;const[p,i]=v.split('.').map(Number);M[p][i]=(M[p][i]+1)%C;note(440+M[p][i]*110,0,.12,.07,'triangle');draw();const ok=[0,1].map(q=>M[q].every((c,j)=>c===T_[q][j]));for(const q of[0,1])if(ok[q])say(q,'내 그림은 다 맞았어요!');
     if(ok[0]&&ok[1]){over=true;SND.good();confetti(22);step(++n,OF);later(n<OF?next:()=>win(3,'말만 듣고 그림 여섯 개를 똑같이 그렸어요!'),1500)}}};next()}},
{k:'team',n:'짝꿍 카드',i:'v_cat',s:'같이 기억해서 모두 찾기',how:'번갈아 한 장씩 뒤집어요. 내가 연 그림의 짝이 어디 있는지 서로 알려 줘요!',run(){const N=[8,10,12][S.lv],W=shuffle(WORDS.filter(w=>w[2][0]==='v'||w[2][0]==='y')).slice(0,N),D=shuffle([...W,...W]);let open=[],left=N,tries=0,p=0;
  table(`<div class="cards">${D.map((w,i)=>`<button class="mc" data-t="${i}" aria-label="카드 ${i+1}"><span><i></i><u>${im(w[2])}</u></span></button>`).join('')}</div>`);refit=()=>{const g=tb().querySelector('.cards');if(!g)return;const[s,c]=fit(N*2);g.style.cssText=`--s:${s}px;grid-template-columns:repeat(${c},${s}px)`};refit();step(0,N);turn(p,'내가 첫 장!');
  tap=(i,b)=>{if(open.length===2||b.classList.contains('up'))return;SND.tap();b.classList.add('up');open.push([i,b]);p=1-p;if(open.length<2){turn(p,'짝을 찾아 줘요!');return}tries++;const[a,c]=open;
    if(D[a[0]]===D[c[0]])later(()=>{[a,c].forEach(x=>x[1].classList.add('got'));SND.coin();open=[];step(N-(--left),N);turn(p,`${D[a[0]][1]} 찾았다!`);if(!left){tap=null;later(()=>win(tries<=N*1.7?3:tries<=N*2.4?2:1,`${tries}번 만에 모두 찾았어요!`),900)}},450);
    else later(()=>{SND.hm();[a,c].forEach(x=>x[1].classList.remove('up'));open=[];turn(p)},1300)}}}];
function teamMenu(){clear();team=null;list=[];goal=0;pts=[0,0];bar();frame(p=>svg(fk(p),'style="height:min(100%,220px)"'));seat();
  const c=card(`<h2>${OPP[S.o]}랑 소미랑</h2><p>한편이 되어 서로 도와요!</p><div class="gl">${COOP.map(g=>`<button data-k="${g.k}">${im(g.i)}${g.n}<small>${g.s}</small><small class="stars">${'★'.repeat(S.co?.[g.k]||0)}<i>${'★'.repeat(3-(S.co?.[g.k]||0))}</i></small></button>`).join('')}</div><div class="opt">어렵기 ${LVN.map((t,i)=>`<button class="b" data-k="lv" data-v="${i}" aria-pressed="${S.lv===i}">${t}</button>`).join('')}</div><div class="row"><button class="b" data-k="x">뒤로</button></div>`,(k,b)=>{if(k==='lv'){S.lv=+b.dataset.v;save();setTimeout(()=>{c.remove();teamMenu()},0);return true}setTimeout(k==='x'?lobby:()=>inTeam(COOP.find(g=>g.k===k)),0)},1);c.dataset.lock=1}
