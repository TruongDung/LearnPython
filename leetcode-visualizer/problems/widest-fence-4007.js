"use strict";

const bi = (vi, en) => ({ vi, en });
const captions = {
  6: bi("Đếm ván theo chiều dài", "Count planks by length"),
  7: bi("Mỗi chiều cao có một bộ đếm", "One width per height"),
  9: bi("Chọn chiều dài x", "Choose length x"),
  10: bi("Dựng từng tấm riêng", "Stand each plank on its own"),
  11: bi("Ghép hai tấm bằng nhau", "Pair equal planks"),
  13: bi("Chọn tấm thứ hai", "Pick the second length"),
  14: bi("Chỉ ghép khi y > x", "Pair only when y > x"),
  15: bi("Ghép đến khi hết một loại", "Pair until one length runs out"),
  17: bi("Hàng rào rộng nhất", "Widest fence"),
};

function annotate(steps) {
  // Each target height has its own stock. At a fixed height H, x can only pair with H - x.
  const fences = new Map();
  let best = null,
    previous = null;
  const examples = new Set();
  for (const step of steps) {
    const v = step.catalogLessonView;
    const {
      line,
      branch,
      locals: { x, y, width },
    } = v;
    const exhausted = (line === 9 || line === 13) && !branch;
    const update = [10, 11, 15].includes(line);
    const parts = exhausted || v.final || line < 9 ? [] : line === 11 ? [x, x] : line >= 13 ? [x, y] : [x];
    const height = parts.length ? parts.reduce((a, b) => a + b) : best?.height;
    let fence = fences.get(height) || { height: height ?? null, width: 0, groups: [] };
    let added = 0;
    if (update) {
      const total = width.__pairs__.find(([h]) => h === height)[1];
      added = total - fence.width;
      if (added) {
        fence = { height, width: total, groups: [...fence.groups, { parts, count: added }] };
        fences.set(height, fence);
        if (total > (best?.width ?? 0)) best = { height, width: total };
      }
    }
    v.fence = {
      ...fence,
      best,
      parts,
      added,
      update,
      milestone: !!added && (!examples.has(line) || best !== previous),
    };
    if (added) examples.add(line);
    previous = best;
    const caption = exhausted
      ? line === 9
        ? bi("Đã thử mọi chiều cao", "All heights checked")
        : bi("Đã thử hết các cặp với x", "All partners for x checked")
      : captions[line];
    step.title = bi(`Dòng ${line} · ${caption.vi}`, `Line ${line} · ${caption.en}`);
    step.vars = step.vars.filter((item) => item.name !== "self");
  }
  // Include every contribution to the winning fence in Learn, in Python execution order.
  for (const {
    catalogLessonView: { fence },
  } of steps)
    if (fence.added && fence.height === best.height) fence.milestone = true;
}

module.exports = function configure(lesson) {
  delete lesson.code2;
  delete lesson.code2Label;
  lesson.inputLabel = bi("Chiều dài các tấm ván", "Plank lengths");
  lesson.defaultInput = JSON.stringify(lesson.__catalog.sample[0]);
  lesson.statement = bi(
    "Dựng các cột cao bằng nhau. Mỗi cột dùng một tấm ván hoặc hai tấm nối đầu. Mỗi tấm chỉ dùng một lần, có thể bỏ dư. Tìm số cột tối đa.",
    "Build equal-height columns using one plank or two joined end to end. Each plank can be used once or left out. Maximize the number of columns.",
  );
  lesson.approach = [
    bi(
      "Đếm số tấm mỗi chiều dài. Mỗi tấm dài x tự tạo một cột cao x.",
      "Count each length. Every plank of length x makes one column of height x.",
    ),
    bi(
      "Hai tấm dài x cho một cột cao 2x. Với x khác y, số cặp bằng số tấm của loại ít hơn.",
      "Two planks of length x make one column of height 2x. For different lengths, the smaller count limits the pairs.",
    ),
    bi(
      "Ở chiều cao H, x chỉ ghép được với H − x. Chỉ xét x < y để không đếm hai lần rồi chọn H có nhiều cột nhất.",
      "At height H, x can only pair with H − x. Count unequal pairs once with x < y, then pick the widest fence.",
    ),
  ];
  lesson.complexity = {
    time: "O(n + d²)",
    space: "O(d²)",
    note: bi(
      "n tấm ván, d chiều dài khác nhau. Bảng width lưu tối đa d + d(d + 1)/2 chiều cao.",
      "For n planks of d distinct lengths, width stores at most d + d(d + 1)/2 heights.",
    ),
  };
  const build = lesson.builder,
    parse = lesson.liveArgs;
  lesson.liveArgs = (input) => {
    const [planks] = parse(typeof input === "string" && /^\s*\[\s*\[/.test(input) ? input : `[${input}]`);
    if (
      !Array.isArray(planks) ||
      !planks.length ||
      !planks.every((x) => Number.isInteger(x) && x >= 1 && x <= 1e9)
    )
      throw new Error("Nhập mảng độ dài ván từ 1 đến 10⁹ / Enter an array of plank lengths from 1 to 10⁹.");
    return [planks];
  };
  lesson.builder = (input) => {
    const run = build(JSON.stringify(lesson.liveArgs(input)));
    annotate(run.steps);
    return run;
  };
};
