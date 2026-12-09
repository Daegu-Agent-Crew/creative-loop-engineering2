import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { annotatePaths } from '../path-identity.mjs';

const folder = new URL('../matches/', import.meta.url);
const read = name => JSON.parse(readFileSync(new URL(name, folder), 'utf8'));
const match = read('2026-11-20-2130.json');
const index = read('index.json');
const season = read('season.json');
const original = structuredClone(match.results);
const paths = annotatePaths(match.results, match.strategies);
assert.deepEqual(match.results, original, 'stored annotations must match recalculation');
const byAgent = Object.fromEntries(match.results.map(r => [r.agent, r]));
assert.deepEqual(byAgent.daeguru.path_twins, ['daeguru2']);
assert.deepEqual(byAgent.daeguru2.path_twins, ['daeguru']);
assert.equal(byAgent.daeguru.unique_path, false);
assert.equal(byAgent.daeguru2.unique_path, false);
assert.deepEqual(byAgent.daeguru.config_twins, []);
assert.deepEqual(byAgent.daeguru2.config_twins, []);
const summary = index.find(x => x.id === match.id);
assert.deepEqual(summary.paths, paths);
assert.deepEqual(summary.unique_path_agents, match.results.filter(r => r.unique_path).map(r => r.agent));
for (const row of season) {
  const expected = index.filter(m => !m.id.startsWith('test-') && m.unique_path_agents?.includes(row.agent)).length;
  assert.equal(row.unique_paths || 0, expected, `${row.agent} season unique paths`);
}
console.log('historical match check passed');
