"use strict";

const bi = (vi, en) => ({ vi, en });
const captions = {
  3: bi("Tọa độ mép phải", "Right edge coordinate"),
  4: bi("Tọa độ mép trên", "Top edge coordinate"),
  5: bi("Số bước mỗi vòng", "Steps per lap"),
  6: bi("Bắt đầu ở mốc 0", "Start at offset zero"),
  7: bi("Đặt robot ở góc dưới trái", "Start at the bottom left"),
  8: bi("Ban đầu nhìn sang phải", "Initially face east"),
  11: bi("Đọc độ dài hai cạnh", "Read the side lengths"),
  12: bi("Bỏ qua các vòng trọn vẹn", "Skip full laps"),
  14: bi("Xác định vị trí trên chu vi", "Locate the perimeter offset"),
  15: bi("Vừa trở về gốc?", "Back at the origin?"),
  16: bi("Về gốc từ phía trên", "Reach the origin from above"),
  18: bi("Đang ở cạnh dưới?", "On the bottom edge?"),
  19: bi("Đi sang phải", "Move east"),
  20: bi("Đang ở cạnh phải?", "On the right edge?"),
  21: bi("Đi lên", "Move north"),
  22: bi("Đang ở cạnh trên?", "On the top edge?"),
  23: bi("Tính x từ mép phải", "Compute x from the right edge"),
  24: bi("Đi sang trái", "Move west"),
  26: bi("Tính y trên cạnh trái", "Compute y on the left edge"),
  27: bi("Đi xuống", "Move south"),
  30: bi("Trả về tọa độ", "Return the position"),
  33: bi("Trả về hướng", "Return the direction"),
};

module.exports = function configure(lesson) {
  const { builder, liveArgs } = lesson;
  // Execute the catalog driver, but step only through the submitted Robot class.
  lesson.code = lesson.code.slice(0, lesson.code.indexOf("class Solution:") - 1);
  lesson.titleVi = bi("Robot đi quanh chu vi", lesson.title.en);
  lesson.inputLabel = bi("[Danh sách lệnh, tham số từng lệnh]", "[Operations, arguments per operation]");
  lesson.statement = bi(
    "Robot xuất phát ở (0, 0), hướng Đông. Nếu bước tiếp theo ra ngoài lưới, robot quay trái rồi đi tiếp. Trả lời các lệnh hỏi vị trí và hướng.",
    "Start at (0, 0) facing east. Turn left only if the next step would leave the grid. Report the requested positions and directions.",
  );
  lesson.approach = [
    bi(
      "Một vòng có 2 × (width + height − 2) bước. Lấy phần dư để tìm cạnh và tọa độ.",
      "A lap takes 2 × (width + height − 2) steps. Use the remainder to find the edge and coordinates.",
    ),
    bi(
      "Đến góc vẫn giữ hướng vừa đi. Khi quay về (0, 0), robot nhìn xuống.",
      "At a corner, keep the arrival direction. Returning to (0, 0) leaves the robot facing south.",
    ),
  ];
  lesson.complexity = {
    time: "O(1)",
    space: "O(1)",
    note: bi("Cho mỗi lệnh, kể cả khi đi nhiều vòng.", "Per operation, even across many laps."),
  };
  lesson.liveArgs = (input) => {
    const [ops, args] = liveArgs(input);
    const valid =
      Array.isArray(ops) &&
      Array.isArray(args) &&
      ops.length === args.length &&
      ops[0] === "Robot" &&
      ops.every((op, i) => {
        const a = args[i];
        if (!Array.isArray(a)) return false;
        if (i === 0) return a.length === 2 && a.every((n) => Number.isInteger(n) && n >= 2 && n <= 100);
        if (op === "step") return a.length === 1 && Number.isInteger(a[0]) && a[0] > 0 && a[0] <= 100000;
        return (op === "getPos" || op === "getDir") && !a.length;
      });
    if (!valid)
      throw new RangeError(
        '2069 · [["Robot","step","getPos","getDir"],[[6,3],[2],[],[]]] · 2 ≤ width, height ≤ 100 · 1 ≤ num ≤ 100000',
      );
    return [ops, args];
  };
  lesson.builder = (input) => {
    const [ops, args] = lesson.liveArgs(input);
    const run = builder(input);
    const steps = run.steps.filter((step) => step.codeLines[0] <= lesson.code.length);
    let travelled = 0,
      index = 0;
    for (const [i, step] of steps.entries()) {
      const v = step.catalogLessonView;
      const { line, locals } = v;
      const title = captions[line];
      const operation = ops[index];
      const finished = [8, 19, 21, 24, 27, 30, 33].includes(line);
      const final = i === steps.length - 1;
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.final = v.final = final;
      v.result = final ? run.answer : null;
      v.robot = { index, operation, travelled, finished };
      // Hide the driver's loop, arrays and temporary results in Debug.
      const names = ["width", "height", "w", "h", "loop", "d", "pos", "face", "num", "p", "x", "y"];
      v.locals = Object.fromEntries(names.filter((k) => Object.hasOwn(locals, k)).map((k) => [k, locals[k]]));
      const previous = steps[i - 1]?.catalogLessonView.locals ?? {};
      v.changed = Object.keys(v.locals).filter(
        (k) => JSON.stringify(previous[k]) !== JSON.stringify(v.locals[k]),
      );
      v.oldValues = Object.fromEntries(
        v.changed.filter((k) => Object.hasOwn(previous, k)).map((k) => [k, previous[k]]),
      );
      v.frames = v.frames.slice(-1);
      v.trace = { ...v.trace, captured: steps.length };
      step.vars = step.vars.filter((item) => Object.hasOwn(v.locals, item.name));
      if (finished) {
        if (operation === "step") travelled += args[index][0];
        index++;
      }
    }
    return { ...run, steps };
  };
};
