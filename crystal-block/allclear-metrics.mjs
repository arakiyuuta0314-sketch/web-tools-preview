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

export function routeMetrics({steps:stats,clearOnly}) {
  const setup=stats.filter(step=>!step.clears).length;
  const wrong=stats[0].legal-stats[0].winning;
  const ratio=stats[0].winning/stats[0].legal;
  const wrongClear=stats.reduce((sum,step)=>sum+step.wrongClear,0);
  const forced=stats.slice(0,-1).filter(step=>step.winning===1 && step.legal>1).length;
  const forcedOrder=stats.filter(step=>step.forcedOrder).length;
  const mandatorySetup=!clearOnly;
  const opening=stats[0];
  const score=2*Number(mandatorySetup) - Math.log(ratio) +
    2*Math.log1p(opening.wrongClear) + Math.log1p(wrongClear-opening.wrongClear) + forcedOrder + 0.5*forced;
  return {setup,wrong,ratio,wrongClear,forced,forcedOrder,mandatorySetup,opening,score};
}

export function qualifies({mandatorySetup,opening,ratio}) {
  return opening.legal>opening.winning && (mandatorySetup ||
    (opening.wrongClear>0 && ratio<=0.35 && opening.legal>=4));
}

export const bands=[[4,2,130],[4,3,120],[6,3,175],[6,4,175],[8,4,280],[8,5,120]];

export function distribution(entries) {
  const mean=metric=>Number((entries.reduce((sum,entry)=>sum+metric(entry),0)/entries.length).toFixed(2));
  return {n:entries.length,mandatory:mean(e=>100*e.mandatorySetup),
    openingTrap:mean(e=>100*(e.opening.wrongClear>0)), clear:mean(e=>e.opening.immediateClear),
    losingClear:mean(e=>e.opening.wrongClear), winningClear:mean(e=>e.opening.winningClear),
    winningSetup:mean(e=>e.opening.winningSetup), forcedOrder:mean(e=>e.forcedOrder),
    winningPct:mean(e=>100*e.ratio), score:mean(e=>e.score)};
}
