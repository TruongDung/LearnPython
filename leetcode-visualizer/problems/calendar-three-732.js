"use strict";

const { runTrace } = require("./wasm-picture-trace");
const bi = (vi,en)=>({vi,en});

// All intervals, including tree nodes, use an exclusive right endpoint.
const code = `from collections import defaultdict


class MyCalendarThree:
    def __init__(self):
        self.tree = defaultdict(int)
        self.lazy = defaultdict(int)

    def book(self, start, end):
        limit = 10**9
        self.update(1, 0, limit, start, end)
        return self.tree[1]

    def update(self, node, lo, hi, start, end):
        if start <= lo and hi <= end:
            self.lazy[node] += 1
            self.tree[node] += 1
            return

        mid = (lo + hi) // 2
        left = 2 * node
        right = left + 1

        if start < mid:
            self.update(left, lo, mid, start, end)
        if mid < end:
            self.update(right, mid, hi, start, end)

        a = self.tree[left]
        b = self.tree[right]
        base = self.lazy[node]
        self.tree[node] = base + max(a, b)`.split("\n");

function parse(input) {
  let rows=input;
  if (typeof input==="string") {
    const raw=input.trim();
    if (raw.startsWith("[")) {
      try { rows=JSON.parse(raw); }
      catch { throw new RangeError("Expected [[10,20],[15,25]]"); }
    } else {
      rows=raw.split(/[;|\n]+/).filter(s=>s.trim()).map(s=>s.trim().split(/[\s,]+/).map(Number));
    }
  }
  if (!Array.isArray(rows)) throw new RangeError("Expected start,end; start,end");
  if (rows.length && rows.every(Number.isInteger)) {
    const flat=rows;
    rows=Array.from({length:Math.ceil(flat.length/2)},(_,i)=>flat.slice(i*2,i*2+2));
  }
  if (!rows.every(pair=>Array.isArray(pair) && pair.length===2 && pair.every(Number.isInteger)
    && pair[0]>=0 && pair[0]<pair[1] && pair[1]<=1e9)) {
    throw new RangeError("0 ≤ start < end ≤ 10⁹");
  }
  return rows;
}

function prepareLiveDesign(input) {
  return {className:"MyCalendarThree",constructorArgs:[],operations:parse(input).map(args=>({name:"book",args}))};
}

function tracePayload(input) {
  return {code:code.join("\n")+"\n\nSolution = MyCalendarThree",method:"book",args:[],
    calls:parse(input).map(args=>({args})),captureFrames:false,maxEvents:15000,failOnTruncate:true};
}

function builder(input) {
  const payload=tracePayload(input);
  const bookings=payload.calls.map(call=>call.args);
  const {events,answer}=runTrace(payload);
  // Store the active node and its two children only. The rest of the tree
  // stays here instead of being sent again at every recursive step.
  const tree=new Map(), lazy=new Map();
  let current=-1;
  const steps=events.map((event,index)=>{
    const {line,locals,scope,branch}=event;
    const source=code[line-1].trim();
    const {node=1,lo=0,hi=1e9}=locals;
    let phase="init";
    if (scope==="book") {
      if (source.startsWith("limit =")) {
        current++;
        phase="book";
      } else phase=event.returning?"result":"root";
    } else if (scope==="update") {
      phase="split";
      if (source.startsWith("if start <=")) phase=branch?"full":"partial";
      if (source.startsWith("self.lazy[")) {
        phase="lazy";
        lazy.set(node,(lazy.get(node)??0)+1);
      }
      if (source.startsWith("self.tree[node] +=")) {
        phase="cover";
        tree.set(node,(tree.get(node)??0)+1);
      }
      if (source.startsWith("self.tree[node] = base")) {
        phase="pull";
        tree.set(node,locals.base+Math.max(locals.a,locals.b));
      }
      if (source==="return") phase="back";
    }
    const v={phase,current,node,lo,hi,branch,base:lazy.get(node)??0,value:tree.get(node)??0,
      a:tree.get(2*node)??0,b:tree.get(2*node+1)??0,root:tree.get(1)??0};
    if (index===0) v.bookings=bookings;
    if (phase==="result") v.output=event.returned;
    const title=current<0?"MyCalendarThree()":`book(${bookings[current].join(", ")})`;
    const vars=Object.entries(locals).map(([name,value])=>({name,value}));
    if (scope==="update") {
      vars.push({name:"tree[node]",value:v.value},{name:"lazy[node]",value:v.base});
    }
    if (phase==="result") vars.push({name:"return",value:v.output});
    return {title:bi(title,title),note:bi("",""),arr:[],mark:[],highlight:[],vars,
      codeLines:[line],final:index===events.length-1,calendarThreeView:v};
  });
  return {original:bookings,answer,steps};
}

module.exports = {
  id:732,difficulty:"hard",slug:"my-calendar-iii",
  category:{key:"segment-tree",...bi("Segment Tree","Segment Tree")},
  tags:[
    {key:"dynamic-segment-tree",...bi("Dynamic Segment Tree","Dynamic Segment Tree")},
    {key:"lazy-propagation",...bi("Lazy Propagation","Lazy Propagation")},
    {key:"interval",...bi("Khoảng","Interval")},
  ],
  title:bi("My Calendar III","My Calendar III"),
  titleVi:bi("Lịch có số lần chồng lấp lớn nhất","Calendar with maximum overlap"),
  statement:bi("Sau mỗi lần đặt lịch, tìm số sự kiện diễn ra cùng lúc nhiều nhất.",
    "After each booking, return the largest number of simultaneous events."),
  defaultInput:"10,20;50,60;10,40;5,15;5,10;25,55",
  inputKind:"string",inputLabel:bi("Lịch · 10,20; 15,25","Bookings · 10,20; 15,25"),
  approach:[
    bi("Lịch [10, 20) kết thúc ngay trước 20. Lịch bắt đầu ở 20 không trùng với nó.",
      "A booking [10, 20) excludes 20. Another booking starting at 20 does not overlap it."),
    bi("Nếu lịch phủ trọn một nút, tăng cả lazy và tree của nút đó lên 1.",
      "A fully covered node gains one in both lazy and tree."),
    bi("Cộng lazy với giá trị lớn hơn của hai nút con. Nút gốc cho biết số lịch trùng nhiều nhất.",
      "Add lazy to the larger child value. The root holds the peak overlap."),
  ],
  complexity:{time:"O(log C) / book",space:"O(n log C)",note:bi("C = 10⁹, n là số lịch.","C = 10⁹ and n is the booking count.")},
  debugMode:"line-by-line",code,prepareLiveDesign,tracePayload,builder,
};
