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
The original 15 puzzles retain IDs 0–14, boards, trays, and witnesses in
`allclear-legacy.mjs`, so their saved clears work directly. Display
numbers are one-based positions in the bank and may differ from the
original preview. Preserve the ID-to-puzzle mapping in future edits.
Allocate new IDs for new puzzles and change only the order when tuning
progression.

This preview uses the [standard preview updater](../docs/PREVIEW_UPDATES.md).
Home shows the catalog version and generated build number. From the
repository root, run `python build-portal.py` before publishing.

## Stage construction and verification

`node crystal-block/allclear-generate.mjs` reproduces the checked-in
`allclear-bank.mjs` with a fixed seed. Candidates are constructed
backward from an empty board by adding the lines the forward turn will
clear and removing its piece. Removing a piece without adding lines
creates a setup move. Each accepted route is classified by a bounded
exhaustive search. The generator drops over-budget candidates and
reports an error before writing the bank if any quota falls short.
Changing the seed, shape pool, quotas, or scoring can change generated
IDs. Keep the published file as the source of truth for ID assignments.

Uniqueness is based on occupied cells and the multiset of tray shapes.
The key ignores colors and tray order and applies all eight square
symmetries to the board and hand together. Progression uses piece-count
bands and sorts each band by a score combining setup moves, legal losing
openings, winning-opening ratio, losing line clears, and forced choices.
A forced choice is a non-final witness position with several legal
moves and only one winning continuation. The first two stages retain
their tutorial order. The metric is a difficulty proxy and individual
measures can fluctuate, particularly at band transitions.

The release bank took 57.71 seconds to generate and has 947 distinct
starting layouts after normalizing board symmetry alone. The table
reports mean witness metrics across each full band.

| Stages | Pieces | Setup moves | Losing openings | Winning openings | Losing line clears | Forced choices |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1–18 | 1 | 0.00 | 3.8 | 35.3% | 0.3 | 0.00 |
| 19–130 | 2 | 0.27 | 8.7 | 23.7% | 1.7 | 0.43 |
| 131–250 | 3 | 0.63 | 13.0 | 23.1% | 3.6 | 0.53 |
| 251–425 | 3 | 0.68 | 30.7 | 11.6% | 3.7 | 0.77 |
| 426–600 | 4 | 1.27 | 44.6 | 10.8% | 6.4 | 0.77 |
| 601–880 | 4 | 1.21 | 77.7 | 5.5% | 5.4 | 1.04 |
| 881–1000 | 5 | 1.19 | 43.2 | 6.8% | 11.5 | 1.52 |

Run these scripts from the repository root.

```text
node crystal-block/allclear-test.mjs
node crystal-block/placement-test.mjs
node crystal-block/allclear-browser-test.mjs
```

The route test replays all 1,000 witnesses through the gameplay engine
and checks symmetry uniqueness and sampled progression metrics. Add
`--full` to classify the openings and witness decisions in all 1,000
puzzles. It also
checks repeated undo, restart state,
both failure states, and simultaneous row and column clears. The browser
test serves the existing preview path on a local ephemeral port and uses
the workstation's existing Playwright Core and Edge installations. It
checks 320×568, 375×667, 390×844, and 430×932 layouts, touch and mouse
input, clear effects, paginated stage and record navigation, board
resumption, the rules dialog, old and new saved progress, last-stage
and all-stage results, and the preview updater.
