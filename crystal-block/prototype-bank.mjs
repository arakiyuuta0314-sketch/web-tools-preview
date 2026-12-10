import {samples} from './prototype-stages.mjs?v=redesign1';
export const stageCounts=samples.map(a=>a.length);
export const stageTotal=stageCounts.reduce((a,b)=>a+b,0);
export const stageId=(d,n)=>d+'-'+n;
export function stageAddress(id){const m=/^([0-2])-([1-9][0-9]*)$/.exec(id);if(!m)return null;const d=+m[1],n=+m[2];return n<=stageCounts[d]?{difficulty:d,number:n}:null;}
export function nextStage(id){const a=stageAddress(id);if(!a)return null;return a.number<stageCounts[a.difficulty]?stageId(a.difficulty,a.number+1):a.difficulty<2?stageId(a.difficulty+1,1):null;}
export function stageProgress(scores){const out=[0,0,0];for(const [id,s] of Object.entries(scores)){const a=stageAddress(id);if(a&&Number.isFinite(s)&&s>0)out[a.difficulty]++;}return out;}
export function stagePuzzle(id){const a=stageAddress(id);if(!a)return null;const s=JSON.parse(JSON.stringify(samples[a.difficulty][a.number-1]));return {...s,pieces:s.hands[0].slice(),proof:s.route[0]};}
