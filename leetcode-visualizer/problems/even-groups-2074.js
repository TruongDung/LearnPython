"use strict";

const bi = (vi, en) => ({ vi, en });
const titles = {
  3: bi("Thêm nút giả trước đầu danh sách", "Add a dummy node before the head"),
  4: bi("Đặt before trước nhóm đầu", "Place before just outside the first group"),
  5: bi("Bắt đầu với một nút", "Start with one node"),
  7: bi("Còn nhóm nào không?", "Any nodes left?"),
  8: bi("Bắt đầu đếm từ trước nhóm", "Start counting from before the group"),
  9: bi("Đặt số nút về 0", "Reset the node count"),
  10: bi("Còn chỗ và còn nút?", "Room for another node?"),
  11: bi("Di chuyển last một nút", "Advance last one node"),
  12: bi("Đếm thêm một nút", "Count one more node"),
  14: bi("Số nút thực tế có chẵn không?", "Is the actual length even?"),
  15: bi("Nút đầu sẽ trở thành đuôi", "The first node will become the tail"),
  16: bi("Còn nút cần đưa lên đầu?", "Another node to move to the front?"),
  17: bi("Chọn nút ngay sau tail", "Pick the node after tail"),
  18: bi("Nối tail qua nút vừa chọn", "Bypass the selected node"),
  19: bi("Trỏ move đến đầu nhóm", "Point move at the group head"),
  20: bi("Nối before với đầu mới", "Link before to the new head"),
  21: bi("Đã đảo xong nhóm chẵn", "Even group reversed"),
  23: bi("Giữ nguyên nhóm lẻ", "Keep the odd group in order"),
  25: bi("Tăng kích thước nhóm kế tiếp", "Grow the next group by one"),
  27: bi("Trả về danh sách đã nối", "Return the reconnected list"),
};

module.exports = function configure(lesson) {
  const { liveArgs, builder } = lesson;
  lesson.titleVi = bi("Đảo các nhóm có số nút chẵn", lesson.title.en);
  lesson.inputLabel = bi("Danh sách liên kết · [[1,2,3,4,5]]", "Linked list · [[1,2,3,4,5]]");
  lesson.statement = bi(
    "Chia danh sách thành các nhóm dài 1, 2, 3… Nhóm cuối có thể ngắn hơn. Chỉ đảo những nhóm có số nút thực tế chẵn.",
    "Split the list into groups of 1, 2, 3… nodes. The last group can be shorter. Reverse only groups whose actual length is even.",
  );
  lesson.approach = [
    bi(
      "Đếm số nút thật của nhóm. Nhóm 3 chỉ còn 2 nút thì vẫn đảo.",
      "Count the actual nodes. If group 3 has only two nodes, reverse it.",
    ),
    bi(
      "Giữ nút đầu làm đuôi. Lần lượt chuyển nút ngay sau đuôi lên đầu nhóm.",
      "Keep the original head as the tail. Repeatedly move its next node to the front.",
    ),
  ];
  lesson.complexity = {
    time: "O(n)",
    space: "O(1)",
    note: bi(
      "Mỗi nút được đếm một lần và đưa lên đầu tối đa một lần.",
      "Count each node once and move it to the front at most once.",
    ),
  };
  lesson.liveArgs = (input) => {
    const args = liveArgs(input);
    const nodes = args[0]?.values;
    if (!Array.isArray(nodes) || !nodes.length || !nodes.every(Number.isSafeInteger))
      throw new RangeError("#2074 · [[1,2,3,4,5]] · 1–80 integers");
    return args;
  };
  lesson.builder = (input) => {
    lesson.liveArgs(input);
    const run = builder(input);
    const first = run.steps[0].catalogLessonView;
    // Original indices identify nodes even when several values are equal.
    const initial = new Map(first.objects.map((n) => [n.id, n.fields]));
    const ids = new Map([[first.locals.dummy.id, -1]]);
    for (let ref = first.locals.head; ref; ref = initial.get(ref.id).next) ids.set(ref.id, ids.size - 1);
    const index = (ref) => (ref ? ids.get(ref.id) : null);
    const label = (ref) => (index(ref) === -1 ? "dummy" : ref ? "#" + index(ref) : "∅");
    let start = 0,
      size = 0,
      actual = 0;
    for (const step of run.steps) {
      const v = step.catalogLessonView;
      const { line, locals: l, branch } = v;
      if (line === 7 && branch) {
        start += actual;
        size = l.size;
        actual = Math.min(size, ids.size - 1 - start);
      }
      const next = new Map(v.objects.map((n) => [index(n), index(n.fields.next)]));
      const order = [];
      for (let node = next.get(-1); node != null; node = next.get(node)) order.push(node);
      v.group = {
        start,
        size,
        actual,
        order,
        before: index(l.before),
        last: line >= 8 && line <= 14 ? index(l.last) : null,
        tail: line >= 15 && line <= 21 ? index(l.tail) : null,
        move: line >= 17 && line <= 20 ? index(l.move) : null,
        moveNext: line === 18 || line === 19 ? next.get(index(l.move)) : null,
      };
      const title = titles[line];
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.vars = step.vars.filter((item) => !["self", "_"].includes(item.name));
      for (const item of step.vars) if (item.value?.type === "ListNode") item.value = label(item.value);
    }
    return run;
  };
};
