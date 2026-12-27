"use strict";
const { define } = require("./catalog-lesson");
const bi = (vi, en) => ({ vi, en });

const lesson = define(488, "Zuma Game", "backtracking", ["WWRRBBWW", "WRBRW"], 2, `
class Solution:
    def findMinStep(self, board: str, hand: str) -> int:
        from collections import deque
        import re

        def clean(text):
            while True:
                after = re.sub(r"R{3,}|Y{3,}|B{3,}|G{3,}|W{3,}", "", text)
                if after == text:
                    return text
                text = after

        board = clean(board)
        hand = "".join(sorted(hand))
        queue = deque([(board, hand, 0)])
        seen = {(board, hand)}

        while queue:
            row, left, depth = queue.popleft()
            if not row:
                return depth

            # Every color on the board needs at least three balls.
            if any(row.count(c) + left.count(c) < 3 for c in set(row)):
                continue

            for ball in sorted(set(left)):
                rest = left.replace(ball, "", 1)
                for i in range(len(row)):
                    if i and row[i - 1] == ball:
                        continue

                    # Match a color or split a pair of another color.
                    split = i > 0 and row[i - 1] == row[i]
                    if row[i] != ball and not split:
                        continue

                    placed = row[:i] + ball + row[i:]
                    following = clean(placed)
                    if not following:
                        return depth + 1

                    state = (following, rest)
                    if state not in seen:
                        seen.add(state)
                        queue.append((following, rest, depth + 1))

        return -1
`, {
  names: ["board", "hand"], difficulty: "hard",
  time: "O(S · H · N³)", space: "O(S · (N + H))",
  traceOptions: {maxEvents: 20000, summarizeLocals: {queue: 2, seen: 0}},
  guideVi: "BFS thử theo số bi đã chèn. Mỗi lần chèn, xóa hết các nhóm từ 3 bi cùng màu liền nhau rồi mới xét lượt tiếp.",
  guide: "BFS tries fewer insertions first. After each insertion remove every run of 3 or more equal balls until the row settles.",
});
lesson.statement = bi(
  "Chèn từng bi từ tay vào hàng. Nhóm từ 3 bi cùng màu liền nhau tự biến mất. Cần ít nhất bao nhiêu bi để xóa hết hàng? Trả về −1 nếu không thể.",
  "Insert balls from your hand. Runs of 3 or more matching balls disappear. Find the fewest insertions that clear the row, or −1 if impossible."
);
lesson.complexity.note = bi("S trạng thái, H bi trong tay, N tổng số bi.", "S states, H balls in hand, N balls in total.");
lesson.inputLabel = bi('JSON · [hàng bi, bi trong tay] · R Y B G W', 'JSON · [board, hand] · R Y B G W');

const parse = lesson.liveArgs;
lesson.liveArgs = input => {
  const args = parse(input);
  if (args.some((s,i) => typeof s !== "string" || s.length > (i ? 5 : 16) || /[^RYBGW]/.test(s))) {
    throw new Error("Chỉ dùng R Y B G W, tối đa 16 bi trên hàng và 5 bi trong tay. / Use R Y B G W, up to 16 board balls and 5 hand balls.");
  }
  return args;
};
const trace = lesson.builder;
lesson.builder = input => {
  lesson.liveArgs(input);
  return trace(input);
};
module.exports = lesson;
