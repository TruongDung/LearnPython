"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const code = `class Solution:
    def minMoves(self, start, target):
        row, col = start
        tr, tc = target
        moves = 0

        stop = 8
        if col == tc and row <= tr:
            stop = tr

        while row < stop:
            step = 1
            if row == 2 and stop >= 4:
                step = 2
            row, moves = row + step, moves + 1

        if (row, col) == (tr, tc):
            return moves

        dr = 8 - tr
        dc = abs(tc - col)
        if dr == 0 or dc == 0:
            return moves + 1
        if dr == dc:
            return moves + 1
        if (dr, dc) in ((1, 2), (2, 1)):
            return moves + 1

        return moves + 2`.split("\n");

const titles = {
  3: bi("Vị trí quân tốt", "Pawn position"),
  4: bi("Ô đích", "Target square"),
  5: bi("Bắt đầu đếm nước", "Start counting moves"),
  7: bi("Hàng phong cấp", "Promotion rank"),
  8: bi("Đích ở phía trước, cùng cột?", "Same column and not behind?"),
  9: bi("Dừng ngay tại đích", "Stop at the target"),
  11: bi("Còn cần tiến lên?", "Still moving forward?"),
  12: bi("Tiến một ô", "One square forward"),
  13: bi("Có thể đi hai ô?", "Can the pawn advance two squares?"),
  14: bi("Đi hai ô trong một nước", "Two squares in one move"),
  15: bi("Di chuyển và đếm một nước", "Advance and count one move"),
  17: bi("Đã tới đích?", "At the target?"),
  18: bi("Đến đích bằng tốt", "Pawn reaches the target"),
  20: bi("Chênh lệch hàng", "Row difference"),
  21: bi("Chênh lệch cột", "Column difference"),
  22: bi("Xe đi thẳng tới đích?", "Can a rook reach it in one move?"),
  23: bi("Xe đi thẳng", "Straight rook move"),
  24: bi("Đích nằm trên đường chéo?", "Target on a diagonal?"),
  25: bi("Tượng đi chéo", "Diagonal bishop move"),
  26: bi("Mã nhảy chữ L tới đích?", "Can a knight jump to the target?"),
  27: bi("Mã nhảy chữ L", "L-shaped knight jump"),
  29: bi("Hậu đổi cột rồi đổi hàng", "Queen changes column, then row"),
};

function liveArgs(input) {
  const fail = () => {
    throw new RangeError("#4143 · [[2,1],[6,2]] · 2 ≤ startRow ≤ 8 · 1 ≤ startCol, targetRow, targetCol ≤ 8");
  };
  let args = input;
  if (typeof input === "string") {
    try {
      args = JSON.parse(input);
    } catch {
      fail();
    }
  }
  if (
    !Array.isArray(args) ||
    args.length !== 2 ||
    !args.every(
      (point) =>
        Array.isArray(point) &&
        point.length === 2 &&
        point.every((n) => Number.isInteger(n) && n >= 1 && n <= 8),
    ) ||
    args[0][0] < 2
  )
    fail();
  return args;
}

function builder(input) {
  const args = liveArgs(input);
  const [start, target] = args;
  const { events, answer } = runTrace({
    method: "minMoves",
    code: code.join("\n"),
    args,
    engine: "native",
    captureFrames: false,
  });
  const trail = [start[0]];
  const tests = { 22: "rook", 24: "bishop", 26: "knight" };
  const options = {};
  const steps = events.map(({ line, locals, branch, returning: final }) => {
    if (line === 15) trail.push(locals.row);
    if (tests[line]) options[tests[line]] = branch;
    if (line === 29) options.queen = true;
    const piece = tests[line] ?? { 23: "rook", 25: "bishop", 27: "knight", 29: "queen" }[line] ?? "pawn";
    const vars = Object.entries(locals).map(([name, value]) => ({ name, value, rawValue: value }));
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      title: titles[line],
      note: bi("", ""),
      vars,
      final,
      walkView: {
        id: 4143,
        line,
        start,
        target,
        trail: [...trail],
        piece,
        options: { ...options },
        stop: locals.stop,
        step: line >= 12 && line <= 14 ? locals.step : null,
        moves: locals.moves ?? 0,
        dr: locals.dr,
        dc: locals.dc,
        final,
        answer: final ? answer : null,
        milestone: line === 9 || line === 14 || line === 15 || line === 20 || !!tests[line],
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Minimum Moves to Reach Target With a Pawn";
module.exports = {
  4143: {
    id: 4143,
    slug: "minimum-moves-to-reach-target-with-a-pawn",
    difficulty: "hard",
    premium: true,
    title: bi(title, title),
    titleVi: bi("Số nước ít nhất để tốt tới đích", title),
    category: { key: "math", vi: "Toán học", en: "Math" },
    tags: [
      { key: "simulation", vi: "Mô phỏng", en: "Simulation" },
      { key: "geometry", vi: "Hình học", en: "Geometry" },
    ],
    inputKind: "string",
    defaultInput: "[[2,1],[6,2]]",
    extraParams: [],
    inputLabel: bi("[Vị trí tốt, đích] · [hàng, cột]", "[Pawn, target] · [row, column]"),
    statement: bi(
      "Tốt chỉ tiến thẳng. Từ hàng 2, nước đầu có thể đi hai ô. Tới hàng 8, tốt được phong thành xe, tượng, mã hoặc hậu. Cần ít nhất mấy nước để đến đích?",
      "A pawn advances straight up and may open with two squares from row 2. On row 8 it becomes a rook, bishop, knight or queen. Find the fewest moves to the target.",
    ),
    approach: [
      bi(
        "Nếu đích cùng cột và không ở phía sau, dừng tại đích. Nếu không, tốt phải lên hàng 8.",
        "Stop directly at a target in the same column at or ahead of the pawn. Otherwise advance to row 8.",
      ),
      bi(
        "Từ hàng 2, đi hai ô nếu không vượt điểm dừng. Phong cấp không tốn nước.",
        "From row 2, take two squares unless that would overshoot. Promotion costs no extra move.",
      ),
      bi(
        "Xe đi thẳng, tượng đi chéo, mã nhảy chữ L. Nếu cả ba đều không tới trong một nước, hậu đi ngang rồi dọc trong hai nước.",
        "Try a straight rook move, a diagonal bishop move or a knight jump. Otherwise a queen reaches the target in two moves, across then down.",
      ),
    ],
    complexity: {
      time: "O(1)",
      space: "O(1)",
      note: bi(
        "Tối đa 5 nước tốt và 2 nước sau phong cấp trên bàn 8 × 8.",
        "At most 5 pawn moves and 2 more after promotion on the 8 × 8 board.",
      ),
    },
    code,
    debugMode: "line-by-line",
    liveArgs,
    builder,
  },
};
