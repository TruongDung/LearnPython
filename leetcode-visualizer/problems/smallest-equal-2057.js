"use strict";

const bi = (vi, en) => ({ vi, en });

function caption({ line, branch, locals: { i, digit, value } }) {
  switch (line) {
    case 3:
      return branch
        ? bi(`Xét nums[${i}] = ${value}`, `Check nums[${i}] = ${value}`)
        : bi("Đã duyệt hết mảng", "End of array");
    case 4:
      return bi(`Chữ số cuối của ${i} là ${digit}`, `The last digit of ${i} is ${digit}`);
    case 5:
      return branch
        ? bi(`${digit} = ${value} · Khớp`, `${digit} = ${value} · Match`)
        : bi(`${digit} ≠ ${value} · Xét tiếp`, `${digit} ≠ ${value} · Keep scanning`);
    case 6:
      return bi(`Trả về chỉ số đầu tiên khớp · ${i}`, `Return the first matching index · ${i}`);
    case 8:
      return bi("Không có vị trí khớp", "No matching index");
  }
}

module.exports = function configure(lesson) {
  const { liveArgs, builder } = lesson;
  lesson.titleVi = bi("Chỉ số nhỏ nhất có chữ số cuối bằng giá trị", lesson.title.en);
  lesson.inputLabel = bi("[nums] · 1–80 chữ số", "[nums] · 1–80 digits");
  lesson.statement = bi(
    "Tìm chỉ số i nhỏ nhất sao cho i % 10 = nums[i]. Trả về -1 nếu không có.",
    "Find the smallest index i where i % 10 equals nums[i]. Return -1 if none exists.",
  );
  lesson.approach = [
    bi(
      "Duyệt từ trái sang phải. i % 10 lấy chữ số cuối của i.",
      "Scan from left to right. i % 10 gives the last digit of i.",
    ),
    bi("Khi chữ số đó bằng nums[i], trả về i ngay.", "As soon as that digit equals nums[i], return i."),
  ];
  lesson.complexity = {
    time: "O(n)",
    space: "O(1)",
    note: bi("Tối đa n lần so sánh.", "At most n comparisons."),
  };
  lesson.liveArgs = (input) => {
    const [nums] = liveArgs(input);
    if (!Array.isArray(nums) || !nums.length || !nums.every((n) => Number.isInteger(n) && n >= 0 && n <= 9))
      throw new RangeError("#2057 · [[4, 1, 2]] · 0 ≤ nums[i] ≤ 9");
    return [nums];
  };
  lesson.builder = (input) => {
    lesson.liveArgs(input);
    const run = builder(input);
    for (const step of run.steps) {
      const v = step.catalogLessonView;
      const title = caption(v);
      step.title = bi(`Dòng ${v.line} · ${title.vi}`, `Line ${v.line} · ${title.en}`);
      step.vars = step.vars.filter((item) => item.name !== "self");
    }
    return run;
  };
};
