'use strict';
globalThis.FIMEEvalIO=(()=>{
 const text=(tag,value,cls)=>{let e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e};
 const button=(label,fn,cls)=>{let b=text('button',label,cls);b.type='button';b.onclick=fn;return b};
 const field=(label,tag='textarea')=>{let l=text('label',label),i=text(tag);i.setAttribute('aria-label',label);if(tag==='textarea')i.rows=3;l.append(i);return [l,i]};
 function save(name,value,mime='application/json'){
  const a=document.createElement('a'),u=URL.createObjectURL(new Blob([value],{type:mime}));
  a.href=u;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
 }
 function exports(parent,name,value,mime){
  const status=text('p','ファイルが保存されたか「ファイル」アプリで確認してください。保存できない場合はコピーを使えます。','note');
  const details=text('details'),summary=text('summary','保存できない場合：コピー'),area=text('textarea');
  area.value=value;area.readOnly=true;area.rows=4;area.setAttribute('aria-label','書き出しデータ');
  details.append(summary,button('内容をコピー',async()=>{try{await navigator.clipboard.writeText(value);status.textContent='コピーしました。'}catch{area.focus();area.select();status.textContent='選択した内容をコピーしてください。'}}),area);
  parent.append(button('ファイルを保存',()=>save(name,value,mime),'primary'),details,status);
 }
 const randomId=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,'0')).join('');
 const stamp=()=>new Date().toISOString().replace(/[:.]/g,'-');
 const readFile=file=>file.text?file.text():new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(r.result);r.onerror=rej;r.readAsText(file)});
 const csv=rows=>'\ufeff'+rows.map(row=>row.map(v=>{let s=String(v??'');if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'}).join(',')).join('\r\n');
 return {text,button,field,save,exports,randomId,stamp,readFile,csv};
})();
