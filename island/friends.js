// 소미섬에 사는 동물 이웃(2026-12-28 사용자 부탁: 다른 친구들도 같이 사는 마을). 이름과 모습은 모두 새로 지어냄
// VIL: 열쇠:{n 이름, j 성격 한 줄, c 털색, c2 배와 주둥이, s 옷색, e 귀 모양, acc 꾸밈, w 벽, r 지붕, d 문, f 꽃, it 방에 두는 가구, love 가장 좋아하는 재료, g 우정 선물 셋(craft.js의 SP), say 하는 말}
// 열쇠는 기록(S.fr)에 들어가니 바꾸지 말 것. 집 모양은 world.js의 plan('v:열쇠')
import*as T from'../lib/three.module.min.js';
const DK='#4a3038',W='#fffaf2',PK='#ffb3b8';
export const VIL={
 bodeul:{n:'보들이',j:'꽃을 좋아하는 토끼',c:'#fff6ee',c2:'#ffd9df',s:'#f79ab4',e:'rabbit',acc:'bow',w:28,r:56,d:71,f:81,it:'flowers',love:'flower',g:['crown','arch','fbed'],say:['꽃한테 인사하면 꽃도 살랑살랑 대답해 줘.','오늘은 분홍색 꽃이 제일 예뻐 보여!','귀가 길어서 멀리서 오는 발소리도 다 들려. 소미 발소리는 금방 알아!','당근보다 딸기가 더 좋다는 건 비밀이야.','꽃밭에 누우면 구름이 양처럼 보여.']},
 bamtol:{n:'밤톨이',j:'느긋한 먹보 곰',c:'#b98354',c2:'#ecd0a6',s:'#6fb0e8',e:'bear',acc:'scarf',w:14,r:60,d:70,f:80,it:'fridge',love:'fruit',g:['fruitb','camp','bearst'],say:['음... 방금 뭐 먹을지 생각하고 있었어.','꿀은 천천히 먹어야 더 맛있어.','배부르면 졸리고, 졸리면 자고, 자고 나면 또 배고파.','낚시할 때는 가만히 기다리는 게 제일 재미있어.','모닥불 앞에서 먹는 군고구마가 최고야!']},
 mango:{n:'망고',j:'호기심 많은 고양이',c:'#ffb25c',c2:'#fff3e0',s:'#8ccfa8',e:'cat',acc:'bell',w:30,r:55,d:70,f:78,it:'sofa',love:'shell',g:['shlamp','shbell','shchair'],say:['저 상자 안에는 뭐가 들었을까? 궁금해!','높은 데 올라가면 섬이 다 보여. 너도 날아 봤어?','조개를 귀에 대면 바다 소리가 나!','햇볕이 드는 창가는 내 자리야.','물고기는 좋은데 물에 젖는 건 싫어.']},
 dubu:{n:'두부',j:'씩씩한 강아지',c:'#fffdf6',c2:'#f0dcc0',s:'#f0645c',e:'dog',acc:'cap',w:27,r:57,d:72,f:84,it:'desk',love:'branch',g:['branchl','logchair','logtable'],say:['나랑 달리기할래? 준비, 시작!','나뭇가지를 보면 자꾸 물어 오고 싶어져.','소미가 오면 꼬리가 저절로 흔들려!','오늘 섬을 세 바퀴나 돌았어. 헥헥!','도움이 필요하면 언제든 불러!']},
 noeul:{n:'노을이',j:'책을 좋아하는 여우',c:'#f0874c',c2:'#fff3e6',s:'#7a6ad0',e:'fox',acc:'glass',w:23,r:58,d:70,f:79,it:'shelf',love:'gem',g:['stonel','gemf','gemtree'],say:['그거 알아? 문어는 심장이 세 개래.','오늘은 별자리 책을 읽었어. 밤에 같이 찾아볼래?','조용한 날에는 책장 넘기는 소리가 음악 같아.','공벌레는 곤충이 아니라 게의 친척이래. 놀랍지?','보석을 햇빛에 비춰 보면 작은 무지개가 생겨.']},
 kkong:{n:'꽁꽁이',j:'수영 선수 펭귄',c:'#4d6392',c2:'#ffffff',s:'#ffd65c',e:'peng',acc:'muff',w:29,r:57,d:72,f:84,it:'icecr',love:'shell',g:['shlamp','well','tank'],say:['걷는 건 느려도 헤엄은 내가 일등이야!','나는 새인데 하늘 대신 바닷속을 날아다녀.','시원한 게 좋아. 아이스크림 먹을 사람?','배로 미끄러지면 정말 재미있어!','바다에서 무지개 물고기를 본 적이 있어!']},
 mongsil:{n:'몽실이',j:'잠꾸러기 양',c:'#fffaf0',c2:'#f6dcc8',s:'#b79cf0',e:'sheep',acc:'none',w:32,r:58,d:71,f:79,it:'teddy',love:'flower',g:['fbed','crown','stoneb'],say:['하암... 졸린데 네가 와서 잠이 깼어.','잠이 안 오면 나를 세어 봐. 한 마리, 한 마리...','털이 폭신폭신해서 베개가 필요 없어.','꿈속에서도 소미랑 놀았어.','낮잠은 하루에 세 번이 딱 좋아.']},
 poljjak:{n:'폴짝이',j:'노래하는 개구리',c:'#86cc5e',c2:'#eef8cc',s:'#ff9a4a',e:'frog',acc:'bow2',w:31,r:59,d:70,f:78,it:'piano',love:'branch',g:['shbell','branchl','well'],say:['개굴개굴, 오늘의 노래는 신나는 노래야!','비 오는 날에는 연못에서 음악회를 열어.','나는 어릴 때 꼬리가 있었어. 정말이야!','하나 둘 셋, 폴짝! 같이 뛰어 볼래?','귀뚜라미랑 같이 노래하는 밤이 제일 좋아.']},
 dotol:{n:'도톨이',j:'뭐든 모으는 다람쥐',c:'#c98650',c2:'#fbe6c8',s:'#5fae7e',e:'squir',acc:'bag',w:18,r:60,d:70,f:80,it:'toybox',love:'wood',g:['logtable','fruitb','bearst'],say:['도토리를 어디 묻었더라? 백 개는 묻었는데...','내 보물 상자에는 단추가 서른두 개 있어.','모은 것을 줄 세워 놓으면 기분이 좋아져.','나무 타기는 자신 있어!','소미는 도감을 얼마나 모았어?']},
 dwittung:{n:'뒤뚱이',j:'멋쟁이 오리',c:'#ffe27a',c2:'#ffa844',s:'#5fb8c8',e:'duck',acc:'hat',w:27,r:59,d:72,f:77,it:'vanity',love:'fruit',g:['stoneb','arch','gemf'],say:['오늘 내 모자 어때? 꽥, 멋지지?','걸을 때 뒤뚱거리는 게 요즘 유행이래.','비가 와도 깃털이 안 젖어. 부럽지?','거울을 보면 늘 멋진 오리가 있어.','소미 옷도 정말 멋져!']},
 popo:{n:'포포',j:'그림 그리는 판다',c:'#ffffff',c2:'#ffffff',s:'#ee7f9a',e:'panda',acc:'beret',w:22,r:55,d:72,f:81,it:'easel',love:'flower',g:['arch','stonel','fbed'],say:['지금 노을이랑 똑같은 주황색을 찾고 있어.','노랑이랑 파랑을 섞으면 초록이 돼!','빨강에 하양을 섞으면 분홍색이 되는 거 알지?','네 집을 그려 봤어. 지붕이 제일 어려웠어.','색칠할 때는 시간이 정말 빨리 가.']},
 ppuu:{n:'뿌우',j:'마음씨 넓은 코끼리',c:'#a9b9d6',c2:'#ffd3da',s:'#f6c04e',e:'eleph',acc:'none',w:29,r:55,d:70,f:77,it:'plant',love:'stone',g:['well','stoneb','gemtree'],say:['코로 물을 뿌려 주면 꽃들이 좋아해. 뿌우!','무거운 건 내가 들어 줄게.','나는 한 번 만난 친구를 안 잊어버려.','귀를 펄럭이면 시원해져.','다 같이 살아서 정말 좋아.']}};
const geo={};
function model(k,Build){const v=VIL[k],b=new Build,{c,c2,s,e}=v,pan=e==='panda',limb=pan?'#4a4450':c;
 b.ball(.25,0,.43,0,s,1,1.12,.86);b.ball(.2,0,.4,.075,e==='peng'?W:c2,.8,.9,.8);b.ring(.17,.03,0,.62,0,s,Math.PI/2);b.ball(.31,0,.89,0,c,1.06,.95,.96);
 const eye=(x,y,z,r=.034)=>{for(const q of[-1,1]){b.ball(r,q*x,y,z,DK,.85,1.25,.6);b.ball(r*.36,q*x+.01,y+.018,z+.02,W)}},ck=()=>{for(const q of[-1,1])b.ball(.046,q*.2,.82,.215,PK,1,.65,.4)};
 if(pan)for(const q of[-1,1])b.ball(.075,q*.125,.91,.235,'#4a4450',.9,1.15,.5);
 if(e==='frog'){for(const q of[-1,1]){b.ball(.105,q*.16,1.16,.07,c);b.ball(.075,q*.165,1.18,.13,W);b.ball(.042,q*.165,1.18,.19,DK)}b.ball(.2,0,.8,.17,c2,1.2,.55,.7);b.ball(.09,0,.79,.305,'#e07a80',1.2,.18,.3);ck()}
 else{eye(.12,.93,e==='sheep'?.285:.275,pan?.027:.034);ck();
  if(e==='duck'){b.ball(.1,0,.83,.31,c2,1.35,.5,1.1)}else if(e==='peng'){b.ball(.24,0,.86,.115,W,1,.85,.85);eye(.11,.93,.31);b.ball(.055,0,.86,.345,'#ffa63f',1,.8,1.2)}
  else if(e==='eleph'){[[.84,.3,.075],[.77,.36,.066],[.7,.4,.058],[.64,.44,.052],[.61,.5,.047]].forEach(([y,z,r])=>b.ball(r,0,y,z,c))}
  else{b.ball(.12,0,.81,.235,e==='rabbit'?c:c2,1.15,.8,.75);b.ball(.034,0,.855,.325,e==='rabbit'||e==='sheep'?'#e98a96':DK,1.2,.8,.7);b.ball(.02,0,.8,.33,DK,1.6,.5,.4)}}
 for(const q of[-1,1]){if(e==='rabbit'){b.ball(.08,q*.12,1.34,-.01,c,.85,2.5,.55);b.ball(.045,q*.12,1.34,.035,'#ffc3cc',.85,3.1,.4)}
  if(e==='bear'||pan){b.ball(.1,q*.23,1.12,0,pan?'#4a4450':c,1,1,.6);if(!pan)b.ball(.058,q*.23,1.12,.045,c2,1,1,.5)}
  if(e==='cat'||e==='fox'){b.add(new T.ConeGeometry(.105,.22,4),q*.19,1.2,0,c,0,Math.PI/4,-q*.28);b.add(new T.ConeGeometry(.06,.13,4),q*.188,1.185,.045,e==='fox'?DK:'#ffc9b8',0,Math.PI/4,-q*.28)}
  if(e==='dog')b.ball(.1,q*.31,.95,0,c2,.55,1.7,.9);if(e==='squir'){b.ball(.07,q*.17,1.18,0,c,.8,1.4,.6);b.ball(.09,q*.2,.8,.17,c2,1,.9,.8)}
  if(e==='eleph'){b.ball(.2,q*.38,.92,-.03,c,.95,1.15,.28);b.ball(.14,q*.385,.92,.015,c2,.95,1.15,.2)}
  if(e==='sheep')b.ball(.075,q*.32,.93,.02,c2,1.5,.7,.6)}
 if(e==='sheep')for(let i=0;i<13;i++){const a=i*2.4,r=.1+(i%5)*.045;b.ball(.1,Math.cos(a)*r,1.13-r*.35,Math.sin(a)*r-.03,c)}
 if(e==='squir')for(let i=0;i<6;i++)b.ball(.09+i*.013,0,.25+i*.13,-.27-Math.sin(i*.6)*.1,i>3?c2:c);else if(e==='fox'){for(let i=0;i<5;i++)b.ball(.07+Math.sin(i*.75)*.04,0,.25+i*.05,-.24-i*.09,i>3?W:c)}else if(e==='cat')for(let i=0;i<6;i++)b.ball(.04,0,.26+i*.07,-.24-i*.025,i>4?c2:c);else if(e!=='frog')b.ball(e==='rabbit'||e==='sheep'?.085:.06,0,.3,-.25,e==='duck'?c:pan?'#4a4450':c);
 // 꾸밈
 const a=v.acc;if(a==='bow'||a==='bow2'){const y=a==='bow'?1.17:.6,z=a==='bow'?.17:.24,x=a==='bow'?.02:0,q=a==='bow'?'#ff6f91':'#e0484f';for(const r of[-1,1])b.ball(.07,x+r*.08,y,z,q,1.1,.8,.5);b.ball(.035,x,y,z+.02,W)}
 if(a==='scarf'){b.ring(.2,.055,0,.63,0,'#ee6a5c',Math.PI/2);b.box(.1,.22,.04,.1,.42,.225,'#ee6a5c',.02)}if(a==='bell'){b.ring(.18,.022,0,.635,0,'#e0484f',Math.PI/2);b.ball(.045,0,.59,.21,'#ffd23f')}
 if(a==='cap'){b.ball(.27,0,1.02,-.01,'#3f7fd0',1.08,.72,1.05);b.ball(.16,0,1.02,.27,'#2f6ab8',1.2,.16,1)}if(a==='glass'){for(const q of[-1,1])b.ring(.082,.013,q*.12,.93,.31,'#5a4a78');b.cyl(.01,.01,.08,0,.9,.32,'#5a4a78',5,0,Math.PI/2)}
 if(a==='muff'){b.ring(.32,.022,0,.93,0,'#f0607a');for(const q of[-1,1])b.ball(.09,q*.33,.91,0,'#f0607a',.6,1,1)}if(a==='bag'){b.ball(.13,.22,.36,.1,'#a9764a',.7,.9,1);b.ring(.24,.018,0,.45,0,'#a9764a',.0,.0)}
 if(a==='hat'){b.cyl(.24,.24,.03,0,1.12,0,'#4a4a78',20);b.cyl(.15,.16,.2,0,1.14,0,'#4a4a78',18);b.cyl(.163,.163,.05,0,1.15,0,'#f0607a',18)}if(a==='beret'){b.ball(.24,.04,1.16,-.02,'#e0506a',1.1,.4,1.1);b.ball(.025,.04,1.27,-.02,'#e0506a')}
 const arm=new Build;arm.ball(.075,0,-.1,0,e==='peng'||e==='duck'?c:limb,.85,e==='peng'||e==='duck'?2:1.7,.85);arm.ball(.08,0,-.01,0,s);const leg=new Build;leg.ball(.09,0,-.06,0,limb,.95,1.2,.95);leg.ball(.09,0,-.17,.045,e==='duck'||e==='peng'?'#ffa63f':limb,1,.6,1.45);return[b.geo(),arm.geo(),leg.geo()]}
export function friend(k,Build,MAT){const[bg,ag,lg]=geo[k]||(geo[k]=model(k,Build)),g=new T.Group,B=new T.Group;B.add(new T.Mesh(bg,MAT));g.legs=[];g.arms=[];for(const q of[-1,1]){const a=new T.Mesh(ag,MAT),l=new T.Mesh(lg,MAT);a.position.set(q*.26,.55,.02);a.rotation.z=q*.35;l.position.set(q*.115,.225,0);B.add(a,l);g.arms.push(a);g.legs.push(l)}g.add(B);g.body=B;return g}
export const NIGHT=['하암... 이제 꿈나라에 갈 시간이야.','별이 참 많다. 하나, 둘, 셋...','밤에는 반딧불이가 나와서 하나도 안 무서워.','잘 자, 소미야. 내일 또 놀자!'];
export const ANY=['소미섬에 이사 오길 정말 잘했어!','오늘은 뭐 하고 놀 거야?','네가 지은 집 구경했어. 정말 멋지더라!','같이 걸을래? 섬 한 바퀴 돌자!','다른 친구들도 이 섬을 좋아해.'];
