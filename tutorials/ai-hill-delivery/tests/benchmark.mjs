import { MODES, createRun, update } from '../engine.mjs';

for (const mode of Object.keys(MODES)) {
  const run = createRun(mode);
  run.state = 'playing';
  for (let frame = 0; frame < 90 * 60 && run.state === 'playing'; frame++) update(run, { accelerate: true }, 1 / 60);
  console.log(`${mode}: ${run.state} ${run.elapsed.toFixed(1)}s`);
}
