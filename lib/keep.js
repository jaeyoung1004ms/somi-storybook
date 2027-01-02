// 기록 지키기: 이 기기의 놀이 기록을 가족 서버에 백업하고 다른 기기에서 불러옴. 쓰는 곳은 play/(자동)와 backup/(화면)
// 서버는 Supabase의 somi 칸(함수 somi_hello·put·list·get). 가족 코드 12자리를 아는 기기만 드나듦. 코드는 저장소에 절대 적지 말 것
// 기기마다 따로 보관하므로 서로 덮어쓰지 않음. 바뀐 것만 올림. 이 기기의 설정은 localStorage somi-keep {code, dev, name, at 마지막 성공, chk 서버와 대조한 때, sent {기록: 지문}, err}
window.Keep = (() => {
  const API = 'https://yqzyfesyiyqjatxmkrcm.supabase.co/rest/v1/rpc/', PUB = 'sb_publishable_juMG2x50pBAZMZC3JmX31w_tlwGU04J', CK = 'somi-keep';
  // 같은 주소에 다른 앱의 기록도 있으므로 놀이터 것만 고름. 이름·열쇠·기기 설정은 올리지 않음. 비밀 값을 새로 저장하게 되면 여기에 꼭 더할 것
  const NO = ['somi-dad', 'somi-keep', 'somi-admin-token', 'quiz_player_name', 'somi-closet-mute', 'somi-music', 'somi-rest'], mine = (k) => (/^(somi-|quiz_)[A-Za-z0-9_.-]{1,80}$/.test(k) || k === 'somi_playground_save') && !NO.includes(k), okKey = (k) => /^[A-Za-z0-9_.:-]{1,80}$/.test(k);
  // 별·돈·하트처럼 쌓이는 수. 두 기기를 합쳐도 두 번 세지 않게, 어느 기기에서 모은 것인지 somi-tally에 적음
  // somi-tally {me 이 기록의 이름, c {다른 기록: 거기서 모은 수}, t {기록: 바뀐 시각}, m {다른 기록: {그림·책: [여기 이름, 그때 지문]}}}
  const TK = 'somi-tally', COUNT = { 'somi-shop': ['star', 'spent', 'won', 'day'], 'somi-clock': ['star'], 'somi-puzzle': ['star'], 'somi-battle': ['win', 'play'], 'somi-house': ['love'], 'somi-duel': ['n', 'ws', 'wd', 't', 'c'], 'somi-mission': ['n'], 'somi-tower': ['star', 'n'], 'somi-survive': ['star'], somi_playground_save: ['coins', 'escapeClears', 'treasureClears', 'memoryCardClears', 'mazeClears', 'spotDiffClears'] }, BASE = { 'somi-shop.day': 1 };
  const js = (v) => { try { return JSON.parse(v ?? 'null'); } catch (e) { return null; } }, tally = (v, me) => { const t = js(v) || {}; return { me: t.me || me, c: t.c || {}, t: t.t || {}, m: t.m || {} }; };
  // 이 기록에서 직접 모은 수(전체에서 합쳐 온 것을 뺌). read(이름)은 기록의 글자
  const own = (read, T) => { const o = {}; for (const k in COUNT) { const s = js(read(k)); if (s) for (const f of COUNT[k]) { const n = k + '.' + f, v = (+s[f] || 0) - (BASE[n] || 0) - Object.values(T.c).reduce((a, x) => a + (x[n] || 0), 0); if (v > 0) o[n] = v; } } return o; };
  const cfg = () => { try { return JSON.parse(localStorage.getItem(CK) || 'null'); } catch (e) { return null; } }, setCfg = (c) => { c ? localStorage.setItem(CK, JSON.stringify(c)) : localStorage.removeItem(CK); };
  const uuid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
  const norm = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
  async function rpc(fn, body) {
    let r; try { r = await fetch(API + fn, { method: 'POST', headers: { apikey: PUB, 'Content-Type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' }); } catch (e) { throw new Error('offline'); }
    if (r.ok) return r.json(); let m = ''; try { m = (await r.json()).message || ''; } catch (e) {} throw new Error(m || 'http ' + r.status);
  }
  const hash = async (b) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', typeof b === 'string' ? new TextEncoder().encode(b) : b))].slice(0, 16).map((x) => x.toString(16).padStart(2, '0')).join('');
  // 색칠과 작가의 방의 저장소. 없으면 그 앱과 똑같은 모양으로 만듦(모양이 다르면 앱이 못 엶)
  const DBS = { art: ['somi-paint', 'art', undefined], book: ['somi-write', 'books', { keyPath: 'id' }] };
  const open = (t) => new Promise((r, x) => { const [n, s, o] = DBS[t], q = indexedDB.open(n, 1); q.onupgradeneeded = () => q.result.createObjectStore(s, o); q.onsuccess = () => r(q.result); q.onerror = () => x(q.error); });
  const all = async (t) => { const d = await open(t); try { return await new Promise((r, x) => { const L = [], q = d.transaction(DBS[t][1]).objectStore(DBS[t][1]).openCursor(); q.onsuccess = () => { const c = q.result; if (!c) return r(L); L.push([c.key, c.value]); c.continue(); }; q.onerror = () => x(q.error); }); } finally { d.close(); } };
  const toUrl = (b) => new Promise((r, x) => { const f = new FileReader(); f.onload = () => r(f.result); f.onerror = () => x(f.error); f.readAsDataURL(b); });
  const toBlob = (u) => { const m = /^data:([^;,]*)[^,]*,(.*)$/s.exec(u), s = atob(m[2]), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return new Blob([a], { type: m[1] }); };
  const lsKeys = () => Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter(mine);
  // 지금 이 기기의 모든 기록 [{k, h 지문, v() 내용}]
  async function collect() {
    const L = [];
    for (const k of lsKeys()) { const v = localStorage.getItem(k); L.push({ k: 'ls:' + k, h: await hash(v), v: () => v }); }
    for (const [k, b] of await all('art')) if (b instanceof Blob && okKey(k)) L.push({ k: 'art:' + k, h: await hash(await b.arrayBuffer()), v: () => toUrl(b) });
    for (const [k, b] of await all('book')) if (okKey(String(k))) { const v = JSON.stringify(b); L.push({ k: 'book:' + k, h: await hash(v), v: () => v }); }
    return L;
  }
  const join = async (code, name, dev) => { const D = await rpc('somi_hello', { p_code: code, p_device: dev, p_name: name }); return D; };
  let busy = null;
  // 바뀐 기록만 올림. check면 서버에 정말 있는지 대조(자동일 때도 하루 한 번). 결과 {n 올린 수} 또는 {err}
  function run(on, check) { return busy || (busy = go(on, check).finally(() => busy = null)); }
  async function go(on, check) {
    const c = cfg(); if (!c || !c.code) return { err: 'none' };
    // 올리는 동안 다른 창이 설정을 바꿨으면(불러오기, 연결 끊기) 덮어쓰지 않음
    const keep = () => { const n = cfg(); if (!n || n.dev !== c.dev) throw new Error('changed'); setCfg(c); };
    try {
      if (check || !(Date.now() - c.chk < 864e5)) { const D = await rpc('somi_list', { p_code: c.code, p_device: c.dev }); c.sent = {}; for (const x of D) c.sent[x.k] = x.h; c.chk = Date.now(); keep(); }
      const L = await collect(), S = c.sent || (c.sent = {});
      { const T = tally(localStorage.getItem(TK), c.dev); for (const x of L) if (x.k.startsWith('ls:') && x.k !== 'ls:' + TK && S[x.k] && S[x.k] !== x.h) T.t[x.k.slice(3)] = Date.now(); const v = JSON.stringify(T), i = L.findIndex((x) => x.k === 'ls:' + TK), e = { k: 'ls:' + TK, h: await hash(v), v: () => v }; if (v !== localStorage.getItem(TK)) localStorage.setItem(TK, v); i < 0 ? L.push(e) : L[i] = e; }
      const now = new Set(L.map((x) => x.k)), up = L.filter((x) => S[x.k] !== x.h); let n = 0, B = [], z = 0;
      const send = async () => { if (!B.length) return; const p = B; B = []; z = 0; const put = () => rpc('somi_put', { p_code: c.code, p_device: c.dev, p_items: p }); try { await put(); } catch (e) { if (e.message !== 'no device') throw e; await join(c.code, c.name, c.dev); await put(); } for (const x of p) x.v === null ? delete S[x.k] : S[x.k] = x.h; n += p.length; keep(); on && on(n, up.length); };
      for (const x of up) { const v = await x.v(); if (v.length > 3900000) continue; if (B.length && (z + v.length > 600000 || B.length >= 25)) await send(); B.push({ k: x.k, h: x.h, v }); z += v.length; }
      await send();
      // 지운 기록은 지웠다고 표시. 한꺼번에 텅 비었으면 기기 쪽 사고일 수 있어 표시하지 않음
      for (const t of ['ls', 'art', 'book']) { const G = Object.keys(S).filter((k) => k.startsWith(t + ':') && !now.has(k)); if (!G.length || G.length > 2 && ![...now].some((k) => k.startsWith(t + ':'))) continue; for (let i = 0; i < G.length; i += 25) { B = G.slice(i, i + 25).map((k) => ({ k, h: '-', v: null })); await send(); } }
      if (n || c.chk > Date.now() - 60000) c.at = Date.now(); delete c.err; keep(); return { n };
    } catch (e) { if (e.message !== 'changed' && e.message !== 'offline') { try { c.err = e.message; keep(); } catch (x) {} } return { err: e.message }; }
  }
  // 처음 연결: 코드를 확인하고 이 기기를 등록한 뒤 바로 백업
  async function link(code, name) { code = norm(code); const dev = uuid(); await join(code, name, dev); setCfg({ code, dev, name, sent: {} }); try { navigator.storage && navigator.storage.persist && navigator.storage.persist(); } catch (e) {} }
  // 지금 모습을 다른 이름의 기기로 하나 더 저장(합치기 전 모습). 늘 같은 자리에 덮어씀
  async function snapshot(tail, on) {
    const c = cfg(); if (!c.snap) { c.snap = uuid(); setCfg(c); } await join(c.code, c.name.slice(0, 11) + tail, c.snap);
    const S = {}, L = await collect(), now = new Set(L.map((x) => x.k)); for (const x of await rpc('somi_list', { p_code: c.code, p_device: c.snap })) S[x.k] = x.h;
    const up = L.filter((x) => S[x.k] !== x.h); let B = [], z = 0, n = 0; const send = async () => { if (B.length) await rpc('somi_put', { p_code: c.code, p_device: c.snap, p_items: B }); n += B.length; B = []; z = 0; on && on(n, up.length); };
    for (const x of up) { const v = await x.v(); if (v.length > 3900000) continue; if (B.length && (z + v.length > 600000 || B.length >= 25)) await send(); B.push({ k: x.k, h: x.h, v }); z += v.length; } await send();
    for (const k in S) if (!now.has(k)) { B.push({ k, h: '-', v: null }); if (B.length >= 25) await send(); } await send();
  }
  const rename = async (name) => { const c = cfg(); await join(c.code, name, c.dev); setCfg({ ...cfg(), name }); };
  const devices = () => rpc('somi_hello', { p_code: cfg().code });
  // 다른 기기의 기록으로 바꾸기. 지금 기록은 먼저 백업해서 '(바꾸기 전)' 기기로 남겨 둠. 모두 받아 확인한 뒤에만 바꿈
  async function down(from, on) {
    const c = cfg(), L = await rpc('somi_list', { p_code: c.code, p_device: from }), got = []; let i = 0;
    while (i < L.length) { const ks = []; let z = 0; while (i < L.length && ks.length < 25 && (!ks.length || z + L[i].n < 900000)) { z += L[i].n; ks.push(L[i++].k); } got.push(...await rpc('somi_get', { p_code: c.code, p_device: from, p_keys: ks })); on && on(got.length, L.length); }
    if (!L.length || got.length !== L.length) throw new Error('short');
    const art = [], book = [], ls = [], h9 = {};
    for (const x of got) { const t = x.k.slice(0, x.k.indexOf(':')), k = x.k.slice(t.length + 1); let h; if (t === 'art') { const bl = toBlob(x.v); h = await hash(await bl.arrayBuffer()); art.push([k, bl]); } else { h = await hash(x.v); if (t === 'book') book.push(JSON.parse(x.v)); else if (mine(k)) ls.push([k, x.v]); } if (h !== x.h) throw new Error('broken'); h9[x.k] = x.h; }
    return { art, book, ls, h: h9 };
  }
  async function restore(from, on) {
    const had = (await collect()).length, b = await run(); if (b.err) throw new Error(b.err);
    const { art, book, ls } = await down(from, on);
    const now = cfg(), dev = uuid(); if (had) await join(now.code, (now.name.replace(/ \(바꾸기 전\)$/, '').slice(0, 11) + ' (바꾸기 전)'), now.dev); await join(now.code, now.name, dev);
    const old = lsKeys().map((k) => [k, localStorage.getItem(k)]), wipe = () => lsKeys().forEach((k) => localStorage.removeItem(k));
    try { wipe(); for (const [k, v] of ls) localStorage.setItem(k, v); { const T = tally(localStorage.getItem(TK), from), o = own((k) => localStorage.getItem(k), T); localStorage.setItem(TK, JSON.stringify({ ...T, me: dev, c: { ...T.c, [T.me]: o } })); } await fill('art', (s) => art.forEach(([k, v]) => s.put(v, k))); await fill('book', (s) => book.forEach((v) => s.put(v))); setCfg({ code: now.code, dev, name: now.name, sent: {}, ...(now.snap ? { snap: now.snap, snapDay: now.snapDay } : {}) }); }
    catch (e) { wipe(); for (const [k, v] of old) localStorage.setItem(k, v); throw e; }
    run(); return ls.length + art.length + book.length;
  }
  const fill = async (t, f, add) => { const d = await open(t); try { await new Promise((r, x) => { const q = d.transaction(DBS[t][1], 'readwrite'), s = q.objectStore(DBS[t][1]); add || s.clear(); f(s); q.oncomplete = r; q.onerror = q.onabort = () => x(q.error); }); } finally { d.close(); } };
  const when = (t) => { if (!t) return '아직 없음'; const d = new Date(t), n = new Date(), hm = `${d.getHours() < 12 ? '오전' : '오후'} ${d.getHours() % 12 || 12}:${String(d.getMinutes()).padStart(2, '0')}`, k = Math.round((new Date(n).setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return (k < 1 ? '오늘' : k === 1 ? '어제' : `${d.getMonth() + 1}월 ${d.getDate()}일`) + ' ' + hm; };
  return { cfg, run, link, devices, restore, when, norm, rename, unlink: () => setCfg(null), _: { TK, COUNT, BASE, js, tally, own, down, snapshot, all, fill, hash, mine } };
})();
