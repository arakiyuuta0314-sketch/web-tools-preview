const profiles = {
  place: {duration:360, notes:[262,523,784], gap:.031, tail:.13, volume:.026, buzz:12},
  single: {duration:640, notes:[392,587,988,784], gap:.046, tail:.16, volume:.034, buzz:[15,20,12]},
  multi: {duration:760, notes:[330,494,740,988,1175], gap:.053, tail:.19, volume:.037, buzz:[25,25,18]},
  'combo-2': {duration:760, notes:[349,523,698,1047,1319], gap:.050, tail:.19, volume:.037, buzz:[24,22,15]},
  'combo-3': {duration:800, notes:[330,494,659,988,1175,1480], gap:.050, tail:.20, volume:.039, buzz:[28,24,18]},
  'combo-5': {duration:840, notes:[294,440,587,880,1175,1479,1760], gap:.052, tail:.21, volume:.041, buzz:[32,26,20]},
  'all-clear': {duration:1840, notes:[262,392,523,659,784,1047,1319,1568,1047], gap:.115, tail:.35, volume:.041, buzz:[45,42,30,48,24]}
};

export function feedbackFor({allClear,lines,combo}) {
  const tier=allClear?'all-clear':!lines?'place':lines>1?'multi':combo>=5?'combo-5':
    combo>=3?'combo-3':combo===2?'combo-2':'single';
  const profile=profiles[tier];
  const pitch=2**(Math.min(6,Math.max(0,combo-1))/12);
  return {...profile,tier,notes:profile.notes.map(note=>Math.round(note*pitch))};
}

const cellArea=(i,size)=>(Math.floor(i/size)+1)+' / '+(i%size+1);
const chargeTime=35;

// Charge builds before the sweep reaches each jewel.
// Both heads light an intersection, but the first arrival breaks the jewel.
export function clearSweep({rows,cols},size=8) {
  const schedule=new Map();
  const intersections=new Map();
  const beams=[...rows.map(index=>({axis:'row',index})),...cols.map(index=>({axis:'column',index}))];
  beams.forEach((beam,n)=>{
    beam.delay=chargeTime+Math.min(n*10,40);
    for(let step=0;step<size;step++) {
      const cell=beam.axis==='row'?beam.index*size+step:step*size+beam.index;
      const lag=beam.delay+Math.round((step+.5)*20);
      const first=schedule.get(cell);
      if(first!==undefined) intersections.set(cell,Math.max(first,lag));
      schedule.set(cell,Math.min(lag,first??Infinity));
    }
  });
  return {beams,schedule,intersections};
}

const shardShapes=[
  'polygon(0 0,100% 24%,39% 100%)',
  'polygon(26% 0,100% 35%,66% 100%,0 60%)',
  'polygon(0 17%,100% 0,78% 100%,41% 59%)',
  'polygon(55% 0,100% 67%,26% 100%,0 49%)'
];
const particleLimit=96;
const densities={single:4,multi:5,'combo-2':5,'combo-3':6,'combo-5':8,'all-clear':8};

export function mountCrystalEffects(root,settings,el,size=8,{compactAllClear=false}={}) {
  const placement=el('div','effect-grid placement-effects');
  const clear=el('div','effect-grid clear-effects');
  root.append(placement,clear);
  const document=root.ownerDocument;
  const preference=document.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
  const charges=new Map();
  let impactTimer, clearTimer, clearUntil=0;

  function clearOverlay() {
    clear.replaceChildren();
    charges.clear();
    clearUntil=0;
  }

  function reset() {
    clearTimeout(impactTimer);
    clearTimeout(clearTimer);
    placement.replaceChildren();
    clearOverlay();
  }
  const onPreference = ()=>{if(preference.matches) reset();};
  preference.addEventListener('change',onPreference);

  function dispose() {
    reset();
    preference.removeEventListener('change',onPreference);
    placement.remove();
    clear.remove();
  }

  function show(result,profile,color) {
    if(document.hidden||settings.motion===false||preference.matches) { reset(); return 0; }
    const compact=compactAllClear&&result.allClear;
    clearTimeout(impactTimer);
    placement.replaceChildren();
    for(const i of result.cells) {
      const charge=charges.get(i);
      if(charge) charge.hidden=true;
      const impact=el('i','impact c'+color);
      impact.style.gridArea=cellArea(i,size);
      placement.append(impact);
    }
    impactTimer=setTimeout(()=>placement.replaceChildren(),profiles.place.duration);
    if(!result.lines) {
      if(compact) {
        clearTimeout(clearTimer);
        clearOverlay();
        return result.cells.length ? profiles.place.duration : 0;
      }
      return Math.max(profile.duration,clearUntil-performance.now());
    }

    clearTimeout(clearTimer);
    clearOverlay();
    clear.dataset.tier=profile.tier;
    clear.style.setProperty('--effect-time',profile.duration+'ms');
    const {beams,schedule,intersections}=clearSweep(result,size);
    clear.append(el('i','rim-wave'));
    for(const {axis,index,delay} of beams) {
      const beam=el('i','beam '+axis);
      beam.style.gridArea=axis==='row'?(index+1)+' / 1 / span 1 / -1':'1 / '+(index+1)+' / -1 / span 1';
      beam.style.setProperty('--lag',delay+'ms');
      clear.append(beam);
    }

    const count=result.cleared.length;
    const density=densities[profile.tier];
    const stars=result.allClear&&!compact?24:0;
    const budget=Math.min(particleLimit-stars,count*density);
    result.cleared.forEach(({i,color},index)=>{
      const group=el('span','breaking c'+color);
      group.style.gridArea=cellArea(i,size);
      const lag=schedule.get(i);
      group.style.setProperty('--lag',lag+'ms');
      const charge=el('span','charge');
      charge.style.setProperty('--charge',Math.min(lag,165)+'ms');
      charge.append(el('i','gem'),el('i','crack'));
      charges.set(i,charge);
      group.append(charge);
      if(intersections.has(i)) {
        group.className+=' intersection';
        group.style.setProperty('--cross-lag',intersections.get(i)+'ms');
      }
      const amount=Math.floor((index+1)*budget/count)-Math.floor(index*budget/count);
      for(let n=0;n<amount;n++) {
        const dust=n===amount-1&&amount>=3;
        const fragment=el('i',dust?'sparkle':'fragment');
        const angle=i*2.4+n*2.4;
        const distance=24+(i*7+n*13)%32+(density-4)*6;
        fragment.style.setProperty('--dx',Math.round(Math.cos(angle)*distance)+'px');
        fragment.style.setProperty('--dy',Math.round(Math.sin(angle)*distance)+'px');
        fragment.style.setProperty('--turn',((i+n)%2?1:-1)*(95+n*53)+'deg');
        fragment.style.setProperty('--shape',shardShapes[(i+n)%shardShapes.length]);
        fragment.style.setProperty('--size',(34+(i*3+n*11)%33)+'%');
        group.append(fragment);
      }
      clear.append(group);
    });

    if(stars) {
      clear.append(el('i','starburst'),el('i','nova'),el('i','nova echo'),el('i','nova overtone'));
      for(let n=0;n<stars;n++) {
        const star=el('i','starlight');
        const angle=Math.PI+n*2.4, radius=27+(n*13)%22;
        star.style.left=(50+Math.cos(angle)*radius)+'%';
        star.style.top=(47+(n<16?-Math.abs(Math.sin(angle)):Math.abs(Math.sin(angle)))*radius*.82)+'%';
        star.style.setProperty('--lag',(380+n*29)+'ms');
        star.style.setProperty('--size',(8+n*7%12)+'px');
        clear.append(star);
      }
    }

    if(!compact) {
      const text=el('div','burst '+profile.tier);
      if(result.allClear) text.append(el('strong','','全消し！'));
      else if(result.combo>1&&result.lines===1) text.append(el('strong','combo-count',String(result.combo)),el('span','combo-label','COMBO'));
      else text.append(el('strong','',result.lines+' ライン'));
      if(settings.score!==false) text.append(el('small','score-gain','+'+result.points.toLocaleString()+' 点'));
      clear.append(text);
    }
    let duration=profile.duration;
    if(compact) {
      const animations=[...clear.getAnimations({subtree:true}),...placement.getAnimations({subtree:true})];
      const start=document.timeline.currentTime;
      // Start the CSS animations on the same timeline tick as their cleanup timer.
      for(const animation of animations) animation.startTime=start;
      duration=Math.max(0,...animations.map(animation=>animation.effect.getComputedTiming().endTime));
    }
    clearUntil=performance.now()+duration;
    clearTimer=setTimeout(clearOverlay,duration);
    return duration;
  }
  return {show,reset,dispose};
}
