"use strict";

const bi = (vi, en) => ({ vi, en });
const titles = {
  3: bi("Tìm số loại chữ tối đa", "Find the maximum number of distinct letters"),
  4: bi("Bắt đầu từ 0 đoạn", "Start with zero matches"),
  6: bi("Chọn số chữ khác nhau", "Choose the number of distinct letters"),
  7: bi("Tính độ dài cửa sổ", "Set the window size"),
  8: bi("Xóa bảng tần suất", "Clear the frequency table"),
  9: bi("Chưa có chữ nào đủ số lần", "Reset the number of exact counts"),
  10: bi("Đặt biên trái ở đầu chuỗi", "Start at the first character"),
  12: bi("Đọc chữ tiếp theo", "Read the next letter"),
  13: bi("Thêm chữ bên phải", "Add the right letter"),
  14: bi("Chữ vừa thêm đã đủ số lần?", "Did this letter reach the target?"),
  15: bi("Thêm một chữ vừa đủ", "One more exact count"),
  16: bi("Vừa vượt mục tiêu?", "Just over the target?"),
  17: bi("Chữ này đã thừa một lần", "This letter now occurs once too often"),
  19: bi("Cửa sổ quá dài?", "Is the window too wide?"),
  20: bi("Chọn chữ cần bỏ", "Select the outgoing letter"),
  21: bi("Bỏ một lần xuất hiện bên trái", "Remove the left occurrence"),
  22: bi("Sau khi bỏ, số lần vừa đủ?", "Back to the target?"),
  23: bi("Chữ này đã vừa đủ trở lại", "This letter matches again"),
  24: bi("Vừa giảm xuống dưới mục tiêu?", "Just below the target?"),
  25: bi("Bớt một chữ từng vừa đủ", "One fewer exact count"),
  26: bi("Dịch biên trái sang phải", "Advance the left boundary"),
  28: bi("Đủ số chữ có tần suất đúng?", "Enough letters with exact counts?"),
  29: bi("Đếm thêm một đoạn", "Count this substring"),
  31: bi("Tổng số đoạn hợp lệ", "Total matching substrings"),
};

module.exports = function configure(lesson) {
  const { builder, liveArgs } = lesson;
  lesson.titleVi = bi("Đếm chuỗi con có tần suất bằng nhau", lesson.title.en);
  lesson.inputLabel = bi('["chuỗi", count] · chữ thường a–z', '["string", count] · lowercase a–z');
  lesson.statement = bi(
    "Đếm các đoạn liên tiếp mà mỗi chữ có mặt trong đoạn xuất hiện đúng count lần.",
    "Count substrings in which every letter present occurs exactly count times.",
  );
  lesson.approach = [
    bi(
      "Với k chữ khác nhau, độ dài bắt buộc là k × count.",
      "With k distinct letters the length must be k × count.",
    ),
    bi(
      "Khi trượt cửa sổ, chỉ cập nhật chữ đi vào và chữ đi ra. matched đếm số chữ xuất hiện đúng count lần.",
      "Update only the incoming and outgoing letters. matched counts letters occurring exactly count times.",
    ),
  ];
  lesson.complexity = {
    time: "O(26n)",
    space: "O(26)",
    note: bi("Tối đa 26 lượt quét, mỗi lượt đọc n ký tự.", "At most 26 scans of n characters each."),
  };
  lesson.liveArgs = (input) => {
    const [s, count] = liveArgs(input);
    if (typeof s !== "string" || !/^[a-z]+$/.test(s) || !Number.isSafeInteger(count) || count < 1)
      throw new RangeError('#2067 · ["aaabcbbcc",3] · a–z · count ≥ 1');
    return [s, count];
  };
  lesson.builder = (input) => {
    lesson.liveArgs(input);
    const run = builder(input);
    let matches = [];
    for (const step of run.steps) {
      const v = step.catalogLessonView;
      const {
        line,
        branch,
        locals: { left, right },
      } = v;
      // Record positions, not just text: overlapping equal substrings count separately.
      if (line === 29) matches = [...matches, [left, right]].slice(-5);
      v.matches = matches;
      const title =
        line === 6 && !branch
          ? bi("Đã thử hết các độ dài", "All lengths checked")
          : line === 12 && !branch
            ? bi("Đã trượt đến cuối chuỗi", "End of this scan")
            : titles[line];
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.vars = step.vars.filter((x) => x.name !== "self");
    }
    return run;
  };
};
