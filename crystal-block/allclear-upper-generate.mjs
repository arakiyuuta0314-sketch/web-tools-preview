import {appendFileSync,existsSync,readFileSync,writeFileSync} from 'node:fs';
import {random} from './engine.mjs';
import {shapePool} from './allclear-legacy.mjs';
import {bank as v20} from './allclear-bank-v2.mjs';
import {bank as v21} from './allclear-bank-v21.mjs';
import {bank as v22} from './allclear-bank-v22.mjs';
import {bank as baseline} from './allclear-bank-v23.mjs';
import {decodeStage} from './allclear-stages.mjs';
import {analyze,geometry} from './allclear-analysis.mjs';
import {canonicalPuzzle,progressionMetrics,qualifies} from './allclear-metrics.mjs';

const [mode='benchmark',seed='1',budgetArg='1800',checkpoint='.v24-candidates.jsonl']=process.argv.slice(2);
const historical=[...v20,...v21,...v22,...baseline];
const keys=new Set(historical.map(record=>canonicalPuzzle(decodeStage(record))));
const score=entry=>entry.metrics.progressionScore;
const stronger=(a,b)=>score(b)-score(a);
const entryFor=record=>{
  const stage=decodeStage(record);
  return {record,metrics:progressionMetrics(analyze(stage,stage.route,250000,undefined,stage.pieces.length)),root:record[0]};
};
const old=baseline.slice(600).map(entryFor);
const saved=existsSync(checkpoint)?readFileSync(checkpoint,'utf8').trim().split('\n').filter(Boolean).map(JSON.parse):[];
for (const {record} of saved) keys.add(canonicalPuzzle(decodeStage(record)));

const deep=({metrics:{decisions:d}})=>d.forcedShapes===3 && d.trapTurns===3 &&
  d.contestedTurns===3 && d.laterContestedTurns>=2;
const boardKey=({record})=>canonicalPuzzle({...decodeStage(record),pieces:[]});
function finishKey({record},remaining) {
  const {size,board,pieces,route}=decodeStage(record);
  const {bits,sweep,placements}=geometry(size);
  let occupied=bits.reduce((mask,bit,i)=>board[i]?mask|bit:mask,0n);
  const used=new Set();
  for (const {slot,x,y} of route.slice(0,route.length-remaining)) {
    occupied=sweep(occupied|placements(pieces[slot].shape).find(move=>move.x===x && move.y===y).mask);
    used.add(slot);
  }
  return canonicalPuzzle({size,board:bits.map(bit=>Boolean(bit&occupied)),
    pieces:pieces.filter((_,slot)=>!used.has(slot))});
}
const summarize=entries=>({n:entries.length,bridge:entries.filter(e=>score(e)>=23.44).length,
  deep:entries.filter(deep).length,deepWithTwoLater:entries.filter(e=>deep(e)&&e.metrics.decisions.laterForcedShapes>=2).length});

if (mode==='select') {
  const byScore=[...old,...saved].filter(e=>e.record[3].length<=7).sort(stronger);
  const usedBoards=new Set(), roots=new Map(), boards=new Map(), endings=new Map();
  function keysFor(entry) {
    if (!boards.has(entry)) boards.set(entry,boardKey(entry));
    return boards.get(entry);
  }
  function finishesFor(entry) {
    if (!endings.has(entry)) endings.set(entry,[4,5,6].map(remaining=>finishKey(entry,remaining)));
    return endings.get(entry);
  }
  function select(entries,count,predicate,rootCap,limitFinishes=false) {
    const chosen=[];
    for (const entry of entries) {
      const key=keysFor(entry);
      if (usedBoards.has(key) || (roots.get(entry.root)??0)>=rootCap) continue;
      if (!predicate(entry)) continue;
      if (limitFinishes) {
        const finishes=finishCaps.map((rule,i)=>({...rule,key:finishesFor(entry)[i]}));
        if (finishes.some(({counts,key,cap})=>(counts.get(key)??0)>=cap)) continue;
        for (const {counts,key} of finishes) counts.set(key,(counts.get(key)??0)+1);
      }
      usedBoards.add(key);
      roots.set(entry.root,(roots.get(entry.root)??0)+1);
      chosen.push(entry);
      if (chosen.length===count) break;
    }
    return chosen;
  }
  let finishCaps;
  // Keep all active puzzles that meet the bridge target if they fit below
  // the finale. Preserve harder active puzzles when they qualify for it.
  const mainPool=[...old.filter(e=>score(e)>=23.44).sort(stronger),...byScore.filter(e=>e.record[0]===null),
    ...old.filter(e=>score(e)<23.44).sort(stronger)];
  const mean=entries=>entries.reduce((sum,e)=>sum+score(e),0)/entries.length;
  const width=25, mainBands=12;
  const options=[];
  for (const four of [24,32,38,44,50,56,64]) for (const five of [3,4,5,6]) {
    usedBoards.clear();
    roots.clear();
    finishCaps=[[4,four],[5,five],[6,1]].map(([remaining,cap])=>({remaining,cap,counts:new Map()}));
    const elite=select(byScore,100,e=>score(e)>=23.44 && deep(e)&&e.metrics.decisions.laterForcedShapes>=2,4,true)
      .reverse();
    if (elite.length!==100) continue;
    // Keep the strongest 25 in the final band. Distribute the other
    // finale stages into increasing columns of three. The first of
    // each column then caps its corresponding column in stages 601–900.
    const finale=Array.from({length:3},(_,row)=>
      Array.from({length:width},(_,column)=>elite[3*column+row])).flat().concat(elite.slice(75));
    const ceilings=finale.slice(0,width).map(score);
    const slots=ceilings.flatMap(ceiling=>Array(mainBands).fill(ceiling));
    const main=select(mainPool,300,e=>{
      const index=slots.findIndex(ceiling=>score(e)<=ceiling);
      if (e.record[3].length>7 || index<0) return false;
      slots.splice(index,1);
      return true;
    },8);
    if (main.length!==300) continue;
    const lanes=ceilings.map(ceiling=>({ceiling,entries:[]}));
    let fits=true;
    for (const entry of main.sort(stronger)) {
      let lane;
      for (const candidate of lanes) {
        if (score(entry)>candidate.ceiling || candidate.entries.length===mainBands) continue;
        if (!lane || candidate.entries.length<lane.entries.length) lane=candidate;
      }
      if (!lane) {
        fits=false;
        break;
      }
      lane.entries.push(entry);
    }
    if (!fits) continue;
    const advanced=Array.from({length:mainBands},(_,row)=>lanes.map(({entries})=>entries[mainBands-row-1]))
      .flat().concat(finale);
    options.push({advanced,elite,floor:score(elite[0]),finishCaps,four,five,
      bridge:mean(advanced.slice(0,25)),finaleMean:mean(elite)});
  }
  options.sort((a,b)=>Math.min(23.44,b.bridge)-Math.min(23.44,a.bridge) ||
    (a.four+a.five*4)-(b.four+b.five*4) || b.finaleMean-a.finaleMean);
  if (!options.length) throw new Error('Insufficient distinct advanced boards');
  const {advanced,elite,floor,finishCaps:chosenCaps,bridge,finaleMean}=options[0];
  console.log('Selection',options.slice(0,5).map(({four,five,bridge,finaleMean,floor})=>
    ({four,five,bridge,finaleMean,floor})));
  let id=1+Math.max(...historical.map(record=>decodeStage(record).id));
  const bank=[...baseline.slice(0,600),...advanced.map(({record})=>record[0]===null?[id++,...record.slice(1)]:record)];
  console.log({old:summarize(old),pool:summarize(saved),advanced:summarize(advanced),elite:summarize(elite),
    retained:advanced.filter(({record})=>record[0]!==null).length,floor,
    finaleFinishes:chosenCaps.map(({remaining,counts})=>[remaining,counts.size,Math.max(...counts.values())]),
    finaleHands:new Set(elite.map(({record})=>record[3].slice().sort((a,b)=>a-b).join(','))).size,
    finaleRoots:new Set(elite.map(({root})=>root)).size,
    bridge,finaleMean});
  writeFileSync(new URL('./allclear-bank.mjs',import.meta.url),
    '// Advanced tier generated by allclear-upper-generate.mjs. IDs are independent of display order.\nexport const bank = [\n'+
    bank.map(record=>'  '+JSON.stringify(record)).join(',\n')+'\n];\n');
} else {
  const {bits,lines,sweep,placements}=geometry(8);
  const moves=shapePool.flatMap((shape,id)=>id===0?[]:placements(shape).map(move=>({...move,id})));
  const touching=lines.map(line=>moves.filter(move=>move.mask&line));
  const rng=random('app016-v24-'+seed);
  const maskFor=cells=>bits.reduce((mask,bit,i)=>cells[i]==='1'?mask|bit:mask,0n);
  function parentFor(entry,replace) {
    const [,,,shapes,steps]=entry.record;
    const route=steps.map(([slot,x,y])=>({id:shapes[slot],x,y}));
    let board=maskFor(entry.record[2]);
    if (replace) {
      const {id,x,y}=route.shift();
      board=sweep(board|placements(shapePool[id]).find(move=>move.x===x && move.y===y).mask);
    }
    return {board,route,root:entry.root};
  }
  function reverseOptions({board}) {
    // Every erased line is empty in the successor. Restore compatible
    // sets of lines, then remove one shape that intersects every line.
    const empty=lines.map((line,i)=>({line,i})).filter(({line})=>!(line&board));
    const choices=[];
    function reverseLines(union,indices) {
      const filled=board|union;
      if (sweep(filled)!==board) return;
      for (const move of touching[indices[0]]) {
        if (move.mask&~filled || indices.some(i=>!(move.mask&lines[i]))) continue;
        const before=filled^move.mask;
        if (sweep(before)===before) choices.push({move,board:before});
      }
    }
    for (const [index,{line,i}] of empty.entries()) {
      reverseLines(line,[i]);
      for (let j=index+1;j<empty.length;j++) {
        const second=empty[j];
        reverseLines(line|second.line,[i,second.i]);
        for (const third of empty.slice(j+1)) reverseLines(line|second.line|third.line,[i,second.i,third.i]);
      }
    }
    // Reverse setup placements can force the following move to clear.
    for (const move of moves) if ((move.mask&board)===move.mask) choices.push({move,board:board^move.mask});
    return choices;
  }
  const parents=[];
  const parentKeys=new Set();
  const parentFinishes=new Map();
  function addParent(entry,replace=false) {
    const parent=parentFor(entry,replace);
    const key=parent.board+'|'+parent.route.map(({id,x,y})=>[id,x,y].join(',')).join(';');
    if (!parentKeys.has(key)) {
      if (mode==='diversify') {
        const finish=finishKey(entry,4);
        const count=parentFinishes.get(finish)??0;
        if (count>=12) return;
        parentFinishes.set(finish,count+1);
      }
      parents.push(parent);
      parentKeys.add(key);
    }
  }
  const older=mode==='diversify'?v22.slice(600).filter(record=>record[3].length===5).map(entryFor):[];
  const seeds=mode==='diversify'?[...older,...old,...saved].sort(stronger):[...old,...saved];
  for (const entry of seeds) {
    const length=entry.record[3].length;
    if (length>=5 && length<7 && score(entry)>=20) addParent(entry);
    if (length>=5 && length<=7 && score(entry)>=22) addParent(entry,true);
  }
  const seen=new Set();
  const stats={attempts:0,solved:0,caps:0,maxVisits:0,duplicates:0};
  const accepted=[];
  const started=performance.now();
  const budget=Number(budgetArg);
  while (parents.length && stats.attempts<budget) {
    const index=rng(parents.length),parent=parents[index];
    parent.choices??=reverseOptions(parent);
    if (!parent.choices.length) {
      parents[index]=parents.at(-1);
      parents.pop();
      continue;
    }
    const choice=rng(parent.choices.length);
    const {move,board}=parent.choices[choice];
    parent.choices[choice]=parent.choices.at(-1);
    parent.choices.pop();
    stats.attempts++;
    const cells=bits.map(bit=>board&bit?'1':'0').join('');
    const route=[move,...parent.route];
    const tray=route.map(({id},i)=>({id,i})).sort((a,b)=>a.id-b.id);
    const shapes=tray.map(({id})=>id);
    const rawKey=cells+'|'+shapes.join(',');
    if (seen.has(rawKey)) continue;
    seen.add(rawKey);
    const record=[null,8,cells,shapes,route.map(({x,y},i)=>[tray.findIndex(entry=>entry.i===i),x,y])];
    const stage=decodeStage(record);
    let result;
    try {
      result=analyze(stage,stage.route,14000,{
        maxRatio:0.25,
        screen:(choices,shapes)=>choices.length>=6 && choices.some(move=>move.clears) &&
          new Set(choices.map(move=>shapes[move.slot])).size>=2,
      },shapes.length);
    } catch (error) {
      if (error.message!=='Search budget exceeded') throw error;
      stats.caps++;
      continue;
    }
    if (!result) continue;
    stats.solved++;
    stats.maxVisits=Math.max(stats.maxVisits,result.visits);
    const metrics=progressionMetrics(result), d=metrics.decisions;
    if (!qualifies(metrics) || !metrics.opening.wrongClear || d.forcedShapes<2 || d.trapTurns<2 ||
        d.contestedTurns<3 || metrics.progressionScore<22.5) continue;
    const key=canonicalPuzzle(stage);
    if (keys.has(key)) {
      stats.duplicates++;
      continue;
    }
    keys.add(key);
    const entry={record,metrics,root:parent.root};
    accepted.push(entry);
    if (mode!=='benchmark') appendFileSync(checkpoint,JSON.stringify(entry)+'\n');
    if (shapes.length<7) addParent(entry);
  }
  console.log({seed,...stats,...summarize(accepted),old:summarize(old),
    distinctBoards:new Set(accepted.map(boardKey)).size,
    seconds:(performance.now()-started)/1000});
}
