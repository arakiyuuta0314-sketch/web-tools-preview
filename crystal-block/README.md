# 全消しブロックパズル · APP016 Web preview

Open `crystal-block/` from a local static server. The ALL-CLEAR bank has
1,000 stages: 250 easy (4×4), 350 medium (6×6), and 400 hard (8×8). Home adapts
the APP017 Diamond Dig composition with an illuminated crystal hero,
an overlapping ice-blue and lavender title, a compact total-clear
strip, and three difficulty cards. Each card shows its clear count and
opens its own stage list. The list shows up to 20 stages in a four-column
grid with a visible number range, previous and next controls, and clear
marks. It opens to the current stage's page in that tier, or the page of
the first uncleared stage. The secondary cards open an illustrated rules
dialog and paginated clear records with tier controls.

つづきから on Home resumes the current unfinished board
within the page session or opens the first uncompleted stage. It is
hidden after all 1,000 stages are cleared. Back from play returns to the
current tier's stage list, and Back from that list returns Home.
Cleared stages display a checkmark and can be replayed. Selecting the
current unfinished stage also resumes its board.

Every required piece is in the starting tray. Drag a piece or select it
and tap the board to align its ◇. With a keyboard, select a piece, move
the board focus with the arrow keys, and press Enter or Space. A move
clears all full rows and columns simultaneously. Use every piece and
leave the board empty to clear the stage. Undo repeatedly or restart the
current stage, including after a dead end. After the crystal clear effect
finishes, a centered result dialog shows the stage, used and total pieces,
and saved clear progress for its difficulty. It celebrates clearing the
entire bank once every stage is cleared. Next follows display order
across page and tier boundaries. On the last numbered stage, the stage
list is the primary action.

On the final move, the placement impact starts and the line sweeps
charge and break each gem in sequence. The fragments and intersection
glows fade alongside the rim wave. The dialog opens as soon as the
longest of these effects ends. The rim ends at 520 ms, fragments end
350 ms after their gem breaks, and intersection glows end 330 ms after
the second sweep arrives. The final move skips the board-wide nova,
stars, and clear banner. A final move with no lines uses only the
placement impact (360 ms when present). With reduced motion the dialog
opens in the same move handler.

The browser saves completed stage IDs under `app016-crystal-allclear-v1`.
On load, the old ID array migrates to `{completed, archived}` under the
same key. Clears for retained IDs still count and follow the puzzle to
its new display number. Removed IDs stay in the archive. Archived clears
do not count on Home, in the stage list, or in clear records, and they
remain stored after subsequent clears. The v2.4 replacements use IDs above
the v2.3 maximum of 2122.
Preserve the ID-to-puzzle mapping in future edits and allocate fresh IDs
for any replacement.

This preview uses the [standard preview updater](../docs/PREVIEW_UPDATES.md).
Home shows the catalog version and generated build number. From the
repository root, run `python build-portal.py` before publishing.

## Current stage bank

The [progression audit](PROGRESSION.md) documents the solver, generation
limits, stage counts and measured difficulty for the current bank.
`allclear-bank-v23.mjs` freezes the complete v2.3 Build 10 bank. The
first 600 stages carry forward in the same order with their original
IDs, boards, trays and routes. The 400 advanced stages use up to seven
pieces, with rising 25-stage rolling averages of full-route pressure.
Each finale stage has
three forced-shape turns and three losing-clear traps in its first
three moves, plus at least two later contested and forced-shape turns,
across all winning continuations.

`allclear-bank-v22.mjs` preserves the v2.2 bank, including IDs retired
in v2.3.

## Historical v2.2 stage construction and verification

`allclear-bank-v21.mjs` freezes v2.1 Build 8. `allclear-bank-v2.mjs` retains
the v2.0 snapshot. The live bank retains every eligible v2.1 puzzle with
its original ID, starting board, tray, and stored solution. The generator
reserves keys from both published banks, including retired puzzles, and
allocates replacement IDs above the highest published ID.

All 1,000 stages use three to five pieces. Every opening has legal moves
for multiple shapes, only one of which can still win. At most 25% of
physical opening moves win, and at least two lose. Each stage offers an
immediate line clear that loses either at the opening or at the second
decision after **every** winning opening. Identical pieces placed at
the same position count as one physical move.

The first 20 are three-piece 4×4 stages. Each has exactly one winning
physical first move, which sets up a later clear. At least one losing
opening clears a line immediately. The exact solver classifies every
physical opening and all second decisions after winning openings. A
separate exact search tests whether any solution clears at every step.
An independent search through the gameplay engine cross-checks the first
20. Every stored solution also runs through the engine.

The piece counts progress from 3 to 4 on 4×4, 3 to 5 on 6×6, and 4 to 5
on 8×8. Each piece-count band sorts by the share of winning openings,
losing opening clears, mandatory setup, and traps or forced shape
choices present after every winning opening. The introductory 20 appear
before the rest of their band. Scores can drop at that boundary and
between bands.

`node crystal-block/allclear-generate.mjs --benchmark` measures the
three-piece 4×4 introduction without writing a bank.
`--benchmark-hard` samples 20 replacements using v2.1 four-piece
8×8 boards as starting points, also without writing the bank. Full
generation uses a fixed seed and builds solutions backwards from the
empty board. For 8×8 five-piece replacements it adds a move before a
certified four-piece puzzle, allowing up to three lines in that move.
It filters candidates by legal opening structure before search and stops
searching an opening as soon as a second shape can win or the winning
share exceeds 25%. A quick witness replay can reject an alternative
ordering that already proves a candidate too easy. Search caps discard
candidates. The generator fails
before writing if it misses a quota. Symmetry keys transform the occupied
board and tray shape multiset together across all eight square symmetries,
ignoring colors and tray order. Keep the checked-in bank as the
authoritative ID assignment when editing this generator in the future.

The introduction benchmark found 20 strict three-piece stages while
filling the 120-stage band in 3,344 trials, with zero search caps. The
five-piece 8×8 benchmark found 20 replacements in 2,067 trials in about
7 seconds. Full generation took about 29 seconds across 28,400 trials,
with 343 candidates discarded at the search cap. It retained 157 stages
and assigned IDs 1094–1936 to 843 replacements.

### v2.1 Build 8 audit and revised bank

Both banks were measured with the same physical-move solver. “Forced
second shape” means the second decision forces one shape after every
winning opening. That shape can vary with the opening. Average winning
share is the mean of each stage's winning openings divided by its legal
openings.

| Stages | Forced opening shape | Losing opening clear | Average winning share | Forced second shape | Strict stages |
| --- | ---: | ---: | ---: | ---: | ---: |
| First 20 | 0% → 100% | 10% → 100% | 15.53% → 9.18% | 0% → 55% | 0 → 20 |
| 4×4 · 250 | 42% → 100% | 83.20% → 90.80% | 16.74% → 13.09% | 12.40% → 50.00% | 0 → 26 |
| 6×6 · 350 | 17.14% → 100% | 77.14% → 93.43% | 10.41% → 5.98% | 26.29% → 60.29% | 4 → 46 |
| 8×8 · 400 | 19% → 100% | 77.50% → 94.25% | 5.40% → 5.21% | 19.25% → 79.25% | 9 → 12 |
| All 1,000 | 24.10% → 100% | 78.80% → 93.10% | 9.99% → 7.45% | 20% → 65.30% | 13 → 84 |

The old first 20 each used two pieces, and 1 of 20 had a unique physical
opening. Grouping duplicate tray copies accounts for the difference
from the earlier slot-based unique-opening count and for the old 8×8
strict count of 9 physical stages versus 6 slot-counted stages. The new
first 20 each have at least six distinct losing openings. The five-piece
8×8 band forces a second shape on 94.09% of its stages. Across the bank
mandatory setup rose from 69.2% to 75.4%, while it fell from 77.5% to
72.0% on 8×8. All 1,000 puzzles are unique under square symmetry, with
970 distinct starting boards under board symmetry alone.

These metrics establish the available choices and their consequences.
A fresh human playtest is still needed to judge whether the traps are
tempting and whether the progression feels sufficiently challenging.

Run these scripts from the repository root.

```text
node crystal-block/allclear-test.mjs --full
node crystal-block/placement-test.mjs
node crystal-block/allclear-browser-test.mjs
```

The browser suite uses local Playwright Core and Edge at 320×568, 375×667,
390×844, and 430×932. It covers touch and mouse input, undo and failure
recovery, clear effects and results, stage and record pagination, board
resumption, progress migration, and the shared updater.
