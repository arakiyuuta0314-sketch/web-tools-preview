// Klondike, unlimited redeals, build descending alternating colours; K on empty.
// Foundation indexed S/H/C/D. Top of every pile = last element.
// Waste/foundation move cardIndex=0 denotes top. Waste fromIndex=0.
export const suit=c=>Math.floor(c/13), rank=c=>1+c%13;
const color=c=>suit(c)%2, sy=['♠','♥','♣','♦'],rn=['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
export const cardName=c=> sy[suit(c)]+rn[c%13];
const top=a=>a[a.length-1], fresh=()=>Array.from({length:4},()=>[]);
export function createGame(seed,drawCount=1){
 if(![1,3].includes(drawCount)) throw RangeError('drawCount');
 let x=seed>>>0;const deck=Array.from({length:52},(_,i)=>i);
 for(let i=51;i>0;i--){x=(Math.imul(x,1664525)+1013904223)>>>0;const j=Math.floor(x/4294967296*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}
 let t=Array.from({length:7},()=>[]);for(let row=0;row<7;row++)for(let col=row;col<7;col++)t[col].push({id:deck.pop(),up:row===col});
 return {tableau:t,stock:deck,waste:[],foundation:fresh(),moves:0,drawCount};
}
export const isWon=s=>s.foundation.every(p=>p.length===13);
export function key(s){return [s.drawCount,...s.tableau.map(p=>p.map(c=>String.fromCharCode(65+c.id+(c.up?0:52))).join('')),...[s.stock,s.waste,...s.foundation].map(p=>p.map(i=>String.fromCharCode(65+i)).join(''))].join(':');}
const stacks=(base,child)=>rank(base)===rank(child)+1&&color(base)!==color(child);
function transfers(s){
 let sources=[],acts=[];
 for(let j=0;j<7;j++){let p=s.tableau[j];for(let k=p.length-1;k>=0&&p[k].up;k--){if(k+1<p.length&&!stacks(p[k].id,p[k+1].id))break;
 sources.push(['tableau',j,k,p[k].id,k===p.length-1]);}}
 if(s.waste.length)sources.push(['waste',0,0,top(s.waste),true]);
 for(let j=0;j<4;j++)if(s.foundation[j].length)sources.push(['foundation',j,0,top(s.foundation[j]),true]);
 for(const [from,fromIndex,cardIndex,id,single] of sources){
 let a={type:'move',from,fromIndex,cardIndex};
 if(from!=='foundation'&&single&&s.foundation[suit(id)].length===rank(id)-1)acts.push({...a,to:'foundation',toIndex:suit(id)});
 for(let toIndex=0;toIndex<7;toIndex++){if(from==='tableau'&&fromIndex===toIndex)continue;let p=s.tableau[toIndex];if(p.length?top(p).up&&stacks(top(p).id,id):rank(id)===13)acts.push({...a,to:'tableau',toIndex});}
 }return acts;
}
export function legalActions(s){let acts=transfers(s);if(s.stock.length)acts.push({type:'draw'});else if(s.waste.length)acts.push({type:'recycle'});return acts;}
export function apply(s,a){
 if(!a||!s)return null;
 if(a.type==='draw'){if(!s.stock.length)return null;const k=Math.min(s.stock.length,s.drawCount);return {...s,moves:s.moves+1,stock:s.stock.slice(0,-k),waste:[...s.waste,...s.stock.slice(-k).reverse()]};}
 if(a.type==='recycle'){if(s.stock.length||!s.waste.length)return null;return {...s,moves:s.moves+1,stock:s.waste.slice().reverse(),waste:[]};}
 if(a.type!=='move')return null;
 let {from,fromIndex:f,cardIndex:k,to,toIndex:t}=a;if(!Number.isInteger(k)||k<0||!Number.isInteger(f)||!Number.isInteger(t))return null;
 let ids,tableau=s.tableau.slice(),foundation=s.foundation.slice(),waste=s.waste;
 if(from==='tableau'){let p=tableau[f];if(!p||!p[k]?.up)return null;let run=p.slice(k);if(run.some((c,i)=>!c.up||(i&&!stacks(run[i-1].id,c.id))))return null;ids=run.map(c=>c.id);tableau[f]=p.slice(0,k);if(k&&!p[k-1].up)tableau[f][k-1]={...p[k-1],up:true};}
 else if(from==='waste'&&f===0&&k===0&&waste.length){ids=[top(waste)];waste=waste.slice(0,-1);}
 else if(from==='foundation'&&k===0&&foundation[f]?.length){ids=[top(foundation[f])];foundation[f]=foundation[f].slice(0,-1);}
 else return null;
 if(to==='foundation'&&from!=='foundation'&&ids.length===1&&suit(ids[0])===t&&foundation[t].length===rank(ids[0])-1){foundation[t]=[...foundation[t],ids[0]];}
 else if(to==='tableau'&&!(from==='tableau'&&f===t)&&tableau[t]){let p=tableau[t];if(p.length?!top(p).up||!stacks(top(p).id,ids[0]):rank(ids[0])!==13)return null;tableau[t]=[...p,...ids.map(id=>({id,up:true}))];}
 else return null;
 return {...s,moves:s.moves+1,tableau,foundation,waste};
}
export function solve(s,limit=1500){
 let nodes=0,seen=new Set,path=[];
 function visit(x){if(isWon(x))return true;if(nodes>=limit||path.length>230)return false;
 let hash=key(x);if(seen.has(hash))return false;seen.add(hash);nodes++;
 let choices=legalActions(x).filter(a=>a.from!=='foundation'&&!(a.from==='tableau'&&a.cardIndex===0&&a.to==='tableau'&&!x.tableau[a.toIndex].length));
 function score(a){return (a.to==='foundation'?100:0)+(a.from==='tableau'&&a.cardIndex>0&&!x.tableau[a.fromIndex][a.cardIndex-1].up?70:0)+(a.from==='waste'?50:0)+(a.type==='draw'?30:0)+(a.type==='recycle'?10:0);}
 choices.sort((a,b)=>score(b)-score(a));for(const a of choices){const y=apply(x,a);if(!y)continue;path.push(a);if(visit(y))return true;path.pop();if(nodes>=limit)break;}return false;}
 let won=visit(s);return {solution:won?path:null,nodes};
}
export function hint(s,{solution,maxNodes=120}={}){
 if(isWon(s))return null;let route=null;
 if(Array.isArray(solution)&&solution.length){let v=s;for(const a of solution){v=apply(v,a);if(!v)break;}if(v&&isWon(v))route=solution;}
 if(!route&&maxNodes>0)route=solve(s,maxNodes).solution;
 let a=route?.[0]??legalActions(s).find(a=>a.to==='foundation')??legalActions(s).find(a=>a.from!=='foundation'&&!(a.from==='tableau'&&a.cardIndex===0&&a.to==='tableau'&&!s.tableau[a.toIndex].length));
 if(!a)return null;let reason;
 if(a.type==='draw')reason='山札をめくって、使える札を増やします。';else if(a.type==='recycle')reason='捨て札を山に戻して、もう一巡します。';
 else {const c=a.from==='tableau'?s.tableau[a.fromIndex][a.cardIndex].id:a.from==='waste'?top(s.waste):top(s.foundation[a.fromIndex]);reason=cardName(c)+(a.to==='foundation'?'を組札に送れます。':a.from==='tableau'&&a.cardIndex>0&&!s.tableau[a.fromIndex][a.cardIndex-1].up?'を移すと、裏札が1枚開きます。':a.to==='tableau'&&!s.tableau[a.toIndex].length?'を空いた列に移せます。':'を色違いの札に重ねられます。');}
 return {action:a,reason,guaranteed:!!route};
}
