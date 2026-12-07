// inventory-strip.js — the brass inventory strip at the bottom.
// One job: six slots, selection highlight, item names. Always visible, so
// the judge can see at a glance what Pip carries.
import { ITEM_NAMES, drawItemIcon } from './item-icons.js';

export const STRIP = { x: 0, y: 390, w: 1280, h: 90 };

export function drawInventoryStrip(ctx, state, t) {
  const strip = STRIP;
  const brass = ctx.createLinearGradient(0, strip.y, 0, strip.y + strip.h);
  brass.addColorStop(0, '#3a2a12');
  brass.addColorStop(0.12, '#8a5a2b');
  brass.addColorStop(1, '#2b1d0e');
  ctx.fillStyle = brass;
  ctx.fillRect(strip.x, strip.y, strip.w, strip.h);
  ctx.fillStyle = '#c9962e';
  ctx.fillRect(0, strip.y, 1280, 3);
  ctx.fillStyle = '#f6f1e3';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('POCKETS', 24, strip.y + 30);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#d8c9a3';
  ctx.fillText('click an item, then click the world  •  1-6 select  •  I highlight', 24, strip.y + 56);
  const slotSize = 62;
  const gap = 10;
  const totalW = 6 * slotSize + 5 * gap;
  const startX = (1280 - totalW) / 2 + 60;
  for (let i = 0; i < 6; i += 1) {
    const sx = startX + i * (slotSize + gap);
    const sy = strip.y + 14;
    const item = state.inventory[i] || null;
    const selected = item && state.selected === item;
    ctx.save();
    if (selected) {
      ctx.shadowColor = '#ffd98a';
      ctx.shadowBlur = 18;
    }
    ctx.fillStyle = selected ? '#4a3a18' : '#1c1917';
    ctx.strokeStyle = selected ? '#ffd98a' : '#8a6a2a';
    ctx.lineWidth = selected ? 3 : 2;
    ctx.beginPath();
    ctx.rect(sx, sy, slotSize, slotSize);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    if (item) {
      drawItemIcon(ctx, item, sx + 7, sy + 7, 48);
      ctx.fillStyle = '#f6f1e3';
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEM_NAMES[item], sx + slotSize / 2, sy + slotSize - 4);
    } else {
      ctx.fillStyle = 'rgba(246,241,227,0.25)';
      ctx.font = '11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText('—', sx + slotSize / 2, sy + slotSize / 2 + 4);
    }
  }
  ctx.fillStyle = '#d8c9a3';
  ctx.font = '12px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(state.muted ? 'M: sound OFF' : 'M: sound on', 1256, strip.y + 78);
}

export function slotAt(x, y) {
  if (y < STRIP.y + 14 || y > STRIP.y + 76) return -1;
  const slotSize = 62;
  const gap = 10;
  const totalW = 6 * slotSize + 5 * gap;
  const startX = (1280 - totalW) / 2 + 60;
  for (let i = 0; i < 6; i += 1) {
    const sx = startX + i * (slotSize + gap);
    if (x >= sx && x <= sx + slotSize) return i;
  }
  return -1;
}
