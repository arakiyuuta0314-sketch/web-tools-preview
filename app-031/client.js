'use strict';
const Fime=(()=>{
 const editions={ST01:'ST01-R87-発車口.2',ST02:'ST02.R87.F2',ST03:'03R89.3',ST04:'04R87-Pier-2',ST05:'FIME-ST05-R87-Cut4'};
 const names=Object.keys(editions), ttl=7200000;
 const random=n=>crypto.getRandomValues(new Uint8Array(n));
 const enc=new TextEncoder(), keyName='preview:app-031:fime:R92:sealed-v1';
 const b64=a=>btoa(String.fromCharCode(...a)), bytes=s=>Uint8Array.from(atob(s),ch=>ch.charCodeAt(0));
 const check=v=>{if(!v)throw Object.assign(new Error('stale'),{status:409})};
 function blank(c,status='new'){return {chapter:c,version:editions[c],revision:b64(random(18)),status,choices:[],scene:{title:'',body:'',reaction:'',meta:''},result:null}}
 const fresh=()=>Object.fromEntries(names.map(c=>[c,[blank(c),[]]]));
 let slots=fresh(),key=null,salt=null,saved=null,worker=null,chapter=null,last=Date.now(),timer;
 function stop(){worker?.terminate();worker=null;chapter=null}
 function forget(){key=salt=saved=null}
 function stored(){
  const raw=localStorage.getItem(keyName);
  if(!raw)return null;
  try{const box=JSON.parse(raw);if(Number.isSafeInteger(box.until)&&box.until<=Date.now()){localStorage.removeItem(keyName);return null}}catch{}
  return raw;
 }
 function expire(){
  if(Date.now()-last<ttl)return false;
  stop();slots=fresh();forget();try{stored()}catch{}
  last=Date.now();return true;
 }
 function schedule(){
  clearTimeout(timer);
  timer=setTimeout(()=>{if(!busy&&expire()){$('check').close();$('safe').close();home()}else schedule()},Math.max(1000,last+ttl-Date.now()+25));
 }
 window.addEventListener('pageshow',()=>{if(!busy&&expire())home()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!busy&&expire()){$('check').close();$('safe').close();home()}});
 async function derive(pass,s){
  const p=await crypto.subtle.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',salt:s,iterations:600000,hash:'SHA-256'},p,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
 }
 const alg=(iv,until)=>({name:'AES-GCM',iv,additionalData:enc.encode(keyName+':'+until)});
 async function persist(data){
  if(!key)return;
  const rows=names.map(c=>[editions[c],data[c][0].status,data[c][1]]);
  const until=last+ttl,iv=random(12);
  const buf=await crypto.subtle.encrypt(alg(iv,until),key,enc.encode(JSON.stringify(rows)));
  const box=JSON.stringify({until,salt:b64(salt),iv:b64(iv),cipher:b64(new Uint8Array(buf))});
  if(saved!==stored())throw new Error('other tab');
  localStorage.setItem(keyName,box);saved=box;
 }
 async function unlock(raw,pass){
  const box=JSON.parse(raw),s=bytes(box.salt),iv=bytes(box.iv);
  check(s.length===16&&iv.length===12&&box.until>Date.now()&&box.until<=Date.now()+ttl);
  const k=await derive(pass,s);
  const rows=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt(alg(iv,box.until),k,bytes(box.cipher))));
  check(Array.isArray(rows)&&rows.length===names.length);
  const next=fresh();
  names.forEach((c,i)=>{
   const [version,status,route]=rows[i];
   check(version===editions[c]&&['new','playing','result','declined'].includes(status)&&Array.isArray(route)&&route.every(n=>Number.isSafeInteger(n)&&n>0));
   check(['playing','result'].includes(status)||!route.length);
   next[c]=[blank(c,status),route];
  });
  check(raw===stored());key=k;salt=s;saved=raw;last=Date.now();
  try{await persist(next)}catch(e){forget();throw e}
  stop();slots=next;
 }
 function compute(c,payload){
  if(chapter!==c){stop();worker=new Worker('./worker.js?_previewAsset=1');chapter=c}
  return new Promise((resolve,reject)=>{
   const fail=()=>{clearTimeout(t);stop();reject(new Error('worker'))};
   const t=setTimeout(fail,90000);
   worker.onerror=fail;worker.onmessageerror=fail;
   worker.onmessage=({data})=>{clearTimeout(t);if(data.ok)resolve(data.value);else fail()};
   worker.postMessage({...payload,chapter:c});
  });
 }
 async function request(path,q){
  if(expire()&&path!=='chapters')check(false);
  last=Date.now();schedule();
  if(path==='chapters')return {chapters:names.map(c=>({chapter:c,status:slots[c][0].status}))};
  const c=q?.chapter||new URLSearchParams(path.split('?')[1]).get('chapter');
  check(names.includes(c));
  const [view,route]=slots[c];
  if(path==='state?chapter='+c){
   if((view.status==='result'&&!view.result)||(view.status==='playing'&&!view.choices.length)){
    const rebuilt=await compute(c,{op:'restore',route});
    check(rebuilt[0].status===view.status&&rebuilt[0].version===editions[c]);slots[c]=rebuilt;
   }
   return slots[c][0];
  }
  check(view.revision===q.revision&&view.version===editions[c]);
  let next;
  if(path==='reset'||path==='decline'){
   check(path==='reset'||view.status==='result');
   next=[blank(c,path==='reset'?'new':'declined'),[]];
  }else{
   check((path==='start'&&view.status==='new')||(path==='choose'&&view.status==='playing'&&view.choices.some(x=>x.id===q.choice)));
   next=await compute(c,{op:path,route,view,q});
   check(next[0].version===editions[c]&&next[0].chapter===c);
  }
  const future={...slots,[c]:next};
  try{await persist(future)}catch{throw Object.assign(new Error('save'),{status:507})}
  slots=future;return next[0];
 }
 function controls(parent){
  const panel=el('div','save-panel');
  let raw;
  try{raw=stored()}catch{parent.append(el('p','footnote','このブラウザでは記録を保存できません。'));return}
  if(key&&raw!==saved)forget();
  const dlg=$('safe'),pwd=$('phrase'),go=$('doSafe'),error=$('safeError');
  function dialog(action){
   const clear=action==='clear',load=action==='load';
   $('safeTitle').textContent=clear?'保存した記録を消しますか？':load?'保存した続きから':'このブラウザに保存';
   const changed=names.some(c=>slots[c][0].status!=='new');
   $('safeInfo').textContent=clear?'保存済みの五つの記録を削除します。今開いている場面はこのタブだけに残ります。':load?(changed?'保存済みの記録で、今のタブの進み具合をすべて置き換えます。':'保存時の合言葉を入力してください。'):'五つの物語の選択順を暗号化し、以後は選ぶたびに自動保存します。合言葉は保存しません。忘れると復元できません。ほかで使っていない長い合言葉にしてください。';
   pwd.hidden=clear;pwd.value='';pwd.autocomplete='off';error.textContent='';
   go.textContent=clear?'記録を削除':load?'開いて続ける':'保存を始める';
   go.onclick=async()=>{
    if(go.disabled)return;
    let pass=pwd.value;
    if(!clear&&!load&&Array.from(pass.trim()).length<10){error.textContent='10文字以上の合言葉を入力してください。';return}
    go.disabled=true;$('safeBack').disabled=true;dlg.oncancel=e=>e.preventDefault();
    try{
     if(clear){check(raw===stored());localStorage.removeItem(keyName);forget()}
     else if(load)await unlock(raw,pass);
     else{
      check(!stored());salt=random(16);key=await derive(pass,salt);last=Date.now();
      try{await persist(slots)}catch(e){forget();throw e}
     }
     dlg.close();home();
    }catch{error.textContent=load?'合言葉が違うか、記録が期限切れです。':'保存場所を確認して、もう一度お試しください。'}
    finally{pass='';pwd.value='';go.disabled=false;$('safeBack').disabled=false;dlg.oncancel=null}
   };
   dlg.onclose=()=>{pwd.value='';go.onclick=null};
   $('safeBack').onclick=()=>dlg.close();dlg.showModal();if(!clear)pwd.focus();
  }
  if(key)panel.append(el('p','footnote','選択するたびに暗号化して保存中です。'));
  else if(raw)panel.append(btn('保存した続きから',()=>dialog('load'),'unlock'));
  else panel.append(btn('続きの自動保存を使う',()=>dialog('save'),'save'));
  if(raw)panel.append(btn('保存した記録を消す',()=>dialog('clear'),'erase'));
  panel.append(el('p','footnote',key?'最後の保存から2時間で期限切れになります。':'自動保存しない場合、続きはこのタブだけに残り、再読み込みや2時間の無操作で消えます。保存した記録も最後の保存から2時間で期限切れになります。'));
  parent.append(panel);
 }
 return {request,controls};
})();