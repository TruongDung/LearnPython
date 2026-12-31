"use strict";

const bi = (vi, en) => ({ vi, en });
const titles = {
  3: bi("Tạo bảng đếm cho từ thứ nhất", "Start the first frequency table"),
  4: bi("Tạo bảng đếm cho từ thứ hai", "Start the second frequency table"),
  6: bi("Chọn vị trí tiếp theo", "Select the next position"),
  7: bi("Đọc một chữ từ mỗi từ", "Read one letter from each word"),
  8: bi("Cộng 1 ở bảng thứ nhất", "Add one to the first table"),
  9: bi("Cộng 1 ở bảng thứ hai", "Add one to the second table"),
  11: bi("Gom các chữ có trong ít nhất một từ", "Collect letters from either word"),
  12: bi("Chọn chữ cần so sánh", "Select a letter to compare"),
  13: bi("Lấy số lần trong từ thứ nhất", "Read the first count"),
  14: bi("Lấy số lần trong từ thứ hai", "Read the second count"),
  15: bi("Tính độ chênh tuyệt đối", "Compute the absolute difference"),
  16: bi("Chênh quá 3 lần?", "Is the gap greater than 3?"),
  17: bi("Dừng ở chữ vượt giới hạn", "Stop at the first gap over 3"),
  19: bi("Mọi chữ đều chênh tối đa 3 lần", "Every gap is at most 3"),
};

module.exports = function configure(lesson) {
  const { liveArgs, builder } = lesson;
  lesson.titleVi = bi("Kiểm tra hai chuỗi gần tương đương", lesson.title.en);
  lesson.inputLabel = bi('["word1", "word2"] · hai từ cùng độ dài', '["word1", "word2"] · equal lengths');
  lesson.statement = bi(
    "Hai từ gần tương đương khi số lần xuất hiện của từng chữ trong hai từ chênh nhau không quá 3. Trả về True hoặc False.",
    "Two words are almost equivalent if each letter's frequencies differ by at most 3. Return True or False.",
  );
  lesson.approach = [
    bi(
      "Đếm từng chữ trong mỗi từ. Chữ vắng mặt có số lần bằng 0.",
      "Count each letter in both words. A missing letter has count zero.",
    ),
    bi(
      "So sánh sau khi đếm xong. Chỉ một chữ chênh quá 3 lần cũng đủ để trả về False.",
      "Compare the completed counts. A single gap over 3 is enough to return False.",
    ),
  ];
  lesson.complexity = {
    time: "O(n)",
    space: "O(1)",
    note: bi(
      "Mỗi từ có n ký tự. Chỉ cần sắp xếp và so sánh tối đa 26 chữ.",
      "Each word has n characters. Sort and compare at most 26 letters.",
    ),
  };
  lesson.liveArgs = (input) => {
    const words = liveArgs(input);
    if (
      !words.every((word) => typeof word === "string" && /^[a-z]+$/.test(word)) ||
      words[0].length !== words[1].length
    )
      throw new RangeError('#2068 · ["aaaa","bccb"] · a–z · hai từ cùng độ dài / equal lengths');
    return words;
  };
  lesson.builder = (input) => {
    lesson.liveArgs(input);
    const run = builder(input);
    for (const step of run.steps) {
      const { line, branch } = step.catalogLessonView;
      const title =
        line === 6 && !branch
          ? bi("Đã đếm xong cả hai từ", "Finished counting both words")
          : line === 12 && !branch
            ? bi("Đã so sánh hết các chữ", "All letters checked")
            : titles[line];
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.vars = step.vars.filter((item) => item.name !== "self");
    }
    return run;
  };
};
