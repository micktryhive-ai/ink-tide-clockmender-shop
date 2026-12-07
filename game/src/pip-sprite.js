// pip-sprite.js — draws and animates Pip, the apprentice.
// One job: one readable silhouette — big bell-shaped brass cap, long teal
// scarf, navy coat — with idle breathing, a walking bob, and blinking.
export function drawPip(ctx, state, t) {
  const pip = state.pip;
  const scale = pipScale(pip.y);
  const bob = pip.walking ? Math.abs(Math.sin(t / 110)) * 4 : Math.sin(t / 900) * 1.5;
  const blink = (t % 3600) < 140 ? 0.15 : 1;
  ctx.save();
  ctx.translate(pip.x, pip.y - bob);
  ctx.scale(pip.face * scale, scale);
  ctx.lineJoin = 'round';
  drawPipShadow(ctx);
  drawPipCoat(ctx);
  drawPipHead(ctx, blink);
  drawPipCap(ctx, t);
  drawPipScarf(ctx, t);
  ctx.restore();
}

export function pipScale(y) {
  const clamped = Math.max(315, Math.min(380, y));
  return 0.82 + ((clamped - 315) / 65) * 0.38;
}

function drawPipShadow(ctx) {
  ctx.fillStyle = 'rgba(10,8,4,0.35)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPipCoat(ctx) {
  ctx.fillStyle = '#1d2f52';
  ctx.strokeStyle = '#0d1526';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-16, -42);
  ctx.quadraticCurveTo(-20, -12, -14, 0);
  ctx.lineTo(14, 0);
  ctx.quadraticCurveTo(20, -12, 16, -42);
  ctx.quadraticCurveTo(0, -50, -16, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c9962e';
  ctx.fillRect(-14, -26, 28, 4);
  ctx.fillStyle = '#1d2f52';
  ctx.fillRect(-13, -6, 7, 6);
  ctx.fillRect(6, -6, 7, 6);
  ctx.strokeStyle = '#0d1526';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-16, -34); ctx.lineTo(-26, -14);
  ctx.moveTo(16, -34); ctx.lineTo(26, -14);
  ctx.stroke();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(-26, -12, 4.5, 0, Math.PI * 2);
  ctx.arc(26, -12, 4.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawPipHead(ctx, blink) {
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(0, -58, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0d1526';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#1c1917';
  ctx.beginPath();
  ctx.ellipse(-5.5, -59, 2, 2.6 * blink, 0, 0, Math.PI * 2);
  ctx.ellipse(5.5, -59, 2, 2.6 * blink, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#a34d2d';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, -52, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.fillStyle = '#e8917a';
  ctx.beginPath();
  ctx.arc(-10, -53, 2.6, 0, Math.PI * 2);
  ctx.arc(10, -53, 2.6, 0, Math.PI * 2);
  ctx.fill();
}

function drawPipCap(ctx, t) {
  ctx.fillStyle = '#c9962e';
  ctx.strokeStyle = '#6d4c12';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-17, -64);
  ctx.quadraticCurveTo(-16, -86, 0, -86);
  ctx.quadraticCurveTo(16, -86, 17, -64);
  ctx.quadraticCurveTo(0, -70, -17, -64);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#f4d47c';
  ctx.beginPath();
  ctx.arc(0, -86, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#fff2c0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-12, -72);
  ctx.quadraticCurveTo(0, -78, 12, -72);
  ctx.stroke();
}

function drawPipScarf(ctx, t) {
  const wave = Math.sin(t / 260) * 3;
  ctx.fillStyle = '#1d7a6e';
  ctx.strokeStyle = '#0f4a44';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-8, -48);
  ctx.quadraticCurveTo(-26, -44 + wave, -34, -30 + wave);
  ctx.lineTo(-28, -26 + wave);
  ctx.quadraticCurveTo(-18, -38, -4, -42);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2aa596';
  ctx.fillRect(-12, -50, 24, 6);
}
