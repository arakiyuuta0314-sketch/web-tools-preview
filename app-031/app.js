'use strict';
/* No generated responses here. Everything the player does is chosen from the
   current sealed menu. Only the jackets and their illustrations are local. */
const books = {
 ST01:['線路のない町｜灯る窓','性格・行動特性','#879eca','#ffd9ae',
 '<circle cx="89" cy="20" r="12" fill="#fff1bd"/><path fill="#8297ae" d="M0 34L20 19 43 31 58 20 83 36 105 24 128 37V80H0Z"/><path fill="#385a79" d="M0 50L16 35H34L45 45 68 37 80 41 106 30 128 41V80H0Z"/><path fill="#ffd28c" d="M9 49h16v7H9zM28 49h4v7h-4zM79 50h15v5H79zM99 45h18v9H99z"/><path fill="#adcde1" d="M61 55Q87 60 68 68L95 80H28Q74 69 61 55"/><path stroke="#ffefd7" stroke-width="2" opacity=".85" fill="none" d="M15 34q5-6 1-10t2-10M23 30q4-5 1-8M50 40q4-5 0-9"/><path stroke="#243e59" stroke-width="4" d="M41 30v44M32 23l19 14M32 37l19-14"/><circle cx="41" cy="44" r="4" fill="#f69570"/>'],
 ST02:['鐘の鳴らない四時','思考・判断','#666398','#edae88',
 '<path fill="#3c416d" d="M0 0H128V80H0ZM24 80H104V37a40 38 0 0 0-80 0Z" fill-rule="evenodd"/><path fill="none" stroke="#343854" stroke-width="3" d="M64 0V80M10 41H119"/><path fill="#fff1cb" d="M23 32l29 4-6-20 23 17 26-16-10 19 16 6-14 1-17 15-21-6-18 10 6-15z"/><path fill="#d59c74" d="M23 32l47 26-1-25-14 8z"/><path fill="#fed7a6" d="M70 58l25-41-10 19z"/><path stroke="#c09280" d="M34 72h59"/>'],
 ST03:['住み替え案内','価値観','#a1c9e8','#fbe4bd',
 '<path fill="#acc3d3" d="M0 36l33-16 26 16 26-12 43 17v39H0"/><path fill="#fff2d8" d="M0 51l40-10 40 10 48-10v39H0"/><path fill="#85b7d8" d="M68 45q24 10 1 14t29 21H48q-9-16 12-22t8-13"/><path fill="#fdf7e8" d="M16 34l15-12 14 12v21H16zM87 41l13-12 13 12v16H87z"/><path fill="#ac6352" d="M10 36l21-18 19 18h-8L31 25 19 36Z"/><path fill="#395f83" d="M82 42l18-17 19 17h-8l-11-10-11 10ZM21 40h7v6h-7zm11 0h7v15h-7zm61 4h14v6H93z"/><path d="M11 66l19-6 9 4m58 0 20-4" stroke="#d7996e" stroke-width="2" fill="none"/>'],
 ST04:['水を通る灯','行動の動機','#74b5d7','#fff5de',
 '<circle cx="78" cy="25" r="14" fill="#fff8df"/><path fill="#6697b5" d="M0 44V18h23v25h10V30h14v14h55V19h8V7h18v68H0"/><path fill="#4482a2" d="M0 40Q64 26 128 40v14h-18q-39-30-81 0H0"/><path fill="#91cde4" d="M0 51h128V80H0z"/><path stroke="#fef1c0" fill="none" stroke-width="2" d="M61 54h18m-31 5h22m10 0h7m-25 5h26m-37 5h24m-5 6h19"/><path stroke="#4986af" stroke-width="2" d="M5 59h22m-9 8h15m-25 8h41m56-12h17m-21 10h11"/><path fill="#fff3bf" d="M14 25h4v9h-4zM111 25h4v8h-4z"/>'],
 ST05:['音の地図','自己認識・意味づけ','#9484aa','#f4c5b0',
 '<path d="M0 40Q33 10 76 34L100 24 128 39V80H0" fill="#666b90"/><path d="M0 53H128V80H0" fill="#c7b5cf"/><path d="M0 45H128M18 45v19m89-19v19" stroke="#383d60" stroke-width="3"/><rect x="31" y="19" width="67" height="46" rx="6" fill="#f9e7d7"/><rect x="38" y="28" width="53" height="23" rx="5" fill="#464462"/><g fill="none" stroke="#ffdab4" stroke-width="2"><circle cx="50" cy="39" r="7"/><circle cx="79" cy="39" r="7"/></g><path stroke="#9f7085" stroke-width="2" d="M48 57h33"/><path stroke="#fff4e6" fill="none" d="M11 14v6m5-11v15m5-10v6m84 0V9m5 14V6m5 13v-8"/>']
};
const $=id=>document.getElementById(id);
const app=$('app');
function el(tag,cls='',txt=''){const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n}
function btn(label,fn,id='',cls=''){
 const b=el('button',cls,label);b.type='button';if(id)b.id=id;
 b.addEventListener('click',()=>{if(!busy && b.isConnected && !b.disabled)fn(b)});return b;
}
function art(c){
 const a=el('span','art'), [, ,top,bottom,shapes]=books[c], id='sky'+c;
 a.setAttribute('aria-hidden','true');
 // All SVG input above is constant. Game text is always plain text.
 a.innerHTML='<svg viewBox="0 0 128 80" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="'+id+'" x2="0" y2="1"><stop stop-color="'+top+'"/><stop offset="1" stop-color="'+bottom+'"/></linearGradient></defs><rect width="128" height="80" fill="url(#'+id+')"/>'+shapes+'</svg>';
 return a;
}

let busy=false, timer=0, active=null;
function note(t='',ms=4500){clearTimeout(timer);$('notice').textContent=t;if(ms)timer=setTimeout(()=>note('',0),ms)}
function enable(v){
 app.setAttribute('aria-busy',String(!v));
 app.querySelectorAll('button').forEach(b=>{b.disabled=!v;if(v)b.classList.remove('busy')});
}
function show(mode,nodes,c=''){
 const body=document.body;body.dataset.status=mode;body.dataset.chapter=c;
 app.replaceChildren(...nodes);enable(!busy);
 const h=app.querySelector('h1');
 document.title=c?books[c][0]+'｜FIME':'FIME｜五つの物語';
 if(h){const reaction=app.querySelector('.reply');if(reaction){reaction.id='response';h.setAttribute('aria-describedby','response')}h.tabIndex=-1;h.focus({preventScroll:true})}
 window.scrollTo(0,0);
}
const request=Fime.request;
async function task(run,b){
 if(busy)return;
 busy=true;note();enable(false);b?.classList.add('busy');
 const delay=setTimeout(()=>note('物語を開いています…',0),700);
 const start=performance.now();
 try{
  await run();clearTimeout(delay);note();
 }catch(e){
  clearTimeout(delay);note();
  if(e.status===409 && active){
   try{const now=await read(active);if(now.status==='new')await shelf();else display(now);note(now.status==='new'?'途中の記録が見つからないため、ホームに戻りました。':'表示していた内容が変わったため、最新の場面に戻りました。');return}catch{}
  }
  const page=el('div','sheet');
  page.append(el('h1','','物語を開けませんでした'),el('p','sub',e.status===507?'保存場所が使えないか、別のタブで記録が変わりました。直前の選択は反映していません。ホームで保存状態を確認してください。':'通信状態とブラウザの対応状況をご確認ください。最初に約14 MBのデータを読み込みます。'),btn('ホームを読み直す',home,'retry','primary'));
  show('error',[page]);
 }finally{
  const left=300-(performance.now()-start);
  if(left>0)await new Promise(ok=>setTimeout(ok,left));
  busy=false;enable(true);
 }
}
const read=c=>request('state?chapter='+encodeURIComponent(c));
const post=(s,action,extra={})=>request(action,{chapter:s.chapter,revision:s.revision,...extra});
function home(b){task(shelf,b)}
async function shelf(){
 const {chapters}=await request('chapters');active=null;
 const root=el('section','homepage'),list=el('div','shelf');
 root.append(el('h1','brand','FIME'),el('p','intro','気になる物語を、一つ選んでください。'),list);
 for(const c of Object.keys(books)){
  const [title,subject]=books[c], item=chapters.find(x=>x.chapter===c);
  const card=btn('',b=>task(async()=>{
   active=c;
   const now=await read(c);
   display(now.status==='new'?await post(now,'start'):now);
  },b),'','book');
  card.dataset.chapter=c;
  const copy=el('span','book-copy');
  copy.append(el('span','book-title',title),el('span','concept',subject));
  const status={playing:'続きから',result:'終幕・結果へ',declined:'読み終えた物語'}[item.status];
  if(status)copy.append(el('span','status',status));
  card.append(art(c),copy);list.append(card);
 }
 root.append(el('p','footnote','どの物語も、それだけで完結します。'),el('p','footnote','初回は約14 MBを読み込みます。\n選択内容や結果は外部に送信しません。'));
 Fime.controls(root);
 show('home',[root]);
}
function confirmAction(s,decline){
 const d=$('check');
 $('ask').textContent=decline?'結果を読まずに終えますか？':'この物語を初めから読みますか？';
 $('explain').textContent=decline?'今回の結果は消え、あとから読むことはできません。あとで読むなら、ホームへ戻ってください。':'この物語の進み具合と結果を消します。ほかの物語は変わりません。';
 $('confirm').textContent=decline?'結果を消して終える':'消して初めから';
 $('confirm').onclick=()=>{d.close();task(async()=>{
  const now=await post(s,decline?'decline':'reset');
  display(decline?now:await post(now,'start'));
 })};
 $('cancel').onclick=()=>d.close();d.onclose=()=>{$('confirm').onclick=null};d.showModal();
}
function cover(c,title,legend=''){
 const row=el('header','cover'),info=el('div');
 if(legend && legend!==title)info.append(el('p','legend',legend));
 info.append(el('h1','',title));row.append(art(c),info);return row;
}
function prose(c,text){
 const block=el('section','story');
 for(const line of text.split('\n')){
  if(!line.trim())continue;
  const p=el('p','',line);
  if(c==='ST03'){
   if(/^◆/.test(line)&&line.includes('｜')){
    const at=line.indexOf('｜');p.className='place';
    p.replaceChildren(el('strong','',line.slice(0,at)),el('span','sep','｜'),line.slice(at+1));
   }else if(/^(どちらの家も｜|契約時の条件｜|敷金|月額|今日通知|今の契約|第\d+日に通知|任意利用権|地域内外|安全な住居)/.test(line))p.className='term';
   else if(/^暮らしの第/.test(line))p.className='record';
  }
  if(c==='ST01'&&line.startsWith('地図：'))p.className='map';
  if(c==='ST04'&&line.startsWith('日記｜'))p.className='record';
  if(p.className==='term'&&block.lastElementChild?.className==='term'){
   block.lastElementChild.append('\n',line);
  }else block.append(p);
 }
 return block;
}
function icon(key){
 const glyphs={
  screen:'M3 4H21V16H3ZM8 20H16M12 16V20M10 8L14 10L10 12Z',
  seat:'M5 12V6Q5 3 8 3H16Q19 3 19 6V12M3 10V17H21V10M6 17V21M18 17V21M7 13H17',
  clock:'M21 12A9 9 0 1 1 3 12A9 9 0 0 1 21 12M12 7V12L16 14',
  book:'M5 4H19V20H5ZM8 4V20M11 8H16M11 12H15',
  audio:'M3 10V14M7 7V17M12 3V21M17 8V16M21 10V14',
  play:'M5 3L20 12L5 21ZM4 20H20',
  clue:'M3 5H21V19H3ZM12 5V19M3 12H21'
 };
 const node=el('span','icon');node.setAttribute('aria-hidden','true');
 node.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.65"><path d="'+glyphs[key]+'"/></svg>';return node;
}
function actions(s){
 const controls=el('div');controls.id='choices';
 controls.setAttribute('role','group');controls.setAttribute('aria-label','次の行動');
 for(const {id,label} of s.choices){
  const b=btn('',button=>task(async()=>display(await post(s,'choose',{choice:id})),button),'','choice');
  b.dataset.choice=id;
  const name=el('span','',label);
  if(s.chapter==='ST03'&&/^(中央街|潮見|木立|青葉|古町|新浜)へ見学に行く$/.test(label)){
   const pos=label.indexOf('へ');name.replaceChildren(el('strong','region',label.slice(0,pos)),el('span','visit',label.slice(pos)));
   b.classList.add('stop');controls.className='places';
  }
  const key=({
   ST01:/客席で/.test(label)?'seat':/時計屋｜/.test(label)?'clock':/宿｜|上映へ|回して/.test(label)?'screen':'',
   ST02:/書斎/.test(label)?'book':/窓辺/.test(label)?'clue':'',
   ST04:/^日記に|^光の紙に|^カップに、次/.test(label)?'book':'',
   ST05:label.startsWith('連続：')?'play':label.endsWith('聴き直す')?'audio':''
  })[s.chapter];
  if(key)b.append(icon(key));b.append(name);controls.append(b);
 }
 return controls;
}

function reading(text,id){
 const out=el('div','reading');out.id=id;
 const rows=text.split('\n');
 rows.forEach((line,i)=>{
  if(i)out.append('\n');
  out.append(/^#{1,6}\s+/.test(line)?el('b','',line.replace(/^#{1,6}\s+/,'')):line);
 });
 return out;
}
function display(s,open=false){
 const c=s.chapter,f=s.scene||{},r=s.result;
 active=c;
 const mode=s.status==='result'&&!open?'gate':s.status;
 const nav=el('nav'),sheet=el('article','sheet');
 const restart=()=>confirmAction(s,false);
 const place=mode==='playing'&&f.meta&&['ST03','ST04'].includes(c)&&f.title===books[c][0];
 const headline=place?f.meta:(f.title||books[c][0]);
 nav.append(btn('ホーム',home,'home'),el('span','',mode==='playing'&&headline===books[c][0]?'FIME':books[c][0]),btn('初めから',restart,'restart'));
 if(mode==='result'){
  sheet.append(c==='ST04'?cover(c,'運河の街を振り返る'):cover(c,r.title,books[c][1]),reading(r.main,'mainText'));
  if(r.detail){
   const more=el('details');
   const label={ST01:'ほかの場面を振り返る',ST02:'考え方の手がかりを読む',ST03:'暮らしと選択の詳細',ST04:'一日の詳しい手がかり',ST05:'音と言葉の記録'}[c];
   more.append(el('summary','',label+'（任意）'),reading(r.detail,'detailText'));sheet.append(more);
  }
  if(r.closing)sheet.append(el('p','closing',r.closing));
  sheet.append(el('p','footnote','この物語での選択をもとにした読みです。心理尺度としての妥当性は未検証です。'));
  const links=el('div','actions');
  links.append(btn('ホームに戻る',home,'returnHome','primary'),btn('初めから遊び直す',restart,'again'));
  sheet.append(links);
 }else{
  if(f.reaction)sheet.append(el('div','reply',f.reaction));
  if(mode==='playing')sheet.append(cover(c,headline));
  else sheet.append(cover(c,mode==='gate'?'物語のあとで':'おしまい'));
  if(f.meta&&!place)sheet.append(el('p','meta',f.meta));
  if(f.body)sheet.append(prose(c,f.body));
  if(mode==='playing')sheet.append(actions(s));
  else{
   const links=el('div','actions');
   if(mode==='gate')links.append(btn('今回の結果を読む',b=>task(async()=>{const now=await read(c);if(now.revision!==s.revision||now.status!=='result')throw {status:409};display(now,true)},b),'reveal','primary'),btn('あとで読む・ホームへ',home,'later'),btn('結果を読まずに終える',()=>confirmAction(s,true),'decline'));
   else links.append(btn('ホームに戻る',home,'returnHome','primary'),btn('新しく始める',restart,'again'));
   sheet.append(links);
  }
 }
 show(mode,[nav,sheet],c);
}
window.addEventListener('pageshow',ev=>{if(ev.persisted&&!busy){$('check').close();home()}});
home();
