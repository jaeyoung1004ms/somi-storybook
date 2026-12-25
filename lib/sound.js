// 소미의 놀이터 소리와 효과 (놀이터·색칠·퀴즈·도서관이 같이 씀). 녹음 파일 없이 그 자리에서 만들어 와이파이 없이도 남
// Fx.play('이름')  Fx.music('곡')  Fx.stop()  Fx.confetti()  Fx.burst(x,y)   고치면 sw.js와 play·paint·quiz의 sw.js VERSION을 모두 올릴 것
// 소리 끄기는 옷장과 같은 localStorage somi-closet-mute, 음악만 끄기는 somi-music='0'
(() => {
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } };
  const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;
  let ac = null, out = null, buf = null;
  const muted = () => ls('somi-closet-mute') === '1';
  function ctx() {
    if (muted()) return null;
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)();
        out = ac.createDynamicsCompressor(); out.threshold.value = -16; out.ratio.value = 5;
        out.connect(ac.destination);
        buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
        const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      }
      if (ac.state !== 'running') ac.resume();
      return ac;
    } catch (e) { return null; }
  }
  const env = (t, len, vol, a = 0.008) => { const g = ac.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + len); g.connect(out); return g; };
  // 음 하나: 주파수 f에서 f2로 미끄러짐
  function tone(f, at, len, vol, type = 'sine', f2 = 0, when = 0) {
    if (!ctx()) return; const t = (when || ac.currentTime + 0.01) + at, o = ac.createOscillator();
    o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + len * 0.8);
    o.connect(env(t, len, vol)); o.start(t); o.stop(t + len + 0.03);
  }
  // 바람 소리 하나: 종이, 종, 물, 망치
  function air(at, len, vol, type, f, f2 = f, q = 1, a = 0.01) {
    if (!ctx()) return; const t = ac.currentTime + 0.01 + at, s = ac.createBufferSource(), b = ac.createBiquadFilter();
    s.buffer = buf; s.loop = true; b.type = type; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(f2, t + len);
    s.connect(b); b.connect(env(t, len, vol, a)); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.03);
  }
  const up = (L, gap, v) => L.forEach((f, i) => { tone(f, i * gap, 0.6, v); tone(f * 2, i * gap, 0.35, v * 0.3, 'triangle'); });
  const bell = (f, at, v) => [[1, 1, 1.6], [2.01, 0.5, 1.1], [3.02, 0.25, 0.7], [4.2, 0.15, 0.4]].forEach(([m, g, l]) => tone(f * m, at, l, v * g));
  const R = (a, b) => a + Math.random() * (b - a);
  const S = {
    tap: () => tone(880, 0, 0.09, 0.07, 'triangle', 1100),
    pop: () => tone(420, 0, 0.12, 0.16, 'sine', 1000),
    page: () => { air(0, 0.2, 0.1, 'bandpass', 1400, 4200, 0.8, 0.05); air(0.13, 0.24, 0.13, 'bandpass', 3800, 1300, 0.9, 0.04); },
    sparkle: () => { for (let i = 0; i < 9; i++) tone([1568, 1760, 2093, 2349, 2637, 3136][Math.random() * 6 | 0], i * 0.055, 0.35, 0.045); },
    sew: () => { for (let i = 0; i < 11; i++) { air(i * 0.055, 0.035, 0.12, 'bandpass', 2600, 2200, 3, 0.003); tone(150, i * 0.055, 0.04, 0.09, 'square'); } bell(1568, 0.66, 0.06); },
    splat: () => { tone(300, 0, 0.14, 0.2, 'sine', 1100); tone(520, 0.09, 0.12, 0.13, 'sine', 1500); air(0, 0.1, 0.05, 'lowpass', 1600, 500); },
    school: () => { for (let i = 0; i < 4; i++) bell(i % 2 ? 1047 : 1319, i * 0.19, 0.09); },
    door: () => { bell(1319, 0, 0.1); bell(1047, 0.16, 0.1); },
    ding: () => { bell(784, 0, 0.17); bell(622, 0.42, 0.17); },
    hammer: () => { for (let i = 0; i < 4; i++) { const t = [0, 0.2, 0.4, 0.72][i]; tone(760, t, 0.07, 0.2, 'triangle', 420); air(t, 0.05, 0.15, 'bandpass', 1800, 900, 2, 0.002); } },
    bark: () => { for (const t of [0, 0.2]) { tone(520, t, 0.13, 0.12, 'sawtooth', 240); air(t, 0.09, 0.09, 'bandpass', 1300, 700, 1.5, 0.004); } },
    giggle: () => [880, 988, 880, 1047, 1175].forEach((f, i) => tone(f, i * 0.085, 0.1, 0.1, 'sine', f * 1.14)),
    jingle: () => { for (let i = 0; i < 7; i++) { const t = i * 0.13, v = i % 2 ? 0.05 : 0.09; air(t, 0.13, v, 'highpass', 7200, 8200, 1, 0.003); tone(R(3300, 3700), t, 0.14, v * 0.4); tone(R(4300, 4800), t, 0.12, v * 0.3); } },
    water: () => { for (let i = 0; i < 9; i++) { const f = R(500, 1100); tone(f, i * 0.07 + R(0, 0.03), 0.1, 0.09, 'sine', f * 1.7); } air(0, 0.7, 0.06, 'bandpass', 1500, 2600, 0.7, 0.15); },
    whoosh: () => air(0, 0.75, 0.13, 'bandpass', 320, 2600, 0.8, 0.45),
    boom: () => { for (const [t, v] of [[0, 0.8], [0.32, 0.8], [0.68, 1.1]]) { tone(520, t, 0.42, 0.035 * v, 'sine', 1500); air(t + 0.42, 0.45, 0.17 * v, 'lowpass', 1100, 160, 0.8, 0.005); for (let i = 0; i < 7; i++) air(t + 0.55 + R(0, 0.5), 0.04, 0.05 * v, 'highpass', 4500, 6000, 1, 0.002); } },
    knock: () => { for (const t of [0, 0.17]) { tone(210, t, 0.09, 0.3, 'sine', 130); air(t, 0.04, 0.14, 'bandpass', 900, 600, 2, 0.002); } },
    rustle: () => { for (let i = 0; i < 5; i++) air(i * 0.085, 0.13, R(0.05, 0.09), 'bandpass', R(2600, 4200), R(2200, 3600), 0.9, 0.03); },
    plop: () => { tone(330, 0, 0.13, 0.2, 'sine', 900); air(0.03, 0.32, 0.07, 'bandpass', 1700, 2900, 0.7, 0.04); for (let i = 0; i < 3; i++) tone(R(700, 1100), 0.12 + i * 0.07, 0.08, 0.06, 'sine', R(1300, 1700)); },
    wood: () => [392, 440, 494, 587].forEach((f, i) => { tone(f, i * 0.13, 0.14, 0.17, 'sine', f * 0.94); tone(f * 2.8, i * 0.13, 0.05, 0.05); air(i * 0.13, 0.025, 0.07, 'bandpass', 1500, 1200, 2, 0.002); }),
    lamp: () => { air(0, 0.025, 0.12, 'bandpass', 3000, 2400, 3, 0.002); tone(1047, 0.05, 0.5, 0.06); tone(1568, 0.09, 0.5, 0.04); },
    peek: () => { tone(660, 0, 0.13, 0.13, 'triangle', 720); tone(880, 0.17, 0.26, 0.14, 'triangle', 1100); },
    yawn: () => { tone(430, 0, 0.5, 0.09, 'triangle', 640); tone(640, 0.42, 0.7, 0.09, 'triangle', 330); },
    twinkle: () => [1568, 2093, 2637].forEach((f, i) => tone(f, i * 0.09, 0.6, 0.045)),
    fall: () => tone(1300, 0, 1.3, 0.035, 'sine', 560),
    right: () => up([784, 988, 1175, 1568], 0.09, 0.11),
    crown: () => { up([659, 784, 1047, 1319, 1568], 0.085, 0.11); S.sparkle(); },
    almost: () => up([659, 784], 0.13, 0.09),
    nope: () => { tone(440, 0, 0.22, 0.1, 'triangle', 392); tone(349, 0.18, 0.32, 0.1, 'triangle', 330); },
    tada: () => { up([523, 659, 784], 0.1, 0.1); for (const f of [523, 659, 784, 1047, 1319]) tone(f, 0.36, 1.1, 0.07, 'triangle'); S.sparkle(); },
    wheel: () => [523, 659, 784, 1047, 784, 659, 523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone(f, i * 0.16, 0.5, 0.07)),
    snow: () => tone(R(1300, 1900), 0, 0.12, 0.035)
  };

  // ---- 오르골 음악: 저작권이 끝난 옛 노래만. [박자 길이(초), 음 목록 '음:길이', 마디마다 낮은음, 한 마디 박자] ----
  const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }, hz = (n) => 440 * 2 ** ((N[n[0]] + 12 * (+n[1] + 1) - 69) / 12);
  const SONG = {
    jingle: [0.3, 'E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 E5 D5 D5 E5 D5:2 G5:2 E5 E5 E5:2 E5 E5 E5:2 E5 G5 C5:1.5 D5:.5 E5:4 F5 F5 F5:1.5 F5:.5 F5 E5 E5 E5:.5 E5:.5 G5 G5 F5 D5 C5:4', 'C C C C F C D G C C C C F C G C', 4],
    silent: [0.62, 'G4:1.5 A4:.5 G4 E4:3 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 B4:3 C5:2 C5 G4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 A4:2 A4 C5:1.5 B4:.5 A4 G4:1.5 A4:.5 G4 E4:3 D5:2 D5 F5:1.5 D5:.5 B4 C5:3 E5:3 C5 G4 E4 G4:1.5 F4:.5 D4 C4:3 R:3', 'C C C C G G C C F F C C F F C C G G C C C G C C', 3],
    joy: [0.4, 'E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 E5:1.5 D5:.5 D5:2 E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 D5:1.5 C5:.5 C5:2 D5 D5 E5 C5 D5 E5:.5 F5:.5 E5 C5 D5 E5:.5 F5:.5 E5 D5 C5 D5 G4:2 E5 E5 F5 G5 G5 F5 E5 D5 C5 C5 D5 E5 D5:1.5 C5:.5 C5:2', 'C G C G C G C C G C G G C G C C', 4],
    twinkle: [0.42, 'C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2 G5 G5 F5 F5 E5 E5 D5:2 G5 G5 F5 F5 E5 E5 D5:2 C5 C5 G5 G5 A5 A5 G5:2 F5 F5 E5 E5 D5 D5 C5:2', 'C F F G C C C G C F F G', 4],
    lullaby: [0.52, 'R:2 E4:.5 E4:.5 G4:2 E4:.5 E4:.5 G4:2 E4:.5 G4:.5 C5 B4 A4 A4 G4 D4:.5 E4:.5 F4 D4 D4:.5 E4:.5 F4:2 D4:.5 F4:.5 B4:.5 A4:.5 G4 B4 C5:2 C4:.5 C4:.5 C5:2 A4:.5 F4:.5 G4:2 E4:.5 C4:.5 F4 G4 A4 G4:2 C4:.5 C4:.5 C5:2 A4:.5 F4:.5 G4:2 E4:.5 C4:.5 F4 E4 D4 C4:3', 'C C C F C G G G C F C F C F C G C', 3]
  };
  let playing = null;
  function parse(name) {
    const [q, mel, bass, bar] = SONG[name], L = []; let t = 0;
    for (const w of mel.split(' ')) { const [n, d] = w.split(':'), k = +(d || 1); if (n !== 'R') L.push([t, hz(n), 0.05, 1.5]); t += k * q; }
    bass.split(' ').forEach((n, i) => { const f = hz(n + '3'); L.push([i * bar * q, f, 0.05, 1.6]); for (let b = 1; b < bar; b++) L.push([(i * bar + b) * q, f * (b % 2 ? 1.5 : 2), 0.018, 0.8]); });
    return { L: L.sort((a, b) => a[0] - b[0]), len: t + 1.6 };
  }
  function stop() { if (playing) { clearInterval(playing.id); playing = null; } }
  function music(names) { // 여러 곡을 차례로
    stop(); if (ls('somi-music') === '0') return;
    const p = playing = { songs: names.map(parse), k: 0, i: 0, t0: 0 };
    p.id = setInterval(() => {
      if (muted() || document.hidden || !ac || ac.state !== 'running') { p.t0 = 0; return; }
      if (!p.t0) { p.t0 = ac.currentTime + 0.3; p.i = 0; }
      const s = p.songs[p.k];
      while (p.i < s.L.length && p.t0 + s.L[p.i][0] < ac.currentTime + 0.7) { const [at, f, v, l] = s.L[p.i++]; tone(f, at, l, v, 'sine', 0, p.t0); if (f > 250) tone(f * 3, at, 0.16, v * 0.16, 'sine', 0, p.t0); }
      if (ac.currentTime > p.t0 + s.len) { p.k = (p.k + 1) % p.songs.length; p.i = 0; p.t0 = ac.currentTime + 0.4; }
    }, 180);
  }
  // 처음 손가락이 닿으면 소리를 깨움. 화면을 끄면 쉼
  addEventListener('pointerup', () => { ctx(); }, true);
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (!muted()) ac.resume(); });

  // ---- 눈에 보이는 효과 ----
  const COLORS = ['#ffd75e', '#ff9fbd', '#9ed4f7', '#b7e3b0', '#d0bcf3'];
  function bits(n, x, y, make, move, ms) {
    if (calm()) return;
    for (let i = 0; i < n; i++) {
      const e = document.createElement('i'); e.style.cssText = `position:fixed;z-index:9998;pointer-events:none;left:${x}px;top:${y}px;` + make(i); document.body.append(e);
      e.animate(move(i), { duration: ms * R(0.8, 1.3), easing: 'cubic-bezier(.15,.7,.4,1)' }).onfinish = () => e.remove();
    }
  }
  const confetti = (n = 46) => bits(n, innerWidth / 2, innerHeight * 0.45, (i) => `width:${8 + i % 3 * 4}px;height:${8 + i % 4 * 3}px;border-radius:${i % 2 ? '50%' : '3px'};background:${COLORS[i % 5]}`,
    () => { const a = R(0, 6.28), r = R(140, 460), x = Math.cos(a) * r, y = Math.sin(a) * r; return [{ transform: 'none', opacity: 1 }, { transform: `translate(${x}px,${y - 110}px) rotate(300deg)`, opacity: 1, offset: 0.6 }, { transform: `translate(${x * 1.1}px,${y + 200}px) rotate(560deg)`, opacity: 0 }]; }, 1900);
  const STAR = 'clip-path:polygon(50% 0,61% 38%,100% 50%,61% 62%,50% 100%,39% 62%,0 50%,39% 38%);';
  const burst = (x, y, o = {}) => bits(o.n || 9, x, y, (i) => { const s = (o.size || 18) * R(0.6, 1.2); return `width:${s}px;height:${s}px;margin:${-s / 2}px;background:${(o.colors || COLORS)[i % (o.colors || COLORS).length]};` + (o.dot ? 'border-radius:50%;' : STAR); },
    (i) => { const a = i / (o.n || 9) * 6.28 + R(-0.3, 0.3), r = (o.r || 70) * R(0.6, 1.1), X = Math.cos(a) * r, Y = Math.sin(a) * r, g = o.fall || 0; return [{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${X}px,${Y}px) scale(1) rotate(90deg)`, opacity: 1, offset: 0.55 }, { transform: `translate(${X * 1.15}px,${Y * 1.15 + g}px) scale(.2) rotate(180deg)`, opacity: 0 }]; }, o.ms || 800);

  const seen = {}; // 같은 소리를 너무 빨리 겹쳐 내지 않게
  window.Fx = {
    play(k) { const n = performance.now(); if (!S[k] || muted() || n - (seen[k] || -1e4) < 160) return; seen[k] = n; S[k](); }, music, stop, confetti, burst, SONG, S,
    get muted() { return muted(); }, set muted(v) { ls('somi-closet-mute', v ? '1' : '0'); if (v) { if (ac) ac.suspend(); } else ctx(); },
    get musicOn() { return ls('somi-music') !== '0'; }, set musicOn(v) { ls('somi-music', v ? '1' : '0'); }
  };
})();
