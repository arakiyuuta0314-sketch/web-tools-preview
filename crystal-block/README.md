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
remain stored after subsequent clears. New puzzles use IDs 1000–1093.
Preserve the ID-to-puzzle mapping in future edits and allocate fresh IDs
for any replacement.

This preview uses the [standard preview updater](../docs/PREVIEW_UPDATES.md).
Home shows the catalog version and generated build number. From the
repository root, run `python build-portal.py` before publishing.

## Stage construction and verification

`allclear-bank-v2.mjs` is the frozen v2.0 baseline. The revised bank
keeps 906 puzzles with their original boards, trays, IDs, and routes.
It replaces 18 one-piece puzzles and 76 other stages. The rules dialog
introduces placement, and every numbered stage uses two to five pieces.

Every active puzzle has a losing choice at the opening. It must also
either require a setup move on every solution or offer a losing immediate
line clear with at least four legal openings and a winning-opening
ratio of at most 35%. The analyzer checks every possible opening and
uses a separate exact search restricted to line-clearing moves to test
whether any clear-only solution exists. It reports immediate line
clears, losing clears, winning clears, and winning setups. Opening
counts use tray slots. Forced order counts positions along the stored
witness where multiple shapes can be played but only one shape can
still win, grouping identical pieces. Later positions on other routes
can offer different choices.

The first 20 are two-piece puzzles that require setup. Within that group
and the remaining piece-count bands, stages are sorted by a score using
mandatory setup, the winning-opening ratio, losing line clears, and
forced decisions. Raw counts of losing placements do not add points.
Mean scores rise by band, with possible individual drops at the
introduction and band boundaries. The score measures structural
constraints. It cannot determine how tempting a particular move looks
to a player.

The full audit below uses the same analyzer on both banks. A losing
clear is counted in the percentages when at least one opening move
immediately clears a line and leaves the puzzle unsolvable. Forced
order and score are means.

| Stages | Pieces (old → new) | Mandatory setup | Losing opening clear | Forced order | Score |
| --- | ---: | ---: | ---: | ---: | ---: |
| All 1,000 | 1–5 → 2–5 | 59.8% → 69.2% | 75.2% → 78.8% | 0.93 → 0.97 | 8.00 → 8.42 |
| First 20 | 1–2 → 2 | 0% → 100% | 15% → 10% | 0.00 → 0.00 | 1.53 → 4.46 |
| 1–130 | 1–2 → 2 | 20.0% → 65.4% | 66.9% → 86.2% | 0.36 → 0.58 | 4.05 → 6.20 |
| 131–250 | 3 | 45.8% → 59.2% | 75.8% → 80.0% | 0.61 → 0.68 | 6.01 → 6.61 |
| 251–425 | 3 | 50.9% → 56.6% | 74.9% → 76.6% | 0.79 → 0.80 | 7.20 → 7.46 |
| 426–600 | 4 | 70.9% → 72.6% | 77.7% → 77.7% | 0.89 → 0.87 | 8.51 → 8.52 |
| 601–880 | 4 | 72.5% → 74.6% | 70.4% → 71.4% | 1.14 → 1.14 | 9.25 → 9.36 |
| 881–1000 | 5 | 84.2% → 84.2% | 91.7% → 91.7% | 1.68 → 1.68 | 11.72 → 11.72 |

`node crystal-block/allclear-generate.mjs` audits the frozen bank and
reverse-generates only for open slots using a fixed seed. It starts
from an empty board, adds the lines a forward move would clear, then
removes the piece. Skipping the line addition produces a setup move.
The generator accepts only mandatory-setup replacements and checks
uniqueness against the full old bank as well as accepted candidates.
The uniqueness key transforms the occupied board and tray shape
multiset together across all eight square symmetries, ignoring colors
and tray order. The revised bank has 1,000 distinct puzzles and 927
distinct starting boards under symmetry alone.

The measured audit and generation took 19–26 seconds on the workstation,
with 484 candidate attempts and zero search caps. The generator skips
over-budget candidates and fails before writing if a quota is short.
Changing the seed, shape pool, quotas, or scoring can change generated
IDs. Keep the checked-in bank as the authoritative ID assignment.

Run these scripts from the repository root.

```text
node crystal-block/allclear-test.mjs --full
node crystal-block/placement-test.mjs
node crystal-block/allclear-browser-test.mjs
```

The route test replays all 1,000 witnesses through the gameplay engine
and checks symmetry uniqueness and retained IDs. With `--full` it
also classifies every opening in both banks. The engine regression
test checks a v2.0 stage where the stored witness contains setup and an
alternate solution clears every turn. The route test also checks
repeated undo, restart state,
both failure states, and simultaneous row and column clears. The browser
test serves the existing preview path on a local ephemeral port and uses
the workstation's existing Playwright Core and Edge installations. It
checks 320×568, 375×667, 390×844, and 430×932 layouts, touch and mouse
input, clear effects, paginated stage and record navigation, board
resumption, the rules dialog, old and new saved progress, last-stage
and all-stage results, and the preview updater.
