import {readFileSync,writeFileSync} from 'node:fs';
import {random,verify} from './engine.mjs';
import {shapes,indices,bit,rows,cols,lines,moves,clearMask,count,coord} from './prototype-rules.mjs';
import {samples} from './open-long-curve-samples.mjs';
import {bands} from './open-bank-bands.mjs';
import {signature,measure,shapeFamily} from './open-bank-metrics.mjs';

const placements = moves.flatMap((group,type) => group.map(m => ({...m,type})));
const movesByCell = bit.map(cell => placements.filter(m => m.bits & cell));
const crosses = rows.flatMap(row => cols.map(col => row|col));
const patterns = [...lines,...crosses];
const movesByPattern = patterns.map(pattern => placements.filter(m => m.bits & pattern));
const irregular = shapes.map(s =>
  (1+Math.max(...s.map(p=>p[0])))*(1+Math.max(...s.map(p=>p[1])))>s.length);
const draw = (array,pick) => array[pick(array.length)];
const seen = new Set(samples.flat().map(signature));
if (seen.size!==15) throw Error('Accepted stages have a canonical duplicate');

function reverseMove(state, pick, tier, prep, preferLarge) {
  if (prep) {
    const occupied = indices.filter(i => state & bit[i]);
    for (let k=0;k<24;k++) {
      const m=draw(movesByCell[draw(occupied,pick)],pick);
      if ((m.bits&state)===m.bits && state!==m.bits && (tier!==2 || shapes[m.type].length>=2)) {
        return {...m,before:state&~m.bits,clear:0n};
      }
    }
    return null;
  }

  // Occasionally remove a row and column together. Try single lines if the
  // cross has no legal predecessor.
  if (state && count(state)<24 && pick(100)<22) {
    const availableCrosses=crosses.map((cross,i)=>state&cross?-1:i).filter(i=>i>=0);
    for(let attempt=0;attempt<Math.min(3,availableCrosses.length);attempt++){
      const index=draw(availableCrosses,pick), pattern=crosses[index], union=state|pattern;
      const group=movesByPattern[lines.length+index];
      for(let j=0;j<72;j++){
        const m=draw(group,pick), before=union&~m.bits;
        if(shapes[m.type].length<3 || (m.bits&union)!==m.bits || clearMask(before) || clearMask(union)!==pattern) continue;
        return {...m,before,clear:pattern,horizontal:true,vertical:true};
      }
    }
  }
  const available = lines.map((line,i) => state&line ? -1 : i).filter(i => i>=0);
  for (let k=0;k<Math.min(available.length,4);k++) {
    const j=k+pick(available.length-k);
    [available[k],available[j]]=[available[j],available[k]];
    const line=lines[available[k]], union=state|line;
    const group=movesByPattern[available[k]];
    let best, bestScore=-Infinity;
    for (let i=0;i<64;i++) {
      const m=draw(group,pick), size=shapes[m.type].length;
      if ((m.bits&union)!==m.bits || (tier===2 && size<2)) continue;
      const before=union&~m.bits;
      if (!before || clearMask(before) || clearMask(union)!==line) continue;
      const score=pick(100)+(preferLarge?20:4)*size+12*Number(irregular[m.type]);
      if (score>bestScore) {
        bestScore=score;
        best={...m,before,clear:line,horizontal:available[k]<8,vertical:available[k]>=8};
      }
    }
    if (best) return best;
  }
  return null;
}

function construct(n,tier,seed) {
  const pick=random(seed), reverse=[];
  const cap=[2,2,3][tier];
  let state=0n, prep=0, run=0;
  for (let i=0;i<n;i++) {
    const occupied=count(state);
    const canPrep=occupied>0 && run<cap && prep<Math.max(1,Math.floor(n*[.40,.43,.47][tier]));
    const wantPrep=canPrep && (occupied>34 || pick(100)<[27,30,32][tier]);
    let m=reverseMove(state,pick,tier,wantPrep,n>=8 && occupied>=14);
    if (!m && (!wantPrep ? canPrep : true)) m=reverseMove(state,pick,tier,!wantPrep,true);
    if (!m) return null;
    state=m.before;
    reverse.push(m);
    run=m.clear?0:run+1;
    prep+=Number(!m.clear);
  }
  const occupied=count(state);
  if (occupied<8 || occupied>49 || !prep || reverse.slice(-2).every(m=>!m.clear)) return null;
  if (!reverse.some(m=>m.horizontal) || !reverse.some(m=>m.vertical)) return null;
  if (new Set(reverse.map(m=>shapeFamily[m.type])).size<Math.min(n,3)) return null;
  if (reverse.filter(m=>irregular[m.type]).length<Math.max(1,Math.floor(n/4))) return null;
  const route=reverse.reverse(), order=route.map((_,i)=>i);
  for (let i=n-1;i>0;i--) {
    const j=pick(i+1);
    [order[i],order[j]]=[order[j],order[i]];
  }
  const board=indices.map(i=>state&bit[i]?1+((i>>3)+seed.length)%5:0);
  const pieces=order.map(i=>({shape:shapes[route[i].type],color:1+pick(5)}));
  const proof=route.map((m,i)=>coord(order.indexOf(i),m));
  return {
    stage:{board,pieces,proof},
    packed:[board.join(''),...route.flatMap((m,i)=>[order.indexOf(i),m.type,pieces[order.indexOf(i)].color,m.i])]
  };
}

// Select an increasing subsequence closest to the gradual target. Dynamic
// programming reserves enough candidates to finish the band without a late jump.
function selectBand(pool,needed,from,to) {
  const width=pool.length+1;
  const take=Array.from({length:needed+1},()=>new Uint8Array(width));
  let costs=new Float64Array(width);
  for(let k=1;k<=needed;k++){
    const target=from+(to-from)*(k-1)/Math.max(1,needed-1);
    const next=new Float64Array(width).fill(Infinity);
    for(let i=k;i<width;i++){
      const distance=pool[i-1].metric.difficulty-target;
      const cost=costs[i-1]+distance**2*(k===1?16:k===needed?5:1);
      if(cost<next[i-1]){
        next[i]=cost;
        take[k][i]=1;
      } else next[i]=next[i-1];
    }
    costs=next;
  }
  const selected=[];
  for(let k=needed,i=pool.length;k;i--){
    if(take[k][i]){selected.push(pool[i-1]);k--;}
  }
  return selected.reverse();
}

const startTime=performance.now();
const catalog=[];
for (let tier=0;tier<bands.length;tier++) {
  const poolByBand=bands[tier];
  const packed=[];
  let start=1, previous=measure(samples[tier][4]).difficulty;
  for (const [end,n] of poolByBand) {
    const first=Math.max(start,6), needed=end-first+1;
    const pool=[];
    let attempts=0;
    for (;attempts<40000 && pool.length<needed*4;attempts++) {
      const item=construct(n,tier,`bank-v1-${tier}-${n}-${attempts}`);
      if (!item) continue;
      const key=signature(item.stage);
      if (seen.has(key)) continue;
      seen.add(key);
      pool.push({...item,metric:measure(item.stage)});
    }
    if (pool.length<needed) throw Error(`Tier ${tier} size ${n}: ${pool.length}/${needed} candidates`);
    pool.sort((a,b)=>a.metric.difficulty-b.metric.difficulty);
    const lower=pool[Math.floor(pool.length*.35)].metric.difficulty;
    const upper=pool[Math.floor(pool.length*.75)].metric.difficulty;
    // Smooth the structural target across piece-count boundaries. Only the first
    // few puzzles of each band stay close to the previous band's endpoint.
    const targetEnd=Math.max(lower,Math.min(upper,previous+.22+(end-start)*.004));
    const selected=selectBand(pool,needed,previous,targetEnd);
    for(const {stage} of selected) {
      if(!verify(stage.board,stage.pieces,stage.proof,{fullClear:true})) throw Error('Invalid proof');
    }
    previous=selected.at(-1).metric.difficulty;
    packed.push(...selected.map(item=>item.packed));
    console.log(JSON.stringify({tier,n,attempts,pool:pool.length,
      min:+selected[0].metric.difficulty.toFixed(2),max:+previous.toFixed(2)}));
    start=end+1;
  }
  catalog.push(packed);
}
const generated = catalog.map(tier=>'[\n'+tier.map(row=>JSON.stringify(row)).join(',\n')+'\n]').join(',\n');
const output=new URL('./open-stage-catalog.mjs',import.meta.url);
const content='// Generated by open-bank-generate.mjs. Board followed by proof moves (slot, shape, color, cell).\nexport const catalog = [\n'+generated+'\n];\n';
if(process.argv.includes('--check')) {
  if(readFileSync(output,'utf8').replaceAll('\r\n','\n')!==content) throw Error('Catalog is out of date');
} else writeFileSync(output,content);
console.log(`Generated ${catalog.flat().length} new stages in ${((performance.now()-startTime)/1000).toFixed(2)}s`);
