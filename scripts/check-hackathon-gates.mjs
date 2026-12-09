#!/usr/bin/env node
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

export function evidenceMismatches(markdown) {
  const failures = [];
  let gate = null;
  for (const line of markdown.split(/\r?\n/)) {
    const match = line.match(/^- \[([ xX])\] (G\d+):/);
    if (match) gate = { id: match[2], checked: match[1].toLowerCase() === 'x' };
    if (gate && /^\s+EVIDENCE:\s*✅/.test(line) && !gate.checked) failures.push(gate.id);
  }
  return failures;
}

export function verifyHub(hub, ledger) {
  const section = hub.match(/<div class="no">11<\/div>([\s\S]*?)(?=<div class="no">12<\/div>)/)?.[1];
  if (!section) throw new Error('Hackathon 11 card not found');
  const gates = [...ledger.matchAll(/^- \[([ xX])\] G\d+:/gm)];
  const completed = gates.filter((match) => match[1].toLowerCase() === 'x').length;
  const claim = section.match(/게이트\s*<a href="11-carry-explorer\/GATES\.md">(\d+)\/(\d+)<\/a>/);
  if (!claim || Number(claim[1]) !== completed || Number(claim[2]) !== gates.length) {
    throw new Error(`Hub gate count differs from GATES.md (${completed}/${gates.length})`);
  }
  if (!/L2 status 200 · errors 0/.test(ledger) || !/라이브 L2: 200 · 오류 0/.test(section)) {
    throw new Error('Hub live L2 claim lacks matching ledger evidence');
  }
}

export function verifyAll(root = new URL('../hackathon/', import.meta.url).pathname) {
  const mismatches = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const ledgerPath = join(root, entry.name, 'GATES.md');
    let ledger;
    try { ledger = readFileSync(ledgerPath, 'utf8'); } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    for (const gate of evidenceMismatches(ledger)) mismatches.push(`${entry.name}:${gate}`);
  }
  if (mismatches.length) throw new Error(`Evidence is ✅ but gate unchecked: ${mismatches.join(', ')}`);
  const hub = readFileSync(join(root, 'index.html'), 'utf8');
  const ledger = readFileSync(join(root, '11-carry-explorer', 'GATES.md'), 'utf8');
  verifyHub(hub, ledger);
  return 'hackathon gates check passed';
}

if (process.argv[1] && import.meta.url === new URL(`file://${process.argv[1]}`).href) {
  try {
    if (evidenceMismatches('- [ ] G1: sample\n  EVIDENCE: ✅ complete').length !== 1) throw new Error('negative control failed');
    if (evidenceMismatches('- [x] G1: sample\n  EVIDENCE: ✅ complete').length) throw new Error('positive control failed');
    const sampleHub = '<div class="no">11</div>게이트 <a href="11-carry-explorer/GATES.md">1/1</a> · 라이브 L2: 200 · 오류 0<div class="no">12</div>';
    const sampleLedger = '- [x] G1: sample\n  EVIDENCE: ✅ L2 status 200 · errors 0';
    verifyHub(sampleHub, sampleLedger);
    try {
      verifyHub(sampleHub.replace('1/1', '0/1'), sampleLedger);
      throw new Error('hub mismatch negative control failed');
    } catch (error) {
      if (error.message === 'hub mismatch negative control failed') throw error;
    }
    console.log(verifyAll());
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
