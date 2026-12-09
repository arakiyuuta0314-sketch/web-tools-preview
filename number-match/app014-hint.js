(() => {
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
  function solve(board, cols, { limit = 12e3, deadline = 1 / 0, proof = [] } = {}) {
    let work = board.slice(), dead = /* @__PURE__ */ new Set(), nodes = 0, priority = new Map(proof.map(([a, b], i) => [a * work.length + b, i]));
    function search(remaining) {
      if (!remaining) return [];
      if (++nodes > limit || performance.now() >= deadline) return;
      let key = work.join("");
      if (dead.has(key)) return null;
      let options = moves(work, cols);
      options.sort(([a, b], [c, d]) => (priority.get(a * work.length + b) ?? 1 / 0) - (priority.get(c * work.length + d) ?? 1 / 0));
      for (let [a, b] of options) {
        let x = work[a], y = work[b];
        work[a] = work[b] = 0;
        let result2 = search(remaining - 2);
        if (work[a] = x, work[b] = y, result2 === void 0) return;
        if (result2) return [[a, b], ...result2];
      }
      return dead.add(key), null;
    }
    let result = search(work.filter(Boolean).length);
    return { status: result === void 0 ? "limit" : result ? "solved" : "dead", pair: result?.[0], nodes };
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\hint-worker.mjs
  self.onmessage = ({ data: { board, cols, proof, classic } }) => {
    if (classic) {
      let [pair] = moves(board, cols, !0);
      self.postMessage({ status: pair ? "legal" : "no-moves", pair });
      return;
    }
    let [fallback] = moves(board, cols, !0);
    if (!fallback) {
      self.postMessage({ status: "no-moves" });
      return;
    }
    let result = solve(board, cols, { proof, deadline: performance.now() + 750 });
    self.postMessage(result.status === "limit" ? { ...result, pair: fallback } : result);
  };
})();
