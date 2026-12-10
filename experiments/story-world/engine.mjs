// Original story; fixed state, optional participation, replayable local events.
export const episodes = [
  {title:'01 · 사라진 축제의 불빛', scene:'축제 전날, 모미가 등대의 불이 꺼진 것을 발견했다. 포루는 깨진 자물쇠 대신 젖은 바닥을 가리켰다.', dialogue:'“누가 훔친 게 아니라, 물이 들어온 걸까?”', choices:[['footprints','바닥의 발자국을 살핀다'],['lantern','이웃에게 등불을 빌린다']], ending:'둘은 불을 켜기 전에 먼저 안쪽을 살펴보기로 했다.'},
  {title:'02 · 서로 다른 시간의 단서', scene:'새벽에는 모미가 창틀을, 밤에는 포루가 창고를 살폈다. 둘은 게시판에 발견을 남겼다.', dialogue:'“같이 오지 않아도, 네가 남긴 단서를 이어 갈게.”', choices:[['window','열린 창문을 기록한다'],['rope','끊어진 밧줄을 기록한다']], ending:'창문과 밧줄은 같은 폭풍의 흔적이었다. 범인을 찾던 이야기가 수리 이야기로 바뀌었다.'},
  {title:'03 · 다시 돌아올 자리', scene:'등대지기는 축제를 취소하려 했다. 두 친구는 젖은 물건을 말리고 불빛을 옮길 작은 공간을 만들었다.', dialogue:'“모든 걸 원래대로 못 해도, 오늘의 자리는 만들 수 있어.”', choices:[['repair','등대 수리를 돕는다'],['picnic','마당에 작은 축제를 연다']], ending:'마을은 다시 모였다. 사라진 것은 불빛이 아니라, 혼자 해결해야 한다는 생각이었다.'}
];
export function replay(events) {
  if (!Array.isArray(events) || events.length > 1000) throw Error('잘못된 기록입니다.');
  const state = {seen:[], choices:{}, clues:[], complete:[], summary:'등대에 불이 꺼졌습니다.'};
  const ids = new Map();
  for (const e of events) {
    if (!e || typeof e.id !== 'string' || !e.id || e.id.length > 100 || !Number.isInteger(e.episode) || !episodes[e.episode] || !['read','choose'].includes(e.type)) throw Error('잘못된 사건입니다.');
    const canonical = JSON.stringify([e.type,e.episode,e.choice ?? null]);
    if (ids.has(e.id)) { if (ids.get(e.id) !== canonical) throw Error('동일 사건 ID가 충돌했습니다.'); continue; }
    ids.set(e.id,canonical);
    if (e.episode > 0 && !state.complete.includes(e.episode-1)) throw Error('이전 편을 먼저 읽어 주세요.');
    if (e.type === 'choose') {
      if (!episodes[e.episode].choices.some(([id])=>id===e.choice)) throw Error('없는 선택입니다.');
      if (state.complete.includes(e.episode) || state.choices[e.episode]) throw Error('이 편의 선택은 이미 마감됐습니다.');
      state.choices[e.episode]=e.choice; state.clues.push(e.choice);
    } else if (!state.complete.includes(e.episode)) state.complete.push(e.episode);
    state.seen.push(e.id);
    state.summary=episodes[e.episode].ending;
  }
  return state;
}
export function append(events,event) { replay([...events,event]); return [...events,event]; }
export function consequence(state) {
  const c=state.choices;
  return [c[0]==='footprints'?'발자국 끝에서 젖은 창틀을 발견했다.':c[0]==='lantern'?'빌린 등불 덕분에 밤에도 단서를 읽을 수 있었다.':'두 친구는 각자의 손전등으로 조용히 수리를 시작했다.',c[1]==='window'?'창문을 먼저 닫아 새 비를 막았다.':c[1]==='rope'?'밧줄을 묶어 흔들리는 창틀을 고정했다.':'둘의 기록을 합쳐 폭풍이 원인임을 알았다.',c[2]==='repair'?'등대는 작은 불빛부터 다시 켜졌다.':c[2]==='picnic'?'마당의 작은 축제가 마을의 새 전통이 됐다.':'수리가 끝날 때까지 이웃들이 번갈아 불빛을 맡았다.'];
}
