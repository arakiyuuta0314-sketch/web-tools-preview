// Adapted APP-016's angular shards, delayed arcs, fracture mask and reflected glints.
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
  for(let i=0;i<12;i++) {
    const part=effect(burst,i<6&&success?'shard':'dust');
    const angle=i*2.4, radius=15+i*2;
    part.style.setProperty('--dx',Math.cos(angle)*radius+'px');
    part.style.setProperty('--dy',Math.sin(angle)*radius+'px');
    part.style.setProperty('--turn',i*56+'deg');
    part.style.setProperty('--shape',shapes[i%shapes.length]);
  }
  if(success) effect(burst,'glint');
  tile.classList.add(success?'lift':'shake');
  setTimeout(()=>{
    burst.remove();
    tile.classList.remove(success?'lift':'shake');
  },success?760:620);
}
export function celebrate(board,found,tiles) {
  const halo=effect(board,'clear-halo');
  setTimeout(()=>halo.remove(),1840);
  found.forEach((i,index)=>{
    const glint=effect(tiles[i],'glint victory-glint');
    glint.style.setProperty('--lag',300+index*110+'ms');
    setTimeout(()=>glint.remove(),1700);
  });
}
