'use strict';

const {runTrace} = require('./wasm-picture-trace');
const bi = (vi,en) => ({vi,en});

const code = `class Solution:
    def longestDupSubstring(self, s):
        n = len(s)
        base, mod = 26, 1_000_000_007
        values = [ord(ch) - ord('a') + 1 for ch in s]

        def search(length):
            power = pow(base, length, mod)
            current = 0
            for i in range(length):
                current = (current * base + values[i]) % mod
            seen = {current: [0]}

            for start in range(1, n - length + 1):
                out = values[start - 1] * power
                incoming = values[start + length - 1]
                current = (current * base - out + incoming) % mod
                for previous in seen.get(current, []):
                    first = s[previous:previous + length]
                    second = s[start:start + length]
                    if first == second:
                        return start
                seen.setdefault(current, []).append(start)
            return -1

        lo, hi = 1, n - 1
        best = ""
        while lo <= hi:
            length = (lo + hi) // 2
            found = search(length)
            if found != -1:
                best = s[found:found + length]
                lo = length + 1
            else:
                hi = length - 1
        return best`.split('\n');

function liveArgs(input) {
  if (typeof input !== 'string' || [...input].length > 64) {
    throw new RangeError('1044 · Tối đa 64 ký tự / Up to 64 characters.');
  }
  return [input];
}

function builder(input) {
  const args = liveArgs(input);
  const trace = runTrace({code:code.join('\n'),method:'longestDupSubstring',args,maxEvents:6000,failOnTruncate:true});
  const history = [];
  let windows = [], start = null, previous = null, hash = null, matched = null;
  let outgoing = null, incoming = null, partial = 0, best = null, trial = null;
  const steps = trace.events.map((record,index) => {
    const {line,scope,branch,locals} = record;
    const x = {...record.outer,...locals}, source = code[line-1].trim();
    const final = index === trace.events.length-1;
    let event = '';
    if (source.startsWith('length =')) {
      trial = {length:x.length,index,lo:x.lo,hi:x.hi};
      windows = [];
      start = previous = hash = matched = outgoing = incoming = null;
      partial = 0;
      event = 'length';
    } else if (source==='current = 0') {
      start = 0;
      hash = 0;
    } else if (source.startsWith('current = (current * base +')) {
      hash = x.current;
      partial = x.i+1;
    } else if (source.startsWith('seen =')) {
      windows.push({start:0,hash,index});
      event = 'window';
    } else if (source.startsWith('for start') && branch) {
      // During a slide, current still belongs to the old window until reassigned.
      previous = matched = outgoing = incoming = null;
    } else if (source.startsWith('out =')) {
      outgoing = x.start-1;
    } else if (source.startsWith('incoming =')) {
      incoming = x.start+x.length-1;
    } else if (source.startsWith('current = (current * base -')) {
      start = x.start;
      hash = x.current;
      windows.push({start,hash,index});
      event = 'window';
    } else if (source.startsWith('for previous') && branch) {
      previous = x.previous;
      matched = null;
    } else if (source==='if first == second:') {
      matched = branch;
      event = matched ? 'match' : 'collision';
    } else if (source.startsWith('seen.setdefault')) {
      previous = matched = null;
    } else if (source.startsWith('best = s[')) {
      best = {start,previous,length:x.length};
    } else if (source.startsWith('lo = length') || source.startsWith('hi = length')) {
      history.push({...trial,found:x.found!==-1,decision:index});
      event = 'decision';
    }
    const view = {
      s:input,lo:x.lo??null,hi:x.hi??null,trial,history:[...history],windows:[...windows],
      start,previous,matched,hash,partial,outgoing,incoming,best,event,final,
      answer:final ? trace.answer : null
    };
    return {
      arr:[],codeLines:[line],codeBlock:1,final,
      title:bi('Dòng '+line+' · '+scope,'Line '+line+' · '+scope),note:bi('',''),
      vars:Object.entries(x).map(([name,value])=>({name,value})),longestDupView:view
    };
  });
  return {original:input,answer:trace.answer,steps};
}

module.exports = {
  id:1044,difficulty:'hard',slug:'longest-duplicate-substring',
  category:{key:'binary-search',vi:'Tìm kiếm nhị phân',en:'Binary Search'},
  title:bi('Longest Duplicate Substring','Longest Duplicate Substring'),
  titleVi:bi('Chuỗi con lặp dài nhất','Longest Duplicate Substring'),
  statement:bi('Tìm chuỗi con dài nhất xuất hiện ít nhất hai lần. Hai lần có thể chồng lấn.',
    'Find the longest substring that occurs twice. Overlap is allowed.'),
  approach:[bi('Trượt cửa sổ dài L. Trùng hash → so ký tự. Trùng chuỗi → thử dài hơn.',
    'Slide a window of length L. Equal hashes → compare text. Match → try longer.')],
  complexity:{time:'O(n log n)',space:'O(n)',note:bi('Trung bình. Va chạm hash cần thêm phép so chuỗi.',
    'Expected time. Hash collisions require extra substring comparisons.')},
  defaultInput:'banana',inputKind:'string',inputLabel:bi('s · tối đa 64 ký tự','s · up to 64 characters'),
  allowEmptyInput:true,extraParams:[],debugMode:'line-by-line',code,builder,liveArgs
};
