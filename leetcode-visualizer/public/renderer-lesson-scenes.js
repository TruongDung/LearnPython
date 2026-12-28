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
  function sketch(width, height, body, label) {
    return `<div class="ls-scroll"><svg class="ls-sketch" role="img" aria-label="${escapeHtml(label)}" viewBox="0 0 ${width} ${height}" style="width:${width}px;min-width:${Math.min(width, Math.max(260, width * 0.72))}px">${body}</svg></div>`;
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

  const walkers = {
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
    ...Object.fromEntries(Object.keys(walkers).map((id) => [id, "walkView"])),
    4131: "messageView",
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
  function view(step, id) {
    const v = step[views[id] || "catalogLessonView"];
    if (!v) return null;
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
  function draw(step, id, t, predict, iteration) {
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
    if (id === 4131) html = message(v, t, predict);
    if (id === 4130) html = candyQueues(v, t, final);
    return `<section class="ls-scene" data-scene="${id}" data-line="${step.codeLines[0]}">${html}</section>`;
  }

  function important(id, v, line) {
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
    return !!prompt[id] && !!step?.[views[id] || "catalogLessonView"];
  }
  function lesson(trace, id) {
    const frames = [],
      iterations = [];
    let cursor = -1;
    trace.forEach((step, index) => {
      const v = view(step, id),
        line = step.codeLines[0];
      if ([137, 150].includes(id) && line === 4 && v.branch) cursor++;
      iterations.push(cursor);
      if (index === 0 || step.final || important(id, v, line))
        frames.push({ index, kind: step.final ? "result" : index ? "walk" : "predict" });
    });
    // Keep the overview usable on large inputs. Debug still exposes each statement.
    const stride = Math.ceil(frames.length / 42);
    const sample = frames.filter((f, i) => {
      if (i % stride === 0 || i === frames.length - 1) return true;
      if (walkers[id]) {
        const v = trace[f.index].walkView;
        return (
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
          : t(...prompt[id]),
      board: (f, guess, lang) =>
        draw(trace[f.index], id, translation(lang), f.kind === "predict", iterations[f.index]),
    };
  }
  // Keep interactive presets and alternate layouts available in Debug.
  const detailIds = new Set([115, 116, 117, 118, 123, 124, 128, 129, 131, 132, 135, 144, 145, 146, 151]);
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
