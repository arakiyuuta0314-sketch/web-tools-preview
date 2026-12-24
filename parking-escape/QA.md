# APP-025 出口ガレージ Web試遊版 Build 2
APP-025-20261224-01。練習1面と易・普・難各6面。初版7面は独立実プレイ全クリア合格。既存6面と練習はID・初期盤面・解法・全データ不変。広告未接続、TestFlight・審査・正式公開保留。
- 手数：前後1回のドラッグで変位したら1手。出口までの最終ドラッグも1手。タップ・短い移動・キャンセルは0手。Undo／やり直し無料無制限。
- generate.mjs（18候補）と generate-extra.mjs（36候補）から、同じ独立判定で追加12面を選別。新規は同じ車最大3回、意味ある分岐のない反転1回以下、出口前の台数と可動範囲の双方が変化しない連続手1以下。近似重複なし（占有車特徴集合Jaccard <0.7）。
- verify.mjs：独立衝突判定と実エンジンの全可動状態比較、完全グラフ逆探索、実エンジン最短解再生。練習含む36,598状態・174手。ふつう・むずかしい全12面で、全最短解に反転または主役後退が必須。非分岐と強制手は別指標。意味のある分岐は異なる車、最短残り手数悪化、交換不能（独立な手順入替不可）、即逆戻し除外の同一定義。
- qa-report.json：面別最短手数、分岐、強制率（逆戻りを除く車×方向が1以下）、再操作、空き、最大同一車操作、反転、非分岐反転、出口前台数の停滞と可動範囲拡大、全最短解反転必須、最短−2〜−1手で到達する「あと1台」の状態数／最短残予算超過数。状態数であり、人間の失敗率ではない。可逆なので行き詰まりでも完全な解なしにはならない。
- 最短記録付近の「あと1台」だが最短残予算超過は全18面に存在。1222/1312状態。手数制限なし、Undo無料で探索できる。難01は出口前台数12手停滞するが、可動範囲拡大等の進捗表示が効く。新規は停滞最大6手、フィードバックなし連続1手以内。
- 難02の掴み位置問題は画面上の正確な小数セル幅へ統一し、下端付近からのドラッグを回帰確認。出口ラベルを独立した暗い高コントラスト札に変更。
- 本番広告、実機、楽しさの判定は未確認。ミューズの独立確認後ゆたさんの最終試遊へ。以降の量産は指示待ち。

## Build 3 独立実プレイ指摘対応
- 易・普と難03は独立合格、難04は13手/実14手でクリア。難05・06は往復・循環で未クリアだったため、追加候補40面を13,012配置から生成。旧難05・06を別IDで置換し、他16面・練習・既存キーは完全不変。旧2面の途中や記録はストレージ内に残るが、新しい盤面には適用しない。
- 新難05は13手、意味ある分岐9、再操作3、非分岐反転0、出口前停滞3、最短付近あと1台予算超過4/6。新難06は14手、意味ある分岐9、再操作3、非分岐反転0、出口前停滞4、予算超過11/14。両方とも全最短解で反転または主役後退必須。旧05の223/226と旧06の166/174から改善。ただし状態数であり実際のプレイヤー確率ではない。指標だけで面白さを断定しない。
- 「出口に近づいた」を廃止。出口前台数変更・障害車入れ替わり・他車可動範囲変化・空き移動・以前の完全同一配置に戻ったことだけを事実として表示。正解手順を自動で教えない。ドラッグ中の着地点予告に移動マス数を表示して、分割移動の読み違いを軽減。
- qa-refine.py：旧保存キーを破壊せず別IDで新2面を最初からプレイ、実ドラッグでクリア。台数・入れ替わり、循環通知を実UIで確認。

## Build 4 デザイン方向確認版
「地下駐車場 B1」：画面はコンクリート・照明・アスファルト・白線・黄黒の出口と一貫させる。共通の角丸パネル・背景テンプレートを撤去し、ホームは出口へ向かう黄色い車の自作ベクター、駐車場の標識風操作、ゲームは立体感のある車の俯瞰・路面、クリアは出庫券風の実手数と最短、アイコンは駐車枠から出口へ向かう黄色の車を採用。
- 自作SVG・CSSのみ、外部素材／有料素材なし。PWAアイコンPNGを全サイズ更新。差し替え前の全19面、エンジン、保存仕様、進捗判定、ドラッグ手数・Undoを保持。
- ドラッグ中の座標追従・着地予告を維持し、スナップの残距離を短い動きで着地、開通時の光、車の出口への加速移動・光るレーン、減速モード配慮を追加。
- 画面合格条件：素材・配色・文字・構図・アイコン・選択操作・達成演出が題材固有。共通基盤は機能のみ。320px含む1画面、PiP、下部広告のみ、視認性維持。qa-design.pyでホーム、プレイ、選択、開通、走行途中、結果の実描画とアイコン生成。最終試遊前にミューズのデザイン方向確認を受ける。

## Build 5: one continuous exit drag
- A clear route allows the goal car to cross the threshold while the pointer remains down. The last cell maps continuously to the outside, allowing a full exit from a phone-sized screen (even a grab near the front). No automatic exit animation begins after release.
- The engine's existing terminal move (goal position 4) represents the full exit. A completed release commits exactly that single move; a partial crossing or pointer cancellation restores the prior position, and returning to the origin never commits. Other cars and blocked goal moves use the original swept collision rules. Catalog, solver, legal moves and storage schema unchanged.
- qa-motion.py checks live exit geometry before release, partial release, return after crossing, and the two-move tutorial. qa-exit-touch.py checks blocked drag, cancellation and full exit at 320/390/430 widths with emulated touch from the nose of the car. qa.py replays all 19 existing solutions at 320/390 and representative solutions at 375/430/1536. Native iPhone feel remains for user trial.
- Solid toolbar eliminates light/title overlap, CSS SVG masks replace font-dependent control marks, exit plaque enlarged within viewport.

## Build 6: cancel ALL partial open-route right drags
When the yellow car has a clear route, any rightward drag that does not fully exit is uncommitted, including a release entirely inside the board. Leftward movement and all other car movement retain their normal rules. The shortest solution is unchanged: a clear route can always be ended in one exit move, so a shortest path never requires a partial rightward move after opening. Mouse and emulated touch tests explicitly include the two-cell in-board release.

## Build 7: light exit flick and B1 polish
- Open-route goal rightward release may commit the existing single exit move either after full crossing or as a deliberate flick: net right displacement >= max(18 CSS px, 0.34 cell), dominant horizontal direction 1.5:1, recent right movement >= max(9 px, 0.16 cell), recent speed >= 0.22 px/ms and last movement within 95 ms. Slow/held/short/diagonal/canceled gestures remain uncommitted. No change to engine, catalog, normal drag or storage.
- Flick carries the car from the live release position through the open gate with a 180-360 ms acceleration, then a gate light and 460 ms exit stamp (tap to skip) transition to the ticket. Full held drag remains direct and the same one move. Reduced-motion respected.
- qa-flick.py: 30 px emulated touch at 320/390/430, actual browser mouse, blocked/tap/short/diagonal/slow/held/return/cancel, motion frame, stamp, skip, and shortest two moves. Updated existing partial-release tests to hold deliberately before release.
- B1 design: concrete grain/light cones, directional hero lighting, vehicle highlight, enamel signage, asphalt frame, tactile controls, receipt and matching icon. Actual home/list/play/gate/exit/result images at 320/390/1536; 180/192/512 icon renders. qa.py covers 19 existing shortest paths at 320 and 390 plus representative other viewports. Real iPhone feel remains unverified.

## Build 8 (v0.8) — 出口ガレージ
- 既存の練習1面と通常18面、engine.mjs、保存キー exitgarage-preview-v1、出庫判定を維持。星は通常面の wins と最短手数から算出。最短なら3、最短+2まで2、その他のクリアは1。練習は対象外。
- 効果音と振動の設定は同じ保存データの任意項目 sound / haptic。Webの振動は対応端末のみ。iOSの触覚はネイティブ実機で別途確認する。
- 右上の操作ボタンを廃止。右端の出口、下部50pxバナー、戻す・リセット、短い画面での上部ボタンの位置を確認。3テーマの駐車場、開通、出庫、星、再挑戦、軽減モーションを確認対象とする。
- qa.py は全体回帰用、qa-flick.py はフリック・取消用。CHROME_BIN に Chromium の実行ファイルを指定。旧版から再開するときは同一オリジンのまま更新する。
