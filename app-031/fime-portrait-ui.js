'use strict';
(()=>{
const root=document.getElementById('app'),D=globalThis.FIMEPreviewData,P=globalThis.FIMEPortrait;
const e=(tag,txt,cls)=>{const a=document.createElement(tag);if(txt!==undefined)a.textContent=txt;if(cls)a.className=cls;return a};
const add=(p,...x)=>p.append(...x),paper=()=>e('section',undefined,'paper'),btn=(label,fn,cls)=>{const b=e('button',label,cls);b.type='button';b.addEventListener('click',fn);return b};
const text=(p,t,cls)=>p.append(e('p',t,cls)),head=(p,t)=>p.append(e('h2',t));
const labels=['まったく当てはまらない','あまり当てはまらない','どちらともいえない','やや当てはまる','とても当てはまる'];
const names=['A','B','C','D','E','F','G'];let state={answers:Array(120).fill(null),i:0,ref:null};
function show(...nodes){root.replaceChildren(...nodes);window.scrollTo(0,0)}
function home(){
 const h=paper();h.classList.add('hero');add(h,e('div','人物診断・研究試遊','eyebrow'),e('h1','あなたの輪郭を、見つめる。'));text(h,'FIMEの人物診断部分を、物語から独立して確認するための試遊です。');text(h,'まずは架空の人物の結果を読んで、文章の違いを確認できます。','note');
 const samples=paper();head(samples,'結果をすぐに見る');text(samples,'実際に既存の採点方式で計算する7人分の架空回答です。AとEは5領域の得点が同じでも、下位特性が異なります。','note');const g=e('div',undefined,'samples');for(let i=0;i<D.samples.length;i++){const b=btn('人物 '+names[i],()=>result(D.samples[i].answers,D.samples[i].reference,'架空の人物 '+names[i]));if(i===0||i===4)b.append(e('span','比較例 A / E'));g.append(b)}samples.append(g);
 const own=paper();head(own,'自分で回答する');text(own,'原典120項目・5段階回答。これは基準診断の確認用で、本編で120問答える仕様ではありません。政治的な設問が含まれます。','note');own.append(btn('研究用の診断を始める',settings,'primary'));
 const n=paper();head(n,'この試遊について');text(n,'既存の採点・解釈を使用。日本人向けに標準化された検査ではなく、臨床診断や能力判定ではありません。日本語訳は確認中の案です。','note');text(n,'物語・行動診断・世界行き・ミニゲームは未統合です。','note');show(h,samples,own,n);
}
function settings(){
 const p=paper();add(p,btn('‹ 戻る',home,'back'),e('h2','比較規準を選ぶ'));text(p,'原典は年齢・性別で分かれた比較規準を使います。研究用の比較群を選んでください。氏名や実際の生年月日は不要です。','note');
 const s=e('select');s.id='reference';s.setAttribute('aria-label','研究用の比較規準');const blank=e('option','選択してください');blank.value='';s.append(blank);
 for(const sex of ['Male','Female'])for(const [age,label] of [[18,'18〜20歳'],[21,'21〜40歳'],[41,'41〜60歳'],[61,'61歳以上（110歳まで）']]){const o=e('option',(sex==='Male'?'男性群':'女性群')+'・'+label);o.value=sex+'|'+age;s.append(o)}
 p.append(s);text(p,'途中で中断できます。未回答を補うことはありません。','note');const b=btn('回答を始める',()=>{if(!s.value)return;const [sex,age]=s.value.split('|');state={answers:Array(120).fill(null),i:0,ref:{sex,age:Number(age)}};question()},'primary');b.disabled=true;s.addEventListener('change',()=>b.disabled=!s.value);p.append(b);show(p);
}
function question(){
 const i=state.i,q=D.questions[i],p=paper(),r=e('div',undefined,'row');add(r,btn('‹ 前へ',()=>{if(i===0){if(confirm('回答を終了して最初に戻りますか？'))home()}else{state.i--;question()}},'back'),e('span',(i+1)+' / 120','score'));p.append(r);
 const bar=e('div',undefined,'progress'),fill=e('span');fill.style.width=(state.answers.filter(a=>a!==null).length/120*100)+'%';bar.append(fill);p.append(bar);add(p,e('div','普段の自分にどの程度当てはまりますか','note'),e('h1',q.ja,'question'));
 const stack=e('div',undefined,'stack');labels.forEach((l,j)=>stack.append(btn(l,()=>{state.answers[i]=j+1;if(i===119){if(state.answers.every(a=>a!==null))result(state.answers,state.ref,'あなたの回答');else{state.i=state.answers.indexOf(null);question()}}else{state.i++;question()}},state.answers[i]===j+1?'selected':undefined)));p.append(stack);
 const d=e('details');add(d,e('summary','原典の英文'),e('p',q.en,'note'));p.append(d);p.append(btn('中断する',()=>{if(confirm('このページの回答を破棄して戻りますか？'))home()},'back'));show(p);
}
function result(answers,ref,who){
 let r;try{r=P.diagnose(answers,ref)}catch(err){const p=paper();text(p,'結果を表示できませんでした。','error');p.append(btn('最初に戻る',home));show(p);return}
 const uniform=r.score.response_quality.uniform,top=paper();top.classList.add('hero');add(top,e('div',who,'eyebrow'),e('h1',r.report.title));text(top,'IPIP-NEO-120・既存規準による研究結果','note');if(who.startsWith('架空'))text(top,'これはサンプルであり、あなたの診断ではありません。','notice');
 const body=paper();for(const ch of [...r.report.chapters,...r.report.established]){head(body,ch.heading);text(body,ch.text,'paragraph');body.append(e('div',undefined,'separator'))}for(const n of r.report.notes)text(body,n.text,'note');
 const detail=paper();head(detail,'5領域・30特性の詳細');text(detail,uniform?'回答が同一のため、数値のみ参考として表示します。':'方向や数値は比較群内での傾向です。優劣ではありません。','note');
 for(const dom of Object.values(r.score.domains)){const d=e('details'),summary=e('summary',dom.name+'　'+(uniform?'参考値':{high:'高い方向',average:'中間域',low:'低い方向'}[dom.level]));d.append(summary);for(const f of dom.facets){const v=e('div',undefined,'detail');const m=e('div',undefined,'row');add(m,e('strong',f.name),e('span',uniform?'素点 '+f.raw+'/20':'参考百分位 '+f.percentile,'score'));v.append(m);if(!uniform){const bar=e('div',undefined,'meter'),b=e('span');b.style.width=f.percentile+'%';bar.append(b);v.append(bar)}const x=r.report.detail.find(x=>x.axis===f.axis);text(v,x.text,'note');d.append(v)}detail.append(d)}
 const end=paper();head(end,'結び');text(end,r.report.closing,'quote');text(end,r.score.reference_warning,'note');text(end,'行き先名は本編との統合時に決めます。','note');end.append(btn('最初に戻る',home,'primary'));if(who==='あなたの回答')end.append(btn('最後の回答を見直す',()=>{state.i=119;question()},'back'));show(top,body,detail,end);
}
home();
})();
