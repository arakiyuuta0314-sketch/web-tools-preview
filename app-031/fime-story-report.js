'use strict';
(()=>{
// Entertainment interpretation only. Existing IPIP-NEO facet meanings are anchors,
// not a substitute for the original questionnaire or its norms.
const rules={};
function rule(id,axis,family,opts){const r=rules[id]??={};for(const [option,meaning] of Object.entries(opts)){if(r[option])throw Error('Duplicate evidence rule '+id+'/'+option);r[option]={axis,family,meaning}}}
rule('SC-D1-E1-C1','E2','mio',{a:['social','ミオと一緒に歩く'],b:['balance','別々に歩いて情報を交換する'],c:['solo','自分のペースで歩く']});
rule('SC-D6-N-C1','E2','newguest',{a:['social','タナベの話に加わる'],b:['solo','縁側へ出る']});
rule('SC-D7-M-C1','E2','finaltrip',{a:['social','タナベと役所へ向かう'],b:['solo','先に行ってもらう']});
rule('SC-D1-E2-C1','A3','signal',{a:['help','電波を一緒に探す']});
rule('SC-D3-M-C1','A3','escort',{a:['help','タナベについていく']});
rule('SC-HR-E1-C1','A3','chopsticks',{a:['help','向かいの人に料理を運ぶ']});
rule('SC-AP-10-C1','A3','bathguest',{d:['help','手ぬぐいを差し出す']});
rule('SC-P03-C1','C6','river',{a:['wait','渡し守の忠告を受け止める']});
rule('SC-EX01-C1','C6','river',{a:['try','確認を受けても渡る'],b:['wait','渡るのを取りやめる']});
rule('SC-IN-01-C1','C6','room',{a:['try','開かずの間を自分で確かめる'],b:['wait','紐をほどかない']});
rule('SC-EX03a-C1','C6','boat',{a:['try','小舟で渡る'],b:['wait','今日は小舟に乗らない']});
rule('SC-HR-S8-C2','C6','hearth',{a:['wait','ツグミが戻るのを待つ'],b:['try','茶碗に手を伸ばす']});
rule('EP-01-C1','O4','alley',{a:['explore','迷い路地をさらに曲がる'],c:['explore','別の道を試す']});
rule('EP-01-C2','O4','alley',{a:['explore','路地をさらに試す']});
rule('EP-02-C1','O4','weather',{b:['explore','二つの天気を混ぜてみる']});
rule('SC-FS-03-C1','O4','lens',{b:['explore','レンズ越しに祭りを見る'],c:['explore','レンズ越しにウツシを見る'],d:['explore','別の撮影方法を尋ねる']});
rule('SC-FS-02-C1','O4','request',{c:['explore','既存の料理を工夫して注文に応える']});
rule('SC-D5-E2-C1','E3','festival',{a:['lead','店先で自分から客を呼ぶ'],c:['reserve','黙って店番をする']});
rule('SC-FS-01-C1','E3','festival',{c:['lead','通りかかった人に役割を頼む']});
rule('SC-AP-10-C1','E3','bathguest',{a:['lead','客に自分から代金について声をかける'],c:['lead','客に自分から話しかける']});
rule('SC-AP-06-C1','A6','runner',{d:['listen','走ることをどう感じるか本人に聞く'],c:['listen','黙って走る人の話を聞く']});
rule('SC-AP-07-C1','A6','photo',{d:['listen','おじいさんに写真を選んでもらう']});
rule('SC-AP-02-C1','A6','lostwords',{d:['listen','言いそびれた言葉を聞くか客自身に委ねる']});
rule('SC-D3-N-C1','A6','gen',{c:['listen','残るかどうかはゲン自身の決定だと伝える']});
rule('SC-FS-02-C1','A2','request',{b:['direct','四番目の料理はないと伝える']});
rule('SC-D6-N-C2','A2','newguest',{a:['direct','行ってみないと分からないと伝える']});
rule('SC-AP-01-C1','C6','bestmeal',{c:['reflect','自分ならどうするか考える']});
rule('SC-AP-03-C1','C6','timepledge',{c:['reflect','自分ならどの時間を残すか考える'],d:['reflect','もう少し考えるよう勧める']});
rule('SC-AP-02-C1','C6','lostwords',{c:['reflect','自分なら聞きたいか考える']});
rule('SC-D2-E1-C1','O5','photomechanism',{a:['inquire','写真に写らない理由を尋ねる']});
rule('SC-D4-E1-C1','O5','maskmechanism',{a:['inquire','白い面の理由を尋ねる']});
rule('EP-03-C1','O5','bottle',{b:['inquire','奥の小瓶について聞く']});
rule('SC-HR-S0-C1','O5','tomorrow',{a:['inquire','一等の「明日」の意味を尋ねる']});
rule('SC-HR-S7-C1','O5','tomorrow',{b:['inquire','晴町には明日がないのか尋ねる']});
rule('SC-D7-01-C1','O5','number',{a:['inquire','係自身にも番号があるのか尋ねる']});
// Keep cross-axis meaning explicit; no option is counted twice.
// For a single group, use the most directly interpretable option, not multiple latent scores.
const context={
 'SC-D2-N-C1':'休息と交流の選択はその日の疲れや都合に左右される。',
 'SC-D1-N-C1':'祭りの希望・意向。出店を実行した事実と分ける。',
 'SC-D4-N2-C1':'役割の希望。実行と分けて記録する。',
 'SC-D4-N2-C2':'屋台の種類への関心。実行と分ける。',
 'SC-D2-E1-C1':'撮影拒否はプライバシーの意思として尊重し、写真を見直すだけでは特性を推定しない。',
 'SC-AP-08-C1':'くじの配置には遊び心や偶然がある。利他性を断定しない。',
 'SC-AP-02-C2':'宛名を見るか否かはプライバシーの文脈。一般的慎重さに換算しない。',
 'SC-P01-C1':'最初の状況確認・挨拶。質問の種類だけでは性格を区別できない。',
 'SC-P01-C2':'バスを待つか歩くか。世界の理解度が異なる。',
 'SC-P02-C1':'会話の話題・沈黙。話題への関心と対人特性を分離。',
 'SC-P03a-C1':'ツグミへの関心。心配の動機が分からない。',
 'SC-P06-C1':'景観・部屋の好み。性格得点にしない。',
 'SC-P06-C2':'世界設定の質問。情報取得機会。',
 'SC-D1-M-C1':'人物ごとの会話機会。会話相手の好みだけで社交性を判定しない。',
 'SC-D2-N-C2':'町への印象。本人の感想を記録する。',
 'SC-D3-E1-C1':'付き添い中の話題。付き添いの選択と重複させない。',
 'SC-D4-E1-C1':'店主・ゲンへの質問。物語理解と関心。',
 'SC-D5-E1-C1':'祭りの遊び方。趣味・見物と性格の区別。',
 'SC-D5-E2-C2':'出店後の感想。直前の体験の評価であり気分特性ではない。',
 'SC-FS-02-C2':'天気の好み。性格を推定しない。',
 'SC-FS-03-C2':'鏡像への感想。自己評価の断定不可。',
 'SC-FS-04-C1':'花火の形・辞退。形に人格を割り当てない。',
 'SC-D5-E3-C1':'灯籠への関心。物語の理解度・気分に依存。',
 'SC-D5-E3-C2':'回想を見る・そらす。心の健康を推定しない。',
 'SC-D5-N-C1':'手振り。祭りでの一時的な反応。',
 'SC-D6-M-C1':'地図を受け取るか譲るか。互いへの配慮の可能性。',
 'SC-D6-N-C3':'座る姿勢。疲れや好みと区別できない。',
 'SC-D6-N-C4':'出店の感想。実際の行動と独立させない。',
 'SC-D6-N-C5':'女将への会話。相手への関心を記録。',
 'SC-IN-01-C2':'見つかった後の応答。開けた事実と重複させない。',
 'SC-AP-05-C1':'天気を選ぶ意味は人により異なる。象徴から推定しない。',
 'EP-03-C1':'なくし物への興味。現実の性格とは区別。',
 'EP-03-C2':'購入には所持金や価値観が関係する。',
 'EP-04-C1':'行動の自己申告。実行ログを優先、再加点しない。',
 'EP-04-C2':'行動に対する感想。元の行動と別に記録。',
 'EP-05-C1':'食事の感想・質問。好奇心の単独証拠にしない。',
 'SC-AP-01-C2':'一番の思い出を残すか食べるか。価値観の場面として扱う。',
 'EP-06-C1':'待ち時間の評価。現実の勤勉性や活動性とは区別。',
 'SC-AP-03-C2':'時間の取引への価値観。人生の好みを単純化しない。',
 'EP-10-C1':'制作・辞退・未決定。趣味や操作条件の影響。',
 'SC-AP-04-C1':'面の図柄の好み。象徴から性格を決めない。',
 'SC-AP-09-C1':'壺の町への関心。現実逃避や生死の意思を推定しない。',
 'EP-07-C1':'入浴の感想。疲労・健康の判定不可。',
 'EP-09-C1':'飴を続けるかやめるか。食の好みと抑制を区別。',
 'EP-08-C1':'釣り人との過ごし方。静けさ・関心の文脈。',
 'SC-HR-01a-C1':'序章の晴町への感想。初回の旅の文脈。',
 'SC-HR-S0-C1':'福引き・明日への質問。遊びの好み。',
 'SC-HR-S0-C2':'つづらの大小・辞退。物欲やリスクの判定不可。',
 'SC-HR-S1〜S6-C1':'夫婦への質問。関心の文脈。',
 'SC-HR-S1〜S6-C2':'食堂の提案。選択は冗談も含む。',
 'SC-HR-S1〜S6-C3':'風呂での雑談。話題の好み。',
 'SC-HR-S1〜S6-C4':'景観への関心。美的特性の断定不可。',
 'SC-HR-S5N-C1':'花火への反応。単発の身振り。',
 'SC-HR-S7-C1':'一等の意味への反応。物語への理解。',
 'SC-HR-S8-C1':'竈の忠告への言葉。実際の行動C2と重複させない。',
 'SC-HR-E2-C1':'目覚めたときの疑問。疲労と性格を区別。',
 'SC-D7-M-C2':'見出しや自由入力。創造性・知性の自動推定はしない。',
 'SC-D7-01-C1':'窓口での質問。情報の関心。'
};
const themes=[
 {axis:'E2',heading:'人との距離',title:{social:'人と分かち合う時間',solo:'自分の歩幅',balance:'それぞれの歩幅',mixed:'人と一人の時間'},world:{social:'人と出会う世界',solo:'静かな歩幅の世界',balance:'それぞれの歩幅の世界',mixed:'それぞれの歩幅の世界'},body:{social:'この町では、人と同じ時間を過ごすことを何度か選んでいました。誰かがそばにいることで、同じ景色にも別の意味が生まれるのかもしれません。大勢の人が集まる場所を好むかどうかまでは、この行動からは分かりません。',solo:'この町では、人に合わせるよりも、自分のペースを守る場面が重なりました。誰かを遠ざけたいということではなく、ひとりで味わう時間も大切にしているように見えます。',balance:'別々の体験を持ち寄る関わり方が見られました。',mixed:'人の輪に加わる場面と、自分で過ごす場面の両方がありました。交流そのものが目的の時と、一人で景色を味わいたい時があるようです。どちらか一方だけがあなたらしさではありません。'}},
 {axis:'A3',heading:'誰かのために動くとき',title:{help:'手を差し伸べること'},world:{help:'手を差し伸べる世界'},body:{help:'誰かのために、自分の時間や手間を使う場面が重なりました。言葉だけで応じるのではなく、目の前でできることを探していました。何をしてあげるかというより、相手のそばで実際に動くところに、あなたの関わり方が表れているようです。'}},
 {axis:'C6',heading:'判断するまでの間',title:{wait:'立ち止まるという選択',try:'自分で確かめること',reflect:'考えてから決めること',mixed:'考えることと踏み出すこと'},world:{wait:'時を待つ世界',try:'扉をひらく世界',reflect:'答えを探す世界',mixed:'自分で選ぶ世界'},body:{wait:'すぐに確かめるより、忠告や状況をいったん受け止める選択が重なりました。選ばないことも自分の判断として扱っていました。',try:'言われたことをそのまま受け取るより、自分で確かめることを選ぶ場面が重なりました。この物語の中での未知への向き合い方であり、現実の危険への態度を決めるものではありません。',reflect:'すぐに答えを出すより、何が大切なのか考えてから決める場面が重なりました。答えを出すことだけでなく、考える過程を大切にするような行動でした。',mixed:'ある場面では自分で確かめ、別の場面では立ち止まりました。状況によって判断の仕方が変わっていました。一律に慎重、あるいは大胆と決めるより、場面ごとの選択の違いが印象に残ります。'}},
 {axis:'O4',heading:'初めてのものとの出会い',title:{explore:'知らない景色',familiar:'知っている道',mixed:'知ることと戻ること'},world:{explore:'まだ知らない景色の世界',familiar:'見慣れた道の世界',mixed:'道を選ぶ世界'},body:{explore:'用意された通りに進むだけでなく、別の方法やまだ見ていない景色を試していました。新しいものを知るとき、説明を聞くだけより、体験してみることに関心が向くようです。',familiar:'知っている道を選ぶ場面がありました。',mixed:'別の可能性を試すことと、知っている道に戻ることの両方がありました。新しいものに触れることだけを目的にしているわけではなさそうです。'}},
 {axis:'E3',heading:'場をつくるとき',title:{lead:'自分から場を動かすこと',reserve:'控えめな関わり',mixed:'働きかけと控えめな関わり'},world:{lead:'新しい場をつくる世界',reserve:'静かに支える世界',mixed:'声を重ねる世界'},body:{lead:'場に用意された役割を受け取るだけでなく、自分から声をかけたり、役割を引き受けることを選びました。誰かの指示を待たなくても、場を少し変えることができると考えているのかもしれません。',reserve:'自分から前に出るより、与えられた役割の中で関わる場面がありました。',mixed:'自分から声をかける場面と、静かに店番をする場面がありました。役割や相手によって関わる距離を変えていたようです。'}},
 {axis:'A6',heading:'相手の答えを待つこと',title:{listen:'言葉を待つこと'},world:{listen:'言葉を待つ世界'},body:{listen:'相手にすぐ答えを渡すより、その人自身の気持ちや決定を尊重する場面が重なりました。問題を解決することだけでなく、相手が自分で答えを見つけられる余地を残す。そんな接し方が、この町では見えていました。どの程度相手の気持ちを感じ取ったかまでは、ここから決めつけられません。'}},
 {axis:'O5',heading:'疑問を持ったとき',title:{inquire:'意味を知ること'},world:{inquire:'問いをたどる世界'},body:{inquire:'この町の出来事をそのまま受け取るだけでなく、その理由や仕組みを尋ねる場面が重なりました。面白い体験をすることと、その意味を知ろうとすることは別です。あなたの旅には、後者の関心も見えていました。知識量や能力の評価ではありません。'}},
 {axis:'A2',heading:'言葉で伝えること',title:{direct:'自分の言葉で伝えること'},world:{direct:'言葉が届く世界'},body:{direct:'分からないことや、用意されていないものについて、そのまま伝える場面が重なりました。率直に伝えることと、相手を傷つけることは別のものです。ここでは、必要なことを伝える形の関わりが見えました。'}}
];
function DTitle(id){return FIMEStory[id]?.title||id}
function locate(id){for(const [scene,s] of Object.entries(FIMEStory)){if(s.choices[id])return {scene,options:s.choices[id]}}return null}
function audit(){
 const rows=[];
 for(const [scene,s] of Object.entries(FIMEStory))for(const [id,opts] of Object.entries(s.choices))for(const o of opts){
 const r=rules[id]?.[o.id],mapped=r?.meaning;
 rows.push({scene,choiceId:id,optionId:o.id,label:o.label,disposition:!o.eligible?'excluded':mapped?'evidence':'context',facet:o.eligible&&mapped?r.axis:null,family:o.eligible&&mapped?r.family:null,reason:!o.eligible?'原稿の対象外':mapped?mapped[1]:context[id]||'同一場面の異なる選択。動機が特定できないため、反対特性への自動換算をしない。'});
 }
 return rows
}
function analyze(events,actions=[]){
 const done=new Map(actions.filter(a=>a.voluntary&&a.completed&&Number.isInteger(a.day)&&a.day>=1&&a.day<=7&&Array.isArray(a.offered)&&a.offered.includes(a.scene)&&Number.isFinite(a.start)&&Number.isFinite(a.end)&&a.start>=540&&a.end>=a.start&&a.end<=(a.day===7?660:1080)).map(a=>[a.id,a]));
 const matches=(act,x)=>act.scene===x.scene||act.scene==='SC-D5-E2'&&x.scene==='SC-FS-01'||act.scene==='cross'&&x.scene==='SC-EX01';
 const verified=x=>{const src=locate(x.choiceId);return !!(x.eligible&&Number.isInteger(x.day)&&x.day>=0&&x.day<=7&&!x.after&&src&&src.scene===x.scene&&src.options.some(v=>v.id===x.optionId&&v.eligible)&&Array.isArray(x.presented)&&x.presented.length>=2&&new Set(x.presented).size===x.presented.length&&x.presented.includes(x.optionId)&&x.presented.every(v=>src.options.some(z=>z.id===v))&&(x.actionId==null||done.has(x.actionId)&&done.get(x.actionId).day===x.day&&matches(done.get(x.actionId),x)))};
 const optional=x=>x.actionId!=null&&done.has(x.actionId);
 const valid=events.filter(verified);
 const groups=new Map();
 for(const x of valid){
 const r=rules[x.choiceId]?.[x.optionId],o=r?.meaning,src=locate(x.choiceId);
 if(!o||!src)continue;
 if(x.presented.every(k=>rules[x.choiceId]?.[k]?.meaning[0]===o[0]))continue;
 const key=r.axis+'|'+r.family, list=groups.get(key)||[];
 if(!list.some(z=>z.direction===o[0]))list.push({...x,axis:r.axis,family:r.family,direction:o[0],phrase:o[1],optional:optional(x)});
 groups.set(key,list)
 }
 const output=[];
 for(const t of themes){
 const fs=[...groups.values()].filter(g=>g[0].axis===t.axis);
 if(fs.length<2)continue;
 const es=fs.flat(),ds=[...new Set(es.map(x=>x.direction))];
 const direction=ds.length===1?ds[0]:t.axis==='C6'&&ds.every(d=>['wait','reflect'].includes(d))?'reflect':'mixed',paragraph=t.body[direction];if(!paragraph)continue;
 const examples=[];for(const direction of ds){const first=es.find(x=>x.direction===direction);if(first)examples.push(first.phrase)}for(const g of fs){if(examples.length>=3)break;if(!examples.includes(g[0].phrase))examples.push(g[0].phrase)}
 const distinctOptional=fs.filter(g=>g.some(x=>x.optional)).length;
 output.push({axis:t.axis,heading:t.heading,direction,world:t.world[direction],title:t.title[direction],paragraph:paragraph+' 例えば、'+examples.join('、そして')+'という選択がありました。',families:fs.length,optionalFamilies:distinctOptional,evidence:es.map(x=>({day:x.day,scene:x.scene,label:x.label,choiceId:x.choiceId,optionId:x.optionId,family:x.family}))})
 }
 // Prefer independently repeated discretionary evidence; do not create a winner from visit volume or missing data.
 const ranked=output.slice().sort((a,b)=>Number(b.optionalFamilies>=2)-Number(a.optionalFamilies>=2)||b.families-a.families||b.optionalFamilies-a.optionalFamilies);
 const first=ranked[0],second=ranked[1];
 let summary='';
 const has=(axis,d)=>output.some(x=>x.axis===axis&&(!d||x.direction===d));
 if(has('E2','solo')&&has('A3'))summary='自分のペースを守ることと、誰かのために動くことが、同じ旅の中にありました。一人で過ごすことを選ぶ人でも、必要な時には相手のそばへ行ける。今回の行動は、その二つが両立する可能性を示しています。';
 else if(has('O4','explore')&&(has('C6','wait')||has('C6','reflect')))summary='新しいものを試す関心と、判断を急がない姿勢が共に見えました。未知だからすぐ飛び込むのでも、未知だから遠ざけるのでもなく、何を確かめたいのかによって関わり方が変わるようです。';
 else if(has('A3')&&has('A6'))summary='相手に手を貸すことと、相手の答えを待つこと。その両方を選んでいました。手助けと決定を引き受けることは違う、というような関わり方が、この町での行動に表れていました。';
 else if(has('O5')&&has('O4'))summary='この町では、知らないものに触れることと、その理由を確かめることの両方が見えていました。ただ珍しいものを集める旅ではなく、体験したことを自分の中で理解しようとする旅だったのかもしれません。';
 else if(has('A2')&&has('A6'))summary='自分の言葉で伝えることと、相手自身に答えを委ねること。その両方がありました。自分が分かっていることを伝える姿勢と、相手の選択を尊重する姿勢が共存していたのかもしれません。';
 else if(has('A3')&&has('E3'))summary='周りに働きかけることと、人のために手を動かすことが重なりました。場を動かすことが、自分だけのためでなく、誰かと一緒に過ごすための手段にもなっているようです。';
 else if(first&&second)summary='この七日間には、'+first.title+'と、'+second.title+'の両方が表れていました。どちらか一つにあなたを当てはめるのではなく、実際に選んだ場面からその輪郭を見ていきます。';
 else if(first)summary='この七日間で、特に繰り返し見えたのは、'+first.title+'です。見えなかった面については、今回の旅だけで決めつけないことにしましょう。';
 const voluntary=[...done.values()].filter(a=>a.scene!=='rest');
 const visits=voluntary.filter(a=>a.scene.startsWith('SC-AP-'));
 const tradeoffs=valid.filter(x=>['SC-AP-01-C2','SC-AP-03-C2'].includes(x.choiceId)&&['a','b'].includes(x.optionId)&&Array.isArray(x.presented)&&x.presented.includes(x.optionId)&&(x.actionId==null||done.has(x.actionId)));
 const byChoice=new Map(tradeoffs.map(x=>[x.choiceId,x]));
 if(byChoice.size===2){const food=byChoice.get('SC-AP-01-C2'),time=byChoice.get('SC-AP-03-C2');summary+=(summary?'\n\n':'')+'思い出と時間を扱う二つの店では、'+(food.optionId==='a'?'一番の味をもう一度味わう':'一番の味を思い出として残す')+'ことと、'+(time.optionId==='a'?'長い時間を一日に替える':'一年をそのまま残す')+'ことを選んでいました。'+(food.optionId===time.optionId?'二つの選択には、'+(food.optionId==='a'?'手元にあるものを別の体験へ変える':'今あるものを手放さずに残す')+'という共通点があります。':'思い出と時間では、同じようには決めていなかったことも印象的です。')+'これらは物語の中で選んだ価値の残し方であり、性格の優劣ではありません。'}
 const decisions=[
 ['SC-AP-01-C1',{a:'目の前の希望をかなえる',b:'別の選択を勧める',c:'自分ならどうするか考える',d:'店主に任せる'}],
 ['SC-AP-02-C1',{a:'客に瓶を渡す',b:'聞かないほうがいいと伝える',c:'自分なら聞きたいか考える',d:'客本人に決めてもらう'}],
 ['SC-AP-03-C1',{a:'交換を勧める',b:'退屈な時間も残すよう提案する',c:'自分なら何を残すか考える',d:'もう少し考えてから来るよう伝える'}],
 ['SC-AP-06-C1',{a:'走り続けることを勧める',b:'一度止まることを提案する',c:'黙って聞く',d:'走ることが楽しいか本人に尋ねる'}],
 ['SC-AP-07-C1',{a:'台所の背中の写真を選ぶ',b:'二つの湯呑みの写真を選ぶ',c:'雨の窓の写真を選ぶ',d:'本人に写真を選んでもらう'}]
 ];
 const reasoning=decisions.flatMap(([id,words])=>{const x=valid.find(e=>e.choiceId===id);return x&&words[x.optionId]?[{scene:x.scene,choiceId:id,optionId:x.optionId,label:x.label,phrase:words[x.optionId]}]:[]});
 const advice=reasoning.filter(x=>({'SC-AP-01-C1':['a','b'],'SC-AP-02-C1':['a','b'],'SC-AP-03-C1':['a','b','d'],'SC-AP-06-C1':['a','b'],'SC-AP-07-C1':['a','b','c']}[x.choiceId]||[]).includes(x.optionId));
 const reflect=reasoning.filter(x=>({'SC-AP-01-C1':['c'],'SC-AP-02-C1':['c'],'SC-AP-03-C1':['c']}[x.choiceId]||[]).includes(x.optionId));
 const agency=reasoning.filter(x=>({'SC-AP-01-C1':['d'],'SC-AP-02-C1':['d'],'SC-AP-06-C1':['c','d'],'SC-AP-07-C1':['d']}[x.choiceId]||[]).includes(x.optionId));
 const perspectives=[];
 if(reasoning.length>=2){
  let body='';
  if(advice.length&&agency.length)body='相手に具体的な案を渡す場面と、答えを本人に委ねる場面がありました。相手がどんな状況にいるかによって、助言と見守りを使い分けていた可能性があります。';
  else if(reflect.length>=2)body='答えを渡す前に、自分ならどうするかを考える選択が重なりました。相手の問題を自分の中でいったん捉え直してから考える方法です。ただ、自分に合う答えが相手にも合うとは限りません。';
  else if(agency.length>=2)body='相手自身が選ぶ余地を残す場面が重なりました。答えを急いで決めないことは相手の判断を尊重する方法の一つです。一方、相手が具体的な助言を求めている場面もあるでしょう。';
  else if(advice.length>=2)body='迷っている相手に、具体的な答えや別の案を示す選択が重なりました。相手が次に何をするかを考える助けになりうる関わり方です。ただし、どの答えを望むかは相手自身にしか分からないこともあります。';
  if(body) perspectives.push({heading:'誰かの迷いに出会ったとき',paragraph:body+' 実際には、'+reasoning.slice(0,3).map(x=>x.phrase).join('、そして')+'という選択をしていました。',evidence:reasoning});
 }
 const uniqueVisits=[...new Set(voluntary.filter(a=>a.scene!=='cross'&&a.scene!=='return'&&!a.scene.startsWith('bye:')).map(a=>a.scene))];
 const repeated=uniqueVisits.filter(id=>new Set(voluntary.filter(a=>a.scene===id).map(a=>a.day)).size>=2);
 const crossDays=new Set(voluntary.filter(a=>a.crossed===true||a.scene==='SC-EX03a'&&a.destination==='haru').map(a=>a.day)).size;
 const facts=[];
 if(visits.length>=2)facts.push('弟子入りを'+visits.length+'回終え、店主の立場から町の出来事に触れていました。');
 if(crossDays>=2)facts.push('晴町へ渡ることを'+crossDays+'日選び、川の両岸で過ごす時間を持っていました。');
 if(repeated.length)facts.push('日を変えて同じ場所を再訪することもありました。'+repeated.slice(0,3).map(id=>DTitle(id)).join('、')+'は、一度きりで終わらなかった場所です。');
 const responsibility=valid.find(x=>x.choiceId==='SC-FS-03-C1'&&x.optionId==='a'||x.choiceId==='SC-FS-02-C1'&&x.optionId==='d'||x.choiceId==='SC-FS-01-C1'&&x.optionId==='b');
 if(responsibility)facts.push('祭りでは、'+({'SC-FS-03-C1':'レンズをすぐ返す','SC-FS-02-C1':'店主が戻るまで待ってもらう','SC-FS-01-C1':'猫を追わず店番を続ける'}[responsibility.choiceId])+'という行動も選びました。');
 if(facts.length)perspectives.push({heading:'この町で選んだ過ごし方',paragraph:facts.join(''),evidence:responsibility?[{scene:responsibility.scene,choiceId:responsibility.choiceId,optionId:responsibility.optionId,label:responsibility.label}]:[]});
 const observation=visits.length?'今回、弟子入りを実際に終えた場面は'+visits.length+'回ありました。選ばなかった体験は性格の判定に使っていません。':'訪問できなかった場所や、時間切れで選べなかった行動は性格の判定に使っていません。';
 const contextual=perspectives.find(x=>x.heading==='誰かの迷いに出会ったとき');
 const mode=advice.length&&agency.length?'mixed':reflect.length>=2?'reflect':agency.length>=2?'agency':advice.length>=2?'advice':null;
 const contextTitle=contextual?({reflect:'答えを考える時間',agency:'答えを委ねる時間',advice:'答えを届ける時間',mixed:'答えを分かち合う時間'}[mode]||null):null;
 const contextWorld={reflect:'答えを探す世界',agency:'言葉を待つ世界',advice:'答えを届ける世界',mixed:'答えを分かち合う世界'}[mode];
 const contextualLead=!!(contextTitle&&mode==='advice'&&advice.length>=3&&advice.filter(x=>valid.some(v=>v.choiceId===x.choiceId&&optional(v))).length>=3&&(!first||first.optionalFamilies<2));
 if(contextualLead)summary='この旅で何度も見えたのは、迷っている人に具体的な選択肢を差し出す姿勢です。'+(first?'それに加えて、'+first.title+'という面もありました。':'')+'これは、この町での判断の特徴であり、あらゆる場面で同じ答え方をするという意味ではありません。'+(tradeoffs.length>=2?'\n\n'+summary:'');
 return {title:contextualLead?(first?contextTitle+'、そして'+first.title:contextTitle):first?(second?first.title+'、そして'+second.title:first.title):contextTitle||'これから描いていく輪郭',world:contextualLead?contextWorld:first?.world||(contextWorld||'まだ見ぬ世界'),chapters:ranked,summary,perspectives,observation,partial:!first,tanabe:'風の通る世界'}
}
globalThis.FIMEStoryReport=Object.freeze({analyze,audit});
})();
