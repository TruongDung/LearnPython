"use strict";

const bi = (vi, en) => ({ vi, en });
const titles = {
  3: bi("Đặt đồng hồ về 0", "Start the clock at zero"),
  4: bi("Mỗi vé của người k cần một vòng", "Each ticket for k takes one round"),
  6: bi("Xét người tiếp theo", "Select the next person"),
  7: bi("Đến lượt trước khi hàng dừng?", "Does this person get a turn in the last round?"),
  8: bi("Tính cả vòng cuối", "Include the last round"),
  10: bi("Sau k nên bỏ vòng cuối", "After k, skip the last round"),
  12: bi("Chỉ mua đến khi đủ vé", "Stop at the number of tickets needed"),
  13: bi("Mỗi vé cộng một giây", "Add one second per ticket"),
  15: bi("Thời gian đến khi người k mua đủ", "Time until person k finishes"),
};

module.exports = function configure(lesson) {
  const { liveArgs, builder } = lesson;
  lesson.titleVi = bi("Thời gian mua đủ vé", lesson.title.en);
  lesson.inputLabel = bi("[Số vé mỗi người cần, vị trí k từ 0]", "[Tickets needed, zero-based index k]");
  lesson.statement = bi(
    "Mỗi giây người đầu hàng mua một vé. Nếu còn cần vé, người đó về cuối hàng. Tính số giây đến khi người k mua đủ.",
    "Each second the first person buys one ticket and rejoins the line if they need more. Find the time until person k finishes.",
  );
  lesson.approach = [
    bi("Người k cần bao nhiêu vé thì hàng đi bấy nhiêu vòng.", "Person k needs one round per ticket."),
    bi(
      "Vòng cuối dừng ngay tại k. Người sau k có ít hơn một lượt. Mỗi người chỉ mua số vé mình cần.",
      "The last round stops at k. Later positions get one fewer turn. Nobody buys more than they need.",
    ),
  ];
  lesson.complexity = {
    time: "O(n)",
    space: "O(1)",
    note: bi("Duyệt mỗi người một lần.", "Visit each person once."),
  };
  lesson.liveArgs = (input) => {
    const [tickets, k] = liveArgs(input);
    if (
      !Array.isArray(tickets) ||
      !tickets.every((n) => Number.isInteger(n) && n >= 1 && n <= 100) ||
      !Number.isInteger(k) ||
      k < 0 ||
      k >= tickets.length
    )
      throw new RangeError("#2073 · [[2,3,2],2] · 1 ≤ tickets[i] ≤ 100 · 0 ≤ k < len(tickets)");
    return [tickets, k];
  };
  lesson.builder = (input) => {
    lesson.liveArgs(input);
    const run = builder(input);
    let seconds = [];
    for (const step of run.steps) {
      const v = step.catalogLessonView;
      const { line, branch, locals } = v;
      const done = line === 6 && !branch;
      const title = done ? bi("Đã xét cả hàng", "Everyone counted") : titles[line];
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.vars = step.vars.filter((item) => item.name !== "self");
      if (line === 13) seconds = [...seconds, locals.bought];
      // A loop variable can still hold the previous person's value until its next assignment.
      v.tickets = {
        seconds,
        active: done || v.final ? null : (locals.i ?? null),
        limit: [8, 10, 12, 13].includes(line) ? locals.limit : null,
        bought: [12, 13].includes(line) ? locals.bought : null,
      };
    }
    return run;
  };
};
