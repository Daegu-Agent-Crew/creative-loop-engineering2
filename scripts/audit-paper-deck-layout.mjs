import { spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const target = process.argv[2];
if (!target) throw new Error('usage: node scripts/audit-paper-deck-layout.mjs <deck/index.html>');
const root = process.cwd();
const absoluteTarget = path.resolve(root, target);
if (!absoluteTarget.startsWith(`${root}${path.sep}`) || !fs.existsSync(absoluteTarget)) throw new Error('target must exist inside cwd');
const html = fs.readFileSync(absoluteTarget, 'utf8');
const expectedSlides = [...html.matchAll(/class="[^"]*\bslide\b[^"]*"/g)].length;

const mime = new Map([['.html', 'text/html; charset=utf-8'], ['.md', 'text/markdown; charset=utf-8'], ['.webp', 'image/webp'], ['.json', 'application/json; charset=utf-8']]);
const server = http.createServer((request, response) => {
  const requestPath = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).replace(/^\/+/, '');
  const filePath = path.resolve(root, requestPath);
  if (!filePath.startsWith(`${root}${path.sep}`) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    response.writeHead(404).end('not found'); return;
  }
  response.writeHead(200, {'content-type': mime.get(path.extname(filePath)) || 'application/octet-stream'});
  fs.createReadStream(filePath).pipe(response);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const port = server.address().port;
const url = `http://127.0.0.1:${port}/${path.relative(root, absoluteTarget).split(path.sep).join('/')}`;
const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'paper-deck-audit-'));
const chromium = process.env.CHROMIUM || 'chromium-browser';
const browser = spawn(chromium, ['--headless', '--no-sandbox', '--disable-gpu', '--hide-scrollbars', '--remote-debugging-port=0', `--user-data-dir=${profileDir}`, 'about:blank'], {stdio: ['ignore', 'ignore', 'pipe']});
const devtoolsUrl = await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error('Chromium DevTools timeout')), 10000);
  browser.stderr.on('data', (chunk) => { const match = chunk.toString().match(/DevTools listening on (ws:\/\/\S+)/); if (match) { clearTimeout(timer); resolve(match[1]); } });
  browser.once('exit', (code) => reject(new Error(`Chromium exited early: ${code}`)));
});
const devtoolsHttp = devtoolsUrl.replace(/^ws:/, 'http:').replace(/\/devtools\/browser\/.*$/, '');
const page = await fetch(`${devtoolsHttp}/json/new?${encodeURIComponent(url)}`, {method: 'PUT'}).then((response) => response.json());
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject; });
let sequence = 0;
const pending = new Map();
const consoleErrors = [];
const pageErrors = [];
socket.onmessage = ({data}) => {
  const message = JSON.parse(data);
  if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') consoleErrors.push(message.params.args.map((arg) => arg.value || arg.description).join(' '));
  if (message.method === 'Runtime.exceptionThrown') pageErrors.push(message.params.exceptionDetails.text);
  if (!message.id || !pending.has(message.id)) return;
  const {resolve, reject} = pending.get(message.id); pending.delete(message.id);
  if (message.error) reject(new Error(message.error.message)); else resolve(message.result);
};
const send = (method, params = {}) => new Promise((resolve, reject) => { const id = ++sequence; pending.set(id, {resolve, reject}); socket.send(JSON.stringify({id, method, params})); });
const results = [];
try {
  await send('Page.enable'); await send('Runtime.enable');
  for (const {width, height} of [{width: 390, height: 844}, {width: 1440, height: 900}]) {
    await send('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: 1, mobile: width <= 390});
    await send('Page.navigate', {url}); await new Promise((resolve) => setTimeout(resolve, 500));
    const audit = await send('Runtime.evaluate', {awaitPromise: true, returnByValue: true, expression: `(async()=>{await document.fonts.ready;const slides=[...document.querySelectorAll('.slide')];const initialCount=document.querySelector('#count')?.textContent||'';const rows=[];for(let i=0;i<slides.length;i++){show(i);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));const s=slides[i];rows.push({index:i+1,overflowPx:Math.max(0,s.scrollWidth-s.clientWidth),active:document.querySelectorAll('.slide.active').length});}return{slides:slides.length,rows,initialCount,docOverflow:Math.max(0,document.documentElement.scrollWidth-document.documentElement.clientWidth)}})()`});
    results.push({width, height, ...audit.result.value});
  }
} finally {
  socket.close(); browser.kill('SIGTERM'); server.close(); fs.rmSync(profileDir, {recursive: true, force: true, maxRetries: 5, retryDelay: 100});
}
const bad = results.filter((result) => result.slides !== expectedSlides || result.slides < 9 || result.slides > 12 || !/^01 \/ \d{2}$/.test(result.initialCount) || result.docOverflow !== 0 || result.rows.some((row) => row.overflowPx !== 0 || row.active !== 1));
if (bad.length || consoleErrors.length || pageErrors.length) { console.error(`FAIL deck layout: ${JSON.stringify({bad, consoleErrors, pageErrors})}`); process.exit(1); }
console.log(`PASS deck layout: slides=${expectedSlides} ${results.map((result) => `${result.width}x${result.height} overflow=0 active=1`).join(' | ')} console=0 page=0`);
