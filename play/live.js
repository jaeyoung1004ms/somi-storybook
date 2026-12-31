// 놀이터에서 톡 누르면 살아나는 것들. 자리는 모두 배경 그림 1920x1200 기준이고 네 계절이 같음
// index.html 보다 먼저 읽히고, 거기 있는 season·night·mon·going·talk·pick·G 등을 누를 때 씀
const VW = 1920, VH = 1200, DAYC = ['#ffd75e', '#ff7d92', '#8fe0ff', '#a8f09c'];
const at = (x, y) => { const r = $('stage').getBoundingClientRect(); return [r.left + x / VW * r.width, r.top + y / VH * r.height, r.width / VW]; }; // 그림 자리 → 화면 자리, 배율
const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
// 동네마다 다른 자리는 MAPS에. 지금 동네는 M (index.html의 show가 바꿈)
const HOT = [['wheel', '관람차', 73, 9, 11.5, 20], ['fall', '폭포', 17.5, 21, 6, 13]];
const SMOKE = [[1772, 384], [1252, 848], [112, 308], [1775, 248], [1848, 274]];
// 트리 장식 자리(나무 그림의 %)와 색: 맨 앞은 꼭대기 별
const BULB = [[50, 7, '#ffe98a'], [59, 30, '#ffe08a'], [36, 39, '#ff9a9a'], [45, 21, '#b9dcff'], [23, 45, '#b9dcff'], [77, 44, '#ffa3a3'], [70, 59, '#dcc4ff'], [31, 66, '#a9d4ff'], [48, 67, '#ffe08a'], [24, 80, '#dcc4ff'], [67, 77, '#ffe08a'], [11, 71, '#ff9a9a']];
const WHEEL = [[1510, 124], [1561, 138], [1598, 174], [1612, 227], [1598, 278], [1561, 315], [1510, 329], [1458, 315], [1421, 278], [1408, 227], [1421, 174], [1458, 138]];
// 나무 [가운데 x, y, 반너비, 반높이]
const TREES = [[312, 1065, 112, 145], [40, 510, 72, 120], [62, 318, 48, 62], [208, 340, 36, 50], [1442, 455, 56, 92], [1880, 510, 58, 115], [1690, 278, 44, 66], [1365, 278, 38, 44], [212, 218, 66, 46], [462, 222, 46, 36], [790, 348, 26, 50], [1140, 345, 28, 50], [1210, 424, 46, 80]];
// 덤불: 윤곽(이 안쪽 그림을 동물 앞에 한 번 더 덮어 진짜 뒤에 숨은 것처럼 보임), 동물이 나오는 자리 [가운데, 바닥, 높이]
const line = (t) => t.split(' ').map((q) => q.split(',').map(Number));
const BUSH = [{ p: line('0,761 8,757 16,757 20,751 27,748 38,751 44,746 54,744 64,747 70,754 79,757 84,767 93,768 101,774 104,786 110,790 111,799 109,806 114,802 118,791 126,785 138,782 147,786 151,794 158,797 161,804 167,808 169,813 177,817 183,826 183,836 178,844 158,850 135,850 125,856 103,854 98,862 78,872 40,876 15,878 0,874'), a: [56, 802, 150] },
  { p: line('1590,1185 1597,1184 1600,1177 1610,1173 1618,1174 1621,1158 1627,1147 1638,1138 1653,1135 1662,1128 1673,1126 1687,1129 1694,1136 1703,1132 1713,1136 1718,1142 1722,1132 1732,1128 1732,1117 1738,1105 1753,1100 1758,1092 1770,1088 1779,1090 1781,1075 1790,1060 1803,1053 1815,1052 1823,1048 1835,1048 1840,1053 1848,1047 1858,1046 1865,1049 1877,1055 1883,1070 1895,1067 1905,1071 1920,1078 1920,1200 1590,1200'), a: [1838, 1096, 156] }];
const HOUSE = [[72, 300, 116, 98], [1710, 250, 172, 110]];
const RIVER = [[[395, 392], [450, 440], [415, 500], [420, 570], [470, 640], [480, 675], [588, 690], [580, 620], [500, 560], [465, 500], [520, 440], [472, 392]], [[402, 782], [330, 840], [200, 885], [0, 955], [0, 1165], [150, 1080], [330, 985], [470, 880], [528, 802]]];
const BRIDGE = [[350, 700], [420, 660], [595, 682], [600, 770], [540, 802], [350, 772]];
const MAPS = {
  plaza: { HOT, SMOKE, TREES, BUSH, HOUSE, RIVER, BRIDGE, YARD: [], lamp: 1, moon: 1, win: [[[93, 376], [113, 378]], [[1739, 294], [1838, 318]]], say: [[130, 300], [1800, 250]] },
  alley: { HOT: [], SMOKE: [[1382, 350], [645, 258], [1353, 247], [1731, 194]], BUSH: [], RIVER: [], BRIDGE: [], lamp: 0, moon: 0,
    TREES: [[164, 442, 70, 125], [784, 455, 72, 115], [1172, 428, 60, 100], [1755, 450, 84, 132], [200, 877, 75, 140], [150, 240, 40, 60], [1290, 490, 40, 80], [120, 1130, 170, 80], [1800, 1140, 170, 75]],
    HOUSE: [[616, 256, 88, 56], [1296, 243, 80, 64], [1672, 189, 88, 67]], win: [[[678, 305]], [[1315, 278], [1348, 293], [1362, 291]], [[1696, 224]]], say: [[656, 250], [1338, 240], [1716, 188]],
    YARD: [] },
  // 반짝이 거리: ICE 연못(겨울에만 얼어서 스케이트, 다른 계절은 첨벙) [가운데 x, y, 반너비, 반높이], HOT의 둥근 집(igloo)·길가 물건(sled)·풍차는 배경에 그려진 것
  home: { HOT: [['mill', '풍차', 53.8, 10.8, 9.2, 20.7], ['igloo', '둥근 집', 15.3, 34.7, 15, 18.3], ['sled', '길가 쉼터', 38.2, 82.3, 9, 8.4]], SMOKE: [[645, 258], [1353, 247], [1731, 194]], BUSH: [], RIVER: [], BRIDGE: [], lamp: 0, moon: 1, ICE: [958, 764, 230, 90],
    TREES: [[160, 248, 36, 72], [184, 460, 80, 140], [308, 376, 50, 72], [72, 408, 55, 80], [784, 455, 72, 115], [1752, 448, 95, 130], [1824, 384, 50, 75], [180, 880, 90, 140], [120, 1140, 170, 80], [1800, 1140, 160, 70]],
    HOUSE: [[616, 256, 88, 56], [1296, 243, 80, 64], [1672, 189, 88, 67]], win: [[[678, 305]], [[1315, 278], [1348, 293]], [[1696, 224]]], say: [[656, 250], [1338, 240], [1716, 188]],
    YARD: [] }
};
let M = MAPS.plaza;
const inside = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i][1] > y) !== (p[j][1] > y) && x < (p[j][0] - p[i][0]) * (y - p[i][1]) / (p[j][1] - p[i][1]) + p[i][0]) c = !c; return c; };
const oval = (x, y, [a, b, w, h]) => ((x - a) / w) ** 2 + ((y - b) / h) ** 2 < 1;
const R = (a, b) => a + Math.random() * (b - a), wig = (b, c) => { b.classList.remove(c); b.offsetWidth; b.classList.add(c); };
const nth = {}, turn = (k, L) => { nth[k] = nth[k] === undefined ? 0 : (nth[k] + 1) % L.length; return L[nth[k]]; }; // 차례로 하나씩 (같은 말이 잇따라 안 나오게)

// ---- 알갱이: 한 장의 캔버스에 그리고, 다 사라지면 멈춤 ----
const Dust = (() => {
  let v, c, L = [], on = false, last = 0;
  const shape = {
    dot(p, r) { c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); if (p.e) { c.strokeStyle = p.e; c.lineWidth = 1.2; c.stroke(); } },
    spark(p, r) { c.strokeStyle = p.c; c.lineWidth = r; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045); c.lineTo(p.x, p.y); c.stroke(); },
    star(p, r) { c.translate(p.x, p.y); c.rotate(p.a * 0.4); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * 0.7854, q = i % 2 ? r * 0.36 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); } c.fill(); },
    leaf(p, r) { c.translate(p.x, p.y); c.rotate(p.a); c.scale(1, 0.4 + 0.6 * Math.abs(Math.cos(p.a))); c.beginPath(); c.moveTo(-r, 0); c.quadraticCurveTo(0, -r * 1.1, r, 0); c.quadraticCurveTo(0, r * 1.1, -r, 0); c.fill(); },
    heart(p, r) { c.translate(p.x, p.y); c.beginPath(); c.moveTo(0, r * 0.9); c.bezierCurveTo(-r * 1.5, -r * 0.1, -r * 0.8, -r * 1.2, 0, -r * 0.4); c.bezierCurveTo(r * 0.8, -r * 1.2, r * 1.5, -r * 0.1, 0, r * 0.9); c.fill(); if (p.e) { c.strokeStyle = p.e; c.lineWidth = 1.2; c.stroke(); } },
    ring(p, r, q) { c.strokeStyle = p.c; c.lineWidth = 2.5 * (1 - q) + 0.6; c.beginPath(); c.ellipse(p.x, p.y, r * (0.2 + q), r * (0.2 + q) * 0.42, 0, 0, 7); c.stroke(); }
  };
  function frame(n) {
    const dt = Math.min(0.04, (n - last) / 1000); last = n; c.clearRect(0, 0, v.width, v.height);
    L = L.filter((p) => (p.t += dt) < p.l);
    for (const p of L) {
      if (p.t < 0) continue;
      const q = p.t / p.l, d = Math.exp(-p.d * dt); p.vx *= d; p.vy = p.vy * d + p.g * dt; p.x += (p.vx + Math.sin(p.t * 3 + p.s) * p.w) * dt; p.y += p.vy * dt; p.a += p.z * dt;
      c.save(); c.globalAlpha = Math.min(1, (1 - q) * p.f, p.t * 12); c.fillStyle = p.c; shape[p.k](p, p.k === 'ring' ? p.r : p.r * (p.k === 'heart' ? Math.min(1, p.t * 6) : 1), q); c.restore();
    }
    if (L.length) requestAnimationFrame(frame); else { on = false; c.clearRect(0, 0, v.width, v.height); }
  }
  const ready = () => {
    if (!v) { v = document.createElement('canvas'); v.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:4'; document.body.append(v); c = v.getContext('2d'); }
    if (v.width !== innerWidth || v.height !== innerHeight) { v.width = innerWidth; v.height = innerHeight; }
  };
  addEventListener('load', () => setTimeout(() => calm() || ready(), 600)); // 처음 터질 때 멈칫하지 않게 미리
  return (P) => {
    if (calm() || L.length > 400) return; ready();
    for (const p of P) L.push({ vx: 0, vy: 0, g: 0, d: 0, w: 0, s: R(0, 6), a: R(0, 6), z: 0, f: 2.5, k: 'dot', t: 0, ...p });
    if (!on) { on = true; last = performance.now(); requestAnimationFrame(frame); }
  };
})();
const many = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const EDGE = '#a9bfdc'; // 눈은 하얀 땅에서도 보이게 푸른 테
// 나무를 흔들면 떨어지는 것: 겨울 눈, 봄 꽃잎, 여름 잎, 가을 낙엽
function shed(x, y, w, h, n) {
  const [X, Y, s] = at(x, y), C = { winter: ['#fff'], spring: ['#ffb9cd', '#ffd9e4', '#ff9fbb'], summer: ['#6fae5c', '#8cc873', '#4f9150'], autumn: ['#e8923f', '#d96b3b', '#efc04c'] }[season], snow = season === 'winter';
  Dust(many(n, () => ({ k: snow ? 'dot' : 'leaf', e: snow ? EDGE : 0, c: C[Math.random() * C.length | 0], x: X + R(-w, w) * s * 0.75, y: Y + R(-h * 0.6, h * 0.3) * s, vy: R(5, 25), g: snow ? 130 * s : 60 * s, d: 0.8, w: snow ? 5 : 26, z: snow ? 0 : R(-3, 3), r: (snow ? R(3, 7.5) : R(6, 10)) * Math.max(0.6, s), l: R(1.1, 1.9), t: -R(0, 0.25) })));
}
function splash(X, Y, s, up = 1) {
  Dust([0, 0.16, 0.34].map((t) => ({ k: 'ring', c: '#ffffff', x: X, y: Y, r: 62 * s, l: 0.95, t: -t, f: 1.6 })));
  Dust(many(13, () => { const a = R(-2.6, -0.55), q = R(150, 330) * s * up; return { c: Math.random() < 0.5 ? '#ffffff' : '#c4f0fb', e: '#6fb9d4', x: X, y: Y, vx: Math.cos(a) * q * 0.6, vy: Math.sin(a) * q, g: 720 * s, r: R(2.5, 6) * s, l: R(0.5, 0.75) }; }));
}
function hearts(X, Y, n = 5) { Dust(many(n, (i) => ({ k: 'heart', c: i % 2 ? '#ff8fab' : '#ffb0c4', e: '#e2688a', x: X + R(-26, 26), y: Y + R(-8, 8), vy: -R(45, 85), w: 16, d: 0.5, r: R(6, 11), l: R(1, 1.5), t: -i * 0.09 }))); }
function stars(X, Y, n = 9, r = 90) { Dust(many(n, (i) => { const a = i / n * 6.28 + R(-0.3, 0.3); return { k: 'star', c: ['#ffd75e', '#ffb347', '#ff9fbd', '#fff0a8'][i % 4], x: X, y: Y, vx: Math.cos(a) * r * 2.6, vy: Math.sin(a) * r * 2.6, d: 3, g: 60, z: 4, r: R(6, 11), l: R(0.6, 1) }; })); }
// 불꽃: 꼬리를 그으며 올라가 동그랗게 터짐
function firework(x0, y0, x, y, r, col, t) {
  const [X0, Y0, s] = at(x0, y0), [X, Yy] = at(x, y), Y = Math.max(Yy, 46), up = 0.42;
  Dust(many(9, (i) => ({ k: 'spark', c: '#ffcf5a', x: X0 + (X - X0) * i / 9, y: Y0 + (Y - Y0) * i / 9, vx: (X - X0) * 0.9, vy: (Y - Y0) * 0.9, r: 3.2 * s + 0.8, l: 0.2, t: -t - i / 9 * up, f: 3 })));
  Dust(many(40, (i) => { const big = i < 26, a = i / (big ? 26 : 14) * 6.283, q = r * s * (big ? 1 : 0.55) * 3.1 * R(0.93, 1.05); return { k: 'spark', c: col[big ? 0 : 1], x: X, y: Y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, d: 2.9, g: 70 * s, r: (big ? 4.6 : 3.8) * s + 0.8, l: R(1, 1.35), t: -t - up, f: 2.2 }; }));
}
// 불빛 하나를 잠깐 켬
function glow(x, y, r, col, ms, delay = 0, peak = 1) {
  if (calm()) return; const e = document.createElement('i'); e.className = 'glow'; e.style.cssText = `left:${x / VW * 100}%;top:${y / VH * 100}%;width:${r / VW * 200}%;--c:${col}`; $('stage').append(e);
  e.animate([{ opacity: 0 }, { opacity: peak, offset: 0.2 }, { opacity: peak, offset: 0.65 }, { opacity: 0 }], { duration: ms, delay, fill: 'backwards' }).onfinish = () => e.remove();
}
// 언 연못: 동물이 미끄러지며 지나감
function skate() {
  if (document.querySelector('.ska')) return; const [a, b, w, h] = M.ICE, who = turn('ska', ['hamster', 'catknit', 'rabbit', 'dogscarf']), e = document.createElement('img'), S = $('stage'), H = 118;
  e.className = 'ska'; e.src = `${G}v_${who}.webp`; e.alt = ''; e.style.cssText = `position:absolute;left:0;top:0;height:${H / VH * 100}%;pointer-events:none;z-index:1;opacity:0`; S.insertBefore(e, S.querySelector('.lot'));
  const run = () => { const s = S.offsetWidth / VW, W = e.offsetWidth, K = many(25, (i) => { const t = i / 24, q = -2.9 + t * 7.6, z = 0.82; return { transform: `translate(${(a + Math.cos(q) * w * z) * s - W / 2}px,${(b + 34 + Math.sin(q) * h * 0.62 - H) * s}px) rotate(${Math.sin(q) * -9}deg)`, opacity: t < 0.04 || t > 0.97 ? 0 : 1 }; }); Fx.play('whoosh'); setTimeout(() => { if (!going) talk(turn('ice', ['미끌미끌, 재미있다!', '빙글빙글 돌아요!', '같이 타요, 소미!']), e); }, 300); e.animate(K, { duration: calm() ? 10 : 3600, easing: 'ease-in-out' }).onfinish = () => { Fx.play('twinkle'); const [X, Y, u] = at(a - 60, b); stars(X, Y, 8, 60 * u + 20); e.remove(); }; };
  if (e.complete) run(); else { e.onload = run; e.onerror = () => e.remove(); }
}
// 아직 빈 자리: 눈 속에서 동물이 폴짝 나와 한마디
function visit(x, y) {
  if (document.querySelector('.vis')) return; const e = document.createElement('img'), S = $('stage'); e.className = 'vis'; e.src = `${G}v_${turn('vis', ['rabbit', 'catknit', 'hamster'])}.webp`; e.alt = ''; e.style.cssText = `position:absolute;left:${x / VW * 100}%;top:${y / VH * 100}%;height:11%;translate:-50% -100%;transform-origin:50% 100%;pointer-events:none;z-index:1`; S.insertBefore(e, S.querySelector('.lot'));
  const run = () => { Fx.play('snow'); const [X, Y, s] = at(x, y); Dust(many(14, () => { const a = R(-2.7, -0.44), q = R(70, 170); return { c: '#fff', e: EDGE, x: X, y: Y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, g: 320, r: R(3, 7) * Math.max(0.6, s), l: 0.7 }; })); setTimeout(() => { Fx.play('peek'); talk(turn('visit', ['여기엔 뭐가 생길까요?', '새 집이 들어올 자리예요!', '아빠가 생각하고 있대요!']), e); }, 260); e.animate([{ transform: 'scale(.2)', opacity: 0, easing: 'cubic-bezier(.2,1.6,.4,1)' }, { transform: 'none', opacity: 1, offset: 0.14 }, { transform: 'translateY(-14%)', offset: 0.24 }, { transform: 'none', offset: 0.34 }, { transform: 'none', opacity: 1, offset: 0.9 }, { transform: 'scale(.3)', opacity: 0 }], { duration: 2900 }).onfinish = () => e.remove(); };
  if (e.complete) run(); else { e.onload = run; e.onerror = () => e.remove(); }
}
// 덤불 뒤에서 동물이 빼꼼
function peek(i) {
  if (document.querySelector('.peek')) return; const B = BUSH[i], [x, y, h] = B.a, who = turn('peek', season === 'winter' ? ['rabbit', 'catknit', 'hamster'] : ['rabbit', 'cat', 'chick', 'hamster']);
  const c = B.p, X = c.map((q) => q[0]), Y = c.map((q) => q[1]); shed((Math.min(...X) + Math.max(...X)) / 2, Math.min(...Y) + 40, (Math.max(...X) - Math.min(...X)) / 2, 30, 9); Fx.play('rustle');
  const e = document.createElement('div'); e.className = 'peek'; e.innerHTML = `<img class="an" src="${G}v_${who}.webp" alt="" style="left:${x / VW * 100}%;top:${(y - h) / VH * 100}%;height:${h / VH * 100}%"><div style="clip-path:polygon(${c.map(([a, b]) => `${a / VW * 100}% ${b / VH * 100}%`).join(',')})"><img src="${$('bg').getAttribute('src')}" alt=""></div>`;
  const im = e.firstChild; $('stage').insertBefore(e, $('stage').querySelector('.lot'));
  const run = () => { const dn = 'translate(-50%,72%)', u = 'translate(-50%,0)'; const a = im.animate(calm() ? [{ transform: u }, { transform: u }] : [{ transform: dn, easing: 'cubic-bezier(.2,1.5,.4,1)' }, { transform: u, offset: 0.16 }, { transform: u, offset: 0.36 }, { transform: 'translate(-50%,0) rotate(-6deg)', offset: 0.44 }, { transform: 'translate(-50%,0) rotate(6deg)', offset: 0.54 }, { transform: u, offset: 0.62 }, { transform: u, offset: 0.84, easing: 'ease-in' }, { transform: dn }], { duration: 2900 }); setTimeout(() => { Fx.play('peek'); talk('까꿍!', im); }, 330); a.onfinish = () => e.remove(); };
  im.style.transform = 'translate(-50%,72%)'; if (im.complete) run(); else { im.onload = run; im.onerror = () => e.remove(); }
}
// 광장 소미: 옷과 시간에 맞는 말. 빠르게 여러 번 누르면 간지럼
let tick = [];
function me(b) {
  const o = outfit(), n = Date.now(); tick = tick.filter((t) => n - t < 2200).concat(n); wig(b, 'jump');
  if (tick.length >= 5) { tick = []; Fx.play('giggle'); const [X, Y] = mid(b, 0.5, 0.15); hearts(X, Y, 7); return talk('히히, 간지러워!', b); }
  Fx.play(o === 'sleep' ? 'yawn' : 'giggle');
  talk(turn('me' + o, { sleep: ['하암, 이제 졸려요', '토끼 인형도 잘 자요', '내일 또 놀자!'], xmas: ['메리 크리스마스!', '산타 할아버지가 다녀가셨대!', '내 산타 옷 어때요?', '트리를 콕 눌러 봐요!', '하늘에 풍선이 보이면 잡아 봐요!'], birthday: ['생일 축하해, 소미야!', '오늘은 소미가 주인공!', '케이크 먹고 싶다!'], hanbok: ['즐거운 명절이에요!', '내 한복 예쁘지요?', '맛있는 거 많이 먹었어요?'], winter: ['안녕, 소미야!', '눈사람 만들고 싶다!', '덤불 속에 누가 있나 봐요', '오늘은 뭐 하고 놀까?'], spring: ['안녕, 소미야!', '꽃향기가 솔솔 나요', '벚나무를 톡 흔들어 봐요', '오늘은 뭐 하고 놀까?'], summer: ['안녕, 소미야!', '강물이 시원해 보여요', '덤불 속에 누가 있나 봐요', '오늘은 뭐 하고 놀까?'], autumn: ['안녕, 소미야!', '낙엽이 바스락바스락!', '나무를 톡 흔들어 봐요', '오늘은 뭐 하고 놀까?'] }[o]), b);
}
const mid = (b, x, y) => { const r = b.getBoundingClientRect(); return [r.left + r.width * x, r.top + r.height * y]; };
const PLAY = {
  tree(b) { wig(b, 'wig'); wig(b, 'lit'); Fx.play('jingle'); const [X, Y] = mid(b, 0.5, 0.45), w = b.offsetWidth; Dust(many(16, () => ({ k: 'star', c: Math.random() < 0.6 ? '#ffd75e' : '#fff3b8', x: X + R(-w, w) * 0.42, y: Y + R(-w, w) * 0.6, vy: R(10, 40), g: 60, w: 12, z: 3, r: R(4, 8), l: R(0.8, 1.5), t: -R(0, 0.4) }))); },
  dog(b) { wig(b, 'hop'); Fx.play('bark'); const [X, Y] = mid(b, 0.5, 0); hearts(X, Y + 6, 4); talk(turn('dog', ['멍멍!', '왈왈!', '쓰다듬어 줘서 좋아요!']), b); },
  water(b) { Fx.play('water'); const [X, Y] = mid(b, 0.5, 0.3), s = at(0, 0)[2]; splash(X, Y, s * 1.2, 0.8); },
  fall() { Fx.play('water'); const [X, Y, s] = at(392, 372); splash(X, Y, s); },
  // 반짝이 거리 왼쪽 집과 길가 물건은 계절마다 다르게 그려져 있음(겨울 이글루·썰매, 봄 둥근 집·꽃수레, 여름 정자·벤치, 가을 돔 집·수레)
  igloo(b) { wig(b, 'wig'); Fx.play('knock'); const [X, Y] = mid(b, 0.5, 0.2); hearts(X, Y, 4); talk(turn('igloo', { winter: ['똑똑! 누가 살고 있을까요?', '이글루 안은 따뜻해요', '눈으로 만든 집이에요!'], spring: ['똑똑! 누가 살고 있을까요?', '둥근 집에 봄이 왔어요', '꽃향기가 솔솔 나요'], summer: ['여기는 시원한 그늘이에요', '바람이 솔솔 불어요', '잠깐 쉬었다 갈까요?'], autumn: ['똑똑! 누가 살고 있을까요?', '동그란 창문이 있어요', '집 앞에 낙엽이 쌓였어요'] }[season]), b); },
  sled(b) { wig(b, 'hop'); Fx.play(season === 'winter' ? 'whoosh' : 'rustle'); talk(turn('sled', { winter: ['썰매 타러 가요!', '슝! 신나게 달려요'], spring: ['수레에 꽃이 가득해요', '어떤 꽃이 제일 예뻐요?'], summer: ['의자에 앉아 쉬어 가요', '여기서 연못이 잘 보여요'], autumn: ['덜컹덜컹 수레예요', '낙엽을 가득 실어 볼까요?'] }[season]), b); },
  mill() { Fx.play('whoosh'); const [X, Y, s] = at(1120, 225); Dust(many(26, (i) => { const a = i / 26 * 6.283, r = R(45, 95) * s; return { k: i % 3 ? 'dot' : 'star', c: i % 3 ? '#fff' : '#ffd75e', e: i % 3 ? EDGE : 0, x: X + Math.cos(a) * r, y: Y + Math.sin(a) * r, vx: -Math.sin(a) * 130 * s, vy: Math.cos(a) * 130 * s, d: 0.7, z: 3, r: R(3, 6.5) * Math.max(0.7, s), l: R(0.9, 1.4) }; })); talk(turn('mill', ['바람이 휘이잉!', '풍차가 바람을 불러요']), [1360, 215]); },
  castle() { Fx.play('boom'); const P = [['#ff5f86', '#ffc93c'], ['#3fa9f5', '#ff8fd0'], ['#ffb01f', '#8a6cf0']]; firework(870, 210, 790, 135, 105, P[0], 0); firework(1050, 210, 1135, 120, 110, P[1], 0.32); firework(1000, 90, 965, 165, 135, P[2], 0.68); },
  wheel() { if (document.querySelector('.glow.w')) return; Fx.play('wheel'); WHEEL.forEach(([x, y], i) => { for (const k of [0, 1]) glow(x, y, 15, DAYC[(i + k) % 4], 520, i * 80 + k * 960); glow(x, y, 17, DAYC[i % 4], 900, 1980); }); document.querySelectorAll('.glow').forEach((e) => e.classList.add('w')); }
};
// 그 자리에 그려진 것: [무엇, 번호]
function thing(x, y) {
  if (night && M.moon && oval(x, y, [180, 90, 75, 75])) return ['moon'];
  let i = M.BUSH.findIndex((q) => inside(x, y, q.p)); if (i >= 0) return ['bush', i];
  i = M.HOUSE.findIndex(([a, c, w, t]) => x > a && x < a + w && y > c && y < c + t); if (i >= 0) return ['house', i];
  if (M.lamp && x > 1040 && x < 1098 && y > 440 && y < 592) return ['lamp'];
  i = M.TREES.findIndex((q) => oval(x, y, q)); if (i >= 0) return ['tree', i];
  if (inside(x, y, M.BRIDGE)) return ['bridge'];
  if (M.ICE && oval(x, y, M.ICE)) return ['ice'];
  if (M.YARD.some((p) => inside(x, y, p))) return ['yard'];
  return M.RIVER.some((p) => inside(x, y, p)) ? ['river'] : null;
}
const spot = (e) => { const r = $('stage').getBoundingClientRect(); return [(e.clientX - r.left) / r.width * VW, (e.clientY - r.top) / r.height * VH, r.width / VW]; };
// 건물 단추는 네모라서 빈 구석이 이웃 집이나 나무를 덮음. 건물 그림이 없는 자리에 다른 것이 그려져 있으면 그쪽을 누른 것
const alpha = {};
function lotAt(e) {
  const b = e.target.closest && e.target.closest('button'); if (!b || !b.classList.contains('lot') || b.id === 'me' || e.target.closest('.pin,.sign')) return b;
  const [x, y] = spot(e); if (!thing(x, y)) return b; const t = b.querySelector('.t'), k = t.src;
  try { if (!alpha[k]) { if (!t.complete || !t.naturalWidth) return b; const v = document.createElement('canvas'); v.width = v.height = 64; const c = v.getContext('2d', { willReadFrequently: true }); c.drawImage(t, 0, 0, 64, 64); alpha[k] = c.getImageData(0, 0, 64, 64).data; } } catch (x) { return b; }
  const r = t.getBoundingClientRect(), u = Math.min(63, Math.max(0, (e.clientX - r.left) / r.width * 64 | 0)), w = Math.min(63, Math.max(0, (e.clientY - r.top) / r.height * 64 | 0)); return alpha[k][(w * 64 + u) * 4 + 3] > 60 ? b : null;
}
// 배경을 누름: 그 자리에 그려진 것이 반응
let lampOn = null;
function ground(e) {
  const [x, y, s] = spot(e), X = e.clientX, Y = e.clientY, [k, i] = thing(x, y) || [];
  if (k === 'moon') { Fx.play('twinkle'); glow(180, 90, 120, '#fff3b0', 2200, 0, 0.75); return talk(turn('moon', new Date().getHours() >= 20 || new Date().getHours() < 6 ? ['잘 자요, 소미', '좋은 꿈 꿔요'] : ['안녕, 소미!', '오늘도 즐거웠나요?']), [180, 135], 1); }
  if (k === 'bush') return peek(i);
  if (k === 'house') { const h = i; Fx.play('knock'); const W = M.win[h]; for (const [a, c] of W) glow(a, c, 13, '#ffd84a', 3200, 450); clearTimeout(ground.t); ground.t = setTimeout(() => { if (!going) talk(turn('house' + h, ['누구세요?', '어서 와요, 소미!', season === 'winter' ? '따뜻한 코코아 마실래요?' : '오늘 날씨가 참 좋아요!']), M.say[h]); }, 520); return; }
  if (k === 'lamp') { Fx.play('lamp'); if (night) return glow(1069, 470, 70, '#ffe28a', 1500, 0, 0.6); if (lampOn) { lampOn.remove(); lampOn = null; } else { lampOn = document.createElement('i'); lampOn.className = 'glow'; lampOn.style.cssText = `left:${1069 / VW * 100}%;top:${470 / VH * 100}%;width:3.6%;opacity:.8;--c:#ffd84a`; $('stage').append(lampOn); } return; }
  if (k === 'tree') { const t = M.TREES[i]; Fx.play('rustle'); return shed(...t, Math.round(Math.min(20, 7 + t[2] / 8))); }
  if (k === 'bridge') { Fx.play('wood'); return Dust(many(5, () => ({ c: '#e6c48f', x: X + R(-12, 12), y: Y, vy: -R(30, 70), vx: R(-40, 40), g: 160, r: R(2, 4), l: 0.55 }))); }
  if (k === 'ice') { if (season === 'winter') return skate(); Fx.play('plop'); return splash(X, Y, Math.max(0.55, s)); }
  if (k === 'yard' && area === 'home') return visit(x, y);
  if (k === 'yard') { Fx.play('hammer'); return talk(turn('yard', ['여기엔 어떤 집이 생길까요?', '아빠가 생각하고 있는 자리예요', '소미는 뭐가 생기면 좋겠어요?']), [x, y]); }
  if (k === 'river') { Fx.play('plop'); return splash(X, Y, Math.max(0.55, s)); }
  if (y < 215) { Fx.play('twinkle'); return stars(X, Y, 6, 40); }
  Fx.play('snow'); const w = season === 'winter';
  Dust(many(8, () => { const a = R(-2.7, -0.44), q = R(50, 130); return { k: w ? 'dot' : season === 'summer' ? 'star' : 'leaf', c: { winter: '#fff', spring: '#ffb9cd', summer: '#ffe27a', autumn: '#e8923f' }[season], e: w ? EDGE : 0, x: X, y: Y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, g: 260, z: 3, r: R(3, 6), l: 0.6 }; }));
}
// 받은 선물 상자가 열리고 보물이 나옴 (목록과 기록은 gems.js, 모아 보는 곳은 castle/)
function treasure([k, n, s]) {
  if (going || $('tre')) return badge(); const e = document.createElement('div'); e.id = 'tre'; e.className = 'over'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true');
  e.innerHTML = `<div><div class="im"><img class="bx" src="${G}v_gift.webp" alt="선물 상자"><img class="in" src="${G}${k}.webp" alt=""></div><div class="tx"><h2>${n}</h2><p>${s}</p><p style="color:#8d6f78;font-size:16px">보물의 성에 넣어 둘게요!</p><div class="rw"><button class="y">성에 가 보기</button><button>더 놀기</button></div></div></div>`;
  document.body.append(e); Fx.play('ding'); setTimeout(() => { e.classList.add('op'); Fx.play('tada'); Fx.confetti(); e.querySelector('.y').focus({ preventScroll: true }); }, 1100);
  e.onclick = (v) => { if (!e.classList.contains('op')) return; const b = v.target.closest('button'); if (!b && v.target !== e) return; e.remove(); badge(); if (b && b.className === 'y') { const q = () => go('../castle/', document.querySelector('[data-to="../castle/"]')); area === 'plaza' ? q() : travel('plaza', q); } else Fx.play('tap'); };
}
// 소미네 집 짓는 중(공사장): 소미가 지붕 색을 고르면 완성 그림 팻말이 섬. 기록 somi-house-plan의 roof는 집을 다 지은 뒤에도 씀
const ROOFS = [['딸기', '#f2788f'], ['귤', '#f7a65a'], ['레몬', '#f6d05e'], ['새싹', '#8ccb7e'], ['하늘', '#77bdea'], ['포도', '#a78be0']];
const roof = () => { const r = (get('somi-house-plan', null) || {}).roof; return ROOFS.find((q) => q[0] === r); };
const homeArt = (c) => `<g stroke="#7a4f35" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"><path d="M86 22h12v24H86Z" fill="#f3d9b8"/><path d="M24 56h72v52H24Z" fill="#fff6e3"/><path d="M60 14 108 60H12Z" fill="${c}"/><path d="M33 50h54M44 39h32" stroke="#fff" stroke-opacity=".55"/><path d="M52 108V86a10 10 0 0 1 20 0v22Z" fill="#c98a56"/><path d="M31 70h14v15H31ZM78 70h13v15H78Z" fill="#bfe4f7"/><path d="M38 70v15M84.500 70v15"/></g><circle cx="67" cy="97" r="1.800" fill="#7a4f35"/>`;
const plan = () => { const r = roof(), e = document.querySelector('.plan'); if (e) { e.toggleAttribute('hidden', !r); if (r) e.innerHTML = `<path d="M34 118v34M94 118v34" stroke="#a8744a" stroke-width="9" stroke-linecap="round"/><rect x="3" y="3" width="122" height="122" rx="10" fill="#fffaf0" stroke="#b9803f" stroke-width="6"/><g transform="translate(4 5)">${homeArt(r[1])}</g>`; } };
function build() {
  if (going || $('tre')) return; const old = roof(); let c = old || ROOFS[0];
  const e = document.createElement('div'); e.id = 'tre'; e.className = 'over op'; e.setAttribute('role', 'dialog'); e.setAttribute('aria-modal', 'true');
  e.innerHTML = `<div><h2>${old ? '소미네 집을 짓고 있어요!' : '여기에 소미네 집을 지을 거예요!'}</h2><p>${old ? '지붕 색을 바꾸고 싶으면 골라 봐요' : '지붕은 무슨 색이 좋을까요?'}</p><svg id="hv" viewBox="0 0 120 114" aria-hidden="true"></svg><p id="hn" role="status"></p><div class="roofs">${ROOFS.map((r) => `<button style="background:${r[1]}" data-r="${r[0]}" aria-label="${r[0]}색"></button>`).join('')}</div><div class="rw"><button class="y">이 색으로 할래요</button><button>닫기</button></div></div>`;
  const show = () => { $('hv').innerHTML = homeArt(c[1]); $('hn').textContent = c[0] + '색 지붕'; e.querySelectorAll('[data-r]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.r === c[0])); };
  document.body.append(e); show();
  e.onclick = (v) => { const b = v.target.closest('button'); if (!b && v.target !== e) return; if (b && b.dataset.r) { c = ROOFS.find((r) => r[0] === b.dataset.r); Fx.play('tap'); return show(); }
    e.remove(); if (!b || b.className !== 'y') return Fx.play('tap'); put('somi-house-plan', { ...(get('somi-house-plan', null) || {}), roof: c[0] }); plan(); Fx.play('hammer'); setTimeout(() => Fx.play('tada'), 500); Fx.confetti(); talk(`좋아요! ${c[0]}색 지붕으로 지을게요!`, $('soon')); };
}
// 하늘에 가끔 지나가는 풍선. 잡으면 펑, 매달린 선물은 소미 손으로
function sky() {
  if ($('gift') || going || document.hidden || !$('mail').hidden || $('tre') || document.querySelector('.sky') || calm()) return;
  const b = document.createElement('button'), g = Gem.ready() ? 'gift' : turn('sky', ['heart', 'star']), S = $('stage'), w = S.offsetWidth; b.className = 'sky'; b.setAttribute('aria-label', '풍선'); b.style.top = 2 + Math.random() * 5 + '%';
  b.innerHTML = `<img src="${G}v_balloon.webp" alt=""><img class="g" src="${G}v_${g}.webp" alt="">`; S.append(b);
  const a = b.animate(many(17, (i) => ({ transform: `translate(${-110 + (w + 220) * i / 16}px,${Math.sin(i * 1.57) * 9}px) rotate(${Math.cos(i * 1.57) * 3}deg)`, easing: 'ease-in-out' })), { duration: 30000 }); a.onfinish = () => b.remove();
  b.onclick = (e) => {
    e.stopPropagation(); if (b.dataset.x || going) return; b.dataset.x = 1; const T = g === 'gift' ? Gem.take() : null; a.pause(); Fx.play('pop'); const [o, q] = b.children, [X, Y] = mid(b, 0.5, 0.28); stars(X, Y, 10, 60);
    o.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(1.35)', opacity: 0 }], { duration: 130, fill: 'forwards' });
    const m = $('me').getBoundingClientRect(), r = q.getBoundingClientRect(), see = m.left > -20 && m.right < innerWidth + 20, dx = see ? m.left + m.width / 2 - r.left - r.width / 2 : 0, dy = (see ? m.top + m.height * 0.6 : Math.min(innerHeight * 0.7, r.top + innerHeight * 0.4)) - r.top - r.height / 2;
    setTimeout(() => Fx.play('fall'), 120);
    q.animate(many(13, (i) => { const k = i / 12; return { transform: `translate(${dx * k * k * (3 - 2 * k)}px,${dy * k}px) rotate(${Math.sin(k * 12) * 11 * (1 - k)}deg) scale(${1 - 0.3 * k})` }; }), { duration: 1500, fill: 'forwards' }).onfinish = () => {
      const [cx, cy] = mid(q, 0.5, 0.5); q.animate({ opacity: 0 }, { duration: 160, fill: 'forwards' }).onfinish = () => b.remove(); if (going) return;
      Fx.play('crown'); stars(cx, cy, 14, 120); hearts(cx, cy - 20, 5); if (see) wig($('me'), 'jump'); if (T) { talk('우아, 하늘에서 선물이 왔다!', $('me')); return setTimeout(() => treasure(T), 900); } talk({ gift: '우아, 하늘에서 선물이 왔다!', heart: '우아, 하트를 받았다!', star: '우아, 별을 받았다!' }[g], $('me'));
    };
  };
}
