import {shapes as baseShapes, random, empty, cellsAt, place} from './engine.mjs';
export const starts=[1,5,10], intervals=[5,4,3];
export const levelAt=(d,r)=>Math.min(20,starts[d]+Math.floor(r/intervals[d]));
export const nextLevelIn=(d,r)=>levelAt(d,r)===20?0:intervals[d]-r%intervals[d];
export function multiplier(l){const anchors=[[1,1],[5,2],[10,4],[15,7],[20,10]];for(let i=1;i<anchors.length;i++){const [b,y]=anchors[i],[a,x]=anchors[i-1];if(l<=b)return Math.round((x+(y-x)*(l-a)/(b-a))*10)/10;}return 10;}
export const pointsAt=(points,level)=>Math.round(points*multiplier(level));
const normalize=s=>{const x=Math.min(...s.map(p=>p[0])),y=Math.min(...s.map(p=>p[1]));return s.map(p=>[p[0]-x,p[1]-y]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]);};
const signature=s=>JSON.stringify(normalize(s));
export const shapes=baseShapes.map(normalize);
const known=new Set(shapes.map(signature));
for(const template of [[[0,0],[0,1],[1,1]],[[0,0],[0,1],[0,2],[1,2]],[[0,0],[1,0],[2,0],[1,1]],[[1,0],[2,0],[0,1],[1,1]],[[0,0],[2,0],[0,1],[1,1],[2,1]],[[1,0],[0,1],[1,1],[2,1],[1,2]],[[0,0],[0,1],[1,1],[1,2],[2,2]],[[0,0],[1,0],[0,1],[1,1],[0,2]],[[0,0],[1,0],[2,0],[0,1],[0,2]]]){
 for(let i=0;i<8;i++){const s=normalize(template.map(([x,y])=>{if(i&1)[x,y]=[y,x];return [i&2?-x:x,i&4?-y:y];})),k=signature(s);if(!known.has(k)){known.add(k);shapes.push(s);}}
}
export const indices=Array.from({length:64},(_,i)=>i);
export const bit=indices.map(i=>1n<<BigInt(i));
export const mask=cs=>cs.reduce((b,i)=>b|bit[i],0n);
export const occupancy=b=>mask(indices.filter(i=>b[i]));
export const rows=Array.from({length:8},(_,y)=>255n<<BigInt(y*8));
export const cols=Array.from({length:8},(_,x)=>0x0101010101010101n<<BigInt(x));
export const lines=[...rows,...cols];
export const moves=shapes.map(s=>indices.flatMap(i=>{const c=cellsAt(s,i%8,i>>3);return c.includes(-1)?[]:[{i,bits:mask(c)}];}));
export const count=b=>{let n=0;while(b){b&=b-1n;n++;}return n;};
export function clearMask(b){let c=0n;for(const l of lines)if((b&l)===l)c|=l;return c;}
export function advance(b,m){const f=b|m.bits;return f&~clearMask(f);}
export const coord=(slot,m)=>({slot,x:m.i%8,y:m.i>>3});
export function handProof(b,types){
 const memo=new Map();
 function dfs(state,h){if(!h)return [];const key=state+':'+h;if(memo.has(key))return null;const slots=[0,1,2].filter(i=>h&(1<<i)).sort((a,b)=>moves[types[a]].length-moves[types[b]].length);
 for(const slot of slots)for(const m of moves[types[slot]])if(!(state&m.bits)){const tail=dfs(advance(state,m),h^(1<<slot));if(tail)return [coord(slot,m),...tail];}
 memo.set(key,true);return null;}
 return dfs(b,7);
}
const small=shapes.map((s,i)=>s.length<=3?i:-1).filter(i=>i>=0);
const medium=shapes.map((s,i)=>s.length>=3&&s.length<=5?i:-1).filter(i=>i>=0);
const large=shapes.map((s,i)=>s.length>=5?i:-1).filter(i=>i>=0);
const draw=(arr,p)=>arr[p(arr.length)];
export function progressiveDeal(board,d,round,seed,observe=()=>{}){
 const level=levelAt(d,round),pick=random(seed),b=occupancy(board),ratio=(level-1)/19;
 if(b===((1n<<64n)-1n))return null;
 const fits=moves.map(ms=>ms.filter(m=>!(m.bits&b)).length);
 let best, rescue=0;
 function consider(types){
  const proof=handProof(b,types);if(!proof)return;
  const f=types.reduce((s,t)=>s+fits[t],0),size=types.reduce((s,t)=>s+shapes[t].length,0);
  const score=(1-2*ratio)*f*.18+ratio*size*2;
  if(!best||score>best.score)best={types,proof,score};
 }
 const weighted=()=>{const v=pick(100);return draw(v<Math.round(65*(1-ratio))?small:v<Math.round(92-67*ratio)?medium:large,pick);};
 for(let k=0;k<8;k++)consider([weighted(),weighted(),weighted()]);
 if(!best){rescue=1;const possible=shapes.map((_,i)=>i).filter(i=>fits[i]);const ranked=possible.sort((a,c)=>shapes[c].length-shapes[a].length||fits[a]-fits[c]);
  for(let k=0;k<Math.max(2,7-Math.floor(level/4));k++){const t=draw(ranked.slice(0,Math.max(1,Math.ceil(ranked.length*.6))),pick);consider([t,draw(possible,pick),draw(possible,pick)]);}}
 if(!best){rescue=2;const t=shapes.map((_,i)=>i).filter(i=>fits[i]).sort((a,c)=>shapes[c].length-shapes[a].length||fits[a]-fits[c])[0];consider([t,0,0]);}
 if(!best)return null;
 // Reorder the visible tray independently of the proof.
 const order=[0,1,2];for(let i=2;i>0;i--){const j=pick(i+1);[order[i],order[j]]=[order[j],order[i]];}
 observe({level,rescue,types:best.types});
 return {pieces:order.map(i=>({shape:shapes[best.types[i]],color:1+pick(5)})),proof:best.proof.map(m=>({...m,slot:order.indexOf(m.slot)}))};
}
export function verifyChallenge(stage){
 let b=stage.board.slice();
 for(let r=0;r<stage.hands.length;r++){const hand=stage.hands[r].slice();const proof=stage.route[r];if(proof.length!==3)return false;for(const {slot,x,y} of proof){if(!hand[slot])return false;const result=place(b,hand[slot],x,y);if(!result)return false;b=result.board;hand[slot]=null;}if(hand.some(Boolean))return false;}
 return !b.some(Boolean);
}
