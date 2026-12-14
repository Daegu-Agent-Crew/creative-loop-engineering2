import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const target = process.argv[2];
if (!target) throw new Error('usage: node scripts/audit-paper-comic-layout.mjs <comic.html>');

const root = process.cwd();
const absoluteTarget = path.resolve(root, target);
if (!absoluteTarget.startsWith(`${root}${path.sep}`) || !fs.existsSync(absoluteTarget)) throw new Error('target must exist inside cwd');
const comicHtml = fs.readFileSync(absoluteTarget, 'utf8');
const panelDataRef = comicHtml.match(/<meta name="panel-data" content="([^"]+)">/)?.[1] || 'panels.json';
const panelData = JSON.parse(fs.readFileSync(path.resolve(path.dirname(absoluteTarget), panelDataRef), 'utf8'));
const protectedByPanel = Object.fromEntries(panelData.panels.map((panel) => [panel.id, panel.protectedBoxes]));

const mime = new Map([
  ['.html', 'text/html; charset=utf-8'], ['.json', 'application/json; charset=utf-8'],
  ['.webp', 'image/webp'], ['.png', 'image/png'], ['.jpg', 'image/jpeg'], ['.svg', 'image/svg+xml']
]);
const server = http.createServer((request, response) => {
  const requestPath = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).replace(/^\/+/, '');
  const filePath = path.resolve(root, requestPath);
  if (!filePath.startsWith(`${root}${path.sep}`) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    response.writeHead(404).end('not found');
    return;
  }
  response.writeHead(200, { 'content-type': mime.get(path.extname(filePath)) || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(response);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/${path.relative(root, absoluteTarget).split(path.sep).join('/')}`;

const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'paper-comic-audit-'));
const chromium = process.env.CHROMIUM || 'chromium-browser';
const browser = spawn(chromium, [
  '--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars',
  '--remote-debugging-port=0', `--user-data-dir=${profileDir}`, 'about:blank'
], { stdio: ['ignore', 'ignore', 'pipe'] });

const devtoolsUrl = await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('Chromium DevTools timeout')), 10000);
  browser.stderr.on('data', (chunk) => {
    const match = chunk.toString().match(/DevTools listening on (ws:\/\/\S+)/);
    if (match) { clearTimeout(timer); resolve(match[1]); }
  });
  browser.once('exit', (code) => reject(new Error(`Chromium exited early: ${code}`)));
});
const devtoolsHttp = devtoolsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '');
const page = await fetch(`${devtoolsHttp}/json/new?${encodeURIComponent(url)}`, { method: 'PUT' }).then((response) => response.json());
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });

let sequence = 0;
const pending = new Map();
const consoleErrors = [];
const pageErrors = [];
socket.onmessage = ({ data }) => {
  const message = JSON.parse(data);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') consoleErrors.push(message.params.args.map((arg) => arg.value || arg.description).join(' '));
  if (message.method === 'Runtime.exceptionThrown') pageErrors.push(message.params.exceptionDetails.text);
  if (!message.id || !pending.has(message.id)) return;
  const { resolve, reject } = pending.get(message.id);
  pending.delete(message.id);
  if (message.error) reject(new Error(message.error.message)); else resolve(message.result);
};
const send = (method, params = {}) => new Promise((resolve, reject) => {
  const id = ++sequence;
  pending.set(id, { resolve, reject });
  socket.send(JSON.stringify({ id, method, params }));
});

const viewports = [
  { width: 360, height: 844 },
  { width: 390, height: 844 },
  { width: 768, height: 844 },
  { width: 1440, height: 900 }
];
const results = [];
try {
  await send('Page.enable');
  await send('Runtime.enable');
  for (const viewport of viewports) {
    const { width, height } = viewport;
    await send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile: width <= 390 });
    await send('Page.navigate', { url });
    await new Promise((resolve) => setTimeout(resolve, 700));
    const audit = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        await document.fonts.ready;
        const panels = [...document.querySelectorAll('.panel')];
        const bubbles = [...document.querySelectorAll('.speech')];
        const insideArt = bubbles.every((bubble) => {
          const art = bubble.closest('.art').getBoundingClientRect();
          const box = bubble.getBoundingClientRect();
          return box.left >= art.left - 1 && box.right <= art.right + 1 && box.top >= art.top - 1 && box.bottom <= art.bottom + 1;
        });
        const protectedByPanel = ${JSON.stringify(protectedByPanel)};
        const overlaps = (a, b) => a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
        const protectedHits = bubbles.flatMap((bubble) => {
          const art = bubble.closest('.art').getBoundingClientRect();
          const box = bubble.getBoundingClientRect();
          const actual = {
            x: (box.left - art.left) / art.width * 100,
            y: (box.top - art.top) / art.height * 100,
            width: box.width / art.width * 100,
            height: box.height / art.height * 100
          };
          const id = bubble.closest('.panel').dataset.panelId;
          return (protectedByPanel[id] || []).some((protectedBox) => overlaps(actual, protectedBox)) ? [id] : [];
        });
        return {
          panels: panels.length,
          bubbles: bubbles.length,
          imagesReady: [...document.images].every((image) => image.complete && image.naturalWidth > 0),
          overflowPx: Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
          minBubbleFont: Math.min(...bubbles.map((bubble) => parseFloat(getComputedStyle(bubble).fontSize))),
          insideArt,
          protectedClear: protectedHits.length === 0,
          protectedHits
        };
      })()`
    });
    results.push({ width, height, ...audit.result.value });
  }
} finally {
  socket.close();
  browser.kill('SIGTERM');
  server.close();
  fs.rmSync(profileDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}

const bad = results.filter((result) =>
  result.panels !== 6 || result.bubbles !== 6 || !result.imagesReady || result.overflowPx !== 0 || result.minBubbleFont < 16 || !result.insideArt || !result.protectedClear
);
if (bad.length || consoleErrors.length || pageErrors.length) {
  console.error(`FAIL layout: ${JSON.stringify({ bad, consoleErrors, pageErrors })}`);
  process.exit(1);
}
console.log(`PASS layout: ${results.map((result) => `${result.width}x${result.height} overflow=${result.overflowPx} font=${result.minBubbleFont} inside=${result.insideArt} protected=${result.protectedClear}`).join(' | ')} console=0 page=0`);
