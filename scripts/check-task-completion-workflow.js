const fs = require('node:fs');
const assert = require('node:assert/strict');
const workflow = fs.readFileSync('.github/workflows/task-autoupdate.yml', 'utf8');
assert.match(workflow, /node scripts\/task-completion\.js/);
assert.match(workflow, /branches: \[main\]/);
assert.doesNotMatch(workflow, /TESTS\.md|testsContent|\*\*결과\*\*:/);
console.log('completion workflow check passed');
