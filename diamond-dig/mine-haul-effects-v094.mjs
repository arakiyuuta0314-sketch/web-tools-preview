// Adapted APP-016's angular shards, delayed arcs, fracture mask and reflected glints.
export const DIG_MS=1050, MISS_MS=620;
export const SOURCE_STEP_MS=115, SOURCE_GLINT_MS=300;
export const HAUL_STEP_MS=155, HAUL_FLIGHT_MS=700, HAUL_HOLD_MS=750;
export const haulStart=count=>DIG_MS+(count-1)*SOURCE_STEP_MS+SOURCE_GLINT_MS;
export const clearDuration=count=>haulStart(count)+(count-1)*HAUL_STEP_MS+HAUL_FLIGHT_MS+HAUL_HOLD_MS;
const pileSlots=[[33,33,-17],[51,24,9],[68,34,19],[23,52,-24],[76,55,21],[42,48,-8],[60,55,12],[48,69,-12]];
const active=new Set();
function track(remove,duration) {
  let timer;
  const stop=()=>{
    clearTimeout(timer);
    active.delete(stop);
    remove();
  };
  if(duration!==undefined) timer=setTimeout(stop,duration);
  active.add(stop);
  return stop;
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
  track(()=>burst.remove(),success?DIG_MS:MISS_MS);
}
function pileGem(pile,index) {
  const [x,y,turn]=pileSlots[index];
  const gem=effect(pile,'haul-gem');
  effect(gem,'diamond');
  gem.style.left=x+'%';
  gem.style.top=y+'%';
  gem.style.setProperty('--turn',turn+'deg');
  return gem;
}
function shine(pile) {
  for(const [index,[x,y,size]] of [[24,27,18],[69,18,23],[81,53,15]].entries()) {
    const star=effect(pile,'haul-star haul-shine-star');
    star.style.left=x+'%';
    star.style.top=y+'%';
    star.style.width=size+'%';
    star.style.animationDelay=index*85+'ms';
  }
}
function createPile() {
  const pile=document.createElement('span');
  pile.className='haul-pile';
  pile.setAttribute('aria-hidden','true');
  return pile;
}
export function resultPile(count) {
  const pile=createPile();
  pile.classList.add('haul-result');
  for(let i=0;i<count;i++) pileGem(pile,i);
  return pile;
}
export function collectHaul(board,found,tiles) {
  const order=[...found].sort((a,b)=>a-b);
  const sources=order.map(i=>tiles[i]?.querySelector('.diamond'));
  for(const source of sources) source?.classList.add('haul-tremble');
  const duration=clearDuration(sources.length);
  const start=haulStart(sources.length);
  const glints=effect(board,'haul-overlay haul-source-glints');
  const overlay=effect(board,'haul-overlay');
  const pile=createPile();
  overlay.append(pile);
  const counter=effect(overlay,'haul-count');
  const timers=[], flights=new Set();
  let arrived=0;
  const updateCount=()=>{ counter.textContent='回収 '+arrived+' / '+sources.length; };
  overlay.hidden=true;
  updateCount();
  track(()=>{
    for(const timer of timers) clearTimeout(timer);
    for(const flight of flights) flight.cancel();
    for(const source of sources) source?.classList.remove('haul-tremble','haul-departed');
    glints.remove();
    overlay.remove();
  },duration);
  sources.forEach((source,index)=>{
    let glint;
    const glintAt=DIG_MS+index*SOURCE_STEP_MS;
    timers.push(setTimeout(()=>{
      if(!source) return;
      const bounds=glints.getBoundingClientRect();
      source.classList.remove('haul-tremble');
      const diamond=source.getBoundingClientRect();
      glint=effect(glints,'haul-star haul-source-glint');
      glint.dataset.source=order[index];
      glint.style.left=diamond.left-bounds.left+diamond.width*.7+'px';
      glint.style.top=diamond.top-bounds.top+diamond.height*.27+'px';
      glint.style.width=diamond.width*.58+'px';
      glint.style.animationDuration=SOURCE_GLINT_MS+'ms';
    },glintAt));
    timers.push(setTimeout(()=>glint?.remove(),glintAt+SOURCE_GLINT_MS));
    const departAt=start+index*HAUL_STEP_MS;
    let gem, flight;
    timers.push(setTimeout(()=>{
      if(index===0) {
        glints.remove();
        overlay.hidden=false;
      }
      if(!source) return;
      const from=source.getBoundingClientRect();
      gem=pileGem(pile,index);
      gem.classList.add('haul-flight');
      const to=gem.getBoundingClientRect();
      // CSS translate centers the clone independently of the animated transform.
      const x=from.left+from.width/2-to.left-to.width/2;
      const y=from.top+from.height/2-to.top-to.height/2;
      const scale=from.width/to.width;
      flight=gem.animate([
        {transform:`translate(${x}px,${y}px) scale(${scale})`,easing:'ease-out'},
        {transform:`translate(${x*.92}px,${y*.92-12}px) rotate(-8deg) scale(${scale*1.1})`,
          offset:.24,easing:'cubic-bezier(.34,.05,.24,1)'},
        {transform:'rotate('+gem.style.getPropertyValue('--turn')+')'}
      ],{duration:HAUL_FLIGHT_MS,fill:'forwards'});
      flights.add(flight);
      source.classList.add('haul-departed');
    },departAt));
    timers.push(setTimeout(()=>{
      if(flight) {
        flight.cancel();
        flights.delete(flight);
      }
      gem??=pileGem(pile,index);
      gem.classList.remove('haul-flight');
      arrived++;
      updateCount();
      if(arrived===sources.length) {
        pile.classList.add('haul-finale');
        shine(pile);
      }
    },departAt+HAUL_FLIGHT_MS));
  });
  return duration;
}
