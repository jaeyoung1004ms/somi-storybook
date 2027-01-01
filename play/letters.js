// 우체통의 편지(2026-12-30). 편지마다 {id, d 온 날, img|ic, t 제목, s 설명, go 갈 곳, b 단추 글, un 안 읽음, set(읽음?)}
// 읽음 기록은 전과 같은 곳: 새 놀이·새 책·색칠 그림은 somi-play의 plays·books·pages·moves, 옷은 somi-closet-news의 s(옷장과 함께 씀).
// 안 읽음으로 바꾸면 그 이름을 기록에서 뺌. 옷은 옷장을 열 때 선물 상자나 신상 알림도 다시 나옴.
// 색칠 그림은 함께 온 것끼리 편지 한 통. 아래는 이 파일을 만들기 전에 온 것이고, 그 뒤에 온 것은 저절로 P.pb에 [{d,i}]로 적힘(손으로 적을 것 없음)
const PAGE_OLD={
  '2026-12-28':'kidslunch crepe mochi kaminari sensoji asakusa skytree bearbakery bearpicnic bearcake bearice bearpajama bearteacup',
  '2026-12-27':'picnic aquarium skating hanok songpyeon library',
  '2026-12-26':'unicorn cinderella ballet dragon treehouse cupcake train peacock mushroom owl circus zoo horse2 farm hotspring robot market fireworks tokyo submarine name idol mandala butterfly princess cats dogs icecart balloonride santa snowman bike stars swing donut bakery kitchen playground fish hanbok winter birthday night spring summer autumn dress music cafe school bath',
  '2026-12-25':'mermaid dinosaur fairy space icecream vet bunny party wizard xmas sweets somi rain teddy rainbow house bee beach igloo horse garden camp'
};
// 이사 소식: [이름, 온 날, 그림, 제목, 설명, 갈 곳, 동네(home 반짝이 거리, plaza 광장, alley 배움 골목)]. 건물을 옮기면 한 줄 더할 것
const MOVES=[
  ['arcade','2027-01-01','img/th_winter_arcade.webp','게임장이 새로 생겼어요!','놀이 카드가 반짝이 거리의 게임장으로 이사했어요','../games/','home'],
  ['studio','2026-12-30','img/th_winter_studio.webp','디자인 공방이 이사했어요!','이제 반짝이 거리에 있어요. 네일 가게와 패션쇼장 옆집이에요','../closet/?go=design','home'],
  ['tower','2026-12-30','img/tower.webp','계산 탑이 이사했어요!','소미가 말한 대로 배움 골목으로 옮겼어요','../tower/','alley']
];
function letters(P,books,peek){
  const A=[],nws=get('somi-closet-news',null),has=(k,i)=>(P[k]||[]).includes(i);
  const mark=(k,ids)=>r=>{P[k]=r?[...new Set([...(P[k]||[]),...ids])]:(P[k]||[]).filter(i=>!ids.includes(i));put('somi-play',P)};
  if(!peek)for(const x of OPENED)A.push({id:'p:'+x.k,d:x.open,img:x.img,t:x.n,s:'새 놀이가 문을 열었어요!',go:GO(x),b:'놀러 가기',un:!has('plays',x.k),set:mark('plays',[x.k])});
  if(!peek)for(const[k,d,img,t,s,go,a]of MOVES)A.push({id:'v:'+k,d,img,t,s,go,a,b:'보러 가기',un:!has('moves',k),set:mark('moves',[k])});
  if(nws&&Array.isArray(nws.s)){
    const cl=ids=>r=>{const n=get('somi-closet-news',null);if(!n||!Array.isArray(n.s))return;n.s=r?[...new Set([...n.s,...ids])]:n.s.filter(i=>!ids.includes(i));put('somi-closet-news',n)},by={};
    for(const x of NEWS)if(x[1]==='gift')A.push({id:'g:'+x[0],d:x[2],img:G+x[0]+('fabl'.includes(x[0][0])?'_full':'')+'.webp',t:(MADE[x[0]]||[])[1]||(x[0][0]==='h'?'새 머리':'새 옷'),s:`소미가 부탁한 ${x[0][0]==='h'?'머리가':'옷이'} 선물로 왔어요!`,go:'../closet/',b:'열러 가기',un:!nws.s.includes(x[0]),set:cl([x[0]])});else(by[x[2]]=by[x[2]]||[]).push(x[0]);
    for(const d in by){const n=by[d].filter(i=>!nws.s.includes(i)).length;A.push({id:'n:'+d,d,ic:'closet',t:`새 옷 ${n||by[d].length}개`,s:'옷장에 신상이 들어왔어요!',go:'../closet/',b:'보러 가기',un:n>0,set:cl(by[d])})}
  }
  if(P.books)for(const b of books)A.push({id:'b:'+b.id,d:b.added||'',img:'../'+b.cover.replace(/^\.\//,''),t:b.title,s:'도서관에 새 책이 왔어요!',go:'book',b:'읽으러 가기',un:!has('books',b.id),set:mark('books',[b.id])});
  // 아빠의 답장(아빠 관리실에서 보냄, 서버에서 받아 somi-dad에 둠). 단계가 바뀌거나 새 답장이 오면 다시 새 편지
  for(const r of get('somi-dad',[])){const y=r.reply;if(!y)continue;const n=r.status==='done'?2:r.status==='making'||y.stage==='making'?1:0,key=`${r.id}|${n}|${y.at}`,id='r:'+r.id;
    const say=y.msg||['네 그림 잘 받았어!','지금 열심히 만들고 있어!','선물이 도착했어! 옷장을 열어 봐'][n];
    A.push({id,d:day(Date.parse(y.at)),em:y.sticker||'💌',t:`아빠의 답장: ${r.title||'네가 그린 옷'}`,s:`<span class="msg">${esc(say)}</span><span class="steps">${['받았어','만드는 중','선물 도착'].map((t,i)=>`<i class="${i<=n?'on':''}">${t}</i>`).join('')}</span>`,say,stay:true,b:'확인',un:!has('dad',key),set:mark('dad',[key])});}
  const pg=new Map(PAGES),used=new Set,add=(d,i)=>{i=i.filter(k=>pg.has(k)&&!used.has(k));if(!i.length)return;i.forEach(k=>used.add(k));A.push({id:'c:'+d+i[0],d,img:`../paint/img/${i[0]}.webp`,t:i.slice(0,3).map(k=>pg.get(k)).join(', ')+(i.length>3?` 등 ${i.length}장`:''),s:'새 색칠 그림이 왔어요!',go:'../paint/',b:'칠하러 가기',un:i.some(k=>!has('pages',k)),set:mark('pages',i)})};
  for(const d in PAGE_OLD)add(d,PAGE_OLD[d].split(' '));for(const x of P.pb||[])add(x.d,x.i);
  const left=PAGES.map(p=>p[0]).filter(k=>!used.has(k));if(left.length){const x={d:day(Date.now()),i:left};(P.pb=P.pb||[]).push(x);add(x.d,left)}
  return A.map((l,i)=>[l,i]).sort((a,b)=>a[0].d<b[0].d?1:a[0].d>b[0].d?-1:a[1]-b[1]).map(x=>x[0]);
}
