'use strict';

const {parseArguments} = require('./catalog-lesson');
const bi = (vi,en)=>({vi,en});
const titles = [
  bi('Bảng tạm ranked','Start the ranked CTE'),
  bi('Ba cột đầu vào','Input columns'),
  bi('Xếp hạng','Rank the policies'),
  bi('Tách theo bang','Partition by state'),
  bi('Điểm cao trước','Highest scores first'),
  bi('Đồng điểm, đồng hạng','Ties share a rank'),
  bi('Đếm từng bang','Count rows per state'),
  bi('Dữ liệu từ Fraud','Read Fraud'),
  bi('Bảng đã xếp hạng','Ranked rows'),
  bi('Các cột kết quả','Output columns'),
  bi('Đọc bảng ranked','Read ranked'),
  bi('Giữ top 5% mỗi bang','Keep the top 5% per state'),
  bi('Sắp xếp kết quả','Sort the result'),
];

module.exports = function attachFraud(lesson) {
  const execute = lesson.builder;
  const code = lesson.code2;
  const entry = lesson.__catalog;
  function read(input) {
    const [tables] = parseArguments(input,entry);
    const rows = tables?.Fraud;
    if (!Array.isArray(rows) || !rows.every(r=>Number.isSafeInteger(r?.policy_id)
        && typeof r.state==='string' && r.state.trim() && Number.isFinite(r.fraud_score))
        || new Set(rows.map(r=>r.policy_id)).size!==rows.length) {
      throw new RangeError('Fraud · policy_id duy nhất, state, fraud_score / Use unique policy_id, state and numeric fraud_score.');
    }
    return [tables];
  }
  Object.assign(lesson,{
    premium:true,sourceLanguage:'sql',code,code2:null,code2Label:null,
    codeLabel:bi('SQL · từng dòng truy vấn','SQL · query walkthrough'),
    statement:bi('Lấy top 5% điểm rủi ro trong từng bang, kể cả đồng hạng.',
      'Find the top 5% of fraud scores in each state, including ties.'),
    inputLabel:bi('Bảng Fraud','Fraud table'),
    complexity:{...lesson.complexity,time:'O(n log n)',space:'O(n)'},
    liveArgs:read,
    builder(input) {
      const args = read(input);
      const {steps:execution,answer} = execute(input);
      const ranked = execution.at(-1).catalogLessonView.locals.ranked;
      // SQL is declarative. Walk the clauses in source order and use the actual
      // SQLite CTE and output rows, not the Python table setup instructions.
      const steps = code.map((source,index)=>{
        const line = index+1, final = line===code.length;
        const rows = final?answer:line<5?args[0].Fraud:ranked.map(({policy_id,state,fraud_score,rk,n})=>({
          policy_id,state,fraud_score,...(line>=6?{rk}:{}),...(line>=7?{n}:{}),
        }));
        const locals = {rows};
        const title = titles[index];
        return {
          codeLines:[line],codeBlock:1,final,arr:[],highlight:[],mark:[],
          title:bi('Dòng '+line+' · '+title.vi,'Line '+line+' · '+title.en),note:bi('',''),
          vars:[{name:'rows',value:rows.length,rawValue:rows.length}],
          fraud3055View:{line},
          catalogLessonView:{id:3055,group:'sql',names:entry.names,args,teaching:entry.teaching,
            line,source,locals,frames:[],objects:[],motion:[],changed:['rows'],oldValues:{},
            final,result:final?answer:null,returning:final,trace:{captured:code.length,truncated:false}},
        };
      });
      return {original:args,answer,steps};
    },
  });
};
