'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const fs = require('node:fs'), vm = require('node:vm'), {spawnSync} = require('node:child_process');
const p = require('../problems').SUPPORTED[4053];
const python=(process.env.PYTHON?[process.env.PYTHON]:['/opt/homebrew/bin/python3','python3']).find(c=>spawnSync(c,['-c','import sys;assert sys.version_info >= (3,10)']).status===0);
const palindrome = n => n > 0 && String(n) === [...String(n)].reverse().join('');
const cases = [[[10,12,14,16],9],[[9,10,11,10],2],[[125],2],[[1,2,3,4,5,6],0],[[1000000000],50000001],[[888888888,88888],0],[[99,99,99,99,999,999],0],[[9998,10000],1001]];

// Enumerate every positive palindrome of up to 10 digits, independently of
// the lesson's bounded prefix choices. A larger palindrome cannot be closest
// to any permitted input (which is at most 10^9).
const all = [[],[]];
for (let prefix = 1; prefix <= 99999; prefix++) {
  const s = String(prefix), reverse = [...s].reverse().join('');
  for (const n of [Number(s + reverse.slice(1)),Number(s + reverse)]) all[n % 2].push(n);
}
all.forEach(list => list.sort((a,b) => a-b));
function oracle(value) {
  const list = all[value % 2]; let low = 0, high = list.length;
  while (low < high) { const mid = (low + high) >> 1; if (list[mid] < value) low = mid + 1; else high = mid; }
  return Math.min(...list.slice(Math.max(0,low-1),low+1).map(n => Math.abs(n-value)/2));
}

test('4053 source matches exhaustive palindrome neighbors and direct ±2 searches', () => {
  const values = Array.from({length:5000},(_,i) => i+1);
  let seed = 4053; const random = () => { seed = (Math.imul(seed,1664525) + 1013904223) >>> 0; return seed; };
  for (let i = 0; i < 1000; i++) values.push(1 + random() % 1000000000);
  for (let power = 10; power <= 1e9; power *= 10) values.push(power-1,power,Math.min(1e9,power+1));
  const script = 'import json,sys\nsource,values=json.load(sys.stdin)\nexec(source)\ns=Solution()\nprint(json.dumps([s.run([v]) for v in values]))';
  const result = spawnSync(python,['-c',script],{input:JSON.stringify([p.code.join('\n'),values]),encoding:'utf8',maxBuffer:2e6});
  assert.equal(result.status,0,result.stderr);
  const answers = JSON.parse(result.stdout);
  values.forEach((value,i) => {
    assert.equal(answers[i],oracle(value),String(value));
    if (value <= 5000) { let moves = 0; while (!palindrome(value-2*moves) && !palindrome(value+2*moves)) moves++; assert.equal(answers[i],moves,String(value)); }
  });
  console.log(`Verified ${values.length} independent palindrome optima`);
});

test('4053 executed lines reveal candidates, selection and totals only when committed', () => {
  for (const [nums,expected] of cases) {
    const run = p.builder(JSON.stringify([nums]));
    assert.equal(run.answer,expected,JSON.stringify(nums));
    let done = [], selected = null;
    for (const step of run.steps) {
      const v = step.catalogLessonView, a = v.palindromic4053, x = v.locals;
      assert.equal(v.source,p.code[v.line-1]); assert.equal(v.trace.truncated,false);
      if (v.line === 4 && v.branch === true) { selected = null; assert.deepEqual(a.candidates,[]); assert.equal(a.generation,null); }
      for (const n of a.candidates) { assert.ok(palindrome(n),String(n)); assert.equal(n % 2,nums[a.index] % 2); }
      if (v.line === 17) { assert.equal(a.generation.palindrome,x.palindrome); assert.equal(a.generation.added,false); }
      if (v.line === 18) { assert.equal(a.generation.added,true); assert.ok(a.candidates.includes(x.palindrome)); }
      if (v.line === 19) { selected = a.selected; assert.equal(selected.cost,oracle(selected.value)); assert.equal(Math.abs(selected.target-selected.value)/2,selected.cost); }
      assert.deepEqual(a.selected,selected);
      if (v.line === 20) done = [...done,{...selected}];
      assert.deepEqual(a.done,done); assert.equal(done.reduce((sum,n) => sum+n.cost,0),x.answer);
      assert.equal(v.result !== null,v.final);
      if (v.final) { assert.equal(a.done.length,nums.length); assert.deepEqual(a.done.map(n => n.value),nums); assert.equal(x.answer,run.answer); }
    }
    assert.ok(Buffer.byteLength(JSON.stringify(run)) < 4.3e6,JSON.stringify(nums));
  }
});

test('4053 bilingual pictures preserve rewind, bound long paths and avoid a duplicate code pane', () => {
  const ctx = vm.createContext({}); vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-palindromic-4053.js'),'utf8'),ctx);
  for (const [nums] of cases) {
    const run = p.builder(JSON.stringify([nums])), saved = JSON.stringify(run);
    for (const step of run.steps) for (const language of ['vi','en']) {
      const v = step.catalogLessonView, html = ctx.renderPalindromic4053(v,language);
      assert.match(html,/data-guided-id="4053"/);
      assert.doesNotMatch(html,/NaN|undefined|\[object Object\]|iv-source|iv-debug|data-code-line|<pre/);
      assert.equal(html.includes('data-pal-result='),v.final);
      assert.equal((html.match(/data-pal-index=/g)||[]).length,nums.length);
      assert.ok(html.length < 25000);
      assert.equal(ctx.renderPalindromic4053(v,language),html);
      if (v.line === 19) assert.match(html,/class="pending"/);
      if (v.line === 4 && v.branch === true) assert.doesNotMatch(html,/data-pal-candidate=/);
    }
    const first = ctx.renderPalindromic4053(run.steps[0].catalogLessonView,'vi');
    ctx.renderPalindromic4053(run.steps.at(-1).catalogLessonView,'vi');
    assert.equal(ctx.renderPalindromic4053(run.steps[0].catalogLessonView,'vi'),first); assert.equal(JSON.stringify(run),saved);
  }
});

test('4053 validates visual limits, runs without a native runtime and registers lazy assets', () => {
  for (const nums of [[],[0],[-1],[1.5],[1e9+1],[1,2,3,4,5,6,7],[1e9,1e9]]) assert.throws(() => p.builder(JSON.stringify([nums])),/4053|6/);
  assert.equal(p.__catalog.engine,'wasm'); assert.equal(p.__catalog.prelude,''); assert.equal(p.code2,undefined); assert.equal(p.debugMode,'line-by-line');
  const index = fs.readFileSync(require.resolve('../public/index.html'),'utf8');
  for (const asset of ['palindromic-4053.css','renderer-palindromic-4053.js','illustrated-lessons.css','renderer-illustrated-lessons.js','guided-scenes.css','renderer-guided-scenes.js','catalog-lessons.css','renderer-catalog-lessons.js']) {
    const tag = index.match(new RegExp('<(?:script|link)\\b[^>]*(?:src|href)="' + asset.replaceAll('.','\\.') + '[^>]*>'))?.[0];
    assert.ok(tag,asset); assert.ok(tag.match(/data-problem-ids="([^"]+)"/)[1].split(/\s+/).includes('4053'),asset);
  }
  assert.ok(index.indexOf('src="renderer-palindromic-4053.js') < index.indexOf('src="renderer-illustrated-lessons.js'));
  const css = fs.readFileSync(require.resolve('../public/palindromic-4053.css'),'utf8');
  assert.match(css,/\[data-theme="light"\]/); assert.match(css,/@media\(max-width:600px\)/);
});

test('4053 each traced line and branch agrees with CPython',()=>{
 const inputs=[[[125]],[[10,12,14,16]],[[1000000000]]],payload=inputs.map(args=>({code:p.code.join('\n'),method:'run',stateClasses:['Solution'],args}));
 const r=spawnSync(python,['-c',"import json,sys,runpy\nf=runpy.run_path('problems/picture-trace.py')['picture_trace']\nprint(json.dumps([json.loads(f(p)) for p in json.load(sys.stdin)]))"],{input:JSON.stringify(payload),encoding:'utf8',cwd:require('node:path').resolve(__dirname,'..'),maxBuffer:16e6});assert.equal(r.status,0,r.stderr);
 JSON.parse(r.stdout).forEach((ref,i)=>{const run=p.builder(JSON.stringify(inputs[i]));assert.equal(run.answer,ref.answer);assert.equal(run.steps.length,ref.events.length);run.steps.forEach((s,j)=>{const v=s.catalogLessonView;assert.deepEqual({line:v.line,branch:v.branch,locals:v.locals},{line:ref.events[j].line,branch:ref.events[j].branch,locals:ref.events[j].locals});});});
});
test('4053 dedicated controls and final inspection render all values without revealing future costs',()=>{
 const host={innerHTML:'',querySelectorAll:()=>[]},ctx={lang:'vi',$:()=>host,steps:[],stepIndex:0,escapeHtml:x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;')};vm.createContext(ctx);vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-palindromic-4053.js'),'utf8'),ctx);
 for(const nums of [[10,12,14,16],[125],[1000000000]]){const run=p.builder(JSON.stringify([nums])),saved=JSON.stringify(run);ctx.steps=run.steps;for(const lang of ['vi','en']){ctx.lang=lang;run.steps.forEach((s,i)=>{ctx.stepIndex=i;ctx.renderPalindromic4053Pictures(s);assert.match(host.innerHTML,new RegExp(`data-source-line="${s.codeLines[0]}"`));assert.match(host.innerHTML,/data-pal-nav="line"/);assert.doesNotMatch(host.innerHTML,/undefined|NaN|Infinity|object Object/);});}const final=run.steps.at(-1).catalogLessonView;for(let i=0;i<nums.length;i++){const html=ctx.renderPalindromic4053(final,'vi',i),a=final.palindromic4053.done[i];assert.match(html,new RegExp(`aria-label="${a.value} → ${a.target}; ${a.cost}`));}assert.equal(JSON.stringify(run),saved);}
 const html=fs.readFileSync(require.resolve('../public/index.html'),'utf8'),script=fs.readFileSync(require.resolve('../public/script.js'),'utf8');for(const asset of ['trie-picture-ui.css','trie-picture-ui.js','requested-picture-lessons.css'])assert.match(html,new RegExp(asset.replaceAll('.','\\.')+'[^>]+data-problem-ids="[^"]*\\b4053\\b'));assert.ok(script.indexOf('renderPalindromic4053Pictures')<script.indexOf('renderCatalogLesson(step)'));
});
