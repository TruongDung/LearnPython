const AW826 = {
  sortJobs:5, sortWorkers:6, init:7, worker:9, scan:10, read:11,
  compare:12, stop:13, best:15, advance:16, assign:18,
};

// Rebuild links from actual assignments so reverse stepping, repeated abilities
// and tied profits all keep the same job and worker identities.
function assign826State(trace, index) {
  const paid = [];
  let winner = -1;
  for (let i = 0; i <= index; i++) {
    const { line, locals } = trace[i].catalogLessonView;
    if (line === AW826.best && locals.pay > (locals.jobs[winner]?.[1] ?? 0)) winner = locals.index;
    if (line === AW826.assign) paid.push({ job:winner, gain:locals.best });
  }
  return { paid, winner };
}

function assign826Board(trace, index, language, quiz) {
  const t = (vi,en) => language === "vi" ? vi : en;
  const { line, locals, branch, final } = trace[index].catalogLessonView;
  const { jobs, worker, workers = worker, best = 0, answer = 0, ability, need, pay } = locals;
  const { paid, winner } = assign826State(trace,index);
  const done = final || (line === AW826.worker && !branch);
  const active = done || ability == null ? -1 : paid.length - Number(line === AW826.assign);
  const checking = [AW826.scan,AW826.read,AW826.compare,AW826.stop,AW826.best].includes(line) && locals.index < jobs.length;
  const probe = checking ? locals.index : -1;
  const blocked = (line === AW826.compare && branch) || line === AW826.stop;
  const tone = state => state ? ` data-study-state="${state}"` : "";
  const person = `<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4"/>
    <path d="M4 21v-2a8 6 0 0 1 16 0v2Z"/></svg>`;
  const peak = Math.max(...jobs.map(job => job[1]));
  const selected = new Set(paid.map(row => row.job));
  const bars = jobs.map(([difficulty,profit],i) => {
    const chosen = done ? selected.has(i) : i === winner;
    const seen = i < locals.index || (i === probe && line === AW826.best);
    const color = i === probe && line !== AW826.best ? (blocked ? "invalid" : "current")
      : chosen ? (done ? "correct" : "best") : seen ? "visited" : "";
    const flag = chosen ? "★" : i === probe ? (blocked ? "×" : "↓") : "";
    return `<div class="aw826-job" data-job="${i}"${tone(color)}>
      <div class="aw826-bar" style="height:${Math.round(68*profit/peak)+22}px"><strong>${profit}</strong></div>
      <b class="aw826-level">${difficulty}</b><span class="aw826-flag">${flag}</span>
    </div>`;
  }).join("");

  const people = workers.map((skill,i) => {
    const row = paid[i];
    const state = row ? (row.job >= 0 ? "correct" : "invalid") : active === i ? "current" : "";
    return `<div class="aw826-person" data-worker="${i}"${tone(state)}>
      <b>${person}${skill}</b><strong>${row ? "+" + row.gain : "·"}</strong>
    </div>`;
  }).join("");
  const links = workers.map((_,i) => {
    const job = paid[i]?.job ?? (active === i ? winner : -1);
    if (job < 0) return "";
    const x = 1000*(job + .5)/jobs.length;
    const y = 1000*(i + .5)/workers.length;
    return `<path d="M${x} 0 C${x} 26 ${y} 16 ${y} 42" vector-effect="non-scaling-stroke"
      data-from="${job}" data-to="${i}" class="${paid[i] ? "aw826-earned" : "aw826-preview"}"/>`;
  }).join("");

  function caption() {
    if (quiz) return t("Tổng lợi nhuận lớn nhất là bao nhiêu?", "What is the maximum total profit?");
    if (done) {
      const sum = paid.length <= 6 ? paid.map(item => item.gain).join(" + ") : t("Tổng", "Total");
      return `${sum} = ${answer}`;
    }
    if (line === AW826.sortJobs) return t("Xếp việc theo độ khó tăng dần", "Sort jobs by difficulty");
    if (line === AW826.sortWorkers) return t("Xếp người theo năng lực tăng dần", "Sort workers by ability");
    if (line === AW826.init) return "index = best = answer = 0";
    if (line === AW826.worker) return t(`Năng lực ${ability} · độ khó ≤ ${ability}`, `Ability ${ability} · difficulty ≤ ${ability}`);
    if (line === AW826.scan) return probe < 0 ? t("Đã xét hết việc", "All jobs checked") : `jobs[${probe}]`;
    if (line === AW826.read) return `need = ${need} · pay = ${pay}`;
    if (line === AW826.compare || line === AW826.stop) {
      return blocked ? `${need} > ${ability} · ${t("Dừng ở đây", "Stop here")}`
        : `${need} ≤ ${ability} · ${t("Đủ sức", "Eligible")}`;
    }
    if (line === AW826.best) {
      const previous = trace[index - 1].catalogLessonView.locals.best;
      return `max(${previous}, ${pay}) = ${best}`;
    }
    if (line === AW826.advance) return `index → ${locals.index}`;
    return `${answer - best} + ${best} = ${answer}`;
  }

  function bottom() {
    if (!quiz) {
      const label = done ? t("Đã phân công", "Assigned") : t("Tốt nhất", "Best");
      const value = done ? paid.filter(row => row.job >= 0).length + "/" + workers.length : best;
      return `<div class="aw826-summary"><div${tone(done ? "correct" : "best")}>${label} <b>${value}</b></div>
        <div${tone(done ? "best" : "visited")}>${t("Tổng", "Total")} <b>${answer}</b></div></div>`;
    }
    const options = quiz.choices.map(n => {
      const picked = n === quiz.guess;
      return `<button type="button" data-action="guess" data-value="${n}" aria-pressed="${picked}"${tone(picked ? n === quiz.answer ? "correct" : "invalid" : "")}>${n}</button>`;
    }).join("");
    const feedback = quiz.guess === undefined ? "" : quiz.guess === quiz.answer ? t("Chính xác!", "Correct!")
      : t("Mỗi người chọn việc đủ sức có lợi nhuận cao nhất.", "Pick the most profitable eligible job for each worker.");
    return `<div class="aw826-options">${options}</div><div role="status">${feedback}</div>`;
  }

  const slots = Math.max(jobs.length,workers.length);
  const wide = Math.max(peak,...workers,...jobs.map(job => job[0])) > 999;
  const focus = probe >= 0 ? (probe+.5)/jobs.length : active >= 0 ? (active+.5)/workers.length : 0;
  return `<section class="aw826">
    <div class="aw826-caption">${caption()}</div>
    <div class="aw826-keys"><span><i></i>${t("Lợi nhuận","Profit")}</span>
      <span><i></i>${t("Độ khó","Difficulty")}</span><span>${person}${t("Năng lực","Ability")}</span></div>
    <div class="aw826-scroll" data-focus="${focus}">
      <div class="aw826-stage" style="min-width:${slots * (wide ? 82 : 51)}px">
        <div class="aw826-jobs">${bars}</div>
        <svg class="aw826-links" viewBox="0 0 1000 42" preserveAspectRatio="none" aria-hidden="true">${links}</svg>
        <div class="aw826-people">${people}</div>
      </div>
    </div>
    ${bottom()}
  </section>`;
}

function center826(host) {
  const scroller = host.querySelector?.(".aw826-scroll");
  if (scroller) scroller.scrollLeft = Number(scroller.dataset.focus)*scroller.scrollWidth - scroller.clientWidth/2;
}

function assign826Lesson(trace) {
  const answer = trace.at(-1).catalogLessonView.result;
  const { worker, profit } = trace[0].catalogLessonView.locals;
  const peak = Math.max(...profit);
  const choices = new Set([answer, peak*worker.length, peak, 0]);
  if (choices.size < 3) choices.add(peak*2);
  const frames = [{index:0, kind:"predict"}];
  let current = -1;
  trace.forEach(({catalogLessonView:v},index) => {
    if (v.line === AW826.worker && v.branch) current++;
    const detail = current < 2 || current === worker.length - 1;
    if (v.final || v.line === AW826.sortWorkers || (v.line === AW826.worker && v.branch && detail) ||
      (v.line === AW826.best && current < 2 && (v.locals.index < 3 || v.locals.index === v.locals.jobs.length-1)) ||
      (v.line === AW826.compare && v.branch && current === 0) ||
      (v.line === AW826.assign && (current < 5 || current === worker.length-1))) {
      frames.push({index,kind:v.final ? "result" : "walk"});
    }
  });
  return {
    frames, center:center826,
    goal: tr => tr("Mỗi người nhận tối đa một việc vừa sức. Nhiều người có thể làm cùng một việc.",
      "Each worker can take one job within their ability. Several workers can take the same job."),
    board: (frame,guess,language) => assign826Board(trace,frame.index,language,
      frame.kind === "predict" ? {guess,answer,choices:[...choices].slice(0,3).sort((a,b) => a-b)} : null),
  };
}

function renderAssign826View(step) {
  const host = $("treeView");
  host.innerHTML = assign826Board(steps,stepIndex,lang);
  center826(host);
  if (typeof pictureReplayButton !== "function") return;
  const next = line => steps.findIndex((s,i) => i > stepIndex && s.catalogLessonView.line === line);
  host.insertAdjacentHTML("beforeend",`<nav class="aw826-jumps">
    ${pictureReplayButton(lang === "vi" ? "So lợi nhuận" : "Compare pay", next(AW826.best))}
    ${pictureReplayButton(lang === "vi" ? "Giao việc" : "Assign job", next(AW826.assign))}
  </nav>`);
  pictureReplayBind(host,[]);
}
