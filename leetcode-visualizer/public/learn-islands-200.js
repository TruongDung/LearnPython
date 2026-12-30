"use strict";

function islandsLesson(trace) {
  const end = trace.at(-1).floodPicturesView;
  const grid = end.original;
  const cols = grid[0].length;
  const answer = end.count;
  const landCount = grid.flat().filter(tile => tile === "1").length;
  // Two common guesses are one large island and one island per land tile.
  const choices = [...new Set([answer, 1, landCount, Math.max(0, answer - 1), answer + 1, 2])];
  choices.length = 3;
  choices.sort((a, b) => a - b);
  let selected = null;

  // Show one completed flood fill per island. Union-Find starts with separate
  // land cells and reduces the number of groups on each successful merge.
  const frames = [{ kind: "predict", index: 0 }];
  trace.forEach(({ floodPicturesView: view }, index) => {
    if (view.phase === "paint" || view.phase === "visit") {
      const last = frames.at(-1);
      if (last.count === view.count) last.index = index;
      else frames.push({ kind: "island", index, count: view.count });
    } else if (view.approach === 5 && ["count-init", "merge"].includes(view.phase)) {
      frames.push({ kind: view.phase, index });
    }
  });
  frames.push({ kind: "result", index: trace.length - 1 });

  function groups(view) {
    if (view.approach !== 5) return view.owners.flat();
    // owners only covers scanned cells in Union-Find. Unscanned cells also
    // participate in the current count, so use this step's parent array.
    return grid.flat().map((value, i) => {
      if (value === "0") return 0;
      while (view.parent[i] !== i) i = view.parent[i];
      return i + 1;
    });
  }

  const label = n => n <= 26 ? String.fromCharCode(64 + n) : String(n);
  const total = (n, tr) => tr(`${n} đảo`, `${n} island${n === 1 ? "" : "s"}`);
  const size = (n, tr) => tr(`${n} ô đất`, `${n} land tile${n === 1 ? "" : "s"}`);

  function board(frame, guess, tr) {
    const view = trace[frame.index].floodPicturesView;
    const predict = frame.kind === "predict";
    const correct = guess === answer;
    const owners = groups(predict ? end : view);
    const ids = new Map();
    for (const id of owners) if (id && !ids.has(id)) ids.set(id, ids.size + 1);
    const focus = predict ? selected : frame.kind === "island" ? view.count : null;
    const display = id => !predict || correct || id === focus;
    const cells = grid.flat().map((land, i) => {
      if (land === "0") return '<span class="isle-water">0</span>';
      const id = owners[i];
      const number = ids.get(id);
      const marked = id && display(id);
      const mark = marked && (!predict || correct) ? label(number) : "1";
      const color = marked ? ` island-${(number - 1) % 6}` : "";
      const active = id === focus || (frame.kind === "merge" &&
        [view.active, view.neighbor].some(([r,c]) => r * cols + c === i));
      const classes = `isle-land${color}${active ? " is-selected" : ""}`;
      if (!predict) return `<span class="${classes}">${mark}</span>`;
      const name = tr(`Đất, hàng ${Math.floor(i/cols)+1}, cột ${i%cols+1}`,
        `Land, row ${Math.floor(i/cols)+1}, column ${i%cols+1}`);
      return `<button class="${classes}" aria-label="${name}" aria-pressed="${active}"
        data-action="island" data-value="${id}" data-tile="${i}">${mark}</button>`;
    }).join("");

    let heading = tr("Có bao nhiêu đảo trên bản đồ?", "How many islands are on this map?");
    let hint = answer ? tr("Bấm vào một ô đất để xem cả đảo.", "Tap a land tile to see its whole island.")
      : tr("Tất cả các ô đều là nước.", "Every tile is water.");
    if (predict) {
      if (correct) hint = tr(`Đúng rồi! Có ${answer} đảo.`, `Correct! ${total(answer, tr)}.`);
      else if (selected) hint = tr("Đảo này có ", "This island has ") + size(owners.filter(id => id === selected).length, tr) + ".";
      else if (guess === landCount && answer > 0) hint = tr("Đó là số ô đất. Hãy gộp các ô chung cạnh.", "That counts land tiles. Group tiles that share an edge.");
      else if (guess !== undefined && answer > 0) hint = guess < answer
        ? tr("Còn thiếu đảo. Đừng nối các ô theo đường chéo.", "Look for more islands. Don’t connect diagonally.")
        : tr("Đếm hơi nhiều rồi. Các ô đất chung cạnh thuộc cùng một đảo.", "Too many. Land tiles sharing an edge belong together.");
    } else if (frame.kind === "walk") {
      heading = escapeHtml(pick(trace[frame.index].title));
      hint = view.count == null ? "" : view.approach === 5
        ? tr(`Số nhóm hiện tại · ${view.count}`, `Current groups · ${view.count}`)
        : tr("Đã đếm được ", "Count so far · ") + total(view.count, tr);
    } else if (frame.kind === "island") {
      heading = tr(`Đảo ${label(focus)} có `, `Island ${label(focus)} has `) + size(owners.filter(id => id === focus).length, tr);
      hint = tr("Đã đếm được ", "Count so far · ") + total(view.count, tr);
    } else if (frame.kind === "count-init") {
      heading = tr("Mỗi ô đất bắt đầu là một nhóm", "Start with one group per land tile");
      hint = size(view.count, tr);
    } else if (frame.kind === "merge") {
      heading = tr("Nối hai nhóm chung cạnh", "Join groups that share an edge");
      hint = tr(`Số nhóm giảm từ ${view.count + 1} xuống ${view.count}.`, `Groups left · ${view.count + 1} → ${view.count}`);
    } else {
      heading = tr(`Kết quả · ${answer} đảo`, `Result · ${total(answer, tr)}`);
      hint = answer ? tr("Mỗi đảo có một nhãn riêng.", "Each label marks one island.") : hint;
    }

    return `<div class="ts-board isle-board">
      <h2 aria-live="polite">${heading}</h2>
      <div class="isle-legend"><span>${tr("Đất", "Land")}</span><span>${tr("Nước", "Water")}</span></div>
      <div class="isle-scroll"><div class="isle-map" style="--cols:${cols}">${cells}</div></div>
      <div class="ts-feedback ${predict && correct ? "good" : predict && guess !== undefined ? "wrong" : ""}" role="status">${hint}</div>
      ${predict ? `<div class="ts-choices">${choices.map(n => `<button data-action="guess" data-value="${n}"
        aria-pressed="${guess === n}" class="${guess === n ? (correct ? "good" : "wrong") : ""}">${total(n, tr)}</button>`).join("")}</div>` : ""}
    </div>`;
  }

  return {
    frames, board,
    goal: tr => tr("Các ô đất chung cạnh tạo thành một đảo. Không nối theo đường chéo.",
      "Land tiles that share an edge form one island. Diagonal tiles don’t connect."),
    select(id) { selected = selected === id ? null : id; },
  };
}
