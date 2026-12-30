"use strict";

const bi = (vi, en) => ({ vi, en });
const captions = {
  6: bi("Tạo danh sách kết quả", "Start the result list"),
  7: bi("Lưu vị trí các nến", "Store candle positions"),
  9: bi("Xét đoạn tiếp theo", "Select the next range"),
  10: bi("Tìm nến đầu tiên từ trái", "Find the first candle at or after left"),
  11: bi("Tìm nến cuối cùng từ phải", "Find the last candle at or before right"),
  13: bi("Có ít nhất hai nến trong đoạn?", "At least two candles in range?"),
  14: bi("Thiếu nến biên, ghi 0", "Missing a boundary candle, record 0"),
  15: bi("Sang truy vấn tiếp theo", "Move to the next query"),
  17: bi("Đếm vị trí từ nến đầu đến nến cuối", "Measure the span including both candles"),
  18: bi("Đếm nến trong đoạn vừa chọn", "Count candles in the span"),
  19: bi("Trừ số nến để lấy số đĩa", "Subtract candles to get plates"),
  21: bi("Số đĩa theo từng truy vấn", "Plate counts in query order"),
};

module.exports = function configure(lesson) {
  const { builder, liveArgs } = lesson;
  lesson.titleVi = bi("Đĩa nằm giữa các cây nến", lesson.title.en);
  lesson.inputLabel = bi("[s, queries] · tối đa 80 truy vấn", "[s, queries] · up to 80 queries");
  lesson.statement = bi(
    "Với mỗi đoạn [left, right], đếm đĩa (*) có nến (|) ở cả hai phía trong đoạn đó.",
    "For each [left, right], count plates (*) with a candle (|) on both sides inside the range.",
  );
  lesson.approach = [
    bi("Lưu vị trí các nến theo thứ tự.", "Store candle positions in order."),
    bi(
      "Tìm kiếm nhị phân để lấy nến đầu và cuối trong đoạn.",
      "Use binary search to find the first and last candles in range.",
    ),
    bi(
      "Dưới hai nến thì trả 0. Nếu đủ, lấy độ dài đoạn từ nến đầu đến nến cuối trừ số nến.",
      "With fewer than two candles, record 0. Otherwise subtract all candles from the inclusive span.",
    ),
  ];
  lesson.complexity = {
    time: "O(n + q log n)",
    space: "O(n)",
    note: bi(
      "n ký tự, q truy vấn. Không tính mảng kết quả.",
      "n symbols and q queries. Excludes the output array.",
    ),
  };
  lesson.liveArgs = (input) => {
    const [s, queries] = liveArgs(input);
    if (
      typeof s !== "string" ||
      !/^[*|]+$/.test(s) ||
      !Array.isArray(queries) ||
      !queries.length ||
      !queries.every(
        (q) =>
          Array.isArray(q) &&
          q.length === 2 &&
          q.every(Number.isInteger) &&
          0 <= q[0] &&
          q[0] <= q[1] &&
          q[1] < s.length,
      )
    )
      throw new RangeError('#2055 · ["|**|",[[0,3]]] · 0 ≤ left ≤ right < len(s)');
    return [s, queries];
  };
  lesson.builder = (input) => {
    lesson.liveArgs(input);
    const run = builder(input);
    let query = -1;
    let spans = [];
    for (const step of run.steps) {
      const v = step.catalogLessonView;
      const {
        line,
        branch,
        locals: { lo, hi, pos },
      } = v;
      // The Python loop retains the previous bounds until each bisect runs.
      if (line === 9) query = branch ? query + 1 : -1;
      if (line === 14 || line === 19) spans = [...spans, line === 19 ? [pos[lo], pos[hi]] : null];
      v.plates = { query, spans };
      const title =
        line === 9 && !branch ? bi("Đã xét hết các đoạn", "All ranges processed") : captions[line];
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.vars = step.vars.filter((item) => item.name !== "self");
    }
    return run;
  };
};
