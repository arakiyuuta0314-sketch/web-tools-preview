import {createGameOverlay} from './game-overlay.mjs';
import {createGameAudio,motionEnabled,vibrate} from './game-feedback.mjs';
import {feedbackFor,mountCrystalEffects} from './crystal-effects.mjs?v=core1';
import {hasMove} from './engine.mjs';
import {newRun,playMove} from './endless.mjs';
import {placementAim,pieceGeometry,tapOrigin,dragOffset,pointerAim,releasePlacement,bindPointerCancellation} from './placement.mjs';

const key='app016-crystal-endless-v1';
let saved;
try { saved=JSON.parse(localStorage.getItem(key)); } catch {}
let best=Number.isFinite(saved?.best)?saved.best:0;
let game=saved?.game||newRun();
let selected=-1, drag=null, notice='';
const settings={sound:true,vibration:true};
const overlay=createGameOverlay({});
const audio=createGameAudio();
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
const meter=slot('game-status');
const message=slot('message');
const restartButton=document.querySelector('[data-action=restart]');
slot('board').append(boardFrame);
slot('tray').append(tray);
const effects=mountCrystalEffects(fx,settings,el);
const canUsePiece=i=>!game.end&&!!game.pieces[i];

function save() {
  try { localStorage.setItem(key,JSON.stringify({best,game})); } catch {}
}

function render(scoreChanged=false) {
  const animateScore=scoreChanged&&!document.hidden&&motionEnabled(settings);
  const score=el('div','meter-score');
  score.append(el('small','','スコア'),el('strong',animateScore?'score-pop':'',game.score.toLocaleString()),
    el('small','best-inline','ベスト '+best.toLocaleString()));
  const status=el('div','meter-right');
  status.append(el('strong','combo',game.combo+' コンボ'));
  if(game.combo) status.append(el('small','','猶予 '+(2-game.setup)+' 手'));
  meter.replaceChildren(score,status);
  squares.forEach((square,i)=>{
    const color=game.board[i];
    square.className='square'+(color?' gem c'+color:'');
    square.disabled=game.end;
    square.setAttribute('aria-label',(i>>3)+1+'行 '+(i%8+1)+'列 '+(color?'配置済み':'空き'));
  });
  tray.replaceChildren(...Array.from({length:game.pieces.length},(_,i)=>{
    const piece=game.pieces[i];
    const button=control('',e=>{if(e.detail===0) select(i,true);},'piece');
    button.setAttribute('aria-label','ピース '+(i+1)+(piece?'、'+piece.shape.length+'マス':'、配置済み'));
    button.setAttribute('aria-pressed',String(i===selected));
    button.disabled=!canUsePiece(i);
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
  commit(selected,x,y);
  if(!game.end&&selected<0) {
    (tray.querySelector('button:enabled')||restartButton).focus({preventScroll:true});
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
  return origin?placementAim(game.board,piece,origin.x,origin.y):null;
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

function commit(i,x,y) {
  if(!canUsePiece(i)) return;
  const piece=game.pieces[i];
  const result=playMove(game,i,x,y);
  if(!result) {
    notice='ここには置けません。';
    updateMessage();
    return;
  }
  selected=-1;
  best=Math.max(best,game.score);
  notice=result.lines?(result.allClear?'全消し！ ':result.lines+' ライン！ ')+'+'+result.points.toLocaleString()+' 点':'';
  save();
  render(true);
  const profile=feedbackFor(result);
  effects.show(result,profile,piece.color);
  if(!document.hidden) {
    audio.play(settings,profile.notes,{gap:profile.gap,duration:profile.tail,volume:profile.volume});
    vibrate(settings,profile.buzz);
  }
  if(game.end) outcome();
}

function restart() {
  overlay.close();
  resetDrag();
  effects.reset();
  audio.stop();
  vibrate(settings,0);
  selected=-1;
  notice='';
  game=newRun();
  save();
  render();
  restartButton.focus({preventScroll:true});
}

function outcome() {
  const summary=el('p');
  summary.append('置けるピースがありません。',el('strong','result-score',game.score.toLocaleString()+' 点'));
  overlay.open({title:'ゲームオーバー',content:summary,
    buttons:[{label:'もう一度',run:restart,primary:true}]});
}

restartButton.addEventListener('click',()=>{
  resetDrag();
  overlay.open({title:'最初からやり直す？',content:'今のスコアと盤面がリセットされます。',
    onEscape:overlay.close,buttons:[{label:'続ける',run:overlay.close},{label:'やり直す',run:restart}]});
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden) {
    resetDrag();
    effects.reset();
    audio.stop();
    vibrate(settings,0);
  }
});
game.end=!hasMove(game.board,game.pieces);
render();
if(game.end) outcome();
