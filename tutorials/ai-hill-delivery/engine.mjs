export const COURSE_END = 8000;
export const LIMIT = 90;

export const MODES = Object.freeze({
  speed: { name: '속도형', acceleration: 125, grip: 0.76, tilt: 2.6, maxSpeed: 165, risk: 1.2 },
  grip: { name: '접지형', acceleration: 85, grip: 1.28, tilt: 1.7, maxSpeed: 125, risk: 0.72 },
  skill: { name: '기술형', acceleration: 105, grip: 0.91, tilt: 3.8, maxSpeed: 145, risk: 1 },
  route: { name: '경로형', acceleration: 100, grip: 1, tilt: 2.3, maxSpeed: 140, risk: 0.95 },
});

export function ground(x, route = 'ridge') {
  const long = Math.sin(x / 260) * 36;
  const short = Math.sin(x / 92) * 12;
  const hill = 58 * Math.exp(-(((x - 1250) / 310) ** 2));
  const fork = route === 'valley' && x > 1580 && x < 2650 ? -62 * Math.sin(Math.PI * (x - 1580) / 1070) : 0;
  return 370 - long - short - hill + fork;
}

export function slope(x, route) {
  return Math.atan2(ground(x + 4, route) - ground(x - 4, route), 8);
}

export function createRun(mode = 'grip', route = 'ridge') {
  if (!MODES[mode]) throw new Error('알 수 없는 시제품');
  return { mode, route, x: 40, speed: 0, angle: slope(40, route), wobble: 0,
    elapsed: 0, state: 'ready', reason: '', best: null };
}

export function update(run, input, dt, tuning = {}) {
  if (run.state !== 'playing') return run;
  dt = Math.max(0, Math.min(dt, 0.05));
  const spec = MODES[run.mode];
  const acceleration = Number.isFinite(+tuning.acceleration) ? +tuning.acceleration : spec.acceleration;
  const grip = Number.isFinite(+tuning.grip) ? +tuning.grip : spec.grip;
  const gravity = Number.isFinite(+tuning.gravity) ? +tuning.gravity : 1;
  const tilt = Number.isFinite(+tuning.tilt) ? +tuning.tilt : spec.tilt;
  const oldSlope = slope(run.x, run.route);
  const drive = input.accelerate ? acceleration : 0;
  const brake = input.brake ? 190 : 0;
  const drag = 18 + run.speed * 0.14;
  const climb = Math.sin(oldSlope) * gravity * 82;
  run.speed = Math.max(0, Math.min(spec.maxSpeed, run.speed + (drive - brake - drag - climb) * dt));
  run.x += run.speed * dt;
  const target = slope(run.x, run.route);
  const steering = (input.forward ? 1 : 0) - (input.backward ? 1 : 0);
  const crest = (target - oldSlope) * run.speed * spec.risk * 0.12;
  run.angle += ((target - run.angle) * grip * 3 + steering * tilt + crest) * dt;
  run.wobble = Math.abs(run.angle - target);
  run.elapsed += dt;
  if (run.wobble > 1.25) {
    run.state = 'lost'; run.reason = '차가 전복됐습니다';
  } else if (run.elapsed >= LIMIT) {
    run.state = 'lost'; run.reason = '시간이 끝났습니다';
  } else if (run.x >= COURSE_END) {
    run.state = 'won'; run.reason = '소포 배달 성공!';
  }
  return run;
}
