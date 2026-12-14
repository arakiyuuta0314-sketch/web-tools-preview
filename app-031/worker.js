'use strict';
// A fresh guest interpreter per active chapter. All network paths are fixed; never send a choice.
const assets=[
  './vendor/pyodide.asm.wasm?_previewAsset=4',
  './vendor/python_stdlib.zip?_previewAsset=4',
  './vendor/pyodide-lock.json?_previewAsset=4',
  './engine.zip?_previewAsset=4'
].map(v=>new URL(v,location.href));
const get=self.fetch.bind(self);
self.fetch=async value=>{
 const u=new URL(value instanceof Request?value.url:value,location.href);
 const dest=assets.find(a=>a.origin===u.origin && a.pathname===u.pathname);
 if(!dest)throw new Error('Unavailable resource');
 const res=await get(dest.href,{mode:'same-origin',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'});
 if(!res.ok)throw new Error('Content unavailable');
 return res;
};
async function runtime(){
 importScripts('./vendor/pyodide.js?_previewAsset=4','./vendor/pyodide.asm.js?_previewAsset=4');
 const [py,bytes]=await Promise.all([
  loadPyodide({indexURL:new URL('vendor/',location.href).href,stdout:()=>{},stderr:()=>{}}),
  fetch(assets[3]).then(r=>r.arrayBuffer())
 ]);
 const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),n=>n.toString(16).padStart(2,'0')).join('');
 if(digest!=='4cbdd6993aaab4891691282827197ac8f6690bb5532909590cc1089f5429a9e2')throw new Error('Edition mismatch');
 py.unpackArchive(bytes,'zip',{extractDir:'/fime'});
 py.runPython("import sys; sys.dont_write_bytecode=True; sys.path.insert(0, '/fime/bridge'); from adapter import play_web");
 return py.globals.get('play_web');
}
let ready;
self.onmessage=async event=>{
 try{
  const op=await(ready??=runtime());
  self.postMessage({ok:true,value:JSON.parse(op(JSON.stringify(event.data)))});
 }catch(e){self.postMessage({ok:false});}
};