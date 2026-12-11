import {empty,hasMove,place,shapes} from './engine.mjs';

const small=[0,1,2,3,4,5,6,7];
const large=[8,9,10,11,12,13,14,15,16];
const piece=(id,color)=>({shape:shapes[id],color});
const pick=(items,rng)=>items[Math.floor(rng()*items.length)];

export function newRun() {
  const board=empty();
  for(const row of [1,2]) {
    for(const col of [0,1,2,5,6,7]) board[row*8+col]=row===1?2:3;
  }
  for(const col of [0,1,2,3]) board[5*8+col]=4;
  board[27]=board[59]=1;
  return {board,pieces:[piece(5,5),piece(8,2),piece(6,1)],
    score:0,combo:0,setup:0,round:0,end:false};
}

function canClear(board,candidate) {
  for(let i=0;i<board.length;i++) {
    if(place(board,candidate,i%8,i>>3)?.lines) return true;
  }
  return false;
}

export function dealHand(board,round,rng) {
  const largeChance=Math.min(.7,.16+round*.045);
  const hand=Array.from({length:3},()=>piece(
    pick(rng()<largeChance?large:small,rng),1+Math.floor(rng()*5)));

  // Occasionally trade one piece for a clear opportunity on relatively open boards.
  if(rng()<Math.max(.12,.7-round*.045)&&board.filter(Boolean).length<=40&&
    !hand.some(candidate=>canClear(board,candidate))) {
    const candidates=[1,2,3,4,5,6,7,8,9];
    const start=Math.floor(rng()*candidates.length);
    for(let i=0;i<candidates.length;i++) {
      const candidate=piece(candidates[(start+i)%candidates.length],hand[0].color);
      if(canClear(board,candidate)) {
        hand[0]=candidate;
        break;
      }
    }
  }
  return hand;
}

export function playMove(game,slot,x,y,rng=Math.random) {
  const candidate=game.pieces[slot];
  if(game.end||!candidate) return null;
  const result=place(game.board,candidate,x,y,game.combo);
  if(!result) return null;

  // A clear refreshes the grace period. A third setup move breaks the streak.
  game.setup=result.lines||!game.combo?0:game.setup+1;
  if(result.lines||game.setup===3) game.combo=result.combo;
  if(!game.combo) game.setup=0;
  game.score+=result.points;
  game.board=result.board;
  game.pieces[slot]=null;
  if(!game.pieces.some(Boolean)) game.pieces=dealHand(game.board,++game.round,rng);
  game.end=!hasMove(game.board,game.pieces);
  return result;
}
