"use strict";

// Answer positions stay stable across language changes and retries.
const designChecks = {
  requirements: {
    prompt: [
      "“95% đơn được xác nhận trong 300 ms” thuộc loại nào?",
      "What kind of requirement is “95% confirmed in 300 ms”?",
    ],
    choices: [
      ["Phi chức năng", "Non-functional"],
      ["Chức năng", "Functional"],
    ],
    correct: 0,
  },
  estimate: {
    prompt: [
      "86.400 đơn, mỗi đơn được xem 5 lần. Có bao nhiêu lượt đọc?",
      "86,400 orders get five views each. How many reads?",
    ],
    choices: [
      ["86 400", "86 400"],
      ["432 000", "432 000"],
    ],
    correct: 1,
  },
  peak: {
    prompt: [
      "Trung bình 1 RPS, giờ trưa gấp 8 lần. Mức tải trưa là bao nhiêu?",
      "Lunch traffic is 8× a 1 RPS average. What is the lunch rate?",
    ],
    choices: [
      ["1 RPS", "1 RPS"],
      ["8 RPS", "8 RPS"],
    ],
    correct: 1,
  },
  storage: {
    prompt: [
      "Mỗi giây trả 8 phản hồi, mỗi phản hồi 2 KB. Băng thông tối thiểu cho dữ liệu là bao nhiêu?",
      "Eight responses per second at 2 KB each. What is the payload rate?",
    ],
    choices: [
      ["16 KB/s", "16 KB/s"],
      ["8 KB/s", "8 KB/s"],
    ],
    correct: 0,
  },
  concurrency: {
    prompt: [
      "Ở tốc độ ổn định 100 đơn mỗi giây, mỗi đơn mất 400 ms. Trung bình có bao nhiêu đơn đang xử lý?",
      "At a steady 100 orders per second and 400 ms each, how many are in flight on average?",
    ],
    choices: [
      ["40", "40"],
      ["400", "400"],
    ],
    correct: 0,
  },
  durability: {
    prompt: [
      "Đơn vẫn còn sau khi khởi động lại DB. Đây là đặc tính nào?",
      "An order survives a database restart. Which property is this?",
    ],
    choices: [
      ["Độ trễ", "Latency"],
      ["Độ bền", "Durability"],
    ],
    correct: 1,
  },
  elastic: {
    prompt: [
      "Sau giờ trưa, tải giảm về ban đầu. Làm gì để tiết kiệm chi phí máy chủ?",
      "Traffic returns to normal after lunch. How can you lower server costs?",
    ],
    choices: [
      ["Thêm máy", "Add servers"],
      ["Giảm số máy", "Scale in"],
    ],
    correct: 1,
  },
  scaling: {
    prompt: [
      "Thay một máy 2 CPU bằng bốn máy 2 CPU là kiểu mở rộng nào?",
      "What kind of scaling replaces one 2-CPU machine with four 2-CPU machines?",
    ],
    choices: [
      ["Chiều dọc", "Vertical"],
      ["Chiều ngang", "Horizontal"],
    ],
    correct: 1,
  },
  state: {
    prompt: [
      "Máy B cần đọc giỏ hàng do A tạo ngay cả khi A hỏng. Lưu giỏ ở đâu?",
      "B needs the cart created by A even if A fails. Where should it live?",
    ],
    choices: [
      ["Kho chung", "Shared store"],
      ["RAM riêng của A", "A’s local RAM"],
    ],
    correct: 0,
  },
  cost: {
    prompt: [
      "Mục tiêu p95 ≤ 300 ms. Một máy mất 420 ms, hai máy mất 280 ms. Cấu hình nhỏ nhất đạt mục tiêu?",
      "Target p95 ≤ 300 ms. One server takes 420 ms, two take 280 ms. Smallest passing setup?",
    ],
    choices: [
      ["2", "2"],
      ["1", "1"],
    ],
    correct: 0,
  },
  dns: {
    prompt: [
      "Ứng dụng biết tên miền. Cần tra thông tin nào để kết nối tới máy chủ?",
      "The app knows a domain. What does an address lookup return?",
    ],
    choices: [
      ["Mã đơn", "Order ID"],
      ["Địa chỉ IP", "IP address"],
    ],
    correct: 1,
  },
  transport: {
    prompt: [
      "Cần mã hóa dữ liệu ứng dụng trên kết nối TCP. Thêm lớp nào?",
      "Which layer encrypts application data over TCP?",
    ],
    choices: [
      ["UDP", "UDP"],
      ["TLS", "TLS"],
    ],
    correct: 1,
  },
  http: {
    prompt: ["HTTP/3 chạy trên giao thức truyền tải nào?", "Which transport carries HTTP/3?"],
    choices: [
      ["TCP", "TCP"],
      ["QUIC", "QUIC"],
    ],
    correct: 1,
  },
  proxy: {
    prompt: [
      "Proxy nhận yêu cầu Internet thay cho cụm API là loại nào?",
      "Which proxy faces the internet on behalf of API servers?",
    ],
    choices: [
      ["Reverse proxy", "Reverse proxy"],
      ["Forward proxy", "Forward proxy"],
    ],
    correct: 0,
  },
  cdn: {
    prompt: [
      "Nếu CDN có bản sao hợp lệ và được phép dùng ngay, có cần lấy ảnh lại từ máy chủ gốc?",
      "Does a fresh, reusable CDN hit need to fetch the image from origin again?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  lb: {
    prompt: [
      "Muốn chuyển yêu cầu theo đường dẫn /orders, cần đọc lớp nào?",
      "Which layer supports routing by the /orders path?",
    ],
    choices: [
      ["L4", "L4"],
      ["L7", "L7"],
    ],
    correct: 1,
  },
  balance: {
    prompt: [
      "Chia 6 yêu cầu theo trọng số A:B = 1:2. B nhận bao nhiêu?",
      "Split six requests with weights A:B = 1:2. How many go to B?",
    ],
    choices: [
      ["3", "3"],
      ["4", "4"],
    ],
    correct: 1,
  },
  gateway: {
    prompt: [
      "Nhiều API cùng kiểm tra hạn mức đầu vào. Đặt bước kiểm tra chung ở đâu?",
      "Where can several APIs enforce a shared incoming quota?",
    ],
    choices: [
      ["API gateway", "API gateway"],
      ["DNS", "DNS"],
    ],
    correct: 0,
  },
  health: {
    prompt: [
      "A sẵn sàng, B liên tục báo 503 khi kiểm tra. Gửi đơn mới tới đâu?",
      "A is ready, B keeps failing readiness with 503. Where should new orders go?",
    ],
    choices: [
      ["A", "A"],
      ["B", "B"],
    ],
    correct: 0,
  },
  region: {
    prompt: [
      "Cùng dữ liệu và tải, chọn vùng nào để giảm độ trễ mạng?",
      "With equal data and load, which region minimizes network delay?",
    ],
    choices: [
      ["20 ms", "20 ms"],
      ["180 ms", "180 ms"],
    ],
    correct: 0,
  },
  layers: {
    prompt: ["Thông tin cổng TCP 443 thuộc lớp nào?", "Which layer holds TCP port 443?"],
    choices: [
      ["L3", "L3"],
      ["L4", "L4"],
    ],
    correct: 1,
  },
  request: {
    prompt: [
      "Trong bắt tay TCP, máy chủ phản hồi SYN bằng gì?",
      "In a TCP handshake, how does the server respond to SYN?",
    ],
    choices: [
      ["GET", "GET"],
      ["SYN-ACK", "SYN-ACK"],
    ],
    correct: 1,
  },
  codes: {
    prompt: [
      "Mã HTTP nào báo tài nguyên vừa được tạo thành công?",
      "Which HTTP status explicitly indicates a newly created resource?",
    ],
    choices: [
      ["201", "201"],
      ["404", "404"],
    ],
    correct: 0,
  },
  quic: {
    prompt: ["QUIC đóng gói dữ liệu trong loại gói nào?", "What carries QUIC packets?"],
    choices: [
      ["UDP", "UDP"],
      ["TCP", "TCP"],
    ],
    correct: 0,
  },
  webrtc: {
    prompt: [
      "Khi kết nối trực tiếp WebRTC thất bại, thành phần nào chuyển tiếp dữ liệu?",
      "What relays WebRTC traffic if a direct connection fails?",
    ],
    choices: [
      ["TURN", "TURN"],
      ["DNS", "DNS"],
    ],
    correct: 0,
  },
  clientLB: {
    prompt: [
      "Trong cân bằng tải phía client, ai chọn máy chủ từ danh sách?",
      "In client-side balancing, who selects a server from the list?",
    ],
    choices: [
      ["Máy chủ DB", "Database"],
      ["Client", "Client"],
    ],
    correct: 1,
  },
  rtt: {
    prompt: [
      "Ba lượt nối tiếp, mỗi lượt 80 ms. Gộp thành một lượt tiết kiệm bao lâu nếu bỏ qua xử lý?",
      "Batch three sequential 80 ms trips into one. How much travel time is saved?",
    ],
    choices: [
      ["80 ms", "80 ms"],
      ["160 ms", "160 ms"],
    ],
    correct: 1,
  },
  rest: {
    prompt: [
      "Đọc đơn #42 mà không thay đổi dữ liệu. Dùng phương thức nào?",
      "Which method fetches order #42 without changing it?",
    ],
    choices: [
      ["GET", "GET"],
      ["POST", "POST"],
    ],
    correct: 0,
  },
  graphql: {
    prompt: [
      "Ứng dụng chỉ cần id và total. Ai chỉ định hai trường trong truy vấn GraphQL?",
      "Who selects id and total in a GraphQL query?",
    ],
    choices: [
      ["Client", "Client"],
      ["DNS", "DNS"],
    ],
    correct: 0,
  },
  grpc: {
    prompt: [
      "Dịch vụ Go và Java dùng gRPC. Đâu là nơi khai báo cấu trúc thông điệp dùng chung?",
      "Where do Go and Java gRPC services define their shared message schema?",
    ],
    choices: [
      [".proto", ".proto"],
      [".css", ".css"],
    ],
    correct: 0,
  },
  socket: {
    prompt: [
      "Tài xế gửi GPS và nhận lộ trình trên cùng kết nối hai chiều. Chọn gì?",
      "A driver sends GPS and receives routes on one bidirectional connection. Choose a protocol.",
    ],
    choices: [
      ["SSE", "SSE"],
      ["WebSocket", "WebSocket"],
    ],
    correct: 1,
  },
  sse: {
    prompt: ["SSE truyền sự kiện theo hướng nào?", "Which way do SSE events travel?"],
    choices: [
      ["App → máy chủ", "App → server"],
      ["Máy chủ → app", "Server → app"],
    ],
    correct: 1,
  },
  webhook: {
    prompt: [
      "Ngân hàng gửi lại cùng sự kiện E7. Tổng cộng nên ghi nhận thanh toán mấy lần?",
      "The bank delivers event E7 twice. How many payments should be recorded in total?",
    ],
    choices: [
      ["1", "1"],
      ["2", "2"],
    ],
    correct: 0,
  },
  polling: {
    prompt: [
      "Muốn giữ yêu cầu mở tới khi có thay đổi hoặc hết giờ. Chọn gì?",
      "Which approach keeps a request open until an update or timeout?",
    ],
    choices: [
      ["Long polling", "Long polling"],
      ["Polling mỗi 5 giây", "Poll every 5 s"],
    ],
    correct: 0,
  },
  async: {
    prompt: [
      "Trước khi xác nhận còn hàng, bước nào cần có kết quả ngay?",
      "Before confirming availability, which result is needed immediately?",
    ],
    choices: [
      ["Gửi thư", "Send email"],
      ["Kiểm tra kho", "Stock check"],
    ],
    correct: 1,
  },
  cursor: {
    prompt: [
      "Nhiều đơn cùng thời điểm. Thêm trường nào để thứ tự phân trang ổn định?",
      "Several orders share a timestamp. What makes the cursor order deterministic?",
    ],
    choices: [
      ["Cùng thời điểm", "Same timestamp"],
      ["ID duy nhất", "Unique ID"],
    ],
    correct: 1,
  },
  version: {
    prompt: [
      "Client cũ hiểu total là đô la. Đổi sang cent thế nào để tránh hiểu sai?",
      "Old clients interpret total as dollars. How do you introduce cents safely?",
    ],
    choices: [
      ["Đổi nghĩa total", "Redefine total"],
      ["Thêm totalCents", "Add totalCents"],
    ],
    correct: 1,
  },
  idempotency: {
    prompt: [
      "Phản hồi tạo đơn bị mất. Thử lại cùng thao tác với khóa nào?",
      "The create response was lost. Which key should the same operation retry with?",
    ],
    choices: [
      ["Khóa cũ", "Same key"],
      ["Khóa mới", "New key"],
    ],
    correct: 0,
  },
  sql: {
    prompt: [
      "Cần nối đơn với các dòng sản phẩm bằng JOIN. Kho nào hỗ trợ trực tiếp?",
      "Which store directly supports joining orders with line items?",
    ],
    choices: [
      ["SQL", "SQL"],
      ["Key-value thuần", "Plain key-value"],
    ],
    correct: 0,
  },
  model: {
    prompt: [
      "Bếp lọc đơn theo cửa hàng và trạng thái. Khóa tra cứu nào phù hợp?",
      "The kitchen filters by store and status. Which lookup fits?",
    ],
    choices: [
      ["customer_id", "customer_id"],
      ["store_id + status", "store_id + status"],
    ],
    correct: 1,
  },
  normal: {
    prompt: [
      "Lưu cả tổng tiền và từng dòng hàng. Khi sửa số lượng có cần giữ tổng đồng bộ?",
      "If you store both order totals and line items, must quantity edits keep the total consistent?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 0,
  },
  index: {
    prompt: [
      "Đọc 20 thay cho 1.000 dòng. Số dòng phải đọc giảm bao nhiêu lần?",
      "Examining 20 rows instead of 1,000 reduces rows scanned by what factor?",
    ],
    choices: [
      ["5×", "5×"],
      ["50×", "50×"],
    ],
    correct: 1,
  },
  acid: {
    prompt: [
      "Trừ kho xong nhưng ghi đơn lỗi trong cùng giao dịch. Làm gì?",
      "Stock decreased but the order insert failed in the same transaction. What next?",
    ],
    choices: [
      ["ROLLBACK", "ROLLBACK"],
      ["COMMIT", "COMMIT"],
    ],
    correct: 0,
  },
  isolation: {
    prompt: [
      "Trong ví dụ, mức cô lập nào giữ ảnh chụp v1 cho hai lần đọc thường trong cùng giao dịch?",
      "In this example, which isolation level keeps snapshot v1 across two ordinary reads?",
    ],
    choices: [
      ["Repeatable Read", "Repeatable Read"],
      ["Read Committed", "Read Committed"],
    ],
    correct: 0,
  },
  locking: {
    prompt: [
      "Dữ liệu đã ở phiên bản 4 nhưng bạn sửa dựa trên phiên bản 3. Nên làm gì?",
      "The row is now v4 but your edit used v3. What should an optimistic writer do?",
    ],
    choices: [
      ["Ghi đè ngay", "Overwrite now"],
      ["Đọc lại và thử lại", "Reload and retry"],
    ],
    correct: 1,
  },
  mvcc: {
    prompt: [
      "Người đọc giữ ảnh chụp v1 khi người ghi đang tạo v2. Người đọc thấy gì?",
      "A reader holds snapshot v1 while a writer builds v2. Which version does it see?",
    ],
    choices: [
      ["v2 chưa commit", "Uncommitted v2"],
      ["v1", "v1"],
    ],
    correct: 1,
  },
  pool: {
    prompt: [
      "DB dành 100 kết nối cho 10 máy giống nhau. Chia đều thì mỗi máy dùng tối đa bao nhiêu?",
      "A DB allocates 100 connections evenly across ten servers. Limit per server?",
    ],
    choices: [
      ["10", "10"],
      ["20", "20"],
    ],
    correct: 0,
  },
  objects: {
    prompt: [
      "Lưu ảnh thực đơn theo khóa img/42.jpg. Chọn loại lưu trữ nào phù hợp nhất?",
      "What storage fits menu photos addressed by keys like img/42.jpg?",
    ],
    choices: [
      ["Object storage", "Object storage"],
      ["Ổ đĩa DB", "DB block volume"],
    ],
    correct: 0,
  },
  inverted: {
    prompt: [
      "coffee khớp 1, 3, 5 và iced khớp 2, 3, 4. Tài liệu nào có cả hai từ?",
      "coffee matches 1, 3, 5 and iced matches 2, 3, 4. Which document has both?",
    ],
    choices: [
      ["#3", "#3"],
      ["#5", "#5"],
    ],
    correct: 0,
  },
  replicate: {
    prompt: [
      "Một bản chính và hai bản sao đã đồng bộ. Một đơn có mấy bản?",
      "One primary and two synced replicas. How many copies of an order exist?",
    ],
    choices: [
      ["2", "2"],
      ["3", "3"],
    ],
    correct: 1,
  },
  lag: {
    prompt: [
      "Vừa trả tiền xong, replica vẫn hiện chưa trả. Để đọc kết quả mới ngay, chọn đâu?",
      "After payment the replica is still stale. Where should you read the latest result?",
    ],
    choices: [
      ["Replica đang trễ", "Lagging replica"],
      ["Primary", "Primary"],
    ],
    correct: 1,
  },
  shard: {
    prompt: [
      "Shard A chứa cửa hàng 1–50, B chứa 51–99. Đơn của cửa hàng 72 đi đâu?",
      "Shard A holds stores 1–50, B holds 51–99. Where does store 72 go?",
    ],
    choices: [
      ["B", "B"],
      ["A", "A"],
    ],
    correct: 0,
  },
  shardkey: {
    prompt: [
      "Chia theo khách hàng. Báo cáo cửa hàng có khách ở hai shard cần đọc ở đâu nếu chưa có bảng tổng hợp?",
      "Sharded by customer. Without a summary, where do you read a store report covering both shards?",
    ],
    choices: [
      ["A + B", "A + B"],
      ["Chỉ A", "A only"],
    ],
    correct: 0,
  },
  hash: {
    prompt: [
      "Thêm C giữa A và B trên vòng. Khóa nằm giữa A và C do nút kế tiếp nào giữ?",
      "Insert C between A and B on the ring. Which successor owns a key between A and C?",
    ],
    choices: [
      ["C", "C"],
      ["B", "B"],
    ],
    correct: 0,
  },
  hot: {
    prompt: [
      "Chia đều một khóa nóng 90 RPS thành hai phần. Mỗi phần nhận bao nhiêu?",
      "Split a 90 RPS hot key evenly in two. Load per part?",
    ],
    choices: [
      ["90 RPS", "90 RPS"],
      ["45 RPS", "45 RPS"],
    ],
    correct: 1,
  },
  localcache: {
    prompt: [
      "Muốn hai máy dùng cùng một bản cache qua mạng. Chọn gì?",
      "Two servers need the same network-accessible cached copy. Which cache fits?",
    ],
    choices: [
      ["Cache cục bộ", "Local cache"],
      ["Cache chung", "Shared cache"],
    ],
    correct: 1,
  },
  cache: {
    prompt: [
      "Với cache-aside, ứng dụng tìm dữ liệu ở đâu khi cache miss?",
      "With cache-aside, where does the app read after a cache miss?",
    ],
    choices: [
      ["DB", "DB"],
      ["Chờ TTL", "Wait for TTL"],
    ],
    correct: 0,
  },
  ttl: {
    prompt: [
      "Đặt TTL 60 giây. Khi thiếu bộ nhớ, cache có thể loại khóa sau 10 giây không?",
      "With a 60-second TTL, can eviction remove a key after 10 seconds under memory pressure?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 0,
  },
  invalidate: {
    prompt: [
      "DB đã có giá mới v2 nhưng cache vẫn v1. Muốn lần đọc tiếp nạp lại từ DB, làm gì?",
      "DB has price v2 and cache holds v1. How do you force the next read to refill from DB?",
    ],
    choices: [
      ["Xóa khóa cũ", "Invalidate v1"],
      ["Gia hạn v1", "Extend v1"],
    ],
    correct: 0,
  },
  stampede: {
    prompt: [
      "100 yêu cầu cùng trượt cache một khóa. Nếu gộp hoàn hảo, cần bao nhiêu lần đọc DB?",
      "100 simultaneous misses for one key. With full coalescing, how many DB reads are needed?",
    ],
    choices: [
      ["100", "100"],
      ["1", "1"],
    ],
    correct: 1,
  },
  redisIntro: {
    prompt: [
      "Redis có sẵn giá hợp lệ. Lệnh nào đọc giá mà không sửa nó?",
      "Redis holds a fresh price. Which command reads it without changes?",
    ],
    choices: [
      ["SET", "SET"],
      ["GET", "GET"],
    ],
    correct: 1,
  },
  redisTypes: {
    prompt: [
      "Mỗi khách chỉ được tính một lượt thích. Cấu trúc nào tự loại ID trùng?",
      "Each customer counts once per like. Which structure deduplicates IDs?",
    ],
    choices: [
      ["Set", "Set"],
      ["List", "List"],
    ],
    correct: 0,
  },
  redisCommands: {
    prompt: [
      "Bộ đếm bằng 8. Hai client cùng INCR thành công trên một khóa. Kết quả?",
      "Counter starts at 8. Two clients successfully INCR the same key. Final count?",
    ],
    choices: [
      ["10", "10"],
      ["9", "9"],
    ],
    correct: 0,
  },
  redisPipeline: {
    prompt: [
      "Gom lệnh vào pipeline có tự biến chúng thành một giao dịch nguyên tử không?",
      "Does pipelining automatically make the commands an atomic transaction?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  redisPersistence: {
    prompt: [
      "Cần phát lại từng lệnh ghi sau sự cố. Đọc tệp nào?",
      "Which file lets you replay logged writes after a crash?",
    ],
    choices: [
      ["Chỉ ảnh RDB", "RDB snapshot only"],
      ["AOF", "AOF"],
    ],
    correct: 1,
  },
  redisHA: {
    prompt: [
      "Primary hỏng trước khi bản sao nhận v2. Máy thay thế có chắc đã có v2 không?",
      "The primary fails before replication of v2. Is the promoted node guaranteed to have v2?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  redisCluster: {
    prompt: [
      "Chia đều 16.384 slot cho hai primary. Mỗi máy giữ bao nhiêu?",
      "Split 16,384 slots evenly between two primaries. Slots per primary?",
    ],
    choices: [
      ["8 192", "8 192"],
      ["16 384", "16 384"],
    ],
    correct: 0,
  },
  redisTags: {
    prompt: [
      "Hai khóa cùng dùng {7} làm hash tag. Chúng có cùng slot không?",
      "Two keys use the same {7} hash tag. Are they in the same slot?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 0,
  },
  redisTTL: {
    prompt: [
      "Vừa đổi giá sau 30 giây, không muốn phục vụ giá cũ. Nên làm gì với bản cache?",
      "Price changes after 30 seconds. To stop serving the old copy, what do you do?",
    ],
    choices: [
      ["Giữ tới khi hết TTL", "Wait for TTL"],
      ["DEL", "DEL"],
    ],
    correct: 1,
  },
  redisLock: {
    prompt: [
      "A đang giữ khóa còn hạn. B dùng SET NX trên cùng khóa có lấy được ngay không?",
      "A holds an unexpired lock. Can B acquire the same key immediately with SET NX?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  redisTop: {
    prompt: [
      "Phở có 8 điểm và tăng 3, cơm có 9. Món nào đứng đầu?",
      "Pho starts at 8 and gains 3. Rice has 9. Which ranks first?",
    ],
    choices: [
      ["Cơm", "Rice"],
      ["Phở", "Pho"],
    ],
    correct: 1,
  },
  redisLimit: {
    prompt: [
      "Giới hạn 3 lượt mỗi phút cố định. Trong hai giây sát ranh giới hai phút có thể có mấy lượt tối đa?",
      "Three requests per fixed minute. Maximum across two seconds straddling a boundary?",
    ],
    choices: [
      ["6", "6"],
      ["3", "3"],
    ],
    correct: 0,
  },
  redisGeo: {
    prompt: [
      "Bán kính 2 km. D7 cách 1,3 km, D8 cách 2,7 km. Chọn ai?",
      "Within a 2 km radius, D7 is 1.3 km away and D8 is 2.7 km away. Which qualifies?",
    ],
    choices: [
      ["D7", "D7"],
      ["D8", "D8"],
    ],
    correct: 0,
  },
  redisStream: {
    prompt: [
      "Muốn đọc lại dải sự kiện còn lưu trong Stream. Chọn lệnh nào?",
      "Which command reads a retained range of Stream entries?",
    ],
    choices: [
      ["PUBLISH", "PUBLISH"],
      ["XRANGE", "XRANGE"],
    ],
    correct: 1,
  },
  redisGroup: {
    prompt: [
      "Xử lý xong bản tin đang chờ xác nhận. Lệnh nào đưa nó khỏi danh sách pending?",
      "After processing, which command removes the message from the pending list?",
    ],
    choices: [
      ["XADD", "XADD"],
      ["XACK", "XACK"],
    ],
    correct: 1,
  },
  redisSub: {
    prompt: [
      "Bếp mất kết nối khi phát tin Redis Pub/Sub. Kết nối lại có tự nhận được tin cũ không?",
      "A kitchen disconnects during a Redis Pub/Sub message. Is it automatically replayed on reconnect?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  redisHot: {
    prompt: [
      "Có 9.000 lượt đọc mỗi giây, cache cục bộ phục vụ 8.100. Còn bao nhiêu tới Redis?",
      "9,000 reads per second, 8,100 local hits. How many reach Redis?",
    ],
    choices: [
      ["900", "900"],
      ["8 100", "8 100"],
    ],
    correct: 0,
  },
  redisWatch: {
    prompt: [
      "B thay đổi khóa A đang WATCH trước EXEC. A nên làm gì khi giao dịch bị hủy?",
      "B changes a watched key before A runs EXEC. How should A handle the aborted transaction?",
    ],
    choices: [
      ["Đọc lại và thử lại", "Reread and retry"],
      ["Coi như đã ghi", "Assume success"],
    ],
    correct: 0,
  },
  redisBloom: {
    prompt: [
      "Bloom filter báo có thể tồn tại. Có đủ để xác nhận đơn tồn tại không?",
      "A Bloom filter reports a possible hit. Is that enough to confirm an order exists?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  redisChoice: {
    prompt: [
      "Cần bảng xếp hạng cập nhật liên tục. Chọn công cụ nào để lấy top 10 theo điểm?",
      "Which structure serves a live top ten by score?",
    ],
    choices: [
      ["FIFO queue", "FIFO queue"],
      ["Redis Sorted Set", "Redis Sorted Set"],
    ],
    correct: 1,
  },
  partition: {
    prompt: [
      "Ngân hàng không phản hồi. Trước khi thu tiền lần nữa, cần làm gì?",
      "Bank timed out. Before charging again, what should you do?",
    ],
    choices: [
      ["Tra giao dịch cũ", "Check original payment"],
      ["Tạo mã thu mới", "Create a fresh charge"],
    ],
    correct: 0,
  },
  cap: {
    prompt: [
      "Hai vùng mất liên lạc và không biết ai giữ suất cuối. Nếu ưu tiên không bán vượt, chọn gì?",
      "Regions lose contact with uncertain last-item ownership. To avoid overselling, what should you do?",
    ],
    choices: [
      ["Tạm dừng xác nhận", "Pause confirmation"],
      ["Cả hai cùng bán", "Both sell"],
    ],
    correct: 0,
  },
  consistency: {
    prompt: [
      "Bản sao tạm trả v1 rồi hội tụ về v2. Đây là kiểu nhất quán nào?",
      "A replica temporarily returns v1 then converges to v2. Which consistency model fits?",
    ],
    choices: [
      ["Eventual", "Eventual"],
      ["Strong", "Strong"],
    ],
    correct: 0,
  },
  leaders: {
    prompt: [
      "A và B đều có thể nhận ghi và đồng bộ hai chiều. Đây là mô hình nào?",
      "A and B both lead writes and replicate to each other. Which model fits?",
    ],
    choices: [
      ["Single leader", "Single leader"],
      ["Multi-leader", "Multi-leader"],
    ],
    correct: 1,
  },
  quorum: {
    prompt: [
      "Ghi ở A, B và đọc ở B, C. Nút nào nằm trong cả hai tập?",
      "Write to A and B. Read from B and C. Which node overlaps?",
    ],
    choices: [
      ["A", "A"],
      ["B", "B"],
    ],
    correct: 1,
  },
  consensus: {
    prompt: [
      "Cụm ba nút yêu cầu đa số. Một phiếu có đủ để chốt không?",
      "A three-node group requires a majority. Is one vote enough?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  election: {
    prompt: [
      "Cụm năm nút tách thành nhóm 3 và 2. Nhóm nào có thể đạt đa số?",
      "Five nodes split into groups of three and two. Which can form a majority?",
    ],
    choices: [
      ["3", "3"],
      ["2", "2"],
    ],
    correct: 0,
  },
  lease: {
    prompt: [
      "Kho đã nhận token 8. Với fencing, xử lý yêu cầu tới muộn mang token 7 thế nào?",
      "Storage accepted fencing token 8. What should it do with a late write using token 7?",
    ],
    choices: [
      ["Từ chối", "Reject"],
      ["Chấp nhận", "Accept"],
    ],
    correct: 0,
  },
  skew: {
    prompt: [
      "v2 có giờ máy muộn hơn v3 do lệch đồng hồ. Nếu phiên bản tăng tuần tự thì giữ bản nào?",
      "v2 has a later wall time than v3 due to clock skew. Which monotonic version wins?",
    ],
    choices: [
      ["v2", "v2"],
      ["v3", "v3"],
    ],
    correct: 1,
  },
  uuid: {
    prompt: [
      "Cùng máy sinh hai ID trong một mili giây. Trường nào phân biệt chúng trong sơ đồ?",
      "One worker issues two IDs in a millisecond. Which field distinguishes them in this scheme?",
    ],
    choices: [
      ["Mã máy", "Worker ID"],
      ["Bộ đếm", "Counter"],
    ],
    correct: 1,
  },
  raft: {
    prompt: [
      "Trong cụm Raft 3 nút, mục của nhiệm kỳ hiện tại cần có trên tối thiểu mấy nút để đạt đa số?",
      "In three-node Raft, how many nodes must hold a current-term entry for a majority?",
    ],
    choices: [
      ["2", "2"],
      ["1", "1"],
    ],
    correct: 0,
  },
  paxos: {
    prompt: [
      "Trong các phản hồi prepare, giá trị đã chấp nhận có số đề xuất cao nhất là A. Đề xuất tiếp giá trị gì?",
      "Among prepare replies, A has the highest accepted proposal number. What value must be proposed?",
    ],
    choices: [
      ["A", "A"],
      ["B", "B"],
    ],
    correct: 0,
  },
  lamport: {
    prompt: [
      "Đồng hồ cục bộ 4 nhận tin có dấu 7. Giá trị Lamport mới là bao nhiêu?",
      "Local clock 4 receives timestamp 7. What is the new Lamport time?",
    ],
    choices: [
      ["5", "5"],
      ["8", "8"],
    ],
    correct: 1,
  },
  queue: {
    prompt: [
      "Ba việc vào hàng FIFO theo thứ tự 1, 2, 3. Lấy việc nào trước?",
      "Jobs enter a FIFO queue as 1, 2, 3. Which leaves first?",
    ],
    choices: [
      ["3", "3"],
      ["1", "1"],
    ],
    correct: 1,
  },
  pubsub: {
    prompt: [
      "Bếp và tích điểm đều cần nhận cùng sự kiện. Nên dùng gì?",
      "Kitchen and rewards each need the event. What should they use?",
    ],
    choices: [
      ["Một hàng đợi cạnh tranh", "One competing queue"],
      ["Hai đăng ký riêng", "Separate subscriptions"],
    ],
    correct: 1,
  },
  stream: {
    prompt: [
      "Bếp đã đọc E4, báo cáo mới xong E2. Báo cáo tiếp tục từ đâu?",
      "Kitchen read E4. Reporting finished E2. What does reporting read next?",
    ],
    choices: [
      ["E3", "E3"],
      ["E5", "E5"],
    ],
    correct: 0,
  },
  broker: {
    prompt: [
      "Broker xác nhận nhận tin. Điều đó có chứng minh email đã gửi xong không?",
      "Does a broker acceptance ACK prove the email has been sent?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  groups: {
    prompt: [
      "Có 4 partition và 6 consumer cùng nhóm. Mỗi partition chỉ giao cho một consumer. Tối đa mấy consumer có việc?",
      "With four partitions and six consumers in one group, each partition has one owner. Maximum active consumers?",
    ],
    choices: [
      ["6", "6"],
      ["4", "4"],
    ],
    correct: 1,
  },
  ordering: {
    prompt: [
      "Muốn các sự kiện cùng đơn vào cùng partition. Dùng khóa nào khi số partition cố định?",
      "With a fixed partition count, which key keeps one order’s events together?",
    ],
    choices: [
      ["ID ngẫu nhiên mỗi lần", "Random per event"],
      ["order_id", "order_id"],
    ],
    correct: 1,
  },
  delivery: {
    prompt: [
      "Cơ chế nào có thể giao trùng do thử lại sau khi mất xác nhận?",
      "Which guarantee allows duplicate delivery on retry after a lost ACK?",
    ],
    choices: [
      ["At most once", "At most once"],
      ["At least once", "At least once"],
    ],
    correct: 1,
  },
  consumer: {
    prompt: [
      "E7 cộng 20 điểm được gửi hai lần. Consumer xử lý lặp an toàn cộng tổng bao nhiêu?",
      "E7 awards 20 points and arrives twice. How many points does an idempotent consumer add?",
    ],
    choices: [
      ["20", "20"],
      ["40", "40"],
    ],
    correct: 0,
  },
  dlq: {
    prompt: [
      "Việc vẫn lỗi sau khi dùng hết số lần thử. Đưa đi đâu để điều tra?",
      "Retries exhausted. Where do you isolate the failed job for inspection?",
    ],
    choices: [
      ["DLQ", "DLQ"],
      ["Thử ngay vô hạn", "Retry forever"],
    ],
    correct: 0,
  },
  lagQueue: {
    prompt: [
      "Mỗi giây nhận 120 việc, xử lý 100. Tồn đọng tăng bao nhiêu mỗi giây?",
      "120 jobs arrive and 100 finish per second. Backlog growth per second?",
    ],
    choices: [
      ["220", "220"],
      ["20", "20"],
    ],
    correct: 1,
  },
  replay: {
    prompt: [
      "Phát lại sự kiện để dựng báo cáo. Có gửi lại email cũ không?",
      "During a report rebuild, should replay resend old emails?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  monolith: {
    prompt: [
      "Đơn hàng và kho thuộc cùng ứng dụng monolith. Khi phát hành, có mấy đơn vị triển khai chính?",
      "Orders and inventory share a monolith. How many main deployment units?",
    ],
    choices: [
      ["1", "1"],
      ["2", "2"],
    ],
    correct: 0,
  },
  modular: {
    prompt: [
      "Hai module trong cùng ứng dụng. Module đặt hàng nên giữ kho qua đâu?",
      "Two modules share an app. How should Orders reserve stock?",
    ],
    choices: [
      ["Hàm reserve() của Kho", "Inventory’s reserve()"],
      ["Sửa thẳng bảng Kho", "Edit inventory tables"],
    ],
    correct: 0,
  },
  micro: {
    prompt: [
      "Dịch vụ ảnh có thay đổi nội bộ, giữ nguyên hợp đồng. Có cần phát hành lại dịch vụ đơn hàng độc lập không?",
      "The photo service changes internally with a stable contract. Must the independent order service redeploy?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  events: {
    prompt: [
      "Cả phân tích và tích điểm cần biết đơn đã hoàn thành. Phát sự kiện nào?",
      "Analytics and rewards need to know when an order finishes. Which event fits?",
    ],
    choices: [
      ["OrderCreated", "OrderCreated"],
      ["OrderCompleted", "OrderCompleted"],
    ],
    correct: 1,
  },
  ownership: {
    prompt: [
      "Dịch vụ nào được phép thay đổi trực tiếp số lượng tồn kho khi kho có chủ sở hữu riêng?",
      "Which service directly updates stock counts when Inventory owns its data?",
    ],
    choices: [
      ["Đơn hàng", "Orders"],
      ["Kho", "Inventory"],
    ],
    correct: 1,
  },
  distributed: {
    prompt: [
      "Đã thu tiền, hết hàng và không thể giao. Cần bù bước nào?",
      "Payment succeeded but stock is unavailable and fulfillment is impossible. What compensation is needed?",
    ],
    choices: [
      ["Hoàn tiền", "Refund"],
      ["Thu thêm", "Charge again"],
    ],
    correct: 0,
  },
  saga: {
    prompt: [
      "Đã giữ hàng nhưng thanh toán bị từ chối. Bước bù là gì?",
      "Stock reserved, payment declined. What compensates the reservation?",
    ],
    choices: [
      ["Trả lại kho", "Release stock"],
      ["Giao hàng", "Ship"],
    ],
    correct: 0,
  },
  outbox: {
    prompt: [
      "Ghi đơn và bản ghi sự kiện outbox cần bao nhiêu giao dịch cục bộ để cùng thành công hoặc cùng hủy?",
      "How many local transactions should atomically save the order and its outbox entry?",
    ],
    choices: [
      ["1", "1"],
      ["2", "2"],
    ],
    correct: 0,
  },
  cdc: {
    prompt: [
      "Dùng CDC để cập nhật chỉ mục khi thực đơn thay đổi. Đọc nguồn nào?",
      "Which source feeds a search index through log-based CDC?",
    ],
    choices: [
      ["Ảnh chụp cũ", "Old snapshot"],
      ["Nhật ký thay đổi", "Change log"],
    ],
    correct: 1,
  },
  orchestration: {
    prompt: [
      "Một thành phần quyết định lúc giữ hàng và lúc thanh toán. Đây là cách phối hợp nào?",
      "One coordinator decides when to reserve and pay. Which pattern is this?",
    ],
    choices: [
      ["Choreography", "Choreography"],
      ["Orchestration", "Orchestration"],
    ],
    correct: 1,
  },
  cqrs: {
    prompt: [
      "Bếp chỉ cần danh sách đơn chờ. Trong CQRS, nên truy vấn mô hình nào?",
      "The kitchen lists waiting orders. Which CQRS model should it query?",
    ],
    choices: [
      ["Read model", "Read model"],
      ["Write model", "Write model"],
    ],
    correct: 0,
  },
  sourcing: {
    prompt: [
      "Tạo đơn 0 đồng, thêm món 8 USD, rồi hủy toàn bộ. Phát lại xong còn phải trả bao nhiêu?",
      "Create an empty order, add $8, cancel everything. Amount due after replay?",
    ],
    choices: [
      ["$0", "$0"],
      ["$8", "$8"],
    ],
    correct: 0,
  },
  commit: {
    prompt: [
      "Trong 2PC, một bên từ chối ở bước prepare. Điều phối viên nên quyết định gì?",
      "In two-phase commit, a participant votes no during prepare. What should the coordinator decide?",
    ],
    choices: [
      ["Abort", "Abort"],
      ["Commit", "Commit"],
    ],
    correct: 0,
  },
  temporal: {
    prompt: [
      "Kết quả thu tiền đã ghi trong lịch sử Temporal. Replay có cần gọi lại ngân hàng không?",
      "The payment result is in Temporal history. Does replay call the bank again?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  workflowActivity: {
    prompt: [
      "Lệnh gọi ngân hàng có tác dụng bên ngoài nên đặt ở đâu?",
      "Where does a bank call with external side effects belong?",
    ],
    choices: [
      ["Workflow", "Workflow"],
      ["Activity", "Activity"],
    ],
    correct: 1,
  },
  workflowReplay: {
    prompt: [
      "Giữ hàng và thu tiền đã hoàn tất trong lịch sử. Bước giao hàng chưa chạy. Tạo việc nào tiếp theo?",
      "Reservation and payment completed in history. Delivery has not run. What is scheduled next?",
    ],
    choices: [
      ["Giao hàng", "Delivery"],
      ["Thu lại", "Charge again"],
    ],
    correct: 0,
  },
  workflowDeterminism: {
    prompt: [
      "Workflow phân nhánh theo giờ. Nguồn thời gian nào phù hợp để replay cùng quyết định?",
      "A workflow branches on time. Which clock supports deterministic replay?",
    ],
    choices: [
      ["Đồng hồ Workflow", "Workflow clock"],
      ["Giờ hệ điều hành", "OS clock"],
    ],
    correct: 0,
  },
  activityRetry: {
    prompt: [
      "Ngân hàng đã thu nhưng phản hồi bị mất. Khi thử lại Activity, dùng mã nào?",
      "The bank charged but the reply was lost. Which key should the activity retry use?",
    ],
    choices: [
      ["Mã mới", "New key"],
      ["pay-42 như cũ", "Same pay-42"],
    ],
    correct: 1,
  },
  workflowTimer: {
    prompt: [
      "Đơn cần chờ 15 phút kể cả khi worker khởi động lại. Dùng gì?",
      "An order waits 15 minutes across worker restarts. What should you use?",
    ],
    choices: [
      ["sleep trong worker", "Sleep in a worker"],
      ["Durable timer", "Durable timer"],
    ],
    correct: 1,
  },
  workflowSignal: {
    prompt: [
      "Webhook báo đã giao cho workflow đang chờ. Gửi Signal tới đâu?",
      "A delivered webhook arrives for a waiting workflow. Where should the Signal go?",
    ],
    choices: [
      ["Workflow mới", "New workflow"],
      ["Workflow order-42", "Workflow order-42"],
    ],
    correct: 1,
  },
  workflowQueue: {
    prompt: [
      "Activity thu tiền nên do worker đang nghe hàng đợi nào trong ví dụ xử lý?",
      "Which task queue do payment workers poll in this example?",
    ],
    choices: [
      ["payments", "payments"],
      ["email", "email"],
    ],
    correct: 0,
  },
  temporalServices: {
    prompt: [
      "Dịch vụ Temporal nào ghép task với worker đang chờ?",
      "Which Temporal service matches tasks with polling workers?",
    ],
    choices: [
      ["Matching", "Matching"],
      ["Frontend", "Frontend"],
    ],
    correct: 0,
  },
  temporalStorage: {
    prompt: [
      "Lưu trạng thái và việc chuyển tiếp trong cùng giao dịch có giúp tránh mất việc khi máy dừng giữa hai bước không?",
      "Does persisting state and a transfer task atomically avoid losing work between the writes?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 0,
  },
  temporalSticky: {
    prompt: [
      "Worker A mất cache. Worker B dùng gì để dựng lại trạng thái workflow?",
      "Worker A loses its cache. What does B use to reconstruct workflow state?",
    ],
    choices: [
      ["RAM của A", "A’s RAM"],
      ["Lịch sử sự kiện", "Event history"],
    ],
    correct: 1,
  },
  temporalScale: {
    prompt: [
      "Chỉ hàng đợi email bị tồn vì thiếu worker. Nên tăng gì trước?",
      "Only email tasks back up due to too few workers. What should scale first?",
    ],
    choices: [
      ["History shards", "History shards"],
      ["Email workers", "Email workers"],
    ],
    correct: 1,
  },
  temporalChoice: {
    prompt: [
      "Cần chờ thanh toán, hẹn giờ và bù giao dịch qua nhiều ngày. Chọn công cụ nào?",
      "Which tool manages a multi-day process with payment, timers and compensation?",
    ],
    choices: [
      ["Temporal", "Temporal"],
      ["Cache", "Cache"],
    ],
    correct: 0,
  },
  timeout: {
    prompt: [
      "Ngân sách 2.000 ms, hai lần gọi 700 ms và chờ 200 ms. Còn bao nhiêu cho xử lý nội bộ?",
      "A 2,000 ms budget includes two 700 ms calls and a 200 ms wait. What remains locally?",
    ],
    choices: [
      ["400 ms", "400 ms"],
      ["600 ms", "600 ms"],
    ],
    correct: 0,
  },
  jitter: {
    prompt: [
      "Nhiều client gặp lỗi cùng lúc. Cách nào giảm nguy cơ chúng thử lại cùng một thời điểm?",
      "Many clients fail together. How can they avoid retrying simultaneously?",
    ],
    choices: [
      ["Cùng chờ 1 giây", "All wait 1 s"],
      ["Chờ ngẫu nhiên có giới hạn", "Bounded random delay"],
    ],
    correct: 1,
  },
  breaker: {
    prompt: [
      "Circuit breaker mở vì nhiều lỗi. Trạng thái nào cho phép thử một số yêu cầu để kiểm tra phục hồi?",
      "After opening, which breaker state allows a limited number of recovery probes?",
    ],
    choices: [
      ["Open", "Open"],
      ["Half-open", "Half-open"],
    ],
    correct: 1,
  },
  rate: {
    prompt: [
      "Token bucket đã hết token và không xếp hàng. Trả mã HTTP nào khi vượt hạn mức?",
      "A token bucket is empty with no queue. Which status signals rate limiting?",
    ],
    choices: [
      ["429", "429"],
      ["201", "201"],
    ],
    correct: 0,
  },
  bulkhead: {
    prompt: [
      "Nhóm kết nối báo cáo đã đầy. Nhóm đơn hàng riêng còn 4 chỗ. Đơn mới có thể chạy không?",
      "The reporting pool is full. The separate order pool has four free slots. Can an order proceed?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 0,
  },
  shed: {
    prompt: [
      "CPU 99%, ưu tiên khách mua hàng. Hoãn tác vụ nào?",
      "CPU at 99%. To prioritize purchases, which work should be deferred?",
    ],
    choices: [
      ["Xuất báo cáo", "Export"],
      ["Thanh toán", "Checkout"],
    ],
    correct: 0,
  },
  pressure: {
    prompt: [
      "Worker báo đầy. Producer nên làm gì trong khi chờ còn chỗ?",
      "Worker reports a full buffer. What should the producer do until capacity returns?",
    ],
    choices: [
      ["Tăng tốc", "Speed up"],
      ["Giảm tốc", "Slow down"],
    ],
    correct: 1,
  },
  degrade: {
    prompt: [
      "Gợi ý món ngừng phản hồi, khách vẫn đặt được. Nên tạm ẩn phần nào?",
      "Recommendations time out but ordering works. Which feature should be hidden temporarily?",
    ],
    choices: [
      ["Đặt món", "Checkout"],
      ["Gợi ý", "Recommendations"],
    ],
    correct: 1,
  },
  isolate: {
    prompt: [
      "Bản mới chỉ lỗi ở cửa hàng A. Nếu đã cô lập, B và C có thể tiếp tục dùng bản cũ không?",
      "Only store A fails on a new version. Can isolated stores B and C keep serving the old version?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 0,
  },
  failover: {
    prompt: [
      "Trước khi cho B tiếp nhận ghi, làm gì để A không thể ghi đồng thời?",
      "Before B accepts writes, how do you prevent A from writing concurrently?",
    ],
    choices: [
      ["Chặn quyền ghi của A", "Fence A"],
      ["Cho cả hai ghi", "Allow both writers"],
    ],
    correct: 0,
  },
  cascade: {
    prompt: [
      "Ba tầng, mỗi tầng tối đa ba lần gọi kể cả lần đầu. Một yêu cầu có thể sinh tối đa bao nhiêu lần gọi tầng cuối?",
      "Three layers allow three attempts each, including the first. Maximum calls at the last layer?",
    ],
    choices: [
      ["27", "27"],
      ["9", "9"],
    ],
    correct: 0,
  },
  session: {
    prompt: [
      "Sau đăng nhập, trình duyệt gửi gì để máy chủ tra phiên đã lưu?",
      "After login, what lets the server retrieve a stored session?",
    ],
    choices: [
      ["Mật khẩu mỗi lần", "Password each time"],
      ["Session ID", "Session ID"],
    ],
    correct: 1,
  },
  roles: {
    prompt: [
      "Vai trò bếp chỉ có quyền nấu. Có được hoàn tiền không?",
      "A kitchen role can cook only. Can it refund orders?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  authz: {
    prompt: [
      "Khách B đã đăng nhập nhưng không có quyền xem đơn A. Theo sơ đồ trả mã gì?",
      "B is logged in but cannot access A’s order. Which status does the diagram use?",
    ],
    choices: [
      ["403", "403"],
      ["200", "200"],
    ],
    correct: 0,
  },
  secrets: {
    prompt: [
      "Khi đổi khóa theo kế hoạch, cần làm gì trước khi thu hồi khóa A?",
      "During planned rotation, what should happen before revoking key A?",
    ],
    choices: [
      ["Kiểm tra khóa B", "Test B"],
      ["Ghi khóa A vào log", "Log A"],
    ],
    correct: 0,
  },
  ci: {
    prompt: [
      "Kiểm thử ngưỡng miễn phí giao hàng thất bại. Pipeline nên làm gì?",
      "The free-shipping threshold test fails. What should the pipeline do?",
    ],
    choices: [
      ["Chặn phát hành", "Block release"],
      ["Bỏ qua", "Ignore it"],
    ],
    correct: 0,
  },
  container: {
    prompt: [
      "Để tránh khác biệt giữa thử nghiệm và production, triển khai image nào?",
      "To prevent build drift, which image should reach production?",
    ],
    choices: [
      ["Bản build lại chưa thử", "Untested rebuild"],
      ["Image đã kiểm thử", "Tested image"],
    ],
    correct: 1,
  },
  cd: {
    prompt: [
      "Mọi kiểm thử đạt thì tự lên production, không cần người duyệt. Đây là gì?",
      "All checks pass and production updates without human approval. Which practice is this?",
    ],
    choices: [
      ["Phát hành thủ công", "Manual release"],
      ["Continuous deployment", "Continuous deployment"],
    ],
    correct: 1,
  },
  canary: {
    prompt: [
      "5% đầu tiên gặp lỗi tính tiền. Có nên mở lên 25% ngay không?",
      "Billing errors appear at 5% rollout. Should you expand to 25% now?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  rollback: {
    prompt: [
      "Trở về v1 có tự sửa các đơn mà v2 đã tính sai không?",
      "Does rolling back to v1 automatically repair orders mispriced by v2?",
    ],
    choices: [
      ["Có", "Yes"],
      ["Không", "No"],
    ],
    correct: 1,
  },
  metrics: {
    prompt: [
      "Lỗi từ 1% lên 6%. Tăng bao nhiêu điểm phần trăm?",
      "Errors rose from 1% to 6%. Increase in percentage points?",
    ],
    choices: [
      ["6", "6"],
      ["5", "5"],
    ],
    correct: 1,
  },
  trace: {
    prompt: [
      "API 120 ms, kho 800 ms, DB 160 ms. Nên kiểm tra đoạn nào trước?",
      "API 120 ms, stock 800 ms, DB 160 ms. Which span would you inspect first?",
    ],
    choices: [
      ["DB", "DB"],
      ["Kho", "Stock"],
    ],
    correct: 1,
  },
  p95: {
    prompt: [
      "94 đơn mất 100 ms, 6 đơn mất 2 s. Khi xếp tăng dần, đơn thứ 95 mất bao lâu?",
      "94 orders take 100 ms and six take 2 s. How long is the 95th sorted request?",
    ],
    choices: [
      ["100 ms", "100 ms"],
      ["2 s", "2 s"],
    ],
    correct: 1,
  },
  backup: {
    prompt: [
      "Có tệp sao lưu. Cần làm gì để biết có thể phục hồi đúng?",
      "You have a backup file. How do you verify recovery works?",
    ],
    choices: [
      ["Khôi phục thử và đối chiếu", "Restore and verify"],
      ["Chỉ xem tên tệp", "Check filename only"],
    ],
    correct: 0,
  },
  recovery: {
    prompt: [
      "Mục tiêu cho phép mất tối đa 5 phút dữ liệu là chỉ số nào?",
      "Which objective limits tolerable data loss to five minutes?",
    ],
    choices: [
      ["RPO", "RPO"],
      ["RTO", "RTO"],
    ],
    correct: 0,
  },
  unitcost: {
    prompt: [
      "Chi phí 2 triệu đồng cho 10.000 đơn. Mỗi đơn tốn bao nhiêu?",
      "2 million VND for 10,000 orders. Cost per order?",
    ],
    choices: [
      ["2 000 đ", "2 000 đ"],
      ["200 đ", "200 đ"],
    ],
    correct: 1,
  },
};
