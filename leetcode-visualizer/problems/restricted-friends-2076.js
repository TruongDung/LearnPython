"use strict";

const bi = (vi, en) => ({ vi, en });
const titles = {
  4: bi("Mỗi người tự làm gốc", "Each person starts as a root"),
  5: bi("Đặt mọi hạng bằng 0", "Set all ranks to zero"),
  8: bi("Tìm gốc nhóm thứ nhất", "Find the first root"),
  9: bi("Tìm gốc nhóm thứ hai", "Find the second root"),
  10: bi("Hai gốc trùng nhau?", "Same root?"),
  11: bi("Bỏ qua bước gộp", "Skip the merge"),
  12: bi("Hạng của i thấp hơn?", "Is i lower ranked?"),
  13: bi("Nối i vào j", "Attach i to j"),
  14: bi("Hạng của i cao hơn?", "Is i higher ranked?"),
  15: bi("Nối j vào i", "Attach j to i"),
  17: bi("Cùng hạng, nối i vào j", "Equal ranks, attach i to j"),
  18: bi("Tăng hạng của j", "Increase the rank of j"),
  21: bi("Có cần đi lên nút cha?", "Follow the parent?"),
  22: bi("Nối thẳng đến gốc", "Link directly to the root"),
  23: bi("Trả về gốc nhóm", "Return the group root"),
  28: bi("Bắt đầu với danh sách rỗng", "Start with an empty list"),
  29: bi("Mỗi người ở một nhóm", "One group per person"),
  30: bi("Xét lời mời tiếp theo", "Take the next request"),
  31: bi("Tìm gốc của u", "Find the root of u"),
  32: bi("Tìm gốc của v", "Find the root of v"),
  33: bi("Tạm coi lời mời hợp lệ", "Assume the request is valid for now"),
  34: bi("Hai người khác nhóm?", "Different groups?"),
  35: bi("Xét cặp bị cấm", "Check a restricted pair"),
  36: bi("Tìm gốc của x", "Find the root of x"),
  37: bi("Tìm gốc của y", "Find the root of y"),
  38: bi("Gộp nhóm sẽ nối cặp bị cấm?", "Would merging connect the restricted pair?"),
  39: bi("Phát hiện vi phạm", "Mark the conflict"),
  40: bi("Dừng kiểm tra", "Stop checking restrictions"),
  41: bi("Ghi kết quả", "Record the decision"),
  42: bi("Có thể gộp nhóm?", "Can the groups merge?"),
  43: bi("Cập nhật nhóm bạn", "Update the friend groups"),
  44: bi("Trả kết quả theo thứ tự", "Return decisions in order"),
};

module.exports = function configure(lesson) {
  const { liveArgs, builder } = lesson;
  lesson.titleVi = bi("Xử lý lời mời kết bạn có giới hạn", lesson.title.en);
  lesson.inputLabel = bi("[số người, các cặp bị cấm, lời mời]", "[n, restrictions, requests]");
  lesson.statement = bi(
    "Xét từng lời mời theo thứ tự. Chỉ đồng ý nếu không có cặp bị cấm nào trở thành bạn, kể cả qua bạn chung.",
    "Process requests in order. Accept only if no restricted pair becomes connected, even through mutual friends.",
  );
  lesson.approach = [
    bi(
      "Dùng Union Find để tìm nhóm của mỗi người. Hai người cùng nhóm luôn có thể kết bạn.",
      "Use Union Find to identify groups. People already in the same group can always be friends.",
    ),
    bi(
      "Nếu một cặp bị cấm nằm ở hai nhóm sắp gộp, từ chối lời mời. Nếu không, gộp hai nhóm.",
      "Reject a merge if a restricted pair spans the two groups. Otherwise, join them.",
    ),
  ];
  lesson.complexity = {
    time: "O(n + q(r + 1) α(n))",
    space: "O(n + q)",
    note: bi(
      "Với n người và q lời mời, mỗi lời mời kiểm tra tối đa r cặp bị cấm.",
      "For n people and q requests, each request checks at most r restricted pairs.",
    ),
  };
  lesson.liveArgs = (input) => {
    const args = liveArgs(input);
    const [n, restrictions, requests] = args;
    const pairs = (list) =>
      Array.isArray(list) &&
      list.every(
        (pair) =>
          Array.isArray(pair) &&
          pair.length === 2 &&
          pair[0] !== pair[1] &&
          pair.every((x) => Number.isInteger(x) && x >= 0 && x < n),
      );
    if (!Number.isInteger(n) || n < 2 || n > 1000 || !pairs(restrictions) || !pairs(requests))
      throw new RangeError("#2076 · [3, [[0,1]], [[0,2],[2,1]]] · 2 ≤ n ≤ 1000 · 0 ≤ u,v < n · u ≠ v");
    return args;
  };
  lesson.builder = (input) => {
    lesson.liveArgs(input);
    const run = builder(input);
    // find() shadows u. Track the outer request until the next loop, including the union after append.
    let index = -1,
      restriction = null,
      blocked = false;
    for (const step of run.steps) {
      const v = step.catalogLessonView;
      const { line, locals, branch } = v;
      if (line === 30) {
        index = branch ? locals.ans.length : -1;
        restriction = null;
        blocked = false;
      }
      if (line === 35) restriction = branch ? [locals.x, locals.y] : null;
      if (line === 38 && branch) blocked = true;
      v.friends = { index, restriction, blocked, decision: index < 0 ? null : (locals.ans[index] ?? null) };
      const title =
        line === 30 && !branch
          ? bi("Hết lời mời", "No more requests")
          : line === 35 && !branch
            ? bi("Không có vi phạm", "No conflicts found")
            : titles[line];
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.vars = step.vars.filter(({ name }) => !["self", "uf", "restrictions", "requests"].includes(name));
    }
    return run;
  };
};
