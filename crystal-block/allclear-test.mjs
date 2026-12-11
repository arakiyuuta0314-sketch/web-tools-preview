import assert from 'node:assert/strict';
import {stages} from './allclear-stages.mjs';
import {analyze,geometry} from './allclear-analysis.mjs';
import {move,start,undo} from './allclear-game.mjs';
import {placementAim} from './placement.mjs';
import {clearSweep} from './crystal-effects.mjs';

assert.deepEqual(stages.map(stage=>stage.size),[4,4,4,4,4,6,6,6,6,6,8,8,8,8,8]);
const table=[];
for (const [index,stage] of stages.entries()) {
  const {size,board,pieces,route}=stage;
  assert.equal(route.length,pieces.length);
  assert(pieces.length<=8);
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

  const stats=analyze(stage,route);
  const first=stats[0];
  const forcedLater=stats.findIndex((s,i)=>i>0 && i<stats.length-1 && s.clears && s.winning===1 && s.legal>=3);
  table.push({stage:index+1,pieces:pieces.length,legal:first.legal,winning:first.winning,
    wrong:first.legal-first.winning,wrongClear:first.wrongClear,forcedMove:forcedLater<0?'-':forcedLater+1});
  if (size===4) {
    assert(stats.every(s=>s.clears));
    assert(first.legal<=12);
    if (index<2) assert.equal(first.winning,1);
  }
  if (size===6) {
    assert(first.legal-first.winning>=4);
    if(index>=7) assert(forcedLater>0);
  }
  if (size===8) {
    assert(first.legal-first.winning>=10 && first.winning<=3);
    assert(first.wrongClear>0 && first.wrongSamePiece>0);
    assert(forcedLater>0);
    assert(stats.some(s=>!s.clears));
  }
}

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

console.table(table);
console.log('15 routes, repeated undo, restart state, both failures, and simultaneous clears passed.');
