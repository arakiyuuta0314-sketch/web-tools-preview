export function geometry(size) {
  const bits = Array.from({length:size*size}, (_, i) => 1n << BigInt(i));
  const lines = Array.from({length:2*size}, (_, i) => bits.reduce((mask, bit, cell) =>
    (i<size ? Math.floor(cell/size)===i : cell%size===i-size) ? mask|bit : mask, 0n));
  function sweep(board) {
    let cleared = 0n;
    for (const line of lines) if ((line & board) === line) cleared |= line;
    return board ^ cleared;
  }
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

export function analyze(stage, route, limit=250000) {
  const {bits,sweep,placements} = geometry(stage.size);
  const options = stage.pieces.map(piece=>placements(piece.shape));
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
    const cache = memo[hand];
    if (cache.has(board)) return cache.get(board);
    if (++visits>limit) throw new Error('Search budget exceeded');
    for (const move of moves(board,hand)) {
      if (solves(move.next,move.hand)) {
        cache.set(board,true);
        return true;
      }
    }
    cache.set(board,false);
    return false;
  }
  let board=start, hand=all;
  return route.map(({slot,x,y})=>{
    const choices = [...moves(board,hand)];
    const chosen = choices.find(move=>move.slot===slot && move.x===x && move.y===y);
    if (!chosen || !solves(chosen.next,chosen.hand)) throw new Error('Invalid solution route');
    const wins = choices.filter(move=>solves(move.next,move.hand));
    const result = {
      legal: choices.length,
      winning: wins.length,
      wrongClear: choices.filter(move=>move.clears && !wins.includes(move)).length,
      wrongSamePiece: choices.filter(move=>move.slot===slot && !wins.includes(move)).length,
      clears: chosen.clears
    };
    ({next:board,hand}=chosen);
    return result;
  });
}
