"use strict";
const {parseArguments} = require("./catalog-lesson");
const chess = require("../public/chess-trace-2056");

module.exports = function attachChess(lesson) {
  function read(input) {
    const args = parseArguments(input,lesson.__catalog);
    const [pieces,positions] = args;
    if (!Array.isArray(pieces) || !Array.isArray(positions) || pieces.length!==positions.length
        || !pieces.length || pieces.length>4 || pieces.filter(p=>p==="queen").length>1
        || !pieces.every(p=>["rook","bishop","queen"].includes(p))
        || !positions.every(p=>Array.isArray(p) && p.length===2 && p.every(n=>Number.isInteger(n)&&n>=1&&n<=8))
        || new Set(positions.map(String)).size!==pieces.length) {
      throw Error("Cần 1–4 quân, tối đa 1 hậu, các ô khác nhau trên bàn 8×8. / Use 1–4 pieces, at most one queen and distinct squares on an 8×8 board.");
    }
    return args;
  }
  lesson.code=lesson.__catalog.code=chess.source;
  lesson.statement={
    vi:"Mỗi giây, mỗi quân đi một ô hoặc dừng hẳn. Đếm cách chọn đích để không quân nào trùng ô cùng lúc.",
    en:"Each second, move one square or stop for good. Count destination choices with no simultaneous collisions.",
  };
  lesson.approach=[{
    vi:"Thử từng đích, kể cả đứng yên. Lưu cả giây và tọa độ. Nếu trùng cả ba giá trị, bỏ nhánh đó.",
    en:"Try each destination, including staying put. Reject a branch only when two pieces share a row, column and second.",
  }];
  lesson.complexity={time:"O(7 × Mⁿ)",space:"O(7 × n × (M + n))",note:{
    vi:"M là số đích tối đa của một quân. Mỗi đường có 7 mốc thời gian.",
    en:"M is the most destinations for any piece. Each route has 7 time slots.",
  }};
  lesson.liveArgs=read;
  lesson.builder=input=>{
    const args=read(input), run=chess.search(args);
    const at=i=>chess.step(run,i,lesson.__catalog.teaching);
    // Larger boards use the same deterministic replay in the browser. Never
    // serialize hundreds of thousands of full Python variable snapshots.
    const large=args[0].length>2;
    return {original:args,answer:run.answer,chessReplay:large?run.total:null,
      steps:large?[at(0),at(run.total-1)]:Array.from({length:run.total},(_,i)=>at(i))};
  };
};
