// LeetCode 2402: real Python statements drive both heaps and the room timeline.
'use strict';
const {runTrace} = require('./wasm-picture-trace');
const label = (vi, en) => ({vi, en});
const CODE = `import heapq

class Solution:
    def mostBooked(self, n, meetings):
        meetings.sort()
        free = list(range(n))
        heapq.heapify(free)
        busy = []
        count = [0] * n

        for start, end in meetings:
            duration = end - start
            while busy and busy[0][0] <= start:
                available, room = heapq.heappop(busy)
                heapq.heappush(free, room)

            if free:
                room = heapq.heappop(free)
                actual_start = start
            else:
                actual_start, room = heapq.heappop(busy)
            finish = actual_start + duration
            heapq.heappush(busy, (finish, room))
            count[room] += 1

        best = 0
        for room in range(1, n):
            if count[room] > count[best]:
                best = room
        return best`;
function parseArgs(input, params = {}, live = false) {
    const n = Number(params.n ?? 2);
    let meetings = input;
    if (typeof input === 'string') {
        const raw = input.trim();
        if (raw.startsWith('[')) {
            try { meetings = JSON.parse(raw); } catch (_) { meetings = null; }
        } else meetings = raw.split(';').map(part => part.split(',').map(value => value.trim() === '' ? NaN : Number(value)));
    }
    const max = live ? 100000 : 16;
    if (!Number.isInteger(n) || n < 1 || n > 100 || !Array.isArray(meetings)
        || meetings.length < 1 || meetings.length > max
        || !Array.from(meetings).every(meeting => Array.isArray(meeting) && meeting.length === 2
            && Array.from(meeting).every(Number.isInteger) && meeting[0] >= 0
            && meeting[0] < meeting[1] && meeting[1] <= 500000)
        || new Set(meetings.map(meeting => meeting[0])).size !== meetings.length) {
        throw new RangeError(`2402: n ∈ [1,100]; 1–${max} cặp [start,end], 0 ≤ start < end ≤ 500000, start khác nhau / invalid meetings.`);
    }
    return [n, meetings.map(pair => [...pair])];
}
function buildSteps2402(input, params = {}) {
    const [n, meetings] = parseArgs(input, params);
    const native = runTrace({code: CODE, method: 'mostBooked', args: [n, meetings]});
    if (native.trace.truncated) throw new Error('2402: incomplete Python trace.');
    const code = CODE.split('\n'), ordered = meetings.map(([start,end], originalIndex) => ({start,end,originalIndex})).sort((a,b) => a.start-b.start);
    const assignments = [], meetingSteps = [], countSteps = Array(n).fill(null);
    let currentIndex = null, current = null, room = null, released = null, actualStart = null, finish = null;
    const steps = native.events.map((event, index) => {
        const x = event.locals, line = event.line;
        if (line === 11) {
            currentIndex = event.branch ? ordered.findIndex(m => m.start === x.start) : null;
            current = currentIndex === null ? null : ordered[currentIndex];
            room = released = actualStart = finish = null;
            if (current) meetingSteps[currentIndex] = index;
        }
        if (line === 14) released = x.room;
        if (line === 17) released = null;
        if (line === 18 || line === 21) room = x.room;
        if (line === 19 || line === 21) actualStart = x.actual_start;
        if (line === 22) finish = x.finish;
        if (line === 23) assignments.push({index:currentIndex, originalIndex:current.originalIndex,
            originalStart:current.start, originalEnd:current.end, actualStart, finish, room, step:index});
        if (line === 24) countSteps[x.room] = index;
        const phase = line <= 9 ? 'init' : line >= 26 ? 'result' : line === 14 || line === 15 ? 'release'
            : line === 21 || line === 22 && actualStart > current.start ? 'delay'
            : line === 23 ? 'schedule' : line === 24 ? 'count' : 'meeting';
        const free = x.free ? [...x.free] : null, busy = x.busy ? x.busy.map(pair => [...pair]) : null;
        const counts = x.count ? [...x.count] : null;
        const v = {line, source:code[line-1].trim(), condition:event.branch, phase, final:event.returning,
            n, meetingCount:meetings.length, currentIndex, meeting:current ? {...current}:null,
            ordered:ordered.map(m => ({...m})), meetingSteps:[...meetingSteps], room, released, actualStart, finish,
            delayed:actualStart !== null && current !== null && actualStart > current.start,
            duration:current ? current.end-current.start : null,
            free, busy, freeCount:free?.length ?? null, busyCount:busy?.length ?? null,
            counts, countSteps:[...countSteps], best:x.best ?? null,
            comparing:line === 27 && event.branch || line === 28 || line === 29 ? x.room : null,
            assignments:assignments.map(a => ({...a})), assignmentCount:assignments.length,
            answer:event.returning ? native.answer : null};
        return {title:label(`Dòng ${line} · ${v.source}`, `Line ${line} · ${v.source}`),note:label('',''),
            arr:[],highlight:[],mark:[],codeLines:[line],final:event.returning,
            vars:Object.entries(x).map(([name,value]) => ({name,value})),meetingRooms2402View:v};
    });
    return {original:meetings, n, answer:native.answer, assignments, steps};
}

module.exports = {
  2402: {
    id: 2402,
    difficulty: "hard",
    slug: "meeting-rooms-iii",
    category: { key: "heap", vi: "Heap / Hàng đợi ưu tiên", en: "Heap / Priority Queue" },
    tags: [
      { key: "heap", vi: "Heap / Hàng đợi ưu tiên", en: "Heap / Priority Queue" },
      { key: "sorting", vi: "Sắp xếp", en: "Sorting" },
      { key: "simulation", vi: "Mô phỏng", en: "Simulation" },
    ],
    title: label("Meeting Rooms III", "Meeting Rooms III"),
    titleVi: label("Phòng họp được dùng nhiều nhất", "Most-booked room"),
    statement: label(
      "Có n phòng đánh số từ 0. Xét cuộc họp theo giờ bắt đầu gốc: chọn phòng rảnh số nhỏ nhất, hoặc dời tới phòng xong sớm nhất mà vẫn giữ thời lượng. Trả phòng nhận nhiều cuộc họp nhất (hòa chọn số nhỏ nhất).",
      "There are n rooms numbered from 0. Process meetings by original start time: take the lowest free room, or delay to the earliest finishing room without changing duration. Return the most-booked room (lowest number on a tie)."
    ),
    defaultInput: "0,10;1,5;2,7;3,4",
    inputKind: "string",
    inputLabel: label("meetings (start,end;...) · ≤16", "meetings (start,end;...) · ≤16"),
    extraParams: [{ key: "n", label: label("n (số phòng)", "n (rooms)"), default: 2 }],
    approach: [
      label("Sắp cuộc họp theo thời điểm bắt đầu gốc để giữ thứ tự ưu tiên.",
        "Sort meetings by original start time to preserve their priority."),
      label("free heap giữ số phòng rảnh; busy heap giữ (giờ xong, phòng) để xử lý cả trường hợp hòa.",
        "The free heap holds room numbers; the busy heap holds (finish, room), including tie-breaking."),
      label("Nếu không còn phòng rảnh, lấy lịch xong sớm nhất và cộng thêm thời lượng gốc; đếm mỗi lần phân công.",
        "If all rooms are busy, take the earliest finish and add the original duration; count each assignment."),
    ],
    complexity: {
      time: "O(m log m + m log n)", space: "O(m + n)",
      note: label("m là số cuộc họp. Minh hoạ tối đa 16 cuộc họp; live code hỗ trợ 100.000. Hai heap chứa tối đa n phòng.",
        "m is the number of meetings. Visualization: up to 16 meetings; live code supports 100,000. Both heaps hold at most n rooms."),
    },
    debugMode: "line-by-line",
    sourceLanguage: "python",
    code: CODE.split('\n'),
    liveArgs: (input, params) => parseArgs(input, params, true),
    builder: buildSteps2402,
  },
};
