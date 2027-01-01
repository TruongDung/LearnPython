"use strict";

const { bi, integer, gridInput, heapPop, heapPush, heapify, pictureTrace } = require("./picture-study-shared");
const base = require("./heap")[378];
const code = [
  "import heapq",
  "",
  "class Solution:",
  "    def kthSmallest(self, matrix, k):",
  "        n = len(matrix)",
  "        heap = []",
  "",
  "        for r in range(n):",
  "            heap.append((matrix[r][0], r, 0))",
  "        heapq.heapify(heap)",
  "",
  "        for rank in range(1, k + 1):",
  "            val, r, c = heapq.heappop(heap)",
  "            if c + 1 < n:",
  "                nxt = matrix[r][c + 1]",
  "                heapq.heappush(heap, (nxt, r, c + 1))",
  "",
  "        return val",
];

function parse(input, params = {}) {
  const matrix = gridInput(input, { square: true, min: -1000000000, max: 1000000000 });
  matrix.forEach((row, r) => row.forEach((value, c) => {
    if (c && value < row[c - 1] || r && value < matrix[r - 1][c]) throw new RangeError("#378: hàng và cột phải tăng dần / rows and columns must be sorted.");
  }));
  return { matrix, k: integer(params.k ?? 8, 1, matrix.length ** 2, "k") };
}
function builder(input, params) {
  const { matrix, k } = parse(input, params);
  const n = matrix.length, heap = [], taken = [];
  const trace = pictureTrace(378, code, ["k", "rank", "val", "r", "c", "len(heap)", "heap[0][0]", "matrix[r][c+1]"]);
  let rank, val, r, c, nxt;
  function emit(line, phase, action = null, final = false) {
    const ready = line >= 6;
    const cursor = c == null ? null : [r, c];
    trace.emit(line, phase, {
      k, rank, val, r, c, "len(heap)": ready ? heap.length : null,
      "heap[0][0]": heap[0]?.[0], "matrix[r][c+1]": cursor && matrix[r][c + 1],
    }, { matrix, k, heap, heapReady: ready, taken, action, cursor, rank, nxt }, final);
    const step = trace.steps.at(-1);
    step.title = titles[phase];
  }

  emit(5, "size");
  emit(6, "empty");
  for (let row = 0; row < n; row++) {
    r = row;
    emit(8, "row", { kind: "row", r, c: 0 });
    heap.push([matrix[r][0], r, 0]);
    emit(9, "seed", { kind: "seed", r, c: 0, val: matrix[r][0] });
  }
  emit(8, "rows-done");
  heapify(heap);
  emit(10, "heapify");
  for (let i = 1; i <= k; i++) {
    rank = i;
    emit(12, "rank");
    [val, r, c] = heapPop(heap);
    taken.push({ val, r, c });
    emit(13, "pop", { kind: "pop", val, r, c });
    emit(14, "check", { kind: "check", pass: c + 1 < n, r, c });
    if (c + 1 < n) {
      nxt = matrix[r][c + 1];
      emit(15, "next", { kind: "next", val: nxt, r, c: c + 1 });
      heapPush(heap, [nxt, r, c + 1]);
      emit(16, "push", { kind: "push", val: nxt, r, c: c + 1 });
    }
  }
  emit(12, "done");
  emit(18, "return", null, true);
  return { original: matrix, answer: val, steps: trace.steps };
}

const titles = {
  size: bi("Đếm số hàng", "Count the rows"),
  empty: bi("Tạo heap rỗng", "Start with an empty heap"),
  row: bi("Chọn đầu hàng", "Select the row's first cell"),
  seed: bi("Thêm ô đầu hàng", "Add the first cell"),
  "rows-done": bi("Đã đủ các hàng", "All rows represented"),
  heapify: bi("Đưa số nhỏ nhất lên gốc", "Move the minimum to the root"),
  rank: bi("Chọn số nhỏ nhất", "Select the minimum"),
  pop: bi("Lấy gốc của heap", "Pop the root"),
  check: bi("Còn ô bên phải?", "Is there a right neighbor?"),
  next: bi("Đọc ô bên phải", "Read the right neighbor"),
  push: bi("Thêm ứng viên cùng hàng", "Push the next value from the same row"),
  done: bi("Đã lấy đủ k số", "Popped k values"),
  return: bi("Trả về số thứ k", "Return the kth value"),
};

module.exports = { 378: { ...base, code, builder, debugMode: "line-by-line", liveArgs: (input, params) => { const p = parse(input, params); return [p.matrix, p.k]; },
  statement: bi("Tìm phần tử nhỏ thứ k trong ma trận có hàng và cột tăng dần.", "Find the kth smallest value in a matrix with sorted rows and columns."),
  inputLabel: bi("Ma trận · hàng ngăn bằng ; · tối đa 10×10", "Matrix · rows separated by ; · up to 10×10"),
  complexity: { time: "O(n + k log(n+1))", space: "O(n)", note: bi("Mỗi hàng giữ một ứng viên trong heap.", "One candidate per row in the heap.") } } };
