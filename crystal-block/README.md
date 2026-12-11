# Crystal Block Puzzle Web preview

Open `crystal-block/` from a local static server. The ALL-CLEAR playtest
has 15 stages, with five boards each at 4×4, 6×6, and 8×8. The preview
opens on Home. Play resumes the current unfinished board within the
page session or starts the first uncompleted stage. After all 15 are
cleared, the primary button opens the stage picker. Each stage can be
replayed from the picker.

Every required piece is in the starting tray. Drag a piece or select it
and tap the board to align its ◇. With a keyboard, select a piece, move
the board focus with the arrow keys, and press Enter or Space. A move
clears all full rows and columns simultaneously. Use every piece and
leave the board empty to clear the stage. Undo repeatedly or restart the
current stage, including after a dead end. Use Next after a clear, or
pick any stage.

The browser saves completed stages under `app016-crystal-allclear-v1`.
The earlier preview's storage is preserved.

This preview uses the [standard preview updater](../docs/PREVIEW_UPDATES.md).
Home shows the catalog version and generated build number. From the
repository root, run `python build-portal.py` before publishing.

## APP-014 home template adoption

Home uses the hero, primary Play button, and stage selection feature
from `game-app-starter/templates/app014-layout/index.html` at v0.5.0,
commit `fad714be4a3fb07b05fb27c5bab81575b436863c`.
The existing `layout.css` matches the template source after normalizing
line endings and loads inside the Home shadow root. Home uses the
Crystal Block logo and saved stage clear count. Optional brand and
settings header, rank, classic and daily modes, calendar, records and
scores, and the banner are omitted.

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
checks 320×568 and 390×844 layouts, touch and mouse input, clear effects,
stage navigation, recovery, and saved progress.
