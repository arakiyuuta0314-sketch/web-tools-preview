'use strict';
globalThis.FIMEEvalPlay=(()=>{
 const IO=FIMEEvalIO,{text,button,field,exports}=IO;
 const manifest={"mode": "R18-evaluation-one-save", "reportSHA256": "f159659b5b46785a5eaecfe9b3a254cf58634c39817b4574df85858a43194429", "storySHA256": "a55becd6f1c341800d8c5d5d5c58e75d8c1429f884137f17c1293f6f55dffc5e", "timeSHA256": "f73d692217cddfa3edd99e8e8aa8a87e6134faf9f218e4cda5ed452d1069ff1a", "uiSHA256": "2705ce92f6b72b490b2ce939fef796db470feb2fca013d227c615c8b546522ad"},REACT={"SC-P02-C1/a": {"line": 159, "text": "ツグミ「将棋が下手でなあ。負けたら盤ごとひっくり返すねん。駒拾うの、いっつもうちや」"}, "SC-P02-C1/c": {"line": 164, "text": "しばらくして、ツグミさんが鼻歌を歌いはじめた。"}, "SC-D1-M-C1/a": {"line": 455, "text": "ミオ「えっとね、いっぱいある！ でもまだ秘密。自分で見つけたほうが絶対面白いから」"}, "SC-D1-E1-C1/a": {"line": 504, "text": "ミオ「やった。じゃあ、あっちから！」"}, "SC-D1-E2-C1/a": {"line": 541, "text": "タナベ「……気のせいだな。でも、ありがとう。なんか、ちょっと楽しかった」"}, "SC-D2-E1-C1/a": {"line": 730, "text": "ウツシ「さあ。私にも分かりません。ただ、そのほうが面白いと思いませんか。人の顔より、人が何を見ていたかのほうが、よほどその人らしい」"}, "SC-D2-E1-C1/b": {"line": 733, "text": "ウツシはカメラの面に手を当てて、深々と頭を下げた。"}, "SC-D2-N-C1/b": {"line": 761, "text": "女将「そうかい。おやすみ」"}, "SC-D3-M-C1/b": {"line": 823, "text": "タナベ「ですよね。いや、全然。行ってきます」"}, "SC-D3-N-C1/a": {"line": 929, "text": "ゲン「そうか。そう言ってもらえると、踏ん切りがつく」"}, "SC-D3-N-C1/b": {"line": 930, "text": "ゲン「だよなあ」ゲンさんは笑った。"}, "SC-D3-N-C1/c": {"line": 931, "text": "ゲン「……そうだな。そうだよな」"}, "SC-D3-N-C1/d": {"line": 932, "text": "ゲンさんは、こっちの顔を見て、何かを読んだみたいにうなずいた。"}, "SC-D4-E1-C1/a": {"line": 1013, "text": "カオ「まだ決めてないのさ。もう何十年も」"}, "SC-D4-E1-C1/c": {"line": 1021, "text": "のみの音だけがする。"}, "SC-D5-E2-C2/a": {"line": 1277, "text": "ゲン「だろ？ 自分の店ってのは、いいもんだ」"}, "SC-FS-01-C1/c": {"line": 1346, "text": "走って戻ると、縁台が、別の店になっていた。"}, "SC-FS-03-C1/a": {"line": 1457, "text": "ウツシ「ありがとうございます。これで、また、あなたが見ているものが撮れます」"}, "SC-FS-03-C1/b": {"line": 1462, "text": "ウツシ「……でしょう？ 私には、町がずっとそう見えているんです。だから、撮らずにいられない」"}, "SC-FS-03-C1/c": {"line": 1486, "text": "ウツシ「そのレンズには、覗いた人が見ているものが写ります。私を見ようとすると、私を見ている、あなたが写るんです」"}, "SC-D6-N-C4/a": {"line": 1911, "text": "女将「そうかい。……この町には、そう言って残ったのが何人もいるよ。あたしもその一人さ」"}, "SC-D6-N-C5/a": {"line": 1961, "text": "女将「寂しいよ。寂しいのも込みで、好きなのさ」"}, "SC-IN-01-C2/a": {"line": 2040, "text": "女将「いいよ。開けるなって言われたら、開けたくなるもんさ。あたしだって開けるね」"}, "EP-02-C1/b": {"line": 2203, "text": "カワズ「お、やるかい」"}, "EP-03-C1/a": {"line": 2357, "text": "ワスレ「分からなくていいんです。見覚えがある気がする、というのは、それだけで十分な持ち物です」"}, "EP-03-C1/b": {"line": 2360, "text": "ワスレ「言えなかったことは、言えなかったときの形のまま、ここに落ちてきます」"}, "SC-AP-02-C1/d": {"line": 2408, "text": "女の人は、迷って、迷って、瓶を持ったまま帰っていった。"}, "SC-AP-06-C1/a": {"line": 2526, "text": "走る人「……そっか。走ってていいのか」"}, "SC-AP-06-C1/b": {"line": 2527, "text": "「……止まった。案外、平気だ」"}, "SC-AP-06-C1/c": {"line": 2528, "text": "走る人は、しばらく黙っていた。それから、自分で喋りはじめた。"}, "SC-AP-01-C1/a": {"line": 2628, "text": "客「もう、何だったか思い出せないけど。これだった」"}, "SC-AP-01-C1/c": {"line": 2634, "text": "ニバン「いいよ。考えな。客も待つさ」"}, "SC-AP-07-C1/d": {"line": 2867, "text": "それから、二枚を戻して、一枚だけ胸ポケットにしまった。"}, "SC-AP-09-C1/a": {"line": 2908, "text": "ツボ「そうかい。……冗談さ。この壺、もう満員なんだ」"}, "SC-AP-09-C1/d": {"line": 2913, "text": "ツボ「……さあね。外から来たのか、中から出てきたのか。どっちでも、同じことさ」"}, "SC-AP-10-C1/a": {"line": 2988, "text": "客は、立ち止まった。長いこと黙っていて、それから、小さく言った。「……言葉が、出てこないんです。ここに来てから」"}, "SC-AP-10-C1/b": {"line": 2989, "text": "客は、戸口で一度だけ振り返って、小さく頭を下げた。"}, "SC-AP-10-C1/c": {"line": 2990, "text": "客は、驚いたように顔を上げた。「……はい。いい湯でした」初めての一言だった。"}, "EP-08-C1/b": {"line": 3220, "text": "釣りの人「……ありがとう」"}, "SC-EX03a-C1/b": {"line": 3262, "text": "小舟は、そこにつないだままになっている。"}, "SC-HR-S1〜S6-C4/a": {"line": 3852, "text": "ツグミ「せやね。どっちもきれいや。どっちもええとこや」"}, "SC-HR-S8-C1/a": {"line": 4009, "text": "ツグミ「どうしても。……理由は、うちもよう知らんねん。でも、あかんのは分かる」"}, "SC-HR-S8-C2/b": {"line": 4045, "text": "ツグミ「あかん！ 出し！ ぺっしなさい、ぺっ！」"}, "SC-D7-M-C1/b": {"line": 4444, "text": "タナベ「分かりました。じゃあ、向こうで」"}, "SC-D7-01-C1/a": {"line": 4620, "text": "係「ずいぶん昔に、私も、ここで札を取りました。待っている人が、誰もいない日でした」"}};
 const norm=s=>String(s).normalize('NFC').replace(/\s/g,'');
 const session={choiceScreens:[],prose:[]};
 function reset(){session.choiceScreens=[];session.prose=[];}
 function recordChoice(event,offered,overrides){session.choiceScreens.push({opportunity:event.opportunity,scene:event.scene,choiceId:event.choiceId,day:event.day,actionId:event.actionId,options:offered.map(o=>({id:o.id,label:overrides[o.id]||o.label,anonymousDisplayLabel:(overrides[o.id]||o.label).replaceAll("{名前}","あなた")})),chosen:event.optionId});}
 function recordProse(scene,day,body){if(scene&&body)session.prose.push({scene,day,body});}
 function snapshot(events,actions){
  const eventsCopy=JSON.parse(JSON.stringify(events)),actionsCopy=JSON.parse(JSON.stringify(actions));
  const reactionProof=[];
  for(const e of eventsCopy){const key=e.choiceId+'/'+e.optionId,r=REACT[key];if(r&&session.prose.some(v=>v.scene===e.scene&&v.day===e.day&&norm(v.body).includes(norm(r.text))))reactionProof.push({opportunity:e.opportunity,key,line:r.line,text:r.text});}
  return {schema:'fime-play-r18-v1',logId:IO.randomId(),createdAt:new Date().toISOString(),build:manifest,events:eventsCopy,actions:actionsCopy,choiceScreens:session.choiceScreens.filter(s=>s.opportunity<=eventsCopy.length),reactionProof};
 }
 function finish(root,record,home){
  const panel=text('section',undefined,'paper hero');
  panel.append(text('h1','旅の記録を保存'),text('p','おつかれさまでした。共有するのは、下のボタンで保存するファイル1つだけです。'));
  const fileName='FIME_play_'+record.createdAt.replace(/[:.]/g,'-')+'.json';
  const publicBox=text('section',undefined,'sub');
  publicBox.append(text('h2','共有する記録'),text('p','診断に使う選択と行動だけ。名前や下の感想は入りません。','note'));
  const publicStatus=text('p','','note');
  publicBox.append(button('プレイ記録をファイルに保存',()=>{
   IO.save(fileName,JSON.stringify(record,null,2),'application/json;charset=utf-8');
   publicStatus.textContent='Safariのダウンロードを確認してください。保存先は「ファイル」アプリのダウンロードフォルダです。';
  },'primary'),publicStatus);
  panel.append(publicBox);
  const pre=text('section',undefined,'paper');
  pre.style.background='#f7fafc';pre.style.marginTop='24px';
  pre.append(text('h2','自分用の感想（共有しない）'),text('p','ここは自分だけのメモです。診断を読む前に、思い出せる範囲で書いてください。空欄でも大丈夫です。'));
  const labels=['いちばん自分らしかった選択','自分らしくなかった、または迷った選択','印象に残った人'];
  const inputs=labels.map(l=>{const [wrap,i]=field(l);pre.append(wrap);return i});
  const note=text('textarea');note.rows=9;note.readOnly=true;note.setAttribute('aria-label','自分用メモ');
  const update=()=>{note.value='FIME 自分用メモ（Claudeには共有しない）\n記録ID：'+record.logId+'\n\n'+labels.map((l,i)=>'【'+(i+1)+'】'+l+'\n'+inputs[i].value).join('\n\n');};
  inputs.forEach(i=>i.addEventListener('input',update));update();
  const status=text('p','','note');
  pre.append(button('感想をコピー',async()=>{
   update();
   try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(note.value);status.textContent='コピーしました。メモアプリに貼り付けてください。';return;}}catch{}
   note.focus();note.select();note.setSelectionRange(0,note.value.length);
   try{if(document.execCommand('copy')){status.textContent='コピーしました。メモアプリに貼り付けてください。';return;}}catch{}
   status.textContent='下の選択済みテキストをコピーして、メモアプリに貼り付けてください。';
  }),note,status);
  panel.append(pre,button('最初に戻る',()=>{if(confirm('プレイ記録と必要な感想は保存しましたか？ この画面の記録は失われます。'))home()}));
  root.dataset.choice='';root.dataset.menu='';root.dataset.scene='';root.replaceChildren(panel);window.scrollTo(0,0);
 }
 return {reset,recordChoice,recordProse,snapshot,finish};
})();
