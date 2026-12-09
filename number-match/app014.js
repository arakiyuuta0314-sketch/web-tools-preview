(() => {
  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\lib\ad-build-channel.mjs
  var AD_BUILD_CHANNELS = Object.freeze(["development", "testflight", "appstore"]), GOOGLE_DEMO_IDS = Object.freeze({
    appId: "ca-app-pub-3940256099942544~1458002511",
    bannerId: "ca-app-pub-3940256099942544/2934735716",
    interstitialId: "ca-app-pub-3940256099942544/4411468910",
    appOpenId: "ca-app-pub-3940256099942544/5575463023",
    rewardedId: "ca-app-pub-3940256099942544/1712485313"
  });

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\lib\app-review.mjs
  var DEFAULT_POLICY = Object.freeze({
    cooldownDays: 90,
    minimumSuccesses: 3,
    requireMultipleDays: !0,
    maxAttemptsPerYear: 3
  });

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\rules.mjs
  function route(board, cols, a, b) {
    if (!Number.isInteger(a) || !Number.isInteger(b) || a === b || !(board[a] >= 1 && board[a] <= 9) || !(board[b] >= 1 && board[b] <= 9) || board[a] !== board[b] && board[a] + board[b] !== 10) return null;
    a > b && ([a, b] = [b, a]);
    let dy = Math.floor(b / cols) - Math.floor(a / cols), dx = b % cols - a % cols, step = dy === 0 ? 1 : dx === 0 || Math.abs(dx) === dy ? cols + Math.sign(dx) : 0;
    return step && open(board, a, b, step) ? dy === 0 ? "row" : dx === 0 ? "column" : "diagonal" : open(board, a, b, 1) ? "reading" : null;
  }
  function open(board, a, b, step) {
    for (let i = a + step; i < b; i += step) if (board[i]) return !1;
    return !0;
  }
  function moves(board, cols, firstOnly = !1) {
    let pairs = [], directions = [[0, 1], [1, -1], [1, 0], [1, 1]], previous = -1;
    for (let i = 0; i < board.length; i++) {
      let value = board[i];
      if (value) {
        if (previous >= 0 && Math.floor(i / cols) !== Math.floor(previous / cols) && (board[previous] === value || board[previous] + value === 10) && !route(board, cols, previous, i)?.match(/^(column|diagonal)$/) && (pairs.push([previous, i]), firstOnly))
          return pairs;
        previous = i;
        for (let [dy, dx] of directions) {
          let col = i % cols + dx;
          for (let j = i + dy * cols + dx; col >= 0 && col < cols && j < board.length; j += dy * cols + dx, col += dx)
            if (board[j]) {
              if ((board[j] === value || board[j] + value === 10) && (pairs.push([i, j]), firstOnly))
                return pairs;
              break;
            }
        }
      }
    }
    return pairs;
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\catalog.mjs
  var PACK_VERSION = 1, CURRENT_PACK_VERSION = 2, DAILY_CUTOVER = "2026-12-10", STAGES = 2e3, ROWS = [4, 6, 8, 8], STAGE_XP = [10, 20, 30, 50], EPOCH = "2026-12-08", DAY_MS = 864e5, stageKey = (tier2, ordinal, version = PACK_VERSION) => `${version === 2 ? "v2-" : ""}stage-${tier2 + 1}-${String(ordinal).padStart(4, "0")}`;
  function parseStageKey(key) {
    let match = typeof key == "string" && /^(v2-)?stage-([1-4])-(\d{4})$/.exec(key);
    if (!match) return null;
    let ordinal = Number(match[3]);
    return ordinal >= 1 && ordinal <= STAGES ? { version: match[1] ? 2 : 1, tier: Number(match[2]) - 1, ordinal } : null;
  }
  var dayNumber = (key) => Date.parse(key + "T00:00:00Z") / DAY_MS, dayFromNumber = (day) => new Date(day * DAY_MS).toISOString().slice(0, 10);
  function localDay(date = /* @__PURE__ */ new Date()) {
    return [String(date.getFullYear()).padStart(4, "0"), date.getMonth() + 1, date.getDate()].map((part) => String(part).padStart(2, "0")).join("-");
  }
  function validDay(key) {
    return typeof key == "string" && /^\d{4}-\d{2}-\d{2}$/.test(key) && Number.isFinite(dayNumber(key)) && dayFromNumber(dayNumber(key)) === key;
  }
  function dailyStage(key) {
    let index = ((dayNumber(key) - dayNumber(EPOCH)) * 3571 + 1037) % 8e3;
    return [Math.floor(index / STAGES), index % STAGES + 1];
  }
  function puzzle(pack, tier2, ordinal) {
    let [digits, encoded] = pack.tiers[tier2][ordinal - 1], proof = [];
    for (let i = 0; i < encoded.length; i += 2)
      proof.push([encoded.charCodeAt(i) - 65, encoded.charCodeAt(i + 1) - 65]);
    return { board: Array.from(digits, Number), proof, id: stageKey(tier2, ordinal, pack.version) };
  }
  async function loadPacks() {
    return Object.fromEntries(await Promise.all([PACK_VERSION, CURRENT_PACK_VERSION].map(async (version) => {
      let response = await fetch(`./app014-pack-v${version}.json`);
      if (!response.ok) throw Error("Pack unavailable");
      let pack = await response.json();
      if (pack.version !== version || !Array.isArray(pack.tiers) || pack.tiers.length !== ROWS.length || pack.tiers.some((entries, tier2) => !Array.isArray(entries) || entries.length !== STAGES || entries.some((entry) => !Array.isArray(entry) || entry.length !== 2 || typeof entry[0] != "string" || entry[0].length !== ROWS[tier2] * 6 || !/^[1-9]+$/.test(entry[0]) || typeof entry[1] != "string" || entry[1].length !== entry[0].length || [...entry[1]].some((cell) => cell < "A" || cell.charCodeAt(0) >= 65 + entry[0].length))))
        throw Error("Invalid pack");
      return [version, pack];
    })));
  }
  function challengeScore(pack, tier2, ordinal) {
    let { board, proof } = puzzle(pack, tier2, ordinal), options = moves(board, 6).length, effort = 0;
    for (let [a, b] of proof) {
      let path = route(board, 6, a, b), distance = Math.abs(Math.floor(a / 6) - Math.floor(b / 6)) + Math.abs(a % 6 - b % 6);
      effort += path === "reading" ? 3 : path === "diagonal" || distance > 1 ? 2 : 0, board[a] = board[b] = 0;
    }
    return effort * 4 - options;
  }
  function challengeOrder(pack, tier2) {
    return pack.tiers[tier2].map((_, i) => ({ ordinal: i + 1, score: challengeScore(pack, tier2, i + 1) })).sort((a, b) => a.score - b.score || a.ordinal - b.ordinal).map((entry) => entry.ordinal);
  }
  function monthProgress(events, month2) {
    let start2 = dayNumber(month2 + "-01"), date = new Date(start2 * DAY_MS);
    date.setUTCMonth(date.getUTCMonth() + 1);
    let end = date.getTime() / DAY_MS, eligible = Math.max(0, end - Math.max(start2, dayNumber(EPOCH))), wins = Object.entries(events).filter(([key, event]) => key.startsWith(month2 + "-") && key >= EPOCH && event.mode === "daily" && event.cleared).length;
    return { eligible, wins, medals: [7, 15, 25, eligible].map((target) => target > 0 && wins >= target) };
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\game.mjs
  function newSession({ key, mode, board, tier: tier2, ordinal, id = key }) {
    return {
      key,
      id,
      mode,
      tier: tier2,
      ordinal,
      board: board.slice(),
      cols: mode === "classic" ? 9 : 6,
      adds: mode === "classic" ? 5 : 0,
      score: 0,
      history: [],
      activeMs: 0,
      hints: 0,
      undos: 0,
      pairs: 0,
      run: newRun()
    };
  }
  var newRun = (clean = !0) => ({ clean, combo: 0, peak: 0, hinted: [] });
  function breakCombo(session2) {
    session2.run.clean = !1, session2.run.combo = 0;
  }
  function tileIdentity(session2, index) {
    for (let i = session2.history.length - 1; i >= 0; i--) {
      let entry = session2.history[i];
      if (entry.a === void 0) {
        if (index >= entry.length) return `${entry.serial ?? i + 1}.${index}`;
      } else
        for (let start2 of entry.rows)
          index >= start2 && (index += Math.min(session2.cols, entry.length - start2));
    }
    return `0.${index}`;
  }
  var pairIdentity = (session2, a, b) => [tileIdentity(session2, a), tileIdentity(session2, b)].sort().join(":");
  function useHint(session2, a, b) {
    session2.hints++, breakCombo(session2);
    let pair = pairIdentity(session2, a, b);
    session2.run.hinted.includes(pair) || session2.run.hinted.push(pair);
  }
  function classicBoard(random = Math.random) {
    let board = Array.from({ length: 36 }, () => 1 + Math.floor(random() * 9));
    return moves(board, 9, !0).length || (board[1] = board[0]), board;
  }
  function erase(session2, a, b) {
    let { board, cols, mode } = session2, path = route(board, cols, a, b);
    if (!path)
      return breakCombo(session2), null;
    let assisted = session2.run.hinted.length && session2.run.hinted.includes(pairIdentity(session2, a, b)), entry = { a, b, x: board[a], y: board[b], rows: [], length: board.length, score: session2.score };
    if (session2.run.legacy && (entry.tracked = !0), board[a] = board[b] = 0, mode === "classic") {
      for (let start2 = Math.floor((board.length - 1) / cols) * cols; start2 >= 0; start2 -= cols)
        board.slice(start2, start2 + cols).some(Boolean) || (entry.rows.unshift(start2), board.splice(start2, cols));
      session2.score += 10 + entry.rows.length * 30 + (board.length ? 0 : 500);
    }
    session2.history.push(entry), session2.pairs++;
    let { run } = session2;
    return assisted ? run.combo = 0 : (run.combo++, run.peak = Math.max(run.peak, run.combo)), path;
  }
  function append(session2) {
    if (session2.mode !== "classic" || session2.adds <= 0) return !1;
    let remaining = session2.board.filter(Boolean);
    return remaining.length ? (session2.history.push({ length: session2.board.length, serial: session2.undos + session2.history.length + 1 }), session2.board.push(...remaining), session2.adds--, session2.run.combo = 0, !0) : !1;
  }
  function undo(session2) {
    let entry = session2.history.pop();
    if (!entry) return !1;
    if (entry.a === void 0) {
      if (session2.board.length = entry.length, session2.adds++, session2.run) {
        let prefix = `${entry.serial ?? session2.history.length + 1}.`;
        session2.run.hinted = session2.run.hinted.filter((pair) => !pair.split(":").some((tile) => tile.startsWith(prefix)));
      }
    } else {
      for (let start2 of entry.rows)
        session2.board.splice(start2, 0, ...Array(Math.min(session2.cols, entry.length - start2)).fill(0));
      session2.board[entry.a] = entry.x, session2.board[entry.b] = entry.y, session2.score = entry.score, session2.pairs--;
    }
    return session2.undos++, session2.run && breakCombo(session2), !0;
  }
  function finish(state2, session2, cleared, today, awardToday = today) {
    let { key, mode, id, tier: tier2, activeMs, hints, undos, pairs, score } = session2, recordKey = mode === "classic" ? id : key, first = !Object.hasOwn(state2.events, recordKey), baseXP = first ? mode === "classic" ? cleared ? 30 : pairs >= 10 ? 10 : 0 : mode === "daily" ? 30 : STAGE_XP[tier2] : 0, perfect = cleared && session2.run.clean && !session2.board.some(Boolean);
    first && (state2.events[recordKey] = {
      xp: baseXP,
      pairs,
      mode,
      cleared,
      ...mode === "daily" ? { onDay: key === today && today === awardToday } : {},
      sum10: session2.history.filter((entry) => (!session2.run.legacy || entry.tracked) && entry.x + entry.y === 10).length
    });
    let event = state2.events[recordKey], bonus = perfect && event.cleared && !event.perfect ? Math.floor((mode === "stage" ? STAGE_XP[tier2] : 30) / 2) : 0;
    return bonus && (event.perfect = !0), session2.run.peak > (event.peak ?? 0) && (event.peak = session2.run.peak), mode === "classic" ? (state2.classic.best = Math.max(state2.classic.best, score), state2.classic.clears += Number(first && cleared), state2.classic.finished += Number(first)) : (!state2.best[key] || activeMs < state2.best[key].activeMs) && (state2.best[key] = { activeMs, hints, undos }), delete state2.sessions[key], state2.last === key && (state2.last = Object.values(state2.sessions).sort((a, b) => b.touched - a.touched)[0]?.key ?? null), { xp: baseXP + bonus, bonus, perfect, first, cleared, session: session2 };
  }
  function totalXP(events) {
    return Object.entries(events).reduce((sum, [key, event]) => sum + event.xp + (event.perfect ? Math.floor((event.mode === "stage" ? STAGE_XP[parseStageKey(key).tier] : 30) / 2) : 0), 0);
  }
  var rankIcons = ["\u25C7", "\u27B6", "\u2726", "\u265C", "\u265B", "\u2756"], rankLevels = [1, 10, 20, 40, 70, 100], levelXP = (level) => 10 * (level - 1) ** 2 + 90 * (level - 1);
  function rankFor(xp) {
    let n = Math.floor((Math.sqrt(8100 + 40 * xp) - 90) / 20), level = n + 1, index = rankLevels.filter((boundary) => level >= boundary).length - 1, next = rankLevels[index + 1], start2 = levelXP(rankLevels[index]);
    return {
      level,
      index,
      progress: xp - levelXP(level),
      target: 100 + 20 * n,
      xp,
      rankProgress: xp - start2,
      rankTarget: next ? levelXP(next) - start2 : null
    };
  }
  function medalProgress(events, today) {
    let records2 = Object.values(events);
    return [
      ["pairs", records2.reduce((sum, e) => sum + e.pairs, 0), 100],
      ["perfects", records2.filter((e) => e.perfect).length, 10],
      ["peak", records2.reduce((max, e) => Math.max(max, e.peak ?? 0), 0), 10],
      ["bestStreak", streaks(events, today).best, 7],
      ["fixedClears", records2.filter((e) => e.mode !== "classic" && e.cleared).length, 100],
      ["sum10", records2.reduce((sum, e) => sum + (e.sum10 ?? 0), 0), 500]
    ];
  }
  function streaks(events, today) {
    let days = Object.entries(events).filter(([, record]) => record.onDay).map(([key]) => dayNumber(key)).sort((a, b) => a - b), best = 0, run = 0, previous = -1 / 0, current = 0;
    for (let day of days)
      run = day === previous + 1 ? run + 1 : 1, best = Math.max(best, run), dayFromNumber(day) === today && (current = run), previous = day;
    return { current, best };
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\achievements.mjs
  function achievementSnapshot(state2, day) {
    return {
      level: rankFor(totalXP(state2.events)).level,
      high: state2.classic.best,
      streak: streaks(state2.events, day).best,
      medals: medalProgress(state2.events, day).filter(([, value, target]) => value >= target).map(([key]) => key)
    };
  }
  function newAchievements(before, after) {
    return [
      ...after.level > before.level ? ["rankUp"] : [],
      ...after.medals.filter((key) => !before.medals.includes(key)),
      ...after.high > before.high ? ["newHighScore"] : [],
      ...after.streak > before.streak ? ["newStreakBest"] : []
    ];
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\release-policy.mjs
  var time = (value) => Number.isSafeInteger(value) && value >= 0 && value <= 864e13;
  function validFrequency(value) {
    return value && Number.isSafeInteger(value.protected) && value.protected >= 1 && value.protected <= 3 && Number.isSafeInteger(value.count) && value.count >= 0 && time(value.last) && (value.lastSeen === void 0 || time(value.lastSeen) && value.lastSeen >= value.last) && (value.protected === 3 || value.count === 0);
  }
  function hintsLeft(hints, owned) {
    return owned ? 1 / 0 : 3 + (hints.earned ?? 0) - hints.used;
  }
  function grantHint(hints, day, owned) {
    return owned || hints.day !== day || hintsLeft(hints, !1) !== 0 || (hints.earned ?? 0) >= 4 ? !1 : (hints.earned = (hints.earned ?? 0) + 1, !0);
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\foreground-ad.mjs
  var exits = {
    result: /* @__PURE__ */ new Set(["next", "stages", "calendar", "classic", "home"]),
    stuck: /* @__PURE__ */ new Set(["retry-stuck", "home"])
  };
  function isResultAdExit(screen2, command) {
    return exits[screen2]?.has(command.split(":")[0]) === !0;
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\lib\feedback.mjs
  function createFeedback({ doc = document, win = window, toastNode }) {
    if (!toastNode || !doc?.body || !win) throw new Error("Feedback: document, window and toast node are required");
    let toastTimer, confirmationOpen = !1, notify = (message2, { durationMs = 3e3 } = {}) => {
      if (typeof message2 != "string" || !message2.trim()) throw new Error("Feedback: non-empty message required");
      if (!Number.isSafeInteger(durationMs) || durationMs < 0) throw new Error("Feedback: invalid duration");
      toastNode.textContent = message2, toastNode.hidden = !1, toastTimer !== void 0 && win.clearTimeout(toastTimer), toastTimer = durationMs ? win.setTimeout(() => {
        toastNode.hidden = !0, toastTimer = void 0;
      }, durationMs) : void 0;
    }, confirmAction = ({ title = "\u78BA\u8A8D", message: message2, acceptLabel = "\u7D9A\u3051\u308B", cancelLabel = "\u30AD\u30E3\u30F3\u30BB\u30EB", danger = !1 }) => confirmationOpen ? Promise.reject(new Error("Feedback: a confirmation is already open")) : typeof message2 != "string" || !message2.trim() ? Promise.reject(new Error("Feedback: confirmation message required")) : (confirmationOpen = !0, new Promise((resolve) => {
      let previousFocus = doc.activeElement, panel = doc.createElement("div");
      panel.className = "shared-confirm-backdrop", panel.innerHTML = '<section class="shared-confirm-panel" role="dialog" aria-modal="true" aria-labelledby="shared-confirm-title" aria-describedby="shared-confirm-message"><h2 id="shared-confirm-title"></h2><p id="shared-confirm-message"></p><div class="shared-confirm-actions"><button type="button" data-confirm-cancel></button><button type="button" data-confirm-accept></button></div></section>', panel.querySelector("#shared-confirm-title").textContent = title, panel.querySelector("#shared-confirm-message").textContent = message2;
      let cancel = panel.querySelector("[data-confirm-cancel]"), accept = panel.querySelector("[data-confirm-accept]");
      cancel.textContent = cancelLabel, accept.textContent = acceptLabel, danger && accept.classList.add("danger");
      let hiddenPrior = [];
      for (let element of doc.body.children)
        element !== panel && (hiddenPrior.push([element, element.inert]), element.inert = !0);
      function finish2(approved) {
        doc.removeEventListener("keydown", onKey, !0), panel.remove();
        for (let [node, wasInert] of hiddenPrior) node.inert = wasInert;
        confirmationOpen = !1, previousFocus?.isConnected && !previousFocus.inert && previousFocus.focus(), resolve(approved);
      }
      function onKey(event) {
        if (event.key === "Escape") {
          event.preventDefault(), event.stopImmediatePropagation(), finish2(!1);
          return;
        }
        if (event.key !== "Tab") return;
        let first = cancel, last = accept;
        event.shiftKey && doc.activeElement === first ? (event.preventDefault(), event.stopImmediatePropagation(), last.focus()) : !event.shiftKey && doc.activeElement === last && (event.preventDefault(), event.stopImmediatePropagation(), first.focus());
      }
      cancel.addEventListener("click", () => finish2(!1)), accept.addEventListener("click", () => finish2(!0)), panel.addEventListener("click", (event) => {
        event.target === panel && finish2(!1);
      }), doc.body.appendChild(panel), doc.addEventListener("keydown", onKey, !0), cancel.focus();
    }));
    async function withBusy(button2, action2) {
      if (!button2 || typeof action2 != "function") throw new TypeError("Feedback: button and action required");
      if (button2.dataset.sharedBusy === "true") return !1;
      let wasDisabled = button2.disabled, priorBusy = button2.getAttribute("aria-busy");
      button2.dataset.sharedBusy = "true", button2.disabled = !0, button2.setAttribute("aria-busy", "true");
      try {
        return await action2();
      } finally {
        delete button2.dataset.sharedBusy, button2.disabled = wasDisabled, priorBusy === null ? button2.removeAttribute("aria-busy") : button2.setAttribute("aria-busy", priorBusy);
      }
    }
    return { notify, confirmAction, withBusy };
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\lib\migration.mjs
  function createVersionedStore({ store, key, currentVersion, validators, migrations = {}, createInitial }) {
    if (!store || !["getItem", "setItem", "removeItem"].every((x) => typeof store[x] == "function"))
      throw new TypeError("Migration: Storage API required");
    if (typeof key != "string" || !/^[A-Za-z0-9_.-]{3,160}$/.test(key))
      throw new Error("Migration: valid namespaced storage key required");
    if (!Number.isSafeInteger(currentVersion) || currentVersion < 1) throw new Error("Migration: invalid current version");
    if (!validators || typeof validators != "object" || typeof validators[currentVersion] != "function" || typeof createInitial != "function") throw new Error("Migration: validators and initializer required");
    let check = (state2, version) => {
      if (!state2 || typeof state2 != "object" || Array.isArray(state2) || state2.version !== version)
        throw new Error("Migration: expected version " + version);
      if (typeof validators[version] != "function") throw new Error("Migration: missing validator for v" + version);
      validators[version](state2);
    }, parse = (raw) => {
      let state2;
      try {
        state2 = JSON.parse(raw);
      } catch {
        throw new Error("Migration: malformed stored JSON: " + key);
      }
      if (!Number.isSafeInteger(state2?.version) || state2.version < 1) throw new Error("Migration: missing/invalid version");
      return state2;
    };
    function evaluate(raw) {
      let state2 = parse(raw);
      if (state2.version > currentVersion) throw new Error("Migration: future version " + state2.version + " is not supported");
      let originalVersion = state2.version;
      for (check(state2, originalVersion); state2.version < currentVersion; ) {
        let from = state2.version, step = migrations[from];
        if (typeof step != "function") throw new Error("Migration: no explicit migration from v" + from);
        let output = step(structuredClone(state2));
        if (output?.version !== from + 1) throw new Error("Migration: step " + from + " must produce v" + (from + 1));
        check(output, from + 1), state2 = output;
      }
      return { state: state2, originalVersion, changed: originalVersion !== currentVersion };
    }
    function migrateAndCommit(raw) {
      let result2 = evaluate(raw);
      if (!result2.changed) return result2.state;
      let backupKey = key + ".before-v" + result2.originalVersion + "-to-v" + currentVersion, existingBackup = store.getItem(backupKey);
      if (existingBackup !== null && existingBackup !== raw)
        throw new Error("Migration: existing rollback backup differs, refusing overwrite");
      return existingBackup === null && store.setItem(backupKey, raw), store.setItem(key, JSON.stringify(result2.state)), result2.state;
    }
    return {
      read() {
        let raw = store.getItem(key);
        if (raw === null) {
          let initial = createInitial();
          return check(initial, currentVersion), initial;
        }
        return migrateAndCommit(raw);
      },
      previewMigration() {
        let raw = store.getItem(key);
        if (raw === null) {
          let initial = createInitial();
          return check(initial, currentVersion), { from: null, to: currentVersion, changed: !1, state: initial };
        }
        let result2 = evaluate(raw);
        return { from: result2.originalVersion, to: currentVersion, changed: result2.changed, state: result2.state };
      },
      write(state2) {
        return check(state2, currentVersion), store.setItem(key, JSON.stringify(state2)), state2;
      },
      importJson(raw) {
        let state2 = parse(raw);
        return check(state2, currentVersion), this.write(state2), state2;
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

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\progression.mjs
  var challengePositions = /* @__PURE__ */ new WeakMap();
  function legacyPosition(pack, order, tier2, ordinal) {
    if (order !== "challenge-v1") return ordinal;
    challengePositions.has(pack) || challengePositions.set(pack, []);
    let positions = challengePositions.get(pack);
    return positions[tier2] ??= challengeOrder(pack, tier2).reduce((inverse, id, index) => (inverse[id] = index + 1, inverse), []), positions[tier2][ordinal];
  }
  function stageAt(state2, tier2, position) {
    let legacyOrdinal = state2.legacyStages[tier2][position];
    return {
      tier: tier2,
      ordinal: legacyOrdinal ?? position,
      version: legacyOrdinal === void 0 ? CURRENT_PACK_VERSION : 1
    };
  }
  function stageKeyAt(state2, tier2, position) {
    let stage2 = stageAt(state2, tier2, position);
    return stageKey(tier2, stage2.ordinal, stage2.version);
  }
  function dailyPackVersion(state2, key) {
    return key < DAILY_CUTOVER || state2.legacyDaily[key] === !0 ? 1 : CURRENT_PACK_VERSION;
  }
  function fixedPuzzle(packs2, state2, mode, key) {
    if (mode === "stage") {
      let { version, tier: tier2, ordinal } = parseStageKey(key);
      return puzzle(packs2[version], tier2, ordinal);
    }
    return puzzle(packs2[dailyPackVersion(state2, key)], ...dailyStage(key));
  }
  function progressionFields(order = null) {
    return { legacyOrder: order, legacyStages: ROWS.map(() => ({})), legacyDaily: {} };
  }
  function migrateProgression(state2, legacyPack) {
    let progression = progressionFields(state2.order);
    for (let key of /* @__PURE__ */ new Set([...Object.keys(state2.sessions), ...Object.keys(state2.events), ...Object.keys(state2.best)])) {
      let stage2 = parseStageKey(key);
      if (stage2) {
        let { tier: tier2, ordinal } = stage2, position = legacyPosition(legacyPack, state2.order, tier2, ordinal);
        progression.legacyStages[tier2][position] = ordinal;
      } else key >= DAILY_CUTOVER && (state2.sessions[key]?.mode === "daily" || state2.events[key]?.mode === "daily") && (progression.legacyDaily[key] = !0);
      state2.sessions[key]?.mode === "daily" && (state2.sessions[key].packVersion = 1);
    }
    return delete state2.order, Object.assign(state2, progression, { version: 3, packVersion: CURRENT_PACK_VERSION });
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\store.mjs
  var STORE_KEY = "app014.web.snapshot", count = (value, max = Number.MAX_SAFE_INTEGER) => Number.isSafeInteger(value) && value >= 0 && value <= max, object = (value) => value && typeof value == "object" && !Array.isArray(value), require2 = (condition) => {
    if (!condition) throw Error("Invalid APP-014 snapshot");
  }, classicId = /^classic-[\w-]{8,80}$/, isDaily = (key) => validDay(key) && key >= EPOCH;
  function initialState() {
    return {
      version: 3,
      packVersion: CURRENT_PACK_VERSION,
      ...progressionFields(),
      sessions: {},
      last: null,
      events: {},
      best: {},
      classic: { best: 0, clears: 0, finished: 0 },
      settings: { lang: "ja", theme: "dark", sound: !0, vibration: !0 },
      hints: { day: EPOCH, used: 0 },
      tutorial: { step: 0, done: !1 },
      latestDay: EPOCH
    };
  }
  function migrateV1(state2) {
    state2.version = 2, state2.order = "ordinal";
    for (let session2 of Object.values(state2.sessions))
      session2.run = { ...newRun(!1), legacy: !0 };
    return state2;
  }
  function validateSession(key, session2, state2, packs2, isStage) {
    require2(object(session2) && session2.key === key);
    let current = state2.version >= 2, { mode, board, cols, adds, history, tier: tier2, ordinal, id } = session2, classic = mode === "classic";
    require2(session2.abandoned === void 0 || state2.version === 3 && !classic && session2.abandoned === !0);
    let stage2 = parseStageKey(key);
    require2(classic ? key === "classic" && classicId.test(id) : mode === "daily" ? isDaily(key) && id === key : mode === "stage" && isStage(key) && tier2 === stage2.tier && ordinal === stage2.ordinal && id === key), require2(cols === (classic ? 9 : 6) && count(adds, classic ? 5 : 0)), require2(Array.isArray(board) && board.length > 0 && board.length <= 1152 && board.some(Boolean) && board.every((value) => count(value, 9))), require2(classic || count(tier2, 3) && count(ordinal, STAGES) && ordinal > 0 && board.length === ROWS[tier2] * cols), mode === "daily" && require2(dailyStage(key).every((value, index) => value === [tier2, ordinal][index])), mode === "daily" && state2.version === 3 && require2(session2.packVersion === dailyPackVersion(state2, key)), require2(Array.isArray(history) && history.length <= 581);
    let appendCount = 0, lastSerial = 0;
    for (let [index, entry] of history.entries()) {
      if (require2(object(entry) && count(entry.length, 1152) && entry.length > 0), entry.a === void 0) {
        if (require2(classic), current) {
          let serial = entry.serial ?? index + 1;
          require2(count(serial, session2.undos + index + 1) && serial >= index + 1 && serial > lastSerial && (entry.serial !== void 0 || session2.run?.legacy === !0)), lastSerial = serial;
        }
        appendCount++;
        continue;
      }
      require2(count(entry.a, entry.length - 1) && count(entry.b, entry.length - 1) && entry.a !== entry.b && count(entry.x, 9) && entry.x > 0 && count(entry.y, 9) && entry.y > 0 && (entry.x === entry.y || entry.x + entry.y === 10) && count(entry.score) && Array.isArray(entry.rows) && entry.rows.length <= (classic ? 2 : 0) && entry.rows.every((start2, i) => count(start2, entry.length - 1) && start2 % cols === 0 && (!i || start2 > entry.rows[i - 1])));
    }
    if (require2(history.length - appendCount === session2.pairs && (!classic || appendCount + adds === 5)), require2(["score", "pairs", "undos", "hints", "touched"].every((field) => count(session2[field])) && Number.isFinite(session2.activeMs) && session2.activeMs >= 0), current) {
      let run = session2.run;
      if (require2(object(run) && typeof run.clean == "boolean" && (run.legacy === void 0 || run.legacy === !0) && count(run.combo, session2.pairs) && count(run.peak, session2.pairs + session2.undos) && run.peak >= run.combo && Array.isArray(run.hinted) && run.hinted.length <= session2.hints && new Set(run.hinted).size === run.hinted.length && run.hinted.every((pair) => typeof pair == "string" && /^\d+\.\d+:\d+\.\d+$/.test(pair))), run.clean) {
        let streak = 0, peak = 0;
        for (let entry of history)
          entry.a === void 0 ? streak = 0 : peak = Math.max(peak, ++streak);
        require2(!run.legacy && !run.hinted.length && run.combo === streak && run.peak === peak);
      }
    }
    let replay = { ...session2, run: void 0, board: board.slice(), history: history.slice() };
    for (; replay.history.length; ) {
      let entry = replay.history.at(-1), after = replay.board.length;
      if (entry.a === void 0) {
        let added = replay.board.slice(0, entry.length).filter(Boolean);
        require2(after === entry.length + added.length && added.every((value, i) => replay.board[entry.length + i] === value));
      } else {
        let removed = entry.rows.reduce((total, start2) => total + Math.min(cols, entry.length - start2), 0);
        require2(after === entry.length - removed), require2(classic ? replay.score === entry.score + 10 + entry.rows.length * 30 : replay.score === 0 && entry.score === 0);
      }
      undo(replay), entry.a !== void 0 && require2(route(replay.board, cols, entry.a, entry.b));
    }
    if (require2(replay.board.length === (classic ? 36 : ROWS[tier2] * cols) && replay.board.every(Boolean) && replay.score === 0), !classic && state2.version === 3) {
      let initial = fixedPuzzle(packs2, state2, mode, key).board;
      require2(initial.every((digit, index) => digit === replay.board[index]));
    }
  }
  function validate(state2, packs2) {
    let current = state2.version >= 2, mixed = state2.version === 3;
    state2.version === 2 && require2(["ordinal", "challenge-v1"].includes(state2.order)), require2(state2.packVersion === (mixed ? CURRENT_PACK_VERSION : 1) && object(state2.sessions) && object(state2.events) && object(state2.best));
    let hasRecord = (key) => Object.hasOwn(state2.sessions, key) || Object.hasOwn(state2.events, key) || Object.hasOwn(state2.best, key);
    if (mixed) {
      require2([null, "ordinal", "challenge-v1"].includes(state2.legacyOrder) && Array.isArray(state2.legacyStages) && state2.legacyStages.length === ROWS.length && object(state2.legacyDaily));
      for (let [tier2, slots] of state2.legacyStages.entries()) {
        require2(object(slots));
        for (let [position, ordinal] of Object.entries(slots))
          require2(state2.legacyOrder !== null && count(ordinal, STAGES) && ordinal > 0 && String(legacyPosition(packs2[1], state2.legacyOrder, tier2, ordinal)) === position && hasRecord(stageKeyAt(state2, tier2, position)));
      }
      for (let [key, pinned] of Object.entries(state2.legacyDaily))
        require2(state2.legacyOrder !== null && isDaily(key) && key >= DAILY_CUTOVER && pinned === !0 && hasRecord(key));
    }
    let isStage = (key) => {
      let stage2 = parseStageKey(key);
      if (!stage2) return !1;
      let { version, tier: tier2, ordinal } = stage2;
      if (!mixed) return version === 1;
      let position = version === 1 ? legacyPosition(packs2[1], state2.legacyOrder, tier2, ordinal) : ordinal;
      return stageKeyAt(state2, tier2, position) === key;
    };
    for (let [key, session2] of Object.entries(state2.sessions)) validateSession(key, session2, state2, packs2, isStage);
    require2(state2.last === null || Object.hasOwn(state2.sessions, state2.last));
    for (let [key, event] of Object.entries(state2.events))
      require2(object(event) && count(event.xp, 50) && count(event.pairs, 576) && typeof event.cleared == "boolean"), require2(event.mode === "stage" ? isStage(key) && event.cleared : event.mode === "daily" ? isDaily(key) && event.cleared && typeof event.onDay == "boolean" : event.mode === "classic" && classicId.test(key)), current && require2((event.perfect === void 0 || event.perfect === !0 && event.cleared) && (event.sum10 === void 0 || count(event.sum10, event.pairs)) && (event.peak === void 0 || count(event.peak, event.mode === "classic" ? 576 : 24)));
    for (let [key, record] of Object.entries(state2.best))
      require2((isStage(key) || isDaily(key)) && Object.hasOwn(state2.events, key) && object(record) && Number.isFinite(record.activeMs) && record.activeMs >= 0 && count(record.hints) && count(record.undos));
    require2(object(state2.classic) && ["best", "clears", "finished"].every((key) => count(state2.classic[key])) && state2.classic.clears <= state2.classic.finished), require2(object(state2.settings) && ["ja", "en"].includes(state2.settings.lang) && ["light", "dark", "system"].includes(state2.settings.theme) && ["sound", "vibration"].every((key) => typeof state2.settings[key] == "boolean")), require2(object(state2.hints) && isDaily(state2.hints.day) && (state2.hints.earned === void 0 || count(state2.hints.earned, 4)) && count(state2.hints.used, 3 + (state2.hints.earned ?? 0)) && isDaily(state2.latestDay) && state2.latestDay >= state2.hints.day), require2(state2.classicHelpSeen === void 0 || state2.classicHelpSeen === !0), require2(state2.adFrequency === void 0 || validFrequency(state2.adFrequency)), require2(object(state2.tutorial) && count(state2.tutorial.step, 5) && typeof state2.tutorial.done == "boolean"), require2(state2.tutorial.cleared === void 0 || Array.isArray(state2.tutorial.cleared) && [0, 2].includes(state2.tutorial.cleared.length) && new Set(state2.tutorial.cleared).size === state2.tutorial.cleared.length && state2.tutorial.cleared.every((index) => count(index, 17)));
  }
  function checksum(value) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) hash = Math.imul(hash ^ value.charCodeAt(i), 16777619);
    return hash >>> 0;
  }
  function openStore(storage, packs2) {
    if (packs2?.[1]?.version !== 1 || packs2?.[2]?.version !== 2) throw Error("Both APP-014 packs are required");
    let backupKey = STORE_KEY + ".backup", good = null, expected = storage.getItem(STORE_KEY), candidate = expected, port = {
      getItem(key) {
        if (key !== STORE_KEY) return storage.getItem(key);
        if (candidate === null) return null;
        let { body, hash } = JSON.parse(candidate);
        return require2(typeof body == "string" && checksum(body) === hash), body;
      },
      setItem(key, body) {
        if (key !== STORE_KEY) {
          storage.setItem(key, body);
          return;
        }
        if (storage.getItem(STORE_KEY) !== expected) throw Error("Save changed in another tab");
        let raw = JSON.stringify({ body, hash: checksum(body) });
        good !== null && good === expected && good !== raw && storage.setItem(backupKey, good), storage.setItem(STORE_KEY, raw), good = expected = candidate = raw;
      },
      removeItem(key) {
        storage.removeItem(key);
      }
    }, check = (state3) => validate(state3, packs2), versioned = createVersionedStore({
      store: port,
      key: STORE_KEY,
      currentVersion: 3,
      validators: { 1: check, 2: check, 3: check },
      migrations: { 1: migrateV1, 2: (state3) => migrateProgression(state3, packs2[1]) },
      createInitial: initialState
    }), pendingMigration, state2, status = "ok";
    try {
      if (candidate === null && storage.getItem(backupKey) !== null) throw Error("Main missing");
      good = candidate;
      let preview = versioned.previewMigration();
      if (state2 = preview.state, preview.changed)
        try {
          state2 = versioned.read();
        } catch {
          pendingMigration = { key: versioned.backupKeyFor(preview.from), body: port.getItem(STORE_KEY) };
        }
      good = candidate;
    } catch {
      candidate = storage.getItem(backupKey), status = "recovered";
      try {
        require2(candidate !== null), state2 = versioned.previewMigration().state, good = candidate;
      } catch {
        status = "blocked", state2 = initialState();
      }
    }
    return {
      state: state2,
      status,
      save() {
        if (require2(status !== "blocked"), pendingMigration) {
          if (storage.getItem(STORE_KEY) !== expected) throw Error("Save changed in another tab");
          let { key, body } = pendingMigration, existing = storage.getItem(key);
          if (existing !== null && existing !== body) throw Error("Migration: existing rollback backup differs, refusing overwrite");
          existing === null && storage.setItem(key, body);
        }
        versioned.write(state2), pendingMigration = void 0;
      },
      reset() {
        let fresh = initialState();
        versioned.write(fresh), storage.removeItem(backupKey), Object.assign(state2, fresh), pendingMigration = void 0, status = "ok";
      }
    };
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\strings.mjs
  var strings = {
    dailyCompleted: ["\u4ECA\u65E5\u306F\u30AF\u30EA\u30A2\u6E08\u307F", "Completed today"],
    classicHelp: ["\u540C\u3058\u6570\u5B57\u304B\u5408\u8A0810\u306E\u30DA\u30A2\u306710\u70B9\u3001\u6D88\u3057\u305F\u884C\u3054\u3068\u306B30\u70B9\u3002\u6B8B\u3063\u305F\u6570\u5B57\u306F\u300C\u8FFD\u52A0\u300D\u3067\u672B\u5C3E\u306B\u30B3\u30D4\u30FC\u3067\u304D\u307E\u3059\uFF08\u6700\u59275\u56DE\uFF09\u3002", "Score 10 per matching pair or pair that makes ten, plus 30 per cleared row. Add copies the remaining numbers to the end, up to five times."],
    bestUpdated: ["\u30D9\u30B9\u30C8\u8A18\u9332\u66F4\u65B0", "Best time updated"],
    alreadyCleared: ["\u30AF\u30EA\u30A2\u6E08\u307F\u306E\u554F\u984C", "Previously cleared"],
    newHighScore: ["\u30CF\u30A4\u30B9\u30B3\u30A2\u66F4\u65B0", "New high score"],
    newStreakBest: ["\u9023\u7D9A\u30AF\u30EA\u30A2\u8A18\u9332\u66F4\u65B0", "New daily streak record"],
    rewardHint: ["\u5E83\u544A\u3067\u30D2\u30F3\u30C8\u3092\u8FFD\u52A0", "Get a hint with an ad"],
    rewardQuestion: ["\u5E83\u544A\u3092\u6700\u5F8C\u307E\u3067\u898B\u308B\u3068\u3001\u4ECA\u65E5\u4F7F\u3048\u308B\u30D2\u30F3\u30C8\u304C1\u56DE\u5897\u3048\u307E\u3059\u3002", "Watch a full ad to earn one hint for today."],
    removeAds: ["\u5E83\u544A\u3092\u524A\u9664", "Remove ads"],
    owned: ["\u8CFC\u5165\u6E08\u307F \xB7 \u30D2\u30F3\u30C8\u7121\u5236\u9650", "Purchased \xB7 Unlimited hints"],
    restore: ["\u8CFC\u5165\u3092\u5FA9\u5143", "Restore purchase"],
    consent: ["\u5E83\u544A\u306E\u30D7\u30E9\u30A4\u30D0\u30B7\u30FC\u8A2D\u5B9A", "Ad privacy choices"],
    privacyLink: ["\u30D7\u30E9\u30A4\u30D0\u30B7\u30FC\u30DD\u30EA\u30B7\u30FC", "Privacy policy"],
    support: ["\u30B5\u30DD\u30FC\u30C8", "Support"],
    purchaseQuestion: ["\u8CB7\u3044\u5207\u308A\u3067\u5E83\u544A\u3092\u524A\u9664\u3057\u3001\u30D2\u30F3\u30C8\u304C\u7121\u5236\u9650\u306B\u306A\u308A\u307E\u3059\u3002App Store\u3067\u8CFC\u5165\u3092\u7D9A\u3051\u307E\u3059\u304B\uFF1F", "A one-time purchase removes ads and unlocks unlimited hints. Continue to the App Store?"],
    pendingPurchase: ["\u8CFC\u5165\u306F\u627F\u8A8D\u5F85\u3061\u3067\u3059\u3002", "Purchase is pending approval."],
    operationUnavailable: ["\u73FE\u5728\u5229\u7528\u3067\u304D\u307E\u305B\u3093\u3002", "Currently unavailable."],
    title: ["\u6570\u5B57\u5408\u308F\u305B", "Number Match"],
    subtitle: ["\u540C\u3058\u6570\u5B57\u3001\u8DB3\u3057\u306610\u3002", "Find a pair or make ten."],
    settings: ["\u8A2D\u5B9A", "Settings"],
    play: ["\u904A\u3076", "Play"],
    resume: ["\u7D9A\u304D\u304B\u3089", "Continue"],
    retryPlay: ["\u518D\u6311\u6226\u3059\u308B", "Try again"],
    stages: ["\u30B9\u30C6\u30FC\u30B8\u9078\u629E", "Stages"],
    classic: ["\u30AF\u30E9\u30B7\u30C3\u30AF", "Classic"],
    daily: ["\u30C7\u30A4\u30EA\u30FC", "Daily"],
    stagesDescription: ["8,000\u554F\u304B\u3089\u9078\u3076", "Choose from 8,000 puzzles"],
    classicDescription: ["\u30CF\u30A4\u30B9\u30B3\u30A2\u306B\u6311\u6226", "Beat your high score"],
    calendarDescription: ["\u904E\u53BB\u306E\u30C7\u30A4\u30EA\u30FC", "Past daily puzzles"],
    recordsDescription: ["\u6210\u7E3E\u3068\u9054\u6210\u72B6\u6CC1", "Stats & achievements"],
    records: ["\u79F0\u53F7\u30FB\u8A18\u9332", "Ranks & records"],
    tutorial: ["\u904A\u3073\u65B9", "How to play"],
    pause: ["\u4E00\u6642\u505C\u6B62", "Paused"],
    resumeGame: ["\u30B2\u30FC\u30E0\u3092\u518D\u958B", "Resume game"],
    viewBoard: ["\u76E4\u9762\u3092\u898B\u308B", "View board"],
    showPopup: ["\u7D50\u679C\u30FB\u64CD\u4F5C\u3092\u8868\u793A", "Show actions"],
    boardPreview: ["\u76E4\u9762\u78BA\u8A8D\u4E2D", "Viewing board"],
    stage: ["\u30B9\u30C6\u30FC\u30B8", "Stage"],
    back: ["\u623B\u308B", "Back"],
    home: ["\u30DB\u30FC\u30E0", "Home"],
    easy: ["\u304B\u3093\u305F\u3093", "Easy"],
    normal: ["\u3075\u3064\u3046", "Normal"],
    hard: ["\u3080\u305A\u304B\u3057\u3044", "Hard"],
    expert: ["\u6700\u96E3\u95A2", "Expert"],
    progress: ["\u30AF\u30EA\u30A2", "cleared"],
    today: ["\u4ECA\u65E5\u306E\u554F\u984C", "Today\u2019s puzzle"],
    calendar: ["\u30AB\u30EC\u30F3\u30C0\u30FC", "Calendar"],
    rank: ["\u30E9\u30F3\u30AF", "Rank"],
    next: ["\u6B21\u3078", "Next"],
    previous: ["\u524D\u3078", "Previous"],
    nextStage: ["\u6B21\u306E\u30B9\u30C6\u30FC\u30B8", "Next stage"],
    allClear: ["\u3053\u306E\u96E3\u6613\u5EA6\u3092\u5168\u5236\u8987\uFF01", "Every stage in this level cleared!"],
    remaining: ["\u6B8B\u308A", "Remaining"],
    undo: ["1\u624B\u623B\u3059", "Undo"],
    hint: ["\u30D2\u30F3\u30C8", "Hint"],
    retry: ["\u3084\u308A\u76F4\u3059", "Restart"],
    add: ["\u6570\u5B57\u3092\u8FFD\u52A0", "Add numbers"],
    score: ["\u30B9\u30B3\u30A2", "Score"],
    match: ["\u30DA\u30A2\u6210\u7ACB\uFF01", "Nice match!"],
    halfway: ["\u3042\u3068\u534A\u5206\uFF01", "Halfway there!"],
    lastTwo: ["\u6B8B\u308A2\u679A\uFF01", "Two tiles left!"],
    miss: ["\u3053\u306E2\u679A\u306F\u3064\u306A\u304C\u308A\u307E\u305B\u3093", "These tiles cannot connect"],
    noMoves: ["\u6D88\u305B\u308B\u30DA\u30A2\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u623B\u3059\u304B\u3001\u3084\u308A\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "No moves left. Undo or restart."],
    addMoves: ["\u6D88\u305B\u308B\u30DA\u30A2\u304C\u3042\u308A\u307E\u305B\u3093\u3002\u6570\u5B57\u3092\u8FFD\u52A0\u3067\u304D\u307E\u3059\u3002", "No moves left. You can add numbers."],
    exhausted: ["\u4ECA\u65E5\u306E\u7121\u6599\u30D2\u30F3\u30C8\u3092\u4F7F\u3044\u5207\u308A\u307E\u3057\u305F\u3002", "No more free hints today."],
    thinking: ["\u89E3\u3051\u308B\u624B\u9806\u3092\u63A2\u7D22\u4E2D\u2026", "Looking for a solution\u2026"],
    dead: ["\u3053\u306E\u76E4\u9762\u304B\u3089\u306F\u5168\u6D88\u3057\u3067\u304D\u307E\u305B\u3093\u3002\u623B\u3059\u304B\u3001\u3084\u308A\u76F4\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "This board has no solution. Undo or restart."],
    limit: ["\u5168\u6D88\u3057\u306F\u672A\u5224\u5B9A\u3067\u3059\u3002", "A full clear is unconfirmed."],
    hintError: ["\u63A2\u7D22\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002", "Search failed. Please try again."],
    solved: ["\u5168\u6D88\u3057\u306B\u3064\u306A\u304C\u308B\u624B\u3067\u3059\u3002", "This move can lead to a clear."],
    same: ["\u540C\u3058\u6570\u5B57", "equal values"],
    sum: ["\u5408\u8A0810", "sum of 10"],
    row: ["\u6A2A\u306E\u76F4\u7DDA", "horizontal line"],
    column: ["\u7E26\u306E\u76F4\u7DDA", "vertical line"],
    diagonal: ["\u659C\u3081\u306E\u76F4\u7DDA", "diagonal line"],
    reading: ["\u8AAD\u307F\u9806\u3067\u9593\u304C\u7A7A\u767D", "no tiles between them in reading order"],
    clear: ["\u5168\u6D88\u3057\u30AF\u30EA\u30A2\uFF01", "Board cleared!"],
    gameOver: ["\u30B2\u30FC\u30E0\u30AA\u30FC\u30D0\u30FC", "Game over"],
    gameOverReason: ["\u6D88\u305B\u308B\u30DA\u30A2\u304C\u306A\u304F\u306A\u308A\u307E\u3057\u305F\u3002", "There are no matching pairs left."],
    abandon: ["\u3042\u304D\u3089\u3081\u308B", "Give up"],
    abandonQuestion: ["\u4ECA\u56DE\u306E\u30C1\u30E3\u30EC\u30F3\u30B8\u3092\u7D42\u4E86\u3057\u307E\u3059\u304B\uFF1F\u30B2\u30FC\u30E0\u30AA\u30FC\u30D0\u30FC\u306B\u306A\u308A\u307E\u3059\u3002", "End this attempt? This will count as a game over."],
    abandonedReason: ["\u30C1\u30E3\u30EC\u30F3\u30B8\u3092\u7D42\u4E86\u3057\u307E\u3057\u305F\u3002", "You ended this attempt."],
    unlocked: ["\u6B21\u306E\u30B9\u30C6\u30FC\u30B8\u304C\u89E3\u653E\u3055\u308C\u307E\u3057\u305F", "Next stage unlocked"],
    newClassic: ["\u65B0\u3057\u304F\u904A\u3076", "New game"],
    best: ["\u6700\u77ED\u8A18\u9332", "Best time"],
    pairs: ["\u7D2F\u8A08\u6D88\u53BB\u30DA\u30A2", "Total pairs cleared"],
    highScore: ["\u30AF\u30E9\u30B7\u30C3\u30AF\u6700\u9AD8\u70B9", "Classic high score"],
    classicClears: ["\u30AF\u30E9\u30B7\u30C3\u30AF\u5168\u6D88\u3057", "Classic clears"],
    classicFinished: ["\u30AF\u30E9\u30B7\u30C3\u30AF\u7D42\u4E86\u6570", "Classic games finished"],
    monthly: ["\u4ECA\u6708\u306E\u9054\u6210", "Clears this month"],
    monthClears: ["\u6708\u9593\u9054\u6210", "Monthly clears"],
    combo: ["\u30B3\u30F3\u30DC", "Combo"],
    peak: ["\u6700\u9AD8\u30B3\u30F3\u30DC", "Best combo"],
    perfect: ["\u30D1\u30FC\u30D5\u30A7\u30AF\u30C8\u30AF\u30EA\u30A2\uFF01", "Perfect clear!"],
    perfectBonus: ["\u521D\u56DE\u30D1\u30FC\u30D5\u30A7\u30AF\u30C8", "First perfect"],
    perfects: ["\u30D1\u30FC\u30D5\u30A7\u30AF\u30C8\u9054\u6210\u6570", "Distinct perfect clears"],
    fixedClears: ["\u30B9\u30C6\u30FC\u30B8\u30FB\u65E5\u5225\u306E\u9054\u6210\u6570", "Distinct stage & daily clears"],
    sum10: ["\u5408\u8A0810\u306E\u30DA\u30A2", "Sum-of-ten pairs"],
    achievements: ["\u5B9F\u7E3E\u30E1\u30C0\u30EB", "Achievement medals"],
    earned: ["\u7372\u5F97", "Earned"],
    pending: ["\u672A\u7372\u5F97", "Pending"],
    bronze: ["\u9285", "Bronze"],
    silver: ["\u9280", "Silver"],
    gold: ["\u91D1", "Gold"],
    full: ["\u7686\u52E4", "Full"],
    nextRank: ["\u6B21\u306E\u79F0\u53F7", "Next title"],
    streak: ["\u5F53\u65E5\u306E\u9023\u7D9A\u9054\u6210", "Current on-day streak"],
    bestStreak: ["\u6700\u9AD8\u9023\u7D9A", "Best streak"],
    sound: ["\u52B9\u679C\u97F3", "Sound effects"],
    vibration: ["\u632F\u52D5", "Vibration"],
    appearance: ["\u5916\u89B3", "Appearance"],
    language: ["\u8A00\u8A9E", "Language"],
    system: ["\u30B7\u30B9\u30C6\u30E0", "System"],
    light: ["\u30E9\u30A4\u30C8", "Light"],
    dark: ["\u30C0\u30FC\u30AF", "Dark"],
    trial: ["Web\u8A66\u904A\u7248\u3067\u306F\u5E83\u544A\u3068\u8CFC\u5165\u306F\u7121\u52B9\u3067\u3059\u3002", "Ads and purchases are disabled in the web trial."],
    privacy: ["\u30D7\u30EC\u30A4\u8A18\u9332\u3068\u8A2D\u5B9A\u306F\u3053\u306E\u30D6\u30E9\u30A6\u30B6\u306B\u4FDD\u5B58\u3055\u308C\u307E\u3059\u3002", "Game progress and settings are saved in this browser."],
    cancel: ["\u30AD\u30E3\u30F3\u30BB\u30EB", "Cancel"],
    restartQuestion: ["\u3053\u306E\u76E4\u9762\u306E\u9032\u884C\u3092\u30EA\u30BB\u30C3\u30C8\u3057\u307E\u3059\u304B\uFF1F", "Restart this board?"],
    skip: ["\u30B9\u30AD\u30C3\u30D7", "Skip"],
    learn: ["\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB\u3092\u59CB\u3081\u308B", "Start tutorial"],
    continueLearn: ["\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB\u306E\u7D9A\u304D", "Continue tutorial"],
    lesson0: ["\u540C\u3058\u6570\u5B57\u306E4\u30684\u3092\u30BF\u30C3\u30D7\u3002", "Tap the two matching 4s."],
    lesson1: ["\u8DB3\u3057\u306610\u306B\u306A\u308B2\u30688\u3092\u30BF\u30C3\u30D7\u3002", "Tap 2 and 8 to make ten."],
    lesson2: ["\u7E26\u306E\u30DA\u30A2\u3092\u6D88\u3059\u3068\u3001\u659C\u3081\u306E\u30DA\u30A2\u3082\u6D88\u305B\u307E\u3059\u3002", "Clear the vertical pair, then the diagonal pair."],
    lesson3: ["\u9593\u304C\u7A7A\u306A\u3089\u3001\u96E2\u308C\u305F3\u30687\u3082\u3064\u306A\u304C\u308A\u307E\u3059\u3002", "Connect 3 and 7 across the empty tiles."],
    lesson4: ["\u884C\u672B\u306E1\u3068\u3001\u6B21\u306E\u884C\u982D\u306E9\u3092\u3064\u306A\u3052\u307E\u3057\u3087\u3046\u3002", "Connect 1 at the end of the row to 9 at the start of the next."],
    lesson5: ["\u3059\u3079\u3066\u306E\u6570\u5B57\u3092\u6D88\u3057\u3066\u3001\u5168\u6D88\u3057\u306B\u6311\u6226\uFF01", "Clear every number to finish!"],
    tutorialDone: ["\u30C1\u30E5\u30FC\u30C8\u30EA\u30A2\u30EB\u5B8C\u4E86\uFF01", "Tutorial complete!"],
    recovered: ["\u524D\u56DE\u306E\u30D0\u30C3\u30AF\u30A2\u30C3\u30D7\u304B\u3089\u5FA9\u5143\u3057\u307E\u3057\u305F\u3002", "Progress recovered from the previous backup."],
    saveError: ["\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002\u5225\u30BF\u30D6\u3067\u958B\u3044\u3066\u3044\u308B\u5834\u5408\u306F\u3001\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "Could not save. Try again. If another tab is open, reload this page."],
    retrySave: ["\u4FDD\u5B58\u3092\u518D\u8A66\u884C", "Retry save"],
    blocked: ["\u4FDD\u5B58\u30C7\u30FC\u30BF\u3068\u30D0\u30C3\u30AF\u30A2\u30C3\u30D7\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3002\u521D\u671F\u5316\u3059\u308B\u3068\u8A18\u9332\u304C\u6D88\u3048\u307E\u3059\u3002", "The save and backup could not be read. Resetting erases your progress."],
    reset: ["\u30C7\u30FC\u30BF\u3092\u521D\u671F\u5316", "Reset data"],
    loadError: ["\u554F\u984C\u96C6\u3092\u8AAD\u307F\u8FBC\u3081\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u518D\u8AAD\u307F\u8FBC\u307F\u3057\u3066\u304F\u3060\u3055\u3044\u3002", "Could not load the puzzle pack. Reload to retry."],
    scrollBoard: ["\u76E4\u9762\u3092\u4E0A\u4E0B\u306B\u30B9\u30AF\u30ED\u30FC\u30EB\u3067\u304D\u307E\u3059", "Scroll the board to see more tiles"],
    locked: ["\u672A\u89E3\u653E", "Locked"],
    cleared: ["\u9054\u6210\u6E08\u307F", "Cleared"],
    future: ["\u672A\u6765", "Future"],
    rankUp: ["\u30E9\u30F3\u30AF\u30A2\u30C3\u30D7\uFF01", "Rank up!"],
    rank0: ["\u6570\u5B57\u306E\u898B\u7FD2\u3044", "Number Novice"],
    rank1: ["\u30DA\u30A2\u30CF\u30F3\u30BF\u30FC", "Pair Hunter"],
    rank2: ["\u6570\u5B57\u306E\u9054\u4EBA", "Number Adept"],
    rank3: ["\u30DE\u30C3\u30C1\u30DE\u30B9\u30BF\u30FC", "Match Master"],
    rank4: ["\u6570\u5B57\u306E\u8CE2\u8005", "Number Sage"],
    rank5: ["\u30CA\u30F3\u30D0\u30FC\u30EC\u30B8\u30A7\u30F3\u30C9", "Number Legend"],
    board: ["\u6570\u5B57\u306E\u76E4\u9762", "Number board"],
    empty: ["\u7A7A\u767D", "empty"],
    help: ["\u540C\u3058\u6570\u5B57\u304B\u5408\u8A0810\u306E\u30DA\u30A2\u3092\u9078\u307C\u3046", "Choose equal numbers or a pair that makes ten"]
  }, tiers = ["easy", "normal", "hard", "expert"], translate = (lang, key) => strings[key][lang === "en" ? 1 : 0];
  function cellLabel(lang, row, col, value) {
    return lang === "ja" ? `${row}\u884C ${col}\u5217\u3001${value}` : `Row ${row}, column ${col}, ${value}`;
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\audio\ambient-audio.mjs
  function allowAmbientWebAudio(nav, { requireAmbient = !1 } = {}) {
    if (!nav) return !1;
    try {
      if (nav.audioSession)
        return nav.audioSession.type = "ambient", nav.audioSession.type === "ambient";
      let ua = nav.userAgent ?? "", platform = nav.platform ?? "", appleMobile = /iPhone|iPad|iPod/i.test(ua) || /Mac/i.test(platform + " " + ua) && nav.maxTouchPoints > 1;
      return !requireAmbient && !appleMobile && /Windows|Win32|Linux|Android|Macintosh|MacIntel|CrOS/i.test(ua + " " + platform);
    } catch {
      return !1;
    }
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\audio\game-sound.mjs
  var soundKinds = Object.freeze(["keep", "cross", "match", "multi", "clear", "perfect", "levelup", "medal"]), presetSources = Object.freeze(Object.fromEntries(soundKinds.map((k) => [k, "./game-sfx-" + k + ".wav"])));
  function createPresetAudio({ sources: sources2 = presetSources, env = globalThis } = {}) {
    let players = /* @__PURE__ */ new Map(), active = null;
    function stop() {
      if (active) {
        try {
          active.pause(), active.currentTime = 0;
        } catch {
        }
        active = null;
      }
    }
    function play(kind, settings2) {
      if (!settings2?.sound)
        return stop(), !1;
      if (!Object.hasOwn(sources2, kind)) return !1;
      if (!env.Audio || !allowAmbientWebAudio(env.navigator))
        return stop(), !1;
      try {
        let player = players.get(kind);
        return player || (player = new env.Audio(sources2[kind]), player.preload = "auto", players.set(kind, player)), stop(), active = player, Promise.resolve(player.play()).catch(() => {
        }), !0;
      } catch {
        return stop(), !1;
      }
    }
    return { play, stop };
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\effects.mjs
  var sources = Object.freeze(Object.fromEntries(["keep", "cross", "match", "multi", "clear", "perfect"].map((k) => [k, "./game-sfx-" + k + ".wav"])));
  function createGameEffects(env = globalThis) {
    let web = createPresetAudio({ sources, env }), native = () => env.location?.protocol === "capacitor:" || env.Capacitor?.isNativePlatform?.() === !0, plugin = () => env.Capacitor?.Plugins?.GameAudio;
    function stop() {
      if (web.stop(), native()) try {
        Promise.resolve(plugin()?.stop?.()).catch(() => {
        });
      } catch {
      }
    }
    function play(kind, settings2) {
      if (!settings2?.sound)
        return stop(), !1;
      if (!Object.hasOwn(sources, kind)) return !1;
      if (native())
        try {
          let p = plugin();
          return p?.play ? (Promise.resolve(p.play({ kind, enabled: !0 })).catch(() => {
          }), !0) : !1;
        } catch {
          return !1;
        }
      return web.play(kind, settings2);
    }
    function chime2(settings2, clear = !1, streak = 0, kind = "") {
      let milestone = streak === 3 || streak === 5 || streak >= 10 && streak % 5 === 0;
      if (settings2?.vibration && native())
        try {
          Promise.resolve(plugin()?.haptic?.({ kind: kind === "over" ? "over" : clear ? "clear" : milestone ? "multi" : "match" })).catch(() => {
          });
        } catch {
        }
      else settings2?.vibration && env.navigator?.vibrate?.(kind === "over" ? [12, 45, 18] : clear ? [16, 24, 20, 30, 16] : milestone ? [10, 20, 10] : 10);
      return play(kind === "over" ? "cross" : kind === "perfect" ? "perfect" : clear ? "clear" : milestone ? "multi" : "match", settings2);
    }
    return { play, stop, chime: chime2 };
  }
  var effects = createGameEffects(), chime = effects.chime, playCue = effects.play, stopSound = effects.stop;

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\main.mjs
  var root = document.querySelector("#app"), feedback = createFeedback({ toastNode: document.querySelector("#toast") }), lessons = [
    [[0, 4], [1, 4]],
    [[2, 2], [3, 8]],
    [[1, 2], [7, 8], [6, 3], [13, 7]],
    [[0, 3], [4, 7]],
    [[5, 1], [6, 9]],
    [[0, 6], [1, 6], [2, 3], [8, 7]]
  ], packs, repository, state, screen = "home", tier = 0, page = 0, session, result, selected = -1, highlighted, work, sequence = 0, clock = null, consentPrompt = !1, adBusy = !1, adClock, pageInactive = !1, replayLesson, monetization, review, reviewId, nativeBusy = !1, reviewBusy = !1, bannerIntent = !1, bannerTask = Promise.resolve(), nativeStarted = !1, nativeInitializing = !1, homeVisit = 0, message = "", failedSave = !1, modal = !1, peekBoard = !1, popupScreens = /* @__PURE__ */ new Set(["stuck", "result", "pause", "classic-help"]), month = localDay().slice(0, 7), t = (key) => translate(state?.settings.lang, key), completed = (key) => Object.hasOwn(state.events, key), perfectMark = (key) => state.events[key]?.perfect ? "\u2726" : "", positionOf = ({ key, tier: tier2, ordinal }) => parseStageKey(key).version === 1 ? legacyPosition(packs[1], state.legacyOrder, tier2, ordinal) : ordinal, keyAt = (level, position) => stageKeyAt(state, level, position), dateLabel = (key) => new Intl.DateTimeFormat(state.settings.lang === "ja" ? "ja-JP" : "en", {
    dateStyle: "long",
    timeZone: "UTC"
  }).format(/* @__PURE__ */ new Date(key + "T00:00:00Z")), maxStage = (level) => {
    let number = 1;
    for (; number < STAGES && completed(keyAt(level, number)); ) number++;
    return number;
  }, xpRank = () => rankFor(totalXP(state.events)), button = (action2, content, options = "") => `<button type="button" data-action="${action2}" ${options}>${content}</button>`, heading = (name) => `<header class="top">${button("home", "\u2039", `class="icon" aria-label="${t("home")}"`)}<h1 tabindex="-1">${name}</h1><span></span></header>`, meter = (value, max, text) => `<progress max="${max}" value="${value}" aria-label="${text}"></progress>`, show = (text) => {
    message = text;
    let status = root.querySelector("#game-message");
    status && (status.textContent = text);
  };
  function save() {
    try {
      repository.save(), failedSave = !1;
    } catch {
      failedSave = !0, feedback.notify(t("saveError"), { durationMs: 0 });
    }
    let retry = document.querySelector("#retry-save");
    return retry.hidden = !failedSave, retry.textContent = t("retrySave"), !failedSave;
  }
  function tick(pause = !1) {
    clock !== null && (screen === "game" && session && (session.activeMs += performance.now() - clock), clock = pause ? null : performance.now());
  }
  function observeDay() {
    let today = localDay();
    return today > state.latestDay && (state.latestDay = today), state.hints.day < state.latestDay && (state.hints = { day: state.latestDay, used: 0 }), today;
  }
  function stopHint() {
    sequence++, work && (work.worker.terminate(), clearTimeout(work.timer), work = null), highlighted = null;
  }
  function go(name, { preserveBoard = popupScreens.has(name) } = {}) {
    stopSound(), tick(!0), stopHint(), selected = -1, message = "", failedSave || (document.querySelector("#toast").hidden = !0), screen = name, peekBoard = !1, render({ preserveBoard }), preserveBoard || window.scrollTo(0, 0), popupScreens.has(name) ? focusPopup() : root.querySelector("h1")?.focus({ preventScroll: !0 }), name === "game" && !document.hidden && (clock = performance.now()), syncBanner(), name !== "result" && name !== "home" && (reviewId = void 0), name === "home" && stableHome(++homeVisit);
  }
  function rankCard() {
    let rank = xpRank();
    return `<section class="rank-card">
    <span class="rank-icon rank-${rank.index}" aria-hidden="true">${rankIcons[rank.index]}</span>
    <div><strong>${t("rank")} ${rank.level}</strong><span class="rank-name">${t("rank" + rank.index)}</span>
    ${meter(rank.progress, rank.target, "XP")}</div>
    <small>${rank.progress} / ${rank.target} XP</small>
    ${rank.rankTarget === null ? "" : `<div class="next-rank"><small>${t("nextRank")} \xB7 ${t("rank" + (rank.index + 1))}
      \xB7 ${(rank.rankTarget - rank.rankProgress).toLocaleString()} XP</small>
      ${meter(rank.rankProgress, rank.rankTarget, t("nextRank"))}</div>`}
  </section>`;
  }
  function gameTitle(game2) {
    return game2.mode === "classic" ? t("classic") : game2.mode === "daily" ? dateLabel(game2.key) : `${t(tiers[game2.tier])} \xB7 ${t("stage")} ${positionOf(game2)}`;
  }
  function needsRetry(saved) {
    return !!saved && (saved.abandoned || saved.board.some(Boolean) && !moves(saved.board, saved.cols, !0).length && (saved.mode !== "classic" || !saved.adds));
  }
  function homeCard(action2, icon, title, description, style = "", attrs = "") {
    return button(action2, `<span class="home-card-heading"><span class="home-card-icon" aria-hidden="true">${icon}</span><strong>${t(title)}</strong></span><small class="home-card-description">${t(description)}</small>`, `class="mini home-card ${style}" ${attrs}`);
  }
  function home() {
    let recent = state.sessions[state.last], hasToday = completed(localDay()), homeLabel = recent ? needsRetry(recent) ? "retryPlay" : "resume" : "play";
    return `<header class="home-top"><span class="brand-dot" aria-hidden="true">\u2726</span>
      ${button("settings", "\u2699", `class="icon" aria-label="${t("settings")}"`)}</header>
    ${rankCard()}
    <section class="hero">
      <div class="logo" aria-hidden="true"><b>3</b><i></i><b>7</b><span>\u2726</span><em>\u2727</em></div>
      <h1 tabindex="-1">${t("title")}</h1><p>${t("subtitle")}</p>
    </section>
    <div class="home-actions">
      ${button("continue", `<span class="play-heading"><span class="play-arrow" aria-hidden="true">\u25B6</span><strong>${t(homeLabel)}</strong></span><small>${recent ? gameTitle(recent) : t("easy") + " \xB7 " + t("stage") + " " + maxStage(0)}</small>`, 'class="primary home-play"')}
      ${button("stages", `<span class="card-icon" aria-hidden="true">\u25A6</span><span><strong>${t("stages")}</strong><small>${t("stagesDescription")}</small></span><span aria-hidden="true">\u203A</span>`, 'class="feature"')}
      <div class="duo">
        ${homeCard("classic", "\u25A4", "classic", "classicDescription", "classic")}
        ${homeCard("today", hasToday ? perfectMark(localDay()) || "\u2713" : "\u25C8", "daily", hasToday ? "dailyCompleted" : "today", "daily", localDay() < EPOCH ? "disabled" : "")}
      </div>
      <div class="duo">
        ${homeCard("calendar", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18M8 14h2m4 0h2m-8 4h2"/></svg>', "calendar", "calendarDescription", "calendar-card")}
        ${homeCard("records", '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8v5a4 4 0 0 1-8 0zm0 2H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4m-4 1v6m-5 3h10m-8-3h6"/></svg>', "records", "recordsDescription", "records-card")}
      </div>
    </div>`;
  }
  function stages() {
    let unlocked = maxStage(tier), start2 = page * 24 + 1, end = Math.min(start2 + 23, STAGES), cleared = completed(keyAt(tier, STAGES)) ? STAGES : unlocked - 1;
    return `${heading(t("stages"))}<div class="tier-grid" aria-label="${t("stages")}">
    ${tiers.map((key, i) => button("tier:" + i, t(key), `class="tier tier-${i}" aria-pressed="${i === tier}"`)).join("")}
    </div><section class="panel progress-panel">
      <div><b>${t(tiers[tier])}</b><span>${cleared.toLocaleString()} / 2,000 ${t("progress")}</span></div>
      ${meter(cleared, STAGES, t("progress"))}
      ${cleared === STAGES ? `<p>${t("allClear")}</p>` : button("stage:" + unlocked, `${t("stage")} ${unlocked} \u203A`, 'class="primary"')}
    </section>
    <div class="pager">${button("page:-1", "\u2039", `aria-label="${t("previous")}" ${page === 0 ? "disabled" : ""}`)}
      <b>${start2}\u2013${end}</b>${button("page:1", "\u203A", `aria-label="${t("next")}" ${end === STAGES ? "disabled" : ""}`)}</div>
    <div class="stage-grid">${Array.from({ length: end - start2 + 1 }, (_, i) => {
      let n = i + start2, key = keyAt(tier, n), done = completed(key), locked = n > unlocked, mark = perfectMark(key);
      return button(
        "stage:" + n,
        `${n}<small aria-hidden="true">${mark || (done ? "\u2713" : locked ? "\xB7" : "\u25B6")}</small>`,
        `class="${mark ? "perfect-mark" : n === unlocked && !done ? "current" : ""}" aria-label="${t("stage")} ${n}${mark ? " \xB7 " + t("perfect") : done ? " \xB7 " + t("cleared") : locked ? " \xB7 " + t("locked") : ""}" ${locked ? "disabled" : ""}`
      );
    }).join("")}</div>`;
  }
  function calendar() {
    let [year, m] = month.split("-").map(Number), weekday = new Date(Date.UTC(year, m - 1, 1)).getUTCDay(), days = new Date(Date.UTC(year, m, 0)).getUTCDate(), today = localDay(), { wins, eligible, medals } = monthProgress(state.events, month), { current, best } = streaks(state.events, today), labels = state.settings.lang === "ja" ? ["\u65E5", "\u6708", "\u706B", "\u6C34", "\u6728", "\u91D1", "\u571F"] : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"], monthText = new Intl.DateTimeFormat(state.settings.lang === "ja" ? "ja-JP" : "en", {
      month: "long",
      year: "numeric",
      timeZone: "UTC"
    }).format(/* @__PURE__ */ new Date(month + "-01T00:00:00Z"));
    return `${heading(t("daily"))}<section class="panel daily-panel">
    <b>${t("monthClears")} \xB7 ${wins} / ${eligible}</b>
    ${meter(wins, Math.max(1, eligible), t("monthClears"))}
    <ul class="month-medals">${["bronze", "silver", "gold", "full"].map((key, i) => `<li class="${key}" data-earned="${medals[i]}"><b>${t(key)} ${[7, 15, 25, eligible][i]}</b>
        <small>${t(medals[i] ? "earned" : "pending")}</small></li>`).join("")}</ul>
    <small>${t("streak")} ${current} \xB7 ${t("bestStreak")} ${best}</small>
    ${button("day:" + today, t("today") + (completed(today) ? " \u2713" : " \u203A"), `class="primary" ${today < EPOCH ? "disabled" : ""}`)}
    </section><div class="pager">
    ${button("month:-1", "\u2039", `aria-label="${t("previous")}" ${month <= EPOCH.slice(0, 7) ? "disabled" : ""}`)}
    <b>${monthText}</b>
    ${button("month:1", "\u203A", `aria-label="${t("next")}" ${month >= today.slice(0, 7) ? "disabled" : ""}`)}
    </div><div class="calendar-grid">
    ${labels.map((label) => `<span class="weekday">${label}</span>`).join("")}${"<span></span>".repeat(weekday)}
    ${Array.from({ length: days }, (_, i) => {
      let key = month + "-" + String(i + 1).padStart(2, "0"), win = completed(key), locked = key < EPOCH || key > today, mark = perfectMark(key);
      return button(
        "day:" + key,
        `${i + 1}${win ? `<small aria-hidden="true">${mark || "\u2713"}</small>` : ""}`,
        `class="${mark ? "won perfect-mark" : win ? "won" : ""}" ${key === today ? 'aria-current="date"' : ""} aria-label="${dateLabel(key)}${mark ? " \xB7 " + t("perfect") : win ? " \xB7 " + t("cleared") : key > today ? " \xB7 " + t("future") : ""}" ${locked ? "disabled" : ""}`
      );
    }).join("")}</div>`;
  }
  function settings() {
    let s = state.settings;
    return `${heading(t("settings"))}<section class="panel settings">
    <label>${t("language")}<select name="lang"><option value="ja" ${s.lang === "ja" ? "selected" : ""}>\u65E5\u672C\u8A9E</option><option value="en" ${s.lang === "en" ? "selected" : ""}>English</option></select></label>
    <label>${t("appearance")}<select name="theme">${["system", "light", "dark"].map((key) => `<option value="${key}" ${s.theme === key ? "selected" : ""}>${t(key)}</option>`).join("")}</select></label>
    ${["sound", "vibration"].map((key) => `<label>${t(key)}<input type="checkbox" name="${key}" ${s[key] ? "checked" : ""}></label>`).join("")}
    ${button("learn", t(state.tutorial.step && !state.tutorial.done ? "continueLearn" : "tutorial") + " \u203A")}
    </section><section class="panel note">${`<p>${t("trial")}</p><p>${t("privacy")}</p>`}
    <small>APP-014 \xB7 0.1.0</small></section>`;
  }
  function records() {
    let today = localDay();
    return `${heading(t("records"))}${rankCard()}<dl class="panel stat-list">
    ${[
      [t("highScore"), state.classic.best],
      [t("classicClears"), state.classic.clears],
      [t("classicFinished"), state.classic.finished],
      [t("monthly"), monthProgress(state.events, today.slice(0, 7)).wins],
      ...tiers.map((key, level) => [t(key), `${completed(keyAt(level, STAGES)) ? STAGES : maxStage(level) - 1} / 2,000`])
    ].map(([key, val]) => `<div><dt>${key}</dt><dd>${val}</dd></div>`).join("")}</dl>
    <section class="panel achievements"><h2>${t("achievements")}</h2>
    ${medalProgress(state.events, today).map(([key, value, target], i) => `<div class="achievement">
      <span class="medal" data-earned="${value >= target}" aria-hidden="true">${["\u221E", "\u2726", "\u26A1", "\u25F7", "\u25A6", "\u2469"][i]}</span>
      <div><b>${t(key)}</b><small>${value} / ${target}${value >= target ? " \xB7 " + t("earned") : ""}</small>
      ${meter(Math.min(value, target), target, t(key))}</div></div>`).join("")}</section>
    <section class="panel best-records"><h2>${t("best")}</h2>
    ${[...tiers.map(t), t("daily")].map((label, level) => {
      let fastest = Object.entries(state.best).filter(([key]) => level < 4 ? parseStageKey(key)?.tier === level : state.events[key]?.mode === "daily").sort((a, b) => a[1].activeMs - b[1].activeMs)[0];
      return `<div><b>${label}</b><span>${fastest ? `${Math.round(fastest[1].activeMs / 1e3)} s
        <small>\xB7 ${t("hint")} ${fastest[1].hints} \xB7 ${t("undo")} ${fastest[1].undos}</small>` : "\u2014"}</span></div>`;
    }).join("")}</section>${button("calendar", t("calendar") + " \u203A", 'class="wide records-calendar"')}`;
  }
  function boardMarkup(board, cols) {
    let hinted = highlighted?.pair ?? [], first = selected >= 0 ? selected : board.findIndex(Boolean);
    return `<div class="board-frame${cols === 9 ? " classic-board" : ""}" style="--cols:${cols}"><div class="board" role="group" aria-label="${t("board")}" tabindex="-1">
    ${Array.from({ length: Math.ceil(board.length / cols) * cols }, (_, i) => {
      let value = board[i];
      return value ? `<button type="button" class="tile${hinted.includes(i) ? " hinted" : ""}" data-cell="${i}"
        tabindex="${i === first ? 0 : -1}" aria-pressed="${selected === i}"
        aria-label="${cellLabel(state.settings.lang, Math.floor(i / cols) + 1, i % cols + 1, value)}">${value}</button>` : '<span class="empty-cell" aria-hidden="true"></span>';
    }).join("")}</div></div>`;
  }
  function game() {
    let { board, cols, mode, adds, score, history } = session, remaining = board.filter(Boolean).length, base = mode === "classic" ? 36 : board.length, stuck = !moves(board, cols, !0).length, prompt = session.abandoned ? t("abandonedReason") : message || t(remaining ? stuck ? mode === "classic" && adds ? "addMoves" : "noMoves" : "help" : "clear"), displayBoard = board.length ? board : Array(base).fill(0);
    return `<header class="top">${button("home", "\u2039", `class="icon" aria-label="${t("home")}"`)}<h1 tabindex="-1">${gameTitle(session)}</h1>${button("pause", "\u2161", `class="icon" aria-label="${t("pause")}"`)}</header>
    <section class="game-meter panel">
      <b>${t("remaining")} <strong>${remaining}</strong></b>
      <b class="combo" aria-label="${t("combo")} ${session.run.combo}">${t("combo")} <strong>${session.run.combo}</strong></b>
      ${mode === "classic" ? `<b>${t("score")} <strong>${score}</strong></b>` : meter(base - remaining, base, t("progress"))}
    </section>
    ${boardMarkup(displayBoard, cols)}
    <small id="scroll-note" hidden>${t("scrollBoard")}</small>
    <p id="game-message" class="game-message" role="status">${prompt}</p>
    <div class="controls">
      ${button("undo", `<span aria-hidden="true">\u21B6</span>${t("undo")}`, history.length ? "" : "disabled")}
      ${button("hint", `<span aria-hidden="true">\u2727</span>${t("hint")} <small>${displayHints()}</small>`, work ? 'aria-busy="true"' : "")}
      ${button("restart", `<span aria-hidden="true">\u27F3</span>${t("retry")}`)}
    </div>
    ${mode === "classic" ? button("add", `${t("add")} \xB7 ${adds} / 5`, `class="primary wide" ${adds ? "" : "disabled"}`) : ""}`;
  }
  function resultEmblem(played, cleared, perfect = !1) {
    return cleared ? `<div class="result-emblem victory-emblem" aria-hidden="true">
    <span class="victory-rays"></span><span class="victory-ring"></span>
    <span class="victory-spark s1">\u2726</span><span class="victory-spark s2">\u2727</span><span class="victory-spark s3">\u2726</span>
    <span class="trophy">${perfect ? "\u2726" : "\u{1F3C6}"}</span></div>` : `<div class="result-emblem failure-emblem" aria-hidden="true">
      <div class="failure-tiles">${played.board.filter(Boolean).slice(0, 6).map((n, i) => `<span style="--i:${i}">${n}</span>`).join("")}</div>
      <span class="failure-cross">\xD7</span></div>`;
  }
  function popupShell(title, content) {
    let label = peekBoard ? t("boardPreview") : title;
    return `<div class="game-underlay" ${peekBoard ? "" : "inert"}>${game()}</div>
    <div class="game-popup-backdrop${peekBoard ? " peek" : ""}">
      <section class="game-popup" data-popup role="dialog" aria-modal="${!peekBoard}" aria-label="${label}" tabindex="-1">
        <div class="popup-toolbar"><span aria-hidden="true">${peekBoard ? t("boardPreview") : "\u2014"}</span>
        ${button("peek", t(peekBoard ? "showPopup" : "viewBoard"), 'class="popup-peek"')}</div>
        ${peekBoard ? "" : `<div class="popup-content">${content}</div>`}
      </section>
    </div>`;
  }
  function focusPopup() {
    (root.querySelector("[data-popup] .result-actions .primary") ?? root.querySelector('[data-popup] [data-action="peek"]'))?.focus({ preventScroll: !0 });
  }
  function pauseView() {
    return popupShell(t("pause"), `<section class="panel result-panel pause-panel"><div class="pause-emblem" aria-hidden="true">\u2161</div>
    <h2>${t("pause")}</h2><small>${t("remaining")} ${session.board.filter(Boolean).length}</small></section>
    <div class="result-actions">${button("resume-game", t("resumeGame"), 'class="primary wide"')}
    ${button("restart", t("retry"), 'class="wide"')}${button("home", t("home"), 'class="wide"')}
    ${button("abandon", t("abandon"), 'class="wide abandon-action"')}</div>`);
  }
  function stuckView() {
    return popupShell(t("gameOver"), `<section class="panel result-panel gameover-panel">
    ${resultEmblem(session, !1)}
    <h2>${t("gameOver")}</h2>
    <p>${t(session.abandoned ? "abandonedReason" : "gameOverReason")}</p>
    <small>${t("remaining")} ${session.board.filter(Boolean).length}</small>
    </section><div class="result-actions">
    ${button("retry-stuck", t("retry"), 'class="primary wide"')}
    ${!session.abandoned && session.history.length ? button("undo-stuck", t("undo"), 'class="wide"') : ""}
    ${button("home", t("home"), 'class="wide"')}
    </div>`);
  }
  function tutorial() {
    let progress = replayLesson ?? state.tutorial;
    return `${heading(t("tutorial"))}<section class="panel lesson">
    <b>${progress.step + 1} / 6</b>${meter(progress.step, 6, t("tutorial"))}
    <p>${t("lesson" + progress.step)}</p></section>
    ${boardMarkup(session.board, 6)}<p id="game-message" class="game-message" role="status">${message}</p>
    ${button("skip", t("skip"), 'class="wide"')}`;
  }
  function classicHelp() {
    return popupShell(t("classic"), `<section class="panel"><h2>${t("classic")}</h2>
    <p>${t("classicHelp")}</p>${button("close-classic-help", t("skip"), 'class="primary wide"')}</section>`);
  }
  function resultView() {
    let { session: played, xp, bonus, perfect, first, cleared, achievements, bestUpdated } = result, { mode, key, tier: level, score, activeMs } = played, position = mode === "stage" ? positionOf(played) : 0, after = mode === "stage" && position < STAGES, best = state.best[key], rank = xpRank();
    return popupShell(t(perfect ? "perfect" : cleared ? "clear" : "gameOver"), `<section class="panel result-panel${perfect ? " perfect-result" : cleared ? " clear-result" : " gameover-panel"}">
    ${resultEmblem(played, cleared, perfect)}
    <h2>${t(perfect ? "perfect" : cleared ? "clear" : "gameOver")}</h2>
    ${xp ? `<strong class="reward">+${xp} XP</strong>` : ""}
    ${cleared && !first && mode !== "classic" ? `<small>${t(bestUpdated ? "bestUpdated" : "alreadyCleared")}</small>` : ""}
    ${cleared ? "" : `<p>${t(result.abandoned ? "abandonedReason" : "gameOverReason")}</p>`}
    ${bonus ? `<small>${t("perfectBonus")} +${bonus} XP</small>` : ""}
    <small>${t("peak")} ${played.run.peak}</small>
    ${achievements.length ? `<p class="new-achievements" role="status">\u2726 ${achievements.map(t).join(" \xB7 ")}</p>` : ""}
    ${mode === "classic" ? `<p>${t("score")} ${score} \xB7 ${t("highScore")} ${state.classic.best}</p>` : `<p>${Math.round(activeMs / 1e3)} s \xB7 ${t("best")} ${Math.round(best.activeMs / 1e3)} s</p>
      <small>${t("hint")} ${perfect ? 0 : played.hints} \xB7 ${t("undo")} ${perfect ? 0 : played.undos}</small>`}
    ${mode === "stage" && (first || !after) ? `<p>${t(after ? "unlocked" : "allClear")}</p>` : ""}
    </section><div class="popup-rank"><span>${t("rank")} ${rank.level} \xB7 ${t("rank" + rank.index)}</span><small>${rank.progress} / ${rank.target} XP</small>
    ${meter(rank.progress, rank.target, "XP")}</div><div class="result-actions">
    ${after ? button(`next:${level}:${position + 1}`, t("nextStage") + " \u203A", 'class="primary wide"') : ""}
    ${mode === "stage" ? button("stages", t("stages"), 'class="wide"') : ""}
    ${mode === "daily" ? button("calendar", t("calendar"), 'class="primary wide"') : ""}
    ${mode === "classic" ? button("classic", t(cleared ? "newClassic" : "retry"), 'class="primary wide"') : ""}
    ${button("home", t("home"), 'class="wide"')}</div>`);
  }
  var views = { home, stages, calendar, settings, records, game, tutorial, pause: pauseView, "classic-help": classicHelp, stuck: stuckView, result: resultView };
  function render({ focusCell, focusAction, preserveBoard = !1 } = {}) {
    let scroll = root.querySelector(".board-frame")?.scrollTop ?? 0;
    document.documentElement.lang = state.settings.lang, document.documentElement.dataset.theme = state.settings.theme, document.title = t("title"), root.dataset.screen = screen, document.documentElement.classList.contains("app014-banner-preview") && document.documentElement.classList.toggle("native-ad-visible", !["tutorial", "classic-help"].includes(screen)), root.innerHTML = repository.status === "blocked" ? `${heading(t("title"))}<p role="alert">${t("blocked")}</p>${button("reset", t("reset"), 'class="wide"')}` : views[screen]();
    let underlay = root.querySelector(".game-underlay");
    if (underlay)
      for (let control of underlay.querySelectorAll("button")) control.disabled = !0;
    let frame = root.querySelector(".board-frame");
    if (frame) {
      (focusCell !== void 0 || focusAction || preserveBoard) && (frame.scrollTop = scroll);
      let note = root.querySelector("#scroll-note");
      note && (note.hidden = frame.scrollHeight <= frame.clientHeight + 1);
    }
    if (highlighted && drawPath(highlighted, !0), focusCell !== void 0) {
      let target = root.querySelector(`[data-cell="${focusCell}"]`) ?? root.querySelector('[data-cell][tabindex="0"]') ?? root.querySelector("h1");
      target?.matches(".tile") && setRoving(target), target?.focus({ preventScroll: !0 });
    }
    focusAction && (root.querySelector(`[data-popup] [data-action="${focusAction}"]`) ?? root.querySelector(`[data-action="${focusAction}"]`))?.focus({ preventScroll: !0 });
  }
  function start(mode, key, level, ordinal, reset = !1) {
    if (!state.tutorial.done) {
      initLesson();
      return;
    }
    if (!(mode === "daily" && (key < EPOCH || key > localDay() && !state.sessions[key]))) {
      if (state.sessions[key] && !reset) session = state.sessions[key];
      else {
        let board = mode === "classic" ? classicBoard() : fixedPuzzle(packs, state, mode, key).board, id = mode === "classic" ? "classic-" + (globalThis.crypto?.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now()) : key, old = state.sessions[key];
        session = newSession({ key, mode, board, tier: level, ordinal, id }), mode === "daily" && (session.packVersion = dailyPackVersion(state, key)), reset && old && (session.activeMs = old.activeMs, session.hints = old.hints, session.undos = old.undos), state.sessions[key] = session;
      }
      touch(), observeDay(), save(), session.abandoned ? go("stuck") : stopIfNoMoves() || (mode === "classic" && !state.classicHelpSeen ? go("classic-help") : go("game"));
    }
  }
  function touch() {
    session.touched = Math.max(Date.now(), ...Object.values(state.sessions).map((item) => (item.touched ?? 0) + 1)), state.last = session.key;
  }
  function stage(level, position) {
    if (position >= 1 && position <= maxStage(level)) {
      let key = keyAt(level, position);
      start("stage", key, level, parseStageKey(key).ordinal, needsRetry(state.sessions[key]));
    }
  }
  function daily(key) {
    key >= EPOCH && key <= localDay() && start("daily", key, ...dailyStage(key), needsRetry(state.sessions[key]));
  }
  function initLesson() {
    let progress = replayLesson ?? state.tutorial, board = Array(18).fill(0);
    for (let [i, value] of lessons[progress.step]) board[i] = value;
    if (progress.cleared) for (let i of progress.cleared) board[i] = 0;
    session = newSession({ key: "tutorial", mode: "tutorial", board }), go("tutorial");
  }
  function finishTutorial() {
    if (replayLesson) {
      replayLesson = void 0, go("home");
      return;
    }
    state.tutorial.done = !0, save() && go("home");
  }
  function completeGame(cleared, playEffect = !0, abandoned = !1) {
    tick(!0);
    let today = observeDay(), before = achievementSnapshot(state, today), previousBest = state.best[session.key];
    result = finish(state, session, cleared, today, state.latestDay), result.abandoned = abandoned;
    let firstFixed = cleared && result.first && session.mode !== "classic";
    result.bestUpdated = !!(previousBest && previousBest !== state.best[session.key]);
    let committed = save();
    result.achievements = committed ? newAchievements(before, achievementSnapshot(state, today)) : [], reviewId = void 0, committed && firstFixed && review?.recordSuccess(session.key.replaceAll(":", "-")) && (reviewId = session.key.replaceAll(":", "-")), go("result"), root.querySelector(".new-achievements")?.classList.add("achievement-enter"), cleared ? (chime(state.settings, !0, 0, result.perfect ? "perfect" : "clear"), celebrate(result.perfect), screenImpact(result.perfect ? "perfect" : "clear"), root.querySelector(".result-panel")?.classList.add(result.perfect ? "perfect-impact" : "clear-impact")) : playEffect && playGameOverEffect();
  }
  function playGameOverEffect() {
    root.querySelector(".gameover-panel")?.classList.add("failure-impact"), screenImpact("over"), chime(state.settings, !1, 0, "over");
  }
  function failFixedAttempt(playEffect = !0) {
    tick(!0), save(), go("stuck"), playEffect && playGameOverEffect();
  }
  function stopIfNoMoves(playEffect = !1) {
    if (session.mode === "tutorial" || !session.board.some(Boolean) || moves(session.board, session.cols, !0).length) return !1;
    if (session.mode === "classic") {
      if (session.adds) return !1;
      completeGame(!1, playEffect);
    } else
      failFixedAttempt(playEffect);
    return !0;
  }
  function handleCell(index) {
    if (!session.board[index] || modal) return;
    stopHint(), message = "";
    let previous = selected;
    if (previous < 0 || previous === index) {
      selected = previous === index ? -1 : index, playCue(selected < 0 ? "cross" : "keep", state.settings), render({ focusCell: index });
      return;
    }
    let path = route(session.board, session.cols, previous, index);
    if (!path) {
      breakCombo(session), screen === "game" && (tick(), save()), selected = index, render({ focusCell: index }), show(t("miss")), playCue("cross", state.settings);
      for (let i of [previous, index]) root.querySelector(`[data-cell="${i}"]`)?.classList.add("miss-impact");
      root.querySelector(".board-frame")?.classList.add("board-miss");
      return;
    }
    let geometry = points([previous, index], path), ghosts = captureMatch([previous, index]);
    erase(session, previous, index), selected = -1;
    let combo = session.run.combo, remaining = session.board.filter(Boolean).length;
    if (screen === "tutorial") {
      let progress = replayLesson ?? state.tutorial;
      if (!remaining) {
        if (progress.cleared = [], progress.step === lessons.length - 1) {
          finishTutorial(), feedback.notify(t("tutorialDone")), celebrate(), playCue("clear", state.settings);
          return;
        }
        progress.step++, replayLesson || save(), initLesson(), playCue("match", state.settings);
        return;
      }
      (progress.cleared ??= []).push(previous, index);
    } else {
      if (tick(), !remaining) return completeGame(!0);
      if (stopIfNoMoves(!0)) return;
    }
    replayLesson || save();
    let stuck = !moves(session.board, session.cols, !0).length;
    message = t(stuck ? session.adds ? "addMoves" : "noMoves" : remaining === 2 ? "lastTwo" : remaining === session.board.length / 2 ? "halfway" : "match"), screen === "game" && (combo === 3 || combo === 5 || combo >= 10) && (message = `\u2726 ${t("combo")} \xD7${combo} \xB7 ${message}`), render({ focusCell: index }), show(message), drawPath({ geometry }, !1), matchBurst(ghosts, combo), chime(state.settings, !1, combo);
  }
  function hint() {
    if (work) {
      stopHint(), show(t("help")), render({ focusAction: "hint" });
      return;
    }
    if (stopHint(), observeDay(), !hintsLeft(state.hints, monetization?.status().owned)) {
      rewardHint();
      return;
    }
    let generation = sequence, target = session, { board, cols, mode, key } = session, proof = mode === "classic" ? [] : fixedPuzzle(packs, state, mode, key).proof;
    show(t("thinking"));
    let launchDay = state.hints.day, worker, receive = (response) => {
      if (generation !== sequence || session !== target || screen !== "game") return;
      stopHint(), observeDay();
      let { status, pair } = response;
      if (message = "", launchDay !== state.hints.day) {
        render({ focusAction: "hint" });
        return;
      }
      if (!pair) {
        render({ focusAction: "hint" }), show(t(status === "dead" ? "dead" : status === "no-moves" ? session.adds ? "addMoves" : "noMoves" : "hintError"));
        return;
      }
      let [a, b] = pair, path = route(board, cols, a, b);
      if (!path) {
        show(t("hintError"));
        return;
      }
      let kind = board[a] === board[b] ? "same" : "sum", summary = status === "solved" ? t("solved") : status === "limit" ? t("limit") : "";
      message = `${board[a]} ${kind === "same" ? "=" : "+"} ${board[b]} \xB7 ${t(kind)} \xB7 ${t(path)}${summary ? " \xB7 " + summary : ""}`, highlighted = { pair, path }, selected = -1, monetization?.status().owned || state.hints.used++, useHint(session, a, b), save(), render({ focusAction: "hint" }), root.querySelector(`[data-cell="${a}"]`)?.scrollIntoView({ block: "nearest" }), show(message);
    };
    try {
      worker = new Worker("./app014-hint.js?v=18"), work = { worker, timer: setTimeout(() => {
        let [pair] = moves(board, cols, !0);
        receive({ status: pair ? "limit" : "no-moves", pair });
      }, 1e3) }, worker.onmessage = (event) => receive(event.data), worker.onerror = () => receive({ status: "error" }), worker.postMessage({ board, cols, proof, classic: mode === "classic" }), root.querySelector('[data-action="hint"]')?.setAttribute("aria-busy", "true");
    } catch {
      receive({ status: "error" });
    }
  }
  function points(pair, path) {
    let [a, b] = [...pair].sort((x, y) => x - y), board = root.querySelector(".board");
    if (!board) return null;
    let box = board.getBoundingClientRect(), point = (i) => {
      let tile = board.children[i].getBoundingClientRect();
      return [tile.left + tile.width / 2 - box.left, tile.top + tile.height / 2 - box.top];
    }, from = point(a), to = point(b);
    if (path !== "reading") return [`M ${from.join(" ")} L ${to.join(" ")}`, to];
    let cols = session.cols, line = `M ${from.join(" ")}`;
    for (let end = a + cols - a % cols - 1; end < b; end += cols)
      line += ` L ${box.width} ${point(end)[1]} M 0 ${point(end + 1)[1]}`;
    return [line + ` L ${to.join(" ")}`, to];
  }
  function captureMatch(indices) {
    return indices.flatMap((index) => {
      let tile = root.querySelector(`[data-cell="${index}"]`);
      if (!tile) return [];
      let r = tile.getBoundingClientRect(), frame = tile.closest(".board-frame").getBoundingClientRect();
      return r.top < frame.top || r.bottom > frame.bottom ? [] : [{ x: r.left, y: r.top, w: r.width, h: r.height, value: session.board[index] }];
    });
  }
  function matchBurst(ghosts, combo) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let overlay = document.createElement("div");
    overlay.className = "match-burst", overlay.setAttribute("aria-hidden", "true");
    for (let [i, g] of ghosts.entries()) {
      let tile = document.createElement("span");
      tile.className = "match-ghost", tile.style.cssText = `left:${g.x}px;top:${g.y}px;width:${g.w}px;height:${g.h}px;font-size:${Math.min(32, g.w * 0.51)}px;--tilt:${i ? 9 : -9}deg`, tile.textContent = g.value, overlay.append(tile);
    }
    root.append(overlay);
    let milestone = combo === 3 || combo === 5 || combo >= 10 && combo % 5 === 0;
    root.querySelector(".board-frame")?.classList.add(milestone ? "board-combo-impact" : "board-match-impact"), milestone && (screenImpact("combo"), root.querySelector(".combo")?.classList.add("combo-pop"), root.querySelector("#game-message")?.classList.add("combo-callout")), setTimeout(() => overlay.remove(), 390);
  }
  function drawPath(effect, persistent) {
    let board = root.querySelector(".board"), geometry = effect.geometry ?? points(effect.pair, effect.path);
    if (!board || !geometry) return;
    let [line, [x, y]] = geometry, svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("class", persistent ? "pair-line" : "pair-line flash"), svg.setAttribute("aria-hidden", "true"), svg.innerHTML = `<path d="${line}"></path>${persistent ? "" : Array.from({ length: Math.min(9 + session.run.combo, 20) }, (_, i) => `<circle cx="${x}" cy="${y}" r="${2 + i % 3}" style="--dx:${Math.cos(i * 2.4) * (20 + i * 3)}px;--dy:${Math.sin(i * 2.4) * (20 + i * 3)}px"></circle>`).join("")}`, board.append(svg), persistent || setTimeout(() => svg.remove(), 450);
  }
  function screenImpact(kind) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.querySelector(".screen-impact")?.remove();
    let layer = document.createElement("div");
    layer.className = "screen-impact impact-" + kind, layer.setAttribute("aria-hidden", "true"), layer.innerHTML = "<i></i><i></i>", root.append(layer);
    let board = root.querySelector(".game-underlay");
    board?.classList.add(kind === "over" ? "screen-failure-recoil" : "screen-success-recoil"), setTimeout(() => {
      layer.remove(), board?.classList.remove("screen-failure-recoil", "screen-success-recoil");
    }, 1050);
  }
  function celebrate(perfect = !1) {
    let overlay = document.createElement("div");
    overlay.className = perfect ? "confetti perfect-confetti" : "confetti", overlay.setAttribute("aria-hidden", "true");
    for (let i = 0; i < (perfect ? 52 : 40); i++) {
      let piece = document.createElement("i");
      piece.style.cssText = `--x:${i * 37 % 100}%;--delay:${i % 7 * 45}ms;--h:${(perfect ? [32, 43, 51, 57] : [43, 167, 232, 278])[i % 4]};--drift:${(i % 2 ? 1 : -1) * (20 + i % 7 * 9)}px`, overlay.append(piece);
    }
    root.append(overlay), setTimeout(() => overlay.remove(), 1800);
  }
  function setRoving(tile) {
    root.querySelector('.tile[tabindex="0"]')?.setAttribute("tabindex", "-1"), tile.tabIndex = 0;
  }
  root.addEventListener("keydown", (event) => {
    if (modal || adBusy || nativeBusy || reviewBusy) return;
    if (popupScreens.has(screen)) {
      if (event.key === "Escape" && (event.preventDefault(), action(screen === "pause" ? "resume-game" : "peek")), event.key === "Tab") {
        let nodes = [...root.querySelectorAll("[data-popup] button:not(:disabled)")];
        nodes.length && (event.shiftKey ? document.activeElement === nodes[0] : document.activeElement === nodes.at(-1)) && (event.preventDefault(), (event.shiftKey ? nodes.at(-1) : nodes[0]).focus());
      }
      return;
    }
    let cell = event.target.closest("[data-cell]");
    if (!cell) return;
    let { cols, board } = session, index = Number(cell.dataset.cell), step = { ArrowUp: -cols, ArrowDown: cols, ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (event.key === "Escape") {
      stopHint(), selected = -1, render({ focusCell: index });
      return;
    }
    if (step) {
      event.preventDefault();
      for (let next = index + step; next >= 0 && next < board.length; next += step) {
        let target = root.querySelector(`[data-cell="${next}"]`);
        if (target) {
          setRoving(target), target.focus();
          break;
        }
      }
    }
  });
  async function confirmation(title, text, danger = !0) {
    if (modal) return !1;
    modal = !0, syncAdClock(), tick(!0);
    try {
      return await feedback.confirmAction({
        title: t(title),
        message: t(text),
        acceptLabel: t(title),
        cancelLabel: t("cancel"),
        danger
      });
    } finally {
      modal = !1, syncAdClock(), screen === "game" && !document.hidden && (clock = performance.now());
    }
  }
  async function action(command) {
    let [name, value, extra] = command.split(":");
    if (!(nativeBusy || reviewBusy || consentPrompt || adBusy) && (name === "home" && screen === "tutorial" && (replayLesson = void 0), !(repository.status === "blocked" && name !== "reset"))) {
      if (isResultAdExit(screen, command) && syncAdClock() && monetization?.status().adsReady && safeScreen(screen)) {
        let targetScreen = screen, targetSession = session;
        if (await resultAd(targetScreen, targetSession), screen !== targetScreen || session !== targetSession) return;
      }
      switch (name) {
        case "home":
          (screen === "game" || screen === "pause") && (tick(), save()), go("home");
          break;
        case "pause":
          screen === "game" && (tick(!0), save(), go("pause"));
          break;
        case "abandon":
          if (screen !== "pause" || peekBoard) break;
          await confirmation("abandon", "abandonQuestion") && (session.mode === "classic" ? completeGame(!1, !0, !0) : (session.abandoned = !0, failFixedAttempt()));
          break;
        case "resume-game":
          screen === "pause" && go("game", { preserveBoard: !0 });
          break;
        case "peek":
          popupScreens.has(screen) && (peekBoard = !peekBoard, render({ preserveBoard: !0, focusAction: "peek" }));
          break;
        case "settings":
        case "records":
          go(name);
          break;
        case "calendar":
          month = localDay().slice(0, 7), go(name);
          break;
        case "stages":
          page = Math.floor((maxStage(tier) - 1) / 24), go(name);
          break;
        case "tier":
          tier = Number(value), page = Math.floor((maxStage(tier) - 1) / 24), render({ focusAction: command });
          break;
        case "page":
          page += Number(value), render({ focusAction: command });
          break;
        case "month": {
          let date = /* @__PURE__ */ new Date(month + "-01T00:00:00Z");
          date.setUTCMonth(date.getUTCMonth() + Number(value)), month = date.toISOString().slice(0, 7), render({ focusAction: command });
          break;
        }
        case "continue": {
          let saved = state.sessions[state.last];
          saved ? start(saved.mode, saved.key, saved.tier, saved.ordinal, needsRetry(saved)) : stage(0, maxStage(0));
          break;
        }
        case "stage":
          stage(tier, Number(value));
          break;
        case "next":
          tier = Number(value), stage(tier, Number(extra));
          break;
        case "today":
          daily(localDay());
          break;
        case "day":
          daily(value);
          break;
        case "classic":
          start("classic", "classic");
          break;
        case "close-classic-help":
          if (screen !== "classic-help") break;
          state.classicHelpSeen = !0, save() && go("game", { preserveBoard: !0 });
          break;
        case "purchase":
        case "restore":
        case "consent":
          settingsOperation(name);
          break;
        case "learn":
          state.tutorial.done && (replayLesson = { step: 0 }), initLesson();
          break;
        case "skip":
          finishTutorial();
          break;
        case "hint":
          hint();
          break;
        case "undo":
        case "add":
          if (stopHint(), selected = -1, message = "", tick(), name === "undo") undo(session);
          else if (append(session) && stopIfNoMoves(!0)) break;
          save(), render({ focusAction: name });
          break;
        case "retry-stuck":
          screen === "stuck" && start(session.mode, session.key, session.tier, session.ordinal, !0);
          break;
        case "undo-stuck":
          screen === "stuck" && !session.abandoned && undo(session) && (save(), stopIfNoMoves() || go("game", { preserveBoard: !0 }));
          break;
        case "restart":
          stopHint(), await confirmation("retry", "restartQuestion") ? start(session.mode, session.key, session.tier, session.ordinal, !0) : screen === "pause" ? focusPopup() : show(t("help"));
          break;
        case "reset":
          if (await confirmation("reset", "blocked"))
            try {
              repository.reset(), go("home");
            } catch {
              feedback.notify(t("saveError"), { durationMs: 0 });
            }
          break;
      }
    }
  }
  root.addEventListener("click", (event) => {
    let target = event.target.closest("button");
    !target || modal || nativeBusy || reviewBusy || adBusy || popupScreens.has(screen) && !target.closest("[data-popup]") || (target.dataset.cell !== void 0 ? handleCell(Number(target.dataset.cell)) : target.dataset.action && action(target.dataset.action));
  });
  root.addEventListener("change", (event) => {
    let { name, value, checked, type } = event.target;
    Object.hasOwn(state.settings, name) && (state.settings[name] = type === "checkbox" ? checked : value, name === "sound" && !checked && stopSound(), save(), render(), root.querySelector(`[name="${name}"]`)?.focus());
  });
  document.querySelector("#retry-save").addEventListener("click", () => {
    save(), failedSave || (document.querySelector("#toast").hidden = !0);
  });
  document.addEventListener("visibilitychange", () => {
    if (syncAdClock(), document.hidden && (stopSound(), reviewId = void 0), syncBanner(), !document.hidden && screen === "home" && stableHome(++homeVisit), !(!session || screen !== "game"))
      if (document.hidden)
        tick(!0), save();
      else {
        modal || (clock = performance.now());
        let day = state.hints.day;
        observeDay(), state.hints.day !== day && (root.querySelector('[data-action="hint"] small').textContent = displayHints(), save());
      }
  });
  window.addEventListener("pagehide", () => {
    pageInactive = !0, syncAdClock(), stopSound(), screen === "game" && (tick(!0), save());
  });
  window.addEventListener("pageshow", (event) => {
    pageInactive = !1, syncAdClock(), event.persisted && screen === "game" && !modal && (clock = performance.now());
  });
  window.addEventListener("resize", () => {
    let frame = root.querySelector(".board-frame"), note = root.querySelector("#scroll-note");
    frame && note && (note.hidden = frame.scrollHeight <= frame.clientHeight + 1), highlighted && (frame?.querySelector(".pair-line")?.remove(), drawPath(highlighted, !0));
  });
  async function boot() {
    try {
      packs = await loadPacks(), repository = openStore(localStorage, packs), state = repository.state;
    } catch {
      root.textContent = t("loadError");
      return;
    }
    if (location.protocol !== "capacitor:" && new URLSearchParams(location.search).get("banner") !== "0" && !globalThis.Capacitor?.isNativePlatform?.()) {
      document.documentElement.classList.add("native-ad-visible", "app014-banner-preview");
      let banner = document.createElement("aside");
      banner.id = "app014-banner-preview", banner.setAttribute("aria-hidden", "true"), banner.textContent = "\u5E83\u544A\u8868\u793A\u30B9\u30DA\u30FC\u30B9 / Banner preview", document.body.append(banner);
    }
    go("home"), repository.status === "recovered" && feedback.notify(t("recovered")), "serviceWorker" in navigator && navigator.serviceWorker.register("./app014-sw.js").catch(() => {
    });
  }
  function safeScreen(expected) {
    return screen === expected && !document.hidden && !modal && !peekBoard && !failedSave;
  }
  function syncBanner() {
    if (!monetization) return;
    let next = !["tutorial", "classic-help"].includes(screen) && monetization.status().adsReady && !monetization.status().owned;
    next !== bannerIntent && (bannerIntent = next, next || document.documentElement.classList.remove("native-ad-visible"), bannerTask = bannerTask.then(() => {
      if (next === bannerIntent)
        return monetization.setBanner(next, () => bannerIntent);
    }).catch(() => {
      bannerIntent = !1, document.documentElement.classList.remove("native-ad-visible");
    }));
  }
  function stableHome(visit) {
    monetization && requestAnimationFrame(() => requestAnimationFrame(async () => {
      if (visit !== homeVisit || !safeScreen("home") || nativeBusy || reviewBusy || consentPrompt) return;
      if (nativeInitializing || adBusy) {
        reviewId = void 0;
        return;
      }
      let id = reviewId;
      if (reviewId = void 0, !nativeStarted || monetization.status().consentFailure) {
        nativeInitializing = !0, syncAdClock();
        try {
          nativeStarted ? await monetization.retryConsent() : (nativeStarted = !0, await monetization.initialize());
        } catch {
        } finally {
          nativeInitializing = !1, syncAdClock(), syncBanner();
        }
        return;
      }
      if (syncBanner(), monetization.preloadInterstitial().catch(() => {
      }), id) {
        reviewBusy = !0, syncAdClock();
        try {
          await review.requestAfterSuccess(id);
        } finally {
          reviewBusy = !1, syncAdClock();
        }
      }
    }));
  }
  function syncAdClock() {
    return adClock?.sample(!document.hidden && !pageInactive && !nativeBusy && !reviewBusy && !nativeInitializing && !consentPrompt && !adBusy && !modal && repository?.status === "ok" && !monetization?.status().owned) ?? !1;
  }
  async function resultAd(targetScreen, targetSession) {
    adBusy = !0, syncAdClock();
    let shown = !1;
    try {
      await monetization.showInterstitial({ readyOnly: !0, canPresent: () => session === targetSession && safeScreen(targetScreen) && !nativeBusy && !reviewBusy && !consentPrompt, onShown() {
        shown || (shown = !0, stopSound(), reviewId = void 0, adClock?.markShown());
      } });
    } catch {
    } finally {
      adBusy = !1, syncAdClock(), shown || monetization.preloadInterstitial().catch(() => {
      });
    }
  }
  function displayHints() {
    let remaining = hintsLeft(state.hints, monetization?.status().owned);
    return Number.isFinite(remaining) ? remaining : "\u221E";
  }
  async function rewardHint() {
    let target = session, day = state.hints.day;
    if (adBusy || !safeScreen("game") || !monetization?.status().adsReady || (state.hints.earned ?? 0) >= 4 || day !== localDay()) {
      show(t("exhausted"));
      return;
    }
    if (!(!await confirmation("rewardHint", "rewardQuestion", !1) || !safeScreen("game") || target !== session || day !== localDay())) {
      nativeBusy = !0, syncAdClock();
      try {
        let earned = !1;
        await monetization.reward(() => {
          earned = day === localDay();
        }) && earned && target === session && screen === "game" && day === localDay() && grantHint(state.hints, day, monetization.status().owned) && (save() || state.hints.earned--, render({ focusAction: "hint" }));
      } catch {
        show(t("operationUnavailable"));
      } finally {
        nativeBusy = !1, syncAdClock();
      }
    }
  }
  async function settingsOperation(name) {
    if (!(!monetization || adBusy || !safeScreen("settings")) && !(name === "purchase" && !await confirmation("removeAds", "purchaseQuestion", !1)) && !(!safeScreen("settings") || nativeBusy)) {
      nativeBusy = !0, syncAdClock(), reviewId = void 0;
      try {
        await monetization[{ purchase: "buyRemoveAds", restore: "restore", consent: "privacyOptions" }[name]]();
      } catch {
        feedback.notify(t("operationUnavailable"));
      } finally {
        nativeBusy = !1, syncAdClock(), syncBanner(), screen === "settings" && render({ focusAction: name });
      }
    }
  }
  boot();
})();
