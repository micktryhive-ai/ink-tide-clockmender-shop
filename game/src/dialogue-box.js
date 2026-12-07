// dialogue-box.js — the typewriter dialogue band and name tag.
// One job: show one line at a time, large and readable, skippable on click.
// The band overlays the lower scene so the room stays visible behind it.
import { advanceDialogue } from './game-state.js';

export const DIALOGUE_BAND = { x: 90, y: 288, w: 1100, h: 92 };

export function updateDialogue(state, dt) {
  const d = state.dialogue;
  if (!d) return;
  if (d.shown < d.text.length) {
    d.shown = Math.min(d.text.length, d.shown + dt / 24);
  }
}

export function drawDialogue(ctx, state) {
  const d = state.dialogue;
  if (!d) return;
  const band = DIALOGUE_BAND;
  ctx.save();
  ctx.fillStyle = 'rgba(10, 10, 16, 0.72)';
  ctx.fillRect(band.x, band.y, band.w, band.h);
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 3;
  ctx.strokeRect(band.x, band.y, band.w, band.h);
  ctx.fillStyle = '#c9962e';
  ctx.fillRect(band.x + 14, band.y - 16, 150, 28);
  ctx.fillStyle = '#1c1917';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText(d.speaker, band.x + 26, band.y + 4);
  ctx.fillStyle = '#f6f1e3';
  ctx.font = '20px Georgia, serif';
  const shown = d.text.slice(0, Math.floor(d.shown));
  wrapText(ctx, shown, band.x + 22, band.y + 34, band.w - 44, 26);
  if (d.shown >= d.text.length) {
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 15px Georgia, serif';
    ctx.textAlign = 'right';
    ctx.fillText('▼ click', band.x + band.w - 16, band.y + band.h - 10);
  }
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, x, cy);
}

export function clickDialogue(state) {
  return advanceDialogue(state);
}
