"use strict";

const bi = (vi, en) => ({ vi, en });
const titles = {
  5: bi("Xếp việc từ dễ đến khó", "Sort tasks from easiest to hardest"),
  6: bi("Xếp người theo sức tăng dần", "Sort workers by strength"),
  8: bi("Kiểm tra xem có giao được k việc", "Check whether k tasks can be assigned"),
  9: bi("Chọn k người khỏe nhất", "Take the k strongest workers"),
  10: bi("Mỗi lần thử có đủ số thuốc ban đầu", "Reset pills for this trial"),
  12: bi("Xét việc khó nhất còn lại", "Take the hardest remaining task"),
  13: bi("Đọc mức sức cần thiết", "Read the required strength"),
  14: bi("Tìm người yếu nhất đủ sức", "Find the weakest worker who qualifies"),
  15: bi("Có ai làm được mà không cần thuốc?", "Can anyone do it without a pill?"),
  16: bi("Giao việc, giữ lại thuốc", "Assign without a pill"),
  17: bi("Chuyển sang việc tiếp theo", "Move to the next task"),
  19: bi("Đã hết thuốc?", "Out of pills?"),
  20: bi("Hết thuốc, không đủ sức", "No pills left to bridge the gap"),
  21: bi("Thử hạ ngưỡng đi một liều", "Lower the threshold by one boost"),
  22: bi("Vẫn thiếu sức sau khi tăng?", "Still too weak after the boost?"),
  23: bi("Dùng thuốc vẫn không đủ", "Even a pill is not enough"),
  24: bi("Chọn người cần một viên thuốc", "Assign the worker who needs a pill"),
  25: bi("Trừ một viên đã dùng", "Deduct the pill used"),
  27: bi("Đã giao đủ k việc", "All k tasks assigned"),
  29: bi("Luôn có thể giao 0 việc", "Zero tasks is always feasible"),
  30: bi("Mỗi người làm tối đa một việc", "At most one task per worker"),
  31: bi("Còn mức nào lớn hơn để thử?", "Can we try a larger count?"),
  32: bi("Thử số việc ở giữa, làm tròn lên", "Try the upper midpoint"),
  33: bi("Có giao đủ số việc vừa thử?", "Did this trial succeed?"),
  34: bi("Thành công, nâng cận dưới", "Success, raise the lower bound"),
  36: bi("Thất bại, giảm cận trên", "Failure, lower the upper bound"),
  38: bi("Số việc tối đa", "Maximum assigned tasks"),
};

module.exports = function configure(lesson) {
  const { liveArgs, builder } = lesson;
  lesson.titleVi = bi("Số việc tối đa có thể giao", lesson.title.en);
  lesson.inputLabel = bi("[Việc, sức, số viên, sức tăng mỗi viên]", "[tasks, workers, pills, strength]");
  lesson.statement = bi(
    "Mỗi người làm tối đa một việc và dùng tối đa một viên thuốc. Sức sau khi tăng phải đạt yêu cầu của việc. Giao được nhiều nhất bao nhiêu việc?",
    "Each worker can do one task and take at most one pill. Their strength must meet the task requirement. Maximize the number assigned.",
  );
  lesson.approach = [
    bi(
      "Thử k việc dễ nhất với k người khỏe nhất. Xét việc khó nhất trước.",
      "Try the k easiest tasks with the k strongest workers. Start with the hardest task.",
    ),
    bi(
      "Chọn người yếu nhất đủ sức. Chỉ thử dùng thuốc nếu không ai đủ sức.",
      "Choose the weakest qualified worker. Try a pill only if nobody qualifies unaided.",
    ),
    bi(
      "Giao đủ thì thử nhiều hơn. Nếu thất bại, loại cả những mức lớn hơn.",
      "On success try more tasks. On failure rule out larger counts too.",
    ),
  ];
  lesson.complexity = {
    time: "O(n log n + m log m + k log²(k + 1))",
    space: "O(k)",
    note: bi(
      "n việc, m người, k = min(n, m). Tính gần đúng với SortedList, không kể bộ nhớ sắp xếp.",
      "n tasks, m workers, k = min(n, m). Approximate for SortedList, excluding sort workspace.",
    ),
  };
  lesson.liveArgs = (input) => {
    const args = liveArgs(input);
    const [tasks, workers, pills, strength] = args;
    const valid = (n) => Number.isInteger(n) && n >= 0 && n <= 1e9;
    if (
      ![tasks, workers].every((a) => Array.isArray(a) && a.length && a.every(valid)) ||
      !valid(strength) ||
      !valid(pills) ||
      pills > workers.length
    )
      throw new RangeError("#2071 · [[3,2,1],[0,3,3],1,1] · 0 ≤ pills ≤ len(workers), 0 ≤ values ≤ 10⁹");
    return args;
  };

  lesson.builder = (input) => {
    const [, workers, pills] = lesson.liveArgs(input);
    const run = builder(input);
    // Track positions, not strengths. Equal-strength workers must remain distinct after pop(j).
    let pool = [],
      pairs = [],
      best = [],
      task = null,
      candidate = null,
      boosted = false;
    let left = pills,
      outcome = null;
    for (const step of run.steps) {
      const v = step.catalogLessonView;
      const { line, branch, locals: l } = v;
      if (line === 32) {
        pool = Array.from({ length: l.mid }, (_, i) => workers.length - l.mid + i);
        pairs = [];
        left = pills;
        outcome = null;
        task = candidate = null;
        boosted = false;
      }
      if (line === 12) {
        task = branch ? l.i : null;
        candidate = null;
        boosted = false;
      }
      if (line === 14 || line === 21) {
        boosted = line === 21;
        candidate = pool[l.j] ?? null;
      }
      if (line === 16 || line === 24) {
        const [worker] = pool.splice(l.j, 1);
        pairs = [...pairs, { task, worker, boosted }];
        candidate = null;
      }
      if (line === 25) left = l.left;
      if (line === 20 || line === 23) outcome = false;
      if (line === 27) {
        outcome = true;
        best = pairs;
      }
      if (v.final) {
        pairs = best;
        left = pills - best.filter((pair) => pair.boosted).length;
        task = candidate = outcome = null;
        boosted = false;
      }
      v.assignment = {
        count: v.final ? l.lo : (l.mid ?? null),
        task,
        candidate,
        boosted,
        pairs,
        left,
        outcome,
      };
      const title = line === 12 && !branch ? titles[27] : titles[line];
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.vars = step.vars.filter((item) => item.name !== "self");
    }
    return run;
  };
};
