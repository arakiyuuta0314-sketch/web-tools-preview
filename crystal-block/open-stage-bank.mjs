import {samples} from './open-long-curve-samples.mjs?v=open6';
import {catalog} from './open-stage-catalog.mjs?v=open6';
import {shapes} from './prototype-rules.mjs?v=redesign1';

export const stageCounts=samples.map((group,d)=>group.length+catalog[d].length);
export const stageTotal=stageCounts.reduce((a,b)=>a+b,0);
export const stagePageSize=12;
export const stageId=(d,n)=>d+'-'+n;
export function stageAddress(id){const m=/^([0-2])-([1-9][0-9]*)$/.exec(id);if(!m)return null;const d=+m[1],n=+m[2];return n<=stageCounts[d]?{difficulty:d,number:n}:null;}
export function nextStage(id){const a=stageAddress(id);if(!a)return null;return a.number<stageCounts[a.difficulty]?stageId(a.difficulty,a.number+1):a.difficulty<2?stageId(a.difficulty+1,1):null;}
export const isStageCleared=(scores,id)=>Number.isFinite(scores[id])&&scores[id]>0;
export function firstUnclearedStage(scores,difficulty) {
  const tiers=difficulty===undefined?stageCounts.keys():[difficulty];
  for(const tier of tiers) {
    for(let number=1;number<=stageCounts[tier];number++) {
      const id=stageId(tier,number);
      if(!isStageCleared(scores,id)) return id;
    }
  }
  return null;
}
export function stageProgress(scores){const out=[0,0,0];for(const id of Object.keys(scores)){const a=stageAddress(id);if(a&&isStageCleared(scores,id))out[a.difficulty]++;}return out;}
export function stagePage(difficulty,page) {
  const count=stageCounts[difficulty];
  return {count,first:page*stagePageSize+1,last:Math.min(count,(page+1)*stagePageSize),
    pageCount:Math.ceil(count/stagePageSize)};
}
export function stagePieceCount(id) {
  const a=stageAddress(id);
  if(!a)return null;
  const {difficulty:d,number:n}=a;
  return samples[d][n-1]?.pieces.length ?? (catalog[d][n-1-samples[d].length].length-1)/4;
}
export function stagePuzzle(id) {
  const a=stageAddress(id);
  if(!a)return null;
  const {difficulty:d,number:n}=a;
  const accepted=samples[d][n-1];
  if(accepted)return {...JSON.parse(JSON.stringify(accepted)),openTray:true};
  const [cells,...moves]=catalog[d][n-1-samples[d].length];
  const board=Array.from(cells,Number),pieces=[],proof=[];
  for(let i=0;i<moves.length;i+=4){
    const [slot,shape,color,cell]=moves.slice(i,i+4);
    pieces[slot]={shape:shapes[shape].map(pair=>pair.slice()),color};
    proof.push({slot,x:cell%8,y:cell>>3});
  }
  return {board,pieces,proof,openTray:true};
}
