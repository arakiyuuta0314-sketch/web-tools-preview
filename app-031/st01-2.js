'use strict';
const items=JSON.parse(document.getElementById('items').textContent);
const main=document.getElementById('main');
const starts=new Map();
const reverse=items.map((q,i)=>{if(starts.has(q.f))return !starts.get(q.f);const r=starts.size%2===1;starts.set(q.f,r);return r;});
const core=items.filter(q=>!q.direct), n=core.length;
let step=0, answers=Object.create(null);
function el(tag,val,attrs={},parent=document.getElementById('panel')){
 const n=document.createElement(tag); if(val!=null)n.textContent=val;
 for(const [k,v] of Object.entries(attrs)) n.setAttribute(k,v);
 parent.append(n);return n;
}
function panel(label,title){main.replaceChildren();el('section',null,{id:'panel','aria-labelledby':'title'},main);
 el('div',label,{class:'kicker'});return el('h1',title,{tabindex:'-1',id:'title'});}
function button(parent,label,action,cl='',attrs={}){const x=el('button',label,{type:'button',class:cl,...attrs},parent); x.addEventListener('click',action); return x;}
function focus(h){h.focus({preventScroll:true});window.scrollTo(0,0);}
function intro(move=false, reset=true){
 step=0;if(reset)answers=Object.create(null);const h=panel('FIME / ST01 R102 隔離試作','選び方から、あなたを読む');
 el('p','短い場面を読み、正解ではなく普段の自分に近い方を選んでください。全'+n+'問。'+(items.length>n?'結果の前に、希望すれば短い追加質問にも答えられます。':''));
 el('p','どちらかに近いときは、その近さも選べます。両方ともよく当てはまるか、どちらにも寄らないかも選べます。回答の保存・送信はしません。心理検査ではありません。',{class:'muted'});
 button(el('div',null,{class:'actions'}),'診断を始める',()=>question(),'primary',{'data-action':'start'});if(move)focus(h);
}
function question(move=true){
 const q=items[step], selected=answers[q.id]; if(q.direct){directQuestion(q,move);return;} const h=panel((step+1)+' / '+n,q.p);
 el('progress',null,{max:n,value:step+1,'aria-label':'現在の設問位置'});
 const box=el('div',null,{class:'actions',role:'group','aria-label':'選択肢','data-item':q.id});
 const order=reverse[step]?['b','a']:['a','b'];
 let base=['a','al','b','bl'].includes(selected)?selected[0]:null;
 const options={}, strength={}, other={};
 const sync=()=>{
  const answer=answers[q.id];
  for(const [k,x] of Object.entries(options))x.setAttribute('aria-pressed',String(base===k));
  for(const [k,x] of Object.entries(other))x.setAttribute('aria-pressed',String(answer===k));
  degree.hidden=!base;
  for(const [k,x] of Object.entries(strength))x.setAttribute('aria-pressed',String(answer===base+(k==='slight'?'l':'')));
  next.disabled=!answer;
 };
 for(const k of order)options[k]=button(box,q[k],()=>{
  if(base!==k){base=k;delete answers[q.id];}sync();strength.slight.focus({preventScroll:true});
 },'',{'data-answer':k,'aria-pressed':String(base===k)});
 const degree=el('div',null,{'class':'degree',role:'group','aria-label':'選んだ方への近さ'},box);
 el('div','選んだ方に、どれくらい近い？',{class:'muted'},degree);
 const deg=el('div',null,{class:'grid'},degree);
 for(const [k,l] of [['slight','やや近い'],['clear','はっきり近い']])strength[k]=button(deg,l,()=>{if(base){answers[q.id]=base+(k==='slight'?'l':'');sync();}},'',{'data-degree':k});
 const alt=el('div',null,{class:'alt'},box);
 for(const [k,l] of [['both','両方ともよく当てはまる'],['mid','どちらにも寄らない'],['skip','当てはまらない・保留']])
   other[k]=button(alt,l,()=>{base=null;answers[q.id]=k;sync();},'',{'data-answer':k});
 const nav=el('div',null,{class:'nav'}); button(nav,'戻る',()=>{if(step===0)intro(true,false);else{step--;question();}},'',{'data-action':'back'});
 const next=button(nav,step===n-1?'回答を終える':'次へ',()=>{if(!answers[q.id])return; if(step===n-1){if(items.length===n)result();else additional();}else{step++;question();}},'primary',{'data-action':'next'});sync();
 if(step>0)button(el('div',null,{class:'actions'}),'ここまでの回答で結果を読む',result,'',{'data-action':'finish-early'});
 if(move)focus(h);
}
function additional(){
 const h=panel('FIME / 任意の追加質問','このまま結果を読む？');
 el('p','ここまでで結果を読めます。普段の自分にどれくらい当てはまるかを追加で答えると、今回の場面での選び方と違うところも確かめられます。');
 const box=el('div',null,{class:'actions'});button(box,'追加回答なしで結果を読む',()=>{for(const x of items)if(x.direct)delete answers[x.id];result();},'primary',{'data-action':'read-core'});
 button(box,'普段の傾向も答える（'+(items.length-n)+'問）',()=>{step=n;question();},'',{'data-action':'additional'});
 button(box,'最後の設問に戻る',()=>{step=n-1;question();},'',{'data-action':'back'});
 focus(h);
}
function directQuestion(q,move){
 const h=panel('追加 '+(step-n+1)+' / '+(items.length-n),q.p);
 el('p','普段の自分に、どれくらい当てはまりますか？',{class:'muted'});
 const box=el('div',null,{class:'actions',role:'group','aria-label':'回答','data-item':q.id}),buttons={};
 for(const [k,label] of [['a','よく当てはまる'],['al','やや当てはまる'],['mid','どちらともいえない'],['bl','あまり当てはまらない'],['b','当てはまらない'],['skip','保留・答えない']])
   buttons[k]=button(box,label,()=>{
     answers[q.id]=k;for(const [j,x] of Object.entries(buttons))x.setAttribute('aria-pressed',String(j===k));next.disabled=false;
   },'',{'data-answer':k,'aria-pressed':String(answers[q.id]===k)});
 const nav=el('div',null,{class:'nav'});
 button(nav,'戻る',()=>{if(step===n)additional();else{step--;question();}},'',{'data-action':'back'});
 const next=button(nav,step===items.length-1?'結果を読む':'次へ',()=>{if(!answers[q.id])return;if(step===items.length-1)result();else{step++;question();}},'primary',{'data-action':'next'});
 next.disabled=!answers[q.id];button(el('div',null,{class:'actions'}),'ここまでで結果を読む',result,'',{'data-action':'finish-early'});if(move)focus(h);
}
function result(){
 const coreAnswers=Object.fromEntries(core.filter(q=>Object.hasOwn(answers,q.id)).map(q=>[q.id,answers[q.id]])), before=Fime.evaluate(core,coreAnswers), r=FimePortrait.compose(items,answers,before,FimeSignals.evaluate(answers),{mode:FIME_R102_MODE}),h=panel('FIME / あなたの結果',r.title);
 const portrait=el('div',null,{id:'portrait'});
 for(const p of r.paragraphs){
   const cut=p.indexOf('\n'); if(cut<0)el('p',p,{},portrait);
   else {el('h2',p.slice(0,cut).replace(/。$/,''),{},portrait);el('p',p.slice(cut+1),{},portrait);}
 }
 const detail=el('details',null,{id:'grounds'}); el('summary','結果の根拠を読む',{},detail);
 if(!r.details.length)el('p','ここから特定の傾向を読むだけの材料はありません。',{},detail);
 const byId=new Map(items.map(q=>[q.id,q]));
 const shown=new Set();
 for(const a of r.details){const row=el('article',null,{},detail);el('h2',a.title,{},row);el('p',a.text,{},row);
   const fresh=a.ids.filter(id=>byId.has(id)&&answers[id]&&answers[id]!=='skip'&&!shown.has(id));
   if(fresh.length){const ul=el('ul',null,{},row); for(const id of fresh){const q=byId.get(id), k=answers[id]; shown.add(id); if(!q||!k||k==='skip')continue;el('li',q.p+' → '+(q.direct?({a:'よく当てはまる',al:'やや当てはまる',mid:'どちらともいえない',bl:'あまり当てはまらない',b:'当てはまらない'}[k]):k==='both'?'両方ともよく当てはまる':k==='mid'?'どちらにも寄らない':q[k[0]]+(k.length===2?'（やや近い）':'（はっきり近い）')),{},ul);}}
 }
 el('p','この結果は、回答で選んだ範囲からの読み取りです。性格を測定・確定するものではありません。',{class:'muted'});
 const nav=el('div',null,{class:'nav'});button(nav,'回答に戻る',()=>question(),'',{'data-action':'edit'});button(nav,'最初からやり直す',()=>intro(true),'primary',{'data-action':'restart'});focus(h);
}
intro();
