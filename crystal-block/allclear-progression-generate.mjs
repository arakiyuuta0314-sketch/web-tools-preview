import {writeFileSync} from 'node:fs';
import {random} from './engine.mjs';
import {shapePool} from './allclear-legacy.mjs';
import {bank as v20} from './allclear-bank-v2.mjs';
import {bank as v21} from './allclear-bank-v21.mjs';
import {bank as baseline} from './allclear-bank-v22.mjs';
import {bank as live} from './allclear-bank.mjs';
import {decodeStage} from './allclear-stages.mjs';
import {analyze,geometry} from './allclear-analysis.mjs';
import {canonicalPuzzle,progressionMetrics,qualifies} from './allclear-metrics.mjs';

const benchmark=process.argv.includes('--benchmark');
const reorder=process.argv.includes('--reorder');
const old=baseline.map(record=>({record,stage:decodeStage(record)}));
const historical=[...v20,...v21,...baseline].map(decodeStage);
const keys=new Set(historical.map(canonicalPuzzle));
let nextId=1+Math.max(...historical.map(stage=>stage.id));
const pick=random('app016-v23-decision-depth');
const added=[];

function extensions(size,entries,quotas) {
  const {bits,lines,sweep,placements}=geometry(size);
  const moves=shapePool.flatMap((shape,id)=>id===0?[]:placements(shape).map(move=>({...move,id})));
  const unions=lines.flatMap((line,i)=>[line,...lines.slice(i+1)
    .flatMap((other,j)=>[line|other,...lines.slice(i+j+2).map(last=>line|other|last)])]);
  const occupancy=cells=>bits.reduce((board,bit,i)=>cells[i]?board|bit:board,0n);
  const base=record=>{
    const [, , ,shapes,route]=record;
    return {board:occupancy(decodeStage(record).board),route:route.map(([slot,x,y])=>({id:shapes[slot],x,y})),choices:null};
  };
  let parents=entries.map(({record})=>base(record));
  let previousParents=[];
  const seen=new Set();
  for (const [length,target] of quotas) {
    const started=performance.now();
    const initialParents=parents.slice();
    // A setup move in reverse frees a shape footprint and can expose whole
    // lines for the next reverse clear. Try it even when the setup itself
    // would be too permissive as a puzzle opening.
    for (const parent of previousParents) {
      const first=parent.route[0];
      const placed=parent.board|placements(shapePool[first.id]).find(move=>move.x===first.x && move.y===first.y).mask;
      const erased=placed^sweep(placed);
      const setups=moves.filter(move=>(move.mask&parent.board)===move.mask && (move.mask&erased));
      for (let i=0;i<12 && setups.length;i++) {
        const index=pick(setups.length);
        const [move]=setups.splice(index,1);
        parents.push({board:parent.board^move.mask,route:[move,...parent.route],choices:null});
      }
    }
    const accepted=[];
    const nextParents=[];
    let screened=0, caps=0, solved=0, attempts=0, maxVisits=0, twoForcedPositions=0;
    const budget=benchmark?1500:Math.max(4500,target*90);
    while(parents.length && attempts<budget && accepted.length<target) {
      const index=pick(parents.length), parent=parents[index];
      parent.choices??=unions.filter(mask=>!(mask&parent.board) && sweep(mask|parent.board)===parent.board)
        .flatMap(mask=>moves.filter(move=>(move.mask&mask) && (move.mask&(parent.board|mask))===move.mask &&
          sweep((parent.board|mask)^move.mask)===((parent.board|mask)^move.mask))
          .map(move=>({move,board:(parent.board|mask)^move.mask})));
      if (!parent.choices.length) {
        parents[index]=parents.at(-1);
        parents.pop();
        continue;
      }
      const choice=pick(parent.choices.length);
      const {move,board}=parent.choices[choice];
      parent.choices[choice]=parent.choices.at(-1);
      parent.choices.pop();
      attempts++;
      const cells=bits.map(bit=>board&bit?'1':'0').join('');
      const route=[move,...parent.route];
      const tray=route.map(({id},i)=>({id,i})).sort((a,b)=>a.id-b.id);
      const shapes=tray.map(({id})=>id);
      const rawKey=cells+'|'+shapes.join(',');
      if (seen.has(rawKey)) continue;
      seen.add(rawKey);
      const record=[null,size,cells,shapes,route.map(({x,y},i)=>[tray.findIndex(entry=>entry.i===i),x,y])];
      const stage=decodeStage(record);
      let result;
      try {
        result=analyze(stage,stage.route,benchmark?9000:10000,{
          maxRatio:0.25,
          screen:(choices,shapes)=>{
            const pass=choices.length>=6 && choices.some(move=>move.clears) &&
              new Set(choices.map(move=>shapes[move.slot])).size>=2;
            screened+=Number(pass);
            return pass;
          },
        },3);
      } catch (error) {
        if (error.message!=='Search budget exceeded') throw error;
        caps++;
        continue;
      }
      if (!result) continue;
      solved++;
      maxVisits=Math.max(maxVisits,result.visits);
      const metrics=progressionMetrics(result);
      const {decisions}=metrics;
      if (!qualifies(metrics) || metrics.opening.wrongClear===0 || decisions.contestedTurns<3 ||
          decisions.forcedShapes<2 || decisions.trapTurns<2 || decisions.forcedPositions<1) continue;
      const key=canonicalPuzzle(stage);
      if (keys.has(key)) continue;
      keys.add(key);
      record[0]=nextId++;
      twoForcedPositions+=Number(decisions.forcedPositions>=2);
      accepted.push({record,metrics});
      nextParents.push(base(record));
    }
    console.log({size,length,target,accepted:accepted.length,attempts,screened,solved,caps,maxVisits,twoForcedPositions,
      seconds:Number(((performance.now()-started)/1000).toFixed(2))});
    added.push(...accepted);
    previousParents=initialParents.concat(parents.filter(parent=>parent.route.length===length-1));
    parents=nextParents;
  }
}

if (reorder) {
  for (const record of live) if (record[0]>=nextId) added.push({record});
} else {
  extensions(8,old.filter(({stage})=>stage.size===8 && stage.pieces.length===5 &&
    stage.board.filter(Boolean).length>=30),benchmark?[[6,20],[7,12],[8,6]]:[[6,145],[7,18],[8,6]]);
  if (!benchmark) extensions(6,old.filter(({stage})=>stage.size===6 && stage.pieces.length===5),[[6,55]]);
}

const byDifficulty=(a,b)=>a.metrics.progressionScore-b.metrics.progressionScore;

function beginnerOrder(entries,previous) {
  const bands=Array.from({length:10},(_,index)=>entries.slice(23*index,23*(index+1)));
  // Mix part of each band with its counterpart at the opposite end of
  // the tier. This keeps the special opening from leading into a block
  // of the lowest-pressure puzzles while preserving a rising band mean.
  for (let i=0;i<bands.length/2;i++) {
    const early=bands[i], late=bands[bands.length-1-i];
    for (let j=1;j<23;j+=3) {
      [early[j],late[j]]=[late[j],early[j]];
    }
  }
  const mean=band=>band.reduce((sum,{metrics})=>sum+metrics.progressionScore,0)/band.length;
  return bands.sort((a,b)=>mean(a)-mean(b)).flatMap(band=>{
    band.sort(byDifficulty);
    const cycle=[...band.filter((_,i)=>i%2===0),...band.filter((_,i)=>i%2===1).reverse()];
    const distance=entry=>Math.abs(byDifficulty(entry,previous));
    const start=cycle.reduce((closest,entry,i)=>distance(entry)<distance(cycle[closest])?i:closest,0);
    const ordered=[...cycle.slice(start),...cycle.slice(0,start)];
    previous=ordered.at(-1);
    return ordered;
  });
}

if (!benchmark) {
  for (const entry of [...old,...added]) {
    const stage=entry.stage??decodeStage(entry.record);
    entry.metrics=progressionMetrics(analyze(stage,stage.route,250000,undefined,stage.pieces.length));
  }
  const bank=old.slice(0,20);
  for (const size of [4,6,8]) {
    const incoming=added.filter(({record})=>record[1]===size);
    const prior=old.filter(({stage},index)=>index>=20 && stage.size===size);
    // Remove the lowest-pressure older stages, keeping the entire beginner tier.
    prior.sort(byDifficulty);
    prior.splice(0,incoming.length);
    const sorted=[...prior,...incoming].sort(byDifficulty);
    bank.push(...(size===4?beginnerOrder(sorted,bank.at(-1)):sorted));
  }
  console.log({retained:old.length-added.length,replacements:added.length});
  if (process.argv.includes('--write')) {
    writeFileSync(new URL('./allclear-bank.mjs',import.meta.url),
      '// Generated by allclear-progression-generate.mjs. Keep published IDs and puzzles stable.\nexport const bank = [\n'+
      bank.map(({record})=>'  '+JSON.stringify(record)).join(',\n')+'\n];\n');
  }
}



