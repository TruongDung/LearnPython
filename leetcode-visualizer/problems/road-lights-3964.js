"use strict";

const bi = (vi,en)=>({vi,en});

module.exports = function attachRoadLights(lesson) {
  lesson.tags = [
    {key:"difference-array", vi:"Mảng hiệu", en:"Difference Array"},
    {key:"prefix-sum", vi:"Tổng tiền tố", en:"Prefix Sum"},
    {key:"greedy", vi:"Tham lam", en:"Greedy"},
  ];
  // Translate only the three headings. Trace and breakpoint lines stay identical.
  lesson.codeVi = lesson.code.map(line=>line.replace(/# Bước (\d+): (.+)$/, (heading,number,name)=>{
    const tag=lesson.tags.find(item=>item.en===name);
    return tag ? `# Bước ${number}: ${tag.vi}` : heading;
  }));
  lesson.codeEn = lesson.code.map(line=>line.replace("# Bước ", "# Step "));
  lesson.titleVi = bi("Số đèn ít nhất để chiếu sáng con đường","Minimum Lights to Illuminate a Road");
  lesson.statement = bi("Đèn ở ô i chiếu sang mỗi bên lights[i] ô. Số 0 là ô không có đèn. Cần thêm ít nhất bao nhiêu đèn bán kính 1 để sáng cả đường?",
    "A lamp at i reaches lights[i] positions on either side. Zero means no lamp. How many radius-one lamps are needed to light the whole road?");
  lesson.defaultInput = "[[0,0,0,1,0,0,0,0]]";
  lesson.inputLabel = bi("Bán kính đèn · [[0,1,0,0]]","Lamp radii · [[0,1,0,0]]");
  lesson.approach = [
    bi("Mỗi đèn đánh dấu +1 ở đầu vùng sáng và −1 ngay sau cuối vùng.",
      "Mark +1 at the first lit cell and −1 just past the last one."),
    bi("Cộng dồn ngay trong diff. Giá trị tại mỗi ô là số đèn có sẵn chiếu tới ô đó.",
      "Take prefix sums in diff to count existing lamps covering each cell."),
    bi("Ô sáng → đi 1 ô. Ô tối → đặt đèn ở ô kế bên phải (hoặc ô cuối đường), rồi đi 3 ô.",
      "Lit → advance one. Dark → place a lamp one cell right, bounded by the road end, then advance three."),
  ];
  lesson.complexity = {time:"O(n)",space:"O(n)",note:bi(
    "Ba lượt quét qua n ô. Bản minh hoạ hỗ trợ tối đa 80 ô.",
    "Three passes over n positions. The visualizer supports up to 80 cells.")};

  const build=lesson.builder, args=lesson.liveArgs;
  lesson.liveArgs = input=>{
    const [lights]=args(input);
    if (!Array.isArray(lights) || !lights.length ||
        lights.some(r=>!Number.isInteger(r) || r<0 || r>lights.length)) {
      throw new RangeError("#3964 · [[0,1,0,0]] · 1 ≤ n ≤ 80 · 0 ≤ lights[i] ≤ n");
    }
    return [lights];
  };

  lesson.builder = input=>{
    const [lights]=lesson.liveArgs(input);
    const run=build(input);
    const placed=[];
    let prefixLength=0;
    for (const step of run.steps) {
      const v=step.catalogLessonView, l=v.locals, source=v.source.trim();
      const n=lights.length;
      if (source==="for i in range(1, n):" && !prefixLength) prefixLength=1;
      if (source==="diff[i] += diff[i - 1]") prefixLength=l.i+1;
      const phase=v.final?"result":l.ans!=null?"greedy":prefixLength?"prefix":"mark";
      const inactive=(source.startsWith("for ") && !v.branch) || source==="ans = 0" || v.final;
      const focus=!inactive && l.i<n ? l.i : null;
      const marker=source==="diff[left] += 1" ? l.left :
        source==="diff[right + 1] -= 1" ? l.right+1 : null;
      // A lamp one cell ahead covers i through i+2, clipped at the last cell.
      if (source==="ans += 1") placed.push(Math.min(l.i+1,n-1));
      const jump=source==="i += 3" ? 3 : source==="i += 1" ? 1 : 0;
      v.road={phase,focus,marker,jump,placed:placed.slice(),coverage:l.diff?.slice(0,prefixLength)??[]};
      step.title=v.final ? bi("Kết quả","Result") :
        phase==="greedy" ? bi("3 · Greedy — Đặt đèn","3 · Greedy — Place lamps") :
        phase==="prefix" ? bi("2 · Prefix Sum — Cộng dồn","2 · Prefix Sum — Count coverage") :
        bi("1 · Difference Array — Đánh dấu vùng sáng","1 · Difference Array — Mark lit intervals");
      step.vars=step.vars.filter(x=>x.name!=="self");
    }
    return run;
  };
};
