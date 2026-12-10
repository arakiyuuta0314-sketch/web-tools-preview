import {mountShell} from './shell.mjs';
import {localDay,shiftDay,consecutiveDays} from './calendar.mjs';
import {createGameAudio,motionEnabled,vibrate} from './game-feedback.mjs';
import {feedbackFor,mountCrystalEffects} from './crystal-effects.mjs?v=4';
import {empty,difficulties,cellsAt,place,hasMove,deal,puzzle,verify,alternative} from './engine.mjs';
import {tutorialVersion,tutorialSteps,tutorialSetup,tutorialNextHand,tutorialOnLaunch} from './tutorial.mjs?v=6';
import {stagePuzzle as oldDailyPuzzle} from './prototype-bank.mjs?v=redesign1';
import {nextStage,stageAddress,stageCounts,stageId,stageProgress,stagePuzzle,stageTotal} from './open-stage-bank.mjs?v=open5';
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
shell.set('subtitle','並べて消す、宝石のパズル。 · 新方式試遊');

const board=el('div','crystal-board');
board.setAttribute('role','group');
board.setAttribute('aria-label','8×8の盤面');
const squares=Array.from({length:64},(_,i)=>{
  const button=control('',()=>commit(selected,i%8,i>>3),'square');
  button.dataset.cell=i;
  board.append(button);
  return button;
});
const fx=el('div','effects');
fx.setAttribute('aria-hidden','true');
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
slot('board').append(board,fx);
const effects=mountCrystalEffects(fx,settings,el);
function stopFeedback() { effects.reset(); silence(); }
function suspendInput() { resetDrag(); stopFeedback(); }
document.addEventListener('visibilitychange',()=>{if(document.hidden) suspendInput();});
window.addEventListener('pagehide',suspendInput);
let game, selected=-1, drag=null, completion, screen, notice='';
const stagePageSize=30;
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

function home() {
  if(screen==='game'&&game.mode==='tutorial'&&!learned()&&data.onboardingDisposition!=='skipped') {
    data.onboardingDisposition='skipped';
    save();
  }
  leaveGame();
  resumeButton.hidden=!data.normal;
  shell.set('play-detail',data.normal?difficulties[data.normal.difficulty]+' · Lv.'+levelAt(data.normal.difficulty,data.normal.round)+' · '+data.normal.score.toLocaleString()+' 点':
    '');
  slot('tutorial-detail').hidden=learned();
  screen='home';
  shell.show(screen);
}

function leaveGame() {
  clearTimeout(completion);
  resetDrag();
  stopFeedback();
}

function detail(title,body) {
  leaveGame();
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
  gameScreen.classList.toggle('open-tray',!!game.openTray);
  const cols=game.pieces.length<=9?3:game.pieces.length<=12?4:game.pieces.length<=14?5:6;
  gameScreen.style.setProperty('--open-cols',cols);
  gameScreen.style.setProperty('--open-rows',Math.ceil(game.pieces.length/cols));
  gameScreen.classList.toggle('dense-tray',!!game.openTray&&game.pieces.length>3);
  homeButton.textContent=game.mode==='tutorial'?'スキップ':'‹';
  homeButton.setAttribute('aria-label',game.mode==='tutorial'?'練習をスキップしてホームへ':'ホーム');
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
  const puzzleMode=game.mode==='stage'||game.mode==='daily'||game.mode==='replay'&&game.goal==='clear';
  const animateScore=scoreChanged&&!document.hidden&&motionEnabled(settings);
  const score=el('div','meter-score');
  score.append(el('small','',puzzleMode?'目標':'スコア'),
    el('strong',animateScore&&!puzzleMode?'score-pop':'',puzzleMode?'盤面を全消し':game.score.toLocaleString()));
  const status=el('div','meter-right');
  if(game.mode==='normal'){
    const lv=levelAt(game.difficulty,game.round), left=nextLevelIn(game.difficulty,game.round);
    status.append(el('strong','level-label','Lv.'+lv+' · ×'+multiplier(lv).toFixed(1)),
      el('small','',left?'次まで '+left+' 組':'MAX · 最高レベル'));
    score.append(el('small','best-inline','ベスト '+data.best[game.difficulty].toLocaleString()+(game.combo>1?' · '+game.combo+'コンボ':'')));
  } else status.append(el('small','',puzzleMode?'残り '+(game.pieces.filter(Boolean).length+(game.hands?3*(game.hands.length-game.round-1):0))+' ピース · '+game.board.filter(Boolean).length+' マス':
    game.mode==='replay'?'ベスト '+data.replay.toLocaleString():'練習'),
    el('strong','combo',game.openTray?(game.pieces.length-game.pieces.filter(Boolean).length)+' / '+game.pieces.length+' 使用':game.hands?'配布 '+(game.round+1)+' / '+game.hands.length:game.combo>1?game.combo+' コンボ':''));
  const meter=slot('game-status');
  meter.replaceChildren(score,status);
  squares.forEach((square,i)=>{
    const color=game.board[i];
    const context=target&&(target.line==='row'&&(i>>3)===target.y||
      target.line==='column'&&i%8===target.x);
    square.className='square'+(color?' gem c'+color:'')+
      (highlights.includes(i)?' target':context?' line-context':'');
    square.disabled=tutorial&&i!==highlights[0];
    square.setAttribute('aria-label',(i>>3)+1+'行 '+(i%8+1)+'列 '+(color?'配置済み':'空き'));
  });
  tray.replaceChildren(...Array.from({length:game.pieces.length},(_,i)=>{
    const piece=game.pieces[i];
    const button=control('',()=>select(i),'piece');
    button.setAttribute('aria-label','ピース '+(i+1)+(piece?'、'+piece.shape.length+'マス':'、配置済み'));
    button.setAttribute('aria-pressed',String(i===selected));
    button.disabled=!canUsePiece(i);
    if(target?.slot===i) button.classList.add('target-piece');
    if(piece) {
      const preview=mini(piece);
      preview.style.setProperty('--piece-width',1+Math.max(...piece.shape.map(([x])=>x)));
      preview.style.setProperty('--piece-height',1+Math.max(...piece.shape.map(([,y])=>y)));
      button.append(preview);
      button.onpointerdown=e=>beginDrag(e,i);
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
  return element;
}
function updateMessage() {
  slot('message').textContent=notice||(selected<0?'ドラッグで配置 · タップで選択':'ピースの左上を置くマスをタップ');
}
function select(i) {
  if(!canUsePiece(i)) return;
  selected=selected===i?-1:i;
  notice='';
  [...tray.children].forEach((b,index)=>b.setAttribute('aria-pressed',String(index===selected)));
  updateMessage();
}

function beginDrag(event,i) {
  if(!canUsePiece(i)||drag||!event.isPrimary||event.button!==0) return;
  event.preventDefault();
  suppressClick=true;
  const source=event.currentTarget, piece=game.pieces[i];
  const floating=mini(piece);
  floating.classList.add('floating-piece');
  floating.setAttribute('aria-hidden','true');
  const {left,top,width,height}=squares[0].getBoundingClientRect();
  const stepX=squares[1].getBoundingClientRect().left-left;
  const stepY=squares[8].getBoundingClientRect().top-top;
  const pieceWidth=Math.max(...piece.shape.map(([x])=>x))*stepX+width;
  const pieceHeight=Math.max(...piece.shape.map(([,y])=>y))*stepY+height;
  drag={i,id:event.pointerId,source,floating,startX:event.clientX,startY:event.clientY,
    left,top,stepX,stepY,halfWidth:pieceWidth/2,halfHeight:pieceHeight/2,
    lift:event.pointerType==='mouse'?0:Math.max(height*1.4,pieceHeight/2+height*.3)};
  Object.assign(floating.style,{gridAutoColumns:width+'px',gridAutoRows:height+'px',
    columnGap:(stepX-width)+'px',rowGap:(stepY-height)+'px'});
  source.classList.add('held');
  document.body.append(floating);
  positionFloat(event);
  try { source.setPointerCapture(event.pointerId); } catch {}
}

function floatOrigin(event) {
  return [event.clientX-drag.halfWidth,event.clientY-drag.lift-drag.halfHeight];
}
function positionFloat(event) {
  const [x,y]=floatOrigin(event);
  drag.floating.style.transform=`translate3d(${x}px,${y}px,0)`;
}
function getAim(event) {
  const [left,top]=floatOrigin(event);
  const rawX=(left-drag.left)/drag.stepX, rawY=(top-drag.top)/drag.stepY;
  const target=tutorialTarget();
  const snapped=target&&Math.hypot(rawX-target.x,rawY-target.y)<=.75;
  const x=snapped?target.x:Math.round(rawX), y=snapped?target.y:Math.round(rawY);
  const cells=cellsAt(game.pieces[drag.i].shape,x,y);
  return {x,y,cells,valid:(!target||snapped)&&cells.every(i=>i>=0&&!game.board[i])};
}
function clearGhost() {
  squares.forEach(s=>s.classList.remove('ghost','invalid'));
}
function resetDrag() {
  if(!drag) return;
  const {source,id,floating}=drag;
  drag=null;
  floating.remove();
  source.classList.remove('held');
  clearGhost();
  try { if(source.hasPointerCapture(id)) source.releasePointerCapture(id); } catch {}
}
let suppressClick=false;
window.addEventListener('pointerdown',event=>{
  if(event.isPrimary&&!drag) suppressClick=false;
},true);
window.addEventListener('click',event=>{
  if(!suppressClick||event.detail===0) return;
  event.preventDefault();
  event.stopImmediatePropagation();
},true);
const movedEnough=event=>Math.hypot(event.clientX-drag.startX,event.clientY-drag.startY)>=7;
const inViewport=event=>event.clientX>=0&&event.clientY>=0&&
  event.clientX<window.innerWidth&&event.clientY<window.innerHeight;
// Window listeners also receive the gesture when pointer capture is unavailable.
window.addEventListener('pointermove',event=>{
  if(drag?.id!==event.pointerId) return;
  if(!inViewport(event)||(event.pointerType==='mouse'&&!(event.buttons&1))) { resetDrag(); return; }
  positionFloat(event);
  drag.moved||=movedEnough(event);
  if(!drag.moved) return;
  const {cells,valid}=getAim(event);
  clearGhost();
  drag.floating.classList.toggle('invalid-drop',!valid);
  cells.forEach(i=>{ if(i>=0) squares[i].classList.add(valid?'ghost':'invalid'); });
},true);
window.addEventListener('pointerup',event=>{
  if(drag?.id!==event.pointerId) return;
  if(!inViewport(event)) { resetDrag(); return; }
  const {i,source}=drag;
  const moved=drag.moved||movedEnough(event);
  const aim=moved?getAim(event):null;
  resetDrag();
  if(aim?.valid) commit(i,aim.x,aim.y);
  else if(moved&&game.mode!=='tutorial') {
    notice='ここには置けません。';
    updateMessage();
  } else if(!moved&&source.contains(document.elementFromPoint(event.clientX,event.clientY))) select(i);
},true);
function cancelPointer(event) { if(drag?.id===event.pointerId) resetDrag(); }
window.addEventListener('pointercancel',cancelPointer,true);
window.addEventListener('lostpointercapture',cancelPointer,true);
window.addEventListener('pointerout',event=>{ if(!event.relatedTarget) cancelPointer(event); },true);
window.addEventListener('blur',resetDrag);
window.addEventListener('resize',resetDrag);
tray.addEventListener('contextmenu',event=>event.preventDefault());

function commit(i,x,y) {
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
  if(target) completion=setTimeout(()=>advanceTutorial(usedAll),Math.max(delay,350));
  else if(game.end) completion=setTimeout(outcome,delay);
}

function advanceTutorial(usedAll) {
  game.tutorialBusy=false;
  if(game.played.length===tutorialSteps.length) {
    game.end='clear';
    outcome();
    return;
  }
  if(usedAll) game.pieces=tutorialNextHand();
  notice='';
  render();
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
      el('p','','通常プレイでは、3つ置くと次の3つが出ます。残りのピースをどこにも置けなくなると終了です。'));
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
  if(current.mode==='stage'||current.mode==='daily') {
    buttons.push(choice('最初から',()=>start(current.mode,current.difficulty,current.id,true),!buttons.length));
  }
  if(prior) buttons.push(choice('同じ場面を再挑戦',()=>enter({
    ...current,...prior,mode:'replay',score:0,played:[],end:null,goal:fullClear?'clear':'hand',replayLevel:current.mode==='normal'?levelAt(current.difficulty,prior.round):current.replayLevel
  }),!buttons.length));
  buttons.push(choice('ホームへ',home,!buttons.length));
  dialog(current.end==='clear'?'クリア！':'プレイ終了',content,buttons,home);
}

function list() { return el('div','detail-list'); }
function selectStagePage(id) {
  const {difficulty,number}=stageAddress(id);
  stageTier=difficulty;
  stagePages[difficulty]=Math.floor((number-1)/stagePageSize);
}

function stages(focus) {
  const body=el('div','detail-list stage-list');
  const tabs=el('div','stage-tabs');
  tabs.setAttribute('role','group');
  tabs.setAttribute('aria-label','難易度');
  const progress=stageProgress(data.stages);
  const isCleared=id=>Number.isFinite(data.stages[id])&&data.stages[id]>0;
  const d=stageTier, count=stageCounts[d], page=stagePages[d];
  const first=page*stagePageSize+1, last=Math.min(count,first+stagePageSize-1);
  const pageCount=Math.ceil(count/stagePageSize);
  let nextUncleared=null;
  for(let id='0-1';id;id=nextStage(id)) {
    if(!isCleared(id)) {
      nextUncleared=id;
      break;
    }
  }
  difficulties.forEach((name,tier)=>{
    const button=control(name,()=>{
      stageTier=tier;
      stages('[aria-pressed=true]');
    });
    button.append(el('small','',String(stageCounts[tier])+' ステージ'));
    button.setAttribute('aria-pressed',String(d===tier));
    button.dataset.stageTier=tier;
    tabs.append(button);
  });
  const jump=control('次の未クリアへ',()=>{
    selectStagePage(nextUncleared);
    stages('[data-stage-id="'+nextUncleared+'"]');
  });
  jump.disabled=!nextUncleared;
  jump.dataset.stageJump='';
  const group=el('section','kit-panel stage-group');
  const heading=el('div','stage-heading');
  heading.append(el('h2','',difficulties[d]),el('small','',progress[d]+' / '+count+' クリア'));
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
  const pageLabel=el('strong','',page+1+' / '+pageCount+' ページ');
  pageLabel.tabIndex=-1;
  nav.append(pageButton('前へ',-1,page===0),pageLabel,pageButton('次へ',1,page===pageCount-1));
  const cards=el('div','stage-cards');
  for(let n=first;n<=last;n++) {
    const id=stageId(d,n), complete=isCleared(id);
    const button=control('',()=>start('stage',d,id),complete?'stage-complete':'');
    button.dataset.stageId=id;
    button.append(el('strong','','ステージ '+n),el('small','',stagePuzzle(id).pieces.length+' ピース'),el('small','',complete?'✓ クリア':data.challenge?.id===id?'続きあり':'○ 未クリア'));
    cards.append(button);
  }
  group.append(heading,nav,cards);
  body.append(el('p','detail-intro','試遊15問 · 少しずつ難しくなる序盤ステージ'),tabs);
  if(data.challenge) body.append(control('続きから · '+difficulties[data.challenge.difficulty]+' '+data.challenge.id.split('-')[1],()=>start('stage',data.challenge.difficulty,data.challenge.id)));
  body.append(jump,group);
  detail('全消しチャレンジ',body);
  if(focus) (body.querySelector(focus)||pageLabel).focus();
}
function calendar(offset=0) {
  const today=localDay(), now=new Date();
  const month=new Date(now.getFullYear(),now.getMonth()+offset,1);
  const first=localDay(month), body=list(), nav=el('div','month-nav'), grid=el('div','calendar');
  const next=control('›',()=>calendar(offset+1));
  next.disabled=offset>=0;
  next.setAttribute('aria-label','翌月');
  const prev=control('‹',()=>calendar(offset-1));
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
    if(complete) button.append(el('small','','✓'));
    button.disabled=date>today;
    button.setAttribute('aria-label',date+(data.daily[date]?' クリア済み':''));
    if(date===today) button.setAttribute('aria-current','date');
    grid.append(button);
  }
  const legend=el('div','calendar-legend');
  legend.append(el('small','','○ 今日'),el('small','','✓ クリア済み'));
  body.append(nav,grid,legend);
  detail('デイリーカレンダー',body);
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
  body.append(group('通常プレイのベスト',difficulties.map((name,i)=>[name,data.best[i].toLocaleString()+' 点'])),
    group('達成状況',[
      ['全消しチャレンジ',stageProgress(data.stages).reduce((sum,count)=>sum+count,0)+' / '+stageTotal],
      ['デイリー',Object.keys(data.daily).length+' 日クリア'],
      ['デイリー連続',consecutiveDays(localDay(),date=>!!data.daily[date])+' 日'],
      ['再挑戦ベスト',data.replay.toLocaleString()+' 点']
    ]));
  if(storageError) body.append(el('p','kit-panel','このブラウザーでは記録を保存できません。'));
  detail('自己記録',body);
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
  detail('設定',body);
}
function chooseDifficulty() {
  dialog('通常プレイ','難易度を選んでスタート。',
    difficulties.map((label,d)=>choice(label+' · Lv.'+levelAt(d,0)+' / ×'+multiplier(levelAt(d,0)).toFixed(1),()=>{
      const begin=()=>{
        settings.difficulty=d;
        start('normal',d);
      };
      if(!data.normal) {
        begin();
        return;
      }
      dialog('新しく始めますか？','新しく始めると、途中の盤面は上書きされます。',
        [choice('新しく始める',begin,true),choice('戻る',chooseDifficulty)],chooseDifficulty);
    },d===settings.difficulty)).concat(choice('閉じる',close)));
}

function action(name) {
  if(screen==='game'&&game.mode==='tutorial'&&name!=='home'&&name!=='pause') return;
  switch(name) {
    case 'play':
      if(data.normal) enter(data.normal);
      break;
    case 'classic': chooseDifficulty(); break;
    case 'tutorial': start('tutorial'); break;
    case 'stages': stages(); break;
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
        [choice('続ける',close,true),...(game.mode==='stage'?[choice('最初から',()=>{dialog('最初からやり直しますか？','現在の盤面を初期状態に戻します。',[choice('やり直す',()=>start('stage',game.difficulty,game.id,true),true),choice('続ける',close)]);})]:[]),choice(game.mode==='tutorial'?'スキップしてホームへ':'ホームへ',home)]);
      break;
    case 'back':
    case 'home': home(); break;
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
