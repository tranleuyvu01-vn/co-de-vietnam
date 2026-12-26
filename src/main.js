let CELL = 64;
let PAD_X = 32;
let PAD_Y = 30;
let RIVER_GAP = 40;
const SVG_NS = Array.of("http:", "", "www.w3.org", "2000", "svg").join("/");
const CAPTURE_ELO = {
  thanh: 250,
  long: 220,
  than: 190,
  sung: 160,
  chim: 150,
  hau: 140,
  kiem: 140,
  hoang: 130,
  tuong_quan: 120,
  cung: 100,
  xe: 90,
  phao: 80,
  ma: 70,
  tuong: 60,
  thai_su: 55,
  thua_tuong: 55,
  thai_uy: 55,
  ngu_su: 55,
  thai_hau: 50,
  thuong_hoang: 50,
  tot: 25
};

const AI_VALUES = {
  de: 10000,
  thanh: 500,
  long: 420,
  than: 360,
  sung: 310,
  chim: 290,
  hau: 280,
  kiem: 270,
  hoang: 250,
  tuong_quan: 240,
  cung: 200,
  xe: 180,
  phao: 160,
  ma: 140,
  tuong: 120,
  thai_su: 110,
  thua_tuong: 110,
  thai_uy: 110,
  ngu_su: 110,
  thai_hau: 100,
  thuong_hoang: 100,
  tot: 50
};

const PROFILE_STORAGE_KEY = "co_de_profile_elo_v2";

function loadProfileElo() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (typeof parsed.top === "number" && typeof parsed.bot === "number") {
        return { top: parsed.top, bot: parsed.bot };
      }
    }
  } catch (e) {}
  return { top: 500, bot: 500 };
}

function saveProfileElo(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch (e) {}
}

let audioCtx = null;

function playSound(kind) {
  if (!state.soundOn) return;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  if (!audioCtx) audioCtx = new Ctx();
  if (audioCtx.state === "suspended") audioCtx.resume();

  const now = audioCtx.currentTime;

  function tone(freq, endFreq, duration, type, gainVal, delay) {
    const t0 = now + (delay || 0);
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type || "triangle";
    osc.frequency.setValueAtTime(freq, t0);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, t0 + duration);
    }
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.linearRampToValueAtTime(gainVal || 0.22, t0 + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  if (kind === "move") {
    tone(195, 82, 0.055, "sine", 0.28, 0);
    tone(320, 120, 0.03, "triangle", 0.12, 0);
  } else if (kind === "capture") {
    tone(135, 44, 0.13, "sine", 0.45, 0);
    tone(240, 75, 0.075, "triangle", 0.25, 0);
    tone(110, 40, 0.11, "sine", 0.32, 0.045);
  } else if (kind === "check") {
    tone(587.33, 587.33, 0.13, "square", 0.16, 0);
    tone(880, 880, 0.24, "square", 0.18, 0.13);
  } else if (kind === "checkmate") {
    tone(392.0, 392.0, 0.16, "triangle", 0.24, 0);
    tone(493.88, 493.88, 0.16, "triangle", 0.24, 0.15);
    tone(587.33, 587.33, 0.18, "triangle", 0.24, 0.3);
    tone(783.99, 783.99, 0.45, "triangle", 0.28, 0.46);
  }
}

let aiTimer = null;

const state = {
  battle: "daiviet_tong",
  boardSize: "9x10",
  board: createInitialBoard("daiviet_tong", "standard", "9x10"),
  variant: "standard",
  turn: "top",
  mode: "bot",
  level: "medium",
  soundOn: true,
  musicOn: false,
  trackIndex: 0,
  flipped: false,
  selected: null,
  selectedDrop: null,
  exitCitadel: null,
  lastMoveTo: null,
  validMoves: Array.of(),
  garrisonTargets: Array.of(),
  dropTargets: Array.of(),
  hands: { top: Array.of(), bot: Array.of() },
  history: Array.of(),
  elo: { top: 1500, bot: 1500 },
  profileElo: loadProfileElo(),
  citadels: { top: 4, bot: 4 },
  totalCitadels: 4,
  gameOver: false,
  message: ""
};

function applyBoardMetrics() {
  if (state.boardSize === "21x21") {
    CELL = 36;
    PAD_X = 26;
    PAD_Y = 24;
    RIVER_GAP = 0;
  } else {
    CELL = 64;
    PAD_X = 32;
    PAD_Y = 30;
    RIVER_GAP = 40;
  }
}

function getBattleCfg() {
  return BATTLES[state.battle] || BATTLES.daiviet_tong;
}

function getSideTitle(side) {
  const cfg = getBattleCfg();
  return side === "top" ? cfg.top.name : cfg.bot.name;
}

function getSideTheme(side) {
  const cfg = getBattleCfg();
  return side === "top" ? cfg.top.theme : cfg.bot.theme;
}

const bgAudio = new Audio();
bgAudio.volume = 0.45;
const musicNowPlayingEl = document.getElementById("music-now-playing");

function getCurrentPlaylist() {
  const cfg = getBattleCfg();
  const key = cfg.playlistKey || "daiviet_tong";
  return BATTLE_PLAYLISTS[key] || BATTLE_PLAYLISTS.daiviet_tong;
}

function setMusicBarText(text) {
  if (musicNowPlayingEl) musicNowPlayingEl.textContent = text;
}

function startMusicPlaylist(index) {
  const list = getCurrentPlaylist();
  if (!list || list.length === 0) return;
  const safeIdx = ((index || 0) % list.length + list.length) % list.length;
  state.trackIndex = safeIdx;
  const track = list.at(safeIdx);
  bgAudio.src = track.file;
  setMusicBarText("Đang phát: " + track.title);
  bgAudio.play().catch(function () {
    setMusicBarText("Chưa có file " + track.file + " — bỏ file .mp3 vào assets/music/");
  });
}

function stopMusicPlaylist() {
  bgAudio.pause();
  setMusicBarText("Nhạc nền: Đang tắt");
}

function playNextTrack() {
  startMusicPlaylist(state.trackIndex + 1);
}

bgAudio.addEventListener("ended", function () {
  if (state.musicOn) playNextTrack();
});

bgAudio.addEventListener("error", function () {
  if (!state.musicOn) return;
  const list = getCurrentPlaylist();
  const track = list.at(state.trackIndex);
  if (track) setMusicBarText("Thiếu file: " + track.file);
});

function cellToXY(r, c) {
  const vr = state.flipped ? ROWS - 1 - r : r;
  const vc = state.flipped ? COLS - 1 - c : c;
  const gap = state.boardSize === "9x10" && vr >= 5 ? RIVER_GAP : 0;
  return Array.of(PAD_X + vc * CELL, PAD_Y + vr * CELL + gap);
}

function clonePiece(cell) {
  if (!cell) return null;
  const copy = Object.assign({}, cell);
  copy.garrison = Array.isArray(cell.garrison) ? cell.garrison.map(clonePiece) : Array.of();
  return copy;
}

function cloneBoard(board) {
  return board.map(function (row) {
    return row.map(clonePiece);
  });
}

function cloneHands(hands) {
  return {
    top: hands.top.map(clonePiece),
    bot: hands.bot.map(clonePiece)
  };
}

function getReachableCoordsForAlly(board, r, c) {
  const mover = board.at(r).at(c);
  const effectiveType = mover ? (mover.hidden ? mover.moveAsType : mover.type) : "";
  if (!mover || effectiveType === "thanh") return Array.of();
  const savedTargets = Array.of();
  for (let tr = 0; tr < ROWS; tr++) {
    for (let tc = 0; tc < COLS; tc++) {
      const cell = board.at(tr).at(tc);
      if (cell && cell.side === mover.side && cell.type === "thanh" && (tr !== r || tc !== c)) {
        savedTargets.push({ r: tr, c: tc, piece: cell });
        board.at(tr).splice(tc, 1, null);
      }
    }
  }
  const pseudo = getPseudoMoves(board, r, c);
  for (const s of savedTargets) {
    board.at(s.r).splice(s.c, 1, s.piece);
  }
  return pseudo;
}

function getGarrisonTargets(board, r, c) {
  const mover = board.at(r).at(c);
  const out = Array.of();
  const effectiveType = mover ? (mover.hidden ? mover.moveAsType : mover.type) : "";
  if (!mover || effectiveType === "thanh") return out;
  const reachable = getReachableCoordsForAlly(board, r, c);
  for (const m of reachable) {
    const nr = m.at(0);
    const nc = m.at(1);
    const target = board.at(nr).at(nc);
    if (!target || target.side !== mover.side || target.type !== "thanh") continue;
    board.at(r).splice(c, 1, null);
    const illegal = isInCheck(board, mover.side);
    board.at(r).splice(c, 1, mover);
    if (!illegal) out.push(Array.of(nr, nc));
  }
  return out;
}

function getExitSquares(board, r, c) {
  const citadel = board.at(r).at(c);
  const out = Array.of();
  if (!citadel || citadel.type !== "thanh" || !citadel.garrison || citadel.garrison.length === 0) {
    return out;
  }
  const topUnit = citadel.garrison.at(citadel.garrison.length - 1);
  for (const d of DIRS_ALL) {
    const nr = r + d.at(0);
    const nc = c + d.at(1);
    if (!inBoard(nr, nc) || board.at(nr).at(nc)) continue;
    if (topUnit.type === "de" && !inPalace(nr, nc, citadel.side)) continue;
    board.at(nr).splice(nc, 1, topUnit);
    const illegal = isInCheck(board, citadel.side);
    board.at(nr).splice(nc, 1, null);
    if (!illegal) out.push(Array.of(nr, nc));
  }
  return out;
}

function getDropSquares(board, side, pieceType) {
  const out = Array.of();
  const cfg = getBattleCfg();
  const scriptKey = side === "top" ? cfg.top.script : cfg.bot.script;
  const meta = PIECE_INFO[pieceType];
  const glyph = getGlyphForPiece(scriptKey, pieceType, false);
  for (let r = 0; r < ROWS; r++) {
    if (pieceType === "tot") {
      if (side === "top" && r === ROWS - 1) continue;
      if (side === "bot" && r === 0) continue;
    }
    for (let c = 0; c < COLS; c++) {
      if (board.at(r).at(c)) continue;
      const temp = {
        side: side,
        type: pieceType,
        moveAsType: pieceType,
        script: scriptKey,
        theme: getSideTheme(side),
        hidden: false,
        label: meta.name,
        nom: glyph,
        promoted: false,
        radicalNote: "",
        garrison: Array.of()
      };
      board.at(r).splice(c, 1, temp);
      const illegal = isInCheck(board, side);
      board.at(r).splice(c, 1, null);
      if (!illegal) out.push(Array.of(r, c));
    }
  }
  return out;
}

const boardWrapEl = document.getElementById("board-wrap");
const boardEl = document.getElementById("board");
const subtitleEl = document.getElementById("subtitle-text");
const turnBadgeEl = document.getElementById("turn-badge");
const msgEl = document.getElementById("game-message");
const inspectorEl = document.getElementById("inspector");
const cardTopEl = document.getElementById("card-top");
const cardBotEl = document.getElementById("card-bot");
const factionTopEl = document.getElementById("faction-top");
const factionBotEl = document.getElementById("faction-bot");
const eloTopEl = document.getElementById("elo-top");
const eloBotEl = document.getElementById("elo-bot");
const citTopEl = document.getElementById("citadel-top");
const citBotEl = document.getElementById("citadel-bot");
const battleSelectEl = document.getElementById("battle-select");
const boardSizeSelectEl = document.getElementById("board-size-select");
const variantSelectEl = document.getElementById("variant-select");
const modeSelectEl = document.getElementById("mode-select");
const levelSelectEl = document.getElementById("level-select");
const soundBtnEl = document.getElementById("sound-btn");
const musicBtnEl = document.getElementById("music-btn");
const nextTrackBtnEl = document.getElementById("next-track-btn");
const undoBtnEl = document.getElementById("undo-btn");
const flipBtnEl = document.getElementById("flip-btn");
const resetBtnEl = document.getElementById("reset-btn");
const trayEl = document.createElement("section");
trayEl.style.background = "linear-gradient(180deg, #fdf9f0 0%, #f5ead4 100%)";
trayEl.style.border = "2px solid #9c7644";
trayEl.style.borderRadius = "10px";
trayEl.style.padding = "8px 12px";
trayEl.style.display = "flex";
trayEl.style.flexDirection = "column";
trayEl.style.gap = "6px";
if (inspectorEl && inspectorEl.parentElement) {
  inspectorEl.parentElement.insertBefore(trayEl, inspectorEl);
}
function getAiSide() {
  if (state.mode === "bot") return "top";
  if (state.mode === "top") return "bot";
  return null;
}
function clearAiTimer() {
  if (aiTimer !== null) {
    clearTimeout(aiTimer);
    aiTimer = null;
  }
}
function clearSelections() {
  state.selected = null;
  state.selectedDrop = null;
  state.exitCitadel = null;
  state.validMoves = Array.of();
  state.garrisonTargets = Array.of();
  state.dropTargets = Array.of();
}
function pushHistorySnapshot() {
  state.history.push({
    board: cloneBoard(state.board),
    hands: cloneHands(state.hands),
    turn: state.turn,
    lastMoveTo: state.lastMoveTo ? Array.of(state.lastMoveTo.at(0), state.lastMoveTo.at(1)) : null,
    elo: Object.assign({}, state.elo),
    profileElo: Object.assign({}, state.profileElo),
    citadels: Object.assign({}, state.citadels),
    gameOver: state.gameOver,
    message: state.message
  });
}
function scheduleAiIfNeeded() {
  clearAiTimer();
  const aiSide = getAiSide();
  if (!state.gameOver && aiSide && state.turn === aiSide) {
    aiTimer = setTimeout(runAiMove, 500);
  }
}
function animatePieceSlide(piece, fromR, fromC, toR, toC, onDone) {
  const start = cellToXY(fromR, fromC);
  const end = cellToXY(toR, toC);
  const ghost = document.createElement("div");
  ghost.className = "moving-ghost piece theme-" + piece.theme;
  if (piece.hidden) ghost.classList.add("hidden-piece");
  else if (piece.type === "thanh") ghost.classList.add("citadel");
  else if (piece.promoted) ghost.classList.add("promoted");
  ghost.style.left = start.at(0) + "px";
  ghost.style.top = start.at(1) + "px";
  const span = document.createElement("span");
  span.className = "piece-nom script-" + piece.script;
  span.textContent = piece.hidden ? "隱" : piece.nom;
  ghost.appendChild(span);
  boardEl.appendChild(ghost);
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      ghost.style.left = end.at(0) + "px";
      ghost.style.top = end.at(1) + "px";
    });
  });
  setTimeout(function () {
    if (ghost.parentElement) ghost.parentElement.removeChild(ghost);
    onDone();
  }, 240);
}
function finishMatchWithWinner(winnerSide, reasonText) {
  const loserSide = winnerSide === "top" ? "bot" : "top";
  state.gameOver = true;
  state.profileElo[winnerSide] += 200;
  state.profileElo[loserSide] -= 100;
  saveProfileElo(state.profileElo);
  const winnerName = getSideTitle(winnerSide);
  const loserName = getSideTitle(loserSide);
  state.message =
    reasonText + " " + winnerName + " thắng (+200 Elo hồ sơ; " + loserName + " -100 Elo hồ sơ).";
  playSound("checkmate");
}
function hasAnyExitOrDrop(board, side) {
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = board.at(r).at(c);
      if (p && p.side === side && p.type === "thanh" && p.garrison && p.garrison.length > 0) {
        if (getExitSquares(board, r, c).length > 0) return true;
      }
    }
  }
  const hand = state.hands[side];
  for (const h of hand) {
    if (getDropSquares(board, side, h.type).length > 0) return true;
  }
  return false;
}
function advanceTurnAfterAction(actorSide, eventNote, hadCapture) {
  const nextTurn = actorSide === "top" ? "bot" : "top";
  state.turn = nextTurn;
  if (!findEmperor(state.board, nextTurn)) {
    state.message = eventNote;
    if (hadCapture) playSound("capture");
    else playSound("move");
    render();
    scheduleAiIfNeeded();
    return;
  }
  const checked = isInCheck(state.board, nextTurn);
  const canMove =
    hasAnyValidMove(state.board, nextTurn) || hasAnyExitOrDrop(state.board, nextTurn);
  if (!canMove) {
    if (checked) {
      finishMatchWithWinner(actorSide, "Chiếu bí Đế!");
    } else {
      state.gameOver = true;
      state.message = "Hòa cờ do hết nước đi hợp lệ (không đổi Elo hồ sơ).";
      playSound("move");
    }
  } else {
    state.message = checked ? eventNote + " — Đang chiếu Đế!" : eventNote;
    if (checked) playSound("check");
    else if (hadCapture) playSound("capture");
    else playSound("move");
  }
  render();
  scheduleAiIfNeeded();
}
function buildBoardSvg() {
  const is21 = state.boardSize === "21x21";
  const svg = document.createElementNS(SVG_NS, "svg");
  svg.setAttribute("class", "board-svg");
  svg.setAttribute("viewBox", is21 ? "0 0 772 768" : "0 0 576 676");
  function line(x1, y1, x2, y2, width) {
    const el = document.createElementNS(SVG_NS, "line");
    el.setAttribute("x1", x1);
    el.setAttribute("y1", y1);
    el.setAttribute("x2", x2);
    el.setAttribute("y2", y2);
    el.setAttribute("stroke", "#4f361d");
    el.setAttribute("stroke-width", width || (is21 ? 1.1 : 1.6));
    svg.appendChild(el);
  }
  if (is21) {
    for (let vr = 0; vr < ROWS; vr++) {
      const y = PAD_Y + vr * CELL;
      const w = vr === 0 || vr === 9 || vr === 11 || vr === 20 ? 2.2 : 1.1;
      line(PAD_X, y, PAD_X + (COLS - 1) * CELL, y, w);
    }
    for (let vc = 0; vc < COLS; vc++) {
      const x = PAD_X + vc * CELL;
      const y0 = PAD_Y;
      const y9 = PAD_Y + 9 * CELL;
      const y11 = PAD_Y + 11 * CELL;
      const y20 = PAD_Y + 20 * CELL;
      if (vc === 0 || vc === COLS - 1) {
        line(x, y0, x, y20, 2.2);
      } else {
        line(x, y0, x, y9, 1.1);
        line(x, y11, x, y20, 1.1);
      }
    }
    const palaces = Array.of(Array.of(0, 6), Array.of(14, 20));
    for (const pal of palaces) {
      const p1 = cellToXY(pal.at(0), 7);
      const p2 = cellToXY(pal.at(1), 13);
      const p3 = cellToXY(pal.at(0), 13);
      const p4 = cellToXY(pal.at(1), 7);
      line(p1.at(0), p1.at(1), p2.at(0), p2.at(1), 1.4);
      line(p3.at(0), p3.at(1), p4.at(0), p4.at(1), 1.4);
    }
  } else {
    for (let vr = 0; vr < ROWS; vr++) {
      const y = PAD_Y + vr * CELL + (vr >= 5 ? RIVER_GAP : 0);
      const w = vr === 0 || vr === 4 || vr === 5 || vr === 9 ? 2.4 : 1.5;
      line(PAD_X, y, PAD_X + (COLS - 1) * CELL, y, w);
    }
    for (let vc = 0; vc < COLS; vc++) {
      const x = PAD_X + vc * CELL;
      const y0 = PAD_Y;
      const y4 = PAD_Y + 4 * CELL;
      const y5 = PAD_Y + 5 * CELL + RIVER_GAP;
      const y9 = PAD_Y + 9 * CELL + RIVER_GAP;
      if (vc === 0 || vc === COLS - 1) {
        line(x, y0, x, y9, 2.4);
      } else {
        line(x, y0, x, y4, 1.5);
        line(x, y5, x, y9, 1.5);
      }
    }
    const palaces = Array.of(Array.of(0, 2), Array.of(7, 9));
    for (const pal of palaces) {
      const p1 = cellToXY(pal.at(0), 3);
      const p2 = cellToXY(pal.at(1), 5);
      const p3 = cellToXY(pal.at(0), 5);
      const p4 = cellToXY(pal.at(1), 3);
      line(p1.at(0), p1.at(1), p2.at(0), p2.at(1), 1.5);
      line(p3.at(0), p3.at(1), p4.at(0), p4.at(1), 1.5);
    }
  }
  return svg;
}
function updateInspector(piece, r, c) {
  if (!piece) return;
  const factionName = getSideTitle(piece.side);
  const scriptLabel = SCRIPT_LABELS[piece.script] || "";
  if (piece.hidden) {
    const slotInfo = PIECE_INFO[piece.moveAsType];
    inspectorEl.textContent =
      factionName +
      " · Quân Úp (隱) tại " +
      rcToCoord(r, c) +
      " — Đi theo ô " +
      slotInfo.name +
      " rồi lật mở quân thật.";
    return;
  }
  const info = PIECE_INFO[piece.type];
  const delta = CAPTURE_ELO[piece.type];
  const eloTag = delta ? " [±" + delta + " Elo ván]" : "";
  const promTag = piece.promoted ? " [Đã phong cấp: " + piece.radicalNote + "]" : "";
  let garTag = "";
  if (piece.garrison && piece.garrison.length > 0) {
    const names = piece.garrison
      .map(function (u) {
        return u.label + " (" + u.nom + ")";
      })
      .join(", ");
    garTag = " [Đồn trú " + piece.garrison.length + " quân: " + names + "]";
  }
  inspectorEl.textContent =
    factionName +
    " · " +
    piece.label +
    " [" +
    scriptLabel +
    ": " +
    piece.nom +
    "] tại " +
    rcToCoord(r, c) +
    eloTag +
    promTag +
    garTag +
    " — " +
    info.desc;
}
function evaluateBoard(board, aiSide) {
  let score = 0;
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = board.at(r).at(c);
      if (!p) continue;
      let val = p.hidden ? 150 : (AI_VALUES[p.type] || 50) + (p.promoted ? 35 : 0);
      if (p.garrison && p.garrison.length > 0) {
        for (const u of p.garrison) {
          val += AI_VALUES[u.type] || 50;
        }
      }
      score += p.side === aiSide ? val : -val;
    }
  }
  return score;
}
function collectMoves(board, side) {
  const list = Array.of();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const p = board.at(r).at(c);
      if (!p || p.side !== side) continue;
      for (const m of getValidMoves(board, r, c)) {
        list.push({ fromR: r, fromC: c, toR: m.at(0), toC: m.at(1) });
      }
    }
  }
  return list;
}
function runAiMove() {
  aiTimer = null;
  const aiSide = getAiSide();
  if (state.gameOver || !aiSide || state.turn !== aiSide) return;
  const allMoves = collectMoves(state.board, aiSide);
  if (allMoves.length === 0) {
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const p = state.board.at(r).at(c);
        if (p && p.side === aiSide && p.type === "thanh" && p.garrison && p.garrison.length > 0) {
          const exits = getExitSquares(state.board, r, c);
          if (exits.length > 0) {
            handleExitGarrison(r, c, exits.at(0).at(0), exits.at(0).at(1));
            return;
          }
        }
      }
    }
    const hand = state.hands[aiSide];
    if (hand.length > 0) {
      const sqs = getDropSquares(state.board, aiSide, hand.at(0).type);
      if (sqs.length > 0) {
        handleDrop(0, sqs.at(0).at(0), sqs.at(0).at(1));
      }
    }
    return;
  }
  let candidateMoves = allMoves;
  const filtered = allMoves.filter(function (mv) {
    const mover = state.board.at(mv.fromR).at(mv.fromC);
    const target = state.board.at(mv.toR).at(mv.toC);
    if (!mover || !target) return true;
    const moverType = mover.hidden ? mover.moveAsType : mover.type;
    return !(moverType === "phao" && target.type === "ma");
  });
  if (filtered.length > 0) candidateMoves = filtered;
  if (state.level === "easy") {
    const pick = candidateMoves.at(Math.floor(Math.random() * candidateMoves.length));
    handleMove(pick.fromR, pick.fromC, pick.toR, pick.toC);
    return;
  }
  const realOppSide = aiSide === "top" ? "bot" : "top";
  const scored = candidateMoves.map(function (mv) {
    const sim = cloneBoard(state.board);
    const moving = sim.at(mv.fromR).at(mv.fromC);
    const target = sim.at(mv.toR).at(mv.toC);
    moving.hidden = false;
    sim.at(mv.toR).splice(mv.toC, 1, moving);
    sim.at(mv.fromR).splice(mv.fromC, 1, null);
    if (canPromoteAt(moving, mv.toR)) promotePiece(moving);
    let score = Math.random() * 8;
    if (target) {
      score += target.hidden ? 170 : AI_VALUES[target.type] || 50;
      if (target.garrison && target.garrison.length > 0) {
        for (const u of target.garrison) {
          score += AI_VALUES[u.type] || 50;
        }
      }
    }
    if (findEmperor(sim, realOppSide) && isInCheck(sim, realOppSide)) score += 65;
    if (state.level === "hard") {
      let worstReply = evaluateBoard(sim, aiSide);
      for (const om of collectMoves(sim, realOppSide)) {
        if (!sim.at(om.toR).at(om.toC)) continue;
        const sim2 = cloneBoard(sim);
        const oppPiece = sim2.at(om.fromR).at(om.fromC);
        oppPiece.hidden = false;
        sim2.at(om.toR).splice(om.toC, 1, oppPiece);
        sim2.at(om.fromR).splice(om.fromC, 1, null);
        const val = evaluateBoard(sim2, aiSide);
        if (val < worstReply) worstReply = val;
      }
      score = worstReply + (findEmperor(sim, realOppSide) && isInCheck(sim, realOppSide) ? 65 : 0) + Math.random() * 5;
    }
    return Object.assign({}, mv, { score: score });
  });
  scored.sort(function (a, b) {
    return b.score - a.score;
  });
  const best = scored.at(0);
  handleMove(best.fromR, best.fromC, best.toR, best.toC);
}
function addCapturedToHand(capturerSide, capturedPiece) {
  if (!capturedPiece || capturedPiece.type === "thanh" || capturedPiece.type === "de") return;
  const cfg = getBattleCfg();
  const scriptKey = capturerSide === "top" ? cfg.top.script : cfg.bot.script;
  const meta = PIECE_INFO[capturedPiece.type];
  state.hands[capturerSide].push({
    side: capturerSide,
    type: capturedPiece.type,
    moveAsType: capturedPiece.type,
    script: scriptKey,
    theme: getSideTheme(capturerSide),
    hidden: false,
    label: meta.name,
    nom: getGlyphForPiece(scriptKey, capturedPiece.type, false),
    promoted: false,
    radicalNote: "",
    garrison: Array.of()
  });
}

function handleEnterGarrison(fromR, fromC, citR, citC) {
  pushHistorySnapshot();
  const mover = state.board.at(fromR).at(fromC);
  const citadel = state.board.at(citR).at(citC);
  const movingCopy = clonePiece(mover);
  state.board.at(fromR).splice(fromC, 1, null);
  clearSelections();
  render();

  animatePieceSlide(movingCopy, fromR, fromC, citR, citC, function () {
    mover.hidden = false;
    if (!Array.isArray(citadel.garrison)) citadel.garrison = Array.of();
    if (canPromoteAt(mover, citR)) promotePiece(mover);
    citadel.garrison.push(mover);
    state.lastMoveTo = Array.of(citR, citC);
    const note =
      mover.label +
      " nhập thành " +
      citadel.label +
      " (" +
      rcToCoord(citR, citC) +
      " · tổng " +
      citadel.garrison.length +
      " quân).";
    advanceTurnAfterAction(mover.side, note, false);
  });
}

function handleExitGarrison(citR, citC, toR, toC) {
  pushHistorySnapshot();
  const citadel = state.board.at(citR).at(citC);
  const unit = citadel.garrison.pop();
  clearSelections();
  render();

  animatePieceSlide(unit, citR, citC, toR, toC, function () {
    state.board.at(toR).splice(toC, 1, unit);
    state.lastMoveTo = Array.of(toR, toC);
    let note = unit.label + " xuất thành " + citadel.label + " → " + rcToCoord(toR, toC);
    if (canPromoteAt(unit, toR)) {
      promotePiece(unit);
      note += " (lật mặt " + unit.nom + ")";
    }
    advanceTurnAfterAction(unit.side, note, false);
  });
}

function handleDrop(handIndex, toR, toC) {
  const side = state.turn;
  const hand = state.hands[side];
  const item = hand.at(handIndex);
  if (!item) return;
  pushHistorySnapshot();
  hand.splice(handIndex, 1);
  state.board.at(toR).splice(toC, 1, item);
  state.lastMoveTo = Array.of(toR, toC);
  clearSelections();
  const note = "Thả " + item.label + " (" + item.nom + ") xuống " + rcToCoord(toR, toC) + ".";
  advanceTurnAfterAction(side, note, false);
}

function handleMove(fromR, fromC, toR, toC) {
  pushHistorySnapshot();

  const moving = state.board.at(fromR).at(fromC);
  const captured = state.board.at(toR).at(toC);
  const movingCopy = clonePiece(moving);

  state.board.at(fromR).splice(fromC, 1, null);
  clearSelections();
  render();

  animatePieceSlide(movingCopy, fromR, fromC, toR, toC, function () {
    let revealNote = "";
    if (moving.hidden) {
      moving.hidden = false;
      revealNote = " · mở úp thành " + moving.label + " (" + moving.nom + ")";
    }

    state.board.at(toR).splice(toC, 1, moving);
    state.lastMoveTo = Array.of(toR, toC);

    let eventNote =
      moving.label +
      " (" +
      rcToCoord(fromR, fromC) +
      " → " +
      rcToCoord(toR, toC) +
      ")" +
      revealNote;

    if (canPromoteAt(moving, toR)) {
      promotePiece(moving);
      eventNote += " · lật mặt " + moving.nom;
    }

    if (captured) {
      captured.hidden = false;
      let delta = CAPTURE_ELO[captured.type] || 0;
      let emperorCapturedInCitadel = false;

      if (captured.garrison && captured.garrison.length > 0) {
        for (const u of captured.garrison) {
          if (u.type === "de") emperorCapturedInCitadel = true;
          delta += CAPTURE_ELO[u.type] || 0;
          addCapturedToHand(moving.side, u);
        }
      }

      if (delta > 0) {
        state.elo[moving.side] += delta;
        state.elo[captured.side] -= delta;
      }
      addCapturedToHand(moving.side, captured);

      if (captured.type === "thanh") {
        state.citadels[captured.side] -= 1;
        const garCount = captured.garrison ? captured.garrison.length : 0;
        const garMsg = garCount > 0 ? " kèm " + garCount + " quân đồn trú" : "";
        eventNote =
          "Phá thành " +
          captured.label +
          garMsg +
          "!" +
          revealNote +
          " (+" +
          delta +
          " / -" +
          delta +
          " Elo ván)";
      } else if (delta > 0) {
        eventNote =
          "Ăn " + captured.label + "!" + revealNote + " (+" + delta + " / -" + delta + " Elo ván)";
      }

      if (emperorCapturedInCitadel) {
        finishMatchWithWinner(moving.side, "Phá thành bắt sống Đế đồn trú!");
        render();
        return;
      }

      if (state.elo[captured.side] < 0) {
        const loserLabel = getSideTitle(captured.side);
        finishMatchWithWinner(
          moving.side,
          loserLabel + " bị âm Elo trong ván (" + state.elo[captured.side] + ")!"
        );
        render();
        return;
      }
    }

    advanceTurnAfterAction(moving.side, eventNote, Boolean(captured));
  });
}

function handleUndo() {
  if (state.history.length === 0) return;
  clearAiTimer();

  const aiSide = getAiSide();
  const steps = aiSide && state.turn !== aiSide && state.history.length >= 2 ? 2 : 1;
  let snap = null;
  for (let i = 0; i < steps && state.history.length > 0; i++) {
    snap = state.history.pop();
  }
  if (!snap) return;

  state.board = snap.board;
  state.hands = snap.hands;
  state.turn = snap.turn;
  state.lastMoveTo = snap.lastMoveTo;
  state.elo = snap.elo;
  state.profileElo = snap.profileElo;
  saveProfileElo(state.profileElo);
  state.citadels = snap.citadels;
  state.gameOver = snap.gameOver;
  clearSelections();
  state.message = "Đã đi lại nước trước.";

  render();
  if (aiSide && state.turn === aiSide && state.history.length === 0) {
    scheduleAiIfNeeded();
  }
}
function updateDynamicSelectors() {
  const cfg = getBattleCfg();
  if (modeSelectEl && modeSelectEl.options.length >= 2) {
    modeSelectEl.options[0].textContent = "Đấu AI · Cầm " + cfg.bot.name;
    modeSelectEl.options[1].textContent = "Đấu AI · Cầm " + cfg.top.name;
  }
  if (variantSelectEl && variantSelectEl.options.length >= 4) {
    variantSelectEl.options[2].textContent = "Cờ Đế Chấp · " + cfg.top.name + " phong cấp hết";
    variantSelectEl.options[3].textContent = "Cờ Đế Chấp · " + cfg.bot.name + " phong cấp hết";
  }
}
function resetGame() {
  clearAiTimer();
  applyBoardMetrics();
  const cfg = getBattleCfg();
  state.board = createInitialBoard(state.battle, state.variant, state.boardSize);
  state.hands = { top: Array.of(), bot: Array.of() };
  state.turn = "top";
  state.lastMoveTo = null;
  clearSelections();
  state.history = Array.of();
  state.elo = { top: 1500, bot: 1500 };
  const totalCit = state.boardSize === "21x21" ? 11 : 4;
  state.totalCitadels = totalCit;
  state.citadels = { top: totalCit, bot: totalCit };
  state.gameOver = false;

  updateDynamicSelectors();

  let modeTag = "Cờ Đế thường";
  if (state.variant === "mystery") modeTag = "Cờ Đế Úp";
  else if (state.variant === "handicap_top") modeTag = "Chấp (" + cfg.top.name + " phong cấp hết)";
  else if (state.variant === "handicap_bot") modeTag = "Chấp (" + cfg.bot.name + " phong cấp hết)";

  state.message = cfg.title + " · " + state.boardSize + " · " + modeTag + " · " + cfg.top.name + " đi trước.";
  render();
  scheduleAiIfNeeded();
}

function renderHandRow(side, aiSide) {
  const row = document.createElement("div");
  row.style.display = "flex";
  row.style.flexWrap = "wrap";
  row.style.alignItems = "center";
  row.style.gap = "6px";
  row.style.fontSize = "12px";

  const theme = getSideTheme(side);
  const colorHex = THEME_ACCENT[theme] || "#164e78";
  const title = document.createElement("strong");
  title.textContent = "Quân thả · " + getSideTitle(side) + ": ";
  title.style.color = colorHex;
  row.appendChild(title);

  const list = state.hands[side];
  if (list.length === 0) {
    const empty = document.createElement("span");
    empty.textContent = "Chưa có quân";
    empty.style.color = "#78624d";
    row.appendChild(empty);
    return row;
  }

  list.forEach(function (item, idx) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "script-" + item.script;
    btn.textContent = item.nom;
    btn.title = "Thả " + item.label + " xuống ô trống";
    btn.style.minWidth = "34px";
    btn.style.height = "34px";
    btn.style.padding = "0 4px";
    btn.style.borderRadius = "50%";
    btn.style.cursor = "pointer";
    btn.style.fontWeight = "700";
    btn.style.background = "#fbf2dc";
    btn.style.color = colorHex;
    const isSelected =
      state.selectedDrop && state.selectedDrop.side === side && state.selectedDrop.index === idx;
    btn.style.border = isSelected ? "3px solid #f59e0b" : "2px solid " + colorHex;

    btn.addEventListener("click", function () {
      if (state.gameOver || state.turn !== side || state.turn === aiSide) return;
      clearSelections();
      state.selectedDrop = { side: side, index: idx };
      state.dropTargets = getDropSquares(state.board, side, item.type);
      render();
    });

    row.appendChild(btn);
  });

  return row;
}

function applyHeroImage(imgEl, heroObj, key) {
  if (imgEl.dataset.heroKey === key) return;
  imgEl.dataset.heroKey = key;
  const base = heroObj.img.replace(/\.[^.]+$/, "");
  const candidates = Array.of(base + ".jpg", base + ".png", base + ".jpeg", base + ".webp");
  let idx = 0;
  imgEl.onerror = function () {
    idx += 1;
    if (idx < candidates.length) {
      imgEl.src = candidates.at(idx);
    } else {
      imgEl.onerror = null;
      if (heroObj.fallback) imgEl.src = heroObj.fallback;
    }
  };
  imgEl.src = candidates.at(0);
}
function render() {
  const is21 = state.boardSize === "21x21";
  if (boardWrapEl) {
    if (is21) boardWrapEl.classList.add("is-21");
    else boardWrapEl.classList.remove("is-21");
  }
  const cfg = getBattleCfg();
  const topTheme = cfg.top.theme;
  const botTheme = cfg.bot.theme;
  if (subtitleEl) subtitleEl.textContent = cfg.subtitle;
  if (cardTopEl) cardTopEl.className = "elo-card theme-" + topTheme;
  if (cardBotEl) cardBotEl.className = "elo-card theme-" + botTheme;
  if (factionTopEl) factionTopEl.textContent = cfg.top.name + " (" + SCRIPT_LABELS[cfg.top.script] + ")";
  if (factionBotEl) factionBotEl.textContent = cfg.bot.name + " (" + SCRIPT_LABELS[cfg.bot.script] + ")";
  const imgLeftEl = document.getElementById("img-left");
  const imgRightEl = document.getElementById("img-right");
  const nameLeftEl = document.getElementById("hero-left-name");
  const titleLeftEl = document.getElementById("hero-left-title");
  const nameRightEl = document.getElementById("hero-right-name");
  const titleRightEl = document.getElementById("hero-right-title");
  if (cfg.heroLeft && imgLeftEl && nameLeftEl && titleLeftEl) {
    applyHeroImage(imgLeftEl, cfg.heroLeft, state.battle + "_left");
    nameLeftEl.textContent = cfg.heroLeft.name;
    titleLeftEl.textContent = cfg.heroLeft.title;
  }
  if (cfg.heroRight && imgRightEl && nameRightEl && titleRightEl) {
    applyHeroImage(imgRightEl, cfg.heroRight, state.battle + "_right");
    nameRightEl.textContent = cfg.heroRight.name;
    titleRightEl.textContent = cfg.heroRight.title;
  }
  boardEl.innerHTML = "";
  boardEl.appendChild(buildBoardSvg());
  for (let vr = 0; vr < ROWS; vr++) {
    const r = state.flipped ? ROWS - 1 - vr : vr;
    const gap = !is21 && vr >= 5 ? RIVER_GAP : 0;
    const y = PAD_Y + vr * CELL + gap;
    const lbl = document.createElement("span");
    lbl.className = "coord-label";
    lbl.textContent = ROW_LETTERS.at(r);
    lbl.style.left = "10px";
    lbl.style.top = y + "px";
    boardEl.appendChild(lbl);
  }
  for (let vc = 0; vc < COLS; vc++) {
    const c = state.flipped ? COLS - 1 - vc : vc;
    const x = PAD_X + vc * CELL;
    const lbl = document.createElement("span");
    lbl.className = "coord-label";
    lbl.textContent = String(c + 1);
    lbl.style.left = x + "px";
    lbl.style.top = is21 ? "756px" : "664px";
    boardEl.appendChild(lbl);
  }
  const river = document.createElement("div");
  river.className = "river-banner";
  const verseLeft = document.createElement("span");
  verseLeft.className = "river-verse";
  verseLeft.textContent = cfg.riverLeft;
  const riverName = document.createElement("span");
  riverName.className = "river-name";
  riverName.textContent = cfg.riverCenter;
  const verseRight = document.createElement("span");
  verseRight.className = "river-verse";
  verseRight.textContent = cfg.riverRight;
  river.appendChild(verseLeft);
  river.appendChild(riverName);
  river.appendChild(verseRight);
  boardEl.appendChild(river);
  const aiSide = getAiSide();
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const piece = state.board.at(r).at(c);
      if (!piece) continue;
      const pos = cellToXY(r, c);
      const el = document.createElement("button");
      el.type = "button";
      el.className = "piece theme-" + piece.theme;
      if (piece.hidden) {
        el.classList.add("hidden-piece");
      } else {
        if (piece.type === "thanh") el.classList.add("citadel");
        if (piece.promoted) el.classList.add("promoted");
      }
      if (state.selected && state.selected.at(0) === r && state.selected.at(1) === c) {
        el.classList.add("selected");
      }
      if (state.exitCitadel && state.exitCitadel.at(0) === r && state.exitCitadel.at(1) === c) {
        el.classList.add("selected");
      }
      if (state.lastMoveTo && state.lastMoveTo.at(0) === r && state.lastMoveTo.at(1) === c) {
        el.classList.add("last-moved");
      }
      if (piece.type === "de" && findEmperor(state.board, piece.side) && isInCheck(state.board, piece.side)) {
        el.classList.add("in-check");
      }
      el.style.left = pos.at(0) + "px";
      el.style.top = pos.at(1) + "px";
      const nomEl = document.createElement("span");
      nomEl.className = "piece-nom script-" + piece.script;
      nomEl.textContent = piece.hidden ? "隱" : piece.nom;
      if (!piece.hidden && piece.promoted && piece.nom.length >= 2) {
        nomEl.style.fontSize = is21 ? "10px" : "14px";
        nomEl.style.letterSpacing = "-1px";
      }
      el.appendChild(nomEl);
      if (!piece.hidden && piece.garrison && piece.garrison.length > 0) {
        const badge = document.createElement("span");
        badge.textContent = "+" + piece.garrison.length;
        badge.style.position = "absolute";
        badge.style.top = is21 ? "-5px" : "-6px";
        badge.style.right = is21 ? "-5px" : "-6px";
        badge.style.minWidth = is21 ? "16px" : "20px";
        badge.style.height = is21 ? "16px" : "20px";
        badge.style.padding = is21 ? "0 3px" : "0 4px";
        badge.style.borderRadius = "999px";
        badge.style.background = THEME_ACCENT[piece.theme] || "#164e78";
        badge.style.color = "#fff";
        badge.style.fontSize = is21 ? "9px" : "10px";
        badge.style.lineHeight = is21 ? "16px" : "20px";
        badge.style.fontWeight = "700";
        el.appendChild(badge);
      }
      el.addEventListener("mouseenter", function () {
        updateInspector(piece, r, c);
      });
      el.addEventListener("click", function () {
        updateInspector(piece, r, c);
        if (state.gameOver || state.turn === aiSide) return;
        const isGarrisonTarget = state.garrisonTargets.some(function (m) {
          return m.at(0) === r && m.at(1) === c;
        });
        if (state.selected && isGarrisonTarget) {
          handleEnterGarrison(state.selected.at(0), state.selected.at(1), r, c);
          return;
        }
        const canCaptureHere = state.validMoves.some(function (m) {
          return m.at(0) === r && m.at(1) === c;
        });
        if (state.selected && canCaptureHere) {
          handleMove(state.selected.at(0), state.selected.at(1), r, c);
          return;
        }
        if (piece.side === state.turn) {
          const sameSelected =
            state.selected && state.selected.at(0) === r && state.selected.at(1) === c;
          clearSelections();
          if (
            !piece.hidden &&
            piece.type === "thanh" &&
            piece.garrison &&
            piece.garrison.length > 0 &&
            !sameSelected
          ) {
            state.exitCitadel = Array.of(r, c);
            state.validMoves = getExitSquares(state.board, r, c);
          } else {
            state.selected = Array.of(r, c);
            state.validMoves = getValidMoves(state.board, r, c);
            state.garrisonTargets = getGarrisonTargets(state.board, r, c);
          }
          render();
        }
      });
      boardEl.appendChild(el);
    }
  }
  for (const m of state.validMoves) {
    const mr = m.at(0);
    const mc = m.at(1);
    const pos = cellToXY(mr, mc);
    const dot = document.createElement("div");
    dot.className = "move-dot";
    if (state.board.at(mr).at(mc)) dot.classList.add("capture");
    dot.style.left = pos.at(0) + "px";
    dot.style.top = pos.at(1) + "px";
    dot.addEventListener("click", function () {
      if (state.exitCitadel) {
        handleExitGarrison(state.exitCitadel.at(0), state.exitCitadel.at(1), mr, mc);
      } else if (state.selected) {
        handleMove(state.selected.at(0), state.selected.at(1), mr, mc);
      }
    });
    boardEl.appendChild(dot);
  }
  for (const g of state.garrisonTargets) {
    const gr = g.at(0);
    const gc = g.at(1);
    const pos = cellToXY(gr, gc);
    const ring = document.createElement("div");
    ring.className = "move-dot";
    ring.style.width = is21 ? "36px" : "56px";
    ring.style.height = is21 ? "36px" : "56px";
    ring.style.background = "rgba(245, 158, 11, 0.2)";
    ring.style.border = is21 ? "2px dashed #d97706" : "3px dashed #d97706";
    ring.style.zIndex = "5";
    ring.style.left = pos.at(0) + "px";
    ring.style.top = pos.at(1) + "px";
    ring.addEventListener("click", function () {
      if (state.selected) {
        handleEnterGarrison(state.selected.at(0), state.selected.at(1), gr, gc);
      }
    });
    boardEl.appendChild(ring);
  }
  for (const d of state.dropTargets) {
    const dr = d.at(0);
    const dc = d.at(1);
    const pos = cellToXY(dr, dc);
    const dot = document.createElement("div");
    dot.className = "move-dot";
    dot.style.background = "rgba(37, 99, 235, 0.78)";
    dot.style.left = pos.at(0) + "px";
    dot.style.top = pos.at(1) + "px";
    dot.addEventListener("click", function () {
      if (state.selectedDrop) {
        handleDrop(state.selectedDrop.index, dr, dc);
      }
    });
    boardEl.appendChild(dot);
  }
  trayEl.innerHTML = "";
  trayEl.appendChild(renderHandRow("top", aiSide));
  trayEl.appendChild(renderHandRow("bot", aiSide));
  const turnTheme = getSideTheme(state.turn);
  turnBadgeEl.className = "turn-badge theme-" + turnTheme;
  const isAiTurn = state.turn === aiSide;
  const sideLabel = getSideTitle(state.turn);
  turnBadgeEl.textContent = isAiTurn ? "Lượt: " + sideLabel + " · Máy" : "Lượt: " + sideLabel;
  msgEl.textContent = state.message;
  eloTopEl.textContent = "Ván: " + state.elo.top + " Elo";
  eloBotEl.textContent = "Ván: " + state.elo.bot + " Elo";
  citTopEl.textContent =
    "Hồ sơ: " + state.profileElo.top + " · Thành: " + state.citadels.top + "/" + state.totalCitadels;
  citBotEl.textContent =
    "Hồ sơ: " + state.profileElo.bot + " · Thành: " + state.citadels.bot + "/" + state.totalCitadels;
  undoBtnEl.disabled = state.history.length === 0;
  levelSelectEl.disabled = state.mode === "pvp";
}
if (battleSelectEl) {
  battleSelectEl.addEventListener("change", function () {
    state.battle = battleSelectEl.value;
    resetGame();
    if (state.musicOn) startMusicPlaylist(0);
  });
}
if (boardSizeSelectEl) {
  boardSizeSelectEl.addEventListener("change", function () {
    state.boardSize = boardSizeSelectEl.value;
    resetGame();
  });
}
variantSelectEl.addEventListener("change", function () {
  state.variant = variantSelectEl.value;
  resetGame();
});
modeSelectEl.addEventListener("change", function () {
  state.mode = modeSelectEl.value;
  state.flipped = state.mode === "top";
  resetGame();
});
levelSelectEl.addEventListener("change", function () {
  state.level = levelSelectEl.value;
});
soundBtnEl.addEventListener("click", function () {
  state.soundOn = !state.soundOn;
  soundBtnEl.textContent = state.soundOn ? "Âm thanh: Bật" : "Âm thanh: Tắt";
  if (state.soundOn) playSound("move");
});
if (musicBtnEl) {
  musicBtnEl.addEventListener("click", function () {
    state.musicOn = !state.musicOn;
    musicBtnEl.textContent = state.musicOn ? "Nhạc: Bật" : "Nhạc: Tắt";
    if (state.musicOn) startMusicPlaylist(state.trackIndex);
    else stopMusicPlaylist();
  });
}
if (nextTrackBtnEl) {
  nextTrackBtnEl.addEventListener("click", function () {
    if (!state.musicOn) {
      state.musicOn = true;
      if (musicBtnEl) musicBtnEl.textContent = "Nhạc: Bật";
    }
    playNextTrack();
  });
}
flipBtnEl.addEventListener("click", function () {
  state.flipped = !state.flipped;
  render();
});
undoBtnEl.addEventListener("click", handleUndo);
resetBtnEl.addEventListener("click", resetGame);
function initVietnamSideBanners() {
  const leftEl = document.getElementById("scenery-left");
  const rightEl = document.getElementById("scenery-right");
  if (leftEl) {
    applyHeroImage(leftEl, { img: "assets/luy-tre-viet-nam.jpg", fallback: "" }, "vn_bamboo");
  }
  if (rightEl) {
    applyHeroImage(rightEl, { img: "assets/co-to-quoc-viet-nam.jpg", fallback: "" }, "vn_flag");
  }
}
initVietnamSideBanners();
resetGame();