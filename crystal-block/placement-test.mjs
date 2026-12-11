import assert from 'node:assert/strict';
import {empty,place} from './engine.mjs';
import {placementAim,confirmsAim,dragOrigin} from './placement.mjs';

const piece={shape:[[1,0],[0,1],[1,1]],color:3};
const board=empty();
board[0]=2; // The anchor is empty in the piece even when its board cell is occupied.
const first=placementAim(board,piece,0,0);
assert.deepEqual(first,{x:0,y:0,valid:true});
assert(!confirmsAim(null,first));
assert(confirmsAim(first,placementAim(board,piece,0,0)));
assert(!confirmsAim(first,placementAim(board,piece,1,0)));
assert(!placementAim(board,piece,0,0,{x:1,y:0}).valid);
board[8]=4;
for(let y=0;y<8;y++) for(let x=0;x<8;x++) {
  const aim=placementAim(board,piece,x,y);
  assert.equal(aim.valid,Boolean(place(board,piece,x,y)));
  assert.equal(confirmsAim(aim,aim),aim.valid);
}

for(const cell of [26,42]) {
  const grid={left:12,top:110,width:cell,height:cell,stepX:cell+4,stepY:cell+4};
  for(const touch of [true,false]) {
    const origins=new Set();
    for(let dy=0;dy<8*grid.stepY-4;dy++) {
      for(let dx=0;dx<8*grid.stepX-4;dx+=4) {
        const {x,y}=dragOrigin(grid.left+dx,grid.top+dy,grid,touch);
        origins.add(y*8+x);
      }
    }
    assert.equal(origins.size,64);
  }
}
console.log('Placement preview, confirmation and drag origin checks passed.');
