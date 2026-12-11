import {place} from './engine.mjs?_previewAsset=13';
import {placementAim} from './placement.mjs?_previewAsset=13';

export function start(stage) {
  return {board:stage.board.slice(),pieces:stage.pieces.slice(),size:stage.size,status:'playing',previous:null};
}

function hasPlacement(board,pieces,size) {
  return pieces.some(piece=>piece && board.some((_,i)=>
    placementAim(board,piece,i%size,Math.floor(i/size),null,size).valid));
}

export function move(game,slot,x,y) {
  const piece=game.pieces[slot];
  if (game.status!=='playing' || !piece || !Number.isInteger(x) || !Number.isInteger(y)) return null;
  const result=place(game.board,piece,x,y,0,game.size);
  if (!result) return null;
  const pieces=game.pieces.slice();
  pieces[slot]=null;
  const done=!pieces.some(Boolean);
  let status='playing';
  if (done) status=result.allClear ? 'cleared' : 'leftover';
  else if (!hasPlacement(result.board,pieces,game.size)) status='blocked';
  return {
    game:{...game,board:result.board,pieces,status,previous:game},
    effect:{...result,allClear:status==='cleared'}
  };
}

export const undo=game=>game.previous ?? game;

export function replay(stage,moves) {
  if (!Array.isArray(moves) || moves.length>stage.pieces.length) return null;
  let game=start(stage);
  for (const turn of moves) {
    if (!Array.isArray(turn) || turn.length!==3 || !turn.every(Number.isSafeInteger)) return null;
    const result=move(game,...turn);
    if (!result) return null;
    game=result.game;
  }
  return game;
}
