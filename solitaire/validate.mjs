// Standalone verifier. No import from game runtime or search.
import assert from 'node:assert/strict';import fs from 'node:fs';
const cat=JSON.parse(fs.readFileSync(new URL('./catalog.json',import.meta.url),'utf8'));
let checked=0,transitions=0,fullMoves=[],shortMoves=[];
function start(seed,drawCount){let nums=Array.from({length:52},(_,n)=>n),q=BigInt(seed);
for(let size=52;size>1;size--){q=(1664525n*q+1013904223n)%4294967296n;let j=Number(q*BigInt(size)/4294967296n),tmp=nums[size-1];nums[size-1]=nums[j];nums[j]=tmp;}
let tableau=[];for(let col=0;col<7;col++){let pile=[];for(let row=0;row<=col;row++){let dealt=row*7-row*(row-1)/2+col-row;pile.push({id:nums[51-dealt],up:row===col});}tableau.push(pile);}
return {tableau,stock:nums.slice(0,24),waste:[],foundation:[[],[],[],[]],moves:0,drawCount};}
function inv(s){let all=[...s.stock,...s.waste,...s.foundation.flat(),...s.tableau.flat().map(x=>x.id)].sort((a,b)=>a-b);assert.deepEqual(all,Array.from({length:52},(_,i)=>i));for(let i=0;i<4;i++)s.foundation[i].forEach((id,r)=>assert.equal(id,i*13+r));}
const rank=n=>n%13, red=n=>(n>=13&&n<=25)||n>=39,join=(a,b)=>rank(a)-rank(b)===1&&red(a)!==red(b);
function step(s,a){transitions++;if(a.type==='draw'){assert(s.stock.length);for(let n=0;n<s.drawCount&&s.stock.length;n++)s.waste.push(s.stock.pop());}
else if(a.type==='recycle'){assert(!s.stock.length&&s.waste.length);while(s.waste.length)s.stock.push(s.waste.pop());}
else {assert.equal(a.type,'move');let p,seq;if(a.from==='tableau'){p=s.tableau[a.fromIndex];assert(Number.isInteger(a.cardIndex)&&a.cardIndex>=0&&a.cardIndex<p.length);let cut=p.splice(a.cardIndex);assert(cut.every(c=>c.up));seq=cut.map(c=>c.id);for(let i=1;i<seq.length;i++)assert(join(seq[i-1],seq[i]));if(p.length)p.at(-1).up=true;}
else{assert.equal(a.cardIndex,0);if(a.from==='waste'){assert.equal(a.fromIndex,0);p=s.waste;}else{assert.equal(a.from,'foundation');p=s.foundation[a.fromIndex];}assert(p.length);seq=[p.pop()];}
if(a.to==='foundation'){assert.notEqual(a.from,'foundation');assert.equal(seq.length,1);assert.equal(seq[0],a.toIndex*13+s.foundation[a.toIndex].length);s.foundation[a.toIndex].push(seq[0]);}
else{assert.equal(a.to,'tableau');assert(!(a.from==='tableau'&&a.toIndex===a.fromIndex));let dest=s.tableau[a.toIndex];if(dest.length){assert(dest.at(-1).up);assert(join(dest.at(-1).id,seq[0]));}else assert.equal(rank(seq[0]),12);dest.push(...seq.map(id=>({id,up:true})));}}
s.moves++;inv(s);}
let distinct=new Set;for(let e of [...cat.full,...cat.short]){assert(!distinct.has(e.id));distinct.add(e.id);let s=start(e.seed,e.drawCount);inv(s);
if(e.initial){e.opening.forEach(a=>step(s,a));assert.deepEqual(s,e.initial);assert(e.solution.some(a=>a.to==='tableau'||a.from==='tableau'&&a.cardIndex>0&&!e.initial.tableau[a.fromIndex]?.[a.cardIndex-1]?.up));shortMoves.push(e.solution.length);}else fullMoves.push(e.solution.length);
e.solution.forEach(a=>step(s,a));assert(s.foundation.every(p=>p.length===13));checked++;}
console.log(JSON.stringify({checked,transitions,fullRange:[Math.min(...fullMoves),Math.max(...fullMoves)],shortRange:[Math.min(...shortMoves),Math.max(...shortMoves)]}));
