"use strict";

const bi = (vi, en) => ({ vi, en });
const captions = {
  3: bi("Chưa có tiền tố nào", "No prefixes yet"),
  4: bi("Hai số đếm bằng nhau", "Equal counts"),
  6: bi("Đọc thêm một chữ số", "Read the next bit"),
  7: bi("Chữ số 1?", "Is this a 1?"),
  8: bi("Thêm một số 1", "Read a 1"),
  10: bi("Thêm một số 0", "Read a 0"),
  12: bi("Chênh lệch tối đa 1?", "Do the counts differ by at most one?"),
  13: bi("Đếm thêm một tiền tố", "Count one more prefix"),
  15: bi("Tổng số tiền tố hợp lệ", "Valid prefix count"),
};

module.exports = function configure(lesson) {
  delete lesson.code2;
  delete lesson.code2Label;
  lesson.defaultInput = lesson.__catalog.sample[0];
  lesson.inputLabel = bi("Chuỗi nhị phân s", "Binary string s");
  lesson.statement = bi(
    "Đếm các đoạn bắt đầu từ ký tự đầu tiên có thể xếp lại để 0 và 1 xen kẽ nhau.",
    "Count nonempty prefixes whose bits can be rearranged to alternate.",
  );
  lesson.approach = [
    bi("Ghép mỗi số 0 với một số 1.", "Pair each zero with a one."),
    bi(
      "Một chữ số dư có thể đứng ở đầu. Dư hai chữ số thì buộc phải có hai chữ số giống nhau đứng cạnh nhau.",
      "One extra bit can go at the start. Two extra bits force equal neighbors.",
    ),
    bi(
      "Gặp 1 thì tăng diff, gặp 0 thì giảm. Đếm khi diff là −1, 0 hoặc 1.",
      "Increase diff for a 1 and decrease it for a 0. Count the prefix at −1, 0 or 1.",
    ),
  ];
  lesson.complexity = {
    time: "O(n)",
    space: "O(1)",
    note: bi(
      "Duyệt một lần, không cần xếp lại chuỗi.",
      "One pass. Rearrangement is only for the illustration.",
    ),
  };
  const build = lesson.builder,
    parse = lesson.liveArgs;
  lesson.liveArgs = (input) => {
    const s = typeof input === "string" && input.trim().startsWith("[") ? parse(input)[0] : input;
    if (typeof s !== "string" || !/^[01]{1,100}$/.test(s))
      throw new Error("Nhập 1–100 chữ số 0 hoặc 1 / Enter 1–100 binary digits.");
    return [s];
  };
  lesson.builder = (input) => {
    const run = build(JSON.stringify(lesson.liveArgs(input)));
    for (const step of run.steps) {
      const { line, branch } = step.catalogLessonView;
      const caption = line === 6 && !branch ? bi("Đã đọc hết chuỗi", "End of string") : captions[line];
      step.title = bi(`Dòng ${line} · ${caption.vi}`, `Line ${line} · ${caption.en}`);
      step.vars = step.vars.filter((item) => item.name !== "self");
    }
    return run;
  };
};
