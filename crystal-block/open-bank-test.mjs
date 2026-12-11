import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {place,verify} from './engine.mjs';
import {samples} from './open-long-curve-samples.mjs';
import {firstUnclearedStage,nextStage,stageAddress,stageCounts,stageId,stagePage,stagePieceCount,
  stageProgress,stagePuzzle,stageTotal} from './open-stage-bank.mjs';
import {shapes} from './prototype-rules.mjs';
import {measure,shapeFamily,signature} from './open-bank-metrics.mjs';

const approvedEnds = [
  [40,100,160,230,300],
  [50,100,160,220,280,340,400],
  [40,80,120,160,190,220,250,270,290,300]
];
assert.deepEqual(stageCounts,[300,400,300]);
assert.equal(stageTotal,1000);
assert.equal(createHash('sha256').update(JSON.stringify(samples)).digest('hex'),
  'c1d5d4098aaf3b1c42601991b6453bb9455590d5ec31f5a6a4c6b3d6ba123b2e');
for (let symmetry=0;symmetry<8;symmetry++) {
  const transform=(x,y,max)=>{
    if(symmetry&1)[x,y]=[y,x];
    return [symmetry&2?max-x:x,symmetry&4?max-y:y];
  };
  for(const stage of samples.flat()) {
    const board=Array(64).fill(0);
    stage.board.forEach((color,i)=>{
      const [x,y]=transform(i%8,i>>3,7);
      board[y*8+x]=color?6-color:0;
    });
    const pieces=stage.pieces.map(({shape,color})=>{
      const cells=shape.map(([x,y])=>transform(x,y,0)).reverse();
      const x0=Math.min(...cells.map(([x])=>x)), y0=Math.min(...cells.map(([,y])=>y));
      return {shape:cells.map(([x,y])=>[x-x0,y-y0]),color:6-color};
    }).reverse();
    assert.equal(signature({board,pieces}),signature(stage));
  }
}

const keys=new Set(), scores={};
const mean=(items,key)=>items.reduce((sum,m)=>sum+m[key],0)/items.length;
const round=n=>+n.toFixed(2);
const tally={greedyWins:0,greedyStages:0,multiLineStages:0,mixedStages:0,adjacentSwapAlternatives:0,
  maxPrepRun:0,occupancyMin:64,occupancyMax:0};
const families=new Map(shapes.map((shape,type)=>[JSON.stringify(shape),shapeFamily[type]]));
let largestTransition=0, largestMedianChange=0, totalVisited=0;
for(let tier=0;tier<3;tier++){
  let first=1, previousLast, previousMedian;
  for(const [band,end] of approvedEnds[tier].entries()){
    const count=[3,6,9][tier]+band, metrics=[];
    for(let n=first;n<=end;n++){
      const id=stageId(tier,n), stage=stagePuzzle(id);
      assert.deepEqual(stageAddress(id),{difficulty:tier,number:n});
      assert.equal(stage.board.length,64,id);
      assert(stage.board.every(c=>Number.isInteger(c)&&c>=0&&c<=5),id);
      assert(stage.pieces.every(p=>p.color>=1&&p.color<=5),id);
      assert.equal(stage.pieces.length,count,id);
      assert.equal(stagePieceCount(id),count,id);
      assert.equal(stage.proof.length,count,id);
      assert.equal(stage.openTray,true,id);
      if(n<=5){
        const {board,pieces,proof}=stage;
        assert.equal(JSON.stringify({board,pieces,proof}),JSON.stringify(samples[tier][n-1]),id);
      }
      assert(verify(stage.board,stage.pieces,stage.proof,{fullClear:true}),id);
      const key=signature(stage);
      assert(!keys.has(key),`Duplicate at ${id}`);
      keys.add(key);

      const metric=measure(stage);
      metrics.push(metric);
      let board=stage.board, multi=false, early=false, lines=0;
      stage.proof.forEach(({slot,x,y},i)=>{
        const result=place(board,stage.pieces[slot],x,y);
        board=result.board;
        multi ||= result.lines>1;
        early ||= i<2 && result.lines>0;
        lines+=result.lines;
      });
      const occupied=stage.board.filter(Boolean).length;
      if(n>5){
        assert(new Set(stage.pieces.map(p=>families.get(JSON.stringify(p.shape)))).size>=3,id);
        const irregular=stage.pieces.filter(({shape})=>
          (1+Math.max(...shape.map(([x])=>x)))*(1+Math.max(...shape.map(([,y])=>y)))>shape.length);
        assert(irregular.length>=Math.max(1,Math.floor(count/4)),id);
        assert(metric.row && metric.col && early,id);
        assert(metric.prep>=1 && metric.prep<=Math.max(1,Math.floor(count*[.40,.43,.47][tier])),id);
        assert(metric.maxRun<=[2,2,3][tier],id);
        assert(lines>=2 && occupied>=8 && occupied<=49,id);
        if(n>Math.max(first,6)) assert(metric.difficulty>=metrics.at(-2).difficulty,id);
      }
      tally.greedyWins+=metric.wins;
      tally.greedyStages+=Number(metric.wins>0);
      tally.multiLineStages+=Number(multi);
      tally.mixedStages+=Number(metric.row&&metric.col);
      // Check whether at least one adjacent pair of proof moves can be reordered.
      // This samples alternate orders without enumerating every possible solution.
      tally.adjacentSwapAlternatives+=Number(stage.proof.slice(1).some((_,i)=>{
        const route=stage.proof.slice();
        [route[i],route[i+1]]=[route[i+1],route[i]];
        return verify(stage.board,stage.pieces,route,{fullClear:true});
      }));
      tally.maxPrepRun=Math.max(tally.maxPrepRun,metric.maxRun);
      tally.occupancyMin=Math.min(tally.occupancyMin,occupied);
      tally.occupancyMax=Math.max(tally.occupancyMax,occupied);
    }
    const difficulty=metrics.map(m=>m.difficulty).sort((a,b)=>a-b);
    const quantile=p=>difficulty[Math.floor((difficulty.length-1)*p)];
    const median=quantile(.5);
    const transition=previousLast===undefined?0:metrics[0].difficulty-previousLast;
    const medianChange=previousMedian===undefined?0:median-previousMedian;
    largestTransition=Math.max(largestTransition,Math.abs(transition));
    largestMedianChange=Math.max(largestMedianChange,Math.abs(medianChange));
    console.log(JSON.stringify({tier,count,range:[first,end],quartiles:[.25,.5,.75].map(p=>round(quantile(p))),
      transition:round(transition),medianChange:round(medianChange),greedyWinRate:round(mean(metrics,'wins')/4),
      prepFraction:round(mean(metrics,'prep')/count),clearRank:round(mean(metrics,'rank')),choice:round(mean(metrics,'choice'))}));
    previousLast=metrics.at(-1).difficulty;
    previousMedian=median;
    first=end+1;
  }
  const pageCount=[25,34,25][tier];
  let nextNumber=1;
  for(let page=0;page<pageCount;page++){
    const bounds=stagePage(tier,page);
    assert.equal(bounds.pageCount,pageCount);
    assert.equal(bounds.first,nextNumber);
    assert(bounds.last-bounds.first+1<=12);
    nextNumber=bounds.last+1;
  }
  assert.equal(nextNumber,stageCounts[tier]+1);
  assert.deepEqual(stagePage(tier,pageCount-1),{
    first:[289,397,289][tier],last:stageCounts[tier],pageCount,count:stageCounts[tier]
  });
}

assert(largestTransition<.6,`Piece band boundary jump: ${largestTransition}`);
assert(largestMedianChange<.8,`Adjacent band median jump: ${largestMedianChange}`);
assert.equal(keys.size,1000);
assert.equal(nextStage('0-300'),'1-1');
assert.equal(nextStage('1-400'),'2-1');
assert.equal(nextStage('2-300'),null);
for(const id of ['0-301','1-401','2-301','3-1','0-0','0-01','bad']){
  assert.equal(stageAddress(id),null);
  assert.equal(stagePuzzle(id),null);
  assert.equal(nextStage(id),null);
}
for(let id='0-1';id;id=nextStage(id)){
  assert(!(id in scores),id);
  assert.equal(firstUnclearedStage(scores),id);
  scores[id]=100;
  totalVisited++;
}
assert.equal(totalVisited,1000);
assert.equal(firstUnclearedStage(scores),null);
assert.deepEqual(stageProgress({...scores,'0-301':999}),stageCounts);
const restored=JSON.parse(JSON.stringify(scores));
restored['1-400']=0;
restored['2-1']='100';
assert.equal(firstUnclearedStage(restored),'1-400');
assert.equal(firstUnclearedStage(restored,0),null);
assert.equal(firstUnclearedStage(restored,1),'1-400');
assert.equal(firstUnclearedStage(restored,2),'2-1');
assert.deepEqual(stageProgress(restored),[300,399,299]);
const puzzle=stagePuzzle('2-300');
puzzle.pieces[0].shape[0][0]=99;
assert.notEqual(stagePuzzle('2-300').pieces[0].shape[0][0],99);
console.log(JSON.stringify({...tally,largestTransition:round(largestTransition),largestMedianChange:round(largestMedianChange)}));
console.log('Verified 1000 unique full-clear stages, accepted stage identity, bands, pages and progression.');
