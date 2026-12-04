'use strict';
const {define}=require('./catalog-lesson');
const bi=(vi,en)=>({vi,en});
const SOURCE=`class Solution:
    def sumGame(self, num):
        half = len(num) // 2
        left_sum = right_sum = 0
        left_q = right_q = 0
        for i, ch in enumerate(num):
            if ch == '?':
                if i < half:
                    left_q += 1
                else:
                    right_q += 1
            else:
                if i < half:
                    left_sum += int(ch)
                else:
                    right_sum += int(ch)
        questions = left_q + right_q
        if questions % 2 == 1:
            return True
        fixed2 = 2 * (left_sum - right_sum)
        swing2 = 9 * (right_q - left_q)
        return fixed2 != swing2`;
const traced=define(1927,'Sum Game','string',['1?2?'],true,SOURCE);
function read(input){
  if(typeof input!=='string'||!/^[0-9?]{2,64}$/.test(input)||input.length%2)throw new RangeError('1927: nhập chuỗi chẵn 2–64 ký tự, chỉ gồm 0–9 và ? / enter an even-length string of 2–64 digits or ?. Example: ?3295???');
  return [input];
}
function attach(lesson){
  lesson.code=SOURCE.split('\n');lesson.debugMode='line-by-line';lesson.sourceLanguage='python';lesson.liveArgs=read;
  lesson.approach=[bi('Alice muốn tổng khác nhau; Bob muốn bằng nhau. Số ? lẻ → Alice đi cuối. Số ? chẵn → so 2×chênh lệch với 9×chênh số ô ?.','Alice wants different sums; Bob wants equal sums. Odd ? count → Alice moves last. Even ? count → compare twice the sum gap with nine times the ? count gap.')];
  lesson.statement=bi('Alice đi trước, mỗi lượt thay một ? bằng số 0–9. Hết ?, Alice thắng khi hai tổng khác nhau; Bob thắng khi bằng nhau. Cả hai chơi tối ưu. Minh họa: chuỗi chẵn 2–64 ký tự.','Alice moves first; each turn replaces one ? with a digit 0–9. When no ? remains, different sums mean Alice wins; equal sums mean Bob wins. Both play optimally. Visual limit: even-length strings of 2–64 characters.');
  lesson.builder=input=>{
    const [num]=read(input),run=traced.builder(JSON.stringify([num])),half=num.length/2,scanned=new Set();
    const left=[],right=[];for(let i=0;i<num.length;i++)if(num[i]==='?')(i<half?left:right).push(i);
    const pairs=[],cross=Math.min(left.length,right.length);
    for(let i=0;i<cross;i++)pairs.push({cells:[left[i],right[i]],kind:'mirror'});
    for(const indices of [left.slice(cross),right.slice(cross)])for(let i=0;i+1<indices.length;i+=2)pairs.push({cells:[indices[i],indices[i+1]],kind:'complement'});
    for(const step of run.steps){
      const c=step.catalogLessonView,x=c.locals,source=c.source.trim();let event='step',phase='scan';
      if(source==='for i, ch in enumerate(num):'&&c.branch)event='cell';
      if(source==='ch == \'?\'')event='question';
      if(['left_q += 1','right_q += 1','left_sum += int(ch)','right_sum += int(ch)'].includes(source)){scanned.add(x.i);event=num[x.i]==='?'?'question':'digit';}
      if(source==='questions = left_q + right_q'){event='turns';phase='turns';}
      if(source==='if questions % 2 == 1:'){event='parity';phase='turns';}
      if(source==='fixed2 = 2 * (left_sum - right_sum)'){event='fixed';phase='balance';}
      if(source==='swing2 = 9 * (right_q - left_q)'){event='swing';phase='balance';}
      if(step.final){event='done';phase='done';}
      step.sumGame1927View={num,half,line:c.line,source,event,phase,branch:c.branch,locals:JSON.parse(JSON.stringify(x)),scanned:[...scanned],
        current:x.i??null,leftSum:x.left_sum??null,rightSum:x.right_sum??null,leftQ:x.left_q??null,rightQ:x.right_q??null,questions:x.questions??null,
        fixed2:x.fixed2??null,swing2:x.swing2??null,pairs:step.final&&!run.answer?pairs.map(p=>({...p,cells:[...p.cells]})):[],
        final:step.final,answer:step.final?run.answer:null};
      step.title=bi(`Dòng ${c.line} · ${step.final?(run.answer?'Alice thắng':'Bob thắng'):event==='question'?'đếm ô ?':event==='digit'?'cộng chữ số':phase==='balance'?'kiểm tra cân bằng':'quét hai nửa'}`,`Line ${c.line} · ${step.final?(run.answer?'Alice wins':'Bob wins'):event==='question'?'count ?':event==='digit'?'add digit':phase==='balance'?'check balance':'scan both halves'}`);
    }
    return {...run,original:num};
  };
  return lesson;
}
module.exports={attach};
