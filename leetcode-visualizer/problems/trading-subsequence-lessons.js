"use strict";

// Keys are executed source lines in guided-4000-5000.json. Keep the Python
// tracer as the single source of values, including skipped loop bodies.
const stock = {
  3:["Đếm ngày","Count days"], 4:["Khởi tạo lợi nhuận","Initialize profits"],
  6:["Chọn ngày mua","Choose a buy day"], 7:["Bỏ qua ngày này","Skip this day"],
  8:["Thử ngày bán","Try a sell day"], 9:["Tính phí giữ","Look up the holding fee"],
  10:["Tìm ngày được mua lại","Find the next allowed buy"],
  11:["Lãi sau phí","Profit after fees"], 12:["Cộng lãi sau kỳ nghỉ","Add future profit"],
  13:["Giữ phương án tốt hơn","Keep the better option"], 15:["Lợi nhuận cao nhất","Maximum profit"],
};
const sequence = {
  4:["Mỗi số tạo một dãy dài 1","Each number starts a chain"],
  5:["Tạo bảng tra số dư","Start the remainder lookup"], 6:["Độ dài ban đầu","Initial length"],
  7:["Đọc số tiếp theo","Read the next value"], 8:["Lấy số dư","Take the remainder"],
  9:["Tìm số dư cần ghép","Find the complementary remainder"], 10:["Đã gặp số dư này chưa?","Seen this remainder?"],
  11:["Tìm vị trí gần nhất","Find the latest index"], 12:["Nối vào dãy trước","Extend the previous chain"],
  13:["Cập nhật kỷ lục","Update the longest length"], 14:["Lưu vị trí mới nhất","Save the latest index"],
  15:["Dãy dài nhất","Longest subsequence"],
};
module.exports = function configure(lesson) {
  const trading = lesson.id === 4069;
  lesson.statement = trading ? {
    vi:"Mua trước, bán sau, trừ phí theo số ngày giữ. Bán xong phải nghỉ trước khi mua lại. Lãi tối đa là bao nhiêu?",
    en:"Buy before selling. Pay a fee for the holding period and wait after each sale. How much can you earn?",
  } : {
    vi:"Giữ nguyên thứ tự, có thể bỏ qua số. Chọn được nhiều nhất bao nhiêu số nếu tổng mỗi cặp liền nhau phải chia hết cho k?",
    en:"You can skip numbers but keep their order. How many can you take if each neighboring pair must sum to a multiple of k?",
  };
  lesson.complexity = {
    time:trading ? "O(n²)" : "O(n)", space:"O(n)",
    note:trading ? {vi:"n ngày, tối đa n(n − 1)/2 cặp mua bán.",en:"n days, up to n(n − 1)/2 trades."}
      : {vi:"Duyệt n số một lần, lưu tối đa n số dư.",en:"One pass, at most n stored remainders."},
  };
  delete lesson.code2;
  delete lesson.code2Label;
  const trace = lesson.builder;
  lesson.builder = input => {
    const [values,k,fees] = lesson.liveArgs(input);
    if (!Array.isArray(values) || !values.length || !values.every(Number.isSafeInteger)
      || !Number.isSafeInteger(k) || k < (trading ? 0 : 1)
      || (trading && (!Array.isArray(fees) || fees.length < values.length || !fees.every(Number.isSafeInteger)))) {
      throw new Error(trading ? "Cần [prices, cooldown ≥ 0, costs] với phí cho mỗi kỳ giữ / Provide integer prices, cooldown and fees."
        : "Cần [nums, k] với dãy số nguyên và k > 0 / Provide integers and a positive k.");
    }
    const result = trace(input);
    for (const step of result.steps) {
      const {line,branch} = step.catalogLessonView;
      const end = branch === false && (trading ? line===6 || line===8 : line===7);
      const [vi,en] = end ? (line===8 ? ["Hết ngày bán","No more sell days"] : ["Đã duyệt xong","Scan complete"])
        : (trading ? stock : sequence)[line];
      step.title = {vi,en};
      step.vars = step.vars.filter(v=>v.name!=="self");
    }
    return result;
  };
};
