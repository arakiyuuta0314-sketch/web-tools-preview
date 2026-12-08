(() => {
  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\rules.mjs
  function route(board, cols, a, b) {
    if (!Number.isInteger(a) || !Number.isInteger(b) || a === b || !(board[a] >= 1 && board[a] <= 9) || !(board[b] >= 1 && board[b] <= 9)) return null;
    if (board[a] !== board[b] && board[a] + board[b] !== 10) return null;
    if (a > b) [a, b] = [b, a];
    const dy = Math.floor(b / cols) - Math.floor(a / cols);
    const dx = b % cols - a % cols;
    const step = dy === 0 ? 1 : dx === 0 || Math.abs(dx) === dy ? cols + Math.sign(dx) : 0;
    if (step && open(board, a, b, step)) return dy === 0 ? "row" : dx === 0 ? "column" : "diagonal";
    return open(board, a, b, 1) ? "reading" : null;
  }
  function open(board, a, b, step) {
    for (let i = a + step; i < b; i += step) if (board[i]) return false;
    return true;
  }
  function moves(board, cols, firstOnly = false) {
    const pairs = [];
    const directions = [[0, 1], [1, -1], [1, 0], [1, 1]];
    let previous = -1;
    for (let i = 0; i < board.length; i++) {
      const value = board[i];
      if (!value) continue;
      if (previous >= 0 && Math.floor(i / cols) !== Math.floor(previous / cols) && (board[previous] === value || board[previous] + value === 10) && !route(board, cols, previous, i)?.match(/^(column|diagonal)$/)) {
        pairs.push([previous, i]);
        if (firstOnly) return pairs;
      }
      previous = i;
      for (const [dy, dx] of directions) {
        let col = i % cols + dx;
        for (let j = i + dy * cols + dx; col >= 0 && col < cols && j < board.length; j += dy * cols + dx, col += dx) {
          if (!board[j]) continue;
          if (board[j] === value || board[j] + value === 10) {
            pairs.push([i, j]);
            if (firstOnly) return pairs;
          }
          break;
        }
      }
    }
    return pairs;
  }
  function solve(board, cols, { limit = 12e3, deadline = Infinity, proof = [] } = {}) {
    const work = board.slice();
    const dead = /* @__PURE__ */ new Set();
    let nodes = 0;
    const priority = new Map(proof.map(([a, b], i) => [a * work.length + b, i]));
    function search(remaining) {
      if (!remaining) return [];
      if (++nodes > limit || performance.now() >= deadline) return void 0;
      const key = work.join("");
      if (dead.has(key)) return null;
      const options = moves(work, cols);
      options.sort(([a, b], [c, d]) => (priority.get(a * work.length + b) ?? Infinity) - (priority.get(c * work.length + d) ?? Infinity));
      for (const [a, b] of options) {
        const x = work[a], y = work[b];
        work[a] = work[b] = 0;
        const result2 = search(remaining - 2);
        work[a] = x;
        work[b] = y;
        if (result2 === void 0) return void 0;
        if (result2) return [[a, b], ...result2];
      }
      dead.add(key);
      return null;
    }
    const result = search(work.filter(Boolean).length);
    return { status: result === void 0 ? "limit" : result ? "solved" : "dead", pair: result?.[0], nodes };
  }

  // app014-source:C:\Users\User\source\repos\number-match-puzzle-ios\src\app014\hint-worker.mjs
  self.onmessage = ({ data: { board, cols, proof, classic } }) => {
    if (classic) {
      const [pair] = moves(board, cols, true);
      self.postMessage({ status: pair ? "legal" : "no-moves", pair });
      return;
    }
    const [fallback] = moves(board, cols, true);
    if (!fallback) {
      self.postMessage({ status: "no-moves" });
      return;
    }
    const result = solve(board, cols, { proof, deadline: performance.now() + 750 });
    self.postMessage(result.status === "limit" ? { ...result, pair: fallback } : result);
  };
})();
