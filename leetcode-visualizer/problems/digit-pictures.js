'use strict';

const bi = (vi, en) => ({vi, en});

// Keep the digits as text until Python receives them, including 18-digit inputs.
function argumentsFor(id, input) {
  const text = String(input).trim();
  const match = text.match(/^\[\s*("?\d+"?)\s*\]$/);
  const digits = (match?.[1] ?? text).replace(/^"(\d+)"$/, '$1');
  if (id === 564) {
    if (!/^[1-9]\d{0,17}$/.test(digits)) {
      throw new RangeError('Nhập số dương từ 1 đến 18 chữ số / Enter 1–18 digits without a leading zero.');
    }
    return [digits];
  }
  if (!/^(0|[1-9]\d{0,9})$/.test(digits) || Number(digits) > 2147483647) {
    throw new RangeError('Cần số nguyên / Expected an integer (0 – 2147483647).');
  }
  return [Number(digits)];
}

function mirrorFrames(steps) {
  const gaps = {}, mirrors = [];
  let shift = null, left = '', right = '', candidate = null, excluded = false;
  for (const step of steps) {
    const {source, branch, locals: x} = step.catalogLessonView;
    const line = source.trim();
    let event = '';
    if (line.startsWith('for shift')) {
      shift = branch ? x.shift : null;
      left = right = '';
    }
    if (line.startsWith('left =')) left = x.left;
    if (line.startsWith('right =')) right = x.right;
    if (line.startsWith('candidates.append') || (line === 'continue' && shift !== null)) {
      mirrors.push({shift, left, right, skipped: line === 'continue'});
      event = 'mirror';
    }
    if (line.startsWith('for candidate')) candidate = branch ? String(x.candidate) : null;
    if (line === 'continue' && candidate === x.n) excluded = true;
    if (line.startsWith('gap =')) {
      gaps[candidate] = String(x.gap);
      event = 'gap';
    }
    step.digitView = {event, shift, left, right, candidate, excluded, gaps: {...gaps}, mirrors: [...mirrors]};
  }
}

function wordFrames(steps) {
  let group = null, count = null, parts = [];
  const done = [], groups = [];
  for (const step of steps) {
    const {source, branch, locals: x} = step.catalogLessonView;
    const line = source.trim();
    let event = '';
    if (line.startsWith('for i,')) {
      group = branch ? x.i : null;
      count = null;
      parts = [];
    }
    if (line.startsWith('count,')) count = x.count;
    if (line === 'continue' || line.startsWith('words.append')) {
      done.push(group);
      if (count) groups.push({group, parts: [...parts]});
      event = 'group';
    }
    if (line.startsWith('parts.append')) {
      const value = line.includes('hundreds') ? x.hundreds * 100 :
        line.includes('tens') ? Math.floor(x.rest / 10) * 10 :
        line.includes('label') ? '×' + x.scale : x.rest;
      parts.push({value, word: x.parts.at(-1)});
      event = 'word';
    }
    step.digitView = {event, group, count, parts: [...parts], done: [...done], groups: [...groups]};
  }
}

module.exports = function attach(lesson) {
  const palindrome = lesson.id === 564;
  const build = lesson.builder;
  lesson.inputLabel = palindrome ? bi('n · 1–18 chữ số', 'n · 1–18 digits') : bi('num · 0 – 2147483647', 'num · 0 – 2147483647');
  lesson.defaultInput = String(lesson.__catalog.sample[0]);
  lesson.statement = palindrome
    ? bi('Tìm số đối xứng gần n nhất, khác n. Nếu hòa, chọn số nhỏ hơn.', 'Find the nearest palindrome other than n. Break ties with the smaller number.')
    : bi('Viết số nguyên bằng chữ tiếng Anh.', 'Spell the integer in English.');
  lesson.approach = [palindrome
    ? bi('Phản chiếu ba tiền tố rồi so khoảng cách với hai mốc đổi độ dài.', 'Mirror three prefixes and compare them with both length boundaries.')
    : bi('Đọc từng nhóm ba chữ số từ trái sang phải. Bỏ qua nhóm 000.', 'Read three digits at a time from the left. Skip empty groups.')];
  lesson.liveArgs = input => argumentsFor(lesson.id, input);
  lesson.builder = input => {
    const run = build(JSON.stringify(lesson.liveArgs(input)));
    if (palindrome) mirrorFrames(run.steps);
    else wordFrames(run.steps);
    return run;
  };
};
