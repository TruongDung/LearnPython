// Each plateau represents five consecutive factorials. Only the three
// plateaus around the current probe are drawn, even when k is very large.
function factorial793Terms(n) {
  const terms = [];
  while (n > 0) {
    n = Math.floor(n / 5);
    terms.push(n);
  }
  return terms;
}

function factorial793Chart(probe, k, final, t) {
  const base = Math.max(0, Math.floor(probe / 5) * 5 - 5);
  const groups = [base, base + 5, base + 10].map(start => ({
    start, zeros: factorial793Terms(start).reduce((a,b) => a+b, 0),
  }));
  const level = z => 26 + 78 * (z - groups[0].zeros) / (groups[2].zeros - groups[0].zeros);
  const gap = groups.some(({zeros}, i) => i && groups[i-1].zeros < k && k < zeros);
  const tiles = groups.map(({start,zeros},i) => {
    const selected = start <= probe && probe < start + 5;
    const state = final && zeros === k ? "correct" : selected && !final ? "current" : "visited";
    const points = Array.from({length:5}, (_,j) => {
      const n = start + j;
      return `<span${n === probe && !final ? ' data-probe' : ''}><i></i>${base < 90 ? n : ""}</span>`;
    }).join("");
    const rise = i ? level(zeros) - level(groups[i-1].zeros) : 0;
    return `<div class="fz793-group" data-study-state="${state}" data-zeros="${zeros}"
      style="--height:${level(zeros)}px;--rise:${rise}px">
      <b>${zeros}</b><div class="fz793-dots">${points}</div>
      ${base >= 90 ? `<small>${start}–<wbr>${start+4}</small>` : ""}
    </div>`;
  }).join("");
  return `<div class="fz793-plot">
    <div class="fz793-axes"><span>↑ ${t("Số chữ số 0 cuối n!", "Trailing zeros in n!")}</span><span>n →</span></div>
    <div class="fz793-stairs">${tiles}
      ${gap ? `<div class="fz793-gap" style="bottom:${level(k)}px" data-study-state="invalid"><span>k</span></div>` : ""}
    </div>
  </div>`;
}

function factorial793Board(v, language, quiz) {
  const t = (vi,en) => language === "vi" ? vi : en;
  const { frames, line, final, result } = v;
  const { k, first, after } = frames[0].locals;
  const lower = frames[1]?.locals;
  const { target, left, right, mid, count } = lower || {};
  const dividing = frames[2]?.locals;
  const checking = dividing || [13,14,15,16,18].includes(line);
  const probe = checking ? mid : left ?? after ?? first ?? 5;
  const focus = final ? first : probe;
  const chip = (label, state) => `<b class="fz793-chip" data-study-state="${state}">${label}</b>`;
  const bound = (value, valueTarget) => {
    const current = valueTarget === target;
    const found = current && line === 19 ? left : value;
    return `<div class="fz793-bound"${current ? ' data-study-state="current"' : ""}>
      <small>${t("Đầu tiên có", "First with")} ≥ ${valueTarget}</small>
      <strong>n = ${found ?? "?"}</strong></div>`;
  };
  function action() {
    if (quiz) return t(`Có bao nhiêu n ≥ 0 để n! có đúng ${k} số 0 ở cuối?`, `How many n ≥ 0 give exactly ${k} trailing zeros in n!?`);
    if (final) {
      if (result === 0) {
        const zeros = n => factorial793Terms(n).reduce((a,b) => a+b, 0);
        return `${first-1}! → ${zeros(first-1)} · ${first}! → ${zeros(first)}`;
      }
      return t(`Từ ${first}! đến ${after-1}!`, `From ${first}! to ${after-1}!`);
    }
    if (dividing) {
      const { n,total } = dividing;
      const before = v.oldValues.n;
      if (line === 6) return `⌊${before} / 5⌋ = ${chip(n,"current")}`;
      if (line === 7) return `${total-n} + ${n} = ${chip(total,"correct")}`;
      if (line === 8) return `${mid}! → ${chip(total,"correct")} ${t("số 0", "trailing zeros")}`;
      return `n = ${chip(n,"current")} · total = ${total}`;
    }
    if (line === 13) return `⌊(${left} + ${right}) / 2⌋ = ${chip(mid,"current")}`;
    if (line === 14) {
      const parts = factorial793Terms(mid).filter(Boolean);
      const sum = parts.length > 4 ? parts.slice(0,2).join(" + ") + " + … + " + parts.at(-1) : parts.join(" + ");
      return `${mid}! → ${parts.length > 1 ? sum + " = " : ""}${chip(count,"correct")} ${t("số 0","trailing zeros")}`;
    }
    if ([15,16,18].includes(line)) {
      const low = count < target;
      return `${count} ${low ? "<" : "≥"} ${target} · ${low ? "left → " + (mid+1) : "right ← " + mid}`;
    }
    if (line === 19 || line === 21 || line === 22) return t(`Đã tìm thấy biên tại n = ${probe}`, `Boundary at n = ${probe}`);
    if (lower) return t(`Tìm n nhỏ nhất để n! có ít nhất ${target} số 0`, `Find the first n with at least ${target} zeros`);
    return t("Mỗi bậc có 5 số liên tiếp", "Each step spans 5 consecutive numbers");
  }
  function rail() {
    if (!lower) return "";
    const width = 5 * target || 1;
    return `<div class="fz793-range">
      <div class="fz793-axes"><span>L = ${left}</span>${checking ? `<b>mid = ${mid}</b>` : ""}<span>R = ${right}</span></div>
      <div class="fz793-track"><i style="left:${100*left/width}%;width:${100*(right-left)/width}%"></i>
      ${checking ? `<b style="left:${100*mid/width}%"></b>` : ""}</div>
    </div>`;
  }
  function bottom() {
    if (quiz) {
      const choices = [0,1,5].map(n => {
        const picked = quiz.guess === n;
        return `<button type="button" data-action="guess" data-value="${n}" aria-pressed="${picked}"
          ${picked ? `data-study-state="${n === quiz.answer ? "correct" : "invalid"}"` : ""}>${n}</button>`;
      }).join("");
      const message = quiz.guess === undefined ? "" : quiz.guess === quiz.answer ? t("Chính xác!", "Correct!")
        : t("Mỗi bậc có 5 số, nhưng có thể nhảy qua k.", "Each step has 5 numbers, but it can skip k.");
      return `<div class="fz793-options">${choices}</div><div role="status">${message}</div>`;
    }
    return `${rail()}<div class="fz793-bounds">${bound(first,k)}${bound(after,k+1)}</div>
      ${final ? `<div class="fz793-result">${after} − ${first} = ${chip(result,"best")}</div>` : ""}`;
  }
  return `<section class="fz793">
    <div class="fz793-head">${chip(`k = ${k}`,"best")}<strong>${action()}</strong></div>
    ${factorial793Chart(focus,k,final,t)}
    ${bottom()}
  </section>`;
}

function factorial793Lesson(trace) {
  const frames = [{index:0,kind:"predict"}];
  const answer = trace.at(-1).catalogLessonView.result;
  let comparison = 0, showedJump = false;
  trace.forEach(({catalogLessonView:v},index) => {
    if (v.line === 11) comparison = 0;
    if (v.line === 14) comparison++;
    const { left, right, mid } = v.locals;
    const jump = v.line === 14 && mid > 0 && mid % 25 === 0 && !showedJump;
    if (jump) showedJump = true;
    // Keep the first split and zoom in again at convergence on long searches.
    if (v.final || [10,11,21,22].includes(v.line) ||
      (v.line === 14 && (comparison === 1 || jump)) ||
      ([16,18].includes(v.line) && (comparison === 1 || right-left <= 2))) {
      frames.push({index,kind:v.final ? "result" : "walk"});
    }
  });
  return {
    frames,
    goal: tr => tr("5! = 12<b>0</b> · 10! = 3 628 8<b>00</b> · Đếm thừa số 5 để biết số chữ số 0 ở cuối.",
      "5! = 12<b>0</b> · 10! = 3,628,8<b>00</b> · Count factors of 5 to find the trailing zeros."),
    board: (frame,guess,language) => factorial793Board(trace[frame.index].catalogLessonView,language,
      frame.kind === "predict" ? {guess,answer} : null),
  };
}

function renderFactorial793View(step) {
  const host = $("treeView");
  host.innerHTML = factorial793Board(step.catalogLessonView,lang);
  if (typeof pictureReplayButton !== "function") return;
  const next = (...lines) => steps.findIndex((s,i) => i > stepIndex && lines.includes(s.catalogLessonView.line));
  host.insertAdjacentHTML("beforeend",`<nav class="fz793-jumps">
    ${pictureReplayButton(lang === "vi" ? "Đếm số 0" : "Count zeros",next(14))}
    ${pictureReplayButton(lang === "vi" ? "Thu hẹp" : "Narrow",next(16,18))}
    ${pictureReplayButton(lang === "vi" ? "Chốt biên" : "Find bound",next(21,22))}
  </nav>`);
  pictureReplayBind(host,[]);
}
