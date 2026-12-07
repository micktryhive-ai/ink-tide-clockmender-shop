// shots-electron.js — screenshots + full-route playtest for INK & TIDE.
// Run from ~/workspace/chrome-rt:
//   ./node_modules/.bin/electron --no-sandbox --disable-gpu --headless <this file>
// One window, reused. Serves repo/game on :8137, captures 1280x480 PNGs,
// then plays the whole puzzle route through the game's own click handler.
const { app, BrowserWindow } = require('electron');
const { spawn } = require('node:child_process');
const { writeFileSync } = require('node:fs');

const REPO = '/home/hatch/workspace/makefun/best-point-and-click-game-20261206-2000/repo';
const BASE = 'http://localhost:8137';
const SHOTS = [
  ['01-scene.png', '?shot=cover&seed=1'],
  ['02-dialogue.png', '?shot=dialogue&seed=1'],
  ['03-inventory.png', '?shot=inventory&seed=1'],
  ['04-ending.png', '?shot=ending&seed=1'],
];

async function waitForServer() {
  for (let i = 0; i < 40; i += 1) {
    try { const r = await fetch(BASE + '/'); if (r.ok) return true; } catch { /* retry */ }
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

app.whenReady().then(async () => {
  let server = null;
  if (!(await waitForServer())) {
    server = spawn('node', ['serve.ts', '--port', '8137'], { cwd: REPO, stdio: 'ignore', detached: true });
    if (!(await waitForServer())) { console.log('SERVER DID NOT COME UP'); app.quit(); return; }
  }
  const errors = [];
  const win = new BrowserWindow({
    width: 1280, height: 480, show: false,
    webPreferences: { offscreen: true, nodeIntegration: false, contextIsolation: true },
  });
  win.webContents.on('console-message', (e) => {
    if (e && e.level === 'error') errors.push('console error: ' + e.message);
  });
  win.webContents.on('did-fail-load', (_e, code, desc, u) => errors.push(`load failed ${code} ${desc} ${u}`));

  async function state() {
    return win.webContents.executeJavaScript(`(() => {
      const s = window.__inkTide.state;
      return { inv: [...s.inventory], sel: s.selected, flags: { ...s.flags },
        phase: s.phase, golden: s.golden,
        dlg: s.dialogue ? s.dialogue.speaker + ': ' + s.dialogue.text.slice(0, 60) : null };
    })()`);
  }
  async function click(x, y, look = false) {
    await win.webContents.executeJavaScript(`window.__inkTide.clickAt(${x}, ${y}, ${look})`);
    await sleep(120);
  }
  async function dismiss() {
    // Click the empty inventory corner until the dialogue is fully closed
    // (each line needs one click to finish typing, one more to advance).
    for (let i = 0; i < 8; i += 1) {
      const open = await win.webContents.executeJavaScript('!!window.__inkTide.state.dialogue');
      if (!open) return;
      await click(100, 460);
    }
  }

  try {
    for (const [name, query] of SHOTS) {
      await win.loadURL(BASE + '/' + query);
      await sleep(1400);
      const img = await win.webContents.capturePage();
      writeFileSync(REPO + '/screenshots/' + name, img.toPNG());
      const size = img.getSize();
      console.log(name, size.width + 'x' + size.height);
    }

    // ---- full-route playtest through the real click handler ----
    await win.loadURL(BASE + '/');
    await sleep(900);
    console.log('START', JSON.stringify(await state()));
    await click(1090, 300); // workbench: take rag
    console.log('RAG', JSON.stringify(await state()));
    await dismiss(1);
    await click(160, 175); // kuku: greeting
    console.log('KUKU1', JSON.stringify(await state()));
    await dismiss(1);
    await click(160, 175); // kuku: poke the beak -> rude
    console.log('KUKU2-RUDE', JSON.stringify(await state()));
    await dismiss(1);
    await click(520, 435); // select rag in slot 1
    await click(160, 175); // polish beak -> oil
    console.log('POLISH', JSON.stringify(await state()));
    await dismiss(2);
    await click(360, 300); // desk: read letter
    console.log('LETTER', JSON.stringify(await state()));
    await dismiss(2);
    await click(866, 100); // tide chart: full moon -> gear + key
    console.log('CHART', JSON.stringify(await state()));
    await dismiss(2);
    await click(520, 435); // select oil (slot 1)
    await click(640, 150); // mechanism: oil
    console.log('OIL', JSON.stringify(await state()));
    await dismiss(2);
    await click(520, 435); // select gear (slot 1)
    await click(640, 150); // mechanism: gear -> ending
    await sleep(2600);
    console.log('ENDING', JSON.stringify(await state()));
    await dismiss(3);
    await sleep(400);
    console.log('ENDCARD', JSON.stringify(await state()));
    const net = await win.webContents.executeJavaScript(
      `performance.getEntriesByType('resource').map(r => r.name).filter(n => !n.startsWith('http://localhost:8137')).join(',') || 'none'`);
    console.log('NON-LOCAL REQUESTS:', net);
    console.log('PAGE ERRORS:', errors.length ? errors.join(' ;; ') : 'none');
    console.log('PLAYTEST DONE');
  } catch (e) {
    console.log('FAILED:', String((e && e.stack) || e));
  } finally {
    if (server) { try { process.kill(-server.pid); } catch { /* gone */ } }
    app.quit();
  }
});
