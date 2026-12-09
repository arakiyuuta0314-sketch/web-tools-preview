/* Web trial only: original image bytes live in an app-specific IndexedDB. */
(()=>{
'use strict';
const DB='app030-web-originals-v1', STORE='originals', LIMIT=100*1024*1024;
let dbPromise;
function open(){return dbPromise??=new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>{dbPromise=null;reject(r.error)};r.onblocked=()=>{dbPromise=null;reject(Error('保存領域が使用中です'))}})}
async function tx(mode,fn){const db=await open();return new Promise((resolve,reject)=>{let t=db.transaction(STORE,mode),r=fn(t.objectStore(STORE));t.oncomplete=()=>resolve(r.result);t.onabort=t.onerror=()=>reject(t.error||r.error||Error('保存できません'))})}
const get=id=>tx('readonly',s=>s.get(id)),put=value=>tx('readwrite',s=>s.put(value)),remove=id=>tx('readwrite',s=>s.delete(id));
const MIME=new Set(['image/png','image/jpeg','image/webp','image/gif','image/heic','image/heif']);
const bad=(s)=>[401,403,429].includes(s);
function safeURL(value,base=undefined){try{const u=new URL(value,base);if(u.protocol!=='https:'||u.username||u.password)return null;u.hash='';return u}catch{return null}}
const stoppedOrigins=new Set(),queue=[];let active=0;
function drain(){while(active<2&&queue.length){const job=queue.shift();if(job.signal?.aborted){job.reject(new DOMException('中止','AbortError'));continue}active++;job.run().then(job.resolve,job.reject).finally(()=>{active--;drain()})}}
function fetchAllowed(url,origin,opts={}){return new Promise((resolve,reject)=>{queue.push({resolve,reject,signal:opts.signal,run:()=>fetchImpl(url,origin,opts)});drain()})}
async function fetchImpl(url,origin,{signal,limit=LIMIT,pageLimit=false}={}){
 if(stoppedOrigins.has(origin)){const e=Error('アクセス制限があるため停止しました');e.restricted=true;throw e}
 const u=safeURL(url);if(!u||u.origin!==origin)throw Error('許可した取得元以外です');
 const controller=new AbortController(),abort=()=>controller.abort(),timer=setTimeout(abort,25000);if(signal?.aborted)abort();signal?.addEventListener('abort',abort,{once:true});
 try{
 const r=await fetch(u.href,{mode:'cors',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',signal:controller.signal});
 if(bad(r.status)||r.headers.get('x-app030-challenge')){stoppedOrigins.add(origin);const e=Error('アクセス制限があるため停止しました');e.restricted=true;throw e}
 if(!r.ok||new URL(r.url||u.href).origin!==origin)throw Error('取得できません');
 const mime=(r.headers.get('content-type')||'').split(';')[0].trim().toLowerCase();
 if(pageLimit&&!MIME.has(mime))limit=Math.min(limit,5*1024*1024);
 const length=Number(r.headers.get('content-length'));if(length>limit)throw Error('安全上限を超えています');
 let blob;
 if(r.body){const reader=r.body.getReader(),chunks=[];let total=0;try{for(;;){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>limit){await reader.cancel();throw Error('安全上限を超えています')}chunks.push(value)}}finally{reader.releaseLock()}blob=new Blob(chunks,{type:mime})}
 else{const bytes=await r.arrayBuffer();if(bytes.byteLength>limit)throw Error('安全上限を超えています');blob=new Blob([bytes],{type:mime})}
 return {blob,mime,url:u.href};
 }finally{clearTimeout(timer);signal?.removeEventListener('abort',abort)}
}
async function decodeImage(blob,allowDemo=false){if(!MIME.has(blob.type)&&!(allowDemo&&blob.type==='image/svg+xml'))throw Error('対応画像ではありません');if(!blob.size||blob.size>LIMIT)throw Error('画像サイズが不正です');const url=URL.createObjectURL(blob);try{const image=new Image();image.src=url;await image.decode();if(!image.naturalWidth||!image.naturalHeight||image.naturalWidth*image.naturalHeight>40000000)throw Error('画像の画素数が安全上限を超えています');return {width:image.naturalWidth,height:image.naturalHeight}}finally{URL.revokeObjectURL(url)}}
async function verifySignature(blob,allowDemo){if(allowDemo&&blob.type==='image/svg+xml')return;
 const b=new Uint8Array(await blob.slice(0,32).arrayBuffer()),str=(i,n)=>String.fromCharCode(...b.slice(i,i+n));let valid=false;
 switch(blob.type){case 'image/png':valid=b.length>=8&&b[0]===137&&str(1,3)==='PNG'&&b[4]===13&&b[5]===10&&b[6]===26&&b[7]===10;break;
 case 'image/jpeg':valid=b[0]===255&&b[1]===216&&b[2]===255;break;case 'image/gif':valid=['GIF87a','GIF89a'].includes(str(0,6));break;
 case 'image/webp':valid=str(0,4)==='RIFF'&&str(8,4)==='WEBP';break;
 case 'image/heic':case 'image/heif':valid=str(4,4)==='ftyp'&&['heic','heix','hevc','hevx','mif1','msf1'].includes(str(8,4));break}
 if(!valid)throw Error('画像形式が一致しません');
}
async function identify(blob,allowDemo=false){await verifySignature(blob,allowDemo);const facts=await decodeImage(blob,allowDemo);const bytes=await blob.arrayBuffer();const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');return {id:'original-'+hash,blob,hash,mime:blob.type,byteCount:blob.size,...facts}}
async function collect(url,origin,signal){
 const r=await fetchAllowed(url,origin,{signal,pageLimit:true});
 if(MIME.has(r.mime)){await verifySignature(r.blob,false);return {title:'画像',urls:[r.url],directBlob:r.blob}}
 if(!['text/html','application/xhtml+xml'].includes(r.mime))throw Error('Webページまたは対応画像ではありません');
 // Inert template: remote markup is never inserted in the document, and no remote script or navigation is run.
 const t=document.createElement('template');t.innerHTML=await r.blob.text();
 if(t.content.querySelector('[data-app030-challenge],form[action*="captcha" i],iframe[src*="captcha" i]')){stoppedOrigins.add(origin);const e=Error('確認画面のため停止しました');e.restricted=true;throw e}
 const list=new Set();let otherOriginCount=0;const base=safeURL(t.content.querySelector('base[href]')?.getAttribute('href')||r.url,r.url);if(!base||base.origin!==origin)throw Error('別の取得元へ移動できません');
 for(const e of t.content.querySelectorAll('img,a[href]')){
 const src=e.localName==='img'?e.getAttribute('src'):e.getAttribute('href');if(!src)continue;
 const u=safeURL(src,base.href);if(!u)continue;
 if(e.localName==='a'&&!/\.(?:jpe?g|png|gif|webp|hei[cf])$/i.test(u.pathname))continue;
 if(u.origin!==origin){otherOriginCount++;continue}
 list.add(u.href);
 if(list.size>=500)break;
 }
 return {title:t.content.querySelector('title')?.textContent?.trim().slice(0,100)||'Webページ',urls:[...list],otherOriginCount};
}
function tokens(value){const u=safeURL(value);if(!u)return [];if(u.search&&!/^\?offset=\d+$/.test(u.search))return [];const parts=[u.pathname,u.search];return parts.flatMap((text,part)=>[...text.matchAll(/%[0-9a-fA-F]{2}|\d+/g)].filter(m=>!m[0].startsWith('%')).map(m=>({part,index:m.index,digits:m[0]})))}
function generate(value,tokenID,start,end,step,limit){const u=safeURL(value),t=tokens(value)[tokenID];if(!u||!t||![start,end,step].every(Number.isSafeInteger)||start<0||end<start||step<=0||Math.floor((end-start)/step)+1>limit)throw Error('範囲が不正です');const result=[];for(let n=start;;){const target=new URL(u.href),text=t.part?u.search:u.pathname,digits=String(n).padStart(t.digits.startsWith('0')?t.digits.length:0,'0'),part=text.slice(0,t.index)+digits+text.slice(t.index+t.digits.length);if(t.part)target.search=part;else target.pathname=part;if(target.origin!==u.origin)throw Error('取得元が変わっています');result.push(target.href);if(end-n<step)break;n+=step}return result}
window.APP030Web={get,put,remove,identify,collect,fetchAllowed,safeURL,tokens,generate,MIME};
})();
