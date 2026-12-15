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

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\satin.mjs
  var ns = "http://www.w3.org/2000/svg";
  var el = (tag, attrs) => {
    const e = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    return e;
  };
  var unit = (a, b) => {
    let x = b[0] - a[0], y = b[1] - a[1], l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  };
  var path = (p) => p.map(([x, y], i) => (i ? "L" : "M") + x.toFixed(3) + " " + y.toFixed(3)).join("");
  function samples(points) {
    const pts = points.filter((p, i) => !i || Math.hypot(p[0] - points[i - 1][0], p[1] - points[i - 1][1]) > 1e-5);
    const out = [pts[0]];
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1], u = unit(b, a), v = unit(b, c);
      if (Math.abs(u[0] * v[1] - u[1] * v[0]) < 0.01) {
        out.push(b);
        continue;
      }
      const r = Math.min(0.47, Math.hypot(a[0] - b[0], a[1] - b[1]) * 0.49, Math.hypot(c[0] - b[0], c[1] - b[1]) * 0.49);
      const l = [b[0] + u[0] * r, b[1] + u[1] * r], h = [b[0] + v[0] * r, b[1] + v[1] * r];
      const center2 = [b[0] + (u[0] + v[0]) * r, b[1] + (u[1] + v[1]) * r];
      const a0 = Math.atan2(l[1] - center2[1], l[0] - center2[0]), a1 = Math.atan2(h[1] - center2[1], h[0] - center2[0]);
      const delta = Math.atan2(Math.sin(a1 - a0), Math.cos(a1 - a0));
      for (let j = 0; j <= 8; j++) {
        const q2 = a0 + delta * j / 8;
        out.push([center2[0] + r * Math.cos(q2), center2[1] + r * Math.sin(q2)]);
      }
    }
    out.push(pts.at(-1));
    return out;
  }
  function offset(p, n, z) {
    return p.map(([x, y], i) => {
      const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], u = unit(a, b);
      const cut = i === 0 ? 0.23 * (1 - Math.min(1, Math.abs(n) / 0.4)) : -0;
      return [x - u[1] * n + z[0] + u[0] * cut, y + u[0] * n + z[1] + u[1] * cut];
    });
  }
  function shape(p, l, r, z = [0, 0]) {
    return path([...offset(p, l, z), ...offset(p, r, z).reverse()]) + "Z";
  }
  var hex = (s) => s.match(/\w\w/g).map((n) => parseInt(n, 16));
  function shade(c, k) {
    const target = k >= 0 ? [255, 248, 230] : [30, 19, 31];
    return "#" + c.map((v, i) => Math.round(v + (target[i] - v) * Math.abs(k)).toString(16).padStart(2, "0")).join("");
  }
  var bands = [[-0.4, -0.37, -0.26], [-0.37, -0.31, 0.12], [-0.31, -0.23, 0.19], [-0.23, -0.11, 0.25], [-0.11, 0.04, 0.22], [0.04, 0.17, 0.12], [0.17, 0.28, 0.06], [0.28, 0.35, -0.04], [0.35, 0.385, -0.15], [0.385, 0.4, -0.25]];
  function satinMarkup(points, color, mode = "silk", tip = true) {
    const p = samples(points), c = hex(color), style = mode === "matte" ? 0.6 : 1;
    const paths = [{ d: shape(p, -0.416, 0.416, [0.035, 0.1]), fill: "#342439", opacity: 0.16 }, { d: shape(p, -0.416, 0.416, [0.015, 0.042]), fill: shade(c, -0.32) }, { d: shape(p, -0.404, 0.404), fill: shade(c, -0.12) }];
    for (const [a, b, k] of bands) paths.push({ d: shape(p, a - 4e-3, b + 4e-3), fill: shade(c, k * style) });
    for (const q2 of [-0.335, 0.335]) paths.push({ d: path(offset(p, q2, [0, 0])), fill: "none", stroke: shade(c, 0.5), "stroke-width": ".018", opacity: 0.75 });
    const [x, y] = p.at(-1), [dx, dy] = unit(p.at(-2), p.at(-1));
    const at = (u, v) => [x + dx * u - dy * v, y + dy * u + dx * v];
    if (tip) {
      paths.push({ d: path([at(-0.23, -0.4), at(0.07, -0.4), at(0.42, 0), at(0.07, 0.4), at(-0.23, 0.4)]) + "Z", fill: shade(c, -0.13) });
      paths.push({ d: path([at(-0.17, -0.33), at(0.045, -0.33), at(0.34, 0), at(0.045, 0.33), at(-0.17, 0.33)]) + "Z", fill: shade(c, 0.15) });
      paths.push({ d: path([at(-0.105, -0.19), at(0.13, 0), at(-0.105, 0.19)]), fill: "none", stroke: "#fffaf2", "stroke-width": ".085", "stroke-linecap": "round", "stroke-linejoin": "round" });
    }
    return paths;
  }
  function satinGroup(points, color, mode = "silk") {
    const g = el("g", { "aria-hidden": "true", class: "satin-surface" });
    const paint = (pts) => {
      const parts = satinMarkup(pts, color, mode);
      while (g.children.length < parts.length) g.append(el("path", {}));
      parts.forEach((a, i) => {
        for (const [k, v] of Object.entries(a)) g.children[i].setAttribute(k, v);
      });
    };
    paint(points);
    return { g, paint };
  }
  function satinThumbnail(p, mode = "silk") {
    return '<svg viewBox="-.4 -.4 ' + (p.width + 0.8) + " " + (p.height + 0.8) + '" aria-hidden="true">' + p.arrows.map((a) => satinMarkup(a.cells.map(([x, y]) => [x + 0.5, y + 0.5]), p.palette[a.colorSlot], mode, false).map((o) => "<path " + Object.entries(o).map(([k, v]) => k + '="' + v + '"').join(" ") + "/>").join("")).join("") + "</svg>";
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
    for (const [key3, value] of Object.entries(attributes)) node.setAttribute(key3, value);
    return node;
  }
  var center = ([x, y]) => [x + 0.5, y + 0.5];
  var pathData = (pts) => pts.map(([x, y], i) => (i ? "L" : "M") + x + " " + y).join(" ");
  function rounded(pts, r = 0.28) {
    if (pts.length < 3) return pathData(pts);
    let d = "M" + pts[0].join(" ");
    for (let i = 1; i < pts.length - 1; i++) {
      const a = pts[i - 1], b = pts[i], c = pts[i + 1];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.hypot(c[0] - b[0], c[1] - b[1]);
      if (l < 1e-4 || m < 1e-4) continue;
      const k = Math.min(r, l / 2, m / 2);
      d += "L" + [b[0] + (a[0] - b[0]) * k / l, b[1] + (a[1] - b[1]) * k / l].join(" ") + "Q" + b.join(" ") + " " + [b[0] + (c[0] - b[0]) * k / m, b[1] + (c[1] - b[1]) * k / m].join(" ");
    }
    return d + "L" + pts.at(-1).join(" ");
  }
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
  function createBoard(host, puzzle, { activate, label, motion, trial = false, premium = false, material = "silk" }) {
    const image = svg("svg", { viewBox: "0 0 " + puzzle.width + " " + puzzle.height, "aria-label": label() });
    const guides = svg("g", { "aria-hidden": "true" }), layer = svg("g");
    const groups = /* @__PURE__ */ new Map(), paths = /* @__PURE__ */ new Map();
    const dense = puzzle.arrows.length >= 60;
    const art2 = trial && puzzle.artwork;
    const half = art2 ? 0.4 : trial ? 0.3 : dense ? 0.225 : 0.285;
    if (art2) host.dataset.artwork = "true";
    if (trial) host.dataset.trial = "true";
    const line = art2 ? (pts) => rounded(pts, 0.4) : trial ? rounded : pathData;
    const slot = (a) => a.colorSlot ?? a.id % colors.length;
    const ribbonColor = (a) => puzzle.palette?.[slot(a)];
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
      const shape2 = headShape(x, y, dx, dy, half);
      const d = line(points);
      const group = svg("g", { class: "arrow " + colors[slot(a)], role: "button", tabindex: "0", "aria-label": label(a), "data-arrow": a.id });
      if (art2) group.style.color = ribbonColor(a);
      if (premium) group.append(satinGroup(points, ribbonColor(a), material).g);
      else if (art2) group.append(svg("path", { d, class: "art-ribbon-shadow" }));
      if (!premium) group.append(svg("path", { d, class: "ribbon-edge" }), svg("path", { d, class: "shaft" }), svg("path", { d, class: "ribbon-sheen" }), svg("path", { d: foldData(points, half), class: "ribbon-fold" }), svg("path", { d: tailShape(points, half), class: "ribbon-tail" }), svg("path", { d: pathData(shape2) + "Z", class: "tip ribbon-tip" }), svg("path", { d: directionMark(x, y, dx, dy, half), class: "ribbon-direction" }));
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
      const line2 = svg("path", { d: pathData([[x, y], end]), class: "mark " + (blocker ? "blocked" : "route") });
      image.insertBefore(line2, layer);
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
      const color = colors[slot(arrow)];
      const track = [...points];
      const edge = dx > 0 ? puzzle.width - x : dx < 0 ? x : dy > 0 ? puzzle.height - y : y;
      const travel = Math.ceil(edge) + points.length + 1;
      for (let i = 1; i <= travel + 1; i++) track.push([x + dx * i, y + dy * i]);
      const flight = svg("g", { class: "escape-flight " + color });
      if (art2) flight.style.color = ribbonColor(arrow);
      const halo = svg("path", { class: "escape-halo" });
      const edgePath = svg("path", { class: "ribbon-edge" });
      const ghost = svg("path", { class: "shaft escape-shaft" });
      const sheen = svg("path", { class: "ribbon-sheen" });
      const folds = svg("path", { class: "ribbon-fold" });
      const tail = svg("path", { class: "ribbon-tail" });
      const head = svg("path", { class: "tip ribbon-tip escape-head" });
      const mark2 = svg("path", { class: "ribbon-direction" });
      const satin = premium ? satinGroup(points, ribbonColor(arrow), material) : null;
      if (satin) flight.append(satin.g);
      else flight.append(halo, edgePath, ghost, sheen, folds, tail, head, mark2);
      effects.append(flight);
      const burst = (bx, by) => {
        const g = svg("g", { class: "escape-burst " + color });
        if (art2) g.style.color = ribbonColor(arrow);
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
      if (!premium) burst(x, y);
      const duration = Math.min(410, Math.max(235, 190 + travel * 6));
      const start2 = performance.now();
      let atEdge = false;
      function frame(now) {
        const t = Math.max(0, Math.min(1, (now - start2) / duration));
        const offset2 = (0.32 * t + 0.68 * t * t) * travel;
        if (!atEdge && offset2 >= edge) {
          atEdge = true;
          if (!premium) burst(x + dx * Math.max(0, edge - 0.3), y + dy * Math.max(0, edge - 0.3));
        }
        if (t === 1 || !host.isConnected || !motion()) {
          flight.remove();
          return;
        }
        const i = Math.floor(offset2), fraction = offset2 - i;
        const slice = track.slice(i + 1, i + points.length);
        const mix = (a, b) => [a[0] + (b[0] - a[0]) * fraction, a[1] + (b[1] - a[1]) * fraction];
        const last = i + points.length - 1;
        const tip = mix(track[last], track[last + 1]);
        const moving = [mix(track[i], track[i + 1]), ...slice, tip];
        if (satin) {
          satin.paint(moving);
          requestAnimationFrame(frame);
          return;
        }
        const d = line(moving);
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
  function createVersionedStore({ store, key: key3, currentVersion, validators, migrations = {}, createInitial }) {
    if (!store || !["getItem", "setItem", "removeItem"].every((x) => typeof store[x] === "function"))
      throw new TypeError("Migration: Storage API required");
    if (typeof key3 !== "string" || !/^[A-Za-z0-9_.-]{3,160}$/.test(key3))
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
        throw new Error("Migration: malformed stored JSON: " + key3);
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
      const backupKey = key3 + ".before-v" + result.originalVersion + "-to-v" + currentVersion;
      const existingBackup = store.getItem(backupKey);
      if (existingBackup !== null && existingBackup !== raw)
        throw new Error("Migration: existing rollback backup differs, refusing overwrite");
      if (existingBackup === null) store.setItem(backupKey, raw);
      store.setItem(key3, JSON.stringify(result.state));
      return result.state;
    }
    return {
      read() {
        const raw = store.getItem(key3);
        if (raw === null) {
          const initial = createInitial();
          check2(initial, currentVersion);
          return initial;
        }
        return migrateAndCommit(raw);
      },
      previewMigration() {
        const raw = store.getItem(key3);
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
        store.setItem(key3, JSON.stringify(state));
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
        store.removeItem(key3);
      },
      backupKeyFor(version) {
        return key3 + ".before-v" + version + "-to-v" + currentVersion;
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
  function dayIndex(key3) {
    if (typeof key3 !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(key3)) throw new RangeError("Invalid day");
    const d = /* @__PURE__ */ new Date(key3 + "T00:00:00Z");
    if (!Number.isFinite(+d) || d.toISOString().slice(0, 10) !== key3) throw new RangeError("Invalid day");
    return +d / DAY;
  }
  function shiftDay(key3, delta) {
    if (!Number.isSafeInteger(delta)) throw new RangeError("Invalid day offset");
    const result = new Date((dayIndex(key3) + delta) * DAY).toISOString();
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
    const offset2 = dayIndex(day) - dayIndex(FIRST_DAY);
    return offset2 < 0 ? void 0 : catalog.daily[offset2 % catalog.daily.length];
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
      for (const [key3, session] of Object.entries(s.sessions)) {
        check(object(session) && typeof session.id === "string" && session.id.length > 0);
        const puzzle = puzzles.get(session.puzzleId);
        check(puzzle && sessionKey(session) === key3 && Array.isArray(session.removedIds) && session.removedIds.length < puzzle.arrows.length && session.status === "active");
        check(["misses", "hints", "activeMs"].every((k) => nat(session[k])));
        check(session.mode === "daily" ? dailyPuzzle(catalog, key3)?.id === puzzle.id : session.dayKey === null && (session.mode === "classic" ? classic.has(key3) : session.mode === "tutorial" && key3 === catalog.tutorial.id));
        check(replay(puzzle, session.removedIds));
      }
      for (const [key3, r] of Object.entries(s.cleared)) check(classic.has(key3) && validResult(r));
      for (const [key3, r] of Object.entries(s.daily)) check(dailyPuzzle(catalog, key3) && validResult(r));
      check(s.recent === null || typeof s.recent === "string" && Object.hasOwn(s.sessions, s.recent));
      check(object(s.adState) && ["pending", "lastBreak", "highWater"].every((k) => nat(s.adState[k])) && s.adState.lastBreak <= s.adState.highWater);
    }
    const primary = createVersionedStore({ store: storage, key: SAVE_KEY, currentVersion: 1, validators: { 1: validate }, createInitial: initial });
    const backupKey = SAVE_KEY + ".previous";
    let raw = null, storedRaw = null, locked = false;
    function load3() {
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
      load: load3,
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
    const key3 = sessionKey(session);
    if (state.sessions[key3]?.id !== session.id) return { changed: false, opportunity: false };
    delete state.sessions[key3];
    if (state.recent === key3) state.recent = Object.keys(state.sessions).at(-1) ?? null;
    if (session.mode === "tutorial") {
      state.tutorialState = "seen";
      return { changed: true, opportunity: false };
    }
    const table = session.mode === "daily" ? state.daily : state.cleared;
    const prior = table[key3];
    const perfect = session.misses === 0;
    table[key3] = { id: prior?.id ?? session.id, ms: Math.min(prior?.ms ?? Infinity, session.activeMs), perfect: perfect || Boolean(prior?.perfect) };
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
  var translations = Object.fromEntries(["ja", "en"].map((lang, i) => [lang, Object.fromEntries(Object.entries(pairs).map(([key3, values]) => [key3, values[i]]))]));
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
        return '<header class="home-top"><span class="progress">' + t.total + " <strong>" + Object.keys(state.cleared).length + "</strong> / " + groups.flat().length + "</span>" + btn("settings", icons.settings, "icon", 'aria-label="' + t.settings + '"') + '</header><section class="hero"><img src="./arrow-mark.svg?_previewAsset=6" width="106" height="106" alt=""><h1 tabindex="-1">' + t.title + "</h1><p>" + t.subtitle + '</p></section><div class="home-actions">' + btn("play", "<strong>" + (recent ? t.resume : t.play) + "</strong><small>" + detail + "</small>", "primary play") + '<a class="v2-entry" href="?v2=1">' + (locale === "ja" ? "\u65B0\u3057\u3044\u30EA\u30DC\u30F3\u307B\u3069\u304D V2 \u3092\u8A66\u3059" : "Try Ribbon V2") + "</a>" + tile("stages", t.stages, t.stageHelp) + '<div class="home-grid">' + tile("daily", t.daily, t.today) + tile("calendar", t.calendar) + tile("records", t.records) + "</div></div>";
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
        const select = (k, options) => '<label class="option-row">' + t[k] + '<select data-setting="' + k + '">' + Object.entries(options).map(([key3, value]) => '<option value="' + key3 + '" ' + (state.settings[k] === key3 ? "selected" : "") + ">" + value + "</option>").join("") + "</select></label>";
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
      const response = await fetch("./catalog.json?_previewAsset=6");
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
      const key3 = day ?? p.id, next = state.sessions[key3] ?? newSession(p, mode, day);
      if (!edit((s) => {
        delete s.sessions[key3];
        s.sessions[key3] = next;
        s.recent = key3;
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
      const key3 = e.target.dataset.setting;
      if (!key3) return;
      const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
      if (edit((s) => {
        s.settings[key3] = value;
      })) {
        if (key3 === "sound" && !value) audio.stop();
        draw();
        root.querySelector('[data-setting="' + key3 + '"]')?.focus();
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
    if (!native && "serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js?_previewAsset=6").catch(() => {
    });
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\v2-catalog.mjs
  var v2Catalog = [{ "id": "v2-0-0", "version": 1, "difficulty": 0, "motif": "heart", "width": 12, "height": 14, "arrows": [{ "id": 0, "cells": [[6, 2], [5, 2], [4, 2], [3, 2], [2, 2], [1, 2], [1, 3], [2, 3], [3, 3], [4, 3], [5, 3], [6, 3]] }, { "id": 1, "cells": [[6, 4], [6, 5], [6, 6], [6, 7], [6, 8], [7, 8], [7, 7], [7, 6], [7, 5], [7, 4], [7, 3], [7, 2]] }, { "id": 2, "cells": [[2, 4], [1, 4], [1, 5], [2, 5], [3, 5], [4, 5], [4, 4], [5, 4], [5, 5], [5, 6], [5, 7], [4, 7]] }, { "id": 3, "cells": [[9, 8], [8, 8], [8, 9], [7, 9], [7, 10], [6, 10], [6, 11], [5, 11], [5, 10], [4, 10]] }, { "id": 4, "cells": [[9, 4], [10, 4], [10, 3], [10, 2], [9, 2], [8, 2], [8, 3], [8, 4], [8, 5], [9, 5]] }, { "id": 5, "cells": [[3, 9], [4, 9], [5, 9], [5, 8], [4, 8], [3, 8], [2, 8], [2, 7], [3, 7], [3, 6], [2, 6], [1, 6]] }, { "id": 6, "cells": [[8, 0], [8, 1], [7, 1], [6, 1], [5, 1]] }, { "id": 7, "cells": [[9, 7], [8, 7], [8, 6], [9, 6]] }], "proofHash": "bba86fe7b30a704abb6c79d8e56fe4a816b0f051fdcbdb52b365c36ff0ecf3be" }, { "id": "v2-0-1", "version": 1, "difficulty": 0, "motif": "flower", "width": 12, "height": 14, "arrows": [{ "id": 0, "cells": [[7, 11], [6, 11], [6, 10], [6, 9], [6, 8], [6, 7], [6, 6], [6, 5], [5, 5], [5, 6], [5, 7]] }, { "id": 1, "cells": [[9, 6], [10, 6], [10, 7], [9, 7], [8, 7], [8, 6]] }, { "id": 2, "cells": [[2, 3], [2, 4], [3, 4], [4, 4], [4, 5]] }, { "id": 3, "cells": [[5, 8], [4, 8], [3, 8], [3, 9], [2, 9], [2, 10]] }, { "id": 4, "cells": [[7, 10], [7, 9], [7, 8], [7, 7], [7, 6], [7, 5], [7, 4], [6, 4], [6, 3], [6, 2], [7, 2]] }], "proofHash": "cd1a9d73b844d7b70fac41d6801296d0755f9ae0a6406a52c32008c1d24c93e3" }, { "id": "v2-0-2", "version": 1, "difficulty": 0, "motif": "butterfly", "width": 12, "height": 14, "arrows": [{ "id": 0, "cells": [[6, 4], [6, 3], [6, 2], [6, 1], [5, 1], [5, 2], [5, 3], [5, 4], [5, 5], [6, 5], [7, 5], [8, 5]] }, { "id": 1, "cells": [[9, 6], [8, 6], [7, 6], [6, 6], [5, 6], [4, 6], [4, 7], [5, 7], [6, 7], [7, 7], [8, 7], [9, 7]] }, { "id": 2, "cells": [[3, 11], [3, 10], [3, 9], [4, 9], [5, 9], [6, 9], [6, 10], [7, 10], [7, 9], [7, 8], [6, 8], [5, 8]] }, { "id": 3, "cells": [[2, 5], [1, 5], [1, 4], [2, 4], [2, 3], [2, 2], [3, 2], [3, 3], [3, 4], [3, 5], [4, 5], [4, 4]] }, { "id": 4, "cells": [[7, 4], [8, 4], [8, 3], [7, 3], [7, 2], [8, 2], [9, 2], [9, 3], [9, 4], [9, 5], [10, 5], [10, 4]] }, { "id": 5, "cells": [[4, 8], [3, 8], [3, 7], [3, 6], [2, 6], [2, 7]] }, { "id": 6, "cells": [[8, 8], [8, 9], [8, 10], [8, 11], [7, 11], [6, 11], [6, 12]] }], "proofHash": "6ac24a1852a671bdc95cda6fe0e576362b216f907fddd723cfaf47d139103b20" }, { "id": "v2-0-3", "version": 1, "difficulty": 0, "motif": "gift", "width": 12, "height": 14, "arrows": [{ "id": 0, "cells": [[4, 9], [4, 10], [4, 11], [3, 11], [2, 11], [2, 10], [3, 10], [3, 9], [2, 9], [2, 8], [2, 7], [3, 7]] }, { "id": 1, "cells": [[10, 4], [9, 4], [9, 5], [8, 5], [8, 4], [8, 3], [9, 3], [9, 2], [8, 2], [7, 2], [7, 3], [7, 4]] }, { "id": 2, "cells": [[8, 1], [7, 1], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [7, 5], [7, 6], [7, 7], [7, 8], [7, 9]] }, { "id": 3, "cells": [[5, 11], [6, 11], [7, 11], [8, 11], [8, 10], [8, 9], [8, 8], [8, 7], [8, 6], [9, 6], [9, 7], [9, 8]] }, { "id": 4, "cells": [[1, 3], [2, 3], [3, 3], [4, 3], [4, 4], [5, 4], [5, 3], [5, 2], [4, 2], [3, 2], [2, 2]] }, { "id": 5, "cells": [[6, 9], [6, 8], [6, 7], [6, 6], [5, 6], [4, 6], [3, 6], [2, 6], [2, 5], [3, 5], [3, 4], [2, 4]] }], "proofHash": "9aa8f5a34a26f590ff60c12b63ce63240d9fad11f19ddd9a9bfbef5962e96623" }, { "id": "v2-0-4", "version": 1, "difficulty": 0, "motif": "leaf", "width": 12, "height": 14, "arrows": [{ "id": 0, "cells": [[4, 7], [4, 8], [4, 9], [4, 10], [3, 10], [2, 10], [2, 11], [3, 11], [4, 11], [5, 11], [5, 10], [5, 9]] }, { "id": 1, "cells": [[4, 5], [5, 5], [6, 5], [6, 4], [6, 3], [6, 2], [7, 2], [8, 2], [8, 1], [9, 1], [9, 2], [9, 3]] }, { "id": 2, "cells": [[7, 9], [7, 8], [7, 7], [7, 6], [7, 5], [7, 4], [7, 3], [8, 3], [8, 4]] }, { "id": 3, "cells": [[6, 10], [6, 9], [6, 8], [5, 8], [5, 7], [6, 7], [6, 6], [5, 6]] }, { "id": 4, "cells": [[9, 4], [9, 5], [8, 5], [8, 6], [8, 7], [8, 8]] }, { "id": 5, "cells": [[2, 8], [2, 9], [3, 9], [3, 8], [3, 7], [3, 6], [3, 5]] }], "proofHash": "ce0ae9cf252f79fc5d88dcb99ef03adcc1a5a06e2cee9e845ed40394bdb6b35c" }, { "id": "v2-0-5", "version": 1, "difficulty": 0, "motif": "star", "width": 12, "height": 14, "arrows": [{ "id": 0, "cells": [[7, 10], [6, 10], [5, 10], [5, 9], [5, 8], [5, 7], [5, 6], [4, 6], [3, 6], [2, 6], [2, 5], [2, 4]] }, { "id": 1, "cells": [[10, 5], [9, 5], [9, 6], [8, 6], [8, 7], [8, 8], [8, 9], [7, 9], [6, 9], [6, 8]] }, { "id": 2, "cells": [[8, 5], [8, 4], [7, 4], [7, 5], [7, 6], [7, 7], [6, 7], [6, 6], [6, 5]] }, { "id": 3, "cells": [[5, 3], [5, 2], [6, 2], [6, 3], [6, 4], [5, 4], [4, 4], [4, 5], [3, 5], [3, 4]] }, { "id": 4, "cells": [[3, 11], [3, 10], [3, 9], [4, 9], [4, 8], [3, 8]] }], "proofHash": "86bcaf4c4dc3fa338f8f0062ba4df2cea4a21ef2fb81e9bc35644f9d2b050773" }, { "id": "v2-1-0", "version": 1, "difficulty": 1, "motif": "heart", "width": 15, "height": 17, "arrows": [{ "id": 0, "cells": [[1, 5], [1, 4], [1, 3], [1, 2], [2, 2], [2, 1], [3, 1], [3, 2], [3, 3], [3, 4], [3, 5], [3, 6]] }, { "id": 1, "cells": [[12, 5], [12, 4], [12, 3], [12, 2], [12, 1], [11, 1], [11, 2], [11, 3], [11, 4], [11, 5], [11, 6], [11, 7]] }, { "id": 2, "cells": [[7, 6], [7, 7], [7, 8], [8, 8], [8, 7], [8, 6], [8, 5], [8, 4], [8, 3], [7, 3], [6, 3], [6, 4]] }, { "id": 3, "cells": [[10, 11], [9, 11], [8, 11], [8, 10], [9, 10], [10, 10], [10, 9], [9, 9], [8, 9], [7, 9], [7, 10]] }, { "id": 4, "cells": [[8, 13], [7, 13], [6, 13], [6, 12], [5, 12], [5, 11], [5, 10], [5, 9], [5, 8], [5, 7], [4, 7], [4, 8]] }, { "id": 5, "cells": [[2, 5], [2, 6], [1, 6], [1, 7], [2, 7], [3, 7], [3, 8], [2, 8], [2, 9], [3, 9], [4, 9], [4, 10]] }, { "id": 6, "cells": [[11, 9], [12, 9], [12, 8], [12, 7], [13, 7], [13, 6], [13, 5], [13, 4], [13, 3], [13, 2]] }, { "id": 7, "cells": [[6, 11], [6, 10], [6, 9], [6, 8], [6, 7], [6, 6], [5, 6], [4, 6], [4, 5], [4, 4], [4, 3], [4, 2]] }, { "id": 8, "cells": [[11, 8], [10, 8], [10, 7], [10, 6], [10, 5]] }, { "id": 9, "cells": [[9, 8], [9, 7], [9, 6], [9, 5], [9, 4], [10, 4], [10, 3], [10, 2], [10, 1]] }], "proofHash": "7b4535f150b9e4851a321c61f098df2edc46124de86ad7b0951482f2b9974408" }, { "id": "v2-1-1", "version": 1, "difficulty": 1, "motif": "flower", "width": 15, "height": 17, "arrows": [{ "id": 0, "cells": [[6, 10], [6, 9], [6, 8], [6, 7], [6, 6], [5, 6], [4, 6], [3, 6], [3, 5], [3, 4], [4, 4]] }, { "id": 1, "cells": [[8, 10], [8, 11], [7, 11], [7, 12], [8, 12], [8, 13], [8, 14], [9, 14], [9, 13], [9, 12]] }, { "id": 2, "cells": [[7, 4], [7, 5], [7, 6], [7, 7], [7, 8], [7, 9], [8, 9], [8, 8], [8, 7]] }, { "id": 3, "cells": [[4, 7], [5, 7], [5, 8], [5, 9], [5, 10], [4, 10]] }, { "id": 4, "cells": [[12, 8], [12, 9], [11, 9], [10, 9], [9, 9], [9, 8], [9, 7], [10, 7], [11, 7], [12, 7]] }, { "id": 5, "cells": [[8, 3], [8, 4], [8, 5], [9, 5], [9, 4], [9, 3], [9, 2], [8, 2]] }, { "id": 6, "cells": [[3, 10], [3, 11], [4, 11], [4, 12]] }], "proofHash": "8df573fdaca17b2ce957914405e34ea1d4b2281a284f2a914f707299b4aa9e52" }, { "id": "v2-1-2", "version": 1, "difficulty": 1, "motif": "butterfly", "width": 15, "height": 17, "arrows": [{ "id": 0, "cells": [[3, 3], [4, 3], [5, 3], [5, 4], [5, 5], [5, 6], [5, 7], [6, 7], [7, 7], [8, 7], [9, 7], [9, 6]] }, { "id": 1, "cells": [[12, 8], [12, 7], [12, 6], [12, 5], [12, 4], [12, 3], [11, 3], [11, 4], [11, 5], [11, 6], [11, 7], [11, 8]] }, { "id": 2, "cells": [[10, 7], [10, 8], [9, 8], [9, 9], [10, 9], [11, 9], [11, 10], [11, 11], [10, 11], [9, 11], [8, 11], [7, 11]] }, { "id": 3, "cells": [[4, 9], [5, 9], [5, 8], [4, 8], [3, 8], [2, 8], [2, 7], [3, 7], [3, 6], [3, 5], [3, 4], [2, 4]] }, { "id": 4, "cells": [[10, 10], [9, 10], [8, 10], [7, 10], [6, 10], [5, 10], [4, 10], [4, 11], [5, 11], [6, 11], [6, 12]] }, { "id": 5, "cells": [[3, 9], [3, 10], [3, 11], [3, 12], [4, 12], [4, 13], [4, 14], [5, 14]] }, { "id": 6, "cells": [[10, 13], [11, 13], [11, 12], [10, 12], [9, 12], [9, 13], [9, 14], [10, 14]] }, { "id": 7, "cells": [[7, 12], [8, 12], [8, 13], [7, 13], [7, 14]] }, { "id": 8, "cells": [[7, 4], [8, 4], [8, 5], [8, 6], [7, 6], [6, 6], [6, 5], [6, 4]] }], "proofHash": "fa5f043c8db3901f324280a661a8b9291a365b504e11a1710da2d604e1413615" }, { "id": "v2-1-3", "version": 1, "difficulty": 1, "motif": "gift", "width": 15, "height": 17, "arrows": [{ "id": 0, "cells": [[4, 4], [4, 5], [4, 6], [4, 7], [3, 7], [3, 8], [3, 9], [4, 9], [5, 9], [5, 8], [5, 7], [5, 6]] }, { "id": 1, "cells": [[7, 14], [6, 14], [6, 13], [6, 12], [6, 11], [6, 10], [6, 9], [6, 8], [6, 7], [7, 7], [8, 7], [9, 7]] }, { "id": 2, "cells": [[11, 11], [11, 12], [11, 13], [11, 14], [10, 14], [10, 13], [10, 12], [10, 11], [10, 10], [10, 9], [9, 9], [9, 10]] }, { "id": 3, "cells": [[5, 3], [5, 2], [5, 1], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6], [7, 6], [7, 5], [7, 4]] }, { "id": 4, "cells": [[4, 13], [3, 13], [2, 13], [2, 14], [3, 14], [4, 14], [5, 14], [5, 13], [5, 12], [4, 12], [3, 12]] }, { "id": 5, "cells": [[8, 13], [7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [7, 8], [8, 8], [9, 8], [10, 8], [10, 7]] }, { "id": 6, "cells": [[11, 7], [12, 7], [12, 6], [11, 6], [10, 6], [9, 6], [9, 5], [9, 4], [9, 3], [8, 3], [7, 3], [7, 2]] }, { "id": 7, "cells": [[9, 2], [8, 2], [8, 1], [9, 1], [10, 1], [10, 2], [10, 3], [10, 4], [11, 4]] }, { "id": 8, "cells": [[4, 1], [4, 2], [4, 3], [3, 3], [3, 4], [3, 5], [3, 6], [2, 6]] }, { "id": 9, "cells": [[2, 4], [2, 5], [1, 5], [1, 4]] }, { "id": 10, "cells": [[12, 9], [12, 8], [11, 8], [11, 9], [11, 10], [12, 10], [12, 11], [12, 12]] }, { "id": 11, "cells": [[2, 12], [2, 11], [3, 11], [4, 11], [5, 11], [5, 10], [4, 10], [3, 10]] }, { "id": 12, "cells": [[10, 5], [11, 5], [12, 5], [12, 4], [13, 4]] }], "proofHash": "43ca45b3da91535da0a4725a9b1629f07e259ebbbe8b00afc442f1ebe1a3a9d3" }, { "id": "v2-1-4", "version": 1, "difficulty": 1, "motif": "leaf", "width": 15, "height": 17, "arrows": [{ "id": 0, "cells": [[5, 6], [5, 7], [5, 8], [5, 9], [5, 10], [6, 10], [6, 9], [6, 8], [6, 7], [6, 6], [6, 5], [6, 4]] }, { "id": 1, "cells": [[5, 15], [4, 15], [4, 14], [3, 14], [2, 14], [2, 13], [2, 12], [2, 11], [3, 11], [4, 11], [5, 11], [6, 11]] }, { "id": 2, "cells": [[7, 6], [7, 5], [7, 4], [8, 4], [8, 5], [8, 6], [8, 7], [9, 7], [9, 6], [9, 5], [9, 4]] }, { "id": 3, "cells": [[12, 2], [12, 3], [11, 3], [11, 4], [11, 5], [11, 6], [11, 7], [10, 7], [10, 8], [10, 9], [10, 10]] }, { "id": 4, "cells": [[7, 13], [6, 13], [5, 13], [4, 13], [3, 13], [3, 12], [4, 12], [5, 12], [6, 12], [7, 12], [8, 12]] }, { "id": 5, "cells": [[10, 6], [10, 5], [10, 4], [10, 3], [10, 2], [11, 2], [11, 1], [10, 1]] }, { "id": 6, "cells": [[9, 1], [9, 2], [9, 3], [8, 3], [7, 3]] }, { "id": 7, "cells": [[4, 6], [4, 7], [4, 8], [4, 9], [4, 10], [3, 10], [3, 9]] }, { "id": 8, "cells": [[8, 11], [7, 11], [7, 10], [8, 10], [8, 9], [7, 9], [7, 8], [8, 8], [9, 8], [9, 9], [9, 10]] }], "proofHash": "fb91800b15f22d8dac52e0dde247406ac304c90c8646f0f1611ccaccca4eb388" }, { "id": "v2-1-5", "version": 1, "difficulty": 1, "motif": "star", "width": 15, "height": 17, "arrows": [{ "id": 0, "cells": [[5, 12], [5, 11], [5, 10], [5, 9], [5, 8], [5, 7], [6, 7], [7, 7], [8, 7], [9, 7], [9, 6], [8, 6]] }, { "id": 1, "cells": [[8, 2], [8, 3], [8, 4], [8, 5], [9, 5], [10, 5], [10, 6], [11, 6], [12, 6], [12, 7], [11, 7], [11, 8]] }, { "id": 2, "cells": [[7, 2], [7, 3], [7, 4], [7, 5], [7, 6], [6, 6], [5, 6], [4, 6], [4, 7], [3, 7]] }, { "id": 3, "cells": [[3, 12], [4, 12], [4, 11], [4, 10], [4, 9], [4, 8], [3, 8]] }, { "id": 4, "cells": [[10, 8], [10, 9], [10, 10], [9, 10], [8, 10], [7, 10], [7, 11], [8, 11], [9, 11], [10, 11]] }, { "id": 5, "cells": [[8, 9], [8, 8], [7, 8], [6, 8], [6, 9], [6, 10], [6, 11], [6, 12]] }, { "id": 6, "cells": [[2, 7], [2, 6], [3, 6], [3, 5], [4, 5], [5, 5], [6, 5], [6, 4], [6, 3]] }], "proofHash": "231a4db07181a71ada7e2645411f5e3f8f423e713bb954d54ecd868b580d73a7" }, { "id": "v2-2-0", "version": 1, "difficulty": 2, "motif": "heart", "width": 19, "height": 21, "arrows": [{ "id": 0, "cells": [[15, 3], [14, 3], [13, 3], [12, 3], [11, 3], [10, 3], [10, 4], [10, 5], [10, 6], [10, 7], [11, 7], [12, 7]] }, { "id": 1, "cells": [[6, 11], [7, 11], [8, 11], [9, 11], [10, 11], [10, 10], [9, 10], [8, 10], [7, 10], [6, 10], [5, 10], [5, 11]] }, { "id": 2, "cells": [[14, 11], [13, 11], [12, 11], [11, 11], [11, 10], [12, 10], [12, 9], [11, 9], [10, 9], [9, 9], [8, 9], [7, 9]] }, { "id": 3, "cells": [[6, 12], [6, 13], [6, 14], [7, 14], [7, 13], [7, 12], [8, 12], [9, 12], [10, 12], [11, 12], [11, 13], [11, 14]] }, { "id": 4, "cells": [[8, 6], [8, 5], [7, 5], [6, 5], [5, 5], [4, 5], [3, 5], [2, 5], [2, 6], [2, 7], [2, 8], [2, 9]] }, { "id": 5, "cells": [[8, 7], [7, 7], [7, 6], [6, 6], [6, 7], [6, 8], [7, 8], [8, 8], [9, 8], [10, 8], [11, 8], [12, 8]] }, { "id": 6, "cells": [[12, 4], [13, 4], [14, 4], [15, 4], [16, 4], [16, 3], [16, 2], [15, 2], [15, 1], [14, 1], [13, 1]] }, { "id": 7, "cells": [[5, 9], [5, 8], [5, 7], [5, 6], [4, 6], [4, 7], [4, 8], [4, 9], [4, 10], [4, 11], [3, 11]] }, { "id": 8, "cells": [[10, 14], [10, 15], [11, 15], [12, 15], [12, 14], [12, 13], [12, 12], [13, 12], [13, 13], [13, 14]] }, { "id": 9, "cells": [[1, 7], [1, 6], [1, 5], [1, 4], [2, 4], [3, 4], [4, 4], [5, 4], [6, 4], [7, 4], [7, 3], [6, 3]] }, { "id": 10, "cells": [[14, 10], [13, 10], [13, 9], [13, 8], [13, 7], [14, 7], [15, 7], [16, 7], [17, 7], [17, 6], [17, 5], [17, 4]] }, { "id": 11, "cells": [[14, 2], [13, 2], [12, 2], [12, 1], [11, 1]] }, { "id": 12, "cells": [[15, 11], [15, 10], [15, 9], [14, 9], [14, 8], [15, 8], [16, 8], [16, 9], [16, 10]] }, { "id": 13, "cells": [[8, 14], [8, 13], [9, 13], [9, 14], [9, 15], [8, 15], [8, 16], [9, 16]] }, { "id": 14, "cells": [[9, 3], [9, 4], [8, 4], [8, 3], [8, 2], [7, 2], [6, 2], [5, 2]] }, { "id": 15, "cells": [[3, 1], [3, 2], [2, 2], [2, 3], [3, 3], [4, 3], [4, 2]] }], "proofHash": "f4f8e557fff5896b8a3481644ef9ef967994bea3f7f698fb902928fafe80a891" }, { "id": "v2-2-1", "version": 1, "difficulty": 2, "motif": "flower", "width": 19, "height": 21, "arrows": [{ "id": 0, "cells": [[10, 8], [10, 9], [10, 10], [10, 11], [10, 12], [10, 13], [10, 14], [10, 15], [10, 16], [10, 17], [11, 17]] }, { "id": 1, "cells": [[12, 17], [12, 16], [11, 16], [11, 15], [11, 14], [11, 13], [11, 12], [11, 11], [11, 10], [11, 9], [12, 9]] }, { "id": 2, "cells": [[3, 7], [4, 7], [5, 7], [6, 7], [7, 7], [7, 8], [7, 9], [7, 10], [8, 10], [9, 10], [9, 11], [9, 12]] }, { "id": 3, "cells": [[5, 13], [5, 14], [6, 14], [6, 13], [6, 12], [5, 12], [4, 12], [4, 13], [4, 14], [4, 15]] }, { "id": 4, "cells": [[10, 6], [10, 5], [10, 4], [11, 4], [12, 4], [12, 3], [11, 3], [10, 3]] }, { "id": 5, "cells": [[9, 15], [9, 14], [9, 13], [8, 13], [8, 12], [8, 11], [7, 11], [7, 12], [7, 13]] }, { "id": 6, "cells": [[16, 9], [16, 10], [16, 11], [15, 11], [15, 10], [15, 9], [14, 9], [14, 10], [14, 11]] }, { "id": 7, "cells": [[9, 5], [9, 6], [9, 7], [9, 8], [9, 9], [8, 9], [8, 8], [8, 7]] }, { "id": 8, "cells": [[12, 11], [12, 10], [13, 10], [13, 11]] }, { "id": 9, "cells": [[5, 9], [6, 9], [6, 8], [5, 8], [4, 8]] }], "proofHash": "ee73eca1278aacfa468ac36dee831566030c22790a9e57bd20039038f587dcb8" }, { "id": "v2-2-2", "version": 1, "difficulty": 2, "motif": "butterfly", "width": 19, "height": 21, "arrows": [{ "id": 0, "cells": [[5, 16], [4, 16], [4, 15], [4, 14], [4, 13], [4, 12], [4, 11], [4, 10], [4, 9], [4, 8], [4, 7], [4, 6]] }, { "id": 1, "cells": [[15, 6], [15, 5], [15, 4], [14, 4], [14, 3], [13, 3], [13, 4], [13, 5], [13, 6], [13, 7], [14, 7], [15, 7]] }, { "id": 2, "cells": [[3, 10], [3, 9], [3, 8], [3, 7], [3, 6], [3, 5], [4, 5], [4, 4], [4, 3], [5, 3], [6, 3], [6, 4]] }, { "id": 3, "cells": [[7, 7], [7, 8], [7, 9], [8, 9], [8, 8], [8, 7], [8, 6], [8, 5], [8, 4], [8, 3], [8, 2], [9, 2]] }, { "id": 4, "cells": [[16, 7], [16, 8], [15, 8], [14, 8], [14, 9], [13, 9], [12, 9], [11, 9], [10, 9], [10, 10], [11, 10], [12, 10]] }, { "id": 5, "cells": [[10, 15], [9, 15], [8, 15], [7, 15], [7, 14], [7, 13], [7, 12], [7, 11], [7, 10], [6, 10], [6, 11], [6, 12]] }, { "id": 6, "cells": [[10, 8], [10, 7], [10, 6], [10, 5], [10, 4], [9, 4], [9, 3], [10, 3], [10, 2]] }, { "id": 7, "cells": [[14, 16], [14, 15], [14, 14], [14, 13], [13, 13], [13, 14], [13, 15], [13, 16], [13, 17], [12, 17], [11, 17], [10, 17]] }, { "id": 8, "cells": [[14, 11], [13, 11], [12, 11], [11, 11], [10, 11], [9, 11], [9, 10], [8, 10], [8, 11], [8, 12], [9, 12]] }, { "id": 9, "cells": [[12, 3], [12, 4], [12, 5], [12, 6], [11, 6], [11, 5], [11, 4]] }, { "id": 10, "cells": [[12, 12], [12, 13], [12, 14], [12, 15], [12, 16], [11, 16], [10, 16], [9, 16], [9, 17], [8, 17], [8, 18], [9, 18]] }, { "id": 11, "cells": [[6, 8], [5, 8], [5, 9], [5, 10], [5, 11], [5, 12], [5, 13], [6, 13], [6, 14], [6, 15], [6, 16], [6, 17]] }, { "id": 12, "cells": [[13, 10], [14, 10]] }], "proofHash": "a6eaf4aa10eed7ce0378c7d3412a45411c94ab16cc62bdb169b91dd41f336774" }, { "id": "v2-2-3", "version": 1, "difficulty": 2, "motif": "gift", "width": 19, "height": 21, "arrows": [{ "id": 0, "cells": [[11, 10], [11, 9], [11, 8], [10, 8], [9, 8], [9, 9], [9, 10], [9, 11], [9, 12], [9, 13], [9, 14], [9, 15]] }, { "id": 1, "cells": [[14, 12], [14, 11], [14, 10], [14, 9], [14, 8], [14, 7], [14, 6], [14, 5], [14, 4], [14, 3], [13, 3], [13, 4]] }, { "id": 2, "cells": [[11, 5], [12, 5], [13, 5], [13, 6], [13, 7], [13, 8], [13, 9], [13, 10], [13, 11], [13, 12], [13, 13], [14, 13]] }, { "id": 3, "cells": [[9, 17], [8, 17], [8, 16], [8, 15], [8, 14], [8, 13], [8, 12], [8, 11], [7, 11], [6, 11], [5, 11], [5, 12]] }, { "id": 4, "cells": [[14, 15], [14, 16], [14, 17], [13, 17], [12, 17], [11, 17], [10, 17], [10, 16], [10, 15], [10, 14], [11, 14]] }, { "id": 5, "cells": [[4, 9], [5, 9], [6, 9], [7, 9], [7, 8], [7, 7], [7, 6], [6, 6], [5, 6], [4, 6], [3, 6], [2, 6]] }, { "id": 6, "cells": [[4, 13], [3, 13], [3, 14], [4, 14], [5, 14], [6, 14], [6, 13], [6, 12], [7, 12], [7, 13], [7, 14], [7, 15]] }, { "id": 7, "cells": [[16, 6], [16, 5], [15, 5], [15, 6], [15, 7], [15, 8], [15, 9], [15, 10], [15, 11], [15, 12], [15, 13], [15, 14]] }, { "id": 8, "cells": [[5, 15], [4, 15], [3, 15], [3, 16], [4, 16], [5, 16], [6, 16], [7, 16], [7, 17], [6, 17], [5, 17]] }, { "id": 9, "cells": [[8, 6], [9, 6], [10, 6], [10, 5], [9, 5], [8, 5], [7, 5], [6, 5], [5, 5], [4, 5], [3, 5]] }, { "id": 10, "cells": [[6, 2], [7, 2], [8, 2], [8, 3], [8, 4], [7, 4], [7, 3], [6, 3], [6, 4], [5, 4], [4, 4]] }, { "id": 11, "cells": [[9, 4], [10, 4], [10, 3], [10, 2], [11, 2], [12, 2], [13, 2], [14, 2]] }, { "id": 12, "cells": [[12, 9], [12, 8], [12, 7], [11, 7], [10, 7], [9, 7], [8, 7], [8, 8], [8, 9], [8, 10], [7, 10], [6, 10]] }, { "id": 13, "cells": [[3, 9], [3, 8], [4, 8], [5, 8], [6, 8], [6, 7], [5, 7], [4, 7], [3, 7]] }], "proofHash": "773561f7ea1dfa4bbac62c4bfd59229672b8b18ddd38b96e113fbb7170731098" }, { "id": "v2-2-4", "version": 1, "difficulty": 2, "motif": "leaf", "width": 19, "height": 21, "arrows": [{ "id": 0, "cells": [[8, 5], [9, 5], [10, 5], [11, 5], [12, 5], [13, 5], [14, 5], [14, 6], [15, 6], [15, 5], [15, 4], [14, 4]] }, { "id": 1, "cells": [[6, 19], [5, 19], [4, 19], [4, 18], [4, 17], [4, 16], [4, 15], [4, 14], [4, 13], [4, 12], [4, 11], [4, 10]] }, { "id": 2, "cells": [[12, 7], [13, 7], [13, 6], [12, 6], [11, 6], [10, 6], [9, 6], [8, 6], [8, 7], [8, 8], [8, 9], [8, 10]] }, { "id": 3, "cells": [[12, 12], [13, 12], [13, 11], [12, 11], [11, 11], [10, 11], [9, 11], [8, 11], [8, 12], [8, 13], [9, 13], [10, 13]] }, { "id": 4, "cells": [[5, 11], [5, 12], [5, 13], [5, 14], [5, 15], [5, 16], [5, 17], [5, 18], [6, 18], [6, 17], [6, 16], [6, 15]] }, { "id": 5, "cells": [[10, 4], [9, 4], [9, 3], [10, 3], [11, 3], [12, 3], [13, 3], [14, 3], [14, 2], [14, 1], [13, 1], [12, 1]] }, { "id": 6, "cells": [[12, 13], [11, 13], [11, 14], [11, 15], [10, 15], [9, 15], [8, 15], [7, 15], [7, 16], [8, 16], [9, 16], [10, 16]] }, { "id": 7, "cells": [[3, 13], [3, 14], [3, 15], [3, 16], [3, 17]] }, { "id": 8, "cells": [[10, 14], [9, 14], [8, 14], [7, 14], [7, 13]] }, { "id": 9, "cells": [[6, 11], [6, 12], [7, 12], [7, 11], [7, 10], [6, 10], [5, 10], [5, 9], [6, 9], [6, 8]] }, { "id": 10, "cells": [[15, 7], [14, 7], [14, 8], [13, 8], [12, 8], [12, 9], [13, 9]] }, { "id": 11, "cells": [[10, 10], [10, 9], [9, 9], [9, 8], [9, 7], [10, 7], [11, 7], [11, 8], [11, 9], [11, 10], [12, 10], [13, 10]] }], "proofHash": "31a7ed502d8617800a202a75209113e1c5b59c016fbd7618e329f3ff2f144a0b" }, { "id": "v2-2-5", "version": 1, "difficulty": 2, "motif": "star", "width": 19, "height": 21, "arrows": [{ "id": 0, "cells": [[9, 7], [9, 8], [9, 9], [9, 10], [9, 11], [9, 12], [9, 13], [9, 14], [10, 14], [10, 15], [11, 15], [11, 14]] }, { "id": 1, "cells": [[12, 13], [11, 13], [10, 13], [10, 12], [10, 11], [10, 10], [11, 10], [12, 10], [13, 10], [14, 10], [14, 9], [14, 8]] }, { "id": 2, "cells": [[12, 12], [11, 12], [11, 11], [12, 11], [13, 11], [13, 12], [13, 13], [13, 14], [13, 15], [14, 15], [14, 16], [13, 16]] }, { "id": 3, "cells": [[5, 7], [5, 8], [5, 9], [5, 10], [6, 10], [7, 10], [7, 9], [7, 8], [7, 7], [7, 6], [7, 5], [8, 5]] }, { "id": 4, "cells": [[7, 15], [7, 14], [7, 13], [8, 13], [8, 12], [7, 12], [6, 12], [5, 12], [5, 13], [5, 14], [5, 15], [5, 16]] }, { "id": 5, "cells": [[15, 7], [14, 7], [13, 7], [13, 8], [13, 9], [12, 9], [11, 9], [11, 8], [11, 7], [10, 7], [10, 6], [10, 5]] }, { "id": 6, "cells": [[6, 13], [6, 14], [6, 15], [6, 16], [6, 17]] }, { "id": 7, "cells": [[2, 8], [2, 7], [3, 7], [3, 8], [3, 9], [3, 10], [4, 10], [4, 9]] }, { "id": 8, "cells": [[9, 3], [10, 3], [10, 2], [9, 2], [8, 2], [8, 3], [8, 4], [9, 4], [10, 4]] }, { "id": 9, "cells": [[9, 6], [8, 6], [8, 7], [8, 8], [8, 9], [8, 10], [8, 11], [7, 11], [6, 11], [5, 11]] }, { "id": 10, "cells": [[16, 7], [16, 8], [15, 8], [15, 9]] }, { "id": 11, "cells": [[12, 14], [12, 15], [12, 16], [12, 17], [13, 17]] }], "proofHash": "43c48a761d20552c6c105f91ba16aee35bfa0c1319ea4301f8e846cb51d15d45" }, { "id": "v2-3-0", "version": 1, "difficulty": 3, "motif": "heart", "width": 22, "height": 24, "arrows": [{ "id": 0, "cells": [[13, 8], [13, 9], [14, 9], [15, 9], [16, 9], [16, 8], [16, 7], [16, 6], [16, 5], [16, 4], [16, 3], [16, 2]] }, { "id": 1, "cells": [[15, 10], [14, 10], [13, 10], [12, 10], [11, 10], [10, 10], [9, 10], [8, 10], [7, 10], [7, 11], [7, 12], [8, 12]] }, { "id": 2, "cells": [[5, 9], [5, 8], [5, 7], [5, 6], [5, 5], [5, 4], [5, 3], [5, 2], [5, 1], [4, 1], [4, 2], [4, 3]] }, { "id": 3, "cells": [[11, 9], [10, 9], [9, 9], [8, 9], [7, 9], [7, 8], [7, 7], [7, 6], [7, 5], [7, 4], [7, 3]] }, { "id": 4, "cells": [[15, 7], [15, 8], [14, 8], [14, 7], [13, 7], [12, 7], [11, 7], [11, 8], [10, 8], [9, 8], [8, 8], [8, 7]] }, { "id": 5, "cells": [[12, 4], [11, 4], [10, 4], [9, 4], [8, 4], [8, 3], [8, 2], [7, 2], [7, 1], [6, 1], [6, 2], [6, 3]] }, { "id": 6, "cells": [[2, 3], [2, 4], [2, 5], [2, 6], [2, 7], [2, 8], [2, 9], [2, 10], [3, 10], [3, 9], [3, 8], [3, 7]] }, { "id": 7, "cells": [[18, 11], [18, 12], [17, 12], [16, 12], [15, 12], [14, 12], [13, 12], [12, 12], [11, 12], [10, 12], [10, 13], [11, 13]] }, { "id": 8, "cells": [[13, 13], [14, 13], [15, 13], [15, 14], [15, 15], [15, 16], [14, 16], [13, 16], [12, 16], [12, 17], [12, 18], [13, 18]] }, { "id": 9, "cells": [[12, 11], [13, 11], [14, 11], [15, 11], [16, 11], [17, 11], [17, 10], [17, 9], [17, 8], [18, 8], [19, 8], [19, 7]] }, { "id": 10, "cells": [[8, 6], [9, 6], [10, 6], [11, 6], [12, 6], [13, 6], [13, 5], [13, 4], [13, 3], [13, 2], [13, 1], [14, 1]] }, { "id": 11, "cells": [[13, 14], [12, 14], [11, 14], [11, 15], [11, 16], [11, 17], [10, 17], [9, 17], [8, 17], [7, 17]] }, { "id": 12, "cells": [[8, 13], [9, 13], [9, 14], [10, 14], [10, 15], [10, 16], [9, 16], [8, 16], [8, 15], [8, 14], [7, 14], [6, 14]] }, { "id": 13, "cells": [[5, 10], [4, 10], [4, 11], [4, 12], [4, 13], [4, 14], [5, 14], [5, 15], [6, 15], [7, 15], [7, 16], [6, 16]] }, { "id": 14, "cells": [[15, 4], [15, 5], [15, 6], [14, 6], [14, 5], [14, 4], [14, 3], [15, 3], [15, 2], [15, 1], [16, 1], [17, 1]] }, { "id": 15, "cells": [[10, 19], [11, 19], [11, 18], [10, 18], [9, 18], [8, 18]] }, { "id": 16, "cells": [[17, 14], [17, 13], [16, 13], [16, 14]] }, { "id": 17, "cells": [[18, 2], [17, 2], [17, 3], [18, 3], [19, 3], [19, 4], [18, 4], [18, 5], [19, 5]] }, { "id": 18, "cells": [[4, 9], [4, 8], [4, 7], [4, 6], [3, 6], [3, 5], [3, 4]] }, { "id": 19, "cells": [[18, 10], [18, 9], [19, 9], [19, 10]] }, { "id": 20, "cells": [[12, 2], [12, 3], [11, 3], [11, 2]] }], "proofHash": "ccf23eb8598386b4d82c4671b15d8318add5b69e22d490e5d130d788ed889da5" }, { "id": "v2-3-1", "version": 1, "difficulty": 3, "motif": "flower", "width": 22, "height": 24, "arrows": [{ "id": 0, "cells": [[13, 11], [14, 11], [15, 11], [16, 11], [17, 11], [17, 12], [17, 13], [18, 13], [18, 12], [18, 11], [18, 10], [17, 10]] }, { "id": 1, "cells": [[13, 15], [13, 14], [13, 13], [14, 13], [15, 13], [16, 13], [16, 12], [15, 12], [14, 12], [13, 12], [12, 12], [12, 13]] }, { "id": 2, "cells": [[12, 11], [12, 10], [12, 9], [12, 8], [11, 8], [10, 8], [9, 8], [9, 9], [9, 10], [9, 11], [9, 12], [9, 13]] }, { "id": 3, "cells": [[13, 18], [13, 19], [13, 20], [14, 20], [14, 19], [14, 18], [14, 17], [13, 17], [12, 17], [12, 18], [12, 19], [12, 20]] }, { "id": 4, "cells": [[9, 15], [8, 15], [7, 15], [6, 15], [5, 15], [4, 15], [4, 16], [5, 16], [6, 16], [7, 16], [8, 16]] }, { "id": 5, "cells": [[5, 9], [6, 9], [7, 9], [7, 8], [6, 8], [5, 8], [4, 8], [4, 7], [5, 7]] }, { "id": 6, "cells": [[11, 18], [11, 17], [11, 16], [11, 15], [11, 14], [11, 13], [11, 12], [11, 11], [11, 10], [11, 9], [10, 9], [10, 10]] }, { "id": 7, "cells": [[4, 6], [5, 6], [6, 6], [6, 7], [7, 7], [8, 7]] }, { "id": 8, "cells": [[13, 3], [13, 4], [13, 5], [12, 5], [11, 5], [11, 6], [12, 6], [13, 6], [14, 6], [14, 5], [14, 4]] }, { "id": 9, "cells": [[10, 16], [10, 15], [10, 14], [9, 14], [8, 14], [7, 14]] }, { "id": 10, "cells": [[8, 8], [8, 9], [8, 10], [8, 11], [8, 12], [8, 13], [7, 13], [6, 13]] }, { "id": 11, "cells": [[19, 12], [19, 11]] }], "proofHash": "f7e22dd479143bc6af7d310907e44e75c29763ee35c93fe17521823ad1911184" }, { "id": "v2-3-2", "version": 1, "difficulty": 3, "motif": "butterfly", "width": 22, "height": 24, "arrows": [{ "id": 0, "cells": [[8, 7], [8, 6], [7, 6], [6, 6], [6, 7], [6, 8], [5, 8], [4, 8], [4, 9], [5, 9], [6, 9], [7, 9]] }, { "id": 1, "cells": [[14, 8], [15, 8], [15, 7], [15, 6], [15, 5], [15, 4], [14, 4], [13, 4], [13, 5], [13, 6], [13, 7], [13, 8]] }, { "id": 2, "cells": [[13, 17], [14, 17], [15, 17], [15, 18], [15, 19], [16, 19], [16, 18], [16, 17], [16, 16], [15, 16], [14, 16], [13, 16]] }, { "id": 3, "cells": [[11, 15], [11, 14], [11, 13], [11, 12], [10, 12], [10, 11], [10, 10], [9, 10], [8, 10], [7, 10], [6, 10]] }, { "id": 4, "cells": [[16, 4], [16, 5], [16, 6], [16, 7], [16, 8], [16, 9], [17, 9], [17, 8], [17, 7]] }, { "id": 5, "cells": [[6, 18], [7, 18], [8, 18], [8, 17], [8, 16], [8, 15], [8, 14], [8, 13], [8, 12], [8, 11], [7, 11], [6, 11]] }, { "id": 6, "cells": [[11, 6], [12, 6], [12, 7], [12, 8], [11, 8], [11, 9], [12, 9], [13, 9], [13, 10], [13, 11], [13, 12], [14, 12]] }, { "id": 7, "cells": [[7, 17], [7, 16], [7, 15], [7, 14], [6, 14], [5, 14], [5, 15], [5, 16], [5, 17], [5, 18]] }, { "id": 8, "cells": [[6, 5], [7, 5], [8, 5], [8, 4], [7, 4], [6, 4], [5, 4], [5, 5], [5, 6], [5, 7], [4, 7]] }, { "id": 9, "cells": [[7, 12], [7, 13], [6, 13], [5, 13], [5, 12], [5, 11], [4, 11], [3, 11], [3, 10], [3, 9], [3, 8], [3, 7]] }, { "id": 10, "cells": [[10, 20], [10, 19], [10, 18], [10, 17], [10, 16], [10, 15], [9, 15], [9, 16], [9, 17], [9, 18]] }, { "id": 11, "cells": [[15, 9], [15, 10], [16, 10], [17, 10], [18, 10], [18, 9], [18, 8], [18, 7], [18, 6], [18, 5]] }, { "id": 12, "cells": [[4, 4], [4, 5], [4, 6], [3, 6], [3, 5]] }, { "id": 13, "cells": [[7, 7], [7, 8], [8, 8], [9, 8], [10, 8], [10, 7], [10, 6], [10, 5], [10, 4], [10, 3], [10, 2]] }, { "id": 14, "cells": [[11, 5], [11, 4]] }, { "id": 15, "cells": [[14, 13], [14, 14], [14, 15], [13, 15], [13, 14], [12, 14], [12, 15], [12, 16], [11, 16], [11, 17], [11, 18]] }, { "id": 16, "cells": [[7, 20], [8, 20], [8, 19], [7, 19], [6, 19], [6, 20]] }, { "id": 17, "cells": [[11, 19], [11, 20]] }, { "id": 18, "cells": [[14, 9], [14, 10], [14, 11], [15, 11], [15, 12], [15, 13], [16, 13]] }, { "id": 19, "cells": [[17, 12], [16, 12], [16, 11], [17, 11]] }, { "id": 20, "cells": [[16, 15], [15, 15], [15, 14], [16, 14]] }, { "id": 21, "cells": [[12, 17], [12, 18], [13, 18], [14, 18], [14, 19]] }], "proofHash": "0e8e91e75ff34b8810d773a4077df5778c7f46c047d0dbb48dc65d5173af5b28" }, { "id": "v2-3-3", "version": 1, "difficulty": 3, "motif": "gift", "width": 22, "height": 24, "arrows": [{ "id": 0, "cells": [[7, 2], [8, 2], [8, 3], [9, 3], [10, 3], [11, 3], [12, 3], [12, 4], [12, 5], [12, 6], [13, 6], [13, 5]] }, { "id": 1, "cells": [[5, 13], [5, 14], [5, 15], [5, 16], [6, 16], [7, 16], [8, 16], [9, 16], [10, 16], [11, 16], [12, 16], [13, 16]] }, { "id": 2, "cells": [[15, 11], [16, 11], [16, 12], [16, 13], [17, 13], [17, 12], [17, 11], [18, 11], [18, 10], [17, 10], [16, 10], [15, 10]] }, { "id": 3, "cells": [[9, 20], [10, 20], [10, 19], [10, 18], [10, 17], [9, 17], [8, 17], [7, 17], [6, 17], [5, 17], [4, 17], [3, 17]] }, { "id": 4, "cells": [[3, 6], [2, 6], [2, 7], [2, 8], [3, 8], [4, 8], [4, 9], [4, 10], [4, 11], [4, 12], [5, 12], [5, 11]] }, { "id": 5, "cells": [[12, 19], [12, 18], [11, 18], [11, 17], [12, 17], [13, 17], [13, 18], [14, 18], [14, 17], [14, 16], [14, 15], [14, 14]] }, { "id": 6, "cells": [[10, 7], [11, 7], [12, 7], [13, 7], [14, 7], [15, 7], [16, 7], [17, 7], [18, 7], [18, 8], [19, 8], [19, 7]] }, { "id": 7, "cells": [[11, 11], [10, 11], [9, 11], [8, 11], [7, 11], [6, 11], [6, 10], [5, 10], [5, 9], [5, 8], [5, 7], [5, 6]] }, { "id": 8, "cells": [[4, 18], [5, 18], [6, 18], [7, 18], [8, 18], [8, 19], [8, 20], [7, 20], [6, 20], [5, 20], [4, 20], [3, 20]] }, { "id": 9, "cells": [[8, 5], [9, 5], [10, 5], [10, 6], [11, 6], [11, 5], [11, 4], [10, 4], [9, 4]] }, { "id": 10, "cells": [[18, 15], [17, 15], [16, 15], [15, 15], [15, 16], [15, 17], [15, 18], [15, 19], [14, 19], [14, 20], [15, 20]] }, { "id": 11, "cells": [[12, 2], [13, 2], [14, 2], [14, 3], [14, 4], [14, 5], [14, 6], [15, 6], [15, 5]] }, { "id": 12, "cells": [[17, 18], [17, 19], [17, 20], [18, 20], [18, 19], [18, 18], [18, 17], [18, 16], [17, 16], [16, 16], [16, 17], [16, 18]] }, { "id": 13, "cells": [[9, 10], [9, 9], [8, 9], [7, 9], [6, 9], [6, 8], [6, 7], [6, 6], [6, 5], [6, 4]] }, { "id": 14, "cells": [[11, 8], [10, 8], [9, 8], [8, 8], [7, 8], [7, 7], [7, 6], [7, 5], [7, 4], [7, 3], [6, 3]] }, { "id": 15, "cells": [[15, 4], [15, 3], [15, 2], [16, 2], [16, 3], [16, 4], [16, 5], [16, 6], [17, 6], [18, 6], [19, 6]] }, { "id": 16, "cells": [[14, 11], [14, 12], [15, 12], [15, 13], [15, 14], [16, 14], [17, 14], [18, 14]] }, { "id": 17, "cells": [[12, 13], [12, 12], [12, 11], [12, 10], [11, 10], [10, 10], [10, 9], [11, 9]] }, { "id": 18, "cells": [[17, 8], [16, 8], [15, 8], [14, 8], [13, 8], [12, 8], [12, 9], [13, 9]] }, { "id": 19, "cells": [[13, 15], [13, 14], [13, 13], [13, 12], [13, 11], [13, 10], [14, 10], [14, 9], [15, 9], [16, 9], [17, 9], [18, 9]] }], "proofHash": "33525d7da212f3b59fc5e1abf01c5ed7658719ab8cd9b0dc4c74c3edf0de700c" }, { "id": "v2-3-4", "version": 1, "difficulty": 3, "motif": "leaf", "width": 22, "height": 24, "arrows": [{ "id": 0, "cells": [[6, 10], [6, 9], [7, 9], [8, 9], [9, 9], [10, 9], [11, 9], [11, 8], [11, 7], [11, 6], [11, 5], [11, 4]] }, { "id": 1, "cells": [[12, 17], [12, 16], [12, 15], [12, 14], [12, 13], [12, 12], [12, 11], [11, 11], [10, 11], [9, 11], [9, 12], [9, 13]] }, { "id": 2, "cells": [[18, 5], [18, 4], [17, 4], [16, 4], [15, 4], [14, 4], [14, 5], [14, 6], [14, 7], [14, 8], [14, 9], [14, 10]] }, { "id": 3, "cells": [[4, 18], [4, 17], [4, 16], [3, 16], [3, 17], [3, 18], [3, 19], [3, 20], [4, 20], [5, 20], [6, 20], [7, 20]] }, { "id": 4, "cells": [[5, 14], [6, 14], [7, 14], [7, 13], [7, 12], [7, 11], [7, 10], [8, 10], [8, 11], [8, 12], [8, 13], [8, 14]] }, { "id": 5, "cells": [[16, 3], [16, 2], [16, 1], [15, 1], [15, 2], [15, 3], [14, 3], [14, 2], [13, 2], [13, 3], [13, 4], [13, 5]] }, { "id": 6, "cells": [[11, 19], [11, 18], [11, 17], [11, 16], [11, 15], [11, 14], [11, 13], [11, 12], [10, 12], [10, 13]] }, { "id": 7, "cells": [[11, 3], [12, 3], [12, 4], [12, 5], [12, 6], [13, 6], [13, 7], [13, 8], [13, 9], [13, 10], [13, 11], [14, 11]] }, { "id": 8, "cells": [[17, 6], [17, 5], [16, 5], [15, 5], [15, 6], [15, 7], [15, 8], [15, 9]] }, { "id": 9, "cells": [[10, 20], [10, 19], [10, 18], [10, 17], [10, 16], [9, 16], [9, 17], [9, 18], [9, 19]] }, { "id": 10, "cells": [[18, 6], [18, 7], [17, 7], [16, 7], [16, 8], [16, 9], [16, 10], [17, 10]] }, { "id": 11, "cells": [[8, 16], [8, 15], [7, 15], [6, 15], [5, 15], [4, 15], [4, 14], [4, 13], [5, 13], [5, 12]] }, { "id": 12, "cells": [[15, 10], [15, 11], [16, 11], [16, 12], [15, 12], [14, 12], [13, 12], [13, 13], [13, 14]] }, { "id": 13, "cells": [[13, 17], [13, 16], [13, 15], [14, 15], [14, 14], [14, 13], [15, 13], [15, 14]] }, { "id": 14, "cells": [[5, 17], [6, 17], [7, 17], [8, 17], [8, 18], [8, 19], [8, 20], [8, 21], [7, 21], [6, 21], [6, 22], [5, 22]] }], "proofHash": "030dc9c068c3b96de9614557de4bd764203716bd53deb11ab851cd6b9e20c86c" }, { "id": "v2-3-5", "version": 1, "difficulty": 3, "motif": "star", "width": 22, "height": 24, "arrows": [{ "id": 0, "cells": [[16, 17], [15, 17], [14, 17], [13, 17], [12, 17], [11, 17], [10, 17], [10, 16], [10, 15], [10, 14], [10, 13], [10, 12]] }, { "id": 1, "cells": [[15, 9], [15, 10], [16, 10], [16, 9], [16, 8], [17, 8], [18, 8], [18, 9], [18, 10], [18, 11], [17, 11], [16, 11]] }, { "id": 2, "cells": [[12, 12], [12, 11], [11, 11], [10, 11], [9, 11], [9, 12], [9, 13], [9, 14], [9, 15], [8, 15], [8, 16], [8, 17]] }, { "id": 3, "cells": [[11, 12], [11, 13], [12, 13], [13, 13], [13, 12], [13, 11], [13, 10], [13, 9], [13, 8], [12, 8]] }, { "id": 4, "cells": [[7, 13], [7, 12], [6, 12], [6, 13], [6, 14], [7, 14], [8, 14], [8, 13], [8, 12], [8, 11], [7, 11], [6, 11]] }, { "id": 5, "cells": [[14, 12], [14, 11], [15, 11], [15, 12], [15, 13], [15, 14], [14, 14], [13, 14], [12, 14], [11, 14], [11, 15], [12, 15]] }, { "id": 6, "cells": [[8, 10], [9, 10], [10, 10], [11, 10], [12, 10], [12, 9], [11, 9], [10, 9], [9, 9], [8, 9], [7, 9]] }, { "id": 7, "cells": [[10, 4], [10, 3], [10, 2], [11, 2], [11, 3], [11, 4], [11, 5], [11, 6], [11, 7], [11, 8], [10, 8], [9, 8]] }, { "id": 8, "cells": [[6, 17], [6, 16], [6, 15], [7, 15], [7, 16], [7, 17], [7, 18], [7, 19], [6, 19], [5, 19]] }, { "id": 9, "cells": [[10, 7], [9, 7], [9, 6], [8, 6], [8, 7], [8, 8], [7, 8], [6, 8], [6, 9], [6, 10], [5, 10], [4, 10]] }, { "id": 10, "cells": [[13, 6], [13, 7], [12, 7], [12, 6], [12, 5], [12, 4]] }, { "id": 11, "cells": [[4, 9], [5, 9], [5, 8], [4, 8], [3, 8], [3, 9]] }], "proofHash": "d5d44daa5711bf818a5362ee96b989ada063e33a2a7ea9ac164aa26dbab2b631" }, { "id": "v2-4-0", "version": 1, "difficulty": 4, "motif": "heart", "width": 25, "height": 27, "arrows": [{ "id": 0, "cells": [[19, 3], [18, 3], [17, 3], [17, 4], [18, 4], [19, 4], [20, 4], [21, 4], [22, 4], [22, 5], [22, 6], [22, 7]] }, { "id": 1, "cells": [[16, 15], [16, 14], [17, 14], [17, 15], [17, 16], [17, 17], [18, 17], [18, 16], [18, 15], [18, 14], [18, 13], [17, 13]] }, { "id": 2, "cells": [[9, 18], [9, 17], [9, 16], [9, 15], [9, 14], [9, 13], [9, 12], [8, 12], [8, 13], [8, 14], [8, 15], [8, 16]] }, { "id": 3, "cells": [[11, 20], [12, 20], [13, 20], [14, 20], [15, 20], [15, 19], [15, 18], [15, 17], [15, 16], [15, 15], [15, 14], [15, 13]] }, { "id": 4, "cells": [[9, 7], [9, 8], [9, 9], [9, 10], [9, 11], [8, 11], [7, 11], [7, 12], [7, 13], [6, 13], [5, 13], [5, 14]] }, { "id": 5, "cells": [[2, 9], [2, 10], [3, 10], [4, 10], [5, 10], [6, 10], [7, 10], [7, 9], [7, 8], [7, 7], [6, 7], [5, 7]] }, { "id": 6, "cells": [[10, 11], [10, 10], [10, 9], [10, 8], [10, 7], [10, 6], [9, 6], [9, 5], [9, 4], [9, 3], [9, 2], [9, 1]] }, { "id": 7, "cells": [[12, 13], [12, 12], [11, 12], [10, 12], [10, 13], [10, 14], [10, 15], [11, 15], [12, 15], [13, 15], [13, 14], [13, 13]] }, { "id": 8, "cells": [[16, 3], [16, 4], [16, 5], [17, 5], [18, 5], [18, 6], [19, 6], [20, 6], [21, 6], [21, 7]] }, { "id": 9, "cells": [[4, 9], [4, 8], [3, 8], [2, 8], [2, 7], [2, 6], [2, 5], [3, 5], [4, 5], [4, 4], [3, 4]] }, { "id": 10, "cells": [[4, 15], [4, 14], [4, 13], [3, 13], [3, 12], [4, 12], [5, 12], [6, 12], [6, 11], [5, 11], [4, 11], [3, 11]] }, { "id": 11, "cells": [[15, 6], [14, 6], [13, 6], [13, 7], [13, 8], [13, 9], [13, 10], [13, 11], [13, 12], [14, 12], [15, 12], [16, 12]] }, { "id": 12, "cells": [[13, 3], [12, 3], [12, 4], [12, 5], [12, 6], [12, 7], [12, 8], [11, 8], [11, 7]] }, { "id": 13, "cells": [[8, 7], [8, 6], [8, 5], [8, 4], [8, 3], [8, 2], [8, 1], [7, 1], [6, 1]] }, { "id": 14, "cells": [[22, 11], [22, 10], [21, 10], [21, 11], [21, 12], [21, 13], [20, 13], [19, 13], [19, 14]] }, { "id": 15, "cells": [[10, 18], [11, 18], [12, 18], [13, 18], [14, 18], [14, 19], [13, 19], [12, 19]] }, { "id": 16, "cells": [[15, 4], [15, 5], [14, 5], [13, 5], [13, 4], [14, 4], [14, 3], [14, 2], [15, 2], [16, 2], [17, 2], [17, 1]] }, { "id": 17, "cells": [[7, 17], [8, 17], [8, 18], [8, 19], [9, 19], [10, 19], [10, 20], [10, 21], [11, 21], [12, 21], [13, 21]] }, { "id": 18, "cells": [[11, 6], [11, 5], [10, 5], [10, 4], [10, 3], [11, 3], [11, 2]] }, { "id": 19, "cells": [[6, 6], [7, 6], [7, 5], [6, 5], [5, 5], [5, 4], [5, 3], [4, 3], [3, 3]] }, { "id": 20, "cells": [[5, 16], [5, 15], [6, 15], [6, 14], [7, 14], [7, 15], [7, 16], [6, 16], [6, 17]] }, { "id": 21, "cells": [[21, 2], [21, 3], [20, 3], [20, 2], [19, 2], [18, 2], [18, 1]] }, { "id": 22, "cells": [[16, 8], [15, 8], [15, 7], [14, 7], [14, 8], [14, 9], [15, 9], [16, 9], [17, 9], [18, 9], [19, 9]] }, { "id": 23, "cells": [[6, 4], [7, 4], [7, 3], [7, 2], [6, 2], [5, 2], [4, 2], [3, 2]] }, { "id": 24, "cells": [[16, 11], [17, 11], [18, 11], [19, 11], [20, 11], [20, 10], [20, 9], [21, 9]] }, { "id": 25, "cells": [[20, 7], [19, 7], [19, 8], [20, 8], [21, 8]] }], "proofHash": "6a73443d88d30b2eea06ca5fabd151a5fe34a06c398c47cafa707414f1d9208a" }, { "id": "v2-4-1", "version": 1, "difficulty": 4, "motif": "flower", "width": 25, "height": 27, "arrows": [{ "id": 0, "cells": [[13, 15], [13, 14], [13, 13], [13, 12], [13, 11], [13, 10], [12, 10], [11, 10], [10, 10], [10, 11], [10, 12], [10, 13]] }, { "id": 1, "cells": [[12, 20], [12, 19], [12, 18], [12, 17], [12, 16], [12, 15], [12, 14], [12, 13], [12, 12], [12, 11], [11, 11], [11, 12]] }, { "id": 2, "cells": [[13, 16], [14, 16], [15, 16], [15, 15], [15, 14], [15, 13], [14, 13], [14, 12], [14, 11], [14, 10], [14, 9], [13, 9]] }, { "id": 3, "cells": [[11, 13], [11, 14], [11, 15], [11, 16], [11, 17], [10, 17], [10, 16], [10, 15], [9, 15], [9, 16]] }, { "id": 4, "cells": [[7, 8], [8, 8], [9, 8], [9, 9], [10, 9], [11, 9], [12, 9], [12, 8], [12, 7], [13, 7], [14, 7], [14, 6]] }, { "id": 5, "cells": [[8, 17], [9, 17], [9, 18], [8, 18], [8, 19], [7, 19], [7, 18], [7, 17], [7, 16], [7, 15], [6, 15], [6, 16]] }, { "id": 6, "cells": [[8, 9], [7, 9], [7, 10], [8, 10], [9, 10], [9, 11], [9, 12], [8, 12], [8, 11], [7, 11], [6, 11], [6, 10]] }, { "id": 7, "cells": [[12, 6], [13, 6], [13, 5], [14, 5], [15, 5]] }, { "id": 8, "cells": [[17, 12], [16, 12], [15, 12], [15, 11], [15, 10], [15, 9], [15, 8], [15, 7], [15, 6], [16, 6], [16, 5], [16, 4]] }, { "id": 9, "cells": [[13, 17], [13, 18], [13, 19], [14, 19], [15, 19], [16, 19], [16, 20], [16, 21]] }, { "id": 10, "cells": [[17, 14], [17, 13], [16, 13], [16, 14], [16, 15], [17, 15], [18, 15], [18, 14]] }, { "id": 11, "cells": [[14, 3], [14, 4], [15, 4], [15, 3]] }, { "id": 12, "cells": [[14, 21], [15, 21], [15, 20], [14, 20], [13, 20], [13, 21], [13, 22], [14, 22]] }, { "id": 13, "cells": [[16, 11], [17, 11], [18, 11], [19, 11], [20, 11], [20, 12], [20, 13], [20, 14], [21, 14], [21, 13], [21, 12]] }, { "id": 14, "cells": [[18, 13], [18, 12], [19, 12], [19, 13]] }, { "id": 15, "cells": [[8, 7], [7, 7], [6, 7], [5, 7], [4, 7], [4, 8]] }], "proofHash": "30b44514c398d6e5cb017a95b4d03e76a8a5f43014cc336fc352f1f7d66a93fb" }, { "id": "v2-4-2", "version": 1, "difficulty": 4, "motif": "butterfly", "width": 25, "height": 27, "arrows": [{ "id": 0, "cells": [[17, 20], [17, 19], [17, 18], [18, 18], [19, 18], [19, 17], [18, 17], [17, 17], [16, 17], [15, 17], [14, 17], [13, 17]] }, { "id": 1, "cells": [[21, 12], [21, 11], [21, 10], [21, 9], [21, 8], [20, 8], [20, 9], [20, 10], [20, 11], [20, 12], [20, 13]] }, { "id": 2, "cells": [[6, 20], [5, 20], [5, 19], [5, 18], [5, 17], [6, 17], [7, 17], [8, 17], [8, 18], [8, 19], [9, 19], [9, 18]] }, { "id": 3, "cells": [[19, 14], [19, 13], [19, 12], [18, 12], [18, 13], [18, 14], [18, 15], [18, 16], [17, 16], [16, 16], [15, 16], [14, 16]] }, { "id": 4, "cells": [[16, 20], [16, 19], [16, 18], [15, 18], [14, 18], [13, 18], [12, 18], [11, 18], [10, 18], [10, 17], [9, 17], [9, 16]] }, { "id": 5, "cells": [[17, 11], [17, 12], [16, 12], [15, 12], [14, 12], [14, 11], [13, 11], [12, 11], [11, 11], [10, 11], [9, 11], [8, 11]] }, { "id": 6, "cells": [[5, 7], [4, 7], [4, 8], [4, 9], [5, 9], [6, 9], [7, 9], [7, 8], [7, 7], [7, 6], [6, 6], [5, 6]] }, { "id": 7, "cells": [[5, 5], [6, 5], [7, 5], [8, 5], [9, 5], [9, 6], [9, 7], [10, 7], [11, 7], [11, 6], [11, 5]] }, { "id": 8, "cells": [[10, 8], [11, 8], [11, 9], [11, 10], [12, 10], [13, 10], [14, 10], [15, 10], [15, 11], [16, 11], [16, 10], [16, 9]] }, { "id": 9, "cells": [[16, 6], [15, 6], [14, 6], [13, 6], [13, 5], [13, 4], [12, 4], [12, 5], [12, 6], [12, 7], [13, 7]] }, { "id": 10, "cells": [[14, 8], [14, 7], [15, 7], [16, 7], [16, 8], [17, 8], [18, 8], [18, 9], [18, 10], [19, 10], [19, 9]] }, { "id": 11, "cells": [[4, 13], [5, 13], [6, 13], [7, 13], [7, 14], [8, 14], [9, 14], [9, 13], [9, 12], [8, 12], [7, 12], [6, 12]] }, { "id": 12, "cells": [[17, 21], [16, 21], [15, 21], [14, 21], [13, 21], [13, 20], [12, 20], [12, 21], [12, 22], [13, 22], [13, 23], [12, 23]] }, { "id": 13, "cells": [[15, 19], [15, 20], [14, 20], [14, 19], [13, 19], [12, 19], [11, 19], [11, 20], [11, 21], [11, 22], [11, 23]] }, { "id": 14, "cells": [[18, 5], [19, 5], [20, 5], [20, 6], [20, 7], [19, 7], [18, 7], [17, 7], [17, 6], [17, 5], [17, 4]] }, { "id": 15, "cells": [[5, 12], [4, 12], [3, 12], [3, 11], [3, 10], [3, 9], [3, 8], [3, 7]] }, { "id": 16, "cells": [[7, 20], [8, 20], [9, 20], [10, 20], [10, 21], [9, 21], [9, 22], [8, 22], [7, 22], [7, 21], [6, 21], [6, 22]] }, { "id": 17, "cells": [[18, 19], [19, 19], [19, 20], [18, 20], [18, 21], [18, 22], [17, 22], [16, 22], [16, 23]] }, { "id": 18, "cells": [[10, 16], [11, 16], [12, 16], [13, 16], [13, 15], [12, 15], [11, 15], [10, 15]] }, { "id": 19, "cells": [[9, 15], [8, 15], [8, 16], [7, 16], [6, 16], [6, 15], [6, 14], [5, 14]] }], "proofHash": "22621b6a83c3359b68850db85dda6358956f79dd70784709136fe764cf87caba" }, { "id": "v2-4-3", "version": 1, "difficulty": 4, "motif": "gift", "width": 25, "height": 27, "arrows": [{ "id": 0, "cells": [[19, 3], [18, 3], [17, 3], [17, 4], [17, 5], [17, 6], [17, 7], [17, 8], [17, 9], [17, 10], [17, 11], [17, 12]] }, { "id": 1, "cells": [[13, 18], [12, 18], [12, 19], [12, 20], [12, 21], [12, 22], [11, 22], [10, 22], [9, 22], [8, 22], [7, 22], [6, 22]] }, { "id": 2, "cells": [[16, 10], [16, 9], [16, 8], [16, 7], [16, 6], [16, 5], [15, 5], [15, 6], [15, 7], [15, 8], [15, 9], [15, 10]] }, { "id": 3, "cells": [[5, 4], [5, 5], [6, 5], [7, 5], [8, 5], [8, 6], [9, 6], [9, 5], [9, 4], [9, 3], [8, 3], [7, 3]] }, { "id": 4, "cells": [[18, 12], [18, 11], [18, 10], [18, 9], [18, 8], [18, 7], [19, 7], [19, 8], [19, 9], [20, 9], [21, 9], [21, 8]] }, { "id": 5, "cells": [[10, 15], [10, 16], [11, 16], [12, 16], [13, 16], [14, 16], [15, 16], [16, 16], [17, 16], [18, 16], [19, 16], [20, 16]] }, { "id": 6, "cells": [[9, 21], [10, 21], [10, 20], [10, 19], [10, 18], [10, 17], [11, 17], [12, 17], [13, 17], [14, 17], [14, 18], [14, 19]] }, { "id": 7, "cells": [[14, 22], [15, 22], [15, 21], [15, 20], [15, 19], [15, 18], [15, 17], [16, 17], [17, 17], [18, 17], [19, 17], [20, 17]] }, { "id": 8, "cells": [[8, 17], [8, 16], [8, 15], [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9], [8, 8], [7, 8], [6, 8]] }, { "id": 9, "cells": [[6, 15], [7, 15], [7, 14], [7, 13], [7, 12], [7, 11], [7, 10], [7, 9], [6, 9], [5, 9], [4, 9], [4, 10]] }, { "id": 10, "cells": [[12, 8], [11, 8], [11, 9], [12, 9], [13, 9], [13, 8], [13, 7], [12, 7], [11, 7], [10, 7], [9, 7]] }, { "id": 11, "cells": [[7, 7], [6, 7], [5, 7], [5, 8], [4, 8], [4, 7], [3, 7], [3, 8], [3, 9], [2, 9], [2, 8], [2, 7]] }, { "id": 12, "cells": [[7, 2], [8, 2], [9, 2], [10, 2], [10, 3], [10, 4], [10, 5], [10, 6], [11, 6], [11, 5], [11, 4]] }, { "id": 13, "cells": [[16, 13], [15, 13], [15, 14], [14, 14], [13, 14], [12, 14], [11, 14], [11, 15], [12, 15], [13, 15], [14, 15], [15, 15]] }, { "id": 14, "cells": [[12, 11], [12, 12], [13, 12], [13, 11], [13, 10], [14, 10], [14, 9], [14, 8], [14, 7], [14, 6], [14, 5], [14, 4]] }, { "id": 15, "cells": [[17, 21], [18, 21], [19, 21], [20, 21], [20, 22], [19, 22], [18, 22], [17, 22], [16, 22], [16, 21], [16, 20], [17, 20]] }, { "id": 16, "cells": [[4, 11], [5, 11], [5, 10], [6, 10], [6, 11], [6, 12], [5, 12]] }, { "id": 17, "cells": [[8, 20], [9, 20], [9, 19], [9, 18], [8, 18], [7, 18], [6, 18], [5, 18]] }, { "id": 18, "cells": [[19, 20], [20, 20], [20, 19], [19, 19], [18, 19], [17, 19], [16, 19], [16, 18], [17, 18], [18, 18], [19, 18]] }, { "id": 19, "cells": [[5, 17], [5, 16], [5, 15], [5, 14], [6, 14], [6, 13], [5, 13], [4, 13], [4, 14], [4, 15], [4, 16]] }, { "id": 20, "cells": [[20, 8], [20, 7], [21, 7], [22, 7]] }, { "id": 21, "cells": [[17, 2], [16, 2], [16, 3], [16, 4], [15, 4], [15, 3]] }, { "id": 22, "cells": [[17, 14], [17, 13], [18, 13], [19, 13], [20, 13], [20, 12], [20, 11], [19, 11], [19, 10], [20, 10]] }, { "id": 23, "cells": [[13, 19], [13, 20], [13, 21], [13, 22]] }, { "id": 24, "cells": [[5, 22], [4, 22], [4, 21], [5, 21], [6, 21], [7, 21], [7, 20], [6, 20], [5, 20]] }], "proofHash": "d035927a92ce55adbed12099814b3b53068dd97bd1173f9887a4cbc7082124e9" }, { "id": "v2-4-4", "version": 1, "difficulty": 4, "motif": "leaf", "width": 25, "height": 27, "arrows": [{ "id": 0, "cells": [[12, 19], [11, 19], [10, 19], [9, 19], [8, 19], [7, 19], [6, 19], [6, 20], [6, 21], [6, 22], [6, 23], [7, 23]] }, { "id": 1, "cells": [[13, 14], [14, 14], [15, 14], [16, 14], [17, 14], [18, 14], [18, 13], [18, 12], [18, 11], [17, 11], [16, 11], [15, 11]] }, { "id": 2, "cells": [[11, 18], [10, 18], [9, 18], [8, 18], [7, 18], [6, 18], [6, 17], [6, 16], [6, 15], [6, 14], [5, 14], [5, 15]] }, { "id": 3, "cells": [[12, 8], [12, 9], [12, 10], [12, 11], [12, 12], [12, 13], [12, 14], [11, 14], [11, 15], [11, 16], [11, 17], [12, 17]] }, { "id": 4, "cells": [[4, 16], [5, 16], [5, 17], [5, 18], [5, 19], [5, 20], [5, 21], [5, 22], [5, 23], [5, 24], [6, 24], [7, 24]] }, { "id": 5, "cells": [[16, 4], [15, 4], [14, 4], [13, 4], [13, 5], [13, 6], [13, 7], [13, 8], [13, 9], [13, 10], [14, 10], [15, 10]] }, { "id": 6, "cells": [[8, 9], [8, 10], [7, 10], [7, 11], [7, 12], [7, 13], [7, 14], [7, 15], [8, 15], [9, 15], [9, 14]] }, { "id": 7, "cells": [[20, 4], [20, 5], [19, 5], [18, 5], [17, 5], [16, 5], [15, 5], [14, 5], [14, 6], [15, 6], [16, 6]] }, { "id": 8, "cells": [[9, 10], [9, 9], [9, 8], [10, 8], [10, 7], [10, 6], [11, 6], [11, 7], [12, 7], [12, 6], [12, 5], [12, 4]] }, { "id": 9, "cells": [[16, 7], [15, 7], [14, 7], [14, 8], [14, 9], [15, 9], [16, 9], [17, 9], [17, 8], [17, 7], [17, 6], [18, 6]] }, { "id": 10, "cells": [[19, 10], [18, 10], [18, 9], [19, 9], [19, 8], [19, 7], [19, 6], [20, 6], [20, 7], [20, 8], [20, 9], [20, 10]] }, { "id": 11, "cells": [[9, 24], [8, 24], [8, 23], [8, 22], [7, 22], [7, 21], [7, 20], [8, 20], [9, 20]] }, { "id": 12, "cells": [[13, 20], [13, 19], [13, 18], [13, 17], [14, 17], [14, 16], [13, 16], [12, 16], [12, 15], [13, 15], [14, 15]] }, { "id": 13, "cells": [[16, 17], [16, 16], [17, 16], [17, 15], [16, 15], [15, 15], [15, 16]] }, { "id": 14, "cells": [[20, 3], [19, 3], [19, 4], [18, 4], [18, 3], [18, 2]] }, { "id": 15, "cells": [[12, 22], [11, 22], [10, 22], [10, 23], [9, 23], [9, 22], [9, 21], [10, 21], [11, 21], [12, 21]] }, { "id": 16, "cells": [[14, 3], [15, 3], [16, 3], [17, 3], [17, 2]] }, { "id": 17, "cells": [[4, 17], [4, 18], [4, 19], [4, 20]] }, { "id": 18, "cells": [[15, 17], [15, 18], [14, 18], [14, 19], [14, 20]] }], "proofHash": "3df33d44bc0db7cd8367e0e2daf293406e9a6cfd47d0d281fcd8e94b460f6687" }, { "id": "v2-4-5", "version": 1, "difficulty": 4, "motif": "star", "width": 25, "height": 27, "arrows": [{ "id": 0, "cells": [[12, 11], [13, 11], [14, 11], [14, 10], [14, 9], [13, 9], [12, 9], [11, 9], [10, 9], [10, 10], [10, 11], [10, 12]] }, { "id": 1, "cells": [[19, 12], [19, 13], [18, 13], [17, 13], [16, 13], [15, 13], [14, 13], [13, 13], [12, 13], [11, 13], [10, 13], [9, 13]] }, { "id": 2, "cells": [[15, 9], [15, 8], [14, 8], [13, 8], [12, 8], [11, 8], [10, 8], [10, 7], [10, 6], [10, 5], [10, 4], [11, 4]] }, { "id": 3, "cells": [[13, 14], [12, 14], [11, 14], [11, 15], [11, 16], [11, 17], [12, 17], [13, 17], [14, 17], [15, 17], [16, 17], [17, 17]] }, { "id": 4, "cells": [[11, 11], [11, 12], [12, 12], [13, 12], [14, 12], [15, 12], [16, 12], [16, 11], [16, 10], [16, 9], [17, 9]] }, { "id": 5, "cells": [[16, 20], [16, 21], [16, 22], [17, 22], [17, 21], [17, 20], [17, 19], [16, 19], [15, 19], [15, 20], [15, 21]] }, { "id": 6, "cells": [[3, 10], [4, 10], [5, 10], [6, 10], [7, 10], [8, 10], [9, 10], [9, 9], [8, 9], [7, 9], [6, 9], [5, 9]] }, { "id": 7, "cells": [[8, 16], [8, 15], [8, 14], [8, 13], [8, 12], [9, 12], [9, 11], [8, 11], [7, 11], [7, 12], [7, 13], [7, 14]] }, { "id": 8, "cells": [[18, 17], [18, 18], [17, 18], [16, 18], [15, 18], [14, 18], [14, 19], [13, 19], [12, 19], [11, 19], [10, 19], [9, 19]] }, { "id": 9, "cells": [[14, 15], [13, 15], [12, 15], [12, 16], [13, 16], [14, 16], [15, 16], [15, 15], [15, 14], [16, 14], [17, 14], [18, 14]] }, { "id": 10, "cells": [[17, 10], [17, 11], [17, 12], [18, 12], [18, 11], [18, 10], [18, 9], [19, 9]] }, { "id": 11, "cells": [[12, 6], [11, 6], [11, 7], [12, 7], [13, 7], [13, 6], [13, 5], [13, 4], [13, 3]] }, { "id": 12, "cells": [[10, 14], [10, 15], [10, 16], [10, 17], [10, 18], [9, 18], [9, 17], [8, 17], [8, 18], [8, 19]] }, { "id": 13, "cells": [[6, 14], [6, 13], [6, 12], [6, 11], [5, 11]] }, { "id": 14, "cells": [[20, 9], [21, 9], [21, 10], [20, 10], [19, 10], [19, 11], [20, 11], [21, 11]] }, { "id": 15, "cells": [[7, 15], [7, 16], [7, 17], [7, 18], [7, 19], [7, 20], [7, 21]] }, { "id": 16, "cells": [[6, 17], [6, 18], [6, 19], [6, 20]] }], "proofHash": "c833af5dcaa509a6fdceb3ce2914a90476a22b25fb111d2b965715d6aba181ee" }];

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\artwork-catalog.mjs
  var artworkCatalog = [{ "id": "art-heart-01", "version": 1, "difficulty": 2, "motif": "heart", "width": 19, "height": 18, "artwork": true, "palette": ["#a43d63", "#c45679", "#dd7996", "#bc476e", "#e89da9", "#d36a86"], "arrows": [{ "id": 0, "cells": [[16, 5], [16, 4], [16, 3], [16, 2], [16, 1], [15, 1], [15, 2], [15, 3], [15, 4], [15, 5], [15, 6], [15, 7], [15, 8], [15, 9], [16, 9]], "colorSlot": 2 }, { "id": 1, "cells": [[2, 5], [2, 4], [2, 3], [2, 2], [1, 2], [1, 3], [1, 4], [1, 5], [1, 6], [1, 7], [1, 8]], "colorSlot": 0 }, { "id": 2, "cells": [[9, 5], [10, 5], [10, 4], [9, 4], [8, 4], [7, 4], [7, 3], [7, 2], [7, 1], [7, 0], [6, 0], [6, 1], [6, 2]], "colorSlot": 2 }, { "id": 3, "cells": [[11, 11], [10, 11], [9, 11], [8, 11], [7, 11], [6, 11], [5, 11], [4, 11], [4, 10], [3, 10], [3, 9], [4, 9], [4, 8], [3, 8], [3, 7], [3, 6]], "colorSlot": 4 }, { "id": 4, "cells": [[10, 1], [10, 2], [10, 3], [11, 3], [11, 2], [11, 1], [11, 0], [12, 0], [13, 0], [13, 1], [13, 2], [13, 3], [13, 4], [14, 4], [14, 3]], "colorSlot": 1 }, { "id": 5, "cells": [[10, 15], [9, 15], [9, 14], [10, 14], [11, 14], [11, 13], [11, 12], [10, 12], [10, 13], [9, 13], [9, 12], [8, 12], [8, 13], [8, 14], [8, 15]], "colorSlot": 5 }, { "id": 6, "cells": [[12, 1], [12, 2], [12, 3], [12, 4], [11, 4], [11, 5], [12, 5], [12, 6], [12, 7]], "colorSlot": 0 }, { "id": 7, "cells": [[16, 8], [17, 8], [17, 7], [16, 7], [16, 6], [17, 6], [17, 5], [17, 4], [18, 4], [18, 5], [18, 6]], "colorSlot": 1 }, { "id": 8, "cells": [[8, 5], [8, 6], [8, 7], [8, 8], [8, 9], [7, 9], [6, 9], [5, 9], [5, 10], [6, 10], [7, 10], [8, 10], [9, 10], [10, 10]], "colorSlot": 3 }, { "id": 9, "cells": [[5, 8], [5, 7], [5, 6], [4, 6], [4, 5], [3, 5], [3, 4], [3, 3], [4, 3], [4, 2], [3, 2], [3, 1], [4, 1], [4, 0], [3, 0]], "colorSlot": 1 }, { "id": 10, "cells": [[14, 9], [14, 8], [14, 7], [14, 6], [14, 5], [13, 5], [13, 6], [13, 7], [13, 8], [13, 9], [13, 10], [13, 11]], "colorSlot": 3 }, { "id": 11, "cells": [[10, 7], [11, 7], [11, 6], [10, 6], [9, 6], [9, 7], [9, 8], [9, 9], [10, 9], [10, 8], [11, 8], [12, 8], [12, 9], [11, 9], [11, 10], [12, 10], [12, 11]], "colorSlot": 1 }, { "id": 12, "cells": [[0, 3], [0, 4], [0, 5], [0, 6]], "colorSlot": 1 }, { "id": 13, "cells": [[7, 7], [7, 8], [6, 8], [6, 7], [6, 6], [7, 6], [7, 5], [6, 5], [5, 5], [5, 4], [6, 4], [6, 3], [5, 3], [5, 2], [5, 1], [5, 0]], "colorSlot": 0 }, { "id": 14, "cells": [[2, 6], [2, 7], [2, 8], [2, 9]], "colorSlot": 2 }, { "id": 15, "cells": [[14, 2], [14, 1], [14, 0], [15, 0]], "colorSlot": 0 }, { "id": 16, "cells": [[7, 14], [7, 13], [7, 12], [6, 12], [6, 13]], "colorSlot": 3 }, { "id": 17, "cells": [[15, 10], [14, 10], [14, 11]], "colorSlot": 4 }, { "id": 18, "cells": [[8, 1], [8, 2], [8, 3], [9, 3], [9, 2]], "colorSlot": 0 }, { "id": 19, "cells": [[17, 2], [17, 3], [18, 3]], "colorSlot": 0 }, { "id": 20, "cells": [[12, 13], [12, 12], [13, 12]], "colorSlot": 4 }], "proofHash": "04848fdc35829c51e5511e7fb41cd4318b9c174b7dad354cb0ccb8a962c7fdf5" }, { "id": "art-flower-01", "version": 1, "difficulty": 2, "motif": "flower", "width": 21, "height": 21, "artwork": true, "palette": ["#d27799", "#b45d90", "#e6a3b4", "#b77db7", "#d4a066", "#ad6b9b"], "arrows": [{ "id": 0, "cells": [[13, 3], [12, 3], [12, 4], [13, 4], [14, 4], [15, 4], [16, 4], [17, 4], [17, 5], [18, 5], [18, 6], [18, 7], [17, 7]], "colorSlot": 2 }, { "id": 1, "cells": [[2, 8], [2, 7], [2, 6], [2, 5], [3, 5], [3, 4], [4, 4], [4, 5], [4, 6], [3, 6], [3, 7], [3, 8], [4, 8], [4, 7], [5, 7], [5, 6]], "colorSlot": 0 }, { "id": 2, "cells": [[13, 17], [12, 17], [12, 18], [11, 18], [11, 19], [10, 19], [10, 18], [10, 17], [11, 17], [11, 16], [10, 16], [9, 16], [9, 17], [9, 18], [9, 19]], "colorSlot": 2 }, { "id": 3, "cells": [[4, 15], [4, 16], [5, 16], [6, 16], [6, 15], [6, 14], [6, 13], [5, 13], [4, 13], [3, 13], [2, 13], [2, 14], [2, 15]], "colorSlot": 3 }, { "id": 4, "cells": [[18, 12], [18, 13], [17, 13], [16, 13], [16, 12], [17, 12], [17, 11], [16, 11], [16, 10], [17, 10], [17, 9], [16, 9], [15, 9], [14, 9], [14, 10], [15, 10], [15, 11], [14, 11], [14, 12], [15, 12], [15, 13], [14, 13], [14, 14]], "colorSlot": 3 }, { "id": 5, "cells": [[17, 14], [18, 14], [18, 15], [17, 15], [17, 16], [16, 16], [16, 15], [16, 14], [15, 14], [15, 15], [15, 16], [14, 16], [14, 15], [13, 15], [13, 16], [12, 16], [12, 15], [11, 15], [10, 15], [10, 14], [10, 13], [10, 12]], "colorSlot": 5 }, { "id": 6, "cells": [[11, 1], [10, 1], [10, 2], [10, 3], [10, 4], [10, 5], [10, 6], [11, 6], [11, 7], [10, 7], [10, 8], [11, 8], [12, 8], [13, 8]], "colorSlot": 2 }, { "id": 7, "cells": [[13, 14], [12, 14], [12, 13], [13, 13], [13, 12], [12, 12], [12, 11], [13, 11], [13, 10], [13, 9], [12, 9], [12, 10], [11, 10], [11, 9], [10, 9], [10, 10], [9, 10], [8, 10], [7, 10], [6, 10]], "colorSlot": 4 }, { "id": 8, "cells": [[8, 8], [7, 8], [6, 8], [5, 8], [5, 9], [5, 10], [5, 11], [6, 11], [7, 11], [7, 12], [7, 13], [7, 14]], "colorSlot": 2 }, { "id": 9, "cells": [[6, 9], [7, 9], [8, 9], [9, 9], [9, 8], [9, 7], [9, 6], [9, 5], [9, 4], [9, 3]], "colorSlot": 3 }, { "id": 10, "cells": [[5, 15], [5, 14], [4, 14], [3, 14], [3, 15], [3, 16]], "colorSlot": 2 }, { "id": 11, "cells": [[11, 14], [11, 13], [11, 12], [11, 11], [10, 11], [9, 11], [8, 11], [8, 12], [9, 12], [9, 13], [8, 13], [8, 14], [9, 14], [9, 15], [8, 15], [8, 16]], "colorSlot": 3 }, { "id": 12, "cells": [[9, 1], [9, 2], [8, 2], [8, 3], [8, 4], [8, 5], [8, 6], [8, 7], [7, 7], [6, 7], [6, 6], [7, 6], [7, 5], [6, 5], [5, 5], [5, 4], [6, 4], [7, 4], [7, 3]], "colorSlot": 1 }, { "id": 13, "cells": [[6, 12], [5, 12], [4, 12], [3, 12], [3, 11], [3, 10], [4, 10], [4, 9], [3, 9]], "colorSlot": 1 }, { "id": 14, "cells": [[17, 6], [16, 6], [16, 5], [15, 5], [15, 6], [15, 7], [16, 7], [16, 8], [15, 8], [14, 8], [14, 7], [14, 6], [14, 5], [13, 5], [13, 6], [13, 7], [12, 7], [12, 6], [12, 5], [11, 5], [11, 4], [11, 3], [11, 2], [12, 2]], "colorSlot": 1 }, { "id": 15, "cells": [[7, 15], [7, 16], [7, 17], [8, 17], [8, 18]], "colorSlot": 4 }], "proofHash": "06b8d9d3678ed19224e9ec9056693c2fb450c1a7c2678637c2633f91c32d9e5b" }, { "id": "art-butterfly-01", "version": 1, "difficulty": 2, "motif": "butterfly", "width": 23, "height": 20, "artwork": true, "palette": ["#7663a7", "#a27bbd", "#d69dc1", "#668cb4", "#77a8b6", "#af87be"], "arrows": [{ "id": 0, "cells": [[2, 9], [3, 9], [3, 10], [4, 10], [4, 9], [4, 8], [3, 8], [2, 8], [1, 8], [1, 7], [1, 6], [1, 5], [1, 4]], "colorSlot": 4 }, { "id": 1, "cells": [[14, 16], [13, 16], [13, 15], [12, 15], [12, 16], [11, 16], [11, 15], [11, 14], [12, 14], [13, 14], [13, 13], [12, 13], [11, 13], [11, 12], [11, 11], [11, 10], [11, 9], [11, 8], [11, 7]], "colorSlot": 5 }, { "id": 2, "cells": [[4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [8, 2], [8, 3], [8, 4], [8, 5], [8, 6], [8, 7]], "colorSlot": 1 }, { "id": 3, "cells": [[14, 2], [14, 1], [15, 1], [15, 2], [15, 3], [16, 3], [16, 4], [16, 5], [17, 5], [17, 4], [17, 3], [18, 3], [18, 4], [19, 4], [19, 3], [20, 3], [20, 4], [21, 4], [21, 5], [20, 5], [19, 5], [19, 6]], "colorSlot": 1 }, { "id": 4, "cells": [[5, 10], [6, 10], [7, 10], [7, 9], [8, 9], [8, 10], [9, 10], [9, 9], [9, 8], [9, 7], [9, 6], [9, 5], [9, 4], [9, 3], [9, 2]], "colorSlot": 3 }, { "id": 5, "cells": [[3, 14], [3, 13], [4, 13], [5, 13], [6, 13], [7, 13], [8, 13], [9, 13], [10, 13], [10, 12], [9, 12], [8, 12], [7, 12], [6, 12], [5, 12]], "colorSlot": 3 }, { "id": 6, "cells": [[20, 9], [19, 9], [19, 10], [18, 10], [18, 11], [18, 12], [19, 12], [19, 13], [19, 14], [18, 14], [18, 15], [17, 15], [17, 16]], "colorSlot": 3 }, { "id": 7, "cells": [[13, 11], [13, 12], [12, 12], [12, 11], [12, 10], [13, 10], [13, 9], [12, 9], [12, 8], [13, 8], [14, 8], [15, 8], [16, 8], [17, 8], [18, 8], [19, 8], [20, 8]], "colorSlot": 4 }, { "id": 8, "cells": [[5, 14], [4, 14], [4, 15], [5, 15], [6, 15], [6, 14], [7, 14], [7, 15], [8, 15], [8, 14], [9, 14], [9, 15], [10, 15], [10, 16], [9, 16], [8, 16], [7, 16]], "colorSlot": 2 }, { "id": 9, "cells": [[8, 11], [9, 11], [10, 11], [10, 10], [10, 9], [10, 8], [10, 7], [10, 6], [10, 5], [10, 4], [10, 3]], "colorSlot": 1 }, { "id": 10, "cells": [[2, 6], [2, 7], [3, 7], [3, 6], [3, 5], [3, 4], [4, 4], [5, 4], [6, 4], [6, 3], [5, 3]], "colorSlot": 1 }, { "id": 11, "cells": [[19, 2], [18, 2], [18, 1], [17, 1], [17, 2], [16, 2], [16, 1]], "colorSlot": 2 }, { "id": 12, "cells": [[7, 11], [6, 11], [5, 11], [4, 11]], "colorSlot": 2 }, { "id": 13, "cells": [[18, 9], [17, 9], [17, 10], [17, 11], [17, 12], [17, 13], [17, 14], [16, 14], [16, 15], [16, 16], [16, 17]], "colorSlot": 5 }, { "id": 14, "cells": [[16, 7], [16, 6], [15, 6], [15, 7], [14, 7], [13, 7], [12, 7], [12, 6], [12, 5], [12, 4], [12, 3]], "colorSlot": 3 }, { "id": 15, "cells": [[8, 8], [7, 8], [6, 8], [6, 9], [5, 9], [5, 8], [5, 7], [6, 7], [7, 7], [7, 6], [6, 6], [5, 6], [4, 6], [4, 5], [5, 5], [6, 5], [7, 5], [7, 4], [7, 3], [7, 2], [6, 2], [5, 2], [4, 2]], "colorSlot": 2 }, { "id": 16, "cells": [[13, 4], [13, 5], [13, 6], [14, 6], [14, 5], [15, 5], [15, 4], [14, 4], [14, 3], [13, 3], [13, 2]], "colorSlot": 2 }, { "id": 17, "cells": [[16, 10], [16, 9], [15, 9], [15, 10], [14, 10], [14, 11], [15, 11], [16, 11], [16, 12], [15, 12], [14, 12], [14, 13], [15, 13], [15, 14], [14, 14], [14, 15], [15, 15], [15, 16], [15, 17], [14, 17]], "colorSlot": 3 }, { "id": 18, "cells": [[17, 7], [17, 6], [18, 6], [18, 7], [19, 7], [20, 7], [20, 6], [21, 6], [21, 7], [21, 8]], "colorSlot": 2 }, { "id": 19, "cells": [[2, 5], [2, 4], [2, 3], [3, 3], [3, 2]], "colorSlot": 0 }, { "id": 20, "cells": [[8, 17], [7, 17], [6, 17], [6, 16], [5, 16]], "colorSlot": 3 }, { "id": 21, "cells": [[11, 6], [11, 5], [11, 4], [11, 3]], "colorSlot": 2 }], "proofHash": "fd03d41b29a260bfd0a7e729ad31f534205f716c3b12fe06755cb30415bdedad" }, { "id": "art-gift-01", "version": 1, "difficulty": 2, "motif": "gift", "width": 20, "height": 21, "artwork": true, "palette": ["#ad556e", "#d58391", "#c36b81", "#b58752", "#e0ad72", "#9e6278"], "arrows": [{ "id": 0, "cells": [[14, 15], [15, 15], [16, 15], [17, 15], [17, 16], [16, 16], [15, 16], [15, 17], [16, 17], [17, 17], [17, 18], [17, 19], [16, 19], [16, 18], [15, 18], [15, 19], [14, 19], [13, 19], [12, 19], [11, 19], [10, 19], [9, 19]], "colorSlot": 3 }, { "id": 1, "cells": [[3, 17], [2, 17], [2, 16], [3, 16], [4, 16], [5, 16], [6, 16], [7, 16], [7, 17], [7, 18], [7, 19], [8, 19], [8, 18], [8, 17], [8, 16], [8, 15], [7, 15]], "colorSlot": 1 }, { "id": 2, "cells": [[15, 14], [16, 14], [17, 14], [17, 13], [17, 12], [17, 11], [17, 10], [17, 9], [17, 8], [17, 7], [16, 7], [16, 8], [15, 8], [15, 7], [14, 7], [14, 8], [13, 8], [13, 7], [12, 7], [11, 7]], "colorSlot": 4 }, { "id": 3, "cells": [[3, 14], [3, 15], [2, 15], [2, 14], [2, 13], [3, 13], [3, 12], [2, 12], [2, 11], [3, 11], [3, 10], [2, 10], [2, 9], [2, 8], [3, 8], [3, 9], [4, 9], [4, 8], [5, 8], [5, 7], [5, 6], [5, 5], [5, 4], [5, 3], [4, 3]], "colorSlot": 2 }, { "id": 4, "cells": [[2, 6], [2, 5], [1, 5], [1, 6], [1, 7], [2, 7], [3, 7], [4, 7], [4, 6], [3, 6], [3, 5], [4, 5], [4, 4], [3, 4], [3, 3]], "colorSlot": 1 }, { "id": 5, "cells": [[16, 2], [16, 3], [16, 4], [16, 5], [16, 6], [15, 6], [15, 5], [15, 4], [15, 3], [15, 2], [15, 1], [14, 1]], "colorSlot": 2 }, { "id": 6, "cells": [[14, 16], [14, 17], [14, 18], [13, 18], [13, 17], [13, 16], [13, 15], [12, 15], [12, 16], [12, 17], [12, 18], [11, 18], [11, 17], [10, 17], [10, 18], [9, 18], [9, 17], [9, 16], [10, 16], [11, 16], [11, 15], [10, 15], [9, 15], [9, 14], [10, 14], [11, 14], [11, 13], [10, 13], [9, 13], [9, 12], [10, 12], [10, 11], [9, 11], [9, 10], [9, 9], [9, 8]], "colorSlot": 4 }, { "id": 7, "cells": [[6, 15], [5, 15], [4, 15], [4, 14], [5, 14], [6, 14], [6, 13], [5, 13], [4, 13], [4, 12], [5, 12], [6, 12], [6, 11], [5, 11], [4, 11], [4, 10], [5, 10], [6, 10], [6, 9], [6, 8], [6, 7], [6, 6], [6, 5], [7, 5], [8, 5], [8, 4], [8, 3]], "colorSlot": 0 }, { "id": 8, "cells": [[12, 14], [12, 13], [12, 12], [11, 12], [11, 11], [12, 11], [13, 11], [13, 12], [13, 13], [13, 14], [14, 14], [14, 13], [14, 12], [14, 11], [15, 11], [15, 12], [15, 13], [16, 13], [16, 12], [16, 11], [16, 10], [16, 9], [15, 9], [15, 10], [14, 10], [14, 9], [13, 9], [13, 10], [12, 10], [12, 9], [12, 8], [11, 8], [11, 9], [11, 10], [10, 10], [10, 9], [10, 8]], "colorSlot": 2 }, { "id": 9, "cells": [[11, 6], [12, 6], [13, 6], [14, 6], [14, 5], [14, 4], [14, 3], [14, 2], [13, 2], [13, 1], [12, 1], [12, 2], [11, 2]], "colorSlot": 1 }, { "id": 10, "cells": [[7, 1], [7, 2], [7, 3], [7, 4], [6, 4], [6, 3]], "colorSlot": 1 }, { "id": 11, "cells": [[6, 17], [5, 17], [4, 17], [4, 18], [4, 19], [5, 19], [5, 18], [6, 18], [6, 19]], "colorSlot": 3 }, { "id": 12, "cells": [[8, 11], [8, 12], [8, 13], [8, 14], [7, 14], [7, 13], [7, 12], [7, 11], [7, 10], [8, 10], [8, 9], [7, 9], [7, 8], [7, 7], [8, 7], [9, 7], [10, 7], [10, 6]], "colorSlot": 3 }, { "id": 13, "cells": [[7, 6], [8, 6], [9, 6], [9, 5], [9, 4]], "colorSlot": 1 }, { "id": 14, "cells": [[5, 1], [6, 1], [6, 2], [5, 2], [4, 2], [4, 1]], "colorSlot": 0 }, { "id": 15, "cells": [[17, 6], [17, 5], [18, 5], [18, 6], [18, 7]], "colorSlot": 3 }, { "id": 16, "cells": [[12, 4], [11, 4], [11, 3], [12, 3], [13, 3], [13, 4], [13, 5], [12, 5], [11, 5], [10, 5], [10, 4]], "colorSlot": 2 }, { "id": 17, "cells": [[2, 19], [3, 19], [3, 18], [2, 18]], "colorSlot": 2 }], "proofHash": "69f266787af4330d463880524772ff2f9d873c8874c351ab6375743ac0fe89b1" }, { "id": "art-leaf-01", "version": 1, "difficulty": 2, "motif": "leaf", "width": 19, "height": 22, "artwork": true, "palette": ["#3c8390", "#579aa0", "#76b4b3", "#9abfc4", "#427f9d", "#6c9db3"], "arrows": [{ "id": 0, "cells": [[6, 19], [6, 20], [6, 21], [5, 21], [5, 20], [5, 19], [5, 18], [5, 17], [5, 16], [5, 15], [5, 14], [6, 14], [6, 13], [5, 13], [5, 12], [4, 12], [3, 12]], "colorSlot": 4 }, { "id": 1, "cells": [[15, 7], [15, 6], [15, 5], [14, 5], [13, 5], [12, 5], [11, 5], [11, 4], [11, 3], [11, 2], [11, 1], [10, 1], [10, 2]], "colorSlot": 2 }, { "id": 2, "cells": [[13, 9], [13, 10], [12, 10], [12, 11], [13, 11], [13, 12], [12, 12], [12, 13], [13, 13], [13, 14], [13, 15], [12, 15], [12, 14], [11, 14], [11, 15], [10, 15], [10, 16], [10, 17], [10, 18]], "colorSlot": 4 }, { "id": 3, "cells": [[15, 10], [15, 9], [15, 8], [14, 8], [13, 8], [12, 8], [12, 9], [11, 9], [11, 8], [10, 8], [10, 9], [9, 9], [9, 8], [8, 8], [7, 8], [7, 9]], "colorSlot": 1 }, { "id": 4, "cells": [[4, 20], [4, 19], [4, 18], [4, 17], [4, 16], [4, 15], [4, 14], [4, 13], [3, 13], [3, 14]], "colorSlot": 2 }, { "id": 5, "cells": [[6, 12], [7, 12], [8, 12], [9, 12], [10, 12], [11, 12], [11, 11], [11, 10], [10, 10], [10, 11], [9, 11], [9, 10], [8, 10], [8, 11], [7, 11], [7, 10], [6, 10], [6, 11], [5, 11], [5, 10], [5, 9], [5, 8], [5, 7]], "colorSlot": 3 }, { "id": 6, "cells": [[6, 9], [6, 8], [6, 7], [7, 7], [8, 7], [9, 7], [10, 7], [11, 7], [12, 7], [13, 7], [14, 7], [14, 6], [13, 6]], "colorSlot": 0 }, { "id": 7, "cells": [[15, 2], [15, 3], [15, 4], [14, 4], [13, 4], [12, 4], [12, 3], [12, 2], [12, 1], [12, 0], [13, 0]], "colorSlot": 1 }, { "id": 8, "cells": [[2, 16], [2, 15], [3, 15], [3, 16], [3, 17], [3, 18], [3, 19]], "colorSlot": 1 }, { "id": 9, "cells": [[9, 19], [9, 18], [9, 17], [8, 17], [8, 18], [8, 19], [8, 20]], "colorSlot": 3 }, { "id": 10, "cells": [[12, 6], [11, 6], [10, 6], [9, 6], [8, 6], [8, 5], [7, 5], [6, 5]], "colorSlot": 3 }, { "id": 11, "cells": [[4, 8], [4, 9], [4, 10], [4, 11], [3, 11]], "colorSlot": 2 }, { "id": 12, "cells": [[11, 13], [10, 13], [9, 13], [8, 13], [7, 13], [7, 14], [8, 14], [9, 14], [9, 15], [9, 16], [8, 16], [8, 15], [7, 15], [6, 15], [6, 16], [7, 16], [7, 17], [6, 17], [6, 18], [7, 18], [7, 19], [7, 20]], "colorSlot": 2 }, { "id": 13, "cells": [[7, 6], [6, 6], [5, 6]], "colorSlot": 1 }, { "id": 14, "cells": [[13, 1], [13, 2], [13, 3], [14, 3], [14, 2], [14, 1]], "colorSlot": 2 }, { "id": 15, "cells": [[14, 9], [14, 10], [14, 11], [15, 11]], "colorSlot": 3 }, { "id": 16, "cells": [[10, 3], [10, 4], [10, 5], [9, 5], [9, 4], [9, 3], [9, 2]], "colorSlot": 0 }, { "id": 17, "cells": [[7, 4], [8, 4], [8, 3]], "colorSlot": 1 }, { "id": 18, "cells": [[16, 6], [16, 5]], "colorSlot": 3 }, { "id": 19, "cells": [[11, 17], [11, 16], [12, 16]], "colorSlot": 3 }, { "id": 20, "cells": [[14, 12], [14, 13]], "colorSlot": 2 }], "proofHash": "7c5822f9cd20c001301a32e203f9c31534bc89d0f96aae7c656d22d351b53b6c" }, { "id": "art-star-01", "version": 1, "difficulty": 2, "motif": "star", "width": 23, "height": 23, "artwork": true, "palette": ["#b7813f", "#d4a05b", "#e8c186", "#bf9561", "#ce9b73", "#f0cda1"], "arrows": [{ "id": 0, "cells": [[17, 9], [17, 8], [17, 7], [16, 7], [15, 7], [15, 8], [16, 8], [16, 9], [16, 10], [16, 11], [16, 12], [16, 13], [16, 14], [15, 14], [14, 14]], "colorSlot": 4 }, { "id": 1, "cells": [[9, 8], [10, 8], [10, 7], [10, 6], [10, 5], [10, 4], [11, 4], [11, 3], [10, 3], [10, 2], [11, 2], [12, 2], [12, 3], [12, 4]], "colorSlot": 0 }, { "id": 2, "cells": [[4, 8], [4, 9], [3, 9], [3, 10], [4, 10], [5, 10], [5, 9], [5, 8], [5, 7], [6, 7], [6, 8]], "colorSlot": 0 }, { "id": 3, "cells": [[12, 10], [12, 11], [12, 12], [12, 13], [12, 14], [12, 15], [12, 16], [12, 17], [13, 17], [13, 16], [13, 15], [13, 14], [13, 13], [13, 12]], "colorSlot": 2 }, { "id": 4, "cells": [[11, 5], [11, 6], [12, 6], [12, 5], [13, 5], [13, 6], [13, 7], [12, 7], [11, 7], [11, 8], [12, 8], [13, 8], [14, 8], [14, 7]], "colorSlot": 2 }, { "id": 5, "cells": [[17, 18], [17, 19], [16, 19], [16, 18], [15, 18], [15, 17], [16, 17], [16, 16], [16, 15], [15, 15], [14, 15], [14, 16], [14, 17], [14, 18]], "colorSlot": 3 }, { "id": 6, "cells": [[9, 12], [10, 12], [10, 13], [10, 14], [10, 15], [10, 16], [10, 17], [9, 17], [8, 17], [8, 18], [7, 18]], "colorSlot": 3 }, { "id": 7, "cells": [[15, 9], [15, 10], [15, 11], [15, 12], [15, 13], [14, 13], [14, 12], [14, 11], [13, 11], [13, 10], [14, 10], [14, 9], [13, 9], [12, 9], [11, 9], [11, 10]], "colorSlot": 3 }, { "id": 8, "cells": [[7, 15], [6, 15], [6, 16], [7, 16], [8, 16], [9, 16], [9, 15], [8, 15], [8, 14], [9, 14], [9, 13], [8, 13], [8, 12], [7, 12], [6, 12]], "colorSlot": 0 }, { "id": 9, "cells": [[5, 11], [6, 11], [7, 11], [7, 10], [6, 10], [6, 9], [7, 9], [7, 8], [7, 7]], "colorSlot": 3 }, { "id": 10, "cells": [[17, 11], [17, 10], [18, 10], [19, 10]], "colorSlot": 2 }, { "id": 11, "cells": [[11, 16], [11, 15], [11, 14], [11, 13], [11, 12], [11, 11], [10, 11], [9, 11], [8, 11], [8, 10]], "colorSlot": 1 }, { "id": 12, "cells": [[19, 8], [20, 8], [20, 9], [19, 9], [18, 9], [18, 8]], "colorSlot": 3 }, { "id": 13, "cells": [[3, 8], [2, 8]], "colorSlot": 1 }, { "id": 14, "cells": [[6, 13], [7, 13], [7, 14], [6, 14]], "colorSlot": 2 }, { "id": 15, "cells": [[9, 10], [10, 10], [10, 9], [9, 9], [8, 9], [8, 8]], "colorSlot": 2 }, { "id": 16, "cells": [[8, 7], [9, 7], [9, 6], [9, 5]], "colorSlot": 1 }, { "id": 17, "cells": [[5, 19], [6, 19], [6, 18], [5, 18]], "colorSlot": 4 }, { "id": 18, "cells": [[11, 1], [11, 0]], "colorSlot": 1 }, { "id": 19, "cells": [[7, 17], [6, 17]], "colorSlot": 2 }], "proofHash": "381045c2a280c1a922e744edf20002158a19f75d6dca331ccd45a85bbb3ee258" }];

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\v2-trial.mjs
  var v2Catalog2 = [...artworkCatalog, ...v2Catalog];
  var key = "app019.ribbon-v2-trial.1";
  var names = { heart: "\u30CF\u30FC\u30C8", flower: "\u82B1", butterfly: "\u8776", gift: "\u30AE\u30D5\u30C8", leaf: "\u8449", star: "\u661F" };
  var tiers = ["\u5165\u9580", "\u521D\u7D1A", "\u4E2D\u7D1A", "\u4E0A\u7D1A", "\u9AD8\u5BC6\u5EA6"];
  var palette = ["#bb6184", "#5889ba", "#b78c53", "#8773b7", "#4f929e", "#ce7768"];
  var art = { heart: "M100 167 C65 139 13 110 17 66 C22 21 77 17 100 52 C123 17 178 21 183 66 C187 110 135 139 100 167Z", flower: "M100 31 C124 1 158 22 151 58 C190 52 199 94 166 111 C190 146 158 178 124 155 C111 196 70 194 64 154 C24 173 3 135 33 108 C-1 87 18 48 55 59 C48 23 80 10 100 31Z", butterfly: "M96 95 C35 2 -13 17 14 85 C24 108 55 112 80 111 C21 113 20 178 66 167 C88 161 94 135 100 117 C106 135 112 161 134 167 C180 178 179 113 120 111 C145 112 176 108 186 85 C213 17 165 2 104 95 L100 62Z", gift: "M30 80H170V171H30Z M20 62H180V81H20Z M100 62C41 60 30 13 64 20C87 23 100 62 100 62C113 23 136 13 151 25C169 53 100 62 100 62Z M91 82H109V171H91Z", leaf: "M27 164C10 87 69 20 171 24C180 122 118 178 27 164Z M31 162L160 35", star: "M100 13L124 73L190 77L139 119L155 183L100 145L45 183L61 119L10 77L76 73Z" };
  var pictureSerial = 0;
  function picture(m, percent = 100) {
    const serial = ++pictureSerial;
    return '<svg viewBox="0 0 200 200" aria-label="' + names[m] + '" role="img"><defs><linearGradient id="art-gradient-' + serial + '" x2="1" y2="1"><stop stop-color="#f5c5bb"/><stop offset=".5" stop-color="#cc82a4"/><stop offset="1" stop-color="#8f7ab9"/></linearGradient><clipPath id="art-fill-' + serial + '"><rect x="0" y="' + (200 - 2 * percent) + '" width="200" height="' + 2 * percent + '"/></clipPath></defs><path d="' + art[m] + '" fill="#eee0e1" stroke="#b8a5b3" stroke-width="2"/><g clip-path="url(#art-fill-' + serial + ')"><path d="' + art[m] + '" fill="url(#art-gradient-' + serial + ')" stroke="#a56d87" stroke-width="2"/><path d="' + art[m] + '" fill="none" stroke="#fff" stroke-width="3" opacity=".5" transform="translate(4 4) scale(.96)"/><path d="M25 80 Q100 28 175 80 M25 114 Q100 63 175 114 M35 147 Q100 96 165 147" fill="none" stroke="#fff" stroke-width="2" opacity=".14" style="mix-blend-mode:soft-light"/></g></svg>';
  }
  function thumbnail(p) {
    const lines = p.arrows.map((a) => '<path d="' + a.cells.map(([x, y], i) => (i ? "L" : "M") + (x + 0.5) + " " + (y + 0.5)).join(" ") + '" stroke="' + p.palette[a.colorSlot] + '" stroke-width=".82" stroke-linejoin="round" stroke-linecap="round" fill="none"/>').join("");
    return '<svg viewBox="0 0 ' + p.width + " " + p.height + '" aria-hidden="true">' + lines + "</svg>";
  }
  function load() {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      if (v?.version === 1 && ["A", "B", "C"].includes(v.variant) && Array.isArray(v.done) && v.done.every((id) => v2Catalog2.some((p) => p.id === id)) && (!v.session || v2Catalog2.some((p) => p.id === v.session.id && Array.isArray(v.session.removed) && v.session.removed.length < p.arrows.length && replay(p, v.session.removed)))) return v;
    } catch {
    }
    return { version: 1, variant: "C", done: [], session: null };
  }
  function startV2() {
    const root = document.querySelector("main"), banner = document.querySelector("#banner"), audio = createGameAudio();
    let state = load(), view, puzzle, screen = "home", locked = false, last = 0;
    const settings = { sound: false, vibration: false, motion: true };
    try {
      const old = JSON.parse(localStorage.getItem("arrow-escape-puzzle.app019"));
      for (const k of Object.keys(settings)) if (typeof old?.settings?.[k] === "boolean") settings[k] = old.settings[k];
    } catch {
    }
    const motion = () => motionEnabled(settings);
    document.documentElement.lang = "ja";
    document.documentElement.dataset.motion = settings.motion ? "on" : "off";
    document.documentElement.dataset.theme = "system";
    document.title = "\u30EA\u30DC\u30F3\u307B\u3069\u304D \xB7 V2\u8A66\u904A";
    banner.hidden = true;
    const save = () => {
      try {
        localStorage.setItem(key, JSON.stringify(state));
        return true;
      } catch {
        return false;
      }
    };
    const button = (act, txt, cls = "") => '<button data-v2="' + act + '" class="' + cls + '">' + txt + "</button>";
    const heading = (title, action = "home") => '<header class="top">' + button(action, "\u2039", "icon") + "<h1>" + title + "</h1><span></span></header>";
    function showHome() {
      screen = "home";
      root.dataset.screen = "v2-home";
      root.innerHTML = '<header class="v2-home-top"><a href="./">\u5F93\u6765\u7248\u3078</a><a href="?v3=1">\u30A2\u30C8\u30EA\u30A8 V3</a></header><section class="v2-hero"><div class="v2-art">' + thumbnail(artworkCatalog[0]) + '</div><h1>\u30EA\u30DC\u30F3\u307B\u3069\u304D</h1><p>\u3072\u3068\u3064\u305A\u3064\u3001\u304D\u308C\u3044\u306B\u307B\u3069\u3053\u3046\u3002</p></section><div class="v2-variants" aria-label="\u6F14\u51FA\u6BD4\u8F03">' + ["A", "B", "C"].map((v, i) => '<button data-v2="variant:' + v + '" aria-pressed="' + (state.variant === v) + '">' + ["\u9020\u5F62", "\u5DFB\u304D\u53D6\u308A", "\u4F5C\u54C1\u5B8C\u6210"][i] + "</button>").join("") + '</div><p class="v2-note">\u540C\u3058\u554F\u984C\u3067\u6F14\u51FA\u306E\u9055\u3044\u3092\u6BD4\u8F03\u3067\u304D\u307E\u3059\u3002</p>' + button(state.session ? "resume" : "stage:art-heart-01", state.session ? "\u7D9A\u304D\u304B\u3089" : "\u6700\u521D\u306E\u4F5C\u54C1\u3092\u307B\u3069\u304F", "primary v2-primary") + button("stages", "\u4F5C\u54C1\u3092\u9078\u3076", "v2-wide") + button("gallery", "\u30AE\u30E3\u30E9\u30EA\u30FC\u3000" + state.done.length + " / " + v2Catalog2.length, "v2-wide") + '<p class="v2-note">\u65B0\u3057\u3044\u56F3\u67C46\u4F5C\u54C1\uFF0B\u6BD4\u8F03\u752830\u554F\u3002\u96E3\u6613\u5EA6\u306F\u8ABF\u6574\u4E2D\u3002\u5F93\u6765\u7248\u306E\u8A18\u9332\u3068\u306F\u5225\u3067\u3059\u3002</p>';
    }
    function showStages() {
      screen = "stages";
      root.dataset.screen = "v2-stages";
      root.innerHTML = heading("\u4F5C\u54C1\u3092\u9078\u3076") + '<section class="v2-stage-group"><h2>\u56F3\u67C4\u4F5C\u54C1 \xB7 \u65B0\u4F5C</h2><div class="v2-art-grid">' + artworkCatalog.map((p) => '<button data-v2="stage:' + p.id + '">' + thumbnail(p) + "<span>" + names[p.motif] + (state.done.includes(p.id) ? " \u2713" : "") + "</span></button>").join("") + '</div></section><h2 class="v2-old-label">\u5F93\u6765\u306E\u6BD4\u8F03\u554F\u984C</h2>' + tiers.map((name, t) => '<section class="v2-stage-group"><h2>' + name + '</h2><div class="v2-stage-grid">' + v2Catalog.filter((p) => p.difficulty === t).map((p) => button("stage:" + p.id, names[p.motif] + (state.done.includes(p.id) ? " \u2713" : ""))).join("") + "</div></section>").join("");
    }
    function showGallery() {
      screen = "gallery";
      root.dataset.screen = "v2-gallery";
      root.innerHTML = heading("\u30AE\u30E3\u30E9\u30EA\u30FC") + '<p class="v2-note">\u5B8C\u6210\u3057\u305F\u4F5C\u54C1\u3092\u96C6\u3081\u3088\u3046\u3002</p><div class="v2-gallery">' + v2Catalog2.map((p) => '<div class="v2-gallery-item">' + (p.artwork && state.done.includes(p.id) ? thumbnail(p) : picture(p.motif, state.done.includes(p.id) ? 100 : 0)) + "<span>" + names[p.motif] + " \xB7 " + (p.artwork ? "\u56F3\u67C4\u4F5C\u54C1" : tiers[p.difficulty]) + "</span></div>").join("") + "</div>";
    }
    function start2(p, restore = false) {
      if (!p) return;
      puzzle = p;
      locked = false;
      last = 0;
      screen = "game";
      if (!restore && state.session?.id !== p.id) {
        if (state.session && !confirm("\u5225\u306E\u4F5C\u54C1\u3092\u59CB\u3081\u307E\u3059\u304B\uFF1F \u73FE\u5728\u306E\u8A66\u904A\u306E\u9014\u4E2D\u7D4C\u904E\u306F\u7D42\u4E86\u3057\u307E\u3059\u3002")) return;
        state.session = { id: p.id, removed: [], misses: 0 };
      }
      if (!save()) {
        showHome();
        return;
      }
      root.dataset.screen = "v2-game";
      root.innerHTML = heading(names[p.motif] + " \xB7 " + (p.artwork ? "\u56F3\u67C4\u4F5C\u54C1" : tiers[p.difficulty])) + '<div class="meters"><span>\u6B8B\u308A <strong id="v2-remaining"></strong></span><span>\u30DF\u30B9 <strong id="v2-miss"></strong></span></div><div class="clear-progress"><span id="v2-progress"></span></div><div class="board-shell v2-board-shell ' + (p.artwork ? "v2-artwork-shell" : "") + '"><div id="board" tabindex="-1"></div></div><p id="v2-message" role="status"></p>' + (state.variant === "B" ? '<div class="v2-collect" aria-label="\u5DFB\u304D\u53D6\u308A">' + (p.palette ?? palette).map((c, i) => '<span class="v2-spool" data-spool="' + i + '" style="--spool:' + c + '"><b></b></span>').join("") + "</div>" : state.variant === "C" ? '<div class="v2-work"><div class="v2-art" id="v2-art"></div><div><strong>\u4F5C\u54C1\u3092\u5B8C\u6210\u3055\u305B\u3088\u3046</strong><small id="v2-percent"></small></div></div>' : "") + '<div class="game-controls">' + button("hint", "\u30D2\u30F3\u30C8") + button("zoom", "\u62E1\u5927") + button("fit", "\u5168\u4F53\u8868\u793A") + button("reset", "\u3084\u308A\u76F4\u3057") + "</div>";
      view = createBoard(root.querySelector("#board"), p, { activate: attempt, label: (a) => a ? "\u30EA\u30DC\u30F3 " + (a.id + 1) + " " + direction(a.cells).join(",") : "\u30EA\u30DC\u30F3\u76E4\u9762", motion, trial: true });
      for (const id of state.session.removed) view.remove(p.arrows.find((a) => a.id === id));
      update();
    }
    function update() {
      const s = state.session, percent = Math.round(s.removed.length / puzzle.arrows.length * 100);
      root.querySelector("#v2-remaining").textContent = puzzle.arrows.length - s.removed.length;
      root.querySelector("#v2-miss").textContent = s.misses;
      root.querySelector("#v2-progress").style.width = percent + "%";
      if (state.variant === "B") {
        for (const el2 of root.querySelectorAll(".v2-spool")) {
          const i = +el2.dataset.spool, n = s.removed.filter((id) => (puzzle.arrows.find((a) => a.id === id).colorSlot ?? id % 6) === i).length;
          el2.style.setProperty("--w", Math.min(1, n / 3));
          el2.querySelector("b").textContent = n || "";
        }
      }
      if (state.variant === "C") {
        root.querySelector("#v2-art").innerHTML = picture(puzzle.motif, percent);
        root.querySelector("#v2-percent").textContent = percent + "%";
      }
    }
    function attempt(id) {
      if (screen !== "game" || locked) return;
      const s = state.session, b = board(puzzle, s.removed), a = b.arrows.find((a2) => a2.id === id);
      if (!a) return;
      const blocked = b.blocker(a);
      view.clearMarks();
      if (blocked) {
        s.misses++;
        save();
        update();
        view.mark(a, blocked);
        root.querySelector("#v2-message").textContent = "\u5148\u306B\u9032\u8DEF\u3092\u7A7A\u3051\u3088\u3046";
        return;
      }
      const before = [...s.removed];
      s.removed.push(id);
      const finish = s.removed.length === puzzle.arrows.length;
      if (!finish && !save()) {
        s.removed = before;
        root.querySelector("#v2-message").textContent = "\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093";
        return;
      }
      view.remove(a, true);
      update();
      root.querySelector("#v2-message").textContent = "";
      if (state.variant === "B" && motion()) {
        const el2 = root.querySelector('[data-spool="' + (a.colorSlot ?? id % 6) + '"]'), bounds = root.querySelector("#board").getBoundingClientRect(), dest = el2.getBoundingClientRect(), [dx, dy] = direction(a.cells);
        const x = dx > 0 ? bounds.right : dx < 0 ? bounds.left : bounds.left + bounds.width * (a.cells.at(-1)[0] + 0.5) / puzzle.width;
        const y = dy > 0 ? bounds.bottom : dy < 0 ? bounds.top : bounds.top + bounds.height * (a.cells.at(-1)[1] + 0.5) / puzzle.height;
        const swatch = document.createElement("span");
        swatch.className = "v2-winding";
        swatch.style.background = (puzzle.palette ?? palette)[a.colorSlot ?? id % 6];
        swatch.style.left = x + "px";
        swatch.style.top = y + "px";
        document.body.append(swatch);
        const anim = swatch.animate([{ transform: "translate(-50%,-50%) rotate(0deg) scale(1)" }, { transform: "translate(" + (dest.left + dest.width / 2 - x) + "px," + (dest.top + dest.height / 2 - y) + "px) rotate(540deg) scale(.15)" }], { duration: 290, easing: "ease-in-out", delay: 90 });
        anim.finished.then(() => {
          swatch.remove();
          if (el2.isConnected) {
            el2.classList.remove("spool-pop");
            void el2.offsetWidth;
            el2.classList.add("spool-pop");
          }
        }).catch(() => swatch.remove());
      }
      if (settings.sound) {
        const now = performance.now(), pitch = now - last < 500 ? 659 : 523;
        void audio.play(settings, finish ? [523, 659, 784] : [pitch, pitch * 1.25], { duration: 0.09, volume: 0.045 });
        last = now;
      }
      vibrate(settings, finish ? [20, 30, 20] : 10);
      if (finish) {
        locked = true;
        const prior = state.done;
        state.done = [.../* @__PURE__ */ new Set([...prior, puzzle.id])];
        state.session = null;
        if (!save()) {
          state.done = prior;
          state.session = { id: puzzle.id, removed: before, misses: s.misses };
          start2(puzzle, true);
          return;
        }
        const p = puzzle;
        setTimeout(() => showClear(p), motion() ? 450 : 80);
      }
    }
    function showClear(p) {
      screen = "clear";
      locked = false;
      root.dataset.screen = "v2-clear";
      const i = v2Catalog2.indexOf(p), next = v2Catalog2[(i + 1) % v2Catalog2.length];
      root.innerHTML = heading("\u5B8C\u6210\uFF01") + '<section class="v2-result">' + (state.variant === "C" ? '<div class="v2-art">' + (p.artwork ? thumbnail(p) : picture(p.motif)) + "</div>" : '<div class="success">\u2713</div>') + "<h2>" + names[p.motif] + "\u3092\u307B\u3069\u304D\u307E\u3057\u305F</h2><p>\u4F5C\u54C1 " + state.done.length + " / " + v2Catalog2.length + "</p>" + button("stage:" + next.id, "\u6B21\u306E\u4F5C\u54C1", "primary v2-primary") + button("stages", "\u4F5C\u54C1\u3092\u9078\u3076", "v2-wide") + button("home", "\u30DB\u30FC\u30E0", "v2-wide") + "</section>";
    }
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-v2]");
      if (!b || locked) return;
      const [a, id] = b.dataset.v2.split(":");
      if (a === "home") showHome();
      else if (a === "stages") showStages();
      else if (a === "gallery") showGallery();
      else if (a === "variant") {
        state.variant = id;
        save();
        showHome();
      } else if (a === "resume") start2(v2Catalog2.find((p) => p.id === state.session?.id), true);
      else if (a === "stage") start2(v2Catalog2.find((p) => p.id === id));
      else if (a === "hint") {
        const h = board(puzzle, state.session.removed).hint();
        if (h) view.mark(h);
      } else if (a === "zoom") view.zoomIn();
      else if (a === "fit") view.reset();
      else if (a === "reset" && confirm("\u3053\u306E\u4F5C\u54C1\u3092\u6700\u521D\u304B\u3089\u3084\u308A\u76F4\u3057\u307E\u3059\u304B\uFF1F")) {
        state.session = null;
        start2(puzzle);
      }
    });
    showHome();
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js?_previewAsset=6").catch(() => {
    });
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\v3-curated.mjs
  var curated = [{ "id": "atelier-flower", "version": 1, "difficulty": 2, "motif": "flower", "width": 23, "height": 25, "artwork": true, "arrows": [{ "id": 0, "cells": [[11, 18], [11, 19], [11, 20], [11, 21], [11, 22], [11, 23], [11, 24]], "colorSlot": 5 }, { "id": 1, "cells": [[8, 6], [8, 5], [8, 4], [7, 4], [6, 4], [6, 3], [5, 3], [4, 3], [3, 3], [2, 3], [2, 4], [1, 4]], "colorSlot": 1 }, { "id": 2, "cells": [[8, 8], [7, 8], [6, 8], [5, 8], [4, 8], [3, 8], [3, 7], [2, 7], [1, 7], [1, 6], [1, 5]], "colorSlot": 1 }, { "id": 3, "cells": [[7, 7], [6, 7], [5, 7], [4, 7], [4, 6], [5, 6], [6, 6], [7, 6], [7, 5], [6, 5], [5, 5], [5, 4], [4, 4], [3, 4]], "colorSlot": 2 }, { "id": 4, "cells": [[14, 6], [14, 5], [14, 4], [15, 4], [16, 4], [16, 3], [17, 3], [18, 3], [19, 3], [20, 3], [20, 4], [21, 4]], "colorSlot": 1 }, { "id": 5, "cells": [[14, 8], [15, 8], [16, 8], [17, 8], [18, 8], [19, 8], [19, 7], [20, 7], [21, 7], [21, 6], [21, 5]], "colorSlot": 1 }, { "id": 6, "cells": [[15, 7], [16, 7], [17, 7], [18, 7], [18, 6], [17, 6], [16, 6], [15, 6], [15, 5], [16, 5], [17, 5], [17, 4], [18, 4], [19, 4]], "colorSlot": 2 }, { "id": 7, "cells": [[8, 11], [8, 12], [8, 13], [7, 13], [6, 13], [6, 14], [5, 14], [4, 14], [3, 14], [2, 14], [2, 13], [1, 13]], "colorSlot": 0 }, { "id": 8, "cells": [[8, 9], [7, 9], [6, 9], [5, 9], [4, 9], [3, 9], [3, 10], [2, 10], [1, 10], [1, 11], [1, 12]], "colorSlot": 0 }, { "id": 9, "cells": [[7, 10], [6, 10], [5, 10], [4, 10], [4, 11], [5, 11], [6, 11], [7, 11], [7, 12], [6, 12], [5, 12], [5, 13], [4, 13], [3, 13]], "colorSlot": 3 }, { "id": 10, "cells": [[14, 11], [14, 12], [14, 13], [15, 13], [16, 13], [16, 14], [17, 14], [18, 14], [19, 14], [20, 14], [20, 13], [21, 13]], "colorSlot": 0 }, { "id": 11, "cells": [[14, 9], [15, 9], [16, 9], [17, 9], [18, 9], [19, 9], [19, 10], [20, 10], [21, 10], [21, 11], [21, 12]], "colorSlot": 0 }, { "id": 12, "cells": [[15, 10], [16, 10], [17, 10], [18, 10], [18, 11], [17, 11], [16, 11], [15, 11], [15, 12], [16, 12], [17, 12], [17, 13], [18, 13], [19, 13]], "colorSlot": 3 }, { "id": 13, "cells": [[10, 20], [9, 20], [8, 20], [8, 19], [7, 19], [6, 19], [6, 18], [5, 18], [4, 18]], "colorSlot": 5 }, { "id": 14, "cells": [[10, 22], [9, 22], [9, 21], [8, 21], [7, 21], [6, 21], [6, 20], [5, 20], [4, 20], [4, 19]], "colorSlot": 5 }, { "id": 15, "cells": [[12, 20], [13, 20], [14, 20], [14, 19], [15, 19], [16, 19], [16, 18], [17, 18], [18, 18], [18, 19], [18, 20], [17, 20], [16, 20], [16, 21], [15, 21], [14, 21], [13, 21], [13, 22], [12, 22]], "colorSlot": 5 }, { "id": 16, "cells": [[9, 5], [9, 4], [9, 3], [9, 2], [10, 2], [10, 1], [10, 0]], "colorSlot": 2 }, { "id": 17, "cells": [[12, 13], [11, 13], [10, 13], [9, 13], [9, 12], [9, 11], [9, 10], [9, 9], [9, 8], [9, 7]], "colorSlot": 4 }, { "id": 18, "cells": [[11, 11], [11, 10], [11, 9], [10, 9], [10, 10], [10, 11], [10, 12], [11, 12], [12, 12], [12, 11], [12, 10], [12, 9], [12, 8], [11, 8], [10, 8]], "colorSlot": 4 }, { "id": 19, "cells": [[13, 14], [13, 15], [13, 16], [12, 16], [12, 17], [11, 17], [10, 17], [10, 16], [9, 16], [9, 15], [9, 14]], "colorSlot": 0 }, { "id": 20, "cells": [[13, 13], [13, 12], [13, 11], [13, 10], [13, 9], [13, 8], [13, 7], [12, 7], [11, 7], [10, 7]], "colorSlot": 4 }, { "id": 21, "cells": [[11, 0], [12, 0], [12, 1], [12, 2], [13, 2], [13, 3], [13, 4], [13, 5]], "colorSlot": 2 }, { "id": 22, "cells": [[10, 5], [10, 4], [10, 3]], "colorSlot": 3 }, { "id": 23, "cells": [[12, 14], [12, 15], [11, 15], [10, 15], [10, 14]], "colorSlot": 3 }, { "id": 24, "cells": [[11, 3], [12, 3], [12, 4], [12, 5]], "colorSlot": 3 }], "proofHash": "309679f5d3133672d74a78af63f25f585d1a98b847c93ab87176c52bf3efb7e2" }, { "id": "atelier-gift", "version": 1, "difficulty": 2, "motif": "gift", "width": 21, "height": 21, "artwork": true, "arrows": [{ "id": 0, "cells": [[10, 5], [10, 4]], "colorSlot": 4 }, { "id": 1, "cells": [[8, 6], [7, 6], [6, 6], [5, 6], [4, 6], [3, 6], [2, 6], [1, 6], [0, 6], [0, 7]], "colorSlot": 1 }, { "id": 2, "cells": [[12, 6], [13, 6], [14, 6], [15, 6], [16, 6], [17, 6], [18, 6], [19, 6], [20, 6], [20, 7]], "colorSlot": 1 }, { "id": 3, "cells": [[8, 7], [7, 7], [6, 7], [5, 7], [4, 7], [3, 7], [2, 7], [1, 7], [1, 8]], "colorSlot": 2 }, { "id": 4, "cells": [[12, 7], [13, 7], [14, 7], [15, 7], [16, 7], [17, 7], [18, 7], [19, 7], [19, 8]], "colorSlot": 2 }, { "id": 5, "cells": [[9, 6], [9, 7], [9, 8], [9, 9], [9, 10], [9, 11], [9, 12], [9, 13], [9, 14], [9, 15], [9, 16], [9, 17], [9, 18], [9, 19]], "colorSlot": 3 }, { "id": 6, "cells": [[10, 6], [10, 7], [10, 8], [10, 9], [10, 10], [10, 11], [10, 12], [10, 13], [10, 14], [10, 15], [10, 16], [10, 17], [10, 18], [10, 19]], "colorSlot": 4 }, { "id": 7, "cells": [[11, 6], [11, 7], [11, 8], [11, 9], [11, 10], [11, 11], [11, 12], [11, 13], [11, 14], [11, 15], [11, 16], [11, 17], [11, 18], [11, 19]], "colorSlot": 3 }, { "id": 8, "cells": [[6, 12], [6, 13], [6, 14], [7, 14], [7, 13], [7, 12], [7, 11], [6, 11], [5, 11], [4, 11], [4, 12], [4, 13], [4, 14], [4, 15], [4, 16], [5, 16], [6, 16], [7, 16], [8, 16], [8, 17], [8, 18], [8, 19], [7, 19], [6, 19], [5, 19], [4, 19], [3, 19], [2, 19], [2, 18], [2, 17], [2, 16], [2, 15], [2, 14], [2, 13], [2, 12], [2, 11], [2, 10], [2, 9]], "colorSlot": 0 }, { "id": 9, "cells": [[14, 12], [14, 13], [14, 14], [13, 14], [13, 13], [13, 12], [13, 11], [14, 11], [15, 11], [16, 11], [16, 12], [16, 13], [16, 14], [16, 15], [16, 16], [15, 16], [14, 16], [13, 16], [12, 16], [12, 17], [12, 18], [12, 19], [13, 19], [14, 19], [15, 19], [16, 19], [17, 19], [18, 19], [18, 18], [18, 17], [18, 16], [18, 15], [18, 14], [18, 13], [18, 12], [18, 11], [18, 10], [18, 9]], "colorSlot": 0 }, { "id": 10, "cells": [[5, 12], [5, 13], [5, 14], [5, 15], [6, 15], [7, 15], [8, 15], [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [8, 9], [7, 9], [6, 9], [5, 9], [4, 9], [3, 9]], "colorSlot": 2 }, { "id": 11, "cells": [[15, 12], [15, 13], [15, 14], [15, 15], [14, 15], [13, 15], [12, 15], [12, 14], [12, 13], [12, 12], [12, 11], [12, 10], [12, 9], [13, 9], [14, 9], [15, 9], [16, 9], [17, 9]], "colorSlot": 2 }, { "id": 12, "cells": [[8, 5], [7, 5], [6, 5], [5, 5], [4, 5], [3, 5], [3, 4], [3, 3], [3, 2]], "colorSlot": 4 }, { "id": 13, "cells": [[12, 4], [12, 3], [12, 2], [13, 2], [13, 1], [14, 1], [15, 1], [16, 1], [16, 2], [17, 2], [17, 3], [17, 4], [17, 5], [16, 5], [15, 5], [14, 5], [13, 5], [12, 5]], "colorSlot": 4 }, { "id": 14, "cells": [[4, 17], [5, 17], [6, 17], [7, 17], [7, 18], [6, 18], [5, 18], [4, 18], [3, 18], [3, 17], [3, 16], [3, 15], [3, 14], [3, 13], [3, 12], [3, 11], [3, 10]], "colorSlot": 1 }, { "id": 15, "cells": [[16, 17], [15, 17], [14, 17], [13, 17], [13, 18], [14, 18], [15, 18], [16, 18], [17, 18], [17, 17], [17, 16], [17, 15], [17, 14], [17, 13], [17, 12], [17, 11], [17, 10]], "colorSlot": 1 }, { "id": 16, "cells": [[7, 10], [6, 10], [5, 10], [4, 10]], "colorSlot": 2 }, { "id": 17, "cells": [[7, 4], [6, 4], [6, 3], [5, 3], [4, 3], [4, 4]], "colorSlot": 3 }, { "id": 18, "cells": [[16, 10], [15, 10], [14, 10], [13, 10]], "colorSlot": 2 }, { "id": 19, "cells": [[13, 4], [14, 4], [14, 3], [15, 3], [16, 3], [16, 4]], "colorSlot": 3 }, { "id": 20, "cells": [[4, 2], [4, 1], [5, 1], [6, 1], [7, 1], [7, 2], [8, 2], [8, 3], [8, 4]], "colorSlot": 4 }], "proofHash": "6f87b3775609c9cb92992165f236eb7f22ae55abd9a360d847f22e0be49f6d50" }, { "id": "atelier-leaf", "version": 1, "difficulty": 2, "motif": "leaf", "width": 21, "height": 23, "artwork": true, "arrows": [{ "id": 0, "cells": [[10, 0], [10, 1], [10, 2], [10, 3], [10, 4], [10, 5], [10, 6], [10, 7], [10, 8], [10, 9], [10, 10], [10, 11], [10, 12], [10, 13], [10, 14], [10, 15], [10, 16], [10, 17], [10, 18], [10, 19], [10, 20], [10, 21], [10, 22]], "colorSlot": 0 }, { "id": 1, "cells": [[9, 2], [9, 3], [9, 4], [9, 5], [8, 5], [7, 5], [7, 6], [7, 7], [6, 7], [5, 7], [5, 8], [5, 9], [4, 9], [3, 9], [3, 10], [3, 11], [3, 12], [2, 12], [1, 12], [1, 13], [1, 14], [1, 15]], "colorSlot": 2 }, { "id": 2, "cells": [[11, 2], [11, 3], [11, 4], [11, 5], [12, 5], [13, 5], [13, 6], [13, 7], [14, 7], [15, 7], [15, 8], [15, 9], [16, 9], [17, 9], [17, 10], [17, 11], [17, 12], [18, 12], [19, 12], [19, 13], [19, 14], [19, 15]], "colorSlot": 2 }, { "id": 3, "cells": [[2, 16], [3, 16], [3, 15], [3, 14], [3, 13], [4, 13], [5, 13], [5, 12], [5, 11], [6, 11], [7, 11], [7, 10], [7, 9], [8, 9], [9, 9], [9, 8], [9, 7], [9, 6]], "colorSlot": 3 }, { "id": 4, "cells": [[11, 6], [11, 7], [11, 8], [11, 9], [12, 9], [13, 9], [13, 10], [13, 11], [14, 11], [15, 11], [15, 12], [15, 13], [16, 13], [17, 13], [17, 14], [17, 15], [17, 16], [18, 16]], "colorSlot": 3 }, { "id": 5, "cells": [[4, 18], [4, 17], [5, 17], [5, 16], [5, 15], [6, 15], [7, 15], [7, 14], [7, 13], [8, 13], [9, 13], [9, 12], [9, 11], [9, 10]], "colorSlot": 1 }, { "id": 6, "cells": [[11, 10], [11, 11], [11, 12], [11, 13], [12, 13], [13, 13], [13, 14], [13, 15], [14, 15], [15, 15], [15, 16], [15, 17], [16, 17], [16, 18]], "colorSlot": 1 }, { "id": 7, "cells": [[6, 19], [7, 19], [7, 18], [7, 17], [8, 17], [9, 17], [9, 16], [9, 15], [9, 14]], "colorSlot": 4 }, { "id": 8, "cells": [[11, 14], [11, 15], [11, 16], [11, 17], [12, 17], [13, 17], [13, 18], [13, 19], [14, 19]], "colorSlot": 4 }, { "id": 9, "cells": [[8, 20], [9, 20], [9, 19], [9, 18]], "colorSlot": 5 }, { "id": 10, "cells": [[11, 18], [11, 19], [11, 20], [12, 20]], "colorSlot": 5 }], "proofHash": "c7b81455d439475aba8f8deeac5bf44a58b54bc82111fa9e61dfa4cf2d851eb7" }];

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\v3-balanced.mjs
  var balanced = [{ "id": "art-heart-01", "version": 1, "difficulty": 2, "motif": "heart", "width": 19, "height": 18, "artwork": true, "palette": ["#a43d63", "#c45679", "#dd7996", "#bc476e", "#e89da9", "#d36a86"], "arrows": [{ "id": 0, "cells": [[8, 3], [8, 4], [8, 5], [8, 6], [8, 7], [7, 7], [7, 8], [8, 8], [8, 9], [8, 10], [7, 10], [7, 9], [6, 9], [6, 10], [6, 11]], "colorSlot": 2 }, { "id": 1, "cells": [[6, 8], [5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [1, 7], [1, 6], [0, 6], [0, 5], [0, 4], [0, 3], [1, 3], [1, 2]], "colorSlot": 1 }, { "id": 2, "cells": [[7, 3], [6, 3], [6, 4], [7, 4], [7, 5], [6, 5], [6, 6], [6, 7], [5, 7], [4, 7], [3, 7], [2, 7], [2, 6], [2, 5], [1, 5], [1, 4], [2, 4], [2, 3]], "colorSlot": 0 }, { "id": 3, "cells": [[6, 1], [6, 2], [5, 2], [5, 1], [5, 0], [6, 0], [7, 0], [7, 1], [7, 2], [8, 2], [8, 1]], "colorSlot": 1 }, { "id": 4, "cells": [[2, 9], [3, 9], [4, 9], [5, 9], [5, 10], [5, 11], [5, 12]], "colorSlot": 3 }, { "id": 5, "cells": [[4, 5], [4, 4], [4, 3], [5, 3], [5, 4], [5, 5], [5, 6], [4, 6], [3, 6], [3, 5], [3, 4], [3, 3]], "colorSlot": 2 }, { "id": 6, "cells": [[8, 13], [8, 12], [8, 11], [7, 11], [7, 12], [6, 12], [6, 13], [7, 13], [7, 14], [8, 14], [8, 15]], "colorSlot": 4 }, { "id": 7, "cells": [[3, 0], [4, 0], [4, 1], [3, 1]], "colorSlot": 0 }, { "id": 8, "cells": [[3, 10], [4, 10], [4, 11]], "colorSlot": 2 }, { "id": 9, "cells": [[4, 2], [3, 2], [2, 2], [2, 1]], "colorSlot": 3 }, { "id": 10, "cells": [[10, 3], [10, 4], [10, 5], [10, 6], [10, 7], [11, 7], [11, 8], [10, 8], [10, 9], [10, 10], [11, 10], [11, 9], [12, 9], [12, 10], [12, 11]], "pair": 0, "colorSlot": 2 }, { "id": 11, "cells": [[12, 8], [13, 8], [14, 8], [15, 8], [16, 8], [17, 8], [17, 7], [17, 6], [18, 6], [18, 5], [18, 4], [18, 3], [17, 3], [17, 2]], "pair": 1, "colorSlot": 1 }, { "id": 12, "cells": [[11, 3], [12, 3], [12, 4], [11, 4], [11, 5], [12, 5], [12, 6], [12, 7], [13, 7], [14, 7], [15, 7], [16, 7], [16, 6], [16, 5], [17, 5], [17, 4], [16, 4], [16, 3]], "pair": 2, "colorSlot": 0 }, { "id": 13, "cells": [[12, 1], [12, 2], [13, 2], [13, 1], [13, 0], [12, 0], [11, 0], [11, 1], [11, 2], [10, 2], [10, 1]], "pair": 3, "colorSlot": 1 }, { "id": 14, "cells": [[16, 9], [15, 9], [14, 9], [13, 9], [13, 10], [13, 11], [13, 12]], "pair": 4, "colorSlot": 3 }, { "id": 15, "cells": [[14, 5], [14, 4], [14, 3], [13, 3], [13, 4], [13, 5], [13, 6], [14, 6], [15, 6], [15, 5], [15, 4], [15, 3]], "pair": 5, "colorSlot": 2 }, { "id": 16, "cells": [[10, 13], [10, 12], [10, 11], [11, 11], [11, 12], [12, 12], [12, 13], [11, 13], [11, 14], [10, 14], [10, 15]], "pair": 6, "colorSlot": 4 }, { "id": 17, "cells": [[15, 0], [14, 0], [14, 1], [15, 1]], "pair": 7, "colorSlot": 0 }, { "id": 18, "cells": [[15, 10], [14, 10], [14, 11]], "pair": 8, "colorSlot": 2 }, { "id": 19, "cells": [[14, 2], [15, 2], [16, 2], [16, 1]], "pair": 9, "colorSlot": 3 }, { "id": 20, "cells": [[9, 2], [9, 3], [9, 4], [9, 5], [9, 6], [9, 7], [9, 8], [9, 9], [9, 10], [9, 11], [9, 12], [9, 13], [9, 14], [9, 15], [9, 16]], "center": true, "colorSlot": 0 }], "proofHash": "5556f54b09fc44257737f75e5eefea61f1d8189ed41ab2ddedd81a6ae71e762d" }, { "id": "art-flower-01", "version": 1, "difficulty": 2, "motif": "flower", "width": 21, "height": 21, "artwork": true, "palette": ["#d27799", "#b45d90", "#e6a3b4", "#b77db7", "#d4a066", "#ad6b9b"], "arrows": [{ "id": 0, "cells": [[8, 3], [9, 3], [9, 4], [9, 5], [9, 6], [9, 7], [9, 8], [9, 9], [9, 10], [9, 11], [9, 12]], "colorSlot": 2 }, { "id": 1, "cells": [[5, 6], [5, 5], [4, 5], [4, 6], [3, 6], [3, 5], [2, 5], [2, 6], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7], [6, 6], [6, 5]], "colorSlot": 1 }, { "id": 2, "cells": [[5, 15], [4, 15], [3, 15], [3, 16], [4, 16], [5, 16], [6, 16], [6, 15], [6, 14], [6, 13], [6, 12], [6, 11], [5, 11]], "colorSlot": 4 }, { "id": 3, "cells": [[8, 18], [8, 17], [8, 16], [8, 15], [8, 14], [8, 13], [8, 12], [8, 11], [8, 10], [7, 10], [7, 11], [7, 12], [7, 13]], "colorSlot": 3 }, { "id": 4, "cells": [[2, 8], [3, 8], [3, 9], [4, 9], [4, 8], [5, 8], [6, 8], [6, 9], [6, 10], [5, 10], [4, 10], [3, 10]], "colorSlot": 2 }, { "id": 5, "cells": [[8, 4], [8, 5], [8, 6], [8, 7], [8, 8], [8, 9], [7, 9], [7, 8], [7, 7], [7, 6], [7, 5]], "colorSlot": 0 }, { "id": 6, "cells": [[9, 13], [9, 14], [9, 15], [9, 16], [9, 17], [9, 18], [9, 19]], "colorSlot": 4 }, { "id": 7, "cells": [[2, 13], [2, 12], [3, 12], [3, 13], [4, 13], [4, 12], [4, 11], [3, 11]], "colorSlot": 3 }, { "id": 8, "cells": [[7, 3], [7, 4], [6, 4], [5, 4]], "colorSlot": 3 }, { "id": 9, "cells": [[5, 12], [5, 13], [5, 14], [4, 14], [3, 14], [2, 14], [2, 15]], "colorSlot": 2 }, { "id": 10, "cells": [[7, 14], [7, 15], [7, 16], [7, 17]], "colorSlot": 5 }, { "id": 11, "cells": [[4, 4], [3, 4]], "colorSlot": 0 }, { "id": 12, "cells": [[9, 1], [9, 2], [8, 2]], "colorSlot": 0 }, { "id": 13, "cells": [[12, 3], [11, 3], [11, 4], [11, 5], [11, 6], [11, 7], [11, 8], [11, 9], [11, 10], [11, 11], [11, 12]], "pair": 0, "colorSlot": 2 }, { "id": 14, "cells": [[15, 6], [15, 5], [16, 5], [16, 6], [17, 6], [17, 5], [18, 5], [18, 6], [18, 7], [17, 7], [16, 7], [15, 7], [14, 7], [14, 6], [14, 5]], "pair": 1, "colorSlot": 1 }, { "id": 15, "cells": [[15, 15], [16, 15], [17, 15], [17, 16], [16, 16], [15, 16], [14, 16], [14, 15], [14, 14], [14, 13], [14, 12], [14, 11], [15, 11]], "pair": 2, "colorSlot": 4 }, { "id": 16, "cells": [[12, 18], [12, 17], [12, 16], [12, 15], [12, 14], [12, 13], [12, 12], [12, 11], [12, 10], [13, 10], [13, 11], [13, 12], [13, 13]], "pair": 3, "colorSlot": 3 }, { "id": 17, "cells": [[18, 8], [17, 8], [17, 9], [16, 9], [16, 8], [15, 8], [14, 8], [14, 9], [14, 10], [15, 10], [16, 10], [17, 10]], "pair": 4, "colorSlot": 2 }, { "id": 18, "cells": [[12, 4], [12, 5], [12, 6], [12, 7], [12, 8], [12, 9], [13, 9], [13, 8], [13, 7], [13, 6], [13, 5]], "pair": 5, "colorSlot": 0 }, { "id": 19, "cells": [[11, 13], [11, 14], [11, 15], [11, 16], [11, 17], [11, 18], [11, 19]], "pair": 6, "colorSlot": 4 }, { "id": 20, "cells": [[18, 13], [18, 12], [17, 12], [17, 13], [16, 13], [16, 12], [16, 11], [17, 11]], "pair": 7, "colorSlot": 3 }, { "id": 21, "cells": [[13, 3], [13, 4], [14, 4], [15, 4]], "pair": 8, "colorSlot": 3 }, { "id": 22, "cells": [[15, 12], [15, 13], [15, 14], [16, 14], [17, 14], [18, 14], [18, 15]], "pair": 9, "colorSlot": 2 }, { "id": 23, "cells": [[13, 14], [13, 15], [13, 16], [13, 17]], "pair": 10, "colorSlot": 5 }, { "id": 24, "cells": [[16, 4], [17, 4]], "pair": 11, "colorSlot": 0 }, { "id": 25, "cells": [[11, 1], [11, 2], [12, 2]], "pair": 12, "colorSlot": 0 }, { "id": 26, "cells": [[10, 1], [10, 2], [10, 3], [10, 4], [10, 5], [10, 6], [10, 7], [10, 8], [10, 9], [10, 10], [10, 11], [10, 12], [10, 13], [10, 14], [10, 15], [10, 16], [10, 17], [10, 18], [10, 19]], "center": true, "colorSlot": 0 }], "proofHash": "696d1b31f1369f93b7ac1fdf41c68952b3fc412fcd6824d6e3413d05e273b127" }, { "id": "art-butterfly-01", "version": 1, "difficulty": 2, "motif": "butterfly", "width": 23, "height": 20, "artwork": true, "palette": ["#7663a7", "#a27bbd", "#d69dc1", "#668cb4", "#77a8b6", "#af87be"], "arrows": [{ "id": 0, "cells": [[7, 2], [7, 3], [8, 3], [8, 2], [9, 2], [9, 3], [10, 3], [10, 4], [9, 4], [9, 5], [10, 5], [10, 6], [9, 6], [9, 7], [10, 7], [10, 8], [10, 9], [10, 10], [10, 11]], "colorSlot": 2 }, { "id": 1, "cells": [[5, 8], [4, 8], [3, 8], [2, 8], [1, 8], [1, 7], [2, 7], [3, 7], [3, 6], [2, 6], [1, 6]], "colorSlot": 2 }, { "id": 2, "cells": [[3, 14], [3, 13], [3, 12], [4, 12], [5, 12], [6, 12], [7, 12], [8, 12], [9, 12], [10, 12], [10, 13], [10, 14]], "colorSlot": 3 }, { "id": 3, "cells": [[8, 5], [8, 4], [7, 4], [7, 5], [7, 6], [8, 6], [8, 7], [7, 7], [7, 8], [7, 9], [7, 10], [8, 10], [8, 9], [8, 8], [9, 8], [9, 9], [9, 10], [9, 11], [8, 11], [7, 11], [6, 11], [6, 10]], "colorSlot": 1 }, { "id": 4, "cells": [[8, 1], [7, 1], [6, 1], [6, 2], [6, 3], [6, 4], [6, 5], [6, 6], [6, 7], [6, 8], [6, 9], [5, 9], [5, 10], [5, 11], [4, 11]], "colorSlot": 0 }, { "id": 5, "cells": [[10, 15], [10, 16], [9, 16], [9, 15], [9, 14], [9, 13], [8, 13], [7, 13], [6, 13], [5, 13], [5, 14], [5, 15]], "colorSlot": 2 }, { "id": 6, "cells": [[5, 16], [6, 16], [6, 17], [7, 17], [7, 16], [7, 15], [6, 15], [6, 14], [7, 14], [8, 14], [8, 15], [8, 16], [8, 17]], "colorSlot": 3 }, { "id": 7, "cells": [[5, 3], [5, 4], [5, 5], [5, 6], [5, 7], [4, 7], [4, 6], [4, 5], [4, 4], [4, 3]], "colorSlot": 1 }, { "id": 8, "cells": [[2, 3], [2, 4], [1, 4], [1, 5], [2, 5], [3, 5], [3, 4], [3, 3], [3, 2], [4, 2], [5, 2], [5, 1], [4, 1]], "colorSlot": 3 }, { "id": 9, "cells": [[4, 13], [4, 14], [4, 15]], "colorSlot": 4 }, { "id": 10, "cells": [[4, 9], [4, 10], [3, 10], [3, 9], [2, 9]], "colorSlot": 1 }, { "id": 11, "cells": [[15, 2], [15, 3], [14, 3], [14, 2], [13, 2], [13, 3], [12, 3], [12, 4], [13, 4], [13, 5], [12, 5], [12, 6], [13, 6], [13, 7], [12, 7], [12, 8], [12, 9], [12, 10], [12, 11]], "pair": 0, "colorSlot": 2 }, { "id": 12, "cells": [[17, 8], [18, 8], [19, 8], [20, 8], [21, 8], [21, 7], [20, 7], [19, 7], [19, 6], [20, 6], [21, 6]], "pair": 1, "colorSlot": 2 }, { "id": 13, "cells": [[19, 14], [19, 13], [19, 12], [18, 12], [17, 12], [16, 12], [15, 12], [14, 12], [13, 12], [12, 12], [12, 13], [12, 14]], "pair": 2, "colorSlot": 3 }, { "id": 14, "cells": [[14, 5], [14, 4], [15, 4], [15, 5], [15, 6], [14, 6], [14, 7], [15, 7], [15, 8], [15, 9], [15, 10], [14, 10], [14, 9], [14, 8], [13, 8], [13, 9], [13, 10], [13, 11], [14, 11], [15, 11], [16, 11], [16, 10]], "pair": 3, "colorSlot": 1 }, { "id": 15, "cells": [[14, 1], [15, 1], [16, 1], [16, 2], [16, 3], [16, 4], [16, 5], [16, 6], [16, 7], [16, 8], [16, 9], [17, 9], [17, 10], [17, 11], [18, 11]], "pair": 4, "colorSlot": 0 }, { "id": 16, "cells": [[12, 15], [12, 16], [13, 16], [13, 15], [13, 14], [13, 13], [14, 13], [15, 13], [16, 13], [17, 13], [17, 14], [17, 15]], "pair": 5, "colorSlot": 2 }, { "id": 17, "cells": [[17, 16], [16, 16], [16, 17], [15, 17], [15, 16], [15, 15], [16, 15], [16, 14], [15, 14], [14, 14], [14, 15], [14, 16], [14, 17]], "pair": 6, "colorSlot": 3 }, { "id": 18, "cells": [[17, 3], [17, 4], [17, 5], [17, 6], [17, 7], [18, 7], [18, 6], [18, 5], [18, 4], [18, 3]], "pair": 7, "colorSlot": 1 }, { "id": 19, "cells": [[20, 3], [20, 4], [21, 4], [21, 5], [20, 5], [19, 5], [19, 4], [19, 3], [19, 2], [18, 2], [17, 2], [17, 1], [18, 1]], "pair": 8, "colorSlot": 3 }, { "id": 20, "cells": [[18, 13], [18, 14], [18, 15]], "pair": 9, "colorSlot": 4 }, { "id": 21, "cells": [[18, 9], [18, 10], [19, 10], [19, 9], [20, 9]], "pair": 10, "colorSlot": 1 }, { "id": 22, "cells": [[11, 3], [11, 4], [11, 5], [11, 6], [11, 7], [11, 8], [11, 9], [11, 10], [11, 11], [11, 12], [11, 13], [11, 14], [11, 15], [11, 16]], "center": true, "colorSlot": 0 }], "proofHash": "11ec26d6db5de03f22aa513c822ae37b3a7e7b55b4f492b063298c0d584b10ce" }, { "id": "art-gift-01", "version": 1, "difficulty": 2, "motif": "gift", "width": 20, "height": 21, "artwork": true, "palette": ["#ad556e", "#d58391", "#c36b81", "#b58752", "#e0ad72", "#9e6278"], "arrows": [{ "id": 0, "cells": [[3, 19], [2, 19], [2, 18], [2, 17], [2, 16], [2, 15], [2, 14], [2, 13], [2, 12], [2, 11], [2, 10], [2, 9], [2, 8], [2, 7], [2, 6]], "colorSlot": 1 }, { "id": 1, "cells": [[9, 8], [9, 9], [9, 10], [9, 11], [9, 12], [9, 13], [9, 14], [9, 15], [9, 16], [9, 17], [9, 18], [9, 19], [8, 19], [8, 18], [8, 17], [8, 16]], "colorSlot": 3 }, { "id": 2, "cells": [[5, 7], [5, 6], [5, 5], [6, 5], [7, 5], [7, 6], [6, 6], [6, 7], [6, 8], [7, 8], [7, 7], [8, 7], [9, 7], [9, 6], [8, 6], [8, 5], [9, 5], [9, 4], [8, 4], [7, 4], [6, 4], [5, 4], [4, 4]], "colorSlot": 4 }, { "id": 3, "cells": [[3, 16], [3, 15], [3, 14], [3, 13], [3, 12], [3, 11], [3, 10], [3, 9], [4, 9], [5, 9], [5, 8], [4, 8], [3, 8], [3, 7], [4, 7], [4, 6], [3, 6], [3, 5], [3, 4], [3, 3], [3, 2], [4, 2], [4, 1]], "colorSlot": 0 }, { "id": 4, "cells": [[8, 8], [8, 9], [8, 10], [8, 11], [7, 11], [7, 10], [7, 9], [6, 9], [6, 10], [6, 11], [5, 11], [5, 10], [4, 10], [4, 11], [4, 12], [5, 12], [6, 12], [7, 12], [8, 12], [8, 13], [8, 14], [8, 15], [7, 15], [7, 16], [7, 17]], "colorSlot": 1 }, { "id": 5, "cells": [[5, 14], [5, 15], [5, 16], [5, 17], [5, 18], [5, 19], [4, 19], [4, 18], [3, 18], [3, 17], [4, 17], [4, 16], [4, 15], [4, 14], [4, 13], [5, 13], [6, 13], [7, 13], [7, 14], [6, 14], [6, 15], [6, 16]], "colorSlot": 2 }, { "id": 6, "cells": [[2, 5], [1, 5], [1, 6], [1, 7]], "colorSlot": 4 }, { "id": 7, "cells": [[4, 3], [5, 3], [5, 2], [5, 1]], "colorSlot": 3 }, { "id": 8, "cells": [[6, 3], [6, 2], [6, 1], [7, 1], [7, 2], [7, 3], [8, 3], [8, 2]], "colorSlot": 5 }, { "id": 9, "cells": [[6, 17], [6, 18], [6, 19]], "colorSlot": 0 }, { "id": 10, "cells": [[7, 18], [7, 19]], "colorSlot": 2 }, { "id": 11, "cells": [[16, 19], [17, 19], [17, 18], [17, 17], [17, 16], [17, 15], [17, 14], [17, 13], [17, 12], [17, 11], [17, 10], [17, 9], [17, 8], [17, 7], [17, 6]], "pair": 0, "colorSlot": 1 }, { "id": 12, "cells": [[10, 8], [10, 9], [10, 10], [10, 11], [10, 12], [10, 13], [10, 14], [10, 15], [10, 16], [10, 17], [10, 18], [10, 19], [11, 19], [11, 18], [11, 17], [11, 16]], "pair": 1, "colorSlot": 3 }, { "id": 13, "cells": [[14, 7], [14, 6], [14, 5], [13, 5], [12, 5], [12, 6], [13, 6], [13, 7], [13, 8], [12, 8], [12, 7], [11, 7], [10, 7], [10, 6], [11, 6], [11, 5], [10, 5], [10, 4], [11, 4], [12, 4], [13, 4], [14, 4], [15, 4]], "pair": 2, "colorSlot": 4 }, { "id": 14, "cells": [[16, 16], [16, 15], [16, 14], [16, 13], [16, 12], [16, 11], [16, 10], [16, 9], [15, 9], [14, 9], [14, 8], [15, 8], [16, 8], [16, 7], [15, 7], [15, 6], [16, 6], [16, 5], [16, 4], [16, 3], [16, 2], [15, 2], [15, 1]], "pair": 3, "colorSlot": 0 }, { "id": 15, "cells": [[11, 8], [11, 9], [11, 10], [11, 11], [12, 11], [12, 10], [12, 9], [13, 9], [13, 10], [13, 11], [14, 11], [14, 10], [15, 10], [15, 11], [15, 12], [14, 12], [13, 12], [12, 12], [11, 12], [11, 13], [11, 14], [11, 15], [12, 15], [12, 16], [12, 17]], "pair": 4, "colorSlot": 1 }, { "id": 16, "cells": [[14, 14], [14, 15], [14, 16], [14, 17], [14, 18], [14, 19], [15, 19], [15, 18], [16, 18], [16, 17], [15, 17], [15, 16], [15, 15], [15, 14], [15, 13], [14, 13], [13, 13], [12, 13], [12, 14], [13, 14], [13, 15], [13, 16]], "pair": 5, "colorSlot": 2 }, { "id": 17, "cells": [[17, 5], [18, 5], [18, 6], [18, 7]], "pair": 6, "colorSlot": 4 }, { "id": 18, "cells": [[15, 3], [14, 3], [14, 2], [14, 1]], "pair": 7, "colorSlot": 3 }, { "id": 19, "cells": [[13, 3], [13, 2], [13, 1], [12, 1], [12, 2], [12, 3], [11, 3], [11, 2]], "pair": 8, "colorSlot": 5 }, { "id": 20, "cells": [[13, 17], [13, 18], [13, 19]], "pair": 9, "colorSlot": 0 }, { "id": 21, "cells": [[12, 18], [12, 19]], "pair": 10, "colorSlot": 2 }], "proofHash": "93f3c1ae4c70dfde798eba2dc4b2a1677766a1ec8648a5983275664124477049" }, { "id": "art-star-01", "version": 1, "difficulty": 2, "motif": "star", "width": 23, "height": 23, "artwork": true, "palette": ["#b7813f", "#d4a05b", "#e8c186", "#bf9561", "#ce9b73", "#f0cda1"], "arrows": [{ "id": 0, "cells": [[10, 15], [10, 14], [10, 13], [10, 12], [10, 11], [9, 11], [9, 10], [10, 10], [10, 9], [9, 9], [9, 8], [10, 8], [10, 7], [9, 7], [8, 7], [8, 8], [8, 9], [7, 9], [6, 9], [6, 8], [7, 8], [7, 7], [6, 7], [5, 7], [5, 8], [5, 9]], "colorSlot": 2 }, { "id": 1, "cells": [[7, 15], [8, 15], [8, 16], [7, 16], [6, 16], [6, 15], [6, 14], [7, 14], [8, 14], [9, 14], [9, 15], [9, 16], [10, 16], [10, 17], [9, 17]], "colorSlot": 4 }, { "id": 2, "cells": [[9, 12], [9, 13], [8, 13], [7, 13], [6, 13], [6, 12], [7, 12], [8, 12], [8, 11], [8, 10], [7, 10], [7, 11], [6, 11], [6, 10], [5, 10], [5, 11]], "colorSlot": 3 }, { "id": 3, "cells": [[1, 8], [2, 8], [2, 9], [3, 9], [3, 8], [4, 8], [4, 9], [4, 10]], "colorSlot": 1 }, { "id": 4, "cells": [[6, 19], [5, 19], [5, 18], [6, 18], [7, 18], [8, 18], [8, 17], [7, 17], [6, 17]], "colorSlot": 3 }, { "id": 5, "cells": [[9, 5], [9, 6], [10, 6], [10, 5], [10, 4], [10, 3], [10, 2]], "colorSlot": 1 }, { "id": 6, "cells": [[12, 15], [12, 14], [12, 13], [12, 12], [12, 11], [13, 11], [13, 10], [12, 10], [12, 9], [13, 9], [13, 8], [12, 8], [12, 7], [13, 7], [14, 7], [14, 8], [14, 9], [15, 9], [16, 9], [16, 8], [15, 8], [15, 7], [16, 7], [17, 7], [17, 8], [17, 9]], "pair": 0, "colorSlot": 2 }, { "id": 7, "cells": [[15, 15], [14, 15], [14, 16], [15, 16], [16, 16], [16, 15], [16, 14], [15, 14], [14, 14], [13, 14], [13, 15], [13, 16], [12, 16], [12, 17], [13, 17]], "pair": 1, "colorSlot": 4 }, { "id": 8, "cells": [[13, 12], [13, 13], [14, 13], [15, 13], [16, 13], [16, 12], [15, 12], [14, 12], [14, 11], [14, 10], [15, 10], [15, 11], [16, 11], [16, 10], [17, 10], [17, 11]], "pair": 2, "colorSlot": 3 }, { "id": 9, "cells": [[21, 8], [20, 8], [20, 9], [19, 9], [19, 8], [18, 8], [18, 9], [18, 10]], "pair": 3, "colorSlot": 1 }, { "id": 10, "cells": [[16, 19], [17, 19], [17, 18], [16, 18], [15, 18], [14, 18], [14, 17], [15, 17], [16, 17]], "pair": 4, "colorSlot": 3 }, { "id": 11, "cells": [[13, 5], [13, 6], [12, 6], [12, 5], [12, 4], [12, 3], [12, 2]], "pair": 5, "colorSlot": 1 }, { "id": 12, "cells": [[11, 0], [11, 1], [11, 2], [11, 3], [11, 4], [11, 5], [11, 6], [11, 7], [11, 8], [11, 9], [11, 10], [11, 11], [11, 12], [11, 13], [11, 14], [11, 15], [11, 16]], "center": true, "colorSlot": 0 }], "proofHash": "b151ade38394900c0929ab932352ab16580af0bba6431eb2a91518375e148aea" }];

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\v3-catalog.mjs
  var palettes = {
    heart: ["#a62e52", "#d96481", "#9f2949", "#d88b9b", "#bd456a", "#e9b6ac"],
    flower: ["#b95b8c", "#9f4f86", "#c98eb9", "#e4b1bd", "#c68b49", "#528b89"],
    butterfly: ["#34598c", "#73509c", "#ad6cac", "#597cba", "#c99dca", "#4b8caa"],
    gift: ["#a83345", "#bc4657", "#d47d82", "#a17134", "#dbb679", "#d9a19b"],
    leaf: ["#286e70", "#397d90", "#609a9b", "#8db3ae", "#437a93", "#6b9d92"],
    star: ["#9d622c", "#bd8544", "#d2a15d", "#e5bf7c", "#b97a3b", "#dfc29a"]
  };
  var v3Catalog = artworkCatalog.map((p) => ({ ...curated.find((b) => b.motif === p.motif) ?? balanced.find((b) => b.motif === p.motif) ?? p, id: "atelier-" + p.motif, version: 1, palette: palettes[p.motif] }));

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\app019\v3-trial.mjs
  var artworkCatalog2 = v3Catalog;
  var key2 = "app019.ribbon-v3-atelier.1";
  var names2 = { heart: "\u30CF\u30FC\u30C8", flower: "\u82B1", butterfly: "\u8776", gift: "\u30AE\u30D5\u30C8", leaf: "\u8449", star: "\u661F" };
  var tiers2 = ["\u5165\u9580", "\u521D\u7D1A", "\u4E2D\u7D1A", "\u4E0A\u7D1A", "\u9AD8\u5BC6\u5EA6"];
  function thumbnail2(p) {
    return satinThumbnail(p);
  }
  function load2() {
    try {
      const v = JSON.parse(localStorage.getItem(key2));
      if (v?.version === 1 && ["A", "B", "C"].includes(v.variant) && Array.isArray(v.done) && v.done.every((id) => v3Catalog.some((p) => p.id === id)) && (!v.session || v3Catalog.some((p) => p.id === v.session.id && Array.isArray(v.session.removed) && v.session.removed.length < p.arrows.length && replay(p, v.session.removed)))) return v;
    } catch {
    }
    return { version: 1, variant: "C", done: [], session: null };
  }
  function startV3() {
    const root = document.querySelector("main"), banner = document.querySelector("#banner"), audio = createGameAudio();
    let state = load2(), view, puzzle, screen = "home", locked = false, last = 0;
    const settings = { sound: false, vibration: false, motion: true };
    try {
      const old = JSON.parse(localStorage.getItem("arrow-escape-puzzle.app019"));
      for (const k of Object.keys(settings)) if (typeof old?.settings?.[k] === "boolean") settings[k] = old.settings[k];
    } catch {
    }
    const motion = () => motionEnabled(settings);
    document.documentElement.dataset.atelier = "true";
    document.documentElement.lang = "ja";
    document.documentElement.dataset.motion = settings.motion ? "on" : "off";
    document.documentElement.dataset.theme = "system";
    document.title = "\u30EA\u30DC\u30F3\u307B\u3069\u304D \xB7 Atelier";
    banner.hidden = true;
    const save = () => {
      try {
        localStorage.setItem(key2, JSON.stringify(state));
        return true;
      } catch {
        return false;
      }
    };
    const button = (act, txt, cls = "") => '<button data-v2="' + act + '" class="' + cls + '">' + txt + "</button>";
    const heading = (title, action = "home") => '<header class="top">' + button(action, "\u2039", "icon") + "<h1>" + title + "</h1><span></span></header>";
    function showHome() {
      screen = "home";
      root.dataset.screen = "v2-home";
      root.innerHTML = '<header class="v2-home-top"><a href="?v2=1">V2\u3068\u6BD4\u8F03</a><span>ATELIER \xB7 V3</span></header><section class="v2-hero"><div class="v2-art">' + thumbnail2(artworkCatalog2[0]) + '</div><p class="atelier-kicker">RIBBON ATELIER</p><h1>\u30EA\u30DC\u30F3\u307B\u3069\u304D</h1><p>\u8272\u3068\u5149\u3092\u3001\u3072\u3068\u3064\u305A\u3064\u307B\u3069\u304F\u3002</p></section><div class="v2-variants" aria-label="\u6F14\u51FA\u6BD4\u8F03">' + ["A", "B", "C"].map((v, i) => '<button data-v2="variant:' + v + '" aria-pressed="' + (state.variant === v) + '">' + ["\u30DE\u30C3\u30C8", "\u30B5\u30C6\u30F3", "\u4F5C\u54C1\u5B8C\u6210"][i] + "</button>").join("") + '</div><p class="v2-note">\u30DE\u30C3\u30C8\u3068\u30B5\u30C6\u30F3\u306E\u8CEA\u611F\u3092\u6BD4\u8F03\u3067\u304D\u307E\u3059\u3002</p>' + button(state.session ? "resume" : "stage:atelier-heart", state.session ? "\u7D9A\u304D\u304B\u3089" : "\u6700\u521D\u306E\u4F5C\u54C1\u3092\u307B\u3069\u304F", "primary v2-primary") + button("stages", "\u4F5C\u54C1\u3092\u9078\u3076", "v2-wide") + button("gallery", "\u30AE\u30E3\u30E9\u30EA\u30FC\u3000" + state.done.length + " / " + v3Catalog.length, "v2-wide") + '<p class="v2-note">6\u3064\u306E\u30A2\u30C8\u30EA\u30A8\u4F5C\u54C1 \xB7 \u8A66\u904A\u8A18\u9332\u306FV2\u3068\u5225\u3067\u3059\u3002</p>';
    }
    function showStages() {
      screen = "stages";
      root.dataset.screen = "v2-stages";
      root.innerHTML = heading("\u4F5C\u54C1\u3092\u9078\u3076") + '<section class="v2-stage-group"><h2>\u30A2\u30C8\u30EA\u30A8\u30B3\u30EC\u30AF\u30B7\u30E7\u30F3</h2><div class="v2-art-grid">' + artworkCatalog2.map((p) => '<button data-v2="stage:' + p.id + '">' + thumbnail2(p) + "<span>" + names2[p.motif] + (state.done.includes(p.id) ? " \u2713" : "") + "</span></button>").join("") + "</div></section>";
    }
    function showGallery() {
      screen = "gallery";
      root.dataset.screen = "v2-gallery";
      root.innerHTML = heading("\u30AE\u30E3\u30E9\u30EA\u30FC") + '<p class="v2-note">\u5B8C\u6210\u3057\u305F\u4F5C\u54C1\u3092\u96C6\u3081\u3088\u3046\u3002</p><div class="v2-gallery">' + v3Catalog.map((p) => '<div class="v2-gallery-item"><div class="atelier-gallery-art ' + (state.done.includes(p.id) ? "" : "pending") + '">' + thumbnail2(p) + "</div><span>" + names2[p.motif] + " \xB7 " + (state.done.includes(p.id) ? "\u5B8C\u6210" : "\u672A\u5B8C\u6210") + "</span></div>").join("") + "</div>";
    }
    function start2(p, restore = false) {
      if (!p) return;
      if (!restore && state.session?.id !== p.id) {
        if (state.session && !confirm("\u5225\u306E\u4F5C\u54C1\u3092\u59CB\u3081\u307E\u3059\u304B\uFF1F \u73FE\u5728\u306E\u8A66\u904A\u306E\u9014\u4E2D\u7D4C\u904E\u306F\u7D42\u4E86\u3057\u307E\u3059\u3002")) return;
        state.session = { id: p.id, removed: [], misses: 0 };
      }
      if (!save()) {
        showHome();
        return;
      }
      puzzle = p;
      locked = false;
      last = 0;
      screen = "game";
      root.dataset.screen = "v2-game";
      root.innerHTML = heading(names2[p.motif] + " \xB7 " + (p.artwork ? "\u56F3\u67C4\u4F5C\u54C1" : tiers2[p.difficulty])) + '<div class="meters"><span>\u6B8B\u308A <strong id="v2-remaining"></strong></span><span>\u30DF\u30B9 <strong id="v2-miss"></strong></span></div><div class="clear-progress"><span id="v2-progress"></span></div><div class="board-shell v2-board-shell ' + (p.artwork ? "v2-artwork-shell" : "") + '"><div id="board" tabindex="-1"></div></div><p id="v2-message" role="status"></p>' + (state.variant === "C" ? '<div class="v2-work"><div class="v2-art" id="v2-art"></div><div><strong>\u4F5C\u54C1\u3092\u5B8C\u6210\u3055\u305B\u3088\u3046</strong><small id="v2-percent"></small></div></div>' : "") + '<div class="game-controls">' + button("hint", "\u30D2\u30F3\u30C8") + button("zoom", "\u62E1\u5927") + button("fit", "\u5168\u4F53\u8868\u793A") + button("reset", "\u3084\u308A\u76F4\u3057") + "</div>";
      view = createBoard(root.querySelector("#board"), p, { activate: attempt, label: (a) => a ? "\u30EA\u30DC\u30F3 " + (a.id + 1) + " " + direction(a.cells).join(",") : "\u30EA\u30DC\u30F3\u76E4\u9762", motion, trial: true, premium: true, material: state.variant === "A" ? "matte" : "silk" });
      for (const id of state.session.removed) view.remove(p.arrows.find((a) => a.id === id));
      update();
    }
    function update() {
      const s = state.session, percent = Math.round(s.removed.length / puzzle.arrows.length * 100);
      root.querySelector("#v2-remaining").textContent = puzzle.arrows.length - s.removed.length;
      root.querySelector("#v2-miss").textContent = s.misses;
      root.querySelector("#v2-progress").style.width = percent + "%";
      if (state.variant === "C") {
        root.querySelector("#v2-art").innerHTML = '<div class="atelier-preview">' + thumbnail2(puzzle) + '<div style="clip-path:inset(' + (100 - percent) + '% 0 0 0)">' + thumbnail2(puzzle) + "</div></div>";
        root.querySelector("#v2-percent").textContent = percent + "%";
      }
    }
    function attempt(id) {
      if (screen !== "game" || locked) return;
      const s = state.session, b = board(puzzle, s.removed), a = b.arrows.find((a2) => a2.id === id);
      if (!a) return;
      const blocked = b.blocker(a);
      view.clearMarks();
      if (blocked) {
        s.misses++;
        save();
        update();
        view.mark(a, blocked);
        root.querySelector("#v2-message").textContent = "\u5148\u306B\u9032\u8DEF\u3092\u7A7A\u3051\u3088\u3046";
        return;
      }
      const before = [...s.removed];
      s.removed.push(id);
      const finish = s.removed.length === puzzle.arrows.length;
      if (!finish && !save()) {
        s.removed = before;
        root.querySelector("#v2-message").textContent = "\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093";
        return;
      }
      view.remove(a, true);
      update();
      root.querySelector("#v2-message").textContent = "";
      if (settings.sound) {
        const now = performance.now(), pitch = now - last < 500 ? 659 : 523;
        void audio.play(settings, finish ? [523, 659, 784] : [pitch, pitch * 1.25], { duration: 0.09, volume: 0.045 });
        last = now;
      }
      vibrate(settings, finish ? [20, 30, 20] : 10);
      if (finish) {
        locked = true;
        const prior = state.done;
        state.done = [.../* @__PURE__ */ new Set([...prior, puzzle.id])];
        state.session = null;
        if (!save()) {
          state.done = prior;
          state.session = { id: puzzle.id, removed: before, misses: s.misses };
          start2(puzzle, true);
          return;
        }
        const p = puzzle;
        setTimeout(() => showClear(p), motion() ? 450 : 80);
      }
    }
    function showClear(p) {
      screen = "clear";
      locked = false;
      root.dataset.screen = "v2-clear";
      const i = v3Catalog.indexOf(p), next = v3Catalog[(i + 1) % v3Catalog.length];
      root.innerHTML = heading("\u5B8C\u6210\uFF01") + '<section class="v2-result">' + ('<div class="v2-art">' + thumbnail2(p) + "</div>") + "<h2>" + names2[p.motif] + "\u3092\u307B\u3069\u304D\u307E\u3057\u305F</h2><p>\u4F5C\u54C1 " + state.done.length + " / " + v3Catalog.length + "</p>" + button("stage:" + next.id, "\u6B21\u306E\u4F5C\u54C1", "primary v2-primary") + button("stages", "\u4F5C\u54C1\u3092\u9078\u3076", "v2-wide") + button("home", "\u30DB\u30FC\u30E0", "v2-wide") + "</section>";
    }
    root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-v2]");
      if (!b || locked) return;
      const [a, id] = b.dataset.v2.split(":");
      if (a === "home") showHome();
      else if (a === "stages") showStages();
      else if (a === "gallery") showGallery();
      else if (a === "variant") {
        state.variant = id;
        save();
        showHome();
      } else if (a === "resume") start2(v3Catalog.find((p) => p.id === state.session?.id), true);
      else if (a === "stage") start2(v3Catalog.find((p) => p.id === id));
      else if (a === "hint") {
        const h = board(puzzle, state.session.removed).hint();
        if (h) view.mark(h);
      } else if (a === "zoom") view.zoomIn();
      else if (a === "fit") view.reset();
      else if (a === "reset" && confirm("\u3053\u306E\u4F5C\u54C1\u3092\u6700\u521D\u304B\u3089\u3084\u308A\u76F4\u3057\u307E\u3059\u304B\uFF1F")) {
        state.session = null;
        start2(puzzle);
      }
    });
    showHome();
    if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js?_previewAsset=6").catch(() => {
    });
  }

  // app019:C:\Users\User\source\repos\arrow-escape-puzzle-ios\src\main.mjs
  var q = new URLSearchParams(location.search);
  if (q.get("v3") === "1") startV3();
  else if (q.get("v2") === "1") startV2();
  else start();
})();
