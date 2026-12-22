/**
 * Local visual-QA capture helper (no project dependencies).
 * Launches headless Edge, scrolls the running app to each act station, and saves screenshots.
 *
 * Usage: node scripts/capture.mjs <output-directory> [base-url]
 */
import { spawn } from 'node:child_process';
import { mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import path from 'node:path';
import os from 'node:os';

const outputDir = path.resolve(process.argv[2] || 'artifacts');
const baseUrl = process.argv[3] || 'http://localhost:3000';
const port = 9333;
const edgeCandidates = [
  process.env.EDGE_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean);
const browserPath = edgeCandidates.find((candidate) => existsSync(candidate));
if (!browserPath) throw new Error('No Edge/Chrome executable found.');

const profileDir = path.join(os.tmpdir(), `portfolio-cdp-${Date.now()}`);
await mkdir(outputDir, { recursive: true });
await mkdir(profileDir, { recursive: true });

const browser = spawn(
  browserPath,
  [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${profileDir}`,
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-gpu-sandbox',
    '--enable-webgl',
    '--ignore-gpu-blocklist',
    '--use-angle=swiftshader',
    '--hide-scrollbars',
    '--window-size=1440,900',
    'about:blank',
  ],
  { stdio: 'ignore' }
);

async function waitForEndpoint() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json/list`);
      const pages = await res.json();
      const page = pages.find((entry) => entry.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      // Browser still starting.
    }
    await delay(250);
  }
  throw new Error('Timed out waiting for the browser debugging endpoint.');
}

let ws;
let nextId = 1;
const pending = new Map();
const consoleErrors = [];

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

async function evaluate(expression) {
  const result = await send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (result.exceptionDetails) {
    throw new Error(result.exceptionDetails.exception?.description || 'Page evaluation failed');
  }
  return result.result?.value;
}

async function settle(ms = 1800, frames = 36) {
  await delay(ms);
  // Let the damped camera rig converge even when the software rasteriser runs slowly.
  await evaluate(
    `new Promise((resolve) => { let i = 0; const tick = () => (++i > ${frames} ? resolve(true) : requestAnimationFrame(tick)); requestAnimationFrame(tick); })`
  );
  await delay(250);
}

async function scrollToSelector(selector, align = 'center') {
  await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return 'missing';
    const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const rect = el.getBoundingClientRect();
    let y = window.scrollY + rect.top;
    if (${JSON.stringify(align)} === 'center') y += rect.height * 0.5 - window.innerHeight * 0.5;
    if (${JSON.stringify(align)} === 'bottom') y = max;
    window.scrollTo({ top: Math.max(0, Math.min(max, y)), behavior: 'instant' });
    return window.scrollY;
  })()`);
}

async function moveMouse(x, y, click = false) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none' });
  if (click) {
    await send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x,
      y,
      button: 'left',
      buttons: 1,
      clickCount: 1,
    });
    await send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x,
      y,
      button: 'left',
      buttons: 0,
      clickCount: 1,
    });
  }
}

async function capture(name) {
  const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  const target = path.join(outputDir, `${name}.png`);
  const { writeFile } = await import('node:fs/promises');
  await writeFile(target, Buffer.from(result.data, 'base64'));
  console.log(`captured ${path.relative(process.cwd(), target)}`);
}

try {
  const wsUrl = await waitForEndpoint();
  ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(String(event.data));
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
    } else if (message.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(message.params.exceptionDetails?.text || 'Runtime exception');
    } else if (
      message.method === 'Runtime.consoleAPICalled' &&
      message.params.type === 'error'
    ) {
      consoleErrors.push(
        message.params.args.map((arg) => arg.value ?? arg.description ?? '').join(' ')
      );
    }
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send('Page.navigate', { url: baseUrl });
  await delay(5000);
  await moveMouse(720, 450);
  await settle(1000);
  await capture('act01-hero');

  await moveMouse(980, 330);
  await settle(600);
  await capture('act01-hero-interaction');
  await moveMouse(980, 330, true);
  await settle(650);
  await capture('act01-hero-click');

  await scrollToSelector('#transition', 'center');
  await moveMouse(720, 12);
  await settle(2200);
  await capture('act02-corridor');

  await scrollToSelector('#project-degeneric', 'center');
  await moveMouse(720, 12);
  await settle(2200);
  await capture('act03-degeneric');
  // Hover the Degeneric installation through its panel: focus, layer fan, scanner wake.
  await moveMouse(1010, 330);
  await settle(700, 22);
  await capture('act03-degeneric-interaction');

  await scrollToSelector('#project-everyday-tools', 'center');
  await moveMouse(720, 12);
  await settle(2200);
  await capture('act03-everyday-tools');
  await moveMouse(1110, 430);
  await settle(700, 22);
  await capture('act03-everyday-tools-interaction');

  await scrollToSelector('#about', 'center');
  await moveMouse(720, 12);
  await settle(2200);
  await capture('act04-atelier');

  await scrollToSelector('body', 'bottom');
  await moveMouse(720, 12);
  await settle(2200);
  await capture('act05-finale');

  if (process.env.CAPTURE_DEBUG === '1') {
    await evaluate("document.querySelector('main').style.visibility = 'hidden'; true");
    await settle(250);
    await capture('debug-finale-raw');
    await scrollToSelector('#about', 'center');
    await settle(2200);
    await capture('debug-atelier-raw');
    await evaluate("document.querySelector('main').style.visibility = ''; true");
  }

  // Mobile hero
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true,
    screenWidth: 390,
    screenHeight: 844,
  });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Page.navigate', { url: baseUrl });
  await delay(5000);
  await settle(1000);
  await capture('mobile-hero');

  console.log(JSON.stringify({ consoleErrors }, null, 2));
} finally {
  try {
    ws?.close();
  } catch {
    // Ignore close failures.
  }
  browser.kill();
  await delay(400);
  await rm(profileDir, { recursive: true, force: true }).catch(() => {});
}
