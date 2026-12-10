import {writeFileSync} from 'node:fs';
import {random,place,verify} from './engine.mjs';
import {shapes,indices,bit,rows,cols,lines,moves,advance,clearMask,count,verifyChallenge} from './prototype-rules.mjs';
const all=moves.flatMap((ms,t)=>ms.map(m=>({...m,t})));
const cross=rows.flatMap(r=>cols.map(c=>r|c));
const parallel=[...rows.slice(1).map((r,i)=>r|rows[i]),...cols.slice(1).map((c,i)=>c|cols[i])];
const patterns=[...lines,...lines,...lines,...cross,...parallel];
const draw=(a,p)=>a[p(a.length)];
function construct(n,tier,seed){
 const pick=random(seed);let state=0n;const reverse=[];
 for(let i=0;i<n;i++){
  const nonclear=state!==0n&&pick(100)<[18,24,30][tier];
  let found;
  for(let trial=0;trial<20&&!found;trial++){
   const prep=nonclear&&trial<8;
   const line=prep?0n:draw(patterns,pick);
   if(line&state)continue;
   const union=state|line;
   const fit=all.filter(m=>(m.bits&union)===m.bits&&(!line||(m.bits&line))&&shapes[m.t].length>=(tier===2?2:1));
   for(let attempt=0;attempt<Math.min(fit.length,30)&&!found;attempt++){
    const m=draw(fit,pick),before=union&~m.bits;
    if(clearMask(before)||advance(before,m)!==state)continue;
    if(!line&&before===0n)continue;
    found={...m,before,after:state,cleared:!!line};
   }
  }
  if(!found)return null;
  state=found.before;reverse.push(found);
 }
 const ordered=reverse.reverse(),occupied=count(state);
 if(occupied<8||occupied>49)return null;
 if(n>3&&(!ordered.some(m=>!m.cleared)||new Set(ordered.map(m=>m.t)).size<Math.min(4,n)))return null;
 let row=false,col=false,irregular=0,prep=0,intermediateClear=0;
 for(const m of ordered){
  const f=m.before|m.bits;row||=rows.some(l=>(f&l)===l);col||=cols.some(l=>(f&l)===l);
  const s=shapes[m.t],w=1+Math.max(...s.map(p=>p[0])),h=1+Math.max(...s.map(p=>p[1]));if(w*h>s.length)irregular++;
  prep+=Number(!m.cleared);if(m.after===0n)intermediateClear++;
 }
 if(n>3&&(!row||!col||irregular<Math.max(1,Math.floor(n/4))||prep<1||intermediateClear>2))return null;
 let run=0,maxRun=0;
 for(const m of ordered){run=m.cleared?0:run+1;maxRun=Math.max(maxRun,run);}
 if(prep>Math.floor(n*[.40,.43,.47][tier])||maxRun>[2,2,3][tier])return null;
 // At least one early clear on the verified route.
 if(!ordered.slice(0,2).some(m=>m.cleared))return null;
 const order=Array.from({length:n},(_,i)=>i);
 for(let i=n-1;i>0;i--){const j=pick(i+1);[order[i],order[j]]=[order[j],order[i]];}
 const pieces=order.map(i=>({shape:shapes[ordered[i].t],color:1+pick(5)}));
 const proof=ordered.map((m,i)=>({slot:order.indexOf(i),x:m.i%8,y:m.i>>3}));
 // Color independent of geometry: varies along the initial rows.
 const board=indices.map(i=>state&bit[i]?1+((i>>3)+seed.length)%5:0);
 const stage={board,pieces,proof};
 if(!verify(board,pieces,proof,{fullClear:true}))throw Error('reverse construction failure');
 return {stage,ordered,prep,irregular,occupied,maxRun};
}

import {samples as previous} from './prototype-stages.mjs';
import {samples as oldOpen} from './open-stage-samples.mjs';
const first=previous[0][0];
const initial={board:first.board,pieces:first.hands[0],proof:first.route[0]};
const out=[],seen=new Set();
const typeByShape=new Map(shapes.map((s,i)=>[JSON.stringify(s),i]));
// All pieces are visible to this heuristic. Its success rate is only a rough design signal.
function trial(stage,seed){
 const pick=random(seed);let b=0n;stage.board.forEach((c,i)=>{if(c)b|=bit[i]});
 let slots=stage.pieces.map((p,i)=>({i,t:typeByShape.get(JSON.stringify(p.shape))}));
 while(slots.length){
  let best;
  for(const s of slots)for(const m of moves[s.t])if(!(b&m.bits)){
   const f=b|m.bits,cleared=clearMask(f),next=f&~cleared;
   let near=0;for(const l of lines){const k=count(next&l);near+=k>=5?k*k*.05:0;}
   const score=count(cleared)*2-count(next)*.19+near+pick(100)/60;
   if(!best||score>best.score)best={s,next,score};
  }
  if(!best)return false;b=best.next;slots=slots.filter(s=>s.i!==best.s.i);
 }
 return b===0n;
}

function rankProof(stage){
 let b=stage.board,hand=stage.pieces.slice(),sum=0,opening=0,early=0,prep=0,run=0,maxRun=0;
 const evaluate=(next,cleared)=>{let near=0;for(const l of lines){const k=count(next&l);near+=k>=5?k*k*.05:0;}return count(cleared)*2-count(next)*.19+near;};
 for(let i=0;i<stage.proof.length;i++){
  const m=stage.proof[i],bits=indices.reduce((v,k)=>b[k]?v|bit[k]:v,0n),type=typeByShape.get(JSON.stringify(hand[m.slot].shape));
  const move=moves[type].find(x=>x.i===m.y*8+m.x),filled=bits|move.bits,clear=clearMask(filled),score=evaluate(filled&~clear,clear);
  let better=0,valid=0;
  for(const p of hand)if(p)for(const a of moves[typeByShape.get(JSON.stringify(p.shape))])if(!(a.bits&bits)){
   const f=bits|a.bits,c=clearMask(f);valid++;if(evaluate(f&~c,c)>score+.01)better++;
  }
  const cost=better/Math.max(1,valid);sum+=cost;if(i<2)opening+=cost;
  if(!clear){prep++;run++;maxRun=Math.max(maxRun,run);if(i<3)early++;}else run=0;
  b=place(b,hand[m.slot],m.x,m.y).board;hand[m.slot]=null;
 }
 return {mean:sum/stage.proof.length,opening:opening/2,prep,maxRun,early};
}
const report=[];
for(let d=0;d<3;d++){
 const size=[6,10,15][d],pool=[],want=[360,220,80][d],need=d===0?4:5;
 for(let k=0;k<120000&&pool.length<want;k++){
  const c=construct(size,d,'progressive-v1-'+d+'-'+k);if(!c)continue;
  const id=JSON.stringify([c.stage.board.map(Boolean),c.stage.pieces.map(p=>JSON.stringify(p.shape)).sort()]);if(seen.has(id))continue;seen.add(id);
  let wins=0;for(let i=0;i<6;i++)wins+=Number(trial(c.stage,'rank-'+i));
  const m=rankProof(c.stage);
  const difficulty=(6-wins)*2.2+m.mean*10+m.opening*4+m.prep/size*6+m.maxRun*.8+m.early*.7;
  pool.push({...c.stage,metric:{...m,wins,difficulty}});
 }
 if(pool.length<need)throw Error('insufficient '+d+' '+pool.length);
 pool.sort((a,b)=>a.metric.difficulty-b.metric.difficulty);
 // Opening band only: select from the lower half; do not exhaust the difficulty range in 5 stages.
 const group=d===0?[initial]:[];
 const top=pool[0].metric.difficulty,used=new Set();let last=-Infinity;
 // Reserve the rest of the pool for later bands; grow measured difficulty slowly.
 const span=[7.0,4.5,3.0][d];
 for(let i=0;i<need;i++){
  const target=top+span*i/(need-1);
  const candidates=pool.filter(p=>!used.has(p)&&p.metric.difficulty>=last);
  const q=candidates.reduce((best,p)=>!best||Math.abs(p.metric.difficulty-target)<Math.abs(best.metric.difficulty-target)?p:best,null);
  if(!q)throw Error('insufficient progression '+d);
  used.add(q);last=q.metric.difficulty;
  const {metric,...stage}=q;group.push(stage);
  report.push({tier:d,stage:group.length,pieces:size,...metric,pool:pool.length});
 }
 out.push(group);
 console.log(JSON.stringify(report.filter(x=>x.tier===d)));
}
for(const p of out.flat())if(!verify(p.board,p.pieces,p.proof,{fullClear:true}))throw Error('invalid');
writeFileSync(new URL('./open-progressive-samples.mjs',import.meta.url),'// Deterministic opening-band sample puzzles. Generated by open-progressive-generate.mjs.\nexport const samples = '+JSON.stringify(out)+';\n');
console.log('verified',out.flat().length);
