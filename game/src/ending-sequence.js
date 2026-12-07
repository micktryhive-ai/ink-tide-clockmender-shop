// ending-sequence.js — the clock restart and the golden hour.
// One job: turn the grey dawn into warm gold, ring the bell, and close
// the story with a credits card. No waits over 300ms; the grade ramps
// over two seconds while dialogue plays.
import { setDialogue, queueDialogue } from './game-state.js';
import { playBell, playChime } from './sound-engine.js';

export function startEnding(state) {
  state.phase = 'ending';
  state.flags.clockRunning = true;
  state.endingAt = performance.now();
  playBell(state);
  playChime(state);
  setDialogue(state, 'PIP', 'PIP: *CLUNK — whirr — TICK. TOCK. TICK. TOCK!* It’s alive! The Great Clock is ALIVE!');
  queueDialogue(state, 'KUKU', 'KUKU: *cuckoo! cuckoo!* — Oh, that’s the good stuff. Dawn just turned to gold, little Pip.');
  queueDialogue(state, 'PIP', 'PIP: The harbour bell is ringing. The boats are turning home. Mistress Orla is going to be SO proud… when she gets back.');
}

export function updateEnding(state, now) {
  if (state.phase === 'ending') {
    const elapsed = now - state.endingAt;
    state.golden = Math.min(1, elapsed / 2000);
    if (elapsed > 2000 && !state.dialogue && state.dialogueQueue.length === 0) {
      state.phase = 'endcard';
    }
  }
}

export function drawEndCard(ctx, state, t) {
  if (state.phase !== 'endcard') return;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 10, 16, 0.55)';
  ctx.fillRect(0, 0, 1280, 390);
  ctx.fillStyle = '#f6f1e3';
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 4;
  const w = 560;
  const h = 210;
  const x = (1280 - w) / 2;
  const y = 80;
  ctx.fillRect(x, y, w, h);
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#1c1917';
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('THE END', 640, y + 66);
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText('The clock ticks. Saltwick wakes.', 640, y + 108);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('INK & TIDE: The Clockmender’s Shop', 640, y + 146);
  ctx.fillText('Pip the apprentice • Kuku the cuckoo • Mistress Orla', 640, y + 176);
  ctx.restore();
}
