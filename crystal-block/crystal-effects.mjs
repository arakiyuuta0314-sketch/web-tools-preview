const profiles = {
  place: {duration:290, notes:[330,660], gap:.025, tail:.13, volume:.026, buzz:12},
  single: {duration:850, notes:[523,784,1047], gap:.067, tail:.21, volume:.035, buzz:[23,30,12]},
  multi: {duration:940, notes:[392,587,784,1175], gap:.072, tail:.23, volume:.042, buzz:[32,32,22]},
  combo: {duration:1020, notes:[440,659,880,1109,1319], gap:.065, tail:.22, volume:.043, buzz:[35,28,23,32,15]},
  'all-clear': {duration:1680, notes:[392,523,659,784,1047,1319,1568], gap:.105, tail:.34, volume:.042, buzz:[45,42,30,48,24]}
};

export function feedbackFor({allClear,lines,combo}) {
  const tier=allClear?'all-clear':combo>=3?'combo':lines>1?'multi':lines?'single':'place';
  const profile=profiles[tier];
  const pitch=2**(Math.min(6,Math.max(0,combo-1))/12);
  return {...profile,tier,notes:profile.notes.map(note=>Math.round(note*pitch))};
}

const cellArea=i=>((i>>3)+1)+' / '+(i%8+1);

// The beam head crosses the board in 360ms. At an intersection the first
// arriving beam owns the fracture, while both sweeps remain visible.
export function clearSweep({rows,cols}) {
  const schedule=new Map();
  const beams=[...rows.map(index=>({axis:'row',index})),...cols.map(index=>({axis:'column',index}))];
  beams.forEach((beam,n)=>{
    beam.delay=Math.min(n*24,96);
    for(let step=0;step<8;step++) {
      const cell=beam.axis==='row'?beam.index*8+step:step*8+beam.index;
      const lag=beam.delay+Math.round((step+.5)*45);
      schedule.set(cell,Math.min(lag,schedule.get(cell)??Infinity));
    }
  });
  return {beams,schedule};
}

const shardShapes=[
  'polygon(0 0,100% 24%,39% 100%)',
  'polygon(26% 0,100% 35%,66% 100%,0 60%)',
  'polygon(0 17%,100% 0,78% 100%,41% 59%)',
  'polygon(55% 0,100% 67%,26% 100%,0 49%)'
];
const particleLimit=96;

export function mountCrystalEffects(root,settings,el) {
  const placement=el('div','effect-grid');
  const clear=el('div','effect-grid');
  root.append(placement,clear);
  const document=root.ownerDocument;
  const preference=document.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
  let impactTimer, clearTimer, clearUntil=0;

  function reset() {
    clearTimeout(impactTimer);
    clearTimeout(clearTimer);
    placement.replaceChildren();
    clear.replaceChildren();
    clearUntil=0;
  }
  preference.addEventListener('change',()=>{if(preference.matches) reset();});

  function show(result,profile,color) {
    if(document.hidden||settings.motion===false||preference.matches) { reset(); return 0; }
    clearTimeout(impactTimer);
    placement.replaceChildren();
    for(const i of result.cells) {
      const impact=el('i','impact gem c'+color);
      impact.style.gridArea=cellArea(i);
      placement.append(impact);
    }
    impactTimer=setTimeout(()=>placement.replaceChildren(),profiles.place.duration);
    if(!result.lines) return Math.max(profile.duration,clearUntil-performance.now());

    clearTimeout(clearTimer);
    clear.replaceChildren();
    clear.dataset.tier=profile.tier;
    clear.style.setProperty('--effect-time',profile.duration+'ms');
    const {beams,schedule}=clearSweep(result);
    for(const {axis,index,delay} of beams) {
      const beam=el('i','beam '+axis);
      beam.style.gridArea=axis==='row'?(index+1)+' / 1 / span 1 / -1':'1 / '+(index+1)+' / -1 / span 1';
      beam.style.setProperty('--lag',delay+'ms');
      clear.append(beam);
    }

    const count=result.cleared.length;
    // Spend the budget evenly across the board, including dense clears.
    const density={single:4,multi:5,combo:6,'all-clear':6}[profile.tier];
    const stars=result.allClear?16:0;
    const budget=Math.min(particleLimit-stars,count*density);
    result.cleared.forEach(({i,color},index)=>{
      const group=el('span','breaking c'+color);
      group.style.gridArea=cellArea(i);
      group.style.setProperty('--lag',schedule.get(i)+'ms');
      group.append(el('i','gem flash'));
      const amount=Math.floor((index+1)*budget/count)-Math.floor(index*budget/count);
      for(let n=0;n<amount;n++) {
        const sparkle=n===amount-1&&amount>1;
        const fragment=el('i',sparkle?'sparkle':'fragment');
        const angle=i*2.4+n*2.4;
        const distance=14+(i*7+n*13)%23+(density-4)*5;
        fragment.style.setProperty('--dx',Math.round(Math.cos(angle)*distance)+'px');
        fragment.style.setProperty('--dy',Math.round(Math.sin(angle)*distance)+'px');
        fragment.style.setProperty('--turn',((i+n)%2?1:-1)*(65+n*41)+'deg');
        fragment.style.setProperty('--shape',shardShapes[(i+n)%shardShapes.length]);
        fragment.style.setProperty('--size',(22+(i*3+n*11)%24)+'%');
        group.append(fragment);
      }
      clear.append(group);
    });

    if(result.allClear) {
      clear.append(el('i','nova'),el('i','nova echo'));
      for(let n=0;n<stars;n++) {
        const star=el('i','starlight');
        const angle=n*2.4, radius=22+(n*13)%24;
        star.style.left=(50+Math.cos(angle)*radius)+'%';
        star.style.top=(50+Math.sin(angle)*radius)+'%';
        star.style.setProperty('--lag',(360+n*28)+'ms');
        clear.append(star);
      }
    }

    const title=result.allClear?'全消し':result.lines+' ライン';
    const text=el('div','burst '+profile.tier);
    text.append(el('strong','',title));
    const detail=(result.combo>1?result.combo+' コンボ · ':'')+'+'+result.points+' 点';
    text.append(el('small','',detail));
    clear.append(text);
    clearUntil=performance.now()+profile.duration;
    clearTimer=setTimeout(()=>{
      clear.replaceChildren();
      clearUntil=0;
    },profile.duration);
    return profile.duration;
  }
  return {show,reset};
}
