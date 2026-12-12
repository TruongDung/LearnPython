"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const letter = index => String.fromCharCode(97 + index);

const labels = {
  3: ["size", "Đọc độ dài", "Read the length"],
  4: ["count-init", "Khởi tạo bộ đếm", "Initialize the counts"],
  5: ["count-read", "Lấy chữ tiếp theo", "Read the next letter"],
  6: ["count-add", "Tăng bộ đếm", "Increase the count"],
  8: ["odd", "Tìm các chữ có số lần lẻ", "Find letters with odd counts"],
  9: ["odd-check", "Có quá một chữ lẻ?", "More than one odd count?"],
  10: ["impossible", "Không ghép được palindrome", "No palindrome can be formed"],
  12: ["center", "Đặt chữ lẻ vào giữa", "Set the center letter"],
  13: ["split", "Chia tần suất thành các cặp", "Turn counts into pairs"],
  14: ["half-size", "Đo độ dài nửa trái", "Measure the left half"],
  16: ["mirror-rule", "Định nghĩa cách phản chiếu", "Define the mirror function"],
  17: ["mirror", "Phản chiếu nửa trái", "Mirror the left half"],
  19: ["left-init", "Tạo nửa trái rỗng", "Start an empty left half"],
  20: ["index-init", "Bắt đầu tại i = 0", "Start at i = 0"],
  21: ["match-check", "Còn cặp khớp target[i]?", "Is a pair matching target[i] available?"],
  22: ["match", "Đặt một cặp khớp target", "Place a pair matching target"],
  23: ["consume", "Lấy cặp khỏi kho", "Remove the pair from the pool"],
  24: ["advance", "Tiến sang ô kế", "Advance to the next slot"],
  26: ["half-check", "Đã khớp hết nửa trái?", "Did the entire left half match?"],
  27: ["candidate", "Dựng palindrome", "Build the palindrome"],
  28: ["compare", "So toàn chuỗi với target", "Compare the whole string with target"],
  29: ["answer", "Trả về palindrome", "Return the palindrome"],
  30: ["backtrack", "Lùi một ô", "Move one slot back"],
  31: ["bounds", "Có còn ô để tăng?", "Is there a slot left to increase?"],
  32: ["restore", "Trả cặp vào kho", "Restore the pair to the pool"],
  33: ["pop", "Bỏ cặp khỏi bản dựng", "Remove the pair from the draft"],
  35: ["backtrack-check", "Còn vị trí để thử?", "Is there a position left to try?"],
  36: ["pivot", "Đọc chữ tại target[i]", "Read the letter at target[i]"],
  37: ["next-letter", "Duyệt chữ lớn hơn", "Scan larger letters"],
  38: ["available", "Kiểm tra cặp còn lại", "Check if the pair is available"],
  39: ["bump", "Đặt cặp lớn hơn", "Place a larger pair"],
  40: ["consume", "Lấy cặp khỏi kho", "Remove the pair from the pool"],
  41: ["suffix", "Điền phần còn lại tăng dần", "Fill the remaining slots in order"],
  42: ["answer", "Trả về palindrome", "Return the palindrome"],
  43: ["backtrack", "Lùi một ô", "Move one slot back"],
  44: ["restore-check", "Còn cặp để trả lại?", "Is there a pair to restore?"],
  45: ["restore", "Trả cặp vào kho", "Restore the pair to the pool"],
  46: ["pop", "Bỏ cặp khỏi bản dựng", "Remove the pair from the draft"],
  47: ["no-answer", "Không có palindrome lớn hơn", "No greater palindrome exists"],
};

function readArguments(input, params) {
  const s = String(input ?? "");
  const target = String(params?.target ?? "");
  if (!/^[a-z]+$/.test(s) || !/^[a-z]+$/.test(target) || s.length !== target.length) {
    throw new Error("s và target phải cùng độ dài và chỉ chứa chữ thường a–z. / Use equal-length strings of a–z.");
  }
  if (s.length > 14) throw new Error("Tối đa 14 chữ mỗi chuỗi. / Use at most 14 letters per string.");
  return [s, target];
}

function attachPalindrome3734(lesson) {
  return Object.assign(lesson, {
    liveArgs: readArguments,
    debugMode: "line-by-line",
    builder(input, params) {
      const [s, target] = readArguments(input, params);
      const { events, answer } = runTrace({
        code: lesson.code.join("\n"), method: "lexPalindromicPermutation", args: [s, target],
        maxEvents: 700, failOnTruncate: true,
      });
      const m = Math.floor(s.length / 2);
      let sourceIndex = -1;
      const steps = events.map((frame, j) => {
        const { line, branch } = frame;
        const locals = { ...frame.outer, ...frame.locals };
        const { cnt, odd, half, middle, i, nxt, tail } = locals;
        const final = j === events.length - 1;
        let [event, vi, en] = labels[line];
        if (line === 5) {
          if (branch) sourceIndex++;
          else [event, vi, en] = ["count-end", "Đã đếm hết chuỗi s", "Finished counting s"];
        }
        if (final && line === 31) [event, vi, en] = labels[47];
        const left = (locals.left ?? []).slice(0, m);
        const halfDraft = Array.isArray(left) ? left.join("") + (tail ?? "") : left;
        const candidate = final ? answer :
          line === 17 ? frame.returned : line === 27 || line === 28 ? locals.candidate : "";
        const difference = candidate ? [...candidate].findIndex((ch, index) => ch !== target[index]) : -1;
        const draft = Array(s.length).fill("");
        [...halfDraft].forEach((ch, index) => {
          draft[index] = ch;
          draft[s.length - 1 - index] = ch;
        });
        if (middle) draft[m] = middle;
        const scanning = (line === 37 && branch) || (line >= 38 && line <= 40);
        const activeIndex = !candidate && !final && i >= 0 && i < m ? i : -1;
        const focusLetter = scanning ? letter(nxt) : activeIndex >= 0 ? target[activeIndex] : null;
        return {
          arr: [], highlight: [], mark: [], codeLines: [line], final,
          title: bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`), note: bi("", ""),
          vars: Object.entries(locals)
            .filter(([name]) => !["s", "target", "build"].includes(name))
            .map(([name, value]) => ({ name, value, rawValue: value })),
          palindrome3734View: {
            s, target, event, branch, draft, candidate, difference, focusLetter, activeIndex,
            sourceIndex: event === "count-read" || event === "count-add" ? sourceIndex : -1,
            counts: cnt ?? null, odd: odd?.map(letter) ?? null, pool: half ?? null,
          },
        };
      });
      return { original: s, target, answer, steps };
    },
  });
}

module.exports = { attachPalindrome3734 };
