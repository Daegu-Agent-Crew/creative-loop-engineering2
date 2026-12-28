import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const target = process.argv[2];
if (!target) throw new Error('usage: node scripts/validate-paper-comic.mjs <comic.html>');

const html = fs.readFileSync(target, 'utf8');
const comicDir = path.dirname(target);
const failures = [];
const meta = (name) => html.match(new RegExp(`<meta name="${name}" content="([^"]+)">`))?.[1];

const basicChecks = [
  ['paper id', /<meta name="paper-id" content="(?:arxiv|doi|ssrn):[^"]+">/],
  ['comic date', /<meta name="comic-date" content="\d{4}-\d{2}-\d{2}">/],
  ['six-panel label', /aria-label="6컷 논문 만화"/],
  ['primary source', /https:\/\/arxiv\.org\/abs\//],
  ['question', /\?/],
  ['current judgment', /현재 판단/],
  ['not advice', /투자 조언/],
  ['minimum bubble font', /\.speech\{[^}]*font-size:clamp\(16px/],
  ['HTML bubble tail', /<svg class="tail"/]
];
for (const [name, re] of basicChecks) if (!re.test(html)) failures.push(name);
if (/확신도\s*\d+(?:\.\d+)?%/.test(html)) failures.push('unsupported numeric confidence');
if (/\.art\{[^}]*background-image/.test(html)) failures.push('sprite background remains');

const panelDataPath = path.resolve(comicDir, meta('panel-data') || 'panels.json');
if (!fs.existsSync(panelDataPath)) failures.push('panels.json');
const panelData = fs.existsSync(panelDataPath) ? JSON.parse(fs.readFileSync(panelDataPath, 'utf8')) : { panels: [] };
if (panelData.audience !== 'middle-school') failures.push('middle-school audience');
if (!panelData.learningGoal || !panelData.plainSummary) failures.push('plain-language brief');
if (!Array.isArray(panelData.keyMetrics) || panelData.keyMetrics.length < 2) {
  failures.push('key metrics');
} else {
  for (const metric of panelData.keyMetrics) {
    if (!html.includes(String(metric))) failures.push(`key metric missing: ${metric}`);
  }
}
const expectedArc = ['problem', 'idea', 'assumption', 'counterexample', 'evidence-limit', 'judgment'];
if (JSON.stringify(panelData.storyArc) !== JSON.stringify(expectedArc)) failures.push('story arc');
if (panelData.panels.length !== 6) failures.push(`panel data count ${panelData.panels.length} (expected 6)`);

const characterSpecRef = meta('character-spec') || panelData.characterSpec;
const characterSpecPath = characterSpecRef ? path.resolve(comicDir, characterSpecRef) : '';
if (!characterSpecPath || !fs.existsSync(characterSpecPath)) failures.push('character spec');
const characterSpec = characterSpecPath && fs.existsSync(characterSpecPath)
  ? JSON.parse(fs.readFileSync(characterSpecPath, 'utf8'))
  : { characters: [] };
const characterIds = new Set(characterSpec.characters.map((character) => character.id));

if (characterSpecPath && characterSpec.referenceImage) {
  const referencePath = path.resolve(path.dirname(characterSpecPath), characterSpec.referenceImage);
  if (!fs.existsSync(referencePath)) {
    failures.push('character reference image');
  } else {
    const hash = crypto.createHash('sha256').update(fs.readFileSync(referencePath)).digest('hex');
    if (hash !== characterSpec.referenceSha256) failures.push('character reference hash');
  }
}

const overlaps = (a, b) =>
  a.x < b.x + b.width && a.x + a.width > b.x &&
  a.y < b.y + b.height && a.y + a.height > b.y;

for (const [index, panel] of panelData.panels.entries()) {
  const number = String(index + 1).padStart(2, '0');
  if (panel.id !== number) failures.push(`panel id ${panel.id} (expected ${number})`);
  if (panel.role !== expectedArc[index]) failures.push(`panel ${number} role`);
  if (!characterIds.has(panel.speaker)) failures.push(`panel ${number} speaker`);
  if (!panel.dialogue || !panel.caption || !panel.source) failures.push(`panel ${number} text fields`);
  if ([...panel.dialogue].length > 36) failures.push(`panel ${number} dialogue too long`);
  if ([...panel.caption].length > 90) failures.push(`panel ${number} caption too long`);
  if (/RCRT|above-weekly|MedAE|회귀\s*기울기|잔차|재구성\s*공간|bootstrap/i.test(`${panel.dialogue} ${panel.caption}`)) {
    failures.push(`panel ${number} unexplained jargon`);
  }
  if (!panel.bubbleBox || !panel.tailTarget || !Array.isArray(panel.protectedBoxes)) failures.push(`panel ${number} geometry`);

  const imagePath = path.resolve(comicDir, panel.image || '');
  if (!panel.image || !fs.existsSync(imagePath)) failures.push(`panel ${number} image`);
  if (!html.includes(`data-panel-id="${number}"`) || !html.includes(`data-speaker="${panel.speaker}"`)) failures.push(`panel ${number} HTML identity`);
  if (!html.includes(`src="${panel.image}"`)) failures.push(`panel ${number} HTML image`);
  if (!html.includes(`${panel.dialogue}<svg class="tail"`)) failures.push(`panel ${number} dialogue mismatch`);

  const panelHtml = html.match(new RegExp(`<figure class="panel"[^>]*data-panel-id="${number}"[\\s\\S]*?<div class="art">([\\s\\S]*?)</div><figcaption`))?.[1] || '';
  if (!panelHtml.includes('class="speech')) failures.push(`panel ${number} bubble outside art`);
  if (panel.bubbleBox && panel.protectedBoxes?.some((box) => overlaps(panel.bubbleBox, box))) failures.push(`panel ${number} bubble hits protected box`);
}

const panelCount = [...html.matchAll(/class="panel"/g)].length;
const imageCount = [...html.matchAll(/<img src="[^"]*panel-\d{2}\.webp"/g)].length;
const bubbleCount = [...html.matchAll(/class="speech(?:\s|\")/g)].length;
if (panelCount !== 6) failures.push(`HTML panel count ${panelCount} (expected 6)`);
if (imageCount !== 6) failures.push(`panel image count ${imageCount} (expected 6)`);
if (bubbleCount !== 6) failures.push(`bubble count ${bubbleCount} (expected 6)`);

if (failures.length) {
  console.error(`FAIL ${path.basename(comicDir)}: ${failures.join(', ')}`);
  process.exit(1);
}
console.log(`PASS ${path.basename(comicDir)}: panels=6 images=6 bubbles=6 arc=6 character-ref=sha256 dialogue=exact protected=clear audience=middle-school jargon=0 lengths=pass`);
