(() => {
  // app:src\game-kit\game-overlay.mjs
  function createGameOverlay({ doc = globalThis.document, host = doc?.body } = {}) {
    if (!host || !doc?.createElement) throw new TypeError("DOM required");
    const dialog2 = doc.createElement("dialog");
    dialog2.className = "game-kit-overlay";
    dialog2.setAttribute("aria-label", "Game");
    const panel = doc.createElement("section"), heading2 = doc.createElement("h2"), body = doc.createElement("div"), actions2 = doc.createElement("div"), peek = doc.createElement("button");
    panel.className = "game-kit-panel";
    body.className = "game-kit-content";
    actions2.className = "game-kit-actions";
    peek.type = "button";
    peek.className = "game-kit-peek";
    peek.hidden = true;
    panel.append(heading2, body, actions2);
    dialog2.append(peek, panel);
    host.append(dialog2);
    let onCancel, previous, labels2;
    function setPeek(value) {
      panel.hidden = value;
      dialog2.classList.toggle("game-kit-preview", value);
      peek.textContent = value ? labels2.back : labels2.view;
      peek.setAttribute("aria-expanded", String(!value));
      peek.focus({ preventScroll: true });
    }
    peek.addEventListener("click", () => setPeek(!panel.hidden));
    dialog2.addEventListener("cancel", (e) => {
      e.preventDefault();
      onCancel?.();
    });
    function close() {
      if (!dialog2.open) return;
      dialog2.close();
      if (previous?.isConnected) previous.focus({ preventScroll: true });
      previous = null;
    }
    function open({ title, content, buttons = [], preview, onEscape } = {}) {
      if (typeof title !== "string" || !title.trim() || !Array.isArray(buttons) || buttons.some((b) => typeof b.label !== "string" || typeof b.run !== "function")) throw new TypeError("Invalid overlay options");
      if (dialog2.open) throw new Error("Overlay already open");
      previous = doc.activeElement;
      onCancel = onEscape;
      labels2 = preview;
      heading2.textContent = title;
      dialog2.setAttribute("aria-label", title);
      body.replaceChildren();
      if (typeof content === "string") body.textContent = content;
      else if (content) body.append(content);
      actions2.replaceChildren();
      for (const item of buttons) {
        const b = doc.createElement("button");
        b.type = "button";
        b.textContent = item.label;
        if (item.primary) b.className = "game-kit-primary";
        b.addEventListener("click", () => item.run());
        actions2.append(b);
      }
      panel.hidden = false;
      dialog2.classList.remove("game-kit-preview");
      peek.hidden = !preview;
      if (preview) {
        peek.textContent = preview.view;
        peek.setAttribute("aria-expanded", "true");
      }
      dialog2.showModal();
      (actions2.querySelector(".game-kit-primary") || actions2.querySelector("button") || (!peek.hidden ? peek : dialog2)).focus({ preventScroll: true });
    }
    return { open, close, destroy() {
      close();
      dialog2.remove();
    } };
  }

  // app:src\game-kit\game-feedback.mjs
  function motionEnabled(settings, env = globalThis) {
    return settings?.motion !== false && !env.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  }
  function vibrate(settings, pattern, env = globalThis) {
    if (!settings?.vibration) return false;
    try {
      return env.navigator?.vibrate?.(pattern) === true;
    } catch {
      return false;
    }
  }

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

  // app:src\game\catalog-v3.json
  var catalog_v3_default = [
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          24,
          21
        ],
        [
          7,
          18
        ],
        [
          12,
          19
        ],
        [
          5,
          20
        ],
        [
          8,
          0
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
          7,
          6,
          11,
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
          5,
          10,
          15,
          20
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
        nodes: 3,
        depth: 1,
        forced: 30,
        turns: 5,
        detour: 4,
        detourPairs: 2,
        vertical: 7,
        horizontal: 13,
        maxRun: 4,
        mixed: 1,
        wide: 4,
        tall: 2,
        interior: 4,
        greedyBest: 5,
        greedyFailures: 0
      },
      proofHash: "6c8e08937488b7d58e0b279577b3d8a07864a916b9416212cbe7eaf5d25dd83d",
      stage: 1,
      id: "easy-v3-0001",
      packVersion: 3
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
          7,
          19
        ],
        [
          6,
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
          7,
          12,
          13,
          14,
          19
        ],
        [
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
        nodes: 3,
        depth: 1,
        forced: 34,
        turns: 7,
        detour: 4,
        detourPairs: 2,
        vertical: 7,
        horizontal: 13,
        maxRun: 4,
        mixed: 2,
        wide: 4,
        tall: 2,
        interior: 5,
        greedyBest: 5,
        greedyFailures: 3
      },
      proofHash: "a4a211823acc8fa82195365c3888b2c8d6346b36e119b7f4ee9d9aaff50bdc6f",
      stage: 2,
      id: "easy-v3-0002",
      packVersion: 3
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          2,
          13
        ],
        [
          6,
          8
        ],
        [
          1,
          5
        ],
        [
          16,
          23
        ],
        [
          10,
          24
        ]
      ],
      solutionPaths: [
        [
          2,
          3,
          4,
          9,
          14,
          13
        ],
        [
          6,
          7,
          8
        ],
        [
          1,
          0,
          5
        ],
        [
          16,
          15,
          20,
          21,
          22,
          23
        ],
        [
          10,
          11,
          12,
          17,
          18,
          19,
          24
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 30,
        turns: 8,
        detour: 4,
        detourPairs: 2,
        vertical: 6,
        horizontal: 14,
        maxRun: 3,
        mixed: 2,
        wide: 4,
        tall: 2,
        interior: 4,
        greedyBest: 5,
        greedyFailures: 5
      },
      proofHash: "5270c423547eeaf772302d88107ef494c8648d13783e6de79f66fdf051ec8a82",
      stage: 3,
      id: "easy-v3-0003",
      packVersion: 3
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          18,
          20
        ],
        [
          8,
          17
        ],
        [
          4,
          12
        ],
        [
          0,
          15
        ],
        [
          1,
          3
        ]
      ],
      solutionPaths: [
        [
          18,
          19,
          24,
          23,
          22,
          21,
          20
        ],
        [
          8,
          7,
          6,
          11,
          16,
          17
        ],
        [
          4,
          9,
          14,
          13,
          12
        ],
        [
          0,
          5,
          10,
          15
        ],
        [
          1,
          2,
          3
        ]
      ],
      grade: {
        nodes: 9,
        depth: 3,
        forced: 57,
        turns: 5,
        detour: 4,
        detourPairs: 2,
        vertical: 8,
        horizontal: 12,
        maxRun: 4,
        mixed: 2,
        wide: 4,
        tall: 3,
        interior: 4,
        greedyBest: 5,
        greedyFailures: 0
      },
      proofHash: "2343e35be5f6928046558839efc3139773ddbde0330cf20f549dbf42cd7ede3a",
      stage: 4,
      id: "easy-v3-0004",
      packVersion: 3
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          4,
          2
        ],
        [
          9,
          1
        ],
        [
          0,
          10
        ],
        [
          18,
          12
        ],
        [
          15,
          13
        ]
      ],
      solutionPaths: [
        [
          4,
          3,
          2
        ],
        [
          9,
          8,
          7,
          6,
          1
        ],
        [
          0,
          5,
          10
        ],
        [
          18,
          17,
          16,
          11,
          12
        ],
        [
          15,
          20,
          21,
          22,
          23,
          24,
          19,
          14,
          13
        ]
      ],
      grade: {
        nodes: 5,
        depth: 2,
        forced: 39,
        turns: 6,
        detour: 6,
        detourPairs: 2,
        vertical: 7,
        horizontal: 13,
        maxRun: 4,
        mixed: 1,
        wide: 4,
        tall: 2,
        interior: 3,
        greedyBest: 5,
        greedyFailures: 4
      },
      proofHash: "607c6b74ca7172d4557de7bd9ee2d84256d03419c677adbc74c8aebbc8b47004",
      stage: 5,
      id: "easy-v3-0005",
      packVersion: 3
    },
    {
      size: 5,
      difficulty: "easy",
      endpoints: [
        [
          23,
          20
        ],
        [
          4,
          7
        ],
        [
          18,
          24
        ],
        [
          16,
          10
        ],
        [
          3,
          11
        ]
      ],
      solutionPaths: [
        [
          23,
          22,
          21,
          20
        ],
        [
          4,
          9,
          8,
          7
        ],
        [
          18,
          17,
          12,
          13,
          14,
          19,
          24
        ],
        [
          16,
          15,
          10
        ],
        [
          3,
          2,
          1,
          0,
          5,
          6,
          11
        ]
      ],
      grade: {
        nodes: 5,
        depth: 2,
        forced: 56,
        turns: 8,
        detour: 6,
        detourPairs: 2,
        vertical: 7,
        horizontal: 13,
        maxRun: 3,
        mixed: 2,
        wide: 4,
        tall: 2,
        interior: 4,
        greedyBest: 5,
        greedyFailures: 2
      },
      proofHash: "059e6d530ace6e3b754c716f9824ad4585d0660cf25566b1f228273716d763fc",
      stage: 6,
      id: "easy-v3-0006",
      packVersion: 3
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          28,
          12
        ],
        [
          25,
          27
        ],
        [
          22,
          20
        ],
        [
          35,
          23
        ],
        [
          6,
          10
        ],
        [
          0,
          19
        ]
      ],
      solutionPaths: [
        [
          28,
          34,
          33,
          32,
          31,
          30,
          24,
          18,
          12
        ],
        [
          25,
          26,
          27
        ],
        [
          22,
          21,
          20
        ],
        [
          35,
          29,
          23
        ],
        [
          6,
          7,
          8,
          9,
          10
        ],
        [
          0,
          1,
          2,
          3,
          4,
          5,
          11,
          17,
          16,
          15,
          14,
          13,
          19
        ]
      ],
      grade: {
        nodes: 5,
        depth: 2,
        forced: 59,
        turns: 5,
        detour: 10,
        detourPairs: 2,
        vertical: 9,
        horizontal: 21,
        maxRun: 5,
        mixed: 2,
        wide: 5,
        tall: 3,
        interior: 7,
        greedyBest: 6,
        greedyFailures: 4
      },
      proofHash: "695d10518b1fe0714b64758d4cbf9af0546153aac148ef211ced9a11160263f4",
      stage: 1,
      id: "normal-v3-0001",
      packVersion: 3
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          12,
          28
        ],
        [
          25,
          27
        ],
        [
          20,
          22
        ],
        [
          23,
          35
        ],
        [
          6,
          10
        ],
        [
          19,
          2
        ]
      ],
      solutionPaths: [
        [
          12,
          18,
          24,
          30,
          31,
          32,
          33,
          34,
          28
        ],
        [
          25,
          26,
          27
        ],
        [
          20,
          21,
          22
        ],
        [
          23,
          29,
          35
        ],
        [
          6,
          0,
          1,
          7,
          8,
          9,
          10
        ],
        [
          19,
          13,
          14,
          15,
          16,
          17,
          11,
          5,
          4,
          3,
          2
        ]
      ],
      grade: {
        nodes: 5,
        depth: 2,
        forced: 60,
        turns: 8,
        detour: 10,
        detourPairs: 3,
        vertical: 11,
        horizontal: 19,
        maxRun: 4,
        mixed: 3,
        wide: 5,
        tall: 3,
        interior: 7,
        greedyBest: 6,
        greedyFailures: 4
      },
      proofHash: "08ff6e76da0df75dcae95baf6f057b72e19aa1051338e13a701b68a1965f272b",
      stage: 2,
      id: "normal-v3-0002",
      packVersion: 3
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          32,
          12
        ],
        [
          27,
          25
        ],
        [
          33,
          20
        ],
        [
          23,
          35
        ],
        [
          1,
          10
        ],
        [
          19,
          2
        ]
      ],
      solutionPaths: [
        [
          32,
          31,
          30,
          24,
          18,
          12
        ],
        [
          27,
          26,
          25
        ],
        [
          33,
          34,
          28,
          22,
          21,
          20
        ],
        [
          23,
          29,
          35
        ],
        [
          1,
          0,
          6,
          7,
          8,
          9,
          10
        ],
        [
          19,
          13,
          14,
          15,
          16,
          17,
          11,
          5,
          4,
          3,
          2
        ]
      ],
      grade: {
        nodes: 5,
        depth: 2,
        forced: 53,
        turns: 8,
        detour: 10,
        detourPairs: 3,
        vertical: 11,
        horizontal: 19,
        maxRun: 4,
        mixed: 3,
        wide: 5,
        tall: 4,
        interior: 5,
        greedyBest: 6,
        greedyFailures: 4
      },
      proofHash: "20fcea1e52211f531f434ec78630f84ae2d626ab8fd5c894718344be18d41dbe",
      stage: 3,
      id: "normal-v3-0003",
      packVersion: 3
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          32,
          12
        ],
        [
          25,
          27
        ],
        [
          20,
          33
        ],
        [
          23,
          35
        ],
        [
          10,
          6
        ],
        [
          2,
          19
        ]
      ],
      solutionPaths: [
        [
          32,
          31,
          30,
          24,
          18,
          12
        ],
        [
          25,
          26,
          27
        ],
        [
          20,
          21,
          22,
          28,
          34,
          33
        ],
        [
          23,
          29,
          35
        ],
        [
          10,
          9,
          8,
          7,
          1,
          0,
          6
        ],
        [
          2,
          3,
          4,
          5,
          11,
          17,
          16,
          15,
          14,
          13,
          19
        ]
      ],
      grade: {
        nodes: 5,
        depth: 2,
        forced: 53,
        turns: 9,
        detour: 10,
        detourPairs: 3,
        vertical: 12,
        horizontal: 18,
        maxRun: 4,
        mixed: 4,
        wide: 5,
        tall: 4,
        interior: 5,
        greedyBest: 6,
        greedyFailures: 4
      },
      proofHash: "9967532c476ea469d12978432fb2d937f5d0f13740dd533bcdd6c80decdb834c",
      stage: 4,
      id: "normal-v3-0004",
      packVersion: 3
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          12,
          30
        ],
        [
          27,
          11
        ],
        [
          20,
          23
        ],
        [
          33,
          31
        ],
        [
          10,
          8
        ],
        [
          5,
          7
        ]
      ],
      solutionPaths: [
        [
          12,
          18,
          24,
          30
        ],
        [
          27,
          26,
          25,
          19,
          13,
          14,
          15,
          16,
          17,
          11
        ],
        [
          20,
          21,
          22,
          28,
          34,
          35,
          29,
          23
        ],
        [
          33,
          32,
          31
        ],
        [
          10,
          9,
          8
        ],
        [
          5,
          4,
          3,
          2,
          1,
          0,
          6,
          7
        ]
      ],
      grade: {
        nodes: 11,
        depth: 4,
        forced: 92,
        turns: 8,
        detour: 10,
        detourPairs: 3,
        vertical: 11,
        horizontal: 19,
        maxRun: 5,
        mixed: 2,
        wide: 5,
        tall: 3,
        interior: 5,
        greedyBest: 6,
        greedyFailures: 4
      },
      proofHash: "1308fd39c220d5d02360e618e11dce61255dc2bd7b02f0f10e85b4bd8866d2f9",
      stage: 5,
      id: "normal-v3-0005",
      packVersion: 3
    },
    {
      size: 6,
      difficulty: "normal",
      endpoints: [
        [
          30,
          12
        ],
        [
          27,
          15
        ],
        [
          20,
          23
        ],
        [
          31,
          33
        ],
        [
          8,
          10
        ],
        [
          16,
          7
        ]
      ],
      solutionPaths: [
        [
          30,
          24,
          18,
          12
        ],
        [
          27,
          26,
          25,
          19,
          13,
          14,
          15
        ],
        [
          20,
          21,
          22,
          28,
          34,
          35,
          29,
          23
        ],
        [
          31,
          32,
          33
        ],
        [
          8,
          9,
          10
        ],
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
        ]
      ],
      grade: {
        nodes: 15,
        depth: 6,
        forced: 101,
        turns: 9,
        detour: 14,
        detourPairs: 3,
        vertical: 12,
        horizontal: 18,
        maxRun: 5,
        mixed: 3,
        wide: 5,
        tall: 4,
        interior: 7,
        greedyBest: 6,
        greedyFailures: 4
      },
      proofHash: "0e297f6daddde9e04aa31d490bd66f03458d4d0f5e439d882087b51dc9a27bbe",
      stage: 6,
      id: "normal-v3-0006",
      packVersion: 3
    },
    {
      size: 7,
      difficulty: "hard",
      endpoints: [
        [
          4,
          8
        ],
        [
          42,
          15
        ],
        [
          5,
          17
        ],
        [
          11,
          20
        ],
        [
          31,
          46
        ],
        [
          45,
          40
        ],
        [
          28,
          36
        ]
      ],
      solutionPaths: [
        [
          4,
          3,
          2,
          1,
          0,
          7,
          8
        ],
        [
          42,
          43,
          44,
          37,
          30,
          29,
          22,
          21,
          14,
          15
        ],
        [
          5,
          6,
          13,
          12,
          19,
          18,
          17
        ],
        [
          11,
          10,
          9,
          16,
          23,
          24,
          25,
          26,
          27,
          20
        ],
        [
          31,
          32,
          33,
          34,
          41,
          48,
          47,
          46
        ],
        [
          45,
          38,
          39,
          40
        ],
        [
          28,
          35,
          36
        ]
      ],
      grade: {
        nodes: 9,
        depth: 4,
        forced: 126,
        turns: 19,
        detour: 18,
        detourPairs: 5,
        vertical: 14,
        horizontal: 28,
        maxRun: 4,
        mixed: 4,
        wide: 6,
        tall: 4,
        interior: 7,
        greedyBest: 6,
        greedyFailures: 8
      },
      proofHash: "f0224473f5c79a1a73be8616a08346d519ac634e31a02189237bc508f08e2a41",
      stage: 1,
      id: "hard-v3-0001",
      packVersion: 3
    },
    {
      size: 7,
      difficulty: "hard",
      endpoints: [
        [
          4,
          8
        ],
        [
          36,
          15
        ],
        [
          17,
          13
        ],
        [
          20,
          11
        ],
        [
          31,
          46
        ],
        [
          45,
          40
        ],
        [
          28,
          44
        ]
      ],
      solutionPaths: [
        [
          4,
          3,
          2,
          1,
          0,
          7,
          8
        ],
        [
          36,
          37,
          30,
          29,
          22,
          21,
          14,
          15
        ],
        [
          17,
          18,
          19,
          12,
          5,
          6,
          13
        ],
        [
          20,
          27,
          26,
          25,
          24,
          23,
          16,
          9,
          10,
          11
        ],
        [
          31,
          32,
          33,
          34,
          41,
          48,
          47,
          46
        ],
        [
          45,
          38,
          39,
          40
        ],
        [
          28,
          35,
          42,
          43,
          44
        ]
      ],
      grade: {
        nodes: 25,
        depth: 10,
        forced: 215,
        turns: 18,
        detour: 18,
        detourPairs: 5,
        vertical: 15,
        horizontal: 27,
        maxRun: 4,
        mixed: 5,
        wide: 7,
        tall: 5,
        interior: 7,
        greedyBest: 7,
        greedyFailures: 7
      },
      proofHash: "83596f4ed32eb30dacebe07fecbdd6db175fabd73347d81a8c22ab6bb8a3467f",
      stage: 2,
      id: "hard-v3-0002",
      packVersion: 3
    },
    {
      size: 7,
      difficulty: "hard",
      endpoints: [
        [
          8,
          4
        ],
        [
          15,
          36
        ],
        [
          17,
          12
        ],
        [
          11,
          5
        ],
        [
          31,
          46
        ],
        [
          45,
          40
        ],
        [
          44,
          28
        ]
      ],
      solutionPaths: [
        [
          8,
          7,
          0,
          1,
          2,
          3,
          4
        ],
        [
          15,
          14,
          21,
          22,
          29,
          30,
          37,
          36
        ],
        [
          17,
          18,
          19,
          12
        ],
        [
          11,
          10,
          9,
          16,
          23,
          24,
          25,
          26,
          27,
          20,
          13,
          6,
          5
        ],
        [
          31,
          32,
          33,
          34,
          41,
          48,
          47,
          46
        ],
        [
          45,
          38,
          39,
          40
        ],
        [
          44,
          43,
          42,
          35,
          28
        ]
      ],
      grade: {
        nodes: 25,
        depth: 10,
        forced: 214,
        turns: 17,
        detour: 20,
        detourPairs: 4,
        vertical: 15,
        horizontal: 27,
        maxRun: 4,
        mixed: 4,
        wide: 7,
        tall: 4,
        interior: 8,
        greedyBest: 7,
        greedyFailures: 7
      },
      proofHash: "0fe7dbda851a3ff69632265327e1a7812a2d36bbf50dea56f9e660112240320f",
      stage: 3,
      id: "hard-v3-0003",
      packVersion: 3
    },
    {
      size: 8,
      difficulty: "hard",
      endpoints: [
        [
          0,
          26
        ],
        [
          39,
          10
        ],
        [
          15,
          21
        ],
        [
          38,
          27
        ],
        [
          35,
          37
        ],
        [
          57,
          45
        ],
        [
          50,
          53
        ],
        [
          60,
          63
        ]
      ],
      solutionPaths: [
        [
          0,
          8,
          16,
          24,
          25,
          26
        ],
        [
          39,
          31,
          23,
          22,
          14,
          13,
          12,
          11,
          10
        ],
        [
          15,
          7,
          6,
          5,
          4,
          3,
          2,
          1,
          9,
          17,
          18,
          19,
          20,
          21
        ],
        [
          38,
          30,
          29,
          28,
          27
        ],
        [
          35,
          36,
          37
        ],
        [
          57,
          56,
          48,
          49,
          41,
          40,
          32,
          33,
          34,
          42,
          43,
          44,
          45
        ],
        [
          50,
          58,
          59,
          51,
          52,
          53
        ],
        [
          60,
          61,
          62,
          54,
          46,
          47,
          55,
          63
        ]
      ],
      grade: {
        nodes: 99,
        depth: 11,
        forced: 867,
        turns: 22,
        detour: 22,
        detourPairs: 4,
        vertical: 20,
        horizontal: 36,
        maxRun: 6,
        mixed: 6,
        wide: 8,
        tall: 5,
        interior: 10,
        greedyBest: 7,
        greedyFailures: 8
      },
      proofHash: "a8cb86cab698a097e63c45ce4830b536c896fced8a2dfb136ee4c945ab952ac7",
      stage: 4,
      id: "hard-v3-0004",
      packVersion: 3
    },
    {
      size: 8,
      difficulty: "hard",
      endpoints: [
        [
          28,
          0
        ],
        [
          39,
          10
        ],
        [
          15,
          21
        ],
        [
          38,
          29
        ],
        [
          37,
          35
        ],
        [
          45,
          57
        ],
        [
          50,
          53
        ],
        [
          60,
          63
        ]
      ],
      solutionPaths: [
        [
          28,
          27,
          26,
          25,
          24,
          16,
          8,
          0
        ],
        [
          39,
          31,
          23,
          22,
          14,
          13,
          12,
          11,
          10
        ],
        [
          15,
          7,
          6,
          5,
          4,
          3,
          2,
          1,
          9,
          17,
          18,
          19,
          20,
          21
        ],
        [
          38,
          30,
          29
        ],
        [
          37,
          36,
          35
        ],
        [
          45,
          44,
          43,
          42,
          34,
          33,
          32,
          40,
          41,
          49,
          48,
          56,
          57
        ],
        [
          50,
          58,
          59,
          51,
          52,
          53
        ],
        [
          60,
          61,
          62,
          54,
          46,
          47,
          55,
          63
        ]
      ],
      grade: {
        nodes: 107,
        depth: 11,
        forced: 668,
        turns: 22,
        detour: 22,
        detourPairs: 4,
        vertical: 20,
        horizontal: 36,
        maxRun: 6,
        mixed: 6,
        wide: 7,
        tall: 5,
        interior: 10,
        greedyBest: 7,
        greedyFailures: 8
      },
      proofHash: "1f1ce7b63ad77c2eb61f9d1aac215c0213e1cff24634871be3ac4be8449a509a",
      stage: 5,
      id: "hard-v3-0005",
      packVersion: 3
    },
    {
      size: 8,
      difficulty: "hard",
      endpoints: [
        [
          5,
          3
        ],
        [
          32,
          34
        ],
        [
          9,
          20
        ],
        [
          25,
          21
        ],
        [
          33,
          49
        ],
        [
          45,
          58
        ],
        [
          46,
          52
        ],
        [
          31,
          60
        ]
      ],
      solutionPaths: [
        [
          5,
          4,
          3
        ],
        [
          32,
          24,
          16,
          8,
          0,
          1,
          2,
          10,
          11,
          12,
          13,
          14,
          6,
          7,
          15,
          23,
          22,
          30,
          38,
          37,
          36,
          35,
          34
        ],
        [
          9,
          17,
          18,
          19,
          20
        ],
        [
          25,
          26,
          27,
          28,
          29,
          21
        ],
        [
          33,
          41,
          40,
          48,
          56,
          57,
          49
        ],
        [
          45,
          44,
          43,
          42,
          50,
          51,
          59,
          58
        ],
        [
          46,
          54,
          53,
          52
        ],
        [
          31,
          39,
          47,
          55,
          63,
          62,
          61,
          60
        ]
      ],
      grade: {
        nodes: 153,
        depth: 15,
        forced: 1233,
        turns: 21,
        detour: 26,
        detourPairs: 3,
        vertical: 23,
        horizontal: 33,
        maxRun: 4,
        mixed: 4,
        wide: 7,
        tall: 4,
        interior: 10,
        greedyBest: 7,
        greedyFailures: 8
      },
      proofHash: "ccebd177db408ec6da503a2b393c5b84c184f096683c7406fab6852de4f1cb0a",
      stage: 6,
      id: "hard-v3-0006",
      packVersion: 3
    },
    {
      size: 9,
      difficulty: "expert",
      endpoints: [
        [
          19,
          24
        ],
        [
          13,
          16
        ],
        [
          22,
          34
        ],
        [
          46,
          78
        ],
        [
          41,
          31
        ],
        [
          48,
          37
        ],
        [
          79,
          56
        ],
        [
          59,
          70
        ],
        [
          12,
          77
        ]
      ],
      solutionPaths: [
        [
          19,
          18,
          9,
          0,
          1,
          10,
          11,
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          17,
          26,
          25,
          24
        ],
        [
          13,
          14,
          15,
          16
        ],
        [
          22,
          23,
          32,
          33,
          42,
          43,
          44,
          35,
          34
        ],
        [
          46,
          55,
          64,
          65,
          66,
          67,
          68,
          69,
          78
        ],
        [
          41,
          40,
          39,
          30,
          31
        ],
        [
          48,
          47,
          38,
          37
        ],
        [
          79,
          80,
          71,
          62,
          53,
          52,
          51,
          50,
          49,
          58,
          57,
          56
        ],
        [
          59,
          60,
          61,
          70
        ],
        [
          12,
          21,
          20,
          29,
          28,
          27,
          36,
          45,
          54,
          63,
          72,
          73,
          74,
          75,
          76,
          77
        ]
      ],
      grade: {
        nodes: 131,
        depth: 10,
        forced: 1256,
        turns: 30,
        detour: 28,
        detourPairs: 5,
        vertical: 26,
        horizontal: 46,
        maxRun: 6,
        mixed: 5,
        wide: 9,
        tall: 5,
        interior: 15,
        greedyBest: 8,
        greedyFailures: 8
      },
      proofHash: "4e7e751b050961691a85c79268ce63ec60d7817847509d9724fa38fb902a2227",
      stage: 1,
      id: "expert-v3-0001",
      packVersion: 3
    },
    {
      size: 9,
      difficulty: "expert",
      endpoints: [
        [
          34,
          24
        ],
        [
          70,
          37
        ],
        [
          2,
          20
        ],
        [
          31,
          49
        ],
        [
          61,
          39
        ],
        [
          16,
          45
        ],
        [
          64,
          54
        ],
        [
          69,
          57
        ],
        [
          74,
          76
        ]
      ],
      solutionPaths: [
        [
          34,
          25,
          24
        ],
        [
          70,
          71,
          80,
          79,
          78,
          77,
          68,
          67,
          66,
          65,
          56,
          55,
          46,
          37
        ],
        [
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          17,
          26,
          35,
          44,
          43,
          42,
          33,
          32,
          23,
          22,
          21,
          20
        ],
        [
          31,
          30,
          29,
          38,
          47,
          48,
          49
        ],
        [
          61,
          62,
          53,
          52,
          51,
          50,
          41,
          40,
          39
        ],
        [
          16,
          15,
          14,
          13,
          12,
          11,
          10,
          1,
          0,
          9,
          18,
          19,
          28,
          27,
          36,
          45
        ],
        [
          64,
          73,
          72,
          63,
          54
        ],
        [
          69,
          60,
          59,
          58,
          57
        ],
        [
          74,
          75,
          76
        ]
      ],
      grade: {
        nodes: 2181,
        depth: 19,
        forced: 14572,
        turns: 30,
        detour: 32,
        detourPairs: 6,
        vertical: 26,
        horizontal: 46,
        maxRun: 6,
        mixed: 5,
        wide: 7,
        tall: 6,
        interior: 13,
        greedyBest: 8,
        greedyFailures: 8
      },
      proofHash: "2146d1f13492ed9f4143bddae93af73ecc33705716ae23845a4b7ecd3e3d1cc9",
      stage: 2,
      id: "expert-v3-0002",
      packVersion: 3
    },
    {
      size: 9,
      difficulty: "expert",
      endpoints: [
        [
          34,
          24
        ],
        [
          71,
          55
        ],
        [
          2,
          20
        ],
        [
          49,
          31
        ],
        [
          39,
          70
        ],
        [
          37,
          16
        ],
        [
          54,
          64
        ],
        [
          57,
          69
        ],
        [
          74,
          76
        ]
      ],
      solutionPaths: [
        [
          34,
          25,
          24
        ],
        [
          71,
          80,
          79,
          78,
          77,
          68,
          67,
          66,
          65,
          56,
          55
        ],
        [
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          17,
          26,
          35,
          44,
          43,
          42,
          33,
          32,
          23,
          22,
          21,
          20
        ],
        [
          49,
          48,
          47,
          38,
          29,
          30,
          31
        ],
        [
          39,
          40,
          41,
          50,
          51,
          52,
          53,
          62,
          61,
          70
        ],
        [
          37,
          46,
          45,
          36,
          27,
          28,
          19,
          18,
          9,
          0,
          1,
          10,
          11,
          12,
          13,
          14,
          15,
          16
        ],
        [
          54,
          63,
          72,
          73,
          64
        ],
        [
          57,
          58,
          59,
          60,
          69
        ],
        [
          74,
          75,
          76
        ]
      ],
      grade: {
        nodes: 1407,
        depth: 21,
        forced: 11567,
        turns: 31,
        detour: 34,
        detourPairs: 6,
        vertical: 26,
        horizontal: 46,
        maxRun: 6,
        mixed: 5,
        wide: 7,
        tall: 6,
        interior: 13,
        greedyBest: 8,
        greedyFailures: 8
      },
      proofHash: "ac4ff05bc2d3f28896e9bfbf5a244ccb6975746d5b1d926e55cc3db6257bd922",
      stage: 3,
      id: "expert-v3-0003",
      packVersion: 3
    }
  ];

  // app:src\game\catalog-expansion.json
  var catalog_expansion_default = [
    {
      size: 5,
      endpoints: [
        [
          2,
          13
        ],
        [
          6,
          8
        ],
        [
          12,
          1
        ],
        [
          24,
          16
        ],
        [
          19,
          17
        ]
      ],
      solutionPaths: [
        [
          2,
          3,
          4,
          9,
          14,
          13
        ],
        [
          6,
          7,
          8
        ],
        [
          12,
          11,
          10,
          5,
          0,
          1
        ],
        [
          24,
          23,
          22,
          21,
          20,
          15,
          16
        ],
        [
          19,
          18,
          17
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 28,
        turns: 6,
        detour: 6,
        detourPairs: 3,
        vertical: 5,
        horizontal: 15,
        maxRun: 4,
        mixed: 2,
        wide: 5,
        tall: 2,
        interior: 6,
        greedyBest: 5,
        greedyFailures: 0,
        colors: 5,
        longPaths: 0,
        corePaths: 0,
        maxLength: 7
      },
      difficulty: "easy",
      stage: 7,
      id: "easy-v4-0007",
      packVersion: 4,
      proofHash: "73e9a67929d412255435a7fb446f4de8bad717e372454bf3c3d4ee0504016de6"
    },
    {
      size: 5,
      endpoints: [
        [
          24,
          21
        ],
        [
          18,
          7
        ],
        [
          19,
          12
        ],
        [
          10,
          20
        ],
        [
          8,
          5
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
          18,
          17,
          16,
          11,
          6,
          7
        ],
        [
          19,
          14,
          13,
          12
        ],
        [
          10,
          15,
          20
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
        forced: 31,
        turns: 6,
        detour: 6,
        detourPairs: 2,
        vertical: 7,
        horizontal: 13,
        maxRun: 4,
        mixed: 2,
        wide: 4,
        tall: 2,
        interior: 4,
        greedyBest: 5,
        greedyFailures: 2,
        colors: 5,
        longPaths: 0,
        corePaths: 0,
        maxLength: 8
      },
      difficulty: "easy",
      stage: 8,
      id: "easy-v4-0008",
      packVersion: 4,
      proofHash: "aa49754503b19bda694f1bcb19111a5f3f0752fa4b8aa166d672c96cfa713b2f"
    },
    {
      size: 5,
      endpoints: [
        [
          24,
          22
        ],
        [
          11,
          18
        ],
        [
          7,
          19
        ],
        [
          21,
          10
        ],
        [
          8,
          6
        ]
      ],
      solutionPaths: [
        [
          24,
          23,
          22
        ],
        [
          11,
          16,
          17,
          18
        ],
        [
          7,
          12,
          13,
          14,
          19
        ],
        [
          21,
          20,
          15,
          10
        ],
        [
          8,
          9,
          4,
          3,
          2,
          1,
          0,
          5,
          6
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 31,
        turns: 8,
        detour: 6,
        detourPairs: 1,
        vertical: 7,
        horizontal: 13,
        maxRun: 4,
        mixed: 2,
        wide: 4,
        tall: 2,
        interior: 5,
        greedyBest: 5,
        greedyFailures: 3,
        colors: 5,
        longPaths: 0,
        corePaths: 0,
        maxLength: 9
      },
      difficulty: "easy",
      stage: 9,
      id: "easy-v4-0009",
      packVersion: 4,
      proofHash: "95ba170d81dc8ab2f8d8e89af4cdc7fa42b8418ffacfebbce1856193454e37ee"
    },
    {
      size: 5,
      endpoints: [
        [
          22,
          20
        ],
        [
          11,
          14
        ],
        [
          13,
          6
        ],
        [
          15,
          1
        ],
        [
          4,
          2
        ]
      ],
      solutionPaths: [
        [
          22,
          21,
          20
        ],
        [
          11,
          16,
          17,
          18,
          23,
          24,
          19,
          14
        ],
        [
          13,
          12,
          7,
          6
        ],
        [
          15,
          10,
          5,
          0,
          1
        ],
        [
          4,
          9,
          8,
          3,
          2
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 30,
        turns: 10,
        detour: 6,
        detourPairs: 2,
        vertical: 10,
        horizontal: 10,
        maxRun: 3,
        mixed: 2,
        wide: 4,
        tall: 2,
        interior: 3,
        greedyBest: 5,
        greedyFailures: 2,
        colors: 5,
        longPaths: 0,
        corePaths: 0,
        maxLength: 8
      },
      difficulty: "easy",
      stage: 10,
      id: "easy-v4-0010",
      packVersion: 4,
      proofHash: "93693db707cf2ff052911641edc9d3837398077616d156d7c6e94aea76a14693"
    },
    {
      size: 5,
      endpoints: [
        [
          24,
          22
        ],
        [
          14,
          11
        ],
        [
          13,
          3
        ],
        [
          21,
          6
        ],
        [
          0,
          2
        ]
      ],
      solutionPaths: [
        [
          24,
          23,
          22
        ],
        [
          14,
          19,
          18,
          17,
          16,
          11
        ],
        [
          13,
          12,
          7,
          8,
          9,
          4,
          3
        ],
        [
          21,
          20,
          15,
          10,
          5,
          6
        ],
        [
          0,
          1,
          2
        ]
      ],
      grade: {
        nodes: 3,
        depth: 1,
        forced: 36,
        turns: 8,
        detour: 8,
        detourPairs: 3,
        vertical: 7,
        horizontal: 13,
        maxRun: 3,
        mixed: 3,
        wide: 4,
        tall: 2,
        interior: 3,
        greedyBest: 5,
        greedyFailures: 3,
        colors: 5,
        longPaths: 0,
        corePaths: 0,
        maxLength: 7
      },
      difficulty: "easy",
      stage: 11,
      id: "easy-v4-0011",
      packVersion: 4,
      proofHash: "22753415d8cf9161b16c3d039202eeba3175b9e33c594cafbef48b2290e48455"
    },
    {
      size: 6,
      endpoints: [
        [
          12,
          28
        ],
        [
          27,
          25
        ],
        [
          22,
          20
        ],
        [
          35,
          23
        ],
        [
          7,
          10
        ],
        [
          19,
          6
        ]
      ],
      solutionPaths: [
        [
          12,
          18,
          24,
          30,
          31,
          32,
          33,
          34,
          28
        ],
        [
          27,
          26,
          25
        ],
        [
          22,
          21,
          20
        ],
        [
          35,
          29,
          23
        ],
        [
          7,
          8,
          9,
          10
        ],
        [
          19,
          13,
          14,
          15,
          16,
          17,
          11,
          5,
          4,
          3,
          2,
          1,
          0,
          6
        ]
      ],
      grade: {
        nodes: 5,
        depth: 2,
        forced: 59,
        turns: 6,
        detour: 12,
        detourPairs: 2,
        vertical: 10,
        horizontal: 20,
        maxRun: 5,
        mixed: 2,
        wide: 5,
        tall: 3,
        interior: 8,
        greedyBest: 6,
        greedyFailures: 4,
        colors: 6,
        longPaths: 1,
        corePaths: 2,
        maxLength: 14
      },
      difficulty: "normal",
      stage: 7,
      id: "normal-v4-0007",
      packVersion: 4,
      proofHash: "83ec2badc8565669a438ab2b854221019450c855b50649f0c7d3714ad41fdc58"
    },
    {
      size: 6,
      endpoints: [
        [
          30,
          12
        ],
        [
          27,
          1
        ],
        [
          23,
          20
        ],
        [
          33,
          31
        ],
        [
          8,
          10
        ],
        [
          0,
          7
        ]
      ],
      solutionPaths: [
        [
          30,
          24,
          18,
          12
        ],
        [
          27,
          26,
          25,
          19,
          13,
          14,
          15,
          16,
          17,
          11,
          5,
          4,
          3,
          2,
          1
        ],
        [
          23,
          29,
          35,
          34,
          28,
          22,
          21,
          20
        ],
        [
          33,
          32,
          31
        ],
        [
          8,
          9,
          10
        ],
        [
          0,
          6,
          7
        ]
      ],
      grade: {
        nodes: 13,
        depth: 5,
        forced: 115,
        turns: 8,
        detour: 12,
        detourPairs: 2,
        vertical: 12,
        horizontal: 18,
        maxRun: 4,
        mixed: 2,
        wide: 4,
        tall: 3,
        interior: 5,
        greedyBest: 6,
        greedyFailures: 4,
        colors: 6,
        longPaths: 1,
        corePaths: 2,
        maxLength: 15
      },
      difficulty: "normal",
      stage: 8,
      id: "normal-v4-0008",
      packVersion: 4,
      proofHash: "c994238cdf7aed2bd6ba5de0a80ab2cddf110d03620555a4d98949048eb53520"
    },
    {
      size: 6,
      endpoints: [
        [
          12,
          30
        ],
        [
          27,
          15
        ],
        [
          28,
          20
        ],
        [
          31,
          33
        ],
        [
          10,
          8
        ],
        [
          7,
          16
        ]
      ],
      solutionPaths: [
        [
          12,
          18,
          24,
          30
        ],
        [
          27,
          26,
          25,
          19,
          13,
          14,
          15
        ],
        [
          28,
          34,
          35,
          29,
          23,
          22,
          21,
          20
        ],
        [
          31,
          32,
          33
        ],
        [
          10,
          9,
          8
        ],
        [
          7,
          6,
          0,
          1,
          2,
          3,
          4,
          5,
          11,
          17,
          16
        ]
      ],
      grade: {
        nodes: 15,
        depth: 6,
        forced: 103,
        turns: 9,
        detour: 14,
        detourPairs: 3,
        vertical: 11,
        horizontal: 19,
        maxRun: 5,
        mixed: 3,
        wide: 5,
        tall: 4,
        interior: 8,
        greedyBest: 6,
        greedyFailures: 4,
        colors: 6,
        longPaths: 1,
        corePaths: 2,
        maxLength: 11
      },
      difficulty: "normal",
      stage: 9,
      id: "normal-v4-0009",
      packVersion: 4,
      proofHash: "21e29256e23efb40329d75026be2393c292aef20ec2f53bc2e22bcf45df6cde9"
    },
    {
      size: 6,
      endpoints: [
        [
          28,
          24
        ],
        [
          27,
          25
        ],
        [
          20,
          22
        ],
        [
          35,
          23
        ],
        [
          14,
          10
        ],
        [
          2,
          15
        ]
      ],
      solutionPaths: [
        [
          28,
          34,
          33,
          32,
          31,
          30,
          24
        ],
        [
          27,
          26,
          25
        ],
        [
          20,
          21,
          22
        ],
        [
          35,
          29,
          23
        ],
        [
          14,
          13,
          19,
          18,
          12,
          6,
          0,
          1,
          7,
          8,
          9,
          10
        ],
        [
          2,
          3,
          4,
          5,
          11,
          17,
          16,
          15
        ]
      ],
      grade: {
        nodes: 13,
        depth: 3,
        forced: 88,
        turns: 10,
        detour: 14,
        detourPairs: 3,
        vertical: 11,
        horizontal: 19,
        maxRun: 4,
        mixed: 3,
        wide: 5,
        tall: 3,
        interior: 8,
        greedyBest: 6,
        greedyFailures: 4,
        colors: 6,
        longPaths: 1,
        corePaths: 1,
        maxLength: 12
      },
      difficulty: "normal",
      stage: 10,
      id: "normal-v4-0010",
      packVersion: 4,
      proofHash: "2023ef021ee19d306f652c54ec391bfa80af979a5ae4d8bf2e95e23806b5cae0"
    },
    {
      size: 6,
      endpoints: [
        [
          30,
          12
        ],
        [
          27,
          15
        ],
        [
          20,
          23
        ],
        [
          31,
          33
        ],
        [
          10,
          8
        ],
        [
          0,
          16
        ]
      ],
      solutionPaths: [
        [
          30,
          24,
          18,
          12
        ],
        [
          27,
          26,
          25,
          19,
          13,
          14,
          15
        ],
        [
          20,
          21,
          22,
          28,
          34,
          35,
          29,
          23
        ],
        [
          31,
          32,
          33
        ],
        [
          10,
          9,
          8
        ],
        [
          0,
          6,
          7,
          1,
          2,
          3,
          4,
          5,
          11,
          17,
          16
        ]
      ],
      grade: {
        nodes: 15,
        depth: 4,
        forced: 120,
        turns: 10,
        detour: 12,
        detourPairs: 3,
        vertical: 13,
        horizontal: 17,
        maxRun: 4,
        mixed: 3,
        wide: 5,
        tall: 4,
        interior: 6,
        greedyBest: 6,
        greedyFailures: 4,
        colors: 6,
        longPaths: 1,
        corePaths: 2,
        maxLength: 11
      },
      difficulty: "normal",
      stage: 11,
      id: "normal-v4-0011",
      packVersion: 4,
      proofHash: "f055cfb3f36dbc9deffdcabaf1150f5d8eb58fbca24f431c4815850792f1850b"
    },
    {
      size: 7,
      endpoints: [
        [
          9,
          1
        ],
        [
          36,
          15
        ],
        [
          19,
          10
        ],
        [
          24,
          2
        ],
        [
          46,
          31
        ],
        [
          40,
          43
        ],
        [
          42,
          28
        ]
      ],
      solutionPaths: [
        [
          9,
          8,
          7,
          0,
          1
        ],
        [
          36,
          37,
          30,
          29,
          22,
          21,
          14,
          15
        ],
        [
          19,
          12,
          11,
          10
        ],
        [
          24,
          23,
          16,
          17,
          18,
          25,
          26,
          27,
          20,
          13,
          6,
          5,
          4,
          3,
          2
        ],
        [
          46,
          47,
          48,
          41,
          34,
          33,
          32,
          31
        ],
        [
          40,
          39,
          38,
          45,
          44,
          43
        ],
        [
          42,
          35,
          28
        ]
      ],
      grade: {
        nodes: 23,
        depth: 9,
        forced: 188,
        turns: 19,
        detour: 20,
        detourPairs: 4,
        vertical: 15,
        horizontal: 27,
        maxRun: 4,
        mixed: 3,
        wide: 6,
        tall: 4,
        interior: 8,
        greedyBest: 7,
        greedyFailures: 6,
        colors: 7,
        longPaths: 1,
        corePaths: 2,
        maxLength: 15
      },
      difficulty: "hard",
      stage: 7,
      id: "hard-v4-0007",
      packVersion: 4,
      proofHash: "bf6a7cbbfb36cfdc82363b4668d83a2c1f85bcb26bc7849dca681f1e952c826d"
    },
    {
      size: 7,
      endpoints: [
        [
          1,
          11
        ],
        [
          36,
          15
        ],
        [
          17,
          12
        ],
        [
          2,
          16
        ],
        [
          31,
          46
        ],
        [
          40,
          43
        ],
        [
          28,
          42
        ]
      ],
      solutionPaths: [
        [
          1,
          0,
          7,
          8,
          9,
          10,
          11
        ],
        [
          36,
          37,
          30,
          29,
          22,
          21,
          14,
          15
        ],
        [
          17,
          18,
          19,
          12
        ],
        [
          2,
          3,
          4,
          5,
          6,
          13,
          20,
          27,
          26,
          25,
          24,
          23,
          16
        ],
        [
          31,
          32,
          33,
          34,
          41,
          48,
          47,
          46
        ],
        [
          40,
          39,
          38,
          45,
          44,
          43
        ],
        [
          28,
          35,
          42
        ]
      ],
      grade: {
        nodes: 29,
        depth: 9,
        forced: 199,
        turns: 16,
        detour: 20,
        detourPairs: 4,
        vertical: 14,
        horizontal: 28,
        maxRun: 4,
        mixed: 3,
        wide: 6,
        tall: 4,
        interior: 8,
        greedyBest: 7,
        greedyFailures: 7,
        colors: 7,
        longPaths: 1,
        corePaths: 3,
        maxLength: 13
      },
      difficulty: "hard",
      stage: 8,
      id: "hard-v4-0008",
      packVersion: 4,
      proofHash: "9bc58337b7962c6da90736fe6eca95ea6cd9a0d561d08009d04495afb301e8b2"
    },
    {
      size: 7,
      endpoints: [
        [
          4,
          8
        ],
        [
          36,
          15
        ],
        [
          12,
          17
        ],
        [
          5,
          11
        ],
        [
          31,
          45
        ],
        [
          38,
          40
        ],
        [
          28,
          44
        ]
      ],
      solutionPaths: [
        [
          4,
          3,
          2,
          1,
          0,
          7,
          8
        ],
        [
          36,
          37,
          30,
          29,
          22,
          21,
          14,
          15
        ],
        [
          12,
          19,
          18,
          17
        ],
        [
          5,
          6,
          13,
          20,
          27,
          26,
          25,
          24,
          23,
          16,
          9,
          10,
          11
        ],
        [
          31,
          32,
          33,
          34,
          41,
          48,
          47,
          46,
          45
        ],
        [
          38,
          39,
          40
        ],
        [
          28,
          35,
          42,
          43,
          44
        ]
      ],
      grade: {
        nodes: 25,
        depth: 10,
        forced: 214,
        turns: 16,
        detour: 22,
        detourPairs: 4,
        vertical: 14,
        horizontal: 28,
        maxRun: 4,
        mixed: 4,
        wide: 7,
        tall: 4,
        interior: 9,
        greedyBest: 7,
        greedyFailures: 7,
        colors: 7,
        longPaths: 1,
        corePaths: 3,
        maxLength: 13
      },
      difficulty: "hard",
      stage: 9,
      id: "hard-v4-0009",
      packVersion: 4,
      proofHash: "6c6e4a5c1d61e6664b4b3761cc4dbba6227b48f0bdade14d7f3cc9b95081dd3f"
    },
    {
      size: 7,
      endpoints: [
        [
          8,
          4
        ],
        [
          22,
          36
        ],
        [
          12,
          17
        ],
        [
          11,
          5
        ],
        [
          31,
          46
        ],
        [
          40,
          45
        ],
        [
          44,
          15
        ]
      ],
      solutionPaths: [
        [
          8,
          7,
          0,
          1,
          2,
          3,
          4
        ],
        [
          22,
          29,
          30,
          37,
          36
        ],
        [
          12,
          19,
          18,
          17
        ],
        [
          11,
          10,
          9,
          16,
          23,
          24,
          25,
          26,
          27,
          20,
          13,
          6,
          5
        ],
        [
          31,
          32,
          33,
          34,
          41,
          48,
          47,
          46
        ],
        [
          40,
          39,
          38,
          45
        ],
        [
          44,
          43,
          42,
          35,
          28,
          21,
          14,
          15
        ]
      ],
      grade: {
        nodes: 25,
        depth: 10,
        forced: 213,
        turns: 15,
        detour: 20,
        detourPairs: 5,
        vertical: 16,
        horizontal: 26,
        maxRun: 4,
        mixed: 4,
        wide: 6,
        tall: 4,
        interior: 9,
        greedyBest: 6,
        greedyFailures: 8,
        colors: 7,
        longPaths: 1,
        corePaths: 3,
        maxLength: 13
      },
      difficulty: "hard",
      stage: 10,
      id: "hard-v4-0010",
      packVersion: 4,
      proofHash: "b9b09474df838f1ddb9f10e19731245b427ffac2d27f04473e6b22e8ba1dac3f"
    },
    {
      size: 8,
      endpoints: [
        [
          0,
          26
        ],
        [
          10,
          39
        ],
        [
          21,
          15
        ],
        [
          38,
          27
        ],
        [
          37,
          35
        ],
        [
          57,
          60
        ],
        [
          50,
          53
        ],
        [
          63,
          47
        ]
      ],
      solutionPaths: [
        [
          0,
          8,
          16,
          24,
          25,
          26
        ],
        [
          10,
          11,
          12,
          13,
          14,
          22,
          23,
          31,
          39
        ],
        [
          21,
          20,
          19,
          18,
          17,
          9,
          1,
          2,
          3,
          4,
          5,
          6,
          7,
          15
        ],
        [
          38,
          30,
          29,
          28,
          27
        ],
        [
          37,
          36,
          35
        ],
        [
          57,
          56,
          48,
          49,
          41,
          40,
          32,
          33,
          34,
          42,
          43,
          44,
          45,
          46,
          54,
          62,
          61,
          60
        ],
        [
          50,
          58,
          59,
          51,
          52,
          53
        ],
        [
          63,
          55,
          47
        ]
      ],
      grade: {
        nodes: 27,
        depth: 5,
        forced: 284,
        turns: 21,
        detour: 26,
        detourPairs: 3,
        vertical: 20,
        horizontal: 36,
        maxRun: 6,
        mixed: 5,
        wide: 7,
        tall: 5,
        interior: 9,
        greedyBest: 7,
        greedyFailures: 8,
        colors: 8,
        longPaths: 2,
        corePaths: 4,
        maxLength: 18
      },
      difficulty: "hard",
      stage: 11,
      id: "hard-v4-0011",
      packVersion: 4,
      proofHash: "8987d27704e660651cd956c563f4c5f47c351f348ba147e37b983ccca00bc056"
    },
    {
      size: 8,
      endpoints: [
        [
          5,
          3
        ],
        [
          32,
          34
        ],
        [
          9,
          20
        ],
        [
          21,
          25
        ],
        [
          49,
          33
        ],
        [
          45,
          58
        ],
        [
          52,
          31
        ],
        [
          55,
          60
        ]
      ],
      solutionPaths: [
        [
          5,
          4,
          3
        ],
        [
          32,
          24,
          16,
          8,
          0,
          1,
          2,
          10,
          11,
          12,
          13,
          14,
          6,
          7,
          15,
          23,
          22,
          30,
          38,
          37,
          36,
          35,
          34
        ],
        [
          9,
          17,
          18,
          19,
          20
        ],
        [
          21,
          29,
          28,
          27,
          26,
          25
        ],
        [
          49,
          57,
          56,
          48,
          40,
          41,
          33
        ],
        [
          45,
          44,
          43,
          42,
          50,
          51,
          59,
          58
        ],
        [
          52,
          53,
          54,
          46,
          47,
          39,
          31
        ],
        [
          55,
          63,
          62,
          61,
          60
        ]
      ],
      grade: {
        nodes: 153,
        depth: 15,
        forced: 1225,
        turns: 23,
        detour: 26,
        detourPairs: 3,
        vertical: 22,
        horizontal: 34,
        maxRun: 4,
        mixed: 4,
        wide: 7,
        tall: 4,
        interior: 9,
        greedyBest: 7,
        greedyFailures: 8,
        colors: 8,
        longPaths: 1,
        corePaths: 4,
        maxLength: 23
      },
      difficulty: "hard",
      stage: 12,
      id: "hard-v4-0012",
      packVersion: 4,
      proofHash: "8201458e517ae0c724f032fd6b442ddfd6bf6c595dd5c38af59a9522770aba65"
    },
    {
      size: 8,
      endpoints: [
        [
          5,
          3
        ],
        [
          32,
          34
        ],
        [
          9,
          20
        ],
        [
          25,
          21
        ],
        [
          33,
          49
        ],
        [
          51,
          45
        ],
        [
          46,
          52
        ],
        [
          60,
          31
        ]
      ],
      solutionPaths: [
        [
          5,
          4,
          3
        ],
        [
          32,
          24,
          16,
          8,
          0,
          1,
          2,
          10,
          11,
          12,
          13,
          14,
          6,
          7,
          15,
          23,
          22,
          30,
          38,
          37,
          36,
          35,
          34
        ],
        [
          9,
          17,
          18,
          19,
          20
        ],
        [
          25,
          26,
          27,
          28,
          29,
          21
        ],
        [
          33,
          41,
          40,
          48,
          56,
          57,
          49
        ],
        [
          51,
          59,
          58,
          50,
          42,
          43,
          44,
          45
        ],
        [
          46,
          54,
          53,
          52
        ],
        [
          60,
          61,
          62,
          63,
          55,
          47,
          39,
          31
        ]
      ],
      grade: {
        nodes: 237,
        depth: 20,
        forced: 1881,
        turns: 20,
        detour: 28,
        detourPairs: 3,
        vertical: 24,
        horizontal: 32,
        maxRun: 4,
        mixed: 4,
        wide: 7,
        tall: 4,
        interior: 11,
        greedyBest: 8,
        greedyFailures: 7,
        colors: 8,
        longPaths: 1,
        corePaths: 4,
        maxLength: 23
      },
      difficulty: "hard",
      stage: 13,
      id: "hard-v4-0013",
      packVersion: 4,
      proofHash: "722c650aebbc90e3ef9f20ef627d21b8fa5823dea7008b9c93c8eb8cf76cab79"
    },
    {
      size: 8,
      endpoints: [
        [
          5,
          3
        ],
        [
          32,
          34
        ],
        [
          9,
          20
        ],
        [
          21,
          25
        ],
        [
          49,
          33
        ],
        [
          45,
          58
        ],
        [
          52,
          46
        ],
        [
          31,
          51
        ]
      ],
      solutionPaths: [
        [
          5,
          4,
          3
        ],
        [
          32,
          24,
          16,
          8,
          0,
          1,
          2,
          10,
          11,
          12,
          13,
          14,
          6,
          7,
          15,
          23,
          22,
          30,
          38,
          37,
          36,
          35,
          34
        ],
        [
          9,
          17,
          18,
          19,
          20
        ],
        [
          21,
          29,
          28,
          27,
          26,
          25
        ],
        [
          49,
          57,
          56,
          48,
          40,
          41,
          33
        ],
        [
          45,
          44,
          43,
          42,
          50,
          58
        ],
        [
          52,
          53,
          54,
          46
        ],
        [
          31,
          39,
          47,
          55,
          63,
          62,
          61,
          60,
          59,
          51
        ]
      ],
      grade: {
        nodes: 177,
        depth: 15,
        forced: 1294,
        turns: 19,
        detour: 26,
        detourPairs: 3,
        vertical: 24,
        horizontal: 32,
        maxRun: 4,
        mixed: 4,
        wide: 7,
        tall: 4,
        interior: 11,
        greedyBest: 7,
        greedyFailures: 8,
        colors: 8,
        longPaths: 2,
        corePaths: 4,
        maxLength: 23
      },
      difficulty: "hard",
      stage: 14,
      id: "hard-v4-0014",
      packVersion: 4,
      proofHash: "41683e1f4bd800613704583587003d814064a68a4e73323bb53eeee9ab2187b4"
    },
    {
      size: 9,
      endpoints: [
        [
          24,
          34
        ],
        [
          67,
          70
        ],
        [
          2,
          20
        ],
        [
          61,
          47
        ],
        [
          57,
          39
        ],
        [
          16,
          37
        ],
        [
          54,
          66
        ],
        [
          69,
          59
        ],
        [
          76,
          74
        ]
      ],
      solutionPaths: [
        [
          24,
          25,
          34
        ],
        [
          67,
          68,
          77,
          78,
          79,
          80,
          71,
          70
        ],
        [
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          17,
          26,
          35,
          44,
          43,
          42,
          33,
          32,
          23,
          22,
          21,
          20
        ],
        [
          61,
          62,
          53,
          52,
          51,
          50,
          41,
          40,
          31,
          30,
          29,
          38,
          47
        ],
        [
          57,
          58,
          49,
          48,
          39
        ],
        [
          16,
          15,
          14,
          13,
          12,
          11,
          10,
          1,
          0,
          9,
          18,
          19,
          28,
          27,
          36,
          45,
          46,
          37
        ],
        [
          54,
          63,
          72,
          73,
          64,
          55,
          56,
          65,
          66
        ],
        [
          69,
          60,
          59
        ],
        [
          76,
          75,
          74
        ]
      ],
      grade: {
        nodes: 1995,
        depth: 25,
        forced: 12311,
        turns: 36,
        detour: 40,
        detourPairs: 6,
        vertical: 29,
        horizontal: 43,
        maxRun: 6,
        mixed: 6,
        wide: 6,
        tall: 5,
        interior: 14,
        greedyBest: 8,
        greedyFailures: 8,
        colors: 9,
        longPaths: 3,
        corePaths: 4,
        maxLength: 19
      },
      difficulty: "expert",
      stage: 4,
      id: "expert-v4-0004",
      packVersion: 4,
      proofHash: "fb2722f49684778e6a98c79e5333a5f1130a105bb24f18dfd0a63714bd04a88d"
    },
    {
      size: 9,
      endpoints: [
        [
          2,
          9
        ],
        [
          13,
          16
        ],
        [
          34,
          32
        ],
        [
          48,
          68
        ],
        [
          62,
          23
        ],
        [
          77,
          74
        ],
        [
          46,
          49
        ],
        [
          61,
          59
        ],
        [
          24,
          19
        ]
      ],
      solutionPaths: [
        [
          2,
          11,
          10,
          1,
          0,
          9
        ],
        [
          13,
          14,
          15,
          16
        ],
        [
          34,
          35,
          44,
          43,
          42,
          33,
          32
        ],
        [
          48,
          47,
          38,
          37,
          36,
          45,
          54,
          63,
          72,
          73,
          64,
          65,
          66,
          67,
          68
        ],
        [
          62,
          53,
          52,
          51,
          50,
          41,
          40,
          39,
          30,
          31,
          22,
          23
        ],
        [
          77,
          76,
          75,
          74
        ],
        [
          46,
          55,
          56,
          57,
          58,
          49
        ],
        [
          61,
          70,
          71,
          80,
          79,
          78,
          69,
          60,
          59
        ],
        [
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
          12,
          21,
          20,
          29,
          28,
          27,
          18,
          19
        ]
      ],
      grade: {
        nodes: 609,
        depth: 16,
        forced: 3873,
        turns: 36,
        detour: 40,
        detourPairs: 7,
        vertical: 27,
        horizontal: 45,
        maxRun: 5,
        mixed: 7,
        wide: 9,
        tall: 4,
        interior: 13,
        greedyBest: 8,
        greedyFailures: 8,
        colors: 9,
        longPaths: 3,
        corePaths: 6,
        maxLength: 18
      },
      difficulty: "expert",
      stage: 5,
      id: "expert-v4-0005",
      packVersion: 4,
      proofHash: "ef8e74e3bef9d4384afb4867bc005f6cf96a90a801e748988a5b65d18d0f7a90"
    },
    {
      size: 9,
      endpoints: [
        [
          20,
          34
        ],
        [
          37,
          67
        ],
        [
          2,
          6
        ],
        [
          31,
          49
        ],
        [
          61,
          39
        ],
        [
          57,
          70
        ],
        [
          76,
          74
        ],
        [
          32,
          64
        ]
      ],
      solutionPaths: [
        [
          20,
          21,
          22,
          23,
          24,
          25,
          34
        ],
        [
          37,
          46,
          55,
          56,
          65,
          66,
          67
        ],
        [
          2,
          3,
          4,
          5,
          6
        ],
        [
          31,
          30,
          29,
          38,
          47,
          48,
          49
        ],
        [
          61,
          62,
          53,
          52,
          51,
          50,
          41,
          40,
          39
        ],
        [
          57,
          58,
          59,
          60,
          69,
          68,
          77,
          78,
          79,
          80,
          71,
          70
        ],
        [
          76,
          75,
          74
        ],
        [
          32,
          33,
          42,
          43,
          44,
          35,
          26,
          17,
          8,
          7,
          16,
          15,
          14,
          13,
          12,
          11,
          10,
          1,
          0,
          9,
          18,
          19,
          28,
          27,
          36,
          45,
          54,
          63,
          72,
          73,
          64
        ]
      ],
      grade: {
        nodes: 3399,
        depth: 25,
        forced: 24781,
        turns: 31,
        detour: 34,
        detourPairs: 4,
        vertical: 27,
        horizontal: 46,
        maxRun: 6,
        mixed: 5,
        wide: 8,
        tall: 5,
        interior: 12,
        greedyBest: 7,
        greedyFailures: 8,
        colors: 8,
        longPaths: 2,
        corePaths: 5,
        maxLength: 31
      },
      difficulty: "expert",
      stage: 6,
      id: "expert-v4-0006",
      packVersion: 4,
      proofHash: "111761b04fe2d5ca933625736720e52d3e9271fa4aac5ca7836d5528ee73c033"
    },
    {
      size: 9,
      endpoints: [
        [
          34,
          24
        ],
        [
          70,
          37
        ],
        [
          2,
          20
        ],
        [
          31,
          49
        ],
        [
          61,
          39
        ],
        [
          69,
          57
        ],
        [
          74,
          76
        ],
        [
          16,
          64
        ]
      ],
      solutionPaths: [
        [
          34,
          25,
          24
        ],
        [
          70,
          71,
          80,
          79,
          78,
          77,
          68,
          67,
          66,
          65,
          56,
          55,
          46,
          37
        ],
        [
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          17,
          26,
          35,
          44,
          43,
          42,
          33,
          32,
          23,
          22,
          21,
          20
        ],
        [
          31,
          30,
          29,
          38,
          47,
          48,
          49
        ],
        [
          61,
          62,
          53,
          52,
          51,
          50,
          41,
          40,
          39
        ],
        [
          69,
          60,
          59,
          58,
          57
        ],
        [
          74,
          75,
          76
        ],
        [
          16,
          15,
          14,
          13,
          12,
          11,
          10,
          1,
          0,
          9,
          18,
          19,
          28,
          27,
          36,
          45,
          54,
          63,
          72,
          73,
          64
        ]
      ],
      grade: {
        nodes: 5461,
        depth: 25,
        forced: 44740,
        turns: 30,
        detour: 34,
        detourPairs: 5,
        vertical: 27,
        horizontal: 46,
        maxRun: 6,
        mixed: 5,
        wide: 7,
        tall: 5,
        interior: 13,
        greedyBest: 7,
        greedyFailures: 8,
        colors: 8,
        longPaths: 3,
        corePaths: 4,
        maxLength: 21
      },
      difficulty: "expert",
      stage: 7,
      id: "expert-v4-0007",
      packVersion: 4,
      proofHash: "9da23d81ae5b9c4a7c4544d39ce552aa1dc18eebebc0ccf792942512e9dc92dc"
    },
    {
      size: 9,
      endpoints: [
        [
          34,
          24
        ],
        [
          2,
          20
        ],
        [
          49,
          31
        ],
        [
          39,
          70
        ],
        [
          37,
          16
        ],
        [
          57,
          69
        ],
        [
          74,
          76
        ],
        [
          71,
          54
        ]
      ],
      solutionPaths: [
        [
          34,
          25,
          24
        ],
        [
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          17,
          26,
          35,
          44,
          43,
          42,
          33,
          32,
          23,
          22,
          21,
          20
        ],
        [
          49,
          48,
          47,
          38,
          29,
          30,
          31
        ],
        [
          39,
          40,
          41,
          50,
          51,
          52,
          53,
          62,
          61,
          70
        ],
        [
          37,
          46,
          45,
          36,
          27,
          28,
          19,
          18,
          9,
          0,
          1,
          10,
          11,
          12,
          13,
          14,
          15,
          16
        ],
        [
          57,
          58,
          59,
          60,
          69
        ],
        [
          74,
          75,
          76
        ],
        [
          71,
          80,
          79,
          78,
          77,
          68,
          67,
          66,
          65,
          56,
          55,
          64,
          73,
          72,
          63,
          54
        ]
      ],
      grade: {
        nodes: 1613,
        depth: 21,
        forced: 12855,
        turns: 32,
        detour: 36,
        detourPairs: 5,
        vertical: 27,
        horizontal: 46,
        maxRun: 6,
        mixed: 5,
        wide: 7,
        tall: 5,
        interior: 11,
        greedyBest: 7,
        greedyFailures: 8,
        colors: 8,
        longPaths: 4,
        corePaths: 4,
        maxLength: 19
      },
      difficulty: "expert",
      stage: 8,
      id: "expert-v4-0008",
      packVersion: 4,
      proofHash: "dac12b91f756cdd77515ae26143bb688151d43849cceb3fbcdb8f1aa68cd32a9"
    },
    {
      size: 9,
      endpoints: [
        [
          24,
          34
        ],
        [
          67,
          37
        ],
        [
          2,
          20
        ],
        [
          49,
          31
        ],
        [
          61,
          39
        ],
        [
          57,
          70
        ],
        [
          74,
          76
        ],
        [
          64,
          16
        ]
      ],
      solutionPaths: [
        [
          24,
          25,
          34
        ],
        [
          67,
          66,
          65,
          56,
          55,
          46,
          37
        ],
        [
          2,
          3,
          4,
          5,
          6,
          7,
          8,
          17,
          26,
          35,
          44,
          43,
          42,
          33,
          32,
          23,
          22,
          21,
          20
        ],
        [
          49,
          48,
          47,
          38,
          29,
          30,
          31
        ],
        [
          61,
          62,
          53,
          52,
          51,
          50,
          41,
          40,
          39
        ],
        [
          57,
          58,
          59,
          60,
          69,
          68,
          77,
          78,
          79,
          80,
          71,
          70
        ],
        [
          74,
          75,
          76
        ],
        [
          64,
          73,
          72,
          63,
          54,
          45,
          36,
          27,
          28,
          19,
          18,
          9,
          0,
          1,
          10,
          11,
          12,
          13,
          14,
          15,
          16
        ]
      ],
      grade: {
        nodes: 6247,
        depth: 25,
        forced: 55543,
        turns: 31,
        detour: 36,
        detourPairs: 5,
        vertical: 27,
        horizontal: 46,
        maxRun: 6,
        mixed: 6,
        wide: 7,
        tall: 6,
        interior: 13,
        greedyBest: 7,
        greedyFailures: 8,
        colors: 8,
        longPaths: 3,
        corePaths: 4,
        maxLength: 21
      },
      difficulty: "expert",
      stage: 9,
      id: "expert-v4-0009",
      packVersion: 4,
      proofHash: "bf264e2cd8edd5fd0176956bdb322b28f7e44b8e0254c66d6718f29d33372e7e"
    },
    {
      size: 9,
      endpoints: [
        [
          24,
          34
        ],
        [
          66,
          70
        ],
        [
          20,
          2
        ],
        [
          31,
          49
        ],
        [
          39,
          61
        ],
        [
          69,
          57
        ],
        [
          76,
          74
        ],
        [
          16,
          37
        ]
      ],
      solutionPaths: [
        [
          24,
          25,
          34
        ],
        [
          66,
          67,
          68,
          77,
          78,
          79,
          80,
          71,
          70
        ],
        [
          20,
          21,
          22,
          23,
          32,
          33,
          42,
          43,
          44,
          35,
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
          31,
          30,
          29,
          38,
          47,
          48,
          49
        ],
        [
          39,
          40,
          41,
          50,
          51,
          52,
          53,
          62,
          61
        ],
        [
          69,
          60,
          59,
          58,
          57
        ],
        [
          76,
          75,
          74
        ],
        [
          16,
          15,
          14,
          13,
          12,
          11,
          10,
          1,
          0,
          9,
          18,
          19,
          28,
          27,
          36,
          45,
          54,
          63,
          72,
          73,
          64,
          65,
          56,
          55,
          46,
          37
        ]
      ],
      grade: {
        nodes: 7693,
        depth: 27,
        forced: 55044,
        turns: 31,
        detour: 42,
        detourPairs: 5,
        vertical: 27,
        horizontal: 46,
        maxRun: 6,
        mixed: 5,
        wide: 7,
        tall: 4,
        interior: 13,
        greedyBest: 7,
        greedyFailures: 8,
        colors: 8,
        longPaths: 2,
        corePaths: 4,
        maxLength: 26
      },
      difficulty: "expert",
      stage: 10,
      id: "expert-v4-0010",
      packVersion: 4,
      proofHash: "298489c8f41175bc9571a2f9d39e6813c7421971b4a0515f7926e5b578a48c1f"
    }
  ];

  // app:src\game-kit\calendar.mjs
  var DAY = 864e5;
  function localDay(date = /* @__PURE__ */ new Date()) {
    if (!(date instanceof Date) || !Number.isFinite(+date)) throw new RangeError("Invalid date");
    return [String(date.getFullYear()).padStart(4, "0"), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
  }
  function dayIndex(key) {
    if (typeof key !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(key)) throw new RangeError("Invalid day");
    const d = /* @__PURE__ */ new Date(key + "T00:00:00Z");
    if (!Number.isFinite(+d) || d.toISOString().slice(0, 10) !== key) throw new RangeError("Invalid day");
    return +d / DAY;
  }
  function shiftDay(key, delta) {
    if (!Number.isSafeInteger(delta)) throw new RangeError("Invalid day offset");
    const result2 = new Date((dayIndex(key) + delta) * DAY).toISOString();
    if (!/^\d{4}-/.test(result2)) throw new RangeError("Invalid result");
    return result2.slice(0, 10);
  }
  function consecutiveDays(today, isCleared) {
    let cursor = isCleared(today) ? today : shiftDay(today, -1), count = 0;
    while (isCleared(cursor)) {
      count++;
      cursor = shiftDay(cursor, -1);
    }
    return count;
  }

  // app:src\game\progress.mjs
  var catalog = [...catalog_v3_default, ...catalog_expansion_default];
  var puzzles = new Map(catalog.map((puzzle2) => [puzzle2.id, puzzle2]));
  var tiers = ["easy", "normal", "hard", "expert"];
  var themes = { neon: 0, pastel: 0, ocean: 50, galaxy: 200 };
  var DAILY_START = "2026-12-08";
  var dailyPool = catalog.filter((puzzle2) => puzzle2.packVersion === 3);
  var initialSettings = { theme: "neon", symbols: true, motion: true, sound: false, vibration: true, language: "ja" };
  function dayKey(date = /* @__PURE__ */ new Date()) {
    return localDay(date);
  }
  function dayIndex2(key) {
    try {
      return dayIndex(key);
    } catch {
      return NaN;
    }
  }
  function shiftDay2(key, days) {
    return shiftDay(key, days);
  }
  function dailyPuzzle(day) {
    const offset = dayIndex2(day) - dayIndex2(DAILY_START);
    return offset >= 0 ? dailyPool[offset % dailyPool.length] : void 0;
  }
  function dailyStats(store2, today, month = today.slice(0, 7)) {
    const streak = consecutiveDays(today, (key) => Boolean(store2.dailyRecords[key]?.onDay));
    const monthClears = Object.keys(store2.dailyRecords).filter((day) => day.startsWith(month)).length;
    return { streak, monthClears };
  }
  function createProgress() {
    return {
      version: 1,
      catalogVersion: 3,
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
    if (!record(store2) || store2.catalogVersion !== 3 || !nonnegative(store2.activeMs)) fail();
    for (const key of ["sessions", "clearedKeys", "bestStars", "xpEvents", "dailyRecords", "settings", "hintLedger", "tutorialState", "adState"]) {
      if (!record(store2[key])) fail();
    }
    if (store2.latestDay != null && !Number.isFinite(dayIndex2(store2.latestDay))) fail();
    const { settings, hintLedger } = store2;
    if (!Object.hasOwn(themes, settings.theme) || !["ja", "en"].includes(settings.language) || Object.keys(initialSettings).some((key) => typeof initialSettings[key] === "boolean" && typeof settings[key] !== "boolean") || typeof store2.tutorialState.done !== "boolean") fail();
    if (hintLedger.day !== null && !Number.isFinite(dayIndex2(hintLedger.day)) || !nonnegative(hintLedger.used) || hintLedger.used > 3) fail();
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
    const previous = catalog.find((item) => item.difficulty === puzzle2.difficulty && item.stage === puzzle2.stage - 1);
    return Boolean(previous && store2.clearedKeys[sessionKey(previous, "classic")]);
  }
  function nextClassic(puzzle2) {
    return catalog.find((item) => item.difficulty === puzzle2.difficulty && item.stage === puzzle2.stage + 1);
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
  var gameOverlay = createGameOverlay();
  var overlayMode = null;
  var nativeApp = Boolean(window.Capacitor?.isNativePlatform?.());
  if (!nativeApp) document.documentElement.classList.add("web-banner-preview", "native-ad-visible");
  var feedback = createFeedback({ toastNode: document.querySelector("#toast") });
  var storageKey = storageNamespace + ".progress.v3";
  var tutorial = {
    id: "tutorial",
    size: 3,
    endpoints: [[0, 2], [3, 8]],
    solutionPaths: [[0, 1, 2], [3, 6, 7, 4, 5, 8]]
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
    if (route === "play" && !overlayMode && !result && document.visibilityState === "visible" && startedAt === null) startedAt = performance.now();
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
      if (route === "play" && !result) board?.paint();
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
      if (route === "play" && !result) board?.paint();
    }
    if (startedAt === null || session?.mode === "tutorial") return;
    stopClock();
    save();
    startClock();
  }, 15e3);
  function button(action, label, classes = "", extra = "") {
    return '<button type="button" class="' + classes + '" data-action="' + action + '" ' + extra + ">" + label + "</button>";
  }
  var back = (destination) => button(destination, '<span class="button-glyph" aria-hidden="true">\u2039</span><span>' + t("\u623B\u308B", "Back") + "</span>", "ghost");
  var heading = (title, destination) => '<header class="screen-header">' + back(destination) + '<h1 tabindex="-1">' + title + "</h1></header>";
  var labels = ["\u2665", "\u25C6", "\u25B2", "\u2726", "\u25A0", "\u271A", "\u25CF", "\u2B1F", "\u2716", "\u25CE"];
  function emblem() {
    return '<svg class="emblem" viewBox="0 0 204 122" aria-hidden="true"><path class="emblem-grid" d="M22 2v118M62 2v118M102 2v118M142 2v118M182 2v118M2 20h200M2 60h200M2 100h200"/><g class="c1"><path d="M22 60h40V20h40"/><circle cx="22" cy="60" r="6"/><circle cx="102" cy="20" r="6"/></g><g class="c2"><path d="M22 100h80V60h40V20h40"/><circle cx="22" cy="100" r="6"/><circle cx="182" cy="20" r="6"/></g><g class="c0"><path d="M102 100h80V60"/><circle cx="102" cy="100" r="6"/><circle cx="182" cy="60" r="6"/></g></svg>';
  }
  function homeMarkup() {
    const { xp, level, next, rank } = achievement(store);
    const recent = resumeSession(store), today = dayKey(), dailyDone = Boolean(store.dailyRecords[today]);
    const p = recent ? puzzles.get(recent.puzzleId) : homeNextPuzzle();
    const detail = recent?.mode === "daily" ? t("\u30C7\u30A4\u30EA\u30FC", "Daily") + " \xB7 " + recent.dayKey : tierName(p.difficulty) + " \xB7 STAGE " + number(p.stage);
    const card = (action, icon, title, description) => button(action, '<span class="kit-card-heading"><span class="kit-card-icon" aria-hidden="true">' + icon + "</span><strong>" + title + '</strong></span><small class="kit-card-description">' + description + "</small>");
    return '<header class="kit-header"><span aria-hidden="true"></span>' + button("settings", "\u2699", "", 'id="settings-button" aria-label="' + t("\u8A2D\u5B9A", "Settings") + '"') + '</header><div class="kit-rank-card"><span class="kit-rank-icon" aria-hidden="true">\u2726</span><div><div class="kit-rank-title"><strong>Lv. ' + level + "</strong><span>" + t(...ranks[rank]) + '</span></div><progress max="' + (next - 50 * (level - 1) * level) + '" value="' + (xp - 50 * (level - 1) * level) + '" aria-label="XP"></progress></div><small class="kit-rank-xp">' + xp + " / " + next + ' XP</small></div><section class="kit-hero"><div class="kit-logo">' + emblem() + '</div><h1 tabindex="-1">' + t("\u7DDA\u3064\u306A\u304E\u30D1\u30BA\u30EB", "Line Connect Puzzle") + "</h1><p>" + t("\u540C\u3058\u8272\u3092\u3064\u306A\u304E\u3001\u5168\u30DE\u30B9\u3092\u57CB\u3081\u3088\u3046\u3002", "Connect matching colors and fill every square.") + '</p></section><div class="kit-home-actions">' + button("start", '<span class="kit-play-heading"><span class="kit-play-icon" aria-hidden="true">\u25B6</span><strong>' + (recent ? t("\u7D9A\u304D\u304B\u3089", "Resume") : t("\u30B2\u30FC\u30E0\u30B9\u30BF\u30FC\u30C8", "Start game")) + "</strong></span><small>" + detail + "</small>", "kit-primary kit-play", 'id="start-game"') + button("tiers", '<span class="kit-feature-icon" aria-hidden="true">\u25A6</span><span><strong>' + t("\u30B9\u30C6\u30FC\u30B8\u9078\u629E", "Stage selection") + "</strong><small>" + t("\u96E3\u6613\u5EA6\u304B\u3089\u9078\u3076", "Choose difficulty") + '</small></span><span class="kit-feature-arrow" aria-hidden="true">\u203A</span>', "kit-feature") + '<nav class="home-nav kit-duo" aria-label="' + t("\u30B2\u30FC\u30E0\u30E2\u30FC\u30C9", "Game modes") + '">' + card("today", "\u25C7", t("\u30C7\u30A4\u30EA\u30FC", "Daily"), dailyDone ? t("\u4ECA\u65E5\u306E\u554F\u984C \u2713", "Today \u2713") : t("\u4ECA\u65E5\u306E\u554F\u984C", "Today\u2019s puzzle")) + card("daily", "\u25A6", t("\u30AB\u30EC\u30F3\u30C0\u30FC", "Calendar"), t("\u904E\u53BB\u306E\u30C7\u30A4\u30EA\u30FC", "Past daily puzzles")) + '</nav><nav class="home-nav kit-duo" aria-label="' + t("\u305D\u306E\u4ED6", "More") + '">' + card("stats", "\u2726", t("\u79F0\u53F7\u30FB\u8A18\u9332", "Ranks & records"), t("\u6210\u7E3E\u3068\u9054\u6210\u72B6\u6CC1", "Stats and progress")) + card("themes", "\u25C8", t("\u30C6\u30FC\u30DE", "Themes"), t("\u597D\u304D\u306A\u914D\u8272\u306B\u5909\u66F4", "Choose your colors")) + "</nav></div>";
  }
  var progressFor = (key) => catalog.filter((item) => item.difficulty === key);
  function homeNextPuzzle() {
    const last = store.sessions[store.lastSessionKey];
    const recent = last?.mode === "classic" ? last : Object.values(store.sessions).filter((s) => s.mode === "classic").sort((a, b) => b.updatedAt - a.updatedAt)[0];
    const preferred = recent && puzzles.get(recent.puzzleId)?.difficulty;
    return preferred && progressFor(preferred).find((item) => !cleared(item)) || tiers.flatMap(progressFor).find((item) => !cleared(item)) || catalog[0];
  }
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
    return heading(t("\u30C7\u30A4\u30EA\u30FC", "Daily challenge"), "home") + '<p class="section-note">' + t("\u9023\u7D9A", "Streak") + " " + streak + t("\u65E5", " days") + "\u3000\xB7\u3000" + t("\u6708\u9593\u9054\u6210", "This month") + " " + monthClears + '</p><div class="calendar"><div class="pagination">' + button("month-prev", "\u2039", "icon", 'aria-label="' + t("\u524D\u6708", "Previous month") + '" ' + (calendarMonth <= DAILY_START.slice(0, 7) ? "disabled" : "")) + "<strong>" + monthLabel + "</strong>" + button("month-next", "\u203A", "icon", 'aria-label="' + t("\u7FCC\u6708", "Next month") + '" ' + (calendarMonth >= today.slice(0, 7) ? "disabled" : "")) + '</div><div class="calendar-grid">' + weekdays.map((label) => '<span class="weekday">' + label + "</span>").join("") + cells.join("") + "</div></div>" + (dailyPuzzle(today) ? button("day", "<span>" + t("\u4ECA\u65E5\u306E\u554F\u984C", "Play today") + '</span><span class="button-glyph" aria-hidden="true">\u2192</span>', "primary", 'data-day="' + today + '"') : "");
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
    ["\u5168\u30DA\u30A2\u3092\u3064\u306A\u3044\u3067\u3082\u7A7A\u304D\u30DE\u30B9\u304C\u3042\u308C\u3070\u672A\u30AF\u30EA\u30A2\u3002\u25C6 \u306E\u7DDA\u3092\u9060\u56DE\u308A\u3055\u305B\u3001\u5168\u30DE\u30B9\u3092\u57CB\u3081\u307E\u3057\u3087\u3046\u3002", "Connecting every pair is not enough. Take a detour with \u25C6 to fill every square."]
  ];
  function playMarkup() {
    const learning = session.mode === "tutorial";
    const title = learning ? t("\u904A\u3073\u65B9", "Tutorial") : session.mode === "daily" ? t("\u30C7\u30A4\u30EA\u30FC", "Daily challenge") : tierName(puzzle.difficulty);
    const subtitle = learning ? tutorialStep + 1 + " / 3" : session.mode === "daily" ? session.dayKey : "STAGE " + number(puzzle.stage);
    return '<div class="play-top">' + back("leave") + '<div><p class="eyebrow">' + subtitle + '</p><h1 tabindex="-1">' + title + "</h1></div>" + (learning ? '<span class="size-chip">' + puzzle.size + "\xD7" + puzzle.size + "</span>" : button("pause", "\u2161", "icon", 'aria-label="' + t("\u4E00\u6642\u505C\u6B62", "Pause") + '"')) + '</div><div class="metrics"><div><span>' + t("\u30DA\u30A2", "Pairs") + '</span><strong id="pairs"></strong></div><div><span>' + t("\u30DE\u30B9", "Filled") + '</span><strong id="filled"></strong></div></div><div class="board-shell"><div id="board" class="board" role="group" aria-label="' + t("\u30D1\u30BA\u30EB\u76E4", "Puzzle board") + '" aria-describedby="play-help"></div></div><div class="play-tools">' + button("undo", '<span class="button-glyph" aria-hidden="true">\u21B6</span><span class="tool-label">' + t("\u623B\u3059", "Undo") + "</span>", "", 'id="undo"') + (learning ? button("tutorial-skip", t("\u30B9\u30AD\u30C3\u30D7", "Skip")) : button("hint", '<span class="button-glyph" aria-hidden="true">\u2726</span><span class="tool-label">' + t("\u30D2\u30F3\u30C8", "Hint") + '</span><small id="hint-count"></small>', "", 'id="hint"')) + button("reset", '<span class="button-glyph" aria-hidden="true">\u27F3</span><span class="tool-label">' + t("\u30EA\u30BB\u30C3\u30C8", "Reset") + "</span>", "", 'id="reset"') + '</div><p id="play-help" class="play-help">' + (learning ? t(...tutorialMessages[tutorialStep]) : t("\u540C\u3058\u8272\u3092\u4EA4\u5DEE\u305B\u305A\u306B\u3064\u306A\u304E\u3001\u5168\u30DE\u30B9\u3092\u57CB\u3081\u308B\u3068\u30AF\u30EA\u30A2\u3002", "Connect matching colors without crossing. Fill every square to clear.")) + '</p><p id="game-message" class="game-message" role="status"></p>';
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
    const pause = document.querySelector('[data-action="pause"]');
    if (pause) pause.disabled = Boolean(result);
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
      vibrate(store.settings, 25);
      const element = document.querySelector("#board");
      element.classList.remove("connected-pulse");
      if (motionEnabled(store.settings)) {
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
      celebrateClear();
      return;
    }
    if (session.mode !== "tutorial") save();
    startClock();
    setMessage(review.connected === puzzle.endpoints.length ? t(
      "\u5168\u30DA\u30A2\u63A5\u7D9A\uFF01 \u6B8B\u308A " + (puzzle.size * puzzle.size - review.filled) + " \u30DE\u30B9\u3002",
      "All pairs connected. " + (puzzle.size * puzzle.size - review.filled) + " empty squares left."
    ) : "");
  }
  function celebrateClear() {
    const element = document.querySelector("#board"), clearedSession = session;
    const stillHere = () => route === "play" && session === clearedSession && session.status === "cleared" && element.isConnected;
    const finish = () => {
      if (stillHere()) {
        element.classList.remove("clear-sequence", "clear-finale");
        element.classList.add("clear-complete");
        showResultOverlay();
      }
    };
    if (!motionEnabled(store.settings)) {
      setMessage(t("\u30AF\u30EA\u30A2\uFF01", "Puzzle complete!"));
      setTimeout(finish, 0);
      return;
    }
    element.classList.remove("connected-pulse");
    element.classList.add("clear-sequence");
    setMessage(t("\u5168\u30DA\u30A2\u30FB\u5168\u30DE\u30B9\u9054\u6210\uFF01", "All pairs and squares complete!"));
    const waveMs = (puzzle.endpoints.length - 1) * 180 + 520;
    setTimeout(() => {
      if (!stillHere()) return;
      element.classList.remove("clear-sequence");
      element.classList.add("clear-finale");
      setMessage(t("\u30AF\u30EA\u30A2\uFF01", "Puzzle complete!"));
      setTimeout(finish, 560);
    }, waveMs);
  }
  function mountPlay() {
    board = mountBoard(document.querySelector("#board"), puzzle, {
      paths: () => session.paths,
      locked: () => Boolean(result || overlayMode),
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
  function closeGameOverlay() {
    gameOverlay.close();
    document.querySelectorAll(".game-kit-actions button").forEach((b) => delete b.dataset.action);
    document.querySelector(".game-kit-overlay")?.removeAttribute("data-mode");
    overlayMode = null;
  }
  function showGameOverlay(mode, title, content, items, onEscape) {
    closeGameOverlay();
    overlayMode = mode;
    gameOverlay.open({ title, content, buttons: items.map(([action, label, run, primary]) => ({ label, primary, run })), preview: { view: t("\u76E4\u9762\u3092\u898B\u308B", "View board"), back: t("\u30E1\u30CB\u30E5\u30FC\u306B\u623B\u308B", "Show menu") }, onEscape });
    document.querySelectorAll(".game-kit-actions button").forEach((b, i) => b.dataset.action = items[i][0]);
    document.querySelector(".game-kit-overlay")?.setAttribute("data-mode", mode);
  }
  function resumeGame() {
    closeGameOverlay();
    board?.paint();
    startClock();
  }
  function showPauseOverlay() {
    if (route !== "play" || session.mode === "tutorial" || result) return;
    checkpoint();
    const content = document.createElement("div");
    const status = inspect(puzzle, session.paths);
    content.className = "pause-summary";
    content.textContent = t("\u63A5\u7D9A\u6E08\u307F ", "Connected ") + status.connected + " / " + puzzle.endpoints.length;
    showGameOverlay("pause", t("\u4E00\u6642\u505C\u6B62", "Paused"), content, [
      ["resume-game", t("\u30B2\u30FC\u30E0\u306B\u623B\u308B", "Resume"), resumeGame, true],
      ["retry", t("\u3084\u308A\u76F4\u3059", "Retry"), () => {
        gameOverlay.close();
        void actions.reset(true);
      }],
      ["stage-list", session.mode === "daily" ? t("\u30AB\u30EC\u30F3\u30C0\u30FC", "Calendar") : t("\u30B9\u30C6\u30FC\u30B8\u4E00\u89A7", "Stage list"), () => go(session.mode === "daily" ? "daily" : "stages")],
      ["home", t("\u30DB\u30FC\u30E0", "Home"), () => go("home")],
      ["abandon", t("\u8AE6\u3081\u308B", "Abandon"), abandonGame]
    ], resumeGame);
  }
  async function abandonGame() {
    if (overlayMode !== "pause" || result) return;
    gameOverlay.close();
    const approved = await feedback.confirmAction({
      title: t("\u3053\u306E\u6311\u6226\u3092\u8AE6\u3081\u308B", "Abandon this attempt"),
      message: t("\u4ECA\u56DE\u306E\u9014\u4E2D\u7D4C\u904E\u3060\u3051\u3092\u7834\u68C4\u3057\u307E\u3059\u3002\u30AF\u30EA\u30A2\u8A18\u9332\u3068\u4F7F\u7528\u6E08\u307F\u30D2\u30F3\u30C8\u306F\u4FDD\u6301\u3055\u308C\u307E\u3059\u3002", "Discard this attempt only. Previous clears and spent hints are retained."),
      acceptLabel: t("\u8AE6\u3081\u308B", "Abandon"),
      cancelLabel: t("\u30AD\u30E3\u30F3\u30BB\u30EB", "Cancel"),
      danger: true
    });
    if (!approved) {
      showPauseOverlay();
      return;
    }
    delete store.sessions[session.id];
    if (store.lastSessionKey === session.id) store.lastSessionKey = null;
    save();
    const content = document.createElement("p");
    content.className = "pause-summary";
    content.textContent = t("\u4ECA\u56DE\u306E\u6311\u6226\u3092\u7D42\u4E86\u3057\u307E\u3057\u305F\u3002", "This attempt has ended.");
    const item = puzzle, mode = session.mode, date = session.dayKey, destination = returnRoute;
    showGameOverlay("abandoned", t("\u6311\u6226\u7D42\u4E86", "Attempt ended"), content, [
      ["retry-ended", t("\u3082\u3046\u4E00\u5EA6\u6311\u6226", "Try again"), () => openSession(item, mode, date, destination), true],
      ["stage-list", mode === "daily" ? t("\u30AB\u30EC\u30F3\u30C0\u30FC", "Calendar") : t("\u30B9\u30C6\u30FC\u30B8\u4E00\u89A7", "Stage list"), () => go(mode === "daily" ? "daily" : "stages")],
      ["home", t("\u30DB\u30FC\u30E0", "Home"), () => go("home")]
    ], () => {
    });
  }
  function showResultOverlay() {
    checkpoint();
    const classic = session.mode === "classic", learning = session.mode === "tutorial";
    const next = classic && nextClassic(puzzle);
    const content = document.createElement("section");
    content.className = "clear-card";
    content.innerHTML = '<span class="rank-icon" aria-hidden="true">\u2726</span>' + (!learning ? '<div class="stars" aria-label="' + result.stars + t("\u3064\u661F", " stars") + '">' + Array.from({ length: 3 }, (_, i) => '<span class="clear-star' + (i < result.stars ? " earned" : "") + '" aria-hidden="true" style="--star-index:' + i + '">' + (i < result.stars ? "\u2605" : "\u2606") + "</span>").join("") + "</div><p>" + (result.xp ? "+" + result.xp + " XP\u3000" : t("\u518D\u30AF\u30EA\u30A2\u3000", "Replay clear\u3000")) + (result.levelUp ? t("\u30EC\u30D9\u30EB\u30A2\u30C3\u30D7\uFF01", "Level up!") : result.unlocked ? t("\u6B21\u306E\u30B9\u30C6\u30FC\u30B8\u89E3\u653E", "Next stage unlocked") : "") + "</p>" : "");
    const items = learning ? [["tutorial-finish", t("\u59CB\u3081\u308B", "Continue") + " \u2192", finishTutorial, true]] : [
      ...next ? [["next", t("\u6B21\u306E\u30B9\u30C6\u30FC\u30B8", "Next stage") + " \u2192", () => openSession(next, "classic", void 0, returnRoute), true]] : [],
      [classic ? "stages" : "daily", classic ? t("\u30B9\u30C6\u30FC\u30B8\u4E00\u89A7", "Stage list") : t("\u30AB\u30EC\u30F3\u30C0\u30FC", "Calendar"), () => go(classic ? "stages" : "daily"), !next],
      ["home", t("\u30DB\u30FC\u30E0", "Home"), () => go("home")]
    ];
    showGameOverlay("clear", learning ? t("\u904A\u3073\u65B9\u3092\u30DE\u30B9\u30BF\u30FC\uFF01", "Tutorial complete!") : t("\u30AF\u30EA\u30A2\uFF01", "Puzzle complete!"), content, items, () => {
    });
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
      play: playMarkup
    };
    app.className = "page screen-" + route + (route === "home" ? " kit-screen kit-centered" : "");
    app.dataset.screen = route === "home" ? "home" : route === "play" ? "game" : "detail";
    document.body.classList.toggle("kit-template", route === "home");
    app.innerHTML = screens[route]();
    if (route !== "home" && route !== "play") {
      const content = document.createElement("div");
      content.className = "detail-content";
      const header = app.querySelector(".screen-header");
      while (header.nextSibling) content.append(header.nextSibling);
      app.append(content);
    }
    if (route === "play") mountPlay();
    if (focus) app.querySelector("h1")?.focus({ preventScroll: true });
  }
  function go(next) {
    closeGameOverlay();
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
  function openSession(item, mode, date, destination) {
    closeGameOverlay();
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
      returnRoute = destination ?? (mode === "daily" ? "daily" : "stages");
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
    const destination = route === "home" ? "home" : mode === "daily" ? "daily" : "stages";
    if (!store.tutorialState.done) openTutorial(() => openSession(item, mode, date, destination), route);
    else openSession(item, mode, date, destination);
  }
  function showSettings() {
    const options = [
      ["symbols", t("\u7AEF\u70B9\u306E\u8A18\u53F7", "Endpoint symbols")],
      ["motion", t("\u5149\u306E\u6F14\u51FA", "Animations")],
      ["vibration", t("\u632F\u52D5\uFF08\u5BFE\u5FDC\u7AEF\u672B\uFF09", "Vibration (supported devices)")],
      ["sound", t("\u52B9\u679C\u97F3\uFF08Web\u8A66\u904A\u3067\u306F\u7121\u52B9\uFF09", "Sound (disabled in web trial)")]
    ];
    document.querySelector("#settings-body").innerHTML = '<header><h2 id="settings-title">' + t("\u8A2D\u5B9A", "Settings") + "</h2>" + button("close-settings", "\xD7", "icon", 'aria-label="' + t("\u9589\u3058\u308B", "Close") + '" autofocus') + "</header>" + options.map(([key, label]) => '<label class="setting"><span>' + label + '</span><input type="checkbox" name="' + key + '" ' + (store.settings[key] ? "checked " : "") + (key === "sound" ? "disabled" : "") + "></label>").join("") + '<label class="setting"><span>' + t("\u8A00\u8A9E", "Language") + '</span><select name="language"><option value="ja" ' + (store.settings.language === "ja" ? "selected" : "") + '>\u65E5\u672C\u8A9E</option><option value="en" ' + (store.settings.language === "en" ? "selected" : "") + '>English</option></select></label><p class="section-note">' + t("\u30EB\u30FC\u30EB\uFF1A\u540C\u3058\u8272\u306E\u70B9\u3092\u4E0A\u4E0B\u5DE6\u53F3\u306B\u3064\u306A\u3050\u3002\u7DDA\u306F\u4EA4\u5DEE\u4E0D\u53EF\u3002\u5168\u30DA\u30A2\u63A5\u7D9A\u30FB\u5168\u30DE\u30B9100%\u3067\u30AF\u30EA\u30A2\u3002", "Rules: connect matching dots horizontally or vertically without crossing. Connect every pair and fill 100% of the board.") + "</p>" + button("tutorial", t("\u904A\u3073\u65B9\u3092\u7DF4\u7FD2", "Practice tutorial"), "wide") + '<p class="section-note">' + t("Web\u8A66\u904A\u7248 \xB7 \u5E83\u544A\u30FB\u8CFC\u5165\u306A\u3057", "Web trial \xB7 No ads or purchases") + " \xB7 1.6</p>";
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
    today() {
      startItem(dailyPuzzle(dayKey()), "daily", dayKey());
    },
    daily() {
      if (route === "home") calendarMonth = dayKey().slice(0, 7);
      go("daily");
    },
    start() {
      const recent = resumeSession(store);
      if (recent) startItem(puzzles.get(recent.puzzleId), recent.mode, recent.dayKey);
      else startItem(homeNextPuzzle(), "classic");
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
      calendarMonth = shiftDay2(calendarMonth + "-01", -1).slice(0, 7);
      render();
    },
    "month-next"() {
      calendarMonth = shiftDay2(calendarMonth + "-01", 32).slice(0, 7);
      render();
    },
    next() {
      openSession(nextClassic(puzzle), "classic", void 0, returnRoute);
    },
    pause: showPauseOverlay,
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
    async reset(fromPause = false) {
      fromPause = fromPause === true;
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
      if (fromPause && !approved) {
        showPauseOverlay();
        return;
      }
      if (fromPause) closeGameOverlay();
      startClock();
    }
  };
  document.addEventListener("click", (event) => {
    const button2 = event.target.closest("[data-action]");
    if (button2 && !button2.disabled && !button2.closest(".game-kit-overlay")) actions[button2.dataset.action]?.(button2);
  });
  if (observeDay(store, dayKey())) save();
  render(false);
  if (window.isSecureContext && "serviceWorker" in navigator) {
    let applyUpdate = function() {
      if (!updatePending || reloading || route !== "home" || dialog.open || document.hidden) return;
      reloading = true;
      checkpoint();
      location.reload();
    };
    let registration, updatePending = false, reloading = false;
    let hadController = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (hadController) {
        updatePending = true;
        applyUpdate();
      }
      hadController = Boolean(navigator.serviceWorker.controller);
    });
    const checkUpdate = () => {
      if (!document.hidden) {
        registration?.update().catch(() => {
        });
        applyUpdate();
      }
    };
    document.addEventListener("visibilitychange", checkUpdate);
    window.addEventListener("pageshow", checkUpdate);
    window.addEventListener("focus", checkUpdate);
    window.addEventListener("online", checkUpdate);
    document.addEventListener("click", () => queueMicrotask(applyUpdate));
    navigator.serviceWorker.register("./sw.js", { updateViaCache: "none" }).then((value) => {
      registration = value;
      checkUpdate();
    }).catch(() => {
    });
  }
})();
