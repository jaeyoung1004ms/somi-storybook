// 합치기: 다른 기기의 기록을 이 기기의 기록에 더함(backup/에서만 씀. lib/keep.js를 먼저 부름). 이 기기만 바뀌고 다른 기기는 그대로
// 원칙: 모은 것·만든 것은 양쪽 모두 남김. 하나만 고를 수 있는 것은 나중에 바뀐 쪽(모르면 이 기기 것). 여러 번 합쳐도 두 번 세거나 두 벌이 되지 않음
// 새 놀이의 기록을 만들면 아래 R에 한 줄 더할 것(없으면 이 기기 것을 두고, 이 기기에 없을 때만 가져옴). 쌓이는 수는 keep.js의 COUNT에
window.Merge = (() => {
  const { TK, COUNT, BASE, js, tally, own, down, snapshot, all, fill, hash, mine } = Keep._;
  const arr = (x) => Array.isArray(x) ? x : [], obj = (x) => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, uni = (a, b) => [...new Set([...arr(a), ...arr(b)])], day = (s) => { const p = String(s || '').split(/[.-]/).map(Number); return (p[0] || 0) * 1e4 + (p[1] || 0) * 100 + (p[2] || 0); };
  // 목록 합치기: key가 같으면 하나로
  const join = (a, b, key, pickB = () => false) => { const L = [...arr(a)], K = new Map(L.map((x, i) => [key(x), i])); for (const x of arr(b)) { const k = key(x); if (!K.has(k)) { K.set(k, L.length); L.push(x); } else if (pickB(L[K.get(k)], x)) L[K.get(k)] = x; } return L; };
  const sum53 = (s) => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } a = Math.imul(a ^ a >>> 16, 2246822507) ^ Math.imul(b ^ b >>> 13, 3266489909); b = Math.imul(b ^ b >>> 16, 2246822507) ^ Math.imul(a ^ a >>> 13, 3266489909); return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36); };
  // [이 기기 a, 다른 기기 b, 다른 쪽이 더 나중에 바뀌었나] → 합친 것
  const R = {
    'somi-gems': (a, b) => { const got = { ...obj(a.got) }, add = []; for (const [k, d] of Object.entries(obj(b.got))) { if (!got[k]) { got[k] = d; add.push(k); } else if (day(d) < day(got[k])) got[k] = d; } const x = day(a.d), y = day(b.d); return { ...b, ...a, got, fresh: uni(a.fresh, add), d: y > x ? b.d : a.d, n: x === y ? Math.max(a.n || 0, b.n || 0) : y > x ? b.n : a.n }; },
    'somi-castle': (a, b) => Math.max(+a || 0, +b || 0),
    'somi-closet-1': (a, b, nb) => ({ ...a, st: nb && b.st || !a.st ? b.st : a.st, album: join(a.album, b.album, (o) => JSON.stringify(Object.entries(o).filter(([, v]) => v !== '').sort())).map((o, i) => [o, i]).sort((p, q) => day(q[0].day) - day(p[0].day) || p[1] - q[1]).map((p) => p[0]) }),
    'somi-closet-2': (a, b) => ({ ...a, fav: uni(a.fav, b.fav), done: uni(a.done, b.done), now: a.now || b.now || '' }),
    'somi-closet-news': (a, b) => ({ ...a, s: uni(a.s, b.s), t: uni(a.t, b.t) }),
    // 방은 하나씩. 같은 방을 둘 다 꾸몄으면 나중에 꾸민 쪽. 예전 크기로 저장된 방(v 없음)은 방마다 표시
    'somi-closet-room': (a, b, nb) => { const o = { ...a, R: {} }, A = obj(a.R), B = obj(b.R), two = a.v === 2 && b.v === 2; for (const k of uni(Object.keys(A), Object.keys(B))) { const useB = !A[k] || B[k] && nb, r = useB ? B[k] : A[k], v = useB ? b.v : a.v; o.R[k] = two || v !== 2 ? r : { ...r, v: 2 }; } if (!two) delete o.v; if (nb && b.at) o.at = b.at; return o; },
    'somi-closet-design': (a, b, nb) => join(a, b, (x) => x.id || JSON.stringify(x), (x, y) => nb && (y.sent | 0) >= (x.sent | 0) || (y.sent | 0) > (x.sent | 0)),
    'somi-design-pics': (a, b) => join(a, b, (x) => x.id).slice(0, 30),
    'somi-battle': (a) => a,
    somi_playground_save: (a, b) => { const o = { ...b, ...a }; for (const k in o) if (k.endsWith('Best')) o[k] = Math.max(+a[k] || 0, +b[k] || 0); return o; },
    // 놀이 카드: 놀이마다 마지막으로 한 때. 늦은 쪽
    'somi-games-recent': (a, b) => { const o = { ...b }; for (const k in a) o[k] = Math.max(+a[k] || 0, +o[k] || 0); return o; },
    // 방문 횟수: 두 번 합쳐도 늘지 않게 큰 값
    'somi-visits': (a, b) => { const o = { ...b }; for (const k in a) { const p = a[k], q = o[k] || { n: 0, d: {} }, d = { ...q.d }; for (const x in p.d) d[x] = Math.max(+p.d[x] || 0, +d[x] || 0); o[k] = { n: Math.max(+p.n || 0, +q.n || 0), at: Math.max(+p.at || 0, +q.at || 0), d }; } return o; },
    // 병원: 진료 일기는 모두 모음(같은 때는 한 번). 소품은 이 기기에 없는 방만 가져옴
    'somi-hospital': (a, b) => { const o = { ...b, ...a, log: join(a.log, b.log, (x) => x.t + x.p).sort((x, y) => x.t - y.t).slice(-200), decor: {}, day: { ...obj(b.day), ...obj(a.day) } }; for (const k of ['a', 'k']) o.decor[k] = arr(obj(a.decor)[k]).length ? a.decor[k] : arr(obj(b.decor)[k]); return o; },
    'somi-shop': (a, b) => ({ ...a, own: uni(a.own, b.own) }),
    'somi-clock': (a) => a,
    'somi-world': (a, b) => { const mx = (p, q) => { const o = { ...obj(q), ...obj(p) }; for (const k in o) o[k] = Math.max(+obj(p)[k] || 0, +obj(q)[k] || 0); return o; }, st = {}; for (const k of uni(Object.keys(obj(a.st)), Object.keys(obj(b.st)))) { const p = obj(obj(a.st)[k]), q = obj(obj(b.st)[k]), { x: _, ...m } = mx({ ...p, x: 0 }, { ...q, x: 0 }); st[k] = { ...m, x: uni(p.x, q.x) }; } return { ...b, ...a, st, fish: mx(a.fish, b.fish), gu: mx(a.gu, b.gu), sv: mx(a.sv, b.sv), wish: mx(a.wish, b.wish), cr: join(a.cr, b.cr, (x) => JSON.stringify(x)).slice(-12) }; },
    'somi-puzzle': (a, b) => { const done = { ...obj(b.done), ...obj(a.done) }, cur = {}; for (const k of uni(Object.keys(obj(a.cur)), Object.keys(obj(b.cur)))) if (!done[k]) cur[k] = uni(obj(a.cur)[k], obj(b.cur)[k]); return { ...a, done, cur, su: { ...obj(b.su), ...obj(a.su) } }; },
    'somi-mission': (a, b) => { const x = uni(a.x, b.x), c = [...arr(a.c)]; for (const m of arr(b.c)) if (!c.some(y => y[0] === m[0])) c.push(m); const t = { fast: 1 }, o = { ...obj(a.b) }, kind = (id) => c.find(m => m[0] === id)?.[2] || (['greet', 'socks', 'clothes', 'tidy', 'shoes', 'water', 'color'].includes(id) ? 'fast' : ''); for (const id in obj(b.b)) { const p = { ...o[id] }; for (const k in b.b[id]) p[k] = p[k] == null ? b.b[id][k] : (t[kind(id)] && k !== 'n' ? Math.min : Math.max)(p[k], b.b[id][k]); o[id] = p; } return { ...a, c: c.filter(m => !x.includes(m[0])), x, b: o }; },
    'somi-duel': (a, b) => { const co = { ...obj(a).co }; for (const k in obj(b).co || {}) co[k] = Math.max(co[k] || 0, b.co[k] || 0); return { ...a, co }; },
    'somi-island': (a, b) => { const most = (p, q) => { const o = { ...p }; for (const k in q || {}) o[k] = Math.max(+o[k] || 0, +q[k] || 0); return o; }; if (obj(b).v !== 1) return a; if (obj(a).v !== 1) return b; const L = [...(a.list || [])]; for (const h of b.list || []) { const k = L.findIndex(x => x.u === h.u); if (k < 0) L.push(h); else if ((h.t || 0) > (L[k].t || 0)) L[k] = h; } return { ...a, list: L, cur: a.cur || b.cur, help: Math.max(+a.help || 0, +b.help || 0), mat: most(a.mat, b.mat), ev: most(a.ev, b.ev), qc: [...new Set([...(a.qc || []), ...(b.qc || [])])], own: most(a.own, b.own), fish: ((p, q) => { const o = { ...p }; for (const k in q || {}) o[k] = o[k] ? [Math.max(o[k][0], q[k][0]), Math.max(o[k][1], q[k][1])] : q[k]; return o; })(a.fish, b.fish), bug: ((p, q) => { const o = { ...p }; for (const k in q || {}) o[k] = o[k] ? [Math.max(o[k][0], q[k][0]), Math.max(o[k][1], q[k][1])] : q[k]; return o; })(a.bug, b.bug), fos: ((p, q) => { const o = { ...p }; for (const k in q || {}) o[k] = o[k] ? [Math.max(o[k][0], q[k][0]), Math.max(o[k][1], q[k][1])] : q[k]; return o; })(a.fos, b.fos), cor: ((p, q) => { const o = { ...p }; for (const k in q || {}) o[k] = o[k] ? [Math.max(o[k][0], q[k][0]), Math.max(o[k][1], q[k][1])] : q[k]; return o; })(a.cor, b.cor), crop: ((p, q) => { const o = { ...p }; for (const k in q || {}) o[k] = o[k] ? [Math.max(o[k][0], q[k][0]), Math.max(o[k][1], q[k][1])] : q[k]; return o; })(a.crop, b.crop), fr: ((p, q) => { const o = { ...p }; for (const k in q || {}) if (!o[k] || (+q[k].h || 0) > (+o[k].h || 0)) o[k] = q[k]; return o; })(a.fr, b.fr) }; }, // 소미섬: 섬은 모두 모으고, 같은 섬은 나중에 고친 것. 재료와 만든 물건은 많은 쪽(두 번 합쳐도 늘지 않게)
    'somi-survive': (a, b) => { if (obj(b).v !== 2) return a; if (obj(a).v !== 2) return { ...b, star: +obj(a).star || 0 }; const L = [...(a.list || [])]; for (const h of b.list || []) { const k = L.findIndex(x => x.u === h.u); if (k < 0) L.push(h); else if ((h.t || 0) > (L[k].t || 0)) L[k] = h; } return { ...a, list: L, win: Math.max(+a.win || 0, +b.win || 0) }; }, // 블록 섬: 집은 모두 모으고, 같은 집은 나중에 고친 것
    'somi-tower': (a, b) => { const mx = (p, q) => { const o = { ...obj(q), ...obj(p) }; for (const k in o) o[k] = Math.max(+obj(p)[k] || 0, +obj(q)[k] || 0); return o; }; return { ...a, f: mx(a.f, b.f), top: mx(a.top, b.top), best: mx(a.best, b.best), seen: uni(a.seen, b.seen) }; },
    'somi-nail': (a, b) => ({ ...a, al: join(a.al, b.al, (x) => JSON.stringify([x.h, x.s])).sort((x, y) => (y.t || 0) - (x.t || 0)), ok: uni(a.ok, b.ok) }),
    'somi-paint-done': (a, b) => { const o = { ...obj(b), ...obj(a) }; for (const k in o) o[k] = Math.max(+obj(a)[k] || 0, +obj(b)[k] || 0); return o; },
    'somi-paint': (a, b) => (b.t || 0) > (a.t || 0) ? b : a,
    'somi-play': (a, b) => ({ ...b, ...a, t: Math.min(a.t || Infinity, b.t || Infinity), books: uni(a.books, b.books), pages: uni(a.pages, b.pages), plays: uni(a.plays, b.plays), moves: uni(a.moves, b.moves), dad: uni(a.dad, b.dad), pb: [...arr(a.pb), ...arr(b.pb)] }),
    'somi-progress': (a, b) => { const o = { ...a }; for (const [k, y] of Object.entries(b)) { const x = a[k]; o[k] = !x ? y : { ...((y.at || 0) > (x.at || 0) ? y : x), done: !!(x.done || y.done) }; } return o; },
    'somi-favs': uni, 'somi-write-help': (a, b) => Math.max(+a || 0, +b || 0), 'somi-house-plan': (a, b, nb) => nb ? { ...a, ...b } : { ...b, ...a },
    'quiz_mine': (a, b) => { const k = (q) => String(q.w).replace(/\s+/g, '') + '|' + q.h, B = new Map(arr(b).map((q) => [k(q), q])); return join(a, b, k).map((q) => { const y = B.get(k(q)); return y ? { ...q, s: Math.max(q.s || 0, y.s || 0), n: Math.max(q.n || 0, y.n || 0) } : q; }).slice(-100); },
    'quiz_draft': (a, b) => arr(a).length ? a : b
  };
  // 퀴즈: 문제마다 묶어서 더 잘한 쪽(왕관 > 혼자 맞힘 > 도움 받아 맞힘 > 틀린 적 있음)
  const QF = ['solved', 'ans', 'peek', 'tries', 'last_try', 'hint', 'crown'], QR = new RegExp(`^quiz_(${QF.join('|')})_(.+)$`);
  function quiz(A, B, out) {
    const ids = new Set(); for (const k of [...A.keys(), ...B.keys()]) { const m = QR.exec(k); if (m) ids.add(m[2]); } let n = 0;
    const rank = (M, i) => { const g = (f) => M.get(`quiz_${f}_${i}`); return (g('solved') === '1' ? 100 : 0) + (g('crown') === '1' ? 20 : 0) + (g('peek') === '1' ? 0 : 10) * (g('solved') === '1') + (+g('tries') > 0 || +g('hint') > 0 || g('peek') === '1' ? 1 : 0); };
    for (const i of ids) { const a = rank(A, i), b = rank(B, i); if (b > a) { if (b >= 100 && a < 100) n++; for (const f of QF) { const k = `quiz_${f}_${i}`; out.set(k, B.has(k) ? B.get(k) : null); } } } return n;
  }
  // 집: 다른 기기의 집을 모두 목록에 넣음. 전에 합친 집은 u(원래 기기:번호)로 알아보고, m(그때 모습)과 견주어 바뀐 쪽을 씀
  const BLD = ['g', 'g2', 'p', 'rooms', 'e', 'e2', 'it'], flat = (v) => Array.isArray(v) ? v : v && typeof v === 'object' ? Object.entries(v).sort((x, y) => x[0] < y[0] ? -1 : 1) : 0, sig = (s) => sum53(JSON.stringify([...BLD.map((k) => flat(s[k])), ...(arr(s.y).some(Boolean) ? [s.y] : []), ...(s.look && (s.look.r || s.look.o || s.look.c >= 0) ? [flat(s.look)] : [])])), okHouse = (s) => s && Array.isArray(s.g) && Array.isArray(s.it), bare = (s) => !s.it.length && !s.g.some(Boolean) && !arr(s.p).some(Boolean);
  const NOPIC = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 180"><path fill="#d5eedd" d="M0 0h270v180H0z"/><path fill="#fdeccd" d="M80 84h110v66H80z"/><path fill="#f59aae" d="m64 90 71-52 71 52z"/><path fill="#b88455" d="M122 108h26v42h-26z"/></svg>');
  function town(S, V, me) { const L = arr(V && V.l).filter((h) => okHouse(h && h.s)).map((h) => ({ ...h, s: { ...h.s } })); let cur = V && V.cur || 0; if (okHouse(S)) { const h = L.find((o) => o.i === cur); if (h) h.s = { ...S }; else if (!bare(S)) { cur = Math.max(0, ...L.map((o) => o.i)) + 1; L.push({ i: cur, n: `${L.length ? L.length + 1 : 1}번 집`, s: { ...S }, un: 1 }); } else cur = 0; } for (const h of L) h.u = h.u || `${me}:${h.i}`; return { cur, L: L.filter((h) => !bare(h.s)) }; }
  function houses(A, B, out, ma, mb) {
    const sa = js(A.get('somi-house')), sb = js(B.get('somi-house')), X = town(sa, js(A.get('somi-houses')), ma), Y = town(sb, js(B.get('somi-houses')), mb); if (!Y.L.length) return 0; let n = 0;
    const live = X.cur && okHouse(sa) && !bare(sa);
    for (const y of Y.L) {
      const ys = sig(y.s), x = X.L.find((o) => o.u === y.u);
      if (x) { const xs = sig(x.s), m = x.m || y.m; if (xs === ys || ys === m) { x.m = ys === xs ? xs : x.m || m; continue; } if (xs === m) { x.s = y.s; x.p = y.p || x.p; x.m = ys; n++; continue; } }
      if (X.L.some((o) => sig(o.s) === ys)) continue;
      const i = Math.max(0, ...X.L.map((o) => o.i)) + 1, names = X.L.map((o) => o.n), nm = (y.un ? '다른 기기의 집' : y.n).slice(0, 12); let q = nm, j = 2; while (names.includes(q)) q = `${nm.slice(0, 8)} (${j++})`; X.L.push({ i, n: q, p: y.p || NOPIC, s: y.s, u: x ? `${y.u}/${ys}` : y.u, m: ys }); n++;
    }
    for (const h of X.L) { if (h.un) { h.n = '우리 집'; delete h.un; } if (!h.p) h.p = NOPIC; }
    // 이 기기에 지은 집이 없으면 다른 기기에서 살던 집에서 시작
    if (!live) { const c = Y.L.find((h) => h.i === Y.cur), h = c && X.L.find((o) => o.u === c.u) || X.L[0]; X.cur = h.i; }
    const c = X.L.find((h) => h.i === X.cur); if (c) out.set('somi-house', JSON.stringify({ ...c.s, love: obj(sa).love || 0, dress: okHouse(sa) ? sa.dress || 0 : obj(sb).dress || 0 }));
    out.set('somi-houses', JSON.stringify({ cur: X.cur, l: X.L })); return n;
  }
  // 색칠 그림이 같은지: 다시 저장하면 파일은 달라져도 그림은 같으므로 작게 줄여 견줌. 빈 도화지는 없는 것으로 침
  const small = async (b) => { const i = await createImageBitmap(b), c = document.createElement('canvas'); c.width = 400; c.height = 250; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#fff'; x.fillRect(0, 0, 400, 250); x.imageSmoothingQuality = 'high'; x.drawImage(i, 0, 0, 400, 250); i.close(); return x.getImageData(0, 0, 400, 250).data; };
  const far = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.max(Math.abs(a[i] - (b ? b[i] : 255)), Math.abs(a[i + 1] - (b ? b[i + 1] : 255)), Math.abs(a[i + 2] - (b ? b[i + 2] : 255))) > 30 && ++n > 3) return true; return false; };
  // 그림과 책을 하나씩: 처음 보는 것은 더하고, 전에 합친 것은 바뀐 쪽을 쓰고, 둘 다 바뀌었으면 두 벌로
  async function things(mineL, theirs, H, M, o) {
    const add = []; let n = 0; const put = async (k, v) => { const w = o.name(v, k); mineL.set(k, w); add.push([k, w]); return o.hash(w); };
    for (const [k, v] of theirs) {
      const h = H[k], r = M[k]; let at = r ? r[0] : k, my = mineL.get(at);
      if (r && h === r[1]) continue; if (await o.empty(v)) continue;
      const tw = [...mineL.keys()].filter((q) => o.kin(q, k)); let same = null; for (const q of tw) if (await o.hash(mineL.get(q)) === h || await o.same(mineL.get(q), v)) { same = q; break; }
      if (same !== null) { M[k] = [same, h, await o.hash(mineL.get(same))]; continue; }
      if (my !== undefined && !(await o.empty(my)) && !(r && await o.hash(my) === r[2]) && !o.newer(my, v)) at = o.next(k, mineL);
      const w = await put(at, v); M[k] = [at, h, w]; n++;
    }
    return { add, n };
  }
  async function run(from, on = () => {}) {
    const b0 = await Keep.run((a, t) => on('save', a, t), true); if (b0.err) throw new Error(b0.err);
    // 하루에 여러 번 합쳐도 그날 맨 처음 모습이 남게, 하루 한 번만
    const c0 = Keep.cfg(), td = new Date().toDateString(); if (c0.snapDay !== td) { await snapshot(' (합치기 전)', (a, t) => on('snap', a, t)); localStorage.setItem('somi-keep', JSON.stringify({ ...Keep.cfg(), snapDay: td })); }
    const D = await down(from, (a, t) => on('get', a, t)); on('join', 0, 0);
    const c = Keep.cfg(), A = new Map(Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter((k) => mine(k)).map((k) => [k, localStorage.getItem(k)])), B = new Map(D.ls), out = new Map(), sum = {};
    const Ta = tally(A.get(TK), c.dev), Tb = tally(B.get(TK), from), nb = (k) => (Tb.t[k] || 0) > (Ta.t[k] || 0);
    // 쌓이는 수: 기록마다 직접 모은 수를 모두 더함
    const C = {}; for (const [who, o] of [...Object.entries(Ta.c), [Ta.me, own((k) => A.get(k), Ta)], ...Object.entries(Tb.c), [Tb.me, own((k) => B.get(k), Tb)]]) { const t = C[who] || (C[who] = {}); for (const n in o) t[n] = Math.max(t[n] || 0, o[n]); }
    const total = (n) => (BASE[n] || 0) + Object.values(C).reduce((a, x) => a + (x[n] || 0), 0);
    sum.gem = Object.keys(obj(obj(js(B.get('somi-gems'))).got)).filter((k) => !obj(obj(js(A.get('somi-gems'))).got)[k]).length;
    const al = (M) => arr(obj(js(M.get('somi-closet-1'))).album).length, before = al(A);
    for (const [k, v] of B) { if (k === TK || QR.test(k) || k === 'somi-house' || k === 'somi-houses' || k === 'somi-doll') continue; if (!A.has(k)) { out.set(k, v); continue; } if (!R[k] || A.get(k) === v) continue; const x = js(A.get(k)), y = js(v); if (y === null) continue; if (x === null) { out.set(k, v); continue; } out.set(k, JSON.stringify(R[k](x, y, nb(k)))); }
    if (B.has('somi-doll') && (!A.has('somi-doll') || nb('somi-closet-1'))) out.set('somi-doll', B.get('somi-doll'));
    sum.quiz = quiz(A, B, out); sum.house = houses(A, B, out, Ta.me, Tb.me);
    if (!out.has('somi-house') && !A.has('somi-house') && B.has('somi-house')) out.set('somi-house', B.get('somi-house'));
    const starOf = (M) => ['somi-shop', 'somi-clock', 'somi-puzzle', 'somi-tower', 'somi-survive'].reduce((a, k) => a + (+obj(js(M.get(k))).star || 0), 0);
    for (const k in COUNT) { const s = js(out.get(k) ?? A.get(k)); if (!s) continue; for (const f of COUNT[k]) s[f] = total(k + '.' + f); out.set(k, JSON.stringify(s)); }
    const F = new Map([...A, ...out]); sum.album = al(F) - before; sum.star = starOf(F) - starOf(A);
    const M = Ta.m[Tb.me] || (Ta.m[Tb.me] = {}), part = (t) => Object.fromEntries(Object.entries(D.h).filter(([k]) => k.startsWith(t + ':')).map(([k, v]) => [k.slice(t.length + 1), v]));
    const px = new Map(), sm = async (b) => { if (!px.has(b)) px.set(b, await small(b)); return px.get(b); };
    const art = await things(new Map((await all('art')).filter(([, b]) => b instanceof Blob)), D.art, part('art'), M.art || (M.art = {}), { hash: async (b) => hash(await b.arrayBuffer()), empty: async (b) => !far(await sm(b)), same: async (a, b) => !far(await sm(a), await sm(b)), kin: (q, k) => String(q).split('.')[0] === k.split('.')[0], next: (k, L) => { const b = k.split('.')[0]; let i = 2; while (L.has(`${b}.${i}`)) i++; return `${b}.${i}`; }, newer: () => false, name: (v) => v });
    const book = await things(new Map((await all('book')).map(([k, v]) => [String(k), v])), D.book.map((v) => [String(v.id), v]), part('book'), M.book || (M.book = {}), { hash: (v) => hash(JSON.stringify(v)), empty: async () => false, same: async (a, b) => JSON.stringify({ ...a, id: 0, at: 0 }) === JSON.stringify({ ...b, id: 0, at: 0 }), kin: (q, k) => q.split('-')[0] === k.split('-')[0], next: (k, L) => { const b = k.split('-')[0]; let i = 2; while (L.has(`${b}-${i}`)) i++; return `${b}-${i}`; }, newer: () => false, name: (v, k) => String(v.id) === k ? v : { ...v, id: k } });
    sum.art = art.n; sum.book = book.n; delete C[Ta.me]; Ta.c = C; out.set(TK, JSON.stringify(Ta));
    // 여기까지는 아무것도 바꾸지 않음. 그림과 책은 더하기만 하고, 나머지는 하나라도 못 적으면 모두 되돌림
    if (art.add.length) await fill('art', (s) => art.add.forEach(([k, v]) => s.put(v, k)), true); if (book.add.length) await fill('book', (s) => book.add.forEach(([, v]) => s.put(v)), true);
    try { for (const [k, v] of out) v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) { for (const k of out.keys()) localStorage.removeItem(k); for (const k of out.keys()) if (A.has(k)) localStorage.setItem(k, A.get(k)); throw new Error('room'); }
    on('save', 0, 0); const last = await Keep.run((a, t) => on('save', a, t)); sum.err = last.err; return sum;
  }
  return { run, R };
})();
