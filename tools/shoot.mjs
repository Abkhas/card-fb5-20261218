// Screenshot driver (Node, no browser library): serves game/ with a tiny static server, opens
// headless Chrome with a DevTools port, loads each ?shot= scene, waits until the scene says it
// is painted (window.__shotReady), and captures a real 1024x640 render into screenshots/.
// The scenes are real game states reached by the real rules (game/src/shots.js), never faked.
import { createReadStream, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';

const root = resolve(fileURLToPath(new URL('../game', import.meta.url)));
const shotsDir = resolve(fileURLToPath(new URL('../screenshots', import.meta.url)));

const SHOTS = [
  { name: '1-cover.png', query: '?shot=cover&seed=7' },
  { name: '2-title-campaign.jpg', query: '?shot=title&seed=11', jpeg: true },
  { name: '3-victory.png', query: '?shot=victory&seed=5' },
  { name: '4-defeat.png', query: '?shot=defeat&seed=3' },
];

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
};

const server = createServer((request, response) => {
  const url = new URL(request.url ?? '/', 'http://localhost');
  let pathname = decodeURIComponent(url.pathname);
  if (pathname.endsWith('/')) pathname += 'index.html';
  const file = resolve(join(root, normalize(pathname)));
  if (file !== root && !file.startsWith(root + sep)) return response.writeHead(403).end('forbidden');
  try {
    if (!statSync(file).isFile()) throw new Error('not a file');
  } catch {
    return response.writeHead(404).end('not found');
  }
  response.writeHead(200, { 'content-type': MIME[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' });
  createReadStream(file).pipe(response);
});

const chromeCandidates = [
  process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
];
const chrome = chromeCandidates.find((candidate) => candidate && existsSync(candidate));
if (!chrome) {
  console.error('No Chrome found: set CHROME to its path.');
  process.exit(1);
}

await new Promise((done) => server.listen(0, '127.0.0.1', done));
const port = server.address().port;
mkdirSync(shotsDir, { recursive: true });
const profile = join(tmpdir(), `hollow-bell-chrome-${process.pid}`);
const debugPort = 9200 + (process.pid % 500);

const child = spawn(
  chrome,
  [
    '--headless=new',
    '--disable-gpu',
    '--hide-scrollbars',
    '--force-device-scale-factor=1',
    '--window-size=1024,640',
    `--user-data-dir=${profile}`,
    `--remote-debugging-port=${debugPort}`,
    'about:blank',
  ],
  { stdio: 'ignore' },
);

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// Wait for the DevTools endpoint.
let targets = null;
for (let i = 0; i < 80 && targets === null; i += 1) {
  try {
    const answer = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
    targets = await answer.json();
  } catch {
    await sleep(100);
  }
}
if (targets === null) {
  child.kill();
  server.close();
  console.error('Chrome never opened its DevTools port.');
  process.exit(1);
}

const page = targets.find((target) => target.type === 'page');
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((done, fail) => {
  socket.onopen = done;
  socket.onerror = fail;
});
let messageId = 0;
const waiting = new Map();
socket.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id && waiting.has(message.id)) {
    waiting.get(message.id)(message);
    waiting.delete(message.id);
  }
};
function send(method, params = {}) {
  messageId += 1;
  const id = messageId;
  return new Promise((done) => {
    waiting.set(id, done);
    socket.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const answer = await send('Runtime.evaluate', { expression, returnByValue: true });
  return answer.result?.result?.value;
}

await send('Emulation.setDeviceMetricsOverride', { width: 1024, height: 640, deviceScaleFactor: 1, mobile: false });
// Windows' display scaling would otherwise make window.devicePixelRatio 1.25 or 1.5 and the
// captured page 1280x800; the shot is always the 1024x640 view.
await send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 });

for (const shot of SHOTS) {
  // A cache-buster: the same URL loaded twice could otherwise be served from Chrome's
  // memory cache and capture the previous scene.
  const url = `http://127.0.0.1:${port}/index.html${shot.query}&bust=${Date.now()}-${shot.name}`;
  await send('Page.navigate', { url });
  let ready = false;
  for (let i = 0; i < 100 && !ready; i += 1) {
    await sleep(100);
    ready = (await evaluate('Boolean(window.__shotReady)')) === true;
  }
  if (!ready) {
    await sleep(500);
    console.error(`${shot.name}: the scene never reported ready, capturing anyway`);
  }
  const capture = await send('Page.captureScreenshot', {
    format: shot.jpeg ? 'jpeg' : 'png',
    ...(shot.jpeg ? { quality: 88 } : {}),
    clip: { x: 0, y: 0, width: 1024, height: 640, scale: 1 },
  });
  const out = join(shotsDir, shot.name);
  writeFileSync(out, Buffer.from(capture.result.data, 'base64'));
  console.log(`${shot.name}  ${statSync(out).size} bytes  ${url}`);
}

socket.close();
child.kill();
server.close();
