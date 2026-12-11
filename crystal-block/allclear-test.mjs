import assert from 'node:assert/strict';
import {decodeStage,stages} from './allclear-stages.mjs';
import {bank as original} from './allclear-bank-v2.mjs';
import {bank as baseline} from './allclear-bank-v21.mjs';
import {analyze,geometry} from './allclear-analysis.mjs';
import {bands,canonicalPuzzle,distribution,qualifies,routeMetrics,strictOpening} from './allclear-metrics.mjs';
import {move,start,undo} from './allclear-game.mjs';
import {placementAim} from './placement.mjs';
import {clearSweep} from './crystal-effects.mjs';

const counts=bands;
assert.deepEqual(stages.map(({size,pieces})=>[size,pieces.length]),
  counts.flatMap(([size,pieces,count])=>Array.from({length:count},()=>[size,pieces])));
assert.equal(new Set(stages.map(stage=>stage.id)).size,1000);
const oldStages=baseline.map(decodeStage);
const oldById=new Map(oldStages.map(stage=>[stage.id,stage]));
const oldMax=Math.max(...oldById.keys());
const oldKeys=new Set([...oldStages,...original.map(decodeStage)].map(canonicalPuzzle));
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
for (const [index,stage] of stages.entries()) {
  const {size,board,pieces,route}=stage;
  assert.equal(route.length,pieces.length);
  assert(pieces.length>=3 && pieces.length<=5);
  assert(board.some(Boolean));
  const {bits,sweep,placements}=geometry(size);
  const occupancy=cells=>cells.reduce((mask,color,i)=>color?mask|bits[i]:mask,0n);
  const mask=occupancy(board);
  assert.equal(sweep(mask),mask,'Starting board already contains a full line');
  const initial=start(stage);
  let game=initial;
  for (const [step,{slot,x,y}] of route.entries()) {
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
    const metrics=routeMetrics(analyze(stage,route));
    assert(qualifies(metrics),`Trivial stage ${index+1} (ID ${stage.id})`);
    if (index<20) assert(strictOpening(metrics));
    sampled.push({index,...metrics});
  }
}

let position=0;
const table=counts.map(([size,pieces,count])=>{
  const start=position;
  position+=count;
  const sample=sampled.filter(stats=>stats.index>=start && stats.index<position);
  assert(sample.every((stats,i)=>i===0 || stats.index===20 || stats.score>=sample[i-1].score));
  return {range:(start+1)+'–'+position,size,pieces,...distribution(sample)};
});
console.table(table);
const first20=sampled.filter(entry=>entry.index<20);
console.log('First 20',distribution(first20),
  'minimum losing choices',Math.min(...first20.map(({opening})=>opening.legal-opening.winning)));
if (fullMetrics) {
  const old=oldStages.map(stage=>({stage,metrics:routeMetrics(analyze(stage,stage.route))}));
  console.log('Revised bank',distribution(sampled));
  console.log('v2.1 bank',distribution(old.map(entry=>entry.metrics)));
  console.log('v2.1 first 20',distribution(old.slice(0,20).map(entry=>entry.metrics)));
  for (const size of [4,6,8]) {
    const previous=old.filter(entry=>entry.stage.size===size);
    const current=sampled.filter(entry=>stages[entry.index].size===size);
    console.log(size,'v2.1',distribution(previous.map(entry=>entry.metrics)),'new',distribution(current));
  }
  const activeIds=new Set(stages.map(stage=>stage.id));
  console.log('Retained',stages.length-replacementIds.length,'replaced',replacementIds.length,
    'new ID range',replacementIds[0],replacementIds.at(-1));
  for (const {stage,metrics} of old) {
    assert.equal(activeIds.has(stage.id),stage.pieces.length>=3 && qualifies(metrics));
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
