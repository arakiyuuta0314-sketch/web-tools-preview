const range = n => Array.from({length:n}, (_,i) => i);
export const row = (i,n) => Math.floor(i/n);
export const column = (i,n) => i%n;
export function touches(a,b,n) {
  return Math.abs(row(a,n)-row(b,n))<=1 && Math.abs(column(a,n)-column(b,n))<=1;
}
export function conflicts(a,b,{n,regions}) {
  return row(a,n)===row(b,n) || column(a,n)===column(b,n) ||
    regions[a]===regions[b] || touches(a,b,n);
}
function neighbors(i,n) {
  return [i-n,i+n,...(i%n?[i-1]:[]),...(i%n<n-1?[i+1]:[])].filter(j=>j>=0&&j<n*n);
}
function random(seed) {
  let state=seed>>>0;
  return n=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return Math.floor(state/4294967296*n);
  };
}
export function generate(n,seed) {
  const pick=random(seed), columns=range(n), anchors=[];
  function place() {
    if(anchors.length===n) return true;
    const choices=columns.filter(c=>!anchors.some(i=>i%n===c) &&
      (!anchors.length || Math.abs(anchors.at(-1)%n-c)>1));
    while(choices.length) {
      anchors.push(anchors.length*n+choices.splice(pick(choices.length),1)[0]);
      if(place()) return true;
      anchors.pop();
    }
    return false;
  }
  if(![6,7,8].includes(n)||!place()) throw new RangeError('Unsupported board');
  const regions=Array(n*n).fill(-1);
  anchors.forEach((i,k)=>regions[i]=k);
  const cells=range(n*n);
  for(let remaining=n*n-n;remaining;remaining--) {
    const frontier=[];
    for(const i of cells) if(regions[i]===-1) {
      for(const k of new Set(neighbors(i,n).map(j=>regions[j]))) if(k!==-1) frontier.push([i,k]);
    }
    const [i,k]=frontier[pick(frontier.length)];
    regions[i]=k;
  }
  return {n,seed,regions};
}
export function connected({n,regions}) {
  if(regions.length!==n*n || regions.some(k=>!Number.isInteger(k)||k<0||k>=n)) return false;
  return range(n).every(k=>{
    const first=regions.indexOf(k);
    if(first<0) return false;
    const seen=new Set([first]);
    for(const i of seen) for(const j of neighbors(i,n)) if(regions[j]===k) seen.add(j);
    return seen.size===regions.filter(r=>r===k).length;
  });
}
// Independent row-permutation search. Stops after the second witness.
export function prove({n,regions}) {
  let count=0, solution, nodes=0;
  const path=[];
  function visit(r,columns,areas,previous) {
    nodes++;
    if(r===n) {
      count++;
      solution ??= [...path];
      return;
    }
    for(let c=0;c<n&&count<2;c++) {
      const i=r*n+c, colBit=1<<c, areaBit=1<<regions[i];
      if((columns&colBit)||(areas&areaBit)||Math.abs(previous-c)<=1) continue;
      path.push(i);
      visit(r+1,columns|colBit,areas|areaBit,c);
      path.pop();
    }
  }
  visit(0,0,0,-2);
  return {count,solution,nodes};
}
export const techniques={single:'単一候補',locked:'行・列とエリアの交差',cover:'候補の共通除外',hall:'候補の集合'};
export function solve(puzzle,{found=[],misses=[]}={}) {
  const {n,regions}=puzzle, cells=range(n*n), fixed=new Set(found);
  const types=[i=>row(i,n),i=>column(i,n),i=>regions[i]];
  const houses=types.map((type,t)=>range(n).map(k=>({t,k,cells:cells.filter(i=>type(i)===k)})));
  const all=houses.flat();
  const available=new Set(cells.filter(i=>!misses.includes(i)&&
    !found.some(j=>conflicts(i,j,puzzle))));
  const trace=[];
  function step() {
    const open=all.filter(h=>!h.cells.some(i=>fixed.has(i)))
      .map(h=>({...h, options:h.cells.filter(i=>available.has(i))}));
    if(open.some(h=>!h.options.length)) return null;
    for(const h of open) if(h.options.length===1) {
      const [place]=h.options;
      return {kind:'single',houses:[h],focus:h.cells,place,
        remove:[...available].filter(i=>i!==place&&conflicts(place,i,puzzle))};
    }
    for(const h of open) for(const other of open) {
      if(h.t===other.t || !h.options.every(i=>other.cells.includes(i))) continue;
      const remove=other.options.filter(i=>!h.options.includes(i));
      if(remove.length) return {kind:'locked',houses:[h,other],focus:h.options,remove};
    }
    for(const h of open) {
      const remove=[...available].filter(i=>!h.options.includes(i)&&
        h.options.every(j=>conflicts(i,j,puzzle)));
      if(remove.length) return {kind:'cover',houses:[h],focus:h.options,remove};
    }
    for(let t=0;t<3;t++) for(let u=0;u<3;u++) {
      if(t===u) continue;
      const source=open.filter(h=>h.t===t), target=open.filter(h=>h.t===u);
      // Two or three disjoint source houses reserve the same number of target houses.
      for(let a=0;a<source.length;a++) for(let b=a+1;b<source.length;b++) {
        for(let c=b;c<source.length;c++) {
          const group=c===b?[source[a],source[b]]:[source[a],source[b],source[c]];
          const focus=group.flatMap(h=>h.options);
          const keys=new Set(focus.map(types[u]));
          if(keys.size!==group.length) continue;
          const used=target.filter(h=>keys.has(h.k));
          const remove=used.flatMap(h=>h.options).filter(i=>!focus.includes(i));
          if(remove.length) return {kind:'hall',houses:[...group,...used],focus,remove,split:group.length};
        }
      }
    }
    return null;
  }
  while(fixed.size<n) {
    const next=step();
    if(!next) break;
    trace.push(next);
    next.remove.forEach(i=>available.delete(i));
    if(next.place!==undefined) {
      fixed.add(next.place);
      available.delete(next.place);
    }
  }
  return {complete:fixed.size===n, trace, found:[...fixed]};
}
export function classify(trace) {
  if(trace.some(s=>s.kind==='hall') || trace.length>=17) return 3;
  if(trace.some(s=>s.kind==='cover') || trace.length>=11) return 2;
  return 1;
}
