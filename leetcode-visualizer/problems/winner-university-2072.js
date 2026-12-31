"use strict";

const bi = (vi, en) => ({ vi, en });
const titles = {
  1: bi("Đếm sinh viên đạt ở New York", "Count qualifying students in New York"),
  2: bi("Đếm các dòng đạt ở New York", "Count qualifying New York rows"),
  3: bi("Đọc bảng NewYork", "Read NewYork"),
  4: bi("Giữ điểm từ 90 trở lên", "Keep scores of 90 or higher"),
  5: bi("Lưu tổng của New York", "Save New York’s count"),
  6: bi("Đếm sinh viên đạt ở California", "Count qualifying students in California"),
  7: bi("Đếm các dòng đạt ở California", "Count qualifying California rows"),
  8: bi("Đọc bảng California", "Read California"),
  9: bi("Giữ điểm từ 90 trở lên", "Keep scores of 90 or higher"),
  10: bi("Lưu tổng của California", "Save California’s count"),
  11: bi("Xét các trường hợp theo thứ tự", "Check the cases in order"),
  12: bi("New York có nhiều bạn đạt hơn?", "Does New York have more qualifying students?"),
  13: bi("New York thắng", "New York wins"),
  14: bi("California có nhiều bạn đạt hơn?", "Does California have more qualifying students?"),
  15: bi("California thắng", "California wins"),
  16: bi("Hai trường có cùng số bạn đạt", "Both counts are equal"),
  17: bi("Trả về cột winner", "Return the winner column"),
  18: bi("Ghép hai số đếm vào một dòng", "Combine both counts into one row"),
};

module.exports = function configure(lesson) {
  const { builder, liveArgs, code2: code, __catalog: entry } = lesson;
  entry.harness = lesson.code.join("\n");
  lesson.code = code;
  lesson.code2 = lesson.code2Label = null;
  lesson.sourceLanguage = "sql";
  lesson.codeLabel = bi("SQL · từng dòng truy vấn", "SQL · query walkthrough");
  lesson.titleVi = bi("Trường đại học chiến thắng", lesson.title.en);
  lesson.inputLabel = bi("Hai bảng điểm · NewYork và California", "Score tables · NewYork and California");
  lesson.statement = bi(
    "Trường có nhiều sinh viên đạt ít nhất 90 điểm hơn sẽ thắng. Trả về New York University, California University hoặc No Winner nếu hòa.",
    "The university with more students scoring at least 90 wins. Return New York University, California University or No Winner for a tie.",
  );
  lesson.approach = [
    bi(
      "Lọc điểm ≥ 90 ở mỗi bảng. COUNT(*) đếm từng sinh viên, kể cả khi trùng điểm.",
      "Filter each table on score ≥ 90. COUNT(*) includes every student, even with identical scores.",
    ),
    bi(
      "Ghép hai tổng rồi dùng CASE để chọn trường thắng hoặc trả về No Winner.",
      "Join the two counts and use CASE to choose the winner or return No Winner.",
    ),
  ];
  lesson.complexity = {
    time: "O(n + m)",
    space: "O(1)",
    note: bi("Duyệt hai bảng, giữ hai số đếm.", "Scan both tables and keep two counts."),
  };
  lesson.liveArgs = (input) => {
    const args = liveArgs(input);
    for (const name of ["NewYork", "California"]) {
      const rows = args[0]?.[name];
      const seen = new Set();
      if (!Array.isArray(rows)) throw new RangeError(`2072 · ${name} · [{student_id, score}]`);
      for (const row of rows) {
        if (
          !Number.isSafeInteger(row?.student_id) ||
          seen.has(row.student_id) ||
          !(row.score === null || Number.isSafeInteger(row.score))
        )
          throw new RangeError(`2072 · ${name} · unique student_id, integer score or NULL`);
        seen.add(row.student_id);
      }
    }
    return args;
  };
  lesson.builder = (input) => {
    const args = lesson.liveArgs(input);
    const { answer } = builder(input);
    const steps = [];
    const totals = [null, null];
    const scanned = [0, 0];
    // Replay logical SQL clauses. SQLite supplies the result, not a physical row execution order.
    function emit(line, school = null, index = null, branch = null) {
      const final = line === 17;
      const revealed = [13, 15, 16, 17].includes(line);
      const locals = {};
      if (index != null) {
        const row = args[0][school === 0 ? "NewYork" : "California"][index];
        locals.student_id = row.student_id;
        locals.score = row.score ?? "NULL";
      }
      if (totals[0] != null) locals.ny = totals[0];
      if (totals[1] != null) locals.ca = totals[1];
      if (revealed) locals.winner = answer[0].winner;
      const previous = steps.at(-1)?.catalogLessonView.locals || {};
      const title = titles[line];
      steps.push({
        codeBlock: 1,
        codeLines: [line],
        final,
        arr: [],
        highlight: [],
        mark: [],
        title: bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`),
        note: bi("", ""),
        vars: Object.entries(locals).map(([name, value]) => ({ name, value, rawValue: value })),
        catalogLessonView: {
          id: 2072,
          group: "sql",
          names: entry.names,
          args,
          teaching: entry.teaching,
          line,
          source: code[line - 1],
          locals,
          branch,
          oldValues: previous,
          changed: Object.keys(locals).filter((key) => locals[key] !== previous[key]),
          frames: [],
          objects: [],
          motion: [],
          final,
          returning: final,
          result: final ? answer : null,
          tally: { school, index, scanned: [...scanned], totals: [...totals] },
        },
      });
    }
    [args[0].NewYork, args[0].California].forEach((rows, school) => {
      const offset = school * 5;
      emit(offset + 1, school);
      emit(offset + 3, school);
      totals[school] = 0;
      if (!rows.length) emit(offset + 4, school);
      rows.forEach(({ score }, i) => {
        const keep = score != null && score >= 90;
        scanned[school]++;
        emit(offset + 4, school, i, keep);
        if (keep) {
          totals[school]++;
          emit(offset + 2, school, i);
        }
      });
      if (!totals[school]) emit(offset + 2, school);
      emit(offset + 5, school);
    });
    emit(18);
    emit(11);
    emit(12, null, null, totals[0] > totals[1]);
    if (totals[0] > totals[1]) emit(13);
    else {
      emit(14, null, null, totals[1] > totals[0]);
      emit(totals[1] > totals[0] ? 15 : 16);
    }
    emit(17);
    const trace = { captured: steps.length, truncated: false };
    for (const step of steps) step.catalogLessonView.trace = trace;
    return { original: args, steps, answer };
  };
};
