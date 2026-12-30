"use strict";

const titles = {
  4: ["Chưa có cách ghép", "Unreachable sums"],
  5: ["Tổng 0 cần 0 phép", "Sum 0 takes no operations"],
  6: ["Chọn số tiếp theo", "Pick the next number"],
  7: ["Duyệt tổng từ lớn đến nhỏ", "Scan sums in descending order"],
  8: ["Thử giữ nguyên số", "Try the original number"],
  9: ["Có vừa tổng cần ghép?", "Does it fit?"],
  10: ["So sánh chi phí", "Compare costs"],
  11: ["Đếm thêm một lần nhân", "Count one more doubling"],
  12: ["Nhân đôi", "Double"],
  13: ["Chia đôi, lấy phần nguyên", "Halve and round down"],
  14: ["Còn giá trị dương?", "Still positive?"],
  15: ["Bắt đầu từ số vừa chia", "Start from the halved number"],
  16: ["Có vừa tổng cần ghép?", "Does it fit?"],
  17: ["Cộng cả phí chia và nhân", "Count both halves and doubles"],
  18: ["Đếm thêm một lần nhân", "Count one more doubling"],
  19: ["Nhân đôi sau khi chia", "Double after halving"],
  20: ["Đếm thêm một lần chia", "Count one more halving"],
  21: ["Chia đôi lần nữa", "Halve again"],
  22: ["Kết quả", "Result"],
};

module.exports = function configure(lesson) {
  lesson.statement = {
    vi: "Chọn một số phần tử để ghép đúng tổng đích. Mỗi lần nhân đôi hoặc chia đôi lấy phần nguyên tốn 1 phép. Cần ít nhất bao nhiêu phép? Trả về −1 nếu không thể.",
    en: "Choose a subset that adds up to the target. Doubling or halving rounded down costs one operation. Find the minimum cost, or −1 if impossible.",
  };
  lesson.approach = [
    {vi:"f[w] là số phép ít nhất để ghép tổng w. Chỉ tổng 0 có sẵn lúc bắt đầu.",en:"f[w] stores the least cost for sum w. Only 0 is reachable initially."},
    {vi:"Thử chia đôi trước rồi nhân đôi. Nhân rồi chia ngay sẽ trở về số cũ.",en:"Try halving before doubling. A double followed by a halve cancels out."},
    {vi:"Duyệt w giảm dần để mỗi phần tử chỉ góp một lần.",en:"Visit w in descending order so each item contributes at most once."},
  ];
  lesson.complexity = {
    time:"O(n · S · log(2M) · log(2S))",space:"O(S)",
    note:{vi:"S là tổng đích, M là số lớn nhất trong nums.",en:"S is the target and M is the largest input number."},
  };
  delete lesson.code2;
  delete lesson.code2Label;
  const trace = lesson.builder;
  lesson.builder = input => {
    const [nums, target] = lesson.liveArgs(input);
    if (!Array.isArray(nums) || !nums.length || !nums.every(x => Number.isSafeInteger(x) && x > 0)
      || !Number.isSafeInteger(target) || target < 0) {
      throw new Error("Cần [nums, sum] gồm các số nguyên dương và tổng không âm / Use positive integers and a nonnegative target.");
    }
    // Even a rejected candidate takes at least six lines per (x, w).
    if ((target + 1) * nums.length * 6 > lesson.__catalog.traceOptions.maxEvents) {
      throw new Error("Quá nhiều bước. Hãy giảm tổng hoặc số phần tử / Use a smaller target or fewer numbers.");
    }
    const result = trace(input);
    // Descending w guarantees that the source still belongs to an earlier item.
    // Keep the predecessor at the time of the write, before smaller sums change.
    const paths = [null];
    let item = -1;
    result.steps.forEach((step, index) => {
      const v = step.catalogLessonView;
      const {line, branch, locals: a} = v;
      if (line === 6 && branch) item++;
      v.item = item;
      const [vi,en] = line === 6 && !branch ? ["Đã xét mọi số","All numbers processed"]
        : line === 7 && !branch ? ["Đã xét mọi tổng","All sums processed"] : titles[line];
      step.title = {vi,en};
      step.vars = step.vars.filter(x => x.name !== "self");
      // Keep the full numeric list in rawValue for Debug watch expressions.
      const dp = step.vars.find(x => x.name === "f");
      if (dp) dp.value = dp.rawValue.map(value => value === a.inf ? "∞" : value);
      if ((line === 10 || line === 17) && v.changed.includes("f")) {
        const value = line === 10 ? a.y : a.z;
        paths[a.w] = {prev:paths[a.w-value], item, index, value,
          halves:line === 10 ? 0 : a.i, doubles:line === 10 ? a.i : a.j};
      }
    });
    const plan = [];
    for (let node = paths[target]; node; node = node.prev) {
      const {item,index,value,halves,doubles} = node;
      plan.unshift({item,index,value,halves,doubles});
    }
    result.steps.at(-1).catalogLessonView.plan = plan;
    return result;
  };
};
