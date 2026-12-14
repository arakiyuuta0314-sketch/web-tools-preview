(function(){
'use strict';
const lens={
O1:['知りたいこと','仕組みまで知る','使い方を深める'],O2:['鑑賞の焦点','表現の細部を味わう','人物や出来事を追う'],O3:['作り方','組み合わせを変える','見本に沿って磨く'],
C1:['手順','先に順序を決める','そのつど順番を選ぶ'],C2:['取り組む配分','早くから少しずつ進める','後でまとめて取り組む'],C3:['出発の余裕','早い便で余裕をとる','家の用事を進めて通常の便に乗る'],
E1:['人との時間','人と過ごす','一人で過ごす'],E2:['相談での発言','自分から案を出す','他の案を先に聞く'],E3:['活動の切れ目','次へ続けて移る','ひと息入れる'],
A1:['手助け','先に声をかける','頼まれてから手を貸す'],A2:['任された選択','希望をもう一度聞く','委ねられた範囲で自分で選ぶ'],A3:['任せた後','仕上がりを待つ','途中でも確かめる'],X1:['印刷の行き違い','まず試す','説明を先に読む']};
const modules=[
['O2','O3','O1',[
'表現の違いを味わい、自分でも組み替える|どう見せ、どう聞かせるかに目や耳が向きます。作る側でも、素材の取り合わせを変えてみたい人です。|同じ題材でも別の見せ方を探せそうです。一方、形を変えないほうがよい場面では、その工夫がかえって余分になることもあります。',
'表現に惹かれても、作るときは見本を磨く|色や声の細部を味わうことと、独自の形を作ることは別のようです。作る側では、一つの形を手がかりに仕上がりを詰めるほうです。|同じ形の中にある違いを楽しめそうです。見本がないときは、何を基準に磨くかが最初の難所かもしれません。',
'見るときは中身、作るときは自分の組み合わせ|人の動きや出来事に注目しながら、作る側では用意された形をそのまま使うより、いくつかを組み替えたくなります。|伝えたい内容に合わせて形を変えられる反面、組み合わせを試すほど決めることも増えます。',
'人物や出来事を追い、作るときは見本に沿う|鑑賞では出来事のほうに引き込まれ、制作では見本に沿って仕上げます。作品に触れるときには、場面や完成形といった具体的な手がかりがよく似合います。|お手本があれば仕上げに力を注げる一方、お手本自体を変えたいときには、どこから崩すかで迷うかもしれません。'],
['使い方が分かってからも、どうしてそうなるのかに関心が続きます。','さらに知りたいのは、実際に使う場面で役立つコツです。']],
['E1','E2','A3',[
'輪に入り、相談のきっかけもつくる|誰かと過ごす時間を選び、決め事では最初の案も自分から出します。人と関わるとき、話題を受け取るだけでなく、周りが反応できるものを差し出すほうです。|話の出発点を作れる反面、初めの一案が結論のように聞こえることもありそうです。',
'人と過ごしたい。相談はまず聞きたい|人と一緒にいたい気持ちと、自分の案で話を始めたい気持ちは別のようです。輪に加わりながら、相談では周りの案が出るのを待ちます。|他の人が話し始める余地を残す一方、聞いている間に賛成したと受け取られることもあります。',
'一人の時間を選んでも、相談では口火を切る|空き時間には一人を選びますが、何かを決める場では自分から考えを出します。人付き合いの量を見ただけでは分からない、意見を前に出す一面です。|相談に具体的な案を持ち込める反面、普段の過ごし方だけを見た人には、その積極性が伝わりにくいかもしれません。',
'自分の時間を取り、相談では人の案を待つ|一人で過ごす時間を選び、相談でも自分の案で場を埋めるより、周りが何を考えているかを先に聞きます。|他の人の提案を踏まえて話せる一方、自分にも案があることが見えにくい場面がありそうです。'],
['一方、人に何かを任せたときは、途中の進め方も相手に預けます。','人に何かを任せたときは、完成を待たずに一度、経過を確かめます。']],
['A1','A2','C1',[
'手を貸すのは早くても、希望は本人に聞く|困っている人には自分から声をかけます。でも、選ぶ役を任されたときにまで自分だけで決めるわけではありません。関わり始めるのは自分でも、決めるところには相手の意向を残します。|相手は頼みやすくなりそうです。ただ、考える手間ごと預けたい人には、再確認が負担になることもあります。',
'申し出るところから、任された判断まで引き取る|手が空いていれば声をかけ、選ぶことを任されたら自分で決めます。相手が頼む手間も、細かく指示する手間も軽くしやすい関わり方です。|反面、相手の気が途中で変わると、選び直す機会が少ないかもしれません。',
'関わる前も、任された後も、本人の意向を待つ|手伝いは頼まれてから。選ぶことを委ねられても、相手の希望をもう一度聞きます。引き受けてよい範囲を見極めながら関わる姿です。|先回りしすぎない一方で、頼みづらい人には、手を貸せること自体が伝わりにくそうです。',
'頼まれるまでは待ち、任されたら自分で進める|助けを申し出ることには控えめでも、任された先まで指示を待つわけではありません。自分で判断する境目が、相手から委ねられたところに見えます。|役割が明確なときには話が進みやすく、頼むのが苦手な相手とは出番がすれ違うかもしれません。'],
['作業の順番については、自分一人でも二人でも、先に決めるほうです。','作業の順番については、自分一人でも二人でも、そのつど決める余地を残します。']],
['C2','E3','C3',[
'早く小さく始め、一区切りの後は次へ移る|日を分けて少しずつ取り組む一方で、活動を一つ終えると、余力があれば間を空けずに次へ進みます。少しずつ進めることと、よく休むことは別のようです。|早い段階で手応えを得られそうですが、止めどころを決める必要がある日には気を配る点も増えそうです。',
'少しずつ進め、一区切りで休む|日を分けられるなら早くから手をつけ、次にも取りかかりたいときでも、一区切りつけば間を取ります。小さな区切りを重ねる進め方が似合います。|途中で見直す余地がある反面、毎回準備し直す作業では手間もかかります。',
'まとめて取りかかり、そのまま次へ進む|始めるのは後のまとまった時間でも、動き出したら次の活動まで続けて進みます。早く取りかかるかどうかだけでは見えにくい、始めた後の勢いがあります。|途中の切り替えを少なくできる一方、確保した時間が急に短くなると予定が詰まりそうです。',
'時間はまとめて取り、活動の合間は空ける|一つの用事にはまとまった時間を使い、別の活動に移るときはひと息入れます。長く取り組むことと、次々に動くことは別のようです。|一つずつ区切って取り組める一方、短い空き時間が続く日はまとまった時間を見つけにくそうです。'],
['催しに出かけるときは、同行者や時刻の変更しやすさが違っても、早い便で余裕を取ります。','催しに出かけるときは、同行者や時刻の変更しやすさが違っても、家の用事を進めて通常の便を選びます。']]
];
function evaluate(items,answers){
const keys=Object.keys(lens),ids=k=>[...(k==='C3'?'abcd':'ab')].map(x=>k+x),all=keys.flatMap(ids);
const check=x=>{if(!x)throw new TypeError('入力を確認してください')};
check(Array.isArray(items)&&items.length===all.length&&answers&&[null,Object.prototype].includes(Object.getPrototypeOf(answers)));
const table=new Map(items.map(i=>[i.id,i]));
for(const id of all){const i=table.get(id);check(i&&i.d===id[0]&&i.f===id.slice(0,2)&&['a','b','p','c','g'].every(k=>typeof i[k]==='string'&&i[k].trim()))}
for(const [k,v] of Object.entries(answers))check(table.has(k)&&['a','b','al','bl','both','mid','skip'].includes(v));
const states={},details=[],candidates=[],q=id=>table.get(id);
const mode=v=>v==='a'||v==='al'?1:v==='b'||v==='bl'?2:0;
for(const k of keys){
 const values=ids(k).map(i=>Object.hasOwn(answers,i)?answers[i]:null);
 const valid=ids(k).filter((i,j)=>values[j]&&values[j]!=='skip');
 const code=values.map(v=>mode(v)||({both:'D',mid:'M',skip:'-'}[v]||'-')).join('');
 const dir= /^1+$/.test(code)?1:/^2+$/.test(code)?2:0;
 const grade=values.some(v=>mode(v)&&v.length===2)?values.some(v=>mode(v)&&v.length===1)?1:0:2;
 states[k]={values,code,dir,ids:valid,grade:values.some(mode)?grade:null};
 if(!valid.length)continue;
 const body=valid.map(i=>q(i).c+'：'+({both:'両方に当てはまる',mid:'中立'}[answers[i]]||((answers[i].length===2?'やや':'はっきり')+'「'+q(i)[answers[i][0]]+'」'))).join('。');
 details.push({title:lens[k][0],text:body+'。別の見方：'+[...new Set(valid.map(i=>q(i).g))].join('・'),ids:valid});
}
const add=(title,text,ks,score,tail='')=>{const ids=ks.flatMap(k=>states[k].ids);if(ids.length)candidates.push({title,text,ids,score,ks,tail})};
function nuance(ks){
 const light=ks.filter(k=>states[k].grade===0),mixed=ks.filter(k=>states[k].grade===1);
 if(!light.length&&!mixed.length)return '';
 const focus=light.length?light:mixed;
 const n=focus.map(k=>lens[k][0]).join('と');
 const style={O:'好みの差は小さく、もう一方にも近い選び方です。',E:'どちらかといえば、という程度の違いです。',C:'ここでの差は小さめです。',A:'強いこだわりとまでは言えません。',X:'差は小さめです。'};
 return light.length?n+'については、'+style[focus[0][0]]:focus.map(k=>k==='C3'?'出発の余裕については、場面によって好みのはっきりし方が違います。':lens[k][0]+'では、'+states[k].ids.filter(i=>answers[i].length===1&&mode(answers[i])).map(i=>q(i).c).join('、')+'のほうに、よりはっきりと好みが出ています。').join('');
}
const bridge={
 O2:['仕組みまで調べたくなるのも、できあがったものの内側にある工夫を楽しむ一面と重なります。','道具や料理では実際に使えるコツに引かれます。味わうときと、使いこなしたいときでは、知りたい部分が違うようです。','一方で、道具や料理では、どうしてそうなるのかを確かめたい。作品の中で何が起きたかを追うことと、働きの理由を知ることの両方に関心が向きます。','道具や料理でも、まず具体的な場面で役立つコツに関心が向きます。'],
 E1:['最初の案は出しても、人に任せた仕事は仕上がりを待つ。最初に関わることと、途中まで自分で見届けることは分かれています。','人に任せたことも途中で一度確かめます。話を始めるだけでなく、進み具合を共有する機会も求めるほうです。','人に任せたことも仕上がりを待ちます。相談でも分担でも、まず相手の考えが形になる余地を残します。','けれど、人に任せたことは途中でも確かめます。提案を待つ場面と、進み具合を知りにいく場面では、関わり方が変わります。'],
 A1:['段取りも先に決めるほうで、順序をあらかじめ決めておくことと、人の意向を途中で聞き直すことは両立しています。','一方、段取りはそのつど選びます。順番も人の意向も、初めに決め切る必要はなさそうです。','任された選択は自分で進め、作業の順序も先に決めます。判断の範囲が見えたところで、進め方を具体化する姿が浮かびます。','ただ、段取りはそのつど選ぶほう。任されたことを自分で判断するのと、手順を先に固めるのは別のようです。'],
 C2:['催しにも早い便で向かいます。取りかかりと出発の両方で、早めに動く選び方が重なります。','一方、催しの日は家の用事を進めて通常の便に乗ります。早く取りかかることと、早く到着することは別のようです。','一方、催しには早い便で向かいます。取りかかりを後にまとめることと、出発に余裕を持たせることは両立しています。','催しの日も、家の用事を進めて通常の便に乗ります。まとまった時間や、出発までに使える時間を生かす姿が重なります。']};
for(const [x,y,z,choices,extra] of modules){
 const a=states[x].dir,b=states[y].dir,c=states[z].dir;
 if(!a||!b)continue;
 let [h,t,u]=choices[(a-1)*2+b-1].split('|');
 const ks=[x,y];const anchor=x==='E1'||x==='A1'?b:a; const include=c&&states[z].grade>=Math.min(states[x].grade,states[y].grade)&&!(x==='A1'&&b===1);if(include){ks.push(z);t+=bridge[x][2*(anchor-1)+c-1]}
 const focus=ks.reduce((s,k)=>s+states[k].grade,0)/ks.length;
 const relation=x==='O2'?(a!==b?3:a===c?2.5:1.5):x==='E1'?(a!==b?3:b===1&&c===1?2:1):x==='A1'?(a===b?3.3:1.6):a!==b?2:c===a?3:1;
 add(h,t+nuance(ks),ks,10+focus*2+relation+(include?.5:0)+(include&&anchor!==c?0.8:0),u);
}
if(states.E2.dir&&states.A3.dir&&!states.E1.dir){
 const m=states.E2.dir,n=states.A3.dir;
 const title=['自分から案を出し、任せた先は待つ','最初の提案と途中の確認に関わる','先に案を聞き、仕上がりを待つ','相談では先に聞き、途中では確かめる'][(m-1)*2+n-1];
 const t=['相談では自分から案を出します。','相談では、まず周りの案を聞きます。'][m-1]+bridge.E1[(m-1)*2+n-1];
 add(title,t+nuance(['E2','A3']),['E2','A3'],13+states.E2.grade+states.A3.grade,n===2?'途中でずれに気づける一方、人によっては任されていないように感じることもありそうです。':'相手が自分で進めやすい反面、行き違いには最後まで気づきにくいかもしれません。');
}
const switchTitles={'1212':'一度きりなら、一人でも先に出る','2121':'時刻を選べる日に早く出る','1122':'人と行く日には、時間を余分に取る','2211':'一人で行く日に、早く出る'};
const key=states.C3.code;
if(switchTitles[key]){
const t={'1212':'誰かと一緒かどうかよりも、次の回に振り替えられるかで、出発前の時間の使い方が変わります。自分だけの予定でも、一回きりなら余裕を取る。逆に友人とでも、後の回を選べるなら家の用事を進めて通常の便を選びます。','2121':'一人でも友人とでも、上映が一度きりなら通常の便で向かい、別の回も選べる日に早く出ます。逃せないときほど余裕を取る、という読みには収まりません。','1122':'上映が一回きりかどうかにかかわらず、友人となら早めに到着するほうを選びます。一人なら一度きりの上映でも通常の便。余裕の取り方に違いが出るのは、ここでは誰と行くかです。','2211':'時間を動かせるかにかかわらず、一人なら早い便、友人となら通常の便を選びます。誰かと行くときほど準備を急ぐ、という読みには収まりません。'}[key];
const ks=['C3'];let p='この上映会の答えでは、'+t;
if(states.C1.dir&&states.C1.grade===2){ks.push('C1');p+=states.C1.dir===1?'順序は先に決めても、出発の余裕までいつも同じにはしません。':'順序はそのつど決めても、出発に余裕を持たせたい条件があります。'}
add(switchTitles[key],p+nuance(ks),ks,16+states.C3.grade,'会場での余裕を取るほど、出かける前の用事に使える時間は短くなります。');
}
for(const k of keys){
 const {ids:given,code,dir,grade}=states[k];if(!given.length)continue;
 const [name,a,b]=lens[k];
 if(dir){
 let t=lens[k][dir]+'ほうです。';
 if(k==='O2')t=dir===1?'写真でも朗読でも、光の具合や音の間に気持ちが向きます。何が起きたかより、どう表現されたかが、もう一度味わいたい部分になるようです。':'写真でも朗読でも、そこにいる人や話の展開をたどるほうに引かれます。作品を味わう入口が、人物や出来事にあります。';
 if(k==='C3')t=modules[3][4][dir-1];
 if(k==='X1')t='紙の条件が違っても、印刷の色が予想と異なったときは'+t;
 add(name+'に表れる選び方',t+nuance([k]),[k],k==='X1'?1:5+grade*2);
 }else if(given.length>1&&code.includes('1')&&code.includes('2')){
 const scene=i=>({C3a:'友人と一度きりの回に行くとき',C3b:'友人と別の回も選べるとき',C3c:'一人で一度きりの回に行くとき',C3d:'一人で別の回も選べるとき'}[i]||q(i).c);const group=v=>given.filter(i=>mode(answers[i])===v).map(scene).join('、');
 const body=group(1)+'では'+a+'一方、'+group(2)+'では'+b+'ほうです。';
 const end={C3:/^[12]{4}$/.test(code)?'同行者の有無か上映の回数か、一つの条件だけで余裕の取り方を説明することはできません。':'答えた条件での違いです。ほかの組み合わせでも同じかは分かりません。',E1:'親しさのほかに、食事と自由時間の違いもありそうです。',A1:'対面かメッセージかでも関わりやすさは変わります。',O2:'表現の細部に惹かれるかどうかは、写真と朗読で同じではありません。',X1:'紙の残り枚数と試せる用紙の種類の両方が違います。'}[k]||'一方だけを普段の姿と見ると、もう一つの面を見落とします。';
 add(({E1:'人と過ごす時間の選び分け',C3:'どの日に出発の余裕を取るか',O2:'写真と朗読で違う、惹かれるところ',C1:'一人と二人で変わる段取り',A1:'どんなときに先に声をかけるか',A3:'相手にどこまで任せるか',O1:'使い方と仕組みのどちらを知りたいか'}[k]||name+'は場面で変わる'),body+end+nuance([k]),[k],k==='X1'?3:8+grade*2);
 }else if(given.some(i=>mode(answers[i]))){
 const target=given.filter(i=>mode(answers[i])),j=mode(answers[target[0]]);
 add(name+'で見える一面',target.map(i=>q(i).c).join('、')+'では、'+lens[k][j]+'ほうに'+(grade===0?'少し':'')+'傾いています。別の条件でもそうだとは限りません。',[k],given.length===1?1:4);
 }else if(given.some(i=>answers[i]==='both')){
 add(name+'で両方が当てはまるところ',given.filter(i=>answers[i]==='both').map(i=>q(i).c).join('、')+'では、'+a+'ことも、'+b+'こともあります。どんな事情で分かれるかは、この答えだけでは決められません。',[k],2);
 }
}
candidates.sort((a,b)=>b.score-a.score||b.ks.length-a.ks.length||a.title.localeCompare(b.title,'ja'));
const used=new Set(),claims=[];
const common=keys.filter(k=>k!=='X1'&&states[k].ids.length&&states[k].ids.some(i=>answers[i]==='both'));
const mids=keys.filter(k=>k!=='X1'&&states[k].ids.some(i=>answers[i]==='mid'));
if(!keys.some(k=>k!=='X1'&&states[k].ids.some(i=>mode(answers[i])))&&common.length>=2){
 const part=common.slice(0,2);
 const summary=part.map(k=>lens[k][1]+'ことと、'+lens[k][2]+'こと').join('。また、');
 claims.push({title:'一つに絞るより、両方に心当たりがある',text:summary+'。こうした選び方では、いずれも両方が当てはまるという答えがあります。どんなときにどちらを選ぶかは、この回答からは区別できません。'+(mids.length?'一方、どちらにも傾かない場面は、両方が当てはまるとはみなしていません。':''),ids:[...new Set([...part,...mids]).values()].flatMap(k=>states[k].ids)});
 common.forEach(k=>used.add(k));
}
const hasO=states.O2.dir&&states.O2.grade===2&&!states.O3.dir;
const strongO=candidates.find(v=>v.ks.includes('O2')&&hasO);
if(strongO){const i=candidates.indexOf(strongO);if(i>=3){candidates.splice(i,1);candidates.splice(2,0,strongO)}}

for(const v of candidates){
 if((v.ks.includes('X1')&&details.length>1&&v.score<=2&&mids.length===0&&common.length)||v.ks.some(k=>used.has(k))||claims.length===3||(claims.length&&v.score<3))continue;
 v.ks.forEach(k=>used.add(k));
 claims.push({title:v.title,text:v.text+(claims.length?'':v.tail),ids:v.ids});
}
if(!claims.length&&details.length)claims.push({title:'一方には寄らなかった回答',text:'今回の回答には、どちらかを選ぶ傾きが見えていません。両方をよく選ぶという意味には置き換えていません。',ids:details.flatMap(d=>d.ids)});
return {title:claims[0]?.title||'まだ読み取れる回答がありません',paragraphs:claims.length?claims.map((r,i)=>(i?r.title+'。\n':'')+r.text):['見送った回答から性格を判断することはありません。'],details:[...claims.map(r=>({title:r.title,text:r.ids.map(i=>q(i).c).join('・')+'での選び方を照らし合わせています。',ids:r.ids})),...details],claims,states};
}
globalThis.Fime=Object.freeze({evaluate});
})();
;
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
function compose(items,answers,baseline,signals,{mode='hybrid'}={}){
 if(mode==='base')return baseline;
 baseline={...baseline,claims:baseline.claims.map(c=>({...c,text:c.text.replace('会場での余裕を取るほど、出かける前の用事に使える時間は短くなります。','')})),paragraphs:baseline.paragraphs.map(p=>p.replace('会場での余裕を取るほど、出かける前の用事に使える時間は短くなります。',''))};
 const s=baseline.states,d=signals?.states||{}, use=mode!=='bridge',tight=mode==='tight';
 const list=[], meta=new Map(items.map(q=>[q.id,q]));
 const level=k=>use?d[k]?.level:null;
 function add(keys,title,text,weight=0){
  const ks=keys.split(' '),fs=ks.filter(k=>!k.startsWith('D')),ds=ks.filter(k=>k.startsWith('D'));
  if(!fs.length||fs.some(k=>!s[k]?.ids.length)||ds.some(k=>!use||Math.abs(level(k))!==2||!['a','b'].includes(answers[k])))return;
  const ids=ks.flatMap(k=>k.startsWith('D')?[k]:s[k].ids);
  if(fs.some(k=>s[k].grade===0))return;
  const strength=fs.every(k=>s[k].grade===2);
  list.push({title,text:(strength?'':'場面によって好みの差は小さいものの、')+text,ids,weight:weight+Number(strength)+Number(ds.length>0)*8});
 }
 const yes=(k,n=1)=>s[k]?.dir===n, high=k=>level(k)===2, low=k=>level(k)===-2;
 if(yes('E2')&&yes('A1')&&yes('A2'))
 add('E2 A1 A2','先に動くことと、自分で決めることは別','話の口火を切るのも、困っている人に声をかけるのも、あなたのほうから。けれど、選ぶ役を引き受けたときには、もう一度相手の希望を聞きます。最初の一歩は引き取り、最後の判断には相手の声を残す。相談の糸口がないときには頼もしくても、決める手間ごと預けたい人とは、そこで少し行き違うかもしれません。',4);
 if(yes('E2',2)&&yes('A1',2)&&yes('A2',2))
 add('E2 A1 A2','役目が決まる前と後で、動き方が変わる','意見を聞くことから相談を始め、手を貸すときも相手の合図を待ちます。ところが、いったん判断を任されれば、細かな指示を待たずに自分で選びます。何を引き受けてよいかがはっきりしてからの自発性は、最初の静かさだけでは見えにくいところです。',4);
 if(yes('E1',2)&&yes('A1'))
 add('E1 A1','一人を選ぶときと、人に近づくとき','自由な時間には一人の場所を選ぶ一方で、誰かが困っていれば、自分から手を貸そうと声をかけます。人の輪に加わることと、目の前の人に働きかけることを、同じようには選んでいません。普段の過ごし方しか知らない相手には、声をかけてもらえることが意外かもしれません。',2);
 if(yes('E1')&&yes('A1',2))
 add('E1 A1','そばにいることと、手を出すことを分けている','誰かと一緒にいる機会は選んでも、その人が何かに手間取ったときは、頼まれてから手を貸すほうを選びます。誰かと過ごすのが自然なときでも、手伝い始める合図は相手に残しています。自分で済ませたい人には心地よくても、頼むのが苦手な人には、手を借りていいかが伝わりにくいこともあります。',2);
 if(yes('C1')&&yes('O3')&&yes('O2'))
 add('C1 O3 O2','段取りが決まっていても、仕上がりは自由','順番は初めに決めるほうでも、作るものまで決まった形にそろえたいわけではありません。光や声の間に惹かれ、自分で作るときには素材を組み替えます。手順の見通しと、表現の幅を分けて考えられるのが持ち味になりそうです。逆に、表現を変えるたびに順番まで組み直す作業では、この二つがぶつかるかもしれません。',3);
 if(yes('C1',2)&&yes('O3',2)&&yes('O2'))
 add('C1 O3 O2','見本はほしい。進め方はその場で選びたい','光の加減や声の響きを味わい、作るなら見本に沿って細部を磨くほうです。一方で、何から始めるかはそのつど選びます。目指す仕上がりに手がかりがあることと、そこまでの道筋を先に決めることは別のようです。手順まで細かく指定されると、途中で気づいた箇所に手を入れる余地が狭まりそうです。',3);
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
 if(!list.length)return {...baseline,details:[...baseline.details,...(use?signals?.details||[]:[])],signalStates:use?d:{}};
 list.sort((a,b)=>b.weight-a.weight);
 const lead=list[0],overlay=baseline.claims.filter(c=>!c.ids.some(id=>lead.ids.includes(id)));

 const mustKeep=c=>c.ids.some(id=>id.startsWith('O2')&&!lead.ids.some(i=>i.startsWith('O2'))||id.startsWith('C3')&&['1212','2121','1122','2211'].includes(s.C3.code));
 const focal=baseline.claims.filter(mustKeep);
 if(focal.some(c=>!overlay.includes(c)))return {...baseline,details:[...baseline.details,...(use?signals?.details||[]:[])],signalStates:use?d:{}};
 overlay.sort((a,b)=>Number(mustKeep(b))-Number(mustKeep(a)));
 const rest=overlay.slice(0,tight?Math.max(1,focal.length):2);
 const clean=c=>({...c,text:c.text.replace('会場での余裕を取るほど、出かける前の用事に使える時間は短くなります。','')});
 const claims=[lead,...rest].map(clean);
 const details=claims.map(c=>({title:c.title,text:'照らし合わせた場面：'+c.ids.map(i=>meta.get(i)?.c||i).join('、')+'。',ids:c.ids}));
 return {...baseline,title:lead.title,paragraphs:claims.map((c,i)=>(i?c.title+'。\n':'')+c.text),claims,details:[...details,...baseline.details.slice(baseline.claims.length),...(use?signals?.details||[]:[])],signalStates:use?d:{}};
}
globalThis.FimePortrait=Object.freeze({compose});
})();
window.FIME_R102_MODE="hybrid";
