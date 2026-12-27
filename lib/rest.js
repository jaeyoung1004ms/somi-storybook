// 쉬는 시간 알림: 놀이터 틀(맨 위 index.html)에서 놀이 전체의 시간을 셈. 30분쯤 되면 소미가 살짝 말만 하고 잠그지 않음(2026-12-26 사용자 결정). 10분 넘게 쉬면 처음부터 다시 셈
(() => {
  const K = 'somi-rest', STEP = 20, FIRST = 30 * 60, AGAIN = 20 * 60, BREAK = 10 * 60e3;
  const SAY = ['30분이나 신나게 놀았어요! 물 한 잔 마시고 올까요?', '눈이 피곤하대요. 창밖 먼 곳을 스무 번 셀 동안 봐요!', '기지개를 쭈욱! 어깨를 빙글빙글 돌려 볼까요?', '잠깐 쉬고 오면 더 재미있을 거예요!'];
  const read = () => { try { return { s: 0, at: 0, n: 0, ...JSON.parse(localStorage.getItem(K) || '{}') }; } catch (e) { return { s: 0, at: 0, n: 0 }; } }, write = (o) => { try { localStorage.setItem(K, JSON.stringify(o)); } catch (e) {} };
  let last = 0;
  const month = new Date().getMonth() + 1, face = month === 12 || month < 3 ? 'winter' : month < 6 ? 'spring' : month < 9 ? 'summer' : 'autumn';
  function say(t) {
    document.getElementById('somi-rest')?.remove(); const e = document.createElement('div'); e.id = 'somi-rest'; e.setAttribute('role', 'status');
    e.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:10001;display:flex;align-items:flex-end;gap:4px;max-width:calc(100vw - 24px);transform:translateY(130%);transition:transform .6s cubic-bezier(.2,1.1,.4,1);pointer-events:none;font:19px/1.4 Jua,"Apple SD Gothic Neo",sans-serif;color:#4a3a42;word-break:keep-all';
    e.innerHTML = `<img src="./play/img/somi_${face}.webp" alt="" style="height:132px"><div style="background:#fffaf1;border:4px solid #fff;border-radius:24px;box-shadow:0 5px 18px #0004;padding:13px 16px;display:grid;gap:9px;margin-bottom:30px;pointer-events:auto;max-width:330px"><span></span><button type="button" style="font:inherit;border:0;border-radius:20px;background:#d9486e;color:#fff;padding:9px 20px;justify-self:end">알겠어요</button></div>`;
    e.querySelector('span').textContent = t; document.body.append(e); const off = () => { e.style.transform = 'translateY(130%)'; setTimeout(() => e.remove(), 700); };
    e.querySelector('button').onclick = off; setTimeout(() => { e.style.transform = 'none'; }, 60); setTimeout(off, 25000);
  }
  function tick() {
    const now = Date.now(); if (document.hidden) { last = 0; return; }
    const o = read(); if (now - o.at > BREAK) { o.s = 0; o.n = 0; }
    if (last) o.s += Math.min(STEP * 2, (now - last) / 1000); last = now; o.at = now;
    if (o.s >= FIRST + o.n * AGAIN) { say(SAY[o.n % SAY.length]); o.n++; }
    write(o);
  }
  tick(); setInterval(tick, STEP * 1000); document.addEventListener('visibilitychange', tick); window.somiRest = { say, tick, SAY };
})();
