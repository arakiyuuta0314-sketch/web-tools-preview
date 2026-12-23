import assert from 'node:assert/strict';import fs from 'node:fs';import {createGame,apply,legalActions,isWon,key,cardName,hint} from './engine.mjs';
const cat=JSON.parse(fs.readFileSync(new URL('./catalog.json',import.meta.url),'utf8'));let tests=0;
function ok(q){assert(q);tests++;}const same=(a,b)=>{assert.deepEqual(a,b);tests++;};
for(const d of [1,3]){const s=createGame(12345,d);same(s.tableau.map(x=>x.length),[1,2,3,4,5,6,7]);same(s.tableau.map(x=>x.filter(c=>c.up).length),[1,1,1,1,1,1,1]);same(s.stock.length,24);
 same(createGame(12345,d),s);let f=s;while(f.stock.length)f=apply(f,{type:'draw'});let g=apply(f,{type:'recycle'});same(g.stock,s.stock);same(g.waste,[]);same(g.moves,24/d+1);
 for(let len=1;len<=2;len++){let x={...s,stock:[8,17].slice(0,len),waste:[7]},y=apply(x,{type:'draw'});same(y.waste,[7,...x.stock.slice(-Math.min(d,len)).reverse()]);}
 ok(!apply(s,{type:'recycle'}));ok(!apply(f,{type:'draw'}));}
const base={drawCount:1,tableau:Array.from({length:7},()=>[]),stock:[],waste:[],foundation:[[],[],[],[]],moves:0};
const move=(from,f,k,to,t)=>({type:'move',from,fromIndex:f,cardIndex:k,to,toIndex:t});
let x=structuredClone(base);x.tableau[0]=[{id:23,up:false},{id:0,up:true}];let before=JSON.stringify(x);let after=apply(x,move('tableau',0,1,'foundation',0));
same(JSON.stringify(x),before);same(after.tableau[0],[{id:23,up:true}]);same(after.foundation[0],[0]);
ok(!apply(x,move('tableau',0,0,'tableau',1)));ok(!apply(x,move('tableau',0,1,'tableau',1)));ok(!apply(x,move('tableau',0,1,'foundation',1)));ok(!apply(x,move('tableau',0,1,'tableau',0)));
let y=structuredClone(base);y.tableau[1]=[{id:7,up:true}];y.tableau[2]=[{id:33,up:true}];y.tableau[3]=[{id:19,up:true},{id:5,up:true}];ok(apply(y,move('tableau',3,0,'tableau',1)));ok(apply(y,move('tableau',3,0,'tableau',2)));ok(!apply(y,move('tableau',3,1,'tableau',1)));y.tableau[3][1].id=18;ok(!apply(y,move('tableau',3,0,'tableau',1)));
let z=structuredClone(base);z.waste=[12];ok(apply(z,move('waste',0,0,'tableau',0)));ok(!apply(z,move('waste',0,1,'tableau',0)));
for(const e of [...cat.full,...cat.short]){let s=e.initial??createGame(e.seed,e.drawCount),old=JSON.stringify(s);let hh=hint(s,{solution:e.solution,maxNodes:0});ok(hh?.guaranteed);same(hh.action,e.solution[0]);same(JSON.stringify(s),old);
 for(const a of e.solution){ok(legalActions(s).some(v=>JSON.stringify(a)===JSON.stringify(v)));let k=key(s);let t=apply(s,a);ok(t&&key(t)!==k);s=t;}ok(isWon(s));ok(!hint(s));}
const decoy=hint(cat.short[0].initial,{solution:[{type:'draw'}],maxNodes:0});ok(!decoy?.guaranteed);same(cardName(0),'♠A');same(cardName(51),'♦K');console.log(JSON.stringify({assertions:tests,catalogEntries:200,status:'pass'}));
