# APP-022 Quality review — Web v0.9 Build 10
APP-COMMON-20261224-01 / 2026-12-24 JST
## Intent and invariants
同柄を見つけ、3枚そろえて消すと、次の絵札が開くことを気持ちよく感じる。600通常面、31日替わり、練習1、問題ID・固定配置・解法、7/6/5枠、保存キーと記録、下見、Undo、1画面、PiP右上、下部広告領域を変更しない。
## A–D / gate
- A/B/C: separate source/UX review and proposed route; Dots integrated and verified. D blind review was in a new context, candidate URL/size only; no solution or implementation history.
- First impression: bespoke moonlit ceramic garden and matching three crescent tiles lead to play; original separate illustration replaces ornamental template. 390×844 and compact 320×568 actual screenshot examined.
- First play: D naturally tapped the gold main button, then three moons and three stars; opened tiles explained the rule by the visible change. PASS.
- Visibility: five sizes 320×568, 375×667, 390×844, 430×932, 1536×743; home, practice, individual difficulties, chapter picker, ad reservation. Compact title contrast and action labels adjusted. PASS browser; real iPhone/PiP unverified.
- Operation: keep state commit immediate; visual-only tile travel, trio disappearance and newly available tile highlight. Final move's completion precedes result; skip, replay, motion-off immediate response. Touch emulated at 320/390/430. PASS.
- Fun: D played easy01, normal01 and hard01 without solution. Easy01 needed temporary storage and finding the third tile; revealing a hidden match was satisfying. Normal01 was solvable without mixed storage and felt more routine in its later part. Hard01 began with no exposed triple, requiring planning behind a mushroom and one four-tile mixed-tray sequence, but the latter half became routine for this reviewer. Existing introductory boards are retained: quality concern for that single board, not evidence about all 600. Difficulties/chapter jump remain available. Do not count this as proof of overall replay appeal; evaluate on representative harder boards and user trial; no silent reshuffle.
- Success: D reported the actual final emblem repeated on the result and correct set count felt connected to last move. Next/retry/stage selection/home offered at normal result, allowing immediate access to another difficulty. PASS for samples.
- Continuation: D chose next after easy; wanted harder challenge after normal01. Not a retention-rate claim.
- Regression: entire embedded engine block byte-for-byte identical; 632 witness solutions / 19,707 selections exact. UI 5 sizes with three difficulties, practice clear/retry, undo/peek/resume and jump to chapter25. Old progress at hard192, previous clear flags and motion-off confirmed. The hero asset is compressed WebP in versioned stylesheet (same asset bytes) for the web build, no third-party requests.
## Remaining
No TestFlight, store submission, external ads, SDK, paid services, production sound changes; actual iPhone tactile, PiP, ad and overall player retention unverified. No level generation or replacement.

### Additional D harder-board sample
Hard191 (42 tiles, 5 slots), 24 selections / 8 matches and 18 tiles remaining: no mixed-icon storage required; some hidden matching tiles had to be uncovered, but the reviewer could keep matching one icon at a time, maximum tray occupancy 3. Whole board not completed. This confirms a concrete gameplay-density concern beyond introductory stages. Treat fun/continuation as conditional, not a product-quality pass for all 600. A UI-only Web trial update is reversible and preserves every existing board and save; any later content re-selection requires a separate decision to protect established records. Stage choice is accessible directly from normal results to let players select other existing challenges. No additional board sampling or changes inferred.


## v0.10 Build 11 · 2026-12-24

- Build 10 の盤面・判定エンジンを維持。通常600、デイリー31、練習1の既存解法19,707手を再生。通常とデイリーの全631面で2手連続消去（星結び）を含むクリア手順も確認。クリア条件、広告枠、設定は従来どおり。星結びはクリア時に別途記録。
- Chromium で幅320、375、390、430、1536の代表面と広告枠を確認。下見、取り消し、旧版途中記録から再開、演出オフ、クリア、旧版からの自動更新と操作後の更新通知を確認。
- 商品性は継続評価。安全な組を取るだけでも進めるため、星結びを狙う楽しさと繰り返し感の変化は人の試遊で確認する。実機の振動・音・PiP・広告・購入は未確認。
