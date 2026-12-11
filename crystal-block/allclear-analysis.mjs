const geometries=new Map();

export function geometry(size) {
  if (geometries.has(size)) return geometries.get(size);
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
  function sweepSix(board) {
    let rows=board & (board>>1n);
    rows &= rows>>2n;
    rows &= rows>>2n;
    let cols=board & (board>>6n);
    cols &= cols>>12n;
    cols &= cols>>12n;
    return board & ~(((rows&lines[6])*lines[0]) | ((cols&lines[0])*lines[6]));
  }
  const sweep=size===8?sweepEight:size===6?sweepSix:sweepLines;
  const placementCache=new Map();
  function placements(shape) {
    if (placementCache.has(shape)) return placementCache.get(shape);
    const width = 1+Math.max(...shape.map(([x])=>x));
    const height = 1+Math.max(...shape.map(([,y])=>y));
    const moves = [];
    for (let y=0;y<=size-height;y++) for (let x=0;x<=size-width;x++) {
      const mask = shape.reduce((mask,[dx,dy])=>mask|bits[(y+dy)*size+x+dx],0n);
      moves.push({x,y,mask});
    }
    placementCache.set(shape,moves);
    return moves;
  }
  const result={bits,lines,sweep,placements};
  geometries.set(size,result);
  return result;
}

const finishCache=new Map();
const decisionWeights=[1,1,1,0.65,0.45,0.35,0.25,0.2];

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

export function analyze(stage, route, limit=250000, openingFilter, decisionDepth=0) {
  const {bits,lines,sweep,placements} = geometry(stage.size);
  const options = stage.pieces.map(piece=>placements(piece.shape));
  const start = stage.board.reduce((mask,color,i)=>color ? mask|bits[i] : mask,0n);
  const all = (1<<options.length)-1;
  const memo = Array.from({length:all+1},()=>new Map());
  let visits = 0;
  const shapes=stage.pieces.map(({shape})=>JSON.stringify(shape.map(point=>point.join(',')).sort()));
  const earlierCopies=shapes.map((shape,slot)=>shapes.reduce((mask,other,i)=>
    i<slot && other===shape ? mask|(1<<i) : mask,0));
  function* moves(board, hand) {
    for (let slot=0;slot<options.length;slot++) if (hand & (1<<slot)) {
      if (hand & earlierCopies[slot]) continue;
      for (const {x,y,mask} of options[slot]) if (!(board & mask)) {
        const next = sweep(board|mask);
        yield {slot,x,y,next,hand:hand^(1<<slot),clears:next!==(board|mask)};
      }
    }
  }
  const openingChoices=[...moves(start,all)];
  if (openingFilter) {
    if (!openingFilter.screen(openingChoices,shapes)) return null;
    const witnessMoves=route.map(({slot,x,y})=>options[slot].find(move=>move.x===x && move.y===y).mask);
    // A later witness move sometimes commutes with the opener. Reject that
    // provable alternative before searching unrelated losing branches.
    for (const [index,{slot}] of route.entries()) {
      if (shapes[slot]===shapes[route[0].slot] || (start&witnessMoves[index])) continue;
      let board=sweep(start|witnessMoves[index]);
      let legal=true;
      for (const [step,mask] of witnessMoves.entries()) {
        if (step===index) continue;
        if (board&mask) {
          legal=false;
          break;
        }
        board=sweep(board|mask);
      }
      if (legal && !board) return null;
    }
  }
  const finishes=stage.pieces.map(({shape},i)=>finishingBoards(stage.size,shape,options[i],lines,sweep));
  function solves(board, hand) {
    if (!hand) return !board;
    if (!(hand&(hand-1))) return finishes[31-Math.clz32(hand)].has(board);
    const cache = memo[hand];
    if (cache.has(board)) return cache.get(board);
    if (++visits>limit) throw new Error('Search budget exceeded');
    for(let slot=0;slot<options.length;slot++) if(hand&(1<<slot)) {
      if (hand & earlierCopies[slot]) continue;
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
  function classify(choices,filter) {
    const wins=[];
    for (const move of choices) if (solves(move.next,move.hand)) {
      wins.push(move);
      if (filter && !filter(move,wins.length)) return null;
    }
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
    };
    return {result,wins};
  }
  const opening=classify(openingChoices,openingFilter && ((move,count)=>
    shapes[move.slot]===shapes[route[0].slot] && count<=openingFilter.maxRatio*openingChoices.length));
  if (!opening) return null;
  let board=start, hand=all;
  const steps=route.map(({slot,x,y},index)=>{
    const {result,wins}=index===0?opening:classify([...moves(board,hand)]);
    const chosen=wins.find(move=>shapes[move.slot]===shapes[slot] && move.x===x && move.y===y);
    if (!(hand & (1<<slot)) || !chosen) throw new Error('Invalid solution route');
    board=chosen.next;
    hand^=1<<slot;
    return {...result,clears:chosen.clears};
  });
  const second=opening.wins.map(move=>classify([...moves(move.next,move.hand)]));
  const decisionMemo=decisionDepth?Array.from({length:all+1},()=>new Map()):null;
  // Minimize each metric separately over all winning continuations. A
  // favorable witness cannot hide a less constrained winning route.
  function decisions(level,depth,index=0) {
    const {legal,winning,forcedOrder,wrongClear}=level.result;
    const pressure=Math.log(legal/winning)+Math.log1p(wrongClear)+Number(forcedOrder);
    const firstThree=index<3;
    const here={
      pressure:pressure*decisionWeights[index],
      forcedShapes:Number(firstThree && forcedOrder),
      forcedPositions:Number(firstThree && winning===1 && legal>1),
      trapTurns:Number(firstThree && wrongClear>0),
      contestedTurns:Number(firstThree && legal-winning>=2),
      laterContestedTurns:Number(!firstThree && legal-winning>=2),
      laterForcedShapes:Number(!firstThree && forcedOrder),
    };
    if (depth<=1 || !level.wins[0].hand) return here;
    const children=level.wins.map((move,i)=>{
      const cache=decisionMemo[move.hand];
      if (cache.has(move.next)) return cache.get(move.next);
      const child=level===opening?second[i]:classify([...moves(move.next,move.hand)]);
      const value=decisions(child,depth-1,index+1);
      cache.set(move.next,value);
      return value;
    });
    for (const key of Object.keys(here)) here[key]+=Math.min(...children.map(child=>child[key]));
    return here;
  }
  return {steps,next:second.map(level=>level.result),clearOnly:clearOnly(start,all),
    decisions:decisionDepth ? decisions(opening,decisionDepth) : undefined, visits};
}
