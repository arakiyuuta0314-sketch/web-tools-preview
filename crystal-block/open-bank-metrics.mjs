import {bit, indices, occupancy, shapes, moves, rows, cols} from './prototype-rules.mjs';

const symmetries = Array.from({length:8}, (_, i) => (x,y,edge) => {
  if (i & 1) [x,y] = [y,x];
  return [i & 2 ? edge-x : x, i & 4 ? edge-y : y];
});
const boardMaps = symmetries.map(transform => indices.map(i => {
  const [x,y] = transform(i%8,i>>3,7);
  return y*8+x;
}));
function shapeKey(shape) {
  const x0 = Math.min(...shape.map(([x]) => x));
  const y0 = Math.min(...shape.map(([,y]) => y));
  return shape.map(([x,y]) => (y-y0)*8+x-x0).sort((a,b) => a-b).join('.');
}
export const typeOf = new Map(shapes.map((shape,type) => [shapeKey(shape),type]));
const shapeKeys = symmetries.map(transform => shapes.map(shape =>
  shapeKey(shape.map(([x,y]) => transform(x,y,0)))));
export const shapeFamily = shapes.map((_,type) => shapeKeys.map(keys => keys[type]).sort()[0]);
export function signature(stage) {
  const occupied = indices.filter(i => stage.board[i]);
  const types = stage.pieces.map(p => typeOf.get(shapeKey(p.shape)));
  return boardMaps.map((map,i) => {
    let board = 0n;
    for (const cell of occupied) board |= bit[map[cell]];
    return board.toString(16)+':'+types.map(type => shapeKeys[i][type]).sort().join('/');
  }).sort()[0];
}

const low = b => Number(b & 0xffffffffn) >>> 0;
const high = b => Number(b >> 32n) >>> 0;
function pop(value) {
  value -= (value >>> 1) & 0x55555555;
  value = (value & 0x33333333) + ((value >>> 2) & 0x33333333);
  return Math.imul((value+(value >>> 4)) & 0x0f0f0f0f,0x01010101) >>> 24;
}
const lines = [...rows,...cols].map(b => [low(b),high(b)]);
const placements = moves.map((group,type) => group.map(m => ({
  ...m, lo:low(m.bits), hi:high(m.bits), size:shapes[type].length,
  touched:lines.filter(([lo,hi]) => (lo & low(m.bits)) || (hi & high(m.bits)))
})));
function cleared(lo,hi,move) {
  let cl = 0, ch = 0, lines = 0;
  for (const [l,h] of move.touched) {
    if ((lo & l) === (l|0) && (hi & h) === (h|0)) {
      cl |= l;
      ch |= h;
      lines++;
    }
  }
  return [cl,ch,lines];
}

export function measure(stage, greedyTrials=4) {
  const board = occupancy(stage.board);
  const tray = stage.pieces.map(p => placements[typeOf.get(shapeKey(p.shape))]);
  let lo = low(board), hi = high(board);
  let prep=0, run=0, maxRun=0, opening=0, rank=0, choice=0, row=false, col=false;
  const remaining = tray.slice();
  let remainingCount = tray.length;
  for (const {slot,x,y} of stage.proof) {
    const move = remaining[slot].find(m => m.i===y*8+x);
    const [cl,ch,n] = cleared(lo|move.lo,hi|move.hi,move);
    let valid=0, better=0;
    for (const group of remaining) if (group) for (const m of group) {
      if ((lo & m.lo) || (hi & m.hi)) continue;
      valid++;
      const count = cleared(lo|m.lo,hi|m.hi,m)[2];
      better += Number(count>n);
    }
    const cost = better/valid;
    if (tray.length-remainingCount<2) opening+=cost/2;
    choice += Math.log2(1+valid)/Math.log2(1+64*remainingCount);
    rank += cost;
    if (!n) {
      prep++;
      maxRun=Math.max(maxRun,++run);
    } else {
      run=0;
      row ||= rows.some(b => ((lo|move.lo)&low(b))===(low(b)|0) && ((hi|move.hi)&high(b))===(high(b)|0));
      col ||= cols.some(b => ((lo|move.lo)&low(b))===(low(b)|0) && ((hi|move.hi)&high(b))===(high(b)|0));
    }
    lo=(lo|move.lo)&~cl;
    hi=(hi|move.hi)&~ch;
    remaining[slot]=null;
    remainingCount--;
  }
  let wins=0, residue=0;
  for (let trial=0;trial<greedyTrials;trial++) {
    const hand=tray.slice();
    lo=low(board); hi=high(board);
    let used=0;
    while (used<tray.length) {
      let best=-Infinity, slot=-1, nextLo=0, nextHi=0;
      const loNeighbors = ((lo & 0x7f7f7f7f)<<1)|((lo & 0xfefefefe)>>>1)|(lo<<8)|(lo>>>8)|(hi<<24);
      const hiNeighbors = ((hi & 0x7f7f7f7f)<<1)|((hi & 0xfefefefe)>>>1)|(hi<<8)|(hi>>>8)|(lo>>>24);
      for (let i=0;i<hand.length;i++) if (hand[i]) for (const m of hand[i]) {
        if ((lo & m.lo) || (hi & m.hi)) continue;
        const [cl,ch,n]=cleared(lo|m.lo,hi|m.hi,m);
        const contact=pop(loNeighbors&m.lo)+pop(hiNeighbors&m.hi);
        const tie=(Math.imul((m.i+1)*113+(i+1)*31+used*557,0x9e3779b1+trial*211978291)>>>0)/2**32;
        const value=n*9 + [0,0.4,1,-0.35][trial]*contact + [0,-0.22,0.2,-0.1][trial]*m.size + tie;
        if (value>best) {
          best=value; slot=i; nextLo=(lo|m.lo)&~cl; nextHi=(hi|m.hi)&~ch;
        }
      }
      if (slot<0) break;
      lo=nextLo; hi=nextHi; hand[slot]=null; used++;
    }
    wins+=Number(used===tray.length && !(lo|hi));
    residue+=(pop(lo)+pop(hi))/64+(tray.length-used)/tray.length;
  }
  const n=tray.length;
  const difficulty = (1-wins/greedyTrials)*2.8 + residue/greedyTrials*3 +
    rank/n*12 + opening*2 + prep/n*5 + maxRun*.45 + choice/n*2;
  return {difficulty,wins,prep,maxRun,rank:rank/n,opening,choice:choice/n,row,col,residue:residue/greedyTrials};
}
