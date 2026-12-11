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

export function routeMetrics(stats) {
  const setup=stats.filter(step=>!step.clears).length;
  const wrong=stats[0].legal-stats[0].winning;
  const ratio=stats[0].winning/stats[0].legal;
  const wrongClear=stats.reduce((sum,step)=>sum+step.wrongClear,0);
  const forced=stats.slice(0,-1).filter(step=>step.winning===1 && step.legal>1).length;
  const score=2.5*setup + 2*Math.log1p(wrong) - Math.log(ratio) +
    1.5*Math.log1p(wrongClear) + forced;
  return {setup,wrong,ratio,wrongClear,forced,score};
}
