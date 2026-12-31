"use strict";

const bi = (vi, en) => ({ vi, en });
const titles = {
  3: bi("Tính số cột từ độ dài chuỗi", "Find the column count from the input length"),
  4: bi("Bắt đầu với danh sách rỗng", "Start with an empty list"),
  6: bi("Chọn điểm đầu đường chéo", "Choose the next diagonal"),
  7: bi("Dừng ở cạnh dưới hoặc cạnh phải", "Stop at the bottom or right edge"),
  8: bi("Xuống một hàng, sang phải một cột", "Move one row down and one column right"),
  9: bi("Tìm vị trí của ô trong chuỗi", "Locate the cell in the input string"),
  10: bi("Thêm ký tự vào kết quả", "Append this character"),
  12: bi("Ghép các ký tự theo thứ tự đọc", "Join the characters in reading order"),
  13: bi("Bỏ khoảng trắng ở cuối", "Remove trailing spaces"),
};

module.exports = function configure(lesson) {
  const { liveArgs, builder } = lesson;
  lesson.titleVi = bi("Đọc chuỗi theo đường chéo", lesson.title.en);
  lesson.inputLabel = bi('["Chuỗi đã mã hóa", số hàng]', '["encodedText", rows]');
  lesson.statement = bi(
    "Xếp chuỗi từ trái sang phải, từng hàng một. Đọc chéo xuống phải lần lượt từ mỗi cột ở hàng đầu. Bỏ khoảng trắng cuối chuỗi.",
    "Fill the grid row by row. Read down and right starting at each top-row cell, then remove trailing spaces.",
  );
  lesson.approach = [
    bi(
      "Ở hàng row, đường chéo bắt đầu tại start đi qua cột start + row.",
      "At row r, a diagonal starting at column start reaches column start + r.",
    ),
    bi(
      "Đọc thẳng từ chuỗi tại row × cols + col. Giữ khoảng trắng giữa các từ.",
      "Read the string at row × cols + col. Keep spaces between words.",
    ),
  ];
  lesson.complexity = {
    time: "O(n)",
    space: "O(n)",
    note: bi(
      "n là độ dài chuỗi. Mỗi ô được đọc tối đa một lần.",
      "n is the input length. Each cell is read at most once.",
    ),
  };
  lesson.liveArgs = (input) => {
    const [text, rows] = liveArgs(input);
    if (
      typeof text !== "string" ||
      !/^[a-z ]*$/.test(text) ||
      !Number.isInteger(rows) ||
      rows < 1 ||
      rows > 1000 ||
      text.length % rows !== 0
    )
      throw new RangeError(
        '#2075 · ["ch   ie   pr",3] · a–z, space · 1 ≤ rows ≤ 1000 · len(encodedText) % rows = 0',
      );
    return [text, rows];
  };
  lesson.builder = (input) => {
    lesson.liveArgs(input);
    const run = builder(input);
    for (const step of run.steps) {
      const v = step.catalogLessonView;
      const { line, branch, locals: l } = v;
      // Python retains the last loop variables on exit. Only mark a cell during a live iteration.
      const active = line >= 6 && line <= 10 && branch !== false;
      v.diagonal = {
        start: active ? l.start : null,
        row: active ? (line === 6 ? 0 : l.row) : null,
      };
      const title =
        line === 6 && !branch
          ? bi("Hết đường chéo", "All diagonals read")
          : line === 7 && branch
            ? bi("Chọn hàng tiếp theo", "Select the next row")
            : line === 8 && l.row === 0
              ? bi("Bắt đầu ở hàng đầu", "Start in the top row")
              : titles[line];
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.vars = step.vars.filter((item) => item.name !== "self");
    }
    return run;
  };
};
