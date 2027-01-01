// 병원 놀이 내용. 환자·증상은 뒤에 더하면 늘어남(이름 열쇠는 일기에 적히니 바꾸지 말 것)
// at: 그림 안의 자리(가로, 세로 비율) — h 이마, c 가슴, m 입, l 다리
const ANIMAL_AT = { h: [.5, .2], c: [.5, .65], m: [.5, .43], l: [.28, .87] };
const KID_AT = { h: [.5, .17], c: [.5, .55], m: [.5, .37], l: [.24, .84] };
const ELDER_AT = { h: [.5, .15], c: [.5, .6], m: [.5, .34], l: [.34, .88] };
const P = {
  a: {
    dog: ['강아지 콩이'], cat: ['고양이 나비'], rabbit: ['토끼 토토'], hamster: ['햄스터 땅콩'], chick: ['병아리 삐약이'],
    bear: ['아기 곰 꿀이'], panda: ['판다 바오'], fox: ['여우 단풍이'],
    turtle: ['거북이 느림이', { h: [.22, .25], c: [.55, .45], m: [.16, .55], l: [.3, .86] }]
  },
  k: {
    boy1: ['준우'], boy2: ['도윤'], boy3: ['하준'], girl1: ['서아'], girl2: ['하은'], girl3: ['지유'],
    baby: ['아기 봄이'], granny: ['할머니', ELDER_AT], grandpa: ['할아버지', ELDER_AT]
  }
};
const TOOL = {
  stetho: '청진기', thermo: '체온계', bandaid: '반창고', bandage: '붕대', medicine: '물약',
  ice: '얼음주머니', magnifier: '돋보기', blanket: '담요', snack: '간식'
};
// 단계: [도구, 자리, 하는 방법, 안내]  방법: tap 여러 번 톡, hold 꾹, find 찾기, rub 문지르기, drop 놓기
const STEP = {
  listen: ['stetho', 'c', 'tap', '청진기로 소리를 들어요. 콩콩 세 번 톡!'],
  temp: ['thermo', 'm', 'hold', '체온을 재요. 삐 소리가 날 때까지 꾹!'],
  tempE: ['thermo', 'c', 'hold', '체온을 재요. 삐 소리가 날 때까지 꾹!'],
  find: ['magnifier', 'l', 'find', '돋보기를 끌어서 아픈 곳을 찾아요'],
  findH: ['magnifier', 'h', 'find', '돋보기를 끌어서 아픈 곳을 찾아요'],
  aid: ['bandaid', 'l', 'drop', '반창고를 살살 붙여요'],
  wrap: ['bandage', 'l', 'rub', '붕대를 왔다 갔다 감아요'],
  iceH: ['ice', 'h', 'hold', '얼음주머니를 이마에 대고 꾹!'],
  iceL: ['ice', 'l', 'hold', '얼음주머니를 대고 꾹!'],
  med: ['medicine', 'm', 'tap', '의사 선생님이 정해 준 만큼, 딱 한 숟가락 톡!', 1],
  cover: ['blanket', 'c', 'drop', '담요를 포근하게 덮어 줘요'],
  feed: ['snack', 'm', 'tap', '간식을 하나씩 톡톡톡!']
};
const SICK = {
  fever: { icon: 'sy_fever', name: '열이 나요', say: '몸이 뜨끈뜨끈해요…', steps: ['temp', 'iceH', 'med'] },
  cold: { icon: 'sy_fever', name: '감기 기운', say: '콜록콜록, 으슬으슬해요.', steps: ['listen', 'temp', 'cover'] },
  scrape: { icon: 'sy_wound', name: '살짝 긁혔어요', say: '놀다가 콩 넘어졌어요.', steps: ['find', 'aid'] },
  sprain: { icon: 'sy_wound', name: '다리를 삐끗', say: '다리가 욱신욱신해요.', steps: ['find', 'iceL', 'wrap'] },
  bump: { icon: 'sy_wound', name: '머리에 콩', say: '머리를 콩 부딪혔어요.', steps: ['findH', 'iceH'] },
  hungry: { icon: 'sy_tummy', name: '배가 꼬르륵', say: '배에서 꼬르륵 소리가 나요.', steps: ['listen', 'feed'] }
};
const REWARD = { st_star: '별', st_heart: '하트', st_crown: '왕관' };
const DECO = { de_pot: '화분', de_teddy: '곰인형', de_balloon: '무지개 풍선' };
