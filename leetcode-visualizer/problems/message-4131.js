"use strict";
const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });

const code = `class Solution:
    def decryptMessage(self, s: str) -> str:
        words = []
        base = ord("a")

        for token in s.split():
            word, key = token.split("#")
            shift = int(key) % 26
            letters = []

            for ch in word:
                index = ord(ch) - base
                dest = (index - shift) % 26
                letters.append(chr(base + dest))

            words.append("".join(letters))

        return " ".join(words)`.split("\n");

function liveArgs(input) {
  if (
    typeof input !== "string" ||
    input.length < 1 ||
    input.length > 100000 ||
    !input.split(" ").every((token) => /^[a-z]+#(?:[1-9]\d{0,8}|1000000000)$/.test(token))
  ) {
    throw new RangeError("#4131 · az#2 bcd#27 · 1 ≤ key ≤ 10⁹ · 1 ≤ len(s) ≤ 100000");
  }
  return [input];
}

function builder(input) {
  const args = liveArgs(input);
  const tokens = input.split(" ");
  const parts = tokens.map((token) => token.split("#"));
  const labels = parts.map(([word, key]) => (word.length > 9 ? word.slice(0, 9) + "…" : word) + "#" + key);
  const long = input.length > 180;
  const { events, answer, trace } = runTrace({
    code: code.join("\n"),
    method: "decryptMessage",
    args,
    maxEvents: 1000,
    summarizeLocals: long ? { s: 0, word: 0, token: 0, letters: 0, words: 0 } : { s: 0 },
  });
  let tokenIndex = -1,
    offset = -1,
    prefix = "",
    letters = "";
  const steps = events.map(({ line, locals, branch, returning }) => {
    if (line === 6 && branch) {
      tokenIndex++;
      offset = -1;
      letters = "";
    }
    if (line === 11 && branch) offset++;
    if (line === 14) letters += String.fromCharCode(97 + locals.dest);
    if (line === 16) prefix += (prefix ? " " : "") + letters;
    const finished = returning || (line === 6 && !branch);
    const current = returning ? tokens.length - 1 : Math.max(0, tokenIndex);
    const [word, key] = parts[current];
    const focused = !finished && ((line === 11 && branch) || (line >= 12 && line <= 14));
    const title = returning
      ? bi("Thông điệp", "Message")
      : line === 8
        ? bi("Rút gọn số bước", "Reduce the shift")
        : focused
          ? bi("Dịch chữ cái", "Shift the letter")
          : line === 16
            ? bi("Ghép từ", "Save the word")
            : bi("Tách từ và khóa", "Read a token");
    // Use a narrow window even when a single token spans the entire input.
    const start = Math.max(0, Math.min(offset - 4, word.length - 9));
    const lo = Math.max(0, Math.min(current - 1, tokens.length - 3));
    const shown = returning
      ? answer
      : line === 16 || finished
        ? prefix
        : [prefix, letters].filter(Boolean).join(" ");
    return {
      arr: [],
      codeLines: [line],
      codeBlock: 1,
      final: returning,
      title,
      note:
        returning && trace.truncated
          ? bi(
              "Đã rút gọn các bước giữa. Kết quả tính trên toàn chuỗi.",
              "Middle steps omitted. The result uses the entire message.",
            )
          : bi("", ""),
      vars: Object.entries(locals).map(([name, value]) => ({ name, value, rawValue: value })),
      messageView: {
        id: 4131,
        line,
        tokenIndex,
        current,
        lo,
        count: tokens.length,
        tokens: labels.slice(lo, lo + 3),
        word: word.slice(start, start + 9),
        start,
        length: word.length,
        key: Number(key),
        shift: line >= 8 && line <= 16 ? locals.shift : null,
        focus: focused ? offset - start : null,
        dest: (focused && line >= 13) || (line === 11 && !branch) || line === 16 ? locals.dest : null,
        output: shown.length > 60 ? "…" + shown.slice(-59) : shown,
        truncated: trace.truncated,
        finished,
      },
    };
  });
  return { original: input, steps, answer };
}

module.exports = {
  4131: {
    id: 4131,
    slug: "decrypt-the-message",
    difficulty: "medium",
    title: bi("Decrypt the Message", "Decrypt the Message"),
    titleVi: bi("Giải mã thông điệp", "Decrypt the Message"),
    category: { key: "string", vi: "Chuỗi", en: "String" },
    tags: [{ key: "simulation", vi: "Mô phỏng", en: "Simulation" }],
    inputKind: "string",
    defaultInput: "az#2 bcd#27",
    extraParams: [],
    inputLabel: bi("Thông điệp · từ#khóa", "Message · word#key"),
    statement: bi(
      "Mỗi từ có khóa sau dấu #. Lùi từng chữ cái theo khóa của từ đó. Trước a là z. Ghép các từ theo thứ tự cũ, cách nhau một dấu cách.",
      "Each word carries its own shift after #. Move its letters backward, wrapping from a to z. Join the words in order with one space.",
    ),
    approach: [
      bi("Tách từ và khóa tại dấu #.", "Split each token at #."),
      bi(
        "Một vòng có 26 chữ cái. Khóa 27 tương đương lùi 1 bước.",
        "A full turn has 26 letters. A shift of 27 leaves one step.",
      ),
      bi(
        "Đánh số từ a = 0. Vị trí mới là (vị trí − khóa) % 26.",
        "Number letters from a = 0. The new index is (index − key) % 26.",
      ),
    ],
    complexity: {
      time: "O(n)",
      space: "O(n)",
      note: bi(
        "n là độ dài chuỗi. Sau 1.000 bước, hình chuyển tới kết quả đầy đủ.",
        "n is the message length. After 1,000 steps, the replay jumps to the full result.",
      ),
    },
    code,
    debugMode: "line-by-line",
    liveArgs,
    builder,
  },
};
