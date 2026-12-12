// Synthesized sound: no files, just oscillators shaped like water and bells.
let ctx = null, muted = false;
function ac() {
  if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; } }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function setMuted(m) { muted = m; }
export function isMuted() { return muted; }
function tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
  if (muted) return; const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t + dur);
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, gain = 0.08, delay = 0, freq = 900) {
  if (muted) return; const c = ac(); if (!c) return;
  const t = c.currentTime + delay;
  const len = Math.floor(c.sampleRate * dur);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource(); src.buffer = buf;
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
  const g = c.createGain(); g.gain.value = gain;
  src.connect(f).connect(g).connect(c.destination); src.start(t);
}
export const sfx = {
  card() { noise(0.16, 0.05, 0, 1600); tone(520, 0.12, 'triangle', 0.04, 780); },
  hit(big) { noise(0.14, big ? 0.16 : 0.09, 0, 500); tone(big ? 90 : 140, 0.2, 'sine', 0.16, 50); },
  block() { tone(240, 0.18, 'square', 0.05, 180); tone(720, 0.1, 'triangle', 0.05); },
  coin() { tone(1180, 0.09, 'triangle', 0.07); tone(1560, 0.14, 'triangle', 0.07, null, 0.07); },
  bell() { tone(660, 0.7, 'sine', 0.1); tone(990, 0.5, 'sine', 0.05); tone(1320, 0.35, 'sine', 0.03); },
  tide() { noise(0.7, 0.045, 0, 380); tone(110, 0.7, 'sine', 0.05, 165); },
  hurt() { tone(200, 0.25, 'sawtooth', 0.07, 90); },
  draft() { tone(784, 0.15, 'triangle', 0.07); tone(1046, 0.2, 'triangle', 0.07, null, 0.09); },
  death() { tone(320, 0.9, 'triangle', 0.1, 70); noise(0.8, 0.05, 0.1, 300); },
  win() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.08, null, i * 0.13)); },
};
let padNodes = null;
export function startPad() {
  if (muted || padNodes) return; const c = ac(); if (!c) return;
  const g = c.createGain(); g.gain.value = 0.018; g.connect(c.destination);
  padNodes = [110, 165, 220].map(f => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = f; o.connect(g); o.start(); return o; });
}
