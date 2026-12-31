"use strict";

// A self-paced rehearsal. The time budget is a suggestion for this exercise.
function openDesignInterview(dialog, tr, icon) {
  const rounds = [
    [
      5,
      ["Phạm vi", "Scope"],
      [
        "Bạn cần hỏi gì về cách giữ hàng, thanh toán và hủy đơn trước khi vẽ kiến trúc?",
        "What would you clarify about reservations, payment and cancellations before drawing the system?",
      ],
      [
        "Giỏ hàng có giữ sản phẩm không? Nếu khách không hoàn tất thanh toán thì sao?",
        "Does a cart reserve an item? What if the customer never pays?",
      ],
      [
        "Nêu giả định về thời hạn giữ hàng, quy tắc không bán vượt tồn kho và thời gian phản hồi. Phân biệt nhận yêu cầu với xác nhận mua thành công.",
        "State the reservation window, oversell policy and response target. Distinguish accepting a request from confirming a purchase.",
      ],
    ],
    [
      5,
      ["Ước lượng", "Sizing"],
      [
        "Nếu tải đỉnh kéo dài 5 phút, có bao nhiêu lượt thử? Nếu mỗi lượt ghi 1 KB nhật ký thì cần bao nhiêu dung lượng?",
        "How many attempts occur if the peak lasts five minutes? How much space would 1 KB of logging per attempt take?",
      ],
      [
        "Nếu nhiều khách thử lại, lượt thử có còn bằng số người mua không?",
        "Would retries change the relationship between attempts and unique buyers?",
      ],
      [
        "20.000 × 300 = 6 triệu lượt thử, khoảng 6 GB log thô. Tối đa 10.000 đơn thành công nếu mỗi đơn mua một sản phẩm. Tách tải đọc, ghi và số đơn xác nhận.",
        "20,000 × 300 = six million attempts, about 6 GB of raw logs. At most 10,000 orders succeed at one item each. Separate read load, writes and confirmed orders.",
      ],
    ],
    [
      10,
      ["Thiết kế tổng thể", "High-level design"],
      [
        "Vẽ đường đi từ nút Mua đến lúc xác nhận đơn. Bước nào cần đồng bộ? Bước nào có thể xử lý sau?",
        "Draw the path from Buy to order confirmation. Which parts must be synchronous and which can wait?",
      ],
      [
        "Nếu chỉ có ba kỹ sư, bạn sẽ gộp thành phần nào?",
        "With three engineers, which components would you keep together?",
      ],
      [
        "Chỉ rõ nơi lưu tồn kho chuẩn, cách giới hạn tải vào và cách tra trạng thái. Bắt đầu với mô-đun đơn và kho chung một giao dịch. Có thể gửi email qua hàng đợi.",
        "Identify the inventory source of truth, admission controls and order status lookup. Start with orders and inventory in one transaction. Email can use a queue.",
      ],
    ],
    [
      15,
      ["Tình huống khó", "Deep dive"],
      [
        "Hai khách cùng mua món cuối. Một khách đã trả tiền nhưng mất kết nối. Thử lại có tạo đơn hoặc trừ tiền hai lần không?",
        "Two buyers race for the last item. One pays and loses the connection. Could a retry create a second order or charge?",
      ],
      [
        "Thanh toán được xác nhận sau khi hết hạn giữ hàng. Bạn xử lý thế nào?",
        "Payment succeeds after the reservation expires. What happens next?",
      ],
      [
        "Dùng khóa duy nhất cho yêu cầu mua, cập nhật tồn kho có điều kiện và mã giao dịch thanh toán ổn định. Đối soát khi chưa rõ kết quả. Nếu không thể giữ lại hàng, thực hiện hoàn tiền có kiểm soát.",
        "Use a unique checkout key, conditional inventory updates and a stable payment reference. Reconcile ambiguous results. If stock cannot be reserved again, issue a controlled refund.",
      ],
    ],
    [
      10,
      ["Vận hành & đánh đổi", "Operations & trade-offs"],
      [
        "Nếu hàng đợi tăng nhanh và p95 vượt mục tiêu, bạn giảm tải ở đâu? Tóm tắt quyết định trong ba câu.",
        "If the backlog grows and p95 misses its target, where do you shed load? Summarize the decision in three sentences.",
      ],
      [
        "Đo gì để quyết định mở lại lưu lượng? Chi phí nào sẽ tăng?",
        "What tells you when to restore traffic? Which costs rise?",
      ],
      [
        "Theo dõi tuổi tin lâu nhất, p95, tỷ lệ lỗi và số đơn bất thường. Giảm yêu cầu mới, ưu tiên xử lý giao dịch đã nhận. Giải thích lợi ích và chi phí của hàng chờ so với từ chối sớm.",
        "Track oldest message age, p95, error rate and anomalous orders. Limit new traffic and prioritize accepted work. Compare queueing costs with early rejection.",
      ],
    ],
  ];
  dialog.innerHTML = `<div class="bar"><h3 id="mockTitle">${tr("Phỏng vấn thử", "Mock interview")} · 45 ${tr("phút", "min")}</h3>
    <button id="exitMock" aria-label="${tr("Đóng", "Close")}">${icon("close")}</button></div>
    <div class="brief"><h2>${tr("Thiết kế hệ thống mở bán giới hạn", "Design a flash sale")}</h2>
    <p>${tr("Một sàn thương mại điện tử mở bán 10.000 sản phẩm, mỗi khách được mua một món. Tải đỉnh dự kiến là 20.000 yêu cầu mua mỗi giây. Hãy trình bày thiết kế và bảo vệ lựa chọn của bạn.", "A marketplace has 10,000 items, limited to one per buyer. Expect 20,000 purchase attempts per second at peak. Present your design and defend your choices.")}</p></div>
    <div class="bar timer"><output id="clock">45:00</output><button id="play"></button><button id="reset" aria-label="${tr("Đặt lại giờ", "Reset timer")}">${icon("refresh")}</button></div>
    <section id="round"></section>
    <div class="bar"><button id="back">${icon("back")} ${tr("Trước", "Back")}</button><button class="primary" id="advance"></button></div>`;
  const find = (id) => dialog.querySelector("#" + id);
  let index = 0,
    remaining = 45 * 60,
    deadline = 0,
    interval;
  function update() {
    if (deadline) remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    find("clock").value = [Math.floor(remaining / 60), remaining % 60]
      .map((x) => String(x).padStart(2, "0"))
      .join(":");
    if (!remaining) stop();
  }
  function stop() {
    clearInterval(interval);
    deadline = 0;
    find("play").textContent =
      remaining === 2700
        ? tr("Bắt đầu", "Start")
        : remaining
          ? tr("Tiếp tục", "Resume")
          : tr("Hết giờ", "Time’s up");
    find("play").disabled = !remaining;
  }
  find("play").onclick = () => {
    if (deadline) {
      update();
      stop();
      return;
    }
    deadline = Date.now() + remaining * 1000;
    interval = setInterval(update, 250);
    find("play").textContent = tr("Tạm dừng", "Pause");
  };
  find("reset").onclick = () => {
    remaining = 2700;
    stop();
    update();
  };
  function renderRound() {
    const [time, title, prompt, follow, review] = rounds[index];
    find("round").innerHTML =
      `<div class="kicker">${index + 1}/5 · ${tr(...title)} · ${time} ${tr("phút", "min")}</div>
      <p>${tr(...prompt)}</p>
      <details><summary>${tr("Câu hỏi tiếp theo", "Follow-up")}</summary>${tr(...follow)}</details>
      <details><summary>${tr("Tự đánh giá", "Self-review")}</summary>${tr(...review)}</details>`;
    find("back").disabled = index === 0;
    find("advance").textContent = index === 4 ? tr("Kết thúc", "Finish") : tr("Phần tiếp", "Next round");
  }
  find("exitMock").onclick = () => dialog.close();
  find("back").onclick = () => {
    index--;
    renderRound();
  };
  find("advance").onclick = () => {
    if (index === 4) dialog.close();
    else {
      index++;
      renderRound();
    }
  };
  dialog.onclose = stop;
  stop();
  renderRound();
  dialog.showModal();
}
