export const SIZE = 8;
export const empty = () => Array(64).fill(0);
const rectangle = (w, h) => Array.from({length:w*h}, (_, i) => [i%w, Math.floor(i/w)]);
export const shapes = [
  rectangle(1,1), rectangle(2,1), rectangle(1,2), rectangle(3,1), rectangle(1,3),
  rectangle(2,2), [[0,0],[0,1],[1,1]], [[0,0],[1,0],[1,1]], rectangle(4,1),
  rectangle(1,4), rectangle(3,2), rectangle(2,3), [[0,0],[1,0],[2,0],[1,1]],
  rectangle(3,3), [[0,0],[1,0],[2,0],[0,1],[0,2]], rectangle(5,1), rectangle(1,5)
];
export const difficulties = ['やさしい','ふつう','むずかしい'];
const pools = [[0,1,2,3,4,5,6,7], [1,2,3,4,5,6,7,8,9,10,11,12], [3,4,5,8,9,10,11,12,13,14,15,16]];

export function random(seed) {
  let state = 2166136261;
  for (const char of String(seed)) state = Math.imul(state ^ char.codePointAt(0), 16777619);
  return max => {
    state = (Math.imul(state,1664525)+1013904223) >>> 0;
    return Math.floor(state / 4294967296 * max);
  };
}

export function cellsAt(shape, x, y, size=SIZE) {
  return shape.map(([dx,dy]) => {
    const col=x+dx, row=y+dy;
    return col>=0 && col<size && row>=0 && row<size ? row*size+col : -1;
  });
}

export function place(board, piece, x, y, combo=0, size=SIZE) {
  const cells = cellsAt(piece.shape,x,y,size);
  if (cells.some(i => i<0 || board[i])) return null;
  const next = board.slice();
  cells.forEach(i => next[i]=piece.color);
  const rows=[], cols=[];
  for (let i=0;i<size;i++) {
    if (next.slice(i*size,(i+1)*size).every(Boolean)) rows.push(i);
    if (Array.from({length:size},(_, r)=>next[r*size+i]).every(Boolean)) cols.push(i);
  }
  const cleared=[];
  next.forEach((color,i) => {
    if (rows.includes(Math.floor(i/size)) || cols.includes(i%size)) {
      cleared.push({i,color}); next[i]=0;
    }
  });
  const lines = rows.length+cols.length, streak = lines ? combo+1 : 0;
  const allClear = !next.some(Boolean);
  return {board:next,cells,cleared,rows,cols,lines,combo:streak,allClear,
    points:cells.length+10*lines*lines+5*lines*Math.max(0,streak-1)+(allClear?60:0)};
}

function* moves(board, pieces) {
  for (let slot=0;slot<pieces.length;slot++) {
    const piece=pieces[slot];
    if (!piece) continue;
    for (let i=0;i<64;i++) {
      const x=i%8,y=i>>3;
      if (cellsAt(piece.shape,x,y).every(cell=>cell>=0 && !board[cell])) yield {slot,x,y};
    }
  }
}
export const hasMove = (board,pieces) => !moves(board,pieces).next().done;

export function solve(board,pieces,{limit=250,fullClear=false}={}) {
  let visits=0;
  function search(current, hand) {
    if (!hand.some(Boolean)) return !fullClear || !current.some(Boolean) ? [] : null;
    for (const move of moves(current,hand)) {
      if (++visits>limit) break;
      const next = place(current,hand[move.slot],move.x,move.y);
      const remaining=hand.slice();
      remaining[move.slot]=null;
      const suffix=search(next.board,remaining);
      if (suffix) return [move,...suffix];
    }
    return null;
  }
  return search(board,pieces);
}

export function deal(board,difficulty,seed) {
  const pick=random(seed), pool=pools[difficulty];
  for (let attempt=0;attempt<16;attempt++) {
    const pieces=Array.from({length:3},()=>({shape:shapes[pool[pick(pool.length)]],color:1+pick(5)}));
    const proof=solve(board,pieces);
    if (proof) return {pieces,proof};
  }
  // A single cell fits any vacancy. Filling the last vacancy clears the board.
  // This gives a complete witness for any non-full board, without an unbounded search.
  const pieces=Array.from({length:3},()=>({shape:shapes[0],color:1+pick(5)}));
  const proof=solve(board,pieces,{limit:3});
  return proof ? {pieces,proof} : null;
}

export function puzzle(difficulty,seed) {
  const pick=random(seed), mirror=pick(2), transpose=pick(2), flip=pick(2);
  const board=empty(), pieces=[], proof=[];
  const templates = [[1,1,1],[1,2,1],[2,2,3]];
  const heights=templates[difficulty].slice();
  if (flip) heights.reverse();
  let row=pick(9-heights.reduce((sum,h)=>sum+h,0));
  for (const h of heights) {
    const w=1+difficulty+pick(3), gap=pick(9-w), x=mirror?8-w-gap:gap;
    const color=1+pick(5);
    for(let y=row;y<row+h;y++) {
      for(let col=0;col<8;col++) {
        if(col<x || col>=x+w) board[transpose?col*8+y:y*8+col]=color;
      }
    }
    proof.push({slot:pieces.length,x:transpose?row:x,y:transpose?x:row});
    pieces.push({shape:transpose?rectangle(h,w):rectangle(w,h),color:1+(color+1)%5});
    row+=h;
  }
  return {board,pieces,proof};
}

export function verify(board,pieces,proof,{fullClear=false}={}) {
  const hand=pieces.slice();
  for (const {slot,x,y} of proof) {
    if (!hand[slot]) return false;
    const result=place(board,hand[slot],x,y);
    if (!result) return false;
    board=result.board;
    hand[slot]=null;
  }
  return !hand.some(Boolean) && (!fullClear || !board.some(Boolean));
}

export function alternative(snapshot,played,fullClear=false) {
  if (!snapshot?.proof || !verify(snapshot.board,snapshot.pieces,snapshot.proof,{fullClear})) return null;
  const move=snapshot.proof.find((move,i) => {
    const used=played[i];
    return used && (move.slot!==used.slot || move.x!==used.x || move.y!==used.y);
  });
  return move ? snapshot : null;
}
