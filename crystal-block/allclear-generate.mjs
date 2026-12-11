import {random} from './engine.mjs?v=allclear1';
import {analyze,geometry} from './allclear-analysis.mjs';

const pick = random('allclear-playtest-1');
import {shapePool as pool} from './allclear-stages.mjs';
const stages = [];
for (const size of [4,6,8]) {
  const {bits,lines,sweep,placements}=geometry(size);
  const unions=lines.flatMap((a,i)=>[a,...lines.slice(i+1).map(b=>a|b)]);
  const moves=pool.flatMap((shape,id)=>placements(shape).map(move=>({...move,id})));
  for (let index=0;index<5;index++) {
    const length = size===4 ? [1,1,2,2,3][index] : size===6 ? [3,3,4,4,4][index] : [4,4,4,5,5][index];
    let accepted=false;
    for (let attempt=0;attempt<50000 && !accepted;attempt++) {
      let board=0n;
      const reverse=[];
      for (let depth=0;depth<length;depth++) {
        const setup = depth>0 && size>4 && pick(size===8?3:5)===0;
        const available=unions.filter(mask=>!(mask&board));
        const added=setup ? 0n : available[pick(available.length)];
        if (added===undefined) break;
        const full=board|added;
        if (sweep(full)!==board) break;
        const candidates=moves.filter(({mask,id})=>(mask&full)===mask && (!added || (mask&added)) &&
          (size!==8 || id!==0) && !reverse.some(move=>move.id===id) && sweep(full^mask)===(full^mask));
        if (!candidates.length) break;
        const move=candidates[pick(candidates.length)];
        reverse.push(move);
        board=full^move.mask;
      }
      if (reverse.length!==length || !board) continue;
      const ordered=reverse.reverse();
      const ids=ordered.map(move=>move.id).sort((a,b)=>a-b);
      const route=ordered.map(({id,x,y})=>[ids.indexOf(id),x,y]);
      const rows=Array.from({length:size},(_,y)=>bits.slice(y*size,(y+1)*size).map(bit=>board&bit?'#':'.').join(''));
      const stage={size,board:rows.join('').split('').map(cell=>Number(cell==='#')),
        pieces:ids.map(id=>({shape:pool[id]}))};
      let stats;
      try { stats=analyze(stage,route.map(([slot,x,y])=>({slot,x,y})),size===8?36000:60000); }
      catch (e) { if(e.message!=='Search budget exceeded') throw e; continue; }
      const first=stats[0];
      const forced=stats.slice(1,-1).some(move=>move.clears && move.winning===1 && move.legal>=3);
      if (size===4 && (stats.some(move=>!move.clears) || first.legal>[15,15,15,19,23][index] ||
        (index<2 && (first.winning!==1 || ids[0]===0)) || (index===1 && !rows.some(row=>row.includes('##'))))) continue;
      if (size===6 && (first.legal-first.winning<4 || (index>=2 && !forced) ||
        (index===4 && stats.every(move=>move.clears)))) continue;
      if (size===8 && (!forced || !first.wrongClear || !first.wrongSamePiece || first.legal-first.winning<10 ||
        first.winning>3 || stats.every(move=>move.clears))) continue;
      if (stages.some(stage=>JSON.stringify(stage[1])===JSON.stringify(ids))) continue;
      stages.push([rows,ids,route]);
      // Keep the hand-authored row completion while preserving the seeded sequence.
      const puzzle=size===4 && index===0 ? [["....","##..","....","...."],[1],[[0,2,1]]] : stages.at(-1);
      console.log(JSON.stringify(puzzle));
      accepted=true;
    }
    if (!accepted) throw new Error('No candidate for '+size+' / '+index);
  }
}

