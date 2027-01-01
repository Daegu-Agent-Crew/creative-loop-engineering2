import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Script } from 'node:vm';
import { COURSE_END, LIMIT, MODES, createRun, ground, update } from '../engine.mjs';
import { STEPS } from '../steps.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(join(root, 'index.html'), 'utf8');
const app = readFileSync(join(root, 'app.mjs'), 'utf8');
const starter = readFileSync(join(root, 'starter/starter.html'), 'utf8');
assert.equal(STEPS.length, 11);
for (const [index, step] of STEPS.entries()) {
  for (const field of ['short', 'title', 'why', 'choice', 'action', 'check', 'file', 'prompt']) {
    assert.ok(step[field]?.length > (field === 'short' ? 1 : 3), `실습 ${index + 1}: ${field}`);
  }
}
for (const id of ['game', 'startBtn', 'mode', 'route', 'debugPanel', 'muteBtn', 'stepTabs', 'notes', 'selfCheck', 'exportJournal']) assert.ok(html.includes(`id="${id}"`), id);
for (const mode of Object.keys(MODES)) assert.ok(html.includes(`value="${mode}"`), mode);
assert.ok(html.includes('data-control="accelerate"') && html.includes('data-control="brake"'));
assert.ok(app.includes("event.key === 'F5'") && app.includes("'pointerdown'") && app.includes('localStorage'));
assert.ok(starter.includes('requestAnimationFrame') && starter.includes('data-key="right"'));
new Script(starter.match(/<script>([\s\S]*?)<\/script>/)?.[1] || 'throw new Error("시작 코드 스크립트 누락")');
assert.equal(LIMIT, 90);
assert.ok(COURSE_END > 3000);
assert.notEqual(ground(2000, 'ridge'), ground(2000, 'valley'));

const ready = createRun();
update(ready, { accelerate: true }, 1);
assert.equal(ready.x, 40, '시작 전 움직이지 않음');
for (const mode of Object.keys(MODES)) {
  const run = createRun(mode); run.state = 'playing';
  for (let frame = 0; frame < LIMIT * 60 + 10 && run.state === 'playing'; frame++) update(run, { accelerate: true }, 1 / 60);
  assert.equal(run.state, 'won', `${mode} 완주`);
  assert.ok(run.elapsed < LIMIT && run.x >= COURSE_END, `${mode} 제한 시간`);
  assert.equal(createRun(mode).state, 'ready', '다시 시작');
}
const timed = createRun(); timed.state = 'playing';
for (let frame = 0; frame < LIMIT * 60 + 10 && timed.state === 'playing'; frame++) update(timed, {}, 1 / 60);
assert.equal(timed.state, 'lost'); assert.equal(timed.reason, '시간이 끝났습니다');
const flipped = createRun(); flipped.state = 'playing'; flipped.angle += 2;
update(flipped, {}, 1 / 60);
assert.equal(flipped.state, 'lost'); assert.equal(flipped.reason, '차가 전복됐습니다');
const tilted = createRun('speed'); tilted.state = 'playing';
for (let frame = 0; frame < 180 && tilted.state === 'playing'; frame++) update(tilted, { forward: true }, 1 / 60);
assert.equal(tilted.state, 'lost', '기울기 입력으로 실제 전복 가능');
console.log('CLE2-39 static checks passed');
