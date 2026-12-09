(()=>{
'use strict';
const $=s=>document.querySelector(s), app=$('#app'), KEY='app030-preview-v1';
const icons={globe:'<circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>',library:'<rect x="4" y="5" width="16" height="15" rx="2"/><path d="m7 16 4-4 3 3 3-5 3 4M8 9h.01"/>',folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10H3Z"/>',back:'<path d="m15 5-7 7 7 7"/>',next:'<path d="m9 5 7 7-7 7"/>',refresh:'<path d="M20 8a8 8 0 1 0 0 8M20 3v5h-5"/>',bookmark:'<path d="M6 4h12v16l-6-4-6 4Z"/>',tabs:'<rect x="7" y="7" width="13" height="13" rx="2"/><path d="M16 4H4v12"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/>',heart:'<path d="M12 20 4 12a5 5 0 0 1 8-6 5 5 0 0 1 8 6Z"/>',plus:'<path d="M12 5v14M5 12h14"/>',play:'<path d="m8 4 12 8-12 8Z"/>',pause:'<path d="M9 5v14m6-14v14"/>',share:'<path d="M12 15V3m-4 4 4-4 4 4M7 10H4v11h16V10h-3"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',image:'<rect x="3" y="3" width="18" height="18" rx="3"/><path d="m3 18 6-7 4 4 4-5 4 5M8 7h.01"/>'};
const icon=k=>'<svg class="ico" aria-hidden="true" viewBox="0 0 24 24">'+(icons[k]||'')+'</svg>';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const palette=[['#c0e3fa','#3f7184','#efd1a4'],['#f4c4ab','#a05a80','#f8db86'],['#d2e8d2','#4d7f66','#ffe5a1'],['#becbe9','#5d6e9e','#fad9bd'],['#e4c5da','#80659b','#ffedb8'],['#acd8d3','#327f86','#f7e3a0']];
function img(id){const n=Number(id.split('-').pop())||1,c=palette[(n-1)%palette.length],h=80+(n*17)%65;const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 270"><rect width="360" height="270" fill="'+c[0]+'"/><circle cx="'+(50+n*31%260)+'" cy="65" r="32" fill="'+c[2]+'"/><path d="M0 220 90 '+h+' 157 190 247 '+(h-20)+' 360 210V270H0" fill="'+c[1]+'"/><path d="M0 235Q120 190 230 235T360 220V270H0" fill="'+c[2]+'" opacity=".7"/></svg>';return 'data:image/svg+xml,'+encodeURIComponent(svg)}
const W=window.APP030Web;
const objectURLs=new Map(), loading=new Map(), remoteSources=new Map(), permittedOrigins=new Set();
let remotePage=null,remoteSequence=0,pageBusy=false,saveController=null,lastSave=null,copyMode=false,rangeSeed='',collecting=false,openError='';
const galleryHome=new URL('gallery/001.html',location.href).href;
const ownedGallery=u=>u.origin===location.origin&&u.pathname.startsWith(new URL('gallery/',location.href).pathname);
const allowedURL=u=>ownedGallery(u)||permittedOrigins.has(u.origin);
const picture=(id,cls='')=>'<img '+(cls?'class="'+cls+'" ':'')+'data-image-id="'+esc(id)+'" '+(id.startsWith('sample-')?'src="'+img(id)+'"':objectURLs.has(id)?'src="'+esc(objectURLs.get(id))+'"':'')+' alt="'+(id.startsWith('sample-')?'サンプル画像':'画像')+'" loading="lazy">';
async function loadPicture(id){
 if(id.startsWith('sample-')||objectURLs.has(id))return objectURLs.get(id);
 if(loading.has(id))return loading.get(id);
 const task=(async()=>{try{let blob;
 if(id.startsWith('original-'))blob=(await W.get(id))?.blob;
 else if(remoteSources.has(id)){const m=remoteSources.get(id);if(!allowedURL(new URL(m.url))||m.blocked||blockedOrigins.has(m.origin))return;try{if(m.blob)blob=m.blob;else{const r=await W.fetchAllowed(m.url,m.origin,{limit:10*1024*1024});if(!W.MIME.has(r.mime))return;blob=r.blob}}catch(e){if(e.restricted){m.blocked=true;blockedOrigins.add(m.origin)}return}}
 if(!blob)return;const url=URL.createObjectURL(blob);objectURLs.set(id,url);return url}catch{return null}finally{loading.delete(id)}})();loading.set(id,task);return task;
}
const blockedOrigins=new Set();
let observer;
function hydratePictures(){observer?.disconnect();const targets=[...document.querySelectorAll('img[data-image-id]:not([src])')];const load=async el=>{const url=await loadPicture(el.dataset.imageId);if(el.isConnected&&url)el.src=url};if('IntersectionObserver' in window){observer=new IntersectionObserver(entries=>{for(const x of entries)if(x.isIntersecting){observer.unobserve(x.target);load(x.target)}},{rootMargin:'100px'});targets.forEach(x=>observer.observe(x))}else targets.forEach(load)}
function registerRemote(urls,origin,directBlob=null){return urls.map(url=>{const key='remote-'+(++remoteSequence);remoteSources.set(key,{url,origin,blob:directBlob});return key})}
const currentIds=()=>remotePage?remotePage.ids:pageIds(page);
function publicURL(url){const u=new URL(url);return u.origin+u.pathname+(/^\?offset=\d+$/.test(u.search)?u.search:'')}
function rememberURL(url){data.history=[url,...data.history.filter(x=>x!==url)].slice(0,30);persist()}
async function openAddress(value,{replace=false}={}){
 if(pageBusy)return;
 const m=value.match(/^https:\/\/demo\.example\/gallery\/(\d+)\.html$/);if(m){changePage(+m[1],replace);render();return}
 const u=W.safeURL(value);if(!u){toast('HTTPSのURLを入力してください');return}
 if(pageBusy)return;
 if(blockedOrigins.has(u.origin)){toast('アクセス制限があるため取得を停止しています');return}
 if(!allowedURL(u)){
 if(!confirm('このサイトはご自身で管理しているか、画像取得が明示的に許可されていますか？\\nWeb版は取得元のCORS許可があるページのみ対応します。')){toast('保存許可のあるURLのみ取得できます');return}
 permittedOrigins.add(u.origin)}
 rememberScroll();pageBusy=true;openError='';address=u.href;remotePage=null;render();
 try{const info=await W.collect(u.href,u.origin);remotePage={url:u.href,origin:u.origin,title:info.title,ids:registerRemote(info.urls,u.origin,info.directBlob),otherOriginCount:info.otherOriginCount||0};rememberURL(publicURL(u.href));toast(info.urls.length+'枚の候補を表示しました')}
 catch(e){if(e.restricted)blockedOrigins.add(u.origin);openError=e.restricted?e.message:'このURLからは取得できませんでした。サイトのCORS設定、通信状態、取得許可、画像形式をご確認ください。';toast(openError)}
 finally{pageBusy=false;recordNavigation(replace);render();restoreScroll(0)}
}
async function saveOriginals(ids,retry=false){
 if(saveController)return;
 const controller=new AbortController();saveController=controller;
 const job=retry&&lastSave?lastSave:{folder:target,saved:0,duplicates:0,failed:[],remaining:0,stopped:false};
 job.failed=[];job.remaining=ids.length;job.stopped=false;lastSave=job;result=job;sheet='saving';render();
 for(let i=0;i<ids.length;i++){
  const id=ids[i];if(controller.signal.aborted){job.failed.push(...ids.slice(i));job.stopped=true;break}
  try{
   let blob,sample=null;
   if(id.startsWith('sample-')){sample=id;if(data.items.some(x=>x.folder===job.folder&&(x.id===id||x.sample===id))){job.duplicates++;job.remaining--;render();continue}
   blob=await (await fetch(img(id))).blob();}
   else{const m=remoteSources.get(id);if(!m||blockedOrigins.has(m.origin)||!allowedURL(new URL(m.url))){const e=Error('取得元の制限');e.restricted=true;throw e}blob=m.blob||(await W.fetchAllowed(m.url,m.origin,{signal:controller.signal})).blob;}
   const original=await W.identify(blob,!!sample);
   if(controller.signal.aborted)throw new DOMException('中止','AbortError');
   if(data.items.some(x=>x.folder===job.folder&&x.id===original.id)){job.duplicates++;}
   else{
    await W.put(original);
    const entry={key:'i-'+crypto.randomUUID(),id:original.id,folder:job.folder,favorite:false,sample,displayName:sample?'サンプル '+sample.split('-').pop():'画像 '+(i+1),savedAt:Date.now(),mime:original.mime,byteCount:original.byteCount,width:original.width,height:original.height};
    const next={...data,items:[...data.items,entry]};localStorage.setItem(KEY,JSON.stringify(next));data=next;job.saved++;
   }
   job.remaining--;
  }catch(e){if(controller.signal.aborted||e.restricted){if(e.restricted&&remoteSources.has(id))blockedOrigins.add(remoteSources.get(id).origin);job.failed.push(...ids.slice(i));job.stopped=true;break}job.failed.push(id);job.remaining--}
  render();
 }
 saveController=null;sheet='result';render();
}
function copyEntries(dest,copy){let next=data.items.slice();for(const x of data.items.filter(x=>chosen.has(x.key))){if(x.folder===dest)continue;if(next.some(y=>y.folder===dest&&y.id===x.id))continue;if(copy)next.push({...x,key:'i-'+crypto.randomUUID(),folder:dest});else next=next.map(y=>y.key===x.key?{...y,folder:dest}:y)}data.items=next;persist();chosen.clear();organizing=false;sheet=''}
async function removeChosen(){if(!confirm(chosen.size+'枚の画像を削除しますか？'))return;const removed=data.items.filter(x=>chosen.has(x.key));const next={...data,items:data.items.filter(x=>!chosen.has(x.key))};try{localStorage.setItem(KEY,JSON.stringify(next));data=next;for(const x of removed)if(x.id.startsWith('original-')&&!data.items.some(y=>y.id===x.id)){await W.remove(x.id).catch(()=>{});if(objectURLs.has(x.id)){URL.revokeObjectURL(objectURLs.get(x.id));objectURLs.delete(x.id)}}}catch{toast('削除を保存できませんでした')}chosen.clear();organizing=false;render()}

let data={folders:[],items:[],bookmarks:[],history:[]};try{const d=JSON.parse(localStorage.getItem(KEY));if(d&&Array.isArray(d.folders)&&Array.isArray(d.items))data={...data,...d}}catch{}
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(data))}catch{toast('保存領域を利用できません')}};
let tab='browser',sheet='',page=1,address='https://demo.example/gallery/001.html',folder='root',mode='current',selected=new Set(),candidate=[],target='unfiled',range={start:1,end:5,step:1},result=null,organizing=false,chosen=new Set(),viewIds=[],viewIndex=0,playing=false,timer=null,seconds=5,filter='',previousSheet='',returnSheet='',zoom=false;
let navEntries=[],navIndex=-1,lastLibraryTap=-Infinity,edgeSwipe=null,suppressWebClick=0;
function snapshot(){return {address,page,remotePage,openError,scroll:$('.web')?.scrollTop||0}}
function rememberScroll(){if(navIndex>=0&&navEntries[navIndex].address===address){const web=$('.web');if(web)navEntries[navIndex].scroll=web.scrollTop}}
function recordNavigation(replace=false){const entry={...snapshot(),scroll:0};if(navIndex<0){navEntries=[entry];navIndex=0;return}if(replace||navEntries[navIndex].address===entry.address){navEntries[navIndex]=entry;return}navEntries=navEntries.slice(0,navIndex+1);navEntries.push(entry);if(navEntries.length>30)navEntries.shift();navIndex=navEntries.length-1}
function canHistory(delta){return !pageBusy&&navIndex+delta>=0&&navIndex+delta<navEntries.length}
function restoreScroll(y){const web=$('.web');if(web)web.scrollTop=y}
function browserHistory(delta){if(tab!=='browser'||sheet||!canHistory(delta))return;rememberScroll();const next=navEntries[navIndex+=delta];({address,page,remotePage,openError}=next);render();restoreScroll(next.scroll)}
function resetLibrary(){folder='root';filter='';organizing=false;chosen.clear();}
const pageIds=p=>Array.from({length:12},(_,i)=>'sample-'+((p-1)*12+i+1));
const folderName=id=>({root:'ライブラリ',all:'すべて',favorites:'お気に入り',unfiled:'未分類'}[id]||data.folders.find(f=>f.id===id)?.name||'フォルダ');
const items=id=>data.items.filter(x=>id==='all'||(id==='favorites'?x.favorite:x.folder===id));
const folders=id=>data.folders.filter(f=>f.parent===id);
const folderCounts=id=>data.folders.some(f=>f.id===id)?'フォルダ '+folders(id).length+' · ファイル '+items(id).length:'ファイル '+items(id).length;
const ad=()=>'<div class="ad">広告枠（機能テスト中・広告なし）</div>';
const btn=(act,label,ic='',extra='')=>'<button data-act="'+act+'" '+extra+'>'+(ic?icon(ic):esc(label))+(ic&&label?'<span class="sr" style="position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)">'+esc(label)+'</span>':'')+'</button>';
const top=(left,title,right)=>'<header class="top">'+left+'<strong>'+esc(title)+'</strong>'+right+'</header>';
const tile=(id,act,active=null)=>'<button class="tile '+(active?'selected':'')+'" data-act="'+act+'" data-id="'+esc(id)+'" aria-label="'+esc(id)+'" '+(active===null?'':'aria-pressed="'+active+'"')+'>'+picture(id)+(active===null?'':'<span class="check">'+(active?'✓':'')+'</span>')+'</button>';
const entryTile=x=>'<button class="tile '+(chosen.has(x.key)?'selected':'')+'" data-act="item" data-id="'+esc(x.key)+'" aria-label="'+esc(x.id)+'">'+picture(x.id)+(organizing?'<span class="check">'+(chosen.has(x.key)?'✓':'')+'</span>':'')+'</button>';
const listrow=(act,label,detail='',id='')=>'<button data-act="'+act+'" data-id="'+esc(id)+'"><span>'+esc(label)+'</span><span>'+esc(detail)+' ›</span></button>';
function toast(t){const el=document.createElement('div');el.className='toast';el.textContent=t;document.body.append(el);setTimeout(()=>el.remove(),1900)}
function main(){let body=tab==='browser'?'<div class="browser"><form id="addressform" class="address"><input id="address" aria-label="URLで開く" value="'+esc(address)+'" placeholder="ページまたは画像のHTTPS URL" inputmode="url"><button type="submit">開く</button></form><div class="demo">'+(remotePage?'取得許可のあるページ・画像':'ページURL・画像URLを入力して取得')+'</div><div class="web">'+(pageBusy?'<div class="empty">読み込み中…</div>':openError?'<div class="empty"><p>'+esc(openError)+'</p><div class="row">'+btn('live-gallery','取得テスト')+btn('open-external','Safariで開く')+'</div></div>':remotePage?'<h2>'+esc(remotePage.title)+'</h2><small>'+remotePage.ids.length+'枚の候補</small>'+(remotePage.otherOriginCount?'<p class="muted">別ドメインの画像は、許可を確認して画像URLを直接開いてください。</p>':'')+'<div class="grid">'+currentIds().map(id=>tile(id,'sample-view')).join('')+'</div><div class="row">'+btn('live-gallery','取得テスト')+btn('open-external','Safariで開く')+'</div>':'<small>DEMO GALLERY</small><h2>風景ギャラリー '+page+'</h2><p>保存した画像はオフラインでも閲覧できます。</p><div class="action"><button class="primary" data-act="live-gallery">実画像の取得テストを開く</button></div><div class="grid">'+currentIds().map(id=>tile(id,'sample-view')).join('')+'</div><div class="row">'+btn('prev-page','前のページ')+btn('next-page','次のページ')+'</div>')+'</div><div class="toolbar">'+btn('nav-back','戻る','back',canHistory(-1)?'':'disabled')+btn('nav-forward','進む','next',canHistory(1)?'':'disabled')+btn('reload','更新','refresh')+btn('bookmark','ブックマーク','bookmark')+btn('tabs','タブ','tabs')+'</div><div class="action"><button class="primary" data-act="capture" '+(pageBusy||openError?'disabled':'')+'>画像を保存</button></div></div>':library();
return '<div class="shell">'+top(tab==='library'&&folder!=='root'?btn('folder-back','戻る','back'):btn('settings','設定','settings'),tab==='browser'?'ブラウザ':folderName(folder),tab==='library'?(folder==='root'?btn('new-folder','新規フォルダ','plus'):btn('organize',organizing?'完了':'選択')):btn('history','履歴','more'))+'<main class="content">'+body+'</main>'+ad()+'<nav class="tabs">'+['browser','library'].map(t=>'<button class="'+(tab===t?'active':'')+'" data-act="tab" data-id="'+t+'">'+icon(t==='browser'?'globe':'library')+(t==='browser'?'ブラウザ':'ライブラリ')+'</button>').join('')+'</nav></div>'}
function library(){let list=items(folder);if(folder==='root'){let ids=['all','favorites','unfiled',...folders('root').map(f=>f.id)];return '<div class="pad"><h1>ライブラリ</h1><input id="search" placeholder="フォルダを検索" value="'+esc(filter)+'" aria-label="フォルダを検索"></div><div class="folders">'+ids.filter(id=>folderName(id).includes(filter)).map(folderCard).join('')+'</div>'}
return '<div class="pad row"><small>'+esc(folderCounts(folder))+'</small>'+(!['all','favorites','unfiled'].includes(folder)?btn('new-folder','フォルダ追加','plus'):'')+'</div>'+(folders(folder).length?'<div class="folders">'+folders(folder).map(f=>folderCard(f.id)).join('')+'</div>':'')+(list.length?'<div class="grid">'+list.map(entryTile).join('')+'</div>':folders(folder).length?'':'<div class="empty">'+icon('image')+'画像はありません<br><small>ブラウザから画像を保存できます</small></div>')+(organizing?'<div class="folder-actions">'+btn('select-all','すべて選択')+btn('move','移動', '',chosen.size?'':'disabled')+btn('copy','コピー','',chosen.size?'':'disabled')+btn('delete','削除','',chosen.size?'':'disabled') +btn('export','書き出し','',chosen.size?'':'disabled')+'</div>':'')}
function folderCard(id){let a=items(id)[0];return '<button class="folder" data-act="folder" data-id="'+esc(id)+'"><div class="cover">'+(a?picture(a.id):icon(id==='favorites'?'heart':id==='all'?'library':'folder'))+'</div><b>'+esc(folderName(id))+'</b><small class="folder-counts">'+esc(folderCounts(id))+'</small></button>'}
let lastView='';function render(){const key=tab+'|'+folder+'|'+sheet+'|'+mode,oldScroll=key===lastView?($('.sheet .content')||$('.shell .content'))?.scrollTop||0:0,webScroll=tab==='browser'?$('.web')?.scrollTop||0:0;app.innerHTML=main()+(sheet?modal():'');lastView=key;const sc=$('.sheet .content')||$('.shell .content');if(sc)sc.scrollTop=oldScroll;const web=$('.web');if(web)web.scrollTop=webScroll;if(sheet)$('.shell').inert=true;hydratePictures();if(sheet==='viewer'){$('.thumbs .active')?.scrollIntoView({block:'nearest',inline:'center'});const pic=$('.photo');if(pic){let x=0;pic.ontouchstart=e=>x=e.touches[0].clientX;pic.ontouchend=e=>{let dx=e.changedTouches[0].clientX-x;if(Math.abs(dx)>45&&!zoom)navigate(dx<0?1:-1)}}}}
function wrap(title,body,foot='',left=btn('close','閉じる'),right='',cls=''){return '<section class="sheet '+cls+'" role="dialog" aria-modal="true">'+top(left,title,right||'<span style="width:44px"></span>')+'<div class="content">'+body+'</div>'+foot+ad()+'</section>'}
function modeName(m){return {current:'このページ',page:'ページ範囲指定',image:'画像番号指定'}[m]}
function modal(){switch(sheet){
case 'select':return wrap('画像を選択','<div class="section"><div class="list">'+listrow('ranges','保存範囲',modeName(mode))+listrow('target','保存先',folderName(target))+'</div><div class="row"><small>'+candidate.length+'枚の画像</small>'+btn('toggle-all',selected.size===candidate.length?'すべて解除':'すべて選択')+'</div></div><div class="grid selection-grid">'+candidate.map(id=>tile(id,'pick',selected.has(id))).join('')+'</div>', '<div class="action"><button class="primary" data-act="save" '+(!selected.size?'disabled':'')+'>'+selected.size+'枚を保存</button></div>');
case 'ranges':return wrap('保存範囲','<div class="section"><div class="list">'+['current','page','image'].map(m=>listrow('mode',modeName(m),m===mode?'✓':'',m)).join('')+'</div></div>','',btn('to-select','戻る','back'));
case 'range':return wrap(modeName(mode),'<div class="pad"><p class="muted">連番の範囲を指定します。</p>'+(remotePage?'<div class="formrow"><label>対象URL</label><input id="range-seed" value="'+esc(rangeSeed)+'" '+(mode==='page'?'readonly':'')+'></div><div class="formrow"><label>変更箇所</label><select id="range-token">'+W.tokens(rangeSeed).map((x,i,a)=>'<option value="'+i+'" '+(i===a.length-1?'selected':'')+'>'+esc(x.digits)+'</option>').join('')+'</select></div>':'<div class="notice rangepreview">'+(mode==='page'?'https://demo.example/gallery/001.html':'https://demo.example/images/001.svg')+'</div>')+'<div class="formrow"><label>開始番号</label><input id="start" type="number" min="1" max="500" value="'+range.start+'"></div><div class="formrow"><label>終了番号</label><input id="end" type="number" min="1" max="500" value="'+range.end+'"></div><div class="formrow"><label>増分</label><input id="step" type="number" min="1" max="500" value="'+range.step+'"></div><div id="range-preview" class="notice rangepreview"></div></div>','<div class="action"><button class="primary" data-act="range-start">候補を取得</button></div>',btn('ranges','戻る','back'));
case 'target':case 'move-target':return wrap(sheet==='target'?'保存先':copyMode?'コピー先':'移動先','<div class="section"><div class="list">'+['unfiled',...data.folders.map(f=>f.id)].map(id=>listrow('choose-target',folderName(id),id===target?'✓':'',id)).join('')+'</div>'+btn('new-target','＋ 新規フォルダ')+'</div>','',btn('target-back','戻る','back'));
case 'saving':return wrap(collecting?'候補取得中':'保存中','<div class="empty"><h2>'+(collecting?'候補を取得しています':'画像を保存しています')+'</h2><p>'+(collecting?'残り '+result.remaining+'ページ':'成功 '+result.saved+' · 重複 '+result.duplicates+' · 失敗 '+result.failed.length+' · 残り '+result.remaining)+'</p></div>','<div class="action"><button class="primary" data-act="stop-save">停止</button></div>','<span></span>');
case 'result':return wrap(result.stopped?'保存停止':'保存完了','<div class="empty"><div style="font-size:58px;color:#34c759">✓</div><h2>'+result.saved+'枚を保存しました</h2><p>保存先：'+esc(folderName(result.folder))+'</p><small>重複 '+result.duplicates+'枚 · 失敗 '+result.failed.length+'枚</small></div>','<div class="action"><button class="primary" data-act="return-browser">戻る</button>'+(result.failed.length&&!result.stopped?'<button data-act="retry-save" style="width:100%">失敗分を再試行</button>':'')+'</div>',btn('return-browser','戻る','back'));
case 'viewer':{const x=viewIds[viewIndex];if(!x){sheet='';return ''}const item=data.items.find(i=>i.key===x.key);return wrap((viewIndex+1)+' / '+viewIds.length,picture(x.id,'photo'),'<div class="thumbs">'+viewIds.map((a,i)=>'<button class="'+(i===viewIndex?'active':'')+'" data-act="goto" data-id="'+i+'">'+picture(a.id)+'</button>').join('')+'</div><div class="toolbar"><button data-act="vprev" aria-label="前へ">'+icon('back')+'</button><button data-act="favorite" aria-label="お気に入り" '+(!item?'disabled':'')+' style="color:'+(item?.favorite?'#ff453a':'inherit')+'">'+icon('heart')+'</button><button data-act="play" aria-label="スライドショー">'+icon(playing?'pause':'play')+'</button><button data-act="export" aria-label="書き出し" '+(!item?'disabled':'')+'>'+icon('share')+'</button><button data-act="vnext" aria-label="次へ">'+icon('next')+'</button></div>',btn('close-view','閉じる'),btn('zoom',zoom?'縮小':'拡大'),'viewer')}
case 'export':return wrap('書き出し','<div class="pad"><h2>書き出し（開発中）</h2><p style="margin:12px 0;line-height:1.6">写真・ファイル・ZIP・PDFへの書き出しは後工程です。</p><div class="list">'+['写真','ファイル','ZIP','PDF'].map(n=>listrow('mock-pay',n,'開発中')).join('')+'</div><p class="notice">広告・課金は最後に実装します。正式版の価格・権利判定は変更していません。</p></div>','<div class="action"><button class="primary" data-act="export-back">戻る</button></div>',btn('export-back','戻る','back'));
case 'settings':return wrap('設定','<div class="section"><div class="list">'+listrow('export','書き出し','開発中')+'</div></div><div class="section"><small>閲覧</small><div class="list"><label>スライドショー間隔<select id="interval">'+[3,5,10,30].map(n=>'<option '+(seconds===n?'selected':'')+' value="'+n+'">'+n+'秒</option>').join('')+'</select></label></div></div><div class="section"><small>試遊版</small><div class="list">'+listrow('clear-history','履歴を消去')+'</div><p class="notice">APP-030 Web機能確認版 v0.3.2。ページURL・画像URLから取得できます。外部サイトは取得許可とCORSが必要です。広告・課金は未接続。<br>ビルド 20261209.7</p><button data-preview-check style="width:100%">最新版を確認</button><p class="muted">更新確認はWeb試遊版専用です。保存データは維持されます。</p></div>');
case 'history':return wrap('履歴・ブックマーク','<div class="section"><small>ブックマーク</small><div class="list">'+(data.bookmarks.map(v=>listrow('open-url',v,'',v)).join('')||'<p class="pad muted">まだありません</p>')+'</div></div><div class="section"><small>履歴</small><div class="list">'+(data.history.map(v=>listrow('open-url',v,'',v)).join('')||'<p class="pad muted">まだありません</p>')+'</div></div>');
case 'tabs':return wrap('タブ','<div class="section"><div class="list">'+listrow('close','風景ギャラリー '+page,'表示中')+'</div><p class="notice">複数タブの実装はネイティブ版で検証予定。</p></div>');
default:return ''}}
function updateRange(){if(sheet!=='range')return;if(remotePage){const a=+$('#start').value,b=+$('#end').value,step=+$('#step').value;rangeSeed=$('#range-seed').value;try{const list=W.generate(rangeSeed,+$('#range-token').value,a,b,step,mode==='page'?100:500);if(list.some(x=>new URL(x).origin!==remotePage.origin||!allowedURL(new URL(x))))throw Error('origin');$('#range-preview').textContent=list[0]+' → '+list.at(-1)+' · '+list.length+'件';$('[data-act="range-start"]').disabled=false;return {start:a,end:b,step,urls:list}}catch{$('#range-preview').textContent='同じ取得元の連番URL・範囲を確認してください';$('[data-act="range-start"]').disabled=true;return null}}const a=+$('#start').value,b=+$('#end').value,s=+$('#step').value;const count=Math.floor((b-a)/s)+1;const valid=[a,b,s].every(Number.isInteger)&&a>=1&&b>=a&&b<=500&&s>=1&&count<=(mode==='page'?100:500);const num=n=>String(n).padStart(3,'0');$('#range-preview').textContent=valid?num(a)+' → '+num(a+(count-1)*s)+' · '+count+(mode==='page'?'ページ':'枚'):'範囲を正しく入力してください';$('[data-act="range-start"]').disabled=!valid;return valid?{start:a,end:b,step:s}:null}
function changePage(n,replace=false){rememberScroll();remotePage=null;openError='';page=Math.max(1,Math.min(100,n));address='https://demo.example/gallery/'+String(page).padStart(3,'0')+'.html';data.history=[address,...data.history.filter(x=>x!==address)].slice(0,30);persist();recordNavigation(replace)}
function newFolder(parent){const n=prompt('フォルダ名','新規フォルダ')?.trim();if(!n)return null;if(data.folders.some(f=>f.parent===parent&&f.name===n)){toast('同じ名前のフォルダがあります');return null}const id='f-'+Date.now()+'-'+Math.random().toString(36).slice(2,6);data.folders.push({id,name:n.slice(0,60),parent});persist();return id}
function stop(){playing=false;clearInterval(timer);timer=null}
function navigate(n){viewIndex=(viewIndex+n+viewIds.length)%viewIds.length;zoom=false;render()}
function openViewer(a,i,back=''){viewIds=a;viewIndex=i;previousSheet=back;sheet='viewer';zoom=false;stop()}
document.addEventListener('submit',e=>{if(e.target.id!=='addressform')return;e.preventDefault();const value=$('#address').value.trim();openAddress(value)});
document.addEventListener('input',e=>{if(['start','end','step','range-seed'].includes(e.target.id)){if(e.target.id==='range-seed')$('#range-token').innerHTML=W.tokens(e.target.value).map((x,i,a)=>'<option value="'+i+'" '+(i===a.length-1?'selected':'')+'>'+esc(x.digits)+'</option>').join('');updateRange()}if(e.target.id==='search'){filter=e.target.value;const pos=e.target.selectionStart;$('.folders').innerHTML=['all','favorites','unfiled',...folders('root').map(f=>f.id)].filter(id=>folderName(id).includes(filter)).map(folderCard).join('')}});
document.addEventListener('change',e=>{if(e.target.id==='interval')seconds=+e.target.value;if(e.target.id==='range-token')updateRange()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||b.disabled)return;const a=b.dataset.act,id=b.dataset.id;if(a!=='tab'||id!=='library')lastLibraryTap=-Infinity;
switch(a){
case 'tab':{const now=performance.now();if(id==='library'){if(now-lastLibraryTap<=400){resetLibrary();lastLibraryTap=-Infinity}else lastLibraryTap=now}else lastLibraryTap=-Infinity;tab=id;organizing=false;chosen.clear();break}
case 'nav-back':browserHistory(-1);return;case 'nav-forward':browserHistory(1);return;case 'prev-page':if(!remotePage&&!openError&&!pageBusy)changePage(page-1);break;case 'next-page':if(!remotePage&&!openError&&!pageBusy)changePage(page+1);break;case 'reload':if(remotePage||openError){openAddress(address,{replace:true});return}else toast('更新しました');break;case 'live-gallery':openAddress(galleryHome);return;case 'demo-home':changePage(1);break;case 'open-external':{const u=W.safeURL(address);if(u)window.open(u.href,'_blank','noopener,noreferrer');return;}
case 'bookmark':{const safe=remotePage?publicURL(address):address;if(!data.bookmarks.includes(safe)){data.bookmarks.push(safe);persist();toast('ブックマークに追加しました')}else sheet='history';break}
case 'history':case 'tabs':case 'settings':sheet=a;break;case 'open-url':sheet='';openAddress(id);return;
case 'capture':target='unfiled';mode='current';candidate=currentIds();selected=new Set();sheet='select';break;
case 'pick':selected.has(id)?selected.delete(id):selected.add(id);break;
case 'toggle-all':selected=selected.size===candidate.length?new Set():new Set(candidate);break;
case 'ranges':sheet='ranges';break;case 'to-select':sheet='select';break;
case 'mode':mode=id;if(id==='current'){candidate=currentIds();selected=new Set();sheet='select'}else{rangeSeed=remotePage?(id==='page'?remotePage.url:remoteSources.get(remotePage.ids[0])?.url||''):'';sheet='range'}break;
case 'range-start':{const r=updateRange();if(!r)return;range={start:r.start,end:r.end,step:r.step};candidate=[];if(r.urls){if(mode==='image'){candidate=registerRemote(r.urls,remotePage.origin);selected=new Set();sheet='select';break}collectRange(r.urls);return}for(let n=r.start;n<=r.end;n+=r.step)candidate.push(...(mode==='page'?pageIds(n):['sample-'+n]));candidate=[...new Set(candidate)];selected=new Set();sheet='select';break}
case 'target':sheet='target';break;case 'target-back':sheet=sheet==='move-target'?'':'select';break;
case 'new-target':{const f=newFolder('root');if(f){if(sheet==='move-target'){copyEntries(f,copyMode)}else{target=f;sheet='select'}}break}
case 'choose-target':if(sheet==='move-target'){copyEntries(id,copyMode)}else{target=id;sheet='select'}break;
case 'save':saveOriginals(candidate.filter(id=>selected.has(id)));return;case 'stop-save':saveController?.abort();return;case 'retry-save':saveOriginals(result.failed.slice(),true);return;
case 'return-browser':tab='browser';sheet='';break;
case 'folder':folder=id;organizing=false;chosen.clear();break;case 'folder-back':folder=data.folders.find(f=>f.id===folder)?.parent||'root';organizing=false;chosen.clear();break;
case 'new-folder':newFolder(folder==='root'?'root':folder);break;
case 'organize':organizing=!organizing;chosen.clear();break;case 'select-all':chosen=chosen.size===items(folder).length?new Set():new Set(items(folder).map(x=>x.key));break;
case 'move':case 'copy':copyMode=a==='copy';sheet='move-target';break;case 'delete':removeChosen();return;
case 'item':if(organizing){chosen.has(id)?chosen.delete(id):chosen.add(id)}else{const a=items(folder);openViewer(a,a.findIndex(x=>x.key===id))}break;
case 'sample-view':openViewer(currentIds().map(id=>({id})),currentIds().indexOf(id));break;
case 'vprev':navigate(-1);return;case 'vnext':navigate(1);return;case 'goto':viewIndex=+id;zoom=false;break;
case 'favorite':{const x=data.items.find(i=>i.key===viewIds[viewIndex].key);if(x){x.favorite=!x.favorite;persist()}break}
case 'zoom':zoom=!zoom;render();$('.photo').style.transform=zoom?'scale(1.7)':'';return;
case 'play':if(playing)stop();else{playing=true;timer=setInterval(()=>navigate(1),seconds*1000)}break;
case 'close-view':stop();sheet=previousSheet;break;
case 'export':returnSheet=sheet;stop();sheet='export';break;case 'export-back':sheet=returnSheet;break;case 'mock-pay':toast('書き出しは開発中です');return;
case 'clear-history':data.history=[];persist();toast('履歴を消去しました');break;
case 'close':if(saveController)return;stop();sheet='';break;
default:return}render();if(sheet==='range')updateRange()});
async function collectRange(urls){
 const controller=new AbortController();saveController=controller;collecting=true;candidate=[];selected=new Set();result={saved:0,duplicates:0,failed:[],remaining:urls.length};sheet='saving';render();
 const seen=new Set(),origin=remotePage.origin;try{for(let i=0;i<urls.length;i++){if(controller.signal.aborted||blockedOrigins.has(origin))break;if(i)await new Promise(r=>setTimeout(r,2000));if(controller.signal.aborted)break;try{const info=await W.collect(urls[i],origin,controller.signal);for(const u of info.urls)seen.add(u)}catch(e){if(e.restricted){blockedOrigins.add(origin);toast(e.message);break}}result.remaining--;render()}}finally{saveController=null;collecting=false;candidate=registerRemote([...seen],origin);sheet='select';render()}}
// Standalone preview: emulate Safari-style edge navigation only inside the browser content.
document.addEventListener('touchstart',e=>{edgeSwipe=null;if(tab!=='browser'||sheet||pageBusy||e.touches.length!==1||!e.target.closest('.web'))return;const t=e.touches[0],w=window.innerWidth;const direction=t.clientX<=28?-1:t.clientX>=w-28?1:0;if(direction&&canHistory(direction))edgeSwipe={id:t.identifier,x:t.clientX,y:t.clientY,direction,locked:false,at:performance.now()}},{passive:true});
document.addEventListener('touchmove',e=>{const g=edgeSwipe;if(!g)return;if(e.touches.length!==1){edgeSwipe=null;return}const t=e.touches[0];if(t.identifier!==g.id){edgeSwipe=null;return}const dx=t.clientX-g.x,dy=t.clientY-g.y;if(!g.locked&&Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){edgeSwipe=null;return}if(dx*(-g.direction)>12&&Math.abs(dx)>Math.abs(dy)*1.5)g.locked=true;if(g.locked&&e.cancelable)e.preventDefault()},{passive:false});
document.addEventListener('touchend',e=>{const g=edgeSwipe;edgeSwipe=null;if(!g||tab!=='browser'||sheet||pageBusy)return;const t=[...e.changedTouches].find(t=>t.identifier===g.id);if(!t)return;const dx=t.clientX-g.x,dy=t.clientY-g.y;if(dx*(-g.direction)>=65&&Math.abs(dx)>Math.abs(dy)*1.5&&performance.now()-g.at<1200&&canHistory(g.direction)){if(e.cancelable)e.preventDefault();suppressWebClick=performance.now()+350;browserHistory(g.direction)}},{passive:false});
document.addEventListener('touchcancel',()=>edgeSwipe=null,{passive:true});
document.addEventListener('click',e=>{if(performance.now()<suppressWebClick&&e.target.closest('.web')){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden){edgeSwipe=null;lastLibraryTap=-Infinity;if(playing){stop();render()}if(saveController)saveController.abort()}});recordNavigation(true);render();if(navigator.onLine&&location.protocol==='https:')openAddress(galleryHome,{replace:true});
})();
