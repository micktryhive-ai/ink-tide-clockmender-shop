// shots-electron.js — v3 screenshots + full-route walkthroughs for INK & TIDE.
// Run from ~/workspace/chrome-rt:
//   ./node_modules/.bin/electron --no-sandbox --disable-gpu --headless <this file>
// One window, reused. Serves repo/game on :8137. Plays the REAL route with
// real clicks through window.__inkTide (no state injection, no ?shot= staging)
// and captures the 4 chapter shots at the right story moments. Then proves
// all four endings (golden / kind / neutral / rude) from fresh loads.
const { app, BrowserWindow } = require('electron');
const { spawn } = require('node:child_process');
const { writeFileSync } = require('node:fs');

const REPO = '/home/hatch/workspace/makefun/best-point-and-click-game-20261206-2000/repo';
const BASE = 'http://localhost:8137';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForServer() {
  for (let i = 0; i < 40; i += 1) {
    try { const r = await fetch(BASE + '/'); if (r.ok) return true; } catch { /* retry */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

app.whenReady().then(async () => {
  let server = null;
  if (!(await waitForServer())) {
    server = spawn('node', ['serve.ts', '--port', '8137'], { cwd: REPO, stdio: 'ignore', detached: true });
    if (!(await waitForServer())) { console.log('SERVER DID NOT COME UP'); app.quit(); return; }
  }
  const errors = [];
  const win = new BrowserWindow({
    width: 1280, height: 800, show: false,
    webPreferences: { offscreen: true, nodeIntegration: false, contextIsolation: true },
  });
  win.webContents.on('console-message', (e) => {
    if (e && e.level === 'error') errors.push('console error: ' + e.message);
  });
  win.webContents.on('did-fail-load', (_e, code, desc, u) => errors.push(`load failed ${code} ${desc} ${u}`));

  const js = (expr) => win.webContents.executeJavaScript(expr);
  async function snap() {
    return js(`(() => { const s = window.__inkTide.state; return {
      loc: s.location, hour: s.hour, chapter: s.chapter, tracker: s.tracker,
      beats: s.beats, favour: s.favour, memory: s.memory,
      inv: s.inventory.map(i => i.id + ':' + i.state), sel: s.selected,
      ending: s.ending, pip: { x: Math.round(s.pip.x), y: Math.round(s.pip.y), walking: s.pip.walking },
      bubble: window.__inkTide.bubbleActive,
      cog: s.cog.angles.join(','), cogSolved: s.cog.solved,
      bell: s.bell.progress, bellSolved: s.bell.solved, dial: s.dial.hour,
      clues: s.notebook.clues.map(c => c.id) }; })()`);
  }
  async function waitIdle(timeoutMs) {
    const t0 = Date.now();
    for (;;) {
      const w = await js('window.__inkTide.state.pip.walking');
      if (!w) return true;
      if (Date.now() - t0 > (timeoutMs || 12000)) return false;
      await sleep(120);
    }
  }
  async function dismissAll() {
    for (let i = 0; i < 12; i += 1) {
      const open = await js('window.__inkTide.bubbleActive');
      if (!open) return;
      await js('window.__inkTide.clickAt(640, 690, false)');
      await sleep(220);
    }
  }
  async function click(x, y, look) {
    await js(`window.__inkTide.clickAt(${x}, ${y}, ${!!look})`);
    await sleep(250);
    const ok = await waitIdle();
    await sleep(300);
    await dismissAll();
    if (!ok) console.log('WALK TIMEOUT after click', x, y);
  }
  // Click without dismissing the bubble (for screenshot moments).
  async function clickKeep(x, y) {
    await js(`window.__inkTide.clickAt(${x}, ${y}, false)`);
    await sleep(250);
    await waitIdle();
    await sleep(2800); // let the typewriter finish
  }
  async function selectSlot(i) {
    await js(`window.__inkTide.clickAt(${107 + i * 213}, 758, false)`);
    await sleep(200);
  }
  async function shot(name) {
    const img = await win.webContents.capturePage();
    writeFileSync(REPO + '/screenshots/' + name, img.toPNG());
    const sz = img.getSize();
    console.log('SHOT', name, sz.width + 'x' + sz.height);
  }
  async function freshLoad() {
    await win.loadURL(BASE + '/');
    for (let i = 0; i < 40; i += 1) {
      if (await js('window.__inkTide && window.__inkTide.ready')) break;
      await sleep(200);
    }
    await sleep(1200);
    console.log('LOAD ms:', await js('Math.round(window.__inkTide.loadMs)'));
  }
  const P = {
    workbench: [1060, 505], kuku: [295, 200], beak: [326, 178], letter: [845, 379],
    hands: [210, 330], dial: [665, 545], constellation: [540, 230],
    mechanism: [210, 515], starter: [378, 540], exitSquare: [1240, 430],
    tile: [1040, 600], fountain: [560, 400], towerDoor: [1240, 430],
    stall: [250, 470], exitShop: [40, 430], exitTower: [40, 430],
    lever: [1115, 500], tamsinBench: [480, 510], tamsinLamp: [730, 370],
    gears: [[420, 330], [560, 300], [690, 340], [830, 300], [950, 350]],
    bells: [[380, 190], [540, 200], [700, 190], [860, 200]],
  };
  async function polishKuku(keepBubble) {
    await click(...P.workbench);            // take rag
    await click(...P.kuku);                 // greet (+1 kind)
    await selectSlot(0);
    if (keepBubble) await clickKeep(...P.kuku); // polish, bubble stays for the shot
    else await click(...P.kuku);            // polish (+1 kind, oil)
  }
  async function openDrawer() {
    await click(...P.letter);               // ordinary text
    await click(...P.hands);                // -> DUSK
    await click(...P.letter);               // hidden ink
    await click(...P.dial);                 // -> NOON, drawer opens (gear+key)
  }
  async function toHour(target) {
    for (let i = 0; i < 4; i += 1) {
      const s = await snap();
      if (s.hour === target) return;
      await click(...P.hands);
    }
  }
  async function constellation() {
    await toHour('MIDNIGHT');
    await click(...P.constellation);         // bell code, Kuku helped +1
  }
  async function towerUnlock() {
    await selectSlot(0);                     // rag
    await click(...P.fountain);              // damp rag
    await selectSlot(0);                     // damp rag
    await js(`window.__inkTide.clickAt(747, 758, false)`); // click key slot -> combine
    await sleep(250); await dismissAll();
    await selectSlot(3);                     // clean key
    await click(...P.towerDoor);             // unlock + enter tower
    const s = await snap();
    console.log('TOWER-UNLOCK', s.loc === 'tower' && s.beats.towerUnlocked ? 'PASS' : 'FAIL', JSON.stringify({ loc: s.loc, key: s.inv.find(i => i.startsWith('key:')), towerUnlocked: s.beats.towerUnlocked }));
  }
  async function solveCogs() {
    const need = [6, 2, 5, 1, 6];           // start [2,0,3,1,2] -> target [0,2,0,2,0]
    for (let g = 0; g < 5; g += 1) {
      for (let n = 0; n < need[g]; n += 1) await click(...P.gears[g]);
    }
  }
  async function ringBells() {
    for (const n of [3, 1, 4, 2]) await click(...P.bells[n - 1]);
  }
  async function polishGearAndRestart() {
    await selectSlot(1);                     // oil
    await js(`window.__inkTide.clickAt(107, 758, false)`); // click rag slot -> oily
    await sleep(250); await dismissAll();
    await selectSlot(0);                     // oily rag
    await js(`window.__inkTide.clickAt(533, 758, false)`); // click gear slot -> polished
    await sleep(250); await dismissAll();
    await selectSlot(2);                     // polished gear
    await click(...P.mechanism);             // install
    await click(...P.starter);               // restart -> ending
    await sleep(1200);
  }

  try {
    // ================= GOLDEN (captures all 4 shots) =================
    await freshLoad();
    await polishKuku(true);
    await shot('01-cover.png');              // inventory [rag, oil], tracker 1/4, NOON
    await dismissAll();
    console.log('COVER', JSON.stringify(await snap()));
    await openDrawer();
    await constellation();
    await clickKeep(...P.constellation);     // re-read the stars, bubble shows the code
    await shot('02-midnight.png');           // MIDNIGHT, constellation, tracker 2/4
    await dismissAll();
    console.log('MIDNIGHT', JSON.stringify(await snap()));
    await toHour('NOON');
    await click(...P.exitSquare);            // square
    await click(...P.tile);                  // drawings
    await towerUnlock();
    await solveCogs();                       // tracker 3/4
    await click(...P.lever);                 // -> DUSK, Pip at lever
    await shot('03-machine.png');            // DUSK tower, cogs glowing, tracker 3/4
    console.log('MACHINE', JSON.stringify(await snap()));
    await ringBells();
    await click(...P.exitTower);             // square, DUSK
    await click(...P.stall);                 // lost letter
    await click(...P.tamsinBench);           // return letter (+1 tamsin)
    await click(...P.towerDoor);             // tower
    await click(...P.lever);                 // -> MIDNIGHT
    await click(...P.exitTower);             // square, MIDNIGHT
    await click(...P.tamsinLamp);            // midnight talk (+1 helped)
    await click(...P.exitShop);              // shop
    await polishGearAndRestart();
    await shot('04-gold.png');               // DAWN restart, end card, tracker 4/4
    console.log('GOLDEN', JSON.stringify(await snap()));

    // ================= KIND =================
    await freshLoad();
    await polishKuku(false);
    await openDrawer();
    await constellation();
    await toHour('NOON');
    await click(...P.exitSquare);
    await click(...P.tile);
    await towerUnlock();
    await solveCogs();
    await click(...P.lever);                 // -> DUSK (stall needs dusk)
    await ringBells();
    await click(...P.exitTower);
    await click(...P.stall);
    await click(...P.tamsinBench);           // return letter (+1) — no midnight talk
    await click(...P.exitShop);
    await polishGearAndRestart();
    console.log('KIND', JSON.stringify(await snap()));

    // ================= NEUTRAL =================
    await freshLoad();
    await polishKuku(false);
    await openDrawer();
    await constellation();
    await toHour('NOON');
    await click(...P.exitSquare);
    await click(...P.tile);
    await towerUnlock();
    await solveCogs();
    await ringBells();
    await click(...P.exitTower);
    await click(...P.exitShop);              // no letter, no Tamsin
    await polishGearAndRestart();
    console.log('NEUTRAL', JSON.stringify(await snap()));

    // ================= RUDE =================
    await freshLoad();
    await click(...P.beak);                  // rude 1
    await click(...P.beak);                  // rude 2
    await polishKuku(false);                 // kind +1 (favour -1), oil
    await openDrawer();
    await click(...P.exitSquare);            // DUSK (hands left it at DUSK after ink)
    await click(...P.tamsinBench);           // DUSK choice: lie
    await js('window.__inkTide.clickAt(640, 690, false)'); // finish typing
    await sleep(400);
    await js('window.__inkTide.clickAt(120, 576, false)'); // "Yes, here it is!"
    await sleep(400); await dismissAll();
    await click(...P.exitShop);              // back to shop for the hands
    await constellation();
    await toHour('NOON');
    await click(...P.exitSquare);
    await click(...P.tile);
    await towerUnlock();
    await solveCogs();
    await ringBells();
    await click(...P.exitTower);
    await click(...P.exitShop);
    await polishGearAndRestart();
    console.log('RUDE', JSON.stringify(await snap()));

    const net = await js(
      `performance.getEntriesByType('resource').map(r => r.name).filter(n => !n.startsWith('http://localhost:8137')).join(',') || 'none'`);
    console.log('NON-LOCAL REQUESTS:', net);
    console.log('PAGE ERRORS:', errors.length ? errors.join(' ;; ') : 'none');
    console.log('WALKTHROUGHS DONE');
  } catch (e) {
    console.log('FAILED:', String((e && e.stack) || e));
  } finally {
    if (server) { try { process.kill(-server.pid); } catch { /* gone */ } }
    app.quit();
  }
});
