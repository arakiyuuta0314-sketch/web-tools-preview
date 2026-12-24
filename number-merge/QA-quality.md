# APP-024 ナンバー航路 Web v0.17 Build 18
2026-12-24 JST / GPT / Web試遊版

- 盤面とステージ選択に灯台と海の背景を追加。小画面では盤面を優先。各難易度8面の進み具合、面名、次の面を表示。ホームは途中再開を優先し、練習後は未達成の面に直接進める。
- 移動235→165ms、クラシックの出現200→115ms。合体時に波紋を追加。到着表示を完成マスから離し、練習・初クリア・自己ベスト更新・難易度制覇の結果を区別。デイリーと8面目の重複ホーム導線を整理。
- 盤面、ルール、フリック判定、目標の中央保持1.5秒、ヒント残数、保存キー、広告領域を維持。
- Chromiumで通常24面＋デイリー31面の全290手を再生。演出OFFの320×568で全55面の結果ダイアログと記録を確認。練習、クラシック、一手戻す、旧版途中復帰、ヒント消費・模擬追加・再挑戦を確認。
- 320×568、375×667、390×844、414×896、430×932で主要ボタンと盤面の重なりを検査。タッチ模擬は320、390、430幅。無間隔の合成イベントで次へ進まない例があり、操作間隔を設けて3幅で練習→通常01を確認。
- 実機での連続入力、PiP、触覚・音、継続率、収益性は未確認。TestFlightとストア配信は対象外。

---
# APP-024 Quality review — Web v0.16 Build 17
APP-COMMON-20261224-01 / 2026-12-24 JST
## Intent and invariants
ひと払いで盤面全体が寄り、同じ数が重なり、目標を作る／金旗へ届ける瞬間を楽しむ。24通常面＋31日替わり＋練習、クラシック、既存記録、ヒント回数/モック、Undo、フリックのみ、1.5秒目標導入/省略、実況と手数同期、PiP右上、下部広告領域を保護。
## A–D / gate
- A/B/C: separate source/UX review and proposed route; Dots integrated and verified. D blind review was new context, no source, answer or history.
- First impression: bespoke teal sea-chart hero with two 2s converging into 4 and destination pennant; dedicated logo and hierarchy. D first saw 2→4 and gold flag, selected main button. PASS.
- First play: tutorial D left swipe made 4 and arrived; flag target ghost initially read as already having 4, corrected with visibly labeled 目標 number. Normal easy01 was intended introduction. PASS/recheck visual distinction, real first-user sampling still limited.
- Visibility: 5 sizes 320×568, 375×667, 390×844, 430×932, 1536×743; home, goal, stage, daily, classic, ad and controls. Board lowered closer to controls, goal left and optional help right upper. Result text contrast corrected after D; final screenshots show dark text on ticket. PASS browser; real PiP untested.
- Operation: existing slide/merge/spawn & goal controller, 18px threshold preserved. Taps/short swipe no move, valid move once; actual touch emulation at 320/390/430. Persistent merge marks and commentary preserved. PASS.
- Fun: D completed tutorial/easy01, then normal01 independently in 4 legal moves with one Undo (initial wrong direction, changed strategy to combine 16+16 beside flag). D wanted next after that challenge. No claim of retention across all stages.
- Success: last target tile glows, brief destination/number mark before receipt; tap skips. Receipt indicates actual target, actual moves, remaining moves if any and best, retry and next. Motion-off skips animation. PASS for actual representative cases.
- Continuation: retry available on success; next level reachable, record remains. No extra currency or stars imported.
- Regression: engine.js, hint.js, goal.js unchanged byte-for-byte. All 55 stages/daily solutions, 290 moves exact. Existing saved normal01 board/undo, prefs/hint balance, original best retained and restart does not restore free hint; Web reward mock increases 3; five screen sizes and three touch emulations pass.
## Remaining
Real iPhone gestures/feel, sound, haptics, silent mode, full PiP and advertising remain unverified. Native TestFlight and release unchanged. No new boards, real ads or SDK/paid service changes. Hero WebP is contained in version-managed CSS; no network dependency besides normal preview.
