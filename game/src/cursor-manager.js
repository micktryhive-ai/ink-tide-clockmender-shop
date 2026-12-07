// cursor-manager.js — the context cursor.
// One job: the cursor always says what will answer back — hand for take/use,
// eye for look, speech bubble for talk, plain arrow for nothing. Drawn on
// the canvas so it reads in screenshots too.
export function cursorKindFor(state, hotspot) {
  if (!hotspot) return 'arrow';
  if (hotspot.id === 'kuku') return 'talk';
  if (state.selected) return 'hand';
  return 'hand';
}

export function lookCursorKind() {
  return 'eye';
}

export function drawCursor(ctx, state, kind) {
  const { x, y } = state.mouse;
  ctx.save();
  ctx.translate(x, y);
  ctx.lineJoin = 'round';
  if (kind === 'arrow') {
    ctx.fillStyle = '#f6f1e3';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(0, 20); ctx.lineTo(5, 15); ctx.lineTo(9, 24); ctx.lineTo(12, 22); ctx.lineTo(8, 14); ctx.lineTo(14, 14);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (kind === 'hand') {
    ctx.fillStyle = '#f6f1e3';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(4, 2);
    ctx.lineTo(4, 12);
    ctx.quadraticCurveTo(4, 20, 12, 20);
    ctx.quadraticCurveTo(20, 20, 20, 12);
    ctx.lineTo(20, 8);
    ctx.quadraticCurveTo(20, 4, 16, 6);
    ctx.lineTo(16, 2);
    ctx.quadraticCurveTo(16, -2, 12, 2);
    ctx.lineTo(12, 0);
    ctx.quadraticCurveTo(12, -4, 8, 0);
    ctx.lineTo(8, 4);
    ctx.quadraticCurveTo(8, 0, 4, 2);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (kind === 'eye') {
    ctx.fillStyle = '#f6f1e3';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-14, 0);
    ctx.quadraticCurveTo(0, -12, 14, 0);
    ctx.quadraticCurveTo(0, 12, -14, 0);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(0, 0, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (kind === 'talk') {
    ctx.fillStyle = '#f6f1e3';
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(4, 2, 11, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-2, 12); ctx.lineTo(-6, 20); ctx.lineTo(2, 13);
    ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#1c1917';
    ctx.beginPath();
    ctx.arc(0, 0, 1.6, 0, Math.PI * 2);
    ctx.arc(5, 2, 1.6, 0, Math.PI * 2);
    ctx.arc(9, 0, 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
