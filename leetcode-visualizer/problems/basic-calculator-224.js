'use strict';

const { runTrace } = require('./wasm-picture-trace');
const bi = (vi, en = vi) => ({ vi, en });
const program = [
  ['class Solution:'],
  ['    def calculate(self, s):'],
  ['        result, sign, num = 0, 1, 0', 'Khởi tạo phép tính', 'Start the calculation'],
  ['        stack = []', 'Tạo stack rỗng', 'Create an empty stack'],
  ['        for i, ch in enumerate(s):', 'Đọc ký tự', 'Read a character'],
  ['            if ch.isdigit():', 'Chữ số?', 'Digit?'],
  ['                num = num * 10 + int(ch)', 'Ghép chữ số', 'Append a digit'],
  ["            elif ch in '+-':", 'Dấu cộng hoặc trừ?', 'Plus or minus?'],
  ['                result += sign * num', 'Tính số vừa đọc', 'Apply the pending number'],
  ["                sign = 1 if ch == '+' else -1", 'Đặt dấu tiếp theo', 'Set the next sign'],
  ['                num = 0', 'Chờ số tiếp theo', 'Clear the number'],
  ["            elif ch == '(':", 'Mở ngoặc?', 'Opening parenthesis?'],
  ['                stack.append((result, sign))', 'Lưu tổng và dấu', 'Save the total and sign'],
  ['                result, sign = 0, 1', 'Bắt đầu trong ngoặc', 'Start inside the group'],
  ["            elif ch == ')':", 'Đóng ngoặc?', 'Closing parenthesis?'],
  ['                inner = result + sign * num', 'Tính trong ngoặc', 'Finish the group'],
  ['                outer, op = stack.pop()', 'Lấy tổng và dấu ra', 'Restore the total and sign'],
  ['                result = outer + op * inner', 'Gộp vào phép tính ngoài', 'Combine with the outer total'],
  ['                sign, num = 1, 0', 'Đã gộp xong', 'Group complete'],
  ['        return result + sign * num', 'Kết quả', 'Result'],
];
const code = program.map(([source]) => source);

function parse(input) {
  const s = String(input ?? '');
  const invalid = () => { throw new Error('#224 · Biểu thức không hợp lệ / Invalid expression. 12-(5-(2+1))'); };
  if (/[^0-9()+\- ]/.test(s)) invalid();
  let depth = 0, needValue = true, unary = true;
  for (const token of s.match(/\d+|[^ ]/g) || []) {
    if (needValue) {
      if (token === '(') { depth++; unary = true; }
      else if (token === '-' && unary) unary = false;
      else if (/^\d/.test(token) && Number.isSafeInteger(Number(token))) needValue = false;
      else invalid();
    } else if (token === ')' && depth > 0) depth--;
    else if (token === '+' || token === '-') { needValue = true; unary = false; }
    else invalid();
  }
  if (depth || needValue) invalid();
  return s;
}

function builder(input) {
  const s = parse(input);
  const trace = runTrace({ code: code.join('\n'), method: 'calculate', args: [s],
    maxEvents: 6000, failOnTruncate: true });
  const steps = trace.events.map(({ line, locals, branch, returning }, index) => {
    const [, vi, en] = program[line - 1];
    const end = line === 5 && !branch;
    const final = Boolean(returning);
    const previous = trace.events[index - 1]?.locals;
    const vars = Object.entries(locals).filter(([name]) => !['self', 's'].includes(name))
      .map(([name, value]) => ({ name, value: JSON.stringify(value), rawValue: value }));
    return {
      arr: [], highlight: [], mark: [], codeLines: [line], final, vars, note: bi(''),
      title: bi('Dòng ' + line + ' · ' + (end ? 'Đã đọc hết' : vi),
        'Line ' + line + ' · ' + (end ? 'End of input' : en)),
      calculator224View: {
        s, line, locals, branch, end, previousNum: previous?.num, previousResult: previous?.result,
        answer: final ? trace.answer : null,
      },
    };
  });
  return { original: s, answer: trace.answer, steps };
}

module.exports = {
  id: 224, difficulty: 'hard', slug: 'basic-calculator',
  category: { key: 'stack-queue', ...bi('Stack / Queue') },
  title: bi('Basic Calculator'), titleVi: bi('Máy tính cơ bản dùng stack', 'Basic calculator using a stack'),
  statement: bi('Tính giá trị biểu thức gồm số nguyên, +, − và dấu ngoặc.',
    'Evaluate an expression with integers, +, − and parentheses.'),
  defaultInput: '12-(5-(2+1))', inputKind: 'string', inputLabel: bi('s'), extraParams: [],
  approach: [bi('Gặp ( thì lưu tổng và dấu. Gặp ) thì lấy chúng ra để gộp kết quả trong ngoặc.',
    'Save the total and sign at (. Restore them at ) to combine the inner result.')],
  complexity: { time: 'O(n)', space: 'O(n)', note: bi('Mỗi cặp ngoặc đang mở chiếm một ô stack.',
    'One stack entry per open group.') },
  code, debugMode: 'line-by-line', liveArgs: input => [parse(input)], builder,
};
