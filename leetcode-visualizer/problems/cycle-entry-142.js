"use strict";
const { define } = require("./catalog-lesson");
const bi = (vi, en) => ({ vi, en });

const makeLesson = (source) =>
  define(142, "Linked List Cycle II", "list", [[3, 2, 0, -4], 1], 1, source, {
    kinds: ["cycle"],
    answerKind: "cycle-entry",
    names: ["values", "pos"],
    time: "O(n)",
    space: "O(n)",
    vi: "Tìm nút vào vòng lặp",
  });
const lesson = makeLesson(`
class Solution:
    def detectCycle(self, head: Optional[ListNode]) -> Optional[ListNode]:
        node_seen = set()
        node = head
        while node is not None:
            if node in node_seen:
                return node
            else:
                node_seen.add(node)
                node = node.next

        return None
`);
const floyd = makeLesson(`
class Solution:
    def detectCycle(self, head: Optional[ListNode]) -> Optional[ListNode]:
        slow = fast = head

        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next

            if slow is fast:
                slow = head

                while slow is not fast:
                    slow = slow.next
                    fast = fast.next

                return slow

        return None
`);
lesson.code2 = floyd.code;
lesson.codeLabel = bi("Cách 1 · Hash Set", "Approach 1 · Hash Set");
lesson.code2Label = bi("Cách 2 · Slow & Fast (Floyd)", "Approach 2 · Slow & Fast (Floyd)");
lesson.extraParams = [
  {
    key: "approach",
    type: "select",
    label: bi("Cách giải", "Approach"),
    default: 1,
    options: [
      { value: 1, label: lesson.codeLabel },
      { value: 2, label: lesson.code2Label },
    ],
  },
];
lesson.complexity2 = {
  time: "O(n)",
  space: "O(1)",
  note: bi(
    "Chỉ cần hai con trỏ. Hình hỗ trợ tối đa 80 nút.",
    "Only two pointers. The diagram supports up to 80 nodes.",
  ),
};
lesson.inputLabel = bi(
  "[Dãy giá trị, vị trí đuôi nối về] · −1 nếu không có vòng",
  "[Values, tail link index] · −1 for no cycle",
);
lesson.statement = bi(
  "Đi từ head theo next. Trả về nút đầu tiên gặp lại hoặc None nếu hết danh sách. Hình dùng # để đánh số nút từ 0.",
  "Follow next from head. Return the first node visited twice, or None at the end. The diagram numbers nodes from #0.",
);
lesson.tags = [
  { key: "hash-set", vi: "Hash Set", en: "Hash Set" },
  { key: "two-pointer", vi: "Hai con trỏ", en: "Two Pointers" },
];
lesson.approach = [
  bi(
    "Cách 1 · Lưu chính nút vào node_seen. Hai nút có thể cùng giá trị.",
    "Approach 1 · Store node references in node_seen. Different nodes may have the same value.",
  ),
  bi(
    "Cách 2 · slow đi 1 bước, fast đi 2. Khi gặp nhau, đưa slow về head rồi cho cả hai đi 1 bước mỗi lượt.",
    "Approach 2 · Move slow by one and fast by two. When they meet, reset slow to head and move both one step at a time.",
  ),
  bi(
    "Cách 2 · Lúc gặp, fast đi xa gấp đôi slow. Khoảng cách chênh lệch là một số vòng tròn đầy đủ. Vì vậy, đi thêm đúng số bước từ head tới cửa vào sẽ đưa cả hai tới đó.",
    "Approach 2 · At the meeting, fast has traveled twice as far as slow. Their distance difference is a whole number of cycles. Moving both by the length of the prefix after the reset brings them to the entry.",
  ),
  bi(
    "Gặp None thì không có vòng. Kết quả hiển thị là chỉ số nút hoặc −1.",
    "None means no cycle. The output shows the node index or −1.",
  ),
];
lesson.complexity.note = bi(
  "Mỗi nút được lưu tối đa một lần. Hình hỗ trợ tối đa 80 nút.",
  "Store each node at most once. The diagram supports up to 80 nodes.",
);

const parse = lesson.liveArgs;
lesson.liveArgs = (input) => {
  const [values, pos] = parse(input);
  if (
    !Array.isArray(values) ||
    !values.every(Number.isSafeInteger) ||
    !Number.isInteger(pos) ||
    pos < -1 ||
    pos >= values.length
  )
    throw new RangeError("#142 · [[3,2,0,-4],1] · −1 ≤ pos < n");
  return [values, pos];
};

const build = lesson.builder;
lesson.builder = (input) => {
  lesson.liveArgs(input);
  const run = build(input);
  for (const step of run.steps) {
    const v = step.catalogLessonView;
    const indices = new Map(v.objects.map((n) => [n.id, n.fields.index]));
    const index = (ref) => (ref == null ? null : indices.get(ref.id));
    // Python sets do not have display order. Arrange nodes in list order.
    const seen = v.locals.node_seen.map(index).sort((a, b) => a - b);
    const node = index(v.locals.node);
    const from = index(v.oldValues.node);
    const hit = v.line === 6 && v.branch;
    v.cycle = { node, seen, from, hit };
    const label = (i) => (i == null ? "None" : "#" + i);
    step.vars = [
      { name: "head", value: label(index(v.locals.head)) },
      { name: "node_seen", value: "{" + seen.map(label).join(", ") + "}", rawValue: seen },
    ];
    if (Object.hasOwn(v.locals, "node")) step.vars.push({ name: "node", value: label(node) });
    const titles = {
      3: bi("Tạo tập rỗng", "Create an empty set"),
      4: bi("Bắt đầu từ head", "Start at head"),
      5:
        node == null
          ? bi("Hết danh sách", "End of list")
          : bi("Xét nút " + label(node), "Check node " + label(node)),
      6: hit ? bi("Đã gặp " + label(node), "Seen " + label(node) + " before") : bi("Nút mới", "New node"),
      7: bi("Nút vào vòng", "Cycle entry"),
      9: bi("Lưu " + label(node), "Save " + label(node)),
      10: bi("Đi theo next", "Follow next"),
      12: bi("Không có vòng", "No cycle"),
    };
    step.title = titles[v.line];
  }
  return run;
};
// Read the actual Python references. Keep the route through the intermediate
// node even if a two-step hop ends where it started.
lesson.builder2 = (input) => {
  lesson.liveArgs(input);
  const run = floyd.builder(input);
  let previous,
    meeting = null;
  for (const step of run.steps) {
    const v = step.catalogLessonView;
    const indices = new Map(v.objects.map((n) => [n.id, n.fields.index]));
    const index = (ref) => (ref == null ? null : indices.get(ref.id));
    const slow = index(v.locals.slow),
      fast = index(v.locals.fast);
    const line = v.line;
    if (line === 9 && v.branch) meeting = slow;
    const reset = line === 10;
    const moved = [6, 10, 13].includes(line) ? "slow" : [7, 14].includes(line) ? "fast" : null;
    const path = moved ? [previous[moved]] : [];
    if (line === 7) {
      const intermediate = v.objects.find((n) => n.fields.index === previous.fast).fields.next;
      path.push(index(intermediate));
    }
    if (moved) path.push(moved === "slow" ? slow : fast);
    const phase = line >= 10 && line <= 16 ? 2 : 1;
    const matched = (line === 9 && v.branch) || (line === 12 && !v.branch);
    v.pointers = { slow, fast, phase, meeting, matched, reset, moved, path };
    previous = v.pointers;
    step.codeBlock = 2;
    const label = (i) => (i == null ? "None" : "#" + i);
    step.vars = Object.entries({ head: index(v.locals.head), slow, fast }).map(([name, i]) => ({
      name,
      value: label(i),
    }));
    const titles = {
      3: bi("Cùng bắt đầu ở head", "Both start at head"),
      5: v.branch
        ? bi("fast có thể đi tiếp", "fast can advance")
        : bi("Đã tới cuối danh sách", "Reached the end"),
      6: bi("slow đi 1 bước", "Move slow one step"),
      7: bi("fast đi 2 bước", "Move fast two steps"),
      9: v.branch
        ? bi("Gặp nhau tại " + label(slow), "Meet at " + label(slow))
        : bi("Hai nút khác nhau", "Different nodes"),
      10: bi("Đưa slow về head", "Reset slow to head"),
      12: v.branch
        ? bi("Cùng tiến từng bước", "Advance in lockstep")
        : bi("Gặp tại nút vào vòng", "Meet at the cycle entry"),
      13: bi("slow đi 1 bước", "Move slow one step"),
      14: bi("fast đi 1 bước", "Move fast one step"),
      16: bi("Nút vào vòng", "Cycle entry"),
      18: bi("Không có vòng", "No cycle"),
    };
    step.title = titles[line];
  }
  return run;
};
module.exports = lesson;
