// Adapted APP-016's angular shards, delayed arcs, fracture mask and reflected glints.
export const DIG_MS=1050, MISS_MS=620, CLEAR_MS=2800;
export const CLEAR_STEP_MS=110;
const active=new Set();
function track(duration,remove) {
  const stop=()=>{
    clearTimeout(timer);
    active.delete(stop);
    remove();
  };
  const timer=setTimeout(stop,duration);
  active.add(stop);
}
export function cancelEffects() {
  for(const stop of active) stop();
}

const shapes=['polygon(0 0,100% 24%,39% 100%)','polygon(26% 0,100% 35%,66% 100%,0 60%)',
  'polygon(0 17%,100% 0,78% 100%,41% 59%)','polygon(55% 0,100% 67%,26% 100%,0 49%)'];
function effect(parent,cls) {
  const node=document.createElement('i');
  node.className=cls;
  node.setAttribute('aria-hidden','true');
  parent.append(node);
  return node;
}
export function excavate(tile,outcome) {
  const success=outcome==='diamond';
  const burst=effect(tile,'dig-effect '+(success?'strike':'misfire'));
  effect(burst,success?'crack':'bomb');
  for(let i=0;i<(success?14:12);i++) {
    const part=effect(burst,success?(i<7?'shard':'crystal'):'dust');
    const angle=i*2.4, radius=15+i*2;
    part.style.setProperty('--dx',Math.cos(angle)*radius+'px');
    part.style.setProperty('--dy',Math.sin(angle)*radius+'px');
    part.style.setProperty('--turn',i*56+'deg');
    part.style.setProperty('--shape',shapes[i%shapes.length]);
    if(success) part.style.setProperty('--lag',(i<7?90+i*9:235+(i-7)*36)+'ms');
  }
  if(success) {
    effect(burst,'dig-ring');
    for(const [i,[x,y]] of [[26,36],[55,28],[69,44]].entries()) {
      const glint=effect(burst,'glint');
      glint.style.setProperty('--x',x+'%');
      glint.style.setProperty('--y',y+'%');
      glint.style.setProperty('--lag',330+i*148+'ms');
    }
  }
  track(success?DIG_MS:MISS_MS,()=>burst.remove());
}
export function celebrate(board,found,tiles) {
  const nodes=[];
  const rows=setTimeout(()=>{
    [...found].sort((a,b)=>a-b).forEach((i,index)=>{
      const pulse=effect(tiles[i],'victory-pulse');
      pulse.style.setProperty('--lag',index*CLEAR_STEP_MS+'ms');
      effect(pulse,'glint');
      nodes.push(pulse);
    });
    const halo=effect(board,'clear-halo');
    const haloDelay=Math.max(990,(found.length-1)*CLEAR_STEP_MS+400);
    halo.style.setProperty('--lag',haloDelay+'ms');
    nodes.push(halo);
    for(let i=0;i<16;i++) {
      const side=Math.floor(i/4), along=12+(i%4)*25;
      const x=[along,99,100-along,1][side], y=[1,along,99,100-along][side];
      const star=effect(halo,'glint clear-star');
      star.style.setProperty('--x',x+'%');
      star.style.setProperty('--y',y+'%');
      star.style.setProperty('--dx',(50-x)*.36+'px');
      star.style.setProperty('--dy',(50-y)*.36+'px');
      star.style.setProperty('--star-lag',(i%4)*33+Math.floor(i/4)*17+'ms');
    }
  },DIG_MS);
  track(CLEAR_MS,()=>{
    clearTimeout(rows);
    for(const node of nodes) node.remove();
  });
}
