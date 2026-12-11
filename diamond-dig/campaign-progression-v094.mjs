import {byId,campaignOrder} from './campaign.mjs?_previewAsset=1';
import {defaultStageIds as curatedIds} from './stage-bank.mjs?_previewAsset=1';
import {rankGroups} from './progression-ranks-v094.mjs?_previewAsset=1';

export const stageOrderVersion=1;

function describe(id) {
  const p=byId.get(id);
  const labels=new Map(p.solution.map((cell,row)=>[p.regions[cell],row]));
  return {answer:p.solution.join(','),family:p.variant?.parent??id,
    shape:p.regions.map(label=>labels.get(label))};
}

function tiePenalty(a,b) {
  if(!a||!b) return 0;
  const similar=a.family===b.family||
    a.shape.filter((label,i)=>label!==b.shape[i]).length<=2;
  return 8*Number(similar)+4*Number(a.answer===b.answer);
}

function rankUnplayed(ids) {
  const included=new Set(ids), ranked=[];
  const details=new Map(ids.map(id=>[id,describe(id)]));
  for(const [, ...group] of rankGroups) {
    const remaining=group.filter(id=>included.has(id));
    const frequencies=new Map();
    for(const id of remaining) {
      const {answer}=details.get(id);
      frequencies.set(answer,(frequencies.get(answer)??0)+1);
    }
    while(remaining.length) {
      const previous=details.get(ranked.at(-1));
      const cost=id=>{
        const board=details.get(id);
        return tiePenalty(board,previous)*(remaining.length+1)-frequencies.get(board.answer);
      };
      const best=remaining.reduce((best,id,i)=>cost(id)<cost(remaining[best])?i:best,0);
      const [id]=remaining.splice(best,1);
      const {answer}=details.get(id);
      frequencies.set(answer,frequencies.get(answer)-1);
      ranked.push(id);
    }
  }
  return ranked;
}

export const defaultStageIds=curatedIds.map(rankUnplayed);

export function progressionOrder(saved,version,knownIds) {
  const pinned=new Set(knownIds.filter(id=>byId.has(id)));
  if(!saved&&!pinned.size) return defaultStageIds.map(ids=>[...ids]);
  return campaignOrder(saved,pinned).map((ids,tier)=>{
    if(version===stageOrderVersion&&ids.every((id,i)=>id===saved?.[tier]?.[i])) return ids;
    const ranked=rankUnplayed(ids.filter(id=>!pinned.has(id)));
    let next=0;
    return ids.map(id=>pinned.has(id)?id:ranked[next++]);
  });
}
