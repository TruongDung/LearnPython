"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi,en) => ({vi,en});
const code = `class Solution:
    def removeCoveredIntervals(self, intervals):
        kept = 0

        # For equal starts, put the longest interval first.
        intervals.sort(key=lambda pair: (pair[0], -pair[1]))
        max_end = float("-inf")

        for start, end in intervals:
            if end <= max_end:
                continue

            kept += 1
            max_end = end

        return kept`;

function parse(input) {
  let rows;
  try {
    const text = String(input).trim();
    rows = Array.isArray(input) ? input : text.startsWith("[") ? JSON.parse(text) :
      text.split(";").filter(s => s.trim()).map(s =>
        s.split(",").map(part => part.trim() ? Number(part) : NaN));
  } catch {
    rows = null;
  }
  if (!Array.isArray(rows) || !rows.length || rows.length > 1000 ||
      rows.some(r => !Array.isArray(r) || r.length !== 2 || !r.every(Number.isSafeInteger) || r[0] >= r[1])) {
    throw new Error("Dùng 1–1000 đoạn, đầu < cuối / Enter 1–1000 intervals with start < end. E.g. 1,4;3,6;2,8");
  }
  return [rows];
}

function tracePayload(input) {
  const args = parse(input);
  // Large inputs use one shared interval list instead of a copy per statement.
  return {code, method:"removeCoveredIntervals", args,
    summarizeLocals:args[0].length > 24 ? {intervals:0} : {}};
}

const actions = {
  3: ["init","Chưa giữ đoạn nào","Start with zero intervals"],
  6: ["sort","Sắp xếp theo điểm đầu","Sort by start"],
  7: ["limit","Khởi tạo biên phải","Initialize the right boundary"],
  9: ["visit","Xét đoạn tiếp theo","Read the next interval"],
  10: ["compare","Điểm cuối có vượt biên?","Does the end extend past the boundary?"],
  11: ["drop","Bỏ đoạn bị bao phủ","Skip the covered interval"],
  13: ["keep","Giữ đoạn này","Keep this interval"],
  14: ["extend","Dời biên phải","Move the right boundary"],
  16: ["result","Số đoạn còn lại","Remaining intervals"],
};

function build(input) {
  const payload = tracePayload(input);
  const original = payload.args[0];
  const trace = runTrace(payload);
  // Stable input IDs let the learner follow a row before and after Python sorts.
  const order = original.map((_,i) => i).sort((a,b) =>
    original[a][0] - original[b][0] || original[b][1] - original[a][1]);
  let i = -1, owner = null, previous = null;
  const steps = trace.events.map((event,index) => {
    const [action,vi,en] = actions[event.line];
    const x = event.locals;
    const done = action === "visit" && !event.branch;
    if (action === "visit" && event.branch) {
      i++;
      previous = owner;
    }
    if (action === "extend") owner = order[i];
    const final = event.returning;
    const active = i >= 0 && !done && !final;
    return {
      arr:[], codeBlock:1, codeLines:[event.line], final,
      title:done ? bi("Đã xét hết các đoạn","End of intervals") : bi(vi,en), note:bi("",""),
      vars:Object.entries(x).map(([name,value])=>({name,value,rawValue:value})),
      covered1288View:{
        ...(index === 0 ? {original,order} : {}),
        line:event.line, action:done ? "done" : action, branch:event.branch,
        current:active ? order[i] : null, owner, previous:active ? previous : null,
        kept:x.kept, maxEnd:x.max_end ?? null, result:final ? event.returned : null,
      },
    };
  });
  return {original,answer:trace.answer,steps};
}

module.exports = {
  id:1288, difficulty:"medium", slug:"remove-covered-intervals",
  category:{key:"greedy",...bi("Tham lam & Sắp xếp","Greedy & Sorting")},
  title:bi("Remove Covered Intervals","Remove Covered Intervals"),
  titleVi:bi("Đếm đoạn còn lại sau khi bỏ đoạn bị bao","Count intervals after removing covered ones"),
  statement:bi("Bỏ những đoạn nằm trọn trong một đoạn khác. Còn lại bao nhiêu đoạn?",
    "Remove intervals fully contained in another interval. How many remain?"),
  approach:[
    bi("Xét điểm đầu từ nhỏ đến lớn. Nếu trùng điểm đầu, xét đoạn dài hơn trước.",
      "Sort by start. For equal starts, visit the longest interval first."),
    bi("Giữ đoạn chỉ khi điểm cuối vượt quá biên phải xa nhất đã gặp.",
      "Keep an interval only if it extends the farthest end seen so far."),
  ],
  defaultInput:"1,4;3,6;2,8", inputKind:"string", extraParams:[],
  inputLabel:bi("Các đoạn · đầu,cuối; đầu,cuối","Intervals · start,end; start,end"),
  complexity:{time:"O(n log n)",space:"O(n)",note:bi("Python dùng O(n) khi sắp xếp. Bước quét dùng O(1).",
    "Python sorting takes O(n) space. The scan takes O(1).")},
  code:code.split("\n"), debugMode:"line-by-line", liveArgs:parse, tracePayload, builder:build,
};
