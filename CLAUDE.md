# 소미의 동화책 (somi-storybook)

GitHub Pages로 배포되는 아이용 전자 동화책 PWA. 빌드 과정 없음 — 파일을 main에 올리면 1~2분 뒤 반영됨.

## 저장소 기록
- 2026-12-25 용량 때문에 `main`과 `pickle-closet`의 옛 기록을 지우고 새로 시작함(사용자 결정). 그 전에 받아 둔 저장소는 새로 받을 것. 다시 쓸 피클 원본(마을 배경, 건물, 머리)은 `originals` 브랜치에 모아 두고, 새 원본도 나중에 또 필요하면 여기에 넣은 뒤 보관함에서 지울 것.

## 책 추가·수정 규칙
1. **PDF 용량 최적화 필수**: 올리기 전에 `python3 tools/optimize_pdf.py 원본.pdf books/이름.pdf 85 1600` 실행 (이미지를 JPEG로 재압축, 글자는 그대로). 한 권 약 1.5~2MB가 정상. 15MB 이상이면 최적화가 안 된 것.
2. **파일 이름은 영어 소문자+하이픈** (예: `somi-tokyo-magic-cat.pdf`). 한글·띄어쓰기 금지.
3. **수정본은 반드시 새 파일 이름**: 태블릿 서비스 워커가 PDF를 파일 주소로 영구 저장하므로, 같은 이름으로 덮어쓰면 예전 버전이 계속 보임. `-v2`, `-v3`처럼 버전을 올리고 옛 파일은 `git rm`. (sw.js가 books.json에 없는 옛 파일을 기기에서 자동 삭제함)
4. **표지 이미지**: `pdftoppm -f 1 -l 1 -jpeg -jpegopt quality=85 -scale-to-x 480 -scale-to-y -1 -singlefile books/이름.pdf books/covers/이름` → `books/covers/이름.jpg`. 표지가 바뀌면 표지 파일 이름도 새로.
5. **books.json 항목**: `id`(버전 없는 고정 이름 — 읽던 쪽 기록의 키라서 바꾸지 말 것), `title`, `author`, `pdf`, `cover`, `category`, `series`/`volume`(시리즈일 때), `tags`, `added`(YYYY-MM-DD), 제목이 길면 `short`(책장에 보일 12자 안팎). 화 단위 시리즈는 `"volumeUnit": "화"`. 저장 후 JSON 문법 검사.
6. **카테고리(책장 맨 앞 칩)**: 지금은 `솜솜미온느 시리즈`(솜솜미온느 주인공 동화)와 `과학책 시리즈`(은우·다솜·지후의 과학 탐험 등) 두 가지. 세부 분류(마법·판타지, 여행·모험 등)는 `tags`에 넣음. 새 시리즈의 칸 이름을 줄이고 싶으면 `index.html`의 `SHELVES`에 한 줄 추가.
7. **숨김**: `"hidden": true`인 책은 앱 책장에 안 보임(파일은 그대로). 사용자가 `admin.html`(책장 관리 페이지)에서 직접 켜고 끄므로, books.json을 다시 쓸 때 기존 `hidden` 값을 지우지 말 것.

8. **피클 자동 등록**: 피클이 `pickle-inbox` 브랜치의 `inbox/`에 `영어-이름.pdf` + `영어-이름.json`(title, author, category, series, volume, volumeUnit, tags)을 올리면 `.github/workflows/pickle-inbox.yml`이 `tools/process_inbox.py`로 위 1~5번 규칙대로 처리해 main에 숨김 상태로 등록하고, `pickle-inbox`를 main과 같게 되돌린다. 이미 있는 id면 수정본으로 보고 `-vN` 새 파일로 교체(공개 상태 유지).

## 앱 파일
- `index.html`: 책장(시리즈마다 나무 책장 한 칸, 옆으로 밀어 봄. 맨 위 칸은 읽던 책과 새 책. 찾기 단추로 이름·초성 찾기와 골라 보기) + 뷰어(가로: page-flip 책 넘김, 세로: 스크롤). 칸 이름과 순서, 장식은 `SHELVES`(새 시리즈는 저절로 새 칸), 받침대의 짧은 제목은 `shortTitle()`이 만들고 길면 books.json에 `short`를 적음. 나뭇결·장식·글꼴은 `lib/shelf/`.
- `admin.html`: 책장 관리 페이지. 책별 보이기/숨기기 스위치 → GitHub Contents API로 books.json 커밋(사용자의 fine-grained 토큰, 브라우저 localStorage에만 저장).
- `sw.js`: 오프라인 캐시. `index.html`/라이브러리를 바꿔도 반영이 안 되면 맨 위 `VERSION` 숫자를 올릴 것.
- **앱 나누기**: 옷장이 동화책 주소 아래에 있으므로 `manifest.json`의 `scope`는 `./index.html`로 둘 것(`./`로 넓히면 옷장이 동화책 앱으로 열림). `id`도 바꾸지 말 것. `sw.js`는 `somi-` 캐시만 지움. 초성 퀴즈(`quiz/`)도 자기 `manifest.json`(id `/somi-storybook/quiz/`)·`sw.js`(`quiz-` 캐시)로 따로 설치됨. 이 저장소에 앱을 더 만들 때도 똑같이 할 것.
- `lib/`: pdf.js 3.11.174, page-flip 2.0.7 (CDN 대신 로컬. page-flip에는 .min.js가 없음)

## 소미의 놀이터 (`play/`)와 색칠 놀이방 (`paint/`)
- **소미 태블릿에는 이 저장소의 앱 하나만 있음('소미의 놀이터', 2026-12-25 전까지 이름은 '소미의 동화책').** `manifest.json`의 이름만 바꾸고 파일 위치, `id`, `scope`, `start_url`은 바꾸지 말 것. 그래서 `index.html`이 켜질 때 전체 화면 틀(iframe `#play-shell`)로 `play/`를 먼저 띄우고, 옷장·공방·퀴즈·색칠도 그 틀 안에서 열림(앱 범위를 벗어나면 주소창이 보임). 여는 시각은 `index.html`의 `PLAY_OPEN`, `?play=1`은 미리 보기, `?book=1`은 책장 먼저.
- `play/index.html`: 마을. **동네가 셋**: `home` 반짝이 거리(왼쪽), `plaza` 마을 광장, `alley` 배움 골목(오른쪽). 건물·이름표·길은 `AREA`, 톡 누르는 자리는 `live.js`의 `MAPS`, 화살표나 옆으로 밀기로 `travel()`. 동네를 더할 때도 같은 방식(비슷한 게임은 한 건물에 모음). 배움 골목도 네 계절(원본은 `originals` 브랜치의 `alley/`. 네 장을 한 폴더에 모아 `python3 tools/village.py alley 폴더`가 밤 그림·건물·`alley.js`를 만들고 시계판을 비움. 바늘은 앱이 그림. 눈 없는 계절의 지붕 윤곽은 `DRY`). 건물 네모가 서로 겹치면 나중 것이 위라서 이름표를 덮지 않게 순서를 볼 것. 우체통은 `closet/made.js`의 NEWS, 공개된 새 책, `paint/pages.js`의 새 도안을 모아 알림(본 것은 localStorage `somi-play`). 마을은 피클의 수채화 한 장(`play/img/village_계절_d|n`, 2400x1500 원본은 `originals` 브랜치의 `village/`). 새 배경을 받으면 `python3 tools/village.py 폴더`(밤 그림과 고르면 환해질 건물 `t_계절_건물`, `town.js`를 만듦). 구도가 바뀌면 그 안의 윤곽·창문과 `play/index.html`의 TAG·TIP·ON·ME를 다시 맞추고 `play/sw.js` VERSION을 올릴 것. 봄 3~5월, 여름 6~8월, 가을 9~11월, 겨울 12~2월, 18시부터 밤. 광장 소미는 `tools/plaza.py`(피클의 plaza01·02)가 오린 `somi_*`이고 옷은 `outfit()`이 날짜와 시각으로 고름. 예전 3D 마을(블렌더)은 `originals` 브랜치의 `village-3d/`에 있음. 처음 한 번 선물 상자(`gift`)가 나옴.
- `paint/index.html`: 색칠. 도안은 `tools/paint_pages.py`(옷장 그림에서 선을 뽑아 장면 구성, 피클이 그린 선 그림은 `add 이름 "제목" 그림.png`). 옷장 그림으로 만든 도안은 물건 번호로 물건과 배경이 한 칸이 되지 않게 막음(`check`로 검사). 만든 뒤 `paint/sw.js`의 FILES에 이름을 더하고 VERSION을 올릴 것. 칠한 그림은 IndexedDB `somi-paint`. 2026-12-26 소미가 주인공인 도안 등 12장을 더해 34장(`somi()`가 마을의 소미 그림에 머리 둘레 선을 진하게 그어 칸을 나눔). 검은 무늬가 있는 판다는 무늬가 사라지므로 쓰지 말 것. 새 도안은 `pages.js` 맨 앞에 둠.
- **소리와 효과**: `lib/sound.js`의 `Fx`(놀이터·색칠·퀴즈·도서관 공용, 녹음 파일 없이 만듦. 오르골은 저작권이 끝난 노래만). 고치면 네 곳 `sw.js`의 VERSION을 모두 올릴 것. 놀이터에서 톡 누르면 반응하는 것(강·다리·나무·덤불 속 동물·집·가로등·달·풍선·소미 말)은 모두 `play/live.js`, 자리는 1920x1200 그림 기준이라 구도가 바뀌면 다시 맞출 것. 사용자 원칙: 디테일은 좋지만 어색하거나 오류가 나면 안 하느니만 못함 → 확대 그림과 느린 기기 속도(CPU 4배 느리게)로 확인. 그림자 흐림(`shadowBlur`)과 움직이는 것의 `filter`는 태블릿에서 무거움. 건물 소리는 `DOOR`, 곡은 `tunes()`. 소리 끄기 `somi-closet-mute`(옷장과 같음), 음악 끄기 `somi-music`.
- 각 앱의 '놀이터' 단추는 `../play/`로 감. 모양은 모두 왼쪽 위(10px)의 흰 알약 단추에 집 그림과 `놀이터` 글자(높이 50, 작은 화면 42). 새 앱을 만들면 같은 단추와 자기 서비스 워커를 두고, 맨 위 `sw.js`에서 그 폴더를 빼 줄 것.

## 새 놀이: 소미네 가게(`shop/`), 작가의 방(`write/`), 시계탑(`clock/`), 퍼즐 놀이관(`puzzle/`)
- 배움 골목의 건물로 들어감. 열리기 전이면 이름표에 '내일', '3일 뒤'가 보임. **여는 날은 `play/new.js`의 `open`**에 적음(비어 있으면 닫힘). 미리 보기는 `play/?new=1`. 함께 쓰는 모양과 소리는 `play/kit.css`·`play/kit.js`. 고치면 세 앱 `sw.js`의 VERSION도 올릴 것.
- 2026-12-25 main에 합침(사용자 결정: 가게 25일, 작가의 방 26일, 시계탑 27일, 퍼즐 28일). 날짜가 적힌 놀이는 열리기 전에도 마을이 미리 저장해 두어 와이파이 없이도 그날 열림. 다음 새 놀이도 `play/new.js`에 한 줄 더하고 날짜는 사용자가 정함. 건물은 배움 골목에 남은 빈터 한 곳에 올림(`MAPS.alley.YARD`).
- 가게: 물건은 `shop.js`의 `GOODS`, 단계는 `LV`. 디자인 공방에서 만든 옷은 `closet/studio.js`가 남기는 작은 그림(localStorage `somi-design-pics`)으로 팔 수 있음. 기록 `somi-shop`.
- 소미 반응(2026-12-26): 가게에서 계산하는 것을 좋아함 → 4단계(똑같은 물건 2~5개, 구구단) 더함. 작가의 방은 어떻게 하는지 몰라 함 → 첫 화면에 세 갈래(이야기 골라서 만들기 `wizard()`·`tale()`, 보기 책 `SAMPLE`, 빈 책)와 한 곳씩 비추는 안내 `coach()`를 둠. **새 놀이는 빈 화면으로 시작하지 말고 처음 할 일을 하나 크게 보여 줄 것.**
- 작가의 방: 소미가 쓴 책은 그 기기의 IndexedDB `somi-write`에만 있음(서버로 보내지 않음). 저장 모양을 바꿀 때 옛 책이 열리게 할 것.
- 시계탑: 단계 `LV`, 이야기 `DO`·`DAY`. 기록 `somi-clock`.
- 퍼즐 놀이관(`puzzle/`): 크로스퍼즐 판은 `tools/cross_make.py`가 초성 퀴즈 낱말로 짜서 `cross.js`에 적음(있는 판은 바꾸지 말고 더하기만). 스도쿠는 `sudoku.js`가 찍지 않고 풀리는 판만 만듦. 새 퍼즐(블록, 짝 맞추기 등)은 이 놀이관 안에 더할 것. 기록 `somi-puzzle`.
- **화면 크기 확인**: 새 화면은 1280x800만 보지 말고 낮은 화면(1024x600, 휴대폰 눕힘 844x390)과 세로(800x1280, 390x760)도 볼 것. 2026-12-26 보물의 성이 낮은 화면에서 넘치고 스크롤도 안 됐음(격자 줄을 `minmax(0,1fr)`로 하지 않아서).
- 공통 원칙: 틀려도 별이 줄지 않고, 힌트가 차례로 자세해짐.

## 소미네 집 (마을 광장의 공사장, 짓는 중)
- 공사장(`soon`)은 토카보카 같은 '소미네 집' 자리로 정함(2026-12-25, 사용자 결정). 지금은 `live.js`의 `build()`로 소미가 지붕 색을 고르고(`somi-house-plan`의 `roof`) 완성 그림 팻말이 섬. 다음: 피클의 벽·지붕 그림 → 침실부터 열기 → 주방·욕실·거실. 침실 시험판은 claude.ai 아티팩트(add221c7-aacd-416a-aba8-bdd2884c5b8f)에 있고 소미 반응을 보고 이어 감. 성의 보물(`somi-gems`)을 집에 놓을 수 있게 할 것.
- 배움 골목 빈터 후보: 멜로디 공방, 세계 여행 기차역(도쿄가 첫 역).

## 보물의 성 (`castle/`)
- 하늘의 풍선(`play/live.js`의 `sky()`)에서 받은 선물 → `treasure()` 카드 → 마을 광장의 성에 모임. 목록·기록은 `play/gems.js`(`GEMS`, localStorage `somi-gems`). 하루 3개, 겹치지 않음, 다 받은 날은 하트와 별만 나옴(사용자 결정).
- 보물은 `GEMS` 뒤에 이어 적기만 할 것. 15개가 진열장 한 칸이고, 다음 15개부터는 새 방(아직 없음, 소미 반응을 보고 더하기로 함. 빠르면 2026-12-29에 한 칸이 참). 나중에 소미네 집을 꾸미는 물건으로도 쓸 계획. 성 안 배경은 임시 SVG라 피클 그림을 받으면 바꿀 것.

## 피클에게 한꺼번에 부탁한 그림 (2026-12-25, 56장. 목록은 pickle-closet의 REQUEST.md)
- 사용자 의견: 피클에게는 한 번에 많이 부탁해도 됨. 앞으로 만들 놀이의 그림도 미리 부탁해 둘 것.
- `nail`·`item43`~`48`·`room10` 네일 가게, `build02`~`07` 네일 가게·기차역·멜로디 공방·소미네 집(지붕은 회색, 앱이 색을 입힘)·케이크 주방·동물 병원, `somi-home-winter` 세 번째 동네(울타리 없는 빈터 다섯 곳, `village.py`의 `LOT`으로 세움), `wide01`~`06` 소미네 집 방들·마당·성 안(가로 1536x1024), `item49`~`54` 집 물건, `item55`~`58` 케이크 꾸미기, 나머지는 옷장 새 옷. 케이크 주방과 동물 병원은 제안만 한 것이라 만들기 전에 사용자에게 물을 것.

## 패션 배틀 (`closet/battle.js`, 2026-12-30에 열림, 사용자 결정)
- 반짝이 거리의 **패션쇼장** 건물로(2026-12-26 배움 골목에서 옮김, 사용자 결정) 들어감(주소 `closet/?go=battle`, 미리 보기로도 씀). 여는 날은 `play/new.js`의 `open`과 `battle.js`의 `BATTLE_OPEN`(옷장 미션 창의 단추) **두 곳을 같게**. 옷장 안에 있는 놀이라 `new.js`에 `go`가 있음.
- 배움 골목에는 울타리 두른 빈터가 두 곳 남음: 기차역과 멜로디 공방 자리. 세우는 법은 `tools/village.py`의 `LOT` 설명.
- 이겨서 받는 옷은 `index.html`의 `BGIFT`(3승 오로라 원피스, 6승 하늘 보석 왕관, 10승 눈의 여왕 드레스). 받기 전에는 옷장에 안 보임.
- 주제 `TH`는 옷 이름 속 낱말로 맞는지 판단하므로 새 옷은 이름만 잘 지으면 저절로 점수에 들어감. 상대 `RV` 열 명은 뒤로 갈수록 겨냥 점수가 높음. 소미와 상대를 같은 `judge()`로 채점하고 이유를 보여 줌(운으로 정하지 말 것).
- 꾸미는 동안 원래 옷은 `somi-battle`의 `back`에 두었다가 돌려놓음. 배틀에서 한 화장은 끝난 뒤에도 남음.
- **네일 놀이는 옷장과 따로 된 앱**으로 만들기로 함(사용자 결정). 

## 반짝이 거리와 네일 가게 (`nail/`, 2026-12-26 만듦)
- **반짝이 거리**(처음 이름 소미네 동네. 소미네 집은 마을 광장에 있어서 2026-12-26 바꿈, 사용자 결정): 마을 광장 왼쪽의 세 번째 동네(`area` 이름 `home`). 꾸미기 놀이를 모음: 네일 가게, 패션쇼장. 길은 이 동네 놀이가 하나라도 열린 날부터 보임(`play/new.js`의 `a:'home'`). 동네 차례는 `play/index.html`의 `WAY`, 그림 이름은 `ART`, 자리는 `AREA.home`·`MAPS.home`. 지금은 겨울 그림뿐이라 다른 계절에도 겨울이 나옴 → 피클에게 봄·여름·가을 부탁함. 받으면 `originals`의 `home/`(배경과 `build02.png`), `building/build01.png`과 한 폴더에 모아 `python3 tools/village.py home 폴더`, `play/sw.js` VERSION 올리기. 겨울이 아닐 때는 이글루·썰매(`ON.home`)와 언 연못(`skate`)도 바꿀 것.
- 건물은 `village.py`의 `LOT`에 한 줄(그림, None, 가운데 x, 바닥 y, 너비)과 `LWIN`(밤에 켜질 창문)으로 세움. 남은 빈터 세 곳(왼쪽 뒤, 가운데 앞, 오른쪽 앞): 케이크 주방·동물 병원 자리(만들기로 정하면).
- **네일 가게**: 씻기 → 다듬기 → 색칠 → 장식 → 말리기 → 반지. 마음대로 꾸미기와 주문 받기(`OR`, 운이 아니라 바라는 것 목록으로 확인). 색 `COL`, 무늬 `PAT`, 장식 `CH`는 뒤로 이어 적으면 늘어남. 그림은 `python3 tools/nail_make.py 폴더`(원본 `originals`의 `nail/`). 기록 `somi-nail`. 2026-12-31에 열림(사용자 결정, `play/new.js`의 `open`).

## 메이크업 방 (`closet/makeup.js`, `closet/face.js`, 2026-12-25 만듦)
- 들어가는 곳: 배틀에서 꾸미는 중의 '메이크업' 단추, 옷장 표정 칸 맨 위 단추(배틀이 열리는 날부터 보임), 미리 보기 `closet/?go=makeup`. 세안(거품·물·수건·팩) → 립·볼·눈 → 반짝이와 스티커. 배틀 점수에는 넣지 않음(소미가 좋아하면 '메이크업 점수'를 더하기로 함).
- 화장은 옷차림에 `mk`로 저장되고 인형 얼굴에도 그대로 보임. 색은 `face.js`의 `COL`에 더하면 늘어남(그림 필요 없음). 새 스티커는 `tools/closet_makeup.py`에 그림을 더하고 `ST`에 이름을 적음. 원본은 `originals`의 `makeup/`.
- 새 표정을 넣으면 눈두덩 자리를 `face.js`의 `EYE`에 적을 것(감은 눈, 가늘게 뜬 눈). 입술 자리는 표정 그림에서 저절로 찾음. `face.js`는 `clean()`이 쓰므로 먼저 불러와야 함.

## 초성 퀴즈 놀이방 (`quiz/`)
- **문제 고치기**: 원본은 `quiz/index.html`의 `LEVELS`·`ITEMS`(한 줄에 한 문제). 많이 고칠 때는 `python3 tools/quiz_share.py export 파일.json` → 고치기 → `check` → `apply`. 피클과는 공유하지 않기로 함(2026-12-24, 사용자 결정).
- `quiz/index.html` 한 파일. 단계·장은 `LEVELS`, 1단계 문제는 `ITEMS`, 2~5단계는 `MORE`(5개씩 한 장, 초성은 저절로 만들어짐). 한 단계는 25문제(`PER`).
- 풀이 기록은 문제 번호로 localStorage `quiz_*`에 저장되므로 **기존 문제의 순서와 번호를 바꾸지 말 것**.
- 새 문제를 더하면 `CLUES`(작은 힌트)에도 같은 순서로 한 줄 추가. 정답을 바로 알 수 없을 만큼만 적을 것.
- 장 그림에 정답이 드러나는 그림(기린·딸기 등)을 쓰지 말 것. 같은 초성·뜻으로 맞는 답이 더 있으면 `ok`, 자주 틀리는 맞춤법은 `typo`에 추가.

## 소미의 옷장 (`closet/`)
종이인형 옷 입히기 PWA, 주소 `/somi-storybook/closet/`. **자세한 설명은 `closet/NOTES.md`에서 필요한 말만 `grep`** (통째로 읽지 말 것: 토큰 절약은 사용자 요청).
- 파일: `index.html` 옷장, `room.js` 방 꾸미기, `rig.js` 팔, `mission.js` 도장판, `icons.js` 아이콘, `studio.js` 디자인 공방, `news.js` 선물·신상 알림, `battle.js` 배틀, `makeup.js`·`face.js` 메이크업, `made.js` 만든 옷과 소식 목록, `sw.js` 캐시, `img/`.
- 이름 앞글자: d 한 벌 t 상의 s 하의 o 겉옷 f 신발 h 머리 r 앞머리 x 표정 g 안경 a 모자 p 머리 장식 e 귀걸이 n 목걸이 m 목도리 b 가방 j 날개 l 양말 y 드는 소품 w 시계·팔찌 q 스티커 u 가구. 이름과 localStorage 키는 바꾸지 말 것.
- **그림 넣는 순서** ("옷장 그림 넣어 줘"): `python3 tools/closet_go.py inbox`(채팅으로 받은 그림은 `prep 파일 이름`) → 옷·신발은 `tools/closet_auto.py 그림 "d_이름:한글" ...`(저절로 재서 맞추고 `/tmp/auto.jpg` 한 장만 확인, 어긋난 것만 `;waist=` 등으로 고침) → 모자·소품 `closet_fit.py add`, 새 머리는 넣은 뒤 `closet_hairfit.py`, 표정 `closet_face.py`, 시계·팔찌 `closet_wrist.py`, 가구 `closet_intake.py`, 방 `closet_room.py`, 양말은 `closet_warp4.py`의 `sock` → `closet_go.py ship "설명"` → 보관함 그림이면 `closet_go.py done`.
- **소미 부탁 확인**("소미 옷 부탁 확인해 줘"): `tools/closet_request.py` 맨 위 순서대로. 새 부탁이 있으면 그림을 보여 주고 '그대로'인지 '피클이 새로 그리기'인지 물은 뒤 만들어 `ship`.
- 새 옷은 필요할 때 `SEASON`·`PUFF`/`OUT`·`BARE`·`COVER`/`UNDER`에 이름을 추가(뜻은 NOTES).
- **토큰 아끼기**: 좌표를 눈으로 재는 확대 그림은 자동 맞춤이 틀렸을 때만. `preview`는 기본이 작은 그림, 자세히 볼 때만 `--big`. 여러 가지를 한 장에 모아 한 번만 보기. 시험·배포를 새로 짜지 말고 `ship`. `index.html`은 `META`가 길어서 `cut -c1-300`으로 볼 것. 같은 일을 두 번 넘게 손으로 하면 도구로 만들기.
- 사용자 의견: 옷장 꾸미기가 방보다 먼저, 동작·상호작용은 꺼 둠, 아이콘은 단순한 파스텔, 모자는 머리에 맞게(크기 기준 NOTES), 어린이 옷은 배와 엉덩이를 덮게.
