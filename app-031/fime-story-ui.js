'use strict';
(()=>{
const D=FIMEStory,R=FIMEStoryReport,T=FIMETime,root=document.getElementById('app');
const TEST_TOOLS_ENABLED=document.querySelector('meta[name="fime-test-tools"]')?.content==='enabled';
let S=null;
const e=(tag,text,cls)=>{const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x};
const button=(t,f,cls)=>{const b=e('button',t,cls);b.type='button';b.onclick=f;return b};
const sub=t=>String(t||'').replaceAll('【診断差し替え：DX-03 行き先名】〇〇の世界',S?.result?.world||'').replaceAll('〇〇の世界',S?.result?.world||'').replaceAll('【診断差し替え：DX-04】△△の世界',S?.result?.tanabe||'').replaceAll('△△の世界',S?.result?.tanabe||'').replaceAll('{名前}',S?.name||'あなた').replaceAll('【差し替え：主人公の行動の事実を一つ】',fact()).replaceAll('【DX-04 タナベの行き先名】の世界',S?.result?.tanabe||'').replaceAll('【DX-03 主人公の行き先名】の世界',S?.result?.world||'');
function render(title,body,opts,meta={}){
 if(S&&S.day<=6)title=title.replace(/日目の夜$/,'日目の晩').replace(/^最後の夜$/,'最後の晩');
 const p=e('section',undefined,'paper'+(meta.hero?' hero':'')),bar=e('div',undefined,'daybar');
 if(S){bar.append(e('span',S.day===0?'序章':S.day===8?'八日目':S.day+'日目','eyebrow'),e('span',S.day>=1&&S.day<=7?'時刻 '+T.format(S.minute):'●'.repeat(Math.min(S.day,7))+'○'.repeat(7-Math.min(S.day,7)),'holes'));p.append(bar);if(S.testAll)p.append(e('p','テスト用：時間不足の行動も確認','note'))}
 p.append(e('h1',title));if(body)p.append(e('div',sub(body),'story'));
 const box=e('div',undefined,meta.menu?'menu':'stack');
 for(const [label,fn,cls,blocked] of opts){const b=button(sub(label),()=>{if(blocked)return;for(const x of box.querySelectorAll('button'))x.disabled=true;fn()},cls);b.disabled=!!blocked;if(blocked)b.title='残り時間不足';box.append(b)}
 p.append(box);root.dataset.choice=meta.choice||'';root.dataset.menu=meta.menu?'yes':'';root.dataset.scene=meta.scene||'';root.replaceChildren(p);window.scrollTo(0,0)
}
const screen=(title,body,opts,meta={})=>new Promise(resolve=>render(title,body,opts.map(([l,v,c,blocked])=>[l,()=>resolve(v),c,blocked]),meta));
function lines(id,ranges){
 const a=[];for(let r of String(ranges).split(',')){if(!r)continue;const direct=r.startsWith('@');if(direct)r=r.slice(1);const [n,m=n]=r.split('-').map(Number);for(let i=n;i<=m;i++){const t=D[id].lines[direct?i:D[id].legacy[i]];if(typeof t==='string')a.push(t)}}
 return a
}
async function show(id,ranges,transform=x=>x){
 const a=lines(id,ranges).map(transform).filter(Boolean).flatMap(t=>S?.bellDay===S.day&&id.startsWith('SC-D')&&id.endsWith('-N')&&t.startsWith('鐘が鳴った。')?['布団に戻ると、もう一度、まぶたが重くなった。']:S?.bellDay===S.day&&id.startsWith('SC-D')&&id.endsWith('-N')&&['七つ。','最後の、七つ。'].includes(t)?[]:[t]);
 // Page by paragraph count only. Never slice, summarize or rewrite prose.
 for(let i=0;i<a.length;i+=5)await screen(D[id].title,a.slice(i,i+5).join('\n\n'),[['次へ',true,'primary']],{scene:id});
}
async function pick(id,n=1,filter,overrides={}){
 const key=id+'-C'+n,rows=D[id].choices[key];if(!rows)throw Error('missing '+key);
 const offered=rows.filter(o=>!filter||filter.includes(o.id));
 const v=await screen(D[id].title,'',offered.map(o=>[overrides[o.id]||o.label,o.id]),{choice:key,scene:id});
 const o=offered.find(x=>x.id===v);
 S.events.push({day:S.day,scene:id,choiceId:key,optionId:v,label:overrides[v]||o.label,eligible:o.eligible,after:!!S.result,presented:offered.map(x=>x.id),opportunity:S.events.length+1,minute:S.minute??null,actionId:S.action?.id??null,place:S.place??null});
 S.choices[key]=v;return v
}
async function b(id,n,before,branches,after,filter,overrides){if(before)await show(id,before);const v=await pick(id,n,filter,overrides);if(branches[v])await show(id,branches[v]);if(after)await show(id,after);return v}
async function inspect(id,items){
 const seen=new Set();
 while(true){const v=await screen(D[id].title,'調べる',items.map(([i,l])=>[l+(seen.has(i)?' ✓':''),i]).concat([['先へ進む',null,'primary']]),{scene:id});if(v===null)return;const first=!seen.has(v);seen.add(v);if(first&&S.action){S.action.inspected??=[];S.action.inspected.push({scene:id,line:v})}const item=items.find(x=>x[0]===v);await show(id,String(v),t=>t.replace(/^.*?：/,'').replace(/（※.*?）/g,''));if(item[2])item[2]();}
}
const selected=(id,n=1)=>S.choices[id+'-C'+n];
const mio=()=>S.day>=1&&S.day<=5&&selected('SC-D1-E1')==='a';
const stripNote=x=>x.replace(/（(?:この場面|小舟に乗る|二回目の|未訪問の|SC-D7-M-C2).*?）/g,'');
async function mioLine(id,n){if(mio()){const a=Object.entries(D[id].lines).find(([k,v])=>typeof v==='string'&&Number(k)>=n-1&&Number(k)<=n+2&&(v.includes('ミオ「')||v.includes('ミオ（小声で）')));if(a)await show(id,'@'+a[0],stripNote)}}
const seen=id=>S.visits.some(x=>x.id===id);
const count=id=>S.visits.filter(x=>x.id===id).length;
const apNames=['二番目屋','失せ物屋','とけい質','面屋','天気屋','ききみみ堂','写真館','駄菓子屋','壺屋','銭湯'];
const apId=n=>'SC-AP-'+String(n).padStart(2,'0');
const apName=id=>apNames[Number(id.slice(-2))-1];
const names={'SC-D1-E1':'ミオと地図を広げる','SC-D1-E2':'土手のタナベ','SC-IN-01':'宿の開かずの間','EP-01':'迷い路地','EP-02':'天気屋','EP-03':'失せ物屋','EP-04':'ききみみ堂','EP-05':'二番目屋','EP-06':'とけい質','EP-07':'銭湯','EP-08':'土手の釣り人','EP-09':'駄菓子屋','EP-10':'面屋','SC-D2-E1':'路地の写真屋','SC-D4-E1':'面屋のゲン','SC-D6-E1':'手紙を書く店主たち','SC-HD-01':'道祖神','SC-YR-06':'におい屋'};
function fact(){if(!S)return '';if(S.festDone==='shop')return '祭りで店を出してた';if(S.festDone==='help')return '祭りで店を手伝ってた';if(S.festDone==='watch')return '祭りを見物してた';if(S.ap.size)return apName([...S.ap][0])+'で弟子をやってた';const n=count('haru');if(n)return '川向こうに'+n+'回行ってた';for(const x of S.visits){if(names[x.id])return names[x.id]+'に行ってた'}return '毎晩、ここで飯を食べてた'}
async function prologue(){
 await show('SC-P00','17');
 await show('SC-P01','6-18');await inspect('SC-P01',[[21,'時刻表'],[22,'切符'],[23,'川']]);
 await b('SC-P01',1,'25-31',{a:'38-40',b:'42',c:'44-45'},'47-53');
 await b('SC-P01',2,'',{b:'59-61'});
 await b('SC-P02',1,'8-18',{a:'25-26',b:'28',c:'30'},'32-36');
 const v=await b('SC-P03',1,'6-34',{});
 let went=false;if(v==='b')went=await cross(true);
 if(!went)await b('SC-P03a',1,'6-30',{a:'36-37',b:'39'},'41');
 await show('SC-P04','6-14');await inspect('SC-P04',[[17,'看板の板']]);await show('SC-P04','19-29');await show('SC-P05','8-40');
 S.room=await b('SC-P06',1,'6-16',{},'24');await b('SC-P06',2,'',{a:'30-32',b:'34'},'36-40,44-52')
}
async function cross(prologue=false,secret=false){
 if(secret){S.boats++;await show('SC-EX03b','8-10');await show('SC-EX03b',S.boats===1?'16-27':S.boats===2?'33-46':'52',x=>x.replace(/^例：「/,'').replace(/」$/,''))}
 else if(S.crosses){await mioLine('SC-EX01',14);await show('SC-EX01','21,27-31')}
 else{await show('SC-EX01','8-10');await mioLine('SC-EX01',14);if(await pick('SC-EX01')!=='a')return false;await show('SC-EX01','16-18');if(prologue)await show('SC-EX01','25');await show('SC-EX01','27-31')}
 if(!secret)S.crosses++;
 if(!prologue&&S.haruEntered&&!S.haruRegistered){await show('SC-HR-01b','6-16');S.haruRegistered=true}else if(!S.haruEntered){await show('SC-HR-01','6-28');if(prologue)await show('SC-HR-01','31-36');else await show('SC-HR-01',S.haruEntered?'39,41,42-54':'39-40,42-54');S.haruEntered=true;
 if(prologue)await b('SC-HR-01a',1,'6-8',{a:'15-16',b:'18',c:'20-21'},'23-29');else{await show('SC-HR-01b','6-16');S.haruRegistered=true}}
 if(!prologue){S.place='haru';S.visits.push({id:'haru',day:S.day})}return true
}
async function morning(d){
 if(S.headline&&S.headlineDay===d){await show('SC-YR-01',{a:'22-24',b:'26-27',c:'29-30',d:'32-34'}[S.headline]+',36')}
 if(S.manekiDay===d)await show('SC-CH-01b','9');
 if(d===1){await b('SC-D1-M',1,'6-8,'+(S.room==='a'?'10':'11')+',13-45',{a:'53-54',b:'56-57',c:'59-60',d:'62'},'64-66')}
 if(d===2)await show('SC-D2-M','8-38,42-55');
 if(d===3){const q=await b('SC-D3-M',1,'6-22',{b:'28'});if(q==='a'){S.tanabe=await b('SC-D3-E1',1,'8-32',{a:'39-40',b:'43-47',c:'49'})==='a';S.minute=T.advance(S.day,S.minute,'morning-escort');}}
 if(d===4)await show('SC-D4-M','6-26');
 if(d===5){await show('SC-D5-M','8-32,'+({shop:'35',help:'37',watch:'39',undecided:'39'}[S.role]));}
 if(d===6){await show('SC-D6-M','8-10');if(S.firework)await show('SC-D6-M','13',x=>x.replace(/^[^：]*：/,'').replace('{猫／ネギ／金色の丸／何かの字／白い小さな花}',{a:'猫',b:'ネギ',c:'金色の丸',d:'何かの字',e:'白い小さな花'}[S.firework]));else if(S.weatherOpened)await show('SC-D6-M','14',x=>x.replace(/^.*?：/,'').replace('{晴れ／雨／雪}',{a:'晴れ',b:'雨',c:'雪'}[S.weather]).replace('（晴れの場合）',''));else if(S.cat==='a')await show('SC-D6-M','16',x=>x.replace(/^.*?：/,''));await b('SC-D6-M',1,'18-36,'+(selected('SC-D1-E1')==='a'?'39':selected('SC-D1-E1')==='b'?'42':'45-49'),{a:'55',b:'58-60'},'63-75')}
 if(d===7){await show('SC-D7-M','6-8');await inspect('SC-D7-M',[[11,'七日札']]);await show('SC-D7-M','13-23');const headline=await pick('SC-D7-M',2);if(headline==='c')S.headlineText=await inputText('新聞の一面','見出しを書く');await show('SC-D7-M',String({a:31,b:32,c:33,d:34}[headline]));await show('SC-D7-M','36-38');await b('SC-D7-M',1,'',{a:'44',b:'45'});}
 if(d<=2&&!S.headline&&await screen('朝の座敷','',[['新聞の一面を書く',true],['自由探索へ',false,'primary']])){S.headline=await b('SC-YR-01',1,'8-10',{},'18');S.headlineDay=d+1;S.minute=T.advance(S.day,S.minute,'morning-newspaper')}
}
function inputText(title,label){return new Promise(resolve=>{const p=e('section',undefined,'paper');p.append(e('h1',title));const x=e('input');x.maxLength=40;x.setAttribute('aria-label',label);p.append(x,button('決定',()=>resolve(x.value.trim()),'primary'));root.replaceChildren(p);root.dataset.choice='';root.dataset.menu='';window.scrollTo(0,0)})}
async function night(d){
 if(d===1){S.role={a:'shop',b:'undecided',c:'watch'}[await b('SC-D1-N',1,'8-10,'+(selected('SC-D1-E1')==='b'?'13-14,':'')+(selected('SC-D1-E1')==='a'?'17,':'')+(selected('SC-D1-E2')==='a'?'20,':'')+(S.visits.filter(x=>x.day===1).length===0?'23,':'')+'27-49',{a:'56',b:'59',c:'62'},'67-73')]}
 if(d===2){const q=await b('SC-D2-N',1,'6-8',{b:'14'});if(q==='a')await b('SC-D2-N',2,'19-21',{a:'28',b:'30',c:'32'},'34-44')}
 if(d===3)await b('SC-D3-N',1,(selected('SC-D3-M')==='b'?'9-10,':S.tanabe?'13-14,':'')+'18-36',{a:'44',b:'45',c:'46',d:'47'},'49-53');
 if(d===4){await show('SC-D4-N','8-18,'+(!seen('SC-D4-E1')?'21,':'')+'23-39');if(S.role==='shop'||S.role==='undecided'){await show('SC-D4-N2','10');if(S.role==='undecided'){S.role={a:'shop',b:'help',c:'watch'}[await b('SC-D4-N2',1,'13',{c:'17'})];if(S.role==='help')await chooseHelp()}if(S.role==='shop'){S.stall=await b('SC-D4-N2',2,'20',{a:'35-36',b:'35-36',c:'35-36',d:'35-36',e:'35-36',f:'31',g:'33'},'',S.ap.size?null:['b','c','d','e','f','g']);if(S.stall==='g'){S.role=await screen('何を出すか','',[['手伝いにします','help'],['見物にします','watch']]);if(S.role==='help')await chooseHelp()}}await show('SC-D4-N2',(S.role==='help'?'41,':S.role==='watch'?'44,':'')+'46')}}
 if(d===5){if(S.weather&&['a','b','c'].includes(S.weather)){await show('SC-CH-02','10-16,'+{a:'19-26',b:'30-34',c:'37-44'}[S.weather]);S.weatherOpened=true}if(S.place==='haru'){if(S.firework){await show('SC-HR-S5N','@24,@26,'+(S.fisher?'@28':''))}else await b('SC-HR-S5N',1,'6-12,'+(seen('SC-D1-E1')?'14,':'')+(S.tanabe||seen('SC-D1-E2')?'15,':'')+'16,18',{},'24,'+(S.fisher?'26':''));await bellHaru();S.place='town'}else await b('SC-D5-N',1,'6-8,16-36',{a:'42',b:'43'},'46,48-66,'+(S.fisher?'69-70,':'')+'72-76');if(S.role==='shop'&&!S.festDone)S.festDone='shop_absent'}
 if(d===6){const q=await b('SC-D6-N',1,'8-18',{a:'24-25'});if(q==='a')await pick('SC-D6-N',2);S.tea=await b('SC-D6-N',3,'30-32',{})==='a';if(S.festDone==='shop')await b('SC-D6-N',4,'41',{a:'43',b:'44',c:'45'});else if(S.festDone==='help')await show('SC-D6-N','48');else if(S.festDone==='watch')await show('SC-D6-N','51');else if(S.festDone==='shop_absent')await show('SC-D6-N','54');else if(S.festDone==='harumachi')await show('SC-D6-N',(S.role==='shop'?'@54,':'')+'@57'+(S.firework?',@58':''));await show('SC-D6-N','56-60,63');if(S.secret&&S.roomTag){await show('SC-D6-N','66-69');S.packet=true}await b('SC-D6-N',5,'72-82',{a:'89',b:'91-92',c:'94-96'},'98-102')}
 if(d<6&&!S.bedding&&await screen('宿','',[['布団に入る',false,'primary'],['眠らずに宿を歩く',true]])){S.bedding=true;const q=await b('SC-YR-03',1,'8-16',{a:'23',b:'25-27',c:'29-30'});if(q==='c')await b('SC-YR-03',2,'',{a:'32',b:'33'})}
}
async function chooseHelp(){const a=[...S.ap].map(x=>apName(x));S.help=await screen('どこの店がいい？','',(a.length?a:['二番目屋']).map(x=>[x,x]));}
async function bellHaru(){S.actions.push({id:S.actions.length+1,day:S.day,scene:'SC-HR-03',start:S.minute,end:S.minute,place:'haru',destination:'town',voluntary:false,completed:true});await show('SC-HR-03','6-14,'+(!S.bells?'17-18,':'')+'20-22,@24,@26');S.bells++;S.bellDay=S.day}
async function apprentice(id){
 let n=Number(id.slice(-2)),q;
 switch(n){
 case 1:q=await b(id,1,'8-30',{a:'38-42',b:'44-45',c:'47',d:'51'});if(q==='c'){await pick(id,2);await show(id,'49')}await show(id,'53');break;
 case 2:q=await b(id,1,'8-22',{a:'30-31',b:'33',c:'35',d:'40'});if(q==='c')await b(id,2,'',{a:'37',b:'38'});await show(id,'42');break;
 case 3:q=await b(id,1,'8-12,'+(S.tanabe||seen('SC-D1-E2')?'14-15':'17')+',19-29',{a:'37-38',b:'40-42',d:'47-48'});if(q==='c'){await pick(id,2);await show(id,'45')}await show(id,'50');break;
 case 4:q=await b(id,1,'8-14',{a:'24',b:'27',c:'29',d:'31',e:'33'},'35-39');S.mask=true;break;
 case 5:S.weather=await b(id,1,'8-22',{a:'31',b:'32',c:'33',d:'34',e:'35'},'39-51');break;
 case 6:await b(id,1,'8-22',{a:'31',b:'32',c:'33',d:'34',e:'35'},'37-41');break;
 case 7:await b(id,1,'8-28',{a:'36',b:'37',c:'38',d:'39'},'41-43');break;
 case 8:S.lottery=await b(id,1,'8-18',{a:'27',b:'28',c:'29',d:'30',e:'31'},'',null);break;
 case 9:await b(id,1,'10-20',{a:'29',b:'30',c:'31',d:'33-34',e:'32'},'36');break;
 case 10:await b(id,1,'8-16',{a:'24',b:'25',c:'26',d:'27'},'29');break;
 }S.ap.add(id)
}

async function activity(id){
 const rv={'EP-02':[10,5],'EP-03':[11,2],'EP-04':[12,6],'SC-D2-E1':[13,7],'EP-10':[14,4],'EP-05':[15,1],'EP-06':[16,3],'EP-09':[17,8],'EP-07':[19,10],'SC-YR-06':[20,0]}[id];
 if(rv&&count(id)>1){const row=D['SC-RV-01'].lines[rv[0]];const line=row?.[S.ap.has(apId(rv[1]))?1:S.day===6?2:count(id)===2?3:4];if(line&&line!=='―')await screen(D[id].title,line,[['次へ',true,'primary']],{scene:'SC-RV-01'})}
 if(id.startsWith('SC-AP-'))return apprentice(id);
 switch(id){
 case 'SC-D1-E1':await b(id,1,'10-22',{a:'29',b:'32',c:'35'});break;
 case 'SC-D1-E2':await b(id,1,'8-14',{a:'21-24',b:'26-28',c:'30-32'},'34');break;
 case 'SC-D2-E1':{const q=await b(id,1,'10-24',{a:'31',b:'33-35',c:'38'},'40-42');S.refused=q==='b';S.photo=!S.refused;break}
 case 'SC-D4-E1':await b(id,1,'11-31',{a:'38-40',b:'42-44',c:'46'},'48-52');break;
 case 'SC-D6-E1':await show(id,'6-10,'+(seen('EP-02')?'13':'16'));await inspect(id,[[19,'店主たちの机']]);break;
 case 'SC-IN-01':{await show(id,'10-12');await mioLine(id,13);const q=await b(id,1,'',{b:'18'});if(q==='a'){await show(id,'23-33');await inspect(id,[[37,'札の数'],[39,'部屋の隅'],...(S.day>=4?[[36,'札']]:[]),...(S.secret?[[38,'穴のない札',()=>S.roomTag=true]]:[])]);await b(id,2,'41-47',{a:'54',b:'55',c:'56'},'58');S.opened=true}break}
 case 'EP-01':{await show(id,'8-10');await mioLine(id,13);const q=await b(id,1,'',{a:'17-18',b:'24',c:'26'});if(q==='a')await b(id,2,'',{a:'20-21'});break}
 case 'EP-02':{await show(id,'6-14');await inspect(id,[[17,'瓶を振る'],[18,'奥の棚']]);await mioLine(id,21);const q=await pick(id);if(q==='a'){const w=await screen(D[id].title,'',[['晴れ','a'],['初雪','b']]);await show(id,'25,'+(w==='a'?'26':'27'));S.money-=2;S.weatherBuy=w}else if(q==='b'){await show(id,'29');await screen(D[id].title,'',[['晴れと雨を混ぜる',true],['雪と雨を混ぜる',true]]);await inputText(D[id].title,'作った天気の名前');await show(id,'31')}else await show(id,'34');if(count(id)>1)await show(id,'36');if(!S.bottles&&await screen(D[id].title,'',[['棚の瓶を見る',true],['店を出る',false,'primary']])){S.bottles=true;const v=await b('SC-YR-02',1,'6',{a:'13',b:'15',c:'19-37'});if(v==='c')S.bottlesDay=S.day}break}
 case 'EP-03':{await show(id,'6-16');await inspect(id,[[19,'傘の山'],[20,'奥の小瓶'],[21,'片方の手袋']]);await mioLine(id,24);const q=await b(id,1,'',{a:'28,30-31',b:'34-36',c:'38'});if(q==='a'){const x=await pick(id,2);if(x==='a')S.money--}if(!S.glove){await show('SC-YR-07','6-10');S.glove=true}break}
 case 'EP-04':{await show(id,'8-14,'+(S.day===1&&S.visits.length<3?'17':''));await mioLine(id,20);const choices={c:'宿で過ごした',d:'話したくない'};let allowed=['c','d'];if(seen('EP-02')){allowed.unshift('a');choices.a='天気屋で過ごした'}if(selected('SC-D1-E2')==='a'){allowed.unshift('b');choices.b='土手で、電波を探す人を手伝った'}const q=await pick(id,1,allowed,choices);if(q==='d')await show(id,'32-35');else{await show(id,'25-26');await pick(id,2);await show(id,'28-30')}S.money++;break}
 case 'EP-05':await show(id,'8-16');await mioLine(id,17);await b(id,1,'',{a:'23-24',b:'26-27',c:'29-31'},S.tanabe?'34-35':'');break;
 case 'EP-06':await show(id,'6-16');await mioLine(id,19);await b(id,1,'',{a:'22',b:'24-26'});await inspect(id,[[29,'奥の棚'],[30,'ネジの話'],[31,'取りに来る人']]);break;
 case 'EP-07':await show(id,'6-8');await show(id,'@12',x=>S.sex==='男性'?'男湯の湯船。':S.sex==='女性'?'女湯の湯船。':'ノボセ「今日は貸し切りの日だよ。好きなほうに入んな」');await show(id,'10,'+({1:13,2:13,3:14,4:15,5:16,6:17,7:18}[S.day])+',20-22');await mioLine(id,27);await b(id,1,'',{a:'29',b:'30',c:'31'});if(S.glove&&!S.gloveDone&&S.day>=2){await show('SC-YR-07','16-28');S.gloveDone=true}break;
 case 'EP-08':if(count(id)===1)await show(id,'10',x=>x.replace(/（※.*?）/g,''));else{await show(id,'14-18');await mioLine(id,19);await b(id,1,'',{a:'24-25',b:'27-30'},S.day>=4?'35-36':'');S.fisher=true}break;
 case 'EP-09':if(S.manekiDay&&S.manekiDay<=S.day&&!S.maneki){S.maneki=await b('SC-CH-01b',1,'11-42',{a:'49-51',b:'54',c:'57-58'})==='b'?'kept':'returned'}await show(id,'6-14');await mioLine(id,17);await b(id,1,'',{a:'20,22-23',b:'25'});break;
 case 'EP-10':await show(id,'6-10');await inspect(id,[[13,'寝ぐせの面'],[14,'泣きぼくろの面'],[15,'鍋蓋の面']]);await mioLine(id,21);await b(id,1,'17',{a:'24-25',b:'24-25',c:'24-25'});break;
 case 'SC-HD-01':{const n=count(id);if(n<3){await show(id,String(n===1?11:12),x=>x.replace(/^.*?：/,''));if(n===1)await mioLine(id,12)}else{await b(id,1,'16-28',{a:'35-37',b:'39-40',c:'42'});S.secret=true}break}
 case 'SC-EX03a':await show(id,'8-16');await inspect(id,[[19,'縄'],[20,'渡し場のほう'],[21,'向こう岸']]);await mioLine(id,25);if(await b(id,1,'',{b:'27'})==='a')await cross(false,true);break;
 case 'SC-HR-S0':{await show(id,'8-16');await inspect(id,[[19,'一等の札']]);const q=await b(id,1,'',{a:'26-29',b:'31-33',c:'41'});if(q==='b')await b(id,2,'',{a:'36',b:'37',c:'38-39'});break}
 case 'SC-HR-S7':await show(id,'10-14');if(seen('SC-HR-S0'))await show(id,'@16');await b(id,1,'16-38',{a:'45',b:'46-47',c:'48'});S.tomorrow=true;break;
 case 'SC-HR-S8':{await b(id,1,'10-26',{a:'33',b:'34',c:'35'},'39-43');const q=await b(id,2,'',{a:'49-51',b:'57-83,87-95'});if(q==='b'){S.hearthDay=S.day;S.left=0;S.place='town'}break}
 case 'SC-HR-E1':await b(id,1,'8-16,'+(S.day===2?'19-20':''),{a:'28',b:'29',c:'30',d:'31'});break;
 case 'SC-HR-E2':await b(id,1,'8-22',{a:'28',b:'29'});break;
 case 'SC-HR-E3':{const q=await b(id,1,'8-14',{a:'21',b:'27-45',c:'23'});if(q==='b'&&!S.manekiDay)S.manekiDay=S.day+1;break}
 case 'SC-HR-S1〜S6':{const d=S.day;if(d===1)await b(id,1,'12-22',{a:'28',b:'29'});if(d===2)await b(id,2,'33-39',{a:'46',b:'47',c:'48'});if(d===3)await b(id,3,'52-58',{a:'64',b:'65'});if(d===4)await b(id,4,'69-77',{a:'83',b:'84'});if(d===5)await show(id,'88-92');if(d===6){await show(id,'98-110');S.tsugumiFarewell=true}S.tsugumiMeet++;break}
 case 'SC-YR-06':await b(id,1,'6-22',{a:'29',b:'31',c:'33'},'35-39');break;
 case 'SC-YR-04':await b(id,1,'6-14',{a:'22',b:'24',c:'26',d:'28'},'30-32');break;
 case 'SC-YR-05':{const male=S.sex==='女性'||(S.sex==='指定しない'&&await screen(D[id].title,'先客は、どんな人だった？',[['女の人',false],['男の人',true]]));const transform=x=>{if(!male)return x;const changes=D[id].lines;for(const j of [44,45,46,47,48,49]){for(const pair of changes[j].split('／')){const m=pair.match(/「(.*?)」→\s*(?:男の人)?「(.*?)」/);if(m)x=x.replace(m[1],m[2])}}if(x.startsWith('奥に、先客がいた。'))return '奥に、先客がいた。'+changes[43].split('先客：')[1];return x.replaceAll('女の人','男の人').replaceAll('あたし','僕').replace('上がりなさいな','上がりなよ')};await show(id,'8-16',transform);const a=await pick(id);await show(id,{a:'23-24',b:'26-27',c:'29'}[a],transform);await show(id,'33-39',transform);const z=await pick(id,2);await show(id,{a:'46',b:'47',c:'48'}[z],transform);await show(id,'50-52',transform);break}
 case 'SC-YR-08':await b(id,1,'6-18',{a:'27',b:'28',c:'29',d:'30',e:'31'},'33');break;
 case 'SC-HD-02':await b(id,1,'8-18',{a:'26',b:'27',c:'28',d:'29'},'31-33');break;
 case 'SC-D5-E1':await show(id,'8-16,'+(S.maneki==='kept'?'18,':'')+(S.lottery==='e'?'19,':'')+'21-27,'+(seen('SC-D1-E1')?'30-31,':'')+'34-40');await b(id,1,'',{a:'47-49',c:'51-52'});if(!S.festDone)S.festDone='watch';break;
 case 'SC-D5-E2':{await show(id,'8,'+(S.mask?'10':'11')+',13');if(S.stall)await show(id,String({a:21,b:16,c:17,d:18,e:19,f:20}[S.stall]||20),x=>x.replace(/^.*?：/,''));const q=await b(id,1,'',{a:'29',b:'30',c:'31',d:'32'});if(q!=='d'){S.cat=await b('SC-FS-01',1,'8-14',{b:'21-23'});if(S.cat!=='b'){await show('SC-FS-01','30-50,'+(S.cat==='a'?'53-55':'59-62'),x=>S.cat==='c'&&!seen('SC-D1-E2')&&!S.tanabe?x.replaceAll('タナベさん','知らない背広の人').replaceAll('タナベ「','背広の人「'):x)}}await b(id,2,'34-36',{a:'43',b:'44',c:'45'});S.festDone='shop';break}
 case 'SC-FS-02':{if(S.help==='天気屋'){await show(id,'48',x=>x.replace(/^.*?：/,''));await b(id,2,'',{a:'55',b:'56',c:'57'})}else if(S.help==='失せ物屋'||S.help==='面屋'){await show(id,S.help==='失せ物屋'?'60':'61',x=>x.replace(/^.*?：/,''))}else await b(id,1,'10-22',{a:'30-34',b:'36',c:'38-39',d:'41'},'43-45');S.festDone='help';break}
 case 'SC-FS-03':{const q=await b(id,1,'10-22',{a:'30-31',b:'33-37',d:'39-42',c:'46-62'});if(q==='c'){await pick(id,2);await show(id,'69,'+(S.refused?'71':'70'));if(!S.refused)S.photo=true}S.festDone='watch';break}
 case 'SC-FS-04':{const q=await b(id,1,'8-18',{f:'@28'});if(q!=='f'){S.firework=q;await show(id,'27-29');await show(id,'@'+{a:36,b:37,c:38,d:39,e:40}[q],x=>x.replace(/^\[[a-z]\]\s*[^：]+：/,''))}S.festDone='harumachi';S.left=0;break}
 case 'SC-D5-E3':{const q=await b(id,1,'10-18',{b:'24-25'});if(q==='a'){await show(id,'28-30');const images=[];for(const v of S.visits){if(v.id==='EP-02')images.push('瓶を振る手。');if(v.id==='EP-05')images.push('湯気の向こうの丼。');if(v.id==='SC-AP-04')images.push('白木の板とのみ。')}if(images.length)await screen(D[id].title,[...new Set(images)].join(''),[['次へ',true,'primary']]);S.lantern=await b(id,2,'34-38,42',{a:'53-58',b:'48-50'},'61-63')==='a'?'full':'partial'}break}
 default:throw Error('Unknown scene '+id)
 }
}
const haruNames={'SC-HR-S0':'百貨店の福引き','SC-HR-E1':'大食堂','SC-HR-E2':'湯上がりの休憩所','SC-HR-E3':'射的屋','SC-YR-04':'芝居小屋','SC-YR-05':'混浴の露天','SC-YR-08':'百貨店の試着室','SC-HD-02':'鏡の迷路','SC-HR-S1〜S6':'ツグミと会う'};
async function explore(){
 S.left=1;S.used=new Set();S.place='town';
 while(S.left>0&&S.minute<T.limit(S.day)&&(S.day!==7||S.byes<2)){
 let opts=[];
 if(S.day===7){if(!S.byes){await show('SC-D7-F1','8-10');if(Object.keys(names).some(k=>!seen(k)))await show('SC-D7-F1','@14',x=>x.split('（未訪問の店')[0]);}opts=[['渡し場（ロク）','bye:roku'],['宿に戻る','bye:inn']];for(const id of [...new Set(S.visits.map(x=>x.id))])if(names[id]||id.startsWith('SC-AP-'))opts.push([(names[id]||apName(id))+'へ別れの挨拶','bye:'+id]);opts.push(['役所へ向かう','rest','primary'])}
 else if(S.place==='town'){
 for(const [id,label] of Object.entries(names)){if(S.used.has(id)||id.startsWith('SC-D1-')&&S.day!==1||id==='SC-D2-E1'&&(S.day<2||seen(id))||id==='SC-D4-E1'&&S.day!==4||id==='SC-D6-E1'&&S.day!==6||id==='EP-08'&&S.day>5||id==='SC-IN-01'&&S.opened)continue;opts.push([label,id])}
 if(S.day>=2&&S.day<=4){for(let n=1;n<=10;n++){const id=apId(n);if(!S.ap.has(id))opts.push([apName(id)+'で弟子入り',id])}}
 if(S.day===5){const id=S.role==='shop'?'SC-D5-E2':S.role==='help'?'SC-FS-02':'SC-FS-03';if(!S.used.has(id))opts.unshift([S.role==='shop'?'自分の店へ':S.role==='help'?'屋台を手伝う':'祭りを見物する',id]);if(!S.used.has('SC-D5-E1'))opts.unshift(['祭りの横丁','SC-D5-E1']);if(!S.used.has('SC-D5-E3'))opts.unshift(['回り灯籠を見る','SC-D5-E3'])}
 opts.push(['渡し場から晴町へ','cross']);if(S.day>=2&&!S.used.has('SC-EX03a'))opts.push(['葦原の小舟','SC-EX03a']);
 opts.push(['宿へ戻り、一日を終える','rest','primary'])
 }else{
 for(const [id,label] of Object.entries(haruNames)){if(S.used.has(id)||id==='SC-HR-S0'&&(seen(id)||S.day===6))continue;opts.push([label,id])}
 if(S.day>=3&&S.tsugumiMeet>=2&&!S.used.has('SC-HR-S8'))opts.push(['ツグミの家','SC-HR-S8']);
 if(S.day===6&&!S.tomorrow)opts.push(['百貨店の福引き','SC-HR-S7']);
 if(S.day===5&&!S.used.has('SC-FS-04'))opts.push(['花火師の手伝い','SC-FS-04']);
 opts.push(['七日町へ戻る','return'],['晴町で一日を終える','rest','primary'])
 }
 const available=opts.filter(([,id])=>T.canFit(S.day,S.minute,id));
 opts=S.testAll?opts.map(([label,id,cls])=>T.canFit(S.day,S.minute,id)?[label,id,cls,false]:[label+'（時間不足）',id,cls,true]):available;
 const v=await screen(S.day===7?'最後の自由探索':S.place==='town'?'七日町':'晴町','',opts,{menu:true});
 if(!available.some(x=>x[1]===v)||!T.canFit(S.day,S.minute,v))throw Error('Unavailable action');
 const action={id:S.actions.length+1,day:S.day,scene:v,place:S.place,start:S.minute,offered:available.map(x=>x[1]),testMode:S.testAll,voluntary:true,completed:false};S.action=action;S.actions.push(action);
 const finish=()=>{S.minute=T.advance(S.day,action.start,v);action.completed=true;action.end=S.minute;action.destination=S.place;S.action=null;if(S.left===0){S.actions.push({id:S.actions.length+1,day:S.day,scene:'story-day-end',start:S.minute,end:T.limit(S.day),place:S.place,destination:S.place,voluntary:false,completed:true});S.minute=T.limit(S.day)}};
 if(v==='rest'){if(S.day===7&&!S.byes)await show('SC-D7-F1','39-40');finish();break}
 if(v==='cross'){action.crossed=await cross();finish();continue}
 if(v==='return'){await show('SC-HR-02','6');await show('SC-HR-02',String(S.returns++===0?10:9),x=>x.replace(/^.*?：/,'').replace(/^無口。一言も喋らずに漕ぐ。靄の中で一度だけ振り返る。/,''));await show('SC-HR-02','14-16');S.place='town';finish();continue}
 if(v.startsWith('bye:')){S.byes++;await farewell(v.slice(4));finish();continue}
 S.used.add(v);S.visits.push({id:v,day:S.day,minute:S.minute,actionId:action.id});await activity(v);finish()
 }
 if(S.day<7&&S.day!==5&&S.place==='haru'){await bellHaru();S.place='town'}
}
async function farewell(id){
 if(id==='roku'){await show('SC-D7-F1','31-32');if(S.packet){S.delivered=await b('SC-CH-03',1,'15',{a:'23-45',b:'21'})==='a'}return}
 if(id==='inn'){await show('SC-D7-F1','36');return}
 let n=id.startsWith('SC-AP-')?Number(id.slice(-2)):({'EP-02':5,'EP-03':2,'EP-04':6,'EP-05':1,'EP-06':3,'EP-07':10,'EP-09':8,'EP-10':4,'SC-D2-E1':7,'SC-D4-E1':11,'SC-YR-06':12}[id]);
 let idx={1:22,2:16,3:23,4:21,5:15,6:17,7:S.refused?20:19,8:24,9:25,10:26,11:28,12:27}[n];if(idx)await show('SC-D7-F1',String(idx),x=>x.replace(/^.*?：/,'').replace(/^\s*-\s*/,'').replace(/^【.*?】/,'').replace(/（扉をくぐると消える）/,''))
}
function resultScreen(){
 const r=S.result;return new Promise(resolve=>{
 const p=e('section',undefined,'paper hero');p.append(e('div','七日目・役所','eyebrow'),e('h1',r.title));
 if(S.testAll)p.append(e('p','テスト用表示でプレイしました。行動条件・時間制限・診断は通常と同じです。','note'));
 if(r.summary)p.append(e('p',r.summary,'story'));
 if(r.partial)p.append(e('p','今回の行動だけでは、まだ一つの人物像にまとめられません。'));
 for(const ch of r.chapters){const z=e('div',undefined,'sub');z.append(e('h2',ch.heading),e('p',ch.paragraph));const d=e('details');d.append(e('summary','この結果につながった場面'));for(const ev of ch.evidence)d.append(e('p',(ev.day?ev.day+'日目':'序章')+'　'+D[ev.scene].title+'：'+ev.label,'note'));z.append(d);p.append(z)}
 for(const ch of r.perspectives||[]){const z=e('div',undefined,'sub');z.append(e('h2',ch.heading),e('p',ch.paragraph));if(ch.evidence.length){const d=e('details');d.append(e('summary','この結果につながった場面'));for(const ev of ch.evidence)d.append(e('p',D[ev.scene].title+'：'+ev.label,'note'));z.append(d)}p.append(z)}
 if(r.observation)p.append(e('p',r.observation,'note'));
 p.append(e('div',r.world,'world'),e('p','物語上の暫定診断。標準化された心理検査ではありません。','note'),button('次へ',resolve,'primary'));root.replaceChildren(p);root.dataset.choice='';root.dataset.menu='';window.scrollTo(0,0)
 })}
async function ending(){
 await show('SC-D7-05','@8-10');
 const shops=S.visits.some(v=>v.id.startsWith('EP-')||v.id.startsWith('SC-AP-')||v.id==='SC-D4-E1'||v.id==='SC-D2-E1'||v.id==='SC-YR-06');
 if(shops){await show('SC-D7-05','@13');if(seen('SC-D4-E1'))await show('SC-D7-05','@14',stripNote)}
 await b('SC-D7-05',1,'@18',{a:'@26',b:'@27',c:'@28',d:'@29'});
 if(S.mask)await b('SC-D7-05',2,'@32',{a:'@38',b:'@39',c:'@40'});
 await show('SC-D7-05','@43-55,'+(S.opened?'@57':'@58')+(S.hearthDay?',@60':'')+(S.delivered?',@63-65':'')+(S.tsugumiFarewell?',@68-69':'')+(S.packet&&!S.delivered?',@72':'')+',@74-80');
 S.secretClerk=await b('SC-D7-01',1,'@8-22',{a:'@28-31',b:'@33'})==='a';
 await b('SC-D7-04',1,'@8-18,'+(S.tanabe?'@21,':'')+(S.cat==='c'&&seen('SC-D1-E2')?'@24,':'')+'@28',{a:'@35',b:'@36',c:'@37'},'@39');
 await show('SC-D7-02','@8-28');
 const letters=[];
 if(S.ap.has(apId(1))&&selected(apId(1))==='c')letters.push('@55');
 if(S.ap.has(apId(3)))letters.push('@56');
 if(seen('EP-03')&&selected('EP-03')==='c')letters.push('@42');
 if(!letters.length&&!shops&&!count('haru'))await show('SC-D7-02','@49-50');
 if(count('haru'))await show('SC-D7-02','@45');
 for(const l of letters.slice(0,count('haru')?1:2))await show('SC-D7-02',l);
 if(S.festDone==='shop'||S.festDone==='watch')await show('SC-D7-02',S.festDone==='shop'?'@59':'@61',x=>x.replace(/^.*?：/,''));
 else if(S.festDone==='help')await show('SC-D7-02','@60',x=>x.replace(/^.*?：/,'').replace('○○',S.help));
 await show('SC-D7-02','@63-67,'+(S.tea&&selected('SC-D2-N')==='a'?'@70':''));
 if(letters.length>(count('haru')?1:2)&&await screen('ご近所照会','',[['ほかの手紙を読む',true],['次へ',false,'primary']]))for(const l of letters.slice(count('haru')?1:2))await show('SC-D7-02',l);
 if(S.photo&&!S.refused){await show('SC-D7-02','@74-78');await screen('アルバム',[...new Set(S.visits.filter(v=>names[v.id]||v.id.startsWith('SC-AP-')).map(v=>names[v.id]||apName(v.id)))].join('、'),[['次へ',true,'primary']]);await show('SC-D7-02','@85')}
 if(S.hearthDay){await show('SC-D7-02b','8-20',x=>x.replace('四日目',S.hearthDay+'日目'));await pick('SC-D7-02b');await show('SC-D7-02b','29-43')}
 await show('SC-D7-03','@8-10');S.result=R.analyze(S.events,S.actions);await resultScreen();await show('SC-D7-03','@18-26');if(S.tomorrow)await screen(D['SC-D7-03'].title,'福引き所の金色の玉を、思い出した。',[['次へ',true,'primary']]);
 const q=await b('SC-D7-03',1,'',{c:'@33-36'});let stay=false;
 if(q==='b')stay=await b('SC-EX02',1,'@10-20',{})==='b';
 if(stay){await show('SC-EX02','@30-34,@40,'+(S.mask?'@43':'@46-47')+',@49-61,@67-71');await b('SC-EX02',2,'',{a:'@78',b:'@79',c:'@80'});await b('SC-EX02',3,'',{a:'@87',b:'@88',c:'@89'},'@91-103');S.day=8;await show('SC-EX02','@109-127,'+(S.tomorrow?'@130,':'')+'@132-136');await b('SC-EX02',4,'',{a:'@143',b:'@144',c:'@145'},'@147-159')}
 else await show('SC-D7-03','@39-41,'+(S.secretClerk?'@43,':'')+'@45-57');
 await show('SC-E01','8-22,'+({full:'27-30',partial:'33-34',none:'37-39'}[S.lantern])+',45-51',x=>stay?x.replace('七日間','八日間'):x);
 await show('SC-E02','@6-14,'+(stay?'':'@17,')+'@19');await b('SC-E02',1,'',{a:'@25',b:'@26'},'@28-44');if(stay)await show('SC-E02','@46');await show('SC-E02','@48-59'+(stay?',@61':'')+',@63-73'+(stay?',@75':'')+',@77-89');
 const p=e('section',undefined,'paper hero');p.append(e('h1','――FIME'),button('もう一度、診断結果を見る',async()=>{await resultScreen();root.replaceChildren(p)},'primary'),button('最初に戻る',home));root.replaceChildren(p)
}
async function play(name,sex,testAll=false){S={name,sex,testAll:TEST_TOOLS_ENABLED&&testAll===true,day:0,events:[],actions:[],action:null,minute:T.start,choices:{},visits:[],ap:new Set(),role:'undecided',lantern:'none',money:6,boats:0,crosses:0,returns:0,bells:0,tsugumiMeet:0,byes:0,result:null};try{await prologue();for(let d=1;d<=7;d++){S.day=d;S.minute=T.start;S.place='town';await morning(d);await explore();if(d<7)await night(d)}await ending()}catch(err){console.error(err);render('読み込みに失敗しました','試遊版の不具合です。',[['最初に戻る',home,'primary']])}}
function home(){S=null;root.dataset.choice='';root.dataset.menu='';const p=e('section',undefined,'paper hero');p.append(e('div','物語原稿・統合試遊','eyebrow'),e('h1','七日町'),e('p','画面に、薄い紙が一枚。役所の書類のような、罫線だけの紙。'),e('p','お名前'));const n=e('input');n.maxLength=20;n.placeholder='あなた';n.setAttribute('aria-label','名前');p.append(n,e('p','性別'));const s=e('select');s.setAttribute('aria-label','性別');for(const v of ['指定しない','男性','女性'])s.append(e('option',v));p.append(s);const test=e('input');test.type='checkbox';test.checked=false;test.setAttribute('aria-label','テスト用：行動を一括表示');if(TEST_TOOLS_ENABLED){const label=e('label');label.className='test-option';label.append(test,e('span','テスト用：行動を一括表示'));p.append(label,e('p','時間が足りない行動も確認できますが、選択できません。時間制限と物語の解放条件は通常と同じです。','note'))}p.append(button('物語を始める',()=>play(n.value.trim()||'あなた',s.value,test.checked),'primary'),e('p','ゲーム内の時刻は行動で進みます。読む速さや放置時間では進みません。背景・ミニゲーム・途中保存は未実装です。','note'),e('p',FIMEStorySource.manuscript+' ／ '+FIMEStorySource.choices,'note'));root.replaceChildren(p);window.scrollTo(0,0)}
home()
})();
