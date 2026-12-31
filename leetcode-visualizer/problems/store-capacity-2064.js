"use strict";

const bi = (vi, en) => ({ vi, en });
const captions = {
  3: bi("Thử từ 1 sản phẩm mỗi cửa hàng", "Start at one item per store"),
  4: bi("Lấy số lượng lớn nhất làm cận trên", "Use the largest quantity as the upper bound"),
  6: bi("Còn nhiều mức cần xét?", "More than one limit left?"),
  7: bi("Thử mức ở giữa", "Try the midpoint"),
  8: bi("Đếm lại từ 0", "Reset the store count"),
  10: bi("Xét loại hàng tiếp theo", "Select the next product"),
  11: bi("Chia và làm tròn lên", "Divide and round up"),
  12: bi("Cộng số cửa hàng cho loại này", "Add the stores for this product"),
  14: bi("Có đủ cửa hàng không?", "Enough stores?"),
  15: bi("Đủ chỗ, thử giảm giới hạn", "Fits, try a lower limit"),
  17: bi("Thiếu chỗ, tăng giới hạn", "Too few stores, raise the limit"),
  19: bi("Giới hạn nhỏ nhất", "Smallest possible limit"),
};

module.exports = function configure(lesson) {
  const { liveArgs, builder } = lesson;
  lesson.titleVi = bi("Chia hàng để giảm tải cho cửa hàng nhận nhiều nhất", lesson.title.en);
  lesson.inputLabel = bi(
    "[n, quantities] · số cửa hàng và số lượng từng loại",
    "[n, quantities] · stores and quantities per product",
  );
  lesson.statement = bi(
    "Chia hết hàng cho n cửa hàng. Mỗi cửa hàng nhận tối đa một loại, có thể để trống. Tìm giới hạn nhỏ nhất cho số sản phẩm mỗi cửa hàng nhận.",
    "Distribute all items among n stores. Each store can take one product type or stay empty. Minimize the largest number of items in any store.",
  );
  lesson.approach = [
    bi(
      "Thử giới hạn cap. Mỗi loại cần ⌈số lượng / cap⌉ cửa hàng.",
      "Try a limit cap. Each product needs ⌈quantity / cap⌉ stores.",
    ),
    bi(
      "Nếu đủ cửa hàng, thử giảm cap. Nếu thiếu, loại cap và mọi mức nhỏ hơn.",
      "If the items fit, try a smaller cap. Otherwise rule out this cap and every smaller one.",
    ),
  ];
  lesson.complexity = {
    time: "O(m log(Q + 1))",
    space: "O(1)",
    note: bi(
      "m loại hàng, Q là số lượng lớn nhất của một loại.",
      "m product types, Q is the largest quantity.",
    ),
  };
  lesson.liveArgs = (input) => {
    const [n, qty] = liveArgs(input);
    if (
      !Array.isArray(qty) ||
      !qty.length ||
      !Number.isInteger(n) ||
      n < qty.length ||
      n > 100000 ||
      !qty.every((q) => Number.isInteger(q) && q >= 1 && q <= 100000)
    )
      throw new RangeError("#2064 · [6,[11,6]] · 1 ≤ len(quantities) ≤ n ≤ 100000 · 1 ≤ q ≤ 100000");
    return [n, qty];
  };
  lesson.builder = (input) => {
    const [, quantities] = lesson.liveArgs(input);
    const run = builder(input);
    let groups = [],
      index = -1;
    for (const step of run.steps) {
      const v = step.catalogLessonView;
      const {
        line,
        branch,
        locals: { stores, lo },
      } = v;
      // Python keeps the previous loop variables alive until reassignment.
      if (line === 7) groups = [];
      if (line === 10) index = branch ? groups.length : -1;
      if (line === 11) groups = [...groups, stores];
      // The last tested cap can fail. Illustrate the returned capacity instead.
      if (v.final) groups = quantities.map((q) => Math.ceil(q / lo));
      v.distribution = { groups, index };
      const title =
        line === 10 && !branch ? bi("Đã xét hết các loại hàng", "All product types counted") : captions[line];
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.vars = step.vars.filter((item) => item.name !== "self");
    }
    return run;
  };
};
