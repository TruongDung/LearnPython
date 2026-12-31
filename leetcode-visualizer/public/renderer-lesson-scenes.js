"use strict";

// Learn samples meaningful frames from the same immutable trace used by Debug.
window.lessonScenes = (() => {
  const state = (tone) => (tone ? `data-study-state="${tone}"` : "");
  const chip = (text, tone = "") => `<b ${state(tone)}>${escapeHtml(String(text ?? "·"))}</b>`;
  const row = (...parts) => `<div class="ls-row">${parts.join("")}</div>`;
  const strip = (items, tone = () => "", separator = "") =>
    items.map((x, i) => chip(x, tone(i, x))).join(separator);
  const math = (...items) => `<div class="ls-math">${items.join(" ")}</div>`;
  const seq = (n) => Array.from({ length: n }, (_, i) => i);
  const prompt = {
    4003: [
      "Từ S đến cờ tốn ít nhất bao nhiêu? Đi ngược hướng hoặc chờ thì trả phí phạt ở ô hiện tại.",
      "What is the cheapest route from S to the flag? Waiting or moving against the arrows costs the current cell’s fee.",
    ],
    3530: [
      "u → v nghĩa là u phải đứng trước v. Thứ tự nào cho tổng điểm cao nhất?",
      "Place each arrow’s source before its destination. Which order earns the most points?",
    ],
    4008: ["Bắt đầu với bao nhiêu sức để thắng hết quái? ⚡ chỉ giúp so sức.","How little starting power beats every monster? ⚡ only helps during the check."],
    4010:["Chia mỗi số trong cặp cho ƯCLN. Cặp nào cho tích lớn nhất?","Divide both numbers by their GCD. Which pair gives the largest product?"],
    4011:["Có bao nhiêu đoạn có số lẻ và tỉ lệ chẵn/lẻ ≤ a/b?","How many ranges contain an odd number and have even/odd ≤ a/b?"],
    4012:["Sau từng ca còn mấy việc, kể cả việc dở? Xong hết thì ca sau làm lại.","How many tasks remain after each shift, including partial ones? Restart next shift if all finish."],
    4013:["Đếm được bao nhiêu đoạn có số lẻ và tỉ lệ chẵn/lẻ ≤ a/b bằng tổng tiền tố?","How many ranges contain an odd number and meet even/odd ≤ a/b using prefix sums?"],
    4014:["Mỗi món dùng tối đa một mã. Ghép thế nào để trả ít nhất?","Use at most one coupon per item. Which pairing minimizes the bill?"],
    4015:["Từ tầng sâu nhất lên gốc, nhân từng tầng với 1, 2, 3… Tổng là bao nhiêu?","Weight the deepest level by 1, the next by 2 and so on. What is the total?"],
    4016:["Hai hình vuông toàn số 1, bằng nhau và không chung ô. Mỗi hình rộng tối đa bao nhiêu ô?","Find two equal, non-overlapping squares of ones. What is the largest area of each?"],
    4017:["Sau mỗi lần cập nhật, có bao nhiêu đoạn con trong vùng hỏi chứa một đỉnh ở bên trong?","How many subarrays in each requested range contain an interior peak after updates?"],
    4018:["Tổng số cạnh trên các đường nối từng cặp nút cùng nhóm là bao nhiêu?","How many edges in total connect all same-group pairs along their paths?"],
    4019:["Bỏ chữ trùng nếu cách lần giữ gần nhất không quá k vị trí. Còn chuỗi nào?","Skip repeats within k positions of the last retained copy. Which string remains?"],
    4020:["Đi từ tầng 0 theo đúng thứ tự yêu cầu. Thang đi tổng cộng mấy tầng?","Starting at 0, visit each request in order. How many floors are traveled?"],
    4021:["Xoay trái hoặc tăng một chữ, z quay về a. Cần ít nhất mấy bước để đối xứng?","Rotate left or increment a letter, wrapping z to a. How few steps make a palindrome?"],
    4022:["Các khối số lần lượt tăng rồi giảm. Chữ số thứ k, đếm từ 1, là gì?","Number blocks alternate direction. Which digit is at position k, counting from 1?"],
    4023:["Mỗi yêu cầu đang chờ mất 1 điểm mỗi giây. Nên đi tầng nào trước để tổng phạt nhỏ nhất?","Each waiting request costs one point per second. Which route minimizes the total penalty?"],
    1791: [
      "Nút nào nối với tất cả các nút còn lại? Thử tìm chỉ bằng hai cạnh đầu.",
      "Which node connects to every other node? Try using just the first two edges.",
    ],
    4050: [
      "Cần ít nhất bao nhiêu ngày để đạt đúng {n} điểm? Sau ngày nghỉ, bạn bắt đầu lại từ 1.",
      "What is the fewest days to score exactly {n}? After a rest day, start again at 1.",
    ],
    9025: [
      "Sau khi video {id} được cộng 1 điểm, những video nào sẽ lọt Top {k}?",
      "Which videos make the top {k} after video {id} gains one point?",
    ],
    2078: [
      "Hai nhà khác màu xa nhất cách nhau bao nhiêu đoạn đường?",
      "How many gaps separate the two furthest houses of different colors?",
    ],
    2077: [
      "Có bao nhiêu cách đi qua 3 phòng rồi quay về điểm xuất phát? Mỗi tam giác chỉ tính một lần.",
      "How many three-room loops return to the start? Count each triangle once.",
    ],
    2076: [
      "Lời mời nào có thể chấp nhận mà vẫn giữ các cặp bị cấm ở hai nhóm khác nhau?",
      "Which requests keep every restricted pair in separate groups?",
    ],
    2075: [
      "Đọc chéo ↘ từ từng ô ở hàng đầu. Bỏ dấu cách cuối chuỗi. Bạn đọc được gì?",
      "Read diagonally ↘ from each top cell. Drop trailing spaces. What message do you get?",
    ],
    2074: [
      "Chia thành nhóm 1, 2, 3… nút. Đảo nhóm có số nút thực tế chẵn. Danh sách mới trông thế nào?",
      "Make groups of 1, 2, 3… nodes. Reverse those with an even actual length. What order do you get?",
    ],
    2073: [
      "Mỗi giây bán 1 vé. Ai cần thêm vé quay lại cuối hàng. Sau mấy giây người #{k} mua đủ?",
      "One ticket per second. Anyone needing more rejoins the line. When does #{k} finish?",
    ],
    2072: [
      "Trường nào có nhiều sinh viên đạt từ 90 điểm hơn? Bằng nhau thì hòa.",
      "Which university has more students scoring at least 90? Equal counts mean a tie.",
    ],
    2071: [
      "Mỗi người nhận tối đa một việc và một viên thuốc. Giao được nhiều nhất bao nhiêu việc?",
      "Each worker can take one task and at most one pill. How many tasks can you assign?",
    ],
    2070: [
      "Với mỗi ngân sách, độ đẹp cao nhất mua được là bao nhiêu? Ghi 0 nếu không đủ tiền.",
      "What’s the highest beauty each budget can buy? Use 0 if nothing fits.",
    ],
    2069: [
      "Robot chỉ rẽ trái khi bước tiếp theo ra ngoài lưới. Cuối cùng robot ở ô nào và nhìn hướng nào?",
      "The robot turns left only when the next step would leave the grid. Where does it finish and which way does it face?",
    ],
    2068: [
      "Hai từ có gần tương đương không? Mỗi chữ được phép chênh tối đa 3 lần.",
      "Are these words almost equivalent? Each letter’s counts must differ by at most 3.",
    ],
    2067: [
      "Có bao nhiêu đoạn liên tiếp mà mỗi chữ có mặt trong đoạn xuất hiện đúng {count} lần?",
      "How many substrings contain exactly {count} copies of each letter present?",
    ],
    2066: [
      "Mỗi tài khoản bắt đầu từ 0. Sau mỗi lần nạp hoặc rút, số dư là bao nhiêu?",
      "Each account starts at zero. What is the balance after each deposit or withdrawal?",
    ],
    2065: [
      "Đi từ 0 rồi về 0 trong {budget} giây, mỗi nút chỉ tính điểm một lần. Bạn lấy được tối đa bao nhiêu điểm?",
      "Start and end at 0 within {budget} seconds. Each node scores once. How many points can you collect?",
    ],
    2064: [
      "Mỗi cửa hàng chỉ nhận một loại. Có thể hạ giới hạn xuống mấy món mỗi cửa hàng mà vẫn chia hết hàng?",
      "Each store takes one product type. What is the smallest limit per store that fits all items?",
    ],
    2062: [
      "Có bao nhiêu chuỗi con chỉ gồm nguyên âm và chứa đủ a, e, i, o, u?",
      "How many substrings contain all five vowels and no consonants?",
    ],
    2061: [
      "Robot đi thẳng, gặp vật cản thì rẽ phải. Robot dọn được bao nhiêu ô khác nhau?",
      "The robot turns right when blocked. How many different cells does it clean before repeating its route?",
    ],
    2059: [
      "Dùng +, − hoặc XOR với một số trong nums. Ít nhất mấy bước để đi từ {start} đến {goal}?",
      "Using +, − or XOR with a number in nums, how few steps take you from {start} to {goal}?",
    ],
    2058: [
      "Giữa các đỉnh và đáy, khoảng cách ngắn nhất và dài nhất là bao nhiêu bước?",
      "How many links separate the nearest and farthest pairs of peaks or valleys?",
    ],
    2057: [
      "Chữ số cuối của i khớp với nums[i] lần đầu ở vị trí nào?",
      "At which index does the last digit of i first equal nums[i]?",
    ],
    2055: [
      "Trong mỗi đoạn, có bao nhiêu đĩa nằm giữa hai cây nến?",
      "In each range, how many plates have a candle on both sides?",
    ],
    2054: [
      "Chọn tối đa hai sự kiện không trùng giờ. Tổng điểm cao nhất là bao nhiêu?",
      "Pick up to two events without shared time. What is the highest total value?",
    ],
    2053: [
      "Chỉ giữ chuỗi xuất hiện đúng một lần. Từ trái sang phải, chuỗi thứ {k} là gì?",
      "Keep only strings that occur once. Which string is #{k} from the left?",
    ],
    4024: [
      "Drone nào đủ tầm và gần đích nhất nếu chỉ bay ngang hoặc dọc?",
      "Which drone can reach the target in the fewest horizontal and vertical steps?",
    ],
    4007: [
      "Mỗi cột dùng 1 hoặc 2 tấm ván. Dựng được nhiều nhất bao nhiêu cột cao bằng nhau?",
      "Use one or two planks per column. How many equal-height columns can you build?",
    ],
    4006: [
      "Có bao nhiêu đoạn từ đầu chuỗi có thể xếp lại để 0 và 1 xen kẽ?",
      "How many prefixes can be rearranged so 0 and 1 alternate?",
    ],
    4005: [
      "Nhân hoặc chia hết từng số, không được chia về 1. Cần ít nhất mấy phép để cả mảng bằng nhau?",
      "Multiply or divide exactly, without dividing down to 1. How few moves can make every number equal?",
    ],
    4004: [
      "Mỗi bước chuyển 1 đơn vị sang ô bên cạnh. Cần ít nhất mấy bước để không còn ô âm?",
      "Move one unit to a neighbor per step. How few steps can clear every deficit?",
    ],
    4002: [
      "Có bao nhiêu dãy gồm k số nguyên dương có tổng n và tích chẵn?",
      "Split n dots into k nonempty groups. How many splits give an even product of group sizes?",
    ],
    4001: [
      "Ô trống lấy giá trị gần nhất bên phải, hết dãy thì lấy 0. Tổng ở từng mốc là bao nhiêu?",
      "Fill gaps from the next value on the right, or use 0 at the end. What is the sum at each time?",
    ],
    143: [
      "Xen kẽ đầu và cuối, dãy nút mới sẽ như thế nào?",
      "Take a node from each end in turn. What order do you get?",
    ],
    144: [
      "Thăm gốc trước rồi trái, phải. Dãy giá trị là gì?",
      "Visit root, left, then right. Which values appear in order?",
    ],
    145: [
      "Thăm trái, phải rồi gốc. Nút nào được ghi cuối cùng?",
      "Visit left, right, then root. Which node is recorded last?",
    ],
    146: [
      "Khi bộ nhớ đầy, khóa nào lâu nhất chưa được dùng?",
      "When the cache fills, which key was used least recently?",
    ],
    147: ["Mỗi nút cần chèn vào đâu trong phần đã sắp xếp?", "Where should each node go in the sorted list?"],
    148: [
      "Chia đôi rồi trộn hai danh sách. Chọn nút nào trước?",
      "Split the list in half. Which node comes first when merging?",
    ],
    149: ["Đường thẳng nào đi qua nhiều điểm nhất?", "Which line passes through the most points?"],
    150: [
      "Mỗi toán tử lấy hai số trên cùng. Cuối cùng còn số nào?",
      "Each operator uses the top two numbers. Which number remains?",
    ],
    151: [
      "Đọc từ cuối về đầu, thứ tự các từ sẽ ra sao?",
      "Read backwards by word. What is the new word order?",
    ],
    152: ["Đoạn liên tiếp nào có tích lớn nhất?", "Which contiguous segment has the largest product?"],
    153: ["Sau khi xoay, phần tử nhỏ nhất nằm ở đâu?", "Where is the smallest value after rotation?"],
    154: [
      "Nếu giữa và cuối bằng nhau, có thể bỏ vị trí nào?",
      "When middle and right tie, which position can we discard?",
    ],
    155: [
      "Sau mỗi lần lấy phần tử ra, số nhỏ nhất còn lại là gì?",
      "After a pop, what minimum remains on the stack?",
    ],
    156: [
      "Lật cây dọc nhánh trái. Nút nào trở thành gốc mới?",
      "Flip the tree along its left branch. Which node becomes the root?",
    ],
    4132: ["Đổi chỗ hai số nào để tổng tiền tố tránh k?", "Which swap lets all prefix sums avoid k?"],
    4133: [
      "Bỏ qua ô giữa nếu lẻ. Hai nửa cùng tổng dài nhất có bao nhiêu phần tử?",
      "Ignoring an odd center, how long can a subsequence with equal half sums be?",
    ],
    4134: ["Sau k lượt, ô nào tăng, ô nào giảm?", "Which values rise or fall after k rounds?"],
    4135: ["Từ ngoài lưới, ít nhất mấy bước để đến ◎?", "How many steps from outside to ◎?"],
    4136: [
      "Thay tất cả bản sao cùng lúc. Mấy lần thì hai đầu khớp nhau?",
      "Replacing all copies together, how many changes make every mirror pair match?",
    ],
    4137: [
      "Lật những đoạn đầu nào để sắp tăng với phí thấp nhất?",
      "Which prefix flips sort the array at minimum cost?",
    ],
    4138: [
      "Tăng hoặc giảm từng đơn vị. Ít nhất bao nhiêu lần để có k đỉnh trên vòng?",
      "How many unit changes make at least k peaks on the ring?",
    ],
    4156: [
      "Trong mỗi vùng tô vàng, có bao nhiêu đoạn liên tiếp có AND bằng GCD?",
      "In each highlighted window, how many contiguous ranges have equal AND and GCD?",
    ],
    4155: [
      "Có bao nhiêu đoạn liên tiếp có AND bằng ước chung lớn nhất (GCD)?",
      "How many contiguous ranges have bitwise AND equal to their greatest common divisor?",
    ],
    4154: [
      "Nối các chữ giống nhau, mỗi ô dùng một lần. Tổng khoảng cách nhỏ nhất là bao nhiêu?",
      "Match equal letters, using each cell once. What is the smallest sum of index gaps?",
    ],
    4153: [
      "Mỗi bậc cần đủ số phút ghi trên đó. Bạn lên được cấp nào?",
      "Each step costs the minutes shown on it. Which level can you reach?",
    ],
    4152: [
      "Mỗi cột chọn một ô. Khi nào nên đổi hàng để tổng điểm sau khi trừ phí cao nhất?",
      "Pick one cell per column. When should you switch rows to maximize the score after fees?",
    ],
    4151: [
      "Mỗi đoạn được số điểm bằng max chia nguyên cho min. Tổng điểm là bao nhiêu?",
      "Each subarray scores its maximum divided by its minimum, rounded down. What is the total?",
    ],
    4150: [
      "Chọn một số ở mỗi cột. Có bao nhiêu đường đi nếu hai số cạnh nhau lệch tối đa 1?",
      "Pick one number per column. How many paths keep adjacent values at most one apart?",
    ],
    4149: [
      "Mỗi đoạn gồm toàn số bằng nhau được 1 điểm. Có bao nhiêu đoạn như vậy?",
      "Each subarray of equal values scores one point. How many are there?",
    ],
    4148: [
      "Mỗi chữ chỉ được cộng điểm khi còn lượt. Cả chuỗi được mấy điểm?",
      "Each available slot earns one point. How many points does the word collect?",
    ],
    4147: [
      "Mỗi ô (L, R) là một đoạn. Tổng max ÷ min của tất cả các ô bằng bao nhiêu?",
      "Each cell (L, R) is one subarray. What is the sum of max ÷ min across all cells?",
    ],
    4146: [
      "Mỗi lượt chọn một ô. Sau khi trừ phí đổi hoặc ở lại, đường nào có điểm cao nhất?",
      "Pick one cell per turn. Which path scores the most after switching or staying fees?",
    ],
    4145: [
      "Có bao nhiêu đoạn có hai đầu bằng nhau và không lặp lại số đó ở giữa?",
      "How many subarrays have equal ends with no other copy of that value inside?",
    ],
    4144: [
      "Mỗi đoạn liên tiếp cho một tỉ số max ÷ min. Cộng tất cả lại được bao nhiêu?",
      "Each contiguous subarray gives max ÷ min. What is their sum?",
    ],
    4143: [
      "Tốt cần ít nhất mấy nước để tới ô ◎ nếu được phong cấp ở hàng 8?",
      "How few moves can the pawn take to reach ◎ with promotion on row 8?",
    ],
    4142: [
      "Cắt sau ô nào sớm nhất để hai bên có cùng số chữ khác nhau trong khoảng đã chọn?",
      "For each letter range, where is the earliest cut with equal distinct counts?",
    ],
    4141: [
      "Có thể bỏ qua số nào để mọi bước nhảy có hiệu nguyên tố? Dãy dài nhất có mấy số?",
      "Which numbers can you skip to keep every difference prime? How long is the longest subsequence?",
    ],
    2183: [
      "Tích của mỗi cặp nằm trong một ô. Có bao nhiêu ô chia hết cho k?",
      "Each cell holds a pair product. How many are divisible by k?",
    ],
    4140: [
      "Có bao nhiêu cặp cùng tổng chữ số và cách nhau ít nhất d vị trí?",
      "How many pairs have equal digit sums and are at least d positions apart?",
    ],
    4139: [
      "Nếu mỗi lần nhảy một số nguyên tố ô, chọn được nhiều nhất bao nhiêu số?",
      "With prime index gaps, how many values can you pick?",
    ],
    4131: [
      "Lùi từng chữ theo số sau #. Sau khi quay vòng qua a, bạn đọc được gì?",
      "Shift each letter back by its # key. What message appears when you wrap past a?",
    ],
    4130: [
      "Mỗi 5 phút có 12 viên kẹo. Túi đầu mở ở phút 0. Bob nhận kẹo ở phút nào?",
      "Twelve candies every five minutes, starting at minute zero. When does Bob get one?",
    ],
    157: [
      "Mỗi lần đọc tối đa 4 ký tự. Lần cuối cần giữ bao nhiêu?",
      "Read at most four characters per call. How many do we keep from the last batch?",
    ],
    111: [
      "Đường ngắn nhất từ gốc đến lá có bao nhiêu nút?",
      "How many nodes are on the shortest path to a leaf?",
    ],
    112: ["Có đường từ gốc đến lá đạt tổng này không?", "Does a root-to-leaf path reach this sum?"],
    113: [
      "Những đường nào từ gốc đến lá có tổng bằng mục tiêu?",
      "Which root-to-leaf paths reach the target?",
    ],
    115: [
      "Có bao nhiêu cách chọn ký tự theo thứ tự để ghép thành t?",
      "How many ways can you pick characters in order to spell t?",
    ],
    116: [
      "Hai nút khác cha nào sẽ nối với nhau qua next?",
      "Which nodes with different parents become neighbors via next?",
    ],
    117: [
      "Khi thiếu con, next sẽ nối sang nút nào cùng tầng?",
      "Which node does next reach across a gap on the same level?",
    ],
    118: ["Hai số nào ở hàng trên tạo ra ô được đánh dấu?", "Which two numbers above make the marked cell?"],
    119: [
      "Cập nhật từ phải sang trái sẽ tạo ra hàng nào?",
      "What row do you get by updating from right to left?",
    ],
    122: [
      "Mua bán nhiều lần, bạn thu được tối đa bao nhiêu?",
      "How much can you earn with unlimited trades?",
    ],
    123: [
      "Chỉ được mua bán tối đa hai lần. Nên chọn những ngày nào?",
      "Which days would you choose for at most two trades?",
    ],
    124: [
      "Đường nào có tổng lớn nhất? Có thể bắt đầu ở bất kỳ nút nào.",
      "Which path has the greatest sum? Start at any node.",
    ],
    125: [
      "Bỏ dấu và khoảng trắng, đọc hai chiều có giống nhau không?",
      "Ignoring punctuation, spaces and case, do both directions agree?",
    ],
    128: [
      "Dãy số nguyên liên tiếp dài nhất gồm những số nào?",
      "Which numbers form the longest consecutive run?",
    ],
    129: [
      "Mỗi đường từ gốc tới lá tạo một số. Tổng các số đó là bao nhiêu?",
      "Each root-to-leaf path spells a number. What is their sum?",
    ],
    130: [
      "Ô O nào đi được tới biên nếu chỉ đi ngang hoặc dọc?",
      "Which O cells can reach an edge without moving diagonally?",
    ],
    131: ["Có những cách cắt nào để mỗi phần đều đối xứng?", "Which splits give only palindromes?"],
    132: [
      "Cần ít nhất bao nhiêu nhát cắt để mỗi phần đều đối xứng?",
      "How few cuts make every piece a palindrome?",
    ],
    134: [
      "Khởi hành ở trạm nào để đi trọn vòng mà không hết xăng?",
      "Where can you start and finish the loop without running out?",
    ],
    135: [
      "Mỗi bạn có ít nhất một kẹo. Ai điểm cao hơn bạn bên cạnh phải có nhiều kẹo hơn. Cần ít nhất bao nhiêu?",
      "Give everyone at least one candy and higher-rated neighbors more. How many in total?",
    ],
    136: ["Xóa từng cặp giống nhau. Số nào còn lại?", "Cancel equal pairs. Which number remains?"],
    137: [
      "Số nào chỉ xuất hiện một lần khi các số khác đều có ba bản?",
      "Which number appears once while the others appear three times?",
    ],
    138: [
      "Mỗi mũi tên random sẽ trỏ tới nút nào trong bản sao?",
      "Where should each random arrow point in the copy?",
    ],
    139: [
      "Có thể ghép chuỗi từ các từ trong từ điển không?",
      "Can you build the string using dictionary words?",
    ],
    141: [
      "Đi một bước và hai bước, hai con trỏ có gặp lại nhau không?",
      "Moving one and two steps, will the pointers meet again?",
    ],
    142: [
      "Đi theo next từ head. Nút nào được gặp lại đầu tiên?",
      "Follow next from head. Which node do you visit twice first?",
    ],
  };

  function tree(v, id, t, final, predict) {
    const linked = id === 116 || id === 117,
      nodes = v.nodes,
      x = v.locals || {};
    if (!nodes.length) return math("∅", final ? chip(String(v.answer ?? "∅") || "∅", "best") : "");
    const byId = new Map(nodes.map((n) => [n.id, n]));
    const pathTo = (key) => {
      const path = [];
      for (let a = byId.get(key); a; a = byId.get(a.parent)) path.unshift(a.id);
      return path;
    };
    const rows = [];
    nodes.forEach((n) => (rows[n.depth] ??= []).push(n));
    const active = v.active;
    const leaf = (n) => n.left == null && n.right == null;
    let path = linked ? [] : pathTo(active);
    if (id === 113 && v.source.text === "path.pop()") path.pop();
    if (id === 124) path = v.scene?.path?.length ? v.scene.path : path;
    const depthLeaf = id === 111 && final ? nodes.find((n) => leaf(n) && n.depth + 1 === v.answer) : null;
    const winners = depthLeaf ? [depthLeaf.id] : v.selected || [];
    const good = new Set(winners.flatMap(pathTo));
    if (id === 124) for (const key of v.best?.path || []) good.add(key);
    const marked = new Set(path);
    const queued = new Set((v.queue || []).map((a) => a.id));
    const radius = Math.max(21, ...nodes.map((n) => String(n.value).length * 4.5 + 7));
    const pitch = radius * 2 + 20,
      dy = radius * 2 + 35;
    // Allocate horizontal space by subtree. Missing siblings leave a visible offset.
    const pos = new Map();
    let slot = 0;
    function place(key) {
      const n = byId.get(key);
      const a = n.left != null ? place(n.left) : null,
        b = n.right != null ? place(n.right) : null;
      const col = a == null && b == null ? slot++ : a == null ? b - 0.28 : b == null ? a + 0.28 : (a + b) / 2;
      pos.set(key, { x: col * pitch, y: radius + 13 + n.depth * dy });
      return col;
    }
    place(nodes[0].id);
    // Separate cousins in sparse trees without changing positions as the trace advances.
    for (const line of rows) {
      let prev = -Infinity;
      for (const node of line) {
        const p = pos.get(node.id);
        p.x = Math.max(p.x, prev + pitch);
        prev = p.x;
      }
    }
    const xs = [...pos.values()].map((p) => p.x);
    const padding = radius + 27,
      span = Math.max(...xs) - Math.min(...xs);
    const w = Math.max(294, span + padding * 2 + 24),
      h = rows.length * dy + 10;
    for (const p of pos.values()) p.x += (w - span) / 2 - Math.min(...xs);
    let edges = "",
      dots = "";
    for (const n of nodes) {
      const { x: cx, y } = pos.get(n.id);
      if (n.parent != null) {
        const from = pos.get(n.parent);
        const tone =
          good.has(n.id) && good.has(n.parent)
            ? "best"
            : marked.has(n.id) && marked.has(n.parent)
              ? "current"
              : "";
        edges += `<path ${state(tone)} class="ls-edge" d="M${from.x} ${from.y}L${cx} ${y}"/>`;
      }
      if (linked && n.next) {
        const end = pos.get(n.next).x - radius - 3;
        const fresh = v.changed.some((a) => a.id === n.id);
        edges += `<path class="ls-link" ${state(fresh ? "current" : "correct")} d="M${cx + radius + 2} ${y}H${end}m-6 -5l6 5 -6 5"/>`;
      } else if (linked && rows[n.depth].at(-1) === n) {
        edges += `<text class="ls-null" x="${cx + radius + 16}" y="${y + 5}">→∅</text>`;
      }
      const tone = good.has(n.id)
        ? "best"
        : n.id === active
          ? "current"
          : marked.has(n.id)
            ? "visited"
            : n.id === x.child?.id || n.id === x.tail?.id || queued.has(n.id)
              ? "correct"
              : v.visited?.includes(n.id) || n.next
                ? "visited"
                : "";
      const order = v.output?.find((a) => a.id === n.id);
      const note = order
        ? "#" + (order.index + 1)
        : linked
          ? n.id === x.tail?.id
            ? "tail"
            : n.id === active
              ? id === 116
                ? "node"
                : "current"
              : ""
          : id === 111 && v.method === 2
            ? v.returns.find((a) => a.node === n.id)?.value
            : id === 124
              ? v.ledger.find((a) => a.id === n.id)?.gain
              : leaf(n)
                ? t("lá", "leaf")
                : "";
      dots += `<g ${state(tone)} ${n.id === active ? "data-ls-focus" : ""} transform="translate(${cx} ${y})"><circle r="${radius}"/><text y="5">${n.value}</text>
        <text class="ls-small" y="${radius + 15}">${note ?? ""}</text></g>`;
    }
    const picture = `<div class="ls-scroll"><svg role="img" aria-label="${t("Cây nhị phân", "Binary tree")}" class="ls-tree" viewBox="0 0 ${w} ${h}" style="width:${w}px;height:${h}px">${edges}${dots}</svg></div>`;
    const vals = (keys) => keys.map((k) => byId.get(k).value);
    const target = v.outer?.targetSum;
    let info = "";
    if (id === 144 || id === 145) {
      info = row(
        ...(id === 144
          ? t(["Gốc", "Trái", "Phải"], ["Root", "Left", "Right"])
          : t(["Trái", "Phải", "Gốc"], ["Left", "Right", "Root"])
        ).map((name, k) => chip(name, k === (id === 144 ? 0 : 2) ? "current" : "")),
      );
      info += math(
        strip(v.res || [], (k) => (final ? "best" : k === v.res.length - 1 ? "correct" : "visited"), " → ") ||
          "∅",
      );
    } else if (id === 156) {
      info = row(...v.stack.map((n) => chip(n, "visited")));
      if (v.pivot && !final) {
        const pointers = (value, links) =>
          math(
            chip(links[0] ?? "∅", "visited"),
            "←",
            chip(value, "current"),
            "→",
            chip(links[1] ?? "∅", "correct"),
          );
        info += pointers(v.pivot.parent, v.parentLinks) + pointers(v.pivot.left, v.childLinks);
      }
      if (final) info += math(t("Gốc mới", "New root"), chip(nodes[0].value, "best"));
    } else if (id === 111) {
      info = final
        ? math(
            strip(vals(pathTo(depthLeaf.id)), () => "best", " → "),
            " · ",
            chip(t("Độ sâu ", "Depth ") + v.answer, "best"),
          )
        : v.method === 1
          ? row(
              t("Hàng đợi", "Queue"),
              ...(v.queue || []).map((a) => chip(byId.get(a.id).value + " · d" + a.meta, "visited")),
              x.depth ? chip("depth = " + x.depth, "current") : "",
            )
          : row(
              chip("left = " + (x.left ?? "·")),
              chip("right = " + (x.right ?? "·")),
              v.returning ? chip("↩ " + v.returned, "visited") : "",
            );
    } else if (id === 112 || id === 113) {
      const numbers = vals(path),
        total = numbers.reduce((a, b) => a + b, 0);
      const done = leaf(byId.get(active) || nodes[0]) && numbers.length && v.source.text !== "path.pop()";
      info = row(
        chip(t("Mục tiêu ", "Target ") + target, "visited"),
        final
          ? chip(
              id === 112 ? String(v.answer) : winners.length + t(" đường", " paths"),
              v.answer === false ? "invalid" : "best",
            )
          : x.remaining != null
            ? chip(t("Còn ", "Left ") + x.remaining, "current")
            : "",
      );
      if (numbers.length && !final)
        info += math(
          numbers.join(" + "),
          "=",
          chip(total, done ? (total === target ? "correct" : "invalid") : "current"),
        );
      info += winners
        .map((k) =>
          math(
            strip(vals(pathTo(k)), () => "best", " + "),
            "=",
            target,
          ),
        )
        .join("");
    } else if (linked) {
      const change = v.changed[0],
        first = x.dummy?.next;
      const base = change?.id || first;
      const chain = [];
      for (let p = byId.get(first); p; p = byId.get(p.next)) chain.push(p.value);
      if (final)
        info = math(chip(nodes.filter((n) => n.next).length + t(" liên kết next", " next links"), "best"));
      else if (id === 117)
        info = math(chip("dummy", "visited"), "→", strip(chain, () => "correct", " → ") || "∅");
      else if (base)
        info = math(
          chip(byId.get(base).value, "current"),
          "→",
          chip(byId.get(change.next).value, "correct"),
          byId.get(base).parent === byId.get(change.next).parent
            ? t("cùng cha", "siblings")
            : t("khác cha", "bridge"),
        );
      else info = math("leftmost", chip(x.leftmost?.val), "node", chip(x.node?.val, "current"));
    } else if (id === 129) {
      const values = vals(path);
      if (values.length)
        info = math(
          strip(values, () => "visited", " → "),
          "=",
          chip(values.join(""), "current"),
        );
      if (v.leaves.length)
        info += math(
          v.leaves.map((a) => a.value).join(" + "),
          "=",
          chip(
            v.leaves.reduce((s, a) => s + a.value, 0),
            final ? "best" : "correct",
          ),
        );
    } else {
      const c = v.current;
      if (c?.candidate != null)
        info = math(c.left, "+", c.value, "+", c.right, "=", chip(c.candidate, "current"));
      if (c?.gain != null) info += math(t("Trả lên", "Pass up"), chip(c.gain, "visited"));
      if (v.best?.path?.length)
        info += math(
          strip(vals(v.best.path), () => "best", " + "),
          "=",
          chip(v.best.value, "best"),
        );
    }
    return picture + info;
  }

  function matrix(rows, draw, focus) {
    return `<div class="ls-scroll"><div class="ls-grid" style="--cols:${rows[0]?.length || 1}">${rows
      .map((r, i) =>
        r
          .map(
            (value, j) =>
              `<div ${focus?.[0] === i && focus?.[1] === j ? "data-ls-focus" : ""}>${draw(value, i, j)}</div>`,
          )
          .join(""),
      )
      .join("")}</div></div>`;
  }
  // Python records only the active row for larger inputs. Share unchanged rows
  // across frames so going backwards restores the original matrix as well.
  function expandRows(trace) {
    let dp;
    return trace.map((step) => {
      const v = step.studyNativeView,
        x = v?.locals;
      if (v?.id !== 115 || x["len(dp)"] == null) return step;
      if (!dp) dp = seq(x["len(dp)"]).map(() => Array(x.n + 1).fill(0));
      if (x["dp[i]"] && v.source.text.startsWith("dp[i]")) {
        dp = dp.slice();
        dp[x.i] = x["dp[i]"];
      }
      return { ...step, studyNativeView: { ...v, locals: { ...x, dp } } };
    });
  }

  function subsequence(v, t, final, predict) {
    const { s, t: target } = v.model,
      { dp, i, j } = v.locals;
    const hit = s[i - 1] === target[j - 1],
      active = i > 0 && j > 0 && !final && /^(if s|dp\[i\]\[j\])/.test(v.source.text);
    const letters = (str, k) => {
      const start = active ? Math.max(0, Math.min(k - 5, str.length - 9)) : 0;
      const stop = active ? start + 9 : str.length;
      return row(
        start ? "…" : "",
        strip([...str.slice(start, stop)], (idx) => (active && idx + start === k - 1 ? "current" : "")) ||
          chip("ε"),
        stop < str.length ? "…" : "",
      );
    };
    const total = math(chip(v.answer + t(" cách", v.answer === 1 ? " way" : " ways"), "best"));
    let html = final ? total : letters(s, i) + math("↓") + letters(target, j);
    if (predict || !dp) return html;
    if (final && v.witness?.length) {
      return (
        total +
        v.witness
          .map((path) => row(strip([...s], (k) => (path.includes(k) ? "correct" : "")) || "ε"))
          .join("")
      );
    }
    const rows = [["", "ε", ...target], ...dp.map((r, k) => [s[k - 1] ?? "ε", ...r])];
    html += matrix(
      rows,
      (num, r, c) => {
        const a = r - 1,
          b = c - 1;
        if (!r || !c) return chip(num, "visited");
        if (final && a === s.length && b === target.length) return chip(num, "best");
        if (active && a === i && b === j) return chip(num, "current");
        if (active && a === i - 1 && (b === j || (hit && b === j - 1))) return chip(num, "correct");
        return chip(num);
      },
      final ? [s.length + 1, target.length + 1] : [i + 1, j + 1],
    );
    if (active)
      html += math(
        t("Bỏ qua", "Skip"),
        chip(dp[i - 1][j], "correct"),
        hit ? " + " + t("Chọn", "Take") : "",
        hit ? chip(dp[i - 1][j - 1], "correct") : "",
        "=",
        chip(v.source.text.startsWith("if") ? "?" : dp[i][j], "current"),
      );
    return html;
  }

  function pascal(v, id, t, final, predict) {
    const all = id === 118;
    const x = v.locals || {},
      n = all ? v.numRows : x.rowIndex + 1;
    if (!n) return math("∅");
    const r = all ? v.active?.row : x.r,
      c = all ? v.active?.col : x.c;
    const writing = all ? !!v.formula : v.source.includes("row[c] +=");
    const active = !final && (all || v.line === 7 || (v.line === 6 && v.branch));
    const rows = all ? [...v.rows, ...(v.workingRow ? [v.workingRow] : [])] : [];
    const last = all ? n - 1 : final ? n - 2 : Math.max(0, (x.r ?? 1) - 1);
    const target = predict && all ? [n - 1, Math.floor((n - 1) / 2)] : [r, c];
    let html = "";
    // For the in-place version, completed rows are a visual reference, not extra Python storage.
    let prev = [];
    for (let i = 0; i <= last; i++) {
      const values = seq(i + 1).map((j) => (j === 0 || j === i ? 1 : prev[j - 1] + prev[j]));
      prev = values;
      if (!predict && all && i > rows.length) break;
      if (i < last - 6 && (!all || final || predict)) continue;
      if (all && !predict && i < (r ?? rows.length) - 6) continue;
      html += row(
        ...values.map((v, j) => {
          const isTarget = all && i === target[0] && j === target[1];
          const parent = i === target[0] - 1 && (j === target[1] || j === target[1] - 1);
          const value = predict ? (isTarget ? "?" : v) : all ? (rows[i]?.[j] ?? "·") : v;
          return chip(
            value,
            all && final && i === last
              ? "best"
              : isTarget
                ? "current"
                : parent && active
                  ? "correct"
                  : j === 0 || i === j
                    ? "visited"
                    : "",
          );
        }),
      );
    }
    if (!all) {
      html += math(t("Hàng", "Row"), n - 1, "←");
      html += row(
        ...seq(n).map((j) =>
          chip(
            predict || !x.row ? "?" : x.row[j],
            final
              ? "best"
              : active && j === c
                ? "current"
                : active && j === c - 1
                  ? "correct"
                  : j <= r
                    ? "visited"
                    : "",
          ),
        ),
      );
    }
    if (active && c > 0 && c < r) {
      const a = all ? rows[r - 1]?.[c - 1] : x.row[c - 1],
        b = all ? rows[r - 1]?.[c] : (v.oldValues.row ?? x.row)[c];
      if (a != null && b != null)
        html += math(
          chip(a, "correct"),
          "+",
          chip(b, "visited"),
          "=",
          chip(writing ? a + b : "?", "current"),
        );
    }
    return `<div class="ls-scroll"><div class="ls-pascal">${html}</div></div>`;
  }

  function chart(values, focus, tones, labels = []) {
    if (!values.length) return math("∅");
    const low = Math.min(...values),
      high = Math.max(...values);
    const dx = Math.max(48, ...values.map((x) => String(x).length * 10 + 15));
    const w = values.length * dx,
      y = (x) => 136 - (96 * (x - low)) / Math.max(1, high - low);
    const bars = values
      .map((value, i) => {
        const cx = i * dx + dx / 2,
          top = y(value);
        return `<g ${state(tones(i))} ${focus === i ? "data-ls-focus" : ""}>
        <rect x="${cx - 16}" y="${top}" width="32" height="${158 - top}" rx="6"/>
        <text x="${cx}" y="${top - 12}">${value}</text>
        <text class="ls-small" x="${cx}" y="179">${labels[i] ?? i}</text></g>`;
      })
      .join("");
    const points = values.map((v, i) => [i * dx + dx / 2, y(v)]).join(" ");
    return `<div class="ls-scroll"><svg viewBox="0 0 ${w} 194" style="width:${w}px;height:194px">${bars}<polyline points="${points}"/></svg></div>`;
  }
  function stock(v, id, t, final, predict) {
    const prices = v.prices || v.input,
      x = v.locals || v.values,
      i = final ? null : (v.day ?? x.i);
    const path = v.focusPath || [],
      trade = (j) => path.find((p) => p.day === j);
    const labels = prices.map((_, j) =>
      trade(j) ? (trade(j).kind === "buy" ? t("Mua", "Buy") : t("Bán", "Sell")) : j,
    );
    let html = chart(
      prices,
      i,
      (j) =>
        i === j
          ? "current"
          : trade(j)
            ? trade(j).kind === "buy"
              ? "visited"
              : "correct"
            : id === 122 && j > 0 && (final || j < i)
              ? prices[j] > prices[j - 1]
                ? "correct"
                : "invalid"
              : "",
      labels,
    );
    if (predict) return html;
    if (id === 123) {
      html += row(
        ...["buy1", "sell1", "buy2", "sell2"].map((key) =>
          chip(
            key + " " + (x[key] ?? "·"),
            final && key === "sell2" ? "best" : v.active.includes(key) ? "current" : "",
          ),
        ),
      );
      html += row(
        ...path.map((p) =>
          chip((p.kind === "buy" ? "−" : "+") + p.price, p.kind === "buy" ? "visited" : "correct"),
        ),
      );
    } else {
      if (i > 0)
        html += math(
          prices[i],
          "−",
          prices[i - 1],
          "=",
          chip(prices[i] - prices[i - 1], prices[i] > prices[i - 1] ? "correct" : "invalid"),
        );
      html += row(
        ...["profit", "cash", "hold"]
          .filter((k) => k in x)
          .map((k) =>
            chip(
              k + " = " + x[k],
              final && k !== "hold" ? "best" : v.source.startsWith(k) ? "current" : "visited",
            ),
          ),
      );
    }
    return html;
  }
  function stringScene(v, id, t, final, predict) {
    const x = v.locals || v,
      s = v.s ?? v.input;
    let start,
      end,
      info = "",
      tone = "current";
    if (id === 125) {
      const { left, right } = x,
        chars = Array.from(s);
      const comparison = v.source.startsWith("if s[left].lower");
      const invalid = (final && !v.answer) || (comparison && v.branch);
      const symbol = (c) => (c === " " ? "␣" : c);
      const board = row(
        ...chars.map((ch, i) => {
          const clean = /[\p{L}\p{N}]/u.test(ch),
            a = i === left,
            b = i === right;
          const marked = a || b;
          const color =
            marked && invalid
              ? "invalid"
              : marked && !final
                ? "current"
                : !clean
                  ? ""
                  : final || i < left || i > right
                    ? "correct"
                    : "visited";
          return `<span class="ls-letter ${!clean ? "ls-faint" : ""}">${chip(symbol(ch), color)}<small>${a && b ? "L R" : a ? "L" : b ? "R" : ""}</small></span>`;
        }),
      );
      if (!predict && left < right)
        info = math(
          chip(symbol(chars[left].toLowerCase()), "visited"),
          comparison || invalid ? (invalid ? "≠" : "=") : "↔",
          chip(symbol(chars[right].toLowerCase()), "visited"),
        );
      return board + info + (final ? math(chip(String(v.answer), v.answer ? "best" : "invalid")) : "");
    }
    if (id === 131) {
      const c = v.candidate;
      start = c?.start;
      end = c?.end;
      if (c && c.checked != null) tone = c.checked ? "correct" : "invalid";
      if (c) info = math(chip(c.text, tone), "↔", chip([...c.text].reverse().join(""), tone));
      if (!final && x.path?.length) info += row(strip(x.path, () => "visited", " │ "));
      info += v.results.map((p) => row(strip(p, () => "best", " │ "))).join("");
      if (final)
        info += math(chip(v.resultCount + t(" cách", v.resultCount === 1 ? " split" : " splits"), "best"));
    }
    if (id === 132) {
      const pal = v.phase === "palindrome",
        c = pal ? v.palindrome.active : v.candidate;
      start = c?.start;
      end = c?.end == null ? null : c.end + Number(pal);
      const match = pal ? c?.result : c?.palindrome;
      if (match != null) tone = match ? "correct" : "invalid";
      if (c?.text) info = math(chip(c.text, tone), match == null ? "?" : match ? "✓" : "×");
      if (!pal && !predict)
        info += row(
          "cuts",
          strip(v.cuts.values, (i) => (i === end ? "current" : i === start ? "visited" : "")),
        );
      const splits = v.reconstruction.orderedPieces || v.reconstruction.reversedPieces;
      if (splits?.length) info += row(strip(splits, () => "best", " │ "));
      if (final) info += math(chip(v.answer + t(" lần cắt", v.answer === 1 ? " cut" : " cuts"), "best"));
    }
    if (id === 139) {
      start = x.j;
      end = x.i;
      const piece = s.slice(start, end);
      const valid = x.dp?.[start] && v.words.includes(piece);
      if (v.source.startsWith("if dp")) tone = valid ? "correct" : "invalid";
      info = row(strip(v.words, (_, w) => (w === piece ? "current" : "visited")));
      if (x.dp && !predict)
        info += row(
          "dp",
          ...x.dp.map((ok, i) =>
            chip(i + " " + (ok ? "✓" : i <= end ? "×" : "·"), ok ? "correct" : i === end ? "current" : ""),
          ),
        );
      if (final) info += math(chip(String(v.answer), v.answer ? "best" : "invalid"));
    }
    if (id === 151) {
      start = v.i;
      end = v.end == null ? v.i + 1 : v.end + 1;
      info = row("←", ...v.words.map((w) => chip(w.text, final ? "best" : "correct")));
    }
    return (
      row(
        ...Array.from(s, (ch, i) =>
          chip(
            ch === " " ? "␣" : ch,
            !final && i >= start && i < end
              ? tone
              : id === 151 && v.words.some((w) => w.start <= i && w.end >= i)
                ? "visited"
                : "",
          ),
        ),
      ) + info
    );
  }

  function numbers(v, id, t, final, predict) {
    if (id === 128) {
      const sorted = [...new Set(v.nums)].sort((a, b) => a - b);
      const inside = (x, run) => run && x >= run.start && x < run.start + run.length;
      let html = row(strip(v.nums));
      if (predict) return html;
      html += row(
        ...sorted.map(
          (x, i) =>
            (i && x !== sorted[i - 1] + 1 ? "　⋯　" : "") +
            chip(
              x,
              v.query?.value === x
                ? "current"
                : inside(x, v.current)
                  ? "correct"
                  : inside(x, v.bestRun)
                    ? "best"
                    : v.num === x
                      ? "visited"
                      : "",
            ),
        ),
      );
      if (v.query)
        html += math(
          chip(v.query.value, "current"),
          "∈ set",
          chip(v.query.exists ? "✓" : "×", v.query.exists ? "correct" : "invalid"),
        );
      return html + math("best", chip(v.best, "best"));
    }
    if (id === 152) {
      const html = row(
        strip(v.nums, (i) =>
          i === v.i && !final ? "current" : !predict && i >= v.bestStart && i <= v.bestEnd ? "best" : "",
        ),
      );
      if (predict) return html;
      return (
        html +
        row(
          chip("max " + (v.curMax ?? "·"), "correct"),
          v.swapped ? "⇄" : "",
          chip("min " + (v.curMin ?? "·"), "visited"),
        ) +
        math((v.bestValues || []).join(" × "), "=", chip(v.best, "best"))
      );
    }
    const { left: l, right: r, mid: m, nums } = v;
    return (
      chart(
        nums,
        m,
        (i) =>
          final && i === l
            ? "best"
            : predict
              ? ""
              : i < l || i > r
                ? "invalid"
                : i === m
                  ? "current"
                  : "visited",
        nums.map(
          (_, i) =>
            [i === l ? "L" : "", i === m ? "M" : "", i === r ? "R" : ""].filter(Boolean).join(" ") || i,
        ),
      ) +
      (final
        ? math("min", chip(nums[l], "best"))
        : m != null
          ? math(
              chip(nums[m], "current"),
              nums[m] > nums[r] ? ">" : nums[m] === nums[r] ? "=" : "<",
              chip(nums[r], "visited"),
            )
          : "")
    );
  }

  function pointerCycle(v, id, t, final) {
    const [values, pos] = id === 141 ? [v.values, v.pos] : v.args;
    const { slow, fast, moved, path, phase, meeting, matched, reset } = v.pointers;
    const n = values.length,
      count = pos < 0 ? 0 : n - pos;
    const found = final && (id === 141 ? v.answer : v.result !== -1);
    const label = (i) => (i == null ? "None" : "#" + i);
    const focus = moved === "fast" ? fast : slow;
    const passed = new Set(reset ? [] : path.slice(0, -1));
    const tag = (i) =>
      i === slow && i === fast ? "slow · fast" : i === slow ? "slow" : i === fast ? "fast" : "";
    const tone = (i) => {
      if (!tag(i)) return (i != null && i === meeting) || passed.has(i) ? "visited" : "";
      if (i == null) return "invalid";
      if (found) return "best";
      if (matched) return "correct";
      return !moved || i === focus ? "current" : "visited";
    };
    // The stem ends at nine o'clock. Trim each circular arc at the two
    // node boundaries so even a two-node loop has distinct arrowheads.
    const pitch = 108,
      radius = count === 1 ? 62 : Math.max(100, count * 17.5);
    const cx = 60 + Math.max(0, pos) * pitch + radius,
      cy = count ? radius + 68 : 82;
    const width = count ? cx + radius + 64 : Math.max(240, n * pitch + 120);
    const height = cy * 2,
      delta = (2 * Math.PI) / Math.max(1, count);
    const angle = (i) => Math.PI + (i - pos) * delta;
    const polar = (a, r = radius) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const point = (i) =>
      i == null
        ? [n ? 60 + n * pitch : width / 2, cy]
        : pos >= 0 && i >= pos
          ? polar(angle(i))
          : [60 + i * pitch, cy];
    let edges = "",
      nodes = "";
    for (let i = 0; i < n; i++) {
      let d,
        x,
        y,
        heading = 0;
      if (count && i >= pos) {
        const start = angle(i) + 2 * Math.asin(16 / radius);
        const end = angle(i + 1) - 2 * Math.asin(17 / radius);
        const [sx, sy] = polar(start),
          [ex, ey] = polar(end - 7 / radius);
        [x, y] = polar(end);
        heading = (end * 180) / Math.PI + 90;
        d = `M${sx} ${sy} A${radius} ${radius} 0 ${count === 1 ? 1 : 0} 1 ${ex} ${ey}`;
      } else {
        const [left] = point(i);
        x = left + pitch - 34;
        y = cy;
        d = `M${left + 32} ${y} H${x - 7}`;
      }
      edges += `<g class="ls-next" data-from="${i}" ${state(passed.has(i) ? "current" : "")}>
        <path class="ls-link" d="${d}"/>
        <path class="ls-tip" transform="translate(${x} ${y}) rotate(${heading})" d="M0 0L-12 -6V6Z"/></g>`;
    }
    for (const i of [...seq(n), ...(count ? [] : [null])]) {
      const [x, y] = point(i);
      const pointer = tag(i);
      const onRing = i != null && count && i >= pos;
      const shared = onRing && i === slow && i === fast;
      const [tx, ty] = onRing ? polar(angle(i), radius - (shared ? 66 : 58)) : [x, y - 48];
      const caption = shared
        ? `<tspan x="${tx - x}" dy="-9">slow</tspan><tspan x="${tx - x}" dy="18">fast</tspan>`
        : pointer;
      const font = i == null ? 15 : Math.min(21, 86 / String(values[i]).length);
      const circle =
        i == null
          ? ' <rect x="-31" y="-20" rx="10" width="62" height="40" stroke-dasharray="4 4"/><text y="5">None</text>'
          : `<circle r="30"/><text class="ls-ref-index" y="-7">#${i}</text><text y="15" style="font-size:${font}px">${values[i]}</text>`;
      nodes += `<g class="ls-ref" data-index="${i ?? "none"}" transform="translate(${x} ${y})" ${state(tone(i))} ${i === focus ? "data-ls-focus" : ""}>
        ${circle}
        ${i === 0 ? `<text class="ls-small" x="${onRing ? -29 : 0}" y="52">head</text>` : ""}
        ${pointer ? `<text class="ls-pointer" x="${tx - x}" y="${ty - y + 5}">${caption}</text>` : ""}
      </g>`;
    }
    const diagram = `<div class="ls-scroll"><svg class="ls-cycle ls-round" viewBox="0 0 ${width} ${height}"
      style="width:${width}px;min-width:${Math.min(width, Math.max(245, width * 0.66))}px" role="img"
      aria-label="${t("Danh sách liên kết", "Linked list")} · slow ${label(slow)} · fast ${label(fast)}">
      ${count ? `<circle class="ls-orbit" cx="${cx}" cy="${cy}" r="${radius}"/>` : ""}
      ${edges}${nodes}</svg></div>`;
    function track(name, i) {
      const route = name === moved ? path : [i];
      const hops = name === "fast" && phase === 1 ? 2 : 1;
      return `<div class="ls-pointer-path"><span>${name} <small>${name === "slow" && reset ? "↺" : hops === 2 ? "→→" : "→"}</small></span>
        ${strip(route.map(label), (k) => (k === route.length - 1 ? tone(i) : "visited"), reset ? " ↺ " : " → ")}</div>`;
    }
    const tracks = `<div class="ls-pointer-pair">${track("slow", slow)}${track("fast", fast)}</div>`;
    let status =
      phase === 1 ? t("Tìm điểm gặp", "Find the meeting point") : t("Cùng đi 1 bước", "One step each");
    if (matched)
      status =
        (phase === 1 ? t("Gặp nhau tại ", "Meet at ") : t("Nút vào vòng ", "Cycle entry ")) + label(slow);
    if (reset) status = t("Đưa slow về head", "Reset slow to head");
    if (final)
      status = !found
        ? t("Không có vòng", "No cycle")
        : id === 141
          ? t("Có vòng", "Cycle found")
          : t("Nút vào vòng ", "Cycle entry ") + label(slow);
    const heading = row(
      id === 142 ? chip(phase + " / 2", "visited") : "",
      chip(status, final ? (found ? "best" : "invalid") : matched ? "correct" : ""),
    );
    return heading + diagram + tracks;
  }

  function cycleEntry(v, t, final, predict) {
    const [values, pos] = v.args;
    const { node, seen, from, hit } = v.cycle;
    const n = values.length,
      count = pos < 0 ? 0 : n - pos;
    const saved = new Set(seen);
    const label = (i) => (i == null ? "None" : "#" + i);
    const found = final && node != null;
    const tone = (i) =>
      i === node
        ? found
          ? "best"
          : hit
            ? "correct"
            : v.line === 9
              ? "visited"
              : "current"
        : saved.has(i)
          ? "visited"
          : "";
    // Fold the cycle back under the forward path. Coordinates depend only on
    // the input so switching modes or reversing a step never moves the list.
    const top = n - Math.floor(count / 2),
      bottom = n - top;
    const pitch = 116,
      start = 58,
      y1 = 82,
      y2 = 220,
      radius = 31;
    const width = Math.max(240, start + (top - 1) * pitch + (count === 0 ? 132 : count === 1 ? 128 : 85));
    const height = bottom ? 282 : 165;
    const points = values.map((_, i) =>
      i < top ? [start + i * pitch, y1] : [start + (top - 1 - (i - top) - (count % 2 ? 0.5 : 0)) * pitch, y2],
    );
    const nullX = n ? start + (top - 1) * pitch + 97 : width / 2;
    let edges = "",
      nodes = "";
    function arrow(i, d, x, y, angle) {
      const back = i === n - 1 && count > 0;
      const color =
        back && found
          ? "best"
          : back && hit
            ? "correct"
            : i === from
              ? "current"
              : saved.has(i)
                ? "visited"
                : "";
      return `<g ${state(color)} class="ls-next" data-from="${i}">
        <path class="ls-link" d="${d}"/>
        <path class="ls-tip" transform="translate(${x} ${y}) rotate(${angle})" d="M0 0L-10 -6V6Z"/>
      </g>`;
    }
    for (let i = 0; i < n; i++) {
      const [x, y] = points[i],
        next = i + 1 < n ? i + 1 : pos;
      const [nx, ny] = points[next] ?? [nullX, y1];
      if (next === i) {
        edges += arrow(i, `M${x + 26} ${y - 19} c91 -51 91 89 7 42`, x + 28, y + 20, 210);
      } else if (ny === y) {
        const dir = nx > x ? 1 : -1;
        edges += arrow(i, `M${x + dir * 34} ${y} H${nx - dir * 42}`, nx - dir * 34, y, dir > 0 ? 0 : 180);
      } else {
        const dir = ny > y ? 1 : -1;
        // Give incoming and outgoing links separate ports, even for a two-node cycle.
        const ax = x + dir * 16,
          bx = nx + dir * 16;
        const bend = count === 2 ? 38 : 12;
        edges += arrow(
          i,
          `M${ax} ${y + dir * 30} C${ax + dir * bend} ${y + dir * 62} ${bx + dir * bend} ${ny - dir * 62} ${bx + dir * 4} ${ny - dir * 38}`,
          bx,
          ny - dir * 30,
          dir > 0 ? 116 : 296,
        );
      }
      const active = i === node,
        tag = active ? "node" : i === 0 ? "head" : "";
      const font = Math.min(21, 88 / String(values[i]).length);
      nodes += `<g class="ls-ref" ${state(tone(i))} transform="translate(${x} ${y})" data-index="${i}" ${active ? "data-ls-focus" : ""}>
        <circle r="${radius}"/><text class="ls-ref-index" y="-8">#${i}</text>
        <text y="16" style="font-size:${font}px">${values[i]}</text>
        ${tag ? `<text y="${y === y1 ? -45 : 51}">${tag}${active ? (y === y1 ? " ↓" : " ↑") : ""}</text>` : ""}
      </g>`;
    }
    if (!count) {
      const atEnd = node == null && v.line !== 3;
      nodes += `<g ${state(atEnd ? "invalid" : "")} transform="translate(${nullX} ${y1})" ${atEnd ? "data-ls-focus" : ""}>
        <rect x="-31" y="-20" rx="10" width="62" height="40" stroke-dasharray="4 4"/><text y="5">None</text>
        ${atEnd ? '<text y="-39">node ↓</text>' : ""}</g>`;
    }
    const diagram = `<div class="ls-scroll"><svg class="ls-cycle" viewBox="0 0 ${width} ${height}" role="img"
      aria-label="${escapeHtml(t("Danh sách liên kết", "Linked list") + " · " + values.join(" → ") + " → " + label(pos < 0 ? null : pos))}"
      style="width:${width}px;min-width:${Math.min(width, Math.max(265, width * 0.78))}px">${edges}${nodes}</svg></div>`;
    const members = seen
      .map((i) => `<b ${state(tone(i))} data-member="${i}" ${i === node ? "data-ls-focus" : ""}>#${i}</b>`)
      .join("");
    const bag = `<div class="ls-seen"><code>node_seen</code><span>{</span><div class="ls-scroll"><div class="ls-members">${members || "∅"}</div></div><span>}</span></div>`;
    let action = "";
    if (final)
      action = found
        ? row(
            t("Nút vào vòng", "Cycle entry"),
            chip(label(node), "best"),
            t("giá trị", "value"),
            chip(values[node], "best"),
          )
        : row(chip("None", "invalid"), t("Không có vòng", "No cycle"));
    else if (v.line === 6)
      action = row(
        chip(label(node), hit ? "correct" : "current"),
        hit
          ? t("đã có trong node_seen ✓", "already in node_seen ✓")
          : t("chưa có trong node_seen", "not in node_seen"),
      );
    else if (v.line === 9) action = row("node_seen.add(", chip(label(node), "visited"), ")");
    else if (v.line === 10)
      action = row(
        chip(label(from), "visited"),
        "next →",
        chip(label(node), node == null ? "invalid" : "current"),
      );
    else if (v.line === 3) action = row("node_seen = set()");
    else if (v.line === 4) action = row("node = head", chip(label(node), "current"));
    else action = row("node ≠ None", chip(node == null ? "✕" : "✓", node == null ? "invalid" : "correct"));
    return (
      diagram +
      bag +
      (predict ? row(t("Bắt đầu từ", "Start at"), chip(n ? "head" : "None", "current")) : action)
    );
  }

  function links(v, id, t, final, predict) {
    const x = v.locals || v;
    if (id === 146) {
      const values = new Map(v.nodes.map((n) => [n.id, n.fields]));
      const items = v.items.map((k) => values.get(k));
      const ops = row(
        ...v.operations.map((a, i) =>
          chip(a.label, i === v.operationIndex ? "current" : i < v.operationIndex ? "visited" : ""),
        ),
      );
      const slots = seq(Math.max(items.length, Math.min(6, v.capacity ?? v.constructorArgs[0]))).map((i) => {
        const a = items[i];
        return chip(
          a ? a.key + " : " + a.value : "·",
          !a
            ? ""
            : items.length > v.capacity && !i
              ? "invalid"
              : i === items.length - 1
                ? "correct"
                : "visited",
        );
      });
      return (
        ops +
        math("LRU", slots.join(" ⇄ "), "MRU") +
        row(
          t("Sức chứa", "Capacity"),
          chip(v.constructorArgs[0]),
          ...v.history
            .filter((h) => h.result != null)
            .map((h) => chip(h.label + " → " + h.result, h.result === -1 ? "invalid" : "best")),
        )
      );
    }
    const nodes = v.objects || [],
      byId = new Map(nodes.map((n) => [n.id, n.fields]));
    if (id === 138) {
      const { values } = v,
        n = values.length;
      const w = Math.max(268, n * 76 + 22),
        cx = (j) => 49 + j * 76;
      const edge = (a, b, y, tone, above) => {
        const left = cx(a),
          right = cx(b),
          dy = above ? -1 : 1;
        const path =
          a === b
            ? `M${left - 10} ${y + dy * 17}c-24 ${dy * 44} 44 ${dy * 44} 20 0`
            : `M${left} ${y + dy * 20} Q${(left + right) / 2} ${y + dy * (74 + Math.abs(b - a) * 3)} ${right} ${y + dy * 23}`;
        return `<path ${state(tone)} class="ls-link" d="${path}m-4 ${dy * 6}l4 ${-dy * 6} 4 ${dy * 6}"/>`;
      };
      let svg = "";
      function track(length, y, isCopy) {
        for (let j = 0; j < length; j++) {
          const picked = v.index === j;
          const label = (isCopy ? "′" : "#") + j;
          if (j + 1 < length && (!isCopy || j < v.linked))
            svg += `<text x="${cx(j) + 38}" y="${y + 5}">→</text>`;
          if (v.random[j] >= 0 && (!isCopy || j < v.assigned))
            svg += edge(j, v.random[j], y, picked ? "current" : isCopy ? "correct" : "visited", !isCopy);
          svg += `<g transform="translate(${cx(j)} ${y})" ${state(picked ? (final ? "best" : "current") : isCopy ? "correct" : "visited")} ${picked ? "data-ls-focus" : ""}>
            <circle r="21"/><text y="5">${values[j]}</text><text class="ls-small" y="${isCopy ? -30 : 38}">${label}</text></g>`;
        }
      }
      track(n, 81, false);
      track(v.copied, 185, true);
      return (
        `<div class="ls-scroll"><svg viewBox="0 0 ${w} 270" style="width:${w}px">${svg}</svg></div>` +
        row(
          t("Bản sao", "Copies"),
          chip(v.copied + "/" + n, "visited"),
          "random",
          chip(v.assigned + "/" + n, "correct"),
        )
      );
    }
    const chain = (start, tone) => {
      const seen = new Set(),
        out = [];
      for (let key = start?.id; byId.has(key) && !seen.has(key); key = byId.get(key).next?.id) {
        seen.add(key);
        out.push(chip(byId.get(key).val, key === x.prev?.id || key === x.tail?.id ? "current" : tone));
      }
      return out.join(" → ") || chip("∅");
    };
    const first = byId.get(x.dummy?.id)?.next;
    if (final) return math(strip(v.result, () => "best", " → ") || "∅");
    if (id === 147)
      return (
        row("head", chain(x.head, "visited")) +
        row("dummy →", chain(first, "correct")) +
        row(
          "prev",
          chip(x.prev?.id === x.dummy?.id ? "dummy" : byId.get(x.prev?.id)?.val, "current"),
          "following",
          chip(byId.get(x.following?.id)?.val),
        )
      );
    if (id === 143)
      return (
        row("head", chain(x.head, "visited")) +
        (x.cur !== undefined ? row("cur", chain(x.cur, "")) : "") +
        ("prev" in x ? row("second", chain("second" in x ? x.second : x.prev, "correct")) : "") +
        row(
          ...["slow", "fast", "first", "second", "nxt"]
            .filter((k) => x[k])
            .map((k) => chip(k + " " + byId.get(x[k].id)?.val, "current")),
        )
      );
    return (
      row("head", chain(x.head, "visited")) +
      ("mid" in x ? row("mid", chain(x.mid, "")) : "") +
      ("left" in x ? row("left", chain(x.left, "current"), "right", chain(x.right, "visited")) : "") +
      (x.dummy ? row("merge", chain(first, "correct")) : "") +
      math(t("Độ sâu", "Depth"), v.frames.length)
    );
  }

  function bits(v, id, t, final, predict, step) {
    const nums = step.bitmaskBasicsView ? step.arr : v.args[0];
    const x = v.locals || {},
      i = id === 136 ? step.highlight?.[0] : v.iteration;
    const w = nums.some((x) => x < 0) ? 32 : Math.max(4, ...nums.map((x) => x.toString(2).length));
    const values =
      id === 136
        ? v.rows.map((a) => [a.label, a.value])
        : [
            ["value", x.value],
            ["ones", x.ones],
            ["twos", x.twos],
          ];
    return (
      row(strip(nums, (k) => (k === i ? "current" : k < i ? "visited" : ""))) +
      (predict
        ? ""
        : `<div class="ls-scroll"><div class="ls-bits">${values
            .map(([label, value], k) => {
              const bin = value == null ? "·".repeat(w) : (value >>> 0).toString(2).padStart(w, "0");
              return row(
                `<small>${escapeHtml(label)}</small>`,
                strip([...bin], (_, b) =>
                  b !== "1" ? "" : final ? "best" : k === 0 ? "visited" : k === 1 ? "current" : "correct",
                ),
                chip(value),
              );
            })
            .join("")}</div></div>`) +
      (final
        ? math(chip(id === 136 ? v.result.value : v.result, "best"))
        : id === 137
          ? math("00 → 01 → 10 → 00")
          : math("a ⊕ a = 0"))
    );
  }

  function gas(v, t, final, predict) {
    const [gas, cost] = v.args,
      x = v.locals,
      n = gas.length;
    const radius = Math.max(96, n * 15),
      mid = radius + 40,
      dim = mid * 2;
    const track = gas
      .map((g, i) => {
        const angle = (2 * Math.PI * i) / n - Math.PI / 2;
        const x = mid + radius * Math.cos(angle),
          y = mid + radius * Math.sin(angle);
        const tone =
          final && i === v.result
            ? "best"
            : i === v.locals.i && !final
              ? "current"
              : i < v.locals.start
                ? "invalid"
                : i === v.locals.start
                  ? "correct"
                  : "";
        return `<g transform="translate(${x} ${y})" ${state(tone)}><rect x="-32" y="-23" width="64" height="46" rx="13"/><text y="-3">#${i}</text><text class="ls-small" y="14">+${g} −${cost[i]}</text></g>`;
      })
      .join("");
    return (
      `<div class="ls-scroll"><svg style="width:${dim}px" viewBox="0 0 ${dim} ${dim}">
      <circle class="ls-track" cx="${mid}" cy="${mid}" r="${radius}"/>${track}
      <text x="${mid}" y="${mid - 8}">↻ tank</text><text x="${mid}" y="${mid + 15}">${x.tank ?? "?"}</text></svg></div>` +
      math(
        "start",
        chip(final ? v.result : x.start, final ? (v.result < 0 ? "invalid" : "best") : "current"),
        x.i != null && !final ? chip("Δ " + (gas[x.i] - cost[x.i]), x.tank < 0 ? "invalid" : "visited") : "",
      )
    );
  }

  function candy(v, t, final, predict) {
    const a = v.current || {},
      gifts = v.candies || [];
    return (
      math(t("Điểm", "Rating"), v.pass === "right" ? "←" : "→") +
      `<div class="ls-scroll"><div class="ls-candies">${v.ratings
        .map((num, i) => {
          const count = gifts[i] || 0;
          const tone = final ? "best" : i === a.i ? "current" : i === a.neighbor ? "visited" : "";
          return `<div ${state(tone)} ${i === a.i ? "data-ls-focus" : ""}><small>${count || "·"}</small>
          ${seq(Math.min(8, count))
            .map(() => "<i></i>")
            .join("")}<span>☺</span>${chip(num, tone)}</div>`;
        })
        .join("")}</div></div>` +
      (final
        ? math(gifts.join(" + "), "=", chip(v.answer, "best"))
        : a.i != null
          ? math(
              v.ratings[a.i],
              "&gt;",
              v.ratings[a.neighbor],
              chip(a.condition ? "✓" : "×", a.condition ? "correct" : "invalid"),
            )
          : "")
    );
  }
  function points(v, t, final, predict) {
    const xs = v.points.map((a) => a[0]),
      ys = v.points.map((a) => a[1]);
    const scale = (a, length) => (i) =>
      (length * (a[i] - Math.min(...a))) / Math.max(1, Math.max(...a) - Math.min(...a));
    const X = scale(xs, 310),
      Y = scale(ys, 204),
      at = (i) => [42 + X(i), 232 - Y(i)];
    const group = v.collinear || [];
    const pair = final ? group : [v.anchorIdx, v.scanIdx].filter((i) => i != null);
    let line = "";
    if (pair.length >= 2) {
      const [x, y] = at(pair[0]),
        other = pair.find((i) => at(i).join() !== [x, y].join());
      if (other != null) {
        const [a, b] = at(other),
          angle = Math.atan2(b - y, a - x);
        line = `<path class="ls-link" ${state(final ? "best" : "current")} d="M${x - 500 * Math.cos(angle)} ${y - 500 * Math.sin(angle)}l${1000 * Math.cos(angle)} ${1000 * Math.sin(angle)}"/>`;
      }
    }
    return (
      `<svg class="ls-points" viewBox="0 0 398 266">${line}${v.points
        .map((p, i) => {
          const [x, y] = at(i);
          return `<g transform="translate(${x} ${y})" ${state(final && group.includes(i) ? "best" : i === v.anchorIdx ? "visited" : i === v.scanIdx ? "current" : group.includes(i) ? "correct" : "")}><circle r="8"/><text y="-13" class="ls-small">(${p.join(",")})</text></g>`;
        })
        .join("")}</svg>` +
      row(
        v.key ? chip("dy/dx " + v.key, "current") : "",
        chip("best " + (v.globalBest?.count ?? "·"), "best"),
      )
    );
  }

  function region(v, t, final, predict, step) {
    const cells = step.bfsGrid.cells;
    return (
      matrix(
        cells,
        (cell, i, j) => {
          const safe = /path|safe/.test(cell.cls),
            flipped = cell.meta === "✕";
          const focus = i === v.current?.[0] && j === v.current?.[1];
          return chip(
            flipped ? "✕" : cell.label,
            focus ? "current" : flipped ? "invalid" : safe ? "correct" : cell.label === "O" ? "visited" : "",
          );
        },
        v.current,
      ) +
      row(
        chip(t("Giữ ", "Keep ") + v.safeCount, "correct"),
        chip(t("Lật ", "Flip ") + v.capturedCount, "invalid"),
      )
    );
  }
  function stack(v, id, t, final, predict) {
    const rpn = id === 150,
      x = v.locals || {},
      items = rpn ? x.stack || [] : v.items;
    const tokens = rpn ? v.input : v.input;
    const cursor = rpn ? v.iteration : v.current;
    const action =
      rpn &&
      x.token &&
      "+-*/".includes(x.token) &&
      x.a != null &&
      x.b != null &&
      v.source !== "b = stack.pop()" &&
      v.source !== "for token in tokens:";
    return (
      row(strip(tokens, (i) => (i === cursor ? "current" : i < cursor ? "visited" : ""))) +
      (action ? math(chip(x.a, "visited"), x.token, chip(x.b, "current")) : "") +
      `<div class="ls-stack">${
        [...items]
          .reverse()
          .map((a, i) =>
            row(
              i === 0 ? "→" : "",
              chip(rpn ? a : a.value, i ? "visited" : "current"),
              rpn ? "" : chip(a.detail, "correct"),
            ),
          )
          .join("") || "∅"
      }</div>` +
      (final || !rpn ? math(chip(rpn ? v.answer : v.status?.at(-1)?.value, "best")) : "")
    );
  }
  function read(v, t) {
    const [file, n] = v.args,
      x = v.locals;
    const chars = (a) => Array.from(a || "", (c) => (c === " " ? "␣" : c));
    const input = chars(file),
      buffer = chars(x.buffer),
      output = chars(x.output);
    // On a fresh read Python still holds the previous batch's take until line 11.
    const pending = v.line >= 7 && v.line <= 10;
    const take = pending ? 0 : (x.take ?? 0);
    const start = v.line === 7 ? x.cursor : (x.cursor ?? 0) - buffer.length;
    const eof = x.buffer !== undefined && !buffer.length;
    const batch = strip(
      seq(4).map((i) => buffer[i] ?? "·"),
      (i) => (i >= buffer.length ? "" : pending ? "current" : i < take ? "correct" : "invalid"),
    );
    const remaining = Math.max(0, n - output.length);
    const transfer =
      v.line === 11
        ? `min(${buffer.length}, ${remaining}) = ${take}`
        : eof
          ? t("Hết tệp", "End of file")
          : take
            ? `+${take}`
            : "";
    const slots = Math.min(12, remaining, Math.max(0, input.length - output.length));
    return (
      row(t("Tệp", "File"), chip(`n = ${n}`, "current")) +
      row(
        strip(input, (i) =>
          i >= start && i < start + buffer.length ? "current" : i < x.cursor ? "visited" : "",
        ) || "∅",
      ) +
      math("↓ read4", x.buffer === undefined ? "" : chip(buffer.length, "visited")) +
      row(batch) +
      math("↓", transfer) +
      row(strip(output, () => "best") || (!slots ? "∅" : ""), strip(seq(slots).map(() => "·"))) +
      row(t("Đã chép", "Copied"), chip(`${output.length} / ${n}`, v.returning ? "best" : "visited"))
    );
  }

  function candyQueues(v, t, final) {
    const { kids, adults, minutes, forKids, forAdults, spare, kidsServed, adultsServed } = v.bag;
    const bobServed = kidsServed && kids === forKids;
    const kidsLabel = t("Trẻ em", "Kids"),
      adultLabel = t("Người lớn", "Adults");
    const time = minutes + t(" phút", " min");
    const label = final ? `Bob ✓ · ${time}` : time;
    const candy = (tone) => `<i class="ls-sweet" ${state(tone)}></i>`;
    const pack = (count, tone) =>
      `<span class="ls-pack">${seq(count)
        .map(() => candy(tone))
        .join("")}</span>`;
    const left = forAdults == null ? 0 : 12 - forAdults - forKids;
    const split =
      forKids == null
        ? row(pack(8, "current"), pack(4, "visited"))
        : row(
            pack(forKids, "correct"),
            pack(forAdults ?? 12 - forKids, "visited"),
            left ? pack(left, "") : "",
          );
    let exchange = t("Trẻ em 8 · Người lớn 4", "Kids 8 · Adults 4");
    if (forAdults != null) {
      const extraKids = spare,
        extraAdults = Math.max(0, 8 - kids);
      exchange =
        extraKids && kids > 8
          ? `${adultLabel} → ${kidsLabel}  +${extraKids}`
          : extraAdults && adults > 4
            ? `${kidsLabel} → ${adultLabel}  +${extraAdults}`
            : `${kidsLabel} ${forKids} · ${adultLabel} ${forAdults}`;
      if (left) exchange += t(" · dư ", " · unused ") + left;
    } else if (spare != null) {
      exchange = forKids == null ? `${kidsLabel}  8 + ${spare}` : `min(${kids}, 8 + ${spare}) = ${forKids}`;
    }

    function queue(child, count, share, served) {
      const name = child ? kidsLabel : adultLabel;
      const group = child ? count - 1 : count;
      // A bag never reaches more than 12 people. Keep Bob visible at the tail.
      const visible = Math.min(12, group);
      function person(i, bob = false) {
        const selected = i < share;
        const tone = selected ? (served ? (bob ? "best" : "correct") : "current") : bob ? "current" : "";
        return `<span class="ls-person ${bob ? "ls-bob" : ""}" ${state(tone)}>
          <svg viewBox="0 0 24 32" aria-hidden="true">
          <path d="M2 30v-5a10 10 0 0 1 20 0v5Z M5 8a7 7 0 1 0 14 0a7 7 0 1 0 -14 0Z"/>
          </svg>${bob ? "Bob" : ""}${selected ? (served ? "✓" : candy("current")) : ""}
        </span>`;
      }
      const icons =
        seq(visible)
          .map((i) => person(i))
          .join("") +
        (group > visible ? `<small>+${group - visible}</small>` : "") +
        (child ? person(group, true) : "");
      const summary =
        share == null ? String(count) : `${count} − ${share}${served ? ` = ${count - share}` : ""}`;
      return `<div class="ls-lane"><header>${name} ${chip(summary, served ? "correct" : share == null ? "" : "current")}</header>
        <div class="ls-people">${icons || "∅"}</div></div>`;
    }
    return (
      row(chip(label, final ? "best" : "current"), t("Túi ", "Bag ") + (1 + minutes / 5)) +
      split +
      math(exchange) +
      queue(true, kids, forKids, kidsServed) +
      queue(false, adults, forAdults, adultsServed) +
      (bobServed
        ? ""
        : row(
            chip(t("Bob chờ ở vị trí ", "Bob waits at #") + (kids - (kidsServed ? forKids : 0)), "current"),
          ))
    );
  }

  function message(v, t, predict) {
    const letter = (i) => String.fromCharCode(97 + i);
    const input = row(
      v.lo ? "…" : "",
      strip(v.tokens, (i) => (v.lo + i === v.current ? "current" : v.lo + i < v.current ? "visited" : "")),
      v.lo + v.tokens.length < v.count ? "…" : "",
    );
    const result = row(chip(v.output || "…", v.finished ? "best" : "visited"));
    if (v.finished)
      return (
        input +
        math("↓") +
        result +
        (v.truncated ? row(t("Đã rút gọn các bước giữa", "Middle steps omitted")) : "")
      );
    const index = v.focus ?? (v.line === 16 || v.line === 11 ? v.word.length - 1 : 0);
    const source = v.word.charCodeAt(index) - 97;
    const shift = predict ? v.key % 26 : v.shift;
    const from = letter(source),
      to = v.dest === null ? "?" : letter(v.dest);
    const angle = (i) => (2 * Math.PI * i) / 26;
    const position = (i, r) => [166 + Math.sin(angle(i)) * r, 166 - Math.cos(angle(i)) * r];
    const nodes = seq(26)
      .map((i) => {
        const [x, y] = position(i, 146);
        const tone =
          i === v.dest
            ? "correct"
            : i === source
              ? "current"
              : v.dest != null && (source - i + 26) % 26 < shift
                ? "visited"
                : "";
        return `<g ${state(tone)}><circle cx="${x}" cy="${y}" r="14"/>
        <text x="${x}" y="${y + 5}">${letter(i)}</text></g>`;
      })
      .join("");
    let path = "";
    if (v.dest != null && shift > 0) {
      const [x, y] = position(source, 118),
        [endX, endY] = position(v.dest, 118);
      path = `<path class="ls-arc" d="M${x} ${y} A118 118 0 ${shift > 13 ? 1 : 0} 0 ${endX} ${endY}"/>
      <path class="ls-arrow" d="M0 0 L11 -6 L11 6Z" transform="translate(${endX} ${endY}) rotate(${(360 * v.dest) / 26})"/>`;
    }
    const steps = shift == null ? "#" + v.key : shift === 0 ? "0" : "−" + shift;
    const label = `${from} → ${to}`;
    const wheel = `<svg viewBox="0 0 332 332" class="ls-wheel" role="img" aria-label="${label} · ${steps}">
      ${nodes}${path}
      <text x="166" y="136" class="ls-key">${shift != null && v.key >= 26 ? `${v.key} % 26 = ${shift}` : steps}</text>
      <text x="166" y="183" class="ls-convert">${label}</text>
      <text x="166" y="215" class="ls-formula">${v.dest == null || shift == null ? t("↶ Lùi", "↶ Backward") : `(${source} − ${shift}) % 26 = ${v.dest}`}</text>
    </svg>`;
    return (
      input +
      wheel +
      row(
        v.start ? "…" : "",
        strip([...v.word], (i) => (i === index ? "current" : i < index ? "visited" : "")),
        v.start + v.word.length < v.length ? "…" : "",
        "→",
        chip(v.output || "…", "visited"),
      )
    );
  }

  // Fixed coordinates keep the input still when the debugger moves backwards.
  function sketch(width, height, body, label, minWidth = Math.min(width, Math.max(260, width * 0.72))) {
    return `<div class="ls-scroll"><svg class="ls-sketch" role="img" aria-label="${escapeHtml(label)}" viewBox="0 0 ${width} ${height}" style="width:${width}px;min-width:${minWidth}px">${body}</svg></div>`;
  }
  function tile(x, y, value, tone = "", focus = false, width = 48) {
    const font = Math.min(20, ((width - 6) * 1.45) / String(value).length);
    return `<g transform="translate(${x} ${y})" ${state(tone)} ${focus ? "data-ls-focus" : ""}>
      <rect x="${-width / 2}" y="-22" width="${width}" height="44" rx="10"/>
      <text y="6" style="font-size:${font}px">${escapeHtml(String(value))}</text></g>`;
  }
  const stroke = (d, tone = "", dash = false) =>
    `<path ${state(tone)} class="ls-link" d="${d}" ${dash ? 'stroke-dasharray="5 6"' : ""}/>`;
  function mark(x, y, text, tone = "", font = 15) {
    return `<text x="${x}" y="${y}" ${state(tone)} style="font-size:${font}px">${escapeHtml(String(text))}</text>`;
  }
  function prefixPlot(v, t, predict) {
    const { local: l, line, swap, final } = v,
      [input, k] = v.args;
    const a = predict ? input : l.nums;
    const end = predict || final || swap ? a.length - 1 : line === 6 ? l.i - 1 : (l.i ?? -1);
    let total = 0;
    const sums = a.map((x) => (total += x));
    const unit = Math.max(68, Math.max(...sums.map((s) => String(s).length)) * 10 + 14);
    const width = unit * a.length + 88,
      x = (i) => 72 + i * unit + unit / 2;
    const y = (s) => 195 - (155 * s) / Math.max(k, total);
    const hit = sums.indexOf(k);
    let body = stroke(`M60 ${y(k)} H${width - 6}`, "invalid", true) + mark(28, y(k) + 5, "k", "invalid", 19);
    let px = 60,
      py = 195;
    for (let i = 0; i < a.length; i++) {
      const fill =
        i === hit && i <= end
          ? "invalid"
          : swap?.includes(i)
            ? "best"
            : i === l.i && !final
              ? "current"
              : i <= end
                ? "visited"
                : "";
      if (i <= end) {
        const color =
          hit === i
            ? "invalid"
            : predict
              ? "visited"
              : final && !v.answer.length
                ? "visited"
                : final
                  ? "best"
                  : "correct";
        const ny = y(sums[i]);
        body +=
          stroke(`M${px} ${py} L${x(i)} ${ny}`, color) +
          `<circle cx="${x(i)}" cy="${ny}" r="6" ${state(color)}/>` +
          mark(x(i), ny - 14, sums[i], color);
        px = x(i);
        py = ny;
      }
      body += tile(x(i), 235, a[i], fill, i === l.i, unit - 16);
    }
    if (swap) {
      const [a, b] = swap.map(x);
      body +=
        stroke(`M${a} 267 Q${(a + b) / 2} 330 ${b} 267`, "best") +
        mark(a, 274, "↑", "best", 20) +
        mark(b, 274, "↑", "best", 20);
    }
    return (
      row(chip("k = " + k, "invalid"), chip(t("Tổng tiền tố", "Prefix sum") + " ≠ k")) +
      sketch(width, 314, body, t("Đường tổng và mức cấm", "Prefix totals and forbidden sum")) +
      (final && !v.answer.length
        ? row(chip("[]", "invalid"))
        : row(
            predict
              ? chip(hit >= 0 ? "Σ = k" : "Σ ≠ k", hit >= 0 ? "invalid" : "correct")
              : swap
                ? chip(a[swap[1]] + " ⇄ " + a[swap[0]], "best")
                : chip("Σ = " + (l.total ?? 0), l.total === k ? "invalid" : "visited"),
          ))
    );
  }

  function mirrorBoard(v, t, predict) {
    const { local: l, line, reverse, picks, final } = v,
      [a] = v.args,
      n = a.length;
    const testing = line >= 23 && line <= 28,
      cut = testing ? l.cut : Math.floor(n / 2);
    const gap = testing ? l.gap : n % 2;
    const building = line >= 7 && line <= 17;
    const index = building && line !== 7 && l.i ? (reverse ? n - l.i : l.i - 1) : -1;
    const count = testing ? l.half : Math.floor(n / 2);
    const sample = picks && line !== 30;
    const values = (list, color) =>
      list?.length ? strip(list.slice(0, 6), () => color) + (list.length > 6 ? "…" : "") : chip("∅");
    const pool = testing || predict;
    const focus = testing ? cut : index;
    const input = sketch(
      n * 62 + 20,
      112,
      a
        .map((x, i) => {
          const center = pool && gap && i === cut;
          const chosen = picks?.includes(i);
          const tone = chosen
            ? "best"
            : center
              ? "current"
              : picks
                ? ""
                : pool
                  ? i < cut
                    ? "visited"
                    : "correct"
                  : i === index
                    ? "current"
                    : index >= 0 && (reverse ? i > index : i < index)
                      ? "visited"
                      : "";
          return (
            tile(i * 62 + 41, 54, x, tone, i === focus) +
            mark(
              i * 62 + 41,
              101,
              center ? t("giữa", "mid") : chosen ? "✓" : picks ? "×" : pool ? (i < cut ? "L" : "R") : i,
              tone,
            ) +
            (center || chosen || index === i ? mark(i * 62 + 41, 19, center ? "○" : "↓", tone, 19) : "")
          );
        })
        .join(""),
      t("Hai nửa của dãy con", "Subsequence halves"),
    );
    if (line === 30) return input + row(chip("1", "best"));
    if (!pool) {
      const active = line >= 13 && line <= 17;
      return (
        row(
          chip(reverse ? "R ←" : "L →", "visited"),
          chip(t("Chọn ", "Pick ") + (active ? (l.count ?? 0) : "…")),
        ) +
        input +
        (active
          ? row(chip(l.value ?? "…", "current"), "→", t("Tổng mới", "New sums"), values(l.added, "visited"))
          : "")
      );
    }
    const sum = sample ? l.common[0] : "?";
    const side = (left) => {
      const list = predict
        ? left
          ? a.slice(0, cut)
          : a.slice(cut + gap)
        : sample
          ? picks.filter((i) => i < cut === left).map((i) => a[i])
          : !predict && line >= (left ? 24 : 25)
            ? left
              ? l.a
              : l.b
            : null;
      return `<div>${row(chip(left ? "L" : "R", left ? "visited" : "correct"), "× " + count)}
        ${row(list ? values(list, sample ? "best" : "") : "…")}${predict ? row(chip("Σ = " + list.reduce((s, x) => s + x, 0))) : sample ? row(chip("Σ = " + sum, "best")) : ""}</div>`;
    };
    return (
      input +
      `<div class="ls-scales">${side(true)}${chip(sample ? "=" : testing && line >= 26 ? "≠" : "?", sample ? "correct" : testing && line >= 26 ? "invalid" : "")}${side(false)}</div>` +
      row(
        chip(
          t("Độ dài", "Length") + " = " + (final ? v.answer : testing ? l.length : "?"),
          final ? "best" : "current",
        ),
      )
    );
  }

  function simultaneous(v, t, predict) {
    const { local: l, line, source: a, final } = v,
      [, k] = v.args;
    const i = line >= 7 && line <= 11 && (line !== 7 || v.branch) ? l.i : -1;
    const updated = final ? v.answer : line < 5 || predict ? null : l.updated;
    const unit = 66,
      x = (j) => 42 + j * unit;
    let body = "";
    for (let j = 0; j < a.length; j++) {
      const compare = (j === i - 1 && [8, 9].includes(line)) || (j === i + 1 && [10, 11].includes(line));
      const fill = j === i ? "current" : compare ? "visited" : "";
      const change = updated ? updated[j] - a[j] : 0;
      const done = final || line === 13 || i > j || (line === 7 && !v.branch);
      body +=
        mark(x(j), 18, j, fill) +
        tile(x(j), 55, a[j], fill, j === i) +
        mark(x(j), 111, change > 0 ? "+1" : change < 0 ? "−1" : "↓", change ? "correct" : "", 20) +
        tile(x(j), 157, updated?.[j] ?? "?", final ? "best" : j === i ? "current" : done ? "visited" : "");
    }
    const hasLeft = i > 0,
      hasRight = i >= 0 && i + 1 < a.length;
    const rule = (ok, cond, op) => chip(cond + "  " + (ok ? op : "×"), ok ? "correct" : "invalid");
    return (
      row(chip(t("Lượt ", "Round ") + (l.step ?? 0) + " / " + k, "visited"), "nums → updated") +
      sketch(unit * a.length + 18, 193, body, t("Đọc hàng trên, ghi hàng dưới", "Read top, write bottom")) +
      (i < 0
        ? row(chip("> ←   +1"), chip("≤ →   −1"))
        : row(
            hasLeft ? rule(a[i] > a[i - 1], a[i] + " > " + a[i - 1], "+1") : "",
            hasRight ? rule(a[i] <= a[i + 1], a[i] + " ≤ " + a[i + 1], "−1") : "",
          ))
    );
  }

  function doors(v, t) {
    const { local: l, line, seen, route, final } = v,
      [grid, target] = v.args;
    const cell = 85,
      m = grid.length,
      n = grid[0].length,
      xy = ([r, c]) => [51 + c * cell + cell / 2, 51 + r * cell + cell / 2];
    const dirs = [
        [0, -1],
        [1, 0],
        [0, 1],
        [-1, 0],
      ],
      arrows = "↑→↓←";
    const checking = !final && line >= 13 && line <= 24 && (line !== 13 || v.branch);
    const visited = new Set(seen);
    let floors = "",
      walls = "",
      labels = "";
    grid.forEach((row, r) =>
      row.forEach((mask, c) => {
        const [x, y] = xy([r, c]),
          here = r === l.r && c === l.c,
          goal = r === target[0] && c === target[1];
        const num = route?.findIndex(([a, b]) => a === r && b === c);
        const tone =
          final && goal && v.answer < 0
            ? "invalid"
            : num > 0
              ? "best"
              : here
                ? "current"
                : visited.has(String([r, c]))
                  ? "visited"
                  : "";
        floors += `<rect class="ls-floor" x="${x - 40}" y="${y - 40}" width="80" height="80" rx="8" ${state(tone)} ${here ? "data-ls-focus" : ""}/>`;
        labels += mark(x - 25, y - 21, mask, tone, 12);
        if (goal && (num > 0 || here)) labels += mark(x + 22, y - 18, "◎", "best", 23);
        if (num > 0 || here || goal || visited.has(String([r, c]))) {
          labels += `<circle cx="${x}" cy="${y + 5}" r="16" ${state(tone || "best")}/>`;
          labels += mark(x, y + 11, num > 0 ? num : here ? l.steps : goal ? "◎" : "✓", tone || "best", 17);
        }
        dirs.forEach(([dx, dy], bit) => {
          const cx = x + (dx * cell) / 2,
            cy = y + (dy * cell) / 2,
            tx = (dy * cell) / 2,
            ty = (dx * cell) / 2;
          const open = mask & (1 << bit),
            selected = here && checking && bit === l.bit;
          const outside = r + dy < 0 || r + dy >= m || c + dx < 0 || c + dx >= n;
          const segment = (a, b) =>
            stroke(
              `M${cx + tx * a} ${cy + ty * a} L${cx + tx * b} ${cy + ty * b}`,
              !open && selected ? "invalid" : "",
            );
          if (open) {
            walls += segment(-1, -0.45) + segment(0.45, 1);
            if (outside) labels += mark(cx + dx * 23, cy + dy * 23 + 7, arrows[(bit + 2) % 4], "correct", 28);
          } else walls += segment(-1, 1);
          if (selected && !final)
            labels += mark(x + dx * 29, y + dy * 29 + 6, arrows[bit], open ? "correct" : "invalid", 19);
        });
      }),
    );
    const path = route
      ? stroke(
          route
            .map((p, i) => {
              const [x, y] = xy(p);
              return (i ? "L" : "M") + x + " " + (y + 5);
            })
            .join(" "),
          "best",
        )
      : "";
    return (
      row(
        chip("◎ [" + target + "]", "best"),
        checking
          ? chip(arrows[l.bit] + "  " + (1 << l.bit), grid[l.r][l.c] & (1 << l.bit) ? "correct" : "invalid")
          : chip("↑1  →2  ↓4  ←8"),
      ) +
      sketch(
        n * cell + 102,
        m * cell + 102,
        floors + walls + path + labels,
        t("Các cửa và đường tới đích", "Doors and route to the target"),
      ) +
      (final
        ? row(
            chip(
              v.answer < 0 ? t("Không tới được đích", "Unreachable") : v.answer + t(" bước", " steps"),
              v.answer < 0 ? "invalid" : "best",
            ),
          )
        : row("BFS", ...(l["list(queue)[:4]"] || []).map(([p, d]) => chip("[" + p + "] · " + d, "visited"))))
    );
  }

  function unions(v, t) {
    const { local: l, line, final } = v,
      [a] = v.args,
      n = a.length;
    const map = new Map(l.parent?.__pairs__ || []);
    const root = (x) => {
      while (map.has(x) && map.get(x) !== x) x = map.get(x);
      return x;
    };
    const active = final || (line === 13 && !v.branch) ? -1 : (l.i ?? -1);
    const x = (i) => 45 + i * 75;
    const width = 90 + 75 * (n - 1),
      base = 60 + Math.min(80, n * 10);
    let body = "";
    for (let i = 0; i < Math.floor(n / 2); i++) {
      const j = n - i - 1,
        top = base - 36 - (base - 52) * (1 - i / (n / 2));
      body += stroke(
        `M${x(i)} ${base - 24} V${top + 8} Q${x(i)} ${top} ${x(i) + 8} ${top} H${x(j) - 8} Q${x(j)} ${top} ${x(j)} ${top + 8} V${base - 24}`,
        i === active ? "current" : root(a[i]) === root(a[j]) ? "correct" : "",
      );
    }
    const groups = new Map();
    a.forEach((val, i) => {
      const key = root(val);
      if (!groups.has(key)) groups.set(key, new Set());
      groups.get(key).add(val);
      const match = i === active || i === n - 1 - active;
      body +=
        tile(x(i), base, val, match ? "current" : "", i === active, 66) +
        mark(x(i), base + 52, key === val ? "↓" : "⇣", key === val ? "" : "correct", 21) +
        tile(
          x(i),
          base + 91,
          key,
          final ? "best" : key !== val ? "correct" : match ? "visited" : "",
          false,
          66,
        );
    });
    return (
      row(
        chip(t("Số lần thay", "Replacements") + " = " + (l.ans ?? 0), final ? "best" : "visited"),
        active >= 0 ? chip(a[active] + " ↔ " + a[n - active - 1], "current") : "",
      ) +
      sketch(
        width,
        base + 129,
        body,
        t("Cặp đối xứng và đại diện của nhóm", "Mirror pairs and their group representatives"),
      ) +
      row(
        ...Array.from(groups, ([key, members]) =>
          chip("{" + [...members].join(", ") + "}", members.size > 1 ? "correct" : ""),
        ),
      )
    );
  }

  // Show the outgoing edges even before Dijkstra starts exploring the heap.
  function flipChoices(current, pre, fees, t) {
    const n = current.length;
    const width = Math.max(394, 162 + n * 42);
    const first = width - 30 - (n - 1) * 42;
    const center = first + (n - 1) * 21;
    const draw = (a, y, k, tone) =>
      a.map((val, i) => tile(first + 42 * i, y, val, i < k ? tone : "", false, 36)).join("");
    let body = mark(87, 33, t("Đang xét", "Current"), "current", 17) + draw(current, 28, n, "current");
    const lastY = 102 + (pre.length - 1) * 68;
    body += stroke(
      `M${center} 54 V58 Q${center} 67 ${center - 9} 67 H29 Q18 67 18 78 V${lastY - 10}`,
      "visited",
    );
    pre.forEach((k, i) => {
      const y = 102 + i * 68;
      const next = current.slice(0, k).reverse().concat(current.slice(k));
      body +=
        `<g data-flip="${k}" data-cost="${fees[i]}" data-next="${next}">` +
        stroke(`M18 ${y - 10} Q18 ${y} 28 ${y} H${first - 34}`, "visited") +
        mark(first - 31, y + 5, "▶", "visited", 15) +
        `<rect x="40" y="${y - 25}" width="84" height="50" rx="12" ${state("visited")}/>` +
        mark(82, y - 4, t("Lật ", "Flip ") + k, "visited", 15) +
        mark(82, y + 16, "+" + fees[i], "visited", 16) +
        draw(next, y, k, "visited") +
        "</g>";
    });
    return sketch(width, lastY + 31, body, t("Các nhánh lật và chi phí", "Available flips and their costs"));
  }

  function reversals(v, t) {
    const { local: l, line, final, route } = v,
      [a, pre, fees] = v.args;
    const current = l.state || a,
      n = a.length;
    const width = Math.max(326, 55 * n + 18);
    const x = (i) => width / 2 + (i - (n - 1) / 2) * 55;
    const draw = (values, y, k, color) =>
      values.map((val, i) => tile(x(i), y, val, i < k ? color : "", false, 44)).join("");
    // Each strand connects a value to its new index. The suffix stays fixed.
    function links(y, k, color) {
      return seq(n)
        .map((i) => {
          const to = i < k ? k - i - 1 : i;
          const tone = i < k ? color : "";
          const d = `M${x(i)} ${y} C${x(i)} ${y + 36} ${x(to)} ${y + 20} ${x(to)} ${y + 56}`;
          return stroke(d, tone, i >= k) + mark(x(to), y + 64, "▼", tone, 13);
        })
        .join("");
    }
    const flip = t("Lật ", "Flip ");
    const goal = row(
      t("Đích", "Goal"),
      strip(seq(n), () => "best"),
    );
    if (final && route) {
      let body = draw(a, 28, n, route.length ? "current" : "best");
      let cost = 0;
      route.forEach(({ length, fee, state }, j) => {
        const y = 28 + j * 150;
        body +=
          `<g data-flip="${length}" data-cost="${fee}">` +
          links(y + 27, length, "correct") +
          mark(
            width / 2,
            y + 117,
            flip + length + "   ·   " + cost + " + " + fee + " = " + (cost + fee),
            "correct",
            17,
          ) +
          draw(
            state,
            y + 150,
            j === route.length - 1 ? n : length,
            j === route.length - 1 ? "best" : "visited",
          ) +
          "</g>";
        cost += fee;
      });
      return (
        row(
          chip(
            route.length ? t("Tổng phí ", "Total cost ") + v.answer : t("Đã sắp xếp", "Already sorted"),
            "best",
          ),
        ) + sketch(width, 58 + route.length * 150, body, t("Các lần lật tối ưu", "Optimal prefix flips"))
      );
    }
    const flipping = line >= 17 && line <= 22 && (line !== 17 || v.branch);
    const paid = l.paid ?? 0;
    let diagram;
    if (flipping) {
      const k = l.length;
      const next = line === 17 ? current.slice(0, k).reverse().concat(current.slice(k)) : l.nxt;
      const tone = line === 20 && !v.branch ? "invalid" : "current";
      const body = draw(current, 28, k, tone) + links(55, k, tone) + draw(next, 146, k, "visited");
      diagram =
        row(
          chip(flip + k, tone),
          chip(paid, "visited"),
          "+",
          chip(l.fee, tone),
          line >= 19 ? "= " + l.total : "",
          line === 20 ? chip(v.branch ? "✓" : "×", v.branch ? "correct" : "invalid") : "",
        ) + sketch(width, 178, body, t("Đảo ngược đoạn đầu", "Reverse the prefix"));
    } else if (current.every((val, i) => val === i)) {
      diagram =
        sketch(width, 65, draw(current, 30, n, "best"), t("Đã sắp xếp", "Sorted")) +
        row(chip("✓ " + paid, "best"));
    } else {
      diagram = flipChoices(current, pre, fees, t) + goal;
    }
    if (final)
      return (
        diagram +
        row(
          chip(
            v.answer < 0 ? t("Không thể sắp xếp", "Unreachable") : v.answer,
            v.answer < 0 ? "invalid" : "best",
          ),
        )
      );
    const pending = (l["list(heap)[:4]"] || []).map(([fee, order], i) =>
      chip(order.join(" ") + " · " + fee, i ? "" : "visited"),
    );
    return (
      diagram + (pending.length ? row(t("Đợi", "Queued") + " (" + l["len(heap)"] + ")", ...pending) : "")
    );
  }

  function peaks(v, t) {
    const { local: l, preview, final, line } = v,
      [a, k] = v.args;
    const b = preview || a,
      n = a.length,
      unit = Math.max(66, ...a.map((x) => String(x).length * 10 + 12));
    const x = (i) => unit * (i + 0.5) + 10,
      w = n * unit + 20;
    const min = Math.min(...a, ...b),
      span = Math.max(1, Math.max(...a, ...b) - min);
    const y = (h) => 205 - ((h - min) * 126) / span;
    const edge = !final && line >= 15 && line <= 19;
    const isPeak = (i) => b[i] > b[(i + n - 1) % n] && b[i] > b[(i + 1) % n];
    const hits = b.filter((_, i) => isPeak(i)).length;
    let body =
      stroke(
        `M${x(0)} 255 V261 Q${x(0)} 272 ${x(0) + 11} 272 H${x(n - 1) - 11} Q${x(n - 1)} 272 ${x(n - 1)} 261 V255`,
        "visited",
        true,
      ) + mark(w / 2, 291, "↔", "visited", 20);
    for (let i = 1; i < n; i++)
      body += stroke(
        `M${x(i - 1)} ${y(b[i - 1])} L${x(i)} ${y(b[i])}`,
        edge && [l.peak, l.valley].includes(i) && [l.peak, l.valley].includes(i - 1) ? "current" : "",
      );
    for (let i = 0; i < n; i++) {
      const active = edge && (i === l.peak || i === l.valley);
      const color = active
        ? "current"
        : isPeak(i)
          ? final
            ? "best"
            : "correct"
          : a[i] !== b[i]
            ? "visited"
            : "";
      if (a[i] !== b[i]) {
        body += stroke(`M${x(i)} ${y(a[i])} V${y(b[i])}`, "visited", true);
        body += mark(x(i), 20, a[i] + " → " + b[i], "visited");
      }
      if (isPeak(i)) body += mark(x(i), y(b[i]) - 31, "▲", color, 19);
      body += tile(x(i), y(b[i]), b[i], color, edge && i === l.peak, unit - 16);
      body += mark(x(i), 248, "#" + i, "", 12);
    }
    const price = b.reduce((sum, val, i) => sum + Math.abs(val - a[i]), 0);
    const changed = b.findIndex((val, i) => val !== a[i]);
    const ladder = final && changed !== -1 && price <= 6 && Math.abs(a[changed] - b[changed]) === price;
    return (
      row(
        chip("k = " + k),
        chip("▲ " + hits, hits >= k ? "correct" : "visited"),
        final
          ? chip(
              v.answer < 0 ? t("Không thể", "Impossible") : t("Tối thiểu ", "Minimum ") + v.answer,
              v.answer < 0 ? "invalid" : "best",
            )
          : preview
            ? chip(t("Phí ", "Cost ") + price, "current")
            : "",
        !final && line === 33 ? chip(t("Từ #", "From #") + l.start, "visited") : "",
        !final && [27, 49].includes(line) ? chip(t("Tốt nhất ", "Best ") + l.best, "best") : "",
      ) +
      sketch(w, 300, body, t("Đỉnh và đáy trên vòng", "Peaks and valleys on a ring")) +
      (final && v.answer < 0
        ? row(chip("k > ⌊n/2⌋", "invalid"))
        : edge
          ? row(
              chip("#" + l.valley + " ↑ #" + l.peak, "current"),
              line >= 16 ? chip("need = " + l.need) : "",
              line >= 17 ? chip("Σ " + l.total, "visited") : "",
            )
          : ladder
            ? row(
                strip(
                  seq(price + 1).map((j) => a[changed] + Math.sign(b[changed] - a[changed]) * j),
                  (j) => (j === price ? "best" : j ? "visited" : ""),
                  " → ",
                ),
              )
            : preview
              ? row(
                  ...b.flatMap((val, i) =>
                    val !== a[i]
                      ? [
                          chip(
                            a[i] + " " + (val > a[i] ? "+" : "−") + " " + Math.abs(a[i] - val) + " = " + val,
                            "visited",
                          ),
                        ]
                      : [],
                  ),
                )
              : l.dp
                ? row(
                    "dp",
                    strip(l.dp, (i) => (i === l.used ? "current" : "visited")),
                  )
                : row(chip("#0 ↔ #" + (n - 1), "visited")))
    );
  }

  function primeJumps(v, t, predict) {
    const { local: l, final } = v,
      [a] = v.args;
    const x = (i) => 42 + 64 * i,
      n = a.length;
    let body = "";
    a.forEach((value, i) => {
      const selected = !predict && i % 2 === 0;
      const color = selected ? (final ? "best" : "correct") : predict && i === 0 ? "current" : "";
      if (i % 2 === 0 && i + 2 < n && (!predict || i === 0)) {
        body += stroke(`M${x(i)} 102 q64 -117 128 0`, predict ? "current" : "correct");
        body +=
          mark(x(i + 1), 32, "+2", predict ? "current" : "correct", 19) +
          mark(x(i + 2), 109, "▼", predict ? "current" : "correct");
      }
      body += tile(x(i), 139, value, color) + mark(x(i), 193, "#" + i, color);
    });
    return (
      row(chip(t("Bước nhảy nhỏ nhất", "Smallest jump") + " = 2", "current")) +
      sketch(64 * n + 20, 208, body, t("Bước nhảy theo chỉ số", "Jumps between indices")) +
      (predict
        ? row(chip("0 → 1  ×", "invalid"), n > 2 ? chip("0 → 2  ✓", "correct") : "")
        : row(
            chip("⌊" + (l.last ?? "(n − 1)") + " / 2⌋", "visited"),
            "→",
            chip(l.jumps ?? "?", "current"),
            final ? "+ 1 = " : "",
            final ? chip(v.answer, "best") : "",
          ))
    );
  }

  function digitPairs(v, t, predict) {
    const { columns, d, j, line, ans, freq, final, matches } = v;
    const scanning = j != null,
      cut = scanning ? j - d : -1;
    const lookup = matches != null;
    const sums = new Map(columns.map((c) => [c.index, c.sum]));
    const width = Math.max(326, columns.length * 78 + 12);
    const positions = new Map(
      columns.map(({ index }, p) => [index, width / 2 + (p - (columns.length - 1) / 2) * 78]),
    );
    const x = (i) => positions.get(i);
    const valid = [],
      near = [];
    for (const { index: r, sum } of columns) {
      if (scanning && r !== j) continue;
      for (const { index: l } of columns) {
        if (l >= r || sums.get(l) !== sum) continue;
        (r - l >= d ? valid : near).push([l, r]);
      }
    }
    // A preview contrasts one legal pair with a closer equal-sum pair.
    // In Debug the count is revealed only once the lookup has executed.
    const finished = final || (line === 6 && !scanning);
    const accepted = finished ? valid : scanning ? (lookup ? valid : []) : valid.slice(0, 1);
    const rejected = finished || (scanning && !lookup) ? [] : near.slice(-1);
    const paired = new Set(accepted.flat());
    const tooClose = new Set(rejected.flat());
    const arcs = [];
    const link = ([l, r], tone, dashed, label) => {
      const a = x(l),
        b = x(r),
        mid = (a + b) / 2;
      const depth = 33 + (b - a) / 4;
      const y = 162,
        h = y + depth;
      arcs.push(
        `<g data-pair="${l},${r}" ${state(tone)}>` +
          stroke(
            `M${a} ${y} C${a} ${y + (depth * 4) / 3} ${b} ${y + (depth * 4) / 3} ${b} ${y}`,
            tone,
            dashed,
          ) +
          (label ? mark(mid, h + 18, label, tone, 15) : "") +
          "</g>",
      );
    };
    for (const pair of accepted) {
      link(pair, "correct", false, accepted.length === 1 ? pair[1] - pair[0] + " ≥ " + d + " ✓" : "");
    }
    for (const pair of rejected) {
      const gap = pair[1] - pair[0];
      const clear = accepted.every(([a, b]) => b - a - gap >= 2 || b < pair[0] || a > pair[1]);
      link(pair, "invalid", true, clear ? gap + " < " + d + " ×" : "");
    }
    if (scanning && !lookup && line >= 7) link([cut, j], "visited", true, "d = " + d);
    const cells = columns
      .map(({ index: i, value, sum }, p) => {
        const active = scanning && i === j;
        const inserted = scanning && (i < cut || (i === cut && line >= 9));
        const tone = active
          ? "current"
          : paired.has(i)
            ? "correct"
            : tooClose.has(i)
              ? "invalid"
              : inserted
                ? "visited"
                : scanning && i === cut && line >= 7
                  ? "current"
                  : "";
        const label = active ? "j = " + i : scanning && i === cut && line >= 7 ? "i = " + i : "#" + i;
        const digits = String(value).split("").join("+");
        return (
          mark(x(i), 17, label, tone, 14) +
          tile(x(i), 51, value, tone, active, 66) +
          mark(
            x(i),
            98,
            digits.length <= 9 ? digits : "Σ",
            tone,
            digits.length <= 9 ? Math.min(15, 100 / digits.length) : 15,
          ) +
          stroke(`M${x(i)} 106 v9`, tone) +
          `<circle cx="${x(i)}" cy="139" r="20" ${state(tone)}/>` +
          mark(x(i), 145, sum, tone, 19) +
          (p && columns[p - 1].index + 1 < i ? mark(x(i) - 39, 57, "…") : "")
        );
      })
      .join("");
    const diagram = sketch(
      width,
      Math.min(345, 224 + 19.5 * (columns.length - 1)),
      cells + arcs.join(""),
      t("Số, tổng chữ số và khoảng cách giữa các chỉ số", "Numbers, digit sums and index gaps"),
    );
    const keys = Object.keys(freq);
    const key = j == null ? null : line >= 11 ? sums.get(j) : sums.get(cut);
    const visible = keys.filter((s) => Number(s) !== key).slice(0, 2);
    if (Object.hasOwn(freq, key)) visible.unshift(String(key));
    const table = row(
      ...visible.map((s) =>
        chip("freq[" + s + "] = " + freq[s], Number(s) === key && line >= 11 ? "current" : "visited"),
      ),
      visible.length < keys.length ? "…" : keys.length ? "" : "freq = ∅",
    );
    const pairs = t(" cặp", ans === 1 ? " pair" : " pairs");
    const total = lookup
      ? row(
          chip(line === 13 ? ans - matches : ans, "visited"),
          "+",
          chip(matches, matches ? "correct" : "current"),
          "=",
          chip(line === 13 ? ans : "?", "best"),
        )
      : "";
    return (
      row(
        chip("j − i ≥ " + d),
        chip((predict ? "?" : ans) + pairs, final ? "best" : ""),
        columns.length < v.n ? chip("n = " + v.n) : "",
      ) +
      diagram +
      (scanning
        ? table + total
        : finished
          ? row(
              ...accepted.slice(0, 6).map(([a, b]) => chip("(" + a + ", " + b + ")", "correct")),
              ans > Math.min(6, accepted.length)
                ? "…"
                : ans === 0
                  ? chip(t("Không có cặp", "No pairs"), "best")
                  : "",
            )
          : row(chip(t("Σ · Tổng chữ số", "Σ · Digit sum"), "visited")))
    );
  }

  function primeDifferences(v, t, predict) {
    const { columns, edges, line, final, i, j, best, gap, valid, sieve, p } = v;
    if (line >= 6 && line <= 15) {
      const cols = Math.min(6, sieve.length),
        width = Math.max(240, cols * 62 + 10);
      const finished = line === 15;
      let body = "";
      sieve.forEach((flag, k) => {
        const x = width / 2 + ((k % cols) - (cols - 1) / 2) * 62,
          y = 36 + Math.floor(k / cols) * 66;
        const tone = !flag ? "invalid" : p === k ? "current" : finished ? "correct" : "";
        body += tile(x, y, k, tone);
        if (!flag) body += stroke(`M${x - 20} ${y + 17}l40 -34`, "invalid");
      });
      const header = row(chip(t("Sàng số nguyên tố", "Prime sieve")), chip("0 … " + v.limit, "visited"));
      const multiples = p != null && line >= 11 && line <= 13;
      return (
        header +
        sketch(
          width,
          Math.ceil(sieve.length / cols) * 66 + 6,
          body,
          t("Loại các hợp số", "Cross out composites"),
        ) +
        (finished
          ? row(
              strip(
                seq(sieve.length).filter((k) => sieve[k]),
                () => "correct",
              ),
              v.limit >= sieve.length ? "…" : "",
            )
          : row(
              p != null ? chip("p = " + p, "current") : "",
              multiples ? chip(p + "² = " + p * p, "visited") : "",
              multiples && line >= 12 ? chip("× " + (Math.floor((v.limit - p * p) / p) + 1)) : "",
            ))
      );
    }
    const width = Math.max(290, columns.length * 82 + 36);
    const xpos = new Map(
      columns.map(({ index }, k) => [index, width / 2 + 12 + (k - (columns.length - 1) / 2) * 82]),
    );
    const chosen = new Set(edges.flatMap((e) => [e.from, e.to]));
    if (final && best === 1) chosen.add(columns[0].index);
    const x = (k) => xpos.get(k);
    let body = "";
    for (const edge of edges) {
      const { from, to, gap: delta, valid: prime, active } = edge;
      const a = x(from) + 7,
        b = x(to) - 7;
      const h = Math.min(95, 43 + (b - a - 68) * 0.2);
      const tone =
        prime == null
          ? "current"
          : !prime
            ? "invalid"
            : final || active || line === 5
              ? "correct"
              : "visited";
      const label = delta == null ? "?" : delta + (prime == null ? "" : prime ? " ✓" : " ×");
      body +=
        `<g data-jump="${from},${to}" ${state(tone)}>` +
        stroke(
          `M${a} 121 C${a} ${121 - (h * 4) / 3} ${b} ${121 - (h * 4) / 3} ${b} 115`,
          tone,
          prime === false,
        ) +
        mark(b, 121, "▼", tone, 13) +
        mark((a + b) / 2, 110 - h, label, tone, Math.min(17, 112 / label.length)) +
        "</g>";
    }
    for (const [pos, col] of columns.entries()) {
      const { index, value, length } = col;
      const current = index === i,
        prev = index === j;
      const tone = final
        ? chosen.has(index)
          ? "best"
          : ""
        : current
          ? "current"
          : prev
            ? "visited"
            : length != null && index < i
              ? "visited"
              : "";
      const tag = (current ? "i = " : prev ? "j = " : "#") + index;
      body += tile(x(index), 151, value, tone, current, 66) + mark(x(index), 197, tag, tone, 14);
      if (pos && columns[pos - 1].index + 1 < index) body += mark(x(index) - 41, 155, "…");
      if (length != null) {
        const color =
          final && chosen.has(index) ? "best" : current && line === 22 && length > v.old ? "correct" : tone;
        body += tile(x(index), 233, length, color, false, 48);
      }
    }
    if (best != null) body += mark(18, 238, "dp", "", 14);
    const diagram = sketch(
      width,
      best == null ? 207 : 266,
      body,
      t("Hiệu tuyệt đối giữa các giá trị", "Absolute differences between values"),
    );
    const a = columns.find((c) => c.index === i),
      b = columns.find((c) => c.index === j);
    const header = row(
      chip(t("Hiệu tuyệt đối", "Absolute difference")),
      best != null ? chip(t("Dài nhất ", "Longest ") + best, "best") : "",
      columns.length < v.n ? chip("n = " + v.n) : "",
    );
    if (final) {
      const path = columns.filter((c) => chosen.has(c.index));
      return (
        header +
        diagram +
        row(
          path.length < best ? "…" : "",
          strip(
            path.map((c) => c.value),
            () => "best",
            " → ",
          ),
        )
      );
    }
    if (a && b) {
      const color = valid == null ? "current" : valid ? "correct" : "invalid";
      return (
        header +
        diagram +
        row(
          chip("|" + a.value + " − " + b.value + "|"),
          "=",
          chip(gap ?? "?", color),
          valid == null
            ? ""
            : chip(valid ? t("Nguyên tố", "Prime") : t("Không nguyên tố", "Not prime"), color),
        ) +
        (line === 22
          ? row(chip("dp[" + i + "]"), "= max(" + v.old + ", " + b.length + " + 1) =", chip(a.length, "best"))
          : "")
      );
    }
    return (
      header +
      diagram +
      (predict || line === 5
        ? row(chip("2, 3, 5, 7, …", "correct"), chip("0, 1, 4, 6, …", "invalid"))
        : row(chip(t("dp[i] · dài nhất đến i", "dp[i] · longest ending at i"), "visited")))
    );
  }

  function divisiblePairs(v, t, predict) {
    const { nums, k, i, start, n, saved, gcd, group, groups, line, checked, ans, final } = v;
    const size = nums.length;
    const pitch = 58,
      width = Math.max(276, (size + 1) * pitch + 10);
    const x = (c) => width / 2 + (c - (size - 1) / 2) * pitch + pitch / 2;
    const y = (r) => 35 + r * 50;
    const done = final || (line === 9 && i == null);
    const current = i == null ? -1 : i - start;
    const active = group != null;
    let body = mark(x(-1), 38, "×", "", 22);
    for (let col = 0; col < size; col++) {
      const topTone = col === current ? "current" : col < saved.length ? "visited" : "";
      body += tile(x(col), y(0), nums[col], topTone, col === current, 52);
      const selected = active && saved[col] === group && col < current;
      body += tile(
        x(-1),
        y(col + 1),
        nums[col],
        selected ? "current" : col < saved.length ? "visited" : "",
        false,
        52,
      );
      for (let r = 0; r < size; r++) {
        const cx = x(col),
          cy = y(r + 1);
        if (r >= col) {
          if (r === col) body += mark(cx, cy + 5, "—", "", 13);
          continue;
        }
        const product = nums[r] * nums[col],
          good = product % k === 0;
        const example = predict && r === 0 && col <= 2;
        const comparing = col === current && active && saved[r] === group;
        const tested = done || col < saved.length || (col === current && checked.includes(saved[r]));
        const tone = tested || example ? (good ? "correct" : "invalid") : comparing ? "current" : "";
        const label = tested || example || comparing ? product : "·";
        const font = Math.min(18, 70 / String(label).length);
        body += `<g data-pair="${r + start},${col + start}" ${state(tone)}><rect x="${cx - 24}" y="${cy - 19}" width="48" height="38" rx="10" ${!tone ? 'stroke-dasharray="3 5"' : ""}/>${mark(cx, cy + 5, label, tone, font)}</g>`;
        if (comparing) body += mark(cx + 15, cy - 8, "●", "current", 10);
      }
    }
    const header = row(
      chip("k = " + k),
      chip((predict ? "?" : ans) + t(" cặp", ans === 1 ? " pair" : " pairs"), final ? "best" : "visited"),
      size < n ? chip("#" + start + " … #" + (start + size - 1)) : "",
    );
    const diagram = sketch(
      width,
      y(size) + 30,
      body,
      t("Tích của từng cặp, mỗi cặp một ô", "Pair products, one cell per pair"),
    );
    const list = groups.filter(([g]) => g !== group).slice(-3);
    if (active) list.unshift([group, v.count]);
    const bins = groups.length
      ? row(
          ...list.map(([g, c]) => chip("gcds[" + g + "] = " + c, g === group ? "current" : "visited")),
          groups.length > list.length ? "…" : "",
        )
      : "";
    if (predict || done)
      return (
        header +
        diagram +
        row(chip(t("Chia hết", "Divisible"), "correct"), chip(t("Có dư", "Remainder"), "invalid"))
      );
    if (active) {
      const color = line === 12 ? "current" : (gcd * group) % k === 0 ? "correct" : "invalid";
      return (
        header +
        diagram +
        bins +
        row(
          chip(gcd + " × " + group),
          "% " + k + " =",
          chip(line === 12 ? "?" : (gcd * group) % k, color),
          line === 14 ? chip(ans - v.count + " + " + v.count + " = " + ans, "best") : "",
        )
      );
    }
    return (
      header +
      diagram +
      bins +
      (gcd != null ? row(chip("gcd(" + nums[current] + ", " + k + ")"), "=", chip(gcd, "current")) : "")
    );
  }

  function balancedSplits(v, t, predict) {
    const { query, cut, left, right, list, scanning } = v;
    const range = (q) => (q[0] === q[1] ? q[0] : q[0] + "–" + q[1]);
    const dim = (ch, q, body) =>
      ch < q[0] || ch > q[1] ? `<g opacity=".35" data-ignored>${body}</g>` : body;
    const more = v.total > list.length ? chip("… / " + v.total) : "";
    if (v.complete) {
      const rows = list.map(({ q, text, start, result }, i) => {
        const y = 32 + 52 * i,
          tone = result < 0 ? "invalid" : "best";
        const unit = Math.min(48, 280 / text.length);
        let cells = mark(33, y + 5, range(q), "visited", 16) + mark(390, y + 6, result, tone, 19);
        for (let j = 0; j < text.length; j++) {
          const x = 212 + (j - (text.length - 1) / 2) * unit;
          cells += dim(text[j], q, tile(x, y, text[j], "", false, unit - 10));
          if (start + j === result) cells += stroke(`M${x + unit / 2} ${y - 23}v46`, tone);
        }
        if (start > 0) cells += mark(61, y + 3, "…");
        if (start + text.length < v.n) cells += mark(362, y + 3, "…");
        return cells;
      });
      return (
        sketch(
          424,
          52 * rows.length + 10,
          rows.join(""),
          list.map((r) => range(r.q) + " → " + r.result).join(", "),
        ) +
        row(
          chip("ans"),
          strip(
            list.map((r) => r.result),
            (_, r) => (r < 0 ? "invalid" : "best"),
          ),
          more,
        )
      );
    }
    const unit = Math.min(66, 392 / v.text.length);
    const x = (i) => 212 + (i - v.start - (v.text.length - 1) / 2) * unit;
    const focus = v.solved ? "best" : "current";
    let body = "";
    for (let j = 0; j < v.text.length; j++) {
      const i = j + v.start,
        ch = v.text[j],
        active = scanning && i === v.cursor;
      const tone = active ? "current" : scanning && i > (v.cursor ?? -1) ? "" : "visited";
      const box = tile(x(i), 48, ch, tone, active, Math.min(50, unit - 14));
      body +=
        mark(x(i), 16, i, active ? "current" : "", v.n > 9999 ? 12 : 14) +
        (scanning ? box : dim(ch, query, box));
      if (v.solved && cut === -1 && j < v.text.length - 1)
        body += mark(x(i) + unit / 2, 53, "×", "invalid", 18);
    }
    if (v.start) body += mark(8, 53, "…");
    if (v.start + v.text.length < v.n) body += mark(416, 53, "…");
    if (scanning) {
      const ch = v.text[v.cursor - v.start];
      const letter = ch ?? "·";
      return (
        sketch(424, 80, body, t("Duyệt chuỗi", "Scan string")) +
        row(
          chip(`first[${letter}] = ${v.first?.[ch] ?? "·"}`, v.line === 8 ? "current" : "visited"),
          chip(`last[${letter}] = ${v.last?.[ch] ?? "·"}`, v.line === 9 ? "current" : "visited"),
        )
      );
    }
    const queries = row(
      ...list.map(({ q, at, result }) =>
        chip(
          range(q) + (result == null ? "" : " → " + result),
          result === -1 ? "invalid" : result != null ? "best" : at === v.index ? "current" : "",
        ),
      ),
      more,
    );
    const label = t("Khoảng chữ ", "Letter range ") + range(query);
    if (cut == null || cut < 0) {
      return (
        queries +
        sketch(424, 80, body, label) +
        (cut === -1
          ? row(chip(t("Không có điểm cắt", "No balanced split") + " → −1", "invalid"))
          : row(
              chip(range(query), "current"),
              "→",
              v.letters?.length ? strip(v.letters, () => "visited") : chip(v.letters ? "∅" : "?"),
              v.lo != null ? chip(`i ∈ [${v.lo}, ${v.hi}]`) : "",
            ))
      );
    }
    const split = x(cut) + unit / 2;
    body +=
      `<g data-cut="${cut}">` +
      stroke(`M${split} 21v54m-5 -5l5 5 5 -5`, focus) +
      mark(split, 96, "i = " + cut, focus, 16) +
      "</g>";
    const a = left?.length,
      b = right?.length;
    const ready = a != null && b != null;
    const tilt = ready ? Math.sign(a - b) * 16 : 0;
    const beam = ready && a === b ? "correct" : "";
    const pan = (side, cx, cy, values) => {
      const shown = values?.length > 4 ? [...values.slice(0, 3), "+" + (values.length - 3)] : values;
      const y = cy + 83;
      let plate =
        stroke(`M${cx - 70} ${y}l70 -83 70 83`) + stroke(`M${cx - 73} ${y}q73 16 146 0z`, beam || "visited");
      plate += `<circle cx="${cx}" cy="${cy}" r="5" ${state(beam)}/>`;
      if (!shown?.length) plate += mark(cx, y - 12, shown ? "∅" : "?", beam, 23);
      else
        shown.forEach((ch, j) => {
          const px = cx + (j - (shown.length - 1) / 2) * 26;
          plate +=
            `<circle cx="${px}" cy="${y - 14}" r="12" ${state(beam || "visited")}/>` +
            mark(px, y - 9, ch, beam || "visited", ch.length === 1 ? 16 : 11);
        });
      return `<g data-side="${side}" data-count="${values?.length ?? "?"}">${plate}</g>`;
    };
    body +=
      stroke("M212 126L193 223H231Z M181 223H243") +
      stroke(`M102 ${126 + tilt}L322 ${126 - tilt}`, beam) +
      `<circle cx="212" cy="126" r="8" ${state(beam)}/>` +
      pan("left", 102, 126 + tilt, left) +
      pan("right", 322, 126 - tilt, right);
    const compare = `${a ?? "?"} ${!ready ? "·" : a === b ? "=" : a < b ? "<" : ">"} ${b ?? "?"}`;
    return (
      queries +
      sketch(424, 240, body, label + `, i = ${cut}, ${compare}`) +
      row(
        chip(compare, beam || "current"),
        v.solved
          ? chip("✓  i = " + cut, "best")
          : predict
            ? chip(t("Mỗi bên đếm mỗi chữ một lần", "Count each letter once per side"))
            : ready && a === b && cut === 0
              ? chip(t("Đã ở điểm cắt đầu tiên", "Already at the first cut"), "correct")
              : ready && (a < b ? cut < v.hi : cut > v.lo)
                ? chip(a < b ? t("Sang phải →", "Move right →") : t("← Thử sớm hơn", "← Try earlier"))
                : "",
        !v.solved && v.lo != null && v.hi > v.lo ? chip(`i ∈ [${v.lo}, ${v.hi}]`) : "",
        !v.solved && v.best != null && !(ready && a === b && cut < v.best)
          ? chip("best = " + v.best, "best")
          : "",
      )
    );
  }

  function pawnMoves(v, t, predict) {
    const { start, target, trail, piece, options, moves, line, final } = v;
    const [sr, sc] = start,
      [tr, tc] = target;
    const r = trail.at(-1);
    const names = {
      pawn: t("Tốt", "Pawn"),
      rook: t("Xe", "Rook"),
      bishop: t("Tượng", "Bishop"),
      knight: t("Mã", "Knight"),
      queen: t("Hậu", "Queen"),
    };
    const shapes = {
      pawn: "M-9 10H9L8 6Q3 4 3 -2A6 6 0 1 0 -3 -2Q-3 4 -8 6Z",
      rook: "M-10 -12H-6V-8H-2V-12H2V-8H6V-12H10V-4L6 -1L7 6L10 10H-10L-7 6L-6 -1L-10 -4Z",
      bishop: "M0 -14Q-10 -5 -5 0L-3 2Q-3 6 -10 8V10H10V8Q3 6 3 2L5 0Q8 -3 5 -8L0 -2L-2 -4L3 -10Z",
      knight:
        "M-9 10Q-9 6 -4 3Q0 1 0 -4L-7 1L-12 -2L-5 -11L-6 -15L0 -12Q11 -12 9 6L11 10ZM-5 -8a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0",
      queen: "M-12 -10L-5 -3L0 -14L5 -3L12 -10L7 5H-7ZM-8 7H8L10 10H-10Z",
    };
    const icon = (key, x, y, tone) => `<g transform="translate(${x} ${y})" ${state(tone)} data-piece="${key}">
      <path fill="var(--state-ink,var(--ls-text))" fill-rule="evenodd" d="${shapes[key]} M-11 12H11V14H-11Z"/></g>`;
    const x = (c) => 7 + c * 37,
      y = (row) => 322 - row * 37;
    const sx = x(sc),
      sy = y(r),
      tx = x(tc),
      ty = y(tr);
    const promoted = piece !== "pawn",
      hit = options[piece];
    const atGoal = tr === r && tc === sc;
    const tone = final ? "best" : hit === false ? "invalid" : hit || atGoal ? "correct" : "current";
    let board = `<rect x="25.5" y="7.5" width="296" height="296" rx="4"/>`;
    for (let i = 1; i <= 8; i++) {
      board +=
        mark(12, y(i) + 5, i, i === r ? "current" : "", 14) + mark(x(i), 320, i, i === tc ? "best" : "", 14);
      for (let j = 1; j <= 8; j++) {
        const a = x(j),
          b = y(i);
        if ((i + j) % 2 === 0)
          board += `<path d="M${a - 18.5} ${b - 18.5}h37v37h-37z" fill="var(--ls-line)" opacity=".32"/>`;
        const dy = 8 - i,
          dx = Math.abs(j - sc);
        const reachable =
          (piece === "rook" && (dy === 0 || dx === 0)) ||
          (piece === "bishop" && dx === dy) ||
          (piece === "knight" && dx * dy === 2);
        if (!final && reachable && (dx || dy) && (i !== tr || j !== tc) && !(j === sc && trail.includes(i))) {
          board += `<circle cx="${a}" cy="${b}" r="4" ${state("current")} style="fill:var(--state-line)"/>`;
        }
      }
    }
    // Show each landing, leaving the square skipped by the opening move empty.
    if (moves) board += stroke(`M${sx} ${y(sr)}V${sy}`, "visited");
    trail.slice(0, -1).forEach((rank, i) => {
      board +=
        `<circle data-landing="${rank}" cx="${sx}" cy="${y(rank)}" r="10" ${state("visited")}/>` +
        mark(sx, y(rank) + 4, i || "●", "visited", 12);
    });
    const advance = v.step;
    if (advance) {
      const end = y(r + advance);
      board += stroke(`M${sx} ${sy - 14}V${end}m-6 6l6 -6 6 6`, "current");
    }
    if (!promoted && !atGoal && r < 8 && !advance) {
      const stop = v.stop ?? (sc === tc && tr >= r ? tr : 8);
      if (stop > r) board += stroke(`M${sx} ${sy - 14}V${y(stop)}`, "visited", true);
    }
    if (hit) {
      const corner = piece === "knight" || piece === "queen";
      // Turn horizontally first so the knight's L is distinct from the pawn trail.
      const d = corner ? `H${tx}V${ty}` : `L${tx} ${ty}`;
      if (piece === "rook" && sc === tc) {
        // The return trip is parallel to the pawn's trail, in the same file.
        const offset = sc === 8 ? -13 : 13;
        board += stroke(`M${sx + offset} ${sy + 5}V${ty - 14}m-4 -5l4 5 4 -5`, "correct");
      } else board += stroke(`M${sx} ${sy}${d}`, "correct", !final);
      if (piece === "queen")
        board +=
          `<circle cx="${tx}" cy="${sy}" r="11" ${state("correct")}/>` +
          mark(tx, sy + 5, moves + 1, "correct", 14);
      if (final)
        board +=
          `<circle cx="${sx}" cy="${sy}" r="11" ${state("visited")}/>` +
          mark(sx, sy + 5, moves, "visited", 14);
    }
    const targetTone = final ? "best" : hit === false ? "invalid" : hit || atGoal ? "correct" : "best";
    board += `<g data-target="${tr},${tc}" ${state(targetTone)}><circle cx="${tx}" cy="${ty}" r="17" style="stroke-width:3"/></g>`;
    if (!final && !atGoal) board += mark(tx, ty + 7, hit === false ? "×" : hit ? "✓" : "◎", targetTone, 23);
    if (!final && !atGoal)
      board += `<rect x="${sx - 16}" y="${sy - 16}" width="32" height="32" rx="9" ${state("current")}/>`;
    board += icon(piece, final ? tx : sx, final ? ty : sy, final ? "best" : "current");
    board += mark(380, 24, t("Hàng 8", "Row 8"), r === 8 ? "current" : "", 15);
    ["rook", "bishop", "knight", "queen"].forEach((key, i) => {
      const cy = 64 + i * 69;
      const status = options[key];
      const shade = status === false ? "invalid" : status === true ? "correct" : "";
      board += `<g ${state(shade)} opacity="${status == null && promoted ? 0.58 : 1}">
        <rect x="337" y="${cy - 29}" width="86" height="61" rx="10"/>
        ${icon(key, 380, cy - 9, shade)}${mark(380, cy + 24, names[key], shade, 14)}
        ${status != null ? mark(411, cy - 8, status ? "✓" : "×", shade, 17) : ""}</g>`;
    });
    let caption;
    const count = (n) => t(n + " nước", n + (n === 1 ? " move" : " moves"));
    if (predict)
      caption = row(chip(names.pawn + ` [${sr}, ${sc}]`, "current"), "→", chip(`◎ [${tr}, ${tc}]`, "best"));
    else if (final)
      caption = promoted
        ? row(
            chip(names.pawn + " × " + moves, "visited"),
            "+",
            chip(names[piece] + " × " + (v.answer - moves), "correct"),
            "=",
            chip(count(v.answer), "best"),
          )
        : row(chip(names.pawn, "correct"), "→", chip(count(v.answer), "best"));
    else if (promoted)
      caption = row(
        chip(`↕ ${v.dr}   ↔ ${v.dc}`),
        chip(names[piece] + " · " + count(1) + (hit ? " ✓" : " ×"), tone),
      );
    else if (line === 20 || line === 21)
      caption = row(
        chip(t("Phong cấp", "Promotion") + " +0", "correct"),
        chip("↕ " + v.dr + (line === 21 ? "   ↔ " + v.dc : ""), "current"),
      );
    else
      caption = row(
        chip(count(moves), "visited"),
        chip(
          atGoal
            ? t("Đã đến đích", "Target reached")
            : advance
              ? "↑ " + advance
              : r === 8
                ? t("Phong cấp", "Promote")
                : line === 9
                  ? t("Cùng cột", "Same column")
                  : `[${r}, ${sc}]`,
          tone,
        ),
      );
    return (
      sketch(
        436,
        326,
        board,
        `${names[piece]} [${final ? target : [r, sc]}] → [${target}] · ${count(final ? v.answer : moves)}`,
      ) + caption
    );
  }

  function extremumRatios(v, t, predict) {
    const { nums, active, left, right, mn, mx, line, ratio, cards, done, count, final } = v;
    const max = Math.max(...nums);
    const format = (value, places = 5) => String(Number(value.toFixed(places)));
    const relation = (value) => (Math.abs(value - Number(format(value))) < 1e-10 ? "=" : "≈");
    const label = t("Mảng con", "Subarray");
    const selected = (i) => active && i >= left && i <= right;
    const firstMin = nums.findIndex((n, i) => selected(i) && n === mn);
    const firstMax = nums.findIndex((n, i) => selected(i) && n === mx);
    // Both endpoints and both extrema stay visible even when the array is long.
    const positions = new Set(
      [0, nums.length - 1, left, right, firstMin, firstMax].filter((i) => i != null && i >= 0),
    );
    for (let d = 0; positions.size < Math.min(8, nums.length); d++) {
      const i = (right ?? 0) + d;
      if (i < nums.length) positions.add(i);
      const j = (right ?? 0) - d;
      if (j >= 0 && positions.size < 8) positions.add(j);
    }
    const visible = [...positions].sort((a, b) => a - b);
    const unit = Math.min(96, 416 / visible.length);
    const x = (i) => 212 + (visible.indexOf(i) - (visible.length - 1) / 2) * unit;
    const width = Math.min(58, unit - 19);
    let bars = "";
    visible.forEach((i, k) => {
      const pos = x(i);
      const high = i === firstMax,
        low = i === firstMin;
      const kind = high && low ? "min=max" : high ? "max" : low ? "min" : "";
      const tone = !selected(i)
        ? ""
        : (line === 10 && low) || (line === 11 && high)
          ? "current"
          : high
            ? "correct"
            : low
              ? "visited"
              : "current";
      const h = Math.max(5, (80 * nums[i]) / max);
      const y = 121 - h;
      const size = unit < 60 ? 14 : 17;
      bars += `<g data-index="${i}" opacity="${active && !selected(i) ? 0.42 : 1}">
        <rect x="${pos - width / 2}" y="${y}" width="${width}" height="${h}" rx="${Math.min(h / 2, 6)}" ${state(tone)}/>
        ${mark(pos, y - 7, nums[i], tone, size + 3)}
        ${kind ? mark(pos, y - 27, kind, tone, kind === "min=max" && unit < 70 ? 11 : 14) : ""}
        ${mark(pos, 141, i, selected(i) ? "current" : "", 13)}</g>`;
      if (k && i > visible[k - 1] + 1) bars += mark(pos - unit / 2, 115, "…", "", 13);
    });
    if (active) {
      const a = x(left) - width / 2,
        b = x(right) + width / 2;
      bars += stroke(`M${a} 145v6H${b}v-6`, "current");
      bars +=
        left === right
          ? mark(x(left), 169, "L = R", "current", 14)
          : mark(x(left), 169, "L", "current", 14) + mark(x(right), 169, "R", "current", 14);
    }
    const chart = sketch(
      424,
      174,
      bars,
      active ? `${label} [${left}…${right}] · ${nums.slice(left, right + 1).join(", ")}` : nums.join(", "),
    );
    const recap = final && count <= 6 ? cards.map((c) => format(c.ratio)).join(" + ") : "";
    const equation = recap
      ? row(recap, cards.some((c) => relation(c.ratio) === "≈") ? "≈" : "=", chip(format(v.sum), "best"))
      : active
        ? row(
            chip(mx ?? "max", mx == null ? "" : "correct"),
            "÷",
            chip(mn ?? "min", mn == null ? "" : "visited"),
            ratio == null ? "=" : relation(ratio),
            chip(ratio == null ? "?" : format(ratio), "current"),
          )
        : row(chip("max", "correct"), "÷", chip("min", "visited"), "→", chip(predict ? "Σ ?" : "Σ"));
    // Each thumbnail keeps the same x coordinates as its neighbours.
    const tiles = cards.map(({ at, left: l, right: r, ratio: value }, k) => {
      const cols = Math.min(3, cards.length - 3 * Math.floor(k / 3));
      const cx = 212 + 140 * ((k % 3) - (cols - 1) / 2),
        cy = 28 + 58 * Math.floor(k / 3);
      const current = active && at === v.index;
      const tone = current ? "current" : value != null ? "visited" : "";
      let cell = `<rect x="${cx - 66}" y="${cy - 24}" width="132" height="48" rx="10" ${state(tone)}/>`;
      if (nums.length <= 8) {
        const w = Math.min(15, 60 / nums.length);
        nums.forEach((num, i) => {
          const px = cx - 32 + (i - (nums.length - 1) / 2) * w;
          const h = Math.max(3, (30 * num) / max);
          cell += `<rect x="${px - w * 0.35}" y="${cy + 15 - h}" width="${w * 0.7}" height="${h}" rx="1.5" ${state(tone)} style="stroke:none;fill:var(--state-ink,var(--ls-text))" opacity="${i >= l && i <= r ? 1 : 0.15}"/>`;
        });
      } else cell += mark(cx - 33, cy + 5, `${l}…${r}`, tone, 14);
      const val = value ?? (current ? ratio : null);
      const text =
        val == null ? "?" : (Math.abs(val - Number(format(val, 3))) < 1e-10 ? "" : "≈") + format(val, 3);
      return `<g data-range="${l}-${r}">${cell}${mark(cx + 30, cy + 6, text, tone, Math.min(19, 88 / text.length))}</g>`;
    });
    const gallery = sketch(
      424,
      cards.length > 3 ? 114 : 56,
      tiles.join(""),
      cards.map((c) => `[${c.left}…${c.right}] → ${c.ratio ?? "?"}`).join(", "),
    );
    const progress = chip(`${done} / ${count} ${t("đoạn", "ranges")}`, final ? "correct" : "");
    const addSign = line === 13 && [v.before, ratio, v.sum].some((x) => relation(x) === "≈") ? "≈" : "=";
    const footer =
      predict || recap
        ? row(progress)
        : row(
            progress,
            line === 13 ? `${format(v.before)} + ${format(ratio)} ${addSign}` : "Σ",
            chip(format(v.sum), "best"),
          );
    return chart + equation + gallery + footer;
  }

  function equalEndpoints(v, t, predict) {
    const example = predict ? v.preview : null;
    const { cells, left, right, older } = example ?? v;
    const { line, ans, complete, recent } = v;
    const wide = cells.some((c) => c.x >= 100000);
    const unit = Math.min(wide ? 104 : 76, 396 / cells.length);
    const pos = (i) => 214 + (cells.findIndex((c) => c.i === i) - (cells.length - 1) / 2) * unit;
    const current = right != null;
    const matched = left != null;
    const cy = current ? 84 : 31;
    const width = Math.min(unit - 15, wide ? 92 : 60);
    let body = "";
    for (let j = 0; j < cells.length; j++) {
      const { i, x } = cells[j],
        px = pos(i);
      const tone =
        i === older
          ? "invalid"
          : i === left
            ? "correct"
            : i === right
              ? matched
                ? "correct"
                : line === 11
                  ? "visited"
                  : "current"
              : complete || (!predict && i < right)
                ? "visited"
                : "";
      if (j && cells[j - 1].i + 1 < i) body += mark(px - unit / 2, cy + 3, "…", "", 12);
      body +=
        `<g data-index="${i}">` +
        tile(px, cy, x, tone, i === right, width) +
        mark(px, cy + 41, i, i === right && !predict ? "current" : "", 14) +
        "</g>";
    }
    if (cells[0].i > 0) body += mark(8, cy + 4, "…", "", 12);
    if (cells.at(-1).i < v.n - 1) body += mark(420, cy + 4, "…", "", 12);
    if (matched) {
      const a = pos(left),
        b = pos(right);
      body +=
        `<g data-pair="${left}-${right}">` +
        stroke(`M${a} 60V50Q${a} 33 ${a + 17} 33H${b - 17}Q${b} 33 ${b} 50V60`, "correct") +
        mark((a + b) / 2, 22, t("✓ 2 lần", "✓ twice"), "correct", 17) +
        "</g>";
      if (older != null) {
        const c = pos(older);
        body +=
          `<g data-rejected="${older}-${right}">` +
          stroke(`M${c} 132V140Q${c} 154 ${c + 14} 154H${b - 14}Q${b} 154 ${b} 140V132`, "invalid", true) +
          mark((c + b) / 2, 179, t("× 3 lần", "× 3 times"), "invalid", 17) +
          "</g>";
      }
    } else if (current) {
      const px = pos(right);
      body +=
        mark(Math.max(51, Math.min(377, px)), 20, `right = ${right}`, "current", right > 99 ? 11 : 13) +
        stroke(`M${px} 29v25m-6 -6l6 6 6 -6`, "current");
    }
    const desc = matched ? `[${left}…${right}] ✓` + (older == null ? "" : ` [${older}…${right}] ×`) : "";
    const chart = sketch(
      428,
      !current ? 80 : older != null ? 187 : 133,
      body,
      cells.map((c) => c.x).join(", ") + " " + desc,
    );
    if (predict)
      return (
        chart +
        row(
          chip(t("Hai đầu bằng nhau", "Equal ends"), "correct"),
          chip(t("Không lặp ở giữa", "No copy inside")),
        )
      );
    const saved = line === 11;
    const lookup = !v.known ? "?" : (left ?? "∅");
    const status = complete
      ? row(chip("ans = " + ans, "best"))
      : row(
          v.active ? chip(`last[${v.value}]`, "visited") : "last",
          "=",
          v.active ? chip(lookup, matched ? "correct" : "") : chip("{}"),
          saved ? "→" + chip(right, "visited") : "",
          line === 9 ? chip(`${ans - 1} + 1 = ${ans}`, "best") : chip("ans = " + ans, "best"),
        );
    if (!recent.length)
      return chart + status + (complete ? row(chip(t("Không có cặp trùng", "No equal pair"))) : "");
    // Align small copies with the original array to show overlapping intervals.
    const all = cells.length === v.n;
    const strips = recent.map(({ left: l, right: r, x }, k) => {
      const y = 22 + k * 44;
      const tone = complete || k === recent.length - 1 ? "correct" : "visited";
      let strip = `<g data-accepted="${l}-${r}">`;
      if (all) {
        strip += stroke(`M${pos(l)} ${y}H${pos(r)}`, tone);
        for (const cell of cells) {
          const i = cell.i,
            endpoint = i === l || i === r;
          const w = Math.min(unit - 12, Math.max(32, String(cell.x).length * 9 + 10));
          const shade = endpoint ? tone : "";
          const px = pos(i);
          strip += `<g opacity="${i < l || i > r ? 0.22 : 1}" ${state(shade)}>
            <rect x="${px - w / 2}" y="${y - 16}" width="${w}" height="32" rx="9"/>
            ${mark(px, y + 5, cell.x, shade, Math.min(16, ((w - 4) * 1.45) / String(cell.x).length))}</g>`;
        }
      } else {
        strip += stroke(`M135 ${y}H340`, tone) + mark(58, y + 5, `[${l}…${r}]`, tone, 14);
        for (const px of [169, 340]) {
          strip +=
            `<rect x="${px - 55}" y="${y - 16}" width="110" height="32" rx="9" ${state(tone)}/>` +
            mark(px, y + 5, x, tone, 15);
        }
      }
      return strip + "</g>";
    });
    return (
      chart +
      status +
      (ans > recent.length ? row("… " + (ans - recent.length)) : "") +
      sketch(428, recent.length * 44, strips.join(""), recent.map((p) => `[${p.left}…${p.right}]`).join(", "))
    );
  }

  function switchingGrid(v, t, predict) {
    const { columns, turn, current, prev, final, line } = v;
    const saved = v.id === 4152 ? line === 42 || line === 44 : line === 17 || line === 24;
    const first = columns[0].i;
    const unit = Math.min(99, 394 / columns.length);
    const x = (i) => 244 + (i - first - (columns.length - 1) / 2) * unit;
    const y = (s) => 59 + s * 62;
    const width = Math.min(59, unit - 28);
    const chosen = final ? "best" : saved ? "correct" : "visited";
    const short = (num, cap = 16) => Math.min(cap, 108 / String(num).length);
    let grid = mark(25, 19, first ? "…" : "i", "", 14);
    if (columns.at(-1).i < v.n - 1) grid += mark(447, 19, "…");
    for (let s = 0; s < 3; s++) {
      grid += mark(25, y(s) + 6, "S" + s, s === current ? "current" : "", 17);
      grid += `<path d="M49 ${y(s)}H435" class="ls-edge" opacity=".35" stroke-dasharray="3 5"/>`;
    }
    // Draw links before nodes so a diagonal never obscures the point labels.
    columns.forEach((c, j) => {
      const p = columns[j - 1];
      if (c.s == null || p?.s == null) return;
      const middle = (x(c.i) + x(p.i)) / 2;
      const tone = prev != null && turn === c.i ? "current" : chosen;
      grid +=
        `<g data-move="${p.s}-${c.s}">` +
        stroke(`M${x(p.i)} ${y(p.s)} H${middle - 12} L${middle + 12} ${y(c.s)} H${x(c.i)}`, tone) +
        "</g>";
    });
    for (const c of columns) {
      const isTurn = turn === c.i;
      grid += mark(x(c.i), 19, c.i, isTurn && !final ? "current" : "", 15);
      for (let s = 0; s < 3; s++) {
        const pick = c.s === s;
        const focus = isTurn && s === current && !saved;
        const tone = focus ? "current" : pick ? chosen : v.rules && c.i === 0 ? "visited" : "";
        const faded = (c.s != null && !pick) || (!predict && c.i > turn);
        grid +=
          `<g data-cell="${c.i}-${s}" opacity="${faded ? 0.42 : 1}">` +
          tile(x(c.i), y(s), c.points[s], tone, focus, width) +
          "</g>";
      }
    }
    const label = t("Điểm từng lượt", "Points per turn");
    if (predict) {
      const { cost, decay } = v.rules;
      let matrix = mark(56, 17, t("Phí", "Cost"), "", 15);
      for (let s = 0; s < 3; s++) {
        const cx = (target) => 137 + 114 * target;
        matrix += mark(cx(s), 17, "→ S" + s, "", 14) + mark(56, 46 + s * 32, "S" + s, "", 14);
        for (let dest = 0; dest < 3; dest++) {
          const text = dest === s ? decay[s] + " × k" : cost[s][dest];
          const tone = dest === s ? "current" : "";
          matrix +=
            `<rect x="${cx(dest) - 54}" y="${26 + 32 * s}" width="108" height="27" rx="7" ${state(tone)}/>` +
            mark(cx(dest), 45 + 32 * s, text, tone, Math.min(15, 140 / String(text).length));
        }
      }
      return (
        sketch(454, 210, grid, label) +
        sketch(454, 124, matrix, t("Phí từ hàng sang cột", "Cost from row to column")) +
        row(
          chip(t("Lượt 0 miễn phí", "Turn 0 is free"), "visited"),
          chip(t("k = số lượt liên tiếp trước đó", "k = prior streak"), "current"),
        )
      );
    }
    grid += mark(25, 242, t("Phí", "Cost"), "invalid", 14) + mark(25, 277, "Σ", "best", 19);
    for (const c of columns) {
      const paid = c.fee != null && c.fee > 0;
      const fee = c.fee == null ? "·" : paid ? "−" + c.fee : "0";
      grid += mark(x(c.i), 242, fee, paid ? "invalid" : "", short(fee));
      const total = c.total ?? "·";
      const tone = c.total == null ? "" : c.i === turn ? (prev == null ? "best" : "current") : "visited";
      if (c.total != null)
        grid += `<rect x="${x(c.i) - unit / 2 + 4}" y="254" width="${unit - 8}" height="34" rx="10" ${state(tone)}/>`;
      grid += mark(x(c.i), 277, total, tone, short(total, 19));
    }
    return sketch(
      454,
      294,
      grid,
      label + " · " + columns.map((c) => (c.s == null ? "?" : `S${c.s} (${c.total ?? "?"})`)).join(" → "),
    );
  }

  function switchingScore(v, t, predict) {
    const chart = switchingGrid(v, t, predict);
    if (predict) return chart;
    const { columns, turn, current, prev, staying, final, line } = v;
    const at = columns.find((c) => c.i === turn);
    if (final) return chart + row(chip(t("Tối đa", "Maximum") + " = " + v.answer, "best"));
    if (line === 24)
      return (
        chart +
        row(
          ...v.layerScores.map((value, s) =>
            chip(`S${s} = ${value}`, value === at.total ? "best" : "visited"),
          ),
        )
      );
    if (prev != null) {
      const action = staying
        ? t("Ở lại", "Stay") + ` S${current} · k = ${v.k}`
        : t("Đổi", "Switch") + ` S${prev} → S${current}`;
      const gain = at.points[current];
      const cost = v.fee == null ? "?" : staying ? `${v.decay} × ${v.k}` : v.fee;
      return (
        chart +
        row(chip(action, "current"), line === 16 ? chip("switch = " + v.switchBest, "correct") : "") +
        row(
          chip(v.prior, "visited"),
          gain < 0 ? "−" : "+",
          chip(Math.abs(gain), gain < 0 ? "invalid" : "correct"),
          "−",
          chip(cost, "invalid"),
          "=",
          chip(v.score ?? "?", v.score == null ? "" : "current"),
        )
      );
    }
    if (v.same)
      return (
        chart +
        row(chip(`S${current} → S${current}`), chip(t("Xét khi ở lại", "Check in stay loop"), "current"))
      );
    if (line === 17)
      return chart + row(chip(t("Đổi tốt nhất", "Best switch"), "correct"), chip(v.switchBest, "best"));
    if (v.rules)
      return (
        chart +
        row(
          chip(t("Lượt 0 miễn phí", "Turn 0 is free"), "visited"),
          strip(at.points, () => "visited"),
        )
      );
    return (
      chart +
      row(
        chip("i = " + turn),
        current == null ? "" : chip("S" + current, "current"),
        current != null && line >= 8 ? chip("gain = " + at.points[current], "correct") : "",
      )
    );
  }

  function hullCrossings(v, t) {
    const [a, b, c] = v.lines;
    const meet = ([j, u], [k, w]) => (u - w) / (k - j);
    const left = meet(a, b),
      right = meet(b, c);
    const pad = Math.max(1, Math.abs(left - right) * 0.45);
    const low = Math.min(left, right) - pad,
      high = Math.max(left, right) + pad;
    const evaluate = ([j, u], x) => j * x + u;
    const values = v.lines.flatMap((pair) => [evaluate(pair, low), evaluate(pair, high)]);
    const min = Math.min(...values),
      max = Math.max(...values);
    const x = (value) => 28 + (272 * (value - low)) / (high - low);
    const y = (value) => 100 - (88 * (value - min)) / (max - min);
    const keep = left < right;
    const tones = ["visited", v.line < 26 ? "current" : keep ? "correct" : "invalid", "best"];
    let plot = stroke("M28 10V110H308") + mark(319, 114, "x");
    v.lines.forEach((pair, index) => {
      const tone = tones[index];
      const path = `M28 ${y(evaluate(pair, low))}L300 ${y(evaluate(pair, high))}`;
      plot += stroke(path, tone, index === 1 && v.line === 28);
      const py = 21 + index * 34;
      plot += stroke(`M335 ${py}h24`, tone) + mark(398, py + 5, `j = ${pair[0]}`, tone, 14);
    });
    for (const px of [left, right]) {
      const py = y(evaluate(b, px));
      plot += `<circle cx="${x(px)}" cy="${py}" r="4.5" ${state(tones[1])}/>`;
    }
    return (
      sketch(454, 121, plot, t("Giao điểm của ba đường điểm theo x", "Intersections of three score lines")) +
      (v.line < 26 ? "" : row(chip((keep ? t("Giữ", "Keep") : t("Bỏ", "Drop")) + ` j = ${b[0]}`, tones[1])))
    );
  }

  function switchingHull(v, t, predict) {
    const { line, current, turn, choices, layerScores, start } = v;
    const scores = (values) =>
      row(
        ...values.map((score, s) =>
          chip(`S${s} = ${score}`, score === Math.max(...values) ? "best" : "visited"),
        ),
      );
    if (v.skipped) return scores(layerScores) + row(chip(t("Tối đa", "Maximum") + " = " + v.answer, "best"));
    const chart = switchingGrid(v, t, predict);
    if (predict) return chart;
    if (layerScores) {
      return (
        chart +
        scores(layerScores) +
        (v.final ? row(chip(t("Tối đa", "Maximum") + " = " + v.answer, "best")) : "")
      );
    }
    if (current == null) return chart + row(chip("i = " + turn));
    const at = v.columns.find((c) => c.i === turn);
    if (start == null) {
      return (
        chart +
        row(
          chip("S" + current, "current"),
          chip("d = " + v.rate),
          v.queue.length ? chip(`j → [${v.queue.join(", ")}]`, "visited") : "",
        )
      );
    }
    const stay = start < turn;
    const move = stay
      ? t("Ở lại", "Stay") + ` S${current}`
      : t("Đổi", "Switch") + ` S${v.prev} → S${current}`;
    const fee = stay ? `${v.rate} × ${turn - start}` : at.fee;
    const prior = v.columns.find((c) => c.i === turn - 1).total;
    const gain = at.points[current];
    const calc = row(
      chip(move, "current"),
      chip(prior, "visited"),
      gain < 0 ? "−" : "+",
      chip(Math.abs(gain), gain < 0 ? "invalid" : "correct"),
      "−",
      chip(fee, "invalid"),
      "=",
      chip(at.total, line === 42 ? "best" : "current"),
    );
    if (v.lines) return chart + calc + hullCrossings(v, t);
    if (!choices.length) return chart + calc;

    // Each row is a potential start j of the final run. A common zero
    // makes positive and negative scores comparable, including all ties.
    const active = choices.findIndex((c) => c.active);
    const from = Math.max(0, Math.min(active - 2, choices.length - 5));
    const visible = choices.slice(from, from + 5);
    const max = Math.max(0, ...choices.map((c) => c.score)),
      min = Math.min(0, ...choices.map((c) => c.score));
    const px = (score) => 143 + (202 * (score - min)) / Math.max(1, max - min);
    const zero = px(0);
    const height = visible.length * 32 + 9;
    let bars = `<path class="ls-edge" d="M${zero} 2V${height - 2}"/>`;
    visible.forEach(({ j, score, active, discarded }, idx) => {
      const cy = 20 + idx * 32;
      const tone = discarded ? "invalid" : active ? (line >= 39 ? "best" : "current") : "visited";
      const label = j === turn ? t("Đổi", "Switch") : t("Ở lại", "Stay");
      bars += `<g data-start="${j}" ${state(tone)} opacity="${discarded && !active ? 0.62 : 1}">
        ${mark(13, cy + 5, discarded ? "×" : active ? (line >= 39 ? "✓" : "›") : "", tone, 19)}
        ${mark(49, cy + 5, label, tone, 14)}
        ${mark(105, cy + 5, `j = ${j}`, tone, 14)}
        <rect x="${Math.min(zero, px(score))}" y="${cy - 9}" width="${Math.max(2, Math.abs(zero - px(score)))}" height="18" rx="5"/>
        ${mark(400, cy + 5, score, tone, Math.min(17, 132 / String(score).length))}</g>`;
    });
    const plot = sketch(454, height, bars, t("Điểm theo lượt bắt đầu j", "Score by starting turn j"));
    let detail = "";
    if (line === 20 || line === 21)
      detail = row(chip(`j = ${turn}`, "current"), chip(`intercept = ${v.intercept}`, "visited"));
    if (line >= 31 && line <= 39)
      detail = row(chip(`x = ${v.rate} × ${turn} = ${v.x}`), chip(`q → [${v.queue.join(", ")}]`, "visited"));
    if (line === 41)
      detail = row(
        chip(
          `${v.base} + ${start} × ${v.x} ${v.value < 0 ? "−" : "+"} ${Math.abs(v.value)} = ${at.total}`,
          "correct",
        ),
      );
    return chart + calc + plot + detail;
  }

  function mergedRatios(v, t, predict) {
    const { columns, cells, lo, hi, mid, left, r, group, line, final, n } = v;
    const fmt = (value, places = 5) => String(Number(value.toFixed(places)));
    const eq = (value) => (Math.abs(value - Number(fmt(value))) > 1e-9 ? "≈" : "=");
    const ids = columns.map((c) => c.i);
    const count = ids.length;
    const unit = Math.min(88, 376 / count);
    const x = (i) => 241 + (ids.indexOf(i) - (count - 1) / 2) * unit;
    const peak = Math.max(...columns.map((c) => c.value));
    const barWidth = Math.min(56, unit - 18);
    const indexSize = n > 999 ? 12 : 14;
    const singleton = lo === hi && !final;
    const split = mid != null;
    const prefix = r != null;
    const merging = left != null;
    const first = ids[0],
      last = ids.at(-1);
    let bars = "";
    for (const [j, { i, value }] of columns.entries()) {
      const px = x(i),
        h = Math.max(5, (70 * value) / peak);
      const outside = i < lo || i > hi || (prefix && (i <= mid || i > r)) || (merging && i < left);
      const tone =
        singleton || i === left || i === r ? "current" : split ? (i <= mid ? "visited" : "correct") : "";
      bars += `<g data-index="${i}" opacity="${outside ? 0.3 : 1}">
        <rect x="${px - barWidth / 2}" y="${105 - h}" width="${barWidth}" height="${h}" rx="${Math.min(7, h / 2)}" ${state(tone)}/>
        ${mark(px, 97 - h, value, tone, value >= 1000 ? 14 : 20)}
        ${mark(px, 124, i, tone, indexSize)}</g>`;
      if (j && ids[j - 1] + 1 < i) bars += mark(px - unit / 2, 99, "…", "", 13);
    }
    if (first > 0) bars += mark(x(first) - unit / 2, 99, "…", "", 12);
    if (last < n - 1) bars += mark(x(last) + unit / 2, 99, "…", "", 12);
    if (split) {
      const gap = x(mid) + unit / 2;
      bars += stroke(`M${gap} 9V126`, "current", true);
      const span = (a, b, tone) => stroke(`M${x(a) - barWidth / 2} 130v5H${x(b) + barWidth / 2}v-5`, tone);
      if (!prefix) bars += span(left ?? lo, mid, "visited");
      bars += span(mid + 1, r ?? hi, "correct");
    }
    const chart = sketch(
      436,
      139,
      bars,
      columns.map((c) => c.value).join(", ") + (split ? " · mid = " + mid : ""),
    );
    // Row L and column R intersect at exactly one subarray [L..R].
    const y = (i) => 47 + ids.indexOf(i) * 36;
    let body = mark(31, 19, "L / R", "", 13);
    const currentRow = left ?? (singleton ? lo : null);
    for (const i of ids) {
      body += mark(x(i), 19, i, group.some((g) => g.end === i) ? "current" : "", indexSize);
      body += mark(31, y(i) + 5, i, i === currentRow ? "current" : "", indexSize);
    }
    for (const { i, j, value, hit } of cells) {
      const pending = split && i >= lo && i <= mid && j > mid && j <= hi && value == null;
      const active = hit || (singleton && i === lo && j === hi);
      const tone = active ? "current" : value != null ? (final ? "best" : "visited") : "";
      const term = hit && line >= 37 ? group.find((g) => g.end === j) : null;
      const amount = value ?? (term ? term.mx / term.mn : null);
      const text =
        amount == null
          ? predict
            ? "?"
            : "·"
          : (Math.abs(amount - Number(fmt(amount, 3))) > 1e-9 ? "≈" : "") + fmt(amount, 3);
      const w = unit - 8;
      const size = Math.min(17, ((w - 5) * 1.5) / text.length);
      body += `<g data-interval="${i}-${j}" ${state(tone)}>
        <rect x="${x(j) - w / 2}" y="${y(i) - 15}" width="${w}" height="30" rx="8" ${pending && !active ? 'stroke-dasharray="4 4"' : ""}/>
        ${mark(x(j), y(i) + 5, text, tone, size)}</g>`;
    }
    const table = sketch(
      436,
      30 + count * 36,
      body,
      t("Tỉ số từ hàng L tới cột R", "Ratios from row L to column R"),
    );
    const progress = chip(`${v.done} / ${v.count} ${t("đoạn", "ranges")}`, final ? "correct" : "");
    let detail = "";
    if (predict)
      detail = row(
        chip("L → R"),
        chip("max", "correct"),
        "÷",
        chip("min", "visited"),
        "=",
        chip("?", "current"),
      );
    else if (final) detail = row(chip("Σ " + eq(v.total) + " " + fmt(v.total), "best"));
    else if (singleton)
      detail = row(
        chip(columns.find((c) => c.i === lo).value, "current"),
        "÷",
        chip(columns.find((c) => c.i === lo).value, "current"),
        "=",
        chip(1, "correct"),
      );
    else if (prefix)
      detail = row(
        chip(`R = ${r}`, "current"),
        chip("max = " + v.mx, "correct"),
        chip("min = " + v.mn, "visited"),
      );
    else if (merging) {
      if (line >= 37 && group.length && group.length <= 3) {
        const terms = group
          .map(
            ({ mx, mn, end }) =>
              chip(mx, end - mid <= v.a ? "visited" : "correct") +
              " ÷ " +
              chip(mn, end - mid <= v.b ? "visited" : "correct"),
          )
          .join(" + ");
        const amount = group.reduce((sum, g) => sum + g.mx / g.mn, 0);
        detail = row(chip("L = " + left, "current"), terms, eq(amount), chip(fmt(amount), "correct"));
      } else if (line >= 30 && line <= 36) {
        const tracks = [v.a, v.b].map((limit, j) => {
          const rowY = 18 + 37 * j;
          let track = mark(70, rowY + 5, (j ? "min · b = " : "max · a = ") + limit, "", 14);
          for (const i of ids.filter((i) => i > mid && i <= hi)) {
            const tone = i - mid <= limit ? "visited" : "correct";
            const px = x(i);
            track +=
              `<rect x="${px - unit / 2 + 4}" y="${rowY - 14}" width="${unit - 8}" height="28" rx="8" ${state(tone)}/>` +
              mark(px, rowY + 5, i - mid <= limit ? t("trái", "left") : t("phải", "right"), tone, 13);
          }
          return track;
        });
        detail = sketch(436, 74, tracks.join(""), t("Nửa cung cấp max và min", "Source of each extremum"));
      } else {
        detail = row(
          chip("L = " + left, "current"),
          chip("a = " + v.a, "visited"),
          chip("b = " + v.b, "correct"),
          v.part != null ? chip("part = " + fmt(v.part), "current") : "",
        );
      }
    } else if (split)
      detail = row(
        chip(`[${lo}…${mid}]`, "visited"),
        "+",
        chip(`[${mid + 1}…${hi}]`, "correct"),
        "+",
        chip(t("Qua giữa", "Crossing"), "current"),
      );
    const footer =
      final || predict
        ? row(progress)
        : row(
            progress,
            line === 43
              ? fmt(v.total - v.part) +
                  " + " +
                  fmt(v.part) +
                  " " +
                  (eq(v.part) === "≈" || eq(v.total - v.part) === "≈" ? "≈" : "=")
              : "",
            v.total == null || singleton
              ? ""
              : chip((line === 43 ? "" : "Σ " + eq(v.total) + " ") + fmt(v.total), "best"),
          );
    return chart + detail + table + footer;
  }

  function characterScore(v, t, predict) {
    const { word, index, ch, line, score, rules, points, rejected, complete } = v;
    const start = Math.max(0, Math.min((index ?? (complete ? word.length : 0)) - 3, word.length - 8));
    const visible = word.slice(start, start + 8);
    const unit = Math.min(70, 394 / visible.length);
    const x = (i) => 214 + (i - start - (visible.length - 1) / 2) * unit;
    const target = rules.findIndex((rule) => rule.letter === ch);
    const tone = rejected ? "invalid" : line === 11 ? "correct" : "current";
    const pointTone = (i) => (points[i] == null ? "" : points[i] ? "correct" : "invalid");
    let body = "";
    for (let i = start; i < start + visible.length; i++) {
      const active = i === index;
      const color = active ? tone : pointTone(i);
      body +=
        `<g data-letter-index="${i}">` +
        mark(x(i), 16, i, active ? "current" : "", 14) +
        tile(x(i), 48, word[i], color, active, Math.min(unit - 10, 52)) +
        mark(
          x(i),
          94,
          points[i] != null ? "+" + points[i] : active && rejected ? "+0" : active ? "?" : "·",
          color,
          18,
        ) +
        "</g>";
    }
    if (start) body += mark(9, 53, "…");
    if (start + visible.length < word.length) body += mark(419, 53, "…");
    const compact = rules.length > 4;
    const cols = compact ? Math.min(6, rules.length) : rules.length;
    const cardUnit = Math.min(138, 420 / cols);
    const cx = (j) => 214 + ((j % cols) - (cols - 1) / 2) * cardUnit;
    if (index != null && target !== -1 && !compact) {
      const a = x(index),
        b = cx(target);
      body += stroke(`M${a} 104C${a} 128 ${b} 115 ${b} 141`, tone, rejected);
      body += stroke(rejected ? `M${b - 5} 136l10 10m-10 0l10 -10` : `M${b - 6} 135l6 6 6 -6`, tone);
    } else if (rejected && target < 0) {
      body += mark(214, 124, `${ch} ∉ chars`, "invalid", 17);
    } else if (complete) {
      body += mark(214, 123, t("Điểm từng chữ", "Points per letter"), "correct", 15);
    } else if (compact) {
      body += mark(214, 123, t("Lượt còn lại", "Slots left"), "visited", 15);
    }
    rules.forEach(({ letter, limit, remaining }, j) => {
      const used = limit - remaining;
      const px = cx(j);
      const active = j === target;
      const shade = active ? tone : complete && used ? "correct" : "visited";
      const width = cardUnit - 9;
      const top = compact ? 134 + Math.floor(j / cols) * 51 : 153;
      body += `<g data-rule="${letter}" data-remaining="${remaining}" ${state(shade)}>
       <rect x="${px - width / 2}" y="${top}" width="${width}" height="${compact ? 46 : 104}" rx="11" style="stroke-width:${active ? 3 : 1.5}"/>`;
      body += mark(px, top + (compact ? 17 : 27), letter, shade, compact ? 16 : 22);
      if (!compact && limit <= 4) {
        const step = Math.min(26, (width - 12) / limit);
        for (let k = 0; k < limit; k++) {
          const ox = px + (k - (limit - 1) / 2) * step;
          const taken = k < used;
          const slot = taken ? "correct" : "visited";
          body += `<circle cx="${ox}" cy="${top + 54}" r="${Math.min(11, step / 2 - 1)}" ${state(slot)} ${taken ? "" : 'stroke-dasharray="3 3"'}/>`;
          if (taken) body += mark(ox, top + 59, "✓", slot, 14);
        }
      } else if (!compact) {
        const w = width - 24;
        body += `<rect x="${px - w / 2}" y="${top + 48}" width="${w}" height="12" rx="6" ${state("visited")}/>`;
        if (used)
          body += `<rect x="${px - w / 2}" y="${top + 48}" width="${(w * used) / limit}" height="12" rx="6" ${state("correct")} style="fill:var(--state-line);stroke:none"/>`;
      }
      const slots = complete
        ? "+" + used
        : compact
          ? String(remaining)
          : t("Còn " + remaining, remaining + " left");
      body += mark(px, top + (compact ? 37 : 89), slots, shade, compact ? 14 : 16) + "</g>";
    });
    const height = compact ? 134 + 51 * Math.ceil(rules.length / cols) : 262;
    const label =
      visible + " · " + rules.map((rule) => rule.letter + " " + rule.remaining + "/" + rule.limit).join(", ");
    const chart = sketch(428, height, body, label);
    if (predict)
      return (
        chart +
        row(
          chip(t("Còn lượt", "Slot available"), "visited"),
          "→",
          chip("+1", "correct"),
          chip(t("Hết lượt", "No slots left")),
          "→",
          chip("+0", "invalid"),
        )
      );
    if (complete) {
      const breakdown =
        rules.length <= 4 ? rules.map((rule) => rule.limit - rule.remaining).join(" + ") + " = " : "";
      return (
        chart + row(breakdown, chip(t(score + " điểm", score + (score === 1 ? " point" : " points")), "best"))
      );
    }
    const total = chip("score = " + score, "best");
    if (rejected)
      return (
        chart +
        row(
          chip(target < 0 ? t("Ngoài danh sách", "Not listed") : t("Hết lượt", "No slots left"), "invalid"),
          chip("+0", "invalid"),
          total,
        )
      );
    if (line === 11)
      return chart + row(chip(score - 1, "visited"), "+", chip(1, "correct"), "=", chip(score, "best"));
    if (line === 10)
      return (
        chart +
        row(chip(`${ch} · ${rules[target].remaining + 1} → ${rules[target].remaining}`, "current"), total)
      );
    return chart + row(index == null ? "" : chip(`word[${index}] = ${ch}`, "current"), total);
  }

  function equalRatios(v, t, predict) {
    const { columns, i, n, line, run, total, complete, ready } = v;
    const first = columns[0].j,
      last = columns.at(-1).j;
    const unit = Math.min(102, 372 / columns.length);
    const x = (j) => 240 + (j - first - (columns.length - 1) / 2) * unit;
    const width = Math.min(unit - 16, 72);
    const peak = Math.max(...columns.map((c) => c.value));
    const active = i != null && !complete;
    const start = active && ready ? i - run + 1 : null;
    const compare = active && i > 0 && line >= 7;
    const size = n > 999 ? 12 : 14;
    let bars = "",
      table = mark(31, 19, "L / R", "", 13);
    const y = (j) => 45 + (j - first) * 34;
    const footer = y(last) + 43;
    for (const { j, value, run: length } of columns) {
      const px = x(j);
      const focus = active && j === i;
      const inside = start != null && j >= start && j <= i;
      const color = focus ? "current" : inside ? "correct" : length != null ? "visited" : "";
      const h = Math.max(5, (68 * value) / peak);
      const font = Math.min(20, ((unit - 7) * 1.4) / String(value).length);
      bars += `<g data-index="${j}" opacity="${active && j > i ? 0.4 : 1}">
        <rect x="${px - width / 2}" y="${99 - h}" width="${width}" height="${h}" rx="${Math.min(7, h / 2)}" ${state(color)}/>
        ${mark(px, 91 - h, value, color, font)}
        ${mark(px, 119, j, color, size)}</g>`;
      if (compare && focus)
        bars += mark(px - unit / 2, 75, v.same ? "=" : "≠", v.same ? "correct" : "invalid", 19);
      table +=
        mark(px, 19, j, focus ? "current" : "", size) + mark(31, y(j) + 5, j, inside ? "correct" : "", size);
      for (let l = first; l <= j; l++) {
        const valid = length != null && j - l < length;
        const tone = length == null ? "" : valid ? "correct" : "invalid";
        const text = length == null ? (predict ? "?" : "·") : valid ? 1 : 0;
        table += `<g data-interval="${l}-${j}" ${state(tone)} opacity="${active && j < i ? 0.58 : 1}">
          <rect x="${px - unit / 2 + 5}" y="${y(l) - 14}" width="${unit - 10}" height="28" rx="8"/>
          ${mark(px, y(l) + 6, text, tone, 17)}</g>`;
      }
      if (focus) table += stroke(`M${px - unit / 2 + 6} 24h${unit - 12}`, "current");
      table += mark(
        px,
        footer,
        length ?? "·",
        focus ? "current" : length != null ? "visited" : "",
        length > 9999 ? 12 : 17,
      );
    }
    if (first > 0) bars += mark(x(first) - unit / 2, 98, "…");
    if (last < n - 1) bars += mark(x(last) + unit / 2, 98, "…");
    if (start != null) {
      const a = x(Math.max(first, start)) - width / 2,
        b = x(i) + width / 2;
      bars += stroke(`M${a} 125v6H${b}v-6`, "current", start < first);
    }
    table +=
      stroke(`M${x(first) - unit / 2 + 5} ${footer - 23}H${x(last) + unit / 2 - 5}`) +
      mark(31, footer, "run", "visited", 14);
    const chart = sketch(436, 136, bars, columns.map((c) => c.value).join(", "));
    const matrix = sketch(
      436,
      footer + 8,
      table,
      t(
        "Hàng L, cột R. Số đoạn bằng nhau kết thúc tại R ở hàng cuối.",
        "Row L, column R. Bottom row counts constant subarrays ending at R.",
      ),
    );
    let detail;
    if (predict) {
      const low = Math.min(...columns.map((c) => c.value));
      detail = row(
        chip(`${low} // ${low} = 1`, "correct"),
        low === peak ? "" : chip(`${low} // ${peak} = 0`, "invalid"),
      );
    } else if (complete) {
      detail = row(
        chip(t("Bằng nhau → 1", "All equal → 1"), "correct"),
        chip(t("Khác nhau → 0", "Mixed → 0"), "invalid"),
      );
    } else if (compare) {
      const a = columns[i - first - 1].value,
        b = columns[i - first].value;
      detail = row(
        chip(`${Math.min(a, b)} // ${Math.max(a, b)} = ${v.same ? 1 : 0}`, v.same ? "correct" : "invalid"),
        ready ? chip("run = " + run, "current") : "",
      );
    } else
      detail = row(
        chip(i == null ? "run = 0" : "i = " + i, "current"),
        ready ? chip("run = " + run, "correct") : "",
      );
    const addition =
      complete && first === 0
        ? columns.map((c) => c.run).join(" + ") + " = "
        : line === 11
          ? `${total - run} + ${run} = `
          : "";
    return (
      chart +
      detail +
      matrix +
      (predict
        ? row(chip("Σ = ?", "best"))
        : line === 3
          ? ""
          : row(addition || "total =", chip(total, "best")))
    );
  }

  function goodArrays(v, t, predict) {
    const { columns, base, top, i, value, line, final, terms, ways } = v;
    const first = columns[0].j,
      last = columns.at(-1).j;
    const width = Math.min(148, 416 / columns.length);
    const x = (j) => 218 + (j - first - (columns.length - 1) / 2) * width;
    const y = (k) => 86 + (k - base) * 64;
    const column = columns[i - first];
    const pruning = line === 12 && column.limit > column.cap;
    const inPlay = (c, node) => c.j === i - 1 && value != null && Math.abs(node.v - value) <= 1;
    let edges = "",
      nodes = "";
    for (const [idx, c] of columns.entries()) {
      const px = x(c.j);
      const active = c.j === i && !final && !predict;
      const tone = active ? "current" : final && c.j === last ? "best" : "";
      nodes += mark(px, 14, `nums[${c.j}]`, tone, 13);
      nodes +=
        `<rect x="${px - 40}" y="22" width="80" height="28" rx="8" ${state(tone)}/>` +
        mark(px, 41, c.limit === 1 ? "1" : "1…" + c.limit, tone, 16);
      const prior = columns[idx - 1];
      for (const node of c.nodes) {
        const py = y(node.v);
        const focus = active && value === node.v;
        const source = inPlay(c, node);
        const color = focus
          ? "current"
          : source
            ? "correct"
            : final && c.j === last
              ? "best"
              : node.ways != null
                ? "visited"
                : "";
        if (prior) {
          for (const from of prior.nodes) {
            if (Math.abs(from.v - node.v) > 1) continue;
            const edge = focus ? "correct" : node.ways != null ? "visited" : "";
            edges += `<g data-edge="${c.j}-${from.v}-${node.v}" opacity="${focus ? 1 : predict || final ? 0.65 : edge ? 0.5 : 0.21}">${stroke(`M${x(prior.j)} ${y(from.v)}L${px} ${py}`, edge)}</g>`;
          }
        }
        nodes += `<g data-choice="${c.j}-${node.v}" ${state(color)}>
        <circle cx="${px}" cy="${py}" r="20" style="stroke-width:${focus ? 3.5 : 2}"/>
        ${mark(px, py + 6, node.v, color, node.v >= 100 ? 15 : 19)}</g>`;
        if (node.ways != null) {
          const digits = String(node.ways).length;
          const w = Math.min(94, Math.max(33, 16 + digits * 8));
          const badgeX = px + (digits < 4 ? 19 : 0);
          const badgeY = py + (digits < 4 ? 16 : 23);
          nodes += `<g data-ways="${node.ways}" ${state(color)}>
          <rect x="${badgeX - w / 2}" y="${badgeY - 10}" width="${w}" height="21" rx="8"/>
          ${mark(badgeX, badgeY + 5, "×" + node.ways, color, digits < 4 ? 14 : 12)}</g>`;
        }
      }
      if (c.cap < c.limit && c.cap < top && c.cap >= base - 1) {
        const py = y(c.cap + 1);
        const known = c.j < i || (c.j === i && line >= 12) || final;
        const color = known ? "invalid" : "";
        const extra = c.limit === c.cap + 1 ? String(c.limit) : `${c.cap + 1}…${c.limit}`;
        nodes += `<g data-limit="${c.j}" ${state(color)}><rect x="${px - 42}" y="${py - 16}" width="84" height="32" rx="10" stroke-dasharray="4 4"/>
        ${mark(px, py + 5, (known ? "× " : "") + extra, color, 14)}</g>`;
        if (pruning && active && prior && prior.cap >= base) {
          edges += stroke(`M${x(prior.j)} ${y(prior.cap)}L${px} ${py}`, "invalid", true);
        }
      }
    }
    if (first > 0) nodes += mark(10, 41, "…");
    if (last < v.n - 1) nodes += mark(426, 41, "…");
    if (base > 1 || top < v.peak) nodes += mark(218, y(top) + 48, `${base}–${top} / ${v.peak}`, "", 13);
    const label = columns.map((c) => `nums[${c.j}] = ${c.limit}`).join(", ");
    const graph = sketch(436, y(top) + (base > 1 || top < v.peak ? 57 : 36), edges + nodes, label);
    let status;
    if (predict)
      status = row(
        chip("−1", "correct"),
        chip("0", "correct"),
        chip("+1", "correct"),
        t("mỗi bước", "per step"),
        chip(t("×2 = 2 cách", "×2 = 2 paths"), "visited"),
      );
    else if (final)
      status = row(
        v.last.length <= 4
          ? v.last.join(" + ") + (v.last.reduce((a, b) => a + b, 0) >= 1000000007 ? " (mod 10⁹ + 7) =" : " =")
          : "Σ dp mod (10⁹ + 7) =",
        chip(v.answer, "best"),
      );
    else if (pruning)
      status = row(
        chip(`${v.priorCap} + 1 = ${column.cap}`, "correct"),
        chip(`${column.cap + 1}…${column.limit} ×`, "invalid"),
      );
    else if (terms) {
      const sum = terms.reduce((a, b) => a + b, 0);
      status = row(
        chip("v = " + value, "current"),
        terms.map((count) => chip(count, count ? "correct" : "")).join(" + "),
        line === 17 && sum >= 1000000007 ? "mod (10⁹ + 7) =" : "=",
        chip(ways ?? "?", ways == null ? "" : "best"),
      );
    } else if (value != null)
      status = row(
        chip("v = " + value, "current"),
        "→",
        chip(ways == null ? "?" : t("1 cách", "1 way"), "correct"),
      );
    else
      status = row(
        chip(`i = ${i}`, "current"),
        chip(t("Giá trị", "Value") + " ≤ " + (line === 11 ? column.limit : column.cap), "visited"),
      );
    const paths = v.paths.slice(0, 9).map((p) => chip(p.join(" → "), "correct"));
    if (v.paths.length > 9) paths.push(chip("…"));
    const examples = paths.length ? row(...paths) : "";
    return graph + status + examples;
  }

  function floorRatios(v, t, predict) {
    const { columns, i, n, line, complete, total, target, building, L, R, count, below } = v;
    const first = columns[0].j,
      last = columns.at(-1).j;
    const unit = Math.min(97, 372 / columns.length),
      width = Math.min(unit - 18, 65);
    const x = (j) => 240 + (j - first - (columns.length - 1) / 2) * unit;
    const y = (j) => 46 + (j - first) * 34;
    const peak = Math.max(target ?? 0, ...columns.map((c) => c.value));
    const level = (value) => 106 - (72 * value) / peak;
    const pivot = building ? null : i;
    const minimum = columns.find((c) => c.j === pivot)?.value;
    const size = n > 999 ? 12 : 14;
    const sampleEnd = Math.min(first + 1, last);
    let bars = "",
      table = mark(30, 19, "↓L  R→", "", 13);
    for (const { j, value } of columns) {
      const px = x(j);
      const outside = L != null && (j < L || j > R);
      const color =
        predict && j <= sampleEnd
          ? "visited"
          : j === i
            ? "current"
            : target && value >= target && !outside
              ? "correct"
              : v.stack?.includes(j) || complete
                ? "visited"
                : "";
      const h = Math.max(4, 106 - level(value));
      const font = Math.min(19, ((unit - 7) * 1.4) / String(value).length);
      bars += `<g data-index="${j}" opacity="${outside ? 0.36 : 1}">
        <rect x="${px - width / 2}" y="${106 - h}" width="${width}" height="${h}" rx="${Math.min(6, h / 2)}" ${state(color)}/>
        ${mark(px, 21, value, color, font)}${mark(px, 124, j, color, size)}</g>`;
      table +=
        mark(px, 19, j, j === pivot ? "current" : "", size) +
        mark(30, y(j) + 5, j, j === pivot ? "current" : "", size);
    }
    if (predict) bars += stroke(`M${x(first) - width / 2} 130v5H${x(sampleEnd) + width / 2}v-5`, "visited");
    if (first > 0) bars += mark(x(first) - unit / 2, 103, "…");
    if (last < n - 1) bars += mark(x(last) + unit / 2, 103, "…");
    if (target) {
      const py = level(target);
      bars +=
        stroke(`M57 ${py}H425`, "correct", true) +
        mark(29, py + 5, target, "correct", target >= 10000 ? 12 : 16);
    }
    if (L != null) {
      const bracket = (a, b, py, tone) =>
        stroke(
          `M${x(Math.max(first, a)) - width / 2} ${py}v5H${x(Math.min(last, b)) + width / 2}v-5`,
          tone,
          a < first || b > last,
        );
      bars += bracket(L, R, 130, "current");
      if (target && line < 42) bars += bracket(v.lo, v.hi, 140, "invalid");
    }

    // Only materialize visible ranges. Earlier minima have finished their multiples.
    for (const a of columns) {
      let low = a,
        high = a.value;
      for (const b of columns) {
        if (b.j < a.j) continue;
        if (b.value < low.value) low = b;
        high = Math.max(high, b.value);
        const active = low.j === pivot;
        const done =
          (predict && a.j === first && b.j === sampleEnd) ||
          complete ||
          (pivot != null && low.j < pivot) ||
          (active && line === 31 && !target);
        const hit = active && target && high >= target;
        const ratio = Math.floor(high / low.value);
        let score = total == null ? "?" : 1;
        if (done) score = ratio;
        else if (active && target) score = Math.min(ratio, target / minimum - (line === 42 ? 0 : 1));
        const tone = complete
          ? "best"
          : done
            ? "visited"
            : active
              ? target
                ? hit
                  ? "correct"
                  : "invalid"
                : "current"
              : "";
        table += `<g data-interval="${a.j}-${b.j}" ${state(tone)} opacity="${pivot != null && !active ? 0.52 : 1}">
          <rect x="${x(b.j) - unit / 2 + 5}" y="${y(a.j) - 14}" width="${unit - 10}" height="28" rx="8"/>
          ${mark(x(b.j), y(a.j) + 6, score, tone, score >= 10000 ? 12 : 17)}</g>`;
      }
    }
    let info = "";
    if (predict || total == null) {
      const a = columns[0].value,
        b = columns[1]?.value ?? a;
      info = row(
        chip("max // min"),
        chip(
          `${Math.max(a, b)} // ${Math.min(a, b)} = ${Math.floor(Math.max(a, b) / Math.min(a, b))}`,
          "visited",
        ),
      );
    } else if (complete) info = row(chip(`Σ = ${total}`, "best"));
    else if (building)
      info = row(
        chip(`stack = [${v.stack.join(", ")}]`, "visited"),
        v.boundary ? chip(v.boundary, "correct") : "",
      );
    else if (v.width)
      info = row(
        chip(`width = ${v.width}`, "current"),
        v.maxima ? chip(`max → [${v.maxima.join(", ")}]`, "visited") : "",
      );
    else if (pivot != null) {
      const gain = count - below;
      info = row(
        chip(`min = ${minimum}`, "current"),
        target
          ? chip(`max ≥ ${target / minimum} × ${minimum} = ${target}`, "correct")
          : count != null
            ? chip(`${count} ${t("đoạn", count === 1 ? "range" : "ranges")}`, "visited")
            : "",
        v.step ? chip(`± ${v.step}`) : "",
        target && below == null ? chip(`[${v.lo}, ${v.hi}]`, "invalid") : "",
        below != null ? chip(`${count} − ${below} = +${gain}`, gain ? "correct" : "invalid") : "",
        chip(line === 42 ? `${total - gain} + ${gain} = ${total}` : `Σ = ${total}`, "best"),
      );
    } else info = row(chip(t("Mỗi đoạn +1", "Every range +1"), "visited"), chip(`Σ = ${total}`, "best"));
    return (
      sketch(436, 151, bars, t("Giá trị và mốc cần đạt", "Values and threshold")) +
      info +
      sketch(
        436,
        y(last) + 21,
        table,
        t("Điểm từng đoạn, hàng là đầu trái và cột là đầu phải", "Range scores by start row and end column"),
      ) +
      (columns.length < n ? row(chip(`[${first}…${last}] · n = ${n}`)) : "")
    );
  }

  function levelStairs(v, t, predict) {
    const {
      x,
      start,
      fastRate,
      slowRate,
      budget,
      t: minutes,
      cost,
      paid,
      gained,
      capped,
      blocked,
      spent,
      line,
      final,
    } = v;
    const checking = !predict && (line === 9 || line === 10 || paid || final);
    const stopped = blocked && checking;
    const current = final ? "best" : gained ? "correct" : "current";
    const next = stopped ? "invalid" : checking ? "correct" : "";
    // Stay on the same five steps until the next one would fall off the right edge.
    const first = Math.min(96, Math.max(start, x - 3));
    const cx = (level) => 52 + 85 * (level - first);
    const top = (level) => 181 - 30 * (level - first);
    const minute = t("phút", "min");
    const rate = (level) => (level < 70 ? fastRate : slowRate);
    let stairs = "";
    for (let level = first; level < first + 5; level++) {
      const px = cx(level),
        py = top(level);
      const tone =
        level === x ? current : level < start ? "" : level < x ? "visited" : level === x + 1 ? next : "";
      const visited = level > start && level <= x;
      const label = level === start ? t("Đầu", "Start") : level < start ? "" : `${rate(level - 1)}′`;
      stairs += `<g data-level="${level}" ${state(tone)} opacity="${level < start ? 0.4 : 1}">
        <rect x="${px - 39}" y="${py}" width="78" height="${249 - py}" rx="11"/>
        ${mark(px, py + 29, level, tone, 23)}
        ${mark(px, py + 53, label, tone, 15)}
        ${visited && level < x ? mark(px, 232, "✓", "visited", 18) : ""}
      </g>`;
    }
    const px = cx(x),
      py = top(x) - 27;
    // A small avatar marks the current level. The arc shows the next move.
    stairs += `<g data-player="${x}" ${state(current)}>
      <circle cx="${px}" cy="${py}" r="18"/>
      <path d="M${px - 5} ${py + 17}l5 6 5-6Z" style="fill:var(--state-line)"/>
      ${final ? mark(px, py + 7, "★", "best", 21) : stroke(`M${px - 6} ${py - 5}v3m12 -3v3M${px - 6} ${py + 5}q6 6 12 0`, current)}
    </g>`;
    if (!capped && !gained) {
      const color = stopped ? "invalid" : paid ? "correct" : "current";
      const endX = px + 84,
        endY = py - 20;
      stairs += stroke(`M${px + 22} ${py - 6}Q${px + 48} ${py - 58} ${endX} ${endY}`, color, !paid);
      stairs += stopped
        ? mark(endX, endY + 8, "×", "invalid", 25)
        : stroke(`M${endX - 11} ${endY - 1}l11 1 -1 -11`, color);
    }
    if (first > start) stairs += mark(12, 171, "…");
    const meterTone = stopped ? "invalid" : capped ? "best" : "visited";
    const filled = (286 * minutes) / budget;
    let meter = `<g data-minutes="${minutes}">
      <circle cx="21" cy="290" r="14" ${state(meterTone)}/>
      ${stroke("M21 282v8l6 4", meterTone)}
      ${mark(91, 296, `${minutes} ${minute}`, meterTone, 17)}
      <rect x="142" y="279" width="286" height="22" rx="6"/>
      ${minutes ? `<rect x="142" y="279" width="${filled}" height="22" rx="5" ${state(meterTone)}/>` : ""}
    </g>`;
    if (!capped && !paid && !gained && !stopped && checking) {
      const w = (286 * cost) / budget;
      meter += `<rect x="${142 + filled - w}" y="279" width="${w}" height="22" rx="4" ${state("current")}/>`;
    }
    if (budget <= 24) {
      for (let j = 1; j < budget; j++) {
        const pos = 142 + (286 * j) / budget;
        meter += `<path class="ls-edge" d="M${pos} 280v20" opacity=".75"/>`;
      }
    }
    const rules = row(
      chip(`x < 70  ·  ${fastRate} ${minute}`, !capped && x < 70 ? "current" : ""),
      chip(`x ≥ 70  ·  ${slowRate} ${minute}`, !capped && x >= 70 ? "current" : ""),
    );
    let detail = "";
    if (final)
      detail = row(
        chip(`${start} → ${x}`, "best"),
        capped ? chip(t("Tối đa 100", "Cap 100"), "best") : chip(`${minutes} < ${cost} ${minute}`, "invalid"),
      );
    else if (paid || gained)
      detail = row(
        chip(`${minutes + spent} − ${spent} = ${minutes}`, "visited"),
        chip(`${gained ? x - 1 : x} → ${gained ? x : x + 1}`, gained ? "correct" : "current"),
      );
    else if (capped) detail = row(chip("x = 100", "best"));
    else if (predict) detail = row(chip(`${x} → ?`, "current"), chip("max = 100"));
    else if (checking)
      detail = row(
        chip(`${minutes} ${blocked ? "<" : "≥"} ${cost} ${minute}`, next),
        chip(blocked ? t("Dừng", "Stop") : `${x} → ${x + 1}`, next),
      );
    else if (line === 4) detail = row(chip(`${x} ${x < 70 ? "<" : "≥"} 70`, "current"));
    else if (line === 5 || line === 7) detail = row(chip(`cost = ${cost}`, "current"));
    else detail = row(chip(`${x} < 100`, "correct"));
    return (
      rules +
      sketch(
        444,
        313,
        stairs + meter,
        t(`Cấp ${x}, còn ${minutes} phút`, `Level ${x}, ${minutes} minutes left`),
      ) +
      detail
    );
  }

  function pairingOptions(example, t) {
    const { ch, top, bottom } = example;
    const cost = (reverse) => top.map((a, k) => Math.abs(a - bottom[reverse ? 1 - k : k]));
    const ordered = cost(false),
      crossed = cost(true);
    const sum = (pair) => pair[0] + pair[1];
    let body = "";
    for (const reverse of [false, true]) {
      const mid = reverse ? 335 : 109;
      const tone = !reverse ? "correct" : sum(ordered) === sum(crossed) ? "visited" : "invalid";
      const x = (k) => mid + (k === 0 ? -46 : 46);
      const values = reverse ? crossed : ordered;
      const title = reverse ? t("Ghép chéo", "Crossed") : t("Theo thứ tự", "In order");
      body += mark(mid, 18, `${ch} · ${title}`, tone, 16);
      for (let k = 0; k < 2; k++) {
        body += stroke(`M${x(k)} 56L${x(reverse ? 1 - k : k)} 96`, tone, reverse);
        for (const [y, index] of [
          [45, top[k]],
          [109, bottom[k]],
        ]) {
          body += `<rect x="${x(k) - 34}" y="${y - 15}" width="68" height="30" rx="9" ${state(tone)}/>`;
          body += mark(x(k), y + 5, index, tone, 15);
        }
      }
      body += mark(mid, 149, `${values.join(" + ")} = ${sum(values)}`, tone, sum(values) > 9999 ? 13 : 17);
    }
    return sketch(
      444,
      158,
      body,
      t("Ghép hai lần xuất hiện của cùng một chữ", "Two ways to pair repeated letters"),
    );
  }

  function permutationLinks(v, t, predict) {
    const { cells, rows, line, i, j, ch, total, distance, complete, n } = v;
    const firstA = cells[0].a,
      firstB = cells[0].b;
    const unit = Math.min(88, 382 / cells.length);
    const x = (k) => 238 + (k - (cells.length - 1) / 2) * unit;
    const focus = line === 14 ? "correct" : "current";
    const size = n > 999 ? 12 : 15;
    let grid = mark(21, 58, "s", "", 20) + mark(21, 173, "t", "", 20);
    for (const [k, c] of cells.entries()) {
      if (c.match == null) continue;
      const to = c.match - firstB;
      const tone = complete ? "best" : i === c.a ? focus : "visited";
      const visible = to >= 0 && to < cells.length;
      const end = visible ? x(to) : to < 0 ? 45 : 436;
      const d = `M${x(k)} 73 C${x(k)} 110 ${end} 110 ${end} ${visible ? 145 : 125}`;
      grid += `<g data-pair="${c.a}-${c.match}" opacity="${i != null && i !== c.a ? 0.48 : 1}">${complete ? `<path d="${d}" fill="none" stroke="var(--ls-bg)" stroke-width="8"/>` : ""}${stroke(d, tone, !visible)}</g>`;
      if (!visible) grid += mark(end, 139, "…", tone);
    }
    for (const [k, c] of cells.entries()) {
      const sample = predict && v.example;
      const top =
        sample && sample.top.includes(c.a)
          ? "current"
          : complete
            ? "best"
            : i === c.a
              ? focus
              : c.match != null
                ? "visited"
                : "";
      const bottom =
        sample && sample.bottom.includes(c.b)
          ? "current"
          : complete
            ? "best"
            : j === c.b
              ? focus
              : c.used
                ? "correct"
                : c.saved
                  ? "visited"
                  : "";
      const width = Math.min(55, unit - 10);
      grid += mark(x(k), 18, c.a, top, size) + tile(x(k), 52, c.s, top, false, width);
      grid += tile(x(k), 167, c.t, bottom, false, width) + mark(x(k), 212, c.b, bottom, size);
    }
    for (const [start, y] of [
      [firstA, 18],
      [firstB, 212],
    ]) {
      if (start > 0) grid += mark(26, y, "…");
      if (start + cells.length < n) grid += mark(437, y, "…");
    }
    const chart = sketch(444, 221, grid, t("Ghép vị trí giữa s và t", "Matching positions in s and t"));
    if (predict) {
      if (v.example) return chart + pairingOptions(v.example, t);
      const idx = cells.findIndex((c) => c.t === cells[0].s);
      return (
        chart +
        row(
          chip("s[0] = " + cells[0].s, "current"),
          "→",
          chip(idx < 0 ? "t[?]" : `t[${idx}]`, "visited"),
          chip("Σ |i − j| = ?"),
        )
      );
    }
    if (complete) {
      const costs = cells.map((c) => Math.abs(c.a - c.match));
      return (
        chart +
        row(
          n > cells.length ? chip(`n = ${n}`) : chip(costs.join(" + "), "visited"),
          chip(`Σ = ${total}`, "best"),
        )
      );
    }

    let queues = "";
    const queueOffset = (5 - Math.max(1, ...rows.map((r) => r.items.length))) * 32;
    rows.forEach(({ letter, items, count }, r) => {
      const y = 24 + r * 46;
      const active = letter === ch;
      const tone = active ? "current" : "visited";
      queues += mark(30, y + 6, letter, tone, 20) + mark(66, y + 6, "→", tone, 19);
      if (!count) queues += mark(122, y + 6, "∅", "", 19);
      items.forEach((value, k) => {
        const px = 121 + k * 65;
        const selected = active && (v.loading ? j === value : line === 11 && k === 0);
        const color = selected ? "current" : "visited";
        queues += `<g data-queue="${letter}-${value}" ${state(color)}><rect x="${px - 29}" y="${y - 17}" width="58" height="34" rx="9"/>${mark(px, y + 5, value, color, value > 9999 ? 12 : 16)}</g>`;
      });
      if (count > items.length) queues += mark(v.loading ? 83 : 426, y + 5, "…");
    });
    const waiting = rows.length
      ? sketch(
          444,
          rows.length * 46 + 3,
          `<g transform="translate(${queueOffset} 0)">${queues}</g>`,
          t("Vị trí còn chờ trong t", "Unused positions in t"),
        )
      : "";
    let detail = "";
    if (v.loading) detail = row(chip(`t[${j}] = ${ch}`, "current"), "→", chip(`waiting[${ch}]`, "visited"));
    else if (v.pairing) {
      const pair = j == null ? `s[${i}] = ${ch}` : `|${i} − ${j}| = ${distance ?? "?"}`;
      detail = row(
        chip(pair, focus),
        chip(
          line === 14 ? `${total - distance} + ${distance} = ${total}` : `Σ = ${total}`,
          line === 14 ? "best" : "visited",
        ),
      );
    } else
      detail = row(
        chip(
          line === 5 ? "waiting = {}" : line === 10 ? "Σ = 0" : t("Đã lưu các vị trí", "Indices stored"),
          "visited",
        ),
      );
    return chart + detail + waiting;
  }

  function andGcdTable(v, t) {
    const { columns, history, n, groups } = v;
    const rows = v.skipped ? groups.map(([mask, common, size]) => ({ mask, common, size })) : history;
    const full = columns.length === n;
    const small = full && columns.every((c) => c.value < 1000);
    const indexText = t("Đầu → cuối", "Start → end");
    let table =
      mark(88, 17, v.skipped ? `R = ${n - 1}` : small ? t("Đoạn", "Range") : indexText, "", 14) +
      mark(226, 17, "AND", "", 14) +
      mark(328, 17, "GCD", "", 14) +
      mark(411, 17, "+", "", 19);
    rows.forEach(({ lo, hi, right, mask, common, size }, r) => {
      const py = 45 + r * 36;
      const valid = mask === common,
        tone = valid ? "correct" : "invalid";
      const sizeOf = (value) => Math.min(17, 115 / String(value).length);
      let shape = "";
      if (v.skipped) shape = mark(88, py + 5, `× ${size}`, "visited");
      else if (small) {
        const unit = Math.min(50, 166 / n);
        for (const { index, value } of columns) {
          const cx = 88 + (index - (n - 1) / 2) * unit;
          const shade = index >= lo && index <= right ? (index < hi ? "current" : tone) : "";
          shape += `<g ${state(shade)} opacity="${shade ? 1 : 0.2}">
            <rect x="${cx - unit / 2 + 2}" y="${py - 14}" width="${unit - 4}" height="28" rx="6"/>
            ${mark(cx, py + 5, value, shade, Math.min(15, ((unit - 6) * 1.4) / String(value).length))}</g>`;
        }
      } else {
        const span = `${lo}${lo === hi ? "" : "…" + hi} → ${right}`;
        shape = mark(88, py + 5, span, tone, Math.min(15, 235 / span.length));
      }
      table += `<g data-result="${r}" ${state(tone)}>${shape}
        ${mark(226, py + 6, mask, tone, sizeOf(mask))}
        ${mark(277, py + 6, valid ? "=" : "≠", tone, 18)}
        ${mark(328, py + 6, common, tone, sizeOf(common))}
        ${mark(411, py + 6, valid ? "+" + size : "×", tone, Math.min(18, 75 / (String(size).length + 1)))}
      </g>`;
    });
    return sketch(444, 32 + rows.length * 36, table, t("Đối chiếu AND và GCD", "Compare AND with GCD"));
  }

  function andGcdBits(prev, x, mask, common, t) {
    const length = Math.max(3, prev.bits.toString(2).length, x.toString(2).length);
    const ready = mask != null;
    const unit = Math.min(40, 278 / length);
    const bits = [prev.bits, x, mask];
    const digits = bits.map((num) => (num == null ? null : num.toString(2).padStart(length, "0")));
    let grid = "";
    for (let r = 0; r < 3; r++) {
      const py = [19, 59, 109][r];
      const num = bits[r];
      const tone = r === 0 ? "visited" : r === 1 ? "current" : ready ? "correct" : "";
      grid += mark(30, py + 6, ["", "&", "AND"][r], tone, 17);
      for (let k = 0; k < length; k++) {
        const cx = 202 + (k - (length - 1) / 2) * unit;
        const digit = digits[r]?.[k] ?? "?";
        const kept = digits[2]?.[k] === "1";
        const color = kept ? "correct" : digit === "1" ? tone : "";
        const w = unit - 4;
        if (unit >= 16)
          grid += `<rect x="${cx - w / 2}" y="${py - 15}" width="${w}" height="30" rx="6" ${state(color)}/>`;
        grid += mark(cx, py + 5, digit, color, Math.min(17, unit * 1.2));
      }
      grid += mark(395, py + 6, num ?? "?", tone, Math.min(18, 125 / String(num).length));
    }
    grid += stroke("M48 84H437");
    const formula = `GCD(${prev.divisor}, ${x}) = ${common ?? "?"}`;
    const blocks = common != null && Math.max(prev.divisor, x) / common <= 8 && common < 100;
    grid += mark(222, 157, formula, common == null ? "" : "visited", 17);
    // The same block size must tile both numbers with no remainder.
    if (blocks) {
      const step = Math.min(45, (300 * common) / Math.max(prev.divisor, x));
      for (const [r, number] of [prev.divisor, x].entries()) {
        const py = 182 + r * 29;
        const shade = r === 0 ? "visited" : "current";
        grid += mark(42, py + 5, `${number} =`, shade, 15);
        for (let k = 0; k < number / common; k++) {
          const px = 82 + step * (k + 0.5);
          grid += `<g data-unit="${common}" ${state(shade)}>
            <rect x="${px - step / 2 + 2}" y="${py - 11}" width="${step - 4}" height="22" rx="5"/>
            ${mark(px, py + 5, common, shade, 14)}</g>`;
        }
      }
    }
    return sketch(
      444,
      blocks ? 226 : 166,
      grid,
      t("AND theo bit và ước chung lớn nhất", "Bitwise AND and greatest common divisor"),
    );
  }

  function andGcd(v, t, predict) {
    const { columns, line, n, complete, prior, mask, common, checked, accepted, added, size, total, groups } =
      v;
    const intro = predict && columns.length >= 2;
    const right = intro ? 1 : v.right;
    const lo = intro ? 0 : (v.lo ?? right);
    const tone = checked ? (accepted ? "correct" : "invalid") : "current";
    const first = columns[0].index,
      unit = Math.min(100, 399 / columns.length);
    const x = (i) => 222 + (i - first - (columns.length - 1) / 2) * unit;
    const width = Math.min(84, unit - 12);
    let array = "";
    for (const { index, value } of columns) {
      const inside = right != null && index >= lo && index <= right;
      const color = complete ? "visited" : inside ? (index === right ? "current" : "visited") : "";
      array += `<g data-index="${index}" opacity="${!complete && right != null && !inside ? 0.46 : 1}">
        ${mark(x(index), 18, index, color, n > 999 ? 12 : 14)}
        ${tile(x(index), 52, value, color, false, width)}</g>`;
    }
    if (first > 0) array += mark(13, 57, "…");
    if (columns.at(-1).index < n - 1) array += mark(431, 57, "…");
    if (!complete && right != null) {
      const a = x(Math.max(lo, first)) - width / 2,
        b = x(right) + width / 2;
      array += stroke(`M${a} 81v7H${b}v-7`, tone, lo < first);
      if (size > 1) {
        for (const { index } of columns)
          if (index >= lo && index <= v.hi)
            array += `<circle cx="${x(index)}" cy="88" r="4" ${state("current")}/>`;
      }
    }
    const chart = sketch(444, 96, array, t("Đoạn đang xét", "Current range"));
    if (complete) {
      const partial = v.skipped || v.history.reduce((sum, r) => sum + r.size, 0) < (n * (n + 1)) / 2;
      return (
        chart +
        row(chip(`Σ = ${total}`, "best"), partial ? chip(t("Các nhóm cuối", "Last groups")) : "") +
        andGcdTable(v, t)
      );
    }
    const value = columns.find((c) => c.index === right)?.value;
    if (intro) {
      const a = columns[0].value;
      return (
        chart +
        andGcdBits({ bits: a, divisor: a }, value, null, null, t) +
        row(chip("AND = GCD ?", "current"))
      );
    }
    if (size == null) {
      const saved = groups.map(([a, g, k]) => chip(`(${a}, ${g}) × ${k}`, "visited"));
      return (
        chart +
        row(chip(`Σ = ${total}`, "best")) +
        (saved.length
          ? row(chip("(AND, GCD)"), v.groupCount > 4 ? "…" : "", ...saved)
          : row(chip("AND = GCD ?", "current")))
      );
    }
    const work = prior
      ? andGcdBits(prior, value, mask, common, t)
      : row(chip(`AND = ${value}`, "visited"), chip(`GCD = ${value}`, "visited"));
    const compare = checked ? chip(`${mask} ${accepted ? "=" : "≠"} ${common}`, tone) : "";
    const count = added ? `${total - size} + ${size} = ${total}` : `Σ = ${total}`;
    let detail = "";
    if (line >= 19 && line <= 23) {
      const [a, g, k] = groups.at(-1);
      detail =
        line === 21
          ? row(
              chip(`(${a}, ${g})`, "visited"),
              chip(`${v.previousSize} + ${size} = ${k} ${t("đoạn", "ranges")}`, "correct"),
            )
          : line === 23
            ? row(chip(`(${a}, ${g}) × ${k}`, "visited"))
            : row(
                chip(`(${a}, ${g})`, "visited"),
                line === 19 ? "?" : a === mask && g === common ? "=" : "≠",
                chip(`(${mask}, ${common})`, "current"),
              );
    }
    return (
      chart +
      work +
      row(compare, checked && !added ? chip(accepted ? `+${size}` : "+0", tone) : "", chip(count, "best")) +
      detail
    );
  }

  function queryWindows(v, t, predict) {
    const { columns, cards, n, m } = v;
    const unit = Math.min(77, 245 / columns.length);
    const x = (k) => 200 + (k - (columns.length - 1) / 2) * unit;
    let graph = mark(398, 17, "ans", "", 14);
    if (n === columns.length) columns.forEach(({ i }, k) => (graph += mark(x(k), 17, i, "", 14)));
    cards.forEach(({ id, left, right, value }, index) => {
      const y = 54 + index * 79;
      const result = value == null ? "?" : value;
      const tone = predict ? "current" : "best";
      graph += mark(38, y + 5, "Q" + id, "", 16);
      const visible = n === columns.length;
      if (visible) {
        columns.forEach(({ i, value: num }, k) => {
          const inside = i >= left && i <= right;
          graph += `<g opacity="${inside ? 1 : 0.24}">${tile(x(k), y, num, inside ? (predict ? "current" : "correct") : "", false, unit - 10)}</g>`;
        });
        graph += stroke(`M${x(left) - unit / 2 + 6} ${y + 28}v5H${x(right) + unit / 2 - 6}v-5`, tone);
      } else {
        const a = 78 + (239 * left) / n,
          b = 78 + (239 * (right + 1)) / n;
        graph += stroke(`M78 ${y}H317`) + stroke(`M${a} ${y}H${Math.max(a + 2, b)}`, tone);
        graph += mark(195, y - 13, `[${left}, ${right}]`, tone, 15);
      }
      graph += mark(340, y + 5, "→", tone, 20) + tile(398, y, result, tone, false, 86);
    });
    return (
      sketch(
        444,
        21 + cards.length * 79,
        graph,
        t("Phạm vi và kết quả từng truy vấn", "Query windows and answers"),
      ) +
      (v.allAnswers
        ? `<details><summary>${t("Tất cả đáp án", "All answers")} (${m})</summary><div class="ls-scroll" style="overflow-wrap:anywhere;max-height:146px">[${v.allAnswers.join(", ")}]</div></details>`
        : m > cards.length
          ? row(chip(`${cards.length} / ${m}`))
          : "") +
      (predict
        ? row(chip("AND = GCD", "correct"))
        : row(chip(`[${cards.map((c) => c.value).join(", ")}${m > cards.length ? ", …" : ""}]`, "best")))
    );
  }

  function queryTree(v, t) {
    const { nodes, treeIndex, line } = v;
    let body = mark(52, 17, "i", "", 14) + mark(52, 47, "change", "", 14) + mark(52, 80, "weighted", "", 14);
    const gap = Math.min(86, 340 / nodes.length);
    nodes.forEach(({ i, delta, weight }, k) => {
      const px = 270 + (k - (nodes.length - 1) / 2) * gap;
      const active = i === treeIndex;
      body += mark(px, 17, i, active ? "current" : "", 14);
      [delta, weight].forEach((val, rowIndex) => {
        const y = 42 + rowIndex * 33;
        const tone = active ? (line === 33 + rowIndex ? "correct" : "current") : "visited";
        body += `<g ${state(tone)}><rect x="${px - gap / 2 + 3}" y="${y - 14}" width="${gap - 6}" height="28" rx="7"/>
          ${mark(px, y + 5, val, tone, Math.min(15, ((gap - 10) * 1.4) / String(val).length))}</g>`;
      });
    });
    return sketch(444, 94, body, t("Hai cây Fenwick", "Two Fenwick trees"));
  }

  function andGcdQueries(v, t, predict) {
    if (predict || v.complete) return queryWindows(v, t, predict);
    const { line, r, lo, hi, columns, cards, q, total, excluded, mask, common } = v;
    const query = cards.find((c) => c.id === q);
    const left = query?.left ?? lo ?? r;
    const first = columns[0].i;
    const unit = Math.min(86, 368 / columns.length);
    const x = (i) => 222 + (i - first - (columns.length - 1) / 2) * unit;
    let array = "";
    for (const { i, value } of columns) {
      const inside = r != null && i >= left && i <= r;
      const tone = inside ? (query || r === i ? "current" : "visited") : "";
      array += `<g opacity="${r != null && !inside ? 0.4 : 1}">${mark(x(i), 16, i, tone, 14)}
        ${tile(x(i), 47, value, tone, false, unit - 10)}</g>`;
    }
    if (first > 0) array += mark(17, 51, "…");
    if (columns.at(-1).i < v.n - 1) array += mark(427, 51, "…");
    if (r != null)
      array += stroke(
        `M${x(Math.max(first, left)) - unit / 2 + 6} 75v6H${x(r) + unit / 2 - 6}v-6`,
        "current",
        left < first,
      );
    const chart = sketch(444, 89, array, t("Đầu trái và đầu phải", "Left and right boundaries"));
    const answers = row(
      ...cards.map((c) =>
        chip(
          `Q${c.id} [${c.left},${c.right}] → ${c.value ?? "?"}`,
          c.id === q ? "current" : c.value != null ? "best" : "",
        ),
      ),
    );
    if (v.prior)
      return chart + andGcdBits(v.prior, columns.find((c) => c.i === r).value, mask, common, t) + answers;
    const work = v.reading
      ? row(
          chip(`Q${q} [${left}, ${r}]`, "current"),
          chip(total, "visited"),
          "−",
          chip(excluded ?? "?", "invalid"),
          "=",
          chip(query.value ?? "?", "best"),
        )
      : row(
          r == null ? "" : chip(`R = ${r}`, "current"),
          line === 29
            ? chip(`+${hi - lo + 1}`, "correct")
            : line === 28
              ? chip(mask === common ? "AND = GCD" : "AND ≠ GCD", mask === common ? "correct" : "invalid")
              : "",
          v.update ? chip(`${v.update[0]} → ${v.update[1] > 0 ? "+1" : "−1"}`, "visited") : "",
          chip(`Σ = ${total}`, "best"),
        );
    if (v.nodes.length) return chart + work + queryTree(v, t) + answers;

    // One short strip per [start,end]. Keep the rows fixed as a query
    // filters them, so excluded ranges visibly fade without moving.
    const step = Math.min(56, 178 / columns.length);
    const pos = (i) => 94 + (i - first - (columns.length - 1) / 2) * step;
    let table =
      mark(94, 15, t("Đoạn", "Range"), "", 14) + mark(231, 15, "AND", "", 14) + mark(339, 15, "GCD", "", 14);
    for (const [index, c] of v.cells.entries()) {
      const y = 36 + index * 29;
      const inside = !query || (c.a >= left && c.b <= r);
      const active = v.group && c.b === r && c.a >= lo && c.a <= hi;
      const known = c.mask != null,
        valid = c.mask === c.common;
      const tone = known ? (valid ? "correct" : "invalid") : active ? "current" : "";
      const symbol = known ? (valid ? "=" : "≠") : "";
      table += `<g data-range="${c.a}-${c.b}" data-inside="${inside}" opacity="${!inside ? 0.22 : !known && !active ? 0.4 : 1}">`;
      if (active) table += `<rect x="3" y="${y - 13}" width="437" height="26" rx="7" ${state("current")}/>`;
      if (columns.some((item) => item.value >= 10000)) {
        table += mark(94, y + 5, `[${c.a}, ${c.b}]`, tone, 14);
      } else {
        for (const { i, value } of columns) {
          const selected = i >= c.a && i <= c.b;
          table += `<g opacity="${selected ? 1 : 0.15}" ${state(selected ? tone : "")}>
            <rect x="${pos(i) - step / 2 + 2}" y="${y - 10}" width="${step - 4}" height="21" rx="6"/>
            ${mark(pos(i), y + 5, value, selected ? tone : "", 14)}</g>`;
        }
      }
      const numberSize = (num) => Math.min(16, 124 / String(num).length);
      table +=
        mark(231, y + 5, c.mask ?? "·", tone, numberSize(c.mask)) +
        mark(285, y + 5, symbol, tone, 17) +
        mark(339, y + 5, c.common ?? "·", tone, numberSize(c.common)) +
        mark(412, y + 5, known ? (valid ? "✓" : "×") : "?", tone, 17) +
        "</g>";
    }
    const caption = v.n > columns.length ? row(chip(`[${first}…${columns.at(-1).i}] · n = ${v.n}`)) : "";
    return (
      chart +
      work +
      sketch(444, 23 + 29 * v.cells.length, table, t("Các đoạn trong truy vấn", "Ranges inside the query")) +
      caption +
      answers
    );
  }

  // Pair each prefix of the winning route with the last write to its
  // (row, column, parity) state. A wait changes parity without changing cells.
  function routeFrames(trace) {
    const writes = new Map();
    for (const [index, step] of trace.entries()) {
      const {
        source: { line },
        locals: x,
      } = step.floodBatchView;
      if (line === 8) writes.set("0,0,1", index);
      if (line === 23) writes.set([x.nr, x.nc, 1 - x.par].join(), index);
      if (line === 27) writes.set([x.r, x.c, 1 - x.par].join(), index);
    }
    const route = trace.at(-1).floodBatchView.state.route;
    return new Map(route.map((point, i) => [writes.get(point.join()), route.slice(0, i + 1)]));
  }
  function pathArrow(x1, y1, x2, y2, pad, tone) {
    const angle = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
    const length = Math.hypot(x2 - x1, y2 - y1) - 2 * pad;
    return `<g transform="translate(${x1} ${y1}) rotate(${angle}) translate(${pad} 0)">${stroke(`M0 0 H${length} m-8 -6 l8 6 -8 6`, tone)}</g>`;
  }
  function alternatingGrid(v, t, frame) {
    const {
      locals: x,
      source: { line },
      originalGrid: grid,
      done,
    } = v;
    const [m, n] = v.input;
    const trail = done ? v.state.route : frame?.trail || [];
    const move = (line === 16 && v.branch) || (line >= 17 && line <= 24);
    const wait = line >= 25 && line <= 28;
    const active = x.r != null && line !== 10;
    const r = active ? x.r : 0,
      c = active ? x.c : 0;
    const nr = move ? r + x.dr : r,
      nc = move ? c + x.dc : c;
    const inside = nr >= 0 && nr < m && nc >= 0 && nc < n;
    const turn = active ? x.par : 1;
    const dx = 159,
      dy = frame ? 129 : 148,
      w = dx * n + 26,
      h = dy * m + 26;
    const px = (col) => 13 + dx * (col + 0.5),
      py = (row) => 13 + dy * (row + 0.5);
    const onTrail = (row, col) => trail.some(([a, b]) => a === row && b === col);
    let body = "";
    grid.forEach((values, a) =>
      values.forEach((fine, b) => {
        const here = a === r && b === c,
          dest = a === nr && b === nc;
        const start = a === 0 && b === 0,
          end = a === m - 1 && b === n - 1;
        const cost = (a + 1) * (b + 1);
        const tone =
          done && onTrail(a, b)
            ? "best"
            : here
              ? "current"
              : move && dest
                ? "correct"
                : onTrail(a, b)
                  ? "visited"
                  : "";
        const cx = px(b),
          cy = py(a);
        const label = start && end ? "S = ⚑" : start ? "S" : end ? "⚑" : `(${a},${b})`;
        body += `<g transform="translate(${cx} ${cy})" ${here ? "data-ls-focus" : ""}>
        <rect x="-57" y="${-dy / 2 + 22}" width="114" height="${dy - 44}" rx="13" ${state(tone)}/>
        ${mark(0, -dy / 2 + 42, label, tone, 16)}
        ${mark(0, -dy / 2 + 65, t("Vào ", "Enter ") + cost, move && dest ? "correct" : tone, 17)}
        ${mark(0, -dy / 2 + 87, t("Phạt ", "Fee ") + fine, here && (wait || (move && line >= 20 && x.pen)) ? "current" : "", 14)}</g>`;
        if (!frame) {
          const d = x.dist?.[a]?.[b];
          const costs = d ? `${d[1]} | ${d[0]}` : "·";
          body += mark(cx, cy + 43, costs, d ? "visited" : "", Math.min(13, 148 / costs.length));
        }
      }),
    );
    function arrow(a, b, u, z, tone) {
      if (a === u && b === z) return mark(px(b) + 39, py(a) - dy / 2 + 45, "↻", tone, 24);
      return pathArrow(px(b), py(a), px(z), py(u), a === u ? 61 : dy / 2 - 18, tone);
    }
    for (let i = 1; i < trail.length; i++) {
      const [a, b] = trail[i - 1],
        [u, z] = trail[i];
      body += arrow(a, b, u, z, done ? "best" : i === trail.length - 1 ? "current" : "visited");
    }
    if (!frame && (move || wait)) {
      if (inside) body += arrow(r, c, nr, nc, "current");
      else body += mark(px(c) + x.dc * 73, py(r) + x.dr * (dy / 2 - 4) + 6, "✕", "invalid", 18);
    }
    const chart = sketch(w, h, body, t("Phí vào ô và phí phạt tại chỗ", "Entry costs and local penalties"));
    const rules = row(
      chip(t("Lẻ  → ↓", "Odd  → ↓"), !done && turn ? "current" : ""),
      chip(t("Chẵn  ← ↑", "Even  ← ↑"), !done && !turn ? "current" : ""),
      chip(t("↻ Chờ", "↻ Wait"), wait ? "current" : ""),
    );
    const action = wait ? "↻" : x.dr === 1 ? "↓" : x.dr === -1 ? "↑" : x.dc === 1 ? "→" : "←";
    const from = chip(x.cost, "current");
    const extra = (fee) => chip("+" + fee, fee ? "current" : "correct");
    const cell = (a, b) => `(${a},${b})`;
    function detail() {
      if (done) {
        const costs = trail.map(([a, b, p]) => x.dist[a][b][p]);
        const parts = costs.map((cost, i) => cost - (costs[i - 1] ?? 0));
        return math(parts.join(" + "), "=", chip(v.answer, "best"));
      }
      if (frame?.kind === "predict") return math("S", "→", "⚑", "=", chip("?"));
      if (line === 8) return math("S", chip("1 × 1"), "=", chip(1, "correct"));
      if (line === 10) return math("heap", chip(x.heap.length, "visited"));
      if (line === 11) return math("min", cell(r, c), "→", from);
      if (line === 12 || line === 13)
        return math(from, x.cost > x.dist[r][c][turn] ? ">" : "=", chip(x.dist[r][c][turn], "visited"));
      if (line === 14) return math(cell(r, c), "→", chip("⚑", v.branch ? "correct" : ""));
      if (line === 16 && !move) return row(chip("→ ↓ ← ↑"), "→", chip("↻"));
      if (move && line <= 18)
        return math(cell(r, c), action, chip(cell(nr, nc), inside ? "current" : "invalid"));
      if (line === 19)
        return math(
          chip(action, "current"),
          x.follows ? t("Đúng hướng", "No penalty") : t("Thêm phí", "Penalty applies"),
        );
      if (line === 20) return math(chip(action), t("Phạt", "Fee"), extra(x.pen));
      if (move || wait) {
        const value = wait ? x.wait_cost : x.nc_cost;
        if (line === 22 || line === 26) {
          const old = x.dist[nr][nc][1 - turn];
          return math(
            chip(value, "current"),
            v.branch ? "&lt;" : "≥",
            chip(old, "visited"),
            chip(v.branch ? "✓" : "✕", v.branch ? "correct" : "invalid"),
          );
        }
        return math(
          chip(action),
          from,
          wait ? "" : chip("+" + (nr + 1) * (nc + 1), "correct"),
          extra(wait ? grid[r][c] : x.pen),
          "=",
          chip(value, "visited"),
        );
      }
      return row(chip(line === 6 ? "∞" : line === 7 ? `dist · ${m} × ${n} × 2` : "heap ← 1", "visited"));
    }
    const debug =
      frame || done
        ? ""
        : row(
            t("dist · lẻ | chẵn", "dist · odd | even"),
            chip(`heap × ${x.heap?.length ?? 0}`, "visited"),
            x.heap?.length ? `min = ${x.heap[0][0]}` : "",
          );
    return rules + chart + detail() + debug;
  }

  function balanceRing(v, t, frame) {
    const {
      line,
      locals: x,
      ring: { amounts, path },
      final,
    } = v;
    const n = amounts.length,
      preview = line === 56;
    const deficit = amounts.reduce((s, value) => s + Math.max(0, -value), 0);
    const radius = Math.max(109, Math.ceil((n * 86) / (2 * Math.PI)));
    const half = radius + 48;
    const points = amounts.map((_, i) => {
      const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
      return [half + radius * Math.cos(angle), half + radius * Math.sin(angle)];
    });
    const showPath = path.length > 0 && !final;
    const checking = line >= 39 && line <= 46 && (line !== 39 || v.branch);
    const building = line === 17 || line === 18;
    const edge = checking || building;
    const reverse = line === 18;
    const from = reverse ? x.v : x.u;
    const to = reverse ? x.u : x.v;
    let focus = null;
    if (line >= 19 && line <= 25 && v.branch !== false) focus = x.i;
    if (edge || (line >= 37 && line <= 46)) focus = from < n ? from : to;
    if (showPath && line < 64) focus = path[0].from;
    const name = (i) => (i === n ? "S" : i === n + 1 ? "T" : `#${i}`);
    const signed = (value) => (value > 0 ? "+" + value : String(value));
    let body = `<circle cx="${half}" cy="${half}" r="${radius}" style="fill:none;stroke-dasharray:6 6"/>`;
    function connect(from, to, tone) {
      if (from === to || !points[from] || !points[to]) return "";
      // With two cells a straight arrow would cross the counter.
      if (n === 2) {
        const [a,b] = points[from];
        const d = from === 0 ? 1 : -1;
        const end = points[to][1] - d * 5;
        return stroke(`M${a+34} ${b} Q${a+radius+4} ${half} ${a+34} ${end} m1 ${-d*10} l-1 ${d*10} 10 ${-d*2}`, tone);
      }
      return pathArrow(...points[from], ...points[to], 34, tone);
    }
    if (showPath)
      for (const { from, to, cost } of path)
        body += connect(from, to, cost < 0 ? "invalid" : line >= 64 ? "correct" : "current");
    if (edge) body += connect(from, to, line === 40 && !v.branch ? "invalid" : "current");
    amounts.forEach((value, i) => {
      const [a, b] = points[i];
      const tone =
        focus === i && !final ? "current" : value < 0 ? "invalid" : value > 0 ? "visited" : "correct";
      const size = Math.min(23, 80 / signed(value).length);
      body += `<g transform="translate(${a} ${b})" ${state(tone)} ${i === focus ? "data-ls-focus" : ""}>
        <circle r="31"/><text y="-8" style="font-size:13px">#${i}</text>
        <text y="15" style="font-size:${size}px">${signed(value)}</text></g>`;
    });
    const success = final && v.result >= 0;
    const label = final
      ? t("Số bước", "Moves")
      : preview
        ? t("Chuyển", "Transfer")
        : t("Còn thiếu", "Still needed");
    const centerValue = final ? v.result : preview ? x.push_flow : deficit;
    const centerTone = final
      ? success
        ? "best"
        : "invalid"
      : preview
        ? "current"
        : deficit
          ? "invalid"
          : "correct";
    body +=
      mark(half, half - 13, label, "", 16) +
      mark(half, half + 23, centerValue, centerTone, Math.min(32, 175 / String(centerValue).length));
    const chart = sketch(
      half * 2,
      half * 2,
      body,
      t("Số dư và hướng chuyển trên vòng", "Balances and transfer directions on the ring"),
    );
    const total = chip(x.total_balance, x.total_balance < 0 ? "invalid" : "visited");
    function details() {
      if (final && v.result < 0) return math("Σ =", total, "&lt; 0", "→", chip("−1", "invalid"));
      if (final) return math(chip(t("Không còn ô âm", "No deficits"), "correct"), "→", chip(v.result, "best"));
      if (line < 8) return math("Σ =", total);
      if (line <= 10) {
        const missing = amounts.filter(value => value < 0).map(value => -value);
        return math(t("Cần bù", "Needed"), missing.length > 1 ? missing.join(" + ") + " =" : "", chip(x.total_deficit, deficit ? "invalid" : "correct"));
      }
      if (edge) {
        const cost = reverse ? -x.cost : x.cost;
        if (line >= 41 && line <= 43) {
          return math(chip(name(from)), "→", chip(name(to),"correct"), `d = ${x.dist[from]} + (${cost}) =`, chip(x.dist[to],"visited"));
        }
        return math(
          chip(name(from), "current"),
          "→",
          chip(name(to), "visited"),
          `cap = ${reverse ? 0 : x.cap}`,
          `cost = ${cost}`,
          line === 40 ? chip(v.branch ? "✓" : "✕", v.branch ? "correct" : "invalid") : "",
        );
      }
      if (showPath) {
        const delta = x.push_flow * x.dist[x.sink];
        const route = path
          .map((e) => name(e.from))
          .concat(name(path.at(-1).to))
          .join(" → ");
        if (line === 65)
          return math(
            chip(x.total_cost - delta, "visited"),
            "+",
            chip(x.push_flow, "current"),
            "×",
            chip(x.dist[x.sink]),
            "=",
            chip(x.total_cost, "correct"),
          );
        if (line === 64)
          return math(t("Đã bù", "Covered"), chip(x.current_flow, "correct"), "/", x.total_deficit);
        if (line === 61 || line === 62) {
          const rev = line === 62;
          return math(
            chip(name(rev ? x.curr : x.p)),
            "→",
            chip(name(rev ? x.p : x.curr)),
            "cap =",
            chip(rev ? x.graph[x.curr][x.rev_idx][1] : x.graph[x.p][x.idx][1], "current"),
          );
        }
        return math(
          chip(route, "current"),
          "×",
          chip(x.push_flow),
          path.some((e) => e.cost < 0) ? t("Đỏ = hoàn tác", "Red = undo") : "",
        );
      }
      if (line < 26)
        return row(
          chip(t("S · Nguồn", "S · Source"), "visited"),
          "→",
          chip(t("Ô kề · 1 bước", "Neighbor · 1 move")),
          "→",
          chip(t("T · Đích", "T · Sink"), "invalid"),
        );
      return row(t("Đã bù", "Covered"), chip(`${x.current_flow ?? 0} / ${x.total_deficit}`, "visited"));
    }
    const queue =
      !frame && !final && line >= 33 && line <= 48
        ? row(
            "Q",
            ...(x.queue?.length ? x.queue.slice(0, 5).map((i) => chip(name(i), "visited")) : [chip("∅")]),
            "d(T)",
            chip(x.dist[x.sink]),
          )
        : "";
    return chart + details() + queue;
  }

  // Only the small witness diagram needs the actual common multiple. Use
  // integers throughout so the displayed factors remain exact for large inputs.
  function commonMultiple(a, b) {
    let x = a,
      y = b;
    while (y !== 0n) [x, y] = [y, x % y];
    return (a / x) * b;
  }

  function equalArray(v, t, predict) {
    const {
      line,
      branch,
      locals: x,
      final,
      comparison: { scores, winner },
    } = v;
    const nums = v.args[0];
    const skipped = x.target === 1 && (line === 8 || line === 9);
    const useCommon = final && !winner && line !== 4;
    const target = useCommon
      ? nums.reduce((p, n) => commonMultiple(p, BigInt(n)), 1n)
      : line === 4
        ? 1n
        : final
          ? BigInt(winner.target)
          : x.target != null
            ? BigInt(x.target)
            : null;
    const current = line >= 12 && line <= 21 && !(line === 12 && !branch) ? x.i : -1;
    const charged = [17, 19, 21].includes(line);
    const through =
      final || line === 23 || (line === 7 && !branch) || (line === 12 && !branch)
        ? nums.length
        : current < 0
          ? 0
          : current + Number(charged || line === 14 || (line === 13 && branch));
    const visible = useCommon && String(target).length > 10 ? "L" : String(target);
    const short = (big) =>
      String(big).length > 10 ? String(big).slice(0, 5) + "…" + String(big).slice(-3) : String(big);

    const left = 52,
      mid = 198,
      right = 344;
    const label = t("Đích", "Target");
    const count = t("Phép", "Ops");
    const route = (from, to, y, op, tone) => {
      const dx = to - from;
      const size = Math.min(17, ((dx - 80) * 1.4) / op.length);
      return pathArrow(from, y + 5, to, y + 5, 43, tone) + mark((from + to) / 2, y - 6, op, tone, size);
    };
    let body =
      mark(left, 21, t("Đầu vào", "Input")) +
      mark(mid, 21, t("Cách đổi", "Steps")) +
      mark(right, 21, label) +
      mark(423, 21, count);
    nums.forEach((item, i) => {
      const y = 62 + i * 68;
      const a = BigInt(item),
        focus = i === current;
      const applied = i < through;
      const show = applied || (focus && ((line === 16 && branch) || line === 18));
      const tone = applied ? "correct" : focus ? "current" : "";
      let path = "",
        cost = "?";
      if (skipped) {
        path = mark(mid, y + 6, a === 1n ? "=" : "✕", a === 1n ? "correct" : "invalid", 21);
      } else if (!show) {
        path = stroke(`M${left + 46} ${y} H${right - 46}`, tone, true);
      } else if (a === target) {
        cost = 0;
        path = mark(mid, y + 7, "=", tone, 24);
      } else if (a % target === 0n || target % a === 0n) {
        cost = 1;
        path = route(left, right, y, a > target ? `÷ ${short(a / target)}` : `× ${short(target / a)}`, tone);
      } else {
        cost = 2;
        const via = commonMultiple(a, target);
        path =
          route(left, mid, y, `× ${short(via / a)}`, tone) +
          tile(mid, y, short(via), "visited", false, 74) +
          route(mid, right, y, `÷ ${short(via / target)}`, tone);
      }
      body += `<g data-index="${i}" data-cost="${applied ? cost : "?"}" ${focus ? "data-ls-focus" : ""}>
        <title>${a} → ${target ?? "?"}</title>
        ${tile(left, y, short(a), focus ? "current" : applied ? "visited" : "", false, 78)}
        ${path}
        ${tile(right, y, target == null ? "?" : short(visible), skipped ? "invalid" : final ? "best" : tone, false, 78)}
        ${mark(423, y + 6, applied ? "+" + cost : skipped ? "×" : "·", skipped ? "invalid" : tone, 19)}</g>`;
    });
    const chart = sketch(
      454,
      31 + 68 * nums.length,
      body,
      t("Đổi từng phần tử về cùng một số", "Convert each value to the same target"),
    );

    const best = chip(`min = ${x.best ?? v.result}`, "best");
    function detail() {
      if (predict) return math(chip("× d"), t("hoặc", "or"), chip("÷ d"), "d > 1");
      if (final)
        return math(useCommon ? t("Bội chung", "Common multiple") : label, chip(visible, "best"), "→", best);
      if (line === 3)
        return math(t("Toàn số 1?", "All ones?"), chip(branch ? "✓" : "✕", branch ? "correct" : "invalid"));
      if (line === 6)
        return math(t("Cùng một bội chung", "One common multiple"), chip(`≤ ${nums.length}`, "visited"));
      if (skipped) return math(chip("1", "invalid"), t("Không thể chia về 1", "Cannot divide down to 1"));
      if (line === 7 && !branch) return row(best);
      if (line <= 8) return math(label, chip(visible, "current"), best);
      if (line === 23)
        return math(
          `min(${scores.slice(0, -1).reduce((m, s) => Math.min(m, s.cost), nums.length)}, ${x.cost})`,
          "→",
          best,
        );
      if (line === 16 || line === 18) {
        const [a, b] = line === 16 ? [x.value, x.target] : [x.target, x.value];
        return math(
          `${a} % ${b} =`,
          chip(a % b, branch ? "correct" : "invalid"),
          "→",
          chip(
            branch
              ? line === 16
                ? "÷"
                : "×"
              : line === 16
                ? t("Thử nhân", "Try multiplying")
                : t("Qua bội chung", "Via a common multiple"),
            "current",
          ),
        );
      }
      if (charged) {
        const delta = line === 21 ? 2 : 1;
        return math(
          chip(x.cost - delta, "visited"),
          "+",
          chip(delta, "current"),
          "=",
          chip(x.cost, "correct"),
          best,
        );
      }
      return math(chip(`${t("Tổng", "Cost")} = ${x.cost}`, "visited"), best);
    }
    const scoreRow = scores.length
      ? row(
          ...scores
            .slice(-4)
            .map(({ target, cost }) =>
              chip(
                `${label} ${target} · ${cost} ${count.toLowerCase()}`,
                winner?.cost === cost ? "best" : "visited",
              ),
            ),
        )
      : "";
    return chart + detail() + scoreRow;
  }

  function profitOrder(v, t, predict) {
    const { line, n, edges, score, mask, node, pre, dp, path, event } = v;
    const nodes = seq(n),
      full = (1 << n) - 1,
      final = event === "result";
    const inspecting = line >= 24 && line <= 33 && event !== "loop-end";
    const edgeStep = (line === 7 || line === 8) && event !== "loop-end";
    const chosen = (i) => Boolean(mask & (1 << i));
    const missing = (i) => nodes.filter((j) => pre[i] & (1 << j) && !chosen(j));
    const rejected = inspecting && line >= 26 && missing(node).length > 0;
    const trial = line >= 29 && line <= 33;
    const updating = event === "improve";
    const order = path[mask] || [];
    const shown = trial ? [...order, node] : order;
    const bits = (x) => x.toString(2).padStart(n, "0");
    const label = (i) => `v${i}`;
    const readable = (a) => a.map(label).join(" → ");

    // Keep the DAG fixed while comparing different orders of the same subset.
    const level = nodes.map(() => 0);
    for (let i = 0; i < n; i++) for (const [a, b] of edges) level[b] = Math.max(level[b], level[a] + 1);
    const levels = seq(Math.max(...level) + 1).map((k) => nodes.filter((i) => level[i] === k));
    const flat = edges.length === 0 && n <= 4;
    const ring = !flat && (levels.length > 4 || levels.some((group) => group.length > 3));
    const height = flat ? 96 : ring ? 286 : 94 * Math.max(...levels.map((group) => group.length)) + 16;
    const points = nodes.map((i) => {
      if (flat) return [218 + (i - (n - 1) / 2) * 100, 48];
      if (ring) {
        const angle = (i * 2 * Math.PI) / n - Math.PI / 2;
        return [218 + 164 * Math.cos(angle), height / 2 + 102 * Math.sin(angle)];
      }
      const group = levels[level[i]];
      return [
        218 + (level[i] - (levels.length - 1) / 2) * Math.min(184, 334 / (levels.length - 1)),
        height / 2 + (group.indexOf(i) - (group.length - 1) / 2) * 94,
      ];
    });
    let graph = "";
    for (const [a, b] of edges) {
      const watching = edgeStep && a === v.edgeFrom && b === node;
      const needed = inspecting && line >= 26 && b === node && !chosen(a);
      const tone = watching ? "current" : needed ? "invalid" : chosen(a) ? "visited" : "";
      const [ax, ay] = points[a],
        [bx, by] = points[b];
      let arrow = pathArrow(ax, ay, bx, by, 37, tone);
      if (!ring && level[b] > level[a] + 1) {
        const top = 4;
        arrow = stroke(
          `M${ax} ${ay - 36} Q${ax} ${top} ${ax + 24} ${top} H${bx - 24} Q${bx} ${top} ${bx} ${by - 36} m-5 -7 l5 7 5 -7`,
          tone,
        );
      }
      graph += `<g opacity="${tone || edges.length < 6 ? 1 : 0.42}">${arrow}</g>`;
    }
    for (const i of nodes) {
      const [x, y] = points[i];
      let tone = chosen(i) ? "visited" : "";
      if (line >= 12 && !chosen(i) && !missing(i).length) tone = "correct";
      if (edgeStep && (v.edgeFrom === i || node === i)) tone = "current";
      if (inspecting && node === i) tone = rejected ? "invalid" : updating ? "correct" : "current";
      if (final) tone = "best";
      graph += `<g transform="translate(${x} ${y})" ${state(tone)}><circle r="33"/>
        ${mark(0, -6, label(i), tone, 17)}${mark(0, 15, "+" + score[i], tone, Math.min(17, 75 / (1 + String(score[i]).length)))}</g>`;
    }
    const dag = sketch(436, height, graph, t("Mũi tên chỉ thứ tự bắt buộc", "Arrows show prerequisites"));
    const gap = Math.min(99, 420 / n);
    const cards = nodes
      .map((i) => {
        const id = shown[i],
          active = trial && i === order.length;
        const tone = id == null ? "" : final ? "best" : active ? (updating ? "correct" : "current") : "visited";
        const x = 218 + (i - (n - 1) / 2) * gap;
        const product = id == null ? "" : `${i + 1}×${score[id]}`;
        return (
          mark(x, 17, `#${i + 1}`, "", 14) +
          tile(x, 49, id == null ? "?" : label(id), tone, false, gap - 7) +
          mark(x, 92, product, tone, Math.min(17, ((gap - 6) * 1.55) / Math.max(product.length, 1)))
        );
      })
      .join("");
    const slots = sketch(436, 102, cards, t("Vị trí nhân với điểm", "Position times score"));
    const current = dp[mask];
    function detail() {
      if (predict) return row(t("Vị trí", "Position"), "×", t("Điểm", "Score"), "→", chip("?", "best"));
      if (final) {
        const products = order.map((i, j) => score[i] * (j + 1));
        const other = v.alternative;
        return (
          math(products.join(" + "), "=", chip(dp[full], "best")) +
          (other
            ? math(
                chip(readable(other.order), "visited"),
                "=",
                other.profit,
                other.profit < dp[full] ? "&lt;" : "=",
                chip(dp[full], "best"),
              )
            : "") +
          (v.omitted ? row(t(`Đã lược ${v.omitted} bước giữa`, `${v.omitted} intermediate steps omitted`)) : "")
        );
      }
      if (edgeStep)
        return row(
          chip(label(v.edgeFrom), "current"),
          "→",
          chip(label(node)),
          line === 8 ? chip(`pre = ${bits(pre[node])}`, "visited") : "",
        );
      if (line < 10) return row(t("Điều kiện trước", "Prerequisites"), chip("pre"));
      if (line === 10 || line === 11) return row(chip(`2^${n} = ${1 << n}`), t("tập đỉnh", "subsets"));
      if (current < 0)
        return row(chip(bits(mask), "invalid"), t("Chưa có thứ tự hợp lệ", "No valid order yet"));
      if (inspecting && rejected) {
        return row(
          t("Chọn trước", "Required first"),
          chip(missing(node).map(label).join(", "), "invalid"),
          "→",
          label(node),
        );
      }
      if (line === 29)
        return row(chip(bits(mask), "visited"), "+", label(node), "→", chip(bits(v.next), "current"));
      if (line === 30) return math(order.length + 1, "×", score[node], "=", chip(v.gain, "current"));
      if (line === 31)
        return math(
          chip(current, "visited"),
          "+",
          order.length + 1,
          "×",
          score[node],
          "=",
          chip(v.candidate, updating ? "correct" : "current"),
        );
      if (line === 32 || line === 33)
        return math(
          chip(v.candidate, "current"),
          v.candidate > v.previous ? ">" : "≤",
          v.previous,
          "→",
          chip(`dp[${bits(v.next)}] = ${dp[v.next]}`, updating ? "correct" : "visited"),
        );
      if (line === 20 || line === 21)
        return row(chip("remaining"), chip(bits(v.remaining), "visited"));
      if (line === 22 || line === 23)
        return row(chip(bits(v.remaining), "visited"), chip("bit = " + bits(v.bit), "current"));
      if (line === 24) return row(chip(bits(v.bit), "current"), "→", chip(label(node), "current"));
      if (line === 26) return row(chip(label(node), "correct"), t("Đủ điều kiện", "Ready"));
      if (inspecting) return row(chip(label(node), "current"), "→", chip(`#${order.length + 1}`));
      return row(chip(`dp[${bits(mask)}] = ${current}`, "visited"));
    }
    return dag + slots + detail();
  }

  function prefixBits(v, t, predict) {
    const { line, branch, locals: x, final } = v;
    const s = v.args[0];
    const finished = final || (line === 6 && !branch);
    const reading = (line === 6 && branch) || line === 7;
    const active = finished ? -1 : (x.i ?? -1);
    const length = finished ? s.length : active < 0 ? 0 : active + (reading ? 0 : 1);
    const tested = finished || line === 12 || line === 13;
    const decided = finished ? s.length : Math.max(0, active + (tested ? 1 : 0));
    const diff = x.diff ?? 0,
      ones = (length + diff) / 2,
      zeros = length - ones;

    // Each input position is used exactly once, including repeated bits.
    // Alternate as long as possible, then mark the identical neighbors.
    const byBit = [[], []];
    for (let i = 0; i < length; i++) byBit[Number(s[i])].push(i);
    const order = [],
      used = [0, 0];
    let bit = ones === zeros ? Number(s[0]) : Number(ones > zeros);
    for (let i = 0; i < length; i++) {
      if (used[bit] === byBit[bit].length) bit = 1 - bit;
      order.push(byBit[bit][used[bit]++]);
      bit = 1 - bit;
    }
    const spacing = 64,
      width = Math.max(430, spacing * s.length + 22);
    const at = (i) => width / 2 + (i - (s.length - 1) / 2) * spacing;
    let body = "",
      running = 0;
    const validEnds = [];
    for (let i = 0; i < s.length; i++) {
      const here = i === active;
      if (i < decided) {
        running += s[i] === "1" ? 1 : -1;
        const ok = Math.abs(running) <= 1;
        if (ok) validEnds.push(i + 1);
        body += mark(at(i), 20, ok ? "✓" : "✕", ok ? "correct" : "invalid", 19);
      } else body += mark(at(i), 20, here ? "▼" : i + 1, here ? "current" : "", 14);
      body += tile(at(i), 53, s[i], here ? "current" : i < length ? "visited" : "", here, 47);
      if (i >= length) body += tile(at(i), 161, "?", "", false, 47);
    }
    order.forEach((source, i) => {
      const clash = i > 0 && s[order[i - 1]] === s[source];
      const tone = tested ? (clash ? "invalid" : "correct") : "current";
      const a = at(source),
        b = at(i);
      const d = `M${a} 79 C${a} 108 ${b} 106 ${b} 133 m-5 -6 l5 6 5 -6`;
      body += `<g data-bit-source="${source}">${stroke(d, source === active ? "current" : "visited")}
        ${tile(b, 161, s[source], tone, false, 47)}</g>`;
      if (clash && tested) body += mark(b - spacing / 2, 167, "×", "invalid", 20);
    });
    const board = sketch(
      width,
      190,
      body,
      t("Tiền tố và thứ tự sau khi xếp lại", "Prefix and rearranged bits"),
    );
    const count = row(
      chip(t(`${zeros} số 0`, `Zeros = ${zeros}`), "visited"),
      chip(t(`${ones} số 1`, `Ones = ${ones}`), "visited"),
      chip(`${t("Đã đếm", "Count")} = ${x.ans}`, final ? "best" : ""),
    );
    if (predict)
      return (
        board +
        row(t("Xếp lại", "Rearrange"), chip("0101…", "correct"), t("hoặc", "or"), chip("1010…", "correct"))
      );
    const ok = Math.abs(diff) <= 1;
    const signed = (d) => (d > 0 ? "+" + d : String(d));
    const status = tested ? (ok ? "correct" : "invalid") : "current";
    let scale = stroke("M30 26 H386", "visited");
    for (let i = -3; i <= 3; i++) {
      const a = 208 + 56 * i;
      const here = Math.min(3, Math.max(-3, diff)) === i;
      const tone = here ? status : Math.abs(i) <= 1 ? "correct" : "";
      scale +=
        `<rect x="${a - 24}" y="9" width="48" height="34" rx="9" ${state(tone)}/>` +
        mark(a, 32, here ? signed(diff) : i === -3 ? "≤−3" : i === 3 ? "≥3" : signed(i), tone, 15);
      if (here) scale += mark(a, 61, "▲", status, 19);
    }
    const gauge = sketch(416, 65, scale, t("Chênh lệch số 1 trừ số 0", "Number of ones minus zeros"));
    let detail = math("diff =", `${ones} − ${zeros} =`, chip(signed(diff), status));
    if (finished) {
      detail = row(
        t("Độ dài hợp lệ", "Valid lengths"),
        ...validEnds.slice(0, 7).map((n) => chip(n, "correct")),
        validEnds.length > 7 ? "…" : "",
      );
    } else if (reading) detail = row(`s[${active}]`, "→", chip(x.bit, "current"));
    else if (tested)
      detail = math(
        `|${ones} − ${zeros}| = ${Math.abs(diff)} ${ok ? "≤" : ">"} 1`,
        "→",
        chip(ok ? "+1" : "+0", status),
      );
    else if (x.diff == null) detail = row("ans = 0");
    return board + gauge + count + detail;
  }

  // Shared numeric lanes keep indices aligned while a trace moves forward or back.
  function lessonLane(items, tone, focus = -1, caption = () => "", heading = "") {
    const pitch = Math.max(items.length >= 9 ? 41 : 54, ...items.map((x) => String(x).length * 10 + 16));
    const w = Math.max(426, items.length * pitch + 8);
    const content = items
      .map((value, i) => {
        const x = w / 2 + (i - (items.length - 1) / 2) * pitch;
        return tile(x, 27, value, tone(i), i === focus, pitch - 7) + mark(x, 70, caption(i), tone(i), 13);
      })
      .join("");
    return sketch(w, 78, content, heading || items.join(" · "));
  }
  const gainLabel = (x) => (x > 0 ? "+" + x : String(x));
  function monstersBoard(v, t, predict) {
    const { line, locals: x, final, branch } = v;
    const [monsters, boosts] = v.args;
    const setup = predict || line <= 10;
    const fighting = line >= 13 && line <= 17;
    const active = fighting && line !== 17 && !(line === 13 && !branch) ? x.i : -1;
    const verdict = line === 14 || line === 15 || line === 16;
    const won = line === 17 || line === 23 || (line === 22 && branch);
    const lost = line === 25 || (line === 22 && !branch);
    const w = Math.max(426, 112 * monsters.length + 32);
    const at = (i) => w / 2 + (i - (monsters.length - 1) / 2) * 112;
    const delta = setup && !predict && line >= 4 && line <= 7;
    const summed = line === 9 && branch ? x.i - 1 : line === 10 ? x.i : monsters.length - 1;
    const bonus = predict
      ? monsters.map((_, i) => boosts.reduce((s, [l, r, b]) => s + (l <= i && i <= r ? b : 0), 0))
      : x.bonus;
    let body = stroke(`M${at(0)} 92H${at(monsters.length - 1)}`, "", true);
    monsters.forEach((m, i) => {
      const focus = i === active;
      const tone = final
        ? "best"
        : focus
          ? verdict
            ? line === 15 || (line === 14 && branch)
              ? "invalid"
              : "correct"
            : "current"
          : i < active || won ? "correct" : "";
      const col = at(i);
      const boost = bonus?.[i];
      const boosted = i === x.i && line === 10;
      body += `<g transform="translate(${col} 92)" ${state(tone)} ${focus ? "data-ls-focus" : ""}>
     <path d="M-30 -13L-39 -40L-15 -28 M30 -13L39 -40L15 -28" fill="var(--state-bg,var(--ls-bg))" stroke="var(--state-line,var(--ls-line))" stroke-width="2"/>
     <rect x="-41" y="-28" width="82" height="64" rx="22"/>
     <path class="ls-link" d="M-23 -14l12 5 M23 -14l-12 5"/>
     ${mark(0, 22, m, "", Math.min(20, 114 / String(m).length))}</g>`;
      body += mark(col, 153, "#" + i, tone, 14);
      if (!delta && boost != null && i <= summed)
        body += mark(col, 30, "⚡ " + gainLabel(boost), boosted ? "current" : boost ? "visited" : "", 14);
    });
    if (delta && x.left != null)
      body +=
        stroke(`M${at(x.left) - 30} 38v-10H${at(x.right) + 30}v10`, "current") +
        mark((at(x.left) + at(x.right)) / 2, 19, "+" + x.value, "current");
    const scene = sketch(w, 164, body, t("Sức quái và điểm cộng", "Monster cost and bonus"));
    if (predict) return scene + row(chip("⚡ " + t("Chỉ dùng khi so sức", "Only for the check"), "visited"));
    if (setup)
      return (
        scene +
        (bonus
          ? row(
              delta ? "Δ" : "⚡",
              strip(bonus.slice(0, delta ? undefined : summed + 1).map(gainLabel), (i) =>
                (line === 6 && i === x.left) || (line === 7 && i === x.right + 1) || (line === 10 && i === x.i)
                  ? "current"
                  : "visited",
              ),
            )
          : "")
      );
    if (final) return scene + math(t("Sức tối thiểu", "Minimum power"), chip(v.result, "best"));
    const range =
      x.lo == null
        ? ""
        : row(
            x.lo <= x.hi ? chip(`[${x.lo}, ${x.hi}]`) : "",
            x.mid != null && line !== 20
              ? chip(t("Thử ", "Try ") + x.mid, won ? "correct" : lost ? "invalid" : "current")
              : "",
            v.best != null ? chip("✓ " + v.best, "best") : "",
          );
    if (active < 0) return scene + range;
    const power = line === 16 ? v.before : x.power;
    const enough = power + x.bonus[active] >= x.cost;
    return (
      scene +
      math(
        chip(power, "current"),
        "+",
        chip("⚡ " + x.bonus[active], "visited"),
        verdict ? (enough ? "≥" : "<") : "?",
        chip(x.cost, verdict ? (enough ? "correct" : "invalid") : ""),
      ) +
      (line === 16 ? row(`max(0, ${power} − ${x.cost})`, "→", chip(x.power, "correct")) : "") +
      range
    );
  }
  function pairBoard(v, t, predict) {
    const { line, locals: x, branch, best, final } = v;
    const a = v.args[0];
    const selecting = line === 8 && branch;
    const pair = final ? best : line >= 9 && line <= 14 && (line !== 9 || branch) ? x : null;
    const first = pair?.i ?? (selecting ? x.i : -1);
    const input = lessonLane(
      a,
      (i) => (i === first || i === pair?.j ? (final ? "best" : "current") : ""),
      first,
      (i) => (i === first ? "i" : i === pair?.j ? "j" : i),
    );
    if (predict)
      return (
        input + math(chip("nums[i] ÷ GCD", "current"), "×", chip("nums[j] ÷ GCD", "current"), "→", chip("?", "best"))
      );
    const record = best ? row(chip(`${a[best.i]} & ${a[best.j]}`, "best"), "→", chip(best.score, "best")) : "";
    if (!pair) return input + record;
    const g = line >= 10 ? pair.g : null;
    let body = "";
    [a[first], a[pair.j]].forEach((n, r) => {
      const y = 44 + r * 62;
      body += mark(35, y + 5, n, "current", 14);
      const groups = g ? n / g : 1;
      const shown = Math.min(groups, 10),
        pitch = 244 / shown;
      for (let k = 0; k < shown; k++) {
        const center = 72 + pitch * (k + 0.5);
        if (groups > shown && k === shown - 2) {
          body += mark(center, y + 4, "…");
          continue;
        }
        body += `<rect ${state(g ? "visited" : "")} x="${center - pitch / 2 + 2}" y="${y - 19}" width="${pitch - 4}" height="38" rx="5"/>`;
        body += mark(
          center,
          y + 5,
          g ?? "?",
          g ? "visited" : "",
          Math.min(16, ((pitch - 6) * 1.5) / String(g ?? "?").length),
        );
      }
      body +=
        mark(334, y + 5, "→") +
        mark(382, y + 6, line >= 11 + r ? groups : "?", line >= 11 + r ? "correct" : "", 18);
    });
    return (
      input +
      sketch(426, 136, body, t("Chia thành các nhóm bằng nhau", "Divide into equal groups")) +
      math(
        chip("GCD = " + (g ?? "?"), "visited"),
        line >= 13
          ? chip(
              `${pair.left} × ${pair.right} = ${pair.score}`,
              line === 14 && best.score > pair.score ? "visited" : "correct",
            )
          : "",
      ) +
      record
    );
  }
  function ratioBoard(v, t, predict) {
    const { line, locals: x, branch, final } = v;
    const [a, p, q] = v.args;
    const running = line >= 7 && line <= 12 && (line !== 7 || branch);
    const i = running ? x.i : -1,
      j = running ? x.j : -1;
    const tested = line === 11 || line === 12;
    const pass = line === 12 || (line === 11 && branch);
    const tone = tested ? (pass ? "correct" : "invalid") : "current";
    const array = lessonLane(
      a,
      (k) =>
        running && i <= k && k <= j ? tone : !running && line === 5 && branch && x.i === k ? "current" : "",
      j,
      (k) => (a[k] % 2 ? t("Lẻ", "Odd") : t("Chẵn", "Even")),
    );
    // One square per subarray, indexed by its two endpoints.
    const cell = 32,
      w = Math.max(426, a.length * cell + 60),
      left = (w - cell * a.length) / 2 + 12;
    let body = "",
      odd;
    for (let u = 0; u < a.length; u++) {
      const y = 50 + u * cell;
      body += mark(left - 29, y + 5, u, "", 13) + mark(left + cell * u, 20, u, "", 13);
      odd = 0;
      for (let z = u; z < a.length; z++) {
        odd += a[z] % 2;
        const active = i === u && j === z;
        const known =
          final ||
          (x.i != null &&
            (u < x.i ||
              (u === x.i &&
                ((running && (z < j || (z === j && tested))) ||
                  (line === 7 && !branch) ||
                  (line === 5 && !branch)))));
        const ok = odd > 0 && (z - u + 1 - odd) * q <= odd * p;
        const color = known ? (ok ? "correct" : "invalid") : active ? "current" : "";
        const cx = left + z * cell;
        body += `<g ${state(color)} ${active ? "data-ls-focus" : ""}><rect x="${cx - 13}" y="${y - 13}" width="26" height="26" rx="6"/>${mark(cx, y + 5, known ? (ok ? "✓" : "×") : active ? "?" : "·")}</g>`;
      }
    }
    const check = tested
      ? x.odd === 0
        ? t("Không có số lẻ", "No odd values")
        : `${x.even} × ${q} ${pass ? "≤" : ">"} ${x.odd} × ${p}`
      : `${t("Chẵn / lẻ", "Even / odd")} ≤ ${p}/${q}`;
    return (
      array +
      row(chip(check, tested ? tone : ""), !predict ? chip("✓ " + x.ans, final ? "best" : "visited") : "") +
      sketch(
        w,
        38 + cell * a.length,
        body,
        t("Đầu trái theo hàng, đầu phải theo cột", "Rows are starts, columns are ends"),
      ) +
      row(t("↓ Đầu trái  ·  → Đầu phải", "↓ Start  ·  → End"))
    );
  }
  function shiftsBoard(v, t, predict) {
    const { line, locals: x, final, shift, before, branch } = v;
    const [tasks, shifts] = v.args;
    const prefix = [0];
    for (const n of tasks) prefix.push(prefix.at(-1) + n);
    const done =
      final || line === 14 || line === 15 || (line === 10 && !branch)
        ? before + (shifts[shift] ?? 0)
        : (x.done ?? 0);
    const m = tasks.length,
      w = Math.max(426, 90 * m + 22),
      pitch = (w - 22) / m;
    let body = "";
    tasks.forEach((n, i) => {
      const x0 = 11 + i * pitch;
      const amount = Math.min(n, Math.max(0, done - prefix[i]));
      const tone = amount === n ? "correct" : amount ? "current" : "";
      const mid = [19, 20, 21, 23].includes(line) && x.mid === i;
      body += `<g ${state(mid ? "current" : tone)} ${mid ? "data-ls-focus" : ""}><rect x="${x0 + 4}" y="48" width="${pitch - 8}" height="56" rx="8" style="fill:var(--ls-bg)"/>`;
      if (amount)
        body += `<rect x="${x0 + 7}" y="51" width="${((pitch - 14) * amount) / n}" height="50" rx="6" style="stroke:none;fill:var(--state-line);opacity:.33"/>`;
      body +=
        mark(x0 + pitch / 2, 30, mid ? "mid ↓" : "#" + i) +
        mark(
          x0 + pitch / 2,
          82,
          `${amount}/${n}`,
          "",
          Math.min(18, ((pitch - 12) * 1.45) / (String(amount).length + String(n).length + 1)),
        ) +
        "</g>";
      if (x.prefix?.[i + 1] != null && !predict)
        body += mark(x0 + pitch / 2, 129, x.prefix[i + 1], "visited", 13);
    });
    return (
      row(
        t("Ca", "Shifts"),
        strip(shifts, (k) => (k === shift && !final ? "current" : k < shift || final ? "visited" : "")),
      ) +
      sketch(w, 143, body, t("Tiến độ từng việc", "Work completed per task")) +
      (shift >= 0 && !final
        ? math(
            chip(before, "visited"),
            "+",
            chip(shifts[shift], "current"),
            "→",
            line === 10 && branch ? "?" : done,
            done >= prefix.at(-1) ? chip("↺ " + t("Ca sau", "Next shift"), "correct") : "",
          )
        : "") +
      row(
        t("Còn lại", "Unfinished"),
        strip(
          shifts.map((_, i) => x.ans?.[i] ?? "?"),
          (i) => (x.ans?.[i] != null ? (final ? "best" : "correct") : ""),
        ),
      )
    );
  }

  function fenwickBoard(v, t, predict) {
    const {
      nums,
      a,
      b,
      weights,
      pref,
      values,
      bit,
      phase,
      rank,
      queryIndex,
      queryPath,
      updatePath,
      eligiblePrefixIndices: eligible,
      currentPrefixIndex: p,
      currentNumIndex: i,
    } = v;
    if (phase === "invalid") return row(chip(t("Cần số nguyên dương", "Use positive integers"), "invalid"));
    const finish = phase === "done";
    const active = p >= 0 && rank != null && v.seen != null;
    const input = lessonLane(
      nums,
      (k) => (k === i ? "current" : weights[k] != null ? "visited" : ""),
      i,
      (k) => (weights[k] != null ? gainLabel(weights[k]) : ""),
    );
    const rule = row(chip(t("Chẵn", "Even") + " +" + b), chip(t("Lẻ", "Odd") + " −" + a));
    if (predict) return input + rule;
    const prefix = lessonLane(
      pref,
      (k) =>
        k === p && !finish
          ? "current"
          : eligible.includes(k)
            ? "correct"
            : k < v.seen || finish
              ? "visited"
              : "",
      p,
      (k) => "P" + k,
    );
    if (!values.length) return input + rule + prefix;
    const pitch = Math.max(55, ...values.map((x) => String(x).length * 9 + 7)),
      w = Math.max(426, pitch * values.length + 14);
    const at = (k) => w / 2 + (k - (values.length + 1) / 2) * pitch;
    const updating = phase.startsWith("update");
    const path = updating ? updatePath : queryPath;
    const level = (k) => Math.log2(k & -k);
    const bottom = 55 + Math.floor(Math.log2(values.length)) * 36;
    const y = (k) => bottom - level(k) * 36;
    let edges = "",
      nodes = "";
    values.forEach((value, i) => {
      const k = i + 1,
        parent = k + (k & -k);
      if (parent <= values.length)
        edges += stroke(
          `M${at(k)} ${y(k)}L${at(parent)} ${y(parent)}`,
          path.includes(k) && path.includes(parent) ? "visited" : "",
        );
      const current =
        !finish &&
        (updating ? updatePath.at(-1) === k : phase.startsWith("query") ? queryIndex === k : rank === k);
      const tone = current ? "current" : path.includes(k) ? "visited" : bit[i] ? "correct" : "";
      nodes +=
        `<g ${state(tone)} ${current ? "data-ls-focus" : ""}><circle cx="${at(k)}" cy="${y(k)}" r="18"/>${mark(at(k), y(k) + 5, bit[i] ?? "·")}</g>` +
        mark(at(k), bottom + 43, "#" + k, "", 12) +
        mark(at(k), bottom + 65, value, rank === k ? "visited" : "", 14);
    });
    const count =
      active && v.smaller != null && !finish ? chip(`${p} − ${v.smaller} = +${v.added}`, "correct") : "";
    return (
      prefix +
      sketch(w, bottom + 77, edges + nodes, t("Cây Fenwick theo hạng", "Fenwick tree by rank")) +
      row(
        phase.startsWith("query") ? chip("Σ " + v.queryTotal, "visited") : count,
        chip("✓ " + v.ans, finish ? "best" : "visited"),
      )
    );
  }
  function discountBoard(v, t, predict) {
    const { line, locals: x, final, branch } = v;
    const [prices, rates] = predict ? v.args : [x.prices, x.discounts];
    const active = line >= 7 && line <= 10 && (line !== 7 || branch);
    const paid = final || (line === 7 && !branch) ? prices.length : active ? x.i + Number(line === 10) : 0;
    const n = Math.max(prices.length, rates.length);
    let body = "";
    for (let i = 0; i < n; i++) {
      const y = i * 56 + 29,
        here = active && x.i === i;
      const tone = here ? "current" : i < paid ? "visited" : "";
      const rate = rates[i] ?? 0;
      const known = i < paid || (here && line >= 9);
      if (prices[i] != null) body += tile(62, y, prices[i], tone, here, 92);
      if (i < rates.length || (i < prices.length && !predict && line >= 4))
        body += `<g ${state(tone)}><path d="M133 ${y}l19 -19h76v38h-76Z" fill="var(--state-bg,var(--ls-bg))" stroke="var(--state-line,var(--ls-line))" stroke-width="2"/><circle cx="150" cy="${y}" r="3"/>${mark(191, y + 5, "−" + rate + "%")}</g>`;
      if (prices[i] == null || line < 4 || predict) continue;
      body +=
        mark(261, y + 5, "→") +
        tile(
          347,
          y,
          known ? (prices[i] * (100 - rate)) / 100 : "?",
          known ? (final ? "best" : "correct") : "",
          false,
          114,
        );
    }
    return (
      sketch(426, 56 * n + 4, body, t("Giá, mã giảm, tiền trả", "Price, coupon, amount due")) +
      row(t("Tổng", "Total"), chip(predict ? "?" : (x.total ?? 0) / 100, final ? "best" : "visited"))
    );
  }
  // Use a rooted layout that keeps the same coordinates when the BFS source changes.
  function groupTreeBoard(v, t, predict) {
    const { line, locals: x, final, branch } = v;
    const levels = v.id === 4015;
    const n = levels ? v.args[0].length : v.args[0];
    const edges = levels ? v.args[0].slice(1).map((p, i) => [p, i + 1]) : v.args[1];
    const vals = v.args[levels ? 1 : 2];
    const graph = seq(n).map(() => []);
    for (const [a, b] of edges) {
      graph[a].push(b);
      graph[b].push(a);
    }
    const parent = [-1],
      depth = [0],
      order = [0],
      layers = [];
    for (const u of order) {
      (layers[depth[u]] ??= []).push(u);
      for (const z of graph[u])
        if (z !== parent[u]) {
          order.push(z);
          parent[z] = u;
          depth[z] = depth[u] + 1;
        }
    }
    const pitch = Math.max(78, ...vals.map((x) => String(x).length * 10 + 26));
    const w = Math.max(426, Math.max(...layers.map((a) => a.length)) * pitch + 90);
    const pos = Array(n);
    layers.forEach((layer, d) =>
      layer.forEach((u, i) => (pos[u] = [45 + w / 2 + (i - (layer.length - 1) / 2) * pitch, 42 + d * 90])),
    );
    const active = levels ? line >= 12 && line <= 14 && (line !== 12 || branch) : line >= 15 && line <= 21;
    const path = new Set();
    if (!levels && active) {
      let a = x.node,
        b = x.start;
      while (a !== b) {
        if (depth[a] < depth[b]) [a, b] = [b, a];
        path.add(a);
        a = parent[a];
      }
      path.add(a);
    }
    let body = "";
    for (const [a, b] of edges) {
      const current = path.has(a) && path.has(b);
      const saved = levels ? x.children?.[a]?.includes(b) : x.graph?.[a]?.includes(b);
      body += stroke(`M${pos[a]}L${pos[b]}`, current ? "current" : saved ? "visited" : "", !saved);
    }
    const weighted = levels && (line === 20 || (line === 19 && branch));
    layers.forEach((layer, d) => {
      const weight = layers.length - d;
      if (levels)
        body += mark(
          40,
          46 + d * 90,
          line >= 19 ? "× " + weight : "L" + (d + 1),
          weighted && weight === x.weight ? "current" : final ? "best" : "",
          16,
        );
      layer.forEach((u) => {
        const [cx, cy] = pos[u];
        const here = active && u === x.node;
        const tone = final
          ? "best"
          : here
            ? line === 17 || line === 13
              ? "correct"
              : "current"
            : levels
              ? (weighted && x.weight === weight) || x.level?.includes(u)
                ? "current"
                : x.sums?.length > d
                  ? "visited"
                  : ""
              : u === x.start
                ? "current"
                : path.has(u)
                  ? "visited"
                  : "";
        body += `<g ${state(tone)} ${here ? "data-ls-focus" : ""}><rect x="${cx - pitch / 2 + 6}" y="${cy - 28}" width="${pitch - 12}" height="56" rx="17"/>${mark(cx, cy - 7, "#" + u, "", 12)}${mark(cx, cy + 15, (levels ? "" : "G") + vals[u], "", Math.min(16, 88 / String(vals[u]).length))}</g>`;
      });
    });
    const scene = sketch(w, layers.length * 90 - 6, body, t("Cây theo tầng", "Tree by level"));
    if (predict) return scene;
    if (levels)
      return (
        scene +
        row(
          ...(x.sums || []).map((s, d) =>
            chip(
              line >= 19 ? `${s} × ${layers.length - d}` : s,
              weighted && x.weight === layers.length - d ? "current" : "visited",
            ),
          ),
          chip("Σ " + (x.ans ?? 0), final ? "best" : "correct"),
        )
      );
    return (
      scene +
      row(
        active
          ? chip(
              `#${x.start} → #${x.node} · ${x.distance}`,
              line === 17 ? "correct" : line === 16 && !branch ? "invalid" : "current",
            )
          : "",
        chip("Σ " + (x.answer ?? 0), final ? "best" : "visited"),
      )
    );
  }
  function twinSquares(v, t, predict) {
    const { tiles, pair, active, neighbors, cut, axis, answer } = v;
    const rows = tiles.length,
      cols = tiles[0].length;
    const s = 50,
      w = Math.max(422, s * cols + 24),
      left = (w - cols * s) / 2,
      top = 13;
    let body = "";
    tiles.forEach((row, r) =>
      [...row].forEach((value, c) => {
        const here = active && active[0] === r && active[1] === c;
        const near = neighbors.some(([y, x]) => y === r && x === c);
        const square = pair.findIndex(
          (p) => r >= p.row && c >= p.col && r < p.row + p.side && c < p.col + p.side,
        );
        const tone =
          square >= 0
            ? answer != null
              ? "best"
              : square
                ? "correct"
                : "visited"
            : here
              ? value === "0"
                ? "invalid"
                : "current"
              : near
                ? "visited"
                : "";
        const idx = axis === "row" ? r * cols + c : c * rows + r;
        const dp = v.table?.[idx];
        const x = left + c * s + 25,
          y = top + r * s + 25;
        body += `<g ${state(tone)} ${here ? "data-ls-focus" : ""}><rect x="${x - 22}" y="${y - 22}" width="44" height="44" rx="7" opacity="${value === "0" ? 0.35 : 1}"/>${mark(x, y + 5, value === "0" ? "·" : "1", "", 17)}${dp && dp !== "." ? mark(x + 13, y - 9, parseInt(dp, 36), "", 10) : ""}</g>`;
      }),
    );
    for (const p of pair)
      body += `<rect ${state(answer != null ? "best" : "correct")} x="${left + p.col * s}" y="${top + p.row * s}" width="${p.side * s}" height="${p.side * s}" rx="9" style="fill:none;stroke-width:3"/>`;
    if (cut)
      body += stroke(
        cut.axis === "row"
          ? `M${left - 10} ${top + s * cut.at}h${cols * s + 20}`
          : `M${left + s * cut.at} 4v${rows * s + 18}`,
        "current",
        true,
      );
    const scene = sketch(w, rows * s + 26, body, t("Hai hình vuông rời nhau", "Two disjoint squares"));
    if (predict) return scene;
    const detail = cut
      ? row(
          chip(`min(${cut.before}, ${cut.after}) = ${cut.side ?? "?"}`, "current"),
          cut.side != null ? chip(`${cut.side}² = ${cut.side ** 2}`, answer != null ? "best" : "correct") : "",
        )
      : v.values
        ? row(chip(`1 + min(${v.values.join(", ")}) = ${v.size ?? "?"}`, "current"))
        : "";
    return (
      scene +
      detail +
      row(
        chip("↕ " + (v.horizontal ?? "·"), axis === "row" ? "current" : "visited"),
        chip("↔ " + (v.vertical ?? "·"), axis === "col" ? "current" : "visited"),
        answer != null ? chip("max = " + answer, "best") : "",
      )
    );
  }
  function peaksBoard(v, t, predict) {
    const { line, locals: x, final, branch } = v;
    const a = x.nums;
    const query = line >= 4 && line <= 16 && (line !== 4 || branch);
    const update = query && x.kind === 2;
    const scan = line >= 11 && line <= 14 && (line !== 11 || branch);
    const pitch = 58,
      w = Math.max(426, pitch * a.length + 12),
      at = (k) => w / 2 + (k - (a.length - 1) / 2) * pitch;
    const y = (k) => 173 - (a[k] * 115) / Math.max(1, ...a);
    let body = stroke(a.map((_, i) => (i ? "L" : "M") + at(i) + " " + y(i)).join(" "), "visited");
    a.forEach((value, i) => {
      const peak = i > 0 && i < a.length - 1 && a[i - 1] < value && value > a[i + 1];
      const inside = query && !update && x.left <= i && i <= x.right;
      const current = update ? i === x.left : scan && i === x.i;
      const tone = current
        ? "current"
        : peak && ((inside && i > x.left && i < x.right) || !query)
          ? "correct"
          : inside
            ? "visited"
            : "";
      const h = 186 - y(i);
      body += `<g ${state(tone)} ${current ? "data-ls-focus" : ""}><rect x="${at(i) - 17}" y="${y(i)}" width="34" height="${h}" rx="6"/>${mark(at(i), y(i) - 10, value, "", 14)}${mark(at(i), 208, i, "", 12)}</g>`;
      if (peak) body += mark(at(i), y(i) - 31, "▲", tone, 14);
    });
    if (scan) body += stroke(`M${at(x.left)} 217v7H${at(x.i + 1)}v-7`, "current");
    const scene = sketch(w, 240, body, t("Đỉnh và hai hàng xóm", "Peaks and their neighbors"));
    if (predict)
      return (
        scene +
        row(...v.args[1].slice(0, 6).map(([k, l, r]) => chip(k === 1 ? `[${l}, ${r}]` : `#${l} ← ${r}`)))
      );
    const detail = update
      ? chip(`#${x.left} · ${v.before} → ${x.right}`, "current")
      : query
        ? chip(`[${x.left}, ${x.right}]`, "visited")
        : "";
    return (
      scene +
      row(
        detail,
        line === 14 ? chip(`+${x.last - x.left} → ${x.count}`, "correct") : "",
        ...x.answer.map((n) => chip(n, final ? "best" : "visited")),
      )
    );
  }

  function mergeBoard(v, t, predict) {
    const { line, locals: x, branch, final } = v;
    const [s, k] = v.args;
    const active = line >= 6 && line <= 12 && (line !== 6 || branch);
    const index = active ? x.i : -1;
    const kept = x.ans ?? [];
    const old = active && line < 12 ? x.last[x.c] : null;
    const rejected = line === 9 || (line === 8 && branch);
    const current = rejected ? "invalid" : line >= 11 ? "correct" : "current";
    const input = lessonLane(
      [...s],
      (i) => (i === index ? current : v.removed.includes(i) ? "invalid" : i < index || final ? "visited" : ""),
      index,
      (i) => v.removed.includes(i) ? "×" : i,
    );
    if (predict) return input + row(chip("k = " + k, "current"));
    const target = kept.slice();
    if (active && line < 11) target.push(x.c);
    const last = target.length - 1;
    const output = lessonLane(
      target,
      (i) => (final ? "best" : i === last && active ? current : i === old ? "visited" : "correct"),
      last,
      (i) => (i === old ? "last" : i === last && active ? "cur" : i),
    );
    return (
      input +
      row(
        chip("k = " + k),
        old != null && line >= 7 ? chip(`${x.cur} − ${old} = ${x.cur - old}`, current) : "",
        active ? chip(rejected ? "×" : line >= 11 ? "✓" : "↓", current) : "↓",
      ) +
      output
    );
  }
  function liftBoard(v, t, predict) {
    const { locals: x, line, final, branch } = v;
    const dp = v.id === 4023;
    const n = v.args[0],
      requests = v.args.at(-1),
      start = dp ? v.args[1] : 0;
    const points = dp ? x.points : [...new Set([0, ...requests])].sort((a, b) => a - b);
    const floors = n <= 9 ? seq(n).reverse() : [...points].reverse();
    const stops =
      dp && x.left != null
        ? points.slice(x.left, x.right + 1)
        : dp
          ? [start]
          : [0, ...requests.slice(0, Math.max(0, v.move + Number(line >= 9 || (line === 6 && !branch))))];
    const left = dp && line >= 18 && line <= 20;
    const right = dp && line >= 23 && line <= 25;
    const from = dp ? (x.position ?? points[x.side === 1 ? x.right : x.left] ?? start) : x.position;
    const to = dp
      ? left
        ? points[x.left - 1]
        : right
          ? points[x.right + 1]
          : null
      : !final && !(line === 6 && !branch)
        ? x.floor
        : null;
    const route = dp ? (final ? v.route : [start]) : [0, ...requests];
    const pos = (f) => floors.indexOf(f) * 43 + 28;
    const height = floors.length * 43 + 16;
    let body = `<rect x="115" y="6" width="80" height="${height - 12}" rx="10"/>`;
    floors.forEach((f) => {
      const here = f === from && !final,
        served = stops.includes(f) || final;
      const tone =
        final && requests.includes(f)
          ? "best"
          : here
            ? "current"
            : served
              ? "correct"
              : requests.includes(f)
                ? "visited"
                : "";
      body += mark(56, pos(f) + 5, f, tone, 14) + stroke(`M88 ${pos(f) + 20}H336`, "", true);
      if (requests.includes(f)) body += mark(306, pos(f) + 6, served ? "✓" : "●", tone, 19);
      if (here)
        body += `<g ${state("current")} data-ls-focus><rect x="125" y="${pos(f) - 16}" width="60" height="32" rx="4"/>${stroke(`M155 ${pos(f) - 14}v28`, "current")}</g>`;
    });
    if (to != null && to !== from) {
      const sign = pos(to) > pos(from) ? 1 : -1;
      body += stroke(`M225 ${pos(from)}V${pos(to)}m-6 ${-sign * 8}l6 ${sign * 8}l6 ${-sign * 8}`, "current");
    }
    if (final) {
      const dx = 176 / Math.max(1, route.length - 1);
      route.forEach((f, i) => {
        if (i) body += stroke(`M${112 + (i - 1) * dx} ${pos(route[i - 1])}L${112 + i * dx} ${pos(f)}`, "best");
        body += `<circle ${state("best")} cx="${112 + i * dx}" cy="${pos(f)}" r="6"/>`;
      });
    }
    let detail = "";
    if (dp && x.remaining != null)
      detail = row(
        chip(t("Chờ ", "Waiting ") + x.remaining, "visited"),
        left || right ? chip(`${x.travel} × ${x.remaining} = ${x.travel * x.remaining}`, "current") : "",
        x.best != null ? chip("min " + x.best, "best") : "",
      );
    if (!dp && !predict && !final)
      detail = row(
        line >= 7 ? chip(`|${x.floor} − ${v.from}| = ${x.distance}`, "current") : "",
        chip("Σ " + (x.answer ?? 0), "visited"),
      );
    return (
      row(
        ...(dp && !final ? requests : route)
          .slice(0, 16)
          .map((f, i) =>
            chip(
              f,
              final
                ? "best"
                : dp
                  ? stops.includes(f)
                    ? "correct"
                    : ""
                  : i === v.move + 1
                    ? "current"
                    : i <= v.move
                      ? "visited"
                      : "",
            ),
          )
          .flatMap((c, i) => (i && (!dp || final) ? ["→", c] : [c])),
      ) +
      sketch(390, height, body, t("Các tầng thang máy", "Elevator floors")) +
      detail +
      (final
        ? row(t(dp ? "Tổng phạt" : "Quãng đường", dp ? "Total penalty" : "Distance"), chip(v.result, "best"))
        : "")
    );
  }
  function rotationBoard(v, t, predict) {
    const { locals: x, best, line, final } = v;
    const s = v.args[0],
      n = s.length;
    const k = final ? best.k : (x.k ?? 0);
    const a = [...(s.slice(k) + s.slice(0, k))];
    const pair = line >= 8 && line <= 14 && x.i < x.j;
    const w = Math.max(426, n * 52 + 16),
      at = (i) => w / 2 + (i - (n - 1) / 2) * 52;
    let body = "";
    a.forEach((c, i) => {
      const j = n - i - 1;
      const active = pair && (i === x.i || i === x.j);
      const tone = active
        ? "current"
        : final
          ? "best"
          : (line >= 8 && i < x.i) || (line >= 8 && i > x.j)
            ? "visited"
            : "";
      if (i < j)
        body += stroke(
          `M${at(i)} 97V${80 - (55 * (j - i)) / n}H${at(j)}V97`,
          active ? "current" : "",
          a[i] !== a[j],
        );
      body += tile(at(i), 122, c, tone, active, 44) + mark(at(i), 166, (i + k) % n, tone, 13);
    });
    const scene = sketch(w, 181, body, t("Cặp đối xứng sau khi xoay", "Mirrored pairs after rotation"));
    if (predict) return scene + row(chip("↶ 1"), chip("a → b → … → z → a"));
    if (final) {
      const target = a.map((c, i) => {
        const other = a[n - 1 - i];
        const gap = Math.abs(c.charCodeAt(0) - other.charCodeAt(0));
        return (gap <= 13) === (c >= other) ? c : other;
      });
      return scene + lessonLane(target, (i) => target[i] === a[i] ? "visited" : "correct", -1,
        (i) => target[i] === a[i] ? "✓" : gainLabel((target[i].charCodeAt(0) - a[i].charCodeAt(0) + 26) % 26)) +
        row(chip(`↶ ${k} · min = ${best.cost}`, "best"));
    }
    const d = pair && line >= 12 ? x.d : null;
    const wrap = d != null && d > 13;
    return (
      row(chip("↶ " + k, "current"), final ? "" : chip("Σ " + (line === 6 ? k : (x.t ?? 0)), "visited")) +
      scene +
      (d == null
        ? ""
        : row(
            chip(`${a[x.i]} ↔ ${a[x.j]}`, "current"),
            chip(`min(${d}, ${26 - d}) = ${Math.min(d, 26 - d)}`, "correct"),
            wrap ? chip("z → a", "visited") : "",
          )) +
      (best ? row(chip(`↶ ${best.k} · min = ${best.cost}`, "best")) : "")
    );
  }
  function digitBoard(v, t, predict) {
    const { line, locals: x, final } = v;
    const k = v.args[0];
    const b = x.b ?? (k <= 9 ? 0 : (x.start ?? 1));
    const blocks = predict ? [0, 1, 2] : [b];
    const dir = b % 2 === 0 ? 1 : -1;
    let out = "";
    for (const block of blocks) {
      const items = block ? seq(10).map((i) => block * 10 + (block % 2 ? 9 - i : i)) : seq(9).map((i) => i + 1);
      const focus = predict ? -1 : block === 0 ? k - 1 : (x.i ?? -1);
      out += lessonLane(
        items,
        (i) => (i === focus ? "current" : ""),
        focus,
        (i) => (i === focus ? "↓" : block % 2 ? "↘" : "↗"),
        t("Khối ", "Block ") + block,
      );
    }
    if (predict) return row(chip("k = " + k, "current")) + out;
    const num = x.num ?? (k <= 9 ? k : null);
    const slot = k <= 9 ? 0 : x.pos % x.d;
    return (
      row(
        chip("k = " + x.k, "current"),
        line >= 11 && line <= 14 ? chip(`${x.cnt} × ${x.size}`, "visited") : "",
        line >= 17 ? chip(`b = ${b} ${dir === 1 ? "↑" : "↓"}`, "visited") : "",
      ) +
      out +
      (num != null
        ? row(
            strip([...String(num)], (i) => (i === slot ? (final ? "best" : "current") : "")),
            final ? "→" + chip(v.result, "best") : "",
          )
        : "")
    );
  }

  function starCenterBoard(v, t, predict) {
    const [edges] = v.args;
    const [[a, b], second] = edges;
    // Keep the geometry fixed as the first two edges are compared.
    const hub = second.includes(a) ? a : b;
    const line = predict ? 0 : v.line;
    const chosen = line >= 7,
      comparing = line === 6;
    const leaves = edges.slice(0, 12).map(([x, y]) => (x === hub ? y : x));
    const radius = leaves.length > 8 ? 19 : leaves.length > 5 ? 24 : 28;
    const height = leaves.length <= 2 ? 100 : 282;
    const cy = height / 2;
    const points = leaves.map((_, i) => {
      const angle =
        leaves.length === 2 ? Math.PI * (i + 1) : -Math.PI / 2 + ((i - 0.5) * 2 * Math.PI) / leaves.length;
      return [232 + 158 * Math.cos(angle), cy + 104 * Math.sin(angle)];
    });
    const edgeTone = (i) => {
      if (!line || i > 1) return "";
      if (chosen) return "correct";
      if (line === 3) return i === 0 ? "current" : "";
      return i === 0 ? "visited" : "current";
    };
    const nodeTone = (x, i) => {
      if (chosen && x === hub) return v.final ? "best" : "correct";
      if (comparing && x === a) return second.includes(a) ? "correct" : "invalid";
      if (i === -1) return line === 0 ? "" : line === 3 ? "current" : "visited";
      if (chosen && i < 2) return "visited";
      return edgeTone(i);
    };
    const circle = (node, x, y, r, tone) =>
      `<g ${state(tone)} transform="translate(${x} ${y})"><circle r="${r}"/>${mark(0, 7, node, "", r > 25 ? 23 : 18)}</g>`;
    const spokes = points.map(([x, y], i) => stroke(`M232 ${cy}L${x} ${y}`, edgeTone(i))).join("");
    const nodes = points.map(([x, y], i) => circle(leaves[i], x, y, radius, nodeTone(leaves[i], i))).join("");
    const center = circle(hub, 232, cy, 32, nodeTone(hub, -1));
    const extra = edges.length - leaves.length;
    const diagram = sketch(
      464,
      height,
      spokes + nodes + center + (extra ? mark(428, 26, "+" + extra, "", 18) : ""),
      t("Hình sao", "Star graph") + " · " + edges.map((e) => e.join("–")).join(", "),
      0,
    );
    const pair = (edge, i) => math(...edge.flatMap((x, j) => [j ? "—" : "", chip(x, nodeTone(x, i))]));
    const pairs = math(pair(edges[0], 0), "·", pair(second, 1));
    if (predict) return diagram + pairs;
    let action;
    if (line === 3) action = math(chip("a = " + a, "current"), chip("b = " + b, "current"));
    else if (line === 4) action = math(t("Cạnh thứ hai", "Second edge"), chip(second.join(" — "), "current"));
    else if (comparing)
      action = math(
        chip(a, v.branch ? "correct" : "invalid"),
        v.branch ? t("có trong", "is in") : t("không có trong", "is not in"),
        chip("[" + second.join(", ") + "]", "current"),
      );
    else action = math(t("Nút chung", "Shared node"), chip(v.locals.center, v.final ? "best" : "correct"));
    return diagram + pairs + action;
  }

  function balanceBoard(v, t) {
    const {
      line,
      locals,
      ledger: { rows, index, balances, scale },
      final,
    } = v;
    if (!rows.length) return math(chip("Transactions"), "→", chip("∅", final ? "best" : ""));
    const signed = (r) => (r.type === "Deposit" ? r.amount : -r.amount);
    const fmt = (n) => n.toLocaleString("en-US");
    const focus = rows[index];
    const mathStep = focus && [4, 8, 9].includes(line);
    // A common scale keeps the bars comparable between accounts and between frames.
    const offset = (i) => 44 + i * 50;
    const label = (x, text, chosen) => mark(x, 22, text, chosen ? "current" : "", 15);
    const header =
      label(42, t("TK", "Acct"), line === 2 || line === 6) +
      label(134, t("Ngày", "Day"), line === 3 || line === 7) +
      label(244, "+ / −", line === 4) +
      label(381, t("Số dư", "Balance"), line === 9 || final);
    const body = rows
      .map((r, i) => {
        const y = offset(i) + 13;
        const active = i === index;
        const inWindow = (line === 8 || line === 9) && i <= index && r.account_id === focus.account_id;
        const done = i < balances.length;
        const tone = active ? "current" : inWindow ? "visited" : "";
        const resultTone = final ? "best" : active && done ? "correct" : done ? "visited" : "";
        const balance = balances[i];
        const delta = signed(r);
        const amount = (delta >= 0 ? "+" : "−") + fmt(Math.abs(delta));
        const bar = done ? (Math.abs(balance) / scale) * 135 : 0;
        const start = i > 0 && rows[i - 1].account_id !== r.account_id;
        const text = (x, val, max, color) =>
          mark(x, y + 6, val, color, Math.min(16, (max * 1.48) / String(val).length));
        return `<g data-account="${r.account_id}" ${active ? "data-ls-focus" : ""}>
   ${start ? stroke(`M9 ${y - 25}H465`, "", true) : ""}
   <rect ${state(tone)} x="6" y="${y - 21}" width="462" height="42" rx="9" style="stroke-width:${active ? 2 : 1}"/>
   ${text(42, "#" + r.account_id, 56, line === 2 ? "current" : tone)}
   ${text(134, r.day, 108, line === 3 || line === 7 ? "current" : tone)}
   ${text(244, amount, 95, mathStep && active ? "current" : tone)}
   ${text(381, done ? fmt(balance) : "?", 138, resultTone)}
   ${done ? `<path ${state(resultTone)} d="M314 ${y + 14}h${bar}" style="stroke:var(--state-line);stroke-width:5;stroke-linecap:round"/>` : ""}</g>`;
      })
      .join("");
    const diagram = sketch(
      474,
      33 + 50 * rows.length,
      header + body,
      t("Giao dịch", "Transactions") +
        " · " +
        rows.map((r, i) => `#${r.account_id} ${r.day} ${signed(r)} → ${balances[i] ?? "?"}`).join(", "),
      0,
    );
    let action;
    if (final) action = math(chip("✓ " + rows.length + " " + t("giao dịch", "transactions"), "best"));
    else if (line === 6)
      action = math(chip("#" + focus.account_id, "current"), t("Bắt đầu", "Start"), chip(0, "visited"));
    else if (mathStep) {
      const { delta, before, balance } = locals;
      action =
        line === 4
          ? math(chip(focus.type, "current"), "→", chip((delta >= 0 ? "+" : "") + fmt(delta), "current"))
          : math(
              chip(fmt(before), "visited"),
              delta < 0 ? "−" : "+",
              chip(fmt(Math.abs(delta)), "current"),
              "=",
              chip(line === 8 ? "?" : fmt(balance), line === 8 ? "current" : "correct"),
            );
    } else if (line === 7) action = math(chip(t("Ngày ↑", "Day ↑"), "current"));
    else action = math(chip("+ " + t("Nạp", "Deposit")), chip("− " + t("Rút", "Withdraw")));
    return diagram + action;
  }

  function pathQualityBoard(v, t, predict) {
    const {
      values,
      edges,
      source: { line },
      phase,
      budget,
      scalars: s,
      candidate: c,
      best,
      final,
    } = v;
    const measuring = !predict && line >= 10 && line <= 22;
    const route = final ? best.path : v.path.map((p) => p.node);
    const elapsed = final ? best.elapsed : (v.elapsed ?? 0);
    const score = final ? best.score : v.score;
    const blocked = phase === "prune" || line === 36;
    const undo = phase === "undo" || phase === "resume";
    const current = final ? 0 : v.active;
    const source = s.u ?? current;
    const target = c?.node ?? s.v ?? s.nxt;
    const from = line === 8 || undo ? target : source;
    const to = line === 8 || undo ? source : target;
    const trialTone = blocked
      ? "invalid"
      : phase === "allowed" || line === 21 || line === 22
        ? "correct"
        : undo
          ? "visited"
          : "current";
    const win = final || phase === "best";
    const n = values.length,
      height = n <= 2 ? 104 : n <= 4 ? 242 : 318;
    const points = values.map((_, i) => {
      if (n === 1) return [236, height / 2];
      const a = Math.PI + (2 * Math.PI * i) / n;
      return [236 + (n === 2 ? 136 : 185) * Math.cos(a), height / 2 + (height / 2 - 42) * Math.sin(a)];
    });
    const sameEdge = (a, b, u, w) => (a === u && b === w) || (a === w && b === u);
    const painted = [],
      edgeLabels = [];
    // Place the time badge off the midpoint when several roads cross.
    const roads = edges.map(([a, b, cost]) => {
      const trial = sameEdge(a, b, from, to);
      const used = route.some((node, i) => i && sameEdge(a, b, route[i - 1], node));
      const recent = !trial && !c && !win && sameEdge(a, b, route.at(-2), route.at(-1));
      const tone = trial ? trialTone : recent ? "current" : used ? (win ? "best" : "visited") : "";
      const [x, y] = points[a],
        [u, w] = points[b];
      const dx = u - x,
        dy = w - y;
      const spots = [0.5, 0.32, 0.68, 0.22, 0.78].map((f) => [x + dx * f, y + dy * f]);
      const [cx, cy] =
        spots.find(
          ([x, y]) =>
            points.every(([a, b]) => Math.hypot(a - x, b - y) > 55) &&
            painted.every(([a, b]) => Math.abs(a - x) > 48 || Math.abs(b - y) > 29),
        ) ?? spots[0];
      painted.push([cx, cy]);
      edgeLabels.push(
        `<g ${state(tone)}><rect x="${cx - 22}" y="${cy - 13}" width="44" height="26" rx="9"/>${mark(cx, cy + 5, cost + "s", "", 15)}</g>`,
      );
      let arrow = "";
      if (trial || recent) {
        const end = trial ? to : current;
        const angle = (Math.atan2(dy, dx) * 180) / Math.PI + (end === a ? 180 : 0);
        arrow = `<path ${state(tone)} transform="translate(${points[end].join(" ")}) rotate(${angle})" d="M-36 0l-13 -8v16Z" fill="var(--state-ink)"/>`;
      }
      return { tone, svg: stroke(`M${x} ${y}L${u} ${w}`, tone, trial && (undo || blocked)) + arrow };
    });
    const nodes = values
      .map((value, i) => {
        const [x, y] = points[i];
        const tone =
          win && route.includes(i)
            ? "best"
            : i === target
              ? trialTone
              : i === current || i === s.u || (predict && i === 0)
                ? "current"
                : (measuring ? Number.isFinite(v.distance[i]) : route.includes(i))
                  ? "visited"
                  : "";
        const caption = measuring ? (v.distance[i] === "∞" ? "∞" : v.distance[i] + "s") : "+" + value;
        return `<g transform="translate(${x} ${y})" ${state(tone)} data-node="${i}">
   ${i === 0 ? '<circle r="37" style="fill:none"/>' : ""}
   <circle r="32"/>${mark(0, -2, i, "", 22)}${mark(0, 18, caption, "", Math.min(16, 84 / caption.length))}</g>`;
      })
      .join("");
    const body =
      roads
        .sort((a, b) => !!a.tone - !!b.tone)
        .map((e) => e.svg)
        .join("") +
      edgeLabels.join("") +
      nodes;
    // Scale the time bar to fit the return trip, including the part beyond the limit.
    const checking = blocked || phase === "allowed";
    const needed = checking ? elapsed + c.cost + c.back : elapsed;
    const pos = (time) => 16 + (440 * time) / Math.max(needed, budget);
    const segment = (start, end, tone) =>
      end > start
        ? `<path ${state(tone)} d="M${pos(start)} ${height + 12}H${pos(end)}" style="stroke:var(--state-line,var(--ls-line));stroke-width:10"/>`
        : "";
    const timeline = !route.length
      ? ""
      : [
          segment(0, budget, ""),
          segment(0, elapsed, "visited"),
          checking
            ? segment(elapsed, elapsed + c.cost, "current") + segment(elapsed + c.cost, needed, "correct")
            : "",
          segment(budget, needed, "invalid"),
          `<path d="M${pos(budget)} ${height + 2}v20" style="stroke:var(--ls-text);stroke-width:2"/>`,
        ].join("");
    const diagram = sketch(
      472,
      height + (timeline ? 25 : 0),
      body + timeline,
      `${values.join(", ")} · ${edges.map(([a, b, c]) => a + " ↔ " + b + " (" + c + "s)").join(", ")} · ${route.join(" → ")}`,
      0,
    );
    const pointsLabel = t("điểm", "pts");
    if (predict)
      return (
        math(chip("0 → … → 0", "current"), chip("≤ " + budget + "s")) +
        diagram +
        math(chip("+", "current"), pointsLabel, "·", chip("s"), t("giây", "seconds"))
      );
    if (measuring) {
      const queue = v.heap?.map(([time, node]) => chip(node + " · " + time + "s", "visited")) ?? [];
      const update =
        s.new_time == null
          ? ""
          : chip(`${s.time} + ${s.cost} = ${s.new_time}s`, line === 20 && !v.branch ? "invalid" : trialTone);
      return (
        math("Dijkstra", chip(t("Về 0", "To 0"), "visited"), update) +
        diagram +
        (v.homeReady
          ? math(t("Thời gian ngắn nhất về 0", "Shortest return to 0"))
          : v.heap
            ? row("Heap ", ...(queue.length ? queue : [chip("∅")]))
            : "")
      );
    }
    if (!route.length) {
      const action =
        s.u != null
          ? chip(`${from} → ${to} · ${s.cost}s`, "current")
          : line <= 8
            ? chip(t("Đồ thị hai chiều", "Undirected graph"))
            : best
              ? chip("★ " + best.score, "best")
              : chip("DFS · 0", "current");
      return (
        math(action, chip("≤ " + budget + "s")) +
        diagram +
        (v.visited ? math("visited", chip(v.visited.join(" "), "visited")) : "")
      );
    }
    const header = math(
      chip(elapsed + " / " + budget + "s", blocked ? "invalid" : "current"),
      chip(score + " " + pointsLabel, "visited"),
      chip("★ " + (best?.score ?? "—"), "best"),
    );
    const trail = math(
      chip(route.join(" → "), win ? "best" : "visited"),
      c ? chip((blocked ? "✕ " : undo ? "↶ " : "→ ") + c.node, trialTone) : "",
    );
    let action = "";
    if (c) {
      if (undo || phase === "mark")
        action = math(
          chip(`visited[${c.node}] = ${v.visited[c.node]}`, "visited"),
          undo ? t("Quay lui", "Backtrack") : "",
        );
      else if (c.gain != null)
        action = math(
          c.first ? t("Lần đầu", "First visit") : t("Ghé lại", "Revisit"),
          chip("+" + c.gain, c.first ? "correct" : "visited"),
        );
      else if (!checking)
        action = math(
          chip(c.cost + "s", "current"),
          "→",
          t("Về 0", "Return to 0"),
          chip(c.back + "s", "visited"),
        );
      else {
        action = math(
          t("Đã đi + bước tới + về 0", "Elapsed + move + return"),
          chip(
            `${elapsed} + ${c.cost} + ${c.back} = ${needed}${needed > budget ? " > " : " ≤ "}${budget}s`,
            needed > budget ? "invalid" : "correct",
          ),
        );
      }
    } else if (win || phase === "home") {
      const terms = [...new Set(route)].map((i) => values[i]);
      action = math(
        chip(t("✓ Về 0", "✓ At 0"), "correct"),
        chip(terms.join(" + ") + " = " + score, win ? "best" : "visited"),
      );
    } else if (phase === "home-check") {
      const again = route.slice(0, -1).includes(current);
      action = math(
        again ? t("Ghé lại", "Revisit") : t("Lần đầu", "First visit"),
        chip("+" + (again ? 0 : values[current]), again ? "visited" : "correct"),
      );
    } else action = math(chip("↶ " + current, "visited"), t("Hết cạnh để thử", "No more edges"));
    return header + diagram + trail + action;
  }

  // Keep record trips, first visits and revisits, and the closest missed return per destination.
  function tripHighlights(trace) {
    const shown = new Set(),
      late = new Map(),
      keep = new Set();
    trace.forEach(({ pathTripsView: v }, i) => {
      const { phase, candidate: c } = v;
      if (phase === "best" || (v.source.line === 14 && !v.branch)) keep.add(i);
      if (phase === "prune") {
        const total = v.elapsed + c.cost + c.back;
        if (!late.has(c.node) || late.get(c.node).total > total) late.set(c.node, { total, i });
      }
      let key;
      if (phase === "home-check" && v.active !== 0) {
        const revisit = v.path.slice(0, -1).some((p) => p.node === v.active);
        key = `${v.active}-${revisit}`;
      } else if (phase === "home" || (phase === "undo" && v.active === 0)) key = phase;
      if (key && !shown.has(key)) {
        shown.add(key);
        keep.add(i);
      }
    });
    for (const { i } of late.values()) keep.add(i);
    return keep;
  }

  function storeCapacityBoard(v, t, predict) {
    const {
      args: [n, quantities],
      locals,
      distribution: { groups, index },
      line,
      final,
    } = v;
    const max = Math.max(...quantities);
    const { lo, hi = max, needed, q, stores } = locals;
    const cap = final ? lo : locals.cap;
    const checked = cap != null && (line === 6 || line >= 14);
    const tone = final ? "best" : checked ? (needed <= n ? "correct" : "invalid") : "current";
    const label = t("cửa hàng", "stores");
    const limit = math(chip(cap ?? "?", tone), t("món / cửa hàng", "items / store"), "·", chip(n), label);

    // Keep both bounds and the previous trial visible even when it was just ruled out.
    const ticks =
      max <= 12
        ? seq(max).map((i) => i + 1)
        : [...new Set([1, lo, cap, hi, max].filter(Boolean))].sort((a, b) => a - b);
    const dx = Math.min(max <= 12 ? 44 : 98, 470 / ticks.length);
    const ruler = ticks
      .map((value, i) => {
        const x = 238 + (i - (ticks.length - 1) / 2) * dx;
        const active = value === cap;
        const faded = !active && (value < lo || value > hi);
        const ellipsis = value - ticks[i - 1] > 1 ? mark(x - dx / 2, 25, "…") : "";
        return (
          ellipsis +
          `<g opacity="${faded ? 0.35 : 1}" ${state(active ? tone : "")}>
   <rect x="${x - dx * 0.4}" y="4" width="${dx * 0.8}" height="33" rx="9"/>
   ${mark(x, 26, value, "", 17)}</g>`
        );
      })
      .join("");

    function shop(x, load, color) {
      return `<g transform="translate(${x} 0)" ${state(color)} data-load="${load}">
   <rect x="-23" y="-16" width="46" height="40" rx="6"/>
   <path fill="var(--state-line,var(--ls-line))" d="M-22 -25H22L27 -13q-4 10 -11 3q-5 7 -11 0q-5 7 -10 0q-6 7 -11 0q-7 7 -11 -3Z"/>
   <path fill="var(--ls-bg)" d="M-14 -23h7l-1 11h-9ZM7 -23h7l3 11h-9Z"/>
   ${mark(0, 15, load, "", load >= 10000 ? 11 : load >= 1000 ? 15 : 20)}</g>`;
    }
    let used = 0;
    const rows = quantities
      .map((qty, i) => {
        const count = groups[i];
        const active = i === index;
        const color = active ? "current" : count ? "visited" : "";
        const name = i < 26 ? String.fromCharCode(65 + i) : "#" + (i + 1);
        let content = "";
        if (!count) {
          // Show the unsplit stock as individual items for small quantities.
          const unit = (j) =>
            i % 2
              ? `<circle cx="${151 + 28 * j}" r="10"/>`
              : `<rect x="${141 + 28 * j}" y="-10" width="20" height="20" rx="4"/>`;
          content = qty <= 12 ? seq(qty).map(unit).join("") : unit(0) + mark(218, 6, "× " + qty, "", 18);
        } else {
          const rest = qty - (count - 1) * cap;
          const shopColor = (j) => (used + j >= n ? "invalid" : final ? "best" : color);
          if (count <= 6)
            content = seq(count)
              .map((j) => shop(149 + 59 * j, j === count - 1 ? rest : cap, shopColor(j)))
              .join("");
          else {
            // Aggregate identical full stores, splitting at the budget boundary.
            const full = Math.min(count - 1, Math.max(0, n - used));
            const extra = count - 1 - full;
            const batch = (x, k, c) => (k ? shop(x, cap, c) + mark(x + 64, 6, "× " + k, c, 16) : "");
            content =
              batch(149, full, shopColor(0)) +
              batch(full ? 288 : 149, extra, "invalid") +
              shop(433, rest, shopColor(count - 1));
          }
          used += count;
        }
        return `<g transform="translate(0 ${76 + 68 * i})" ${active ? "data-ls-focus" : ""}>
   ${mark(48, 6, name + " × " + qty, color, qty > 9999 ? 12 : qty > 999 ? 14 : 18)}
   ${stroke("M99 0h18m-7 -7 7 7 -7 7", color)}
   <g ${state(color)}>${content}</g></g>`;
      })
      .join("");
    const emptyStores = () => {
      const icons = n <= 7
        ? seq(n).map((j) => shop(238 + (j - (n - 1) / 2) * 65, "?", "current")).join("")
        : shop(188, "?", "current") + mark(272, 6, "× " + n, "current", 19);
      return `<g transform="translate(0 28)">${icons}</g>`;
    };
    const diagram = sketch(
      476,
      58 + 68 * quantities.length,
      predict ? emptyStores() + `<g transform="translate(0 13)">${rows}</g>` : ruler + rows,
      `${n} ${label} · ${quantities.join(", ")} → ${groups.join(" + ") || "?"}`,
      0,
    );
    let detail = "";
    if (checked) {
      const total = final ? used : needed;
      detail = math(
        chip(
          `${total <= n ? "✓" : "✕"} ${total} ${total <= n ? "≤" : ">"} ${n}`,
          total <= n ? "correct" : "invalid",
        ),
        label,
        line === 15 ? chip("↓ hi = " + hi, tone) : line === 17 ? chip("↑ lo = " + lo, tone) : "",
      );
    } else if (line === 11 || line === 12) {
      const equation =
        line === 11 ? `⌈${q} / ${cap}⌉ = ${stores}` : `${needed - stores} + ${stores} = ${needed}`;
      detail = math(chip(equation, "current"), label);
    } else if (line === 7) detail = math(chip(`⌊(${lo} + ${hi}) / 2⌋ = ${cap}`, tone));
    else if (cap != null) detail = math(chip(`${needed} / ${n}`, "visited"), label);
    else if (!predict)
      detail = math(chip("lo = " + lo, "current"), locals.hi == null ? "" : chip("hi = " + hi, "current"));
    return limit + diagram + detail;
  }

  function streakDaysBoard(v, t, predict) {
    const { operation: op, activeScore: score, activeOption, points, cost, predecessor, dp, n, final } = v;
    const goal = math(t("Mục tiêu", "Target"), chip(n, "best"), t("điểm", "points"));
    // Each column is a day. A zero breaks a run, including the provisional rest at the end.
    function calendar(days, base, tentative = false, remove = false) {
      const cols = Math.min(days.length, 8);
      const gap = Math.min(75, 512 / cols);
      const height = Math.ceil(days.length / cols) * 119;
      const cells = days
        .map((p, i) => {
          const col = i % cols,
            row = Math.floor(i / cols),
            count = Math.min(cols, days.length - row * cols);
          const x = 256 + (col - (count - 1) / 2) * gap;
          const end = i === days.length - 1;
          const tone =
            remove && end ? "invalid" : p === 0 ? "" : i < base ? "visited" : final ? "correct" : "current";
          let stack = "";
          for (let j = 0; j < p; j++)
            stack += `<path d="M-14 ${74 - j * 4.6}h28" stroke="var(--state-line)" stroke-width="3.6" stroke-linecap="round"/>`;
          if (!p)
            stack = `<path d="M-5 42v20 M5 42v20" stroke="var(--state-ink,var(--ls-muted))" stroke-width="6"/>`;
          return `<g transform="translate(${x} ${row * 119 + 4})" data-day="${i + 1}" data-points="${p}" ${state(tone)}>
          <rect x="-28" width="56" height="108" rx="11" ${tentative && end ? 'stroke-dasharray="5 4"' : ""}/>
          ${mark(0, 20, `${t("N", "D")}${i + 1}`, tone, 14)}${stack}
          ${mark(0, 99, p ? `+${p}` : t("Nghỉ", "Rest"), tone, p ? 19 : 15)}
          ${remove && end ? stroke("M-22 90 L22 22", "invalid") : ""}</g>`;
        })
        .join("");
      return sketch(512, height, cells, t("Điểm từng ngày", "Points per day") + " " + days.join(", "), 0);
    }
    const earnings = (len) => seq(len).map((i) => i + 1);
    if (predict)
      return (
        goal +
        calendar([1, 2, 3, 0, 1], 0) +
        row(t("Ví dụ · Nghỉ một ngày rồi bắt đầu lại từ 1", "Example · After a rest, restart at 1"))
      );
    if (final)
      return (
        goal +
        calendar([...v.schedule.map((day) => day.points), 0], 0, true, true) +
        math(chip(dp[n], "visited"), "−", chip(1, "invalid"), "=", chip(v.answer, "best"), t("ngày", "days"))
      );
    if (!dp.length) {
      const len = v.length;
      const tooBig = op === "while-stop";
      const added = op === "append-option";
      const choices = row(
        ...v.streaks.map((s) =>
          chip(`+${s.points} · ${s.cost}${t(" ngày", "d")}`, s.length === len ? "correct" : "visited"),
        ),
      );
      if (op === "init-streaks") return goal + row("streaks", chip("∅"));
      return (
        goal +
        calendar([...earnings(len), ...(added ? [0] : [])], 0, added) +
        math(
          chip(points ?? "?", tooBig ? "invalid" : added ? "correct" : "current"),
          t("điểm", "points"),
          tooBig ? `> ${n}` : added ? `· ${cost} ${t("ngày", "days")}` : "",
        ) +
        choices
      );
    }
    const start = Math.max(0, Math.min((score ?? 0) - 5, dp.length - 9));
    const slots = dp.slice(start, start + 9);
    const table = sketch(
      512,
      93,
      slots
        .map((val, j) => {
          const i = start + j,
            x = 256 + (j - (slots.length - 1) / 2) * 54;
          const tone =
            i === score
              ? v.updated || op === "scores-end"
                ? "best"
                : "current"
              : i === predecessor
                ? "correct"
                : val !== null
                  ? "visited"
                  : "";
          return `<g ${state(tone)} data-score="${i}">${mark(x, 22, i, tone, 16)}
        <rect x="${x - 24}" y="33" width="48" height="48" rx="10"/>${mark(x, 64, val ?? "∞", tone, 20)}</g>`;
        })
        .join(""),
      "dp " + slots.map((val, i) => `${i + start} → ${val ?? "∞"}`).join(", "),
      0,
    );
    const header = math(t("Điểm", "Score"), chip(score ?? "–", "current"), "/", chip(n, "best"));
    if (activeOption < 0)
      return header + table + row("dp", t("Số ngày gồm cả ngày nghỉ cuối", "Days including the final rest"));
    const len = v.streaks[activeOption].length;
    if (op !== "relax") {
      const fits = points <= score;
      const tone = op === "option-loop" ? "current" : fits ? "correct" : "invalid";
      return (
        header +
        table +
        calendar([...earnings(len), 0], 0, true) +
        math(
          chip(`+${points}`, tone),
          op === "option-loop" ? "?" : fits ? "≤" : ">",
          score,
          "·",
          chip(cost),
          t("ngày", "days"),
        )
      );
    }
    const prefix = [];
    for (let p = predecessor; p > 0;) {
      const size = v.parent[p];
      prefix.unshift(...earnings(size), 0);
      p -= (size * (size + 1)) / 2;
    }
    const previous = v.bestBefore ?? "∞";
    return (
      header +
      table +
      calendar([...prefix, ...earnings(len), 0], prefix.length, true) +
      math(
        chip(`dp[${predecessor}] = ${dp[predecessor]}`, "correct"),
        "+",
        chip(cost, "current"),
        "=",
        chip(v.candidate, v.updated ? "correct" : ""),
      ) +
      row(`dp[${score}]`, chip(previous), "→", chip(dp[score], "best"))
    );
  }

  function videoRankingBoard(v, t, predict) {
    const { event, approach, k, ci, videoId, out, heap, ranked, chain } = v;
    const label = ["", "Min-heap", "SortedList", t("Nhóm điểm", "Score buckets")][approach];
    const queue = row(
      chip(`Top ${k}`, "best"),
      ...v.calls.map((id, i) => chip(`▶ ${id}`, ci === i ? "current" : ci !== null && i < ci ? "visited" : "")),
    );
    // During a bucket move the same ID can still be present in the old bucket.
    const scores = new Map(v.videos);
    for (const group of chain || []) for (const id of group.ids) scores.set(id, group.score);
    const active = v.scan || v.warm || videoId;
    const changed = ["bump", "add-id"].includes(event);
    const rows = [...scores];
    if (out) rows.sort(([a, x], [b, y]) => y - x || (a < b ? 1 : a > b ? -1 : 0));
    const bars = rows
      .map(([id, score], i) => {
        const pos = out?.indexOf(id) ?? -1;
        const color = pos >= 0 ? "best" : out ? "visited" : id === active ? "current" : "visited";
        const y = 26 + i * 39;
        const step = 270 / v.maxScore;
        const blocks = seq(score)
          .map(
            (j) =>
              `<rect x="${118 + j * step}" y="${y - 10}" width="${step - 3}" height="20" rx="4" ${state(id === v.bumped && j === score - 1 && !out ? "correct" : color)} style="fill:var(--state-line);stroke:none"/>`,
          )
          .join("");
        return `<g data-video="${escapeHtml(id)}" ${state(color)}>
        ${pos >= 0 ? mark(20, y + 6, `#${pos + 1}`, "best", 15) : ""}
        <rect x="43" y="${y - 15}" width="65" height="30" rx="8"/>
        <path d="M54 ${y - 6} l9 6 -9 6 Z" fill="var(--state-ink)"/>
        ${mark(83, y + 6, id, color, 16)}${blocks}${mark(410, y + 6, score, color, 18)}
        ${changed && id === videoId ? mark(451, y + 6, "+1", "correct", 17) : ""}</g>`;
      })
      .join("");
    const scoreView = rows.length
      ? sketch(480, rows.length * 39 + 13, bars, rows.map(([id, s]) => `${id} → ${s}`).join(", "), 0)
      : row(chip("∅"));
    if (predict)
      return queue + scoreView + math(chip(`▶ ${videoId}`, "current"), "+ 1", "→", chip("?", "best"));
    if (out) {
      const tie = out.some((id, i) => i > 0 && scores.get(id) === scores.get(out[i - 1]));
      return (
        queue +
        scoreView +
        row(...out.map((id, i) => chip(`#${i + 1}  ▶ ${id}`, "best"))) +
        (tie ? row(t("Bằng điểm · ID lớn hơn đứng trước", "Equal scores · larger ID first")) : "")
      );
    }
    const status =
      v.condition === null ? "" : chip(v.condition ? "True" : "False", v.condition ? "correct" : "invalid");
    let picture = "";
    if (heap?.length) {
      const xy = (i) => {
        const depth = Math.floor(Math.log2(i + 1)),
          count = 2 ** depth;
        return [(480 * (i - count + 1.5)) / count, 24 + depth * 55];
      };
      let links = "",
        nodes = "";
      heap.forEach(([score, id], i) => {
        const [x, y] = xy(i);
        if (i) links += stroke(`M${xy((i - 1) >> 1).join(" ")} L${x} ${y}`, "visited");
        const color = i === 0 && heap.length > k ? "invalid" : id === v.scan ? "current" : "visited";
        nodes += `<g ${state(color)} transform="translate(${x} ${y})"><rect x="-50" y="-17" width="100" height="34" rx="10"/>${mark(-17, 6, `▶ ${id}`, color, 15)}${mark(30, 6, score, color, 17)}</g>`;
      });
      picture = sketch(480, xy(heap.length - 1)[1] + 24, links + nodes, label, 0);
    } else if (ranked?.length) {
      const width = 480 / ranked.length;
      picture = sketch(
        480,
        72,
        ranked
          .map(([score, id], i) => {
            const color = v.res?.includes(id)
              ? "best"
              : v.movedTo === i
                ? "correct"
                : videoId === id
                  ? "current"
                  : "visited";
            return `<g ${state(color)} transform="translate(${(i + 0.5) * width} 36)">
          <rect x="-28" y="-30" width="56" height="60" rx="9"/>
          ${mark(0, -7, score, color, 18)}${mark(0, 18, `▶ ${id}`, color, 14)}</g>`;
          })
          .join(""),
        label,
        0,
      );
    } else if (chain?.length) {
      const buckets = chain
        .map(({ score, ids }, i) => {
          const color =
            i === v.nodeAt
              ? "current"
              : score === v.linked
                ? "correct"
                : i === v.curAt || i === v.nxtAt
                  ? "current"
                  : "visited";
          const name = i === v.nodeAt ? "node" : i === v.curAt ? "cur" : i === v.nxtAt ? "nxt" : "";
          return `<g transform="translate(0 ${19 + i * 36})">
          ${i ? stroke("M92 -22 v9", "visited") : ""}
          ${mark(30, 5, name, color, 14)}
          <rect x="65" y="-14" width="54" height="28" rx="8" ${state(color)}/>
          ${mark(92, 6, score ?? "∞", color, 17)}
          ${ids
            .map((id, j) => {
              const tone = v.res?.includes(id)
                ? "best"
                : v.bumped === id
                  ? i === v.curAt
                    ? "invalid"
                    : "correct"
                  : "visited";
              return `<g ${state(tone)}><rect x="${130 + j * 43}" y="-13" width="39" height="26" rx="6"/>${mark(150 + j * 43, 5, id, tone, 14)}</g>`;
            })
            .join("")}</g>`;
        })
        .join("");
      picture = sketch(480, chain.length * 36 + 4, buckets, label, 0);
    }
    let action = "";
    if (v.popped || event === "remove") {
      const [s, id] = v.popped || v.removed;
      action = chip(`− ▶ ${id} (${s})`, event === "take" ? "correct" : "invalid");
    } else if (v.making != null || v.floating != null) action = chip(`+ ${v.making ?? v.floating}`, "current");
    else if (v.ghost) action = chip(`− ${v.ghost.score}`, "invalid");
    else if (event === "add")
      action = chip(`▶ ${videoId}   ${v.movedFrom === null ? "+" : v.movedFrom} → ${v.movedTo}`, "correct");
    else if (videoId && !v.bumped) action = chip(`▶ ${videoId}  +1`, "current");
    const result = v.res
      ? row("res", ...v.res.map((id) => chip(`▶ ${id}`, "correct")), v.res.length ? "" : chip("∅"))
      : "";
    return (
      queue +
      scoreView +
      row(
        label,
        heap ? chip(`${heap.length}/${k}`, heap.length > k ? "invalid" : "visited") : "",
        status,
        action,
      ) +
      picture +
      result
    );
  }

  function houseStreetBoard(v, t, predict) {
    const { n, colors, answer, firstPair, lastPair, event } = v;
    const scan = "mirrored" in v;
    const first = scan ? v.branch === "left" : v.phase === "first";
    const last = scan ? v.branch === "right" : v.phase === "last";
    const pair = first ? [0, scan ? v.mirrored : v.right] : last ? [scan ? v.i : v.left, n - 1] : null;
    const valid = scan ? v.different : v.check === null ? null : !v.check;
    const tone = valid === null ? "current" : valid ? "correct" : "invalid";
    const distance = ([i, j]) => j - i;
    const round = event === "round";
    const a = first ? pair : round ? [0, v.mirrored] : firstPair;
    const b = last ? pair : round ? [v.i, n - 1] : lastPair;
    const topTone = first
      ? tone
      : round
        ? "current"
        : a && distance(a) === answer
          ? "best"
          : event === "distance-first"
            ? "correct"
            : "visited";
    const bottomTone = last
      ? tone
      : round
        ? "current"
        : b && distance(b) === answer
          ? "best"
          : event === "distance-last"
            ? "correct"
            : "visited";
    // The paint is input data. Selection and comparison states belong to the frames and rulers.
    const palette = ["#7dc9fa", "#ffad74", "#70dfbf", "#d1a1ff", "#ff95b5", "#f6d667", "#70dfec", "#adc0ff"];
    const paint = new Map(
      [...new Set(colors)]
        .sort((x, y) => x - y)
        .map((c, i) => [c, palette[i] ?? `hsl(${(i * 137.5) % 360} 72% 72%)`]),
    );
    // Reserve space for both endpoints and the live pointers on long streets.
    const visible = new Set([0, n - 1, ...(a || []), ...(b || [])]);
    const focus = first ? pair[1] : last ? pair[0] : (v.i ?? Math.floor(n / 2));
    for (let delta = 0; visible.size < Math.min(8, n); delta++) {
      for (const i of [focus - delta, focus + delta]) if (i >= 0 && i < n && visible.size < 8) visible.add(i);
    }
    const ids = [...visible].sort((x, y) => x - y);
    const width = 536,
      gap = Math.min(112, width / ids.length);
    const x = (i) => width / 2 + (ids.indexOf(i) - (ids.length - 1) / 2) * gap;
    function ruler(indices, top, color) {
      if (!indices) return "";
      const [i, j] = indices,
        start = x(i),
        end = x(j),
        middle = (start + end) / 2;
      const y = top ? 28 : 225,
        base = top ? 64 : 186;
      const number = distance(indices);
      const symbol = color === "invalid" ? "×" : color === "current" ? "?" : number;
      let line = stroke(`M${start} ${base} V${y} H${end} V${base}`, color, color === "invalid");
      for (const id of ids) if (id > i && id < j) line += stroke(`M${x(id)} ${y - 4} v8`, color);
      return `<g data-pair="${i}-${j}" ${state(color)}>${line}
        <rect x="${middle - 21}" y="${y - 18}" width="42" height="36" rx="12"/>
        ${mark(middle, y + 7, symbol, color, 21)}</g>`;
    }
    let body = ruler(a, true, topTone) + ruler(b, false, bottomTone);
    const start = x(0) - gap / 2 + 3;
    body += `<path d="M${start} 144 H${width - start}" stroke="#657592" stroke-width="13" stroke-linecap="round"/>
      <path d="M${start} 144 H${width - start}" stroke="#fff" opacity=".9" stroke-width="2" stroke-dasharray="10 9"/>`;
    ids.forEach((i, k) => {
      const c = colors[i],
        p = paint.get(c);
      const highlight = pair?.includes(i)
        ? tone
        : (a?.includes(i) && topTone === "best") || (b?.includes(i) && bottomTone === "best")
          ? "best"
          : a?.includes(i)
            ? topTone
            : b?.includes(i)
              ? bottomTone
              : "";
      if (k && ids[k - 1] + 1 < i) body += mark(x(i) - gap / 2, 121, "…", "", 17);
      body += `<g transform="translate(${x(i)} 0)" data-house="${i}" data-color="${c}" ${state(highlight)}>
        ${highlight ? '<rect x="-31" y="64" width="62" height="118" rx="13" style="stroke-width:2.6"/>' : ""}
        <path d="M10 91 V76 H18 V98" fill="${p}" stroke="#233552" stroke-width="1.5"/>
        <path d="M-21 95 L0 78 L21 95 V135 H-21 Z" fill="${p}" stroke="#233552" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M-24 96 L0 76 L24 96" fill="none" stroke="${p}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M-24 97 L0 77 L24 97" fill="none" stroke="#233552" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M-6 135 V121 H6 V135 M-17 122 h7 v8 h-7 Z M10 122 h7 v8 h-7 Z" fill="#233552"/>
        <text y="114" style="fill:#15263d;font-size:${c === 100 ? 17 : 21}px">${c}</text>
        ${mark(0, 173, i, highlight, 19)}</g>`;
    });
    const graph = sketch(width, 254, body, ids.map((i) => `${i} → ${colors[i]}`).join(", "), 0);
    let header, footer;
    if (predict || event === "length") {
      header = row(
        chip(n, "visited"),
        t("ngôi nhà", "houses"),
        chip(paint.size, "visited"),
        t("màu", "colors"),
      );
      footer = row(
        t(
          "Số trên nhà là mã màu. Số dưới đường là vị trí.",
          "Numbers on houses are colors. Numbers below the road are indices.",
        ),
      );
    } else if (answer !== null) {
      header = math(t("Xa nhất", "Furthest"), chip(answer, "best"));
      footer = row(
        ...[firstPair, lastPair]
          .filter((p, i) => distance(p) === answer && (!i || p.join() !== firstPair.join()))
          .map(([i, j]) => chip(`${j} − ${i} = ${answer}`, "best")),
      );
    } else if (pair) {
      const [i, j] = pair;
      const anchor = first ? 0 : n - 1;
      header = math(
        t("Giữ nhà", "Fix house"),
        chip(anchor, "visited"),
        chip(
          scan ? (first ? `n − 1 − i = ${j}` : `i = ${i}`) : first ? `← right = ${j}` : `left = ${i} →`,
          "current",
        ),
      );
      footer = math(
        chip(`${colors[i]} ${valid === null ? "?" : valid ? "≠" : "="} ${colors[j]}`, tone),
        valid === null
          ? t("So màu", "Compare colors")
          : valid
            ? chip(`${j} − ${i} = ${distance(pair)}`, tone)
            : t("Cùng màu, bỏ qua", "Same color, skip"),
      );
    } else if (scan) {
      header = round
        ? math(chip(`i = ${v.i}`, "current"), chip(`n − 1 − i = ${v.mirrored}`, "current"))
        : row(t("Khoảng cách đã lưu", "Saved distances"));
    } else {
      header = math(t("So sánh khoảng cách", "Compare distances"));
      footer = math(
        chip(`from_first = ${v.fromFirst}`, topTone),
        chip(`from_last = ${v.fromLast ?? "?"}`, bottomTone),
      );
    }
    const saved =
      scan && v.left !== null && answer === null
        ? row(
            ...["left", "right"].map((key) =>
              chip(`${key} = ${v[key]}`, v.branch === key && v.updated ? "correct" : "visited"),
            ),
          )
        : "";
    const overview =
      n > ids.length
        ? sketch(
            width,
            28,
            colors
              .map((c, i) => {
                const dx = (width - 8) / n;
                return (
                  `<path d="M${4 + i * dx} 12 h${dx - 0.8}" stroke="${paint.get(c)}" stroke-width="12"/>` +
                  (visible.has(i)
                    ? stroke(`M${4 + (i + 0.5) * dx} 22 v3`, pair?.includes(i) ? tone : "visited")
                    : "")
                );
              })
              .join(""),
            t("Toàn bộ dãy nhà", "Full street"),
            0,
          )
        : "";
    return header + graph + overview + (footer || "") + saved;
  }

  function mazeTrianglesBoard(v, t, predict) {
    const [n, edges] = v.args;
    const { path, triangles } = v.maze;
    const { line, locals: l, final } = v;
    const building = line <= 6 && !predict;
    const checked = line === 12 || line === 13;
    const closed = checked && (line === 13 || v.branch);
    const [u, mid, w] = path;
    const color = closed ? "correct" : line === 6 ? "visited" : "current";
    // Follow connected rooms around the rim. Keep the layout fixed while stepping through small mazes.
    const rooms = new Set();
    function visit(id) {
      if (rooms.size >= 8 || rooms.has(id)) return;
      rooms.add(id);
      for (const [a, b] of edges) {
        if (a === id) visit(b);
        if (b === id) visit(a);
      }
    }
    if (n > 8) {
      for (const id of path) rooms.add(id);
      for (const id of triangles.at(-1) || []) rooms.add(id);
      for (const [a, b] of edges) {
        if (path.includes(a)) visit(b);
        if (path.includes(b)) visit(a);
      }
    }
    for (const [a] of edges) visit(a);
    for (let i = 1; i <= n && rooms.size < 8; i++) visit(i);
    const coords = new Map();
    [...rooms].forEach((id, i) => {
      const a = (2 * Math.PI * i) / rooms.size + (rooms.size === 3 ? -Math.PI / 2 : Math.PI);
      coords.set(
        id,
        rooms.size === 1
          ? [230, 148]
          : [Math.round(230 + 162 * Math.cos(a)), Math.round(148 + 113 * Math.sin(a))],
      );
    });
    const point = (id) => coords.get(id).join(" ");
    const segment = (a, b, tone, dashed = false) => stroke(`M${point(a)} L${point(b)}`, tone, dashed);
    function arrow(a, b, tone) {
      const [x, y] = coords.get(a),
        [xx, yy] = coords.get(b);
      const angle = (Math.atan2(yy - y, xx - x) * 180) / Math.PI;
      return `<g transform="translate(${(x + xx) / 2} ${(y + yy) / 2}) rotate(${angle})">${stroke("M-5 -6 L3 0 L-5 6", tone)}</g>`;
    }
    function shade(triple, tone) {
      return `<path ${state(tone)} d="M${triple.map(point).join(" L")} Z" style="fill:var(--state-line);opacity:.2"/>`;
    }
    let body = "";
    const visibleTriangles = triangles.filter((triple) => triple.every((id) => rooms.has(id)));
    // The latest triangle is still highlighted in green on the increment line.
    for (const triple of line === 13 ? visibleTriangles.slice(0, -1) : visibleTriangles)
      body += shade(triple, final ? "best" : "visited");
    if (closed) body += shade(path, "correct");
    const graph = new Map(l.graph?.__pairs__);
    for (const [a, b] of edges) {
      if (!rooms.has(a) || !rooms.has(b)) continue;
      const small = Math.min(a, b),
        large = Math.max(a, b);
      const saved = graph.get(small)?.includes(large);
      const link = segment(a, b, building && !saved ? "" : "visited", building && !saved);
      body += building && !saved ? `<g opacity=".45">${link}</g>` : link;
      const justStored = line === 6 && small === u && large === mid;
      if ((building && saved && !justStored) || line === 8) body += arrow(small, large, "visited");
    }
    if (final) {
      for (const [a, b, c] of visibleTriangles)
        body += segment(a, b, "best") + segment(b, c, "best") + segment(c, a, "best");
    }
    if (mid !== undefined) {
      body += segment(u, mid, color);
      if (line !== 4) body += arrow(u, mid, color);
    }
    if (w !== undefined) {
      body += segment(mid, w, color) + arrow(mid, w, color);
      if (closed) body += segment(w, u, "correct") + arrow(w, u, "correct");
      else if (checked) {
        body += segment(w, u, "invalid", true);
        const [x, y] = coords.get(w),
          [xx, yy] = coords.get(u);
        body += `<g ${state("invalid")} transform="translate(${(x + xx) / 2} ${(y + yy) / 2})"><circle r="14"/>${mark(0, 6, "×", "invalid", 20)}</g>`;
      }
    }
    for (const [id, [x, y]] of coords) {
      const active = path.includes(id);
      const tone = active
        ? color
        : final && visibleTriangles.some((triple) => triple.includes(id))
          ? "best"
          : building && !graph.has(id)
            ? ""
            : "visited";
      body += `<g ${state(tone)}><circle cx="${x}" cy="${y}" r="${active ? 26 : 23}"/>${mark(x, y + 7, id, tone, id > 999 ? 15 : id > 99 ? 18 : 22)}</g>`;
    }
    let message;
    if (predict)
      message = math(
        chip(n, "visited"),
        t("phòng", "rooms"),
        chip(edges.length, "visited"),
        t("hành lang", "corridors"),
      );
    else if (final) message = math(t("Số tam giác", "Triangles"), chip(v.result, "best"));
    else if (building)
      message = math(
        chip(path.length ? path.join(line === 4 ? " — " : " → ") : "∅", line === 6 ? "visited" : "current"),
        chip(
          `${[...graph.values()].reduce((count, neighbors) => count + neighbors.length, 0)}/${edges.length}`,
          "visited",
        ),
      );
    else if (w !== undefined)
      message = math(
        chip(path.join(" → "), color),
        chip(
          `${w} — ${u} ${closed ? "✓" : checked ? "×" : "?"}`,
          closed ? "correct" : checked ? "invalid" : "current",
        ),
      );
    else if (path.length)
      message = math(
        chip(path.join(" → "), "current"),
        "→",
        v.branch === false ? chip("∅") : chip("?", "current"),
      );
    else if (line === 9) message = math(t("Đã xét hết các phòng", "All rooms checked"), chip("✓", "correct"));
    else message = math(chip("u < v < w", "visited"), t("Mỗi tam giác một lần", "One count per triangle"));
    const label = edges
      .filter((edge) => edge.every((id) => rooms.has(id)))
      .map((pair) => pair.join("–"))
      .join(", ");
    const graphView = sketch(460, 296, body, t("Hành lang ", "Corridors ") + label, 0);
    const tally =
      predict || building || (final && !triangles.length)
        ? ""
        : row(
            final ? "" : chip(`ans = ${l.ans}`, "best"),
            line === 13 ? chip("+1", "correct") : "",
            ...triangles.slice(-3).map((triple) => chip("△ " + triple.join("·"), final ? "best" : "correct")),
            triangles.length > 3 ? chip(`+${triangles.length - 3}`) : "",
          );
    return (
      message +
      graphView +
      (n > rooms.size ? row(t("Phòng hiển thị", "Rooms shown"), chip(`${rooms.size}/${n}`)) : "") +
      tally
    );
  }

  function friendGroupsBoard(v, t, predict) {
    const [n, bans, requests] = v.args;
    const { index, restriction, blocked, decision } = v.friends;
    const { locals: l, line } = v;
    const request = requests[index] || (predict ? requests[0] : null);
    const ban = restriction || bans[0];
    const tone = blocked ? "invalid" : decision === true ? "correct" : "current";
    const parents = l.uf?.id ?? l.id;
    function root(node) {
      while (parents && parents[node] !== node) node = parents[node];
      return node;
    }
    const finding = line >= 21 && line <= 23;
    const groups = new Map();
    for (let person = 0; person < n; person++) {
      const key = root(person);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(person);
    }

    // Keep both ends of both edges visible, even when the input has hundreds of people.
    const focus = new Set([...(request || []), ...(ban || [])]);
    if (finding) focus.add(l.u);
    const visible = new Set(focus);
    for (const person of focus) {
      if (visible.size < 6) visible.add(root(person));
    }
    for (let i = 0; visible.size < Math.min(n, 6); i++) visible.add(i);
    const width = 480,
      gap = Math.min(138, width / visible.size);
    let left = (width - gap * visible.size) / 2;
    const positions = new Map();
    let body = "";
    for (const [key, group] of groups) {
      const members = group.filter((x) => visible.has(x));
      if (!members.length) continue;
      const w = members.length * gap;
      const hidden = group.length - members.length;
      const label = `${t("Nhóm", "Group")} ${key}`;
      body += `<g ${state("visited")}><rect x="${left + 5}" y="62" width="${w - 10}" height="112" rx="19"/>
        ${mark(left + w / 2, 157, label, "visited", gap < 100 ? 12 : 16)}</g>`;
      members.forEach((person, i) => {
        const x = left + gap * (i + 0.5);
        positions.set(person, x);
        const color = request?.includes(person) ? tone : "visited";
        if (finding && person === l.u)
          body += `<circle cx="${x}" cy="105" r="31" ${state("current")} style="stroke-width:3"/>`;
        body += `<g ${state(color)}><circle cx="${x}" cy="105" r="25"/>${mark(x, 112, person, color, person > 99 ? 18 : 22)}</g>`;
      });
      if (hidden) body += mark(left + w / 2, 75, `+${hidden}`, "visited", 12);
      left += w;
    }
    function bridge(pair, top, color, symbol) {
      const [a, b] = pair.map((person) => positions.get(person));
      const y = top ? 62 : 174,
        mid = top ? 24 : 212,
        x = (a + b) / 2;
      return (
        stroke(`M${a} ${y} V${mid} H${b} V${y}`, color, top || color === "current") +
        `<g ${state(color)}><circle cx="${x}" cy="${mid}" r="17"/>${mark(x, mid + 7, symbol, color, 21)}</g>`
      );
    }
    if (ban) body += bridge(ban, true, "invalid", "×");
    if (request) body += bridge(request, false, tone, blocked ? "×" : decision ? "✓" : "?");
    const forbidden = ban ? ban.join(" × ") : "∅";
    const heading = row(
      t("Cặp bị cấm", "Restricted pair"),
      chip(forbidden, "invalid"),
      bans.length > 1 ? chip(`+${bans.length - 1}`) : "",
      n > visible.size ? chip(`${visible.size}/${n}`) : "",
    );
    const graph = sketch(
      width,
      236,
      body,
      [...groups.values()]
        .filter((g) => g.some((x) => visible.has(x)))
        .map((g) => g.join(", "))
        .join(" | "),
      0,
    );

    const answers = l.ans || [];
    const first = v.final
      ? 0
      : Math.max(0, Math.min(requests.length - 4, (index < 0 ? answers.length : index) - 1));
    const history = row(
      first ? chip("…") : "",
      ...requests.slice(first, v.final ? requests.length : first + 4).map((pair, i) => {
        const j = first + i,
          done = answers[j] !== undefined;
        const active = j === index || (predict && j === 0);
        return chip(
          `${pair.join(" ↔ ")} ${done ? (answers[j] ? "✓" : "×") : "?"}`,
          done ? (answers[j] ? "correct" : "invalid") : active ? "current" : "",
        );
      }),
      !v.final && first + 4 < requests.length ? chip("…") : "",
    );
    let status;
    if (v.final)
      status = math(
        chip(`${answers.filter(Boolean).length}/${answers.length}`, "best"),
        t("lời mời được chấp nhận", "requests accepted"),
      );
    else if (!request) status = math(chip(groups.size, "visited"), t("nhóm bạn", "groups"));
    else if (finding)
      status = math(
        chip(line === 23 ? `find(${l.u})` : `id[${l.u}]`, "current"),
        "→",
        chip(parents[l.u], "visited"),
      );
    else if (line === 38) {
      const keys = (pair) =>
        pair
          .map(root)
          .sort((a, b) => a - b)
          .join(", ");
      status = math(
        t("Gốc", "Roots"),
        chip(keys(request), "current"),
        blocked ? "=" : "≠",
        chip(keys(ban), "invalid"),
      );
    } else if (blocked) {
      // Orient the proposed link from the first forbidden person's group to the second.
      const link = root(ban[0]) === root(request[0]) ? request : [...request].reverse();
      const chain = [...new Set([ban[0], ...link, ban[1]])];
      status = math(t("Sẽ nối", "Would connect"), chip(chain.join(" ↔ "), "invalid"));
    } else if ([12, 14, 18].includes(line)) {
      status = math(
        "rank",
        chip(`${l.i} → ${l.rank[l.i]}`, "visited"),
        chip(`${l.j} → ${l.rank[l.j]}`, "visited"),
      );
    } else {
      const same = root(request[0]) === root(request[1]);
      const message =
        same && l.pu === l.pv && decision
          ? t("Đã cùng nhóm", "Already together")
          : same && decision
            ? t("Đã gộp nhóm", "Groups merged")
            : decision
              ? t("Có thể gộp", "Safe to merge")
              : line === 34 && !v.branch
                ? t("Đã cùng nhóm", "Already together")
                : t("Có thể kết bạn?", "Can they be friends?");
      status = math(chip(request.join(" ↔ "), tone), message);
    }
    const results = v.final && requests.length > 4 ? `<div class="ls-scroll">${history}</div>` : history;
    return heading + graph + status + results;
  }

  function slantedTextBoard(v, t, predict) {
    const [input, rows] = v.args;
    const { cols, letters = [] } = v.locals;
    const { start, row: r } = v.diagonal;
    const current = start == null ? null : start + r;
    const symbol = (char) => (char === " " ? "·" : char);
    if (!cols) return math(chip(t("Chuỗi rỗng", "Empty string")), "→", chip('""', v.final ? "best" : ""));
    // Each down-right diagonal has constant col - row. Number the visited cells in reading order.
    // Full diagonals all have the same height. Shorter ones lose one cell per column.
    const offset = (d) => {
      const full = Math.min(d, Math.max(0, cols - rows + 1));
      const short = d - full;
      return full * rows + (short * (2 * (cols - full) - short + 1)) / 2;
    };
    const count = letters.length;
    const trimmed = v.final ? count - v.result.length : 0;
    const h = Math.min(rows, 5),
      w = Math.min(cols, 7);
    const top = Math.max(0, Math.min((r ?? 0) - 2, rows - h));
    const left = Math.max(0, Math.min((current ?? 0) - 3, cols - w));
    const gap = w <= 5 ? 76 : 62;
    const width = 56 + gap * w;
    const x = (j) => 44 + gap * (j - left + 0.5),
      y = (i) => 62 + (i - top) * 70;
    let body = mark(21, 23, "↘", "visited", 22);
    for (let j = left; j < left + w; j++) body += mark(x(j), 23, j, j === current ? "current" : "", 16);
    for (let i = top; i < top + h; i++) {
      body += mark(21, y(i) + 6, i, i === r ? "current" : "", 16);
      for (let j = left; j < left + w; j++) {
        const d = j - i,
          active = i === r && j === current;
        const rank = d < 0 ? null : offset(d) + i;
        const read = rank != null && rank < count;
        const cut = v.final && read && rank >= v.result.length;
        const tone = active
          ? "current"
          : cut
            ? "invalid"
            : read
              ? v.final
                ? "best"
                : d === start
                  ? "correct"
                  : "visited"
              : "";
        const opacity = d < 0 ? 0.35 : 1;
        const char = input[i * cols + j];
        body += `<g transform="translate(${x(j)} ${y(i)})" data-cell="${i}-${j}" ${state(tone)} opacity="${opacity}" ${active ? "data-ls-focus" : ""}>
          <rect x="-23" y="-23" width="46" height="46" rx="10"/>
          ${mark(0, 8, symbol(char), "", char === " " ? 30 : 24)}
          ${cut ? stroke("M-13 12L13 -12", "invalid") : ""}
        </g>`;
        if (i === top || j === left || d < 0) continue;
        const guide = predict ? d === 0 : d === start;
        if (!guide && !read) continue;
        const dx = gap / 70;
        body += stroke(
          `M${x(j) - gap + 22 * dx} ${y(i) - 48}L${x(j) - 23 * dx} ${y(i) - 23}m-8-1 8 1-1-8`,
          tone,
          !read && !active,
        );
      }
    }
    const grid = sketch(
      width,
      y(top + h - 1) + 32,
      body,
      t("Đọc theo đường chéo", "Read down-right") + " · " + rows + " × " + cols,
      0,
    );
    const last = v.line === 12 || v.final;
    let action;
    if (predict || v.line <= 4)
      action = predict
        ? math(chip(rows + " × " + cols, "visited"), "↘", chip("·"), t("dấu cách", "space"))
        : math(input.length, "÷", rows, "=", chip(cols, "current"), t("cột", "columns"));
    else if (v.final)
      action = math(
        chip("rstrip()"),
        trimmed ? chip("−" + trimmed + " " + t("dấu cách", "spaces"), "invalid") : chip("✓", "correct"),
      );
    else if (v.line === 12) action = math(chip("join"), "→", chip(count, "visited"), t("ký tự", "characters"));
    else if (v.line === 10)
      action = math(chip(`[${r}, ${current}]`, "current"), "→", chip(symbol(input[v.locals.index]), "correct"));
    else if (v.line === 9) action = math(`${r} × ${cols} + ${current} =`, chip(v.locals.index, "current"));
    else if (v.line === 8) action = math(`col = ${start} + ${r} =`, chip(current, "current"));
    else if (start != null) action = math(chip("start = " + start, "current"), "↘", chip("row = " + r));
    else action = math(chip(t("Xong", "Done"), "correct"), "↘");
    let output;
    if (v.final) output = math(`<b class="ls-decoded" ${state("best")}>${escapeHtml(v.result || '""')}</b>`);
    else if (!count) output = row(chip("?"));
    else {
      const show = letters.slice(-10);
      output = row(
        count > show.length ? "…" : "",
        ...show.map((char, i) => chip(symbol(char), !last && i === show.length - 1 ? "correct" : "visited")),
      );
    }
    return grid + action + output;
  }

  function evenGroupsBoard(v, t, predict, learn) {
    const values = v.args[0],
      { line, locals, final } = v;
    const { start, size, actual, order, last, tail, move, moveNext, before } = v.group;
    const detached = line === 18 || line === 19;
    const groups = [];
    for (let i = 0, n = 1; i < values.length; i += n, n++) {
      const end = Math.min(values.length, i + n);
      groups.push({ n, begin: i, length: end - i, ids: order.filter((id) => id >= i && id < end) });
    }
    const active = final || predict || !size || line === 25 || (line === 7 && !v.branch) ? null : size;
    const counting = active && line < 14;
    const length = counting ? (line >= 9 ? locals.length : 0) : actual;
    const even = actual % 2 === 0;
    const focus = active ?? Math.min(locals.size ?? 1, groups.length);
    const first = Math.max(0, Math.min(focus - 3, groups.length - 5));
    const visible = final || predict ? groups : groups.slice(first, first + 5);
    const tag = (id) => (id == null ? "∅" : id === -1 ? "dummy" : values[id] + " (#" + id + ")");
    const maxNodes = Math.max(...visible.map((g) => g.length));
    const gap = Math.max(66, Math.min(96, Math.floor(380 / maxNodes)));
    const width = Math.max(474, 96 + gap * maxNodes);
    const x = (j) => 84 + gap * (j + 0.5);
    const node = (id, cx, cy, tone, highlight = false) => {
      const val = values[id],
        font = Math.min(21, 68 / String(val).length);
      return `<g data-node="${id}" transform="translate(${cx} ${cy})" ${state(tone)} ${highlight ? "data-ls-focus" : ""}>
       <circle r="22"/>${mark(0, 7, val, "", font)}</g>`;
    };
    const arrow = (from, to, y, tone) => stroke(`M${from + 25} ${y}H${to - 26}m-6-5 6 5-6 5`, tone);
    let body = "",
      y = 6;
    const labels = [];
    for (const g of visible) {
      const current = active === g.n;
      const done = final || g.begin < start || (!active && size >= g.n);
      const tone = final ? "best" : current ? "current" : done ? "visited" : "";
      const lifting = current && detached;
      const cy = y + 33 + (lifting ? 66 : 0);
      body += mark(36, cy + 6, "G" + g.n, tone, 18);
      if (current) body += stroke(`M67 ${cy - 21}v42`, "current");
      const iMove = g.ids.indexOf(move);
      g.ids.forEach((id, j) => {
        const pick = current && (id === move || (counting && id === last));
        const saved = current && id < start + length;
        const color = final
          ? "best"
          : pick
            ? "current"
            : current && tail != null && j <= g.ids.indexOf(tail)
              ? "correct"
              : saved || done
                ? "visited"
                : "";
        if (j > 0) body += arrow(x(j - 1), x(j), cy, current && j === 1 && line === 20 ? "correct" : tone);
        body += node(id, x(j), cy, color, pick);
        if (!current || learn) return;
        const pointer =
          id === move ? "move" : id === tail ? "tail" : id === last ? "last" : id === before ? "before" : "";
        if (pointer) body += mark(x(j), cy + 41, pointer, color, 15);
      });
      if (lifting) {
        const dest = g.ids.indexOf(moveNext),
          dx = dest < 0 ? x(g.ids.length) : x(dest);
        const mx = line === 19 ? x(0) + gap * 0.65 : x(g.ids.length);
        body +=
          node(move, mx, cy - 65, "current", true) +
          (learn ? "" : mark(mx - 53, cy - 60, "move", "current", 15));
        if (dest < 0) body += mark(dx, cy + 6, moveNext == null ? "∅" : "G" + (size + 1), "visited", 16);
        body += stroke(
          `M${mx} ${cy - 41} C${mx} ${cy - 31} ${dx} ${cy - 43} ${dx} ${cy - 25}m-5 -6 5 6 5-6`,
          "correct",
        );
      }
      if (current && line === 20 && iMove === 0) {
        const to = x(0) - 26;
        body += stroke(`M${to - 21} ${cy}h21m-6-5 6 5-6 5`, "correct");
      }
      labels.push("G" + g.n + " " + g.ids.map((id) => values[id]).join(" → "));
      y = cy + (current ? 50 : 30);
    }
    const board = sketch(width, y + 5, body, labels.join(", "), width > 490 ? width * 0.8 : 0);
    if (predict)
      return (
        math(chip("1"), "→", chip("2"), "→", chip("3"), "→", "…") +
        board +
        row(chip(t("Lẻ · giữ", "Odd · keep"), "visited"), chip(t("Chẵn · đảo", "Even · reverse"), "correct"))
      );
    if (final)
      return (
        math(t("Kết quả", "Result"), chip("✓", "best")) +
        board +
        (values.length <= 14 ? math(chip(v.result.join(" → "), "best")) : "")
      );
    if (!active)
      return (
        (line === 7 && !v.branch
          ? math(chip(t("Hết nút", "End of list"), "correct"))
          : math(t("Kích thước nhóm", "Group size"), chip(locals.size ?? 1, "current"))) + board
      );
    const title = math(
      chip(t("Nhóm ", "Group ") + size, "current"),
      chip(length + " / " + size, "visited"),
      counting
        ? t("Đếm nút", "Counting")
        : even
          ? chip(t("Chẵn · đảo", "Even · reverse"), "correct")
          : chip(t("Lẻ · giữ", "Odd · keep"), "visited"),
    );
    if (learn) {
      const detail =
        line === 14
          ? math(chip(actual), "% 2 =", chip(actual % 2, even ? "correct" : "visited"))
          : math(
              chip(values[move], "current"),
              "→",
              line === 19 ? t("Đưa lên đầu", "Move to front") : t("Đầu nhóm mới", "New head"),
            );
      return title + board + detail;
    }
    const pointers = detached
      ? math(chip("move " + tag(move), "current"), "→", chip(tag(moveNext), "correct"))
      : line === 20
        ? math("before", "→", chip("move " + tag(move), "correct"))
        : line === 14 || line === 23
          ? math(chip(actual), "% 2 =", chip(actual % 2, even ? "correct" : "visited"))
          : row(
              ...[
                ["before", before],
                ["last", last],
                ["tail", tail],
                ["move", move],
              ]
                .filter(([, id]) => id != null)
                .map(([name, id]) => chip(name + " " + tag(id), id === move ? "current" : "visited")),
            );
    return title + board + pointers;
  }

  // Learn previews each ticket sale. Debug follows the linear-time sum.
  function ticketQueueFrames([tickets, k], total) {
    const remaining = tickets.slice(),
      order = seq(tickets.length),
      history = [];
    const frames = [];
    function snapshot(buyer) {
      const time = history.length;
      frames.push({
        index: time ? 1 : 0,
        kind: time ? "walk" : "predict",
        queue: {
          time,
          buyer,
          remaining: remaining.slice(),
          order: order.slice(),
          history: history.slice(-6),
          skipped: time - (frames.at(-1)?.queue.time ?? 0) > 1,
        },
      });
    }
    snapshot(null);
    while (remaining[k]) {
      const buyer = order.shift();
      history.push(buyer);
      if (--remaining[buyer]) order.push(buyer);
      // Bound the preview while keeping every sale in small examples and the exact last turn.
      if (total <= 18 || history.length <= 8 || history.length > total - 4) snapshot(buyer);
    }
    return frames;
  }

  function ticketBoard(v, t, frame) {
    const [tickets, k] = v.args;
    const person = (
      x,
      y,
      id,
      tone,
      scale = 1,
    ) => `<g transform="translate(${x} ${y}) scale(${scale})" ${state(tone)}>
     <circle cy="-18" r="13"/>
     <path d="M-24 27V16Q-24-1 0-1T24 16V27Z" fill="var(--state-bg,var(--ls-bg))" stroke="var(--state-line,var(--ls-line))" stroke-width="2.5"/>
     ${mark(0, 20, "#" + id, "", 16)}
     </g>`;
    const stub = (x, y, value, tone) => `<g transform="translate(${x} ${y})" ${state(tone)}>
     <path d="M-28-16H28V-6a6 6 0 0 0 0 12V16H-28V6a6 6 0 0 0 0-12Z" fill="var(--state-bg,var(--ls-bg))" stroke="var(--state-line,var(--ls-line))" stroke-width="2"/>
     <path class="ls-link" stroke-dasharray="2 5" d="M-15-12V12"/>
     ${mark(4, 6, value, "", 17)}</g>`;
    const queue = frame?.queue;
    if (queue) {
      const { buyer, remaining, order, history, time, skipped } = queue;
      const done = remaining[k] === 0;
      const back = buyer != null && remaining[buyer] > 0;
      const target = order.indexOf(k);
      const visible =
        order.length <= 4
          ? order
          : [order[0], order[1], target >= 2 && target < order.length - 1 ? k : order[2], order.at(-1)];
      const x = (i) => 148 + i * 92;
      let body = `<g ${state("visited")}>
        <rect x="8" y="40" width="91" height="102" rx="8"/>
        <path d="M4 58L15 31H92L103 58Z" fill="var(--state-bg)" stroke="var(--state-line)" stroke-width="2"/>
        <path d="M15 31H30L24 58H4ZM46 31H61L63 58H43ZM77 31H92L103 58H83Z" fill="var(--state-line)"/>
        ${mark(53, 86, t("VÉ", "TICKETS"), "", 16)}
        <rect x="18" y="97" width="71" height="7" rx="3"/>
        ${mark(53, 130, time + "s", done ? "best" : "", 19)}
      </g>`;
      visible.forEach((id, i) => {
        const tone = id === k ? "best" : i === 0 && !done ? "current" : id === buyer ? "visited" : "";
        body += person(x(i), 73, id, tone) + stub(x(i), 125, remaining[id], tone);
        if (id === k) body += mark(x(i), 24, "k", "best", 19);
        if (i > 0) {
          const gap = order.indexOf(id) - order.indexOf(visible[i - 1]) > 1;
          body += mark(x(i) - 46, 90, gap ? "…" : "‹", "", gap ? 18 : 23);
        }
      });
      if (back) {
        const tail = x(visible.length - 1);
        body += stroke(
          `M53 149V157Q53 172 68 172H${tail - 15}Q${tail} 172 ${tail} 158V149m-6 6 6-6 6 6`,
          "visited",
          true,
        );
      }
      if (done) body += mark(264, 172, "#" + k + " ✓", "best", 20);
      const label = order.map((i) => "#" + i + " × " + remaining[i]).join(", ");
      const chart = sketch(480, 182, body, label || t("Hết hàng", "Queue empty"), 0);
      let action;
      if (!time)
        action = math(chip("#" + k, "best"), t("cần", "needs"), chip(tickets[k], "best"), t("vé", "tickets"));
      else
        action = math(
          chip("#" + buyer, buyer === k ? "best" : "current"),
          remaining[buyer] + 1,
          "→",
          chip(remaining[buyer], back ? "visited" : "correct"),
          back ? t("↻ Cuối hàng", "↻ Rejoin") : done ? t("✓ Dừng", "✓ Stop") : t("✓ Rời hàng", "✓ Leave"),
        );
      const historyRow = history.length
        ? row(
            t("Đã mua", "Sold to"),
            time > history.length ? "…" : "",
            ...history.map((id, i) =>
              chip("#" + id, id === k ? "best" : i === history.length - 1 ? "current" : "visited"),
            ),
          )
        : row(chip("1 " + t("vé", "ticket")), "=", chip("1 s"));
      return (
        chart + action + historyRow + (skipped ? row(t("Đã bỏ qua một số lượt", "Some turns skipped")) : "")
      );
    }
    const { seconds, active, limit, bought } = v.tickets;
    const rounds = tickets[k],
      n = tickets.length;
    const max = Math.max(...tickets);
    const cols =
      max <= 5
        ? seq(max).map((i) => i + 1)
        : [...new Set([1, Math.max(1, rounds - 1), rounds, Math.min(rounds + 1, max), max])];
    const first = Math.max(0, Math.min((active ?? k) - 2, n - 5));
    const count = Math.min(5, n);
    const x = (j) => 93 + (j + 0.5) * (309 / cols.length);
    const y = (i) => 72 + (i - first) * 55;
    const cutoff = x(cols.indexOf(rounds));
    let body = mark(43, 26, t("Người", "Person"), "", 15) + mark(443, 26, t("Giây", "Sec"), "", 15);
    cols.forEach((round, j) => {
      body += mark(x(j), 26, t("V", "R") + round, round === rounds ? "best" : "", 17);
      if (j > 0 && round > cols[j - 1] + 1) body += mark((x(j) + x(j - 1)) / 2, 26, "…", "", 14);
    });
    for (let i = first; i < first + count; i++) {
      const current = active === i;
      const tally = seconds[i] ?? (current ? bought : null);
      const cap = seconds[i] != null ? rounds - Number(i > k) : current ? limit : null;
      const tone = current ? "current" : i === k ? "best" : tally != null ? "visited" : "";
      body += person(43, y(i), i, tone, 0.82);
      if (i === k) body += mark(78, y(i) + 7, "k", "best", 16);
      cols.forEach((round, j) => {
        const needed = round <= tickets[i];
        if (!needed) {
          body += mark(x(j), y(i) + 6, "·", "", 17);
          return;
        }
        const skipped = cap != null && round > cap;
        const included = tally != null && round <= tally;
        const color = skipped
          ? "invalid"
          : included
            ? i === k
              ? "best"
              : "correct"
            : current
              ? "current"
              : "";
        body += stub(x(j), y(i), skipped ? "×" : included ? "✓" : round, color);
      });
      body += mark(443, y(i) + 7, tally ?? "?", v.final ? "best" : tone, 21);
    }
    const height = 50 + count * 55 + (n > count ? 21 : 0);
    if (n > count) body += mark(240, height - 6, `#${first} – #${first + count - 1} / ${n}`, "", 15);
    if (v.line !== 3 && k >= first && k < first + count)
      body += stroke(`M${cutoff - 25} ${y(k) + 22}h50`, "best");
    const chart = sketch(480, height, body, t("Vé theo từng vòng", "Tickets by round"), 0);
    let action;
    if (v.final) action = math(n <= 6 ? seconds.join(" + ") : "Σ", "=", chip(v.locals.ans + " s", "best"));
    else if (active == null)
      action = math(
        chip("#" + k, "best"),
        rounds,
        t("vòng", "rounds"),
        "·",
        chip(v.locals.ans + " s", "visited"),
      );
    else if (v.line === 13)
      action = math(
        chip(v.locals.ans - bought, "visited"),
        "+",
        chip(bought, "correct"),
        "=",
        chip(v.locals.ans + " s", "best"),
      );
    else if (v.line === 12)
      action = math(
        "min(",
        chip(tickets[active], "current"),
        ",",
        chip(limit, "visited"),
        ") =",
        chip(bought, "correct"),
      );
    else if (limit != null)
      action = math(
        chip("#" + active, "current"),
        active > k ? `${rounds} − 1 =` : "→",
        chip(limit, "visited"),
        t("vòng", "rounds"),
      );
    else
      action = math(
        chip("i = " + active, "current"),
        v.line === 7 ? (active <= k ? "≤" : ">") : "·",
        chip("k = " + k, "best"),
      );
    return chart + action;
  }

  function universityBoard(v, t, predict) {
    const { school, index, scanned, totals } = v.tally,
      { winner } = v.locals;
    const tables = [v.args[0].NewYork, v.args[0].California];
    const names = ["New York", "California"];
    const tied = winner === "No Winner";
    const comparing = school == null;
    const limit = 4;
    const rows = Math.max(1, Math.min(limit, Math.max(...tables.map((a) => a.length))));
    const long = tables.some((a) => a.length > limit);
    const height = 122 + rows * 54 + (long ? 26 : 0);
    const ink = "var(--state-ink,var(--ls-text))";
    let body = "";
    const campus = `<g fill="${ink}">
     <path d="M-22 -7L0 -19L22 -7Z M-19 -4h38v3h-38Z M-16 1h5v13h-5Z M-3 1h6v13h-6Z M11 1h5v13h-5Z M-20 16h40v4h-40Z"/>
   </g>`;
    const student = `<g fill="${ink}">
     <path d="M-16-9L0-16L16-9L0-3Z M-8-4L0-1L8-4V0A8 8 0 0 1-8 0Z M-14 17Q-13 9 0 9T14 17Z M12-8H14V2H12Z"/>
   </g>`;
    tables.forEach((entries, s) => {
      const x = s ? 360 : 120;
      const winning = winner === names[s] + " University";
      const active = !predict && school === s;
      const tone = winning
        ? "best"
        : tied
          ? "visited"
          : active
            ? "current"
            : totals[s] != null
              ? "visited"
              : "";
      body += `<g transform="translate(${x} 0)">
     <g ${state(tone)}>
       <rect x="-107" y="5" width="214" height="99" rx="16"/>
       <g transform="translate(-72 35) scale(.78)">${campus}</g>
       ${mark(18, 41, names[s], "", 21)}
       ${mark(0, 89, totals[s] ?? "?", "", 39)}
       ${winning ? mark(50, 84, "★", "best", 24) : ""}
     </g>`;
      if (!entries.length) body += mark(0, 150, "∅", "", 27);
      const start = Math.max(0, Math.min(scanned[s] - 2, entries.length - limit));
      entries.slice(start, start + limit).forEach(({ score, student_id }, r) => {
        const i = start + r,
          seen = i < scanned[s],
          focus = active && i === index;
        const pass = score != null && score >= 90;
        const rowTone = seen ? (pass ? "correct" : "invalid") : "";
        const y = 140 + r * 54;
        const num = score ?? "NULL";
        body += `<g transform="translate(0 ${y})" data-student="${s}-${i}">
       <g ${state(rowTone)}>
         <rect x="-104" y="-22" width="208" height="44" rx="11"/>
         <g transform="translate(-81 0) scale(.82)">${student}</g>
         ${mark(-39, 6, "#" + student_id, "", Math.min(16, 90 / (" " + student_id).length))}
         ${mark(27, 7, num, "", Math.min(22, 100 / String(num).length))}
         ${mark(80, 7, seen ? (pass ? "✓" : "✕") : "·", "", 20)}
       </g>
       ${focus ? stroke("M-113 -16V16", "current") : ""}
       </g>`;
      });
      if (long && entries.length)
        body += mark(
          0,
          height - 7,
          `${start + 1}–${Math.min(start + limit, entries.length)} / ${entries.length}`,
          "",
          15,
        );
      body += "</g>";
    });
    const [ny, ca] = totals;
    const relation = ny === ca ? "=" : ny > ca ? ">" : "<";
    body += mark(240, 83, comparing ? relation : "·", winner ? "best" : "", 25);
    const label = names.map((s, i) => s + " " + (totals[i] ?? "?")).join(", ");
    const chart = sketch(480, height, body, label, 0);
    let caption;
    if (winner) caption = math(chip(tied ? "= No Winner" : "★ " + winner, "best"));
    else if ([12, 14].includes(v.line)) {
      const first = v.line === 12 ? 0 : 1;
      caption = math(
        names[first],
        chip(totals[first], "visited"),
        ">",
        chip(totals[1 - first], "visited"),
        names[1 - first],
        chip(v.branch ? "✓" : "✕", v.branch ? "correct" : "invalid"),
      );
    } else if (comparing)
      caption = math(chip(ny, "visited"), escapeHtml(relation), chip(ca, "visited"), "→", chip("?"));
    else if (index != null) {
      const { score } = tables[school][index];
      if (v.line === 2 || v.line === 7)
        caption = math(
          chip(totals[school] - 1),
          " + ",
          chip(1, "correct"),
          "=",
          chip(totals[school], "visited"),
        );
      else
        caption = math(
          chip(score ?? "NULL", "current"),
          "≥",
          90,
          chip(v.branch ? "✓" : "✕", v.branch ? "correct" : "invalid"),
        );
    } else if (!predict && totals[school] != null)
      caption = math(names[school], t("đạt", "qualified"), chip(totals[school], "visited"));
    else caption = math(t("Điểm", "Score"), "≥", chip(90, "current"), "→", chip("+1", "correct"));
    return chart + caption;
  }

  function taskAssignmentBoard(v, t, predict) {
    const [rawTasks, rawWorkers, pills, strength] = v.args;
    const { line, locals, assignment: a, final } = v;
    const tasks = predict ? rawTasks : locals.tasks,
      workers = predict ? rawWorkers : locals.workers;
    const { count, task, candidate, pairs, left, outcome } = a;
    const byTask = new Map(pairs.map((pair) => [pair.task, pair]));
    const used = new Set(pairs.map((pair) => pair.worker));
    const missing = [14, 15, 19, 20, 21, 22, 23].includes(line) && candidate == null;
    const tried = count != null;
    const pill = `<svg aria-hidden="true" viewBox="-16 -16 32 32" style="width:26px;height:26px;margin:0"><g transform="rotate(-40)" ${state("current")}><rect x="-14" y="-7" width="28" height="14" rx="7"/><path d="M0-7H7a7 7 0 0 1 0 14H0Z" fill="var(--state-line)"/></g></svg>`;
    const limit = Math.min(tasks.length, workers.length);
    const range = () => {
      if (final) return chip(t("Tối đa", "Maximum") + " " + count, "best");
      if (!tried) return chip("k = ?");
      const tone = outcome == null ? "current" : outcome ? "correct" : "invalid";
      if (limit > 5) return row(chip("k = " + count, tone), chip("[" + locals.lo + ", " + locals.hi + "]"));
      return row(
        "k",
        strip(seq(limit + 1), (i) =>
          i === count
            ? tone
            : i < locals.lo
              ? "correct"
              : i === locals.lo
                ? "best"
                : i > locals.hi
                  ? "invalid"
                  : "",
        ),
      );
    };
    const header = math(
      range(),
      row(pill, chip("× " + left, left < pills ? "visited" : ""), chip("+" + strength, "current")),
    );
    const avatar = (x, y, value, tone, w) => `<g transform="translate(${x} ${y})" ${state(tone)}>
    <rect x="${-w / 2}" y="-24" width="${w}" height="48" rx="15"/>
    <g transform="translate(${-w / 2 + 19} -1)" fill="var(--state-ink,var(--ls-text))">
      <path d="M-7-6a7 7 0 1 0 14 0a7 7 0 1 0-14 0M-12 13Q-12 3 0 3T12 13Z"/>
    </g>${mark(14, 7, value, "", 20)}</g>`;
    // The upper slots stay attached to tasks, so taking a worker never reorders previous matches.
    const slots = (values, render, label, height, description) => {
      const unit = Math.max(
        90,
        Math.floor(390 / values.length),
        56 + 12 * String(Math.max(...values, ...workers, strength)).length,
      );
      const width = 86 + unit * values.length;
      let body = label;
      values.forEach((value, i) => {
        body += render(value, i, 82 + (i + 0.5) * unit, unit - 14);
      });
      return sketch(
        width,
        height,
        body,
        description + " · " + values.join(", "),
        width > 500 ? width * 0.8 : 0,
      );
    };
    const jobs = slots(
      tasks,
      (need, i, x, w) => {
        const active = task === i,
          pair = byTask.get(i);
        const selected = !tried || i < count;
        const tone = pair
          ? final
            ? "best"
            : "correct"
          : active
            ? missing
              ? "invalid"
              : "current"
            : tried && selected
              ? "visited"
              : "";
        const person = pair?.worker ?? (active ? candidate : null);
        const boosted = pair?.boosted ?? (active && a.boosted);
        const link = pair ? "correct" : "current";
        let body = `<g opacity="${selected ? 1 : 0.38}" ${active ? "data-ls-focus" : ""}>
      <g transform="translate(${x} 38)" ${state(tone)}>
        <path class="ls-link" d="M-13 -20V-27Q-13-31-9-31H9Q13-31 13-27V-20"/>
        <rect x="${-w / 2}" y="-21" width="${w}" height="46" rx="9"/>
        ${mark(0, 9, need, "", 22)}
      </g>`;
        if (person != null) {
          body += boosted
            ? mark(x, 92, "+" + strength, "current", 18)
            : stroke(`M${x} 104V73m-6 6 6-6 6 6`, link, !pair);
          body += avatar(x, 137, workers[person], link, w);
        } else if (selected) {
          body += `<g ${state(tone)}><rect x="${x - w / 2}" y="113" width="${w}" height="48" rx="15" stroke-dasharray="5 6"/>${mark(x, 144, active && missing ? "×" : "?", "", 22)}</g>`;
        }
        return body + "</g>";
      },
      mark(37, 46, t("Việc", "Task"), "", 17) + mark(37, 144, t("Ghép", "Match"), "", 17),
      169,
      t("Việc", "Tasks") +
        " · " +
        pairs
          .map((p) => workers[p.worker] + (p.boosted ? " + " + strength : "") + " ≥ " + tasks[p.task])
          .join(", "),
    );
    const pool = slots(
      workers,
      (power, i, x, w) => {
        const skip = tried && i < workers.length - count;
        if (used.has(i)) return mark(x, 36, "✓", "correct", 24);
        if (candidate === i) return `<g data-ls-focus>${mark(x, 39, "↑", "current", 29)}</g>`;
        const tone = skip ? "" : missing ? "invalid" : "visited";
        return `<g opacity="${skip ? 0.38 : 1}">${avatar(x, 30, power, tone, w)}</g>`;
      },
      mark(37, 36, t("Chờ", "Free"), "", 17),
      60,
      t("Sức ban đầu", "Initial strengths"),
    );
    const pair = byTask.get(task);
    const worker = pair?.worker ?? candidate;
    let action;
    if (final) action = math(t("Đã dùng", "Used"), pill, chip(pills - left, "visited"), "/", pills);
    else if (outcome != null && (line === 34 || line === 36 || line === 31))
      action = math(
        chip(`k = ${count} ${outcome ? "✓" : "✕"}`, outcome ? "correct" : "invalid"),
        "→",
        outcome ? "lo" : "hi",
        "=",
        chip(outcome ? count : count - 1, "visited"),
      );
    else if (worker != null)
      action = math(
        chip(workers[worker], "visited"),
        a.boosted ? chip("+" + strength, "current") : "",
        "≥",
        chip(tasks[task], "correct"),
        pair ? "✓" : "?",
      );
    else if (missing) {
      const strongest = workers.findLast((_, i) => !used.has(i));
      action = math(
        chip(strongest, "visited"),
        a.boosted ? chip("+" + strength, "current") : "",
        "&lt;",
        chip(tasks[task], "invalid"),
        left && !a.boosted ? pill : "✕",
      );
    } else if (task != null) action = math(t("Sức", "Power"), "≥", chip(tasks[task], "current"));
    else if (outcome === true) action = math(chip(count, "correct"), t("việc đã giao", "tasks assigned"), "✓");
    else if (tried)
      action = math(
        chip(count, "visited"),
        t("việc dễ nhất", "easiest tasks"),
        "↔",
        chip(count, "visited"),
        t("người khỏe nhất", "strongest workers"),
      );
    else action = math(t("Sức", "Power"), "≥", t("Yêu cầu", "Requirement"), "✓");
    return header + jobs + pool + action;
  }

  function beautyBoard(v, t, predict) {
    const { approach, event, activeQuery: q, comparison, selectedIndex, final } = v;
    const sweep = approach === 1;
    const items = v.itemsSorted ? v.sortedItems : v.items;
    const budget = t("Ngân sách", "Budget"),
      beauty = t("Độ đẹp", "Beauty"),
      price = t("Giá", "Price");
    const index = q?.originalIndex;
    const placed = q && v.resolved[index];
    const searching = q && !sweep && selectedIndex == null && !event.startsWith("pick-query");
    const focus = searching ? (event === "check-search" ? null : v.mid) : v.activeItemIndex;
    const updating = event === "raise-best" || event === "prefix-best";
    // The last affordable price and the item contributing the maximum may be different.
    let count = sweep ? v.pointer + Number(event === "raise-best") : v.prefix.length;
    if (!sweep && !q && ["prefix-best", "append-price"].includes(event)) count = v.activeItemIndex + 1;
    if (!sweep && q) count = selectedIndex == null ? (v.lo ?? 0) : selectedIndex + 1;
    if (final) count = items.filter((item) => item.price <= Math.max(...v.queries)).length;
    let winner = -1;
    for (let i = 0; i < count; i++) if (winner < 0 || items[i].beauty > items[winner].beauty) winner = i;
    const limit = q ? items.filter((item) => item.price <= q.value).length : null;
    const boundary = q && (sweep || selectedIndex != null);
    const maxBeauty = Math.max(...items.map((i) => i.beauty));
    const labelWidth = 84;
    const unit = Math.max(
      57,
      Math.floor(390 / items.length),
      20 + 11 * String(Math.max(maxBeauty, ...items.map((i) => i.price))).length,
    );
    const width = labelWidth + unit * items.length + 8;
    const x = (i) => labelWidth + unit * (i + 0.5);
    const bar = Math.min(unit - 18, 60);
    const height = sweep ? 205 : 248;
    let body = mark(39, 89, beauty, "", 17) + mark(39, 182, price, "", 17);
    if (!sweep) body += mark(39, 229, "Max", "", 17);
    if (searching && v.hi > v.lo) {
      body += stroke(`M${x(v.lo - 0.5) + 5} 15 v-8 H${x(v.hi - 0.5) - 5} v8`, "current");
    }
    if (boundary) body += stroke(`M${x(limit - 0.5)} 12 V${height - 5}`, "invalid", true);
    body += stroke(`M${labelWidth} 148 H${width - 8}`);
    items.forEach(({ price, beauty }, i) => {
      const current = i === focus;
      const follow = current || (placed && i === winner) || (q && !sweep && i === selectedIndex);
      const checked = current && comparison?.price != null;
      const rejected = (boundary && i >= limit) || (searching && i >= v.hi);
      let tone = i < count ? "visited" : rejected ? "invalid" : "";
      if (current) tone = checked ? (comparison.allowed ? "correct" : "invalid") : "current";
      const best = i === winner && !final;
      const h = Math.max(6, (85 * beauty) / maxBeauty);
      const fill = best ? "best" : tone || "visited";
      body += `<g transform="translate(${x(i)} 0)" ${follow ? "data-ls-focus" : ""}>
       <g ${state(fill)}><rect x="${-bar / 2}" y="${146 - h}" width="${bar}" height="${h}" rx="6" style="fill:var(--state-line)!important;stroke:none!important" opacity="${best ? 1 : rejected ? 0.28 : tone ? 0.85 : 0.5}"/></g>
       ${mark(0, 136 - h, beauty, best ? "best" : tone, 20)}
       ${best ? mark(0, 113 - h, "★", "best", 18) : ""}
       <g ${state(tone)}><rect x="${-(unit - 16) / 2}" y="158" width="${unit - 16}" height="35" rx="10"/>${mark(0, 182, price, "", 18)}</g>
     </g>`;
      if (!sweep) {
        const read = i === selectedIndex && q;
        const active = read || current;
        body += tile(
          x(i),
          224,
          v.prefix[i] ?? "·",
          read ? "best" : active ? "current" : v.prefix[i] != null ? "visited" : "",
          false,
          Math.min(unit - 14, 124),
        );
      }
    });
    const chart = sketch(
      width,
      height,
      body,
      items.map((i) => `${price} ${i.price} · ${beauty} ${i.beauty}`).join(", "),
      width > 500 ? width * 0.82 : 0,
    );
    // Keep answer slots in the input order, even when the sweep visits budgets out of order.
    const step = Math.max(
      52,
      Math.floor(374 / v.queries.length),
      18 + 11 * String(Math.max(...v.queries, maxBeauty)).length,
    );
    const w = 100 + step * v.queries.length;
    let slots = mark(47, 27, budget, "", 16) + mark(47, 86, t("Đáp án", "Answer"), "", 16);
    v.queries.forEach((amount, i) => {
      const active = i === index;
      const done = v.resolved[i];
      const tone = active ? "current" : done ? "visited" : "";
      const center = 97 + step * (i + 0.5);
      slots +=
        mark(center, 28, amount, tone, 20) +
        mark(center, 52, "↓", tone, 19) +
        tile(
          center,
          80,
          done ? v.answers[i] : "?",
          done ? "best" : active ? "current" : "",
          active,
          Math.min(step - 8, 124),
        );
    });
    const pairs = v.queries.map((amount, i) => amount + " → " + (v.resolved[i] ? v.answers[i] : "?"));
    const results = sketch(
      w,
      106,
      slots,
      budget + " → " + beauty + ". " + pairs.join(", "),
      w > 500 ? w * 0.82 : 0,
    );
    let caption;
    if (final)
      caption = math(t("Đáp án theo thứ tự ban đầu", "Answers in original order"), chip("✓", "correct"));
    else if (placed)
      caption = math(budget, chip(q.value, "current"), "→", beauty, chip(v.answers[index], "best"));
    else if (updating)
      caption = math(
        "max(",
        chip(v.previousBest, "visited"),
        ",",
        chip(items[focus].beauty, "current"),
        ") =",
        chip(v.best, "best"),
      );
    else if (comparison?.price != null && q && (sweep || searching)) {
      const { allowed } = comparison;
      caption = math(
        price,
        chip(comparison.price, allowed ? "correct" : "invalid"),
        allowed ? "≤" : ">",
        budget,
        chip(q.value, "current"),
        allowed ? "✓" : "✕",
      );
    } else if (q && selectedIndex != null)
      caption =
        selectedIndex < 0
          ? math(t("Không đủ tiền", "Nothing fits"), "→", chip(0, "best"))
          : math(chip(`Max[${selectedIndex}]`, "current"), "→", chip(v.prefix[selectedIndex], "best"));
    else if (q && searching)
      caption = math(chip(`[${v.lo}, ${v.hi})`, "current"), focus != null ? chip(`mid = ${focus}`) : "");
    else if (q) caption = math(budget, chip(q.value, "current"), "★", sweep ? chip(v.best, "best") : chip("?"));
    else if (event === "sort-queries")
      caption = math(budget, "↑", ...v.orderedQueries.map((o) => chip(o.value, "visited")));
    else if (!sweep && v.activeItemIndex != null)
      caption = math(beauty, chip(items[focus].beauty, "current"), "★", chip(v.best, "best"));
    else if (!v.itemsSorted || predict)
      caption = math(price, "≤", budget, "→", chip("★ " + beauty + " ?", "best"));
    else caption = math(price, chip(t("Thấp", "Low"), "visited"), "→", chip(t("Cao", "High"), "visited"));
    return chart + caption + results;
  }

  function walkingRobotBoard(v, t, predict, frame) {
    const {
      args: [ops, args],
      robot: { index, operation, travelled, finished },
      locals: l,
      line,
    } = v;
    const [width, height] = args[0];
    const w = width - 1,
      h = height - 1,
      loop = 2 * (w + h);
    const moving = operation === "step";
    const num = moving ? args[index][0] : 0;
    const moved = frame?.distance ?? (finished ? num : 0);
    const intermediate = moved > 0 && moved < num;
    const final = v.final && !intermediate;
    const preview = moving && !finished && line >= 12;
    const reading = operation === "getDir" || operation === "getPos";
    // Corners keep the direction of arrival. Offset zero faces east only before the first move.
    function point(distance) {
      if (!distance) return [0, 0, "East"];
      const p = distance % loop || loop;
      if (p <= w) return [p, 0, "East"];
      if (p <= w + h) return [w, p - w, "North"];
      if (p <= 2 * w + h) return [2 * w + h - p, h, "West"];
      return [0, loop - p, "South"];
    }
    const [rx, ry, face] = intermediate ? point(travelled + moved) : [...(l.pos ?? [0, 0]), l.face ?? "East"];
    const arrows = { East: "→", North: "↑", West: "←", South: "↓" };
    const angles = { East: 0, North: -90, West: 180, South: 90 };
    const tone = final ? "best" : reading ? "correct" : "current";
    const unit = Math.min(80, 400 / width, 260 / height);
    const compact = unit < 32;
    const dx = compact ? Math.min(380 / w, 112) : unit;
    const dy = compact ? Math.min(236 / h, 92) : unit;
    const x = (i) => 240 + (i - w / 2) * dx;
    const y = (j) => 46 + (h - j) * dy;
    let grid = "";
    if (!compact) {
      for (let i = 0; i < width; i++)
        for (let j = 0; j < height; j++) {
          const border = i === 0 || i === w || j === 0 || j === h;
          grid += `<rect x="${x(i) - unit / 2 + 2}" y="${y(j) - unit / 2 + 2}" width="${unit - 4}" height="${unit - 4}" rx="8" opacity="${border ? 0.8 : 0.24}"/>`;
        }
    } else grid += `<rect x="${x(0)}" y="${y(h)}" width="${w * dx}" height="${h * dy}" rx="4" opacity=".45"/>`;
    const ticks = (last, active, spacing) =>
      compact
        ? [...new Set([0, active, last])].filter((i) => i === active || Math.abs(i - active) * spacing > 24)
        : seq(last + 1);
    for (const i of ticks(w, rx, dx)) grid += mark(x(i), y(0) + 57, i, i === rx ? tone : "", 16);
    for (const j of ticks(h, ry, dy))
      grid += mark(x(0) - (compact ? 32 : unit / 2 + 11), y(j) + 5, j, j === ry ? tone : "", 16);

    // A trail never needs more than one lap, even for a very large step(num).
    function trail(start, length, color, dashed = false) {
      if (!length) return "";
      const points = seq(Math.min(loop, length) + 1).map((i) => {
        const [a, b] = point(start + i);
        return x(a) + "," + y(b);
      });
      return `<g ${state(color)}><polyline points="${points.join(" ")}" style="stroke-width:${dashed ? 3 : 5};stroke-linejoin:round" ${dashed ? 'stroke-dasharray="6 7"' : ""}/></g>`;
    }
    grid += trail(0, loop, "", true);
    grid += trail(0, travelled, "visited");
    if (moved) grid += trail(travelled, moved, tone);
    if (preview) {
      const [a, b] = point(travelled + num);
      grid +=
        trail(travelled, num, "current", true) +
        `<circle ${state("current")} cx="${x(a)}" cy="${y(b)}" r="12" stroke-dasharray="4 3"/>`;
    }
    const scale = compact ? 0.83 : Math.min(1, unit / 64);
    grid += `<g data-position="${rx},${ry}" data-direction="${face}" ${state(tone)} transform="translate(${x(rx)} ${y(ry)}) scale(${scale})">
      <g transform="rotate(${angles[face]})"><path d="M22 -11L36 0 22 11Z" fill="var(--state-ink)"/></g>
      <g stroke="var(--state-ink)" stroke-width="3" stroke-linecap="round">
        <path d="M0 -13V-21M-19 -4v9M19 -4v9M-8 16v3M8 16v3"/>
        <circle cy="-22" r="3" style="fill:var(--state-ink)"/>
        <rect x="-17" y="-13" width="34" height="29" rx="9" style="stroke:var(--state-ink);fill:var(--state-bg)"/>
        <rect x="-12" y="-7" width="24" height="13" rx="6" style="stroke:none;fill:var(--state-ink)"/>
        <path d="M-5 -2v3M5 -2v3" stroke="var(--state-bg)"/>
        <path d="M-4 11h8" stroke-width="2"/>
      </g></g>`;
    const board = sketch(480, y(0) + 67, grid, `${width} × ${height} · [${rx}, ${ry}] · ${face}`, 0);
    const stateRow = math(
      chip(`[${rx}, ${ry}]`, operation === "getDir" ? "visited" : tone),
      chip(arrows[face] + " " + face, operation === "getPos" ? "visited" : tone),
    );
    if (predict) {
      const moves = ops.flatMap((op, i) => (op === "step" ? [args[i][0]] : []));
      const plan = moves.length > 5 ? [...moves.slice(0, 3), "…", moves.at(-1)] : moves;
      return (
        math(chip(`${width} × ${height}`), ...plan.map((n) => chip(n === "…" ? n : "+" + n, "visited"))) +
        board +
        stateRow
      );
    }
    let action;
    if (operation === "Robot")
      action = math(
        chip(`${width} × ${height}`),
        line >= 5
          ? chip(`↺ 2 × (${w} + ${h}) = ${loop}`, "visited")
          : chip(line === 3 ? "w = " + w : "h = " + h, "current"),
      );
    else if (moving) {
      const progress = frame
        ? num > 16
          ? `${Math.floor(num / loop)} × ${loop} + ${num % loop}`
          : `${moved} / ${num}`
        : line === 11
          ? `↺ ${loop}`
          : `(${travelled % loop} + ${num}) % ${loop} = ${l.d}`;
      action = math(
        chip(`step(${num})`, "current"),
        chip(progress, "visited"),
        line === 16 ? chip("p = " + loop, "correct") : "",
      );
    } else {
      action = math(
        chip(operation + "()", "correct"),
        t("Lệnh", "Call"),
        chip(index + " / " + (ops.length - 1)),
      );
    }
    return action + board + stateRow;
  }

  function almostEquivalentBoard(v, t, predict) {
    const { args: words, locals: l, line, branch, final } = v;
    const n = words[0].length;
    const letters = l.letters ?? [...new Set(words.join(""))].sort();
    const counting = line >= 6 && line <= 9 && !(line === 6 && !branch);
    const comparing = line >= 12 && line <= 17 && !(line === 12 && !branch);
    const active = comparing ? l.ch : null;
    const complete = line === 19 || (line === 12 && !branch);
    const verdict = line === 16 || line === 17;
    const color = verdict ? (l.gap > 3 ? "invalid" : "correct") : "current";
    const tables = [l.first, l.second];

    // Only the letters on the left of the cursor have already been counted.
    const cursor = counting ? l.i : 0;
    const start = Math.min(Math.max(0, cursor - 4), Math.max(0, n - 9));
    const indices = seq(Math.min(n, 9)).map((i) => start + i);
    const cell = Math.min(54, 370 / indices.length);
    const pos = (j) => 271 + (j - (indices.length - 1) / 2) * cell;
    let tiles = "";
    if (counting) tiles += mark(pos(cursor - start), 15, "i=" + cursor, "current", 14);
    words.forEach((word, k) => {
      const y = (counting ? 44 : 26) + 53 * k;
      tiles += mark(43, y + 6, "word" + (k + 1), "", 17);
      if (start > 0) tiles += mark(77, y + 5, "…");
      if (start + indices.length < n) tiles += mark(467, y + 5, "…");
      indices.forEach((i, j) => {
        const tone =
          comparing && word[i] === active
            ? color
            : counting && i === cursor
              ? "current"
              : complete
                ? "correct"
                : line >= 11 || (line === 6 && !branch) || (counting && i < cursor)
                  ? "visited"
                  : "";
        tiles += tile(pos(j), y, word[i], tone, false, cell - 5);
      });
    });
    const strip = sketch(476, counting ? 124 : 106, tiles, words.join(" · "), 0);
    if (predict) {
      return strip + math(t("Độ chênh", "Gap"), chip("0 · 1 · 2 · 3  ✓", "correct"), chip("4+  ✕", "invalid"));
    }

    const header =
      mark(34, 18, t("Chữ", "Letter"), "", 14) +
      mark(147, 18, "word1") +
      mark(303, 18, "word2") +
      mark(431, 18, t("Chênh", "Gap"), "", 14);
    const unitCount = Math.min(n, 6);
    const rowHeight = letters.length > 5 ? 39 : 47;
    const rows = letters
      .map((ch, i) => {
        const y = i * rowHeight + rowHeight / 2;
        const selected = active === ch;
        // With sorted letters the earlier checks have all passed. A failed check stops the loop.
        const checked = complete || (comparing && ch < active);
        const gap =
          selected && line >= 15 ? l.gap : checked ? Math.abs((l.first[ch] ?? 0) - (l.second[ch] ?? 0)) : null;
        const focus = counting && words[line === 9 ? 1 : 0][cursor] === ch;
        const tone = selected ? color : checked ? "correct" : focus ? "current" : "";
        const counters = tables
          .map((table, k) => {
            const x = 74 + k * 156;
            const amount = table?.[ch] ?? 0;
            const writing = counting && line === 8 + k && words[k][cursor] === ch;
            const reading = selected && line === 13 + k;
            const ink = selected && verdict ? color : writing || reading ? "current" : amount ? "visited" : "";
            let units = "";
            if (n <= 6) {
              const spacing = Math.min(23, 99 / unitCount);
              for (let j = 0; j < unitCount; j++) {
                const cx = x + 48 + (j - (unitCount - 1) / 2) * spacing;
                units += `<circle cx="${cx}" cy="${y}" r="6.3" style="fill:${j < amount ? "var(--state-ink)" : "var(--ls-bg)"}"/>`;
              }
            } else {
              units = `<path d="M${x} ${y}h96" style="stroke:var(--ls-line);stroke-width:9;opacity:.28"/>`;
              if (amount)
                units += `<path d="M${x} ${y}h${(96 * amount) / n}" style="stroke:var(--state-ink);stroke-width:9"/>`;
            }
            return `<g ${state(ink)}><g>${units}</g>${mark(x + 120, y + 6, table ? amount : "·", "", 17)}</g>`;
          })
          .join("");
        const badge = gap == null ? "·" : (checked || verdict ? (gap > 3 ? "✕ " : "✓ ") : "") + gap;
        return `<g data-letter="${ch}" ${state(tone)} ${focus || selected ? "data-ls-focus" : ""}>
      <rect x="4" y="${y - rowHeight / 2 + 3}" width="468" height="${rowHeight - 6}" rx="10" style="stroke-width:${focus || selected ? 2 : 1}"/>
      ${mark(34, y + 6, ch, "", 21)}${counters}${mark(431, y + 6, badge, "", 17)}</g>`;
      })
      .join("");
    const label = letters.join(" · ");
    const table =
      letters.length <= 6
        ? sketch(
            476,
            27 + letters.length * rowHeight,
            header + `<g transform="translate(0 26)">${rows}</g>`,
            label,
            0,
          )
        : sketch(476, 22, header, label, 0) + sketch(476, letters.length * rowHeight, rows, label, 0);
    let action;
    if (complete)
      action = math(chip("✓ " + letters.length + " / " + letters.length, "correct"), final ? chip("True", "best") : "");
    else if (comparing) {
      const expression =
        `|${line >= 13 ? l.x : "?"} − ${line >= 14 ? l.y : "?"}|` +
        (line >= 15 ? " = " + l.gap : "") +
        (verdict ? (l.gap > 3 ? " > 3" : " ≤ 3") : "");
      action = math(chip(active, color), chip(expression, color), final ? chip("False", "invalid") : "");
    } else if (counting) {
      const value = (k) =>
        chip(
          `${words[k][cursor]} ${line >= 8 + k ? "+1" : ""}`,
          line === 8 + k ? "current" : line > 8 + k ? "visited" : "",
        );
      action = math("word1", value(0), "·", "word2", value(1));
    } else if (line <= 4)
      action = math(chip("first = {}", "current"), line === 4 ? chip("second = {}", "current") : "");
    else action = math(t("Số chữ khác nhau", "Distinct letters"), chip(letters.length, "visited"));
    return strip + table + action;
  }

  function equalCountBoard(v, t, predict) {
    const {
      args: [s, count],
      locals: l,
      line,
      branch,
      final,
      matches,
    } = v;
    const letters = [...new Set(s)];
    const overview = predict || line <= 4;
    const result = final || (line === 6 && !branch);
    const scanning = line >= 12 && line <= 29;
    const checking = line === 28 || line === 29;
    const removing = line >= 20 && line <= 25;
    // At the loop header the new character is visible but not yet counted.
    const incoming = line === 12 && branch;
    const left = scanning ? l.left + (line >= 21 && line <= 25 ? 1 : 0) : 0;
    const right = scanning ? l.right - (incoming ? 1 : 0) : -1;
    const width = line >= 7 && !result ? l.width : null;
    const full = right - left + 1 === width;
    const valid = checking && l.matched === l.kinds;
    const tone = valid ? "correct" : checking && full ? "invalid" : "current";
    const total = chip(t("Tổng ", "Total ") + (l.ans ?? 0), "best");
    const wide = s.length > 11;
    // Pin both ends of the window. Compress only the middle on large inputs.
    const focus = scanning ? l.right : width != null ? width - 1 : 0;
    const indices = wide
      ? [
          ...new Set(
            [
              0,
              s.length - 1,
              left - 1,
              left,
              left + 1,
              focus - 2,
              focus - 1,
              focus,
              focus + 1,
              focus + 2,
            ].filter((i) => i >= 0 && i < s.length),
          ),
        ].sort((a, b) => a - b)
      : seq(s.length);
    const slots = [];
    for (const i of indices) {
      if (slots.length && i > slots.at(-1) + 1) slots.push(null);
      slots.push(i);
    }
    const cell = Math.min(58, 468 / slots.length);
    const x = (j) => 238 + (j - (slots.length - 1) / 2) * cell;
    let body = slots
      .map((i, j) => {
        if (i === null) return mark(x(j), 54, "…");
        const inside = i >= left && i <= right;
        const extra = removing && i === l.left;
        const next = incoming && i === l.right;
        const color = extra
          ? "invalid"
          : next
            ? "current"
            : inside
              ? tone
              : scanning && i < left
                ? "visited"
                : "";
        const symbol = extra ? "−" : next ? "+" : i;
        return mark(x(j), 16, symbol, color, 15) + tile(x(j), 48, s[i], color, false, cell - 5);
      })
      .join("");
    const sketchBoard = (height) =>
      sketch(
        476,
        height,
        body,
        `${s} · count = ${count} · ${result ? l.ans : scanning ? s.slice(left, right + 1) : "?"}`,
        0,
      );
    if (result) {
      matches.forEach(([a, b], i) => {
        const y = 100 + 41 * i;
        const start = wide ? 6 : x(a) - cell / 2 + 2;
        const size = wide ? 464 : (b - a + 1) * cell - 4;
        const text = s.slice(a, b + 1);
        const label = wide
          ? mark(
              238,
              y + 6,
              `[${a}, ${b}]  ${text.length > 22 ? text.slice(0, 10) + "…" + text.slice(-10) : text}`,
            )
          : seq(b - a + 1)
              .map((j) => mark(x(a + j), y + 6, text[j], "", 19))
              .join("");
        body += `<g data-substring="${a}-${b}" ${state("correct")}><rect x="${start}" y="${y - 17}" width="${size}" height="34" rx="10"/>${label}</g>`;
      });
      return (
        sketchBoard(84 + 41 * matches.length) +
        math(
          l.ans > matches.length
            ? t("5 đoạn gần nhất", "Last 5 matches")
            : !l.ans
              ? t("Không có đoạn hợp lệ", "No matches")
              : "",
          total,
        )
      );
    }
    if (width && !wide) {
      const a = scanning ? Math.max(0, l.right - width + 1) : 0;
      const b = scanning ? Math.min(s.length - 1, a + width - 1) : width - 1;
      const start = x(a) - cell / 2 + 3,
        end = x(b) + cell / 2 - 3;
      body += stroke(`M${start} 77v7H${end}v-7`, tone, !full && !valid);
    }
    if (overview) {
      const options = seq(Math.min(l.limit, 4));
      if (l.limit > 4) options[3] = l.limit - 1;
      const longest = Math.max(1, l.limit * count);
      options.forEach((k, i) => {
        const y = 105 + 40 * i;
        const size = Math.min(85, (296 * count) / longest);
        body += mark(72, y + 6, `${k + 1} × ${count} = ${(k + 1) * count}`, "", 17);
        if (k > i) body += mark(137, y + 5, "…");
        for (let j = 0; j <= k; j++) {
          body += `<rect ${state("visited")} x="${154 + size * j}" y="${y - 13}" width="${size - 4}" height="26" rx="6"/>`;
          if (size >= 12 * count + 6) {
            const mid = 152 + size * (j + 0.5);
            for (let u = 0; u < count; u++) {
              const x = mid + (u - (count - 1) / 2) * 12;
              body += `<circle cx="${x}" cy="${y}" r="3" style="fill:var(--visited-ink);stroke:none"/>`;
            }
          }
        }
      });
      return (
        sketchBoard(84 + 40 * options.length) +
        math(
          t("Độ dài có thể", "Possible lengths"),
          chip(options.length ? t("số chữ khác nhau × ", "distinct letters × ") + count : "∅", "current"),
        )
      );
    }
    const cols = Math.min(letters.length, letters.length > 12 ? 6 : 4);
    const gap = 464 / cols;
    const height = letters.length > 12 ? 48 : 73;
    const freq = scanning ? l.freq : {};
    letters.forEach((ch, i) => {
      const n = freq[ch] ?? 0;
      const color =
        n === count ? "correct" : n > count || (n > 0 && checking && full) ? "invalid" : n ? "current" : "";
      const cx = 238 + ((i % cols) - (cols - 1) / 2) * gap;
      const y = 100 + Math.floor(i / cols) * height;
      const card = Math.min(155, gap - 8);
      const label = `${ch}  ${n}/${count}`;
      body += `<g data-letter="${ch}" ${state(color)}><rect x="${cx - card / 2}" y="${y}" width="${card}" height="${height - 8}" rx="11"/>${mark(cx, y + (height === 48 ? 26 : 25), label, "", Math.min(19, (1.4 * (card - 9)) / label.length))}`;
      if (height > 48) {
        const units = Math.min(10, count);
        const step = Math.min(26, (card - 18) / units);
        body += "<g>";
        for (let j = 0; j < units; j++) {
          const filled = n >= count || j < Math.floor((n * units) / count);
          body += `<circle cx="${cx + (j - (units - 1) / 2) * step}" cy="${y + 46}" r="${Math.min(8, step * 0.34)}" style="${filled ? "fill:var(--state-ink)" : "fill:var(--ls-bg)"}"/>`;
        }
        body += "</g>";
      }
      body += "</g>";
    });
    const header = math(
      t("Độ dài", "Length"),
      chip(width ? `${l.kinds} × ${count} = ${width}` : `${l.kinds} × ${count}`, "current"),
      total,
    );
    let status = "";
    if (checking)
      status = math(
        chip(valid ? (line === 29 ? "✓ +1" : "✓") : full ? "✕" : "…", tone),
        t("Số chữ đạt yêu cầu", "Exact counts"),
        chip(`${l.matched} / ${l.kinds}`, tone),
      );
    else if (scanning)
      status = math(
        removing
          ? chip("− " + l.old, "invalid")
          : line <= 17 && !(line === 12 && !branch)
            ? chip("+ " + l.ch, "current")
            : "",
        chip("matched = " + l.matched, "visited"),
      );
    else status = math(chip(l.kinds), t("chữ khác nhau", "distinct letters"), "×", chip(count));
    return header + sketchBoard(100 + Math.ceil(letters.length / cols) * height) + status;
  }

  function vowelSubstringBoard(v, t, predict) {
    const {
      args: [word],
      line,
      branch,
      locals,
      matches,
      final,
    } = v;
    const { left = 0, right, ch, last, limit, added, ans = 0 } = locals;
    const vowels = "aeiou";
    const active = right != null && !final && !(line === 7 && !branch);
    const reset = active && line >= 8 && !vowels.includes(ch);
    const counting = line >= 15 && line <= 17;
    const found = Object.keys(last).length;
    // Anchor each vowel to its last occurrence. Keep all five visible even on long inputs.
    const n = word.length;
    const shown = new Set([0, n - 1, ...Object.values(last)]);
    if (right != null) shown.add(right);
    if (left < n) shown.add(left);
    const focus = right ?? 0;
    for (let gap = 1; shown.size < Math.min(10, n); gap++) {
      for (const j of [focus - gap, focus + gap]) if (j >= 0 && j < n && shown.size < 10) shown.add(j);
    }
    const indices = [...shown].sort((a, b) => a - b);
    const cell = Math.min(62, 480 / indices.length);
    const width = Math.max(350, cell * indices.length + 26);
    const x = (i) => width / 2 + (indices.indexOf(i) - (indices.length - 1) / 2) * cell;
    const radius = 21;
    let body = "";
    [...vowels].forEach((letter, j) => {
      const cx = width / 2 + (j - 2) * 62,
        at = last[letter];
      const linked = at != null;
      const tone = linked ? "correct" : "";
      if (linked) {
        const hot = at === right && active;
        body += `<g opacity="${hot ? 1 : 0.58}">${stroke(`M${cx} 52C${cx} 79 ${x(at)} 68 ${x(at)} 97`, hot ? "current" : "correct")}</g>`;
      }
      body += `<g ${state(tone)}><circle cx="${cx}" cy="30" r="${radius}" ${linked ? "" : 'stroke-dasharray="4 4"'}/>
        ${mark(cx, 36, letter, "", 20)}</g>`;
      if (linked) {
        body += `<g ${state("correct")}><circle cx="${cx + 17}" cy="14" r="12"/>
          ${mark(cx + 17, 18, at, "", at > 99 ? 9 : 13)}</g>`;
      }
    });
    indices.forEach((i, j) => {
      const here = active && i === right;
      const scanned = right != null && i <= right;
      const tone = here
        ? reset
          ? "invalid"
          : "current"
        : last[word[i]] === i
          ? "correct"
          : scanned && i >= left
            ? "visited"
            : "";
      if (j && i - indices[j - 1] > 1) body += mark(x(i) - cell / 2, 87, "⋯", "", 13);
      body += `<g opacity="${i < left && !here ? 0.44 : 1}">${tile(x(i), 119, word[i], tone, here, cell - 9)}
        ${mark(x(i), 162, i, tone, n > 99 ? 12 : 15)}</g>`;
    });
    if (counting) {
      body += stroke(`M${x(left) - cell * 0.35} 169v7H${x(limit) + cell * 0.35}v-7`, "correct");
    } else if (reset) {
      body += stroke(`M${x(right) - 15} 169h30`, "invalid");
    }
    // A strip starts and ends under the corresponding letters in the source.
    matches.forEach(([a, b], j) => {
      const y = 204 + j * 41;
      const tone = final ? "best" : b === right ? "correct" : "visited";
      const folded = n > indices.length;
      const first = folded ? 14 : x(a) - cell * 0.43;
      const span = folded ? width - 28 : x(b) - x(a) + cell * 0.86;
      body += `<g ${state(tone)} data-substring="${a}-${b}"><rect x="${first}" y="${y - 16}" width="${span}" height="32" rx="10"/>`;
      if (folded) {
        const text = word.slice(a, b + 1);
        body += mark(
          width / 2,
          y + 5,
          `[${a},${b}]  ${text.length > 22 ? text.slice(0, 10) + "…" + text.slice(-10) : text}`,
          "",
          15,
        );
      } else {
        for (let i = a; i <= b; i++) body += mark(x(i), y + 6, word[i], "", 18);
      }
      body += "</g>";
    });
    const chart = sketch(width, 187 + 41 * matches.length, body, `${word} · ${found}/5`, 0);
    if (predict) return chart;
    const total = chip(`${t("Tổng", "Total")} ${ans}`, "best");
    if (final)
      return (
        chart + math(ans > matches.length ? chip(t("4 đoạn gần nhất", "Last 4 matches"), "visited") : "", total)
      );
    if (reset) return chart + math(chip(`${ch} ×`, "invalid"), t("Ngắt đoạn", "Break"), total);
    if (counting) {
      const starts = limit === left ? String(left) : `${left} … ${limit}`;
      return (
        chart +
        math(
          t("Bắt đầu", "Start"),
          chip(starts, "correct"),
          line >= 16 ? chip("+" + added, "current") : "",
          total,
        )
      );
    }
    return (
      chart + math(t("Nguyên âm", "Vowels"), chip(`${found} / 5`, found === 5 ? "correct" : "visited"), total)
    );
  }

  function cleaningRobotBoard(v, t, predict) {
    const {
      line,
      branch,
      final,
      robot,
      args: [room],
      locals,
    } = v;
    const { r = 0, c = 0, d = 0, cleaned = [], nr, nc, inside } = locals;
    const facing = ["→", "↓", "←", "↑"];
    const checking = line === 14 || line === 15 || line === 17;
    const turn = line === 20;
    const blocked = (line === 15 && !inside) || (line === 17 && !branch) || turn;
    const stop = robot.repeated || final;
    const m = room.length,
      n = room[0].length;
    const unit = Math.max(52, Math.min(92, Math.floor(270 / Math.max(m, n))));
    const x = (j) => 28 + unit * (j + 0.5),
      y = (i) => 28 + unit * (i + 0.5);
    const cleared = new Set(cleaned.map(([i, j]) => i * n + j));
    let body = "",
      marks = "";
    for (let j = 0; j < n; j++) body += mark(x(j), 18, j, "", 14);
    room.forEach((row, i) => {
      body += mark(12, y(i) + 5, i, "", 14);
      row.forEach((wall, j) => {
        const here = i === r && j === c;
        const done = cleared.has(i * n + j);
        const hit = blocked && nr === i && nc === j;
        const tone = hit
          ? "invalid"
          : here
            ? final
              ? "best"
              : robot.fresh
                ? "correct"
                : "current"
            : done
              ? "visited"
              : "";
        body += `<g transform="translate(${x(j)} ${y(i)}) scale(${unit / 90})" ${state(tone)}>
          <rect x="-42" y="-42" width="84" height="84" rx="12"/>
          ${
            wall
              ? `<rect x="-33" y="-31" width="66" height="62" rx="7" style="fill:var(--state-line,var(--ls-line));opacity:.42"/>
            <path d="M-33 -10H33M-33 10H33M0 -31V-10M-17 -10V10M17 -10V10M0 10V31" fill="none" stroke="var(--ls-bg)" stroke-width="4"/>`
              : ""
          }
        </g>`;
        if (done && !here)
          marks += `<g transform="translate(${x(j)} ${y(i)}) scale(${unit / 90})" ${state("visited")}>
          <circle r="14"/>${stroke("M-6 0l4 4 9 -9", "visited")}</g>`;
      });
    });
    const route = [...robot.corners, [r, c]];
    body += stroke("M" + route.map(([i, j]) => `${x(j)} ${y(i)}`).join("L"), "visited", true) + marks;

    // The room stays fixed. Only the robot and its forward sensor rotate.
    const heading = 90 * d;
    const tone = final ? "best" : "current";
    body += `<g data-ls-focus transform="translate(${x(c)} ${y(r)}) scale(${unit / 90})">
      <g ${state(tone)} transform="rotate(${heading})">
        <path d="M-17 -20h24M-17 20h24" stroke="var(--state-ink)" stroke-linecap="round" stroke-width="8"/>
        <circle r="24" style="fill:var(--state-line);stroke:var(--state-ink);stroke-width:1.5"/>
        <circle r="18" style="fill:var(--state-bg);stroke:none"/>
        <path d="M-10 0H10M2 -8L10 0 2 8" stroke="var(--state-ink)" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M22 -8L32 0 22 8Z" fill="var(--state-ink)"/>
      </g>`;
    if (blocked || checking) {
      const before = turn ? (d + 3) % 4 : d;
      body += `<g transform="rotate(${90 * before})">`;
      if (blocked) body += stroke("M41 -19V19", "invalid");
      else if (line === 17) body += stroke("M37 0H77m-10 -9 10 9 -10 9", "correct");
      else body += stroke("M36 0H44", "current", true);
      if (turn) body += stroke("M34 1A34 34 0 0 1 1 34m7 -8 -7 8 9 4", "current");
      body += "</g>";
    }
    body += "</g>";
    const position = `(${r}, ${c}) ${facing[d]}`;
    const grid = sketch(
      unit * n + 42,
      unit * m + 42,
      body,
      `Robot ${position} · ${cleaned.length} ${t("ô sạch", "clean cells")}`,
      n <= 5 ? 0 : undefined,
    );
    const count = chip(cleaned.length, final ? "best" : robot.fresh ? "correct" : "visited");
    if (predict)
      return grid + math(chip("→", "current"), t("Bị chặn", "Blocked"), chip("↷ 90°", "current"));
    let action = chip(position, "current");
    if (stop) action = chip(t("↻ Lặp ", "↻ Repeat ") + position, "best");
    else if (turn) action = chip(`${facing[(d + 3) % 4]} ↷ ${facing[d]}`, "current");
    else if (blocked) action = chip(inside ? t("× Vật cản", "× Obstacle") : t("× Tường", "× Wall"), "invalid");
    else if (checking) action = chip(`${facing[d]} (${nr}, ${nc})`, line === 17 ? "correct" : "current");
    else if (line === 11)
      action = robot.fresh ? chip("+1", "correct") : chip(t("Đã sạch · +0", "Clean · +0"), "visited");
    return grid + math(action, t("Đã dọn", "Cleaned"), count);
  }

  function numberBfsBoard(v, t, predict) {
    const { start, goal, nums, numCount, num, current, distance, moves, queue, queueSize, path, answer } = v;
    const label = (op, n) => `${op === "^" ? "XOR" : op} ${n < 0 ? "(" + n + ")" : n}`;
    const depth = (d) => t("Tầng ", "Level ") + d;
    const skipped = v.omitted ? row(chip(t("Đã lược bớt bước giữa", "Intermediate steps omitted"))) : "";
    if (answer === -1) {
      const body =
        tile(69, 65, start, "visited", false, 102) +
        stroke("M126 65H209M251 65H334", "invalid", true) +
        mark(230, 73, "×", "invalid", 32) +
        tile(391, 65, goal, "invalid", false, 102);
      return (
        skipped +
        sketch(460, 128, body, t("Không tới được đích", "Goal unreachable"), 0) +
        math(chip(t("Hàng đợi trống", "Queue empty"), "invalid"), "→", chip(-1, "best"))
      );
    }
    if (answer !== null) {
      const long = path.some((p) => Math.abs(p.num) > 9999 || Math.abs(p.value) > 9999);
      const space = long ? 246 : 165,
        box = long ? 108 : 72;
      const width = box + 48 + space * answer;
      let body = "";
      path.forEach(({ value, op, num }, i) => {
        const x = 24 + box / 2 + space * i;
        if (i) {
          const end = x - box / 2 - 7;
          body += stroke(`M${x - space + box / 2 + 7} 94H${end}m-8 -6l8 6 -8 6`, "correct");
          const text = label(op, num);
          body += mark(
            x - space / 2,
            78,
            text,
            "correct",
            Math.min(17, ((space - box - 12) * 1.45) / text.length),
          );
        }
        body +=
          mark(x, 40, depth(i), "", 16) + tile(x, 94, value, i === answer ? "best" : "visited", false, box);
      });
      return (
        skipped +
        sketch(width, 153, body, path.map((p) => p.value).join(" → "), answer <= 2 ? 0 : undefined) +
        math(
          t("Ít nhất", "Minimum"),
          chip(answer, "best"),
          t("phép tính", answer === 1 ? "operation" : "operations"),
        )
      );
    }

    const x = current ?? start,
      d = distance ?? 0;
    const selected = predict ? nums[0] : num;
    const header = row(
      "nums",
      ...nums.map((n) => chip(n, n === selected ? "current" : "")),
      numCount > nums.length ? "…" : "",
      t("Đích", "Goal"),
      chip(goal, "best"),
    );
    const colors = {
      outside: "invalid",
      seen: "visited",
      new: "correct",
      discovered: "visited",
      queued: "visited",
      goal: "best",
    };
    const captions = {
      outside: t("× Ngoài đoạn", "× Out of range"),
      seen: t("↺ Đã gặp", "↺ Seen"),
      new: t("✓ Mới", "✓ New"),
      discovered: t("✓ Đã lưu", "✓ Saved"),
      queued: t("✓ Đã xếp hàng", "✓ Queued"),
      goal: t("★ Đích", "★ Goal"),
      checking: "",
      "not-goal": t("Chưa tới đích", "Not goal"),
    };
    let body = tile(222, 36, x, "current", true, 80) + mark(325, 42, depth(d), "current", 17);
    if (v.incoming) {
      const { from, op, num } = v.incoming;
      const text = `${from} ${label(op, num)}`;
      body += mark(72, 42, text, "visited", Math.min(17, 188 / text.length));
      body += stroke("M142 36H174m-7 -5l7 5 -7 5", "visited");
    }
    const preview = selected === null ? [] : [x + selected, x - selected, x ^ selected];
    ["+", "−", "^"].forEach((op, i) => {
      const move = moves[i];
      const cx = 74 + i * 148;
      const tone = move ? colors[move.status] || "current" : "";
      const caption = move ? captions[move.status] : "";
      const text = selected === null ? (op === "^" ? "XOR" : op) : label(op, selected);
      const result = move?.value ?? (predict ? preview[i] : "?");
      body += stroke(`M222 61V78H${cx}V151m-6 -8l6 8 6 -8`, tone, !move);
      body += `<g ${state(tone)}><rect x="${cx - 60}" y="94" width="120" height="34" rx="10"/>
        ${mark(cx, 117, text, "", Math.min(18, 160 / text.length))}</g>`;
      body += tile(cx, 180, result, tone, false, 106) + mark(cx, 228, caption, tone, 15);
    });
    const graph = sketch(444, 237, body, `${x} → ${goal} · ${moves.map((m) => m.value).join(", ")}`, 0);
    if (predict) return header + graph;
    const items = [];
    queue.forEach(({ value, depth: level }, i) => {
      if (!i || level !== queue[i - 1].depth) items.push(chip(depth(level)));
      items.push(chip(value, "visited"));
    });
    if (queueSize > queue.length) items.push(chip("+" + (queueSize - queue.length)));
    return (
      header +
      graph +
      (queueSize === null ? "" : row(t("Hàng đợi", "Queue"), ...(items.length ? items : [chip("∅")])))
    );
  }

  function criticalBoard(v, t, predict, locals) {
    const { values, line, branch, current, points, closest, minDistance, maxDistance, answer } = v;
    const { a, b, c, peak, valley, gap } = locals;
    const n = values.length;
    const active = !predict && line < 24 && !(line === 8 && !branch);
    const comparing = active && line >= 9 && line <= 19;
    const decided = comparing && line >= 13;
    const valid = decided && (peak || valley);
    const saved = new Map(points.map((p) => [p.index, p.type]));
    const x = (j) => 36 + j * 68;
    const low = Math.min(...values),
      high = Math.max(...values);
    const y = (j) => (high === low ? 123 : 68 + (110 * (high - values[j])) / (high - low));
    const width = n * 68 + 4;
    const inWindow = (j) => active && Math.abs(j - current) <= 1;
    let body = "";
    if (active) {
      const from = x(current - 1) - 29,
        to = x(Math.min(n - 1, current + 1)) + 29;
      body += `<rect ${state("current")} x="${from}" y="3" width="${to - from}" height="204" rx="16" opacity=".36"/>`;
    }
    for (let j = 1; j < n; j++) {
      const dx = x(j) - x(j - 1),
        dy = y(j) - y(j - 1);
      const len = Math.hypot(dx, dy) - 25;
      const tone = inWindow(j) && inWindow(j - 1) ? "current" : "";
      body += `<g transform="translate(${x(j - 1)} ${y(j - 1)}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI})">
        ${stroke(`M24 0H${len}m-7 -5l7 5 -7 5`, tone)}
      </g>`;
    }
    values.forEach((value, j) => {
      const here = active && j === current;
      const type = saved.get(j);
      const rejected = decided && here && !valid;
      let tone = type ? "correct" : !predict && j < current ? "visited" : "";
      if (here && !type) tone = rejected ? "invalid" : "current";
      if (inWindow(j))
        body += mark(x(j), 27, ["prev", "curr", "next"][j - current + 1], here ? "current" : "", 15);
      if (type || here) body += `<g opacity=".5">${stroke(`M${x(j)} ${y(j) + 24}V210`, tone, true)}</g>`;
      body += `<g ${state(tone)} ${here ? "data-ls-focus" : ""}>
        <circle cx="${x(j)}" cy="${y(j)}" r="22"/>
        ${mark(x(j), y(j) + 6, value, "", Math.min(20, 60 / String(value).length))}
      </g>`;
      if (type) {
        const dy = type === "peak" ? -1 : 1;
        body += stroke(`M${x(j) - 8} ${y(j) + dy * 26}l8 ${dy * 6} 8 ${-dy * 6}`, "correct");
      }
      body += mark(x(j), 228, j, tone, 17);
    });
    function measure(l, r, top, text, tone) {
      const mid = (x(l) + x(r)) / 2;
      body += stroke(`M${x(l)} ${top}v9H${x(r)}v-9`, tone);
      body += mark(mid, top + 29, text, tone, 16);
    }
    const testing = line === 17;
    if (testing) measure(locals.last, current, 237, `Δ ${gap}`, "current");
    else if (closest) measure(...closest, 237, `min ${minDistance}`, "best");
    if (maxDistance != null) measure(locals.first, locals.last, 278, `max ${maxDistance}`, "best");
    const chart = sketch(
      width,
      314,
      body,
      t("Giá trị nút", "Node values") + " · " + values.join(" → "),
      n <= 7 ? 0 : undefined,
    );
    if (predict)
      return (
        chart + row(chip(t("↗ Đỉnh ↘", "↗ Peak ↘"), "correct"), chip(t("↘ Đáy ↗", "↘ Valley ↗"), "correct"))
      );
    if (answer) {
      if (answer[0] === -1)
        return (
          chart + math(chip(t("Dưới 2 điểm", "Fewer than 2 points"), "invalid"), "→", chip("[-1, -1]", "best"))
        );
      return (
        chart +
        math(
          chip(`${closest[1]} − ${closest[0]} = ${minDistance}`, "best"),
          chip(`${locals.last} − ${locals.first} = ${maxDistance}`, "best"),
          "→",
          chip(`[${answer.join(", ")}]`, "best"),
        )
      );
    }
    if (line === 27)
      return chart + math("max", chip(`${locals.last} − ${locals.first} = ${maxDistance}`, "best"));
    if (line === 17 || line === 18)
      return (
        chart +
        math(
          chip(`${current} − ${locals.last} = ${gap}`, "current"),
          line === 18 ? chip(`min = ${minDistance}`, "best") : "",
        )
      );
    if (line === 15 || line === 19)
      return (
        chart +
        math(
          chip(`first = ${locals.first}`, "visited"),
          line === 19 ? chip(`last = ${locals.last}`, "visited") : "",
        )
      );
    if (comparing) {
      const op = (l, r) => (l === r ? "=" : l < r ? "&lt;" : "&gt;");
      const middle = valid ? "correct" : decided ? "invalid" : "current";
      const verdict = peak ? t("Đỉnh", "Peak") : valley ? t("Đáy", "Valley") : t("Bỏ qua", "Skip");
      if (line === 9) return chart + math(chip(`a = ${a}`), chip(`b = ${b}`, "current"));
      const test = line === 11 ? peak : valley;
      const status = decided
        ? chip(verdict, middle)
        : line === 10
          ? ""
          : chip(`${line === 11 ? "peak" : "valley"} ${test ? "✓" : "×"}`, test ? "correct" : "invalid");
      return chart + math(chip(a), op(a, b), chip(b, middle), op(b, c), chip(c), status);
    }
    return (
      chart +
      row(
        t("Vị trí đã tìm thấy", "Critical indices"),
        ...points.map((p) => chip(p.index, "correct")),
        points.length ? "" : chip("∅"),
      )
    );
  }

  function equalIndexBoard(v, t, predict) {
    const {
      args: [nums],
      locals: { i, digit, value },
      line,
      branch,
      final,
      result,
    } = v;
    const exhausted = line === 8 || (line === 3 && !branch);
    const active = !predict && !exhausted;
    const matched = line === 6 || (line === 5 && branch);
    const columns = Math.min(6, nums.length);
    const width = 86 + columns * 62;
    const height = Math.ceil(nums.length / columns) * 134;
    let body = "";
    nums.forEach((num, j) => {
      const x = 114 + (j % columns) * 62;
      const y = Math.floor(j / columns) * 134;
      if (j % columns === 0) {
        body += mark(39, y + 32, "i", "", 18);
        body += mark(39, y + 102, "nums[i]", "", 15);
      }
      const here = active && j === i;
      const past = exhausted || (!predict && j < i);
      const tone = here ? (final ? "best" : matched ? "correct" : "current") : past ? "visited" : "";
      if (here) {
        body += `<rect data-ls-focus ${state(tone)} x="${x - 28}" y="${y + 3}" width="56" height="126" rx="14" opacity=".66"/>`;
      }
      body += mark(x, y + 33, j, tone, 20);
      if (here && line !== 3) {
        // Underline just the units digit, even when the index has two digits.
        const units = x + (j >= 10 ? 6 : 0);
        body += stroke(`M${units - 5} ${y + 39}h10`, tone);
      }
      if (past || (here && line >= 5)) {
        const ok = here && matched;
        body += mark(x, y + 64, ok ? "✓" : "×", ok ? "correct" : "invalid", past ? 18 : 22);
      } else if (here) {
        body += stroke(`M${x} ${y + 47}v18m-5 -5l5 5 5 -5`, "current");
      } else {
        body += `<g opacity=".45">${stroke(`M${x} ${y + 43}V${y + 65}`, "", true)}</g>`;
      }
      body += tile(x, y + 96, num, tone, false, 46);
    });
    const chart = sketch(width, height, body, `nums = [${nums.join(", ")}]`, 0);
    if (predict) return chart + math(chip("i % 10", "current"), "=?", chip("nums[i]"));
    if (exhausted)
      return (
        chart + math(chip(t("Không khớp", "No match"), "invalid"), final ? "→" + chip(result, "best") : "")
      );
    if (line === 3) return chart + math(chip(`i = ${i}`, "current"), "→", chip(`nums[${i}] = ${value}`));
    const tone = matched ? "correct" : line === 5 ? "invalid" : "current";
    return (
      chart +
      math(
        chip(`${i} % 10`, "current"),
        "→",
        chip(digit, tone),
        line === 4 ? "=?" : matched ? "=" : "≠",
        chip(value, tone),
        final ? "→" + chip(`i = ${result}`, "best") : "",
      )
    );
  }

  function candleBoard(v, t, predict, frame) {
    const {
      args: [s, queries],
      line,
      locals,
      plates: { query, spans },
      final,
    } = v;
    const { pos = [], lo, hi, ans, left, right, width, candles } = locals;
    const active = query >= 0;
    const first = active && line >= 10 ? pos[lo] : undefined;
    const last = active && line >= 11 ? pos[hi] : undefined;
    const pair = active && line >= 11 && lo < hi;
    const invalid = active && line >= 11 && !pair;
    const counting = pair && line >= 17;
    const stored = ans.length > query && active;
    const startRow = Math.max(
      0,
      Math.min(queries.length - 4, (active ? query : final ? queries.length - 1 : 0) - 1),
    );
    const rows = queries.slice(startRow, startRow + 4);
    // Keep small examples stationary. Fold long runs between query boundaries.
    const visible = new Set([0, s.length - 1]);
    if (s.length <= 18) seq(s.length).forEach((i) => visible.add(i));
    else {
      rows.forEach(([a, b], j) => {
        visible.add(a);
        visible.add(b);
        spans[startRow + j]?.forEach((i) => visible.add(i));
      });
      for (const i of [first, last]) if (i != null) visible.add(i);
      for (const i of [...visible])
        for (const j of [i - 1, i + 1]) {
          if (j >= 0 && j < s.length && visible.size < 14) visible.add(j);
        }
    }
    const indices = [...visible].sort((a, b) => a - b);
    const unit = s.length >= 1000 ? 54 : 44;
    const x = (i) => 78 + indices.indexOf(i) * unit + unit / 2;
    const w = 78 + indices.length * unit + 54;
    const h = 146 + rows.length * 42;
    const focus = last ?? first ?? left;
    let body = "";
    indices.forEach((i, j) => {
      const cx = x(i),
        candle = s[i] === "|";
      const inside = active && i >= left && i <= right;
      const bound = inside && (first === i || last === i);
      const between = pair && first <= i && i <= last;
      let tone = candle ? "visited" : "";
      if (inside) tone = "current";
      if (bound) tone = invalid ? "invalid" : "correct";
      if (between && !candle) tone = stored ? "best" : "correct";
      if (between && candle && !bound) tone = line === 18 ? "current" : "visited";
      const muted = active && (!inside || (pair && !between));
      if (j && indices[j - 1] + 1 < i) body += mark(cx - unit / 2, 58, "⋯", "", 12);
      body += `<g transform="translate(${cx} 0)" ${state(tone)} opacity="${muted ? 0.42 : 1}" ${active && focus === i ? "data-ls-focus" : ""}>
        ${mark(0, 20, i, "", s.length > 99 ? 15 : 18)}
        ${
          candle
            ? `<path d="M0 26C-1 32-9 35-6 42Q0 51 6 42C9 36 4 32 0 26Z" fill="var(--state-ink,var(--ls-text))"/>
          <path d="M0 36Q-6 44 0 45Q6 44 0 36Z" fill="var(--ls-bg)"/>
          ${stroke("M0 46v5")}
          <rect x="-10" y="51" width="20" height="36" rx="4"/>
          <path d="M-9 57Q-4 52 0 58T9 57M-5 66v13" fill="none" stroke="var(--state-ink)" stroke-width="2" stroke-linecap="round"/>
          ${stroke("M-14 88H14")}`
            : `<circle cy="69" r="17"/><circle cy="69" r="11" style="stroke-width:1.5"/>
          <path d="M-5 66Q-4 63 0 63" fill="none" stroke="var(--state-line,var(--ls-line))" stroke-width="2" stroke-linecap="round"/>`
        }
        ${mark(0, 111, candle ? "|" : "*", "", 19)}
      </g>`;
    });
    if (active) {
      const a = x(left),
        b = x(right);
      body += stroke(`M${a - 17} 115v7H${b + 17}v-7`, "current");
    }
    rows.forEach(([a, b], j) => {
      const k = j + startRow,
        y = 154 + j * 42;
      const here = query === k,
        done = k < ans.length;
      const span = spans[k] ?? (here && pair ? [first, last] : null);
      const failed = (done && !span) || (here && invalid);
      const tone = failed ? "invalid" : done ? "best" : here ? "current" : "";
      body += mark(37, y + 5, `[${a},${b}]`, tone, s.length > 99 ? 11 : 17);
      body += `<rect ${state(tone)} x="${x(a) - 16}" y="${y - 14}" width="${x(b) - x(a) + 32}" height="28" rx="10" opacity="${here || done ? 0.9 : 0.5}"/>`;
      if (span) {
        const [l, r] = span;
        const color = done ? "best" : "correct";
        for (const i of indices) {
          if (i < l || i > r) continue;
          if (s[i] === "|") body += stroke(`M${x(i)} ${y - 7}v14`, "visited");
          else body += `<circle ${state(color)} cx="${x(i)}" cy="${y}" r="6" style="fill:var(--state-ink)"/>`;
        }
      } else if (failed) body += mark((x(a) + x(b)) / 2, y + 6, "×", "invalid", 19);
      else if (here && first <= right) body += stroke(`M${x(first)} ${y - 7}v14`, "correct");
      body += mark(w - 26, y + 6, done ? ans[k] : "?", tone, 19);
    });
    const chart = sketch(w, h, body, `${s} · ${JSON.stringify(rows)}`, s.length <= 10 ? 0 : undefined);
    if (predict) return chart + row(chip("*"), t("Đĩa", "Plate"), chip("|", "visited"), t("Nến", "Candle"));
    if (!active && line !== 7) return chart + math(frame ? t("Kết quả", "Result") : "ans", chip("[" + ans.join(", ") + "]", "best"));
    if (line === 7)
      return (
        chart +
        row(
          frame ? t("Vị trí nến", "Candle positions") : "pos",
          ...pos.slice(0, 10).map((i) => chip(i, "visited")),
          pos.length > 10 ? "…" : pos.length ? "" : chip("[]"),
        )
      );
    const range = chip(`[${left}, ${right}]`, "current");
    let detail = range;
    if (invalid)
      detail = math(range, chip(t("Dưới 2 nến", "Fewer than 2 candles"), "invalid"), "→", chip(0, "best"));
    else if (counting) {
      detail = math(
        chip(width + t(" ô", " slots"), "current"),
        "−",
        chip((line >= 18 ? candles : "?") + t(" nến", " candles"), "visited"),
        "=",
        chip((stored ? ans[query] : "?") + t(" đĩa", " plates"), stored ? "best" : ""),
      );
    } else if (line >= 10) {
      const validFirst = first != null && first <= right;
      detail = math(
        range,
        "→",
        chip(
          frame ? t("Nến trái ", "First ") + (validFirst ? first : "∅") : `pos[${lo}] → ${first ?? "∅"}`,
          validFirst ? "correct" : "invalid",
        ),
        line >= 11 ? chip(frame ? t("Nến phải ", "Last ") + last : `pos[${hi}] → ${last}`, "correct") : "",
      );
    } else detail = math(t("Truy vấn", "Query"), chip(`${query + 1}/${queries.length}`), range);
    return chart + detail;
  }

  function eventTimeline(v, t, predict, frame, locals) {
    const { events, heap, heapTop, bestPast, answer, candidate } = v;
    const current = events[v.currentIndex],
      done = v.event === "done";
    const overlap = v.event === "stop-overlap";
    const compared = heapTop || v.popped;
    const chosen = events.filter((e) => answer.picks.includes(e.id));
    // Use equal time slots when possible. Breaks mark omitted dates on sparse inputs.
    const endpoints = [...new Set(events.flatMap((e) => [e.start, e.end]))].sort((a, b) => a - b);
    const span = endpoints.at(-1) - endpoints[0] + 1;
    const ticks = span <= 8 ? seq(span).map((i) => i + endpoints[0]) : endpoints;
    const unit = Math.max(40, Math.min(84, 310 / ticks.length), 10 * String(ticks.at(-1)).length + 16);
    const x = (time) => 55 + (ticks.indexOf(time) + 0.5) * unit;
    const y = (i) => 66 + i * 50;
    const right = 55 + ticks.length * unit;
    const width = right + Math.max(65, ...events.map((e) => String(e.value).length * 11 + 28));
    const height = y(events.length) - 20;
    let body = mark(25, 24, t("Mã", "ID"), "", 13) + mark((right + width) / 2, 24, t("Điểm", "Value"), "", 13);
    ticks.forEach((time, i) => {
      const active = current?.start === time;
      const tone = active ? (overlap ? "invalid" : "current") : "";
      if (active)
        body += `<rect ${state(tone)} x="${x(time) - unit * 0.42}" y="3" width="${unit * 0.84}" height="${height - 6}" rx="10" opacity=".55"/>`;
      body += mark(x(time), 25, time, tone, 15);
      if (!(active && overlap)) body += `<g opacity="${active ? 0.85 : 0.27}">${stroke(`M${x(time)} 37V${height - 6}`, tone, true)}</g>`;
      if (i && time - ticks[i - 1] > 1) body += mark(x(time) - unit / 2, 23, "⋯", "", 12);
    });
    function eventTone(e) {
      if (done) return answer.picks.includes(e.id) ? "best" : "";
      if (e === current) return v.event === "push" ? "visited" : "current";
      if (e.id === compared?.id) return overlap ? "invalid" : "correct";
      if (e.id === bestPast?.id) return "correct";
      return heap.some((item) => item.id === e.id) ? "visited" : "";
    }
    events.forEach((e, i) => {
      const here = e === current;
      const tone = eventTone(e);
      const left = x(e.start),
        end = x(e.end),
        mid = y(i);
      const pad = Math.min(19, unit * 0.41);
      body += `<g ${state(tone)} opacity="${done && !tone ? 0.55 : 1}">
        ${mark(25, mid + 6, "#" + e.id, "", 16)}
        <rect x="${left - pad}" y="${mid - 16}" width="${end - left + pad * 2}" height="32" rx="15"/>
        ${left === end ? "" : stroke(`M${left} ${mid}H${end}`)}
        <circle ${here ? "data-ls-focus" : ""} cx="${left}" cy="${mid}" r="5" style="fill:var(--state-ink,var(--ls-text));stroke:none"/>
        ${left === end ? "" : `<circle cx="${end}" cy="${mid}" r="5" style="fill:var(--state-ink,var(--ls-text));stroke:none"/>`}
        ${mark((right + width) / 2, mid + 6, "+" + e.value, "", 17)}
      </g>`;
    });
    if (overlap) body += mark(x(current.start), y(v.currentIndex) - 19, "×", "invalid", 20);
    const chart = sketch(
      width,
      height,
      body,
      events.map((e) => `#${e.id} [${e.start}, ${e.end}] +${e.value}`).join(", "),
    );
    if (predict) return chart + math(t("Tính cả hai đầu mút", "Both endpoints count"), chip("● ━ ●"));
    if (done)
      return (
        chart +
        math(
          chosen.map((e) => chip(`#${e.id} · ${e.value}`, "best")).join(" + "),
          "=",
          chip("★ " + answer.score, "best"),
        )
      );
    let hint = "";
    if (compared) {
      const sign = compared.end === current.start ? "=" : overlap ? ">" : "<";
      const tone = overlap ? "invalid" : "correct";
      hint = math(
        chip(`#${compared.id}`, tone),
        chip(`${compared.end} ${sign} ${current.start}`, tone),
        chip(`#${current.id}`, "current"),
        overlap ? t("✕ Trùng giờ", "✕ Overlap") : t("✓ Có thể ghép", "✓ Can pair"),
      );
    } else if (candidate && v.event !== "push") {
      hint = math(
        ...(bestPast ? [chip(bestPast.value, "correct"), "+"] : []),
        chip(current.value, "current"),
        "=",
        chip(candidate.score),
        chip("★ " + answer.score, "best"),
      );
    } else if (current) {
      hint = math(
        chip("#" + current.id, v.event === "push" ? "visited" : "current"),
        `${current.start} → ${current.end}`,
        chip("+" + current.value),
        chip("★ " + answer.score, "best"),
      );
    }
    if (frame || !locals.heap) return chart + hint;
    return (
      chart +
      hint +
      row(
        t("Heap · giờ kết thúc", "Heap · end time"),
        ...(heap.length
          ? heap.map((e) =>
              chip(`#${e.id} · ${e.end}`, e.id === heapTop?.id && overlap ? "invalid" : "visited"),
            )
          : [chip("∅")]),
        locals.best_ended == null ? "" : chip(`best_ended = ${locals.best_ended}`, "correct"),
      )
    );
  }

  function distinctBoard(v, t, predict) {
    const {
      line,
      locals: { freq, k },
      distinct: { index, picked },
      final,
    } = v;
    const [words, rank] = v.args;
    const counting = line <= 5 && !predict;
    const exhausted = (line === 7 && index < 0) || line === 15;
    const width = Math.max(432, words.length * 70 + 12);
    const at = (i) => width / 2 + (i - (words.length - 1) / 2) * 70;
    const countAt = (i) => freq[words[i]] ?? 0;
    const reached = final && k === 0;
    const checked = (i) => !counting && !predict && (exhausted || i < index || (i === index && line >= 8));
    const tone = (i) => {
      if (reached && i === index) return "best";
      if (checked(i)) return countAt(i) === 1 ? "correct" : "invalid";
      if (i === index) return "current";
      if (counting && (i < index || (line === 4 && index === -1))) return "visited";
      return "";
    };
    let cards = "",
      links = "",
      lower = "";
    words.forEach((word, i) => {
      const x = at(i),
        color = tone(i);
      const current = i === index;
      cards += mark(x, 17, current ? "▼" : i, current ? "current" : "", 13);
      cards += tile(x, 50, word, color, current, 60);
      if (!counting && !predict) {
        cards += mark(x, 94, "×" + countAt(i), color, 15);
        if (color === "invalid") {
          cards += `<g opacity=".45">${stroke(`M${x - 23} 63l46 -26`, "invalid")}</g>`;
          cards += mark(x, 123, "×", "invalid", 22);
        }
      }
    });
    if (counting) {
      // Only draw keys that exist at this point in the Python execution.
      const keys = Object.keys(freq);
      const end = index < 0 ? (line === 4 ? words.length : 0) : index + Number(line === 5);
      const positions = new Map();
      keys.forEach((word, i) => {
        const x = at(i);
        positions.set(word, x);
        const active = line === 5 && words[index] === word;
        const color = active ? "current" : "visited";
        lower += tile(x, 166, word, color, false, 60);
        lower += mark(x, 211, "×" + freq[word], color, 18);
      });
      for (let j = 0; j < end; j++) {
        const x = positions.get(words[j]);
        const current = j === index;
        links += `<g opacity="${current ? 1 : 0.38}">${stroke(`M${at(j)} 74C${at(j)} 113 ${x} 106 ${x} 142`, current ? "current" : "visited")}</g>`;
      }
      if (!keys.length) lower += mark(width / 2, 166, "freq = {}", "", 16);
    } else {
      // Center the ranked output for small samples. On long arrays, keep each
      // selected slot directly under its source so both remain visible on scroll.
      const compact = words.length <= 6;
      const slots = compact ? rank : picked.length;
      for (let j = 0; j < slots; j++) {
        const source = picked[j];
        const target = j === rank - 1;
        const found = source != null;
        const failed = final && !found;
        const x = compact
          ? width / 2 + (j - (rank - 1) / 2) * 70
          : at(source);
        const color = found
          ? target && reached
            ? "best"
            : "correct"
          : failed
            ? "invalid"
            : target
              ? "current"
              : "";
        if (found) {
          links += stroke(`M${at(source)} 103C${at(source)} 141 ${x} 121 ${x} 154m-5 -6l5 6 5 -6`, color);
          lower += tile(x, 181, words[source], color, false, 60);
        } else {
          lower += `<g ${state(color)}><rect x="${x - 30}" y="159" width="60" height="44" rx="10" stroke-dasharray="5 4"/>${mark(x, 187, failed ? "∅" : "?", "", 20)}</g>`;
        }
        lower += mark(x, 225, "#" + (j + 1), color, 15);
      }
      if (predict) links += mark(width / 2, 125, "×1  ↓", "visited", 17);
    }
    const diagram = sketch(
      width,
      236,
      links + cards + lower,
      t("Chuỗi và số lần xuất hiện", "Strings and frequencies") + " · " + words.join(", "),
    );
    const goal = chip("k = " + rank, "current");
    if (predict) return row(goal) + diagram;
    if (final) return diagram + row(chip(`#${rank}`), "→", chip(JSON.stringify(v.result), "best"));
    if (counting) {
      const detail =
        line === 5
          ? row(chip(words[index], "current"), chip(`${countAt(index) - 1} + 1 = ${countAt(index)}`, "visited"))
          : "";
      return row(t("1 · Đếm số lần xuất hiện", "1 · Count occurrences")) + diagram + detail;
    }
    const change = line === 11 ? `k = ${k + 1} − 1 = ${k}` : `k = ${k}`;
    return (
      row(t("2 · Chỉ giữ ×1", "2 · Keep only ×1")) +
      diagram +
      row(chip(change, k === 0 ? "correct" : "current"))
    );
  }

  function droneBoard(v, t, predict) {
    const { line, locals: x, final, branch } = v;
    const [drones, [tx, ty]] = v.args;
    // Loop variables survive in Python after the last iteration. Only show a route
    // for the current iteration or for the selected drone once the loop ends.
    const active = line >= 7 && line <= 17 && (line !== 7 || branch);
    const done = final || (line === 7 && !branch);
    const selected = x.ans ?? -1;
    const focus = active ? x.i : done ? selected : -1;
    const horizontal = done || (active && line >= 8);
    const vertical = done || (active && line >= 9);
    const measured = done || (active && line >= 10);
    const checked = done || (active && line >= 12);
    const tied = line === 15 && !branch && x.distance === x.best;
    const distance = ([a, b]) => Math.abs(a - tx) + Math.abs(b - ty);
    const tone = (i) => {
      if (i === selected) return "best";
      if (i === focus) return checked ? (x.distance > x.reach ? "invalid" : "correct") : "current";
      if (done || (active && i < x.i)) return distance(drones[i]) > drones[i][2] ? "invalid" : "visited";
      return "";
    };
    // Use the same unit on both axes, even with negative coordinates.
    const xs = drones.map((d) => d[0]).concat(tx),
      ys = drones.map((d) => d[1]).concat(ty);
    const loX = Math.min(...xs),
      hiX = Math.max(...xs),
      loY = Math.min(...ys),
      hiY = Math.max(...ys);
    const unit = Math.min(52, 326 / Math.max(1, hiX - loX), 184 / Math.max(1, hiY - loY));
    const X = (a) => 225 + (a - (hiX + loX) / 2) * unit;
    const Y = (b) => 131 - (b - (hiY + loY) / 2) * unit;
    const left = X(loX) - 24,
      right = X(hiX) + 24,
      top = Y(hiY) - 23,
      bottom = Y(loY) + 39;
    const stride = Math.ceil(24 / unit);
    let grid = "",
      labels = "",
      path = "",
      icons = "";
    for (let a = loX; a <= hiX; a++) {
      if ((a - loX) % stride) continue;
      grid += stroke(`M${X(a)} ${top}V${bottom}`);
      labels += mark(X(a), bottom + 19, a, "", 13);
    }
    for (let b = loY; b <= hiY; b++) {
      if ((b - loY) % stride) continue;
      grid += stroke(`M${left} ${Y(b)}H${right}`);
      labels += mark(left - 18, Y(b) + 4, b, "", 13);
    }
    const board = `<rect x="${left}" y="${top}" width="${right - left}" height="${bottom - top}" rx="12" opacity=".45"/><g opacity=".32">${grid}</g>${labels}`;
    if (focus >= 0 && horizontal) {
      const [a, b] = drones[focus];
      const route = tone(focus);
      path += stroke(`M${X(a)} ${Y(b)}H${X(tx)}` + (vertical ? `V${Y(ty)}` : ""), route);
      if (unit >= 13) {
        const dot = (u, w) => `<circle ${state(route)} cx="${X(u)}" cy="${Y(w)}" r="3.6"/>`;
        for (let i = 1; i <= Math.abs(a - tx); i++) path += dot(a + i * Math.sign(tx - a), b);
        if (vertical) for (let j = 1; j < Math.abs(b - ty); j++) path += dot(tx, b + j * Math.sign(ty - b));
      }
    }
    // Group coincident markers. The numbered range chips still distinguish
    // individual drones, including multiple drones exactly on the target.
    const markers = new Map();
    for (const [i, [a, b]] of drones.entries()) {
      const key = [a, b].join();
      if (!markers.has(key) || i === focus || (i === selected && markers.get(key) !== focus))
        markers.set(key, i);
    }
    for (const i of markers.values()) {
      const [a, b] = drones[i];
      const col = X(a),
        base = Y(b);
      const crowded = unit < 42 && i !== focus && i !== selected;
      const shared = a === tx && b === ty;
      const badge = mark(0, shared ? -24 : 30, "#" + i, "", 13);
      const rotors = [
        [-13, -9],
        [13, -9],
        [-13, 9],
        [13, 9],
      ]
        .map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="5.5"/>`)
        .join("");
      const drone =
        stroke("M-13 -9L13 9M-13 9L13 -9") + rotors + '<rect x="-6" y="-8" width="12" height="16" rx="4"/>';
      const glyph = shared ? badge : crowded ? '<circle r="3.5"/>' : drone + badge;
      icons += `<g transform="translate(${col} ${base})" ${state(tone(i))}>${glyph}</g>`;
    }
    const target = `<g transform="translate(${X(tx)} ${Y(ty)})" ${state(done && selected >= 0 ? "best" : "correct")}>
      <circle r="13"/><circle r="7"/><circle r="2" style="fill:var(--state-line)"/></g>`;
    const picture = sketch(
      444,
      290,
      board + path + icons + target,
      t("Đường bay ngang rồi dọc đến đích", "Horizontal and vertical steps to the target") + ` (${tx}, ${ty})`,
    );
    const visible = seq(drones.length).filter(
      (i) => drones.length <= 5 || Math.abs(i - Math.max(0, focus)) <= 1 || i === selected,
    );
    const legend = row(
      chip(`◎ (${tx}, ${ty})`, "correct"),
      ...visible.map((i) => chip(`#${i} · r=${drones[i][2]}`, tone(i))),
      visible.length < drones.length ? "…" : "",
    );
    if (predict) return legend + picture + row(t("r = tầm bay", "r = flight range"));
    const result =
      selected >= 0
        ? chip(`★ #${selected}`, "best")
        : done
          ? chip(t("Ngoài tầm · −1", "Out of range · −1"), "invalid")
          : "";
    if (focus < 0) return legend + picture + (result ? row(result) : "");
    const [a, b, r] = drones[focus];
    const dx = done ? Math.abs(a - tx) : horizontal ? x.dx : "?",
      dy = done ? Math.abs(b - ty) : vertical ? x.dy : "?";
    const d = done ? distance(drones[focus]) : measured ? x.distance : "?";
    const reach = checked ? chip(d <= r ? `≤ ${r} ✓` : `> ${r} ×`, d <= r ? "correct" : "invalid") : "";
    const comparison = tied
      ? chip(t("Bằng nhau · giữ chỉ số nhỏ", "Tie · keep lower index"), "visited")
      : line === 15
        ? chip(`${d} ${branch ? "<" : ">"} ${x.best}`, branch ? "correct" : "visited")
        : "";
    return (
      legend +
      picture +
      math(chip(`↔ ${dx} + ↕ ${dy} = ${d}`, tone(focus)), reach, result) +
      (comparison ? row(comparison) : "")
    );
  }

  const sequenceBoards = {
    4008: monstersBoard,
    4010: pairBoard,
    4011: ratioBoard,
    4012: shiftsBoard,
    4013: fenwickBoard,
    4014: discountBoard,
    4015: groupTreeBoard,
    4016: twinSquares,
    4017: peaksBoard,
    4018: groupTreeBoard,
    4019: mergeBoard,
    4020: liftBoard,
    4021: rotationBoard,
    4022: digitBoard,
    4023: liftBoard,
    1791: starCenterBoard,
    4050: streakDaysBoard,
    2078: houseStreetBoard,
    2077: mazeTrianglesBoard,
    2076: friendGroupsBoard,
    2075: slantedTextBoard,
    2072: universityBoard,
    2071: taskAssignmentBoard,
    2070: beautyBoard,
    2068: almostEquivalentBoard,
    2067: equalCountBoard,
    2066: balanceBoard,
    2065: pathQualityBoard,
    2064: storeCapacityBoard,
    2062: vowelSubstringBoard,
    2061: cleaningRobotBoard,
    2059: numberBfsBoard,
    2057: equalIndexBoard,
    2053: distinctBoard,
    4024: droneBoard,
  };
  const sequenceMilestones = {
    4008: (v, l) =>
      l === 7 ||
      l === 10 ||
      l === 15 ||
      (l === 16 &&
        [Math.floor(v.args[0].reduce((a, b) => a + b, 0) / 2), v.locals.hi].includes(v.locals.mid)) ||
      l === 23,
    4010: (v, l) => l === 10 || l === 14,
    4011: (v, l) => l === 12 || (l === 11 && !v.branch),
    4012: (v, l) => l === 11 || l === 13 || l === 24,
    4013: (v, l) => l === 8 || l === 11 || l === 30,
    4014: (v, l) => l === 4 || l === 10,
    4015: (v, l) => l === 15 || l === 20,
    4016: (v) => v.action === "cut" || (v.action === "cell" && v.size > 1),
    4017: (v, l) => l === 6 || l === 14 || l === 16,
    4018: (v, l) => l === 17 || (l === 16 && v.locals.node > v.locals.start && !v.branch),
    4019: (v, l) => l === 9 || l === 12,
    4020: (v, l) => l === 7 || l === 9,
    4021: (v, l) => l === 13 || l === 15,
    4022: (v, l) => [6, 12, 17, 19, 20].includes(l),
    4023: (v, l) => [19, 20, 24, 25].includes(l),
    1791: () => true,
    4050: (v) =>
      ["append-option", "while-stop", "base-case"].includes(v.operation) ||
      (v.operation === "relax" && (v.updated || v.activeScore === v.n)),
    2078: (v) => v.event.startsWith("check-") || v.event.startsWith("update-") || v.event === "distance-last",
    2077: (v, l) => l === 8 || (l === 11 && v.branch) || (l === 12 && !v.branch) || l === 13,
    2076: (v, l) =>
      (l === 30 && v.friends.index > 0) || l === 38 || l === 43 || (l === 41 && !v.locals.isValid),
    2075: (v, l) => l === 10 || l === 12,
    2074: (v, l) => [14, 19, 20].includes(l),
    2072: (v, l) => [2, 4, 7, 9, 18].includes(l),
    2071: (v, l) => [6, 9, 16, 20, 21, 23, 25, 34, 36].includes(l) || (l === 15 && !v.branch),
    2070: (v) =>
      ["sort-items", "raise-best", "place-answer", "append-prefix", "seed-prefix", "compare-mid",
        "place-answer-bs", "bisect-compare", "place-answer-bisect", "no-affordable-item"].includes(v.event) ||
      (v.event === "sort-queries" && v.orderedQueries.some((q, i) => q.originalIndex !== i)) ||
      (v.event === "close-gate" && v.comparison.price != null) ||
      (v.approach === 3 && v.event === "prefix-best"),
    2068: (v, l) => [9, 11, 15, 16].includes(l),
    2067: (v, l) =>
      l === 7 || l === 29 ||
      (l === 28 && !v.branch && (v.locals.kinds === 1 || v.locals.right + 1 >= v.locals.width)),
    2066: (v, l) => v.ledger.rows.length && [6, 7, 9].includes(l),
    2064: (v, l) => [7, 12, 15, 17].includes(l),
    2062: (v, l) => [10, 13, 17].includes(l) || (l === 16 && v.locals.added > 1),
    2061: (v, l) => v.robot.arrival || l === 20,
    2059: (v) => v.phase === "pop" || v.phase === "moves-end" || (v.phase === "goal-check" && v.candidate.status === "goal"),
    2058: (v, l) => [13, 15, 18, 27].includes(l),
    2057: (v, l) => l === 5,
    2055: (v, l) => (l === 9 && v.branch) || [7, 10, 11, 14, 19].includes(l),
    2054: (v) => ["scan", "stop-overlap", "new-best-past", "new-answer", "keep-answer"].includes(v.event),
    2053: (v, l) => l === 5 || l === 9 || l === 11,
    4024: (v, l) => l === 8 || l === 10 || l === 13 || (l === 15 && !v.branch) || l === 17,
  };

  function fenceBoard(v, t, predict, frame) {
    const { height, width, groups, parts, added, best, update } = v.fence;
    const { cx, cy, x, y } = v.locals;
    const stock = v.args[0];
    const rejected = v.line === 14 && !v.branch;
    const activeTone =
      rejected || (update && !added)
        ? "invalid"
        : update || (v.line === 14 && v.branch)
          ? "correct"
          : "current";
    const committed = v.final ? "best" : "visited";
    const used = new Map();
    const columns = [];
    for (const group of groups) {
      const tone = added && group === groups.at(-1) ? "correct" : committed;
      for (let i = 0; i < group.count; i++) {
        columns.push({ parts: group.parts, tone });
        for (const length of group.parts) used.set(length, (used.get(length) || 0) + 1);
      }
    }

    // Keep original plank positions stable. Color only as many copies as this fence uses.
    const plank = (center, base, w, h, length, tone) => {
      const font = Math.min(18, ((w - 5) * 1.5) / String(length).length);
      return `<g ${state(tone)}><rect x="${center - w / 2}" y="${base - h}" width="${w}" height="${h}" rx="5"/>
         ${h > 45 ? `<circle cx="${center}" cy="${base - h + 9}" r="2" opacity=".7"/><circle cx="${center}" cy="${base - 9}" r="2" opacity=".7"/>` : ""}
         ${mark(center, base - h / 2 + font * 0.35, length, "", font)}</g>`;
    };
    const max = Math.max(...stock);
    const pitch = Math.max(44, String(max).length * 9);
    const span = Math.max(430, stock.length * pitch + 12);
    const tall = predict || height == null;
    const base = tall ? 164 : 84;
    const counts = new Map();
    let rack = stroke(`M6 ${base + 2}H${span - 6}`);
    stock.forEach((n, i) => {
      const index = (counts.get(n) || 0) + 1;
      counts.set(n, index);
      const taken = index <= (used.get(n) || 0);
      const active = parts.includes(n) && (!update || taken || !added);
      const tone = predict ? "" : active ? activeTone : taken ? committed : "";
      const center = span / 2 + (i - (stock.length - 1) / 2) * pitch;
      rack += plank(center, base, pitch - 9, Math.max(27, ((base - 8) * n) / max), n, tone);
    });
    const input = sketch(span, base + 10, rack, t("Ván ban đầu", "Original planks"));
    if (predict) {
      const [a, b] = stock;
      return (
        input +
        row(chip(a, "current"), "→", chip(t("1 cột", "1 column") + " ↑ " + a)) +
        (b == null
          ? ""
          : row(
              chip(a, "current"),
              "+",
              chip(b, "current"),
              "→",
              chip(t("1 cột", "1 column") + " ↑ " + (a + b)),
            ))
      );
    }
    if (height == null)
      return input + row(...v.locals.cnt.__pairs__.map(([n, c]) => chip(`${n} × ${c}`, "visited")));

    const top = 34,
      bottom = 178;
    const gap = Math.max(52, String(max).length * 9);
    const size = Math.max(430, Math.max(width, 1) * gap + 54);
    const left = (size - Math.max(width, 1) * gap) / 2;
    const right = size - left;
    const tone = v.final ? "best" : "visited";
    let fence = mark(size / 2, 19, t("Cao", "Height") + " " + height, tone, 17);
    fence += stroke(`M${left - 12} ${top}H${right + 12}`, tone, true);
    if (width) {
      for (const level of [top + 30, bottom - 30])
        fence += `<rect x="${left - 7}" y="${level - 6}" width="${right - left + 14}" height="12" rx="3"/>`;
      columns.forEach((col, i) => {
        let base = bottom;
        col.parts.forEach((n, j) => {
          const h =
            j === col.parts.length - 1
              ? base - top
              : Math.max(30, Math.min(bottom - top - 32, ((bottom - top) * n) / height));
          fence += plank(left + gap * (i + 0.5), base, gap - 6, h, n, col.tone);
          base -= h + 3;
        });
      });
      fence += stroke(`M${left} 188v9H${right}v-9`, tone);
    } else {
      fence += `<rect x="${size / 2 - 23}" y="${top + 3}" width="46" height="141" rx="6" stroke-dasharray="6 6" opacity=".6"/>`;
      fence += mark(size / 2, 115, rejected || update ? "×" : "?", activeTone, 25);
    }
    const label = t("Rộng", "Width") + " " + width;
    fence += mark(size / 2, 221, label, tone, 19);
    let detail;
    if (v.final) {
      detail = width <= 7
        ? row(...columns.map((c) => chip(c.parts.join(" + "), "best")))
        : row(...groups.map((g) => chip(`(${g.parts.join(" + ")}) × ${g.count}`, "best")));
    } else if (update && frame) {
      const label = t("cột", added === 1 ? "column" : "columns");
      detail = math(chip(parts.join(" + "), "current"), "→", chip(`+${added} ${label}`, "correct"));
    } else if (update) {
      const gain = v.line === 10 ? cx : v.line === 11 ? `⌊${cx} / 2⌋` : `min(${cx}, ${cy})`;
      detail = math(
        chip(parts.join(" + "), "current"),
        "→",
        chip(`${width - added} + ${gain} = ${width}`, activeTone),
      );
    } else if (parts.length === 2) {
      detail = row(
        chip(`x = ${x}`, "current"),
        chip(`y = ${y}`, "current"),
        v.line === 14 ? chip(rejected ? t("y ≤ x · bỏ qua", "y ≤ x · skip") : "y > x ✓", activeTone) : "",
      );
    } else if (parts.length) detail = row(chip(`x = ${x}`, "current"), chip(`cx = ${cx}`, "visited"));
    else detail = "";
    return (
      input +
      sketch(size, 232, fence, `${height} ↑ · ${label}`) +
      detail +
      (!v.final && best
        ? row(chip(t("Rộng nhất", "Widest") + ` · ${best.width}  (↑ ${best.height})`, "best"))
        : "")
    );
  }

  // Keep the sample grid bounded even when n and k are in the hundreds of thousands.
  // Extra leading ones do not change the product. Python counts the full input.
  function splitExamples(n, k) {
    const prefix = Math.max(0, k - 5);
    const groups = k - prefix;
    const rows = [];
    function visit(left, parts) {
      if (parts.length === groups - 1) {
        rows.push([...parts, left]);
        return;
      }
      const max = left - (groups - parts.length - 1);
      for (let part = 1; part <= max && rows.length < 7; part++) visit(left - part, [...parts, part]);
    }
    visit(n - prefix, []);
    return { prefix, rows: rows.slice(0, 6), sampled: prefix > 0 || rows.length > 6 };
  }

  function validSequences(v, t, predict) {
    const {
      args: [n, k],
      locals: l,
      line,
      final,
    } = v;
    const { rows, prefix, sampled } = splitExamples(n, k);
    const dots = n <= 10 && prefix === 0;
    const giveOne = l.extra != null;
    const check = l.pairs != null || final;
    const showProduct = l.ways != null;
    const label = t("Tích", "Product");
    // A dot in the first position is the required one. Additional dots
    // must come in pairs for this part to remain odd.
    const pitch = Math.min(30, 235 / n);
    let body =
      mark(127, 20, sampled ? t("Ví dụ", "Examples") : t("Cách chia", "Splits"), "", 15) +
      mark(338, 20, label, "", 15);
    rows.forEach((parts, index) => {
      const y = 51 + index * 46;
      const product = parts.reduce((a, b) => a * b, 1);
      const even = product % 2 === 0;
      const tone = check ? (even ? "correct" : "invalid") : "";
      if (dots) {
        const start = 127 - (n * pitch) / 2;
        let offset = 0;
        for (const part of parts) {
          const first = start + offset * pitch;
          let color = giveOne ? "current" : "visited";
          if (check) color = even && part % 2 ? "visited" : tone;
          body += `<rect ${state(l.cuts == null ? "" : color)} x="${first + 3}" y="${y - 16}" width="${part * pitch - 6}" height="32" rx="8"/>`;
          for (let j = 0; j < part; j++) {
            const cx = first + (j + 0.5) * pitch;
            const ink = giveOne && j === 0 && !check ? "visited" : color;
            body += `<circle cx="${cx}" cy="${y}" r="5" style="fill:var(--${ink}-ink);stroke:none"/>`;
            if (l.pairs != null && j % 2 === 0 && j > 0) {
              body += stroke(`M${cx - pitch - 3} ${y + 8}v2h${pitch + 6}v-2`, color);
            }
          }
          offset += part;
          if (offset < n && l.cuts != null) body += stroke(`M${first + part * pitch} ${y - 10}v20`, "current");
        }
      } else {
        const span = Math.min(78, 240 / parts.length);
        parts.forEach((number, i) => {
          const x = 127 + span * (i - (parts.length - 1) / 2);
          const color = check && number % 2 === 0 ? "correct" : "visited";
          body += `<rect ${state(color)} x="${x - span / 2 + 2}" y="${y - 16}" width="${span - 4}" height="32" rx="7"/>`;
          body += mark(x, y + 5, number, color, Math.min(17, (span - 8) * 1.5 / String(number).length));
        });
      }
      const value = showProduct ? product : "?";
      const expression = dots ? `${parts.join("×")} = ${value}` : String(value);
      body += mark(338, y + 6, expression, tone, Math.min(18, 220 / expression.length));
      if (check) body += mark(428, y + 6, even ? "✓" : "✕", tone, 20);
    });
    const chart = sketch(
      446,
      31 + 46 * rows.length,
      body,
      t("Chia thành nhóm và kiểm tra tích chẵn", "Split into groups and check for even products"),
    );
    const heading = row(
      chip(`n = ${n}`),
      "→",
      chip(`k = ${k}`),
      prefix
        ? chip(t(`Mỗi dòng có thêm ${prefix} số 1 ở đầu`, `Each row starts with ${prefix} more ones`))
        : "",
    );
    const choose = (count) => `C(${count - 1}, ${k - 1})`;
    const now = (value) => chip(value, "current");
    const relation = n <= 30 ? "=" : "≡";
    const suffix = n <= 30 ? "" : "(mod M)";
    function equation() {
      if (predict)
        return math(t("Có số chẵn", "An even term"), "→", chip(t("Tích chẵn", "Even product"), "correct"));
      switch (line) {
        case 5:
          return math("mod =", now(l.mod));
        case 6:
          return math(now(l.cuts), t("vạch ngăn trong", "dividers in"), chip(n - 1), t("khe", "gaps"));
        case 8:
          return math("x × y", now("% mod"));
        case 9:
          return math(`${l.cuts}! ≡`, now(l.denom), "(mod M)");
        case 10:
          return math(chip(l.denom), "×", now(l.inverse), "≡ 1 (mod M)");
        case 12:
          return math(t("Chọn khe", "Choose gaps"), now(choose(n)));
        case 13:
          return math(choose(l.total), "→", now(l.cuts ? `${l.total - l.cuts} … ${l.total - 1}` : "∅"));
        case 14:
          return math("top ≡", now(l.top), "(mod M)");
        case 15:
          return math(choose(l.total), relation, now(v.returned), suffix);
        case 17:
          return math(t("Tất cả", "All"), choose(n), relation, chip(l.ways, "visited"), suffix);
        case 18:
          return math(t("Mỗi nhóm giữ 1", "One per group"), "→", `${n} − ${k} =`, now(l.extra));
        case 19:
          return math(now(l.extra), "% 2 =", chip(l.extra % 2), t("chấm lẻ", "unpaired"));
        case 22:
          return math(chip(l.extra), "÷ 2 =", now(l.pairs), t("cặp", "pairs"));
        case 23:
          return math(
            t("Toàn số lẻ", "All odd"),
            choose(k + l.pairs),
            relation,
            chip(l.odd, "invalid"),
            suffix,
          );
        case 20:
          return math(t("Không có dãy toàn lẻ", "No all-odd sequence"), "→", chip(v.result, "best"));
        case 24:
          return math(
            chip(l.ways, "visited"),
            "−",
            chip(l.odd, "invalid"),
            relation,
            chip(v.result, "best"),
            suffix,
          );
      }
    }
    return heading + chart + equation();
  }

  // Only the executed append writes a total. In particular, after moving i or j
  // the unpacked Python variables still refer to the previous pair.
  function timeSeries(v, t, predict) {
    const [a, b] = v.args;
    const { i, j, ans = [] } = v.locals;
    const output = new Map(ans);
    const times = [...new Set([...a, ...b].map(([time]) => time))].sort((x, y) => x - y);
    if (!times.length) return row(chip("A = ∅"), chip("B = ∅"), "→", chip(v.final ? "[]" : "?", "best"));

    const left = a[i],
      right = b[j];
    const written = v.changed.includes("ans") && ans.length > 0;
    const current = Math.min(left?.[0] ?? Infinity, right?.[0] ?? Infinity);
    const col = times.indexOf(current);
    // Reserve one extra digit for a carry so columns never shift on append.
    const readable = Math.max(...[...a, ...b].map(([time, val]) =>
      Math.max(String(time).length, String(val).length + 1)));
    const unit = Math.max(76, Math.min(108, 352 / times.length), 11 * readable + 26);
    const width = unit * times.length + 56;
    const x = (k) => 49 + (k + 0.5) * unit;
    // Between the two increments on a tie, j still points at a saved column.
    const active = col >= 0 && !v.final && (written || !output.has(current));
    const tone = written ? "correct" : "current";
    let body = mark(20, 25, "t") + mark(20, 89, "A") + mark(20, 174, "B") + mark(20, 254, "Σ", "best", 20);
    for (const [k, time] of times.entries()) {
      const here = active && col === k;
      if (here)
        body += `<rect data-ls-focus ${state(tone)} x="${x(k) - unit / 2 + 3}" y="3" width="${unit - 6}" height="276" rx="14" opacity=".55"/>`;
      body += mark(x(k), 25, time, here ? tone : "", 16);
      body += stroke(`M${x(k)} 109 v11 M${x(k)} 195 v24`, here ? tone : "", true);
      const saved = output.has(time);
      body += tile(
        x(k),
        248,
        saved ? output.get(time) : "?",
        v.final ? "best" : here ? tone : saved ? "visited" : "",
        false,
        unit - 20,
      );
    }
    function lane(series, pointer, name, y) {
      const source = series[pointer]?.[0];
      let index = 0;
      for (const [k, time] of times.entries()) {
        const cx = x(k);
        if (series[index]?.[0] !== time) {
          if (output.has(time) && !(active && time === current)) {
            body += mark(cx, y + 5, series[index]?.[1] ?? 0, "visited", 15);
          }
          continue;
        }
        const focus = index === pointer;
        const color = focus ? "current" : index < pointer ? "visited" : "";
        if (focus) body += mark(cx, y - 30, `${name}=${index} ↓`, color, 14);
        body += tile(cx, y, series[index][1], color, false, unit - 20);
        index++;
      }
      if (!active) return;
      const cx = x(col);
      if (source === undefined) {
        body += mark(cx, y + 6, "0", "", 18);
        return;
      }
      if (source === current) return;
      // A missing timestamp borrows the next sample to the right.
      const end = cx + unit / 2 - 15;
      body += stroke(`M${x(times.indexOf(source)) - unit / 2 + 9} ${y} H${end} m7 -6 l-7 6 7 6`, "current");
      body += mark(cx, y + 6, series[pointer][1], "current", 18);
    }
    lane(a, i, "i", 83);
    lane(b, j, "j", 168);
    const chart = sketch(
      width,
      282,
      body,
      t("Hai chuỗi và tổng theo từng mốc", "Two series and the sum by timestamp"),
    );
    if (predict) return chart + row(chip("A"), "+", chip("B"), "→", chip("Σ", "best"));
    if (v.final) return chart + row(chip(`${ans.length} ${t("mốc", "timestamps")}`, "best"));
    if (!active) return chart + row(chip(`i = ${i ?? "·"}`), chip(`j = ${j ?? "·"}`));
    if ([10, 14].includes(v.line)) {
      const equalTest = v.line === 10;
      const matches = equalTest ? left[0] === right[0] : left[0] < right[0];
      return (
        chart +
        math(
          chip(left[0], "current"),
          equalTest ? "=" : "&lt;",
          chip(right[0], "current"),
          "→",
          chip(matches ? "True" : "False", matches ? "correct" : "invalid"),
        )
      );
    }
    if (written) {
      return (
        chart +
        math(
          chip(`t = ${current}`),
          chip(left?.[1] ?? 0, "current"),
          "+",
          chip(right?.[1] ?? 0, "current"),
          "=",
          chip(output.get(current), "correct"),
        )
      );
    }
    if ([8, 9].includes(v.line)) {
      const first = v.line === 8;
      return (
        chart + row(first ? "A[i]" : "B[j]", "→", chip(`[${(first ? left : right).join(", ")}]`, "current"))
      );
    }
    return (
      chart +
      row(
        chip(`i = ${i}`, v.changed.includes("i") ? "current" : ""),
        chip(`j = ${j}`, v.changed.includes("j") ? "current" : ""),
      )
    );
  }

  const walkers = {
    4156: andGcdQueries,
    4155: andGcd,
    4154: permutationLinks,
    4153: levelStairs,
    4152: switchingHull,
    4151: floorRatios,
    4150: goodArrays,
    4149: equalRatios,
    4148: characterScore,
    4147: mergedRatios,
    4146: switchingScore,
    4145: equalEndpoints,
    4144: extremumRatios,
    4143: pawnMoves,
    4142: balancedSplits,
    2183: divisiblePairs,
    4141: primeDifferences,
    4140: digitPairs,
    4132: prefixPlot,
    4133: mirrorBoard,
    4134: simultaneous,
    4135: doors,
    4136: unions,
    4137: reversals,
    4138: peaks,
    4139: primeJumps,
  };

  const views = {
    4050: "minDays4050View",
    9025: "yt9025View",
    2070: "mostBeautifulItem2070View",
    2065: "pathTripsView",
    ...Object.fromEntries(Object.keys(walkers).map((id) => [id, "walkView"])),
    2059: "numberBfs2059View",
    2058: "criticalPoints2058View",
    2054: "twoEvents2054View",
    4013: "evenOddRatioView",
    4016: "disjointSquares4016View",
    4131: "messageView",
    4003: "floodBatchView",
    3530: "topologyLessonView",
    111: "treeReplayView",
    112: "treeReplayView",
    113: "treeReplayView",
    115: "studyNativeView",
    116: "treeReplayView",
    117: "treeReplayView",
    118: "pascalTriangleView",
    122: "linearWalk",
    123: "stock123View",
    124: "maxPathSum124View",
    125: "linearWalk",
    128: "consecutive128View",
    129: "rootPathView",
    130: "surroundedRegionsView",
    131: "palindrome131View",
    132: "palindromeCuts132View",
    135: "candy135View",
    136: "bitmaskBasicsView",
    138: "listWalk",
    139: "linearWalk",
    141: "listWalk",
    144: "preorder144View",
    145: "postorder145View",
    146: "linkedDesignView",
    149: "maxPoints149View",
    150: "linearWalk",
    151: "reverseWords151View",
    152: "maxProductView",
    153: "findMinRotatedView",
    154: "findMinRotatedView",
    155: "stackView",
    156: "upsideDown156View",
  };
  function sceneView(step, id) {
    if (id === 2078) return step?.furthestHouses2078ScanView ?? step?.furthestHouses2078View;
    return step?.[views[id] || "catalogLessonView"];
  }
  function view(step, id) {
    const v = sceneView(step, id);
    if (!v) return null;
    if (id === 3530) {
      const { u, gain, bit, remaining } = step.locals;
      return { ...v, edgeFrom: u, gain, bit, remaining };
    }
    if (id === 156) {
      const nodes = step.tree.nodes.map((n) => ({
        id: n.id,
        value: Number(n.label),
        depth: n.y,
        parent: n.parentId,
        rank: n.x,
        left: null,
        right: null,
      }));
      for (const n of nodes) {
        const p = nodes.find((a) => a.id === n.parent);
        if (p) p[n.rank < p.rank ? "left" : "right"] = n.id;
      }
      return { ...v, nodes: nodes.sort((a, b) => a.depth - b.depth || a.rank - b.rank), active: v.active };
    }
    return v;
  }
  function draw(step, id, t, predict, iteration, frame) {
    const v = view(step, id),
      final = step.final;
    if (!v) return "";
    let html = "";
    if ([111, 112, 113, 116, 117, 124, 129, 144, 145, 156].includes(id))
      html = tree(v, id, t, final, predict);
    if (id === 115) html = subsequence(v, t, final, predict);
    if (id === 118 || id === 119) html = pascal(v, id, t, final, predict);
    if (id === 122 || id === 123) html = stock(v, id, t, final, predict);
    if ([125, 131, 132, 139, 151].includes(id)) html = stringScene(v, id, t, final, predict);
    if ([128, 152, 153, 154].includes(id)) html = numbers(v, id, t, final, predict);
    if (id === 130) html = region(v, t, final, predict, step);
    if (id === 134) html = gas(v, t, final, predict);
    if (id === 135) html = candy(v, t, final, predict);
    if ([136, 137].includes(id)) html = bits({ ...v, iteration }, id, t, final, predict, step);
    if (id === 141 || id === 142)
      html = v.pointers ? pointerCycle(v, id, t, final) : cycleEntry(v, t, final, predict);
    if ([138, 143, 146, 147, 148].includes(id)) html = links(v, id, t, final, predict);
    if (id === 149) html = points(v, t, final, predict);
    if (id === 150 || id === 155) html = stack({ ...v, iteration }, id, t, final, predict);
    if (id === 157) html = read(v, t);
    if (walkers[id]) {
      html = walkers[id](v, t, predict);
      if (v.skipped) html += row(chip(t("Đã lược bớt bước giữa", "Middle steps omitted")));
    }
    if (id === 4003) html = alternatingGrid(v, t, frame);
    if (id === 3530) html = profitOrder(v, t, predict);
    if (id === 2058) html = criticalBoard(v, t, predict, step.locals);
    if (id === 2055) html = candleBoard(v, t, predict, frame);
    if (id === 2054) html = eventTimeline(v, t, predict, frame, step.locals);
    if (id === 9025) html = videoRankingBoard(v, t, predict);
    if (id === 2074) html = evenGroupsBoard(v, t, predict, !!frame);
    if (id === 2073) html = ticketBoard(v, t, frame);
    if (id === 2069) html = walkingRobotBoard(v, t, predict, frame);
    if (sequenceBoards[id]) html = sequenceBoards[id](v, t, predict);
    if (id === 4007) html = fenceBoard(v, t, predict, frame);
    if (id === 4006) html = prefixBits(v, t, predict);
    if (id === 4005) html = equalArray(v, t, predict);
    if (id === 4004) html = balanceRing(v, t, frame);
    if (id === 4002) html = validSequences(v, t, predict);
    if (id === 4001) html = timeSeries(v, t, predict);
    if (id === 4131) html = message(v, t, predict);
    if (id === 4130) html = candyQueues(v, t, final);
    return `<section class="ls-scene" data-scene="${id}" data-line="${step.codeLines[0]}">${html}</section>`;
  }

  function important(id, v, line) {
    if (sequenceMilestones[id]) return sequenceMilestones[id](v, line);
    if (id === 4007) return v.fence.milestone;
    if (id === 4006) return line === 13 || (line === 12 && !v.branch);
    if (id === 3530) {
      const blocked = line === 26 && !v.mask && v.pre[v.node] !== 0;
      return blocked || v.event === "candidate" || v.event === "improve" || (line === 32 && v.candidate <= v.previous);
    }
    if (id === 4005) return [9, 14, 17, 19, 21, 23].includes(line);
    if (id === 4004) return [8, 56, 65].includes(line);
    if (id === 4002) return [6, 17, 18, 19, 22, 23].includes(line);
    if (id === 4001) return v.changed.includes("ans") && v.locals.ans.length > 0;
    if (walkers[id]) return v.milestone;
    switch (id) {
      case 111:
        return v.method === 1 ? [8, 10, 15, 17].includes(line) : v.returning && !!v.active;
      case 112:
        return [7, 9].includes(line);
      case 113:
        return [11, 13, 14, 18].includes(line);
      case 115:
        return (
          line === 10 || (line === 6 && v.locals.i === 0) || (line === 12 && v.locals.j === v.model.t.length)
        );
      case 116:
      case 117:
        return v.changed.length > 0 || (id === 117 && line === 10);
      case 118:
        return ["sum-parents", "commit-row"].includes(v.phase);
      case 119:
        return line === 7 || line === 4;
      case 122:
        return [6, 7, 8, 9].includes(line);
      case 123:
        return line === 9 || v.operation?.improved;
      case 124:
        return line === 9 || line === 10;
      case 125:
        return line === 13 || (line === 6 && v.branch) || (line === 9 && v.branch);
      case 128:
        return ["head", "record", "extend", "skip"].includes(v.event);
      case 129:
        return line === 6 || line === 8;
      case 130:
        return ["border-seeds", "mark-safe", "flip", "restore-safe"].includes(v.event);
      case 131:
        return ["check", "save", "pop"].includes(v.phase);
      case 132:
        return ["discover-palindrome", "update-cut", "append-piece"].includes(v.event);
      case 134:
        return [9, 11, 12].includes(line);
      case 135:
        return v.phase === "baseline" || v.phase.startsWith("settle");
      case 136:
        return line === 5;
      case 137:
        return line === 6;
      case 138:
        return line === 6 || line === 13;
      case 139:
        return line === 11 || (line === 10 && v.locals.dp[v.locals.j]);
      case 141:
        return line === 6 || line === 7 || (line === 8 && v.pointers.matched);
      case 142:
        if (v.pointers) return !!v.pointers.moved || v.pointers.matched;
        return line === 4 || line === 9 || line === 10 || (line === 6 && v.branch);
      case 143:
        return [7, 11, 16, 25].includes(line);
      case 144:
      case 145:
        return !!v.append;
      case 146:
        return (
          v.history.at(-1)?.label === v.operation?.label && v.returning && ["put", "get"].includes(v.scope)
        );
      case 147:
        return line === 10;
      case 148:
        return [11, 23, 25].includes(line);
      case 149:
        return [30, 32].includes(line);
      case 150:
        return v.source.startsWith("stack.append");
      case 151:
        return line === 12;
      case 152:
        return line === 7 || line === 10;
      case 153:
      case 154:
        return ["mid", "narrow"].includes(v.phase);
      case 155:
        return [7, 10, 13, 16].includes(line);
      case 156:
        return ["descend", "base", "rewired"].includes(v.operation);
      case 4131:
        return line === 8 || line === 14;
      case 4130:
        return [10, 13, 17].includes(line);
      case 157:
        return [7, 11, 12].includes(line);
    }
  }
  function center(host) {
    for (const box of host.querySelectorAll(".ls-scroll")) {
      const focus = box.querySelector("[data-ls-focus]");
      if (!focus) continue;
      const a = box.getBoundingClientRect(),
        b = focus.getBoundingClientRect();
      box.scrollLeft += b.left - a.left + (b.width - a.width) / 2;
      box.scrollTop += b.top - a.top + (b.height - a.height) / 2;
    }
  }
  const translation = (lang) => (vi, en) => (lang === "vi" ? vi : en);
  function supports(id, step) {
    return !!prompt[id] && !!sceneView(step, id);
  }
  function lesson(trace, id) {
    const highlights = id === 2065 ? tripHighlights(trace) : null;
    const trails = id === 4003 ? routeFrames(trace) : null;
    const frames = [],
      iterations = [];
    let cursor = -1;
    trace.forEach((step, index) => {
      const v = view(step, id),
        line = step.codeLines[0];
      if ([137, 150].includes(id) && line === 4 && v.branch) cursor++;
      iterations.push(cursor);
      if (id === 9025) {
        // Start with the scores after warm-up. Keep initialization and every operation in Debug.
        if (["call", "bump", "drop", "add", "add-id", "return"].includes(v.event))
          frames.push({ index, kind: step.final ? "result" : frames.length ? "walk" : "predict" });
        return;
      }
      if (id === 2073) {
        if (index === 0) frames.push(...ticketQueueFrames(v.args, view(trace.at(-1), id).result));
        if (line === 13 || step.final || (line === 10 && v.locals.i === v.locals.k + 1))
          frames.push({ index, kind: step.final ? "result" : "walk" });
        return;
      }
      if (id === 2069) {
        if (index === 0 || line === 5) frames.push({ index, kind: index ? "walk" : "predict" });
        if (v.robot.finished && (step.final || v.robot.operation !== "Robot")) {
          // Learn follows short moves cell by cell. Debug retains the actual Python lines.
          const num = v.locals.num ?? 0;
          if (num <= 16) {
            for (let distance = 1; distance < num; distance++) frames.push({ index, kind: "walk", distance });
          }
          frames.push({ index, kind: step.final ? "result" : "walk", distance: num });
        }
        return;
      }
      if (trails?.has(index)) frames.push({ index, kind: "walk", trail: trails.get(index) });
      else if (index === 0 || step.final || (highlights ? highlights.has(index) : important(id, v, line)))
        frames.push({ index, kind: step.final ? "result" : index ? "walk" : "predict" });
    });
    // Keep the overview usable on large inputs. Debug still exposes each statement.
    const stride = Math.ceil(frames.length / 42);
    const sample = frames.filter((f, i) => {
      if (i % stride === 0 || i === frames.length - 1) return true;
      if (id === 4050) {
        const v = view(trace[f.index], id);
        return v.operation === "append-option" || v.activeScore === v.n;
      }
      if (id === 9025) return view(trace[f.index], id).event === "return";
      if (id === 2078) {
        const v = view(trace[f.index], id);
        return v.check === false || v.updated === true || v.event === "distance-last";
      }
      if (id === 2076) return [41, 43].includes(trace[f.index].codeLines[0]);
      if (id === 2075) return trace[f.index].codeLines[0] === 12;
      if (id === 2074) return trace[f.index].codeLines[0] === 14;
      if (id === 2073) {
        const v = view(trace[f.index], id);
        return f.queue || v.line === 10 || v.tickets.active === v.locals.k;
      }
      if (id === 2072) return trace[f.index].codeLines[0] === 18;
      if (id === 2071) return [9, 20, 23, 34, 36].includes(trace[f.index].codeLines[0]);
      if (id === 2070) return /^(place-answer|no-affordable-item)/.test(view(trace[f.index], id).event);
      if (id === 2067) return trace[f.index].codeLines[0] === 29 && trace[f.index].catalogLessonView.locals.ans <= 5;
      if (id === 2065) return trace[f.index].pathTripsView.phase === "best";
      if (id === 2057) return view(trace[f.index], id).branch === true;
      if (walkers[id]) {
        const v = trace[f.index].walkView;
        return (
          (id === 4153 && (v.x === 70 || v.blocked || v.capped)) ||
          (id === 4132 && v.swap) ||
          (id === 4133 && v.picks) ||
          (id === 4138 &&
            v.line === 49 &&
            v.local.best === trace.at(-1).walkView.answer &&
            v.local.dp[v.args[1]] === v.local.best)
        );
      }
      if (id !== 141 && id !== 142) return false;
      const pointers = view(trace[f.index], id).pointers;
      return pointers?.matched || pointers?.reset;
    });
    return {
      frames: sample,
      snapToMilestones: true,
      center,
      goal: (t) =>
        id === 142 && trace[0].catalogLessonView.pointers
          ? t(
              "Nếu có vòng, slow và fast gặp lại ở nút nào sau khi đưa slow về head?",
              "If there is a cycle, where do the pointers meet again after resetting slow to head?",
            )
          : id === 4050
            ? t(...prompt[id]).replace("{n}", trace[0].minDays4050View.n)
          : id === 9025
            ? t(...prompt[id]).replace("{k}", trace[0].yt9025View.k).replace("{id}", trace[0].yt9025View.calls[0])
          : id === 2073
            ? t(...prompt[id]).replace("{k}", view(trace[0], id).args[1])
          : id === 2067
            ? t(...prompt[id]).replace("{count}", view(trace[0], id).args[1])
          : id === 2053
            ? t(...prompt[id]).replace("{k}", view(trace[0], id).args[1])
            : id === 2059
              ? t(...prompt[id]).replace("{start}", view(trace[0], id).start).replace("{goal}", view(trace[0], id).goal)
              : id === 2065
                ? t(...prompt[id]).replace("{budget}", view(trace[0], id).budget)
                : t(...prompt[id]),
      board: (f, guess, lang) =>
        draw(trace[f.index], id, translation(lang), f.kind === "predict", iterations[f.index], f),
    };
  }
  // Keep interactive presets and alternate layouts available in Debug.
  const detailIds = new Set([9025, 2078, 2070, 2065, 4016, 115, 116, 117, 118, 123, 124, 128, 129, 131, 132, 135, 144, 145, 146, 151]);
  const detailed = new Set();
  function debug(step, id, lang, trace, index, renderDetails) {
    const host = document.getElementById("treeView");
    let cursor = -1;
    if (id === 137 || id === 150)
      for (let i = 0; i <= index; i++) {
        if (trace[i].codeLines[0] === 4 && view(trace[i], id).branch) cursor++;
      }
    const toggle = renderDetails && detailIds.has(id);
    const expanded = toggle && detailed.has(id);
    if (expanded) renderDetails(step);
    else {
      host.innerHTML = draw(step, id, translation(lang), false, cursor);
      center(host);
    }
    if (!toggle) return;
    host.querySelector(".ls-details")?.remove();
    const button = document.createElement("button");
    button.className = "ls-details";
    button.type = "button";
    button.setAttribute("aria-expanded", String(expanded));
    const t = translation(lang);
    button.textContent = expanded ? t("Thu gọn", "Compact") : t("Xem chi tiết", "Show details");
    button.onclick = () => {
      if (expanded) detailed.delete(id);
      else detailed.add(id);
      renderStep();
      host.querySelector(".ls-details")?.focus({ preventScroll: true });
    };
    host.prepend(button);
  }
  return { supports, lesson, debug, expandRows };
})();
