"use strict";

// Preserve offsets in NFC content so accent-free matches can highlight the original words.
function foldDesignText(value) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll("đ", "d")
    .replace(/[^\p{L}\p{N}]/gu, " ");
}

function designSearchIndex(lang) {
  const docs = [];
  const local = (pair) => pair[lang];
  function add(target, title, pairs, alternate = []) {
    const fields = [title, ...pairs, ...alternate].flatMap((pair) => [pair[lang], pair[1 - lang]]);
    docs.push({
      ...target,
      title: local(title),
      fields: fields.map((text, i) => ({
        text,
        folded: foldDesignText(text),
        alternate: i >= 2 * (1 + pairs.length),
      })),
    });
  }
  systemDesignCourse.forEach((stage, i) => {
    const id = i + 1;
    systemDesignTheory[i].forEach((entry, j) => {
      const tags = [
        ...Object.keys(stage.topics).filter((tag) => stage.topics[tag] === j + 1),
        ...(entry.keywords || []),
      ];
      if (entry.series && !tags.includes(entry.series)) tags.push(entry.series);
      const exampleFields = ({ figure, example, commands = [] }) => [
        example,
        [designFigure(figure, true).labels, designFigure(figure, false).labels],
        ...commands.map(([command]) => [command, command]),
      ];
      add(
        { id, topic: j + 1 },
        entry.title,
        [
          entry.theory,
          ...exampleFields(entry),
          ...(entry.comparison ? [entry.comparison.prompt] : []),
          ...tags.map((t) => [t, t]),
          ...(entry.ref ? [[entry.ref[0], entry.ref[0]]] : []),
        ],
        entry.comparison ? exampleFields(entry.comparison) : [],
      );
    });
    function indexPractice(practice, series) {
      add({ id, series }, practice.title, [
        practice.question,
        ...[practice.ref, practice.extra].filter(Boolean).map(([t]) => [t, t]),
      ]);
      practice.flow.forEach(([, label, vi, en], node) => add({ id, series, node }, [label, label], [[vi, en]]));
      const suffix = series ? " · " + series : "";
      add(
        { id, series, exercise: true },
        ["Bài tập" + suffix, "Exercise" + suffix],
        [practice.task, practice.answer],
      );
    }
    indexPractice(stage);
    for (const [series, practice] of Object.entries(stage.cases || {})) indexPractice(practice, series);
  });
  add(
    { shortener: true, exercise: true },
    ["URL Shortener · Rút gọn liên kết", "URL Shortener"],
    [
      ["Bài tập rút gọn URL, link ngắn và chuyển hướng", "Short link design exercise and redirects"],
      ...shortenerTasks.flatMap((task) => [task.title, task.prompt, task.why]),
    ],
  );
  add({ round: 0 }, designBrief[0], [designBrief[1]]);
  designRounds.forEach(([, title, ...rest], round) => add({ round }, title, rest));
  return docs;
}

function findDesignMatches(docs, query) {
  const phrase = foldDesignText(query).trim().replace(/\s+/g, " ");
  if (!phrase) return [];
  const terms = [...new Set(phrase.split(/\s+/))];
  // An abbreviation like TTL should not match the middle of "throttling".
  const acronym =
    /^[a-z]{2,4}$/i.test(query.trim()) &&
    docs.some((doc) =>
      doc.fields.some(({ text }) => text.split(/[^\p{L}\p{N}]+/u).includes(phrase.toUpperCase())),
    );
  const contains = (field, term) =>
    acronym
      ? field.text
          .toLowerCase()
          .split(/[^\p{L}\p{N}]+/u)
          .includes(term)
      : field.folded.includes(term);
  const matches = [];
  for (const doc of docs) {
    if (!terms.every((t) => doc.fields.some((f) => contains(f, t)))) continue;
    const scored = doc.fields
      .map((field, i) => {
        const { folded, text } = field;
        const count = terms.filter((t) => contains(field, t)).length;
        const score = count
          ? count * 10 +
            (terms.length > 1 && folded.includes(phrase) ? 110 : 0) +
            (folded.trim() === phrase ? 70 : folded.includes(phrase) ? 35 : 0) +
            (folded.startsWith(phrase) ? 10 : 0) +
            (i < 2 ? 40 : 0) +
            (i % 2 ? 0 : 2)
          : 0;
        return { score, text, i };
      })
      .sort((a, b) => b.score - a.score);
    const best = scored[0];
    const snippet = best.i === 0 || best.text === doc.title ? scored.find((f) => f.i >= 2)?.text : best.text;
    matches.push({
      ...doc,
      terms,
      score: best.score + (doc.topic && best.i < 2 ? 50 : 0),
      snippet: snippet || "",
      field: best.i,
      alternate: doc.fields[best.i].alternate,
    });
  }
  return matches.sort((a, b) => b.score - a.score);
}

function setupDesignSearch(root, tr, icon, open) {
  const index = designSearchIndex(tr(0, 1));
  const label = tr("Tìm trong System Design", "Search System Design");
  root.innerHTML = `<div class="search-field">${icon("search")}
    <input id="keyword" type="search" role="combobox" aria-label="${label}" aria-controls="hits" aria-autocomplete="list" aria-expanded="false" autocomplete="off" maxlength="160" placeholder="${tr("Tìm từ khóa…", "Search…")}">
    <kbd>/</kbd><button id="clearQuery" hidden aria-label="${tr("Xóa từ khóa", "Clear search")}">${icon("close")}</button></div>
    <div class="search-popover" hidden><div role="status"></div><div id="hits" role="listbox" aria-label="${label}"></div></div>`;
  const input = root.querySelector("input"),
    popup = root.querySelector(".search-popover"),
    list = root.querySelector("#hits"),
    clear = root.querySelector("button");
  let results = [],
    active = -1;
  function hide() {
    popup.hidden = true;
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
    active = -1;
  }
  function select(i) {
    if (!results.length) return;
    list.children[active]?.setAttribute("aria-selected", "false");
    active = (i + results.length) % results.length;
    const row = list.children[active];
    row.setAttribute("aria-selected", "true");
    input.setAttribute("aria-activedescendant", row.id);
    if (row.offsetTop < list.scrollTop || row.offsetTop + row.offsetHeight > list.scrollTop + list.clientHeight)
      list.scrollTop = row.offsetTop;
  }
  function choose(i) {
    const hit = results[i];
    if (!hit) return;
    hide();
    input.blur();
    open(hit);
  }
  function marked(parent, tag, text, terms, clip = false) {
    const line = document.createElement(tag);
    const normalized = foldDesignText(text);
    const regex = new RegExp(
      terms
        .slice()
        .sort((a, b) => b.length - a.length)
        .join("|"),
      "gu",
    );
    const first = normalized.search(regex);
    let start = clip && first > 34 ? first - 22 : 0;
    if (start) line.append("…");
    regex.lastIndex = start;
    for (const match of normalized.matchAll(regex)) {
      const mark = document.createElement("mark");
      mark.textContent = text.slice(match.index, match.index + match[0].length);
      line.append(text.slice(start, match.index), mark);
      start = match.index + match[0].length;
    }
    line.append(text.slice(start));
    parent.append(line);
  }
  function refresh() {
    clear.hidden = !input.value;
    root.querySelector("kbd").hidden = !clear.hidden;
    if (!input.value.trim()) {
      results = [];
      list.replaceChildren();
      return hide();
    }
    results = findDesignMatches(index, input.value);
    list.replaceChildren();
    active = -1;
    input.removeAttribute("aria-activedescendant");
    results.forEach(({ id, title, snippet, terms, shortener }, i) => {
      const row = document.createElement("div");
      row.id = "hit-" + i;
      row.setAttribute("role", "option");
      const stage = id
        ? String(id).padStart(2, "0") + " · " + tr(...systemDesignCourse[id - 1].title)
        : shortener
          ? tr("Bài tập", "Exercise")
          : tr("Phỏng vấn thử", "Mock interview");
      const head = document.createElement("div");
      marked(head, "b", title, terms);
      const meta = document.createElement("small");
      meta.textContent = stage;
      head.append(meta);
      row.append(head);
      marked(row, "span", snippet, terms, true);
      row.onclick = () => choose(i);
      list.append(row);
    });
    popup.querySelector('[role="status"]').textContent = results.length
      ? results.length + tr(" kết quả", " results")
      : tr(
          "Không tìm thấy. Thử từ khóa khác bằng tiếng Việt hoặc tiếng Anh.",
          "No matches. Try another term in English or Vietnamese.",
        );
    popup.hidden = false;
    input.setAttribute("aria-expanded", "true");
    list.scrollTop = 0;
    select(0);
  }
  input.oninput = refresh;
  input.onfocus = () => {
    if (root.getBoundingClientRect().bottom > window.innerHeight * 0.55)
      root.scrollIntoView({ block: "start" });
    refresh();
  };
  input.onclick = () => {
    if (popup.hidden) refresh();
  };
  input.onkeydown = (e) => {
    if (e.isComposing) return;
    if (e.key === "Escape") {
      e.preventDefault();
      hide();
      input.blur();
    }
    if (e.key === "Enter") {
      e.preventDefault();
      choose(active);
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      select(active + (e.key === "ArrowDown" ? 1 : -1));
    }
  };
  clear.onclick = () => {
    input.value = "";
    refresh();
    input.focus();
  };
  root.onfocusout = (e) => {
    if (!root.contains(e.relatedTarget)) hide();
  };
  list.onmousedown = (e) => e.preventDefault();
  document.onkeydown = (e) => {
    if (
      e.key === "/" &&
      !e.ctrlKey &&
      !e.metaKey &&
      !e.altKey &&
      !document.querySelector("dialog[open]") &&
      !e.target.closest("input,textarea,select,[contenteditable]")
    ) {
      e.preventDefault();
      input.focus();
      input.select();
      root.scrollIntoView({ block: "start" });
    }
  };
}
