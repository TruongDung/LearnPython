"use strict";

// Figures use the same icon paths as the interview diagram. Labels are VI|EN or language-neutral.
function designFigure(key, vi, shapes = {}) {
  const labels = [];
  const local = (s) => s.split("|")[vi ? 0 : 1] ?? s;
  const text = (x, y, label, tone = "ink", size = 13, weight = 650) => {
    const value = local(label);
    labels.push(value);
    const content = value.replaceAll("&", "&amp;").replaceAll("<", "&lt;");
    return `<text x="${x}" y="${y}" class="${tone}" font-size="${size}" font-weight="${weight}" text-anchor="middle" dominant-baseline="central" fill="currentColor">${content}</text>`;
  };
  const path = (d, tone = "muted", dashed = false) =>
    `<path d="${d}" class="${tone}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" ${dashed ? 'stroke-dasharray="4 4"' : ""}/>`;
  function arrow(x, y, end, tone = "muted", dash = false) {
    const dir = Math.sign(end - x);
    return (
      path(`M${x} ${y}H${end}`, tone, dash) +
      path(`M${end - 5 * dir} ${y - 4}l${5 * dir} 4 ${-5 * dir} 4`, tone)
    );
  }
  const rect = (x, y, w, h, tone, r = 8) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" class="${tone}" stroke="currentColor" stroke-opacity=".5" fill="currentColor" fill-opacity=".09"/>`;
  const icon = (x, y, name, tone, size = 24) =>
    `<g transform="translate(${x - size / 2},${y - size / 2}) scale(${size / 24})" class="${tone}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${shapes[name]}"/></g>`;
  function tile(x, y, [name, label, tone = "violet"]) {
    return rect(x - 48, y - 32, 96, 64, tone, 11) + icon(x, y - 10, name, tone) + text(x, y + 15, label);
  }
  // The full reader shows every layer. The workshop reveals them in order.
  const layer = (n, content) => `<g data-layer="${n}">${content}</g>`;
  function flow(a, b, c, caption) {
    return (
      layer(1, tile(58, 58, a)) +
      layer(2, arrow(111, 58, 125) + tile(180, 58, b)) +
      layer(3, arrow(233, 58, 247) + tile(302, 58, c) + text(180, 119, caption, "muted"))
    );
  }
  function fork(a, b, c, caption) {
    return (
      layer(1, tile(68, 59, a)) +
      path("M116 59H170V31H222M170 59V87H222") +
      [b, c]
        .map(([name, label, tone = "green"], i) => {
          const y = 31 + i * 56;
          return layer(
            i + 2,
            arrow(220, y, 228, tone) +
              rect(232, y - 21, 119, 42, tone) +
              icon(249, y, name, tone, 18) +
              text(301, y, label, "ink", 12),
          );
        })
        .join("") +
      layer(3, text(180, 128, caption, "muted"))
    );
  }
  function lanes(left, right, ...messages) {
    return (
      layer(1, text(51, 17, left, "violet", 14) + text(309, 17, right, "blue", 14)) +
      path("M51 33V135M309 33V135", "muted", true) +
      messages
        .map(([label, back = false, tone = "blue"], i) => {
          const y = 57 + i * (67 / (messages.length - 1));
          return layer(
            i === messages.length - 1 ? 3 : 2,
            text(180, y - 12, label, tone, 13) + arrow(back ? 308 : 52, y, back ? 52 : 308, tone),
          );
        })
        .join("")
    );
  }
  function rows(...pairs) {
    return pairs
      .map(([a, b, tone = "blue", signal = "next"], i) => {
        const y = 73 + (i - (pairs.length - 1) / 2) * 46;
        return layer(
          i + 1,
          rect(10, y - 18, 140, 36, "muted") +
            text(80, y, a) +
            icon(180, y, signal, tone, 21) +
            rect(210, y - 18, 140, 36, tone) +
            layer(i === pairs.length - 1 ? 3 : i + 1, text(280, y, b, tone)),
        );
      })
      .join("");
  }
  function bars(...items) {
    const max = Math.max(...items.map((a) => a[1]));
    return items
      .map(([name, value, label, tone = "blue"], i) => {
        const y = 73 + (i - (items.length - 1) / 2) * 45;
        return layer(
          i + 1,
          text(53, y, name) +
            rect(111, y - 9, 143, 18, "muted", 4) +
            `<rect x="111" y="${y - 9}" width="${(143 * value) / max}" height="18" rx="4" class="${tone}" fill="currentColor"/>` +
            layer(i === items.length - 1 ? 3 : i + 1, text(305, y, label, tone)),
        );
      })
      .join("");
  }
  function timeline(title, ...parts) {
    const total = parts.reduce((sum, p) => sum + p[1], 0);
    let cursor = 12;
    return (
      layer(1, text(180, 22, title, "ink", 15)) +
      parts
        .map(([label, n, value, tone], i) => {
          const w = (336 * n) / total,
            x = cursor + w / 2;
          cursor += w;
          return layer(
            i === parts.length - 1 ? 3 : 2,
            rect(x - w / 2 + 1, 48, w - 2, 44, tone, 5) +
              text(x, 70, label, tone, 12) +
              text(x, 111, value, "muted", 12),
          );
        })
        .join("")
    );
  }
  function grid(title, first, last, count, tone = "red") {
    return (
      layer(3, text(180, 18, title, "ink", 14)) +
      Array.from(
        { length: 100 },
        (_, i) =>
          `<rect class="${i < count ? "blue" : tone}" fill="currentColor" x="${21 + (i % 20) * 16}" y="${37 + Math.floor(i / 20) * 13}" width="12" height="10" rx="2"/>`,
      ).join("") +
      layer(1, text(91, 122, first, "blue")) +
      layer(2, text(269, 122, last, tone))
    );
  }
  function ring() {
    return (
      `<circle cx="89" cy="73" r="49" fill="none" stroke="currentColor" class="muted" stroke-width="3"/>` +
      path("M89 24A49 49 0 0 1 138 73", "green") +
      [
        [89, 24, "A", "violet"],
        [138, 73, "C", "green"],
        [71, 118, "B", "blue"],
      ]
        .map(([x, y, l, t]) => rect(x - 13, y - 13, 26, 26, t, 13) + text(x, y, l, t))
        .join("") +
      icon(123, 39, "key", "green", 17) +
      arrow(171, 73, 209, "green") +
      layer(1, text(263, 37, "+ Server C", "green", 15)) +
      layer(3, text(277, 74, "Key → C", "green", 15)) +
      layer(2, text(263, 112, "Key ∈ (A, C]", "muted", 12))
    );
  }
  const diagrams = {
    shortOverview: () =>
      tile(58, 74, ["phone", "Browser"]) +
      arrow(112, 60, 126, "blue") +
      arrow(126, 89, 112, "green") +
      tile(180, 74, ["server", "Link API", "blue"]) +
      path("M228 74H238V24H245M238 74H245M238 74V122H245") +
      [
        ["Redis", "green"],
        ["DB", "blue"],
        ["Queue", "violet"],
      ]
        .map(([label, tone], i) => {
          const y = 24 + 49 * i;
          return arrow(245, y, 254, tone) + rect(257, y - 18, 94, 36, tone) + text(304, y, label, tone);
        })
        .join("") +
      text(118, 24, "POST / GET", "blue") +
      text(118, 126, "201 / 302", "green"),
    shortCreate: () =>
      flow(
        ["phone", "POST /links"],
        ["server", "API", "blue"],
        ["database", "DB", "green"],
        "shop.example/menu/pho → s.example/Pho7aQ2",
      ),
    shortScale: () => bars(["POST", 10, "10 RPS"], ["GET", 1000, "1 000 RPS", "green"]),
    shortKey: () =>
      flow(
        ["key", "Pho7aQ2"],
        ["database", "Trùng mã|Conflict", "red"],
        ["refresh", "K4f8N2s", "green"],
        "UNIQUE (code)",
      ),
    shortRead: () => lanes("Browser", "API", ["GET /Pho7aQ2"], ["302 · Location", true, "green"]),
    shortCache: () =>
      flow(["phone", "GET"], ["server", "Redis miss", "amber"], ["database", "DB", "blue"], "TTL ≤ 20 s"),
    shortEvents: () =>
      fork(["server", "API"], ["phone", "302"], ["chart", "Queue", "blue"], "Click → Worker → Report"),
    // Requirements and sizing
    requirements: () =>
      flow(
        ["phone", "Khách|Buyer"],
        ["box", "Tạo đơn|Order", "blue"],
        ["clock", "≤ 300 ms", "green"],
        "95% đơn trong 300 ms|95% of orders in 300 ms",
      ),
    estimate: () =>
      rows(
        ["43 200 × 2", "86 400 đơn|86,400 orders"],
        ["86 400 × 5", "432 000 lượt đọc|432,000 reads", "green"],
      ),
    peak: () => bars(["TB|Mean", 1, "1 RPS"], ["Giờ trưa|Lunch", 8, "8 RPS", "amber"]),
    storage: () =>
      rows(
        ["2 KB × 86 400", "172.8 MB / day"],
        ["30 × 172.8 MB", "5.184 GB", "violet"],
        ["8 × 2 KB / s", "16 KB / s", "green"],
      ),
    concurrency: () =>
      bars(
        ["100 ms", 10, "10 đơn|10 orders"],
        ["200 ms", 20, "20 đơn|20 orders", "violet"],
        ["400 ms", 40, "40 đơn|40 orders", "amber"],
      ),
    durability: () =>
      rows(
        ["API 200", "Sẵn sàng|Available", "green", "check"],
        ["Thu tiền × 2|Charged twice", "Sai số tiền|Wrong total", "red", "alert"],
        ["Restart DB", "Đơn còn lưu|Order retained", "green", "check"],
      ),
    elastic: () =>
      bars(["08:00", 2, "2 servers"], ["12:00", 6, "6 servers", "amber"], ["15:00", 2, "2 servers", "green"]),
    scaling: () =>
      rows(["1 × 2 CPU", "1 × 8 CPU", "violet", "server"], ["1 × 2 CPU", "4 × 2 CPU", "blue", "split"]),
    state: () =>
      rows(
        ["A · Giỏ cục bộ|A · Local cart", "B · ∅", "red", "close"],
        ["A · Shared DB", "B · Giỏ #42|B · Cart #42", "green", "database"],
      ),
    cost: () =>
      rows(
        ["1 server · $", "p95 420 ms", "red"],
        ["2 servers · $$", "p95 280 ms", "green"],
        ["3 servers · $$$", "p95 230 ms", "violet"],
      ),
    // Networking
    dns: () => lanes("App", "DNS", ["api.shop → IP ?"], ["192.0.2.1 · TTL 60 s", true, "green"]),
    transport: () =>
      rows(
        ["TCP", "1 → 2 → 3", "blue", "layers"],
        ["UDP", "1 → 3 · ?", "amber", "alert"],
        ["TLS", "Mã hóa|Encrypted", "green", "lock"],
      ),
    http: () =>
      rows(
        ["HTTP/1.1", "3 GET · 3 TCP", "blue"],
        ["HTTP/2", "3 streams · TCP", "violet"],
        ["HTTP/3", "3 streams · QUIC", "green"],
      ),
    proxy: () =>
      rows(["Client → Proxy", "Internet", "blue", "globe"], ["Internet", "Proxy → API", "violet", "server"]),
    cdn: () =>
      fork(
        ["globe", "CDN"],
        ["image", "HIT · 12 ms", "green"],
        ["server", "MISS · Origin", "amber"],
        "Ảnh gần khách, ít lượt về nguồn|Edge hits save origin requests",
      ),
    lb: () =>
      rows(
        ["L4 · TCP 443", "API A / B", "blue", "split"],
        ["L7 · /menu", "Menu API", "green"],
        ["L7 · /orders", "Order API", "violet"],
      ),
    balance: () => bars(["A · 1×", 2, "2 req"], ["B · 2×", 4, "4 req", "green"]),
    gateway: () =>
      flow(
        ["phone", "App"],
        ["shield", "Gateway", "amber"],
        ["box", "Orders", "green"],
        "Token → hạn mức → quyền xem đơn|Token → quota → order permission",
      ),
    health: () =>
      fork(
        ["split", "LB"],
        ["server", "A · Ready"],
        ["close", "B · 503", "red"],
        "Chỉ gửi đơn tới A|Route orders only to A",
      ),
    region: () =>
      fork(
        ["globe", "DNS"],
        ["server", "VN · 20 ms"],
        ["server", "US · 180 ms", "amber"],
        "Đọc thực đơn ở vùng gần nhất|Serve the menu from the closest region",
      ),
    layers: () =>
      rows(
        ["L3 · IP", "192.0.2.1", "violet", "globe"],
        ["L4 · TCP", "Port 443", "blue", "server"],
        ["L7 · HTTP", "POST /orders", "green", "box"],
      ),
    request: () =>
      lanes(
        "App",
        "Server",
        ["TCP · SYN"],
        ["SYN-ACK", true, "violet"],
        ["ACK → TLS → GET /menu", false, "green"],
      ),
    codes: () =>
      rows(
        ["POST /orders", "201 Created", "green"],
        ["GET /orders/42", "200 OK", "blue"],
        ["GET /orders/99", "404 Not Found", "red"],
      ),
    quic: () =>
      rows(
        ["TCP", "Luồng byte|Byte stream", "blue"],
        ["UDP", "Datagrams", "amber"],
        ["QUIC / UDP", "HTTP/3", "green"],
      ),
    webrtc: () =>
      lanes("Khách|Buyer", "Tài xế|Courier", ["WebRTC · P2P"], ["P2P ✕ → TURN relay", true, "amber"]),
    clientLB: () => rows(["App → LB", "API B", "blue", "split"], ["Client + list", "API B", "green", "next"]),
    rtt: () => bars(["3 × RTT", 240, "240 ms", "amber"], ["Batch", 80, "80 ms", "green"]),
    // API design
    rest: () => lanes("App", "API", ["POST /orders"], ["201 · /orders/42", true, "green"], ["GET /orders/42"]),
    graphql: () => lanes("App", "GraphQL", ["order { id total }"], ["{ id: 42, total: 85 }", true, "green"]),
    grpc: () =>
      flow(
        ["code", "Go"],
        ["box", "Protobuf", "blue"],
        ["server", "Java", "green"],
        "ReserveStock(order_id = 42)",
      ),
    socket: () =>
      lanes(
        "Tài xế|Courier",
        "Server",
        ["GPS · 10.78, 106.69"],
        ["Đổi lộ trình|New route", true, "green"],
        ["GPS · 10.79, 106.70"],
      ),
    sse: () =>
      lanes(
        "App",
        "Server",
        ["GET /events"],
        ["#41 · Đang nấu|#41 · Cooking", true, "green"],
        ["#42 · Đang giao|#42 · On the way", true, "green"],
      ),
    webhook: () =>
      lanes(
        "Bank",
        "Shop",
        ["POST /paid · E7"],
        ["200 OK", true, "green"],
        ["E7 × 2 → 1 lần ghi|E7 × 2 → 1 write", false, "amber"],
      ),
    polling: () =>
      rows(
        ["Polling · 5s", "?   ?   ?   ✓", "amber", "clock"],
        ["Long polling", "? ───── ✓", "green", "clock"],
      ),
    async: () =>
      fork(
        ["server", "Order API"],
        ["box", "Kho · Sync|Stock · Sync", "blue"],
        ["mail", "Mail · Async"],
        "Chờ giữ hàng, gửi email sau|Wait for stock, queue email",
      ),
    cursor: () =>
      flow(
        ["layers", "01–20"],
        ["key", "Cursor", "amber"],
        ["layers", "21–40", "green"],
        "ORDER BY created_at, id",
      ),
    version: () =>
      rows(["v1 · total", "$5", "blue"], ["v2 · total", "$5", "green"], ["v2 · totalCents", "500", "violet"]),
    idempotency: () =>
      lanes(
        "App",
        "API",
        ["POST · Key K1 → #42"],
        ["Phản hồi bị mất|Response lost", true, "red"],
        ["Retry K1 → #42 ✓", false, "green"],
      ),

    // Storage
    sql: () =>
      fork(
        ["server", "Shop"],
        ["database", "SQL · Order", "blue"],
        ["layers", "KV · Cart"],
        "JOIN orders + items  /  GET cart:42",
      ),
    model: () =>
      fork(
        ["database", "Orders"],
        ["phone", "Khách · ID|User · ID", "blue"],
        ["box", "Bếp · Quán|Cook · Store"],
        "customer_id   /   store_id + status",
      ),
    normal: () =>
      rows(["Orders + Items", "SUM = $18", "blue", "layers"], ["Orders.total", "$18", "green", "database"]),
    index: () => bars(["Scan", 1000, "1 000", "amber"], ["Index", 20, "20", "green"]),
    acid: () =>
      fork(
        ["box", "Stock −1"],
        ["check", "COMMIT"],
        ["refresh", "ROLLBACK", "red"],
        "Ghi đơn và trừ kho cùng giao dịch|One transaction for order and stock",
      ),
    isolation: () =>
      rows(
        ["Read Committed", "v1 → v2", "blue"],
        ["Repeatable Read", "v1 → v1", "violet"],
        ["Serializable", "Retry?", "amber"],
      ),
    locking: () =>
      rows(
        ["Version 3 ≠ 4", "Thử lại|Retry", "amber", "refresh"],
        ["FOR UPDATE", "B chờ A|B waits for A", "blue", "lock"],
      ),
    mvcc: () =>
      fork(
        ["database", "MVCC"],
        ["book", "Read · v1", "blue"],
        ["edit", "Write · v2"],
        "Đọc bản cũ khi đang ghi bản mới|Read the snapshot during a write",
      ),
    pool: () =>
      bars(["10 × 20", 200, "200", "red"], ["DB limit", 100, "100", "amber"], ["10 × 10", 100, "100", "green"]),
    objects: () =>
      rows(
        ["Object", "img/42.jpg", "green", "image"],
        ["Block", "DB volume", "blue", "database"],
        ["File", "/reports/", "violet", "layers"],
      ),
    inverted: () =>
      rows(
        ["cà phê|coffee", "#1   #3   #5"],
        ["sữa|iced", "#2   #3   #4"],
        ["Giao hai tập|Intersection", "#3", "green", "check"],
      ),
    // Scaling and caching
    replicate: () =>
      fork(
        ["database", "Primary"],
        ["database", "Replica A", "blue"],
        ["database", "Replica B", "blue"],
        "1 lần ghi → 3 bản dữ liệu|1 write → 3 copies",
      ),
    lag: () =>
      lanes(
        "Primary",
        "Replica",
        ["v2 · Đã trả|v2 · Paid"],
        ["v1 · Chưa trả|v1 · Unpaid", true, "amber"],
        ["v2 → v2 ✓", false, "green"],
      ),
    shard: () =>
      fork(
        ["split", "Orders"],
        ["database", "A · 01–50", "blue"],
        ["database", "B · 51–99", "green"],
        "store_id → shard",
      ),
    shardkey: () =>
      rows(
        ["customer_id 17", "Shard A", "blue", "key"],
        ["customer_id 28", "Shard B", "violet", "key"],
        ["Store report", "A + B", "green", "layers"],
      ),
    hash: ring,
    hot: () =>
      bars(["Store A", 90, "90 RPS", "red"], ["A · 1", 45, "45 RPS", "blue"], ["A · 2", 45, "45 RPS", "green"]),
    localcache: () =>
      rows(
        ["API A", "Local A", "blue"],
        ["API B", "Local B", "violet"],
        ["API A + B", "Shared cache", "green", "database"],
      ),
    cache: () =>
      rows(
        ["Cache-aside", "Miss → DB", "blue"],
        ["Write-through", "DB → OK", "green"],
        ["Write-behind", "OK → DB", "amber"],
      ),
    ttl: () =>
      timeline(
        "TTL · 60 s",
        ["Cache", 10, "10 s", "green"],
        ["Đã loại khỏi cache|Evicted early", 50, "50 s", "amber"],
      ),
    invalidate: () =>
      flow(
        ["database", "DB · v2"],
        ["close", "Cache v1", "red"],
        ["refresh", "Cache v2", "green"],
        "Đổi giá → xóa → nạp lại|Update → invalidate → refill",
      ),
    stampede: () =>
      flow(
        ["phone", "100 GET"],
        ["layers", "1 key", "amber"],
        ["database", "1 read", "green"],
        "100 lượt trượt cache → 1 lần nạp|100 misses → 1 shared refill",
      ),
    // Redis
    redisIntro: () =>
      lanes("API", "Redis", ["GET price:42"], ["HIT · 45 000 đ|HIT · 45,000 VND", true, "green"]),
    redisMiss: () =>
      flow(
        ["layers", "MISS", "amber"],
        ["database", "DB · 45k", "blue"],
        ["check", "SET EX 60", "green"],
        "GET price:42 → 45 000",
      ),
    redisTypes: () =>
      rows(
        ["Hash · cart:7", "42 → 2", "violet", "box"],
        ["List · views", "42, 42, 7", "blue", "layers"],
        ["Set · likes", "42, 7", "green", "check"],
      ),
    redisCommands: () =>
      flow(
        ["layers", "8"],
        ["pulse", "INCR → 9", "blue"],
        ["pulse", "INCR → 10", "green"],
        "2 lượt xem · 2 lần tăng|2 views · 2 increments",
      ),
    redisPipeline: () => bars(["10 × RTT", 20, "20 ms", "amber"], ["Pipeline", 2, "~2 ms", "green"]),
    redisPersistence: () =>
      rows(
        ["RDB · 12:00", "Snapshot", "blue", "image"],
        ["AOF · 12:01", "SET cart:7", "violet", "edit"],
        ["AOF · 12:02", "DEL cart:7", "violet", "edit"],
      ),
    redisHA: () =>
      lanes(
        "Primary",
        "Replica",
        ["v2 · Ghi thành công|v2 · Write accepted"],
        ["✕ Primary offline", false, "red"],
        ["Failover · v1", true, "amber"],
      ),
    redisCluster: () =>
      fork(
        ["split", "16 384 slots"],
        ["server", "0 – 8191", "blue"],
        ["server", "8192 – 16383", "violet"],
        "2 primary · 8 192 slot / node|2 primaries · 8,192 slots each",
      ),
    redisTags: () =>
      rows(
        ["cart:{7}:sum", "Slot X", "blue", "key"],
        ["cart:{7}:off", "Slot X", "blue", "key"],
        ["MGET", "90k, 5k", "green", "check"],
      ),
    redisTTL: () =>
      timeline(
        "price:42 · EX 60",
        ["SET", 10, "0 s", "blue"],
        ["HIT", 40, "30 s", "green"],
        ["DEL", 10, "< 60 s", "amber"],
      ),
    redisLock: () =>
      lanes(
        "Worker",
        "Redis",
        ["A · SET NX PX 5000"],
        ["OK · A", true, "green"],
        ["B · SET NX → nil", false, "red"],
      ),
    redisTop: () => bars(["Phở|Pho", 11, "8 + 3 = 11", "green"], ["Cơm|Rice", 9, "9", "blue"]),
    redisLimit: () =>
      rows(
        ["12:00:59", "✓   ✓   ✓", "blue", "clock"],
        ["12:01:00", "✓   ✓   ✓", "blue", "clock"],
        ["2 s", "6 requests", "amber", "alert"],
      ),
    redisGeo: () =>
      `<circle cx="89" cy="72" r="61" class="blue" fill="currentColor" fill-opacity=".06" stroke="currentColor" stroke-dasharray="4 3"/>` +
      icon(89, 72, "box", "violet", 24) +
      icon(59, 45, "phone", "green", 20) +
      text(85, 45, "D7", "green", 12) +
      icon(165, 107, "phone", "red", 20) +
      text(187, 107, "D8", "red", 12) +
      text(89, 112, "2 km", "blue", 12) +
      layer(1, text(268, 37, "GEOSEARCH", "ink", 14)) +
      layer(2, text(268, 70, "D7 · 1.3 km ✓", "green")) +
      layer(3, text(268, 99, "D8 · 2.7 km ✕", "red")),
    redisStream: () =>
      flow(["box", "1-0"], ["check", "2-0", "blue"], ["layers", "Paid", "green"], "XRANGE · created → paid"),
    redisGroup: () =>
      flow(["mail", "Read"], ["clock", "Pending", "amber"], ["check", "XACK", "green"], "PEL · 0 → 1 → 0"),
    redisSub: () =>
      lanes(
        "API",
        "Bếp|Kitchen",
        ["PUBLISH · #42"],
        ["✕ Offline", true, "red"],
        ["Reconnect · ∅", false, "amber"],
      ),
    redisReplay: () =>
      lanes(
        "Stream",
        "Bếp|Kitchen",
        ["2-0 · #42"],
        ["XREAD · 1-0", true, "blue"],
        ["2-0 → #42 ✓", false, "green"],
      ),
    redisHot: () =>
      bars(
        ["GET", 9000, "9 000 / s", "blue"],
        ["Local", 8100, "8 100 / s", "green"],
        ["Redis", 900, "900 / s", "amber"],
      ),
    redisHotMiss: () =>
      bars(
        ["GET", 9000, "9 000 / s", "blue"],
        ["Local", 0, "0 / s", "green"],
        ["Redis", 9000, "9 000 / s", "red"],
      ),
    redisWatch: () =>
      rows(
        ["A · WATCH", "qty = 2", "blue", "book"],
        ["B · SET", "qty = 5", "amber", "edit"],
        ["A · EXEC", "nil · Retry", "red", "refresh"],
      ),
    redisBloom: () =>
      fork(
        ["layers", "BF.EXISTS"],
        ["close", "0 · Miss", "red"],
        ["database", "1 · Check DB", "blue"],
        "Có thể có → kiểm tra lại|Possible match → verify",
      ),
    redisChoice: () =>
      rows(
        ["Top 10", "Redis", "green", "chart"],
        ["Tồn kho|Inventory", "SQL", "violet", "database"],
        ["Event log", "Kafka", "blue", "layers"],
      ),
    // Distributed systems
    partition: () =>
      lanes("Shop", "Bank", ["Charge #42"], ["✕ Timeout", true, "red"], ["GET /payments/42", false, "amber"]),
    cap: () =>
      fork(
        ["split", "A ✕ B", "red"],
        ["lock", "Kho · Dừng|Stock · Stop", "amber"],
        ["book", "Menu · v1", "blue"],
        "Mất kết nối giữa hai vùng|Two regions lose contact",
      ),
    consistency: () =>
      rows(["Strong · v2", "v2", "green", "check"], ["Eventual · v2", "v1 → v2", "amber", "clock"]),
    leaders: () =>
      rows(
        ["Single leader", "A → B, C", "blue"],
        ["Multi-leader", "A ↔ B", "violet"],
        ["Leaderless", "A + B + C", "green"],
      ),
    quorum: () =>
      rows(
        ["W = 2", "A   B   ·", "violet", "edit"],
        ["R = 2", "·   B   C", "blue", "book"],
        ["W ∩ R", "B", "green", "check"],
      ),
    consensus: () =>
      fork(
        ["key", "Kho #7|Store #7"],
        ["check", "2 / 3 · A", "green"],
        ["close", "1 / 3 · B", "red"],
        "Cần 2 phiếu để quyết định|Two votes required",
      ),
    election: () => bars(["A B C", 3, "3 / 5 ✓", "green"], ["D E", 2, "2 / 5 ✕", "red"]),
    lease: () => rows(["Lease #8", "Write ✓", "green", "key"], ["Lease #7", "Stale ✕", "red", "lock"]),
    skew: () =>
      rows(
        ["12:01 · v3", "Đã giao|Delivered", "green"],
        ["12:02 · v2", "Tin cũ|Stale", "red"],
        ["v3 > v2", "Giữ v3|Keep v3", "green", "check"],
      ),
    uuid: () =>
      flow(
        ["clock", "Time"],
        ["server", "Worker", "blue"],
        ["layers", "Counter", "green"],
        "1718000000  ·  03  ·  0007",
      ),
    raft: () =>
      fork(
        ["server", "Leader A"],
        ["check", "B · Log 7", "green"],
        ["clock", "C · Log 6", "amber"],
        "Log 7 · 2 / 3 → Commit",
      ),
    paxos: () =>
      lanes(
        "Proposer",
        "Quorum",
        ["Prepare #9"],
        ["Promise · #7 = A", true, "violet"],
        ["Accept #9 = A", false, "green"],
      ),
    lamport: () =>
      flow(
        ["mail", "Send · 7"],
        ["clock", "Local · 4", "blue"],
        ["check", "Recv · 8", "green"],
        "max(4, 7) + 1 = 8",
      ),
    // Messaging
    queue: () =>
      flow(
        ["mail", "Producer"],
        ["layers", "3 · 2 · 1", "amber"],
        ["server", "Worker", "green"],
        "FIFO · 1 → 2 → 3",
      ),
    pubsub: () =>
      fork(
        ["mail", "Paid #42"],
        ["box", "Bếp|Kitchen", "blue"],
        ["chart", "Tích điểm|Loyalty"],
        "1 sự kiện → 2 bên nhận|1 event → 2 subscriptions",
      ),
    stream: () =>
      rows(
        ["Event log", "E1 E2 E3 E4", "violet"],
        ["Kitchen", "E4", "green"],
        ["Analytics", "E2 → E3", "amber"],
      ),
    broker: () =>
      flow(
        ["box", "Order"],
        ["layers", "Broker", "blue"],
        ["mail", "Email", "green"],
        "Broker ACK ≠ Consumer ACK",
      ),
    groups: () =>
      fork(
        ["layers", "P0 … P3"],
        ["server", "W1–4 · Run"],
        ["clock", "W5–6 · Idle", "amber"],
        "4 partitions · 6 consumers",
      ),
    ordering: () =>
      flow(
        ["box", "#42 · v1"],
        ["layers", "P2", "blue"],
        ["close", "#42 · v2", "amber"],
        "Tạo đơn → Hủy đơn|Created → Cancelled",
      ),
    delivery: () =>
      rows(
        ["At most once", "0 / 1", "amber"],
        ["At least once", "1 / 2 / …", "blue"],
        ["Exactly once", "1", "green"],
      ),
    consumer: () =>
      rows(["E7 · +20", "20 pts", "green", "check"], ["E7 · Retry", "20 pts", "amber", "refresh"]),
    dlq: () =>
      flow(
        ["mail", "Job #7"],
        ["refresh", "Retry ×3", "amber"],
        ["alert", "DLQ", "red"],
        "Kiểm tra → sửa → gửi lại|Inspect → repair → replay",
      ),
    lagQueue: () =>
      bars(["In", 120, "120 / s", "amber"], ["Out", 100, "100 / s", "blue"], ["Lag +", 20, "20 / s", "red"]),
    replay: () =>
      flow(
        ["layers", "v1 + v2"],
        ["refresh", "Replay", "blue"],
        ["chart", "Report", "green"],
        "Chỉ dựng lại báo cáo|Rebuild reports only",
      ),

    // Architecture
    monolith: () =>
      rect(5, 9, 350, 100, "violet", 13) +
      flow(
        ["phone", "Shop"],
        ["box", "Orders", "blue"],
        ["database", "Stock", "green"],
        "1 ứng dụng · 1 lần triển khai|One application · one deployment",
      ),
    modular: () =>
      rect(6, 5, 348, 103, "violet", 13) +
      flow(
        ["box", "Orders"],
        ["code", "reserve()", "blue"],
        ["layers", "Inventory", "green"],
        "1 app · 2 modules",
      ),
    micro: () =>
      fork(
        ["server", "API"],
        ["box", "Order v3", "blue"],
        ["image", "Photo v7"],
        "Triển khai độc lập|Independent releases",
      ),
    events: () =>
      fork(["mail", "Done #42"], ["chart", "Analytics", "blue"], ["box", "Loyalty"], "OrderCompleted"),
    ownership: () =>
      flow(
        ["box", "Order"],
        ["key", "Hold #7", "amber"],
        ["database", "Stock", "green"],
        "Chỉ kho được sửa tồn|Only inventory updates stock",
      ),
    distributed: () =>
      fork(
        ["box", "Order"],
        ["check", "Paid", "green"],
        ["close", "Stock = 0", "red"],
        "Đã trả tiền → cần hoàn tiền|Charged → refund needed",
      ),
    saga: () =>
      flow(
        ["lock", "Giữ hàng|Reserve"],
        ["close", "Từ chối|Declined", "red"],
        ["refresh", "Trả kho|Release", "green"],
        "Thanh toán lỗi → bù bước giữ hàng|Payment failed → undo reservation",
      ),
    outbox: () =>
      rect(5, 10, 231, 95, "blue", 12) +
      flow(
        ["database", "Order"],
        ["mail", "Outbox", "blue"],
        ["server", "Broker", "green"],
        "Order + Event · 1 transaction",
      ),
    cdc: () =>
      flow(
        ["database", "Menu DB"],
        ["layers", "CDC log", "blue"],
        ["search", "Index", "green"],
        "v3 → v3 → v3",
      ),
    orchestration: () =>
      rows(
        ["Coordinator", "Stock → Pay", "violet", "split"],
        ["OrderCreated", "StockHeld", "blue", "mail"],
        ["StockHeld", "Payment", "blue", "mail"],
      ),
    cqrs: () =>
      fork(
        ["server", "API"],
        ["edit", "Write DB", "violet"],
        ["book", "Read view", "blue"],
        "Ghi đơn · Đọc danh sách bếp|Place order · Read kitchen view",
      ),
    sourcing: () =>
      flow(
        ["box", "Tạo|Create"],
        ["edit", "Thêm $8|Add $8", "blue"],
        ["close", "Hủy|Cancel", "red"],
        "Replay · $0 → $8 → $0",
      ),
    commit: () =>
      lanes(
        "Coord.",
        "DB A + B",
        ["1 · Prepare"],
        ["A ✓   B ✓", true, "green"],
        ["2 · Commit", false, "violet"],
      ),
    // Temporal
    temporal: () =>
      flow(
        ["check", "Paid #42", "green"],
        ["database", "History", "blue"],
        ["box", "Giao hàng|Ship", "green"],
        "Replay · 1 lần gọi ngân hàng|Replay · 1 bank call",
      ),
    temporalUnreported: () =>
      flow(
        ["check", "Paid #42", "green"],
        ["close", "Mất kết quả|No receipt", "red"],
        ["refresh", "pay-42", "amber"],
        "pay-42 · 2 lần gọi, 1 lần thu|pay-42 · 2 calls, 1 charge",
      ),
    workflowActivity: () =>
      fork(
        ["code", "Workflow"],
        ["box", "Giữ hàng|Reserve", "blue"],
        ["key", "Thu tiền|Charge", "violet"],
        "Workflow → Activities",
      ),
    workflowReplay: () =>
      rows(
        ["Giữ hàng|Reserve", "History ✓", "blue", "database"],
        ["Thanh toán|Payment", "History ✓", "blue", "database"],
        ["Giao hàng|Delivery", "Activity mới|New Activity", "green", "next"],
      ),
    workflowDeterminism: () =>
      rows(
        ["15:58 · Start", "Hôm nay|Today", "green", "clock"],
        ["16:03 · OS", "Ngày mai|Tomorrow", "red", "close"],
        ["15:58 · Replay", "Hôm nay|Today", "green", "check"],
      ),
    activityRetry: () =>
      lanes(
        "Worker",
        "Bank",
        ["pay-42 → Thu tiền|pay-42 → Charge"],
        ["✕ Mất phản hồi|✕ Lost response", true, "red"],
        ["pay-42 → Biên nhận cũ|pay-42 → Same receipt", false, "green"],
      ),
    workflowTimer: () =>
      flow(
        ["lock", "12:00", "blue"],
        ["clock", "15 min", "amber"],
        ["pulse", "12:15", "green"],
        "TimerStarted → TimerFired",
      ),
    workflowSignal: () =>
      flow(
        ["mail", "Webhook"],
        ["layers", "Signal", "blue"],
        ["box", "order-42", "green"],
        "delivered → Mời đánh giá|delivered → Request review",
      ),
    workflowQueue: () =>
      rows(
        ["orders", "Workflow Task", "violet", "code"],
        ["payments", "Activity Task", "blue", "key"],
        ["email", "Activity Task", "green", "mail"],
      ),
    temporalServices: () =>
      fork(
        ["globe", "Frontend"],
        ["database", "History", "violet"],
        ["split", "Matching", "blue"],
        "Client + Workers ↔ Frontend",
      ),
    temporalStorage: () =>
      rect(4, 12, 230, 92, "blue", 12) +
      flow(
        ["database", "State"],
        ["layers", "Transfer", "blue"],
        ["split", "Matching", "green"],
        "State + Transfer · 1 transaction",
      ),
    temporalSticky: () =>
      rows(
        ["Worker A", "Cache ✓", "green", "layers"],
        ["A offline", "Task Queue", "amber", "refresh"],
        ["Worker B", "Replay", "blue", "database"],
      ),
    temporalScale: () =>
      rows(
        ["History", "Shards", "violet", "database"],
        ["Matching", "Partitions", "blue", "split"],
        ["Email queue", "+ Workers", "green", "server"],
      ),
    temporalChoice: () =>
      rows(
        ["Gửi 1 email|One email", "Queue", "blue", "mail"],
        ["Đơn nhiều bước|Order process", "Temporal", "green", "layers"],
        ["Clickstream", "Stream", "violet", "chart"],
      ),
    // Resilience
    timeout: () =>
      timeline(
        "2 000 ms",
        ["API", 700, "700", "blue"],
        ["…", 200, "200", "amber"],
        ["Retry", 700, "700", "blue"],
        ["Local", 400, "400", "green"],
      ),
    jitter: () =>
      bars(
        ["Retry 1", 100, "0–100 ms"],
        ["Retry 2", 200, "0–200 ms", "violet"],
        ["Retry 3", 400, "0–400 ms", "amber"],
      ),
    breaker: () =>
      flow(
        ["check", "Closed", "green"],
        ["close", "Open", "red"],
        ["pulse", "Half-open", "amber"],
        "Lỗi → ngắt → thử lại có giới hạn|Failures → block → probe",
      ),
    rate: () =>
      flow(["clock", "+2 / s"], ["layers", "10 tokens", "blue"], ["alert", "429", "red"], "0 token → HTTP 429"),
    bulkhead: () => bars(["Report", 10, "10 / 10", "red"], ["Order", 6, "6 / 10", "green"]),
    shed: () =>
      fork(
        ["server", "CPU 99%"],
        ["check", "Checkout", "green"],
        ["close", "Export", "red"],
        "Giữ tài nguyên cho thanh toán|Prioritize checkout",
      ),
    pressure: () =>
      lanes(
        "Queue",
        "Worker",
        ["Job #42"],
        ["Dừng · 0 chỗ|Pause · Full", true, "red"],
        ["Nhận tiếp · 1 chỗ|Resume · 1 slot", true, "green"],
      ),
    degrade: () =>
      fork(
        ["phone", "Shop"],
        ["check", "Orders", "green"],
        ["close", "Gợi ý|For you", "amber"],
        "Vẫn đặt được hàng|Checkout stays available",
      ),
    isolate: () =>
      rows(
        ["Store A · v2", "Lỗi|Error", "red", "alert"],
        ["Store B · v1", "OK", "green", "check"],
        ["Store C · v1", "OK", "green", "check"],
      ),
    failover: () =>
      flow(
        ["close", "A · Down", "red"],
        ["lock", "Fence A", "amber"],
        ["database", "B · Active", "green"],
        "A → B",
      ),
    cascade: () =>
      flow(
        ["phone", "3×"],
        ["server", "3 × 3", "amber"],
        ["database", "3 × 3 × 3", "red"],
        "1 đơn → tối đa 27 lần gọi|1 order → up to 27 calls",
      ),
    // Security
    session: () => lanes("App", "Server", ["Login"], ["Session · #17", true, "green"], ["GET /orders · #17"]),
    roles: () =>
      fork(
        ["key", "Bếp|Kitchen"],
        ["check", "Cook", "green"],
        ["lock", "Refund", "red"],
        "RBAC · quyền theo vai trò|RBAC · permissions by role",
      ),
    authz: () => rows(["User A · #42", "Owner A ✓", "green", "key"], ["User B · #42", "403", "red", "lock"]),
    secrets: () =>
      flow(
        ["key", "Key B"],
        ["check", "Test B", "green"],
        ["lock", "Revoke A", "red"],
        "Kho secret → dịch vụ thanh toán|Secret store → payment service",
      ),
    // Deployment
    ci: () =>
      flow(
        ["code", "Commit"],
        ["check", "Test", "green"],
        ["box", "Build v3", "blue"],
        "Kiểm tra ngưỡng miễn phí giao hàng|Test free shipping threshold",
      ),
    container: () =>
      fork(
        ["box", "Image v3"],
        ["server", "Test · v3", "blue"],
        ["server", "Prod · v3", "green"],
        "1 image · 2 môi trường|1 image · 2 environments",
      ),
    cd: () =>
      rows(
        ["Delivery", "Duyệt → Prod|Review → Prod", "amber", "check"],
        ["Deployment", "Auto → Prod", "green", "refresh"],
      ),
    canary: () =>
      bars(["1 · v2", 5, "5%", "amber"], ["2 · v2", 25, "25%", "blue"], ["3 · v2", 100, "100%", "green"]),
    rollback: () =>
      flow(
        ["server", "Prod v1"],
        ["alert", "v2 · Bug", "red"],
        ["refresh", "v1", "green"],
        "Rollback · kiểm tra đơn lỗi|Rollback · reconcile affected orders",
      ),
    // Operations
    metrics: () => bars(["v1", 1, "1% error", "green"], ["v2", 6, "6% error", "red"]),
    trace: () =>
      timeline(
        "Trace · #42",
        ["API", 120, "120 ms", "violet"],
        ["Kho|Stock", 800, "800 ms", "amber"],
        ["DB", 160, "160 ms", "blue"],
      ),
    p95: () => grid("p95 = 2 s", "94 × 100 ms", "6 × 2 s", 94),
    backup: () =>
      flow(
        ["database", "Snapshot"],
        ["refresh", "Restore", "blue"],
        ["check", "Verify", "green"],
        "Số đơn ✓  ·  Tổng tiền ✓|Order count ✓  ·  Totals ✓",
      ),
    recovery: () =>
      timeline("12:00 · Sự cố|12:00 · Outage", ["RPO", 5, "5 min", "amber"], ["RTO", 30, "30 min", "blue"]),
    unitcost: () =>
      rows(
        ["2 000 000 đ", "10 000 đơn|10,000 orders", "blue", "box"],
        ["Chi phí / đơn|Cost per order", "200 đ", "green", "chart"],
      ),
  };
  const drawing = diagrams[key]();
  return {
    labels: labels.join(" · "),
    svg: `<svg viewBox="0 0 360 146" class="concept-art" aria-hidden="true">${drawing}</svg>`,
  };
}
