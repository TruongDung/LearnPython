"use strict";

// Shared by the solver and the browser. A large search can execute over
// half a million statements. Store the move indices, not copies of 8x8 boards.
const chessTrace2056 = (() => {
  const source = `class Solution:
    def countCombinations(self, pieces, positions):
        straight = [(1,0), (-1,0), (0,1), (0,-1)]
        diagonal = [(1,1), (1,-1), (-1,1), (-1,-1)]
        dirs = dict(rook=straight, bishop=diagonal,
                    queen=straight + diagonal)
        paths = []
        for piece, (r, c) in zip(pieces, positions):
            choices = []
            for dr, dc in [(0, 0)] + dirs[piece]:
                for d in range(1, 8):
                    x, y = r + dr*d, c + dc*d
                    if not (1 <= x <= 8 and 1 <= y <= 8):
                        break
                    path = set()
                    for t in range(1, 8):
                        k = min(t, d)
                        path.add((t, r + dr*k, c + dc*k))
                    choices.append(path)
                    if dr == dc == 0:
                        break
            paths.append(choices)

        count = 0
        def dfs(i, used):
            nonlocal count
            if i == len(pieces):
                count += 1
                return
            for path in paths[i]:
                if not used.isdisjoint(path):
                    continue
                dfs(i + 1, used | path)

        dfs(0, set())
        return count`.split("\n");

  const straight = [[1,0],[-1,0],[0,1],[0,-1]];
  const diagonal = [[1,1],[1,-1],[-1,1],[-1,-1]];
  const directions = {rook:straight, bishop:diagonal, queen:[...straight,...diagonal]};
  const square = (r,c) => (r-1)*8+c-1;
  const coords = s => [Math.floor(s/8)+1, s%8+1];

  function search(args) {
    const [pieces, positions] = args;
    const paths = [], prep = [], landmarks = {};
    const emit = (line, values={}) => prep.push({line, ...values});
    for (const line of [3,4,5,6,5,7]) emit(line);
    for (const [i,piece] of pieces.entries()) {
      const [r,c] = positions[i], choices = [];
      const add = (line, move={}) => emit(line, {i, size:choices.length, ...move});
      add(8); add(9);
      for (const [dr,dc] of [[0,0],...directions[piece]]) {
        add(10,{dr,dc});
        let stopped = false;
        for (let d=1; d<=7; d++) {
          const x=r+dr*d, y=c+dc*d;
          const move = {dr,dc,d,x,y};
          add(11,{dr,dc,d}); add(12,move); add(13,move);
          if (x<1 || y<1 || x>8 || y>8) {
            add(14,move); stopped=true; break;
          }
          const path = [square(r,c)];
          add(15,move);
          for (let t=1; t<=7; t++) {
            const k = Math.min(t,d);
            add(16,{...move,t});
            add(17,{...move,t,k});
            path.push(square(r+dr*k,c+dc*k));
            add(18,{...move,t,k});
          }
          add(16,{...move,t:7,k:d});
          choices.push(path);
          add(19,move); add(20,move);
          if (!dr && !dc) {add(21,move); stopped=true; break;}
        }
        if (!stopped) add(11,{dr,dc,d:7});
      }
      add(10); paths.push(choices); add(22);
    }
    emit(8); emit(24); emit(25); emit(35);
    // Five bits per move (0 = unassigned), plus the DFS depth and line.
    const combinations = paths.reduce((n,p)=>n*p.length,1);
    const records = new Uint32Array(2 * (12*combinations + 16));
    let length=0, count=0;
    const jumps = {hit:[], valid:[]};
    function save(line,i,moves) {
      records[length++] = (moves << 9) | (i << 6) | line;
      records[length++] = count;
    }
    const pick = (moves,i) => ((moves >>> (i*5)) & 31)-1;
    function conflict(i,moves) {
      const path = paths[i][pick(moves,i)];
      for (let t=1; t<=7; t++) {
        for (let j=0; j<i; j++) {
          if (paths[j][pick(moves,j)][t] === path[t]) return {t,j,cell:path[t]};
        }
      }
      return null;
    }
    function dfs(i,moves) {
      save(27,i,moves);
      if (i===pieces.length) {
        count++;
        jumps.valid.push(prep.length + length/2);
        save(28,i,moves); save(29,i,moves);
        return;
      }
      for (let j=0; j<paths[i].length; j++) {
        const next = moves | ((j+1) << (i*5));
        save(30,i,next);
        const hit = conflict(i,next);
        if (hit) jumps.hit.push(prep.length + length/2);
        save(31,i,next);
        if (hit) save(32,i,next);
        else {
          if (i===1 && !landmarks.swap && paths[0][pick(next,0)][1]===paths[1][0][0]
              && paths[1][j][1]===paths[0][0][0]) landmarks.swap = prep.length + length/2;
          save(33,i,next);
          dfs(i+1,next);
        }
      }
      save(30,i,moves);
    }
    dfs(0,0); save(36,0,0);
    if (length>records.length) throw Error("Chess trace capacity exceeded");
    const total = prep.length+length/2;
    function frame(index) {
      const offset = 2*(index-prep.length);
      if (offset<0) return {...prep[index],count:0};
      const key=records[offset], line=key&63, i=(key>>>6)&7, code=key>>>9;
      const selected = paths.map((_,j)=>pick(code,j));
      const hit = line===31 || line===32 ? conflict(i,code) : null;
      return {line,i,selected,count:records[offset+1],hit};
    }
    return {args,paths,prep,frame,jumps,landmarks,total,answer:count};
  }

  function step(run,index,teaching) {
    const f=run.frame(index), {line,i,selected}=f;
    const final=index===run.total-1;
    const values = {};
    if (line>=24) values.count=f.count;
    if (i!==undefined && !final) {
      if (selected) {
        values.i=i;
        values.destinations=selected.flatMap((m,j)=>m<0?[]:[coords(run.paths[j][m][7])]);
      } else {
        values.piece=run.args[0][i];
        for (const k of ["dr","dc","d","x","y","t","k"]) if (k in f) values[k]=f[k];
        if (line>=9) values["len(choices)"]=f.size;
      }
    }
    const vars=Object.entries(values).map(([name,value])=>({name,value,rawValue:value}));
    const label = line<=7 ? ["Hướng đi","Directions"] : line<=22 ? ["Tạo đường đi","Build paths"]
      : final ? ["Kết quả","Result"] : f.hit ? ["Trùng ô","Collision"]
      : line===28 ? ["Ghi nhận một cách","Count a combination"] : ["Thử tổ hợp","Try combinations"];
    return {
      codeLines:[line],codeBlock:1,final,arr:[],vars,
      title:{vi:`Dòng ${line} · ${label[0]}`,en:`Line ${line} · ${label[1]}`},note:{vi:"",en:""},
      catalogLessonView:{id:2056,group:"backtracking",names:["pieces","positions"],args:run.args,
        locals:values,source:source[line-1],line,final,branch:null,changed:[],oldValues:{},objects:[],frames:[],
        teaching,trace:{truncated:false},result:final?run.answer:null,chessIndex:index},
    };
  }
  return {source,search,step,coords,square};
})();
if (typeof module !== "undefined") module.exports = chessTrace2056;
