import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
if (!target) throw new Error('usage: node scripts/validate-paper-deck.mjs <deck/index.html>');
const html = fs.readFileSync(target, 'utf8');
const deckDate = html.match(/<meta name="deck-date" content="(\d{4}-\d{2}-\d{2})">/)?.[1];
const checks = [
  ['paper id', /<meta name="paper-id" content="(?:arxiv|doi|ssrn):[^\"]+">/],
  ['paper date', /<meta name="paper-date" content="\d{4}-\d{2}-\d{2}">/],
  ['deck date', /<meta name="deck-date" content="\d{4}-\d{2}-\d{2}">/],
  ['authors', /<meta name="paper-authors" content="[^\"]+">/],
  ['title', /<title>[^<]+<\/title>/],
  ['primary source', /https:\/\/(?:arxiv\.org|doi\.org|papers\.ssrn\.com)\//],
  ['limitations', /하지만 바로 돈을 벌 수 있나|한계/],
  ['not advice', /투자 조언/],
  ['table or figure citation', /(?:Table|Figure)\s*\d+/],
  ['exact result number', /(?:\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?%|0\.\d+)/],
  ['keyboard nav', /ArrowRight/],
  ['mobile viewport', /width=device-width/]
];
const failures = checks.filter(([, re]) => !re.test(html)).map(([name]) => name);
if (deckDate >= '2026-11-30') {
  const inquiryChecks = [
    ['inquiry question', /<section class="slide" data-inquiry="question">/],
    ['answer attempt', /<section class="slide" data-inquiry="attempt">/],
    ['current answer', /현재 답/],
    ['next falsification', /다음 검증/],
    ['uncertainty', /확신도|미해결/]
  ];
  failures.push(...inquiryChecks.filter(([, re]) => !re.test(html)).map(([name]) => name));
}
const slides = [...html.matchAll(/class="([^"]*)"/g)]
  .filter(([, classes]) => classes.split(/\s+/).includes('slide')).length;
if (slides < 9 || slides > 12) failures.push(`slide count ${slides} (expected 9..12)`);
if (failures.length) {
  console.error(`FAIL ${path.basename(path.dirname(target))}: ${failures.join(', ')}`);
  process.exit(1);
}
console.log(`PASS ${path.basename(path.dirname(target))}: slides=${slides} source=1 limits=1 inquiry=${deckDate >= '2026-11-30' ? 1 : 0} mobile=1`);
