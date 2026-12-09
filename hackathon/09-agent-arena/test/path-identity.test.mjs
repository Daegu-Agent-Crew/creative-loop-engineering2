import test from 'node:test';
import assert from 'node:assert/strict';
import { annotatePaths } from '../path-identity.mjs';

const base = { symbol: 'BTCUSDT', leverage: 1, entry: [{ side: 'long', when: [{ ind: 'zscore', n: 12, op: '>', v: 0 }] }], exit: { stop_pct: 0.1, take_pct: 0.1 } };
const result = (agent, why = 'zscore12=1', px = 100, curve = [999, 1001]) => ({
  agent, symbol: 'BTCUSDT',
  events: [{ type: 'enter', k: 61, side: 1, px, why }, { type: 'exit', k: 62, side: 1, px: px + 1, pnl: 1, why: 'take' }],
  curve,
});

test('same execution with different explanation and setting has path twins, not config twins', () => {
  const results = [result('a'), result('b', 'zscore24=2')];
  const paths = annotatePaths(results, [{ ...base, agent: 'a' }, { ...base, agent: 'b', entry: [{ side: 'long', when: [{ ind: 'zscore', n: 24, op: '>', v: 0 }] }] }]);
  assert.deepEqual(paths, { distinct: 1, total: 2 });
  assert.deepEqual(results.map(r => [r.unique_path, r.path_twins, r.config_twins]), [[false, ['b'], []], [false, ['a'], []]]);
});

test('changed fill or equity curve remains a distinct execution', () => {
  const results = [result('a'), result('b', 'same', 101), result('c', 'same', 100, [999, 1002])];
  assert.deepEqual(annotatePaths(results, results.map(r => ({ ...base, agent: r.agent }))), { distinct: 3, total: 3 });
  assert.ok(results.every(r => r.unique_path && r.path_twins.length === 0));
});

test('same configuration does not imply same observed path', () => {
  const results = [result('a'), result('b', 'same', 101)];
  annotatePaths(results, results.map(r => ({ ...base, agent: r.agent, name: r.agent })));
  assert.deepEqual(results.map(r => r.config_twins), [['b'], ['a']]);
  assert.ok(results.every(r => r.unique_path));
});
