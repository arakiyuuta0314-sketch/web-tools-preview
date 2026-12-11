# Crystal Block Puzzle Web preview

Open `crystal-block/` from a local static server. The ALL-CLEAR playtest
has 15 stages, with five boards each at 4×4, 6×6, and 8×8. Home adapts
the APP017 Diamond Dig composition with an illuminated crystal hero,
an overlapping ice-blue and lavender title, a compact total-clear
strip, and three difficulty cards. Each card shows its clear count and
opens its own five-stage list. The two secondary cards open an
illustrated rules dialog and a record of saved stage clears.

つづきから on Home resumes the current unfinished board
within the page session or opens the first uncompleted stage. It is
hidden after all 15 stages are cleared. Back from play returns to the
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
entire bank and offers the next stage, the stage list, and Home. On the
last stage, the stage list is the primary action.

On the final move, the placement impact starts and the line sweeps
charge and break each gem in sequence. The fragments and intersection
glows fade alongside the rim wave. The dialog opens as soon as the
longest of these effects ends. The rim ends at 520 ms, fragments end
350 ms after their gem breaks, and intersection glows end 330 ms after
the second sweep arrives. The final move skips the board-wide nova,
stars, and clear banner. A final move with no lines uses only the
placement impact (360 ms when present). With reduced motion the dialog
opens in the same move handler.

The browser saves completed stages under `app016-crystal-allclear-v1`.
The earlier preview's storage is preserved.

This preview uses the [standard preview updater](../docs/PREVIEW_UPDATES.md).
Home shows the catalog version and generated build number. From the
repository root, run `python build-portal.py` before publishing.

## Stage construction and verification

`allclear-generate.mjs` constructs fixed-seed candidates backward from
an empty board. Each reverse step adds a union of cleared lines and
removes a fitting piece, or removes a piece to create a setup move.
The generator checks that the forward move restores the previous board
and screens the candidate with an exhaustive solver. Stage 1 uses a
hand-authored row completion to introduce the controls. The published
bank and solution witnesses live in `allclear-stages.mjs`.

Stages 1–5 introduce single and multiple line clears. Every witness move
in this group clears at least one line. Stages 6–10 introduce setup
moves and competing piece orders. The 8×8 stages use four or five
pieces. The counts below distinguish legal openings from openings with
a complete solution. A forced clearance is an intermediate state on
the witness where several moves are legal and exactly one leads to a
solution. That move clears a line.

| Stage | Legal first moves | Winning first moves | Losing first moves that clear a line | Forced move |
| --- | ---: | ---: | ---: | ---: |
| 11 | 91 | 2 | 1 | 3 |
| 12 | 39 | 2 | 2 | 3 |
| 13 | 73 | 3 | 1 | 2 |
| 14 | 39 | 3 | 2 | 4 |
| 15 | 37 | 2 | 8 | 2 |

Run these scripts from the repository root.

```text
node crystal-block/allclear-test.mjs
node crystal-block/placement-test.mjs
node crystal-block/allclear-browser-test.mjs
```

The route test checks all 15 witnesses against the gameplay rules and
reports the opening counts. It also checks repeated undo, restart state,
both failure states, and simultaneous row and column clears. The browser
test serves the existing preview path on a local ephemeral port and uses
the workstation's existing Playwright Core and Edge installations. It
checks 320×568, 375×667, 390×844, and 430×932 layouts, touch and mouse
input, clear effects, difficulty and stage navigation, board resumption,
the rules and records dialogs, saved progress, and the preview updater.
