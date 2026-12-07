// sound-engine.js — all sound is synthesized with WebAudio. No audio files.
// One job: ticks, clicks, chimes, the bell, and a low sea hum, all procedural.
let audioCtx = null;
let humNodes = null;

export function ensureAudio(state) {
  if (audioCtx) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return;
  }
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  } catch {
    audioCtx = null;
  }
}

export function isMuted(state) {
  return state.muted;
}

export function toggleMute(state) {
  state.muted = !state.muted;
  if (state.muted) stopSeaHum();
  else startSeaHum(state);
  return state.muted;
}

function tone(freq, dur, type, gain, when = 0, slideTo = 0) {
  if (!audioCtx || audioCtx.state !== 'running') return;
  const t0 = audioCtx.currentTime + when;
  const osc = audioCtx.createOscillator();
  const amp = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(audioCtx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

export function playClick(state) {
  if (state.muted) return;
  ensureAudio(state);
  tone(1400, 0.05, 'square', 0.05);
}

export function playTick(state) {
  if (state.muted) return;
  ensureAudio(state);
  tone(2200, 0.03, 'square', 0.03);
  tone(1100, 0.04, 'square', 0.02, 0.09);
}

export function playPickup(state) {
  if (state.muted) return;
  ensureAudio(state);
  tone(660, 0.09, 'sine', 0.08);
  tone(990, 0.12, 'sine', 0.08, 0.08);
}

export function playChime(state) {
  if (state.muted) return;
  ensureAudio(state);
  tone(523, 0.15, 'triangle', 0.09);
  tone(784, 0.2, 'triangle', 0.09, 0.1);
  tone(1046, 0.3, 'triangle', 0.07, 0.2);
}

export function playThud(state) {
  if (state.muted) return;
  ensureAudio(state);
  tone(120, 0.12, 'sine', 0.12, 0, 55);
}

export function playBell(state) {
  if (state.muted) return;
  ensureAudio(state);
  const partials = [392, 587, 784, 1175];
  partials.forEach((f, i) => tone(f, 1.6 - i * 0.25, 'sine', 0.1 - i * 0.015, i * 0.02));
  tone(392, 2.2, 'triangle', 0.05, 0.35);
}

export function startSeaHum(state) {
  if (state.muted || !audioCtx || humNodes) return;
  try {
    const osc = audioCtx.createOscillator();
    const amp = audioCtx.createGain();
    const lfo = audioCtx.createOscillator();
    const lfoAmp = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 58;
    amp.gain.value = 0.018;
    lfo.frequency.value = 0.09;
    lfoAmp.gain.value = 0.008;
    lfo.connect(lfoAmp).connect(amp.gain);
    osc.connect(amp).connect(audioCtx.destination);
    osc.start();
    lfo.start();
    humNodes = { osc, lfo };
  } catch {
    humNodes = null;
  }
}

export function stopSeaHum() {
  if (!humNodes) return;
  try { humNodes.osc.stop(); humNodes.lfo.stop(); } catch { /* already stopped */ }
  humNodes = null;
}
