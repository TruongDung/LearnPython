"use strict";

const bi = (vi, en) => ({ vi, en });
const titles = {
  1: bi("Chọn các cột kết quả", "Choose output columns"),
  2: bi("Mã tài khoản", "Account ID"),
  3: bi("Ngày giao dịch", "Transaction date"),
  4: bi("Nạp cộng, rút trừ", "Add deposits, subtract withdrawals"),
  5: bi("Giữ một dòng cho mỗi giao dịch", "Keep one row per transaction"),
  6: bi("Tài khoản mới bắt đầu từ 0", "Each account starts at zero"),
  7: bi("Xếp từ ngày cũ đến ngày mới", "Sort from earliest to latest"),
  8: bi("Tính từ đầu nhóm đến dòng này", "Include the first through the current row"),
  9: bi("Ghi số dư cuối ngày", "Save the closing balance"),
  10: bi("Đọc bảng giao dịch", "Read the transaction table"),
  11: bi("Trả kết quả theo tài khoản và ngày", "Return rows by account and date"),
};

module.exports = function configure(lesson) {
  const { builder, liveArgs, code2: code, __catalog: entry } = lesson;
  // The worker uses the same parameterized SQLite setup as the lesson.
  entry.harness = lesson.code.join("\n");
  lesson.code = code;
  lesson.code2 = lesson.code2Label = null;
  lesson.sourceLanguage = "sql";
  lesson.codeLabel = bi("SQL · từng dòng truy vấn", "SQL · query walkthrough");
  lesson.titleVi = bi("Số dư tài khoản", "Account Balance");
  lesson.inputLabel = bi("Bảng giao dịch · Transactions", "Transactions table");
  lesson.statement = bi(
    "Tính số dư sau mỗi giao dịch. Mỗi tài khoản bắt đầu từ 0. Sắp xếp theo tài khoản và ngày.",
    "Find the balance after each transaction. Every account starts at zero. Sort by account and day.",
  );
  lesson.complexity = {
    time: "O(n log n)",
    space: "O(n)",
    note: bi("n giao dịch cần sắp xếp.", "Assumes sorting n transactions."),
  };
  lesson.liveArgs = (input) => {
    const args = liveArgs(input);
    const rows = args[0]?.Transactions;
    const seen = new Set();
    const fail = () => {
      throw new RangeError(
        "2066 · Transactions · unique (account_id, day YYYY-MM-DD), Deposit / Withdraw, amount ≥ 0",
      );
    };
    if (!Array.isArray(rows)) fail();
    for (const row of rows) {
      if (
        !Number.isSafeInteger(row?.account_id) ||
        typeof row.day !== "string" ||
        !/^\d{4}-\d\d-\d\d$/.test(row.day) ||
        !Number.isFinite(Date.parse(row.day)) ||
        new Date(row.day).toISOString().slice(0, 10) !== row.day ||
        !["Deposit", "Withdraw"].includes(row.type) ||
        !Number.isSafeInteger(row.amount) ||
        row.amount < 0
      )
        fail();
      const key = row.account_id + "/" + row.day;
      if (seen.has(key)) fail();
      seen.add(key);
    }
    return args;
  };
  lesson.builder = (input) => {
    const args = lesson.liveArgs(input);
    const raw = args[0].Transactions;
    const { answer } = builder(input);
    const grouped = [...raw].sort((a, b) => a.account_id - b.account_id);
    const ordered = [...grouped].sort((a, b) => a.account_id - b.account_id || a.day.localeCompare(b.day));
    const scale = Math.max(1, ...answer.map((r) => Math.abs(r.balance)));
    const steps = [];
    // SQL is declarative. Show the logical window for each row, using SQLite's actual balances.
    function emit(line, index = -1, locals = {}) {
      const final = line === 11;
      const title = titles[line];
      const previous = steps.at(-1)?.catalogLessonView.locals || {};
      const changed = Object.keys(locals).filter((k) => locals[k] !== previous[k]);
      const source = code[line - 1];
      const rows =
        line === 6 && index === 0 ? grouped : line <= 3 || line === 5 || line === 10 ? raw : ordered;
      const done = final ? answer.length : Math.max(0, index + (line === 9 ? 1 : 0));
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
          id: 2066,
          group: "sql",
          names: entry.names,
          args,
          teaching: entry.teaching,
          line,
          source,
          locals,
          changed,
          oldValues: previous,
          frames: [],
          objects: [],
          motion: [],
          final,
          result: final ? answer : null,
          returning: final,
          ledger: { index, rows, scale, balances: answer.slice(0, done).map((r) => r.balance) },
        },
      });
    }
    for (const line of [10, 1, 2, 3, 5]) emit(line, -1, { rows: raw.length });
    if (!ordered.length) for (const line of [6, 7, 4, 8, 9]) emit(line);
    ordered.forEach(({ account_id, day, type, amount }, i) => {
      const first = ordered[i - 1]?.account_id !== account_id;
      const before = first ? 0 : answer[i - 1].balance;
      if (first) emit(6, i, { account_id, balance: 0 });
      if (i === 0) emit(7, i, { account_id, day });
      const delta = type === "Deposit" ? amount : -amount;
      const current = { account_id, day, delta };
      emit(4, i, current);
      emit(8, i, { ...current, before });
      emit(9, i, { ...current, before, balance: answer[i].balance });
    });
    emit(11, -1, { rows: answer.length });
    const trace = { captured: steps.length, truncated: false };
    for (const step of steps) step.catalogLessonView.trace = trace;
    return { original: args, steps, answer };
  };
};
