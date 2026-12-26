// 새 옷 소식: 소미가 부탁한 옷은 '딩동! 선물이 왔어요', 그 밖의 새 옷은 '신상이 들어왔어요'. 목록은 made.js의 NEWS.
const NEWSBOX=(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
#ncard{position:fixed;inset:0;z-index:9;background:#4a2f3acc;display:grid;place-items:center;padding:12px}#ncard[hidden]{display:none}
#ncard>div{background:#fff8f1;border-radius:28px;padding:20px;width:min(100%,620px);max-height:100%;overflow:auto;display:grid;gap:12px;justify-items:center;text-align:center;animation:pop .45s cubic-bezier(.2,1.3,.5,1)}
#ncard h2{margin:0;font-weight:400;font-size:28px;color:#c2335c}#ncard p{margin:0;font-size:19px}
#ncard .row{flex-wrap:wrap;justify-content:center}#ncard .row button{display:flex;align-items:center;gap:6px;border:2px solid #f3a5b4}#ncard .row .hot{background:var(--rose);color:#fff;border-color:var(--rose)}#ncard .hot .mi{stroke:#fff}
#nbox{width:min(56vw,38dvh,250px);aspect-ratio:1;animation:nshake 1.3s ease-in-out infinite;transform-origin:50% 90%}#nbox svg{width:100%;height:100%;overflow:visible}
#nbox.open{animation:none;pointer-events:none}#nbox .lid{transition:transform .6s cubic-bezier(.2,1.2,.4,1),opacity .6s}#nbox.open .lid{transform:translate(18px,-70px) rotate(24deg);opacity:0}
@keyframes nshake{0%,55%,100%{transform:none}62%{transform:rotate(-6deg) translateY(-7px)}70%{transform:rotate(6deg)}78%{transform:rotate(-4deg) translateY(-4px)}86%{transform:rotate(3deg)}}
#ndoll{width:auto;height:min(50dvh,430px);max-width:100%;border-radius:22px;background:radial-gradient(circle at 50% 42%,#fff 0,#ffe9b8 45%,#ffd3dc 100%);animation:pop .5s cubic-bezier(.2,1.3,.5,1)}
.ngrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px;width:100%}.ngrid button{background:#fff;border-radius:18px;border:3px solid #f7d3da;padding:6px;display:grid;gap:3px;font-size:15px;line-height:1.2;align-content:start}.ngrid img{width:100%;height:104px;object-fit:contain}
.nw{position:absolute;left:5px;top:5px;background:var(--rose);color:#fff;border-radius:10px;font:400 13px/20px Jua,sans-serif;padding:0 7px;pointer-events:none}
@media(max-height:500px){#ncard>div{padding:12px;gap:7px}#ncard h2{font-size:21px}#ndoll{height:44dvh}.ngrid img{height:64px}}
</style>`);
document.body.insertAdjacentHTML('beforeend','<div id="ncard" role="dialog" aria-modal="true" aria-label="새 옷 소식" hidden><div></div></div>');
const box=$('ncard'),in1=box.firstElementChild;let queue=[],now=null;
const ding=()=>{for(const[f,t]of[[784,0],[622,.42]]){note(f,t,1.25,.17);note(f*2,t,.8,.05,'triangle');note(f*3,t,.4,.02)}};
const BOX='<svg viewBox="0 0 200 200" aria-hidden="true"><ellipse cx="100" cy="184" rx="76" ry="9" fill="#4a2f3a22"/><path d="M30 88h140v82q0 10-10 10H40q-10 0-10-10Z" fill="#ffb6c6" stroke="#7d4a5a" stroke-width="5"/><path d="M86 88h28v92H86Z" fill="#fff1c4" stroke="#7d4a5a" stroke-width="4"/><g class="lid"><rect x="20" y="62" width="160" height="32" rx="9" fill="#ff9db3" stroke="#7d4a5a" stroke-width="5"/><path d="M84 62h32v32H84Z" fill="#fff1c4" stroke="#7d4a5a" stroke-width="4"/><path d="M100 60C82 18 40 20 50 44c6 14 32 17 50 16ZM100 60c18-42 60-40 50-16-6 14-32 17-50 16Z" fill="#ffe08c" stroke="#7d4a5a" stroke-width="5" stroke-linejoin="round"/><circle cx="100" cy="58" r="10" fill="#fff1c4" stroke="#7d4a5a" stroke-width="4"/></g></svg>';
// 인형이 새 옷을 입은 모습
function wearing(k,cv){const g=k[0],o={...base(),h:st.h,r:st.r,c:st.c,x:'x_happy'};if('dtsofhrgapenmbxyjlw'.includes(g))o[g]=k;const e=dress(o),low={d:1500,s:1500,o:1500,f:1500,l:1500,t:1000}[g]||760,y0=60,h=low-y0;cv.width=h*.72;cv.height=h;cv.getContext('2d').drawImage(e,512-cv.width/2,y0+UP,cv.width,h,0,0,cv.width,h)}
function next(){now=queue.shift();if(!now){box.hidden=true;items();return}box.hidden=false;
  if(now.type==='gift'){in1.innerHTML=`<h2>딩동! 선물이 왔어요</h2><button id="nbox" aria-label="선물 상자 열기">${BOX}</button><p>상자를 눌러서 열어 보세요!</p>`;ding();return}
  in1.innerHTML=`<h2>신상이 들어왔어요!</h2><p>새 옷 ${now.L.length}개가 옷장에 걸렸어요</p><div class="ngrid">${now.L.slice(0,12).map(k=>`<button data-wear="${k}"><img src="${url(full(k))}" alt="">${N[k]}</button>`).join('')}</div><div class="row"><button data-next="1" class="hot">${ic('closet')}옷장으로 가기</button></div>`;SND.surprise();see(now.L)}
function open(){const b=$('nbox'),k=now.k;if(b.classList.contains('open'))return;b.classList.add('open');see([k]);const quiet=ac0&&ac0.state==='running'?0:900;setTimeout(()=>SND.surprise(),quiet);
  setTimeout(()=>{in1.innerHTML=`<h2>${N[k]}</h2><canvas id="ndoll" role="img" aria-label="${N[k]}"></canvas><p>${k[0]==='h'?'소미가 부탁한 머리예요!':'소미 디자이너가 만든 옷이에요!'}</p><div class="row"><button data-wear="${k}" class="hot">${ic('closet')}입어 보기</button><button data-next="1">${ic(queue.length?'gift':'shut')}${queue.length?'다음 보기':'나중에 입기'}</button></div>`;wearing(k,$('ndoll'));confetti()},620)}
function confetti(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;for(let i=0;i<36;i++){const e=document.createElement('i');e.style.cssText=`position:fixed;z-index:10;pointer-events:none;left:50%;top:42%;width:${8+i%3*4}px;height:${8+i%4*3}px;border-radius:${i%2?'50%':'3px'};background:${['#ffd75e','#ff9fbd','#9ed4f7','#b7e3b0','#d0bcf3'][i%5]}`;document.body.append(e);const a=Math.random()*6.28,r=120+Math.random()*260;
  e.animate([{transform:'translate(0,0)',opacity:1},{transform:`translate(${Math.cos(a)*r}px,${Math.sin(a)*r-90}px) rotate(300deg)`,opacity:1,offset:.6},{transform:`translate(${Math.cos(a)*r*1.1}px,${Math.sin(a)*r+160}px) rotate(560deg)`,opacity:0}],{duration:1500+Math.random()*700,easing:'cubic-bezier(.15,.7,.4,1)'}).onfinish=()=>e.remove()}}
const see=L=>{for(const k of L)if(!nws.s.includes(k))nws.s.push(k);keepNews()};
box.onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='nbox')open();else if(b.dataset.wear){const k=b.dataset.wear;queue=now.type==='gift'?queue:[];box.hidden=true;MISSION.show(k[0]);if(st[k[0]]!==k)wear(k);later()}else next()};
// 입어 본 다음 남은 소식은 조금 뒤에
const later=()=>{if(queue.length)setTimeout(()=>{if(box.hidden)next()},3500)};
function check(){const L=NEWS.filter(([k])=>N[k]&&!nws.s.includes(k)&&!locked(k)),n=L.filter(x=>x[1]!=='gift').map(x=>x[0]);queue=L.filter(x=>x[1]==='gift').map(x=>({type:'gift',k:x[0]}));if(n.length)queue.push({type:'new',L:n});if(queue.length)next()}
// 오래 덮어 두었다가 다시 열면 새로 불러와서 소식을 확인
let gone=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)gone=Date.now();else if(gone&&Date.now()-gone>9e5&&navigator.onLine&&$('room').hidden&&$('studio').hidden&&box.hidden&&$('card').hidden)location.reload()});
return{check,wearing,confetti}})();
