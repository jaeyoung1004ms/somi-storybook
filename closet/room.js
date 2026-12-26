// 놀이방: 옆으로 넓은 방에서 물건을 집어 옮기고, 눌러 보고, 인형을 앉히고 재우는 놀이. index.html의 I·st·dress·SND·note를 함께 씁니다.
const ROOM=(()=>{
// Z: how big she and all the things are next to the room itself
const WH=1240,WW=3612,Z=.7,S=.55*Z,KEY2='somi-closet-room';
const PL={rpink:['소미 방',915],rsky:['구름 방',872],rstar:['별 방',872],rmint:['소미 부엌',873],rdot:['놀이 방',873],rwood:['숲속 거실',873],rbath:['거품 욕실',873],rshop:['디저트 가게',873],rclass:['교실',873],rgym:['체육관',873],rstage:['콘서트 무대',873],rrunway:['패션쇼장',873],park:['놀이터',935],beach:['바닷가',905],garden:['봄 정원',925],snow:['겨울 숲',925],night:['별밤',925]};
// name, height in the room, kind: 0 hangs, 1 flat on the floor, 2 furniture, 3 small thing (can be put on furniture, held or eaten)
const T={u_ball:['축구공',150,3],u_jumprope:['줄넘기',170,3],u_hoop:['훌라후프',400,3],u_basketstand:['농구대',780,2],u_vault:['뜀틀',330,2],u_mat:['체조 매트',230,1],u_trophy:['별 트로피',210,3],u_bike:['분홍 자전거',400,2],u_standmic:['스탠드 마이크',560,3],u_speaker:['무대 스피커',560,2],u_mirrorball:['미러볼',400,0],u_drums:['분홍 드럼',430,2],u_lightmirror:['전구 거울',720,2],u_rack:['옷걸이 행거',620,2],u_tripod:['삼각대 카메라',560,2],u_starlight:['별 조명',620,2],u_parasol:['비치파라솔',760,2],u_beachchair:['비치 의자',470,2],u_palm:['야자수',900,2],u_sandcastle:['모래성',370,2],u_donuttube:['도넛 튜브',270,3],u_ducktube:['오리 튜브',260,3],u_beachball:['비치볼',190,3],u_bucket:['모래 양동이',200,3],u_bed:['캐노피 침대',690,2],u_sofa:['분홍 소파',330,2],u_wardrobe:['하얀 옷장',760,2],u_vanity:['화장대',580,2],u_bookshelf:['책장',600,2],u_desk:['책상과 의자',400,2],u_table:['동그란 탁자',290,2],u_lamp:['스탠드 조명',600,2],u_plant:['화분',280,3],u_rug:['러그',200,1],u_window:['창문',480,0],u_clock:['벽시계',150,0],
u_picnic:['피크닉 돗자리',300,1],u_swing:['나무 그네',780,2],u_arch:['꽃 아치',930,2],u_bench:['하얀 벤치',370,2],u_tree:['크리스마스트리',800,2],u_igloo:['이글루',560,2],u_sled:['나무 썰매',330,2],u_fire:['모닥불',300,2],u_tent:['인디언 텐트',820,2],u_scope:['망원경',480,2],u_lights:['별 전구',210,0],u_stump:['통나무 의자',170,2],
u_sign:['소미네 간판',270,0],u_garland:['SOMI 가랜드',170,0],u_faceclock:['솜솜미온느 시계',190,0],u_cushion:['솜솜미온느 쿠션',150,3],u_toybox:['소미 장난감 상자',230,2],u_tin:['소미 과자 상자',120,3],
u_bunk:['이층 침대',640,2],u_beanbag:['빈백 소파',280,2],u_rocker:['흔들의자',460,2],u_piano:['피아노',520,2],u_fridge:['냉장고',690,2],u_kitchen:['싱크대',450,2],u_dining:['식탁과 의자',340,2],u_dishes:['그릇 선반',320,0],u_fireplace:['벽난로',580,2],u_aquarium:['어항',400,2],u_treasure:['보물 장난감 상자',280,2],u_dollhouse:['인형의 집',430,2],u_frame:['꽃 액자',290,0],u_shelf:['벽 선반',200,0],u_flags:['삼각 가랜드',150,0],u_mirror:['전신 거울',680,2],u_heartrug:['하트 러그',200,1],u_cloudrug:['구름 러그',180,1],u_pillow:['노란 쿠션',130,3],u_vase:['꽃병',190,3],
u_somidoll:['솜솜미온느 인형',200,3],u_somiframe:['솜솜미온느 액자',300,0],u_blanket:['솜솜미온느 담요',130,3],u_bath:['거품 욕조',400,2],u_sink:['세면대와 거울',720,2],u_toilet:['변기',390,2],u_towel:['수건 걸이',430,2],
u_slide:['미끄럼틀',760,2],u_seesaw:['시소',250,2],u_sandbox:['모래놀이 상자',250,2],u_trike:['세발자전거',350,2],u_showcase:['디저트 진열대',780,2],u_counter:['계산대',470,2],u_icecart:['아이스크림 수레',720,2],u_flowercart:['꽃 수레',720,2],
u_washer:['세탁기',430,2],u_robe:['목욕 가운 옷걸이',640,2],u_bathshelf:['욕실 선반',470,2],u_bathmat:['욕실 매트',190,1],u_duck:['오리 장난감',110,3],u_shampoo:['샴푸와 비누',120,3],u_basket:['빨래 바구니',220,3],u_stool:['발 받침대',200,2],
u_cafe:['카페 탁자와 의자',400,2],u_cakecase:['케이크 진열장',560,2],u_menu:['메뉴 칠판',430,2],u_bread:['빵 선반',640,2],u_board:['칠판',620,2],u_school:['책상과 걸상',400,2],u_backpack:['책가방',210,3],u_globe:['지구본',200,3],
u_jungle:['정글짐',640,2],u_horse:['스프링 말',430,2],u_tramp:['트램펄린',270,2],u_babyswing:['아기 그네',640,2],u_fountain:['분수',640,2],u_street:['가로등',900,2],u_mailbox:['우체통',440,2],u_flowerbed:['꽃밭 화단',270,2],
u_cattower:['캣타워',600,2],u_doghouse:['강아지 집',480,2],u_birdcage:['새장',330,3],u_rabbitpen:['토끼 울타리',330,2]};
const s3=(n,h,k=3)=>T['q_'+n]=[PUT['q_'+n][0],h,k];
s3('dogscarf',215);s3('dograin',200);s3('dogstripe',190);s3('dogparty',225);s3('catdress',185);s3('catberry',200);s3('catwizard',215);s3('catknit',185);s3('bunnydress',190);s3('bunnyhood',190);s3('hambee',125);s3('hamrain',120);s3('lightstick',230);s3('dog',190);s3('cat',185);s3('rabbit',180);s3('hamster',115);s3('chick',100);s3('panda',200);s3('teddy',170);s3('gift',140);s3('balloon',260);s3('pinwheel',170);s3('cake',95);s3('party',140);s3('icecream',110);s3('donut',80);s3('macaron',85);s3('lollipop',120);s3('cocoa',85);s3('candyfloss',135);
s3('heart',110,0);s3('star',110,0);s3('moon',150,0);s3('rainbow',170,0);s3('bow',100,0);s3('bubble',110,0);
// things she plays with; heights follow the way she holds them
for(const n in RIG.PROP)T[n]=[N[n],RIG.PROP[n].h*S,3];const isP=n=>n in RIG.PROP;for(const n in T)if(!isP(n))T[n][1]*=Z;
// furniture that can change colour (hue and range of the part to repaint, or 'all')
Object.assign(DY,{u_mat:'all',u_bike:[355,25],u_drums:[355,25],u_standmic:[355,25],u_donuttube:[355,22],u_beachball:'all',u_bucket:[205,30],u_parasol:[355,22],u_beachchair:[205,30],u_robe:[355,25],u_bathmat:'all',u_backpack:'all',u_mailbox:[205,30],u_doghouse:[355,22],u_tramp:[355,25],u_towel:[355,25],u_slide:[47,10],u_seesaw:[150,30],u_trike:[355,25],u_icecart:[355,25],u_flowercart:[150,30],u_blanket:'all',u_beanbag:[8,32],u_rocker:[34,26],u_piano:[30,24],u_fridge:[150,50],u_dining:[35,26],u_dishes:[29,14],u_dollhouse:[355,18],u_heartrug:'all',u_cloudrug:'all',u_pillow:'all',u_bed:[355,30],u_sofa:[355,32],u_wardrobe:'all',u_vanity:[36,42],u_bookshelf:[32,14],u_desk:[34,30],u_table:[30,18],u_lamp:[42,26],u_rug:[20,45],u_window:[356,26],u_clock:[26,22],u_plant:[14,15],u_bench:'all',u_tent:[38,30],u_sled:[28,24],u_igloo:'all'});
const DR={가구:'u_bed u_bunk u_sofa u_beanbag u_rocker u_piano u_fireplace u_aquarium u_dollhouse u_treasure u_mirror u_wardrobe u_vanity u_bookshelf u_desk u_table u_lamp u_rug u_window u_clock u_plant',부엌:'u_fridge u_kitchen u_dining u_dishes u_vase',소미네:'u_sign u_garland u_faceclock u_cushion u_toybox u_tin u_somidoll u_somiframe u_blanket',욕실:'u_bath u_sink u_toilet u_towel u_washer u_robe u_bathshelf u_bathmat u_basket u_stool u_duck u_shampoo',놀이터:'u_slide u_seesaw u_sandbox u_trike u_jungle u_horse u_tramp u_babyswing',바닷가:'u_parasol u_beachchair u_palm u_sandcastle u_donuttube u_ducktube u_beachball u_bucket',가게:'u_showcase u_counter u_cakecase u_cafe u_bread u_menu u_icecart u_flowercart',교실:'u_board u_school u_backpack u_globe',운동:'u_basketstand u_vault u_mat u_hoop u_ball u_jumprope u_trophy u_bike',무대:'u_standmic u_speaker u_drums u_mirrorball u_starlight u_lightmirror u_rack u_tripod',벽지:'',바닥:'',소품:Object.keys(RIG.PROP).join(' '),바깥:'u_picnic u_swing u_arch u_bench u_stump u_tent u_scope u_fire u_lights u_tree u_igloo u_sled u_fountain u_street u_mailbox u_flowerbed',친구들:'u_cattower u_doghouse u_birdcage u_rabbitpen q_dogscarf q_dograin q_dogstripe q_dogparty q_catdress q_catberry q_catwizard q_catknit q_bunnydress q_bunnyhood q_hambee q_hamrain q_dog q_cat q_rabbit q_hamster q_chick q_panda q_teddy q_gift q_balloon q_pinwheel',간식:'q_cake q_party q_icecream q_donut q_macaron q_lollipop q_cocoa q_candyfloss',장식:'u_frame u_shelf u_flags u_heartrug u_cloudrug u_pillow u_vase q_heart q_star q_moon q_rainbow q_bow q_bubble q_lightstick'};
const FOOD=new Set(DR.간식.split(' ')),PET=new Set(['q_dog','q_cat','q_rabbit','q_hamster','q_chick','q_panda']);
// where small things rest: [height, from, to] as parts of the picture
const TOP={u_vault:[[.03,.12,.88]],u_speaker:[[.02,.08,.92]],u_washer:[[.06,.08,.92]],u_stool:[[.07,.12,.88]],u_cafe:[[.24,.3,.7]],u_cakecase:[[.03,.08,.92]],u_school:[[.12,.06,.94]],u_tramp:[[.35,.2,.8]],u_cattower:[[.05,.08,.55]],u_showcase:[[.06,.08,.92]],u_counter:[[.3,.44,.96]],u_toilet:[[.03,.1,.9]],u_sandbox:[[.42,.2,.8]],u_icecart:[[.59,.48,.84]],u_fridge:[[.02,.08,.92]],u_kitchen:[[.22,.4,.62]],u_dining:[[.2,.24,.76]],u_piano:[[.02,.03,.97]],u_fireplace:[[.23,.04,.96]],u_shelf:[[.61,.36,.66]],u_beanbag:[[.55,.25,.75]],u_rocker:[[.63,.18,.82]],u_bunk:[[.8,.28,.66],[.3,.3,.62]],u_sofa:[[.56,.14,.86]],u_wardrobe:[[.05,.1,.9]],u_vanity:[[.52,.05,.95]],u_bookshelf:[[.1,.05,.95],[.375,.1,.9],[.635,.1,.9],[.895,.1,.9]],u_desk:[[.29,.03,.97]],u_table:[[.17,.06,.94]],u_bench:[[.56,.1,.9]],u_stump:[[.2,.08,.92]],u_swing:[[.9,.1,.9]],u_sled:[[.45,.15,.85]],u_bed:[[.72,.16,.84]]};
// where the doll sits: [height, from, to]
const SIT={u_beachchair:[.62,.2,.8],u_stool:[.12,.1,.9],u_cafe:[.5,0,1,.37,.63],u_school:[.5,.2,.8],u_horse:[.42,.3,.75],u_tramp:[.38,.2,.8],u_babyswing:[.8,.3,.7],u_bath:[.72,.25,.75],u_toilet:[.5,.1,.9],u_slide:[.86,.25,.75],u_seesaw:[.36,.02,.98],u_trike:[.42,.1,.9],u_beanbag:[.58,.15,.85],u_rocker:[.66,.1,.9],u_piano:[.65,.25,.8],u_sofa:[.62,.14,.86],u_bench:[.6,.1,.9],u_stump:[.28,.0,1],u_swing:[.9,.1,.9],u_desk:[.68,.18,.82],u_vanity:[.73,.18,.82],u_sled:[.5,.1,.9]};
// lights: centre and reach
const LIT={u_starlight:[.5,.22,400],u_mirrorball:[.5,.65,330],u_street:[.5,.2,430],u_fireplace:[.5,.75,430],u_lamp:[.5,.16,430],u_fire:[.5,.5,460],u_lights:[.5,.6,400],u_tree:[.5,.5,420],u_tent:[.5,.7,330]};
for(const n in LIT)LIT[n][2]*=Z;
const START={
rgym:[[['u_basketstand',420,990],['u_ball',760,1130],['u_mat',1500,1140],['u_vault',1500,1010],['u_hoop',2060,1040],['u_jumprope',2300,1150],['u_trophy',1440,'u_vault'],['u_bike',2700,1080],['q_dogstripe',3080,1110],['u_flags',1900,300]],1080,1140],
rstage:[[['u_mirrorball',1500,420],['u_speaker',560,980],['u_starlight',900,960],['u_standmic',1500,1090],['u_drums',2020,1000],['u_starlight',2420,960],['u_speaker',2760,980],['q_catwizard',1160,1130],['q_lightstick',3080,1110]],1330,1150],
rrunway:[[['u_lightmirror',480,970],['u_rack',960,980],['u_tripod',2560,1120],['u_starlight',2900,980],['u_starlight',1350,960],['q_bunnydress',2150,1130],['q_dogparty',2330,1140],['u_vase',3200,1010]],1700,1130],
rbath:[[['u_window',1760,500],['u_washer',300,960],['u_shampoo',300,'u_washer'],['u_basket',620,1040],['u_sink',960,955],['u_bathmat',1700,1170],['u_bath',1660,1030],['u_duck',2010,1130],['u_toilet',2260,970],['u_towel',2630,970],['u_bathshelf',3010,960],['u_robe',3370,960],['u_stool',1240,1050]],1330,1140],
rshop:[[['u_flags',1080,280],['u_window',2650,500],['u_showcase',380,970],['u_counter',1080,990],['q_party',1210,'u_counter'],['u_cakecase',1700,980],['q_macaron',1620,'u_cakecase'],['u_menu',2120,1010],['u_cafe',2660,1080],['q_cocoa',2660,'u_cafe'],['u_bread',3270,975]],1430,1130],
rclass:[[['u_clock',560,330],['u_window',2720,480],['u_frame',2150,430],['u_bookshelf',300,960],['u_globe',240,'u_bookshelf'],['u_board',1080,965],['u_school',1800,1060],['u_school',2420,1060],['u_backpack',2110,1130],['u_piano',3000,975],['u_plant',3430,1010],['q_hamster',1900,'u_school']],1420,1130],
beach:[[['u_palm',330,1000],['u_parasol',1500,1050],['u_beachchair',1420,1090],['u_sandcastle',2060,1080],['u_bucket',1790,1150],['u_beachball',760,1140],['u_donuttube',2480,1130],['u_ducktube',620,1040],['u_palm',3260,980],['y_umbrella',2850,1140],['q_dog',2300,1170]],1050,1150],
park:[[['u_slide',400,1030],['u_trike',790,1140],['u_babyswing',1230,1020],['u_seesaw',1800,1100],['u_sandbox',2330,1130],['u_jungle',2850,1020],['u_horse',3350,1090],['q_dog',1500,1160],['q_balloon',2080,1100]],1020,1160],
rmint:[[['u_window',1500,520],['u_dishes',760,560],['u_fridge',330,960],['u_kitchen',860,960],['u_clock',1130,330],['u_dining',1560,1060],['u_vase',1560,'u_dining'],['u_lamp',2120,950],['u_shelf',2300,520],['u_tin',2300,'u_shelf'],['u_cloudrug',2650,1120],['u_sofa',2650,990],['u_cushion',2560,'u_sofa'],['q_cat',2060,1120]],1160,1120],
rdot:[[['u_flags',800,280],['u_window',1250,560],['u_bunk',400,960],['u_dollhouse',990,970],['u_heartrug',1500,1110],['u_beanbag',1480,1030],['u_pillow',1800,1130],['u_treasure',2020,1000],['q_teddy',2300,1080],['u_piano',2700,970],['u_frame',2300,520],['q_rabbit',1250,1140]],760,1120],
rwood:[[['u_window',520,560],['u_fireplace',1100,955],['u_frame',1620,560],['u_rocker',620,1040],['u_rug',1500,1120],['u_sofa',1640,1000],['u_pillow',1550,'u_sofa'],['u_lamp',2010,960],['u_aquarium',2400,970],['u_mirror',2880,960],['u_plant',3180,1010],['q_dog',1300,1140]],960,1130],

rpink:[[['u_window',700,560],['u_garland',1310,205],['u_faceclock',1330,460],['u_sign',1800,420],['u_rug',1290,1120],['u_bed',330,985],['u_lamp',770,985],['u_sofa',1250,1000],['u_table',1800,1020],['u_bookshelf',2230,975],['u_wardrobe',2700,985],['u_vanity',3250,985],['q_teddy',1440,'u_sofa'],['u_cushion',1185,'u_sofa'],['u_toybox',2010,1090],['q_cocoa',1880,'u_table'],['q_cat',1520,1130],['y_uke',1010,1140],['y_mic',1650,1160]],980,1110],
rsky:[[['q_rainbow',420,380],['u_window',1150,540],['u_desk',420,970],['u_bookshelf',880,945],['u_rug',1500,1090],['u_table',1500,1040],['u_plant',1960,970],['u_sofa',2400,970],['u_lamp',2800,950],['q_rabbit',2050,1110],['q_party',1500,'u_table'],['q_balloon',1250,1080],['y_camera',640,1130],['y_bunny',2200,'u_sofa']],1080,1080],
rstar:[[['q_moon',520,330],['q_star',760,470],['q_star',1500,300],['u_lights',1130,360],['u_bed',420,960],['u_vanity',1000,950],['u_rug',1700,1090],['u_wardrobe',1750,950],['u_desk',2400,970],['q_panda',1960,1090],['y_mirror',860,'u_vanity'],['y_wand',1250,1130]],1400,1100],
garden:[[['u_arch',520,1010],['u_swing',1180,1010],['u_picnic',1850,1170],['u_bench',2480,1030],['q_dog',860,1130],['q_donut',1760,1130],['q_pinwheel',2900,1050],['q_rabbit',2130,1090],['y_bouquet',1000,1160],['y_umbrella',2850,1130]],820,1150],
snow:[[['u_tree',420,1020],['u_igloo',1230,1010],['u_sled',1880,1080],['u_fire',2360,1090],['u_stump',2650,1100],['q_gift',620,1100],['q_gift',250,1110],['q_panda',1530,1120]],850,1110],
night:[[['u_tent',480,1020],['u_lights',1150,430],['u_fire',1130,1130],['u_stump',1430,1080],['u_scope',1880,1040],['u_picnic',2400,1170],['q_cocoa',1430,'u_stump'],['q_hamster',830,1130]],850,1130]};
const $=k=>document.getElementById(k),cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const root=$('room'),v=$('rcv'),ctx=v.getContext('2d'),X={},alpha={};let P={at:'rpink',R:{}},pl,open=false,cx=0,k=1,oy=0,dr=1,cat='가구',looks={},face=null;
const src=n=>n[0]==='q'&&n!=='q_bubble'?n.replace('q_','v_'):n;
const load=n=>X[n]||(X[n]=new Promise(r=>{const i=new Image;i.onload=()=>{X[n]=i;r(i);kick()};i.onerror=()=>{delete X[n];r()};i.src=url(src(n))}));
const pic=n=>X[n]&&X[n].width?X[n]:(load(n),null);
const size=e=>{const i=pic(e.n),h=T[e.n][1]*(e.s||1);return[i?h*i.width/i.height:h,h]};
const byId=i=>pl.it.find(e=>e.i===i),nid=()=>pl.it.reduce((a,e)=>Math.max(a,e.i),0)+1;
function fresh(at){const[L,x,y]=START[at],it=[];L.forEach(([n,X0,y0],i)=>{const e={i:i+1,n,x:X0,y:y0,s:1,l:n==='u_lamp'||n==='u_tent'?0:1};if(typeof y0==='string'){const p=it.find(q=>q.n===y0);e.on=p.i;e.x=p.x+(X0-p.x)*Z;e.y=p.y-T[y0][1]*(1-TOP[y0][0][0])}else if(!T[n][2])e.y-=T[n][1]*(1/Z-1)/2;it.push(e)});return{it,d:{x,y,m:0},n:0,...(at[0]==='r'?{w:{p:at,c:''},g:{p:at,c:''}}:{})}}
function tidy(o,at){if(!o||!Array.isArray(o.it)||!o.d||!Number.isFinite(o.d.x)||!Number.isFinite(o.d.y))return fresh(at);const it=o.it.filter(e=>e&&T[e.n]&&[e.i,e.x,e.y].every(Number.isFinite)).slice(0,45).map(e=>({i:e.i,n:e.n,x:e.x,y:e.y,s:cl(+e.s||1,.4,2.5),l:e.l?1:0,...(e.f?{f:1}:{}),...(DY[e.n]&&CC[e.c]?{c:e.c}:{}),...(Number.isFinite(e.z)?{z:e.z}:{}),...(e.on?{on:e.on}:{}),...(e.on==='me'?{h:e.h?1:0}:{})}));
  for(const e of it)if(e.on&&e.on!=='me'&&!it.some(q=>q.i===e.on))delete e.on;const d={x:o.d.x,y:o.d.y,m:o.d.m|0};if(o.d.on&&it.some(q=>q.i===o.d.on))d.on=o.d.on;else d.m=0;if(!ACT&&d.on){const f=it.find(q=>q.i===d.on);d.x=f.x;d.y=Math.min(WH-12,f.y+70);d.m=0;delete d.on}if(!ACT)for(const e of it)if(e.on==='me'){delete e.on;delete e.h;e.y=PL[at][1]+120}if(o.d.off)d.off=1;const W=q=>({p:q&&/^r/.test(q.p)&&PL[q.p]?q.p:at,c:q&&CC[q.c]?q.c:''});return{it,d,n:o.n?1:0,...(at[0]==='r'?{w:W(o.w),g:W(o.g)}:{})}}
// rooms kept from before the things became smaller (no v): bring small things and wall things along
const shrink=o=>{for(const e of o.it){const f=e.on&&e.on!=='me'&&o.it.find(q=>q.i===e.on);if(f){e.x=f.x+(e.x-f.x)*Z;e.y=f.y+(e.y-f.y)*Z}else if(!T[e.n][2])e.y-=T[e.n][1]*e.s*(1/Z-1)/2}return o};
try{const s=JSON.parse(localStorage.getItem(KEY2)||'{}');if(PL[s.at])P.at=s.at;for(const a in PL)if(s.R&&s.R[a]){const o=tidy(s.R[a],a);P.R[a]=s.v===2||s.R[a].v===2?o:shrink(o)}}catch(e){}P.v=2;
const save=()=>{try{localStorage.setItem(KEY2,JSON.stringify(P))}catch(e){}};
// ---- the doll: standing, sitting (thighs shortened as seen from the front) or tucked into bed ----
const FEET=1457,HIP=800,KNEE=1120,SQ=.3,CONTACT=850,sitY=y=>y<HIP?y:y<KNEE?HIP+(y-HIP)*SQ:y-(KNEE-HIP)*(1-SQ);
let playing=0;const inHand=()=>pl.it.find(e=>e.on==='me'&&isP(e.n)&&e!==(hold&&hold.e)),prop=()=>!ACT||pl.d.m===2?null:(inHand()||{}).n||(st.y||null),plays=()=>performance.now()<playing?1:0;
const look2=()=>{const x=face||(pl.d.m===2?'x_sleepy':st.x);return looks[x]||(looks[x]=dress({...st,x,y:'',j:''}))};
const top0=()=>{const d=pl.d;return d.m===1?d.y-sitY(CONTACT)*S:d.m===2?d.y-425*S:d.y-FEET*S}; // room height of doll line 0
const part=y=>top0()+(pl.d.m===1?sitY(y):y)*S;
const hand=h=>[pl.d.x+((h?735:290)-512)*S,part(857)];
let ease=0;function drawDoll(c){const i=look2(),d=pl.d,x=d.x-512*S,t=top0(),w=W*S,seg=(a,b,A,B)=>c.drawImage(i,0,a+UP,W,b-a,x,t+A*S,w,(B-A)*S+.6),n=prop(),now=performance.now()/1000,flap=st.j&&ACT?.09+.09*Math.sin(now*(hold&&hold.me&&hold.lift?16:3.4)):0;
  if(n&&I[n]){const p=ease,q=RIG.Q,D=(c,g)=>{const s=(a,b,A,B)=>c.drawImage(g,0,(a+UP)*q,1024*q,(b-a)*q,0,A,1024,B-A+1);if(d.m===1){s(-UP,HIP,-UP,HIP);s(HIP,KNEE,HIP,sitY(KNEE));s(KNEE,H,sitY(KNEE),sitY(H))}else s(-UP,H,-UP,H)};
    c.save();c.translate(x,t);c.scale(S,S);const z=RIG.draw(c,{...st,x:face||st.x,keepFace:!!face},n,now,p,{q,flap,body:D});c.restore();const e=inHand();if(e){e.x=x+z.x*S;e.y=t+(z.y+(.5-RIG.PROP[n].at[1])*RIG.PROP[n].h*Math.cos(z.r))*S+T[n][1]/2}return}
  if(st.j&&d.m!==2){c.save();c.translate(x,t);c.scale(S,S);RIG.wings(c,st.j,flap);c.restore()}
  if(d.m===1){seg(-UP,HIP,-UP,HIP);seg(HIP,KNEE,HIP,sitY(KNEE));seg(KNEE,H,sitY(KNEE),sitY(H))}
  else if(d.m===2){const b=byId(d.on);seg(-UP,470,-UP,470);if(b){const p=pic(b.n),[bw,bh]=size(b);if(p){const L=b.x-bw/2,Y=b.y-bh;c.save();c.beginPath();c.moveTo(L+bw*.17,b.y);c.lineTo(L+bw*.17,Y+bh*.665);c.quadraticCurveTo(L+bw*.5,Y+bh*.612,L+bw*.83,Y+bh*.665);c.lineTo(L+bw*.83,b.y);c.closePath();c.clip();c.drawImage(p,L,Y,bw,bh);c.restore()}}}
  else seg(-UP,H,-UP,H)}
// ---- movement ----
const anim={};let last=0,running=false,hold=null,bits=[],glow=0,lx=null;
const act=(id,type,ms=600)=>{anim[id]={type,t:performance.now(),ms};kick()};
function pose(c,id,x,y,h,w){const a=anim[id];if(!a)return;const q=(performance.now()-a.t)/a.ms;if(q>=1){delete anim[id];return}const f=1-q;
  if(a.type==='hop')c.translate(0,-Math.abs(Math.sin(q*Math.PI*2))*46*f);
  else if(a.type==='swing'){c.translate(x,y-h);c.rotate(Math.sin(q*Math.PI*6)*.2*Math.sin(Math.min(1,f*1.6)*Math.PI/2));c.translate(-x,h-y)}
  else if(a.type==='squash'){const z=Math.sin(q*Math.PI*3)*.09*f;c.translate(x,y);c.scale(1+z,1-z);c.translate(-x,-y)}
  else{c.translate(x,y);c.rotate(Math.sin(q*Math.PI*5)*.05*f);c.translate(-x,-y)}}
const riders=id=>pl.it.filter(e=>e.on===id&&e!==(hold&&hold.e)).sort((a,b)=>a.y+(a.z||0)-b.y-(b.z||0));
const skin=e=>{const i=pic(e.n);if(!i||!e.c)return i;I[e.n]=i;return paintCloth(e.n,e.c)};
function drawItem(c,e){const i=skin(e),[w,h]=size(e);c.save();pose(c,e.i,e.x,e.y,h,w);if(ACT&&e.n==='q_balloon'&&!e.on)c.translate(0,Math.sin(performance.now()/900+e.i)*7);if(i){if(e.f){c.save();c.translate(e.x,0);c.scale(-1,1);c.drawImage(i,-w/2,e.y-h,w,h);c.restore()}else c.drawImage(i,e.x-w/2,e.y-h,w,h)}
  const me=!pl.d.off&&pl.d.on===e.i&&!(hold&&hold.me);if(me&&pl.d.m===2)drawMe(c);riders(e.i).forEach(q=>drawItem(c,q));if(me&&pl.d.m!==2){c.save();if(e.n==='u_bath'){c.beginPath();c.rect(e.x-w,e.y-h-900,w*2,900+h*.75);c.clip()}drawMe(c);c.restore();if(i&&FRONT[e.n])front(c,e,i,w,h)}c.restore()}
// parts that cover the doll once she sits inside: the tub with its bubbles, the whole tricycle
const FRONT={u_bath:1,u_trike:1,u_school:1};function front(c,e,i,w,h){c.save();c.translate(e.x,e.y-h);if(e.f)c.scale(-1,1);if(e.n==='u_bath'){c.beginPath();c.rect(-w/2,h*.5,w,h*.5);for(let q=-3;q<4;q++){c.moveTo(q*w*.085+w*.06,h*.48);c.arc(q*w*.085,h*.48,w*.06,0,7)}c.clip()}c.drawImage(i,-w/2,0,w,h);c.restore()}
function drawMe(c){c.save();pose(c,'me',pl.d.x,pl.d.y,700);drawDoll(c);riders('me').forEach(e=>isP(e.n)||drawItem(c,e));c.restore()}
const rank=e=>{const t=T[e.n][2];const y=e.y+(e.z||0);return t===0?y/1e4:t===1?1+y/1e4:10+y};
function things(c){const L=pl.it.filter(e=>!e.on&&e!==(hold&&hold.e)).map(e=>[rank(e),()=>drawItem(c,e)]);if(!pl.d.off&&!pl.d.on&&!(hold&&hold.me))L.push([10+pl.d.y,()=>drawMe(c)]);L.sort((a,b)=>a[0]-b[0]).forEach(z=>z[1]());if(hold&&hold.lift){if(hold.e)drawItem(c,hold.e);if(hold.me)drawMe(c)}else if(hold){if(hold.e)drawItem(c,hold.e);if(hold.me)drawMe(c)}}
let dark=null;
// wall of one room above the floor of another, each in its own colour
let paper={};
function backdrop(){if(!pl.w)return pic('w_'+P.at);const{w,g}=pl,key=[w.p,w.c,g.p,g.c].join();if(paper.key===key)return paper.e;if(w.p===g.p&&!w.c&&!g.c)return pic('w_'+w.p)||paper.e;const a=pic('w_'+w.p),b=pic('w_'+g.p);if(!a||!b)return paper.e||a||b;
  const e=paper.e||document.createElement('canvas');e.width=WW;e.height=WH;const c=e.getContext('2d'),A=PL[w.p][1],B=PL[g.p][1];c.drawImage(b,0,B,WW,WH-B,0,A,WW,WH-A);c.drawImage(a,0,0,WW,A,0,0,WW,A);
  for(const[q,y,H]of[[w.c,0,A-34],[g.c,A,WH-A]])if(q){c.globalCompositeOperation='multiply';c.globalAlpha=.42;c.fillStyle=`rgb(${CC[q][3]})`;c.fillRect(0,y,WW,H);c.globalCompositeOperation='color';c.globalAlpha=.62;c.fillStyle=`rgb(${CC[q][2]})`;c.fillRect(0,y,WW,H);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  paper={key,e};for(const n in X)if(n.startsWith('w_'))delete X[n];return e}
function render(){const w=v.width,h=v.height,b=backdrop(),c=ctx;c.setTransform(1,0,0,1,0,0);c.imageSmoothingQuality='high';c.fillStyle='#fdeadf';c.fillRect(0,0,w,h);c.setTransform(k,0,0,k,-cx*k,oy);if(b)c.drawImage(b,0,0,WW,WH);things(c);
  if(pk&&pl.it.includes(pk)&&!(hold&&hold.lift)){const[a,b2]=size(pk);c.strokeStyle='#d9486e';c.lineWidth=4;c.setLineDash([14,10]);c.strokeRect(pk.x-a/2-8,pk.y-b2-8,a+16,b2+16);c.setLineDash([])}
  const now=performance.now(),lamps=pl.it.filter(e=>LIT[e.n]&&e.l).map(e=>{const[a,b2,r]=LIT[e.n],[iw,ih]=size(e);return[e.x+(a-.5)*iw,e.y-ih*(1-b2),r*(ACT&&e.n==='u_fire'?1+Math.sin(now/90)*.025+Math.sin(now/37)*.02:1)]});
  if(glow>.01){const q=6;dark=dark||document.createElement('canvas');const dw=Math.ceil(w/q),dh=Math.ceil(h/q);if(dark.width!==dw||dark.height!==dh){dark.width=dw;dark.height=dh}const g=dark.getContext('2d');g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,dw,dh);g.fillStyle=`rgba(28,28,82,${.54*glow})`;g.fillRect(0,0,dw,dh);g.setTransform(k/q,0,0,k/q,-cx*k/q,oy/q);g.globalCompositeOperation='destination-out';
    for(const[x,y,r]of lamps){const z=g.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,'rgba(0,0,0,.95)');z.addColorStop(.45,'rgba(0,0,0,.6)');z.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=z;g.fillRect(x-r,y-r,r*2,r*2)}c.setTransform(1,0,0,1,0,0);c.drawImage(dark,0,0,w,h);c.setTransform(k,0,0,k,-cx*k,oy)}
  for(const[x,y,r0]of lamps){const r=r0*.75,z=c.createRadialGradient(x,y,0,x,y,r);z.addColorStop(0,`rgba(255,214,120,${.24+.2*glow})`);z.addColorStop(1,'rgba(255,214,120,0)');c.fillStyle=z;c.fillRect(x-r,y-r,r*2,r*2)}
  for(const b of bits){const q=b.t/.9;if(q<0)continue;if(b.g){c.save();c.globalAlpha=1-q*q;c.translate(b.x+Math.sin(b.t*5)*14,b.y-b.t*150);c.rotate(b.a);c.font=`${b.r+14}px sans-serif`;c.fillStyle=b.c;c.strokeStyle='#fff';c.lineWidth=6;c.strokeText(b.g,0,0);c.fillText(b.g,0,0);c.restore();continue}const z=b.r*Math.sin(Math.PI*Math.min(1,q));c.save();c.translate(b.x,b.y);c.rotate(b.a+q);c.globalAlpha=1-q*q;c.beginPath();for(let m=0;m<8;m++){const g=m%2?z*.36:z;c.lineTo(Math.cos(m*Math.PI/4)*g,Math.sin(m*Math.PI/4)*g)}c.closePath();c.fillStyle=b.c;c.fill();c.restore()}
  if(prop()==='y_umbrella'&&plays()){c.strokeStyle='#7fa9d6aa';c.lineWidth=4;c.lineCap='round';c.beginPath();for(let i=0;i<70;i++){const x=cx+(i*137.5%vw()),y=(i*331+now*(1.1+i%5*.08))%(WH+100)-60,ux=Math.abs(x-pl.d.x),ut=part(60);if(ux<190&&y>ut)continue;c.moveTo(x,y);c.lineTo(x-5,y+34)}c.stroke()}
  const f=(now-flash)/450;if(f<1){c.setTransform(1,0,0,1,0,0);c.fillStyle=`rgba(255,255,255,${.95*(1-f)})`;c.fillRect(0,0,w,h)}rring()}
const spark=(x,y,n=12,r=90)=>{if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;for(let i=0;i<n;i++)bits.push({x:x+(Math.random()-.5)*r*2,y:y+(Math.random()-.5)*r*1.4,r:10+Math.random()*16,t:-Math.random()*.2,a:Math.random()*6,c:['#ffd75e','#ff9fbd','#fff','#bfe3ff'][Math.random()*4|0]});kick()};
const falls=[]; // {o, to, vy, id}
function kick(){if(!running&&open){running=true;last=0;requestAnimationFrame(step)}}
let flick=0,still=0;
function step(n){if(!open){running=false;return}const dt=last?Math.min(.04,(n-last)/1000):.016;last=n;let live=false;
  for(let i=falls.length;i--;){const f=falls[i];f.vy+=4200*dt;let d=f.vy*dt;if(f.o.y+d>=f.to){d=f.to-f.o.y;if(ACT&&f.vy>650&&!f.b){f.b=1;f.vy*=-.24;note(190,0,.12,.12,'sine',90)}else{if(!f.b)note(200,0,.09,.08,'sine',110);falls.splice(i,1);if(ACT)act(f.id,'squash',420);save();if(pk===f.o)tools()}}shift(f.o,f.id,0,d);live=true}
  if(hold&&hold.lift){const e=hold.sx,w=v.width/dr,m=Math.min(70,w*.1);let d=e<m?-(m-e):e>w-m?e-(w-m):0;if(hold.sy>v.clientHeight)d=0;if(d){const o=cx;pan(cx+d*dt*22);shift(hold.me?pl.d:hold.e,hold.me?'me':hold.e.i,cx-o,0);live=true}}
  if(!hold&&Math.abs(vel)>8){pan(cx+vel*dt);vel*=Math.pow(.04,dt);live=true}
  const pn=prop(),pz=pn&&plays();if(Math.abs((pz?1:0)-ease)>.004){ease+=((pz?1:0)-ease)*Math.min(1,dt*7);live=true}else ease=pz?1:0;if(pz){live=true;if(!matchMedia('(prefers-reduced-motion:reduce)').matches)stream(pn)}if(n-flash<500)live=true;
  const g=pl.n?1:0;if(Math.abs(g-glow)>.01){glow+=(g-glow)*Math.min(1,dt*4);live=true}else glow=g;
  bits=bits.filter(b=>(b.t+=dt)<.9);if(bits.length||Object.keys(anim).length||hold)live=true;
  const amb=ACT&&!matchMedia('(prefers-reduced-motion:reduce)').matches&&(!!prop()||!!st.j&&pl.d.m!==2||pl.it.some(e=>e.n==='u_fire'&&e.l||e.n==='q_balloon'&&!e.on));
  if(live||n-flick>(amb?45:0)){flick=n;render()}if(live)still=0;else still++;
  if(amb||still<2)requestAnimationFrame(step);else{running=false;still=0}}
// move a thing together with everything on it
function shift(o,id,dx,dy){o.x+=dx;o.y+=dy;for(const e of pl.it)if(e.on===id)shift(e,e.i,dx,dy);if(pl.d.on===id&&o!==pl.d)shift(pl.d,'me',dx,dy)}
let vel=0;const vw=()=>v.width/k;function pan(x){cx=cl(x,0,Math.max(0,WW-vw()))}
function resize(){if(!open)return;dr=Math.min(devicePixelRatio||1,2);const w=v.clientWidth*dr|0,h=v.clientHeight*dr|0;if(!w||!h)return;const mid=cx+(v.width/k||0)/2,first=!v._ok;v.width=w;v.height=h;k=Math.max(h/WH,w/WW);oy=h-WH*k;v._ok=1;pan(first?pl.d.x-vw()/2:mid-vw()/2);still=0;kick();render()}
new ResizeObserver(resize).observe(v);
// ---- touching ----
const at=e=>{const q=v.getBoundingClientRect();return[(e.clientX-q.left)*dr/k+cx,((e.clientY-q.top)*dr-oy)/k]};
function solid(n,u,q){const i=pic(n);if(!i||u<0||q<0||u>=1||q>=1)return false;let a=alpha[n];if(!a){const c=document.createElement('canvas');c.width=64;c.height=Math.max(1,Math.round(64*i.height/i.width));const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(i,0,0,c.width,c.height);a=alpha[n]={w:c.width,h:c.height,d:x.getImageData(0,0,c.width,c.height).data}}return a.d[((q*a.h|0)*a.w+(u*a.w|0))*4+3]>40}
// first exactly under the finger, then a finger's width around it, since small things are small on the screen
let reach=0;const PADS=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]],PAD={some:f=>reach?PADS.some(([a,b])=>f([a*reach,b*reach])):f([0,0])};
const onItem=(e,x,y)=>{const[w,h]=size(e);if(e.on==='me'&&isP(e.n))return Math.hypot(x-e.x,y-(e.y-h/2))<Math.min(70,h*.4);return PAD.some(([a,b])=>solid(e.n,(x+a-e.x)/w+.5,(y+b-e.y)/h+1))};
function onMe(x,y){const d=pl.d,t=top0(),Y=(y-t)/S;if(d.m===2)return Math.abs(x-d.x)<150*S&&Y>-20&&Y<450;const i=look2(),yy=d.m===1?(Y<HIP?Y:Y<sitY(KNEE)?HIP+(Y-HIP)/SQ:Y+(KNEE-HIP)*(1-SQ)):Y;if(!look2.a||look2.i!==i){const c=document.createElement('canvas');c.width=128;c.height=208;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0,128,208);look2.a=g.getImageData(0,0,128,208).data;look2.i=i}
  return PAD.some(([a,b])=>{const u=((x+a-d.x)/S+512)/W*128|0,q=(yy+b/S+UP)/(H+UP)*208|0;return u>=0&&u<128&&q>=0&&q<208&&look2.a[(q*128+u)*4+3]>40})}
function pickAt(x,y){const L=[];const add=e=>{const me=()=>{L.push('me');riders('me').forEach(add)};L.push(e);const on=!pl.d.off&&pl.d.on===e.i;if(on&&pl.d.m===2)me();riders(e.i).forEach(add);if(on&&pl.d.m!==2)me()};
  const Z=pl.it.filter(e=>!e.on).map(e=>[rank(e),e]);if(!pl.d.on&&!pl.d.off)Z.push([10+pl.d.y,'me']);Z.sort((a,b)=>a[0]-b[0]).forEach(z=>{if(z[1]==='me'){L.push('me');riders('me').forEach(add)}else add(z[1])});
  L.reverse();for(reach of[0,Math.max(16,13*dr/k)]){const z=L.find(z=>z==='me'?onMe(x,y):onItem(z,x,y));if(z)return z}}
const fing=new Map;let panning=null;
let was='';const hist=[],mark=()=>{while(falls.length){const f=falls.pop();shift(f.o,f.id,0,f.to-f.o.y)}was=JSON.stringify(pl)},past=()=>{if(was&&was!==JSON.stringify(pl)){hist.push([P.at,was]);if(hist.length>40)hist.shift()}was='';$('rundo').disabled=!hist.length};
function grab(t,p,ev){if(!was)mark();for(let i=falls.length;i--;)if(falls[i].o===(t==='me'?pl.d:t))falls.splice(i,1);vel=0;const o=t==='me'?pl.d:t;hold={me:t==='me',e:t==='me'?null:t,id:ev.pointerId,px:p[0],py:p[1],x0:ev.clientX,y0:ev.clientY,sx:ev.clientX,sy:ev.clientY,lift:false,from:{on:o.on,m:o.m,h:o.h}};kick()}
function lift(){const h=hold;h.lift=true;root.classList.add('drag');note(520,0,.1,.09,'sine',760);if(h.me){const d=pl.d;if(d.m){d.m=0;delete d.on;const hs=riders('me').map(e=>[e,...hand(e.h)]);d.x=h.px;d.y=h.py+(FEET-600)*S;hs.forEach(([e,x,y])=>{const[a,b]=hand(e.h);shift(e,e.i,a-x,b-y)})}}else{const e=h.e;delete e.on;delete e.h;delete e.z;pl.it.splice(pl.it.indexOf(e),1);pl.it.push(e)}tools()}
root.addEventListener('pointerdown',e=>{if(e.target!==v)return;$('rplaces').hidden=true;const p=at(e);fing.set(e.pointerId,[e.clientX,e.clientY]);v.setPointerCapture(e.pointerId);
  if(fing.size===2&&hold&&hold.e){const[a,b]=[...fing.values()];hold.two=[Math.hypot(a[0]-b[0],a[1]-b[1]),hold.e.s||1];hold.lift||lift();return}if(fing.size>1)return;
  const t=pickAt(...p);if(t)grab(t,p,e);else{if(pk){pk=null;tools();kick()}panning={x:e.clientX,cx,t:performance.now(),lx:e.clientX};vel=0}});
root.addEventListener('pointermove',e=>{
  if(pend&&e.pointerId===pend.id){const dx=e.clientX-pend.x,dy=e.clientY-pend.y;const out=e.clientY<$('rlist').getBoundingClientRect().top;if(!out&&(pend.slide||Math.abs(dx)>10&&Math.abs(dx)>=-dy)){const t=performance.now();pend.slide=true;blockClick=true;$('rlist').scrollLeft=pend.s-dx;pend.v=(pend.lx-e.clientX)/Math.max(8,t-pend.t);pend.lx=e.clientX;pend.t=t;return}if(pend.n&&(out||-dy>10&&-dy>Math.abs(dx)*.8)){const n=pend.n;pend=null;mark();const p=at(e),z=spawn(n,p[0],p[1]);if(z){z.y=p[1]+T[n][1]*.5;grab(z,p,e);lift();blockClick=true}}return}
  if(fing.has(e.pointerId))fing.set(e.pointerId,[e.clientX,e.clientY]);
  if(panning){const n=performance.now(),dx=e.clientX-panning.lx;pan(panning.cx-(e.clientX-panning.x)*dr/k);vel=vel*.6+.4*(-dx*dr/k/Math.max(.008,(n-panning.t)/1000));panning.lx=e.clientX;panning.t=n;kick();still=0;return}
  if(!hold)return;if(hold.two&&fing.size>1){const[a,b]=[...fing.values()];hold.e.s=cl(hold.two[1]*Math.hypot(a[0]-b[0],a[1]-b[1])/hold.two[0],.4,2.5);return}
  if(e.pointerId!==hold.id)return;const p=at(e);hold.sx=e.clientX;hold.sy=e.clientY;if(!hold.lift){if(Math.hypot(e.clientX-hold.x0,e.clientY-hold.y0)<9)return;lift()}
  const o=hold.me?pl.d:hold.e;shift(o,hold.me?'me':o.i,p[0]-hold.px,p[1]-hold.py);hold.px=p[0];hold.py=p[1];root.classList.toggle('bin',!hold.me&&e.clientY>$('rdraw').getBoundingClientRect().top)});
const up=e=>{fing.delete(e.pointerId);if(pend&&pend.id===e.pointerId){if(pend.slide)coast(pend.v);pend=null}if(panning){panning=null;if(e.type==='pointercancel')vel=0;kick();return}if(!hold||e.pointerId!==hold.id)return;const h=hold;hold=null;root.classList.remove('drag','bin');
  if(!h.lift){tap(h.me?'me':h.e);was='';return}
  if(h.me)dropMe();else if(e.clientY>$('rdraw').getBoundingClientRect().top&&e.type!=='pointercancel'){for(const q of pl.it)if(q.on===h.e.i)loose(q);if(pl.d.on===h.e.i){pl.d.m=0;delete pl.d.on;pl.d.y=1100}pl.it.splice(pl.it.indexOf(h.e),1);SND.off();if(pk===h.e)pk=null;tell(T[h.e.n][0]+' 정리했어요')}else{drop(h.e);pk=h.e}past();tools();save();kick()};
root.addEventListener('pointerup',up);root.addEventListener('pointercancel',up);
const floor=()=>PL[pl.w?pl.w.p:P.at][1];
const fall=(o,id,to)=>{if(to-o.y>3)falls.push({o,id,to,vy:0});else shift(o,id,0,to-o.y);kick()};
function loose(e){delete e.on;delete e.h;fall(e,e.i,Math.max(e.y,floor()+90))}
function drop(e){const[w,h]=size(e),t=T[e.n][2];const wd=cl(e.x,w*.25,WW-w*.25);shift(e,e.i,wd-e.x,0);
  if(t===0){shift(e,e.i,0,cl(e.y,h+10,WH-20)-e.y);note(420,0,.08,.08,'triangle');return}
  if(ACT&&isP(e.n)&&pl.d.m!==2&&Math.abs(e.x-pl.d.x)<150&&e.y-h/2>part(140)&&e.y-h/2<part(1000)){for(const q of[...pl.it])if(q.on==='me'&&q!==e)loose(q);e.on='me';e.h=0;if(st.y){st=clean({...st,y:''});keep()}play(e.n);return}
  if(t===3){const m=part(350),fx=pl.d.x,cy=e.y-h/2;if(ACT&&FOOD.has(e.n)&&Math.hypot(e.x-fx,cy-m)<105)return eat(e);
    if(ACT&&pl.d.m!==2&&h<270&&!prop()&&!isP(e.n))for(const z of[0,1]){const[hx,hy]=hand(z),near=e.n==='q_balloon'?Math.hypot(e.x-hx,e.y-hy)<100:Math.hypot(e.x-hx,cy-hy)<85;if(near&&!pl.it.some(q=>q.on==='me'&&q.h===z)){e.on='me';e.h=z;const low=/balloon/.test(e.n)?0:/lollipop|pinwheel|candyfloss|icecream/.test(e.n)?.16:.4;shift(e,e.i,hx-e.x,hy+h*low-e.y);SND.color();spark(hx,hy,8,50);return}}
    if(e.n==='q_balloon'){shift(e,e.i,0,cl(e.y,h+20,WH-30)-e.y);return}}
  let to=e.y>floor()+20?Math.min(e.y,WH-14):floor()+(t===3?90:60),on=null;
  if(t===3)for(const f of pl.it){if(f===e||!TOP[f.n])continue;const[fw,fh]=size(f);for(const[q,a,b]of TOP[f.n]){const y=f.y-fh*(1-q),x=(e.x-f.x)/fw+.5;if(x>=a&&x<=b&&y>=e.y-55&&y<to&&!(e.y>floor()+20&&e.y>y+55)){to=y;on=f.i}}}
  if(on)e.on=on;if(e.y>to)shift(e,e.i,0,to-e.y);fall(e,e.i,to)}
function dropMe(){const d=pl.d;shift(d,'me',cl(d.x,120,WW-120)-d.x,0);const hip=part(CONTACT);let best=null;
  if(ACT)for(const f of pl.it){const[fw,fh]=size(f),x=(d.x-f.x)/fw+.5;if(f.n==='u_bed'&&x>.2&&x<.8&&d.y<f.y+130&&d.y>f.y-fh*.9){best=[f,2];break}const s=SIT[f.n];if(!s||x<s[1]||x>s[2]||x>s[3]&&x<s[4])continue;const y=f.y-fh*(1-s[0]);if(hip>y-560&&hip<y+100&&d.y<f.y+85&&(!best||f.y>best[0].y))best=[f,1,y]}
  if(best){const[f,m,y]=best,[fw,fh]=size(f),ox=d.x,hs=pl.it.filter(e=>e.on==='me').map(e=>[e,...hand(e.h),e.x,e.y]);d.on=f.i;d.m=m;if(m===2){d.x=f.x;d.y=f.y-fh*.37;hs.forEach(z=>loose(z[0]));tell('쿨쿨… 잘 자요');chimeLow()}else{d.y=y;if(f.n==='u_desk'||f.n==='u_vanity'||f.n==='u_swing')d.x=f.x;hs.forEach(([e,x,y0])=>{const[a,b]=hand(e.h);shift(e,e.i,a-x,b-y0)});SND.color();if(ACT)act('me','squash',420)}return}
  delete d.on;d.m=0;fall(d,'me',d.y>floor()+20?Math.min(d.y,WH-12):floor()+110)}
const chimeLow=()=>[523,440,349].forEach((f,i)=>note(f,i*.22,.6,.09));
let fT=0;function mood(x,ms=1500){face=x;clearTimeout(fT);fT=setTimeout(()=>{face=null;kick()},ms);kick()}
function eat(e){const m=part(350);pl.it.splice(pl.it.indexOf(e),1);for(let i=0;i<4;i++)note(300+i%2*90,i*.13,.09,.13,'triangle',170);mood('x_happy',2000);spark(pl.d.x,m,12,70);act('me','squash',500);tell('냠냠! 맛있다');save()}
// what each thing does while she plays with it. Tunes are old folk songs (Twinkle Twinkle, Mary Had a Little Lamb, Brahms' lullaby)
const C=(L,gap,type,vol,len)=>L.forEach((m,i)=>m&&note(440*2**((m-69)/12),i*gap,len,vol,type));
const JOB={y_uke:[5600,'우쿨렐레 연주!',()=>{C([60,60,67,67,69,69,67,0,65,65,64,64,62,62,60],.36,'triangle',.17,.5);C([48,0,52,0,53,0,52,0,50,0,48,0,43,0,48],.36,'triangle',.09,.6)}],y_mic:[5200,'라라라~ 노래해요',()=>C([76,74,72,74,76,76,76,0,74,74,74,0,76,79,79],.33,'sine',.15,.34)],
y_wand:[3200,'뾰로롱! 마법이다',()=>{SND.surprise();setTimeout(()=>open&&SND.wear(),1100);for(const q of pl.it)if(PET.has(q.n))setTimeout(()=>act(q.i,'hop',800),500+Math.random()*900)}],y_umbrella:[6000,'비가 와요, 우산을 써요',()=>{for(let i=0;i<46;i++)note(1500+Math.random()*1500,i*.12+Math.random()*.08,.04,.022)}],
y_bouquet:[3200,'음~ 좋은 향기',()=>chime([659,784,988],.18,.09)],y_bunny:[5600,'토끼야, 자장자장',()=>C([64,64,67,0,64,64,67,0,64,67,72,71,69,69,67],.36,'sine',.12,.6)],y_mirror:[3600,'오늘도 예쁘다!',()=>chime([988,1319,1568],.12,.09)],y_camera:[2400,'하나, 둘, 찰칵!',()=>{[0,.45].forEach(t=>note(880,t,.09,.1));setTimeout(()=>{if(open){SND.photo();flash=performance.now()}},1000)}]};
let flash=-1e4,puff=0;function play(n){const j=JOB[n];if(!j||performance.now()<playing)return;playing=performance.now()+j[0];tell(j[1]);if(audio())j[2]();else if(n==='y_camera')setTimeout(()=>flash=performance.now(),1000);kick()}
// notes, petals and sparkles that rise while she plays
function stream(n){const t=performance.now();if(t<puff)return;puff=t+(n==='y_uke'||n==='y_mic'?330:150);const x=pl.d.x,m=part(n==='y_wand'?430:560),g={y_uke:'♪',y_mic:'♫',y_bouquet:'✿',y_bunny:'♥'}[n];if(g)bits.push({x:x+(n==='y_mic'?60:90)+Math.random()*60,y:m-Math.random()*60,r:34,t:0,a:Math.random()*.6-.3,g,c:['#d9486e','#e8a13a','#5b9bd5','#8d6bc4'][Math.random()*4|0]});else if(n==='y_wand'||n==='y_mirror')spark(x+(738-512)*S,m,2,60)}
const voice={q_dog:()=>[0,.2].forEach(t=>note(420,t,.13,.16,'sawtooth',210)),q_cat:()=>{note(620,0,.18,.1,'triangle',920);note(920,.17,.35,.1,'triangle',480)},q_rabbit:()=>[0,.12].forEach(t=>note(1100,t,.08,.08,'sine',1500)),q_hamster:()=>[0,.09,.18].forEach(t=>note(1700,t,.06,.07,'sine',2100)),q_chick:()=>[0,.14,.28].forEach(t=>note(2300,t,.09,.08,'sine',3000)),q_panda:()=>note(300,0,.35,.13,'triangle',220)};
function tap(t){if(!ACT){pk=t==='me'?null:t;SND.tab();if(t==='me'&&pl.d.m===2){mark();const f=byId(pl.d.on);pl.d.m=0;delete pl.d.on;pl.d.y=(f?f.y:1000)+70;past();save()}tools();kick();return}if(t==='me'){if(pl.d.m===2){const f=byId(pl.d.on);pl.d.m=0;delete pl.d.on;pl.d.y=(f?f.y:1000)+70;pl.d.x+=0;mood('x_wow',900);act('me','hop',700);SND.surprise();tell('잘 잤다!');save();return}if(prop()){play(prop());return}mood(['x_smile','x_wink','x_happy','x_wow'][Math.random()*4|0]);act('me','hop',700);chime([784,1047],.08);return}
  const e=t,n=e.n,[w,h]=size(e);
  if(isP(n)&&e.on==='me'){play(n);return}
  if(voice[n]){voice[n]();act(e.i,'hop',700)}
  else if(LIT[n]){e.l=e.l?0:1;note(e.l?880:440,0,.12,.1,'triangle');if(e.l)spark(e.x,e.y-h*.6,10,w*.4);act(e.i,'wiggle',400);save()}
  else if(n==='q_gift'){const g=pick([...DR.친구들.split(' ').filter(q=>q!=='q_gift'),...FOOD]);pl.it.splice(pl.it.indexOf(e),1);SND.surprise();spark(e.x,e.y-70,24,120);const z=spawn(g,e.x,e.y-190);if(z){tell(T[g][0]+' 나왔다!');act(z.i,'wiggle',700);drop(z)}}
  else if(n==='u_wardrobe'){act(e.i,'wiggle',350);SND.wear();setTimeout(()=>leave('d'),260)}
  else if(n==='u_vanity'){act(e.i,'wiggle',350);SND.wear();setTimeout(()=>leave('ac'),260)}
  else if(n==='u_window')dusk()
  else if(n==='u_swing'){act(e.i,'swing',4200);[0,.7,1.4,2.1].forEach((t,i)=>note(i%2?520:460,t,.3,.05))}
  else if(n==='u_clock'){[0,.4,.8,1.2].forEach((t,i)=>note(i%2?900:1200,t,.04,.12,'square'));act(e.i,'wiggle',1200)}
  else if(n==='u_scope'){spark(e.x+w*.5,e.y-h*1.4,26,220);SND.surprise();act(e.i,'wiggle',500)}
  else if(n==='q_bubble'){note(700,0,.09,.14,'sine',1700);spark(e.x,e.y-h/2,14,60);pl.it.splice(pl.it.indexOf(e),1);save()}
  else{note(500+Math.random()*250,0,.14,.1,'triangle');act(e.i,T[n][2]===3?'hop':'wiggle',600);if(FOOD.has(n)||n==='u_plant')spark(e.x,e.y-h/2,8,60)}
  kick()}
function spawn(n,x,y){if(pl.it.length>=45){tell('물건이 가득해요. 조금 정리해 주세요');return null}const e={i:nid(),n,x,y,s:1,l:n==='u_lamp'?pl.n:1};pl.it.push(e);kick();return e}
// pets hop by themselves now and then
setInterval(()=>{if(!ACT||!open||hold||document.hidden||matchMedia('(prefers-reduced-motion:reduce)').matches)return;const L=pl.it.filter(e=>PET.has(e.n));if(L.length)act(pick(L).i,'hop',620)},4200);
// ---- buttons ----
// the drawer slides by hand so that pulling a thing out never turns into scrolling
function coast(s){let t=performance.now();const f=n=>{const d=n-t;t=n;s*=Math.pow(.994,d);if(Math.abs(s)<.03||pend||!open)return;$('rlist').scrollLeft+=s*d;requestAnimationFrame(f)};requestAnimationFrame(f)}
let pend=null,blockClick=false,tT=0;
const tell=t=>{const b=$('rsay');b.textContent=t;b.hidden=false;clearTimeout(tT);tT=setTimeout(()=>b.hidden=true,2600)};
const PAT={rpink:['꽃무늬','나무'],rsky:['구름','하얀 나무'],rstar:['별','카펫'],rmint:['민트 체크','밝은 나무'],rdot:['노란 물방울','흰 마루'],rwood:['숲속 나무','연한 나무'],rbath:['하늘 타일','민트 타일'],rshop:['분홍 줄무늬','체크 타일'],rclass:['노란 벽','나무 마루'],rgym:['체육관 벽','체육관 마루'],rstage:['무대 조명','보라 무대'],rrunway:['분홍 커튼','하얀 런웨이']};
function drawer(){const L=Object.keys(DR).filter(c=>pl.w||c!=='벽지'&&c!=='바닥');if(!L.includes(cat))cat='바깥';$('rcats').innerHTML=L.map(c=>`<button data-c="${c}" aria-pressed="${c===cat}">${ic(c)}${c}</button>`).join('');const q=cat==='벽지'?pl.w:cat==='바닥'?pl.g:null,i=cat==='바닥'?1:0,b=$('rlist'),x=b.dataset.t===cat?b.scrollLeft:0;b.dataset.t=cat;
  b.innerHTML=q?Object.keys(PAT).map(p=>`<button data-p="${p}" class="pat" aria-label="${PAT[p][i]}" aria-pressed="${q.p===p}"><img src="${url('bg_'+p)}" alt="" draggable="false" style="object-position:50% ${i?100:20}%"></button>`).join('')+`<button data-q="" class="sw" aria-pressed="${!q.c}">원래<br>색</button>`+Object.keys(CC).map(c=>`<button data-q="${c}" class="sw" aria-label="${CC[c][0]}" aria-pressed="${q.c===c}" style="background:rgb(${CC[c][2]})"></button>`).join('')
    :DR[cat].split(' ').map(n=>`<button data-n="${n}" aria-label="${T[n][0]}"><img src="${url(src(n))}" alt="" draggable="false"></button>`).join('');b.scrollLeft=x}
// ---- the chosen thing: buttons and colours just above the drawer ----
let pk=null;
// round buttons around the thing (placed by around() in index.html); its colours open in a strip at the top
let colors=null,rHold=0,rSig='',rFor=null;
function tools(){const b=$('rtool'),q=$('rqt'),e=pk&&pl.it.includes(pk)&&!(hold&&hold.lift)?pk:null,c=e&&colors===e&&DY[e.n];if(!e){q.hidden=true;rFor=null;if(!pk)colors=null}
  b.hidden=!c;$('rsay').classList.toggle('low',!!c);if(!e)return;
  const B=[['del','치우기'],['small','작게'],['big','크게'],['flip','뒤집기'],...(DY[e.n]?[['color','색 바꾸기']]:[]),['back','뒤로'],['front','앞으로'],['copy','하나 더'],...(ACT&&LIT[e.n]?[['lit',e.l?'불 끄기':'불 켜기']]:[])],key=B.join();
  if(q.dataset.k!==key){q.dataset.k=key;q.innerHTML=B.map(([k,n])=>`<button data-t="${k}"${k==='del'?' class="del"':''} aria-label="${n}">${ic(k)}</button>`).join('');rSig=''}
  if(c)b.innerHTML=`<div class="cs"><button data-k="" aria-pressed="${!e.c}">원래<br>색</button>`+Object.keys(CC).map(c=>`<button data-k="${c}" aria-label="${CC[c][0]}" aria-pressed="${e.c===c}" style="background:rgb(${CC[c][2]})"></button>`).join('')+'</div>';kick()}
function rring(){const q=$('rqt'),e=pk;if(!e||hold&&hold.lift||!pl.it.includes(e)||falls.some(f=>f.o===e)){q.hidden=true;rFor=null;return}const same=rFor===e&&!q.hidden;if(same&&rHold)return;
  const[w,h]=size(e),z=k/dr,sig=[e.i,e.x,e.y,w,h,cx,k,v.width,q.dataset.k,$('rtool').hidden].join();q.hidden=false;rFor=e;if(same&&sig===rSig)return;rSig=sig;
  const X=(e.x-cx)*z,Y=oy/dr+e.y*z;around(q,v,[X-(w/2+8)*z,Y-(h+8)*z,X+(w/2+8)*z,Y+8*z],'#rtop button,#rtool',same)}
$('rqt').onclick=$('rtool').onclick=ev=>{const b=ev.target.closest('button'),e=pk;if(!b||!e)return;const{t,k}=b.dataset;SND.tab();clearTimeout(rHold);rHold=t&&t!=='copy'&&t!=='del'?setTimeout(()=>{rHold=0;kick()},1100):0;if(t==='color'){colors=colors===e?null:e;tools();return}mark();
  if(k!==undefined){const x=$('rtool').querySelector('.cs').scrollLeft;if(k)e.c=k;else delete e.c;tools();$('rtool').querySelector('.cs').scrollLeft=x;SND.color()}
  else if(t==='big'||t==='small'){const o=size(e)[1];e.s=cl((e.s||1)*(t==='big'?1.12:1/1.12),.4,2.5);const q=size(e)[1]/o;for(const z of pl.it)if(z.on===e.i)shift(z,z.i,(z.x-e.x)*(q-1),(z.y-e.y)*(q-1));if(pl.d.on===e.i)shift(pl.d,'me',(pl.d.x-e.x)*(q-1),(pl.d.y-e.y)*(q-1))}
  else if(t==='flip'){e.f=e.f?0:1;for(const z of pl.it)if(z.on===e.i)shift(z,z.i,2*(e.x-z.x),0);if(pl.d.on===e.i)shift(pl.d,'me',2*(e.x-pl.d.x),0)}
  else if(t==='front'||t==='back'){const kind=T[e.n][2],my=e.y+(e.z||0),L=(e.on?pl.it.filter(z=>z.on===e.on):pl.it.filter(z=>!z.on&&(T[z.n][2]>1)===(kind>1)&&T[z.n][2]*(kind>1?0:1)===kind*(kind>1?0:1))).filter(z=>z!==e).map(z=>z.y+(z.z||0));if(kind>1&&!e.on&&!pl.d.on&&!pl.d.off)L.push(pl.d.y);const N2=t==='front'?L.filter(y=>y>=my).sort((a,b)=>a-b)[0]:L.filter(y=>y<=my).sort((a,b)=>b-a)[0];if(N2===undefined)tell(t==='front'?'맨 앞이에요':'맨 뒤예요');else e.z=N2+(t==='front'?.5:-.5)-e.y}
  else if(t==='copy'){const z=spawn(e.n,cl(e.x+Math.min(160,size(e)[0]*.6),60,WW-60),e.y);if(z){z.s=e.s;z.l=e.l;if(e.f)z.f=1;if(e.c)z.c=e.c;pk=z;drop(z);SND.wear()}}
  else if(t==='lit')e.l=e.l?0:1;
  else if(t==='del'){for(const q of pl.it)if(q.on===e.i)loose(q);if(pl.d.on===e.i){pl.d.m=0;delete pl.d.on;pl.d.y=1100}pl.it.splice(pl.it.indexOf(e),1);pk=null;SND.off();tell(T[e.n][0]+' 정리했어요')}
  past();tools();save();kick()};
$('rundo').onclick=()=>{const z=hist.pop();if(!z)return;falls.length=0;pk=null;const o=tidy(JSON.parse(z[1]),z[0]);P.R[z[0]]=o;if(z[0]!==P.at)go(z[0]);pl=o;SND.off();$('rundo').disabled=!hist.length;nightUI();drawer();tools();save();kick();tell('되돌렸어요')};
$('rlist').addEventListener('wheel',e=>{$('rlist').scrollLeft+=e.deltaY||e.deltaX},{passive:true});
$('rcats').onclick=e=>{const b=e.target.closest('button');if(b){cat=b.dataset.c;SND.tab();if(cat==='벽지'||cat==='바닥'){pk=null;tools();kick()}drawer()}};
$('rlist').addEventListener('pointerdown',e=>{const b=e.target.closest('button');blockClick=false;if(b){if(b.dataset.n)load(b.dataset.n);pend={n:b.dataset.n,id:e.pointerId,x:e.clientX,y:e.clientY,s:$('rlist').scrollLeft,lx:e.clientX,t:performance.now(),v:0};try{b.releasePointerCapture(e.pointerId)}catch(_){}}});
$('rlist').onclick=e=>{const b=e.target.closest('button');if(!b||blockClick){blockClick=false;return}if(!b.dataset.n){mark();const q=cat==='벽지'?pl.w:pl.g,old=floor();if(b.dataset.p)q.p=b.dataset.p;else q.c=b.dataset.q;const f=floor()-old;if(f>0){for(const e of pl.it)if(!e.on&&T[e.n][2]&&e.y<floor()+24)shift(e,e.i,0,floor()+24-e.y);if(!pl.d.on&&pl.d.y<floor()+30)pl.d.y=floor()+30}SND.color();past();save();drawer();kick();return}mark();const n=b.dataset.n,t=T[n][2],i=cx+vw()/2+(Math.random()-.5)*Math.min(500,vw()*.45);load(n);const z=spawn(n,i,t===0?Math.max(T[n][1]+40,floor()*.6):t===1?WH-110:Math.max(T[n][1]*.8,floor()-330));if(z){SND.color();if(t===2)z.y=Math.max(z.y,floor()-160);if(t===2||t===3&&n!=='q_balloon'){fall(z,z.i,Math.min(WH-20,floor()+(t===3?170:70)+Math.random()*110))}pk=z;past();tools();save()}};
function nightUI(){const b=$('rnight');b.innerHTML=pl.n?ic('summer')+'낮':ic('night')+'밤';b.setAttribute('aria-label',pl.n?'낮으로 바꾸기':'밤으로 바꾸기');kick()}
// lamps come on by themselves at night and go off in the morning
function dusk(){mark();pl.n=pl.n?0:1;for(const e of pl.it)if(e.n==='u_lamp'||e.n==='u_tent')e.l=pl.n;past();tools();nightUI();save();pl.n?chimeLow():SND.color()}
$('rnight').onclick=dusk;
$('rplace').onclick=()=>{const b=$('rplaces');b.hidden=!b.hidden;SND.tab();if(!b.hidden)b.innerHTML=Object.keys(PL).map(a=>`<button data-a="${a}" aria-pressed="${a===P.at}"><img src="${url('bg_'+a)}" alt=""><span>${PL[a][0]}</span></button>`).join('')+`<div><button data-x="doll">${ic('doll')}${pl.d.off?'인형 넣기':'인형 빼기'}</button><button data-x="empty">${ic('empty')}모두 비우기</button></div>`};
$('rplaces').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.x){$('rplaces').hidden=true;mark();if(b.dataset.x==='doll'){if(pl.d.off)delete pl.d.off;else pl.d.off=1;tell(pl.d.off?'인형은 잠깐 쉬어요':'인형이 왔어요')}else{pl.it=[];pl.d.m=0;if(pl.d.on)pl.d.y=1100;delete pl.d.on;pk=null;falls.length=0;tell('비웠어요. 되돌리기로 다시 살릴 수 있어요')}past();tools();save();SND.off();kick()}else if(b){$('rplaces').hidden=true;go(b.dataset.a);SND.surprise();tell(PL[P.at][0])}};
function go(a){const old=P.at;if(old!==a){delete X['w_'+old]}pk=null;was='';P.at=a;playing=0;pl=P.R[a]=P.R[a]||fresh(a);falls.length=0;hold=null;vel=0;glow=pl.n?1:0;if(old!==a){cat=pl.w?'가구':'바깥';drawer()}tools();pl.it.forEach(e=>load(e.n));for(const e of[pl.d])if(!e.on)e.y=Math.max(e.y,floor()+30);nightUI();pan(pl.d.x-vw()/2);save();kick();$('rplace').lastElementChild.textContent=PL[a][0]}
$('rback').onclick=()=>leave();
$('rsave').onclick=()=>{pk=null;tools();render();SND.photo();const w=1500,h=Math.round(w*v.height/v.width),e=document.createElement('canvas'),b=Math.round(w*.035);e.width=w+b*2;e.height=h+b*2+110;const c=e.getContext('2d');c.fillStyle='#fffaf3';c.fillRect(0,0,e.width,e.height);c.imageSmoothingQuality='high';c.drawImage(v,b,b,w,h);c.fillStyle='#4a2f3a';c.font='56px Jua,sans-serif';c.textBaseline='middle';c.fillText('소미의 방',b+8,h+b+66);c.textAlign='right';c.font='40px Jua,sans-serif';c.fillStyle='#d9486e';c.fillText(today(),b+w-8,h+b+68);
  e.toBlob(q=>{if(!q)return;snap={b:q,o:null,url:URL.createObjectURL(q)};const d=$('card');d.querySelector('img').src=snap.url;d.querySelector('p').textContent='사진 저장을 누르면 간직할 수 있어요';$('again').hidden=true;d.hidden=false;$('keepit').focus()},'image/jpeg',.92)};
function enter(){open=true;looks={};RIG.clear();playing=0;ease=0;look2.i=null;face=null;root.hidden=false;document.querySelector('main').inert=true;v._ok=0;pl=P.R[P.at]=P.R[P.at]||fresh(P.at);cat=pl.w?'가구':'바깥';drawer();go(P.at);$('rundo').disabled=!hist.length;resize();SND.surprise();tell('끌어서 옮기고, 눌러서 바꿔 보세요!');$('rback').focus({preventScroll:true})}
function leave(t){open=false;hold=null;save();root.hidden=true;document.querySelector('main').inert=false;SND.tab();if(t){tab=t;sel=-1;far=true;tabsUI()}draw('jump');items();$('goroom').focus({preventScroll:true})}
$('goroom').onclick=enter;
return{enter,leave,get state(){return P},view:()=>({cx,k:k/dr,oy:oy/dr})}})();
