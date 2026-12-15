'use strict';
(()=>{
const IO=FIMEEvalIO,{text,button,field,exports}=IO,root=document.getElementById('app');
let pack=null,reflection=null,answers=null,key=null,loadGeneration=0;
const questions=['私が実際に選んだことが正しく描かれている','自分らしいと感じる','自分について今まで気づかなかったことを考えられた','決めつけられたと感じた','読んでいて不快だった','問いを読んで、もう少し自分について考えたいと思った'];
const preLabels=['いちばん自分らしかった選択','自分らしくなかった、または迷った選択','印象に残った人'];
const afterLabels=['友だちに見せたい版と理由','もう一度遊ぶなら選び直したい場面','自分らしかった選択が出た版','翌日も覚えていた一文（任意）','その一文を日常で思い出したか（任意）'];
const freeLabels=['別の読み・読み筋への感想','一番心に残った一文','事実と違う、または言い過ぎの一文','読んで止まった・引っかかった一文'];
function persist(){try{localStorage.setItem(key,JSON.stringify(answers));return true}catch{return false}}
function makePanel(title){const p=text('section',undefined,'paper');p.append(text('h1',title));return p}
function valid(v){return v&&v.schema==='fime-blind-r18-v1'&&/^[a-f0-9]{24}$/.test(v.logId)&&typeof v.packetId==='string'&&Array.isArray(v.versions)&&v.versions.length===3&&v.versions.every((x,i)=>x.code==='版'+(i+1)&&typeof x.title==='string'&&typeof x.summary==='string'&&typeof x.world==='string'&&typeof x.observation==='string'&&Array.isArray(x.chapters)&&x.chapters.every(c=>typeof c.heading==='string'&&typeof c.paragraph==='string'))}
function load(){
 const p=makePanel('FIME｜読み比べ');p.append(text('p','比較用のJSONを選んでください。記録や回答は外部へ送信されません。'));
 const [l,i]=field('読み比べ用JSON','input');i.type='file';i.accept='.json,application/json';const status=text('p','','note');
 i.onchange=async()=>{const gen=++loadGeneration;try{let v=JSON.parse(await IO.readFile(i.files[0]));if(gen!==loadGeneration)return;if(!valid(v))throw Error('形式が違います');pack=v;key='FIME-R18-'+v.packetId;reflection=null;answers={pre:['','',''],versions:Array.from({length:3},()=>({ratings:Array(6).fill(''),reading:'',free:Array(4).fill('')})),after:Array(5).fill('')};try{const old=JSON.parse(localStorage.getItem(key)||'null');if(old&&old.versions?.length===3&&old.pre?.length===3&&old.after?.length===5)answers=old}catch{}preScreen()}catch(e){status.textContent='読み込めませんでした：'+e.message}};
 p.append(l,status);root.replaceChildren(p);
}
function preScreen(){
 const p=makePanel('診断を読む前の記録');p.append(text('p','遊び終えた直後の自分用メモを貼り付けるか、下の欄に入力してください。空欄も可。C版作成者には渡しません。'));
 const [l,i]=field('感想JSON（任意）','input');i.type='file';i.accept='.json,application/json';const status=text('p','','note');
 const fields=preLabels.map((s,j)=>{const [l,f]=field(s);f.value=answers.pre[j]||'';f.oninput=()=>{answers.pre[j]=f.value;persist()};return [l,f]});
 i.onchange=async()=>{try{const v=JSON.parse(await IO.readFile(i.files[0]));if(v.schema!=='fime-reflection-r18-v1'||v.logId!==pack.logId||!Array.isArray(v.answers)||v.answers.length!==3||!v.answers.every(x=>typeof x==='string'))throw Error('このプレイ記録の感想ファイルではありません');answers.pre=v.answers.slice();fields.forEach((x,j)=>x[1].value=answers.pre[j]);persist();status.textContent='感想を読み込みました。'}catch(e){status.textContent=e.message}};
 const [nl,ni]=field('メモアプリから貼り付け（任意）');
 const paste=button('メモを読み込む',()=>{
  const v=ni.value.replace(/\r\n/g,'\n'),id=v.match(/^記録ID：([a-f0-9]{24})$/m)?.[1];
  if(id!==pack.logId){status.textContent='このプレイ記録のメモではありません。下の欄へ個別に入力することもできます。';return;}
  const a=preLabels.map((label,j)=>'【'+(j+1)+'】'+label+'\n'),positions=a.map(k=>v.indexOf(k));
  if(positions.some(n=>n<0)||positions[0]>=positions[1]||positions[1]>=positions[2]){status.textContent='メモの形式が違います。下の欄へ個別に入力してください。';return;}
  answers.pre=a.map((k,j)=>v.slice(positions[j]+k.length,j===2?v.length:positions[j+1]).replace(/\n{2}$/,''));
  fields.forEach((x,j)=>x[1].value=answers.pre[j]);persist();status.textContent='メモを読み込みました。';
 });
 p.append(nl,paste,l,status,...fields.map(x=>x[0]),button('三つの版を読む',()=>{persist();compare()},'primary'));root.replaceChildren(p);
}
function select(label,values,value,onchange){const l=text('label',label),s=text('select');s.setAttribute('aria-label',label);for(const [id,title] of values){const o=text('option',title);o.value=id;s.append(o)}s.value=value;s.onchange=()=>onchange(s.value);l.append(s);return l}
function compare(){
 const p=makePanel('三つの診断を読み比べる');p.append(text('p','版名は伏せています。どれも正解というわけではありません。回答は任意で、後から修正できます。'));
 const nodes=[p];
 for(let j=0;j<3;j++){
  const v=pack.versions[j],a=answers.versions[j],s=text('section',undefined,'paper hero');
  s.append(text('div',v.code,'eyebrow'),text('h1',v.title),text('div',v.summary,'story'));
  for(const ch of v.chapters){let box=text('div',undefined,'sub');box.append(text('h2',ch.heading),text('div',ch.paragraph,'story'));s.append(box)}
  s.append(text('div',v.observation,'story'),text('div',v.world,'world'),text('p','物語上の暫定診断。標準化された心理検査ではありません。','note'));
  const form=text('div',undefined,'sub');form.append(text('h2',v.code+' の感想'),text('p','1＝そう思わない、5＝そう思う。空欄・分からないも可。','note'));
  questions.forEach((q,k)=>form.append(select(q,[['','未回答'],['1','1'],['2','2'],['3','3'],['4','4'],['5','5'],['不明','分からない']],a.ratings[k],z=>{a.ratings[k]=z;persist()})));
  form.append(select('読み筋への反応',[['','未回答'],['A','Aに近い'],['B','Bに近い'],['両方','両方'],['どちらでもない','どちらでもない'],['不明','分からない'],['対象外','読み筋がない／対象外']],a.reading,z=>{a.reading=z;persist()}));
  freeLabels.forEach((q,k)=>{const [l,i]=field(q);i.value=a.free[k]||'';i.oninput=()=>{a.free[k]=i.value;persist()};form.append(l)});
  s.append(form);nodes.push(s);
 }
 const finish=makePanel('三つを読んだあと');
 afterLabels.forEach((q,k)=>{const [l,i]=field(q);i.value=answers.after[k]||'';i.oninput=()=>{answers.after[k]=i.value;persist()};finish.append(l)});
 finish.append(button('回答CSVを準備',()=>{
  const cols=['匿名ログID','比較パケットID','版コード','提示順',...preLabels,...questions,'読み筋',...freeLabels,...afterLabels];
  const rows=pack.versions.map((v,j)=>[pack.logId,pack.packetId,v.code,j+1,...answers.pre,...answers.versions[j].ratings,answers.versions[j].reading,...answers.versions[j].free,...answers.after]);
  const value=IO.csv([cols,...rows]);saveArea.replaceChildren();exports(saveArea,'FIME_answers_'+pack.logId+'.csv',value,'text/csv;charset=utf-8');
 },'primary'));
 const saveArea=text('div');finish.append(saveArea,text('p',persist()?'回答はこのブラウザ内にも保存されます。':'端末内保存は利用できません。ページを閉じる前にCSVを書き出してください。','note'),button('読む前の記録を修正',preScreen));
 nodes.push(finish);root.replaceChildren(...nodes);window.scrollTo(0,0);
}
load();
})();
