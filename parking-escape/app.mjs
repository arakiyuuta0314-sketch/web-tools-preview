import {
  createState,
  legalMoves,
  applyMove,
  isWon,
  occupancy,
  solve,
} from "./engine.mjs?_previewAsset=10";
const $ = (s) => document.querySelector(s),
  screen = $("#screen"),
  sheet = $("#sheet"),
  version = $("[data-preview-version]"),
  key = "exitgarage-preview-v1";
const esc = (s) =>
  String(s ?? "").replace(
    /[&<>"']/g,
    (x) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        x
      ],
  );
const btn = (a, t, cls = "") =>
  '<button class="' + cls + '" data-act="' + a + '">' + t + "</button>";
let cat;
try {
  const r = await fetch("./catalog.json?_previewAsset=10");
  if (!r.ok) throw Error();
  cat = await r.json();
  if (!cat.tutorial || !Array.isArray(cat.levels)) throw Error();
} catch {
  screen.innerHTML =
    '<section class="home"><h1>読み込めませんでした</h1><button id="reload">もう一度読み込む</button></section>';
  $("#reload").onclick = () => location.reload();
  throw Error("catalog unavailable");
}
const levels = cat.levels,
  all = [cat.tutorial, ...levels],
  get = (id) => all.find((x) => String(x.id) === String(id)),
  tier = { easy: "やさしい", normal: "ふつう", hard: "むずかしい" };
let db = { runs: {}, wins: {}, last: null };
try {
  const v = JSON.parse(localStorage.getItem(key));
  if (
    v?.runs &&
    typeof v.runs === "object" &&
    v?.wins &&
    typeof v.wins === "object"
  )
    db = v;
} catch {}
const save = () => {
  try {
    localStorage.setItem(key, JSON.stringify(db));
  } catch {}
};
let L,
  S,
  H = [],
  mode = "home",
  msg = "",
  guide = null,
  drag = null,
  lock = false,
  exitTimer = null,
  exitStampTimer = null;
function show(title, body, buttons) {
  sheet.classList.toggle("success", title === "脱出成功！");
  sheet.innerHTML =
    '<h2 id="sheet-title">' +
    title +
    "</h2><p>" +
    body +
    '</p><div class="row">' +
    buttons +
    "</div>";
  if (!sheet.open) sheet.showModal();
}
function stopped(l) {
  let s = createState(l),
    h = [];
  for (const m of Array.isArray(db.runs[l.id]) ? db.runs[l.id] : []) {
    if (isWon(l, s)) break;
    const n = applyMove(l, s, m);
    if (!n) break;
    s = n;
    h.push(m);
  }
  return { s, h };
}
function resumeLevel() {
  const l = get(db.last);
  return l && l !== cat.tutorial && !isWon(l, stopped(l).s) ? l : null;
}

const themes = {
  easy: ["1F", "ショッピングモール"],
  normal: ["B1", "地下ガレージ"],
  hard: ["RF", "夜の屋上"],
  tutorial: ["P", "練習"],
};
const rating = (l, count = db.wins[l.id]) =>
  count == null ? 0 : count <= l.minMoves ? 3 : count <= l.minMoves + 2 ? 2 : 1;
const stars = (n) =>
  '<span class="stars" aria-label="星' +
  n +
  '個">' +
  [1, 2, 3]
    .map((i) => '<i class="' + (i <= n ? "on" : "") + '">★</i>')
    .join("") +
  "</span>";
const total = (ls) => ls.reduce((a, l) => a + rating(l), 0);
const pageSize = 6,
  selectedPage = { easy: 0, normal: 0, hard: 0 };
let selectedTier = "easy",
  audio;
function progressBars() {
  return Object.keys(tier).map(d => {
    const ls = levels.filter(l => l.difficulty === d);
    return Array.from({length: 6}, (_, i) => {
      const part = ls.slice(Math.floor(i*ls.length/6), Math.floor((i+1)*ls.length/6));
      if (!part.length) return '<i></i>';
      const perfect = part.filter(l => rating(l) === 3).length / part.length * 100;
      const cleared = part.filter(l => rating(l) > 0).length / part.length * 100;
      return '<i style="background:linear-gradient(to right,#ffca35 0% '+perfect+'%,#5adfff '+perfect+'% '+cleared+'%,#33506e '+cleared+'% 100%)"></i>';
    }).join("");
  }).join("");
}
const clips = {};
function unlock() {
  if (db.sound === false || !window.AudioContext) return;
  try {
    if (!audio) {
      audio = new AudioContext();
      for (const id of ["snap", "win"])
        fetch(id === "snap" ? "./snap.mp3?_previewAsset=10" : "./win.mp3?_previewAsset=10")
          .then((r) => r.arrayBuffer())
          .then((b) => audio.decodeAudioData(b))
          .then((c) => (clips[id] = c))
          .catch(() => {});
    }
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch {}
}
document.addEventListener("pointerdown", unlock, { passive: true });
function feedback(id) {
  if (db.haptic !== false) navigator.vibrate?.(id === "win" ? [24, 50, 30] : 9);
  if (db.sound !== false && clips[id]) {
    const node = audio.createBufferSource();
    node.buffer = clips[id];
    node.connect(audio.destination);
    node.start();
  }
}
function settings() {
  show(
    "設定",
    ["sound", "haptic"]
      .map((k) =>
        btn(
          k,
          (k === "sound" ? "効果音" : "振動") +
            "　" +
            (db[k] === false ? "オフ" : "オン"),
          "toggle",
        ),
      )
      .join("") + "<small>振動は対応端末でのみ動作します。</small>",
    btn("close", "閉じる", "primary"),
  );
}
function home() {
  mode = "home";
  version.hidden = false;
  screen.className = "landing";
  const last = resumeLevel(),
    done = levels.filter((l) => rating(l)).length;
  screen.innerHTML = `<section class="home">
 <header class="brand"><span>EXIT GARAGE</span><h1>出口<span>ガレージ</span></h1></header>
 <div class="hero"></div>
 <div class="dash"><div class="report"><span>クリア <b>${done}</b> / ${levels.length}</span><span>★ <b>${total(levels)}</b> / ${levels.length*3}</span></div>
 <div class="progress" role="img" aria-label="全体の進み具合">${progressBars()}</div>
 ${btn("start", last ? "つづきから<small>" + esc(last.title) + "・" + stopped(last).h.length + "手</small>" : done === levels.length ? "もう一度遊ぶ" : "遊ぶ", "primary")}
 ${btn("list", "駐車場を選ぶ", "secondary")}
 <div class="row">${btn("tutorial", "練習") + btn("help", "遊び方") + btn("settings", "設定")}</div></div></section>`;
}
function list() {
  mode = "list";
  version.hidden = false;
  screen.className = selectedTier;
  const ls = levels.filter((l) => l.difficulty === selectedTier),
    pageCount = Math.max(1, Math.ceil(ls.length/pageSize)),
    page = selectedPage[selectedTier] = Math.max(0, Math.min(pageCount-1, selectedPage[selectedTier])),
    first = page*pageSize,
    shown = ls.slice(first, first+pageSize);
  const range = n => String(n*pageSize+1).padStart(2,"0") + "–" + String(Math.min((n+1)*pageSize,ls.length)).padStart(2,"0");
  screen.innerHTML = `<section class="menu ${pageCount > 1 ? "has-pages" : ""}">
 ${btn("home", "‹ ホーム", "back")}<h2>駐車場を選ぶ</h2>
 <div class="tier-tabs">${Object.keys(tier)
   .map(
     (d) =>
       '<button data-act="tier:' +
       d +
       '" aria-pressed="' +
       (d === selectedTier) +
       '">' +
       tier[d] +
       "</button>",
   )
   .join("")}</div>
 <div class="report"><span>${themes[selectedTier].join("　")}</span><span>★ ${total(ls)} / ${ls.length*3}</span></div>
 <div class="stages">${shown.map((l) => btn("level:" + l.id, "<b>" + esc(l.title.replace(tier[selectedTier], "").trim()) + "</b>" + stars(rating(l)) + "<small>最短 " + l.minMoves + "手" + (rating(l) ? "　ベスト " + db.wins[l.id] + "手" : "") + "</small>")).join("")}</div>
 <div class="pagebar" ${pageCount <= 1 ? 'hidden' : ''}><button data-act="page:prev" ${page === 0 ? "disabled" : ""} aria-label="前の6面">‹ 前へ</button><select id="stage-page" aria-label="駐車場の範囲を選ぶ">${Array.from({length:pageCount},(_,i)=>'<option value="'+i+'" '+(i===page?"selected":"")+'>'+range(i)+' / '+ls.length+'</option>').join("")}</select><button data-act="page:next" ${page === pageCount-1 ? "disabled" : ""} aria-label="次の6面">次へ ›</button></div>
 <div class="summary">最短クリア　${levels.filter((l) => rating(l) === 3).length} / ${levels.length}面　・　達成率 ${Math.floor((levels.filter((l) => rating(l)).length / Math.max(1,levels.length)) * 100)}%</div></section>`;
}
function start(l, fresh = false) {
  if (!l) return;
  L = l;
  if (l !== cat.tutorial) {
    selectedTier=l.difficulty;
    selectedPage[selectedTier]=Math.floor(levels.filter(x=>x.difficulty===selectedTier).indexOf(l)/pageSize);
  }
  mode = "play";
  version.hidden = true;
  lock = false;
  drag = null;
  const r = fresh ? { s: createState(l), h: [] } : stopped(l);
  S = r.s;
  H = r.h;
  if (isWon(l, S)) {
    H = [];
    S = createState(l);
  }
  guide = l === cat.tutorial ? (solve(L, S, 5000).solution?.[0] ?? null) : null;
  msg = guide ? guideText(guide) : "車を前後にドラッグして動かそう。";
  render();
}
function remember() {
  db.runs[L.id] = H.slice();
  if (L !== cat.tutorial) db.last = L.id;
  save();
}
function guideText(m) {
  if (m.i === 0 && m.to === 6 - L.cars[0].len)
    return "黄色い車を右へひと払い。";
  const c = L.cars[m.i],
    dir =
      c.axis === "h"
        ? m.to > S[m.i]
          ? "右"
          : "左"
        : m.to > S[m.i]
          ? "下"
          : "上";
  return "点線の車を" + dir + "へ" + Math.abs(m.to - S[m.i]) + "マス動かそう。";
}
const palette = [
  "#ffca39",
  "#75b4b5",
  "#be7765",
  "#809ccc",
  "#a49bbd",
  "#b5bd7b",
  "#d4bc99",
];
function art(i, c) {
  const w = c.len * 50,
    h = c.axis === "h",
    p = palette[i ? 1 + ((i - 1) % (palette.length - 1)) : 0],
    g = "paint" + i,
    roof = "roof" + i,
    glass = "glass" + i;
  let tail = w - 8;
  return `<svg aria-hidden="true" viewBox="0 0 ${h ? w : 50} ${h ? 50 : w}"><defs><linearGradient id="${g}" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".35"/><stop offset=".2" stop-color="${p}"/><stop offset=".72" stop-color="${p}"/><stop offset="1" stop-color="#1b272a" stop-opacity=".7"/></linearGradient><linearGradient id="${glass}" x2="0" y2="1"><stop stop-color="#769597"/><stop offset=".38" stop-color="#334a52"/><stop offset="1" stop-color="#1e3036"/></linearGradient><linearGradient id="${roof}" x2="0" y2="1"><stop stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#314044" stop-opacity=".14"/></linearGradient></defs><g transform="${h ? "" : "translate(50 0) rotate(90)"}">
<g class="wheels" fill="#15191a"><rect x="14" y="3" width="15" height="7" rx="2"/><rect x="14" y="40" width="15" height="7" rx="2"/><rect x="${w - 31}" y="3" width="15" height="7" rx="2"/><rect x="${w - 31}" y="40" width="15" height="7" rx="2"/></g>
<path d="M12 5H${w - 18}Q${w - 5} 6 ${w - 3} 16V34Q${w - 5} 44 ${w - 18} 45H12Q3 44 3 33V17Q3 6 12 5Z" fill="${p}" stroke="#202827" stroke-width="1.7"/><path d="M12 6H${w - 18}Q${w - 6} 7 ${w - 4} 16V34Q${w - 6} 43 ${w - 18} 44H12Q4 43 4 33V17Q4 7 12 6Z" fill="url(#${g})"/>
<path d="M13 12 25 10 29 15V35L25 40 13 38 17 25Z" fill="url(#${glass})" stroke="#263a3e" stroke-width="1"/><path d="M${w - 35} 10 ${w - 20} 12 ${w - 14} 18V32L${w - 20} 38 ${w - 35} 40 ${w - 30} 25Z" fill="url(#${glass})" stroke="#25383d" stroke-width="1"/>
<path d="M${w - 29} 13l7 2 4 8" stroke="#c7ddd4" opacity=".62" fill="none" stroke-width="1.5"/><path d="M31 12H${w - 37}V38H31Z" fill="url(#${roof})" stroke="#111d1c50" stroke-width="1.1"/><path d="M8 10Q${w / 2} 2 ${w - 8} 10" stroke="#fffae4" opacity=".29" stroke-width="1.5" fill="none"/><path d="M32 10H${w - 37}M32 40H${w - 37}" stroke="#ffffeb" opacity=".54" stroke-width="1.2"/>
${c.len === 3 ? '<path d="M36 12H73V38H36Z" fill="#1a354b" opacity=".62"/><path d="M41 14H66L50 36H40Z" fill="#e2faff" opacity=".17"/><path d="M80 16h26m-26 6h26m-26 6h26m-26 6h26" stroke="#0003" stroke-width="2"/>' : ""}
<rect x="${w - 39}" y="2" width="8" height="5" rx="2" fill="${p}" stroke="#1b282b" stroke-width="1"/><rect x="${w - 39}" y="43" width="8" height="5" rx="2" fill="${p}" stroke="#1b282b" stroke-width="1"/>
<path d="M6 13v8m0 8v8" stroke="#b44132" stroke-width="3.5" stroke-linecap="round"/><path d="M${tail} 13v7m0 10v7" stroke="#fff4ce" stroke-width="3.5" stroke-linecap="round"/><path d="M10 24v3m${w - 18} -3v3" stroke="#313833" stroke-width="2.3"/>
${i === 0 ? `<path d="M${w / 2 - 10} 21h10v-6l13 10-13 10v-6h-10Z" fill="#30372c" stroke="#fff0b1" stroke-width=".8"/>` : c.len === 3 ? `<path d="M44 15H${w - 45}M44 35H${w - 45}" stroke="#20312b" opacity=".35"/>` : ""}</g></svg>`;
}

function rect(c, p, len = c.len) {
  const h = c.axis === "h";
  return (
    "left:" +
    ((h ? p : c.lane) * 100) / 6 +
    "%;top:" +
    ((h ? c.lane : p) * 100) / 6 +
    "%;width:" +
    ((h ? len : 1) * 100) / 6 +
    "%;height:" +
    ((h ? 1 : len) * 100) / 6 +
    "%"
  );
}
function blockerIds(s) {
  const g = occupancy(L, s),
    ids = new Set();
  for (let x = s[0] + L.cars[0].len; x < 6; x++)
    if (g[12 + x] >= 0) ids.add(g[12 + x]);
  return ids;
}
function blockers(s) {
  return blockerIds(s).size;
}
function seenBefore(next) {
  let s = createState(L);
  const k = next.join(",");
  if (s.join(",") === k) return true;
  for (const m of H) {
    s = applyMove(L, s, m);
    if (!s) return false;
    if (s.join(",") === k) return true;
  }
  return false;
}
function icon(action, label, path) {
  return (
    '<button data-act="' +
    action +
    '" aria-label="' +
    label +
    '"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    path +
    '"/></svg></button>'
  );
}
function render() {
  const n = blockers(S),
    front = S[0] + L.cars[0].len;
  const d = L.difficulty;
  screen.className = "play " + d;
  if (tier[d]) selectedTier = d;
  screen.innerHTML =
    `<div class="toolbar">${icon("home", "ホーム", "M3 10L12 3 21 10V21H15V14H9V21H3Z") + icon("help", "遊び方", "M22 12A10 10 0 1 1 2 12A10 10 0 0 1 22 12M9 9a3 3 0 1 1 4 3q-1 .5-1 2M12 17v.1") + icon("settings", "設定", "M3 7H8M14 7H21M3 17H11M17 17H21M14 7a3 3 0 1 1-6 0a3 3 0 1 1 6 0M17 17a3 3 0 1 1-6 0a3 3 0 1 1 6 0")}</div>
 <div class="goal"><strong><em>${themes[d][0]}</em> ${esc(L.title)}</strong>
 <div><b id="moves">${H.length}</b> 手　<span>最短 ${L.minMoves}手</span></div></div>
 <div class="message" aria-live="polite"><span id="status" class="${guide ? "" : "sr"}">${esc(msg)}</span>
 <b id="blockers" class="${guide ? "sr" : ""}">${n ? "出口前 " + n + "台" : "開通！ 右へひと払い →"}</b></div>` +
    ' <div class="arena"><div class="gate ' +
    (!n ? "open" : "") +
    '"></div><div class="cars"><div class="exit-path ' +
    (!n ? "open" : "") +
    '" style="left:' +
    (front * 100) / 6 +
    "%;width:" +
    ((6 - front) * 100) / 6 +
    '%"></div><div class="range" hidden></div><div class="snap-preview" hidden></div>' +
    (guide
      ? '<div class="ghost" style="' +
        rect(L.cars[guide.i], guide.to) +
        '"></div>'
      : "") +
    L.cars
      .map(
        (c, i) =>
          '<button class="car' +
          (guide?.i === i ? " mark" : "") +
          '" data-i="' +
          i +
          '" style="' +
          rect(c, S[i]) +
          '" aria-label="' +
          (i === 0 ? "出口へ向かう黄色い矢印の車" : i + 1 + "番の車") +
          "、" +
          (c.axis === "h" ? "左右" : "上下") +
          'に動きます">' +
          art(i, c) +
          "</button>",
      )
      .join("") +
    '</div></div><div class="controls"><button data-act="undo" ' +
    (H.length ? "" : "disabled") +
    ">一手戻す</button>" +
    btn("reset", "やり直す") +
    "</div>";
}
function finishExit() {
  if (!lock || !isWon(L, S)) return;
  clearTimeout(exitTimer);
  clearTimeout(exitStampTimer);
  lock = false;
  result();
}
function celebrateExit(priorGoal, snap) {
  render();
  lock = true;
  const reduced = matchMedia("(prefers-reduced-motion:reduce)").matches,
    road = $(".exit-path"),
    arena = $(".arena"),
    el = $('.car[data-i="0"]');
  road.style.left = (priorGoal * 100) / 6 + "%";
  road.style.width = ((6 - priorGoal) * 100) / 6 + "%";
  road.classList.add("departing");
  arena.classList.add("departure");
  el.classList.add("exitcar");
  el.style.left = "100%";
  const start = Math.min(6, Math.max(priorGoal, snap?.visual ?? 6)),
    travel =
      reduced || start >= 5.99
        ? 0
        : Math.min(360, Math.max(180, (6 - start) * 68));
  if (travel)
    el.animate(
      [
        {
          transform:
            "translateX(" +
            (start - 6) * (snap?.cell ?? arena.clientWidth / 6) +
            "px)",
        },
        { transform: "translateX(0)" },
      ],
      { duration: travel, easing: "cubic-bezier(.38,.04,.78,.4)" },
    );
  const stamp = document.createElement("button");
  stamp.className = "exit-celebrate";
  stamp.dataset.act = "skip-exit";
  stamp.innerHTML =
    '<span class="stamp-code">GATE OPEN</span><strong>脱出成功！</strong><small>タップで結果へ</small>';
  stamp.hidden = true;
  arena.append(stamp);
  exitStampTimer = setTimeout(() => {
    arena.classList.add("exit-finished");
    stamp.hidden = false;
    if (!reduced) confetti();
  }, travel);
  exitTimer = setTimeout(finishExit, reduced ? 90 : travel + 760);
}

function result() {
  const ix = levels.indexOf(L),
    perfect = H.length === L.minMoves,
    final = ix === levels.length - 1;
  const award = ix < 0 ? "<b>練習クリア</b>" : stars(rating(L, H.length));
  show(
    "脱出成功！",
    `<span class="ticket-name">${esc(L.title)}</span>${award}
 <span class="ticket-score">${H.length}<small> 手</small></span>
 <span class="ticket-note">${perfect ? "最短で脱出！" : "あと" + (H.length - L.minMoves) + "手で最短クリア"}</span>
 <strong>最短 ${L.minMoves}手　自己ベスト ${db.wins[L.id]}手</strong>
 ${perfect ? '<span class="seal">PERFECT!</span>' : ""}`,
    btn(
      final ? "list" : "nextlevel",
      final ? "駐車場一覧" : ix < 0 ? "本番へ進む" : "次の駐車場",
      "primary",
    ) +
      btn("again", "もう一度") +
      btn("home", "ホーム"),
  );
}
function confetti() {
  const layer = document.createElement("div");
  layer.className = "confetti";
  layer.setAttribute("aria-hidden", "true");
  for (let i = 0; i < 48; i++) {
    const bit = document.createElement("i");
    bit.style.cssText = `left:${Math.random() * 100}%;background:${["#ffc133", "#78ebff", "#fc7046", "#fff"][i % 4]};animation-delay:${Math.random() * 0.28}s;--dx:${Math.random() * 120 - 60}px`;
    layer.append(bit);
  }
  screen.append(layer);
  setTimeout(() => layer.remove(), 1600);
}
function move(m, snap = null) {
  const priorGoal = S[0],
    oldBlockers = blockerIds(S),
    before = oldBlockers.size,
    oldRange = new Set(
      legalMoves(L, S)
        .filter((a) => a.i !== m.i)
        .map((a) => a.i + ":" + a.to),
    ),
    next = applyMove(L, S, m);
  if (!next) return;
  const repeated = seenBefore(next);
  S = next;
  feedback(isWon(L, S) ? "win" : "snap");
  H.push(m);
  remember();
  guide = null;
  if (isWon(L, S)) {
    db.wins[L.id] = Math.min(db.wins[L.id] ?? Infinity, H.length);
    if (db.last === L.id) db.last = null;
    save();
    msg = "脱出成功！";
    celebrateExit(priorGoal, snap);
    return;
  }
  const ids = blockerIds(S),
    n = ids.size;
  msg =
    n === 0
      ? "道が開いた！黄色の車を右へひと払い。"
      : repeated
        ? "前に通った配置に戻りました。"
        : n !== before
          ? "出口の前の車が" + n + "台になりました。"
          : [...ids].some((i) => !oldBlockers.has(i))
            ? "出口の前の車が入れ替わりました。"
            : legalMoves(L, S).some(
                  (a) => a.i !== m.i && !oldRange.has(a.i + ":" + a.to),
                )
              ? "別の車が動ける範囲が広がりました。"
              : "空きスペースが移動しました。";
  if (L === cat.tutorial) {
    guide = solve(L, S, 5000).solution?.[0] ?? null;
    if (guide) msg = guideText(guide);
  }
  render();
  if (snap && !matchMedia("(prefers-reduced-motion:reduce)").matches) {
    const el = $('.car[data-i="' + m.i + '"]');
    const d = (snap.p - m.to) * snap.cell;
    if (Math.abs(d) > 0.5)
      el.animate(
        [
          {
            transform: snap.h
              ? "translateX(" + d + "px)"
              : "translateY(" + d + "px)",
          },
          { transform: "translate(0,0)" },
        ],
        { duration: 125, easing: "cubic-bezier(.2,.8,.35,1)" },
      );
  }
}
function action(a) {
  if (a === "skip-exit") {
    finishExit();
    return;
  }
  if (lock || drag) return;
  if (sheet.open) sheet.close();
  if (a === "settings") settings();
  else if (a === "sound" || a === "haptic") {
    db[a] = db[a] === false;
    save();
    unlock();
    settings();
  } else if (a === "again") {
    start(L, true);
    remember();
  } else if (a === "home") home();
  else if (a === "start")
    start(
      resumeLevel() ||
        (db.wins[cat.tutorial.id] != null
          ? levels.find((l) => db.wins[l.id] == null) || levels[0]
          : cat.tutorial),
    );
  else if (a === "tutorial") start(cat.tutorial, true);
  else if (a === "list") list();
  else if (a.startsWith("tier:")) {
    selectedTier = a.slice(5);
    list();
  } else if (a.startsWith("page:") && mode === "list") {
    selectedPage[selectedTier] += a === "page:next" ? 1 : -1;
    list();
  } else if (a.startsWith("level:")) start(get(a.slice(6)));
  else if (a === "nextlevel") start(levels[levels.indexOf(L) + 1]);
  else if (a === "help")
    show(
      "遊び方",
      "車は前後に動きます。距離に関係なく1回のドラッグで1手です。<br><br>道を開けて黄色い車を右へひと払い。途中でゆっくり離すと取り消せます。<br><br>★★★　最短手数<br>★★　　最短＋2手まで<br>★　　　クリア",
      btn("close", "閉じる"),
    );
  else if (a === "reset")
    show(
      "最初からやり直す？",
      "車を初めの位置に戻します。自己ベストは残ります。",
      btn("close", "戻る") + btn("confirmreset", "やり直す", "primary"),
    );
  else if (a === "confirmreset") {
    start(L, true);
    remember();
  } else if (a === "undo" && H.length) {
    H.pop();
    S = H.reduce((s, m) => applyMove(L, s, m), createState(L));
    remember();
    guide =
      L === cat.tutorial ? (solve(L, S, 5000).solution?.[0] ?? null) : null;
    msg = guide ? guideText(guide) : "一手戻しました。";
    render();
  }
}
for (const root of [screen, sheet])
  root.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (b) action(b.dataset.act);
  });
screen.addEventListener("change", (e) => {
  if (mode !== "list" || e.target?.id !== "stage-page") return;
  selectedPage[selectedTier] = Number(e.target.value);
  list();
  document.querySelector("#stage-page")?.focus();
});
screen.addEventListener("pointerdown", (e) => {
  const el = e.target.closest(".car");
  if (!el || lock || drag || e.button !== 0) return;
  e.preventDefault();
  const i = +el.dataset.i,
    c = L.cars[i],
    h = c.axis === "h",
    from = S[i],
    ps = [
      from,
      ...legalMoves(L, S)
        .filter((m) => m.i === i)
        .map((m) => m.to),
    ];
  drag = {
    el,
    i,
    h,
    from,
    lo: Math.min(...ps),
    hi: Math.max(...ps),
    id: e.pointerId,
    origin: h ? e.clientX : e.clientY,
    cell: el.parentNode.getBoundingClientRect().width / 6,
    p: from,
    canExit: i === 0 && ps.includes(6 - c.len),
    out: false,
    x0: e.clientX,
    y0: e.clientY,
    samples: [{ x: e.clientX, y: e.clientY, t: e.timeStamp }],
  };
  el.setPointerCapture(e.pointerId);
  el.classList.add("drag");
  const range = $(".range");
  if (drag.lo !== drag.hi) {
    range.hidden = false;
    range.style.cssText = rect(c, drag.lo, drag.hi - drag.lo + c.len);
    if (!guide)
      $("#status").textContent = drag.canExit
        ? "右へひと払い、または外まで送り出そう。"
        : (h ? "左右" : "上下") + "の光った範囲まで動かせます。";
  } else {
    el.classList.add("blocked");
    $("#status").textContent = "この車は今、動かせません。";
  }
});
// The terminal board position (4) is the existing solver's exit move.
// Map the final cell continuously onto the crossing so a phone-sized
// swipe can visibly send the entire vehicle out before release.
function exitVisual(d) {
  const end = 6 - L.cars[0].len,
    start = end - 1;
  return d.canExit && d.p > start ? start + (d.p - start) * (6 - start) : d.p;
}
function track(e) {
  const d = drag;
  if (!d || e.pointerId !== d.id) return;
  if (d.canExit) {
    const last = d.samples.at(-1);
    if (e.clientX !== last.x || e.clientY !== last.y) {
      d.samples.push({ x: e.clientX, y: e.clientY, t: e.timeStamp });
      while (d.samples.length > 2 && e.timeStamp - d.samples[1].t > 160)
        d.samples.shift();
    }
  }
  d.p = Math.max(
    d.lo,
    Math.min(
      d.hi,
      d.from + ((d.h ? e.clientX : e.clientY) - d.origin) / d.cell,
    ),
  );
  d.out =
    d.canExit &&
    d.p >= d.hi - 0.02 &&
    e.clientX - d.x0 >= Math.abs(e.clientY - d.y0) * 1.15;
  const dest = Math.round(d.p),
    visual = d.out ? 6 : exitVisual(d);
  d.el.style[d.h ? "left" : "top"] = (visual * 100) / 6 + "%";
  const ghost = $(".snap-preview");
  ghost.hidden = dest === d.from || (d.canExit && d.p > d.from);
  ghost.style.cssText = rect(L.cars[d.i], dest);
  if (!guide && d.lo !== d.hi)
    $("#status").textContent = d.out
      ? "外まで出ました！ここで離そう。"
      : d.canExit && d.p > d.from
        ? "そのまま右へ送り出そう。"
        : dest === d.from
          ? d.canExit
            ? "右へひと払い、または外まで送り出そう。"
            : (d.h ? "左右" : "上下") + "の光った範囲まで動かせます。"
          : "離すと " + Math.abs(dest - d.from) + "マス移動します。";
}
screen.addEventListener("pointermove", track);
function exitFlick(d, e) {
  if (!d.canExit || !e || d.p <= d.from) return false;
  const last = d.samples.at(-1),
    dx = e.clientX - d.x0,
    dy = e.clientY - d.y0,
    age = e.timeStamp - last.t;
  if (dx < Math.max(18, d.cell * 0.34) || dx < 1.5 * Math.abs(dy) || age > 95)
    return false;
  const first = d.samples.find(
    (a) => last.t - a.t <= 140 && last.t - a.t >= 12,
  );
  if (!first) return false;
  const recent = last.x - first.x,
    vertical = last.y - first.y,
    dt = last.t - first.t;
  return (
    recent >= Math.max(9, d.cell * 0.16) &&
    recent >= 1.5 * Math.abs(vertical) &&
    recent / dt >= 0.22
  );
}
function release(e, cancel) {
  const d = drag;
  if (!d || (e && e.pointerId !== d.id)) return;
  if (!cancel && e) track(e);
  drag = null;
  d.el.classList.remove("drag", "blocked");
  $(".range").hidden = true;
  $(".snap-preview").hidden = true;
  const flick = !cancel && exitFlick(d, e),
    exit = !cancel && (d.out || flick),
    partialExit = d.canExit && d.p > d.from && !exit;
  const to = cancel || partialExit ? d.from : exit ? d.hi : Math.round(d.p);
  if (to === d.from) {
    d.el.style[d.h ? "left" : "top"] = (d.from * 100) / 6 + "%";
    $("#status").textContent = guide
      ? guideText(guide)
      : cancel || partialExit
        ? "動かすのをやめました。"
        : d.lo === d.hi
          ? "この車は今、動かせません。"
          : "車を前後にドラッグしよう。";
    return;
  }
  if (!exit) d.el.style[d.h ? "left" : "top"] = (to * 100) / 6 + "%";
  move(
    { i: d.i, to },
    { p: d.p, cell: d.cell, h: d.h, visual: d.out ? 6 : exitVisual(d) },
  );
}
screen.addEventListener("pointerup", (e) => release(e, false));
screen.addEventListener("pointercancel", (e) => release(e, true));
screen.addEventListener("lostpointercapture", (e) => release(e, true));
document.addEventListener("visibilitychange", () => {
  if (document.hidden && drag) release(null, true);
});
home();
