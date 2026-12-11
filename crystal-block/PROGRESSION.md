# APP016 progression audit

The bank contains 1,000 stages in the original 250/350/400 split. All 250 beginner puzzles and all first-20 display positions are preserved. The remaining beginner stages are arranged in 23-stage bands that mix lower and higher measured pressure to smooth the handoff from the strict opening. Middle and advanced stages are ordered by increasing measured pressure across piece counts. Selecting a new tier starts at the low end of that tier, so Next can still step down at a tier boundary.

| Board | 3 pieces | 4 pieces | 5 pieces | 6 pieces | 7 pieces | 8 pieces |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Beginner 4x4 | 120 | 130 | 0 | 0 | 0 | 0 |
| Middle 6x6 | 59 | 166 | 70 | 55 | 0 | 0 |
| Advanced 8x8 | 0 | 86 | 183 | 126 | 5 | 0 |

There are 814 retained IDs and 186 replacement IDs, 1937–2122. Replacements retire the lowest-scoring v2.2 puzzles in their respective tiers. The v2.2 snapshot preserves the full former ID-to-puzzle mapping. On load, saved clears for retired IDs move to the archive under the same key, including saves already stored in the object format.

## Exact evaluation

A physical move is a shape and an absolute placement. Identical copies in the tray are interchangeable. For each reachable decision on a winning route, the solver classifies legal placements by whether any continuation clears the board. A forced shape has multiple legal shapes and exactly one winning shape. A forced position has multiple legal placements and exactly one winning physical placement. A trap turn offers an immediate line clear that loses. A contested turn offers at least two losing physical moves. Each reported counter is its own minimum across **all** winning routes. The counter minimum and the score minimum can occur on different routes.

At each decision the score adds log(legal moves / winning moves), log(1 + losing immediate clears), and one point for a forced shape. It sums these values on the least constrained winning route, with turn weights 1, 1, 1, 0.65, 0.45, 0.35, 0.25, 0.20. It adds two points when every winning route requires at least one move without a line clear. Placement count or stage number contributes no standalone bonus. A step with all legal moves winning contributes zero. The solver uses occupancy bitboards, identical-slot symmetry, state memoization, exact one-piece finishing boards, and memoized decision profiles.

Every addition has multiple legal opening shapes with one winning shape, at most 25% winning opening placements, and a losing opening clear. On every winning route, the first three decisions include three contested turns, at least two forced-shape turns, at least one forced-position turn, and at least two trap turns. Each of the first 20 still has one winning physical opener, which performs no line clear, and at least one losing immediate clear.

## Bounded generation

The generator reverses clears from dense existing five-piece 8x8 boards or from five-piece 6x6 boards. For 7–8 pieces it also tries reversing a setup that removes part of a later clear, then reversing another clear from the resulting board. It rejects alternative opening shapes, excessive winning placements, symmetry duplicates across all three published snapshots, and searches exceeding the cap.

| Board and pieces | Benchmark accepted / attempts | Full accepted / attempts | Full search caps | Full seconds |
| --- | ---: | ---: | ---: | ---: |
| 8x8, 6 | 20 / 396 | 126 / 4,043 | 60 | 8.09 |
| 8x8, 7 | 1 / 1,500 | 5 / 4,500 | 1,328 | 58.10 |
| 8x8, 8 | 0 / 1,500 | 0 / 4,500 | 2,790 | 107.51 |
| 6x6, 6 | — | 55 / 218 | 24 | 2.10 |

The benchmark used 9,000 search visits per candidate. The 6-, 7- and 8-piece cases took 1.03, 11.29 and 30.29 seconds, with 9, 280 and 886 search caps respectively. Full generation used 10,000 visits per candidate. The 8-piece search classified one full opening under its cap and that candidate failed the acceptance criteria. The sampled search does not establish feasibility beyond these limits. The live bank uses 6–7 pieces in its expanded upper tier. Scores measure solver constraints and still need a human playtest for perceived difficulty.

Run `node crystal-block/allclear-progression-generate.mjs --benchmark` to reproduce a bounded sample without writing. `--write` runs full generation from v2.2, and `--reorder --write` reuses the current additions. Run `node crystal-block/allclear-test.mjs --full` to replay every witness through the engine and audit the exact distributions, including retired IDs and 23–25-stage windows.

## Measured progression

All cells show v2.2 → current bank means at the same display positions. Forced shape, forced position and trap turns refer to the first three decisions. Later forced shape counts turns from the fourth onward.

| Stages | Route score | v2.2 score | Forced shape | Forced position | Trap turns | Later forced shape |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1-20 | 10.77 → 10.77 | 6.96 → 6.96 | 1.55 → 1.55 | 2.75 → 2.75 | 1.90 → 1.90 | 0.00 → 0.00 |
| 21-96 | 10.02 → 10.65 | 5.70 → 5.69 | 1.72 → 1.59 | 1.91 → 1.51 | 1.59 → 2.04 | 0.00 → 0.00 |
| 97-173 | 10.77 → 11.22 | 5.75 → 6.17 | 1.47 → 1.68 | 1.26 → 1.45 | 2.10 → 1.87 | 0.00 → 0.00 |
| 174-250 | 13.19 → 12.12 | 6.79 → 6.38 | 1.91 → 1.83 | 1.52 → 1.71 | 2.40 → 2.19 | 0.00 → 0.00 |
| 251-366 | 13.00 → 14.56 | 6.41 → 6.69 | 1.72 → 1.66 | 2.16 → 1.70 | 1.66 → 1.83 | 0.00 → 0.02 |
| 367-483 | 16.65 → 17.10 | 6.99 → 7.47 | 2.22 → 2.32 | 1.58 → 1.86 | 2.32 → 2.45 | 0.00 → 0.11 |
| 484-600 | 18.06 → 20.79 | 7.74 → 8.13 | 2.10 → 2.47 | 1.92 → 2.26 | 2.49 → 2.72 | 0.28 → 0.61 |
| 601-733 | 18.33 → 20.30 | 7.00 → 7.76 | 2.35 → 2.56 | 2.24 → 2.41 | 2.08 → 2.22 | 0.00 → 0.41 |
| 734-866 | 20.75 → 22.02 | 7.44 → 7.73 | 2.70 → 2.80 | 2.61 → 2.68 | 2.37 → 2.45 | 0.57 → 0.92 |
| 867-1000 | 21.30 → 24.02 | 8.42 → 8.17 | 2.39 → 2.93 | 2.36 → 2.74 | 2.30 → 2.94 | 0.63 → 1.75 |
| 976-1000 | 21.97 → 25.02 | 9.16 → 8.73 | 2.20 → 3.00 | 2.16 → 2.84 | 2.36 → 3.00 | 0.60 → 1.92 |

In stages 976–1000, the average winning opening share rose from 4.30% to 5.38%, and losing opening clears fell from 6.52 to 5.24. The same band now forces a shape and presents a losing clear at each of the first three turns on every winning route, with an average of 1.92 further forced-shape turns, up from 0.60.

Six or more pieces occur in 53 of the last 175 middle stages and 121 of the last 200 advanced stages, including 72 of the final 75. The five seven-piece stages land at 653, 704, 743, 784 and 790 based on the constraints of their winning routes.

### Progression windows

| Stages | Route score | Winning opening share (%) | Losing opening clears | Later contested turns |
| --- | ---: | ---: | ---: | ---: |
| 21-43 | 8.13 → 10.17 | 15.24 → 13.77 | 2.39 → 3.22 | 0.00 → 0.35 |
| 44-66 | 10.11 → 10.65 | 13.46 → 14.97 | 2.13 → 3.00 | 0.00 → 0.35 |
| 67-89 | 11.48 → 10.83 | 11.53 → 13.39 | 0.83 → 3.04 | 0.00 → 0.30 |
| 90-112 | 11.52 → 10.95 | 11.99 → 14.04 | 1.83 → 1.87 | 0.00 → 0.17 |
| 113-135 | 10.19 → 11.05 | 13.46 → 14.34 | 3.35 → 2.17 | 0.26 → 0.26 |
| 136-158 | 10.49 → 11.24 | 14.97 → 13.22 | 2.65 → 2.04 | 0.48 → 0.13 |
| 159-181 | 11.13 → 11.47 | 15.19 → 11.34 | 2.91 → 1.48 | 0.43 → 0.04 |
| 182-204 | 11.74 → 11.73 | 15.44 → 13.46 | 3.22 → 3.48 | 0.35 → 0.22 |
| 205-227 | 12.84 → 12.24 | 14.27 → 13.84 | 3.87 → 3.39 | 0.52 → 0.35 |
| 228-250 | 15.70 → 13.01 | 8.72 → 11.91 | 3.83 → 3.30 | 0.70 → 0.57 |
| 251-275 | 10.81 → 13.29 | 8.08 → 5.95 | 2.08 → 2.28 | 0.00 → 0.12 |
| 276-300 | 12.63 → 14.10 | 6.31 → 6.44 | 2.60 → 1.76 | 0.00 → 0.56 |
| 301-325 | 13.37 → 14.75 | 4.91 → 6.11 | 1.56 → 2.04 | 0.00 → 0.80 |
| 326-350 | 15.40 → 15.32 | 4.13 → 6.25 | 2.56 → 2.84 | 0.00 → 0.96 |
| 351-375 | 13.51 → 15.89 | 9.31 → 5.32 | 2.16 → 2.28 | 0.84 → 0.92 |
| 376-400 | 15.72 → 16.31 | 5.15 → 6.18 | 1.68 → 1.92 | 0.96 → 0.56 |
| 401-425 | 16.49 → 16.76 | 6.06 → 5.75 | 2.68 → 3.28 | 0.96 → 1.04 |
| 426-450 | 16.79 → 17.44 | 6.28 → 4.88 | 1.92 → 2.60 | 0.48 → 1.08 |
| 451-475 | 17.58 → 17.89 | 5.22 → 5.98 | 2.80 → 2.68 | 0.80 → 1.40 |
| 476-500 | 18.07 → 18.43 | 3.67 → 5.73 | 2.76 → 2.92 | 0.76 → 1.32 |
| 501-525 | 19.65 → 19.28 | 2.83 → 5.16 | 4.04 → 3.64 | 0.92 → 1.84 |
| 526-550 | 15.20 → 20.35 | 9.59 → 4.57 | 3.08 → 3.68 | 1.80 → 1.56 |
| 551-575 | 17.22 → 21.62 | 6.94 → 6.00 | 3.16 → 4.36 | 1.72 → 2.44 |
| 576-600 | 20.32 → 23.44 | 5.26 → 5.92 | 4.68 → 5.32 | 1.96 → 2.72 |
| 601-625 | 16.06 → 19.51 | 4.66 → 3.40 | 2.16 → 3.44 | 0.96 → 1.32 |
| 626-650 | 17.64 → 19.84 | 3.06 → 4.79 | 2.96 → 3.20 | 0.96 → 1.36 |
| 651-675 | 18.17 → 20.25 | 3.02 → 6.72 | 2.64 → 3.24 | 0.96 → 1.72 |
| 676-700 | 19.32 → 20.64 | 2.47 → 5.93 | 4.04 → 2.92 | 0.92 → 1.40 |
| 701-725 | 19.91 → 20.98 | 2.47 → 4.96 | 3.72 → 3.28 | 0.96 → 1.68 |
| 726-750 | 20.42 → 21.22 | 2.57 → 5.54 | 3.52 → 2.72 | 0.96 → 1.76 |
| 751-775 | 20.89 → 21.45 | 1.97 → 5.17 | 3.68 → 3.76 | 0.80 → 1.44 |
| 776-800 | 20.14 → 21.79 | 7.46 → 5.03 | 2.60 → 3.88 | 1.80 → 1.72 |
| 801-825 | 21.03 → 22.16 | 5.86 → 9.29 | 2.08 → 3.60 | 1.80 → 1.68 |
| 826-850 | 20.97 → 22.65 | 10.98 → 10.77 | 2.28 → 5.48 | 1.88 → 2.04 |
| 851-875 | 21.35 → 22.92 | 10.54 → 15.17 | 2.60 → 3.64 | 1.84 → 2.40 |
| 876-900 | 20.39 → 23.28 | 7.11 → 9.97 | 2.28 → 3.52 | 1.80 → 2.24 |
| 901-925 | 21.02 → 23.69 | 5.63 → 8.93 | 2.88 → 3.44 | 1.68 → 2.12 |
| 926-950 | 21.50 → 24.07 | 5.89 → 7.77 | 4.48 → 3.00 | 1.96 → 2.08 |
| 951-975 | 21.32 → 24.43 | 5.38 → 7.41 | 5.80 → 4.24 | 1.84 → 2.12 |
| 976-1000 | 21.97 → 25.02 | 4.30 → 5.38 | 6.52 → 5.24 | 2.00 → 2.12 |
