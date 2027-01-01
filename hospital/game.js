// 병원 놀이 본체. 지는 것·시간 제한 없음. 기록 somi-hospital {v, decor:{a,k}, log:[{t,r,p,s,st}], day:{a,k}}
(() => {
  const $ = (s) => document.querySelector(s), el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 0xAC00) % 28 ? a : b);
  const art = (n) => `art/${n}.webp`, rnd = (n) => Math.random() * n | 0, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const read = () => { try { const o = JSON.parse(localStorage.getItem('somi-hospital')); if (o && o.v === 1) return o; } catch (e) {} return {}; };
  const S = Object.assign({ v: 1, decor: { a: [], k: [] }, log: [], day: {} }, read());
  const save = () => { try { localStorage.setItem('somi-hospital', JSON.stringify(S)); } catch (e) {} };
  const snd = (n) => { try { window.Fx && Fx.play(n); } catch (e) {} };
  const room = $('#room'), view = $('#view'), pat = $('#patient'), who = $('#who'), fx = $('#fx'), tray = $('#tray'), say = $('#say');
  let m = 'a', cur = null, step = 0, prog = 0, busy = false, editing = false, timers = [];
  const later = (f, ms) => timers.push(setTimeout(f, ms));
  const dateOf = (t) => new Date(t).toLocaleDateString('sv-SE');
  const today = () => dateOf(Date.now());

  // ---- 하루 환자 3~5명 ----
  function newDay() {
    const ids = Object.keys(P[m]).sort(() => Math.random() - .5).slice(0, 3 + rnd(3));
    let last = '';
    const list = ids.map((id) => {
      let L = Object.keys(SICK).filter((k) => k !== last && !(id === 'baby' && k === 'hungry'));  // 아기에게 과자를 먹이지 않음
      last = L[rnd(L.length)];
      return [id, last];
    });
    return { d: today(), list, i: 0 };
  }
  const day = () => { let d = S.day[m]; if (!d || d.d !== today() || d.list.some(([p, s]) => !P[m][p] || !SICK[s])) { d = S.day[m] = newDay(); save(); } return d; };

  // ---- 화면 맞추기: 방 그림은 3:2, 세로 화면에서는 양옆이 조금 잘림 ----
  function layout() {
    const W = view.clientWidth, H = view.clientHeight; if (!W || !H) return;
    const rh = Math.min(H, W / 1.05), rw = rh * 1.5;
    Object.assign(room.style, { width: rw + 'px', height: rh + 'px', left: (W - rw) / 2 + 'px', top: (H - rh) / 2 + 'px' });
    placePatient(); drawDecor();
  }
  // 방에서 실제로 보이는 가로 범위(비율)
  const seen = () => { const cut = Math.max(0, -parseFloat(room.style.left || 0)) / (room.clientWidth || 1); return [cut, 1 - cut]; };
  function placePatient() {
    if (!cur || !who.naturalWidth) return;
    const rw = room.clientWidth, rh = room.clientHeight, turtle = cur.p === 'turtle', baby = cur.p === 'baby' || cur.p === 'chick' || cur.p === 'hamster';
    const h = rh * (turtle ? .27 : baby ? .33 : m === 'a' ? .41 : .47), w = h * who.naturalWidth / who.naturalHeight, base = m === 'a' ? .80 : .89;
    Object.assign(pat.style, { width: w + 'px', height: h + 'px', left: (rw - w) / 2 + 'px', top: rh * base - h + 'px' });
    const b = $('#bubble'), [a, z] = seen();
    b.style.top = (rh * base - h) + 'px';
    b.style.left = clamp(rw / 2 + w * .3, rw * a + 4, rw * z - b.offsetWidth - 6) + 'px';
  }
  const spot = (k) => (P[m][cur.p][1] || (m === 'a' ? ANIMAL_AT : KID_AT))[k];
  const clientSpot = (k) => { const r = who.getBoundingClientRect(), [x, y] = spot(k); return { x: r.left + r.width * x, y: r.top + r.height * y, r: Math.max(56, r.width * .24) }; };
  function on(cls, at, src) {
    const e = src ? el('img', 'on ' + cls) : el('div', 'on ' + cls);
    if (src) e.src = art(src);
    const [x, y] = Array.isArray(at) ? at : spot(at);
    e.style.left = x * 100 + '%'; e.style.top = y * 100 + '%';
    fx.appendChild(e); return e;
  }
  const clear = (cls) => fx.querySelectorAll('.' + cls).forEach((e) => e.remove());
  function pop(text, at) { const e = el('span', 'pop'), [x, y] = spot(at); e.textContent = text; e.style.left = x * 100 + '%'; e.style.top = y * 100 + '%'; fx.appendChild(e); later(() => e.remove(), 1000); }

  // ---- 진료 ----
  const curStep = () => cur && STEP[cur.steps[step]];
  function open(mode) {
    m = mode; $('#start').hidden = true; $('#clinic').hidden = false;
    $('#bg').src = art(m === 'a' ? 'bg_animal' : 'bg_kid');
    setEdit(false); layout(); call();
  }
  function reset() { timers.forEach(clearTimeout); timers = []; fx.textContent = ''; $('#next').hidden = true; cur = null; busy = false; step = 0; prog = 0; drag = null; $('#drag')?.remove(); }
  function call() {
    reset();
    const d = day();
    $('#queue').textContent = `오늘 ${Math.min(d.i + 1, d.list.length)} / ${d.list.length}`;
    if (d.i >= d.list.length) return closing();
    const [p, s] = d.list[d.i], k = SICK[s];
    const steps = k.steps.map((x) => (x === 'temp' && (m === 'a' && p === 'turtle') ? 'tempE' : x));
    cur = { p, s, steps };
    busy = true; pat.hidden = false; pat.className = 'out'; $('#bubble').textContent = '';
    who.onload = () => {
      placePatient(); void pat.offsetWidth; pat.className = ''; snd('door');
      later(() => {
        const b = $('#bubble'), i = el('img'); i.src = art(k.icon); b.textContent = ''; b.append(i, k.name); placePatient(); snd('pop');
        busy = false; guide(`${P[m][p][0]}: “${k.say}”`);
      }, 750);
    };
    who.alt = P[m][p][0]; who.src = ''; who.src = art(p);
    tools(); say.textContent = '다음 친구가 들어와요~';
  }
  function guide(first) {
    const st = curStep(); if (!st) return;
    say.textContent = first ? `${first} → ${TOOL[st[0]]}!` : st[3];
    tools(); clear('ring');
    if (st[2] !== 'find') on('ring', st[1]); else on('sore', st[1]).style.opacity = .15;
  }
  function tools() {
    if (editing) return;
    const st = !busy && curStep();
    if (!tray.querySelector('[data-t]')) {
      tray.textContent = '';
      for (const [k, name] of Object.entries(TOOL)) {
        const b = el('button', 'tool-b'); b.dataset.t = k; const i = el('img'); i.src = art(k); i.alt = ''; b.append(i, name);
        b.addEventListener('pointerdown', (e) => grab(e, b, k));
        tray.appendChild(b);
      }
    }
    tray.querySelectorAll('[data-t]').forEach((b) => b.classList.toggle('want', !!st && st[0] === b.dataset.t));
  }

  // ---- 도구: 끌어다 놓거나, 톡 누르면 알아서 감 ----
  let drag = null, act = null;
  function grab(e, b, k) {
    if (busy || !cur || drag) return;
    const st = curStep(); if (!st) return;
    if (st[0] !== k) { b.classList.remove('no'); void b.offsetWidth; b.classList.add('no'); snd('tap'); say.textContent = `그것도 멋진 도구예요! 지금은 ${josa(TOOL[st[0]], '이', '가')} 필요해요.`; return; }
    e.preventDefault(); snd('tap');
    if (act) return;
    const g = el('img'); g.id = 'drag'; g.src = art(k); g.style.left = e.clientX + 'px'; g.style.top = e.clientY + 'px'; document.body.appendChild(g);
    drag = { g, x: e.clientX, y: e.clientY, moved: false, id: e.pointerId };
  }
  addEventListener('pointermove', (e) => {
    if (drag && e.pointerId === drag.id) {
      drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px';
      if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 14) drag.moved = true;
      if (drag.moved && curStep()?.[2] === 'find') seek(e.clientX, e.clientY);
    }
    if (act && act.rub && e.pointerId === act.id) {
      act.dist += Math.abs(e.clientX - act.x) + Math.abs(e.clientY - act.y); act.x = e.clientX; act.y = e.clientY;
      advance(act.dist / (who.clientWidth * 3));
    }
  });
  function drop(e) {
    if (act && e.pointerId === act.id) { if (act.hold) clearInterval(act.hold); act = null; }
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; d.g.remove();
    const st = curStep(); if (!st || busy) return;
    if (!d.moved) return start(st);          // 톡: 바로 자리에 놓음
    const r = room.getBoundingClientRect(), p = who.getBoundingClientRect(), pad = 50;
    const near = e.clientX > p.left - pad && e.clientX < p.right + pad && e.clientY > Math.max(r.top, p.top - pad) && e.clientY < p.bottom + pad;
    if (near && e.type !== 'pointercancel') start(st); else if (e.type !== 'pointercancel') say.textContent = `${josa(TOOL[st[0]], '을', '를')} 친구에게 가져다줘요`;
  }
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);

  // 도구가 자리에 놓인 뒤 하는 동작
  let placed = null;
  function start(st) {
    if (placed === st) return;
    const [tool, at, how, text] = st;
    if (how === 'drop') return finish(st);
    placed = st; prog = 0;
    say.textContent = text;
    if (how === 'find') { on('tool', [.5, .45], tool).dataset.find = 1; say.textContent = '돋보기를 잡고 여기저기 움직여 봐요'; return; }
    clear('ring'); on('tool', at, tool); on('prog', at).style.setProperty('--p', 0);
  }
  function seek(x, y) {
    const s = clientSpot(curStep()[1]), sore = fx.querySelector('.sore'); if (!sore) return;
    const d = Math.hypot(x - s.x, y - s.y);
    sore.style.opacity = clamp(1.2 - d / (s.r * 3), .15, 1);
    if (d < s.r * .8) { const st = curStep(); drag?.g.remove(); drag = null; pop('여기다!', st[1]); finish(st); }
  }
  function advance(v) {
    prog = clamp(v, 0, 1);
    fx.querySelector('.prog')?.style.setProperty('--p', prog * 100);
    if (prog >= 1) { if (act?.hold) clearInterval(act.hold); act = null; finish(curStep()); }
  }
  room.addEventListener('pointerdown', (e) => {
    if (editing || busy || !cur || !placed || placed !== curStep()) return;
    const [, at, how] = placed;
    e.preventDefault();
    if (how === 'find') { seek(e.clientX, e.clientY); if (!busy) act = { id: e.pointerId, look: true }; return; }
    const s = clientSpot(at);
    if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > s.r * 1.6) return;
    if (how === 'tap') {
      const n = placed[4] || 3;
      if (placed[0] === 'stetho') { snd('knock'); pop('콩콩', at); } else if (placed[0] === 'snack') { snd('wood'); pop('냠!', at); } else { snd('plop'); pop('꿀꺽', at); }
      const t = fx.querySelector('.tool'); if (t) { t.style.animation = 'none'; void t.offsetWidth; t.style.animation = ''; }
      advance(prog + 1 / n + 1e-6);
    } else if (how === 'hold' && !act) {
      snd('pop'); act = { id: e.pointerId };
      act.hold = setInterval(() => advance(prog + .06), 100);
    } else if (how === 'rub') act = { id: e.pointerId, rub: true, x: e.clientX, y: e.clientY, dist: prog * who.clientWidth * 3 };
  });
  addEventListener('pointermove', (e) => { if (act && act.look && e.pointerId === act.id && !busy && curStep()?.[2] === 'find') seek(e.clientX, e.clientY); });

  function finish(st) {
    if (busy || !st) return;
    busy = true; placed = null; act = null;
    const [tool, at] = st;
    clear('ring'); clear('prog'); clear('tool'); clear('sore');
    if (tool === 'bandaid') on('aid', at, 'bandaid');
    if (tool === 'bandage') on('wrap', at);
    if (tool === 'blanket') on('cover', [.5, .8], 'blanket');
    if (tool === 'magnifier') on('sore', at).style.opacity = .7;
    if (tool === 'thermo') { snd('lamp'); pop(cur.s === 'fever' ? '38.2도! 열이 있네' : '36.5도, 괜찮아', at); }
    else { if (tool === 'ice') pop('시원~', at); snd('sparkle'); pop('✨', at); }
    step++; prog = 0;
    tools();
    later(() => {
      if (step < cur.steps.length) { busy = false; guide(); }
      else cured();
    }, 900);
  }
  function cured() {
    clear('sore');
    $('#bubble').textContent = '';
    pat.className = 'happy'; snd('giggle');
    for (let i = 0; i < 7; i++) later(() => { const e = el('span', 'pop'); e.textContent = ['💗', '✨', '🌟'][i % 3]; e.style.left = 10 + rnd(80) + '%'; e.style.top = 10 + rnd(60) + '%'; fx.appendChild(e); later(() => e.remove(), 1000); }, i * 130);
    say.textContent = `${P[m][cur.p][0]}: “이제 괜찮아요. 고마워요!”`;
    const n = $('#next'); n.textContent = '칭찬 스티커 받기'; n.hidden = false; n.onclick = reward;
  }
  function reward() {
    const b = modal('<h2>참 잘했어요!</h2><p>받고 싶은 스티커를 골라요</p><div class="choices"></div>');
    for (const [k, name] of Object.entries(REWARD)) {
      const btn = el('button'); const i = el('img'); i.src = art(k); i.alt = ''; btn.append(i, name); b.querySelector('.choices').appendChild(btn);
      btn.onclick = () => {
        const d = day();
        S.log.push({ t: Date.now(), r: m, p: cur.p, s: cur.s, st: k });
        if (S.log.length > 200) S.log = S.log.slice(-200);
        d.i++; save(); snd('jingle'); $('#modal').hidden = true; $('#next').hidden = true;
        pat.className = 'bye'; say.textContent = '안녕히 계세요~'; busy = true; tools(); later(call, 900);
      };
    }
  }
  function closing() {
    cur = null; pat.hidden = true; $('#bubble').textContent = ''; tools();
    say.textContent = '오늘 진료 끝! 수고했어요, 선생님.';
    const n = $('#next'); n.textContent = '환자 더 받기'; n.hidden = false;
    n.onclick = () => { S.day[m] = newDay(); save(); call(); };
    snd('school');
  }

  // ---- 진료 일기와 스티커 판 ----
  function modal(html) { const b = $('#modalBody'); b.innerHTML = html; $('#modal').hidden = false; return b; }
  const img = (n, cls = '') => `<img class="${cls}" src="${art(n)}" alt="">`;
  function diary() {
    const L = S.log.filter((x) => P[x.r]?.[x.p] && SICK[x.s] && REWARD[x.st]), t = L.filter((x) => dateOf(x.t) === today()).reverse();
    const b = modal(`<h2>진료 일기</h2><p>지금까지 도와준 친구 ${L.length}명</p>
      <div class="count">${Object.keys(REWARD).map((k) => `<span>${img(k)} ${L.filter((x) => x.st === k).length}</span>`).join('')}</div>
      <div class="board">${L.slice(-60).map((x) => img(x.st)).join('') || '<p>아직 스티커가 없어요</p>'}</div>
      <h2>오늘 도와준 친구 ${t.length}명</h2>
      <ul class="list">${t.map((x) => `<li>${img(x.p, 'ph')}<span><b>${P[x.r][x.p][0]}</b><br>${SICK[x.s].name} → 다 나았어요</span>${img(x.st, 'st')}</li>`).join('')}</ul>
      <button class="big">닫기</button>`);
    b.querySelector('.big').onclick = () => { $('#modal').hidden = true; };
  }

  // ---- 꾸미기: 소품을 눌러 놓고, 끌어서 옮기고, 아래 목록에 끌어다 놓으면 치움 ----
  function drawDecor() {
    const box = $('#decos'); box.textContent = '';
    const [a, z] = room.clientWidth ? seen() : [0, 1];
    S.decor[m].forEach((d, i) => {
      if (!DECO[d.k]) return;
      const e = el('div', 'decor'); e.style.left = clamp(d.x, a + .06, z - .06) * 100 + '%'; e.style.top = d.y * 100 + '%';
      const p = el('img'); p.src = art(d.k); p.alt = DECO[d.k]; e.appendChild(p); box.appendChild(e);
      e.addEventListener('pointerdown', (ev) => {
        if (!editing) return; ev.preventDefault(); e.setPointerCapture(ev.pointerId);
        const move = (v) => { const r = room.getBoundingClientRect(); d.x = clamp((v.clientX - r.left) / r.width, a + .05, z - .05); d.y = clamp((v.clientY - r.top) / r.height, .08, .92); e.style.left = d.x * 100 + '%'; e.style.top = d.y * 100 + '%'; };
        const up = (v) => {
          e.removeEventListener('pointermove', move); e.removeEventListener('pointerup', up); e.removeEventListener('pointercancel', up);
          const t = tray.getBoundingClientRect();
          if (v.type === 'pointerup' && v.clientX >= t.left && v.clientX <= t.right && v.clientY >= t.top && v.clientY <= t.bottom) { S.decor[m].splice(i, 1); snd('whoosh'); drawDecor(); }
          save();
        };
        e.addEventListener('pointermove', move); e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
      });
    });
  }
  function setEdit(v) {
    editing = v; room.classList.toggle('editing', v); tray.textContent = '';
    $('#decoBtn').textContent = v ? '다 꾸몄어요' : '꾸미기';
    if (!v) { tools(); if (cur && !busy) guide(); return; }
    say.textContent = '눌러서 놓고, 끌어서 옮겨요. 아래 소품 칸에 끌어다 놓으면 치워져요';
    for (const [k, name] of Object.entries(DECO)) {
      const b = el('button', 'tool-b'); const i = el('img'); i.src = art(k); i.alt = ''; b.append(i, name); tray.appendChild(b);
      b.onclick = () => {
        const L = S.decor[m];
        if (L.length >= 12) { say.textContent = '소품이 가득 찼어요. 하나를 치우고 놓아요'; return; }
        const [a, z] = seen(), n = L.length;
        L.push({ k, x: a + (z - a) * (.14 + (n % 5) * .18), y: .6 + (n % 2) * .07 }); save(); drawDecor(); snd('plop');
      };
    }
  }

  // ---- 단추 ----
  const muted = () => { try { return localStorage.getItem('somi-closet-mute') === '1'; } catch (e) { return false; } };
  const muteLabel = () => { $('#muteBtn').textContent = muted() ? '🔇' : '🔊'; };
  $('#muteBtn').onclick = () => { try { localStorage.setItem('somi-closet-mute', muted() ? '0' : '1'); } catch (e) {} muteLabel(); snd('tap'); };
  muteLabel();
  document.querySelectorAll('.mode').forEach((b) => { b.onclick = () => { snd('door'); open(b.dataset.m); }; });
  $('#toStart').onclick = () => { reset(); setEdit(false); $('#clinic').hidden = true; $('#start').hidden = false; };
  $('#decoBtn').onclick = () => {
    if (busy && !editing) return;
    placed = null; clear('tool'); clear('prog'); clear('ring'); clear('sore'); prog = 0;
    setEdit(!editing);
  };
  $('#diaryBtn').onclick = diary;
  new ResizeObserver(layout).observe(view);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  window.HOSP = { S, state: () => ({ m, p: cur?.p, s: cur?.s, step, busy, st: curStep() }), spot: (k) => clientSpot(k) };
})();
