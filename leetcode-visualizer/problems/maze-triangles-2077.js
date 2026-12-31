"use strict";

const bi = (vi, en) => ({ vi, en });
const titles = {
  3: bi("Tạo bảng láng giềng", "Start an empty adjacency map"),
  4: bi("Chọn hành lang", "Pick a corridor"),
  5: bi("Đặt phòng số nhỏ trước", "Put the smaller room first"),
  6: bi("Lưu v vào tập láng giềng của u", "Store v among the neighbors of u"),
  8: bi("Bắt đầu đếm tam giác", "Start counting triangles"),
  9: bi("Chọn phòng đầu tiên", "Choose the first room"),
  10: bi("Đi từ u đến v", "Step from u to v"),
  11: bi("Đi tiếp đến w", "Continue to w"),
  12: bi("Có lối về u không?", "Is there a corridor back to u?"),
  13: bi("Đếm thêm một tam giác", "Count one more triangle"),
  15: bi("Trả về số tam giác", "Return the triangle count"),
};
const exits = {
  4: bi("Đã lưu hết hành lang", "All corridors stored"),
  9: bi("Đã xét hết phòng xuất phát", "All starting rooms checked"),
  10: bi("Hết lựa chọn cho v", "No more choices for v"),
  11: bi("Hết lựa chọn cho w", "No more choices for w"),
};

module.exports = function configure(lesson) {
  const { liveArgs, builder } = lesson;
  lesson.titleVi = bi("Đường đi trở về cùng một phòng", lesson.title.en);
  lesson.inputLabel = bi("[số phòng, các hành lang]", "[n, corridors]");
  lesson.statement = bi(
    "Đếm các vòng đi qua đúng ba phòng khác nhau. Đổi điểm xuất phát hay đi ngược chiều vẫn là cùng một vòng.",
    "Count loops through three distinct rooms. Changing the start or reversing direction gives the same loop.",
  );
  lesson.approach = [
    bi(
      "Hành lang đi được hai chiều. Chỉ lưu chiều từ số nhỏ đến số lớn để tránh đếm trùng.",
      "Corridors go both ways. Store only the increasing direction to avoid duplicates.",
    ),
    bi(
      "Với u < v < w, đi từ u qua v tới w. Nếu có cạnh u–w thì cộng 1.",
      "Follow u < v < w. Count the triangle if u and w are connected.",
    ),
  ];
  lesson.complexity = {
    time: "O(m + p)",
    space: "O(m)",
    note: bi(
      "m hành lang, p đường đi hai bước có số phòng tăng dần. Mỗi đường cần một lần tra tập hợp.",
      "m corridors and p increasing two-step paths. Each path needs one set lookup.",
    ),
  };
  lesson.liveArgs = (input) => {
    const args = liveArgs(input);
    const [n, corridors] = args;
    if (
      !Number.isInteger(n) ||
      n < 1 ||
      n > 1000 ||
      !Array.isArray(corridors) ||
      !corridors.every(
        (edge) =>
          Array.isArray(edge) &&
          edge.length === 2 &&
          edge[0] !== edge[1] &&
          edge.every((x) => Number.isInteger(x) && x >= 1 && x <= n),
      )
    )
      throw new RangeError("#2077 · [3, [[1,2],[2,3],[3,1]]] · 1 ≤ u,v ≤ n ≤ 1000 · u ≠ v");
    return args;
  };
  lesson.builder = (input) => {
    lesson.liveArgs(input);
    const run = builder(input);
    const triangles = [];
    for (const step of run.steps) {
      const view = step.catalogLessonView;
      const { line, branch, locals: l } = view;
      const exit = branch === false && exits[line];
      // The loop variables survive in Python after an iteration ends.
      let path = [];
      if (line === 4 && branch) path = [l.a, l.b];
      if (line === 5 || line === 6) path = [l.u, l.v];
      if (line >= 9 && line <= 13) {
        const depth = Math.min(line - 8, 3) - (exit ? 1 : 0);
        path = [l.u, l.v, l.w].slice(0, depth);
      }
      if (line === 13) triangles.push(path);
      view.maze = { path, triangles: view.final ? triangles : triangles.slice(-3) };
      const title = exit || titles[line];
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.vars = step.vars.filter(({ name }) => !["self", "corridors", "graph"].includes(name));
      if ([6, 10, 11, 12].includes(line)) {
        const room = line === 11 ? l.v : l.u;
        const neighbors = l.graph.__pairs__.find(([key]) => key === room)?.[1] ?? [];
        step.vars.push({ name: `graph[${room}]`, value: neighbors, rawValue: neighbors });
      }
    }
    return run;
  };
};
