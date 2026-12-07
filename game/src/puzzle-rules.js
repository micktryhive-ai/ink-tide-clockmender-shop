// puzzle-rules.js — the puzzle chain, solved from the story.
// One job: decide what happens when Pip uses something on something. No
// combine-everything: each step needs the right item, the right place, and
// the right thing to have happened first. Wrong uses get a specific funny line.
import { addItem, hasItem, removeItem, setDialogue, queueDialogue } from './game-state.js';
import { kukuAfterPolish, kukuBeakLine } from './kuku-npc.js';
import { playPickup, playChime, playThud } from './sound-engine.js';

export function lookAt(state, hotspot) {
  const lines = {
    wallclock: 'PIP: The wall clock. Kuku’s front door. It hasn’t cuckooed since dawn — and the little door is shut tight.',
    kuku: 'PIP: Kuku. Brass feathers, tarnished beak, enormous opinions. He’s pretending not to see me.',
    mechanism: state.flags.clockRunning
      ? 'PIP: The Great Clock, ticking like a happy heart. Saltwick breathes again.'
      : 'PIP: The Great Clock. Its heart — the Main Gear — is missing, and the works are dry as a ship’s biscuit.',
    tidechart: state.flags.chartSolved
      ? 'PIP: The tide-chart. The moon dial sits on FULL, and the drawer below hangs open like a yawn.'
      : 'PIP: The tide-chart, with its little moon dial. Orla always said: the moon keeps the shop’s secrets.',
    window: state.flags.clockRunning
      ? 'PIP: Golden light over the harbour! The fishing boats are already turning for home.'
      : 'PIP: Grey dawn over Saltwick. The harbour bell is silent, and even the gulls look worried.',
    drawer: state.flags.drawerOpen
      ? 'PIP: The drawer, open. It smells of brass polish and old sea air.'
      : 'PIP: A brass drawer under the tide-chart. Locked, of course. Everything in this shop is locked, of course.',
    desk: 'PIP: Orla’s desk. Ink, tide-tables, and one letter in her handwriting. She never leaves letters.',
    workbench: 'PIP: The workbench. Gears, springs, and a polishing rag that has seen braver days than mine.',
  };
  setDialogue(state, 'PIP', lines[hotspot.id] || 'PIP: Hm. Just a shop thing.');
}

export function useHotspot(state, hotspot) {
  const f = state.flags;
  if (hotspot.id === 'kuku') {
    if (state.selected === 'rag') return useRagOnKuku(state);
    if (f.helpedKuku) return kukuHint(state);
    if (f.rudeToKuku) {
      setDialogue(state, 'KUKU', 'Hmph. Still tarnished. Still not talking. Polish first, Pip. *The door stays shut.*');
      return true;
    }
    if (f.kukuMet) {
      kukuBeakLine(state); // second poke at the bird: rude, and Kuku remembers
      return true;
    }
    return false; // main.js falls through to the greeting
  }
  if (hotspot.id === 'workbench') return takeRag(state);
  if (hotspot.id === 'desk') return readLetter(state);
  if (hotspot.id === 'tidechart') return useTideChart(state);
  if (hotspot.id === 'drawer') return useDrawer(state);
  if (hotspot.id === 'mechanism') return useMechanism(state);
  if (hotspot.id === 'window') {
    setDialogue(state, 'PIP', 'PIP: The harbour waits. Grey water, grey sky, one very stopped clock. No pressure, Pip. No pressure at all.');
    return true;
  }
  if (hotspot.id === 'wallclock') {
    setDialogue(state, 'PIP', 'PIP: Tick… tock… no. Nothing. The wall clock died with the Great Clock, like a small echo of it.');
    return true;
  }
  return false;
}

export function useRagOnKuku(state) {
  removeItem(state, 'rag');
  playChime(state);
  kukuAfterPolish(state);
  return true;
}

export function kukuHint(state) {
  setDialogue(state, 'KUKU', 'The tide-chart keeps the moon, little Pip. The letter knows WHICH moon. Set the dial, and mind the drawer.');
  return true;
}

function takeRag(state) {
  if (hasItem(state, 'rag') || state.flags.helpedKuku) {
    setDialogue(state, 'PIP', 'PIP: The workbench, minus one rag. Kuku’s beak won’t polish itself. Well — it can’t. It has no hands.');
    return true;
  }
  addItem(state, 'rag');
  playPickup(state);
  setDialogue(state, 'PIP', 'PIP: Polishing Rag, acquired! Soft, grey, smells of lemon oil. Somewhere, a tarnished beak is trembling.');
  return true;
}

function readLetter(state) {
  state.flags.letterRead = true;
  playPickup(state);
  setDialogue(state, 'ORLA’S LETTER', '“Pip — if the Great Clock stops, the Main Gear is where the tide-chart keeps the moon. Set it when the sea is a silver coin. — O.”');
  queueDialogue(state, 'PIP', 'PIP: “When the sea is a silver coin”… that’s a FULL moon. The tide-chart dial! Right. Right!');
  return true;
}

function useTideChart(state) {
  const f = state.flags;
  if (f.chartSolved) {
    setDialogue(state, 'PIP', 'PIP: The dial already sits on the full moon, and the drawer is open. The moon did its job.');
    return true;
  }
  if (!f.letterRead) {
    setDialogue(state, 'PIP', 'PIP: A moon dial with four little moons. New, half, full, half. But WHICH moon? I need a clue — Orla always leaves one.');
    return true;
  }
  f.chartSolved = true;
  f.drawerOpen = true;
  addItem(state, 'gear');
  addItem(state, 'key');
  playChime(state);
  setDialogue(state, 'PIP', 'PIP: Full moon… *click!* A drawer I never noticed slides open — and there it is. The Main Gear! And a small brass key!');
  queueDialogue(state, 'PIP', 'PIP: Twelve teeth, one chipped. Orla’s favourite gear. Now — the Great Clock needs oil before it eats this.');
  return true;
}

function useDrawer(state) {
  const f = state.flags;
  if (f.drawerOpen) {
    setDialogue(state, 'PIP', 'PIP: Empty now, except for brass polish and the smell of old sea air. The gear lived here all along.');
    return true;
  }
  if (hasItem(state, 'key')) {
    f.drawerOpen = true;
    f.chartSolved = true;
    addItem(state, 'gear');
    playChime(state);
    setDialogue(state, 'PIP', 'PIP: The small key fits! *click* — the drawer opens, and there’s the Main Gear, hiding under the tide-chart all along.');
    return true;
  }
  setDialogue(state, 'PIP', 'PIP: Locked. It rattles like it’s hiding something round and brassy. I need a key — a SMALL one, this drawer is dainty.');
  return true;
}

function useMechanism(state) {
  const f = state.flags;
  if (f.clockRunning) {
    setDialogue(state, 'PIP', 'PIP: Tick. Tock. Tick. Tock. Best sound in Saltwick, and I helped make it.');
    return true;
  }
  if (state.selected === 'oil' && !f.oilApplied) {
    removeItem(state, 'oil');
    f.oilApplied = true;
    playPickup(state);
    setDialogue(state, 'PIP', 'PIP: Oil in the works — thin, gold, patient. The gears sigh like they’ve been holding their breath since dawn.');
    queueDialogue(state, 'PIP', 'PIP: Now the Main Gear will slide in like it was always meant to be there.');
    return true;
  }
  if (state.selected === 'gear') {
    if (!f.oilApplied) {
      setDialogue(state, 'PIP', 'PIP: The gear fits the hole — but the works are bone dry. Shoving it in now would chew it to brass filings. Oil first!');
      return true;
    }
    removeItem(state, 'gear');
    f.gearInstalled = true;
    return false; // main.js starts the ending sequence
  }
  if (state.selected === 'rag') {
    setDialogue(state, 'PIP', 'PIP: I polish the Great Clock’s face. It gleams. It is still stopped. Shiny and stopped is still stopped.');
    return true;
  }
  if (state.selected === 'key') {
    setDialogue(state, 'PIP', 'PIP: I try the small key in the Great Clock. It fits nothing, turns nothing, and the clock judges me silently.');
    return true;
  }
  if (!f.oilApplied && !hasItem(state, 'gear')) {
    setDialogue(state, 'PIP', 'PIP: The mechanism gapes — no Main Gear, no oil. A clock with no heart and a dry throat. Poor thing.');
    return true;
  }
  if (!f.oilApplied) {
    setDialogue(state, 'PIP', 'PIP: I hold the gear up to the hole. It fits! But the works are dry as a biscuit — oil first, or I’ll ruin it.');
    return true;
  }
  setDialogue(state, 'PIP', 'PIP: Oiled and ready. The Main Gear just needs to go in. (Select the gear, then click the Great Clock.)');
  return true;
}

export function wrongUseLine(state, itemId, hotspotId) {
  const lines = {
    'oil-workbench': 'PIP: I oil the workbench. It is now the shiniest, slipperiest workbench in Saltwick. The clock remains stopped.',
    'gear-workbench': 'PIP: I set the gear on the workbench. It sits there, round and smug, doing absolutely nothing.',
    'key-workbench': 'PIP: I try the key on the workbench. The workbench declines to unlock.',
    'rag-tidechart': 'PIP: I polish the tide-chart. The moons gleam. The moon dial, however, is not a beak.',
  };
  return lines[itemId + '-' + hotspotId] || null;
}

export { playThud };
