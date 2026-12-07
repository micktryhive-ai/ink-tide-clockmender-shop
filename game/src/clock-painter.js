// clock-painter.js — the three clocks of the shop: the Great Clock, the
// wall clock that houses Kuku, and the tide-chart with its moon dial.
// One job: clocks. The room itself lives in scene-painter.js.

function drawGreatClock(ctx, state, t) {
  const cx = 640;
  const running = state.flags.clockRunning;
  const glow = running ? 0.85 : 0.25 + state.golden * 0.4;
  ctx.save();
  ctx.shadowColor = '#f4d47c';
  ctx.shadowBlur = 46 * glow;
  ctx.fillStyle = '#2b1d0e';
  ctx.beginPath();
  ctx.arc(cx, 148, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#c9962e';
  ctx.beginPath();
  ctx.arc(cx, 148, 108, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6f1e3';
  ctx.beginPath();
  ctx.arc(cx, 148, 92, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#2b1d0e';
  ctx.lineWidth = 3;
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 80, 148 + Math.sin(a) * 80);
    ctx.lineTo(cx + Math.cos(a) * 88, 148 + Math.sin(a) * 88);
    ctx.stroke();
  }
  const tick = running ? t / 1000 : 0;
  const hourA = -Math.PI / 2 + 0.5 + tick * 0.02;
  const minA = -Math.PI / 2 + 2.1 + tick * 0.12;
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, 148); ctx.lineTo(cx + Math.cos(hourA) * 46, 148 + Math.sin(hourA) * 46); ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, 148); ctx.lineTo(cx + Math.cos(minA) * 72, 148 + Math.sin(minA) * 72); ctx.stroke();
  ctx.fillStyle = '#c9962e';
  ctx.beginPath(); ctx.arc(cx, 148, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(cx - 58, 246, 116, 96);
  ctx.fillStyle = '#c9962e';
  ctx.fillRect(cx - 58, 246, 116, 8);
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cx, 254);
  ctx.lineTo(cx + Math.sin(t / 500) * 18, 330);
  ctx.stroke();
  ctx.fillStyle = '#e8b23a';
  ctx.beginPath();
  ctx.arc(cx + Math.sin(t / 500) * 18, 332, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6f1e3';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(running ? 'TICKING AGAIN' : 'STOPPED AT DAWN', cx, 368);
}


function drawWallClock(ctx, state, t) {
  ctx.fillStyle = '#4a2f16';
  ctx.fillRect(78, 34, 164, 150);
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(86, 42, 148, 134);
  ctx.fillStyle = '#f6f1e3';
  ctx.beginPath();
  ctx.arc(160, 96, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(160, 96); ctx.lineTo(160, 66); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(160, 96); ctx.lineTo(182, 104); ctx.stroke();
  ctx.fillStyle = '#2b1d0e';
  ctx.fillRect(128, 150, 64, 34);
  ctx.fillStyle = '#f4d47c';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('KUKU LIVES HERE', 160, 216);
}


function drawTideChart(ctx, state, t) {
  ctx.fillStyle = '#f6f1e3';
  ctx.fillRect(792, 42, 148, 128);
  ctx.strokeStyle = '#4a2f16';
  ctx.lineWidth = 6;
  ctx.strokeRect(792, 42, 148, 128);
  ctx.fillStyle = '#1d4e5e';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('TIDE CHART', 866, 62);
  ctx.strokeStyle = '#1d4e5e';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(800, 78); ctx.quadraticCurveTo(830, 66, 866, 78); ctx.quadraticCurveTo(900, 90, 932, 78);
  ctx.stroke();
  const phases = ['new', 'half', 'full', 'half'];
  const shown = state.flags.chartSolved ? 2 : 1;
  ctx.fillStyle = '#e8b23a';
  ctx.beginPath();
  ctx.arc(866, 116, 20, 0, Math.PI * 2);
  ctx.fill();
  if (shown !== 2) {
    ctx.fillStyle = '#f6f1e3';
    ctx.beginPath();
    ctx.arc(858, 116, 18, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#1d4e5e';
  ctx.font = '12px Georgia, serif';
  ctx.fillText('moon: ' + phases[shown], 866, 156);
}

export { drawGreatClock, drawWallClock, drawTideChart };
