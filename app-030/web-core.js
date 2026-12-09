/* Web trial only: original image bytes live in an app-specific IndexedDB. */
(()=>{
'use strict';
const DB='app030-web-originals-v1', STORE='originals';
let dbPromise;
function open(){return dbPromise??=new Promise((resolve,reject)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>r.result.createObjectStore(STORE,{keyPath:'id'});r.onsuccess=()=>resolve(r.result);r.onerror=()=>{dbPromise=null;reject(r.error)};r.onblocked=()=>{dbPromise=null;reject(Error('保存領域が使用中です'))}})}
async function tx(mode,fn){const db=await open();return new Promise((resolve,reject)=>{let t=db.transaction(STORE,mode),r=fn(t.objectStore(STORE));t.oncomplete=()=>resolve(r.result);t.onabort=t.onerror=()=>reject(t.error||r.error||Error('保存できません'))})}
const get=id=>tx('readonly',s=>s.get(id)),put=value=>tx('readwrite',s=>s.put(value)),remove=id=>tx('readwrite',s=>s.delete(id));
function safeURL(value,base=undefined){try{const u=new URL(value,base);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)return null;u.hash='';return u}catch{return null}}
const isImage=mime=>mime.startsWith('image/');
async function fetchAllowed(url,origin,{signal}={}){
 const u=safeURL(url);if(!u)throw Error('URLが不正です');
 // Browser-native CORS, redirect and mixed-content behavior; no proxy or bypass.
 const r=await fetch(u.href,{signal});
 if(!r.ok){const e=Error('取得できませんでした（HTTP '+r.status+'）');e.status=r.status;throw e}
 const blob=await r.blob();
 return {blob,mime:blob.type.split(';')[0].toLowerCase(),url:r.url||u.href};
}
async function decodeImage(blob){if(!isImage(blob.type)||!blob.size)throw Error('対応画像ではありません');const url=URL.createObjectURL(blob);try{const image=new Image();image.src=url;await image.decode();if(!image.naturalWidth||!image.naturalHeight)throw Error('画像を読み込めません');return {width:image.naturalWidth,height:image.naturalHeight}}finally{URL.revokeObjectURL(url)}}
async function identify(blob){const facts=await decodeImage(blob);const bytes=await blob.arrayBuffer();const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');return {id:'original-'+hash,blob,hash,mime:blob.type,byteCount:blob.size,...facts}}
async function collect(url,origin,signal){
 const r=await fetchAllowed(url,origin,{signal});
 if(isImage(r.mime)){return {title:'画像',urls:[r.url],directBlob:r.blob}}
 if(!['text/html','application/xhtml+xml'].includes(r.mime))throw Error('Webページまたは対応画像ではありません');
 // Inert template: remote markup is never inserted in the document, and no remote script or navigation is run.
 const t=document.createElement('template');t.innerHTML=await r.blob.text();
 const list=new Set();const base=safeURL(t.content.querySelector('base[href]')?.getAttribute('href')||r.url,r.url);if(!base)throw Error('URLが不正です');
 for(const e of t.content.querySelectorAll('img,a[href]')){
 const src=e.localName==='img'?e.getAttribute('src'):e.getAttribute('href');if(!src)continue;
 const u=safeURL(src,base.href);if(!u)continue;
 if(e.localName==='a'&&!/\.(?:jpe?g|png|gif|webp|hei[cf])$/i.test(u.pathname))continue;
 list.add(u.href);
 }
 return {title:t.content.querySelector('title')?.textContent?.trim().slice(0,100)||'Webページ',urls:[...list]};
}
function tokens(value){const u=safeURL(value);if(!u)return [];const parts=[u.pathname,u.search];return parts.flatMap((text,part)=>[...text.matchAll(/%[0-9a-fA-F]{2}|\d+/g)].filter(m=>!m[0].startsWith('%')).map(m=>({part,index:m.index,digits:m[0]})))}
function generate(value,tokenID,start,end,step){const u=safeURL(value),t=tokens(value)[tokenID];if(!u||!t||![start,end,step].every(Number.isSafeInteger)||start<0||end<start||step<=0)throw Error('範囲が不正です');const result=[];for(let n=start;;){const target=new URL(u.href),text=t.part?u.search:u.pathname,digits=String(n).padStart(t.digits.startsWith('0')?t.digits.length:0,'0'),part=text.slice(0,t.index)+digits+text.slice(t.index+t.digits.length);if(t.part)target.search=part;else target.pathname=part;if(target.origin!==u.origin)throw Error('取得元が変わっています');result.push(target.href);if(end-n<step)break;n+=step}return result}
window.APP030Web={get,put,remove,identify,collect,fetchAllowed,safeURL,tokens,generate,isImage};
})();
