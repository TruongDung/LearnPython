"use strict";

const bi = (vi, en) => ({ vi, en });
const captions = {
  3: bi("Đo kích thước phòng", "Read the room dimensions"),
  4: bi("Bốn hướng theo chiều kim đồng hồ", "Four directions in clockwise order"),
  5: bi("Bắt đầu ở góc trên trái, nhìn sang phải", "Start at the top left facing right"),
  6: bi("Tạo tập trạng thái", "Start the set of states"),
  7: bi("Chưa dọn ô nào", "No cells cleaned yet"),
  9: bi("Đã ở ô này theo hướng này chưa?", "Visited this cell facing this direction before?"),
  10: bi("Ghi nhớ vị trí và hướng", "Save the position and direction"),
  11: bi("Dọn một ô mới", "Clean a new cell"),
  13: bi("Lấy hướng di chuyển", "Read the movement direction"),
  14: bi("Tìm ô phía trước", "Find the next cell"),
  15: bi("Ô phía trước có trong phòng?", "Is the next cell inside the room?"),
  17: bi("Có thể đi thẳng?", "Can the robot move forward?"),
  18: bi("Tiến một ô", "Advance one cell"),
  20: bi("Xoay phải 90° tại chỗ", "Turn 90° clockwise in place"),
  22: bi("Đếm các ô đã dọn", "Count distinct cleaned cells"),
};

module.exports = function configure(lesson) {
  const { liveArgs, builder } = lesson;
  lesson.titleVi = bi("Số ô robot đã dọn", lesson.title.en);
  lesson.inputLabel = bi("[room] · 0 trống, 1 vật cản", "[room] · 0 open, 1 obstacle");
  lesson.statement = bi(
    "Robot bắt đầu ở góc trên trái, hướng sang phải. Nó đi thẳng, gặp tường hoặc vật cản thì xoay phải 90°. Đếm số ô khác nhau đã dọn.",
    "The robot starts at the top left facing right. It moves straight and turns 90° clockwise when blocked. Count the distinct cells it cleans.",
  );
  lesson.approach = [
    bi(
      "Mỗi ô chỉ được tính một lần, dù robot đi qua nhiều lần.",
      "Count each cell once, even on a return visit.",
    ),
    bi(
      "Khi cả vị trí và hướng lặp lại, robot sẽ đi theo đường cũ.",
      "Repeating both position and direction guarantees the same route will repeat.",
    ),
  ];
  lesson.complexity = {
    time: "O(m × n)",
    space: "O(m × n)",
    note: bi("Mỗi ô có tối đa bốn hướng cần xét.", "Each cell has at most four directions to check."),
  };
  lesson.liveArgs = (input) => {
    const [room] = liveArgs(input);
    if (
      !Array.isArray(room) ||
      room[0]?.[0] !== 0 ||
      !room.every(
        (row) =>
          Array.isArray(row) &&
          row.length === room[0].length &&
          row.every((cell) => cell === 0 || cell === 1),
      )
    )
      throw new RangeError("#2061 · [[[0,0],[1,0]]] · room[0][0] = 0");
    return [room];
  };
  lesson.builder = (input) => {
    lesson.liveArgs(input);
    const run = builder(input);
    // Keep just the corners of the route. Turns in place add no distance.
    let corners = [[0, 0]],
      lastMove = null,
      lastCell = null,
      count = 0;
    for (const step of run.steps) {
      const v = step.catalogLessonView;
      const {
        line,
        branch,
        locals: { r, c, d, cleaned },
      } = v;
      if (line === 18) {
        if (lastMove !== null && lastMove !== d) corners = [...corners, [r - v.locals.dr, c - v.locals.dc]];
        lastMove = d;
      }
      const fresh = line === 11 && cleaned.length > count;
      if (fresh) count = cleaned.length;
      const repeated = line === 9 && !branch;
      // Learn combines a turn with the subsequent clean of the same cell.
      const arrival = line === 11 && (lastCell === null || lastCell[0] !== r || lastCell[1] !== c);
      if (arrival) lastCell = [r, c];
      v.robot = { corners, fresh, repeated, arrival };
      const label = repeated
        ? bi("Cùng ô, cùng hướng. Dừng lại.", "Same cell and direction. Stop.")
        : line === 11 && !fresh
          ? bi("Ô đã sạch, giữ nguyên số đếm", "Already clean, count unchanged")
          : captions[line];
      step.title = bi(`Dòng ${line} · ${label.vi}`, `Line ${line} · ${label.en}`);
      step.vars = step.vars.filter((item) => item.name !== "self");
    }
    return run;
  };
};
