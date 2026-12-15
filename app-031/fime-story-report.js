'use strict';
(()=>{
const rules={"SC-P03-C1/a": {"k": "K1", "family": "river", "direction": "accept", "phrase": "渡し守の忠告に従った", "subject": "渡し守", "induced": false}, "SC-P03-C1/b": {"k": "K1", "family": "river", "direction": "request", "phrase": "それでも乗せてほしいと頼んだ", "subject": "渡し守", "induced": false}, "SC-EX01-C1/a": {"k": "K1", "family": "river", "direction": "cross", "phrase": "確認を受けて渡ることを選んだ", "subject": "渡し守", "induced": true}, "SC-EX01-C1/b": {"k": "K1", "family": "river", "direction": "stop", "phrase": "渡るのを取りやめた", "subject": "渡し守", "induced": false}, "SC-EX03a-C1/a": {"k": "K1", "family": "boat", "direction": "cross", "phrase": "小舟に乗ることを選んだ", "subject": "小舟", "induced": true}, "SC-EX03a-C1/b": {"k": "K1", "family": "boat", "direction": "stop", "phrase": "今日は乗らないことにした", "subject": "小舟", "induced": false}, "SC-IN-01-C1/a": {"k": "K1", "family": "room", "direction": "cross", "phrase": "開かずの間の紐をほどいた", "subject": "女将", "induced": true}, "SC-IN-01-C1/b": {"k": "K1", "family": "room", "direction": "stop", "phrase": "紐をほどかなかった", "subject": "女将", "induced": false}, "SC-IN-01-C2/a": {"k": "K1", "family": "room", "direction": "apology", "phrase": "見つかったあと謝った", "subject": "女将", "induced": false}, "SC-IN-01-C2/b": {"k": "K1", "family": "room", "direction": "appreciate", "phrase": "見つかったあと景色に言葉をかけた", "subject": "女将", "induced": false}, "SC-IN-01-C2/c": {"k": "K1", "family": "room", "direction": "ask", "phrase": "見つかったあと記憶について尋ねた", "subject": "女将", "induced": false}, "SC-HR-S8-C1/a": {"k": "K1", "family": "hearth", "direction": "ask", "phrase": "竈で忠告の理由を尋ねた", "subject": "ツグミ", "induced": false}, "SC-HR-S8-C1/b": {"k": "K1", "family": "hearth", "direction": "accept", "phrase": "竈で忠告を受け入れると答えた", "subject": "ツグミ", "induced": false}, "SC-HR-S8-C1/c": {"k": "K1", "family": "hearth", "direction": "negotiate", "phrase": "少しだけでもと頼んだ", "subject": "ツグミ", "induced": false}, "SC-HR-S8-C2/a": {"k": "K1", "family": "hearth", "direction": "stop", "phrase": "ツグミが戻るのを待った", "subject": "ツグミ", "induced": false}, "SC-HR-S8-C2/b": {"k": "K1", "family": "hearth", "direction": "cross", "phrase": "茶碗に手を伸ばした", "subject": "ツグミ", "induced": false}, "SC-D3-N-C1/a": {"k": "K2", "family": "gen", "direction": "affirm", "phrase": "ゲンに「いいと思います」と答えた", "subject": "ゲン", "induced": false}, "SC-D3-N-C1/b": {"k": "K2", "family": "gen", "direction": "warn", "phrase": "ゲンに怒られると思うと伝えた", "subject": "ゲン", "induced": false}, "SC-D3-N-C1/c": {"k": "K2", "family": "gen", "direction": "defer", "phrase": "ゲン自身が決めることだと伝えた", "subject": "ゲン", "induced": false}, "SC-D3-N-C1/d": {"k": "K2", "family": "gen", "direction": "listen", "phrase": "ゲンには何も言わなかった", "subject": "ゲン", "induced": false, "quietKind": "response"}, "SC-D6-N-C2/a": {"k": "K2", "family": "guest", "direction": "inform", "phrase": "新しい客に行ってみないと分からないと伝えた", "subject": "新しい客", "induced": false}, "SC-D6-N-C2/b": {"k": "K2", "family": "guest", "direction": "inform", "phrase": "新しい客に「ご自由に、だそうです」と伝えた", "subject": "新しい客", "induced": false}, "SC-D6-N-C2/c": {"k": "K2", "family": "guest", "direction": "care", "phrase": "新しい客にまず晩ごはんを勧めた", "subject": "新しい客", "induced": false}, "SC-D1-E2-C1/a": {"k": "K2", "family": "signal", "direction": "help", "phrase": "タナベと電波を探した", "subject": "タナベ", "induced": false}, "SC-D1-E2-C1/b": {"k": "K2", "family": "signal", "direction": "inform", "phrase": "ここではつながらないみたいだと伝えた", "subject": "タナベ", "induced": false}, "SC-AP-01-C1/a": {"k": "K2", "family": "meal", "direction": "fulfill", "phrase": "客の望みに応じ、一番の鍋を開けた", "subject": "二番目屋の客", "induced": false}, "SC-AP-01-C1/b": {"k": "K2", "family": "meal", "direction": "suggest", "phrase": "客に二番目を勧めた", "subject": "二番目屋の客", "induced": false}, "SC-AP-01-C1/c": {"k": "K2", "family": "meal", "direction": "self", "phrase": "一番の味を望む客の前で、自分ならどうするか考えると伝えた", "subject": "二番目屋の客", "induced": false}, "SC-AP-01-C1/d": {"k": "K2", "family": "meal", "direction": "delegate", "phrase": "ニバンに判断を任せた", "subject": "二番目屋の客", "induced": false}, "SC-AP-02-C1/a": {"k": "K2", "family": "words", "direction": "fulfill", "phrase": "言いそびれた言葉の瓶を客に渡した", "subject": "失せ物屋の客", "induced": false}, "SC-AP-02-C1/b": {"k": "K2", "family": "words", "direction": "suggest", "phrase": "客に聞かないほうがいいかもしれないと伝えた", "subject": "失せ物屋の客", "induced": false}, "SC-AP-02-C1/c": {"k": "K2", "family": "words", "direction": "self", "phrase": "言いそびれた言葉を、自分なら聞きたいかと考えた", "subject": "失せ物屋の客", "induced": false}, "SC-AP-02-C1/d": {"k": "K2", "family": "words", "direction": "defer", "phrase": "瓶を受け取るか客本人に決めてもらった", "subject": "失せ物屋の客", "induced": false}, "SC-AP-03-C1/a": {"k": "K2", "family": "time", "direction": "suggest", "phrase": "一年と一日の交換を勧めた", "subject": "とけい質の客", "induced": false}, "SC-AP-03-C1/b": {"k": "K2", "family": "time", "direction": "suggest", "phrase": "退屈な時間も取っておくよう勧めた", "subject": "とけい質の客", "induced": false}, "SC-AP-03-C1/c": {"k": "K2", "family": "time", "direction": "self", "phrase": "自分ならどちらの時間を残すか考えた", "subject": "とけい質の客", "induced": false}, "SC-AP-03-C1/d": {"k": "K2", "family": "time", "direction": "time", "phrase": "もう少し考える時間を取るよう勧めた", "subject": "とけい質の客", "induced": false}, "SC-AP-06-C1/a": {"k": "K2", "family": "runner", "direction": "affirm", "phrase": "走る人に「走り続けていいと思います」と答えた", "subject": "走る人", "induced": false}, "SC-AP-06-C1/b": {"k": "K2", "family": "runner", "direction": "suggest", "phrase": "走る人に一度止まるよう提案した", "subject": "走る人", "induced": false}, "SC-AP-06-C1/c": {"k": "K2", "family": "runner", "direction": "listen", "phrase": "走る人の話を黙って聞いた", "subject": "走る人", "induced": false}, "SC-AP-06-C1/d": {"k": "K2", "family": "runner", "direction": "ask", "phrase": "走ることが楽しいか問い返した", "subject": "走る人", "induced": false}, "SC-AP-06-C1/e": {"k": "K2", "family": "runner", "direction": "unknown", "phrase": "走る人に分かりませんと答えた", "subject": "走る人", "induced": false}, "SC-AP-07-C1/a": {"k": "K2", "family": "photo", "direction": "select", "phrase": "おじいさんのために台所の背中の写真を選んだ", "subject": "写真館の客", "induced": false}, "SC-AP-07-C1/b": {"k": "K2", "family": "photo", "direction": "select", "phrase": "おじいさんのために二つの湯呑みの写真を選んだ", "subject": "写真館の客", "induced": false}, "SC-AP-07-C1/c": {"k": "K2", "family": "photo", "direction": "select", "phrase": "おじいさんのために雨の窓の写真を選んだ", "subject": "写真館の客", "induced": false}, "SC-AP-07-C1/d": {"k": "K2", "family": "photo", "direction": "defer", "phrase": "おじいさん本人に写真を選んでもらうよう提案した", "subject": "写真館の客", "induced": false}, "SC-FS-02-C1/a": {"k": "K2", "family": "festivalmeal", "direction": "fulfill", "phrase": "客の四番目の注文に応えようとした", "subject": "祭りの客", "induced": false}, "SC-FS-02-C1/b": {"k": "K2", "family": "festivalmeal", "direction": "inform", "phrase": "四番目はないと伝えた", "subject": "祭りの客", "induced": false}, "SC-FS-02-C1/c": {"k": "K2", "family": "festivalmeal", "direction": "suggest", "phrase": "三番目を工夫する別案を出した", "subject": "祭りの客", "induced": false}, "SC-FS-02-C1/d": {"k": "K2", "family": "festivalmeal", "direction": "delegate", "phrase": "店主が戻るまで待つよう伝えた", "subject": "祭りの客", "induced": false}, "SC-AP-10-C1/d": {"k": "K2", "family": "bath", "direction": "help", "phrase": "湯上がりの客に手ぬぐいを差し出した", "subject": "銭湯の客", "induced": false}, "SC-HR-S1〜S6-C2/a": {"k": "K2", "family": "harumeal", "direction": "suggest", "phrase": "ツグミに卵料理を勧めた", "subject": "ツグミ", "induced": false}, "SC-HR-S1〜S6-C2/b": {"k": "K2", "family": "harumeal", "direction": "suggest", "phrase": "全部食べたらと提案した", "subject": "ツグミ", "induced": false}, "SC-HR-S1〜S6-C2/c": {"k": "K2", "family": "harumeal", "direction": "joint", "phrase": "ツグミと一緒に品書きを読んだ", "subject": "ツグミ", "induced": false}, "SC-HR-S1〜S6-C4/a": {"k": "K2", "family": "haruroof", "direction": "care", "phrase": "ツグミに晴町もきれいだと伝えた", "subject": "ツグミ", "induced": false}, "SC-HR-S1〜S6-C4/b": {"k": "K2", "family": "haruroof", "direction": "joint", "phrase": "ツグミと下町を眺めた", "subject": "ツグミ", "induced": false, "quietKind": "share"}, "SC-D1-N-C1/a": {"k": "K3", "family": "festival", "direction": "plan_shop", "phrase": "店を出してみると答えた", "subject": "祭り", "induced": false}, "SC-D1-N-C1/b": {"k": "K3", "family": "festival", "direction": "plan_open", "phrase": "考えておくと答えた", "subject": "祭り", "induced": false}, "SC-D1-N-C1/c": {"k": "K3", "family": "festival", "direction": "plan_watch", "phrase": "見物でいいと答えた", "subject": "祭り", "induced": false}, "SC-D4-N2-C1/a": {"k": "K3", "family": "festival", "direction": "decide_shop", "phrase": "店を出すと決めた", "subject": "祭り", "induced": false}, "SC-D4-N2-C1/b": {"k": "K3", "family": "festival", "direction": "decide_help", "phrase": "手伝うと決めた", "subject": "祭り", "induced": false}, "SC-D4-N2-C1/c": {"k": "K3", "family": "festival", "direction": "decide_watch", "phrase": "見物すると決めた", "subject": "祭り", "induced": false}, "SC-D5-E2-C1/a": {"k": "K3", "family": "festival", "direction": "call", "phrase": "店先で呼び込みをした", "subject": "祭り", "induced": false}, "SC-D5-E2-C1/b": {"k": "K3", "family": "festival", "direction": "talk", "phrase": "来た客と話した", "subject": "祭り", "induced": false}, "SC-D5-E2-C1/c": {"k": "K3", "family": "festival", "direction": "stay", "phrase": "黙って店番をした", "subject": "祭り", "induced": false}, "SC-D5-E2-C1/d": {"k": "K3", "family": "festival", "direction": "close", "phrase": "店を閉めて祭りを見に行った", "subject": "祭り", "induced": false}, "SC-FS-01-C1/a": {"k": "K3", "family": "festival", "direction": "chase", "phrase": "猫を追いかけた", "subject": "祭り", "induced": false}, "SC-FS-01-C1/b": {"k": "K3", "family": "festival", "direction": "stay", "phrase": "猫を追わず店番を続けた", "subject": "祭り", "induced": false}, "SC-FS-01-C1/c": {"k": "K3", "family": "festival", "direction": "handoff", "phrase": "通りかかった人に店番を頼んで猫を追った", "subject": "祭り", "induced": false}, "SC-D1-E1-C1/a": {"k": "K4", "family": "mio", "direction": "pair", "phrase": "ミオと一緒に回ることを選んだ", "subject": "ミオ", "induced": false}, "SC-D1-E1-C1/b": {"k": "K4", "family": "mio", "direction": "split", "phrase": "ミオと別行動して情報を持ち寄る約束をした", "subject": "ミオ", "induced": false}, "SC-D1-E1-C1/c": {"k": "K4", "family": "mio", "direction": "solo", "phrase": "ミオとは別に一人で歩くことを選んだ", "subject": "ミオ", "induced": false}, "SC-D2-N-C1/a": {"k": "K4", "family": "inn2", "direction": "near", "phrase": "二日目の縁側で女将の隣に座った", "subject": "女将", "induced": false}, "SC-D2-N-C1/b": {"k": "K4", "family": "inn2", "direction": "rest", "phrase": "二日目はもう休むと答えた", "subject": "女将", "induced": false}, "SC-D6-N-C3/a": {"k": "K4", "family": "inn6", "direction": "near", "phrase": "六日目の縁側で女将の隣に座った", "subject": "女将", "induced": false}, "SC-D6-N-C3/b": {"k": "K4", "family": "inn6", "direction": "stand", "phrase": "六日目の縁側では立ったまま空を見た", "subject": "女将", "induced": false}, "SC-D6-N-C1/a": {"k": "K4", "family": "group6", "direction": "group", "phrase": "タナベと新しい客の話に加わった", "subject": "新しい客", "induced": false}, "SC-D6-N-C1/b": {"k": "K4", "family": "group6", "direction": "leave", "phrase": "座敷の輪を離れて縁側へ出た", "subject": "新しい客", "induced": false}, "SC-D3-M-C1/a": {"k": "K4", "family": "office3", "direction": "pair", "phrase": "三日目にタナベについていった", "subject": "タナベ", "induced": false}, "SC-D3-M-C1/b": {"k": "K4", "family": "office3", "direction": "decline", "phrase": "三日目の同行を断った", "subject": "タナベ", "induced": false}, "SC-D7-M-C1/a": {"k": "K4", "family": "office7", "direction": "pair", "phrase": "最後の朝、タナベと一緒に役所へ行くと答えた", "subject": "タナベ", "induced": false}, "SC-D7-M-C1/b": {"k": "K4", "family": "office7", "direction": "separate", "phrase": "最後の朝、タナベに先に行ってもらった", "subject": "タナベ", "induced": false}, "SC-HR-S1〜S6-C1/a": {"k": "K4", "family": "harustage", "direction": "near", "phrase": "ツグミに隣に座らないか尋ねた", "subject": "ツグミ", "induced": false}, "SC-HR-S1〜S6-C1/b": {"k": "K4", "family": "harustage", "direction": "pair", "phrase": "ツグミと一緒に舞台を見た", "subject": "ツグミ", "induced": false}, "EP-08-C1/b": {"k": "K4", "family": "fisher", "direction": "quiet", "phrase": "釣り人のそばに黙って座った", "subject": "釣り人", "induced": false, "quietKind": "share"}, "SC-P02-C1/c": {"k": "K4", "family": "riverwalk", "direction": "quiet", "phrase": "川沿いで黙って並んで歩いた", "subject": "川沿い", "induced": false, "quietKind": "share"}, "SC-P02-C1/a": {"k": "K5", "family": "riverwalk", "direction": "person", "phrase": "川沿いで、どんな人だったのか尋ねた", "subject": "川沿い", "induced": false}, "SC-P02-C1/b": {"k": "K5", "family": "riverwalk", "direction": "place", "phrase": "川の名前を尋ねた", "subject": "川沿い", "induced": false}, "SC-P03a-C1/a": {"k": "K5", "family": "riverguest", "direction": "person", "phrase": "去った人の安否を尋ねた", "subject": "渡し場", "induced": false}, "SC-P06-C2/a": {"k": "K5", "family": "innrule", "direction": "mechanism", "phrase": "女将に面をつける理由を尋ねた", "subject": "女将", "induced": false}, "SC-P06-C2/b": {"k": "K5", "family": "innrule", "direction": "mechanism", "phrase": "町の決まりを確かめた", "subject": "女将", "induced": false}, "SC-D1-M-C1/a": {"k": "K5", "family": "breakfast", "direction": "person", "phrase": "ミオに何が面白かったか尋ねた", "subject": "朝の座敷", "induced": false}, "SC-D1-M-C1/b": {"k": "K5", "family": "breakfast", "direction": "person", "phrase": "タナベに電波を探しているのか尋ねた", "subject": "朝の座敷", "induced": false}, "SC-D1-M-C1/c": {"k": "K5", "family": "breakfast", "direction": "mechanism", "phrase": "ゲンに新聞が本当に白紙なのか尋ねた", "subject": "朝の座敷", "induced": false}, "SC-D2-E1-C1/a": {"k": "K5", "family": "photomechanism", "direction": "mechanism", "phrase": "写真屋でなぜ写らないのか尋ねた", "subject": "写真屋", "induced": false}, "SC-D3-E1-C1/b": {"k": "K5", "family": "farbank", "direction": "place", "phrase": "ロクに向こう岸はどんな所か尋ねた", "subject": "ロク", "induced": false}, "SC-D4-E1-C1/a": {"k": "K5", "family": "mask", "direction": "mechanism", "phrase": "面屋で白い面の理由を尋ねた", "subject": "面屋", "induced": false}, "SC-D4-E1-C1/b": {"k": "K5", "family": "mask", "direction": "person", "phrase": "ゲンが本当に町に残るのか尋ねた", "subject": "面屋", "induced": false}, "EP-03-C1/b": {"k": "K5", "family": "bottle", "direction": "mechanism", "phrase": "失せ物屋で小瓶について尋ねた", "subject": "失せ物屋", "induced": false}, "EP-05-C1/a": {"k": "K5", "family": "mealrule", "direction": "mechanism", "phrase": "二番目屋で一番の味は出さないのか尋ねた", "subject": "二番目屋", "induced": false}, "EP-05-C1/c": {"k": "K5", "family": "mealrule", "direction": "mechanism", "phrase": "二番目なのか尋ねた", "subject": "二番目屋", "induced": false}, "SC-FS-03-C1/b": {"k": "K5", "family": "lens", "direction": "scene", "phrase": "レンズ越しに祭りを見た", "subject": "ウツシ", "induced": false}, "SC-FS-03-C1/c": {"k": "K5", "family": "lens", "direction": "person", "phrase": "レンズ越しにウツシを見た", "subject": "ウツシ", "induced": false}, "SC-FS-03-C1/d": {"k": "K5", "family": "lens", "direction": "mechanism", "phrase": "レンズなしでも撮れるのか尋ねた", "subject": "ウツシ", "induced": false}, "SC-AP-09-C1/d": {"k": "K5", "family": "pot", "direction": "person", "phrase": "ツボがどこから来たか尋ねた", "subject": "ツボ", "induced": false}, "SC-HR-01a-C1/c": {"k": "K5", "family": "haruplace", "direction": "place", "phrase": "晴町がどんな所か尋ねた", "subject": "晴町", "induced": false}, "SC-HR-S0-C1/a": {"k": "K5", "family": "tomorrow", "direction": "mechanism", "phrase": "福引きの一等の「明日」の意味を尋ねた", "subject": "福引き", "induced": false}, "SC-HR-S7-C1/b": {"k": "K5", "family": "tomorrow", "direction": "mechanism", "phrase": "晴町には明日がないのか尋ねた", "subject": "福引き", "induced": false}, "SC-D6-N-C5/a": {"k": "K5", "family": "innlife", "direction": "person", "phrase": "女将に寂しくないか尋ねた", "subject": "女将", "induced": false}, "SC-D6-N-C5/b": {"k": "K5", "family": "innlife", "direction": "person", "phrase": "女将は川を渡らないのか尋ねた", "subject": "女将", "induced": false}, "SC-D7-01-C1/a": {"k": "K5", "family": "clerk", "direction": "person", "phrase": "係自身にも番号があるのか尋ねた", "subject": "係", "induced": false}, "EP-08-C1/a": {"k": "K5", "family": "fisher", "direction": "mechanism", "phrase": "釣り人に何が釣れるのか尋ねた", "subject": "釣り人", "induced": false}, "SC-AP-01-C2/a": {"k": "K6", "family": "ownmeal", "direction": "change", "phrase": "自分なら一番の味を食べると答えた", "subject": "二番目屋", "induced": false}, "SC-AP-01-C2/b": {"k": "K6", "family": "ownmeal", "direction": "keep", "phrase": "自分なら一番の味は思い出のままにすると答えた", "subject": "二番目屋", "induced": false}, "SC-AP-01-C2/c": {"k": "K6", "family": "ownmeal", "direction": "unknown", "phrase": "一番の味について分からないと答えた", "subject": "二番目屋", "induced": false}, "SC-AP-03-C2/a": {"k": "K6", "family": "owntime", "direction": "change", "phrase": "自分なら一年を預けて一日を借りると答えた", "subject": "とけい質", "induced": false}, "SC-AP-03-C2/b": {"k": "K6", "family": "owntime", "direction": "keep", "phrase": "自分なら一年のままにすると答えた", "subject": "とけい質", "induced": false}, "SC-AP-03-C2/c": {"k": "K6", "family": "owntime", "direction": "unknown", "phrase": "一年と一日について分からないと答えた", "subject": "とけい質", "induced": false}, "EP-01-C1/a": {"k": "OBS", "family": "alley", "direction": "try", "phrase": "迷い路地をもう一度曲がった", "subject": "迷い路地", "induced": false}, "EP-01-C1/c": {"k": "OBS", "family": "alley", "direction": "try", "phrase": "迷い路地で別の道を試した", "subject": "迷い路地", "induced": false}, "EP-01-C2/a": {"k": "OBS", "family": "alley", "direction": "try", "phrase": "迷い路地をさらに曲がった", "subject": "迷い路地", "induced": false}, "EP-02-C1/b": {"k": "OBS", "family": "weather", "direction": "try", "phrase": "天気屋で二つの天気を混ぜたいと伝えた", "subject": "天気屋", "induced": false}, "SC-AP-10-C1/c": {"k": "OBS", "family": "bathcall", "direction": "call", "phrase": "湯上がりの客に自分から声をかけた", "subject": "銭湯", "induced": false}, "SC-P01-C2/a": {"k": "K4", "family": "bus", "direction": "pair", "phrase": "ツグミと歩くことにした", "subject": "ツグミ", "induced": false}, "SC-P01-C2/b": {"k": "K4", "family": "bus", "direction": "wait", "phrase": "もう少しバスを待つことにした", "subject": "ツグミ", "induced": false}, "SC-P01-C1/c": {"k": "K5", "family": "busgreet", "direction": "quiet", "phrase": "会釈だけで挨拶した", "subject": "ツグミ", "induced": false, "quietKind": "greet"}, "SC-P03a-C1/b": {"k": "K5", "family": "riverguest", "direction": "quiet", "phrase": "黙って川を見ていた", "subject": "渡し場", "induced": false, "quietKind": "observe"}, "SC-D1-M-C1/d": {"k": "K5", "family": "breakfast", "direction": "quiet", "phrase": "黙って朝ごはんを食べた", "subject": "朝の座敷", "induced": false, "quietKind": "observe"}, "SC-D1-E2-C1/c": {"k": "K5", "family": "signal", "direction": "quiet", "phrase": "川を眺めた", "subject": "タナベ", "induced": false, "quietKind": "observe"}, "SC-D3-E1-C1/c": {"k": "K5", "family": "farbank", "direction": "quiet", "phrase": "何も言わずにいた", "subject": "渡し場", "induced": false, "quietKind": "observe"}, "SC-D4-E1-C1/c": {"k": "K5", "family": "mask", "direction": "quiet", "phrase": "黙って見ていた", "subject": "面屋", "induced": false, "quietKind": "observe"}, "EP-05-C1/b": {"k": "K5", "family": "mealrule", "direction": "quiet", "phrase": "黙って食べた", "subject": "二番目屋", "induced": false, "quietKind": "observe"}, "SC-HR-S7-C1/c": {"k": "K5", "family": "tomorrow", "direction": "quiet", "phrase": "黙って頭を下げた", "subject": "福引き", "induced": false, "quietKind": "greet"}, "SC-D7-01-C1/b": {"k": "K5", "family": "clerk", "direction": "quiet", "phrase": "黙って呼ばれるのを待った", "subject": "係", "induced": false, "quietKind": "observe"}, "SC-D2-E1-C1/b": {"k": "OBS", "family": "photoRefusal", "direction": "refusePhoto", "phrase": "勝手に撮らないでくださいと伝えた", "subject": "ウツシ", "induced": false}, "SC-FS-03-C1/a": {"k": "OBS", "family": "lensReturn", "direction": "returnLens", "phrase": "落としたレンズをすぐに返した", "subject": "ウツシ", "induced": false}};
const induction=new Set(['SC-IN-01-C1/a','SC-EX01-C1/a','SC-EX03a-C1/a','SC-AP-02-C2/a','SC-D5-E3-C1/a']);
const pressure={"SC-P01-C2": {"a": "along", "b": "against"}, "SC-D1-E1-C1": {"a": "weak_along", "b": "neutral", "c": "neutral"}, "SC-D2-N-C1": {"a": "along", "b": "against"}, "SC-D3-M-C1": {"a": "weak_along", "b": "against"}, "SC-D6-N-C3": {"a": "along", "b": "against"}, "SC-D7-M-C1": {"a": "along", "b": "against"}, "SC-P03-C1": {"a": "along", "b": "against"}, "SC-EX01-C1": {"a": "mixed", "b": "along"}, "SC-HR-S8-C2": {"a": "along", "b": "against"}, "SC-IN-01-C1": {"a": "mixed", "b": "mixed"}, "SC-EX03a-C1": {"a": "along", "b": "against"}, "SC-AP-02-C2": {"a": "along", "b": "against"}, "SC-D5-E3-C1": {"a": "mixed", "b": "mixed"}, "SC-D5-E3-C2": {"a": "mixed", "b": "mixed"}, "SC-FS-03-C1": {"a": "along", "b": "mixed", "c": "mixed", "d": "mixed"}, "SC-D1-N-C1": {"a": "neutral", "b": "neutral", "c": "neutral"}};
const headings={K1:'忠告を受けたとき',K2:'誰かの迷いの前で',K3:'引き受けた役割',K4:'人との距離',K5:'何に目を向けたか',K6:'残すもの、手放すもの',OBS:'自由探索で試したこと'};
const names={K1:'境界の前で自分で答えを探す人',K2:'相手の迷いに向き合う人',K3:'引き受けた役割を選び直す人',K4:'人との時間を選ぶ人',K5:'町の不思議を見つめる人',K6:'思い出と今を見つめる人',OBS:'自分で試して景色を広げる人'};
const loc=new Map();for(const [scene,s] of Object.entries(FIMEStory))for(const [id,opts] of Object.entries(s.choices))loc.set(id,{scene,opts});
const requiredOptional=new Set(['SC-D1-E1','SC-D1-E2','SC-D2-E1','SC-D4-E1','SC-IN-01','SC-EX03a','SC-FS-01','SC-FS-02','SC-FS-03','SC-FS-04','SC-D5-E2','SC-D5-E3','SC-HR-S0','SC-HR-S1〜S6','SC-HR-S7','SC-HR-S8']);
const excluded=new Set(['SC-HR-E1-C1','SC-HR-S0-C2']);
const kan=['序章','一','二','三','四','五','六','七'];const day=x=>x.day?kan[x.day]+'日目':'序章';
const cite=x=>({day:x.day,scene:x.scene,choiceId:x.choiceId,optionId:x.optionId,label:x.label,family:x.family??null});
const sentence=x=>day(x)+'、'+x.phrase.replace(/^(二日目|六日目)の縁側/,'縁側').replace(/^三日目に/,'')+'。';
const order=(a,b)=>a.day-b.day||(a.minute??0)-(b.minute??0)||(a.opportunity??0)-(b.opportunity??0);
function audit(){const out=[];for(const [id,{scene,opts}] of loc)for(const o of opts){const r=rules[id+'/'+o.id];out.push({scene,choiceId:id,optionId:o.id,label:o.label,disposition:!o.eligible?'excluded':excluded.has(id)?'excluded_fable':r?r.k==='OBS'?'observation':'scene_candidate':'context',type:r?.k??null,direction:r?.direction??null,induced:induction.has(id+'/'+o.id),pressure:pressure[id]?.[o.id]||'neutral',quietKind:r?.quietKind??null})}return out}
function analyze(events,actions=[]){
 const validActions=actions.filter(a=>a.voluntary&&a.completed&&Number.isInteger(a.day)&&a.day>=1&&a.day<=7&&Array.isArray(a.offered)&&a.offered.includes(a.scene)&&Number.isFinite(a.start)&&Number.isFinite(a.end)&&a.start>=540&&a.end>=a.start&&a.end<=(a.day===7?660:1080));
 const actionCounts=new Map();for(const a of validActions)actionCounts.set(a.id,(actionCounts.get(a.id)||0)+1);const done=new Map(validActions.filter(a=>a.id!=null&&actionCounts.get(a.id)===1).map(a=>[a.id,a]));
 const matches=(a,x)=>a.scene===x.scene||a.scene==='SC-D5-E2'&&x.scene==='SC-FS-01'||a.scene==='cross'&&x.scene==='SC-EX01';
 const seen=new Set();
 const valid=events.filter(x=>{const s=loc.get(x.choiceId),a=done.get(x.actionId),key=[x.day,x.scene,x.choiceId,x.actionId??'main'].join('|');if(seen.has(key))return false;const ok=!!(x.eligible&&!x.after&&!excluded.has(x.choiceId)&&Number.isInteger(x.day)&&x.day>=0&&x.day<=7&&s&&s.scene===x.scene&&s.opts.some(o=>o.id===x.optionId&&o.eligible)&&Array.isArray(x.presented)&&x.presented.length>=2&&new Set(x.presented).size===x.presented.length&&x.presented.includes(x.optionId)&&x.presented.every(id=>s.opts.some(o=>o.id===id))&&(!((requiredOptional.has(x.scene)||x.scene.startsWith('SC-AP-')||x.scene.startsWith('EP-'))&&x.actionId==null)&& (x.actionId==null||a&&a.day===x.day&&matches(a,x)&&(!Number.isFinite(x.minute)||x.minute>=a.start&&x.minute<=a.end))));if(ok)seen.add(key);return ok}).sort(order);
 const hasPrior=(x,id,opt)=>valid.some(y=>y.choiceId===id&&y.optionId===opt&&y.day===x.day&&y.actionId===x.actionId&&order(y,x)<=0);
 const branchValid=x=>x.choiceId==='SC-AP-01-C2'?hasPrior(x,'SC-AP-01-C1','c'):x.choiceId==='SC-AP-03-C2'?hasPrior(x,'SC-AP-03-C1','c'):x.choiceId==='SC-IN-01-C2'?hasPrior(x,'SC-IN-01-C1','a'):x.choiceId==='SC-D6-N-C2'?hasPrior(x,'SC-D6-N-C1','a'):x.choiceId==='SC-D2-N-C2'?hasPrior(x,'SC-D2-N-C1','a'):true;
 const records=valid.filter(branchValid).map(x=>{const r=rules[x.choiceId+'/'+x.optionId];return r?{...x,...r,label:loc.get(x.choiceId).opts.find(o=>o.id===x.optionId).label,optional:x.actionId!=null,pressure:pressure[x.choiceId]?.[x.optionId]||'neutral'}:null}).filter(Boolean);
 const by=(k)=>records.filter(x=>x.k===k);
 const familyGroups=xs=>{const map=new Map();for(const x of xs){const g=map.get(x.family)||[];g.push(x);map.set(x.family,g)}return [...map.values()]};
 const distinct=xs=>familyGroups(xs).map(g=>g[0]);
 const pick=(xs,dir)=>distinct(xs.filter(x=>x.direction===dir));
 const optCount=xs=>familyGroups(xs).filter(g=>g.some(x=>x.optional)).length;
 const chapters=[],perspectives=[],contextFacts=[];
 const main=records.filter(x=>!x.optional);
 const strong=x=>['neutral','against'].includes(x.pressure)&&!x.induced&&!x.quietKind;
 const fs=xs=>familyGroups(xs).length;
 const ev=(id,o)=>records.find(x=>x.choiceId===id&&(o==null||x.optionId===o));
 const actual=[...done.values()].sort((a,b)=>a.day-b.day||a.start-b.start);
 const crossDays=new Set(actual.filter(a=>a.crossed===true||a.scene==='SC-EX03a'&&a.destination==='haru').map(a=>a.day));
 const unique=xs=>[...new Set(xs.filter(Boolean))].sort(order);
 const textOf=xs=>unique(xs).map(x=>sentence(x)).join('');
 const count=xs=>fs(xs.filter(strong));
 function add(axis,kind,title,world,paragraph,question,evidence,core,rank,extra={}){
  evidence=unique(evidence);core=unique(core);if(!evidence.length)return;
  chapters.push({axis,heading:headings[axis],title,world,paragraph,question,kind,families:fs(evidence),optionalFamilies:optCount(evidence),independent:count(core),evidence:evidence.map(cite),coreEvidence:core.map(cite),rank,...extra});
 }
 const qDistance='あなたが応じやすい誘いと、そうでない誘いには、どんな違いがありますか。';
 const k4=by('K4'),tanabe=[ev('SC-D3-M-C1'),ev('SC-D7-M-C1')].filter(Boolean),inn=[ev('SC-D2-N-C1'),ev('SC-D6-N-C3')].filter(Boolean);
 const td=tanabe.filter(x=>x.optionId==='b'),ta=tanabe.filter(x=>x.optionId==='a'),id=inn.filter(x=>x.optionId==='b'),ia=inn.filter(x=>x.optionId==='a');
 const landlady=ev('SC-D6-N-C5','a');
 if(td.length===2&&ia.length===2)add('K4','decline_tanabe','同行は断り、女将のそばには座る人','静かな歩幅の世界','三日目、タナベの付き添いの頼みを断り、七日目の朝も「先に行ってください」と答えました。それに対して、二日目も六日目も、女将の「座んな」という言葉には応じて隣に座っています。'+(landlady?'六日目には、女将に「寂しくないんですか」とも尋ねました。':'')+'同行するかどうかと、誰かのそばに座るかどうかは、この旅では別の選択でした。',qDistance,[...td,...ia,landlady],td,80);
 else if(id.length===2&&ta.length===2)add('K4','decline_inn','同行は引き受け、縁側では自分の時間を選ぶ人','それぞれの歩幅の世界','二日目は女将に「今日はもう休みます」と答え、六日目には立ったまま空を見ました。一方、三日目と七日目のタナベの同行の誘いには応じています。誘われたらいつも応じる、あるいはいつも断るという一つの答えではなく、誘いの内容によって取った行動が違いました。',qDistance,[...id,...ta],id,80);
 else {
  const free=k4.filter(strong).filter(x=>!['rest','stand','decline','separate','wait'].includes(x.direction));
  const independent=k4.filter(strong);
  if(fs(independent)>=2){
   const examples=distinct(independent).slice(0,3);add('K4','distance','相手や場面に合わせて距離を選ぶ旅','それぞれの歩幅の世界',textOf(examples)+(new Set(examples.map(x=>x.direction)).size>=2?'相手や状況によって、違う距離の取り方をしています。':'別々の場面で同じような関わり方を選びました。'),qDistance,examples,examples,30)
  }
 }
 // Silence: three distinct situations, at least two days and two distinct forms; no general inference of introversion.
 const silence=distinct(records.filter(x=>x.quietKind)),silenceKinds=new Set(silence.map(x=>x.quietKind));
 if(silence.length>=3&&new Set(silence.map(x=>x.day)).size>=2&&silenceKinds.size>=2){
  const share=silence.find(x=>x.quietKind==='share'),look=silence.find(x=>x.quietKind==='observe'),response=silence.find(x=>x.quietKind==='response');
  const ex=unique([share,look,response,...silence.filter(x=>!['share','observe','response'].includes(x.quietKind)).slice(0,1)]);
  let body=textOf(ex);
  body+=share&&look?'誰かのそばで言葉を交わさず過ごすことも、目の前のものを言葉にせず見ていることも、この旅にはありました。':share?'誰かと時間を過ごしながら、必ずしも言葉を交わすわけではありませんでした。':look?'言葉を返す代わりに、見ることやその場にいることを選ぶ場面が重なりました。':'言葉にしない応じ方が、別々の場面にありました。';
  if(response)body+='ゲンの話にも答えを言わずにいました。返事をしないという選択も、別の場面の選び方と並んで残っています。';
  add('K4','quiet','言葉を交わす以外にも、そこにいる方法を選ぶ人','静かな歩幅の世界',body,'言葉にしなくても伝わると思うことは、どんなことですか。',silence,silence,100,{quietFamilies:silence.length});
 }
 // K1: pressure conflict explicitly separated; don't infer an inner reason from refusing or exploring.
 const k1=by('K1'),river=ev('SC-P03-C1'),confirmation=ev('SC-EX01-C1'),room=ev('SC-IN-01-C1'),reaction=ev('SC-IN-01-C2'),hearthAsk=ev('SC-HR-S8-C1'),hearthAct=ev('SC-HR-S8-C2'),boat=ev('SC-EX03a-C1');
 if(river?.optionId==='b'&&hearthAsk?.optionId==='a'&&hearthAct?.optionId==='b'&&hearthAsk.actionId===hearthAct.actionId&&hearthAsk.day===hearthAct.day&&order(hearthAsk,hearthAct)<=0){
  const visits=crossDays.size?'七日のうち'+kan[crossDays.size]+'日、川を渡って晴町を訪ねました。':'';
  add('K1','ask_reach','理由を聞いて、それでも手を伸ばした旅','扉をひらく世界','序章、渡し守に止められても「それでも乗せてほしい」と頼みました。'+visits+day(hearthAsk)+'、ツグミにご飯を食べてはいけないと言われると「どうしてですか」と尋ね、その後、茶碗に手を伸ばしました。理由を聞くことと、それに従うことは、あなたの選択の中では同じではありませんでした。','理由を聞いたあとも、自分で決めたいと思うのはどんなときですか。',[river,hearthAsk,hearthAct],[river,hearthAct],95,{actionIds:actual.filter(a=>a.crossed===true).map(a=>a.id)});
 }else if(river?.optionId==='a'&&room?.optionId==='a'&&reaction){
  const rText=reaction.optionId==='a'?'女将に「すみません」と謝りました。':reaction.optionId==='b'?'女将に「きれいですね」と伝えました。':'女将に全部覚えているのか尋ねました。';
  add('K1','reaction','忠告への返事と、開けたあとの言葉が残る旅','扉をひらく世界','序章では渡し守の忠告に従いました。'+day(room)+'、開かずの間の紐をほどき、'+rText+'最初に忠告を聞いた場面と、開けたあとに相手へ言葉を返した場面では、違う応じ方をしています。女将に返した言葉も含めて、開ける前と開けたあとの違いが残っています。','決めてから誰かと話すとき、どんな言葉を返したいですか。',[river,room,reaction],[reaction],65,{limited:true});
 }else if(confirmation?.optionId==='b'&&boat?.optionId==='b'&&room?.optionId==='b'){
  add('K1','leave_unseen','行かないことも、自分で選んだ旅','時を待つ世界',textOf([river,confirmation,boat,room])+'渡し守に従った場面と、小舟や開かずの間を目の前にして見送った場面がありました。そのときは、入ることよりも見送る方を選びました。','何かを見送るとき、あなたにとって決め手になるのは何ですか。',[river,confirmation,boat,room],[boat],70,{limited:true});
 }else{
  const ks=distinct(k1.filter(strong));if(ks.length>=2)add('K1','boundary','忠告の前で自分の答えを選ぶ旅','自分で選ぶ世界',textOf(ks.slice(0,3))+'忠告を受けた場面で、実際に返した言葉と取った行動です。','忠告を受けたとき、何を確かめたいですか。',ks,ks,45);
 }
 // K2: no same-direction claim if only default main choices or one distinct family.
 const k2=by('K2').filter(x=>!x.quietKind&&x.direction!=='unknown'),g=ev('SC-D3-N-C1'),guest=ev('SC-D6-N-C2');
 const modes=['self','defer','suggest','affirm','fulfill','help','inform','listen','ask','delegate','time','joint','care','select','warn'];
 const repeated=modes.map(d=>({d,xs:distinct(k2.filter(x=>x.direction===d&&strong(x)))})).filter(x=>x.xs.length>=2&&optCount(x.xs)>=1).sort((a,b)=>optCount(b.xs)-optCount(a.xs)||b.xs.length-a.xs.length);
 const t={
 self:['人の迷いを、いったん自分に引き寄せて考える人','答えを探す世界','誰かの答えを決める前に、自分の立場に置き換えて考える。その方法を別々の相談で繰り返しました。','自分自身が迷ったとき、誰に「自分ならどうする？」と聞きますか。'],
 defer:['相手に答えを残しておく人','言葉を待つ世界','こちらで結論を決める代わりに、相手が選ぶ余地を残す応じ方が重なりました。','答えを聞きたいときと、自分で決めたいときは、何が違いますか。'],
 suggest:['迷う人に具体的な道を示す人','答えを届ける世界','迷っている相手に、次にできる具体的な案を言葉で示しました。','あなた自身が迷うとき、どんな提案が助けになりますか。'],
 affirm:['相手の選択を言葉で後押しする人','言葉が届く世界','その人の選択に肯定の言葉を返す場面が重なりました。','誰かの一言で、気持ちが軽くなったことはありますか。'],
 fulfill:['目の前の望みに応える人','手を差し伸べる世界','相手から求められたことに、その場で応じる方法が重なりました。','人の望みに応えるとき、何を大切にしていますか。'],
 help:['手を動かして応える人','手を差し伸べる世界','言葉だけでなく、実際に手を動かして相手に応えています。','誰かに手を貸すとき、何を大切にしていますか。'],
 inform:['分かっていることを伝える人','言葉が届く世界','その場で分かっていることを相手に渡しました。','人に何かを伝えるとき、どんな言葉を選びますか。'],
 listen:['相手の言葉を待つ人','言葉を待つ世界','自分から答えを出す代わりに、相手の言葉を聞く場面が重なりました。','誰かに話を聞いてほしいとき、どんな聞き方を望みますか。']};
 const rr=repeated.find(x=>t[x.d]);
 if(rr){
  const same=rr.xs.slice(0,3),alt=distinct(k2.filter(x=>x.direction!==rr.d&&!same.some(y=>y.family===x.family))).sort((a,b)=>Number(b.optional)-Number(a.optional)||order(a,b));
  const other=alt[0],txt=t[rr.d];let body=textOf(same)+txt[2];
  if(rr.d==='self'&&same.some(x=>x.choiceId==='SC-AP-01-C1')&&same.some(x=>x.choiceId==='SC-AP-02-C1')&&same.some(x=>x.choiceId==='SC-AP-03-C1'))body='二番目屋で一番の味を望む客の前に立ったとき、あなたは「自分ならどうするか、考えてもいいですか」と言いました。失せ物屋では、言いそびれた言葉を自分なら聞きたいか、とけい質では、どちらの時間を残すかを自分に問い直しています。'+txt[2];
  if(other)body+='一方、'+sentence(other)+(rr.d==='self'&&other.direction==='affirm'?'自分ならと考えることも、相手に肯定の言葉を返すことも、あなたが選んだ方法でした。':rr.d==='suggest'&&other.direction==='fulfill'?'相手から望まれたことを実行する場合と、次にできることを提案する場合がありました。':'');
  add('K2',rr.d,txt[0],txt[1],body,txt[3],[...same,other],same,80+optCount(same)*3);
 }else if(g&&guest&&g.optionId==='c'&&guest.optionId==='b'){
  add('K2','main_defer','答えを相手に残す言葉を選んだ旅','言葉を待つ世界','ゲンには「ゲンさんが決めることだと思います」と答え、新しい客には「ご自由に、だそうです」と伝えました。前者は本人の決定、後者は聞いた言葉を伝える行動です。どちらも自分から具体案を押し出す返事ではありませんでした。','誰かに答えを求められたとき、自分が決めることと相手に返すことの境目は何ですか。',[g,guest],[g,guest],60,{limited:true});
 }else if(g&&guest&&g.optionId==='b'&&guest.optionId==='c'){
  add('K2','main_care','先のことを伝え、目の前の一食を勧めた旅','言葉が届く世界','ゲンには怒られると思うと伝え、新しい客にはまず晩ごはんを食べるよう勧めました。先に起こりそうなことを伝える返事と、今できる具体的なことを勧める返事。二つの場面では、相手への応じ方が違いました。','気がかりを伝えることと、今できることを勧めることを、どう選びますか。',[g,guest],[g,guest],60,{limited:true});
 }else if(optCount(k2)>=2){
  const examples=distinct(k2.filter(x=>x.optional)).slice(0,3);if(examples.length>=2)add('K2','mixed','相手の迷いに違う方法で応じた旅','自分で選ぶ世界',textOf(examples)+'同じ相談ではなく、異なる相手への返事として残った選択です。','人に意見を求められたとき、何を手がかりにしていますか。',examples,examples,55);
 }
 // K5: distinguish what was asked and what was seen, and do not let identical main-story defaults establish a headline.
 const k5=by('K5').filter(x=>!x.quietKind),optional5=k5.filter(x=>x.optional),topics=['mechanism','person','place','scene'];
 const topic=topics.map(d=>({d,xs:distinct(optional5.filter(x=>x.direction===d&&strong(x)))})).sort((a,b)=>b.xs.length-a.xs.length)[0];
 const lens=ev('SC-FS-03-C1'),photoQ=ev('SC-D2-E1-C1','a');
 if(topic?.xs.length>=2){
  const qs=topic.xs.slice(0,3),other=distinct(k5.filter(x=>x.direction!==topic.d)).find(x=>x.optional);
  const tt={mechanism:['見えない理由を知ろうとする人','問いをたどる世界','別々の場所で、見たものの理由や仕組みを尋ねています。','見慣れたものにも、まだ理由を知りたいことはありますか。'],person:['人の来歴や事情に目を向ける旅','人と出会う世界','何を見たかだけでなく、そこにいる人自身へ注意を向けています。','人と出会ったとき、何について知りたいと思いますか。'],place:['場所の先に目を向ける旅','まだ知らない景色の世界','別の場所について尋ねる場面が重なりました。','まだ訪れていない場所の、何を知りたいですか。'],scene:['景色に目を向ける旅','まだ知らない景色の世界','別々の景色に注意を向ける場面がありました。','どんな景色が心に残りますか。']}[topic.d];
  add('K5',topic.d,tt[0],tt[1],textOf([...qs,other])+tt[2],tt[3],[...qs,other],qs,76+qs.length*2);
 }else if(photoQ&&lens?.optionId==='c'){
  add('K5','photoperson','写真の不思議から、撮る人自身に目を向けた旅','人と出会う世界','写真屋では、なぜ写らないのかを尋ねました。祭りの夜、ウツシの落としたレンズを返す前に、そのレンズ越しに見たのは祭りの景色ではなく、ウツシ本人でした。仕組みへの質問と、実際に人に目を向けることが、一つの旅にありました。','何かを知りたいとき、それを作る人のことも知りたくなりますか。',[photoQ,lens],[photoQ],68,{limited:true});
 }else if(optional5.some(x=>x.choiceId==='SC-AP-09-C1'&&x.optionId==='d')&&k5.some(x=>x.choiceId==='SC-D6-N-C5'&&x.optionId==='a')){
  const a=optional5.find(x=>x.choiceId==='SC-AP-09-C1'&&x.optionId==='d'),b=k5.find(x=>x.choiceId==='SC-D6-N-C5'&&x.optionId==='a')||k5.find(x=>!x.optional&&x.direction==='person');
  const sunny=ev('SC-HR-S1〜S6-C4','a');
  add('K5','person_context','出会った人のことを尋ねた旅','人と出会う世界',textOf([a,b,sunny])+'来歴を尋ねる言葉と、相手の寂しさについて尋ねる言葉がありました。'+(sunny?'ツグミには、晴町もきれいだという言葉を返しています。':''),'出会った人について、どんなことを知りたいと思いますか。',[a,b,sunny],[a,b],65,{limited:true});
 }else if(optCount(optional5)>=2){
  const examples=distinct(optional5).slice(0,3);add('K5','mixed','不思議なものに目を向けた旅','問いをたどる世界',textOf(examples)+'何に目を向け、何を尋ねたかは、場面によって違っていました。','心に残ったものの、どこが気になりましたか。',examples,examples.filter(strong),40)
 }
 // K6: hypothetical answers only.
 const meal=ev('SC-AP-01-C2'),time=ev('SC-AP-03-C2');
 if(meal&&time&&meal.direction!=='unknown'&&time.direction!=='unknown'){
  const both=meal.direction===time.direction;
  const body='二番目屋では、自分なら'+(meal.direction==='change'?'一番の味をもう一度食べる':'一番の味は思い出のままにする')+'と答えました。とけい質では、'+(time.direction==='change'?'一年を預けて一日を借りる':'一年のままにしておく')+'と答えています。'+(both?(meal.direction==='change'?'どちらの問いでも、元のものを残すより、新しい体験に替える答えを選びました。':'どちらの問いでも、元のものを残す答えを選びました。'):'味と時間では、何を残すかの答えが異なりました。');
  add('K6',both?meal.direction:'mixed','残すものと今の体験を考える人','自分で選ぶ世界',body,'今のあなたなら、何をそのまま残しておきたいですか。',[meal,time],[meal,time],76)
 }
 const trial=distinct(by('OBS').filter(x=>x.direction==='try'));
 if(trial.length>=2)add('OBS','try','自分で試して景色を広げる人','まだ知らない景色の世界',textOf(trial)+'道をもう一度曲がることと、天気を混ぜてみること。教えてもらうだけでなく、別のやり方を試す選択が重なりました。','自分で試してみて、初めて分かったことはありますか。',trial,trial,83);
 const voluntaryPair=ev('SC-D1-E1-C1','a'),voluntaryHelp=ev('SC-D1-E2-C1','a');
 if(voluntaryPair&&voluntaryHelp&&trial.length){
  add('K4','shared_try','人と歩き、一緒に探し、自分でも試した旅','それぞれの歩幅の世界',textOf([voluntaryPair,voluntaryHelp,...trial])+'誰かと一緒に行うことと、別の方法を試してみることは、同じ旅に両立していました。','誰かと一緒に試したいことと、自分で試したいことは何ですか。',[voluntaryPair,voluntaryHelp,...trial],[voluntaryHelp,...trial],88);
 }
 const plan=ev('SC-D1-N-C1'),shop=actual.find(a=>a.scene==='SC-D5-E2'),handoff=ev('SC-FS-01-C1','c'),call=ev('SC-D5-E2-C1');
 if(plan?.optionId==='a'&&shop&&handoff)add('K3','handoff','店を引き受け、人に店番を託した旅','新しい場をつくる世界','一日目に店を出してみると答え、五日目には自分の店に立ちました。'+(call?sentence(call):'')+'猫を追うときには、通りかかった人に店番を頼みました。自分で引き受けたことを続ける方法として、他の人に頼る選択もありました。','今、引き受けていることを誰かに頼れる場面はありますか。',[plan,call,handoff],[handoff],110,{actionIds:[shop.id],limited:true});
 const refusal=ev('SC-D2-E1-C1','b'),ret=ev('SC-FS-03-C1','a');
 if(refusal||ret)contextFacts.push({heading:'写真屋での選択',paragraph:(refusal?'写真屋で「勝手に撮らないでください」と伝えました。':'')+(ret?'祭りの夜、ウツシの落としたレンズはすぐに返しました。':''),evidence:unique([refusal,ret]).map(cite)});
 const namesByAp={'SC-AP-01':'ニバン（二番目屋）','SC-AP-02':'ワスレ（失せ物屋）','SC-AP-03':'ネジ（とけい質）','SC-AP-04':'カオ（面屋）','SC-AP-05':'カワズ（天気屋）','SC-AP-06':'キキ（ききみみ堂）','SC-AP-07':'ウツシ（写真館）','SC-AP-08':'駄菓子屋','SC-AP-09':'ツボ（壺屋）','SC-AP-10':'銭湯'};
 const ap=actual.filter(a=>namesByAp[a.scene]);if(ap.length)perspectives.push({heading:'弟子として働いた店',paragraph:[...new Set(ap.map(a=>namesByAp[a.scene]))].join('、')+'で弟子として働きました。',evidence:records.filter(x=>ap.some(a=>a.id===x.actionId)).map(cite),actionIds:ap.map(a=>a.id)});
 // Exact action facts used only when supported; keep context separate from direction.
 const rest=actual.filter(a=>a.scene==='rest'&&a.day<7&&a.start===540&&a.place==='town');
 if(rest.length>=5)contextFacts.push({heading:'宿で過ごした時間',paragraph:'一〜六日目の自由探索で、外出先を選ばず宿で一日を終えることにした日は'+kan[rest.length]+'日ありました。',evidence:[],actionIds:rest.map(a=>a.id)});
 chapters.sort((a,b)=>b.rank-a.rank||b.independent-a.independent||b.optionalFamilies-a.optionalFamilies);
 const first=chapters[0],second=chapters[1];let title=first?.title||'まだ見えていない旅の輪郭',world=first?.world||'まだ見ぬ世界',summary='',summaryKind='none',summaryEvidence=[];
 const has=(a,k)=>chapters.find(x=>x.axis===a&&(!k||x.kind===k));
 const combine=(a,b,txt)=>{if(!a||!b)return false;summary=txt;summaryKind='cross';summaryEvidence=[...a.coreEvidence,...b.coreEvidence];return true};
 if(first?.kind==='self'&&has('K6'))combine(first,has('K6'),'誰かの迷いを自分の立場に引き寄せて考えることと、自分なら何を残すかに答えること。あなたは相手の問題を考えるだけでなく、自分の選択にも向き合いました。');
 else if(first?.kind==='ask_reach'&&ev('SC-HR-S1〜S6-C2','a')){const z=ev('SC-HR-S1〜S6-C2','a');summary='自分が忠告を受けた場面では理由を聞き、それでも茶碗に手を伸ばしました。ツグミが品書きの前で迷った場面では、卵料理という具体案を返しています。自分の決定と、相手に渡す提案の両方がありました。';summaryKind='cross';summaryEvidence=[...first.coreEvidence,cite(z)];}
 else if(first?.kind==='defer'&&ia.length===2){summary='相手のそばに座ることと、その人自身に答えを決めてもらうこと。近くにいることと、決定まで引き受けることは、別の選択でした。';summaryKind='cross';summaryEvidence=[...first.coreEvidence,...ia.map(cite)]}
 else if(first?.kind==='try'&&lens?.optionId==='b'){summary='道や天気では別のやり方を試し、祭りではレンズを通して景色を見ました。試すことと見ることの両方で、この町に関わった旅でした。';summaryKind='cross';summaryEvidence=[...first.coreEvidence,cite(lens)]}
 else if(first?.kind==='mechanism'&&has('K2'))combine(first,has('K2'),'町の仕組みを尋ねるときと、人の迷いに答えるとき。問いを受ける側にも、問いを向ける側にもなった旅でした。');
 else if(first?.kind==='self'&&refusal){summary='人の迷いを自分ならと考えた一方、写真屋では撮影を断る言葉を選びました。相手について考えることと、自分の希望を伝えることは両立していました。';summaryKind='cross';summaryEvidence=[...first.coreEvidence,...unique([refusal,ret]).map(cite)]}
 else if(first?.kind==='handoff'){summary='自分で店を引き受けたことと、他の人に店番を頼んだこと。役割を引き受けることは、すべてを一人で行うこととは別でした。';summaryKind='within';summaryEvidence=first.evidence}
 else if(first&&['decline_tanabe','decline_inn','quiet','reaction','leave_unseen','shared_try','photoperson','main_defer','main_care','person_context'].includes(first.kind)){summary=first.paragraph;summaryKind='within';summaryEvidence=first.evidence}
 else if(first){summary=first.paragraph;summaryKind='within';summaryEvidence=first.evidence}
 const intro={
  mechanism:'不思議な物を目にしたとき、そのまま眺めて終えるより、理由を知るための言葉を返す場面が重なりました。',
  suggest:'相手の希望にそのまま応じるときと、別の行動を具体的に提案するときがありました。',
  quiet:'言葉を交わさない時間にも、誰かのそばにいることや、何かを見つめるという選択がありました。',
  decline_tanabe:'誰かと出かける誘いに応じることと、その人のそばで過ごすこと。今回の旅では、同じ答えにはなりませんでした。',
  decline_inn:'人に付き添う誘いには応じながら、宿では誘われた通りに座るとは限りませんでした。相手や過ごし方によって、応じ方は違っていました。',
  reaction:'最初は渡し守の忠告に従い、開かずの間では自分で紐をほどいたあと、女将に言葉を返しました。選ぶ前の態度と、選んだあとの態度の両方が残っています。',
  leave_unseen:'渡し守の忠告に従うことと、見られる場所を自分で見送ること。旅を進める方法は、すべてを確かめることだけではありませんでした。',
  shared_try:'誰かと一緒に行動する場面も、自分で別のやり方を試す場面もありました。人との時間と、探索の時間を別々に選んでいます。',
  photoperson:'写真の仕組みについて尋ねたことと、レンズ越しに撮る人自身を見たこと。写真への関わり方は、物の仕組みだけにとどまりませんでした。',
  main_defer:'人に意見を求められても、自分から結論を押し出さず、相手の選択や聞いた言葉を返す場面がありました。',
  main_care:'これから起こりそうなことを伝える言葉と、今できることを勧める言葉。二つの返事は、同じ応じ方ではありませんでした。',
  person_context:'出会った人の来歴を聞いたことと、その人が寂しくないかを尋ねたこと。問いの対象は、目の前の品物だけではありませんでした。'
 };
 // Only use summary text where its conditions actually hold. No new motive/trait inference.
 if(first&&summary===first.paragraph&&intro[first.kind]){
  if((first.kind!=='suggest'||first.evidence.some(x=>x.choiceId==='SC-AP-01-C1'&&x.optionId==='a'))&&(first.kind!=='quiet'||silenceKinds.has('share')&&silenceKinds.has('observe')))summary=intro[first.kind];
 }
 // If the main paragraph is the only grounded summary, show it once in its evidence chapter.
 if(first&&summary===first.paragraph){summary='';summaryKind='fact_only';summaryEvidence=first.evidence}
 const displayed=chapters.slice(0,3);
 if(first?.kind==='self'&&(refusal||ret))perspectives.push(contextFacts.find(x=>x.heading==='写真屋での選択'));
 if(first?.kind==='decline_tanabe'&&rest.length>=5){const f=contextFacts.find(x=>x.heading==='宿で過ごした時間');perspectives.push(f)}
 const result={title,world,summary,summaryKind,summaryEvidence,chapters:displayed,allChapters:chapters,perspectives,contextFacts,observation:(first?first.question+'\n\n':'')+'七日間の旅で選ばれなかったこと、行かなかった場所は、あなたの欠けたところとしては読んでいません。',partial:!first,tanabe:'風の通る世界',typeVersion:'K-R04-3',opportunities:Object.fromEntries(Object.keys(headings).map(k=>[k,{presented:valid.filter(x=>x.presented.some(id=>rules[x.choiceId+'/'+id]?.k===k)).length,selected:by(k).length,independent:fs(by(k).filter(strong)),optional:optCount(by(k)),pressured:by(k).filter(x=>x.pressure!=='neutral').length}])),pressureObservations:valid.filter(x=>pressure[x.choiceId]).map(x=>({...cite(x),pressure:pressure[x.choiceId][x.optionId]})),silenceObservations:silence.map(x=>({...cite(x),kind:x.quietKind}))};

{

// R08 presentation: no route names, day-specific templates, scoring, or runtime AI.
const cardTable={
  "SC-P01-C1/a": {
    "key": "SC-P01-C1/a",
    "scene": "SC-P01",
    "choiceId": "SC-P01-C1",
    "optionId": "a",
    "label": "「ここ、どこですか」",
    "sourceLine": 102,
    "place": "川端のバス停",
    "subject": "ツグミ",
    "action": "バス停で、ツグミさんに「ここ、どこですか」と尋ねました。",
    "headline": "",
    "utterance": "ここ、どこですか",
    "axis": null,
    "direction": null,
    "family": "SC-P01",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "ここがどこか",
    "authorNote": "最初の操作。見出しにしない",
    "reactionProse": null
  },
  "SC-P01-C1/b": {
    "key": "SC-P01-C1/b",
    "scene": "SC-P01",
    "choiceId": "SC-P01-C1",
    "optionId": "b",
    "label": "「いつから待ってるんですか」",
    "sourceLine": 102,
    "place": "川端のバス停",
    "subject": "ツグミ",
    "action": "バス停で、ツグミさんに「いつから待ってるんですか」と尋ねました。",
    "headline": "",
    "utterance": "いつから待ってるんですか",
    "axis": null,
    "direction": null,
    "family": "SC-P01",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ツグミさんが待っていた時間",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-P01-C1/c": {
    "key": "SC-P01-C1/c",
    "scene": "SC-P01",
    "choiceId": "SC-P01-C1",
    "optionId": "c",
    "label": "会釈だけする",
    "sourceLine": 102,
    "place": "川端のバス停",
    "subject": "ツグミ",
    "action": "バス停で、ツグミさんに会釈だけを返しました。",
    "headline": "",
    "utterance": null,
    "axis": "K5",
    "direction": "quiet",
    "family": "busgreet",
    "quietKind": "greet",
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "挨拶。沈黙の家族には数えてよいが見出しにしない",
    "reactionProse": null
  },
  "SC-P01-C2/a": {
    "key": "SC-P01-C2/a",
    "scene": "SC-P01",
    "choiceId": "SC-P01-C2",
    "optionId": "a",
    "label": "一緒に歩く",
    "sourceLine": 124,
    "place": "川端のバス停",
    "subject": "ツグミ",
    "action": "ツグミさんに誘われて、一緒に町へ歩くことにしました。",
    "headline": "",
    "utterance": null,
    "axis": "K4",
    "direction": "pair",
    "family": "bus",
    "quietKind": null,
    "pressure": "along",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "ツグミさんの誘い",
    "authorNote": "物語が押す向き（導線）",
    "reactionProse": null
  },
  "SC-P01-C2/b": {
    "key": "SC-P01-C2/b",
    "scene": "SC-P01",
    "choiceId": "SC-P01-C2",
    "optionId": "b",
    "label": "もう少しバスを待つ",
    "sourceLine": 124,
    "place": "川端のバス停",
    "subject": "ツグミ",
    "action": "ツグミさんが立ち上がっても、もう少しバスを待つことにしました。",
    "headline": "",
    "utterance": null,
    "axis": "K4",
    "direction": "wait",
    "family": "bus",
    "quietKind": null,
    "pressure": "against",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ツグミさんの誘い",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-P02-C1/a": {
    "key": "SC-P02-C1/a",
    "scene": "SC-P02",
    "choiceId": "SC-P02-C1",
    "optionId": "a",
    "label": "「どんな人だったんですか」",
    "sourceLine": 154,
    "place": "川沿い",
    "subject": "ツグミ",
    "action": "川沿いで、ツグミさんに「どんな人だったんですか」と、亡くした人のことを尋ねました。",
    "headline": "",
    "utterance": "どんな人だったんですか",
    "axis": "K5",
    "direction": "person",
    "family": "riverwalk",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 159,
      "text": "ツグミ「将棋が下手でなあ。負けたら盤ごとひっくり返すねん。駒拾うの、いっつもうちや」",
      "source": "R05 CSV 1",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 159,
      "text": "ツグミ「将棋が下手でなあ。負けたら盤ごとひっくり返すねん。駒拾うの、いっつもうちや」",
      "source": "R05 CSV 1",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 0,
    "object": "ツグミさんの連れ合い",
    "authorNote": "本筋の既定に近い。主見出しは任意カードが無いときだけ",
    "reactionProse": "ツグミさんは「将棋が下手でなあ。負けたら盤ごとひっくり返すねん。駒拾うの、いっつもうちや」と答えました。"
  },
  "SC-P02-C1/b": {
    "key": "SC-P02-C1/b",
    "scene": "SC-P02",
    "choiceId": "SC-P02-C1",
    "optionId": "b",
    "label": "「この川、なんていう川でしょう」",
    "sourceLine": 154,
    "place": "川沿い",
    "subject": "ツグミ",
    "action": "川沿いで、ツグミさんに「この川、なんていう川でしょう」と尋ねました。",
    "headline": "",
    "utterance": "この川、なんていう川でしょう",
    "axis": "K5",
    "direction": "place",
    "family": "riverwalk",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 162,
      "text": "ツグミ「さあ。名前なんか、あってもなくても川は川や。ええ川やん。それで十分」",
      "source": "R05 CSV 2",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "川の名前",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-P02-C1/c": {
    "key": "SC-P02-C1/c",
    "scene": "SC-P02",
    "choiceId": "SC-P02-C1",
    "optionId": "c",
    "label": "黙って並んで歩く",
    "sourceLine": 154,
    "place": "川沿い",
    "subject": "ツグミ",
    "action": "川沿いを、ツグミさんと何も言わずに並んで歩きました。",
    "headline": "ツグミさんと、黙って並んで歩いた",
    "utterance": null,
    "axis": "K4",
    "direction": "quiet",
    "family": "riverwalk",
    "quietKind": "share",
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 164,
      "text": "しばらくして、ツグミさんが鼻歌を歌いはじめた。",
      "source": "R05 CSV 3",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 164,
      "text": "しばらくして、ツグミさんが鼻歌を歌いはじめた。",
      "source": "R05 CSV 3",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "ツグミさんとの道のり",
    "authorNote": "",
    "reactionProse": "しばらくして、ツグミさんが鼻歌を歌いはじめました。"
  },
  "SC-P03-C1/a": {
    "key": "SC-P03-C1/a",
    "scene": "SC-P03",
    "choiceId": "SC-P03-C1",
    "optionId": "a",
    "label": "忠告に従う（通常経路）",
    "sourceLine": 212,
    "place": "渡し場",
    "subject": "渡し守",
    "action": "渡し守のロクさんに止められて、舟には乗らないことにしました。",
    "headline": "",
    "utterance": null,
    "axis": "K1",
    "direction": "accept",
    "family": "river",
    "quietKind": null,
    "pressure": "along",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "渡し守の忠告",
    "authorNote": "忠告に沿う。単独では見出しにしない",
    "reactionProse": null
  },
  "SC-P03-C1/b": {
    "key": "SC-P03-C1/b",
    "scene": "SC-P03",
    "choiceId": "SC-P03-C1",
    "optionId": "b",
    "label": "「それでも乗せてほしい」と頼む",
    "sourceLine": 212,
    "place": "渡し場",
    "subject": "渡し守",
    "action": "渡し守のロクさんに止められても、「それでも乗せてほしい」と頼みました。",
    "headline": "止められても「乗せてほしい」と頼んだ",
    "utterance": "それでも乗せてほしい",
    "axis": "K1",
    "direction": "request",
    "family": "river",
    "quietKind": null,
    "pressure": "against",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "渡し舟",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-P03a-C1/a": {
    "key": "SC-P03a-C1/a",
    "scene": "SC-P03a",
    "choiceId": "SC-P03a-C1",
    "optionId": "a",
    "label": "「あの人は、大丈夫ですか」",
    "sourceLine": 250,
    "place": "渡し場",
    "subject": "ロク",
    "action": "ツグミさんを乗せた舟を見送ったあと、ロクさんに「あの人は、大丈夫ですか」と尋ねました。",
    "headline": "去った人について「大丈夫ですか」と尋ねた",
    "utterance": "あの人は、大丈夫ですか",
    "axis": "K5",
    "direction": "person",
    "family": "riverguest",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "ツグミさん",
    "authorNote": "相手は渡し守のロク",
    "reactionProse": null
  },
  "SC-P03a-C1/b": {
    "key": "SC-P03a-C1/b",
    "scene": "SC-P03a",
    "choiceId": "SC-P03a-C1",
    "optionId": "b",
    "label": "黙って川を見ている",
    "sourceLine": 250,
    "place": "渡し場",
    "subject": "ロク",
    "action": "ツグミさんを乗せた舟を見送ったあと、黙って川を見ていました。",
    "headline": "去った人を見送ったあと、黙って川を見た",
    "utterance": null,
    "axis": "K5",
    "direction": "quiet",
    "family": "riverguest",
    "quietKind": "observe",
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-P06-C1/a": {
    "key": "SC-P06-C1/a",
    "scene": "SC-P06",
    "choiceId": "SC-P06-C1",
    "optionId": "a",
    "label": "川の見える部屋",
    "sourceLine": 360,
    "place": "宿",
    "subject": "女将",
    "action": "宿で、川の見える部屋を選びました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-P06",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-P06-C1/b": {
    "key": "SC-P06-C1/b",
    "scene": "SC-P06",
    "choiceId": "SC-P06-C1",
    "optionId": "b",
    "label": "川の見えない部屋",
    "sourceLine": 360,
    "place": "宿",
    "subject": "女将",
    "action": "宿で、川の見えない部屋を選びました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-P06",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-P06-C2/a": {
    "key": "SC-P06-C2/a",
    "scene": "SC-P06",
    "choiceId": "SC-P06-C2",
    "optionId": "a",
    "label": "「どうしてお面を？」",
    "sourceLine": 368,
    "place": "宿",
    "subject": "女将",
    "action": "女将に「どうしてお面を？」と、面をつけている理由を尋ねました。",
    "headline": "",
    "utterance": "どうしてお面を？",
    "axis": "K5",
    "direction": "mechanism",
    "family": "innrule",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "女将の面",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-P06-C2/b": {
    "key": "SC-P06-C2/b",
    "scene": "SC-P06",
    "choiceId": "SC-P06-C2",
    "optionId": "b",
    "label": "「決まりはそれだけですか」",
    "sourceLine": 368,
    "place": "宿",
    "subject": "女将",
    "action": "女将に「決まりはそれだけですか」と、町の決まりを確かめました。",
    "headline": "",
    "utterance": "決まりはそれだけですか",
    "axis": "K5",
    "direction": "mechanism",
    "family": "innrule",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "町の決まり",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D1-M-C1/a": {
    "key": "SC-D1-M-C1/a",
    "scene": "SC-D1-M",
    "choiceId": "SC-D1-M-C1",
    "optionId": "a",
    "label": "ミオに「どこが面白かった？」と聞く",
    "sourceLine": 449,
    "place": "宿の朝の座敷",
    "subject": "ミオ",
    "action": "朝の座敷で、ミオに「どこが面白かった？」と話しかけました。",
    "headline": "",
    "utterance": "どこが面白かった？",
    "axis": "K5",
    "direction": "person",
    "family": "breakfast",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 455,
      "text": "ミオ「えっとね、いっぱいある！ でもまだ秘密。自分で見つけたほうが絶対面白いから」",
      "source": "R05 CSV 4",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 455,
      "text": "ミオ「えっとね、いっぱいある！ でもまだ秘密。自分で見つけたほうが絶対面白いから」",
      "source": "R05 CSV 4",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ミオの見つけた場所",
    "authorNote": "",
    "reactionProse": "ミオは「えっとね、いっぱいある！ でもまだ秘密。自分で見つけたほうが絶対面白いから」と答えました。"
  },
  "SC-D1-M-C1/b": {
    "key": "SC-D1-M-C1/b",
    "scene": "SC-D1-M",
    "choiceId": "SC-D1-M-C1",
    "optionId": "b",
    "label": "タナベに「電波、探してるんですか」と聞く",
    "sourceLine": 449,
    "place": "宿の朝の座敷",
    "subject": "タナベ",
    "action": "朝の座敷で、タナベさんに「電波、探してるんですか」と話しかけました。",
    "headline": "",
    "utterance": "電波、探してるんですか",
    "axis": "K5",
    "direction": "person",
    "family": "breakfast",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 459,
      "text": "気にしないでと言いながら、タナベさんはもう一度画面を見た。",
      "source": "R05 CSV 5",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "タナベさんの電話",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D1-M-C1/c": {
    "key": "SC-D1-M-C1/c",
    "scene": "SC-D1-M",
    "choiceId": "SC-D1-M-C1",
    "optionId": "c",
    "label": "ゲンに「その新聞、本当に白紙なんですか」と聞く",
    "sourceLine": 449,
    "place": "宿の朝の座敷",
    "subject": "ゲン",
    "action": "朝の座敷で、ゲンさんに「その新聞、本当に白紙なんですか」と尋ねました。",
    "headline": "",
    "utterance": "その新聞、本当に白紙なんですか",
    "axis": "K5",
    "direction": "mechanism",
    "family": "breakfast",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 461,
      "text": "ゲン「白紙だよ。だからいいんだ。嫌なことが一つも書いてねえ」",
      "source": "R05 CSV 6",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ゲンさんの白紙の新聞",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D1-M-C1/d": {
    "key": "SC-D1-M-C1/d",
    "scene": "SC-D1-M",
    "choiceId": "SC-D1-M-C1",
    "optionId": "d",
    "label": "黙って朝ごはんを食べる",
    "sourceLine": 449,
    "place": "宿の朝の座敷",
    "subject": "朝の座敷",
    "action": "朝の座敷では、誰にも話しかけずに朝ごはんを食べました。",
    "headline": "",
    "utterance": null,
    "axis": "K5",
    "direction": "quiet",
    "family": "breakfast",
    "quietKind": "observe",
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "朝の座敷での時間",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D1-E1-C1/a": {
    "key": "SC-D1-E1-C1/a",
    "scene": "SC-D1-E1",
    "choiceId": "SC-D1-E1-C1",
    "optionId": "a",
    "label": "一緒に回る",
    "sourceLine": 499,
    "place": "横丁",
    "subject": "ミオ",
    "action": "ミオに誘われて、一緒に町を回ることにしました。",
    "headline": "",
    "utterance": null,
    "axis": "K4",
    "direction": "pair",
    "family": "mio",
    "quietKind": null,
    "pressure": "weak_along",
    "induced": false,
    "reaction": {
      "line": 504,
      "text": "ミオ「やった。じゃあ、あっちから！」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 504,
      "text": "ミオ「やった。じゃあ、あっちから！」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ミオの誘い",
    "authorNote": "弱い誘いに沿う",
    "reactionProse": "ミオは「やった。じゃあ、あっちから！」と言いました。"
  },
  "SC-D1-E1-C1/b": {
    "key": "SC-D1-E1-C1/b",
    "scene": "SC-D1-E1",
    "choiceId": "SC-D1-E1-C1",
    "optionId": "b",
    "label": "行った場所だけ教え合う約束をする",
    "sourceLine": 499,
    "place": "横丁",
    "subject": "ミオ",
    "action": "ミオとは別々に歩いて、行った場所を教え合う約束をしました。",
    "headline": "ミオと、別々に歩いて教え合う約束をした",
    "utterance": null,
    "axis": "K4",
    "direction": "split",
    "family": "mio",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "ミオの誘い",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D1-E1-C1/c": {
    "key": "SC-D1-E1-C1/c",
    "scene": "SC-D1-E1",
    "choiceId": "SC-D1-E1-C1",
    "optionId": "c",
    "label": "今日は一人で歩く",
    "sourceLine": 499,
    "place": "横丁",
    "subject": "ミオ",
    "action": "ミオとは別に、一人で町を歩くことにしました。",
    "headline": "",
    "utterance": null,
    "axis": "K4",
    "direction": "solo",
    "family": "mio",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ミオの誘い",
    "authorNote": "ミオ自身が「全然いいよ」と言っている。拒絶と書かない",
    "reactionProse": null
  },
  "SC-D1-E2-C1/a": {
    "key": "SC-D1-E2-C1/a",
    "scene": "SC-D1-E2",
    "choiceId": "SC-D1-E2-C1",
    "optionId": "a",
    "label": "一緒に電波を探す",
    "sourceLine": 533,
    "place": "土手",
    "subject": "タナベ",
    "action": "土手で、電波を探すタナベさんと一緒に、電波を探しました。",
    "headline": "タナベさんと一緒に、電波を探した",
    "utterance": null,
    "axis": "K2",
    "direction": "help",
    "family": "signal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 541,
      "text": "タナベ「……気のせいだな。でも、ありがとう。なんか、ちょっと楽しかった」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 541,
      "text": "タナベ「……気のせいだな。でも、ありがとう。なんか、ちょっと楽しかった」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "タナベさんの電話",
    "authorNote": "",
    "reactionProse": "タナベさんは「……気のせいだな。でも、ありがとう。なんか、ちょっと楽しかった」と言いました。"
  },
  "SC-D1-E2-C1/b": {
    "key": "SC-D1-E2-C1/b",
    "scene": "SC-D1-E2",
    "choiceId": "SC-D1-E2-C1",
    "optionId": "b",
    "label": "「ここでは、つながらないみたいですよ」と言う",
    "sourceLine": 533,
    "place": "土手",
    "subject": "タナベ",
    "action": "土手で電波を探すタナベさんに、「ここでは、つながらないみたいですよ」と伝えました。",
    "headline": "",
    "utterance": "ここでは、つながらないみたいですよ",
    "axis": "K2",
    "direction": "inform",
    "family": "signal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "タナベさんの電話",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D1-E2-C1/c": {
    "key": "SC-D1-E2-C1/c",
    "scene": "SC-D1-E2",
    "choiceId": "SC-D1-E2-C1",
    "optionId": "c",
    "label": "川を眺める",
    "sourceLine": 533,
    "place": "土手",
    "subject": "タナベ",
    "action": "電波を探すタナベさんの隣で、川を眺めていました。",
    "headline": "",
    "utterance": null,
    "axis": "K5",
    "direction": "quiet",
    "family": "signal",
    "quietKind": "observe",
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D1-N-C1/a": {
    "key": "SC-D1-N-C1/a",
    "scene": "SC-D1-N",
    "choiceId": "SC-D1-N-C1",
    "optionId": "a",
    "label": "「出してみます」",
    "sourceLine": 610,
    "place": "宿",
    "subject": "祭り",
    "action": "祭りに店を出さないかと聞かれて、「出してみます」と答えました。",
    "headline": "",
    "utterance": "出してみます",
    "axis": "K3",
    "direction": "plan_shop",
    "family": "festival",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "祭りの店",
    "authorNote": "意向。K3の起点",
    "reactionProse": null
  },
  "SC-D1-N-C1/b": {
    "key": "SC-D1-N-C1/b",
    "scene": "SC-D1-N",
    "choiceId": "SC-D1-N-C1",
    "optionId": "b",
    "label": "「考えておきます」",
    "sourceLine": 610,
    "place": "宿",
    "subject": "祭り",
    "action": "祭りに店を出さないかと聞かれて、「考えておきます」と答えました。",
    "headline": "",
    "utterance": "考えておきます",
    "axis": "K3",
    "direction": "plan_open",
    "family": "festival",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "祭りの店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D1-N-C1/c": {
    "key": "SC-D1-N-C1/c",
    "scene": "SC-D1-N",
    "choiceId": "SC-D1-N-C1",
    "optionId": "c",
    "label": "「見物でいいです」",
    "sourceLine": 610,
    "place": "宿",
    "subject": "祭り",
    "action": "祭りに店を出さないかと聞かれて、「見物でいいです」と答えました。",
    "headline": "",
    "utterance": "見物でいいです",
    "axis": "K3",
    "direction": "plan_watch",
    "family": "festival",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "祭りの店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D2-E1-C1/a": {
    "key": "SC-D2-E1-C1/a",
    "scene": "SC-D2-E1",
    "choiceId": "SC-D2-E1-C1",
    "optionId": "a",
    "label": "「どうして写らないんですか」",
    "sourceLine": 725,
    "place": "写真屋",
    "subject": "ウツシ",
    "action": "写真屋のウツシさんに、写真に自分が写らない理由を尋ねました。",
    "headline": "",
    "utterance": null,
    "axis": "K5",
    "direction": "mechanism",
    "family": "photomechanism",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 730,
      "text": "ウツシ「さあ。私にも分かりません。ただ、そのほうが面白いと思いませんか。人の顔より、人が何を見ていたかのほうが、よほどその人らしい」",
      "source": "R05 CSV 7",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 730,
      "text": "ウツシ「さあ。私にも分かりません。ただ、そのほうが面白いと思いませんか。人の顔より、人が何を見ていたかのほうが、よほどその人らしい」",
      "source": "R05 CSV 7",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "写らない写真",
    "authorNote": "",
    "reactionProse": "ウツシさんは「さあ。私にも分かりません。ただ、そのほうが面白いと思いませんか。人の顔より、人が何を見ていたかのほうが、よほどその人らしい」と答えました。"
  },
  "SC-D2-E1-C1/b": {
    "key": "SC-D2-E1-C1/b",
    "scene": "SC-D2-E1",
    "choiceId": "SC-D2-E1-C1",
    "optionId": "b",
    "label": "「勝手に撮らないでください」",
    "sourceLine": 725,
    "place": "写真屋",
    "subject": "ウツシ",
    "action": "勝手に写真を撮ったウツシさんに、「勝手に撮らないでください」と言いました。",
    "headline": "撮影を断る言葉を伝えた",
    "utterance": "勝手に撮らないでください",
    "axis": "OBS",
    "direction": "refusePhoto",
    "family": "photoRefusal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 733,
      "text": "ウツシはカメラの面に手を当てて、深々と頭を下げた。",
      "source": "R08 GPT原文補足",
      "use": true,
      "reason": "実表示照合前",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 733,
      "text": "ウツシはカメラの面に手を当てて、深々と頭を下げた。",
      "source": "R08 GPT原文補足",
      "use": true,
      "reason": "実表示照合前",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "写真",
    "authorNote": "",
    "reactionProse": "ウツシさんはカメラの面に手を当て、深々と頭を下げました。"
  },
  "SC-D2-E1-C1/c": {
    "key": "SC-D2-E1-C1/c",
    "scene": "SC-D2-E1",
    "choiceId": "SC-D2-E1-C1",
    "optionId": "c",
    "label": "写真をもう一度よく見る",
    "sourceLine": 725,
    "place": "写真屋",
    "subject": "ウツシ",
    "action": "写らなかった写真を、もう一度よく見ました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D2-E1",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "写らない写真",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D2-N-C1/a": {
    "key": "SC-D2-N-C1/a",
    "scene": "SC-D2-N",
    "choiceId": "SC-D2-N-C1",
    "optionId": "a",
    "label": "隣に座る",
    "sourceLine": 757,
    "place": "宿の縁側",
    "subject": "女将",
    "action": "縁側で女将に「座んな」と言われ、隣に座りました。",
    "headline": "",
    "utterance": null,
    "axis": "K4",
    "direction": "near",
    "family": "inn2",
    "quietKind": null,
    "pressure": "along",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "女将の誘い",
    "authorNote": "誘いに沿う。対比の相手として使う",
    "reactionProse": null
  },
  "SC-D2-N-C1/b": {
    "key": "SC-D2-N-C1/b",
    "scene": "SC-D2-N",
    "choiceId": "SC-D2-N-C1",
    "optionId": "b",
    "label": "「今日はもう休みます」と言う",
    "sourceLine": 757,
    "place": "宿の縁側",
    "subject": "女将",
    "action": "縁側で女将に「座んな」と言われて、「今日はもう休みます」と答えました。",
    "headline": "",
    "utterance": "今日はもう休みます",
    "axis": "K4",
    "direction": "rest",
    "family": "inn2",
    "quietKind": null,
    "pressure": "against",
    "induced": false,
    "reaction": {
      "line": 761,
      "text": "女将「そうかい。おやすみ」",
      "source": "R05 CSV 9",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 761,
      "text": "女将「そうかい。おやすみ」",
      "source": "R05 CSV 9",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "女将の誘い",
    "authorNote": "誘いに逆らう。D6-N-C3と対比",
    "reactionProse": "女将は「そうかい。おやすみ」と答えました。"
  },
  "SC-D2-N-C2/a": {
    "key": "SC-D2-N-C2/a",
    "scene": "SC-D2-N",
    "choiceId": "SC-D2-N-C2",
    "optionId": "a",
    "label": "「変な町ですね」",
    "sourceLine": 770,
    "place": "宿の縁側",
    "subject": "宿の縁側",
    "action": "女将に町のことを聞かれて、「変な町ですね」と答えました。",
    "headline": "",
    "utterance": "変な町ですね",
    "axis": null,
    "direction": null,
    "family": "SC-D2-N",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "この町",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D2-N-C2/b": {
    "key": "SC-D2-N-C2/b",
    "scene": "SC-D2-N",
    "choiceId": "SC-D2-N-C2",
    "optionId": "b",
    "label": "「居心地がいいです」",
    "sourceLine": 770,
    "place": "宿の縁側",
    "subject": "宿の縁側",
    "action": "女将に町のことを聞かれて、「居心地がいいです」と答えました。",
    "headline": "",
    "utterance": "居心地がいいです",
    "axis": null,
    "direction": null,
    "family": "SC-D2-N",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "この町",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D2-N-C2/c": {
    "key": "SC-D2-N-C2/c",
    "scene": "SC-D2-N",
    "choiceId": "SC-D2-N-C2",
    "optionId": "c",
    "label": "「まだよく分かりません」",
    "sourceLine": 770,
    "place": "宿の縁側",
    "subject": "宿の縁側",
    "action": "女将に町のことを聞かれて、「まだよく分かりません」と答えました。",
    "headline": "",
    "utterance": "まだよく分かりません",
    "axis": null,
    "direction": null,
    "family": "SC-D2-N",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "この町",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D3-M-C1/a": {
    "key": "SC-D3-M-C1/a",
    "scene": "SC-D3-M",
    "choiceId": "SC-D3-M-C1",
    "optionId": "a",
    "label": "ついていく",
    "sourceLine": 819,
    "place": "宿",
    "subject": "タナベ",
    "action": "「ついてきてもらえませんか」と頼むタナベさんに付き添って、渡し場へ行きました。",
    "headline": "",
    "utterance": null,
    "axis": "K4",
    "direction": "pair",
    "family": "office3",
    "quietKind": null,
    "pressure": "weak_along",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "タナベさんの付き添いの頼み",
    "authorNote": "弱い誘いに沿う",
    "reactionProse": null
  },
  "SC-D3-M-C1/b": {
    "key": "SC-D3-M-C1/b",
    "scene": "SC-D3-M",
    "choiceId": "SC-D3-M-C1",
    "optionId": "b",
    "label": "断る",
    "sourceLine": 819,
    "place": "宿",
    "subject": "タナベ",
    "action": "タナベさんから渡し場への付き添いを頼まれ、断りました。",
    "headline": "",
    "utterance": null,
    "axis": "K4",
    "direction": "decline",
    "family": "office3",
    "quietKind": null,
    "pressure": "against",
    "induced": false,
    "reaction": {
      "line": 823,
      "text": "タナベ「ですよね。いや、全然。行ってきます」",
      "source": "R05 CSV 10",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 823,
      "text": "タナベ「ですよね。いや、全然。行ってきます」",
      "source": "R05 CSV 10",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "タナベさんの付き添いの頼み",
    "authorNote": "弱い誘いに逆らう。D7-M-C1と組で読む",
    "reactionProse": "タナベさんは「ですよね。いや、全然。行ってきます」と答えました。"
  },
  "SC-D3-E1-C1/a": {
    "key": "SC-D3-E1-C1/a",
    "scene": "SC-D3-E1",
    "choiceId": "SC-D3-E1-C1",
    "optionId": "a",
    "label": "タナベに声をかける",
    "sourceLine": 864,
    "place": "渡し場",
    "subject": "タナベ",
    "action": "渡し場で、タナベさんに声をかけました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D3-E1",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D3-E1-C1/b": {
    "key": "SC-D3-E1-C1/b",
    "scene": "SC-D3-E1",
    "choiceId": "SC-D3-E1-C1",
    "optionId": "b",
    "label": "ロクに「向こう岸は、どんな所ですか」と聞く",
    "sourceLine": 864,
    "place": "渡し場",
    "subject": "ロク",
    "action": "渡し場で、ロクさんに「向こう岸は、どんな所ですか」と尋ねました。",
    "headline": "",
    "utterance": "向こう岸は、どんな所ですか",
    "axis": "K5",
    "direction": "place",
    "family": "farbank",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "向こう岸",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D3-E1-C1/c": {
    "key": "SC-D3-E1-C1/c",
    "scene": "SC-D3-E1",
    "choiceId": "SC-D3-E1-C1",
    "optionId": "c",
    "label": "何も言わない",
    "sourceLine": 864,
    "place": "渡し場",
    "subject": "渡し場",
    "action": "渡し場で、誰にも何も言わずにいました。",
    "headline": "",
    "utterance": null,
    "axis": "K5",
    "direction": "quiet",
    "family": "farbank",
    "quietKind": "observe",
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D3-N-C1/a": {
    "key": "SC-D3-N-C1/a",
    "scene": "SC-D3-N",
    "choiceId": "SC-D3-N-C1",
    "optionId": "a",
    "label": "「いいと思います」",
    "sourceLine": 923,
    "place": "宿の夜の座敷",
    "subject": "ゲン",
    "action": "町に残るか迷うゲンさんに、「いいと思います」と答えました。",
    "headline": "迷う人に肯定の言葉を返した",
    "utterance": "いいと思います",
    "axis": "K2",
    "direction": "affirm",
    "family": "gen",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 929,
      "text": "ゲン「そうか。そう言ってもらえると、踏ん切りがつく」",
      "source": "R05 CSV 11",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 929,
      "text": "ゲン「そうか。そう言ってもらえると、踏ん切りがつく」",
      "source": "R05 CSV 11",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "ゲンさんの迷い",
    "authorNote": "",
    "reactionProse": "ゲンさんは「そうか。そう言ってもらえると、踏ん切りがつく」と答えました。"
  },
  "SC-D3-N-C1/b": {
    "key": "SC-D3-N-C1/b",
    "scene": "SC-D3-N",
    "choiceId": "SC-D3-N-C1",
    "optionId": "b",
    "label": "「怒られると思います」",
    "sourceLine": 923,
    "place": "宿の夜の座敷",
    "subject": "ゲン",
    "action": "町に残るか迷うゲンさんに、「怒られると思います」と答えました。",
    "headline": "相手に起こりそうなことを伝えた",
    "utterance": "怒られると思います",
    "axis": "K2",
    "direction": "warn",
    "family": "gen",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 930,
      "text": "ゲン「だよなあ」ゲンさんは笑った。",
      "source": "R05 CSV 12",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 930,
      "text": "ゲン「だよなあ」ゲンさんは笑った。",
      "source": "R05 CSV 12",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "ゲンさんの迷い",
    "authorNote": "",
    "reactionProse": "ゲンさんは「だよなあ」と言って笑いました。"
  },
  "SC-D3-N-C1/c": {
    "key": "SC-D3-N-C1/c",
    "scene": "SC-D3-N",
    "choiceId": "SC-D3-N-C1",
    "optionId": "c",
    "label": "「ゲンさんが決めることだと思います」",
    "sourceLine": 923,
    "place": "宿の夜の座敷",
    "subject": "ゲン",
    "action": "町に残るか迷うゲンさんに、「ゲンさんが決めることだと思います」と答えました。",
    "headline": "迷うゲンさんに、答えを返した",
    "utterance": "ゲンさんが決めることだと思います",
    "axis": "K2",
    "direction": "defer",
    "family": "gen",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 931,
      "text": "ゲン「……そうだな。そうだよな」",
      "source": "R05 CSV 13",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 931,
      "text": "ゲン「……そうだな。そうだよな」",
      "source": "R05 CSV 13",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "ゲンさんの迷い",
    "authorNote": "",
    "reactionProse": "ゲンさんは「……そうだな。そうだよな」と答えました。"
  },
  "SC-D3-N-C1/d": {
    "key": "SC-D3-N-C1/d",
    "scene": "SC-D3-N",
    "choiceId": "SC-D3-N-C1",
    "optionId": "d",
    "label": "何も言わない",
    "sourceLine": 923,
    "place": "宿の夜の座敷",
    "subject": "ゲン",
    "action": "町に残るか迷うゲンさんに、何も言いませんでした。",
    "headline": "迷うゲンさんの前で、黙っていた",
    "utterance": null,
    "axis": "K2",
    "direction": "listen",
    "family": "gen",
    "quietKind": "response",
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 932,
      "text": "ゲンさんは、こっちの顔を見て、何かを読んだみたいにうなずいた。",
      "source": "R05 CSV 14",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 932,
      "text": "ゲンさんは、こっちの顔を見て、何かを読んだみたいにうなずいた。",
      "source": "R05 CSV 14",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "ゲンさんの迷い",
    "authorNote": "",
    "reactionProse": "ゲンさんはあなたの顔を見てうなずきました。"
  },
  "SC-D4-E1-C1/a": {
    "key": "SC-D4-E1-C1/a",
    "scene": "SC-D4-E1",
    "choiceId": "SC-D4-E1-C1",
    "optionId": "a",
    "label": "「カオさんのお面は、どうして白いんですか」",
    "sourceLine": 1008,
    "place": "面屋",
    "subject": "カオ",
    "action": "面屋で、カオさんに「お面は、どうして白いんですか」と尋ねました。",
    "headline": "",
    "utterance": null,
    "axis": "K5",
    "direction": "mechanism",
    "family": "mask",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 1013,
      "text": "カオ「まだ決めてないのさ。もう何十年も」",
      "source": "R05 CSV 15",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 1013,
      "text": "カオ「まだ決めてないのさ。もう何十年も」",
      "source": "R05 CSV 15",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "カオさんの白い面",
    "authorNote": "",
    "reactionProse": "カオさんは「まだ決めてないのさ。もう何十年も」と答えました。"
  },
  "SC-D4-E1-C1/b": {
    "key": "SC-D4-E1-C1/b",
    "scene": "SC-D4-E1",
    "choiceId": "SC-D4-E1-C1",
    "optionId": "b",
    "label": "「ゲンさん、本当に残るんですか」",
    "sourceLine": 1008,
    "place": "面屋",
    "subject": "ゲン",
    "action": "面屋で、ゲンさんに「本当に残るんですか」と尋ねました。",
    "headline": "",
    "utterance": null,
    "axis": "K5",
    "direction": "person",
    "family": "mask",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 1018,
      "text": "ゲン「向こうにはばあさんがいるかもしれねえ。いないかもしれねえ。どっちにしても、もうちょっとだけ、ここで将棋が指したくなったんだ」",
      "source": "R05 CSV 16",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ゲンさんの決心",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D4-E1-C1/c": {
    "key": "SC-D4-E1-C1/c",
    "scene": "SC-D4-E1",
    "choiceId": "SC-D4-E1-C1",
    "optionId": "c",
    "label": "黙って見ている",
    "sourceLine": 1008,
    "place": "面屋",
    "subject": "面屋",
    "action": "面屋で、カオさんがゲンさんの面を彫るのを、黙って見ていました。",
    "headline": "面を彫る手元を、黙って見ていた",
    "utterance": null,
    "axis": "K5",
    "direction": "quiet",
    "family": "mask",
    "quietKind": "observe",
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 1021,
      "text": "のみの音だけがする。",
      "source": "R08 GPT原文補足",
      "use": true,
      "reason": "実表示照合前",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 1021,
      "text": "のみの音だけがする。",
      "source": "R08 GPT原文補足",
      "use": true,
      "reason": "実表示照合前",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "面を彫る手元",
    "authorNote": "",
    "reactionProse": "のみの音だけがしていました。"
  },
  "SC-D4-N2-C1/a": {
    "key": "SC-D4-N2-C1/a",
    "scene": "SC-D4-N2",
    "choiceId": "SC-D4-N2-C1",
    "optionId": "a",
    "label": "「店を出します」",
    "sourceLine": 1092,
    "place": "宿",
    "subject": "祭り",
    "action": "祭りに、自分の店を出すと決めました。",
    "headline": "",
    "utterance": null,
    "axis": "K3",
    "direction": "decide_shop",
    "family": "festival",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "祭りの店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D4-N2-C1/b": {
    "key": "SC-D4-N2-C1/b",
    "scene": "SC-D4-N2",
    "choiceId": "SC-D4-N2-C1",
    "optionId": "b",
    "label": "「手伝いにします」",
    "sourceLine": 1092,
    "place": "宿",
    "subject": "祭り",
    "action": "祭りでは、人の店を手伝うと決めました。",
    "headline": "",
    "utterance": null,
    "axis": "K3",
    "direction": "decide_help",
    "family": "festival",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "祭りの店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D4-N2-C1/c": {
    "key": "SC-D4-N2-C1/c",
    "scene": "SC-D4-N2",
    "choiceId": "SC-D4-N2-C1",
    "optionId": "c",
    "label": "「見物にします」",
    "sourceLine": 1092,
    "place": "宿",
    "subject": "祭り",
    "action": "祭りは、見物にすると決めました。",
    "headline": "",
    "utterance": null,
    "axis": "K3",
    "direction": "decide_watch",
    "family": "festival",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "祭りの店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D4-N2-C2/a": {
    "key": "SC-D4-N2-C2/a",
    "scene": "SC-D4-N2",
    "choiceId": "SC-D4-N2-C2",
    "optionId": "a",
    "label": "弟子入りした店の真似をする（弟子入りした店ごとに出る。例：天気くじ／三番目屋／退屈な時間の質札／落とし物すくい）",
    "sourceLine": 1100,
    "place": "宿",
    "subject": "宿",
    "action": "祭りの屋台を、弟子入りした店にならった屋台にしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D4-N2",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "祭りの屋台",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D4-N2-C2/b": {
    "key": "SC-D4-N2-C2/b",
    "scene": "SC-D4-N2",
    "choiceId": "SC-D4-N2-C2",
    "optionId": "b",
    "label": "遊びの屋台（輪投げ、くじ、当てもの）",
    "sourceLine": 1100,
    "place": "宿",
    "subject": "宿",
    "action": "祭りの屋台を、遊びの屋台にしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D4-N2",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "祭りの屋台",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D4-N2-C2/c": {
    "key": "SC-D4-N2-C2/c",
    "scene": "SC-D4-N2",
    "choiceId": "SC-D4-N2-C2",
    "optionId": "c",
    "label": "食べ物の屋台",
    "sourceLine": 1100,
    "place": "宿",
    "subject": "宿",
    "action": "祭りの屋台を、食べ物の屋台にしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D4-N2",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "祭りの屋台",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D4-N2-C2/d": {
    "key": "SC-D4-N2-C2/d",
    "scene": "SC-D4-N2",
    "choiceId": "SC-D4-N2-C2",
    "optionId": "d",
    "label": "話を聞く屋台（座布団を二枚置くだけ）",
    "sourceLine": 1100,
    "place": "宿",
    "subject": "宿",
    "action": "祭りの屋台を、座布団を二枚置いて話を聞く屋台にしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D4-N2",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "祭りの屋台",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D4-N2-C2/e": {
    "key": "SC-D4-N2-C2/e",
    "scene": "SC-D4-N2",
    "choiceId": "SC-D4-N2-C2",
    "optionId": "e",
    "label": "作ったものを並べる屋台",
    "sourceLine": 1100,
    "place": "宿",
    "subject": "宿",
    "action": "祭りの屋台を、作ったものを並べる屋台にしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D4-N2",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "祭りの屋台",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D4-N2-C2/f": {
    "key": "SC-D4-N2-C2/f",
    "scene": "SC-D4-N2",
    "choiceId": "SC-D4-N2-C2",
    "optionId": "f",
    "label": "何もない屋台（縁台に座っているだけ）",
    "sourceLine": 1100,
    "place": "宿",
    "subject": "宿",
    "action": "祭りの屋台を、縁台に座っているだけの、何もない屋台にしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D4-N2",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "祭りの屋台",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D4-N2-C2/g": {
    "key": "SC-D4-N2-C2/g",
    "scene": "SC-D4-N2",
    "choiceId": "SC-D4-N2-C2",
    "optionId": "g",
    "label": "「やっぱり、手伝いにします」／「やっぱり、見物にします」",
    "sourceLine": 1100,
    "place": "宿",
    "subject": "宿",
    "action": "屋台の中身を考えたあとで、店を出すのをやめました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D4-N2",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "祭りの店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-E1-C1/a": {
    "key": "SC-D5-E1-C1/a",
    "scene": "SC-D5-E1",
    "choiceId": "SC-D5-E1-C1",
    "optionId": "a",
    "label": "ゲンと将棋を指す（ミニゲーム候補：03の3-10）",
    "sourceLine": 1218,
    "place": "祭りの横丁",
    "subject": "祭りの横丁",
    "action": "祭りの横丁で、ゲンさんと将棋を指しました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D5-E1",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-E1-C1/b": {
    "key": "SC-D5-E1-C1/b",
    "scene": "SC-D5-E1",
    "choiceId": "SC-D5-E1-C1",
    "optionId": "b",
    "label": "屋台を見て回る",
    "sourceLine": 1218,
    "place": "祭りの横丁",
    "subject": "祭りの横丁",
    "action": "祭りの屋台を、見て回りました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D5-E1",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-E1-C1/c": {
    "key": "SC-D5-E1-C1/c",
    "scene": "SC-D5-E1",
    "choiceId": "SC-D5-E1-C1",
    "optionId": "c",
    "label": "横丁の端で、祭りを眺める",
    "sourceLine": 1218,
    "place": "祭りの横丁",
    "subject": "祭りの横丁",
    "action": "横丁の端に立って、祭りを眺めていました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D5-E1",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-E2-C1/a": {
    "key": "SC-D5-E2-C1/a",
    "scene": "SC-D5-E2",
    "choiceId": "SC-D5-E2-C1",
    "optionId": "a",
    "label": "呼び込みをする",
    "sourceLine": 1257,
    "place": "祭りの自分の店",
    "subject": "祭り",
    "action": "自分の店の前で、通る人に呼び込みをしました。",
    "headline": "自分の店で、呼び込みをした",
    "utterance": null,
    "axis": "K3",
    "direction": "call",
    "family": "festival",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "自分の店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-E2-C1/b": {
    "key": "SC-D5-E2-C1/b",
    "scene": "SC-D5-E2",
    "choiceId": "SC-D5-E2-C1",
    "optionId": "b",
    "label": "来た客と話す",
    "sourceLine": 1257,
    "place": "祭りの自分の店",
    "subject": "祭り",
    "action": "自分の店で、来た客と話しました。",
    "headline": "",
    "utterance": null,
    "axis": "K3",
    "direction": "talk",
    "family": "festival",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "自分の店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-E2-C1/c": {
    "key": "SC-D5-E2-C1/c",
    "scene": "SC-D5-E2",
    "choiceId": "SC-D5-E2-C1",
    "optionId": "c",
    "label": "黙って店番をする",
    "sourceLine": 1257,
    "place": "祭りの自分の店",
    "subject": "祭り",
    "action": "自分の店で、黙って店番をしていました。",
    "headline": "",
    "utterance": null,
    "axis": "K3",
    "direction": "stay",
    "family": "festival",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "自分の店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-E2-C1/d": {
    "key": "SC-D5-E2-C1/d",
    "scene": "SC-D5-E2",
    "choiceId": "SC-D5-E2-C1",
    "optionId": "d",
    "label": "店を閉めて、祭りを見に行く",
    "sourceLine": 1257,
    "place": "祭りの自分の店",
    "subject": "祭り",
    "action": "自分の店を閉めて、祭りを見に行きました。",
    "headline": "",
    "utterance": null,
    "axis": "K3",
    "direction": "close",
    "family": "festival",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "自分の店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-E2-C2/a": {
    "key": "SC-D5-E2-C2/a",
    "scene": "SC-D5-E2",
    "choiceId": "SC-D5-E2-C2",
    "optionId": "a",
    "label": "「楽しいです」",
    "sourceLine": 1272,
    "place": "祭りの自分の店",
    "subject": "ゲン",
    "action": "店のことを聞かれて、「楽しいです」と答えました。",
    "headline": "",
    "utterance": "楽しいです",
    "axis": null,
    "direction": null,
    "family": "SC-D5-E2",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 1277,
      "text": "ゲン「だろ？ 自分の店ってのは、いいもんだ」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 1277,
      "text": "ゲン「だろ？ 自分の店ってのは、いいもんだ」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "自分の店",
    "authorNote": "",
    "reactionProse": "ゲンさんは「だろ？ 自分の店ってのは、いいもんだ」と答えました。"
  },
  "SC-D5-E2-C2/b": {
    "key": "SC-D5-E2-C2/b",
    "scene": "SC-D5-E2",
    "choiceId": "SC-D5-E2-C2",
    "optionId": "b",
    "label": "「疲れました」",
    "sourceLine": 1272,
    "place": "祭りの自分の店",
    "subject": "ゲン",
    "action": "店のことを聞かれて、「疲れました」と答えました。",
    "headline": "",
    "utterance": "疲れました",
    "axis": null,
    "direction": null,
    "family": "SC-D5-E2",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 1278,
      "text": "ゲン「だろ？ 自分の店ってのは、疲れるもんだ」",
      "source": "GPT追加",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "自分の店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-E2-C2/c": {
    "key": "SC-D5-E2-C2/c",
    "scene": "SC-D5-E2",
    "choiceId": "SC-D5-E2-C2",
    "optionId": "c",
    "label": "「よく分かりません」",
    "sourceLine": 1272,
    "place": "祭りの自分の店",
    "subject": "ゲン",
    "action": "店のことを聞かれて、「よく分かりません」と答えました。",
    "headline": "",
    "utterance": "よく分かりません",
    "axis": null,
    "direction": null,
    "family": "SC-D5-E2",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 1279,
      "text": "ゲン「だろ？ わしも、まだ分からねえ」",
      "source": "GPT追加",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 0,
    "object": "自分の店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-01-C1/a": {
    "key": "SC-FS-01-C1/a",
    "scene": "SC-FS-01",
    "choiceId": "SC-FS-01-C1",
    "optionId": "a",
    "label": "追いかける",
    "sourceLine": 1303,
    "place": "祭りの自分の店",
    "subject": "祭り",
    "action": "売り物をくわえて逃げた猫を、店を空けて追いかけました。",
    "headline": "",
    "utterance": null,
    "axis": "K3",
    "direction": "chase",
    "family": "festival",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "自分の店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-01-C1/b": {
    "key": "SC-FS-01-C1/b",
    "scene": "SC-FS-01",
    "choiceId": "SC-FS-01-C1",
    "optionId": "b",
    "label": "放っておく",
    "sourceLine": 1303,
    "place": "祭りの自分の店",
    "subject": "祭り",
    "action": "売り物をくわえて逃げた猫を追わず、店に残りました。",
    "headline": "",
    "utterance": null,
    "axis": "K3",
    "direction": "stay",
    "family": "festival",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 1309,
      "text": "しばらくして、猫が戻ってきた。のれんの代わりに、焼き魚を一匹くわえていた。",
      "source": "R05 CSV 18",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "自分の店",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-01-C1/c": {
    "key": "SC-FS-01-C1/c",
    "scene": "SC-FS-01",
    "choiceId": "SC-FS-01-C1",
    "optionId": "c",
    "label": "通りかかった客に「店番、お願いします！」と頼んで追いかける",
    "sourceLine": 1303,
    "place": "祭りの自分の店",
    "subject": "祭り",
    "action": "通りかかった客に「店番、お願いします！」と頼んで、猫を追いかけました。",
    "headline": "人に店番を託して、猫を追った",
    "utterance": "店番、お願いします！",
    "axis": "K3",
    "direction": "handoff",
    "family": "festival",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 1346,
      "text": "走って戻ると、縁台が、別の店になっていた。",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 1346,
      "text": "走って戻ると、縁台が、別の店になっていた。",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "自分の店",
    "authorNote": "",
    "reactionProse": "戻ると、縁台は別の店になっていました。"
  },
  "SC-FS-02-C1/a": {
    "key": "SC-FS-02-C1/a",
    "scene": "SC-FS-02",
    "choiceId": "SC-FS-02-C1",
    "optionId": "a",
    "label": "何も書いていない鍋から、四番目をよそってみる",
    "sourceLine": 1384,
    "place": "祭りの手伝い",
    "subject": "祭りの客",
    "action": "四番目の料理を頼む客に、何も書いていない鍋からよそってみました。",
    "headline": "",
    "utterance": null,
    "axis": "K2",
    "direction": "fulfill",
    "family": "festivalmeal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "客の注文",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-02-C1/b": {
    "key": "SC-FS-02-C1/b",
    "scene": "SC-FS-02",
    "choiceId": "SC-FS-02-C1",
    "optionId": "b",
    "label": "「四番目はありません」と正直に言う",
    "sourceLine": 1384,
    "place": "祭りの手伝い",
    "subject": "祭りの客",
    "action": "四番目の料理を頼む客に、「四番目はありません」と伝えました。",
    "headline": "",
    "utterance": "四番目はありません",
    "axis": "K2",
    "direction": "inform",
    "family": "festivalmeal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "客の注文",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-02-C1/c": {
    "key": "SC-FS-02-C1/c",
    "scene": "SC-FS-02",
    "choiceId": "SC-FS-02-C1",
    "optionId": "c",
    "label": "「三番目を、少しだけ冷ましたものなら」と工夫する",
    "sourceLine": 1384,
    "place": "祭りの手伝い",
    "subject": "祭りの客",
    "action": "二番目屋を手伝っていて、四番目を頼む客に、「三番目を、少しだけ冷ましたものなら」と別の形を出しました。",
    "headline": "客の注文に別の案を出した",
    "utterance": "三番目を、少しだけ冷ましたものなら",
    "axis": "K2",
    "direction": "suggest",
    "family": "festivalmeal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "客の注文",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-02-C1/d": {
    "key": "SC-FS-02-C1/d",
    "scene": "SC-FS-02",
    "choiceId": "SC-FS-02-C1",
    "optionId": "d",
    "label": "「店主が戻るまで、お待ちください」と言う",
    "sourceLine": 1384,
    "place": "祭りの手伝い",
    "subject": "祭りの客",
    "action": "二番目屋を手伝っていて、四番目を頼む客に、「店主が戻るまで、お待ちください」と言いました。",
    "headline": "",
    "utterance": "店主が戻るまで、お待ちください",
    "axis": "K2",
    "direction": "delegate",
    "family": "festivalmeal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "客の注文",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-02-C2/a": {
    "key": "SC-FS-02-C2/a",
    "scene": "SC-FS-02",
    "choiceId": "SC-FS-02-C2",
    "optionId": "a",
    "label": "晴れと書く",
    "sourceLine": 1410,
    "place": "祭りの手伝い",
    "subject": "祭りの手伝い",
    "action": "天気屋のくじに、一枚「晴れ」と書きました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-FS-02",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-02-C2/b": {
    "key": "SC-FS-02-C2/b",
    "scene": "SC-FS-02",
    "choiceId": "SC-FS-02-C2",
    "optionId": "b",
    "label": "雨と書く",
    "sourceLine": 1410,
    "place": "祭りの手伝い",
    "subject": "祭りの手伝い",
    "action": "天気屋のくじに、一枚「雨」と書きました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-FS-02",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-02-C2/c": {
    "key": "SC-FS-02-C2/c",
    "scene": "SC-FS-02",
    "choiceId": "SC-FS-02-C2",
    "optionId": "c",
    "label": "白紙のまま入れる",
    "sourceLine": 1410,
    "place": "祭りの手伝い",
    "subject": "祭りの手伝い",
    "action": "天気屋のくじを、一枚白紙のまま入れました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-FS-02",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-03-C1/a": {
    "key": "SC-FS-03-C1/a",
    "scene": "SC-FS-03",
    "choiceId": "SC-FS-03-C1",
    "optionId": "a",
    "label": "すぐに返す",
    "sourceLine": 1450,
    "place": "祭りの写真屋",
    "subject": "ウツシ",
    "action": "ウツシさんが落としたレンズを、「返していただけますか」と頼まれて、すぐに返しました。",
    "headline": "",
    "utterance": null,
    "axis": "OBS",
    "direction": "returnLens",
    "family": "lensReturn",
    "quietKind": null,
    "pressure": "along",
    "induced": false,
    "reaction": {
      "line": 1457,
      "text": "ウツシ「ありがとうございます。これで、また、あなたが見ているものが撮れます」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 1457,
      "text": "ウツシ「ありがとうございます。これで、また、あなたが見ているものが撮れます」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ウツシさんのレンズ",
    "authorNote": "依頼に沿う",
    "reactionProse": "ウツシさんは「ありがとうございます。これで、また、あなたが見ているものが撮れます」と言いました。"
  },
  "SC-FS-03-C1/b": {
    "key": "SC-FS-03-C1/b",
    "scene": "SC-FS-03",
    "choiceId": "SC-FS-03-C1",
    "optionId": "b",
    "label": "返す前に、レンズ越しに祭りを見てみる",
    "sourceLine": 1450,
    "place": "祭りの写真屋",
    "subject": "ウツシ",
    "action": "ウツシさんが落としたレンズを返す前に、それを通して祭りを見ました。",
    "headline": "",
    "utterance": null,
    "axis": "K5",
    "direction": "scene",
    "family": "lens",
    "quietKind": null,
    "pressure": "mixed",
    "induced": false,
    "reaction": {
      "line": 1462,
      "text": "ウツシ「……でしょう？ 私には、町がずっとそう見えているんです。だから、撮らずにいられない」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 1462,
      "text": "ウツシ「……でしょう？ 私には、町がずっとそう見えているんです。だから、撮らずにいられない」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ウツシさんのレンズ",
    "authorNote": "",
    "reactionProse": "ウツシさんは「……でしょう？ 私には、町がずっとそう見えているんです。だから、撮らずにいられない」と答えました。"
  },
  "SC-FS-03-C1/c": {
    "key": "SC-FS-03-C1/c",
    "scene": "SC-FS-03",
    "choiceId": "SC-FS-03-C1",
    "optionId": "c",
    "label": "返す前に、レンズ越しにウツシを見てみる",
    "sourceLine": 1450,
    "place": "祭りの写真屋",
    "subject": "ウツシ",
    "action": "ウツシさんが落としたレンズを返す前に、それを通してウツシさんを見ようとしました。",
    "headline": "レンズ越しに撮る人自身を見ようとした",
    "utterance": null,
    "axis": "K5",
    "direction": "person",
    "family": "lens",
    "quietKind": null,
    "pressure": "mixed",
    "induced": false,
    "reaction": {
      "line": 1486,
      "text": "ウツシ「そのレンズには、覗いた人が見ているものが写ります。私を見ようとすると、私を見ている、あなたが写るんです」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 1486,
      "text": "ウツシ「そのレンズには、覗いた人が見ているものが写ります。私を見ようとすると、私を見ている、あなたが写るんです」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "ウツシさんのレンズ",
    "authorNote": "",
    "reactionProse": "ウツシさんは「そのレンズには、覗いた人が見ているものが写ります。私を見ようとすると、私を見ている、あなたが写るんです」と答えました。"
  },
  "SC-FS-03-C1/d": {
    "key": "SC-FS-03-C1/d",
    "scene": "SC-FS-03",
    "choiceId": "SC-FS-03-C1",
    "optionId": "d",
    "label": "「レンズがなくても、撮れるんじゃないですか」と聞く",
    "sourceLine": 1450,
    "place": "祭りの写真屋",
    "subject": "ウツシ",
    "action": "ウツシさんに、「レンズがなくても、撮れるんじゃないですか」と尋ねました。",
    "headline": "",
    "utterance": "レンズがなくても、撮れるんじゃないですか",
    "axis": "K5",
    "direction": "mechanism",
    "family": "lens",
    "quietKind": null,
    "pressure": "mixed",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ウツシさんのレンズ",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-03-C2/a": {
    "key": "SC-FS-03-C2/a",
    "scene": "SC-FS-03",
    "choiceId": "SC-FS-03-C2",
    "optionId": "a",
    "label": "「思っていたのと、違いました」",
    "sourceLine": 1490,
    "place": "祭りの写真屋",
    "subject": "ウツシ",
    "action": "レンズに映ったものについて、「思っていたのと、違いました」と答えました。",
    "headline": "",
    "utterance": "思っていたのと、違いました",
    "axis": null,
    "direction": null,
    "family": "SC-FS-03",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "レンズに映ったもの",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-03-C2/b": {
    "key": "SC-FS-03-C2/b",
    "scene": "SC-FS-03",
    "choiceId": "SC-FS-03-C2",
    "optionId": "b",
    "label": "「いつもどおりでした」",
    "sourceLine": 1490,
    "place": "祭りの写真屋",
    "subject": "ウツシ",
    "action": "レンズに映ったものについて、「いつもどおりでした」と答えました。",
    "headline": "",
    "utterance": "いつもどおりでした",
    "axis": null,
    "direction": null,
    "family": "SC-FS-03",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "レンズに映ったもの",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-03-C2/c": {
    "key": "SC-FS-03-C2/c",
    "scene": "SC-FS-03",
    "choiceId": "SC-FS-03-C2",
    "optionId": "c",
    "label": "「よく、分かりませんでした」",
    "sourceLine": 1490,
    "place": "祭りの写真屋",
    "subject": "ウツシ",
    "action": "レンズに映ったものについて、「よく、分かりませんでした」と答えました。",
    "headline": "",
    "utterance": "よく、分かりませんでした",
    "axis": null,
    "direction": null,
    "family": "SC-FS-03",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "レンズに映ったもの",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-04-C1/a": {
    "key": "SC-FS-04-C1/a",
    "scene": "SC-FS-04",
    "choiceId": "SC-FS-04-C1",
    "optionId": "a",
    "label": "猫の形",
    "sourceLine": 1524,
    "place": "花火の打ち上げ場",
    "subject": "花火の打ち上げ場",
    "action": "晴町の花火師を手伝って、最後の一発を猫の形にしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-FS-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "最後の花火",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-04-C1/b": {
    "key": "SC-FS-04-C1/b",
    "scene": "SC-FS-04",
    "choiceId": "SC-FS-04-C1",
    "optionId": "b",
    "label": "ネギの形",
    "sourceLine": 1524,
    "place": "花火の打ち上げ場",
    "subject": "花火の打ち上げ場",
    "action": "晴町の花火師を手伝って、最後の一発をネギの形にしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-FS-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "最後の花火",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-04-C1/c": {
    "key": "SC-FS-04-C1/c",
    "scene": "SC-FS-04",
    "choiceId": "SC-FS-04-C1",
    "optionId": "c",
    "label": "大きな丸",
    "sourceLine": 1524,
    "place": "花火の打ち上げ場",
    "subject": "花火の打ち上げ場",
    "action": "晴町の花火師を手伝って、最後の一発を大きな丸にしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-FS-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "最後の花火",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-04-C1/d": {
    "key": "SC-FS-04-C1/d",
    "scene": "SC-FS-04",
    "choiceId": "SC-FS-04-C1",
    "optionId": "d",
    "label": "自分の名前の字",
    "sourceLine": 1524,
    "place": "花火の打ち上げ場",
    "subject": "花火の打ち上げ場",
    "action": "晴町の花火師を手伝って、最後の一発を自分の名前の字にしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-FS-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "最後の花火",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-04-C1/e": {
    "key": "SC-FS-04-C1/e",
    "scene": "SC-FS-04",
    "choiceId": "SC-FS-04-C1",
    "optionId": "e",
    "label": "「花火師さんにお任せします」",
    "sourceLine": 1524,
    "place": "花火の打ち上げ場",
    "subject": "花火の打ち上げ場",
    "action": "晴町の花火師を手伝って、最後の一発の形は花火師に任せました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-FS-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "最後の花火",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-FS-04-C1/f": {
    "key": "SC-FS-04-C1/f",
    "scene": "SC-FS-04",
    "choiceId": "SC-FS-04-C1",
    "optionId": "f",
    "label": "断って、土手で見る（v3.7で追加）",
    "sourceLine": 1524,
    "place": "花火の打ち上げ場",
    "subject": "花火の打ち上げ場",
    "action": "晴町の花火師に誘われましたが、手伝いは断って、土手で見ることにしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-FS-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "最後の花火",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-E3-C1/a": {
    "key": "SC-D5-E3-C1/a",
    "scene": "SC-D5-E3",
    "choiceId": "SC-D5-E3-C1",
    "optionId": "a",
    "label": "見る",
    "sourceLine": 1580,
    "place": "回り灯籠",
    "subject": "回り灯籠",
    "action": "回り灯籠の店で「見ていくかい」と言われて、灯籠を見ることにしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D5-E3",
    "quietKind": null,
    "pressure": "mixed",
    "induced": true,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "回り灯籠",
    "authorNote": "誘いと内容誘因。単独では見出しにしない",
    "reactionProse": null
  },
  "SC-D5-E3-C1/b": {
    "key": "SC-D5-E3-C1/b",
    "scene": "SC-D5-E3",
    "choiceId": "SC-D5-E3-C1",
    "optionId": "b",
    "label": "見ない",
    "sourceLine": 1580,
    "place": "回り灯籠",
    "subject": "回り灯籠",
    "action": "回り灯籠の店で「見ていくかい」と言われましたが、見ないことにしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D5-E3",
    "quietKind": null,
    "pressure": "mixed",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "回り灯籠",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-E3-C2/a": {
    "key": "SC-D5-E3-C2/a",
    "scene": "SC-D5-E3",
    "choiceId": "SC-D5-E3-C2",
    "optionId": "a",
    "label": "最後まで見る",
    "sourceLine": 1604,
    "place": "回り灯籠",
    "subject": "回り灯籠",
    "action": "回り灯籠に映る影絵を、最後まで見ました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D5-E3",
    "quietKind": null,
    "pressure": "mixed",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "回り灯籠",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-E3-C2/b": {
    "key": "SC-D5-E3-C2/b",
    "scene": "SC-D5-E3",
    "choiceId": "SC-D5-E3-C2",
    "optionId": "b",
    "label": "途中で目をそらす",
    "sourceLine": 1604,
    "place": "回り灯籠",
    "subject": "回り灯籠",
    "action": "回り灯籠に映る影絵から、途中で目をそらしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D5-E3",
    "quietKind": null,
    "pressure": "mixed",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "回り灯籠",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-N-C1/a": {
    "key": "SC-D5-N-C1/a",
    "scene": "SC-D5-N",
    "choiceId": "SC-D5-N-C1",
    "optionId": "a",
    "label": "手を振り返す",
    "sourceLine": 1720,
    "place": "土手",
    "subject": "土手",
    "action": "川を渡っていく人に、手を振り返しました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D5-N",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D5-N-C1/b": {
    "key": "SC-D5-N-C1/b",
    "scene": "SC-D5-N",
    "choiceId": "SC-D5-N-C1",
    "optionId": "b",
    "label": "見ている",
    "sourceLine": 1720,
    "place": "土手",
    "subject": "土手",
    "action": "川を渡っていく人を、黙って見ていました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D5-N",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D6-M-C1/a": {
    "key": "SC-D6-M-C1/a",
    "scene": "SC-D6-M",
    "choiceId": "SC-D6-M-C1",
    "optionId": "a",
    "label": "地図を受け取る",
    "sourceLine": 1813,
    "place": "宿",
    "subject": "ミオ",
    "action": "発つ朝のミオから、描きかけの地図を受け取りました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D6-M",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ミオの地図",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D6-M-C1/b": {
    "key": "SC-D6-M-C1/b",
    "scene": "SC-D6-M",
    "choiceId": "SC-D6-M-C1",
    "optionId": "b",
    "label": "「ミオが持っていったほうがいい」と言う",
    "sourceLine": 1813,
    "place": "宿",
    "subject": "ミオ",
    "action": "ミオに「ミオが持っていったほうがいい」と伝えました。",
    "headline": "地図を相手に持っていくよう勧めた",
    "utterance": "ミオが持っていったほうがいい",
    "axis": null,
    "direction": null,
    "family": "SC-D6-M",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "ミオの地図",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D6-N-C1/a": {
    "key": "SC-D6-N-C1/a",
    "scene": "SC-D6-N",
    "choiceId": "SC-D6-N-C1",
    "optionId": "a",
    "label": "タナベの話に加わる",
    "sourceLine": 1888,
    "place": "宿",
    "subject": "新しい客",
    "action": "最後の晩の座敷で、タナベさんと新しい客の話に加わりました。",
    "headline": "",
    "utterance": null,
    "axis": "K4",
    "direction": "group",
    "family": "group6",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D6-N-C1/b": {
    "key": "SC-D6-N-C1/b",
    "scene": "SC-D6-N",
    "choiceId": "SC-D6-N-C1",
    "optionId": "b",
    "label": "縁側へ出る",
    "sourceLine": 1888,
    "place": "宿",
    "subject": "新しい客",
    "action": "最後の晩、座敷の話に加わらず、先に縁側へ出ました。",
    "headline": "",
    "utterance": null,
    "axis": "K4",
    "direction": "leave",
    "family": "group6",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "一人になる選択ではない（縁側で女将に会う）",
    "reactionProse": null
  },
  "SC-D6-N-C2/a": {
    "key": "SC-D6-N-C2/a",
    "scene": "SC-D6-N",
    "choiceId": "SC-D6-N-C2",
    "optionId": "a",
    "label": "「行ってみないと分からないそうです」",
    "sourceLine": 1894,
    "place": "宿",
    "subject": "新しい客",
    "action": "「七日目には、何があるんですか」と尋ねる新しい客に、「行ってみないと分からないそうです」と伝えました。",
    "headline": "",
    "utterance": "行ってみないと分からないそうです",
    "axis": "K2",
    "direction": "inform",
    "family": "guest",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 1895,
      "text": "新しい客は少しほっとした顔をする",
      "source": "R05 CSV 32",
      "use": false,
      "reason": "原稿の共通反応は現行UIのpick後に表示処理なし",
      "displayVerified": false,
      "verification": "表示差異"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "新しい客の問い",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D6-N-C2/b": {
    "key": "SC-D6-N-C2/b",
    "scene": "SC-D6-N",
    "choiceId": "SC-D6-N-C2",
    "optionId": "b",
    "label": "「ご自由に、だそうです」",
    "sourceLine": 1894,
    "place": "宿",
    "subject": "新しい客",
    "action": "「七日目には、何があるんですか」と尋ねる新しい客に、「ご自由に、だそうです」と伝えました。",
    "headline": "",
    "utterance": "ご自由に、だそうです",
    "axis": "K2",
    "direction": "inform",
    "family": "guest",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 1895,
      "text": "新しい客は少しほっとした顔をする",
      "source": "R05 CSV 32",
      "use": false,
      "reason": "原稿の共通反応は現行UIのpick後に表示処理なし",
      "displayVerified": false,
      "verification": "表示差異"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "新しい客の問い",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D6-N-C2/c": {
    "key": "SC-D6-N-C2/c",
    "scene": "SC-D6-N",
    "choiceId": "SC-D6-N-C2",
    "optionId": "c",
    "label": "「まずは晩ごはんを食べるといいですよ」",
    "sourceLine": 1894,
    "place": "宿",
    "subject": "新しい客",
    "action": "「七日目には、何があるんですか」と尋ねる新しい客に、「まずは晩ごはんを食べるといいですよ」と勧めました。",
    "headline": "来たばかりの人に、まず晩ごはんを勧めた",
    "utterance": "まずは晩ごはんを食べるといいですよ",
    "axis": "K2",
    "direction": "care",
    "family": "guest",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 1895,
      "text": "新しい客は少しほっとした顔をする",
      "source": "R05 CSV 32",
      "use": false,
      "reason": "原稿の共通反応は現行UIのpick後に表示処理なし",
      "displayVerified": false,
      "verification": "表示差異"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "新しい客の問い",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D6-N-C3/a": {
    "key": "SC-D6-N-C3/a",
    "scene": "SC-D6-N",
    "choiceId": "SC-D6-N-C3",
    "optionId": "a",
    "label": "隣に座る",
    "sourceLine": 1902,
    "place": "宿の縁側",
    "subject": "女将",
    "action": "縁側で女将に「座んな」と言われ、隣に座りました。",
    "headline": "",
    "utterance": null,
    "axis": "K4",
    "direction": "near",
    "family": "inn6",
    "quietKind": null,
    "pressure": "along",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "女将の誘い",
    "authorNote": "誘いに沿う",
    "reactionProse": null
  },
  "SC-D6-N-C3/b": {
    "key": "SC-D6-N-C3/b",
    "scene": "SC-D6-N",
    "choiceId": "SC-D6-N-C3",
    "optionId": "b",
    "label": "立ったまま空を見る",
    "sourceLine": 1902,
    "place": "宿の縁側",
    "subject": "女将",
    "action": "縁側で女将に「座んな」と言われても、立ったまま空を見ていました。",
    "headline": "「座んな」と言われても、立ったまま空を見た",
    "utterance": null,
    "axis": "K4",
    "direction": "stand",
    "family": "inn6",
    "quietKind": null,
    "pressure": "against",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "女将の誘い",
    "authorNote": "誘いに逆らう",
    "reactionProse": null
  },
  "SC-D6-N-C4/a": {
    "key": "SC-D6-N-C4/a",
    "scene": "SC-D6-N",
    "choiceId": "SC-D6-N-C4",
    "optionId": "a",
    "label": "「また、やりたいです」",
    "sourceLine": 1910,
    "place": "宿",
    "subject": "女将",
    "action": "女将に店主の一晩のことを聞かれて、「また、やりたいです」と答えました。",
    "headline": "",
    "utterance": "また、やりたいです",
    "axis": null,
    "direction": null,
    "family": "SC-D6-N",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 1911,
      "text": "女将「そうかい。……この町には、そう言って残ったのが何人もいるよ。あたしもその一人さ」",
      "source": "R05 CSV 33",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 1911,
      "text": "女将「そうかい。……この町には、そう言って残ったのが何人もいるよ。あたしもその一人さ」",
      "source": "R05 CSV 33",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "店主の一晩",
    "authorNote": "",
    "reactionProse": "女将は「そうかい。……この町には、そう言って残ったのが何人もいるよ。あたしもその一人さ」と答えました。"
  },
  "SC-D6-N-C4/b": {
    "key": "SC-D6-N-C4/b",
    "scene": "SC-D6-N",
    "choiceId": "SC-D6-N-C4",
    "optionId": "b",
    "label": "「一晩で十分です」",
    "sourceLine": 1910,
    "place": "宿",
    "subject": "女将",
    "action": "女将に店主の一晩のことを聞かれて、「一晩で十分です」と答えました。",
    "headline": "",
    "utterance": "一晩で十分です",
    "axis": null,
    "direction": null,
    "family": "SC-D6-N",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 1912,
      "text": "女将「それがいい。一晩で十分なもんを知ってるのは、大したことだよ」",
      "source": "R05 CSV 34",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "店主の一晩",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D6-N-C4/c": {
    "key": "SC-D6-N-C4/c",
    "scene": "SC-D6-N",
    "choiceId": "SC-D6-N-C4",
    "optionId": "c",
    "label": "「よく分かりません」",
    "sourceLine": 1910,
    "place": "宿",
    "subject": "女将",
    "action": "女将に店主の一晩のことを聞かれて、「よく分かりません」と答えました。",
    "headline": "",
    "utterance": "よく分かりません",
    "axis": null,
    "direction": null,
    "family": "SC-D6-N",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "店主の一晩",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D6-N-C5/a": {
    "key": "SC-D6-N-C5/a",
    "scene": "SC-D6-N",
    "choiceId": "SC-D6-N-C5",
    "optionId": "a",
    "label": "「寂しくないんですか」",
    "sourceLine": 1956,
    "place": "宿",
    "subject": "女将",
    "action": "縁側で、女将に「寂しくないんですか」と尋ねました。",
    "headline": "女将に「寂しくないんですか」と尋ねた",
    "utterance": "寂しくないんですか",
    "axis": "K5",
    "direction": "person",
    "family": "innlife",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 1961,
      "text": "女将「寂しいよ。寂しいのも込みで、好きなのさ」",
      "source": "R05 CSV 35",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 1961,
      "text": "女将「寂しいよ。寂しいのも込みで、好きなのさ」",
      "source": "R05 CSV 35",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "女将の気持ち",
    "authorNote": "",
    "reactionProse": "女将は「寂しいよ。寂しいのも込みで、好きなのさ」と答えました。"
  },
  "SC-D6-N-C5/b": {
    "key": "SC-D6-N-C5/b",
    "scene": "SC-D6-N",
    "choiceId": "SC-D6-N-C5",
    "optionId": "b",
    "label": "「女将さんは、渡らないんですか」",
    "sourceLine": 1956,
    "place": "宿",
    "subject": "女将",
    "action": "縁側で、女将に「女将さんは、渡らないんですか」と尋ねました。",
    "headline": "",
    "utterance": "女将さんは、渡らないんですか",
    "axis": "K5",
    "direction": "person",
    "family": "innlife",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 1963,
      "text": "女将「そのうちね。そのうちってのは、便利な言葉だろ」",
      "source": "R05 CSV 36",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "女将の事情",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D6-N-C5/c": {
    "key": "SC-D6-N-C5/c",
    "scene": "SC-D6-N",
    "choiceId": "SC-D6-N-C5",
    "optionId": "c",
    "label": "「お面、似合ってます」",
    "sourceLine": 1956,
    "place": "宿",
    "subject": "女将",
    "action": "縁側で、女将に「お面、似合ってます」と言いました。",
    "headline": "女将に「お面、似合ってます」と言った",
    "utterance": "お面、似合ってます",
    "axis": null,
    "direction": null,
    "family": "SC-D6-N",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 1966,
      "text": "女将「知ってるよ」",
      "source": "R05 CSV 37",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "女将の面",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-IN-01-C1/a": {
    "key": "SC-IN-01-C1/a",
    "scene": "SC-IN-01",
    "choiceId": "SC-IN-01-C1",
    "optionId": "a",
    "label": "紐をほどいて開ける",
    "sourceLine": 2000,
    "place": "宿の開かずの間",
    "subject": "女将",
    "action": "「開けないどくれ」と言われていた部屋の紐を、自分でほどきました。",
    "headline": "",
    "utterance": null,
    "axis": "K1",
    "direction": "cross",
    "family": "room",
    "quietKind": null,
    "pressure": "mixed",
    "induced": true,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "開かずの間",
    "authorNote": "忠告と内容誘因が競合。単独で見出しにしない",
    "reactionProse": null
  },
  "SC-IN-01-C1/b": {
    "key": "SC-IN-01-C1/b",
    "scene": "SC-IN-01",
    "choiceId": "SC-IN-01-C1",
    "optionId": "b",
    "label": "開けない",
    "sourceLine": 2000,
    "place": "宿の開かずの間",
    "subject": "女将",
    "action": "開かずの間の紐には、手をかけずにおきました。",
    "headline": "",
    "utterance": null,
    "axis": "K1",
    "direction": "stop",
    "family": "room",
    "quietKind": null,
    "pressure": "mixed",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "開かずの間",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-IN-01-C2/a": {
    "key": "SC-IN-01-C2/a",
    "scene": "SC-IN-01",
    "choiceId": "SC-IN-01-C2",
    "optionId": "a",
    "label": "「すみません」",
    "sourceLine": 2035,
    "place": "宿の開かずの間",
    "subject": "女将",
    "action": "開かずの間で女将に会って、まず「すみません」と言いました。",
    "headline": "開けたあとで、まず「すみません」と言った",
    "utterance": "すみません",
    "axis": "K1",
    "direction": "apology",
    "family": "room",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2040,
      "text": "女将「いいよ。開けるなって言われたら、開けたくなるもんさ。あたしだって開けるね」",
      "source": "R05 CSV 29",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2040,
      "text": "女将「いいよ。開けるなって言われたら、開けたくなるもんさ。あたしだって開けるね」",
      "source": "R05 CSV 29",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "開かずの間",
    "authorNote": "",
    "reactionProse": "女将は「いいよ。開けるなって言われたら、開けたくなるもんさ。あたしだって開けるね」と答えました。"
  },
  "SC-IN-01-C2/b": {
    "key": "SC-IN-01-C2/b",
    "scene": "SC-IN-01",
    "choiceId": "SC-IN-01-C2",
    "optionId": "b",
    "label": "「きれいですね」",
    "sourceLine": 2035,
    "place": "宿の開かずの間",
    "subject": "女将",
    "action": "開かずの間で、並んだ札を見て「きれいですね」と言いました。",
    "headline": "開かずの間の札を見て「きれいですね」と言った",
    "utterance": "きれいですね",
    "axis": "K1",
    "direction": "appreciate",
    "family": "room",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 2041,
      "text": "女将「だろう？ ……ありがとさん」",
      "source": "R05 CSV 30",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "開かずの間",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-IN-01-C2/c": {
    "key": "SC-IN-01-C2/c",
    "scene": "SC-IN-01",
    "choiceId": "SC-IN-01-C2",
    "optionId": "c",
    "label": "「全部、覚えているんですか」",
    "sourceLine": 2035,
    "place": "宿の開かずの間",
    "subject": "女将",
    "action": "開かずの間で、女将に「全部、覚えているんですか」と尋ねました。",
    "headline": "",
    "utterance": "全部、覚えているんですか",
    "axis": "K1",
    "direction": "ask",
    "family": "room",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 2042,
      "text": "女将「顔はね。名前は、もう忘れちまったのも多い。でも、どんな人だったかは、札を見りゃ思い出す」",
      "source": "R05 CSV 31",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "開かずの間の札",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-01-C1/a": {
    "key": "EP-01-C1/a",
    "scene": "EP-01",
    "choiceId": "EP-01-C1",
    "optionId": "a",
    "label": "もう一度曲がってみる",
    "sourceLine": 2150,
    "place": "迷い路地",
    "subject": "迷い路地",
    "action": "二回曲がると元に戻る路地を、もう一度曲がってみました。",
    "headline": "",
    "utterance": null,
    "axis": "OBS",
    "direction": "try",
    "family": "alley",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "迷い路地",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-01-C1/b": {
    "key": "EP-01-C1/b",
    "scene": "EP-01",
    "choiceId": "EP-01-C1",
    "optionId": "b",
    "label": "引き返す",
    "sourceLine": 2150,
    "place": "迷い路地",
    "subject": "迷い路地",
    "action": "二回曲がると元に戻る路地で、引き返しました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-01",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "迷い路地",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-01-C1/c": {
    "key": "EP-01-C1/c",
    "scene": "EP-01",
    "choiceId": "EP-01-C1",
    "optionId": "c",
    "label": "左に曲がってみる",
    "sourceLine": 2150,
    "place": "迷い路地",
    "subject": "迷い路地",
    "action": "二回曲がると元に戻る路地で、今度は左に曲がってみました。",
    "headline": "",
    "utterance": null,
    "axis": "OBS",
    "direction": "try",
    "family": "alley",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "迷い路地",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-01-C2/a": {
    "key": "EP-01-C2/a",
    "scene": "EP-01",
    "choiceId": "EP-01-C2",
    "optionId": "a",
    "label": "まだ曲がる",
    "sourceLine": 2157,
    "place": "迷い路地",
    "subject": "迷い路地",
    "action": "元に戻ると分かっても、まだ路地を曲がり続けました。",
    "headline": "元に戻ると分かっても、路地を曲がり続けた",
    "utterance": null,
    "axis": "OBS",
    "direction": "try",
    "family": "alley",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "迷い路地",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-01-C2/b": {
    "key": "EP-01-C2/b",
    "scene": "EP-01",
    "choiceId": "EP-01-C2",
    "optionId": "b",
    "label": "やめる",
    "sourceLine": 2157,
    "place": "迷い路地",
    "subject": "迷い路地",
    "action": "路地を曲がり続けるのを、そこでやめました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-01",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "迷い路地",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-02-C1/a": {
    "key": "EP-02-C1/a",
    "scene": "EP-02",
    "choiceId": "EP-02-C1",
    "optionId": "a",
    "label": "一つ買う（二文）",
    "sourceLine": 2194,
    "place": "天気屋",
    "subject": "カワズ",
    "action": "天気屋で、天気の瓶を一つ買って、頭の上にだけ降らせました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-02",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "天気の瓶",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-02-C1/b": {
    "key": "EP-02-C1/b",
    "scene": "EP-02",
    "choiceId": "EP-02-C1",
    "optionId": "b",
    "label": "二つ混ぜてみたいと言う",
    "sourceLine": 2194,
    "place": "天気屋",
    "subject": "天気屋",
    "action": "天気屋のカワズさんに、二つの天気を混ぜてみたいと言いました。",
    "headline": "天気を二つ、混ぜてみたいと言った",
    "utterance": null,
    "axis": "OBS",
    "direction": "try",
    "family": "weather",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2203,
      "text": "カワズ「お、やるかい」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2203,
      "text": "カワズ「お、やるかい」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "天気の瓶",
    "authorNote": "",
    "reactionProse": "カワズさんは「お、やるかい」と言いました。"
  },
  "EP-02-C1/c": {
    "key": "EP-02-C1/c",
    "scene": "EP-02",
    "choiceId": "EP-02-C1",
    "optionId": "c",
    "label": "眺めるだけ",
    "sourceLine": 2194,
    "place": "天気屋",
    "subject": "カワズ",
    "action": "天気屋では、瓶を眺めるだけにしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-02",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "天気の瓶",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-05-C1/a": {
    "key": "SC-AP-05-C1/a",
    "scene": "SC-AP-05",
    "choiceId": "SC-AP-05-C1",
    "optionId": "a",
    "label": "晴れ",
    "sourceLine": 2242,
    "place": "天気屋",
    "subject": "カワズ",
    "action": "「最後に一つだけ詰めるなら」と聞かれて、天気屋の瓶に晴れを詰めました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-05",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "最後の一瓶",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-05-C1/b": {
    "key": "SC-AP-05-C1/b",
    "scene": "SC-AP-05",
    "choiceId": "SC-AP-05-C1",
    "optionId": "b",
    "label": "雨",
    "sourceLine": 2242,
    "place": "天気屋",
    "subject": "カワズ",
    "action": "「最後に一つだけ詰めるなら」と聞かれて、天気屋の瓶に雨を詰めました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-05",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "最後の一瓶",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-05-C1/c": {
    "key": "SC-AP-05-C1/c",
    "scene": "SC-AP-05",
    "choiceId": "SC-AP-05-C1",
    "optionId": "c",
    "label": "雪",
    "sourceLine": 2242,
    "place": "天気屋",
    "subject": "カワズ",
    "action": "「最後に一つだけ詰めるなら」と聞かれて、天気屋の瓶に雪を詰めました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-05",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "最後の一瓶",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-05-C1/d": {
    "key": "SC-AP-05-C1/d",
    "scene": "SC-AP-05",
    "choiceId": "SC-AP-05-C1",
    "optionId": "d",
    "label": "何も詰めない（空の瓶のままにする）",
    "sourceLine": 2242,
    "place": "天気屋",
    "subject": "カワズ",
    "action": "「最後に一つだけ詰めるなら」と聞かれて、瓶を空のままにしました。",
    "headline": "最後の一瓶を、空のままにした",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-05",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "最後の一瓶",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-05-C1/e": {
    "key": "SC-AP-05-C1/e",
    "scene": "SC-AP-05",
    "choiceId": "SC-AP-05-C1",
    "optionId": "e",
    "label": "「分かりません」",
    "sourceLine": 2242,
    "place": "天気屋",
    "subject": "カワズ",
    "action": "「最後に一つだけ詰めるなら」と聞かれて、「分かりません」と答えました。",
    "headline": "",
    "utterance": "分かりません",
    "axis": null,
    "direction": null,
    "family": "SC-AP-05",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "最後の一瓶",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-03-C1/a": {
    "key": "EP-03-C1/a",
    "scene": "EP-03",
    "choiceId": "EP-03-C1",
    "optionId": "a",
    "label": "自分のなくしたものを探す",
    "sourceLine": 2349,
    "place": "失せ物屋",
    "subject": "ワスレ",
    "action": "失せ物屋の棚で、自分のなくしたものを探しました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-03",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2357,
      "text": "ワスレ「分からなくていいんです。見覚えがある気がする、というのは、それだけで十分な持ち物です」",
      "source": "R08 GPT原文補足",
      "use": true,
      "reason": "実表示照合前",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2357,
      "text": "ワスレ「分からなくていいんです。見覚えがある気がする、というのは、それだけで十分な持ち物です」",
      "source": "R08 GPT原文補足",
      "use": true,
      "reason": "実表示照合前",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "なくしもの",
    "authorNote": "",
    "reactionProse": "ワスレさんは「分からなくていいんです。見覚えがある気がする、というのは、それだけで十分な持ち物です」と答えました。"
  },
  "EP-03-C1/b": {
    "key": "EP-03-C1/b",
    "scene": "EP-03",
    "choiceId": "EP-03-C1",
    "optionId": "b",
    "label": "小瓶について聞く",
    "sourceLine": 2349,
    "place": "失せ物屋",
    "subject": "失せ物屋",
    "action": "失せ物屋で、ワスレさんに「言いそびれた一言」の小瓶のことを尋ねました。",
    "headline": "",
    "utterance": null,
    "axis": "K5",
    "direction": "mechanism",
    "family": "bottle",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2360,
      "text": "ワスレ「言えなかったことは、言えなかったときの形のまま、ここに落ちてきます」",
      "source": "R05 CSV 17",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2360,
      "text": "ワスレ「言えなかったことは、言えなかったときの形のまま、ここに落ちてきます」",
      "source": "R05 CSV 17",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "言いそびれた一言の小瓶",
    "authorNote": "",
    "reactionProse": "ワスレさんは「言えなかったことは、言えなかったときの形のまま、ここに落ちてきます」と答えました。"
  },
  "EP-03-C1/c": {
    "key": "EP-03-C1/c",
    "scene": "EP-03",
    "choiceId": "EP-03-C1",
    "optionId": "c",
    "label": "何も買わずに出る",
    "sourceLine": 2349,
    "place": "失せ物屋",
    "subject": "ワスレ",
    "action": "失せ物屋では、何も買わずに店を出ました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-03",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-03-C2/a": {
    "key": "EP-03-C2/a",
    "scene": "EP-03",
    "choiceId": "EP-03-C2",
    "optionId": "a",
    "label": "買う（一文）",
    "sourceLine": 2358,
    "place": "失せ物屋",
    "subject": "ワスレ",
    "action": "見覚えのある気がする品を、一文で買いました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-03",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "なくしもの",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-03-C2/b": {
    "key": "EP-03-C2/b",
    "scene": "EP-03",
    "choiceId": "EP-03-C2",
    "optionId": "b",
    "label": "棚に戻す",
    "sourceLine": 2358,
    "place": "失せ物屋",
    "subject": "ワスレ",
    "action": "見覚えのある気がする品を、買わずに棚へ戻しました。",
    "headline": "見覚えのある品を、棚に戻した",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-03",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "なくしもの",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-02-C1/a": {
    "key": "SC-AP-02-C1/a",
    "scene": "SC-AP-02",
    "choiceId": "SC-AP-02-C1",
    "optionId": "a",
    "label": "渡す",
    "sourceLine": 2392,
    "place": "失せ物屋",
    "subject": "失せ物屋の客",
    "action": "自分に宛てた「言いそびれた一言」を探しに来た女の人に、その瓶を渡しました。",
    "headline": "",
    "utterance": null,
    "axis": "K2",
    "direction": "fulfill",
    "family": "words",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "言いそびれた一言の瓶",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-02-C1/b": {
    "key": "SC-AP-02-C1/b",
    "scene": "SC-AP-02",
    "choiceId": "SC-AP-02-C1",
    "optionId": "b",
    "label": "「聞かないほうがいいかもしれません」と言う",
    "sourceLine": 2392,
    "place": "失せ物屋",
    "subject": "失せ物屋の客",
    "action": "自分に宛てた「言いそびれた一言」を探しに来た女の人に、「聞かないほうがいいかもしれません」と言いました。",
    "headline": "",
    "utterance": "聞かないほうがいいかもしれません",
    "axis": "K2",
    "direction": "suggest",
    "family": "words",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "言いそびれた一言の瓶",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-02-C1/c": {
    "key": "SC-AP-02-C1/c",
    "scene": "SC-AP-02",
    "choiceId": "SC-AP-02-C1",
    "optionId": "c",
    "label": "「自分なら、聞きたいですか？」と自分に問う",
    "sourceLine": 2392,
    "place": "失せ物屋",
    "subject": "失せ物屋の客",
    "action": "一言の瓶を探しに来た女の人を前に、自分なら聞きたいかと考えました。",
    "headline": "",
    "utterance": null,
    "axis": "K2",
    "direction": "self",
    "family": "words",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "言いそびれた一言の瓶",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-02-C1/d": {
    "key": "SC-AP-02-C1/d",
    "scene": "SC-AP-02",
    "choiceId": "SC-AP-02-C1",
    "optionId": "d",
    "label": "客に決めてもらう",
    "sourceLine": 2392,
    "place": "失せ物屋",
    "subject": "失せ物屋の客",
    "action": "その一言の瓶を受け取るかどうか、女の人自身に決めてもらいました。",
    "headline": "",
    "utterance": null,
    "axis": "K2",
    "direction": "defer",
    "family": "words",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2408,
      "text": "女の人は、迷って、迷って、瓶を持ったまま帰っていった。",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2408,
      "text": "女の人は、迷って、迷って、瓶を持ったまま帰っていった。",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "言いそびれた一言の瓶",
    "authorNote": "",
    "reactionProse": "女の人は迷った末、瓶を持ったまま帰っていきました。"
  },
  "SC-AP-02-C2/a": {
    "key": "SC-AP-02-C2/a",
    "scene": "SC-AP-02",
    "choiceId": "SC-AP-02-C2",
    "optionId": "a",
    "label": "札をめくる",
    "sourceLine": 2404,
    "place": "失せ物屋",
    "subject": "失せ物屋",
    "action": "宛名が裏返った、もう一つの瓶の札をめくりました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-02",
    "quietKind": null,
    "pressure": "along",
    "induced": true,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "裏返しの宛名",
    "authorNote": "内容誘因",
    "reactionProse": null
  },
  "SC-AP-02-C2/b": {
    "key": "SC-AP-02-C2/b",
    "scene": "SC-AP-02",
    "choiceId": "SC-AP-02-C2",
    "optionId": "b",
    "label": "めくらない",
    "sourceLine": 2404,
    "place": "失せ物屋",
    "subject": "失せ物屋",
    "action": "宛名が裏返った、もう一つの瓶の札を、めくらずにおきました。",
    "headline": "裏返しの宛名を、めくらずにおいた",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-02",
    "quietKind": null,
    "pressure": "against",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "裏返しの宛名",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-04-C1/a": {
    "key": "EP-04-C1/a",
    "scene": "EP-04",
    "choiceId": "EP-04-C1",
    "optionId": "a",
    "label": "例：「天気屋で、瓶を振った」",
    "sourceLine": 2473,
    "place": "ききみみ堂",
    "subject": "キキ",
    "action": "ききみみ堂のキキさんに、天気屋でのことを話しました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "この町での一日",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-04-C1/b": {
    "key": "EP-04-C1/b",
    "scene": "EP-04",
    "choiceId": "EP-04-C1",
    "optionId": "b",
    "label": "例：「土手で、電波を探す人を手伝った」",
    "sourceLine": 2473,
    "place": "ききみみ堂",
    "subject": "キキ",
    "action": "ききみみ堂のキキさんに、土手で電波探しを手伝ったことを話しました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "この町での一日",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-04-C1/c": {
    "key": "EP-04-C1/c",
    "scene": "EP-04",
    "choiceId": "EP-04-C1",
    "optionId": "c",
    "label": "例：「宿で寝ていた」",
    "sourceLine": 2473,
    "place": "ききみみ堂",
    "subject": "キキ",
    "action": "ききみみ堂のキキさんに、宿で過ごした一日のことを話しました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "この町での一日",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-04-C1/d": {
    "key": "EP-04-C1/d",
    "scene": "EP-04",
    "choiceId": "EP-04-C1",
    "optionId": "d",
    "label": "「話したくない」",
    "sourceLine": 2473,
    "place": "ききみみ堂",
    "subject": "キキ",
    "action": "ききみみ堂で話を求められて、「話したくない」と断りました。",
    "headline": "",
    "utterance": "話したくない",
    "axis": null,
    "direction": null,
    "family": "EP-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "見出しにしない（本人を否定的に要約しやすい）",
    "reactionProse": null
  },
  "EP-04-C2/a": {
    "key": "EP-04-C2/a",
    "scene": "EP-04",
    "choiceId": "EP-04-C2",
    "optionId": "a",
    "label": "面白かった",
    "sourceLine": 2481,
    "place": "ききみみ堂",
    "subject": "キキ",
    "action": "話したあとで、その出来事を「面白かった」と振り返りました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-04-C2/b": {
    "key": "EP-04-C2/b",
    "scene": "EP-04",
    "choiceId": "EP-04-C2",
    "optionId": "b",
    "label": "よく分からなかった",
    "sourceLine": 2481,
    "place": "ききみみ堂",
    "subject": "キキ",
    "action": "話したあとで、その出来事を「よく分からなかった」と振り返りました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-04-C2/c": {
    "key": "EP-04-C2/c",
    "scene": "EP-04",
    "choiceId": "EP-04-C2",
    "optionId": "c",
    "label": "なんとなく落ち着いた",
    "sourceLine": 2481,
    "place": "ききみみ堂",
    "subject": "キキ",
    "action": "話したあとで、その出来事を「なんとなく落ち着いた」と振り返りました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-04-C2/d": {
    "key": "EP-04-C2/d",
    "scene": "EP-04",
    "choiceId": "EP-04-C2",
    "optionId": "d",
    "label": "覚えていない",
    "sourceLine": 2481,
    "place": "ききみみ堂",
    "subject": "キキ",
    "action": "話したあとで、その出来事を「覚えていない」と答えました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-06-C1/a": {
    "key": "SC-AP-06-C1/a",
    "scene": "SC-AP-06",
    "choiceId": "SC-AP-06-C1",
    "optionId": "a",
    "label": "「走り続けていいと思います」",
    "sourceLine": 2519,
    "place": "ききみみ堂",
    "subject": "走る人",
    "action": "止まれずに走り続ける人に、「走り続けていいと思います」と言いました。",
    "headline": "走り続ける人に肯定の言葉を返した",
    "utterance": "走り続けていいと思います",
    "axis": "K2",
    "direction": "affirm",
    "family": "runner",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2526,
      "text": "走る人「……そっか。走ってていいのか」",
      "source": "R05 CSV 19",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2526,
      "text": "走る人「……そっか。走ってていいのか」",
      "source": "R05 CSV 19",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "走る人の迷い",
    "authorNote": "",
    "reactionProse": "走る人は「……そっか。走ってていいのか」と答えました。"
  },
  "SC-AP-06-C1/b": {
    "key": "SC-AP-06-C1/b",
    "scene": "SC-AP-06",
    "choiceId": "SC-AP-06-C1",
    "optionId": "b",
    "label": "「一度、止まってみたらどうですか」",
    "sourceLine": 2519,
    "place": "ききみみ堂",
    "subject": "走る人",
    "action": "止まれずに走り続ける人に、「一度、止まってみたらどうですか」と勧めました。",
    "headline": "走り続ける人に、一度止まってみることを勧めた",
    "utterance": "一度、止まってみたらどうですか",
    "axis": "K2",
    "direction": "suggest",
    "family": "runner",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2527,
      "text": "「……止まった。案外、平気だ」",
      "source": "R05 CSV 20",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2527,
      "text": "「……止まった。案外、平気だ」",
      "source": "R05 CSV 20",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "走る人の迷い",
    "authorNote": "",
    "reactionProse": "走る人は「……止まった。案外、平気だ」と言いました。"
  },
  "SC-AP-06-C1/c": {
    "key": "SC-AP-06-C1/c",
    "scene": "SC-AP-06",
    "choiceId": "SC-AP-06-C1",
    "optionId": "c",
    "label": "黙って聞く",
    "sourceLine": 2519,
    "place": "ききみみ堂",
    "subject": "走る人",
    "action": "止まれずに走り続ける人の話を、黙って聞きました。",
    "headline": "走り続ける人の話を、黙って聞いた",
    "utterance": null,
    "axis": "K2",
    "direction": "listen",
    "family": "runner",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2528,
      "text": "走る人は、しばらく黙っていた。それから、自分で喋りはじめた。",
      "source": "R05 CSV 21",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2528,
      "text": "走る人は、しばらく黙っていた。それから、自分で喋りはじめた。",
      "source": "R05 CSV 21",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "走る人の迷い",
    "authorNote": "",
    "reactionProse": "走る人はしばらく黙ったあと、自分で話しはじめました。"
  },
  "SC-AP-06-C1/d": {
    "key": "SC-AP-06-C1/d",
    "scene": "SC-AP-06",
    "choiceId": "SC-AP-06-C1",
    "optionId": "d",
    "label": "「走るの、楽しいですか」と聞き返す",
    "sourceLine": 2519,
    "place": "ききみみ堂",
    "subject": "走る人",
    "action": "止まれずに走り続ける人に、「走るの、楽しいですか」と聞き返しました。",
    "headline": "走り続ける人に「楽しいですか」と聞き返した",
    "utterance": "走るの、楽しいですか",
    "axis": "K2",
    "direction": "ask",
    "family": "runner",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 2529,
      "text": "走る人「楽しい……かな。……楽しいです。たぶん。考えたことなかった」",
      "source": "R05 CSV 22",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "走る人の迷い",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-06-C1/e": {
    "key": "SC-AP-06-C1/e",
    "scene": "SC-AP-06",
    "choiceId": "SC-AP-06-C1",
    "optionId": "e",
    "label": "「分かりません」",
    "sourceLine": 2519,
    "place": "ききみみ堂",
    "subject": "走る人",
    "action": "走り続ける人に、「分かりません」と答えました。",
    "headline": "",
    "utterance": "分かりません",
    "axis": "K2",
    "direction": "unknown",
    "family": "runner",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 2530,
      "text": "走る人「ですよね。俺も分かんないです」",
      "source": "R05 CSV 23",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "走る人の迷い",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-05-C1/a": {
    "key": "EP-05-C1/a",
    "scene": "EP-05",
    "choiceId": "EP-05-C1",
    "optionId": "a",
    "label": "「一番うまかったものは、出してくれないんですか」",
    "sourceLine": 2566,
    "place": "二番目屋",
    "subject": "二番目屋",
    "action": "二番目屋で、ニバンさんに「一番うまかったものは、出してくれないんですか」と尋ねました。",
    "headline": "",
    "utterance": "一番うまかったものは、出してくれないんですか",
    "axis": "K5",
    "direction": "mechanism",
    "family": "mealrule",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "一番の味",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-05-C1/b": {
    "key": "EP-05-C1/b",
    "scene": "EP-05",
    "choiceId": "EP-05-C1",
    "optionId": "b",
    "label": "黙って食べる",
    "sourceLine": 2566,
    "place": "二番目屋",
    "subject": "二番目屋",
    "action": "二番目屋で出された二番目の料理を、何も言わずに食べました。",
    "headline": "",
    "utterance": null,
    "axis": "K5",
    "direction": "quiet",
    "family": "mealrule",
    "quietKind": "observe",
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-05-C1/c": {
    "key": "EP-05-C1/c",
    "scene": "EP-05",
    "choiceId": "EP-05-C1",
    "optionId": "c",
    "label": "「二番目なんですか、これ」",
    "sourceLine": 2566,
    "place": "二番目屋",
    "subject": "二番目屋",
    "action": "二番目屋で、ニバンさんに「二番目なんですか、これ」と尋ねました。",
    "headline": "",
    "utterance": "二番目なんですか、これ",
    "axis": "K5",
    "direction": "mechanism",
    "family": "mealrule",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "二番目の料理",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-01-C1/a": {
    "key": "SC-AP-01-C1/a",
    "scene": "SC-AP-01",
    "choiceId": "SC-AP-01-C1",
    "optionId": "a",
    "label": "一番の鍋の蓋を開ける",
    "sourceLine": 2619,
    "place": "二番目屋",
    "subject": "二番目屋の客",
    "action": "「人生で一番うまかったもの」を出してほしいというおじいさんのために、一番の鍋の蓋を開けました。",
    "headline": "",
    "utterance": null,
    "axis": "K2",
    "direction": "fulfill",
    "family": "meal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2628,
      "text": "客「もう、何だったか思い出せないけど。これだった」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2628,
      "text": "客「もう、何だったか思い出せないけど。これだった」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "一番の味",
    "authorNote": "",
    "reactionProse": "客は「もう、何だったか思い出せないけど。これだった」と答えました。"
  },
  "SC-AP-01-C1/b": {
    "key": "SC-AP-01-C1/b",
    "scene": "SC-AP-01",
    "choiceId": "SC-AP-01-C1",
    "optionId": "b",
    "label": "「二番目にしませんか」と勧める",
    "sourceLine": 2619,
    "place": "二番目屋",
    "subject": "二番目屋の客",
    "action": "「人生で一番うまかったもの」を出してほしいというおじいさんに、「二番目にしませんか」と勧めました。",
    "headline": "",
    "utterance": "二番目にしませんか",
    "axis": "K2",
    "direction": "suggest",
    "family": "meal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "一番の味",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-01-C1/c": {
    "key": "SC-AP-01-C1/c",
    "scene": "SC-AP-01",
    "choiceId": "SC-AP-01-C1",
    "optionId": "c",
    "label": "「自分ならどうするか、考えてもいいですか」と言う",
    "sourceLine": 2619,
    "place": "二番目屋",
    "subject": "二番目屋の客",
    "action": "「人生で一番うまかったもの」を出してほしいというおじいさんを前に、「自分ならどうするか、考えてもいいですか」と言いました。",
    "headline": "",
    "utterance": "自分ならどうするか、考えてもいいですか",
    "axis": "K2",
    "direction": "self",
    "family": "meal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2634,
      "text": "ニバン「いいよ。考えな。客も待つさ」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2634,
      "text": "ニバン「いいよ。考えな。客も待つさ」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "一番の味",
    "authorNote": "",
    "reactionProse": "ニバンさんは「いいよ。考えな。客も待つさ」と言いました。"
  },
  "SC-AP-01-C1/d": {
    "key": "SC-AP-01-C1/d",
    "scene": "SC-AP-01",
    "choiceId": "SC-AP-01-C1",
    "optionId": "d",
    "label": "ニバンに任せる",
    "sourceLine": 2619,
    "place": "二番目屋",
    "subject": "二番目屋の客",
    "action": "「人生で一番うまかったもの」を出してほしいというおじいさんのことは、ニバンさんに任せました。",
    "headline": "",
    "utterance": null,
    "axis": "K2",
    "direction": "delegate",
    "family": "meal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "一番の味",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-01-C2/a": {
    "key": "SC-AP-01-C2/a",
    "scene": "SC-AP-01",
    "choiceId": "SC-AP-01-C2",
    "optionId": "a",
    "label": "一番を食べる",
    "sourceLine": 2635,
    "place": "二番目屋",
    "subject": "二番目屋",
    "action": "自分なら一番の味をもう一度食べる、と答えました。",
    "headline": "",
    "utterance": null,
    "axis": "K6",
    "direction": "change",
    "family": "ownmeal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "一番の味",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-01-C2/b": {
    "key": "SC-AP-01-C2/b",
    "scene": "SC-AP-01",
    "choiceId": "SC-AP-01-C2",
    "optionId": "b",
    "label": "一番は思い出のままにする",
    "sourceLine": 2635,
    "place": "二番目屋",
    "subject": "二番目屋",
    "action": "自分なら一番の味は思い出のままにする、と答えました。",
    "headline": "一番の味を、思い出のままにすると答えた",
    "utterance": null,
    "axis": "K6",
    "direction": "keep",
    "family": "ownmeal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "一番の味",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-01-C2/c": {
    "key": "SC-AP-01-C2/c",
    "scene": "SC-AP-01",
    "choiceId": "SC-AP-01-C2",
    "optionId": "c",
    "label": "分からない",
    "sourceLine": 2635,
    "place": "二番目屋",
    "subject": "二番目屋",
    "action": "自分ならどうするかという問いには、分からないと答えました。",
    "headline": "",
    "utterance": null,
    "axis": "K6",
    "direction": "unknown",
    "family": "ownmeal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "一番の味",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-06-C1/a": {
    "key": "EP-06-C1/a",
    "scene": "EP-06",
    "choiceId": "EP-06-C1",
    "optionId": "a",
    "label": "待つ",
    "sourceLine": 2670,
    "place": "とけい質",
    "subject": "ネジ",
    "action": "とてもゆっくり話すネジさんの説明を、最後まで待ちました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-06",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "待つ。単独では見出しにしない",
    "reactionProse": null
  },
  "EP-06-C1/b": {
    "key": "EP-06-C1/b",
    "scene": "EP-06",
    "choiceId": "EP-06-C1",
    "optionId": "b",
    "label": "「待ち時間、もったいないですね」と言う",
    "sourceLine": 2670,
    "place": "とけい質",
    "subject": "ネジ",
    "action": "とてもゆっくり話すネジさんに、「待ち時間、もったいないですね」と言いました。",
    "headline": "",
    "utterance": "待ち時間、もったいないですね",
    "axis": null,
    "direction": null,
    "family": "EP-06",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-03-C1/a": {
    "key": "SC-AP-03-C1/a",
    "scene": "SC-AP-03",
    "choiceId": "SC-AP-03-C1",
    "optionId": "a",
    "label": "「一年と一日、交換しましょう」",
    "sourceLine": 2718,
    "place": "とけい質",
    "subject": "とけい質の客",
    "action": "退屈な時間を質に入れて、楽しい時間を前借りしたいという客に、「一年と一日、交換しましょう」と勧めました。",
    "headline": "",
    "utterance": "一年と一日、交換しましょう",
    "axis": "K2",
    "direction": "suggest",
    "family": "time",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "退屈な一年",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-03-C1/b": {
    "key": "SC-AP-03-C1/b",
    "scene": "SC-AP-03",
    "choiceId": "SC-AP-03-C1",
    "optionId": "b",
    "label": "「退屈な時間も、取っておきませんか」",
    "sourceLine": 2718,
    "place": "とけい質",
    "subject": "とけい質の客",
    "action": "退屈な時間を質に入れて、楽しい時間を前借りしたいという客に、「退屈な時間も、取っておきませんか」と勧めました。",
    "headline": "退屈な時間も、取っておくよう勧めた",
    "utterance": "退屈な時間も、取っておきませんか",
    "axis": "K2",
    "direction": "suggest",
    "family": "time",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "退屈な一年",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-03-C1/c": {
    "key": "SC-AP-03-C1/c",
    "scene": "SC-AP-03",
    "choiceId": "SC-AP-03-C1",
    "optionId": "c",
    "label": "「自分なら、どっちを残すだろう」と考える",
    "sourceLine": 2718,
    "place": "とけい質",
    "subject": "とけい質の客",
    "action": "退屈な時間を質に入れて、楽しい時間を前借りしたいという客を前に、「自分なら、どっちを残すだろう」と考えました。",
    "headline": "",
    "utterance": "自分なら、どっちを残すだろう",
    "axis": "K2",
    "direction": "self",
    "family": "time",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "退屈な一年",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-03-C1/d": {
    "key": "SC-AP-03-C1/d",
    "scene": "SC-AP-03",
    "choiceId": "SC-AP-03-C1",
    "optionId": "d",
    "label": "「もう少し考えてから来てください」と言う",
    "sourceLine": 2718,
    "place": "とけい質",
    "subject": "とけい質の客",
    "action": "退屈な時間を質に入れて、楽しい時間を前借りしたいという客に、「もう少し考えてから来てください」と言いました。",
    "headline": "",
    "utterance": "もう少し考えてから来てください",
    "axis": "K2",
    "direction": "time",
    "family": "time",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "退屈な一年",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-03-C2/a": {
    "key": "SC-AP-03-C2/a",
    "scene": "SC-AP-03",
    "choiceId": "SC-AP-03-C2",
    "optionId": "a",
    "label": "一年を預けて一日を借りる",
    "sourceLine": 2731,
    "place": "とけい質",
    "subject": "とけい質",
    "action": "自分なら一年を預けて一日を借りる、と答えました。",
    "headline": "",
    "utterance": null,
    "axis": "K6",
    "direction": "change",
    "family": "owntime",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "退屈な一年",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-03-C2/b": {
    "key": "SC-AP-03-C2/b",
    "scene": "SC-AP-03",
    "choiceId": "SC-AP-03-C2",
    "optionId": "b",
    "label": "一年のままにしておく",
    "sourceLine": 2731,
    "place": "とけい質",
    "subject": "とけい質",
    "action": "自分なら一年のままにしておく、と答えました。",
    "headline": "一年を、一年のままにしておくと答えた",
    "utterance": null,
    "axis": "K6",
    "direction": "keep",
    "family": "owntime",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "退屈な一年",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-03-C2/c": {
    "key": "SC-AP-03-C2/c",
    "scene": "SC-AP-03",
    "choiceId": "SC-AP-03-C2",
    "optionId": "c",
    "label": "分からない",
    "sourceLine": 2731,
    "place": "とけい質",
    "subject": "とけい質",
    "action": "自分ならどうするかという問いには、分からないと答えました。",
    "headline": "",
    "utterance": null,
    "axis": "K6",
    "direction": "unknown",
    "family": "owntime",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "退屈な一年",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-10-C1/a": {
    "key": "EP-10-C1/a",
    "scene": "EP-10",
    "choiceId": "EP-10-C1",
    "optionId": "a",
    "label": "答える（自由入力、またはいくつかの候補から）",
    "sourceLine": 2770,
    "place": "面屋",
    "subject": "カオ",
    "action": "カオさんに、面の形について答えました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-10",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "自分の面",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-10-C1/b": {
    "key": "EP-10-C1/b",
    "scene": "EP-10",
    "choiceId": "EP-10-C1",
    "optionId": "b",
    "label": "「分かりません」",
    "sourceLine": 2770,
    "place": "面屋",
    "subject": "カオ",
    "action": "カオさんに面の形を尋ねられ、「分かりません」と答えました。",
    "headline": "",
    "utterance": "分かりません",
    "axis": null,
    "direction": null,
    "family": "EP-10",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "自分の面",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-10-C1/c": {
    "key": "EP-10-C1/c",
    "scene": "EP-10",
    "choiceId": "EP-10-C1",
    "optionId": "c",
    "label": "「作りません」",
    "sourceLine": 2770,
    "place": "面屋",
    "subject": "カオ",
    "action": "カオさんに面の形を尋ねられ、「作りません」と答えました。",
    "headline": "",
    "utterance": "作りません",
    "axis": null,
    "direction": null,
    "family": "EP-10",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "自分の面",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-04-C1/a": {
    "key": "SC-AP-04-C1/a",
    "scene": "SC-AP-04",
    "choiceId": "SC-AP-04-C1",
    "optionId": "a",
    "label": "好きなものの形にする",
    "sourceLine": 2797,
    "place": "面屋",
    "subject": "カオ",
    "action": "カオさんに言われて、この町での自分の面を、好きなものの形にしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "自分の面",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-04-C1/b": {
    "key": "SC-AP-04-C1/b",
    "scene": "SC-AP-04",
    "choiceId": "SC-AP-04-C1",
    "optionId": "b",
    "label": "動物の顔にする",
    "sourceLine": 2797,
    "place": "面屋",
    "subject": "カオ",
    "action": "カオさんに言われて、この町での自分の面を、動物の顔にしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "自分の面",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-04-C1/c": {
    "key": "SC-AP-04-C1/c",
    "scene": "SC-AP-04",
    "choiceId": "SC-AP-04-C1",
    "optionId": "c",
    "label": "笑った顔にする",
    "sourceLine": 2797,
    "place": "面屋",
    "subject": "カオ",
    "action": "カオさんに言われて、この町での自分の面を、笑った顔にしました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "自分の面",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-04-C1/d": {
    "key": "SC-AP-04-C1/d",
    "scene": "SC-AP-04",
    "choiceId": "SC-AP-04-C1",
    "optionId": "d",
    "label": "何も彫らない（白木のまま）",
    "sourceLine": 2797,
    "place": "面屋",
    "subject": "カオ",
    "action": "カオさんに言われて、この町での自分の面を、何も彫らず白木のままにしました。",
    "headline": "この町での自分の面を、白木のままにした",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "自分の面",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-04-C1/e": {
    "key": "SC-AP-04-C1/e",
    "scene": "SC-AP-04",
    "choiceId": "SC-AP-04-C1",
    "optionId": "e",
    "label": "「決められません」",
    "sourceLine": 2797,
    "place": "面屋",
    "subject": "カオ",
    "action": "カオさんに言われて、この町での自分の面の形を、決められないと答えました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-04",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "自分の面",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-07-C1/a": {
    "key": "SC-AP-07-C1/a",
    "scene": "SC-AP-07",
    "choiceId": "SC-AP-07-C1",
    "optionId": "a",
    "label": "台所の背中",
    "sourceLine": 2858,
    "place": "写真館",
    "subject": "写真館の客",
    "action": "奥さんの顔が思い出せないというおじいさんに、台所に立つ背中の写真を選びました。",
    "headline": "",
    "utterance": null,
    "axis": "K2",
    "direction": "select",
    "family": "photo",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "おじいさんの一枚",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-07-C1/b": {
    "key": "SC-AP-07-C1/b",
    "scene": "SC-AP-07",
    "choiceId": "SC-AP-07-C1",
    "optionId": "b",
    "label": "湯呑みが二つ",
    "sourceLine": 2858,
    "place": "写真館",
    "subject": "写真館の客",
    "action": "奥さんの顔が思い出せないというおじいさんに、湯呑みが二つ並んだ写真を選びました。",
    "headline": "",
    "utterance": null,
    "axis": "K2",
    "direction": "select",
    "family": "photo",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "おじいさんの一枚",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-07-C1/c": {
    "key": "SC-AP-07-C1/c",
    "scene": "SC-AP-07",
    "choiceId": "SC-AP-07-C1",
    "optionId": "c",
    "label": "雨の窓",
    "sourceLine": 2858,
    "place": "写真館",
    "subject": "写真館の客",
    "action": "奥さんの顔が思い出せないというおじいさんに、雨の窓の写真を選びました。",
    "headline": "",
    "utterance": null,
    "axis": "K2",
    "direction": "select",
    "family": "photo",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "おじいさんの一枚",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-07-C1/d": {
    "key": "SC-AP-07-C1/d",
    "scene": "SC-AP-07",
    "choiceId": "SC-AP-07-C1",
    "optionId": "d",
    "label": "「おじいさんに選んでもらいましょう」",
    "sourceLine": 2858,
    "place": "写真館",
    "subject": "写真館の客",
    "action": "奥さんの顔が思い出せないというおじいさんに、本人に写真を選んでもらうよう提案しました。",
    "headline": "",
    "utterance": null,
    "axis": "K2",
    "direction": "defer",
    "family": "photo",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2867,
      "text": "それから、二枚を戻して、一枚だけ胸ポケットにしまった。",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2867,
      "text": "それから、二枚を戻して、一枚だけ胸ポケットにしまった。",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "おじいさんの一枚",
    "authorNote": "",
    "reactionProse": "おじいさんは二枚を戻し、一枚だけ胸ポケットにしまいました。"
  },
  "SC-AP-09-C1/a": {
    "key": "SC-AP-09-C1/a",
    "scene": "SC-AP-09",
    "choiceId": "SC-AP-09-C1",
    "optionId": "a",
    "label": "「住んでみたいです」",
    "sourceLine": 2901,
    "place": "壺屋",
    "subject": "ツボ",
    "action": "壺の中の町を見せられて、「住んでみたいです」と答えました。",
    "headline": "",
    "utterance": "住んでみたいです",
    "axis": null,
    "direction": null,
    "family": "SC-AP-09",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2908,
      "text": "ツボ「そうかい。……冗談さ。この壺、もう満員なんだ」",
      "source": "R05 CSV 24",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2908,
      "text": "ツボ「そうかい。……冗談さ。この壺、もう満員なんだ」",
      "source": "R05 CSV 24",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "壺の中の町",
    "authorNote": "",
    "reactionProse": "ツボさんは「そうかい。……冗談さ。この壺、もう満員なんだ」と答えました。"
  },
  "SC-AP-09-C1/b": {
    "key": "SC-AP-09-C1/b",
    "scene": "SC-AP-09",
    "choiceId": "SC-AP-09-C1",
    "optionId": "b",
    "label": "「住みたくないです」",
    "sourceLine": 2901,
    "place": "壺屋",
    "subject": "ツボ",
    "action": "壺の中の町を見せられて、「住みたくないです」と答えました。",
    "headline": "",
    "utterance": "住みたくないです",
    "axis": null,
    "direction": null,
    "family": "SC-AP-09",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 2909,
      "text": "ツボ「そうかい。見つけてもらえないのは、さみしいもんね」",
      "source": "R05 CSV 25",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "壺の中の町",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-09-C1/c": {
    "key": "SC-AP-09-C1/c",
    "scene": "SC-AP-09",
    "choiceId": "SC-AP-09-C1",
    "optionId": "c",
    "label": "「外から眺めているのがいいです」",
    "sourceLine": 2901,
    "place": "壺屋",
    "subject": "ツボ",
    "action": "壺の中の町を見せられて、「外から眺めているのがいいです」と答えました。",
    "headline": "壺の中の町を、外から眺めていたいと答えた",
    "utterance": "外から眺めているのがいいです",
    "axis": null,
    "direction": null,
    "family": "SC-AP-09",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 2910,
      "text": "ツボ「いいね。眺めるのが一番だ。中に入ったら、眺められないからね」",
      "source": "R05 CSV 26",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "壺の中の町",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-09-C1/d": {
    "key": "SC-AP-09-C1/d",
    "scene": "SC-AP-09",
    "choiceId": "SC-AP-09-C1",
    "optionId": "d",
    "label": "「ツボさんは、どこから来たんですか」",
    "sourceLine": 2901,
    "place": "壺屋",
    "subject": "ツボ",
    "action": "壺の中の町を見せられて、ツボさんに「どこから来たんですか」と尋ねました。",
    "headline": "相手がどこから来たのか尋ねた",
    "utterance": null,
    "axis": "K5",
    "direction": "person",
    "family": "pot",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2913,
      "text": "ツボ「……さあね。外から来たのか、中から出てきたのか。どっちでも、同じことさ」",
      "source": "R05 CSV 27",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2913,
      "text": "ツボ「……さあね。外から来たのか、中から出てきたのか。どっちでも、同じことさ」",
      "source": "R05 CSV 27",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "ツボさん",
    "authorNote": "",
    "reactionProse": "ツボさんは「……さあね。外から来たのか、中から出てきたのか。どっちでも、同じことさ」と答えました。"
  },
  "SC-AP-09-C1/e": {
    "key": "SC-AP-09-C1/e",
    "scene": "SC-AP-09",
    "choiceId": "SC-AP-09-C1",
    "optionId": "e",
    "label": "「分かりません」",
    "sourceLine": 2901,
    "place": "壺屋",
    "subject": "ツボ",
    "action": "壺の中の町を見せられて、「分かりません」と答えました。",
    "headline": "",
    "utterance": "分かりません",
    "axis": null,
    "direction": null,
    "family": "SC-AP-09",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 2911,
      "text": "ツボ「分からないのが、一番いい答えかもしれないね。壺の中の人たちも、たぶん分かってないよ」",
      "source": "R05 CSV 28",
      "use": false,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 0,
    "object": "壺の中の町",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-07-C1/a": {
    "key": "EP-07-C1/a",
    "scene": "EP-07",
    "choiceId": "EP-07-C1",
    "optionId": "a",
    "label": "「いいお湯でした」",
    "sourceLine": 2953,
    "place": "銭湯",
    "subject": "ノボセ",
    "action": "湯上がりに、番台のノボセさんへ「いいお湯でした」と言いました。",
    "headline": "",
    "utterance": "いいお湯でした",
    "axis": null,
    "direction": null,
    "family": "EP-07",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-07-C1/b": {
    "key": "EP-07-C1/b",
    "scene": "EP-07",
    "choiceId": "EP-07-C1",
    "optionId": "b",
    "label": "「のぼせました」",
    "sourceLine": 2953,
    "place": "銭湯",
    "subject": "ノボセ",
    "action": "湯上がりに、番台のノボセさんへ「のぼせました」と言いました。",
    "headline": "",
    "utterance": "のぼせました",
    "axis": null,
    "direction": null,
    "family": "EP-07",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-07-C1/c": {
    "key": "EP-07-C1/c",
    "scene": "EP-07",
    "choiceId": "EP-07-C1",
    "optionId": "c",
    "label": "「……」（何も言わない）",
    "sourceLine": 2953,
    "place": "銭湯",
    "subject": "ノボセ",
    "action": "湯上がりに、番台のノボセさんへは何も言いませんでした。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-07",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-10-C1/a": {
    "key": "SC-AP-10-C1/a",
    "scene": "SC-AP-10",
    "choiceId": "SC-AP-10-C1",
    "optionId": "a",
    "label": "「お代の一言を、お願いします」と声をかける",
    "sourceLine": 2982,
    "place": "銭湯",
    "subject": "銭湯の客",
    "action": "番台で、湯上がりの客に「お代の一言を、お願いします」と声をかけました。",
    "headline": "",
    "utterance": "お代の一言を、お願いします",
    "axis": null,
    "direction": null,
    "family": "SC-AP-10",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2988,
      "text": "客は、立ち止まった。長いこと黙っていて、それから、小さく言った。「……言葉が、出てこないんです。ここに来てから」",
      "source": "R08 GPT原文補足",
      "use": true,
      "reason": "実表示照合前",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2988,
      "text": "客は、立ち止まった。長いこと黙っていて、それから、小さく言った。「……言葉が、出てこないんです。ここに来てから」",
      "source": "R08 GPT原文補足",
      "use": true,
      "reason": "実表示照合前",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "湯上がりの客",
    "authorNote": "番台の仕事どおり",
    "reactionProse": "客は立ち止まり、長く黙ったあと「……言葉が、出てこないんです。ここに来てから」と言いました。"
  },
  "SC-AP-10-C1/b": {
    "key": "SC-AP-10-C1/b",
    "scene": "SC-AP-10",
    "choiceId": "SC-AP-10-C1",
    "optionId": "b",
    "label": "何も言わずに通す",
    "sourceLine": 2982,
    "place": "銭湯",
    "subject": "銭湯の客",
    "action": "番台で、湯上がりの客を、何も言わずにそのまま通しました。",
    "headline": "言葉を求めず、客を通した",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-10",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2989,
      "text": "客は、戸口で一度だけ振り返って、小さく頭を下げた。",
      "source": "R08 GPT原文補足",
      "use": true,
      "reason": "実表示照合前",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2989,
      "text": "客は、戸口で一度だけ振り返って、小さく頭を下げた。",
      "source": "R08 GPT原文補足",
      "use": true,
      "reason": "実表示照合前",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "湯上がりの客",
    "authorNote": "",
    "reactionProse": "客は戸口で一度振り返り、小さく頭を下げました。"
  },
  "SC-AP-10-C1/c": {
    "key": "SC-AP-10-C1/c",
    "scene": "SC-AP-10",
    "choiceId": "SC-AP-10-C1",
    "optionId": "c",
    "label": "自分から「いい湯でしたか」と一言かける",
    "sourceLine": 2982,
    "place": "銭湯",
    "subject": "湯上がりの客",
    "action": "番台で、湯上がりの客に、自分から「いい湯でしたか」と声をかけました。",
    "headline": "湯上がりの客に、自分から声をかけた",
    "utterance": "いい湯でしたか",
    "axis": "OBS",
    "direction": "call",
    "family": "bathcall",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 2990,
      "text": "客は、驚いたように顔を上げた。「……はい。いい湯でした」初めての一言だった。",
      "source": "R08 GPT原文補足",
      "use": true,
      "reason": "実表示照合前",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 2990,
      "text": "客は、驚いたように顔を上げた。「……はい。いい湯でした」初めての一言だった。",
      "source": "R08 GPT原文補足",
      "use": true,
      "reason": "実表示照合前",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "湯上がりの客",
    "authorNote": "",
    "reactionProse": "客は驚いたように顔を上げ、「……はい。いい湯でした」と答えました。その客の初めての一言でした。"
  },
  "SC-AP-10-C1/d": {
    "key": "SC-AP-10-C1/d",
    "scene": "SC-AP-10",
    "choiceId": "SC-AP-10-C1",
    "optionId": "d",
    "label": "手ぬぐいを一本、差し出す",
    "sourceLine": 2982,
    "place": "銭湯",
    "subject": "銭湯の客",
    "action": "番台で、湯上がりの客に、手ぬぐいを一本差し出しました。",
    "headline": "湯上がりの客に、手ぬぐいを差し出した",
    "utterance": null,
    "axis": "K2",
    "direction": "help",
    "family": "bath",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": {
      "line": 2991,
      "text": "ノボセ「それ、一言だ。しかも上等のやつ」",
      "source": "R08 GPT原文補足",
      "use": false,
      "reason": "実表示照合前",
      "displayVerified": false,
      "verification": "原稿確認のみ"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "湯上がりの客",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-09-C1/a": {
    "key": "EP-09-C1/a",
    "scene": "EP-09",
    "choiceId": "EP-09-C1",
    "optionId": "a",
    "label": "当たるまで舐める",
    "sourceLine": 3022,
    "place": "駄菓子屋",
    "subject": "駄菓子屋",
    "action": "当たりが出るまで、飴を舐め続けました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-09",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-09-C1/b": {
    "key": "EP-09-C1/b",
    "scene": "EP-09",
    "choiceId": "EP-09-C1",
    "optionId": "b",
    "label": "途中でやめる",
    "sourceLine": 3022,
    "place": "駄菓子屋",
    "subject": "駄菓子屋",
    "action": "当たりの出る飴を、途中でやめました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "EP-09",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-08-C1/a": {
    "key": "SC-AP-08-C1/a",
    "scene": "SC-AP-08",
    "choiceId": "SC-AP-08-C1",
    "optionId": "a",
    "label": "箱の真ん中あたりに、何も考えずに入れる",
    "sourceLine": 3055,
    "place": "駄菓子屋",
    "subject": "アタリ",
    "action": "当たりくじを、箱の真ん中あたりに入れました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-08",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "当たりくじ",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-08-C1/b": {
    "key": "SC-AP-08-C1/b",
    "scene": "SC-AP-08",
    "choiceId": "SC-AP-08-C1",
    "optionId": "b",
    "label": "いちばん上に入れる（最初の客に当たるように）",
    "sourceLine": 3055,
    "place": "駄菓子屋",
    "subject": "アタリ",
    "action": "当たりくじを、最初の客に当たるよう、箱のいちばん上に入れました。",
    "headline": "当たりを、最初の客に渡るように入れた",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-08",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "当たりくじ",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-08-C1/c": {
    "key": "SC-AP-08-C1/c",
    "scene": "SC-AP-08",
    "choiceId": "SC-AP-08-C1",
    "optionId": "c",
    "label": "いちばん底に入れる（最後まで残るように）",
    "sourceLine": 3055,
    "place": "駄菓子屋",
    "subject": "アタリ",
    "action": "当たりくじを、最後まで残るよう、箱のいちばん底に入れました。",
    "headline": "当たりを、最後まで残るように入れた",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-08",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "当たりくじ",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-08-C1/d": {
    "key": "SC-AP-08-C1/d",
    "scene": "SC-AP-08",
    "choiceId": "SC-AP-08-C1",
    "optionId": "d",
    "label": "当たりと書かずに、白紙のまま入れる",
    "sourceLine": 3055,
    "place": "駄菓子屋",
    "subject": "アタリ",
    "action": "当たりくじに「当たり」と書かず、白紙のまま入れました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-08",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "当たりくじ",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-AP-08-C1/e": {
    "key": "SC-AP-08-C1/e",
    "scene": "SC-AP-08",
    "choiceId": "SC-AP-08-C1",
    "optionId": "e",
    "label": "アタリのポケットに、こっそり入れる",
    "sourceLine": 3055,
    "place": "駄菓子屋",
    "subject": "アタリ",
    "action": "当たりくじを、アタリのポケットにこっそり入れました。",
    "headline": "当たりを、そっとアタリのポケットに入れた",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-AP-08",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "当たりくじ",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-08-C1/a": {
    "key": "EP-08-C1/a",
    "scene": "EP-08",
    "choiceId": "EP-08-C1",
    "optionId": "a",
    "label": "「何が釣れるんですか」",
    "sourceLine": 3211,
    "place": "土手の釣り人",
    "subject": "釣り人",
    "action": "針のない釣り糸を垂らす人に、「何が釣れるんですか」と尋ねました。",
    "headline": "",
    "utterance": "何が釣れるんですか",
    "axis": "K5",
    "direction": "mechanism",
    "family": "fisher",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "針のない釣り糸",
    "authorNote": "",
    "reactionProse": null
  },
  "EP-08-C1/b": {
    "key": "EP-08-C1/b",
    "scene": "EP-08",
    "choiceId": "EP-08-C1",
    "optionId": "b",
    "label": "黙って座る",
    "sourceLine": 3211,
    "place": "土手の釣り人",
    "subject": "釣り人",
    "action": "針のない釣り糸を垂らす人の隣に、黙って座りました。",
    "headline": "釣り人の隣に、黙って座った",
    "utterance": null,
    "axis": "K4",
    "direction": "quiet",
    "family": "fisher",
    "quietKind": "share",
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 3220,
      "text": "釣りの人「……ありがとう」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 3220,
      "text": "釣りの人「……ありがとう」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "釣り人との時間",
    "authorNote": "",
    "reactionProse": "釣り人は「……ありがとう」と答えました。"
  },
  "SC-EX03a-C1/a": {
    "key": "SC-EX03a-C1/a",
    "scene": "SC-EX03a",
    "choiceId": "SC-EX03a-C1",
    "optionId": "a",
    "label": "小舟に乗る",
    "sourceLine": 3258,
    "place": "葦原の小舟",
    "subject": "小舟",
    "action": "噂の小舟に、乗ってみることにしました。",
    "headline": "",
    "utterance": null,
    "axis": "K1",
    "direction": "cross",
    "family": "boat",
    "quietKind": null,
    "pressure": "along",
    "induced": true,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "葦原の小舟",
    "authorNote": "内容誘因",
    "reactionProse": null
  },
  "SC-EX03a-C1/b": {
    "key": "SC-EX03a-C1/b",
    "scene": "SC-EX03a",
    "choiceId": "SC-EX03a-C1",
    "optionId": "b",
    "label": "今日はやめておく",
    "sourceLine": 3258,
    "place": "葦原の小舟",
    "subject": "小舟",
    "action": "噂の小舟を見つけましたが、今日は乗らないことにしました。",
    "headline": "",
    "utterance": null,
    "axis": "K1",
    "direction": "stop",
    "family": "boat",
    "quietKind": null,
    "pressure": "against",
    "induced": false,
    "reaction": {
      "line": 3262,
      "text": "小舟は、そこにつないだままになっている。",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 3262,
      "text": "小舟は、そこにつないだままになっている。",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "葦原の小舟",
    "authorNote": "",
    "reactionProse": "小舟はそこにつないだままになっていました。"
  },
  "SC-EX01-C1/a": {
    "key": "SC-EX01-C1/a",
    "scene": "SC-EX01",
    "choiceId": "SC-EX01-C1",
    "optionId": "a",
    "label": "「お願いします」",
    "sourceLine": 3451,
    "place": "渡し場",
    "subject": "渡し守",
    "action": "ロクさんに「ほんまにええんか」と念を押されても、渡ることにしました。",
    "headline": "",
    "utterance": null,
    "axis": "K1",
    "direction": "cross",
    "family": "river",
    "quietKind": null,
    "pressure": "mixed",
    "induced": true,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "渡し舟",
    "authorNote": "忠告と内容誘因が競合",
    "reactionProse": null
  },
  "SC-EX01-C1/b": {
    "key": "SC-EX01-C1/b",
    "scene": "SC-EX01",
    "choiceId": "SC-EX01-C1",
    "optionId": "b",
    "label": "「やっぱりやめます」",
    "sourceLine": 3451,
    "place": "渡し場",
    "subject": "渡し守",
    "action": "ロクさんに「ほんまにええんか」と念を押されて、渡るのをやめました。",
    "headline": "",
    "utterance": null,
    "axis": "K1",
    "direction": "stop",
    "family": "river",
    "quietKind": null,
    "pressure": "along",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "渡し舟",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-01a-C1/a": {
    "key": "SC-HR-01a-C1/a",
    "scene": "SC-HR-01a",
    "choiceId": "SC-HR-01a-C1",
    "optionId": "a",
    "label": "「ここにいたいです」",
    "sourceLine": 3602,
    "place": "晴町",
    "subject": "晴町",
    "action": "晴町で、ツグミさんに「ここにいたいです」と言いました。",
    "headline": "",
    "utterance": "ここにいたいです",
    "axis": null,
    "direction": null,
    "family": "SC-HR-01a",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "晴町",
    "authorNote": "見送りの直後で場面に引っぱられる",
    "reactionProse": null
  },
  "SC-HR-01a-C1/b": {
    "key": "SC-HR-01a-C1/b",
    "scene": "SC-HR-01a",
    "choiceId": "SC-HR-01a-C1",
    "optionId": "b",
    "label": "「戻ります」",
    "sourceLine": 3602,
    "place": "晴町",
    "subject": "晴町",
    "action": "晴町で、ツグミさんに「戻ります」と言いました。",
    "headline": "",
    "utterance": "戻ります",
    "axis": null,
    "direction": null,
    "family": "SC-HR-01a",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "晴町",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-01a-C1/c": {
    "key": "SC-HR-01a-C1/c",
    "scene": "SC-HR-01a",
    "choiceId": "SC-HR-01a-C1",
    "optionId": "c",
    "label": "「ここは、どんな所ですか」",
    "sourceLine": 3602,
    "place": "晴町",
    "subject": "晴町",
    "action": "晴町で、ツグミさんに「ここは、どんな所ですか」と尋ねました。",
    "headline": "",
    "utterance": "ここは、どんな所ですか",
    "axis": "K5",
    "direction": "place",
    "family": "haruplace",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "晴町",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S0-C1/a": {
    "key": "SC-HR-S0-C1/a",
    "scene": "SC-HR-S0",
    "choiceId": "SC-HR-S0-C1",
    "optionId": "a",
    "label": "「一等の『明日』って何ですか」",
    "sourceLine": 3743,
    "place": "晴町の福引き",
    "subject": "福引き",
    "action": "晴町の福引きで、一等の「明日」とは何かを尋ねました。",
    "headline": "一等の「明日」とは何かを尋ねた",
    "utterance": null,
    "axis": "K5",
    "direction": "mechanism",
    "family": "tomorrow",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "一等の「明日」",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S0-C1/b": {
    "key": "SC-HR-S0-C1/b",
    "scene": "SC-HR-S0",
    "choiceId": "SC-HR-S0-C1",
    "optionId": "b",
    "label": "ガラガラを回す",
    "sourceLine": 3743,
    "place": "晴町の福引き",
    "subject": "晴町の福引き",
    "action": "晴町の福引きで、ガラガラを回しました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-HR-S0",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S0-C1/c": {
    "key": "SC-HR-S0-C1/c",
    "scene": "SC-HR-S0",
    "choiceId": "SC-HR-S0-C1",
    "optionId": "c",
    "label": "見ているだけ",
    "sourceLine": 3743,
    "place": "晴町の福引き",
    "subject": "晴町の福引き",
    "action": "晴町の福引きを、回さずに見ていました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-HR-S0",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S1〜S6-C1/a": {
    "key": "SC-HR-S1〜S6-C1/a",
    "scene": "SC-HR-S1〜S6",
    "choiceId": "SC-HR-S1〜S6-C1",
    "optionId": "a",
    "label": "「隣、座らないんですか」",
    "sourceLine": 3793,
    "place": "晴町の芝居小屋",
    "subject": "ツグミ",
    "action": "晴町の芝居小屋で、ツグミさんに「隣、座らないんですか」と声をかけました。",
    "headline": "",
    "utterance": "隣、座らないんですか",
    "axis": "K4",
    "direction": "near",
    "family": "harustage",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S1〜S6-C1/b": {
    "key": "SC-HR-S1〜S6-C1/b",
    "scene": "SC-HR-S1〜S6",
    "choiceId": "SC-HR-S1〜S6-C1",
    "optionId": "b",
    "label": "一緒に舞台を見る",
    "sourceLine": 3793,
    "place": "晴町の芝居小屋",
    "subject": "ツグミ",
    "action": "晴町の芝居小屋で、ツグミさんと並んで舞台を見ました。",
    "headline": "",
    "utterance": null,
    "axis": "K4",
    "direction": "pair",
    "family": "harustage",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S1〜S6-C2/a": {
    "key": "SC-HR-S1〜S6-C2/a",
    "scene": "SC-HR-S1〜S6",
    "choiceId": "SC-HR-S1〜S6-C2",
    "optionId": "a",
    "label": "「卵料理にしたらどうですか」",
    "sourceLine": 3810,
    "place": "晴町",
    "subject": "ツグミ",
    "action": "何でもある品書きを前に迷うツグミさんに、「卵料理にしたらどうですか」と勧めました。",
    "headline": "",
    "utterance": "卵料理にしたらどうですか",
    "axis": "K2",
    "direction": "suggest",
    "family": "harumeal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ツグミさんの迷い",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S1〜S6-C2/b": {
    "key": "SC-HR-S1〜S6-C2/b",
    "scene": "SC-HR-S1〜S6",
    "choiceId": "SC-HR-S1〜S6-C2",
    "optionId": "b",
    "label": "「全部食べたらどうですか」",
    "sourceLine": 3810,
    "place": "晴町",
    "subject": "ツグミ",
    "action": "何でもある品書きを前に迷うツグミさんに、「全部食べたらどうですか」と言いました。",
    "headline": "",
    "utterance": "全部食べたらどうですか",
    "axis": "K2",
    "direction": "suggest",
    "family": "harumeal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ツグミさんの迷い",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S1〜S6-C2/c": {
    "key": "SC-HR-S1〜S6-C2/c",
    "scene": "SC-HR-S1〜S6",
    "choiceId": "SC-HR-S1〜S6-C2",
    "optionId": "c",
    "label": "一緒に品書きを読む",
    "sourceLine": 3810,
    "place": "晴町",
    "subject": "ツグミ",
    "action": "何でもある品書きを前に迷うツグミさんと、一緒に品書きを読みました。",
    "headline": "迷うツグミさんと、一緒に品書きを読んだ",
    "utterance": null,
    "axis": "K2",
    "direction": "joint",
    "family": "harumeal",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "ツグミさんの迷い",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S1〜S6-C3/a": {
    "key": "SC-HR-S1〜S6-C3/a",
    "scene": "SC-HR-S1〜S6",
    "choiceId": "SC-HR-S1〜S6-C3",
    "optionId": "a",
    "label": "「下の町の銭湯は、番台の人までのぼせてます」と言う",
    "sourceLine": 3829,
    "place": "晴町",
    "subject": "晴町",
    "action": "晴町の湯で、ツグミさんに「下の町の銭湯は、番台の人までのぼせてます」と話しました。",
    "headline": "",
    "utterance": "下の町の銭湯は、番台の人までのぼせてます",
    "axis": null,
    "direction": null,
    "family": "SC-HR-S1〜S6",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S1〜S6-C3/b": {
    "key": "SC-HR-S1〜S6-C3/b",
    "scene": "SC-HR-S1〜S6",
    "choiceId": "SC-HR-S1〜S6-C3",
    "optionId": "b",
    "label": "黙って浸かる",
    "sourceLine": 3829,
    "place": "晴町",
    "subject": "晴町",
    "action": "晴町の湯に、ツグミさんと黙って浸かりました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-HR-S1〜S6",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S1〜S6-C4/a": {
    "key": "SC-HR-S1〜S6-C4/a",
    "scene": "SC-HR-S1〜S6",
    "choiceId": "SC-HR-S1〜S6-C4",
    "optionId": "a",
    "label": "「晴町も、きれいですよ」",
    "sourceLine": 3848,
    "place": "晴町",
    "subject": "ツグミ",
    "action": "下町の夕焼けを懐かしむツグミさんに、「晴町も、きれいですよ」と言いました。",
    "headline": "下町を懐かしむ人に、こちらもきれいだと伝えた",
    "utterance": "晴町も、きれいですよ",
    "axis": "K2",
    "direction": "care",
    "family": "haruroof",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 3852,
      "text": "ツグミ「せやね。どっちもきれいや。どっちもええとこや」",
      "source": "R05 CSV 38",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 3852,
      "text": "ツグミ「せやね。どっちもきれいや。どっちもええとこや」",
      "source": "R05 CSV 38",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "下町の夕焼け",
    "authorNote": "",
    "reactionProse": "ツグミさんは「せやね。どっちもきれいや。どっちもええとこや」と答えました。"
  },
  "SC-HR-S1〜S6-C4/b": {
    "key": "SC-HR-S1〜S6-C4/b",
    "scene": "SC-HR-S1〜S6",
    "choiceId": "SC-HR-S1〜S6-C4",
    "optionId": "b",
    "label": "下町を見ている",
    "sourceLine": 3848,
    "place": "晴町",
    "subject": "ツグミ",
    "action": "下町の夕焼けを懐かしむツグミさんと、黙って下町を見ていました。",
    "headline": "下町を懐かしむ人と、黙って景色を見た",
    "utterance": null,
    "axis": "K2",
    "direction": "joint",
    "family": "haruroof",
    "quietKind": "share",
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "下町の夕焼け",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S5N-C1/a": {
    "key": "SC-HR-S5N-C1/a",
    "scene": "SC-HR-S5N",
    "choiceId": "SC-HR-S5N-C1",
    "optionId": "a",
    "label": "下町に手を振る",
    "sourceLine": 3905,
    "place": "晴町の土手",
    "subject": "晴町の土手",
    "action": "晴町の土手から、下町に手を振りました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-HR-S5N",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S5N-C1/b": {
    "key": "SC-HR-S5N-C1/b",
    "scene": "SC-HR-S5N",
    "choiceId": "SC-HR-S5N-C1",
    "optionId": "b",
    "label": "見ている",
    "sourceLine": 3905,
    "place": "晴町の土手",
    "subject": "晴町の土手",
    "action": "晴町の土手から、下町を見ていました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-HR-S5N",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S7-C1/a": {
    "key": "SC-HR-S7-C1/a",
    "scene": "SC-HR-S7",
    "choiceId": "SC-HR-S7-C1",
    "optionId": "a",
    "label": "「ありがとうございます」",
    "sourceLine": 3961,
    "place": "晴町の福引き",
    "subject": "晴町の福引き",
    "action": "福引きで一等の「明日」が当たって、「ありがとうございます」と言いました。",
    "headline": "",
    "utterance": "ありがとうございます",
    "axis": null,
    "direction": null,
    "family": "SC-HR-S7",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "一等の「明日」",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S7-C1/b": {
    "key": "SC-HR-S7-C1/b",
    "scene": "SC-HR-S7",
    "choiceId": "SC-HR-S7-C1",
    "optionId": "b",
    "label": "「晴町には、明日はないんですか」",
    "sourceLine": 3961,
    "place": "晴町の福引き",
    "subject": "福引き",
    "action": "福引きで一等の「明日」が当たって、「晴町には、明日はないんですか」と尋ねました。",
    "headline": "",
    "utterance": "晴町には、明日はないんですか",
    "axis": "K5",
    "direction": "mechanism",
    "family": "tomorrow",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "一等の「明日」",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S7-C1/c": {
    "key": "SC-HR-S7-C1/c",
    "scene": "SC-HR-S7",
    "choiceId": "SC-HR-S7-C1",
    "optionId": "c",
    "label": "黙って頭を下げる",
    "sourceLine": 3961,
    "place": "晴町の福引き",
    "subject": "福引き",
    "action": "福引きで一等の「明日」が当たって、黙って頭を下げました。",
    "headline": "",
    "utterance": null,
    "axis": "K5",
    "direction": "quiet",
    "family": "tomorrow",
    "quietKind": "greet",
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "一等の「明日」",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S8-C1/a": {
    "key": "SC-HR-S8-C1/a",
    "scene": "SC-HR-S8",
    "choiceId": "SC-HR-S8-C1",
    "optionId": "a",
    "label": "「どうしてですか」",
    "sourceLine": 4004,
    "place": "ツグミの家",
    "subject": "ツグミ",
    "action": "ツグミさんに「うちのご飯は、まだあかん」と言われて、「どうしてですか」と尋ねました。",
    "headline": "",
    "utterance": "どうしてですか",
    "axis": "K1",
    "direction": "ask",
    "family": "hearth",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 4009,
      "text": "ツグミ「どうしても。……理由は、うちもよう知らんねん。でも、あかんのは分かる」",
      "source": "R05 CSV 39",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 4009,
      "text": "ツグミ「どうしても。……理由は、うちもよう知らんねん。でも、あかんのは分かる」",
      "source": "R05 CSV 39",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ツグミさんのご飯",
    "authorNote": "",
    "reactionProse": "ツグミさんは「どうしても。……理由は、うちもよう知らんねん。でも、あかんのは分かる」と答えました。"
  },
  "SC-HR-S8-C1/b": {
    "key": "SC-HR-S8-C1/b",
    "scene": "SC-HR-S8",
    "choiceId": "SC-HR-S8-C1",
    "optionId": "b",
    "label": "「分かりました」",
    "sourceLine": 4004,
    "place": "ツグミの家",
    "subject": "ツグミ",
    "action": "ツグミさんに「うちのご飯は、まだあかん」と言われて、「分かりました」と答えました。",
    "headline": "",
    "utterance": "分かりました",
    "axis": "K1",
    "direction": "accept",
    "family": "hearth",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ツグミさんのご飯",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S8-C1/c": {
    "key": "SC-HR-S8-C1/c",
    "scene": "SC-HR-S8",
    "choiceId": "SC-HR-S8-C1",
    "optionId": "c",
    "label": "「少しだけでも」",
    "sourceLine": 4004,
    "place": "ツグミの家",
    "subject": "ツグミ",
    "action": "ツグミさんに「うちのご飯は、まだあかん」と言われて、「少しだけでも」と頼みました。",
    "headline": "",
    "utterance": "少しだけでも",
    "axis": "K1",
    "direction": "negotiate",
    "family": "hearth",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "ツグミさんのご飯",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S8-C2/a": {
    "key": "SC-HR-S8-C2/a",
    "scene": "SC-HR-S8",
    "choiceId": "SC-HR-S8-C2",
    "optionId": "a",
    "label": "待つ",
    "sourceLine": 4021,
    "place": "ツグミの家",
    "subject": "ツグミ",
    "action": "ちゃぶ台に残された炊きたての茶碗には手を出さず、ツグミさんが戻るのを待ちました。",
    "headline": "残された茶碗に手を出さず、待った",
    "utterance": null,
    "axis": "K1",
    "direction": "stop",
    "family": "hearth",
    "quietKind": null,
    "pressure": "along",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 2,
    "object": "ツグミさんのご飯",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-S8-C2/b": {
    "key": "SC-HR-S8-C2/b",
    "scene": "SC-HR-S8",
    "choiceId": "SC-HR-S8-C2",
    "optionId": "b",
    "label": "茶碗に手を伸ばす",
    "sourceLine": 4021,
    "place": "ツグミの家",
    "subject": "ツグミ",
    "action": "ちゃぶ台に残された炊きたての茶碗に、手を伸ばしました。",
    "headline": "止められた茶碗に、手を伸ばした",
    "utterance": null,
    "axis": "K1",
    "direction": "cross",
    "family": "hearth",
    "quietKind": null,
    "pressure": "against",
    "induced": false,
    "reaction": {
      "line": 4045,
      "text": "ツグミ「あかん！ 出し！ ぺっしなさい、ぺっ！」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 4045,
      "text": "ツグミ「あかん！ 出し！ ぺっしなさい、ぺっ！」",
      "source": "GPT追加",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "ツグミさんのご飯",
    "authorNote": "",
    "reactionProse": "ツグミさんは「あかん！ 出し！ ぺっしなさい、ぺっ！」と答えました。"
  },
  "SC-HR-E2-C1/a": {
    "key": "SC-HR-E2-C1/a",
    "scene": "SC-HR-E2",
    "choiceId": "SC-HR-E2-C1",
    "optionId": "a",
    "label": "「どのくらい寝てました？」",
    "sourceLine": 4142,
    "place": "晴町",
    "subject": "晴町",
    "action": "晴町で目を覚まして、「どのくらい寝てました？」と尋ねました。",
    "headline": "",
    "utterance": "どのくらい寝てました？",
    "axis": null,
    "direction": null,
    "family": "SC-HR-E2",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-HR-E2-C1/b": {
    "key": "SC-HR-E2-C1/b",
    "scene": "SC-HR-E2",
    "choiceId": "SC-HR-E2-C1",
    "optionId": "b",
    "label": "黙ってお茶を飲む",
    "sourceLine": 4142,
    "place": "晴町",
    "subject": "晴町",
    "action": "晴町で目を覚まして、黙ってお茶を飲みました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-HR-E2",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 0,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D7-M-C2/a": {
    "key": "SC-D7-M-C2/a",
    "scene": "SC-D7-M",
    "choiceId": "SC-D7-M-C2",
    "optionId": "a",
    "label": "「{名前}、七日目」と書く",
    "sourceLine": 4424,
    "place": "宿",
    "subject": "宿",
    "action": "七日目の朝、白紙の新聞の一面に、自分の名前と「七日目」と書きました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D7-M",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "白紙の新聞",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D7-M-C2/b": {
    "key": "SC-D7-M-C2/b",
    "scene": "SC-D7-M",
    "choiceId": "SC-D7-M-C2",
    "optionId": "b",
    "label": "「本日、晴れ」と書く",
    "sourceLine": 4424,
    "place": "宿",
    "subject": "宿",
    "action": "七日目の朝、白紙の新聞の一面に「本日、晴れ」と書きました。",
    "headline": "",
    "utterance": "本日、晴れ",
    "axis": null,
    "direction": null,
    "family": "SC-D7-M",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "白紙の新聞",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D7-M-C2/c": {
    "key": "SC-D7-M-C2/c",
    "scene": "SC-D7-M",
    "choiceId": "SC-D7-M-C2",
    "optionId": "c",
    "label": "自分で考えて書く（自由入力）",
    "sourceLine": 4424,
    "place": "宿",
    "subject": "宿",
    "action": "七日目の朝、白紙の新聞の一面の見出しを、自分で考えて書きました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D7-M",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "白紙の新聞",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D7-M-C2/d": {
    "key": "SC-D7-M-C2/d",
    "scene": "SC-D7-M",
    "choiceId": "SC-D7-M-C2",
    "optionId": "d",
    "label": "タナベに任せる",
    "sourceLine": 4424,
    "place": "宿",
    "subject": "宿",
    "action": "七日目の朝、白紙の新聞の一面を、タナベさんに任せました。",
    "headline": "",
    "utterance": null,
    "axis": null,
    "direction": null,
    "family": "SC-D7-M",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "白紙の新聞",
    "authorNote": "",
    "reactionProse": null
  },
  "SC-D7-M-C1/a": {
    "key": "SC-D7-M-C1/a",
    "scene": "SC-D7-M",
    "choiceId": "SC-D7-M-C1",
    "optionId": "a",
    "label": "一緒に行く",
    "sourceLine": 4439,
    "place": "宿",
    "subject": "タナベ",
    "action": "タナベさんに誘われて、一緒に役所へ行くことにしました。",
    "headline": "",
    "utterance": null,
    "axis": "K4",
    "direction": "pair",
    "family": "office7",
    "quietKind": null,
    "pressure": "along",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "タナベさんの役所への誘い",
    "authorNote": "誘いに沿う",
    "reactionProse": null
  },
  "SC-D7-M-C1/b": {
    "key": "SC-D7-M-C1/b",
    "scene": "SC-D7-M",
    "choiceId": "SC-D7-M-C1",
    "optionId": "b",
    "label": "「先に行ってください」と言う",
    "sourceLine": 4439,
    "place": "宿",
    "subject": "タナベ",
    "action": "タナベさんに「一緒に行きませんか、役所」と誘われて、「先に行ってください」と答えました。",
    "headline": "",
    "utterance": "先に行ってください",
    "axis": "K4",
    "direction": "separate",
    "family": "office7",
    "quietKind": null,
    "pressure": "against",
    "induced": false,
    "reaction": {
      "line": 4444,
      "text": "タナベ「分かりました。じゃあ、向こうで」",
      "source": "R05 CSV 41",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 4444,
      "text": "タナベ「分かりました。じゃあ、向こうで」",
      "source": "R05 CSV 41",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 1,
    "object": "タナベさんの役所への誘い",
    "authorNote": "誘いに逆らう。動機は書かない",
    "reactionProse": "タナベさんは「分かりました。じゃあ、向こうで」と言いました。"
  },
  "SC-D7-01-C1/a": {
    "key": "SC-D7-01-C1/a",
    "scene": "SC-D7-01",
    "choiceId": "SC-D7-01-C1",
    "optionId": "a",
    "label": "窓口の係に「係さんにも、番号はあるんですか」と聞いてみる",
    "sourceLine": 4614,
    "place": "役所",
    "subject": "係",
    "action": "役所の窓口で、係の人に「係さんにも、番号はあるんですか」と尋ねました。",
    "headline": "窓口の係に、係自身の番号を尋ねた",
    "utterance": "係さんにも、番号はあるんですか",
    "axis": "K5",
    "direction": "person",
    "family": "clerk",
    "quietKind": null,
    "pressure": "neutral",
    "induced": false,
    "reaction": {
      "line": 4620,
      "text": "係「ずいぶん昔に、私も、ここで札を取りました。待っている人が、誰もいない日でした」",
      "source": "R05 CSV 40",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "reactionCandidate": {
      "line": 4620,
      "text": "係「ずいぶん昔に、私も、ここで札を取りました。待っている人が、誰もいない日でした」",
      "source": "R05 CSV 40",
      "use": true,
      "reason": "原文の連続した抜粋。表示確認の対象",
      "displayVerified": true,
      "verification": "実表示一致"
    },
    "status": "R10監修採用候補",
    "level": 2,
    "object": "係の番号",
    "authorNote": "",
    "reactionProse": "係の人は「ずいぶん昔に、私も、ここで札を取りました。待っている人が、誰もいない日でした」と答えました。"
  },
  "SC-D7-01-C1/b": {
    "key": "SC-D7-01-C1/b",
    "scene": "SC-D7-01",
    "choiceId": "SC-D7-01-C1",
    "optionId": "b",
    "label": "黙って呼ばれるのを待つ",
    "sourceLine": 4614,
    "place": "役所",
    "subject": "係",
    "action": "役所の待合で、黙って呼ばれるのを待ちました。",
    "headline": "",
    "utterance": null,
    "axis": "K5",
    "direction": "quiet",
    "family": "clerk",
    "quietKind": "observe",
    "pressure": "neutral",
    "induced": false,
    "reaction": null,
    "reactionCandidate": null,
    "status": "R10監修採用候補",
    "level": 1,
    "object": "",
    "authorNote": "",
    "reactionProse": null
  }
};
const eligibleCardEvents=valid.filter(branchValid).filter(e=>{
 const parent={
 'EP-01-C2':['EP-01-C1','a'],'EP-03-C2':['EP-03-C1','a'],'EP-04-C2':['EP-04-C1',['a','b','c']],
 'SC-AP-02-C2':['SC-AP-02-C1','c'],'SC-FS-03-C2':['SC-FS-03-C1','c'],'SC-D5-E3-C2':['SC-D5-E3-C1','a']
 }[e.choiceId];
 if(parent&&!([].concat(parent[1])).some(o=>hasPrior(e,parent[0],o)))return false;
 return !!cardTable[e.choiceId+'/'+e.optionId];
});
const cs=eligibleCardEvents.map(e=>{
 const c=cardTable[e.choiceId+'/'+e.optionId];
 return {...c,day:e.day,minute:e.minute??0,opportunity:e.opportunity??0,actionId:e.actionId??null,optional:e.actionId!=null,event:e,ref:c.key+'@'+e.day+'/'+(e.actionId??'main')};
});
// Remove impossible parent branches from displayed content, even where R04 accepts an input.
// R04 analysis is kept byte-for-byte as the decision layer. This does not certify a synthetic input as playable.
const allow=(e,id,op)=>eligibleCardEvents.some(x=>x.choiceId===id&&x.optionId===op&&x.day===e.day);
const visible=cs.filter(c=>c.choiceId==='SC-D6-N-C2'?allow(c.event,'SC-D6-N-C1','a'):c.choiceId==='SC-D2-N-C2'?allow(c.event,'SC-D2-N-C1','a'):true);
const cards=visible.filter((c,i)=>visible.findIndex(d=>d.ref===c.ref)===i);
const visitPlaces={};
for(const c of Object.values(cardTable))visitPlaces[c.scene]=c.place;
for(const a of done.values()){
 if(cards.some(c=>c.actionId===a.id))continue;
 let place=visitPlaces[a.scene],action=null;
 if(a.scene==='cross'&&a.crossed===true){place='晴町';action='川を渡って晴町を訪ねました。'}
 if(!place)continue;
 if(!action)action=a.scene.startsWith('SC-AP-')?place+'で弟子入りの体験を終えました。':place+'を訪ねました。';
 cards.push({ref:'visit:'+a.id,key:null,scene:a.scene,day:a.day,minute:a.start,opportunity:0,actionId:a.id,optional:true,place,subject:place,action,headline:action.replace(/。$/,''),axis:null,direction:null,family:'visit:'+a.scene,quietKind:null,pressure:'neutral',induced:false,reaction:null,event:{day:a.day,minute:a.start,opportunity:0},actionOnly:true});
}
const date=c=>c.day===0?'序章':kan[c.day]+'日目';
const chronological=(a,b)=>order(a.event,b.event)||a.ref.localeCompare(b.ref);
const independent=(a,b)=>a.family!==b.family&&a.scene!==b.scene;
const unpressured=c=>['neutral','against'].includes(c.pressure)&&!c.induced;
const short=c=>c.headline;
const line=c=>date(c)+'、'+c.place+'。'+c.action;
const invitation={
 'SC-D1-E1-C1/a':'accept','SC-D2-N-C1/a':'accept','SC-D2-N-C1/b':'decline',
 'SC-D3-M-C1/a':'accept','SC-D3-M-C1/b':'decline','SC-D6-N-C3/a':'accept','SC-D6-N-C3/b':'decline',
 'SC-D7-M-C1/a':'accept','SC-D7-M-C1/b':'decline'
};
const invitationTitle={
 'SC-D1-E1-C1/a':'ミオとの同行を選んだ','SC-D2-N-C1/a':'女将の隣に座った','SC-D2-N-C1/b':'宿で休むと答えた',
 'SC-D3-M-C1/a':'タナベに付き添った','SC-D3-M-C1/b':'タナベの付き添いを断った',
 'SC-D6-N-C3/a':'女将の隣に座った','SC-D6-N-C3/b':'立ったまま空を見た',
 'SC-D7-M-C1/a':'タナベと役所へ行くことにした','SC-D7-M-C1/b':'タナベに先に行ってもらった'
};
const invitationHeading=(a,b)=>invitationTitle[a.key]===invitationTitle[b.key]?'日を変えて'+invitationTitle[a.key]+'旅':invitationTitle[a.key]+'日と、'+invitationTitle[b.key]+'日';
const relationNames={
 self:'自分ならどうするかを考える',defer:'答えを本人に委ねる',suggest:'具体的な案を伝える',affirm:'相手の選択を肯定する',
 fulfill:'相手の望みに応える',help:'手を貸す',listen:'相手の話を聞く',inform:'知っていることを伝える',
 mechanism:'仕組みについて尋ねる',person:'人について尋ねる',place:'場所について尋ねる',
 try:'別の方法を試す',change:'元のものを別の体験に替えると答える',keep:'元のものを残すと答える'
};
// K5 person can also be looking at a person, not a question. Exclude it from question recurrence.
const mode=c=>({'SC-FS-03-C1/c':'lookPerson','SC-P06-C2/b':'ruleQuestion','SC-D1-M-C1/b':'practicalQuestion'}[c.key]||c.direction);
const silentAction=c=>/黙って|何も言わ|会釈だけ/.test(c.action);
const actualReply=new Set(['SC-P02-C1/c','SC-D3-N-C1/d','EP-08-C1/b','SC-AP-10-C1/b','EP-07-C1/c','SC-AP-06-C1/c']);
const modeTitle={self:'自分ならと考えた',defer:'答えを本人に委ねた',suggest:'具体的な案を伝えた',affirm:'肯定の言葉を返した',fulfill:'望まれたことに応えた',help:'手を貸した',listen:'話を聞いた',inform:'知っていることを伝えた',mechanism:'仕組みを尋ねた',person:'人の事情を尋ねた',place:'場所について尋ねた',try:'別の方法を試した',change:'別の体験に替えると答えた',keep:'そのまま残すと答えた'};
const named=(a,b)=>a.place===b.place?a.place:a.place+'と'+b.place;

const pairList=[];
function offer(a,b,kind,title,body,weight,question){
 if(a.ref===b.ref)return;
 pairList.push({a,b,kind,title,body,weight,question});
}
for(let i=0;i<cards.length;i++)for(let j=i+1;j<cards.length;j++){
 let [a,b]=[cards[i],cards[j]].sort(chronological);
 const da=mode(a),db=mode(b),ia=invitation[a.key],ib=invitation[b.key];
 const opts=Number(a.optional)+Number(b.optional);
 if(a.scene===b.scene&&a.actionId===b.actionId&&a.day===b.day){
  if(a.key==='SC-IN-01-C1/a'&&b.choiceId==='SC-IN-01-C2'){
   offer(a,b,'after_choice',b.optionId==='a'?'紐をほどいたあと、女将に謝った旅':short(b)+'旅','部屋を開けるという選択と、開けたあとで女将に返した言葉。この場面には二つの選択がありました。',67,'誰かとの約束や頼みと自分の行動がずれたとき、そのあとにどんな言葉を返したいですか。');
  }
  if(a.choiceId==='SC-HR-S8-C1'&&b.choiceId==='SC-HR-S8-C2'){
   offer(a,b,'after_choice',short(a)+'、'+short(b)+'旅','忠告への返事と、そのあとに取った行動は別々の選択として残っています。',60,'相手の忠告を聞いたあと、自分の行動を決めるとき、何を手がかりにしていますか。');
  }
  if(a.key==='SC-FS-03-C1/c'&&b.choiceId==='SC-FS-03-C2'){
   offer(a,b,'after_choice','ウツシを見ようとして、自分の見え方を答えた旅','レンズで誰かを見ようとしたあと、見えた自分について答えを返しています。',64,'誰かを知ろうとして、自分の見方にも気づいたのはどんなときですか。');
  }
  continue;
 }
 if(!independent(a,b))continue;
 // Actual invitation response, not merely unequal technical direction IDs.
 if(ia&&ib&&a.day!==b.day){
  if(ia===ib)offer(a,b,'invitation_same',invitationHeading(a,b),'別の日に、'+(ia==='accept'?'二つの誘いに応じました。':'二つの誘いにそのまま応じることはしませんでした。')+'',16,'日常で人から誘われたとき、何を手がかりに自分の過ごし方を決めていますか。');
  else offer(a,b,'invitation_contrast',invitationHeading(a,b),'二つの誘いへの返事は違っていました。人と過ごすかどうかを一つの答えにまとめず、場面ごとの選択として見ることができます。',68,'応じたい誘いと別の過ごし方を選びたい誘いには、どんな違いがありますか。');
 }
 if(silentAction(a)&&silentAction(b)&&a.day!==b.day){
  offer(a,b,'quiet_pair',named(a,b)+'で言葉を交わさなかった旅','別の日の二つの場面で、言葉を使わない選択がありました。'+(actualReply.has(a.key)&&actualReply.has(b.key)&&a.reaction&&b.reaction?'言葉を返さなくても、相手から言葉や仕草が続いた二つの場面です。':''),(new Set(cards.filter(silentAction).map(x=>x.family)).size>=3?73:26)+opts*3+12*Number(!!a.reaction)+12*Number(!!b.reaction),'日常で、言葉を交わさずに誰かと過ごす時間は、どんな時間ですか。');
 }
 if(opts>0&&a.axis&&a.axis===b.axis&&unpressured(a)&&unpressured(b)&&da===db&&relationNames[da]&&a.subject!==b.subject&&a.day!==b.day){
  const m=relationNames[da];
  offer(a,b,'repeat',named(a,b)+'で'+modeTitle[da]+'旅','別の日、別の相手や場所で、'+m+'という選択が重なりました。',48+opts*6,'日常で、'+m+'ことを選ぶのは、どんな場面ですか。');
 }
 // A concrete K2 contrast. Different action modes are not interpreted as contradictory personality.
 if(a.axis==='K2'&&b.axis==='K2'&&a.subject!==b.subject&&unpressured(a)&&unpressured(b)&&da!==db&&relationNames[da]&&relationNames[db]&&opts>0){
  offer(a,b,'consultation_contrast',modeTitle[da]+'場面と、'+modeTitle[db]+'場面','人と関わる場面で、'+relationNames[da]+'ことと、'+relationNames[db]+'ことの両方を選びました。',46+opts*7,'人に意見を求められたとき、相手の答えを待つことと自分から答えを返すことを、どう選び分けますか。');
 }
 if(a.choiceId==='SC-D3-N-C1'&&b.choiceId==='SC-D6-N-C2'){
  if(a.optionId==='c'&&b.optionId==='b')offer(a,b,'return_decision','自分で決めることと、聞いた言葉を伝えること','ゲンには本人の決定を返し、新しい客には聞いた言葉を伝えました。本人に決めてもらう返事と、聞いた言葉を伝える返事が並んでいます。',82,'誰かに答えを求められたとき、自分の意見と相手の判断をどう分けたいですか。');
  if(a.optionId==='b'&&b.optionId==='c')offer(a,b,'warn_and_care','先のことを伝え、今できることを勧めた旅','ゲンには起こりそうなことを伝え、新しい客には目の前の一食を勧めました。返した言葉の向きが違う二つの場面です。',82,'心配なことを伝えるときと、目の前でできることを勧めるとき、どんな言葉を選びますか。');
 }
 if((a.key==='SC-AP-10-C1/c'&&b.key==='SC-D2-E1-C1/b')||(b.key==='SC-AP-10-C1/c'&&a.key==='SC-D2-E1-C1/b')){
  offer(a,b,'speak_and_refuse','声をかける言葉と、撮影を断る言葉','銭湯では自分から客に声をかけ、写真屋では撮影を断る言葉を伝えました。言葉を使うことは同じでも、相手に伝えた内容は別でした。',79,'日常で自分から声をかけたいときと、はっきり希望を伝えたいとき、どんな違いがありますか。');
 }
 if(a.key==='SC-D1-N-C1/a'&&b.key==='SC-FS-01-C1/c'){
  offer(a,b,'plan_handoff','引き受けた店を、人に託した旅','店を出す意向を伝えたあと、祭りで店番を人に頼みました。役割を引き受けることと、一人で全部を行うことは、別の選択でした。',95,'日常で引き受けた役割のうち、誰かに頼ってよいと思うのはどんなことですか。');
 }
 if(a.axis==='OBS'&&b.axis==='OBS'&&da==='try'&&db==='try'){
  offer(a,b,'trial_pair',named(a,b)+'で別の方法を試した旅','道と天気という違う対象で、用意されたやり方とは別の方法を試す選択がありました。',56,'日常で自分から別の方法を試してみたいと思うのはどんなときですか。');
 }
 if(a.key==='SC-P03-C1/a'&&b.key==='SC-IN-01-C2/a'){
  offer(a,b,'warning_and_apology','忠告に従い、別の場面では謝った旅','序章の渡し守への返事と、開かずの間で女将に返した言葉。忠告に従うことと、開けたあとに言葉を返すことは別の出来事でした。',79,'日常で誰かの頼みに沿えなかったとき、そのあとどんな言葉を返したいですか。');
 }
 if(a.axis==='K6'&&b.axis==='K6'&&['keep','change'].includes(da)&&['keep','change'].includes(db)){
  offer(a,b,'hypothetical_compare',short(a)+'、'+short(b)+'旅',da===db?'味と時間という別の問いで、'+relationNames[da]+'方を選びました。':'味についての答えと、時間についての答えは異なりました。',50,'今の生活で、元のまま残したいものと、別の体験に替えたいものには、どんな違いがありますか。');
 }
 if(a.subject===b.subject&&a.day!==b.day&&a.optional&&b.optional&&['女将','ツグミ','タナベ','ゲン','ミオ','ウツシ','カオ','ニバン','ネジ','ワスレ','釣り人'].includes(a.subject)){
  offer(a,b,'same_person',short(a)+'、'+short(b)+'旅','同じ相手に対して、別の日にも選択がありました。',24,'日常で同じ相手と別の日に会ったとき、関わり方が変わるのはどんなときですか。');
 }
 if(a.key==='SC-D2-E1-C1/a'&&b.key==='SC-FS-03-C1/c'){
  offer(a,b,'viewpoint','写真の仕組みを尋ね、撮る人自身を見ようとした旅','写真の仕組みへの問いと、撮る人自身を見ようとした選択が、一つの旅にありました。',75,'日常で、物の仕組みを知ることが、その人の見方を知るきっかけになったのはどんなときですか。');
 }
 if(a.key==='SC-P03-C1/a'&&b.choiceId==='SC-IN-01-C2'){
  offer(a,b,'boundary_sequence',short(a)+'、'+short(b)+'旅','渡し守への返事と、開かずの間で女将に返した言葉。忠告を聞く場面だけでなく、そのあとの関わりにも選択がありました。',48,'誰かの頼みに沿えなかったとき、そのあとどんな言葉を返したいですか。');
 }
}

// R10: pressure describes the scene, never a person's virtue or independence.
const mainOpp=c=>!c.optional&&!c.induced&&c.pressure==='against'&&c.level>=1;
const mainMixed=c=>!c.optional&&c.pressure==='mixed'&&c.level>=1;
const pressured=c=>mainOpp(c)||mainMixed(c);
const priorityMain=cs=>cs.some(mainOpp)?mainOpp:pressured;
const priority=priorityMain(cards);
const along=c=>!c.induced&&['along','weak_along'].includes(c.pressure);
const optionalCards=cards.filter(c=>c.optional);
const meaningful=c=>!c.actionOnly&&c.level>=1;
const noun=c=>c.object||({'K4':'人との時間','K1':'相手の言葉','K2':'相手の相談','K5':'目の前のこと','K6':'自分ならどうするかという問い','K3':'引き受けた役割','OBS':'目の前の出来事'}[c.axis]||'その場での選択');
const nPair=(a,b)=>noun(a)===noun(b)?noun(a):noun(a)+'と、'+noun(b);
const invitationDomain=c=>!!invitation[c.key];
const boundaryMode=c=>({'SC-P03-C1/a':'heed','SC-P03-C1/b':'proceed','SC-EX01-C1/b':'heed','SC-HR-S8-C2/a':'heed','SC-HR-S8-C2/b':'proceed'}[c.key]||null);
const semantic=(a,b)=>a.choiceId!==b.choiceId&&a.family!==b.family;
const rel=[];
for(const p of pairList){
 const {a,b,kind}=p;
 if(kind==='repeat'&&(!meaningful(a)||!meaningful(b)))continue;
 if(kind==='consultation_contrast'&&!a.optional&&!b.optional&&a.optionId==='a'&&b.optionId==='a')continue;
 if(kind==='quiet_pair'&&(!meaningful(a)||!meaningful(b)))continue;
 if(kind==='same_person'&&(!meaningful(a)||!meaningful(b)))continue;
 if(kind==='invitation_same'||kind==='invitation_contrast'){
  if(!invitationDomain(a)||!invitationDomain(b))continue;
 }
 rel.push(p);
}
// Explicit invitation response counts, and warning responses. Mixed/induced scenes are never
// automatically counted as a rejection; a concrete act is required.
for(let i=0;i<cards.length;i++)for(let j=i+1;j<cards.length;j++){
 const [a,b]=[cards[i],cards[j]].sort(chronological);
 if(a.ref===b.ref||!semantic(a,b))continue;
 const ai=invitation[a.key],bi=invitation[b.key],am=boundaryMode(a),bm=boundaryMode(b);
 const add=(kind,weight)=>rel.push({a,b,kind,weight});
 if(ai&&bi&&a.day!==b.day)add(ai===bi?'invitation_same':'invitation_contrast',ai===bi?70:86);
 if(am&&bm&&!a.induced&&!b.induced&&a.day!==b.day&&a.pressure!=='mixed'&&b.pressure!=='mixed')add(am===bm?'boundary_repeat':'boundary_contrast',76);
 if(a.choiceId==='SC-P03-C1'&&b.choiceId==='SC-IN-01-C1'&&b.optional)add('two_warning_scenes',84);
 if(a.axis==='K5'&&b.axis==='K5'&&a.day!==b.day&&a.object&&b.object&&(a.optional||b.optional)&&['mechanism','person','place','ruleQuestion','practicalQuestion'].includes(mode(a))&&['mechanism','person','place','ruleQuestion','practicalQuestion'].includes(mode(b))&&mode(a)!==mode(b)&&meaningful(a)&&meaningful(b))add('inquiry_contrast',77);

 // Distinct actual warnings or invitations: contrast across domains only as a factual comparison.
 if((ai&&bm||bi&&am)&&!a.induced&&!b.induced&&a.pressure!=='mixed'&&b.pressure!=='mixed'&&a.day!==b.day)add('requests_and_warnings',63);
 if(a.axis==='K2'&&b.axis==='K2'&&a.subject!==b.subject&&meaningful(a)&&meaningful(b)&&!a.induced&&!b.induced){
  const ma=mode(a),mb=mode(b);
  if(ma===mb&&relationNames[ma])add('repeat',72);
  if(ma!==mb&&relationNames[ma]&&relationNames[mb]&&(a.optional||b.optional||a.optionId!=='a'||b.optionId!=='a'))add('consultation_contrast',78);
 }
}
const relationWeight={two_warning_scenes:88,inquiry_contrast:82,invitation_same:75,invitation_contrast:88,requests_and_warnings:69,boundary_repeat:82,boundary_contrast:90,repeat:68,consultation_contrast:82,quiet_pair:76,hypothetical_compare:82,after_choice:83,warning_and_apology:83,boundary_sequence:73,viewpoint:90,plan_handoff:100,trial_pair:78,speak_and_refuse:90,return_decision:82,warn_and_care:82,same_person:45};
const signal=c=>c.actionOnly?5:(c.level||0)*14+(c.reactionProse?10:0)+(c.optional?19:0)+(mainOpp(c)?70:mainMixed(c)?46:0)+(along(c)&&c.axis==='K1'?14:along(c)&&c.axis==='K4'?8:0)+(c.axis==='K2'&&c.level>=1?11:0)-(c.induced?13:0)-(c.key==='SC-P02-C1/a'?70:0);
const relSignal=c=>signal(c)-(mainOpp(c)?52:mainMixed(c)?32:0);
const invitationSummary=c=>({'SC-D1-E1-C1/a':'一緒に町を歩く','SC-D2-N-C1/a':'隣に座る','SC-D2-N-C1/b':'宿で休む','SC-D3-M-C1/a':'渡し場に付き添う','SC-D3-M-C1/b':'付き添いを断る','SC-D6-N-C3/a':'隣に座る','SC-D6-N-C3/b':'立ったまま空を見る','SC-D7-M-C1/a':'役所へ一緒に行く','SC-D7-M-C1/b':'先に行ってもらう'}[c.key]||'誘いに返事をする');
const past=c=>({'SC-D1-E1-C1/a':'一緒に町を歩いた','SC-D2-N-C1/a':'隣に座った','SC-D2-N-C1/b':'宿で休むと答えた','SC-D3-M-C1/a':'付き添った','SC-D3-M-C1/b':'付き添いを断った','SC-D6-N-C3/a':'隣に座った','SC-D6-N-C3/b':'立ったまま空を見た','SC-D7-M-C1/a':'一緒に役所へ行くと答えた','SC-D7-M-C1/b':'先に行ってもらった'}[c.key]||'誘いに返事をした');

const pScore=p=>{
 const {a,b,kind}=p;
 let n=(relationWeight[kind]||55)+relSignal(a)+relSignal(b);
 if(a.optional!==b.optional)n+=14;
 if(a.optional&&b.optional)n+=37;
 if((a.optional||b.optional)&&['repeat','consultation_contrast','quiet_pair','boundary_repeat','boundary_contrast','two_warning_scenes','inquiry_contrast','after_choice','viewpoint','plan_handoff','speak_and_refuse'].includes(kind))n+=19;
 if(a.day!==b.day)n+=6;
 if(a.subject!==b.subject)n+=7;
 if(a.level===0&&b.level===0)n-=25;
 if(a.key==='SC-P02-C1/a'||b.key==='SC-P02-C1/a')n-=40;
 if(kind==='invitation_same'&&invitation[a.key]==='accept')n+=7;
 // A weak main invitation pair must not erase an observed substantive optional relation.
 if(kind==='requests_and_warnings'&&(a.level===0||b.level===0))n-=28;
 if(kind==='requests_and_warnings'&&!a.optional&&!b.optional&&along(a)&&along(b)&&optionalCards.some(meaningful))n-=30;
 if(kind==='quiet_pair'&&a.reactionProse&&b.reactionProse)n+=15;
 if(kind==='repeat'&&mode(a)==='mechanism'&&[a,b].some(c=>c.level===0))n-=30;
 if(['invitation_same','invitation_contrast'].includes(kind)&&!a.optional&&!b.optional)n-=32;
 if(kind==='invitation_same'&&invitation[a.key]==='accept'&&optionalCards.some(meaningful))n-=12;
 if(kind==='consultation_contrast'&&!a.optional&&!b.optional)n-=22;
 if(['return_decision','warn_and_care','plan_handoff','viewpoint','speak_and_refuse'].includes(kind))n+=24;
 return n;
};
rel.sort((a,b)=>pScore(b)-pScore(a)||chronological(a.a,b.a)||chronological(a.b,b.b)||a.kind.localeCompare(b.kind));
let pair=rel[0]||null;
let selected=pair?[pair.a,pair.b]:[];
const sameVisit=(a,b)=>a.scene===b.scene&&a.actionId===b.actionId&&a.day===b.day;
function complement(c){
 const supports=selected.some(x=>semantic(c,x)&&((c.axis&&x.axis===c.axis)||(invitationDomain(c)&&invitationDomain(x))||(boundaryMode(c)&&boundaryMode(x))||(silentAction(c)&&silentAction(x))));
 return signal(c)+20*Number(supports)+10*Number(selected.every(x=>x.day!==c.day))+8*Number(selected.every(x=>x.subject!==c.subject));
}
while(selected.length<4){
 if(selected.length===3&&(!cards.some(priority)||selected.some(priority))&&(!optionalCards.length||selected.some(c=>c.optional)))break;
 let candidates=cards.filter(c=>!selected.some(x=>x.ref===c.ref)&&!selected.some(x=>sameVisit(x,c)));
 if(pair?.kind==='viewpoint')candidates=cards.filter(c=>!selected.some(x=>x.ref===c.ref)&&(!selected.some(x=>sameVisit(x,c))||c.choiceId==='SC-FS-03-C2'));
 if(!candidates.length)break;
 // One optional observation is guaranteed, even when the strongest relationship is in the main story.
 if(optionalCards.length&&!selected.some(c=>c.optional)&&selected.length>=2&&candidates.some(c=>c.optional))candidates=candidates.filter(c=>c.optional);
 // Retain an informative main-story resistance if it has not appeared in the two-card relationship.
 else if(selected.length>=2&&!selected.some(priority)&&candidates.some(priority)&&(!optionalCards.length||selected.some(c=>c.optional)))candidates=candidates.filter(priority);
 if(candidates.some(meaningful))candidates=candidates.filter(meaningful);
 candidates.sort((a,b)=>complement(b)-complement(a)||chronological(a,b));selected.push(candidates[0]);
}
selected.sort(chronological);
let anchor=pair?[pair.a,pair.b].sort((a,b)=>signal(b)-signal(a)||chronological(a,b))[0]:selected.slice().sort((a,b)=>signal(b)-signal(a)||chronological(a,b))[0];
// Phrase only the supported relationship; the two actual objects supply concrete content.
// Avoid injecting location names into titles to inflate variety. Titles express action relationship.
const modeTitle10={self:'自分ならどうするかを考えた',defer:'答えを本人に委ねた',suggest:'別の案を示した',affirm:'肯定の言葉を返した',fulfill:'相手の望みに応えた',help:'手を貸した',listen:'話を聞いた',inform:'知っていることを伝えた',mechanism:'理由を尋ねた',person:'人について尋ねた',place:'場所について尋ねた',try:'別の方法を試した',change:'別の体験に替えると答えた',keep:'元のまま残すと答えた',warn:'起こりそうなことを伝えた',care:'今できることを勧めた',time:'考える時間を勧めた',delegate:'判断を任せた'};
const modeNoun={self:'自分ならどうするかを考えること',defer:'本人に答えを委ねること',suggest:'別の案を示すこと',affirm:'肯定の言葉を返すこと',fulfill:'望みに応えること',help:'手を貸すこと',listen:'話を聞くこと',inform:'聞いたことを伝えること',mechanism:'理由を尋ねること',person:'人について尋ねること',place:'場所について尋ねること',try:'別の方法を試すこと',change:'別の体験に替えると答えること',keep:'元のまま残すと答えること',warn:'起こりそうなことを伝えること',care:'今できることを勧めること',time:'考える時間を勧めること',delegate:'判断を任せること'};
const invitationResponse=c=>invitation[c.key]==='accept'?'応じる':'そのまま応じない';
const quote=c=>c.utterance?'「'+c.utterance+'」':null;
const scope=(a,b)=>nPair(a,b)+'。';
function renderRelation(p){
 const {a,b,kind}=p,da=mode(a),db=mode(b),objects=nPair(a,b),obj=scope(a,b);
 const first=modeNoun[da]||'その場で答えること',second=modeNoun[db]||'その場で答えること';
 switch(kind){
 case 'invitation_same': {
  const yes=invitation[a.key]==='accept';
  return {title:past(a)===past(b)?(yes?'誘いに応じて、別の日にも隣に座った旅':'別の日にも同じ返事をした旅'):past(a)+'日と、'+past(b)+'日',summary:obj+(yes?'別々の誘いに応じ、相手と時間を過ごすことを選びました。':'別々の誘いに、そのまま応じるのではない返事をしました。')+'誰かとの関わり方は、誘いへの一つの返事だけでは決まりません。',question:yes?'誰かの誘いに応じた時間の中で、自分にとっても大切だったものは何ですか。':'誰かの誘いに応じないと決めたとき、相手との関わりをその後どう続けたいですか。'};
 }
 case 'invitation_contrast': return {title:past(a)+'日と、'+past(b)+'日',summary:obj+'一方の誘いには応じ、もう一方では違う過ごし方を選びました。相手と過ごすことを一律に決めず、場面によって返事が異なっていました。',question:'二つの誘いを振り返ると、応じたい時間と別の過ごし方を選びたい時間には、どんな違いがありましたか。'};
 case 'boundary_repeat': {const heed=boundaryMode(a)==='heed';return {title:heed?'忠告を受け止め、立ち止まった旅':'忠告を聞き、自分で先へ進むことを選んだ旅',summary:obj+(heed?'二つの場面で、忠告を受けて進むのを控えました。':'二つの場面で、忠告を聞いたうえで先へ進むことを求めたり選んだりしました。')+'その選択の理由は一つとは限りません。',question:heed?'忠告を受けて立ち止まるとき、どんな言葉なら自分の判断の助けになりますか。':'忠告を聞いてなお先へ進みたいとき、何を確かめてから決めたいですか。'};}
 case 'boundary_contrast':return {title:'忠告を受け止める時と、先へ進もうとする時',summary:obj+'忠告を受けた後の行動は同じではありませんでした。進むのを控えた場面と、先へ進もうとした場面が残っています。',question:'立ち止まることを選んだ時と先へ進もうとした時、何が違っていたと感じますか。'};
 case 'two_warning_scenes':return {title:a.optionId==='a'&&b.optionId==='b'?'忠告を聞いて、進むのを控えた二つの場面':a.optionId==='b'&&b.optionId==='a'?'止められたあとも、先へ進もうとした二つの場面':'忠告を受けた二つの場面で、違う返事をした旅',summary:obj+'渡し守への返事と、開かずの間で紐に手をかけるかどうかの選択でした。物語の先を知りたい気持ちもあり得るため、これだけで慎重さや大胆さを決めません。',question:'人から止められたとき、自分で確かめることと、相手の言葉を受け止めることをどう考えますか。'};
 case 'inquiry_contrast':return {title:objects.length<=28?objects+'について問いかけた旅':'違う対象に問いを向けた旅',summary:obj+'別々の対象について問いを向けました。目の前の仕組みだけではなく、別の出来事にも知りたいことがありました。',question:objects+'への問いを振り返ると、日常で質問したくなるのはどんなときですか。'};
 case 'requests_and_warnings':return {title:'誘いへの返事と、忠告への返事',summary:obj+'誘いを受けたときの選択と、止められたときの選択は、別々の出来事として残っています。どちらも人の言葉を受けて自分がどう答えるかという場面でした。',question:'誘われる時と止められる時、自分の返事を決めるうえでどんな違いがありますか。'};
 case 'quiet_pair':return {title:'言葉を足さずに過ごした時間',summary:obj+'別の日にも、言葉を足さない選択をしました。'+(a.reactionProse&&b.reactionProse&&actualReply.has(a.key)&&actualReply.has(b.key)?'言葉を返さない場面にも、相手の言葉や仕草が続いていました。':'沈黙の理由や相手がどう感じたかまで、同じだったとは決められません。'),question:'言葉にしないで過ごした時間の中で、どんなことが心に残っていますか。'};
 case 'repeat':return {title:da==='mechanism'&&a.object&&b.object&&nPair(a,b).length<=26?nPair(a,b)+'について尋ねた旅':da==='person'&&a.object&&b.object&&nPair(a,b).length<=26?nPair(a,b)+'について尋ねた旅':(modeTitle10[da]||'同じ方法を選んだ')+'旅',summary:obj+'違う相手や対象にも、'+first+'を選びました。'+(da==='mechanism'?'疑問に思ったことをそのままにせず、相手の言葉を聞く場面が重なっています。':da==='defer'?'答えそのものを返すのではなく、相手が選ぶ余地を残す返事でした。':da==='self'?'相手の話を一度、自分だったらどうするかという問いに置き直していました。':da==='person'?'物事だけでなく、そこにいた人のことも尋ねています。':'違う出来事に、同じ方法で向き合ったことが分かります。'),question:objects+'への返事を振り返ると、日常ではどんな場面で'+first+'を大切にしたいですか。'};
 case 'consultation_contrast':return {title:(modeTitle10[da]||'答えを返した')+'時と、'+(modeTitle10[db]||'別の返事をした')+'時',summary:obj+'相手との関わりの中で、'+first+'と、'+second+'の両方を選びました。いつも同じ答え方をしたわけではありません。',question:objects+'に向き合った二つの返事を振り返ると、日常で答えを返す方法を選ぶ手がかりは何ですか。'};
 case 'hypothetical_compare':return {title:da===db?(da==='keep'?'思い出をそのまま残すと答えた旅':'今とは違う体験に替えると答えた旅'):'味と時間で、違う答えを選んだ旅',summary:obj+'自分ならどうするかと尋ねられた二つの問いに、'+(da===db?'同じ方向の答えを返しました。':'違う方向の答えを返しました。')+'実際に何かを手放したのではなく、仮定の問いへの答えです。',question:'今の日常で、元のまま残しておきたいものと、別の経験に替えたいものには、どんな違いがありますか。'};
 case 'after_choice':return {title:a.scene==='SC-IN-01'?'選んだ行動と、そのあとに返した言葉':a.scene==='SC-HR-S8'?'忠告への返事と、その後の行動':'見ようとしたものと、見えたもの',summary:obj+'最初に取った行動と、その後に相手へ返した言葉は別の選択として残りました。'+(a.scene==='SC-IN-01'&&b.optionId==='a'?'紐をほどいたあと、謝る言葉を返しています。':a.scene==='SC-IN-01'?'開けたあと、目にしたものについて女将に言葉を返しています。':a.scene==='SC-FS-03'?'誰かを見ようとした先に自分自身の姿が映りました。':'理由を聞くことや返事をすることと、実際に取った行動を分けて振り返れます。'),question:a.scene==='SC-FS-03'?'誰かを知ろうとして、自分の見方にも気づいたのはどんな時ですか。':'自分で選んだ行動のあとで、相手に言葉を返すとき、何を伝えたいと思いますか。'};
 case 'warning_and_apology':case 'boundary_sequence':return {title:'忠告への返事と、開けたあとの言葉',summary:obj+'渡し守への返事と、女将へ返した言葉は別の場面でした。忠告を聞いてどうするか、そのあと相手とどう関わるかの両方が記録されています。',question:'誰かの頼みに沿わなかったあと、どんな関わり方を続けたいですか。'};
 case 'viewpoint':return {title:'仕組みを尋ね、撮る人自身を見ようとした旅',summary:obj+'写真の不思議を尋ねたあと、撮る人そのものを見ようとしました。物の仕組みだけでなく、その人の見方に触れる機会にもなっています。',question:'物の仕組みを知ろうとしたことが、別の人の見方に出会うきっかけになったのはどんな時ですか。'};
 case 'plan_handoff':return {title:'役割を引き受け、誰かに託した旅',summary:obj+'店を出す意向を伝え、祭りでは店番を人に頼みました。役割を引き受けることと一人で全てを行うことは、別の選択でした。',question:'自分が引き受けた役割のうち、誰かに頼ってもよいと思うのはどんなことですか。'};
 case 'speak_and_refuse':return {title:'声をかける言葉と、希望を伝える言葉',summary:obj+'自分から声をかけることと、自分が望まない撮影を断ることの両方を選びました。相手に向ける言葉でも、伝えたかった内容は異なっています。',question:'人に声をかけたい時と、自分の希望をはっきり伝えたい時には、どんな違いがありますか。'};
 case 'trial_pair':return {title:'用意された方法とは別の方法を試した旅',summary:obj+'違う対象に、別のやり方を試す選択をしました。結果が分かる前に試してみる場面が重なっています。',question:'自分で別の方法を試してみたいと感じるのはどんな時ですか。'};
 case 'return_decision':return {title:'答えを本人に返す言葉と、聞いた言葉を伝えること',summary:obj+'ゲンさんには本人の決定を返し、新しい客には聞いた言葉を伝えました。自分の意見を決めて返す以外の方法が二つありました。',question:'答えを求められたとき、知っていることを伝えることと、本人に判断を委ねることをどう分けたいですか。'};
 case 'warn_and_care':return {title:'先のことを伝え、今できることを勧めた旅',summary:obj+'ゲンさんには起こりそうなことを伝え、新しい客には目の前の一食を勧めました。相手に返す言葉は、これからのことと今できることに分かれていました。',question:'先の心配を伝える時と、今できることを勧める時、どんな言葉を選びたいですか。'};
 default:return {title:'同じ相手と、違う日に交わした選択',summary:obj+'同じ相手と別の日に関わり、その時々の選択が残っています。',question:'同じ人と過ごす時でも、関わり方が変わるのはどんな時ですか。'};
 }
}
const singleTitle=anchor?.level===2&&anchor.headline?anchor.headline+'旅':anchor?'七日町で選んだ言葉と行動':'まだ言葉にならない旅の記録';
const fallbackQ={K1:'相手の言葉を受けて自分で判断するとき、何を大切にしたいですか。',K2:'人から答えを求められたとき、どんな返事をしたいですか。',K3:'自分が引き受ける役割について、何を大切にしたいですか。',K4:'人と過ごす時間の中で、どんな時間が大切ですか。',K5:'疑問に感じたことのうち、何が心に残っていますか。',K6:'いま元のまま残したいものは何ですか。',OBS:'自分で試してみたいと思うのはどんな時ですか。'};
const rendered=pair?renderRelation(pair):null;
const title=rendered?.title||singleTitle;
let summary;
if(pair){
 const a=pair.a,b=pair.b,kind=pair.kind;
 // Concrete acts precede the interpretation. Use objects in the relation but never as a disconnected fragment.
 let interpretation=rendered.summary.slice(scope(a,b).length);
 if(kind==='after_choice'&&a.scene==='SC-HR-S8')interpretation='忠告への返事と、そのあと茶碗を前に取った行動は別々の選択でした。';
 if(kind==='invitation_same')interpretation=invitation[a.key]==='accept'?'誘われた相手と過ごすことを、別の場面でも選びました。':'誘われたままに動くのではなく、別々の場面で自分の過ごし方を選びました。';
 if(kind==='invitation_contrast')interpretation='誘いへの返事は、'+invitationSummary(a)+'ことと、'+invitationSummary(b)+'ことに分かれていました。人と関わることを一つの答えにまとめず、その場ごとに違う選択をしていました。';
 if(kind==='repeat')interpretation=nPair(a,b)+'について、'+(modeNoun[mode(a)]||'同じ応じ方')+'を選ぶ場面が重なりました。'+(mode(a)==='defer'?'相手が自分で答えを決める余地を残す返事でした。':mode(a)==='self'?'相手の迷いにすぐ答えを返すのでなく、自分だったらどうするかという問いに置き直していました。':'');
 if(kind==='consultation_contrast')interpretation='一つの返事では'+(modeNoun[mode(a)]||'その場で答えること')+'を、もう一つでは'+(modeNoun[mode(b)]||'別の方法で答えること')+'を選びました。相手への答えを一つの方法に決めていませんでした。';
 if(kind==='requests_and_warnings')interpretation='人から勧められる場面と、止められる場面の両方で、どう応じたかが残っています。';
 const actions=[a.action,b.action];
 summary=actions.join('')+'\n\n'+interpretation;
 // A third/fourth fact may reveal a second facet: only explicitly supported relationship.
 const refuse=selected.find(c=>invitation[c.key]==='decline'),care=selected.find(c=>c.axis==='K2'&&['care','help','affirm','listen','defer'].includes(c.direction));
 if(refuse&&care&&!(pair.a.ref===refuse.ref||pair.b.ref===refuse.ref)&&!(pair.a.ref===care.ref||pair.b.ref===care.ref))summary+='\n\n'+refuse.action+care.action+'誘いへの返事と、別の相手への言葉や行動は同じ選択ではありませんでした。';
 else if(refuse&&care){
  const extra=[refuse,care].filter(c=>!summary.includes(c.action));
  if(extra.length)summary+='\n\n'+extra.map(c=>c.action).join('')+'誘いへの返事と、別の場面で相手に返した言葉や行動の両方が残っています。';
 }

}else summary=anchor?anchor.action:'今回は、人物像を読み取れる選択の記録が十分にありません。';
const relationQ=pair&&['invitation_same','invitation_contrast'].includes(pair.kind)?(invitationSummary(pair.a)+'ことと、'+invitationSummary(pair.b)+'ことを振り返ると、日常で人の誘いにどう応じるかを決める手がかりは何ですか。'):pair?.kind==='consultation_contrast'?(nPair(pair.a,pair.b)+'についての二つの返事を振り返ると、'+(modeNoun[mode(pair.a)]||'一つの返事をすること')+'と、'+(modeNoun[mode(pair.b)]||'別の返事をすること')+'を、日常ではどう選び分けますか。'):rendered?.question;
const q=relationQ||(anchor?(quote(anchor)?quote(anchor)+'と答えた場面を振り返ると、':anchor.object?anchor.object+'について振り返ると、':'')+(fallbackQ[anchor.axis]||'日常のどんな場面を思い出しますか。'):'この旅を終えた今、日常に戻って大切にしたいことは何ですか。');
// Concrete objects and relationship are the summary. Full action/reaction evidence below.
const reactionCards=selected.filter(c=>c.reaction?.use&&c.reactionProse).sort((a,b)=>Number(!!pair&&[pair.a.ref,pair.b.ref].includes(b.ref))-Number(!!pair&&[pair.a.ref,pair.b.ref].includes(a.ref))||signal(b)-signal(a)||chronological(a,b)).slice(0,2);
const chapterMap=new Map();
for(const c of selected){
 const heading=date(c)+'・'+c.place;
 let ch=chapterMap.get(heading);
 if(!ch){ch={heading,paragraph:'',evidence:[],actionIds:[]};chapterMap.set(heading,ch)}
 const inLead=summary.includes(c.action);
 const body=(inLead?'':c.action)+(reactionCards.includes(c)?(inLead?'':'\n')+c.reactionProse:'');
 if(!body){if(!ch.paragraph)chapterMap.delete(heading);continue;}
 ch.paragraph+=(ch.paragraph?'\n\n':'')+body;
 if(c.key)ch.evidence.push(cite({...c.event,family:c.family,label:c.label}));
 if(c.actionId!=null&&!ch.actionIds.includes(c.actionId))ch.actionIds.push(c.actionId);
}
result.cardPresentation={version:'R10-5',kind:pair?.kind||'observation',cards:selected.map(c=>({ref:c.ref,key:c.key,day:c.day,scene:c.scene,actionId:c.actionId,optional:c.optional,place:c.place,subject:c.subject,action:c.action,axis:c.axis,direction:c.direction,family:c.family,pressure:c.pressure,actionOnly:!!c.actionOnly,level:c.level??null,object:c.object||null})),relation:pair?{kind:pair.kind,refs:[pair.a.ref,pair.b.ref],text:summary}:null,reactions:reactionCards.map(c=>({key:c.key,day:c.day,ref:c.ref,...c.reaction,prose:c.reactionProse})),available:cards.length,optionalAvailable:optionalCards.length,questionAnchor:anchor?.ref??null,scoringPartial:result.partial,originalTitle:result.title,originalSummary:result.summary,originalSummaryEvidence:result.summaryEvidence};
result.title=title;result.summary=summary;result.summaryEvidence=selected.filter(c=>c.key).map(c=>cite({...c.event,family:c.family,label:c.label}));
result.chapters=[...chapterMap.values()].filter(c=>c.evidence.length);
result.perspectives=[...chapterMap.values()].filter(c=>!c.evidence.length).map(c=>({...c,heading:'訪問記録｜'+c.heading}));
result.observation=q+'\n\n七日間の選択から描いた物語上の人物像です。行かなかった場所や選ばなかったことを、あなたの欠点とは見なしません。';
result.partial=new Set(cards.map(c=>c.family)).size<3;

{

// R12 presentation only. Neither the simulator's metadata nor a personality score is an input.
const F12={
  "SC-P02-C1/b": "問う",
  "SC-P02-C1/c": "黙る",
  "SC-P03-C1/a": "止まる",
  "SC-P03-C1/b": "進む",
  "SC-P03a-C1/a": "問う",
  "SC-P03a-C1/b": "黙る",
  "SC-P06-C2/a": "問う",
  "SC-P06-C2/b": "問う",
  "SC-D1-M-C1/a": "問う",
  "SC-D1-M-C1/b": "問う",
  "SC-D1-M-C1/c": "問う",
  "SC-D1-M-C1/d": "黙る",
  "SC-D1-E1-C1/a": "沿う",
  "SC-D1-E2-C1/b": "伝える",
  "SC-D2-E1-C1/a": "問う",
  "SC-D2-N-C1/a": "沿う",
  "SC-D2-N-C1/b": "断る",
  "SC-D3-M-C1/a": "沿う",
  "SC-D3-M-C1/b": "断る",
  "SC-D3-E1-C1/b": "問う",
  "SC-D3-E1-C1/c": "黙る",
  "SC-D3-N-C1/a": "伝える",
  "SC-D3-N-C1/b": "伝える",
  "SC-D3-N-C1/c": "委ねる",
  "SC-D3-N-C1/d": "聞く",
  "SC-D4-E1-C1/a": "問う",
  "SC-D4-E1-C1/b": "問う",
  "SC-D4-E1-C1/c": "黙る",
  "SC-D5-E2-C1/c": "黙る",
  "SC-FS-02-C1/b": "伝える",
  "SC-FS-02-C1/c": "伝える",
  "SC-FS-03-C1/d": "問う",
  "SC-D5-N-C1/b": "黙る",
  "SC-D6-N-C2/a": "伝える",
  "SC-D6-N-C2/b": "伝える",
  "SC-D6-N-C2/c": "伝える",
  "SC-D6-N-C3/a": "沿う",
  "SC-D6-N-C3/b": "断る",
  "SC-D6-N-C5/a": "問う",
  "SC-D6-N-C5/b": "問う",
  "SC-IN-01-C1/a": "進む",
  "SC-IN-01-C1/b": "止まる",
  "SC-IN-01-C2/c": "問う",
  "EP-03-C1/b": "問う",
  "SC-AP-02-C1/b": "伝える",
  "SC-AP-02-C1/d": "委ねる",
  "SC-AP-06-C1/a": "伝える",
  "SC-AP-06-C1/b": "伝える",
  "SC-AP-06-C1/c": "聞く",
  "SC-AP-06-C1/d": "問う",
  "EP-05-C1/a": "問う",
  "EP-05-C1/b": "黙る",
  "EP-05-C1/c": "問う",
  "SC-AP-01-C1/b": "伝える",
  "SC-AP-03-C1/a": "伝える",
  "SC-AP-03-C1/b": "伝える",
  "SC-AP-07-C1/d": "委ねる",
  "SC-AP-09-C1/d": "問う",
  "EP-07-C1/c": "黙る",
  "SC-AP-10-C1/b": "黙る",
  "EP-08-C1/a": "問う",
  "EP-08-C1/b": "黙る",
  "SC-EX01-C1/a": "進む",
  "SC-EX01-C1/b": "止まる",
  "SC-HR-01a-C1/c": "問う",
  "SC-HR-S0-C1/a": "問う",
  "SC-HR-S1〜S6-C2/a": "伝える",
  "SC-HR-S1〜S6-C2/b": "伝える",
  "SC-HR-S1〜S6-C3/b": "黙る",
  "SC-HR-S1〜S6-C4/a": "伝える",
  "SC-HR-S1〜S6-C4/b": "黙る",
  "SC-HR-S7-C1/b": "問う",
  "SC-HR-S8-C1/a": "問う",
  "SC-HR-S8-C2/a": "止まる",
  "SC-HR-S8-C2/b": "進む",
  "SC-D7-M-C1/a": "沿う",
  "SC-D7-M-C1/b": "断る",
  "SC-D7-01-C1/a": "問う",
  "SC-D7-01-C1/b": "黙る",
  "SC-D1-E2-C1/a": "手を貸す",
  "SC-FS-02-C1/a": "手を貸す",
  "SC-AP-02-C1/a": "手を貸す",
  "SC-AP-01-C1/a": "手を貸す",
  "SC-AP-10-C1/d": "手を貸す"
},X12={
  "X01": {
    "id": "X01",
    "a": "問う",
    "b": "断る",
    "title": "問いを向けることと、誘いへの自分の返事",
    "body": "問いを向けることと誘いに応じることは別の選択であり、尋ねる場面があっても、すべての誘いに応じたわけではありませんでした。",
    "question": "日常で、知りたいことを尋ねる時と、誘いに違う返事をする時には、何を大切にしていますか。"
  },
  "X02": {
    "id": "X02",
    "a": "問う",
    "b": "沿う",
    "title": "誘いに応じることと、自分から尋ねること",
    "body": "人の誘いに応じることと、自分から問いを向けることが、同じ旅の中で両立していました。",
    "question": "誰かの誘いに応じる時でも、自分から確かめたいのはどんなことですか。"
  },
  "X03": {
    "id": "X03",
    "a": "黙る",
    "b": "伝える",
    "title": "言葉を足さない時と、言葉を返す時",
    "body": "言葉を足さずに過ごす時間も、相手に具体的な言葉を返す場面もあり、言葉を使う場面は一様ではありませんでした。",
    "question": "言葉を返したい時と、言葉にせずに過ごしたい時には、どんな違いがありますか。"
  },
  "X04": {
    "id": "X04",
    "a": "黙る",
    "b": "沿う",
    "title": "誘いに応じる時間と、言葉を足さない時間",
    "body": "誘いに応じる選択と言葉を足さずに過ごす選択は、誰かと時間を過ごすことと言葉を交わすことが別の行動であることを示しています。",
    "question": "誰かと一緒にいる時、言葉がなくても大切にできるのはどんな時間ですか。"
  },
  "X05": {
    "id": "X05",
    "a": "黙る",
    "b": "断る",
    "title": "誘いへの返事と、言葉を足さない時間",
    "body": "誘いにそのまま応じない返事と言葉を足さずに過ごす行動には、その場に関わる二つの異なる形がありました。",
    "question": "人と過ごす時間や言葉を選ぶ時、何が手がかりになりますか。"
  },
  "X06": {
    "id": "X06",
    "a": "伝える",
    "b": "断る",
    "title": "相手に返す言葉と、誘いへの自分の返事",
    "body": "自分への誘いにそのまま応じない場面があっても、別の場面では相手に具体的な言葉を返していました。",
    "question": "相手に言葉を返す時と、自分への誘いに返事をする時、どんな違いがありますか。"
  },
  "X07": {
    "id": "X07",
    "a": "伝える",
    "b": "沿う",
    "title": "誘いに応じることと、言葉を返すこと",
    "body": "誘いに応じる行動と、自分の言葉を相手に返す行動という、二つの形で人と関わりました。",
    "question": "誰かと関わる時、そばにいることや言葉を返すことを、どう使い分けたいですか。"
  },
  "X08": {
    "id": "X08",
    "a": "委ねる",
    "b": "断る",
    "title": "相手の判断を本人に返し、自分への誘いに答えた旅",
    "body": "相手には本人が決める余地を残す返事をし、自分への誘いにはそのまま応じない返事をしたという、誰が選ぶかが異なる二つの場面でした。",
    "question": "人の決めごとと、自分の決めごと。その境目を、日常ではどんな時に意識しますか。"
  },
  "X09": {
    "id": "X09",
    "a": "委ねる",
    "b": "伝える",
    "title": "本人に判断を返す言葉と、具体的な言葉",
    "body": "相手への返事には、本人が決める余地を残す方法と、自分の言葉を返す方法がありました。",
    "question": "誰かに返事をする時、本人に判断を委ねたい時と、自分の言葉を返したい時には、どんな違いがありますか。"
  },
  "X10": {
    "id": "X10",
    "a": "聞く",
    "b": "問う",
    "title": "話を聞く場面と、問いを向ける場面",
    "body": "相談の場で言葉を返さないことと、別の場面で自分から問いを向けることは、話への異なる応じ方でした。",
    "question": "話を聞いていたい時と、尋ねたくなる時、何が違うと感じますか。"
  },
  "X11": {
    "id": "X11",
    "a": "止まる",
    "b": "問う",
    "title": "忠告を受けて控えたことと、問いを向けたこと",
    "body": "忠告を受けて行動を控えることと、別の場面で言葉によって尋ねることが、同じ旅の中で両立していました。",
    "question": "行動を控えることを選んだ時でも、知りたいと思うのはどんなことですか。"
  },
  "X12": {
    "id": "X12",
    "a": "進む",
    "b": "問う",
    "title": "忠告を聞いた後の選択と、問いを向けること",
    "body": "忠告の後も行動を求めたり選んだりする場面と、別の場面で言葉によって尋ねる場面があり、行動を求めることと問うことは別の方法でした。",
    "question": "人の言葉を聞いた後、自分で試したい時と、尋ねたい時には何が違いますか。"
  },
  "X13": {
    "id": "X13",
    "a": "止まる",
    "b": "伝える",
    "title": "忠告を受ける側と、言葉を返す側",
    "body": "忠告を受けて行動を控えた場面と、相手に具体的な言葉を返した場面は、言葉を受け取る側と返す側の違いを表しています。",
    "question": "忠告を受ける時と誰かに言葉を返す時、それぞれどんなことを大切にしたいですか。"
  },
  "X14": {
    "id": "X14",
    "a": "進む",
    "b": "黙る",
    "title": "忠告の後に求めた行動と、言葉を足さない時間",
    "body": "忠告の後も行動を求めたり選んだりした場面と、別の場面で言葉を足さずに過ごした場面では、行動の意味や理由まで同じとは言えません。",
    "question": "自分から行動を求めたい時と、言葉を足さずにいたい時には、何が違いますか。"
  },
  "X15": {
    "id": "X15",
    "a": "沿う",
    "b": "断る",
    "title": "応じた誘いと、違う返事をした誘い",
    "body": "誘いに応じる場面と、そのまま応じない返事をした場面があり、人と過ごす時間について一律の返事をしていたわけではありませんでした。",
    "question": "応じたい誘いと違う過ごし方を選びたい誘いは、日常ではどう見分けていますか。"
  },
  "X16": {
    "id": "X16",
    "a": "問う",
    "b": "伝える",
    "title": "尋ねる言葉と、相手に返す言葉",
    "body": "自分から尋ねる言葉と相手に具体的な言葉を返す行動には、言葉を受け取る側と返す側という異なる関わり方がありました。",
    "question": "日常で、自分から尋ねたくなる時と、相手に言葉を返したくなる時には、何が違いますか。"
  },
  "X17": {
    "id": "X17",
    "a": "手を貸す",
    "b": "問う",
    "title": "手を動かすことと、問いを向けること",
    "body": "相手に具体的な行為を返す場面と、自分から尋ねる場面がありました。",
    "question": "誰かに手を貸したい時と、自分から尋ねたい時には、どんな場面を思い浮かべますか。"
  },
  "X18": {
    "id": "X18",
    "a": "手を貸す",
    "b": "黙る",
    "title": "手を動かすことと、言葉を足さない時間",
    "body": "相手に具体的な行為を返した場面も、言葉を足さずに過ごした場面もありました。",
    "question": "人と過ごす時に、手を動かしたい時と言葉を足さずにいたい時には、何が違いますか。"
  },
  "X19": {
    "id": "X19",
    "a": "手を貸す",
    "b": "断る",
    "title": "手を貸す場面と、誘いへの返事",
    "body": "相手に具体的な行為を返した場面があり、自分への誘いにはそのまま応じない返事をした場面もありました。",
    "question": "誰かに手を貸す時と、自分への誘いに返事をする時、何を大切にしたいですか。"
  }
};
const facets12=cards.filter(c=>c.key&&F12[c.key]).map(c=>({...c,facet:F12[c.key]}));
const groups12={};
for(const c of facets12)(groups12[c.facet]??=[]).push(c);
const night12=(a,b)=>a.day===6&&b.day===6&&a.scene==='SC-D6-N'&&b.scene==='SC-D6-N'&&a.actionId===b.actionId&&([a.choiceId,b.choiceId].includes('SC-D6-N-C3')&&[a.choiceId,b.choiceId].includes('SC-D6-N-C5'));
const separate12=(a,b)=>a.ref!==b.ref&&a.choiceId!==b.choiceId&&(independent(a,b)||night12(a,b));
const strength12=c=>{
 let n=12+Number(c.level===2)*8+Number(c.optional)*9+Number(c.reactionProse!=null)*5;
 if(!c.optional&&c.optionId!=='a')n+=7;
 if(!c.optional&&c.pressure==='against')n+=7;
 if(c.induced||c.pressure==='mixed')n-=9;
 if(c.level===0)n-=15;
 // Returning someone's decision is a specific observed response, not a generic question.
 if(c.facet==='委ねる')n+=21;
 if(c.facet==='聞く')n+=7;
 return n;
};
const best12=cs=>cs.slice().sort((a,b)=>strength12(b)-strength12(a)||chronological(a,b));
const support12=(f,c,other)=>best12((groups12[f]||[]).filter(x=>x.ref!==c.ref&&x.choiceId!==c.choiceId&&independent(x,c)&&separate12(x,other)&&!(x.induced||x.pressure==='mixed')));
const warning12=c=>['止まる','進む'].includes(c.facet);
function validPair12(a,b){
 if(!separate12(a,b))return false;
 if(a.facet===b.facet)return false;
 // The default prologue stop is contextual, never the sole primary evidence.
 if(a.key==='SC-P03-C1/a'||b.key==='SC-P03-C1/a')return false;
 // Mixed encouragement to explore: report actual action, never use it alone to show "going ahead".
 if([a,b].some(c=>c.facet==='進む'&&(c.pressure==='mixed'||c.induced)&&!support12(c.facet,c,c===a?b:a).length))return false;
 // A mixed "stop" is a concrete decision, not evidence of compliance as a trait.
 return true;
}


// R16 design priors: no synthetic population frequency is used at runtime.
// Directional prompting is not evidence of a personality tendency.
const TAG16={
  "SC-P02-C1/b": [
    "T7"
  ],
  "SC-P02-C1/c": [
    "T5"
  ],
  "SC-P03-C1/a": [
    "T6"
  ],
  "SC-P03-C1/b": [
    "T6"
  ],
  "SC-P03a-C1/a": [
    "T1",
    "T3"
  ],
  "SC-P03a-C1/b": [
    "T1"
  ],
  "SC-P06-C2/a": [
    "T3",
    "T7"
  ],
  "SC-P06-C2/b": [
    "T6"
  ],
  "SC-D1-M-C1/a": [
    "T3"
  ],
  "SC-D1-M-C1/b": [
    "T3"
  ],
  "SC-D1-M-C1/c": [
    "T7"
  ],
  "SC-D1-M-C1/d": [],
  "SC-D1-E1-C1/a": [
    "T5"
  ],
  "SC-D1-E2-C1/b": [
    "T3",
    "T7"
  ],
  "SC-D2-E1-C1/a": [
    "T7"
  ],
  "SC-D2-N-C1/a": [
    "T5"
  ],
  "SC-D2-N-C1/b": [
    "T5"
  ],
  "SC-D3-M-C1/a": [
    "T5",
    "T1"
  ],
  "SC-D3-M-C1/b": [
    "T5",
    "T1"
  ],
  "SC-D3-E1-C1/b": [
    "T1",
    "T7"
  ],
  "SC-D3-E1-C1/c": [
    "T1"
  ],
  "SC-D3-N-C1/a": [
    "T4",
    "T1"
  ],
  "SC-D3-N-C1/b": [
    "T4",
    "T1"
  ],
  "SC-D3-N-C1/c": [
    "T4",
    "T1"
  ],
  "SC-D3-N-C1/d": [
    "T4",
    "T1"
  ],
  "SC-D4-E1-C1/a": [
    "T3",
    "T7"
  ],
  "SC-D4-E1-C1/b": [
    "T1",
    "T3"
  ],
  "SC-D4-E1-C1/c": [],
  "SC-D5-E2-C1/c": [],
  "SC-FS-02-C1/b": [
    "T4"
  ],
  "SC-FS-02-C1/c": [
    "T4"
  ],
  "SC-FS-03-C1/d": [
    "T7"
  ],
  "SC-D5-N-C1/b": [
    "T1"
  ],
  "SC-D6-N-C2/a": [
    "T4"
  ],
  "SC-D6-N-C2/b": [
    "T4"
  ],
  "SC-D6-N-C2/c": [
    "T4"
  ],
  "SC-D6-N-C3/a": [
    "T5"
  ],
  "SC-D6-N-C3/b": [
    "T5"
  ],
  "SC-D6-N-C5/a": [
    "T3"
  ],
  "SC-D6-N-C5/b": [
    "T3",
    "T1"
  ],
  "SC-IN-01-C1/a": [
    "T6"
  ],
  "SC-IN-01-C1/b": [
    "T6"
  ],
  "SC-IN-01-C2/c": [
    "T2",
    "T3"
  ],
  "EP-03-C1/b": [
    "T2"
  ],
  "SC-AP-02-C1/b": [
    "T2",
    "T4"
  ],
  "SC-AP-02-C1/d": [
    "T2",
    "T4"
  ],
  "SC-AP-06-C1/a": [
    "T4"
  ],
  "SC-AP-06-C1/b": [
    "T4"
  ],
  "SC-AP-06-C1/c": [
    "T4"
  ],
  "SC-AP-06-C1/d": [
    "T4",
    "T3"
  ],
  "EP-05-C1/a": [
    "T2"
  ],
  "EP-05-C1/b": [],
  "EP-05-C1/c": [
    "T7"
  ],
  "SC-AP-01-C1/b": [
    "T2",
    "T4"
  ],
  "SC-AP-03-C1/a": [
    "T8",
    "T4"
  ],
  "SC-AP-03-C1/b": [
    "T8",
    "T4"
  ],
  "SC-AP-07-C1/d": [
    "T2",
    "T4"
  ],
  "SC-AP-09-C1/d": [
    "T3"
  ],
  "EP-07-C1/c": [],
  "SC-AP-10-C1/b": [],
  "EP-08-C1/a": [
    "T7"
  ],
  "EP-08-C1/b": [
    "T5"
  ],
  "SC-EX01-C1/a": [
    "T6",
    "T1"
  ],
  "SC-EX01-C1/b": [
    "T6",
    "T1"
  ],
  "SC-HR-01a-C1/c": [
    "T7"
  ],
  "SC-HR-S0-C1/a": [
    "T8",
    "T7"
  ],
  "SC-HR-S1〜S6-C2/a": [
    "T4"
  ],
  "SC-HR-S1〜S6-C2/b": [
    "T4"
  ],
  "SC-HR-S1〜S6-C3/b": [
    "T5"
  ],
  "SC-HR-S1〜S6-C4/a": [
    "T1"
  ],
  "SC-HR-S1〜S6-C4/b": [
    "T1",
    "T5"
  ],
  "SC-HR-S7-C1/b": [
    "T8"
  ],
  "SC-HR-S8-C1/a": [
    "T6"
  ],
  "SC-HR-S8-C2/a": [
    "T6",
    "T8"
  ],
  "SC-HR-S8-C2/b": [
    "T6"
  ],
  "SC-D7-M-C1/a": [
    "T5"
  ],
  "SC-D7-M-C1/b": [
    "T5"
  ],
  "SC-D7-01-C1/a": [
    "T3"
  ],
  "SC-D7-01-C1/b": [
    "T8"
  ],
  "SC-D1-E2-C1/a": [
    "T9",
    "T3"
  ],
  "SC-FS-02-C1/a": [
    "T9",
    "T4"
  ],
  "SC-AP-02-C1/a": [
    "T9",
    "T2",
    "T4"
  ],
  "SC-AP-01-C1/a": [
    "T9",
    "T2",
    "T4"
  ],
  "SC-AP-10-C1/d": [
    "T9"
  ]
},TN16={
  "T1": "渡ること、残ること、見送ること",
  "T2": "思い出や、なくしたもの、言えなかったこと",
  "T3": "出会った人の事情や、その人への問い",
  "T4": "相手の相談や求めへの応答",
  "T5": "一緒に過ごす誘いや時間",
  "T6": "忠告や町の決まり",
  "T7": "この町の不思議",
  "T8": "待つことや時間そのもの",
  "T9": "具体的な手仕事や手助け"
},READ16={
  "X01": {
    "a": "知りたいことと、人の誘いへの返事を、別々に考えていたのかもしれません。",
    "b": "あるいは、誘いに応じるかどうかより、その場で気になったことに目を向けていたのかもしれません。",
    "title": "問いを持ち、誘いには自分の返事を",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T1": "渡る人をめぐり、問いと自分の返事を残す旅",
      "T3": "人の事情を尋ね、誘いには自分の返事を"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    }
  },
  "X02": {
    "a": "人の誘いに応じることと、自分の疑問を持つことは、あなたにとって別々に選べるものだったのかもしれません。",
    "b": "あるいは、人との時間よりも、その時々の出来事そのものが、選択の手がかりだったのかもしれません。",
    "title": "誘いを受けても、問いは自分から",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T1": "渡る人、残る人をめぐり、問いを持った旅",
      "T3": "人の事情にふれ、自分の問いを持つ旅",
      "T5": "一緒に過ごす時間にも、問いを持つ旅"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    },
    "themeReadings": {
      "T1": [
        "誰かがどこへ行くのか、どう過ごすのかという場面に、ただ流れに沿うだけでなく、自分でも確かめたいことがあったのかもしれません。",
        "あるいは、渡ることや残ることが話題になったそれぞれの場面で、気になっていたことは違ったのかもしれません。"
      ]
    }
  },
  "X03": {
    "a": "言葉を添えたい時と、言葉を足さずにいたい時を分けていたのかもしれません。",
    "b": "あるいは、相手との関わり方よりも、その場で何をするかに合わせて言葉を選んでいたのかもしれません。",
    "title": "言葉にする時、言葉を置く時",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T1": "渡る人をめぐる、言葉のある時とない時",
      "T2": "思い出をめぐり、言葉を返す時と置く時",
      "T4": "相手の話に、言葉を返す時と置く時",
      "T5": "一緒にいる時間にも、言葉の違いがある"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    },
    "themeReadings": {
      "T1": [
        "渡る人や残る人がいる場面で、言葉をかけることだけが関わりではないと思っていたのかもしれません。",
        "あるいは、見ているだけでいたい場面と、言葉を返したい場面では、気にかかっていたことが違ったのかもしれません。"
      ]
    }
  },
  "X04": {
    "a": "人との時間を選ぶことに、いつも会話が必要とは感じなかったのかもしれません。",
    "b": "あるいは、誘いに応じる時間と、一人でも静かにいられる時間の両方に意味があったのかもしれません。",
    "title": "言葉だけではない、人との時間",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T1": "渡る人をめぐる、言葉だけではない時間",
      "T5": "一緒に過ごす時間に、言葉だけを求めない旅"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    }
  },
  "X05": {
    "a": "誰かと関わる時に、言葉や時間を自分のペースで選びたかったのかもしれません。",
    "b": "あるいは、誘いへの返事と無言で過ごしたことは、その場ごとの別の理由からだったのかもしれません。",
    "title": "自分の歩幅で関わる時間",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T1": "渡る人をめぐり、自分の時間を選ぶ旅",
      "T5": "一緒に過ごす時間への、自分の返事"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    }
  },
  "X06": {
    "a": "相手に意見を返すことと、自分への誘いに答えることを分けて考えていたのかもしれません。",
    "b": "あるいは、どこまで相手と関わるかは、何を求められた場面かによって違っていたのかもしれません。",
    "title": "人には言葉を、自分には返事を",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T1": "渡る人をめぐり、言葉を返し、誘いには答える旅"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    }
  },
  "X07": {
    "a": "人との関わりを、言葉だけでも一緒にいることだけでも捉えていなかったのかもしれません。",
    "b": "あるいは、誘いに応じる時と自分の言葉を返す時で、それぞれの場面の流れを大切にしていたのかもしれません。",
    "title": "そばにいることも、言葉を返すことも",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T1": "渡る人をめぐる、言葉と同行の旅",
      "T5": "一緒に過ごす時間に、自分の言葉もある旅"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    },
    "themeReadings": {
      "T1": [
        "渡る人や残る人がいる場面で、その人と時間を過ごすことも、自分の言葉を返すことも、関わり方として大切だったのかもしれません。",
        "あるいは、人の行き先への思いより、相手がその時何を話し、何を頼んだかに応じていたのかもしれません。"
      ]
    }
  },
  "X08": {
    "a": "相手が決めることと、自分が決めることの境目を意識していたのかもしれません。",
    "b": "あるいは、相手に判断を返したことと誘いへの返事は、それぞれ別の事情によるものだったのかもしれません。",
    "title": "選ぶ余地を残す旅",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T1": "残ることと渡ること、それぞれの決めごと",
      "T5": "人の時間と、自分の時間を選ぶ余地"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    }
  },
  "X09": {
    "a": "何を言うかだけでなく、誰が最後に決めるかも気にかけていたのかもしれません。",
    "b": "あるいは、迷いの内容によって、自分の意見を返すことと判断を本人に返すことを選んでいたのかもしれません。",
    "title": "言葉と判断、二つの返し方",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T2": "思い出にまつわる、二つの答え方",
      "T4": "相手の相談に、答えを返す時と判断を返す時",
      "T1": "残るかどうかをめぐる、答え方の違い"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    },
    "themeReadings": {
      "T4": [
        "何を答えるかだけでなく、最後に決めるのは誰かということも考えていたのかもしれません。",
        "あるいは、相手の相談の内容によって、言葉を返しやすい場面と、本人の判断に任せたい場面があったのかもしれません。"
      ]
    }
  },
  "X10": {
    "a": "相手から話が出た時と、自分に疑問が生まれた時とで、言葉を使う理由が違っていたのかもしれません。",
    "b": "あるいは、答えを急がずにいた場面と、答えを知りたくなった場面が、別々にあったのかもしれません。",
    "title": "答えを急がず、問いを持つ旅",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T1": "渡る人をめぐり、言葉を待ち、問いを持つ旅",
      "T3": "人の事情にふれ、聞く時と尋ねる時",
      "T4": "相手の話に、答えを急がず問いを持つ旅"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    }
  },
  "X11": {
    "a": "行動を控えることと、理由を知ろうとすることを別々に考えていたのかもしれません。",
    "b": "あるいは、忠告に応じた場面と尋ねた場面では、気になったものが違っていたのかもしれません。",
    "title": "行動を控えても、問いは残る",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T6": "決まりの手前で、問いを持つ旅",
      "T1": "渡ることを控えても、問いを持つ旅"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    }
  },
  "X12": {
    "a": "言葉で知ることと、行動を選ぶことの両方に関心が向いていたのかもしれません。",
    "b": "あるいは、忠告への返事と尋ねることは、それぞれ別の事情で選んでいたのかもしれません。",
    "title": "尋ねながら、行動も選ぶ旅",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T6": "忠告を聞き、問いと行動を選ぶ旅",
      "T1": "渡ることをめぐる、問いと行動の旅"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    }
  },
  "X13": {
    "a": "言葉を受け取る場面と、自分の言葉を返す場面とでは、考えることが違っていたのかもしれません。",
    "b": "あるいは、忠告と別の相手からの話を、同じようには扱っていなかったのかもしれません。",
    "title": "言葉を受け取り、言葉を返す旅",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T6": "忠告を受ける言葉、返す言葉",
      "T1": "渡ることをめぐる、受け取る言葉と返す言葉"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    }
  },
  "X14": {
    "a": "言葉を重ねるかどうかとは別に、行動するかどうかを決めていたのかもしれません。",
    "b": "あるいは、忠告の場面と無言で過ごした場面は、まったく違う理由で選んでいたのかもしれません。",
    "title": "行動への返事と、無言の時間",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T1": "渡ることをめぐる、行動と無言の時間",
      "T6": "忠告のある場面と、言葉のない時間"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    }
  },
  "X15": {
    "a": "誰の、どんな誘いかが、返事を選ぶ手がかりになったのかもしれません。",
    "b": "あるいは、その時の自分の時間や状況のほうが、返事を選ぶ手がかりだったのかもしれません。",
    "title": "誘いに一つの返事をしない旅",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T5": "一緒に過ごす誘いに、違う返事がある旅",
      "T1": "渡る人への誘いに、一つの返事をしない旅"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    },
    "themeReadings": {
      "T5": [
        "一緒に過ごすことを選ぶかどうかは、誘ってくれた相手や誘いの内容で変わっていたのかもしれません。",
        "あるいは、相手とは関係なく、その時に自分がどう時間を使いたかったかが大きかったのかもしれません。"
      ]
    }
  },
  "X16": {
    "a": "問いを向けることと、自分の言葉を返すことの両方で、相手と関わっていたのかもしれません。",
    "b": "あるいは、知りたいことと、伝えたいことは、別の場面で生まれていたのかもしれません。",
    "title": "問いから始め、言葉を返す旅",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T1": "渡る人をめぐる、問いと返す言葉",
      "T2": "なくしたものをめぐる、問いと返す言葉",
      "T3": "人の事情をめぐり、問いと言葉を返す旅",
      "T4": "相手の話に、問いと返す言葉を",
      "T7": "町の不思議をめぐる、問いと返す言葉",
      "T8": "時間をめぐる、問いと返す言葉"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    },
    "themeReadings": {
      "T7": [
        "この町の不思議を、ただ眺めるだけでなく、言葉を交わしながら理解しようとしていたのかもしれません。",
        "あるいは、不思議なことを確かめたい場面と、目の前の人に自分の言葉を返したい場面が、別々にあったのかもしれません。"
      ],
      "T1": [
        "渡ることや残ることが話題になった時、人の事情を聞くことと、自分の言葉を返すことの両方に意味があったのかもしれません。",
        "あるいは、人の行き先への関心と、その場で交わす言葉への関心は、別々のものだったのかもしれません。"
      ]
    }
  },
  "X17": {
    "a": "言葉で確かめることも、手を動かすことも、目の前のものに関わる方法だったのかもしれません。",
    "b": "あるいは、誰かのために手を動かした場面と、自分の疑問から尋ねた場面とでは、気になっていたことが違ったのかもしれません。",
    "title": "手を貸すことも、問いを持つことも",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T2": "思い出にふれ、手を貸し、問いを持った旅",
      "T3": "人の事情にふれ、手と問いで関わる旅",
      "T4": "相手の求めに、手と問いで関わる旅"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    },
    "themeReadings": {
      "T2": [
        "思い出や言えなかったことが形になって現れる場面で、その意味を知ることにも、その形を誰かが受け取ることにも関心が向いていたのかもしれません。",
        "あるいは、思い出そのものより、目の前で何ができるか、何を知ることができるかが、選択の手がかりだったのかもしれません。"
      ]
    }
  },
  "X18": {
    "a": "言葉を足すことだけが、関わり方ではないと感じていたのかもしれません。",
    "b": "あるいは、手を貸した場面と無言でいた場面は、相手に対する同じ考えからではなかったのかもしれません。",
    "title": "手を動かす時間、言葉のない時間",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T2": "思い出にふれる、手を動かす時と静かな時",
      "T4": "相手の話に、手と静かな時間で関わる旅"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    }
  },
  "X19": {
    "a": "手を貸すことと、誘いに応じることには、違う意味を感じていたのかもしれません。",
    "b": "あるいは、相手への具体的な行動と自分の時間への返事を、それぞれ別の理由で選んでいたのかもしれません。",
    "title": "手を貸しても、誘いへの返事は別に",
    "question": "この二つの読みは、どちらか一方が正解というわけではありません。近いものはありますか。両方でも、どちらでもなくても、分からなくてもかまいません。もし別の読みが浮かぶなら、どんなものですか。",
    "themeTitles": {
      "T3": "人の事情にふれ、手を貸しても自分の返事を",
      "T4": "相手への手助けと、自分への誘いへの返事"
    },
    "themeQuestions": {
      "T1": "渡る人や残る人の場面で、あなたにとって心に残ったことは何ですか。",
      "T2": "思い出にまつわる場面を振り返って、あなたは何に心を向けていたと思いますか。",
      "T3": "出会った人の事情にふれた時、何が印象に残りましたか。",
      "T4": "相手の話や求めに応じる場面を、あなた自身はどんなふうに受け取っていましたか。",
      "T5": "人と過ごす時間について、あなた自身が感じたことはありますか。",
      "T6": "忠告や決まりがあった時、何が判断の手がかりになりましたか。",
      "T7": "町の不思議に出会った時、何が気になっていましたか。",
      "T8": "時間に関わる場面で、何が心に残りましたか。"
    }
  }
};
const PRIOR16=0.75;
const shared16=(a,b)=>(TAG16[a.key]||[]).filter(t=>(TAG16[b.key]||[]).includes(t)&&t!=='T9');
const faceList14=[...new Set(Object.values(F12))];
const raw14=Object.fromEntries(faceList14.map(f=>[f,{O:0,E:0,V:0,known:0,unknown:0,scenarios:[{E:0,V:0},{E:0,V:0},{E:0,V:0}]}]));
const seen14=new Set();
const label16=(e,id)=>globalThis.FIMEStory?.[e.scene]?.choices?.[e.choiceId]?.find(o=>o.id===id&&o.eligible!==false)?.label||null;
const present16=e=>Array.isArray(e.presented)?[...new Set(e.presented.filter(o=>typeof o==='string'&&label16(e,o)))]:[];
for(const e of valid.filter(branchValid)){
 const id=e.choiceId,key=id+'/'+e.optionId,chosen=F12[key];
 const presented=present16(e);if(!presented.includes(e.optionId)||seen14.has(id))continue;
 // Excluded conditional child records cannot supply evidence or scoring opportunities.
 if(id==='SC-D6-N-C2'&&!allow(e,'SC-D6-N-C1','a'))continue;
 if(id==='SC-D2-N-C2'&&!allow(e,'SC-D2-N-C1','a'))continue;
 if(id==='SC-AP-02-C2'&&!hasPrior(e,'SC-AP-02-C1','c'))continue;
 seen14.add(id);
 const fixed=['SC-P01-C2','SC-P03-C1','SC-P06-C1'].includes(id);
 const dirs=presented.filter(o=>['along','weak_along'].includes(cardTable[id+'/'+o]?.pressure));
 const strong=dirs.some(o=>cardTable[id+'/'+o]?.pressure==='along');
 // Mixed narrative incentives do not tell us which direction is expected.
 const directed=dirs.length>0&&dirs.length<presented.length;
 const mass=strong?PRIOR16:0.5+(PRIOR16-0.5)*0.6;
 const prob=(o,scenario)=>{
  const m=strong?Math.min(.95,Math.max(.5,PRIOR16+scenario*.10)):0.5+(Math.min(.95,Math.max(.5,PRIOR16+scenario*.10))-0.5)*0.6;
  if(directed)return dirs.includes(o)?m/dirs.length:(1-m)/(presented.length-dirs.length);
  // The first option may be attractive to story-following players. No assumption of an actual default.
  const orderBias=e.actionId==null?(scenario+1)*.30:0;
  return (1-orderBias)/presented.length+Number(o===presented[0])*orderBias;
 };
 for(const f of faceList14){
  const os=presented.filter(o=>F12[id+'/'+o]===f);if(!os.length)continue;
  const st=raw14[f];if(chosen===f)st.O++;
  if(fixed||presented.length<2){st.unknown++;continue;}
  const pf=os.reduce((s,o)=>s+prob(o,0),0);
  st.E+=pf;st.V+=pf*(1-pf);st.known++;
  for(let i=0;i<3;i++){const q=os.reduce((s,o)=>s+prob(o,i-1),0);st.scenarios[i].E+=q;st.scenarios[i].V+=q*(1-q);}

  if(chosen===f)st.observed=(st.observed||0)+1;
 }
}
const face14=Object.fromEntries(faceList14.map(f=>{
 const st=raw14[f],cs=groups12[f]||[],families=new Set(cs.filter(c=>!c.induced&&c.pressure!=='mixed').map(c=>c.family)).size;
 const z=st.V>0?((st.observed||0)-st.E)/Math.sqrt(st.V):null;
 const perScenario=st.scenarios.map(v=>v.V>0?((st.observed||0)-v.E)/Math.sqrt(v.V+.5):0);
 const shrunk=Math.min(...perScenario);
 const count=new Set(cs.map(c=>c.choiceId)).size;
 return [f,{...st,z,shrunk,perScenario,count,families,score:shrunk+Math.min(2,Math.max(0,families-1))*.24+Number(cs.some(c=>c.level===2))*.08}];
}));
const opp14={'沿う':'断る','断る':'沿う','止まる':'進む','進む':'止まる'};
const isMinor14=f=>!!opp14[f]&&face14[opp14[f]].count>face14[f].count;
const gate14=x=>[x.a,x.b].every(f=>!isMinor14(f)||x.id==='X15'&&[x.a,x.b].includes(opp14[f]));
const rank14=x=>{
 const a=face14[x.a],b=face14[x.b];
 const negative=[a,b].filter(v=>v.z!=null&&v.z<=0).length;
 return a.score+b.score+Math.max(a.score,b.score)*.12-negative*.40;
};
function alternative16(c){
 const e=c.event,opts=present16(e).filter(o=>o!==e.optionId);
 // Choose one actually offered alternative, preferably a distinct action type.
 opts.sort((a,b)=>Number(F12[e.choiceId+'/'+a]===c.facet)-Number(F12[e.choiceId+'/'+b]===c.facet));
 const id=opts[0],label=id&&label16(e,id);
 return label?{ref:c.ref,key:c.key,choiceId:e.choiceId,optionId:id,label,day:c.day,actionId:c.actionId}:null;
}

const choices12=[];
for(const x of Object.values(X12)){
 if(!gate14(x))continue;
 for(const a of groups12[x.a]||[])for(const b of groups12[x.b]||[]){
  if(!validPair12(a,b))continue;
  const sa=support12(x.a,a,b),sb=support12(x.b,b,a);
  const supportScore=(cs)=>cs.length?9+Math.min(2,new Set(cs.map(c=>c.family)).size)*3:0;
  const bothRoutine=!a.optional&&!b.optional&&a.optionId==='a'&&b.optionId==='a';
  if(bothRoutine&&!sa.length&&!sb.length)continue;
  const score=strength12(a)+strength12(b)+supportScore(sa)+supportScore(sb)
    +Number(a.optional||b.optional)*14+Number(a.optional&&b.optional)*3+Number(a.day!==b.day)*3
    +Number(night12(a,b))*12-Number(bothRoutine)*16;
  const themes=shared16(a,b);
  choices12.push({x,a,b,sa,sb,score,faceScore:rank14(x),themes});
 }
}
const rankMax16=choices12.length?Math.max(...choices12.map(v=>v.faceScore)):null;
choices12.sort((a,b)=>b.faceScore-a.faceScore||b.score-a.score||chronological(a.a,b.a)||chronological(a.b,b.b)||a.x.id.localeCompare(b.x.id));
const close16=choices12.filter(v=>v.themes.length&&v.faceScore>=rankMax16-.25);
const n3=facets12.find(c=>c.key==='SC-D6-N-C3/b'),n5=cards.find(c=>c.choiceId==='SC-D6-N-C5');
const feasible16=v=>{
 if(!n3||!n5||!night12(n3,n5))return true;
 const arr=[v.a,v.b,n3,n5].filter((c,i,a)=>a.findIndex(w=>w.ref===c.ref)===i);
 return arr.length+Number(optionalCards.length&&!arr.some(c=>c.optional))<=4;
};
const near16=choices12.filter(v=>v.faceScore>=rankMax16-.25);
const pick12=close16.find(feasible16)||near16.find(feasible16)||close16[0]||choices12[0];
const selected12=[];
const put12=(c,role)=>{
 if(!c||selected12.some(v=>v.ref===c.ref||v.action===c.action)||selected12.length>=4)return false;
 if(['A','B'].includes(role)&&selected12.filter(v=>v.role===role).length>=2)return false;
 // Same scene does not equal same act. Night C3/C5 are permitted, but not independent repetitions.
 if(selected12.some(v=>v.scene===c.scene&&v.day===c.day&&v.actionId===c.actionId&&!night12(v,c)))return false;
 selected12.push({...c,role});return true;
};
const specific14={"SC-P02-C1/c": "ツグミさんと無言で歩いた", "SC-P03a-C1/b": "舟を見送って黙って川を見た", "SC-D1-M-C1/d": "誰にも話しかけず朝食をとった", "SC-D3-E1-C1/c": "渡し場で何も言わずにいた", "SC-D4-E1-C1/c": "面を彫る手元を黙って見た", "SC-D5-E2-C1/c": "黙って店番をした", "SC-D5-N-C1/b": "川を渡る人を黙って見た", "EP-05-C1/b": "何も言わず二番目の料理を食べた", "EP-07-C1/c": "番台で何も言わなかった", "SC-AP-10-C1/b": "客を無言で通した", "EP-08-C1/b": "釣り人の隣に黙って座った", "SC-HR-S1〜S6-C3/b": "ツグミさんと黙って湯に浸かった", "SC-HR-S1〜S6-C4/b": "ツグミさんと黙って夕焼けを見た", "SC-D7-01-C1/b": "役所で黙って呼ばれるのを待った", "SC-D3-N-C1/c": "ゲンさんに判断を返した", "SC-AP-02-C1/d": "瓶を受け取るか本人に委ねた", "SC-AP-07-C1/d": "写真を本人に選んでもらうよう提案した", "SC-D3-N-C1/d": "ゲンさんの迷いに言葉を返さなかった", "SC-AP-06-C1/c": "走り続ける人の話を黙って聞いた", "SC-D1-E1-C1/a": "ミオと町を回ることにした", "SC-D2-N-C1/a": "女将の隣に座った", "SC-D2-N-C1/b": "女将に今日は休むと答えた", "SC-D3-M-C1/a": "タナベさんの付き添いを引き受けた", "SC-D3-M-C1/b": "タナベさんの付き添いを断った", "SC-D6-N-C3/a": "女将の隣に座った", "SC-D6-N-C3/b": "女将の誘いに立ったまま空を見た", "SC-D7-M-C1/a": "タナベさんと役所へ行くことにした", "SC-D7-M-C1/b": "タナベさんに先に行ってもらうよう答えた", "SC-P03-C1/a": "ロクの忠告を受け舟に乗らなかった", "SC-IN-01-C1/b": "部屋の紐には手をかけなかった", "SC-EX01-C1/b": "ロクに念を押され渡るのをやめた", "SC-HR-S8-C2/a": "茶碗に手を出さずに待った", "SC-P03a-C1/a": "ロクさんにツグミさんは大丈夫か尋ねた", "SC-D2-E1-C1/a": "自分が写真に写らない理由を尋ねた", "SC-D4-E1-C1/a": "面が白い理由を尋ねた", "SC-D4-E1-C1/b": "ゲンさんに町に残るのか尋ねた", "SC-AP-06-C1/d": "走るのが楽しいか尋ねた", "SC-AP-09-C1/d": "ツボさんの出身を尋ねた", "SC-IN-01-C2/c": "女将に札を全部覚えているか尋ねた", "SC-HR-S8-C1/a": "ツグミさんにご飯を止める理由を尋ねた", "SC-HR-S7-C1/b": "晴町に明日はないのか尋ねた", "SC-D1-E2-C1/b": "タナベさんに電波がつながらないようだと伝えた", "SC-FS-02-C1/c": "客に少し冷ました三番目の料理を提案した", "SC-D6-N-C2/a": "新しい客に行ってみないと分からないと伝えた", "SC-D6-N-C2/c": "新しい客にまず晩ごはんを勧めた", "SC-AP-02-C1/b": "女の人に聞かないほうがいいかもしれないと伝えた", "SC-AP-03-C1/b": "退屈な時間も取っておくよう勧めた", "SC-HR-S1〜S6-C2/a": "ツグミさんに卵料理を勧めた", "SC-D3-N-C1/a": "ゲンさんに「いいと思います」と答えた", "SC-D3-N-C1/b": "ゲンさんに「怒られると思います」と答えた", "SC-D1-E2-C1/a": "タナベさんと電波を探した", "SC-FS-02-C1/a": "客に頼まれた料理をよそってみた", "SC-AP-02-C1/a": "女の人に求められた瓶を渡した", "SC-AP-01-C1/a": "おじいさんのため鍋の蓋を開けた", "SC-AP-10-C1/d": "客に手ぬぐいを差し出した"};
function past12(c){
 if(specific14[c.key])return specific14[c.key];
 if(c.facet==='手を貸す')return ({'SC-D1-E2-C1/a':'電波を一緒に探した','SC-FS-02-C1/a':'頼まれた料理をよそってみた','SC-AP-02-C1/a':'求められた瓶を渡した','SC-AP-01-C1/a':'頼まれた鍋の蓋を開けた','SC-AP-10-C1/d':'手ぬぐいを差し出した'}[c.key]||'相手の求めに行動で応えた');
 if(c.facet==='問う')return c.key==='SC-D6-N-C5/a'?'女将に寂しくないか尋ねた':c.key==='SC-D6-N-C5/b'?'女将に渡らないのか尋ねた':c.object?c.object+'について尋ねた':'問いを向けた';
 if(c.facet==='伝える'){
  const q=c.utterance;
  if(q&&q.length<=15)return '「'+q+'」と伝えた';
  return c.direction==='inform'?'聞いたことを伝えた':c.direction==='warn'?'先のことを伝えた':c.direction==='affirm'?'肯定の言葉を返した':c.direction==='care'?'相手に言葉を返した':'具体的な案を伝えた';
 }
 if(c.facet==='委ねる')return '本人に判断を委ねた';
 if(c.facet==='聞く')return '相談に言葉を返さなかった';
 if(c.facet==='黙る')return '言葉を足さずに過ごした';
 if(c.facet==='沿う'||c.facet==='断る')return ({'SC-P01-C2/b':'バスをもう少し待った','SC-D1-E1-C1/a':'一緒に町を回ると答えた','SC-D2-N-C1/a':'隣に座った','SC-D2-N-C1/b':'休むと答えた','SC-D3-M-C1/a':'付き添った','SC-D3-M-C1/b':'付き添いを断った','SC-D6-N-C3/a':'隣に座った','SC-D6-N-C3/b':'立ったまま空を見た','SC-D7-M-C1/a':'一緒に行くことにした','SC-D7-M-C1/b':'先に行ってくださいと答えた'}[c.key]||'誘いに返事をした');
 if(c.facet==='止まる')return '忠告を受けて行動を控えた';
 if(c.facet==='進む')return ({'SC-P03-C1/b':'止められても舟を頼んだ','SC-IN-01-C1/a':'忠告された部屋の紐をほどいた','SC-EX01-C1/a':'念を押されても渡ることにした','SC-HR-S8-C2/b':'忠告された茶碗に手を伸ばした'}[c.key]||'忠告のあとも行動を求めた');
 return '';
}
function title12(a,b,x){
 // Concrete acts, not place slots, when both phrases fit a compact headline.
 const ta=past12(a),tb=past12(b);
 return ta&&tb&&ta.length+tb.length<=58?ta+'場面と、'+tb+'場面':x.title;
}
function addNight12(){
 const c3=facets12.find(c=>c.key==='SC-D6-N-C3/b'||c.key==='SC-D6-N-C3/a');
 const v5=cards.find(c=>c.choiceId==='SC-D6-N-C5');const c5=v5?{...v5,facet:F12[v5.key]||null}:null;
 if(!c3||!c5||!night12(c3,c5))return;
 const has3=selected12.some(c=>c.ref===c3.ref),has5=selected12.some(c=>c.ref===c5.ref);
 if(has3||has5){
  const other=has3?c5:c3;
  put12(other,'episode');
 }else if(c3.optionId==='b'&&selected12.length<=2&&selected12.some(c=>c.optional)){
  put12(c3,pick12&&c3.facet===pick12.x.a?'A':pick12&&c3.facet===pick12.x.b?'B':'episode');
  put12(c5,pick12&&c5.facet===pick12.x.a?'A':pick12&&c5.facet===pick12.x.b?'B':'episode');
 }
}
if(pick12){
 const {x,a,b,sa,sb}=pick12;
 put12(a,'A');put12(b,'B');
 // Keep both distinct choices when one part of the final-night episode is used.
 addNight12();
 if(optionalCards.length&&!selected12.some(c=>c.optional)){
  const candidates=best12(facets12.filter(c=>c.optional)).concat(optionalCards.slice().sort((a,b)=>signal(b)-signal(a)||chronological(a,b)));
  for(const c of candidates){if(put12(c,c.facet===x.a?'A':c.facet===x.b?'B':'context'))break;}
 }
 addNight12();
 // Preserve main resistance if space remains. It may support the cross, or be a separate observation.
 if(!selected12.some(mainOpp)){
  for(const c of best12(facets12.filter(mainOpp))){if(put12(c,c.facet===x.a?'A':c.facet===x.b?'B':'context'))break;}
 }
 // Additional independent evidence for either facet, rather than arbitrary third cards.
 addNight12();
 for(const [c,role] of [...sa.map(c=>[c,'A']),...sb.map(c=>[c,'B'])].sort((u,v)=>strength12(v[0])-strength12(u[0])||chronological(u[0],v[0]))){
  if(selected12.filter(v=>v.role===role).length>=2)continue;
  if(selected12.some(v=>v.role===role&&!independent(v,c)))continue;
  put12(c,role);
 }
 const optionalOK=!optionalCards.length||selected12.some(c=>c.optional);
 // A new presentation must not erase an eligible optional visit. If the episode used all slots,
 // retain R10's presentation rather than silently dropping the optional evidence.
 if(optionalOK){
  const groupA=selected12.filter(c=>c.role==='A').sort(chronological),groupB=selected12.filter(c=>c.role==='B').sort(chronological);
  const ordered12=[...selected12].sort(chronological);
  // Narrative uses the two facet paragraphs, with a single cross passage at the end.
  // Exact evidence dates are still attached; no inferred temporal/causal link between paragraphs.
  const paragraph=cs=>cs.map(c=>c.action).join('');
  const bodyA=paragraph(groupA),bodyB=paragraph(groupB);
  const reading=READ16[x.id],themes=pick12.themes,theme=themes[0]||null;const readings=reading.themeReadings?.[theme]||[reading.a,reading.b];
  const alternatives=[alternative16(a),alternative16(b)].filter(Boolean);
  let crossing='';
  if(theme)crossing='中心となる二つの場面には、'+TN16[theme]+'という共通の主題がありました。';
  if(['沿う','断る'].some(f=>[x.a,x.b].includes(f))&&face14['沿う'].count&&face14['断る'].count)crossing+=(crossing?'\n':'')+'誘いに応じた選択は'+face14['沿う'].count+'回、そのまま応じなかった選択は'+face14['断る'].count+'回でした。';
  if([a,b].some(c=>warning12(c)&&c.pressure==='mixed'))crossing+=(crossing?'\n':'')+'忠告の場面には内容への誘いもありました。';
  crossing+=(crossing?'\n\n':'')+'ここから先は、旅での行動について考えられる二つの読み方です。選んだ理由までは、この記録からは分かりません。\n'+readings.join('\n');
  const used12=[...groupA,...groupB];
  const reaction12=ordered12.filter(c=>c.reaction?.use&&c.reactionProse).sort((a,b)=>Number([pick12.a.ref,pick12.b.ref].includes(b.ref))-Number([pick12.a.ref,pick12.b.ref].includes(a.ref))||strength12(b)-strength12(a)||chronological(a,b)).slice(0,2);
  // Reactions in the facet paragraphs, not orphaned in a separate scene.
  const para=cs=>cs.map(c=>{
   const alt=alternatives.find(v=>v.ref===c.ref);
   return (alt?'この場面では、別の選択肢［'+alt.label+'］も表示されていました。':'')+c.action+(reaction12.some(v=>v.ref===c.ref)?c.reactionProse:'');
  }).join('\n');
  const context12=selected12.filter(c=>!['A','B'].includes(c.role)).sort(chronological);
  const ch12=new Map();
  for(const c of context12){
   const heading=date(c)+'・'+c.place;let ch=ch12.get(heading)||{heading,paragraph:'',evidence:[],actionIds:[]};
   ch.paragraph+=(ch.paragraph?'\n\n':'')+c.action+(reaction12.some(v=>v.ref===c.ref)?c.reactionProse:'');
   if(c.key)ch.evidence.push(cite({...c.event,family:c.family,label:c.label}));
   if(c.actionId!=null&&!ch.actionIds.includes(c.actionId))ch.actionIds.push(c.actionId);
   ch12.set(heading,ch);
  }
  const original=result.cardPresentation;
  result.cardPresentation={...original,version:'R16-2',facetStats:face14,representativeGate:true,prior:PRIOR16,depth:{theme,themeCandidates:themes,alternatives,readings,readingType:'hypothesis_not_fact',bestRank:rankMax16,chosenRank:pick12.faceScore,themeEligible:choices12.some(v=>v.themes.length),themeNearBest:close16.length>0,eligiblePairCount:choices12.length},kind:'cross_facet',cards:ordered12.map(c=>({ref:c.ref,key:c.key,day:c.day,scene:c.scene,actionId:c.actionId,optional:c.optional,place:c.place,subject:c.subject,action:c.action,axis:c.axis,direction:c.direction,family:c.family,pressure:c.pressure,actionOnly:!!c.actionOnly,level:c.level??null,object:c.object||null,facet:c.facet||null,role:c.role})),relation:{kind:'cross_facet',crossId:x.id,refs:[a.ref,b.ref],text:crossing,facets:[x.a,x.b],sameEpisode:night12(a,b)},facetGroups:[{facet:x.a,refs:groupA.map(c=>c.ref)},{facet:x.b,refs:groupB.map(c=>c.ref)}],availableFacets:Object.keys(groups12),eligibleCrossIds:[...new Set(choices12.map(v=>v.x.id))],reactions:reaction12.map(c=>({key:c.key,day:c.day,ref:c.ref,...c.reaction,prose:c.reactionProse})),questionAnchor:a.ref,questionRefs:[a.ref,b.ref],available:cards.length,optionalAvailable:optionalCards.length};
  result.title=night12(a,b)&&x.id==='X02'?'女将の隣で、自分の問いを持った夜':night12(a,b)&&x.id==='X01'?'女将に、誘いへの返事と自分の問いを残した夜':(theme&&reading.themeTitles?.[theme])||reading.title;
  const paragraphs=night12(a,b)&&chronological(b,a)<0?[para(groupB),para(groupA)]:[para(groupA),para(groupB)];
  result.summary=[...paragraphs,crossing].join('\n\n');
  result.summaryEvidence=ordered12.filter(c=>c.key).map(c=>cite({...c.event,family:c.family,label:c.label}));
  result.chapters=[...ch12.values()].filter(c=>c.evidence.length);
  result.perspectives=[...ch12.values()].filter(c=>!c.evidence.length).map(c=>({...c,heading:'訪問記録｜'+c.heading}));
  result.observation=(theme&&reading.themeQuestions?.[theme]?reading.themeQuestions[theme]+'\n':'')+reading.question+'\n\n七日間の選択から描いた物語上の人物像です。行かなかった場所や選ばなかったことを、あなたの欠点とは見なしません。';
 }
}
if(result.cardPresentation.version!=='R16-2'){
 // Keep factual R10 fallback for combinations not covered by the reviewed cross table.
 // Remove the blanket bridge and generalization; retain exact action text.
 const p=result.cardPresentation;
 p.version='R16-fallback';p.prior=PRIOR16;p.depth={theme:null,alternatives:[],readings:[],readingType:'no_cross'};p.facetStats=face14;p.representativeGate=true;p.availableFacets=Object.keys(groups12);p.eligibleCrossIds=[...new Set(choices12.map(v=>v.x.id))];
 p.cards=p.cards.map(c=>({...c,facet:F12[c.key]||null,role:'fallback'}));
 const strip=s=>s.replace(/相手への答えを一つの方法に決めていませんでした。|誘いへの返事と、別の場面で相手に返した言葉や行動の両方が残っています。|誘いへの返事と、別の相手への言葉や行動は同じ選択ではありませんでした。/g,'');
 result.summary=strip(result.summary);if(p.relation)p.relation.text=strip(p.relation.text);
 const candidates=best12(facets12.filter(c=>!isMinor14(c.facet)&&c.key!=='SC-P03-C1/a'));
 if(candidates.length){
  candidates.sort((a,b)=>face14[b.facet].score-face14[a.facet].score||strength12(b)-strength12(a)||chronological(a,b));
  const c=candidates[0];const s=[c];
  for(const v of cards.filter(v=>v.optional).sort((a,b)=>signal(b)-signal(a)||chronological(a,b)))if(!s.some(x=>x.optional)&&!s.some(x=>x.ref===v.ref)){s.push(v);break;}
  result.title=past12(c)+'場面';result.summary=c.action;result.summaryEvidence=s.filter(c=>c.key).map(c=>cite({...c.event,family:c.family,label:c.label}));
  result.chapters=s.slice(1).filter(c=>c.key).map(c=>({heading:date(c)+'・'+c.place,paragraph:c.action,evidence:[cite({...c.event,family:c.family,label:c.label})],actionIds:c.actionId!=null?[c.actionId]:[]}));
  result.perspectives=s.slice(1).filter(c=>!c.key).map(c=>({heading:'訪問記録｜'+date(c)+'・'+c.place,paragraph:c.action,evidence:[],actionIds:c.actionId!=null?[c.actionId]:[]}));
  result.observation=past12(c)+'ことを振り返ると、日常のどんな場面を思い出しますか。\n\n七日間の選択から描いた物語上の人物像です。';
  p.kind='observation';p.relation=null;p.reactions=[];p.questionAnchor=c.ref;p.cards=s.map(c=>({ref:c.ref,key:c.key,day:c.day,scene:c.scene,actionId:c.actionId,optional:c.optional,place:c.place,subject:c.subject,action:c.action,axis:c.axis,direction:c.direction,family:c.family,pressure:c.pressure,actionOnly:!!c.actionOnly,level:c.level??null,object:c.object||null,facet:F12[c.key]||null,role:'fallback'}));p.primaryFacets=[c.facet];
 }

}

}
}
 return result;
}
const worlds=Object.freeze(['人と出会う世界','静かな歩幅の世界','それぞれの歩幅の世界','手を差し伸べる世界','時を待つ世界','扉をひらく世界','答えを探す世界','自分で選ぶ世界','まだ知らない景色の世界','新しい場をつくる世界','言葉を待つ世界','問いをたどる世界','言葉が届く世界','答えを届ける世界','答えを分かち合う世界','まだ見ぬ世界']);
 globalThis.FIMEStoryReport=Object.freeze({analyze,audit,worlds});
})();

// R16-3: pure presentation adapter, never reselects cards or changes scores.
'use strict';
(()=>{
const engine=globalThis.FIMEStoryReport;
const ANCHORS={"SC-P01-C1/a": "ここがどこか", "SC-P01-C1/b": "ツグミさんが待っていた時間", "SC-P01-C2/a": "ツグミさんの誘い", "SC-P01-C2/b": "ツグミさんの誘い", "SC-P02-C1/a": "ツグミさんの連れ合い", "SC-P02-C1/b": "川の名前", "SC-P02-C1/c": "ツグミさんとの道のり", "SC-P03-C1/a": "渡し守の忠告", "SC-P03-C1/b": "渡し舟", "SC-P03a-C1/a": "ツグミさん", "SC-P06-C2/a": "女将の面", "SC-P06-C2/b": "町の決まり", "SC-D1-M-C1/a": "ミオの見つけた場所", "SC-D1-M-C1/b": "タナベさんの電話", "SC-D1-M-C1/c": "ゲンさんの白紙の新聞", "SC-D1-M-C1/d": "朝の座敷での時間", "SC-D1-E1-C1/a": "ミオの誘い", "SC-D1-E1-C1/b": "ミオの誘い", "SC-D1-E1-C1/c": "ミオの誘い", "SC-D1-E2-C1/a": "タナベさんの電話", "SC-D1-E2-C1/b": "タナベさんの電話", "SC-D1-N-C1/a": "祭りの店", "SC-D1-N-C1/b": "祭りの店", "SC-D1-N-C1/c": "祭りの店", "SC-D2-E1-C1/a": "写らない写真", "SC-D2-E1-C1/b": "写真", "SC-D2-E1-C1/c": "写らない写真", "SC-D2-N-C1/a": "女将の誘い", "SC-D2-N-C1/b": "女将の誘い", "SC-D2-N-C2/a": "この町", "SC-D2-N-C2/b": "この町", "SC-D2-N-C2/c": "この町", "SC-D3-M-C1/a": "タナベさんの付き添いの頼み", "SC-D3-M-C1/b": "タナベさんの付き添いの頼み", "SC-D3-E1-C1/b": "向こう岸", "SC-D3-N-C1/a": "ゲンさんの迷い", "SC-D3-N-C1/b": "ゲンさんの迷い", "SC-D3-N-C1/c": "ゲンさんの迷い", "SC-D3-N-C1/d": "ゲンさんの迷い", "SC-D4-E1-C1/a": "カオさんの白い面", "SC-D4-E1-C1/b": "ゲンさんの決心", "SC-D4-E1-C1/c": "面を彫る手元", "SC-D4-N2-C1/a": "祭りの店", "SC-D4-N2-C1/b": "祭りの店", "SC-D4-N2-C1/c": "祭りの店", "SC-D4-N2-C2/a": "祭りの屋台", "SC-D4-N2-C2/b": "祭りの屋台", "SC-D4-N2-C2/c": "祭りの屋台", "SC-D4-N2-C2/d": "祭りの屋台", "SC-D4-N2-C2/e": "祭りの屋台", "SC-D4-N2-C2/f": "祭りの屋台", "SC-D4-N2-C2/g": "祭りの店", "SC-D5-E2-C1/a": "自分の店", "SC-D5-E2-C1/b": "自分の店", "SC-D5-E2-C1/c": "自分の店", "SC-D5-E2-C1/d": "自分の店", "SC-D5-E2-C2/a": "自分の店", "SC-D5-E2-C2/b": "自分の店", "SC-D5-E2-C2/c": "自分の店", "SC-FS-01-C1/a": "自分の店", "SC-FS-01-C1/b": "自分の店", "SC-FS-01-C1/c": "自分の店", "SC-FS-02-C1/a": "客の注文", "SC-FS-02-C1/b": "客の注文", "SC-FS-02-C1/c": "客の注文", "SC-FS-02-C1/d": "客の注文", "SC-FS-03-C1/a": "ウツシさんのレンズ", "SC-FS-03-C1/b": "ウツシさんのレンズ", "SC-FS-03-C1/c": "ウツシさんのレンズ", "SC-FS-03-C1/d": "ウツシさんのレンズ", "SC-FS-03-C2/a": "レンズに映ったもの", "SC-FS-03-C2/b": "レンズに映ったもの", "SC-FS-03-C2/c": "レンズに映ったもの", "SC-FS-04-C1/a": "最後の花火", "SC-FS-04-C1/b": "最後の花火", "SC-FS-04-C1/c": "最後の花火", "SC-FS-04-C1/d": "最後の花火", "SC-FS-04-C1/e": "最後の花火", "SC-FS-04-C1/f": "最後の花火", "SC-D5-E3-C1/a": "回り灯籠", "SC-D5-E3-C1/b": "回り灯籠", "SC-D5-E3-C2/a": "回り灯籠", "SC-D5-E3-C2/b": "回り灯籠", "SC-D6-M-C1/a": "ミオの地図", "SC-D6-M-C1/b": "ミオの地図", "SC-D6-N-C2/a": "新しい客の問い", "SC-D6-N-C2/b": "新しい客の問い", "SC-D6-N-C2/c": "新しい客の問い", "SC-D6-N-C3/a": "女将の誘い", "SC-D6-N-C3/b": "女将の誘い", "SC-D6-N-C4/a": "店主の一晩", "SC-D6-N-C4/b": "店主の一晩", "SC-D6-N-C4/c": "店主の一晩", "SC-D6-N-C5/a": "女将の気持ち", "SC-D6-N-C5/b": "女将の事情", "SC-D6-N-C5/c": "女将の面", "SC-IN-01-C1/a": "開かずの間", "SC-IN-01-C1/b": "開かずの間", "SC-IN-01-C2/a": "開かずの間", "SC-IN-01-C2/b": "開かずの間", "SC-IN-01-C2/c": "開かずの間の札", "EP-01-C1/a": "迷い路地", "EP-01-C1/b": "迷い路地", "EP-01-C1/c": "迷い路地", "EP-01-C2/a": "迷い路地", "EP-01-C2/b": "迷い路地", "EP-02-C1/a": "天気の瓶", "EP-02-C1/b": "天気の瓶", "EP-02-C1/c": "天気の瓶", "SC-AP-05-C1/a": "最後の一瓶", "SC-AP-05-C1/b": "最後の一瓶", "SC-AP-05-C1/c": "最後の一瓶", "SC-AP-05-C1/d": "最後の一瓶", "SC-AP-05-C1/e": "最後の一瓶", "EP-03-C1/a": "なくしもの", "EP-03-C1/b": "言いそびれた一言の小瓶", "EP-03-C2/a": "なくしもの", "EP-03-C2/b": "なくしもの", "SC-AP-02-C1/a": "言いそびれた一言の瓶", "SC-AP-02-C1/b": "言いそびれた一言の瓶", "SC-AP-02-C1/c": "言いそびれた一言の瓶", "SC-AP-02-C1/d": "言いそびれた一言の瓶", "SC-AP-02-C2/a": "裏返しの宛名", "SC-AP-02-C2/b": "裏返しの宛名", "EP-04-C1/a": "この町での一日", "EP-04-C1/b": "この町での一日", "EP-04-C1/c": "この町での一日", "SC-AP-06-C1/a": "走る人の迷い", "SC-AP-06-C1/b": "走る人の迷い", "SC-AP-06-C1/c": "走る人の迷い", "SC-AP-06-C1/d": "走る人の迷い", "SC-AP-06-C1/e": "走る人の迷い", "EP-05-C1/a": "一番の味", "EP-05-C1/c": "二番目の料理", "SC-AP-01-C1/a": "一番の味", "SC-AP-01-C1/b": "一番の味", "SC-AP-01-C1/c": "一番の味", "SC-AP-01-C1/d": "一番の味", "SC-AP-01-C2/a": "一番の味", "SC-AP-01-C2/b": "一番の味", "SC-AP-01-C2/c": "一番の味", "SC-AP-03-C1/a": "退屈な一年", "SC-AP-03-C1/b": "退屈な一年", "SC-AP-03-C1/c": "退屈な一年", "SC-AP-03-C1/d": "退屈な一年", "SC-AP-03-C2/a": "退屈な一年", "SC-AP-03-C2/b": "退屈な一年", "SC-AP-03-C2/c": "退屈な一年", "EP-10-C1/a": "自分の面", "EP-10-C1/b": "自分の面", "EP-10-C1/c": "自分の面", "SC-AP-04-C1/a": "自分の面", "SC-AP-04-C1/b": "自分の面", "SC-AP-04-C1/c": "自分の面", "SC-AP-04-C1/d": "自分の面", "SC-AP-04-C1/e": "自分の面", "SC-AP-07-C1/a": "おじいさんの一枚", "SC-AP-07-C1/b": "おじいさんの一枚", "SC-AP-07-C1/c": "おじいさんの一枚", "SC-AP-07-C1/d": "おじいさんの一枚", "SC-AP-09-C1/a": "壺の中の町", "SC-AP-09-C1/b": "壺の中の町", "SC-AP-09-C1/c": "壺の中の町", "SC-AP-09-C1/d": "ツボさん", "SC-AP-09-C1/e": "壺の中の町", "SC-AP-10-C1/a": "湯上がりの客", "SC-AP-10-C1/b": "湯上がりの客", "SC-AP-10-C1/c": "湯上がりの客", "SC-AP-10-C1/d": "湯上がりの客", "SC-AP-08-C1/a": "当たりくじ", "SC-AP-08-C1/b": "当たりくじ", "SC-AP-08-C1/c": "当たりくじ", "SC-AP-08-C1/d": "当たりくじ", "SC-AP-08-C1/e": "当たりくじ", "EP-08-C1/a": "針のない釣り糸", "EP-08-C1/b": "釣り人との時間", "SC-EX03a-C1/a": "葦原の小舟", "SC-EX03a-C1/b": "葦原の小舟", "SC-EX01-C1/a": "渡し舟", "SC-EX01-C1/b": "渡し舟", "SC-HR-01a-C1/a": "晴町", "SC-HR-01a-C1/b": "晴町", "SC-HR-01a-C1/c": "晴町", "SC-HR-S0-C1/a": "一等の「明日」", "SC-HR-S1〜S6-C2/a": "ツグミさんの迷い", "SC-HR-S1〜S6-C2/b": "ツグミさんの迷い", "SC-HR-S1〜S6-C2/c": "ツグミさんの迷い", "SC-HR-S1〜S6-C4/a": "下町の夕焼け", "SC-HR-S1〜S6-C4/b": "下町の夕焼け", "SC-HR-S7-C1/a": "一等の「明日」", "SC-HR-S7-C1/b": "一等の「明日」", "SC-HR-S7-C1/c": "一等の「明日」", "SC-HR-S8-C1/a": "ツグミさんのご飯", "SC-HR-S8-C1/b": "ツグミさんのご飯", "SC-HR-S8-C1/c": "ツグミさんのご飯", "SC-HR-S8-C2/a": "ツグミさんのご飯", "SC-HR-S8-C2/b": "ツグミさんのご飯", "SC-D7-M-C2/a": "白紙の新聞", "SC-D7-M-C2/b": "白紙の新聞", "SC-D7-M-C2/c": "白紙の新聞", "SC-D7-M-C2/d": "白紙の新聞", "SC-D7-M-C1/a": "タナベさんの役所への誘い", "SC-D7-M-C1/b": "タナベさんの役所への誘い", "SC-D7-01-C1/a": "係の番号"};
const DISCLAIMER='七日間の選択から描いた物語上の人物像です。選んだ理由まで、この記録で決まるわけではありません。行かなかった場所や選ばなかったことを、あなたの欠点とは見なしません。';
const ALT={
'黙って川を見ている':'黙って川を見ていることもできました。',
'断る':'断ることもできました。',
'何も言わない':'何も言わずにいることもできました。',
'黙って聞く':'黙って聞くこともできました。',
'隣に座る':'隣に座ることもできました。',
'立ったまま空を見る':'立ったまま空を見ることもできました。',
'座る':'座ることもできました。',
'そのまま通す':'そのまま通すこともできました。',
'何も言わずに食べる':'何も言わずに食べることもできました。',
'手を出さない':'手を出さないこともできました。',
'開けない':'開けないこともできました。',
'渡らない':'渡らないこともできました。',
'「ゲンさんが決めることだと思います」':'判断をゲンさん本人に返すこともできました。',
'「お面、似合ってます」':'女将の面を褒めることもできました。',
'「いいと思います」':'肯定の言葉を返すこともできました。',
'ついていく':'ついていくこともできました。',
'「今日はもう休みます」と言う':'今日は休むと答えることもできました。',
'「どんな人だったんですか」':'どんな人だったのかを尋ねることもできました。',
'黙って見ている':'黙って見ていることもできました。',
'「あの人は、大丈夫ですか」':'あの人は大丈夫かと尋ねることもできました。',
'「ここでは、つながらないみたいですよ」と言う':'電波がつながらないようだと伝えることもできました。',
'黙って呼ばれるのを待つ':'黙って呼ばれるのを待つこともできました。',
'「自分なら、どっちを残すだろう」と考える':'自分ならどちらを残すかと考えることもできました。',
'一緒に電波を探す':'一緒に電波を探すこともできました。',
'渡す':'渡すこともできました。',
'自分のなくしたものを探す':'自分のなくしたものを探すこともできました。',
'「走り続けていいと思います」':'走り続けていいと伝えることもできました。',
'紐をほどいて開ける':'紐をほどいて開けることもできました。',
'黙って食べる':'黙って食べることもできました。',
'「勝手に撮らないでください」':'撮影を断ることもできました。',
'「二番目にしませんか」と勧める':'二番目の味を勧めることもできました。',
'一番の鍋の蓋を開ける':'一番の鍋の蓋を開けることもできました。',
'「行ってみないと分からないそうです」':'行ってみないと分からないと伝えることもできました。',
'「聞かないほうがいいかもしれません」と言う':'聞かないほうがいいかもしれないと伝えることもできました。',
'「一番うまかったものは、出してくれないんですか」':'一番の味を出さない理由を尋ねることもできました。',
'「何が釣れるんですか」':'何が釣れるか尋ねることもできました。',
'一緒に行く':'一緒に行くこともできました。',
'下町を見ている':'下町を見ていることもできました。'
};
const themes={
T1:'渡る人や残る人のことが、二つの場面に通っています。',
T2:'二つの場面には、思い出や言えなかったことがありました。',
T3:'二つの場面には、町で出会った人の事情がありました。',
T4:'どちらも、相手からの話や求めに応じる場面でした。',
T5:'どちらにも、人と過ごす時間のことがありました。',
T6:'二つの場面には、町の決まりや忠告がありました。',
T7:'どちらにも、この町の不思議がありました。',
T8:'二つの場面には、時間や待つことの話がありました。'
};
const focus={
T1:'人がどこへ向かうのか、その人との時間をどう過ごすのか',
T2:'思い出や、言葉にならなかったこと',
T3:'目の前にいる人の事情',
T4:'相手の話や、求められたこと',
T5:'誰かと過ごす時間',
T6:'人から伝えられた決まりや忠告',
T7:'この町で出会った不思議',
T8:'待つことや、時間の使い方'
};
function describe(c){return ANCHORS[c.key]||((c.object&&c.object.length<=25)?c.object:null);}
const order=(a,b)=>a.day-b.day||((a.actionId??0)-(b.actionId??0));
function voice(r){
 const p=r.cardPresentation;if(!p||p.version!=='R16-2'||!p.relation||!p.depth)return r;
 const refs=p.relation.refs, a=p.cards.find(c=>c.ref===refs[0]),b=p.cards.find(c=>c.ref===refs[1]);if(!a||!b)return r;
 const x=p.relation.crossId, t=p.depth.theme, ra=p.depth.readings;
 const first=describe(a),second=describe(b);
 // Only exact, manually checked label phrases can be turned into an unchosen alternative.
 // Unknown labels (especially speech / hypothetical consequences) are deliberately omitted.
 const shown=[];
 const sentence=c=>{
  const alt=p.depth.alternatives.find(v=>v.ref===c.ref);
  const pre=alt&&ALT[alt.label];
  if(pre)shown.push(alt.ref);
  const q=p.reactions.find(v=>v.ref===c.ref);
  return (pre||'')+c.action+(q?q.prose:'');
 };
 const central=[a,b].sort(order);
 const rest=p.cards.filter(c=>!refs.includes(c.ref)).sort(order);
 let readings=[...ra],title=r.title;
 const target=first||second;
 if(target){const short=target.replace(/。$/,'');title=short.length<=32?short+' ― '+r.title:r.title;}
 let question=t&&focus[t]?'この旅で、'+focus[t]+'について、あなたの心に残ったのは何でしたか。':'この二つの場面を振り返って、あなたなら、どんな読み方をしますか。';
 // Specific combination: anchored to these precise actions, not a guessed motivation.
 const keys=[a.key,b.key];
 if(keys.includes('SC-P03a-C1/a')&&keys.includes('SC-D3-M-C1/a')){
  title='舟を見送った人を尋ね、渡し場までついていった旅';
  readings=['渡っていく人のことが、気がかりだったのかもしれません。','あるいは、渡し場へ向かう時間そのものに、何か確かめておきたいことがあったのかもしれません。'];
  question='誰かを見送るとき、あなたが確かめておきたくなるのは、どんなことですか。';
 } else if(keys.includes('EP-03-C1/b')&&keys.includes('SC-AP-01-C1/a')){
  title='一番の味と、言いそびれた一言';
  readings=['失われたものを前に、何が残っているのかを知ることにも、誰かがそれを受け取ることにも心が向いたのかもしれません。','あるいは、思い出そのものより、目の前に現れた不思議を確かめることや、そこでできることに関心があったのかもしれません。'];
  question='思い出を取り戻すことと、その意味を知ること。あなたにとって大切なのは、どんなことですか。';
 } else if(p.relation.sameEpisode&&keys.some(k=>k.startsWith('SC-D6-N-C5/'))){
  title=keys.includes('SC-D6-N-C3/b')?'女将の誘いと、女将への問い':'女将の隣で、女将のことを尋ねた夜';
  readings=['一緒に過ごす形を選ぶことと、その人を知りたいと思うことは、あなたの中で別々だったのかもしれません。','あるいは、その夜の空や縁側の時間が心に残り、女将に尋ねたいことが生まれたのかもしれません。'];
  question='誰かと過ごすとき、距離の取り方と、その人について知りたいことは、あなたの中でどうつながっていますか。';
 } else if(t&&focus[t]){
  // The shared subject is concrete context; keep the previously reviewed alternative reading.
  const phrases={
   '問う':'尋ねることで確かめようとしたこと',
   '伝える':'相手に言葉を返すことで伝えようとしたこと',
   '委ねる':'相手自身に判断を残したこと',
   '聞く':'相手の話にすぐ言葉を返さずにいたこと',
   '黙る':'言葉を足さずに過ごしたこと',
   '沿う':'誘いに応じたこと',
   '断る':'誘いにそのまま応じなかったこと',
   '止まる':'忠告を受けて行動を控えたこと',
   '進む':'忠告のあとも行動を選んだこと',
   '手を貸す':'目の前で手を動かしたこと'
  };
  const aa=phrases[a.facet],bb=phrases[b.facet];
  if(aa&&bb)question=focus[t]+'に触れたとき、'+aa+'と、'+bb+'。あなたにはどんな意味がありましたか。';
 }
 const counts=r.summary.match(/誘いに応じた選択は\d+回、そのまま応じなかった選択は\d+回でした。/)?.[0];
 const mixed=r.summary.includes('忠告の場面には内容への誘いもありました。')?'忠告の場面には内容への誘いもありました。':'';
 const bridge=[t&&themes[t],counts,mixed].filter(Boolean).join('\n');
 const echo=rest.filter(c=>c.key?.startsWith('SC-D6-N-C5/')&&t&&(c.key.endsWith('/a')||c.key.endsWith('/b'))&&['T1','T3'].includes(t));
 const other=rest.filter(c=>!echo.includes(c));
 r.title=title;r.summary=[...central.map(sentence),bridge,readings.join('\n'),...echo.map(sentence)].filter(Boolean).join('\n\n');
 r.chapters=other.length?[{heading:'この旅の、ほかの場面',paragraph:other.map(sentence).join('\n\n'),evidence:r.summaryEvidence.filter(v=>other.some(c=>c.day===v.day&&c.key===v.choiceId+'/'+v.optionId)),actionIds:other.map(c=>c.actionId).filter(v=>v!=null)}]:[];
 r.perspectives=[];
 r.observation=question+'\n近い読みはありますか。両方でも、別の読みでも、分からなくても構いません。\n\n'+DISCLAIMER;
 p.voice={version:'R16-3',shownAlternativeRefs:shown,readings,echoRefs:echo.map(c=>c.ref)};
 // Core relation, rank, card evidence, all other analysis fields are unchanged.
 return r;
}
globalThis.FIMEStoryReport=Object.freeze({...engine,analyze(events,actions){return voice(engine.analyze(events,actions));}});
})();
