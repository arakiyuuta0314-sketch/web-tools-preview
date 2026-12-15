'use strict';
(()=>{
// Provisional interpretation of observed choices, using the meanings of existing
// IPIP-NEO facets. No item imputation, scores, population comparisons or diagnosis of disorders.
const rules={
 'SC-D1-E1-C1':{a:['E2','social','mio'],c:['E2','solo','mio']},
 'SC-D6-N-C1':{a:['E2','social','newguest'],b:['E2','solo','newguest']},
 'SC-D7-M-C1':{a:['E2','social','finaltrip'],b:['E2','solo','finaltrip']},
 'SC-D1-E2-C1':{a:['A3','help','signal']},
 'SC-D3-M-C1':{a:['A3','help','escort']},
 'SC-HR-E1-C1':{a:['A3','help','chopsticks']},
 'SC-AP-10-C1':{d:['A3','help','bathguest']},
 'SC-P03-C1':{a:['C6','wait','initialriver']},
 'SC-EX01-C1':{a:['C6','try','river'],b:['C6','wait','river']},
 'SC-IN-01-C1':{a:['C6','try','room'],b:['C6','wait','room']},
 'SC-EX03a-C1':{a:['C6','try','boat'],b:['C6','wait','boat']},
 'SC-HR-S8-C2':{a:['C6','wait','hearth'],b:['C6','try','hearth']},
 'EP-01-C1':{a:['O4','explore','alley'],c:['O4','explore','alley']},
 'EP-02-C1':{b:['O4','explore','weather']},
 'SC-FS-03-C1':{b:['O4','explore','lens'],c:['O4','explore','lens']},
 'SC-D5-E2-C1':{a:['E3','lead','shopcall']},
 'SC-FS-01-C1':{c:['E3','lead','shopcat']},
 'SC-FS-02-C1':{c:['O4','explore','request']},
 'SC-AP-06-C1':{d:['A6','listen','runner'],c:['A6','listen','runner']},
 'SC-AP-07-C1':{d:['A6','listen','photo']},
 'SC-AP-10-C1':{b:['A6','listen','bathguest'],c:['A6','listen','bathguest']},
};
const themes=[
 {axis:'E2',heading:'人との距離',directions:{social:'誰かと一緒に過ごすことで、同じ出来事にも別の見方が生まれる。そんな時間に関心が向くようです。自分から場に加わることを選ぶ場面が重なりました。',solo:'誰かと同じ道を歩くことより、自分のペースで物事を味わう時間を選ぶ場面が重なりました。一人の時間を持てることは、人との関係を大切にしないという意味ではありません。'},mixed:'人と過ごすことと、一人の時間を持つこと。その両方を場面に応じて選んでいました。交流を求める時と、自分のペースで過ごす時を分けているのかもしれません。',world:{social:'人と出会う世界',solo:'静かな歩幅の世界',mixed:'それぞれの歩幅の世界'}},
 {axis:'A3',heading:'誰かのために動くとき',directions:{help:'人が困っているとき、見ているだけではなく、自分も何かできることを探す場面が重なりました。相手の役に立つことそのものに意味を感じる方向が、この町での行動には表れています。'},world:{help:'手を差し伸べる世界'}},
 {axis:'C6',heading:'未知のものとの向き合い方',directions:{wait:'すぐに結果を確かめるより、状況や忠告をいったん受け止める場面が重なりました。今できることと、まだ待つことを分けて考える慎重さがうかがえます。',try:'答えを聞くだけではなく、自分でその先を確かめる場面が重なりました。未知の結果も体験の一つとして受け止める行動が見られます。現実の危険への態度までは、この物語からは判断できません。'},mixed:'忠告を受け止めて待つ時も、自分で確かめる時もありました。いつも同じように判断するのではなく、状況によって踏み出すかどうかを変えていました。',world:{wait:'時を待つ世界',try:'扉をひらく世界',mixed:'自分で選ぶ世界'}},
 {axis:'O4',heading:'新しい体験',directions:{explore:'用意された道筋だけでなく、別の可能性を試す場面が重なりました。未知のものを実際に体験してみることが、あなたにとって物事を知る一つの方法なのかもしれません。'},world:{explore:'まだ知らない景色の世界'}},
 {axis:'E3',heading:'場を動かすとき',directions:{lead:'自分から働きかけたり、周囲に役割を頼んだりする場面が重なりました。人の集まる場所で、状況をそのまま受け取るだけでなく、自分から動かしていく面が見えます。'},world:{lead:'新しい場をつくる世界'}},
 {axis:'A6',heading:'相手の気持ち',directions:{listen:'相手に答えを決めて渡すより、本人が考えたり言葉を出したりする余地を残す場面が重なりました。人との関わりでは、相手が何を感じているかを大切にする方向がうかがえます。'},world:{listen:'言葉を待つ世界'}}
];
function analyze(events){
 const groups=new Map();
 for(const x of events){if(!x.eligible||x.day>7||x.after)continue;const r=rules[x.choiceId]?.[x.optionId];if(!r)continue;const [axis,d,f]=r;const key=axis+'|'+f;if(!groups.has(key))groups.set(key,{axis,d,event:x});else if(groups.get(key).d!==d)groups.set(key,{axis,d:'mixed',event:x});}
 const output=[];
 for(const t of themes){const es=[...groups.values()].filter(x=>x.axis===t.axis&&x.d!=='mixed');const ds=[...new Set(es.map(x=>x.d))];if(es.length<2)continue;
 const d=ds.length>1?'mixed':ds[0];const paragraph=d==='mixed'?t.mixed:t.directions[d];if(!paragraph)continue;
 output.push({axis:t.axis,heading:t.heading,paragraph,world:t.world[d],evidence:es.map(x=>({day:x.event.day,scene:x.event.scene,label:x.event.label,choiceId:x.event.choiceId})),direction:d});
 }
 // Prefer the most independently observed theme, never an unobserved negative trait.
 const labels={E2:{social:'人と過ごす時間',solo:'自分の歩幅',mixed:'人と一人の時間'},A3:{help:'手を差し伸べること'},C6:{wait:'待つという選択',try:'自分で確かめること',mixed:'待つことと踏み出すこと'},O4:{explore:'知らない景色'},E3:{lead:'場を動かすこと'},A6:{listen:'言葉を待つこと'}};
 const ranked=output.slice().sort((a,b)=>{
 const optional=x=>x.evidence.filter(e=>!['SC-D6-N-C1','SC-D7-M-C1','SC-P03-C1'].includes(e.choiceId)).length;
 return optional(b)-optional(a)||b.evidence.length-a.evidence.length;
 });
 const first=ranked[0],second=ranked[1];
 const title=first?(second?labels[first.axis][first.direction]+'、そして'+labels[second.axis][second.direction]:labels[first.axis][first.direction]):'これから描いていく輪郭';
 const world=first?.world||'まだ見ぬ世界';
 return {title,world,chapters:output,partial:!output.length,tanabe:world==='自分の歩幅の世界'?'風の通る世界':'自分の歩幅の世界'};
}
globalThis.FIMEStoryReport=Object.freeze({analyze});
})();