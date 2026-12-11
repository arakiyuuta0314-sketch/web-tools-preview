import assert from 'node:assert/strict';
import {decodeStage,stages} from './allclear-stages.mjs';
import {bank as original} from './allclear-bank-v2.mjs';
import {bank as v21} from './allclear-bank-v21.mjs';
import {bank as v22} from './allclear-bank-v22.mjs';
import {bank as baseline} from './allclear-bank-v23.mjs';
import {bank as current} from './allclear-bank.mjs';
import {analyze,geometry} from './allclear-analysis.mjs';
import {canonicalPuzzle,distribution,progressionMetrics,qualifies,strictOpening} from './allclear-metrics.mjs';
import {move,start,undo} from './allclear-game.mjs';
import {placementAim} from './placement.mjs';
import {clearSweep} from './crystal-effects.mjs';

const counts=[[4,250],[6,350],[8,400]];
assert.deepEqual(stages.map(({size})=>size),
  counts.flatMap(([size,count])=>Array(count).fill(size)));
assert.equal(new Set(stages.map(stage=>stage.id)).size,1000);
const oldStages=baseline.map(decodeStage);
const oldById=new Map(oldStages.map(stage=>[stage.id,stage]));
const oldMax=Math.max(...oldById.keys());
const oldKeys=new Set([...oldStages,...[...original,...v21,...v22].map(decodeStage)].map(canonicalPuzzle));
assert.deepEqual(current.slice(0,600),baseline.slice(0,600));
assert.equal(new Set(stages.slice(600).map(stage=>canonicalPuzzle({...stage,pieces:[]}))).size,400);
const replacementIds=stages.map(stage=>stage.id).filter(id=>id>oldMax).sort((a,b)=>a-b);
assert(replacementIds.every((id,index)=>id===oldMax+1+index));
for (const stage of stages) {
  if (stage.id<=oldMax) assert.deepEqual(stage,oldById.get(stage.id));
  else assert(!oldKeys.has(canonicalPuzzle(stage)));
}

// Independent engine oracle for the regression where the stored route
// contains setup but another solution clears on every turn.
function engineClearOnly(game) {
  if (game.status==='cleared') return true;
  if (game.status!=='playing') return false;
  for (let slot=0;slot<game.pieces.length;slot++) {
    for (let i=0;i<game.board.length;i++) {
      const turn=move(game,slot,i%game.size,Math.floor(i/game.size));
      if (turn?.effect.lines && engineClearOnly(turn.game)) return true;
    }
  }
  return false;
}
const alternate=original.map(decodeStage).find(stage=>stage.id===202);
const alternateStats=analyze(alternate,alternate.route);
assert(alternateStats.steps.some(step=>!step.clears));
assert(alternateStats.clearOnly);
assert(engineClearOnly(start(alternate)));
function engineChoices(game) {
  if (game.status!=='playing') return [];
  const seen=new Set(), choices=[];
  for (const [slot,piece] of game.pieces.entries()) {
    if (!piece) continue;
    const shape=JSON.stringify(piece.shape.map(point=>point.join(',')).sort());
    if (seen.has(shape)) continue;
    seen.add(shape);
    for (let i=0;i<game.board.length;i++) {
      const turn=move(game,slot,i%game.size,Math.floor(i/game.size));
      if (turn) choices.push({...turn,shape});
    }
  }
  return choices;
}

function engineSolves(game) {
  return game.status==='cleared' || engineChoices(game).some(turn=>engineSolves(turn.game));
}

for (const stage of stages.slice(0,20)) {
  const choices=engineChoices(start(stage));
  const wins=choices.filter(turn=>engineSolves(turn.game));
  assert.equal(wins.length,1);
  assert(choices.length-wins.length>=2);
  assert(new Set(choices.map(turn=>turn.shape)).size>1);
  assert.equal(wins[0].effect.lines,0);
  assert(choices.some(turn=>turn.effect.lines>0));
  assert(!engineClearOnly(start(stage)));
}

assert.equal(new Set(stages.map(canonicalPuzzle)).size,1000);
const distinctBoards=new Set(stages.map(stage=>canonicalPuzzle({...stage,pieces:[]}))).size;
const fullMetrics=process.argv.includes('--full');
const sampled=[];
const finaleFinishes=new Map([[4,24],[5,3],[6,1]].map(([length,cap])=>[length,{cap,counts:new Map()}]));
let maxVisits=0;
for (const [index,stage] of stages.entries()) {
  const {size,board,pieces,route}=stage;
  assert.equal(route.length,pieces.length);
  assert(pieces.length>=3 && pieces.length<=7);
  assert(board.some(Boolean));
  const {bits,sweep,placements}=geometry(size);
  const occupancy=cells=>cells.reduce((mask,color,i)=>color?mask|bits[i]:mask,0n);
  const mask=occupancy(board);
  assert.equal(sweep(mask),mask,'Starting board already contains a full line');
  const initial=start(stage);
  let game=initial;
  for (const [step,{slot,x,y}] of route.entries()) {
    const finishRule=index>=900 && finaleFinishes.get(route.length-step);
    if (finishRule) {
      const finish=canonicalPuzzle({size,board:game.board,pieces:game.pieces.filter(Boolean)});
      const count=(finishRule.counts.get(finish)??0)+1;
      assert(count<=finishRule.cap,`Stage ${index+1} exceeds the finale cap for this remaining puzzle`);
      finishRule.counts.set(finish,count);
    }
    assert(placementAim(game.board,game.pieces[slot],x,y,null,size).valid);
    assert.equal(move(game,slot,-1,y),null);
    const result=move(game,slot,x,y);
    assert(result);
    const placement=placements(pieces[slot].shape).find(candidate=>candidate.x===x && candidate.y===y);
    assert.equal(sweep(occupancy(game.board)|placement.mask),occupancy(result.game.board));
    const {effect}=result;
    assert.deepEqual([...clearSweep(effect,size).schedule.keys()].sort((a,b)=>a-b),
      effect.cleared.map(cell=>cell.i));
    assert.equal(undo(result.game),game);
    game=result.game;
    assert.equal(game.pieces.filter(Boolean).length,pieces.length-step-1);
    assert.equal(game.status,step===route.length-1?'cleared':'playing');
  }
  assert(game.board.every(cell=>!cell));
  for (const _ of route) game=undo(game);
  assert.equal(game,initial);
  assert.equal(undo(game),game);
  assert.deepEqual(start(stage),initial);

  if(fullMetrics || index<20 || index%10===0 || index===stages.length-1) {
    const solved=analyze(stage,route,250000,undefined,stage.pieces.length);
    maxVisits=Math.max(maxVisits,solved.visits);
    const metrics=progressionMetrics(solved);
    assert(qualifies(metrics),`Trivial stage ${index+1} (ID ${stage.id})`);
    if (index<20) assert(strictOpening(metrics));
    if (stage.id>oldMax) {
      const {decisions}=metrics;
      assert(metrics.opening.wrongClear>0 && decisions.contestedTurns===3);
      assert(decisions.forcedShapes>=2 && decisions.trapTurns>=2);
    }
    if (index>=900) {
      const d=metrics.decisions;
      assert.equal(d.forcedShapes,3);
      assert.equal(d.trapTurns,3);
      assert.equal(d.contestedTurns,3);
      assert(d.laterContestedTurns>=2 && d.laterForcedShapes>=2);
    }
    sampled.push({index,...metrics});
  }
}

let position=0;
for (const [size,count] of counts) {
  const start=position;
  position+=count;
  const sample=sampled.filter(stats=>stats.index>=start && stats.index<position);
  if (size===4 && fullMetrics) {
    const means=Array.from({length:10},(_,i)=>sample.slice(20+i*23,43+i*23)
      .reduce((sum,entry)=>sum+entry.progressionScore/23,0));
    assert(means.every((mean,i)=>i===0 || mean>=means[i-1]));
  }
  if (size===6) {
    assert(sample.every((stats,i)=>i===0 || stats.progressionScore>=sample[i-1].progressionScore));
  }
  console.log(size,distribution(sample));
}
assert.deepEqual(stages.slice(0,20),oldStages.slice(0,20));
assert.deepEqual(stages.slice(0,250).map(stage=>stage.id).sort(),oldStages.slice(0,250).map(stage=>stage.id).sort());

if (fullMetrics) {
  const old=oldStages.slice(575).map(stage=>
    progressionMetrics(analyze(stage,stage.route,250000,undefined,stage.pieces.length)));
  const fields=[
    e=>e.progressionScore,e=>e.score,e=>e.pieceCount,e=>100*e.ratio,e=>e.opening.wrongClear,
    e=>e.decisions.contestedTurns,e=>e.decisions.forcedShapes,e=>e.decisions.forcedPositions,
    e=>e.decisions.trapTurns,e=>100*e.mandatorySetup,e=>e.decisions.laterContestedTurns,e=>e.decisions.laterForcedShapes,
  ];
  function summary(entries) {
    return fields.map(metric=>(entries.reduce((sum,entry)=>sum+metric(entry),0)/entries.length).toFixed(2)).join('/');
  }
  const meanPressure=entries=>entries.reduce((sum,entry)=>sum+entry.progressionScore,0)/entries.length;
  assert(meanPressure(sampled.slice(600,625))>=meanPressure(sampled.slice(575,600)));
  assert(meanPressure(sampled.slice(900))>meanPressure(old.slice(325)));
  const advancedBands=Array.from({length:16},(_,i)=>meanPressure(sampled.slice(600+25*i,625+25*i)));
  assert(advancedBands.every((mean,i)=>i===0 || mean>advancedBands[i-1]));
  // A one-stage slide removes one value and adds the value 25 stages later.
  const changes=sampled.slice(625).map((entry,i)=>entry.progressionScore-sampled[600+i].progressionScore);
  assert(changes.every(change=>change>=0));
  const steps=sampled.slice(601).map((entry,i)=>entry.progressionScore-sampled[600+i].progressionScore);
  console.log('Advanced adjacent score dips:',steps.filter(step=>step<0).length,
    'largest dip:',(-Math.min(...steps)).toFixed(2),
    'minimum one-stage change in 25-stage mean:',(Math.min(...changes)/25).toFixed(4));
  console.log('Range | OLD / NEW (pressure, v2.2 score, pieces, win%, wrong opener clears, contested, forced shape, forced position, trap turns, setup%, later contested, later forced shape)');
  function report(start,end) {
    const before=old.slice(start-575,end-575), after=sampled.slice(start,end);
    console.log(`${start+1}-${end} | ${summary(before)} | ${summary(after)}`);
    const range=entries=>{
      const values=entries.map(entry=>entry.progressionScore);
      return [Math.min(...values),Math.max(...values)].map(value=>value.toFixed(2)).join('–');
    };
    console.log('  pressure range',range(before),'→',range(after));
  }
  report(575,600);
  for (let i=600;i<1000;i+=25) report(i,i+25);
  report(600,1000);
  report(900,1000);
  for (const entries of [old.slice(25),sampled.slice(600),old.slice(325),sampled.slice(900)]) {
    const decisions=entries.map(entry=>entry.decisions);
    const deep=decisions.filter(d=>d.forcedShapes===3 && d.trapTurns===3 &&
      d.contestedTurns===3 && d.laterContestedTurns>=2);
    console.log({n:entries.length,pressureAtLeast2344:entries.filter(e=>e.progressionScore>=23.44).length,
      threeForced:decisions.filter(d=>d.forcedShapes===3).length,
      threeTrap:decisions.filter(d=>d.trapTurns===3).length,
      twoLaterContested:decisions.filter(d=>d.laterContestedTurns>=2).length,
      twoLaterForced:decisions.filter(d=>d.laterForcedShapes>=2).length,
      deep:deep.length,deepWithTwoLater:deep.filter(d=>d.laterForcedShapes>=2).length,
      pieces:Object.fromEntries([4,5,6,7,8].map(n=>[n,entries.filter(e=>e.pieceCount===n).length]))});
  }
  const activeIds=new Set(stages.map(stage=>stage.id));
  console.log('Retained',stages.length-replacementIds.length,'replaced',replacementIds.length,
    'new ID range',replacementIds[0],replacementIds.at(-1));
  console.log('Retired IDs:',oldStages.filter(stage=>!activeIds.has(stage.id)).length);
  console.log('Maximum solver visits:',maxVisits);
  for (const [length,{counts}] of finaleFinishes) {
    console.log('Finale remaining pieces:',length,'distinct puzzles:',counts.size,'maximum repeat:',Math.max(...counts.values()));
  }
  for (const [size] of counts) {
    console.log(size,'piece counts',Object.fromEntries([3,4,5,6,7,8].map(length=>
      [length,stages.filter(stage=>stage.size===size && stage.pieces.length===length).length])));
  }
}
const first=start({size:4,board:Array(16).fill(0),pieces:[{color:1,shape:[[0,0]]}]});
const leftover=move(first,0,0,0).game;
assert.equal(leftover.status,'leftover');
assert.equal(undo(leftover),first);
const square={color:1,shape:[[0,0],[1,0],[0,1],[1,1]]};
const single={color:1,shape:[[0,0]]};
const blockedStart=start({size:4,board:Array(16).fill(0).map((_,i)=>Number(i===0)),
  pieces:[single,{color:2,shape:[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]]}]});
assert(placementAim(blockedStart.board,blockedStart.pieces[1],1,1,null,4).valid);
const blocked=move(blockedStart,0,1,1).game;
assert.equal(blocked.status,'blocked');
assert.equal(undo(blocked),blockedStart);
assert.equal(move(blocked,1,0,0),null);

const cross=start({size:4,board:[0,1,1,1, 1,0,0,0, 1,0,0,0, 1,0,0,0],pieces:[single,square]});
const intermediate=move(cross,0,0,0);
assert.equal(intermediate.effect.lines,2);
assert.equal(intermediate.effect.cleared.length,7);
assert(intermediate.game.board.every(cell=>!cell));
assert.equal(intermediate.game.status,'playing');
assert.equal(intermediate.effect.allClear,false);

console.log('1000 engine witnesses, symmetry uniqueness, progression, retained IDs, undo, and failure states passed.');
console.log(distinctBoards+' distinct starting layouts under board symmetry alone.');
