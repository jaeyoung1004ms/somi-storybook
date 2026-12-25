// 보물의 성: 하늘에서 온 선물 속 보물. 마을(play)과 성(castle)이 함께 씀. [그림, 이름, 눌렀을 때 하는 말]
// 보물을 더할 때는 뒤에 이어 적기만 할 것(이름은 모은 기록의 열쇠). 15개가 진열장 한 칸이고 16번째부터는 새 방이 됨. play/sw.js와 castle/sw.js의 FILES에도 그림을 더할 것
const GEMS=[
  ['v_star','반짝별','밤하늘에서 제일 반짝이던 별이에요!'],['v_moon','초승달','잘 때 머리맡에 두면 좋은 꿈을 꿔요.'],['v_rainbow','무지개','비가 그친 뒤에 살짝 담아 왔어요.'],['v_heart','사랑의 하트','아빠 마음이 가득 들어 있어요!'],['v_pinwheel','바람개비','후~ 하고 불면 빙글빙글 돌아요.'],
  ['v_teddy','곰인형','꼭 안아 주면 기분이 좋아져요.'],['y_bouquet','꽃다발','향기로운 꽃을 한 아름 모았어요.'],['y_camera','사진기','찰칵! 오늘의 소미를 남겨요.'],['y_uke','우쿨렐레','띠리링~ 노래를 불러 볼까요?'],['y_wand','요술봉','무슨 소원을 빌까요?'],
  ['v_macaron','마카롱 탑','딸기맛, 민트맛, 무슨 맛부터 먹을까요?'],['v_lollipop','빙글 사탕','핥아도 핥아도 줄지 않는 사탕이에요.'],['v_party','축하 케이크','촛불을 후~ 불어 봐요!'],['v_cocoa','따뜻한 코코아','마시멜로가 동동 떠 있어요.'],['v_candyfloss','솜사탕 구름','구름을 막대에 돌돌 말았어요.']
];
// 기록 somi-gems: got 받은 날, fresh 아직 성에서 안 본 것, d·n 오늘 받은 수(하루 DAILY개)
const DAILY=3,gday=()=>{const d=new Date;return`${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`};
const Gem={
  read(){const s=get('somi-gems',null)||{};return{...s,got:s.got||{},fresh:s.fresh||[],d:s.d||'',n:s.n||0}},
  left(){const s=Gem.read();return GEMS.filter(g=>!s.got[g[0]])},
  ready(){const s=Gem.read();return Gem.left().length>0&&(s.d!==gday()||s.n<DAILY)},
  // 새 보물 하나. 기록부터 남기므로 도중에 앱을 꺼도 사라지지 않음
  take(){if(!Gem.ready())return null;const s=Gem.read(),L=Gem.left(),g=L[Math.random()*L.length|0];if(s.d!==gday()){s.d=gday();s.n=0}s.n++;s.got[g[0]]=gday();s.fresh.push(g[0]);put('somi-gems',s);return g},
  seen(){const s=Gem.read();s.fresh=[];put('somi-gems',s)}
};
