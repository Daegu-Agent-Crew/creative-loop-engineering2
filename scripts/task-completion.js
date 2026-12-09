// A [complete CLE2-N] marker requests completion; it does not supply proof.
// GOAL, TESTS and STATUS must contain the proof before this script changes STATUS.
const fs = require('node:fs');
const path = require('node:path');

function section(markdown, titlePattern) {
  const match = markdown.match(new RegExp(`^## ${titlePattern}\\s*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm'));
  return match ? match[1] : '';
}

function countChecks(value) {
  return {
    checked: (value.match(/^- \[[xX]\]|^\s*[✅☑]|\|\s*[✅☑]\s*\|/gm) || []).length,
    unchecked: (value.match(/^- \[ \]|^\s*[☐⬜]|\|\s*[☐⬜]\s*\|/gm) || []).length,
  };
}

function assessTask(taskDir) {
  const files = {};
  for (const name of ['GOAL.md', 'TESTS.md', 'STATUS.md']) {
    const file = path.join(taskDir, name);
    if (!fs.existsSync(file)) return { ok: false, reason: `missing ${name}` };
    files[name] = fs.readFileSync(file, 'utf8');
  }

  const goals = countChecks(section(files['GOAL.md'], '성공 기준[^\\n]*'));
  if (!goals.checked || goals.unchecked) {
    return { ok: false, reason: 'GOAL.md success criteria are missing or unchecked' };
  }

  const tests = files['TESTS.md'];
  const testChecks = countChecks(section(tests, '검증 기준'));
  if (!testChecks.checked || testChecks.unchecked) {
    return { ok: false, reason: 'TESTS.md contains no passed checks or has unchecked checks' };
  }
  const result = tests.match(/^- \*\*결과\*\*:\s*(.*?)\s*$/m)?.[1];
  const evidence = tests.match(/^- \*\*근거 링크\*\*:\s*(.*?)\s*$/m)?.[1] || '';
  if (result !== '통과' || !/https?:\/\/\S+/.test(evidence)) {
    return { ok: false, reason: 'TESTS.md needs an exact pass result and evidence URL' };
  }

  const status = files['STATUS.md'];
  const unfinished = countChecks(section(status, '진행 중인 작업')).unchecked;
  const decisions = countChecks(section(status, '사람 결정 필요')).unchecked;
  if (unfinished || decisions) {
    return { ok: false, reason: 'STATUS.md has unfinished work or a pending human decision' };
  }
  const blockers = section(status, '블로커').trim();
  if (blockers && !/^-\s*없음\s*$/.test(blockers)) {
    return { ok: false, reason: 'STATUS.md has an unresolved blocker' };
  }
  const phase = status.match(/전체 Phase:\s*(\d+)\/(\d+)\s*완료/);
  if (phase && phase[1] !== phase[2]) {
    return { ok: false, reason: 'STATUS.md phases are not complete' };
  }
  return { ok: true, status };
}

function completeStatus(status, refTag, today) {
  if (/^## 현재 상태\s*\n✅ 완료\s*$/m.test(status)) return status;
  if (!/^## 현재 상태\s*\n[🔄⏸️].*$/m.test(status)) return null;
  let updated = status.replace(/^(## 현재 상태\s*\n)[🔄⏸️].*$/m, '$1✅ 완료');
  const log = `| ${today} | ${refTag} 머지 후 증거 확인, 자동 완료 | GitHub Actions |`;
  if (updated.includes('## 변경 이력') && !updated.includes(log)) {
    updated = updated.replace(/(## 변경 이력\s*\n\|[^\n]*\n\|[-| :]*\|\n)/, `$1${log}\n`);
  }
  return updated;
}

function updateFromEvent(root, event, today = new Date().toISOString().slice(0, 10)) {
  const ids = new Set();
  let prNumber = null;
  for (const commit of event.commits || []) {
    const message = commit.message || '';
    for (const match of message.matchAll(/\[complete\s+CLE2-(\d+)\]/ig)) ids.add(match[1]);
    for (const match of message.matchAll(/\(#(\d+)\)/g)) prNumber = match[1];
  }
  const results = [];
  for (const id of ids) {
    const taskBase = path.join(root, 'tasks', `CLE2-${id}`);
    if (!fs.existsSync(taskBase)) {
      results.push({ id, ok: false, reason: 'task directory missing' });
      continue;
    }
    for (const entry of fs.readdirSync(taskBase, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue;
      const taskDir = path.join(taskBase, entry.name);
      const assessment = assessTask(taskDir);
      if (!assessment.ok) {
        results.push({ id, slug: entry.name, ...assessment });
        continue;
      }
      const updated = completeStatus(assessment.status, prNumber ? `PR #${prNumber}` : '커밋', today);
      if (updated === null) {
        results.push({ id, slug: entry.name, ok: false, reason: 'STATUS.md state format not recognized' });
        continue;
      }
      if (updated !== assessment.status) fs.writeFileSync(path.join(taskDir, 'STATUS.md'), updated);
      results.push({ id, slug: entry.name, ok: true, changed: updated !== assessment.status });
    }
  }
  return results;
}

if (require.main === module) {
  const eventPath = process.env.GITHUB_EVENT_PATH;
  if (!eventPath) throw new Error('GITHUB_EVENT_PATH is required');
  for (const result of updateFromEvent(process.cwd(), JSON.parse(fs.readFileSync(eventPath, 'utf8')))) {
    const label = `CLE2-${result.id}${result.slug ? `/${result.slug}` : ''}`;
    if (result.ok) console.log(`${label}: ${result.changed ? 'completed' : 'already complete'}`);
    else console.warn(`::warning::${label}: completion skipped — ${result.reason}`);
  }
}

module.exports = { assessTask, completeStatus, updateFromEvent };
