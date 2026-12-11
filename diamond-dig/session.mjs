import {bank} from './bank.mjs?_previewAsset=1';
import {dayIndex} from './calendar.mjs?_previewAsset=1';
import {conflicts,solve} from './engine.mjs?_previewAsset=1';

import {byId} from './campaign.mjs?_previewAsset=1';
export {byId};
export const tiers=['初級','中級','上級'];
export const jstDay=(date=new Date())=>new Date(+date+9*3600000).toISOString().slice(0,10);
const expandedDailyStart=dayIndex('2026-12-11');
export function dailyPuzzle(day) {
  const index=dayIndex(day);
  // The first 36 entries retain the original daily order.
  if(index<expandedDailyStart) return bank[((index*13)%36+36)%36];
  // 13 is coprime with 1000, so every board appears once per cycle.
  return bank[((index-expandedDailyStart)*13)%bank.length];
}
export function start(puzzle,kind='normal',day=null) {
  return {version:1,puzzleId:puzzle.id,seed:puzzle.seed,kind,day,mode:'mark',
    manual:[],auto:[],found:[],misses:[],lives:3,hints:0,elapsed:0,result:'playing'};
}
export function autoCross(s,puzzle,enabled) {
  s.auto=enabled?Array.from({length:puzzle.n**2},(_,i)=>i).filter(i=>
    !s.found.includes(i)&&!s.misses.includes(i)&&s.found.some(j=>conflicts(i,j,puzzle))):[];
}
export function operate(s,puzzle,i,auto) {
  if(s.result!=='playing'||!Number.isInteger(i)||i<0||i>=puzzle.n**2||
      s.found.includes(i)||s.misses.includes(i)) return 'blocked';
  if(s.mode==='mark') {
    if(s.manual.includes(i)) s.manual=s.manual.filter(j=>j!==i);
    else if(s.auto.includes(i)) return 'auto';
    else s.manual.push(i);
    return 'marked';
  }
  if(s.manual.includes(i)||s.auto.includes(i)) return 'blocked';
  if(puzzle.solution.includes(i)) {
    s.found.push(i);
    autoCross(s,puzzle,auto);
    if(s.found.length===puzzle.n) s.result='clear';
    return 'diamond';
  }
  s.misses.push(i);
  if(s.kind!=='practice'&&--s.lives===0) s.result='failed';
  return 'miss';
}
export function validSession(s,kind,day=null) {
  const p=byId.get(s?.puzzleId);
  if(!p||s.version!==1||s.kind!==kind||s.day!==day||s.seed!==p.seed) return false;
  if(kind==='daily') {
    try { if(dailyPuzzle(day)!==p) return false; } catch { return false; }
  }
  if(!['mark','dig'].includes(s.mode)||
    !['manual','auto','found','misses'].every(key=>Array.isArray(s[key])&&
      s[key].length===new Set(s[key]).size&&s[key].every(i=>Number.isInteger(i)&&i>=0&&i<p.n**2))) return false;
  if(s.found.some(i=>!p.solution.includes(i))||s.misses.some(i=>p.solution.includes(i))||
    [...s.found,...s.misses].some(i=>s.manual.includes(i))) return false;
  if(!Number.isSafeInteger(s.hints)||s.hints<0||!Number.isFinite(s.elapsed)||s.elapsed<0||
    s.lives!==3-s.misses.length||s.lives<0) return false;
  if(s.lives===0&&s.found.length===p.n) return false;
  return s.result===(s.lives===0?'failed':s.found.length===p.n?'clear':'playing');
}
export function hintFor(s,puzzle) {
  if(s.result!=='playing') return null;
  const excluded=i=>s.auto.includes(i)||s.manual.includes(i);
  const target=puzzle.regions.findIndex((_,i)=>
    !excluded(i)&&!s.misses.includes(i)&&!s.found.includes(i)&&
    s.found.some(j=>conflicts(i,j,puzzle)));
  if(target!==-1) {
    const diamond=s.found.find(i=>conflicts(target,i,puzzle));
    return {step:{kind:'found',focus:[diamond]},target};
  }
  const {trace}=solve(puzzle,{found:s.found,misses:s.misses});
  for(const step of trace) {
    if(step.place!==undefined) return {step,target:step.place,correction:s.manual.includes(step.place)};
    const target=step.remove.find(i=>!excluded(i));
    if(target!==undefined) return {step,target};
  }
  return null;
}
