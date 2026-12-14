import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { chromium } from 'playwright';

const url = process.env.HILL_URL || 'http://127.0.0.1:8767/tutorials/ai-hill-delivery/';
const artifacts = join(dirname(dirname(fileURLToPath(import.meta.url))), 'artifacts');
await mkdir(artifacts, { recursive: true });
const browser = await chromium.launch({ headless: true });
const errors = [];
async function watch(page) {
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  page.on('response', response => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
  await page.goto(url, { waitUntil: 'networkidle' });
  assert.equal(await page.title(), '언덕 너머 배달 — AI와 첫 게임 완성하기');
}
try {
  const desktop = await browser.newPage({ viewport: { width: 1365, height: 900 } });
  await watch(desktop);
  assert.equal(await desktop.locator('.step-tab').count(), 11);
  await desktop.locator('#mode').selectOption('speed');
  await desktop.locator('#startBtn').click();
  await desktop.keyboard.down('ArrowRight');
  await desktop.waitForFunction(() => document.querySelector('#runState')?.textContent === '배달 완료', undefined, { timeout: 80000 });
  await desktop.keyboard.up('ArrowRight');
  assert.match(await desktop.locator('#best').textContent(), /초/);
  await desktop.screenshot({ path: join(artifacts, 'desktop.png'), fullPage: true });
  await desktop.locator('#startBtn').click();
  await desktop.keyboard.down('ArrowDown');
  await desktop.waitForFunction(() => document.querySelector('#runState')?.textContent === '차가 전복됐습니다', undefined, { timeout: 5000 });
  await desktop.keyboard.up('ArrowDown');
  await desktop.locator('#startBtn').click();
  await desktop.waitForFunction(() => document.querySelector('#runState')?.textContent === '주행 중');
  assert.equal(await desktop.locator('#runState').textContent(), '주행 중');
  await desktop.keyboard.press('F5');
  assert.equal(await desktop.locator('#debugPanel').isVisible(), true);
  await desktop.locator('#acceleration').evaluate(element => { element.value = '100'; element.dispatchEvent(new Event('input', { bubbles: true })); });
  await desktop.locator('#saveTuning').click();
  await desktop.reload();
  await desktop.keyboard.press('F5');
  assert.equal(await desktop.locator('#acceleration').inputValue(), '100');
  await desktop.locator('.step-tab').nth(10).click();
  await desktop.locator('#notes').fill('재현: 전복. 검사: 기울기 입력 후 실패 상태 확인.');
  await desktop.locator('#selfCheck').check();
  await desktop.reload();
  await desktop.locator('.step-tab').nth(10).click();
  assert.match(await desktop.locator('#notes').inputValue(), /전복/);
  assert.equal(await desktop.locator('#selfCheck').isChecked(), true);

  const mobileContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mobile = await mobileContext.newPage();
  await watch(mobile);
  await mobile.locator('#startBtn').click();
  await mobile.locator('[data-control="accelerate"]').scrollIntoViewIfNeeded();
  const box = await mobile.locator('[data-control="accelerate"]').boundingBox();
  assert.ok(box);
  const cdp = await mobileContext.newCDPSession(mobile);
  const point = { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [point] });
  await mobile.waitForTimeout(650);
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  assert.notEqual(await mobile.locator('#speed').textContent(), '0 px/s');
  await mobile.locator('#settingsBtn').click();
  assert.equal(await mobile.locator('#debugPanel').isVisible(), true);
  await mobile.screenshot({ path: join(artifacts, 'mobile.png'), fullPage: true });
  assert.equal(await mobile.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), true, '가로 넘침 없음');
  assert.deepEqual(errors, []);
  console.log('CLE2-39 L2 browser checks passed');
} finally {
  await browser.close();
}
