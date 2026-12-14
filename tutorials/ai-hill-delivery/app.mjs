import { COURSE_END, LIMIT, MODES, createRun, ground, update } from './engine.mjs';
import { STEPS } from './steps.mjs';

const $ = (id) => document.getElementById(id);
const canvas = $('game');
const ctx = canvas.getContext('2d');
const controls = { accelerate: false, brake: false, forward: false, backward: false };
const keyMap = { ArrowRight: 'accelerate', KeyD: 'accelerate', ArrowLeft: 'brake', KeyA: 'brake',
  ArrowUp: 'backward', KeyW: 'backward', ArrowDown: 'forward', KeyS: 'forward' };
let mode = readJson('hill-delivery-mode', 'grip');
if (!MODES[mode]) mode = 'grip';
let route = readJson('hill-delivery-route', 'ridge');
if (!['ridge', 'valley'].includes(route)) route = 'ridge';
let run = createRun(mode, route);
let last = performance.now();
let muted = true;
let audio;
let selectedStep = 0;
const journal = readJson('hill-delivery-journal', {});
let savedBest = readJson('hill-delivery-best', null);
const tuning = { gravity: 1, grip: 1.28, acceleration: 85, tilt: 1.7, camera: 0.35,
  ...readJson('hill-delivery-tuning', {}) };
for (const [key, bounds] of Object.entries({ gravity: [0.5, 1.6], grip: [0.4, 2], acceleration: [50, 170], tilt: [0.5, 5], camera: [0.2, 0.7] })) {
  if (!Number.isFinite(tuning[key])) tuning[key] = bounds[0];
  tuning[key] = Math.max(bounds[0], Math.min(bounds[1], tuning[key]));
}

function readJson(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode */ } }
function beep(frequency, duration) {
  if (muted) return;
  try {
    audio ||= new AudioContext();
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = 'triangle'; oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(0.08, audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + duration);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(); oscillator.stop(audio.currentTime + duration);
  } catch { /* sound is optional */ }
}
function announce(message) { $('gameStatus').textContent = message; }
function reset() {
  run = createRun(mode, route);
  run.best = savedBest;
  $('startBtn').textContent = '시작';
  announce('시작을 누르면 90초 배달이 시작됩니다.');
  renderHud();
}
function start() {
  if (run.state === 'playing') return;
  if (run.state !== 'ready') reset();
  run.state = 'playing';
  $('startBtn').textContent = '다시 시작';
  announce('주행 중. 오른쪽으로 가속, 왼쪽으로 제동하세요.');
  beep(520, 0.08);
}
function finish() {
  if (run.state === 'won') {
    if (!savedBest || run.elapsed < savedBest) {
      save('hill-delivery-best', run.elapsed);
      savedBest = run.elapsed;
      run.best = run.elapsed;
    }
    beep(740, 0.22);
  } else beep(180, 0.25);
  announce(`${run.reason} ${run.elapsed.toFixed(1)}초. 다시 시작할 수 있습니다.`);
  $('startBtn').textContent = '다시 시작';
}
function renderHud() {
  $('timer').textContent = `${Math.max(0, LIMIT - run.elapsed).toFixed(1)}초`;
  $('distance').textContent = `${Math.min(100, Math.floor(run.x / COURSE_END * 100))}%`;
  $('speed').textContent = `${Math.round(run.speed)} px/s`;
  $('best').textContent = run.best ? `${run.best.toFixed(1)}초` : '기록 없음';
  $('runState').textContent = run.state === 'playing' ? '주행 중' : run.state === 'won' ? '배달 완료' : run.state === 'lost' ? run.reason : '대기';
}
function draw() {
  const width = canvas.width, height = canvas.height;
  const cameraResponse = tuning.camera;
  const target = Math.max(0, Math.min(COURSE_END - width + 120, run.x - width * cameraResponse));
  const viewX = target;
  ctx.clearRect(0, 0, width, height);
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, '#b9e6f0'); sky.addColorStop(1, '#fff8d6');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = '#fff3b5'; ctx.beginPath(); ctx.arc(650 - viewX * .04, 72, 37, 0, Math.PI * 2); ctx.fill();
  for (let i = 0; i < 11; i++) {
    const x = (i * 440 + 130 - viewX * .25) % 1500;
    ctx.fillStyle = '#d9edf0'; ctx.beginPath(); ctx.ellipse(x, 220, 175, 75, 0, 0, 7); ctx.fill();
  }
  ctx.beginPath(); ctx.moveTo(0, height);
  for (let sx = 0; sx <= width + 8; sx += 8) ctx.lineTo(sx, ground(viewX + sx, route));
  ctx.lineTo(width, height); ctx.closePath(); ctx.fillStyle = '#547e61'; ctx.fill();
  ctx.strokeStyle = '#315a47'; ctx.lineWidth = 6; ctx.stroke();
  for (let x = 400; x < COURSE_END; x += 470) {
    const px = x - viewX;
    if (px < -30 || px > width + 30) continue;
    ctx.fillStyle = '#f4d58c'; ctx.fillRect(px - 3, ground(x, route) - 36, 6, 34);
    ctx.fillStyle = '#ff705a'; ctx.beginPath(); ctx.moveTo(px + 2, ground(x, route) - 36); ctx.lineTo(px + 30, ground(x, route) - 26); ctx.lineTo(px + 2, ground(x, route) - 17); ctx.fill();
  }
  const finishX = COURSE_END - viewX;
  if (finishX > -80 && finishX < width + 80) {
    ctx.fillStyle = '#26394c'; ctx.fillRect(finishX, ground(COURSE_END, route) - 105, 8, 105);
    ctx.fillStyle = '#f9d677'; ctx.fillRect(finishX + 8, ground(COURSE_END, route) - 105, 67, 28);
    ctx.fillStyle = '#26394c'; ctx.font = 'bold 16px sans-serif'; ctx.fillText('도착', finishX + 15, ground(COURSE_END, route) - 85);
  }
  const carX = run.x - viewX, carY = ground(run.x, route) - 17;
  ctx.save(); ctx.translate(carX, carY); ctx.rotate(run.angle);
  ctx.fillStyle = '#243d52'; ctx.fillRect(-29, -12, 58, 22);
  ctx.fillStyle = '#f0a552'; ctx.fillRect(-13, -24, 24, 14);
  ctx.fillStyle = '#e9f4ef'; ctx.fillRect(-7, -21, 15, 8);
  ctx.fillStyle = '#1b2c35';
  for (const x of [-20, 20]) { ctx.beginPath(); ctx.arc(x, 12, 9, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#f5d96a'; ctx.fillRect(-5, -39, 12, 13);
  ctx.restore();
  if (run.state !== 'playing') {
    ctx.fillStyle = 'rgba(15, 36, 52, .76)'; ctx.fillRect(width / 2 - 190, 95, 380, 90);
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.font = 'bold 26px sans-serif';
    ctx.fillText(run.state === 'ready' ? '언덕 너머 배달' : run.reason, width / 2, 133);
    ctx.font = '16px sans-serif'; ctx.fillText(run.state === 'ready' ? '시작 버튼을 누르세요' : '다시 시작 버튼을 누르세요', width / 2, 160);
    ctx.textAlign = 'start';
  }
}
function frame(now) {
  const prior = run.state;
  update(run, controls, (now - last) / 1000, tuning);
  last = now;
  if (prior === 'playing' && run.state !== 'playing') finish();
  renderHud(); draw(); requestAnimationFrame(frame);
}
function setControl(name, value) { controls[name] = value; }
document.addEventListener('keydown', (event) => {
  if (event.key === 'F5') { event.preventDefault(); toggleDebug(); return; }
  if (event.target instanceof Element && event.target.closest('input, textarea, select')) return;
  const name = keyMap[event.code];
  if (name) { event.preventDefault(); setControl(name, true); }
});
document.addEventListener('keyup', (event) => { const name = keyMap[event.code]; if (name) setControl(name, false); });
window.addEventListener('blur', () => Object.keys(controls).forEach((name) => setControl(name, false)));
document.querySelectorAll('[data-control]').forEach((button) => {
  const name = button.dataset.control;
  button.addEventListener('pointerdown', (event) => { event.preventDefault(); button.setPointerCapture(event.pointerId); setControl(name, true); button.classList.add('pressed'); });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, () => { setControl(name, false); button.classList.remove('pressed'); });
});
function toggleDebug() { $('debugPanel').hidden = !$('debugPanel').hidden; $('settingsBtn').setAttribute('aria-expanded', String(!$('debugPanel').hidden)); }
$('settingsBtn').addEventListener('click', toggleDebug);
$('startBtn').addEventListener('click', () => run.state === 'playing' ? (reset(), start()) : start());
$('muteBtn').addEventListener('click', () => { muted = !muted; $('muteBtn').textContent = muted ? '🔇 소리 켜기' : '🔊 소리 끄기'; });
$('mode').addEventListener('change', (event) => {
  mode = event.target.value; const spec = MODES[mode];
  save('hill-delivery-mode', mode);
  tuning.acceleration = spec.acceleration; tuning.grip = spec.grip; tuning.tilt = spec.tilt;
  syncTuning(); reset();
});
$('route').addEventListener('change', (event) => { route = event.target.value; save('hill-delivery-route', route); reset(); });
function syncTuning() {
  for (const id of ['gravity', 'grip', 'acceleration', 'tilt']) { $(id).value = tuning[id]; $(`${id}Value`).textContent = tuning[id]; }
  $('camera').value = tuning.camera; $('cameraValue').textContent = tuning.camera;
  save('hill-delivery-tuning', tuning);
}
for (const id of ['gravity', 'grip', 'acceleration', 'tilt']) $(id).addEventListener('input', () => { tuning[id] = +$(id).value; $(`${id}Value`).textContent = tuning[id]; save('hill-delivery-tuning', tuning); });
$('camera').addEventListener('input', () => { tuning.camera = +$('camera').value; $('cameraValue').textContent = tuning.camera; save('hill-delivery-tuning', tuning); });
$('saveTuning').addEventListener('click', () => { save('hill-delivery-tuning', tuning); announce('조절값을 이 브라우저에 저장했습니다. 실습 기록에도 수치를 적어 주세요.'); });

function showStep(index) {
  selectedStep = index;
  const step = STEPS[index];
  document.querySelectorAll('.step-tab').forEach((tab, i) => { tab.setAttribute('aria-current', i === index ? 'step' : 'false'); tab.classList.toggle('active', i === index); });
  $('stepNumber').textContent = `실습 ${index + 1} / 11`;
  $('stepTitle').textContent = step.title;
  $('stepWhy').textContent = step.why;
  $('stepChoice').textContent = step.choice;
  $('stepAction').textContent = step.action;
  $('stepCheck').textContent = step.check;
  $('stepFile').textContent = step.file;
  $('stepPrompt').textContent = step.prompt;
  $('notes').value = journal[index]?.notes || '';
  $('selfCheck').checked = Boolean(journal[index]?.checked);
  $('stepProgress').textContent = `${Object.values(journal).filter((entry) => entry.checked).length} / 11개 직접 확인 표시`;
  $('previous').disabled = index === 0; $('next').disabled = index === 10;
}
const tabs = $('stepTabs');
STEPS.forEach((step, index) => {
  const button = document.createElement('button');
  button.type = 'button'; button.className = 'step-tab'; button.textContent = `${index + 1}. ${step.short}`;
  button.addEventListener('click', () => showStep(index)); tabs.append(button);
});
$('previous').addEventListener('click', () => showStep(Math.max(0, selectedStep - 1)));
$('next').addEventListener('click', () => showStep(Math.min(10, selectedStep + 1)));
$('notes').addEventListener('input', () => { journal[selectedStep] = { ...journal[selectedStep], notes: $('notes').value }; save('hill-delivery-journal', journal); });
$('selfCheck').addEventListener('change', () => {
  journal[selectedStep] = { ...journal[selectedStep], checked: $('selfCheck').checked, notes: $('notes').value };
  save('hill-delivery-journal', journal); showStep(selectedStep);
});
$('copyPrompt').addEventListener('click', async () => {
  try { await navigator.clipboard.writeText(STEPS[selectedStep].prompt); $('copyPrompt').textContent = '복사됨'; setTimeout(() => $('copyPrompt').textContent = '프롬프트 복사', 1500); }
  catch { $('stepPrompt').focus(); }
});
$('exportJournal').addEventListener('click', () => {
  const body = ['# 언덕 너머 배달 — 내 실습 기록', '', '각 단계의 직접 확인 표시는 자기 점검이며 자동 검사가 아닙니다.', ''];
  STEPS.forEach((step, index) => body.push(`## ${index + 1}. ${step.title}`, `- 보관 파일: ${step.file}`, `- 직접 확인: ${journal[index]?.checked ? '예' : '아니요'}`, '', journal[index]?.notes || '(기록 없음)', ''));
  const link = document.createElement('a'); link.href = URL.createObjectURL(new Blob([body.join('\n')], { type: 'text/markdown' }));
  link.download = 'hill-delivery-journal.md'; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
});
$('mode').value = mode; $('route').value = route;
syncTuning(); reset(); showStep(0); requestAnimationFrame(frame);
