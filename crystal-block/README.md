# Crystal Block Puzzle Web preview

The v1.0 trial has 1,000 open-tray stages across easy (300), normal (400),
and hard (300). The first five stages of each tier are loaded from the
accepted v0.9.4 samples. The existing stage IDs and save version 5 are
used by the expanded bank.

From this directory, run the following offline with Node.js.

```sh
node open-bank-generate.mjs
node open-bank-generate.mjs --check
node open-bank-test.mjs
node placement-test.mjs
```

The generator writes the compact catalog, including a full-clear proof
for every new stage. Check mode regenerates in memory and compares the
result with the checked-in catalog. The generator caps attempts per
piece-count band and fails if it cannot fill the band.

The test replays every proof using the game engine, checks the approved
stages against a baseline hash, and verifies canonical uniqueness, tier
counts, piece-count bands, pagination, and progression. It also reports
the composite difficulty quartiles, transition deltas, greedy outcomes,
and proof characteristics. The composite uses four one-move greedy
policies, their remaining board and tray, the proof's preparation moves
and clear rank, and the number of legal choices along the proof. These
measurements guide selection. Human difficulty and browser interaction
are evaluated during playtesting.

The challenge menu opens a tier and shows 12 stages per page. The stage
header returns to that tier and page. Select a piece, then press or slide
on the board to align its ◇. Release to place it. You can also drag
a piece directly from the tray. Keyboard activation places at the focused cell.
