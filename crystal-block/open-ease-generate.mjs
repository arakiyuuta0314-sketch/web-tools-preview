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
 if(n>3&&(!row||!col||irregular<Math.max(1,Math.floor(n/4))||prep<Math.max(1,Math.floor(n/6))||intermediateClear>1))return null;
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
const sizes=[[3,6,9],[10,12,14],[15,16,18]],out=[],seen=new Set();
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
for(let d=0;d<3;d++){const group=[];for(let n=0;n<3;n++){
 if(d===0&&n===0){group.push(initial);continue;}
 const size=sizes[d][n];let best,accepted=0;
 for(let k=0;k<30000&&accepted<70;k++){
  const c=construct(size,d,'open-ease-v2-'+d+'-'+n+'-'+k);if(!c)continue;
  const id=JSON.stringify([c.stage.board.map(Boolean),c.stage.pieces.map(p=>JSON.stringify(p.shape)).sort()]);if(seen.has(id))continue;
  let wins=0;for(let i=0;i<6;i++)wins+=Number(trial(c.stage,'open-'+i));
  const target=[4,3,2][d];
  const quality=-Math.abs(wins-target)*5-c.maxRun*.8-c.prep*.12+c.irregular*.12+Math.min(c.occupied,35)*.01;
  if(!best||quality>best.quality)best={...c,wins,quality,id};
  accepted++;
  if(wins===target&&c.maxRun<=2&&accepted>=8)break;
 }
 if(!best)throw Error('no stage '+d+'-'+n);
 seen.add(best.id);group.push(best.stage);
 let oldWins=0;for(let i=0;i<6;i++)oldWins+=Number(trial(oldOpen[d][n],'open-'+i));
 let prevBoard=oldOpen[d][n].board,oldPrep=0,oldRun=0,oldMaxRun=0;
 for(const m of oldOpen[d][n].proof){const r=place(prevBoard,oldOpen[d][n].pieces[m.slot],m.x,m.y);prevBoard=r.board;oldPrep+=Number(!r.lines);oldRun=r.lines?0:oldRun+1;oldMaxRun=Math.max(oldRun,oldMaxRun);}
 console.log(JSON.stringify({tier:d,stage:n+1,pieces:size,heuristicWins:best.wins,oldWins,attempts:6,prep:best.prep,oldPrep,maxRun:best.maxRun,oldMaxRun,irregular:best.irregular,occupied:best.occupied,accepted}));
 }out.push(group);}
for(const s of out.flat())if(!verify(s.board,s.pieces,s.proof,{fullClear:true}))throw Error('invalid');
writeFileSync(new URL('./open-ease-samples.mjs',import.meta.url),'// Deterministic open-tray prototype; generated by open-ease-generate.mjs.\nexport const samples = '+JSON.stringify(out)+';\n');
console.log('verified',out.flat().length);
