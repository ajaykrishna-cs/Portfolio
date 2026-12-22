/**
 * Fast hero-only visual QA helper (no project dependencies).
 * Usage: node scripts/capture-hero.mjs <output-file.png> [base-url] [--mobile] [--debug]
 */
import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import path from 'node:path';
import os from 'node:os';

const outFile = path.resolve(process.argv[2] || 'artifacts/hero.png');
const baseUrl = process.argv[3] || 'http://localhost:3000';
const mobile = process.argv.includes('--mobile');
const debug = process.argv.includes('--debug');
const port = 9336;
const edgeCandidates = [
  process.env.EDGE_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean);
const browserPath = edgeCandidates.find((candidate) => existsSync(candidate));
if (!browserPath) throw new Error('No Edge/Chrome executable found.');

const profileDir = path.join(os.tmpdir(), `portfolio-hero-${Date.now()}`);
await mkdir(path.dirname(outFile), { recursive: true });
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
      // still starting
    }
    await delay(250);
  }
  throw new Error('Timed out waiting for browser endpoint.');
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
  const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (result.exceptionDetails) throw new Error(result.exceptionDetails.exception?.description || 'eval failed');
  return result.result?.value;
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
    } else if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      consoleErrors.push(message.params.args.map((arg) => arg.value ?? arg.description ?? '').join(' '));
    }
  });
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: mobile ? 390 : 1440,
    height: mobile ? 844 : 900,
    deviceScaleFactor: 1,
    mobile,
    screenWidth: mobile ? 390 : 1440,
    screenHeight: mobile ? 844 : 900,
  });
  if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Page.navigate', { url: baseUrl });
  await delay(12000);
  // Give the camera rig extra frames to settle in software WebGL.
  await evaluate('new Promise((r) => { let n = 0; const tick = () => (++n > 90 ? r(true) : requestAnimationFrame(tick)); requestAnimationFrame(tick); })');
  if (debug) {
    await evaluate("document.querySelector('main').style.visibility = 'hidden'; document.querySelector('header')?.style.setProperty('visibility','hidden'); true");
  }
  await delay(1200);
  const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  await writeFile(outFile, Buffer.from(shot.data, 'base64'));
  console.log('captured', path.relative(process.cwd(), outFile), JSON.stringify({ consoleErrors }));
} finally {
  try {
    ws?.close();
  } catch {
    // ignore
  }
  browser.kill();
  await delay(300);
  await rm(profileDir, { recursive: true, force: true }).catch(() => {});
}
