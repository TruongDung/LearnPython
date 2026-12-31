"use strict";

const systemDesignTheory = [
  // 01
  [
    {
      figure: "requirements",
      title: ["Yêu cầu chức năng và phi chức năng", "Functional and non-functional requirements"],
      theory: [
        "Yêu cầu chức năng mô tả người dùng làm được gì. Yêu cầu phi chức năng đặt ra giới hạn đo được về tốc độ, độ sẵn sàng hoặc tính đúng đắn.",
        "Functional requirements describe what users can do. Non-functional ones set measurable targets for speed, availability or correctness.",
      ],
      example: [
        "Khách cần tạo và xem đơn. Hỏi thêm liệu 95% yêu cầu tạo đơn phải được xác nhận trong 300 ms hay có thể trả trạng thái chờ.",
        "Customers place and view orders. Ask whether 95% of orders must be confirmed within 300 ms or a pending response is acceptable.",
      ],
    },
    {
      figure: "estimate",
      title: ["Ước lượng nhanh", "Back-of-the-envelope estimates"],
      theory: [
        "Bắt đầu với số người dùng hoạt động, nhân với số thao tác mỗi người và số yêu cầu mỗi thao tác. Ghi đơn vị và giả định để người phỏng vấn có thể thay số.",
        "Multiply active users by actions per user and requests per action. State the units and assumptions so the interviewer can vary them.",
      ],
      example: [
        "43.200 khách × 2 đơn/ngày cho 86.400 lần tạo đơn. Nếu mỗi đơn được xem 5 lần, cần tính thêm 432.000 lượt đọc.",
        "43,200 customers placing two orders each generate 86,400 writes a day. Five views per order add 432,000 reads.",
      ],
    },
    {
      figure: "peak",
      title: ["RPS trung bình và cao điểm", "Average and peak RPS"],
      theory: [
        "RPS là số yêu cầu mỗi giây. Chia tổng số yêu cầu cho số giây trong khoảng đo. Lấy số liệu theo khung ngắn để tránh che mất đợt tăng tải.",
        "Requests per second equal total requests divided by elapsed seconds. Short windows reveal spikes that a daily average hides.",
      ],
      example: [
        "86.400 lần tạo đơn trong 86.400 giây là 1 RPS. Nếu giờ trưa gấp 8 lần trung bình, hãy thử tải ở 8 RPS và kiểm tra cả đợt tăng đột ngột.",
        "86,400 checkouts in 86,400 seconds average 1 RPS. At an assumed 8× lunch peak, test 8 RPS and sudden bursts.",
      ],
    },
    {
      figure: "storage",
      title: ["Dung lượng và băng thông", "Storage and bandwidth"],
      theory: [
        "Dung lượng tích lũy theo thời gian lưu. Băng thông phụ thuộc số byte truyền mỗi giây. Tách dữ liệu gốc, chỉ mục và bản sao khi tính dung lượng.",
        "Storage grows with retention. Bandwidth depends on bytes transferred per second. Budget separately for raw data, indexes and copies.",
      ],
      example: [
        "Mỗi đơn 2 KB thì 86.400 đơn/ngày trong 30 ngày cần khoảng 5,18 GB dữ liệu gốc. Trả 8 phản hồi 2 KB mỗi giây cần 16 KB/s, chưa tính giao thức.",
        "At 2 KB each, 86,400 orders a day need about 5.18 GB over 30 days. Eight 2 KB responses per second use 16 KB/s before protocol overhead.",
      ],
    },
    {
      figure: "concurrency",
      title: ["Latency, throughput và concurrency", "Latency, throughput and concurrency"],
      theory: [
        "Latency là thời gian một yêu cầu mất để hoàn tất. Throughput đo số yêu cầu hoàn tất mỗi giây. Khi tải ổn định, số yêu cầu đang xử lý trung bình bằng throughput nhân độ trễ trung bình tính bằng giây.",
        "Latency measures time per request. Throughput counts completions per second. In steady state, average requests in flight equal throughput times mean latency in seconds.",
      ],
      example: [
        "Ở 100 đơn/giây và 200 ms mỗi đơn, trung bình có 20 đơn đang xử lý. Nếu thanh toán chậm gấp đôi mà tốc độ hoàn tất giữ nguyên, con số này lên 40.",
        "At 100 orders/s and 200 ms per order, 20 orders are in flight on average. Doubling latency at the same throughput doubles this to 40.",
      ],
    },
    {
      figure: "durability",
      title: ["Sẵn sàng, tin cậy và độ bền", "Availability, reliability and durability"],
      theory: [
        "Độ sẵn sàng đo khả năng phục vụ khi cần. Độ tin cậy xét hệ thống có hoạt động đúng suốt một khoảng thời gian. Độ bền xét dữ liệu đã xác nhận có còn sau sự cố.",
        "Availability tracks whether the service is usable when needed. Reliability concerns correct operation over time. Durability concerns survival of acknowledged data after failures.",
      ],
      example: [
        "API luôn phản hồi nhưng đôi lúc thu tiền hai lần là vấn đề tin cậy. Mất đơn đã xác nhận khi khởi động lại là vấn đề độ bền.",
        "An API that always responds but sometimes double charges has a reliability problem. Losing confirmed orders on restart is a durability problem.",
      ],
    },
    {
      figure: "elastic",
      title: ["Khả năng mở rộng và co giãn", "Scalability and elasticity"],
      theory: [
        "Mở rộng là khả năng phục vụ nhiều việc hơn khi thêm tài nguyên. Co giãn là điều chỉnh tài nguyên theo nhu cầu tăng và giảm.",
        "Scalability means more resources can support more work. Elasticity adjusts those resources up and down as demand changes.",
      ],
      example: [
        "Thử tăng từ 2 lên 6 máy vào giờ ăn rồi giảm về 2. Nếu cả 6 máy cùng chờ một cơ sở dữ liệu, thêm máy ứng dụng ít có ích.",
        "Try scaling from two servers to six at lunch and back to two. If all six wait on one database, adding app servers helps little.",
      ],
    },
    {
      figure: "scaling",
      title: ["Scale dọc và scale ngang", "Vertical and horizontal scaling"],
      theory: [
        "Scale dọc tăng CPU hoặc RAM trên một máy. Scale ngang phân tải cho nhiều máy và cần cách điều phối yêu cầu, chia sẻ trạng thái.",
        "Vertical scaling adds CPU or RAM to a machine. Horizontal scaling spreads work across machines and requires routing and state management.",
      ],
      example: [
        "Tăng RAM cho cơ sở dữ liệu khi tập dữ liệu thường đọc gần vừa bộ nhớ. Thêm máy API khi CPU xử lý đơn đã bão hòa.",
        "Increase database RAM when the working set almost fits in memory. Add API instances when checkout saturates their CPUs.",
      ],
    },
    {
      figure: "state",
      title: ["Stateful và stateless", "Stateful and stateless services"],
      theory: [
        "Dịch vụ stateful giữ trạng thái cần cho lần gọi tiếp theo. Với API stateless, bất kỳ máy nào cũng có thể xử lý yêu cầu nhờ dữ liệu đi kèm hoặc kho dùng chung.",
        "A stateful service retains context for future calls. Any stateless API instance can handle a request using its inputs and shared storage.",
      ],
      example: [
        "Giỏ hàng chỉ nằm trên máy A sẽ biến mất khi yêu cầu tới B. Lưu giỏ theo mã khách trong kho chung giúp chuyển máy nhưng thêm một lần truy cập.",
        "A cart held only on A disappears when a request reaches B. Shared storage keyed by customer lets instances switch at the cost of another lookup.",
      ],
    },
    {
      figure: "cost",
      title: ["Hiệu năng và chi phí", "Performance and cost"],
      theory: [
        "Đặt mục tiêu độ trễ trước, rồi so sánh chi phí trên mỗi yêu cầu thành công ở cùng mức tải. Cải thiện thêm vài mili giây có thể cần nhiều tài nguyên dự phòng.",
        "Set a latency target and compare cost per successful request at the same load. Shaving off the last few milliseconds can require spare capacity.",
      ],
      example: [
        "Nếu hai máy đã đạt p95 dưới 300 ms, thử tắt một máy khi kiểm tra tải trước khi quyết định có cần máy thứ ba để dự phòng.",
        "If two servers meet a 300 ms p95 target, test with one offline before deciding whether a third is needed for redundancy.",
      ],
    },
  ],
  // 02
  [
    {
      figure: "dns",
      title: ["Phân giải DNS", "DNS resolution"],
      theory: [
        "Bộ phân giải DNS tra bản ghi của tên miền để tìm địa chỉ máy chủ. Kết quả được lưu tạm theo thời hạn TTL.",
        "A DNS resolver looks up records to find a host address. Answers are cached for a time set by their TTL.",
      ],
      example: [
        "Sau khi đổi IP của api.shop, một số khách vẫn dùng IP cũ đến khi hết hạn. Duy trì cả hai địa chỉ trong lúc chuyển.",
        "After api.shop changes IPs, some clients still use cached answers. Keep both endpoints available during migration.",
      ],
    },
    {
      figure: "transport",
      title: ["TCP, UDP và TLS", "TCP, UDP and TLS"],
      theory: [
        "TCP truyền luồng byte tin cậy, đúng thứ tự. UDP gửi từng gói và không tự đảm bảo giao hàng. TLS bảo vệ nội dung truyền và cho phép xác thực máy chủ.",
        "TCP provides an ordered, reliable byte stream. UDP sends datagrams without guaranteed delivery. TLS protects data in transit and enables server authentication.",
      ],
      example: [
        "HTTPS qua TCP bảo vệ thông tin đơn. Nếu mất kết nối sau khi gửi, khách vẫn phải kiểm tra xem đơn đã tạo chưa.",
        "HTTPS over TCP protects order details. After a disconnect, the client still needs to determine whether checkout succeeded.",
      ],
    },
    {
      figure: "http",
      title: ["HTTP/1.1, HTTP/2 và HTTP/3", "HTTP/1.1, HTTP/2 and HTTP/3"],
      ref: ["IETF · HTTP/3", "https://www.rfc-editor.org/rfc/rfc9114.html"],
      theory: [
        "HTTP/1.1 thường dùng nhiều kết nối để chạy song song. HTTP/2 ghép nhiều luồng trên TCP. HTTP/3 dùng QUIC trên UDP để mất gói ở một luồng ít cản trở luồng khác.",
        "HTTP/1.1 often uses several connections for parallel work. HTTP/2 multiplexes streams over TCP. HTTP/3 uses QUIC over UDP to isolate packet loss across streams.",
      ],
      example: [
        "Khi tải nhiều ảnh món ăn qua mạng di động, đo thời gian hiện thực đơn trên cả mạng tốt và mạng mất gói.",
        "Measure menu rendering with many photos on both healthy and lossy mobile networks.",
      ],
    },
    {
      figure: "proxy",
      title: ["Forward proxy và reverse proxy", "Forward and reverse proxies"],
      theory: [
        "Forward proxy thay mặt máy khách truy cập bên ngoài. Reverse proxy nhận yêu cầu thay cho cụm máy chủ và chọn nơi xử lý.",
        "A forward proxy represents clients reaching other hosts. A reverse proxy receives incoming traffic on behalf of backend servers.",
      ],
      example: [
        "Văn phòng có thể lọc truy cập Internet qua forward proxy. Cửa hàng dùng reverse proxy chuyển /orders tới API đặt hàng.",
        "An office can filter outbound traffic via a forward proxy. The shop routes /orders to checkout through a reverse proxy.",
      ],
    },
    {
      figure: "cdn",
      title: ["CDN · Mạng phân phối nội dung", "Content delivery network (CDN)"],
      theory: [
        "CDN lưu bản sao nội dung ở các điểm gần người dùng. Khi chưa có bản phù hợp, điểm biên phải lấy dữ liệu từ nguồn.",
        "A CDN caches content at edge locations near users. On a miss, the edge fetches it from the origin.",
      ],
      example: [
        "Đặt phiên bản vào URL ảnh món ăn để lưu lâu. Tránh đưa lịch sử đơn riêng tư vào bộ nhớ đệm dùng chung.",
        "Version menu image URLs for long caching. Keep private order histories out of shared caches.",
      ],
    },
    {
      figure: "lb",
      title: ["Cân bằng tải L4 và L7", "Layer 4 and Layer 7 load balancing"],
      theory: [
        "L4 điều phối kết nối theo địa chỉ, cổng và giao thức. L7 hiểu yêu cầu ứng dụng nên có thể chọn đích theo tên miền hoặc đường dẫn HTTP.",
        "L4 routes connections using addresses, ports and protocols. L7 understands application requests and can route by hostname or HTTP path.",
      ],
      example: [
        "Dùng L7 để tách /menu khỏi /orders trên cùng tên miền. L4 đủ khi mọi máy đều phục vụ cùng giao thức TCP.",
        "Use L7 to separate /menu and /orders on one host. L4 can suffice for interchangeable TCP servers.",
      ],
    },
    {
      figure: "balance",
      title: ["Thuật toán chia tải", "Load balancing algorithms"],
      theory: [
        "Round robin chia lần lượt. Weighted round robin chia theo trọng số. Least connections ưu tiên máy có ít kết nối đang hoạt động.",
        "Round robin rotates targets. Weighted round robin adjusts shares. Least connections prefers servers with fewer active connections.",
      ],
      example: [
        "Máy B chịu tải gấp đôi A thì thử trọng số 2:1. Kiểm tra CPU và độ trễ vì một kết nối có thể mang nhiều yêu cầu.",
        "If B handles twice the load of A, try a 2:1 weight. Check CPU and latency since one connection may carry many requests.",
      ],
    },
    {
      figure: "gateway",
      title: ["API gateway", "API gateway"],
      theory: [
        "Gateway là điểm vào chung để định tuyến API, kiểm tra danh tính và áp hạn mức. Mọi yêu cầu đi qua đây nên cần dự phòng.",
        "A gateway centralizes API routing, identity checks and quotas. All routed requests depend on its availability.",
      ],
      example: [
        "Gateway giới hạn số lần gọi tạo đơn. Dịch vụ đơn hàng vẫn kiểm tra khách có quyền xem từng đơn.",
        "The gateway limits checkout traffic. The order service still checks access to each order.",
      ],
    },
    {
      figure: "health",
      title: ["Tìm dịch vụ và kiểm tra sức khỏe", "Service discovery and health checks"],
      theory: [
        "Service discovery cập nhật địa chỉ các máy đang chạy. Kiểm tra readiness xác định máy nào sẵn sàng nhận yêu cầu.",
        "Service discovery tracks running instances. Readiness checks determine which ones should receive requests.",
      ],
      example: [
        "API mới đã mở cổng nhưng chưa nạp cấu hình giá. Chỉ đưa nó vào nhóm nhận tải khi đã sẵn sàng.",
        "A new instance accepts connections before pricing rules load. Wait for readiness before routing orders to it.",
      ],
    },
    {
      figure: "region",
      title: ["Điều hướng toàn cầu", "Global traffic routing"],
      theory: [
        "DNS theo địa lý hoặc mạng anycast có thể đưa khách đến vùng gần. Việc chọn vùng còn phụ thuộc sức khỏe và nơi có quyền ghi dữ liệu.",
        "Geographic DNS or anycast can steer clients to a nearby region. Health and data write authority also affect routing.",
      ],
      example: [
        "Đọc thực đơn ở vùng gần nhất. Khi chuyển vùng ghi đơn, ngăn vùng cũ tiếp tục nhận ghi để tránh hai bản khác nhau.",
        "Read menus nearby. When moving checkout writes, fence off the old writer to prevent conflicting histories.",
      ],
    },
    {
      figure: "layers",
      title: ["Các tầng mạng L3, L4 và L7", "Networking essentials · L3, L4 and L7"],
      ref: [
        "Hello Interview · Networking Essentials",
        "https://www.hellointerview.com/learn/system-design/core-concepts/networking-essentials",
      ],
      theory: [
        "IP ở tầng 3 chuyển gói tới đúng máy. Tầng 4 dùng cổng để đưa dữ liệu tới đúng dịch vụ. Tầng 7 định nghĩa cách hai ứng dụng hiểu nhau, chẳng hạn qua HTTP.",
        "IP at layer 3 routes packets between hosts. Layer 4 uses ports to reach a service. Layer 7 defines how applications interpret messages, for example with HTTP.",
      ],
      example: [
        "Khi tạo đơn qua HTTPS trên TCP, gói IP đi tới máy đích, TCP kết nối tới cổng 443, rồi máy chủ đọc POST /orders sau khi giải mã TLS.",
        "For HTTPS over TCP, IP reaches the destination, TCP connects to port 443, and the server reads POST /orders after TLS decryption.",
      ],
    },
    {
      figure: "request",
      title: ["Hành trình một yêu cầu HTTPS", "An HTTPS request from start to finish"],
      theory: [
        "Với kết nối HTTP/2 mới, ứng dụng tìm địa chỉ qua DNS, thiết lập TCP, thương lượng TLS rồi gửi HTTP. Tái sử dụng kết nối giúp giảm số lần phải chờ khứ hồi (RTT).",
        "For a fresh HTTP/2 connection, resolve the host, establish TCP, negotiate TLS and send HTTP. Connection reuse saves network round trips (RTTs).",
      ],
      example: [
        "Mở thực đơn lần đầu chậm nhưng tải lại nhanh. Đo riêng thời gian DNS, kết nối, TLS và thời gian tới byte đầu tiên (TTFB) trước khi tối ưu truy vấn.",
        "If the menu loads faster the second time, measure DNS, connection setup, TLS and time to first byte (TTFB) before tuning queries.",
      ],
    },
    {
      figure: "codes",
      title: ["HTTP · Phương thức và mã trạng thái", "HTTP methods and status codes"],
      theory: [
        "Phương thức mô tả hành động. Nhóm 2xx báo thành công, 4xx thường cần thay đổi yêu cầu hoặc cách gửi, 5xx cho biết phía máy chủ gặp lỗi. Khi thử lại, cần xét cả mã và tính an toàn của thao tác.",
        "Methods express intent. A 2xx response indicates success, 4xx usually calls for a client change and 5xx signals server trouble. Retry decisions also depend on operation safety.",
      ],
      example: [
        "POST /orders trả 201 khi tạo xong. GET /orders/42 trả 200 nếu tìm thấy, 404 nếu không có. Gặp 503 khi tạo đơn, kiểm tra trạng thái rồi thử lại với cùng khóa.",
        "POST /orders returns 201 on creation. GET /orders/42 returns 200 if found or 404 if missing. After a 503 on checkout, check status and reuse the key for a retry.",
      ],
    },
    {
      figure: "quic",
      title: ["Chọn TCP, UDP hay QUIC", "Choosing TCP, UDP or QUIC"],
      theory: [
        "TCP đảm bảo thứ tự byte. UDP cho ứng dụng tự quyết định cách xử lý gói trễ hoặc mất. QUIC chạy trên UDP, bổ sung bảo mật và các luồng tin cậy độc lập cho HTTP/3.",
        "TCP orders bytes. UDP lets applications decide how to handle late or lost packets. QUIC builds secure independent reliable streams over UDP for HTTP/3.",
      ],
      example: [
        "Đơn hàng cần nhận đủ dữ liệu nên dùng HTTPS. Trong cuộc gọi giao hàng, một đoạn âm thanh tới quá trễ có thể được bỏ qua để giữ hội thoại liền mạch.",
        "Checkout needs complete delivery over HTTPS. A courier call can skip an audio frame that arrives too late for playback.",
      ],
    },
    {
      figure: "webrtc",
      title: ["WebRTC và kết nối ngang hàng", "WebRTC and peer connections"],
      theory: [
        "WebRTC giúp hai thiết bị trao đổi âm thanh, hình ảnh hoặc dữ liệu thời gian thực. Ứng dụng cần kênh báo hiệu để trao đổi thông tin kết nối. ICE thử đường trực tiếp và có thể dùng máy chuyển tiếp TURN.",
        "WebRTC carries real-time audio, video or data. The app needs a signaling channel to exchange connection details. ICE checks candidate paths, including a TURN relay when needed.",
      ],
      example: [
        "Khách gọi tài xế ngay trong app. Hai máy có thể truyền âm thanh trực tiếp. Nếu mạng chặn đường này, TURN chuyển tiếp âm thanh và làm tăng chi phí băng thông.",
        "A customer calls the courier in the app. Audio can travel directly, or a TURN server can relay it at extra bandwidth cost.",
      ],
    },
    {
      figure: "clientLB",
      title: ["Cân bằng tải tại client hay qua máy trung gian", "Client-side or dedicated load balancing"],
      theory: [
        "Client có thể chọn một máy từ danh sách đích đang hoạt động. Một bộ cân bằng tải chuyên dụng tập trung quy tắc định tuyến và kiểm tra sức khỏe, đổi lại có thêm một điểm trung chuyển.",
        "A client can choose a healthy endpoint from a service list. A dedicated load balancer centralizes routing and health checks at the cost of an extra hop.",
      ],
      example: [
        "App trên điện thoại chỉ cần biết một địa chỉ API. Dịch vụ đặt đơn nội bộ có thể tự chọn máy kho nếu nó cập nhật được danh sách máy và loại đích lỗi.",
        "Mobile clients use one API endpoint. The internal order service can pick an inventory replica itself if it refreshes endpoints and excludes unhealthy ones.",
      ],
    },
    {
      figure: "rtt",
      title: ["Độ trễ liên vùng và xử lý lỗi mạng", "Regional latency and network failures"],
      theory: [
        "Nhiều lần gọi tuần tự qua hai vùng cộng dồn độ trễ. Đặt xử lý gần dữ liệu, phân bổ thời hạn cho mỗi lần gọi và giới hạn số lần thử lại để tránh dồn tải khi mạng lỗi.",
        "Sequential cross-region requests accumulate delay. Place compute near data, allocate per-call deadlines and bound retries to avoid amplifying network failures.",
      ],
      example: [
        "Với RTT 80 ms, ba lượt gọi tuần tự đã tốn khoảng 240 ms riêng cho đường truyền. Gom ba lần tra tồn kho vào một yêu cầu. Nếu hết hạn lúc ghi, dùng khóa chống trùng để đối soát.",
        "At an 80 ms RTT, three sequential calls cost about 240 ms on the network alone. Batch three stock lookups. Use an idempotency key to reconcile a timed-out write.",
      ],
    },
  ],
  // 03
  [
    {
      figure: "rest",
      title: ["REST API", "REST API"],
      theory: [
        "REST tổ chức tài nguyên theo URI và dùng ngữ nghĩa của phương thức HTTP. Mỗi yêu cầu mang đủ ngữ cảnh để máy chủ xử lý.",
        "REST models resources with URIs and HTTP method semantics. Each request carries the context the server needs.",
      ],
      example: [
        "Gửi POST /orders để tạo đơn, nhận 201 và địa chỉ /orders/42. Dùng GET tại địa chỉ đó để xem trạng thái.",
        "POST /orders creates an order and returns 201 with a location such as /orders/42. GET that URL to read its state.",
      ],
    },
    {
      figure: "graphql",
      title: ["GraphQL", "GraphQL"],
      theory: [
        "Client chọn các trường từ một schema có kiểu. Bộ xử lý từng trường có thể gây nhiều lần truy vấn nếu thiếu cơ chế gom nhóm.",
        "Clients select fields from a typed schema. Resolving nested fields can trigger many database calls unless batched.",
      ],
      example: [
        "Màn danh sách chỉ lấy mã và tổng tiền. Khi mở chi tiết mới lấy món và thông tin giao hàng.",
        "Request only IDs and totals for the list. Fetch items and shipping details when opening an order.",
      ],
    },
    {
      figure: "grpc",
      title: ["gRPC và Protocol Buffers", "gRPC and Protocol Buffers"],
      theory: [
        "gRPC mô tả thao tác từ xa bằng hợp đồng dịch vụ. Protobuf định nghĩa trường có số hiệu để mã hóa nhị phân và sinh mã cho nhiều ngôn ngữ.",
        "gRPC defines remote operations in a service contract. Protobuf uses numbered fields for binary encoding and cross-language code generation.",
      ],
      example: [
        "API viết bằng Go gọi ReserveStock trên dịch vụ Java. Hai nhóm dùng chung tệp .proto và tránh tái sử dụng số trường đã xóa.",
        "A Go API calls ReserveStock on a Java service. Both teams share a .proto file and avoid reusing deleted field numbers.",
      ],
    },
    {
      figure: "socket",
      title: ["WebSocket", "WebSocket"],
      theory: [
        "Một kết nối duy trì lâu cho phép hai bên chủ động gửi dữ liệu. Máy chủ phải theo dõi kết nối và xử lý khi khách kết nối lại.",
        "A persistent connection lets either side send messages. Servers manage active connections and reconnects.",
      ],
      example: [
        "Tài xế gửi vị trí và nhận thay đổi lộ trình cùng kênh. Khi kết nối lại, tải trạng thái mới nhất để bù tin bị lỡ.",
        "A courier sends location and receives route changes on one channel. Reload current state on reconnect to cover missed updates.",
      ],
    },
    {
      figure: "sse",
      title: ["Server-Sent Events (SSE)", "Server-Sent Events (SSE)"],
      theory: [
        "SSE giữ phản hồi HTTP mở để máy chủ đẩy chuỗi sự kiện văn bản về trình duyệt. Client gửi lệnh bằng yêu cầu riêng.",
        "SSE keeps an HTTP response open for a stream of text events to the browser. Client commands use separate requests.",
      ],
      example: [
        "Trang theo dõi nhận “đang giao” qua SSE. Nút hủy vẫn gọi API riêng. Lưu mã sự kiện nếu cần phát bù.",
        "The tracking page receives delivery updates via SSE. Cancellation uses a separate API. Retain event IDs for replay.",
      ],
    },
    {
      figure: "webhook",
      title: ["Webhook", "Webhook"],
      theory: [
        "Webhook là yêu cầu HTTP gửi tới địa chỉ đã đăng ký khi một sự kiện xảy ra. Bên nhận có thể nhận một sự kiện nhiều lần.",
        "A webhook sends an HTTP request to a registered URL when an event occurs. Delivery may be repeated.",
      ],
      example: [
        "Khi nhận báo thanh toán, xác minh chữ ký và ghi nhận mã sự kiện cùng lần cập nhật đơn để tránh xử lý trùng.",
        "Verify a payment notification’s signature and record the event ID with the order update to prevent duplicate handling.",
      ],
    },
    {
      figure: "polling",
      title: ["Polling và long polling", "Polling and long polling"],
      theory: [
        "Polling hỏi lại theo chu kỳ. Long polling giữ yêu cầu đến khi có thay đổi hoặc hết hạn, sau đó khách mở yêu cầu mới.",
        "Polling checks periodically. Long polling holds a request until data arrives or it times out, then the client reconnects.",
      ],
      example: [
        "1.000 khách hỏi mỗi 5 giây tạo trung bình 200 RPS kể cả khi đơn đứng yên. Long polling giảm lần hỏi rỗng nhưng giữ kết nối.",
        "1,000 clients polling every five seconds average 200 RPS even with no changes. Long polling trades empty checks for open connections.",
      ],
    },
    {
      figure: "async",
      title: ["Đồng bộ và bất đồng bộ", "Synchronous and asynchronous calls"],
      theory: [
        "Gọi đồng bộ chờ kết quả trước khi tiếp tục. Xử lý bất đồng bộ tách lúc tiếp nhận khỏi lúc hoàn tất nên cần cách báo kết quả và lỗi.",
        "Synchronous calls wait for results. Asynchronous work separates acceptance from completion and needs a way to report success or failure.",
      ],
      example: [
        "Chờ giữ hàng thành công trước khi xác nhận đơn. Gửi email sau qua hàng đợi để khách không phải chờ.",
        "Wait for a stock reservation before confirming an order. Queue the email so checkout need not wait for it.",
      ],
    },
    {
      figure: "cursor",
      title: ["Hợp đồng API, phân trang và phiên bản", "API contracts, pagination and versioning"],
      theory: [
        "Hợp đồng quy định dữ liệu vào, phản hồi và lỗi. Phân trang theo con trỏ cần thứ tự ổn định. Đổi phiên bản khi thay đổi phá vỡ hợp đồng cũ.",
        "A contract defines inputs, responses and errors. Cursor pagination requires stable ordering. Version incompatible changes.",
      ],
      example: [
        "Sắp lịch sử theo thời gian rồi mã đơn để phân biệt hai đơn cùng giây. Trả con trỏ cho trang 20 đơn kế tiếp.",
        "Sort by time and then order ID to break ties. Return a cursor for the next 20 orders.",
      ],
    },
    {
      figure: "version",
      title: ["Tương thích ngược", "Backward compatibility"],
      theory: [
        "Phiên bản mới cần giữ hành vi mà client cũ dựa vào. Thêm trường tùy chọn thường dễ triển khai hơn đổi kiểu hoặc ý nghĩa trường cũ.",
        "A new release preserves behavior old clients rely on. Adding optional fields is often easier than changing existing types or semantics.",
      ],
      example: [
        "Thêm totalCents và giữ total trong giai đoạn chuyển đổi. Đổi đơn vị trực tiếp có thể khiến app cũ hiển thị sai gấp 100 lần.",
        "Add totalCents alongside total during migration. A silent unit change could make old apps display 100 times the price.",
      ],
    },
    {
      figure: "idempotency",
      title: ["Idempotency · Gửi lại an toàn", "Idempotency"],
      theory: [
        "Lặp lại cùng một thao tác có hiệu ứng dự kiến như thực hiện một lần. Với POST, lưu khóa theo khách và nội dung yêu cầu, xử lý cả hai lần gửi đồng thời.",
        "Repeating an operation has the same intended effect as doing it once. For POST, scope a key to the customer, bind it to the payload and handle concurrent retries.",
      ],
      example: [
        "Khi mất phản hồi, gửi lại cùng khóa để nhận đơn 42. Từ chối nếu dùng khóa đó cho giỏ khác. Lần mua mới dùng khóa mới.",
        "After a lost response, retry with the same key to recover order 42. Reject a changed cart under that key. Use a fresh key for a new purchase.",
      ],
    },
  ],
  // 04
  [
    {
      figure: "sql",
      title: ["SQL và NoSQL", "SQL and NoSQL"],
      theory: [
        "Cơ sở dữ liệu quan hệ dùng bảng, ràng buộc và phép nối. NoSQL gồm nhiều mô hình như tài liệu, khóa–giá trị và đồ thị. Hãy xét truy vấn và mức nhất quán từng hệ hỗ trợ.",
        "Relational stores use tables, constraints and joins. NoSQL includes document, key-value and graph models. Compare the queries and consistency guarantees each supports.",
      ],
      example: [
        "Đơn, món và thanh toán có quan hệ rõ nên bắt đầu bằng SQL. Giỏ tạm tra theo mã phiên có thể dùng kho khóa–giá trị.",
        "Start with SQL for orders, items and payments. A temporary cart retrieved by session ID may fit a key-value store.",
      ],
    },
    {
      figure: "model",
      title: ["Mô hình dữ liệu và kiểu truy cập", "Data models and access patterns"],
      theory: [
        "Liệt kê ai đọc, ghi, lọc và sắp xếp theo trường nào. Từ đó xác định thực thể, quan hệ và khóa truy vấn thường dùng.",
        "List who reads, writes, filters and sorts by each field. Use those patterns to identify entities, relationships and lookup keys.",
      ],
      example: [
        "Khách xem các đơn gần nhất theo mã khách. Bếp cần các món chưa làm theo cửa hàng. Hai truy vấn cần đường truy cập khác nhau.",
        "Customers want recent orders by customer. Kitchens want pending items by store. These queries need different access paths.",
      ],
    },
    {
      figure: "normal",
      title: ["Chuẩn hóa và phi chuẩn hóa", "Normalization and denormalization"],
      theory: [
        "Chuẩn hóa tách dữ liệu để giảm lặp và tránh cập nhật lệch. Phi chuẩn hóa lưu thêm bản sao hoặc kết quả tính trước để đọc nhanh hơn.",
        "Normalization reduces repetition and conflicting updates. Denormalization stores copies or precomputed results to accelerate reads.",
      ],
      example: [
        "Lưu thông tin cửa hàng ở một nơi. Nếu lưu sẵn tổng tiền trên đơn, cập nhật nó cùng giao dịch mỗi khi sửa món.",
        "Keep store details in one place. If the order stores a precomputed total, update it in the same transaction as line items.",
      ],
    },
    {
      figure: "index",
      title: ["Index và tối ưu truy vấn", "Indexes and query plans"],
      theory: [
        "Chỉ mục giúp tìm hàng hoặc đọc theo thứ tự mà không cần quét toàn bảng. Mỗi chỉ mục tốn dung lượng và thêm việc khi ghi. Kiểm tra kế hoạch bằng EXPLAIN.",
        "An index can locate rows or supply an order without a full scan. Each index consumes space and adds write work. Inspect plans with EXPLAIN.",
      ],
      example: [
        "Thử chỉ mục (customer_id, created_at, id) cho 20 đơn gần nhất của một khách. So sánh số hàng phải đọc trước và sau.",
        "Try (customer_id, created_at, id) for a customer’s 20 latest orders. Compare rows read before and after.",
      ],
    },
    {
      figure: "acid",
      title: ["Giao dịch ACID", "ACID transactions"],
      theory: [
        "Atomicity đảm bảo cùng thành công hoặc cùng hủy. Consistency giữ các ràng buộc. Isolation kiểm soát ảnh hưởng giữa giao dịch. Durability giữ dữ liệu đã cam kết sau sự cố.",
        "Atomicity makes changes all-or-nothing. Consistency preserves invariants. Isolation controls interference. Durability preserves committed changes after failures.",
      ],
      example: [
        "Trừ kho có điều kiện và ghi đơn trong cùng giao dịch. Nếu không còn hàng, hủy cả giao dịch. Lời gọi ngân hàng ngoài hệ thống cần cơ chế riêng.",
        "Conditionally decrement stock and insert the order together. Abort if stock runs out. An external bank call needs separate coordination.",
      ],
    },
    {
      figure: "isolation",
      title: ["Mức cô lập giao dịch", "Transaction isolation levels"],
      theory: [
        "Read Uncommitted có thể đọc dữ liệu chưa cam kết ở một số hệ. Trong PostgreSQL, Read Committed lấy ảnh chụp mới mỗi lệnh, Repeatable Read giữ ảnh chụp ổn định và Serializable đảm bảo kết quả tương đương chạy tuần tự.",
        "Some engines allow dirty reads at Read Uncommitted. PostgreSQL takes a snapshot per statement at Read Committed, keeps one at Repeatable Read and enforces serial outcomes at Serializable.",
      ],
      example: [
        "Hai giao dịch cùng kiểm tra giới hạn phiếu giảm giá rồi cùng ghi. Với Serializable, chuẩn bị chạy lại toàn bộ giao dịch nếu bị hủy do xung đột.",
        "Two transactions check a coupon limit and then insert uses. At Serializable, retry the entire transaction if a serialization conflict aborts it.",
      ],
    },
    {
      figure: "locking",
      title: ["Khóa lạc quan và bi quan", "Optimistic and pessimistic locking"],
      theory: [
        "Cách lạc quan chỉ ghi nếu phiên bản vẫn khớp. Cách bi quan khóa bản ghi trước khi sửa, buộc bên cạnh tranh chờ hoặc bỏ cuộc.",
        "Optimistic updates check a version at write time. Pessimistic locking acquires a lock first, making competing writers wait or give up.",
      ],
      example: [
        "Dùng phiên bản khi khách sửa giỏ ít xung đột. Với suất cuối, có thể khóa dòng tồn kho trong giao dịch ngắn và kiểm tra lại số lượng.",
        "Use a version for low-contention cart edits. For the last item, lock the stock row briefly and recheck quantity.",
      ],
    },
    {
      figure: "mvcc",
      title: ["MVCC và truy cập đồng thời", "MVCC and concurrency"],
      theory: [
        "MVCC giữ nhiều phiên bản của một dòng. Giao dịch đọc phiên bản phù hợp với ảnh chụp của mình, giảm việc đọc phải chờ ghi. Các lần ghi vẫn có thể xung đột.",
        "MVCC keeps several row versions. Readers see versions visible to their snapshot, reducing waits on writes. Writers can still conflict.",
      ],
      example: [
        "Báo cáo có thể thấy đơn ở trạng thái cũ khi thanh toán đang cập nhật. Báo cáo kéo dài có thể khiến hệ phải giữ phiên bản cũ lâu hơn.",
        "A report may see the previous order state during payment. A long-running snapshot can delay cleanup of old versions.",
      ],
    },
    {
      figure: "pool",
      title: ["Nhóm kết nối database", "Database connection pooling"],
      theory: [
        "Pool cho nhiều yêu cầu mượn và trả kết nối sẵn có. Giới hạn tổng kết nối trên tất cả máy ứng dụng theo khả năng của database.",
        "A pool lends and reuses open connections. Size the combined pools across application instances to fit the database budget.",
      ],
      example: [
        "10 máy × 20 kết nối có thể dùng 200 kết nối. Nếu database chỉ dành 100 cho API, giảm pool và giới hạn thời gian chờ.",
        "Ten instances with 20 connections each could use 200. With a budget of 100 for the API, shrink pools and bound wait times.",
      ],
    },
    {
      figure: "objects",
      title: ["Object, block và file storage", "Object, block and file storage"],
      theory: [
        "Object storage truy xuất đối tượng qua khóa. Block storage cung cấp các khối như ổ đĩa. File storage tổ chức tệp thành thư mục với thao tác trên đường dẫn.",
        "Object storage addresses objects by key. Block storage exposes disk-like blocks. File storage organizes files in directories accessed by path.",
      ],
      example: [
        "Lưu ảnh món ăn theo khóa, đặt dữ liệu database trên ổ khối và dùng thư mục chung nếu phần mềm xuất báo cáo cần hệ tệp.",
        "Use object keys for menu photos, block volumes for database files and a shared filesystem for legacy report exporters.",
      ],
    },
    {
      figure: "inverted",
      title: ["Tìm kiếm toàn văn và chỉ mục đảo", "Full-text search and inverted indexes"],
      theory: [
        "Chỉ mục đảo ánh xạ mỗi từ đã xử lý tới danh sách tài liệu chứa từ đó. Giao hoặc hợp các danh sách để tìm kết quả rồi xếp hạng.",
        "An inverted index maps processed terms to documents containing them. Intersect or combine posting lists, then rank matches.",
      ],
      example: [
        "Tìm “cà phê sữa” bằng cách lấy giao của danh sách món chứa “cà phê” và danh sách chứa “sữa”. Dùng thông tin vị trí nếu muốn khớp đúng thứ tự.",
        "For “iced coffee”, intersect the lists for both words. Use term positions if the phrase must match in order.",
      ],
    },
  ],
  // 05
  [
    {
      figure: "replicate",
      title: ["Sao chép dữ liệu", "Database replication"],
      theory: [
        "Replication duy trì các bản sao của cùng dữ liệu. Đồng bộ chờ xác nhận từ bản sao theo cấu hình. Bất đồng bộ trả sớm hơn nhưng có thể mất ghi mới khi chuyển máy.",
        "Replication maintains copies of the same data. Synchronous writes wait for configured acknowledgements. Asynchronous writes return sooner but risk recent changes on failover.",
      ],
      example: [
        "Chọn mức xác nhận cho đơn đã thu tiền theo lượng dữ liệu chấp nhận mất. Bản sao cũng nhận lệnh xóa nhầm nên vẫn cần backup.",
        "Choose acknowledgements for paid orders based on tolerable loss. Accidental deletes replicate too, so keep backups.",
      ],
    },
    {
      figure: "lag",
      title: ["Bản sao đọc và độ trễ", "Read replicas and replication lag"],
      theory: [
        "Read replica chia tải đọc. Khoảng cách giữa lúc dữ liệu được ghi ở máy chính và lúc bản sao áp dụng xong gọi là replication lag.",
        "Read replicas share query load. Replication lag is the delay between a primary write and its application on a replica.",
      ],
      example: [
        "Khách vừa thanh toán có thể thấy “chưa trả”. Đọc từ máy chính ngay sau ghi hoặc chờ bản sao bắt kịp phiên bản cần thiết.",
        "A fresh payment may still look unpaid. Read from the primary after a write or wait for the replica to reach that version.",
      ],
    },
    {
      figure: "shard",
      title: ["Partitioning và sharding", "Partitioning and sharding"],
      theory: [
        "Partitioning chia dữ liệu thành phần nhỏ theo quy tắc. Sharding phân các phần theo hàng lên nhiều máy, tăng khả năng ghi nhưng khiến truy vấn nhiều phần phức tạp hơn.",
        "Partitioning divides data by a rule. Sharding places horizontal partitions on separate nodes, scaling writes while complicating cross-shard queries.",
      ],
      example: [
        "Chia đơn theo tháng để dọn dữ liệu cũ. Khi một máy hết khả năng ghi, cân nhắc chia theo cửa hàng trên nhiều máy.",
        "Partition orders by month for retention. When one machine hits its write limit, consider sharding stores across nodes.",
      ],
    },
    {
      figure: "shardkey",
      title: ["Chọn shard key", "Choosing a shard key"],
      theory: [
        "Khóa phân mảnh quyết định nơi lưu mỗi hàng. Khóa tốt dàn đều tải và đặt dữ liệu thường truy vấn cùng nhau ở gần nhau.",
        "A shard key determines row placement. A good key spreads load and keeps data queried together on the same shard.",
      ],
      example: [
        "Theo customer_id thì xem lịch sử dễ, nhưng báo cáo của một cửa hàng có thể phải hỏi mọi shard.",
        "Sharding by customer_id keeps history local, but store reports may need to query every shard.",
      ],
    },
    {
      figure: "hash",
      title: ["Consistent hashing", "Consistent hashing"],
      theory: [
        "Đặt khóa và máy trên cùng vòng băm. Mỗi khóa thuộc máy kế tiếp theo chiều đã chọn. Thêm máy chỉ chuyển một phần khóa, các nút ảo giúp chia đều hơn.",
        "Place keys and servers on a hash ring. Assign each key to the next server. Adding a server moves only part of the keyspace. Virtual nodes improve balance.",
      ],
      example: [
        "Chèn máy cache C giữa A và B. Các khóa nằm sau A đến C chuyển từ B sang C, phần còn lại giữ nguyên.",
        "Insert cache C between A and B. Keys after A through C move from B to C while the rest stay put.",
      ],
    },
    {
      figure: "hot",
      title: ["Phân vùng nóng và cân bằng lại", "Hot partitions and rebalancing"],
      theory: [
        "Một phân vùng nóng nhận tải vượt khả năng dù cụm còn dư. Chuyển phân vùng để cân bằng máy hoặc chia nhỏ nếu riêng phân vùng đã quá lớn.",
        "A hot partition overloads one node despite spare cluster capacity. Move partitions to balance nodes or split an oversized partition.",
      ],
      example: [
        "Một quán nổi tiếng chiếm nửa số đơn. Chia đơn của quán theo nhóm mã đơn và chấp nhận gom nhiều nhóm khi báo cáo.",
        "A popular store gets half the orders. Split its orders into ID buckets and merge the buckets for reports.",
      ],
    },
    {
      figure: "localcache",
      title: ["Cache cục bộ và phân tán", "Local and distributed caches"],
      theory: [
        "Cache cục bộ nằm trong tiến trình, đọc nhanh nhưng mỗi máy giữ một bản riêng. Cache phân tán chia sẻ dữ liệu qua mạng và cần xử lý khi mất kết nối.",
        "Process-local caches avoid a network hop but duplicate data. Distributed caches share entries over the network and need failure handling.",
      ],
      example: [
        "Lưu danh mục ít đổi trên từng máy. Với thực đơn thay đổi thường xuyên, cache chung giúp giảm số bản cần làm mới.",
        "Keep stable categories locally. A shared menu cache reduces the number of copies to refresh when items change.",
      ],
    },
    {
      figure: "cache",
      title: ["Cache-aside, write-through và write-behind", "Cache-aside, write-through and write-behind"],
      theory: [
        "Cache-aside đọc nguồn khi trượt cache rồi lưu kết quả. Write-through ghi xuống nguồn trước khi báo thành công. Write-behind ghi xuống nguồn sau nên có rủi ro mất dữ liệu chưa ghi.",
        "Cache-aside fills misses from storage. Write-through persists before acknowledging. Write-behind persists later and risks losing buffered changes.",
      ],
      example: [
        "Dùng cache-aside cho thực đơn. Lượt xem có thể gom ghi sau nếu chấp nhận mất một phần. Đơn đã trả tiền cần ghi bền trước khi xác nhận.",
        "Load menus on misses. Batch view counts if some loss is acceptable. Persist paid orders before confirmation.",
      ],
    },
    {
      figure: "ttl",
      title: ["TTL và chính sách loại bỏ", "TTL and eviction"],
      theory: [
        "TTL giới hạn thời gian dùng một bản cache. Khi hết chỗ, LRU ưu tiên bỏ mục lâu chưa dùng, LFU ưu tiên bỏ mục ít được dùng.",
        "TTL limits entry lifetime. Under memory pressure LRU evicts least recently used entries, while LFU targets least frequently used entries.",
      ],
      example: [
        "Thực đơn có TTL 60 giây vẫn có thể bị đẩy ra sau 10 giây khi thiếu bộ nhớ. Luôn xử lý trường hợp không tìm thấy.",
        "A menu with a 60-second TTL may be evicted after ten seconds under memory pressure. Always handle misses.",
      ],
    },
    {
      figure: "invalidate",
      title: ["Làm mất hiệu lực cache", "Cache invalidation and consistency"],
      theory: [
        "Khi nguồn thay đổi, xóa hoặc thay bản cache. Một yêu cầu đọc cũ có thể ghi lại dữ liệu lỗi thời sau khi xóa. Kiểm tra phiên bản để tránh ghi đè dữ liệu mới.",
        "Invalidate or replace cached values when the source changes. An older in-flight read can repopulate stale data. Version checks help prevent stale overwrites.",
      ],
      example: [
        "Khi quán đổi giá, xóa cache sau khi ghi thành công. Kiểm tra giá từ nguồn lúc khách xác nhận mua.",
        "Invalidate menu data after committing a price change. Recheck the authoritative price at checkout.",
      ],
    },
    {
      figure: "stampede",
      title: ["Cache stampede và hot key", "Cache stampede and hot keys"],
      theory: [
        "Stampede xảy ra khi nhiều yêu cầu cùng nạp lại dữ liệu hết hạn. Hot key là một khóa nhận quá nhiều truy cập kể cả khi cache còn hạn.",
        "A stampede occurs when many requests refill an expired entry at once. A hot key attracts heavy traffic even while cached.",
      ],
      example: [
        "Gộp các lần tải thực đơn cùng khóa thành một lần đọc nguồn. Nếu chính máy cache quá tải, thêm bản cục bộ ngắn hạn.",
        "Coalesce concurrent menu misses into a single read. If the cache node itself is overloaded, add short-lived local copies.",
      ],
    },
    {
      figure: "redisIntro",
      title: ["Redis · Kho dữ liệu trong RAM", "Redis · In-memory data store"],
      theory: [
        "Redis lưu giá trị theo khóa trong RAM. Mỗi giá trị có thể là một cấu trúc dữ liệu với các lệnh thao tác ngay trên máy chủ. Chọn kiểu dữ liệu theo câu hỏi ứng dụng cần trả lời và xác định dữ liệu nào có thể dựng lại nếu mất.",
        "Redis stores values by key in memory. A value can be a data structure with operations executed on the server. Choose a type based on the question the app needs to answer and decide which data can be rebuilt after a loss.",
      ],
      example: [
        "Khách mở món số 42. Nếu Redis có giá 45.000 đồng, API trả ngay giá hiển thị. Khi đặt đơn, hệ thống vẫn xác nhận giá hiện tại từ nguồn chính.",
        "A buyer opens item 42. Redis has a display price of 45,000 VND, so the API returns it immediately. Checkout still verifies the current price against the authoritative source.",
      ],
      ref: ["Hello Interview · Redis", "https://www.hellointerview.com/learn/system-design/deep-dives/redis"],
      series: "Redis",
      commands: [["GET price:42", "45000"]],
      comparison: {
        prompt: ["Giá có trong cache không?", "Is the price cached?"],
        options: [
          ["Có · Hit", "Hit"],
          ["Không · Miss", "Miss"],
        ],
        figure: "redisMiss",
        example: [
          "GET không tìm thấy giá. API đọc 45.000 đồng từ database, ghi lại vào Redis với TTL 60 giây rồi trả cho khách. Lượt đọc tiếp theo có thể trúng cache.",
          "GET finds no price. The API reads 45,000 VND from the database, caches it for 60 seconds and responds. The next request can hit the cache.",
        ],
        commands: [
          ["GET price:42", "(nil)"],
          ["SET price:42 45000 EX 60", "OK"],
          ["GET price:42", "45000"],
        ],
      },
    },
    {
      figure: "redisTypes",
      title: ["String, Hash, List và Set", "Strings, hashes, lists and sets"],
      theory: [
        "String giữ một giá trị hoặc bộ đếm. Hash nhóm nhiều trường dưới một khóa. List giữ thứ tự và cho phép phần tử lặp. Set loại phần tử trùng và hỗ trợ phép giao, hợp, hiệu.",
        "A string holds a value or counter. A hash groups fields under one key. A list preserves order and duplicates. A set stores unique members and supports intersection, union and difference.",
      ],
      example: [
        "Dùng Hash để lưu số lượng từng món trong giỏ. Dùng Set cho danh sách yêu thích, vì bấm thích món 42 hai lần vẫn chỉ thêm một món.",
        "Use a hash for item quantities in a cart. Use a set for favorites because liking item 42 twice should add just one item.",
      ],
      ref: ["Redis · Data types", "https://redis.io/docs/latest/develop/data-types/"],
      series: "Redis",
      commands: [
        ["HSET cart:7 item:42 2", "1"],
        ["HGET cart:7 item:42", "2"],
        ["SADD likes:7 42 42", "1"],
      ],
    },
    {
      figure: "redisCommands",
      title: ["Lệnh, RESP và bộ đếm nguyên tử", "Commands, RESP and atomic counters"],
      theory: [
        "Client mã hóa lệnh và đối số theo giao thức RESP. Với INCR, Redis thực hiện cả đọc, tăng và ghi trong một lệnh nguyên tử. Nếu tách thành GET và SET, hai client có thể cùng đọc giá trị cũ rồi ghi đè nhau.",
        "A client encodes commands and arguments using RESP. INCR reads, increments and writes a counter atomically. Separate GET and SET calls can lose an update when two clients read the same old value.",
      ],
      example: [
        "Hai lượt xem cùng tới khi bộ đếm là 8. Hai lần INCR lần lượt trả 9 và 10. Nếu cả hai client tự tính 8 + 1, chúng có thể cùng ghi 9.",
        "Two views arrive with the counter at eight. Two INCR calls return nine and ten. If each client computes eight plus one locally, both may write nine.",
      ],
      ref: ["Redis · RESP", "https://redis.io/docs/latest/develop/reference/protocol-spec/"],
      series: "Redis",
      commands: [
        ["SET views:42 8", "OK"],
        ["INCR views:42", "9"],
        ["INCR views:42", "10"],
      ],
    },
    {
      figure: "redisPipeline",
      title: ["Pipelining và độ trễ mạng", "Pipelining and network latency"],
      theory: [
        "Pipelining cho phép gửi nhiều lệnh trước khi chờ phản hồi. Nó giảm số lượt chờ mạng. Các lệnh vẫn có thể xen kẽ với client khác, nên cần thao tác nguyên tử riêng nếu các bước phụ thuộc nhau.",
        "Pipelining sends multiple commands before waiting for replies. It reduces network waits. Other clients can still interleave commands, so dependent operations may need a separate atomic mechanism.",
      ],
      example: [
        "Với RTT giả định 2 ms, mười lệnh đọc tuần tự tốn khoảng 20 ms chờ mạng. Gửi cả nhóm qua một kết nối có thể giảm phần này xuống gần 2 ms. Đo thêm thời gian xử lý và kích thước phản hồi.",
        "At an assumed 2 ms RTT, ten sequential reads spend about 20 ms waiting on the network. One batch on a connection may bring this near 2 ms. Measure execution time and payload size as well.",
      ],
      ref: ["Redis · Pipelining", "https://redis.io/docs/latest/develop/using-commands/pipelining/"],
      series: "Redis",
    },
    {
      figure: "redisPersistence",
      title: ["Độ bền dữ liệu với RDB và AOF", "Persistence with RDB and AOF"],
      theory: [
        "RDB lưu ảnh chụp dữ liệu từng thời điểm. AOF ghi lại thao tác thay đổi để phát lại khi khởi động. Đồng bộ xuống đĩa thường xuyên hơn thu hẹp khoảng dữ liệu có thể mất và làm tăng chi phí ghi.",
        "RDB takes point-in-time snapshots. AOF logs mutations for recovery on restart. More frequent disk synchronization shrinks the potential loss window at the cost of additional write work.",
      ],
      example: [
        "Nếu chỉ có bản chụp lúc 12 giờ và máy hỏng sau 5 phút, giỏ mới tạo trong khoảng đó có thể mất. Với AOF everysec, vẫn có thể mất các lần ghi gần nhất. Lưu biên nhận thanh toán ở kho đáp ứng yêu cầu độ bền.",
        "If the last snapshot was at noon and a machine fails five minutes later, newly created carts may disappear. AOF everysec can still lose recent writes. Keep payment receipts in a store meeting their durability requirements.",
      ],
      ref: [
        "Redis · Persistence",
        "https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/",
      ],
      series: "Redis",
    },
    {
      figure: "redisHA",
      title: ["Primary, replica và failover", "Primary, replica and failover"],
      theory: [
        "Một node dễ vận hành nhưng tạo điểm lỗi duy nhất. Có thể thêm replica và dùng Sentinel để giám sát, chuyển vai trò khi primary lỗi trong mô hình không phân mảnh. Sao chép mặc định bất đồng bộ nên bản sao có thể chậm hơn.",
        "A single node is simple but creates one point of failure. In an unsharded deployment, replicas and Sentinel provide monitoring and failover. Replication is asynchronous by default, so a replica can lag.",
      ],
      example: [
        "Primary báo đã lưu giá mới rồi dừng trước khi replica nhận dữ liệu. Replica lên thay có thể trả giá cũ. Đọc từ replica giúp chia tải khi ứng dụng chấp nhận độ trễ này.",
        "The primary acknowledges a price change and stops before it reaches the replica. After promotion, the replica may serve the older price. Read replicas help when this lag is acceptable.",
      ],
      ref: [
        "Redis · Replication",
        "https://redis.io/docs/latest/operate/oss_and_stack/management/replication/",
      ],
      series: "Redis",
    },
    {
      figure: "redisCluster",
      title: ["Redis Cluster và 16.384 hash slot", "Redis Cluster and 16,384 hash slots"],
      theory: [
        "Redis Cluster gán mỗi khóa vào một trong 16.384 slot. Client biết node nào quản lý mỗi slot. Khi phân phối lại slot, phản hồi MOVED báo đích mới. ASK chỉ hướng dẫn chuyển tạm yêu cầu đang xử lý trong lúc di chuyển.",
        "Redis Cluster assigns keys to 16,384 slots. The client maps each slot to its owner. MOVED indicates a new destination. ASK redirects a single request temporarily during migration.",
      ],
      example: [
        "Nếu slot chứa price:42 chuyển từ A sang B, client nhận MOVED từ A rồi gửi lại lệnh đến B và cập nhật bản đồ. Thêm máy chỉ giúp khi chuyển một phần slot cho máy mới.",
        "When the slot for price:42 moves from A to B, the client follows MOVED to B and refreshes its map. Adding a node helps once some slots are assigned to it.",
      ],
      ref: [
        "Redis · Cluster specification",
        "https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/",
      ],
      series: "Redis",
    },
    {
      figure: "redisTags",
      title: ["Hash tag và lỗi CROSSSLOT", "Hash tags and CROSSSLOT"],
      theory: [
        "Nhiều lệnh thao tác trên nhiều khóa trong Redis Cluster yêu cầu các khóa thuộc cùng slot. Hash tag cho phép dùng phần tên nằm giữa cặp ngoặc nhọn hợp lệ để chọn slot. Gom quá nhiều khóa vào cùng tag dễ làm lệch tải.",
        "Many multi-key commands in Redis Cluster require all keys to occupy one slot. A hash tag uses the text inside a valid pair of braces to select it. Overusing one tag concentrates load.",
      ],
      example: [
        "Giá tạm tính và mã giảm giá cùng giỏ 7 dùng chung {7}. MGET đọc cả hai trên cùng node. Tránh dùng một tag chung cho mọi giỏ hàng.",
        "Cart 7’s subtotal and coupon share {7}. MGET can read both on one node. Avoid a single global tag for all carts.",
      ],
      ref: ["Redis · Hash tags", "https://redis.io/docs/latest/operate/oss_and_stack/reference/cluster-spec/"],
      series: "Redis",
      commands: [
        ["MSET cart:{7}:sum 90000 cart:{7}:off 5000", "OK"],
        ["MGET cart:{7}:sum cart:{7}:off", "90000, 5000"],
      ],
    },
    {
      figure: "redisTTL",
      title: ["Cache-aside, TTL và chính sách loại bỏ", "Cache-aside, TTL and eviction"],
      theory: [
        "Ứng dụng đọc Redis trước. Khi không tìm thấy khóa, nó đọc nguồn rồi lưu kết quả có hạn dùng. TTL giới hạn thời gian tồn tại. Khi chạm maxmemory, chính sách như allkeys-lru có thể loại khóa ít được dùng gần đây trước hạn.",
        "Read Redis first. On a miss, fetch from the source and populate the cache with an expiry. TTL bounds entry lifetime. Under maxmemory pressure, a policy such as allkeys-lru can evict a key earlier based on recent use.",
      ],
      example: [
        "Giá hiển thị sống tối đa 60 giây trong cache. Xóa khóa sau khi cập nhật giá trong database. Nếu nhiều yêu cầu cùng trượt, gộp việc nạp lại theo mã món.",
        "Cache the display price for up to 60 seconds. Delete the key after committing a price change. Coalesce concurrent misses by item ID.",
      ],
      ref: ["Key eviction", "https://redis.io/docs/latest/reference/eviction/"],
      series: "Redis",
      commands: [
        ["SET price:42 45000 EX 60", "OK"],
        ["DEL price:42", "1"],
        ["GET price:42", "(nil)"],
      ],
    },
    {
      figure: "redisLock",
      title: ["Khóa phân tán với SET NX PX", "Distributed locks with SET NX PX"],
      theory: [
        "NX chỉ tạo khóa khi chưa tồn tại. PX đặt thời hạn theo mili giây. Dùng token riêng mỗi lần lấy khóa, sau đó kiểm tra token và xóa trong một thao tác nguyên tử. Worker bị treo có thể tiếp tục sau khi khóa hết hạn.",
        "NX creates a key only if absent. PX sets a lease in milliseconds. Use a unique owner token per acquisition and compare it before deleting in one atomic operation. A paused worker may resume after expiry.",
      ],
      example: [
        "Hai worker cùng nạp thực đơn. A lấy khóa trước, B chờ rồi đọc lại cache. Nếu A chậm và B đã lấy khóa mới, A không được xóa khóa của B. Với suất cuối cùng, vẫn cần kiểm tra và trừ kho nguyên tử ở nguồn.",
        "Two workers refill a menu. A wins and B waits to read the result. If A stalls and B acquires a new lease, A must not delete B’s key. Enforce the last-item stock constraint atomically at the source.",
      ],
      ref: [
        "Redis · Distributed locks",
        "https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/",
      ],
      series: "Redis",
      commands: [
        ["SET lock:42 token-A NX PX 5000", "OK"],
        ["SET lock:42 token-B NX PX 5000", "(nil)"],
      ],
    },
    {
      figure: "redisTop",
      title: ["Bảng xếp hạng với Sorted Set", "Leaderboards with sorted sets"],
      theory: [
        "Sorted Set giữ mỗi thành viên một lần và sắp theo điểm. ZADD đặt điểm, ZINCRBY tăng điểm và ZRANGE với REV đọc từ cao xuống thấp. Khi điểm bằng nhau, thứ tự thành viên quyết định vị trí.",
        "A sorted set stores each member once and orders members by score. ZADD sets scores, ZINCRBY adds to them and ZRANGE with REV reads highest first. Member ordering breaks ties.",
      ],
      example: [
        "Phở có 8 đơn, cơm có 9. Khi phở thêm 3 đơn, điểm lên 11 và vượt cơm. Nếu cùng một sự kiện được giao hai lần, cần lọc trùng trước khi cộng.",
        "Pho starts with eight orders and rice has nine. Three more orders move pho to eleven and into first place. Deduplicate repeated order events before adding points.",
      ],
      ref: ["Redis · Sorted sets", "https://redis.io/docs/latest/develop/data-types/sorted-sets/"],
      series: "Redis",
      commands: [
        ["ZADD top:7 8 pho 9 rice", "2"],
        ["ZINCRBY top:7 3 pho", "11"],
        ["ZRANGE top:7 0 1 REV WITHSCORES", "pho 11, rice 9"],
      ],
    },
    {
      figure: "redisLimit",
      title: ["Giới hạn tần suất với INCR và EXPIRE", "Rate limiting with INCR and EXPIRE"],
      theory: [
        "Với cửa sổ cố định, ghép mã khách và khoảng thời gian vào khóa. Dùng Lua để tăng bộ đếm và đặt hạn dùng lần đầu một cách nguyên tử. Hai đợt yêu cầu sát ranh giới có thể vượt mức mong muốn trong một khoảng trượt.",
        "For a fixed window, put the customer ID and time bucket in the key. Increment and set the initial expiry atomically with Lua. Bursts on either side of a boundary can exceed the intended rolling limit.",
      ],
      example: [
        "Cho phép 3 yêu cầu mỗi phút. Khách gửi 3 lần lúc 12:00:59 và 3 lần lúc 12:01:00. Nếu cần giới hạn trong mọi khoảng 60 giây, cân nhắc Sorted Set chứa thời điểm của từng yêu cầu với ID riêng.",
        "Allow three requests per minute. A customer sends three at 12:00:59 and another three at 12:01:00. For a rolling 60-second limit, consider a sorted set of timestamps with unique request IDs.",
      ],
      ref: ["Redis · INCR · Rate limiter", "https://redis.io/docs/latest/commands/incr/"],
      series: "Redis",
    },
    {
      figure: "redisGeo",
      title: ["Tìm tài xế gần nhất với GEOSEARCH", "Nearby drivers with GEOSEARCH"],
      theory: [
        "GEOADD lưu kinh độ, vĩ độ và mã thành viên. GEOSEARCH tìm theo bán kính hoặc hình chữ nhật, có thể sắp xếp theo khoảng cách. Vị trí cũ cần được cập nhật hoặc loại bỏ khi tài xế ngừng hoạt động.",
        "GEOADD stores longitude, latitude and member ID. GEOSEARCH can filter by radius or box and sort by distance. Refresh or remove stale driver positions.",
      ],
      example: [
        "Tìm tài xế trong bán kính 2 km quanh quán, rồi dùng thời gian đi đường để chọn. Tài xế gần nhất theo đường chim bay có thể ở bên kia sông.",
        "Shortlist drivers within two kilometers of the restaurant, then compare travel times. The closest driver by geographic distance may be across a river.",
      ],
      ref: ["Redis · GEOSEARCH", "https://redis.io/docs/latest/commands/geosearch/"],
      series: "Redis",
      commands: [
        ["GEOADD drivers 106.713 10.78 D7 106.726 10.78 D8", "2"],
        ["GEOSEARCH drivers FROMLONLAT 106.701 10.78 BYRADIUS 2 km ASC", "D7"],
      ],
    },
    {
      figure: "redisStream",
      title: ["Redis Streams và lịch sử sự kiện", "Redis Streams and event sourcing"],
      theory: [
        "XADD nối một mục có ID vào Stream. XRANGE đọc lại các mục còn lưu để dựng trạng thái hoặc chạy lại báo cáo. Khi cắt lịch sử bằng XTRIM, cần biết bên đọc nào vẫn phụ thuộc vào phần sắp xóa.",
        "XADD appends an entry with an ID. XRANGE reads retained entries to rebuild state or rerun a report. Before trimming with XTRIM, check which readers still rely on the older history.",
      ],
      example: [
        "Đơn 42 đi từ tạo mới tới đã thanh toán. Dùng ID minh họa tăng dần để thấy thứ tự. Nếu phải giữ lịch sử kiểm toán lâu dài, đánh giá riêng độ bền và chi phí lưu toàn bộ sự kiện.",
        "Order 42 moves from created to paid. Explicit increasing IDs illustrate the order. Long-term auditing requires a separate assessment of durability and retention costs.",
      ],
      ref: ["Redis · Streams", "https://redis.io/docs/latest/develop/data-types/streams/"],
      series: "Redis",
      commands: [
        ["XADD order:42 1-0 status created", "1-0"],
        ["XADD order:42 2-0 status paid", "2-0"],
        ["XRANGE order:42 - +", "1-0 created, 2-0 paid"],
      ],
    },
    {
      figure: "redisGroup",
      title: ["Consumer Group, PEL và XACK", "Consumer groups, pending entries and XACK"],
      theory: [
        "Trong một consumer group, XREADGROUP giao mục cho worker và thông thường ghi vào danh sách đang chờ xác nhận (PEL). XACK gỡ mục khỏi PEL của nhóm. Worker khác có thể dùng XAUTOCLAIM nhận lại việc bị bỏ dở đủ lâu.",
        "Within a consumer group, XREADGROUP normally tracks delivered entries in a pending entries list (PEL). XACK clears the group’s pending record. Another worker can use XAUTOCLAIM to take over sufficiently idle entries.",
      ],
      example: [
        "Worker A đã gửi biên nhận nhưng dừng trước XACK. Worker B nhận lại việc và dùng mã sự kiện làm khóa chống trùng tại dịch vụ gửi. Xác nhận xong, mục vẫn có thể nằm trong Stream.",
        "Worker A sends a receipt and stops before XACK. Worker B claims the job and uses its event ID as the delivery provider’s idempotency key. Acknowledgement can leave the entry in the stream.",
      ],
      ref: ["XREADGROUP", "https://redis.io/docs/latest/commands/xreadgroup/"],
      series: "Redis",
    },
    {
      figure: "redisSub",
      title: ["Pub/Sub hay Streams?", "Pub/Sub or Streams?"],
      theory: [
        "Pub/Sub đẩy tin đến các kết nối đang đăng ký và không lưu lại cho bên ngoại tuyến. Redis Cluster hỗ trợ kênh phân mảnh qua SPUBLISH và SSUBSCRIBE. Streams cho phép đọc lại từ ID nếu các mục vẫn còn.",
        "Pub/Sub pushes messages to active subscriptions without storing an inbox for offline clients. Redis Cluster supports sharded channels through SPUBLISH and SSUBSCRIBE. Streams can replay from an ID while entries remain available.",
      ],
      example: [
        "Khi màn hình bếp mất kết nối, nó bỏ lỡ thông báo Pub/Sub. Kết nối lại thì tải danh sách đơn đang chờ từ nguồn. Kết quả 0 nghĩa là không có thuê bao nhận tin trong ví dụ này.",
        "A disconnected kitchen display misses a Pub/Sub notification. On reconnect it reloads open orders from the source. Zero below is the number of subscribers reached in this example.",
      ],
      ref: ["Redis · Pub/Sub", "https://redis.io/docs/latest/develop/pubsub/"],
      series: "Redis",
      commands: [["PUBLISH kitchen:7 order-42", "0"]],
      comparison: {
        prompt: ["Khi màn hình bếp mất mạng", "While the kitchen display is offline"],
        options: [
          ["Pub/Sub", "Pub/Sub"],
          ["Streams", "Streams"],
        ],
        figure: "redisReplay",
        example: [
          "Với Stream, bếp ghi nhớ ID 1-0. Khi kết nối lại, bếp đọc tiếp từ sau ID này và nhận đơn 42 nếu mục 2-0 chưa bị xóa.",
          "With a Stream, the kitchen saves ID 1-0. After reconnecting it reads beyond that ID and receives order 42 if entry 2-0 is still retained.",
        ],
        commands: [
          ["XADD kitchen:7 2-0 order 42", "2-0"],
          ["XREAD STREAMS kitchen:7 1-0", "2-0 · order 42"],
        ],
      },
    },
    {
      figure: "redisHot",
      title: ["Khóa nóng và phân phối tải đọc", "Hot keys and read scaling"],
      theory: [
        "Một khóa chỉ thuộc một slot dù cụm có nhiều máy. Đo tải theo khóa và node trước khi thêm shard. Có thể dùng cache cục bộ, nhân bản khóa sang các slot khác nhau hoặc cho phép đọc từ replica nếu chấp nhận độ trễ.",
        "A key belongs to one slot even in a large cluster. Measure per-key and per-node load before adding shards. Consider local caching, copies across slots or replica reads if lag is acceptable.",
      ],
      example: [
        "Giả sử món 42 nhận 9.000 lượt đọc mỗi giây. Nếu cache cục bộ phục vụ 90%, Redis còn nhận 900 lượt. Khi đổi giá, cần làm mới các bản cục bộ hoặc đặt TTL đủ ngắn.",
        "Suppose item 42 gets 9,000 reads per second. A 90% local hit rate leaves Redis with 900 reads per second. Price changes require local invalidation or a suitable short TTL.",
      ],
      ref: [
        "Redis · Client-side caching",
        "https://redis.io/docs/latest/develop/reference/client-side-caching/",
      ],
      series: "Redis",
      comparison: {
        prompt: ["Tỷ lệ đọc từ cache cục bộ", "Local cache hit rate"],
        options: [
          ["90%", "90%"],
          ["0%", "0%"],
        ],
        figure: "redisHotMiss",
        example: [
          "Không có cache cục bộ, cả 9.000 lượt đọc mỗi giây đều tới node giữ khóa. Chỉ thêm node mà không thay đổi cách phân phối khóa sẽ không chia tải này.",
          "Without local caching, all 9,000 reads per second reach one owner. Adding nodes alone leaves the single hot key on one node.",
        ],
      },
    },
    {
      figure: "redisWatch",
      series: "Redis",
      title: ["Khóa lạc quan với WATCH", "Optimistic locking with WATCH"],
      theory: [
        "WATCH theo dõi khóa trước khi đọc. MULTI bắt đầu gom lệnh và EXEC yêu cầu chạy cả nhóm. Nếu khóa được theo dõi đã thay đổi, EXEC hủy nhóm lệnh và client phải đọc lại trước khi thử tiếp.",
        "WATCH tracks a key before you read it. MULTI queues commands and EXEC asks Redis to execute them together. A change to the watched key aborts the transaction. Read the latest value before retrying.",
      ],
      example: [
        "Hai thiết bị cùng sửa số lượng món trong giỏ. A đọc được 2, rồi B đổi thành 5 trước khi A gọi EXEC. A nhận kết quả rỗng và phải tính lại từ 5 để tránh ghi đè thay đổi của B.",
        "Two devices edit the same cart. A reads two items. B changes the count to five before A calls EXEC. A gets a null result and recomputes from five to preserve B’s edit.",
      ],
      commands: [
        ["WATCH qty:7", "OK"],
        ["GET qty:7", "2"],
        ["MULTI", "OK"],
        ["SET qty:7 3", "QUEUED"],
        ["EXEC", "(nil)"],
      ],
      ref: ["Redis · Transactions", "https://redis.io/docs/latest/develop/using-commands/transactions/"],
    },
    {
      figure: "redisBloom",
      series: "Redis",
      title: ["Bloom filter và dương tính giả", "Bloom filters and false positives"],
      theory: [
        "Bloom filter tiết kiệm bộ nhớ khi kiểm tra phần tử đã xuất hiện chưa. Kết quả âm tính loại được phần tử chưa thêm. Kết quả dương tính vẫn có thể sai vì nhiều phần tử dùng chung vị trí bit.",
        "A Bloom filter saves memory on membership checks. A negative rules out membership in the filter. A positive can be false because different entries can set the same bits.",
      ],
      example: [
        "Với bộ lọc đã nạp đủ mã món, bỏ qua truy vấn cho mã chắc chắn không có. Nếu bộ lọc báo có thể tồn tại, tra database để xác nhận. Khi tạo món mới, cập nhật bộ lọc trước khi dựa vào kết quả âm tính.",
        "With a fully populated filter of item IDs, skip lookups for definite misses. Check possible matches against the database. Add new items to the filter before relying on negative results.",
      ],
      commands: [
        ["BF.ADD menu:ids 42", "1"],
        ["BF.EXISTS menu:ids 42", "1"],
      ],
      ref: [
        "Redis · Bloom filter",
        "https://redis.io/docs/latest/develop/data-types/probabilistic/bloom-filter/",
      ],
    },
    {
      figure: "redisChoice",
      title: ["Phỏng vấn · Khi nào chọn Redis?", "Interview · When to choose Redis"],
      theory: [
        "Hỏi dữ liệu có vừa RAM, chấp nhận cũ bao lâu, có thể mất bao nhiêu lần ghi và phục hồi từ đâu. Tính cả chi phí metadata, bản sao và dung lượng dự phòng. So sánh hệ thống khi Redis chạy tốt và khi không truy cập được.",
        "Ask whether the data fits in memory, how stale it may be, what loss is tolerable and how to rebuild. Budget for metadata, replicas and headroom. Compare the design with Redis available and unavailable.",
      ],
      example: [
        "Dùng Redis cho bảng món bán chạy có thể dựng lại, giao dịch database cho trừ kho, và cân nhắc Kafka khi nhiều nhóm phải đọc lại lượng sự kiện lớn trong thời gian dài.",
        "Use Redis for rebuildable rankings, a database transaction for stock decrements and consider Kafka for large event histories that many groups replay over long periods.",
      ],
      ref: [
        "Redis · Persistence trade-offs",
        "https://redis.io/docs/latest/operate/oss_and_stack/management/persistence/",
      ],
      series: "Redis",
    },
  ],
  // 06
  [
    {
      figure: "partition",
      title: ["Phân vùng mạng và lỗi cục bộ", "Network partitions and partial failures"],
      theory: [
        "Khi mạng bị chia cắt, các máy vẫn chạy nhưng không thể trao đổi. Hết thời gian chờ có thể do mất yêu cầu, xử lý chậm hoặc mất phản hồi.",
        "A network partition can leave nodes running but unable to communicate. A timeout may mean a lost request, slow work or a lost reply.",
      ],
      example: [
        "Không thấy ngân hàng trả lời chưa đủ để kết luận giao dịch thất bại. Đặt đơn ở trạng thái chờ và đối soát bằng mã giao dịch.",
        "A silent bank may already have charged the customer. Mark the order pending and reconcile by transaction ID.",
      ],
    },
    {
      figure: "cap",
      title: ["Định lý CAP", "CAP theorem"],
      ref: ["Gilbert & Lynch · CAP", "https://groups.csail.mit.edu/tds/papers/Gilbert/Brewer6.pdf"],
      theory: [
        "CAP gồm nhất quán (C), sẵn sàng (A) và chịu phân vùng mạng (P). Khi hai nhóm máy mất liên lạc, hệ thống có thể phải từ chối yêu cầu để giữ dữ liệu nhất quán, hoặc tiếp tục trả lời và chấp nhận dữ liệu cũ.",
        "CAP stands for consistency, availability and partition tolerance. During a network partition a replica may have to refuse requests to preserve linearizability, or keep responding and risk stale results.",
      ],
      example: [
        "Nếu hai vùng mất liên lạc, có thể vẫn phục vụ thực đơn cũ. Với sản phẩm cuối cùng, phía không xác nhận được tồn kho phải ngừng bán nếu muốn tránh bán trùng.",
        "During a split, serve a stale menu. For the last unit, a region unable to confirm ownership should pause sales to prevent overselling.",
      ],
    },
    {
      figure: "consistency",
      title: ["Nhất quán mạnh và cuối cùng", "Strong and eventual consistency"],
      theory: [
        "Với linearizability, lần đọc bắt đầu sau một lần ghi hoàn tất phải thấy lần ghi đó hoặc mới hơn. Với eventual consistency, các bản sao hội tụ nếu ngừng ghi và liên lạc được phục hồi.",
        "With linearizability, a read starting after a completed write sees it or a later write. Eventual consistency lets replicas converge when writes stop and communication resumes.",
      ],
      example: [
        "Chấp nhận số lượt mua hiển thị muộn. Dùng thao tác nguyên tử để quyết định ai mua được suất cuối.",
        "A purchase counter can lag. Use an atomic operation to decide who gets the last item.",
      ],
    },
    {
      figure: "leaders",
      title: ["Mô hình sao chép", "Replication models"],
      theory: [
        "Single-leader có một nơi nhận ghi. Multi-leader nhận ghi ở nhiều nơi nên cần giải quyết xung đột. Leaderless phối hợp trực tiếp giữa các bản sao cho từng thao tác.",
        "Single-leader systems route writes through one authority. Multiple leaders accept writes independently and need conflict handling. Leaderless systems coordinate replicas per operation.",
      ],
      example: [
        "Một nơi quản lý tồn kho giúp sắp thứ tự trừ hàng. Hai vùng tự sửa giỏ cần quy tắc hợp nhất khi cùng thay số lượng.",
        "One writer orders stock decrements. Independent cart writers need a merge rule when both change quantities.",
      ],
    },
    {
      figure: "quorum",
      title: ["Quorum đọc và ghi", "Read and write quorums"],
      theory: [
        "Với N bản sao cố định, ghi cần W xác nhận và đọc hỏi R bản. R + W lớn hơn N đảm bảo hai tập giao nhau. Vẫn cần quy tắc phiên bản và xử lý ghi đồng thời.",
        "For N fixed replicas, writes require W acknowledgements and reads consult R replicas. R + W greater than N ensures overlap. Version selection and concurrent writes still matter.",
      ],
      example: [
        "N = 3, W = 2, R = 2. Nếu A và B đã nhận đơn, đọc từ B và C sẽ gặp B. So sánh phiên bản trước khi trả kết quả.",
        "For N = 3, W = R = 2, a write to A and B intersects a read from B and C at B. Compare versions before answering.",
      ],
    },
    {
      figure: "consensus",
      title: ["Đồng thuận phân tán", "Distributed consensus"],
      theory: [
        "Các máy cần thống nhất một quyết định dù có máy gặp lỗi. Giao thức bảo vệ tính an toàn bằng cách không cho phép hai quyết định mâu thuẫn, đôi khi phải dừng để chờ đủ phiếu.",
        "Nodes must agree on a decision despite failures. A consensus protocol prevents conflicting decisions and may stop making progress without enough votes.",
      ],
      example: [
        "Dùng cụm đồng thuận để thống nhất máy quản lý một kho. Mất đa số thì tạm ngừng đổi chủ kho.",
        "Use consensus to assign a warehouse coordinator. Pause reassignment if the cluster loses its majority.",
      ],
    },
    {
      figure: "election",
      title: ["Bầu chọn leader", "Leader election"],
      theory: [
        "Trong Raft, ứng viên cần đa số phiếu cho một nhiệm kỳ. Mỗi máy bỏ tối đa một phiếu mỗi nhiệm kỳ. Thiếu phản hồi có thể kích hoạt bầu cử mới.",
        "In Raft, a candidate needs a majority for a term. Each server votes at most once per term. Missing heartbeats can trigger a new election.",
      ],
      example: [
        "Trong cụm 5 máy tách thành nhóm 3 và 2, chỉ nhóm 3 có đủ phiếu bầu người điều phối mới.",
        "In a five-node cluster split three to two, only the larger group can elect a new coordinator.",
      ],
    },
    {
      figure: "lease",
      title: ["Khóa phân tán và lease", "Distributed locks and leases"],
      theory: [
        "Khóa giới hạn quyền thao tác. Lease cấp quyền trong thời hạn nhất định. Tiến trình bị treo có thể chạy lại sau khi quyền hết hạn, nên tài nguyên cần kiểm tra thứ tự cấp quyền.",
        "A lock restricts who can act. A lease expires unless renewed. A paused owner can resume after expiry, so the resource must guard against stale owners.",
      ],
      example: [
        "Kho đã chấp nhận lệnh có số cấp quyền 8 thì từ chối lệnh cũ mang số 7. Đây là cách dùng fencing token.",
        "Once inventory has accepted fencing token 8, reject stale commands carrying token 7.",
      ],
    },
    {
      figure: "skew",
      title: ["Lệch đồng hồ và thứ tự sự kiện", "Clock skew and event ordering"],
      theory: [
        "Hai máy có thể ghi giờ khác nhau cho cùng thời điểm. Dấu thời gian vật lý riêng lẻ không đủ để suy ra quan hệ nguyên nhân và kết quả.",
        "Machines can disagree about wall time. Physical timestamps alone cannot reliably establish cause and effect.",
      ],
      example: [
        "Tin “đã giao” đến trước “đang giao”. Dùng số phiên bản tăng theo đơn để phát hiện tin đến muộn.",
        "Delivered arrives before out-for-delivery. Use increasing per-order versions to detect late updates.",
      ],
    },
    {
      figure: "uuid",
      title: ["Sinh ID phân tán", "Distributed ID generation"],
      theory: [
        "UUID ngẫu nhiên cho phép nhiều máy tạo mã độc lập với xác suất trùng rất nhỏ. Mã gồm thời gian, mã máy và bộ đếm cần quản lý mã máy và trường hợp đồng hồ lùi.",
        "Random UUIDs allow independent generation with negligible collision risk. Time, worker and sequence IDs require worker coordination and clock rollback handling.",
      ],
      example: [
        "Hai vùng tạo đơn mà không cùng chờ một bộ đếm. Vẫn đặt ràng buộc duy nhất và dùng trường riêng cho thứ tự nghiệp vụ.",
        "Two regions generate IDs without waiting on one counter. Keep a uniqueness constraint and record business order separately.",
      ],
    },
    {
      figure: "raft",
      title: ["Raft", "Raft"],
      ref: ["Ongaro & Ousterhout · Raft", "https://raft.github.io/raft.pdf"],
      theory: [
        "Raft dùng leader để sao chép nhật ký theo nhiệm kỳ. Khi mục thuộc nhiệm kỳ hiện tại đã được đa số lưu, leader có thể cam kết mục đó và các mục trước nó.",
        "Raft uses a leader to replicate a log in terms. Once a majority stores a current-term entry, the leader can commit it and preceding entries.",
      ],
      example: [
        "Trong cụm ba máy, leader và một follower lưu thay đổi chủ kho của nhiệm kỳ hiện tại. Máy còn lại có thể bắt kịp sau.",
        "In a three-node cluster the leader and one follower store a current-term ownership change. The remaining node can catch up later.",
      ],
    },
    {
      figure: "paxos",
      title: ["Paxos", "Paxos"],
      ref: ["Lamport · Paxos Made Simple", "https://lamport.azurewebsites.net/pubs/paxos-simple.pdf"],
      theory: [
        "Paxos cơ bản chọn một giá trị. Bên đề xuất xin lời hứa từ đa số, kế thừa giá trị đã được chấp nhận với số đề xuất cao nhất trong các phản hồi nếu có, rồi xin đa số chấp nhận.",
        "Basic Paxos chooses one value. A proposer gathers majority promises, carries forward the highest-numbered accepted value reported if any, then seeks majority acceptance.",
      ],
      example: [
        "Nếu một quyết định gán kho đã được chọn, bên đề xuất mới không thể chọn một chủ khác cho cùng phiên quyết định.",
        "Once a warehouse assignment is chosen, a new proposer cannot choose a different owner for that decision slot.",
      ],
    },
    {
      figure: "lamport",
      title: ["Đồng hồ logic", "Logical clocks"],
      ref: [
        "Lamport · Time, Clocks, and the Ordering of Events",
        "https://lamport.azurewebsites.net/pubs/time-clocks.pdf",
      ],
      theory: [
        "Đồng hồ Lamport tăng khi có sự kiện. Khi nhận tin, lấy số lớn hơn giữa đồng hồ cục bộ và số trong tin rồi cộng một. Quan hệ nhân quả kéo theo thứ tự số, chiều ngược lại không chắc đúng.",
        "A Lamport clock advances on events. On receipt, take the larger of the local and message clocks, then add one. Causality implies clock order, but the converse need not hold.",
      ],
      example: [
        "Khi đồng hồ logic của kho đang ở 4, nhận yêu cầu giữ hàng mang số 7 sẽ đưa đồng hồ lên 8. Số 8 biểu thị thứ tự logic.",
        "Inventory at 4 receives reservation message 7 and records receipt at 8. These numbers are logical steps, not seconds.",
      ],
    },
  ],
  // 07
  [
    {
      figure: "queue",
      title: ["Hàng đợi tin nhắn", "Message queue"],
      theory: [
        "Hàng đợi giữ công việc cho tới khi một worker nhận xử lý. Nhiều worker cùng chia việc. Tin chưa xác nhận có thể được giao lại.",
        "A queue buffers work for competing workers. Unacknowledged jobs may be delivered again.",
      ],
      example: [
        "Sau khi lưu đơn, xếp việc gửi biên nhận vào hàng đợi. Nếu email chậm, đơn vẫn được tiếp nhận.",
        "Queue a receipt after saving an order. Slow email delivery need not block new orders.",
      ],
    },
    {
      figure: "pubsub",
      title: ["Phát và đăng ký nhận tin", "Publish-subscribe"],
      theory: [
        "Publisher phát lên một chủ đề. Mỗi subscription phù hợp nhận một bản riêng và có thể xử lý độc lập.",
        "A publisher sends to a topic. Each matching subscription gets its own copy for independent processing.",
      ],
      example: [
        "Cả bếp và bộ phận tích điểm cần biết đơn đã trả tiền. Cho mỗi bên một subscription để không tranh cùng một tin.",
        "Both the kitchen and loyalty service need payment events. Give each a subscription so they do not compete.",
      ],
    },
    {
      figure: "stream",
      title: ["Luồng sự kiện", "Event streaming"],
      theory: [
        "Một luồng lưu sự kiện trong nhật ký có thời hạn. Mỗi bên đọc theo vị trí riêng và có thể quay lại nếu dữ liệu còn được giữ.",
        "A stream retains events in a log. Each reader tracks its position and can rewind within retention.",
      ],
      example: [
        "Nhóm phân tích đọc lại các đơn hôm qua để tính doanh thu theo giờ mà không làm chậm bếp.",
        "Analytics can replay yesterday’s orders for hourly totals without slowing the kitchen.",
      ],
    },
    {
      figure: "broker",
      title: ["Producer, broker và consumer", "Producer, broker and consumer"],
      theory: [
        "Producer tạo tin, broker nhận và phân phối, consumer xử lý. Broker xác nhận đã nhận tin và consumer xác nhận đã làm xong là hai mốc khác nhau.",
        "Producers create messages, brokers accept and route them, consumers process them. Broker acceptance and consumer completion are distinct milestones.",
      ],
      example: [
        "API nhận xác nhận từ broker nghĩa là tin đã được tiếp nhận. Chờ sự kiện từ bếp trước khi báo đang nấu.",
        "Broker acknowledgement means the event was accepted. Wait for a kitchen event before showing preparation started.",
      ],
    },
    {
      figure: "groups",
      title: ["Partition và consumer group", "Partitions and consumer groups"],
      theory: [
        "Một topic có thể chia thành nhiều nhật ký nhỏ. Trong nhóm Kafka thông thường, mỗi partition được giao cho một consumer tại một thời điểm.",
        "A topic can split into smaller logs. In a standard Kafka consumer group, each partition is assigned to one consumer at a time.",
      ],
      example: [
        "Topic có 4 partition thì 6 consumer cùng nhóm chỉ có tối đa 4 consumer đọc song song. Nhóm báo cáo riêng đọc độc lập.",
        "With four partitions and six consumers in a group, at most four read in parallel. A reporting group reads independently.",
      ],
    },
    {
      figure: "ordering",
      title: ["Thứ tự tin nhắn", "Message ordering"],
      theory: [
        "Thứ tự thường chỉ được đảm bảo trong từng partition. Xử lý song song hoặc thử lại có thể đảo thứ tự hoàn tất.",
        "Ordering is often scoped to one partition. Parallel processing or retries can reorder completion.",
      ],
      example: [
        "Dùng mã đơn làm khóa phân vùng và xử lý tuần tự theo đơn để “đã hủy” không bị “đã tạo” ghi đè.",
        "Partition by order ID and process each order sequentially so a creation event cannot overwrite a cancellation.",
      ],
    },
    {
      figure: "delivery",
      title: ["Đảm bảo chuyển phát và xử lý", "Delivery and processing guarantees"],
      theory: [
        "At-most-once có thể mất tin. At-least-once có thể lặp tin. Exactly-once chỉ có ý nghĩa trong phạm vi mà hệ thống phối hợp được việc ghi kết quả và xác nhận.",
        "At-most-once may lose messages. At-least-once may duplicate them. Exactly-once guarantees depend on which outputs and acknowledgements are coordinated.",
      ],
      example: [
        "Nếu đã gửi email rồi worker dừng trước khi xác nhận, broker có thể giao lại. Cần cơ chế chống trùng cả ở bên gửi email.",
        "If a worker stops after sending email but before acknowledging, delivery may repeat. The email provider also needs deduplication.",
      ],
    },
    {
      figure: "consumer",
      title: ["Consumer idempotent", "Idempotent consumers"],
      theory: [
        "Xử lý lại một tin vẫn giữ cùng kết quả. Với dữ liệu trong một database, lưu mã sự kiện duy nhất và cập nhật nghiệp vụ trong cùng giao dịch.",
        "Reprocessing the same event preserves the result. In one database, record a unique event ID and the business change atomically.",
      ],
      example: [
        "Sự kiện E7 cộng 20 điểm. Nếu E7 đã được ghi nhận, bỏ qua lần cộng tiếp theo và xác nhận tin.",
        "Event E7 awards 20 points. If E7 was already recorded, skip the award and acknowledge delivery.",
      ],
    },
    {
      figure: "dlq",
      title: ["Retry và dead-letter queue", "Retries and dead-letter queues"],
      theory: [
        "Thử lại có giới hạn với lỗi tạm thời. Chuyển tin liên tục thất bại sang hàng đợi riêng để điều tra, sửa và phát lại có kiểm soát.",
        "Retry transient errors within a limit. Isolate repeatedly failing messages in a dead-letter queue for inspection, repair and controlled replay.",
      ],
      example: [
        "Dịch vụ email bận thì chờ rồi thử lại. Địa chỉ sai định dạng phải được sửa trước khi gửi lại.",
        "Retry a busy email service later. Correct a malformed address before redelivery.",
      ],
    },
    {
      figure: "lagQueue",
      title: ["Backpressure và consumer lag", "Backpressure and consumer lag"],
      theory: [
        "Lag đo khoảng cách giữa vị trí mới nhất và vị trí nhóm đã xử lý. Backpressure làm chậm đầu vào khi bên nhận không theo kịp.",
        "Lag measures the gap between the stream head and consumer progress. Backpressure slows intake when consumers cannot keep up.",
      ],
      example: [
        "Mỗi giây đến 120 đơn, xử lý 100 thì tồn thêm 1.200 đơn/phút. Hạn chế nhập hàng loạt hoặc tăng năng lực xử lý.",
        "At 120 arrivals and 100 completions per second, backlog grows by 1,200 per minute. Limit bulk intake or add capacity.",
      ],
    },
    {
      figure: "replay",
      title: ["Phát lại và tiến hóa schema", "Event replay and schema evolution"],
      theory: [
        "Replay chạy lại sự kiện cũ. Consumer mới phải đọc được các phiên bản dữ liệu cũ và kiểm soát tác dụng phụ khi chạy lại.",
        "Replay reads historical events again. New consumers need to understand older schemas and control side effects during reprocessing.",
      ],
      example: [
        "Khi thêm trường tiền tệ, quy định cách đọc đơn cũ thiếu trường. Dựng lại báo cáo trong luồng riêng để tránh gửi lại hóa đơn.",
        "Define how to interpret older orders missing a new currency field. Rebuild reports separately to avoid resending invoices.",
      ],
    },
  ],
  // 08
  [
    {
      figure: "monolith",
      title: ["Monolith", "Monolith"],
      theory: [
        "Ứng dụng được đóng gói và triển khai như một đơn vị. Gọi hàm và giao dịch nội bộ đơn giản, nhưng thay đổi nhỏ cũng cần triển khai lại cả ứng dụng.",
        "A monolith deploys as a single unit. Local calls and transactions are simple, but small changes can require redeploying everything.",
      ],
      example: [
        "Với một nhóm nhỏ và vài chục khách, bắt đầu bằng một ứng dụng và một database để dễ vận hành.",
        "For a small team serving dozens of customers, start with one application and one database.",
      ],
    },
    {
      figure: "modular",
      title: ["Modular monolith", "Modular monolith"],
      theory: [
        "Vẫn triển khai chung, nhưng mỗi mô-đun có trách nhiệm và giao diện rõ. Quy tắc phụ thuộc giữ mã nguồn không bị đan chéo.",
        "Modules deploy together but expose explicit interfaces. Dependency rules keep responsibilities separate.",
      ],
      example: [
        "Mô-đun đơn hàng gọi hàm giữ kho của mô-đun kho thay vì tự cập nhật bảng tồn. Có thể kiểm thử hai phần riêng.",
        "Orders calls an inventory reservation function instead of writing stock tables directly. Test both modules independently.",
      ],
    },
    {
      figure: "micro",
      title: ["Microservices", "Microservices"],
      theory: [
        "Các dịch vụ độc lập triển khai và mở rộng theo nhu cầu riêng. Đổi lại, lời gọi qua mạng có thể thất bại và dữ liệu liên dịch vụ khó đồng bộ.",
        "Services deploy and scale independently. Network calls can fail and cross-service data becomes harder to coordinate.",
      ],
      example: [
        "Tách xử lý ảnh khi tác vụ này chiếm CPU làm chậm đặt hàng. Giữ các phần còn lại chung nếu chưa có lý do tách.",
        "Separate photo processing if it saturates CPU and delays checkout. Keep other modules together until there is a reason to split.",
      ],
    },
    {
      figure: "events",
      title: ["Kiến trúc hướng sự kiện", "Event-driven architecture"],
      theory: [
        "Thành phần phát thông tin về việc đã xảy ra. Bên quan tâm tự phản ứng nên dễ thêm tính năng, nhưng khó theo dõi toàn bộ luồng hơn.",
        "Components publish facts about completed changes. Subscribers react independently, easing extensions but complicating end-to-end tracing.",
      ],
      example: [
        "Khi đơn hoàn tất, bộ phận tích điểm và báo cáo cùng nhận OrderCompleted. Gắn mã đơn để truy vết.",
        "Loyalty and reporting subscribe to OrderCompleted. Include the order ID for tracing.",
      ],
    },
    {
      figure: "ownership",
      title: ["Ranh giới và quyền sở hữu dữ liệu", "Service boundaries and data ownership"],
      theory: [
        "Nhóm các quy tắc cần giữ nhất quán vào cùng miền nghiệp vụ. Một dịch vụ chịu trách nhiệm ghi dữ liệu của miền đó và công bố giao diện cho bên khác.",
        "Group invariants within a business domain. One service owns writes to its data and exposes an interface to others.",
      ],
      example: [
        "Kho quyết định có đủ hàng để giữ. Đơn hàng lưu mã giữ chỗ và không tự sửa số lượng còn lại.",
        "Inventory decides whether stock can be reserved. Orders stores a reservation ID without editing stock counts.",
      ],
    },
    {
      figure: "distributed",
      title: ["Giao dịch phân tán", "Distributed transactions"],
      theory: [
        "Một thao tác cập nhật nhiều kho độc lập có thể chỉ thành công một phần. Xác định bước nào cần cam kết cùng nhau và bước nào có thể bù sau.",
        "Updates across independent stores can partially succeed. Identify changes requiring atomic commitment and those that can be compensated later.",
      ],
      example: [
        "Ngân hàng có thể đã thu tiền trong khi kho từ chối. Lưu trạng thái trung gian để đối soát hoặc hoàn tiền.",
        "Payment may succeed when stock fails. Record intermediate state for reconciliation or refunds.",
      ],
    },
    {
      figure: "saga",
      title: ["Saga", "Saga"],
      theory: [
        "Saga chia quy trình thành các giao dịch cục bộ. Nếu một bước thất bại, chạy thao tác bù cho những bước trước. Người dùng có thể thấy trạng thái trung gian.",
        "A saga sequences local transactions. A failed step triggers compensating actions for earlier ones. Intermediate states can be visible.",
      ],
      example: [
        "Giữ hàng → thu tiền → xác nhận. Nếu ngân hàng từ chối, giải phóng hàng. Nếu chưa rõ kết quả, đối soát trước khi bù.",
        "Reserve → charge → confirm. On a decline, release stock. If payment is uncertain, reconcile before compensating.",
      ],
    },
    {
      figure: "outbox",
      title: ["Transactional outbox", "Transactional outbox"],
      theory: [
        "Ghi thay đổi nghiệp vụ và bản ghi sự kiện vào cùng giao dịch. Một tiến trình khác đọc outbox để gửi tin. Việc gửi lại vẫn có thể xảy ra.",
        "Commit the business change and an event record in one transaction. A relay publishes outbox entries and may publish more than once.",
      ],
      example: [
        "Nếu API dừng sau khi tạo đơn, sự kiện vẫn còn trong outbox để gửi cho bếp. Bếp lọc trùng theo mã sự kiện.",
        "If the API stops after checkout, the kitchen event remains in the outbox. Deduplicate by event ID at the kitchen.",
      ],
    },
    {
      figure: "cdc",
      title: ["Change Data Capture (CDC)", "Change Data Capture (CDC)"],
      theory: [
        "CDC theo dõi thay đổi dữ liệu, thường bằng nhật ký giao dịch. Bên tiêu thụ cập nhật bản sao hoặc chỉ mục mà không phải quét lại toàn bộ bảng.",
        "CDC tracks changes, often through a transaction log. Consumers update copies or indexes without rescanning whole tables.",
      ],
      example: [
        "Đưa thay đổi món ăn sang chỉ mục tìm kiếm. Theo dõi độ trễ vì món đã ẩn có thể còn xuất hiện một lúc.",
        "Feed menu changes to the search index. Monitor lag since hidden items may remain visible briefly.",
      ],
    },
    {
      figure: "orchestration",
      title: ["Orchestration và choreography", "Orchestration and choreography"],
      theory: [
        "Orchestration dùng bộ điều phối ra lệnh từng bước. Choreography để mỗi dịch vụ phản ứng với sự kiện. Cách sau bớt phụ thuộc trung tâm nhưng khó nhìn toàn luồng.",
        "Orchestration uses a coordinator to direct steps. Choreography lets services react to events. The latter removes central direction but obscures the workflow.",
      ],
      example: [
        "Điều phối giữ kho và thu tiền để quản lý bước bù. Email có thể tự nghe sự kiện xác nhận đơn.",
        "Coordinate inventory and charging to track compensation. Email can simply subscribe to order confirmation.",
      ],
    },
    {
      figure: "cqrs",
      title: ["CQRS", "CQRS"],
      theory: [
        "CQRS tách mô hình xử lý lệnh ghi và truy vấn đọc. Có thể dùng chung database hoặc tạo bản đọc riêng với độ trễ đồng bộ.",
        "CQRS separates command and query models. They may share a database or use asynchronously updated read stores.",
      ],
      example: [
        "Ghi đơn kiểm tra nhiều quy tắc. Màn hình bếp đọc danh sách đã nhóm theo quầy, có thể chậm vài giây.",
        "Order writes enforce business rules. A kitchen display reads a pre-grouped view that may lag by seconds.",
      ],
    },
    {
      figure: "sourcing",
      title: ["Event sourcing", "Event sourcing"],
      theory: [
        "Lịch sử sự kiện là nguồn dữ liệu gốc. Phát lại theo thứ tự để dựng trạng thái hiện tại. Ảnh chụp định kỳ giúp giảm số sự kiện phải đọc.",
        "An event history is the source of truth. Replay in order to reconstruct current state. Periodic snapshots reduce replay cost.",
      ],
      example: [
        "Đơn được tạo, thêm món rồi hủy. Đọc lại cả ba sự kiện để biết vì sao số tiền cuối cùng bằng không.",
        "An order was opened, updated and cancelled. Replay the three events to explain the final zero balance.",
      ],
    },
    {
      figure: "commit",
      title: ["Cam kết hai pha (2PC)", "Two-phase commit (2PC)"],
      theory: [
        "Pha chuẩn bị yêu cầu các bên hứa có thể cam kết. Khi tất cả đồng ý, bộ điều phối có thể quyết định cam kết. Bên đã chuẩn bị có thể phải chờ khi mất liên lạc.",
        "During prepare, participants promise they can commit. With all yes votes the coordinator can decide to commit. Prepared participants may block if disconnected.",
      ],
      example: [
        "Hai database hỗ trợ 2PC có thể cùng ghi sổ. Không thể mặc định cổng thanh toán HTTP tham gia giao thức này.",
        "Two compatible databases can commit ledger entries together. An external HTTP payment API may not participate in 2PC.",
      ],
    },
    {
      figure: "temporal",
      title: ["Temporal · Thực thi bền vững", "Temporal · Durable execution"],
      theory: [
        "Temporal điều phối quy trình dài qua nhiều lần chạy. Worker thực thi mã ứng dụng, còn dịch vụ Temporal lưu lịch sử của từng Workflow. Khi worker gặp sự cố, worker khác có thể dựng lại trạng thái từ những gì đã được ghi nhận.",
        "Temporal coordinates a long process across multiple runs of application code. Workers execute that code. The Temporal Service keeps a history for each Workflow so another worker can recover its state.",
      ],
      example: [
        "Đơn #42 đã thanh toán. Temporal đã lưu biên nhận trước khi worker A dừng. Khi replay trên worker B, SDK trả lại biên nhận cũ. B có thể đặt giao hàng mà không gọi ngân hàng thêm lần nào.",
        "Temporal recorded the receipt for order #42 before worker A stopped. During replay on worker B the SDK supplies the saved receipt. B can arrange delivery without calling the bank again.",
      ],
      ref: [
        "Hello Interview · Temporal",
        "https://www.hellointerview.com/learn/system-design/deep-dives/temporal",
      ],
      series: "Temporal",
      comparison: {
        prompt: ["Worker dừng khi nào?", "When does the worker stop?"],
        options: [
          ["Sau khi lưu kết quả", "After recording"],
          ["Trước khi lưu kết quả", "Before recording"],
        ],
        figure: "temporalUnreported",
        example: [
          "Cổng đã thu tiền nhưng Temporal chưa nhận kết quả. Sau khi hết hạn, hệ thống có thể thử lại. Với cùng khóa pay-42, cổng hỗ trợ chống trùng trả biên nhận cũ. Đổi khóa có thể khiến khách bị thu tiền hai lần.",
          "The provider charged the card but Temporal has no receipt. A timeout may trigger a retry. A provider supporting idempotency returns the same receipt for pay-42. A new key risks a duplicate charge.",
        ],
      },
    },
    {
      figure: "workflowActivity",
      title: ["Workflow và Activity", "Workflows and Activities"],
      theory: [
        "Workflow quyết định bước tiếp theo và xử lý kết quả. Activity làm việc với hệ thống bên ngoài như đọc kho, thu tiền hoặc gửi email. Tách từng thao tác có thể thất bại riêng để cấu hình thời hạn và thử lại phù hợp.",
        "A Workflow makes decisions and handles outcomes. An Activity performs external work such as reading stock, collecting payment or sending email. Separate operations that can fail independently so each can have its own timeout and retry policy.",
      ],
      example: [
        "Workflow giữ hàng trước rồi mới yêu cầu thu tiền. Nếu ngân hàng từ chối dứt khoát, Workflow gọi Activity trả hàng về kho. Nhóm phát triển phải viết quy tắc bù này.",
        "The Workflow reserves stock before requesting payment. On a definitive decline, it schedules a release Activity. The application defines that compensation rule.",
      ],
      ref: ["Temporal · Activities", "https://docs.temporal.io/activities"],
      series: "Temporal",
    },
    {
      figure: "workflowReplay",
      title: ["Event History và Replay", "Event History and Replay"],
      theory: [
        "Event History ghi các sự kiện theo thứ tự của một lần chạy. Khi phục hồi, SDK chạy lại phần điều phối và đối chiếu các lệnh với lịch sử. Activity đã có kết quả trong lịch sử sẽ trả lại kết quả đó trong lúc replay.",
        "Event History records an ordered sequence for a run. During recovery the SDK runs orchestration code again and checks its commands against that history. A completed Activity supplies its recorded result during replay.",
      ],
      example: [
        "Đơn #42 đã giữ hàng và thu tiền. Worker mới dựng lại hai kết quả đã lưu. Nếu chưa có yêu cầu giao hàng, đó là lệnh mới đầu tiên cần phát.",
        "Order #42 has a reservation and a payment receipt in history. The worker recovers both values. If shipping was never scheduled, booking delivery is the first new command.",
      ],
      ref: ["Temporal · Event History", "https://docs.temporal.io/workflow-execution/event"],
      series: "Temporal",
    },
    {
      figure: "workflowDeterminism",
      title: ["Tính xác định khi chạy lại", "Determinism during replay"],
      theory: [
        "Cùng một lịch sử phải dẫn tới chuỗi lệnh tương thích. Đọc đồng hồ hệ điều hành, gọi API hoặc lấy số ngẫu nhiên trực tiếp có thể làm đổi nhánh. Dùng đồng hồ của Workflow trong SDK và đặt truy vấn bên ngoài trong Activity.",
        "The same history must produce compatible commands. Reading a machine clock, calling an API or drawing an uncontrolled random value can change a branch. Use the SDK’s Workflow clock and put external lookups in Activities.",
      ],
      example: [
        "Đợt giao cuối chốt lúc 16 giờ. Đơn được xét lúc 15 giờ 58 rồi chạy lại lúc 16 giờ 03. Thời gian logic ở bước xét đơn vẫn là 15 giờ 58, nên chuyến giao giữ nguyên.",
        "The dispatch cutoff is 4 pm. An order evaluated at 3:58 pm replays at 4:03 pm. The Workflow clock at the decision point still reads 3:58 pm, preserving the original dispatch.",
      ],
      ref: ["Temporal · Workflow definition", "https://docs.temporal.io/workflow-definition"],
      series: "Temporal",
    },
    {
      figure: "activityRetry",
      title: ["Thử lại Activity và chống thu tiền trùng", "Activity retries and idempotency"],
      theory: [
        "Replay dựng lại quyết định. Retry thực hiện lại một Activity khi chưa nhận được kết quả thành công và chính sách cho phép. Nếu tác động bên ngoài đã xảy ra, mỗi lần thử phải dùng cùng khóa nghiệp vụ mà bên nhận hỗ trợ.",
        "Replay reconstructs decisions. A retry executes an Activity again when success was not reported and policy allows another attempt. If an external effect may already have happened, use a stable business key that the receiver honors.",
      ],
      example: [
        "Ngân hàng đã ghi nợ nhưng worker dừng trước khi báo kết quả. Gửi lại khóa pay-42 để lấy biên nhận cũ từ cổng hỗ trợ chống trùng. Nếu cổng không hỗ trợ, đối soát trước khi thu tiếp.",
        "The bank charged the card before the worker stopped reporting. Reuse pay-42 to recover the previous receipt from a provider that deduplicates. Otherwise reconcile before attempting another charge.",
      ],
      ref: ["Temporal · Retry policies", "https://docs.temporal.io/retry-policies"],
      series: "Temporal",
    },
    {
      figure: "workflowTimer",
      title: ["Bộ hẹn giờ bền vững", "Durable timers"],
      theory: [
        "Khi Workflow hẹn giờ, Temporal lưu hạn chờ và có thể kết thúc lượt xử lý hiện tại. Đến hạn, sự kiện TimerFired cho phép Workflow tiếp tục trên worker sẵn sàng. Nếu dịch vụ bị gián đoạn, việc xử lý có thể muộn hơn hạn.",
        "Temporal persists the deadline so the current Workflow Task can finish. Once due, a TimerFired event lets an available worker continue the Workflow. An outage can delay processing past the deadline.",
      ],
      example: [
        "Giữ hàng trong 15 phút. Trong lúc chờ, worker phục vụ đơn khác. Khi hết hạn, Workflow kiểm tra trạng thái thanh toán trước khi giải phóng hàng.",
        "Hold stock for 15 minutes. Workers serve other orders in the meantime. At expiry the Workflow checks payment status before releasing the hold.",
      ],
      ref: [
        "Temporal · Timer tasks",
        "https://github.com/temporalio/temporal/blob/main/docs/architecture/history-service.md",
      ],
      series: "Temporal",
    },
    {
      figure: "workflowSignal",
      title: ["Signal từ webhook giao hàng", "Delivery webhooks and Signals"],
      theory: [
        "Signal đưa thông tin bất đồng bộ vào Workflow đang chạy. Temporal ghi sự kiện vào lịch sử để Workflow có thể phản ứng ngay cả khi worker vừa khởi động lại. Bên gửi chỉ nhận xác nhận tiếp nhận, còn việc xử lý có thể diễn ra sau.",
        "A Signal sends asynchronous input to a running Workflow. Temporal records the event in history so a worker can respond after a restart. Acknowledging receipt does not imply that the handler has finished.",
      ],
      example: [
        "Đơn vị vận chuyển gọi webhook. API tra Workflow ID order-42 rồi gửi Signal delivered. Workflow lọc các sự kiện trùng theo mã giao hàng trước khi gửi yêu cầu đánh giá.",
        "The carrier calls a webhook. The API finds Workflow ID order-42 and sends a delivered Signal. The Workflow deduplicates delivery events by ID before requesting a review.",
      ],
      ref: ["Temporal · Message passing", "https://docs.temporal.io/encyclopedia/workflow-message-passing"],
      series: "Temporal",
    },
    {
      figure: "workflowQueue",
      title: ["Worker và Task Queue", "Workers and Task Queues"],
      theory: [
        "Worker chủ động hỏi Task Queue để nhận việc. Workflow Task yêu cầu chạy logic quyết định bước tiếp theo. Activity Task yêu cầu thực hiện một tác vụ cụ thể. Có thể chia worker theo nhóm quyền truy cập hoặc loại tài nguyên.",
        "Workers poll named Task Queues. A Workflow Task runs decision logic, while an Activity Task performs a specific operation. Worker pools can be split by resource needs or access permissions.",
      ],
      example: [
        "Worker orders quyết định cần hoàn tiền. Activity hoàn tiền được chuyển sang hàng đợi payments, nơi chỉ nhóm worker thanh toán có quyền gọi ngân hàng.",
        "The orders worker decides a refund is needed. The refund Activity goes to the payments queue, where a dedicated worker pool has bank access.",
      ],
      ref: ["Temporal · Task Queues", "https://docs.temporal.io/task-queue"],
      series: "Temporal",
    },
    {
      figure: "temporalServices",
      title: ["Bên trong cụm Temporal", "Inside the Temporal cluster"],
      theory: [
        "Frontend nhận yêu cầu từ client và worker rồi định tuyến. History quản lý trạng thái Workflow. Matching ghép tác vụ đang chờ với worker hỏi đúng hàng đợi. Mã xử lý nghiệp vụ chạy trên worker ứng dụng.",
        "Frontend routes client and worker requests. History owns Workflow state. Matching pairs pending tasks with workers polling the appropriate queue. Application workers run the business code.",
      ],
      example: [
        "Khi có đơn mới, client gửi lệnh qua Frontend. History ghi nhận lần chạy và tạo việc cần giao. Matching chuyển Workflow Task cho worker orders đang chờ.",
        "A client starts an order through Frontend. History records the run and creates work for dispatch. Matching hands a Workflow Task to a waiting orders worker.",
      ],
      ref: ["Temporal · Service architecture", "https://docs.temporal.io/temporal-service"],
      series: "Temporal",
    },
    {
      figure: "temporalStorage",
      title: ["Mutable State và Transfer Task", "Mutable State and Transfer Tasks"],
      theory: [
        "History lưu trạng thái hiện tại để tra nhanh các Activity và timer còn chờ. Khi cần giao việc, nó ghi thay đổi lịch sử, trạng thái và Transfer Task trong cùng giao dịch. Cơ chế này áp dụng mẫu transactional outbox.",
        "History keeps current state for fast access to pending Activities and timers. When dispatch is required, it commits history changes, updated state and a Transfer Task together. This applies the transactional outbox pattern.",
      ],
      example: [
        "History đã lưu kết quả thanh toán rồi dừng trước khi báo Matching. Sau phục hồi, tiến trình nền đọc Transfer Task còn tồn để giao lượt xử lý tiếp theo.",
        "History saves payment completion but crashes before notifying Matching. After recovery, a background processor dispatches the pending task using the durable transfer record.",
      ],
      ref: [
        "Temporal · History Service",
        "https://github.com/temporalio/temporal/blob/main/docs/architecture/history-service.md",
      ],
      series: "Temporal",
    },
    {
      figure: "temporalSticky",
      title: ["Bộ nhớ đệm và Sticky Execution", "Workflow cache and Sticky Execution"],
      theory: [
        "Temporal ưu tiên chuyển Workflow Task tiếp theo về worker đang giữ trạng thái trong RAM. Khi cache còn dữ liệu, SDK xử lý phần lịch sử mới. Nếu worker mất hoặc cache bị loại, SDK có thể dựng lại từ lịch sử bền vững.",
        "Temporal prefers routing the next Workflow Task to the worker holding the in-memory state. A cache hit lets the SDK process new events. After eviction or worker loss, history allows reconstruction.",
      ],
      example: [
        "Worker A nhận tín hiệu giao hàng và dùng ngay trạng thái đã lưu trong RAM. Nếu A ngừng chạy, tác vụ có thể trở lại hàng đợi chung để B nhận và replay.",
        "Worker A handles delivery using cached state. If A stops, work can return to the normal queue so B can pick it up and replay.",
      ],
      ref: ["Temporal · Sticky Execution", "https://docs.temporal.io/sticky-execution"],
      series: "Temporal",
    },
    {
      figure: "temporalScale",
      title: ["Mở rộng History, Matching và worker", "Scaling History, Matching and workers"],
      theory: [
        "History phân các Workflow vào shard. Matching có thể chia Task Queue thành nhiều partition. Tăng worker giúp xử lý việc đang chờ khi chính worker thiếu năng lực. Workflow đang đợi Signal vẫn tốn dung lượng lưu trữ.",
        "History distributes executions across shards. Matching can partition Task Queues. Add workers when task execution is the bottleneck. Workflows awaiting Signals still occupy persistent storage.",
      ],
      example: [
        "Sau giờ cao điểm, hàng đợi email tăng nhưng thanh toán ổn định. Kiểm tra thời gian từ lúc lên lịch tới khi bắt đầu Activity và khả năng gửi của nhà cung cấp trước khi tăng worker email.",
        "After the rush, the email queue grows while payments remain healthy. Check schedule-to-start latency and provider capacity before adding email workers.",
      ],
      ref: [
        "Temporal · Matching Service",
        "https://github.com/temporalio/temporal/blob/main/docs/architecture/matching-service.md",
      ],
      series: "Temporal",
    },
    {
      figure: "temporalChoice",
      title: ["Phỏng vấn · Khi nào chọn Temporal?", "Interview · When to choose Temporal"],
      theory: [
        "Xác định bước nào phải phục hồi, bước nào có thể thử lại và ai quyết định khi nào dừng. Một tác vụ độc lập thường chỉ cần hàng đợi. Luồng phân tích liên tục phù hợp với hệ thống streaming. Temporal hữu ích khi nhiều bước phụ thuộc nhau và phải tiếp tục sau sự cố.",
        "Identify recovery points, retry rules and stopping conditions. A standalone job often needs only a queue. Continuous analytics fits a streaming system. Temporal helps when dependent steps must recover together across failures.",
      ],
      example: [
        "Nếu không được dùng Temporal, bạn sẽ thiết kế gì? Với đơn chờ thanh toán, lưu trạng thái và hạn giữ hàng trong database, ghi outbox cùng giao dịch, dùng worker kiểm tra hạn và xử lý lặp an toàn.",
        "How would you design a payment hold without Temporal? Persist order state and expiry in a database, write an outbox record atomically and let workers check deadlines and handle duplicate jobs safely.",
      ],
      ref: ["Temporal · Workflow execution", "https://docs.temporal.io/workflow-execution"],
      series: "Temporal",
    },
  ],
  // 09
  [
    {
      figure: "timeout",
      title: ["Timeout và retry có giới hạn", "Timeouts and bounded retries"],
      theory: [
        "Timeout giới hạn thời gian chờ. Đặt ngân sách cho cả yêu cầu gồm các lần thử, thời gian nghỉ và xử lý nội bộ. Chỉ thử lại lỗi tạm thời khi thao tác an toàn.",
        "A timeout bounds waiting. Budget for attempts, delays and local work within the overall deadline. Retry only transient failures when safe.",
      ],
      example: [
        "Trong 2 giây, hai lần gọi tối đa 700 ms và nghỉ 200 ms còn 400 ms xử lý. Dùng cùng khóa thanh toán khi thử lại.",
        "In two seconds, two 700 ms attempts and a 200 ms pause leave 400 ms for local work. Reuse the payment key.",
      ],
    },
    {
      figure: "jitter",
      title: ["Exponential backoff và jitter", "Exponential backoff and jitter"],
      theory: [
        "Backoff tăng thời gian nghỉ theo cấp số nhân đến một trần. Jitter thêm tính ngẫu nhiên để các máy không cùng thử lại một lúc.",
        "Backoff grows delays exponentially up to a cap. Jitter adds randomness so clients do not all retry at once.",
      ],
      example: [
        "Khi bếp quá tải, chọn ngẫu nhiên thời gian chờ trong khoảng 0–100 ms, rồi 0–200 ms, rồi 0–400 ms nếu còn thời gian.",
        "For a busy kitchen, sample delays from 0–100 ms, then 0–200 ms, then 0–400 ms if the deadline permits.",
      ],
    },
    {
      figure: "breaker",
      title: ["Circuit breaker", "Circuit breaker"],
      theory: [
        "Khi đóng, mạch cho phép gọi. Khi lỗi vượt ngưỡng, mạch mở và từ chối nhanh. Sau thời gian nghỉ, trạng thái nửa mở cho một số yêu cầu thử đi qua.",
        "A closed breaker allows calls. Excess failures open it to fail fast. After a pause, a half-open state admits a few probes.",
      ],
      example: [
        "Nếu dịch vụ gợi ý liên tục lỗi, bỏ qua nó. Chỉ bật lại sau khi các yêu cầu thử thành công.",
        "Skip a failing recommendation service. Restore normal traffic after successful probes.",
      ],
    },
    {
      figure: "rate",
      title: ["Rate limiting và throttling", "Rate limiting and throttling"],
      theory: [
        "Rate limiting đặt hạn mức theo thời gian. Throttling thực thi bằng cách làm chậm hoặc từ chối. Token bucket cho phép bùng tải ngắn trong giới hạn số token tích lũy.",
        "Rate limits set quotas over time. Throttling enforces them by delaying or rejecting work. A token bucket allows bursts within accumulated credit.",
      ],
      example: [
        "Mỗi tài khoản có 10 token, hồi 2 token/giây. Mỗi lần tra đơn tốn 1 token. Khi hết, có thể trả HTTP 429.",
        "Allow ten tokens per account and refill two per second. Spend one per lookup. When empty, return HTTP 429.",
      ],
    },
    {
      figure: "bulkhead",
      title: ["Bulkhead · Tách tài nguyên", "Bulkhead pattern"],
      theory: [
        "Chia tài nguyên thành các nhóm có giới hạn riêng. Một nhóm hết chỗ không chiếm phần dành cho nhóm khác, đổi lại có thể có tài nguyên nhàn rỗi.",
        "Separate resource pools bound the impact of exhaustion. Reserved capacity can sit idle when another pool is saturated.",
      ],
      example: [
        "Dành nhóm kết nối riêng cho tạo đơn để tác vụ xuất báo cáo không lấy hết kết nối.",
        "Reserve checkout connections so a report export cannot consume the entire pool.",
      ],
    },
    {
      figure: "shed",
      title: ["Load shedding · Giảm tải", "Load shedding"],
      theory: [
        "Khi máy chủ đã quá tải, loại bỏ sớm một phần công việc theo độ ưu tiên để giữ thời gian phản hồi cho phần còn lại.",
        "When overloaded, discard selected work early by priority to preserve response times for remaining requests.",
      ],
      example: [
        "Nếu hàng chờ vượt ngưỡng, tạm từ chối xuất báo cáo mới và ưu tiên hoàn tất các đơn đang thanh toán.",
        "When queues grow too long, reject new report exports and prioritize active checkouts.",
      ],
    },
    {
      figure: "pressure",
      title: ["Backpressure · Điều tiết đầu vào", "Backpressure"],
      theory: [
        "Bên xử lý chậm báo ngược lên nguồn để giảm tốc độ gửi. Hàng chờ hữu hạn giúp phát hiện quá tải trước khi cạn bộ nhớ.",
        "A slow receiver signals upstream to reduce sending. Bounded queues expose overload before memory runs out.",
      ],
      example: [
        "Worker chỉ nhận thêm đơn khi có chỗ trống. Nếu bên gửi không thể chậm lại, cần chính sách từ chối hoặc lưu tạm.",
        "Workers request more orders only when slots open. If producers cannot slow down, define a rejection or buffering policy.",
      ],
    },
    {
      figure: "degrade",
      title: ["Giảm chức năng có kiểm soát", "Graceful degradation"],
      theory: [
        "Khi thiếu tài nguyên, giữ chức năng cốt lõi và giảm chất lượng hoặc tắt phần phụ. Xác định rõ tính đúng đắn nào phải giữ.",
        "Keep core operations available while simplifying or disabling optional features. Define correctness requirements that must hold.",
      ],
      example: [
        "Ẩn gợi ý món khi hệ thống chậm. Nếu chưa xác minh được thanh toán, hiển thị đang chờ thay vì báo thành công.",
        "Hide recommendations under load. If payment is uncertain, show pending until verified.",
      ],
    },
    {
      figure: "isolate",
      title: ["Cô lập lỗi", "Fault isolation"],
      theory: [
        "Chia hệ thống thành các miền lỗi độc lập để một sự cố chỉ ảnh hưởng một phần khách. Xem cả các thành phần dùng chung có thể làm mất sự độc lập.",
        "Separate failure domains to limit how many users a fault affects. Inspect shared dependencies that can undermine isolation.",
      ],
      example: [
        "Triển khai bản cập nhật cho một nhóm cửa hàng trước. Nếu mọi nhóm dùng chung một database, lỗi database vẫn ảnh hưởng toàn bộ.",
        "Release to one group of stores first. A shared database failure could still affect every group.",
      ],
    },
    {
      figure: "failover",
      title: ["Dự phòng và failover", "Redundancy and failover"],
      theory: [
        "Dự phòng chuẩn bị tài nguyên thay thế. Failover phát hiện lỗi và chuyển sang bản dự phòng, cần kiểm tra dữ liệu và ngăn máy cũ tiếp tục ghi.",
        "Redundancy provides spare resources. Failover detects failure and shifts service to a standby after checking data and fencing the old writer.",
      ],
      example: [
        "Khi máy chính lỗi, đo độ trễ bản sao và cô lập máy cũ trước khi cho máy mới nhận ghi đơn.",
        "Check replica lag and isolate the old primary before enabling order writes on its replacement.",
      ],
    },
    {
      figure: "cascade",
      title: ["Ngăn lỗi dây chuyền", "Preventing cascading failures"],
      theory: [
        "Một dịch vụ chậm giữ tài nguyên của bên gọi. Thử lại ở nhiều tầng làm lượng việc nhân lên. Đặt giới hạn đồng thời và giao trách nhiệm thử lại cho một tầng.",
        "Slow dependencies tie up caller resources. Retries at multiple layers multiply work. Cap concurrency and give one layer responsibility for retries.",
      ],
      example: [
        "Ba tầng mỗi tầng thử tối đa 3 lần có thể tạo 27 lần gọi kho cho một đơn. Giới hạn tổng số lần và thời gian chờ.",
        "Three layers making up to three attempts each can generate 27 inventory calls per order. Bound total attempts and time.",
      ],
    },
  ],
  // 10
  [
    {
      figure: "session",
      title: ["Đăng nhập và quản lý phiên", "Authentication and sessions"],
      ref: [
        "OWASP · Session management",
        "https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html",
      ],
      theory: [
        "Xác thực xác định ai đang truy cập. Sau đăng nhập, máy chủ kiểm tra phiên hoặc token ở từng yêu cầu cần danh tính và giới hạn thời gian hiệu lực.",
        "Authentication establishes identity. After login the server validates a session or token for each request requiring identity and limits its lifetime.",
      ],
      example: [
        "Lấy mã khách từ phiên đã xác minh. Khi phiên hết hạn, yêu cầu đăng nhập lại trước khi hiển thị lịch sử đơn.",
        "Read the customer ID from the validated session. Require a new login after expiry before showing order history.",
      ],
    },
    {
      figure: "roles",
      title: ["Phân quyền theo vai trò (RBAC)", "Role-based access control (RBAC)"],
      theory: [
        "Phân quyền quyết định người đã xác thực được làm gì. RBAC gán quyền cho vai trò, rồi cấp vai trò phù hợp cho người dùng theo nguyên tắc tối thiểu.",
        "Authorization determines permitted actions. RBAC groups permissions into roles and assigns users only the roles they need.",
      ],
      example: [
        "Bếp có quyền cập nhật trạng thái món. Hoàn tiền cần quyền riêng. Máy chủ kiểm tra quyền dù giao diện đã ẩn nút.",
        "Kitchen staff update preparation status. Refunds require separate permission. Enforce this on the server even when buttons are hidden.",
      ],
    },
    {
      figure: "authz",
      title: ["Quyền trên từng đơn hàng", "Object-level authorization"],
      theory: [
        "Vai trò chưa xác định được quyền trên từng bản ghi. Kiểm tra quan hệ giữa người truy cập, tài nguyên và thao tác ở mỗi yêu cầu. Mặc định từ chối nếu thiếu quyền.",
        "Roles alone may not establish access to individual records. Check the actor, resource and action on every request. Deny by default.",
      ],
      example: [
        "Khi khách xem đơn 42, truy vấn theo cả mã đơn và mã khách đã xác thực. Kiểm thử trường hợp khách khác yêu cầu cùng đơn.",
        "For order 42, filter by both order ID and authenticated customer ID. Test a different customer requesting the same order.",
      ],
    },
    {
      figure: "secrets",
      title: ["Quản lý secret", "Secrets management"],
      theory: [
        "Lưu khóa dịch vụ trong kho bí mật có kiểm soát truy cập và nhật ký sử dụng. Giới hạn quyền đọc, luân chuyển khóa và thu hồi khóa cũ.",
        "Store service credentials in a managed secret store with access controls and auditing. Limit readers, rotate credentials and revoke retired keys.",
      ],
      example: [
        "Chỉ dịch vụ thanh toán được lấy khóa ngân hàng. Kiểm tra dịch vụ đã dùng khóa mới trước khi thu hồi khóa cũ. Tránh ghi khóa vào log.",
        "Only the payment service needs the bank credential. Verify use of the new key before revoking the old one. Keep secrets out of logs.",
      ],
    },
  ],
  // 11
  [
    {
      figure: "ci",
      title: ["Tích hợp liên tục (CI)", "Continuous integration (CI)"],
      keywords: ["CI/CD"],
      theory: [
        "Mỗi lần tích hợp mã, CI tự động xây dựng và kiểm thử để phát hiện lỗi sớm. Đầu ra thành công cần có phiên bản xác định.",
        "CI builds and tests integrated changes automatically to catch regressions early. Successful artifacts need an identifiable version.",
      ],
      example: [
        "Chạy kiểm thử tính phí giao hàng, đặc biệt đơn đúng ngưỡng miễn phí, trước khi cho phép phát hành.",
        "Test delivery fees, especially at the free-shipping boundary, before allowing a release.",
      ],
    },
    {
      figure: "container",
      title: ["Container và image", "Containers and images"],
      theory: [
        "Image đóng gói ứng dụng và thư viện theo phiên bản. Container là tiến trình chạy từ image đó trong môi trường cô lập. Dữ liệu cần giữ phải có nơi lưu bền.",
        "An image packages application code and dependencies. A container runs that image in isolation. Persistent data needs durable storage.",
      ],
      example: [
        "Chạy cùng image ở môi trường thử và thật với cấu hình riêng. Lưu đơn trong database để thay container không mất dữ liệu.",
        "Run the same image in test and production with different configuration. Store orders in a database so replacing containers preserves data.",
      ],
    },
    {
      figure: "cd",
      title: ["Phát hành liên tục (CD)", "Continuous delivery and deployment"],
      keywords: ["CI/CD"],
      theory: [
        "Continuous delivery giữ bản đã kiểm thử luôn sẵn sàng phát hành. Continuous deployment tự đưa thay đổi đạt kiểm tra lên môi trường thật.",
        "Continuous delivery keeps tested builds ready for release. Continuous deployment automatically ships passing changes to production.",
      ],
      example: [
        "Đưa cùng bản tính phí qua thử nghiệm và kiểm tra tích hợp. Có thể giữ bước duyệt trước khi thay đổi giá thật.",
        "Promote one fee-calculation build through integration tests. Keep an approval step before changing live prices if needed.",
      ],
    },
    {
      figure: "canary",
      title: ["Canary", "Canary"],
      theory: [
        "Chuyển một phần nhỏ lưu lượng sang bản mới và so sánh với bản cũ. Chọn ngưỡng dừng, thời gian theo dõi và số mẫu trước khi tăng tỷ lệ.",
        "Route a fraction of traffic to a new version and compare against the baseline. Define stop thresholds, observation windows and sample sizes before expanding.",
      ],
      example: [
        "Tăng từ 5% lên 25% rồi 100% nếu phí đúng, tỷ lệ lỗi và p95 ổn định. Tải thấp cần quan sát lâu hơn.",
        "Move from 5% to 25% to 100% when fees, errors and p95 are healthy. Low traffic requires longer observation.",
      ],
    },
    {
      figure: "rollback",
      title: ["Rollback và thay đổi schema", "Rollback and schema changes"],
      theory: [
        "Rollback đưa mã về phiên bản ổn định. Trong cửa sổ quay lui, schema phải hỗ trợ cả hai bản. Dữ liệu đã ghi sai cần sửa riêng.",
        "Rollback restores a stable application version. Keep schemas compatible with both releases during the rollback window. Incorrect writes need separate repair.",
      ],
      example: [
        "Thêm trường phí mới, chuyển dữ liệu rồi mới bỏ trường cũ sau thời gian dự phòng. Đối soát các đơn đã thu sai.",
        "Add a fee field, migrate data and retire the old field after the rollback window. Reconcile mischarged orders.",
      ],
    },
  ],
  // 12
  [
    {
      figure: "metrics",
      title: ["Metric và cảnh báo", "Metrics and alerts"],
      theory: [
        "Metric đo giá trị theo thời gian. Theo dõi lưu lượng, lỗi, độ trễ và mức bão hòa. Cảnh báo nên chỉ ra tác động và hành động cần thực hiện.",
        "Metrics quantify behavior over time. Monitor traffic, errors, latency and saturation. Alerts should indicate impact and a response.",
      ],
      example: [
        "Tỷ lệ tạo đơn thất bại tăng sau phát hành. So sánh từng phiên bản để quyết định dừng triển khai.",
        "Checkout failures rise after release. Compare rates by version to decide whether to stop rollout.",
      ],
    },
    {
      figure: "trace",
      title: ["Log và trace", "Logs and traces"],
      theory: [
        "Log ghi sự kiện tại từng thành phần. Trace nối các đoạn xử lý của một yêu cầu qua nhiều dịch vụ và cho biết thời gian từng đoạn.",
        "Logs record individual events. A trace connects work across services for one request and measures each span.",
      ],
      example: [
        "Dùng mã yêu cầu để tìm đơn chậm. Trace cho thấy 800 ms chờ kho, log của kho cho thấy cạn kết nối.",
        "Find a slow order by request ID. A trace shows 800 ms waiting on inventory and inventory logs show pool exhaustion.",
      ],
    },
    {
      figure: "p95",
      title: ["Độ trễ p95", "p95 latency"],
      theory: [
        "p95 là phân vị thứ 95. Theo cách tính nearest rank, sắp xếp 100 số đo từ nhỏ đến lớn rồi lấy giá trị thứ 95. Trung bình có thể che mất các lần chờ lâu.",
        "p95 is the 95th percentile. With nearest rank, sort 100 durations and take the 95th. A mean can hide slow requests.",
      ],
      example: [
        "94 đơn mất 100 ms, 6 đơn mất 2 giây. Trung bình là 214 ms nhưng p95 là 2 giây, vượt mục tiêu 300 ms.",
        "94 orders take 100 ms and six take two seconds. The mean is 214 ms but p95 is two seconds, missing a 300 ms target.",
      ],
    },
    {
      figure: "backup",
      title: ["Backup và khôi phục", "Backup and restore"],
      theory: [
        "Backup giữ dữ liệu ở thời điểm cũ để khôi phục sau hỏng hoặc xóa nhầm. Kiểm tra bằng cách phục hồi vào môi trường riêng và đối chiếu dữ liệu.",
        "Backups preserve earlier data for recovery after corruption or deletion. Test by restoring into an isolated environment and validating records.",
      ],
      example: [
        "Khôi phục tới trước lúc xóa nhầm, so số đơn và tổng tiền. Đối soát các giao dịch phát sinh sau mốc đó trước khi chuyển lại.",
        "Restore to just before deletion and compare order counts and totals. Reconcile later payments before switching back.",
      ],
    },
    {
      figure: "recovery",
      title: ["RPO và RTO", "RPO and RTO"],
      theory: [
        "RPO là khoảng dữ liệu tối đa chấp nhận mất tính theo thời gian. RTO là thời gian mục tiêu để dịch vụ hoạt động trở lại sau gián đoạn.",
        "RPO sets tolerable data loss in time. RTO sets the target time to restore service after disruption.",
      ],
      example: [
        "Sự cố lúc 12 giờ, RPO 5 phút và RTO 30 phút đòi hỏi phục hồi dữ liệu ít nhất tới 11 giờ 55 và chạy lại trước hoặc đúng 12 giờ 30.",
        "For a noon outage, a five-minute RPO and 30-minute RTO call for data through at least 11:55 and service restored by 12:30.",
      ],
    },
    {
      figure: "unitcost",
      title: ["Chi phí trên mỗi đơn", "Cost per order"],
      theory: [
        "Chia tổng chi phí vận hành trong kỳ cho số đơn thành công cùng kỳ. Tách chi phí máy, lưu trữ, truyền dữ liệu và giám sát để tìm nguyên nhân thay đổi.",
        "Divide period operating costs by successful orders in the same period. Break down compute, storage, transfer and monitoring to explain changes.",
      ],
      example: [
        "Chi 2 triệu đồng cho 10.000 đơn là 200 đồng/đơn. Nếu log tăng gấp đôi, so chi phí theo thời gian lưu trước khi giảm mức ghi.",
        "Spending 2 million VND on 10,000 orders costs 200 VND per order. If log volume doubles, compare retention costs before reducing detail.",
      ],
    },
  ],
];
