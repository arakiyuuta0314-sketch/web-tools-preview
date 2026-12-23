/* The goal is part of the board furniture, not a movable tile. */
const GoalGuide=(()=>{
  const flag='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 21V3m1 1c4-3 8 3 13 0v10c-5 3-9-3-13 0" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"/><path d="M7 5c3-2 7 2 11 .4V12c-4 2-8-2-11-.5z" fill="currentColor"/></svg>';
  const time=Object.freeze({show:1500,fly:340,land:190});
  let running=null;
  function skip(){if(!running)return false;const x=running;running=null;x.jobs.forEach(clearTimeout);x.token.remove();x.tgt.classList.remove('goalLanding');delete x.board.dataset.goalIntro;return true}
  function place(board,s){
    if(!s||s.targetIndex==null)return;
    const cell=board.querySelectorAll(':scope > .cell')[s.targetIndex],n=s.size;
    cell.dataset.goalValue=s.target;cell.setAttribute('aria-label','目標 '+s.target+'、現在 '+(r.board[s.targetIndex]||'空き'));
    const marker=document.createElement('span');marker.className='goalFrame';marker.dataset.goalIndex=s.targetIndex;marker.dataset.target=s.target;marker.setAttribute('aria-hidden','true');marker.style.gridColumn=(s.targetIndex%n+1)+' / span 1';marker.style.gridRow=(Math.floor(s.targetIndex/n)+1)+' / span 1';marker.innerHTML='<i class="goalPennant">'+flag+'</i>';board.append(marker);
  }
  function intro(board,s,remaining){
    skip();if(!s||!board)return;
    const tgt=s.targetIndex==null?document.querySelector('.goalValue'):board.querySelector('.goalFrame');if(!tgt)return;
    const token=document.createElement('div');token.className='goalToken';token.setAttribute('aria-hidden','true');const anywhere=s.targetIndex==null;
    token.innerHTML='<span class="goalTokenLabel">'+(anywhere?'':'<i>'+flag+'</i>')+(anywhere?'\u3069\u3053\u3067\u3082\u4f5c\u308b':'\u91d1\u306e\u65d7\u3078')+'</span><strong>'+s.target+'</strong><small class="goalTokenMoves">\u3042\u3068 <b>'+remaining+'</b> \u624b</small>';
    const a=board.getBoundingClientRect(),z=tgt.getBoundingClientRect(),cx=a.left+a.width/2,cy=a.top+a.height/2;token.style.left=cx+'px';token.style.top=cy+'px';token.style.setProperty('--gx',(z.left+z.width/2-cx)+'px');token.style.setProperty('--gy',(z.top+z.height/2-cy)+'px');
    token.style.setProperty('--gs',Math.min(.75,Math.max(.17,Math.min(z.width,z.height)/160))+'');document.body.append(token);
    const still=!pref.fx||matchMedia('(prefers-reduced-motion: reduce)').matches,jobs=[];running={board,tgt,token,jobs};board.dataset.goalIntro='show';token.dataset.kind=s.targetIndex==null?'any':'cell';token.dataset.phase='show';
    const later=(ms,fn)=>jobs.push(setTimeout(()=>{if(running?.token!==token)return;if(!board.isConnected){skip();return}fn()},ms));
    const landing=()=>{board.dataset.goalIntro='land';token.dataset.phase='land';tgt.classList.add('goalLanding')};
    if(still){later(time.show,landing);later(time.show+160,skip)}else{
      later(time.show,()=>{board.dataset.goalIntro='fly';token.dataset.phase='fly'});later(time.show+time.fly,landing);later(time.show+time.fly+time.land,skip)
    }
  }
  // App navigation and keyboard controls dismiss the cue without delaying the intended action.
  document.addEventListener('pointerdown',e=>{if(running&&!running.board.contains(e.target))skip()},true);
  document.addEventListener('click',e=>{if(running&&!running.board.contains(e.target))skip()},true);
  document.addEventListener('keydown',()=>skip(),true);window.addEventListener('resize',()=>skip());
  document.addEventListener('visibilitychange',()=>{if(document.hidden)skip()});
  return {place,intro,skip,time};
})();
