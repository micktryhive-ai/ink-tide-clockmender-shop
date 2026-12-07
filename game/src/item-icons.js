// item-icons.js — procedural inventory icons, drawn with canvas paths.
// One job: draw each item so it reads at 48px in the strip and at 300px
// in a screenshot. No images, no assets.
export const ITEM_NAMES = {
  rag: 'Polishing Rag',
  gear: 'Brass Gear',
  key: 'Small Key',
  oil: 'Oil Can',
};

export const ITEM_BLURBS = {
  rag: 'Soft, grey, smells faintly of lemon oil.',
  gear: 'Warm brass. Twelve teeth, one chipped — Orla’s favourite.',
  key: 'Small, brass, and warm to the touch. It hums a little.',
  oil: 'Clock oil. Thin, gold, and patient.',
};

export function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 64;
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  if (id === 'rag') drawRagIcon(ctx);
  else if (id === 'gear') drawGearIcon(ctx);
  else if (id === 'key') drawKeyIcon(ctx);
  else if (id === 'oil') drawOilIcon(ctx);
  ctx.restore();
}

function drawRagIcon(ctx) {
  ctx.fillStyle = '#cfd4d6';
  ctx.strokeStyle = '#5d6b70';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(10, 18);
  ctx.quadraticCurveTo(28, 6, 46, 14);
  ctx.quadraticCurveTo(56, 20, 52, 36);
  ctx.quadraticCurveTo(50, 50, 34, 52);
  ctx.quadraticCurveTo(16, 54, 10, 40);
  ctx.quadraticCurveTo(6, 28, 10, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#8fa3a8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(14, 28); ctx.quadraticCurveTo(30, 22, 48, 28);
  ctx.moveTo(16, 40); ctx.quadraticCurveTo(30, 34, 46, 40);
  ctx.stroke();
  ctx.fillStyle = '#e8b23a';
  ctx.beginPath();
  ctx.arc(48, 14, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawGearIcon(ctx) {
  ctx.fillStyle = '#c9962e';
  ctx.strokeStyle = '#6d4c12';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    const a2 = ((i + 0.5) / 12) * Math.PI * 2;
    const rOut = i === 3 ? 24 : 30;
    const rIn = 22;
    ctx.lineTo(32 + Math.cos(a) * rOut, 32 + Math.sin(a) * rOut);
    ctx.lineTo(32 + Math.cos(a2) * rIn, 32 + Math.sin(a2) * rIn);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f4d47c';
  ctx.beginPath();
  ctx.arc(32, 32, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6d4c12';
  ctx.beginPath();
  ctx.arc(32, 32, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff2c0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(32, 32, 17, -2.4, -1.2);
  ctx.stroke();
}

function drawKeyIcon(ctx) {
  ctx.strokeStyle = '#c9962e';
  ctx.fillStyle = '#e8b23a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(22, 22, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6d4c12';
  ctx.beginPath();
  ctx.arc(22, 22, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(30, 30);
  ctx.lineTo(50, 50);
  ctx.stroke();
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(44, 44); ctx.lineTo(50, 38);
  ctx.moveTo(48, 48); ctx.lineTo(54, 42);
  ctx.stroke();
}

function drawOilIcon(ctx) {
  ctx.fillStyle = '#3f6d6a';
  ctx.strokeStyle = '#1e3a38';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(16, 26);
  ctx.quadraticCurveTo(14, 48, 24, 52);
  ctx.lineTo(44, 52);
  ctx.quadraticCurveTo(52, 48, 50, 30);
  ctx.quadraticCurveTo(48, 22, 38, 22);
  ctx.lineTo(28, 22);
  ctx.quadraticCurveTo(18, 22, 16, 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(40, 24);
  ctx.quadraticCurveTo(52, 14, 56, 8);
  ctx.stroke();
  ctx.fillStyle = '#e8b23a';
  ctx.beginPath();
  ctx.arc(56, 8, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4d47c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('OIL', 33, 42);
}
