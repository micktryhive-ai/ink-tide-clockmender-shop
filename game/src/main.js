// main.js — boot and the game loop for INK & TIDE.
// One job: wire input to the world, run the loop, and draw every frame in
// order: shop, hotspots, Kuku, Pip, dialogue, inventory, cursor, end card.
import { createGameState, isDialogueOpen, advanceDialogue, hasItem } from './game-state.js';
import { drawShop } from './scene-painter.js';
import { drawPip } from './pip-sprite.js';
import { drawKuku, kukuGreeting } from './kuku-npc.js';
import { hotspotAt, hotspotById, drawHotspotGlow } from './hotspots.js';
import { startWalk, updateWalk } from './walk-controller.js';
import { updateDialogue, drawDialogue, DIALOGUE_BAND } from './dialogue-box.js';
import { drawInventoryStrip, slotAt } from './inventory-strip.js';
import { cursorKindFor, lookCursorKind, drawCursor } from './cursor-manager.js';
import { lookAt, useHotspot, wrongUseLine } from './puzzle-rules.js';
import { ensureAudio, playClick, playTick, startSeaHum, toggleMute } from './sound-engine.js';
import { startEnding, updateEnding, drawEndCard } from './ending-sequence.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const state = createGameState();
state.startedAt = performance.now();

const params = new URLSearchParams(window.location.search);
applyShot(state, params.get('shot'));

let lastTickAt = 0;
let lastFrame = performance.now();

function toGameCoords(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * 1280,
    y: ((event.clientY - rect.top) / rect.height) * 480,
  };
}

function describeForScreenReader() {
  const items = state.inventory.join(', ') || 'nothing';
  statusEl.textContent = `Pip in the clockmender's shop. Carrying: ${items}. ${state.dialogue ? state.dialogue.speaker + ' says: ' + state.dialogue.text : ''}`;
}

canvas.addEventListener('mousemove', (event) => {
  const p = toGameCoords(event);
  state.mouse.x = p.x;
  state.mouse.y = p.y;
  state.hover = p.y < 390 ? (hotspotAt(p.x, p.y) || null)?.id || null : null;
});

canvas.addEventListener('click', (event) => {
  ensureAudio(state);
  startSeaHum(state);
  const p = toGameCoords(event);
  state.mouse.x = p.x;
  state.mouse.y = p.y;
  handleClick(p.x, p.y, false);
});

canvas.addEventListener('contextmenu', (event) => {
  event.preventDefault();
  ensureAudio(state);
  const p = toGameCoords(event);
  handleClick(p.x, p.y, true);
});

function handleClick(x, y, isLook) {
  if (state.phase === 'endcard') {
    state.phase = 'play';
    state.dialogue = null;
    return;
  }
  if (isDialogueOpen(state)) {
    advanceDialogue(state);
    playClick(state);
    describeForScreenReader();
    return;
  }
  if (y >= 390) {
    const slot = slotAt(x, y);
    if (slot >= 0 && state.inventory[slot]) {
      state.selected = state.selected === state.inventory[slot] ? null : state.inventory[slot];
      playClick(state);
    }
    return;
  }
  const hotspot = hotspotAt(x, y);
  if (isLook) {
    if (hotspot) lookAt(state, hotspot);
    else setDialogueFree('PIP', 'PIP: Floorboards, dust, and one small apprentice. Nothing to look at here — except everything.');
    return;
  }
  if (!hotspot) {
    startWalk(state, x, y);
    playTick(state);
    return;
  }
  const target = hotspotById(hotspot.id);
  if (target && Math.hypot(state.pip.x - target.walkTo.x, state.pip.y - target.walkTo.y) > 130) {
    startWalk(state, target.walkTo.x, target.walkTo.y);
  }
  if (state.selected) {
    const used = useSelectedOn(state, hotspot);
    if (used) { state.selected = null; describeForScreenReader(); return; }
  }
  const handled = useHotspot(state, hotspot);
  if (!handled && hotspot.id === 'kuku') kukuGreeting(state);
  describeForScreenReader();
}

function setDialogueFree(speaker, text) {
  state.dialogue = { speaker, text, shown: 0 };
}

function useSelectedOn(state, hotspot) {
  const item = state.selected;
  if (!item) return false;
  if (hotspot.id === 'kuku' && item === 'rag') {
    useHotspot(state, hotspot);
    return true;
  }
  if (hotspot.id === 'mechanism' && (item === 'oil' || item === 'gear')) {
    const before = state.flags.gearInstalled;
    useHotspot(state, hotspot);
    if (state.flags.gearInstalled && !before) startEnding(state);
    return true;
  }
  const funny = wrongUseLine(state, item, hotspot.id);
  if (funny) {
    state.dialogue = { speaker: 'PIP', text: funny, shown: 0 };
    return true;
  }
  return false;
}

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') {
    event.preventDefault();
    if (isDialogueOpen(state)) advanceDialogue(state);
  } else if (event.key === 'm' || event.key === 'M') {
    toggleMute(state);
  } else if (event.key === 'Escape') {
    state.selected = null;
  } else if (event.key === 'i' || event.key === 'I') {
    state.selected = state.inventory.length ? state.inventory[0] : null;
  } else if (/^[1-6]$/.test(event.key)) {
    const idx = Number(event.key) - 1;
    if (state.inventory[idx]) state.selected = state.inventory[idx];
  }
});

function frame(now) {
  const dt = Math.min(50, now - lastFrame);
  lastFrame = now;
  updateWalk(state, dt);
  updateDialogue(state, dt);
  updateEnding(state, now);
  if (state.flags.clockRunning && now - lastTickAt > 1000) {
    lastTickAt = now;
    playTick(state);
  }
  drawShop(ctx, state, now);
  drawHotspotGlow(ctx, state, now);
  drawKuku(ctx, state, now);
  drawPip(ctx, state, now);
  drawDialogue(ctx, state);
  drawInventoryStrip(ctx, state, now);
  drawEndCard(ctx, state, now);
  const hover = state.hover ? hotspotById(state.hover) : null;
  const kind = hover ? cursorKindFor(state, hover) : 'arrow';
  drawCursor(ctx, state, kind);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// Playtest hook: real input path, used by the Electron harness only.
window.__inkTide = {
  state,
  clickAt(x, y, look = false) {
    state.mouse.x = x; state.mouse.y = y;
    handleClick(x, y, look);
  },
  version: 'ink-tide-v1',
};
