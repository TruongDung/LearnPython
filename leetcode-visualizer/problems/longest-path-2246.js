'use strict';
const base=require('./graph')[2246];
const {runTrace}=require('./wasm-picture-trace');
const bi=(vi,en)=>({vi,en});
const CODE=base.code.join('\n');
function parse(input,params={},live=false){
 if(!params||typeof params!=='object'||Array.isArray(params))throw new TypeError('2246: invalid parameters.');
 let parent=input;
 if(typeof input==='string')try{parent=JSON.parse(input);}catch(_){parent=null;}
 const max=live?100000:15,n=parent?.length??0,s=params.labels??'abacbe';
 if(!Array.isArray(parent)||n<1||n>max||parent[0]!==-1||!Array.from(parent).every((p,i)=>Number.isInteger(p)&&(i===0||p>=0&&p<n&&p!==i))||typeof s!=='string'||s.length!==n||!/^[a-z]+$/.test(s))throw new RangeError(`2246: cần cây 1–${max} node, parent[0] = -1 và một chữ a–z cho mỗi node / invalid tree or labels.`);
 const children=Array.from({length:n},()=>[]);for(let i=1;i<n;i++)children[parent[i]].push(i);
 const reached=[0];for(let i=0;i<reached.length;i++)for(const child of children[reached[i]])reached.push(child);
 if(reached.length!==n)throw new RangeError('2246: parent phải là một cây liên thông, gốc 0 / parent must be connected to root 0.');
 return{parent:[...parent],s,children};
}
function build(input,params={}){
 const {parent,s,children}=parse(input,params),native=runTrace({code:CODE,method:'longestPath',args:[parent,s]}),code=CODE.split('\n'),n=parent.length;
 if(native.trace.truncated)throw new Error('2246: incomplete Python trace.');
 const paths=Array.from({length:n},(_,i)=>[i]),done=new Set(),history=[];
 let first=[],second=[],candidate=null,armsReady=false,active=null,best=null,bestLength=0;
 const steps=native.events.map((event,index)=>{
  const x=event.locals,line=event.line,final=event.returning;
  if(line===13){best=[0];bestLength=1;}
  if(line===14&&event.branch){armsReady=false;candidate=null;active=x.node;}
  if(line===15){first=[];second=[];armsReady=true;}
  if(line===16&&event.branch)candidate=null;
  if(line===19)candidate=[...paths[x.child]];
  if(line===21){second=[...first];first=[...paths[x.child]];}
  if(line===23)second=[...paths[x.child]];
  if(line===24){paths[x.node]=[x.node,...first];done.add(x.node);}
  if(line===25){const through=[...first].reverse().concat(x.node,second);history.push({node:x.node,path:through,step:index});if(x.answer>bestLength){best=[...through];bestLength=x.answer;}}
  const phase=line<=6?'build':line<=11?'order':'dp',node=phase==='build'?line>=5&&!(line===5&&event.branch===false)?x.node??null:null:phase==='order'?line>=9?x.node??null:null:line>=14&&line<=25&&!(line===14&&event.branch===false)?x.node??null:null;
  const child=phase==='dp'&&line>=16&&line<=23&&!(line===16&&event.branch===false)?x.child??null:null;
  const view={line,source:code[line-1].trim(),condition:event.branch,final,parent:[...parent],s,children:children.map(a=>[...a]),builtChildren:(x.children??[]).map(a=>[...a]),phase,node:final?null:node,child,
   order:[...(x.order??[])],stack:[...(x.stack??[])],down:x.down?[...x.down]:null,done:[...done],first:armsReady?[...first]:[],second:armsReady?[...second]:[],
   longest:armsReady?x.longest??null:null,secondLength:armsReady?x.second??null:null,candidate:candidate?[...candidate]:null,
   returnedPath:line>=24&&node!==null?[...paths[node]]:null,best:best?[...best]:null,answer:x.answer??null,history:history.map(h=>({...h,path:[...h.path]})),active};
  return{title:bi(`Dòng ${line} · ${view.source}`,`Line ${line} · ${view.source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[line],final,
   vars:Object.entries(x).map(([name,value])=>({name,value})),longestPath2246View:view};
 });
 return{original:parent,answer:native.answer,steps};
}
module.exports={2246:{...base,inputLabel:bi('parent · JSON · 1–15 node','parent · JSON · 1–15 nodes'),debugMode:'line-by-line',code:CODE.split('\n'),builder:build,
 liveArgs:(input,params)=>{const p=parse(input,params,true);return[p.parent,p.s];},
 approach:[bi('Mỗi node giữ hai nhánh con dài nhất có chữ khác nó. Ghép hai nhánh để cập nhật best, nhưng chỉ trả một nhánh dài nhất lên cha.','Keep the two longest child arms whose labels differ from the current node. Join both to update best, but return only the longest arm to the parent.')],
 complexity:{time:'O(n)',space:'O(n)',note:bi('Postorder dùng stack, không giới hạn bởi độ sâu đệ quy. Minh hoạ tối đa 15 node; live code hỗ trợ 100.000 node.','Iterative postorder avoids recursion-depth limits. Visualization: up to 15 nodes; live code accepts 100,000 nodes.')}}};
