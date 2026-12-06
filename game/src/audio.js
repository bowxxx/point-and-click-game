// audio.js — procedural WebAudio sound: storm wash, footsteps, clicks, the
// tide bell and the lamp catching. No audio files; everything starts only
// after the player's first click, as browsers require.

let ctx = null;
let stormGain = null;

export function ensureAudio() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  startStormWash();
  return ctx;
}

function noiseBuffer(seconds) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02; // brownish, like wind and sea
    data[i] = last * 3.2;
  }
  return buffer;
}

function startStormWash() {
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(4);
  source.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 420;
  stormGain = ctx.createGain();
  stormGain.gain.value = 0.055;
  source.connect(filter).connect(stormGain).connect(ctx.destination);
  source.start();
  // Slow swell, like gusts worrying at the cottage roof.
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.025;
  lfo.connect(lfoGain).connect(stormGain.gain);
  lfo.start();
}

function tone(freq, seconds, type, volume, slideTo) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || "sine";
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + seconds);
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + seconds);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + seconds);
}

export function playClick() { tone(660, 0.07, "triangle", 0.05, 440); }
export function playPickup() { tone(523, 0.12, "triangle", 0.07); setTimeout(() => tone(784, 0.16, "triangle", 0.07), 70); }
export function playUnlock() { tone(392, 0.1, "square", 0.03); setTimeout(() => tone(587, 0.18, "triangle", 0.07), 90); }
export function playBell() { tone(880, 1.6, "sine", 0.09); tone(1318, 1.1, "sine", 0.04); }
export function playGull() { tone(1400, 0.22, "sawtooth", 0.025, 900); }
export function playStep() { tone(120, 0.05, "sine", 0.018, 80); }
export function playMatchStrike() {
  if (!ctx) return;
  const source = ctx.createBufferSource();
  source.buffer = noiseBuffer(0.35);
  const filter = ctx.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 2400;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.12, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.35);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start();
  setTimeout(() => tone(1046, 0.5, "triangle", 0.05), 160);
}
export function playEndingChime() {
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.7, "triangle", 0.07), i * 160));
}
