'use strict';
const {parseArguments}=require('./catalog-lesson');
const bi=(vi,en)=>({vi,en});

function attach(lesson){
  const execute=lesson.builder;
  function parse(input){
    const args=parseArguments(input,lesson.__catalog),[s,pairs]=args;
    if(typeof s!=='string'||!/^[a-z]{1,18}$/.test(s)||!Array.isArray(pairs)||pairs.length>36||pairs.some(p=>!Array.isArray(p)||p.length!==2||p.some(i=>!Number.isInteger(i)||i<0||i>=s.length)))throw new RangeError('1202: s must contain 1–18 lowercase a–z letters; pairs must contain at most 36 pairs of valid indices. Example: ["dcab",[[0,3],[1,2]]].');
    return args;
  }
  lesson.liveArgs=parse;
  lesson.builder=input=>{
    const [s,pairs]=parse(input),run=execute(input);
    let phase='connect',pairIndex=-1,processed=0,activeIndices=[],letters=null,activeIndex=null,output=null;
    let previousParent=Array.from({length:s.length},(_,i)=>i),findStart=null,previousFind=false;
    const placed=new Set(),collected=new Set(),sortedGroups=new Map();
    for(const step of run.steps){
      const v=step.catalogLessonView,x=v.locals,main=v.frames.find(f=>f.name==='smallestStringWithSwaps')?.locals??x;
      const scope=v.frames.at(-1)?.name??'smallestStringWithSwaps',source=v.source.trim(),inFind=scope==='find';
      const parent=Array.isArray(x.parent)?[...x.parent]:[...previousParent];
      const rootOf=i=>{while(parent[i]!==i)i=parent[i];return i;};
      const bucket=new Map();
      for(let i=0;i<s.length;i++){const root=rootOf(i);if(!bucket.has(root))bucket.set(root,[]);bucket.get(root).push(i);}
      const groups=[...bucket].map(([root,indices])=>({root,indices,color:indices[0]})).sort((a,b)=>a.indices[0]-b.indices[0]);
      let event='step',change=null;
      if(source==='parent = list(range(len(s)))')event='init';
      if(source==='for a,b in pairs:'){
        activeIndex=null;
        if(v.branch){pairIndex++;event='pair';}
        else pairIndex=-1;
      }
      if(source==='parent[find(a)] = find(b)'){
        processed=pairIndex+1;event='union';
        const node=parent.findIndex((p,i)=>p!==previousParent[i]);
        if(node>=0)change={kind:'union',node,before:previousParent[node],after:parent[node]};
      }
      if(source==='groups = {}'){phase='collect';pairIndex=-1;event='groups';}
      if(source==='for i in range(len(s)):'&&v.branch)activeIndex=main.i;
      if(source==='groups.setdefault(find(i),[]).append(i)'){collected.add(main.i);activeIndex=main.i;event='collect';}
      if(source==='answer = list(s)'){output=[...x.answer];activeIndex=null;event='answer-init';}
      if(source==='for indices in groups.values():'&&v.branch){phase='sort';activeIndices=[...main.indices];letters=null;activeIndex=null;event='select-group';}
      if(source==='letters = sorted(s[i] for i in indices)'){
        phase='sort';letters=[...x.letters];event='sort';
        sortedGroups.set(activeIndices[0],{indices:[...activeIndices],letters:[...letters]});
      }
      if(source==='for i,ch in zip(indices,letters):'&&v.branch){phase='place';activeIndex=main.i;event='select-letter';}
      if(source==='answer[i] = ch'){output=[...x.answer];placed.add(main.i);activeIndex=main.i;event='place';change={kind:'place',index:main.i,before:s[main.i],after:main.ch};}
      if(inFind){
        if(!previousFind)findStart=x.i;
        event=source==='parent[i] = parent[parent[i]]'?'compress':v.returning?'root':'find';
        if(event==='compress')change={kind:'compress',node:x.i,before:previousParent[x.i],after:parent[x.i]};
      }
      if(step.final){phase='done';activeIndex=null;event='done';activeIndices=[];letters=null;output=[...run.answer];}
      const findPath=[];
      if(inFind&&Number.isInteger(findStart)){
        let node=findStart;findPath.push(node);
        while(parent[node]!==node){node=parent[node];findPath.push(node);}
      }
      const pair=pairIndex>=0?[...pairs[pairIndex]]:null;
      step.swaps1202View={
        s,pairs:pairs.map(p=>[...p]),phase,event,line:v.line,source,scope,branch:v.branch,returning:v.returning,
        parent,groups:groups.map(g=>({...g,indices:[...g.indices]})),processed,pairIndex,pair,
        find:inFind?{start:findStart,node:x.i,path:findPath,root:v.returning?v.returned:null}:null,
        change,activeIndices:[...activeIndices],letters:letters?[...letters]:null,activeIndex,
        collected:[...collected],placed:[...placed],output:output?[...output]:null,
        sortedGroups:[...sortedGroups.values()].map(g=>({indices:[...g.indices],letters:[...g.letters]})),
        final:step.final,answer:step.final?run.answer:null,
      };
      step.title=event==='done'?bi(`Chuỗi nhỏ nhất: ${run.answer}`,`Smallest string: ${run.answer}`)
        :event==='place'?bi(`Đặt ${main.ch} vào vị trí ${main.i}`,`Place ${main.ch} at index ${main.i}`)
        :event==='sort'?bi('Sắp chữ trong nhóm đang chọn','Sort letters in the selected component')
        :inFind?bi(`find(${findStart}) · dòng ${v.line}`,`find(${findStart}) · line ${v.line}`)
        :event==='union'?bi(`Nối ${pair?.join(' ↔ ')}`,`Connect ${pair?.join(' ↔ ')}`)
        :bi(`Dòng ${v.line} · ${phase==='connect'?'nối vị trí':phase==='collect'?'gom nhóm':'xếp ký tự'}`,`Line ${v.line} · ${phase==='connect'?'connect positions':phase==='collect'?'collect components':'arrange letters'}`);
      previousParent=[...parent];previousFind=inFind&&!v.returning;
    }
    return run;
  };
  lesson.statement=bi('Được đổi chỗ hai vị trí trong mỗi cặp, bao nhiêu lần cũng được. Những vị trí nối gián tiếp cũng đổi chỗ được với nhau. Tạo chuỗi nhỏ nhất theo thứ tự từ điển. Minh họa: 1–18 chữ thường, tối đa 36 cặp.','Swap the two positions in any pair, as often as you like. Indirectly connected positions can also exchange letters. Build the lexicographically smallest string. Visual limit: 1–18 lowercase letters, up to 36 pairs.');
  lesson.approach=[bi('Cùng nhóm nối → đổi chữ tự do. Chữ nhỏ nhất vào vị trí nhỏ nhất.','Connected component → letters can move freely. Put the smallest letter at the smallest index.')];
  lesson.inputLabel=bi('[s, pairs] · chuỗi và các cặp chỉ số từ 0','[s, pairs] · string and zero-based index pairs');
  lesson.debugMode='line-by-line';
  return lesson;
}
module.exports={attach};
