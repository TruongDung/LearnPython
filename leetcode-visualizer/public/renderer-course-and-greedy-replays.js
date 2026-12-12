"use strict";

function renderCoursePairs3764(step) {
  const v = step.coursePairs3764View;
  const t = (vi, en) => lang === "vi" ? vi : en;
  const users = [...new Set(v.rows.map(row => row.user_id))];
  const qualified = v.qualified && new Set(v.qualified);
  const stats = new Map(v.stats?.map(row => [row.user_id, row]));
  const badges = users.map(id => {
    const info = stats.get(id);
    const state = !qualified ? "" : qualified.has(id) ? "pass" : "fail";
    return `<span class="cp3764-student ${state}"><b>#${id}</b>
      ${info ? `<small>${info.courses} ${t("khóa", "courses")}</small><small>★ ${Number(info.average.toFixed(2))}</small>` : ""}
      ${state ? `<strong aria-label="${state === "pass" ? t("Đạt", "Qualified") : t("Không đạt", "Filtered out")}">${state === "pass" ? "✓" : "×"}</strong>` : ""}</span>`;
  }).join("");
  const byUser = new Map();
  for (const row of v.visible) {
    if (!byUser.has(row.user_id)) byUser.set(row.user_id, []);
    byUser.get(row.user_id).push(row);
  }
  const lanes = [...byUser].map(([id, rows]) => `<div class="cp3764-lane">
    <b>#${id}</b><div class="cp3764-lane-row replay-scroll">${rows.map((row, i) => {
      const date = row.completion_date.match(/\d{4}-\d{2}-\d{2}/)?.[0] ?? "";
      const last = i === rows.length - 1;
      const tail = last && v.shifted ? `<span class="cp3764-tail ${v.dropLast ? "removed" : ""}">→ ∅</span>` : "";
      return `<span class="cp3764-course"><b>${escapeHtml(row.course_name)}</b><small>${date} · ★ ${row.course_rating}</small></span>
        ${!last && v.shifted && row.second_course !== null ? '<span class="cp3764-arrow">→</span>' : ""}${tail}`;
    }).join("")}</div>
  </div>`).join("");
  const max = v.counts?.reduce((n, row) => Math.max(n, row.transition_count), 1);
  const bars = v.counts?.map(row => `<div class="cp3764-bar" style="--share:${row.transition_count / max * 100}%">
    <span>${escapeHtml(row.first_course)} <i>→</i> ${escapeHtml(row.second_course)}</span><strong>×${row.transition_count}</strong>
  </div>`).join("");
  const table = sequences => [{ course_completions: sequences.flatMap(([courses, rating], i) => courses.map((course_name, j) =>
    ({ user_id: i + 1, course_id: j + 1, course_name, course_rating: rating, completion_date: `2024-01-${String(j + 1).padStart(2, "0")}` }))) }];
  renderGreedyNumberPicture({
    id: 3764, event: v.event, label: t("Khóa kế tiếp →", "Link next courses →"),
    jumpTo: frame => frame.coursePairs3764View?.event === "shift",
    view: `<section class="replay-card"><header><b>${t("Người học", "Learners")}</b>${v.stats ? '<code>≥ 5 · ★ ≥ 4</code>' : ""}</header>
      <div class="cp3764-students">${badges || "∅"}</div></section>
    ${v.counts ? `<section class="replay-card"><header><b>${t("Tần suất cặp", "Pair frequency")}</b></header>
      <div class="cp3764-bars">${bars || `<span>∅ · ${t("Không có cặp", "No pairs")}</span>`}</div></section>` :
      `<section class="replay-card"><header><b>${v.chronological ? t("Theo ngày", "By date") : t("Các khóa học", "Courses")}</b></header>
      <div class="cp3764-lanes">${lanes || "∅"}</div></section>`}`,
    examples: [
      [t("Cặp lặp lại", "Repeated pair"), table([[["Python", "SQL", "Web", "Node", "Docker"], 4], [["Git", "Linux", "Test", "Node", "Docker"], 5]])],
      [t("Không ai đạt", "No one qualifies"), table([[["A", "B", "C", "D", "E"], 3], [["SQL", "Web", "Go"], 5]])],
    ],
  });
}

function renderTasks3767(step) {
  const v = step.task3767View;
  const [one, two, k] = step.catalogLessonView.args;
  const t = (vi, en) => lang === "vi" ? vi : en;
  const signed = x => x < 0 ? `−${Math.abs(x)}` : `+${x}`;
  const order = v.order ?? one.map((_, i) => i);
  const card = index => {
    const choice = v.assignments[index];
    return `<span class="gn-tile tg3767-task ${index === v.index ? "focus" : ""}" data-index="${index}">
      <small>#${index}</small><div class="tg3767-choices">
      <span class="${choice === 1 ? "chosen" : ""}"><small>T1</small><b>${one[index]}</b></span>
      <span class="${choice === 2 ? "chosen" : ""}"><small>T2</small><b>${two[index]}</b></span></div>
      <strong class="${v.gains?.[index] < 0 ? "loss" : "gain"}">${v.gains ? signed(v.gains[index]) : "·"}</strong>
    </span>`;
  };
  const row = list => {
    const active = list.indexOf(v.index);
    return greedyNumberTiles(greedyNumberPositions(list.length, [active - 1, active, active + 1]), i => card(list[i])) || "∅";
  };
  const lane = (label, list, cls = "") => `<section class="replay-card ${cls}"><header><b>${label}</b></header>
    <div class="gn-row replay-scroll">${row(list)}</div></section>`;
  const detail = v.gain === null ? "" : `<div class="gn-equation tg3767-detail">
    <code>${v.event === "switch" ? `${v.total - v.gain} ${v.gain < 0 ? "−" : "+"} ${Math.abs(v.gain)} = ${v.total}` :
      `${one[v.index]} − ${two[v.index]} = ${v.gain}`}</code>
    ${v.event === "choose" ? `<b>${v.mandatory || v.gain > 0 ? "T1" : "T2"}</b>` : ""}</div>`;
  renderGreedyNumberPicture({
    id: 3767, event: v.event, label: t("Nhiệm vụ tiếp →", "Next task →"), jumpTo: frame => frame.task3767View?.event === "visit",
    view: `<div class="replay-chain"><div class="gold"><small>k</small><b>${k}</b></div>
      <div class="green"><small>${t("Tổng điểm", "Total points")}</small><b>${v.total ?? "·"}</b></div></div>
    ${v.order ? lane(t("Bắt buộc T1", "Required T1"), order.slice(0, k), "tg3767-required") +
      lane(t("Chọn theo Δ", "Choose by Δ"), order.slice(k)) : lane(t("Nhiệm vụ", "Tasks"), order)}
    ${detail}
    ${step.final ? `<div class="replay-result">Σ = ${v.total}</div>` : ""}`,
    examples: [
      [t("Đổi dù lỗ", "Forced loss"), [[5, 2, 10], [10, 3, 8], 2]],
      [t("Đổi hơn k ô", "Switch more than k"), [[10, 20, 30], [5, 15, 25], 2]],
      [t("k = 0", "k = 0"), [[1, 2, 3], [4, 5, 6], 0]],
    ],
  });
}

function renderBalance3776(step) {
  const v = step.balance3776View;
  const t = (vi, en) => lang === "vi" ? vi : en;
  const n = v.remaining.length;
  const mod = i => (i + n) % n;
  const path = new Set();
  if (v.donor !== null && v.target !== null && v.distance) {
    const dir = mod(v.donor + v.distance) === v.target ? 1 : -1;
    for (let hop = 0; hop < v.distance; hop++) path.add(mod(v.donor + hop * dir + (dir < 0 ? -1 : 0)));
  }
  const tile = (value, i, style = "") => `<span class="gn-tile ba3776-node ${i === v.target ? value < 0 ? "target" : "filled" : ""} ${i === v.donor ? "focus" : ""}"
    data-index="${i}"${style}><small>[${i}]</small><b>${value}</b></span>`;
  function ring() {
    const pos = v.remaining.map((_, i) => {
      const angle = 2 * Math.PI * i / n - Math.PI / 2;
      const radius = n === 1 ? 0 : 38;
      return [50 + radius * Math.cos(angle), 50 + radius * Math.sin(angle)];
    });
    const edges = pos.map(([x, y], i) => {
      if (n <= 1 || (n === 2 && i > 0)) return "";
      const [a, b] = pos[(i + 1) % n];
      return `<span class="ba3776-edge ${path.has(i) || (n === 2 && path.has(1)) ? "route" : ""}"
        style="left:${x}%;top:${y}%;width:${Math.hypot(a - x, b - y)}%;transform:rotate(${Math.atan2(b - y, a - x)}rad)"></span>`;
    }).join("");
    return `<div class="ba3776-ring">${edges}${v.remaining.map((value, i) =>
      tile(value, i, ` style="left:${pos[i][0]}%;top:${pos[i][1]}%"`)).join("")}</div>`;
  }
  const row = () => `<div class="gn-row replay-scroll">${greedyNumberTiles(greedyNumberPositions(n,
    [v.donor ?? -1, v.target ?? -1]), i => tile(v.remaining[i], i))}<span>↺</span></div>`;
  const route = v.donor !== null && v.target !== null ? `<div class="gn-equation ba3776-route">
    <code>[${v.donor}] → [${v.target}]</code><b>d = ${v.distance}</b>
    ${v.take !== null ? `<code>${v.take} × ${v.distance} = ${v.take * v.distance}</code>` : ""}
  </div>` : "";
  const result = step.final ? `<div class="replay-result ${v.event === "impossible" ? "gn-fail" : ""}">
    ${v.event === "impossible" ? t("−1 · Tổng âm", "−1 · Negative total") :
      `${step.catalogLessonView.result} ${t("bước", "moves")}`}</div>` : "";
  renderGreedyNumberPicture({
    id: 3776, event: v.event, label: t("Chuyển tiếp →", "Next transfer →"),
    jumpTo: frame => frame.balance3776View?.event === "transfer" && frame.balance3776View.take > 0,
    view: `<div class="replay-chain"><div class="blue"><small>Σ</small><b>${v.total}</b></div>
    <div class="gold"><small>${t("Còn thiếu", "Deficit")}</small><b>${v.need ?? "·"}</b></div>
    <div class="green"><small>${t("Số bước", "Moves")}</small><b>${v.moves ?? "·"}</b></div></div>
    <section class="replay-card ba3776-board">${n <= 11 ? ring() : row()}${route}</section>
    ${result}`,
    examples: [
      [t("Qua mép vòng", "Wrap around"), [[5, 1, -4]]],
      [t("Cách hai ô", "Two edges away"), [[1, 2, -5, 2]]],
      [t("Không đủ", "Insufficient"), [[-3, 2]]],
      [t("Đã cân bằng", "Already balanced"), [[0, 5, 2]]],
    ],
  });
}

function renderTriplets3780(step) {
  const v = step.triplet3780View;
  const [nums] = step.catalogLessonView.args;
  const t = (vi, en) => lang === "vi" ? vi : en;
  const numsStrip = `<section class="replay-card"><header><b>nums</b></header><div class="gn-row replay-scroll">
    ${greedyNumberTiles(greedyNumberPositions(nums.length, [v.index - 1, v.index, v.index + 1]),
      i => `<span class="gn-tile ${i === v.index ? "focus" : ""}"><b>${nums[i]}</b></span>`)}
    </div></section>`;
  const buckets = v.groups.map((values, i) => `<section class="replay-card tr3780-bucket ${i === v.bucket ? "active" : ""}" data-remainder="${i}">
    <header><b>x % 3 = ${i}</b></header>
    <div class="gn-row replay-scroll">${greedyNumberTiles(greedyNumberPositions(values.length, []), pos =>
      `<span class="gn-tile ${v.best !== null && pos < 3 ? "picked" : ""}"><b>${values[pos]}</b></span>`) || "∅"}</div></section>`).join("");
  const cards = ["0 + 0 + 0", "1 + 1 + 1", "2 + 2 + 2", "0 + 1 + 2"].map((label, i) => {
    const candidate = v.cases[i];
    const body = candidate?.picked ? candidate.picked.join(" + ") : candidate?.valid === false ? "×" : "·";
    return `<div class="tr3780-case ${v.active === i ? "active" : ""} ${candidate?.valid === false ? "invalid" : ""} ${step.final && v.winner === i ? "winner" : ""}">
      <small>${t("Số dư", "Remainders")} ${label}</small><code>${body}</code>
      ${candidate?.sum === undefined ? "" : `<strong>= ${candidate.sum}</strong>`}
    </div>`;
  }).join("");
  const figuring = v.event === "remainder" || v.event === "bucket";
  renderGreedyNumberPicture({
    id: 3780, event: v.event, label: t("Thử bộ tiếp →", "Next triplet →"),
    jumpTo: frame => ["same-check", "mixed-check"].includes(frame.triplet3780View?.event),
    view: `<div class="replay-chain"><div class="green"><small>${t("Tổng lớn nhất", "Best sum")}</small><b>${v.best ?? "·"}</b></div></div>
      ${v.best === null ? numsStrip : ""}
      ${figuring ? `<div class="gn-equation"><code>${v.x} % 3 = ${v.bucket}</code></div>` : ""}
      <div class="tr3780-grid">${buckets}</div>
      ${v.best !== null ? `<div class="tr3780-cases">${cards}</div>` : ""}
      ${step.final && v.winner === null ? `<div class="replay-result">${t("0 · Không có bộ ba", "0 · No valid triplet")}</div>` : ""}`,
    examples: [
      [t("Ba rổ khác nhau", "Three different buckets"), [[4, 2, 3, 1]]],
      [t("Ba số cùng rổ", "Three from one bucket"), [[1, 4, 7, 2, 3, 10]]],
      [t("Không có bộ ba", "No valid triplet"), [[2, 1, 5]]],
    ],
  });
}
