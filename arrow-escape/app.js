(() => {
  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\lib\feedback.mjs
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
    async function withBusy(button, action) {
      if (!button || typeof action !== "function") throw new TypeError("Feedback: button and action required");
      if (button.dataset.sharedBusy === "true") return false;
      const wasDisabled = button.disabled, priorBusy = button.getAttribute("aria-busy");
      button.dataset.sharedBusy = "true";
      button.disabled = true;
      button.setAttribute("aria-busy", "true");
      try {
        return await action();
      } finally {
        delete button.dataset.sharedBusy;
        button.disabled = wasDisabled;
        if (priorBusy === null) button.removeAttribute("aria-busy");
        else button.setAttribute("aria-busy", priorBusy);
      }
    }
    return { notify, confirmAction, withBusy };
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\engine.mjs
  function direction(cells) {
    const [x, y] = cells.at(-1), [a, b] = cells.at(-2);
    return [x - a, y - b];
  }
  var inside = (x, y, { width, height }) => x >= 0 && y >= 0 && x < width && y < height;
  function occupancy(puzzle, arrows) {
    const occupied = /* @__PURE__ */ new Map();
    for (const arrow of arrows) for (const [x, y] of arrow.cells) occupied.set(y * puzzle.width + x, arrow.id);
    return occupied;
  }
  function obstruction(puzzle, occupied, arrow) {
    const [dx, dy] = direction(arrow.cells);
    let [x, y] = arrow.cells.at(-1);
    for (x += dx, y += dy; inside(x, y, puzzle); x += dx, y += dy) {
      if (occupied.has(y * puzzle.width + x)) return { x, y, id: occupied.get(y * puzzle.width + x) };
    }
    return null;
  }
  function board(puzzle, removed = []) {
    const gone = new Set(removed);
    const arrows = puzzle.arrows.filter((a) => !gone.has(a.id));
    const occupied = occupancy(puzzle, arrows);
    const blocker = (arrow) => obstruction(puzzle, occupied, arrow);
    return { arrows, blocker, hint: () => arrows.find((a) => !blocker(a)) };
  }
  function replay(puzzle, ids) {
    const remaining = new Map(puzzle.arrows.map((arrow) => [arrow.id, arrow]));
    const occupied = occupancy(puzzle, puzzle.arrows);
    for (const id of ids) {
      const arrow = remaining.get(id);
      if (!arrow || obstruction(puzzle, occupied, arrow)) return false;
      remaining.delete(id);
      for (const [x, y] of arrow.cells) occupied.delete(y * puzzle.width + x);
    }
    return true;
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\gestures.mjs
  var distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  var midpoint = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  function segmentDistance(p, a, b) {
    const x = b.x - a.x, y = b.y - a.y;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * x + (p.y - a.y) * y) / (x * x + y * y)));
    return Math.hypot(p.x - a.x - x * t, p.y - a.y - y * t);
  }
  function hitTest(point, paths, cellPixels, maxRadius = 14) {
    const ranked = paths.map(({ id, points }) => [id, Math.min(...points.slice(1).map((p, i) => segmentDistance(point, points[i], p)))]).sort((a, b) => a[1] - b[1]);
    const [first, second] = ranked;
    const radius = Math.min(maxRadius, cellPixels * 0.65);
    if (!first || first[1] > radius || second && second[1] - first[1] < Math.min(4, cellPixels * 0.3)) return void 0;
    return first[0];
  }
  function attachGestures(element, { tap, transform }) {
    const fingers = /* @__PURE__ */ new Map();
    let zoom = 1, x = 0, y = 0, blocked = false, origin;
    const point = (e) => ({ x: e.clientX, y: e.clientY });
    function update() {
      const { width, height } = element.getBoundingClientRect();
      x = Math.max(width * (1 - zoom), Math.min(0, x));
      y = Math.max(height * (1 - zoom), Math.min(0, y));
      transform(zoom, x, y);
    }
    element.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      if (!fingers.size) {
        blocked = false;
        origin = point(e);
      }
      fingers.set(e.pointerId, point(e));
      if (fingers.size > 1) blocked = true;
      element.setPointerCapture(e.pointerId);
    });
    element.addEventListener("pointermove", (e) => {
      const prev = fingers.get(e.pointerId);
      if (!prev) return;
      const before = [...fingers.values()], curr = point(e);
      fingers.set(e.pointerId, curr);
      if (distance(origin, curr) > 7) blocked = true;
      if (fingers.size === 2) {
        const after = [...fingers.values()], from = midpoint(...before), to = midpoint(...after);
        const { left, top } = element.getBoundingClientRect();
        const next = Math.min(5, Math.max(1, zoom * distance(...after) / Math.max(1, distance(...before))));
        x = to.x - left - (from.x - left - x) * next / zoom;
        y = to.y - top - (from.y - top - y) * next / zoom;
        zoom = next;
      } else if (fingers.size === 1 && blocked && zoom > 1) {
        x += curr.x - prev.x;
        y += curr.y - prev.y;
      }
      update();
    });
    function end(e, cancelled) {
      if (!fingers.has(e.pointerId)) return;
      const accept = !cancelled && !blocked && fingers.size === 1 && distance(origin, point(e)) <= 7;
      fingers.delete(e.pointerId);
      blocked = true;
      if (accept) tap(point(e));
    }
    element.addEventListener("pointerup", (e) => end(e, false));
    for (const name of ["pointercancel", "lostpointercapture"]) element.addEventListener(name, (e) => end(e, true));
    return { reset() {
      zoom = 1;
      x = 0;
      y = 0;
      blocked = true;
      update();
    }, zoomIn() {
      const r = element.getBoundingClientRect(), next = Math.min(5, zoom * 1.5);
      x = r.width / 2 - (r.width / 2 - x) * next / zoom;
      y = r.height / 2 - (r.height / 2 - y) * next / zoom;
      zoom = next;
      update();
    } };
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\renderer.mjs
  var NS = "http://www.w3.org/2000/svg";
  function svg(tag, attributes = {}) {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  }
  var center = ([x, y]) => [x + 0.5, y + 0.5];
  var pathData = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + x + " " + y).join(" ");
  var colors = ["rose", "sky", "amber", "violet", "aqua", "coral"];
  var headShape = (x, y, dx, dy, w) => [[x + 0.43 * dx, y + 0.43 * dy], [x - 0.08 * dx - w * dy, y - 0.08 * dy + w * dx], [x - 0.37 * dx - w * dy, y - 0.37 * dy + w * dx], [x - 0.37 * dx + w * dy, y - 0.37 * dy - w * dx], [x - 0.08 * dx + w * dy, y - 0.08 * dy - w * dx]];
  var directionMark = (x, y, dx, dy, w) => pathData([[x - 0.14 * dx - w * 0.6 * dy, y - 0.14 * dy + w * 0.6 * dx], [x + 0.11 * dx, y + 0.11 * dy], [x - 0.14 * dx + w * 0.6 * dy, y - 0.14 * dy - w * 0.6 * dx]]);
  function tailShape(points, w) {
    const [x, y] = points[0], next = points.find((p) => Math.hypot(p[0] - x, p[1] - y) > 1e-4);
    if (!next) return "";
    const l = Math.hypot(next[0] - x, next[1] - y), dx = (next[0] - x) / l, dy = (next[1] - y) / l;
    const at = (a, b) => [x + a * dx - b * dy, y + a * dy + b * dx];
    return pathData([at(-0.32, w), at(0.12, w), at(0.12, -w), at(-0.32, -w), at(-0.055, 0)]) + "Z";
  }
  function foldData(points, w) {
    let d = "";
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i], a = points[i - 1], b = points[i + 1], u = [x - a[0], y - a[1]], v = [b[0] - x, b[1] - y];
      if (Math.abs(u[0] * v[1] - u[1] * v[0]) < 1e-3) continue;
      const lu = Math.hypot(...u), lv = Math.hypot(...v), k = Math.min(w * 0.88, lu, lv);
      d += pathData([[x - k * (u[0] / lu + v[0] / lv), y - k * (u[1] / lu + v[1] / lv)], [x + k * (u[0] / lu + v[0] / lv), y + k * (u[1] / lu + v[1] / lv)]]);
    }
    return d;
  }
  function createBoard(host, puzzle, { activate, label, motion }) {
    const image = svg("svg", { viewBox: "0 0 " + puzzle.width + " " + puzzle.height, "aria-label": label() });
    const guides = svg("g", { "aria-hidden": "true" }), layer = svg("g");
    const groups = /* @__PURE__ */ new Map(), paths = /* @__PURE__ */ new Map();
    const dense = puzzle.arrows.length >= 60;
    const half = dense ? 0.225 : 0.285;
    host.dataset.material = "ribbon";
    host.dataset.dense = String(dense);
    const effects = svg("g", { class: "escape-effects", "aria-hidden": "true" });
    for (let y = 0; y < puzzle.height; y++) for (let x = 0; x < puzzle.width; x++) guides.append(svg("circle", { cx: x + 0.5, cy: y + 0.5, r: 0.045, class: "grid-dot" }));
    image.append(guides, layer, effects);
    host.replaceChildren(image);
    for (const a of puzzle.arrows) {
      const points = a.cells.map(center);
      paths.set(a.id, points);
      const [x, y] = points.at(-1), [dx, dy] = direction(a.cells);
      const shape = headShape(x, y, dx, dy, half);
      const d = pathData(points);
      const group = svg("g", { class: "arrow " + colors[a.id % colors.length], role: "button", tabindex: "0", "aria-label": label(a), "data-arrow": a.id });
      group.append(svg("path", { d, class: "ribbon-edge" }), svg("path", { d, class: "shaft" }), svg("path", { d, class: "ribbon-sheen" }), svg("path", { d: foldData(points, half), class: "ribbon-fold" }), svg("path", { d: tailShape(points, half), class: "ribbon-tail" }), svg("path", { d: pathData(shape) + "Z", class: "tip ribbon-tip" }), svg("path", { d: directionMark(x, y, dx, dy, half), class: "ribbon-direction" }));
      group.addEventListener("click", (e) => {
        if (e.detail === 0) activate(a.id);
      });
      group.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          if (!e.repeat) activate(a.id);
        }
      });
      layer.append(group);
      groups.set(a.id, group);
    }
    function screen([x, y], matrix) {
      return new DOMPoint(x, y).matrixTransform(matrix);
    }
    const gesture = attachGestures(host, {
      transform(zoom, x, y) {
        image.style.transform = "translate(" + x + "px," + y + "px) scale(" + zoom + ")";
      },
      tap(point) {
        const matrix = image.getScreenCTM();
        if (!matrix) return;
        const list = [...groups.keys()].map((id2) => ({ id: id2, points: paths.get(id2).map((p) => screen(p, matrix)) }));
        const id = hitTest(point, list, Math.hypot(matrix.a, matrix.b));
        if (id !== void 0) activate(id);
      }
    });
    function clearMarks() {
      image.querySelectorAll(".mark").forEach((n) => n.remove());
    }
    function mark(arrow, blocker, showRoute = true) {
      clearMarks();
      const [x, y] = arrow.cells.at(-1).map((n) => n + 0.5);
      if (!showRoute) {
        image.append(svg("circle", { cx: x, cy: y, r: 0.46, class: "mark guide-ring" }));
        return;
      }
      const [dx, dy] = direction(arrow.cells);
      const end = blocker ? [blocker.x + 0.5, blocker.y + 0.5] : [x + dx * Math.max(puzzle.width, puzzle.height), y + dy * Math.max(puzzle.width, puzzle.height)];
      const line = svg("path", { d: pathData([[x, y], end]), class: "mark " + (blocker ? "blocked" : "route") });
      image.insertBefore(line, layer);
      if (blocker) image.append(svg("circle", { cx: end[0], cy: end[1], r: 0.37, class: "mark obstacle" }));
      else image.append(svg("circle", { cx: x, cy: y, r: 0.46, class: "mark guide-ring" }));
    }
    function remove(arrow, animate = false) {
      const group = groups.get(arrow.id);
      if (!group) return;
      groups.delete(arrow.id);
      const hadFocus = document.activeElement === group;
      group.remove();
      if (hadFocus) (groups.values().next().value ?? host).focus();
      if (!animate || !motion()) return;
      const points = paths.get(arrow.id), [dx, dy] = direction(arrow.cells), [x, y] = points.at(-1);
      const color = colors[arrow.id % colors.length];
      const track = [...points];
      const edge = dx > 0 ? puzzle.width - x : dx < 0 ? x : dy > 0 ? puzzle.height - y : y;
      const travel = Math.ceil(edge) + points.length + 1;
      for (let i = 1; i <= travel + 1; i++) track.push([x + dx * i, y + dy * i]);
      const flight = svg("g", { class: "escape-flight " + color });
      const halo = svg("path", { class: "escape-halo" });
      const edgePath = svg("path", { class: "ribbon-edge" });
      const ghost = svg("path", { class: "shaft escape-shaft" });
      const sheen = svg("path", { class: "ribbon-sheen" });
      const folds = svg("path", { class: "ribbon-fold" });
      const tail = svg("path", { class: "ribbon-tail" });
      const head = svg("path", { class: "tip ribbon-tip escape-head" });
      const mark2 = svg("path", { class: "ribbon-direction" });
      flight.append(halo, edgePath, ghost, sheen, folds, tail, head, mark2);
      effects.append(flight);
      const burst = (bx, by) => {
        const g = svg("g", { class: "escape-burst " + color });
        const ring = svg("circle", { cx: bx, cy: by, r: 0.32, class: "escape-ring" });
        g.append(ring);
        for (let j = 0; j < 6; j++) {
          const angle = j * Math.PI / 3;
          const dot = svg("circle", { cx: bx + Math.cos(angle) * 0.28, cy: by + Math.sin(angle) * 0.28, r: 0.11, class: "escape-spark" });
          dot.style.setProperty("--sx", Math.cos(angle) * 0.74 + "px");
          dot.style.setProperty("--sy", Math.sin(angle) * 0.74 + "px");
          g.append(dot);
        }
        effects.append(g);
        setTimeout(() => g.remove(), 420);
      };
      burst(x, y);
      const duration = Math.min(410, Math.max(235, 190 + travel * 6));
      const start2 = performance.now();
      let atEdge = false;
      function frame(now) {
        const t = Math.max(0, Math.min(1, (now - start2) / duration));
        const offset = (0.32 * t + 0.68 * t * t) * travel;
        if (!atEdge && offset >= edge) {
          atEdge = true;
          burst(x + dx * Math.max(0, edge - 0.3), y + dy * Math.max(0, edge - 0.3));
        }
        if (t === 1 || !host.isConnected || !motion()) {
          flight.remove();
          return;
        }
        const i = Math.floor(offset), fraction = offset - i;
        const slice = track.slice(i + 1, i + points.length);
        const mix = (a, b) => [a[0] + (b[0] - a[0]) * fraction, a[1] + (b[1] - a[1]) * fraction];
        const last = i + points.length - 1;
        const tip = mix(track[last], track[last + 1]);
        const moving = [mix(track[i], track[i + 1]), ...slice, tip];
        const d = pathData(moving);
        for (const part of [halo, edgePath, ghost, sheen]) part.setAttribute("d", d);
        folds.setAttribute("d", foldData(moving, half));
        tail.setAttribute("d", tailShape(moving, half));
        head.setAttribute("d", pathData(headShape(...tip, dx, dy, half)) + "Z");
        mark2.setAttribute("d", directionMark(...tip, dx, dy, half));
        requestAnimationFrame(frame);
      }
      frame(start2);
    }
    return { remove, mark, clearMarks, ...gesture };
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\lib\migration.mjs
  function createVersionedStore({ store, key, currentVersion, validators, migrations = {}, createInitial }) {
    if (!store || !["getItem", "setItem", "removeItem"].every((x) => typeof store[x] === "function"))
      throw new TypeError("Migration: Storage API required");
    if (typeof key !== "string" || !/^[A-Za-z0-9_.-]{3,160}$/.test(key))
      throw new Error("Migration: valid namespaced storage key required");
    if (!Number.isSafeInteger(currentVersion) || currentVersion < 1) throw new Error("Migration: invalid current version");
    if (!validators || typeof validators !== "object" || typeof validators[currentVersion] !== "function" || typeof createInitial !== "function") throw new Error("Migration: validators and initializer required");
    const check2 = (state, version) => {
      if (!state || typeof state !== "object" || Array.isArray(state) || state.version !== version)
        throw new Error("Migration: expected version " + version);
      if (typeof validators[version] !== "function") throw new Error("Migration: missing validator for v" + version);
      validators[version](state);
    };
    const parse = (raw) => {
      let state;
      try {
        state = JSON.parse(raw);
      } catch {
        throw new Error("Migration: malformed stored JSON: " + key);
      }
      if (!Number.isSafeInteger(state?.version) || state.version < 1) throw new Error("Migration: missing/invalid version");
      return state;
    };
    function evaluate(raw) {
      let state = parse(raw);
      if (state.version > currentVersion) throw new Error("Migration: future version " + state.version + " is not supported");
      const originalVersion = state.version;
      check2(state, originalVersion);
      while (state.version < currentVersion) {
        const from = state.version, step = migrations[from];
        if (typeof step !== "function") throw new Error("Migration: no explicit migration from v" + from);
        let output = step(structuredClone(state));
        if (output?.version !== from + 1) throw new Error("Migration: step " + from + " must produce v" + (from + 1));
        check2(output, from + 1);
        state = output;
      }
      return { state, originalVersion, changed: originalVersion !== currentVersion };
    }
    function migrateAndCommit(raw) {
      const result = evaluate(raw);
      if (!result.changed) return result.state;
      const backupKey = key + ".before-v" + result.originalVersion + "-to-v" + currentVersion;
      const existingBackup = store.getItem(backupKey);
      if (existingBackup !== null && existingBackup !== raw)
        throw new Error("Migration: existing rollback backup differs, refusing overwrite");
      if (existingBackup === null) store.setItem(backupKey, raw);
      store.setItem(key, JSON.stringify(result.state));
      return result.state;
    }
    return {
      read() {
        const raw = store.getItem(key);
        if (raw === null) {
          const initial = createInitial();
          check2(initial, currentVersion);
          return initial;
        }
        return migrateAndCommit(raw);
      },
      previewMigration() {
        const raw = store.getItem(key);
        if (raw === null) {
          const initial = createInitial();
          check2(initial, currentVersion);
          return { from: null, to: currentVersion, changed: false, state: initial };
        }
        const result = evaluate(raw);
        return { from: result.originalVersion, to: currentVersion, changed: result.changed, state: result.state };
      },
      write(state) {
        check2(state, currentVersion);
        store.setItem(key, JSON.stringify(state));
        return state;
      },
      importJson(raw) {
        const state = parse(raw);
        check2(state, currentVersion);
        this.write(state);
        return state;
      },
      exportJson() {
        return JSON.stringify(this.read(), null, 2);
      },
      clear() {
        store.removeItem(key);
      },
      backupKeyFor(version) {
        return key + ".before-v" + version + "-to-v" + currentVersion;
      }
    };
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\lib\ad-policy.mjs
  function isAdBreakAllowed({ events, lastShown, now, minCompletedActions, cooldownMs }) {
    if (![events, lastShown, now, minCompletedActions, cooldownMs].every(Number.isFinite)) throw new Error("Ad frequency values must be numeric");
    if (![events, minCompletedActions, cooldownMs].every(Number.isSafeInteger) || events < 0 || minCompletedActions < 1 || cooldownMs < 0) throw new Error("Invalid ad frequency settings");
    if (lastShown < 0 || now < lastShown) return false;
    return events >= minCompletedActions && now - lastShown >= cooldownMs;
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\calendar.mjs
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
    const result = new Date((dayIndex(key) + delta) * DAY).toISOString();
    if (!/^\d{4}-/.test(result)) throw new RangeError("Invalid result");
    return result.slice(0, 10);
  }
  function consecutiveDays(today, isCleared) {
    let cursor = isCleared(today) ? today : shiftDay(today, -1), count = 0;
    while (isCleared(cursor)) {
      count++;
      cursor = shiftDay(cursor, -1);
    }
    return count;
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\progress.mjs
  var FIRST_DAY = "2026-12-14";
  var SAVE_KEY = "arrow-escape-puzzle.app019";
  var defaults = { language: "auto", theme: "system", sound: true, vibration: true, motion: true };
  function dailyPuzzle(catalog, day) {
    const offset = dayIndex(day) - dayIndex(FIRST_DAY);
    return offset < 0 ? void 0 : catalog.daily[offset % catalog.daily.length];
  }
  function newSession(puzzle, mode, day, now = () => globalThis.crypto.randomUUID()) {
    return { id: now(), puzzleId: puzzle.id, mode, dayKey: day ?? null, removedIds: [], misses: 0, hints: 0, activeMs: 0, status: "active" };
  }
  var sessionKey = (s) => s.mode === "daily" ? s.dayKey : s.puzzleId;
  var nat = (n) => Number.isSafeInteger(n) && n >= 0;
  var object = (x) => x && typeof x === "object" && !Array.isArray(x);
  function check(test) {
    if (!test) throw Error("Invalid APP-019 save");
  }
  function validResult(r) {
    return object(r) && typeof r.id === "string" && nat(r.ms) && typeof r.perfect === "boolean";
  }
  function createProgress(storage, catalog) {
    const puzzles = new Map([...catalog.classic, ...catalog.daily, catalog.tutorial].map((p) => [p.id, p]));
    const classic = new Set(catalog.classic.map((p) => p.id));
    const initial = () => ({
      version: 1,
      catalogVersion: catalog.version,
      sessions: {},
      cleared: {},
      daily: {},
      recent: null,
      settings: { ...defaults },
      adState: { pending: 0, lastBreak: 0, highWater: 0 },
      tutorialState: "new"
    });
    function validate(s) {
      check(s.catalogVersion === catalog.version && object(s.sessions) && object(s.cleared) && object(s.daily) && object(s.settings));
      check(["new", "seen"].includes(s.tutorialState));
      check(["auto", "ja", "en"].includes(s.settings.language) && ["system", "light", "dark"].includes(s.settings.theme));
      for (const k of ["sound", "vibration", "motion"]) check(typeof s.settings[k] === "boolean");
      for (const [key, session] of Object.entries(s.sessions)) {
        check(object(session) && typeof session.id === "string" && session.id.length > 0);
        const puzzle = puzzles.get(session.puzzleId);
        check(puzzle && sessionKey(session) === key && Array.isArray(session.removedIds) && session.removedIds.length < puzzle.arrows.length && session.status === "active");
        check(["misses", "hints", "activeMs"].every((k) => nat(session[k])));
        check(session.mode === "daily" ? dailyPuzzle(catalog, key)?.id === puzzle.id : session.dayKey === null && (session.mode === "classic" ? classic.has(key) : session.mode === "tutorial" && key === catalog.tutorial.id));
        check(replay(puzzle, session.removedIds));
      }
      for (const [key, r] of Object.entries(s.cleared)) check(classic.has(key) && validResult(r));
      for (const [key, r] of Object.entries(s.daily)) check(dailyPuzzle(catalog, key) && validResult(r));
      check(s.recent === null || typeof s.recent === "string" && Object.hasOwn(s.sessions, s.recent));
      check(object(s.adState) && ["pending", "lastBreak", "highWater"].every((k) => nat(s.adState[k])) && s.adState.lastBreak <= s.adState.highWater);
    }
    const primary = createVersionedStore({ store: storage, key: SAVE_KEY, currentVersion: 1, validators: { 1: validate }, createInitial: initial });
    const backupKey = SAVE_KEY + ".previous";
    let raw = null, storedRaw = null, locked = false;
    function load() {
      try {
        storedRaw = storage.getItem(SAVE_KEY);
        if (storedRaw === null && storage.getItem(backupKey) !== null) throw Error("Primary save is missing");
        const state = primary.read();
        raw = storedRaw;
        return { state };
      } catch {
        try {
          let primaryShape;
          try {
            primaryShape = JSON.parse(storedRaw);
          } catch {
          }
          check(!(primaryShape?.version > 1 || primaryShape?.catalogVersion > catalog.version));
          raw = storage.getItem(backupKey);
          check(raw !== null);
          const state = JSON.parse(raw);
          check(state.version === 1);
          validate(state);
          return { state, recovered: true };
        } catch {
          locked = true;
          return { state: initial(), damaged: true };
        }
      }
    }
    return {
      load,
      puzzles,
      save(state) {
        if (locked || storage.getItem(SAVE_KEY) !== storedRaw) throw Error("Save needs recovery or reload");
        validate(state);
        if (raw !== null) storage.setItem(backupKey, raw);
        primary.write(state);
        raw = storedRaw = JSON.stringify(state);
      },
      reset() {
        check(locked);
        const state = initial();
        const damaged = JSON.stringify([storage.getItem(SAVE_KEY), storage.getItem(backupKey)]);
        const archive = SAVE_KEY + ".damaged." + crypto.randomUUID();
        storage.setItem(archive, damaged);
        primary.write(state);
        raw = storedRaw = JSON.stringify(state);
        locked = false;
        return state;
      }
    };
  }
  function complete(state, session, now = Date.now()) {
    const key = sessionKey(session);
    if (state.sessions[key]?.id !== session.id) return { changed: false, opportunity: false };
    delete state.sessions[key];
    if (state.recent === key) state.recent = Object.keys(state.sessions).at(-1) ?? null;
    if (session.mode === "tutorial") {
      state.tutorialState = "seen";
      return { changed: true, opportunity: false };
    }
    const table = session.mode === "daily" ? state.daily : state.cleared;
    const prior = table[key];
    const perfect = session.misses === 0;
    table[key] = { id: prior?.id ?? session.id, ms: Math.min(prior?.ms ?? Infinity, session.activeMs), perfect: perfect || Boolean(prior?.perfect) };
    if (prior || session.mode !== "classic") return { changed: true, opportunity: false };
    const ad = state.adState;
    const count = Object.keys(state.cleared).length;
    const monotonic = now >= ad.highWater;
    ad.highWater = Math.max(now, ad.highWater);
    if (count <= 3) {
      ad.lastBreak = ad.highWater;
      return { changed: true, opportunity: false };
    }
    ad.pending++;
    return { changed: true, opportunity: monotonic && isAdBreakAllowed({ events: ad.pending, lastShown: ad.lastBreak, now, minCompletedActions: 3, cooldownMs: 3e5 }) };
  }
  var latestDay = () => localDay();

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\ambient-audio.mjs
  function allowAmbientWebAudio(nav, { requireAmbient = false } = {}) {
    if (!nav) return false;
    try {
      if (nav.audioSession) {
        nav.audioSession.type = "ambient";
        return nav.audioSession.type === "ambient";
      }
      const ua = nav.userAgent ?? "", platform = nav.platform ?? "";
      const appleMobile = /iPhone|iPad|iPod/i.test(ua) || /Mac/i.test(platform + " " + ua) && nav.maxTouchPoints > 1;
      return !requireAmbient && !appleMobile && /Windows|Win32|Linux|Android|Macintosh|MacIntel|CrOS/i.test(ua + " " + platform);
    } catch {
      return false;
    }
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\game-feedback.mjs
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
  function createGameAudio(env = globalThis) {
    let context;
    let generation = 0;
    const active = /* @__PURE__ */ new Set();
    function stop() {
      generation++;
      for (const tone of active) {
        try {
          tone.stop();
        } catch {
        }
      }
      active.clear();
    }
    async function play(settings, notes, { gap = 0.075, duration = 0.16, volume = 0.045 } = {}) {
      if (!settings?.sound || !env.AudioContext) {
        stop();
        return false;
      }
      if (!Array.isArray(notes) || !notes.length || notes.length > 32 || notes.some((n) => !Number.isFinite(n) || n < 20 || n > 2e4) || !Number.isFinite(gap) || gap < 0 || gap > 1 || !Number.isFinite(duration) || duration < 0.04 || duration > 1 || !Number.isFinite(volume) || volume <= 1e-3 || volume > 0.1) return false;
      stop();
      const ticket = generation;
      try {
        if (!allowAmbientWebAudio(env.navigator, { requireAmbient: true })) return false;
        context ??= new env.AudioContext();
        await context.resume();
        if (ticket !== generation || !settings.sound || !allowAmbientWebAudio(env.navigator, { requireAmbient: true })) return false;
        for (const [i, n] of notes.entries()) {
          const start2 = context.currentTime + i * gap;
          const tone = context.createOscillator(), gain = context.createGain();
          tone.type = "sine";
          tone.frequency.value = n;
          gain.gain.setValueAtTime(1e-3, start2);
          gain.gain.exponentialRampToValueAtTime(volume, start2 + 0.02);
          gain.gain.exponentialRampToValueAtTime(1e-3, start2 + duration);
          tone.connect(gain);
          gain.connect(context.destination);
          active.add(tone);
          tone.onended = () => {
            active.delete(tone);
            tone.disconnect();
            gain.disconnect();
          };
          tone.start(start2);
          tone.stop(start2 + duration + 0.01);
        }
        return true;
      } catch {
        stop();
        return false;
      }
    }
    return { play, stop };
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\strings.mjs
  var pairs = {
    title: ["\u77E2\u5370\u307B\u3069\u304D\u30D1\u30BA\u30EB", "Arrow Untangle"],
    subtitle: ["\u30EA\u30DC\u30F3\u306E\u5148\u3092\u898B\u3066\u3001\u3059\u3079\u3066\u307B\u3069\u3053\u3046\u3002", "Follow the ribbon tips and untangle them all."],
    play: ["\u30D1\u30BA\u30EB\u3092\u59CB\u3081\u308B", "Start puzzle"],
    resume: ["\u7D9A\u304D\u304B\u3089", "Continue"],
    stages: ["\u30B9\u30C6\u30FC\u30B8\u9078\u629E", "Stage select"],
    stageHelp: ["5\u3064\u306E\u96E3\u6613\u5EA6\u304B\u3089\u9078\u3076", "Choose from five difficulties"],
    daily: ["\u30C7\u30A4\u30EA\u30FC", "Daily"],
    today: ["\u4ECA\u65E5\u306E\u30D1\u30BA\u30EB", "Today\u2019s puzzle"],
    calendar: ["\u30AB\u30EC\u30F3\u30C0\u30FC", "Calendar"],
    records: ["\u8A18\u9332", "Records"],
    settings: ["\u8A2D\u5B9A", "Settings"],
    home: ["\u30DB\u30FC\u30E0", "Home"],
    back: ["\u623B\u308B", "Back"],
    pause: ["\u4E00\u6642\u505C\u6B62", "Pause"],
    continue: ["\u518D\u958B", "Resume"],
    tutorial: ["\u904A\u3073\u65B9", "How to play"],
    skip: ["\u30B9\u30AD\u30C3\u30D7", "Skip"],
    coach0: ["\u5149\u3063\u3066\u3044\u308B\u30EA\u30DC\u30F3\u3092\u30BF\u30C3\u30D7\u3002\u5148\u7AEF\u306E\u9032\u8DEF\u3092\u5225\u306E\u30EA\u30DC\u30F3\u304C\u3075\u3055\u3044\u3067\u3044\u307E\u3059\u3002", "Tap the highlighted ribbon. Another ribbon is in its way."],
    coach1: ["\u5149\u3063\u3066\u3044\u308B\u30EA\u30DC\u30F3\u3092\u30BF\u30C3\u30D7\u3002\u5148\u7AEF\u304B\u3089\u76E4\u5916\u307E\u3067\u7A7A\u3044\u3066\u3044\u308C\u3070\u8131\u51FA\u3057\u307E\u3059\u3002", "Tap the highlighted ribbon. It can escape when its path is clear."],
    coach2: ["\u3075\u3055\u3044\u3067\u3044\u305F\u30EA\u30DC\u30F3\u304C\u6D88\u3048\u307E\u3057\u305F\u3002\u6B8B\u308A\u3082\u5168\u90E8\u5916\u3057\u307E\u3057\u3087\u3046\u3002", "The blocker is gone. Remove the remaining ribbons."],
    blocked: ["\u9032\u8DEF\u304C\u3075\u3055\u304C\u3063\u3066\u3044\u307E\u3059", "The way is blocked"],
    hinted: ["\u5149\u3063\u3066\u3044\u308B\u30EA\u30DC\u30F3\u304C\u8131\u51FA\u3067\u304D\u307E\u3059", "The highlighted ribbon can escape"],
    left: ["\u6B8B\u308A", "Remaining"],
    misses: ["\u30DF\u30B9", "Mistakes"],
    hint: ["\u30D2\u30F3\u30C8", "Hint"],
    fit: ["\u5168\u4F53\u8868\u793A", "Fit board"],
    zoom: ["\u62E1\u5927", "Zoom"],
    reset: ["\u3084\u308A\u76F4\u3059", "Restart"],
    resetMessage: ["\u3053\u306E\u30D1\u30BA\u30EB\u3092\u6700\u521D\u304B\u3089\u3084\u308A\u76F4\u3057\u307E\u3059\u304B\uFF1F", "Restart this puzzle from the beginning?"],
    cancel: ["\u30AD\u30E3\u30F3\u30BB\u30EB", "Cancel"],
    clear: ["\u30AF\u30EA\u30A2\uFF01", "Puzzle cleared!"],
    next: ["\u6B21\u306E\u30B9\u30C6\u30FC\u30B8", "Next stage"],
    time: ["\u30D7\u30EC\u30A4\u6642\u9593", "Play time"],
    perfect: ["\u30CE\u30FC\u30DF\u30B9", "No mistakes"],
    total: ["\u30AF\u30EA\u30A2\u6E08\u307F", "Cleared"],
    best: ["\u6700\u77ED\u30BF\u30A4\u30E0", "Best time"],
    streak: ["\u9023\u7D9A\u30AF\u30EA\u30A2", "Daily streak"],
    days: ["\u65E5", "days"],
    practiceDone: ["\u904A\u3073\u65B9\u3092\u30DE\u30B9\u30BF\u30FC\uFF01", "You\u2019re ready to play!"],
    sound: ["\u52B9\u679C\u97F3", "Sound"],
    vibration: ["\u632F\u52D5", "Vibration"],
    motion: ["\u6F14\u51FA", "Motion"],
    theme: ["\u5916\u89B3", "Appearance"],
    system: ["\u30B7\u30B9\u30C6\u30E0\u306B\u5408\u308F\u305B\u308B", "Follow system"],
    light: ["\u30E9\u30A4\u30C8", "Light"],
    dark: ["\u30C0\u30FC\u30AF", "Dark"],
    language: ["\u8A00\u8A9E", "Language"],
    privacy: ["\u30D7\u30E9\u30A4\u30D0\u30B7\u30FC", "Privacy"],
    support: ["\u30B5\u30DD\u30FC\u30C8", "Support"],
    version: ["\u30D0\u30FC\u30B8\u30E7\u30F3", "Version"],
    ads: ["\u5E83\u544A\u524A\u9664", "Remove ads"],
    restore: ["\u8CFC\u5165\u3092\u5FA9\u5143", "Restore purchases"],
    webPurchase: ["\u3053\u306E\u8A66\u904A\u7248\u306E\u5E83\u544A\u3068\u8CFC\u5165\u306F\u7121\u52B9\u3067\u3059\u3002", "Ads and purchases are disabled in this preview."],
    mock: ["\u5E83\u544A\u67A0\u30D7\u30EC\u30D3\u30E5\u30FC", "Ad space preview"],
    saveError: ["\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3002\u5225\u30BF\u30D6\u3067\u306E\u5909\u66F4\u3084\u7AEF\u672B\u306E\u7A7A\u304D\u5BB9\u91CF\u3092\u78BA\u8A8D\u3057\u3066\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "Could not save. Check for changes in another tab or free space, then reload."],
    recovered: ["\u30D0\u30C3\u30AF\u30A2\u30C3\u30D7\u304B\u3089\u9032\u6357\u3092\u8AAD\u307F\u8FBC\u307F\u307E\u3057\u305F\u3002", "Progress loaded from backup."],
    damaged: ["\u4FDD\u5B58\u30C7\u30FC\u30BF\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002", "Saved progress could not be read."],
    resetData: ["\u4FDD\u5B58\u30C7\u30FC\u30BF\u306E\u521D\u671F\u5316", "Reset saved progress"],
    resetDataMessage: ["\u7834\u640D\u3057\u305F\u30C7\u30FC\u30BF\u3092\u9000\u907F\u3057\u3001\u65B0\u3057\u3044\u9032\u6357\u3067\u59CB\u3081\u307E\u3059\u304B\uFF1F", "Keep a copy of the damaged data and start with fresh progress?"],
    previous: ["\u524D\u306E\u6708", "Previous month"],
    following: ["\u6B21\u306E\u6708", "Next month"],
    board: ["\u30D1\u30BA\u30EB\u76E4\u9762", "Puzzle board"],
    arrow: ["\u30EA\u30DC\u30F3", "Ribbon"],
    range: ["\u30B9\u30C6\u30FC\u30B8\u7BC4\u56F2", "Stage range"],
    locked: ["\u672A\u89E3\u653E", "Locked"],
    loadError: ["\u30D1\u30BA\u30EB\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u30DA\u30FC\u30B8\u3092\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "Could not load puzzles. Reload the page to try again."]
  };
  var translations = Object.fromEntries(["ja", "en"].map((lang, i) => [lang, Object.fromEntries(Object.entries(pairs).map(([key, values]) => [key, values[i]]))]));
  var levels = { ja: ["\u304B\u3093\u305F\u3093", "\u3075\u3064\u3046", "\u3080\u305A\u304B\u3057\u3044", "\u4E0A\u7D1A", "\u6FC0\u30E0\u30BA"], en: ["Easy", "Normal", "Hard", "Expert", "Extreme"] };

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\screens.mjs
  var icons = { settings: "\u2699", stages: "\u25A6", daily: "\u25C7", calendar: "\u25A1", records: "\u25CE" };
  var fmt = (ms) => Math.floor(ms / 6e4) + ":" + String(Math.floor(ms / 1e3) % 60).padStart(2, "0");
  var btn = (action, title, classes = "", attrs = "") => '<button type="button" class="' + classes + '" data-action="' + action + '" ' + attrs + ">" + title + "</button>";
  function renderScreen(screen, { t, locale, state, groups, tier, range, month, puzzle, session, result, label, unlocked, bestNext, puzzles }) {
    const heading = (title, back = "home", right = "") => '<header class="top">' + btn(back, "\u2039", "icon", 'aria-label="' + t.back + '"') + '<h1 tabindex="-1">' + title + "</h1><div>" + right + "</div></header>";
    const tile = (action, title, desc = "") => btn(action, '<span class="tile-icon" aria-hidden="true">' + icons[action] + "</span><span><strong>" + title + "</strong>" + (desc ? "<small>" + desc + "</small>" : "") + '</span><span class="chevron" aria-hidden="true">\u203A</span>', "tile");
    const row = (label2, value) => '<div class="option-row"><dt>' + label2 + "</dt><dd>" + value + "</dd></div>";
    switch (screen) {
      case "home": {
        const recent = state.sessions[state.recent];
        const detail = recent?.mode === "daily" ? recent.dayKey : recent?.mode === "tutorial" || state.tutorialState === "new" ? t.tutorial : label(recent ? puzzles.get(recent.puzzleId) : bestNext());
        return '<header class="home-top"><span class="progress">' + t.total + " <strong>" + Object.keys(state.cleared).length + "</strong> / " + groups.flat().length + "</span>" + btn("settings", icons.settings, "icon", 'aria-label="' + t.settings + '"') + '</header><section class="hero"><img src="./arrow-mark.svg?_previewAsset=3" width="106" height="106" alt=""><h1 tabindex="-1">' + t.title + "</h1><p>" + t.subtitle + '</p></section><div class="home-actions">' + btn("play", "<strong>" + (recent ? t.resume : t.play) + "</strong><small>" + detail + "</small>", "primary play") + tile("stages", t.stages, t.stageHelp) + '<div class="home-grid">' + tile("daily", t.daily, t.today) + tile("calendar", t.calendar) + tile("records", t.records) + "</div></div>";
      }
      case "stages": {
        const group = groups[tier];
        return heading(t.stages) + '<div class="level-picker">' + groups.map((g, i) => btn(
          "tier:" + i,
          "<strong>" + levels[locale][i] + "</strong><small>" + g.filter((p) => state.cleared[p.id]).length + " / " + g.length + "</small>",
          "level",
          'aria-pressed="' + (tier === i) + '"'
        )).join("") + '</div><label class="option-row">' + t.range + '<select id="range">' + Array.from({ length: Math.ceil(group.length / 25) }, (_, i) => '<option value="' + i * 25 + '" ' + (i * 25 === range ? "selected" : "") + ">" + (i * 25 + 1) + "\u2013" + Math.min(i * 25 + 25, group.length) + "</option>").join("") + '</select></label><div class="stage-grid">' + group.slice(range, range + 25).map((p, i) => {
          const n = range + i + 1, cleared = Boolean(state.cleared[p.id]), open = unlocked(p);
          return btn(
            "stage:" + p.id,
            n + (cleared ? '<span aria-hidden="true">\u2713</span>' : ""),
            cleared ? "stage done" : "stage",
            (open ? "" : "disabled ") + 'aria-label="' + n + (cleared ? " " + t.total : open ? "" : " " + t.locked) + '"'
          );
        }).join("") + "</div>";
      }
      case "game": {
        const title = session.mode === "tutorial" ? t.tutorial : session.mode === "daily" ? t.daily + " \xB7 " + session.dayKey : label(puzzle);
        return heading(title, "exit-game", btn("pause", "\u2161", "icon", 'aria-label="' + t.pause + '"')) + '<div class="meters"><span>' + t.left + ' <strong id="remaining" aria-live="polite"></strong></span><span>' + t.misses + ' <strong id="misses"></strong></span></div><div class="clear-progress" role="progressbar" aria-label="' + t.total + '" aria-valuemin="0" aria-valuemax="' + puzzle.arrows.length + '" aria-valuenow="0"><span></span></div><div class="board-shell" data-dense="' + (puzzle.arrows.length >= 60) + '"><div id="board" tabindex="-1" role="group" aria-label="' + t.board + '"></div></div><p id="game-message" role="status"></p><div class="game-controls">' + btn("hint", t.hint) + btn("zoom", t.zoom) + btn("fit", t.fit) + btn("reset", t.reset) + "</div>" + (session.mode === "tutorial" ? btn("skip", t.skip, "skip") : "");
      }
      case "clear": {
        const practice = result.mode === "tutorial";
        const next = result.mode === "classic" && groups[puzzle.difficulty][groups[puzzle.difficulty].indexOf(puzzle) + 1];
        return heading(practice ? t.tutorial : t.clear) + '<section class="clear-card"><div class="celebration" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="success" aria-hidden="true">\u2713</div><h2>' + (practice ? t.practiceDone : result.mode === "daily" ? result.dayKey : label(puzzle)) + "</h2>" + (practice ? "" : "<p>" + t.time + " <strong>" + fmt(result.activeMs) + "</strong>\u3000" + (result.misses ? t.misses + " " + result.misses : t.perfect) + "</p>") + '<div class="clear-actions">' + (next ? btn("stage:" + next.id, t.next, "primary") : btn("home", t.home, "primary")) + (result.mode === "classic" ? btn("stages", t.stages) : result.mode === "daily" ? btn("calendar", t.calendar) : "") + (next ? btn("home", t.home) : "") + "</div></section>";
      }
      case "calendar": {
        const today = latestDay(), first = month + "-01", date = /* @__PURE__ */ new Date(first + "T00:00:00Z");
        const days = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
        const title = new Intl.DateTimeFormat(locale, { year: "numeric", month: "long", timeZone: "UTC" }).format(date);
        const weekdays = locale === "ja" ? ["\u65E5", "\u6708", "\u706B", "\u6C34", "\u6728", "\u91D1", "\u571F"] : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
        return heading(t.calendar) + '<div class="month">' + btn("month:-1", "\u2039", "icon", 'aria-label="' + t.previous + '" ' + (month <= FIRST_DAY.slice(0, 7) ? "disabled" : "")) + "<h2>" + title + "</h2>" + btn("month:1", "\u203A", "icon", 'aria-label="' + t.following + '" ' + (month >= today.slice(0, 7) ? "disabled" : "")) + '</div><div class="calendar">' + weekdays.map((day) => "<span>" + day + "</span>").join("") + "<span></span>".repeat(date.getUTCDay()) + Array.from({ length: days }, (_, i) => {
          const day = shiftDay(first, i), done = Object.hasOwn(state.daily, day);
          return btn(
            "day:" + day,
            i + 1 + (done ? '<small aria-hidden="true">\u2713</small>' : ""),
            done ? "date done" : "date",
            (day > today || day < FIRST_DAY ? "disabled " : "") + 'aria-label="' + day + (done ? " " + t.total : "") + '" ' + (day === today ? 'aria-current="date"' : "")
          );
        }).join("") + "</div>";
      }
      case "records": {
        const daily = Object.values(state.daily), classic = Object.values(state.cleared), entries = [...daily, ...classic];
        const streak = consecutiveDays(latestDay(), (d) => Object.hasOwn(state.daily, d));
        return heading(t.records) + '<dl class="record-card">' + row(t.stages, classic.length + " / " + groups.flat().length) + row(t.daily, daily.length) + row(t.perfect, entries.filter((r) => r.perfect).length) + row(t.best, entries.length ? fmt(entries.reduce((ms, r) => Math.min(ms, r.ms), Infinity)) : "\u2014") + row(t.streak, streak + " " + t.days) + "</dl>";
      }
      case "settings": {
        const check2 = (k) => '<label class="option-row">' + t[k] + '<input type="checkbox" data-setting="' + k + '" ' + (state.settings[k] ? "checked" : "") + "></label>";
        const select = (k, options) => '<label class="option-row">' + t[k] + '<select data-setting="' + k + '">' + Object.entries(options).map(([key, value]) => '<option value="' + key + '" ' + (state.settings[k] === key ? "selected" : "") + ">" + value + "</option>").join("") + "</select></label>";
        return heading(t.settings) + '<div class="settings-card">' + select("language", { auto: t.system, ja: "\u65E5\u672C\u8A9E", en: "English" }) + select("theme", { system: t.system, light: t.light, dark: t.dark }) + check2("sound") + check2("vibration") + check2("motion") + '</div><div class="settings-card">' + btn("tutorial", t.tutorial, "setting-link") + btn("buy", t.ads, "setting-link", "disabled") + btn("restore", t.restore, "setting-link", "disabled") + '<p class="footnote">' + t.webPurchase + '</p></div><div class="settings-card"><a id="privacy-link" href="https://arakiyuuta0314-sketch.github.io/app-legal-pages/privacy/" target="_blank" rel="noopener noreferrer">' + t.privacy + '</a><a id="support-link" href="https://arakiyuuta0314-sketch.github.io/" target="_blank" rel="noopener noreferrer">' + t.support + '</a><p class="footnote">' + t.version + " 1.0</p></div>";
      }
      case "recovery":
        return '<h1 tabindex="-1">' + t.damaged + "</h1>" + btn("reset-data", t.resetData, "primary");
    }
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\app.mjs
  var pages = ["home", "stages", "calendar", "records", "settings"];
  async function start({ native = false } = {}) {
    const root = document.querySelector("main"), banner = document.querySelector("#banner");
    const feedback = createFeedback({ toastNode: document.querySelector("#toast") });
    const audio = createGameAudio();
    let catalog;
    try {
      const response = await fetch("./catalog.json?_previewAsset=3");
      if (!response.ok) throw Error("Catalog unavailable");
      catalog = await response.json();
    } catch {
      root.textContent = translations[navigator.language.startsWith("ja") ? "ja" : "en"].loadError;
      return;
    }
    const store = createProgress(localStorage, catalog), loaded = store.load();
    let state = loaded.state;
    let screen = "home", tier = 0, range = 0, month = latestDay().slice(0, 7), gameReturn = "home";
    let session, puzzle, view, result, since = null, leaving = false, confirming = false, blockReleaseClick = false;
    let t, locale;
    let lastEscape = 0, streak = 0;
    const groups = levels.en.map((_, i) => catalog.classic.filter((p) => p.difficulty === i));
    function localize() {
      locale = state.settings.language === "auto" ? navigator.language.startsWith("ja") ? "ja" : "en" : state.settings.language;
      t = translations[locale];
      document.documentElement.lang = locale;
      document.documentElement.dataset.theme = state.settings.theme;
      document.documentElement.dataset.motion = state.settings.motion ? "on" : "off";
      document.title = t.title;
      banner.textContent = t.mock;
      banner.hidden = native;
    }
    function edit(fn) {
      const next = structuredClone(state);
      fn(next);
      try {
        store.save(next);
        state = next;
        return true;
      } catch {
        feedback.notify(t.saveError);
        return false;
      }
    }
    function clockStop() {
      if (since === null || !session) return;
      session = { ...session, activeMs: session.activeMs + Math.max(0, Math.floor(performance.now() - since)) };
      since = null;
    }
    function clockStart() {
      if (since === null && screen === "game" && !document.hidden && !confirming && !leaving) since = performance.now();
    }
    function persistTime() {
      if (since === null) return;
      clockStop();
      if (state.sessions[sessionKey(session)]?.id === session.id) {
        const snapshot = session;
        edit((s) => {
          s.sessions[sessionKey(snapshot)] = snapshot;
        });
      }
    }
    const index = (p) => groups[p.difficulty].indexOf(p);
    const unlocked = (p) => index(p) === 0 || Boolean(state.cleared[groups[p.difficulty][index(p) - 1].id]);
    const label = (p) => levels[locale][p.difficulty] + " " + (index(p) + 1);
    const bestNext = () => groups[tier].find((p) => !state.cleared[p.id] && unlocked(p)) ?? groups[tier].at(-1);
    function message(text) {
      root.querySelector("#game-message").textContent = text;
    }
    function updateGame() {
      const current = board(puzzle, session.removedIds);
      root.querySelector("#remaining").textContent = current.arrows.length;
      root.querySelector("#misses").textContent = session.misses;
      const progress = root.querySelector(".clear-progress");
      progress.setAttribute("aria-valuenow", session.removedIds.length);
      progress.firstElementChild.style.width = session.removedIds.length / puzzle.arrows.length * 100 + "%";
      if (session.mode !== "tutorial" || !current.arrows.length) return;
      const first = current.arrows.find((a) => a.id === 0);
      if (first && current.blocker(first) && !session.misses && !session.removedIds.length) {
        view.mark(first, null, false);
        message(t.coach0);
        return;
      }
      view.mark(current.hint());
      message(session.removedIds.length ? t.coach2 : t.coach1);
    }
    function draw() {
      localize();
      root.dataset.screen = screen;
      root.innerHTML = renderScreen(screen, { t, locale, state, groups, tier, range, month, puzzle, session, result, label, unlocked, bestNext, puzzles: store.puzzles });
      if (screen !== "game") return;
      view = createBoard(root.querySelector("#board"), puzzle, {
        activate: attempt,
        motion: () => motionEnabled(state.settings),
        label: (a) => {
          if (!a) return t.board;
          const [dx, dy] = direction(a.cells);
          const heading = dx === 1 ? ["\u53F3", "right"] : dx === -1 ? ["\u5DE6", "left"] : dy === 1 ? ["\u4E0B", "down"] : ["\u4E0A", "up"];
          return t.arrow + " " + (a.id + 1) + " \xB7 " + heading[locale === "ja" ? 0 : 1];
        }
      });
      for (const id of session.removedIds) view.remove(puzzle.arrows.find((a) => a.id === id));
      updateGame();
    }
    function go(next) {
      if (screen === "game" && next !== "game") persistTime();
      screen = next;
      draw();
      window.scrollTo(0, 0);
      root.querySelector("h1")?.focus({ preventScroll: true });
      clockStart();
    }
    function begin(p, mode = "classic", day = null, from = "home") {
      if (!p) return;
      const key = day ?? p.id, next = state.sessions[key] ?? newSession(p, mode, day);
      if (!edit((s) => {
        delete s.sessions[key];
        s.sessions[key] = next;
        s.recent = key;
      })) return;
      puzzle = p;
      session = next;
      lastEscape = 0;
      streak = 0;
      gameReturn = ["calendar", "stages", "settings"].includes(from) ? from : "home";
      go("game");
    }
    function attempt(id) {
      if (screen !== "game" || leaving || confirming || document.hidden) return;
      const current = board(puzzle, session.removedIds), arrow = current.arrows.find((a) => a.id === id);
      if (!arrow) return;
      const blocker = current.blocker(arrow);
      clockStop();
      const next = { ...session };
      if (blocker) next.misses++;
      else next.removedIds = [...next.removedIds, id];
      const finished = next.removedIds.length === puzzle.arrows.length;
      if (!edit((s) => {
        if (finished) complete(s, next);
        else s.sessions[sessionKey(next)] = next;
      })) {
        clockStart();
        return;
      }
      session = next;
      view.clearMarks();
      if (blocker) {
        lastEscape = 0;
        streak = 0;
        updateGame();
        if (session.mode === "tutorial") message(t.blocked + " \xB7 " + t.coach1);
        else message(t.blocked);
        view.mark(arrow, blocker);
        clockStart();
        return;
      }
      view.remove(arrow, true);
      updateGame();
      const now = performance.now();
      streak = lastEscape && now - lastEscape < 850 ? Math.min(6, streak + 1) : 1;
      lastEscape = now;
      if (session.mode !== "tutorial") message("");
      const remaining = root.querySelector("#remaining");
      if (motionEnabled(state.settings)) {
        remaining.classList.remove("count-pop");
        void remaining.offsetWidth;
        remaining.classList.add("count-pop");
      }
      const note = 523.25 * Math.pow(2, (streak - 1) / 12);
      void audio.play(state.settings, finished ? [523, 659, 784, 1046] : [note, note * 1.5], { gap: 0.042, duration: finished ? 0.2 : 0.09, volume: 0.055 });
      vibrate(state.settings, finished ? [22, 35, 22] : 12);
      if (!finished) {
        clockStart();
        return;
      }
      leaving = true;
      result = next;
      blockReleaseClick = true;
      const finish = () => {
        root.classList.remove("flash");
        go("clear");
        leaving = false;
      };
      if (motionEnabled(state.settings)) {
        root.classList.add("flash");
        setTimeout(finish, 450);
      } else finish();
    }
    async function ask(title, text, accept = title, cancel = t.cancel, danger = true) {
      confirming = true;
      persistTime();
      try {
        return await feedback.confirmAction({ title, message: text, acceptLabel: accept, cancelLabel: cancel, danger });
      } finally {
        confirming = false;
        clockStart();
      }
    }
    root.addEventListener("pointerdown", () => {
      blockReleaseClick = false;
    }, { capture: true });
    root.addEventListener("click", async (event) => {
      if (blockReleaseClick && event.detail !== 0) {
        blockReleaseClick = false;
        event.preventDefault();
        return;
      }
      const button = event.target.closest("button[data-action]");
      if (!button || button.disabled || leaving || confirming) return;
      const [action, value] = button.dataset.action.split(":");
      if (action === "play") {
        const recent = state.sessions[state.recent];
        if (recent) begin(store.puzzles.get(recent.puzzleId), recent.mode, recent.dayKey);
        else if (state.tutorialState === "new") begin(catalog.tutorial, "tutorial");
        else begin(bestNext());
      } else if (action === "tutorial") begin(catalog.tutorial, "tutorial", null, "settings");
      else if (action === "daily" || action === "day") {
        const day = value ?? latestDay();
        if (day <= latestDay()) begin(dailyPuzzle(catalog, day), "daily", day, screen);
      } else if (action === "stage") {
        const p = store.puzzles.get(value);
        if (p && unlocked(p)) {
          tier = p.difficulty;
          range = Math.floor(index(p) / 25) * 25;
          begin(p, "classic", null, "stages");
        }
      } else if (action === "tier") {
        tier = Number(value);
        range = 0;
        go("stages");
        root.querySelector('[aria-pressed="true"]')?.focus();
      } else if (action === "month") {
        const base = /* @__PURE__ */ new Date(month + "-01T00:00:00Z");
        base.setUTCMonth(base.getUTCMonth() + Number(value));
        month = base.toISOString().slice(0, 7);
        go("calendar");
      } else if (action === "hint") {
        const hint = board(puzzle, session.removedIds).hint(), next = { ...session, hints: session.hints + 1 };
        if (hint && edit((s) => {
          s.sessions[sessionKey(next)] = next;
        })) {
          session = next;
          view.mark(hint);
          message(t.hinted);
        }
      } else if (action === "fit") view.reset();
      else if (action === "zoom") view.zoomIn();
      else if (action === "exit-game") go(gameReturn);
      else if (action === "pause") {
        if (await ask(t.pause, t.continue + " / " + t.home, t.home, t.continue, false)) go("home");
      } else if (action === "reset" && await ask(t.reset, t.resetMessage)) {
        const next = newSession(puzzle, session.mode, session.dayKey);
        if (edit((s) => {
          s.sessions[sessionKey(next)] = next;
          s.recent = sessionKey(next);
        })) {
          clockStop();
          session = next;
          go("game");
        }
      } else if (action === "skip") {
        if (edit((s) => {
          delete s.sessions.tutorial;
          if (s.recent === "tutorial") s.recent = Object.keys(s.sessions).at(-1) ?? null;
          s.tutorialState = "seen";
        })) go(gameReturn);
      } else if (action === "reset-data" && await ask(t.resetData, t.resetDataMessage)) {
        try {
          state = store.reset();
          go("home");
        } catch {
          feedback.notify(t.saveError);
        }
      } else if (pages.includes(action)) go(action);
    });
    root.addEventListener("change", (e) => {
      if (e.target.id === "range") {
        range = Number(e.target.value);
        go("stages");
        root.querySelector("#range")?.focus();
        return;
      }
      const key = e.target.dataset.setting;
      if (!key) return;
      const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
      if (edit((s) => {
        s.settings[key] = value;
      })) {
        if (key === "sound" && !value) audio.stop();
        draw();
        root.querySelector('[data-setting="' + key + '"]')?.focus();
      }
    });
    function background() {
      persistTime();
      audio.stop();
    }
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) background();
      else clockStart();
    });
    window.addEventListener("pagehide", background);
    window.addEventListener("pageshow", clockStart);
    go(loaded.damaged ? "recovery" : "home");
    if (loaded.recovered) feedback.notify(t.recovered);
    if (!native && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js?_previewAsset=3").catch(() => {
    });
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\main.mjs
  start();
})();
