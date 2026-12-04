'use strict';
const {define,parseArguments}=require('./catalog-lesson');
const bi=(vi,en)=>({vi,en});
const SOURCE=`class Solution:
    def numSubmatrixSumTarget(self, matrix, target):
        rows, cols = len(matrix), len(matrix[0])
        answer = 0
        for top in range(rows):
            columns = [0] * cols
            for bottom in range(top, rows):
                for col in range(cols):
                    columns[col] += matrix[bottom][col]
                counts = {0: 1}
                prefix = 0
                for right, value in enumerate(columns):
                    prefix += value
                    needed = prefix - target
                    matches = counts.get(needed, 0)
                    answer += matches
                    counts[prefix] = counts.get(prefix, 0) + 1
        return answer`;
function attach(lesson){
  const entry=lesson.__catalog,traced=define(1074,entry.title,'dp',entry.sample,entry.expected,SOURCE);
  const read=input=>{const args=parseArguments(input,entry),[matrix,target]=args;if(!Array.isArray(matrix)||!matrix.length||matrix.length>4||!Array.isArray(matrix[0])||!matrix[0].length||matrix[0].length>5||matrix.some(row=>!Array.isArray(row)||row.length!==matrix[0].length||row.some(n=>!Number.isInteger(n)||Math.abs(n)>1000))||!Number.isSafeInteger(target)||Math.abs(target)>100000000)throw new RangeError('1074: ma trận 1–4 hàng, 1–5 cột, số nguyên −1000…1000; |target| ≤ 10⁸ / rectangular integer matrix, 1–4 rows and 1–5 columns.');return args;};
  lesson.code=SOURCE.split('\n');lesson.debugMode='line-by-line';lesson.sourceLanguage='python';lesson.liveArgs=read;
  lesson.approach=[bi('Chọn dải hàng → cộng theo cột → hai prefix cách nhau target tạo một hình chữ nhật.','Choose a row band → compress columns → two prefixes differing by target form a rectangle.')];
  lesson.statement=bi('Đếm các hình chữ nhật liên tiếp có tổng bằng target. Hình: tối đa 4×5 ô, mỗi ô −1000…1000.','Count contiguous submatrices summing to target. Visual limits: up to 4×5 cells, each in −1000…1000.');
  lesson.complexity={time:'O(rows² × cols)',space:'O(cols)',note:bi('Không tính lịch sử minh hoạ.','Excludes visualization history.')};
  lesson.builder=input=>{
    const args=read(input),[matrix,target]=args,run=traced.builder(JSON.stringify(args));
    let band=null,right=null,needed=null,matches=null,prefixes=[],positions=new Map(),starts=[],added=[],ledger=[],updated=new Set(),phase='band';
    for(let index=0;index<run.steps.length;index++){
      const step=run.steps[index],c=step.catalogLessonView,x=c.locals,source=c.source.trim();let event='step';
      if(source==='for top in range(rows):'&&c.branch){band=null;phase='band';right=null;added=[];}
      if(source==='for bottom in range(top, rows):'&&c.branch){band=[x.top,x.bottom];phase='compress';right=null;needed=null;matches=null;starts=[];added=[];updated=new Set();prefixes=[];positions=new Map();event='band';}
      if(source==='columns[col] += matrix[bottom][col]'){updated.add(x.col);event='column';}
      if(source==='counts = {0: 1}'){phase='prefix';positions=new Map([[0,[0]]]);event='reset';}
      if(source==='prefix = 0'){prefixes=[{boundary:0,value:0,inserted:true}];event='prefix-init';}
      if(source==='for right, value in enumerate(columns):'&&c.branch){right=x.right;needed=null;matches=null;starts=[];added=[];event='extend';}
      if(source==='prefix += value'){prefixes=[...prefixes,{boundary:x.right+1,value:x.prefix,inserted:false}];event='prefix';}
      if(source==='needed = prefix - target'){needed=x.needed;event='needed';}
      if(source==='matches = counts.get(needed, 0)'){matches=x.matches;starts=[...(positions.get(x.needed)??[])];event='lookup';}
      if(source==='answer += matches'){
        event='add';added=starts.map((left,i)=>({id:ledger.length+i,top:x.top,bottom:x.bottom,left,right:x.right,step:index}));ledger=[...ledger,...added];
      }
      if(source==='counts[prefix] = counts.get(prefix, 0) + 1'){
        event='insert';positions.set(x.prefix,[...(positions.get(x.prefix)??[]),x.right+1]);prefixes=prefixes.map(p=>p.boundary===x.right+1?{...p,inserted:true}:p);
      }
      if(step.final){event='done';phase='done';}
      step.submatrix1074View={matrix:matrix.map(row=>[...row]),target,line:c.line,source,event,phase,branch:c.branch,locals:JSON.parse(JSON.stringify(x)),
        band:band?[...band]:null,right,columns:Array.isArray(x.columns)?[...x.columns]:null,updated:[...updated],prefix:x.prefix??null,needed,matches,starts:[...starts],prefixes:prefixes.map(p=>({...p})),
        buckets:[...positions].map(([value,indices])=>({value,indices:[...indices]})),added:added.map(r=>({...r})),ledger:ledger.map(r=>({...r})),answer:x.answer??null,final:step.final,result:step.final?run.answer:null};
      step.title=bi(`Dòng ${c.line} · ${event==='done'?'kết quả':event==='add'?`thêm ${x.matches} hình`:phase==='compress'?'cộng dải hàng':'tìm cặp prefix'}`,`Line ${c.line} · ${event==='done'?'result':event==='add'?`add ${x.matches} rectangles`:phase==='compress'?'compress the band':'find prefix pairs'}`);
    }
    return run;
  };
  return lesson;
}
module.exports={attach};
