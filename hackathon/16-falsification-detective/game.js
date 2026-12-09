'use strict';

// 원작의 인물·거위 유통 경로를 따르되, 정확한 시각과 일부 장부는 게임용 각색이다.
const evidence = [
  {id:'E01',icon:'📰',title:'호텔의 도난 기사',short:'배관공 호너가 용의자로 지목됐다',full:'12월 22일, 호텔에서 푸른 석류석이 사라졌습니다. 현장에 있던 배관공 존 호너가 체포됐고, 호텔 직원 제임스 라이더가 처음으로 도난을 알렸습니다. 용의자라는 사실은 유죄의 증거가 아닙니다.',kind:'원작의 사건'},
  {id:'E02',icon:'💎',title:'거위 속의 보석',short:'피터슨의 아내가 손질하다 발견',full:'헨리 베이커가 길에서 놓친 거위를 피터슨의 집에서 손질하던 중, 목 부분에서 사라진 푸른 석류석이 나왔습니다. 이제 보석이 거위에 들어간 경로를 찾아야 합니다.',kind:'원작의 사건'},
  {id:'E03',icon:'🧾',title:'거위의 이동 경로',short:'양계장 → 시장 → 여관 → 베이커',full:'오크쇼트의 양계장에서 나온 거위는 브레킨리지의 시장 좌판, 알파 여관의 거위 모임을 거쳐 베이커에게 전달됐습니다. 양계장에 있던 때와 베이커가 받은 때를 구분하세요.',kind:'원작의 경로'},
  {id:'E04',icon:'🎩',title:'베이커의 반응',short:'원래 거위 대신 새 거위를 받았다',full:'홈즈가 베이커에게 다른 거위를 건네자 그는 기꺼이 받아들였습니다. 원래 거위의 남은 부분에도 관심을 보이지 않았습니다. 수상함을 낮추는 정황이지만, 이것만으로 무죄를 증명하지는 못합니다.',kind:'원작의 장면'},
  {id:'E05',icon:'🔒',title:'호너의 구금 기록',short:'도난 뒤부터 출하 때까지 구금',full:'게임용 시간 기록: 호너는 22일 저녁 체포된 뒤, 23일 오전 거위가 양계장을 떠날 때까지 구금돼 있었습니다. 그 기간에 양계장에 직접 가서 이 거위에 보석을 넣었다는 설명은 성립하지 않습니다.',kind:'게임용 각색'},
  {id:'E06',icon:'🍽️',title:'베이커의 근무·수령 기록',short:'출하 전 박물관 당직 · 출하 후 수령',full:'게임용 기록: 보석 도난 뒤부터 거위가 양계장을 떠날 때까지 베이커는 박물관 야간 당직 중이었습니다. 이후 여관에서 거위를 처음 받았습니다. 그가 출하 전에 양계장에 직접 가서 숨겼다는 설명과 충돌합니다.',kind:'게임용 각색'},
  {id:'E07',icon:'🏡',title:'라이더의 양계장 방문',short:'오크쇼트의 양계장에 들렀다',full:'라이더는 친척 오크쇼트의 양계장을 방문했습니다. 그는 거위가 시장으로 나가기 전 그곳에 갈 수 있었습니다. 방문 사실은 기회를 보여 주지만, 행동 자체를 입증하지는 않습니다.',kind:'원작의 동선'},
  {id:'E08',icon:'🪿',title:'특정 거위를 찾는 사람',short:'검은 줄무늬 꼬리의 거위를 추적',full:'라이더는 시장에서 검은 줄무늬 꼬리를 가진 거위의 행방을 거듭 물었습니다. 여러 거위 가운데 유독 한 마리에 집착한 이유는 무엇일까요?',kind:'원작의 단서'}
];

const hypotheses = [
  {id:'A',title:'헨리 베이커',claim:'베이커가 양계장 출하 전에 직접 거위에게 보석을 숨겼다.',prediction:'베이커가 출하 전 양계장에 직접 갈 수 있어야 한다.',refuter:'E06',reason:'그 기간 베이커는 박물관 당직 중이었고, 출하 뒤에야 거위를 받았습니다. 이 특정한 설명의 동선이 맞지 않습니다.'},
  {id:'B',title:'존 호너',claim:'호너가 도난 직후 양계장에 가서 직접 거위에게 보석을 숨겼다.',prediction:'호너가 도난 뒤부터 거위 출하 전까지 양계장에 갈 수 있어야 한다.',refuter:'E05',reason:'호너는 그 기간 내내 구금돼 있었습니다. 양계장에 직접 갔다는 설명과 충돌합니다.'},
  {id:'C',title:'제임스 라이더',claim:'라이더가 양계장에서 거위에게 보석을 숨겼다.',prediction:'출하 전에 양계장에 갈 기회가 있었고, 이후 해당 거위를 찾는 행동이 있어야 한다.',refuter:null,reason:'E07의 방문과 E08의 거위 추적은 이 설명과 맞습니다. 하지만 방문과 관심만으로 숨기는 순간을 본 것은 아닙니다.'}
];

const byId = id => document.getElementById(id);
const state = {opened:new Set(),selected:null,refuted:new Set(),activeEvidence:null};
const make = (tag,className,text) => {const node=document.createElement(tag);if(className)node.className=className;if(text)node.textContent=text;return node};
const moveTo = id => byId(id).scrollIntoView({behavior:'smooth',block:'start'});

function renderEvidence(){
  const box=byId('evidence');box.replaceChildren();
  for(const item of evidence){
    const button=make('button','clue'+(state.opened.has(item.id)?' open':''));
    button.type='button';button.dataset.evidence=item.id;
    button.setAttribute('aria-pressed',state.activeEvidence===item.id?'true':'false');
    const words=make('span','text');
    words.append(make('span','code',item.id+' · '+item.kind),make('strong','',item.title),make('span','summary',item.short));
    button.append(make('span','icon',item.icon),words);
    button.addEventListener('click',()=>{
      const firstFour=state.opened.size===3&&!state.opened.has(item.id);
      state.opened.add(item.id);state.activeEvidence=item.id;
      byId('detail').replaceChildren(make('div','detail-icon','✎'));
      const note=make('div');note.append(make('strong','',item.id+' · '+item.title),make('p','',item.full));byId('detail').append(note);
      render();box.querySelector('[data-evidence="'+item.id+'"]').focus({preventScroll:true});
      if(firstFour)announce('네 장을 읽었습니다. 이제 가설을 선택할 수 있습니다.');
    });
    box.append(button);
  }
}

function renderHypotheses(){
  const box=byId('hypotheses');box.replaceChildren();
  for(const h of hypotheses){
    const refuted=state.refuted.has(h.id),won=h.id==='C'&&state.refuted.size===2;
    const status=refuted?'반증됨':won?'잠정 생존':'검증 대기';
    const cls=refuted?' refuted':won?' survivor':state.selected===h.id?' selected':'';
    const button=make('button','hyp'+cls);button.type='button';button.dataset.hypothesis=h.id;
    button.disabled=state.opened.size<4||refuted||state.refuted.size===2;
    button.setAttribute('aria-pressed',state.selected===h.id?'true':'false');
    const head=make('span','hhead');head.append(make('b','',h.id+' · '+h.title),make('small','',status));
    button.append(head,make('span','prediction',h.claim+' 필요한 조건: '+h.prediction));
    button.addEventListener('click',()=>{
      state.selected=h.id;feedback('가설 '+h.id+'을(를) 골랐습니다.','이 설명이 요구하는 조건과 충돌하는 단서를 찾아보세요.','');
      renderHypotheses();renderChallenge();moveTo('testPanel');
    });
    box.append(button);
  }
}

function feedback(title,body,kind){
  const box=byId('feedback');box.className='feedback'+(kind?' '+kind:'');
  box.replaceChildren(make('strong','',title),make('p','',body));
}
function announce(message){byId('announce').textContent=message}

function renderChallenge(){
  byId('count').textContent=state.opened.size+' / 8 읽음';
  byId('score').textContent=state.refuted.size+' / 2';byId('progress').value=state.refuted.size;
  byId('next').hidden=state.opened.size<4;
  let prompt='먼저 단서 네 장을 읽어 보세요.';
  if(state.opened.size>=4)prompt=state.selected?'읽은 단서 가운데 모순되는 기록을 고르세요.':'가설 카드 하나를 골라 보세요.';
  if(state.refuted.size===2)prompt='두 설명을 반증했습니다. 남은 가설의 한계를 확인하세요.';
  byId('prompt').textContent=prompt;
  byId('review').hidden=!state.selected||state.refuted.size===2;
  const box=byId('choices');box.replaceChildren();
  if(!state.selected||state.refuted.size===2)return;
  for(const item of evidence.filter(x=>state.opened.has(x.id))){
    const button=make('button','action');button.type='button';
    button.append(make('span','code',item.id),document.createTextNode(item.title));
    button.addEventListener('click',()=>testEvidence(item.id));box.append(button);
  }
  if(!box.childElementCount)box.append(make('p','section-intro','읽은 단서가 없습니다.'));
}

function testEvidence(id){
  const h=hypotheses.find(x=>x.id===state.selected);if(!h)return;
  if(id===h.refuter){
    state.refuted.add(h.id);state.selected=null;
    feedback('반증 성공 · '+h.title,h.reason,'good');render();
    if(state.refuted.size===2){
      byId('result').hidden=false;byId('step2').classList.remove('active');byId('step3').classList.add('active');
      moveTo('result');announce('두 가설이 반증됐습니다. 잠정 결론을 읽어 보세요.');
    }else announce('한 가설이 반증됐습니다. 다른 가설도 시험해 보세요.');
    return;
  }
  if(h.id==='C')feedback('이 단서로는 반증할 수 없어요.',h.reason,'no');
  else feedback('아직 결정적인 모순이 아니에요.','이 단서는 '+h.title+'의 필요한 조건을 직접 깨지 못합니다. 인물의 이동 시간과 순서를 다시 살펴보세요.','no');
}

function render(){
  renderEvidence();renderHypotheses();renderChallenge();
  if(state.opened.size>=4&&state.refuted.size<2){byId('step1').classList.remove('active');byId('step2').classList.add('active')}
}

byId('next').addEventListener('click',()=>moveTo('theoryPanel'));
byId('review').addEventListener('click',()=>moveTo('theoryPanel'));
byId('reset').addEventListener('click',()=>{
  state.opened.clear();state.refuted.clear();state.selected=null;state.activeEvidence=null;
  const note=make('div');note.append(make('strong','','수사 메모'),make('p','','단서 카드를 고르면 원문과 살펴볼 점이 여기에 나타납니다.'));
  byId('detail').replaceChildren(make('div','detail-icon','✎'),note);
  feedback('홈즈의 메모','수상해 보이는 정황이 곧 반증은 아닙니다.','');
  byId('result').hidden=true;byId('step1').classList.add('active');byId('step2').classList.remove('active');byId('step3').classList.remove('active');
  render();moveTo('evidenceTitle');announce('수사가 처음부터 다시 시작됐습니다.');
});
render();
