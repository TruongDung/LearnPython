// Each lesson frame points to a real Python trace step, including repeated values.
function twoSumFrames(trace) {
  const frames = [];
  trace.forEach(({ lessonPictureView: view }, index) => {
    if (!view || view.id !== 1) return;
    let kind;
    if (view.returning) kind = view.pair.length ? "pair" : "empty";
    else if (view.write) kind = "save";
    else if (view.lookup === true) kind = "match";
    else if (view.line === 5 && view.read === 0) kind = "predict";
    if (kind) frames.push({ kind, index, view });
  });
  return frames;
}

function twoSumBoard(frame, guess, tr) {
  const operand = n => n < 0 ? `(${n})` : n;

  function prediction({ nums, current, complement, target }) {
    const options = [...new Set([current, complement, ...nums, complement + 1, complement - 1])].slice(0, 3);
    options.sort((a, b) => a - b);
    const correct = guess === complement;
    let feedback = tr("Chọn một số để thử.", "Pick a number to try.");
    if (guess !== undefined) {
      feedback = correct
        ? tr(`Đúng rồi! ${target} − ${operand(current)} = ${complement}.`, `Correct! ${target} − ${operand(current)} = ${complement}.`)
        : `${current} + ${operand(guess)} = ${current + guess}. ${tr("Thử lại nhé.", "Try again.")}`;
    }
    return `<div class="ts-choices">${options.map(n => `<button data-action="guess" data-value="${n}"
      aria-pressed="${guess === n}" class="${guess === n ? (correct ? "good" : "wrong") : ""}">${n}</button>`).join("")}</div>
      <div role="status" class="ts-feedback ${correct ? "good" : ""}">${feedback}</div>`;
  }

  function memory({ seen, read, matchedIndex, complement, current, write }, kind) {
    const match = kind === "match";
    const description = match
      ? tr(`Đã gặp ${complement} ở vị trí ${matchedIndex}.`, `We saw ${complement} at index ${matchedIndex}.`)
      : tr(`Chưa có ${complement} ở bên trái. Nhớ ${current} ở vị trí ${read}.`, `No ${complement} to the left. Save ${current} at index ${read}.`);
    return `<div>${description}</div>
      <div class="ts-memory"><small>${tr("Đã nhớ", "Seen")} · ${tr("số → vị trí", "value → index")}</small>
      ${seen.map(({value, index}) => `<b class="${index === matchedIndex ? "good" : index === write?.index ? "active" : ""}">${value} → ${index}</b>`).join("")}</div>`;
  }

  const { kind, view } = frame;
  const { nums, read, target, current, complement, pair, matchedIndex } = view;
  const last = view.returning;
  const predict = kind === "predict";
  const headings = {
    predict: tr(`Số ${current} cần ghép với số nào?`, `What goes with ${current}?`),
    save: tr(`Đã đi qua số ${complement} chưa?`, `We need ${complement}. Have we seen it?`),
    match: tr(`Đến số ${current}. Tra lại các số đã nhớ.`, `At ${current}, check the numbers we saved.`),
    pair: tr("Tìm được hai vị trí!", "We found both indices!"),
    empty: tr("Không có cặp số phù hợp", "No matching pair"),
  };
  const tiles = nums.map((value, index) => {
    const found = pair.includes(index) || matchedIndex === index;
    const active = read === index;
    const past = index < read || kind === "empty";
    const label = found ? tr("✓ Khớp", "✓ Match") : active ? tr("↑ Đang xét", "↑ Current") : "";
    return `<div class="ts-tile ${found ? "good" : active ? "active" : past ? "past" : ""}">
      <small>${tr("Vị trí", "Index")} ${index}</small><b>${value}</b><span>${label}</span></div>`;
  }).join("");
  const unknown = predict && guess !== complement;
  let equation = `<b>${current}</b> + <b class="${unknown ? "missing" : ""}">${unknown ? "?" : operand(complement)}</b> = <b>${target}</b>`;
  if (kind === "empty") equation = "∅";
  if (kind === "save" || kind === "match") {
    equation = `<b>${target}</b> − <b class="active">${operand(current)}</b> = <b>${complement}</b>`;
  }
  const result = pair.length
    ? tr(`Trả về hai vị trí, tính từ 0.`, "Return the two indices, counting from 0.")
    : tr("Đã xét hết mảng.", "We checked every number.");
  return `<div class="ts-board">
        <h2 aria-live="polite">${headings[kind]}</h2>
        <div class="ts-tiles${nums.length > 8 ? " compact" : ""}">${tiles}</div>
        <div class="ts-equation">${equation}</div>
        <div class="ts-details">${predict ? prediction(view) : last
          ? `<strong class="ts-result good">[${pair.join(", ")}]</strong><div>${result}</div>`
          : memory(view, kind)}</div>
      </div>`;
}
