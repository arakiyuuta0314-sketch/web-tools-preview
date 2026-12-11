export function canonicalPuzzle(stage) {
  const {size,board,pieces}=stage;
  let best;
  for(let transform=0;transform<8;transform++) {
    function point(x,y) {
      if(transform&1) [x,y]=[y,x];
      return [transform&2?-x:x,transform&4?-y:y];
    }
    const cells=[];
    for(let y=0;y<size;y++) for(let x=0;x<size;x++) {
      if(!board[y*size+x]) continue;
      const [dx,dy]=point(x,y);
      cells.push((dy+(transform&4?size-1:0))*size+dx+(transform&2?size-1:0));
    }
    const hand=pieces.map(({shape})=>{
      const points=shape.map(([x,y])=>point(x,y));
      const left=Math.min(...points.map(([x])=>x));
      const top=Math.min(...points.map(([,y])=>y));
      return points.map(([x,y])=>(y-top)*size+x-left).sort((a,b)=>a-b).join(',');
    }).sort();
    const key=size+':'+cells.sort((a,b)=>a-b).join(',')+'|'+hand.join(';');
    if(best===undefined || key<best) best=key;
  }
  return best;
}

export function routeMetrics({steps:stats,next,clearOnly}) {
  const opening=stats[0];
  const ratio=opening.winning/opening.legal;
  const mandatorySetup=!clearOnly;
  const nextTrap=next.length>0 && next.every(step=>step.wrongClear>0);
  const nextForced=next.length>0 && next.every(step=>step.forcedOrder);
  const score=2*Number(mandatorySetup) - Math.log(ratio) +
    Math.log1p(opening.wrongClear) + Number(nextTrap) + Number(nextForced);
  return {pieceCount:stats.length,ratio,mandatorySetup,opening,nextTrap,nextForced,score};
}

export function qualifies({opening,ratio,nextTrap}) {
  return opening.forcedOrder && opening.legal-opening.winning>=2 &&
    ratio<=0.25 && (opening.wrongClear>0 || nextTrap);
}

export function strictOpening({pieceCount,opening}) {
  return pieceCount>=3 && opening.winning===1 && opening.forcedOrder && opening.legal>=3 &&
    opening.wrongClear>0 && opening.winningClear===0;
}

export const bands=[[4,3,120],[4,4,130],[6,3,100],[6,4,175],[6,5,75],[8,4,180],[8,5,220]];

export function distribution(entries) {
  const mean=metric=>Number((entries.reduce((sum,entry)=>sum+metric(entry),0)/entries.length).toFixed(2));
  return {n:entries.length,mandatory:mean(e=>100*e.mandatorySetup),
    openingTrap:mean(e=>100*(e.opening.wrongClear>0)), clear:mean(e=>e.opening.immediateClear),
    losingClear:mean(e=>e.opening.wrongClear), winningClear:mean(e=>e.opening.winningClear),
    openingForced:mean(e=>100*e.opening.forcedOrder), uniqueOpening:mean(e=>100*(e.opening.winning===1)),
    strict:entries.filter(strictOpening).length, nextForced:mean(e=>100*e.nextForced),
    nextTrap:mean(e=>100*e.nextTrap),
    winningPct:mean(e=>100*e.ratio), score:mean(e=>e.score)};
}

export function progressionMetrics(result) {
  const metrics=routeMetrics(result);
  const {decisions}=result;
  return {...metrics,decisions,progressionScore:decisions.pressure+2*Number(metrics.mandatorySetup)};
}
