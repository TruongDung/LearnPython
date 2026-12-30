"use strict";

const { parseArguments } = require("./catalog-lesson");
const { runTrace } = require("./wasm-picture-trace");
const bi = (vi, en) => ({ vi, en });
const code = [
  "import pandas as pd",
  "",
  "def topLearnerCourseTransitions(course_completions):",
  "    ratings = course_completions.groupby('user_id')['course_rating']",
  "    stats = ratings.agg(courses='size', average='mean').reset_index()",
  "    qualified = stats[(stats.courses >= 5) & (stats.average >= 4)].user_id.to_list()",
  "    selected = course_completions[course_completions.user_id.isin(qualified)]",
  "    ordered = selected.sort_values(['user_id', 'completion_date']).copy()",
  "    ordered['second_course'] = ordered.groupby('user_id').course_name.shift(-1)",
  "    pairs = ordered.dropna(subset=['second_course'])",
  "    pairs = pairs[['course_name', 'second_course']].rename(columns={'course_name': 'first_course'})",
  "    counts = pairs.value_counts(sort=False).reset_index(name='transition_count')",
  "    keys = ['transition_count', 'first_course', 'second_course']",
  "    fold = lambda col: col.str.lower() if col.dtype == 'object' else col",
  "    result = counts.sort_values(keys, ascending=[False, True, True], key=fold)",
  "    return result.reset_index(drop=True)",
];
const columns = ["user_id", "course_id", "course_name", "completion_date", "course_rating"];
const adapter = `

class Solution:
    def run(self, rows):
        df = pd.DataFrame(rows, columns=${JSON.stringify(columns)})
        df['completion_date'] = pd.to_datetime(df['completion_date'])
        return topLearnerCourseTransitions(df).to_dict(orient='records')`;
const stages = {
  4: ["group", "Gom theo người học", "Group by learner"],
  5: ["stats", "Đếm khóa học và tính điểm trung bình", "Count courses and average ratings"],
  6: ["qualify", "Chọn người có ≥ 5 khóa và điểm TB ≥ 4", "Keep learners with ≥ 5 courses and mean ≥ 4"],
  7: ["filter", "Giữ hàng của người đạt", "Filter to qualifying learners"],
  8: ["order", "Xếp khóa học theo ngày", "Order courses by date"],
  9: ["shift", "Ghép với khóa liền sau", "Shift to the next course"],
  10: ["drop", "Bỏ hàng cuối mỗi người", "Drop the last row of each learner"],
  11: ["pairs", "Giữ hai cột của cặp", "Keep the two pair columns"],
  12: ["count", "Gộp cặp trùng và đếm", "Group and count matching pairs"],
  13: ["keys", "Xác định thứ tự xếp hạng", "Set the ranking keys"],
  14: ["fold", "So tên theo chữ thường", "Compare names in lowercase"],
  15: ["rank", "Xếp theo tần suất", "Rank by frequency"],
  16: ["result", "Trả về bảng kết quả", "Return the result table"],
};

function attachCoursePairs3764(lesson) {
  const entry = lesson.__catalog;
  function read(input) {
    const [tables] = parseArguments(input, entry);
    const raw = tables?.course_completions ?? Object.values(tables ?? {})[0];
    const rows = Array.isArray(raw) ? raw.map(row => Array.isArray(row)
      ? Object.fromEntries(columns.map((name, i) => [name, row[i]])) : row) : raw;
    if (!Array.isArray(rows) || !rows.every(row => row && typeof row === "object" &&
        Number.isInteger(row.user_id) && typeof row.course_name === "string" &&
        typeof row.completion_date === "string" && /^\d{4}-\d{2}-\d{2}/.test(row.completion_date) &&
        Number.isInteger(row.course_rating) && row.course_rating >= 1 && row.course_rating <= 5)) {
      throw new Error("Nhập bảng course_completions với user_id, course_name, completion_date và course_rating. / Enter a course_completions table with user_id, course_name, completion_date and course_rating.");
    }
    return rows;
  }
  Object.assign(lesson, {
    code, codeLabel: bi("Pandas · chạy từng dòng", "Pandas · line-by-line"),
    debugMode: "line-by-line",
    statement: bi("Chọn người học có ít nhất 5 khóa và điểm trung bình từ 4. Đếm các cặp khóa học liền nhau của mỗi người, theo ngày hoàn thành.",
      "Keep learners with at least 5 courses and an average rating of 4 or more. Count consecutive courses in each learner's completion order."),
    approach: [bi("Lọc người đạt → xếp theo ngày → ghép khóa kế tiếp → đếm và xếp hạng cặp.",
      "Filter learners → sort by date → pair with the next course → count and rank pairs.")],
    complexity: { time: "O(n log n)", space: "O(n)", note: bi("n là số lượt hoàn thành.", "n is the number of completions.") },
    builder(input) {
      const rows = read(input);
      const trace = runTrace({ code: code.join("\n") + adapter, method: "run", args: [rows], loadBundledPackages: true,
        maxEvents: 60, failOnTruncate: true });
      const events = trace.events.filter(frame => frame.scope === "topLearnerCourseTransitions");
      const steps = events.map((frame, i) => {
        const { line, locals } = frame;
        const [event, vi, en] = stages[line];
        const final = i === events.length - 1;
        const countRows = locals.result ?? locals.counts ?? null;
        const previous = events[i - 1]?.locals ?? {};
        const changed = Object.keys(locals).filter(key => JSON.stringify(locals[key]) !== JSON.stringify(previous[key]));
        return {
          arr: [], highlight: [], mark: [], codeLines: [line], final, note: bi("", ""),
          title: bi(`Dòng ${line} · ${vi}`, `Line ${line} · ${en}`),
          vars: [
            ...(locals.stats ? [{ name: "len(stats)", value: locals.stats.length }] : []),
            ...(locals.qualified ? [{ name: "qualified", value: locals.qualified }] : []),
            ...(locals.pairs ? [{ name: "len(pairs)", value: locals.pairs.length }] : []),
            ...(countRows ? [{ name: "len(counts)", value: countRows.length }] : []),
          ],
          catalogLessonView: {
            id: 3764, group: entry.group, names: ["course_completions"], args: [rows],
            teaching: entry.teaching, line, source: code[line - 1], locals, changed,
            oldValues: Object.fromEntries(changed.filter(key => Object.hasOwn(previous, key)).map(key => [key, previous[key]])),
            frames: frame.frames, branch: frame.branch, returning: frame.returning, returned: frame.returned,
            result: final ? trace.answer : null, final, trace: trace.trace,
          },
          coursePairs3764View: {
            event, rows, stats: locals.stats ?? null, qualified: locals.qualified ?? null,
            visible: locals.ordered ?? locals.selected ?? rows,
            chronological: Boolean(locals.ordered), shifted: line >= 9, dropLast: line >= 10,
            counts: countRows,
          },
        };
      });
      return { original: JSON.parse(input), answer: trace.answer, steps };
    },
  });
}

module.exports = { attachCoursePairs3764 };
