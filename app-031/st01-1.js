(function(){
'use strict';
const rows=[
 ['DC2','中断した目標','自分で決めた目標にしばらく手をつけられなかったら、また取りかかる日を自分で決める。','期限の有無や予定を決められる自由'],
 ['DE1','人と過ごす機会','予定のない休日に、誰かを誘って一緒に過ごす機会を自分から作る。','誘える相手の都合や休日の少なさ'],
 ['DA1','負担が偏ったとき','何人かで作業をしていて一人に負担が偏ったとき、自分も引き取れそうな作業を具体的に申し出る。','役割分担や手を貸せる余裕'],
 ['DE3','空いた時間','予定を終えて時間が空くと、まだ何か別のことを始めたい気持ちになる。','その日の疲れや興味を持てる活動の有無'],
 ['DA3','違う進め方','自分と進め方が違っても、仕上がりの条件が合っていれば、やり方は担当する人に任せる。','結果を引き受ける責任の重さや相手の経験'],
 ['DC3','引き受けた役割','引き受けた役割を予定どおり果たすのが難しくなったら、自分から相手に別の進め方を相談する。','自力で調整できる場合や相談相手の不在'],
 ['DE2','違う意見','話し合いで周りと自分の意見が違うときは、決まる前に自分の考えを伝える。','意見の重要度や発言しやすい立場かどうか'],
 ['DA2','自分がまとめる場','自分が話をまとめるときは、自分の案と違う意見も出せるように、ほかの人に声をかける。','進行役の経験や時間の余裕']
];
const labels=Object.freeze({a:'よく当てはまる',al:'やや当てはまる',mid:'どちらともいえない',bl:'あまり当てはまらない',b:'当てはまらない',skip:'保留・そういう機会がない'});
const levels={a:2,al:1,mid:0,bl:-1,b:-2,skip:null};
const items=Object.freeze(rows.map(([id,c,p,g])=>Object.freeze({id,d:id[1],f:id.slice(1),c,p,a:labels.a,b:labels.b,g,direct:true})));
function evaluate(answers){
 if(!answers||typeof answers!=='object'||![null,Object.prototype].includes(Object.getPrototypeOf(answers)))throw new TypeError('回答形式が違います');
 const states={},details=[];
 for(const id of Object.keys(answers)) if(id.startsWith('D')&&!items.some(q=>q.id===id))throw new TypeError('未登録の自己申告');
 for(const q of items){
  const id=q.id, given=Object.hasOwn(answers,id), value=given?answers[id]:null;
  if(given&&(typeof value!=='string'||!Object.hasOwn(labels,value)))throw new TypeError('直接申告の選択が不正です');
  const level=given?levels[value]:null, ids=level===null?[]:[id];
  states[id]={id,f:q.f,value,level,ids};
  if(ids.length)details.push({title:'普段の自分について：'+q.c,text:'自己申告「'+labels[value]+'」。この場面では、'+q.g+'によっても変わります。',ids});
 }
 return {states,details};
}
globalThis.FimeSignals=Object.freeze({items,labels,evaluate});
})();
;
(function(){
'use strict';
// R106: one event per answered situation, no inferred preference intensity.
const schema={"O1a":"a:a:O1.read_mechanism|b:b:O1.read_practical|both_read::O1.read_mechanism:O1.read_practical|try::O1.try","E1a":"a:a:E1.join|b:b:E1.solo|invite_response::E1.invite_response|wait::E1.wait","C1a":"a:a:C1.plan|b:b:C1.step|first::C1.first","C3c":"a:a:C3.early|b:b:C3.usual","A1a":"a:a:A1.offer|b:b:A1.on_request|help::A1.help|other::A1.other","O2a":"a:a:O2.form|b:b:O2.content|both_focus::O2.form:O2.content|whole::O2.whole","C2a":"a:a:C2.spread|b:b:C2.batch|free::C2.free|split::C2.split","E2a":"a:a:E2.propose|ask::E2.ask|b:b:E2.hear_first|listen::E2.listen","A3a":"a:a:A3.completion|b:b:A3.check|consult::A3.consult","O3a":"a:a:O3.combine|adapt::O3.adapt|b:b:O3.model|original::O3.original","C3a":"a:a:C3.early|b:b:C3.usual","A2a":"a:a:A2.confirm|b:b:A2.decide|recipient::A2.recipient","E3a":"a:a:E3.continue|b:b:E3.rest|finish::E3.finish|other::E3.other","X1a":"a:a:X1.test|b:b:X1.manual|compare::X1.compare|stop::X1.stop","A1b":"a:a:A1.offer|ask::A1.ask|b:b:A1.on_request|send::A1.send","C1b":"a:a:C1.plan|b:b:C1.step|delegate::C1.delegate|first::C1.first","O1b":"a:a:O1.read_mechanism|b:b:O1.read_practical|both_read::O1.read_mechanism:O1.read_practical|try::O1.try","C3d":"a:a:C3.early|b:b:C3.usual|later::C3.later","E3b":"a:a:E3.continue|b:b:E3.rest|finish::E3.finish|other::E3.other","A2b":"a:a:A2.confirm|b:b:A2.decide|recipient::A2.recipient","E1b":"a:a:E1.join|after::E1.after|b:b:E1.solo|invite_response::E1.invite_response","O3b":"a:a:O3.combine|adapt::O3.adapt|b:b:O3.model|original::O3.original","C2b":"a:a:C2.spread|b:b:C2.batch|free::C2.free|split::C2.split","A3b":"a:a:A3.completion|b:b:A3.check|consult::A3.consult","E2b":"a:a:E2.propose|ask::E2.ask|b:b:E2.hear_first|listen::E2.listen","C3b":"a:a:C3.early|b:b:C3.usual|later::C3.later","O2b":"a:a:O2.form|b:b:O2.content|both_focus::O2.form:O2.content|whole::O2.whole","X1b":"a:a:X1.test|b:b:X1.manual|compare::X1.compare|replenish::X1.replenish"};
function evaluate(items,answers,{mode='natural'}={}){
 if(!['anchor','natural'].includes(mode)||!answers||![null,Object.prototype].includes(Object.getPrototypeOf(answers))) throw TypeError('回答形式が違います');
 const direct=globalThis.FimeSignals,meta=new Map([...items,...direct.items].map(q=>[q.id,q]));
 if(new Set(items.map(q=>q.id)).size!==items.length||Object.keys(schema).some(k=>!items.some(q=>q.id===k)))throw TypeError('設問が重複または不足しています');
 for(const q of items){
 if(q.id.startsWith('D')){if(!direct.items.some(x=>x.id===q.id)||q.options||!q.direct)throw TypeError('申告項目が不正です'); continue}
 if(!Object.hasOwn(schema,q.id)||q.direct||q.f!==q.id.slice(0,2)||q.d!==q.id[0]||!Array.isArray(q.options)||q.options.some(o=>!Array.isArray(o.support)||typeof o.id!=='string'||!o.note||!o.label)||q.options.map(o=>[o.id,o.anchor||'',...o.support].join(':')).sort().join('|')!==schema[q.id])throw TypeError('設問の意味が不正です '+q.id);
 }
 for(const id of Object.keys(answers))if(!meta.has(id))throw TypeError('未登録の回答 '+id);
 const signals=direct.evaluate(answers),s={},d=signals.states,events={},list=[],details=[];
 for(const q of items.filter(q=>!q.id.startsWith('D')).sort((a,b)=>a.id.localeCompare(b.id))){
  const st=s[q.f]??={ids:[],grade:null,dir:0,code:'',observations:[],support:[]};
  if(!Object.hasOwn(answers,q.id)||answers[q.id]==='skip'){st.code+='-';continue}
  const o=q.options.find(x=>x.id===answers[q.id]); if(!o||typeof answers[q.id]!=='string')throw TypeError('未登録の行動 '+q.id);
  const event=events[q.id]={id:q.id,value:o.id,anchor:o.anchor||null,support:[...o.support],label:o.label,note:o.note};
  st.ids.push(q.id); st.observations.push(event);st.support.push(...event.support);
  st.code+=({a:'1',b:'2'}[event.anchor]||'x');
  details.push({ids:[q.id],title:q.c,text:o.note.replace('十四時便の余裕は比較不能','14時の回へ向かう二つのバスとは別の選び方')});
 }
 for(const [key,st] of Object.entries(s)){
  const n=key==='C3'?4:2;
  st.dir=st.code==='1'.repeat(n)?1:st.code==='2'.repeat(n)?2:0;
 }
 const level=k=>d[k]?.level,yes=(k,n=1)=>s[k]?.dir===n, high=k=>level(k)===2, low=k=>level(k)===-2;
 function add(keys,title,text,weight=0){
  const ks=keys.split(' '),fs=ks.filter(k=>!k.startsWith('D')),ds=ks.filter(k=>k.startsWith('D'));
  if(!fs.length||fs.some(k=>!s[k]?.ids.length)||ds.some(k=>Math.abs(level(k))!==2))return;
  const ids=ks.flatMap(k=>k.startsWith('D')?[k]:s[k].ids);
  list.push({title,text,ids,weight:weight+Number(ds.length>0)*8});
 }
 // R102 integration, predicates on fully matched anchors only.
 if(yes('E2')&&yes('A1')&&yes('A2'))
 add('E2 A1 A2','先に動くことと、自分で決めることは別','話の口火を切るのも、困っている人に声をかけるのも、あなたのほうから。けれど、選ぶ役を引き受けたときには、一緒に決める人の希望を聞きます。最初の一歩は引き取り、最後の判断には相手の声を残す。相談の糸口がないときには頼もしくても、決める手間ごと預けたい人とは、そこで少し行き違うかもしれません。',4);
 if(yes('E2',2)&&yes('A1',2)&&yes('A2',2))
 add('E2 A1 A2','役目が決まる前と後で、動き方が変わる','意見を聞くことから相談を始め、手を貸すときも相手の合図を待ちます。ところが、いったん判断を任されれば、細かな指示を待たずに自分で選びます。何を引き受けてよいかがはっきりしてからの自発性は、最初の静かさだけでは見えにくいところです。',4);
 if(yes('E1',2)&&yes('A1'))
 add('E1 A1','一人を選ぶときと、人に近づくとき','自由な時間には一人の場所を選ぶ一方で、誰かが困っていれば、自分から手を貸そうと声をかけます。人の輪に加わることと、目の前の人に働きかけることを、同じようには選んでいません。一人で過ごす姿だけからは、手助けを持ちかける場面までは見えません。',2);
 if(yes('E1')&&yes('A1',2))
 add('E1 A1','そばにいることと、手を出すことを分けている','誰かと一緒にいる機会は選んでも、その人が何かに手間取ったときは、頼まれてから手を貸すほうを選びます。誰かと過ごすのが自然なときでも、手伝い始める合図は相手に残しています。自分で済ませたい人には心地よくても、頼むのが苦手な人には、手を借りていいかが伝わりにくいこともあります。',2);
 if(yes('C1')&&yes('O3')&&yes('O2'))
 add('C1 O3 O2','段取りが決まっていても、仕上がりは自由','順番は初めに決めるほうでも、作るものまで決まった形にそろえたいわけではありません。光や声の間に惹かれ、自分で作るときには素材を組み替えます。手順の見通しと、表現の幅を分けて考えられるのが持ち味になりそうです。逆に、表現を変えるたびに順番まで組み直す作業では、この二つがぶつかるかもしれません。',3);
 if(yes('C1',2)&&yes('O3',2)&&yes('O2'))
 add('C1 O3 O2','見本はほしい。進め方はその場で選びたい','光の加減や声の響きを味わい、作るなら一つの手本に沿うほうです。一方で、何から始めるかはそのつど選びます。目指す仕上がりに手がかりがあることと、そこまでの道筋を先に決めることは別のようです。手順まで細かく指定されると、途中で気づいた箇所に手を入れる余地が狭まりそうです。',3);
 if(yes('C2')&&yes('A1')&&yes('A3'))
 add('C2 A1 A3','早く取りかかっても、相手を急かすとは限らない','自分の課題には早くから少しずつ手をつけ、手助けも自分から申し出ます。反対に、人に任せたら途中で確認せず、仕上がりを待つほうです。自分が動き始める速さと、相手に途中経過を求めることは別。分担の自由が残る反面、仕上がりの認識が違っていた場合には、気づくのが最後になることもあります。',2);
 if(high('DE1')&&high('DE2')&&yes('E1')&&yes('E2',2))
 add('E1 E2 DE1 DE2','人の話から始めても、違う意見は引っ込めない','誰かと過ごす機会を選び、休みの日も人を誘って会う機会を作るほうだと答えています。相談では人の案を先に聞きますが、違う考えがあるときにはそれを伝えるほうだとも。発言の順番と、意見の違いを表に出すかは別です。周りの案を知ったうえで異論を出せる一方、最初の沈黙を賛成と受け取られることもありそうです。',6);
 if(high('DA1')&&high('DA2')&&yes('A1')&&yes('E2'))
 add('A1 E2 DA1 DA2','自分から声をかけ、相手が違うと言える余地もつくる','相談の最初の案も、手助けの申し出も自分から。普段から負担に気づけば具体的に手を貸そうとし、自分が進める場でも異なる意見を出せるようにすると答えています。先に提案することと、相手が別の案を出せることの両方を大事にする関わり方です。ただ、具体案が早く出るほど、相手にはそれを断るひと手間も生まれます。',5);
 if(high('DA3')&&yes('A3',2)&&yes('E2',2))
 add('E2 A3 DA3','途中を知りたい。でも、やり方までそろえなくていい','相談では相手の案を先に聞き、分担した仕事は途中でも確認するほうです。一方、普段は仕上がりの条件が合えば、違う方法でも相手に任せると答えています。進み具合が見えることと、手順を自分で決めることは別のようです。確認を求めたとき、それが方法の変更まで求める合図に聞こえると、行き違いになるかもしれません。',6);
 if(high('DC2')&&yes('C2',2)&&yes('E3',2))
 add('C2 E3 DC2','休んだあと、次に取り組む日を決めておく','取りかかる時間をまとめ、活動を切り替えるときにもひと息入れるほうです。それでも、自分で決めた目標が中断すると、再び取り組む日を自分で決めるほうだと答えています。毎日少しずつ続けるより、間が空いたときに次の機会を予定に戻すところに工夫が見えます。まとまった時間が取れない週には、この進め方に窮屈さが出るかもしれません。',5);
 if(high('DE3')&&yes('E3',2)&&yes('C2'))
 add('E3 C2 DE3','ひと息入れても、次にやりたいことがある','早くから少しずつ手をつけ、活動の切れ目には休むほうです。一方で、時間が空くと次の活動をしたくなるほうだとも答えています。次に進みたい気持ちと、続けざまに動くことは別。区切りを挟んで何度も取り組める反面、準備のたびに時間を取られる作業には少し手間が増えそうです。',4);
 if(high('DC3')&&yes('C1',2)&&yes('A2'))
 add('C1 A2 DC3','手順は決めすぎず、誰かと交わした話は確かめ直す','進める順番はそのつど決めても、選択を任されたときには相手の希望に立ち返ります。普段も、引き受けた役を予定どおりに果たせなくなったら、相談し直すほうだと答えています。自分で動かせる段取りと、人との合意まで自由に変えることは別。確認が増えると、任せきりにしたい相手とは歩調が合わない場合もありそうです。',5);
 if(low('DE2')&&yes('E2')&&yes('A2'))
 add('E2 A2 DE2','最初に案を出すことと、反対を伝えることは別','まだ案がない場では先に提案し、任された判断では相手の意向を聞き直します。普段、異なる意見をはっきり伝えるという文には当てはまらないと答えています。白紙の場を動かす姿だけでは、相手と意見が割れたときの振る舞いまでは分かりません。反対しないことを、賛成だと思われる場面もあるかもしれません。',6);
 if(yes('E1',2)&&yes('E2')&&high('DE1')&&low('DE2'))
 add('E1 E2 DE1 DE2','誘うのも、案を出すのも自分から。それでも、異論は別','自由時間や食事では一人を選んでも、予定のない休日には人を誘って会う機会をつくると答えています。すでに人が集まるところに加わるか、自分で機会をつくるかで、選び方が違います。相談でも、まだ誰も案を出していないときは口火を切る一方、周りと意見が違うときに決定前に自分の考えを言う、という文は当てはまらないとのこと。自分から場を開く積極さは、いったん動き出した話の向きを変える場面にまで、そのまま延長できません。',10);
 if(yes('A1')&&yes('E2')&&low('DA1')&&low('DE2'))
 add('A1 E2 DA1 DE2','話を開く一言と、その先の一言','困っている人には手を貸そうと声をかけ、案がなければまず自分の案を出します。一方、普段の自分については、負担が偏ったときに具体的な作業を申し出ることも、意見が割れたときに決まる前に自分の考えを伝えることも、当てはまらないと答えています。相談の入口をつくる姿から、分担や意見の違いがはっきりする場でも先に踏み込むとは限りません。',8);
 if(yes('E1',2)&&yes('E2')&&yes('A3')&&high('DE2')){
 const trust=high('DA3');
 add('E1 E2 A3 DE2'+(trust?' DA3':''),'先に意見を出し、任せた後は一歩引く','空き時間には一人を選びますが、相談の始まりには自分の案を出し、周りと違う意見も決まる前に伝えるほうだと答えています。一方、方針を共有していて後から直せる作業を任せた場面では、途中で確かめず仕上がりを待つほうを選んでいます。'+(trust?'仕上がりの条件が合えば、自分と違うやり方も任せるという答えとも重なります。':'')+'方向を決めるときに発言することと、進め方に細かく関わることは別。仕上がりの認識が違うと、途中で確かめない分、違いに気づくのが遅れることもありそうです。',9);
 }
 if(yes('E2',2)&&yes('A3',2)&&low('DE2')){
 const invite=high('DA2');
 add('E2 A3 DE2'+(invite?' DA2':''),invite?'自分の異論を言うことと、誰かの異論を招くことは別':'相談の初めより、形になり始めてから確かめる','相談ではまず周りの案を聞き、自分の考えが違っていても決定前にそれを伝える、という文は当てはまらないと答えています。'+(invite?'その一方で、まとめ役なら、自分と違う意見も出せるように声をかけるほう。自分が異論を出す側か、ほかの人の異論を迎える側かで、発言への関わり方が違います。':'')+'分担した作業では仕上がる前に経過を確かめるほうです。最初にほかの案を待つことは、その後もすべて相手に委ねることとは違います。',9);
 }
 const val=id=>events[id]?.value,pair=(k,v)=>val(k+'a')===v&&val(k+'b')===v;
 if(mode==='natural'){
 if(pair('E2','ask')&&pair('A3','consult')) add('E2 A3','条件は先に聞く。相談のタイミングは相手に委ねる','相談を始めるときは、自分の案より先に、何を望むか、何を条件にするかを尋ねます。ところが作業を任せた後は、困ったときに相手から声をかけてもらう形を選んでいます。希望や条件を聞くのは自分から、途中の相談を始めるタイミングは相手に預ける。相手が迷いを口にしにくいときは、どんな小さなことなら聞いてもよいかを一例伝えると、この渡し方が生きそうです。',12);
 if(pair('E1','invite_response')&&pair('E2','ask'))add('E1 E2','誘いは待っても、問いかけは自分から','講座や食事では、相手から声がかかったら会話や食事に加わる答えです。一方、場の目的が相談と決まると、自分からみんなの希望や条件を尋ねます。何を話すかが白紙のときと、聞くことが見えるとき。どちらを見ているかで、あなたの積極性の印象はずいぶん変わりそうです。',11);
 if(pair('C1','first')&&pair('O3','adapt'))add('C1 O3','入口は決めて、先は少し開けておく','店を回るときも飾り付けでも、最初の一手だけ決めてから動きます。作るときにも、手本を一から置き換えず、一部を変えてみる答えです。手がかりがあると始めやすく、始めた後にも選ぶ余地が残る。この二つがそろう進め方が合いそうです。',9);
 if(pair('C1','first')&&pair('C2','free'))add('C1 C2','最初の一手と、続ける時間は別','どこから始めるかは一つ決めても、先の順番までは決めません。整理や練習に充てるのも、時間が空いたときです。先々まで枠を押さえるより、動けるときに手がかりがある形です。空き時間ができにくい週だけは、次の一回をどこに置くかが分かれ目になりそうです。',9);
 if(pair('A3','consult')&&yes('E2'))add('E2 A3','最初の案は出しても、確認の時期は預ける','相談の場にたたき台を持ち込むのは自分から。任せた後は、途中で必ず見せてもらうのでなく、相手が迷ったら連絡をもらう形です。あなたが最初に示す方向の強さと、途中で相手に残す裁量は違って見えます。最初の案も変えていいと伝えると、任された人にもその余白が見えそうです。',8);
 }
 const cc=s.C3?.code||'',contexts={
 '1212':['次の回がある日は、予定のバスを選ぶ','一人でも友人とでも、一回限りなら一本早いバス、次もあるなら予定のバスです。誰と行くかより、同じ映画を次の回にも観られるかで、待つ時間の使い方が変わっています。'],
 '2121':['次があるときに、むしろ早く出る','一人でも友人とでも、一回限りなら予定のバス、次もあるなら一本早いバスです。機会が限られるほど早く動く、という読み方には収まりません。早く着いて何をしたいかでも、バスの選び方は変わりそうです。'],
 '1122':['誰かと行く日に、余裕を残す','上映が一度だけでも次の回があっても、友人となら一本早いバス、一人なら予定のバスです。自分一人の予定と、友人と待ち合わせる予定で、どこにゆとりを置くかが変わっています。'],
 '2211':['一人のときに、早く着く時間を取る','一回限りでも次の回があっても、一人では一本早いバス、友人となら予定のバスを選びました。早めに着いて過ごす時間を取るのは、一人の予定のほうです。どちらのバスも定刻なら間に合う中での違いです。'],
 '1111':['早く着く余白を残す','誰と行くか、次の上映があるかが変わっても、映画館に早く着くほうを選びました。予定の前に空白を置くなら、家よりも、もう移動を済ませた場所。待つ時間の持ち方に一貫性があります。'],
 '2222':['出発までの時間を手元に残す','同行者や次の上映の有無が変わっても、予定のバスを選びました。定刻なら間に合う条件では、先に現地で待つよりも、出かける前の時間を使うほうです。遅刻しやすさとは別の話です。']};
 if(contexts[cc])add('C3',...contexts[cc],cc==='1111'||cc==='2222'?1:7);
 else if(mode==='natural'&&cc.length===4&&!cc.includes('-')&&cc.includes('x')&&[val('C3b'),val('C3d')].includes('later')){
 const both=val('C3b')==='later'&&val('C3d')==='later';
 add('C3','バスを変えるか、予定そのものを動かすか',(both?'友人とでも一人でも':val('C3b')==='later'?'友人と行くとき':'一人で行くとき')+'、次の上映も選べるなら、観る回そのものを変える答えです。出発を急ぐかどうかの前に、目指す時刻を組み直す選択があります。これは元の回にどれだけ余裕をもって向かうかとは比べられません。',5);
 }
 if(pair('O1','both_read')&&mode==='natural')add('O1','「どうする」と「なぜ」を切り離さない','カメラでもパン作りでも、使えるコツが書いてあれば仕組みの話はもういい、とはなりませんでした。理由と方法を並べて知ろうとするところが共通しています。新しいことを教わるときは、手順の横に理由が一言あるだけで、試したいことが増えるかもしれません。',5);
 if(pair('O1','try')&&mode==='natural')add('O1','手を動かすところから始める','撮る、焼いてみる。基本が分かった段階で次に選んだのは、解説を増やすより自分で試すことでした。実物を前にしてから知りたいことが出てくるのか、すでに説明が十分なのかは別です。これだけで関心の広さは決まりません。',3);
 const arts=mode==='natural'?['a','b','both_focus','whole']:['a','b'];
 if(arts.includes(val('O2a'))&&arts.includes(val('O2b'))){
 const oa=val('O2a'),ob=val('O2b');
 const head=pair('O2','both_focus')?'何が描かれたかも、どう届くかも':pair('O2','whole')?'細部に分けず、一つの作品として':yes('O2')?'光の色や声の響きに惹かれる':yes('O2',2)?'作品の中で人がどう暮らし、動くか':'写真と声、それぞれの味わい方';
 const art=({a:'写真では光の色や影の形に',b:'写真では写る人の暮らしに',both_focus:'写真では光や影と、そこに写る人の暮らしの両方に',whole:'写真では一枚の全体に'})[oa]+'目を向け、'+({a:'朗読では声の響きや間を味わいます。',b:'朗読では人物のやりとりや展開を追います。',both_focus:'朗読では声の響きや間と、物語の展開を一緒に楽しみます。',whole:'朗読では作品全体の雰囲気に浸ります。'})[ob];
 const make=yes('O3')?'絵や文字、生地と具でも、別々の手本から組み合わせを作っています。取り合わせを変えると、同じ材料もどんなふうに違って見えるか。作る側では、そこを試せる余地があります。':yes('O3',2)?'一方、自分で作るときは一つの手本に沿います。何を味わうかと、作り方をどれだけ変えたいかは、分けて考えるほうがあなたには合いそうです。':mode==='natural'&&pair('O3','adapt')?'自分で作るときは全体を借りて、絵や具だけを替えてみる答えです。土台を残して一か所だけ変えると、どこで印象が変わるかを比べられます。':mode==='natural'&&pair('O3','original')?'作るときはカードもおやつも、手本を置かずに一から考えるほう。好きな作品を繰り返し味わうことと、作るときに誰かの形を借りることは別のようです。':'';
 const gloss=pair('O2','both_focus')?'表現を味わうか、内容を追うか。その二つをどちらかに絞らないのが、好きな作品にもう一度触れるときの特徴です。':pair('O2','whole')?'どの部分が好きかより、見終えたとき、聴き終えたときに残る感じのほうが、好みを話す入口になるかもしれません。':yes('O2')?'好きな場面の良さを人に伝えるなら、あらすじに収まらない光景や、ほんの一拍の間も手がかりになりそうです。':yes('O2',2)?'人がどんな日々を送り、その先に何が起きるかが、作品をもう一度味わう入口です。':'一方の答えだけで、作品一般の好みを決めるのは早そうです。';
 add(make?'O2 O3':'O2',head,art+gloss+make,6);
 }
 if(yes('C1')&&yes('C2'))add('C1 C2','先の見通しを、今日の一歩にする','最初に全体の順番を決めるだけでなく、写真整理や練習にも今日から何日かに分けて取りかかります。段取りと着手がつながる形です。途中で条件が変わりそうなら、順番を見直す日も一つ決めておくと、最初の計画を生かしやすそうです。',3);
 if(yes('C1',2)&&yes('C2',2))add('C1 C2','時間はまとめて、中身はその場で','整理や練習には後半にまとまった時間を取りますが、店を回る順番や飾る順番はそのつど選びます。作業する枠を決めることと、中の順番まで決めておくことは別。大きな枠が取れない週には、どこまでなら切り出せるかが鍵になりそうです。',3);
 if(mode==='natural'&&pair('A2','recipient')&&pair('E2','listen'))add('E2 A2','自分の案が必要になるのはどこか','相談では、ほかの案だけで足りるなら、自分の案を加える必要はないという選び方です。ところが、選ぶ役を任されると、贈る相手の持ち物や記事を読む人を手がかりに、自分で決めています。発言の少なさだけからは見えにくいのが、引き受けた後の判断です。',10);
 if(mode==='natural'&&s.E2?.ids.length===2&&s.A3?.ids.length===2){
  const opening={a:'自分の案から始める',b:'人の案を聞いてから自分の案を出す',ask:'条件を尋ねる',listen:'案が足りないときに限って提案する'};
  const later={a:'仕上がりを待つ',b:'途中で一度確かめる',consult:'迷ったら声をかけてもらう'};
  const i=val('E2a'),j=val('E2b'),h=val('A3a'),k=val('A3b');
  if(opening[i]&&opening[j]&&later[h]&&later[k]){
   const start=i===j?'店選びでも次の活動を決めるときでも、'+(i==='ask'?'希望や目的を先に尋ねる':opening[i])+'ほうです。':'店選びでは'+(i==='ask'?'食べたいものを聞く':opening[i])+'一方、次の活動を決める場では'+(j==='ask'?'目的を確かめる':opening[j])+'答えでした。';
   const finish=h===k?'初めて組む人に紹介文を頼んでも、いつもの仲間に道具を頼んでも、'+later[h]+'形を選びました。':'初めて組む人の紹介文では'+later[h]+'のに対し、いつもの仲間に道具を頼むときは'+later[k]+'形です。';
   const frame=h!==k?['任せた後の距離は、仕事ごとに違う','相談での振る舞いから、任せた後にどこまで関わるかは決まりません。変わったのは相手との付き合いだけでなく、文章と道具という仕事の種類もです。どちらなら途中のずれに気づきやすいか、という目で見ると、違いの理由を探れそうです。']:h==='consult'?['途中で声をかける時は、相手に選んでもらう','気にかけていると伝えることと、進み具合を見せてもらうことは別。途中で声をかけるタイミングは、手を動かす人の側に残ります。相談していいか迷う相手には、例えば何を聞いてほしいかを一つ添えると伝わりそうです。']:h==='b'?['途中で一度、見えるようにする',i===j&&i==='a'?'最初の方向を自分から示し、任せた後にも一度、互いの見ているものをそろえる機会を置きます。途中で見たいのが完成度なのか方向なのかを伝えると、相手も何を見せればいいか迷わずに済みそうです。':'話を始めるときに誰の案を先に出すかとは別に、任せた後には自分が確かめる機会を一度置きます。進み具合を知りたいだけなら、直してほしい箇所があるという意味ではないことも、一緒に伝えるとよさそうです。']:['仕上がるまでの時間は、相手のもの','相談の段階に自分の出番があっても、作業の途中に同じだけ出番を設けるわけではありません。どちらも後で直せる仕事です。直しにくいものを頼むときには、どこで一度見るかを変える余地があります。'];
   add('E2 A3',frame[0],start+finish+frame[1],h===k&&i===j?7.5:4.5);
  }
 }
 if(mode==='natural'&&pair('O1','both_read')&&pair('O2','both_focus'))add('O1 O2','仕組みも使い方も、響きも物語も','解説なら、なぜそうなるかと、どうすればうまくいくか。写真なら光や影と人の暮らし、朗読なら声や間と話の展開。どちらか一つを選べる場面でも、二つとも拾う答えが重なりました。新しいものに触れるとき、入り口を一つに絞らないところが見えます。',8);
 if(mode==='natural'&&pair('O1','try')&&pair('O3','original'))add('O1 O3','見本より先に、自分の手で確かめる','撮ることもパン作りも、基本が分かったら次は試す。カードとおやつでは、手本の一部を直すより一から考えます。すでに入口が見えているときに、先に自分のやり方を試せる余地を取る答えです。やってみた後で手本と照らし合わせれば、最初から手本に沿うと気づかなかった違いを見つけられそうです。',8);
 if(mode==='natural'&&pair('C2','split')&&pair('C1','first'))add('C1 C2','まず一度、手をつけてみる','店巡りも飾り付けも、先に決めるのは最初の一つ。整理では今日できるところまで進め、曲は一度通してから後日の練習箇所を絞ります。始める前に全部を決めず、取りかかった後の自分にも判断を残す形です。ほかの人と進めるなら、一度やってからどこで続きを相談するかだけ、先に決めておくと動きやすそうです。',9);
 if(yes('E1',2)&&yes('E2')){
 const tail=yes('A3')?'さらに、頼んだ紹介文も道具も、仕上がったところで受け取ります。最初に方向を示すことと、作業の途中まで自分が関わることも別です。':yes('A3',2)?'任せた作業も途中で一度確かめます。自由時間の静けさだけでは、相談の始まりと作業の途中に自分の出番を置くところは見えにくそうです。':'';
 add('E1 E2'+(tail?' A3':''),'一人で過ごしても、最初の案は自分から','講座の前も食事も一人を選びます。ところが、店選びや次の活動の相談でまだ案が出ていなければ、先に自分の候補を出します。誰かと過ごす機会を選ぶことと、話し合いの口火を切ることでは、前に出る場面が違います。'+tail,10);
 }
 if(yes('E1')&&yes('E2',2)){
 const tail=yes('A3',2)?'紹介文や道具を任せた後は、途中で一度確かめるほうです。最初に人の意見を聞くことと、後の進み方まで相手に預けることは違います。':yes('A3')?'紹介文や道具を頼んだ後も、仕上がりを待ちます。自分から人に近づく一方で、案を出したり作業を進めたりする時間は相手に残す形です。':'';
 add('E1 E2'+(tail?' A3':''),'輪には入る。提案は人の話を聞いてから','講座では参加者に話しかけ、食事も顔なじみと一緒に。けれど、相談ではすぐに自分の案を出さず、ほかの人の候補を聞いてから話します。人との距離の取り方と、発言の順番は別のようです。'+tail,10);
 }
 if(yes('E2',2)&&yes('A3',2))add('E2 A3','先に人の案を聞き、途中で一度確かめる','店選びでも活動の相談でも、まず周りの候補を聞いてから自分の案を出します。ところが紹介文や道具を任せた後は、完成を待たずに一度途中で確かめます。相談の入口で人に先を譲ることと、その後も見届けるだけでいることは別。何を途中で見せてほしいかを最初に伝えると、どの程度まで進めてよいかも相手に伝わりそうです。',9);
 if(mode==='natural'){
 if(pair('C1','first'))add('C1','最初の一つだけは先に決める','店巡りでも飾り付けでも、始める場所だけを先に決め、残りは開けておきます。全部の順番を決めるか、成り行きに任せるかの二択ではありません。先が読みにくい仕事でも、最初の一つだけ分かれば動けるか、振り返る手がかりになります。',3);
 if(pair('E2','ask'))add('E2','案より先に、選ぶ手がかりを聞く','食事なら何を食べたいか、活動なら今回の目的は何か。候補を聞くのでも、自分の案を出すのでもなく、候補を比べる手がかりを先に尋ねる答えです。その後、最初の案を誰が出すかまでは決まっていません。',3);
 if(pair('E2','listen'))add('E2','案を持っていても、足りるかを先に見る','どちらの相談でも、自分にも案があるのに、出すかどうかは場に候補が足りているかで決めます。案が浮かばない沈黙と、もう十分だと見ている沈黙は、外から区別しにくいものです。',3);
 if(pair('A3','consult'))add('A3','途中の相談は、相手の合図で','初めて組む人にも慣れた仲間にも、迷ったら声をかけてほしいと伝えます。決まった時点で経過を聞くのとは違い、どの時点で相談が要るかを相手に残す形です。相手が実際に困ったか、相談したかは別です。',3);
 }
 if(mode==='natural'&&val('A1a')==='help'&&val('A1b')==='send'&&pair('A3','consult'))add('A1 A3','手伝うときは具体的に、任せたら合図を待つ','荷造りなら何をしていいか聞いて任された物を詰める。宿探しなら候補を調べて送る。自分が助ける側では、申し出るだけでなく、何をするかまで選んでいます。逆に紹介文や道具を人に頼む側になると、途中で一度見せてもらうより、困ったら声をかけてほしいと伝える答えです。手を貸す範囲を具体的にする一方、助けが必要な時を決める余地は、作業を任せた人に残しています。',11);
 if(mode==='natural'&&val('E1a')==='wait'&&val('E1b')==='after')add('E1','一人で過ごす時間の、その後','講座の前は席で待ち、昼休みには一人で食べてから顔なじみに話しかけます。食事の時点だけで区切ると見えないのは、食べ終えたところで自分から会話を始めるところです。一緒に食べたいかと、話したいかは、別々に考えられます。',3);
 list.sort((a,b)=>b.weight-a.weight);
 const claims=[],used=new Set();
 function take(c){if(c&&claims.length<3&&!c.ids.some(i=>used.has(i))){claims.push(c);c.ids.forEach(i=>used.add(i))}}
 take(list[0]); take(list.find(c=>c.ids.includes('O2a')&&!c.ids.some(i=>used.has(i)))); if(contexts[cc]&&new Set(cc).size===2)take(list.find(c=>c.ids.includes('C3a')));
 list.forEach(take);
 if(!claims.length){
 const complete=Object.entries(s).filter(([k,v])=>k!=='X1'&&k!=='C3'&&v.ids.length===2&&(mode==='natural'||!v.code.includes('x')));
 const names={O1:'新しいことへの入り方',O3:'手本との距離',C1:'どこまで先に決めるか',C2:'時間の分け方',E1:'人と過ごすきっかけ',E2:'相談の始め方',E3:'活動の区切り',A1:'手を貸す合図',A2:'選ぶ役を任されたとき',A3:'人に任せた後'};
 for(const [k,v] of complete)if(names[k])take({title:names[k],ids:v.ids,text:v.observations.map(e=>meta.get(e.id).c+'では「'+e.label+'」').join('、')+'という答えでした。'+(v.dir?'二つの場面で似た選び方が出ていますが、ほかの場面でも同じとは限りません。':'この二つだけでは、いつも同じ選び方かまでは分かりません。')});
 }
 const title=claims[0]?.title||'今の答えから分かる範囲';
 const paragraphs=claims.length?claims.map((c,i)=>(i?c.title+'。\n':'')+c.text):['今の回答だけでは、場面を越えて繰り返す傾向を十分に読み取れません。一つの選択から、性格全体を決めることはしません。'];
 return {title,paragraphs,claims,details:[...details,...signals.details],states:s,signalStates:d,events};
}
globalThis.FimeActions=Object.freeze({evaluate});
})();
window.FIME_R106_MODE="natural";
