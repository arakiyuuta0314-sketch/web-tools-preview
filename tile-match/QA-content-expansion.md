# APP-022 追加問題候補 2026-12-25

Source: Web Build 11, commit f78caf9aea75cde11e2eb0594f22328365238175; index Git blob 1a1e7574c685e5d823d9eafcf0ed4d019044dfeb.
Scope: 32 new levels each (201–232), total 96; 696 normal + daily31 + practice1 = 728.
Old 632 boards and IDs unchanged. Existing art, UI components, animation, game rules and save format unchanged. Integration only CAT append, counts, chapter titles and displayed numbers.
Candidate canonical JSON + LF SHA-256 fd5cf04a5dbe8590917c22ab758a0c92525da85e0b27c8b1a7c02a730aea1874.
All 728 engine replays, 22,875 actual engine selections pass; old 632/19,707 unchanged, new 96/3,168. Exact lower bound on peak tray occupancy: new easy3, normal4, hard4; no solution below bound, all found solutions at bound. Star link possible for all, witness 393 star links, multiple distinct match-order routes. 65,136 new-v-old and new-v-new comparisons, duplicate and near-duplicate 0. Greedy trial combined averages (320 trials per board): easy99%, normal81%, hard62%; distributions overlap at extremes, human experience not guaranteed.
Supervisor real-render QA on production PC, Edge with isolated fresh sessions: 320x568, 375x667, 390x844, 430x932, 1536x743. All chapter29 list and stage232 fit within single viewport, no horizontal overflow, banner retained. 3 representative stage201 actual taps, star/clear/reload resume, next stage202, old stage200 partial save and old clear/star retained. Screenshots and supervisor-ui.json alongside. Real iPhone not checked. Independent blind play pending.
No main/public deployment/TestFlight done under this additional content production task.

2026-12-25: ゆたさんの3本Web試遊版反映承認。共通プレビュー採番・ビルドテスト合格。更新後のローカル一覧→新バージョン・ステージ一覧→プレイを320×568、390×844で確認。TestFlight・審査・本番広告は変更しない。
