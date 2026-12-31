"use strict";

// These are counts of specific operations, not estimates of elapsed time.
// Compare the same input, including early exits, with two reference strategies.
function studyComparison(id, input, params, tr) {
  const compare = (a,b,method,unitA,unitB=unitA) => [
    {label:"Brute Force", value:a, unit:unitA},
    {label:"Optimized · " + method, value:b, unit:unitB},
  ];
  if (id === 5 || id === 3) {
    const s = Array.from(input);
    if (s.length > 250) return null;
    let brute = 0, fast = 0;
    if (id === 3) {
      for (let i=0; i<s.length; i++) {
        const seen = new Set();
        for (let j=i; j<s.length; j++) {
          brute++;
          if (seen.has(s[j])) break;
          seen.add(s[j]);
        }
      }
      return compare(brute,s.length,"Sliding Window",tr("ký tự đã đọc","character visits"));
    }
    for (let i=0; i<s.length; i++) {
      for (let j=i+1; j<s.length; j++) {
        for (let l=i,r=j; l<r; l++,r--) {
          brute++;
          if (s[l] !== s[r]) break;
        }
      }
      for (const start of [i,i+1]) {
        for (let l=i,r=start; l>=0 && r<s.length; l--,r++) {
          if (l !== r) fast++;
          if (s[l] !== s[r]) break;
        }
      }
    }
    return compare(brute,fast,tr("Mở rộng tâm","Expand centers"),tr("cặp vị trí so sánh","distinct-position comparisons"));
  }
  if (id === 1697 || id === 3108) {
    let data;
    try { data = JSON.parse(input); } catch { return null; }
    const edges = data?.edgeList || data?.edges, queries = data?.queries;
    if (!Array.isArray(edges) || !Array.isArray(queries) || edges.length * queries.length > 500000) return null;
    const graph = new Map();
    for (const [a,b,w] of edges) {
      if (!graph.has(a)) graph.set(a,[]);
      if (!graph.has(b)) graph.set(b,[]);
      graph.get(a).push([b,w]);
      graph.get(b).push([a,w]);
    }
    let visits = 0, maxLimit = -Infinity;
    for (const [u,v,limit=Infinity] of queries) {
      maxLimit = Math.max(maxLimit,limit);
      const stack = [u], seen = new Set(stack);
      while (stack.length) {
        const node = stack.pop();
        if (id === 1697 && node === v) break;
        for (const [neighbor,w] of graph.get(node) || []) {
          visits++;
          if (w < limit && !seen.has(neighbor)) {
            seen.add(neighbor);
            stack.push(neighbor);
          }
        }
      }
    }
    const unions = id === 3108 ? edges.length : edges.filter(e=>e[2]<maxLimit).length;
    return compare(visits,unions,"Union Find",tr("lượt duyệt cạnh DFS","DFS edge visits"),tr("cạnh đưa vào DSU","edges processed by DSU"));
  }
  if (id === 436) {
    const intervals = String(input).split(";").map(row=>row.split(",").map(Number));
    if (intervals.some(row=>row.length !== 2 || !row.every(Number.isFinite))) return null;
    const starts = intervals.map(row=>row[0]).sort((a,b)=>a-b);
    let checks = 0;
    for (const [,end] of intervals) {
      let lo = 0, hi = starts.length;
      while (lo < hi) {
        const mid = (lo+hi) >> 1;
        checks++;
        if (starts[mid] < end) lo = mid+1;
        else hi = mid;
      }
    }
    return compare(starts.length**2,checks,"Binary Search",tr("lượt so sánh đầu với cuối","start-to-end comparisons"));
  }
  if (id === 1570) {
    const [a,b] = String(input).split("|").map(row=>row.split(",").map(Number));
    if (!b || a.length !== b.length || [...a,...b].some(Number.isNaN)) return null;
    return compare(a.length,a.filter((x,i)=>x && b[i]).length,"Hash Map",tr("phép nhân","multiplications"));
  }
  if (![1,11,121,167,217,300,704,1524,2873,3171,3181].includes(id)) return null;
  const a = Array.isArray(input) ? input : String(input).replace(/[\[\]]/g,"").split(/[,\s]+/).filter(Boolean).map(Number);
  if (a.some(x => !Number.isFinite(x))) return null;
  const n = a.length, pairs = n*(n-1)/2;
  const pairUnit = tr("cặp đã xét","pairs checked");
  if (id === 3171) {
    let suffixes = new Set(), checks = 0;
    for (const x of a) {
      suffixes = new Set([x,...Array.from(suffixes,v=>v|x)]);
      checks += suffixes.size;
    }
    return compare(pairs+n,checks,"Suffix OR",tr("lượt tính |OR − k|","evaluations of |OR − k|"));
  }
  if (id === 3181) {
    // Count calls by multiplicity instead of expanding the exponential DFS tree.
    const rewards = [...new Set(a)].sort((x,y)=>x-y);
    let calls = 0;
    const states = new Map([[0,1]]);
    for (const x of rewards) {
      if (states.size > 50000) return null;
      for (const [total,count] of [...states]) {
        calls += count;
        if (!Number.isSafeInteger(calls)) return null;
        if (total < x) states.set(total+x,(states.get(total+x)||0)+count);
      }
    }
    return compare(calls,rewards.length,"Bitset",tr("lượt xét thưởng DFS","DFS decisions"),tr("lần dịch bitset","bitset shifts"));
  }
  if (id === 11) return compare(pairs,Math.max(n-1,0),"Two Pointers",pairUnit);
  if (id === 121) return compare(pairs,n,"Greedy",pairUnit,tr("giá đã đọc","prices read"));
  if (id === 1524) return compare(pairs+n,n,"Prefix Sum",tr("đoạn con","subarrays"),tr("phần tử","elements"));
  if (id === 2873) return compare(n*(n-1)*(n-2)/6,n,"Greedy",tr("bộ ba","triples"),tr("phần tử","elements"));
  let fast = 0;
  if (id === 300) {
    if (Number(params.approach) > 3) return null; // Variants with different objectives.
    const tails = [];
    for (const x of a) {
      let lo = 0, hi = tails.length;
      while (lo < hi) {
        const mid = (lo+hi) >> 1;
        fast++;
        if (tails[mid] < x) lo = mid+1;
        else hi = mid;
      }
      tails[lo] = x;
    }
    return [{label:"DP · O(n²)",value:pairs,unit:tr("so sánh","comparisons")},
      {label:"Optimized · Binary Search",value:fast,unit:tr("so sánh","comparisons")}];
  }
  if (id === 704) {
    const index = a.indexOf(params.target);
    let l=0, r=n-1;
    while (l<=r) {
      const mid = (l+r) >> 1;
      fast++;
      if (a[mid] === params.target) break;
      if (a[mid] < params.target) l=mid+1;
      else r=mid-1;
    }
    return compare(index<0?n:index+1,fast,"Binary Search",tr("vị trí đã xét","positions checked"));
  }
  if (n > 3000) return null;
  let brute = 0;
  outer: for (let i=0; i<n; i++) {
    for (let j=i+1; j<n; j++) {
      brute++;
      if (id === 217 ? a[i] === a[j] : a[i]+a[j] === params.target) break outer;
    }
  }
  if (id === 167) {
    for (let l=0,r=n-1; l<r;) {
      fast++;
      const sum = a[l]+a[r];
      if (sum === params.target) break;
      if (sum < params.target) l++;
      else r--;
    }
    return compare(brute,fast,"Two Pointers",pairUnit);
  }
  const seen = new Set();
  for (const x of a) {
    fast++;
    if (seen.has(id === 217 ? x : params.target-x)) break;
    seen.add(x);
  }
  return compare(brute,fast,id === 217 ? "Hash Set" : "Hash Map",pairUnit,tr("lượt tra cứu","lookups"));
}

function studyStats(trace) {
  let lines = 0, changes = 0, previous = new Map();
  const frequency = new Map();
  for (const step of trace) {
    for (const line of step.codeLines || []) {
      if (!Number.isInteger(line) || line < 1) continue;
      lines++;
      const key = [step.codeBlock || 1,line].join("/");
      frequency.set(key,(frequency.get(key) || 0)+1);
    }
    const current = new Map();
    for (const v of step.vars || []) {
      const key = debugVariableName(v), value = JSON.stringify(v.value);
      if (previous.has(key) && previous.get(key) !== value) changes++;
      current.set(key,value);
    }
    previous = current;
  }
  const hot = [...frequency].sort((a,b)=>b[1]-a[1]).slice(0,3);
  return {lines, changes, steps:trace.length, hot, truncated:!!trace[0]?.catalogLessonView?.trace?.truncated};
}

window.studyTools = (() => {
  const tr = (vi,en) => lang === "vi" ? vi : en;
  const esc = text => escapeHtml(String(text));
  const drawer = $("studyDrawer");
  const seek = $("debugSeek");
  let lesson, run, level = 1, showAll = false;
  const titles = () => ({
    hintSteps:tr("Gợi ý","Hint"),
    studyCost:tr("Chi phí & so sánh","Cost & comparison"),
    catalogJumpNav:tr("Chủ đề liên quan","Related tags"),
  });

  function links() {
    const costs = run ? tr("Phép tính","Operations") : tr("Độ phức tạp","Complexity");
    return [["hintSteps","✧",tr("Gợi ý","Hint")],["studyCost","▥",costs],["catalogJumpNav","#","Tags"]]
      .map(([id,icon,text])=>`<button type="button" data-drawer="${id}" aria-controls="studyDrawer"
        aria-expanded="${drawer.open && drawer.dataset.view===id}"><b aria-hidden="true">${icon}</b> ${text}</button>`).join("");
  }

  function renderHints() {
    const {guide,problem} = lesson;
    const prompts = problemHintSteps(guide.source,lang);
    const questions = {
      1: tr("Đã biết một số và tổng cần tìm. Số còn thiếu bằng bao nhiêu?", "Given one number and the target sum, which number is missing?"),
      5: tr("Tâm của một chuỗi đối xứng dài chẵn nằm ở đâu?", "Where is the center of an even-length palindrome?"),
      200: tr("Từ một ô đất, những ô nào thuộc cùng hòn đảo?", "Which cells can you reach from one land cell without crossing water?"),
      460: tr("Hai khóa được dùng cùng số lần. Khóa nào đã lâu hơn chưa được dùng?",
        "Two keys have the same count. Which was used less recently?"),
      465: tr("P0 gửi 10 rồi nhận 5. Để cân bằng, P0 cần trả thêm hay nhận lại bao nhiêu?", "P0 sent 10 and received 5. How much should P0 pay or receive to break even?"),
      488: tr("Nếu chèn G vào giữa RRGGRR, nhóm nào biến mất trước? Nhóm nào nối lại?", "Insert G in the middle of RRGGRR. Which run disappears first? Which balls meet next?"),
      672: tr("Bấm cùng một nút hai lần thì bóng thay đổi thế nào?", "What happens if you press the same button twice?"),
      228: tr("Từ 2 đến 4 còn thiếu số nào? Có thể gộp chúng vào một khoảng không?", "Which number is missing between 2 and 4? Can they share a range?"),
      142: lesson.method === 2 ? tr("Khi hai con trỏ gặp nhau, fast đã đi nhiều hơn slow bao nhiêu vòng?", "When the pointers meet, how many full laps ahead is fast?") : tr("Hai nút cùng giá trị có nhất thiết là cùng một nút?", "Do equal values always mean the same node?"),
      133: tr("Khi quay về một đỉnh đã sao chép, ta lấy bản sao ở đâu?", "Where do we find a previously copied node?"),
      913: tr("Chuột đã ở hang hoặc mèo đã bắt được chuột. Lượt trước có thể đi tới đó không?", "Which previous moves lead to the hole or a capture?"),
      1059: tr("Nếu một nhánh lặp mãi, mọi đường có kết thúc ở đích không?", "Can all paths finish at the destination if one loops forever?"),
      1136: tr("Những môn nào có thể học cùng kỳ đầu?", "Which courses can share the first term?"),
      1203: tr("Nếu hai món ở hai nhóm khác nhau, mũi tên giữa chúng buộc nhóm nào đứng trước?", "Which group must precede the other when an edge crosses groups?"),
      1245: tr("Từ một đỉnh bất kỳ, đỉnh xa nhất có thể là đầu đường kính không?", "Can the farthest vertex be a diameter endpoint?"),
      1462: tr("Nếu A → B và B → C, A có cần học trước C không?", "If A → B and B → C, must A precede C?"),
      4000: tr("Cùng tổng chữ số, 91 và 19 khác nhau ở đâu?", "91 and 19 have the same digit sum. What makes one larger?"),
      4003: tr("Nếu chờ một lượt, bạn sẽ đi được hướng nào mà không bị phạt?", "After waiting once, which directions avoid a penalty?"),
      4008: tr("Sau trận, điểm cộng có được giữ lại không?", "Does the bonus survive a fight?"),
      4010: tr("Chia cả hai số cho cùng ƯCLN thì tích giảm bao nhiêu lần?", "What happens to the product when both numbers are divided by their GCD?"),
      4011: tr("Khi thêm một số, cần đếm lại cả đoạn không?", "When one number is added, must you recount the entire range?"),
      4012: tr("Mốc hoàn thành nào đầu tiên vượt thời gian đã làm?", "Which finish time first exceeds the time worked?"),
      4013: tr("Nếu chẵn góp +b, lẻ góp −a thì tổng hợp lệ mang dấu gì?", "If even contributes +b and odd −a, what sign must a valid sum have?"),
      4014: tr("Cùng giảm 50%, món nào tiết kiệm được nhiều tiền hơn?", "Which item saves more money with the same 50% coupon?"),
      4015: tr("Các nút cùng tầng có chung hệ số không?", "Do nodes on a level have the same multiplier?"),
      4016: tr("Một đường ngang hoặc dọc có thể tách hai hình vuông không chung ô không?", "Can a horizontal or vertical line separate two disjoint squares?"),
      4017: tr("Nếu biết đỉnh cuối, có bao nhiêu vị trí bắt đầu đứng trước nó?", "How many starts lie before the latest peak?"),
      4018: tr("Đã cộng đường từ u tới v thì có cần cộng chiều ngược lại không?", "If you counted u to v, should you count v to u too?"),
      4019: tr("Sau khi bỏ chữ, vị trí tiếp theo tính theo chuỗi nào?", "After skipping a letter, which string determines the next index?"),
      4020: tr("Đi xuống ba tầng có làm giảm tổng quãng đường không?", "Does going down three floors reduce distance traveled?"),
      4021: tr("Từ z đến a chỉ cần mấy lần tăng?", "How many increments take z to a?"),
      4022: tr("Mười số có d chữ số chiếm bao nhiêu vị trí?", "How many positions do ten d-digit numbers occupy?"),
      4023: tr("Nếu còn ba người chờ, đi hai tầng tốn bao nhiêu điểm?", "With three requests waiting, what does traveling two floors cost?"),
      1791: tr("Nếu chỉ nhìn hai cạnh đầu, nút nào xuất hiện ở cả hai?", "Which node appears in both of the first two edges?"),
      4050: tr("Sau hai ngày ghi 1 rồi 2 điểm, nếu nghỉ một ngày thì ngày tiếp theo ghi được mấy điểm?", "After earning 1 then 2 points and resting a day, how many points do you earn next?"),
      9025: tr("Video 1 và 3 cùng được 4 điểm. Nếu xếp ID theo thứ tự chuỗi giảm dần, video nào đứng trước?", "Videos 1 and 3 both have 4 points. Which ID comes first in descending string order?"),
      2078: tr("Nếu hai nhà đầu đường và cuối đường cùng màu, bạn sẽ dịch con trỏ nào để tìm nhà khác màu?", "If both end houses have the same color, which pointer could you move to find a different color?"),
      2077: tr("Nếu có hành lang 1–2 và 2–4, cần thêm hành lang nào để quay về phòng 1 sau đúng ba bước?", "With corridors 1–2 and 2–4, which corridor gets you back to room 1 in exactly three steps?"),
      2076: tr("Nếu 0 và 2 đã cùng nhóm, 2 có thể kết bạn với 1 khi cấm cặp 0 và 1 không?", "If 0 and 2 are in one group and 0 and 1 must stay apart, can 2 and 1 become friends?"),
      2075: tr("Từ ô (0, 0), đi xuống 1 hàng và sang phải 1 cột. Bạn đến ô nào?", "From (0, 0), move down one row and right one column. Which cell is next?"),
      2074: tr("Nhóm thứ 3 chỉ còn 2 nút. Bạn sẽ dùng số 3 hay số 2 để quyết định đảo?", "Group 3 has only two nodes left. Should 3 or 2 decide whether to reverse it?"),
      2073: tr("Khi người k mua vé cuối, người đứng ngay sau còn được mua trong vòng đó không?", "When person k buys their last ticket, does the next person get a turn in that round?"),
      2072: tr("Một trường có hai bạn cùng được 90 điểm. COUNT(*) sẽ tính mấy bạn?", "Two students at one university both scored 90. How many does COUNT(*) include?"),
      2071: tr("Nếu chỉ giao 2 việc, bạn sẽ chọn 2 việc nào và 2 người nào để dễ thành công nhất?", "If assigning just two tasks, which two tasks and which two workers give you the best chance?"),
      2070: tr("Hai món cùng giá nhưng khác độ đẹp. Nếu vừa đủ tiền, bạn cần xét mấy món?", "Two items have the same price but different beauty. If your budget equals that price, how many must you check?"),
      2069: tr("Sau đúng một vòng, robot trở về (0, 0) từ phía nào?", "After a full lap, from which side does the robot enter (0, 0)?"),
      2068: tr("Nếu một chữ xuất hiện 4 lần trong từ đầu và 1 lần trong từ sau, độ chênh có vượt 3 không?", "If a letter occurs 4 times in the first word and once in the second, does its gap exceed 3?"),
      2067: tr("Nếu có hai chữ khác nhau, mỗi chữ xuất hiện 3 lần, đoạn đó dài bao nhiêu?", "If two distinct letters occur three times each, how long is the substring?"),
      2066: tr("Khi chuyển tài khoản, số dư có được cộng tiếp từ tài khoản trước không?", "Should a new account inherit the previous account’s balance?"),
      2065: tr("Nếu còn 9 giây mà đường ngắn nhất về 0 mất 10 giây, có nên đi tiếp nhánh này?", "With 9 seconds left and a 10-second shortest return to 0, can this branch still work?"),
      2064: tr("Mỗi cửa hàng nhận tối đa 3 món. Có 11 món cùng loại thì cần mấy cửa hàng?", "Each store takes up to 3 items. How many stores do 11 identical items need?"),
      2062: tr("Trong aaeiou, nếu bỏ chữ a đầu tiên thì đoạn còn lại có đủ năm nguyên âm không?", "In aaeiou, can you drop the first a and still keep all five vowels?"),
      2061: tr("Quay lại cùng một ô nhưng nhìn sang hướng khác, robot có nhất thiết đi theo đường cũ không?", "If the robot revisits a cell facing a different direction, must its next move be the same?"),
      2059: tr("Nếu đích là −4, ta nên kiểm tra đích hay giới hạn 0–1000 trước?", "If the goal is −4, should you check the goal or the 0–1000 range first?"),
      2058: tr("Trong 2 → 5 → 5, nút giữa có cao hơn cả hai nút bên cạnh không?", "In 2 → 5 → 5, is the middle node higher than both neighbors?"),
      2057: tr("Ở vị trí 12, bạn cần so 12 hay 2 với nums[12]?", "At index 12, should you compare nums[12] with 12 or 2?"),
      2055: tr("Nếu đoạn bắt đầu bằng đĩa, nến nào mới là biên trái?", "If a range starts with a plate, which candle sets the left boundary?"),
      2054: tr("Nếu sự kiện trước kết thúc ở 4, sự kiện sau có thể bắt đầu ở 4 không?", "If one event ends at 4, can the next start at 4?"),
      2053: tr("Khi mới gặp một chuỗi, bạn đã biết nó có xuất hiện lần nữa không?", "When you first see a string, do you know if it will appear again?"),
      4024: tr("Đi ngang rồi dọc hết bao nhiêu ô? Nếu hai drone gần bằng nhau, có cần đổi lựa chọn không?", "How many steps across and up or down? Should a tie replace the current choice?"),
      4007: tr("Để dựng cột cao H, tấm dài x cần ghép với tấm dài bao nhiêu? Nếu hai tấm bằng nhau thì sao?", "At height H, what length pairs with x? What if the two lengths are equal?"),
      4006: tr("Ghép mỗi 0 với một 1. Còn dư mấy ký tự thì vẫn xếp xen kẽ được?", "Pair each 0 with a 1. How many unpaired bits can an alternating string have?"),
      3530: tr("Khi cả hai đỉnh đều có thể chọn, đỉnh nào được lợi hơn nếu xếp muộn một vị trí?", "When two nodes are available, which one gains more by moving one slot later?"),
      4005: tr("Nếu mọi phần tử đều đổi, cần ít nhất mấy phép? Muốn ít hơn, nên thử những đích nào?", "If every value changes, how many operations are needed? Which targets could beat that?"),
      4004: tr("Ô đầu và ô cuối cũng là hàng xóm. Ô thiếu có thể nhận từ phía nào?", "The first and last cells are neighbors. Which side can supply a deficit?"),
      4002: tr("Muốn tích là số lẻ, từng thừa số phải như thế nào?", "For a product to be odd, what must be true of every factor?"),
      4001: tr("Nếu A chưa có dữ liệu ở mốc t, hãy nhìn sang phải. Mốc nào của A gần nhất?", "If A has no value at t, which sample is closest on its right?"),
      4132: tr("Nếu tổng chạm k, đổi với số lớn hơn có giúp vượt k ngay không?", "Could swapping in a larger number skip k?"),
      4133: tr("Chọn cùng số phần tử ở hai phía. Tổng nào xuất hiện hai lần?", "Pick equally many values on both sides. Which sum occurs on both?"),
      4134: tr("Hai điều kiện cùng đúng thì ô đó thay đổi bao nhiêu?", "What happens when both conditions hold?"),
      4135: tr("Cửa hai chiều. Có thể bắt đầu tìm từ đích không?", "Doors work both ways. Can you search from the target?"),
      4136: tr("Một lần thay x đổi tất cả các ô nào?", "Which positions change together when you replace x?"),
      4137: tr("Ít lần lật nhất có luôn rẻ nhất không?", "Are the fewest flips always the cheapest?"),
      4138: tr("Hạ ô giữa hai đỉnh có giúp cả hai cùng lúc không?", "Can lowering one valley help both neighbors?"),
      4156: tr("Khi đã quét đến R, những đoạn hợp lệ nào vẫn bắt đầu trước L?", "Once the sweep reaches R, which valid ranges still start before L?"),
      4155: tr("Khi nối thêm x, những bit 1 nào của AND cũ còn lại?", "When you append x, which 1 bits of the previous AND survive?"),
      4154: tr("Khi một chữ xuất hiện nhiều lần, ghép lần đầu với vị trí nào trong t?", "When a letter repeats, which position in t should its first occurrence use?"),
      4153: tr("Từ cấp 69 lên 70, bạn dùng fastRate hay slowRate?", "Going from level 69 to 70, do you pay fastRate or slowRate?"),
      4152: tr("Nếu ở cùng hàng 4 lượt, bạn trả phí ở lại bao nhiêu lần và mỗi lần mất bao nhiêu?", "Over four turns in the same row, how many stay fees do you pay and how much is each?"),
      4151: tr("Nếu min là 2, max phải đạt mốc nào để được điểm thứ ba?", "With minimum 2, how high must the maximum reach to earn a third point?"),
      4150: tr("Để kết thúc bằng 2, cột ngay trước có thể chọn những số nào?", "Which values can immediately precede a 2?"),
      4149: tr("Nếu min nhỏ hơn max, phép chia lấy phần nguyên min // max cho ra bao nhiêu?", "When min is less than max, what does min // max return?"),
      4148: tr("Nếu b chỉ được tính một lần, chữ b thứ hai còn được điểm không?", "If b can score only once, does the second b earn a point?"),
      4147: tr("Khi chia đôi mảng, những đoạn nào chưa được tính ở cả hai nửa?", "Which ranges are missed when you solve the two halves separately?"),
      4146: tr("Cùng ở trạng thái 0, phí ở lại sau 1 lượt và sau 3 lượt có giống nhau không?", "Does staying in state 0 cost the same after one turn and after three turns?"),
      4145: tr("Nếu có ba số 1, vì sao không thể ghép số đầu với số cuối?", "With three copies of 1, why can't the first and last form a valid pair?"),
      4144: tr("Khi thêm một ô bên phải, min và max có thể thay đổi thế nào?", "How can one new value on the right change the minimum and maximum?"),
      4143: tr("Tốt có thể tới đích mà không cần lên hàng 8 không?", "Can the pawn reach the target before promotion?"),
      4142: tr("Khi vạch cắt dịch sang phải, bên trái có thể mất chữ nào không?", "Can the left side lose a letter when the cut moves right?"),
      4141: tr("Khi chọn số tiếp theo, bạn cần kiểm tra hiệu hai giá trị hay khoảng cách giữa hai chỉ số?", "Do you test the difference in values or the gap between indices?"),
      2183: tr("Nếu hai số có cùng GCD với k, chúng ghép được với cùng những số nào?", "If two values share the same GCD with k, can they pair with the same earlier values?"),
      4140: tr("Khi j tiến một bước, chỉ số nào bên trái vừa đủ xa để ghép cặp?", "When j moves forward, which left index first becomes eligible?"),
      4139: tr("Số nguyên tố nhỏ nhất là bao nhiêu?", "What is the smallest prime?"),
      4131: tr("Lùi 26 bước trên bảng chữ cái, bạn dừng ở đâu?", "After 26 steps around the alphabet, where do you land?"),
      4130: tr("Chỉ có 2 người lớn. Hai viên còn dư sẽ đến hàng nào?", "Only two adults are waiting. Which line gets the two spare candies?"),
      3964: tr("Đặt đèn mới ngay bên phải ô tối đầu tiên thì chiếu được tối đa bao nhiêu ô tối?",
        "How many dark cells can one new lamp cover just to the right of the first dark cell?"),
      1591: tr("Nếu khung màu A chứa một ô màu B, màu nào phải in sau?", "If A covers a B cell, which color prints last?"),
      631: tr("Nếu A1 nằm cả trong A1:B2 và đứng riêng trong SUM, ta cộng A1 mấy lần?",
        "If SUM lists A1 and A1:B2, how many times does A1 count?"),
      732: tr("Một lịch kết thúc lúc 20, lịch khác bắt đầu lúc 20. Có lúc nào cả hai cùng diễn ra?",
        "One event ends at 20 and the next starts at 20. Are both ever active together?"),
      759: tr("A bận đến 3, B bận đến 5. Nếu ca tiếp theo bắt đầu lúc 7, cả nhóm rảnh từ lúc nào?",
        "A works until 3 and B until 5. The next shift starts at 7. When is everyone free?"),
      207: tr("Hàng đợi đã trống nhưng vẫn còn môn chưa học. Những môn đó đang chờ nhau thế nào?",
        "The queue is empty with courses left. Which ones are waiting on each other?"),
      210: tr("Môn nào không còn thiếu điều kiện tiên quyết?", "Which courses have no unmet prerequisites?"),
      269: tr("Ở hai từ kề nhau, cặp chữ khác nhau đầu tiên cho biết gì?", "What does the first differing pair tell us?"),
      310: tr("Sau khi bỏ cùng lúc mọi lá, tâm cây có thay đổi không?", "Does removing all leaves at once change the center?"),
      444: tr("Nếu có hai số cùng chọn được, thứ tự còn duy nhất không?", "Can the order be unique with two available choices?"),
      851: tr("Nếu A giàu hơn B và B giàu hơn C, C có cần so sánh điểm quiet với A không?",
        "A is richer than B, and B is richer than C. Should C consider A’s quiet score too?"),
      1109: tr("Đặt 10 ghế từ chuyến 1 đến hết chuyến 2. Từ chuyến nào cần trừ 10 ghế?", "A booking adds 10 seats on flights 1 and 2. At which flight should you subtract 10?"),
      1229: tr("A rảnh từ 10, B rảnh từ 12. Cả hai có thể bắt đầu họp sớm nhất lúc nào?",
        "A is free from 10 and B from 12. When can both start?"),
      1288: tr("Hai đoạn cùng điểm đầu. Xét đoạn nào trước để dễ nhận ra đoạn bị bao phủ?",
        "If two intervals start together, which should come first to make coverage easy to spot?"),
      1943: tr("Hai đoạn đều có tổng 12. Nếu màu 5 và 7 đổi thành 1 và 11, có được gộp không?",
        "Two intervals both total 12. If colors 5 and 7 become 1 and 11, can you merge them?"),
      3842: tr("Một bóng bị bấm 2 lần, rồi 3 lần. Khi nào bóng sáng?", "Try two presses and then three. When is the bulb on?"),
    };
    const first = questions[problem.id] || (guide.question !== guide.idea && guide.question) ||
      prompts.find(p => p.prompt !== guide.idea)?.prompt || tr("Thử giải bằng tay với ví dụ nhỏ nhất.", "Solve the smallest example by hand.");
    const texts = [first,guide.idea,tr("Thử từng bước","Walk through it")];
    $("hintLevels").innerHTML = texts.slice(0,level).map((s,i)=>`<article>
      <small>${tr("Gợi ý","Hint")} ${i+1} / 3</small><p>${esc(s)}</p></article>`).join("");
    const host = $("problemHint");
    host.hidden = level < 3;
    if (level === 3) {
      const toggle = host.querySelector("button");
      if (toggle?.getAttribute("aria-expanded") === "false") toggle.click();
    }
    $("moreHint").hidden = level === 3;
    $("moreHint").textContent = tr("Mở gợi ý","Reveal hint") + " " + (level+1) + " →";
  }

  function bars(rows) {
    const max = Math.max(1,...rows.map(r=>r.value));
    return rows.map(({label,value,unit})=>`<div class="cost-row">
      <strong>${esc(label)}</strong><div><b>${value.toLocaleString()}</b> ${esc(unit)}</div>
      <meter min="0" max="${max}" value="${value}" aria-label="${esc(label)}"></meter>
    </div>`).join("");
  }

  function hotLines(stats,problem) {
    if (!stats.hot.length) return "";
    const items = stats.hot.map(([key,hits])=>{
      const [block,line] = key.split("/").map(Number);
      const source = block > 1 ? problem["code"+block] : problem.code;
      const name = tr("Dòng ","Line ") + line;
      return `<div class="hot-line"><span>${name}</span><meter min="0" max="${stats.hot[0][1]}" value="${hits}" aria-label="${name}"></meter>
        <b>× ${hits}</b><code>${esc(source?.[line-1]?.trim() || "")}</code></div>`;
    });
    return `<details class="hot-lines"><summary>${tr("Dòng được tô nhiều nhất","Most highlighted lines")}</summary>
      ${items.join("")}</details>`;
  }

  function renderCost() {
    const {problem,method} = lesson;
    const cx = problem["complexity"+method] || problem.complexity;
    const host = $("studyCost");
    host.innerHTML = cx ? `<div class="cost-bounds"><span>${tr("Thời gian","Time")}<b>${esc(cx.time)}</b></span>
      <span>${tr("Bộ nhớ","Space")}<b>${esc(cx.space)}</b></span></div><p>${esc(pick(cx.note) || "")}</p>` : "";
    if (!run || run.method !== method) {
      host.innerHTML += `<p>${tr("Chạy minh họa để đếm trên đầu vào của bạn.","Run the visualization to see counts for your input.")}</p>`;
      return;
    }
    const {input,params} = run;
    const stats = run.stats ??= studyStats(run.trace);
    const rows = studyComparison(problem.id,input,params,tr);
    const options = problem.extraParams?.find(p=>p.key==="approach")?.options || [];
    const inputText = (typeof input === "string" ? input : JSON.stringify(input)) +
      Object.entries(params).filter(([k])=>k!=="approach").map(([k,v])=>` · ${k} = ${v}`).join("");
    host.innerHTML += `<h3>${tr("Lần chạy gần nhất","Last run")}</h3><code>${esc(inputText.slice(0,150))}${inputText.length>150?"…":""}</code>
      <div class="cost-bounds"><span>${tr("Bước minh họa","Trace steps")}<b>${stats.steps}</b></span>
      <span>${tr("Lượt đổi giá trị","Value changes")}<b>${stats.changes}</b></span></div>
      <p>${tr("Đếm số biến đổi giá trị giữa hai bước liên tiếp. Một bước có thể gộp nhiều phép tính.","Counts changed variable values between consecutive steps. A step can group several operations.")}</p>
      ${stats.truncated ? tr("Chỉ tính phần đã ghi lại.","Only the recorded portion is counted.") : ""}
      ${hotLines(stats,problem)}`;
    if (rows) host.innerHTML += `<h3>${tr("Hai cách trên cùng đầu vào","Two strategies, same input")}</h3>${bars(rows)}
      <p>${tr("Đếm thao tác chính của hai cách tham khảo. Độ dài thanh biểu thị số lượt, không đo thời gian.","Counts key operations of two reference strategies. Bar lengths show counts, not timings.")}</p>`;
    if (problem.id === 1) {
      host.innerHTML += `<h3>${tr("Nếu cặp đúng nằm cuối?","What if the match comes last?")}</h3>
        <label for="pairSize">n = <output id="pairCount"></output></label>
        <input id="pairSize" type="range" min="3" max="100" value="10">
        <div id="pairExample"></div>`;
    }
    if (options.length > 1) {
      host.innerHTML += `<h3>${tr("So sánh cách giải","Compare approaches")}</h3>
        <label>${esc(pick(options.find(o=>Number(o.value)===method)?.label))}</label>
        <select id="compareMethod" aria-label="${tr("So sánh với","Compare with")}">${options.filter(o=>Number(o.value)!==method).map(o=>
          `<option value="${Number(o.value)}">${esc(pick(o.label))}</option>`).join("")}</select>
        <button type="button" id="compareRun">${tr("Chạy so sánh","Run comparison")}</button>
        <div id="compareResult" aria-live="polite"></div>`;
      $("compareRun").onclick = compare;
      $("compareMethod").onchange = () => { $("compareResult").replaceChildren(); };
    }
    if ($("pairSize")) {
      const slider = $("pairSize");
      slider.oninput = () => {
        const n = Number(slider.value);
        $("pairCount").textContent = n;
        $("pairExample").innerHTML = bars(studyComparison(1,Array.from({length:n},(_,i)=>i+1),{target:2*n-1},tr));
      };
      slider.oninput();
    }
  }

  async function compare() {
    const target = $("compareResult"), button = $("compareRun"), select = $("compareMethod");
    const method = Number(select.value), {problem} = lesson;
    const current = run;
    button.disabled = select.disabled = true;
    target.textContent = tr("Đang chạy…","Running…");
    try {
      const res = await fetch(`/api/problem/${problem.id}/solve`, {
        method:"POST", headers:{"Content-Type":"application/json"},
        body:JSON.stringify({input:current.input,params:{...current.params,approach:method}}),
      });
      const result = await res.json();
      if (!res.ok) throw Error(result.error);
      const other = result.visitAllReplay ? { lines:result.visitAllReplay } : studyStats(result.steps);
      const rows = [[current.method,current.stats],[method,other]].map(([id,counts])=>({
        label:tr("Cách ","Approach ")+id, value:counts.lines, unit:tr("lượt tô dòng","line highlights"),
      }));
      target.innerHTML = bars(rows) + `<p>${tr("So sánh số dòng được tô trong minh họa. Số dòng phụ thuộc độ chi tiết của mỗi cách.","Compares highlighted lines in each trace. Counts depend on the detail of each illustration.")}</p>`;
    } catch (error) {
      target.textContent = error.message || tr("Không thể so sánh.","Comparison unavailable.");
    } finally { button.disabled = select.disabled = false; }
  }


  function sync() {
    document.querySelectorAll("[data-drawer]").forEach(button =>
      button.setAttribute("aria-expanded",String(drawer.open && button.dataset.drawer === drawer.dataset.view)));
  }
  function open(view) {
    stopPlay();
    drawer.dataset.view = view;
    const labels = titles();
    $("drawerTitle").textContent = labels[view];
    $("closeDrawer").setAttribute("aria-label",tr("Đóng","Close"));
    $("drawerError").textContent = "";
    for (const id of Object.keys(labels)) $(id).hidden = id !== view;
    if (view === "hintSteps") renderHints();
    if (view === "studyCost") renderCost();
    if (!drawer.open) {
      if (matchMedia("(max-width: 1050px)").matches) drawer.showModal();
      else drawer.show();
    }
    drawer.scrollTop = 0;
    sync();
  }
  document.addEventListener("click",event=>{
    const button = event.target.closest("[data-drawer]");
    if (!button) return;
    if (drawer.open && drawer.dataset.view === button.dataset.drawer) drawer.close();
    else open(button.dataset.drawer);
  });
  document.addEventListener("keydown",event=>{
    if (event.key === "Escape" && drawer.open) drawer.close();
  });
  $("closeDrawer").onclick = () => drawer.close();
  drawer.addEventListener("close",sync);
  $("moreHint").onclick = () => {
    level = Math.min(3,level+1);
    renderHints();
    if (level === 3) $("problemHint").querySelector("button:not(:first-child),summary")?.focus({preventScroll:true});
  };
  function prepare(problem,guide,method) {
    if (lesson?.problem.id !== problem.id || lesson.method !== method) level = 1;
    lesson = {problem,guide,method};
    $("problemTools").innerHTML = links();
    if (drawer.open) open(drawer.dataset.view);
  }
  function capture(input,params,trace) {
    run = {input,params,method:Number(params.approach)||1,trace};
    $("problemTools").innerHTML = links();
    if (drawer.open) drawer.close();
  }
  function reset() {
    drawer.close();
    level = 1;
    run = lesson = null;
    showAll = false;
  }

  function variables(grid,previous) {
    const count = grid.children.length;
    const changed = grid.querySelectorAll(".changed").length;
    const filter = $("varFilter");
    grid.classList.toggle("only-changes",!showAll);
    filter.hidden = count === changed;
    filter.textContent = showAll ? tr("Thu gọn","Collapse") : tr("Tất cả","All") + " (" + count + ")";
    filter.setAttribute("aria-expanded",String(showAll));
    $("varStatus").textContent = changed ? tr("Vừa đổi","Changed") : previous
      ? tr("Không có biến thay đổi","No changes") : tr("Biến ban đầu","Initial variables");
    filter.onclick = () => { showAll = !showAll; variables(grid,previous); };
  }

  seek.oninput = () => {
    stopPlay();
    stepIndex = Number(seek.value);
    renderStep();
  };
  function playback(learning) {
    if (!learning) {
      seek.max = steps.length-1;
      seek.value = stepIndex;
      seek.setAttribute("aria-label",tr("Chọn bước","Choose step"));
      $("firstBtn").setAttribute("aria-label",tr("Bước đầu","First step"));
      $("lastBtn").setAttribute("aria-label",tr("Bước cuối","Last step"));
    }
    // Keep examples and algorithm-specific jumps. The shared bar owns line navigation.
    const duplicate = /^(?:làm lại|bắt đầu lại|từ đầu|reset|restart|first|dòng tiếp(?: theo)?|next line|dòng trước|prev(?:ious)? line|kết quả|đáp án|answer|result|last|finish|play|pause|chạy|tạm dừng)$/i;
    for (const button of document.querySelectorAll("#vizBody .viz-right button")) {
      if (button.closest(".replay-examples, [data-replay-example]")) continue;
      const label = button.textContent.replace(/F10|[→←↻↺⏮⏭▶⏸]/g,"").trim();
      const replay = button.closest("nav, [class*='actions'], [class*='controls'], [data-replay-step]");
      button.classList.toggle("shared-playback",Boolean(replay && duplicate.test(label)));
    }
  }
  return {links, prepare, capture, reset, playback, variables};
})();
