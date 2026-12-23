import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createGame,apply,legalActions,isWon,key} from './engine.mjs';
const rows=JSON.parse(fs.readFileSync(new URL('pilot23-catalog.json',import.meta.url)));
const hidden=s=>s.tableau.flat().filter(c=>!c.up).length;
const canonical=s=>key({...s,tableau:[...s.tableau].sort((a,b)=>a.map(c=>c.id+':'+Number(c.up)).join(',').localeCompare(b.map(c=>c.id+':'+Number(c.up)).join(',')))});
const source=(s,a)=>a.from==='tableau'?s.tableau[a.fromIndex][a.cardIndex].id:s.waste.at(-1);
const pack=Array.from({length:52},(_,i)=>i),cards=s=>[...s.stock,...s.waste,...s.foundation.flat(),...s.tableau.flat().map(c=>c.id)].sort((a,b)=>a-b);
function consequence(s,a){if(a.type!=='move'||a.from==='foundation')return null;if(a.from==='waste')return 'w'+source(s,a);const p=s.tableau[a.fromIndex];if(a.cardIndex>0&&!p[a.cardIndex-1].up)return 'r'+p[a.cardIndex-1].id;if(a.cardIndex===0&&!(a.to==='tableau'&&s.tableau[a.toIndex].length===0))return 'e'+source(s,a);return null;}
function useful(s){return new Set(legalActions(s).filter(a=>a.from==='tableau'&&consequence(s,a)).map(a=>[source(s,a),a.to,consequence(s,a)].join(':')))}
function afterEquivalent(s,t,a){const move=legalActions(t).find(b=>b.type==='move'&&b.from!=='foundation'&&b.to===a.to&&b.toIndex===a.toIndex&&source(t,b)===source(s,a));return move?apply(t,move):null}
let checked=0,counts={same:0,other:0,both:0};
for(const row of rows){let replay=createGame(row.seed,row.drawCount);for(const a of row.opening){replay=apply(replay,a);assert(replay)}assert.equal(key(replay),key(row.initial));let s=row.initial,active=0,found=[];
for(const [i,a] of row.solution.entries()){
 const t=apply(s,a);assert(t);assert.deepEqual(cards(t),pack);checked++;
 if(i<row.autoAt){
  if((a.to==='tableau'&&a.from!=='foundation')||hidden(t)<hidden(s))active++;
  if(a.to==='tableau'&&a.from!=='foundation'){
   let same=false,other=false;const set=useful(t);
   for(const b of legalActions(s)){if(b.type!=='move'||b.from==='foundation')continue;const sameCard=source(s,a)===source(s,b);if(sameCard&&a.to===b.to&&a.toIndex===b.toIndex)continue;if(!sameCard&&(!consequence(s,a)||!consequence(s,b)))continue;const u=apply(s,b);if(canonical(t)===canonical(u))continue;const ab=afterEquivalent(s,t,b),ba=afterEquivalent(s,u,a);if(ab&&ba&&canonical(ab)===canonical(ba))continue;const uset=useful(u);if(set.size===uset.size&&[...set].every(x=>uset.has(x)))continue;if(sameCard)same=true;else other=true;}
   if(same||other){found.push(i+1);counts[same&&other?'both':same?'same':'other']++;}
  }
 }else{assert.equal(a.to,'foundation');assert.equal(hidden(s),0);assert.equal(s.stock.length,0);}
 s=t;
}
assert(isWon(s));assert(active/row.autoAt>=.5);assert(found.length>=3&&found.length<=8);assert.deepEqual(found,row.metrics.turns)}
assert.equal(rows.length,20);assert.equal(new Set(rows.map(d=>d.drawCount+':'+d.seed)).size,20);assert.equal(rows.filter(d=>d.drawCount===1).length,10);
console.log(JSON.stringify({rows:rows.length,checked,counts,independent:'PASS'}));
