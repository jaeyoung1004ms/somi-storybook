// 배움 골목(마을 오른쪽 동네)과 반짝이 거리(왼쪽, 코드 이름 home)의 놀이. 여는 날을 적으면(예: '2027-01-10') 그날 아침 6시부터 열리고 우체통에 소식이 옴. 비어 있거나 전이면 이름표에 여는 날이 보임.
// 새 건물은 tools/village.py의 alley 윤곽, play/index.html의 AREA.alley 자리도 더할 것. 미리 보기: play/?new=1
const NEWPLAY=[
  {k:'shop',n:'소미네 가게',s:'물건을 팔고 거스름돈을 줘요',img:'../closet/img/u_counter.webp',open:'2026-12-25'},
  {k:'write',n:'소미 작가의 방',s:'그림을 그리고 글을 써서 책을 만들어요',img:'../closet/img/u_desk.webp',open:'2026-12-26'},
  {k:'clock',n:'시계탑',s:'바늘을 돌리면 하늘이 바뀌어요',img:'../closet/img/u_faceclock.webp',open:'2026-12-27'},
  {k:'puzzle',n:'퍼즐 놀이관',s:'크로스퍼즐과 그림 스도쿠를 풀어요',img:'../closet/img/u_toybox.webp',open:'2026-12-28'},
  {k:'world',n:'세계 여행 기차역',s:'기차를 타고 다른 나라에 놀러 가요',img:'../world/img/loco.webp',open:''}, // 여는 날은 사용자가 정함
  {k:'battle',a:'home',n:'패션쇼장',s:'주제에 맞게 꾸미고 런웨이에서 겨뤄요',img:'../closet/img/u_trophy.webp',open:'2026-12-30',go:'../closet/?go=battle'}, // 여는 날은 closet/battle.js의 BATTLE_OPEN과 같게
  {k:'nail',a:'home',n:'소미 네일 가게',s:'손톱을 칠하고 예쁘게 꾸며요',img:'../nail/img/b1.webp',open:'2026-12-31'},
  {k:'house',a:'plaza',n:'소미네 집',s:'방을 짓고 가구를 놓고 함께 살아요',img:'../house/icon.webp',open:'2027-01-01'},
  {k:'duel',a:'plaza',n:'아빠 대 소미',s:'태블릿 하나로 아빠랑 겨뤄요',img:'../closet/img/u_seesaw.webp',open:'2027-01-02'},
  {k:'island',a:'plaza',n:'소미섬',s:'블록을 쌓고 캐며 나만의 섬을 만들어요',img:'../closet/img/u_sandcastle.webp',open:'2027-01-03'}, // 광장의 모래성으로 들어감(play/index.html의 ON). 그 전에 만든 블록 섬(survive/)은 이것으로 바뀜
  {k:'tower',a:'plaza',n:'계산 탑 오르기',s:'답이 적힌 구름을 밟고 올라가요',img:'../closet/img/v_star.webp',open:'2026-12-29'} // 보물의 성 안에서 들어감(castle/index.html의 단추). 광장의 시소로 들어감(play/index.html의 ON). a: 있는 동네(plaza 마을 광장, 없으면 배움 골목). 반짝이 거리로 가는 길은 그 동네 놀이가 하나라도 열린 날부터 보임
];
const GO=x=>x.go||`../${x.k}/`; // 들어가는 주소. 다른 앱 안에 있는 놀이는 go를 적음
