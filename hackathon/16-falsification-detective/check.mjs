import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const html = readFileSync(new URL('./index.html', import.meta.url), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(script, 'inline application script exists');
new vm.Script(script, { filename: fileURLToPath(new URL('./index.html', import.meta.url)) });

if (process.argv[2] === 'static' || process.argv[2] === 'mobile') {
  for (const id of ['evidence', 'hypotheses', 'choices', 'feedback', 'result', 'reset']) {
    assert.ok(html.includes('id="' + id + '"'), id + ' landmark exists');
  }
  assert.ok(!html.includes('onclick='), 'interaction is not inline-HTML dependent');
  assert.ok(html.includes('prefers-reduced-motion'), 'reduced-motion setting');
  if (process.argv[2] === 'mobile') {
    assert.match(html, /@media\(max-width:760px\)/, 'tablet breakpoint');
    assert.match(html, /@media\(max-width:420px\)/, 'phone breakpoint');
    assert.match(html, /\.layout\{grid-template-columns:1fr\}/, 'single-column mobile layout');
    console.log('MOBILE L1 PASS');
  } else console.log('STATIC PASS');
} else if (process.argv[2] === 'interaction') {
  const require = createRequire(import.meta.url);
  const { JSDOM, VirtualConsole } = require('jsdom');
  const errors = [];
  const virtualConsole = new VirtualConsole();
  virtualConsole.on('jsdomError', error => errors.push(error.message));
  const dom = new JSDOM(html, { url: 'https://example.test/', runScripts: 'dangerously', virtualConsole,
    beforeParse(window) { window.HTMLElement.prototype.scrollIntoView = () => {}; window.scrollTo = () => {}; } });
  const doc = dom.window.document;
  const buttons = sel => [...doc.querySelectorAll(sel)];
  const click = (sel, text) => {
    const item = buttons(sel).find(x => x.textContent.includes(text));
    assert.ok(item, 'button exists: ' + text);
    assert.equal(item.disabled, false, 'button enabled: ' + text);
    item.click();
  };
  const selectClues = () => { for (const code of ['E01', 'E02', 'E03', 'E04', 'E05', 'E06', 'E07', 'E08']) click('#evidence button', code); };
  assert.equal(buttons('#evidence button').length, 8);
  assert.equal(buttons('#hypotheses button').length, 3);
  assert.equal(buttons('#hypotheses button').every(x => x.disabled), true, '4-clue gate');
  selectClues();
  click('#hypotheses button', 'C · 동기화');
  click('#choices button', 'E06');
  assert.match(doc.querySelector('#feedback').textContent, /아직 반증 아님/);
  assert.match(doc.querySelector('#score').textContent, /0 \/ 2/);
  click('#hypotheses button', 'A · 자동');
  click('#choices button', 'E02');
  assert.match(doc.querySelector('#feedback').textContent, /결정적 모순은 아닙니다/);
  click('#choices button', 'E03');
  assert.match(doc.querySelector('#score').textContent, /1 \/ 2/);
  click('#hypotheses button', 'B · 실험실');
  click('#choices button', 'E05');
  assert.match(doc.querySelector('#score').textContent, /2 \/ 2/);
  assert.ok(doc.querySelector('#result').classList.contains('show'));
  assert.match(doc.querySelector('#result').textContent, /곧 증명된 사실은 아닙니다/);
  click('#reset', '처음부터');
  assert.match(doc.querySelector('#score').textContent, /0 \/ 2/);
  assert.equal(buttons('#hypotheses button').every(x => x.disabled), true);
  assert.ok(!doc.querySelector('#result').classList.contains('show'));
  assert.deepEqual(errors, [], 'no uncaught DOM errors');
  dom.window.close();
  console.log('INTERACTION PASS');
} else {
  throw new Error('usage: node check.mjs static|interaction|mobile');
}
