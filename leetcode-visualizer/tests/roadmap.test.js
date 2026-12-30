const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { SUPPORTED } = require("../problems");

const source = fs.readFileSync(require.resolve("../public/roadmap.js"), "utf8");

function home(storage = new Map()) {
  const app = { dataset: {page: "path"} };
  const root = {
    parentElement: app,
    addEventListener(type, handler) { this[type] = handler; },
    querySelector() { return null; },
    setAttribute() {}, removeAttribute() {},
  };
  const link = id => ({id, setAttribute() {}, removeAttribute() {}});
  const choices = ["beginner","advanced"].map(value=>({value,name:"study-profile"}));
  const fields = {".profile-choices":link("choices"),"#profileCaption":{}, "#advancedEntry":{},
    ".profile-learn":{}, ".profile-status":{}};
  const studyProfile = {
    querySelector: selector => fields[selector], querySelectorAll: () => choices,
    addEventListener(type, handler) { this[type] = handler; },
  };
  const elements = { studyProfile, learningPath: root, learnHeader: {addEventListener() {}},
    pathNav: link("pathNav"), libraryNav: link("libraryNav"), arrInput: {} };
  const context = {
    window: { addEventListener() {} }, lang: "vi", liveMode: false,
    renderApproach() {}, renderComplexity() {}, location: { hash: "#path" },
    $: id => elements[id], pick: obj => obj.vi, escapeHtml: str => str,
    localStorage: {getItem: key => storage.get(key), setItem: (k,v) => storage.set(k,v)},
  };
  vm.runInNewContext(source + "\nthis.levels = learningLevels;", context);
  const api = context.window.roadmap;
  api.setCatalog([{problems: [{id:1, title:{en:"Two Sum"}}]}]);
  const click = dataset => root.click({target:{closest: () => ({dataset})}});
  return {app, api, root, context, click, elements};
}

test("Five levels offer distinct illustrated topics with runnable lessons", () => {
  const {root, click, context} = home();
  const topics = context.levels.flatMap(l => l.topics);
  assert.equal(context.levels.length, 5);
  assert.equal(new Set(topics.map(([name]) => name)).size, 17);
  const ids = topics.flatMap(([,ids]) => ids);
  assert.equal(ids.length, 85);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.equal(typeof SUPPORTED[id]?.builder, "function", "#" + id);
  for (const [i,level] of context.levels.entries()) {
    click({level: String(i)});
    assert.equal(root.innerHTML.match(/class="path-drawing"/g).length, level.topics.length);
    for (const [name] of level.topics) assert.ok(root.innerHTML.includes('aria-label="' + name + '" value="0" max="5"'));
  }
});

test("Visited lessons resume separately from completed ones, including after reload", async () => {
  const storage = new Map();
  const first = home(storage);
  assert.match(first.root.innerHTML, /Bắt đầu học.*#1 Two Sum/s);
  first.app.dataset.page = "lesson";
  first.api.record({id:1, inputText:"[5,4]", params:{target:9}}, "debug", 2, 7);
  const {api, context, root, elements} = home(storage);
  assert.match(root.innerHTML, /0\/85 hoàn thành/);
  assert.match(root.innerHTML, /Học tiếp.*#1 Two Sum/s);
  context.location.hash = "#study-1";
  context.loadProblem = async () => true;
  elements.problemId = {};
  const field = {dataset:{param:"target"}};
  elements.extraParams = {querySelectorAll: () => [field]};
  elements.vizPanel = {classList:{contains: () => false}};
  let restored;
  context.runViz = () => { restored = api.restore(1); };
  await api.route();
  assert.equal(elements.arrInput.value, "[5,4]");
  assert.equal(field.value, 9);
  assert.equal(restored.index, 7);
  assert.equal(restored.mode, "debug");
  assert.equal(api.restore(1), null);
});

test("Marking and unmarking updates recommendations, including topic and path boundaries", () => {
  const storage = new Map();
  const {click, root, api, context} = home(storage);
  click({complete:"1"});
  assert.match(root.innerHTML, /1\/85 hoàn thành/);
  assert.match(root.innerHTML, /class="path-start">\s*<button data-study="26"/);
  assert.match(home(storage).root.innerHTML, /aria-label="Array" value="1"/);
  click({complete:"1"});
  assert.match(root.innerHTML, /0\/85 hoàn thành/);
  click({complete:"42"});
  assert.match(api.lessonControls(42), /data-study="643"/);
  for (const id of context.levels.flatMap(l => l.topics.flatMap(t => t[1]))) {
    if (id !== 42) click({complete:String(id)});
  }
  assert.match(root.innerHTML, /85\/85 hoàn thành/);
  assert.match(root.innerHTML, /Ôn lại/);
  assert.doesNotMatch(api.lessonControls(743), /data-study/);
});

test("profile remembers the advanced entry mode separately from lesson progress", () => {
  const storage = new Map();
  const {api, elements, click} = home(storage);
  const profile = elements.studyProfile;
  const [beginner,advanced] = profile.querySelectorAll("input");
  const select = profile.querySelector("#advancedEntry");
  assert.equal(api.defaultMode, "learn");
  assert.ok(beginner.checked && select.hidden);
  click({complete:"1"});
  profile.change({target:advanced});
  assert.equal(api.defaultMode, "debug");
  assert.ok(advanced.checked && !select.hidden);
  select.value = "practice";
  profile.change({target:select});
  assert.equal(home(storage).api.defaultMode, "practice");
  profile.change({target:beginner});
  const next = home(storage);
  assert.equal(next.api.defaultMode, "learn");
  assert.match(next.root.innerHTML, /1\/85 hoàn thành/);
  next.elements.studyProfile.change({target:advanced});
  assert.equal(next.api.defaultMode, "practice");
  next.context.lang = "en";
  next.api.languageChanged();
  assert.equal(next.elements.studyProfile.querySelector("#profileCaption").textContent, "Open lessons in");
});

test("invalid preferences fall back to Learn and storage errors keep selection usable", () => {
  for (const bad of ["{", "null", '{"profile":"unknown","entry":"practice"}']) {
    const storage = new Map([["lc.studyProfile.v1",bad]]);
    const {api,elements} = home(storage);
    assert.equal(api.defaultMode,"learn");
    storage.set = () => { throw new Error("Storage disabled"); };
    const profile = elements.studyProfile;
    profile.change({target:profile.querySelectorAll("input")[1]});
    assert.equal(api.defaultMode,"debug");
    assert.match(profile.querySelector(".profile-status").textContent,/phiên này/);
  }
});
