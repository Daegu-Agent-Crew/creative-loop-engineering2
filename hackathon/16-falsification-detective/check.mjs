import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import vm from 'node:vm';

const read = name => readFileSync(new URL(name, import.meta.url), 'utf8');
const html = read('index.html');
const css = read('style.css');
const script = read('game.js');
new vm.Script(script, { filename: 'game.js' });

if (process.argv[2] === 'static') {
  assert.match(html, /거위가 삼킨/);
  assert.match(html, /푸른 석류석/);
  assert.match(html, /Arthur Conan Doyle/);
  assert.match(html, /게임용 각색/);
  assert.match(html, /etc\.usf\.edu\/lit2go/);
  for (const id of ['evidence','hypotheses','choices','feedback','result','reset','announce']) {
    assert.ok(html.includes('id="'+id+'"'), id+' exists');
  }
  assert.match(script, /id:'E05'/);assert.match(script, /id:'E06'/);
  assert.match(script, /refuter:'E05'/);assert.match(script, /refuter:'E06'/);
  assert.ok(!html.includes('onclick='), 'buttons use event listeners');
  console.log('STATIC PASS');
} else if (process.argv[2] === 'mobile') {
  assert.match(html, /name="viewport"/);
  assert.match(html, /class="skip"/);
  assert.match(css, /@media\(max-width:800px\)/);
  assert.match(css, /@media\(max-width:440px\)/);
  assert.match(css, /\.game-layout\{grid-template-columns:1fr\}/);
  assert.match(css, /\.action\{width:100%;min-height:48px/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
  console.log('MOBILE L1 PASS');
} else if (process.argv[2] === 'interaction') {
  const { JSDOM, VirtualConsole } = createRequire(import.meta.url)('jsdom');
  const errors=[];const virtualConsole=new VirtualConsole();
  virtualConsole.on('jsdomError',err=>errors.push(err.message));
  const page=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
    .replace('<script src="game.js" defer></script>','')
    .replace('</body>','<script>'+script+'</script></body>');
  const dom=new JSDOM(page,{url:'https://example.test/',runScripts:'dangerously',virtualConsole,
    beforeParse(window){window.HTMLElement.prototype.scrollIntoView=()=>{};window.scrollTo=()=>{};}});
  const doc=dom.window.document;
  const click=(selector,text)=>{const b=[...doc.querySelectorAll(selector)].find(x=>x.textContent.includes(text));assert.ok(b,'exists: '+text);assert.equal(b.disabled,false,'enabled: '+text);b.click();};
  assert.equal(doc.querySelectorAll('#evidence button').length,8);
  assert.equal(doc.querySelectorAll('#hypotheses button').length,3);
  assert.ok([...doc.querySelectorAll('#hypotheses button')].every(x=>x.disabled));
  for(const id of ['E01','E02','E03','E04'])click('#evidence button',id);
  assert.equal(doc.querySelector('#next').hidden,false);
  for(const id of ['E05','E06','E07','E08'])click('#evidence button',id);
  click('#hypotheses button','C · 제임스 라이더');
  click('#choices button','E07');
  assert.match(doc.querySelector('#feedback').textContent,/반증할 수 없어요/);
  assert.match(doc.querySelector('#score').textContent,/0 \/ 2/);
  click('#hypotheses button','A · 헨리 베이커');
  click('#choices button','E03');
  assert.match(doc.querySelector('#feedback').textContent,/결정적인 모순이 아니에요/);
  click('#choices button','E06');
  assert.match(doc.querySelector('#score').textContent,/1 \/ 2/);
  click('#hypotheses button','B · 존 호너');
  click('#choices button','E05');
  assert.match(doc.querySelector('#score').textContent,/2 \/ 2/);
  assert.equal(doc.querySelector('#result').hidden,false);
  assert.match(doc.querySelector('#result').textContent,/자동으로 입증되지는 않습니다/);
  click('#reset','처음부터');
  assert.match(doc.querySelector('#score').textContent,/0 \/ 2/);
  assert.equal(doc.querySelector('#result').hidden,true);
  assert.ok([...doc.querySelectorAll('#hypotheses button')].every(x=>x.disabled));
  assert.deepEqual(errors,[],'no uncaught DOM errors');
  dom.window.close();console.log('INTERACTION PASS');
} else throw new Error('usage: node check.mjs static|mobile|interaction');
