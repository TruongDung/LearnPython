"use strict";

const titles = {
  5: ["Tính theo modulo", "Set the modulus"],
  6: ["Đặt k − 1 vạch ngăn", "Place k − 1 dividers"],
  8: ["Nhân theo modulo", "Multiply modulo mod"],
  9: ["Đếm thứ tự đặt vạch", "Count divider orderings"],
  10: ["Nghịch đảo của mẫu số", "Invert the denominator"],
  12: ["Chia thành k nhóm", "Split into k groups"],
  13: ["Chọn các khe đặt vạch", "Choose gaps for dividers"],
  14: ["Đếm cả thứ tự đặt vạch", "Count ordered placements"],
  15: ["Bỏ thứ tự đặt vạch", "Ignore divider order"],
  17: ["Tất cả cách chia", "All splits"],
  18: ["Mỗi nhóm nhận một chấm", "Give each group one dot"],
  19: ["Ghép đôi được hết không?", "Can every extra dot be paired?"],
  20: ["Mọi dãy đều có số chẵn", "Every sequence has an even number"],
  22: ["Thêm từng cặp để giữ số lẻ", "Add pairs to keep each part odd"],
  23: ["Đếm dãy toàn số lẻ", "Count all-odd sequences"],
  24: ["Loại dãy có tích lẻ", "Remove odd products"],
};

module.exports = function configure(lesson) {
  delete lesson.code2;
  delete lesson.code2Label;
  lesson.statement = {
    vi: "Đếm các dãy gồm k số nguyên dương có tổng n và tích chẵn. Thứ tự có ý nghĩa. Lấy kết quả modulo 10⁹ + 7.",
    en: "Count ordered sequences of k positive integers with sum n and even product, modulo 10⁹ + 7.",
  };
  lesson.approach = [
    {
      vi: "Chọn k − 1 trong n − 1 khe để chia n chấm thành k nhóm.",
      en: "Choose k − 1 of the n − 1 gaps to split n dots into k groups.",
    },
    {
      vi: "Tích lẻ khi mọi nhóm đều lẻ. Đặt một chấm mỗi nhóm rồi chia phần dư theo cặp.",
      en: "An odd product needs all odd parts. Start each group with one dot and distribute the rest in pairs.",
    },
    {
      vi: "Trừ số dãy toàn lẻ. Nếu dư một chấm không ghép được, giữ tất cả.",
      en: "Subtract all-odd sequences. If a dot is left unpaired, keep every sequence.",
    },
  ];
  lesson.complexity = {
    time: "O(k + log M)",
    space: "O(1)",
    note: {
      vi: "M = 10⁹ + 7. Mỗi tích có k − 1 thừa số. Tính nghịch đảo một lần.",
      en: "M = 10⁹ + 7. Each product has k − 1 factors. Compute the modular inverse once.",
    },
  };
  const build = lesson.builder;
  lesson.builder = (input) => {
    const [n, k] = lesson.liveArgs(input);
    if (!Number.isInteger(n) || !Number.isInteger(k) || k < 1 || k > n || n > 500000) {
      throw new Error("Nhập hai số nguyên / Enter integers [n, k] · 1 ≤ k ≤ n ≤ 500000");
    }
    const run = build(input);
    for (const step of run.steps) {
      const { line } = step.catalogLessonView;
      const [vi, en] = titles[line];
      step.title = { vi: `Dòng ${line} · ${vi}`, en: `Line ${line} · ${en}` };
      step.vars = step.vars.filter((item) => item.name !== "self");
    }
    return run;
  };
};
