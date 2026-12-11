import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const glb = readFileSync(new URL('./assets/sentinel-01.glb', import.meta.url));
assert.equal(glb.toString('ascii', 0, 4), 'glTF');
assert.equal(glb.readUInt32LE(4), 2);
assert.equal(glb.readUInt32LE(8), glb.length);
const jsonLength = glb.readUInt32LE(12);
assert.equal(glb.toString('ascii', 16, 20), 'JSON');
const scene = JSON.parse(glb.subarray(20, 20 + jsonLength).toString());
const names = new Set(scene.nodes.map(node => node.name));
assert.ok(names.size >= 20, 'character needs at least 20 named components');
for (const part of ['head', 'torso', 'left_upper_arm', 'right_upper_arm', 'left_shin', 'right_shin', 'left_eye', 'right_eye', 'backpack']) {
  assert.ok(names.has(part), `missing ${part}`);
}
assert.ok(scene.materials.length >= 5, 'character needs distinct materials');
assert.ok(!scene.buffers.some(buffer => buffer.uri), 'GLB must be self-contained');
const positions = scene.accessors.filter(accessor => accessor.min?.length === 3);
assert.ok(positions.length >= scene.meshes.length, 'missing mesh position bounds');
const minY = Math.min(...positions.map(accessor => accessor.min[1]));
const maxY = Math.max(...positions.map(accessor => accessor.max[1]));
assert.ok(minY >= -0.01 && maxY > 3 && maxY < 4, 'unexpected Y-up character height');
console.log('CHARACTER_GLB_OK');
