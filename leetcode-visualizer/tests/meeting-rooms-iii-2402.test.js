const test = require('node:test');
const assert = require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm'), {spawnSync}=require('node:child_process');
const { SUPPORTED } = require('../problems');

const problem = SUPPORTED[2402];
const solve = (n, meetings) => problem.builder(meetings, { n });

function oracle(n, meetings) {
  const availableAt = Array(n).fill(0);
  const counts = Array(n).fill(0);
  const assignments = [];
  for (const [start, end] of [...meetings].sort((a, b) => a[0] - b[0])) {
    let room = -1;
    for (let id = 0; id < n; id++) {
      if (availableAt[id] <= start) { room = id; break; }
    }
    if (room === -1) {
      room = 0;
      for (let id = 1; id < n; id++) {
        if (availableAt[id] < availableAt[room]) room = id;
      }
    }
    const actualStart = Math.max(start, availableAt[room]);
    const finish = actualStart + end - start;
    availableAt[room] = finish;
    counts[room]++;
    assignments.push({ start, end, room, actualStart, finish });
  }
  let answer = 0;
  for (let id = 1; id < n; id++) if (counts[id] > counts[answer]) answer = id;
  return { answer, assignments, counts };
}

test('2402 is registered under Heap with sorting and simulation', () => {
  assert.equal(problem.id, 2402);
  assert.equal(problem.slug, 'meeting-rooms-iii');
  assert.equal(problem.category.key, 'heap');
  assert.ok(problem.tags.some((tag) => tag.key === 'sorting'));
  assert.ok(problem.tags.some((tag) => tag.key === 'simulation'));
});

test('2402 matches published examples, half-open reuse, delay, and tie-breaks', () => {
  const first = solve(2, [[0, 10], [1, 5], [2, 7], [3, 4]]);
  assert.equal(first.answer, 0);
  assert.deepEqual(first.assignments.map(({ room, actualStart, finish }) => [room, actualStart, finish]),
    [[0, 0, 10], [1, 1, 5], [1, 5, 10], [0, 10, 11]]);
  assert.equal(solve(3, [[1, 20], [2, 10], [3, 5], [4, 9], [6, 8]]).answer, 1);
  assert.equal(solve(2, '0,2;1,2;2,3').assignments[2].room, 0);
  assert.equal(solve(2, [[0, 5], [1, 5], [2, 3]]).assignments[2].room, 0);
  assert.equal(solve(1, [[0, 2], [1, 3]]).assignments[1].finish, 4);
  assert.equal(solve(2, '[[0,10],[1,5],[2,7],[3,4]]').answer, 0);
});

test('2402 agrees with an independent room-scan oracle on unsorted random cases', () => {
  let seed = 2402;
  const rand = (max) => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed % max;
  };
  for (let trial = 0; trial < 180; trial++) {
    const n = 1 + rand(5);
    const count = 1 + rand(12);
    const starts = Array.from({ length: count }, (_, index) => index * 2 + rand(2));
    const meetings = starts.map((start) => [start, start + 1 + rand(8)]);
    meetings.sort(() => rand(3) - 1);
    const expected = oracle(n, meetings);
    const actual = solve(n, meetings);
    assert.equal(actual.answer, expected.answer, `n=${n}, meetings=${JSON.stringify(meetings)}`);
    assert.deepEqual(actual.assignments.map(({ originalStart, originalEnd, room, actualStart, finish }) =>
      ({ start: originalStart, end: originalEnd, room, actualStart, finish })), expected.assignments);
  }
});

test('2402 trace distinguishes original and actual time and preserves heap states', () => {
  const run = solve(2, [[3, 4], [0, 10], [10, 11], [2, 7], [1, 5]]);
  assert.ok(run.steps.some((step) => step.meetingRooms2402View.phase === 'delay'));
  assert.ok(run.steps.some((step) => step.meetingRooms2402View.phase === 'release'));
  for (const step of run.steps) {
    assert.equal(step.codeLines.length, 1);
    assert.ok(step.codeLines[0] >= 4 && step.codeLines[0] <= problem.code.length);
    const view = step.meetingRooms2402View;
    assert.ok(view);
    if (view.phase === 'delay' && view.finish !== null) {
      assert.ok(view.actualStart > view.meeting.start);
      assert.equal(view.finish - view.actualStart, view.meeting.end - view.meeting.start);
    }
    if (view.phase === 'schedule' || view.phase === 'count') assert.equal(view.freeCount + view.busyCount, run.n);
  }
  const final = run.steps.at(-1);
  assert.equal(final.final, true);
  assert.equal(final.meetingRooms2402View.answer, run.answer);
  assert.equal(final.meetingRooms2402View.assignmentCount, run.original.length);
});

test('2402 validates rooms, meeting shape, bounds, and unique starts', () => {
  assert.throws(() => solve(0, [[0, 1]]));
  assert.throws(() => solve(101, [[0, 1]]));
  assert.throws(() => solve(2, []));
  assert.throws(() => solve(2, [[0, 1, 2]]));
  assert.throws(() => solve(2, [[1, 1]]));
  assert.throws(() => solve(2, [[-1, 1]]));
  assert.throws(() => solve(2, [[0, 500001]]));
  assert.throws(() => solve(2, [[0, 1], [0, 2]]));
  assert.throws(() => solve(2, '0,1;bad,2'));
});

test('2402 visual limits are explicit; live code accepts full bounds and 64-bit finish times', () => {
  const meetings=Array.from({length:100000},(_,start)=>[start,500000]);
  assert.throws(()=>solve(1,meetings),/2402/);
  assert.deepEqual(problem.liveArgs('0,2;1,3',{n:1}),[1,[[0,2],[1,3]]]);
  const args=problem.liveArgs(meetings,{n:1});
  const code=problem.code.join('\n').replace('        return best','        return [best, count, finish]');
  const result=spawnSync('python3',['-c',"import sys,json\np=json.load(sys.stdin)\nns={}\nexec(p['code'],ns)\nprint(json.dumps(ns['Solution']().mostBooked(*p['args'])))"],{input:JSON.stringify({code,args}),encoding:'utf8',maxBuffer:4e6});
  assert.equal(result.status,0,result.stderr);assert.deepEqual(JSON.parse(result.stdout),[0,[100000],45000050000]);
  assert.equal(solve(100,[[0,1]]).answer,0);
});
test('2402 all source events and post-statement locals match CPython, including release and winner loops',()=>{
 const cases=[[2,[[0,10],[1,5],[2,7],[3,4]]],[2,[[3,4],[0,2],[1,2],[2,3]]],[3,[[1,20],[2,10],[3,5],[4,9],[6,8]]],[1,[[0,1]]]];
 const payload=cases.map(([n,meetings])=>({code:problem.code.join('\n'),method:'mostBooked',args:[n,meetings]}));
 const python=['/opt/homebrew/bin/python3','python3'].find(c=>spawnSync(c,['-c','import sys;assert sys.version_info>=(3,10)']).status===0);
 const source="import json,sys,runpy\nf=runpy.run_path('problems/picture-trace.py')['picture_trace']\nprint(json.dumps([json.loads(f(p)) for p in json.load(sys.stdin)]))",r=spawnSync(python,['-c',source],{input:JSON.stringify(payload),encoding:'utf8',cwd:require('node:path').resolve(__dirname,'..'),maxBuffer:6e6});assert.equal(r.status,0,r.stderr);
 JSON.parse(r.stdout).forEach((ref,i)=>{const run=solve(...cases[i]);assert.equal(run.answer,ref.answer);assert.equal(run.steps.length,ref.events.length);run.steps.forEach((s,j)=>assert.deepEqual({line:s.codeLines[0],branch:s.meetingRooms2402View.condition,locals:Object.fromEntries(s.vars.map(v=>[v.name,v.value]))},{line:ref.events[j].line,branch:ref.events[j].branch,locals:ref.events[j].locals}));});
});
test('2402 drawings commit schedules and counts on separate real statements, clearing stale meeting locals',()=>{
 const run=solve(2,[[0,10],[1,5],[2,7],[3,4],[11,12]]);let previous=null;
 for(const s of run.steps){const v=s.meetingRooms2402View;if(v.line===11&&v.condition){assert.equal(v.room,null);assert.equal(v.actualStart,null);assert.equal(v.finish,null);}
 if(previous){assert.equal(v.assignmentCount-previous.assignmentCount,v.line===23?1:0);if(v.counts&&previous.counts){const changes=v.counts.map((c,i)=>c-previous.counts[i]);assert.equal(changes.reduce((a,b)=>a+b,0),v.line===24?1:0);}}
 if(v.line===21){assert.equal(v.finish,null);assert.ok(v.actualStart>v.meeting.start);}if(v.line===22)assert.equal(v.finish-v.actualStart,v.duration);previous=v;}
 assert.ok(run.steps.some(s=>s.codeLines[0]===13&&s.meetingRooms2402View.condition===false));assert.ok(run.steps.some(s=>s.codeLines[0]===14));
});
test('2402 bilingual pictures render every source line and preserve rewind snapshots',()=>{
 const host={innerHTML:'',querySelectorAll:()=>[]},ctx={lang:'vi',$:()=>host,steps:[],stepIndex:0,escapeHtml:x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;')};vm.createContext(ctx);vm.runInContext(fs.readFileSync(require.resolve('../public/renderer-meeting-rooms-2402.js'),'utf8'),ctx);
 for(const [n,input]of [[2,[[0,10],[1,5],[2,7],[3,4]]],[100,[[0,1]]],[1,[[0,500000],[1,2]]]]){const r=solve(n,input),saved=JSON.stringify(r);ctx.steps=r.steps;for(const lang of ['vi','en']){ctx.lang=lang;r.steps.forEach((s,j)=>{ctx.stepIndex=j;ctx.renderMeetingRooms2402Pictures(s);assert.doesNotMatch(host.innerHTML,/undefined|NaN|Infinity|object Object/);assert.match(host.innerHTML,new RegExp(`data-source-line="${s.codeLines[0]}"`));assert.match(host.innerHTML,/<svg role="img"/);if(s.final)assert.match(host.innerHTML,/mr-count best/);});}assert.equal(JSON.stringify(r),saved);}
});
test('2402 loads its picture renderer before legacy handling and enables both code themes',()=>{
 const html=fs.readFileSync(require.resolve('../public/index.html'),'utf8'),script=fs.readFileSync(require.resolve('../public/script.js'),'utf8');
 for(const asset of ['meeting-rooms-2402.css','renderer-meeting-rooms-2402.js','trie-picture-ui.css','trie-picture-ui.js','requested-picture-lessons.css'])assert.match(html,new RegExp(asset.replaceAll('.','\\.')+'[^>]+data-problem-ids="[^"]*\\b2402\\b'));
 assert.ok(script.indexOf('renderMeetingRooms2402Pictures')<script.indexOf('renderMeetingRooms2402View(step)'));assert.equal(problem.debugMode,'line-by-line');assert.equal(typeof problem.liveArgs,'function');
});
