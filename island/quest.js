// 소미섬의 할 일(2026-12-28 사용자 부탁: 소미가 할 일을 하나씩 하며 놀이를 배우게. 같은 날 '어린아이의 눈으로 직관적이고 쉽게' 고침). 길잡이는 파랑새 포포(새로 지어낸 친구)
// 원칙: 글보다 그림과 손짓, 한 번에 한 문장(소리 내어 읽어 줌), 필요한 물건은 포포가 손에 쥐여 줌, 설명 창은 짧게
// CH: [묶음 이름, 시작할 때 포포의 한마디, 다 하면 받는 작업대 물건, [[열쇠, 짧은 이름, 그림, 받는 재료, 쥐여 줄 물건, 해냈을 때 덧붙일 말]...], 색]
// 열쇠는 기록(S.ev)에 들어가니 바꾸지 말 것. 새 할 일은 한 줄 더하고 game.js의 ev('열쇠')와 QS에 어디를 가리킬지 적기. 하고 싶은 것부터 해도 되고 잠긴 것은 없음
export const GUIDE='포포';
export const CH=[
 ['우리 집','내가 살 집을 지어 볼까?','logtable',[['house','집 짓기','b:hut',{wood:3},'b:hut','가방에 다른 집도 많아요'],['furni','침대','bed',{wood:2},'bed','가방에 가구가 가득해요'],['fly','날기',88,{flower:2},0,"내려올 때는 '날기'를 한 번 더 톡!"]],'#ffe3ea'],
 ['친구','동물 친구들이 소미를 기다려!','arch',[['talk','인사','v:',{flower:3}],['gift','선물','m:flower',{fruit:2}],['bug','곤충','g:lady',{branch:2}]],'#e3f3ff'],
 ['만들기','나무랑 돌을 모아서 멋진 걸 만들자!','branchl',[['tree','나무','m:wood',{wood:2},'t:tool'],['rock','바위','m:stone',{wood:3}],['craft','만들기','logchair',{shell:2}],['fish','낚시','f:clown',{shell:3},'t:rod']],'#fff0cf'],
 ['텃밭과 요리','딸기를 키워서 맛있는 걸 만들자!','sprink',[['till','밭 갈기','t:hoe',{},'t:hoe'],['seed','심기','e:strawb',{},'e:strawb','가방에 다른 씨앗도 있어요'],['water','물 주기','t:can',{}],['pick','따기','m:strawb',{strawb:3}],['cook','요리','dshake',{wheat:4}]],'#e2f6d3'],
 ['박물관','땅속에 공룡 뼈가 숨어 있대!','bearst',[['fos','공룡 뼈','s:trexh',{stone:3}],['museum','박물관','b:museum',{gem:1},'b:museum'],['show','구경','s:ammo',{gem:1}]],'#f1e6d6'],
 ['바다와 별','바닷속이랑 밤하늘도 구경 가자!','starl',[['clean','바다','c:stag',{shell:3}],['wish','별똥별','m:star',{star:3}]],'#e6e2ff']];
export const bird=b=>{const B='#6db9f2',D='#4a97d8',W='#fffaf2',K='#3d3346',O='#ffb03a';b.ball(.3,0,.34,0,B,1,1,1);b.ball(.22,0,.28,.13,W,1,1,.8);b.ball(.23,0,.66,.05,B);for(const s of[-1,1]){b.ball(.045,s*.1,.7,.25,K);b.ball(.016,s*.09,.718,.29,W);b.ball(.045,s*.15,.62,.22,'#ffb3c4',1,.7,.5);b.ball(.15,s*.29,.37,-.03,D,.5,1.1,1.2);b.cyl(.02,.02,.1,s*.09,-.02,.05,O,6)}b.cyl(0,.05,.12,0,.6,.27,O,8,Math.PI/2);b.ball(.05,0,.92,0,D,.7,1.7,.7);b.ball(.04,.05,.9,-.03,D,.7,1.5,.7);b.ball(.12,0,.3,-.33,D,.7,.4,1.6)};
export const FINGER='<svg viewBox="0 0 64 72" width="64" height="72"><path d="M24 6c4 0 7 3 7 7v18l3-1c4-1 6 1 7 4 4-1 7 0 8 4 4-1 7 2 7 6v10c0 9-6 15-15 15H31c-6 0-9-3-12-8L9 45c-2-4 0-7 3-8 2 0 4 0 5 2V13c0-4 3-7 7-7z" fill="#fff" stroke="#c94f74" stroke-width="4" stroke-linejoin="round"/></svg>';
