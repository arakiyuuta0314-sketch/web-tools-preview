import {stages} from './allclear-stages.mjs?_previewAsset=13';
import {move,replay,start,undo} from './allclear-game.mjs?_previewAsset=13';
import {feedbackFor,mountCrystalEffects} from './crystal-effects.mjs?_previewAsset=13';
import {placementAim,pieceGeometry,tapOrigin,dragOffset,pointerAim,releasePlacement,
  bindPointerCancellation} from './placement.mjs?_previewAsset=13';

const get=selector=>document.querySelector(selector);
const control=action=>get('[data-action='+action+']');
const play=get('#play'), picker=get('#stage-picker'), boardFrame=get('.board-frame');
const home=get('#home'), allclear=get('#allclear');
const difficultyOptions=get('#difficulty-options');
const board=get('.crystal-board'), tray=get('.tray'), message=get('.message'), footprint=get('.footprint');
const restartButton=control('restart'), nextButton=control('next'), undoButton=control('undo');
const resultDialog=get('#clear-result'), stageListButton=control('result-stages');
const practiceSkipButton=control('practice-skip');
const progressKey='app016-crystal-allclear-v1';
const stageIndices=new Map(stages.map((stage,index)=>[stage.id,index]));
const tutorialKey='app016-crystal-tutorial-v1';
const practiceStage={
  size:4,board:[5,5,5,0, 5,5,5,0, 0,0,0,0, 0,0,0,0],
  pieces:[{shape:[[0,0]],color:1},{shape:[[0,0]],color:2}]
};
const coach=get('#home-coach'), coachTarget=get('#coach-target');
let practice=null, coachStep=-1, practiceBoard=false;
const pageSize=20;
const endings={
  cleared:'',
  leftover:'宝石が残っています。一手戻すか、やり直せます。',
  blocked:'置ける場所がありません。一手戻すか、やり直せます。'
};

function el(tag,className='',label='') {
  const node=document.createElement(tag);
  node.className=className;
  node.textContent=label;
  return node;
}

function saveProgress() {
  try {
    localStorage.setItem(progressKey,JSON.stringify({completed:[...completed],archived:[...archived],...(current && {current})}));
  } catch {}
}

function readProgress() {
  const completed=new Set(), archived=new Set();
  try {
    const saved=JSON.parse(localStorage.getItem(progressKey));
    const lists=Array.isArray(saved)?[saved]:[saved?.completed,saved?.archived];
    for (const list of lists) if (Array.isArray(list)) {
      for (const id of list) if (Number.isSafeInteger(id) && id>=0) {
        (stageIndices.has(id)?completed:archived).add(id);
      }
    }
    const migrate=Array.isArray(saved) || (Array.isArray(saved?.completed) &&
      saved.completed.some(id=>archived.has(id))) || (Array.isArray(saved?.archived) &&
      saved.archived.some(id=>completed.has(id)));
    const entry=saved?.current;
    const index=stageIndices.get(entry?.stageId);
    const restored=index===undefined?null:replay(stages[index],entry.moves);
    const current=restored && restored.status!=='cleared' &&
      (entry.moves.length || !completed.has(entry.stageId)) ? entry : null;
    return {completed,archived,current,migrate:migrate || (entry!=null && !current)};
  } catch { return {completed,archived,migrate:false}; }
}

let {completed,archived,current,migrate}=readProgress();
if (migrate) saveProgress();
const tiers=[{size:4,name:'初級'},{size:6,name:'中級'},{size:8,name:'上級'}]
  .map(tier=>({...tier,entries:stages.flatMap((stage,index)=>stage.size===tier.size?[index]:[])}));
let stageIndex,stage,game,squares,effects;
let resultTimer, nextTouch=null;
let selected=-1, drag=null, notice='';
const canUsePiece=i=>game.status==='playing' && Boolean(game.pieces[i]) &&
  (!practice || i===practice.step);
let moves=[];
function persistBoard() {
  if(practice) return;
  current=game.status==='cleared' || (completed.has(stage.id) && !moves.length)
    ? null : {stageId:stage.id,moves};
  saveProgress();
}
const isCleared=index=>completed.has(stages[index].id);
const firstUncompleted=()=>stages.findIndex((_,index)=>!isCleared(index));
const clearedIn=tier=>tier.entries.filter(isCleared).length;

function initialPage(tier) {
  const current=tier.entries.indexOf(stageIndex);
  const position=current>=0?current:tier.entries.findIndex(index=>!isCleared(index));
  return Math.floor(Math.max(0,position)/pageSize);
}

function pageEntries(tier,page,nav,renderPage) {
  const entries=tier.entries.slice(page*pageSize,(page+1)*pageSize);
  let range=nav.querySelector('span');
  if(!range) {
    range=el('span');
    range.setAttribute('aria-live','polite');
    for(const [delta,label] of [[-1,'前へ'],[1,'次へ']]) {
      const button=el('button','',label);
      button.type='button';
      button.dataset.direction=delta;
      nav.append(button);
    }
    nav.insertBefore(range,nav.lastChild);
  }
  range.textContent=(entries[0]+1)+'–'+(entries.at(-1)+1);
  const active=document.activeElement;
  const buttons=[...nav.querySelectorAll('button')];
  for(const button of buttons) {
    const target=page+Number(button.dataset.direction);
    button.disabled=target<0 || target*pageSize>=tier.entries.length;
    button.onclick=()=>renderPage(target);
  }
  if(buttons.includes(active) && active.disabled) {
    buttons.find(button=>!button.disabled)?.focus({preventScroll:true});
  }
  return entries;
}

function showScreen(screen) {
  clearTimeout(resultTimer);
  nextTouch=null;
  if(resultDialog.open) resultDialog.close();
  resetDrag();
  effects?.reset();
  home.hidden=screen!==home;
  allclear.hidden=screen===home;
  for(const panel of [picker,play]) panel.hidden=panel!==screen;
}

function showHome(focusSize) {
  get('[data-slot=challenge-progress]').textContent=completed.size+' / '+stages.length+' クリア';
  const total=get('#total-progress');
  total.max=stages.length;
  total.value=completed.size;
  const options=tiers.map(tier=>{
    const count=clearedIn(tier);
    const size=tier.size+'×'+tier.size;
    const button=el('button','difficulty-option');
    const crystal=el('span','tier-crystal gem c'+(tiers.indexOf(tier)+1));
    crystal.setAttribute('aria-hidden','true');
    const detail=el('small','',count+' / '+tier.entries.length+' クリア');
    const progress=el('progress');
    progress.max=tier.entries.length;
    progress.value=count;
    progress.setAttribute('aria-hidden','true');
    button.type='button';
    button.dataset.size=tier.size;
    button.append(crystal,el('strong','',tier.name),el('span','tier-size',size),detail,progress);
    button.onclick=()=>showStages(tier);
    return button;
  });
  difficultyOptions.replaceChildren(...options);
  const index=resumeStage();
  control('resume').hidden=index<0;
  get('#resume-stage').textContent=index<0?'':'ステージ '+(index+1);
  showScreen(home);
  options.find(button=>Number(button.dataset.size)===focusSize)?.focus({preventScroll:true});
}

function showRecords() {
  const tabs=tiers.map(tier=>{
    const button=el('button','',tier.name);
    button.type='button';
    button.onclick=()=>renderRecords(tier,initialPage(tier));
    return button;
  });
  function renderRecords(tier,page) {
    for(const [i,button] of tabs.entries()) button.setAttribute('aria-pressed',tier===tiers[i]);
    const entries=pageEntries(tier,page,get('#record-pages'),target=>renderRecords(tier,target));
    const group=el('section','record-tier');
    const list=el('ul','record-stages');
    for(const index of entries) {
      const cleared=isCleared(index);
      const item=el('li','',cleared?'✓ '+(index+1):String(index+1));
      item.dataset.cleared=cleared;
      item.setAttribute('aria-label','ステージ '+(index+1)+(cleared?'、クリア済み':'、未クリア'));
      list.append(item);
    }
    group.append(el('h3','',tier.name+' · '+clearedIn(tier)+' / '+tier.entries.length+' クリア'),list);
    get('#record-list').replaceChildren(group);
  }
  get('#record-tiers').replaceChildren(...tabs);
  const tier=tiers.find(tier=>tier.size===stage?.size)??tiers[0];
  renderRecords(tier,initialPage(tier));
  get('#records').showModal();
}

function resumeStage() {
  const first=firstUncompleted();
  if(current) return stageIndices.get(current.stageId);
  return first>=0 && game && game.status!=='cleared' ? stageIndex : first;
}

function selectStage(index) {
  if(index===stageIndex && game.status!=='cleared' && !practiceBoard) showScreen(play);
  else openStage(index,current?.stageId===stages[index].id?current.moves:[]);
  (tray.querySelector('button:enabled')||restartButton).focus({preventScroll:true});
}

function openStage(index,history=[]) {
  resetDrag();
  effects?.dispose();
  stageIndex=index;
  practiceBoard=Boolean(practice);
  stage=practice?practiceStage:stages[index];
  moves=history;
  game=history.length?replay(stage,history):start(stage);
  selected=-1;
  notice='';
  get('#stage-label').textContent=practice?'遊び方':'ステージ '+(index+1);
  get('#stage-size').textContent=stage.size+' × '+stage.size;
  boardFrame.style.setProperty('--size',stage.size);
  const effectRoot=get('.effects');
  effectRoot.replaceChildren();
  effects=mountCrystalEffects(effectRoot,{score:false},el,stage.size,{compactAllClear:true});
  squares=game.board.map((_,i)=>{
    const square=el('button','square');
    square.type='button';
    square.dataset.cell=i;
    square.onclick=event=>{
      if(event.detail===0) tapBoard(i%stage.size,Math.floor(i/stage.size));
    };
    return square;
  });
  board.replaceChildren(...squares);
  const pieceCount=game.pieces.length;
  tray.dataset.rows=pieceCount>5?'2':'1';
  tray.style.setProperty('--slots',pieceCount>5?Math.ceil(pieceCount/2):pieceCount);
  showScreen(play);
  persistBoard();
  render();
}

function showStages(tier,page=initialPage(tier),focusStage=true) {
  get('#tier-title').textContent=tier.name+' '+tier.size+' × '+tier.size;
  const entries=pageEntries(tier,page,get('#stage-pages'),target=>showStages(tier,target,false));
  const buttons=entries.map(index=>{
    const cleared=isCleared(index);
    const label='ステージ '+(index+1);
    const button=el('button','stage-option');
    button.type='button';
    button.dataset.stage=index+1;
    button.dataset.cleared=cleared;
    button.setAttribute('aria-label',label+(cleared?'、クリア済み':''));
    if(index===stageIndex) button.setAttribute('aria-current','true');
    button.append(el('strong','',String(index+1)));
    if(cleared) {
      const mark=el('span','stage-mark','✓');
      mark.setAttribute('aria-hidden','true');
      button.append(mark);
    }
    button.onclick=()=>selectStage(index);
    return button;
  });
  get('#stage-buttons').replaceChildren(...buttons);
  control('home').onclick=()=>showHome(tier.size);
  showScreen(picker);
  if(focusStage || document.activeElement===document.body) {
    const first=entries.findIndex(index=>!isCleared(index));
    (picker.querySelector('[aria-current=true]')||buttons[Math.max(0,first)]).focus({preventScroll:true});
  }
}

function render() {
  play.dataset.status=game.status;
  play.dataset.stage=practice?'practice':stageIndex+1;
  play.classList.toggle('practice',Boolean(practice));
  get('#practice-actions').hidden=!practice;
  get('#play .controls:not(#practice-actions)').inert=Boolean(practice);
  control('stages').inert=Boolean(practice);
  const cleared=game.status==='cleared';
  practiceSkipButton.disabled=cleared;
  undoButton.disabled=cleared||!game.previous;
  restartButton.disabled=control('stages').disabled=cleared;
  for(const [i,square] of squares.entries()) {
    const color=game.board[i];
    square.className=color?'square gem c'+color:'square';
    square.dataset.filled=Boolean(color);
    const target=practice && game.status==='playing' && i===practice.step*4+3;
    square.classList.toggle('practice-target',Boolean(target));
    square.disabled=Boolean(practice && !target);
    square.tabIndex=selected<0 || square.disabled?-1:0;
    square.setAttribute('aria-label',(Math.floor(i/stage.size)+1)+'行 '+(i%stage.size+1)+'列 '+(color?'宝石':'空き'));
  }
  tray.replaceChildren(...game.pieces.map((piece,i)=>{
    const button=el('button',piece?'piece':'piece used');
    button.type='button';
    button.dataset.piece=i;
    button.setAttribute('aria-label','ピース '+(i+1)+(piece?'、'+piece.shape.length+'マス':'、配置済み'));
    button.setAttribute('aria-pressed',String(i===selected));
    button.disabled=!canUsePiece(i);
    if(piece) {
      const preview=mini(piece);
      const {cols,rows}=pieceGeometry(piece.shape);
      preview.style.setProperty('--piece-width',cols);
      preview.style.setProperty('--piece-height',rows);
      button.append(preview);
      button.onpointerdown=event=>beginGesture(event,i,true);
      button.onclick=event=>{if(event.detail===0) select(i,true);};
    } else button.append(el('span','vacancy','✓'));
    return button;
  }));
  updateMessage();
}

function commit(slot,x,y) {
  if(!canUsePiece(slot) || (practice && (x!==3 || y!==practice.step))) return;
  const result=move(game,slot,x,y);
  if(!result) {
    notice='ここには置けません。';
    updateMessage();
    return;
  }
  const color=game.pieces[slot].color;
  game=result.game;
  selected=-1;
  notice='';
  if(practice) practice.step++;
  else {
    moves=[...moves,[slot,x,y]];
    if(game.status==='cleared') completed.add(stage.id);
    persistBoard();
  }
  render();
  const feedback=feedbackFor(result.effect);
  const duration=effects.show(result.effect,feedback,color);
  if(game.status==='cleared') {
    if(duration>0) resultTimer=setTimeout(showClearResult,duration);
    else showClearResult();
  } else if(game.status!=='playing') undoButton.focus({preventScroll:true});
}

function showClearResult() {
  if(play.hidden || game.status!=='cleared') return;
  const isPractice=Boolean(practice);
  const used=game.pieces.filter(piece=>!piece).length;
  const last=stageIndex===stages.length-1;
  get('#result-stage').textContent=isPractice?'練習':'ステージ '+(stageIndex+1);
  get('#result-pieces').textContent='使用ピース '+used+' / '+stage.pieces.length;
  const tierLabel=get('#result-tier');
  const progress=get('#result-progress');
  tierLabel.hidden=progress.hidden=isPractice;
  resultDialog.setAttribute('aria-describedby',isPractice
    ? 'result-stage result-pieces' : 'result-stage result-pieces result-tier');
  if(!isPractice) {
    const tier=tiers.find(tier=>tier.size===stage.size);
    const cleared=clearedIn(tier);
    tierLabel.textContent=tier.name+' '+cleared+' / '+tier.entries.length+' クリア';
    progress.max=tier.entries.length;
    progress.value=cleared;
  }
  const complete=get('#result-complete');
  complete.textContent='おめでとう！全'+stages.length+'ステージをクリア！';
  complete.hidden=isPractice || completed.size!==stages.length;
  nextButton.textContent=isPractice?'ホームへ':last?'ステージ一覧へ':'次のステージへ';
  get('.result-links').hidden=isPractice;
  stageListButton.hidden=last;
  resultDialog.showModal();
  nextButton.focus({preventScroll:true});
}

undoButton.onclick=()=>{
  resetDrag();
  effects.reset();
  game=undo(game);
  moves=moves.slice(0,-1);
  persistBoard();
  selected=-1;
  notice='';
  render();
  if(undoButton.disabled) restartButton.focus({preventScroll:true});
};
restartButton.onclick=()=>openStage(stageIndex);
control('stages').onclick=()=>showStages(tiers.find(tier=>tier.size===stage.size));
control('resume').onclick=()=>{
  const index=resumeStage();
  if(index>=0) selectStage(index);
};
control('how-to').onclick=()=>get('#how-to').showModal();
control('records').onclick=showRecords;
// Touch release remains actionable even when the browser suppresses a click
// following a board drag. The normal click path remains for mouse and keyboard.
resultDialog.addEventListener('cancel',event=>event.preventDefault());
stageListButton.onclick=()=>{
  if(resultDialog.open && !practice) showStages(tiers.find(tier=>tier.size===stage.size));
};
control('result-home').onclick=()=>{
  if(resultDialog.open && !practice) showHome(stage.size);
};
nextButton.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch' && e.isPrimary && resultDialog.open) nextTouch=e.pointerId;
});
nextButton.addEventListener('pointercancel',()=>{nextTouch=null;});
nextButton.addEventListener('pointerup',e=>{
  const valid=nextTouch===e.pointerId && e.pointerType==='touch' &&
    nextButton.contains(document.elementFromPoint(e.clientX,e.clientY));
  nextTouch=null;
  if(valid && resultDialog.open) {
    e.preventDefault();
    nextButton.click();
  }
});
nextButton.onclick=()=>{
  if(!resultDialog.open || game.status!=='cleared') return;
  if(practice) leavePractice(true);
  else if(stageIndex===stages.length-1) showStages(tiers.find(tier=>tier.size===stage.size));
  else selectStage(stageIndex+1);
};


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
  const label=practice ? [
    '光るピースを右上の枠へドラッグ。ピースと枠を順にタップしても置けます。',
    '横一列が消えました。次のピースを光る枠に置き、残りの列も消しましょう。',
    ''
  ][practice.step] : aim?(aim.valid?'離して置く':'ここには置けません'):
    endings[game.status]??(notice||(selected<0?'ドラッグ、またはピースを選ぶ':'◇を合わせて盤面をタップ'));
  if(message.textContent!==label) message.textContent=label;
}
function select(i,keyboard=false) {
  if(!canUsePiece(i)) return;
  selected=selected===i?-1:i;
  notice='';
  [...tray.children].forEach((b,index)=>b.setAttribute('aria-pressed',String(index===selected)));
  squares.forEach(square=>square.tabIndex=selected<0 || square.disabled?-1:0);
  updateMessage();
  if(keyboard&&selected>=0) board.querySelector('button:enabled')?.focus({preventScroll:true});
}

function tapBoard(col,row) {
  if(drag||!canUsePiece(selected)) return;
  const {x,y}=tapOrigin(col,row,game.pieces[selected].shape);
  commit(selected,x,y);
  if(game.status==='playing'&&selected<0) {
    (tray.querySelector('button:enabled')||restartButton).focus({preventScroll:true});
  }
}

function gridGeometry() {
  const {left,top,width,height}=squares[0].getBoundingClientRect();
  const {right,bottom}=squares.at(-1).getBoundingClientRect();
  return {left,top,right,bottom,width,height,size:stage.size,stepX:squares[1].getBoundingClientRect().left-left,
    stepY:squares[stage.size].getBoundingClientRect().top-top};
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
  const x=cell%stage.size+delta[0], y=Math.floor(cell/stage.size)+delta[1];
  if(x>=0&&x<stage.size&&y>=0&&y<stage.size) squares[y*stage.size+x].focus({preventScroll:true});
});

function getAim(event) {
  const piece=game.pieces[drag.i];
  const origin=pointerAim(event.clientX,event.clientY,drag.grid,piece.shape,drag.offset);
  const target=practice?{x:3,y:practice.step}:null;
  return origin?placementAim(game.board,piece,origin.x,origin.y,target,stage.size):null;
}
function resetDrag() {
  if(!drag) return;
  const {source,id,floating}=drag;
  drag=null;
  floating?.remove();
  source.classList.remove('held');
  showFootprint();
  updateMessage();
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
  else if(!trayTap) {
    notice='ここには置けません。';
    updateMessage();
  }
},true);
bindPointerCancellation(window,()=>drag,resetDrag);

for(const surface of [tray,board]) surface.addEventListener('contextmenu',event=>event.preventDefault());
function markTutorialDone() {
  try { localStorage.setItem(tutorialKey,'done'); } catch {}
}

function startPractice() {
  get('#how-to').close();
  practice={step:0,previous:{stageIndex,stage,game,moves}};
  openStage(-1);
  tray.querySelector('button:enabled').focus({preventScroll:true});
}

function leavePractice(showCoach) {
  resetDrag();
  ({stageIndex,stage,game,moves}=practice.previous);
  practice=null;
  showHome();
  if(showCoach) showHomeCoach(0);
  else {
    markTutorialDone();
    control('how-to').focus({preventScroll:true});
  }
}

function positionCoach() {
  if(coach.hidden) return;
  const target=[difficultyOptions,control('resume'),control('records')][coachStep];
  const rect=target.getBoundingClientRect();
  Object.assign(coachTarget.style,{left:rect.left+'px',top:rect.top+'px',
    width:rect.width+'px',height:rect.height+'px'});
  const below=rect.bottom+8;
  coach.style.top=(below+coach.offsetHeight<=innerHeight-8
    ? below : Math.max(8,rect.top-8-coach.offsetHeight))+'px';
}

function showHomeCoach(step) {
  if(step===1 && control('resume').hidden) step++;
  coachStep=step;
  get('#coach-text').textContent=[
    '難易度を選ぶと、その難易度のステージが表示されます。',
    '「つづきから」で、途中の盤面や次の未クリアステージを開けます。',
    '「クリア記録」で、難易度ごとのクリア済みステージを確認できます。'
  ][step];
  control('coach-next').textContent=step===2?'はじめる':'次へ';
  home.inert=true;
  coach.hidden=coachTarget.hidden=false;
  positionCoach();
  control('coach-next').focus({preventScroll:true});
}

function closeCoach() {
  coach.hidden=coachTarget.hidden=true;
  home.inert=false;
  markTutorialDone();
  (control('resume').hidden?difficultyOptions.firstElementChild:control('resume')).focus({preventScroll:true});
}

control('practice-start').onclick=startPractice;
practiceSkipButton.onclick=()=>leavePractice(false);
control('coach-next').onclick=()=>coachStep===2?closeCoach():showHomeCoach(coachStep+1);
control('coach-close').onclick=closeCoach;
window.addEventListener('resize',positionCoach);
window.addEventListener('keydown',event=>{
  if(event.key!=='Escape') return;
  if(practice && game.status==='playing') leavePractice(false);
  else if(!coach.hidden) closeCoach();
});
showHome();
let tutorialDone=false;
try { tutorialDone=localStorage.getItem(tutorialKey)==='done'; } catch {}
if(!tutorialDone && !completed.size && !archived.size && !current) startPractice();
