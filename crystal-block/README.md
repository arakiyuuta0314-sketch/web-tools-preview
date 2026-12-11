# Crystal Block Puzzle Web preview

Open `crystal-block/` from a local static server to start the endless
prototype. Drag a piece from the tray, or select it and tap the board
to align its ◇. With the keyboard, select a piece, move with the arrow
keys and activate the focused cell.

The board clears full rows and columns. A clear earns a combo and
refreshes its two setup moves. Finishing a hand deals three more
pieces. The current run and best score use `app016-crystal-endless-v1`.

`app.mjs` handles the screen and input. `endless.mjs` applies the
prototype rules using the shared crystal-block engine.
