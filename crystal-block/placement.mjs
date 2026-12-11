import {cellsAt} from './engine.mjs?_previewAsset=13';

export function pieceGeometry(shape) {
  const cols=1+Math.max(...shape.map(([x])=>x));
  const rows=1+Math.max(...shape.map(([,y])=>y));
  // Top occupied row, nearest the horizontal center. Break ties to the left.
  const center=(cols-1)/2;
  const [anchorX]=shape.filter(([,y])=>y===0).map(([x])=>x)
    .sort((a,b)=>Math.abs(a-center)-Math.abs(b-center)||a-b);
  return {cols,rows,anchorX};
}

export function placementAim(board,piece,x,y,target=null,size=8) {
  const valid=(!target||x===target.x&&y===target.y)&&
    cellsAt(piece.shape,x,y,size).every(cell=>cell>=0&&!board[cell]);
  return {x,y,valid};
}

export function tapOrigin(col,row,shape) {
  return {x:col-pieceGeometry(shape).anchorX,y:row};
}

export function dragOffset(grid,shape,touch) {
  const {cols,rows}=pieceGeometry(shape);
  return {
    x:((cols-1)*grid.stepX+grid.width)/2,
    // Keep the touch point inside the board even for pieces on the last row.
    y:touch?(rows-1)*grid.stepY+grid.height*.9:((rows-1)*grid.stepY+grid.height)/2
  };
}

export function pointerAim(clientX,clientY,grid,shape,offset=null) {
  const {left,top,right,bottom,width,height,stepX,stepY,size=8}=grid;
  if(clientX<left||clientX>=right||clientY<top||clientY>=bottom) return null;
  if(!offset) {
    const col=Math.round((clientX-left-width/2)/stepX);
    const row=Math.round((clientY-top-height/2)/stepY);
    if(col<0||col>=size||row<0||row>=size) return null;
    return tapOrigin(col,row,shape);
  }
  return {x:Math.floor((clientX-left-offset.x)/stepX+.5),
    y:Math.floor((clientY-top-offset.y)/stepY+.5)};
}

export function releasePlacement(gesture,pointerId,aim) {
  return gesture?.id===pointerId&&aim?.valid?aim:null;
}

export function bindPointerCancellation(view,getGesture,reset) {
  const cancel=event=>{ if(getGesture()?.id===event.pointerId) reset(); };
  for(const type of ['pointercancel','lostpointercapture']) view.addEventListener(type,cancel,true);
  view.addEventListener('pointerout',event=>{ if(!event.relatedTarget) cancel(event); },true);
  view.addEventListener('blur',reset);
  view.addEventListener('resize',reset);
  view.addEventListener('keydown',event=>{ if(event.key==='Escape') reset(); });
}
