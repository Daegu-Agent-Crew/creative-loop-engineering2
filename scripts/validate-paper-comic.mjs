import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
if (!target) throw new Error('usage: node scripts/validate-paper-comic.mjs <comic.html>');
const html = fs.readFileSync(target, 'utf8');
const checks = [
  ['paper id', /<meta name="paper-id" content="(?:arxiv|doi|ssrn):[^\"]+">/],
  ['comic date', /<meta name="comic-date" content="\d{4}-\d{2}-\d{2}">/],
  ['six-panel label', /aria-label="6컷 논문 만화"/],
  ['primary source', /https:\/\/arxiv\.org\/abs\//],
  ['question', /없었다고 할 수 있을까\?/],
  ['current answer', /현재 답/],
  ['uncertainty', /확신도/],
  ['not advice', /투자 조언/],
  ['key capacity', /55\.34/],
  ['correlation stress', /0\.41%→3\.38%/]
];
const failures = checks.filter(([, re]) => !re.test(html)).map(([name]) => name);
const panels = [...html.matchAll(/class="([^"]*)"/g)]
  .filter(([, classes]) => classes.split(/\s+/).includes('panel')).length;
if (panels !== 6) failures.push(`panel count ${panels} (expected 6)`);
const art = html.match(/background-image:url\('([^']+)'\)/)?.[1];
if (!art || !fs.existsSync(path.resolve(path.dirname(target), art))) failures.push('comic art asset');
if (failures.length) {
  console.error(`FAIL ${path.basename(path.dirname(target))}: ${failures.join(', ')}`);
  process.exit(1);
}
console.log(`PASS ${path.basename(path.dirname(target))}: panels=6 source=1 inquiry=1 answer=1 art=1`);
