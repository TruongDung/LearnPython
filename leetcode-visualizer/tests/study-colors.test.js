"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const source = name => fs.readFileSync(require.resolve("../public/"+name),"utf8");
const context = {window:{}};
vm.runInNewContext(source("study-colors.js"),context);
const colors = context.window.studyColors;

test("Learn, Debug and Practice share one bilingual five-state legend",()=>{
  const html = colors.legend(true);
  for (const key of ["Đang xét","Đã xác nhận đúng","Không hợp lệ","Đã lưu / đã duyệt","Kết quả tốt nhất"]) {
    assert.ok(html.includes(key));
  }
  const order = markup => [...markup.matchAll(/data-study-state="(\w+)"/g)].map(m=>m[1]);
  assert.deepEqual(order(html),["current","correct","invalid","visited","best"]);
  assert.deepEqual(order(colors.legend(false)),order(html));
  assert.equal(html.match(/<svg/g).length,5);
  const css = source("study-colors.css");
  for (const state of order(html)) {
    const [dark,light] = [...css.matchAll(new RegExp("--"+state+"-ink:(#[a-f0-9]+)", "g"))];
    assert.notEqual(dark[1],light[1]);
  }
});

test("Multiple state classes use the same precedence regardless of markup order",()=>{
  for (const [names,expected] of [
    ["is-visited is-current","current"], ["kept reader","correct"], ["candidate rejected","invalid"],
    ["p5-cell best confirmed","best"], ["p5-cell best endpoint mismatch","invalid"],
    ["cl-cell is-changed","visited"], ["graph-node hl","current"], ["lp-hit lp-written","correct"],
    ["cp741-memo-current","current"], ["s78-node-saved","visited"], ["ap-best","best"],
    ["nav-top",undefined], ["bar negative",undefined], ["isle-water",undefined], ["ffp-cell pixel p4",undefined],
  ]) {
    const list = names.split(" ");
    assert.equal(colors.classify(list),expected);
    assert.equal(colors.classify(list.reverse()),expected);
  }
});

test("State changes are reversible, explicit diagram colors and controls stay intact",()=>{
  const classes = names=>Object.assign(new Set(names), {contains:Set.prototype.has});
  const el = names=>({
    classList:classes(names),dataset:{},closest:()=>null,
    hasAttribute(k){return (k==="data-auto-state"?"autoState":"studyState") in this.dataset;},
  });
  const cell=el(["active"]), fixed=el(["active"]), control=el(["active"]);
  fixed.dataset.studyState="best";
  control.closest=()=>true;
  const root={querySelectorAll:()=>[cell,fixed,control]};
  colors.apply(root);
  assert.equal(cell.dataset.studyState,"current");
  assert.equal(fixed.dataset.studyState,"best");
  assert.equal(control.dataset.studyState,undefined);
  cell.classList=classes(["processed"]);
  colors.apply(root);
  assert.equal(cell.dataset.studyState,"visited");
  cell.classList.clear();
  colors.apply(root);
  assert.equal(cell.dataset.studyState,undefined);
});

test("A computed optimum is distinct from a correct negative answer",()=>{
  assert.equal(colors.answerState({title:{en:"Longest Increasing Subsequence"}},{},4),"best");
  assert.equal(colors.answerState({}, {vars:[{name:"best_length"}]},3),"best");
  assert.equal(colors.answerState({}, {},false),"correct");
  assert.equal(colors.answerState({id:322}, {},-1),"correct");
});

test("Range colors follow selection, rejection, confirmation and deselection",()=>{
  vm.runInNewContext(source("learn-diagrams.js"),context);
  const caption={dataset:{}}, box={dataset:{},querySelector:()=>caption,querySelectorAll:()=>tiles};
  const tiles=[0,1,2,3].map(i=>({dataset:{range:String(i)},closest:()=>box,
    setAttribute(name,value){this[name]=value;},getAttribute(name){return this[name];}}));
  const pick = i=>context.tryLearnRange(tiles[i],{id:5,first:"baba"},v=>v);
  pick(0);
  assert.equal(tiles[0].dataset.studyState,"current");
  pick(1);
  assert.equal(tiles[0].dataset.studyState,"invalid");
  pick(1);
  assert.equal(tiles[0].dataset.studyState,undefined);
  pick(3);
  assert.equal(caption.dataset.studyState,"correct");
  assert.equal(tiles[2].dataset.studyState,"correct");
});
