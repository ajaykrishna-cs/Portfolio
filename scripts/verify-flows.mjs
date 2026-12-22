/**
 * Local behaviour-QA helper (no project dependencies).
 * Checks scroll reversibility, reduced-motion rendering, WebGL fallback, and
 * outbound links against the running app.
 *
 * Usage: node scripts/verify-flows.mjs <output-directory> [base-url]
 */
import { spawn } from 'node:child_process';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { setTimeout as delay } from 'node:timers/promises';
import path from 'node:path';
import os from 'node:os';

const outputDir = path.resolve(process.argv[2] || 'artifacts/flows');
const baseUrl = process.argv[3] || 'http://localhost:3000';
const port = 9334;
const browserCandidates = [
  process.env.EDGE_PATH,
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
].filter(Boolean);
const browserPath = browserCandidates.find((candidate) => existsSync(candidate));
if (!browserPath) throw new Error('No Edge/Chrome executable found.');

const profileDir = path.join(os.tmpdir(), `portfolio-flows-${Date.now()}`);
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

async function settle(ms = 1800) {
  await delay(ms);
  await evaluate(
    'new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))'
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
    if (${JSON.stringify(align)} === 'top') y = 0;
    window.scrollTo({ top: Math.max(0, Math.min(max, y)), behavior: 'instant' });
    return window.scrollY;
  })()`);
}

async function capture(name) {
  const result = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  const target = path.join(outputDir, `${name}.png`);
  await writeFile(target, Buffer.from(result.data, 'base64'));
  console.log(`captured ${path.relative(process.cwd(), target)}`);
}

async function navigate(url) {
  await send('Page.navigate', { url });
  await delay(5000);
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

  // 1. Normal mode: outbound links, scroll to the finale, then back to the hero.
  await navigate(baseUrl);
  const links = await evaluate(`Array.from(document.querySelectorAll('a[href]')).map((a) => ({
    href: a.getAttribute('href'),
    target: a.getAttribute('target') || '',
    rel: a.getAttribute('rel') || '',
  })).filter((entry) => entry.href && (entry.href.startsWith('http') || entry.href.startsWith('mailto:')))`);
  await scrollToSelector('body', 'bottom');
  await settle(2400);
  const bottomProgress = await evaluate(
    'Array.from(document.querySelectorAll("a[href=\\"#transition\\"]")).length'
  );
  await scrollToSelector('body', 'top');
  await settle(2400);
  await capture('hero-after-reverse');
  const scrollYAfterReverse = await evaluate('window.scrollY');

  // 2. Reduced motion: same station should render without entrance animation.
  await send('Emulation.setEmulatedMedia', {
    features: [{ name: 'prefers-reduced-motion', value: 'reduce' }],
  });
  await navigate(baseUrl);
  const reducedMotion = await evaluate(
    'window.matchMedia("(prefers-reduced-motion: reduce)").matches'
  );
  await settle(800);
  await capture('reduced-hero');
  await scrollToSelector('#project-degeneric', 'center');
  await settle(1800);
  await capture('reduced-degeneric');

  // 3. WebGL fallback: make canvas contexts unavailable before app scripts run.
  await send('Emulation.setEmulatedMedia', { features: [] });
  await send('Page.addScriptToEvaluateOnNewDocument', {
    source: `(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext = function (type, ...rest) {
        if (String(type).includes('webgl')) return null;
        return original.call(this, type, ...rest);
      };
    })();`,
  });
  await navigate(baseUrl);
  await settle(1200);
  const fallback = await evaluate(`({
    canvases: document.querySelectorAll('canvas').length,
    hasFallback: Boolean(document.querySelector('.fallback-orbit-slow, .fallback-orbit-reverse')),
    hasHeadline: Boolean(document.querySelector('h1')),
  })`);
  await capture('webgl-fallback');

  const externalLinks = links
    .filter((entry) => entry.href.startsWith('http'))
    .map((entry) => entry.href);
  const summary = {
    scrollYAfterReverse,
    bottomProgress,
    reducedMotion,
    fallback,
    externalLinks: [...new Set(externalLinks)],
    consoleErrors,
  };
  await writeFile(
    path.join(outputDir, 'summary.json'),
    JSON.stringify(summary, null, 2)
  );
  console.log(JSON.stringify(summary, null, 2));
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
