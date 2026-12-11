import {cellsAt} from './engine.mjs';

export function placementAim(board,piece,x,y,target=null) {
  const valid=(!target||x===target.x&&y===target.y)&&
    cellsAt(piece.shape,x,y).every(cell=>cell>=0&&!board[cell]);
  return {x,y,valid};
}

export function confirmsAim(previous,next) {
  return next.valid&&previous?.x===next.x&&previous?.y===next.y;
}

export function dragOrigin(clientX,clientY,grid,touch,target=null) {
  const {left,top,stepX,stepY,width,height}=grid;
  const col=(clientX-left-width/2)/stepX;
  const row=(clientY-top-height/2)/stepY;
  const lift=touch?Math.min(.85,30/stepY)*Math.max(0,Math.min(1,(7-row)/2)):0;
  const y=Math.max(0,row-lift);
  if(target&&Math.hypot(col-target.x,y-target.y)<=.75) return {x:target.x,y:target.y};
  return {x:Math.max(0,Math.min(7,Math.round(col))),y:Math.min(7,Math.round(y))};
}
