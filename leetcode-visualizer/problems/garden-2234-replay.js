'use strict';
const {parseArguments}=require('./catalog-lesson');
const bi=(vi,en)=>({vi,en});
function attachGardenReplay(lesson){
 const execute=lesson.builder;
 lesson.builder=input=>{
  const args=parseArguments(input,lesson.__catalog),[flowers,budget,target,full,partial]=args;
  if(!Array.isArray(flowers)||!flowers.length||flowers.length>12||flowers.some(n=>!Number.isInteger(n)||n<1||n>100000)||!Number.isInteger(budget)||budget<0||budget>1e10||[target,full,partial].some(n=>!Number.isInteger(n)||n<1||n>100000))throw Error('#2234: 1–12 vườn, flowers/target/full/partial trong [1,10⁵], newFlowers trong [0,10¹⁰] / 1–12 gardens, flowers/target/full/partial in [1,10⁵], newFlowers in [0,10¹⁰].');
  const order=flowers.map((_,i)=>i).sort((a,b)=>Math.min(flowers[a],target)-Math.min(flowers[b],target)||a-b),n=flowers.length;
  function plan(lastIncomplete,level){
   const after=[...flowers],added=Array(n).fill(0);let fullSpent=0,partialSpent=0;
   order.forEach((id,q)=>{after[id]=Math.max(flowers[id],q>lastIncomplete?target:level);added[id]=after[id]-flowers[id];if(q>lastIncomplete)fullSpent+=added[id];else partialSpent+=added[id];});
   const complete=after.filter(value=>value>=target).length,unfinished=after.filter(value=>value<target),minimum=unfinished.length?Math.min(...unfinished):0,used=fullSpent+partialSpent,score=complete*full+minimum*partial;
   if(used>budget||after.some((value,i)=>value<flowers[i]))throw Error('Garden witness exceeds its planting budget');
   return{after,added,complete,minimum,score,used,remaining:budget-used,fullSpent,partialSpent,lastIncomplete,level};
  }
  const clone=value=>value&&{...value,after:[...value.after],added:[...value.added]};
  const run=execute(input);let trial=null,best=null,search=null,knownCost=0,alternatives=[];
  for(const step of run.steps){
   const v=step.catalogLessonView,x=v.locals;
   if(v.line===15)knownCost=x.i;
   if(v.line===19&&v.branch===true){search=null;trial=null;}
   if(v.line===20)search={lastIncomplete:x.i,count:x.j,budget:x.leftFlowers,base:x.flowers[x.j-1],cost:x.cost[x.j-1]};
   if(v.line===21){trial=plan(x.i,x.minIncomplete);if(trial.score!==(n-1-x.i)*full+x.minIncomplete*partial)throw Error('Garden trial score mismatch');}
   if(v.line===22&&(!best||trial.score>best.score))best=clone(trial);
   if(v.final&&v.line===8)best=plan(-1,0);
   if(v.final&&v.line===10){const all=plan(-1,0),keep=plan(0,target-1);alternatives=[{name:'all',...all},{name:'keep',...keep}];best=clone(all.score>=keep.score?all:keep);}
   if(v.final&&(!best||best.score!==v.result))throw Error('Garden optimum witness does not match returned beauty');
   const phase=v.final?'result':v.line<=10?'sort':v.line<=15?'cost':'trial';
   v.garden2234={phase,sorted:v.line>=6,order:v.line>=6?[...order]:flowers.map((_,i)=>i),knownCost,trial:clone(trial),best:clone(best),search:search&&{...search},alternatives:alternatives.map(value=>({...clone(value),name:value.name}))};
  }
  return run;
 };
 lesson.statement=bi('Trồng thêm tối đa newFlowers hoa. Mỗi vườn có ít nhất target hoa được full điểm; phần chưa đủ góp min số hoa × partial. Nếu mọi vườn đã đủ, phần partial bằng 0. Mô phỏng: 1–12 vườn.', 'Plant at most newFlowers additional flowers. Each garden reaching target earns full points; incomplete gardens contribute their minimum flower count × partial. If every garden is complete, the partial term is zero. Visual limit: 1–12 gardens.');
 lesson.approach=[bi('Sắp xếp để hoàn thành các vườn gần target trước.','Sort to complete gardens closest to target first.'),bi('Hoa còn lại nâng các vườn thấp nhất lên cùng mức.','Use remaining flowers to raise the lowest gardens together.'),bi('So sánh điểm đầy vườn và điểm sàn chưa đủ.','Compare completed-garden points and the incomplete minimum bonus.')];
 lesson.complexity={time:'O(n log n)',space:'O(n)',note:bi('Không tính các phương án và lịch sử dùng để vẽ hình.','Excludes witness arrangements and replay history.')};
}
module.exports={attachGardenReplay};
