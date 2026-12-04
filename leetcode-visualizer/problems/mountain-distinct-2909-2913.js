'use strict';
const {define,parseArguments}=require('./catalog-lesson');
const bi=(vi,en)=>({vi,en});
const SOURCE={2909:`class Solution:
    def minimumSum(self, nums):
        n = len(nums)
        prefix = [None] * n
        suffix = [None] * n
        prefix[0] = nums[0]
        for i in range(1, n):
            prefix[i] = min(prefix[i-1], nums[i])
        suffix[n-1] = nums[n-1]
        for i in range(n-2, -1, -1):
            suffix[i] = min(suffix[i+1], nums[i])
        answer = None
        for j in range(1, n-1):
            left = prefix[j-1]
            right = suffix[j+1]
            if left < nums[j] and right < nums[j]:
                total = left + nums[j] + right
                if answer is None or total < answer:
                    answer = total
        return -1 if answer is None else answer`,
2913:`class Solution:
    def sumCounts(self, nums):
        answer = 0
        for left in range(len(nums)):
            seen = set()
            for right in range(left, len(nums)):
                seen.add(nums[right])
                distinct = len(seen)
                square = distinct * distinct
                answer += square
        return answer`};
function attach(lesson){
  const id=lesson.id,base=lesson.__catalog,traced=define(id,base.title,'array',base.sample,base.expected,SOURCE[id]);
  const read=input=>{const args=parseArguments(input,base),nums=args[0],min=id===2909?3:1,max=id===2909?16:10,limit=id===2909?100000000:100;if(!Array.isArray(nums)||nums.length<min||nums.length>max||nums.some(n=>!Number.isSafeInteger(n)||n<1||n>limit))throw new RangeError(`${id}: ${min}–${max} số nguyên trong 1…${limit} / integers in 1…${limit}. Example: ${JSON.stringify(base.sample)}`);return args;};
  lesson.code=SOURCE[id].split('\n');lesson.debugMode='line-by-line';lesson.sourceLanguage='python';lesson.liveArgs=read;
  lesson.approach=[id===2909?bi('Chọn đỉnh j → lấy số nhỏ nhất ở bên trái và bên phải → kiểm tra hai cạnh phải thấp hơn đỉnh.','Choose peak j → use the smallest value on each side → require both endpoints to be lower than the peak.'):bi('Mở rộng đoạn [left,right] → cập nhật seen → d = số giá trị khác nhau → cộng d².','Extend [left,right] → update seen → d = distinct values → add d².')];
  lesson.statement=id===2909?bi('Chọn i < j < k với nums[i] < nums[j] > nums[k], tìm tổng nhỏ nhất. Không có thì trả −1. Hình: 3–16 số, giá trị 1…10⁸.','Choose i < j < k with nums[i] < nums[j] > nums[k] and minimize their sum. Return −1 if impossible. Visual limits: 3–16 values in 1…10⁸.'):bi('Mỗi đoạn con liên tiếp đóng góp bình phương số giá trị khác nhau. Cộng phần đóng góp của mọi đoạn. Hình: 1–10 số, giá trị 1…100.','Each contiguous subarray contributes its squared distinct count. Sum contributions from all subarrays. Visual limits: 1–10 values in 1…100.');
  lesson.complexity={time:id===2909?'O(n)':'O(n²)',space:'O(n)',note:bi('Không tính lịch sử debug.','Excludes debug history.')};
  lesson.builder=input=>{
    const args=read(input),nums=args[0],n=nums.length,run=traced.builder(JSON.stringify(args));
    const prefixIds=Array(n).fill(null),suffixIds=Array(n).fill(null);let phase=id===2909?'prefix':'subarrays',candidate=null,best=null,peaks=[],range=null,count=null,square=null,ledger=[],previousSeen=[],repeat=null;
    for(let index=0;index<run.steps.length;index++){
      const step=run.steps[index],c=step.catalogLessonView,x=c.locals,source=c.source.trim();let event='step';
      if(id===2909){
        if(source==='prefix[0] = nums[0]'){prefixIds[0]=0;event='prefix';}
        if(source==='prefix[i] = min(prefix[i-1], nums[i])'){prefixIds[x.i]=nums[x.i]<x.prefix[x.i-1]?x.i:prefixIds[x.i-1];event='prefix';}
        if(source==='suffix[n-1] = nums[n-1]'){phase='suffix';suffixIds[n-1]=n-1;event='suffix';}
        if(source==='suffix[i] = min(suffix[i+1], nums[i])'){suffixIds[x.i]=nums[x.i]<=x.suffix[x.i+1]?x.i:suffixIds[x.i+1];event='suffix';}
        if(source==='answer = None')phase='peaks';
        if(source==='for j in range(1, n-1):'&&c.branch){candidate={i:null,j:x.j,k:null,valid:null,total:null};event='peak';}
        if(source==='left = prefix[j-1]')candidate.i=prefixIds[x.j-1];
        if(source==='right = suffix[j+1]')candidate.k=suffixIds[x.j+1];
        if(source==='if left < nums[j] and right < nums[j]:'){candidate.valid=c.branch;event='check';if(!c.branch)peaks=[...peaks,{...candidate,step:index}];}
        if(source==='total = left + nums[j] + right'){candidate.total=x.total;event='sum';peaks=[...peaks,{...candidate,step:index}];}
        if(source==='answer = total'){best={...candidate};event='record';}
      }else{
        if(source==='for left in range(len(nums)):'&&c.branch){range=null;count=null;square=null;repeat=null;event='start';}
        if(source==='seen = set()'){previousSeen=[];event='clear';}
        if(source==='for right in range(left, len(nums)):'&&c.branch){range=[x.left,x.right];count=null;square=null;repeat=null;event='extend';}
        if(source==='seen.add(nums[right])'){repeat=previousSeen.includes(nums[x.right]);event=repeat?'repeat':'insert';previousSeen=[...x.seen];}
        if(source==='distinct = len(seen)'){count=x.distinct;event='count';}
        if(source==='square = distinct * distinct'){square=x.square;event='square';}
        if(source==='answer += square'){event='add';ledger=[...ledger,{left:x.left,right:x.right,distinct:x.distinct,square:x.square,answer:x.answer,step:index}];}
      }
      if(step.final){phase='done';event='done';}
      step.mountainDistinctView={id,nums:[...nums],line:c.line,source,phase,event,branch:c.branch,locals:JSON.parse(JSON.stringify(x)),
        prefix:Array.isArray(x.prefix)?[...x.prefix]:null,suffix:Array.isArray(x.suffix)?[...x.suffix]:null,prefixIds:[...prefixIds],suffixIds:[...suffixIds],
        candidate:candidate?{...candidate}:null,best:best?{...best}:null,peaks:peaks.map(p=>({...p})),range:range?[...range]:null,count,square,seen:Array.isArray(x.seen)?[...x.seen]:[],repeat,
        ledger:ledger.map(row=>({...row})),answer:x.answer??null,final:step.final,result:step.final?run.answer:null};
      step.title=bi(`Dòng ${c.line} · ${event==='done'?'kết quả':event==='add'?`cộng ${x.square}`:event==='record'?`tổng nhỏ nhất ${x.answer}`:id===2909?'tìm bộ ba hình núi':'đếm phần tử khác nhau'}`,`Line ${c.line} · ${event==='done'?'result':event==='add'?`add ${x.square}`:event==='record'?`minimum sum ${x.answer}`:id===2909?'find a mountain triplet':'count distinct values'}`);
    }
    return run;
  };
  return lesson;
}
module.exports={attach};
