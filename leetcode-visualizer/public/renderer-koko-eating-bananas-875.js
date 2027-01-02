class Koko875Visualizer {
  constructor({host,language="en"}) {
    this.host = host;
    this.language = language;
  }
  t(vi,en) { return this.language === "vi" ? vi : en; }
  tone(state) { return state ? ` data-study-state="${state}"` : ""; }

  // Show individual fruit for the small examples. A single icon and an
  // exact count stand in for a larger pile, independent of its magnitude.
  bunch(n) {
    const count = n <= 12 ? n : 1;
    const cols = Math.min(4,count);
    const rows = Math.ceil(count / cols);
    const fruit = Array.from({length:count},(_,i) => {
      const row = Math.floor(i/cols);
      const length = Math.min(cols,count-row*cols);
      const x = (i%cols - (length-1)/2)*16 + 25;
      return `<g transform="translate(${x} ${27-row*12})">
        <path d="M14 1l2 1-1 3C15 13 9 18 2 14L1 12Q12 13 14 1Z" fill="#ffd353" stroke="#956016" stroke-width="1"/>
        <path d="M4 13Q11 14 14 6" fill="none" stroke="#fff3a5" stroke-width="1.5"/>
      </g>`;
    }).join("");
    return `<svg class="k875-fruit" viewBox="0 ${27-(rows-1)*12} 68 ${18+(rows-1)*12}" aria-hidden="true">${fruit}</svg>`;
  }

  speeds(v, quiz) {
    const {lo,hi,mid,maximum,final,answer} = v;
    const all = maximum <= 12;
    const ids = all ? Array.from({length:maximum},(_,i) => i+1)
      : quiz ? quiz.choices : [...new Set([1,lo,mid,hi,maximum])].filter(k => k != null).sort((a,b) => a-b);
    const cells = ids.map((k,i) => {
      if (quiz) {
        const picked = quiz.guess === k;
        return `<button type="button" data-action="guess" data-value="${k}" aria-pressed="${picked}"
          ${this.tone(picked ? k === quiz.answer ? "correct" : "invalid" : "")}>${k}</button>`;
      }
      const tested = v.tested.find(trial => trial.speed === k);
      const current = !final && v.phase !== "while" && k === mid;
      const state = final && k === answer ? "best" : current ? "current"
        : k < lo ? "invalid" : tested?.feasible ? "correct" : hi != null && k > hi ? "visited" : "";
      const gap = i > 0 && k > ids[i-1]+1 ? "…" : "";
      return `${gap}<b${this.tone(state)}>${k}</b>`;
    }).join("");
    return `<div class="k875-speeds">${cells}</div>`;
  }

  hours(p, speed) {
    const count = p.needed;
    const box = (hour, repeat = 1) => {
      const eaten = Math.min(speed,p.pile-hour*speed);
      return `<span class="k875-hour" style="--full:${100*eaten/speed}%">${eaten}${repeat > 1 ? ` × ${repeat}h` : ""}</span>`;
    };
    // Always show the last partial hour, even when the middle is compressed.
    if (count > 4) return box(0,count-1) + box(count-1);
    return Array.from({length:count},(_,i) => box(i)).join("");
  }

  piles(v,quiz) {
    const rows = v.piles.map(p => {
      const active = p.active && !p.done && !v.final;
      const visible = v.final || (v.calculating && (p.done || active));
      const state = active ? "current" : visible ? (v.final ? "correct" : "visited") : "";
      return `<div class="k875-pile" data-index="${p.index}" data-hours="${visible ? p.needed : "pending"}">
        <div class="k875-basket">${this.bunch(p.pile)}<b>${p.pile}</b></div>
        ${quiz ? "" : `<div class="k875-hours"${this.tone(state)}>${visible ? this.hours(p,v.speed) : "· · ·"}</div>
          <b class="k875-count"${this.tone(state)}>${visible ? p.needed + "h" : "—"}</b>`}
      </div>`;
    }).join("");
    const sample = v.n > v.piles.length ? `<small>${this.t("Hiển thị", "Showing")} ${v.piles.length}/${v.n} ${this.t("đống","piles")}</small>` : "";
    return `<div class="k875-piles">${rows}${sample}</div>`;
  }

  caption(v,quiz) {
    const {phase,mid,lo,hi,h,speed,maximum,lowerName,upperName} = v;
    if (quiz) return this.t(`Tối thiểu bao nhiêu quả/giờ để ăn hết trong ${h} giờ?`,`Minimum bananas per hour to finish in ${h} hours?`);
    if (v.final) return this.t(`Tối thiểu ${speed} quả/giờ`,`Minimum speed · ${speed} bananas/hour`);
    if (phase === "init") return this.t(`Thử từ 1 đến ${maximum} quả/giờ`,`Search 1 to ${maximum} bananas/hour`);
    if (phase === "while") return `${lowerName} = ${lo} · ${upperName} = ${hi}`;
    if (phase === "mid") return `mid = ⌊(${lo} + ${hi}) / 2⌋ = ${Math.floor((lo+hi)/2)}`;
    if (phase === "remainder") return `${v.locals.pile} % ${mid} = ${v.locals.pile % mid}`;
    if (phase === "add") return `⌈${v.locals.pile} / ${mid}⌉ = ${Math.ceil(v.locals.pile/mid)}h`;
    if (phase === "shrink-hi") return this.t(`Kịp giờ · ${upperName} ← ${mid}`,`On time · ${upperName} ← ${mid}`);
    if (phase === "shrink-lo") return this.t(`Quá chậm · ${lowerName} ← ${mid+1}`,`Too slow · ${lowerName} ← ${mid+1}`);
    if (phase === "reset") return this.t("Bắt đầu đếm lại số giờ","Restart the hour count");
    return this.t("Mỗi ô là một giờ", "One box per hour");
  }

  footer(v,quiz) {
    if (quiz) {
      const message = quiz.guess === undefined ? this.t("Chọn tốc độ ăn","Choose a speed")
        : quiz.guess === quiz.answer ? this.t("Chính xác!","Correct!")
        : quiz.guess < quiz.answer ? this.t("Chưa kịp giờ","Too slow") : this.t("Có thể ăn chậm hơn","Try a slower speed");
      return `<div role="status">${message}</div>`;
    }
    if (v.final) {
      const slow = v.slowerHours == null ? "" : `<b data-study-state="invalid">${v.answer-1}/h → ${v.slowerHours}h ✕</b>`;
      return `<div class="k875-proof">${slow}<b data-study-state="best">${v.answer}/h → ${v.answerHours}h ✓</b></div>`;
    }
    const ready = v.calculating && v.processed === v.n;
    const current = v.calculating ? v.hours : 0;
    const extra = v.phase === "add" ? Math.ceil(v.locals.pile/v.mid) : 0;
    const progress = Math.min(100,current*100/v.h);
    const preview = Math.min(100-progress,extra*100/v.h);
    const state = current > v.h ? "invalid" : ready ? "correct" : "visited";
    const total = extra ? `${current} + ${extra} → ${current + extra}h` : `${current}h`;
    return `<div class="k875-time">
      <div class="k875-meter"${this.tone(state)}><i style="width:${progress}%"></i><i style="width:${preview}%"></i></div>
      <b${this.tone(state)}>${total} / ${v.h}h</b></div>`;
  }

  board(v,quiz) {
    // The trace pauses before assignment. Preview the new midpoint without
    // carrying over the previous speed's hour boxes or changing its locals.
    if (v.phase === "mid") {
      const mid = Math.floor((v.lo+v.hi)/2);
      v = {...v, mid, speed:mid, calculating:false};
    }
    const speed = v.speed;
    const badge = quiz ? "" : v.final ? `${v.h}h` : `${speed ?? "?"} ${this.t("quả/h","bananas/h")}`;
    return `<section class="k875-viz">
      <div class="k875-heading"><strong>${this.caption(v,quiz)}</strong>
        ${badge ? `<b${this.tone(v.final ? "best" : "current")}>${badge}</b>` : ""}</div>
      ${quiz ? "" : this.speeds(v)}
      ${this.piles(v,quiz)}
      ${quiz ? this.speeds(v,quiz) : ""}
      ${this.footer(v,quiz)}
      ${v.truncated ? `<small>${this.t("Đã rút gọn bước, vẫn tính đủ các đống.","Steps condensed. All piles counted.")}</small>` : ""}
    </section>`;
  }

  render(step) {
    this.host.innerHTML = this.board(step.koko875View);
  }
}

function koko875Lesson(trace) {
  const frames = [{index:0,kind:"predict"}];
  const { answer, maximum } = trace.at(-1).koko875View;
  const choices = [...new Set([1,Math.max(1,answer-1),answer,Math.min(maximum,answer+1),maximum])];
  trace.forEach(({koko875View:v},index) => {
    const decision = v.phase.startsWith("shrink-");
    if (v.final || decision || (v.round === 1 && v.phase === "add" && v.index < 2)) {
      frames.push({index,kind:v.final ? "result" : "walk"});
    }
  });
  return {
    frames,
    goal: tr => tr("Mỗi giờ chỉ ăn ở một đống. Ăn hết sớm vẫn tính một giờ.",
      "Eat from one pile per hour. Finishing a pile early still costs a full hour."),
    board: (frame,guess,language) => new Koko875Visualizer({language}).board(trace[frame.index].koko875View,
      frame.kind === "predict" ? {answer,guess,choices} : null),
  };
}

function renderKoko875View(step) {
  const host = $("treeView");
  new Koko875Visualizer({host,language:lang}).render(step);
  if (typeof pictureReplayButton !== "function") return;
  const next = (...phases) => steps.findIndex((s,i) => i > stepIndex && phases.includes(s.koko875View.phase));
  host.insertAdjacentHTML("beforeend",`<nav class="k875-jumps">
    ${pictureReplayButton(lang === "vi" ? "Cộng giờ" : "Add hours",next("add"))}
    ${pictureReplayButton(lang === "vi" ? "Thu hẹp" : "Narrow",next("shrink-hi","shrink-lo"))}
  </nav>`);
  pictureReplayBind(host,[]);
}
