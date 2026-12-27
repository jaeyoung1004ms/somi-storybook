// 계산 탑의 문제. 탑마다 열 층이 한 단계(zones). 문제는 {q 보이는 식, a 답, u 붙는 말, h [힌트 1, 힌트 2], n 헷갈리는 답들}
const between=(a,b)=>a+R(b-a+1),B='<em>?</em>';
// 수 뒤의 토씨: 0 1 3 6 7 8로 끝나면 받침이 있음
const nj=(n,a,b)=>n+(/[013678]$/.test(n)?a:b);
const mk=(q,a,h,n=[],u='')=>({q,a,h,n,u});
const split=(a,b)=>{const t=(10-a%10)%10;return t&&b>t?`${a}에 ${nj(t,'을','를')} 더하면 ${a+t}! 남은 ${b-t}만 더 가요`:`${a}에서 ${b}칸 더 가요`};
const add=(a,b)=>mk(`${a} + ${b} = ${B}`,a+b,[split(a,b),`${a+b-1} 다음 수예요`],a+b<12?[a+b+1,a+b-1,a+b+2]:[a+b+1,a+b-1,a+b+10,a+b-10]);
const sub=(a,b)=>{const d=a%10;return mk(`${a} − ${b} = ${B}`,a-b,[b>d&&d&&b<10?`먼저 ${d}만큼 빼면 ${a-d}! 남은 ${b-d}만 더 빼요`:`${b}에 얼마를 더하면 ${nj(a,'이','가')} 될까요?`,`${a-b+1}보다 하나 작아요`],a<20?[a-b+1,a-b-1,a-b+2]:[a-b+1,a-b-1,a-b+10,a-b-10])};
const mul=(a,b)=>mk(`${a} × ${b} = ${B}`,a*b,[b>1?`${a}씩 ${b}번 더해요: ${Array.from({length:Math.min(b,4)},(_,i)=>a*(i+1)).join(', ')}${b>4?' …':''}`:`${nj(a,'이','가')} 한 번이에요`,b>1?`${a} × ${b-1} = ${a*(b-1)}, 여기에 ${a}만 더해요`:`${a} 그대로예요`],[a*b+a,a*b-a,a*b+1,a*b-1,a*b+2]);
const W=[['v_donut','도넛'],['v_icecream','아이스크림'],['v_lollipop','막대 사탕'],['v_macaron','마카롱'],['v_cake','케이크'],['v_cocoa','코코아'],['v_balloon','풍선'],['v_candyfloss','솜사탕']],wi=k=>`<img src="../closet/img/${k}.webp" alt="">`,near=a=>[a+100,a-100,a+200,a-200,a+50];
const TOWER={
 add:{n:'더하기 빼기 탑',i:'v_star',z:[
  ['10까지 더하기',()=>{const s=between(5,10),a=between(1,s-1);return add(a,s-a)}],
  ['10 만들기',()=>{const a=between(1,9);return R(2)?mk(`${a} + ${B} = 10`,10-a,[`${a}에서 10까지 몇 칸인지 세어 봐요`,`손가락 열 개에서 ${a}개를 접어 봐요`],[11-a,9-a,a]):mk(`10 − ${a} = ${B}`,10-a,[`${a}에 얼마를 더하면 10이 될까요?`,`손가락 열 개에서 ${a}개를 접어 봐요`],[11-a,9-a,a])}],
  ['10을 넘는 더하기',()=>{const a=between(4,9),b=between(11-a,9);return add(a,b)}],
  ['십몇에서 빼기',()=>{const a=between(11,18),b=between(a-9,9);return sub(a,b)}],
  ['몇십끼리',()=>{const a=between(2,7)*10,b=between(1,9-a/10)*10,p=R(2),q=p?add(a,b):sub(a+b,b),x=q.a;q.h=[`0을 떼고 ${p?`${a/10} + ${b/10}`:`${(a+b)/10} − ${b/10}`}만 생각한 다음 다시 붙여요`,`${x-10}보다 10 커요`];q.n=[x+10,x-10,x+20];return q}],
  ['두 자리와 한 자리',()=>{const a=between(21,89),b=between(3,9);return R(2)?add(a,b):sub(a,b)}],
  ['두 자리 더하기',()=>{const a=between(12,58),b=between(11,40),q=add(a,b);q.h=[`${a} + ${b-b%10} = ${a+b-b%10}, 이제 ${b%10}만 더해요`.replace(', 이제 0만 더해요',' 끝!'),`일의 자리는 ${nj((a+b)%10,'이에요','예요')}`];return q}],
  ['두 자리 빼기',()=>{const b=between(11,45),a=b+between(12,45),q=sub(a,b);q.h=[`${a} − ${b-b%10} = ${a-b+b%10}, 이제 ${b%10}만 빼요`.replace(', 이제 0만 빼요',' 끝!'),`일의 자리는 ${nj((a-b)%10,'이에요','예요')}`];return q}]]},
 won:{n:'돈 계산 탑',i:'v_gift',z:[
  ['동전 세기',()=>{const u=pick([10,50,100,100]),k=between(2,u===50?6:9),a=u*k;return mk(`${u}원짜리 ${k}개 = ${B}`,a,[u===50?'50원짜리 두 개면 100원이에요':`${u}원씩 ${k}번 뛰어 세어요`,`${a-u}원에 ${u}원만 더해요`],[a+u,a-u,a+2*u],'원')}],
  ['섞인 동전',()=>{const f=between(1,2),h=between(1,4),x=R(2),a=f*500+h*100+x*50;return mk(`500원 ${f}개, 100원 ${h}개${x?', 50원 1개':''}`,a,[`500원짜리부터 세면 ${f*500}원이에요`,`${f*500+h*100}원${x?'에 50원만 더해요':'이 맞는지 세어 봐요'}`].map((t,i)=>i&&!x?`${f*500}원에서 100원씩 ${h}번 뛰어요`:t),[a+100,a-100,a+500,a+50],'원')}],
  ['두 가지 사기',()=>{const[x,y]=shuffle(W),a=between(2,8)*100,b=between(2,8)*100,s=a+b;return mk(`${wi(x[0])} ${a}원 + ${wi(y[0])} ${b}원`,s,[`100원짜리가 ${a/100}개, ${b/100}개 있다고 생각해요`,`${s-100}원보다 100원 많아요`],near(s),'원')}],
  ['거스름돈',()=>{const x=pick(W),p=between(2,9)*100,m=p>450&&R(3)?1000:p<500&&R(2)?500:1000,a=m-p;return mk(`${wi(x[0])} ${p}원, ${m}원을 냈어요. 거스름돈은?`,a,[`${p}원에서 ${m}원까지 100원씩 세어 봐요`,`${p}원 + ${B} = ${m}원`],near(a),'원')}],
  ['여러 개 사기',()=>{const x=pick(W),p=between(2,5)*100,k=between(2,5),a=p*k;return mk(`${wi(x[0])} ${p}원짜리 ${k}개 = ${B}`,a,[`${p}원을 ${k}번 더해요`,`${p/100} × ${k} = ${a/100}, 뒤에 00을 붙여요`],[a+p,a-p,a+100,a-100],'원')}]]},
 mul:{n:'구구단 탑',i:'v_rainbow',z:[2,5,3,4,6,7,8,9].map((d,i,L)=>[`${d}단`,()=>{const old=i&&!R(4),a=old?L[R(i)]:d,b=between(1,9);if(b>1&&!R(5)){const q=mk(`${a} × ${B} = ${a*b}`,b,[`${a}씩 몇 번 뛰면 ${a*b}일까요?`,`${a} × ${b-1} = ${nj(a*(b-1),'이에요','예요')}`],[b+1,b-1,b+2]);return q}return mul(a,b)}])}
};
// 답과 헷갈리는 답 둘을 섞음
function ask(t,z){const q=TOWER[t].z[z][1](),o=[...new Set(shuffle(q.n).filter(x=>x>0&&x!==q.a))].slice(0,2);for(let k=1;o.length<2;k++)if(!o.includes(q.a+k))o.push(q.a+k);q.o=shuffle([q.a,...o]);return q}
