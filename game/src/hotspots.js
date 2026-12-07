// hotspots.js — hotspot definitions and hit testing.
// One job: know where the clickable things are, what they are called, and
// which one the cursor is on. Drawing the glow lives here too, so the
// hotspot and its highlight can never drift apart.
export const HOTSPOTS = [
  { id: 'kuku', label: 'Kuku the Cuckoo', x: 128, y: 152, w: 64, h: 52, walkTo: { x: 300, y: 352 } },
  { id: 'wallclock', label: 'Wall Clock', x: 78, y: 34, w: 164, h: 150, walkTo: { x: 300, y: 352 } },
  { id: 'mechanism', label: 'Great Clock', x: 532, y: 40, w: 216, h: 300, walkTo: { x: 640, y: 372 } },
  { id: 'tidechart', label: 'Tide Chart', x: 792, y: 42, w: 148, h: 128, walkTo: { x: 866, y: 352 } },
  { id: 'window', label: 'Harbour Window', x: 987, y: 22, w: 226, h: 156, walkTo: { x: 1080, y: 352 } },
  { id: 'drawer', label: 'Brass Drawer', x: 800, y: 276, w: 120, h: 84, walkTo: { x: 860, y: 372 } },
  { id: 'desk', label: 'Orla’s Desk', x: 250, y: 268, w: 220, h: 92, walkTo: { x: 360, y: 372 } },
  { id: 'workbench', label: 'Workbench', x: 950, y: 250, w: 280, h: 110, walkTo: { x: 1090, y: 372 } },
];

export function hotspotAt(x, y) {
  for (const h of HOTSPOTS) {
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

export function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) || null;
}

// Verb for the context cursor: talk to Kuku, look at scenery, take/use elsewhere.
export function verbFor(state, hotspot) {
  if (!hotspot) return 'walk';
  if (hotspot.id === 'kuku') return 'talk';
  return 'hand';
}

export function drawHotspotGlow(ctx, state, t) {
  const pulse = 0.55 + 0.35 * Math.sin(t / 350);
  const lit = state.glowAll
    ? ['wallclock', 'tidechart', 'workbench']
    : state.hover ? [state.hover] : [];
  lit.forEach((id) => {
    const h = hotspotById(id);
    if (!h) return;
    ctx.save();
    ctx.globalAlpha = 0.28 + pulse * 0.3;
    ctx.strokeStyle = '#ffd98a';
    ctx.lineWidth = 5;
    ctx.shadowColor = '#ffd98a';
    ctx.shadowBlur = 22;
    roundRect(ctx, h.x - 6, h.y - 6, h.w + 12, h.h + 12, 12);
    ctx.stroke();
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 0.95;
    ctx.fillStyle = '#1c1917';
    const label = h.label;
    ctx.font = 'bold 15px Georgia, serif';
    const w = ctx.measureText(label).width + 18;
    const lx = Math.max(8, Math.min(1280 - w - 8, h.x + h.w / 2 - w / 2));
    const ly = Math.max(8, h.y - 26);
    ctx.fillStyle = 'rgba(246,241,227,0.95)';
    roundRect(ctx, lx, ly, w, 22, 6);
    ctx.fill();
    ctx.fillStyle = '#1c1917';
    ctx.textAlign = 'center';
    ctx.fillText(label, lx + w / 2, ly + 16);
    ctx.restore();
  });
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
