// 배움 골목(마을 오른쪽 동네)의 놀이. 여는 날을 적으면(예: '2027-01-10') 그날 아침 6시부터 열리고 우체통에 소식이 옴. 비어 있거나 전이면 이름표에 여는 날이 보임.
// 새 건물은 tools/village.py의 alley 윤곽, play/index.html의 AREA.alley 자리도 더할 것. 미리 보기: play/?new=1
const NEWPLAY=[
  {k:'shop',n:'소미네 가게',s:'물건을 팔고 거스름돈을 줘요',img:'../closet/img/u_counter.webp',open:'2026-12-25'},
  {k:'write',n:'소미 작가의 방',s:'그림을 그리고 글을 써서 책을 만들어요',img:'../closet/img/u_desk.webp',open:'2026-12-26'},
  {k:'clock',n:'시계탑',s:'바늘을 돌리면 하늘이 바뀌어요',img:'../closet/img/u_faceclock.webp',open:'2026-12-27'},
  {k:'puzzle',n:'퍼즐 놀이관',s:'크로스퍼즐과 그림 스도쿠를 풀어요',img:'../closet/img/u_toybox.webp',open:'2026-12-28'},
  {k:'battle',n:'패션쇼장',s:'주제에 맞게 꾸미고 런웨이에서 겨뤄요',img:'../closet/img/u_trophy.webp',open:'2026-12-30',go:'../closet/?go=battle'} // 여는 날은 closet/battle.js의 BATTLE_OPEN과 같게
];
const GO=x=>x.go||`../${x.k}/`; // 들어가는 주소. 다른 앱 안에 있는 놀이는 go를 적음
