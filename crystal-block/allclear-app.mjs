import {stages} from './allclear-stages.mjs?_previewAsset=1';
import {move,start,undo} from './allclear-game.mjs?_previewAsset=1';
import {feedbackFor,mountCrystalEffects} from './crystal-effects.mjs?_previewAsset=1';
import {placementAim,pieceGeometry,tapOrigin,dragOffset,pointerAim,releasePlacement,
  bindPointerCancellation} from './placement.mjs?_previewAsset=1';

const get=selector=>document.querySelector(selector);
const control=action=>get('[data-action='+action+']');
const play=get('#play'), picker=get('#stage-picker'), boardFrame=get('.board-frame');
const home=get('#home'), allclear=get('#allclear');
const homeSlot=name=>home.shadowRoot.querySelector('[data-slot='+name+']');
const primary=home.shadowRoot.querySelector('[data-action=play]');
const board=get('.crystal-board'), tray=get('.tray'), message=get('.message'), footprint=get('.footprint');
const restartButton=control('restart'), nextButton=control('next'), undoButton=control('undo');
const progressKey='app016-crystal-allclear-v1';
const endings={
  cleared:'全消しクリア！',
  leftover:'宝石が残っています。一手戻すか、やり直せます。',
  blocked:'置ける場所がありません。一手戻すか、やり直せます。'
};

function el(tag,className='',label='') {
  const node=document.createElement(tag);
  node.className=className;
  node.textContent=label;
  return node;
}

function readProgress() {
  try {
    const saved=JSON.parse(localStorage.getItem(progressKey));
    return new Set(Array.isArray(saved) ? saved.filter(i=>Number.isInteger(i)&&i>=0&&i<stages.length) : []);
  } catch { return new Set(); }
}

const completed=readProgress();
let stageIndex,stage,game,squares,effects;
let selected=-1, drag=null, notice='';
const canUsePiece=i=>game.status==='playing' && Boolean(game.pieces[i]);
const firstUncompleted=()=>stages.findIndex((_,index)=>!completed.has(index));

function homeStage() {
  const first=firstUncompleted();
  return first>=0 && game && game.status!=='cleared' ? stageIndex : first;
}

function showHome(focus=true) {
  resetDrag();
  effects?.reset();
  const index=homeStage();
  homeSlot('play-label').textContent=index<0?'ステージ選択':'プレイ';
  homeSlot('play-detail').textContent=index<0?'全ステージクリア':
    'ステージ '+(index+1)+(index===stageIndex?'の続き':'');
  homeSlot('stages-description').textContent=completed.size+' / '+stages.length+' クリア';
  allclear.hidden=true;
  home.hidden=false;
  if(focus) primary.focus({preventScroll:true});
}

function showPlay() {
  home.hidden=true;
  allclear.hidden=false;
  picker.hidden=true;
  play.hidden=false;
}

function openStage(index) {
  resetDrag();
  effects?.dispose();
  stageIndex=index;
  stage=stages[index];
  game=start(stage);
  selected=-1;
  notice='';
  get('#stage-label').textContent='ステージ '+(index+1)+' / '+stages.length;
  get('#stage-size').textContent=stage.size+' × '+stage.size;
  boardFrame.style.setProperty('--size',stage.size);
  const effectRoot=get('.effects');
  effectRoot.replaceChildren();
  effects=mountCrystalEffects(effectRoot,{score:false},el,stage.size);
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
  tray.style.setProperty('--slots',game.pieces.length);
  showPlay();
  render();
}

function showStages(fromHome=false) {
  resetDrag();
  effects?.reset();
  const groups=[4,6,8].map((size,group)=>{
    const section=el('section','stage-group');
    const buttons=el('div','stage-buttons');
    for(let i=group*5;i<group*5+5;i++) {
      const button=el('button','',String(i+1)+(completed.has(i)?' ✓':''));
      button.type='button';
      button.dataset.stage=i+1;
      button.dataset.cleared=completed.has(i);
      if(i===stageIndex) button.setAttribute('aria-current','true');
      button.onclick=()=>{
        openStage(i);
        tray.querySelector('button:enabled')?.focus({preventScroll:true});
      };
      buttons.append(button);
    }
    section.append(el('h2','',size+' × '+size),buttons);
    return section;
  });
  get('#stage-groups').replaceChildren(...groups);
  home.hidden=true;
  allclear.hidden=false;
  play.hidden=true;
  control('resume').hidden=fromHome;
  control('back').hidden=!fromHome;
  picker.hidden=false;
  (picker.querySelector('[aria-current=true]')||picker.querySelector('[data-stage]')).focus({preventScroll:true});
}

function render() {
  play.dataset.status=game.status;
  play.dataset.stage=stageIndex+1;
  undoButton.disabled=!game.previous;
  nextButton.hidden=game.status!=='cleared'||stageIndex===stages.length-1;
  for(const [i,square] of squares.entries()) {
    const color=game.board[i];
    square.className=color?'square gem c'+color:'square';
    square.dataset.filled=Boolean(color);
    square.tabIndex=selected<0?-1:0;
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
  if(game.status==='cleared') {
    completed.add(stageIndex);
    try { localStorage.setItem(progressKey,JSON.stringify([...completed])); } catch {}
  }
  render();
  effects.show(result.effect,feedbackFor(result.effect),color);
  if(game.status==='cleared') {
    (nextButton.hidden?control('stages'):nextButton).focus({preventScroll:true});
  } else if(game.status!=='playing') undoButton.focus({preventScroll:true});
}

undoButton.onclick=()=>{
  resetDrag();
  effects.reset();
  game=undo(game);
  selected=-1;
  notice='';
  render();
  if(undoButton.disabled) restartButton.focus({preventScroll:true});
};
restartButton.onclick=()=>openStage(stageIndex);
control('stages').onclick=()=>showStages();
control('home').onclick=()=>showHome();
control('back').onclick=()=>showHome();
control('resume').onclick=()=>{
  showPlay();
  control('stages').focus({preventScroll:true});
};
home.shadowRoot.querySelector('[data-action=stage-select]').onclick=()=>showStages(true);
primary.onclick=()=>{
  const index=homeStage();
  if(index<0) {
    showStages(true);
    return;
  }
  if(index===stageIndex && game.status!=='cleared') showPlay();
  else openStage(index);
  (tray.querySelector('button:enabled')||restartButton).focus({preventScroll:true});
};
// Touch release remains actionable even when the browser suppresses a click
// following a board drag. The normal click path remains for mouse and keyboard.
let nextTouch=null;
nextButton.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch' && e.isPrimary && !nextButton.hidden) nextTouch=e.pointerId;
});
nextButton.addEventListener('pointercancel',()=>{nextTouch=null;});
nextButton.addEventListener('pointerup',e=>{
  const valid=nextTouch===e.pointerId && e.pointerType==='touch' &&
    nextButton.contains(document.elementFromPoint(e.clientX,e.clientY));
  nextTouch=null;
  if(valid && !nextButton.hidden && game.status==='cleared') {
    e.preventDefault();
    nextButton.click();
  }
});
nextButton.onclick=()=>{
  if(nextButton.hidden || game.status!=='cleared') return;
  openStage(stageIndex+1);
  tray.querySelector('button:enabled')?.focus({preventScroll:true});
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
  const label=aim?(aim.valid?'離して置く':'ここには置けません'):
    endings[game.status]||notice||(selected<0?'ドラッグ、またはピースを選ぶ':'◇を合わせて盤面をタップ');
  if(message.textContent!==label) message.textContent=label;
}
function select(i,keyboard=false) {
  if(!canUsePiece(i)) return;
  selected=selected===i?-1:i;
  notice='';
  [...tray.children].forEach((b,index)=>b.setAttribute('aria-pressed',String(index===selected)));
  squares.forEach(square=>square.tabIndex=selected<0?-1:0);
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
  return origin?placementAim(game.board,piece,origin.x,origin.y,null,stage.size):null;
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
showHome(false);
