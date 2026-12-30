"use strict";
const { runTrace } = require("./wasm-picture-trace");
const bi = (vi,en)=>({vi,en});

const code = `from collections import OrderedDict, defaultdict


class LFUCache:
    def __init__(self, capacity):
        self.cap = capacity
        self.min_freq = 0
        self.val = {}
        self.freq = {}
        self.buckets = defaultdict(OrderedDict)

    def _touch(self, key):
        f = self.freq[key]
        del self.buckets[f][key]

        if not self.buckets[f]:
            del self.buckets[f]
            if self.min_freq == f:
                self.min_freq += 1

        self.freq[key] = f + 1
        self.buckets[f + 1][key] = None

    def get(self, key):
        if key not in self.val:
            return -1

        self._touch(key)
        return self.val[key]

    def put(self, key, value):
        if self.cap == 0:
            return

        if key in self.val:
            self.val[key] = value
            self._touch(key)
            return

        if len(self.val) >= self.cap:
            bucket = self.buckets[self.min_freq]
            old, _ = bucket.popitem(last=False)
            if not bucket:
                del self.buckets[self.min_freq]
            del self.val[old]
            del self.freq[old]

        self.val[key] = value
        self.freq[key] = 1
        self.buckets[1][key] = None
        self.min_freq = 1`.split("\n");

function prepareLiveDesign(input,params={}) {
  const capacity = Number(params.capacity??2);
  if (!Number.isSafeInteger(capacity) || capacity<0) throw new RangeError("capacity ≥ 0");
  const operations = String(input).split(/[;\n]+|,(?=\s*(?:get|put)\s*\()/).filter(x=>x.trim()).map(line=>{
    const match = line.trim().match(/^(put|get)\s*\(\s*(-?\d+)\s*(?:,\s*(-?\d+)\s*)?\)$/);
    if (!match || (match[1]==="put") !== (match[3]!==undefined)) throw new RangeError("Use put(1,10); get(1)");
    const args = match.slice(2).filter(x=>x!==undefined).map(Number);
    if (!args.every(Number.isSafeInteger)) throw new RangeError("Use integer keys and values.");
    return {name:match[1],args};
  });
  return {className:"LFUCache",constructorArgs:[capacity],operations};
}

function tracePayload(input,params) {
  const {constructorArgs,operations}=prepareLiveDesign(input,params);
  const calls=operations.map(({name,args})=>({method:name,args}));
  // The shared tracer calls Solution. Keep the public class name in the displayed code.
  return {code:code.join("\n")+"\n\nSolution = LFUCache",method:"__init__",args:[],
    calls,constructorArgs,stateClasses:["LFUCache"],maxEvents:3000,failOnTruncate:true};
}

const entries = dict=>dict?.__pairs__??[];
function builder(input,params) {
  const payload = tracePayload(input,params);
  const {events,answer} = runTrace(payload);
  const operations = payload.calls.map(({method,args})=>({
    type:method,key:args[0],value:args[1],label:`${method}(${args.join(", ")})`,
  }));
  const [capacity] = payload.constructorArgs;
  let opIndex=0;
  const steps = events.map((event,index)=>{
    const {line,scope,branch,returning} = event;
    const {self,...locals} = event.locals;
    const current = scope==="__init__"?-1:opIndex;
    const source = code[line-1].trim();
    const complete = returning && (scope==="get" || scope==="put");
    const groups = entries(self.buckets).map(([freq,keys])=>({freq,keys:entries(keys).map(([key])=>key)}))
      .sort((a,b)=>a.freq-b.freq);
    const frequencies = new Map(entries(self.freq));
    const items = entries(self.val).map(([key,value])=>({key,value,freq:frequencies.get(key)}));
    const vars = Object.entries({...locals,...self}).filter(([name])=>name!=="_").map(([name,value])=>({name,value}));
    const final = index===events.length-1;
    const label = current===-1?`LFUCache(${capacity})`:operations[current].label;
    const title = scope==="_touch" ? `${label} → _touch(${locals.key})` : label;
    const v = {line,scope,source,branch,complete,opIndex:current,capacity,minFreq:self.min_freq,
      groups,entries:items,size:items.length,old:locals.old,f:locals.f};
    if (index===0) v.operations=operations;
    if (complete) {
      v.output=answer[current];
      opIndex++;
    }
    return {title:bi(title,title),note:bi("",""),arr:[],highlight:[],mark:[],codeLines:[line],vars,final,lfuCacheView:v};
  });
  return {original:input,answer,steps};
}

module.exports = {
  id:460,difficulty:"hard",slug:"lfu-cache",
  category:{key:"linked-list",...bi("Danh sách liên kết","Linked List")},
  title:bi("LFU Cache","LFU Cache"),titleVi:bi("Bộ nhớ đệm LFU","LFU cache"),
  statement:bi("Khi đầy, loại khóa có ít lượt dùng nhất. Nếu hòa, loại khóa lâu nhất chưa được dùng.",
    "Evict the least frequently used key when full. Break ties by least recent use."),
  inputKind:"string",inputLabel:bi("Thao tác · put(1,10); get(1)","Operations · put(1,10); get(1)"),
  defaultInput:"put(1,1); put(2,2); get(1); put(3,3); get(2); get(3); put(4,4); get(1); get(3); get(4)",
  extraParams:[{key:"capacity",label:bi("Sức chứa","Capacity"),default:2,min:0}],
  approach:[
    bi("Mỗi hàng chứa các khóa có cùng số lượt dùng. Khóa vừa dùng nằm bên phải.",
      "Each row groups keys with the same frequency. The most recently used key goes on the right."),
    bi("Đọc hoặc cập nhật một khóa sẽ chuyển nó sang hàng kế tiếp.",
      "Reading or updating an existing key moves it to the next frequency."),
    bi("Khi đầy, lấy khóa đầu hàng min_freq ra trước khi thêm khóa mới.",
      "When full, remove the first key in min_freq before inserting a new key."),
  ],
  complexity:{time:"O(1) get & put",space:"O(capacity)",note:bi("Trung bình mỗi thao tác.","Average per operation.")},
  debugMode:"line-by-line",code,prepareLiveDesign,tracePayload,builder,
};
