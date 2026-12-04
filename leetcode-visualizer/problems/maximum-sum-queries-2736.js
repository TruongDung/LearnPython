'use strict';
const {define}=require('./catalog-lesson');
const bi=(vi,en)=>({vi,en});
const SOURCE=`class Solution:
    def maximumSumQueries(self, nums1, nums2, queries):
        points = sorted(zip(nums1, nums2), reverse=True)
        ordered = list(enumerate(queries))
        ordered.sort(key=lambda q: -q[1][0])
        answer = [-1] * len(queries)
        frontier = []
        point = 0
        for query_index, (x, y) in ordered:
            while point < len(points) and points[point][0] >= x:
                a, b = points[point]
                value = a + b
                while frontier and frontier[-1][1] <= value:
                    frontier.pop()
                if not frontier or frontier[-1][0] < b:
                    frontier.append((b, value))
                point += 1
            lo, hi = 0, len(frontier)
            while lo < hi:
                mid = (lo + hi) // 2
                if frontier[mid][0] < y:
                    lo = mid + 1
                else:
                    hi = mid
            if lo < len(frontier):
                answer[query_index] = frontier[lo][1]
        return answer`;
const traceLesson=define(2736,'Maximum Sum Queries','search',[[4,3,1,2],[2,4,9,5],[[4,1],[1,3],[2,5]]],[6,10,7],SOURCE);
function readArgs(input,params={}){
  const list=value=>Array.isArray(value)?value.map(Number):String(value??'').split(',').map(s=>s.trim()).filter(Boolean).map(Number);
  const nums1=list(input),nums2=list(params.nums2??'2,4,9,5');
  const queries=Array.isArray(params.queries)?params.queries.map(list):String(params.queries??'4,1;1,3;2,5').split(';').filter(s=>s.trim()).map(list);
  const valid=x=>Number.isSafeInteger(x)&&x>=1&&x<=1000000000;
  if(!nums1.length||nums1.length>12||nums1.length!==nums2.length||!nums1.every(valid)||!nums2.every(valid)||!queries.length||queries.length>12||queries.some(q=>q.length!==2||!q.every(valid)))throw new RangeError('2736: 1–12 điểm và 1–12 queries, nums1/nums2 cùng độ dài; số nguyên 1…10⁹ / 1–12 points and queries, equal-length arrays, integers 1…10⁹.');
  return [nums1,nums2,queries];
}
function attach(lesson){
  lesson.code=SOURCE.split('\n');lesson.debugMode='line-by-line';lesson.sourceLanguage='python';lesson.liveArgs=readArgs;
  lesson.approach=[bi('Vùng trên–phải = điểm hợp lệ. Quét a giảm dần → giữ frontier (b ↑, tổng ↓) → tìm b đầu tiên ≥ y.','Upper-right region = valid points. Sweep a downward → keep frontier (b ↑, sum ↓) → find the first b ≥ y.')];
  lesson.statement=bi('Mỗi cặp nums1[i], nums2[i] là một điểm (a,b). Với query (x,y), chọn tổng a+b lớn nhất trong vùng a ≥ x và b ≥ y; không có thì trả −1. Minh họa: tối đa 12 điểm và 12 queries, số nguyên 1…10⁹.','Each pair nums1[i], nums2[i] is a point (a,b). For query (x,y), maximize a+b within a ≥ x and b ≥ y; return −1 if empty. Visual limits: 12 points and 12 queries, integers 1…10⁹.');
  lesson.builder=(input,params={})=>{
    const args=readArgs(input,params),[nums1,nums2,queries]=args,run=traceLesson.builder(JSON.stringify(args));
    const points=nums1.map((a,id)=>({id,a,b:nums2[id],sum:a+nums2[id]}));
    const sorted=[...points].sort((p,q)=>q.a-p.a||q.b-p.b||p.id-q.id);
    const states=points.map(()=>'pending'),stack=[],answered=new Set(),witnesses=queries.map(()=>null);
    let current=null,comparison=null,mid=null,searching=false,queryId=null;
    for(const step of run.steps){
      const c=step.catalogLessonView,x=c.locals,source=c.source.trim();let event='step',phase='sort';
      if(source==='points = sorted(zip(nums1, nums2), reverse=True)')event='sort-points';
      if(source==='ordered.sort(key=lambda q: -q[1][0])')event='sort-queries';
      if(source==='for query_index, (x, y) in ordered:'&&c.branch){queryId=x.query_index;current=null;comparison=null;mid=null;searching=false;event='query';}
      if(queryId!==null)phase=searching?'search':'activate';
      if(source==='while point < len(points) and points[point][0] >= x:')event='activate-check';
      if(source==='a, b = points[point]'){current=sorted[x.point];comparison=null;event='point';}
      if(source==='value = a + b')event='value';
      if(source==='while frontier and frontier[-1][1] <= value:'){
        phase='frontier';event='pop-check';comparison=stack.length?{kind:c.branch?'pop':'keep',old:{...stack.at(-1)},incoming:{...current}}:null;
      }
      if(source==='frontier.pop()'){
        phase='frontier';event='pop';const old=stack.pop();states[old.id]='removed';comparison={kind:'pop',old:{...old},incoming:{...current}};
      }
      if(source==='if not frontier or frontier[-1][0] < b:'){
        phase='frontier';event=c.branch?'append-check':'discard';comparison=stack.length?{kind:c.branch?'append':'discard',old:{...stack.at(-1)},incoming:{...current}}:null;
        if(!c.branch)states[current.id]='removed';
      }
      if(source==='frontier.append((b, value))'){phase='frontier';event='push';stack.push({...current});states[current.id]='frontier';}
      if(source==='point += 1')event='advance';
      if(source==='lo, hi = 0, len(frontier)'){searching=true;comparison=null;current=null;mid=null;phase='search';event='search-init';}
      if(source==='while lo < hi:')event='search-loop';
      if(source==='mid = (lo + hi) // 2'){mid=x.mid;event='mid';}
      if(source==='if frontier[mid][0] < y:')event='compare';
      if(source==='lo = mid + 1'||source==='hi = mid')event='search-move';
      if(source==='if lo < len(frontier):'&&!c.branch){answered.add(queryId);event='answer';}
      if(source==='answer[query_index] = frontier[lo][1]'){answered.add(queryId);witnesses[queryId]=stack[x.lo].id;event='answer';}
      if(step.final){event='done';phase='done';current=null;comparison=null;queryId=null;searching=false;mid=null;}
      const v={nums1:[...nums1],nums2:[...nums2],queries:queries.map(q=>[...q]),points:points.map(p=>({...p})),
        sortedIds:Array.isArray(x.points)?sorted.map(p=>p.id):[],order:Array.isArray(x.ordered)?x.ordered.map(q=>q[0]):[],
        frontier:stack.map(p=>({...p})),states:[...states],pointCursor:x.point??null,current:current?{...current}:null,
        queryId,query:queryId===null?null:[...queries[queryId]],comparison:comparison?{...comparison,old:{...comparison.old},incoming:{...comparison.incoming}}:null,
        searching,lo:searching?x.lo??null:null,hi:searching?x.hi??null:null,mid,
        answers:Array.isArray(x.answer)?[...x.answer]:null,answered:[...answered],witnesses:[...witnesses],
        line:c.line,source,branch:c.branch,event,phase,pythonLocals:JSON.parse(JSON.stringify(x)),final:step.final,answer:step.final?[...run.answer]:null};
      step.sumQueries2736View=v;
      step.title=bi(`Dòng ${v.line} · ${event==='answer'?`ghi q${queryId}`:event==='pop'?'bỏ điểm khỏi frontier':event==='done'?'kết quả':phase==='search'?'tìm b ≥ y':'quét điểm'}`,`Line ${v.line} · ${event==='answer'?`write q${queryId}`:event==='pop'?'remove frontier point':event==='done'?'result':phase==='search'?'find b ≥ y':'sweep points'}`);
    }
    return {...run,original:[...nums1]};
  };
  return lesson;
}
module.exports={attach};
