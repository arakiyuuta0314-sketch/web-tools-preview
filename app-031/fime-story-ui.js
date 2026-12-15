'use strict';
(()=>{
const D=globalThis.FIMEStory,R=globalThis.FIMEStoryReport,root=document.getElementById('app');
const el=(tag,txt,cls)=>{let x=document.createElement(tag);if(txt!==undefined)x.textContent=txt;if(cls)x.className=cls;return x};
const btn=(txt,fn,cls)=>{let b=el('button',txt,cls);b.type='button';b.onclick=fn;return b};
let state=null;
const txt=t=>String(t||'').replaceAll('{名前}',state?.name||'あなた').replace(/\*\*/g,'');
function render(title,body,actions,opts={}){
 const p=el('section',undefined,'paper'+(opts.hero?' hero':'')),bar=el('div',undefined,'daybar');
 if(state){bar.append(el('span',state.day===0?'序章':state.day===8?'八日目':state.day+'日目','eyebrow'),el('span','●'.repeat(Math.min(state.day,7))+'○'.repeat(7-Math.min(state.day,7)),'holes'));p.append(bar)}
 p.append(el('h1',title));if(body)p.append(el('div',txt(body),'story'));
 const a=el('div',undefined,opts.menu?'menu':'stack');for(const [label,fn,cls] of actions){const b=btn(txt(label),()=>{for(const z of a.querySelectorAll('button'))z.disabled=true;fn()},cls);a.append(b)}
 root.dataset.choice=opts.choiceId||'';root.dataset.menu=opts.menu?'yes':'';p.append(a);if(opts.extra)p.append(opts.extra);root.replaceChildren(p);window.scrollTo(0,0);
}
function screen(title,body,actions,opts){return new Promise(resolve=>render(title,body,actions.map(([label,value,cls])=>[label,()=>resolve(value),cls]),opts))}
const page=(id,body,label='次へ')=>screen(D[id]?.title||id,body??D[id]?.intro,[[label,true,'primary']]);
const say=(title,body)=>screen(title,body,[['次へ',true,'primary']]);
function choose(scene,id,body,filter,overrides={}){
 const rows=D[scene].choices[id];if(!rows)throw Error('Missing '+id);
 const shown=rows.filter(x=>!filter||filter.includes(x.id));
 if(!shown.length)throw Error('No options '+id);
 return screen(D[scene].title,body??D[scene].intro,shown.map(o=>[overrides[o.id]||o.label,o.id]),{choiceId:id}).then(option=>{
 const o=shown.find(x=>x.id===option);
 state.events.push({day:state.day,scene,choiceId:id,optionId:option,label:overrides[option]||o.label,eligible:o.eligible,after:!!state.result,presented:shown.map(x=>x.id),opportunity:state.events.length+1});
 return option;
 });
}
const c=(scene,n=1,body,filter,overrides)=>choose(scene,scene+'-C'+n,body,filter,overrides);
function visit(id){state.visits.push({id,day:state.day});state.used.add(id);state.left--}
const desc={ 'SC-D1-E1':'ミオと地図を広げる','SC-D1-E2':'土手のタナベ','SC-IN-01':'宿の開かずの間','EP-01':'迷い路地','EP-02':'天気屋','EP-05':'二番目屋','EP-06':'とけい質','EP-08':'土手の釣り人','EP-09':'駄菓子屋'};
const apprentices=['二番目屋','失せ物屋','とけい質','面屋','天気屋','ききみみ堂','写真館','駄菓子屋','壺屋','銭湯'];
function apName(id){return apprentices[Number(id.slice(-2))-1]}
function factual(){let counts=new Map();for(const v of state.visits){if(v.id.startsWith('SC-AP-'))return apName(v.id)+'で弟子をやってたね';counts.set(v.id,(counts.get(v.id)||0)+1)}if(state.festDone)return '祭りに顔を出してたね';if(counts.get('haru'))return '川向こうに'+counts.get('haru')+'回行ってたね';for(const [id,n] of counts)if(desc[id])return desc[id]+'に'+n+'回行ってたね';return '毎晩、ここに戻ってきてたね'}
async function prologue(){
 const first=await c('SC-P01',1);const response={a:'ツグミ「うちも分からへんねん。看板には川端って書いてあるけどな」',b:'ツグミ「さあ。時計もないし、よう分からへんわ」',c:'ツグミさんは、買い物袋を足元に置いた。'}[first];const walk=await c('SC-P01',2,response+'\n\nツグミ「バス、来ぇへんしな。土手の道、歩いてみよか」');if(walk==='b')await say('川端のバス停','もう少し待ってみた。バスは来なかった。\n\nツグミ「ほな、歩いてみよか」');
 const river=await c('SC-P02');await say('土手の道',({a:'ツグミ「将棋が下手でなあ。負けたら盤ごとひっくり返すねん。駒拾うの、いっつもうちや」',b:'ツグミ「名前なんか、あってもなくても川は川や。ええ川やん」',c:'しばらくして、ツグミさんが鼻歌を歌いはじめた。'}[river])+'\n\nツグミ「あ、そや。飴ちゃんあげよ」\nべっこう色の包み紙の飴が手のひらに一つ、ころんと置かれた。');
 let v=await c('SC-P03');
 if(v==='b'){let q=await c('SC-EX01');if(q==='a'){await c('SC-HR-01a');await say('船着き場','ツグミ「ほな、またな。今度はちゃんと遊びにおいでや」\n\n舟は岸を離れ、七日町へ戻った。')}else await c('SC-P03a');}else await c('SC-P03a');
 await page('SC-P04');await page('SC-P05');await c('SC-P06');await c('SC-P06',2,'女将「一応、決まりを言っとくよ。お面をつけてるのが店の者。素顔なのがお客さん。覚えやすいだろ」');
}
const apSecond={1:'ニバン「もしお前さん自身だったら、どうする？」',2:'ワスレ「瓶の宛名の札は、めくれば見られます」',3:'ネジ「……あなただったら……どうしますか」'};
const apEnd={1:'ニバン「一番は、一番のままでもいい。食べたっていい。お前さんが決めることだ」',2:'ワスレ「言いそびれたものも、持ち物のうちですから」',3:'ネジ「……時間は……人によって……値が違います」',4:'カオ「顔なんて、毎日少しずつ彫っていくもんさ」',5:'カワズ「わしの最後の一瓶はね、この町に残るって決めた日の空だよ」',6:'キキ「いい聞き役だった。……いや、どれでも、あたしはそう言うんだけどね」',7:'ウツシ「顔が思い出せなくても、その人を見ていた時間は、ちゃんと残っているものです」',8:'アタリ「くじって、当たるまでが楽しいんだよ！」',9:'壺の中の小さな町で、小さな鐘が、ちりん、と鳴った。',10:'ノボセ「一言ってのはね、言葉じゃなくてもいいんだよ」'};
async function apprentice(id){const n=Number(id.slice(-2)),v=await c(id);if(n===1&&v==='c'||n===3&&v==='c'||n===2&&v==='a')await c(id,2,apSecond[n]);if(n===5)state.weather=v;state.apprentices.add(id);await say(apName(id),apEnd[n]);}
const reply={
 'SC-D1-E1':{a:'ミオ「やった！　じゃあ、どっちから行く？」',b:'ミオ「いいね。じゃあ夜に報告会！」',c:'ミオ「うん、分かった。またね！」'},
 'SC-D1-E2':{a:'二人で土手を歩いてみた。どこまで行っても圏外だった。\n\nタナベ「……ありがとうございます」',b:'タナベ「ですよね。……分かってはいるんです」',c:'川は、何事もなかったみたいに流れていた。'},
 'EP-01':{a:'もう一度角を曲がると、知らない店の前に出た。',b:'来た道を引き返すと、横丁の入口だった。',c:'左へ曲がると、さっきまで見えなかったのれんがあった。'},
 'EP-02':{a:'小さな瓶を手に取った。瓶の中で、天気が揺れていた。',b:'カワズは二つの瓶を混ぜた。空の色が見たことのない色に変わった。',c:'瓶の雨の音を聞いた。'},
 'EP-05':{a:'ニバン「一番は、思い出の中に取っとくもんだ」',b:'不思議なほど、懐かしい味がした。',c:'ニバン「そうさ。二番目だ」'},
 'EP-06':{a:'ゆっくりと時計の針が進んだ。',b:'ネジ「……その時間も……お預かりできますよ」'},
 'EP-08':{a:'釣り人は、針のない糸を見せた。',b:'川を眺めながら、並んで座った。'},
 'EP-09':{a:'味が次々に変わる。やがて、懐かしい味で止まった。',b:'飴を包み紙に戻した。'},
 'SC-HR-E1':{a:'ツグミさんに料理を運ぶと、今度は向こうから箸が伸びてきた。',b:'ツグミ「おいしいやろ？」',c:'長い箸は、なかなか思うように動かなかった。',d:'普通の箸が運ばれてきた。'},
 'SC-FS-01':{a:'猫を追いかけてのれんを取り戻した。帰ると、客が待っていてくれた。',b:'のれんのない店で、何の店か尋ねる客に答え続けた。猫は焼き魚をくわえて戻ってきた。',c:'戻ってみると、タナベが店を「臨時・会議室」にして、客の相談に乗っていた。'},
 'SC-FS-02':{a:'四番目の鍋は、店主のまかないだった。客は「普通にうまい」と喜んだ。',b:'客は三番目を注文し、満足して帰っていった。',c:'三番目を少し冷まして出すと、客は「四番目っぽい」と喜んだ。',d:'客たちは待つ間にすっかり打ち解けて、注文を忘れていた。'},
 'SC-FS-03':{a:'ウツシはレンズを受け取り、面にはめた。',b:'レンズ越しの祭りは、一枚の写真のように止まっていた。',c:'レンズの向こうには、ウツシではなく、自分の顔が写っていた。',d:'ウツシ「見ることはできます。でも、撮れないんです」'},
 'SC-FS-04':{a:'夜の来ない空に、猫の形の花火が開いた。',b:'空いっぱいに、長ネギが開いた。',c:'大きな金色の丸が空に開いた。',d:'空に、自分の名前の字が浮かんだ。',e:'白い小さな花が空に開いた。'}
};
async function activity(id){
 visit(id);if(id.startsWith('SC-AP-'))return apprentice(id);
 if(id==='SC-IN-01'){let v=await c(id);if(v==='a'){await c(id,2,'部屋の壁一面に、七日札が掛かっていた。女将が戸口に立っている。\n\n女将「……見ちまったかい」')}else await say('宿','紐には触れず、廊下に戻った。');return}
 if(id==='SC-EX03a'){let v=await c(id);if(v==='a'){await say('晴町','小舟は靄の中を進み、晴町の船着き場に着いた。');state.place='haru';state.visits.push({id:'haru',day:state.day})}return}
 if(id==='SC-HR-S0'){let v=await c(id);if(v==='b'){await c(id,2,'福引きの残念賞には、大きなつづらと小さなつづらがある。')}else await say('福引き','一等は「明日」。晴町には、明日が来ないのだという。');return}
 if(id==='SC-HR-S8'){await c(id);let v=await c(id,2,'ツグミ「代わりにお茶淹れたるわ」\n\n竈の湯気が上がっている。');state.hearth=v==='b';await say('ツグミの家',v==='b'?'茶碗に手を伸ばした瞬間、ツグミさんに背中を叩かれた。飲み込む前に吐き出した。\nツグミ「あほ！　あほ！」':'ツグミさんは、湯呑みを置いた。二人でお茶を飲んだ。');return}
 if(id==='SC-D5-E3'){if(await c(id)==='a'){state.lantern=await c(id,2,'灯籠が回る。窓のようなものに、見覚えのある景色と人の影が次々に浮かんだ。')==='a'?'full':'partial'}return}
 if(id==='SC-D5-E2'){let v=await c(id);state.festDone=true;if(v!=='d'){const q=await c('SC-FS-01');await say('猫どろぼう',reply['SC-FS-01'][q]);await c(id,2,'女将「店主の一晩は、どうだった」')}else await say('祭り','のれんを下ろして、横丁の人波に加わった。');return}
 let v=await c(id);if(id==='SC-FS-03'&&v==='c'){await c(id,2,'ウツシ「どうでした。ご自分の顔は」')}if(id.startsWith('SC-FS-'))state.festDone=true;if(reply[id]?.[v])await say(D[id].title,reply[id][v]);
}
async function explore(){
 state.left=state.day===7?1:3;state.used=new Set();state.place='town';
 while(state.left>0){
 const opts=[];
 if(state.place==='town'){
  for(const [id,label] of Object.entries(desc)){if(state.day===7||state.used.has(id)||id.startsWith('SC-D1-')&&state.day!==1)continue;opts.push([label,id])}
  if(state.day>=2&&state.day<=4)for(let n=1;n<=10;n++){const id='SC-AP-'+String(n).padStart(2,'0');if(!state.apprentices.has(id))opts.push([apName(id)+'で弟子入り',id])}
  if(state.day===5){const id=state.role==='shop'?'SC-D5-E2':state.role==='help'?'SC-FS-02':'SC-FS-03';if(!state.used.has(id))opts.unshift([state.role==='shop'?'自分の店へ':state.role==='help'?'屋台を手伝う':'祭りを見物する',id]);if(!state.used.has('SC-D5-E3'))opts.unshift(['回り灯籠を見る','SC-D5-E3'])}
  if(state.day<7){opts.push(['渡し場から晴町へ','cross']);if(state.day>=2&&!state.used.has('SC-EX03a'))opts.push(['葦原の小舟','SC-EX03a'])}
  else for(const id of [...new Set(state.visits.filter(v=>desc[v.id]||v.id.startsWith('SC-AP-')).map(v=>v.id))])opts.push([(desc[id]||apName(id))+'へ別れの挨拶','bye:'+id]);
 }else{
  if(!state.used.has('SC-HR-S0'))opts.push(['百貨店の福引き','SC-HR-S0']);
  if(!state.used.has('SC-HR-E1'))opts.push(['大食堂','SC-HR-E1']);
  if(state.day>=3&&!state.used.has('SC-HR-S8'))opts.push(['ツグミの家','SC-HR-S8']);
  if(state.day===5&&!state.used.has('SC-FS-04'))opts.push(['花火師の手伝い','SC-FS-04']);
  opts.push(['七日町へ戻る','return']);
 }
 opts.push([state.day===7?'役所へ向かう':'宿へ戻り、一日を終える','rest','primary']);
 const v=await screen(state.day===7?'最後の自由探索':state.place==='town'?'七日町':'晴町',(state.place==='town'?'提灯の並ぶ横丁。どこへ行こうか。':'太鼓と笛の音が響く大通り。どこへ行こうか。')+'\n\n残りの行動：'+state.left+'回',opts,{menu:true});
 if(v==='rest')break;
 if(v==='cross'){state.left--;state.visits.push({id:'cross',day:state.day});await say('渡し場','ロク「まだ渡らんほうがええとは言うたけど、遊びに行くんやったら、かまへん」');state.place='haru';state.visits.push({id:'haru',day:state.day});continue}
 if(v==='return'){state.left--;state.place='town';continue}
 if(v.startsWith('bye:')){state.left--;const id=v.slice(4);await say(desc[id]||apName(id),'店先で、別れの挨拶をした。\n\n「達者でな。また、いつか」');continue}
 await activity(v);
 }
 if(state.day!==7&&state.place==='haru')await say('七つの鐘','鐘が鳴った。気づくと、宿の布団のそばにいた。');
}
async function morning(day){
 if(day===1||day===2||day===4||day===5)await page('SC-D'+day+'-M');
 if(day===3){let v=await c('SC-D3-M');if(v==='a'){await c('SC-D3-E1');await say('渡し場','ロク「向こう岸にしか着かへんで」\n\nタナベさんは、小さくうなずいた。')}}
 if(day===6){await c('SC-D6-M',1,'タナベ「本日の一面。……『ミオ、出発』」\nミオ「だめ。こう」\n\n『ミオ、いってきます』\n\nミオ「わたし、今日が七日目なんだ。これ、あげる。わたしの地図」');}
 if(day===7){await c('SC-D7-M',2,'タナベ「最後の一面、書きます？」',['a','b','d']);await c('SC-D7-M',1,'タナベ「……一緒に行きませんか、役所」');}
}
async function night(day){
 if(day===1){let v=await c('SC-D1-N',1,'晩ごはんの座敷。ゲンさんが七日目のことを話していた。\n\n女将「そうそう。五日目に、町の宵祭りがあるんだよ。店の連中が、こぞってくだらない屋台を出す」\n\n女将「客も、出したけりゃ一軒出していい。七日しかいないお客が、一晩だけ店主になるんだ」\n\n女将「あんたも、出してみるかい」');state.role=v==='a'?'shop':v==='b'?'undecided':'watch'}
 if(day===2){let v=await c('SC-D2-N');if(v==='a')await c('SC-D2-N',2,'女将「この町、どうだい」')}
 if(day===3){await c('SC-D3-N',1,'ゲン「明日、わしは七日目だ。残って、店を出すんだ。お面をつけてな。将棋屋をやりてえんだよ。……ばあさんに言ったら、怒られるかな」')}
 if(day===4){await page('SC-D4-N');if(state.role==='undecided'){const q=await c('SC-D4-N2',1,'女将「さて、明日だよ。どうする」');state.role={a:'shop',b:'help',c:'watch'}[q]}if(state.role==='shop'){const q=await c('SC-D4-N2',2,'女将「さて、明日だよ。何を出すか、決めたかい」',state.apprentices.size?['a','b','c','d','e','f','g']:['b','c','d','e','f','g'],{a:'弟子入りした店の真似をする',g:'やっぱり、手伝いにします'});if(q==='g')state.role='help';else state.stall=q}}
 if(day===5)await c('SC-D5-N',1,'川の向こう岸で、花火が上がった。\n\n向こう岸の人たちが鈴なりになっている。その中に、小さな人影が二つ。一人が、ネギを振っていた。');
 if(day===6){const v=await c('SC-D6-N');if(v==='a')await c('SC-D6-N',2,'新しい客「七日目には、何があるんですか」');await c('SC-D6-N',3,'縁側に出ると、女将がいた。\n女将「座んな」');if(state.role==='shop'&&state.festDone)await c('SC-D6-N',4,'女将「店主の一晩は、どうだった」');await c('SC-D6-N',5,'女将「あんた、'+factual()+'。見てたよ。宿屋だからね」\n\n女将「あたしはね、見送るのが好きなんだよ。来た人に飯を食わせて、布団に寝かせて、七日目に送り出す。それが好きで、ここに残った」')}
}
function resultScreen(){
 const r=state.result;
 return new Promise(resolve=>{
 const p=el('section',undefined,'paper hero');p.append(el('div','七日目・役所','eyebrow'),el('h1',r.title),el('p','係「七日間のご様子から、お伝えしたいことがございます」'));
 if(r.partial)p.append(el('p','この七日間だけで、あなたの性格を一つの形に決めることはできません。何を選ぶかは、その日の気分や状況でも変わるものです。今回の町での過ごし方も、あなたの一つの時間として残しておきましょう。'));
 for(const ch of r.chapters){const s=el('div',undefined,'sub');s.append(el('h2',ch.heading),el('p',ch.paragraph));const d=el('details');d.append(el('summary','この結果につながった場面'));for(const e of ch.evidence)d.append(el('p',e.day===0?'序章　'+D[e.scene].title+'：'+e.label:e.day+'日目　'+D[e.scene].title+'：'+e.label,'note'));s.append(d);p.append(s)}
 p.append(el('p','係「以上のことから、あなたの行き先は――」'),el('div',r.world,'world'),el('p','行き先は物語上の表現です。試作の行動解釈であり、標準化された心理検査ではありません。','note'));
 p.append(btn('切符を受け取る',resolve,'primary'));root.replaceChildren(p);window.scrollTo(0,0);
 });
}
const closing='女将「人には向き不向きがある。得意なこともあれば、どうにも苦手なこともある」\n\n女将「何でもできる人間になる必要なんてないんだよ」\n\n女将「自分が何を好きで、何を大切にしたいのか」\n\n女将「たまには、自分の心の声にも耳を傾けておやり」';
async function ending(){
 await page('SC-D7-01','本庁舎の窓口で、係が分厚い台帳を開いた。');
 await say('ご近所照会','係「店主の方々からお手紙が届いています」\n\n'+(state.visits.length?'「'+factual()+'」という町での記録が読み上げられた。':'係「女将さんから一通。『よく食べて、よく寝た。いい客だった』」'));
 if(state.hearth)await say('竈の照会','係「口には入れたが、飲み込んではいない。……でしたら、問題ございません」');
 state.result=R.analyze(state.events);await resultScreen();const v=await c('SC-D7-03',1,'切符の日付に、赤い印が押されていた。');
 let stayed=false;
 if(v==='b'&&await c('SC-EX02',1)==='b'){
 stayed=true;await say('面屋','カオ「残るのかい。今夜は白木の面をつけときな」');
 await c('SC-EX02',2,'宿の座敷に、新しい客が来ていた。\n新しい客「あの……お店の方ですか」');await c('SC-EX02',3,'新しい客「ここ、どこなんでしょう」');
 state.day=8;await say('八日目','鐘が八つ鳴った。翌朝、係が息を切らしてやって来た。\n係「手続きの誤りでございました！　日付は、ただ明日になるだけでして」');await c('SC-EX02',4,'女将「一晩だけの店主だったね。でも、店主は店主だ」');
 }
 if(!stayed){await say('裏手の扉','タナベさんが立ち止まった。\n\nタナベ「僕はここみたいです。'+state.result.tanabe+'……違う世界なんですね」');await c('SC-D7-05',1,'女将「あんた、七日間、どうだった」')}
 await say('見送り',closing+'\n\n扉が開いた。向こう側は、まぶしくて、何も見えなかった。');
 let body='ピッ、ピッ、と、規則正しい音がしていた。\n\n白い天井。カーテンのレール。消毒液の匂い。\n\n医師「……よかった。戻ってきましたね」\n\n医師「'+(stayed?'八':'七')+'日間、意識が戻らなかったんです。';
 if(state.lantern==='full')body+='一時は心臓が止まりかけました。……峠は越えましたよ」';else if(state.lantern==='partial')body+='一時は、本当に危なかった」';else body+='検査では、大きな異常は見つからなくて」';
 await say('目覚め',body+'\n\n右手には、べっこう色の包み紙の飴が、一つ。');
 await c('SC-E02',1,'それから七日が過ぎた。病院の売店の前で、どこかで見たような背広の人が電話をしていた。\n\n「……はい。今週は休みます。大丈夫です、回りますよ、僕がいなくても」');
 const end=el('section',undefined,'paper hero');end.append(el('div','終幕','eyebrow'),el('h1',state.result.world),el('p','窓の外に、川が見えた。どこにでもある、普通の川だった。'),el('p','同じ病院の、同じ廊下だった。違う扉をくぐったはずなのに。'),el('p','ちゃんと、日が沈んでいくところだった。'),el('p','明日が来る。'),btn('もう一度、診断結果を見る',async()=>{await resultScreen();root.replaceChildren(end)},'primary'),btn('最初に戻る',home));root.replaceChildren(end);window.scrollTo(0,0);
}
async function play(name,sex){state={name,sex,day:0,events:[],visits:[],apprentices:new Set(),role:'undecided',festDone:false,lantern:'none',result:null};try{await prologue();for(let day=1;day<=7;day++){state.day=day;await morning(day);await explore();if(day<7)await night(day)}await ending()}catch(e){console.error(e);render('読み込みに失敗しました','試遊の不具合です。最初からやり直してください。',[['最初に戻る',home,'primary']])}}
function home(){state=null;const p=el('section',undefined,'paper hero');p.append(el('div','物語統合試遊','eyebrow'),el('h1','七日町'),el('p','見知らぬ川辺で目を覚ました。日付のない切符を手に、七日間だけの町へ。'),el('p','自由に過ごした七日間のあと、あなたの行き先が告げられます。'),el('p','名前（任意）','note'));const name=el('input');name.placeholder='あなた';name.maxLength=20;name.setAttribute('aria-label','名前');p.append(name);p.append(el('p','主人公の性別（任意）','note'));const sex=el('select');sex.setAttribute('aria-label','主人公の性別');for(const v of ['指定しない','男性','女性']){const o=el('option',v);sex.append(o)}p.append(sex,btn('物語を始める',()=>play(name.value.trim()||'あなた',sex.value),'primary'),el('p','短縮試遊版。背景・ミニゲームは未実装。選択に正解・不正解はありません。途中の保存はまだありません。','note'));root.replaceChildren(p);window.scrollTo(0,0)}
home();
})();