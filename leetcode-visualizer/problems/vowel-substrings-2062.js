"use strict";

const bi = (vi, en) => ({ vi, en });
const captions = {
  3: bi("Tạo bảng vị trí nguyên âm", "Start the vowel index map"),
  4: bi("Bắt đầu từ vị trí 0", "Start at index 0"),
  5: bi("Chưa đếm được đoạn nào", "Start the count at zero"),
  7: bi("Đọc ký tự tiếp theo", "Read the next character"),
  8: bi("Đây có phải phụ âm?", "Is this a consonant?"),
  9: bi("Xóa các vị trí trước phụ âm", "Clear positions before this consonant"),
  10: bi("Bắt đầu lại sau phụ âm", "Restart after the consonant"),
  11: bi("Bỏ qua phụ âm", "Skip this consonant"),
  13: bi("Lưu vị trí mới nhất", "Save the latest index"),
  14: bi("Đã đủ năm nguyên âm?", "All five vowels present?"),
  15: bi("Tìm vị trí bắt đầu muộn nhất", "Find the latest valid start"),
  16: bi("Đếm các vị trí bắt đầu hợp lệ", "Count valid starts"),
  17: bi("Cộng số đoạn mới vào kết quả", "Add the new substrings"),
  19: bi("Tổng số chuỗi con hợp lệ", "Total valid substrings"),
};

module.exports = function configure(lesson) {
  const { liveArgs, builder } = lesson;
  lesson.titleVi = bi("Đếm chuỗi con chứa đủ năm nguyên âm", lesson.title.en);
  lesson.inputLabel = bi('["word"] · chữ thường a–z', '["word"] · lowercase a–z');
  lesson.statement = bi(
    "Đếm các đoạn liên tiếp chỉ gồm nguyên âm và có đủ a, e, i, o, u. Mỗi chữ có thể lặp lại.",
    "Count contiguous substrings made only of vowels that contain all five vowels. Repeated letters are allowed.",
  );
  lesson.approach = [
    bi(
      "Gặp phụ âm, xóa bảng và đặt left ngay sau nó.",
      "At a consonant, clear the map and move left past it.",
    ),
    bi("Với mỗi nguyên âm, lưu vị trí xuất hiện mới nhất.", "Store the most recent index of each vowel."),
    bi(
      "Khi đủ năm chữ, vị trí nhỏ nhất trong bảng là limit. Mọi điểm bắt đầu từ left đến limit đều cho một đoạn hợp lệ kết thúc tại right.",
      "With all five vowels present, the smallest stored index is limit. Each start from left through limit gives a valid substring ending at right.",
    ),
  ];
  lesson.complexity = {
    time: "O(n)",
    space: "O(1)",
    note: bi(
      "Duyệt n ký tự một lần. Bảng last chỉ có tối đa 5 vị trí.",
      "Scan n characters once. The map stores at most five indices.",
    ),
  };
  lesson.liveArgs = (input) => {
    const [word] = liveArgs(input);
    if (typeof word !== "string" || !/^[a-z]+$/.test(word)) throw new RangeError('#2062 · ["aeiouu"] · a–z');
    return [word];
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
        locals: { left, right, limit },
      } = v;
      // Keep four examples, even when a long vowel run has quadratically many matches.
      if (line === 17) {
        const recent = [];
        for (let start = Math.max(left, limit - 3); start <= limit; start++) recent.push([start, right]);
        matches = [...matches, ...recent].slice(-4);
      }
      v.matches = matches;
      const title = line === 7 && !branch ? bi("Đã duyệt hết chuỗi", "End of string") : captions[line];
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.vars = step.vars.filter((item) => item.name !== "self");
    }
    return run;
  };
};
