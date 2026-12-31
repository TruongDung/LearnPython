"use strict";

module.exports = function configure(lesson) {
  const { builder, liveArgs } = lesson;
  const bi = (vi, en) => ({ vi, en });
  lesson.statement = bi(
    "Trong đồ thị hình sao, nút nào nối trực tiếp với tất cả các nút còn lại?",
    "Which node in this star connects directly to every other node?",
  );
  lesson.inputLabel = bi("Danh sách cạnh · [edges]", "Edge list · [edges]");
  lesson.complexity.note = bi("Chỉ đọc hai cạnh.", "Read just two edges.");
  const titles = {
    3: bi("Lấy hai đầu cạnh đầu tiên", "Read both ends of the first edge"),
    4: bi("Đọc cạnh thứ hai", "Read the second edge"),
    6: bi("Cạnh thứ hai có chứa a?", "Does the second edge contain a?"),
    7: bi("Cả hai cạnh đều chứa a", "Both edges contain a"),
    9: bi("Đầu chung là b", "The shared endpoint is b"),
    11: bi("Trả về tâm hình sao", "Return the center"),
  };
  lesson.liveArgs = (input) => {
    const [edges] = liveArgs(input);
    const fail = () => {
      throw new RangeError("1791 · Cần đồ thị hình sao / Expected a star · [[[1,2],[2,3],[4,2]]]");
    };
    if (!Array.isArray(edges) || edges.length < 2) fail();
    const degree = Array(edges.length + 2).fill(0);
    for (const edge of edges) {
      if (
        !Array.isArray(edge) ||
        edge.length !== 2 ||
        edge[0] === edge[1] ||
        !edge.every((x) => Number.isInteger(x) && x >= 1 && x <= edges.length + 1)
      )
        fail();
      for (const x of edge) degree[x]++;
    }
    if (degree.includes(edges.length) && degree.slice(1).every((d) => d > 0)) return [edges];
    fail();
  };
  lesson.builder = (input) => {
    lesson.liveArgs(input);
    const run = builder(input);
    for (const step of run.steps) {
      const { line } = step.catalogLessonView;
      const title = titles[line];
      step.vars = step.vars.filter((item) => item.name !== "self");
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
    }
    return run;
  };
};
