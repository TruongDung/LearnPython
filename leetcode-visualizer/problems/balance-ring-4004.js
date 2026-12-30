"use strict";

const bi = (vi, en) => ({ vi, en });
const phase = (line) => {
  if (line <= 6) return bi("Kiểm tra tổng", "Check the total");
  if (line <= 10) return bi("Đếm số đơn vị thiếu", "Count missing units");
  if (line <= 25) return bi("Nối các ô và tạo cạnh ngược", "Build the network and reverse edges");
  if (line <= 35) return bi("Chuẩn bị tìm đường", "Start a shortest-path search");
  if (line <= 39) return bi("Lấy đỉnh và xét cạnh", "Visit the next edge");
  if (line <= 48) return bi("Tìm đường rẻ hơn", "Find a cheaper route");
  if (line <= 55) return bi("Tìm lượng có thể chuyển", "Find the transfer limit");
  if (line <= 63) return bi("Cập nhật dung lượng còn lại", "Update residual capacities");
  if (line === 64) return bi("Ghi nhận lượng đã chuyển", "Record the transfer");
  return bi("Tổng số bước", "Total moves");
};

module.exports = function configure(lesson) {
  lesson.premium = true;
  delete lesson.code2;
  delete lesson.code2Label;
  lesson.statement = bi(
    "Mỗi bước chuyển 1 đơn vị sang ô kề trái hoặc phải trên vòng. Cần ít nhất bao nhiêu bước để mọi ô không âm? Nếu không thể, trả về −1.",
    "Each move passes one unit to a neighbor on the ring. Minimize moves until every balance is nonnegative, or return −1 if impossible.",
  );
  lesson.approach = [
    bi("Tổng âm thì không thể bù hết.", "A negative sum cannot cover all deficits."),
    bi(
      "Nối nguồn với ô dư, ô thiếu với đích. Qua một ô kề tốn 1 bước.",
      "Connect the source to surpluses and deficits to the sink. Each hop costs one.",
    ),
    bi(
      "Đẩy luồng qua đường rẻ nhất. Cạnh ngược cho phép hủy một lần chuyển trước đó.",
      "Send flow along a cheapest path. Reverse edges can undo previous transfers.",
    ),
  ];
  lesson.complexity = {
    time: "O(F × n²)",
    space: "O(n)",
    note: bi(
      "F là tổng số đơn vị thiếu. Mỗi lần tìm đường bằng SPFA đẩy ít nhất một đơn vị.",
      "F is the total deficit. Each SPFA search sends at least one unit.",
    ),
  };
  const build = lesson.builder;
  lesson.builder = (input) => {
    const [balance] = lesson.liveArgs(input);
    if (!Array.isArray(balance) || !balance.length || !balance.every(Number.isSafeInteger))
      throw new Error("Nhập mảng số nguyên / Enter a nonempty integer array · [[-1,2,-1]]");
    const run = build(input);
    const amounts = balance.slice();
    let path = [];
    for (const step of run.steps) {
      const v = step.catalogLessonView,
        { locals: x, line } = v;
      if (line === 28) path = [];
      // Freeze the cost and direction of the selected residual edges before
      // the graph is updated backwards, starting at the sink.
      if (line === 49) {
        path = [];
        for (let to = x.sink; to !== x.source;) {
          const from = x.parent_node[to];
          const cost = x.graph[from][x.parent_edge[to]][2];
          if (from !== x.source && to !== x.sink) path.unshift({ from, to, cost });
          to = from;
        }
      }
      if (line === 64) {
        amounts[path[0].from] -= x.push_flow;
        amounts[path.at(-1).to] += x.push_flow;
      }
      v.ring = { amounts: amounts.slice(), path };
      const title = phase(line);
      step.title = bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`);
      step.vars = step.vars.filter((item) => item.name !== "self");
    }
    return run;
  };
};
