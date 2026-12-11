import assert from 'node:assert/strict';
import {stages} from './allclear-stages.mjs';
import {legacyStages} from './allclear-legacy.mjs';
import {analyze,geometry} from './allclear-analysis.mjs';
import {canonicalPuzzle,routeMetrics} from './allclear-metrics.mjs';
import {move,start,undo} from './allclear-game.mjs';
import {placementAim} from './placement.mjs';
import {clearSweep} from './crystal-effects.mjs';

const counts=[[4,1,18],[4,2,112],[4,3,120],[6,3,175],[6,4,175],[8,4,280],[8,5,120]];
assert.deepEqual(stages.map(({size,pieces})=>[size,pieces.length]),
  counts.flatMap(([size,pieces,count])=>Array.from({length:count},()=>[size,pieces])));
assert.equal(new Set(stages.map(stage=>stage.id)).size,1000);
assert.deepEqual(stages.filter(stage=>stage.id<15).sort((a,b)=>a.id-b.id),legacyStages);
assert.equal(new Set(stages.map(canonicalPuzzle)).size,1000);
const distinctBoards=new Set(stages.map(stage=>canonicalPuzzle({...stage,pieces:[]}))).size;
const fullMetrics=process.argv.includes('--full');
const sampled=[];
for (const [index,stage] of stages.entries()) {
  const {size,board,pieces,route}=stage;
  assert.equal(route.length,pieces.length);
  assert(pieces.length<=5);
  assert(board.some(Boolean));
  const {bits,sweep}=geometry(size);
  const mask=board.reduce((mask,color,i)=>color?mask|bits[i]:mask,0n);
  assert.equal(sweep(mask),mask,'Starting board already contains a full line');
  const initial=start(stage);
  let game=initial;
  for (const [step,{slot,x,y}] of route.entries()) {
    assert(placementAim(game.board,game.pieces[slot],x,y,null,size).valid);
    assert.equal(move(game,slot,-1,y),null);
    const result=move(game,slot,x,y);
    assert(result);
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

  if(fullMetrics || index%10===0 || stage.id<15 || index===stages.length-1) {
    sampled.push({index,...routeMetrics(analyze(stage,route))});
  }
}

let position=0;
const table=counts.map(([size,pieces,count])=>{
  const start=position;
  position+=count;
  const sample=sampled.filter(stats=>stats.index>=start && stats.index<position);
  if(pieces>1) {
    assert(sample.every((stats,i)=>i===0 || stats.score>=sample[i-1].score));
  }
  const mean=key=>Number((sample.reduce((sum,stats)=>sum+stats[key],0)/sample.length).toFixed(3));
  return {range:(start+1)+'–'+position,size,pieces,n:sample.length,setup:mean('setup'),
    wrong:mean('wrong'),ratio:mean('ratio'),wrongClear:mean('wrongClear'),forced:mean('forced'),score:mean('score')};
});
console.table(table);
assert(table[0].score<table[2].score && table[2].score<table[4].score && table[4].score<table[6].score);

const first=start(stages[0]);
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

console.log('1000 engine witnesses, symmetry uniqueness, progression samples, legacy IDs, undo, and failure states passed.');
console.log(distinctBoards+' distinct starting layouts under board symmetry alone.');
