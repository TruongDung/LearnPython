'use strict';
const {defineEasy}=require('./easy-lesson');const lessons={};
const ideas=require('./guided-ideas');
const {attachGardenReplay}=require('./garden-2234-replay');
for(const entry of require('./guided-2000-3000.json')){
 if(entry.id===2088){lessons[2088]=require('./fertile-pyramids-2088')(entry);continue;}
 const options={engine:entry.engine,harness:entry.harness,prelude:entry.prelude,method:entry.method,names:entry.names,kinds:entry.kinds,answerKind:entry.returnKind||undefined,difficulty:entry.difficulty,focus:entry.focus,description:entry.description,reference:entry.reference,stateClasses:entry.classes||[],objectClasses:(entry.classes||[]).filter(name=>name!=='Solution'),captureClasses:entry.captureClasses||[],exposeState:true,traceOptions:{maxEvents:entry.maxEvents||12000},teachingMode:'guided',provenance:entry.provenance};
 if(entry.id===2066||entry.id===2072)options.prelude+='\nquery = '+JSON.stringify(entry.reference);
 if(entry.id===2234){options.engine='wasm';options.prelude='from bisect import bisect_right';options.maxArrayLength=12;options.scene={compact:true,debug:true,kind:'gardens'};options.guide='Complete gardens closest to target, then raise the minimum of the remaining gardens.';}
 if(entry.id===2076){options.scene={compact:true,debug:true,kind:'restricted-friends'};}
 if(entry.id===2073)options.maxArrayLength=100;
 if(entry.id===2255)options.maxArrayLength=100;
 if(entry.id===2330)options.guide='Compare opposite letters. Each mismatched pair costs one change. Stop at the third mismatch.';
 if(entry.id===2530)options.guide='Score the largest number, then push one third rounded up back into the heap.';
 if(entry.id===2208)options.guide='Halve the largest number to get the biggest reduction each turn. Stop at half the original sum.';
 const lesson=defineEasy(entry.id,entry.title,entry.group,entry.sample,entry.expected,entry.code,ideas[entry.id]||entry.guideVi,'Xem các vòng lặp và kích thước trạng thái trong code','Không tính lịch sử mô phỏng',options);
 if(entry.engine==='javascript'){
  lesson.codeLabel={vi:'JavaScript · chạy thật · đồng hồ ảo',en:'JavaScript · actual execution · virtual clock'};
  lesson.code2=['// Clock ảo bắt đầu ở 0 ms; callbacks và cách gọi của ví dụ.','async function demo(args) {',...entry.harness.split('\n').map(line=>'    '+line),'}','demo('+JSON.stringify(entry.sample)+');'];
  lesson.code2Label={vi:'Ví dụ gọi hàm · callback được sử dụng',en:'Example invocation · bundled callbacks'};
 }
 if(/import pandas|pd\.DataFrame/.test(entry.code))lesson.codeLabel={vi:'Python · Pandas · từng bước trên bảng',en:'Python · Pandas · table operations'};
 lesson.liveEditorDisabled=true;
 lesson.sourceLanguage=entry.engine==='javascript'?'javascript':'python';
 if(entry.id===2234)attachGardenReplay(lesson);
 lessons[entry.id]=lesson;
}
for(const id of [2909,2913])require('./mountain-distinct-2909-2913').attach(lessons[id]);
require('./array-lookup-pictures').attachReplacement(lessons[2295]);
require('./budget-range-2557').attachBudgetRange(lessons[2557]);
require('./alternating-subarray-2036').attachAlternatingSubarray(lessons[2036]);
require('./beautiful-subarrays-2588').attachBeautifulSubarrays(lessons[2588]);
require('./count-prefixes-2255').attachCountPrefixes(lessons[2255]);
require('./encoded-strings-2060').attachEncodedStrings(lessons[2060]);
require("./cleaning-robot-2061")(lessons[2061]);
require("./vowel-substrings-2062")(lessons[2062]);
require('./vowels-2063').attachVowels2063(lessons[2063]);
require("./store-capacity-2064")(lessons[2064]);
require("./account-balance-2066")(lessons[2066]);
require("./equal-count-2067")(lessons[2067]);
require("./almost-equivalent-2068")(lessons[2068]);
require("./walking-robot-2069")(lessons[2069]);
require("./task-assignment-2071")(lessons[2071]);
require("./winner-university-2072")(lessons[2072]);
require("./buy-tickets-2073")(lessons[2073]);
require("./even-groups-2074")(lessons[2074]);
require("./slanted-text-2075")(lessons[2075]);
require("./restricted-friends-2076")(lessons[2076]);
require("./maze-triangles-2077")(lessons[2077]);
require('./appeal-2262').attachAppeal2262(lessons[2262]);
require("./kth-distinct-2053")(lessons[2053]);
require("./plates-between-candles-2055")(lessons[2055]);
require('./chess-2056')(lessons[2056]);
require("./smallest-equal-2057")(lessons[2057]);
require('./divisible-pairs-2183').attachDivisiblePairs(lessons[2183]);
require('./halve-array-2208')(lessons[2208]);
require('./max-score-2530')(lessons[2530]);
require('./mirror-2330')(lessons[2330]);
module.exports=lessons;
