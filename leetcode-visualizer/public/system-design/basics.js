"use strict";

// One short walkthrough per roadmap stage. The figure key links to the matching full lesson.
const designBasics = [
  {
    figure: "requirements",
    name: ["Một đơn hàng", "An order"],
    title: ["Điều gì xảy ra khi bạn bấm “Đặt món”?", "What happens when you tap “Order”?"],
    steps: [
      {
        image: "phone",
        label: ["Điện thoại", "Phone"],
        explain: [
          "Bạn chọn một tô phở rồi bấm “Đặt món”. Điện thoại gửi yêu cầu đến máy chủ của quán.",
          "You choose a bowl of pho and tap “Order”. Your phone sends a request to the restaurant’s server.",
        ],
      },
      {
        image: "server",
        label: ["Máy chủ", "Server"],
        explain: [
          "Máy chủ là máy tính xử lý yêu cầu. Nó kiểm tra quán còn phở không và tính số tiền cần trả.",
          "A server is a computer that handles requests. It checks whether the restaurant still has pho and calculates the price.",
        ],
      },
      {
        image: "receipt",
        label: ["Đơn #42", "Order #42"],
        explain: [
          "Máy chủ lưu đơn rồi gửi lại mã #42. Bạn có thể dùng mã này để xem món đã được làm chưa.",
          "The server saves the order and sends back number 42. You can use it to check whether your food is ready.",
        ],
      },
    ],
    quiz: {
      question: ["Bấm nút xong, bạn đã chắc chắn có đơn chưa?", "Does tapping the button guarantee an order?"],
      answers: [
        ["Có, vì đã chọn món", "Yes, I picked a dish"],
        ["Chưa, cần chờ xác nhận", "No, I need confirmation"],
      ],
      correct: 1,
      why: [
        "Bấm nút chỉ gửi yêu cầu. Mã #42 cho biết máy chủ đã nhận và lưu đơn thành công.",
        "Tapping sends a request. Confirmation with number 42 tells you the server saved the order.",
      ],
    },
  },
  {
    figure: "dns",
    name: ["Tìm địa chỉ", "Finding an address"],
    title: ["Điện thoại tìm máy chủ của quán bằng cách nào?", "How does your phone find the server?"],
    steps: [
      {
        image: "phone",
        label: ["Tên miền", "Domain"],
        explain: [
          "Ứng dụng biết tên menu.example. Để gửi yêu cầu qua mạng, nó cần địa chỉ IP ứng với tên đó.",
          "The app knows the name menu.example. To send a request over the network, it needs an IP address for that name.",
        ],
      },
      {
        image: "globe",
        label: ["Tra DNS", "DNS lookup"],
        explain: [
          "DNS giống danh bạ. Điện thoại hỏi địa chỉ của menu.example và nhận về một địa chỉ IP, chẳng hạn 192.0.2.1.",
          "DNS works like a directory. Your phone looks up menu.example and gets an IP address such as 192.0.2.1.",
        ],
      },
      {
        image: "server",
        label: ["Máy chủ", "Server"],
        explain: [
          "Điện thoại kết nối tới địa chỉ vừa tìm được. Máy chủ nhận yêu cầu rồi trả về thực đơn.",
          "Your phone connects to that address. The server receives the request and returns the menu.",
        ],
      },
    ],
    quiz: {
      question: ["DNS giúp điện thoại tìm gì?", "What does DNS help the phone find?"],
      answers: [
        ["Địa chỉ máy chủ", "The server address"],
        ["Giá một tô phở", "The price of pho"],
      ],
      correct: 0,
      why: [
        "DNS giúp tìm địa chỉ. Máy chủ của quán mới là nơi trả về giá món.",
        "DNS finds the address. The restaurant’s server supplies the price.",
      ],
    },
  },
  {
    figure: "rest",
    name: ["Giao tiếp qua API", "Talking to an API"],
    title: ["Làm sao ứng dụng hỏi về đơn #42?", "How can the app ask about order #42?"],
    steps: [
      {
        image: "phone",
        label: ["Xem đơn", "View order"],
        explain: [
          "Bạn mở lịch sử và chọn đơn #42. Ứng dụng cần hỏi đúng đơn của bạn.",
          "You select order 42 from your history. The app needs to request that specific order.",
        ],
      },
      {
        image: "server",
        label: ["API", "API"],
        explain: [
          "API là cách hai chương trình giao tiếp theo quy ước. Ứng dụng gửi GET /orders/42 để hỏi thông tin đơn.",
          "An API is an agreed way for programs to communicate. The app sends GET /orders/42 to request order details.",
        ],
      },
      {
        image: "receipt",
        label: ["Đang nấu", "Cooking"],
        explain: [
          "Sau khi kiểm tra quyền xem, máy chủ trả trạng thái “Đang nấu”. Ứng dụng hiện trạng thái đó lên màn hình.",
          "After checking your access, the server replies “Cooking”. The app displays that status.",
        ],
      },
    ],
    quiz: {
      question: [
        "Bạn chỉ muốn xem đơn. Nên chọn thao tác nào?",
        "You only want to read the order. Which action fits?",
      ],
      answers: [
        ["POST /orders", "POST /orders"],
        ["GET /orders/42", "GET /orders/42"],
      ],
      correct: 1,
      why: [
        "GET đọc thông tin. Trong ứng dụng này, POST /orders dùng để tạo đơn mới.",
        "GET reads information. This app uses POST /orders to create an order.",
      ],
    },
  },
  {
    figure: "acid",
    name: ["Lưu dữ liệu", "Saving data"],
    title: ["Nếu còn đúng một suất, ai mua được?", "Who gets the last portion?"],
    steps: [
      {
        image: "box",
        label: ["Còn 1 suất", "1 left"],
        explain: [
          "Chỉ còn một suất phở. Hai khách cùng thấy con số 1 và cùng bấm đặt.",
          "One portion remains. Two customers see the same number and both place an order.",
        ],
      },
      {
        image: "database",
        label: ["Kho dữ liệu", "Database"],
        explain: [
          "Máy chủ chỉ trừ khi còn hàng. Việc trừ kho và lưu đơn được gộp thành một giao dịch. Nếu lưu đơn lỗi, kho được hoàn lại.",
          "The server decrements stock only if available. It saves the order and the stock change in one transaction. If saving fails, the stock change is undone.",
        ],
      },
      {
        image: "receipt",
        label: ["1 đơn", "1 order"],
        explain: [
          "Đơn đầu tiên thành công đưa số lượng về 0. Khi kiểm tra lại, khách còn lại nhận thông báo hết món.",
          "The first successful order takes stock to zero. The other customer gets a sold-out message after the stock check.",
        ],
      },
    ],
    quiz: {
      question: [
        "Nếu lưu đơn thất bại, kho nên còn bao nhiêu suất?",
        "If saving the only order fails, how many portions should remain?",
      ],
      answers: [
        ["1 suất", "1 portion"],
        ["0 suất", "0 portions"],
      ],
      correct: 0,
      why: [
        "Một giao dịch cho phép cả hai thay đổi cùng thành công hoặc cùng bị hủy.",
        "A transaction lets both changes succeed or both be undone.",
      ],
    },
  },
  {
    figure: "redisIntro",
    name: ["Bộ nhớ đệm", "Caching"],
    title: ["Vì sao mở lại thực đơn có thể nhanh hơn?", "Why can a menu load faster the second time?"],
    steps: [
      {
        image: "database",
        label: ["Đọc giá", "Look up"],
        explain: [
          "Lần đầu có người hỏi giá phở, máy chủ đọc giá 45.000 đồng từ cơ sở dữ liệu.",
          "The first time someone asks, the server reads the price of 45,000 VND from the database.",
        ],
      },
      {
        image: "cache",
        label: ["Lưu tạm", "Cache"],
        explain: [
          "Máy chủ giữ một bản sao của giá trong bộ nhớ đệm, gọi là cache. Redis có thể giữ bản sao này trong 60 giây.",
          "The server keeps a temporary copy in a cache. Redis can hold that copy for 60 seconds.",
        ],
      },
      {
        image: "phone",
        label: ["Xem lại", "Read again"],
        explain: [
          "Nếu bản sao vẫn còn, lần xem sau lấy giá ngay từ cache. Lúc mua, máy chủ kiểm tra lại giá vì quán có thể đã đổi giá.",
          "If the copy is still there, the next view reads it from cache. At checkout the server checks again because the price may have changed.",
        ],
      },
    ],
    quiz: {
      question: [
        "Giá trong cache có thể đã cũ. Lúc tính tiền nên làm gì?",
        "The cached price could be old. What should checkout do?",
      ],
      answers: [
        ["Luôn dùng giá lưu tạm", "Always use the cache"],
        ["Xác nhận giá hiện tại", "Verify the current price"],
      ],
      correct: 1,
      why: [
        "Bản sao giúp đọc nhanh. Nguồn giá chính giúp tính đúng tiền.",
        "The copy speeds up reads. The authoritative price keeps the total correct.",
      ],
    },
  },
  {
    figure: "partition",
    name: ["Khi mất kết nối", "Lost connections"],
    title: ["Mất mạng lúc trả tiền có nghĩa là chưa trả?", "Does a lost connection mean payment failed?"],
    steps: [
      {
        image: "phone",
        label: ["Trả tiền", "Pay"],
        explain: [
          "Bạn bấm trả tiền cho đơn #42. Máy chủ gửi yêu cầu kèm mã giao dịch tới ngân hàng.",
          "You pay for order 42. The server sends a transaction reference to the bank.",
        ],
      },
      {
        image: "offline",
        label: ["Mất mạng", "Offline"],
        explain: [
          "Ngân hàng có thể đã thu tiền trước khi phản hồi bị mất. Máy chủ chưa biết kết quả.",
          "The bank may have charged you before the reply was lost. The server does not know the outcome yet.",
        ],
      },
      {
        image: "receipt",
        label: ["Đối soát", "Verify"],
        explain: [
          "Máy chủ tra cứu bằng mã giao dịch ban đầu. Nếu ngân hàng xác nhận đã thu, đơn được đánh dấu đã trả.",
          "The server checks the original reference. If the bank confirms the charge, the order is marked paid.",
        ],
      },
    ],
    quiz: {
      question: ["Khi chưa biết kết quả, bước nào an toàn hơn?", "What is safer when the outcome is unknown?"],
      answers: [
        ["Tra giao dịch cũ", "Check the original payment"],
        ["Tạo khoản thu mới", "Make a new charge"],
      ],
      correct: 0,
      why: [
        "Tạo khoản thu mới có thể khiến khách bị trừ tiền hai lần.",
        "A new charge could make the customer pay twice.",
      ],
    },
  },
  {
    figure: "queue",
    name: ["Hàng đợi", "Queues"],
    title: ["Gửi email chậm có làm khách phải chờ?", "Should slow email delay checkout?"],
    steps: [
      {
        image: "receipt",
        label: ["Đã đặt", "Confirmed"],
        explain: [
          "Đơn đã được lưu. Khách cần biết mã đơn ngay, còn email có thể đến sau.",
          "The order is saved. The customer wants the order number now, but the email can arrive later.",
        ],
      },
      {
        image: "queue",
        label: ["Hàng đợi", "Queue"],
        explain: [
          "Hệ thống ghi việc gửi biên nhận vào hàng đợi. Đây là danh sách việc đang chờ xử lý.",
          "The system queues a job to send the receipt. A queue holds work until it can be processed.",
        ],
      },
      {
        image: "mail",
        label: ["Gửi thư", "Email"],
        explain: [
          "Một chương trình chạy nền lấy việc và gửi thư. Nếu dịch vụ email tạm bận, chương trình có thể thử lại.",
          "A background program picks up the job and sends the email. It can retry if the mail service is busy.",
        ],
      },
    ],
    quiz: {
      question: ["Việc nào có thể để sau khi xác nhận đơn?", "Which task can wait until after confirmation?"],
      answers: [
        ["Kiểm tra còn hàng", "Checking stock"],
        ["Gửi email biên nhận", "Emailing the receipt"],
      ],
      correct: 1,
      why: [
        "Cần biết còn hàng trước khi xác nhận. Email có thể đi qua hàng đợi.",
        "Stock must be checked first. The email can go through a queue.",
      ],
    },
  },
  {
    figure: "temporal",
    name: ["Tiếp tục sau sự cố", "Resuming after failure"],
    title: ["Máy chủ khởi động lại có cần làm từ đầu?", "Must an order start over after a restart?"],
    steps: [
      {
        image: "receipt",
        label: ["Đã trả", "Paid"],
        explain: [
          "Đơn đã trả tiền và đang chờ giao. Hệ thống cần nhớ bước nào đã xong.",
          "The order is paid and awaiting delivery. The system needs to remember completed steps.",
        ],
      },
      {
        image: "database",
        label: ["Lịch sử", "History"],
        explain: [
          "Một công cụ như Temporal ghi lại kết quả từng bước. Khi máy xử lý bị dừng, lịch sử đã lưu vẫn còn.",
          "A tool such as Temporal records step outcomes. The saved history survives the loss of a worker.",
        ],
      },
      {
        image: "box",
        label: ["Giao hàng", "Ship"],
        explain: [
          "Máy khác đọc lại lịch sử. Vì biên nhận đã được ghi, máy dùng lại kết quả rồi đặt giao hàng.",
          "Another worker reconstructs the order. With a receipt in history, it reuses that result and books delivery.",
        ],
      },
    ],
    quiz: {
      question: [
        "Lịch sử đã lưu biên nhận. Máy mới nên làm gì?",
        "The receipt is in history. What should the next worker do?",
      ],
      answers: [
        ["Tiếp tục giao hàng", "Continue with delivery"],
        ["Thu lại tiền", "Charge again"],
      ],
      correct: 0,
      why: [
        "Kết quả đã lưu cho biết bước thanh toán đã xong. Nếu thiếu kết quả, cần đối soát.",
        "The saved receipt confirms payment. A missing result calls for reconciliation.",
      ],
    },
  },
  {
    figure: "degrade",
    name: ["Giữ app hoạt động", "Staying available"],
    title: ["Gợi ý món bị lỗi, khách còn đặt được không?", "Can people order if recommendations fail?"],
    steps: [
      {
        image: "phone",
        label: ["Mở app", "Open app"],
        explain: [
          "Khách đã chọn món. Ứng dụng còn muốn hiện món ăn kèm.",
          "The customer chose a dish. The app also wants to suggest side dishes.",
        ],
      },
      {
        image: "offline",
        label: ["Gợi ý lỗi", "No extras"],
        explain: [
          "Dịch vụ gợi ý không phản hồi kịp. Ứng dụng ngừng chờ và ẩn phần gợi ý.",
          "The suggestion service takes too long. The app stops waiting and hides that section.",
        ],
      },
      {
        image: "receipt",
        label: ["Vẫn đặt được", "Order placed"],
        explain: [
          "Giỏ hàng, kiểm tra kho và thanh toán vẫn hoạt động. Khách đặt món bình thường.",
          "The cart, inventory check and payment still work. The customer completes checkout.",
        ],
      },
    ],
    quiz: {
      question: ["Khi quá tải, nên tạm bỏ phần nào trước?", "Under load, which feature can be paused first?"],
      answers: [
        ["Kiểm tra giá", "Price checks"],
        ["Món gợi ý", "Suggestions"],
      ],
      correct: 1,
      why: [
        "Tắt phần phụ giúp giữ tài nguyên cho việc đặt hàng và tính đúng tiền.",
        "Pausing optional work leaves capacity for ordering and accurate totals.",
      ],
    },
  },
  {
    figure: "authz",
    name: ["Quyền truy cập", "Access control"],
    title: ["Biết mã #42 có đủ để xem đơn của bạn?", "Is knowing number 42 enough to see your order?"],
    steps: [
      {
        image: "phone",
        label: ["Khách B", "Buyer B"],
        explain: [
          "Khách B đã đăng nhập và yêu cầu xem đơn #42 của khách A.",
          "Customer B signs in and asks to view customer A’s order 42.",
        ],
      },
      {
        image: "shield",
        label: ["Kiểm tra", "Check"],
        explain: [
          "Máy chủ so sánh tài khoản đang đăng nhập với chủ sở hữu đơn.",
          "The server compares the signed-in account with the owner of the order.",
        ],
      },
      {
        image: "lock",
        label: ["Từ chối", "Denied"],
        explain: [
          "Hai tài khoản khác nhau. Máy chủ từ chối trả thông tin địa chỉ và số điện thoại.",
          "The accounts differ. The server withholds the address and phone number.",
        ],
      },
    ],
    quiz: {
      question: ["Ai phải kiểm tra quyền xem đơn?", "Where must access to the order be checked?"],
      answers: [
        ["Máy chủ xử lý yêu cầu", "On the server"],
        ["Chỉ ở nút trên app", "Only on the app button"],
      ],
      correct: 0,
      why: [
        "Ẩn nút vẫn chưa đủ. Máy chủ phải kiểm tra từng yêu cầu xem đơn.",
        "Hiding a button is insufficient. The server must check every request.",
      ],
    },
  },
  {
    figure: "canary",
    name: ["Ra mắt bản mới", "Rolling out a change"],
    title: ["Làm sao thử cách tính phí giao hàng mới?", "How can we test a new delivery fee rule?"],
    steps: [
      {
        image: "server",
        label: ["Bản mới", "New version"],
        explain: [
          "Nhóm phát triển đã kiểm thử cách tính phí mới và muốn đưa vào sử dụng.",
          "The team has tested the new fee rule and wants to release it.",
        ],
      },
      {
        image: "split",
        label: ["Thử 5%", "Try 5%"],
        explain: [
          "Chỉ chuyển 5 trong mỗi 100 yêu cầu sang bản mới. Các yêu cầu còn lại vẫn dùng bản cũ.",
          "Send five out of every hundred requests to the new version. The rest use the old one.",
        ],
      },
      {
        image: "chart",
        label: ["So sánh", "Compare"],
        explain: [
          "So sánh phí và lỗi. Nếu ổn định, tăng dần tỷ lệ. Nếu phát hiện sai, dừng bản mới và rà lại đơn bị ảnh hưởng.",
          "Compare fees and errors. Expand gradually if results look healthy. If fees are wrong, stop the rollout and review affected orders.",
        ],
      },
    ],
    quiz: {
      question: ["Bản mới tính phí sai. Bạn sẽ làm gì?", "The new version charges the wrong fee. What next?"],
      answers: [
        ["Mở cho mọi khách", "Roll out to everyone"],
        ["Dừng và đối soát", "Stop and reconcile"],
      ],
      correct: 1,
      why: [
        "Thử trên một nhóm nhỏ giới hạn số khách bị ảnh hưởng khi có lỗi.",
        "A small rollout limits how many customers are affected by a mistake.",
      ],
    },
  },
  {
    figure: "p95",
    name: ["Đo độ trễ", "Measuring latency"],
    title: ["Vì sao có người phải chờ rất lâu?", "Why do some customers wait so long?"],
    steps: [
      {
        image: "phone",
        label: ["100 đơn", "100 orders"],
        explain: [
          "Đo thời gian tạo từng đơn trong 100 đơn hàng. Có 94 đơn mất 0,1 giây nhưng 6 đơn mất 2 giây.",
          "Time 100 orders. Ninety-four take 0.1 seconds, while six take 2 seconds.",
        ],
      },
      {
        image: "clock",
        label: ["Trung bình", "Average"],
        explain: [
          "Trung bình chỉ là 0,214 giây. Con số này che đi trải nghiệm của sáu người chờ lâu.",
          "The mean is only 0.214 seconds. That hides the delay experienced by six people.",
        ],
      },
      {
        image: "chart",
        label: ["p95", "p95"],
        explain: [
          "Xếp 100 đơn từ nhanh tới chậm. Đơn thứ 95 đã thuộc nhóm chậm nên p95 theo cách tính này là 2 giây.",
          "Sort the 100 orders from fastest to slowest. The 95th is in the slow group, so p95 by this method is 2 seconds.",
        ],
      },
    ],
    quiz: {
      question: ["Trong ví dụ này, đơn thứ 95 mất bao lâu?", "How long did the 95th order take here?"],
      answers: [
        ["2 giây", "2 seconds"],
        ["0,1 giây", "0.1 seconds"],
      ],
      correct: 0,
      why: [
        "Chỉ 94 đơn đầu mất 0,1 giây. Các đơn từ 95 đến 100 đều mất 2 giây.",
        "Only the first 94 take 0.1 seconds. Orders 95 through 100 take 2 seconds.",
      ],
    },
  },
  {
    figure: "shortCreate",
    name: ["Bài tập", "Exercise"],
    title: ["URL Shortener hoạt động thế nào?", "How does a URL shortener work?"],
    steps: [
      {
        image: "phone",
        label: ["Link gốc", "Long URL"],
        explain: [
          "Quán muốn gửi thực đơn qua tin nhắn. Chủ quán nhập địa chỉ shop.example/menu/pho để tạo link ngắn.",
          "The restaurant wants to text its menu. The owner enters shop.example/menu/pho to get a shorter link.",
        ],
      },
      {
        image: "database",
        label: ["Lưu mã", "Save code"],
        explain: [
          "Máy chủ lưu mã Pho7aQ2 cùng địa chỉ thực đơn. Quán nhận link s.example/Pho7aQ2 để chia sẻ.",
          "The server stores Pho7aQ2 alongside the menu address. The restaurant shares s.example/Pho7aQ2.",
        ],
      },
      {
        image: "globe",
        label: ["Mở thực đơn", "Open menu"],
        explain: [
          "Khách bấm link ngắn. Máy chủ tra mã Pho7aQ2 rồi trả về địa chỉ gốc để trình duyệt mở thực đơn.",
          "A customer taps the link. The server looks up Pho7aQ2 and returns the original address so the browser can open the menu.",
        ],
      },
    ],
    quiz: {
      question: [
        "Quán đổi trang thực đơn. Muốn giữ link đã gửi, cần sửa gì?",
        "The menu moves. What should change to keep the shared link working?",
      ],
      answers: [
        ["Địa chỉ đích", "Destination URL"],
        ["Mã Pho7aQ2", "Code Pho7aQ2"],
      ],
      correct: 0,
      why: [
        "Giữ nguyên mã trên link và cập nhật địa chỉ đích mà máy chủ tra được.",
        "Keep the code in the shared link and update the destination the server looks up.",
      ],
    },
  },
];

// A small set of recurring illustrations keeps each part of the order recognizable.
function guideImage(image, icon) {
  const drawings = {
    phone: `<rect x="23" y="5" width="54" height="90" rx="10" fill="var(--card)"/>
      <path d="M44 12h12M43 88h14"/>
      <path class="wash" d="M32 46h36a18 17 0 0 1-36 0Z"/>
      <path d="M30 46h40M43 64h14M42 37q-4-4 0-9M51 38q-4-5 0-11M60 37q-4-4 0-9"/>
      <rect x="33" y="73" width="34" height="7" rx="3.5" fill="currentColor" stroke="none"/>`,
    server: [14, 41, 68]
      .map(
        (y) => `<g transform="translate(0 ${y})">
      <rect x="10" width="80" height="20" rx="5" fill="var(--card)"/>
      <circle cx="22" cy="10" r="3" fill="currentColor" stroke="none"/>
      <path d="M34 10h20m15-3v6m8-6v6"/></g>`,
      )
      .join(""),
    receipt: `<path d="M20 8h60v82l-10-6-10 6-10-6-10 6-10-6-10 6Z" fill="var(--card)"/>
      <path d="M32 23h36M32 34h19m9 0h8"/><circle class="wash" cx="50" cy="59" r="15"/>
      <path d="m43 59 5 5 10-11"/>`,
    offline: `<path d="M10 35Q43 7 79 27M27 51Q45 36 58 41M70 44l5 6M41 66q9-9 18 0M50 79h.2M12 11l76 78"/>`,
    queue: `<path d="M7 23h86M7 77h86"/>${[10, 39, 68].map((x) => `<rect class="wash" x="${x}" y="32" width="22" height="36" rx="4"/><path d="M${x + 6} 44h10m-10 8h7"/>`).join("")}`,
    cache: `<ellipse class="wash" cx="50" cy="21" rx="35" ry="12"/><path d="M15 21v52a35 12 0 0 0 70 0V21M15 47a35 12 0 0 0 70 0"/>
      <circle fill="var(--card)" cx="70" cy="67" r="23"/><path d="M73 52 60 69h9l-2 12 13-17h-9Z" fill="currentColor"/>`,
  };
  return drawings[image]
    ? `<svg viewBox="0 0 100 100" aria-hidden="true">${drawings[image]}</svg>`
    : icon(image);
}

function createDesignGuide(root, menu, saved, icon, store, study, practice) {
  const lessons = designBasics;
  const valid = (id) => Number.isInteger(id) && id >= 0 && id < lessons.length;
  let index = valid(saved?.index) ? saved.index : 0;
  let step = [0, 1, 2, 3].includes(saved?.step) ? saved.step : 0;
  const completed = new Set(Array.isArray(saved?.completed) ? saved.completed.filter(valid) : []);
  let choice = step === 3 && saved?.passed && completed.has(index) ? lessons[index].quiz.correct : null;
  let tr;
  const at = (id) => root.querySelector("#" + id);
  function persist() {
    store({ index, step, completed: [...completed], passed: choice === lessons[index].quiz.correct });
  }
  function contents() {
    menu.innerHTML = `<div class="bar">
      <h3 id="contentsTitle">${tr("Mục lục", "Contents")} · ${completed.size}/${lessons.length}</h3>
      <button aria-label="${tr("Đóng", "Close")}">${icon("close")}</button></div>
      <nav>${lessons
        .map(
          (lesson, i) => `<button data-guide="${i}" ${i === index ? 'aria-current="step"' : ""}>
        <span>${String(i + 1).padStart(2, "0")}</span>${tr(...lesson.name)}${completed.has(i) ? icon("check") : ""}</button>`,
        )
        .join("")}</nav>`;
    menu.onclick = (e) => {
      const link = e.target.closest("button");
      if (!link && e.target !== menu) return;
      menu.close();
      if (link?.dataset.guide !== undefined) move(Number(link.dataset.guide), 0);
    };
    menu.showModal();
    menu.querySelector("[aria-current]").focus();
  }
  function move(id, n) {
    index = id;
    step = n;
    choice = null;
    persist();
    render(tr);
    at("guideTitle").focus({ preventScroll: true });
    if (root.getBoundingClientRect().top < 0) root.scrollIntoView({ block: "start" });
    root.querySelector(".guide-actions").scrollIntoView({ block: "nearest" });
  }
  function showQuiz() {
    const { question, answers, correct, why } = lessons[index].quiz;
    const passed = choice === correct;
    at("guideCopy").innerHTML = `<h3>${tr(...question)}</h3>
      <div class="guide-options">${answers
        .map(
          (label, i) => `<button data-choice="${i}" class="${choice === i ? (passed ? "right" : "wrong") : ""}">
        ${choice === i ? icon(passed ? "check" : "close") : String.fromCharCode(65 + i) + "."} ${tr(...label)}</button>`,
        )
        .join("")}</div>
      <p role="status">${choice === null ? "" : (passed ? tr("Chính xác! ", "Correct! ") : tr("Thử lại nhé. ", "Try again. ")) + tr(...why)}</p>`;
    at("guideCopy")
      .querySelectorAll("button")
      .forEach((button, i) => {
        button.disabled = passed;
        button.onclick = () => {
          choice = i;
          if (i === correct) {
            completed.add(index);
            persist();
            updateProgress();
          }
          showQuiz();
          if (i === correct) at("guideForward").focus({ preventScroll: true });
          else at("guideCopy").querySelectorAll("button")[i].focus({ preventScroll: true });
          root.querySelector(".guide-actions").scrollIntoView({ block: "nearest" });
        };
      });
    at("guideForward").disabled = !passed;
    if (passed && index === lessons.length - 1) {
      at("guideForward").innerHTML = tr("Luyện tập", "Practice") + icon("next");
      at("guideForward").onclick = practice;
    }
  }
  function updateProgress() {
    at("guideProgress").innerHTML = lessons
      .map((_, i) => `<i class="${completed.has(i) ? "done" : i === index ? "now" : ""}"></i>`)
      .join("");
    at("guideProgress").setAttribute(
      "aria-label",
      tr("Đã hoàn thành", "Completed") + " " + completed.size + "/" + lessons.length,
    );
    at("guideCount").textContent =
      completed.size === lessons.length
        ? tr(`Hoàn thành ${lessons.length} bài`, `All ${lessons.length} complete`)
        : tr("Bài ", "Lesson ") + (index + 1) + " / " + lessons.length;
  }
  function render(translate) {
    tr = translate;
    const lesson = lessons[index];
    const quiz = step === 3;
    const next = quiz
      ? tr("Bài tiếp theo", "Next lesson")
      : step === 2
        ? tr("Thử sức", "Quick check")
        : tr("Tiếp theo", "Next step");
    root.innerHTML = `<div class="guide-head">
      <button id="openContents" aria-haspopup="dialog">${icon("book")} ${tr("Mục lục", "Contents")}</button>
      <div id="guideProgress" role="img"></div>
      <span id="guideCount"></span>
    </div>
    <div class="guide-body">
      <div class="guide-eyebrow">${tr(...lesson.name)}</div>
      <h2 id="guideTitle" tabindex="-1">${tr(...lesson.title)}</h2>
      <div class="guide-story">
        ${lesson.steps
          .map(
            (
              { image, label },
              i,
            ) => `<button data-scene="${i}" aria-pressed="${i === step}" class="${i < step ? "seen" : ""}">
          <span>${guideImage(image, icon)}</span>${tr(...label)}
        </button>${i < 2 ? `<div class="trail ${step > i ? "traveled" : ""}" aria-hidden="true"></div>` : ""}`,
          )
          .join("")}
      </div>
      <div id="guideCopy" aria-live="polite">${quiz ? "" : `<div class="guide-step">${tr("Bước", "Step")} ${step + 1} / 3</div><p>${tr(...lesson.steps[step].explain)}</p>`}</div>
    </div>
    <div class="guide-actions">
      <button id="guideBack" ${!step && !index ? "disabled" : ""}>${icon("back")} ${tr("Quay lại", "Back")}</button>
      <button id="moreTheory" aria-haspopup="dialog">${tr("Xem lý thuyết", "View theory")} ${icon("book")}</button>
      <button class="primary" id="guideForward">${next} ${icon("next")}</button>
    </div>`;
    updateProgress();
    at("openContents").onclick = contents;
    root.querySelectorAll("[data-scene]").forEach((btn, i) => (btn.onclick = () => move(index, i)));
    at("guideBack").onclick = () => (step ? move(index, step - 1) : move(index - 1, 2));
    at("moreTheory").onclick = () => study(index, lesson.figure);
    at("guideForward").onclick = () => (quiz ? move(index + 1, 0) : move(index, step + 1));
    if (quiz) showQuiz();
  }
  return render;
}
