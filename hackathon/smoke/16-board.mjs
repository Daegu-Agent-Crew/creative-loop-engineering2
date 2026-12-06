// 출품작 16 라운드 현황판 — 실브라우저 검사: 새로고침 복원(IndexedDB) + localStorage 폴백
// 3시나리오: ①기본값 복원 ②상태 변경→새로고침→같은 상태 ③IndexedDB 차단→폴백에서도 같은 복원
import { chromium } from 'playwright';
const DEF_BASE = 'https://daegu-agent-crew.github.io/creative-loop-engineering2/hackathon/';
const CARDS = 8; // R1 2 + R2 3 + R3 1 + R4 2
const cards = page => page.$$eval('#board .card', els => els.map(e => e.getAttribute('data-k') + '=' + e.querySelector('.st').textContent.trim()));
const ready = page => page.waitForFunction(() => document.querySelectorAll('#board .card').length === 8, null, { timeout: 15000 });
const flush = page => page.evaluate(() => (window.__boardFlush ? window.__boardFlush() : null));
const stateOf = (list, key) => { const row = list.find(x => x.startsWith(key + '=')); return row ? row.slice(key.length + 1) : '(없음)'; };

export async function check16({ browser, BASE, fail, watch }) {
  const base = BASE || process.env.BASE || DEF_BASE;
  const url = base + '16-round-board/';
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  if (watch) watch(page);

  await page.goto(base, { waitUntil: 'networkidle' });
  if (!(await page.locator('a[href="16-round-board/"]').count())) fail('허브에 라운드 현황판(16) 링크 없음');

  // ① 첫 방문: 기본값(ST0)이 화면에 복원된다 — 전부 미제출로 보이면 실패
  await page.goto(url, { waitUntil: 'networkidle' });
  await ready(page);
  const backend = await page.evaluate(() => window.__boardBackend);
  const first = await cards(page);
  const ack = first.filter(x => x.endsWith('=ACK✓')).length;
  const none = first.filter(x => x.endsWith('=미제출')).length;
  console.log(`16 ①: backend=${backend} cards=${first.length} ACK=${ack} 미제출=${none}`);
  if (first.length !== CARDS) fail(`16 ① 카드 수 이상: ${first.length} (기대 ${CARDS})`);
  if (ack !== 6 || none !== 2) fail(`16 ① 기본값 복원 이상: ACK=${ack} 미제출=${none} (기대 ACK=6 미제출=2)`);
  if (backend !== 'idb') fail(`16 ① 백엔드가 IndexedDB가 아님: ${backend}`);
  await page.screenshot({ path: 'shot-16-board.png', fullPage: true });

  // ② 상태 변경 → 새로고침 → 같은 상태
  const pick = 'R2:대구루2 캐리 탐사기'; // 기본 미제출 → 클릭하면 제출
  await page.click(`#board .card[data-k="${pick}"]`);
  await flush(page);
  const changed = await cards(page);
  if (stateOf(changed, pick) !== '제출') fail(`16 ② 토글 미적용: ${pick}=${stateOf(changed, pick)}`);
  await page.reload({ waitUntil: 'networkidle' });
  await ready(page);
  const after = await cards(page);
  console.log(`16 ②: 변경=${stateOf(changed, pick)} · 새로고침 뒤=${stateOf(after, pick)}`);
  if (after.join('|') !== changed.join('|')) fail(`16 ② 새로고침 뒤 상태 불일치: ${after.join(' | ')}`);
  if ((await page.evaluate(() => window.__boardBackend)) !== 'idb') fail('16 ② 새로고침 뒤 백엔드가 IndexedDB가 아님');

  // ②-1 초기화 → 새로고침 → 기본값으로 돌아옴 (저장소와 화면이 어긋나지 않는지)
  await page.click('button.gray');
  await flush(page);
  await page.reload({ waitUntil: 'networkidle' });
  await ready(page);
  const resetCards = await cards(page);
  const resetAck = resetCards.filter(x => x.endsWith('=ACK✓')).length;
  console.log(`16 ②-1: 초기화 뒤 새로고침 ACK=${resetAck} ${pick}=${stateOf(resetCards, pick)}`);
  if (resetAck !== 6 || stateOf(resetCards, pick) !== '미제출') fail(`16 ②-1 초기화가 저장소까지 반영되지 않음: ACK=${resetAck} ${pick}=${stateOf(resetCards, pick)}`);

  // ③ IndexedDB 차단 → localStorage 폴백도 같은 복원 시나리오를 통과해야 한다
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const fb = await ctx.newPage();
  if (watch) watch(fb);
  await fb.addInitScript(() => {
    try { Object.defineProperty(window, 'indexedDB', { configurable: true, get() { throw new DOMException('IndexedDB 차단', 'SecurityError'); } }); } catch (e) {}
  });
  await fb.goto(url, { waitUntil: 'networkidle' });
  await ready(fb);
  const fbBackend = await fb.evaluate(() => window.__boardBackend);
  const dbst = ((await fb.textContent('#dbst')) || '').trim();
  if (!dbst.includes('폴백')) fail(`16 ③ 폴백 표시 없음: ${dbst}`);
  if (fbBackend !== 'local') fail(`16 ③ IndexedDB 차단 시 폴백 미전환: ${fbBackend}`);
  const fbFirst = await cards(fb);
  if (fbFirst.filter(x => x.endsWith('=ACK✓')).length !== 6) fail('16 ③ 폴백 첫 방문 기본값 복원 이상: ' + fbFirst.join(' | '));
  const pick2 = 'R3:대구루2 펀딩 지형도'; // 기본 ACK → 클릭하면 미제출
  await fb.click(`#board .card[data-k="${pick2}"]`);
  await flush(fb);
  const fbChanged = await cards(fb);
  if (stateOf(fbChanged, pick2) !== '미제출') fail(`16 ③ 폴백 토글 미적용: ${pick2}=${stateOf(fbChanged, pick2)}`);
  await fb.reload({ waitUntil: 'networkidle' });
  await ready(fb);
  const fbAfter = await cards(fb);
  console.log(`16 ③: backend=${fbBackend}(${dbst}) 변경=${stateOf(fbChanged, pick2)} · 새로고침 뒤=${stateOf(fbAfter, pick2)}`);
  if (fbAfter.join('|') !== fbChanged.join('|')) fail(`16 ③ 폴백 새로고침 뒤 상태 불일치: ${fbAfter.join(' | ')}`);
  await fb.screenshot({ path: 'shot-16-board-fallback.png', fullPage: true });
  await ctx.close();
  await page.close();
}

// 단독 실행: BASE=http://localhost:8000/hackathon/ node hackathon/smoke/16-board.mjs
if (process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('16-board.mjs')) {
  const errors = [];
  const watch = p => {
    p.on('pageerror', e => errors.push('pageerror: ' + e.message));
    p.on('console', m => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  };
  const browser = await chromium.launch();
  const fail = msg => { console.error('FAIL ' + msg); process.exitCode = 1; };
  try {
    await check16({ browser, fail, watch });
  } catch (e) { fail('예외: ' + (e && e.message ? e.message : e)); }
  if (errors.length) fail('콘솔 오류: ' + errors.join(' | '));
  await browser.close();
  console.log(process.exitCode ? '16 FAIL' : '16 PASS');
}
