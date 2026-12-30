'use strict';
const {defineEasy}=require('./easy-lesson');
const {attachPalindromicReplay}=require('./palindromic-4053-replay');
const {attachDeletionReplay}=require('./deletion-4123-replay');const lessons={};
for(const entry of require('./guided-4000-5000.json')){
 const options={engine:entry.engine,harness:entry.harness,prelude:entry.prelude,method:entry.method,names:entry.names,kinds:entry.kinds,answerKind:entry.returnKind||undefined,difficulty:entry.difficulty,focus:entry.focus,description:entry.description,reference:entry.reference,stateClasses:entry.classes||[],objectClasses:(entry.classes||[]).filter(name=>name!=='Solution'),captureClasses:entry.captureClasses||[],exposeState:true,traceOptions:{maxEvents:entry.maxEvents||12000},teachingMode:'guided',scene:entry.scene||{compact:true,debug:true},guide:entry.guideEn,provenance:entry.provenance};
 if(entry.id===4069)options.traceOptions.maxEvents=20000; // 80 days, 6 lines per pair
 if(entry.id===4024)options.maxArrayLength=100;
 if(entry.id===4123)options.maxArrayLength=80;
 if(entry.id===4053){options.engine='wasm';options.prelude='';options.maxArrayLength=6;}
 const lesson=defineEasy(entry.id,entry.title,entry.group,entry.sample,entry.expected,entry.code,entry.guideVi,'Xem các vòng lặp và kích thước trạng thái trong code','Không tính lịch sử mô phỏng',options);
 lesson.liveEditorDisabled=true;
 lesson.sourceLanguage='python';
 if(entry.id===4001){
  delete lesson.code2;
  delete lesson.code2Label;
  lesson.statement={
   vi:'Gộp hai dãy [thời điểm, giá trị] theo thời gian tăng dần. Tại mỗi mốc, cộng giá trị của hai dãy. Nếu thiếu, dùng giá trị kế tiếp trong dãy đó, hoặc 0 nếu đã hết.',
   en:'Merge two sorted series of [time, value] pairs. At each distinct time, add the two values. For a missing sample use the next one in that series, or 0 if it has ended.'
  };
  lesson.approach=[
   {vi:'So sánh hai mốc ở i và j.',en:'Compare the times at i and j.'},
   {vi:'Ghi tổng ở mốc nhỏ hơn. Chỉ tiến con trỏ tại mốc đó.',en:'Write the sum at the earlier time. Advance only the pointer at that time.'},
   {vi:'Trùng mốc thì tiến cả hai. Hết một dãy thì chép phần còn lại.',en:'Advance both on a tie. Copy the remaining samples when one series ends.'}
  ];
  lesson.complexity={time:'O(m + n)',space:'O(1)',note:{vi:'Mỗi con trỏ đi qua dãy một lần. Không tính mảng kết quả.',en:'Each pointer crosses its series once. Output storage excluded.'}};
  const build=lesson.builder;
  lesson.builder=input=>{
   for (const series of lesson.liveArgs(input)){
    if (!Array.isArray(series) || !series.every((pair,i)=>Array.isArray(pair) && pair.length===2 &&
       pair.every(Number.isSafeInteger) && (!i || series[i-1][0]<pair[0]))) {
     throw new Error('Cần các cặp [thời điểm, giá trị] nguyên, thời điểm tăng dần / Use integer [time, value] pairs with strictly increasing times.');
    }
   }
   return build(input);
  };
 }
 if(entry.id===4002) require("./valid-sequences-4002")(lesson);
 if(entry.id===4004) require("./balance-ring-4004")(lesson);
 if(entry.id===4005) require("./equal-array-4005")(lesson);
 if(entry.id===4006) require("./valid-prefixes-4006")(lesson);
 if(entry.id===4007) require("./widest-fence-4007")(lesson);
 require("./guided-replays-4008-4024")(lesson);
 if(entry.id===4041) require("./subset-sum-4041")(lesson);
 if(entry.id===4069 || entry.id===4110) require("./trading-subsequence-lessons")(lesson);
 if(entry.id===4053)attachPalindromicReplay(lesson);
 if(entry.id===4123){
  lesson.statement={vi:'Mỗi lần xóa một đoạn liên tiếp dài ít nhất 2; phí bằng tổng hai đầu. Nối phần còn lại và tìm tổng phí nhỏ nhất để xóa hết. Mô phỏng: 2–80 số nguyên.',en:'Delete a contiguous segment of at least 2 items, paying the sum of its endpoints. Join the remaining items and minimize the total cost to delete everything. Visualization: 2–80 integers.'};
  lesson.complexity={time:'O(n)',space:'O(1)',note:{vi:'Không tính lịch sử và đường đi dùng để vẽ hình.',en:'Excludes replay snapshots and paths used for drawing.'}};
  delete lesson.code2; delete lesson.code2Label;
  attachDeletionReplay(lesson);
 }
 lessons[entry.id]=lesson;
}
require('./greedy-steps').attachRoutes(lessons);
module.exports=lessons;
