const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { updateFromEvent } = require('./task-completion');

const goal = '# GOAL\n## 성공 기준 (Definition of Done)\n- [x] 측정 가능한 결과\n\n## 범위\n- 설명\n';
const tests = '# TESTS\n## 검증 기준\n| 항목 | 통과 |\n|------|------|\n| 확인 | ✅ |\n\n## 검증 결과\n- **결과**: 통과\n- **근거 링크**: https://example.com/run/1\n';
const status = '# STATUS\n## 현재 상태\n🔄 진행 중\n\n## 진행률\n- 전체 Phase: 2/2 완료\n\n## 진행 중인 작업\n- (없음)\n\n## 블로커\n- 없음\n\n## 사람 결정 필요\n- (없음)\n\n## 변경 이력\n| 날짜 | 변경 내용 | 작성자 |\n|------|-----------|--------|\n';
const event = { commits: [{ message: 'feat: done [complete CLE2-42] (#21)' }] };

function fixture(t, edits = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'cle2-completion-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const dir = path.join(root, 'tasks', 'CLE2-42', 'demo');
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, content] of Object.entries({ 'GOAL.md': goal, 'TESTS.md': tests, 'STATUS.md': status, ...edits })) {
    if (content !== null) fs.writeFileSync(path.join(dir, name), content);
  }
  return { root, dir };
}

test('fail-closed cases passed', (t) => {
  const cases = [
    ['missing goal', { 'GOAL.md': null }],
    ['unchecked goal', { 'GOAL.md': goal.replace('[x]', '[ ]') }],
    ['unchecked test', { 'TESTS.md': tests.replace('✅', '⬜') }],
    ['partial result', { 'TESTS.md': tests.replace('**결과**: 통과', '**결과**: 부분 통과') }],
    ['missing evidence', { 'TESTS.md': tests.replace('https://example.com/run/1', '{PR, 실행 로그}') }],
    ['unfinished work', { 'STATUS.md': status.replace('- (없음)', '- [ ] 남은 일') }],
    ['pending decision', { 'STATUS.md': status.replace('## 사람 결정 필요\n- (없음)', '## 사람 결정 필요\n- [ ] 승인') }],
    ['blocker', { 'STATUS.md': status.replace('## 블로커\n- 없음', '## 블로커\n- 승인 필요') }],
    ['unfinished phase', { 'STATUS.md': status.replace('2/2 완료', '1/2 완료') }],
  ];
  for (const [name, edits] of cases) {
    const { root, dir } = fixture(t, edits);
    const before = Object.fromEntries(fs.readdirSync(dir).map(file => [file, fs.readFileSync(path.join(dir, file), 'utf8')]));
    const result = updateFromEvent(root, event, '2026-12-09');
    assert.equal(result[0].ok, false, name);
    for (const [file, content] of Object.entries(before)) {
      assert.equal(fs.readFileSync(path.join(dir, file), 'utf8'), content, name);
    }
  }
});

test('eligible completion passed', (t) => {
  const { root, dir } = fixture(t);
  const first = updateFromEvent(root, event, '2026-12-09');
  assert.deepEqual(first.map(x => [x.ok, x.changed]), [[true, true]]);
  const completed = fs.readFileSync(path.join(dir, 'STATUS.md'), 'utf8');
  assert.match(completed, /## 현재 상태\n✅ 완료/);
  assert.match(completed, /PR #21 머지 후 증거 확인/);
  assert.equal(fs.readFileSync(path.join(dir, 'GOAL.md'), 'utf8'), goal);
  assert.equal(fs.readFileSync(path.join(dir, 'TESTS.md'), 'utf8'), tests);
  assert.deepEqual(updateFromEvent(root, event, '2026-12-09').map(x => [x.ok, x.changed]), [[true, false]]);
  assert.equal(fs.readFileSync(path.join(dir, 'STATUS.md'), 'utf8'), completed);
  assert.deepEqual(updateFromEvent(root, { commits: [{ message: 'mention CLE2-42 only' }] }), []);
});
