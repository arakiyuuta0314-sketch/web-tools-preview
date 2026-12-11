import {mountShell} from './shell.mjs?_previewAsset=2';
import {nextUncleared,stageTotal} from './campaign.mjs?_previewAsset=2';
import {progressionOrder,stageOrderVersion} from './campaign-progression-v094.mjs?_previewAsset=2';
import {row,column,touches} from './engine.mjs?_previewAsset=2';
import {shiftDay,consecutiveDays} from './calendar.mjs?_previewAsset=2';
import {byId,tiers,jstDay,dailyPuzzle,start,operate,autoCross,validSession,hintFor} from './session.mjs?_previewAsset=2';
import {createGameAudio,motionEnabled,vibrate} from './game-feedback.mjs?_previewAsset=2';
import {excavate,collectHaul,resultPile,cancelEffects,DIG_MS,MISS_MS} from './mine-haul-effects-v094.mjs?_previewAsset=2';

import {practicePuzzle,practiceMark,practiceMiss,practiceSingle,createCoach,ruleDiagrams} from './tutorial.mjs?_previewAsset=2';

const key='app017.mine.v1';
const root=document.querySelector('#shell');
const settings={auto:true,sound:false,motion:true,vibration:true};
let stored, storageFailed=false;
try { stored=JSON.parse(localStorage.getItem(key)); } catch {}
for(const k of Object.keys(settings)) if(typeof stored?.settings?.[k]==='boolean') settings[k]=stored.settings[k];
const db={normal:validSession(stored?.normal,'normal')?stored.normal:null,
  daily:Object.create(null), records:[0,1,2].map(i=>{
    const saved=stored?.records?.[i];
    return Object.fromEntries(['clears','perfect','hints'].map(k=>[k,
      Number.isSafeInteger(saved?.[k])&&saved[k]>=0?saved[k]:0]));
  }), settings,
  clearedStages:[...new Set(Array.isArray(stored?.clearedStages)?stored.clearedStages.filter(id=>byId.has(id)):[])]};
if(db.normal?.result==='clear') recordStageClear(db.normal.puzzleId);
db.stageOrder=progressionOrder(stored?.stageOrder,stored?.stageOrderVersion,[...db.clearedStages,db.normal?.puzzleId]);
db.stageOrderVersion=stageOrderVersion;
if(stored?.tutorialCompleted===true) db.tutorialCompleted=true;
for(const [day,value] of Object.entries(stored?.daily??{})) if(validSession(value,'daily',day)) db.daily[day]=value;

const audio=createGameAudio();
const shell=mountShell({onAction:action});
shell.setBanner(36,{preview:true});
const select=s=>root.querySelector(s);
const slot=name=>select('[data-slot="'+name+'"]');
const control=name=>select('[data-action="'+name+'"]');
function el(tag,cls='',label='') {
  const node=document.createElement(tag);
  node.className=cls;
  node.textContent=label;
  return node;
}
function button(label,run,cls) {
  const b=el('button',cls,label);
  b.type='button';
  b.addEventListener('click',run);
  return b;
}
shell.set('subtitle','地層を読み解く、発掘ロジックパズル');
const stagePools=db.stageOrder.map(ids=>ids.map(id=>byId.get(id)));
const stageLabel=p=>tiers[p.tier-1]+' ステージ '+(db.stageOrder[p.tier-1].indexOf(p.id)+1);
const difficultyLabel=i=>tiers[i]+' '+(i+6)+'×'+(i+6);
for(const [i,pool] of stagePools.entries()) {
  const choice=el('button','kit-primary');
  choice.type='button';
  choice.dataset.action='difficulty-'+i;
  const count=pool.length+' ステージ';
  choice.setAttribute('aria-label',difficultyLabel(i)+'、'+count);
  choice.append(el('strong','',tiers[i]),el('span','',(i+6)+'×'+(i+6)),el('small','',count));
  slot('difficulties').append(choice);
}
for(const [name,label] of Object.entries({
  'classic-title':'遊び方','classic-description':'ルールと練習','classic-icon':'⛏',
  'daily-title':'今日の発掘','daily-description':'毎日ひとつの採掘場',
  'records-title':'発掘記録','records-description':'クリアとデイリー連続日数'
})) shell.set(name,label);

let screen, session, puzzle, board, tiles=[], clock=0, resultTimer, guide=-1, homeGuide=-1;
let hint, lastHint, detailReturn, coachBusy=false, practiceAdvance;
const coach=createCoach();
const motion=()=>motionEnabled(settings)&&!document.hidden;
function afterEffect(finish,duration) {
  resultTimer=setTimeout(()=>{
    resultTimer=undefined;
    finish();
  },duration);
}
function stopEffects(complete=false) {
  const pending=resultTimer!==undefined;
  clearTimeout(resultTimer);
  resultTimer=undefined;
  cancelEffects();
  if(practiceAdvance) practiceAdvance(complete);
  else if(complete&&pending) result();
}
function recordStageClear(id) {
  if(!db.clearedStages.includes(id)) db.clearedStages.push(id);
}
function save() {
  if(clock&&session?.result==='playing') {
    session.elapsed+=Math.max(0,Date.now()-clock);
    clock=Date.now();
  }
  try { localStorage.setItem(key,JSON.stringify(db)); }
  catch { storageFailed=true; }
}
function leave() {
  save();
  clock=0;
  stopEffects();
  audio.stop();
  vibrate(settings,0);
}
function show(name) {
  coach.clear();
  if(name!=='game') hint=null;
  document.body.dataset.screen=name;
  screen=name;
  shell.show(name);
}
function home(walk=false) {
  leave();
  guide=-1;
  const active=db.normal?.result==='playing';
  control('resume').hidden=!active;
  shell.set('resume-detail',active?
    stageLabel(byId.get(db.normal.puzzleId))+' · '+db.normal.found.length+'個 発掘済み':'');
  const today=db.daily[jstDay()];
  shell.set('daily-description',today?.result==='clear'?'今日は発掘済み':today?.result==='playing'?'今日の続きから':'毎日ひとつの採掘場');
  shell.set('rank',storageFailed?el('p','coach','この端末では進み具合を保存できません。'):null);
  show('home');
  homeGuide=walk?0:-1;
  drawHomeCoach();
}
const walkItems=[
  ['difficulty-0','初級・中級・上級から難易度を選ぶと、採掘場の一覧が開きます。'],
  ['resume','中断した通常の発掘を再開できます。'],
  ['daily','ここから今日の採掘場へ。デイリーの進み具合は日付ごとに保存されます。'],
  ['classic','ルールを読み返したり、練習をもう一度遊んだりできます。'],
  ['calendar','過去のデイリーや中断した発掘を開けます。'],
  ['records','クリア数や連続発掘日数を見られます。'],
  ['settings','自動除外、音、演出を切り替えられます。']
];
const visibleWalk=()=>walkItems.filter(([id])=>!control(id).hidden);
function completeTutorial() {
  db.tutorialCompleted=true;
  save();
}
function drawHomeCoach() {
  const items=visibleWalk();
  const active=items[homeGuide];
  const target=active?control(active[0]):null;
  for(const item of select('[data-screen=home]').querySelectorAll('button')) {
    item.disabled=Boolean(target)&&item!==target;
  }
  if(target) coach.show(target,active[1]+' ボタンを押して'+(homeGuide===items.length-1?'終了。':'次へ。'));
  else {
    coach.clear();
    control('difficulty-0').focus({preventScroll:true});
  }
}
function newGame(p,kind='normal',day=null) {
  leave();
  const s=start(p,kind,day);
  if(kind==='normal') db.normal=s;
  if(kind==='daily') db.daily[day]=s;
  play(s);
}
function play(s,preserveGuide=false) {
  leave();
  session=s;
  select('[data-screen=game]').classList.toggle('practice-game',s.kind==='practice');
  puzzle=byId.get(s.puzzleId);
  if(!preserveGuide) guide=s.kind==='practice'?0:-1;
  hint=null;
  lastHint=null;
  autoCross(s,puzzle,settings.auto);
  shell.set('game-title',s.kind==='daily'?s.day.slice(5).replace('-','月')+'日 採掘':s.kind==='practice'?'練習場':stageLabel(puzzle));
  board=el('div','mine-grid');
  board.style.setProperty('--n',puzzle.n);
  board.setAttribute('aria-label',puzzle.n+'×'+puzzle.n+'の採掘盤。行番号は左、列番号は上。');
  board.setAttribute('role','group');
  tiles=puzzle.regions.map((id,i)=>{
    const tile=button('',()=>tap(i),'tile');
    tile.dataset.cell=i;
    tile.dataset.area=id;
    if(i>=puzzle.n&&puzzle.regions[i-puzzle.n]!==id) tile.classList.add('edge-top');
    if(i%puzzle.n&&puzzle.regions[i-1]!==id) tile.classList.add('edge-left');
    board.append(tile);
    return tile;
  });
  const frame=el('div','mine-board-frame');
  frame.style.setProperty('--n',puzzle.n);
  for(const axis of ['columns','rows']) {
    const labels=el('div','mine-axis mine-'+axis);
    labels.setAttribute('aria-hidden','true');
    for(let i=1;i<=puzzle.n;i++) labels.append(el('span','',i));
    frame.append(labels);
  }
  frame.append(board);
  shell.set('board',frame);
  show('game');
  message('');
  draw();
  clock=s.result==='playing'?Date.now():0;
  save();
  if(s.result!=='playing') result();
}
function message(text) { shell.set('message',text); }
const position=i=>(row(i,puzzle.n)+1)+'行'+(column(i,puzzle.n)+1)+'列';
function draw() {
  const s=session, terminal=s.result!=='playing';
  const areas=new Set((hint?.step.houses??[]).filter(h=>h.t===2).map(h=>h.k));
  if(hint?.step.kind==='found'&&conflictReasons(hint.step.focus[0],hint.target)[0]==='同じエリア') {
    areas.add(puzzle.regions[hint.target]);
  }
  const status=el('span','counter');
  status.append(el('span','','発掘'),el('strong','',s.found.length+' / '+puzzle.n));
  const lives=el('span','lives',s.kind==='practice'?'ライフ無制限':'♥'.repeat(s.lives)+'♡'.repeat(3-s.lives));
  lives.setAttribute('aria-label',s.kind==='practice'?'ライフ無制限':'残りライフ '+s.lives);
  const meter=el('div','mine-meter');
  meter.append(status,lives);
  shell.set('game-status',meter);
  drawHint(areas.size>0);
  const step=[3,6].includes(guide)?practiceSingle(s):null;
  const target=guide===0?control('mark'):guide===1?tiles[practiceMark]:
    guide===2?control('dig'):guide===4?tiles[practiceMiss]:
    guide===5?control('hint'):step?tiles[step.place]:null;
  tiles.forEach((tile,i)=>{
    const state=s.found.includes(i)?'diamond':s.misses.includes(i)?'miss':s.manual.includes(i)?'mark':s.auto.includes(i)?'auto':'rock';
    if(tile.dataset.state!==state) {
      tile.dataset.state=state;
      tile.replaceChildren(el('i',state==='diamond'?'diamond':state==='miss'?'crater':'',state==='mark'||state==='auto'?'×':''));
      tile.firstChild.setAttribute('aria-hidden','true');
    }
    const evidence=hint?.step.focus.includes(i);
    const next=hint?.target===i?(hint.step.place===undefined?'exclude':'dig'):'';
    const area=areas.has(puzzle.regions[i]);
    tile.setAttribute('aria-label',position(i)+'、'+
      {diamond:'発掘済み',miss:'発掘跡',mark:'手動除外',auto:'自動除外',rock:'未調査'}[state]+
      (area?'、ヒントのエリア':'')+(evidence?'、ヒントの根拠':'')+(next==='exclude'?'、除外するマス':
        next==='dig'?(hint.correction?'、手動の×を外してから掘るマス':'、掘るマス'):''));
    tile.classList.toggle('hint-evidence',Boolean(evidence));
    tile.classList.toggle('hint-area',area);
    tile.classList.toggle('hint-dig',next==='dig');
    tile.classList.toggle('hint-exclude',next==='exclude');
    tile.disabled=terminal||(guide>=0&&tile!==target);
  });
  control('mark').setAttribute('aria-pressed',String(s.mode==='mark'));
  control('dig').setAttribute('aria-pressed',String(s.mode==='dig'));
  for(const id of ['mark','dig','hint','pause','home']) {
    control(id).disabled=(terminal&&id!=='home')||(guide>=0&&control(id)!==target);
  }
  const house=step?.houses[0];
  const reason=house?.cells.length===1?'1マスだけのエリアには必ずダイヤが入ります。':
    step?'ルールで入らない岩を除くと、'+explain(step):'';
  const dig=reason+' 光る岩を掘りましょう。';
  const copy=[
    '「除外」を選ぶと、岩に×を付けられます。',
    '1行3列にダイヤが入ります。同じ行の光る岩に×を付けましょう。',
    '「掘る」に切り替えてダイヤを発掘しましょう。',
    dig,
    '光る岩を掘って、不発弾の見本を見ましょう。',
    '不発弾を掘ると本番ではライフが1つ減ります。「ヒント」で次の手を見ましょう。',
    dig
  ];
  if(target) coach.show(target,copy[guide]);
  else coach.clear();
}
function tap(i) {
  if(guide>=0&&(coachBusy||tiles[i]!==coach.target)) return;
  const s=session;
  save();
  const outcome=operate(s,puzzle,i,settings.auto);
  if(outcome==='blocked'||outcome==='auto') {
    message(outcome==='auto'?'発掘済みのダイヤによる自動除外です。':'このマスは掘れません。手動の×は除外モードで外せます。');
    return;
  }
  if(guide>=0) { advancePractice(i,outcome); return; }
  hint=null;
  if(outcome!=='marked') lastHint=null;
  if(s.result==='clear'&&s.kind!=='practice') {
    if(s.kind==='normal') recordStageClear(s.puzzleId);
    const record=db.records[puzzle.tier-1];
    record.clears++;
    if(!s.misses.length) record.perfect++;
  }
  save();
  if(s.result!=='playing') clock=0;
  draw();
  message(outcome==='diamond'?'ダイヤ発見！':outcome==='miss'?'不発弾だ！': '');
  if(outcome==='diamond'||outcome==='miss') {
    const clear=s.result==='clear';
    audio.play(settings,clear?[392,523,659,784,1047]:outcome==='diamond'?[523,784,1047]:[165,110]);
    vibrate(settings,outcome==='diamond'?16:32);
    const animate=motion();
    let duration=MISS_MS;
    if(animate) {
      excavate(tiles[i],outcome);
      if(clear) duration=collectHaul(board,s.found,tiles);
    }
    if(s.result!=='playing') {
      if(animate) afterEffect(result,duration);
      else result();
    }
  }
}
function advancePractice(i,outcome) {
  if(outcome==='marked') { guide=2; draw(); return; }
  coachBusy=true;
  const target=tiles[i], clear=session.result==='clear', animate=motion();
  target.setAttribute('aria-disabled','true');
  message(outcome==='diamond'?'ダイヤ発見！':'不発弾だ！');
  audio.play(settings,outcome==='diamond'?[523,784,1047]:[165,110]);
  const state=outcome==='diamond'?'diamond':'miss';
  target.dataset.state=state;
  target.replaceChildren(el('i',state==='diamond'?'diamond':'crater'));
  target.firstChild.setAttribute('aria-hidden','true');
  let duration=outcome==='diamond'?DIG_MS:MISS_MS;
  if(animate) {
    excavate(target,outcome);
    if(clear) duration=collectHaul(board,session.found,tiles);
  }
  practiceAdvance=(showResult=true)=>{
    practiceAdvance=undefined;
    target.removeAttribute('aria-disabled');
    coachBusy=false;
    if(guide===3||guide===4) guide++;
    if(clear) { guide=-1; clock=0; }
    draw();
    if(clear&&showResult) result();
  };
  if(animate) afterEffect(practiceAdvance,duration);
  else practiceAdvance();
}
const houseLabel=({t,k})=>t===2?'明るいエリア':(k+1)+['行','列'][t];
function groupLabel(houses) {
  return houses[0].t===2?houses.length+'つの明るいエリア':houses.map(houseLabel).join('・');
}
function conflictReasons(a,b) {
  const {n,regions}=puzzle;
  return [
    row(a,n)===row(b,n)&&'同じ行',
    column(a,n)===column(b,n)&&'同じ列',
    regions[a]===regions[b]&&'同じエリア',
    touches(a,b,n)&&'隣接'
  ].filter(Boolean);
}
function explain(step,target=step.place) {
  const label=houseLabel;
  const [a,b]=step.houses??[];
  switch(step.kind) {
    case 'single': return label(a)+'でダイヤが入るのは'+position(target)+'だけです。';
    case 'locked': return label(a)+'の候補はすべて'+label(b)+'にあります。そこにダイヤは1個なので、×の岩は外せます。';
    case 'cover': {
      const rules=[...new Set(step.focus.map(i=>conflictReasons(i,target)[0]))];
      return label(a)+'のどの候補にダイヤがあっても、×の岩は'+rules.join('・')+'のルールで外せます。';
    }
    case 'hall': return groupLabel(step.houses.slice(0,step.split))+'のダイヤで'+
      groupLabel(step.houses.slice(step.split))+'が1個ずつ埋まります。×の岩はその候補の外です。';
    case 'found': {
      const [diamond]=step.focus;
      const reason=conflictReasons(diamond,target)[0];
      return position(diamond)+'の発掘済みダイヤと'+(reason==='隣接'?'隣り合っています。':reason+'です。');
    }
  }
}
function drawHint(hasArea) {
  const card=select('[data-slot=hint-card]');
  card.hidden=!hint;
  if(!hint) { card.replaceChildren(); return; }
  const {step,target,correction}=hint;
  const instruction=step.place===undefined?'「除外」で'+position(target)+'に×を付ける':
    correction?'「除外」で'+position(target)+'の手動×を外す → 「掘る」で同じマスを掘る':
      '「掘る」で'+position(target)+'を掘る';
  const legend=el('p','hint-legend');
  const isDig=step.place!==undefined;
  legend.append(el('span',isDig?'legend-dig':'legend-exclude',isDig?'⛏ 掘る場所':'× 除外する場所'),
    el('span','legend-evidence','根拠'));
  if(hasArea) legend.append(el('span','','明るい岩＝関連エリア'));
  card.replaceChildren(el('p','hint-action',instruction),el('p','hint-reason',explain(step,target)),legend);
}
function showHint() {
  if(hint) return;
  hint=hintFor(session,puzzle);
  if(!hint) { message('次の手を示せるヒントがありません。'); return; }
  const identity=hint.step.kind+':'+hint.target+':'+hint.step.focus.join(',');
  if(identity!==lastHint) {
    session.hints++;
    if(session.kind!=='practice') db.records[puzzle.tier-1].hints++;
    lastHint=identity;
    save();
  }
  message('');
  draw();
}
function popup(title,content,buttons,preview=false,onEscape) {
  shell.overlay.close();
  shell.overlay.open({title,content,buttons,preview:preview?{view:'盤面を見る',back:'結果に戻る'}:undefined,onEscape});
}
function result() {
  if(screen!=='game'||session.result==='playing'||coachBusy) return;
  cancelEffects();
  const s=session, clear=s.result==='clear';
  const walkHome=s.kind==='practice'&&!db.tutorialCompleted;
  const count=el('div','result-content');
  const icon=clear?resultPile(s.found.length):el('i','bomb');
  icon.setAttribute('aria-hidden','true');
  count.append(icon,el('strong','',s.found.length+' / '+puzzle.n+' 個 発掘'),
    el('p','', 'ミス '+s.misses.length+' · ヒント '+s.hints));
  const normalClear=clear&&s.kind==='normal';
  const cleared=new Set(db.clearedStages);
  const nextStage=normalClear?nextUncleared(stagePools[puzzle.tier-1],puzzle.id,cleared):null;
  const tierComplete=normalClear&&!nextStage;
  const campaignComplete=tierComplete&&db.stageOrder.every(ids=>ids.every(id=>cleared.has(id)));
  const next=()=>{
    if(s.kind==='practice') home(walkHome);
    else if(tierComplete) stagePage(puzzle.tier-1);
    else if(nextStage) newGame(nextStage);
    else if(clear) calendar(s.day);
    else newGame(puzzle,s.kind,s.day);
  };
  if(campaignComplete) count.append(el('p','',stageTotal+' / '+stageTotal+' ステージ達成'));
  const title=campaignComplete?'全ステージ制覇！':tierComplete?tiers[puzzle.tier-1]+' 全ステージクリア！':
    clear?'採掘成功！':'ライフがなくなった';
  const primary=s.kind==='practice'?(walkHome?'ホームの案内へ':'ホームに戻る'):
    tierComplete?'ステージ一覧':clear?(s.kind==='daily'?'カレンダー':'次の問題'):'同じ問題に再挑戦';
  popup(title,count,[
    {label:primary,primary:true,run:next},
    ...(s.kind==='practice'?[]:[{label:'ホーム',run:()=>home()}])
  ],true);
}
function pause() {
  leave();
  popup('採掘メニュー','進み具合は保存されています。',[
    {label:'採掘に戻る',primary:true,run:resume},
    {label:'設定',run:()=>detail('settings',()=>play(session,true))},
    {label:'やり直す',run:()=>popup('最初から掘りますか？','この採掘場の途中経過をリセットします。',[
      {label:'キャンセル',primary:true,run:resume},
      {label:'やり直す',run:()=>newGame(puzzle,session.kind,session.day)}],false,resume)},
    {label:'ホーム',run:()=>home()}
  ],false,resume);
}
function resume() {
  shell.overlay.close();
  clock=Date.now();
}
function detailPage(title,content,back=home) {
  leave();
  detailReturn=back;
  control('back').hidden=!back;
  shell.set('detail-title',title);
  const body=shell.set('detail-body',content);
  show('detail');
  body.scrollTop=0;
}
function selectStage(p) {
  if(db.normal?.result==='playing'&&db.normal.puzzleId===p.id) { play(db.normal); return; }
  if(db.normal?.result!=='playing') { newGame(p); return; }
  popup('新しい採掘場へ？','通常プレイの途中経過が置き換わります。',[
    {label:'キャンセル',primary:true,run:()=>shell.overlay.close()},
    {label:'新しく発掘',run:()=>newGame(p)}
  ],false,()=>shell.overlay.close());
}
function calendar(day=jstDay()) {
  const today=jstDay(), first=day.slice(0,7)+'-01';
  const prev=shiftDay(first,-1), next=new Date(Date.UTC(+first.slice(0,4),+first.slice(5,7),1)).toISOString().slice(0,10);
  const panel=el('div','detail-list');
  const nav=el('div','month-nav');
  const forward=button('翌月 ›',()=>calendar(next));
  forward.disabled=next>today;
  nav.append(button('‹ 前月',()=>calendar(prev)),el('strong','',first.slice(0,4)+'年'+Number(first.slice(5,7))+'月'),forward);
  const grid=el('div','calendar');
  for(const d of '日月火水木金土') grid.append(el('small','',d));
  for(let i=0;i<new Date(first+'T00:00:00Z').getUTCDay();i++) grid.append(el('span'));
  for(let d=first;d<next;d=shiftDay(d,1)) {
    const date=d, saved=db.daily[date], state=saved?.result;
    const icon=state==='clear'?'◆':state==='playing'?'…':state==='failed'?'×':'';
    const b=button(String(Number(date.slice(8)))+icon,()=>daily(date));
    b.disabled=date>today;
    b.setAttribute('aria-label',date+(state==='clear'?' クリア':state==='playing'?' 途中':state==='failed'?' 失敗':''));
    if(date===today) b.setAttribute('aria-current','date');
    if(icon) b.classList.add('day-'+state);
    grid.append(b);
  }
  const legend=el('div','calendar-legend');
  for(const [state,label] of [['clear','◆ クリア'],['playing','… 途中'],['failed','× 再挑戦'],['today','今日']]) {
    legend.append(el('small','day-'+state,label));
  }
  panel.append(nav,grid,legend);
  detailPage('発掘カレンダー',panel);
}
function daily(day=jstDay()) {
  if(db.daily[day]) play(db.daily[day]);
  else newGame(dailyPuzzle(day),'daily',day);
}
function metrics(items) {
  const card=el('div','kit-panel record-metrics');
  for(const [label,value] of items) {
    const item=el('div');
    item.append(el('small','',label),el('strong','',value));
    card.append(item);
  }
  return card;
}
function stagePage(i) {
  const name=tiers[i];
  const panel=el('div','stage-picker');
  const grid=el('div','stage-grid');
  grid.id='stage-grid-'+(i+1);
  const pool=stagePools[i];
  const cleared=new Set(db.clearedStages);
  const clearedCount=pool.filter(p=>cleared.has(p.id)).length;
  const active=pool.findIndex(p=>db.normal?.result==='playing'&&db.normal.puzzleId===p.id);
  const pageSize=20, pageCount=Math.ceil(pool.length/pageSize);
  const firstUncleared=pool.findIndex(p=>!cleared.has(p.id));
  let page=Math.floor(Math.max(0,active>=0?active:firstUncleared)/pageSize);
  const pager=el('div','stage-pager');
  const summary=el('div','stage-summary');
  const status=el('p','stage-range');
  status.setAttribute('role','status');
  const jump=el('select','stage-jump');
  jump.setAttribute('aria-label',name+' ページを選ぶ');
  jump.setAttribute('aria-controls',grid.id);
  for(let index=0;index<pageCount;index++) {
    const option=el('option','',(index+1)+' / '+pageCount+' ページ');
    option.value=String(index);
    jump.append(option);
  }
  jump.addEventListener('change',()=>{
    page=jump.selectedIndex;
    render();
  });
  const prev=button('前へ',()=>move(-1,prev,next),'stage-prev');
  const next=button('次へ',()=>move(1,next,prev),'stage-next');
  for(const b of [prev,next]) {
    b.setAttribute('aria-label',name+' '+b.textContent);
    b.setAttribute('aria-controls',grid.id);
  }
  function render() {
    const offset=page*pageSize;
    grid.replaceChildren(...pool.slice(offset,offset+pageSize).map((p,k)=>{
      const number=offset+k+1, current=offset+k===active;
      const complete=cleared.has(p.id);
      const b=button(String(number),()=>selectStage(p),complete?'stage-cleared':'');
      b.setAttribute('aria-label',name+' '+number+(complete?' クリア済み':'')+(current?' 続きから':''));
      if(current) b.setAttribute('aria-current','true');
      return b;
    }));
    status.textContent=(offset+1)+'–'+Math.min(offset+pageSize,pool.length)+' / '+pool.length;
    marker.hidden=active<offset||active>=offset+pageSize;
    jump.selectedIndex=page;
    prev.disabled=page===0;
    next.disabled=page===pageCount-1;
  }
  function move(delta,from,to) {
    page+=delta;
    render();
    if(from.disabled) to.focus({preventScroll:true});
  }
  const marker=el('small','stage-current','金枠は続きから');
  render();
  summary.append(status,el('small','stage-cleared-count','✓ クリア '+clearedCount+' / '+pool.length),marker);
  pager.append(prev,jump,next);
  panel.append(summary,grid,pager);
  detailPage(difficultyLabel(i),panel);
}
function detail(id,back=home) {
  const panel=el('div','detail-list');
  if(id==='classic') { tutorialIntro(); return; }
  if(id==='records') {
    const stages=new Set(db.clearedStages);
    const stageClears=stagePools.map(pool=>pool.filter(p=>stages.has(p.id)).length);
    const totalClears=stageClears.reduce((sum,count)=>sum+count,0);
    panel.append(el('h2','','通常ステージ'),metrics([['クリア',totalClears+' / '+stageTotal]]));
    const progress=el('div','kit-panel campaign-progress');
    for(const [i,pool] of stagePools.entries()) {
      const total=stageClears[i];
      const label=el('label','',tiers[i]+' '+total+' / '+pool.length);
      const bar=el('progress');
      bar.max=pool.length;
      bar.value=total;
      label.append(bar);
      progress.append(label);
    }
    panel.append(progress);
    const cleared=day=>db.daily[day]?.result==='clear';
    panel.append(el('h2','','デイリー'));
    panel.append(metrics([['発掘済み',Object.keys(db.daily).filter(cleared).length+'日'],['連続',consecutiveDays(jstDay(),cleared)+'日']]));
    panel.append(button('カレンダーを見る',()=>calendar()));
    tiers.forEach((name,i)=>{
      const r=db.records[i];
      panel.append(el('h2','',name),metrics([['クリア',r.clears+'回'],['ミスなし',r.perfect+'回'],['ヒント',r.hints+'回']]));
    });
  }
  if(id==='settings') for(const [k,label,desc] of [
    ['auto','自動除外','ダイヤが入らない岩に自動で×を付ける'],
    ['sound','効果音','発掘時に効果音を鳴らす'],
    ['motion','発掘アニメーション','発掘時に光や岩のかけらを表示'],
    ['vibration','振動','対応端末で発掘時に振動']
  ]) {
    const item=el('label','kit-panel preference');
    const copy=el('span','',label);
    copy.append(el('small','',desc));
    const input=el('input');
    input.type='checkbox';
    copy.lastChild.id='setting-'+k;
    input.setAttribute('role','switch');
    input.setAttribute('aria-label',label);
    input.setAttribute('aria-describedby',copy.lastChild.id);
    input.checked=settings[k];
    input.addEventListener('change',()=>{
      settings[k]=input.checked;
      if(k==='sound'&&!input.checked) audio.stop();
      if(k==='motion'&&!input.checked) stopEffects(true);
      if(k==='vibration'&&!input.checked) vibrate({vibration:true},0);
      if(k==='auto') for(const s of [db.normal,...Object.values(db.daily),session].filter(Boolean)) autoCross(s,byId.get(s.puzzleId),input.checked);
      save();
    });
    item.append(copy,input);
    panel.append(item);
  }
  detailPage({records:'発掘記録',settings:'設定'}[id],panel,back);
}
function tutorialIntro(first=false) {
  const panel=el('div','detail-list tutorial-intro');
  panel.append(el('p','','色と太線で区切られた採掘エリアを見ながら、すべてのダイヤを見つけよう。'),ruleDiagrams(),
    button('練習する',()=>newGame(practicePuzzle,'practice'),'kit-primary'));
  if(first) panel.append(button('チュートリアルをスキップ',()=>{ completeTutorial(); home(); }));
  detailPage('ダイヤの探し方',panel,first?null:home);
}
function action(id,target) {
  if(coach.target) {
    if(target!==coach.target||coachBusy) return;
    if(screen==='home') {
      if(++homeGuide===visibleWalk().length) {
        homeGuide=-1;
        completeTutorial();
      }
      drawHomeCoach();
      return;
    }
    if(id==='mark') { session.mode='mark'; guide=1; }
    if(id==='dig') { session.mode='dig'; guide=3; }
    if(id==='hint') { session.hints++; guide=6; }
    draw();
    return;
  }
  switch(id) {
    case 'home': home(); break;
    case 'back': detailReturn?.(); break;
    case 'difficulty-0': case 'difficulty-1': case 'difficulty-2':
      stagePage(Number(id.at(-1)));
      break;
    case 'resume': if(db.normal?.result==='playing') play(db.normal); break;
    case 'daily': daily(); break;
    case 'calendar': calendar(); break;
    case 'pause': pause(); break;
    case 'mark': case 'dig':
      session.mode=id==='dig'?'dig':'mark';
      save();
      draw();
      break;
    case 'hint': showHint(); break;
    default: detail(id);
  }
}
function restoreVisibleGame() {
  if(document.hidden||screen!=='game'||document.querySelector('dialog[open]')) return;
  if(session.result==='playing') clock=Date.now();
  else if(resultTimer===undefined) result();
}
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) leave();
  else restoreVisibleGame();
});
window.addEventListener('pagehide',leave);
window.addEventListener('pageshow',restoreVisibleGame);
window.matchMedia?.('(prefers-reduced-motion: reduce)')?.addEventListener?.('change',event=>{
  if(event.matches) stopEffects(!document.hidden);
});
if(db.tutorialCompleted) home();
else tutorialIntro(true);
