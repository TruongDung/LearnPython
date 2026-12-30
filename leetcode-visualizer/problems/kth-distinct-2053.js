"use strict";

const bi = (vi, en) => ({ vi, en });
const captions = {
  3: bi("Tạo bảng đếm", "Start the frequency table"),
  4: bi("Đọc chuỗi tiếp theo", "Read the next string"),
  5: bi("Tăng số lần xuất hiện", "Increment the frequency"),
  7: bi("Duyệt lại từ trái sang phải", "Scan again in array order"),
  8: bi("Chuỗi này có lặp lại?", "Does this string repeat?"),
  9: bi("Bỏ qua chuỗi lặp", "Skip a repeated string"),
  11: bi("Giữ chuỗi xuất hiện đúng một lần", "Keep a string that occurs once"),
  12: bi("Đã đủ k chuỗi?", "Reached the requested rank?"),
  13: bi("Đúng thứ tự cần tìm", "Requested rank reached"),
  15: bi("Không đủ chuỗi, trả về chuỗi rỗng", "Too few matches, return the empty string"),
};

module.exports = function configure(lesson) {
  const { builder, liveArgs } = lesson;
  lesson.titleVi = bi("Chuỗi thứ k xuất hiện đúng một lần", lesson.title.en);
  lesson.inputLabel = bi("[arr, k] · tối đa 80 chuỗi", "[arr, k] · up to 80 strings");
  lesson.statement = bi(
    'Giữ các chuỗi xuất hiện đúng một lần, theo thứ tự ban đầu. Trả về chuỗi thứ k, hoặc "" nếu không đủ.',
    'Keep strings that occur exactly once in their original order. Return the kth one, or "" if there are too few.',
  );
  lesson.approach = [
    bi("Đếm số lần xuất hiện của từng chuỗi.", "Count occurrences of each string."),
    bi(
      "Duyệt lại mảng. Chỉ giảm k khi số lần xuất hiện bằng 1.",
      "Scan again. Decrease k only when the count is 1.",
    ),
    bi("Khi k về 0, trả về chuỗi đang xét.", "Return the current string when k reaches zero."),
  ];
  lesson.complexity = {
    time: "O(n)",
    space: "O(u)",
    note: bi(
      "n chuỗi, u khóa trong bảng đếm. Mỗi chuỗi dài tối đa 5 ký tự.",
      "n strings and u frequency keys. Each string has at most 5 characters.",
    ),
  };
  lesson.liveArgs = (input) => {
    const [arr, k] = liveArgs(input);
    if (
      !Array.isArray(arr) ||
      !arr.every((word) => typeof word === "string" && /^[a-z]{1,5}$/.test(word)) ||
      !Number.isInteger(k) ||
      k < 1 ||
      k > arr.length
    )
      throw new RangeError('#2053 · [["ab","cd","ab"],1] · 1 ≤ k ≤ n · a–z, 1–5');
    return [arr, k];
  };
  lesson.builder = (input) => {
    lesson.liveArgs(input);
    const run = builder(input);
    // A repeated word does not identify its position. Advance only on a
    // successful iteration and reset between the two Python loops.
    let index = -1;
    let picked = [];
    for (const step of run.steps) {
      const v = step.catalogLessonView;
      const { line, branch } = v;
      const loop = line === 4 || line === 7;
      const exhausted = loop && !branch;
      if (loop) index = branch ? index + 1 : -1;
      if (line === 11) picked = [...picked, index];
      v.distinct = { index, picked };
      const label = exhausted ? bi("Đã duyệt hết mảng", "End of array") : captions[line];
      step.title = bi(`Dòng ${line} · ${label.vi}`, `Line ${line} · ${label.en}`);
      step.vars = step.vars.filter((item) => item.name !== "self");
    }
    return run;
  };
};
