"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const code = `class Solution:
    def calculateScore(self, word, chars, limits):
        remaining = dict(zip(chars, limits))
        score = 0

        for i, ch in enumerate(word):
            if remaining.get(ch, 0) == 0:
                continue

            remaining[ch] -= 1
            score += 1

        return score`.split("\n");

const titles = {
  3: bi("Số lượt tính điểm của mỗi chữ", "Scoring limits by letter"),
  4: bi("Bắt đầu từ 0 điểm", "Start with zero points"),
  6: bi("Đọc chữ tiếp theo", "Read the next letter"),
  7: bi("Chữ này còn lượt tính điểm không?", "Can this letter still score?"),
  8: bi("Bỏ qua chữ này", "Skip this letter"),
  10: bi("Dùng một lượt", "Use one slot"),
  11: bi("Cộng một điểm", "Add one point"),
  13: bi("Tổng điểm", "Total score"),
};

function liveArgs(input) {
  const fail = () => {
    throw new RangeError(
      '#4148 · ["aabbc","abc",[2,1,3]] · a–z · 1 ≤ |word|, limits[i] ≤ 100 · |chars| = |limits|',
    );
  };
  let args = input;
  if (typeof input === "string") {
    try {
      args = JSON.parse(input);
    } catch {
      fail();
    }
  }
  if (!Array.isArray(args) || args.length !== 3) fail();
  const [word, chars, limits] = args;
  if (
    typeof word !== "string" ||
    !/^[a-z]{1,100}$/.test(word) ||
    typeof chars !== "string" ||
    !/^[a-z]{1,26}$/.test(chars) ||
    new Set(chars).size !== chars.length ||
    !Array.isArray(limits) ||
    limits.length !== chars.length ||
    !limits.every((n) => Number.isInteger(n) && n >= 1 && n <= 100)
  )
    fail();
  return args;
}

function builder(input) {
  const args = liveArgs(input);
  const [word, chars, limits] = args;
  const { events, answer } = runTrace({
    code: code.join("\n"),
    method: "calculateScore",
    engine: "native",
    args,
    captureFrames: false,
    maxEvents: 500,
  });
  const points = Array(word.length).fill(null);
  const steps = events.map(({ line, locals, branch, returning: final }) => {
    const complete = final || (line === 6 && !branch);
    const index = !complete && line >= 6 ? locals.i : null;
    const ch = index == null ? null : word[index];
    const rejected = line === 8 || (line === 7 && branch);
    if (line === 8) points[index] = 0;
    if (line === 11) points[index] = 1;
    const rules = Array.from(chars, (letter, i) => ({
      letter,
      limit: limits[i],
      remaining: locals.remaining[letter],
    }));
    const vars = Object.entries(locals).map(([name, value]) => ({ name, value, rawValue: value }));
    return {
      arr: [],
      codeBlock: 1,
      codeLines: [line],
      vars,
      final,
      note: bi("", ""),
      title: complete ? titles[13] : titles[line],
      walkView: {
        id: 4148,
        line,
        word,
        index,
        ch,
        rules,
        points: points.slice(),
        rejected,
        score: locals.score ?? 0,
        complete,
        final,
        milestone: line === 8 || line === 11,
      },
    };
  });
  return { original: input, steps, answer };
}

const title = "Total Character Score";
module.exports = {
  4148: {
    id: 4148,
    slug: "total-character-score",
    difficulty: "easy",
    title: bi(title, title),
    titleVi: bi("Tổng điểm các ký tự", title),
    category: { key: "string", vi: "Chuỗi", en: "String" },
    tags: [
      { key: "hashmap", vi: "Hash Map", en: "Hash Map" },
      { key: "counting", vi: "Đếm", en: "Counting" },
    ],
    inputKind: "string",
    defaultInput: '["aabbc","abc",[2,1,3]]',
    extraParams: [],
    inputLabel: bi("[Chuỗi, chữ được tính điểm, giới hạn]", "[word, chars, limits]"),
    statement: bi(
      "Mỗi chữ trong chars được cộng 1 điểm cho mỗi lần xuất hiện đến khi hết lượt. Chữ khác được 0 điểm.",
      "Each listed letter earns one point per occurrence until its limit runs out. Other letters earn zero.",
    ),
    approach: [
      bi(
        "Mỗi chữ có số lượt riêng. Dùng hết lượt của b không ảnh hưởng tới a.",
        "Each letter has its own limit. Using up b leaves a unchanged.",
      ),
      bi(
        "Ghép chars[i] với limits[i] để tạo bảng remaining.",
        "Pair chars[i] with limits[i] to build remaining.",
      ),
      bi(
        "Duyệt word từ trái sang phải. Nếu chữ còn lượt, trừ một lượt rồi cộng một điểm.",
        "Scan word from left to right. If a slot is available, consume it and add a point.",
      ),
    ],
    complexity: {
      time: "O(n + m)",
      space: "O(m)",
      note: bi(
        "Duyệt n chữ trong word, lưu m giới hạn cho tối đa 26 chữ cái.",
        "Read n letters in word and store m limits for at most 26 letters.",
      ),
    },
    code,
    debugMode: "line-by-line",
    liveArgs,
    builder,
  },
};
