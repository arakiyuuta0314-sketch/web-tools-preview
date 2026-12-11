import {createGameOverlay} from './game-overlay.mjs?_previewAsset=3';
// Layout and navigation slots only. Game owns every action, rule, save, and outcome.
export function mountShell({root=document.querySelector('#shell'),features={},onAction=()=>{},bannerHeight=0}={}){
 if(!root)throw new Error('Shell root required');
 const overlay=createGameOverlay({doc:root.ownerDocument});
 const doc=root.ownerDocument;
 const screens=[...root.querySelectorAll('[data-screen]')];
 const featureIds=['settings','stages','classic','daily','calendar','records','undo','hint','retry'];
 function set(slot,value){
  const node=[...root.querySelectorAll('[data-slot]')].find(n=>n.dataset.slot===slot);
  if(!node)throw new Error('Unknown slot: '+slot);
  node.replaceChildren();
  if(typeof value==='string')node.textContent=value;else if(value)node.append(value);
  return node;
 }
 function show(name){
  const current=screens.find(s=>s.dataset.screen===name);
  if(!current)throw new Error('Unknown screen: '+name);
  overlay.close();screens.forEach(s=>s.hidden=s!==current);
  doc.defaultView.scrollTo(0,0);current.querySelector('h1')?.focus({preventScroll:true});
 }
 function setBanner(height,{preview=false}={}){
  if(!Number.isFinite(height)||height<0)throw new RangeError('Invalid banner height');
  doc.body.style.setProperty('--game-kit-banner-reserve',height+'px');
  doc.querySelector('#kit-banner').hidden=!preview||height===0;
 }
 for(const id of featureIds){const node=root.querySelector('[data-action="'+id+'"]');if(node)node.hidden=features[id]===false;}
 for(const group of root.querySelectorAll('[data-group]'))group.hidden=[...group.querySelectorAll('button')].every(b=>b.hidden);
 function click(e){const b=e.target.closest('button[data-action]');if(b&&!b.disabled&&!b.hidden)onAction(b.dataset.action,b);}
 root.addEventListener('click',click);setBanner(bannerHeight);
 return {set,show,setBanner,overlay,destroy(){root.removeEventListener('click',click);overlay.destroy();}};
}
