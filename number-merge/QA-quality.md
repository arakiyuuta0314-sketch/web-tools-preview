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
