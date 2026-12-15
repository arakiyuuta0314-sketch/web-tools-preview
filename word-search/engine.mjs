export const dirs=[[0,1],[1,0],[1,1],[1,-1],[-1,0],[0,-1],[-1,-1],[-1,1]];
export function line(a,b,n){
 if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<0||a>=n*n||b>=n*n)return [];
 const r=Math.floor(a/n),c=a%n,dr=Math.floor(b/n)-r,dc=b%n-c;
 if(dr&&dc&&Math.abs(dr)!==Math.abs(dc))return [];
 return Array.from({length:Math.max(Math.abs(dr),Math.abs(dc))+1},(_,i)=>(r+i*Math.sign(dr))*n+c+i*Math.sign(dc));
}
export function targetAt(p,a,b){const q=line(a,b,p.size);return p.targets.find(t=>t.cells.length===q.length&&(t.cells.every((v,i)=>v===q[i])||t.cells.every((v,i)=>v===q[q.length-1-i])))||null}
export function snap(a,row,col,n){
 const ar=Math.floor(a/n),ac=a%n,dy=row-ar,dx=col-ac;
 let best=null,dist=Infinity;
 for(const [r,c] of dirs){const k=Math.max(0,Math.round((dy*r+dx*c)/(r*r+c*c))),y=ar+k*r,x=ac+k*c;if(y<0||y>=n||x<0||x>=n)continue;const d=Math.hypot(y-row,x-col);if(d<dist){best=y*n+x;dist=d}}
 return dist<=0.64?best:null;
}
export function validate(p){
 if(!Number.isInteger(p.size)||p.grid.length!==p.size*p.size||!p.targets.length)return false;
 const words=new Set();
 for(const t of p.targets){if(words.has(t.text)||t.cells.map(i=>p.grid[i]).join('')!==t.text||targetAt(p,t.cells[0],t.cells.at(-1))!==t)return false;words.add(t.text)}
 return true;
}
export function sanitizedFound(p,found){return Array.isArray(found)?[...new Set(found)].filter(id=>p.targets.some(t=>t.id===id)):[]}
