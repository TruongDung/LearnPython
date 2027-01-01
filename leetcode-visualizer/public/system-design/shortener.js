"use strict";

const shortenerStage = {
  title: ["Bài tập", "Exercise"],
  topics: { API: 1, RPS: 2, Base62: 3, HTTP: 4, Redis: 5, Queue: 6 },
  question: [
    "Quán muốn in một link ngắn lên mỗi hóa đơn. Làm sao để khách luôn đến đúng thực đơn, kể cả khi hàng nghìn người cùng mở link?",
    "A restaurant prints a short link on every receipt. How can thousands of customers open it at once and still reach the right menu?",
  ],
  flow: [
    ["phone", "Browser", "Khách mở s.example/Pho7aQ2.", "A customer opens s.example/Pho7aQ2."],
    ["server", "Link API", "API tách mã Pho7aQ2 từ đường dẫn.", "The API extracts Pho7aQ2 from the path."],
    [
      "database",
      "Lookup",
      "Tra mã trong Redis hoặc DB rồi kiểm tra hạn dùng.",
      "Look up the code in Redis or the database and check its expiry.",
    ],
    [
      "globe",
      "302",
      "Trình duyệt mở địa chỉ trong trường Location.",
      "The browser follows the URL in the Location header.",
    ],
  ],
  task: [
    "Tạo hai link có cùng mã nhưng khác đích. Mở mã đó hai lần rồi cho hết hạn. Dự đoán phản hồi ở từng bước.",
    "Create two links with the same code but different destinations. Open the code twice, then expire it. Predict each response.",
  ],
  answer: [
    "Lần tạo đầu trả 201. Lần sau trả 409 và giữ đích cũ. Hai lần mở đều trả 302, lần thứ hai dùng cache. Sau khi hết hạn, mở lại sẽ nhận 410.",
    "The first creation returns 201. The second returns 409 and preserves the original destination. Both visits return 302, with a cache hit on the second. After expiry the next visit returns 410.",
  ],
};

// The exercise uses fictitious hosts. No link is published or followed.
const shortenerTasks = [
  {
    figure: "shortCreate",
    theory: [
      "Link ngắn chứa một mã để máy chủ tra địa chỉ đầy đủ.",
      "A short link carries a code the server uses to look up the full address.",
    ],
    title: ["Tạo một link ngắn", "Create a short link"],
    prompt: [
      "Bạn cần chia sẻ thực đơn qua tin nhắn. Người nhận bấm link ngắn để mở đúng trang gốc. Máy chủ cần lưu gì?",
      "Share a menu by text. Tapping the short link must open the original page. What should the server store?",
    ],
    choices: [
      ["Mã → URL gốc", "Code → original URL"],
      ["Chỉ độ dài URL", "Only the URL length"],
    ],
    correct: 0,
    why: [
      "POST /links nhận URL đích. Lưu mã, URL và hạn dùng, rồi trả 201 với link ngắn. Mã phải nhận diện đúng một đích.",
      "POST /links accepts a destination. Store the code, URL and expiry, then return 201 with the short link. A code must identify one destination.",
    ],
    detail:
      'POST /links  { "url": "https://shop.example/menu/pho" }\n201 Created  { "shortUrl": "https://s.example/Pho7aQ2" }',
  },
  {
    figure: "shortScale",
    theory: [
      "Tính riêng lưu lượng tạo và mở link. Chia số yêu cầu mỗi ngày cho số giây trong ngày để tìm RPS trung bình.",
      "Size creates and redirects separately. Divide daily requests by seconds per day for average RPS.",
    ],
    title: ["Ước lượng tải", "Estimate the traffic"],
    prompt: [
      "Mỗi ngày có 864.000 link mới và 86,4 triệu lượt mở. Với một ngày có 86.400 giây, luồng nào phải xử lý trung bình 1.000 yêu cầu mỗi giây?",
      "Each day sees 864,000 new links and 86.4 million opens. With 86,400 seconds per day, which path averages 1,000 requests per second?",
    ],
    choices: [
      ["Tạo link", "Creation"],
      ["Mở link", "Redirects"],
    ],
    correct: 1,
    why: [
      "Trung bình có 10 lượt tạo và 1.000 lượt mở mỗi giây. Nếu đỉnh gấp 5 lần, hãy thử 5.000 lượt mở mỗi giây. Với 500 byte mỗi bản ghi, một năm cần khoảng 158 GB trước khi tính chỉ mục và bản sao.",
      "Average writes are 10/s and reads are 1,000/s. At a 5× peak, test 5,000 redirects/s. At 500 bytes per link, one year takes about 158 GB before indexes and replicas.",
    ],
    detail: "86,400,000 ÷ 86,400 = 1,000 RPS\n864,000 × 500 B × 365 = 157.68 GB",
  },
  {
    figure: "shortKey",
    theory: [
      "Mỗi ký tự Base62 có 62 lựa chọn. Ngay cả khi có rất nhiều mã, hai lần sinh ngẫu nhiên vẫn có thể cho cùng kết quả.",
      "Each Base62 character has 62 possibilities. Even in a large space, two random draws can produce the same code.",
    ],
    title: ["Hai link trùng mã", "Handle a collision"],
    prompt: [
      "Hai máy chủ cùng chọn mã Pho7aQ2 cho hai URL khác nhau. Làm sao giữ link cũ hoạt động?",
      "Two servers pick Pho7aQ2 for different destinations. How do you preserve the first link?",
    ],
    choices: [
      ["Ghi đè URL cũ", "Overwrite the first URL"],
      ["Ràng buộc duy nhất và thử mã mới", "Enforce uniqueness and retry"],
    ],
    correct: 1,
    why: [
      "Sinh ngẫu nhiên 7 ký tự từ 62 chữ và số. Để cơ sở dữ liệu kiểm tra khóa chính ngay khi ghi. Nếu trùng, thử mã mới với số lần thử có giới hạn. Với bí danh do khách chọn, trả 409 khi đã có người dùng.",
      "Pick seven random characters from 62 letters and digits. Let the database enforce the primary key on insert. On a collision retry a bounded number of times. For a taken custom alias return 409.",
    ],
    detail:
      "62⁷ = 3,521,614,606,208\nlinks(code PRIMARY KEY, destination, expires_at)\nINSERT … ON CONFLICT (code) DO NOTHING RETURNING code",
  },
  {
    figure: "shortRead",
    theory: [
      "Trình duyệt có thể tự mở trang đích khi máy chủ trả phản hồi chuyển hướng kèm địa chỉ mới.",
      "The browser can follow a redirect when the server includes the destination in its response.",
    ],
    title: ["Chuyển hướng trình duyệt", "Redirect the browser"],
    prompt: [
      "Khách mở GET /Pho7aQ2. Quán muốn đổi thực đơn sau này. Phản hồi nào đưa khách đến trang đích mà vẫn cho phép tra lại link ở lần mở sau?",
      "A customer opens GET /Pho7aQ2. The restaurant may change its menu later. Which response takes the browser to the destination and allows a fresh lookup next time?",
    ],
    choices: [
      ["302 + Location + no-store", "302 + Location + no-store"],
      ["200 + JSON", "200 + JSON"],
    ],
    correct: 0,
    why: [
      "Tra mã và kiểm tra hạn dùng. Trình duyệt nhận 302 và gửi yêu cầu mới tới URL trong Location. no-store ngăn lưu phản hồi chuyển hướng. Mã không tồn tại trả 404, mã đã hết hạn có thể trả 410.",
      "Look up the code and check expiry. A 302 tells the browser to request the URL in Location. no-store prevents storing this redirect response. Return 404 for unknown codes and optionally 410 for expired ones.",
    ],
    detail: "GET /Pho7aQ2\n302 Found\nLocation: https://shop.example/menu/pho\nCache-Control: no-store",
  },
  {
    figure: "shortCache",
    theory: [
      "Giữ các link phổ biến trong Redis giúp giảm lượt đọc DB. Thời gian lưu phải tính đến hạn dùng của link.",
      "Caching popular links in Redis saves database reads. The cache lifetime must account for link expiry.",
    ],
    title: ["Một link bỗng nổi tiếng", "A link goes viral"],
    prompt: [
      "Redis chưa có mã. Bạn đọc được link từ cơ sở dữ liệu, nhưng chỉ còn 20 giây trước khi hết hạn. Nếu TTL tối đa là 60 giây thì nên lưu bao lâu?",
      "Redis misses. The database returns a link with 20 seconds left. Your normal cache TTL is 60 seconds. How long should you cache it?",
    ],
    choices: [
      ["60 s", "60 s"],
      ["20 s", "20 s"],
    ],
    correct: 1,
    why: [
      "Giới hạn TTL theo thời gian còn lại và kiểm tra hạn khi đọc. Nếu link thay đổi, xóa bản sao cũ. Redis giảm số lần đọc cơ sở dữ liệu, nhưng khi cache lỗi cần giới hạn tải và gộp yêu cầu cùng mã.",
      "Cap the TTL at the remaining lifetime and check expiry on reads. Invalidate changed links. Redis reduces database traffic. If it fails, bound the fallback load and coalesce requests for the same code.",
    ],
    detail: "TTL = min(60, 20) = 20 s\nGET link:Pho7aQ2 → MISS → DB → SET … EX 20",
  },
  {
    figure: "shortEvents",
    theory: [
      "Mỗi lượt mở có thể tạo một sự kiện. Worker lấy sự kiện từ hàng đợi để cập nhật báo cáo.",
      "Each visit can produce an event. A worker consumes queued events to update reports.",
    ],
    title: ["Đếm lượt mở", "Count clicks"],
    prompt: [
      "Dịch vụ thống kê chậm. Đề bài cho phép số liệu cập nhật muộn và ưu tiên mở link nhanh. Có cần đợi báo cáo ghi xong mới trả 302?",
      "Analytics is slow. The brief allows delayed counts and prioritizes fast redirects. Must the redirect wait for the report to update?",
    ],
    choices: [
      ["Không, xử lý qua hàng đợi", "No, use a queue"],
      ["Có, chờ báo cáo", "Yes, wait for reporting"],
    ],
    correct: 0,
    why: [
      "Tách việc tổng hợp ra khỏi luồng chuyển hướng. Dùng mã sự kiện để loại bản tin trùng. Nếu không thể gửi, cần thống nhất chấp nhận mất một số lượt hay ghi bền vững trước khi phản hồi. Theo dõi p95, lỗi và độ trễ hàng đợi.",
      "Move aggregation off the redirect path. Deduplicate events by event ID. If publishing fails, decide whether missed clicks are acceptable or events must be durably recorded before responding. Monitor p95, errors and queue lag.",
    ],
    detail: "GET /Pho7aQ2 → 302\nclick_id, code, timestamp → queue → worker → counts",
  },
];

// A single session models both the authoritative table and the read-through path.
function createShortenerSimulation(candidate) {
  const links = new Map(),
    cache = new Map();
  function create(url, alias) {
    if (alias && links.has(alias)) return { status: 409, code: alias };
    for (let i = 0; i < 5; i++) {
      const code = alias || candidate();
      if (links.has(code)) continue;
      links.set(code, url);
      return { status: 201, code };
    }
    return { status: 503 };
  }
  function visit(code) {
    if (cache.has(code)) return { status: 302, hit: true, url: cache.get(code) };
    if (!links.has(code)) return { status: 404 };
    const url = links.get(code);
    if (url === null) return { status: 410 };
    cache.set(code, url);
    return { status: 302, hit: false, url };
  }
  function expire(code) {
    if (!links.has(code)) return false;
    cache.delete(code);
    links.set(code, null);
    return true;
  }
  return { create, visit, expire };
}

function setupShortenerDemo(root, tr, icon) {
  const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
  const model = createShortenerSimulation(() =>
    Array.from({ length: 7 }, () => alphabet[Math.floor(Math.random() * 62)]).join(""),
  );
  root.innerHTML = `<summary>${tr("Thử tạo và mở link", "Try creating and opening a link")}</summary>
    <form><label>${tr("URL đích · Chỉ mô phỏng trên máy", "Destination · Local simulation only")}
    <input type="url" required maxlength="2048" value="https://shop.example/menu/pho"></label>
    <label>${tr("Mã tùy chọn", "Optional code")}
    <input name="code" maxlength="24" pattern="[a-zA-Z0-9]+" value="Pho7aQ2" placeholder="${tr("Tạo tự động", "Auto")}" autocomplete="off"></label>
    <button class="primary">${tr("Tạo link", "Create link")}</button></form>
    <output></output>
    <div><button type="button">${icon("next")} ${tr("Mở thử", "Simulate open")}</button>
    <button type="button">${tr("Cho hết hạn", "Expire")}</button></div>
    <pre role="status"></pre>`;
  const form = root.querySelector("form"),
    input = form.querySelector("input"),
    alias = form.elements.namedItem("code"),
    output = root.querySelector("output"),
    status = root.querySelector("pre");
  const [open, expire] = root.querySelectorAll('[type="button"]');
  input.oninput = () => input.setCustomValidity("");
  alias.oninput = () => {
    status.textContent = output.textContent = "";
  };
  form.onsubmit = (e) => {
    e.preventDefault();
    let dest;
    try {
      dest = new URL(input.value);
    } catch {
      dest = null;
    }
    if (!dest || !["https:", "http:"].includes(dest.protocol)) {
      input.setCustomValidity(tr("Nhập URL bắt đầu bằng https:// hoặc http://", "Enter an HTTP or HTTPS URL"));
      input.reportValidity();
      return;
    }
    const result = model.create(dest.href, alias.value);
    if (result.status === 409) {
      status.textContent =
        "409 Conflict · " +
        tr(
          "Mã đã được dùng. Mở thử để xem đích cũ, hoặc xóa mã để tạo tự động.",
          "Code taken. Open it to check the original, or clear the code to generate one.",
        );
      return;
    }
    if (result.status === 503) {
      status.textContent = "503 · " + tr("Hãy thử lại.", "Please retry.");
      return;
    }
    alias.value = result.code;
    output.textContent = "https://s.example/" + result.code;
    status.textContent = "POST /links → DB → 201 Created";
  };
  open.onclick = () => {
    const code = alias.value;
    if (!code || !alias.reportValidity()) {
      alias.focus();
      return;
    }
    const path = "GET /" + code + " → ";
    const result = model.visit(code);
    if (result.status !== 302) {
      status.textContent = path + (result.status === 410 ? "410 Gone" : "404 Not Found");
      return;
    }
    const flow = result.hit ? "Redis HIT" : "Redis MISS → DB → Redis SET";
    status.textContent = path + flow + "\n302 Found\nLocation: " + result.url;
  };
  expire.onclick = () => {
    status.textContent = model.expire(alias.value)
      ? "Redis DEL → " + tr("Mở lại để kiểm tra mã đã hết hạn.", "Open again to check the expired code.")
      : "404 Not Found";
  };
}
