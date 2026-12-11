import {bank} from './bank.mjs?_previewAsset=1';
import {solve} from './engine.mjs?_previewAsset=1';

export const practicePuzzle=bank.find(p=>p.id==='mine-6-615');
export const practiceMark=1;
export const practiceMiss=10;
export const practiceSingle=s=>solve(practicePuzzle,{found:s.found,misses:s.misses}).trace[0];
const element=(tag,cls='',copy='')=>{
  const node=document.createElement(tag);
  node.className=cls;
  node.textContent=copy;
  return node;
};

export function createCoach() {
  const layer=element('div','coach-layer');
  const hole=element('div','coach-hole');
  const note=element('p','coach-note');
  hole.setAttribute('aria-hidden','true');
  note.id='tutorial-coach';
  note.setAttribute('role','status');
  layer.append(hole,note);
  layer.hidden=true;
  const scrollSpace=element('div');
  scrollSpace.setAttribute('aria-hidden','true');
  document.body.append(scrollSpace,layer);
  let target;

  function position(reveal=false) {
    if(!target) return;
    let rect=target.getBoundingClientRect();
    const controls=document.querySelector('.practice-game:not([hidden]) .mine-controls');
    const noteEdge=()=>Math.max(rect.bottom,controls?.getBoundingClientRect().bottom??0);
    const bottom=document.querySelector('#kit-banner').getBoundingClientRect().top;
    const overflow=noteEdge()+16+note.offsetHeight-bottom;
    if(reveal) {
      const adjustment=overflow>0?overflow:Math.min(0,rect.top-8);
      const desired=Math.max(0,Math.ceil(window.scrollY+adjustment));
      const available=document.documentElement.scrollHeight-innerHeight-scrollSpace.offsetHeight;
      scrollSpace.style.height=Math.max(0,desired-available)+'px';
      if(adjustment) window.scrollTo(0,desired);
      rect=target.getBoundingClientRect();
    }
    Object.assign(hole.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
    const half=note.offsetWidth/2;
    note.style.left=Math.max(half+8,Math.min(innerWidth-half-8,rect.left+rect.width/2))+'px';
    note.style.top=noteEdge()+8+'px';
  }
  function clear() {
    if(!target) return;
    target.classList.remove('coach-target');
    target.removeAttribute('aria-describedby');
    target=undefined;
    layer.hidden=true;
    scrollSpace.style.height='0';
    window.scrollTo(0,0);
  }
  window.addEventListener('scroll',()=>position(),{passive:true});
  window.addEventListener('resize',()=>position(true));
  document.addEventListener('keydown',event=>{
    if(!target||event.key!=='Tab') return;
    event.preventDefault();
    target.focus({preventScroll:true});
  });
  return {
    get target() { return target; },
    clear,
    show(button,copy) {
      clear();
      target=button;
      layer.hidden=false;
      note.textContent=copy;
      target.classList.add('coach-target');
      target.setAttribute('aria-describedby',note.id);
      position(true);
      target.focus({preventScroll:true});
    }
  };
}

export function ruleDiagrams() {
  const diagrams=element('div','rule-diagrams');
  for(const [label,highlight,gem,adjacency] of [
    ['横の行に1個ずつ',[3,4,5],4],
    ['縦の列に1個ずつ',[1,4,7],4],
    ['色で分かれた区画に1個',[0,1,3],1],
    ['斜めを含めて隣に置けない',[],4,true]
  ]) {
    const figure=element('figure','rule-figure');
    const grid=element('div','rule-grid');
    grid.setAttribute('aria-hidden','true');
    for(let i=0;i<9;i++) {
      const square=element('span',highlight.includes(i)?'rule-highlight':'',i===gem?'◆':adjacency?'×':'');
      if(i===gem) square.classList.add('rule-gem');
      grid.append(square);
    }
    figure.append(grid,element('figcaption','',label));
    diagrams.append(figure);
  }
  return diagrams;
}
