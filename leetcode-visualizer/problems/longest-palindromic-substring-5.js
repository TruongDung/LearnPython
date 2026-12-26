"use strict";
const base = require('./dp')[5];
const { runTrace } = require('./wasm-picture-trace');
const bi = (vi, en) => ({vi, en});
const code = `class Solution:
    def longestPalindrome(self, s: str) -> str:
        best_start, best_end = 0, -1

        for center in range(len(s)):

            # Odd-length and even-length palindromes
            for left, right in (
                (center, center),
                (center, center + 1),
            ):

                # Expand around the center
                while (
                    left >= 0
                    and right < len(s)
                    and s[left] == s[right]
                ):
                    current_length = right - left + 1
                    best_length = best_end - best_start + 1

                    # Update the longest palindrome
                    if current_length > best_length:
                        best_start, best_end = left, right

                    left -= 1
                    right += 1

        return s[best_start:best_end + 1]`.split('\n');
const code2 = `class Solution:
    def longestPalindrome(self, s: str) -> str:
        n = len(s)
        dp = [[False] * n for _ in range(n)]
        best_start, best_end = 0, -1
        for length in range(1, n + 1):
            for i in range(n - length + 1):
                j = i + length - 1
                if s[i] == s[j] and (length <= 2 or dp[i + 1][j - 1]):
                    dp[i][j] = True
                    if length > best_end - best_start + 1:
                        best_start, best_end = i, j
        return s[best_start:best_end + 1]`.split('\n');

const code3 = "class Solution:\n    def longestPalindrome(self, s: str) -> str:\n        t = \"^#\" + \"#\".join(s) + \"#$\"\n        n = len(t)\n        p = [0] * n\n        center = right = 0\n        start = max_len = 0\n\n        for i in range(1, n - 1):\n            if i < right:\n                p[i] = min(right - i, p[2 * center - i])\n\n            while t[i + p[i] + 1] == t[i - p[i] - 1]:\n                p[i] += 1\n\n            if i + p[i] > right:\n                center = i\n                right = i + p[i]\n\n            if p[i] > max_len:\n                max_len = p[i]\n                start = (i - max_len) // 2\n\n        return s[start:start + max_len]".split('\n');
function parseManacher(input, live = false) {
    const limit = live ? 1000 : 32;
    if (typeof input !== 'string' || [...input].length > limit)
        throw new RangeError('#5: Manacher hỗ trợ tối đa ' + limit + ' ký tự / Manacher accepts up to ' + limit + ' characters.');
    if (/[\^#$]/.test(input))
        throw new RangeError('#5: Cách Manacher dùng ^, #, $ làm ký tự chặn; hãy chọn chuỗi không chứa chúng / This Manacher snippet reserves ^, # and $.');
    return input;
}
const manacherPhases = {
    3: bi('Chèn dấu phân cách', 'Insert separators'),
    4: bi('Đo độ dài chuỗi mới', 'Measure the transformed string'),
    5: bi('Tạo mảng bán kính', 'Initialize the radii'),
    6: bi('Đặt tâm và biên phải', 'Initialize the center and right edge'),
    7: bi('Chưa có kết quả', 'Start with an empty best'),
    9: bi('Chọn tâm tiếp theo', 'Choose the next center'),
    10: bi('Tâm có nằm trong biên phải?', 'Is the center inside the right edge?'),
    11: bi('Dùng bán kính ở vị trí đối xứng', 'Reuse the mirror radius'),
    13: bi('So sánh hai ký tự ngoài cùng', 'Compare the next two characters'),
    14: bi('Tăng bán kính', 'Increase the radius'),
    16: bi('Đoạn này có vượt biên phải?', 'Does the range extend past the right edge?'),
    17: bi('Cập nhật tâm', 'Update the center'),
    18: bi('Cập nhật biên phải', 'Update the right edge'),
    20: bi('Đoạn này có dài hơn?', 'Is this range longer?'),
    21: bi('Lưu độ dài mới', 'Save the new length'),
    22: bi('Tìm điểm đầu trong chuỗi gốc', 'Locate the start in the original string'),
    24: bi('Trả về chuỗi con dài nhất', 'Return the longest substring'),
};
function buildManacher(input) {
    const s = parseManacher(input), chars = [...s];
    const trace = runTrace({code: code3.join('\n'), method: 'longestPalindrome', args: [s], maxEvents: 12000, failOnTruncate: true});
    const completed = new Set(), records = [];
    let seed = null, checked = null, inside = null, bestStart = 0, bestLength = 0, comparisons = 0, copies = 0;
    const steps = trace.events.map((event,index) => {
        const x = event.locals, line = event.line, statement = code3[line-1].trim(), final = event.returning;
        const bestUpdated = statement === 'start = (i - max_len) // 2';
        if (statement === 'for i in range(1, n - 1):' && event.branch) {seed = checked = inside = null;}
        if (statement === 'if i < right:') inside = event.branch;
        if (statement === 'p[i] = min(right - i, p[2 * center - i])') {
            const mirror = 2*x.center-x.i;
            seed = {i:x.i,center:x.center,mirror,mirrorRadius:x.p[mirror],limit:x.right-x.i,value:x.p[x.i]};
            copies++;
        }
        if (statement.startsWith('while t[')) {
            checked = {left:x.i-x.p[x.i]-1,right:x.i+x.p[x.i]+1,match:event.branch};
            comparisons++;
        }
        if (statement === 'if p[i] > max_len:') {
            completed.add(x.i);
            records.push({i:x.i,radius:x.p[x.i],step:index});
        }
        if (bestUpdated) {bestStart=x.start;bestLength=x.max_len;}
        const view = {s,chars,x,seed:seed&&{...seed},checked:checked&&{...checked},inside,
            completed:[...completed],records:records.map(record=>({...record})),best:[bestStart,bestStart+bestLength-1],
            bestText:chars.slice(bestStart,bestStart+bestLength).join(''),bestUpdated,comparisons,copies,
            line,source:statement,condition:event.branch,checking:statement.startsWith('while t['),
            final,answer:final?trace.answer:null};
        return {arr:[],highlight:[],mark:[],codeBlock:3,codeLines:[line],final,
            title:manacherPhases[line],note:bi('',''),
            vars:Object.entries(x).map(([name,value])=>({name,value,rawValue:value})),manacher5View:view,
            palindrome5View:{mode:'manacher',chars,best:view.best,bestText:view.bestText,bestUpdated,line,final}};
    });
    return {s,original:s,answer:trace.answer,steps};
}

function parse(input) {
    if (typeof input !== 'string' || [...input].length > 32)
        throw new RangeError('#5: nhập chuỗi tối đa 32 ký tự để theo dõi từng bước / Enter at most 32 characters for the step-by-step view.');
    return input;
}
function builder(input, params = {}) {
    if (Number(params.approach) === 3) return buildManacher(input);
    const s = parse(input), chars = [...s], mode = Number(params.approach) === 2 ? 'dp' : 'center';
    const source = mode === 'dp' ? code2 : code;
    const trace = runTrace({code: source.join('\n'), method: 'longestPalindrome', args: [s], maxEvents: 12000, failOnTruncate: true});
    let center = null, kind = null, accepted = null, candidate = null, checked = null;
    const tested = new Set();
    const centerPhases = {
        'best_start, best_end = 0, -1': bi('Chưa có kết quả', 'Start with an empty best'),
        'for center in range(len(s)):': bi('Chọn vị trí tâm', 'Choose a center'),
        'for left, right in (': bi('Bắt đầu một lần mở rộng', 'Start an expansion'),
        'left >= 0': bi('Kiểm tra biên trái', 'Check the left boundary'),
        'and right < len(s)': bi('Kiểm tra biên phải', 'Check the right boundary'),
        'and s[left] == s[right]': bi('So hai ký tự', 'Compare the endpoint characters'),
        'current_length = right - left + 1': bi('Tính độ dài đoạn hiện tại', 'Measure the current range'),
        'best_length = best_end - best_start + 1': bi('Tính độ dài best', 'Measure the best range'),
        'if current_length > best_length:': bi('Đoạn vừa khớp có dài hơn best?', 'Is the matching range longer than best?'),
        'best_start, best_end = left, right': bi('Lưu đoạn dài nhất mới', 'Save the new longest range'),
        'left -= 1': bi('Dời L sang trái', 'Move L left'),
        'right += 1': bi('Dời R sang phải', 'Move R right'),
        'return s[best_start:best_end + 1]': bi('Trả về chuỗi con dài nhất', 'Return the longest substring'),
    };
    const stages = {
        3: bi('Đọc độ dài chuỗi', 'Read the string length'),
        4: bi('Tạo bảng dp', 'Create the dp table'),
        5: bi('Chưa có kết quả', 'Start with an empty best'),
        6: bi('Xét theo độ dài tăng dần', 'Process shorter ranges first'),
        7: bi('Chọn đầu trái i', 'Choose left endpoint i'),
        8: bi('Tìm đầu phải j', 'Find right endpoint j'),
        9: bi('Hai đầu giống nhau và bên trong đối xứng?', 'Equal ends and a palindromic interior?'),
        10: bi('Xác nhận dp[i][j] = True', 'Confirm dp[i][j] = True'),
        11: bi('Đoạn này có dài hơn best?', 'Is this range longer than best?'),
        12: bi('Lưu đoạn dài nhất mới', 'Save the new longest range'),
        13: bi('Trả về chuỗi con dài nhất', 'Return the longest substring'),
    };
    const steps = trace.events.map(event => {
        const x = event.locals, line = event.line, final = event.returning === true;
        const statement = source[line-1].trim();
        let checking = false;
        if (mode === 'center') {
            if (statement === 'for center in range(len(s)):' && event.branch) {center = x.center; candidate = accepted = checked = null; kind = null;}
            if (statement === 'for left, right in (' && event.branch) {kind = x.left === x.right ? 'odd' : 'even'; accepted = checked = null; candidate = [x.left, x.right];}
            if (['left >= 0', 'and right < len(s)', 'and s[left] == s[right]'].includes(statement)) {
                candidate = [x.left, x.right];
                if (statement === 'left >= 0') {checking = x.left < 0; checked = checking ? false : null;}
                if (statement === 'and right < len(s)') {checking = x.right >= chars.length; checked = checking ? false : null;}
                if (statement === 'and s[left] == s[right]') {checking = true; checked = chars[x.left] === chars[x.right];}
                if (checked === true) accepted = [...candidate];
            }
            if (statement === 'left -= 1' || statement === 'right += 1') {candidate = [x.left, x.right]; checked = null;}
        } else {
            if ((line === 6 || line === 7) && event.branch) {candidate = null; checked = null; accepted = null;}
            if (line === 8) {candidate = [x.i, x.j]; checked = null; accepted = null;}
            if (line === 9) {checking = true; checked = Boolean(event.branch); if (!checked) tested.add(`${x.i},${x.j}`);}
            if (line === 10) {accepted = [x.i,x.j]; tested.add(`${x.i},${x.j}`);}
        }
        const start = x.best_start ?? 0, end = x.best_end ?? -1;
        if (final) {candidate = null; checked = null; center = kind = null; accepted = end >= start ? [start,end] : null;}
        const phase = (mode === 'center' ? centerPhases[statement] : stages[line]) || bi('Theo dõi thuật toán', 'Follow the algorithm');
        const view = {mode, chars, center, kind, candidate: candidate && [...candidate], accepted: accepted && [...accepted], checked,
            best: [start,end], bestText: chars.slice(start,end+1).join(''), bestUpdated: mode === 'center' ? statement === 'best_start, best_end = left, right' : line === 12,
            checking, table: x.dp || [], tested: [...tested], line, source: source[line-1].trim(), phase, final,
            answer: final ? trace.answer : null};
        return {arr: [], highlight: [], mark: [], codeLines: [line], codeBlock: mode === 'dp' ? 2 : 1, final,
            title: phase, note: bi('', ''), vars: Object.entries(x).map(([name,value])=>({name,value,rawValue:value})), palindrome5View: view};
    });
    return {s, original: s, answer: trace.answer, steps};
}
module.exports = {5: {...base, code, code2, code3, builder,
    allowEmptyInput:true,sourceLanguage:'python',code3Label:bi('Cách 3: Manacher · O(n)','Approach 3: Manacher · O(n)'),
    extraParams:base.extraParams.map(param=>param.key==='approach'?{...param,options:[...param.options,{value:'3',label:bi('Cách 3: Manacher · O(n)','Approach 3: Manacher · O(n)')}]}:param),
    complexity:{time:'O(n²)',space:'O(1)'},complexity2:{time:'O(n²)',space:'O(n²)'},complexity3:{time:'O(n)',space:'O(n)'}, debugMode: 'line-by-line',
    titleVi: bi('Chuỗi con đối xứng dài nhất', 'Longest palindromic substring'),
    inputLabel: bi('Chuỗi s · tối đa 32 ký tự', 'String s · up to 32 characters'),
    statement: bi('Tìm chuỗi con liên tiếp dài nhất đọc xuôi và ngược như nhau. Nếu có nhiều đáp án, giữ đoạn đầu tiên.',
        'Find the longest substring that reads the same both ways. Keep the first one in a tie.'),
    approach: [
        bi('Từ mỗi ký tự hoặc khe giữa hai ký tự, mở rộng khi hai đầu còn khớp.',
            'Start at each letter or gap and expand while the two ends match.'),
        bi('Xét đoạn ngắn trước. Khi hai đầu khớp, tra bảng để kiểm tra phần giữa.',
            'Start with short ranges. When the ends match, look up the interior in the table.'),
        bi('Dùng bán kính ở vị trí đối xứng, rồi thử mở rộng qua biên phải.',
            'Reuse the radius at the mirror position, then try extending past the right edge.'),
    ],
    liveArgs: (input, params={}) => [Number(params.approach)===3?parseManacher(input,true):parse(input)],
}};
