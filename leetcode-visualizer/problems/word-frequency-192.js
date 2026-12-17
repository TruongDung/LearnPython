'use strict';

const {define,parseArguments} = require('./catalog-lesson');
const bi = (vi,en)=>({vi,en});
const python = `class Solution:
    def frequency(self, text):
        words = text.split()
        counts = {}
        for word in words:
            counts[word] = counts.get(word, 0) + 1

        pairs = list(counts.items())
        pairs.sort(key=lambda p: (-p[1], p[0]))
        return pairs`;

const shell = [
  "LC_ALL=C tr -s '[:space:]' '\\n' < words.txt |",
  "sed '/^$/d' |",
  'LC_ALL=C sort |',
  'uniq -c |',
  'LC_ALL=C sort -k1,1nr -k2,2 |',
  "awk '{print $2, $1}'",
];

const sample = 'the day is sunny the the\nthe sunny is is';
const expected = [['the',4],['is',3],['sunny',2],['day',1]];
const lesson = define(192,'Word Frequency','shell',[sample],expected,python,{
  time:'O(n + u log u)',space:'O(n + u)',reference:shell.join('\n'),
  vi:'Đếm số lần xuất hiện của từng từ',
});
const build = lesson.builder;
const read = input=>{
  // Also accept the original JSON argument list for multiline input.
  const args = parseArguments(typeof input==='string' && input.trimStart().startsWith('[')
    ? input : JSON.stringify([input]),lesson.__catalog);
  if (typeof args[0]!=='string') throw new TypeError('Nhập văn bản / Enter text');
  return args;
};

const pythonLabels = {
  3:bi('Tách từ','Split words'),
  4:bi('Tạo bộ đếm','Initialize counts'),
  5:bi('Đọc từ','Read word'),
  6:bi('Cộng 1','Add one'),
  8:bi('Ghép từ và số lần','Pair words and counts'),
  9:bi('Xếp theo số lần','Rank by count'),
  10:bi('Kết quả','Result'),
};
function buildPython(input) {
  const run = build(JSON.stringify(read(input)));
  let processed = 0;
  for (const step of run.steps) {
    const {line,branch} = step.catalogLessonView;
    const reading = line===5 && branch;
    const active = reading || line===6 ? processed : null;
    if (line===6) processed++;
    const label = line===5 && !branch ? bi('Đã đọc hết','All words read') : pythonLabels[line];
    step.title = bi('Dòng '+line+' · '+label.vi,'Line '+line+' · '+label.en);
    step.frequency192View = {processed,active,ranked:line>=9};
    step.vars = step.vars.filter(v=>v.name!=='self' && v.name!=='text');
  }
  return run;
}

// Each snapshot represents stdout from one command, never executable user input.
function buildShell(input) {
  const [text] = read(input);
  const split = text.replace(/[ \t\n\v\f\r]+/g,'\n').split('\n');
  if (split.at(-1)==='') split.pop();
  const words = split.filter(Boolean);
  const compare = (a,b)=>Buffer.compare(Buffer.from(a),Buffer.from(b));
  const sorted = [...words].sort(compare);
  const groups = [];
  for (const word of sorted) {
    if (groups.at(-1)?.[0]===word) groups.at(-1)[1]++;
    else groups.push([word,1]);
  }
  const answer = [...groups].sort(([a,m],[b,n])=>n-m || compare(a,b));
  const outputs = [split,words,sorted,groups,answer,answer];
  const labels = [
    bi('Mỗi từ một dòng','One word per line'),bi('Bỏ dòng trống','Drop empty lines'),
    bi('Đưa từ giống nhau về cạnh nhau','Place identical words together'),
    bi('Đếm các dòng liền nhau','Count adjacent rows'),
    bi('Xếp theo số lần','Rank by count'),bi('In từ rồi đến số lần','Print word then count'),
  ];
  const steps = outputs.map((output,i)=>({
    arr:[],codeBlock:2,codeLines:[i+1],final:i===shell.length-1,vars:[],
    title:bi('Lệnh '+(i+1)+' · '+labels[i].vi,'Command '+(i+1)+' · '+labels[i].en),
    note:bi('',''),frequency192View:{text,words,output,ranked:i>=4},
  }));
  return {original:[text],answer,steps};
}

const pyLabel = bi('Python · từng dòng','Python · line by line');
const shLabel = bi('Shell · mô phỏng','Shell · simulation');
Object.assign(lesson,{
  codeLabel:pyLabel,code2Label:shLabel,liveArgs:read,builder:buildPython,builder2:buildShell,
  extraParams:[{key:'approach',type:'select',default:1,label:bi('Chế độ','Mode'),
    options:[{value:1,label:pyLabel},{value:2,label:shLabel}]}],
  inputLabel:bi('words.txt · văn bản hoặc ["…"]','words.txt · text or ["…"]'),
  preserveInputWhitespace:true,allowEmptyInput:true,
  statement:bi('Đếm từng từ trong words.txt. In từ xuất hiện nhiều nhất trước.',
    'Count each word in words.txt. Print the most frequent first.'),
  approach:[bi('Tách từ → đếm → xếp giảm dần. Nếu bằng nhau, xếp A–Z.',
    'Split → count → rank by frequency. Break ties A–Z.')],
  complexity:{time:'O(n + u log u)',space:'O(n + u)',note:bi('n từ, u từ khác nhau.','n words, u distinct words.')},
  complexity2:{time:'O(n log n)',space:'O(n)',note:bi('Mô phỏng pipeline Shell.','Simulated Shell pipeline.')},
});

module.exports = lesson;
