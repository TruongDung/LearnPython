"use strict";

// A short, ordered selection. Catalog tags also include advanced and cross-topic problems.
const learningLevels = [
  { vi:"Nền tảng", en:"Foundations", color:"green", topics:[
    ["Array", [1,26,88,283,121]],
    ["String", [344,14,28,58,151]],
    ["Hash Map", [217,242,383,205,49]],
  ]},
  { vi:"Kỹ thuật", en:"Techniques", color:"green", topics:[
    ["Two Pointers", [125,167,11,15,42]],
    ["Sliding Window", [643,3,209,567,76]],
    ["Prefix Sum", [1480,303,724,560,525]],
  ]},
  { vi:"Cấu trúc dữ liệu", en:"Data structures", color:"gold", topics:[
    ["Stack", [20,155,150,739,84]],
    ["Queue", [933,232,225,622,239]],
    ["Linked List", [206,876,21,141,19]],
  ]},
  { vi:"Tìm kiếm", en:"Search", color:"gold", topics:[
    ["Binary Search", [704,35,69,33,34]],
    ["Tree", [104,100,226,94,98]],
    ["BFS", [102,111,199,994,542]],
    ["DFS", [112,257,200,695,130]],
  ]},
  { vi:"Nâng cao", en:"Advanced", color:"red", topics:[
    ["Greedy", [455,860,55,45,134]],
    ["Backtracking", [78,46,17,39,22]],
    ["Dynamic Programming", [509,70,746,198,322]],
    ["Graph", [1971,733,133,207,743]],
  ]},
];

function pathChoice(ids, records) {
  const remaining = ids.filter(id => !records[id]?.done);
  const latest = remaining.reduce((best,id) =>
    (records[id]?.time || 0) > (records[best]?.time || 0) ? id : best, null);
  const id = latest || remaining[0] || ids[0];
  return {id, count:ids.length - remaining.length, complete:!remaining.length,
    resume:Boolean(latest), next:remaining.find(n => n !== id)};
}

function topicDrawing(name) {
  const line = d => `<path d="${d}" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"/>`;
  const text = (x,y,value) => `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="central">${value}</text>`;
  const box = (x,y,v,active=false,w=32) => `<g class="${active ? "hot" : ""}"><rect x="${x-w/2}" y="${y-15}" width="${w}" height="30" rx="7"/>${text(x,y,v)}</g>`;
  const row = (values,active=[],y=39) => values.map((v,i)=>box(110+(i-(values.length-1)/2)*39,y,v,active.includes(i))).join("");
  const arrow = (x,y) => line(`M${x} ${y}h24m-5-5 5 5-5 5`);
  const node = (x,y,n,hot=false)=>`<g class="${hot ? "hot" : ""}"><circle cx="${x}" cy="${y}" r="12"/>${text(x,y,n)}</g>`;
  let art;
  switch (name) {
    case "Array":
      art = row([2,7,11,15],[0,1],31) + [0,1,2,3].map(i=>text(51.5+39*i,61,i)).join("");
      break;
    case "String":
      art = row([..."hello"],[0,4],46)+line("M32 24V15H188V24m-5-5 5 5 5-5M27 19l5 5 5-5");
      break;
    case "Hash Map":
      art = box(74,21,"a",true,50)+arrow(98,21)+box(146,21,2,false,50)+box(74,57,"b",true,50)+arrow(98,57)+box(146,57,5,false,50);
      break;
    case "Two Pointers":
    case "Binary Search":
      art = row([1,3,5,7,9],name==="Two Pointers"?[0,4]:[2],30) +
        (name==="Two Pointers"?line("M32 66V51m-5 5 5-5 5 5M188 66V51m-5 5 5-5 5 5"):line("M110 66V51m-5 5 5-5 5 5"));
      break;
    case "Sliding Window":
      art=row([2,1,4,3,5],[1,2,3])+line("M55 58V17H165V58Z");
      break;
    case "Prefix Sum":
    case "Dynamic Programming":
      art=row(name==="Prefix Sum"?[1,3,6,10,15]:[1,1,2,3,5],[2,3,4],48)+line("M110 28Q140 -5 188 26m-8 1 8-1-3-7");
      break;
    case "Stack":
      art=line("M68 10V72H152V10")+[1,2,3].map((n,i)=>`<g class="${i===2?"hot":""}"><rect x="78" y="${50-21*i}" width="64" height="18" rx="4"/>${text(110,59-21*i,n)}</g>`).join("");
      break;
    case "Queue": art=arrow(20,39)+row([3,2,1],[2])+arrow(176,39);break;
    case "Linked List": art=box(38,39,1,true)+arrow(62,39)+box(110,39,2)+arrow(134,39)+box(182,39,3);break;
    case "Greedy": art=[5,3,1].map((n,i)=>node(63+47*i,39,n,!i)).join("")+line("M56 14l5 5 9-10");break;
    case "Graph": art=line("M43 39L102 16 175 38 119 63 43 39 175 38")+node(43,39,1,true)+node(102,16,2)+node(175,38,3,true)+node(119,63,4);break;
    default: {
      const hot = {Tree:[0],BFS:[0,1,2],DFS:[0,1,3],Backtracking:[0,2,4]}[name];
      art=line("M50 63L81 37 110 14 139 37 170 63")+
        [[110,14],[81,37],[139,37],[50,63],[170,63]].map(([x,y],i)=>node(x,y,i+1,hot.includes(i))).join("");
    }
  }
  return `<svg class="path-drawing" aria-hidden="true" viewBox="0 0 220 78">${art}</svg>`;
}

// The preferred entry mode is independent of progress and of one-off
// Learn / Debug / Practice switches inside an open exercise.
function createStudyProfile(root, tr) {
  const key = "lc.studyProfile.v1";
  let advanced = false, entry = "debug", saved = true;
  try {
    const preferences = JSON.parse(localStorage.getItem(key) || "{}");
    advanced = preferences?.profile === "advanced";
    if ((advanced || preferences?.profile === "beginner") && preferences.entry === "practice") entry = "practice";
  } catch { /* Use the beginner default if storage is unavailable. */ }

  const select = root.querySelector("#advancedEntry");
  const radios = root.querySelectorAll('input[name="study-profile"]');
  function render() {
    root.querySelector(".profile-choices").setAttribute("aria-label",tr("Hồ sơ học tập","Learning profile"));
    for (const radio of radios) radio.checked = radio.value === (advanced ? "advanced" : "beginner");
    root.querySelector("#profileCaption").textContent = tr("Mở bài bằng","Open lessons in");
    root.querySelector(".profile-learn").hidden = advanced;
    select.hidden = !advanced;
    select.value = entry;
    root.querySelector(".profile-status").textContent = saved ? "" :
      tr("Chỉ lưu trong phiên này.", "Applies only to this session.");
  }
  root.addEventListener("change", ({target}) => {
    if (target === select) entry = select.value === "practice" ? "practice" : "debug";
    else if (target.name === "study-profile") advanced = target.value === "advanced";
    else return;
    try {
      localStorage.setItem(key, JSON.stringify({profile:advanced ? "advanced" : "beginner", entry}));
      saved = true;
    } catch { saved = false; }
    render();
  });
  return { render, get mode() { return advanced ? entry : "learn"; } };
}

window.roadmap = (() => {
  const root = $("learningPath");
  const app = root.parentElement;
  const tr = (vi,en) => lang === "vi" ? vi : en;
  const profile = createStudyProfile($("studyProfile"), tr);
  const topics = learningLevels.flatMap((level,i)=>level.topics.map(([name,ids])=>({name,ids,level:i})));
  const ids = topics.flatMap(topic=>topic.ids);
  const topicOf = id => topics.find(t=>t.ids.includes(id));
  const key = "lc.learningPath.v1";
  const records = {};
  let stored = true;
  try {
    const saved = JSON.parse(localStorage.getItem(key) || "{}");
    for (const id of ids) {
      const item = saved?.[id];
      if (item && typeof item === "object") records[id] = item;
    }
  } catch { stored = false; }
  function save() {
    try { localStorage.setItem(key,JSON.stringify(records)); stored = true; }
    catch { stored = false; }
  }
  let selected = topicOf(pathChoice(ids,records).id).level;
  let expanded = null, pending = null, catalog, loading = false;
  const arrow = `<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14m-6-6 6 6-6 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`;
  const title = id => `#${id} ${escapeHtml(catalog?.get(id)?.title?.en || "")}`;
  const label = choice => choice.complete ? tr("Ôn lại","Review") : choice.resume ? tr("Tiếp tục","Continue") : tr("Bắt đầu","Start");
  const progress = (value,total,name) => `<progress aria-label="${name}" value="${value}" max="${total}"></progress>`;

  function card(topic,index) {
    const {name,ids} = topic;
    const choice = pathChoice(ids,records);
    const {id,count,resume,next,complete} = choice;
    const open = expanded === name;
    const heading = complete ? tr("Đã hoàn thành","Completed") : tr("Bài tiếp theo","Up next");
    return `<article class="path-card tone-${index}">
      <div class="path-title"><h3>${name}</h3><span>${complete?"✓ ":""}${count}/${ids.length}</span></div>
      ${progress(count,ids.length,name)}
      <div class="path-art">${topicDrawing(name)}</div>
      <div class="path-plan">
        <small>${resume ? tr("Đang học","In progress") : heading}</small>
        <strong>${title(id)}</strong>
        ${resume && next ? `<span>${heading} · ${title(next)}</span>` : ""}
      </div>
      <div class="path-actions">
        <button data-study="${id}">${label(choice)} ${arrow}</button>
        <button data-list="${name}" aria-expanded="${open}" aria-controls="path-list-${index}">${ids.length} ${tr("bài","problems")} <i></i></button>
      </div>
      <ol id="path-list-${index}" ${open ? "" : "hidden"}>
        ${ids.map(n=>`<li><button data-complete="${n}" aria-label="${tr("Hoàn thành","Complete")} #${n}" aria-pressed="${!!records[n]?.done}">${records[n]?.done ? "✓" : ""}</button>
          <button data-study="${n}" ${n===id&&!complete?'aria-current="step"':""}>${title(n)}</button></li>`).join("")}
      </ol>
    </article>`;
  }

  function draw() {
    if (app.dataset.page !== "path") return;
    if (!catalog) {
      root.textContent = tr("Đang tải lộ trình…","Loading learning path…");
      return;
    }
    const overall = pathChoice(ids,records);
    const active = learningLevels[selected];
    const name = tr("Lộ trình học thuật toán","Algorithm learning path");
    root.innerHTML = `<section class="path-hero">
      <div class="path-intro">
        <h2>${name}</h2>
        <p>5 ${tr("cấp độ","levels")} <b>·</b> ${topics.length} ${tr("chủ đề","topics")} <b>·</b> ${ids.length} ${tr("bài chọn lọc","curated problems")}</p>
        <div class="path-overall">${progress(overall.count,ids.length,name)}<span>${overall.count}/${ids.length} ${tr("hoàn thành","completed")}</span></div>
        <div class="path-start">
          <button data-study="${overall.id}">${overall.complete ? tr("Ôn lại","Review") : overall.resume ? tr("Học tiếp","Continue learning") : tr("Bắt đầu học","Start learning")} ${arrow}</button>
          <span>${title(overall.id)}</span>
        </div>
      </div>
    </section>
    <div class="path-levels" role="group" aria-label="${tr("Chọn cấp độ","Choose a level")}">
      ${learningLevels.map((level,i)=>{
        const done = level.topics.every(([,ids])=>ids.every(id=>records[id]?.done));
        return `<button data-level="${i}" class="${level.color}" aria-pressed="${selected===i}">
          <span><i>${done?"✓":""}</i>Level ${i+1}</span><strong>${pick(level)}</strong></button>`;
      }).join("")}
    </div>
    <div class="path-cards" data-count="${active.topics.length}">
      ${topics.filter(t=>t.level===selected).map(card).join("")}
    </div>
    <div class="path-note">${stored ? tr("Đánh dấu ✓ khi học xong. Tiến độ được lưu trên trình duyệt này.","Mark a problem ✓ when finished. Progress is saved in this browser.") : tr("Không lưu được tiến độ sau khi đóng trang.","Progress is available only until this page closes.")}</div>`;
  }


  function languageChanged() {
    profile.render();
    if ($("designNav")) $("designNav").href = tr("system-design.html?lang=vi", "system-design.html?lang=en");
    $("pathNav").textContent = tr("Lộ trình học","Learning path");
    $("libraryNav").textContent = tr("Kho bài tập","Problem library");
    draw();
  }

  function page(name) {
    app.dataset.page = name;
    for (const link of [$("pathNav"),$("libraryNav")]) {
      if (link.id === (name === "library" ? "libraryNav" : "pathNav")) link.setAttribute("aria-current","page");
      else link.removeAttribute("aria-current");
    }
  }

  function showLibrary() {
    if (app.dataset.page === "lesson") history.replaceState(null,"","#library");
    page("library");
  }

  function record(run,mode,position,index) {
    if (!topicOf(run.id) || app.dataset.page === "path") return;
    const old = records[run.id];
    if (old?.done) return;
    records[run.id] = {mode,defaultMode:run.defaultMode,position,index,params:run.params,input:run.inputText,time:Date.now()};
    save();
  }

  function restore(id) {
    if (pending?.id !== id) return null;
    const state = pending;
    pending = null;
    return state;
  }

  function lessonControls(id) {
    const topic = topicOf(id);
    if (!topic) return "";
    const done = Boolean(records[id]?.done);
    const offset = ids.indexOf(id) + 1;
    const next = [...ids.slice(offset), ...ids.slice(0,offset)].find(n => !records[n]?.done);
    return `<div class="path-lesson">
      <a href="#path">Level ${topic.level+1}  /  ${topic.name}</a>
      <button data-complete="${id}" aria-pressed="${done}">${done ? tr("✓ Đã hoàn thành","✓ Completed") : tr("Đánh dấu hoàn thành","Mark complete")}</button>
      ${done && next ? `<button data-study="${next}">${tr("Bài tiếp","Next")} #${next} ${arrow}</button>` : ""}
    </div>`;
  }

  function toggle(id) {
    const old = records[id];
    if (old?.done && !old.time) delete records[id];
    else records[id] = {...old, done:!old?.done};
    save();
    if (app.dataset.page === "path") {
      draw();
      root.querySelector(`[data-complete="${id}"]`)?.focus({preventScroll:true});
    } else {
      const controls = $("learnHeader").querySelector(".path-lesson");
      if (controls) controls.outerHTML = lessonControls(id);
      $("learnHeader").querySelector("[data-complete]")?.focus({preventScroll:true});
    }
  }

  async function study(id) {
    if (loading || !topicOf(id)) return;
    loading = true;
    selected = topicOf(id).level;
    const saved = records[id];
    const resume = saved && !saved.done && typeof saved.input === "string" &&
      ["learn","debug","practice"].includes(saved.mode) && Number.isInteger(saved.index) && saved.index >= 0;
    $("problemId").value = id;
    root.setAttribute("aria-busy","true");
    try {
      if (!await loadProblem() || location.hash !== `#study-${id}`) {
        if (location.hash === `#study-${id}`) showLibrary();
        return;
      }
      page("lesson");
      if (resume) {
        $("arrInput").value = saved.input;
        for (const field of $("extraParams").querySelectorAll("[data-param]")) {
          const value = saved.params?.[field.dataset.param];
          if (value != null) field.value = value;
        }
        renderComplexity();
        renderApproach();
        pending = {...saved,id};
      }
      await runViz();
      if ($("vizPanel").classList.contains("hidden")) $("problemPanel").scrollIntoView({block:"start"});
    } finally {
      loading = false;
      pending = null;
      root.removeAttribute("aria-busy");
      if (location.hash !== `#study-${id}`) route();
    }
  }

  function route() {
    $("studyDrawer")?.close();
    const match = location.hash.match(/^#study-(\d+)$/);
    if (match && topicOf(+match[1])) return study(+match[1]);
    stopPlay();
    if (location.hash === "#library") showLibrary();
    else {
      page("path");
      if (currentProblemId && topicOf(currentProblemId) && steps.length) selected = topicOf(currentProblemId).level;
      window.learnMode.close();
      hide("problemPanel");
      hide("vizPanel");
      steps = [];
      draw();
    }
    window.scrollTo(0,0);
  }

  function onAction(event) {
    const button = event.target.closest("button");
    if (!button || loading) return;
    const {study,complete,level,list} = button.dataset;
    if (study) location.hash = `study-${study}`;
    if (complete) toggle(+complete);
    if (level !== undefined || list) {
      if (level !== undefined) selected = Number(level);
      expanded = list && expanded !== list ? list : null;
      draw();
      root.querySelector(list ? `[data-list="${list}"]` : `[data-level="${level}"]`)?.focus({preventScroll:true});
    }
  }

  root.addEventListener("click",onAction);
  $("learnHeader").addEventListener("click",onAction);
  window.addEventListener("hashchange",route);
  languageChanged();
  return {
    route, languageChanged, showLibrary, lessonControls, record, restore,
    get defaultMode() { return profile.mode; },
    setCatalog(groups) {
      catalog = new Map();
      for (const group of groups) for (const p of group.problems) if (p.id) catalog.set(p.id,p);
      draw();
    },
    backToPath() {
      if (app.dataset.page !== "lesson") return false;
      location.hash = "path";
      return true;
    },
  };
})();

