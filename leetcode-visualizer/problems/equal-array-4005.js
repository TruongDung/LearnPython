"use strict";

const bi = (vi, en) => ({ vi, en });
const captions = {
  3: bi("Mọi số đều là 1?", "All ones?"),
  4: bi("Đã bằng nhau", "Already equal"),
  6: bi("Mỗi số nhân một lần là đủ", "At most one multiplication per number"),
  7: bi("Chọn đích", "Pick a target"),
  8: bi("Có thể chọn 1 không?", "Can we target 1?"),
  9: bi("Không thể chia để về 1", "Division cannot reach 1"),
  11: bi("Đếm lại từ 0", "Reset the cost"),
  12: bi("Chọn phần tử", "Pick a number"),
  13: bi("Đã bằng đích?", "Already at the target?"),
  14: bi("Giữ nguyên", "Keep this value"),
  16: bi("Chia thẳng về đích?", "Divide directly?"),
  17: bi("Chia một lần", "Divide once"),
  18: bi("Nhân thẳng tới đích?", "Multiply directly?"),
  19: bi("Nhân một lần", "Multiply once"),
  21: bi("Nhân rồi chia", "Multiply, then divide"),
  23: bi("So sánh với chi phí thấp nhất", "Compare with the best cost"),
  25: bi("Số phép ít nhất", "Minimum operations"),
};

module.exports = function configure(lesson) {
  lesson.premium = true;
  delete lesson.code2;
  delete lesson.code2Label;
  lesson.statement = bi(
    "Mỗi lượt nhân một phần tử với số nguyên lớn hơn 1 hoặc chia hết cho một ước lớn hơn 1 và nhỏ hơn nó. Cần ít nhất bao nhiêu lượt để mọi phần tử bằng nhau?",
    "Multiply one element by an integer greater than 1 or divide it by a proper divisor greater than 1. Minimize the operations to make all values equal.",
  );
  lesson.approach = [
    bi(
      "Tích của tất cả phần tử là một đích chung. Mỗi số cần nhiều nhất một phép nhân.",
      "The product of all entries is a common target. Each value needs at most one multiplication.",
    ),
    bi(
      "Muốn ít hơn n phép, ít nhất một số phải giữ nguyên. Thử từng giá trị có sẵn, trừ 1 nếu có số khác 1.",
      "Beating n moves requires keeping a value. Try the existing targets, excluding 1 unless all values are 1.",
    ),
    bi(
      "Đã bằng nhau tốn 0. Chia hết theo một chiều tốn 1. Nếu không, nhân lên bội chung rồi chia về đích.",
      "Equal costs 0. Divisibility in either direction costs 1. Otherwise multiply to a common multiple and divide back.",
    ),
  ];
  lesson.complexity = {
    time: "O(n × d)",
    space: "O(d)",
    note: bi("d là số giá trị phân biệt.", "d is the number of distinct values."),
  };
  const build = lesson.builder;
  lesson.builder = (input) => {
    const [nums] = lesson.liveArgs(input);
    if (!Array.isArray(nums) || !nums.length || !nums.every((x) => Number.isSafeInteger(x) && x > 0))
      throw new Error("Nhập mảng số nguyên dương / Enter a positive integer array · [[6,12,8]]");
    const run = build(input);
    let scores = [],
      winner = null;
    for (const step of run.steps) {
      const v = step.catalogLessonView,
        { line, locals: x, branch } = v;
      if (line === 23) {
        scores = [...scores, { target: x.target, cost: x.cost }];
        // Prefer an actual array value when it ties the n-operation bound.
        if (x.cost === x.best && (winner === null || x.cost < winner.cost)) winner = scores.at(-1);
      }
      v.comparison = { scores, winner };
      const caption =
        line === 7 && !branch
          ? bi("Đã thử hết các đích", "All targets tested")
          : line === 12 && !branch
            ? bi("Đã xét hết mảng", "Array complete")
            : captions[line];
      step.title = bi(`Dòng ${line} · ${caption.vi}`, `Line ${line} · ${caption.en}`);
      step.vars = step.vars.filter((item) => item.name !== "self");
    }
    return run;
  };
};
