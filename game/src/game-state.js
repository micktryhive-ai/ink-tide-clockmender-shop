// game-state.js — the single source of truth: flags, NPC memory, items.
// One job: hold what happened (never how it looks). Every module reads this
// object and nobody else keeps a second copy of a flag.
export function createGameState() {
  return {
    startedAt: 0,
    muted: false,
    phase: 'play', // play | ending | endcard
    endingAt: 0,
    golden: 0, // 0 = grey dawn, 1 = warm gold after the restart
    pip: { x: 640, y: 352, tx: 640, ty: 352, walking: false, face: -1, bob: 0, blink: 0 },
    mouse: { x: 640, y: 200, down: false },
    hover: null, // hotspot id under the cursor, or null
    glowAll: false, // cover-shot staging: light the three hero hotspots
    flags: {
      rudeToKuku: false,
      helpedKuku: false,
      kukuHappy: false,
      kukuMet: false,
      letterRead: false,
      chartSolved: false,
      drawerOpen: false,
      hasOil: false,
      oilApplied: false,
      gearInstalled: false,
      clockRunning: false,
    },
    inventory: [], // item ids, max 6 slots
    selected: null, // selected item id, or null
    dialogue: null, // { speaker, text, shown } or null
    dialogueQueue: [],
    verb: 'walk', // what a plain click does right now
    lastWrong: '',
  };
}

export function hasItem(state, id) {
  return state.inventory.includes(id);
}

export function addItem(state, id) {
  if (state.inventory.includes(id)) return false;
  if (state.inventory.length >= 6) return false;
  state.inventory.push(id);
  return true;
}

export function removeItem(state, id) {
  const at = state.inventory.indexOf(id);
  if (at === -1) return false;
  state.inventory.splice(at, 1);
  if (state.selected === id) state.selected = null;
  return true;
}

export function setDialogue(state, speaker, text) {
  state.dialogue = { speaker, text, shown: 0 };
}

export function queueDialogue(state, speaker, text) {
  state.dialogueQueue.push({ speaker, text });
}

export function advanceDialogue(state) {
  if (!state.dialogue) return false;
  if (state.dialogue.shown < state.dialogue.text.length) {
    state.dialogue.shown = state.dialogue.text.length;
    return true;
  }
  const next = state.dialogueQueue.shift();
  state.dialogue = next ? { speaker: next.speaker, text: next.text, shown: 0 } : null;
  return true;
}

export function isDialogueOpen(state) {
  return state.dialogue !== null;
}
