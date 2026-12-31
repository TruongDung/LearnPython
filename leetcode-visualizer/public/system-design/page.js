"use strict";
(() => {
  const $ = (id) => document.getElementById(id);
  const course = systemDesignCourse;
  const key = "lc-system-design-v1";
  const params = new URLSearchParams(location.search);
  let local = true;
  function read(name) {
    try {
      return localStorage.getItem(name);
    } catch {
      local = false;
      return null;
    }
  }
  function store(name, value) {
    try {
      localStorage.setItem(name, value);
    } catch {
      local = false;
    }
  }
  let saved;
  try {
    saved = JSON.parse(read(key));
  } catch {
    saved = null;
  }
  const paths = {
    all: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12],
    junior: [1, 2, 3, 4, 5],
    senior: [1, 2, 3, 4, 5, 6, 7, 8, 9],
    solo: [1, 3, 4, 10, 11, 12],
  };
  const trackNames = {
    all: ["Toàn bộ · 12 tuần", "Full course · 12 weeks"],
    junior: ["Mới đi làm · 5 tuần", "Early career · 5 weeks"],
    senior: ["Lên senior · 9 tuần", "Senior track · 9 weeks"],
    solo: ["Tự làm sản phẩm · 6 tuần", "Solo builder · 6 weeks"],
  };
  let track = Object.hasOwn(paths, saved?.track) ? saved.track : "all";
  const done = new Set(Array.isArray(saved?.done) ? saved.done : []);
  const notes = saved?.notes || {};
  const reading = { ...saved?.reading };
  let current = paths[track].includes(saved?.current) ? saved.current : 1;
  let vi = (params.get("lang") || saved?.lang || "vi") !== "en";
  let auto = read("themeMode") === "auto";
  let light = read("theme") === "light";
  const tr = (a, b) => (vi ? a : b);
  const pad = (n) => String(n).padStart(2, "0");
  function save() {
    store(key, JSON.stringify({ track, current, done: [...done], notes, reading, lang: vi ? "vi" : "en" }));
    if ($("storage"))
      $("storage").textContent = local
        ? tr("Tự lưu trên trình duyệt này", "Saved in this browser")
        : tr("Không thể lưu vào trình duyệt", "Browser storage unavailable");
  }
  const shapes = {
    phone: "M7 2h10v20H7zM11 18h2",
    server: "M3 4h18v6H3zM3 14h18v6H3zM6 7h1m-1 10h1",
    database: "M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0",
    pulse: "M2 12h5l3-9 4 18 3-9h5",
    layers: "M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5",
    globe: "M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0h20M12 2q-9 10 0 20 9-10 0-20",
    split: "M12 21v-9H5V4m-3 3 3-3 3 3m4 5h7V4m-3 3 3-3 3 3",
    code: "M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18",
    check: "M5 12l5 5L20 6",
    lock: "M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3",
    mail: "M2 5h20v14H2zM2 6l10 8 10-8",
    alert: "M12 3 1 21h22L12 3zm0 6v5m0 3v.2",
    box: "M12 2 2 7v10l10 5 10-5V7L12 2Zm0 20V12L2 7m10 5 10-5M7 5l10 5",
    refresh: "M3 4v6h6M3 10a9 9 0 1 1 1 8",
    clock: "M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0M12 6v6l4 2",
    shield: "M12 2 4 5v7q0 6 8 10 8-4 8-10V5zM8 12l3 3 5-6",
    key: "M14 12a5 5 0 1 0-2-2L2 20v2h5v-3h3z",
    chart: "M4 3v18h17M9 16v-5m5 5V5m5 11V8",
    next: "M4 12h16m-7-7 7 7-7 7",
    back: "M20 12H4m7-7-7 7 7 7",
    image: "M3 3h18v18H3zM3 17l5-6 5 5 3-3 5 5M15 8h.1",
    book: "M12 6q-5-4-10-2v15q5-2 10 2 5-4 10-2V4q-5-2-10 2v15",
    close: "M5 5l14 14M19 5 5 19",
    edit: "M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4",
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${shapes[name]}"/></svg>`;

  function theme() {
    if (auto) {
      const hour = new Date().getHours();
      light = hour >= 6 && hour < 18;
    }
    document.documentElement.dataset.theme = light ? "light" : "dark";
    $("themeIconSun").classList.toggle("hidden", light);
    $("themeIconMoon").classList.toggle("hidden", !light);
    $("themeAuto").classList.toggle("active", auto);
    $("themeAuto").setAttribute("aria-pressed", auto);
    $("themeToggle").title = tr("Đổi giao diện sáng/tối", "Switch theme");
    $("themeAuto").title = tr("Đổi giao diện theo giờ", "Use local time");
  }
  function setTheme(mode) {
    auto = mode;
    theme();
    store("themeMode", auto ? "auto" : "manual");
    store("theme", light ? "light" : "dark");
  }
  $("themeToggle").onclick = () => {
    light = !light;
    setTheme(false);
  };
  $("themeAuto").onclick = () => setTheme(!auto);
  setInterval(() => {
    if (auto) theme();
  }, 60000);
  function language() {
    document.documentElement.lang = vi ? "vi" : "en";
    for (const btn of document.querySelectorAll(".lang-btn")) {
      btn.classList.toggle("active", btn.dataset.lang === document.documentElement.lang);
      btn.setAttribute("aria-pressed", btn.classList.contains("active"));
      btn.onclick = () => {
        vi = btn.dataset.lang === "vi";
        history.replaceState(null, "", `?lang=${vi ? "vi" : "en"}` + location.hash);
        save();
        render();
      };
    }
    $("pathNav").textContent = tr("Lộ trình học", "Learning path");
    $("libraryNav").textContent = tr("Kho bài tập", "Problem library");
    $("pathNav").href = document.querySelector("h1 a").href = tr("./?lang=vi#path", "./#path");
    $("libraryNav").href = tr("./?lang=vi#library", "./#library");
    $("designNav").href = `?lang=${vi ? "vi" : "en"}`;
    theme();
  }
  function intro() {
    $("intro").innerHTML =
      `<div class="copy"><div class="kicker">${icon("layers")} ${tr("LUYỆN PHỎNG VẤN", "INTERVIEW PREP")}</div>
      <h2>System Design</h2>
      <p>${tr("Thiết kế một ứng dụng đặt hàng qua 12 chặng, từ ước lượng tải đến vận hành thực tế.", "Design an ordering app in 12 stages, from sizing the first API to running it in production.")}</p>
      <div class="actions"><button id="resume">${tr(done.size || current !== 1 ? "Học tiếp" : "Bắt đầu học", done.size || current !== 1 ? "Continue" : "Start learning")} ${icon("next")}</button>
      <button id="slides">${icon("image")} ${tr("Xem 13 hình", "View 13 visuals")}</button></div></div>`;
    $("slides").onclick = () => openGallery(0);
    $("resume").onclick = () =>
      select(done.has(current) ? paths[track].find((id) => !done.has(id)) || current : current);
  }
  function route() {
    const path = paths[track],
      count = path.filter((i) => done.has(i)).length;
    const stages = path
      .map(
        (
          i,
        ) => `<button data-stage="${i}" ${current === i ? 'aria-current="step"' : ""} class="${done.has(i) ? "complete" : ""}">
      <span>${done.has(i) ? icon("check") : pad(i)}</span>${tr(...course[i - 1].title)}${current === i ? icon("next") : ""}</button>`,
      )
      .join("");
    $("route").innerHTML =
      `<div class="route-head"><div><h3>${tr("Lộ trình", "Roadmap")}</h3><strong>${count} / ${path.length}</strong></div>
      <progress value="${count}" max="${path.length}" aria-label="${tr("Tiến độ", "Progress")}"></progress>
      <select id="track" aria-label="${tr("Chọn lộ trình", "Select track")}">${Object.entries(trackNames)
        .map(([k, label]) => `<option value="${k}" ${track === k ? "selected" : ""}>${tr(...label)}</option>`)
        .join("")}</select>
      <button id="practiceMock">${icon("clock")} ${tr("Phỏng vấn thử · 45 phút", "Mock interview · 45 min")}</button>
      </div><nav id="stages" aria-label="${tr("Các chặng", "Stages")}">${stages}</nav>
      <select id="mobileStage" aria-label="${tr("Chọn chặng", "Select stage")}">${path.map((i) => `<option value="${i}" ${current === i ? "selected" : ""}>${done.has(i) ? "✓ " : ""}${pad(i)} · ${tr(...course[i - 1].title)}</option>`).join("")}</select>`;
    $("practiceMock").onclick = () => openDesignInterview($("mock"), tr, icon);
    $("track").onchange = (e) => {
      track = e.target.value;
      const path = paths[track];
      select(path.includes(current) ? current : path.find((i) => !done.has(i)) || path[0], false);
      $("track").focus({ preventScroll: true });
    };
    $("mobileStage").onchange = (e) => select(+e.target.value);
    $("stages").onclick = (e) => {
      const stage = e.target.closest("[data-stage]");
      if (stage) select(+stage.dataset.stage);
    };
  }
  function select(id, scroll = true) {
    current = id;
    save();
    intro();
    route();
    lesson();
    if (scroll) {
      $("lesson").focus({ preventScroll: true });
      $("lesson").scrollIntoView({ block: "start" });
    }
  }

  function estimate() {
    const daily = $("daily").valueAsNumber;
    const peak = $("peak").valueAsNumber;
    const avg = daily / 86400;
    const fmt = (x) => new Intl.NumberFormat(vi ? "vi-VN" : "en-US", { maximumSignificantDigits: 4 }).format(x);
    $("result").textContent =
      $("daily").validity.valid && $("peak").validity.valid
        ? `${fmt(avg)} RPS × ${peak} = ${fmt(avg * peak)} RPS ${tr("đỉnh", "peak")} · ${fmt((daily * 2 * 30) / 1000000)} GB / 30 ${tr("ngày", "days")}`
        : tr("Dùng số nguyên dương cho cả hai ô.", "Enter a positive integer in both fields.");
  }
  function theoryReader() {
    const entries = systemDesignTheory[current - 1];
    const name = tr("Lý thuyết", "Theory");
    const titles = entries.map((entry) => tr(...entry.title));
    $("theory").innerHTML = `
      <div class="bar">
        <h3 id="theoryHeading">${icon("book")} ${name}</h3>
        <div class="reader-controls">
          <span id="topicCount"></span>
          <button id="prevTopic" aria-label="${tr("Mục trước", "Previous topic")}">${icon("back")}</button>
          <button id="nextTopic" aria-label="${tr("Mục tiếp", "Next topic")}">${icon("next")}</button>
        </div>
      </div>
      <div class="reader">
        <nav id="topicList" aria-label="${name}">
          ${titles.map((title, i) => `<button data-topic="${i + 1}"><span>${pad(i + 1)}</span>${title}</button>`).join("")}
        </nav>
        <div class="reading">
          <div class="topic-picker">
            <h4 id="topicTitle"></h4>
            <select id="mobileTopic" aria-label="${tr("Chọn mục lý thuyết", "Select a topic")}">
              ${titles.map((title, i) => `<option value="${i + 1}">${pad(i + 1)} · ${title}</option>`).join("")}
            </select>
          </div>
          <div aria-live="polite" aria-atomic="true">
            <p id="definition"></p>
            <div class="case"><strong>${icon("box")} ${tr("Ứng dụng đặt hàng", "Ordering app")}</strong><p id="example"></p></div>
            <a id="topicRef" target="_blank" rel="noopener noreferrer"></a>
          </div>
        </div>
      </div>`;
    const list = $("topicList");
    const buttons = [...list.children];
    const shortcuts = [...$("lesson").querySelectorAll("[data-shortcut]")];
    let number = reading[current];
    function show(n) {
      number = n;
      reading[current] = n;
      const entry = entries[n - 1];
      $("topicTitle").textContent = titles[n - 1];
      $("definition").textContent = tr(...entry.theory);
      $("example").textContent = tr(...entry.example);
      $("topicRef").hidden = !entry.ref;
      if (entry.ref) {
        $("topicRef").href = entry.ref[1];
        $("topicRef").textContent = entry.ref[0] + " ↗";
      }
      $("topicCount").textContent = n + " / " + entries.length;
      $("prevTopic").disabled = n === 1;
      $("nextTopic").disabled = n === entries.length;
      $("mobileTopic").value = n;
      buttons.forEach((btn, i) => btn.setAttribute("aria-current", i === n - 1));
      shortcuts.forEach((btn) => btn.setAttribute("aria-pressed", Number(btn.dataset.shortcut) === n));
      const active = buttons[n - 1];
      if (
        active.offsetTop < list.scrollTop ||
        active.offsetTop + active.offsetHeight > list.scrollTop + list.clientHeight
      )
        list.scrollTop = active.offsetTop - (list.clientHeight - active.offsetHeight) / 2;
      save();
    }
    buttons.forEach((btn, i) => (btn.onclick = () => show(i + 1)));
    shortcuts.forEach((btn) => (btn.onclick = () => show(Number(btn.dataset.shortcut))));
    $("mobileTopic").onchange = (e) => show(Number(e.target.value));
    $("prevTopic").onclick = () => show(number - 1);
    $("nextTopic").onclick = () => show(number + 1);
    show(Number.isInteger(number) && entries[number - 1] ? number : 1);
  }
  function lesson() {
    const path = paths[track],
      pos = path.indexOf(current),
      stage = course[current - 1];
    const doneHere = done.has(current);
    const refs = [stage.ref, stage.extra].filter(Boolean);
    const fields = [
      ["Chọn gì?", "What did you choose?"],
      ["Vì sao?", "Why?"],
      ["Đánh đổi gì?", "What is the trade-off?"],
    ];
    $("lesson").innerHTML = `<div class="lesson-head">
       <div><div class="kicker">${tr("CHẶNG", "STAGE")} ${pad(current)} <span>·</span> ${tr("TUẦN", "WEEK")} ${pos + 1}/${path.length}</div>
       <h2>${tr(...stage.title)}</h2></div>
       <button id="sheet" aria-label="${tr("Minh họa", "Visual")}">${icon("image")} ${tr("Minh họa", "Visual")}</button></div>
       <div class="concepts">${Object.entries(stage.topics)
         .map(([text, number]) => `<button data-shortcut="${number}" aria-controls="theory">${text}</button>`)
         .join("")}</div>
       <section id="theory" aria-labelledby="theoryHeading"></section>
       <div class="scenario"><h3>${tr("Câu hỏi phỏng vấn", "Interview question")}</h3>
       <p>${tr(...stage.question)}</p></div>
       <section class="diagram"><div class="nodes">${stage.flow.map(([type, name], index) => `<button data-node="${index}" aria-pressed="${index === 0}">${icon(type)}<span>${name}</span></button>`).join("")}</div>
       <div class="explain"><button id="previousNode" aria-label="${tr("Bước trước", "Previous step")}">${icon("back")}</button>
       <div id="caption" aria-live="polite"></div>
       <button id="nextNode" aria-label="${tr("Bước tiếp", "Next step")}">${icon("next")}</button></div></section>
       ${
         current === 1
           ? `<div class="estimate">
         <label>${tr("Đơn/ngày", "Orders/day")} <input type="number" id="daily" required min="1" max="1000000000000" value="86400"></label>
         <label>${tr("Hệ số đỉnh", "Peak factor")} <input type="number" id="peak" required min="1" max="1000000" value="8"></label>
         <span>2 KB / ${tr("đơn", "order")}</span>
         <output id="result" for="daily peak"></output></div>`
           : ""
       }
       <section class="exercise"><h3>${icon("edit")} ${tr("Bài tập tuần này", "This week’s exercise")}</h3>
         <p>${tr(...stage.task)}</p>
         <details><summary>${tr("Gợi ý trả lời", "Sample answer")}</summary><p>${tr(...stage.answer)}</p></details>
       </section>
       <section class="notes">
       <h3>${tr("Quyết định trong 3 dòng", "Your decision in 3 lines")}</h3>
       ${fields.map((text, i) => `<label>${tr(...text)}<textarea rows="1" maxlength="1000" data-field="${i}"></textarea></label>`).join("")}
       <small id="storage"></small></section>
       <div class="resources">${icon("book")}${refs.map(([name, url]) => `<a target="_blank" rel="noopener noreferrer" href="${url}">${name} ↗</a>`).join("")}</div>
       <footer><button id="finish" aria-pressed="${doneHere}">${icon("check")} ${doneHere ? tr("Đã hoàn thành", "Completed") : tr("Đánh dấu hoàn thành", "Mark complete")}</button>
       ${pos < path.length - 1 ? `<button class="primary" id="next">${tr("Chặng tiếp", "Next stage")} ${icon("next")}</button>` : ""}</footer>`;

    const nodes = [...$("lesson").querySelectorAll("[data-node]")];
    let active = 0;
    function showNode(index) {
      active = (index + nodes.length) % nodes.length;
      nodes.forEach((btn, i) => btn.setAttribute("aria-pressed", i === active));
      $("caption").innerHTML =
        `<strong>${active + 1}/${nodes.length}</strong> ${stage.flow[active][vi ? 2 : 3]}`;
    }
    nodes.forEach((btn, i) => (btn.onclick = () => showNode(i)));
    $("previousNode").onclick = () => showNode(active - 1);
    $("nextNode").onclick = () => showNode(active + 1);
    showNode(0);
    if (current === 1) {
      $("daily").oninput = $("peak").oninput = estimate;
      estimate();
    }
    $("lesson")
      .querySelectorAll("textarea")
      .forEach((el, i) => {
        el.value = notes[current]?.[i] || "";
        el.oninput = () => {
          (notes[current] ??= [])[i] = el.value;
          save();
        };
      });
    $("sheet").onclick = () => openGallery(current);
    $("finish").onclick = () => {
      if (done.has(current)) done.delete(current);
      else done.add(current);
      save();
      route();
      intro();
      $("finish").setAttribute("aria-pressed", done.has(current));
      $("finish").innerHTML =
        icon("check") +
        (done.has(current) ? tr("Đã hoàn thành", "Completed") : tr("Đánh dấu hoàn thành", "Mark complete"));
    };
    if ($("next")) $("next").onclick = () => select(path[pos + 1]);
    theoryReader();
  }
  const gallery = $("gallery");
  let slide = 0;
  function openGallery(id) {
    slide = (id + course.length + 1) % (course.length + 1);
    const stage = course[slide - 1];
    const title = stage ? tr(...stage.title) : tr("Tổng quan", "Overview");
    const name = slide <= 9 ? `${title} · VI` : title;
    gallery.innerHTML = `<div class="bar"><h3 id="galleryTitle">${slide + 1}/13 · ${name}</h3>
      <button id="close" aria-label="${tr("Đóng", "Close")}">${icon("close")}</button></div>
      <div class="slide">${
        slide <= 9
          ? `<a href="system-design/${pad(slide)}.png" target="_blank" rel="noopener" title="${tr("Mở ảnh lớn", "Open full size")}"><img src="system-design/${pad(slide)}.png" alt="${name}"></a>`
          : `<div class="supplement"><b>SYSTEM DESIGN · ${slide}</b><h2>${title}</h2><p>${tr(...stage.question)}</p>
        ${stage.flow.map(([type, label, a, b]) => `<div>${icon(type)}<div><strong>${label}</strong>${tr(a, b)}</div></div>`).join("")}</div>`
      }</div>
      <div class="bar"><button id="prevImage" aria-label="${tr("Hình trước", "Previous visual")}">${icon("back")}</button>
      <button id="openStage">${slide ? tr("Lý thuyết chặng", "Stage theory") + " " + pad(slide) : tr("Bắt đầu", "Start learning")}</button>
      <button id="nextImage" aria-label="${tr("Hình tiếp", "Next visual")}">${icon("next")}</button></div>`;
    $("close").onclick = () => gallery.close();
    $("prevImage").onclick = () => openGallery(slide - 1);
    $("nextImage").onclick = () => openGallery(slide + 1);
    $("openStage").onclick = () => {
      gallery.close();
      if (!paths[track].includes(slide || 1)) track = "all";
      select(slide || 1);
    };
    if (!gallery.open) gallery.showModal();
    $("nextImage").focus({ preventScroll: true });
  }
  gallery.onkeydown = (e) => {
    if (e.key === "ArrowRight") openGallery(slide + 1);
    if (e.key === "ArrowLeft") openGallery(slide - 1);
  };
  gallery.onclick = (e) => {
    if (e.target === gallery) gallery.close();
  };
  function render() {
    language();
    intro();
    route();
    lesson();
  }
  render();
})();
