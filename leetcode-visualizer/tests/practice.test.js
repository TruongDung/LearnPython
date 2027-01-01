"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { SUPPORTED } = require("../problems");
const { prepareDesignLiveRun, prepareGenericLiveArgs } = require("../live-args");
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(require.resolve("../public/practice.js"), "utf8"),context);
const {practiceSpec,practiceCall,practiceMatches} = context;
const plain = value => JSON.parse(JSON.stringify(value));

function example(id,input,params,answer) {
  const problem = SUPPORTED[id];
  let call;
  if (problem.liveArgs) {
    call = {args:problem.liveArgs(input,params), harness:problem.__catalog?.harness, method:problem.__catalog?.method};
  } else {
    const design = prepareDesignLiveRun(problem,input,params,params.approach || 1);
    call = design ? {design,args:[]} : {args:prepareGenericLiveArgs(problem,input,params,params.approach || 1)};
  }
  return practiceSpec(problem,{input,params,trace:[{}]},call,answer);
}

test("Practice starts with only a signature and checks multiple valid outputs", () => {
  const spec = example(1,"2,7,11,15",{target:9},[1,0]);
  assert.equal(spec.starter, "class Solution:\n    def twoSum(self, nums, target):\n        pass");
  assert.equal(spec.cases.length,3);
  const {args} = practiceCall(spec,spec.cases[0]);
  assert.deepEqual(plain(args),[[2,7,11,15],9]);
  assert.ok(practiceMatches(1,args,[1,0],[0,1]));
  assert.ok(!practiceMatches(1,args,[1,0],[1,1]));
  assert.ok(!practiceMatches(1,args,[1,0],[1,2]));
  assert.ok(practiceMatches(5,["babad"],"bab","aba"));
  assert.ok(!practiceMatches(5,["babad"],"bab","bad"));
  assert.ok(practiceMatches(15,[],[[-1,0,1],[-1,-1,2]],[[2,-1,-1],[-1,1,0]]));
  assert.ok(!practiceMatches(3,["abc"],3,"3"));
  assert.ok(practiceMatches(688,[],0.25,0.25000001));
  assert.throws(()=>practiceCall(spec,{args:"{}"}),/JSON/);
});

test("practice inputs preserve grid, tree and design call conventions", () => {
  const grid = example(200,"10|01",{},2);
  assert.deepEqual(plain(practiceCall(grid,grid.cases[0]).args),[[["1","0"],["0","1"]]]);
  const tree = example(104,"3,9,20,null,null,15,7",{},3);
  assert.doesNotMatch(tree.cases[0].args,/__viz_type/);
  const converted = practiceCall(tree,{args:"[[9,null,7]]"});
  assert.equal(converted.args[0].__viz_type,"binary_tree");
  assert.deepEqual(plain(converted.args[0].values),[9,null,7]);
  const cache = example(146,"put 1 5 | get 1",{capacity:2},[null,5]);
  assert.match(cache.starter,/class LRUCache:/);
  assert.doesNotMatch(cache.starter,/self\./);
  assert.deepEqual(plain(practiceCall(cache,cache.cases[0]).design.operations),
    [{name:"put",args:[1,5]},{name:"get",args:[1]}]);
});

test("JavaScript uses the actual function and the catalog counter invocation", async () => {
  const spec = example(2620,"[10,3]",{},[10,11,12]);
  assert.match(spec.starter,/function createCounter\(n\)/);
  assert.doesNotMatch(spec.starter,/return/);
  const ctx = vm.createContext({self:{},setTimeout});
  vm.runInContext(fs.readFileSync(require.resolve("../public/practice-worker.js"),"utf8"),ctx);
  for (const sample of spec.cases) {
    const actual = await ctx.javascriptRun(SUPPORTED[2620].code.join("\n"),JSON.parse(sample.args),spec.harness);
    assert.deepEqual(plain(actual), JSON.parse(sample.expected));
  }
});

test("Practice selects the requested Python block and keeps solutions out of the starter", () => {
  for (const [id, approach] of [[300,5],[3408,2],[900,2],[192,2]]) {
    const problem = SUPPORTED[id];
    const params = Object.fromEntries((problem.extraParams || []).map(p => [p.key,p.default]));
    params.approach = approach;
    const input = problem.defaultInput;
    const build = problem["builder" + approach] || problem.builder;
    const {answer} = build(input,params);
    const spec = example(id,input,params,answer);
    const expected = id === 192 ? problem.code : problem["code" + approach];
    assert.equal(spec.source, expected.join("\n"));
    assert.match(spec.starter,/pass/);
    assert.doesNotMatch(spec.starter,/return |SortedList\(/);
  }
});

test("Practice reconstructs Excel operations, iterator calls and Master guesses", () => {
  const sheet = example(631, "Set(A1,3); Sum(B1,A1:A1); Get(B1)", {H:2,W:"B"},
    [{type:"sum",cell:"B1",value:3},{type:"get",cell:"B1",value:3}]);
  assert.deepEqual(JSON.parse(sheet.cases[0].expected),[null,3,3]);
  assert.deepEqual(plain(practiceCall(sheet,sheet.cases[0]).design.operations), [
    {name:"set",args:[1,"A",3]}, {name:"sum",args:[1,"B",["A1"]]}, {name:"get",args:[1,"B"]},
  ]);
  const rle = example(900,"2,7",{queries:"1,2"},[7,-1]);
  assert.deepEqual(plain(practiceCall(rle,rle.cases[0]).design.operations),
    [{name:"next",args:[1]}, {name:"next",args:[2]}]);
  const guess = example(843,"acckzz,ccbazz",{secret:"acckzz"},"acckzz");
  assert.deepEqual(JSON.parse(guess.cases[0].args),[["acckzz","ccbazz"],"acckzz"]);
  assert.equal(practiceCall(guess,guess.cases[0]).args[1].__viz_type,"master");
});

test("Practice uses the named standalone function with converted arguments", () => {
  const loyal = example(9014,"ann:A||ann:B",{},["ann"]);
  assert.equal(loyal.starter,"def loyal(day1, day2):\n    pass");
  assert.deepEqual(plain(practiceCall(loyal,loyal.cases[0]).design),
    {functionName:"loyal",args:[[["ann","A"]],[["ann","B"]]]});
});

test("Practice completes draft names and language-specific calls at the caret", () => {
  const suggest = (s, lang = "python", cursor = s.length) => context.practiceCompletions(s, cursor, lang);
  assert.equal(suggest("def f(nums):\n    return nu").items[0].name, "nums");
  assert.equal(suggest("seen = {}\nseen.").items[0].name, "get");
  assert.equal(suggest("seen = set()\nseen.ap"), null);
  assert.equal(suggest("seen = []\nseen.ap").items[0].name, "append");
  assert.equal(suggest("self.cache = {}\nself.ca").items[0].name, "cache");
  assert.equal(suggest("heapq.heappu").items[0].parens, true);
  assert.equal(suggest("from collections import de").items[0].parens, false);
  assert.equal(suggest("Math.fl", "javascript").items[0].name, "floor");
  assert.equal(suggest("sel", "sql").items[0].name, "SELECT");
  const call = suggest("lenx(nums)", "python", 2);
  assert.deepEqual([call.start, call.end, call.items[0].name, call.items[0].parens], [0, 4, "len", false]);
});

test("Practice ignores comments, strings and completed keywords", () => {
  for (const [s, lang] of [
    ["# ret","python"], ["'''ret","python"], ['"ret',"python"], ["return","python"],
    ["def ret","python"], ["/* ret","javascript"], ["// ret","javascript"], ["-- sel","sql"]
  ]) assert.equal(context.practiceCompletions(s, s.length, lang), null);
  const draft = "#\n# secret\nx = 'secret'\nse";
  const names = context.practiceCompletions(draft, draft.length, "python").items.map(item => item.name);
  assert.ok(names.includes("self") && !names.includes("secret"));
  assert.equal(context.practiceCompletions("",0,"python"), null);
  assert.ok(context.practiceCompletions("",0,"python",true).items.length);
});

test("Practice ABC preserves letter keys when Telex starts composing", () => {
  const raw = (code, key, options = {}) => context.practiceDirectLetter({code, key, cancelable:true, ...options});
  assert.equal(raw("KeyR", "Process", {isComposing:true}), "r");
  assert.equal(raw("KeyS", "á"), "s");
  assert.equal(raw("KeyD", "đ"), "d");
  assert.equal(raw("KeyO", "ô", {shiftKey:true}), "O");
  assert.equal(raw("KeyW", "Unidentified", {getModifierState: () => true}), "W");
  assert.equal(raw("KeyF", "Process", {shiftKey:true, getModifierState: () => true}), "f");
  assert.equal(raw("KeyQ", "a"), "a");
  assert.equal(raw("KeyA", "A"), "A");
});

test("Practice ABC leaves paste, shortcuts, punctuation and unknown keys to the browser", () => {
  const event = {code:"KeyV", key:"v", cancelable:true};
  for (const patch of [{metaKey:true}, {ctrlKey:true}, {altKey:true}, {defaultPrevented:true},
    {cancelable:false}, {code:"Digit9", key:"("}, {code:"", key:"Process"}, {key:"Dead"}]) {
    assert.equal(context.practiceDirectLetter({...event, ...patch}), "");
  }
});

test("Practice pairs parentheses, wraps selections and skips an existing closing parenthesis", () => {
  const pair = (text, start, end, key = "(", lang = "python") =>
    plain(context.practiceParentheses(text, start, end, key, lang));
  assert.deepEqual(pair("len", 3, 3), {insert: "()", cursor: 4});
  assert.deepEqual(pair("len()", 4, 4, ")"), {skip: true});
  assert.deepEqual(pair("f()", 2, 2), {insert: "()", cursor: 3});
  assert.deepEqual(pair("a + b", 0, 5), {insert: "(a + b)", cursor: 6});
  assert.equal(pair("# comment ", 10, 10), null);
  assert.equal(pair("'text", 5, 5), null);
  assert.equal(pair("/* ", 3, 3, "(", "javascript"), null);
  assert.equal(pair("-- ", 3, 3, "(", "sql"), null);
  assert.equal(pair("nums", 0, 0), null);
});

test("Practice guides follow nested blocks across blank lines and stop at dedents", () => {
  const rows = ["class Solution:", "    def f(self):", "        while x:", "            x -= 1",
    "", "", "            if x:", "                break", "", "        return x", ""];
  assert.deepEqual(plain(context.practiceIndentLevels(rows)), [0,1,2,3,3,3,3,4,2,2,0]);
});

test("Practice guides use complete tab stops without changing the source", () => {
  const rows = ["", "  \tx", "   x", "     \tx", "\t\t    ", "x"];
  const source = rows.join("\n");
  assert.deepEqual(plain(context.practiceIndentLevels(rows)), [0,1,0,2,3,0]);
  assert.equal(rows.join("\n"), source);
});

test("Practice expands deletion only to a tab stop in leading whitespace", () => {
  const range = (s, cursor, forward = false) => plain(context.practiceIndentRange(s, cursor, forward));
  assert.deepEqual(range("        x",8), [4,8]);
  assert.deepEqual(range("a\n      x",8), [6,8]);
  assert.deepEqual(range("\t    x",5), [1,5]);
  assert.deepEqual(range("        x",0,true), [0,4]);
  assert.deepEqual(range("    x",1,true), [1,4]);
  assert.equal(range("     x",5), null);
  assert.equal(range("x    ",5), null);
  assert.equal(range("x    ",1,true), null);
  assert.equal(range("  x",0,true), null);
  assert.equal(range("x\n    ",2), null);
});
