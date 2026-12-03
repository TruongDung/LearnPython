'use strict';
const {runTrace}=require('./wasm-picture-trace');
const bi=(vi,en)=>({vi,en});
const CODE=`class Solution:
    def winnerSquareGame(self, n):
        dp = [False] * (n + 1)
        for i in range(1, n + 1):
            move = 1
            while move * move <= i:
                square = move * move
                remaining = i - square
                if not dp[remaining]:
                    dp[i] = True
                    break
                move += 1
        return dp[n]`;
function parse(input,live=false){
 let raw=input;if(typeof input==='string'){if(input.trim()==='')throw new RangeError('1510: n không được rỗng / empty n.');try{raw=JSON.parse(input);}catch(_){raw=null;}}
 if(Array.isArray(raw)&&raw.length===1)raw=raw[0];const max=live?100000:60;
 if(!Number.isInteger(raw)||raw<1||raw>max)throw new RangeError(`1510: n phải là số nguyên trong [1,${max}] / invalid stone count.`);return raw;
}
function build(input){
 const n=parse(input),native=runTrace({code:CODE,method:'winnerSquareGame',args:[n]}),code=CODE.split('\n'),known=Array(n+1).fill(false),settled=Array(n+1).fill(null),winning=Array(n+1).fill(null);
 if(native.trace.truncated)throw new Error('1510: incomplete Python trace.');
 let i=null,move=null,square=null,remaining=null,opponent=null,options=[];
 const steps=native.events.map((event,index)=>{
  const x=event.locals,line=event.line;
  if(line===3){known[0]=true;settled[0]=index;}
  if(line===4){i=event.branch?x.i:null;move=square=remaining=opponent=null;options=[];}
  if(line===5)move=x.move;
  if(line===6&&event.branch===false){known[x.i]=true;settled[x.i]=index;square=remaining=opponent=null;}
  if(line===7){square=x.square;remaining=opponent=null;}
  if(line===8)remaining=x.remaining;
  if(line===9){opponent=x.dp[x.remaining];options.push({square:x.square,remaining:x.remaining,opponent,step:index});}
  if(line===10){known[x.i]=true;winning[x.i]=x.square;settled[x.i]=index;}
  if(line===12){move=x.move;square=remaining=opponent=null;}
  const v={line,source:code[line-1].trim(),condition:event.branch,final:event.returning,n,i,move,square,remaining,opponent,options:options.map(a=>({...a})),dp:[...x.dp],known:[...known],settled:[...settled],winning:[...winning],answer:event.returning?native.answer:null};
  return{title:bi(`Dòng ${line} · ${v.source}`,`Line ${line} · ${v.source}`),note:bi('',''),arr:[],highlight:[],mark:[],codeLines:[line],final:event.returning,vars:Object.entries(x).map(([name,value])=>({name,value})),stones1510View:v};
 });return{original:[n],answer:native.answer,steps};
}
module.exports={1510:{id:1510,slug:'stone-game-iv',difficulty:'hard',category:{key:'dp',vi:'Quy hoạch động',en:'Dynamic Programming'},title:bi('Stone Game IV','Stone Game IV'),titleVi:bi('Lấy đá chính phương','Remove a square of stones'),statement:bi('Alice đi trước. Mỗi lượt lấy 1, 4, 9, … viên đá. Người tới lượt mà không còn nước đi sẽ thua. Cả hai chơi tối ưu: Alice có thắng không?','Alice moves first. Remove 1, 4, 9, … stones per turn. The player unable to move loses. With optimal play, does Alice win?'),
 defaultInput:[7],inputKind:'positive',inputLabel:bi('n · minh hoạ 1–60 viên','n · visualize 1–60 stones'),singleInput:true,maxInput:60,extraParams:[],debugMode:'line-by-line',sourceLanguage:'python',code:CODE.split('\n'),builder:build,liveArgs:input=>[parse(input,true)],tags:[{key:'game-theory',vi:'Lý thuyết trò chơi',en:'Game Theory'}],
 approach:[bi('dp[i] là trạng thái của người đang tới lượt. Chỉ cần một nước để lại dp[i − square] = False cho đối thủ thì dp[i] = True.','dp[i] describes the player whose turn it is. One move leaving dp[i − square] = False for the opponent makes dp[i] = True.')],complexity:{time:'O(n√n)',space:'O(n)',note:bi('False ban đầu chưa phải kết luận thua: cần thử hết các nước. Minh hoạ tối đa 60 viên; live code hỗ trợ 100.000.','An initial False is provisional until all moves have been checked. Visualization: up to 60 stones; live code supports 100,000.')}}};
