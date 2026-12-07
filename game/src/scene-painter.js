// scene-painter.js — paints the whole shop, procedurally, every frame.
// One job: the room. Layered gradients, seeded brush noise, window light,
// dust motes, vignette, and the golden grade shift when the clock restarts.
import { createSeededRandom, makeSpeckles } from './rng.js';
import { drawGreatClock, drawWallClock, drawTideChart } from './clock-painter.js';

const WALL_SPECKS = makeSpeckles(41, 260, 1280, 390);
const FLOOR_SPECKS = makeSpeckles(97, 140, 1280, 90);
const MOTES = makeSpeckles(7, 46, 1280, 350);

function mix(a, b, t) {
  return a.map((v, i) => Math.round(v + (b[i] - v) * t));
}

function css(rgb) {
  return `rgb(${rgb[0]},${rgb[1]},${rgb[2]})`;
}

export function drawShop(ctx, state, t) {
  const g = state.golden;
  const wallTop = mix([38, 52, 84], [72, 58, 40], g);
  const wallBot = mix([24, 34, 58], [58, 40, 26], g);
  const wall = ctx.createLinearGradient(0, 0, 0, 390);
  wall.addColorStop(0, css(wallTop));
  wall.addColorStop(1, css(wallBot));
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, 1280, 390);
  drawWallTexture(ctx, g);
  drawWindow(ctx, state, t);
  drawGreatClock(ctx, state, t);
  drawWallClock(ctx, state, t);
  drawTideChart(ctx, state, t);
  drawDesk(ctx, state);
  drawWorkbench(ctx, state);
  drawDrawer(ctx, state);
  drawFloor(ctx, state, t);
  drawLightShafts(ctx, state, t);
  drawMotes(ctx, t);
  drawVignette(ctx, g);
}

function drawWallTexture(ctx, g) {
  const random = createSeededRandom(1234);
  ctx.save();
  ctx.globalAlpha = 0.10;
  for (let i = 0; i < 90; i += 1) {
    const x = random() * 1280;
    const y = random() * 300;
    ctx.fillStyle = random() > 0.5 ? '#c9962e' : '#0a1226';
    ctx.fillRect(x, y, 14 + random() * 40, 2 + random() * 3);
  }
  ctx.restore();
  ctx.save();
  WALL_SPECKS.forEach((d) => {
    ctx.globalAlpha = d.a;
    ctx.fillStyle = g > 0.5 ? '#f4d47c' : '#8fa3c8';
    ctx.fillRect(d.x, d.y, d.r, d.r);
  });
  ctx.restore();
}

function drawWindow(ctx, state, t) {
  const g = state.golden;
  const sky = ctx.createLinearGradient(990, 25, 990, 175);
  if (g > 0.5) {
    sky.addColorStop(0, '#ffd98a'); sky.addColorStop(1, '#f2a65a');
  } else {
    sky.addColorStop(0, '#7d8aa5'); sky.addColorStop(1, '#a8b4c4');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(992, 27, 216, 146);
  ctx.fillStyle = g > 0.5 ? '#e8912d' : '#5d6b7a';
  ctx.beginPath();
  ctx.arc(1150, 62, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = g > 0.5 ? '#8a5a2b' : '#3d4a5c';
  ctx.fillRect(992, 132, 216, 41);
  ctx.fillStyle = '#22303f';
  ctx.fillRect(1052, 108, 10, 24);
  ctx.fillRect(1082, 116, 16, 16);
  ctx.fillRect(1112, 104, 8, 28);
  ctx.strokeStyle = '#4a2f16';
  ctx.lineWidth = 10;
  ctx.strokeRect(987, 22, 226, 156);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(1100, 22); ctx.lineTo(1100, 178);
  ctx.moveTo(987, 100); ctx.lineTo(1213, 100);
  ctx.stroke();
  ctx.fillStyle = 'rgba(244,212,124,0.9)';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('SALTWICK HARBOUR', 1100, 196);
}




function drawDesk(ctx, state) {
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(250, 296, 220, 18);
  ctx.fillStyle = '#4a2f16';
  ctx.fillRect(258, 314, 12, 52);
  ctx.fillRect(450, 314, 12, 52);
  ctx.fillStyle = '#f6f1e3';
  ctx.save();
  ctx.translate(330, 288);
  ctx.rotate(-0.06);
  ctx.fillRect(-32, -20, 64, 40);
  ctx.strokeStyle = '#8a7a5a';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-32, -20, 64, 40);
  ctx.strokeStyle = '#3d4a5c';
  ctx.beginPath();
  ctx.moveTo(-24, -8); ctx.lineTo(24, -8);
  ctx.moveTo(-24, 0); ctx.lineTo(18, 0);
  ctx.moveTo(-24, 8); ctx.lineTo(24, 8);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = '#e8b23a';
  ctx.beginPath();
  ctx.arc(420, 292, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6f1e3';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('ORLA’S DESK — HER LETTER', 360, 336);
}

function drawWorkbench(ctx, state) {
  ctx.fillStyle = '#6d4c12';
  ctx.fillRect(950, 272, 280, 16);
  ctx.fillStyle = '#4a2f16';
  ctx.fillRect(962, 288, 14, 70);
  ctx.fillRect(1204, 288, 14, 70);
  ctx.fillStyle = '#8a8f96';
  ctx.fillRect(990, 252, 46, 20);
  ctx.fillStyle = '#c9962e';
  ctx.fillRect(1060, 258, 60, 12);
  ctx.fillStyle = '#3f6d6a';
  ctx.beginPath();
  ctx.arc(1160, 262, 12, 0, Math.PI * 2);
  ctx.fill();
  if (!state.inventory.includes('rag') && !state.flags.helpedKuku) {
    ctx.fillStyle = '#cfd4d6';
    ctx.beginPath();
    ctx.moveTo(1010, 268);
    ctx.quadraticCurveTo(1030, 256, 1050, 264);
    ctx.quadraticCurveTo(1056, 272, 1044, 276);
    ctx.quadraticCurveTo(1024, 280, 1010, 268);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#f6f1e3';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('WORKBENCH', 1090, 312);
}

function drawDrawer(ctx, state) {
  ctx.fillStyle = state.flags.drawerOpen ? '#8a5a2b' : '#5d3a1e';
  ctx.fillRect(800, 276, 120, 84);
  ctx.strokeStyle = '#c9962e';
  ctx.lineWidth = 3;
  ctx.strokeRect(800, 276, 120, 84);
  ctx.fillStyle = '#c9962e';
  ctx.beginPath();
  ctx.arc(860, 318, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f6f1e3';
  ctx.font = 'bold 12px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.flags.drawerOpen ? 'DRAWER — OPEN' : 'BRASS DRAWER', 860, 352);
}

function drawFloor(ctx, state, t) {
  const g = state.golden;
  const floor = ctx.createLinearGradient(0, 300, 0, 390);
  floor.addColorStop(0, css(mix([74, 52, 30], [96, 66, 34], g)));
  floor.addColorStop(1, css(mix([46, 32, 18], [64, 44, 22], g)));
  ctx.fillStyle = floor;
  ctx.fillRect(0, 300, 1280, 90);
  ctx.strokeStyle = 'rgba(20,12,6,0.55)';
  ctx.lineWidth = 2;
  for (let y = 322; y < 390; y += 22) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  ctx.save();
  FLOOR_SPECKS.forEach((d) => {
    ctx.globalAlpha = d.a;
    ctx.fillStyle = '#f4d47c';
    ctx.fillRect(d.x, 300 + (d.y % 88), d.r, d.r);
  });
  ctx.restore();
}

function drawLightShafts(ctx, state, t) {
  const g = state.golden;
  ctx.save();
  ctx.globalAlpha = 0.10 + g * 0.16;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.moveTo(1000, 30);
  ctx.lineTo(1120, 30);
  ctx.lineTo(940, 360);
  ctx.lineTo(820, 360);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawMotes(ctx, t) {
  ctx.save();
  MOTES.forEach((d, i) => {
    const y = (d.y + t * 0.004 * d.drift) % 350;
    ctx.globalAlpha = d.a * (0.6 + 0.4 * Math.sin(t / 700 + i));
    ctx.fillStyle = '#ffe9b0';
    ctx.beginPath();
    ctx.arc(d.x, y, d.r, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

function drawVignette(ctx, g) {
  const v = ctx.createRadialGradient(640, 195, 180, 640, 195, 720);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, `rgba(8,10,22,${0.42 - g * 0.18})`);
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, 1280, 390);
}
