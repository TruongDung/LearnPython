const both = (vi, en) => ({ vi, en });

function parseBookings(input) {
  let bookings;
  try { bookings = JSON.parse(input); } catch (_) { /* Report one actionable error below. */ }
  if (!Array.isArray(bookings) || bookings.length > 100 || !bookings.every(pair =>
    Array.isArray(pair) && pair.length === 2 && pair.every(Number.isInteger) &&
    pair[0] >= 0 && pair[0] < pair[1] && pair[1] <= 1e9)) {
    throw new Error('Nhập tối đa 100 cặp [start,end], 0 ≤ start < end ≤ 10^9 / Enter up to 100 valid [start,end] pairs.');
  }
  return bookings;
}

function buildSteps729(input) {
  const bookings = parseBookings(input);
  const calendar = [], answer = [], steps = [];
  let currentCall = -1;
  function snap(line, phase, detail = {}) {
    const current = bookings[currentCall] ?? null;
    const pair = calendar[detail.compared]?.range;
    const title = current ? `book(${current.join(', ')})` : 'MyCalendar()';
    steps.push({
      title: both(title, title), note: both('', ''), codeLines: [line], final: false,
      vars: [
        ...(current ? [{ name: 'start', value: current[0] }, { name: 'end', value: current[1] }] : []),
        ...(pair ? [{ name: 's', value: pair[0] }, { name: 'e', value: pair[1] }] : []),
        { name: 'calendar', value: JSON.stringify(calendar.map(entry => entry.range)) },
        { name: 'results', value: JSON.stringify(answer) },
      ],
      calendar729View: {
        phase, bookings, currentCall, current, calendar: calendar.slice(), results: answer.slice(),
        compared: -1, intersection: null, overlap: null, ...detail,
      },
    });
  }

  snap(3, 'init');
  requests: for (currentCall = 0; currentCall < bookings.length; currentCall++) {
    const [start, end] = bookings[currentCall];
    for (let compared = 0; compared < calendar.length; compared++) {
      const [s, e] = calendar[compared].range;
      snap(6, 'select', { compared });
      const checkStart = start < e;
      const checkEnd = checkStart ? s < end : null;
      const overlap = checkStart && checkEnd;
      const intersection = overlap ? [Math.max(start, s), Math.min(end, e)] : null;
      const check = { compared, checkStart, checkEnd, overlap, intersection };
      snap(7, 'decision', check);
      if (overlap) {
        answer.push(false);
        snap(8, 'rejected', check);
        continue requests;
      }
    }
    // Python visits the for line once more when the iterator is exhausted.
    const compared = calendar.length - 1;
    snap(6, 'exhausted', { compared });
    calendar.push({ range: bookings[currentCall], callIndex: currentCall });
    snap(9, 'append', { compared });
    answer.push(true);
    snap(10, 'accepted', { compared });
  }
  steps.at(-1).final = true;
  return { original: bookings, answer, steps };
}

module.exports = {
  729: {
    id: 729, difficulty: 'medium', slug: 'my-calendar-i',
    category: { key: 'array', vi: 'Mảng', en: 'Array' },
    tags: [{ key: 'segment-tree', vi: 'Segment Tree', en: 'Segment Tree' }],
    title: both('My Calendar I', 'My Calendar I'), titleVi: both('Lịch không trùng giờ', 'Calendar without double bookings'),
    statement: both('Cài đặt MyCalendar.book(start, end). Chỉ nhận lịch [start,end) nếu không giao với lịch đã nhận. Trả true nếu nhận, false nếu từ chối.',
      'Implement MyCalendar.book(start, end). Accept [start,end) only if it overlaps no accepted booking. Return true when accepted, false when rejected.'),
    defaultInput: '[[10,20],[15,25],[20,30]]', inputKind: 'string', extraParams: [],
    inputLabel: both('Các lần book dạng JSON: [[10,20],[15,25],[20,30]]', 'Bookings as JSON: [[10,20],[15,25],[20,30]]'),
    approach: [both('Duyệt danh sách các lịch đã nhận.', 'Scan the list of accepted bookings.'),
      both('Hai khoảng giao nhau khi start < e AND s < end.', 'Two intervals overlap when start < e AND s < end.'),
      both('Điểm end không thuộc khoảng: [10,20) và [20,30) không giao nhau.', 'The end is excluded: [10,20) and [20,30) do not overlap.')],
    complexity: { time: 'O(n) / book', space: 'O(n)', note: both('n là số lịch đã nhận; q lần gọi tốn O(q²) tổng. Minh họa giới hạn 100 lần gọi.', 'n is the accepted booking count; q calls take O(q²) total. Visualization is limited to 100 calls.') },
    code: ['class MyCalendar:', '    def __init__(self):', '        self.calendar = []', '', '    def book(self, start: int, end: int) -> bool:', '        for s, e in self.calendar:', '            if start < e and s < end:', '                return False', '        self.calendar.append((start, end))', '        return True'],
    debugMode: 'line-by-line', builder: buildSteps729, parseBookings,
  },
};
