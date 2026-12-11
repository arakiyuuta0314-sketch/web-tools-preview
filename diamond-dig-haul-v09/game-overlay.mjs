// Game owns board, state, copy, actions and persistence. This owns only presentation.
export function createGameOverlay({doc=globalThis.document, host=doc?.body}={}) {
  if (!host || !doc?.createElement) throw new TypeError('DOM required');
  const dialog=doc.createElement('dialog');
  dialog.className='game-kit-overlay';
  dialog.setAttribute('aria-label','Game');
  const panel=doc.createElement('section'), heading=doc.createElement('h2'), body=doc.createElement('div'), actions=doc.createElement('div'), peek=doc.createElement('button');
  panel.className='game-kit-panel';body.className='game-kit-content';actions.className='game-kit-actions';
  peek.type='button';peek.className='game-kit-peek';peek.hidden=true;
  panel.append(heading,body,actions);dialog.append(peek,panel);host.append(dialog);
  let onCancel, previous, labels;
  function setPeek(value) {
    panel.hidden=value;
    dialog.classList.toggle('game-kit-preview',value);
    peek.textContent=value?labels.back:labels.view;
    peek.setAttribute('aria-expanded',String(!value));
    peek.focus({preventScroll:true});
  }
  peek.addEventListener('click',()=>setPeek(!panel.hidden));
  dialog.addEventListener('cancel',e=>{e.preventDefault();onCancel?.();});
  function close() {
    if (!dialog.open) return;
    dialog.close();if(previous?.isConnected)previous.focus({preventScroll:true});
    previous=null;
  }
  function open({title,content,buttons=[],preview,onEscape}={}) {
    if (typeof title!=='string'||!title.trim()||!Array.isArray(buttons)||buttons.some(b=>typeof b.label!=='string'||typeof b.run!=='function')) throw new TypeError('Invalid overlay options');
    if (dialog.open) throw new Error('Overlay already open');
    previous=doc.activeElement;onCancel=onEscape;labels=preview;
    heading.textContent=title;dialog.setAttribute('aria-label',title);
    body.replaceChildren();if(typeof content==='string')body.textContent=content;else if(content)body.append(content);
    actions.replaceChildren();
    for(const item of buttons){const b=doc.createElement('button');b.type='button';b.textContent=item.label;if(item.primary)b.className='game-kit-primary';b.addEventListener('click',()=>item.run());actions.append(b);}
    panel.hidden=false;dialog.classList.remove('game-kit-preview');peek.hidden=!preview;
    if(preview){peek.textContent=preview.view;peek.setAttribute('aria-expanded','true');}
    dialog.showModal();(actions.querySelector('.game-kit-primary')||actions.querySelector('button')||(!peek.hidden?peek:dialog)).focus({preventScroll:true});
  }
  return {open,close,destroy(){close();dialog.remove();}};
}
