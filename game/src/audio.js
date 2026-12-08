// COUNTER — procedural sound, no audio files: whistle + crowd cheer via
// Web Audio. Created lazily on the first user gesture (autoplay policy).
let actx = null;

export function ensureAudio() {
  if (!actx) {
    try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch { actx = null; }
  }
  if (actx && actx.state === 'suspended') actx.resume();
  return actx;
}

export function whistle(times = 1) {
  const c = ensureAudio();
  if (!c) return;
  for (let i = 0; i < times; i++) {
    const t0 = c.currentTime + i * 0.28;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = 'square';
    o.frequency.setValueAtTime(2350, t0);
    o.frequency.setValueAtTime(2100, t0 + 0.12);
    g.gain.setValueAtTime(0.06, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + 0.22);
    o.connect(g).connect(c.destination);
    o.start(t0); o.stop(t0 + 0.24);
  }
}

export function cheer(seconds = 1.6) {
  const c = ensureAudio();
  if (!c) return;
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    const env = Math.min(1, i / (c.sampleRate * 0.15)) * (1 - i / len);
    d[i] = (Math.random() * 2 - 1) * 0.22 * env;
  }
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.6;
  const g = c.createGain();
  g.gain.value = 0.9;
  src.connect(f).connect(g).connect(c.destination);
  src.start();
}

export function kick() {
  const c = ensureAudio();
  if (!c) return;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = 'sine';
  o.frequency.setValueAtTime(140, c.currentTime);
  o.frequency.exponentialRampToValueAtTime(50, c.currentTime + 0.09);
  g.gain.setValueAtTime(0.25, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.1);
  o.connect(g).connect(c.destination);
  o.start(); o.stop(c.currentTime + 0.11);
}
