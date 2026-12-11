import {mountShell} from './shell.mjs';
import {localDay,shiftDay,consecutiveDays} from './calendar.mjs';
import {createGameAudio,motionEnabled,vibrate} from './game-feedback.mjs';
import {feedbackFor,mountCrystalEffects} from './crystal-effects.mjs?v=4';
import {empty,difficulties,cellsAt,place,hasMove,deal,puzzle,verify,alternative} from './engine.mjs';
import {tutorialVersion,tutorialSteps,tutorialSetup,tutorialNextHand,tutorialOnLaunch} from './tutorial.mjs?v=ux2';
import {placementAim,pieceGeometry,tapOrigin,dragOffset,pointerAim,releasePlacement,bindPointerCancellation} from './placement.mjs?v=ux2';
import {stagePuzzle as oldDailyPuzzle} from './prototype-bank.mjs?v=redesign1';
import {firstUnclearedStage,isStageCleared,nextStage,stageAddress,stageCounts,stageId,stagePage,stagePageSize,stagePieceCount,stageProgress,stagePuzzle,stageTotal} from './open-stage-bank.mjs?v=ux1';
import {levelAt,nextLevelIn,multiplier,pointsAt,progressiveDeal,verifyChallenge} from './prototype-rules.mjs?v=redesign1';

const key='app016-crystal-redesign-prototype-v1';
let stored;
try { stored=JSON.parse(localStorage.getItem(key)); if(!stored){const old=JSON.parse(localStorage.getItem('app016-crystal-preview-v1'));if(old)stored={settings:old.settings,tutorialVersion:old.tutorialVersion||0,onboardingDisposition:old.onboardingDisposition,tutorialPromptVersion:old.tutorialPromptVersion||0};} } catch {}
const defaults={difficulty:1,sound:true,vibration:true,motion:true};
const data={normal:null,challenge:null,dailyGame:null,best:[0,0,0],replay:0,stages:{},daily:{},tutorialVersion:0,tutorialPromptVersion:0,...stored,
  settings:{...defaults,...stored?.settings}};
if(!data.openStageVersion){
  data.archiveFixedHand={stages:{...data.stages},challenge:data.challenge?JSON.parse(JSON.stringify(data.challenge)):null};
  data.stages=data.stages['0-1']?{'0-1':data.stages['0-1']}:{};
  if(data.challenge?.id==='0-1'){
    delete data.challenge.hands;delete data.challenge.route;
    data.challenge.openTray=true;
  }else data.challenge=null;
  data.openStageVersion=1;
}
if(data.openStageVersion===1){
  data.archiveOpenV1={stages:{...data.stages},challenge:data.challenge?JSON.parse(JSON.stringify(data.challenge)):null};
  data.stages=data.stages['0-1']?{'0-1':data.stages['0-1']}:{};
  if(data.challenge?.id!=='0-1')data.challenge=null;
  data.openStageVersion=2;
}
if(data.openStageVersion===2){
  data.archiveOpenV2={stages:{...data.stages},challenge:data.challenge?JSON.parse(JSON.stringify(data.challenge)):null};
  data.stages=data.stages['0-1']?{'0-1':data.stages['0-1']}:{};
  if(data.challenge?.id!=='0-1')data.challenge=null;
  data.openStageVersion=3;
}
if(data.openStageVersion===3){
  data.archiveOpenV3={stages:{...data.stages},challenge:data.challenge?JSON.parse(JSON.stringify(data.challenge)):null};
  data.stages=data.stages['0-1']?{'0-1':data.stages['0-1']}:{};
  if(data.challenge?.id!=='0-1')data.challenge=null;
  data.openStageVersion=4;
}
if(data.openStageVersion===4){
  data.archiveOpenV4={stages:{...data.stages},challenge:data.challenge?JSON.parse(JSON.stringify(data.challenge)):null};
  data.stages=Object.fromEntries(Object.entries(data.stages).filter(([id])=>/^[0-2]-1$/.test(id)));
  if(data.challenge&&!/^[0-2]-1$/.test(data.challenge.id))data.challenge=null;
  data.openStageVersion=5;
}
const settings=data.settings;
let storageError=false;
function save() {
  try { localStorage.setItem(key,JSON.stringify(data)); }
  catch { storageError=true; }
}
const el=(tag,cls='',value='')=>{
  const node=document.createElement(tag);
  node.className=cls;
  node.textContent=value;
  return node;
};
const control=(label,run,cls='')=>{
  const button=el('button',cls,label);
  button.type='button';
  button.onclick=run;
  return button;
};
const slot=name=>document.querySelector('[data-slot="'+name+'"]');
const audio=createGameAudio();
function silence() { audio.stop(); vibrate(settings,0); }

const shell=mountShell({features:{undo:false,hint:false,retry:false},onAction:action});
shell.setBanner(34,{preview:true});
const logo=el('img');
logo.src='./logo.svg';
logo.alt='';
shell.set('logo',logo);
shell.set('brand','✦');
shell.set('title','クリスタルブロックパズル');

const board=el('div','crystal-board');
board.setAttribute('role','group');
board.setAttribute('aria-label','8×8の盤面');
const squares=Array.from({length:64},(_,i)=>{
  const button=control('',e=>{if(e.detail===0) tapBoard(i%8,i>>3);},'square');
  button.dataset.cell=i;
  board.append(button);
  return button;
});
const fx=el('div','effects');
fx.setAttribute('aria-hidden','true');
const footprint=el('div','footprint');
footprint.setAttribute('aria-hidden','true');
const boardFrame=el('div','board-frame');
boardFrame.append(board,footprint,fx);
const tray=el('div','tray');
tray.setAttribute('role','group');
tray.setAttribute('aria-label','ピース');
const guide=el('div','coach');
guide.setAttribute('role','status');
const stepCount=el('strong','coach-count');
const coachTitle=el('strong','coach-title');
const instruction=el('p');
guide.append(coachTitle,stepCount,instruction);
const gameArea=el('div','game-area');
gameArea.append(tray,guide);
shell.set('game-extra',gameArea);
slot('board').append(boardFrame);
const message=el('span');
slot('message').append(message);
const effects=mountCrystalEffects(fx,settings,el);
function stopFeedback() { effects.reset(); silence(); }
function suspendInput() { resetDrag(); stopFeedback(); }
document.addEventListener('visibilitychange',()=>{if(document.hidden) suspendInput();});
window.addEventListener('pagehide',suspendInput);
let game, selected=-1, drag=null, completion, screen, notice='', detailBack=home;
const stagePages=stageCounts.map(()=>0);
let stageTier=0;
const gameScreen=board.closest('[data-screen=game]');
const resumeButton=slot('play-detail').closest('button');
const homeButton=gameScreen.querySelector('[data-action=home]');
const learned=()=>data.tutorialVersion>=tutorialVersion||data.onboardingDisposition==='completed';
const tutorialTarget=()=>game.mode==='tutorial'&&!game.tutorialBusy&&!game.end?
  tutorialSteps[game.played.length]:null;
const canUsePiece=i=>screen==='game'&&!game.end&&!!game.pieces[i]&&
  (game.mode!=='tutorial'||tutorialTarget()?.slot===i);

function home(focus) {
  if(screen==='game'&&game.mode==='tutorial'&&!learned()&&data.onboardingDisposition!=='skipped') {
    data.onboardingDisposition='skipped';
    save();
  }
  leaveGame();
  resumeButton.hidden=!data.normal;

  shell.set('play-detail',data.normal?difficulties[data.normal.difficulty]+' · Lv.'+levelAt(data.normal.difficulty,data.normal.round):'');
  const saved=data.challenge;
  const challengeResume=slot('challenge-detail').closest('button');
  challengeResume.hidden=!saved;
  shell.set('challenge-detail',saved?difficulties[saved.difficulty]+' · ステージ '+stageAddress(saved.id).number:'');
  if(data.normal) resumeButton.setAttribute('aria-label','通常プレイの続きから '+slot('play-detail').textContent);
  if(saved) challengeResume.setAttribute('aria-label','全消しチャレンジの続きから '+slot('challenge-detail').textContent);
  slot('tutorial-detail').hidden=learned();
  screen='home';
  shell.show(screen);
  if(focus) document.querySelector('[data-screen=home] [data-action='+focus+']')?.focus({preventScroll:true});
}

function leaveGame() {
  clearTimeout(completion);
  resetDrag();
  showFootprint();
  stopFeedback();
}

function detail(title,body,back=home) {
  leaveGame();
  detailBack=back;
  screen='detail';
  shell.set('detail-title',title);
  shell.set('detail-body',body);
  shell.show(screen);
}

function start(mode,difficulty=settings.difficulty,id='',force=false) {
  const saveSlot=mode==='stage'?'challenge':mode==='daily'?'dailyGame':null;
  if(saveSlot&&data[saveSlot]&&!force) {
    if(data[saveSlot].id===id) {if(mode==='stage') selectStagePage(id); enter(data[saveSlot]);return;}
    dialog('新しく始めますか？','同じモードの途中の盤面を上書きします。',[choice('新しく始める',()=>start(mode,difficulty,id,true),true),choice('戻る',close)],close);
    return;
  }
  const seed=mode==='normal'?Date.now().toString(36)+'-'+Math.random().toString(36).slice(2):mode+'-'+id;
  let setup;
  if(mode==='normal') {
    const board=empty();
    setup={board,...progressiveDeal(board,difficulty,0,seed+':0')};
  } else if(mode==='tutorial') {
    setup=tutorialSetup();
  } else {
    setup=mode==='stage'?stagePuzzle(id):id>='2026-12-10'?oldDailyPuzzle('1-'+(Array.from(id).reduce((a,c)=>a+c.charCodeAt(0),0)%3+1)):puzzle(difficulty,seed);
    if(!(setup.hands?verifyChallenge(setup):verify(setup.board,setup.pieces,setup.proof,{fullClear:true}))) throw new Error('Invalid puzzle');
    if(mode==='stage') selectStagePage(id);
  }
  const state={...setup,mode,difficulty,id,seed,round:0,score:0,combo:0,played:[]};
  snapshot(state);
  if(mode==='normal') { data.normal=state; save(); }
  else if(saveSlot){data[saveSlot]=state;save();}
  enter(state);
}
function snapshot(state) {
  const {board,pieces,proof,combo,score,round}=state;
  state.snapshot={board,pieces,proof,combo,score,round};
}
function enter(state) {
  leaveGame();
  game=state;
  selected=-1;
  notice='';
  screen='game';
  gameScreen.classList.toggle('tutorial',game.mode==='tutorial');
  const count=game.pieces.length;
  const cols=count<=3?3:count<=8?Math.ceil(count/2):count<=12?4:count<=15?5:6;
  gameScreen.style.setProperty('--open-cols',cols);
  gameScreen.classList.toggle('dense-tray',count>3);
  homeButton.textContent=game.mode==='tutorial'?'スキップ':'‹';
  homeButton.setAttribute('aria-label',game.mode==='tutorial'?'練習をスキップしてホームへ':
    game.mode==='stage'?'ステージ一覧に戻る':'ホーム');
  shell.set('game-title',({
    normal:'通常プレイ · '+difficulties[game.difficulty],
    stage:difficulties[game.difficulty]+' · ステージ '+game.id.split('-')[1],
    daily:game.id.replaceAll('-',' / '),replay:'再挑戦',tutorial:'あそびかた'
  })[game.mode]);
  render();
  shell.show(screen);
}

function render(scoreChanged=false) {
  const tutorial=game.mode==='tutorial';
  const target=tutorialTarget();
  const highlights=target?cellsAt(game.pieces[target.slot].shape,target.x,target.y):[];
  const targetCell=target?target.y*8+target.x+pieceGeometry(game.pieces[target.slot].shape).anchorX:-1;
  const puzzleMode=game.mode==='stage'||game.mode==='daily'||game.mode==='replay'&&game.goal==='clear';
  const animateScore=scoreChanged&&!document.hidden&&motionEnabled(settings);
  const score=el('div','meter-score');
  const remaining=game.pieces.filter(Boolean).length+(game.hands?3*(game.hands.length-game.round-1):0);
  if(puzzleMode) score.append(el('small','','目標'),el('strong','','全消し'));
  else score.append(el('small','','スコア'),el('strong',animateScore?'score-pop':'',game.score.toLocaleString()));
  const status=el('div','meter-right');
  if(game.mode==='normal'){
    const lv=levelAt(game.difficulty,game.round), left=nextLevelIn(game.difficulty,game.round);
    status.append(el('strong','level-label','Lv.'+lv+' · ×'+multiplier(lv).toFixed(1)),
      el('small','',left?'次まで '+left+' 組':'最高レベル'));
    score.append(el('small','best-inline','ベスト '+data.best[game.difficulty].toLocaleString()));
  } else if(puzzleMode) {
    status.append(el('strong','level-label','残り '+remaining+' ピース'));
  } else if(game.combo>1) {
    status.append(el('strong','combo',game.combo+' コンボ'));
  }
  const meter=slot('game-status');
  meter.replaceChildren(score,status);
  squares.forEach((square,i)=>{
    const color=game.board[i];
    const context=target&&(target.line==='row'&&(i>>3)===target.y||
      target.line==='column'&&i%8===target.x);
    square.className='square'+(color?' gem c'+color:'')+
      (highlights.includes(i)?' target':context?' line-context':'')+(i===targetCell?' target-anchor':'');
    square.disabled=!!game.end||tutorial&&(!target||i!==targetCell);
    square.setAttribute('aria-label',(i>>3)+1+'行 '+(i%8+1)+'列 '+(color?'配置済み':'空き'));
  });
  tray.replaceChildren(...Array.from({length:game.pieces.length},(_,i)=>{
    const piece=game.pieces[i];
    const button=control('',e=>{if(e.detail===0) select(i,true);},'piece');
    button.setAttribute('aria-label','ピース '+(i+1)+(piece?'、'+piece.shape.length+'マス':'、配置済み'));
    button.setAttribute('aria-pressed',String(i===selected));
    button.disabled=!canUsePiece(i);
    if(target?.slot===i) button.classList.add('target-piece');
    if(piece) {
      const preview=mini(piece);
      const {cols,rows}=pieceGeometry(piece.shape);
      preview.style.setProperty('--piece-width',cols);
      preview.style.setProperty('--piece-height',rows);
      button.append(preview);
      button.onpointerdown=e=>beginGesture(e,i,true);
    } else {
      button.classList.add('used');
      button.append(el('span','vacancy','✓'));
    }
    return button;
  }));
  guide.hidden=!tutorial;
  if(tutorial) {
    const index=game.played.length-(game.tutorialBusy||game.end?1:0);
    stepCount.textContent=(index+1)+' / '+tutorialSteps.length;
    coachTitle.textContent=target?target.title:'✓ '+notice;
    instruction.textContent=target?.guide||'';
  }
  updateMessage();
}
function mini(piece) {
  const element=el('span','mini');
  for(const [x,y] of piece.shape) {
    const cell=el('i','gem c'+piece.color);
    cell.style.gridArea=(y+1)+' / '+(x+1);
    element.append(cell);
  }
  const marker=el('span','aim-anchor','◇');
  marker.style.gridArea='1 / '+(pieceGeometry(piece.shape).anchorX+1);
  marker.setAttribute('aria-hidden','true');
  element.append(marker);
  return element;
}
function updateMessage(aim) {
  const label=aim?(aim.valid?'離して置く':'ここには置けません'):
    notice||(selected<0?'ドラッグ、またはピースを選ぶ':'◇を合わせて離す');
  if(message.textContent!==label) message.textContent=label;
}
function select(i,keyboard=false) {
  if(!canUsePiece(i)) return;
  selected=selected===i?-1:i;
  notice='';
  [...tray.children].forEach((b,index)=>b.setAttribute('aria-pressed',String(index===selected)));
  updateMessage();
  if(keyboard&&selected>=0) board.querySelector('button:enabled')?.focus({preventScroll:true});
}

function tapBoard(col,row) {
  if(drag||!canUsePiece(selected)) return;
  const {x,y}=tapOrigin(col,row,game.pieces[selected].shape);
  commit(selected,x,y,true);
  if(game.mode!=='tutorial'&&!game.end&&selected<0) {
    (tray.querySelector('button:enabled')||gameScreen.querySelector('[data-action=pause]')).focus({preventScroll:true});
  }
}

function gridGeometry() {
  const {left,top,width,height}=squares[0].getBoundingClientRect();
  const {right,bottom}=squares[63].getBoundingClientRect();
  return {left,top,right,bottom,width,height,stepX:squares[1].getBoundingClientRect().left-left,
    stepY:squares[8].getBoundingClientRect().top-top};
}

function sizeFootprint(node,grid) {
  const {width,height,stepX,stepY}=grid;
  Object.assign(node.style,{gridAutoColumns:width+'px',gridAutoRows:height+'px',
    columnGap:(stepX-width)+'px',rowGap:(stepY-height)+'px'});
}

function showFootprint(aim,i,grid) {
  footprint.replaceChildren();
  if(!aim) return;
  grid??=gridGeometry();
  const rect=boardFrame.getBoundingClientRect();
  const shape=mini(game.pieces[i]);
  shape.classList.add('aim-shape');
  shape.classList.toggle('invalid-drop',!aim.valid);
  sizeFootprint(shape,grid);
  shape.style.left=(grid.left-rect.left+aim.x*grid.stepX)+'px';
  shape.style.top=(grid.top-rect.top+aim.y*grid.stepY)+'px';
  footprint.append(shape);
}

function beginGesture(event,i,fromTray) {
  if(!canUsePiece(i)||drag||!event.isPrimary||event.button!==0) return;
  event.preventDefault();
  notice='';
  const source=event.currentTarget, piece=game.pieces[i], grid=gridGeometry();
  const offset=fromTray?dragOffset(grid,piece.shape,event.pointerType!=='mouse'):null;
  const floating=fromTray?mini(piece):null;
  drag={i,id:event.pointerId,source,floating,grid,offset,startX:event.clientX,startY:event.clientY};
  if(floating) {
    floating.classList.add('floating-piece');
    floating.setAttribute('aria-hidden','true');
    sizeFootprint(floating,grid);
    floating.hidden=true;
    document.body.append(floating);
  }
  try { source.setPointerCapture(event.pointerId); } catch {}
  if(!fromTray) updateGesture(event);
}

board.addEventListener('pointerdown',event=>beginGesture(event,selected,false));
board.addEventListener('keydown',event=>{
  if(!event.target.matches('.square')) return;
  const delta={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[event.key];
  if(!delta) return;
  event.preventDefault();
  const cell=Number(event.target.dataset.cell);
  const x=cell%8+delta[0], y=(cell>>3)+delta[1];
  if(x>=0&&x<8&&y>=0&&y<8) squares[y*8+x].focus({preventScroll:true});
});

function getAim(event) {
  const piece=game.pieces[drag.i];
  const origin=pointerAim(event.clientX,event.clientY,drag.grid,piece.shape,drag.offset);
  return origin?placementAim(game.board,piece,origin.x,origin.y,tutorialTarget()):null;
}
function resetDrag() {
  if(!drag) return;
  const {source,id,floating}=drag;
  drag=null;
  floating?.remove();
  source.classList.remove('held');
  showFootprint();
  if(screen==='game') updateMessage();
  try { if(source.hasPointerCapture(id)) source.releasePointerCapture(id); } catch {}
}
const movedEnough=event=>Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)>=7;
const inViewport=event=>event.clientX>=0&&event.clientY>=0&&
  event.clientX<window.innerWidth&&event.clientY<window.innerHeight;
function updateGesture(event) {
  if(drag.offset&&!drag.moved) {
    if(!movedEnough(event)) return;
    drag.moved=true;
    drag.source.classList.add('held');
  }
  const aim=getAim(event);
  const {floating,offset,lastAim}=drag;
  if(aim?.x!==lastAim?.x||aim?.y!==lastAim?.y||aim?.valid!==lastAim?.valid) {
    showFootprint(aim,drag.i,drag.grid);
    drag.lastAim=aim;
  }
  if(floating) {
    floating.hidden=!!aim;
    if(!aim) floating.style.transform='translate3d('+
      (event.clientX-offset.x)+'px,'+(event.clientY-offset.y)+'px,0)';
  }
  updateMessage(aim);
}
// Window listeners also receive the gesture when pointer capture is unavailable.
window.addEventListener('pointermove',event=>{
  if(drag?.id!==event.pointerId) return;
  if(!inViewport(event)||(event.pointerType==='mouse'&&!(event.buttons&1))) resetDrag();
  else updateGesture(event);
},true);
window.addEventListener('pointerup',event=>{
  if(drag?.id!==event.pointerId) return;
  if(!inViewport(event)) { resetDrag(); return; }
  const {i,source}=drag;
  const trayTap=drag.offset&&!drag.moved&&!movedEnough(event);
  const aim=releasePlacement(drag,event.pointerId,trayTap?null:getAim(event));
  resetDrag();
  if(aim) commit(i,aim.x,aim.y);
  else if(trayTap&&source.contains(document.elementFromPoint(event.clientX,event.clientY))) select(i);
  else if(!trayTap&&game.mode!=='tutorial') {
    notice='ここには置けません。';
    updateMessage();
  }
},true);
bindPointerCancellation(window,()=>drag,resetDrag);
for(const surface of [tray,board]) surface.addEventListener('contextmenu',event=>event.preventDefault());

function commit(i,x,y,keyboard=false) {
  if(!canUsePiece(i)) return;
  const target=tutorialTarget();
  if(target&&(x!==target.x||y!==target.y)) return;
  const result=place(game.board,game.pieces[i],x,y,game.combo);
  if(!result) {
    notice='ここには置けません。';
    updateMessage();
    return;
  }
  resetDrag();
  showFootprint();
  const color=game.pieces[i].color;
  const {board,combo}=result;
  const priorLevel=game.mode==='normal'?levelAt(game.difficulty,game.round):game.mode==='replay'?game.replayLevel||1:1;
  const points=game.mode==='normal'||game.mode==='replay'&&game.replayLevel?pointsAt(result.points,priorLevel):result.points;
  result.points=points;
  game.board=board;
  game.combo=combo;
  game.score+=points;
  game.played.push({slot:i,x,y});
  game.pieces=game.pieces.map((piece,index)=>index===i?null:piece);
  const usedAll=!game.pieces.some(Boolean);
  if(target) {
    game.tutorialBusy=true;
    if(game.played.length===tutorialSteps.length) {
      data.tutorialVersion=tutorialVersion;
      data.onboardingDisposition='completed';
      save();
    }
  } else if(game.mode==='normal') {
    data.best[game.difficulty]=Math.max(data.best[game.difficulty],game.score);
    if(usedAll) {
      const next=progressiveDeal(board,game.difficulty,++game.round,game.seed+':'+String(game.round));
      if(next) {
        Object.assign(game,next,{played:[]});
        snapshot(game);
      } else game.end='no-deal';
    } else if(!hasMove(board,game.pieces)) game.end='blocked';
    data.normal=game.end?null:game;
  } else {
    if(usedAll&&game.hands&&game.round+1<game.hands.length){
      game.round++;
      game.pieces=game.hands[game.round].slice();
      game.proof=game.route[game.round];
      game.played=[];
      snapshot(game);
      if(!hasMove(board,game.pieces)) game.end='blocked';
    } else if(usedAll) game.end=game.goal==='hand'||result.allClear?'clear':'remaining';
    else if(!hasMove(board,game.pieces)) game.end='blocked';
    if(game.end==='clear' && game.mode==='stage') data.stages[game.id]=Math.max(game.score,data.stages[game.id]||0);
    if(game.end==='clear' && game.mode==='daily') data.daily[game.id]=Math.max(game.score,data.daily[game.id]||0);
    if(game.mode==='replay') data.replay=Math.max(game.score,data.replay);
    if(game.mode==='stage') data.challenge=game.end?null:game;
    if(game.mode==='daily') data.dailyGame=game.end?null:game;
  }
  if(!target) save();
  selected=-1;
  notice=result.allClear?'全消し！ +'+points:result.lines?result.lines+' ライン消去 · +'+points:'+'+points+' 点';
  if(game.mode==='normal'&&levelAt(game.difficulty,game.round)>priorLevel&&!game.end) notice='LEVEL UP! Lv.'+levelAt(game.difficulty,game.round)+' · ×'+multiplier(levelAt(game.difficulty,game.round)).toFixed(1);
  if(target) notice=result.allClear?'全消し！ 盤面が空になりました。':
    combo>1?'縦一列が消えて、'+combo+'コンボ！':result.rows.length?'横一列が消えました！':'空きマスに置けました。';
  render(true);
  const feedback=feedbackFor(result);
  if(!document.hidden) {
    void audio.play(settings,feedback.notes,{gap:feedback.gap,duration:feedback.tail,volume:feedback.volume});
    vibrate(settings,feedback.buzz);
  }
  const delay=effects.show(result,feedback,color);
  if(target) completion=setTimeout(()=>advanceTutorial(usedAll,keyboard),Math.max(delay,350));
  else if(game.end) completion=setTimeout(outcome,delay);
}

function advanceTutorial(usedAll,keyboard) {
  game.tutorialBusy=false;
  if(game.played.length===tutorialSteps.length) {
    game.end='clear';
    outcome();
    return;
  }
  if(usedAll) game.pieces=tutorialNextHand();
  notice='';
  render();
  if(keyboard) tray.querySelector('button:enabled')?.focus({preventScroll:true});
}

const close=()=>shell.overlay.close();
function dialog(title,content,buttons,onEscape=close) {
  close();
  shell.overlay.open({title,content,buttons,onEscape});
}
const choice=(label,run,primary=false)=>({label,run,primary});
function outcome() {
  if(screen!=='game'||!game.end) return;
  const current=game;
  if(current.mode==='tutorial') {
    const summary=el('div','tutorial-summary');
    summary.append(el('p','','横・縦の列をそろえて消し、続けて消すとコンボ。盤面が空になれば全消しです。'),
      el('p','','通常プレイは3つ置くと次の3つが出る、ハイスコアへの挑戦です。'),
      el('p','','全消しチャレンジは最初から見えている全ピースを使い切り、最後に盤面を空にするとクリアです。'));
    dialog('練習クリア！',summary,[choice('ホームへ',home,true)],home);
    return;
  }
  const fullClear=current.mode!=='normal'&&current.goal!=='hand';
  const prior=current.end!=='clear'&&!current.hands&&!current.openTray&&alternative(current.snapshot,current.played,fullClear);
  const reason={
    clear:current.goal==='hand'?'3つすべてのピースを配置しました。':'全ピースを使用して、盤面のクリスタルをすべて消しました。',
    blocked:'残ったピースを置ける空きがありません。',
    'no-deal':'3つのピースを置ける新しい組み合わせがありません。',
    remaining:current.board.filter(Boolean).length+' マス残りました。'
  }[current.end];
  const content=el('div','result',reason);
  content.append(el('strong','result-score',current.score.toLocaleString()+' 点'));
  if(prior) content.append(el('p','analysis',fullClear?'今回の3ピースには、全消しできる別の置き方がありました。':'最後の配布には、3つすべてを置ける別の置き方がありました。'));
  const buttons=[];
  if(current.mode==='normal') buttons.push(choice('新しく始める · '+difficulties[current.difficulty],
    ()=>start('normal',current.difficulty),true));
  if(current.mode==='stage'&&current.end==='clear') {
    const next=nextStage(current.id);
    if(next) buttons.push(choice('次のステージ',()=>start('stage',stageAddress(next).difficulty,next),true));
  }
  if(current.mode==='daily'||current.mode==='stage'&&current.end!=='clear') {
    buttons.push(choice('もう一度挑戦',()=>start(current.mode,current.difficulty,current.id,true),!buttons.length));
  }
  if(prior) buttons.push(choice('同じ場面を再挑戦',()=>enter({
    ...current,...prior,mode:'replay',score:0,played:[],end:null,goal:fullClear?'clear':'hand',replayLevel:current.mode==='normal'?levelAt(current.difficulty,prior.round):current.replayLevel
  }),!buttons.length));
  if(current.mode==='stage') buttons.push(choice('ステージ一覧',()=>stages('[data-stage-id="'+game.id+'"]')));
  buttons.push(choice('ホームへ',home,!buttons.length));
  dialog(current.end==='clear'?'クリア！':current.mode==='stage'?'チャレンジ失敗':'プレイ終了',
    content,buttons,current.mode==='stage'?stages:home);
}

function list() { return el('div','detail-list'); }
function selectStagePage(id) {
  const {difficulty,number}=stageAddress(id);
  stageTier=difficulty;
  stagePages[difficulty]=Math.floor((number-1)/stagePageSize);
}

function challengeMenu(restoreTier=false) {
  const body=el('div','detail-list difficulty-list');
  const progress=stageProgress(data.stages);
  difficulties.forEach((name,tier)=>{
    const card=control('',()=>{
      stageTier=tier;
      stages();
    },'difficulty-card');
    const meter=el('progress');
    meter.max=stageCounts[tier];
    meter.value=progress[tier];
    meter.setAttribute('aria-label',name+'のクリア進捗');
    card.append(el('strong','',name),el('small','',progress[tier]+' / '+stageCounts[tier]+' クリア'),meter);
    body.append(card);
  });
  detail('全消しチャレンジ',body,()=>home('stages'));
  if(restoreTier) body.children[stageTier].focus({preventScroll:true});
}

function stages(focus) {
  const body=el('div','detail-list stage-list');
  const d=stageTier, page=stagePages[d];
  const progress=stageProgress(data.stages);
  const {count,first,last,pageCount}=stagePage(d,page);
  const nextUncleared=firstUnclearedStage(data.stages,d);
  const jump=control('未クリアへ',()=>{
    selectStagePage(nextUncleared);
    stages('[data-stage-id="'+nextUncleared+'"]');
  });
  jump.disabled=!nextUncleared;
  jump.dataset.stageJump='';
  const heading=el('div','stage-heading');
  heading.append(el('strong','',progress[d]+' / '+count+' クリア'),jump);
  const nav=el('div','stage-pagination');
  const pageButton=(label,direction,disabled)=>{
    const button=control(label,()=>{
      stagePages[d]+=direction;
      stages('[data-stage-page="'+direction+'"]:enabled');
    });
    button.disabled=disabled;
    button.dataset.stagePage=direction;
    return button;
  };
  const pageLabel=el('select','stage-page-select');
  pageLabel.setAttribute('aria-label','ステージのページ');
  for(let index=0;index<pageCount;index++){
    const range=stagePage(d,index);
    const option=el('option','',(index+1)+' / '+pageCount+' · '+range.first+'–'+range.last);
    option.value=index;
    pageLabel.append(option);
  }
  pageLabel.value=page;
  pageLabel.onchange=()=>{
    stagePages[d]=Number(pageLabel.value);
    stages('.stage-page-select');
  };
  nav.append(pageButton('前へ',-1,page===0),pageLabel,pageButton('次へ',1,page===pageCount-1));
  const cards=el('div','stage-cards');
  for(let n=first;n<=last;n++) {
    const id=stageId(d,n), complete=isStageCleared(data.stages,id);
    const button=control('',()=>start('stage',d,id),complete?'stage-complete':'');
    button.dataset.stageId=id;
    const saved=data.challenge?.id===id;
    const state=(complete?'クリア済み':'未クリア')+(saved?'、続きあり':'');
    button.setAttribute('aria-label','ステージ '+n+'、'+stagePieceCount(id)+'ピース、'+state);
    button.append(el('strong','',String(n)),el('small','',complete?(saved?'✓ 続き':'✓'):saved?'続き':'○'));
    cards.append(button);
  }
  body.append(heading,cards,nav);
  detail(difficulties[d]+'のステージ',body,()=>challengeMenu(true));
  if(focus) (body.querySelector(focus)||pageLabel).focus({preventScroll:true});
}
function calendar(offset=0,focus) {
  const today=localDay(), now=new Date();
  const month=new Date(now.getFullYear(),now.getMonth()+offset,1);
  const first=localDay(month), body=list(), nav=el('div','month-nav'), grid=el('div','calendar');
  const next=control('›',()=>calendar(offset+1,'next'));
  next.disabled=offset>=0;
  next.setAttribute('aria-label','翌月');
  const prev=control('‹',()=>calendar(offset-1,'previous'));
  prev.setAttribute('aria-label','前月');
  nav.append(prev,el('strong','',month.getFullYear()+'年 '+(month.getMonth()+1)+'月'),next);
  for(const label of '日月火水木金土') grid.append(el('small','',label));
  for(let i=0;i<month.getDay();i++) grid.append(el('span'));
  for(let day=0;day<31;day++) {
    const date=shiftDay(first,day);
    if(date.slice(0,7)!==first.slice(0,7)) break;
    const complete=Boolean(data.daily[date]);
    const button=control('',()=>start('daily',1,date),complete?'day-complete':'');
    button.append(el('span','',String(day+1)));
    if(date<=today) button.append(el('small','',complete?'✓':'·'));
    button.disabled=date>today;
    button.setAttribute('aria-label',date+(date===today?' 今日':'')+(complete?' クリア済み':date<=today?' 未クリア':''));
    if(date===today) button.setAttribute('aria-current','date');
    grid.append(button);
  }
  const legend=el('div','calendar-legend');
  legend.append(el('small','','□ 今日'),el('small','','✓ クリア済み'),el('small','','· 未クリア'));
  body.append(nav,grid,legend);
  detail('デイリーカレンダー',body,()=>home('calendar'));
  if(focus) (focus==='next'&&!next.disabled?next:prev).focus({preventScroll:true});
}
function records() {
  const body=list();
  const group=(title,entries)=>{
    const panel=el('section','kit-panel record-group');
    panel.append(el('h2','',title));
    for(const [label,value] of entries) {
      const row=el('p','record-row');
      row.append(el('span','',label),el('strong','',value));
      panel.append(row);
    }
    return panel;
  };
  const progress=stageProgress(data.stages);
  body.append(group('通常プレイのベスト',difficulties.map((name,i)=>[name,data.best[i].toLocaleString()+' 点'])),
    group('全消しチャレンジ · '+progress.reduce((sum,count)=>sum+count,0)+' / '+stageTotal,
      difficulties.map((name,i)=>[name,progress[i]+' / '+stageCounts[i]+' クリア'])),
    group('達成状況',[
      ['デイリー',Object.keys(data.daily).length+' 日クリア'],
      ['デイリー連続',consecutiveDays(localDay(),date=>!!data.daily[date])+' 日'],
      ['再挑戦ベスト',data.replay.toLocaleString()+' 点']
    ]));
  if(storageError) body.append(el('p','kit-panel','このブラウザーでは記録を保存できません。'));
  detail('自己記録',body,()=>home('records'));
}
function preferences() {
  const body=list();
  const panel=el('div','kit-panel settings-group');
  for(const [id,label] of [['sound','効果音'],['vibration','振動'],['motion','アニメーション']]) {
    const row=el('label','preference'), input=el('input');
    input.type='checkbox';
    input.setAttribute('role','switch');
    input.checked=settings[id];
    input.onchange=()=>{ if(!input.checked) silence(); settings[id]=input.checked; save(); };
    const track=el('span','switch-track');
    track.setAttribute('aria-hidden','true');
    row.append(el('span','',label),input,track);
    panel.append(row);
  }
  body.append(panel,el('small','detail-intro','効果音と振動は、対応する端末で動作します。'),
    control('あそびかたを試す',()=>start('tutorial')));
  detail('設定',body,()=>home('settings'));
}
function chooseDifficulty() {
  const body=el('div','detail-list difficulty-list');
  difficulties.forEach((label,d)=>{
    const level=levelAt(d,0);
    const card=control('',()=>{
      const begin=()=>{
        settings.difficulty=d;
        start('normal',d);
      };
      if(!data.normal) {
        begin();
        return;
      }
      dialog('新しく始めますか？','新しく始めると、途中の盤面は上書きされます。',
        [choice('新しく始める',begin,true),choice('戻る',close)],close);
    },'difficulty-card');
    card.append(el('strong','',label),el('small','','Lv.'+level+' から · ×'+multiplier(level).toFixed(1)));
    body.append(card);
  });
  detail('通常プレイ',body,()=>home('classic'));
}

function action(name) {
  if(screen==='game'&&game.mode==='tutorial'&&name!=='home'&&name!=='pause') return;
  switch(name) {
    case 'play':
      if(data.normal) enter(data.normal);
      break;
    case 'challenge-resume':
      if(data.challenge) {
        selectStagePage(data.challenge.id);
        enter(data.challenge);
      }
      break;
    case 'classic': chooseDifficulty(); break;
    case 'tutorial': start('tutorial'); break;
    case 'stages': challengeMenu(); break;
    case 'daily': start('daily',1,localDay()); break;
    case 'calendar': calendar(); break;
    case 'records': records(); break;
    case 'settings': preferences(); break;
    case 'pause':
      resetDrag();
      if(game.end) break;
      if(game.tutorialBusy) silence();
      else stopFeedback();
      dialog('一時停止',['normal','stage','daily'].includes(game.mode)?'途中の盤面は保存されます。':'ホームに戻ると、このプレイは終了します。',
        [choice('続ける',close,true),...(game.mode==='stage'?[choice('ステージ一覧',stages),choice('最初から',()=>{dialog('最初からやり直しますか？','現在の盤面を初期状態に戻します。',[choice('やり直す',()=>start('stage',game.difficulty,game.id,true),true),choice('続ける',close)]);})]:[]),choice(game.mode==='tutorial'?'スキップしてホームへ':'ホームへ',home)]);
      break;
    case 'back': detailBack(); break;
    case 'home':
      if(screen==='game'&&game.mode==='stage') stages('[data-stage-id="'+game.id+'"]');
      else home();
      break;
  }
}
save();
const onboarding=tutorialOnLaunch(data);
if(onboarding==='start') start('tutorial');
else {
  home();
  if(onboarding==='offer') {
    data.tutorialPromptVersion=tutorialVersion;
    save();
    dialog('あそびかたが新しくなりました','6ステップで置き方やコンボを練習できます。あとからホームでも試せます。',
      [choice('あそびかたを試す',()=>start('tutorial'),true),choice('あとで',close)]);
  }
}
