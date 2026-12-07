// shots.js — deterministic staged states for the four screenshots.
// One job: set up real game state through the same flags the player earns,
// so every screenshot is a true render of the game, never a composite.
// ?shot=cover | dialogue | inventory | ending
import { addItem, setDialogue } from './game-state.js';

export function applyShot(state, name) {
  if (!name) return false;
  state.glowAll = false;
  if (name === 'cover') return stageCover(state);
  if (name === 'dialogue') return stageDialogue(state);
  if (name === 'inventory') return stageInventory(state);
  if (name === 'ending') return stageEnding(state);
  return false;
}

function stageCover(state) {
  state.pip.x = 470; state.pip.y = 318;
  state.pip.tx = 470; state.pip.ty = 318;
  state.pip.face = 1;
  state.mouse.x = 866; state.mouse.y = 110;
  addItem(state, 'rag');
  addItem(state, 'gear');
  state.flags.letterRead = true;
  state.glowAll = true;
  setDialogue(state, 'PIP', 'PIP: The Great Clock stopped at dawn — and Mistress Orla left me one letter, one brass bird, and a whole harbour waiting.');
  state.dialogue.shown = state.dialogue.text.length;
  return true;
}

function stageDialogue(state) {
  state.pip.x = 300; state.pip.y = 318;
  state.pip.tx = 300; state.pip.ty = 318;
  state.pip.face = 1;
  state.mouse.x = 160; state.mouse.y = 172;
  state.hover = 'kuku';
  state.flags.kukuMet = true;
  state.flags.helpedKuku = true;
  state.flags.kukuHappy = true;
  addItem(state, 'oil');
  setDialogue(state, 'KUKU', 'KUKU: Ahh, shiny! I can see my own beak again. Listen, little Pip — Orla hid the Main Gear where the tide-chart keeps the moon.');
  state.dialogue.shown = state.dialogue.text.length;
  return true;
}

function stageInventory(state) {
  state.pip.x = 480; state.pip.y = 318;
  state.pip.tx = 480; state.pip.ty = 318;
  state.pip.face = 1;
  state.mouse.x = 640; state.mouse.y = 160;
  addItem(state, 'rag');
  addItem(state, 'gear');
  addItem(state, 'key');
  addItem(state, 'oil');
  state.selected = 'gear';
  state.flags.chartSolved = true;
  state.flags.drawerOpen = true;
  state.flags.oilApplied = true;
  state.hover = 'mechanism';
  setDialogue(state, 'PIP', 'PIP: Oiled and ready. The Main Gear just needs to go in — select the gear, then click the Great Clock.');
  state.dialogue.shown = state.dialogue.text.length;
  return true;
}

function stageEnding(state) {
  state.pip.x = 470; state.pip.y = 318;
  state.pip.tx = 470; state.pip.ty = 318;
  state.pip.face = 1;
  state.mouse.x = 640; state.mouse.y = 160;
  state.flags.clockRunning = true;
  state.flags.gearInstalled = true;
  state.flags.oilApplied = true;
  state.flags.chartSolved = true;
  state.flags.drawerOpen = true;
  state.flags.letterRead = true;
  state.flags.helpedKuku = true;
  state.flags.kukuHappy = true;
  state.golden = 1;
  state.phase = 'ending';
  state.endingAt = performance.now() - 2500;
  addItem(state, 'key');
  setDialogue(state, 'PIP', 'PIP: TICK. TOCK. TICK. TOCK! It’s alive! The Great Clock is ALIVE — and the whole harbour just turned to gold!');
  state.dialogue.shown = state.dialogue.text.length;
  return true;
}
