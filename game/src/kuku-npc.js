// kuku-npc.js — Kuku, the brass cuckoo in the wall clock.
// One job: Kuku's art plus its memory-driven dialogue. Kuku remembers:
// rudeToKuku (poked or mocked before the rag) vs helpedKuku (beak polished).
// Rude locks talk until the beak is polished; kind unlocks the oil + the hint.
import { setDialogue, queueDialogue, addItem } from './game-state.js';

export function drawKuku(ctx, state, t) {
  const happy = state.flags.kukuHappy;
  const doorOpen = state.flags.kukuMet || happy;
  const y = 168 + (doorOpen ? 0 : 10);
  const bob = happy ? Math.sin(t / 300) * 2 : 0;
  ctx.save();
  ctx.translate(160, y + bob);
  ctx.fillStyle = '#4a2f16';
  ctx.fillRect(-40, -20, 80, 42);
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 3;
  ctx.strokeRect(-40, -20, 80, 42);
  ctx.fillStyle = '#c9962e';
  ctx.beginPath();
  ctx.arc(0, 0, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6d4c12';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#f4d47c';
  ctx.beginPath();
  ctx.arc(0, -10, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.arc(-7, -2, 2.8, 0, Math.PI * 2);
  ctx.arc(7, -2, 2.8, 0, Math.PI * 2);
  ctx.fill();
  const tarnished = !state.flags.helpedKuku;
  ctx.fillStyle = tarnished ? '#7a6a4a' : '#e8b23a';
  ctx.beginPath();
  ctx.moveTo(0, 3);
  ctx.lineTo(17, 7);
  ctx.lineTo(0, 12);
  ctx.closePath();
  ctx.fill();
  if (tarnished) {
    ctx.fillStyle = 'rgba(90,80,50,0.8)';
    ctx.fillRect(8, 4, 6, 5);
  }
  ctx.strokeStyle = '#6d4c12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-15, 13);
  ctx.quadraticCurveTo(0, happy ? 20 : 15, 15, 13);
  ctx.stroke();
  ctx.fillStyle = '#c9962e';
  ctx.beginPath();
  ctx.moveTo(-14, 12); ctx.lineTo(-20, 20); ctx.lineTo(-8, 16);
  ctx.moveTo(14, 12); ctx.lineTo(20, 20); ctx.lineTo(8, 16);
  ctx.fill();
  ctx.restore();
  if (state.flags.kukuMet && !happy) {
    ctx.fillStyle = 'rgba(20,16,8,0.85)';
    ctx.font = 'bold 12px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('…', 160, 150);
  }
}

export function kukuGreeting(state) {
  const f = state.flags;
  if (f.helpedKuku) {
    setDialogue(state, 'KUKU', 'Ahh, shiny! I can see my own beak again. Listen, little Pip — Orla hid the Main Gear where the tide-chart keeps the moon.');
    queueDialogue(state, 'KUKU', 'And take this oil. It lives behind my door. A dry clock eats gears for breakfast, and I am NOT breakfast.');
    return;
  }
  if (f.rudeToKuku) {
    setDialogue(state, 'KUKU', 'Hmph. You poked my beak and laughed. Brass birds remember EVERYTHING. Come back when it shines.');
    return;
  }
  f.kukuMet = true;
  setDialogue(state, 'KUKU', '…Oh. It’s you. The small one. My beak is tarnished, the clock is dead, and nobody has polished anything in WEEKS. *sulks in brass*');
}

export function kukuBeakLine(state) {
  const f = state.flags;
  if (f.helpedKuku) {
    setDialogue(state, 'KUKU', 'Polished! I gleam, I gleam. Now — the tide-chart. The moon. Go on, the clock won’t fix itself. Probably.');
    return;
  }
  if (!f.kukuMet) f.kukuMet = true;
  f.rudeToKuku = true;
  setDialogue(state, 'KUKU', 'HEY. That is my FACE. Tarnished or not, you do NOT poke a cuckoo. *The little door slams.* …I am not talking now.');
}

export function kukuAfterPolish(state) {
  const f = state.flags;
  f.helpedKuku = true;
  f.kukuHappy = true;
  f.rudeToKuku = false;
  f.hasOil = true;
  addItem(state, 'oil');
  setDialogue(state, 'KUKU', 'OH. Oh, that’s the stuff. Lemon oil! I can smell the harbour again! You’re alright, Pip. Here — Orla’s oil can, from behind my door.');
  queueDialogue(state, 'KUKU', 'And a secret, because shiny beaks tell secrets: Orla hid the Main Gear where the tide-chart keeps the moon. The letter knows which moon.');
}
