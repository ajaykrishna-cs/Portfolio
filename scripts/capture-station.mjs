/**
 * Station visual QA helper (no project dependencies): captures the running app
 * at a specific scroll position (selector or fraction of total scroll), with
 * optional mouse hover/click and DOM overlay hidden.
 *
 * Usage:
 *   node scripts/capture-station.mjs <out.png> [--url=http://localhost:3000]
 *     [--at=#project-degeneric | --frac=0.42] [--align=center|bottom|top]
 *     [--mouse=x,y] [--click] [--debug] [--mobile] [--wait=3000] [--frames=70]
 */
import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import path from 'node:path';
import os from 'node:os';

const args = process.argv.slice(2);
const outFile = path.resolve(args.find((a) => !a.startsWith('--')) || 'artifacts/station.png');
const option = (name, fallback) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
};
const flag = (name) => args.includes(`--${name}`);

const baseUrl = option('url', 'http://localhost:3000');
const at = option('at', null);
const frac = option('frac', null);
const align = option('align', 'center');
const mouse = option('mouse', null);
const click = flag('click');
const debug = flag('debug');
const mobile = flag('mobile');
const wait = Number(option('wait', '2600'));
const frames = Number(option('frames', '70'));
const port = Number(option('port', '9337'));

const browserCandidates = [
  process.env.EDGE_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean);
const browserPath = browserCandidates.find((candidate) => existsSync(candidate));
if (!browserPath) throw new Error('No Edge/Chrome executable found.');

const profileDir = path.join(os.tmpdir(), `portfolio-station-${Date.now()}`);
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
    `--window-size=${mobile ? '390,844' : '1440,900'}`,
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
const raf = (n) =>
  evaluate(
    `new Promise((r) => { let i = 0; const tick = () => (++i > ${n} ? r(true) : requestAnimationFrame(tick)); requestAnimationFrame(tick); })`
  );
async function moveMouse(x, y, doClick = false) {
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, button: 'none' });
  if (doClick) {
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 });
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 });
  }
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
  const width = mobile ? 390 : 1440;
  const height = mobile ? 844 : 900;
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
    screenWidth: width,
    screenHeight: height,
  });
  if (mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 });
  await send('Page.navigate', { url: baseUrl });
  await delay(mobile ? 8000 : 9000);

  if (at || frac) {
    const scrolled = await evaluate(`(() => {
      const max = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      let y = 0;
      ${
        at
          ? `const el = document.querySelector(${JSON.stringify(at)});
      if (!el) return 'missing ${at}';
      const rect = el.getBoundingClientRect();
      y = window.scrollY + rect.top;
      if (${JSON.stringify(align)} === 'center') y += rect.height * 0.5 - window.innerHeight * 0.5;
      if (${JSON.stringify(align)} === 'bottom') y = max;`
          : `y = max * ${Number(frac)};`
      }
      window.scrollTo({ top: Math.max(0, Math.min(max, y)), behavior: 'instant' });
      return { y: window.scrollY, max };
    })()`);
    if (typeof scrolled === 'string') throw new Error(scrolled);
  }

  await delay(1200);
  await raf(frames);
  if (debug) {
    await evaluate(
      "document.querySelector('main').style.visibility = 'hidden'; document.querySelector('header')?.style.setProperty('visibility','hidden'); document.querySelector('footer')?.style.setProperty('visibility','hidden'); true"
    );
  }
  if (mouse) {
    const [mx, my] = mouse.split(',').map(Number);
    await moveMouse(mx, my, click);
    await delay(400);
    await raf(click ? 12 : 45);
    await delay(wait > 0 ? 500 : 0);
  } else {
    await delay(wait);
    await raf(20);
  }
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
