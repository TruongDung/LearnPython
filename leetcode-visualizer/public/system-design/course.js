// Vietnamese and English copies share one ordering-app exercise and diagram per stage.
// Each topic shortcut points to a one-based entry in the corresponding theory chapter.
const systemDesignCourse = [
  {
    title: ["Nền tảng & ước lượng", "Requirements & sizing"],
    topics: { RPS: 3, Latency: 5, Throughput: 5, Storage: 4 },
    question: [
      "Giờ cao điểm có tải gấp 8 lần trung bình. Bạn cần hỏi gì trước khi chọn số máy chủ cho app đặt hàng?",
      "Peak traffic is 8× the average. What would you ask before sizing the servers for an ordering app?",
    ],
    flow: [
      [
        "phone",
        "App",
        "Làm rõ phạm vi. Khách cần tạo đơn, xem trạng thái và hủy đơn. Tách lượt xem sản phẩm khỏi lượt đặt hàng.",
        "Clarify scope. Customers create, track and cancel orders. Count product views separately from orders.",
      ],
      [
        "server",
        "Order API",
        "Giả sử mỗi đơn có một yêu cầu tạo. Lấy số đơn mỗi ngày chia 86.400 để tính RPS trung bình, rồi nhân hệ số cao điểm.",
        "Assume one create request per order. Divide daily orders by 86,400 for average RPS, then apply the peak factor.",
      ],
      [
        "database",
        "Orders",
        "Giả sử mỗi đơn chiếm 2 KB. Ước lượng cho 30 ngày trước khi cộng chỉ mục, bản sao và bản sao lưu.",
        "Assume 2 KB per order. Size 30 days of raw data before adding indexes, replicas and backups.",
      ],
      [
        "pulse",
        "p95",
        "Đặt mục tiêu thử nghiệm, chẳng hạn 95% yêu cầu tạo đơn hoàn tất trong 300 ms. Đo ở tải cao điểm.",
        "Set a test target such as 95% of order requests completing within 300 ms. Measure at peak load.",
      ],
    ],
    task: [
      "Tính tải đỉnh và dung lượng 30 ngày. Nếu mỗi đơn có thêm 4 lần xem trạng thái, tổng RPS thay đổi thế nào?",
      "Estimate peak writes and 30-day storage. How would four status reads per order change total RPS?",
    ],
    answer: [
      "Với 86.400 đơn/ngày, trung bình có 1 lượt ghi/giây và đỉnh là 8. Nếu lượt đọc cũng đạt đỉnh cùng lúc, tổng là 40 RPS. Bắt đầu bằng một ứng dụng và SQL, đo độ trễ trước khi tách dịch vụ.",
      "At 86,400 orders/day, writes average 1 RPS and peak at 8. With coincident read peaks, total traffic reaches 40 RPS. Start with one application and SQL, then measure latency before splitting services.",
    ],
    ref: ["Google SRE · Service level objectives", "https://sre.google/sre-book/service-level-objectives/"],
  },
  {
    title: ["Mạng & điều phối tải", "Networking & traffic"],
    topics: { "Networking Essentials": 11, DNS: 1, HTTPS: 12, CDN: 5, "Load balancer": 6, WebRTC: 15 },
    question: [
      "Ảnh món ăn vẫn tải nhanh nhưng khách không gửi được đơn. Bạn kiểm tra phần nào trên đường đi của yêu cầu?",
      "Menu photos load quickly but checkout fails. Which part of the request path would you check?",
    ],
    flow: [
      [
        "globe",
        "DNS",
        "Ứng dụng phân giải tên miền để tìm địa chỉ. Kiểm tra bản ghi và thời gian lưu nếu vừa đổi vùng.",
        "Resolve the hostname to an address. Check the records and their TTL after a regional change.",
      ],
      [
        "layers",
        "CDN",
        "CDN có thể trả ảnh từ bộ nhớ đệm. Yêu cầu HTTPS tạo đơn phải được chuyển đến backend, tránh lưu phản hồi riêng tư vào cache chung.",
        "The CDN can serve cached images. Forward HTTPS order writes to the origin and keep private responses out of shared caches.",
      ],
      [
        "split",
        "Balancer",
        "Bộ cân bằng tải lớp 7 định tuyến theo đường dẫn. Kiểm tra số máy còn khỏe và tỷ lệ lỗi theo máy.",
        "A layer 7 balancer can route by path. Inspect the healthy target count and errors per target.",
      ],
      [
        "server",
        "API × 3",
        "Giữ API không phụ thuộc bộ nhớ phiên cục bộ để máy khác có thể nhận yêu cầu tiếp theo.",
        "Keep session state outside the API process so another instance can handle the next request.",
      ],
    ],
    task: [
      "Vẽ đường đi của GET ảnh và POST đơn hàng. Một trong ba máy API dừng hoạt động, hai máy còn lại phải chịu thêm bao nhiêu tải?",
      "Draw the image GET and order POST paths. How much extra traffic does each remaining API handle if one of three fails?",
    ],
    answer: [
      "Nếu chia đều và tổng tải không đổi, mỗi máy tăng từ 1/3 lên 1/2 tổng tải, tức tăng 50%. Dùng health check để loại máy lỗi và kiểm thử khả năng chịu tải khi thiếu một máy.",
      "With even distribution and steady demand, each goes from one third to half the traffic, a 50% increase. Use health checks to remove unhealthy targets and test the reduced capacity.",
    ],
    ref: [
      "AWS · Load balancer health checks",
      "https://docs.aws.amazon.com/elasticloadbalancing/latest/application/target-group-health-checks.html",
    ],
  },
  {
    title: ["Thiết kế API", "API design"],
    topics: { REST: 1, GraphQL: 2, gRPC: 3, WebSocket: 4, Idempotency: 11 },
    question: [
      "Khách bấm đặt hàng hai lần vì lần đầu mất kết nối. Làm sao chỉ tạo một đơn?",
      "A customer retries checkout after losing the response. How do you avoid a second order?",
    ],
    flow: [
      [
        "phone",
        "Client",
        "Tạo một khóa cho mỗi ý định đặt hàng. Gửi lại cùng khóa nếu chỉ thử lại yêu cầu cũ.",
        "Create one key per checkout intent. Reuse it only when retrying that same request.",
      ],
      [
        "code",
        "POST /orders",
        "REST phù hợp với thao tác tạo đơn. GraphQL có thể gom dữ liệu đọc khi nhiều màn hình cần các trường khác nhau.",
        "REST fits order creation. GraphQL can combine reads when screens need different fields.",
      ],
      [
        "database",
        "Unique key",
        "Đặt ràng buộc duy nhất theo khách và khóa. Ghi đơn và dấu vết yêu cầu trong cùng giao dịch.",
        "Enforce uniqueness on customer and key. Persist the order and request record in one transaction.",
      ],
      [
        "check",
        "Order #42",
        "Trả cùng mã đơn cho yêu cầu trùng. Cân nhắc gRPC giữa dịch vụ nội bộ và WebSocket để đẩy trạng thái trực tiếp.",
        "Return the same order ID on replay. Consider gRPC for internal calls and WebSocket for live status updates.",
      ],
    ],
    task: [
      "Viết hợp đồng API cho lần gửi đầu, lần gửi lại và lần dùng lại khóa nhưng đổi giỏ hàng.",
      "Specify the API contract for the first submit, a retry and reuse of the same key with a different cart.",
    ],
    answer: [
      "Lưu dấu nhận diện nội dung cùng kết quả. Trả kết quả cũ nếu nội dung khớp, từ chối khi nội dung khác. Nêu rõ cách xử lý yêu cầu đang chạy và thời hạn giữ khóa.",
      "Store a payload fingerprint with the result. Replay it for matching requests and reject a different payload. Specify how in-flight requests and key expiry work.",
    ],
    ref: ["Stripe · Idempotent requests", "https://docs.stripe.com/api/idempotent_requests"],
  },
  {
    title: ["Cơ sở dữ liệu", "Databases"],
    topics: { SQL: 1, NoSQL: 1, Index: 4, Transaction: 5, ACID: 5 },
    question: [
      "Hai khách cùng mua sản phẩm cuối cùng. Làm sao chỉ một người đặt thành công?",
      "Two customers want the last item. How can only one order succeed?",
    ],
    flow: [
      [
        "phone",
        "A + B",
        "Hai khách có thể cùng thấy còn hàng. Màn hình hiển thị không quyết định quyền mua.",
        "Both customers can see one item in stock. The displayed value cannot grant a reservation.",
      ],
      [
        "database",
        "SQL",
        "Dùng giao dịch để giữ hàng và tạo đơn. Với NoSQL, kiểm tra khả năng ghi có điều kiện và phạm vi giao dịch.",
        "Reserve stock and create the order in a transaction. For NoSQL, check conditional writes and transaction scope.",
      ],
      [
        "lock",
        "stock > 0",
        "Trừ tồn kho với điều kiện số lượng còn dương. Nếu không cập nhật được dòng nào, báo hết hàng.",
        "Decrement stock only if it is positive. If no row changed, report that the item sold out.",
      ],
      [
        "check",
        "Commit",
        "Chỉ xác nhận sau commit. Chỉ mục theo khách và thời gian giúp truy vấn lịch sử, nhưng tăng chi phí ghi.",
        "Confirm after commit. A customer and time index helps history reads at the cost of extra writes.",
      ],
    ],
    task: [
      "Phác thảo bảng orders, order_items và inventory. Chọn một chỉ mục cho 20 đơn gần nhất của khách.",
      "Sketch orders, order_items and inventory. Pick an index for the latest 20 orders of one customer.",
    ],
    answer: [
      "Thử chỉ mục (customer_id, created_at DESC, id DESC) để sắp thứ tự ổn định. Kiểm tra kế hoạch truy vấn và chạy thử hai giao dịch mua đồng thời.",
      "Try (customer_id, created_at DESC, id DESC) for stable ordering. Inspect the query plan and test two concurrent purchases.",
    ],
    ref: ["PostgreSQL · Transaction isolation", "https://www.postgresql.org/docs/current/transaction-iso.html"],
  },
  {
    title: ["Mở rộng & cache", "Scaling & caching"],
    topics: { Replication: 1, Sharding: 3, "Cache-aside": 8, TTL: 9, Redis: 12 },
    cases: {
      Redis: {
        title: ["Redis · Món bán chạy", "Redis · Popular menu item"],
        question: [
          "Một món nhận 9.000 lượt xem mỗi giây nhưng chỉ còn 10 suất. Nếu Redis mất kết nối, làm sao giữ trang món hoạt động mà không bán quá số lượng?",
          "An item gets 9,000 views per second with only ten portions left. How would you keep the page available during a Redis outage without overselling?",
        ],
        flow: [
          [
            "phone",
            "9k GET/s",
            "Mỗi máy API giữ bản thực đơn ngắn hạn. Nếu 90% lượt xem dùng bản cục bộ, còn 900 yêu cầu mỗi giây cần tới Redis.",
            "Keep a short-lived menu copy on each API server. A 90% local hit rate leaves 900 reads per second for Redis.",
          ],
          [
            "layers",
            "Redis",
            "Tra khóa price:42. Khi trượt cache, một yêu cầu nạp lại giá cho những yêu cầu cùng khóa trên máy đó.",
            "Look up price:42. On a miss, coalesce requests on that instance so one read refreshes the shared result.",
          ],
          [
            "alert",
            "Timeout",
            "Nếu Redis chậm, giới hạn thời gian chờ và số lượt đọc nguồn. Chỉ hiện giá cũ trong khoảng cho phép, kèm thông báo cần xác nhận lại.",
            "If Redis stalls, bound timeouts and fallback reads. Show stale prices only within a defined window and flag them for confirmation.",
          ],
          [
            "database",
            "Checkout",
            "Khi mua, xác nhận lại giá và trừ kho có điều kiện trong giao dịch. Chỉ tạo đơn nếu trừ kho thành công. Dùng khóa chống trùng cho yêu cầu mua.",
            "Recheck price and conditionally decrement stock in a transaction. Create the order only if stock was reserved. Deduplicate checkout requests.",
          ],
        ],
        task: [
          "Nếu tỷ lệ trúng cache cục bộ giảm từ 90% xuống 50%, Redis phải nhận thêm bao nhiêu lượt đọc mỗi giây? Hai khách cùng mua suất cuối thì ai được xác nhận?",
          "If the local hit rate falls from 90% to 50%, how many additional reads per second reach Redis? Which buyer gets confirmed when two race for the last portion?",
        ],
        answer: [
          "Tải tăng từ 900 lên 4.500 lượt đọc mỗi giây, thêm 3.600. Với suất cuối, chỉ giao dịch cập nhật được dòng có stock > 0 và cam kết thành công mới được xác nhận. Nếu không kiểm tra được kho, tạm dừng xác nhận đơn.",
          "Load rises from 900 to 4,500 reads per second, an increase of 3,600. Confirm only the transaction that successfully updates a row with stock > 0 and commits. Pause confirmation if inventory cannot be verified.",
        ],
        ref: ["Hello Interview · Redis", "https://www.hellointerview.com/learn/system-design/deep-dives/redis"],
        extra: ["Redis · Data types", "https://redis.io/docs/latest/develop/data-types/"],
      },
    },
    question: [
      "Một món ăn được xem hàng nghìn lần mỗi phút. Làm sao giảm tải mà vẫn tính đúng giá?",
      "A dish gets thousands of views per minute. How can you lower load while still charging the right price?",
    ],
    flow: [
      [
        "phone",
        "GET /menu",
        "Đo tần suất đọc, số khóa nóng và độ cũ có thể chấp nhận của thực đơn.",
        "Measure read frequency, hot keys and tolerable menu staleness.",
      ],
      [
        "layers",
        "Cache",
        "Với cache-aside, ứng dụng tra cache trước. Khi trượt, đọc dữ liệu gốc và điền lại với TTL.",
        "With cache-aside, check the cache first. On a miss, read the source and populate the cache with a TTL.",
      ],
      [
        "database",
        "Replica",
        "Bản sao đọc giúp chia tải nhưng có thể trễ. Đừng xác nhận giá thanh toán chỉ từ dữ liệu có thể đã cũ.",
        "A read replica shares load but can lag. Avoid confirming the checkout price solely from stale reads.",
      ],
      [
        "server",
        "Primary",
        "Kiểm tra lại giá khi ghi đơn. Nếu cần sharding, đo phân bố tải theo nhà hàng trước khi chọn khóa.",
        "Revalidate prices on writes. Before sharding, measure how evenly restaurant IDs distribute load.",
      ],
    ],
    task: [
      "Chọn TTL và cách xóa cache khi đổi giá. Nếu 1.000 yêu cầu cùng trượt cache, bạn bảo vệ database thế nào?",
      "Choose a TTL and invalidation policy. How would you protect the database from 1,000 simultaneous misses?",
    ],
    answer: [
      "Xóa khóa sau khi cập nhật thành công, giới hạn độ cũ bằng TTL và gộp các lượt nạp cùng khóa. Khách cần xác nhận lại nếu giá ở bước thanh toán đã thay đổi.",
      "Invalidate after a successful write, bound staleness with TTL and coalesce loads per key. Ask for confirmation if the price changes at checkout.",
    ],
    ref: [
      "Microsoft Azure · Cache-Aside",
      "https://learn.microsoft.com/en-us/azure/architecture/patterns/cache-aside",
    ],
  },
  {
    title: ["Hệ phân tán", "Distributed systems"],
    topics: { CAP: 2, Consensus: 6, Quorum: 5, "Distributed lock": 8, Lease: 8 },
    question: [
      "Một cụm ba nút bị chia thành hai phía. Phía nào được phép xác nhận đơn cuối cùng?",
      "A three-node cluster splits in two. Which side can confirm the last order?",
    ],
    flow: [
      [
        "split",
        "2 | 1",
        "Khi mạng bị chia cắt, CAP buộc ta cân nhắc nhất quán mạnh và khả năng luôn trả lời thành công cho thao tác liên quan.",
        "During a partition, CAP forces a choice between linearizability and availability for the affected operation.",
      ],
      [
        "server",
        "Leader",
        "Trong mô hình đồng thuận theo đa số, leader cần đủ số nút xác nhận trước khi chốt ghi.",
        "In majority-based consensus the leader needs enough acknowledgments to commit a write.",
      ],
      [
        "check",
        "2 / 3",
        "Hai nút tạo thành đa số. Nút đơn lẻ không thể tự chốt ghi cho cùng kho hàng.",
        "Two nodes form a majority. The isolated node cannot commit a write to that same inventory alone.",
      ],
      [
        "lock",
        "Lease",
        "Khóa phân tán có thể hết hạn khi tiến trình tạm dừng. Nơi ghi phải từ chối chủ cũ bằng số thứ tự tăng dần.",
        "A distributed lock may expire while a process pauses. Have the destination reject stale holders using increasing fencing tokens.",
      ],
    ],
    task: [
      "So sánh chính sách khi mất kết nối cho xem thực đơn và giữ sản phẩm cuối cùng.",
      "Compare partition policies for viewing a menu and reserving the last item.",
    ],
    answer: [
      "Có thể cho xem thực đơn cũ kèm thời điểm cập nhật. Tạm dừng giữ hàng ở phía mất đa số nếu không được bán vượt tồn kho.",
      "Serve an older menu with its timestamp. Suspend reservations on the minority side when overselling is unacceptable.",
    ],
    ref: ["etcd · Quorum and failure modes", "https://etcd.io/docs/v3.5/faq/"],
  },
  {
    title: ["Hàng đợi & sự kiện", "Messaging & events"],
    topics: { Queue: 1, "Pub/Sub": 2, Retry: 9, "Dead-letter queue": 9 },
    question: [
      "Email xác nhận bị lỗi. Làm sao vẫn nhận đơn và tránh gửi hai email khi thử lại?",
      "Email delivery fails. How can checkout proceed without sending duplicates on retry?",
    ],
    flow: [
      [
        "database",
        "Outbox",
        "Ghi đơn và sự kiện OrderCreated cùng giao dịch để không mất sự kiện sau khi commit.",
        "Commit the order and its OrderCreated event together so a crash after commit cannot lose the event.",
      ],
      [
        "layers",
        "Queue",
        "Chuyển sự kiện tới hàng đợi. Dùng pub/sub nếu cả kho và hệ thống thông báo cần nhận bản riêng.",
        "Relay the event to a queue. Use pub/sub for separate inventory and notification subscriptions.",
      ],
      [
        "mail",
        "Worker",
        "Consumer xử lý theo mã sự kiện. Chỉ xác nhận sau khi xử lý thành công. Thử lại có giới hạn với lỗi tạm thời.",
        "Process by event ID. Acknowledge after success and retry transient failures a limited number of times.",
      ],
      [
        "alert",
        "DLQ",
        "Sau nhiều lần lỗi, chuyển tin sang hàng đợi lỗi để kiểm tra. Theo dõi tuổi tin và lượng tồn đọng.",
        "After repeated failures, isolate the message in a dead-letter queue. Track message age and backlog.",
      ],
    ],
    task: [
      "Worker đã gửi email nhưng dừng trước khi xác nhận. Vẽ lần giao lại và cách tránh gửi trùng.",
      "The worker sent the email and crashed before acknowledgment. Show redelivery and duplicate prevention.",
    ],
    answer: [
      "Nếu nhà cung cấp hỗ trợ, dùng cùng khóa idempotency khi gửi lại. Chỉ ghi cờ đã gửi ở máy mình vẫn còn khoảng trống khi tiến trình dừng giữa hai thao tác.",
      "Reuse the same idempotency key if the provider supports it. A local sent flag alone leaves a crash window between delivery and recording.",
    ],
    ref: [
      "Amazon SQS · Dead-letter queues",
      "https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-dead-letter-queues.html",
    ],
  },
  {
    title: ["Kiến trúc ứng dụng", "Application architecture"],
    topics: { Monolith: 1, Microservices: 3, Saga: 7, CQRS: 11, Temporal: 14 },
    cases: {
      Temporal: {
        title: ["Temporal · Khôi phục đơn hàng", "Temporal · Order recovery"],
        question: [
          "Bạn giữ hàng 15 phút. Worker gặp sự cố sau khi ngân hàng thu tiền, còn thông báo thanh toán đến muộn. Khi nào có thể trả hàng về kho?",
          "Stock is held for 15 minutes. A worker fails after charging the card and the payment notification is late. When can you release the stock?",
        ],
        flow: [
          [
            "lock",
            "Reserve",
            "Lưu mã giữ hàng và thời hạn. Workflow đặt timer 15 phút cho đơn #42.",
            "Record the reservation ID and deadline. The Workflow starts a 15-minute timer for order #42.",
          ],
          [
            "key",
            "Charge",
            "Activity gửi khóa pay-42. Worker dừng trước khi báo kết quả nên chưa biết giao dịch đã thành công hay chưa.",
            "The Activity sends pay-42. Its worker stops before reporting the result, leaving payment status uncertain.",
          ],
          [
            "clock",
            "Timeout",
            "Timer kết thúc trong lúc thiếu Signal. Workflow yêu cầu một Activity tra cứu giao dịch bằng khóa cũ.",
            "The timer fires before a Signal arrives. The Workflow schedules an Activity to look up the transaction using the original key.",
          ],
          [
            "check",
            "Reconcile",
            "Nếu ngân hàng xác nhận đã thu, chốt đơn một lần. Khi Signal đến muộn, kiểm tra mã giao dịch để tránh giao hàng lần hai.",
            "If payment is confirmed, finalize once. Check the transaction ID when the late Signal arrives to avoid duplicate shipping.",
          ],
        ],
        task: [
          "Vẽ hai nhánh cho kết quả đã thu và từ chối. Nếu trạng thái vẫn chưa rõ khi hết hạn giữ hàng, bạn sẽ làm gì?",
          "Draw the paid and declined paths. What happens if the payment is still unresolved when the hold expires?",
        ],
        answer: [
          "Đã thu và còn giữ hàng thì xác nhận đơn. Nếu bị từ chối dứt khoát, giải phóng hàng. Khi chưa rõ, chuyển sang chờ đối soát với thời hạn cụ thể. Nếu buộc phải nhả hàng mà tiền đã thu, thực hiện hoàn tiền có khóa chống trùng. Kiểm tra cả hai thứ tự đến của Signal và timer.",
          "Confirm a paid order if the hold is valid. Release on a final decline. For an unknown outcome, reconcile within a defined deadline. If stock must be released despite a charge, issue an idempotent refund. Test both arrival orders of the Signal and timer.",
        ],
        ref: [
          "Hello Interview · Temporal",
          "https://www.hellointerview.com/learn/system-design/deep-dives/temporal",
        ],
        extra: ["Temporal · Workflow execution", "https://docs.temporal.io/workflow-execution"],
      },
    },
    question: [
      "Nhóm ba người đang phục vụ vài chục khách. Có nên tách thanh toán, kho và đơn hàng ngay?",
      "A team of three serves a few dozen customers. Should payment, stock and orders become separate services now?",
    ],
    flow: [
      [
        "box",
        "Monolith",
        "Bắt đầu với một ứng dụng chia mô-đun, một lần triển khai và ranh giới dữ liệu rõ ràng.",
        "Start with a modular monolith, one deployment and clear data ownership.",
      ],
      [
        "split",
        "Services",
        "Tách dịch vụ khi có nhu cầu mở rộng, sở hữu hoặc triển khai độc lập đủ lớn để bù chi phí vận hành.",
        "Split a service when independent scaling, ownership or deployment justifies its operating cost.",
      ],
      [
        "refresh",
        "Saga",
        "Khi giao dịch trải qua nhiều dịch vụ, mỗi bước có thao tác bù. Thanh toán thất bại thì hoàn phần hàng đã giữ.",
        "For cross-service work, define compensation per step. Release reserved stock if payment fails.",
      ],
      [
        "layers",
        "CQRS",
        "Nếu truy vấn báo cáo khác hẳn luồng ghi, cân nhắc mô hình đọc riêng. Dữ liệu đọc có thể cập nhật chậm.",
        "When reporting differs substantially from writes, consider a separate read model. It may lag.",
      ],
    ],
    task: [
      "Chọn kiến trúc cho bản đầu. Nêu một chỉ số khiến bạn đổi quyết định và cách xử lý nếu bước bù thất bại.",
      "Pick a first architecture. Give one metric that would change your mind and explain how to recover if compensation fails.",
    ],
    answer: [
      "Giữ đơn và kho trong cùng ứng dụng. Nếu xử lý ảnh chiếm phần lớn CPU và làm tăng p95 thanh toán, tách worker ảnh trước. Theo dõi thao tác bù chưa hoàn tất để thử lại an toàn.",
      "Keep orders and inventory together. If image processing consumes most CPU and raises checkout p95, isolate that worker first. Track incomplete compensation for safe retries.",
    ],
    ref: ["Microsoft Azure · Saga", "https://learn.microsoft.com/en-us/azure/architecture/patterns/saga"],
  },
  {
    title: ["Độ tin cậy & chịu lỗi", "Reliability & resilience"],
    topics: { Timeout: 1, Retry: 1, "Circuit breaker": 3, "Rate limiting": 4 },
    question: [
      "Cổng thanh toán phản hồi chậm trong giờ cao điểm. Làm sao bảo vệ những đơn còn lại?",
      "The payment gateway slows down at peak time. How do you protect other orders?",
    ],
    flow: [
      [
        "split",
        "Rate limit",
        "Giới hạn yêu cầu theo khách và giới hạn số thanh toán đang chạy để bảo vệ tài nguyên chung.",
        "Limit requests per customer and bound in-flight payments to protect shared resources.",
      ],
      [
        "clock",
        "Timeout",
        "Chia ngân sách thời gian cho từng phụ thuộc. Hết thời gian chờ không có nghĩa là thanh toán thất bại.",
        "Budget time per dependency. A timeout does not prove that a payment failed.",
      ],
      [
        "refresh",
        "Retry",
        "Chỉ thử lại khi an toàn và còn thời gian. Tăng dần khoảng chờ, thêm độ lệch ngẫu nhiên để tránh dồn tải.",
        "Retry only when safe and within the deadline. Increase delays and add jitter to spread retries.",
      ],
      [
        "alert",
        "Breaker",
        "Khi lỗi kéo dài, ngắt tạm đường gọi. Sau đó cho vài yêu cầu thăm dò để kiểm tra hồi phục.",
        "Temporarily stop calls during sustained failures. Use a few probes to check recovery.",
      ],
    ],
    task: [
      "Với ngân sách 2 giây, lập lịch gọi, thử lại và trả trạng thái khi chưa biết tiền đã bị trừ chưa.",
      "With a two-second budget, plan attempts, delays and a response when the charge outcome is unknown.",
    ],
    answer: [
      "Ví dụ, hai lần gọi 700 ms, chờ tối đa 200 ms giữa hai lần, còn 400 ms xử lý nội bộ. Dùng cùng khóa cho phép thử lại an toàn. Nếu chưa rõ, trả trạng thái chờ và đối soát.",
      "For example, two 700 ms attempts and up to 200 ms delay leave 400 ms internally. Reuse an idempotency key. If still uncertain, return pending and reconcile.",
    ],
    ref: [
      "AWS Builders’ Library · Timeouts & retries",
      "https://aws.amazon.com/builders-library/timeouts-retries-and-backoff-with-jitter/",
    ],
  },
  {
    title: ["Bảo mật", "Security"],
    topics: { Authentication: 1, Authorization: 3, RBAC: 2, Secrets: 4 },
    question: [
      "Một khách sửa mã đơn trên URL. Điều gì ngăn họ xem đơn của người khác?",
      "A customer changes an order ID in the URL. What stops them reading someone else’s order?",
    ],
    flow: [
      [
        "lock",
        "Login",
        "Đăng nhập xác nhận danh tính. Máy chủ kiểm tra phiên hoặc token trước khi sử dụng thông tin người dùng.",
        "Login establishes identity. Validate the session or token before trusting user information.",
      ],
      [
        "shield",
        "Policy",
        "Kiểm tra quyền ở mỗi yêu cầu. Phân biệt người mua, người bán và nhân viên hỗ trợ.",
        "Check authorization on every request. Distinguish buyers, sellers and support staff.",
      ],
      [
        "database",
        "Order",
        "Ràng buộc truy vấn bằng cả mã đơn và chủ sở hữu đã xác thực. Chỉ trả các trường cần thiết.",
        "Scope reads by order and authenticated owner. Return only the fields needed.",
      ],
      [
        "key",
        "Secrets",
        "Ứng dụng lấy thông tin kết nối từ kho bí mật với quyền tối thiểu. Lập kế hoạch xoay vòng và tránh ghi secret vào log.",
        "Retrieve credentials from a secrets store using least privilege. Plan rotation and keep secrets out of logs.",
      ],
    ],
    task: [
      "Lập bảng quyền xem, sửa, hủy đơn cho ba vai trò. Viết ca kiểm thử khách A yêu cầu đơn của khách B.",
      "Map view, edit and cancel permissions for three roles. Write a test for customer A requesting B’s order.",
    ],
    answer: [
      "Mặc định từ chối. Lấy danh tính từ phiên đã xác thực, kiểm tra cả quyền thao tác lẫn quan hệ với đơn. Ghi lại quyết định truy cập mà không ghi token.",
      "Deny by default. Derive identity from the validated session and check both the action and resource relationship. Audit the decision without logging tokens.",
    ],
    ref: [
      "OWASP · Authorization",
      "https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html",
    ],
    extra: [
      "OWASP · Secrets management",
      "https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html",
    ],
  },
  {
    title: ["Triển khai", "Deployment"],
    topics: { Container: 2, CI: 1, CD: 3, Canary: 4, Rollback: 5 },
    question: [
      "Phiên bản mới tính sai phí giao hàng. Làm sao giới hạn số đơn bị ảnh hưởng?",
      "A release calculates delivery fees incorrectly. How do you limit the number of affected orders?",
    ],
    flow: [
      [
        "code",
        "CI",
        "Kiểm thử quy tắc tính phí, giao diện API và thay đổi schema trước khi phát hành.",
        "Test fee rules, API contracts and schema changes before shipping.",
      ],
      [
        "box",
        "Container",
        "Đóng gói một lần, định danh image bằng digest và triển khai cùng bản đã kiểm thử.",
        "Build once, identify the image by digest and promote that tested artifact.",
      ],
      [
        "split",
        "Canary",
        "Chuyển một phần nhỏ lưu lượng sang bản mới. So sánh phí, tỷ lệ lỗi và p95 với bản cũ.",
        "Route a small share to the new version. Compare fees, errors and p95 against the baseline.",
      ],
      [
        "refresh",
        "Rollback",
        "Khi vượt ngưỡng, dừng tăng tải và chuyển về bản ổn định. Kiểm tra riêng các đơn đã tính sai.",
        "Stop rollout and revert to the stable version at a breach. Reconcile affected orders separately.",
      ],
    ],
    task: [
      "Thiết kế các bước 5%, 25%, 100%. Bản cũ còn chạy được nếu schema đã thay đổi không?",
      "Design 5%, 25% and 100% stages. Can the old application still run after the schema change?",
    ],
    answer: [
      "Thêm trường mới trước, duy trì tương thích trong thời gian chuyển đổi và chỉ xóa trường cũ sau cửa sổ rollback. Hoàn tác ứng dụng không tự sửa dữ liệu đã ghi.",
      "Expand the schema first, keep both versions compatible and retire old fields after the rollback window. Rolling back code does not repair prior writes.",
    ],
    ref: ["Kubernetes · Deployments", "https://kubernetes.io/docs/concepts/workloads/controllers/deployment/"],
  },
  {
    title: ["Giám sát, phục hồi & chi phí", "Monitoring, recovery & cost"],
    topics: { Logs: 2, Metrics: 1, p95: 3, Backup: 4, "RPO/RTO": 5 },
    question: [
      "Người dùng báo tạo đơn chậm, còn chi phí lưu trữ tăng gấp đôi. Bạn bắt đầu điều tra ở đâu?",
      "Checkout is slow and storage cost has doubled. Where do you start investigating?",
    ],
    flow: [
      [
        "pulse",
        "Metrics",
        "So sánh lưu lượng, lỗi, độ trễ và mức bão hòa. p95 là mốc mà 95% mẫu có độ trễ không vượt quá.",
        "Compare traffic, errors, latency and saturation. The 95th percentile is the threshold at or below which 95% of samples fall.",
      ],
      [
        "code",
        "Logs",
        "Dùng mã yêu cầu để nối log và trace. Tách thời gian chờ cơ sở dữ liệu khỏi thời gian gọi dịch vụ ngoài.",
        "Correlate logs and traces with request IDs. Separate database wait from external service latency.",
      ],
      [
        "database",
        "Restore",
        "Chọn mức mất dữ liệu chấp nhận được (RPO) và thời gian khôi phục mục tiêu (RTO). Diễn tập phục hồi từ backup.",
        "Set tolerable data loss (RPO) and recovery time (RTO). Rehearse restoring backups.",
      ],
      [
        "chart",
        "Cost",
        "Theo dõi chi phí trên mỗi đơn thành công. Kiểm tra dung lượng log, thời gian lưu và số bản sao.",
        "Track cost per successful order. Inspect log volume, retention and replica counts.",
      ],
    ],
    task: [
      "Đề xuất dashboard cho tạo đơn, một cảnh báo có thể hành động và bài kiểm tra phục hồi trong 30 phút.",
      "Sketch a checkout dashboard, one actionable alert and a 30-minute recovery drill.",
    ],
    answer: [
      "Đối chiếu p95 và lỗi theo phiên bản. Khôi phục trong môi trường riêng, kiểm tra số đơn và tổng tiền, rồi đo thời gian thực tế. So sánh chi phí mỗi đơn trước và sau khi đổi thời hạn lưu.",
      "Break out p95 and errors by release. Restore in isolation, verify order counts and totals, then measure elapsed time. Compare unit costs before and after retention changes.",
    ],
    ref: ["Google SRE · Monitoring", "https://sre.google/sre-book/monitoring-distributed-systems/"],
    extra: ["PostgreSQL · Backup & restore", "https://www.postgresql.org/docs/current/backup.html"],
  },
];
