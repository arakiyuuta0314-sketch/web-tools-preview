import assert from 'node:assert/strict';
import {empty,place,shapes as engineShapes} from './engine.mjs';
import {shapes as prototypeShapes} from './prototype-rules.mjs';
import {tutorialSetup,tutorialNextHand,tutorialSteps} from './tutorial.mjs';
import {pieceGeometry,placementAim,tapOrigin,dragOffset,pointerAim,releasePlacement,
  bindPointerCancellation} from './placement.mjs';

const shapes=new Map();
for(const shape of [...engineShapes,...prototypeShapes,[[1,0],[0,1],[1,1]]]) {
  shapes.set(JSON.stringify(shape),shape);
}
const occupied=empty();
occupied[0]=2;
occupied[27]=4;
let validOrigins=0;
for(const shape of shapes.values()) {
  const piece={shape,color:3};
  const {cols,rows,anchorX}=pieceGeometry(shape);
  assert(shape.some(([x,y])=>x===anchorX&&y===0));
  for(let y=-rows;y<8;y++) for(let x=-cols;x<8;x++) {
    assert.equal(placementAim(occupied,piece,x,y).valid,Boolean(place(occupied,piece,x,y)));
  }
  for(const size of [22,42]) {
    const grid={left:12,top:95,width:size,height:size+1,stepX:size+4,stepY:size+5};
    grid.right=grid.left+7*grid.stepX+grid.width;
    grid.bottom=grid.top+7*grid.stepY+grid.height;
    for(const offset of [null,dragOffset(grid,shape,false),dragOffset(grid,shape,true)]) {
      const point=offset??{x:anchorX*grid.stepX+grid.width/2,y:grid.height/2};
      for(let y=0;y<=8-rows;y++) for(let x=0;x<=8-cols;x++) {
        const mapped=pointerAim(grid.left+x*grid.stepX+point.x,grid.top+y*grid.stepY+point.y,grid,shape,offset);
        assert.deepEqual(mapped,{x,y});
        assert(placementAim(empty(),piece,mapped.x,mapped.y).valid);
        validOrigins++;
      }
      for(const [x,y] of [[grid.left-1,grid.top],[grid.right,grid.top],
        [grid.left,grid.top-1],[grid.left,grid.bottom]]) {
        assert.equal(pointerAim(x,y,grid,shape,offset),null);
      }
      const edge=pointerAim(grid.left,grid.top,grid,shape,offset);
      if(cols>1&&offset) assert(edge.x<0||!placementAim(empty(),piece,edge.x,edge.y).valid);
      if(rows>1&&offset) assert(edge.y<0);
    }
  }
}

let {board,pieces}=tutorialSetup();
let combo=0;
for(const [index,target] of tutorialSteps.entries()) {
  if(index===3) pieces=tutorialNextHand();
  const piece=pieces[target.slot];
  const {anchorX}=pieceGeometry(piece.shape);
  const at=tapOrigin(target.x+anchorX,target.y,piece.shape);
  assert.deepEqual(at,{x:target.x,y:target.y});
  assert(placementAim(board,piece,at.x,at.y,target).valid);
  assert(!placementAim(board,piece,at.x+1,at.y,target).valid);
  const result=place(board,piece,at.x,at.y,combo);
  assert(result);
  assert.equal(result.allClear,index===5);
  if(index===1) assert.deepEqual(result.rows,[6]);
  if(index===2) { assert.deepEqual(result.cols,[7]); assert.equal(result.combo,2); }
  ({board,combo}=result);
  pieces[target.slot]=null;
}

const view=new EventTarget();
const aim={x:1,y:1,valid:true};
let gesture={id:7};
bindPointerCancellation(view,()=>gesture,()=>{gesture=null;});
function fire(type,props={}) {
  view.dispatchEvent(Object.assign(new Event(type),props));
}
fire('pointercancel',{pointerId:8});
fire('pointerout',{pointerId:7,relatedTarget:{}});
assert.equal(releasePlacement(gesture,7,aim),aim);
assert.equal(releasePlacement(gesture,8,aim),null);
assert.equal(releasePlacement(gesture,7,null),null);
assert.equal(releasePlacement(gesture,7,{...aim,valid:false}),null);
for(const [type,props] of [
  ['pointercancel',{pointerId:7}],['lostpointercapture',{pointerId:7}],
  ['pointerout',{pointerId:7,relatedTarget:null}],['keydown',{key:'Escape'}],
  ['blur'],['resize']
]) {
  gesture={id:7};
  fire(type,props);
  assert.equal(releasePlacement(gesture,7,aim),null,type);
}
console.log('Verified '+shapes.size+' shape geometries, '+validOrigins+
  ' reachable origins, six tutorial moves, and pointer cancellation.');
