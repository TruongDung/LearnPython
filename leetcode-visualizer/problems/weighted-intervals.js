// LeetCode 3414 — Maximum Score of Non-overlapping Intervals.
// Weighted interval scheduling with a four-column DP and lexicographic ties.

const DP_CATEGORY = { key: "dp", vi: "Quy hoạch động", en: "Dynamic Programming" };
const DP_TAG = { key: "dynamic-programming", vi: "Quy hoạch động", en: "Dynamic Programming" };
const BINARY_SEARCH_TAG = { key: "binary-search", vi: "Tìm kiếm nhị phân", en: "Binary Search" };
const SORTING_TAG = { key: "sorting", vi: "Sắp xếp", en: "Sorting" };
const INTERVAL_TAG = { key: "interval", vi: "Đoạn", en: "Interval" };
const HEAP_CATEGORY = { key: "heap", vi: "Heap / Hàng đợi ưu tiên", en: "Heap / Priority Queue" };
const HEAP_TAG = { key: "heap", vi: "Heap", en: "Heap" };

function parseEvents2054(input) {
  const message = "Enter 2–12 events as start,end,value; start,end,value or as a JSON array [[start,end,value],...].";
  let events = input;
  if (!Array.isArray(events)) {
    const raw = String(input ?? "").trim();
    if (!raw) throw new Error(message);
    if (raw.startsWith("[")) {
      try {
        events = JSON.parse(raw);
      } catch (_error) {
        throw new Error(message);
      }
    } else {
      events = raw.split(";").map((part) => part.split(",").map((value) => Number(value.trim())));
    }
  }
  if (!Array.isArray(events) || events.length < 2 || events.length > 12
      || events.some((event) => !Array.isArray(event) || event.length !== 3
        || event.some((value) => !Number.isInteger(Number(value)))
        || Number(event[0]) < 1 || Number(event[0]) > Number(event[1])
        || Number(event[1]) > 1000000000
        || Number(event[2]) < 1 || Number(event[2]) > 1000000)) {
    throw new Error(message);
  }
  return events.map((event) => event.map(Number));
}

function lexCompare2054(left, right) {
  const size = Math.min(left.length, right.length);
  for (let index = 0; index < size; index += 1) {
    if (left[index] !== right[index]) return left[index] - right[index];
  }
  return left.length - right.length;
}

const code2054 = `from heapq import heappop, heappush


class Solution:
    def maxTwoEvents(self, events):
        events.sort()
        heap = []
        best_ended = 0
        answer = 0

        for start, end, value in events:
            while heap and heap[0][0] < start:
                _, past = heappop(heap)
                best_ended = max(best_ended, past)

            candidate = best_ended + value
            answer = max(answer, candidate)
            heappush(heap, (end, value))

        return answer`.split("\n");

function buildSteps2054(input) {
  const original = parseEvents2054(input);
  const trace = require("./wasm-picture-trace").runTrace({
    engine: "native",
    code: code2054.join("\n"),
    method: "maxTwoEvents",
    args: [original],
    failOnTruncate: true,
  });
  const bi = (vi, en) => ({ vi, en });
  const stages = [
    bi("Sắp xếp", "Sort"),
    bi("Kiểm tra thời gian", "Compare times"),
    bi("Tính điểm", "Score"),
    bi("Lưu vào heap", "Push"),
  ];
  // Python sorts the full triples. Original IDs keep identical events distinct.
  const events = original
    .map(([start, end, value], id) => ({ start, end, value, id }))
    .sort((a, b) => a.start - b.start || a.end - b.end || a.value - b.value || a.id - b.id);
  let currentIndex = null,
    bestPast = null,
    candidate = null,
    popped = null;
  let heap = [],
    answer = { score: 0, picks: [] };
  const processed = [],
    releasedIds = [];
  const steps = trace.events.map(({ line, branch, locals }) => {
    const { self, ...state } = locals;
    const final = line === 20;
    let phase = "sort",
      event = "sort",
      title = bi("Sắp xếp theo giờ bắt đầu", "Sort by start time");
    let heapTop = null,
      compatible = null,
      answerChanged = false;
    const current = events[currentIndex];
    if (line === 7 || line === 8 || line === 9) {
      event = "init";
      title =
        line === 7
          ? bi("Tạo heap trống", "Start with an empty heap")
          : bi("Khởi tạo điểm", "Initialize scores");
    } else if (line === 11) {
      currentIndex = branch ? processed.length : null;
      candidate = null;
      phase = "scan";
      event = branch ? "scan" : "loop-end";
      title = branch
        ? bi(`Xét sự kiện #${events[currentIndex].id}`, `Consider event #${events[currentIndex].id}`)
        : bi("Đã xét hết sự kiện", "All events processed");
    } else if (line === 12) {
      phase = "release";
      heapTop = heap[0] ?? null;
      compatible = heapTop ? branch : null;
      event = !heapTop ? "heap-clear" : branch ? "check-compatible" : "stop-overlap";
      title = !heapTop
        ? bi("Heap trống", "Empty heap")
        : branch
          ? bi("Đã kết thúc trước đó", "Ended before the start")
          : bi("Trùng thời gian", "Overlapping times");
    } else if (line === 13) {
      phase = "release";
      event = "pop-ended";
      compatible = true;
      popped = heapTop = heap[0];
      releasedIds.push(popped.id);
      title = bi(`Lấy #${popped.id} ra khỏi heap`, `Pop #${popped.id}`);
    } else if (line === 14) {
      phase = "past";
      compatible = true;
      const improve =
        !bestPast ||
        popped.value > bestPast.value ||
        (popped.value === bestPast.value && popped.id < bestPast.id);
      if (improve) bestPast = popped;
      event = improve ? "new-best-past" : "keep-best-past";
      title = bi(`#${bestPast.id} có điểm cao nhất trong các sự kiện đã kết thúc`, `Best ended event · #${bestPast.id}`);
    } else if (line === 16) {
      phase = "combine";
      event = "combine";
      const picks = bestPast ? [bestPast.id, current.id].sort((a, b) => a - b) : [current.id];
      candidate = { score: state.candidate, picks };
      title = bestPast ? bi("Thử ghép hai sự kiện", "Try a pair") : bi("Chọn một sự kiện", "Take one event");
    } else if (line === 17) {
      phase = "answer";
      answerChanged = state.answer > answer.score;
      if (
        answerChanged ||
        (candidate.score === answer.score && lexCompare2054(candidate.picks, answer.picks) < 0)
      )
        answer = candidate;
      event = answerChanged ? "new-answer" : "keep-answer";
      title = answerChanged
        ? bi("Cập nhật điểm cao nhất", "New maximum")
        : bi("Giữ điểm cao nhất", "Keep the maximum");
      processed.push({
        id: current.id,
        pastId: bestPast?.id ?? null,
        pastValue: state.best_ended,
        currentValue: current.value,
        candidate: state.candidate,
        answer: state.answer,
        picks: answer.picks,
      });
    } else if (line === 18) {
      phase = "push";
      event = "push";
      title = bi(`Lưu #${current.id} vào heap`, `Push #${current.id}`);
    } else if (final) {
      phase = event = "done";
      title = bi("Tổng điểm cao nhất", "Maximum score");
    }
    if (line === 13 || line === 18) {
      // Match the actual heapq layout, consuming each (end, value) only once.
      const pool = line === 13 ? heap.slice(1) : [...heap, current];
      heap = state.heap.map(([end, value]) => {
        const index = pool.findIndex((e) => e.end === end && e.value === value);
        if (index < 0) throw new Error("Unexpected heap entry in #2054");
        return pool.splice(index, 1)[0];
      });
    }
    const stage =
      phase === "sort"
        ? 0
        : ["scan", "release", "past"].includes(phase)
          ? 1
          : phase === "push" || final
            ? 3
            : 2;
    return {
      title: bi(`Dòng ${line} · ${title.vi}`, `Line ${line} · ${title.en}`),
      note: bi("", ""),
      codeLines: [line],
      final,
      source: { line, text: code2054[line - 1], scope: "maxTwoEvents" },
      locals: state,
      arr: events.map((e) => e.value),
      highlight: currentIndex == null ? [] : [currentIndex],
      mark: [],
      vars: Object.entries(state).map(([name, value]) => ({ name, value })),
      twoEvents2054View: {
        problemId: 2054,
        stages,
        stage,
        phase,
        event,
        original,
        events,
        currentIndex,
        heap,
        heapTop,
        popped: line === 13 || line === 14 ? popped : null,
        compatible,
        releasedIds: [...releasedIds],
        bestPast,
        candidate,
        answer,
        answerChanged,
        processed: [...processed],
      },
    };
  });
  return { input, original, answer: trace.answer, picks: answer.picks, steps };
}

function parseIntervals3414(input) {
  const message = "Enter 1–12 intervals as l,r,w; l,r,w or as a JSON array [[l,r,w],...].";
  let intervals = input;
  if (!Array.isArray(intervals)) {
    const raw = String(input ?? "").trim();
    if (!raw) throw new Error(message);
    if (raw.startsWith("[")) {
      try {
        intervals = JSON.parse(raw);
      } catch (_error) {
        throw new Error(message);
      }
    } else {
      intervals = raw.split(";").map((part) => part.split(",").map((value) => Number(value.trim())));
    }
  }
  if (!Array.isArray(intervals) || intervals.length < 1 || intervals.length > 12
      || intervals.some((interval) => !Array.isArray(interval) || interval.length !== 3
        || interval.some((value) => !Number.isInteger(Number(value)))
        || Number(interval[0]) < 1 || Number(interval[0]) > Number(interval[1])
        || Number(interval[2]) < 1)) {
    throw new Error(message);
  }
  return intervals.map((interval) => interval.map(Number));
}

function lexCompare(left, right) {
  const size = Math.min(left.length, right.length);
  for (let index = 0; index < size; index += 1) {
    if (left[index] !== right[index]) return left[index] - right[index];
  }
  return left.length - right.length;
}

function better3414(left, right) {
  if (left.score !== right.score) return left.score > right.score ? left : right;
  return lexCompare(left.picks, right.picks) <= 0 ? left : right;
}

function buildSteps3414(input) {
  const original = parseIntervals3414(input);
  const sorted = original
    .map(([start, end, weight], id) => ({ id, start, end, weight, prev: null }))
    .sort((a, b) => a.end - b.end || a.start - b.start || a.weight - b.weight || a.id - b.id);
  const ends = sorted.map((interval) => interval.end);
  const predecessors = new Array(sorted.length).fill(null);
  const dp = Array.from({ length: sorted.length + 1 }, () => Array(5).fill(null));
  for (let capacity = 0; capacity <= 4; capacity += 1) dp[0][capacity] = { score: 0, picks: [] };
  for (let row = 1; row <= sorted.length; row += 1) dp[row][0] = { score: 0, picks: [] };
  const steps = [];
  const stages = [
    { vi: "Sort theo end", en: "Sort by end" },
    { vi: "Tìm prev", en: "Find prev" },
    { vi: "DP Take / Skip", en: "DP Take / Skip" },
    { vi: "Trả đáp án", en: "Return answer" },
  ];

  const cloneCandidate = (candidate) => candidate ? { score: candidate.score, picks: [...candidate.picks] } : null;
  const snapshot = ({
    phase, stage, event, codeLines, title, note, activeRow = null, prevRow = null,
    activeCapacity = null, decision = null, final = false,
  }) => {
    const answer = dp[sorted.length][4];
    const completedCells = dp.slice(1).reduce((count, row) => (
      count + row.slice(1).filter(Boolean).length
    ), 0);
    steps.push({
      title, note, codeLines, final,
      arr: sorted.map((interval) => interval.weight),
      highlight: Number.isInteger(activeRow) ? [activeRow] : [],
      mark: [],
      vars: [
        { name: "i", value: Number.isInteger(activeRow) ? activeRow : "—" },
        { name: "k", value: Number.isInteger(activeCapacity) ? activeCapacity : "—" },
        { name: "prev[i]", value: Number.isInteger(activeRow) ? (predecessors[activeRow] ?? "—") : "—" },
        { name: "skip", value: decision?.skip?.score ?? "—" },
        { name: "base", value: decision?.base?.score ?? "—" },
        { name: "take", value: decision?.take?.score ?? "—" },
        { name: "best score", value: decision?.winner?.score ?? answer?.score ?? 0 },
        { name: "indices", value: decision?.winner ? [...decision.winner.picks] : answer ? [...answer.picks] : [] },
      ],
      weightedIntervals3414View: {
        stages,
        stage,
        phase,
        event,
        original: original.map((interval) => [...interval]),
        intervals: sorted.map((interval, row) => ({ ...interval, prev: predecessors[row] })),
        predecessors: [...predecessors],
        dp: dp.map((dpRow) => dpRow.map(cloneCandidate)),
        activeRow,
        prevRow,
        activeCapacity,
        decision: decision ? {
          skip: cloneCandidate(decision.skip),
          base: cloneCandidate(decision.base),
          take: cloneCandidate(decision.take),
          winner: cloneCandidate(decision.winner),
          choice: decision.choice || null,
          reason: decision.reason || null,
          step: decision.step,
        } : null,
        completedCells,
        totalCells: sorted.length * 4,
        answer: final && answer ? [...answer.picks] : null,
        answerScore: final && answer ? answer.score : null,
      },
    });
  };

  snapshot({
    phase: "sort", stage: 0, event: "sort", codeLines: [4],
    title: { vi: "Sort các interval theo điểm kết thúc", en: "Sort intervals by ending point" },
    note: {
      vi: `Nhãn # giữ index gốc. Sau sort: ${sorted.map((interval) => `#${interval.id}[${interval.start},${interval.end}]`).join(" · ")}.`,
      en: `The # labels retain original indices. Sorted order: ${sorted.map((interval) => `#${interval.id}[${interval.start},${interval.end}]`).join(" · ")}.`,
    },
  });

  snapshot({
    phase: "sort", stage: 0, event: "build-ends", codeLines: [5],
    title: { vi: `Tách mảng ends = [${ends.join(", ")}]`, en: `Build ends = [${ends.join(", ")}]` },
    note: {
      vi: "Mảng end đã tăng dần, nên mỗi prev[i] có thể tìm nhanh bằng binary search.",
      en: "The end points are sorted, so every prev[i] can be found quickly with binary search.",
    },
  });

  for (let index = 0; index < sorted.length; index += 1) {
    const interval = sorted[index];
    let low = 0;
    let high = index;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (ends[middle] < interval.start) low = middle + 1;
      else high = middle;
    }
    const predecessor = low - 1;
    predecessors[index] = predecessor;
    sorted[index].prev = predecessor;
    snapshot({
      phase: "predecessor", stage: 1, event: "find-prev", codeLines: [6], activeRow: index,
      prevRow: predecessor >= 0 ? predecessor : null,
      title: predecessor >= 0
        ? { vi: `prev[${index}] = ${predecessor}`, en: `prev[${index}] = ${predecessor}` }
        : { vi: `prev[${index}] = −1`, en: `prev[${index}] = −1` },
      note: predecessor >= 0
        ? {
          vi: `#${sorted[predecessor].id} kết thúc ở ${sorted[predecessor].end} < ${interval.start}, nên là interval tương thích gần nhất trước #${interval.id}.`,
          en: `#${sorted[predecessor].id} ends at ${sorted[predecessor].end} < ${interval.start}, so it is the nearest compatible interval before #${interval.id}.`,
        }
        : {
          vi: `Không có end < ${interval.start}. Dùng dấu < nghiêm ngặt vì hai interval chạm biên vẫn bị xem là overlap.`,
          en: `No ending point is < ${interval.start}. The strict < matters because intervals touching at a boundary still overlap.`,
        },
    });
  }

  snapshot({
    phase: "initialize", stage: 2, event: "init-dp", codeLines: [7],
    title: { vi: "Khởi tạo hàng DP rỗng", en: "Initialize the empty DP row" },
    note: {
      vi: "dp[i][k] lưu lựa chọn tốt nhất khi chỉ dùng i interval đầu trong thứ tự đã sort và được chọn tối đa k interval.",
      en: "dp[i][k] stores the best choice using only the first i intervals in sorted order and selecting at most k intervals.",
    },
  });

  for (let index = 0; index < sorted.length; index += 1) {
    const interval = sorted[index];
    for (let capacity = 1; capacity <= 4; capacity += 1) {
      const skip = dp[index][capacity];
      snapshot({
        phase: "dp", stage: 2, event: "read-skip", codeLines: [16],
        activeRow: index, prevRow: predecessors[index] >= 0 ? predecessors[index] : null,
        activeCapacity: capacity, decision: { skip, step: "skip" },
        title: { vi: `Ô dp[${index + 1}][${capacity}] · tính phương án SKIP`, en: `Cell dp[${index + 1}][${capacity}] · compute SKIP` },
        note: {
          vi: `Nếu bỏ #${interval.id}, giữ nguyên dp[${index}][${capacity}] = score ${skip.score}, indices [${skip.picks.join(", ")}].`,
          en: `If #${interval.id} is skipped, keep dp[${index}][${capacity}] = score ${skip.score}, indices [${skip.picks.join(", ")}].`,
        },
      });

      const base = dp[predecessors[index] + 1][capacity - 1];
      snapshot({
        phase: "dp", stage: 2, event: "read-take-base", codeLines: [17],
        activeRow: index, prevRow: predecessors[index] >= 0 ? predecessors[index] : null,
        activeCapacity: capacity, decision: { skip, base, step: "base" },
        title: { vi: `TAKE bắt đầu từ dp[${predecessors[index] + 1}][${capacity - 1}]`, en: `TAKE starts from dp[${predecessors[index] + 1}][${capacity - 1}]` },
        note: predecessors[index] >= 0
          ? {
            vi: `Hàng ${predecessors[index] + 1} chỉ chứa các interval kết thúc trước #${interval.id}; còn ${capacity - 1} lượt chọn trước khi thêm nó.`,
            en: `Row ${predecessors[index] + 1} contains only intervals ending before #${interval.id}; ${capacity - 1} pick(s) remain before adding it.`,
          }
          : {
            vi: `Không có interval tương thích phía trước, nên TAKE dùng hàng 0 rỗng với score ${base.score}.`,
            en: `There is no compatible earlier interval, so TAKE uses empty row 0 with score ${base.score}.`,
          },
      });

      const take = {
        score: base.score + interval.weight,
        picks: [...base.picks, interval.id].sort((a, b) => a - b),
      };
      snapshot({
        phase: "dp", stage: 2, event: "build-take", codeLines: [18],
        activeRow: index, prevRow: predecessors[index] >= 0 ? predecessors[index] : null,
        activeCapacity: capacity, decision: { skip, base, take, step: "take" },
        title: { vi: `Cộng weight ${interval.weight} → TAKE score ${take.score}`, en: `Add weight ${interval.weight} → TAKE score ${take.score}` },
        note: {
          vi: `TAKE = score gốc ${base.score} + ${interval.weight}; indices trở thành [${take.picks.join(", ")}].`,
          en: `TAKE = base score ${base.score} + ${interval.weight}; indices become [${take.picks.join(", ")}].`,
        },
      });

      const winner = better3414(skip, take);
      const choice = winner === take ? "take" : "skip";
      let reason;
      if (skip.score !== take.score) reason = choice === "take" ? "higher-score" : "lower-score";
      else reason = choice === "take" ? "lexicographically-smaller-take" : "lexicographically-smaller-skip";
      dp[index + 1][capacity] = cloneCandidate(winner);
      snapshot({
        phase: "dp", stage: 2, event: choice, codeLines: [19],
        activeRow: index, prevRow: predecessors[index] >= 0 ? predecessors[index] : null,
        activeCapacity: capacity, decision: { skip, base, take, winner, choice, reason, step: "winner" },
        title: choice === "take"
          ? { vi: `dp[${index + 1}][${capacity}]: TAKE #${interval.id}`, en: `dp[${index + 1}][${capacity}]: TAKE #${interval.id}` }
          : { vi: `dp[${index + 1}][${capacity}]: SKIP #${interval.id}`, en: `dp[${index + 1}][${capacity}]: SKIP #${interval.id}` },
        note: skip.score === take.score
          ? {
            vi: `Cùng score ${skip.score}; so [${skip.picks.join(",")}] với [${take.picks.join(",")}], giữ mảng index nhỏ hơn theo thứ tự từ điển.`,
            en: `Both score ${skip.score}; compare [${skip.picks.join(",")}] with [${take.picks.join(",")}], keeping the lexicographically smaller index array.`,
          }
          : {
            vi: `SKIP được ${skip.score}; TAKE lấy dp[${predecessors[index] + 1}][${capacity - 1}] + ${interval.weight} = ${take.score}. Chọn score lớn hơn.`,
            en: `SKIP scores ${skip.score}; TAKE uses dp[${predecessors[index] + 1}][${capacity - 1}] + ${interval.weight} = ${take.score}. Keep the larger score.`,
          },
      });
    }
  }

  const result = dp[sorted.length][4];
  snapshot({
    phase: "done", stage: 3, event: "done", codeLines: [20], final: true,
    title: { vi: `Đáp án [${result.picks.join(", ")}] · score ${result.score}`, en: `Answer [${result.picks.join(", ")}] · score ${result.score}` },
    note: {
      vi: "Các index được trả theo thứ tự tăng dần; nếu nhiều lựa chọn cùng tổng trọng số, DP đã giữ mảng nhỏ nhất theo thứ tự từ điển.",
      en: "Returned indices are sorted increasingly; whenever total weights tied, the DP retained the lexicographically smallest array.",
    },
  });
  return { input, original, answer: [...result.picks], score: result.score, steps };
}

module.exports = {
  2054: {
    id: 2054,
    difficulty: "medium",
    slug: "two-best-non-overlapping-events",
    category: HEAP_CATEGORY,
    tags: [HEAP_TAG, SORTING_TAG, INTERVAL_TAG],
    title: { vi: "Two Best Non-Overlapping Events", en: "Two Best Non-Overlapping Events" },
    titleVi: { vi: "Hai sự kiện không chồng nhau có tổng lớn nhất", en: "Two best non-overlapping events" },
    statement: {
      vi: "Chọn tối đa hai sự kiện có tổng điểm lớn nhất. Cả thời điểm bắt đầu và kết thúc đều được tính, nên hai sự kiện chung một mốc không thể ghép.",
      en: "Choose up to two events for the highest total value. Both endpoints count, so events sharing a time cannot be paired.",
    },
    defaultInput: "1,3,2;4,5,2;2,4,3",
    inputKind: "string",
    inputLabel: { vi: "[bắt đầu, kết thúc, điểm] · 2–12 sự kiện", en: "[start, end, value] · 2–12 events" },
    extraParams: [],
    approach: [
      { vi: "Duyệt theo giờ bắt đầu. Heap đưa sự kiện kết thúc sớm nhất lên đầu.", en: "Scan by start time. The min-heap puts the earliest finish first." },
      { vi: "Lấy ra các sự kiện kết thúc trước giờ bắt đầu hiện tại. Giữ điểm cao nhất trong số đó.", en: "Pop events ending before the current start. Track the highest value among them." },
      { vi: "Cộng điểm đó với điểm hiện tại, cập nhật đáp án rồi thêm sự kiện vào heap.", en: "Add that value to the current score, update the maximum and push the event." },
    ],
    complexity: {
      time: "O(n log n)",
      space: "O(n)",
      note: { vi: "Mỗi sự kiện vào heap một lần và ra tối đa một lần.", en: "Each event is pushed once and popped at most once." },
    },
    debugMode: "line-by-line",
    sourceLanguage: "python",
    code: code2054,
    liveArgs: (input) => [parseEvents2054(input)],
    builder: buildSteps2054,
  },
  3414: {
    id: 3414,
    difficulty: "hard",
    slug: "maximum-score-of-non-overlapping-intervals",
    category: DP_CATEGORY,
    tags: [DP_TAG, BINARY_SEARCH_TAG, SORTING_TAG, INTERVAL_TAG],
    title: { vi: "Maximum Score of Non-overlapping Intervals", en: "Maximum Score of Non-overlapping Intervals" },
    titleVi: { vi: "Tổng điểm lớn nhất của các interval không chồng nhau", en: "Maximum score from non-overlapping intervals" },
    statement: {
      vi: "Cho intervals[i] = [lᵢ, rᵢ, weightᵢ]. Chọn tối đa 4 interval không chồng nhau để tổng weight lớn nhất; nếu hòa, trả mảng index nhỏ nhất theo thứ tự từ điển. Hai interval chạm chung một điểm vẫn overlap.",
      en: "Given intervals[i] = [lᵢ, rᵢ, weightᵢ], choose at most four non-overlapping intervals with maximum total weight; on ties, return the lexicographically smallest index array. Intervals sharing a point still overlap.",
    },
    defaultInput: "1,3,2;4,5,2;1,5,5;6,9,3;6,7,1;8,9,1",
    inputKind: "string",
    inputLabel: { vi: "intervals: l,r,weight; …", en: "intervals: l,r,weight; …" },
    extraParams: [],
    approach: [
      { vi: "Gắn index gốc rồi sort interval theo end tăng dần.", en: "Attach original indices, then sort intervals by increasing end." },
      { vi: "Dùng binary search tìm prev[i]: interval cuối có end < start[i].", en: "Use binary search to find prev[i], the last interval with end < start[i]." },
      { vi: "DP với k = 1..4: SKIP interval i hoặc TAKE nó sau trạng thái prev[i].", en: "For k = 1..4, DP either SKIPs interval i or TAKEs it after state prev[i]." },
      { vi: "So sánh theo score trước, rồi theo mảng index tăng dần để xử lý tie-break.", en: "Compare by score first, then by the sorted index array for lexicographic tie-breaking." },
    ],
    complexity: {
      time: "O(n log n)",
      space: "O(n)",
      note: { vi: "Sort và n lần binary search chi phối; bảng DP chỉ có 5 cột.", en: "Sorting and n binary searches dominate; the DP table has only five columns." },
    },
    code: [
      "from bisect import bisect_left",
      "class Solution:",
      "    def maximumWeight(self, intervals):",
      "        items = sorted((r, l, w, i) for i, (l, r, w) in enumerate(intervals))",
      "        ends = [r for r, l, w, i in items]",
      "        prev = [bisect_left(ends, l) - 1 for r, l, w, i in items]",
      "        dp = [[(0, []) for _ in range(5)] for _ in range(len(items) + 1)]",
      "",
      "        def better(a, b):",
      "            if a[0] != b[0]:",
      "                return a if a[0] > b[0] else b",
      "            return a if a[1] < b[1] else b",
      "",
      "        for i, (r, l, w, original_i) in enumerate(items):",
      "            for k in range(1, 5):",
      "                skip = dp[i][k]",
      "                score, picked = dp[prev[i] + 1][k - 1]",
      "                take = (score + w, sorted(picked + [original_i]))",
      "                dp[i + 1][k] = better(skip, take)",
      "        return dp[len(items)][4][1]",
    ],
    liveArgs: (input) => [parseIntervals3414(input)],
    builder: buildSteps3414,
  },
};
