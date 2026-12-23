import {createGame,solve,apply,legalActions} from './engine.mjs';
import fs from 'node:fs';import {fileURLToPath} from 'node:url';import path from 'node:path';
const out=path.dirname(fileURLToPath(import.meta.url)),full=[],short=[],report=[];
for(const drawCount of [1,3]){
 let start=performance.now(),attempted=0,solved=0,first10=0,nodes=0,near=0,pool=[];
 function metrics(states,solution,k){let a=solution.slice(k),ss=states.slice(k),exposes=0,columns=0,access=0,draws=0,branch=0,early=false;const sig=[];
 for(let i=0;i<a.length;i++){let m=a[i],p=ss[i],rev=m.from==='tableau'&&m.cardIndex>0&&!p.tableau[m.fromIndex][m.cardIndex-1].up;
 let tag=(rev?'R':'')+(m.to==='tableau'?'T':'')+(m.from==='waste'?'W':'')+(m.type==='draw'?'D':'');
 sig.push(tag||'F');if(rev)exposes++;if(m.to==='tableau')columns++;if(m.from==='waste')access++;if(m.type==='draw')draws++;
 if(rev||m.to==='tableau'||m.from==='waste'){branch++;if(i<3)early=true;}}
 const p=ss[0], heights=p.tableau.map(c=>c.length).sort((a,b)=>a-b), hides=p.tableau.map(c=>c.filter(x=>!x.up).length).sort((a,b)=>a-b);
 return {exposes,columns,access,draws,meaningful:branch,early,choices:legalActions(p).filter(a=>a.from!=='foundation'&&!(a.from==='tableau'&&a.cardIndex===0&&a.to==='tableau'&&!p.tableau[a.toIndex].length)).length,length:a.length,heights,hides,signature:sig.slice(0,7).join(','),stock:p.stock.length,waste:p.waste.length};}
 function similar(a,b){let d=a.heights.reduce((v,n,i)=>v+Math.abs(n-b.heights[i]),0)+a.hides.reduce((v,n,i)=>v+Math.abs(n-b.hides[i]),0);return d<=4&&Math.abs(a.stock-b.stock)+Math.abs(a.waste-b.waste)<=4&&Math.abs(a.length-b.length)<=2&&a.signature===b.signature;}
 for(let i=0; i<8000&&pool.length<60;i++){
 let seed=(379743+drawCount*1031+i*8519)>>>0,s=createGame(seed,drawCount);const r=solve(s,320);attempted++;nodes+=r.nodes;if(!r.solution)continue;
 solved++;if(i<10)first10++;
 let h=[s];for(const a of r.solution)h.push(apply(h.at(-1),a));let best=null,bestRank=-Infinity;
 for(let k=Math.max(0,r.solution.length-32);k<r.solution.length-7;k++){
 let m=metrics(h,r.solution,k);if(!m.early||m.meaningful<3||(!m.columns&&!m.exposes)||m.choices<2)continue;
 if(pool.some(x=>similar(x.metrics,m))){near++;continue;}
 let target=[13,17,21,26,31][pool.length%5];let score=-Math.abs(m.length-target)+Math.min(4,m.meaningful)*.5;
 if(score>bestRank){bestRank=score;best={k,metrics:m};}}
 if(!best)continue;pool.push({seed,drawCount,solution:r.solution,initial:h[best.k],...best});
 }
 const cmp=(a,b)=>a.metrics.meaningful-b.metrics.meaningful||a.metrics.length-b.metrics.length||a.seed-b.seed;
 pool.sort(cmp);
 // Ten chapters of five: simple entrance, variations, two peaks; subsequent entrances reset.
 const n=Math.min(pool.length,50),picked=Array.from({length:n},(_,i)=>pool[Math.floor(i*pool.length/n)]);
 const shortOrder=[];for(let chapter=0;chapter<Math.ceil(n/5);chapter++)for(let step=0;step<5;step++){
 let nd=chapter+step*Math.ceil(n/5);if(picked[nd])shortOrder.push(picked[nd]);}
 for(const [idx,p] of shortOrder.entries()){const id=drawCount+'-'+String(idx+1).padStart(2,'0'),m=p.metrics;const family=m.exposes?'裏札を開く':m.columns>=2?'列を組み替える':'山札を活かす';
 short.push({id:'s'+id,title:family+' '+String(idx+1).padStart(2,'0'),seed:p.seed,drawCount,opening:p.solution.slice(0,p.k),initial:p.initial,solution:p.solution.slice(p.k),metrics:m});}
 picked.sort((a,b)=>a.solution.length-b.solution.length||a.seed-b.seed);for(let idx=0;idx<n;idx++){let p=picked[Math.floor(idx/5)+(idx%5)*Math.ceil(n/5)]??picked[idx],id=drawCount+'-'+String(idx+1).padStart(2,'0');
 full.push({id:'f'+id,title:'解ける配札 '+String(idx+1).padStart(2,'0'),seed:p.seed,drawCount,solution:p.solution});}
 report.push({drawCount,attempted,solved,first10,chosen:n,nodes,milliseconds:Math.round(performance.now()-start),similarCandidateWindowsRejected:near,shortRanges:Object.fromEntries(['length','meaningful','choices','exposes','columns','access','draws'].map(k=>[k,[Math.min(...picked.map(p=>p.metrics[k])),Math.max(...picked.map(p=>p.metrics[k]))]]))});}
console.log(JSON.stringify(report));fs.writeFileSync(path.join(out,'catalog.json'),JSON.stringify({full,short}));fs.writeFileSync(path.join(out,'generation-report.json'),JSON.stringify(report,null,2));
