import {writeFileSync} from 'node:fs';
import {random} from './engine.mjs';
import {shapePool} from './allclear-legacy.mjs';
import {bank as original} from './allclear-bank-v2.mjs';
import {bank as baseline} from './allclear-bank-v21.mjs';
import {decodeStage} from './allclear-stages.mjs';
import {analyze,geometry} from './allclear-analysis.mjs';
import {bands,canonicalPuzzle,distribution,qualifies,routeMetrics,strictOpening} from './allclear-metrics.mjs';

const started=performance.now();
const benchmark=process.argv.includes('--benchmark');
const benchmarkHard=process.argv.includes('--benchmark-hard');
const pick=random('app016-physical-opening-v3');
const old=baseline.map(record=>({record,stage:decodeStage(record)}));
const published=[...original.map(decodeStage),...old.map(({stage})=>stage)];
const keys=new Set(published.map(canonicalPuzzle));
const shapeIds=new Map(shapePool.map((shape,id)=>[JSON.stringify(shape),id]));
let nextId=1+Math.max(...published.map(stage=>stage.id));
const records=[];
const report=[];
let hardBases=[];

function screenOpening(choices,shapes) {
  return choices.length>=4 && new Set(choices.map(move=>shapes[move.slot])).size>1;
}

const selectedBands=benchmark?bands.slice(0,1):benchmarkHard?bands.slice(-1):bands;
for (const [size,length,total] of selectedBands) {
  const retained=old.filter(({stage})=>stage.size===size && stage.pieces.length===length)
    .map(entry=>({...entry,metrics:routeMetrics(analyze(entry.stage,entry.stage.route))}))
    .filter(({metrics})=>qualifies(metrics));
  const needed=benchmarkHard?20:total-retained.length;
  const {bits,lines,sweep,placements}=geometry(size);
  const unions=lines.flatMap((line,i)=>[line,...lines.slice(i+1).map(other=>line|other)]);
  const tripleUnions=size===8 && length===5?lines.flatMap((line,i)=>lines.slice(i+1)
    .flatMap((other,j)=>lines.slice(i+j+2).map(last=>line|other|last))):[];
  const moves=shapePool.flatMap((shape,id)=>placements(shape).map(move=>({...move,id})));
  function reversePlacement(board,linesAdded) {
    const full=board|linesAdded;
    const choices=moves.filter(({mask,id})=>(mask&full)===mask &&
      (!linesAdded || (mask&linesAdded)) && (size!==8 || id!==0) && sweep(full^mask)===(full^mask));
    return choices.length?choices[pick(choices.length)]:null;
  }
  function reverseLines(board) {
    return unions.filter(mask=>!(mask&board) && sweep(mask|board)===board);
  }
  if (benchmarkHard) hardBases=old.filter(({stage})=>stage.size===8 && stage.pieces.length===4).map(({stage})=>stage);
  const hardExtensions=size===8 && length===5?hardBases.map(stage=>{
    const board=stage.board.reduce((mask,cell,index)=>cell?mask|bits[index]:mask,0n);
    const route=stage.route.map(({slot,x,y})=>({id:shapeIds.get(JSON.stringify(stage.pieces[slot].shape)),x,y}));
    const masks=[...tripleUnions,...unions].filter(mask=>!(mask&board) && sweep(mask|board)===board);
    return {board,route,masks};
  }).filter(base=>base.masks.length):[];
  const added=[];
  const seen=new Set();
  const introduction=size===4 && length===3;
  const minimumOccupied=size===8?(length===5?32:22):length===5?12:1;
  let strict=retained.filter(({metrics})=>strictOpening(metrics)).length;
  let attempts=0, analyzed=0, budgetMisses=0;
  const maxAttempts=benchmark?20000:benchmarkHard?8000:Math.max(20000,needed*1200);
  for (;added.length<needed && attempts<maxAttempts;attempts++) {
    if (size===8 && attempts>0 && attempts%2000===0) {
      console.log(`${size}/${length}: ${added.length}/${needed} after ${attempts} attempts, ${budgetMisses} search caps`);
    }
    let board=0n;
    const reverse=[];
    if (hardExtensions.length) {
      const base=hardExtensions[pick(hardExtensions.length)];
      const linesAdded=base.masks[pick(base.masks.length)];
      const chosen=reversePlacement(base.board,linesAdded);
      if (!chosen) continue;
      reverse.push(...base.route.slice().reverse(),chosen);
      board=(base.board|linesAdded)^chosen.mask;
    } else {
      const setupRate=size===8 || length===5?15+pick(40):35+pick(50);
      for (let depth=0;depth<length;depth++) {
        const setup=depth>0 && pick(100)<setupRate;
        const masks=setup?[0n]:reverseLines(board);
        if (!masks.length) break;
        const linesAdded=masks[pick(masks.length)];
        const chosen=reversePlacement(board,linesAdded);
        if (!chosen) break;
        reverse.push(chosen);
        board=(board|linesAdded)^chosen.mask;
      }
    }
    if (reverse.length!==length || !board || new Set(reverse.map(turn=>turn.id)).size<2) continue;
    const cells=bits.map(bit=>board&bit?'1':'0').join('');
    if (cells.replaceAll('0','').length<minimumOccupied) continue;
    const ordered=reverse.reverse();
    // Keep occurrence identity even when a shape is used twice at the same position.
    const tray=ordered.map((turn,index)=>({turn,index})).sort((a,b)=>a.turn.id-b.turn.id);
    const shapes=tray.map(({turn})=>turn.id);
    const rawKey=cells+'|'+shapes.join(',');
    if (seen.has(rawKey)) continue;
    seen.add(rawKey);
    const record=[null,size,cells,shapes,
      ordered.map(({x,y},index)=>[tray.findIndex(entry=>entry.index===index),x,y])];
    const stage=decodeStage(record);
    let metrics;
    try {
      const result=analyze(stage,stage.route,size===8?2600:length===5?3500:8000,{
        maxRatio:0.25,
        screen:(choices,shapes)=>screenOpening(choices,shapes) &&
          ((size!==8 && length!==5) || choices.some(move=>move.clears))
      });
      if (!result) continue;
      analyzed++;
      metrics=routeMetrics(result);
    } catch (error) {
      if (error.message!=='Search budget exceeded') throw error;
      budgetMisses++;
      continue;
    }
    if (!qualifies(metrics)) continue;
    const isStrict=strictOpening(metrics);
    if (introduction && needed-added.length<=20-strict && !isStrict) continue;
    const key=canonicalPuzzle(stage);
    if (keys.has(key)) continue;
    keys.add(key);
    strict+=Number(isStrict);
    record[0]=nextId++;
    added.push({record,metrics});
  }
  const entries=[...retained,...added].sort((a,b)=>a.metrics.score-b.metrics.score);
  const first=introduction?entries.filter(({metrics})=>strictOpening(metrics)).slice(0,20):[];
  console.log(`${size}/${length}: kept ${retained.length}, added ${added.length}/${needed}, ${strict} strict, ${attempts} attempts, ${analyzed} analyzed, ${budgetMisses} search caps, ${((performance.now()-started)/1000).toFixed(1)} s`);
  if (benchmark || benchmarkHard) break;
  if (added.length!==needed || (introduction && first.length!==20)) throw new Error('Stage quota not met');
  const firstSet=new Set(first);
  records.push(...[...first,...entries.filter(entry=>!firstSet.has(entry))].map(entry=>entry.record));
  if (size===8 && length===4) hardBases=entries.map(({record})=>decodeStage(record));
  report.push({size,length,retained:retained.length,...distribution(entries.map(entry=>entry.metrics))});
}
if (!benchmark && !benchmarkHard) {
  console.table(report);
  writeFileSync(new URL('./allclear-bank.mjs',import.meta.url),
    '// Generated by allclear-generate.mjs. Keep published IDs and puzzles stable.\nexport const bank = [\n'+
    records.map(record=>'  '+JSON.stringify(record)).join(',\n')+'\n];\n');
}
