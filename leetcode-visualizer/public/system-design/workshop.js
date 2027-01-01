"use strict";

// Keep the optional checks separate from beginner lessons, notes and stage completion.
function createWorkshop(dialog, tr, icon, shapes, read, store) {
  const key = "lc-system-design-workshop-v1";
  let saved;
  try {
    saved = JSON.parse(read(key));
  } catch {
    saved = null;
  }
  const done = new Set(Array.isArray(saved?.done) ? saved.done : []);
  const at = (id) => dialog.querySelector("#" + id);
  let task = Number.isInteger(saved?.task) && shortenerTasks[saved.task] ? saved.task : 0;
  const persist = () => store(key, JSON.stringify({ task, done: [...done] }));
  const completed = (figure) => done.has(figure);
  function open({ entries, index, select, refresh } = {}) {
    const exercise = !entries || entries === shortenerTasks;
    if (exercise) {
      entries = shortenerTasks;
      index ??= task;
      if (task !== index) {
        task = index;
        persist();
      }
    }
    let step = exercise ? (completed(entries[index].figure) ? 3 : 2) : 1;
    let attempted = false;
    let justFinished = false;
    dialog.innerHTML = `<div class="bar workshop-header">
      <span id="workLabel"></span>
      <button id="exitWork" aria-label="${tr("Đóng", "Close")}">${icon("close")}</button>
    </div>
    <div class="work-body">
      <h2 tabindex="-1" id="workTitle"></h2>
      <div id="workTrack"></div>
      <div id="workFigure" role="img"></div>
      <div id="workCopy" aria-live="polite"></div>
      <details id="urlDemo" class="url-demo" hidden></details>
    </div>
    <div class="bar work-actions"><button id="workBack"></button><button id="workNext" class="primary"></button></div>`;
    at("exitWork").onclick = () => dialog.close();
    dialog.onclick = (e) => {
      if (e.target === dialog) dialog.close();
    };
    if (exercise) {
      at("urlDemo").hidden = false;
      setupShortenerDemo(at("urlDemo"), tr, icon);
    }
    function go(n, s) {
      if (index !== n) {
        index = n;
        if (exercise) {
          task = n;
          at("urlDemo").open = false;
          persist();
        }
        select?.(n);
      }
      step = s;
      attempted = false;
      justFinished = false;
      render();
      dialog.scrollTop = 0;
      at("workTitle").focus({ preventScroll: true });
    }
    function render() {
      const item = entries[index],
        { figure } = item;
      const { prompt, choices, correct } = exercise ? item : designChecks[figure];
      const last = index === entries.length - 1;
      at("workLabel").textContent =
        (exercise
          ? tr("Bài tập · URL Shortener", "Practice · URL Shortener")
          : tr("Học từng bước", "Step by step")) +
        "  ·  " +
        (index + 1) +
        " / " +
        entries.length;
      at("workTitle").textContent = tr(...item.title);
      const track = at("workTrack");
      track.replaceChildren();
      const labels = exercise
        ? entries.map((x) => tr(...x.title))
        : [tr("Ý chính", "Concept"), tr("Dự đoán", "Predict"), tr("Kết quả", "Result")];
      labels.forEach((label, i) => {
        const here = exercise ? i === index : i + 1 === step;
        const button = document.createElement("button");
        button.textContent = exercise ? i + 1 : label;
        button.title = label;
        button.setAttribute("aria-label", label);
        if (here) button.setAttribute("aria-current", "step");
        if (exercise && completed(entries[i].figure)) button.classList.add("checked");
        if (!exercise && i === 2 && !completed(figure)) button.disabled = true;
        button.onclick = () => go(exercise ? i : index, exercise ? 2 : i + 1);
        track.append(button);
      });
      const art = at("workFigure");
      art.innerHTML = designFigure(figure, tr(true, false), shapes).svg;
      for (const el of art.querySelectorAll("[data-layer]")) {
        if (+el.dataset.layer > step) el.classList.add("upcoming");
      }
      art.setAttribute(
        "aria-label",
        [...art.querySelectorAll("text")]
          .filter((t) => !t.closest(".upcoming"))
          .map((t) => t.textContent)
          .join(" · "),
      );
      const copy = at("workCopy");
      copy.replaceChildren();
      function line(tag, value) {
        const el = document.createElement(tag);
        el.textContent = value;
        copy.append(el);
        return el;
      }
      const prev = at("workBack"),
        next = at("workNext");
      prev.disabled = exercise ? step === 2 && index === 0 : step === 1;
      prev.parentElement.hidden = prev.disabled && step === 2;
      prev.innerHTML = icon("back") + tr("Quay lại", "Back");
      prev.onclick = () => (exercise && step === 2 ? go(index - 1, 2) : go(index, step - 1));
      next.hidden = step === 2;
      if (step === 1) {
        line("p", tr(...item.theory));
        next.innerHTML = tr("Thử sức", "Try it") + icon("next");
        next.onclick = () => go(index, 2);
      } else if (step === 2) {
        line("h3", tr(...prompt));
        const options = line("div", "");
        options.className = "work-options";
        const feedback = line("p", "");
        feedback.setAttribute("role", "status");
        choices.forEach((choice, i) => {
          const btn = document.createElement("button");
          btn.textContent = tr(...choice);
          btn.onclick = () => {
            if (i !== correct) {
              btn.classList.add("miss");
              feedback.textContent = tr("Chưa đúng. Thử lại nhé.", "Not quite. Try again.");
              return;
            }
            justFinished =
              exercise &&
              !completed(figure) &&
              entries.every((entry) => entry.figure === figure || completed(entry.figure));
            done.add(figure);
            persist();
            refresh?.();
            attempted = true;
            step = 3;
            render();
            dialog.scrollTop = 0;
            at("workNext").focus({ preventScroll: true });
          };
          options.append(btn);
        });
      } else {
        const answer = line(
          "strong",
          (attempted ? tr("Chính xác! ", "Correct! ") : tr("Đáp án · ", "Answer · ")) + tr(...choices[correct]),
        );
        answer.className = "work-answer";
        line("p", tr(...(exercise ? item.why : item.example)));
        if (exercise) line("pre", item.detail);
        if (item.commands) line("pre", item.commands.map(([cmd, out]) => cmd + " → " + out).join("\n"));
        const missing = exercise ? entries.findIndex((x) => !completed(x.figure)) : -1;
        const finish = justFinished || (last && missing < 0);
        if (exercise && finish) {
          const overview = designFigure("shortOverview", tr(true, false), shapes);
          const summary = line("section", "");
          summary.className = "short-summary";
          summary.innerHTML = `<h3>${tr("Thiết kế hoàn chỉnh · 6/6", "Complete design · 6/6")}</h3>${overview.svg}
            <p>${tr("API lưu mã duy nhất vào DB. Khi mở link, API kiểm tra Redis rồi tìm trong DB nếu cần. Link còn hạn trả 302. Worker đọc hàng đợi để cập nhật số lượt mở.", "The API stores a unique code in the DB. On a visit, it checks Redis first and falls back to the DB. Valid links return 302. A worker reads queued events to update click counts.")}</p>`;
        }
        next.innerHTML = finish
          ? tr("Hoàn tất", "Finish") + icon("check")
          : (last ? tr("Bài còn lại", "Continue") : tr("Tiếp theo", "Next")) + icon("next");
        next.onclick = () => (finish ? dialog.close() : go(last ? missing : index + 1, exercise ? 2 : 1));
      }
    }
    render();
    dialog.showModal();
    dialog.scrollTop = 0;
  }
  return { open, completed, currentTask: () => task };
}
