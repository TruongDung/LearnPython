"use strict";

const { define } = require("./catalog-lesson");
const bi = (vi, en) => ({ vi, en });

const lesson = define(
  4130,
  "Time Needed to Receive Candy",
  "math",
  [6, 16],
  5,
  `
class Solution:
    def candyDistribution(self, numAdults, numChildren):
        adults = numAdults
        children = numChildren + 1
        minutes = 0

        while True:
            spare = max(0, 4 - adults)
            for_kids = min(children, 8 + spare)
            for_adults = min(adults, 12 - for_kids)

            children -= for_kids
            adults -= for_adults
            if children == 0:
                return minutes

            minutes += 5
`,
  {
    vi: "Bob nhận kẹo sau bao nhiêu phút?",
    time: "O(numChildren + 1)",
    space: "O(1)",
  },
);

lesson.inputLabel = bi("[Người lớn, trẻ đứng trước Bob] · 0–100", "[Adults, children ahead of Bob] · 0–100");
lesson.statement = bi(
  "Bob đứng cuối hàng trẻ em. Từ phút 0, cứ 5 phút có 12 viên kẹo. Trẻ em được 8 viên, người lớn được 4 viên. Kẹo dư chuyển sang hàng kia. Mỗi người lấy một viên rồi rời hàng. Bob nhận kẹo ở phút nào?",
  "Bob is last in the kids’ line. Starting at minute zero, a bag opens every five minutes. Reserve eight sweets for kids and four for adults. Pass leftovers to the other line. Each recipient leaves with one sweet. When is Bob served?",
);
lesson.approach = [
  bi("Tính cả Bob vào hàng trẻ em.", "Count Bob as the last child."),
  bi(
    "Chuyển phần dư của người lớn cho trẻ em, rồi phát số còn lại cho người lớn.",
    "Add spare adult portions to the kids’ share, then serve adults from the remaining sweets.",
  ),
  bi("Chỉ cộng 5 phút nếu Bob vẫn chờ.", "Advance five minutes only if Bob is still waiting."),
];
lesson.complexity.note = bi(
  "Mỗi lượt phát cho ít nhất 8 trẻ hoặc đến lượt Bob.",
  "Each bag serves at least eight children or reaches Bob.",
);
lesson.tags = [{ key: "simulation", vi: "Mô phỏng", en: "Simulation" }];

const parse = lesson.liveArgs;
lesson.liveArgs = (input) => {
  const args = parse(input);
  if (!args.every((n) => Number.isInteger(n) && n >= 0 && n <= 100))
    throw new RangeError("#4130 · 0 ≤ numAdults, numChildren ≤ 100");
  return args;
};

const build = lesson.builder;
lesson.builder = (input) => {
  const [numAdults, numChildren] = lesson.liveArgs(input);
  const run = build(input);
  let kids = numChildren + 1,
    adults = numAdults;
  for (const step of run.steps) {
    const v = step.catalogLessonView,
      x = v.locals;
    // Preserve both queues as they were when this bag opened, even while
    // the two subtraction statements execute separately.
    if (v.line === 17) {
      kids = x.children;
      adults = x.adults;
    }
    const phase = v.line >= 8 && v.line <= 15 ? v.line : 0;
    v.bag = {
      kids,
      adults,
      minutes: x.minutes ?? 0,
      spare: phase >= 8 ? x.spare : null,
      forKids: phase >= 9 ? x.for_kids : null,
      forAdults: phase >= 10 ? x.for_adults : null,
      kidsServed: phase >= 12,
      adultsServed: phase >= 13,
    };
    step.vars = step.vars.filter(({ name }) => name !== "self");
    step.title = step.final
      ? bi("Bob nhận kẹo", "Bob gets a candy")
      : phase >= 12
        ? bi("Rời hàng", "Leave the queue")
        : phase >= 8
          ? bi("Chia 12 viên kẹo", "Split 12 candies")
          : bi("Mở túi kẹo", "Open a bag");
  }
  return run;
};
module.exports = { 4130: lesson };
