'use strict';
const {runTrace} = require('./wasm-picture-trace');
const {sources} = require('./range-replay-sources');
const trade = require('./string')[3501], product = require('./counting-dp')[3525];
const bi = (vi, en) => ({vi, en}), clone = value => JSON.parse(JSON.stringify(value));
const specs = [
  [3410, 'Maximize Subarray Sum After Removing All Occurrences of One Element', 'maxSubarraySum', ['nums'], {nums:[-3,2,-2,-1,3,-2,3]}, 'hard', 'Xóa mọi x → ghép đoạn → tổng lớn nhất', 'Remove all x → reconnect → maximum sum', 'O(n log n)', 'O(n)'],
  [3477, 'Fruits Into Baskets II', 'numOfUnplacedFruits', ['fruits','baskets'], {fruits:[4,2,5],baskets:[3,5,4]}, 'easy', 'Thử giỏ từ trái → chọn giỏ đầu tiên đủ chỗ', 'Scan from the left → first available basket that fits', 'O(n²)', 'O(n)'],
  [3479, 'Fruits Into Baskets III', 'numOfUnplacedFruits', ['fruits','baskets'], {fruits:[4,2,5],baskets:[3,5,4]}, 'medium', 'Max cây con < quả → bỏ qua cả nhóm giỏ', 'Subtree maximum < fruit → skip the whole group', 'O(n log n)', 'O(n)'],
  [3480, 'Maximize Subarrays After Removing One Conflicting Pair', 'maxSubarrays', ['n','conflictingPairs'], {n:4,conflictingPairs:[[2,3],[1,4]]}, 'hard', 'Cận chặn lớn nhất và lớn nhì → lợi ích bỏ một cặp', 'Largest and second-largest boundaries → gain from removing one pair', 'O(n + m)', 'O(n + m)'],
  [3501, 'Maximize Active Section with Trade II', 'maxActiveSectionsAfterTrade', ['s','queries'], {s:'0100',queries:[[0,3],[0,2],[1,3],[2,3]]}, 'hard', '0…0 + 1…1 + 0…0 → 1…1', '0…0 + 1…1 + 0…0 → 1…1', 'O(n + q log n)', 'O(n)'],
  [3515, 'Shortest Path in a Weighted Tree', 'treeQueries', ['n','edges','queries'], {n:4,edges:[[1,2,2],[2,3,1],[3,4,5]],queries:[[2,4],[1,2,3,3],[2,4],[2,2]]}, 'hard', 'Đổi cạnh → cộng delta cho cả cây con', 'Change an edge → add delta to its entire subtree', 'O((n + q) log n)', 'O(n)'],
  [3520, 'Minimum Threshold for Inversion Pairs Count', 'minThreshold', ['nums','k'], {nums:[1,2,3,4,3,2,1],k:7}, 'medium', 'i < j, nums[i] > nums[j], chênh lệch ≤ ngưỡng', 'i < j, nums[i] > nums[j], difference ≤ threshold', 'O(n log n log V)', 'O(n)'],
  [3525, 'Find X Value of Array II', 'resultArray', ['nums','k','queries'], {nums:[1,2,3,4,5],k:3,queries:[[2,2,0,2],[3,3,3,0],[0,1,0,1]]}, 'hard', 'Cập nhật → giữ prefix từ start → product % k = x', 'Update → keep a prefix from start → product % k = x', 'O((n + q) k log n)', 'O(nk)'],
  [3569, 'Maximize Count of Distinct Primes After Split', 'maximumCount', ['nums','queries'], {nums:[2,1,3,1,2],queries:[[1,2],[3,3]]}, 'hard', 'Số nguyên tố có ở cả hai phía được đếm hai lần', 'A prime present on both sides counts twice', 'O(V log log V + (n + q) log n)', 'O(V + n)'],
  [3605, 'Minimum Stability Factor of Array', 'minStable', ['nums','maxC'], {nums:[3,9,6],maxC:1}, 'hard', 'Đổi thành 1 để phá các cửa sổ có GCD ≥ 2', 'Change to 1 to break windows with GCD ≥ 2', 'O(n log n)', 'O(n log n)'],
  [3624, 'Number of Integers With Popcount-Depth Equal to K II', 'popcountDepth', ['nums','queries'], {nums:[3,5,6],queries:[[1,0,2,2],[2,1,4],[1,1,2,1],[1,0,1,0]]}, 'hard', '7 → 3 → 2 → 1: độ sâu = 3', '7 → 3 → 2 → 1: depth = 3', 'O((n + q) log n)', 'O(n)'],
  [3691, 'Maximum Total Subarray Value II', 'maxTotalValue', ['nums','k'], {nums:[4,2,5,1],k:3}, 'hard', 'Chọn k đoạn khác nhau có max − min lớn nhất', 'Choose k distinct ranges with the largest max − min', 'O(n log n + k log n)', 'O(n log n)'],
  [3719, 'Longest Balanced Subarray I', 'longestBalanced', ['nums'], {nums:[2,5,4,3,2]}, 'medium', 'Đếm giá trị chẵn/lẻ khác nhau, không đếm số lần xuất hiện', 'Count distinct even/odd values, not occurrences', 'O(n²)', 'O(n)'],
  [3721, 'Longest Balanced Subarray II', 'longestBalanced', ['nums'], {nums:[2,5,4,3,2]}, 'hard', 'Cập nhật [last[x]+1, right] → tìm balance = 0', 'Update [last[x]+1, right] → find balance = 0', 'O(n log n)', 'O(n)'],
  [3737, 'Count Subarrays With Majority Element I', 'countMajoritySubarrays', ['nums','target'], {nums:[1,2,2,3],target:2}, 'medium', 'target phải xuất hiện nhiều hơn nửa đoạn', 'target must appear strictly more than half the range', 'O(n²)', 'O(1)'],
  [3739, 'Count Subarrays With Majority Element II', 'countMajoritySubarrays', ['nums','target'], {nums:[1,2,2,3],target:2}, 'hard', 'target → +1, khác → −1; tổng dương là hợp lệ', 'target → +1, others → −1; positive sum is valid', 'O(n log n)', 'O(n)'],
  [3762, 'Minimum Operations to Equalize Subarrays', 'minOperations', ['nums','k','queries'], {nums:[1,4,7],k:3,queries:[[0,1],[0,2]]}, 'hard', 'Cùng số dư → chọn median → tổng khoảng cách / k', 'Same residue → choose median → total distance / k', 'O((n + q) log n)', 'O(n log n)'],
  [3768, 'Minimum Inversion Count in Subarrays of Fixed Length', 'minInversionCount', ['nums','k'], {nums:[3,1,2,5,4],k:3}, 'hard', 'Trượt cửa sổ: bớt cặp của số ra, thêm cặp của số vào', 'Slide the window: remove departing pairs, add incoming pairs', 'O(n log n)', 'O(n)'],
  [3777, 'Minimum Deletions to Make Alternating Substring', 'minDeletions', ['s','queries'], {s:'ABA',queries:[[2,1,2],[1,1],[2,0,2]]}, 'hard', 'Mỗi cặp kề nhau bằng nhau cần một lần xóa', 'Each equal adjacent pair requires one deletion', 'O((n + q) log n)', 'O(n)'],
  [3841, 'Palindromic Path Queries in a Tree', 'palindromePath', ['n','edges','s','queries'], {n:3,edges:[[0,1],[1,2]],s:'aac',queries:['query 0 2','update 1 b','query 0 2']}, 'hard', 'Có tối đa 1 ký tự xuất hiện lẻ → sắp thành palindrome', 'At most 1 odd character count → can form a palindrome', 'O((n + q) log n)', 'O(n log n)'],
  [2424, 'Longest Uploaded Prefix', 'run', ['n','operations'], {n:4,operations:[['upload',3],['longest'],['upload',1],['longest'],['upload',2],['longest']]}, 'medium', 'Prefix chỉ đi qua dãy video liên tục đã tải', 'The prefix advances only through consecutive uploaded videos', 'O(n + q) amortized', 'O(n)'],
];
const integers = (values, min, max, limit = 16) => Array.isArray(values) && values.length >= 1 && values.length <= limit && values.every(v => Number.isSafeInteger(v) && v >= min && v <= max);
const int = (v, a, b) => Number.isSafeInteger(v) && v >= a && v <= b;
function parse(spec, input, params = {}) {
  const [id,, , fields] = spec;
  let config = input;
  if (typeof input === 'string') {
    try { config = JSON.parse(input); }
    catch {
      if (id === 3501 && /^[01]+$/.test(input)) config = {s:input, queries:String(params.queries ?? '0,' + (input.length - 1)).split(';').map(row => row.split(',').map(Number))};
      else if (fields.length === 1) config = input.split(',').map(v => v.trim() ? Number(v) : NaN);
      else throw new RangeError(`${id}: enter a JSON object with ${fields.join(', ')}.`);
    }
  }
  if (Array.isArray(config) && fields.length === 1) config = {[fields[0]]:config};
  if (id === 3525 && Array.isArray(config)) config = {nums:config,k:Number(params.k ?? 3),queries:String(params.queries ?? '2,2,0,2;3,3,3,0;0,1,0,1').split(';').map(row=>row.split(',').map(Number))};
  if (!config || typeof config !== 'object' || fields.some(field => config[field] === undefined)) throw new RangeError(`${id}: required fields: ${fields.join(', ')}.`);
  config = clone(config);
  const fail = message => {throw new RangeError(`${id}: ${message}`);};
  if (config.n !== undefined && !int(config.n, id === 3841 || id === 3515 || id === 2424 ? 1 : 2, 16)) fail('n must be from 1 (or 2) to 16.');
  if (config.nums && !integers(config.nums, id === 3410 ? -1e6 : id === 3691 ? 0 : 1, id === 3624 ? 1e15 : id === 3569 ? 200 : 1e9)) fail('use 1–16 integer values within the problem bounds (3569: at most 200).');
  if (id === 3569 && config.nums.length < 2) fail('at least two values are required.');
  if (id === 3477 || id === 3479) {
    if (!integers(config.fruits,1,id===3477?1000:1e9) || !integers(config.baskets,1,id===3477?1000:1e9) || config.fruits.length !== config.baskets.length) fail('fruits and baskets must have the same length (1–16), with positive integer values.');
  }
  if (id === 3480 && (!Array.isArray(config.conflictingPairs) || !config.conflictingPairs.length || config.conflictingPairs.length > 2 * config.n || config.conflictingPairs.some(p=>!Array.isArray(p)||p.length!==2||!p.every(v=>int(v,1,config.n))||p[0]===p[1]))) fail('invalid conflictingPairs.');
  if (id === 3520 && !int(config.k,1,1e9)) fail('k must be positive.');
  if ([3691,3768].includes(id) && !int(config.k,1,id===3691?Math.min(32,config.nums.length*(config.nums.length+1)/2):config.nums.length)) fail('invalid k.');
  if ([3525,3762].includes(id) && !int(config.k,1,id===3525?5:1e9)) fail('invalid k.');
  if (id === 3605 && !int(config.maxC,0,config.nums.length)) fail('maxC must be in [0,n].');
  if ([3737,3739].includes(id) && !int(config.target,1,1e9)) fail('target must be positive.');
  if ([3501,3777].includes(id) && (typeof config.s !== 'string' || !config.s.length || config.s.length>32 || !(id===3501?/^[01]+$/:/^[AB]+$/).test(config.s))) fail('invalid string.');
  if (config.queries !== undefined) {
    if (!Array.isArray(config.queries) || !config.queries.length || config.queries.length>8) fail('use 1–8 queries.');
    const n = config.nums?.length ?? config.s?.length ?? config.n;
    for (const q of config.queries) {
      let ok = Array.isArray(q);
      if ([3501,3762].includes(id)) ok &&= q.length===2 && int(q[0],0,n-1) && int(q[1],q[0],n-1);
      else if (id===3525) ok &&= q.length===4 && int(q[0],0,n-1) && int(q[1],1,1e9) && int(q[2],0,n-1) && int(q[3],0,config.k-1);
      else if (id===3569) ok &&= q.length===2 && int(q[0],0,n-1) && int(q[1],1,200);
      else if (id===3624) ok &&= q[0]===1 ? q.length===4 && int(q[1],0,n-1)&&int(q[2],q[1],n-1)&&int(q[3],0,5) : q[0]===2&&q.length===3&&int(q[1],0,n-1)&&int(q[2],1,1e15);
      else if (id===3777) ok &&= q[0]===1 ? q.length===2&&int(q[1],0,n-1) : q[0]===2&&q.length===3&&int(q[1],0,n-1)&&int(q[2],q[1],n-1);
      if (![3515,3841].includes(id) && !ok) fail('invalid query.');
    }
  }
  if ([3515,3841].includes(id)) {
    const n=config.n, start=id===3515?1:0, parent=Array.from({length:n+start},(_,i)=>i), root=i=>{while(parent[i]!==i)i=parent[i];return i;}, edgeSet=new Set();
    if (!Array.isArray(config.edges)||config.edges.length!==n-1) fail('edges must form a tree.');
    for(const edge of config.edges){
      if(!Array.isArray(edge)||edge.length!==(id===3515?3:2)||!int(edge[0],start,n-1+start)||!int(edge[1],start,n-1+start)||edge[0]===edge[1]||(id===3515&&!int(edge[2],1,10000)))fail('invalid edge.');
      const a=root(edge[0]),b=root(edge[1]);if(a===b)fail('edges must be acyclic.');parent[a]=b;edgeSet.add([edge[0],edge[1]].sort((a,b)=>a-b).join(':'));
    }
    if(id===3841&&(typeof config.s!=='string'||config.s.length!==n||!/^[a-z]+$/.test(config.s)))fail('s needs one lowercase letter per node.');
    for(const q of config.queries){
      if(id===3515){if(!Array.isArray(q)||!(q[0]===2&&q.length===2&&int(q[1],1,n)||q[0]===1&&q.length===4&&edgeSet.has([q[1],q[2]].sort((a,b)=>a-b).join(':'))&&int(q[3],1,10000)))fail('invalid tree query.');}
      else{const p=typeof q==='string'?q.split(' '):[];if(p.length!==3||!['query','update'].includes(p[0])||!/^\d+$/.test(p[1])||!int(Number(p[1]),0,n-1)||(p[0]==='query'? !/^\d+$/.test(p[2])||!int(Number(p[2]),0,n-1):!/^[a-z]$/.test(p[2])))fail('invalid path query.');}
    }
  }
  if(id===2424){
    if(!Array.isArray(config.operations)||!config.operations.length||config.operations.length>24)fail('use 1–24 operations.');
    const uploaded=new Set();for(const op of config.operations){if(!Array.isArray(op)||!(op[0]==='longest'&&op.length===1||op[0]==='upload'&&op.length===2&&int(op[1],1,config.n)&&!uploaded.has(op[1])))fail('invalid or duplicate upload.');if(op[0]==='upload')uploaded.add(op[1]);}
  }
  return fields.map(field=>config[field]);
}

function codeFor(spec, method) {
  if(spec[0]===3501) return method===2?trade.code2:['from typing import List',...trade.code];
  if(spec[0]===3525) return product.code;
  return sources[spec[0]].split('\n');
}
function build(spec, input, params = {}, method = 1) {
  const [id,,name,fields] = spec, args = parse(spec,input,params), code = codeFor(spec,method);
  const original = Object.fromEntries(fields.map((field,i)=>[field,args[i]]));
  const trace = runTrace({code:code.join('\n'),method:name,args,stateClasses:['Fenwick','RangeAdd','LUPrefix','SegmentTree'],objectClasses:['Fenwick','RangeAdd','SegmentTree'],sequenceClasses:['SortedList'],packages:id===3569?['sortedcontainers']:[]});
  const history = [];
  let opIndex=-1, placements=[], removed=new Set(), chosen=[], uploadedState={};
  const steps=trace.events.map((record,index)=>{
    const source=code[record.line-1].trim(),x={...record.outer,...record.locals}, final=index===trace.events.length-1;
    if((source==='for query in queries:'||source==='for index, value in queries:'||source==='for left, right in queries:'||source==='for index, value, start, x in queries:'||source==='for l, r in queries:'||source==='for operation in operations:')&&record.branch)opIndex++;
    let event=source.startsWith('return ')?'return':source.startsWith('if ')?'check':source.startsWith('for ')||source.startsWith('while ')?'scan':'step';
    if(/answer\.append|ans\.append/.test(source)||source==='answer = max(answer, tree[1][3])'||source==='answer = max(answer, right - left + 1)'||source==='answer = max(answer, right - start + 1)'||source==='answer -= negative')event='record';
    if(/\.add\(|\.insert\(|\[.*\] =|\[.*\] \+=|\[.*\] \^=/.test(source))event='update';
    if(id===3477&&source==='used[j] = True')placements.push({fruit:x.i,basket:x.j});
    if(id===3479&&source==='tree[p] = 0')placements.push({fruit:x.i,basket:x.j});
    if(id===3410&&record.scope==='update'&&source.startsWith('tree[p] = (value')){if(x.value===0)removed.add(x.i);else removed.delete(x.i);}
    if(id===3691&&source==='answer -= negative')chosen.push({left:x.left,right:x.right,value:-x.negative});
    if(id===2424&&record.locals.self)uploadedState=record.locals.self;
    if(['record','update'].includes(event)&&history.length<80)history.push({step:index,line:record.line,label:source});
    return {arr:[],codeLines:[record.line],codeBlock:method,final,title:bi(`Dòng ${record.line} · ${record.scope}`,`Line ${record.line} · ${record.scope}`),note:bi('',''),
      vars:Object.entries(record.locals).map(([name,value])=>({name,value})),
      rangeReplay:clone({id,method,original,state:x,local:record.locals,frames:record.frames,scope:record.scope,line:record.line,source,event,branch:record.branch,
        hint:bi(spec[6],spec[7]),opIndex,placements,removed:[...removed],chosen,uploadedState,history,final,answer:final?trace.answer:null})};
  });
  return {original,answer:trace.answer,steps};
}
const exported={};
for(const spec of specs){
  const [id,title,,fields,example,difficulty,,,time,space]=spec;
  exported[id]={id,title:bi(title,title),difficulty,slug:title.toLowerCase().replace(/[^a-z0-9]+/g,'-'),category:{key:id===3501||id===3777?'string':id===3515||id===3841?'binary-tree':'array',vi:id===3501||id===3777?'Chuỗi':id===3515||id===3841?'Cây':'Mảng',en:id===3501||id===3777?'String':id===3515||id===3841?'Tree':'Array'},
    tags:[{key:'segment-tree',vi:'Segment Tree',en:'Segment Tree'}],premium:id===3520,statement:bi(spec[6],spec[7]),defaultInput:JSON.stringify(example),inputKind:'string',inputLabel:bi(`JSON · ${fields.join(', ')} · tối đa 16 phần tử, 8 query`,`JSON · ${fields.join(', ')} · up to 16 elements, 8 queries`),extraParams:[],debugMode:'line-by-line',code:codeFor(spec,1),complexity:{time,space},approach:[bi(spec[6],spec[7])],builder:(input,params)=>build(spec,input,params),liveArgs:(input,params)=>parse(spec,input,params)};
  if(id===3501){Object.assign(exported[id],{extraParams:[{key:'approach',type:'select',label:bi('Cách giải','Approach'),default:1,options:[{value:1,label:bi('Iterative Segment Tree','Iterative Segment Tree')},{value:2,label:bi('Recursive Segment Tree','Recursive Segment Tree')}]}],code2:codeFor(spec,2),builder2:(input,params)=>build(spec,input,params,2),complexity2:trade.complexity2??trade.complexity});}
  if(id===3525){exported[id].category=product.category;exported[id].tags=product.tags;}
}
module.exports=exported;
