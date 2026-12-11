import {bank} from './allclear-bank.mjs?_previewAsset=10';
import {legacyStages,shapePool} from './allclear-legacy.mjs?_previewAsset=10';

// The array defines display order. Only the independent IDs are persisted.
export function decodeStage(record) {
  if(typeof record==='number') return legacyStages[record];
  const [id,size,cells,shapes,route]=record;
  return {
    id,size,
    board:Array.from(cells,cell=>cell==='1'?5:0),
    pieces:shapes.map((shape,slot)=>({shape:shapePool[shape],color:1+slot%4})),
    route:route.map(([slot,x,y])=>({slot,x,y}))
  };
}

export const stages=bank.map(decodeStage);
