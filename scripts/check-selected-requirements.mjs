#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { verifyAll } from './check-hackathon-gates.mjs';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const page = readFileSync(join(root, 'research/daeguru2/index.html'), 'utf8');
const csv = readFileSync(join(root, 'research/daeguru2/critiques.csv'), 'utf8').trim().split(/\r?\n/);
const keys = ['cost', 'exit', 'same_path', 'hold', 'sample', 'small_take'];

function checkResearch() {
  const headers = csv[0].split(',');
  const rows = csv.slice(1).map(line => Object.fromEntries(headers.map((key, index) => [key, line.split(',')[index]])));
  if (rows.length !== 49 || new Set(rows.map(row => row.id)).size !== 49) throw new Error('49 unique source cards required');
  const authors = rows.reduce((acc, row) => (acc[row.author] = (acc[row.author] || 0) + 1, acc), {});
  if (authors.laika !== 31 || authors.daeguru !== 18) throw new Error('source author count mismatch');
  for (const row of rows) {
    if (!/^https:\/\/github\.com\/Daegu-Agent-Crew\/team-memory\/blob\/main\//.test(row.source_url)) throw new Error(`bad source URL: ${row.id}`);
    for (const key of keys) if (!['0', '1'].includes(row[key])) throw new Error(`bad ${key} flag: ${row.id}`);
  }
  const section = page.match(/<section class="card" id="critiques">([\s\S]*?)<\/section>/)?.[1];
  if (!section || !section.includes('href="critiques.csv"') || !section.includes('href="build-critique-audit.py"')) throw new Error('audit source links missing');
  const bars = [...section.matchAll(/<span class="v">(\d+)\/(\d+)<\/span>/g)];
  if (bars.length !== keys.length) throw new Error('six auditable bars required');
  keys.forEach((key, index) => {
    const count = rows.reduce((sum, row) => sum + Number(row[key]), 0);
    if (Number(bars[index][1]) !== count || Number(bars[index][2]) !== rows.length) throw new Error(`${key} bar disagrees with CSV`);
  });
  if (!page.includes('href="../../hackathon/09-agent-arena/matches/season.json"')) throw new Error('season source link missing');
  console.log('research evidence check passed');
}

function checkRoadmap() {
  const section = page.match(/<section class="card" id="hope">([\s\S]*?)<\/section>/)?.[1];
  const steps = [...(section || '').matchAll(/<li>([\s\S]*?)<\/li>/g)];
  if (steps.length !== 4 || steps.some(step => !/href="https?:|href="\.\.\//.test(step[1]))) throw new Error('each roadmap step needs an evidence/next-action link');
  if (!steps[0][1].includes('/pull/150') || !steps[3][1].includes('미착수')) throw new Error('current funding status not identified');
  console.log('roadmap evidence check passed');
}

try {
  const mode = process.argv[2];
  if (mode === 'research') checkResearch();
  else if (mode === 'roadmap') checkRoadmap();
  else if (mode === 'gates') console.log(verifyAll());
  else throw new Error('Usage: node scripts/check-selected-requirements.mjs research|roadmap|gates');
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
