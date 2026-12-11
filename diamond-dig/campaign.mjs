import {bank} from './bank.mjs?_previewAsset=1';
import {additions,defaultStageIds} from './stage-bank.mjs?_previewAsset=1';

export const byId=new Map([...bank,...additions].map(p=>[p.id,p]));
const legacyPools=[1,2,3].map(tier=>bank.filter(p=>p.tier===tier));
export const stageCounts=legacyPools.map(pool=>pool.length);
export const stageTotal=stageCounts.reduce((sum,count)=>sum+count,0);

function validOrder(ids,index) {
  return Array.isArray(ids)&&ids.length===stageCounts[index]&&
    new Set(ids).size===ids.length&&ids.every(id=>byId.get(id)?.tier===index+1);
}

export function campaignOrder(saved,knownIds) {
  const known=new Set(knownIds);
  return defaultStageIds.map((defaults,index)=>{
    const ids=saved?.[index];
    if(validOrder(ids,index)) {
      const included=new Set(ids);
      if([...known].every(id=>byId.get(id)?.tier!==index+1||included.has(id))) return [...ids];
    }
    const legacy=legacyPools[index];
    const pinned=new Set(legacy.filter(p=>known.has(p.id)).map(p=>p.id));
    const displaced=[];
    const order=defaults.map((id,stage)=>{
      const old=legacy[stage].id;
      if(pinned.has(old)) {
        if(!pinned.has(id)) displaced.push(id);
        return old;
      }
      return pinned.has(id)?null:id;
    });
    // Fill holes with displaced boards in curated order. Known additions survive recovery.
    const needed=displaced.filter(id=>known.has(id));
    const available=[...needed,...displaced.filter(id=>!known.has(id))];
    let hole=0;
    return order.map(id=>id??available[hole++]);
  });
}

export function nextUncleared(pool,currentId,cleared) {
  const current=pool.findIndex(p=>p.id===currentId);
  return pool.find((p,i)=>i>current&&!cleared.has(p.id))??
    pool.find((p,i)=>i<current&&!cleared.has(p.id));
}
