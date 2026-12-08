(() => {
  // app:app.config.json
  var storageNamespace = "line-connect-app015";

  // app:src\lib\feedback.mjs
  function createFeedback({ doc = document, win = window, toastNode }) {
    if (!toastNode || !doc?.body || !win) throw new Error("Feedback: document, window and toast node are required");
    let toastTimer;
    let confirmationOpen = false;
    const notify = (message, { durationMs = 3e3 } = {}) => {
      if (typeof message !== "string" || !message.trim()) throw new Error("Feedback: non-empty message required");
      if (!Number.isSafeInteger(durationMs) || durationMs < 0) throw new Error("Feedback: invalid duration");
      toastNode.textContent = message;
      toastNode.hidden = false;
      if (toastTimer !== void 0) win.clearTimeout(toastTimer);
      toastTimer = durationMs ? win.setTimeout(() => {
        toastNode.hidden = true;
        toastTimer = void 0;
      }, durationMs) : void 0;
    };
    const confirmAction = ({ title = "\u78BA\u8A8D", message, acceptLabel = "\u7D9A\u3051\u308B", cancelLabel = "\u30AD\u30E3\u30F3\u30BB\u30EB", danger = false }) => {
      if (confirmationOpen) return Promise.reject(new Error("Feedback: a confirmation is already open"));
      if (typeof message !== "string" || !message.trim()) return Promise.reject(new Error("Feedback: confirmation message required"));
      confirmationOpen = true;
      return new Promise((resolve) => {
        const previousFocus = doc.activeElement;
        const panel = doc.createElement("div");
        panel.className = "shared-confirm-backdrop";
        panel.innerHTML = '<section class="shared-confirm-panel" role="dialog" aria-modal="true" aria-labelledby="shared-confirm-title" aria-describedby="shared-confirm-message"><h2 id="shared-confirm-title"></h2><p id="shared-confirm-message"></p><div class="shared-confirm-actions"><button type="button" data-confirm-cancel></button><button type="button" data-confirm-accept></button></div></section>';
        panel.querySelector("#shared-confirm-title").textContent = title;
        panel.querySelector("#shared-confirm-message").textContent = message;
        const cancel = panel.querySelector("[data-confirm-cancel]");
        const accept = panel.querySelector("[data-confirm-accept]");
        cancel.textContent = cancelLabel;
        accept.textContent = acceptLabel;
        if (danger) accept.classList.add("danger");
        const hiddenPrior = [];
        for (const element of doc.body.children) {
          if (element !== panel) {
            hiddenPrior.push([element, element.inert]);
            element.inert = true;
          }
        }
        function finish(approved) {
          doc.removeEventListener("keydown", onKey, true);
          panel.remove();
          for (const [node, wasInert] of hiddenPrior) node.inert = wasInert;
          confirmationOpen = false;
          if (previousFocus?.isConnected && !previousFocus.inert) previousFocus.focus();
          resolve(approved);
        }
        function onKey(event) {
          if (event.key === "Escape") {
            event.preventDefault();
            event.stopImmediatePropagation();
            finish(false);
            return;
          }
          if (event.key !== "Tab") return;
          const first = cancel, last = accept;
          if (event.shiftKey && doc.activeElement === first) {
            event.preventDefault();
            event.stopImmediatePropagation();
            last.focus();
          } else if (!event.shiftKey && doc.activeElement === last) {
            event.preventDefault();
            event.stopImmediatePropagation();
            first.focus();
          }
        }
        cancel.addEventListener("click", () => finish(false));
        accept.addEventListener("click", () => finish(true));
        panel.addEventListener("click", (event) => {
          if (event.target === panel) finish(false);
        });
        doc.body.appendChild(panel);
        doc.addEventListener("keydown", onKey, true);
        cancel.focus();
      });
    };
    async function withBusy(button2, action) {
      if (!button2 || typeof action !== "function") throw new TypeError("Feedback: button and action required");
      if (button2.dataset.sharedBusy === "true") return false;
      const wasDisabled = button2.disabled, priorBusy = button2.getAttribute("aria-busy");
      button2.dataset.sharedBusy = "true";
      button2.disabled = true;
      button2.setAttribute("aria-busy", "true");
      try {
        return await action();
      } finally {
        delete button2.dataset.sharedBusy;
        button2.disabled = wasDisabled;
        if (priorBusy === null) button2.removeAttribute("aria-busy");
        else button2.setAttribute("aria-busy", priorBusy);
      }
    }
    return { notify, confirmAction, withBusy };
  }

  // app:src\lib\migration.mjs
  function createVersionedStore({ store: store2, key, currentVersion, validators, migrations = {}, createInitial }) {
    if (!store2 || !["getItem", "setItem", "removeItem"].every((x) => typeof store2[x] === "function"))
      throw new TypeError("Migration: Storage API required");
    if (typeof key !== "string" || !/^[A-Za-z0-9_.-]{3,160}$/.test(key))
      throw new Error("Migration: valid namespaced storage key required");
    if (!Number.isSafeInteger(currentVersion) || currentVersion < 1) throw new Error("Migration: invalid current version");
    if (!validators || typeof validators !== "object" || typeof validators[currentVersion] !== "function" || typeof createInitial !== "function") throw new Error("Migration: validators and initializer required");
    const check = (state, version) => {
      if (!state || typeof state !== "object" || Array.isArray(state) || state.version !== version)
        throw new Error("Migration: expected version " + version);
      if (typeof validators[version] !== "function") throw new Error("Migration: missing validator for v" + version);
      validators[version](state);
    };
    const parse = (raw2) => {
      let state;
      try {
        state = JSON.parse(raw2);
      } catch {
        throw new Error("Migration: malformed stored JSON: " + key);
      }
      if (!Number.isSafeInteger(state?.version) || state.version < 1) throw new Error("Migration: missing/invalid version");
      return state;
    };
    function evaluate(raw2) {
      let state = parse(raw2);
      if (state.version > currentVersion) throw new Error("Migration: future version " + state.version + " is not supported");
      const originalVersion = state.version;
      check(state, originalVersion);
      while (state.version < currentVersion) {
        const from = state.version, step = migrations[from];
        if (typeof step !== "function") throw new Error("Migration: no explicit migration from v" + from);
        let output = step(structuredClone(state));
        if (output?.version !== from + 1) throw new Error("Migration: step " + from + " must produce v" + (from + 1));
        check(output, from + 1);
        state = output;
      }
      return { state, originalVersion, changed: originalVersion !== currentVersion };
    }
    function migrateAndCommit(raw2) {
      const result2 = evaluate(raw2);
      if (!result2.changed) return result2.state;
      const backupKey = key + ".before-v" + result2.originalVersion + "-to-v" + currentVersion;
      const existingBackup = store2.getItem(backupKey);
      if (existingBackup !== null && existingBackup !== raw2)
        throw new Error("Migration: existing rollback backup differs, refusing overwrite");
      if (existingBackup === null) store2.setItem(backupKey, raw2);
      store2.setItem(key, JSON.stringify(result2.state));
      return result2.state;
    }
    return {
      read() {
        const raw2 = store2.getItem(key);
        if (raw2 === null) {
          const initial = createInitial();
          check(initial, currentVersion);
          return initial;
        }
        return migrateAndCommit(raw2);
      },
      previewMigration() {
        const raw2 = store2.getItem(key);
        if (raw2 === null) {
          const initial = createInitial();
          check(initial, currentVersion);
          return { from: null, to: currentVersion, changed: false, state: initial };
        }
        const result2 = evaluate(raw2);
        return { from: result2.originalVersion, to: currentVersion, changed: result2.changed, state: result2.state };
      },
      write(state) {
        check(state, currentVersion);
        store2.setItem(key, JSON.stringify(state));
        return state;
      },
      importJson(raw2) {
        const state = parse(raw2);
        check(state, currentVersion);
        this.write(state);
        return state;
      },
      exportJson() {
        return JSON.stringify(this.read(), null, 2);
      },
      clear() {
        store2.removeItem(key);
      },
      backupKeyFor(version) {
        return key + ".before-v" + version + "-to-v" + currentVersion;
      }
    };
  }

  // app:src\game\engine.mjs
  function neighbors(size, cell) {
    const result2 = [];
    if (cell >= size) result2.push(cell - size);
    if (cell % size > 0) result2.push(cell - 1);
    if (cell % size < size - 1) result2.push(cell + 1);
    if (cell + size < size * size) result2.push(cell + size);
    return result2;
  }
  var emptyPaths = (puzzle2) => puzzle2.endpoints.map(() => []);
  function inspect(puzzle2, paths) {
    const { size, endpoints } = puzzle2;
    if (!Array.isArray(paths) || paths.length !== endpoints.length) return null;
    const owners = Array(size * size).fill(-1);
    for (const [color, pair] of endpoints.entries()) {
      for (const cell of pair) owners[cell] = color;
    }
    const occupied = new Set(endpoints.flat());
    const visited = /* @__PURE__ */ new Set();
    let connected = 0;
    for (const [color, path] of paths.entries()) {
      if (!Array.isArray(path)) return null;
      const pair = endpoints[color];
      if (path.length && !pair.includes(path[0])) return null;
      for (const [index, cell] of path.entries()) {
        if (!Number.isInteger(cell) || cell < 0 || cell >= size * size || visited.has(cell)) return null;
        if (index && !neighbors(size, path[index - 1]).includes(cell)) return null;
        if (owners[cell] !== -1 && owners[cell] !== color) return null;
        if (index > 0 && pair.includes(cell) && index !== path.length - 1) return null;
        owners[cell] = color;
        visited.add(cell);
        occupied.add(cell);
      }
      if (path.length > 1 && pair.includes(path.at(-1))) connected++;
    }
    const filled = occupied.size;
    return { owners, filled, connected, won: connected === endpoints.length && filled === size * size };
  }
  function begin(puzzle2, paths, cell) {
    const color = inspect(puzzle2, paths).owners[cell];
    if (color === void 0 || color < 0) return null;
    const old = paths[color];
    const pair = puzzle2.endpoints[color];
    let path;
    if (pair.includes(cell)) {
      path = [cell];
    } else {
      path = old.slice(0, old.indexOf(cell) + 1);
    }
    const next = paths.slice();
    next[color] = path;
    return { color, paths: next, locked: false };
  }
  function extend(puzzle2, draft, cell) {
    if (draft.locked) return false;
    const path = draft.paths[draft.color];
    if (!neighbors(puzzle2.size, path.at(-1)).includes(cell)) return false;
    const index = path.indexOf(cell);
    if (index !== -1) {
      path.splice(index + 1);
      return true;
    }
    if (draft.paths.some((other, color) => color !== draft.color && (other.includes(cell) || puzzle2.endpoints[color].includes(cell)))) return false;
    path.push(cell);
    draft.locked = puzzle2.endpoints[draft.color].includes(cell);
    return true;
  }
  function clipToBoard(size, from, to) {
    const dx = to.x - from.x, dy = to.y - from.y;
    const limit = size - 1e-6;
    const crossX = to.x < 0 ? -from.x / dx : to.x >= size ? (limit - from.x) / dx : 1;
    const crossY = to.y < 0 ? -from.y / dy : to.y >= size ? (limit - from.y) / dy : 1;
    const ratio = Math.min(crossX, crossY);
    const bound = (value) => Math.max(0, Math.min(limit, value));
    return { x: bound(from.x + ratio * dx), y: bound(from.y + ratio * dy) };
  }
  function trace(size, from, to, previousAxis, visit) {
    let x = Math.floor(from.x), y = Math.floor(from.y);
    const targetX = Math.floor(to.x), targetY = Math.floor(to.y);
    const dx = to.x - from.x, dy = to.y - from.y;
    const sx = Math.sign(dx), sy = Math.sign(dy);
    let tx = dx ? ((sx > 0 ? x + 1 : x) - from.x) / dx : Infinity;
    let ty = dy ? ((sy > 0 ? y + 1 : y) - from.y) / dy : Infinity;
    let axis = previousAxis;
    while (x !== targetX || y !== targetY) {
      const horizontal = y === targetY || x !== targetX && (Math.abs(tx - ty) < 1e-9 ? axis !== "y" : tx < ty);
      if (horizontal) {
        x += sx;
        tx += 1 / Math.abs(dx);
      } else {
        y += sy;
        ty += 1 / Math.abs(dy);
      }
      if (x < 0 || y < 0 || x >= size || y >= size || !visit(y * size + x)) {
        return { blocked: true, axis };
      }
      axis = horizontal ? "x" : "y";
    }
    return { blocked: false, axis };
  }
  function getHint(puzzle2, paths, selected) {
    const order = paths.map((_, color) => color);
    if (order.includes(selected)) order.unshift(...order.splice(selected, 1));
    const options = [];
    for (const color of order) {
      const path = paths[color];
      let answer = puzzle2.solutionPaths[color];
      if (path[0] === answer.at(-1)) answer = answer.slice().reverse();
      if (path.some((cell, index) => answer[index] !== cell)) return { color, conflict: true };
      if (path.length < answer.length) options.push({
        color,
        start: path.at(-1) ?? answer[0],
        next: answer[path.length || 1]
      });
    }
    return options[0] ?? null;
  }
  function commitPaths(session2, paths) {
    if (paths.every((path, color) => path.length === session2.paths[color].length && path.every((cell, index) => cell === session2.paths[color][index]))) return false;
    session2.undoLog.push(session2.paths);
    if (session2.undoLog.length > 100) session2.undoLog.shift();
    session2.paths = paths;
    return true;
  }

  // app:src\game\board.mjs
  var symbols = ["\u25CF", "\u25C6", "\u25B2", "\u2726", "\u25A0", "\u271A", "\u2665", "\u2B1F", "\u2716", "\u25CE"];
  var svgNS = "http://www.w3.org/2000/svg";
  function mountBoard(board2, puzzle2, options) {
    const size = puzzle2.size;
    board2.style.setProperty("--n", size);
    const endpoints = new Map(puzzle2.endpoints.flatMap((pair, color) => pair.map((cell) => [cell, color])));
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 " + size + " " + size);
    svg.setAttribute("aria-hidden", "true");
    board2.append(svg);
    const cells = Array.from({ length: size * size }, (_, cell) => {
      const button2 = document.createElement("button");
      button2.type = "button";
      button2.className = "cell";
      button2.tabIndex = cell === 0 ? 0 : -1;
      button2.dataset.cell = cell;
      if (endpoints.has(cell)) {
        const color = endpoints.get(cell);
        button2.classList.add("endpoint", "c" + color);
        const dot = document.createElement("span");
        dot.className = "dot";
        dot.textContent = symbols[color];
        dot.setAttribute("aria-hidden", "true");
        button2.append(dot);
      }
      board2.append(button2);
      return button2;
    });
    let cursor = 0, selected = -1, gesture = null, suppressClick = false, hint = null, blocked = null;
    const contacts = /* @__PURE__ */ new Set();
    const paths = () => gesture?.draft.paths ?? options.paths();
    const head = (path) => path?.at(-1);
    function cursorTo(cell, focus = false) {
      cells[cursor].tabIndex = -1;
      cursor = cell;
      cells[cursor].tabIndex = 0;
      if (focus) cells[cursor].focus({ preventScroll: true });
    }
    function paint() {
      const live = paths();
      const status = inspect(puzzle2, live);
      board2.dataset.connected = status.connected;
      svg.replaceChildren();
      for (const [color, path] of live.entries()) {
        if (path.length < 2) continue;
        const line = document.createElementNS(svgNS, "polyline");
        line.setAttribute("class", "wire c" + color);
        line.setAttribute("points", path.map((cell) => cell % size + 0.5 + "," + (Math.floor(cell / size) + 0.5)).join(" "));
        svg.append(line);
      }
      const active = gesture?.draft.color ?? selected;
      cells.forEach((cell, i) => {
        const color = status.owners[i];
        const tip = active >= 0 && head(live[active]) === i;
        const marked = hint?.conflict ? color === hint.color : hint?.start === i || hint?.next === i;
        cell.classList.toggle("tip", tip);
        cell.classList.toggle("hint", marked);
        cell.classList.toggle("blocked", blocked === i);
        const done = color >= 0 && live[color].length > 1 && puzzle2.endpoints[color].includes(head(live[color]));
        const row = Math.floor(i / size) + 1, col = i % size + 1;
        cell.setAttribute("aria-label", options.label(row, col, color, endpoints.has(i), done, tip, marked));
      });
      options.status(status);
    }
    function reportBlock(cell, color) {
      blocked = cell;
      options.blocked(cell, color);
    }
    function tap(cell) {
      if (gesture || options.locked()) return;
      const base = options.paths();
      if (selected >= 0 && head(base[selected]) !== void 0 && head(base[selected]) !== cell && (!endpoints.has(cell) || endpoints.get(cell) === selected)) {
        const draft2 = { color: selected, paths: base.slice(), locked: false };
        draft2.paths[selected] = base[selected].slice();
        if (extend(puzzle2, draft2, cell)) {
          selected = draft2.locked ? -1 : selected;
          hint = blocked = null;
          options.commit(draft2.paths);
          paint();
          return;
        }
        const last = head(base[selected]);
        if (Math.abs(last % size - cell % size) + Math.abs(Math.floor(last / size) - Math.floor(cell / size)) === 1) {
          reportBlock(cell, selected);
          paint();
          return;
        }
      }
      const draft = begin(puzzle2, base, cell);
      if (!draft) return;
      selected = draft.color;
      hint = blocked = null;
      options.commit(draft.paths);
      paint();
    }
    function point(event) {
      const rect = board2.getBoundingClientRect();
      return { x: (event.clientX - rect.left) * size / rect.width, y: (event.clientY - rect.top) * size / rect.height };
    }
    function sample(event) {
      const next = point(event);
      const current = gesture;
      if (!current || current.draft.locked || current.outside) return;
      if (Math.hypot(event.clientX - current.x, event.clientY - current.y) >= 4) current.moved = true;
      const tip = head(current.draft.paths[current.draft.color]);
      const from = current.point && Math.floor(current.point.y) * size + Math.floor(current.point.x) === tip ? current.point : { x: tip % size + 0.5, y: Math.floor(tip / size) + 0.5 };
      const end = clipToBoard(size, from, next);
      if (current.blocked) {
        if (Math.floor(end.y) * size + Math.floor(end.x) !== tip) return;
        current.blocked = false;
        blocked = null;
      }
      if (Math.floor(end.x) !== Math.floor(from.x) || Math.floor(end.y) !== Math.floor(from.y)) current.moved = true;
      const result2 = trace(size, from, end, current.axis, (cell) => {
        if (current.draft.locked) return false;
        if (extend(puzzle2, current.draft, cell)) {
          blocked = null;
          return true;
        }
        reportBlock(cell, current.draft.color);
        return false;
      });
      current.axis = result2.axis;
      current.blocked = result2.blocked;
      if (!result2.blocked) current.point = end;
      current.outside = next.x < 0 || next.x >= size || next.y < 0 || next.y >= size;
      return true;
    }
    function cancel() {
      if (!gesture) return;
      const { id } = gesture;
      gesture = null;
      suppressClick = true;
      blocked = null;
      if (board2.hasPointerCapture(id)) board2.releasePointerCapture(id);
      paint();
    }
    board2.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || options.locked()) return;
      if (gesture) {
        cancel();
        return;
      }
      if (!event.isPrimary || contacts.size > 1) return;
      const target = event.target.closest("[data-cell]");
      if (!target) return;
      const cell = Number(target.dataset.cell);
      const draft = begin(puzzle2, options.paths(), cell);
      cursorTo(cell, event.pointerType === "mouse");
      if (!draft) return;
      gesture = { id: event.pointerId, draft, point: point(event), x: event.clientX, y: event.clientY, moved: false };
      suppressClick = false;
      board2.setPointerCapture(event.pointerId);
    });
    board2.addEventListener("pointermove", (event) => {
      if (gesture?.id !== event.pointerId) return;
      const coalesced = event.getCoalescedEvents?.();
      let refresh = false;
      for (const entry of coalesced?.length ? [...coalesced, event] : [event]) {
        if (sample(entry)) refresh = true;
      }
      if (refresh && gesture.moved) paint();
    });
    board2.addEventListener("pointerup", (event) => {
      if (gesture?.id !== event.pointerId) return;
      sample(event);
      const current = gesture;
      gesture = null;
      suppressClick = true;
      if (current.moved) {
        hint = blocked = null;
        selected = current.draft.locked ? -1 : current.draft.color;
        options.commit(current.draft.paths);
        paint();
      } else {
        tap(Number(cells[cursor].dataset.cell));
      }
    });
    for (const type of ["pointercancel", "lostpointercapture"]) {
      board2.addEventListener(type, (event) => {
        if (gesture?.id === event.pointerId) cancel();
      });
    }
    board2.addEventListener("click", (event) => {
      if (suppressClick && event.detail !== 0) {
        suppressClick = false;
        return;
      }
      const cell = event.target.closest("[data-cell]");
      if (cell) {
        cursorTo(Number(cell.dataset.cell));
        tap(cursor);
      }
    });
    board2.addEventListener("focusin", (event) => {
      if (event.target.matches("[data-cell]")) cursorTo(Number(event.target.dataset.cell));
    });
    board2.addEventListener("keydown", (event) => {
      const delta = { ArrowUp: -size, ArrowDown: size, ArrowLeft: -1, ArrowRight: 1 }[event.key];
      if (event.key === "Escape") {
        cancel();
        selected = -1;
        paint();
        return;
      }
      if (!delta) return;
      event.preventDefault();
      const next = cursor + delta;
      if (next >= 0 && next < cells.length && (Math.abs(delta) === size || Math.floor(next / size) === Math.floor(cursor / size))) cursorTo(next, true);
    });
    board2.addEventListener("contextmenu", (event) => event.preventDefault());
    const listeners = new AbortController();
    for (const type of ["pointerdown", "pointerup", "pointercancel"]) {
      window.addEventListener(type, (event) => {
        if (event.pointerType !== "touch") return;
        if (type === "pointerdown") {
          contacts.add(event.pointerId);
          if (contacts.size > 1) cancel();
        } else {
          contacts.delete(event.pointerId);
        }
      }, { capture: true, signal: listeners.signal });
    }
    return {
      paint,
      cancel,
      destroy() {
        cancel();
        listeners.abort();
      },
      selectHint(value) {
        hint = value;
        paint();
      },
      clearSelection() {
        selected = -1;
        hint = blocked = null;
        paint();
      },
      get selected() {
        return selected;
      }
    };
  }

  // app:src\game\catalog-v2.json
  var catalog_v2_default = [
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          24,
          21
        ],
        [
          20,
          18
        ],
        [
          12,
          19
        ],
        [
          7,
          11
        ],
        [
          0,
          8
        ]
      ],
      solutionPaths: [
        [
          24,
          23,
          22,
          21
        ],
        [
          20,
          15,
          16,
          17,
          18
        ],
        [
          12,
          13,
          14,
          19
        ],
        [
          7,
          6,
          5,
          10,
          11
        ],
        [
          0,
          1,
          2,
          3,
          4,
          9,
          8
        ]
      ],
      grade: {
        nodes: 7,
        depth: 2,
        forced: 47,
        turns: 6,
        detour: 4,
        detourPairs: 2
      },
      proofHash: "559ed18e88fc08d64995dfb5fd6fd019d6548ed00a330fbebf5ff56a9f481a78",
      stage: 1,
      id: "easy-v2-0001",
      packVersion: 2
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          22,
          24
        ],
        [
          18,
          11
        ],
        [
          19,
          12
        ],
        [
          7,
          21
        ],
        [
          8,
          0
        ]
      ],
      solutionPaths: [
        [
          22,
          23,
          24
        ],
        [
          18,
          17,
          16,
          11
        ],
        [
          19,
          14,
          13,
          12
        ],
        [
          7,
          6,
          5,
          10,
          15,
          20,
          21
        ],
        [
          8,
          9,
          4,
          3,
          2,
          1,
          0
        ]
      ],
      grade: {
        nodes: 7,
        depth: 2,
        forced: 46,
        turns: 6,
        detour: 4,
        detourPairs: 2
      },
      proofHash: "30229e75353e78d6225d61c6b9f888ce2b84dd1e67deb905d9ae21fa07d6b782",
      stage: 2,
      id: "easy-v2-0002",
      packVersion: 2
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          16,
          24
        ],
        [
          17,
          14
        ],
        [
          11,
          13
        ],
        [
          10,
          6
        ],
        [
          7,
          0
        ]
      ],
      solutionPaths: [
        [
          16,
          15,
          20,
          21,
          22,
          23,
          24
        ],
        [
          17,
          18,
          19,
          14
        ],
        [
          11,
          12,
          13
        ],
        [
          10,
          5,
          6
        ],
        [
          7,
          8,
          9,
          4,
          3,
          2,
          1,
          0
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 32,
        turns: 6,
        detour: 6,
        detourPairs: 2
      },
      proofHash: "f4b4f69bf3fb803b39fe44547e62987617f5b7fb44110e0622371940e62f95c0",
      stage: 3,
      id: "easy-v2-0003",
      packVersion: 2
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          0,
          4
        ],
        [
          7,
          14
        ],
        [
          13,
          6
        ],
        [
          16,
          22
        ],
        [
          21,
          15
        ]
      ],
      solutionPaths: [
        [
          0,
          1,
          2,
          3,
          4
        ],
        [
          7,
          8,
          9,
          14
        ],
        [
          13,
          12,
          11,
          10,
          5,
          6
        ],
        [
          16,
          17,
          18,
          19,
          24,
          23,
          22
        ],
        [
          21,
          20,
          15
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 40,
        turns: 6,
        detour: 6,
        detourPairs: 2
      },
      proofHash: "4a0709acf6dbadbb7fe51b7f5be71b98c8b63be9796ac17a6a2397c31e5f0acd",
      stage: 4,
      id: "easy-v2-0004",
      packVersion: 2
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          20,
          24
        ],
        [
          17,
          14
        ],
        [
          13,
          11
        ],
        [
          10,
          6
        ],
        [
          0,
          7
        ]
      ],
      solutionPaths: [
        [
          20,
          15,
          16,
          21,
          22,
          23,
          24
        ],
        [
          17,
          18,
          19,
          14
        ],
        [
          13,
          12,
          11
        ],
        [
          10,
          5,
          6
        ],
        [
          0,
          1,
          2,
          3,
          4,
          9,
          8,
          7
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 32,
        turns: 7,
        detour: 6,
        detourPairs: 2
      },
      proofHash: "fcd9566caa36c9c73859614a6d81494953b62823f756b9bae6ac7a6c9a22a9f4",
      stage: 5,
      id: "easy-v2-0005",
      packVersion: 2
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          4,
          0
        ],
        [
          7,
          14
        ],
        [
          6,
          13
        ],
        [
          16,
          18
        ],
        [
          21,
          15
        ]
      ],
      solutionPaths: [
        [
          4,
          3,
          2,
          1,
          0
        ],
        [
          7,
          8,
          9,
          14
        ],
        [
          6,
          5,
          10,
          11,
          12,
          13
        ],
        [
          16,
          17,
          22,
          23,
          24,
          19,
          18
        ],
        [
          21,
          20,
          15
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 46,
        turns: 8,
        detour: 6,
        detourPairs: 2
      },
      proofHash: "6a6f70d0aae98e445417755a6fb2070e0f119d380b78b7bec62a7d38935c706e",
      stage: 6,
      id: "easy-v2-0006",
      packVersion: 2
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          4,
          0
        ],
        [
          7,
          14
        ],
        [
          13,
          6
        ],
        [
          24,
          22
        ],
        [
          17,
          15
        ]
      ],
      solutionPaths: [
        [
          4,
          3,
          2,
          1,
          0
        ],
        [
          7,
          8,
          9,
          14
        ],
        [
          13,
          12,
          11,
          10,
          5,
          6
        ],
        [
          24,
          19,
          18,
          23,
          22
        ],
        [
          17,
          16,
          21,
          20,
          15
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 45,
        turns: 9,
        detour: 6,
        detourPairs: 3
      },
      proofHash: "00413174382ed627d575e38340bbe9ebded29762876885ef980da9104a9c1d55",
      stage: 7,
      id: "easy-v2-0007",
      packVersion: 2
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          23,
          19
        ],
        [
          18,
          20
        ],
        [
          14,
          12
        ],
        [
          16,
          7
        ],
        [
          5,
          8
        ]
      ],
      solutionPaths: [
        [
          23,
          24,
          19
        ],
        [
          18,
          17,
          22,
          21,
          20
        ],
        [
          14,
          13,
          12
        ],
        [
          16,
          15,
          10,
          11,
          6,
          7
        ],
        [
          5,
          0,
          1,
          2,
          3,
          4,
          9,
          8
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 35,
        turns: 10,
        detour: 6,
        detourPairs: 2
      },
      proofHash: "b09d1be4e7792204b2237aa2adf0bd6e02858ceb8def3119ed0b4988fbe7bbe7",
      stage: 8,
      id: "easy-v2-0008",
      packVersion: 2
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          0,
          2
        ],
        [
          9,
          3
        ],
        [
          8,
          22
        ],
        [
          18,
          6
        ],
        [
          15,
          21
        ]
      ],
      solutionPaths: [
        [
          0,
          1,
          2
        ],
        [
          9,
          4,
          3
        ],
        [
          8,
          7,
          12,
          13,
          14,
          19,
          24,
          23,
          22
        ],
        [
          18,
          17,
          16,
          11,
          10,
          5,
          6
        ],
        [
          15,
          20,
          21
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 41,
        turns: 10,
        detour: 6,
        detourPairs: 2
      },
      proofHash: "8e965466609d64220b98d7b98b37dcb7d64098ca40a8ab2871ac09eedc718fbc",
      stage: 9,
      id: "easy-v2-0009",
      packVersion: 2
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          4,
          6
        ],
        [
          14,
          7
        ],
        [
          13,
          10
        ],
        [
          16,
          18
        ],
        [
          15,
          21
        ]
      ],
      solutionPaths: [
        [
          4,
          3,
          2,
          1,
          0,
          5,
          6
        ],
        [
          14,
          9,
          8,
          7
        ],
        [
          13,
          12,
          11,
          10
        ],
        [
          16,
          17,
          22,
          23,
          24,
          19,
          18
        ],
        [
          15,
          20,
          21
        ]
      ],
      grade: {
        nodes: 7,
        depth: 3,
        forced: 57,
        turns: 8,
        detour: 6,
        detourPairs: 2
      },
      proofHash: "c25b98716b06f9bf0acea386a1632633ec62f9d6ed7b08a23a08211e1d1421c5",
      stage: 10,
      id: "easy-v2-0010",
      packVersion: 2
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          2,
          4
        ],
        [
          9,
          7
        ],
        [
          10,
          12
        ],
        [
          21,
          18
        ],
        [
          22,
          13
        ]
      ],
      solutionPaths: [
        [
          2,
          3,
          4
        ],
        [
          9,
          8,
          7
        ],
        [
          10,
          5,
          0,
          1,
          6,
          11,
          12
        ],
        [
          21,
          20,
          15,
          16,
          17,
          18
        ],
        [
          22,
          23,
          24,
          19,
          14,
          13
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 31,
        turns: 7,
        detour: 8,
        detourPairs: 3
      },
      proofHash: "cd26638e9b64007175c98e6ff0f8d3b388992fedc2bef91a0cab9411bc761316",
      stage: 11,
      id: "easy-v2-0011",
      packVersion: 2
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          23,
          19
        ],
        [
          18,
          16
        ],
        [
          14,
          12
        ],
        [
          10,
          7
        ],
        [
          8,
          5
        ]
      ],
      solutionPaths: [
        [
          23,
          24,
          19
        ],
        [
          18,
          17,
          22,
          21,
          20,
          15,
          16
        ],
        [
          14,
          13,
          12
        ],
        [
          10,
          11,
          6,
          7
        ],
        [
          8,
          9,
          4,
          3,
          2,
          1,
          0,
          5
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 33,
        turns: 10,
        detour: 8,
        detourPairs: 2
      },
      proofHash: "f4c8091934fe56e1a3c247474e2c23c64723a3e07a5f6fccc65fc6cdb2813fe0",
      stage: 12,
      id: "easy-v2-0012",
      packVersion: 2
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          4,
          0
        ],
        [
          31,
          8
        ],
        [
          17,
          13
        ],
        [
          20,
          23
        ],
        [
          27,
          19
        ],
        [
          32,
          28
        ]
      ],
      solutionPaths: [
        [
          4,
          5,
          11,
          10,
          9,
          3,
          2,
          1,
          0
        ],
        [
          31,
          30,
          24,
          18,
          12,
          6,
          7,
          8
        ],
        [
          17,
          16,
          15,
          14,
          13
        ],
        [
          20,
          21,
          22,
          23
        ],
        [
          27,
          26,
          25,
          19
        ],
        [
          32,
          33,
          34,
          35,
          29,
          28
        ]
      ],
      grade: {
        nodes: 5,
        depth: 2,
        forced: 58,
        turns: 9,
        detour: 8,
        detourPairs: 3
      },
      proofHash: "3ee05510a0f47e153e435b18c4bea5c08ad6b2bebe92b4ab8f30054ad28caff7",
      stage: 1,
      id: "normal-v2-0001",
      packVersion: 2
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          24,
          33
        ],
        [
          34,
          25
        ],
        [
          21,
          17
        ],
        [
          16,
          20
        ],
        [
          7,
          9
        ],
        [
          6,
          5
        ]
      ],
      solutionPaths: [
        [
          24,
          30,
          31,
          32,
          33
        ],
        [
          34,
          35,
          29,
          28,
          27,
          26,
          25
        ],
        [
          21,
          22,
          23,
          17
        ],
        [
          16,
          15,
          14,
          13,
          12,
          18,
          19,
          20
        ],
        [
          7,
          8,
          9
        ],
        [
          6,
          0,
          1,
          2,
          3,
          4,
          10,
          11,
          5
        ]
      ],
      grade: {
        nodes: 5,
        depth: 2,
        forced: 55,
        turns: 10,
        detour: 8,
        detourPairs: 3
      },
      proofHash: "995d7b9b16707bf774e378709ef23460590274e9170a51faacba987a46eff58e",
      stage: 2,
      id: "normal-v2-0002",
      packVersion: 2
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          0,
          4
        ],
        [
          6,
          8
        ],
        [
          17,
          31
        ],
        [
          23,
          20
        ],
        [
          19,
          27
        ],
        [
          28,
          32
        ]
      ],
      solutionPaths: [
        [
          0,
          1,
          2,
          3,
          9,
          10,
          11,
          5,
          4
        ],
        [
          6,
          7,
          8
        ],
        [
          17,
          16,
          15,
          14,
          13,
          12,
          18,
          24,
          30,
          31
        ],
        [
          23,
          22,
          21,
          20
        ],
        [
          19,
          25,
          26,
          27
        ],
        [
          28,
          29,
          35,
          34,
          33,
          32
        ]
      ],
      grade: {
        nodes: 13,
        depth: 5,
        forced: 93,
        turns: 9,
        detour: 8,
        detourPairs: 3
      },
      proofHash: "0afd138023ad2e8f26d64e898e5d9a795c742a90b30c1b1bce060f4e7e529619",
      stage: 3,
      id: "normal-v2-0003",
      packVersion: 2
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          11,
          2
        ],
        [
          8,
          10
        ],
        [
          15,
          13
        ],
        [
          19,
          28
        ],
        [
          0,
          18
        ],
        [
          17,
          26
        ]
      ],
      solutionPaths: [
        [
          11,
          5,
          4,
          3,
          2
        ],
        [
          8,
          9,
          10
        ],
        [
          15,
          14,
          13
        ],
        [
          19,
          20,
          21,
          27,
          28
        ],
        [
          0,
          1,
          7,
          6,
          12,
          18
        ],
        [
          17,
          16,
          22,
          23,
          29,
          35,
          34,
          33,
          32,
          31,
          30,
          24,
          25,
          26
        ]
      ],
      grade: {
        nodes: 5,
        depth: 2,
        forced: 53,
        turns: 12,
        detour: 10,
        detourPairs: 2
      },
      proofHash: "dfa62bbc93bc32f041fea2b465fb685bc8358d3b8daa9e654dff6164b4117605",
      stage: 4,
      id: "normal-v2-0004",
      packVersion: 2
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          16,
          3
        ],
        [
          10,
          0
        ],
        [
          19,
          15
        ],
        [
          28,
          20
        ],
        [
          7,
          18
        ],
        [
          26,
          22
        ]
      ],
      solutionPaths: [
        [
          16,
          17,
          11,
          5,
          4,
          3
        ],
        [
          10,
          9,
          8,
          2,
          1,
          0
        ],
        [
          19,
          13,
          14,
          15
        ],
        [
          28,
          27,
          21,
          20
        ],
        [
          7,
          6,
          12,
          18
        ],
        [
          26,
          25,
          24,
          30,
          31,
          32,
          33,
          34,
          35,
          29,
          23,
          22
        ]
      ],
      grade: {
        nodes: 5,
        depth: 2,
        forced: 62,
        turns: 12,
        detour: 10,
        detourPairs: 2
      },
      proofHash: "90fed91dc6b27fd1e0e23543eb122022241cbc8529802036d81f42155080383d",
      stage: 5,
      id: "normal-v2-0005",
      packVersion: 2
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          4,
          2
        ],
        [
          8,
          5
        ],
        [
          13,
          15
        ],
        [
          19,
          28
        ],
        [
          0,
          18
        ],
        [
          26,
          17
        ]
      ],
      solutionPaths: [
        [
          4,
          3,
          2
        ],
        [
          8,
          9,
          10,
          11,
          5
        ],
        [
          13,
          14,
          15
        ],
        [
          19,
          20,
          21,
          27,
          28
        ],
        [
          0,
          1,
          7,
          6,
          12,
          18
        ],
        [
          26,
          25,
          24,
          30,
          31,
          32,
          33,
          34,
          35,
          29,
          23,
          22,
          16,
          17
        ]
      ],
      grade: {
        nodes: 5,
        depth: 2,
        forced: 53,
        turns: 12,
        detour: 10,
        detourPairs: 2
      },
      proofHash: "cb589dd1ecfc5569a67afab53b1998a7549337859c5794edeebeb31310661de8",
      stage: 6,
      id: "normal-v2-0006",
      packVersion: 2
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          17,
          0
        ],
        [
          15,
          10
        ],
        [
          14,
          19
        ],
        [
          20,
          28
        ],
        [
          7,
          18
        ],
        [
          26,
          22
        ]
      ],
      solutionPaths: [
        [
          17,
          11,
          5,
          4,
          3,
          9,
          8,
          2,
          1,
          0
        ],
        [
          15,
          16,
          10
        ],
        [
          14,
          13,
          19
        ],
        [
          20,
          21,
          27,
          28
        ],
        [
          7,
          6,
          12,
          18
        ],
        [
          26,
          25,
          24,
          30,
          31,
          32,
          33,
          34,
          35,
          29,
          23,
          22
        ]
      ],
      grade: {
        nodes: 5,
        depth: 2,
        forced: 56,
        turns: 14,
        detour: 10,
        detourPairs: 2
      },
      proofHash: "0f8224e6c834320131de71a291a143cafd64c2d0dca60d192e41a7b21350b69e",
      stage: 7,
      id: "normal-v2-0007",
      packVersion: 2
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          0,
          3
        ],
        [
          28,
          5
        ],
        [
          15,
          13
        ],
        [
          27,
          19
        ],
        [
          9,
          26
        ],
        [
          30,
          33
        ]
      ],
      solutionPaths: [
        [
          0,
          1,
          2,
          3
        ],
        [
          28,
          34,
          35,
          29,
          23,
          22,
          16,
          17,
          11,
          10,
          4,
          5
        ],
        [
          15,
          14,
          13
        ],
        [
          27,
          21,
          20,
          19
        ],
        [
          9,
          8,
          7,
          6,
          12,
          18,
          24,
          25,
          26
        ],
        [
          30,
          31,
          32,
          33
        ]
      ],
      grade: {
        nodes: 11,
        depth: 4,
        forced: 126,
        turns: 12,
        detour: 10,
        detourPairs: 2
      },
      proofHash: "8f6aace59c59ed3af914218135fa94e71aba3288e165f35d74fe11530b0ea8fe",
      stage: 8,
      id: "normal-v2-0008",
      packVersion: 2
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          16,
          7
        ],
        [
          10,
          15
        ],
        [
          25,
          22
        ],
        [
          21,
          13
        ],
        [
          24,
          12
        ],
        [
          30,
          35
        ]
      ],
      solutionPaths: [
        [
          16,
          17,
          11,
          5,
          4,
          3,
          2,
          1,
          0,
          6,
          7
        ],
        [
          10,
          9,
          8,
          14,
          15
        ],
        [
          25,
          26,
          27,
          28,
          29,
          23,
          22
        ],
        [
          21,
          20,
          19,
          13
        ],
        [
          24,
          18,
          12
        ],
        [
          30,
          31,
          32,
          33,
          34,
          35
        ]
      ],
      grade: {
        nodes: 13,
        depth: 4,
        forced: 74,
        turns: 9,
        detour: 10,
        detourPairs: 3
      },
      proofHash: "c9f17d26d87824542fdbe04da39d8ca464e4d51496f76b16b0b2c624d81af202",
      stage: 9,
      id: "normal-v2-0009",
      packVersion: 2
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          28,
          35
        ],
        [
          25,
          34
        ],
        [
          21,
          13
        ],
        [
          16,
          14
        ],
        [
          17,
          32
        ],
        [
          2,
          5
        ]
      ],
      solutionPaths: [
        [
          28,
          22,
          23,
          29,
          35
        ],
        [
          25,
          26,
          27,
          33,
          34
        ],
        [
          21,
          20,
          19,
          13
        ],
        [
          16,
          15,
          14
        ],
        [
          17,
          11,
          10,
          9,
          8,
          7,
          1,
          0,
          6,
          12,
          18,
          24,
          30,
          31,
          32
        ],
        [
          2,
          3,
          4,
          5
        ]
      ],
      grade: {
        nodes: 13,
        depth: 4,
        forced: 91,
        turns: 10,
        detour: 10,
        detourPairs: 2
      },
      proofHash: "8f2a6c60bbe445302f5c85abd8178c9267be653ad9421c1537f420e515f92d9f",
      stage: 10,
      id: "normal-v2-0010",
      packVersion: 2
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          16,
          7
        ],
        [
          15,
          10
        ],
        [
          30,
          22
        ],
        [
          13,
          21
        ],
        [
          24,
          12
        ],
        [
          35,
          32
        ]
      ],
      solutionPaths: [
        [
          16,
          17,
          11,
          5,
          4,
          3,
          2,
          1,
          0,
          6,
          7
        ],
        [
          15,
          14,
          8,
          9,
          10
        ],
        [
          30,
          31,
          25,
          26,
          27,
          28,
          29,
          23,
          22
        ],
        [
          13,
          19,
          20,
          21
        ],
        [
          24,
          18,
          12
        ],
        [
          35,
          34,
          33,
          32
        ]
      ],
      grade: {
        nodes: 13,
        depth: 4,
        forced: 74,
        turns: 11,
        detour: 10,
        detourPairs: 3
      },
      proofHash: "563d2b8c5b76a3826f33d10e633887bfd27ee1b7eeca5c110944de95cb61c09a",
      stage: 11,
      id: "normal-v2-0011",
      packVersion: 2
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          0,
          3
        ],
        [
          12,
          16
        ],
        [
          15,
          13
        ],
        [
          23,
          20
        ],
        [
          34,
          29
        ],
        [
          26,
          28
        ]
      ],
      solutionPaths: [
        [
          0,
          1,
          2,
          3
        ],
        [
          12,
          6,
          7,
          8,
          9,
          10,
          4,
          5,
          11,
          17,
          16
        ],
        [
          15,
          14,
          13
        ],
        [
          23,
          22,
          21,
          20
        ],
        [
          34,
          35,
          29
        ],
        [
          26,
          25,
          19,
          18,
          24,
          30,
          31,
          32,
          33,
          27,
          28
        ]
      ],
      grade: {
        nodes: 17,
        depth: 4,
        forced: 108,
        turns: 12,
        detour: 14,
        detourPairs: 2
      },
      proofHash: "aa480696b1d348f95f1c241bdea0c878c8811d827cb191511cee914bb903a360",
      stage: 12,
      id: "normal-v2-0012",
      packVersion: 2
    },
    {
      size: 7,
      difficulty: "hard",
      endpoints: [
        [
          44,
          47
        ],
        [
          48,
          22
        ],
        [
          29,
          26
        ],
        [
          25,
          23
        ],
        [
          20,
          16
        ],
        [
          9,
          12
        ],
        [
          13,
          14
        ]
      ],
      solutionPaths: [
        [
          44,
          45,
          46,
          47
        ],
        [
          48,
          41,
          40,
          39,
          38,
          37,
          36,
          43,
          42,
          35,
          28,
          21,
          22
        ],
        [
          29,
          30,
          31,
          32,
          33,
          34,
          27,
          26
        ],
        [
          25,
          24,
          23
        ],
        [
          20,
          19,
          18,
          17,
          16
        ],
        [
          9,
          10,
          11,
          12
        ],
        [
          13,
          6,
          5,
          4,
          3,
          2,
          1,
          0,
          7,
          8,
          15,
          14
        ]
      ],
      grade: {
        nodes: 9,
        depth: 4,
        forced: 100,
        turns: 12,
        detour: 10,
        detourPairs: 3
      },
      proofHash: "a03d1521583bff666b2ecd66837d17a523430a26cddbebe82cc103aa32c7a231",
      stage: 1,
      id: "hard-v2-0001",
      packVersion: 2
    },
    {
      size: 7,
      difficulty: "hard",
      endpoints: [
        [
          42,
          34
        ],
        [
          23,
          39
        ],
        [
          29,
          32
        ],
        [
          24,
          6
        ],
        [
          19,
          15
        ],
        [
          11,
          14
        ],
        [
          4,
          2
        ]
      ],
      solutionPaths: [
        [
          42,
          43,
          44,
          45,
          46,
          47,
          48,
          41,
          40,
          33,
          34
        ],
        [
          23,
          22,
          21,
          28,
          35,
          36,
          37,
          38,
          39
        ],
        [
          29,
          30,
          31,
          32
        ],
        [
          24,
          25,
          26,
          27,
          20,
          13,
          12,
          5,
          6
        ],
        [
          19,
          18,
          17,
          16,
          15
        ],
        [
          11,
          10,
          9,
          8,
          1,
          0,
          7,
          14
        ],
        [
          4,
          3,
          2
        ]
      ],
      grade: {
        nodes: 11,
        depth: 5,
        forced: 108,
        turns: 13,
        detour: 10,
        detourPairs: 4
      },
      proofHash: "27c4747695aa3685db368f0775595df72c342053f92cae7dabceb7579388e727",
      stage: 2,
      id: "hard-v2-0002",
      packVersion: 2
    },
    {
      size: 7,
      difficulty: "hard",
      endpoints: [
        [
          0,
          2
        ],
        [
          29,
          13
        ],
        [
          15,
          12
        ],
        [
          25,
          30
        ],
        [
          34,
          31
        ],
        [
          36,
          39
        ],
        [
          48,
          28
        ]
      ],
      solutionPaths: [
        [
          0,
          1,
          2
        ],
        [
          29,
          22,
          21,
          14,
          7,
          8,
          9,
          10,
          3,
          4,
          5,
          6,
          13
        ],
        [
          15,
          16,
          17,
          18,
          11,
          12
        ],
        [
          25,
          24,
          23,
          30
        ],
        [
          34,
          27,
          20,
          19,
          26,
          33,
          32,
          31
        ],
        [
          36,
          37,
          38,
          39
        ],
        [
          48,
          41,
          40,
          47,
          46,
          45,
          44,
          43,
          42,
          35,
          28
        ]
      ],
      grade: {
        nodes: 13,
        depth: 5,
        forced: 129,
        turns: 16,
        detour: 10,
        detourPairs: 3
      },
      proofHash: "abb03df67a5d58ad4965b8b9ab915db4fd6a45a4f6851fda4d021fdc3312723e",
      stage: 3,
      id: "hard-v2-0003",
      packVersion: 2
    },
    {
      size: 7,
      difficulty: "hard",
      endpoints: [
        [
          0,
          13
        ],
        [
          30,
          12
        ],
        [
          18,
          15
        ],
        [
          23,
          25
        ],
        [
          31,
          34
        ],
        [
          39,
          36
        ],
        [
          28,
          48
        ]
      ],
      solutionPaths: [
        [
          0,
          1,
          2,
          3,
          4,
          5,
          6,
          13
        ],
        [
          30,
          29,
          22,
          21,
          14,
          7,
          8,
          9,
          10,
          11,
          12
        ],
        [
          18,
          17,
          16,
          15
        ],
        [
          23,
          24,
          25
        ],
        [
          31,
          32,
          33,
          26,
          19,
          20,
          27,
          34
        ],
        [
          39,
          38,
          37,
          36
        ],
        [
          28,
          35,
          42,
          43,
          44,
          45,
          46,
          47,
          40,
          41,
          48
        ]
      ],
      grade: {
        nodes: 29,
        depth: 8,
        forced: 222,
        turns: 12,
        detour: 10,
        detourPairs: 3
      },
      proofHash: "f8c57b5cfbfb76fd6424e9320dcad294ce7f522fd5d990ed1902479cdcb317fd",
      stage: 4,
      id: "hard-v2-0004",
      packVersion: 2
    },
    {
      size: 7,
      difficulty: "hard",
      endpoints: [
        [
          22,
          46
        ],
        [
          37,
          41
        ],
        [
          8,
          12
        ],
        [
          2,
          26
        ],
        [
          31,
          36
        ],
        [
          17,
          19
        ],
        [
          32,
          3
        ]
      ],
      solutionPaths: [
        [
          22,
          21,
          28,
          35,
          42,
          43,
          44,
          45,
          46
        ],
        [
          37,
          38,
          39,
          40,
          47,
          48,
          41
        ],
        [
          8,
          9,
          10,
          11,
          12
        ],
        [
          2,
          1,
          0,
          7,
          14,
          15,
          16,
          23,
          24,
          25,
          26
        ],
        [
          31,
          30,
          29,
          36
        ],
        [
          17,
          18,
          19
        ],
        [
          32,
          33,
          34,
          27,
          20,
          13,
          6,
          5,
          4,
          3
        ]
      ],
      grade: {
        nodes: 13,
        depth: 3,
        forced: 116,
        turns: 12,
        detour: 12,
        detourPairs: 4
      },
      proofHash: "e81d340abb1e07ec11a55e9a940b0fd270a1ad5b3a12a0d4e529febdb8610a9a",
      stage: 5,
      id: "hard-v2-0005",
      packVersion: 2
    },
    {
      size: 7,
      difficulty: "hard",
      endpoints: [
        [
          21,
          13
        ],
        [
          8,
          12
        ],
        [
          15,
          18
        ],
        [
          30,
          25
        ],
        [
          31,
          34
        ],
        [
          28,
          45
        ],
        [
          40,
          36
        ]
      ],
      solutionPaths: [
        [
          21,
          14,
          7,
          0,
          1,
          2,
          3,
          4,
          5,
          6,
          13
        ],
        [
          8,
          9,
          10,
          11,
          12
        ],
        [
          15,
          16,
          17,
          18
        ],
        [
          30,
          29,
          22,
          23,
          24,
          25
        ],
        [
          31,
          32,
          33,
          26,
          19,
          20,
          27,
          34
        ],
        [
          28,
          35,
          42,
          43,
          44,
          45
        ],
        [
          40,
          41,
          48,
          47,
          46,
          39,
          38,
          37,
          36
        ]
      ],
      grade: {
        nodes: 23,
        depth: 8,
        forced: 178,
        turns: 12,
        detour: 12,
        detourPairs: 4
      },
      proofHash: "ed239a6011b36870caa1e5973d3017f21a835c91843f4245dffd87405134c0dd",
      stage: 6,
      id: "hard-v2-0006",
      packVersion: 2
    },
    {
      size: 7,
      difficulty: "hard",
      endpoints: [
        [
          8,
          3
        ],
        [
          4,
          9
        ],
        [
          19,
          36
        ],
        [
          38,
          40
        ],
        [
          33,
          30
        ],
        [
          20,
          37
        ],
        [
          26,
          23
        ]
      ],
      solutionPaths: [
        [
          8,
          7,
          0,
          1,
          2,
          3
        ],
        [
          4,
          5,
          6,
          13,
          12,
          11,
          10,
          9
        ],
        [
          19,
          18,
          17,
          16,
          15,
          14,
          21,
          22,
          29,
          28,
          35,
          42,
          43,
          36
        ],
        [
          38,
          39,
          40
        ],
        [
          33,
          32,
          31,
          30
        ],
        [
          20,
          27,
          34,
          41,
          48,
          47,
          46,
          45,
          44,
          37
        ],
        [
          26,
          25,
          24,
          23
        ]
      ],
      grade: {
        nodes: 9,
        depth: 3,
        forced: 92,
        turns: 13,
        detour: 14,
        detourPairs: 4
      },
      proofHash: "f6cda6caf69b2a7ea62a4ab3278122aad25743fe24bd7e39354e6be76877a1c1",
      stage: 7,
      id: "hard-v2-0007",
      packVersion: 2
    },
    {
      size: 7,
      difficulty: "hard",
      endpoints: [
        [
          13,
          8
        ],
        [
          9,
          12
        ],
        [
          21,
          19
        ],
        [
          20,
          24
        ],
        [
          30,
          32
        ],
        [
          23,
          33
        ],
        [
          46,
          44
        ]
      ],
      solutionPaths: [
        [
          13,
          6,
          5,
          4,
          3,
          2,
          1,
          0,
          7,
          8
        ],
        [
          9,
          10,
          11,
          12
        ],
        [
          21,
          14,
          15,
          16,
          17,
          18,
          19
        ],
        [
          20,
          27,
          26,
          25,
          24
        ],
        [
          30,
          31,
          32
        ],
        [
          23,
          22,
          29,
          28,
          35,
          42,
          43,
          36,
          37,
          38,
          39,
          40,
          47,
          48,
          41,
          34,
          33
        ],
        [
          46,
          45,
          44
        ]
      ],
      grade: {
        nodes: 15,
        depth: 6,
        forced: 148,
        turns: 15,
        detour: 16,
        detourPairs: 2
      },
      proofHash: "4e380a7f9b2b957aa2da6df736dd10e2426da651b7bd1d6af3f42cfccccecea6",
      stage: 8,
      id: "hard-v2-0008",
      packVersion: 2
    },
    {
      size: 8,
      difficulty: "hard",
      endpoints: [
        [
          10,
          21
        ],
        [
          11,
          13
        ],
        [
          20,
          9
        ],
        [
          23,
          26
        ],
        [
          39,
          24
        ],
        [
          32,
          44
        ],
        [
          49,
          54
        ],
        [
          45,
          48
        ]
      ],
      solutionPaths: [
        [
          10,
          2,
          3,
          4,
          5,
          6,
          7,
          15,
          14,
          22,
          21
        ],
        [
          11,
          12,
          13
        ],
        [
          20,
          19,
          18,
          17,
          16,
          8,
          0,
          1,
          9
        ],
        [
          23,
          31,
          30,
          29,
          28,
          27,
          26
        ],
        [
          39,
          38,
          37,
          36,
          35,
          34,
          33,
          25,
          24
        ],
        [
          32,
          40,
          41,
          42,
          43,
          44
        ],
        [
          49,
          50,
          51,
          52,
          53,
          54
        ],
        [
          45,
          46,
          47,
          55,
          63,
          62,
          61,
          60,
          59,
          58,
          57,
          56,
          48
        ]
      ],
      grade: {
        nodes: 15,
        depth: 7,
        forced: 183,
        turns: 15,
        detour: 16,
        detourPairs: 3
      },
      proofHash: "5d7013cb6112e3162132b43fa36f3232dc8973ca47a718360b6f4a071944a384",
      stage: 9,
      id: "hard-v2-0009",
      packVersion: 2
    },
    {
      size: 8,
      difficulty: "hard",
      endpoints: [
        [
          2,
          4
        ],
        [
          12,
          23
        ],
        [
          19,
          14
        ],
        [
          29,
          26
        ],
        [
          34,
          30
        ],
        [
          42,
          55
        ],
        [
          54,
          11
        ],
        [
          48,
          63
        ]
      ],
      solutionPaths: [
        [
          2,
          3,
          4
        ],
        [
          12,
          13,
          5,
          6,
          7,
          15,
          23
        ],
        [
          19,
          20,
          21,
          22,
          14
        ],
        [
          29,
          28,
          27,
          26
        ],
        [
          34,
          35,
          36,
          37,
          38,
          39,
          31,
          30
        ],
        [
          42,
          43,
          44,
          45,
          46,
          47,
          55
        ],
        [
          54,
          53,
          52,
          51,
          50,
          49,
          41,
          40,
          32,
          33,
          25,
          24,
          16,
          8,
          0,
          1,
          9,
          17,
          18,
          10,
          11
        ],
        [
          48,
          56,
          57,
          58,
          59,
          60,
          61,
          62,
          63
        ]
      ],
      grade: {
        nodes: 15,
        depth: 6,
        forced: 145,
        turns: 20,
        detour: 16,
        detourPairs: 3
      },
      proofHash: "753ec42243a894e7e3cbfa6c5d7c96e38b5bc359ab9dd6543767c645f9d0e8e4",
      stage: 10,
      id: "hard-v2-0010",
      packVersion: 2
    },
    {
      size: 8,
      difficulty: "hard",
      endpoints: [
        [
          61,
          56
        ],
        [
          48,
          52
        ],
        [
          40,
          55
        ],
        [
          10,
          32
        ],
        [
          30,
          27
        ],
        [
          6,
          18
        ],
        [
          7,
          12
        ],
        [
          0,
          26
        ]
      ],
      solutionPaths: [
        [
          61,
          60,
          59,
          58,
          57,
          56
        ],
        [
          48,
          49,
          50,
          51,
          52
        ],
        [
          40,
          41,
          42,
          43,
          44,
          45,
          53,
          54,
          62,
          63,
          55
        ],
        [
          10,
          11,
          19,
          20,
          21,
          22,
          23,
          31,
          39,
          47,
          46,
          38,
          37,
          36,
          35,
          34,
          33,
          32
        ],
        [
          30,
          29,
          28,
          27
        ],
        [
          6,
          5,
          4,
          3,
          2,
          1,
          9,
          17,
          18
        ],
        [
          7,
          15,
          14,
          13,
          12
        ],
        [
          0,
          8,
          16,
          24,
          25,
          26
        ]
      ],
      grade: {
        nodes: 21,
        depth: 7,
        forced: 204,
        turns: 15,
        detour: 16,
        detourPairs: 3
      },
      proofHash: "98c66d55fb1df9935e234d36b8896fea4485ee50f054b194bb95cbb4121eff7c",
      stage: 11,
      id: "hard-v2-0011",
      packVersion: 2
    },
    {
      size: 8,
      difficulty: "hard",
      endpoints: [
        [
          2,
          4
        ],
        [
          23,
          10
        ],
        [
          19,
          21
        ],
        [
          29,
          9
        ],
        [
          14,
          34
        ],
        [
          58,
          42
        ],
        [
          54,
          24
        ],
        [
          48,
          57
        ]
      ],
      solutionPaths: [
        [
          2,
          3,
          4
        ],
        [
          23,
          15,
          7,
          6,
          5,
          13,
          12,
          11,
          10
        ],
        [
          19,
          20,
          21
        ],
        [
          29,
          28,
          27,
          26,
          18,
          17,
          16,
          8,
          0,
          1,
          9
        ],
        [
          14,
          22,
          30,
          31,
          39,
          38,
          37,
          36,
          35,
          34
        ],
        [
          58,
          59,
          60,
          61,
          62,
          63,
          55,
          47,
          46,
          45,
          44,
          43,
          42
        ],
        [
          54,
          53,
          52,
          51,
          50,
          49,
          41,
          40,
          32,
          33,
          25,
          24
        ],
        [
          48,
          56,
          57
        ]
      ],
      grade: {
        nodes: 17,
        depth: 7,
        forced: 150,
        turns: 20,
        detour: 20,
        detourPairs: 5
      },
      proofHash: "16fc7d7f5ab18b85c1e29247e17d2e7f3fde4948adde2c3f19d668be645e786c",
      stage: 12,
      id: "hard-v2-0012",
      packVersion: 2
    },
    {
      size: 9,
      difficulty: "expert",
      endpoints: [
        [
          6,
          36
        ],
        [
          19,
          16
        ],
        [
          7,
          20
        ],
        [
          29,
          35
        ],
        [
          39,
          54
        ],
        [
          48,
          52
        ],
        [
          65,
          40
        ],
        [
          66,
          70
        ],
        [
          75,
          71
        ]
      ],
      solutionPaths: [
        [
          6,
          5,
          4,
          3,
          2,
          1,
          0,
          9,
          18,
          27,
          28,
          37,
          36
        ],
        [
          19,
          10,
          11,
          12,
          13,
          14,
          15,
          16
        ],
        [
          7,
          8,
          17,
          26,
          25,
          24,
          23,
          22,
          21,
          20
        ],
        [
          29,
          30,
          31,
          32,
          33,
          34,
          35
        ],
        [
          39,
          38,
          47,
          46,
          45,
          54
        ],
        [
          48,
          49,
          50,
          51,
          52
        ],
        [
          65,
          74,
          73,
          72,
          63,
          64,
          55,
          56,
          57,
          58,
          59,
          60,
          61,
          62,
          53,
          44,
          43,
          42,
          41,
          40
        ],
        [
          66,
          67,
          68,
          69,
          70
        ],
        [
          75,
          76,
          77,
          78,
          79,
          80,
          71
        ]
      ],
      grade: {
        nodes: 165,
        depth: 23,
        forced: 1323,
        turns: 18,
        detour: 18,
        detourPairs: 3
      },
      proofHash: "216dadcac166d2dd508ab32ffcaef98cc37fbe32c056fceecfdbe09926d2fdb3",
      stage: 1,
      id: "expert-v2-0001",
      packVersion: 2
    },
    {
      size: 9,
      difficulty: "expert",
      endpoints: [
        [
          9,
          7
        ],
        [
          8,
          36
        ],
        [
          26,
          20
        ],
        [
          29,
          35
        ],
        [
          58,
          42
        ],
        [
          52,
          55
        ],
        [
          41,
          79
        ],
        [
          76,
          78
        ],
        [
          72,
          75
        ]
      ],
      solutionPaths: [
        [
          9,
          0,
          1,
          2,
          3,
          4,
          5,
          6,
          7
        ],
        [
          8,
          17,
          16,
          15,
          14,
          13,
          12,
          11,
          10,
          19,
          18,
          27,
          28,
          37,
          36
        ],
        [
          26,
          25,
          24,
          23,
          22,
          21,
          20
        ],
        [
          29,
          30,
          31,
          32,
          33,
          34,
          35
        ],
        [
          58,
          59,
          60,
          61,
          62,
          53,
          44,
          43,
          42
        ],
        [
          52,
          51,
          50,
          49,
          48,
          57,
          56,
          55
        ],
        [
          41,
          40,
          39,
          38,
          47,
          46,
          45,
          54,
          63,
          64,
          65,
          66,
          67,
          68,
          69,
          70,
          71,
          80,
          79
        ],
        [
          76,
          77,
          78
        ],
        [
          72,
          73,
          74,
          75
        ]
      ],
      grade: {
        nodes: 519,
        depth: 24,
        forced: 3507,
        turns: 18,
        detour: 18,
        detourPairs: 3
      },
      proofHash: "67a77542d68a730439db13d69aa2aaf9d94410337d87ab08ec51881316a01609",
      stage: 2,
      id: "expert-v2-0002",
      packVersion: 2
    },
    {
      size: 9,
      difficulty: "expert",
      endpoints: [
        [
          7,
          9
        ],
        [
          8,
          41
        ],
        [
          26,
          20
        ],
        [
          35,
          29
        ],
        [
          42,
          58
        ],
        [
          52,
          55
        ],
        [
          79,
          54
        ],
        [
          78,
          76
        ],
        [
          75,
          72
        ]
      ],
      solutionPaths: [
        [
          7,
          6,
          5,
          4,
          3,
          2,
          1,
          0,
          9
        ],
        [
          8,
          17,
          16,
          15,
          14,
          13,
          12,
          11,
          10,
          19,
          18,
          27,
          28,
          37,
          36,
          45,
          46,
          47,
          38,
          39,
          40,
          41
        ],
        [
          26,
          25,
          24,
          23,
          22,
          21,
          20
        ],
        [
          35,
          34,
          33,
          32,
          31,
          30,
          29
        ],
        [
          42,
          43,
          44,
          53,
          62,
          61,
          60,
          59,
          58
        ],
        [
          52,
          51,
          50,
          49,
          48,
          57,
          56,
          55
        ],
        [
          79,
          80,
          71,
          70,
          69,
          68,
          67,
          66,
          65,
          64,
          63,
          54
        ],
        [
          78,
          77,
          76
        ],
        [
          75,
          74,
          73,
          72
        ]
      ],
      grade: {
        nodes: 243,
        depth: 13,
        forced: 2340,
        turns: 19,
        detour: 20,
        detourPairs: 3
      },
      proofHash: "9a017b97fca533ac69ca63f42a3deef22f1a86169b77d0e8002892b67c31675d",
      stage: 3,
      id: "expert-v2-0003",
      packVersion: 2
    },
    {
      size: 9,
      difficulty: "expert",
      endpoints: [
        [
          9,
          7
        ],
        [
          8,
          39
        ],
        [
          20,
          26
        ],
        [
          29,
          35
        ],
        [
          58,
          42
        ],
        [
          52,
          41
        ],
        [
          54,
          79
        ],
        [
          78,
          76
        ],
        [
          72,
          75
        ]
      ],
      solutionPaths: [
        [
          9,
          0,
          1,
          2,
          3,
          4,
          5,
          6,
          7
        ],
        [
          8,
          17,
          16,
          15,
          14,
          13,
          12,
          11,
          10,
          19,
          18,
          27,
          28,
          37,
          36,
          45,
          46,
          55,
          56,
          57,
          48,
          47,
          38,
          39
        ],
        [
          20,
          21,
          22,
          23,
          24,
          25,
          26
        ],
        [
          29,
          30,
          31,
          32,
          33,
          34,
          35
        ],
        [
          58,
          59,
          60,
          61,
          62,
          53,
          44,
          43,
          42
        ],
        [
          52,
          51,
          50,
          49,
          40,
          41
        ],
        [
          54,
          63,
          64,
          65,
          66,
          67,
          68,
          69,
          70,
          71,
          80,
          79
        ],
        [
          78,
          77,
          76
        ],
        [
          72,
          73,
          74,
          75
        ]
      ],
      grade: {
        nodes: 255,
        depth: 17,
        forced: 2079,
        turns: 23,
        detour: 22,
        detourPairs: 4
      },
      proofHash: "49e969a3bc6faccf2995069259ab002fe7ea8995151dee2b8e8e576cda472d25",
      stage: 4,
      id: "expert-v2-0004",
      packVersion: 2
    },
    {
      size: 9,
      difficulty: "expert",
      endpoints: [
        [
          1,
          9
        ],
        [
          36,
          16
        ],
        [
          20,
          2
        ],
        [
          35,
          29
        ],
        [
          39,
          54
        ],
        [
          52,
          48
        ],
        [
          65,
          40
        ],
        [
          71,
          66
        ],
        [
          75,
          80
        ]
      ],
      solutionPaths: [
        [
          1,
          0,
          9
        ],
        [
          36,
          37,
          28,
          27,
          18,
          19,
          10,
          11,
          12,
          13,
          14,
          15,
          16
        ],
        [
          20,
          21,
          22,
          23,
          24,
          25,
          26,
          17,
          8,
          7,
          6,
          5,
          4,
          3,
          2
        ],
        [
          35,
          34,
          33,
          32,
          31,
          30,
          29
        ],
        [
          39,
          38,
          47,
          46,
          45,
          54
        ],
        [
          52,
          51,
          50,
          49,
          48
        ],
        [
          65,
          74,
          73,
          72,
          63,
          64,
          55,
          56,
          57,
          58,
          59,
          60,
          61,
          62,
          53,
          44,
          43,
          42,
          41,
          40
        ],
        [
          71,
          70,
          69,
          68,
          67,
          66
        ],
        [
          75,
          76,
          77,
          78,
          79,
          80
        ]
      ],
      grade: {
        nodes: 229,
        depth: 27,
        forced: 1797,
        turns: 19,
        detour: 28,
        detourPairs: 3
      },
      proofHash: "b7b34b39e764d562ba9854c821a5f9efc2f782471e1032087c547925944cffeb",
      stage: 5,
      id: "expert-v2-0005",
      packVersion: 2
    },
    {
      size: 10,
      difficulty: "expert",
      endpoints: [
        [
          30,
          7
        ],
        [
          21,
          16
        ],
        [
          22,
          28
        ],
        [
          58,
          31
        ],
        [
          48,
          40
        ],
        [
          78,
          72
        ],
        [
          62,
          57
        ],
        [
          68,
          79
        ],
        [
          88,
          56
        ],
        [
          89,
          90
        ]
      ],
      solutionPaths: [
        [
          30,
          20,
          10,
          0,
          1,
          2,
          3,
          4,
          5,
          6,
          7
        ],
        [
          21,
          11,
          12,
          13,
          14,
          15,
          16
        ],
        [
          22,
          23,
          24,
          25,
          26,
          27,
          17,
          18,
          8,
          9,
          19,
          29,
          28
        ],
        [
          58,
          59,
          49,
          39,
          38,
          37,
          36,
          35,
          34,
          33,
          32,
          31
        ],
        [
          48,
          47,
          46,
          45,
          44,
          43,
          42,
          41,
          40
        ],
        [
          78,
          77,
          76,
          75,
          74,
          73,
          72
        ],
        [
          62,
          63,
          64,
          65,
          66,
          67,
          57
        ],
        [
          68,
          69,
          79
        ],
        [
          88,
          87,
          86,
          85,
          84,
          83,
          82,
          81,
          80,
          70,
          71,
          61,
          60,
          50,
          51,
          52,
          53,
          54,
          55,
          56
        ],
        [
          89,
          99,
          98,
          97,
          96,
          95,
          94,
          93,
          92,
          91,
          90
        ]
      ],
      grade: {
        nodes: 255,
        depth: 12,
        forced: 917,
        turns: 19,
        detour: 22,
        detourPairs: 3
      },
      proofHash: "bc7460ffec2f7c77a2c117aaffd9fd60c50a6169d86f20d4c675f50253e535dc",
      stage: 6,
      id: "expert-v2-0006",
      packVersion: 2
    },
    {
      size: 10,
      difficulty: "expert",
      endpoints: [
        [
          20,
          27
        ],
        [
          12,
          15
        ],
        [
          22,
          18
        ],
        [
          40,
          49
        ],
        [
          41,
          48
        ],
        [
          59,
          56
        ],
        [
          62,
          69
        ],
        [
          55,
          77
        ],
        [
          79,
          70
        ],
        [
          89,
          90
        ]
      ],
      solutionPaths: [
        [
          20,
          21,
          11,
          10,
          0,
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          9,
          19,
          29,
          28,
          27
        ],
        [
          12,
          13,
          14,
          15
        ],
        [
          22,
          23,
          24,
          25,
          26,
          16,
          17,
          18
        ],
        [
          40,
          30,
          31,
          32,
          33,
          34,
          35,
          36,
          37,
          38,
          39,
          49
        ],
        [
          41,
          42,
          43,
          44,
          45,
          46,
          47,
          48
        ],
        [
          59,
          58,
          57,
          56
        ],
        [
          62,
          63,
          64,
          65,
          66,
          67,
          68,
          69
        ],
        [
          55,
          54,
          53,
          52,
          51,
          50,
          60,
          61,
          71,
          72,
          73,
          74,
          75,
          76,
          77
        ],
        [
          79,
          78,
          88,
          87,
          86,
          85,
          84,
          83,
          82,
          81,
          80,
          70
        ],
        [
          89,
          99,
          98,
          97,
          96,
          95,
          94,
          93,
          92,
          91,
          90
        ]
      ],
      grade: {
        nodes: 217,
        depth: 16,
        forced: 1265,
        turns: 18,
        detour: 24,
        detourPairs: 4
      },
      proofHash: "6f295d0b30a5ebfeab0098fd84aaff8b8e7c2dc024893f4b497f452da2faf73f",
      stage: 7,
      id: "expert-v2-0007",
      packVersion: 2
    },
    {
      size: 10,
      difficulty: "expert",
      endpoints: [
        [
          7,
          4
        ],
        [
          16,
          21
        ],
        [
          28,
          22
        ],
        [
          31,
          58
        ],
        [
          3,
          48
        ],
        [
          78,
          72
        ],
        [
          62,
          57
        ],
        [
          68,
          79
        ],
        [
          56,
          88
        ],
        [
          89,
          90
        ]
      ],
      solutionPaths: [
        [
          7,
          6,
          5,
          4
        ],
        [
          16,
          15,
          14,
          13,
          12,
          11,
          21
        ],
        [
          28,
          29,
          19,
          9,
          8,
          18,
          17,
          27,
          26,
          25,
          24,
          23,
          22
        ],
        [
          31,
          32,
          33,
          34,
          35,
          36,
          37,
          38,
          39,
          49,
          59,
          58
        ],
        [
          3,
          2,
          1,
          0,
          10,
          20,
          30,
          40,
          41,
          42,
          43,
          44,
          45,
          46,
          47,
          48
        ],
        [
          78,
          77,
          76,
          75,
          74,
          73,
          72
        ],
        [
          62,
          63,
          64,
          65,
          66,
          67,
          57
        ],
        [
          68,
          69,
          79
        ],
        [
          56,
          55,
          54,
          53,
          52,
          51,
          50,
          60,
          61,
          71,
          70,
          80,
          81,
          82,
          83,
          84,
          85,
          86,
          87,
          88
        ],
        [
          89,
          99,
          98,
          97,
          96,
          95,
          94,
          93,
          92,
          91,
          90
        ]
      ],
      grade: {
        nodes: 703,
        depth: 15,
        forced: 2689,
        turns: 20,
        detour: 28,
        detourPairs: 4
      },
      proofHash: "e2bbff897a829816d22f00d7fe0b95f1d9918ea2d69885b22c78795fa3d8bf3e",
      stage: 8,
      id: "expert-v2-0008",
      packVersion: 2
    }
  ];

  // app:src\game\progress.mjs
  var puzzles = new Map(catalog_v2_default.map((puzzle2) => [puzzle2.id, puzzle2]));
  var tiers = ["easy", "normal", "hard", "expert"];
  var themes = { neon: 0, pastel: 0, ocean: 50, galaxy: 200 };
  var DAILY_START = "2026-12-08";
  var DAY = 864e5;
  var dailyPool = catalog_v2_default.filter((puzzle2) => puzzle2.packVersion === 2);
  var initialSettings = { theme: "neon", symbols: true, motion: true, sound: false, vibration: true, language: "ja" };
  var keyPattern = /^\d{4}-\d{2}-\d{2}$/;
  function dayKey(date = /* @__PURE__ */ new Date()) {
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()].map((value) => String(value).padStart(2, "0")).join("-");
  }
  function dayIndex(key) {
    if (!keyPattern.test(key)) return NaN;
    const utc = /* @__PURE__ */ new Date(key + "T00:00:00Z");
    return Number.isFinite(+utc) && utc.toISOString().slice(0, 10) === key ? +utc / DAY : NaN;
  }
  function shiftDay(key, days) {
    return new Date((dayIndex(key) + days) * DAY).toISOString().slice(0, 10);
  }
  function dailyPuzzle(day) {
    const offset = dayIndex(day) - dayIndex(DAILY_START);
    return offset >= 0 ? dailyPool[offset % dailyPool.length] : void 0;
  }
  function dailyStats(store2, today, month = today.slice(0, 7)) {
    let streak = 0;
    let cursor = store2.dailyRecords[today]?.onDay ? today : shiftDay(today, -1);
    while (store2.dailyRecords[cursor]?.onDay) {
      streak++;
      cursor = shiftDay(cursor, -1);
    }
    const monthClears = Object.keys(store2.dailyRecords).filter((day) => day.startsWith(month)).length;
    return { streak, monthClears };
  }
  function createProgress() {
    return {
      version: 1,
      catalogVersion: 2,
      sessions: {},
      lastSessionKey: null,
      clearedKeys: {},
      bestStars: {},
      xpEvents: {},
      dailyRecords: {},
      settings: { ...initialSettings },
      hintLedger: { day: null, used: 0 },
      tutorialState: { done: false },
      adState: {},
      activeMs: 0,
      latestDay: null
    };
  }
  var nonnegative = (value) => Number.isSafeInteger(value) && value >= 0;
  var record = (value) => value && typeof value === "object" && !Array.isArray(value);
  function puzzleForKey(key) {
    const [mode, id, date, extra] = key.split("/");
    if (extra !== void 0) return void 0;
    if (mode === "classic" && date === void 0) return puzzles.get(id);
    if (mode === "daily" && dailyPuzzle(date)?.id === id) return puzzles.get(id);
    return void 0;
  }
  function validateProgress(store2) {
    const fail = () => {
      throw new Error("Invalid APP-015 save");
    };
    if (!record(store2) || store2.catalogVersion !== 2 || !nonnegative(store2.activeMs)) fail();
    for (const key of ["sessions", "clearedKeys", "bestStars", "xpEvents", "dailyRecords", "settings", "hintLedger", "tutorialState", "adState"]) {
      if (!record(store2[key])) fail();
    }
    if (store2.latestDay != null && !Number.isFinite(dayIndex(store2.latestDay))) fail();
    const { settings, hintLedger } = store2;
    if (!Object.hasOwn(themes, settings.theme) || !["ja", "en"].includes(settings.language) || Object.keys(initialSettings).some((key) => typeof initialSettings[key] === "boolean" && typeof settings[key] !== "boolean") || typeof store2.tutorialState.done !== "boolean") fail();
    if (hintLedger.day !== null && !Number.isFinite(dayIndex(hintLedger.day)) || !nonnegative(hintLedger.used) || hintLedger.used > 3) fail();
    for (const [key, session2] of Object.entries(store2.sessions)) {
      const puzzle2 = puzzleForKey(key);
      if (!puzzle2 || !record(session2) || session2.id !== key || session2.mode !== key.split("/")[0] || session2.puzzleId !== puzzle2.id || session2.dayKey !== key.split("/")[2] || !nonnegative(session2.hintsUsed) || !nonnegative(session2.activeMs) || !nonnegative(session2.updatedAt) || !["playing", "cleared"].includes(session2.status)) fail();
      const status = inspect(puzzle2, session2.paths);
      if (!status || status.won !== (session2.status === "cleared") || !Array.isArray(session2.undoLog) || session2.undoLog.length > 100 || session2.undoLog.some((paths) => !inspect(puzzle2, paths))) fail();
    }
    for (const key of Object.keys(store2.clearedKeys)) {
      const puzzle2 = puzzleForKey(key);
      const [mode, , date] = key.split("/");
      if (!puzzle2 || store2.clearedKeys[key] !== true || ![1, 2, 3].includes(store2.bestStars[key]) || store2.xpEvents[key] !== reward(puzzle2, mode) || date && !Object.hasOwn(store2.dailyRecords, date)) fail();
    }
    if (Object.keys(store2.bestStars).length !== Object.keys(store2.clearedKeys).length || Object.keys(store2.xpEvents).length !== Object.keys(store2.clearedKeys).length) fail();
    for (const [date, entry] of Object.entries(store2.dailyRecords)) {
      const puzzle2 = dailyPuzzle(date);
      if (!puzzle2 || !record(entry) || typeof entry.onDay !== "boolean" || !store2.clearedKeys[sessionKey(puzzle2, "daily", date)]) fail();
    }
    if (store2.lastSessionKey !== null && !Object.hasOwn(store2.sessions, store2.lastSessionKey)) fail();
  }
  function sessionKey(puzzle2, mode, day) {
    return [mode, puzzle2.id, day].filter((part) => part !== void 0).join("/");
  }
  function newSession(puzzle2, mode, day, now = Date.now()) {
    return {
      id: sessionKey(puzzle2, mode, day),
      mode,
      puzzleId: puzzle2.id,
      dayKey: day,
      paths: emptyPaths(puzzle2),
      undoLog: [],
      hintsUsed: 0,
      activeMs: 0,
      status: "playing",
      updatedAt: now
    };
  }
  var reward = (puzzle2, mode) => mode === "daily" ? 30 : [10, 20, 35, 50][tiers.indexOf(puzzle2.difficulty)];
  function classicUnlocked(store2, puzzle2) {
    if (puzzle2.stage === 1) return true;
    const previous = catalog_v2_default.find((item) => item.difficulty === puzzle2.difficulty && item.stage === puzzle2.stage - 1);
    return Boolean(previous && store2.clearedKeys[sessionKey(previous, "classic")]);
  }
  function nextClassic(puzzle2) {
    return catalog_v2_default.find((item) => item.difficulty === puzzle2.difficulty && item.stage === puzzle2.stage + 1);
  }
  function resumeSession(store2) {
    const recent = store2.sessions[store2.lastSessionKey];
    if (recent?.status === "playing") return recent;
    return Object.values(store2.sessions).filter((session2) => session2.status === "playing").sort((a, b) => b.updatedAt - a.updatedAt)[0];
  }
  function observeDay(store2, today) {
    if (store2.latestDay && today <= store2.latestDay) return false;
    store2.latestDay = today;
    return true;
  }
  function complete(store2, puzzle2, session2, today) {
    if (session2.status !== "playing" || !inspect(puzzle2, session2.paths)?.won) return null;
    session2.status = "cleared";
    const stars = Math.max(1, 3 - session2.hintsUsed);
    if (session2.mode === "tutorial") return { stars, xp: 0 };
    const { id, mode } = session2;
    const xp = store2.clearedKeys[id] ? 0 : reward(puzzle2, mode);
    if (xp) {
      store2.clearedKeys[id] = true;
      store2.xpEvents[id] = xp;
    }
    store2.bestStars[id] = Math.max(stars, store2.bestStars[id] ?? 0);
    observeDay(store2, today);
    if (mode === "daily") {
      const day = session2.dayKey;
      store2.dailyRecords[day] = { onDay: day === today && today === store2.latestDay || Boolean(store2.dailyRecords[day]?.onDay) };
    }
    return { stars, xp };
  }
  function hintsLeft(store2, today) {
    const ledger = store2.hintLedger;
    return ledger.day && today <= ledger.day ? 3 - ledger.used : 3;
  }
  function spendHint(store2, session2, today) {
    if (session2.status !== "playing" || !hintsLeft(store2, today)) return false;
    const ledger = store2.hintLedger;
    if (!ledger.day || today > ledger.day) {
      ledger.day = today;
      ledger.used = 0;
    }
    ledger.used++;
    session2.hintsUsed++;
    return true;
  }
  function achievement(store2) {
    const xp = Object.values(store2.xpEvents).reduce((sum, value) => sum + value, 0);
    const level = Math.floor((1 + Math.sqrt(1 + 4 * xp / 50)) / 2);
    const rank = [40, 20, 10, 5, 1].findIndex((threshold) => level >= threshold);
    return { xp, level, rank, total: Object.keys(store2.clearedKeys).length, next: 50 * level * (level + 1) };
  }

  // app:src\main.mjs
  var app = document.querySelector("#app");
  var dialog = document.querySelector("#settings");
  var feedback = createFeedback({ toastNode: document.querySelector("#toast") });
  var storageKey = storageNamespace + ".progress.v2";
  var tutorial = {
    id: "tutorial",
    size: 3,
    endpoints: [[0, 2], [3, 5], [6, 8]],
    solutionPaths: [[0, 1, 2], [3, 4, 5], [6, 7, 8]]
  };
  var tierLabels = [["\u304B\u3093\u305F\u3093", "Easy"], ["\u3075\u3064\u3046", "Normal"], ["\u3080\u305A\u304B\u3057\u3044", "Hard"], ["\u8D85\u96E3\u554F", "Expert"]];
  var themeLabels = { neon: ["\u30CD\u30AA\u30F3", "Neon"], pastel: ["\u30D1\u30B9\u30C6\u30EB", "Pastel"], ocean: ["\u30AA\u30FC\u30B7\u30E3\u30F3", "Ocean"], galaxy: ["\u30AE\u30E3\u30E9\u30AF\u30B7\u30FC", "Galaxy"] };
  var ranks = [
    ["\u4F1D\u8AAC\u306E\u30E9\u30A4\u30F3\u30DE\u30B9\u30BF\u30FC", "Legendary line master"],
    ["\u30D1\u30BA\u30EB\u306E\u8CE2\u8005", "Puzzle sage"],
    ["\u30E9\u30A4\u30F3\u30DE\u30B9\u30BF\u30FC", "Line master"],
    ["\u3072\u3089\u3081\u304D\u306E\u9054\u4EBA", "Puzzle adept"],
    ["\u3064\u306A\u304E\u306E\u521D\u5FC3\u8005", "Line apprentice"]
  ];
  var store = createProgress();
  var storage;
  var raw;
  var writable = true;
  var storageIssue = "";
  var route = "home";
  var returnRoute = "stages";
  var tier = "easy";
  var stagePage = 0;
  var calendarMonth = dayKey().slice(0, 7);
  var session;
  var puzzle;
  var board;
  var result;
  var tutorialStep = 0;
  var tutorialReturn = "home";
  var startedAt = null;
  var dialogOpener;
  var observedDay = dayKey();
  var t = (ja, en) => store.settings.language === "en" ? en : ja;
  var tierName = (key) => t(...tierLabels[tiers.indexOf(key)]);
  var number = (value) => String(value).padStart(2, "0");
  function showStorageIssue(message) {
    storageIssue = message;
    const warning = document.querySelector("#storage-warning");
    warning.hidden = false;
    warning.textContent = message;
  }
  try {
    storage = createVersionedStore({
      store: localStorage,
      key: storageKey,
      currentVersion: 1,
      validators: { 1: validateProgress },
      createInitial: createProgress
    });
    raw = localStorage.getItem(storageKey);
    store = storage.read();
  } catch {
    writable = false;
    showStorageIssue(t(
      "\u4FDD\u5B58\u30C7\u30FC\u30BF\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3002\u5143\u306E\u30C7\u30FC\u30BF\u3092\u4FDD\u6301\u3057\u3001\u3053\u306E\u8A66\u904A\u306F\u4E00\u6642\u30D7\u30EC\u30A4\u306B\u306A\u308A\u307E\u3059\u3002",
      "Saved progress could not be read. The original data is preserved. Play is temporary."
    ));
  }
  function save() {
    if (!writable) return;
    try {
      if (localStorage.getItem(storageKey) !== raw) {
        writable = false;
        showStorageIssue(t(
          "\u5225\u306E\u30BF\u30D6\u3067\u4FDD\u5B58\u304C\u66F4\u65B0\u3055\u308C\u307E\u3057\u305F\u3002\u7D9A\u3051\u308B\u306B\u306F\u30DA\u30FC\u30B8\u3092\u518D\u8AAD\u8FBC\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
          "Another tab updated progress. Reload to continue saving."
        ));
        return;
      }
      storage.write(store);
      raw = localStorage.getItem(storageKey);
      if (storageIssue) {
        storageIssue = "";
        document.querySelector("#storage-warning").hidden = true;
      }
    } catch {
      showStorageIssue(t("\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3002\u7A7A\u304D\u5BB9\u91CF\u3084\u30D6\u30E9\u30A6\u30B6\u30FC\u306E\u8A2D\u5B9A\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "Unable to save. Check storage space or browser settings."));
    }
  }
  function stopClock() {
    if (startedAt === null) return;
    const elapsed = Math.max(0, Math.round(performance.now() - startedAt));
    startedAt = null;
    session.activeMs += elapsed;
    if (session.mode !== "tutorial") store.activeMs += elapsed;
  }
  function startClock() {
    if (route === "play" && document.visibilityState === "visible" && startedAt === null) startedAt = performance.now();
  }
  function checkpoint() {
    board?.cancel();
    stopClock();
    save();
  }
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) checkpoint();
    else {
      startClock();
      if (observeDay(store, dayKey())) save();
      if (route === "play") board?.paint();
      if (route === "daily") render(false);
    }
  });
  window.addEventListener("pagehide", checkpoint);
  window.addEventListener("pageshow", startClock);
  setInterval(() => {
    const today = dayKey();
    if (today !== observedDay) {
      observedDay = today;
      if (observeDay(store, today)) save();
      if (route === "daily") render(false);
      if (route === "play") board?.paint();
    }
    if (startedAt === null || session?.mode === "tutorial") return;
    stopClock();
    save();
    startClock();
  }, 15e3);
  function button(action, label, classes = "", extra = "") {
    return '<button type="button" class="' + classes + '" data-action="' + action + '" ' + extra + ">" + label + "</button>";
  }
  var back = (destination) => button(destination, '<span aria-hidden="true">\u2039</span> ' + t("\u623B\u308B", "Back"), "ghost");
  var heading = (title, destination) => '<header class="screen-header">' + back(destination) + '<h1 tabindex="-1">' + title + "</h1></header>";
  var labels = ["\u2665", "\u25C6", "\u25B2", "\u2726", "\u25A0", "\u271A", "\u25CF", "\u2B1F", "\u2716", "\u25CE"];
  function emblem() {
    return '<svg class="emblem" viewBox="0 0 204 122" aria-hidden="true"><path class="emblem-grid" d="M22 2v118M62 2v118M102 2v118M142 2v118M182 2v118M2 20h200M2 60h200M2 100h200"/><g class="c1"><path d="M22 60h40V20h40"/><circle cx="22" cy="60" r="6"/><circle cx="102" cy="20" r="6"/></g><g class="c2"><path d="M22 100h80V60h40V20h40"/><circle cx="22" cy="100" r="6"/><circle cx="182" cy="20" r="6"/></g><g class="c0"><path d="M102 100h80V60"/><circle cx="102" cy="100" r="6"/><circle cx="182" cy="60" r="6"/></g></svg>';
  }
  function homeMarkup() {
    const { xp, level, next } = achievement(store);
    const recent = resumeSession(store);
    const today = dayKey();
    const dailyDone = Boolean(store.dailyRecords[today]);
    return '<header class="home-top"><div class="level"><strong>Lv. ' + level + "</strong><div><span>" + xp + " / " + next + ' XP</span><progress max="' + (next - 50 * (level - 1) * level) + '" value="' + (xp - 50 * (level - 1) * level) + '" aria-label="XP"></progress></div></div>' + button("settings", '<span aria-hidden="true">\u2699</span>', "icon", 'id="settings-button" aria-label="' + t("\u8A2D\u5B9A", "Settings") + '"') + '</header><section class="hero">' + emblem() + '<h1 tabindex="-1">' + t("\u7DDA\u3064\u306A\u304E<span>\u30D1\u30BA\u30EB</span>", "Line Connect<span>Puzzle</span>") + "</h1><p>" + t("\u540C\u3058\u70B9\u3092\u3064\u306A\u304E\u3001\u3059\u3079\u3066\u306E\u30DE\u30B9\u3092\u57CB\u3081\u3088\u3046\u3002", "Connect matching dots and fill every square.") + '</p></section><div class="home-actions">' + button("start", (recent ? t("\u7D9A\u304D\u304B\u3089", "Resume") : t("\u30B2\u30FC\u30E0\u30B9\u30BF\u30FC\u30C8", "Start game")) + '<span aria-hidden="true">\u2192</span>', "primary", 'id="start-game"') + button("tiers", t("\u96E3\u6613\u5EA6\u30FB\u30B9\u30C6\u30FC\u30B8", "Difficulty & stages") + '<span aria-hidden="true">\u203A</span>', "wide") + button("daily", "<span>" + t("\u30C7\u30A4\u30EA\u30FC", "Daily challenge") + '</span><span class="daily-date">' + (dailyDone ? "\u2713 " : "") + today.slice(5).replace("-", " / ") + "</span>", "wide daily-link") + '</div><nav class="home-nav" aria-label="' + t("\u305D\u306E\u4ED6", "More") + '">' + button("stats", '<span aria-hidden="true">\u2726</span> ' + t("\u6210\u7E3E\u30FB\u79F0\u53F7", "Stats & ranks")) + button("themes", '<span aria-hidden="true">\u25C8</span> ' + t("\u30C6\u30FC\u30DE", "Themes")) + "</nav>";
  }
  var progressFor = (key) => catalog_v2_default.filter((item) => item.difficulty === key);
  var cleared = (puzzle2) => Boolean(store.clearedKeys[sessionKey(puzzle2, "classic")]);
  function tiersMarkup() {
    return heading(t("\u96E3\u6613\u5EA6\u3092\u9078\u3076", "Choose difficulty"), "home") + '<div class="tier-list">' + tiers.map((key, i) => {
      const group = progressFor(key);
      const sizes = [...new Set(group.map((item) => item.size))].map((n) => n + "\xD7" + n).join(" / ");
      return button(
        "tier",
        '<span class="tier-glyph c' + i + '" aria-hidden="true">' + labels[i] + "</span><span><strong>" + tierName(key) + "</strong><small>" + sizes + '</small></span><span class="tier-progress">' + group.filter(cleared).length + " / " + group.length + ' <b aria-hidden="true">\u203A</b></span>',
        "tier-card",
        'data-tier="' + key + '"'
      );
    }).join("") + "</div>";
  }
  function stageMarkup() {
    const group = progressFor(tier), next = group.find((item) => !cleared(item));
    const pageSize = 9, count = Math.ceil(group.length / pageSize);
    return heading(tierName(tier), "tiers") + '<p class="section-note">' + t("\u30AF\u30EA\u30A2", "Cleared") + " " + group.filter(cleared).length + " / " + group.length + '</p><div class="stage-grid">' + group.slice(stagePage * pageSize, (stagePage + 1) * pageSize).map((item) => {
      const stars = store.bestStars[sessionKey(item, "classic")];
      const unlocked = classicUnlocked(store, item);
      return button(
        "stage",
        "<strong>" + number(item.stage) + "</strong><small>" + item.size + "\xD7" + item.size + "</small><span>" + (stars ? "\u2605".repeat(stars) + "\u2606".repeat(3 - stars) : item === next ? t("\u6B21\u306E\u554F\u984C", "Next") : t("\u672A\u89E3\u653E", "Locked")) + "</span>",
        "stage " + (item === next ? "next-stage" : ""),
        'data-id="' + item.id + '" ' + (unlocked ? "" : "disabled")
      );
    }).join("") + "</div>" + (count > 1 ? '<div class="pagination">' + button("stage-prev", "\u2039", "icon", 'aria-label="' + t("\u524D\u306E\u30DA\u30FC\u30B8", "Previous page") + '" ' + (stagePage === 0 ? "disabled" : "")) + "<span>" + (stagePage + 1) + " / " + count + "</span>" + button("stage-next", "\u203A", "icon", 'aria-label="' + t("\u6B21\u306E\u30DA\u30FC\u30B8", "Next page") + '" ' + (stagePage === count - 1 ? "disabled" : "")) + "</div>" : "");
  }
  function dailyMarkup() {
    const today = dayKey();
    const { streak, monthClears } = dailyStats(store, today, calendarMonth);
    const first = calendarMonth + "-01";
    const start = /* @__PURE__ */ new Date(first + "T00:00:00Z");
    const last = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0)).getUTCDate();
    const monthLabel = new Intl.DateTimeFormat(store.settings.language, { year: "numeric", month: "long", timeZone: "UTC" }).format(start);
    const weekdays = store.settings.language === "ja" ? [..."\u65E5\u6708\u706B\u6C34\u6728\u91D1\u571F"] : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
    const cells = Array(start.getUTCDay()).fill("<span></span>");
    for (let day = 1; day <= last; day++) {
      const key = calendarMonth + "-" + number(day);
      const solved = Boolean(store.dailyRecords[key]);
      const available = key >= DAILY_START && key <= today;
      const state = key > today ? t("\u672A\u6765", "Future") : key < DAILY_START ? t("\u671F\u9593\u5916", "Unavailable") : solved ? t("\u30AF\u30EA\u30A2\u6E08\u307F", "Cleared") : t("\u672A\u30AF\u30EA\u30A2", "Unsolved");
      cells.push(button(
        "day",
        day + (solved ? "<small>\u2713</small>" : ""),
        "calendar-day " + (key === today ? "today" : ""),
        'data-day="' + key + '" aria-label="' + key + " " + state + '" ' + (available ? "" : "disabled")
      ));
    }
    return heading(t("\u30C7\u30A4\u30EA\u30FC", "Daily challenge"), "home") + '<p class="section-note">' + t("\u9023\u7D9A", "Streak") + " " + streak + t("\u65E5", " days") + "\u3000\xB7\u3000" + t("\u6708\u9593\u9054\u6210", "This month") + " " + monthClears + '</p><div class="calendar"><div class="pagination">' + button("month-prev", "\u2039", "icon", 'aria-label="' + t("\u524D\u6708", "Previous month") + '" ' + (calendarMonth <= DAILY_START.slice(0, 7) ? "disabled" : "")) + "<strong>" + monthLabel + "</strong>" + button("month-next", "\u203A", "icon", 'aria-label="' + t("\u7FCC\u6708", "Next month") + '" ' + (calendarMonth >= today.slice(0, 7) ? "disabled" : "")) + '</div><div class="calendar-grid">' + weekdays.map((label) => '<span class="weekday">' + label + "</span>").join("") + cells.join("") + "</div></div>" + (dailyPuzzle(today) ? button("day", t("\u4ECA\u65E5\u306E\u554F\u984C", "Play today") + " \u2192", "primary", 'data-day="' + today + '"') : "");
  }
  function statsMarkup() {
    const { xp, level, rank, total, next } = achievement(store);
    const { streak, monthClears } = dailyStats(store, dayKey());
    const stars = Object.values(store.bestStars).reduce((sum, value) => sum + value, 0);
    const duration = Math.floor(store.activeMs / 6e4);
    const stats = [
      [t("\u521D\u56DE\u30AF\u30EA\u30A2", "First clears"), total],
      [t("\u7372\u5F97\u3057\u305F\u661F", "Total stars"), stars],
      [t("\u30D7\u30EC\u30A4\u6642\u9593", "Play time"), duration + t("\u5206", " min")],
      [t("\u4ECA\u6708\u306E\u30C7\u30A4\u30EA\u30FC", "Daily this month"), monthClears],
      [t("\u9023\u7D9A\u9054\u6210", "Daily streak"), streak + t("\u65E5", " days")],
      [t("\u6700\u9AD8\u8A55\u4FA1", "Best rating"), "\u2605".repeat(Math.max(0, ...Object.values(store.bestStars))) || "\u2014"]
    ];
    return heading(t("\u6210\u7E3E\u30FB\u79F0\u53F7", "Stats & ranks"), "home") + '<section class="rank"><span class="rank-icon" aria-hidden="true">\u2726</span><span>Lv. ' + level + "</span><h2>" + t(...ranks[rank]) + "</h2><p>" + xp + " / " + next + ' XP</p></section><div class="stat-grid">' + stats.map(([label, value]) => "<div><small>" + label + "</small><strong>" + value + "</strong></div>").join("") + '</div><div class="tier-list">' + tiers.map((key) => {
      const group = progressFor(key), amount = group.filter(cleared).length;
      return '<div class="stat-tier"><span>' + tierName(key) + '</span><progress max="' + group.length + '" value="' + amount + '" aria-label="' + tierName(key) + '"></progress><strong>' + amount + " / " + group.length + "</strong></div>";
    }).join("") + "</div>";
  }
  function themesMarkup() {
    const { total } = achievement(store);
    return heading(t("\u30C6\u30FC\u30DE", "Themes"), "home") + '<div class="theme-grid">' + Object.entries(themes).map(
      ([theme, threshold]) => button("theme", '<span class="theme-sample ' + theme + '"><i></i><i></i><i></i></span><strong>' + t(...themeLabels[theme]) + "</strong><small>" + (store.settings.theme === theme ? t("\u4F7F\u7528\u4E2D", "Active") : total >= threshold ? t("\u9078\u629E\u3059\u308B", "Select") : total + " / " + threshold + t(" \u30AF\u30EA\u30A2", " clears")) + "</small>", "theme-card", 'data-theme-id="' + theme + '" aria-pressed="' + (store.settings.theme === theme) + '" ' + (total < threshold ? "disabled" : ""))
    ).join("") + "</div>";
  }
  var tutorialMessages = [
    ["\u25CF \u306E\u7AEF\u304B\u3089\u540C\u3058\u8A18\u53F7\u307E\u3067\u30011\u884C\u76EE\u3092\u3064\u306A\u304E\u307E\u3057\u3087\u3046\u3002", "Connect the two \u25CF endpoints across the first row."],
    ["\u25C6 \u304B\u3089\u4E2D\u592E\u3078\u9032\u307F\u3001\u305D\u306E\u307E\u307E\u4E0A\u306E\u7DDA\u306B\u89E6\u308C\u3066\u307F\u307E\u3057\u3087\u3046\u3002", "Move \u25C6 to the center, then try moving up into the other line."],
    ["\u4ED6\u306E\u7DDA\u306B\u306F\u5165\u308C\u307E\u305B\u3093\u3002\u6B8B\u308A\u306E\u30DA\u30A2\u3092\u3064\u306A\u304E\u3001\u5168\u30DE\u30B9\u3092\u57CB\u3081\u307E\u3057\u3087\u3046\u3002", "Other lines block your path. Connect the remaining pairs and fill the board."]
  ];
  function playMarkup() {
    const learning = session.mode === "tutorial";
    const title = learning ? t("\u904A\u3073\u65B9", "Tutorial") : session.mode === "daily" ? t("\u30C7\u30A4\u30EA\u30FC", "Daily challenge") : tierName(puzzle.difficulty);
    const subtitle = learning ? tutorialStep + 1 + " / 3" : session.mode === "daily" ? session.dayKey : "STAGE " + number(puzzle.stage);
    return '<div class="play-top">' + back("leave") + '<div><p class="eyebrow">' + subtitle + '</p><h1 tabindex="-1">' + title + '</h1></div><span class="size-chip">' + puzzle.size + "\xD7" + puzzle.size + '</span></div><div class="metrics"><div><span>' + t("\u30DA\u30A2", "Pairs") + '</span><strong id="pairs"></strong></div><div><span>' + t("\u30DE\u30B9", "Filled") + '</span><strong id="filled"></strong></div></div><div class="board-shell"><div id="board" class="board" role="group" aria-label="' + t("\u30D1\u30BA\u30EB\u76E4", "Puzzle board") + '" aria-describedby="play-help"></div></div><div class="play-tools">' + button("undo", '<span aria-hidden="true">\u21B6</span> ' + t("\u623B\u3059", "Undo"), "", 'id="undo"') + (learning ? button("tutorial-skip", t("\u30B9\u30AD\u30C3\u30D7", "Skip")) : button("hint", '<span aria-hidden="true">\u2726</span> ' + t("\u30D2\u30F3\u30C8", "Hint") + ' <small id="hint-count"></small>', "", 'id="hint"')) + button("reset", '<span aria-hidden="true">\u27F3</span> ' + t("\u30EA\u30BB\u30C3\u30C8", "Reset"), "", 'id="reset"') + '</div><p id="play-help" class="play-help">' + (learning ? t(...tutorialMessages[tutorialStep]) : t("\u30C9\u30E9\u30C3\u30B0\u3001\u307E\u305F\u306F\u70B9\u3068\u96A3\u306E\u30DE\u30B9\u3092\u9806\u306B\u9078\u629E\u3002\u77E2\u5370\u30AD\u30FC\u3067\u79FB\u52D5\u3001Enter\u3067\u9078\u629E\u3002", "Drag or select a dot and its neighboring squares. Use arrow keys to move and Enter to select.")) + '</p><p id="game-message" class="game-message" role="status"></p>';
  }
  function setMessage(message) {
    const node = document.querySelector("#game-message");
    if (node && node.textContent !== message) node.textContent = message;
  }
  function updateTutorial() {
    if (session.mode !== "tutorial") return;
    document.querySelector(".play-top .eyebrow").textContent = tutorialStep + 1 + " / 3";
    document.querySelector("#play-help").textContent = t(...tutorialMessages[tutorialStep]);
  }
  function playStatus(status) {
    if (route !== "play") return;
    document.querySelector("#pairs").textContent = status.connected + " / " + puzzle.endpoints.length;
    document.querySelector("#filled").textContent = Math.floor(status.filled * 100 / (puzzle.size * puzzle.size)) + "%";
    document.querySelector("#undo").disabled = !session.undoLog.length || Boolean(result);
    document.querySelector("#reset").disabled = !session.paths.some((path) => path.length) || Boolean(result);
    const remaining = document.querySelector("#hint-count");
    if (remaining) {
      remaining.textContent = hintsLeft(store, dayKey());
      document.querySelector("#hint").disabled = Boolean(result);
    }
  }
  function commit(paths) {
    if (result || !commitPaths(session, paths)) return;
    const review = inspect(puzzle, session.paths);
    const previous = inspect(puzzle, session.undoLog.at(-1));
    session.updatedAt = Date.now();
    if (session.mode === "tutorial" && tutorialStep === 0 && puzzle.endpoints[0].includes(paths[0].at(-1)) && paths[0].length > 1) {
      tutorialStep = 1;
      updateTutorial();
    }
    if (review.connected > previous.connected) {
      if (store.settings.vibration) navigator.vibrate?.(25);
      const element = document.querySelector("#board");
      element.classList.remove("connected-pulse");
      if (store.settings.motion) {
        void element.offsetWidth;
        element.classList.add("connected-pulse");
      }
    }
    const before = achievement(store).level;
    const firstClear = !store.clearedKeys[session.id];
    stopClock();
    if (review.won) {
      if (session.mode === "tutorial" && tutorialStep < 2) {
        session.paths = session.undoLog.pop();
        setMessage(t("\u4E2D\u592E\u304B\u3089\u4E0A\u306B\u9032\u307F\u3001\u7DDA\u306B\u5165\u308C\u306A\u3044\u3053\u3068\u3092\u78BA\u304B\u3081\u307E\u3057\u3087\u3046\u3002", "Try moving up from the center into the occupied line."));
        startClock();
        return;
      }
      result = complete(store, puzzle, session, dayKey());
      result.levelUp = achievement(store).level > before;
      result.unlocked = firstClear && session.mode === "classic" && Boolean(nextClassic(puzzle));
      if (session.mode === "tutorial") {
        store.tutorialState.done = true;
      }
      save();
      const element = document.querySelector("#board");
      element.classList.add("solved");
      setMessage(t("\u30AF\u30EA\u30A2\uFF01", "Puzzle complete!"));
      const animate = store.settings.motion && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      setTimeout(() => {
        if (session?.status === "cleared" && route === "play") go("clear");
      }, animate ? 500 : 0);
      return;
    }
    if (session.mode !== "tutorial") save();
    startClock();
    setMessage(review.connected === puzzle.endpoints.length ? t(
      "\u5168\u30DA\u30A2\u63A5\u7D9A\u3002\u6B8B\u308A " + (puzzle.size * puzzle.size - review.filled) + " \u30DE\u30B9\u3002",
      "All pairs connected. " + (puzzle.size * puzzle.size - review.filled) + " empty squares left."
    ) : "");
  }
  function mountPlay() {
    board = mountBoard(document.querySelector("#board"), puzzle, {
      paths: () => session.paths,
      locked: () => Boolean(result),
      status: playStatus,
      commit,
      blocked(cell, color) {
        if (session.mode === "tutorial" && tutorialStep === 1 && cell === 1 && color === 1) {
          tutorialStep = 2;
          updateTutorial();
        }
        setMessage(t("\u3053\u306E\u30DE\u30B9\u306B\u306F\u9032\u3081\u307E\u305B\u3093\u3002", "This square is blocked."));
      },
      label(row, col, color, endpoint, done, tip, hinted) {
        return t(row + "\u884C " + col + "\u5217", "Row " + row + ", column " + col) + ", " + (color < 0 ? t("\u7A7A\u304D", "empty") : symbols[color] + " " + t(endpoint ? "\u7AEF\u70B9" : "\u7D4C\u8DEF", endpoint ? "endpoint" : "path")) + (done ? ", " + t("\u63A5\u7D9A\u6E08\u307F", "connected") : "") + (tip ? ", " + t("\u9078\u629E\u4E2D", "selected") : "") + (hinted ? ", " + t("\u30D2\u30F3\u30C8", "hint") : "");
      }
    });
    board.paint();
  }
  function clearMarkup() {
    const classic = session.mode === "classic";
    const learning = session.mode === "tutorial";
    const next = classic && nextClassic(puzzle);
    return '<section class="clear-card"><span class="rank-icon" aria-hidden="true">\u2726</span><h1 tabindex="-1">' + (learning ? t("\u904A\u3073\u65B9\u3092\u30DE\u30B9\u30BF\u30FC\uFF01", "Tutorial complete!") : t("\u30AF\u30EA\u30A2\uFF01", "Puzzle complete!")) + "</h1>" + (!learning ? '<div class="stars" aria-label="' + result.stars + t("\u3064\u661F", " stars") + '">' + "\u2605".repeat(result.stars) + "\u2606".repeat(3 - result.stars) + "</div><p>" + (result.xp ? "+" + result.xp + " XP\u3000" : t("\u518D\u30AF\u30EA\u30A2\u3000", "Replay clear\u3000")) + (result.levelUp ? t("\u30EC\u30D9\u30EB\u30A2\u30C3\u30D7\uFF01", "Level up!") : result.unlocked ? t("\u6B21\u306E\u30B9\u30C6\u30FC\u30B8\u89E3\u653E", "Next stage unlocked") : "") + "</p>" : "") + (learning ? button("tutorial-finish", t("\u59CB\u3081\u308B", "Continue") + " \u2192", "primary") : (next ? button("next", t("\u6B21\u306E\u30B9\u30C6\u30FC\u30B8", "Next stage") + " \u2192", "primary") : "") + button(classic ? "stages" : "daily", classic ? t("\u30B9\u30C6\u30FC\u30B8\u4E00\u89A7", "Stage list") : t("\u30AB\u30EC\u30F3\u30C0\u30FC", "Calendar"), "wide") + button("home", t("\u30DB\u30FC\u30E0", "Home"), "wide")) + "</section>";
  }
  function applySettings() {
    const root = document.documentElement;
    root.dataset.theme = store.settings.theme;
    root.lang = store.settings.language;
    root.classList.toggle("no-symbols", !store.settings.symbols);
    root.classList.toggle("no-motion", !store.settings.motion);
    document.title = t("\u7DDA\u3064\u306A\u304E\u30D1\u30BA\u30EB", "Line Connect Puzzle");
  }
  function render(focus = true) {
    applySettings();
    const screens = {
      home: homeMarkup,
      tiers: tiersMarkup,
      stages: stageMarkup,
      daily: dailyMarkup,
      stats: statsMarkup,
      themes: themesMarkup,
      play: playMarkup,
      clear: clearMarkup
    };
    app.className = "page screen-" + route;
    app.innerHTML = screens[route]();
    if (route === "play") mountPlay();
    if (focus) app.querySelector("h1")?.focus({ preventScroll: true });
  }
  function go(next) {
    if (route === "play") {
      checkpoint();
      board?.destroy();
      board = null;
    }
    route = next;
    window.scrollTo(0, 0);
    render();
    startClock();
  }
  var afterTutorial = null;
  function openTutorial(callback, destination) {
    afterTutorial = callback;
    tutorialReturn = destination;
    tutorialStep = 0;
    openSession(tutorial, "tutorial");
  }
  function finishTutorial() {
    store.tutorialState.done = true;
    save();
    const callback = afterTutorial;
    afterTutorial = null;
    if (callback) callback();
    else go(tutorialReturn);
  }
  function openSession(item, mode, date) {
    if (route === "play") {
      checkpoint();
      board?.destroy();
      board = null;
      route = "home";
    }
    puzzle = item;
    const key = sessionKey(item, mode, date);
    const existing = store.sessions[key];
    session = existing?.status === "playing" ? existing : newSession(item, mode, date);
    result = null;
    if (mode !== "tutorial") {
      store.sessions[key] = session;
      store.lastSessionKey = key;
      save();
      returnRoute = mode === "daily" ? "daily" : "stages";
      if (mode === "daily") calendarMonth = date.slice(0, 7);
      if (mode === "classic") {
        tier = item.difficulty;
        stagePage = Math.floor((item.stage - 1) / 9);
      }
    }
    go("play");
  }
  function startItem(item, mode, date) {
    if (!item) return;
    if (!store.tutorialState.done) openTutorial(() => openSession(item, mode, date), route);
    else openSession(item, mode, date);
  }
  function showSettings() {
    const options = [
      ["symbols", t("\u7AEF\u70B9\u306E\u8A18\u53F7", "Endpoint symbols")],
      ["motion", t("\u5149\u306E\u6F14\u51FA", "Animations")],
      ["vibration", t("\u632F\u52D5\uFF08\u5BFE\u5FDC\u7AEF\u672B\uFF09", "Vibration (supported devices)")],
      ["sound", t("\u52B9\u679C\u97F3\uFF08Web\u8A66\u904A\u3067\u306F\u7121\u52B9\uFF09", "Sound (disabled in web trial)")]
    ];
    document.querySelector("#settings-body").innerHTML = '<header><h2 id="settings-title">' + t("\u8A2D\u5B9A", "Settings") + "</h2>" + button("close-settings", "\xD7", "icon", 'aria-label="' + t("\u9589\u3058\u308B", "Close") + '" autofocus') + "</header>" + options.map(([key, label]) => '<label class="setting"><span>' + label + '</span><input type="checkbox" name="' + key + '" ' + (store.settings[key] ? "checked " : "") + (key === "sound" ? "disabled" : "") + "></label>").join("") + '<label class="setting"><span>' + t("\u8A00\u8A9E", "Language") + '</span><select name="language"><option value="ja" ' + (store.settings.language === "ja" ? "selected" : "") + '>\u65E5\u672C\u8A9E</option><option value="en" ' + (store.settings.language === "en" ? "selected" : "") + ">English</option></select></label>" + button("tutorial", t("\u904A\u3073\u65B9\u3092\u7DF4\u7FD2", "Practice tutorial"), "wide") + '<p class="section-note">' + t("Web\u8A66\u904A\u7248 \xB7 \u5E83\u544A\u30FB\u8CFC\u5165\u306A\u3057", "Web trial \xB7 No ads or purchases") + " \xB7 1.1</p>";
    document.querySelector("#privacy-link").textContent = t("\u30D7\u30E9\u30A4\u30D0\u30B7\u30FC", "Privacy");
    document.querySelector("#support-link").textContent = t("\u30B5\u30DD\u30FC\u30C8", "Support");
    if (!dialog.open) dialog.showModal();
  }
  dialog.addEventListener("change", (event) => {
    const { name, value, checked } = event.target;
    if (name === "language") store.settings.language = value;
    else if (["symbols", "motion", "vibration"].includes(name)) store.settings[name] = checked;
    save();
    applySettings();
    if (name === "language") {
      render(false);
      dialogOpener = document.querySelector("#settings-button");
      showSettings();
      dialog.querySelector("select").focus();
    }
  });
  dialog.addEventListener("close", () => {
    if (route === "home") dialogOpener?.focus();
  });
  var actions = {
    home: () => go("home"),
    tiers: () => go("tiers"),
    stages: () => go("stages"),
    stats: () => go("stats"),
    themes: () => go("themes"),
    daily() {
      if (route === "home") calendarMonth = dayKey().slice(0, 7);
      go("daily");
    },
    start() {
      const recent = resumeSession(store);
      if (recent) startItem(puzzles.get(recent.puzzleId), recent.mode, recent.dayKey);
      else startItem(catalog_v2_default.find((puzzle2) => !cleared(puzzle2)) ?? catalog_v2_default[0], "classic");
    },
    tier(button2) {
      tier = button2.dataset.tier;
      stagePage = Math.floor(((progressFor(tier).find((item) => !cleared(item)) ?? progressFor(tier).at(-1)).stage - 1) / 9);
      go("stages");
    },
    "stage-prev"() {
      stagePage--;
      render();
    },
    "stage-next"() {
      stagePage++;
      render();
    },
    stage(button2) {
      const item = puzzles.get(button2.dataset.id);
      if (item && classicUnlocked(store, item)) startItem(item, "classic");
    },
    day(button2) {
      const { day } = button2.dataset;
      if (day <= dayKey()) startItem(dailyPuzzle(day), "daily", day);
    },
    "month-prev"() {
      calendarMonth = shiftDay(calendarMonth + "-01", -1).slice(0, 7);
      render();
    },
    "month-next"() {
      calendarMonth = shiftDay(calendarMonth + "-01", 32).slice(0, 7);
      render();
    },
    next() {
      openSession(nextClassic(puzzle), "classic");
    },
    leave() {
      if (session.mode === "tutorial") {
        afterTutorial = null;
        go(tutorialReturn);
      } else go(returnRoute);
    },
    theme(button2) {
      const value = button2.dataset.themeId;
      if (achievement(store).total < themes[value]) return;
      store.settings.theme = value;
      save();
      render(false);
      app.querySelector('[data-theme-id="' + value + '"]').focus();
    },
    settings(button2) {
      dialogOpener = button2;
      showSettings();
    },
    "close-settings"() {
      dialog.close();
    },
    tutorial() {
      dialog.close();
      openTutorial(null, "home");
    },
    "tutorial-finish": finishTutorial,
    "tutorial-skip": finishTutorial,
    undo() {
      if (!session.undoLog.length || result) return;
      board.cancel();
      session.paths = session.undoLog.pop();
      board.clearSelection();
      setMessage(t("\u3072\u3068\u3064\u524D\u306E\u64CD\u4F5C\u306B\u623B\u3057\u307E\u3057\u305F\u3002", "Last action undone."));
      if (session.mode !== "tutorial") save();
    },
    hint() {
      if (result || board === null) return;
      board.cancel();
      const hint = getHint(puzzle, session.paths, board.selected);
      if (!hint || !spendHint(store, session, dayKey())) {
        setMessage(t("\u4ECA\u65E5\u306E\u7121\u6599\u30D2\u30F3\u30C8\u306F\u4F7F\u3044\u5207\u308A\u307E\u3057\u305F\u3002", "Today\u2019s free hints have been used."));
        return;
      }
      board.selectHint(hint);
      setMessage(symbols[hint.color] + " " + (hint.conflict ? t("\u3053\u306E\u7D4C\u8DEF\u304C\u6B63\u89E3\u3068\u7570\u306A\u308A\u307E\u3059\u3002\u623B\u3057\u3066\u5F15\u304D\u76F4\u3057\u307E\u3057\u3087\u3046\u3002", "This path conflicts with the solution. Backtrack and redraw it.") : t("\u5149\u308B\u7AEF\u307E\u305F\u306F\u7D4C\u8DEF\u304B\u3089\u3001\u96A3\u306E\u5149\u308B\u30DE\u30B9\u3078\u9032\u3081\u307E\u3059\u3002", "From the marked dot or path, move into the neighboring marked square.")));
      save();
    },
    async reset() {
      if (result) return;
      board.cancel();
      stopClock();
      const approved = await feedback.confirmAction({
        title: t("\u76E4\u9762\u3092\u30EA\u30BB\u30C3\u30C8", "Reset board"),
        message: t("\u7DDA\u3068\u64CD\u4F5C\u5C65\u6B74\u3092\u6D88\u3057\u307E\u3059\u3002\u30D2\u30F3\u30C8\u4F7F\u7528\u6570\u3068\u30D7\u30EC\u30A4\u6642\u9593\u306F\u7DAD\u6301\u3055\u308C\u307E\u3059\u3002", "Erase paths and undo history? Hints used and play time are retained."),
        acceptLabel: t("\u30EA\u30BB\u30C3\u30C8", "Reset"),
        cancelLabel: t("\u30AD\u30E3\u30F3\u30BB\u30EB", "Cancel"),
        danger: true
      });
      if (approved) {
        session.paths = emptyPaths(puzzle);
        session.undoLog = [];
        if (session.mode === "tutorial") {
          tutorialStep = 0;
          updateTutorial();
        }
        board.clearSelection();
        setMessage(t("\u76E4\u9762\u3092\u30EA\u30BB\u30C3\u30C8\u3057\u307E\u3057\u305F\u3002", "Board reset."));
        save();
        document.querySelector('#board [tabindex="0"]')?.focus({ preventScroll: true });
      }
      startClock();
    }
  };
  document.addEventListener("click", (event) => {
    const button2 = event.target.closest("[data-action]");
    if (button2 && !button2.disabled) actions[button2.dataset.action]?.(button2);
  });
  if (observeDay(store, dayKey())) save();
  render(false);
  if (window.isSecureContext && "serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {
    });
  }
})();
