/* View-only motion controller. All rules and scoring remain in MergePuzzle. */
const Swipe=(()=>{
  const duration=Object.freeze({slide:165,merge:185,spawn:115,hold:340});
  const colors=['','#d5eee1','#a8e4dc','#ffd693','#ffb58f','#eab0c2','#b4c8f6','#c6b5ed','#9cdce9','#e7df93','#ffc974','#ffd77c'];
  const glyph={left:'←',right:'→',up:'↑',down:'↓'}, ja={left:'左',right:'右',up:'上',down:'下'};
  let busy=false,stamp=0,contact=null,stage=null,hintTimer=0,demoTimer=0;
  const motion=()=>pref.fx&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
  function plan(b,d){
    const n=Math.sqrt(b.length), tracks=[],groups=[];
    for(let lane=0;lane<n;lane++){
      const order=Array.from({length:n},(_,k)=> d==='left'?lane*n+k:d==='right'?lane*n+n-1-k:d==='up'?k*n+lane:(n-1-k)*n+lane);
      let src=order.filter(i=>b[i]!==0);
      for(let i=0,k=0;i<src.length;k++){
        const from=[src[i++]];if(i<src.length&&b[src[i]]===b[from[0]])from.push(src[i++]);
        const to=order[k];groups.push({from,to,v:b[from[0]]*from.length});
        for(const at of from)tracks.push({at,to,v:b[at],merge:from.length===2});
      }
    }
    return {tracks,groups,changed:tracks.some(t=>t.at!==t.to)};
  }
  function badge(v){const tag=document.createElement('b');tag.className='swTile'+(v>=1000?' big':'');tag.textContent=v;tag.style.setProperty('--fill',colors[Math.log2(v)]||'#f5c778');return tag}
  function hint(t){const m=document.querySelector('.msg');if(m)m.textContent=t}
  function drop(){if(!stage)return;stage.layer.remove();stage.board.classList.remove('swMask');delete stage.board.dataset.dir;delete stage.board.dataset.phase;delete stage.board.dataset.ready;stage=null}
  function stopCoach(){clearTimeout(demoTimer);if(stage?.mode==='coach')drop()}
  function reset(){stamp++;clearTimeout(hintTimer);stopCoach();drop();contact=null;busy=false}
  function make(board,b,dir,mode){
    drop();const cells=[...board.querySelectorAll(':scope > .cell')],base=board.getBoundingClientRect(),rect=cells.map(c=>{const q=c.getBoundingClientRect();return {x:q.left-base.left-board.clientLeft,y:q.top-base.top-board.clientTop,w:q.width,h:q.height}});
    const data=plan(b,dir),layer=document.createElement('div');layer.className='swLayer';layer.setAttribute('aria-hidden','true');board.append(layer);
    function put(el,i){const p=rect[i];Object.assign(el.style,{left:p.x+'px',top:p.y+'px',width:p.w+'px',height:p.h+'px'});layer.append(el);return el}
    const points=data.groups.map(g=>{if(!g.from.some(a=>a!==g.to))return null;const el=document.createElement('span');el.className='swPoint';el.textContent=g.from.length===2?g.v:glyph[dir];return put(el,g.to)}).filter(Boolean);
    const actors=data.tracks.map(t=>{let el=put(badge(t.v),t.at);el.dataset.from=t.at;el.dataset.to=t.to;let dx=rect[t.to].x-rect[t.at].x,dy=rect[t.to].y-rect[t.at].y;el.style.setProperty('--dx',dx+'px');el.style.setProperty('--dy',dy+'px');return {el,dx,dy}});
    const arrow=document.createElement('i');arrow.className='swArrow';arrow.textContent=glyph[dir];layer.append(arrow);
    board.classList.add('swMask');board.dataset.dir=dir;board.dataset.phase=mode;
    stage={board,layer,mode,dir,data,actors,points,put,arrow};return stage;
  }
  function pose(s,f){for(const a of s.actors)a.el.style.transform='translate('+a.dx*f+'px,'+a.dy*f+'px)'}
  function coach(board,b,dir,failed=false){
    stopCoach();let s=make(board,b,dir,'coach');s.board.dataset.phase='coach';s.layer.classList.add(motion()?'swDemo':'swStill');if(failed)s.layer.classList.add('swRetry');
    // Rehearsal actors never mutate live board or spend a move.
    if(!motion())pose(s,.19);
  }
  function attach(board,showCoach){
    const b=r.board;
    const suggest=()=>r.mode==='tutorial'?'left':['left','up','right','down'].find(d=>E.slide(r.board,d).changed)||'left';
    function prompt(t){note=t;hint(t);coach(board,r.board,suggest(),true);clearTimeout(hintTimer);hintTimer=setTimeout(()=>{if(stage?.board===board&&stage.mode==='coach'&&!showCoach)drop()},1750)}
    if(showCoach){const d=suggest();hint(glyph[d]+' 盤面全体を'+ja[d]+'へひと払い。');coach(board,b,d)}
    function point(e){const dx=e.clientX-contact.x,dy=e.clientY-contact.y;return {d:Math.abs(dx)>=Math.abs(dy)?dx<0?'left':'right':dy<0?'up':'down',len:Math.max(Math.abs(dx),Math.abs(dy))}}
    function track(e){if(!contact||e.pointerId!==contact.id)return;const {d,len}=point(e);if(len<5){if(stage?.mode==='drag')drop();hint(note);return}
      const s=stage?.dir===d&&stage.mode==='drag'?stage:make(board,b,d,'drag');
      board.dataset.ready=len>=18?'yes':'no';pose(s,Math.min(.50,.06+len/(board.clientWidth*.95)));
      const next=s.data.changed?(len>=18?'離すと確定':'もう少しスワイプ'):'この方向には動けません';
      const txt=glyph[d]+' '+next;if(document.querySelector('.msg').textContent!==txt)hint(txt);
    }
    board.onpointerdown=e=>{if(busy||contact||overlay||r.end||!e.isPrimary||e.button!==0)return;const skippedGoal=GoalGuide.skip();clearHint();stopCoach();clearTimeout(hintTimer);contact={skippedGoal,id:e.pointerId,x:e.clientX,y:e.clientY};board.setPointerCapture(e.pointerId);hint(note)};
    board.onpointermove=track;
    board.onpointerup=e=>{if(!contact||e.pointerId!==contact.id)return;const {d,len}=point(e),skippedGoal=contact.skippedGoal;contact=null;delete board.dataset.ready;if(skippedGoal&&len<18){drop();if(showCoach)coach(board,b,suggest());hint(note);return}if(len<18){drop();prompt('盤面全体をひと払い。');return}if(!E.slide(b,d).changed){drop();prompt(ja[d]+'には動けません。別の方向へひと払い。');return}move(d)};
    board.onpointercancel=board.onlostpointercapture=e=>{if(!contact||contact.id!==e.pointerId)return;contact=null;drop();delete board.dataset.ready;prompt('操作を取り消しました。盤面をひと払い。')};
  }
  function lockControls(){document.querySelectorAll('section.play button').forEach(el=>{el.disabled=true})}
  async function run(old,dir,q,spawn,end){
    const id=++stamp, wait=ms=>new Promise(res=>setTimeout(res,ms)),achievement=note;let commentary='';busy=true;contact=null;stopCoach();clearTimeout(hintTimer);
    const board=document.querySelector('#board'),s=stage?.mode==='drag'&&stage.dir===dir?stage:make(board,old,dir,'slide');
    lockControls();const fx=motion();s.mode='slide';board.dataset.phase='slide';delete board.dataset.ready;s.points.forEach(el=>el.remove());s.arrow.remove();
    s.actors.forEach(a=>{a.el.style.transition=fx?'transform '+duration.slide+'ms cubic-bezier(.22,.7,.24,1)':'none'});void s.layer.offsetWidth;pose(s,1);hint('');
    await wait(fx?duration.slide:0);if(id!==stamp)return;
    // Commit the HUD at the same visual moment as the merge commentary.
    const hud=document.querySelector('.goal');
    if(hud){const values=hud.querySelectorAll('span b'),challenge=st();if(challenge){values[1].textContent=challenge.maxMoves-r.moves}else{values[0].textContent=[128,256,512,1024,2048].find(x=>x>Math.max(E.maxTile(r.board),r.peak))||'自己記録';values[1].textContent=r.score}}

    s.actors.forEach(a=>a.el.remove());
    for(const g of s.data.groups){const el=s.put(badge(g.v),g.to);if(g.from.length===2){el.classList.add('swMerged');el.dataset.merged=g.to;el.setAttribute('data-label','合体')}}
    if(q.merges){board.dataset.phase='merge';const merges=s.data.groups.filter(g=>g.from.length===2);commentary=merges.length===1?'合体！ '+merges[0].v/2+'＋'+merges[0].v/2+'＝'+merges[0].v:'合体！ '+merges.length+'組の数字が重なりました。';hint(commentary);await wait(fx?duration.merge:80);if(id!==stamp)return}
    if(spawn&&spawn.index>=0){board.dataset.phase='spawn';const el=s.put(badge(spawn.value),spawn.index);el.classList.add('swBorn');el.dataset.spawn=spawn.index;el.setAttribute('data-label','新');await wait(fx?duration.spawn:100);if(id!==stamp)return}
    moveMarks=s.data.groups.filter(g=>g.from.length===2).map(g=>({index:g.to,kind:'merge'}));if(spawn&&spawn.index>=0)moveMarks.push({index:spawn.index,kind:'new'});note=end==='win'?'✦ 目標達成！':achievement||commentary;drop();play();if(end){busy=true;lockControls();const finalBoard=document.querySelector('#board');finalBoard.dataset.phase='hold';
 if(end==='win'&&fx){const target=st(),idx=target.targetIndex??r.board.findIndex(v=>v===target.target);finalBoard.querySelectorAll('.cell')[idx]?.classList.add('routeArrivalCell');const mark=document.createElement('b');mark.className='routeArrival';
 const row=Math.floor(idx/target.size);
 mark.style.setProperty('--stampY',row<target.size/2?'76%':'24%');mark.setAttribute('aria-hidden','true');mark.innerHTML=(target.targetIndex==null?'完成！':'到着！')+' '+target.target+'<small>タップで結果へ</small>';finalBoard.append(mark);await Promise.race([wait(680),new Promise(resolve=>finalBoard.addEventListener('click',resolve,{once:true}))]);}
 else await wait(fx?duration.hold:60);
 if(id!==stamp)return;busy=false;result()
 }else busy=false;
  }
  return {attach,run,reset,plan,duration,get busy(){return busy}};
})();
