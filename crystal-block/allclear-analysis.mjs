export function geometry(size) {
  const bits = Array.from({length:size*size}, (_, i) => 1n << BigInt(i));
  const lines = Array.from({length:2*size}, (_, i) => bits.reduce((mask, bit, cell) =>
    (i<size ? Math.floor(cell/size)===i : cell%size===i-size) ? mask|bit : mask, 0n));
  function sweepLines(board) {
    let cleared = 0n;
    for (const line of lines) if ((line & board) === line) cleared |= line;
    return board ^ cleared;
  }
  // For 8×8, reduce full rows and columns in three shift-and steps each.
  // Multiplication expands the surviving low-end bits into complete lines.
  function sweepEight(board) {
    let rows=board & (board>>1n);
    rows &= rows>>2n;
    rows &= rows>>4n;
    let cols=board & (board>>8n);
    cols &= cols>>16n;
    cols &= cols>>32n;
    const cleared=((rows&lines[8])*lines[0]) | ((cols&lines[0])*lines[8]);
    return board & ~cleared;
  }
  const sweep=size===8?sweepEight:sweepLines;
  function placements(shape) {
    const width = 1+Math.max(...shape.map(([x])=>x));
    const height = 1+Math.max(...shape.map(([,y])=>y));
    const moves = [];
    for (let y=0;y<=size-height;y++) for (let x=0;x<=size-width;x++) {
      const mask = shape.reduce((mask,[dx,dy])=>mask|bits[(y+dy)*size+x+dx],0n);
      moves.push({x,y,mask});
    }
    return moves;
  }
  return {bits,lines,sweep,placements};
}

const finishCache=new Map();

// Immediately before the last piece, the board has no full lines. Every
// line erased by the last move must therefore intersect that piece.
function finishingBoards(size,shape,options,lines,sweep) {
  const key=size+':'+JSON.stringify(shape);
  if(finishCache.has(key)) return finishCache.get(key);
  const boards=new Set();
  for(const {mask} of options) {
    const unions=[0n];
    for(const line of lines) if(line&mask) {
      unions.push(...unions.map(union=>union|line));
    }
    for(const union of unions) if((union&mask)===mask) {
      const before=union^mask;
      if(sweep(before)===before) boards.add(before);
    }
  }
  finishCache.set(key,boards);
  return boards;
}

export function analyze(stage, route, limit=250000) {
  const {bits,lines,sweep,placements} = geometry(stage.size);
  const options = stage.pieces.map(piece=>placements(piece.shape));
  const finishes=stage.pieces.map(({shape},i)=>finishingBoards(stage.size,shape,options[i],lines,sweep));
  const start = stage.board.reduce((mask,color,i)=>color ? mask|bits[i] : mask,0n);
  const all = (1<<options.length)-1;
  const memo = Array.from({length:all+1},()=>new Map());
  let visits = 0;
  function* moves(board, hand) {
    for (let slot=0;slot<options.length;slot++) if (hand & (1<<slot)) {
      for (const {x,y,mask} of options[slot]) if (!(board & mask)) {
        const next = sweep(board|mask);
        yield {slot,x,y,next,hand:hand^(1<<slot),clears:next!==(board|mask)};
      }
    }
  }
  function solves(board, hand) {
    if (!hand) return !board;
    if (!(hand&(hand-1))) return finishes[31-Math.clz32(hand)].has(board);
    const cache = memo[hand];
    if (cache.has(board)) return cache.get(board);
    if (++visits>limit) throw new Error('Search budget exceeded');
    for(let slot=0;slot<options.length;slot++) if(hand&(1<<slot)) {
      const remaining=hand^(1<<slot);
      for(const {mask} of options[slot]) {
        if(!(board&mask) && solves(sweep(board|mask),remaining)) {
          cache.set(board,true);
          return true;
        }
      }
    }
    cache.set(board,false);
    return false;
  }
  const clearMemo = Array.from({length:all+1},()=>new Map());
  function clearOnly(board, hand) {
    if (!hand) return !board;
    if (!(hand&(hand-1))) return solves(board,hand);
    const cache=clearMemo[hand];
    if (cache.has(board)) return cache.get(board);
    if (++visits>limit) throw new Error('Search budget exceeded');
    for (const move of moves(board,hand)) {
      if (move.clears && clearOnly(move.next,move.hand)) {
        cache.set(board,true);
        return true;
      }
    }
    cache.set(board,false);
    return false;
  }
  const shapes=stage.pieces.map(({shape})=>JSON.stringify(shape.map(point=>point.join(',')).sort()));
  let board=start, hand=all;
  const steps=route.map(({slot,x,y})=>{
    const choices = [...moves(board,hand)];
    const chosen = choices.find(move=>move.slot===slot && move.x===x && move.y===y);
    if (!chosen || !solves(chosen.next,chosen.hand)) throw new Error('Invalid solution route');
    const wins = choices.filter(move=>solves(move.next,move.hand));
    const winningClear=wins.filter(move=>move.clears).length;
    const immediateClear=choices.filter(move=>move.clears).length;
    const result = {
      legal: choices.length,
      winning: wins.length,
      immediateClear,
      winningClear,
      winningSetup:wins.length-winningClear,
      wrongClear:immediateClear-winningClear,
      forcedOrder:new Set(choices.map(move=>shapes[move.slot])).size>1 &&
        new Set(wins.map(move=>shapes[move.slot])).size===1,
      clears: chosen.clears
    };
    ({next:board,hand}=chosen);
    return result;
  });
  return {steps,clearOnly:clearOnly(start,all)};
}
