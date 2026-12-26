// LeetCode Visualizer — Binary Tree (general) problems: traversals, depth, path sum.
// Uses tree view for visualization. parseTree is a generic level-order parser.

// ─── Helpers ───
function parseTree(input) {
  // Input: "1,2,3,null,5" or array. Strict array indexing (children of i at 2i+1, 2i+2).
  let arr;
  if (typeof input === "string") {
    arr = input.split(",").map((s) => {
      const t = s.trim();
      return t === "null" || t === "" ? null : Number(t);
    });
  } else {
    arr = input;
  }
  if (!arr.length || arr[0] === null) return null;
  const nodes = arr.map((v, i) => (v !== null ? { id: i, val: v, left: null, right: null } : null));
  for (let i = 0; i < nodes.length; i++) {
    if (!nodes[i]) continue;
    const li = 2 * i + 1, ri = 2 * i + 2;
    if (li < nodes.length && nodes[li]) nodes[i].left = nodes[li];
    if (ri < nodes.length && nodes[ri]) nodes[i].right = nodes[ri];
  }
  return nodes[0];
}

function parseNaryTree(input) {
  const raw = Array.isArray(input)
    ? input
    : String(input).trim().replace(/^\[|\]$/g, "").split(",").map((value) => value.trim());
  const values = raw.map((value) => {
    if (value === null || value === undefined || String(value).toLowerCase() === "null" || String(value) === "") return null;
    const number = Number(value);
    if (!Number.isInteger(number)) throw new Error("N-ary tree values must be integers or null");
    return number;
  });
  if (!values.length || values[0] === null) return null;

  let nextId = 0;
  const root = { id: nextId++, val: values[0], children: [], parentId: null, depth: 0 };
  const queue = [root];
  let index = 1;
  if (values[index] === null) index++;
  while (queue.length && index < values.length) {
    const parent = queue.shift();
    while (index < values.length && values[index] !== null) {
      const child = { id: nextId++, val: values[index], children: [], parentId: parent.id, depth: parent.depth + 1 };
      parent.children.push(child);
      queue.push(child);
      index++;
    }
    if (values[index] === null) index++;
  }
  if (index < values.length) throw new Error("Invalid N-ary level-order input: too many child groups");
  return root;
}

function collectNaryNodes(root) {
  if (!root) return [];
  const nodes = [];
  const queue = [root];
  while (queue.length) {
    const node = queue.shift();
    nodes.push({ id: node.id, value: node.val, parentId: node.parentId, depth: node.depth, children: node.children.map((child) => child.id) });
    queue.push(...node.children);
  }
  return nodes;
}

function treeToVizNodes(root, hlSet, wordSet) {
  const vizNodes = [];
  let nextX = 0;
  function dfs(node, depth, parentId) {
    if (!node) return -1;
    dfs(node.left, depth + 1, node.id);
    const x = nextX++;
    dfs(node.right, depth + 1, node.id);
    vizNodes.push({
      id: node.id,
      label: String(node.val),
      x,
      y: depth,
      parentId,
      isWord: wordSet ? wordSet.has(node.id) : false,
      hl: hlSet ? hlSet.has(node.id) : false,
    });
    return x;
  }
  dfs(root, 0, null);
  return vizNodes;
}

function snapshot(root, opts) {
  const nodes = treeToVizNodes(root, opts.hlSet, opts.wordSet);
  (opts.nullChildren || []).forEach((child) => {
    const parent = nodes.find((node) => node.id === child.parentId);
    if (!parent) return;
    nodes.push({
      id: child.id,
      label: "null",
      x: parent.x + (child.side === "left" ? -0.82 : 0.82),
      y: parent.y + 1,
      parentId: parent.id,
      isNull: true,
      hl: false,
      isWord: false,
    });
  });
  return {
    title: opts.title,
    arr: [],
    tree: { nodes, annotations: opts.annotations },
    highlight: [],
    mark: [],
    codeLines: opts.codeLines || [],
    codeBlock: opts.codeBlock,
    queueView: opts.queueView,
    lcaDeepestView: opts.lcaDeepestView,
    maxDepthView: opts.maxDepthView,
    rightSideBfsView: opts.rightSideBfsView,
    rightSideDfsView: opts.rightSideDfsView,
    vars: opts.vars || [],
    note: opts.note,
  };
}

const TREE_CAT = { key: "binary-tree", vi: "Cây nhị phân", en: "Binary Tree" };

// Find a node by value (first match in preorder).
function findNode(root, val) {
  let found = null;
  (function dfs(n) { if (!n || found) return; if (n.val === val) { found = n; return; } dfs(n.left); dfs(n.right); })(root);
  return found;
}

// Map each node id → its parent node (null for root).
function buildParents(root) {
  const parent = new Map();
  (function dfs(n, p) { if (!n) return; parent.set(n.id, p); dfs(n.left, n); dfs(n.right, n); })(root, null);
  return parent;
}

// ─── 144: Binary Tree Preorder Traversal (Root → Left → Right) ───
function buildSteps144(input) {
  const root = parseTree(input); const steps = []; const result = []; const visited = new Set();
  steps.push(snapshot(root, {
    title: { vi: "Preorder: Gốc → Trái → Phải", en: "Preorder: Root → Left → Right" },
    codeLines: [2, 3], vars: [{ name: "order", value: "Root, Left, Right" }, { name: "result", value: "[]" }],
    note: { vi: `Preorder: THĂM nút gốc TRƯỚC, rồi đệ quy con trái, rồi con phải.`, en: `Preorder: VISIT the root FIRST, then recurse left, then right.` },
  }));
  function dfs(node) {
    if (!node) return;
    result.push(node.val); visited.add(node.id);
    steps.push(snapshot(root, {
      title: { vi: `Thăm ${node.val} → thêm vào kết quả`, en: `Visit ${node.val} → add to result` },
      hlSet: new Set([node.id]), wordSet: new Set(visited), codeLines: [3],
      vars: [{ name: "current", value: node.val }, { name: "result", value: `[${result.join(",")}]` }],
      note: { vi: `Thăm gốc trước khi đi xuống con. result = [${result.join(",")}].`, en: `Visit root before descending. result = [${result.join(",")}].` },
    }));
    dfs(node.left); dfs(node.right);
  }
  dfs(root);
  const fs = snapshot(root, {
    title: { vi: `Kết quả: [${result.join(",")}]`, en: `Result: [${result.join(",")}]` },
    wordSet: new Set(visited), vars: [{ name: "answer", value: `[${result.join(",")}]` }],
    note: { vi: `Preorder hoàn tất.`, en: `Preorder complete.` },
  }); fs.final = true; steps.push(fs);
  return { input, answer: `[${result.join(",")}]`, steps };
}

// ─── 94: Binary Tree Inorder Traversal (Left → Root → Right) ───
function buildSteps94(input) {
  const root = parseTree(input); const steps = []; const result = []; const visited = new Set();
  steps.push(snapshot(root, {
    title: { vi: "Inorder: Trái → Gốc → Phải", en: "Inorder: Left → Root → Right" },
    codeLines: [2, 3], vars: [{ name: "order", value: "Left, Root, Right" }, { name: "result", value: "[]" }],
    note: { vi: `Inorder: đệ quy con TRÁI trước, rồi THĂM gốc, rồi con phải. (Với BST → thứ tự tăng dần.)`, en: `Inorder: recurse LEFT first, then VISIT root, then right. (For a BST → ascending order.)` },
  }));
  function dfs(node) {
    if (!node) return;
    dfs(node.left);
    result.push(node.val); visited.add(node.id);
    steps.push(snapshot(root, {
      title: { vi: `Thăm ${node.val} → thêm vào kết quả`, en: `Visit ${node.val} → add to result` },
      hlSet: new Set([node.id]), wordSet: new Set(visited), codeLines: [4],
      vars: [{ name: "current", value: node.val }, { name: "result", value: `[${result.join(",")}]` }],
      note: { vi: `Đã xong con trái → thăm gốc ${node.val}. result = [${result.join(",")}].`, en: `Left subtree done → visit root ${node.val}. result = [${result.join(",")}].` },
    }));
    dfs(node.right);
  }
  dfs(root);
  const fs = snapshot(root, {
    title: { vi: `Kết quả: [${result.join(",")}]`, en: `Result: [${result.join(",")}]` },
    wordSet: new Set(visited), vars: [{ name: "answer", value: `[${result.join(",")}]` }],
    note: { vi: `Inorder hoàn tất.`, en: `Inorder complete.` },
  }); fs.final = true; steps.push(fs);
  return { input, answer: `[${result.join(",")}]`, steps };
}

// ─── 145: Binary Tree Postorder Traversal (Left → Right → Root) ───
function buildSteps145(input) {
  const root = parseTree(input); const steps = []; const result = []; const visited = new Set();
  steps.push(snapshot(root, {
    title: { vi: "Postorder: Trái → Phải → Gốc", en: "Postorder: Left → Right → Root" },
    codeLines: [2, 3], vars: [{ name: "order", value: "Left, Right, Root" }, { name: "result", value: "[]" }],
    note: { vi: `Postorder: đệ quy con TRÁI, rồi con PHẢI, cuối cùng mới THĂM gốc.`, en: `Postorder: recurse LEFT, then RIGHT, finally VISIT the root.` },
  }));
  function dfs(node) {
    if (!node) return;
    dfs(node.left); dfs(node.right);
    result.push(node.val); visited.add(node.id);
    steps.push(snapshot(root, {
      title: { vi: `Thăm ${node.val} → thêm vào kết quả`, en: `Visit ${node.val} → add to result` },
      hlSet: new Set([node.id]), wordSet: new Set(visited), codeLines: [5],
      vars: [{ name: "current", value: node.val }, { name: "result", value: `[${result.join(",")}]` }],
      note: { vi: `Đã xong cả 2 con → thăm gốc ${node.val}. result = [${result.join(",")}].`, en: `Both children done → visit root ${node.val}. result = [${result.join(",")}].` },
    }));
  }
  dfs(root);
  const fs = snapshot(root, {
    title: { vi: `Kết quả: [${result.join(",")}]`, en: `Result: [${result.join(",")}]` },
    wordSet: new Set(visited), vars: [{ name: "answer", value: `[${result.join(",")}]` }],
    note: { vi: `Postorder hoàn tất.`, en: `Postorder complete.` },
  }); fs.final = true; steps.push(fs);
  return { input, answer: `[${result.join(",")}]`, steps };
}

// ─── 104: Maximum Depth of Binary Tree ───
function buildSteps104(input) {
  const root = parseTree(input);
  const steps = [];
  const callStack = [];
  const returnedDepths = new Map();
  let visualMax = 0;

  const sideText = (side, language) => {
    if (side === "root") return language === "vi" ? "gốc" : "root";
    if (language === "vi") return side === "left" ? "trái" : "phải";
    return side;
  };

  function annotationsFor(current, nextCall, nullChild) {
    const annotations = {};
    const existingLabels = (id) => {
      const annotation = annotations[id];
      if (!annotation) return [];
      if (Array.isArray(annotation.labels)) return [...annotation.labels];
      return [{ label: annotation.label, kind: annotation.kind || "" }];
    };
    returnedDepths.forEach((depth, id) => {
      annotations[id] = { label: `↩ depth ${depth}`, kind: "md-return" };
    });
    if (current) {
      // While a frame is active, show one CURRENT badge instead of stacking it
      // with its completed return-depth badge at the same tree position.
      annotations[current.id] = {
        labels: [{ label: `CURRENT · level ${callStack[callStack.length - 1].level}`, kind: "md-current" }],
      };
    }
    if (nextCall && nextCall.node) {
      const labels = existingLabels(nextCall.node.id);
      labels.push({ label: `NEXT · ${nextCall.side.toUpperCase()}`, kind: "md-next" });
      annotations[nextCall.node.id] = { labels };
    }
    if (nullChild) {
      annotations[nullChild.id] = { label: `${nullChild.side.toUpperCase()} = None`, kind: "md-null" };
    }
    return annotations;
  }

  function makeView(opts) {
    const frame = callStack[callStack.length - 1] || null;
    const current = Object.prototype.hasOwnProperty.call(opts, "current") ? opts.current : frame && frame.node;
    return {
      phase: opts.phase,
      current: current ? { id: current.id, value: current.val } : null,
      currentLevel: frame ? frame.level : null,
      currentSide: frame ? frame.side : null,
      stack: callStack.map((item) => ({
        value: item.node ? item.node.val : null,
        level: item.level,
        side: item.side,
        stage: item.stage,
      })),
      nextCall: opts.nextCall ? {
        value: opts.nextCall.node ? opts.nextCall.node.val : null,
        level: opts.nextCall.level,
        side: opts.nextCall.side,
      } : null,
      leftDepth: opts.leftDepth,
      rightDepth: opts.rightDepth,
      returnDepth: opts.returnDepth,
      formula: opts.formula || null,
      visualMaxBefore: opts.visualMaxBefore,
      visualMaxAfter: opts.visualMaxAfter,
      maxUpdated: opts.maxUpdated,
      completed: [...returnedDepths.entries()].map(([id, depth]) => ({ id, depth })),
    };
  }

  function addStep(opts) {
    const frame = callStack[callStack.length - 1] || null;
    const current = Object.prototype.hasOwnProperty.call(opts, "current") ? opts.current : frame && frame.node;
    const highlighted = new Set(opts.highlightIds || []);
    if (current) highlighted.add(current.id);
    if (opts.nextCall && opts.nextCall.node) highlighted.add(opts.nextCall.node.id);
    if (opts.parent) highlighted.add(opts.parent.id);
    const vars = [...(opts.vars || [])];
    if (!vars.some((item) => item.name === "call stack")) {
      vars.push({ name: "call stack", value: callStack.length ? `[${callStack.map((item) => item.node ? item.node.val : "None").join(" → ")}]` : "[]" });
    }
    const treeStep = snapshot(root, {
      title: opts.title,
      hlSet: highlighted,
      wordSet: new Set(returnedDepths.keys()),
      annotations: annotationsFor(current, opts.nextCall, opts.nullChild),
      nullChildren: opts.nullChild ? [opts.nullChild] : [],
      codeLines: opts.codeLines,
      maxDepthView: makeView({ ...opts, current }),
      vars,
      note: opts.note,
    });
    steps.push(treeStep);
  }

  addStep({
    title: { vi: "Quy tắc: node đợi cả hai nhánh rồi mới return", en: "Rule: a node waits for both branches before returning" },
    codeLines: [2], phase: "intro", current: null,
    vars: [{ name: "rule", value: "depth(node) = 1 + max(left, right)" }, { name: "base case", value: "depth(None) = 0" }],
    note: { vi: "Đây là DFS hậu tự (postorder): tính depth từ lá đi ngược lên root. Số level trên cây bắt đầu từ 0, còn depth trả về bắt đầu từ 1 ở lá.", en: "This is postorder DFS: compute depths from leaves back to the root. Tree levels start at 0, while a leaf returns depth 1." },
  });

  function dfs(node, parent, side, level) {
    callStack.push({ node, side, level, stage: "enter" });
    addStep({
      title: { vi: `Vào maxDepth(${node ? node.val : "None"})`, en: `Enter maxDepth(${node ? node.val : "None"})` },
      codeLines: [3], phase: "enter", parent,
      vars: [{ name: "node", value: node ? node.val : "None" }, { name: "level", value: level }, { name: "called from", value: sideText(side, "en") }],
      note: node
        ? { vi: `Push frame cho node ${node.val}. Trước hết kiểm tra base case ở dòng 3.`, en: `Push a frame for node ${node.val}. First check the base case on line 3.` }
        : { vi: `Push frame None: đây là lời gọi cho con ${sideText(side, "vi")} không tồn tại.`, en: `Push a None frame: this call is for a missing ${sideText(side, "en")} child.` },
    });

    const isNull = !node;
    callStack[callStack.length - 1].stage = "check-base";
    addStep({
      title: { vi: `if not root → ${isNull ? "ĐÚNG" : "SAI"}`, en: `if not root → ${isNull ? "TRUE" : "FALSE"}` },
      codeLines: [3], phase: "check-base", parent,
      vars: [{ name: "node", value: node ? node.val : "None" }, { name: "not root", value: isNull }],
      note: isNull
        ? { vi: "root là None nên điều kiện đúng; nhánh rỗng có depth bằng 0.", en: "root is None, so the condition is true; an empty branch has depth 0." }
        : { vi: `root là node ${node.val}, nên bỏ qua return 0 và tính hai cây con.`, en: `root is node ${node.val}, so skip return 0 and compute both subtrees.` },
    });

    if (isNull) {
      const nullChild = parent ? { id: `md-null-${parent.id}-${side}-${level}`, parentId: parent.id, side } : null;
      callStack[callStack.length - 1].stage = "return-0";
      addStep({
        title: { vi: "Base case: return 0", en: "Base case: return 0" },
        codeLines: [4], phase: "return-null", current: null, parent, nullChild,
        vars: [{ name: "return", value: 0 }, { name: "meaning", value: "no node → no level" }],
        note: { vi: "Không có node ở nhánh này, nên lời gọi trả về 0 cho lời gọi cha.", en: "There is no node in this branch, so this call returns 0 to its caller." },
      });
      callStack.pop();
      return 0;
    }

    const leftCall = { node: node.left, side: "left", level: level + 1 };
    callStack[callStack.length - 1].stage = "call-left";
    addStep({
      title: { vi: `Gọi maxDepth(con trái của ${node.val})`, en: `Call maxDepth(${node.val}.left)` },
      codeLines: [5], phase: "call-left", nextCall: leftCall,
      vars: [{ name: "node", value: node.val }, { name: "left child", value: node.left ? node.left.val : "None" }, { name: "left depth", value: "waiting" }],
      note: { vi: `Dòng 5 phải chạy xong toàn bộ nhánh trái trước. ${node.left ? `Đi vào node ${node.left.val}.` : "Không có con trái, nên sẽ gọi maxDepth(None)."}`, en: `Line 5 must finish the entire left branch first. ${node.left ? `Enter node ${node.left.val}.` : "There is no left child, so it calls maxDepth(None)."}` },
    });
    const leftDepth = dfs(node.left, node, "left", level + 1);

    callStack[callStack.length - 1].stage = "left-returned";
    addStep({
      title: { vi: `Con trái của ${node.val} trả về ${leftDepth}`, en: `Left child of ${node.val} returns ${leftDepth}` },
      codeLines: [5], phase: "left-return", leftDepth,
      vars: [{ name: "left depth", value: leftDepth }, { name: "right depth", value: "waiting" }],
      note: { vi: `Biến left nhận giá trị ${leftDepth}. Bây giờ mới có thể chạy dòng 6 cho nhánh phải.`, en: `Variable left receives ${leftDepth}. Only now can line 6 run for the right branch.` },
    });

    const rightCall = { node: node.right, side: "right", level: level + 1 };
    callStack[callStack.length - 1].stage = "call-right";
    addStep({
      title: { vi: `Gọi maxDepth(con phải của ${node.val})`, en: `Call maxDepth(${node.val}.right)` },
      codeLines: [6], phase: "call-right", leftDepth, nextCall: rightCall,
      vars: [{ name: "left depth", value: leftDepth }, { name: "right child", value: node.right ? node.right.val : "None" }, { name: "right depth", value: "waiting" }],
      note: { vi: `Đã có left = ${leftDepth}; dòng 6 duyệt nhánh phải. ${node.right ? `Đi vào node ${node.right.val}.` : "Không có con phải, nên sẽ gọi maxDepth(None)."}`, en: `left = ${leftDepth} is ready; line 6 explores the right branch. ${node.right ? `Enter node ${node.right.val}.` : "There is no right child, so it calls maxDepth(None)."}` },
    });
    const rightDepth = dfs(node.right, node, "right", level + 1);

    callStack[callStack.length - 1].stage = "right-returned";
    addStep({
      title: { vi: `Con phải của ${node.val} trả về ${rightDepth}`, en: `Right child of ${node.val} returns ${rightDepth}` },
      codeLines: [6], phase: "right-return", leftDepth, rightDepth,
      vars: [{ name: "left depth", value: leftDepth }, { name: "right depth", value: rightDepth }],
      note: { vi: `Đủ hai kết quả: left = ${leftDepth}, right = ${rightDepth}. Node ${node.val} đã sẵn sàng tính depth của chính nó.`, en: `Both results are ready: left = ${leftDepth}, right = ${rightDepth}. Node ${node.val} can now compute its own depth.` },
    });

    const depth = 1 + Math.max(leftDepth, rightDepth);
    const visualMaxBefore = visualMax;
    visualMax = Math.max(visualMax, depth);
    const maxUpdated = visualMax > visualMaxBefore;
    returnedDepths.set(node.id, depth);
    callStack[callStack.length - 1].stage = "compute-return";
    addStep({
      title: { vi: `Tính depth(${node.val}) = ${depth}`, en: `Compute depth(${node.val}) = ${depth}` },
      codeLines: [7], phase: "compute", leftDepth, rightDepth, returnDepth: depth,
      formula: `1 + max(${leftDepth}, ${rightDepth}) = ${depth}`,
      visualMaxBefore, visualMaxAfter: visualMax, maxUpdated,
      vars: [{ name: "left", value: leftDepth }, { name: "right", value: rightDepth }, { name: "return", value: depth }, { name: "tallest seen (visual)", value: `${visualMaxBefore} → ${visualMax}` }],
      note: { vi: `Dòng 7: 1 + max(${leftDepth}, ${rightDepth}) = ${depth}. Đồng hồ “tallest seen” chỉ để minh họa; code Python không cần biến global này.`, en: `Line 7: 1 + max(${leftDepth}, ${rightDepth}) = ${depth}. The “tallest seen” meter is visualization-only; the Python code needs no global variable.` },
    });
    callStack[callStack.length - 1].stage = "return";
    addStep({
      title: { vi: `Return ${depth} từ node ${node.val}`, en: `Return ${depth} from node ${node.val}` },
      codeLines: [7], phase: "return-node", leftDepth, rightDepth, returnDepth: depth,
      formula: `depth(${node.val}) = ${depth}`,
      visualMaxBefore, visualMaxAfter: visualMax, maxUpdated,
      vars: [{ name: "return to parent", value: depth }, { name: "completed node", value: node.val }],
      note: { vi: `Pop frame ${node.val} và đưa depth ${depth} về lời gọi cha. Nhãn ↩ dưới node lưu giá trị đã hoàn tất.`, en: `Pop frame ${node.val} and pass depth ${depth} back to its caller. The ↩ label under the node records its completed value.` },
    });
    callStack.pop();
    return depth;
  }

  const rootCall = { node: root, side: "root", level: 0 };
  addStep({
    title: { vi: `Bắt đầu maxDepth(${root ? root.val : "None"})`, en: `Start maxDepth(${root ? root.val : "None"})` },
    codeLines: [2], phase: "call-root", current: null, nextCall: rootCall,
    vars: [{ name: "root", value: root ? root.val : "None" }],
    note: { vi: "Gọi hàm ở root. Frame ở cuối call stack luôn là lời gọi hiện đang chạy.", en: "Call the function at the root. The last call-stack frame is always the active call." },
  });
  const answer = dfs(root, null, "root", 0);
  const finalStep = snapshot(root, {
    title: { vi: `Kết quả: maximum depth = ${answer}`, en: `Result: maximum depth = ${answer}` },
    wordSet: new Set(returnedDepths.keys()),
    annotations: annotationsFor(null, null, null),
    codeLines: [7],
    maxDepthView: makeView({ phase: "done", current: null, returnDepth: answer, formula: `maxDepth(root) = ${answer}`, visualMaxBefore: visualMax, visualMaxAfter: visualMax, maxUpdated: false }),
    vars: [{ name: "maxDepth(root)", value: answer }, { name: "answer", value: answer }, { name: "call stack", value: "[]" }],
    note: { vi: `Tất cả lời gọi đã return. Độ sâu lớn nhất của cây là ${answer}.`, en: `Every call has returned. The maximum depth of the tree is ${answer}.` },
  });
  finalStep.final = true;
  steps.push(finalStep);
  return { input, answer, steps };
}

// ─── 102: Binary Tree Level Order Traversal (BFS by level) ───
function buildSteps102(input) {
  const root = parseTree(input); const steps = []; const levels = [];
  steps.push(snapshot(root, {
    title: { vi: "Level Order: BFS theo từng tầng", en: "Level Order: BFS by level" },
    codeLines: [2, 3], vars: [{ name: "result", value: "[]" }],
    note: { vi: `Dùng queue. Mỗi vòng lặp xử lý HẾT 1 tầng → tạo 1 mảng con, rồi đưa các con vào queue.`, en: `Use a queue. Each loop processes one ENTIRE level → builds one sublist, then enqueues children.` },
  }));
  if (root) {
    let queue = [root]; const visited = new Set(); let lvl = 0;
    while (queue.length) {
      const cur = queue.map((n) => n.val); levels.push(cur);
      queue.forEach((n) => visited.add(n.id));
      steps.push(snapshot(root, {
        title: { vi: `Tầng ${lvl}: [${cur.join(",")}]`, en: `Level ${lvl}: [${cur.join(",")}]` },
        hlSet: new Set(queue.map((n) => n.id)), wordSet: new Set(visited), codeLines: [4, 5, 6],
        vars: [{ name: "level", value: lvl }, { name: "nodes", value: `[${cur.join(",")}]` }, { name: "result", value: JSON.stringify(levels) }],
        note: { vi: `Lấy tất cả ${queue.length} nút ở tầng ${lvl}, thêm con của chúng vào queue cho tầng sau.`, en: `Take all ${queue.length} nodes at level ${lvl}, enqueue their children for the next level.` },
      }));
      const next = [];
      for (const n of queue) { if (n.left) next.push(n.left); if (n.right) next.push(n.right); }
      queue = next; lvl++;
    }
  }
  const fs = snapshot(root, {
    title: { vi: `Kết quả: ${JSON.stringify(levels)}`, en: `Result: ${JSON.stringify(levels)}` },
    vars: [{ name: "answer", value: JSON.stringify(levels) }],
    note: { vi: `Level order hoàn tất.`, en: `Level order complete.` },
  }); fs.final = true; steps.push(fs);
  return { input, answer: JSON.stringify(levels), steps };
}

// ─── 429: N-ary Tree Level Order Traversal (BFS by level) ───
function buildSteps429(input) {
  const root = parseNaryTree(input);
  const nodes = collectNaryNodes(root);
  const steps = [];
  const result = [];
  const visited = new Set();

  function snapshot429({ title, phase, queue = [], current = null, children = [], currentLevel = [], levelIndex = null, codeLine, vars = [], note, decision = null, final = false }) {
    steps.push({
      title,
      arr: [],
      highlight: [],
      mark: [],
      final,
      codeLines: [codeLine],
      vars,
      note,
      nary429View: {
        nodes,
        rootId: root ? root.id : null,
        phase,
        queueIds: queue.map((node) => node.id),
        visitedIds: [...visited],
        currentId: current ? current.id : null,
        childIds: children.map((node) => node.id),
        currentLevel: [...currentLevel],
        result: result.map((level) => [...level]),
        levelIndex,
        decision,
      },
    });
  }

  if (!root) {
    snapshot429({
      title: { vi: "root rỗng → trả về []", en: "root is empty → return []" },
      phase: "empty",
      codeLine: 4,
      vars: [{ name: "root", value: "None" }, { name: "answer", value: "[]" }],
      note: { vi: "Không có node nào để duyệt.", en: "There is no node to traverse." },
      decision: { kind: "empty" },
      final: true,
    });
    return { input, answer: "[]", steps };
  }

  snapshot429({
    title: { vi: "Kiểm tra root tồn tại", en: "Check that root exists" },
    phase: "guard",
    codeLine: 4,
    vars: [{ name: "root", value: root.val }],
    note: { vi: "root có giá trị nên không return sớm.", en: "root has a value, so there is no early return." },
    decision: { kind: "guard", root: root.val },
  });
  snapshot429({
    title: { vi: "Tạo result = []", en: "Create result = []" },
    phase: "init-result",
    codeLine: 6,
    vars: [{ name: "result", value: "[]" }],
    note: { vi: "Mỗi tầng hoàn tất sẽ được thêm thành một mảng con vào result.", en: "Each completed level will be appended as a subarray of result." },
    decision: { kind: "init-result" },
  });

  let queue = [root];
  snapshot429({
    title: { vi: `Đưa root ${root.val} vào queue`, en: `Put root ${root.val} into the queue` },
    phase: "init-queue",
    queue,
    codeLine: 7,
    vars: [{ name: "queue", value: `[${root.val}]` }],
    note: { vi: "BFS luôn bắt đầu từ gốc.", en: "BFS always starts from the root." },
    decision: { kind: "init-queue", root: root.val },
  });

  let levelIndex = 0;
  while (queue.length) {
    snapshot429({
      title: { vi: `queue còn ${queue.length} node → xử lý tầng ${levelIndex}`, en: `queue has ${queue.length} nodes → process level ${levelIndex}` },
      phase: "while",
      queue,
      levelIndex,
      codeLine: 8,
      vars: [{ name: "queue", value: `[${queue.map((node) => node.val).join(", ")}]` }, { name: "level", value: levelIndex }],
      note: { vi: "Queue không rỗng, nên bắt đầu một lượt BFS mới.", en: "The queue is not empty, so start another BFS level." },
      decision: { kind: "while", size: queue.length },
    });
    const levelSize = queue.length;
    snapshot429({
      title: { vi: `level_size = ${levelSize}`, en: `level_size = ${levelSize}` },
      phase: "level-size",
      queue,
      levelIndex,
      codeLine: 9,
      vars: [{ name: "level_size", value: levelSize }, { name: "queue before level", value: `[${queue.map((node) => node.val).join(", ")}]` }],
      note: { vi: "Chỉ xử lý đúng số node đang có trong queue. Các con mới thêm sẽ thuộc tầng sau.", en: "Process exactly the nodes currently in the queue. Newly enqueued children belong to the next level." },
      decision: { kind: "level-size", size: levelSize },
    });
    const currentLevel = [];
    snapshot429({
      title: { vi: "Tạo level = []", en: "Create level = []" },
      phase: "level-init",
      queue,
      currentLevel,
      levelIndex,
      codeLine: 10,
      vars: [{ name: "level", value: "[]" }, { name: "level_size", value: levelSize }],
      note: { vi: "Mảng này chỉ nhận giá trị của tầng hiện tại.", en: "This array receives values from only the current level." },
      decision: { kind: "level-init", levelIndex },
    });

    for (let offset = 0; offset < levelSize; offset++) {
      const next = queue[0];
      snapshot429({
        title: { vi: `Lượt ${offset + 1}/${levelSize} của tầng ${levelIndex}`, en: `Pass ${offset + 1}/${levelSize} of level ${levelIndex}` },
        phase: "for",
        queue,
        current: next,
        currentLevel,
        levelIndex,
        codeLine: 11,
        vars: [{ name: "_", value: offset }, { name: "level_size", value: levelSize }],
        note: { vi: "Lấy node đầu queue của tầng hiện tại.", en: "Take the first queued node from the current level." },
        decision: { kind: "for", offset, size: levelSize },
      });
      const node = queue.shift();
      snapshot429({
        title: { vi: `node = queue.popleft() → ${node.val}`, en: `node = queue.popleft() → ${node.val}` },
        phase: "dequeue",
        queue,
        current: node,
        currentLevel,
        levelIndex,
        codeLine: 12,
        vars: [{ name: "node", value: node.val }, { name: "queue", value: `[${queue.map((item) => item.val).join(", ")}]` }],
        note: { vi: `${node.val} rời đầu queue để được xử lý.`, en: `${node.val} leaves the front of the queue for processing.` },
        decision: { kind: "dequeue", value: node.val },
      });
      currentLevel.push(node.val);
      visited.add(node.id);
      snapshot429({
        title: { vi: `Thêm ${node.val} vào level`, en: `Append ${node.val} to level` },
        phase: "append-value",
        queue,
        current: node,
        currentLevel,
        levelIndex,
        codeLine: 13,
        vars: [{ name: "level", value: `[${currentLevel.join(", ")}]` }, { name: "node.val", value: node.val }],
        note: { vi: `level của tầng ${levelIndex} hiện là [${currentLevel.join(", ")}].`, en: `level ${levelIndex} is now [${currentLevel.join(", ")}].` },
        decision: { kind: "append-value", value: node.val },
      });
      const children = node.children;
      queue.push(...children);
      snapshot429({
        title: { vi: `Đưa ${children.length} con của ${node.val} vào queue`, en: `Enqueue ${children.length} children of ${node.val}` },
        phase: "enqueue-children",
        queue,
        current: node,
        children,
        currentLevel,
        levelIndex,
        codeLine: 14,
        vars: [{ name: "node.children", value: `[${children.map((child) => child.val).join(", ")}]` }, { name: "queue", value: `[${queue.map((item) => item.val).join(", ")}]` }],
        note: { vi: children.length ? `Các con [${children.map((child) => child.val).join(", ")}] xếp cuối queue cho tầng sau.` : `${node.val} không có con, queue không đổi.`, en: children.length ? `Children [${children.map((child) => child.val).join(", ")}] join the back of the queue for the next level.` : `${node.val} has no children, so the queue is unchanged.` },
        decision: { kind: "enqueue-children", values: children.map((child) => child.val) },
      });
    }
    result.push([...currentLevel]);
    snapshot429({
      title: { vi: `Hoàn tất tầng ${levelIndex} → result.append([${currentLevel.join(", ")}])`, en: `Finish level ${levelIndex} → result.append([${currentLevel.join(", ")}])` },
      phase: "level-done",
      queue,
      currentLevel,
      levelIndex,
      codeLine: 15,
      vars: [{ name: "result", value: JSON.stringify(result) }],
      note: { vi: `Đã chốt một mảng con cho tầng ${levelIndex}.`, en: `A subarray for level ${levelIndex} is now complete.` },
      decision: { kind: "level-done", level: [...currentLevel] },
    });
    levelIndex++;
  }

  snapshot429({
    title: { vi: `BFS hoàn tất → trả về ${JSON.stringify(result)}`, en: `BFS complete → return ${JSON.stringify(result)}` },
    phase: "done",
    currentLevel: [],
    levelIndex,
    codeLine: 16,
    vars: [{ name: "answer", value: JSON.stringify(result) }],
    note: { vi: "Queue đã rỗng; mọi tầng đã có trong result.", en: "The queue is empty; every level is in result." },
    decision: { kind: "done" },
    final: true,
  });
  return { input, answer: JSON.stringify(result), steps };
}

// ─── 112: Path Sum (root-to-leaf) ───
function buildSteps112(input, params) {
  const root = parseTree(input);
  const target = params && params.target !== undefined ? Number(params.target) : 20;
  const steps = [];
  const callStack = [];
  const returned = new Map();
  let successfulPathIds = [];
  let successfulPathValues = [];

  function annotationLabels(annotations, id) {
    const value = annotations[id];
    if (!value) return [];
    return Array.isArray(value.labels)
      ? [...value.labels]
      : [{ label: value.label, kind: value.kind || "" }];
  }

  function annotationsFor(current, nextCall, nullChild) {
    const annotations = {};
    returned.forEach((result, id) => {
      annotations[id] = { label: `↩ ${result}`, kind: result ? "ps112-true" : "ps112-false" };
    });
    if (current) {
      const labels = annotationLabels(annotations, current.id);
      labels.push({ label: "CURRENT", kind: "ps112-current" });
      annotations[current.id] = { labels };
    }
    if (nextCall && nextCall.node) {
      const labels = annotationLabels(annotations, nextCall.node.id);
      labels.push({ label: `NEXT · ${nextCall.side.toUpperCase()}`, kind: "ps112-next" });
      annotations[nextCall.node.id] = { labels };
    }
    if (nullChild) annotations[nullChild.id] = { label: `${nullChild.side.toUpperCase()} = None`, kind: "ps112-null" };
    return annotations;
  }

  function makeView(opts) {
    const frame = callStack[callStack.length - 1] || null;
    const current = Object.prototype.hasOwnProperty.call(opts, "current") ? opts.current : frame && frame.node;
    return {
      phase: opts.phase,
      target,
      current: current ? { id: current.id, value: current.val } : null,
      remainingBefore: opts.remainingBefore,
      remaining: opts.remaining,
      isLeaf: opts.isLeaf,
      leafMatch: opts.leafMatch,
      leftResult: opts.leftResult,
      rightResult: opts.rightResult,
      returnValue: opts.returnValue,
      shortCircuit: opts.shortCircuit || null,
      nextCall: opts.nextCall ? {
        value: opts.nextCall.node ? opts.nextCall.node.val : null,
        side: opts.nextCall.side,
        target: opts.nextCall.target,
      } : null,
      stack: callStack.map((item) => ({
        value: item.node ? item.node.val : null,
        side: item.side,
        target: item.target,
        remaining: item.remaining,
        path: item.pathValues,
        stage: item.stage,
      })),
      activePath: frame ? frame.pathValues : [],
      successfulPath: [...successfulPathValues],
    };
  }

  function addStep(opts) {
    const frame = callStack[callStack.length - 1] || null;
    const current = Object.prototype.hasOwnProperty.call(opts, "current") ? opts.current : frame && frame.node;
    const highlights = new Set(opts.highlightIds || []);
    if (current) highlights.add(current.id);
    if (opts.parent) highlights.add(opts.parent.id);
    if (opts.nextCall && opts.nextCall.node) highlights.add(opts.nextCall.node.id);
    const activePathIds = frame ? frame.pathIds : [];
    const wordSet = successfulPathIds.length ? new Set(successfulPathIds) : new Set(activePathIds);
    const vars = [...(opts.vars || [])];
    if (!vars.some((item) => item.name === "call stack")) {
      vars.push({ name: "call stack", value: callStack.length ? `[${callStack.map((item) => item.node ? item.node.val : "None").join(" → ")}]` : "[]" });
    }
    const treeStep = snapshot(root, {
      title: opts.title,
      hlSet: highlights,
      wordSet,
      annotations: annotationsFor(current, opts.nextCall, opts.nullChild),
      nullChildren: opts.nullChild ? [opts.nullChild] : [],
      codeLines: opts.codeLines,
      vars,
      note: opts.note,
    });
    treeStep.pathSumView = makeView({ ...opts, current });
    treeStep.tree.nodes.forEach((node) => {
      if (returned.has(node.id)) node.sub = `↩ ${returned.get(node.id)}`;
    });
    steps.push(treeStep);
  }

  addStep({
    title: { vi: `Mục tiêu: có đường root → leaf tổng ${target}?`, en: `Goal: is there a root → leaf path summing to ${target}?` },
    codeLines: [2], phase: "intro", current: null,
    vars: [{ name: "targetSum", value: target }, { name: "rule", value: "remaining = targetSum - node.val" }],
    note: { vi: "Mỗi lời gọi nhận một target còn lại. Tại node, trừ node.val; chỉ trả True khi đến LÁ và remaining bằng 0.", en: "Each call receives a remaining target. At a node, subtract node.val; return True only at a LEAF with remaining 0." },
  });

  function dfs(node, currentTarget, pathIds, pathValues, parent, side) {
    callStack.push({ node, side, target: currentTarget, remaining: null, pathIds, pathValues, stage: "enter" });
    addStep({
      title: { vi: `Vào hasPathSum(${node ? node.val : "None"}, ${currentTarget})`, en: `Enter hasPathSum(${node ? node.val : "None"}, ${currentTarget})` },
      codeLines: [3], phase: "enter", parent,
      vars: [{ name: "root", value: node ? node.val : "None" }, { name: "targetSum", value: currentTarget }, { name: "path", value: `[${pathValues.join(", ")}]` }],
      note: node
        ? { vi: `Push frame node ${node.val}; trước hết kiểm tra root có phải None không.`, en: `Push a frame for node ${node.val}; first check whether root is None.` }
        : { vi: `Push frame None cho nhánh ${side}; đây là base case trả False.`, en: `Push a None frame for the ${side} branch; this is the base case that returns False.` },
    });

    const isNull = !node;
    callStack[callStack.length - 1].stage = "check-null";
    addStep({
      title: { vi: `if not root → ${isNull ? "ĐÚNG" : "SAI"}`, en: `if not root → ${isNull ? "TRUE" : "FALSE"}` },
      codeLines: [3], phase: "check-null", parent,
      vars: [{ name: "root", value: node ? node.val : "None" }, { name: "not root", value: isNull }],
      note: isNull
        ? { vi: "Không tồn tại node nên không thể tạo đường root→leaf hợp lệ ở nhánh này.", en: "No node exists, so this branch cannot form a valid root-to-leaf path." }
        : { vi: `Node ${node.val} tồn tại; tiếp tục trừ node.val khỏi target còn lại.`, en: `Node ${node.val} exists; continue by subtracting node.val from the remaining target.` },
    });
    if (isNull) {
      const nullChild = parent ? { id: `ps112-null-${parent.id}-${side}-${callStack.length}`, parentId: parent.id, side } : null;
      callStack[callStack.length - 1].stage = "return-false";
      addStep({
        title: { vi: "Base case: return False", en: "Base case: return False" },
        codeLines: [3], phase: "return-null", current: null, parent, nullChild, returnValue: false,
        vars: [{ name: "return", value: false }, { name: "reason", value: "root is None" }],
        note: { vi: "Dòng 3 trả False ngay lập tức cho nhánh rỗng.", en: "Line 3 immediately returns False for an empty branch." },
      });
      callStack.pop();
      return false;
    }

    const remaining = currentTarget - node.val;
    const currentPathIds = [...pathIds, node.id];
    const currentPathValues = [...pathValues, node.val];
    callStack[callStack.length - 1].remaining = remaining;
    callStack[callStack.length - 1].pathIds = currentPathIds;
    callStack[callStack.length - 1].pathValues = currentPathValues;
    callStack[callStack.length - 1].stage = "subtract";
    addStep({
      title: { vi: `remaining = ${currentTarget} − ${node.val} = ${remaining}`, en: `remaining = ${currentTarget} − ${node.val} = ${remaining}` },
      codeLines: [4], phase: "subtract", remainingBefore: currentTarget, remaining,
      vars: [{ name: "targetSum", value: currentTarget }, { name: "node.val", value: node.val }, { name: "remaining", value: remaining }, { name: "path", value: `[${currentPathValues.join(", ")}]` }],
      note: { vi: `Đường hiện tại là [${currentPathValues.join(", ")}]. Các lời gọi con phải tìm phần tổng còn lại là ${remaining}.`, en: `The current path is [${currentPathValues.join(", ")}]. Child calls must find the remaining sum ${remaining}.` },
    });

    const isLeaf = !node.left && !node.right;
    callStack[callStack.length - 1].stage = "check-leaf";
    addStep({
      title: { vi: `Node ${node.val} có phải lá? → ${isLeaf ? "ĐÚNG" : "SAI"}`, en: `Is node ${node.val} a leaf? → ${isLeaf ? "TRUE" : "FALSE"}` },
      codeLines: [5], phase: "check-leaf", remaining, isLeaf,
      vars: [{ name: "left", value: node.left ? node.left.val : "None" }, { name: "right", value: node.right ? node.right.val : "None" }, { name: "is leaf", value: isLeaf }, { name: "remaining", value: remaining }],
      note: isLeaf
        ? { vi: "Đây là lá: chỉ bây giờ remaining == 0 mới chứng minh được một đường hợp lệ.", en: "This is a leaf: only now can remaining == 0 prove a valid path." }
        : { vi: "Chưa phải lá, nên không được trả True dù remaining có thể đang bằng 0; phải đi tiếp xuống lá.", en: "This is not a leaf, so do not return True even if remaining is 0; continue down to a leaf." },
    });

    if (isLeaf) {
      const leafMatch = remaining === 0;
      if (leafMatch) {
        successfulPathIds = [...currentPathIds];
        successfulPathValues = [...currentPathValues];
      }
      returned.set(node.id, leafMatch);
      callStack[callStack.length - 1].stage = "return-leaf";
      addStep({
        title: { vi: `Lá ${node.val}: remaining == 0 → ${leafMatch}`, en: `Leaf ${node.val}: remaining == 0 → ${leafMatch}` },
        codeLines: [6], phase: "return-leaf", remaining, isLeaf: true, leafMatch, returnValue: leafMatch,
        vars: [{ name: "remaining == 0", value: leafMatch }, { name: "return", value: leafMatch }, { name: "path", value: `[${currentPathValues.join(", ")}]` }],
        note: leafMatch
          ? { vi: `✓ [${currentPathValues.join(", ")}] có tổng đúng ${target}; trả True.`, en: `✓ [${currentPathValues.join(", ")}] sums to ${target}; return True.` }
          : { vi: `✗ [${currentPathValues.join(", ")}] không đạt tổng ${target}; trả False và backtrack.`, en: `✗ [${currentPathValues.join(", ")}] does not sum to ${target}; return False and backtrack.` },
      });
      callStack.pop();
      return leafMatch;
    }

    const leftCall = { node: node.left, side: "left", target: remaining };
    callStack[callStack.length - 1].stage = "call-left";
    addStep({
      title: { vi: `Gọi nhánh trái của ${node.val}`, en: `Call the left branch of ${node.val}` },
      codeLines: [7], phase: "call-left", remaining, nextCall: leftCall,
      vars: [{ name: "remaining", value: remaining }, { name: "left child", value: node.left ? node.left.val : "None" }, { name: "left result", value: "waiting" }],
      note: { vi: `Vế đầu của toán tử or: hasPathSum(left, ${remaining}). Phải chờ nó return trước khi quyết định có gọi phải không.`, en: `First side of the or expression: hasPathSum(left, ${remaining}). Wait for it to return before deciding whether to call right.` },
    });
    const leftResult = dfs(node.left, remaining, currentPathIds, currentPathValues, node, "left");

    callStack[callStack.length - 1].stage = "left-returned";
    addStep({
      title: { vi: `Nhánh trái của ${node.val} trả về ${leftResult}`, en: `Left branch of ${node.val} returns ${leftResult}` },
      codeLines: [7], phase: "left-return", remaining, leftResult,
      vars: [{ name: "left result", value: leftResult }, { name: "or", value: leftResult ? "True or ..." : "False or ..." }],
      note: leftResult
        ? { vi: "Vế trái đã True. Python short-circuit: KHÔNG gọi nhánh phải; toàn biểu thức or là True.", en: "The left side is already True. Python short-circuits: do NOT call the right branch; the whole or expression is True." }
        : { vi: "Vế trái False, nên phải đánh giá vế phải ở dòng 8.", en: "The left side is False, so evaluate the right side on line 8." },
    });

    if (leftResult) {
      returned.set(node.id, true);
      callStack[callStack.length - 1].stage = "short-circuit";
      addStep({
        title: { vi: `Short-circuit tại ${node.val}: return True`, en: `Short-circuit at ${node.val}: return True` },
        codeLines: [7], phase: "short-circuit", remaining, leftResult: true, returnValue: true, shortCircuit: "right skipped",
        vars: [{ name: "left result", value: true }, { name: "right call", value: "SKIPPED" }, { name: "return", value: true }],
        note: { vi: "Không chạy dòng 8 vì `True or anything` luôn là True. Giá trị True được trả ngược lên cha.", en: "Line 8 does not run because `True or anything` is always True. Return True to the caller." },
      });
      callStack.pop();
      return true;
    }

    const rightCall = { node: node.right, side: "right", target: remaining };
    callStack[callStack.length - 1].stage = "call-right";
    addStep({
      title: { vi: `Gọi nhánh phải của ${node.val}`, en: `Call the right branch of ${node.val}` },
      codeLines: [8], phase: "call-right", remaining, leftResult: false, nextCall: rightCall,
      vars: [{ name: "left result", value: false }, { name: "right child", value: node.right ? node.right.val : "None" }, { name: "right result", value: "waiting" }],
      note: { vi: "Vì trái trả False, dòng 8 phải gọi hasPathSum(right, remaining).", en: "Because the left side returned False, line 8 must call hasPathSum(right, remaining)." },
    });
    const rightResult = dfs(node.right, remaining, currentPathIds, currentPathValues, node, "right");

    returned.set(node.id, rightResult);
    callStack[callStack.length - 1].stage = "return-right";
    addStep({
      title: { vi: `Nhánh phải của ${node.val} trả về ${rightResult} → return ${rightResult}`, en: `Right branch of ${node.val} returns ${rightResult} → return ${rightResult}` },
      codeLines: [8], phase: "return-right", remaining, leftResult: false, rightResult, returnValue: rightResult,
      vars: [{ name: "left result", value: false }, { name: "right result", value: rightResult }, { name: "return", value: rightResult }],
      note: { vi: `False or ${rightResult} = ${rightResult}; node ${node.val} trả giá trị này về cha.`, en: `False or ${rightResult} = ${rightResult}; node ${node.val} returns this value to its caller.` },
    });
    callStack.pop();
    return rightResult;
  }

  const rootCall = { node: root, side: "root", target };
  addStep({
    title: { vi: `Bắt đầu hasPathSum(root, ${target})`, en: `Start hasPathSum(root, ${target})` },
    codeLines: [2], phase: "call-root", current: null, nextCall: rootCall,
    vars: [{ name: "root", value: root ? root.val : "None" }, { name: "targetSum", value: target }],
    note: { vi: "Gọi hàm tại root. Frame cuối trong stack sẽ là lời gọi đang thực thi.", en: "Call the function at the root. The last frame in the stack will be the active call." },
  });
  const answer = dfs(root, target, [], [], null, "root");
  const finalStep = snapshot(root, {
    title: { vi: answer ? `✓ Tìm thấy đường tổng ${target}` : `✗ Không có đường root→leaf tổng ${target}`, en: answer ? `✓ Found a path summing to ${target}` : `✗ No root-to-leaf path sums to ${target}` },
    hlSet: answer ? new Set(successfulPathIds) : undefined,
    wordSet: answer ? new Set(successfulPathIds) : undefined,
    annotations: annotationsFor(null, null, null),
    codeLines: [7],
    vars: [{ name: "answer", value: answer }, { name: "successful path", value: answer ? `[${successfulPathValues.join(", ")}]` : "none" }, { name: "call stack", value: "[]" }],
    note: answer
      ? { vi: `Đường [${successfulPathValues.join(", ")}] đi từ root đến lá và có tổng ${target}.`, en: `Path [${successfulPathValues.join(", ")}] goes from root to a leaf and sums to ${target}.` }
      : { vi: "Đã thử mọi nhánh cần thiết; không có lá nào kết thúc với remaining = 0.", en: "All required branches were tried; no leaf ended with remaining 0." },
  });
  finalStep.pathSumView = makeView({ phase: "done", current: null, returnValue: answer });
  finalStep.tree.nodes.forEach((node) => {
    if (returned.has(node.id)) node.sub = `↩ ${returned.get(node.id)}`;
  });
  finalStep.final = true;
  steps.push(finalStep);
  return { input, answer, steps };
}

// ─── 543: Diameter of Binary Tree ───
function buildSteps543(input) {
  const root = parseTree(input); const steps = [];
  const marker = (label, kind) => ({ label, kind });
  const sideName = (side) => (side === "left" ? "LEFT" : side === "right" ? "RIGHT" : "ROOT");
  const nullId = (node, side) => `null-${node.id}-${side}`;
  function missingNullChildren(node, onlySide = null) {
    if (!node) return [];
    return ["left", "right"]
      .filter((side) => (!onlySide || side === onlySide) && !node[side])
      .map((side) => ({ id: nullId(node, side), parentId: node.id, side }));
  }
  function relationAnnotations(node, side, parentNode) {
    const annotations = {};
    if (parentNode) annotations[parentNode.id] = marker("PARENT", "parent");
    if (node) annotations[node.id] = marker(sideName(side), side);
    else if (parentNode && side !== "root") annotations[nullId(parentNode, side)] = marker(sideName(side), side);
    return annotations;
  }
  function branchAnnotations(node, { activeSide = null, leftDepth, rightDepth } = {}) {
    const annotations = { [node.id]: marker("NODE", "node") };
    if (node.left) {
      const label = leftDepth === undefined
        ? (activeSide === "left" ? "LEFT" : "LEFT · pending")
        : `LEFT · d=${leftDepth}`;
      const kind = activeSide === "left" ? "left" : leftDepth === undefined ? "pending" : "left-done";
      annotations[node.left.id] = marker(label, kind);
    } else {
      const label = leftDepth === undefined ? "LEFT" : `LEFT · d=${leftDepth}`;
      const kind = activeSide === "left" ? "left" : leftDepth === undefined ? "pending" : "left-done";
      annotations[nullId(node, "left")] = marker(label, kind);
    }
    if (node.right) {
      const label = rightDepth === undefined
        ? (activeSide === "right" ? "RIGHT" : "RIGHT · pending")
        : `RIGHT · d=${rightDepth}`;
      const kind = activeSide === "right" ? "right" : rightDepth === undefined ? "pending" : "right-done";
      annotations[node.right.id] = marker(label, kind);
    } else {
      const label = rightDepth === undefined ? "RIGHT" : `RIGHT · d=${rightDepth}`;
      const kind = activeSide === "right" ? "right" : rightDepth === undefined ? "pending" : "right-done";
      annotations[nullId(node, "right")] = marker(label, kind);
    }
    return annotations;
  }
  steps.push(snapshot(root, {
    title: { vi: "Đường kính của cây", en: "Diameter of tree" },
    codeLines: [2], vars: [{ name: "root", value: root ? root.val : "None" }, { name: "l", value: "pending" }, { name: "r", value: "pending" }],
    note: { vi: `Đường kính = số CẠNH trên đường dài nhất giữa 2 nút bất kỳ. Tại mỗi nút: leftDepth + rightDepth. Lấy max toàn cây.`, en: `Diameter = number of EDGES on the longest path between any two nodes. At each node: leftDepth + rightDepth. Take the max over the whole tree.` },
  }));
  let best = 0, bestId = null, rootL = "—", rootR = "—";
  steps.push(snapshot(root, {
    title: { vi: "Khởi tạo đường kính tốt nhất", en: "Initialize the best diameter" },
    codeLines: [3],
    vars: [{ name: "l", value: "pending" }, { name: "r", value: "pending" }, { name: "self.best", value: best }],
    note: { vi: "Chưa xét nút nào nên self.best bắt đầu bằng 0 cạnh.", en: "No node has been processed, so self.best starts at 0 edges." },
  }));
  steps.push(snapshot(root, {
    title: { vi: "Định nghĩa hàm depth", en: "Define the depth function" },
    codeLines: [4],
    vars: [{ name: "l", value: "pending" }, { name: "r", value: "pending" }, { name: "self.best", value: best }],
    note: { vi: "depth(node) trả về chiều cao của nhánh dài nhất bắt đầu tại node.", en: "depth(node) returns the height of the longest downward branch from node." },
  }));
  function depth(node, side = "root", parentNode = null) {
    if (!node) {
      steps.push(snapshot(root, {
        title: {
          vi: parentNode ? `${sideName(side)} của ${parentNode.val} là None → depth = 0` : "depth(None) trả về 0",
          en: parentNode ? `${sideName(side)} of ${parentNode.val} is None → depth = 0` : "depth(None) returns 0",
        },
        hlSet: parentNode ? new Set([parentNode.id]) : undefined,
        annotations: relationAnnotations(node, side, parentNode),
        nullChildren: parentNode ? missingNullChildren(parentNode, side) : undefined,
        codeLines: [5],
        vars: [{ name: "side", value: sideName(side) }, { name: "node", value: "None" }, { name: "l", value: "—" }, { name: "r", value: "—" }, { name: "return", value: 0 }, { name: "self.best", value: best }],
        note: {
          vi: parentNode ? `Con ${side === "left" ? "trái" : "phải"} của ${parentNode.val} không tồn tại, nên lời gọi này trả 0.` : "Đây là điều kiện dừng của đệ quy; cây rỗng có chiều cao 0.",
          en: parentNode ? `The ${side} child of ${parentNode.val} does not exist, so this call returns 0.` : "This is the recursion base case; an empty tree has height 0.",
        },
      }));
      return 0;
    }
    steps.push(snapshot(root, {
      title: {
        vi: side === "root" ? `Quét ROOT ${node.val}` : `Quét node ${sideName(side)} ${node.val} của ${parentNode.val}`,
        en: side === "root" ? `Scan ROOT ${node.val}` : `Scan ${sideName(side)} node ${node.val} of ${parentNode.val}`,
      },
      hlSet: new Set([node.id]), annotations: relationAnnotations(node, side, parentNode), codeLines: [5],
      vars: [{ name: "side", value: sideName(side) }, { name: "node", value: node.val }, { name: "parent", value: parentNode ? parentNode.val : "None" }, { name: "l", value: "pending" }, { name: "r", value: "pending" }, { name: "self.best", value: best }],
      note: {
        vi: side === "root" ? `Bắt đầu tại root ${node.val}.` : `Node ${node.val} được đánh dấu ${sideName(side)} vì nó là con ${side === "left" ? "trái" : "phải"} của ${parentNode.val}.`,
        en: side === "root" ? `Start at root ${node.val}.` : `Node ${node.val} is marked ${sideName(side)} because it is the ${side} child of ${parentNode.val}.`,
      },
    }));
    steps.push(snapshot(root, {
      title: { vi: `Gọi depth bên trái của ${node.val}`, en: `Call the left depth of ${node.val}` },
      hlSet: new Set([node.left ? node.left.id : node.id]), annotations: branchAnnotations(node, { activeSide: "left" }), codeLines: [6],
      nullChildren: missingNullChildren(node),
      vars: [{ name: "node", value: node.val }, { name: "l", value: "pending" }, { name: "r", value: "pending" }, { name: "left child", value: node.left ? node.left.val : "None" }, { name: "self.best", value: best }],
      note: { vi: `Dòng 6 gọi depth(node.left). Node sắp quét được gắn nhãn LEFT.`, en: `Line 6 calls depth(node.left). The next node is marked LEFT.` },
    }));
    const l = depth(node.left, "left", node);
    steps.push(snapshot(root, {
      title: { vi: `Nhánh trái của ${node.val} có depth = ${l}`, en: `Left depth of ${node.val} is ${l}` },
      hlSet: new Set([node.right ? node.right.id : node.id]), annotations: branchAnnotations(node, { activeSide: "right", leftDepth: l }), codeLines: [7],
      nullChildren: missingNullChildren(node),
      vars: [{ name: "node", value: node.val }, { name: "l", value: l }, { name: "r", value: "pending" }, { name: "right child", value: node.right ? node.right.val : "None" }, { name: "self.best", value: best }],
      note: { vi: `LEFT đã trả l = ${l}. Dòng 7 chuyển sang node.right và gắn node sắp quét là RIGHT.`, en: `LEFT returned l = ${l}. Line 7 moves to node.right and marks the next node RIGHT.` },
    }));
    const r = depth(node.right, "right", node);
    if (node === root) { rootL = l; rootR = r; }
    const through = l + r;
    if (through > best) { best = through; bestId = node.id; }
    steps.push(snapshot(root, {
      title: { vi: `Nút ${node.val}: qua đây = ${through}`, en: `Node ${node.val}: through = ${through}` },
      hlSet: new Set([node.id]), annotations: branchAnnotations(node, { leftDepth: l, rightDepth: r }), codeLines: [8],
      nullChildren: missingNullChildren(node),
      vars: [{ name: "node", value: node.val }, { name: "l", value: l }, { name: "r", value: r }, { name: "path through", value: through }, { name: "self.best", value: best }],
      note: { vi: `Đường đi qua ${node.val} = ${l} + ${r} = ${through} cạnh. best = ${best}.`, en: `Path through ${node.val} = ${l} + ${r} = ${through} edges. best = ${best}.` },
    }));
    const height = 1 + Math.max(l, r);
    steps.push(snapshot(root, {
      title: { vi: `depth(${node.val}) trả về ${height}`, en: `depth(${node.val}) returns ${height}` },
      hlSet: new Set([node.id]), annotations: branchAnnotations(node, { leftDepth: l, rightDepth: r }), codeLines: [9],
      nullChildren: missingNullChildren(node),
      vars: [{ name: "node", value: node.val }, { name: "l", value: l }, { name: "r", value: r }, { name: "return", value: height }, { name: "self.best", value: best }],
      note: { vi: `Chiều cao trả về = 1 + max(${l}, ${r}) = ${height}.`, en: `Returned height = 1 + max(${l}, ${r}) = ${height}.` },
    }));
    return height;
  }
  steps.push(snapshot(root, {
    title: { vi: "Bắt đầu DFS từ root", en: "Start DFS from root" },
    codeLines: [10],
    vars: [{ name: "root", value: root ? root.val : "None" }, { name: "l", value: "pending" }, { name: "r", value: "pending" }, { name: "self.best", value: best }],
    note: { vi: "Gọi depth(root) để duyệt cây theo thứ tự hậu tự.", en: "Call depth(root) to traverse the tree in postorder." },
  }));
  depth(root, "root", null);
  const fs = snapshot(root, {
    title: { vi: `Đường kính = ${best}`, en: `Diameter = ${best}` },
    wordSet: bestId !== null ? new Set([bestId]) : undefined, codeLines: [11], vars: [{ name: "l", value: rootL }, { name: "r", value: rootR }, { name: "answer", value: best }],
    note: { vi: `Đường kính lớn nhất = ${best} cạnh.`, en: `Maximum diameter = ${best} edges.` },
  }); fs.final = true; steps.push(fs);
  return { input, answer: best, steps };
}

// ─── 545: Boundary of Binary Tree ───
function buildSteps545(input) {
  const root = parseTree(input); const steps = []; const boundary = []; const included = new Set();
  const leaf = node => !!node && !node.left && !node.right;
  const add = (node, phase, operation, title, line, note) => {
    if (!node || included.has(node.id)) return;
    included.add(node.id); boundary.push(node.val);
    const step = snapshot(root, { title, hlSet: new Set([node.id]), wordSet: new Set(included), annotations: { [node.id]: { labels: [{ label: phase.toUpperCase(), kind: phase }] } }, codeLines: [line], vars: [{ name: "boundary", value: `[${boundary.join(", ")}]` }, { name: "current", value: node.val }], note });
    step.boundary545View = { phase, phaseIndex: phase === "root" ? 0 : phase === "left" ? 1 : phase === "leaves" ? 2 : 3, operation, current: { id: node.id, value: node.val }, boundary: [...boundary], final: false };
    steps.push(step);
  };
  if (!root) return { input, answer: [], steps: [] };
  add(root, "root", "add-root", { vi: `Thêm root ${root.val}`, en: `Add root ${root.val}` }, 2, { vi: "Root luôn là phần tử đầu tiên của boundary.", en: "The root is always the first boundary element." });
  let node = root.left;
  while (node && !leaf(node)) { add(node, "left", "add-left", { vi: `Biên trái: thêm ${node.val}`, en: `Left boundary: add ${node.val}` }, 4, { vi: "Đi ưu tiên trái; nếu thiếu trái thì đi phải.", en: "Follow left first; use the right child when left is missing." }); node = node.left || node.right; }
  const collectLeaves = current => { if (!current) return; if (leaf(current)) { add(current, "leaves", "add-leaf", { vi: `Lá: thêm ${current.val}`, en: `Leaf: add ${current.val}` }, 6, { vi: "Thu thập lá theo thứ tự trái → phải.", en: "Collect leaves from left to right." }); return; } collectLeaves(current.left); collectLeaves(current.right); };
  collectLeaves(root);
  const right = []; node = root.right; while (node && !leaf(node)) { right.push(node); node = node.right || node.left; }
  right.reverse().forEach(item => add(item, "right", "add-right", { vi: `Biên phải ngược: thêm ${item.val}`, en: `Reversed right boundary: add ${item.val}` }, 8, { vi: "Biên phải phải được đảo ngược trước khi ghép vào cuối.", en: "The right boundary is reversed before appending." }));
  const finalStep = snapshot(root, { title: { vi: `Boundary = [${boundary.join(", ")}]`, en: `Boundary = [${boundary.join(", ")}]` }, wordSet: new Set(included), codeLines: [9], vars: [{ name: "answer", value: `[${boundary.join(", ")}]` }], note: { vi: "Ghép root + biên trái + lá + biên phải đảo ngược.", en: "Combine root + left boundary + leaves + reversed right boundary." } });
  finalStep.boundary545View = { phase: "done", phaseIndex: 3, operation: "return", current: null, boundary: [...boundary], final: true }; finalStep.final = true; steps.push(finalStep);
  return { input, answer: boundary, steps };
}

// ─── 549: Binary Tree Longest Consecutive Sequence II ───
function buildSteps549(input) {
  const root = parseTree(input); const steps = []; let best = 0; let bestId = null;
  const add = (node, options) => { const view = { phase: options.phase, phaseIndex: options.phaseIndex, operation: options.operation, current: node ? { id: node.id, value: node.val } : null, inc: options.inc ?? null, dec: options.dec ?? null, best, bestNode: bestId, final: Boolean(options.final) }; const step = snapshot(root, { title: options.title, hlSet: node ? new Set([node.id]) : undefined, wordSet: bestId === null ? undefined : new Set([bestId]), annotations: node ? { [node.id]: { labels: [{ label: "CURRENT", kind: "current" }] } } : undefined, codeLines: [options.line], vars: [{ name: "node", value: node ? node.val : "None" }, { name: "inc", value: options.inc ?? "—" }, { name: "dec", value: options.dec ?? "—" }, { name: "best", value: best }], note: options.note }); step.consecutive549View = view; step.final = Boolean(options.final); steps.push(step); };
  if (!root) return { input, answer: 0, steps: [] };
  add(null, { phase: "start", phaseIndex: 0, operation: "initialize", line: 3, title: { vi: "Khởi tạo best = 0", en: "Initialize best = 0" }, note: { vi: "Mỗi node trả về độ dài tăng và giảm bắt đầu tại node.", en: "Each node returns increasing and decreasing lengths starting at itself." } });
  function dfs(node) {
    if (!node) return { inc: 0, dec: 0 };
    const left = dfs(node.left); const right = dfs(node.right); let inc = 1; let dec = 1;
    if (node.left && node.left.val === node.val + 1) inc = Math.max(inc, left.inc + 1);
    if (node.right && node.right.val === node.val + 1) inc = Math.max(inc, right.inc + 1);
    if (node.left && node.left.val === node.val - 1) dec = Math.max(dec, left.dec + 1);
    if (node.right && node.right.val === node.val - 1) dec = Math.max(dec, right.dec + 1);
    add(node, { phase: "combine", phaseIndex: 1, operation: "combine", line: 7, inc, dec, title: { vi: `Node ${node.val}: inc=${inc}, dec=${dec}`, en: `Node ${node.val}: inc=${inc}, dec=${dec}` }, note: { vi: "Chỉ nối hai node nếu giá trị chênh đúng 1; có thể dùng cả hai hướng qua node.", en: "Connect nodes only when values differ by exactly one; both directions may pass through this node." } });
    if (inc + dec - 1 > best) { best = inc + dec - 1; bestId = node.id; add(node, { phase: "best", phaseIndex: 2, operation: "update-best", line: 8, inc, dec, title: { vi: `Cập nhật best = ${best}`, en: `Update best = ${best}` }, note: { vi: `Đường tăng + giảm qua ${node.val} dài ${best} node.`, en: `The increasing + decreasing path through ${node.val} has ${best} nodes.` } }); }
    return { inc, dec };
  }
  dfs(root); add(root, { phase: "done", phaseIndex: 3, operation: "return", line: 10, inc: null, dec: null, final: true, title: { vi: `Kết quả = ${best}`, en: `Result = ${best}` }, note: { vi: "best là độ dài lớn nhất của chuỗi liên tiếp theo một trong hai hướng.", en: "best is the longest consecutive sequence length in either direction." } });
  steps.at(-1).consecutive549View.best = best; steps.at(-1).consecutive549View.bestNode = bestId; return { input, answer: best, steps };
}

// ─── 742: Closest Leaf in a Binary Tree ───
function buildSteps742(input, params) {
  const root = parseTree(input); if (!root) throw new Error("Enter a non-empty binary tree."); const targetValue = Number(params && params.k !== undefined ? params.k : 1); if (!Number.isFinite(targetValue)) throw new Error("k must be a finite number.");
  const all = []; const parent = new Map(); let target = null; (function collect(node, par = null) { if (!node) return; all.push(node); parent.set(node.id, par); if (node.val === targetValue && !target) target = node; collect(node.left, node); collect(node.right, node); })(root); if (!target) throw new Error("k must match a value that exists in the tree.");
  const queue = [target]; const visited = new Set([target.id]); const steps = []; let answer = null;
  const add = (node, operation, title, line, note, phase = "bfs") => { const step = snapshot(root, { title, hlSet: node ? new Set([node.id]) : undefined, wordSet: answer ? new Set([answer.id]) : undefined, annotations: { [target.id]: { labels: [{ label: "TARGET", kind: "target" }] }, ...(node ? { [node.id]: { labels: [{ label: node.id === target.id ? "TARGET" : "CURRENT", kind: node.id === target.id ? "target" : "current" }] } } : {}) }, codeLines: [line], vars: [{ name: "queue", value: `[${queue.map(item => item.val).join(", ")}]` }, { name: "visited", value: visited.size }, { name: "answer", value: answer ? answer.val : "None" }], note }); step.closestLeaf742View = { phase, phaseIndex: phase === "start" ? 0 : phase === "expand" ? 1 : 2, operation, target: { id: target.id, value: target.val }, current: node ? { id: node.id, value: node.val } : null, queue: queue.map(item => ({ id: item.id, value: item.val })), answer: answer ? answer.val : null, final: false }; steps.push(step); };
  add(null, "initialize", { vi: `Tìm lá gần ${targetValue}`, en: `Find closest leaf to ${targetValue}` }, 2, { vi: "Từ target, BFS trên các cạnh trái, phải và parent.", en: "From target, BFS over left, right, and parent edges." }, "start");
  while (queue.length) { const node = queue.shift(); add(node, "dequeue", { vi: `Lấy ${node.val} khỏi queue`, en: `Dequeue ${node.val}` }, 6, { vi: "BFS đảm bảo node lá đầu tiên gặp là lá gần nhất.", en: "BFS guarantees the first leaf found is the closest." }, "expand"); if ((node.left === null || node.left === undefined) && (node.right === null || node.right === undefined)) { answer = node; add(node, "found-leaf", { vi: `✓ Lá gần nhất = ${node.val}`, en: `✓ Closest leaf = ${node.val}` }, 8, { vi: "Node không có con nên là lá; dừng BFS.", en: "The node has no children, so it is a leaf; stop BFS." }, "done"); break; } const neighbors = [{ node: node.left, edge: "left" }, { node: node.right, edge: "right" }, { node: parent.get(node.id), edge: "parent" }]; for (const item of neighbors) if (item.node && !visited.has(item.node.id)) { visited.add(item.node.id); queue.push(item.node); add(item.node, "enqueue", { vi: `Thêm ${item.node.val} qua ${item.edge}`, en: `Enqueue ${item.node.val} via ${item.edge}` }, 7, { vi: "Đánh dấu visited trước khi enqueue để không lặp vòng.", en: "Mark visited before enqueueing to avoid cycles." }, "expand"); } }
  const finalStep = snapshot(root, { title: { vi: `Trả về ${answer.val}`, en: `Return ${answer.val}` }, hlSet: new Set([answer.id]), wordSet: new Set([answer.id]), codeLines: [9], vars: [{ name: "answer", value: answer.val }], note: { vi: `Lá ${answer.val} được BFS gặp đầu tiên nên có khoảng cách nhỏ nhất.`, en: `Leaf ${answer.val} is the first reached by BFS, so it has minimum distance.` } }); finalStep.closestLeaf742View = { phase: "done", phaseIndex: 2, operation: "return", target: { id: target.id, value: target.val }, current: null, queue: [], answer: answer.val, final: true }; finalStep.final = true; steps.push(finalStep); return { input, answer: answer.val, steps };
}

// ─── 124: Binary Tree Maximum Path Sum ───
function buildSteps124(input) {
  const root = parseTreeEssentialsInput(input, {
    minValue: -1000,
    maxValue: 1000,
    maxNodes: 31,
  });
  const steps = [];
  const callStack = [];
  const activePath = [];
  const returned = new Map();
  const processed = [];
  const nodesById = new Map();
  (function collect(node) {
    if (!node) return;
    nodesById.set(node.id, node);
    collect(node.left);
    collect(node.right);
  })(root);

  let globalInitialized = false;
  let globalSum = null;
  let globalPivot = null;
  let globalPathIds = [];
  let rootReturn = null;

  const stages = [
    { vi: "Khởi tạo quy tắc", en: "Initialize the rule" },
    { vi: "Đi xuống và kiểm tra", en: "Descend and check calls" },
    { vi: "Nhận rồi chặn gain âm", en: "Receive and clamp child gains" },
    { vi: "So sánh path đi qua node", en: "Compare the through-node path" },
    { vi: "Trả một tay và hoàn tất", en: "Return one arm and finish" },
  ];
  const stageFor = (event) => {
    if (["initialize-best", "define-gain"].includes(event)) return 0;
    if (["call-root", "check-node", "return-zero", "call-left", "call-right"].includes(event)) return 1;
    if (["raw-left-return", "clamp-left", "raw-right-return", "clamp-right"].includes(event)) return 2;
    if (["through-candidate", "best-update", "best-keep"].includes(event)) return 3;
    return 4;
  };
  const valuesFor = (ids) => ids.map((id) => nodesById.get(id).val);
  const nodeState = (node) => node ? { id: node.id, value: node.val } : null;
  const deepFreezeJson = (value) => {
    const copy = JSON.parse(JSON.stringify(value));
    const freeze = (item) => {
      if (!item || typeof item !== "object" || Object.isFrozen(item)) return item;
      Object.values(item).forEach(freeze);
      return Object.freeze(item);
    };
    return freeze(copy);
  };
  const stackState = () => callStack.map((frame, index) => ({
    index,
    id: frame.node ? frame.node.id : null,
    nodeId: frame.node ? frame.node.id : null,
    value: frame.node ? frame.node.val : null,
    side: frame.side,
    depth: frame.depth,
    stage: frame.stage,
    leftRaw: frame.leftRaw,
    leftClamped: frame.leftClamped,
    rightRaw: frame.rightRaw,
    rightClamped: frame.rightClamped,
  }));
  const pathState = () => activePath.map((entry, index) => ({
    id: entry.node.id,
    value: entry.node.val,
    side: entry.side,
    depth: index,
    current: index === activePath.length - 1,
  }));
  const childState = (child, result, raw, clamped) => ({
    id: child ? child.id : null,
    value: child ? child.val : null,
    ready: raw !== null,
    clampedReady: clamped !== null,
    raw,
    clamped,
    rawGain: raw,
    clampedGain: clamped,
    included: clamped === null ? null : clamped > 0,
    pathIds: result ? [...result.pathIds] : [],
    pathValues: result ? [...result.pathValues] : [],
  });
  const annotationsFor = (current, candidatePathIds, final) => {
    const annotations = {};
    const add = (id, label, kind) => {
      if (!annotations[id]) annotations[id] = { labels: [] };
      annotations[id].labels.push({ label, kind });
    };
    returned.forEach((result, id) => add(id, `↩ ${result.gain}`, "mps124-returned"));
    activePath.forEach((entry, index) => add(entry.node.id, `CALL ${index + 1}`, "mps124-path"));
    globalPathIds.forEach((id) => add(id, final ? "FINAL" : `BEST ${globalSum}`, final ? "mps124-final" : "mps124-best"));
    (candidatePathIds || []).forEach((id) => add(id, "CAND", "mps124-candidate"));
    if (current) add(current.id, "CURRENT", "mps124-current");
    return annotations;
  };
  const pushStep = ({
    line,
    timing,
    phase,
    event,
    title,
    note,
    current = null,
    nextCall = null,
    locals = null,
    candidate = null,
    globalBefore = globalInitialized ? globalSum : null,
    globalAfter = globalInitialized ? globalSum : null,
    globalUpdated = null,
    returnedResult = null,
    final = false,
  }) => {
    const leftRaw = locals ? locals.leftRaw : null;
    const leftClamped = locals ? locals.leftClamped : null;
    const rightRaw = locals ? locals.rightRaw : null;
    const rightClamped = locals ? locals.rightClamped : null;
    const left = current ? childState(current.left, locals && locals.leftResult, leftRaw, leftClamped) : null;
    const right = current ? childState(current.right, locals && locals.rightResult, rightRaw, rightClamped) : null;
    const candidatePathIds = candidate ? [...candidate.pathIds] : [];
    const candidatePathValues = candidate ? [...candidate.pathValues] : [];
    const returnedGain = returnedResult ? returnedResult.gain : null;
    const returnedPathIds = returnedResult ? [...returnedResult.pathIds] : [];
    const returnedPathValues = returnedResult ? [...returnedResult.pathValues] : [];
    const chosenArm = returnedResult ? returnedResult.chosenArm : null;
    const stack = stackState();
    const path = pathState();
    const finalWitness = final ? new Set(globalPathIds) : null;
    const activeWitness = new Set(activePath.map((entry) => entry.node.id));
    const treeStep = snapshot(root, {
      title,
      hlSet: new Set(current ? [current.id] : []),
      wordSet: finalWitness || activeWitness,
      annotations: annotationsFor(current, candidatePathIds, final),
      codeLines: [line],
      vars: [
        { name: "node", value: current ? current.val : "None" },
        { name: "left_raw", value: leftRaw },
        { name: "left_gain", value: leftClamped },
        { name: "right_raw", value: rightRaw },
        { name: "right_gain", value: rightClamped },
        { name: "candidate", value: candidate ? candidate.sum : null },
        { name: "max_sum", value: globalInitialized ? globalSum : null },
        { name: "return", value: returnedGain },
      ],
      note,
    });
    const pivot = nodeState(globalPivot);
    const globalPathValues = valuesFor(globalPathIds);
    const callStackFrames = stack.map((frame) => ({ ...frame }));
    treeStep.final = final;
    treeStep.maxPathSum124View = deepFreezeJson({
      version: 1,
      problemId: 124,
      sourceLine: line,
      timing,
      phase,
      event,
      stages,
      stage: stageFor(event),
      current: nodeState(current),
      nextCall: nextCall ? {
        side: nextCall.side,
        depth: nextCall.depth,
        id: nextCall.node ? nextCall.node.id : null,
        nodeId: nextCall.node ? nextCall.node.id : null,
        value: nextCall.node ? nextCall.node.val : null,
      } : null,
      path,
      callStack: callStackFrames,
      stack,
      left,
      right,
      leftRaw,
      leftClamped,
      rightRaw,
      rightClamped,
      candidate: candidate ? {
        sum: candidate.sum,
        pivot: nodeState(current),
        pathIds: candidatePathIds,
        pathValues: candidatePathValues,
      } : null,
      candidateSum: candidate ? candidate.sum : null,
      candidatePathIds,
      candidatePathValues,
      global: {
        initialized: globalInitialized,
        before: globalBefore,
        after: globalAfter,
        updated: globalUpdated,
        pivot,
        pathIds: [...globalPathIds],
        pathValues: globalPathValues,
      },
      globalInitialized,
      globalBefore,
      globalAfter,
      globalUpdated,
      globalPivot: pivot,
      globalPathIds: [...globalPathIds],
      globalPathValues,
      returned: {
        gain: returnedGain,
        chosenArm,
        pathIds: returnedPathIds,
        pathValues: returnedPathValues,
      },
      returnedGain,
      returnGain: returnedGain,
      chosenArm,
      returnedPathIds,
      returnedPathValues,
      returnPathIds: returnedPathIds,
      returnPathValues: returnedPathValues,
      processed: processed.map((item) => ({
        ...item,
        candidatePathIds: [...item.candidatePathIds],
        candidatePathValues: [...item.candidatePathValues],
        returnPathIds: [...item.returnPathIds],
        returnPathValues: [...item.returnPathValues],
        globalPathIds: [...item.globalPathIds],
        globalPathValues: [...item.globalPathValues],
      })),
      rootReturn,
      answer: final ? globalSum : null,
      final,
    });
    steps.push(treeStep);
  };

  pushStep({
    line: 3,
    timing: "after",
    phase: "setup",
    event: "initialize-best",
    title: { vi: "Khởi tạo max_sum", en: "Initialize max_sum" },
    note: { vi: "Payload dùng null + initialized=false thay cho sentinel không hữu hạn để luôn JSON-safe.", en: "The payload uses null plus initialized=false instead of serializing an unbounded sentinel." },
  });
  pushStep({
    line: 4,
    timing: "after",
    phase: "setup",
    event: "define-gain",
    title: { vi: "Định nghĩa gain(node)", en: "Define gain(node)" },
    note: { vi: "Mỗi lời gọi trả về một path một tay bắt đầu tại node.", en: "Each call returns a one-arm path that starts at its node." },
  });
  pushStep({
    line: 10,
    timing: "before",
    phase: "root-call",
    event: "call-root",
    title: { vi: `Gọi gain(root=${root.val})`, en: `Call gain(root=${root.val})` },
    note: { vi: "Bắt đầu DFS hậu tự từ root.", en: "Start postorder DFS at the root." },
    nextCall: { node: root, side: "root", depth: 0 },
  });

  function gain(node, side) {
    const frame = {
      node,
      side,
      depth: callStack.length,
      stage: "check-node",
      leftRaw: null,
      leftClamped: null,
      rightRaw: null,
      rightClamped: null,
    };
    callStack.push(frame);
    if (node) activePath.push({ node, side });
    pushStep({
      line: 5,
      timing: "before",
      phase: "base-case",
      event: "check-node",
      title: node
        ? { vi: `Kiểm tra node ${node.val}`, en: `Check node ${node.val}` }
        : { vi: `Kiểm tra ${side}: None`, en: `Check ${side}: None` },
      note: node
        ? { vi: "Node tồn tại nên tiếp tục tính hai gain con.", en: "The node exists, so continue with both child gains." }
        : { vi: "None kích hoạt base case trên cùng dòng.", en: "None triggers the base case on this line." },
      current: node,
    });
    if (!node) {
      frame.stage = "return-zero";
      const zeroResult = { gain: 0, chosenArm: "none", pathIds: [], pathValues: [] };
      pushStep({
        line: 5,
        timing: "after",
        phase: "base-case",
        event: "return-zero",
        title: { vi: `${side}: None trả 0`, en: `${side}: None returns 0` },
        note: { vi: "Nhánh rỗng có raw gain bằng 0.", en: "An empty branch has raw gain zero." },
        returnedResult: zeroResult,
      });
      callStack.pop();
      return zeroResult;
    }

    const locals = {
      leftResult: null,
      leftRaw: null,
      leftClamped: null,
      rightResult: null,
      rightRaw: null,
      rightClamped: null,
      candidateSum: null,
      candidatePathIds: [],
      candidatePathValues: [],
    };

    frame.stage = "call-left";
    pushStep({
      line: 6,
      timing: "before",
      phase: "left-gain",
      event: "call-left",
      title: { vi: `Gọi gain(left) của ${node.val}`, en: `Call gain(left) of ${node.val}` },
      note: { vi: "Lấy raw gain trước khi áp dụng max(raw, 0).", en: "Obtain the raw gain before applying max(raw, 0)." },
      current: node,
      nextCall: { node: node.left, side: "left", depth: callStack.length },
      locals,
    });
    locals.leftResult = gain(node.left, "left");
    locals.leftRaw = locals.leftResult.gain;
    frame.leftRaw = locals.leftRaw;
    frame.stage = "raw-left-return";
    pushStep({
      line: 6,
      timing: "after",
      phase: "left-gain",
      event: "raw-left-return",
      title: { vi: `Raw trái = ${locals.leftRaw}`, en: `Left raw gain = ${locals.leftRaw}` },
      note: { vi: "Giữ nguyên gain âm để minh họa giá trị thật do child trả về.", en: "Keep a negative raw gain visible as the child's actual return value." },
      current: node,
      locals,
    });
    locals.leftClamped = Math.max(locals.leftRaw, 0);
    frame.leftClamped = locals.leftClamped;
    frame.stage = "clamp-left";
    pushStep({
      line: 6,
      timing: "after",
      phase: "left-gain",
      event: "clamp-left",
      title: { vi: `left_gain = max(${locals.leftRaw}, 0) = ${locals.leftClamped}`, en: `left_gain = max(${locals.leftRaw}, 0) = ${locals.leftClamped}` },
      note: locals.leftRaw < 0
        ? { vi: "Bỏ nhánh trái âm khỏi mọi path của parent.", en: "Discard the negative left arm from every parent path." }
        : { vi: "Nhánh trái không âm nên giữ lại.", en: "The left arm is nonnegative, so keep it." },
      current: node,
      locals,
    });

    frame.stage = "call-right";
    pushStep({
      line: 7,
      timing: "before",
      phase: "right-gain",
      event: "call-right",
      title: { vi: `Gọi gain(right) của ${node.val}`, en: `Call gain(right) of ${node.val}` },
      note: { vi: "Giữ left_gain đã chặn và đi xuống nhánh phải.", en: "Keep the clamped left gain and descend into the right subtree." },
      current: node,
      nextCall: { node: node.right, side: "right", depth: callStack.length },
      locals,
    });
    locals.rightResult = gain(node.right, "right");
    locals.rightRaw = locals.rightResult.gain;
    frame.rightRaw = locals.rightRaw;
    frame.stage = "raw-right-return";
    pushStep({
      line: 7,
      timing: "after",
      phase: "right-gain",
      event: "raw-right-return",
      title: { vi: `Raw phải = ${locals.rightRaw}`, en: `Right raw gain = ${locals.rightRaw}` },
      note: { vi: "Raw gain phải vẫn chưa bị chặn ở event này.", en: "The right raw gain has not been clamped at this event." },
      current: node,
      locals,
    });
    locals.rightClamped = Math.max(locals.rightRaw, 0);
    frame.rightClamped = locals.rightClamped;
    frame.stage = "clamp-right";
    pushStep({
      line: 7,
      timing: "after",
      phase: "right-gain",
      event: "clamp-right",
      title: { vi: `right_gain = max(${locals.rightRaw}, 0) = ${locals.rightClamped}`, en: `right_gain = max(${locals.rightRaw}, 0) = ${locals.rightClamped}` },
      note: locals.rightRaw < 0
        ? { vi: "Bỏ nhánh phải âm khỏi mọi path của parent.", en: "Discard the negative right arm from every parent path." }
        : { vi: "Nhánh phải không âm nên giữ lại.", en: "The right arm is nonnegative, so keep it." },
      current: node,
      locals,
    });

    const leftArmIds = locals.leftClamped > 0 ? [...locals.leftResult.pathIds] : [];
    const rightArmIds = locals.rightClamped > 0 ? [...locals.rightResult.pathIds] : [];
    locals.candidateSum = node.val + locals.leftClamped + locals.rightClamped;
    locals.candidatePathIds = [...leftArmIds].reverse().concat(node.id, rightArmIds);
    locals.candidatePathValues = valuesFor(locals.candidatePathIds);
    const candidate = {
      sum: locals.candidateSum,
      pathIds: locals.candidatePathIds,
      pathValues: locals.candidatePathValues,
    };
    const bestBefore = globalInitialized ? globalSum : null;
    frame.stage = "through-candidate";
    pushStep({
      line: 8,
      timing: "before",
      phase: "through-path",
      event: "through-candidate",
      title: { vi: `Candidate qua ${node.val} = ${candidate.sum}`, en: `Candidate through ${node.val} = ${candidate.sum}` },
      note: { vi: "Candidate có thể dùng cả hai tay dương; global chưa đổi ở frame trước dòng này.", en: "The candidate may use both positive arms; the global value has not changed in this before-frame." },
      current: node,
      locals,
      candidate,
      globalBefore: bestBefore,
      globalAfter: bestBefore,
      globalUpdated: null,
    });

    const bestUpdated = !globalInitialized || candidate.sum > globalSum;
    if (bestUpdated) {
      globalInitialized = true;
      globalSum = candidate.sum;
      globalPivot = node;
      globalPathIds = [...candidate.pathIds];
    }
    frame.stage = bestUpdated ? "best-update" : "best-keep";
    pushStep({
      line: 8,
      timing: "after",
      phase: "global-best",
      event: bestUpdated ? "best-update" : "best-keep",
      title: bestUpdated
        ? { vi: `Cập nhật global: ${bestBefore === null ? "unset" : bestBefore} → ${globalSum}`, en: `Update global: ${bestBefore === null ? "unset" : bestBefore} → ${globalSum}` }
        : { vi: `Giữ global = ${globalSum}`, en: `Keep global = ${globalSum}` },
      note: bestUpdated
        ? { vi: "Chỉ cập nhật khi candidate lớn hơn nghiêm ngặt, nên tie giữ witness đầu tiên.", en: "Update only for a strictly larger candidate, so a tie retains the first witness." }
        : { vi: "Candidate không lớn hơn nghiêm ngặt; giữ nguyên sum, pivot và witness.", en: "The candidate is not strictly larger; keep the sum, pivot, and witness unchanged." },
      current: node,
      locals,
      candidate,
      globalBefore: bestBefore,
      globalAfter: globalSum,
      globalUpdated: bestUpdated,
    });

    const bestArm = Math.max(locals.leftClamped, locals.rightClamped);
    const chosenArm = bestArm === 0 ? "none" : locals.leftClamped >= locals.rightClamped ? "left" : "right";
    const chosenPath = chosenArm === "left" ? leftArmIds : chosenArm === "right" ? rightArmIds : [];
    const result = {
      gain: node.val + bestArm,
      chosenArm,
      pathIds: [node.id, ...chosenPath],
      pathValues: valuesFor([node.id, ...chosenPath]),
      ...locals,
    };
    returned.set(node.id, result);
    processed.push({
      id: node.id,
      value: node.val,
      leftRaw: locals.leftRaw,
      leftClamped: locals.leftClamped,
      rightRaw: locals.rightRaw,
      rightClamped: locals.rightClamped,
      candidateSum: candidate.sum,
      candidatePathIds: [...candidate.pathIds],
      candidatePathValues: [...candidate.pathValues],
      globalAfter: globalSum,
      globalUpdated: bestUpdated,
      globalPathIds: [...globalPathIds],
      globalPathValues: valuesFor(globalPathIds),
      returnGain: result.gain,
      chosenArm,
      returnPathIds: [...result.pathIds],
      returnPathValues: [...result.pathValues],
    });
    frame.stage = "return-one-arm";
    pushStep({
      line: 9,
      timing: "after",
      phase: "return-gain",
      event: "return-one-arm",
      title: { vi: `Return một tay = ${result.gain}`, en: `Return one arm = ${result.gain}` },
      note: chosenArm === "none"
        ? { vi: "Không tay dương nào được nối; chỉ trả node hiện tại.", en: "No positive arm is attached; return the current node alone." }
        : { vi: `Chỉ tay ${chosenArm === "left" ? "trái" : "phải"} đi lên cha; tie dương ưu tiên trái.`, en: `Only the ${chosenArm} arm goes to the parent; positive ties prefer the left arm.` },
      current: node,
      locals,
      candidate,
      returnedResult: result,
    });
    activePath.pop();
    callStack.pop();
    return result;
  }

  const rootResult = gain(root, "root");
  rootReturn = rootResult.gain;
  pushStep({
    line: 10,
    timing: "after",
    phase: "root-call",
    event: "root-returned",
    title: { vi: `gain(root) trả ${rootReturn}`, en: `gain(root) returns ${rootReturn}` },
    note: { vi: "Root return chỉ mang một tay và có thể khác đáp án global.", en: "The root return carries only one arm and may differ from the global answer." },
    current: root,
    locals: rootResult,
    candidate: {
      sum: rootResult.candidateSum,
      pathIds: rootResult.candidatePathIds,
      pathValues: rootResult.candidatePathValues,
    },
    returnedResult: rootResult,
  });
  pushStep({
    line: 11,
    timing: "after",
    phase: "done",
    event: "done",
    title: { vi: `Maximum path sum = ${globalSum}`, en: `Maximum path sum = ${globalSum}` },
    note: { vi: `Đáp án global là ${globalSum}; root return riêng biệt là ${rootReturn}.`, en: `The global answer is ${globalSum}; the distinct root return is ${rootReturn}.` },
    returnedResult: rootResult,
    final: true,
  });
  return { input, answer: globalSum, steps };
}

// ─── 1022: Sum of Root To Leaf Binary Numbers ───
function buildSteps1022(input) {
  const root = parseTree(input); const steps = []; let total = 0;
  steps.push(snapshot(root, {
    title: { vi: "Tổng các số nhị phân root→leaf", en: "Sum of root→leaf binary numbers" },
    codeLines: [2, 3], vars: [{ name: "total", value: 0 }],
    note: { vi: `Mỗi đường root→leaf là 1 số nhị phân (bit cao nhất ở gốc). curr = curr*2 + node.val. Tới lá → cộng curr vào tổng.`, en: `Each root→leaf path is a binary number (MSB at the root). curr = curr*2 + node.val. At a leaf → add curr to total.` },
  }));
  function dfs(node, curr, bits) {
    if (!node) return;
    const c = curr * 2 + node.val; const nb = bits + node.val;
    const isLeaf = !node.left && !node.right;
    steps.push(snapshot(root, {
      title: { vi: `Tại ${node.val}: curr = ${c}`, en: `At ${node.val}: curr = ${c}` },
      hlSet: new Set([node.id]), codeLines: [4, 5],
      vars: [{ name: "node", value: node.val }, { name: "bits", value: nb }, { name: "curr (dec)", value: c }],
      note: { vi: `curr = ${curr}*2 + ${node.val} = ${c} (nhị phân ${nb}).` + (isLeaf ? ` Lá → total += ${c}.` : ``), en: `curr = ${curr}*2 + ${node.val} = ${c} (binary ${nb}).` + (isLeaf ? ` Leaf → total += ${c}.` : ``) },
    }));
    if (isLeaf) { total += c; return; }
    dfs(node.left, c, nb); dfs(node.right, c, nb);
  }
  if (root) dfs(root, 0, "");
  const fs = snapshot(root, {
    title: { vi: `Tổng = ${total}`, en: `Total = ${total}` },
    vars: [{ name: "answer", value: total }],
    note: { vi: `Tổng tất cả số nhị phân root→leaf = ${total}.`, en: `Sum of all root→leaf binary numbers = ${total}.` },
  }); fs.final = true; steps.push(fs);
  return { input, answer: total, steps };
}

// ─── 1080: Insufficient Nodes in Root to Leaf Paths ───
function parseTree1080(input) {
  const raw = Array.isArray(input)
    ? input
    : String(input ?? "").trim().replace(/^\[|\]$/g, "").split(",").map((value) => value.trim());
  if (!raw.length || raw.every((value) => value === "")) return null;
  const values = raw.map((value) => {
    if (value === null || String(value).toLowerCase() === "null" || String(value) === "") return null;
    const number = Number(value);
    if (!Number.isInteger(number) || number < -100000 || number > 100000) {
      throw new Error("Tree values must be integers between -100000 and 100000, or null");
    }
    return number;
  });
  if (values[0] === null) return null;

  const root = { id: 0, val: values[0], left: null, right: null };
  const queue = [root];
  let index = 1;
  while (queue.length && index < values.length) {
    const parent = queue.shift();
    if (values[index] !== null) {
      parent.left = { id: index, val: values[index], left: null, right: null };
      queue.push(parent.left);
    }
    index++;
    if (index < values.length && values[index] !== null) {
      parent.right = { id: index, val: values[index], left: null, right: null };
      queue.push(parent.right);
    }
    index++;
  }
  if (index < values.length && values.slice(index).some((value) => value !== null)) {
    throw new Error("Invalid level-order tree: values remain after all parents are null");
  }
  return root;
}

function buildSteps1080(input, params) {
  const root = parseTree1080(input);
  const limit = Number(params && params.limit);
  if (!Number.isInteger(limit)) throw new Error("limit must be an integer");

  const steps = [];
  const kept = new Set();
  const pruned = new Set();
  const stack = [];
  const pathSums = new Map();
  const nodeById = new Map();
  (function indexNodes(node) {
    if (!node) return;
    nodeById.set(node.id, node);
    indexNodes(node.left);
    indexNodes(node.right);
  })(root);

  // Keep the original shape in every frame. Nodes that have been removed are
  // painted as pruned instead of disappearing, so the decision remains visible.
  function addStep({
    title,
    current = null,
    codeLines = [],
    vars = [],
    note,
    annotations = {},
    final = false,
    event = "intro",
    phaseIndex = 0,
    decision = null,
    resultTree = null,
  }) {
    const frame = snapshot(root, {
      title,
      hlSet: current ? new Set([current.id]) : undefined,
      wordSet: kept,
      annotations,
      codeLines,
      vars: [
        ...vars,
        { name: "kept", value: kept.size },
        { name: "pruned", value: pruned.size },
      ],
      note,
    });
    frame.tree.showLevels = false;
    frame.tree.nodes.forEach((node) => {
      node.isPruned = pruned.has(node.id);
      if (pathSums.has(node.id)) node.sub = `Σ=${pathSums.get(node.id)}`;
    });
    frame.insufficient1080View = {
      event,
      phaseIndex,
      limit,
      currentId: current ? current.id : null,
      currentValue: current ? current.val : null,
      pathSum: current && pathSums.has(current.id) ? pathSums.get(current.id) : null,
      path: stack.map((entry) => ({ id: entry.id, value: entry.value })),
      stack: stack.map((entry) => ({ ...entry })),
      keptIds: [...kept],
      prunedIds: [...pruned],
      decided: kept.size + pruned.size,
      totalNodes: nodeById.size,
      decision,
      resultTree,
    };
    if (final) frame.final = true;
    steps.push(frame);
  }

  function setStackStage(stage) {
    if (stack.length) stack[stack.length - 1].stage = stage;
  }

  function serializeResult(node) {
    if (!node || !kept.has(node.id)) return "[]";
    const values = [];
    const queue = [node];
    while (queue.length) {
      const current = queue.shift();
      if (!current) {
        values.push(null);
        continue;
      }
      values.push(current.val);
      queue.push(current.left && kept.has(current.left.id) ? current.left : null);
      queue.push(current.right && kept.has(current.right.id) ? current.right : null);
    }
    while (values.length && values[values.length - 1] === null) values.pop();
    return JSON.stringify(values);
  }

  if (!root) {
    addStep({
      title: { vi: "Cây rỗng → trả về None", en: "Empty tree → return None" },
      codeLines: [2, 12],
      vars: [{ name: "root", value: "None" }, { name: "answer", value: "[]" }],
      note: { vi: "Không có đường root-to-leaf nào để giữ lại.", en: "There is no root-to-leaf path to retain." },
      event: "done",
      phaseIndex: 3,
      decision: { type: "done", survives: false },
      resultTree: "[]",
      final: true,
    });
    return { input, limit, answer: "[]", steps };
  }

  addStep({
    title: { vi: "Giữ một node nếu còn đường đi đạt limit", en: "Keep a node only if a path can reach limit" },
    codeLines: [2, 3],
    vars: [{ name: "limit", value: limit }, { name: "rule", value: "keep leaf when path_sum ≥ limit" }],
    note: {
      vi: "Duyệt hậu tự. Lá được giữ khi tổng từ root đến lá ≥ limit. Node bên trong chỉ được giữ nếu ít nhất một con còn sống.",
      en: "Use postorder DFS. A leaf survives when its root-to-leaf sum is at least limit. An internal node survives only if at least one child survives.",
    },
    event: "intro",
    phaseIndex: 0,
    decision: { type: "rule" },
  });

  function dfs(node, pathSum, pathValues) {
    if (!node) return false;
    const total = pathSum + node.val;
    const path = [...pathValues, node.val];
    const pathText = path.join(" → ");
    const isLeaf = !node.left && !node.right;
    pathSums.set(node.id, total);
    stack.push({ id: node.id, value: node.val, pathSum: total, stage: "DESCEND" });

    addStep({
      title: { vi: `Vào dfs(${node.val})`, en: `Enter dfs(${node.val})` },
      current: node,
      codeLines: [3, 6, 7],
      vars: [
        { name: "node", value: node.val },
        { name: "path", value: pathText },
        { name: "path_sum", value: total },
        { name: "is leaf", value: isLeaf },
      ],
      annotations: { [node.id]: { label: `sum = ${total}`, kind: "" } },
      note: {
        vi: `Cộng ${node.val}: tổng đường ${pathText} = ${total}.`,
        en: `Add ${node.val}: path sum ${pathText} = ${total}.`,
      },
      event: "enter",
      phaseIndex: 0,
      decision: { type: "enter", previousSum: pathSum, nodeValue: node.val, pathSum: total },
    });

    if (isLeaf) {
      const survives = total >= limit;
      if (survives) kept.add(node.id);
      else pruned.add(node.id);
      setStackStage("LEAF DECISION");
      addStep({
        title: survives
          ? { vi: `Lá ${node.val}: ${total} ≥ ${limit} → GIỮ`, en: `Leaf ${node.val}: ${total} ≥ ${limit} → KEEP` }
          : { vi: `Lá ${node.val}: ${total} < ${limit} → CẮT`, en: `Leaf ${node.val}: ${total} < ${limit} → PRUNE` },
        current: node,
        codeLines: [7, 8],
        vars: [
          { name: "path_sum", value: total },
          { name: "limit", value: limit },
          { name: "return", value: survives ? node.val : "None" },
        ],
        annotations: { [node.id]: { label: survives ? "KEEP" : "PRUNE", kind: "" } },
        note: survives
          ? { vi: "Đây là một đường đi hợp lệ, nên trả node về cho cha.", en: "This is a sufficient path, so return the node to its parent." }
          : { vi: "Mọi đường qua lá này đều không đủ, nên trả None cho cha.", en: "This leaf's path is insufficient, so return None to its parent." },
        event: survives ? "keep-leaf" : "prune-leaf",
        phaseIndex: 1,
        decision: { type: "leaf", pathSum: total, limit, survives },
      });
      stack.pop();
      return survives;
    }

    setStackStage("CALL LEFT");
    addStep({
      title: { vi: `Duyệt con trái của ${node.val}`, en: `Explore ${node.val}'s left child` },
      current: node,
      codeLines: [9],
      vars: [
        { name: "path_sum", value: total },
        { name: "left child", value: node.left ? node.left.val : "None" },
      ],
      note: node.left
        ? { vi: `Phải biết nhánh trái của ${node.val} có đường hợp lệ không.`, en: `First determine whether ${node.val}'s left branch has a sufficient path.` }
        : { vi: "Không có con trái nên lời gọi sẽ trả None.", en: "There is no left child, so this call returns None." },
      event: "call-left",
      phaseIndex: 0,
      decision: { type: "call", side: "left", childValue: node.left ? node.left.val : null },
    });
    const leftKept = dfs(node.left, total, path);
    setStackStage("LEFT RETURNED");
    addStep({
      title: { vi: `Con trái của ${node.val} trả ${leftKept ? "node" : "None"}`, en: `${node.val}'s left child returns ${leftKept ? "node" : "None"}` },
      current: node,
      codeLines: [9],
      vars: [{ name: "left result", value: leftKept ? "kept" : "None" }, { name: "path_sum", value: total }],
      note: leftKept
        ? { vi: "Nhánh trái có ít nhất một lá đủ điều kiện.", en: "The left branch contains at least one sufficient leaf." }
        : { vi: "Nhánh trái không còn đường hợp lệ.", en: "No sufficient path remains in the left branch." },
      event: "left-return",
      phaseIndex: 2,
      decision: { type: "child-return", side: "left", survives: leftKept },
    });

    setStackStage("CALL RIGHT");
    addStep({
      title: { vi: `Duyệt con phải của ${node.val}`, en: `Explore ${node.val}'s right child` },
      current: node,
      codeLines: [10],
      vars: [
        { name: "path_sum", value: total },
        { name: "right child", value: node.right ? node.right.val : "None" },
      ],
      note: node.right
        ? { vi: `Tiếp tục kiểm tra nhánh phải của ${node.val}.`, en: `Continue by checking ${node.val}'s right branch.` }
        : { vi: "Không có con phải nên lời gọi sẽ trả None.", en: "There is no right child, so this call returns None." },
      event: "call-right",
      phaseIndex: 0,
      decision: { type: "call", side: "right", childValue: node.right ? node.right.val : null },
    });
    const rightKept = dfs(node.right, total, path);
    setStackStage("RIGHT RETURNED");
    addStep({
      title: { vi: `Con phải của ${node.val} trả ${rightKept ? "node" : "None"}`, en: `${node.val}'s right child returns ${rightKept ? "node" : "None"}` },
      current: node,
      codeLines: [10],
      vars: [{ name: "right result", value: rightKept ? "kept" : "None" }, { name: "path_sum", value: total }],
      note: rightKept
        ? { vi: "Nhánh phải có ít nhất một lá đủ điều kiện.", en: "The right branch contains at least one sufficient leaf." }
        : { vi: "Nhánh phải không còn đường hợp lệ.", en: "No sufficient path remains in the right branch." },
      event: "right-return",
      phaseIndex: 2,
      decision: { type: "child-return", side: "right", survives: rightKept },
    });

    const survives = leftKept || rightKept;
    if (survives) kept.add(node.id);
    else pruned.add(node.id);
    setStackStage("RETURN TO PARENT");
    addStep({
      title: survives
        ? { vi: `Node ${node.val}: còn con sống → GIỮ`, en: `Node ${node.val}: a child survives → KEEP` }
        : { vi: `Node ${node.val}: hai con đều None → CẮT`, en: `Node ${node.val}: both children are None → PRUNE` },
      current: node,
      codeLines: [11],
      vars: [
        { name: "left", value: leftKept ? "node" : "None" },
        { name: "right", value: rightKept ? "node" : "None" },
        { name: "return", value: survives ? node.val : "None" },
      ],
      annotations: { [node.id]: { label: survives ? "KEEP" : "PRUNE", kind: "" } },
      note: survives
        ? { vi: "Ít nhất một đường đi xuống vẫn đạt limit, nên giữ node hiện tại làm cầu nối.", en: "At least one downward path still reaches limit, so keep this node as the connection." }
        : { vi: "Mọi lá bên dưới đều bị cắt; node này cũng không nằm trên đường hợp lệ nào.", en: "Every leaf below was pruned, so this node lies on no sufficient root-to-leaf path." },
      event: survives ? "keep-parent" : "prune-parent",
      phaseIndex: 2,
      decision: { type: "parent", leftSurvives: leftKept, rightSurvives: rightKept, survives },
    });
    stack.pop();
    return survives;
  }

  const rootKept = dfs(root, 0, []);
  const answer = rootKept ? serializeResult(root) : "[]";
  addStep({
    title: rootKept
      ? { vi: "Hoàn tất: cây đã được cắt", en: "Complete: tree pruned" }
      : { vi: "Hoàn tất: không còn đường hợp lệ", en: "Complete: no sufficient path remains" },
    codeLines: [12],
    vars: [{ name: "answer", value: answer }, { name: "limit", value: limit }],
    note: rootKept
      ? { vi: `Các node xanh tạo thành cây trả về: ${answer}.`, en: `The green nodes form the returned tree: ${answer}.` }
      : { vi: "Tất cả đường root-to-leaf đều có tổng nhỏ hơn limit, nên trả về None.", en: "Every root-to-leaf path has a sum below limit, so return None." },
    event: "done",
    phaseIndex: 3,
    decision: { type: "done", survives: rootKept },
    resultTree: answer,
    final: true,
  });
  return { input, limit, answer, steps };
}

// ─── 226: Invert Binary Tree ───
function buildSteps226(input) {
  const root = parseTree(input); const steps = [];
  steps.push(snapshot(root, {
    title: { vi: "Lật cây (Invert)", en: "Invert tree" },
    codeLines: [2, 3], vars: [{ name: "rule", value: "swap(left, right) for every node" }],
    note: { vi: `Với MỖI nút, hoán đổi con trái ↔ con phải, đệ quy toàn cây → được cây gương.`, en: `For EACH node, swap left ↔ right child, recursively over the whole tree → mirrored tree.` },
  }));
  function invert(node) {
    if (!node) return;
    const tmp = node.left; node.left = node.right; node.right = tmp;
    steps.push(snapshot(root, {
      title: { vi: `Hoán đổi con của ${node.val}`, en: `Swap children of ${node.val}` },
      hlSet: new Set([node.id]), codeLines: [4, 5],
      vars: [{ name: "node", value: node.val }, { name: "left now", value: node.left ? node.left.val : "null" }, { name: "right now", value: node.right ? node.right.val : "null" }],
      note: { vi: `Đổi con trái ↔ phải của ${node.val}.`, en: `Swapped left ↔ right of ${node.val}.` },
    }));
    invert(node.left); invert(node.right);
  }
  invert(root);
  const fs = snapshot(root, {
    title: { vi: `Cây đã được lật`, en: `Tree inverted` },
    vars: [{ name: "answer", value: "inverted" }],
    note: { vi: `Tất cả nút đã hoán đổi con → cây gương.`, en: `All nodes' children swapped → mirrored tree.` },
  }); fs.final = true; steps.push(fs);
  return { input, answer: "inverted", steps };
}

// ─── 101: Symmetric Tree ───
function buildSteps101(input) {
  const root = parseTreeEssentialsInput(input, { minValue: -100, maxValue: 100, allowEmpty: true });
  const steps = [];
  const matched = new Set();
  const bad = new Set();
  const callStack = [];
  const matchedPairs = [];
  const stages = [
    { vi: "Nhớ quy tắc gương", en: "Mirror rule" },
    { vi: "So cặp hiện tại", en: "Compare pair" },
    { vi: "Tách OUTER / INNER", en: "Split OUTER / INNER" },
    { vi: "Kết luận", en: "Answer" },
  ];
  let failure = null;

  const nodeValue = (node) => (node ? node.val : "∅");
  const pairText = (pair) => `${nodeValue(pair.a)} ↔ ${nodeValue(pair.b)}`;
  const pairInfo = (a, b, aPath, bPath, role, verdict = "waiting") => ({
    role,
    verdict,
    left: { value: nodeValue(a), path: aPath, shortPath: aPath.replace(/^root\.left/, "L").replace(/^root\.right/, "R") },
    right: { value: nodeValue(b), path: bPath, shortPath: bPath.replace(/^root\.left/, "L").replace(/^root\.right/, "R") },
  });
  const childPairs = (a, b, aPath, bPath) => [
    pairInfo(a ? a.left : null, b ? b.right : null, `${aPath}.left`, `${bPath}.right`, "OUTER"),
    pairInfo(a ? a.right : null, b ? b.left : null, `${aPath}.right`, `${bPath}.left`, "INNER"),
  ];
  const panels = (active = [], annotations = {}) => [{
    label: { vi: "CÂY VÀ TRỤC GƯƠNG", en: "TREE AND MIRROR AXIS" },
    caption: { vi: "cam = cặp đang so · xanh = cặp đã khớp · đỏ = sai", en: "amber = current pair · green = matched pair · red = mismatch" },
    tree: treeEssentialsState(root, { active, done: matched, bad, annotations }),
  }];
  const sequences = () => [
    {
      label: { vi: "CALL STACK (cặp đang chờ)", en: "CALL STACK (pending pairs)" },
      values: callStack.map((frame) => `${frame.role}: ${pairText(frame)}`),
      activeIndex: callStack.length ? callStack.length - 1 : -1,
      tone: "active",
    },
    {
      label: { vi: "CẶP ĐÃ XÁC NHẬN", en: "CONFIRMED PAIRS" },
      values: matchedPairs.map((pair) => pair.label),
      tone: "done",
    },
  ];
  const addStep = ({
    stage, event, title, note, codeLines, a = null, b = null, aPath = "root.left", bPath = "root.right",
    role = "ROOT PAIR", verdict = "waiting", nextPairs = [], status = "checking", statusText, final = false,
  }) => {
    const active = [a, b].filter(Boolean);
    const annotations = {};
    if (a) annotations[a.id] = { label: "LEFT SIDE", kind: verdict === "mismatch" ? "danger" : "" };
    if (b) annotations[b.id] = { label: "RIGHT SIDE", kind: verdict === "mismatch" ? "danger" : "" };
    steps.push(treeEssentialsStep({
      problemId: 101,
      mode: "symmetric-tree",
      stages,
      stage,
      event,
      title,
      note,
      codeLines,
      panels: panels(active, annotations),
      sequences: sequences(),
      status,
      statusText,
      final,
      mirror: {
        current: pairInfo(a, b, aPath, bPath, role, verdict),
        nextPairs,
        matchedCount: matchedPairs.length,
      },
      cards: [
        { label: { vi: "CẶP KHỚP", en: "MATCHED PAIRS" }, value: matchedPairs.length, tone: matchedPairs.length ? "success" : "neutral" },
        { label: { vi: "ĐỘ SÂU CALL STACK", en: "CALL STACK DEPTH" }, value: callStack.length },
      ],
    }));
  };

  addStep({
    stage: 0,
    event: "intro",
    title: { vi: "Chỉ cần nhớ hai cặp gương", en: "Remember only two mirror pairings" },
    note: {
      vi: "Cặp ngoài: trái.left ↔ phải.right. Cặp trong: trái.right ↔ phải.left. Mọi cặp phải cùng rỗng hoặc cùng giá trị.",
      en: "Outer pair: left.left ↔ right.right. Inner pair: left.right ↔ right.left. Every pair must be both empty or have equal values.",
    },
    codeLines: [10],
    a: root ? root.left : null,
    b: root ? root.right : null,
    nextPairs: root ? childPairs(root.left, root.right, "root.left", "root.right") : [],
  });

  function mirror(a, b, aPath, bPath, role) {
    const frame = { a, b, aPath, bPath, role };
    callStack.push(frame);
    addStep({
      stage: 1,
      event: "compare",
      title: { vi: `So cặp ${pairText(frame)}`, en: `Compare pair ${pairText(frame)}` },
      note: { vi: "Kiểm tra theo thứ tự: cùng rỗng → True; chỉ một bên rỗng → False; khác giá trị → False.", en: "Check in order: both empty → True; only one empty → False; different values → False." },
      codeLines: [4], a, b, aPath, bPath, role,
    });

    if (!a && !b) {
      matchedPairs.push({ label: `${role}: ∅ ↔ ∅` });
      addStep({
        stage: 1,
        event: "both-empty",
        title: { vi: "Hai bên cùng rỗng → cặp này khớp", en: "Both sides are empty → this pair matches" },
        note: { vi: "∅ ↔ ∅ là base case True; quay lại cặp cha.", en: "∅ ↔ ∅ is the True base case; return to the parent pair." },
        codeLines: [4, 5], a, b, aPath, bPath, role, verdict: "match", status: "match",
        statusText: { vi: "Cùng rỗng — MATCH", en: "Both empty — MATCH" },
      });
      callStack.pop();
      return true;
    }

    if (!a || !b || a.val !== b.val) {
      if (a) bad.add(a.id);
      if (b) bad.add(b.id);
      failure = { a, b, aPath, bPath, role };
      addStep({
        stage: 1,
        event: !a || !b ? "shape-mismatch" : "value-mismatch",
        title: !a || !b
          ? { vi: "Chỉ một bên rỗng → sai hình dạng", en: "Only one side is empty → shape mismatch" }
          : { vi: `${a.val} ≠ ${b.val} → sai giá trị`, en: `${a.val} ≠ ${b.val} → value mismatch` },
        note: { vi: `${nodeValue(a)} và ${nodeValue(b)} không thể là một cặp gương; trả False ngay.`, en: `${nodeValue(a)} and ${nodeValue(b)} cannot form a mirror pair; return False immediately.` },
        codeLines: [6, 7], a, b, aPath, bPath, role, verdict: "mismatch", status: "mismatch",
        statusText: { vi: "MISMATCH — dừng sớm", en: "MISMATCH — stop early" },
      });
      callStack.pop();
      return false;
    }

    matched.add(a.id);
    matched.add(b.id);
    matchedPairs.push({ label: `${role}: ${a.val} ↔ ${b.val}` });
    const nextPairs = childPairs(a, b, aPath, bPath);
    addStep({
      stage: 2,
      event: "expand",
      title: { vi: `${a.val} = ${b.val}; tách thành OUTER và INNER`, en: `${a.val} = ${b.val}; split into OUTER and INNER` },
      note: { vi: "Không so trái↔trái. Ảnh gương bắt chéo qua trục giữa: OUTER trước, sau đó INNER.", en: "Do not compare left↔left. A mirror crosses the center axis: OUTER first, then INNER." },
      codeLines: [8, 9], a, b, aPath, bPath, role, verdict: "match", nextPairs, status: "match",
      statusText: { vi: "GIÁ TRỊ KHỚP — kiểm tra con", en: "VALUES MATCH — check children" },
    });

    const outer = nextPairs[0];
    const outerResult = mirror(a.left, b.right, outer.left.path, outer.right.path, "OUTER");
    if (!outerResult) {
      addStep({
        stage: 3,
        event: "short-circuit",
        title: { vi: "OUTER sai → bỏ qua INNER", en: "OUTER failed → skip INNER" },
        note: { vi: "Toán tử and dừng ngay khi vế OUTER là False; cả cây không đối xứng.", en: "The and operator stops when OUTER is False; the whole tree is not symmetric." },
        codeLines: [8, 9], a, b, aPath, bPath, role, verdict: "mismatch", nextPairs, status: "mismatch",
        statusText: { vi: "SHORT-CIRCUIT", en: "SHORT-CIRCUIT" },
      });
      callStack.pop();
      return false;
    }

    const inner = nextPairs[1];
    const innerResult = mirror(a.right, b.left, inner.left.path, inner.right.path, "INNER");
    const result = outerResult && innerResult;
    addStep({
      stage: 3,
      event: "return-pair",
      title: result
        ? { vi: `OUTER ✓ và INNER ✓ → ${a.val} ↔ ${b.val} đúng`, en: `OUTER ✓ and INNER ✓ → ${a.val} ↔ ${b.val} is true` }
        : { vi: `INNER sai → ${a.val} ↔ ${b.val} sai`, en: `INNER failed → ${a.val} ↔ ${b.val} is false` },
      note: result
        ? { vi: "Cả hai cặp con đều là ảnh gương nên cặp cha trả True.", en: "Both child pairs mirror each other, so the parent pair returns True." }
        : { vi: "Chỉ cần một cặp con sai thì cặp cha trả False.", en: "One failed child pair is enough for the parent pair to return False." },
      codeLines: [8, 9], a, b, aPath, bPath, role, verdict: result ? "match" : "mismatch", nextPairs,
      status: result ? "match" : "mismatch",
      statusText: result ? { vi: "CẶP CHA MATCH", en: "PARENT PAIR MATCHES" } : { vi: "CẶP CHA MISMATCH", en: "PARENT PAIR MISMATCH" },
    });
    callStack.pop();
    return result;
  }

  const answer = root ? mirror(root.left, root.right, "root.left", "root.right", "ROOT PAIR") : true;
  const finalPair = failure || {
    a: root ? root.left : null,
    b: root ? root.right : null,
    aPath: "root.left",
    bPath: "root.right",
    role: "ROOT PAIR",
  };
  addStep({
    stage: 3,
    event: "done",
    title: answer ? { vi: "✓ Cây đối xứng", en: "✓ Tree is symmetric" } : { vi: "✗ Cây không đối xứng", en: "✗ Tree is not symmetric" },
    note: answer
      ? { vi: "Mọi cặp qua trục giữa đều khớp theo đúng quy tắc OUTER và INNER.", en: "Every pair across the center axis matches under the OUTER and INNER rules." }
      : { vi: "Cặp đỏ là phản ví dụ đầu tiên; chỉ một cặp sai là đủ kết luận False.", en: "The red pair is the first counterexample; one failed pair is enough to conclude False." },
    codeLines: [10],
    a: finalPair.a,
    b: finalPair.b,
    aPath: finalPair.aPath,
    bPath: finalPair.bPath,
    role: finalPair.role,
    verdict: answer ? "match" : "mismatch",
    status: answer ? "match" : "mismatch",
    statusText: answer ? { vi: "ANSWER = TRUE", en: "ANSWER = TRUE" } : { vi: "ANSWER = FALSE", en: "ANSWER = FALSE" },
    final: true,
  });
  return { input, answer, steps };
}

// ─── 100: Same Tree ───
function buildSteps100(input, params) {
  const pRoot = parseTree(input);
  const qInput = params && typeof params.q === "string" ? params.q : input;
  const qRoot = parseTree(qInput);
  const steps = [];
  const matchedP = new Set();
  const matchedQ = new Set();
  const topology = root => {
    const out = [];
    const visit = (node, path) => { if (!node) return; out.push({ id: node.id, value: node.val, path }); visit(node.left, path + '.left'); visit(node.right, path + '.right'); };
    visit(root, 'root'); return out;
  };
  const pTopology = topology(pRoot), qTopology = topology(qRoot);

  const nodeValue = (node) => (node ? node.val : "None");
  const pythonBool = (value) => (value ? "True" : "False");
  const treeState = (root, current, matched, pointer) => ({
    nodes: treeToVizNodes(root, current ? new Set([current.id]) : null, matched),
    annotations: current ? { [current.id]: pointer } : {},
    showLevels: false,
  });

  function addStep({
    title, p, q, pDisplay, qDisplay, path, status, statusText, relation = "↔", codeLines, vars, note, result,
  }) {
    steps.push({
      title,
      arr: [],
      sameTreeView: {
        pTopology, qTopology, pId: p?.id ?? null, qId: q?.id ?? null,
        pTree: treeState(pRoot, p, matchedP, "p"),
        qTree: treeState(qRoot, q, matchedQ, "q"),
        pValue: pDisplay !== undefined ? pDisplay : nodeValue(p),
        qValue: qDisplay !== undefined ? qDisplay : nodeValue(q),
        path,
        status,
        statusText,
        relation,
        result,
      },
      highlight: [],
      mark: [],
      codeLines: codeLines || [],
      vars: vars || [],
      note,
    });
  }

  function compare(p, q, path) {
    addStep({
      title: { vi: `Gọi isSameTree tại ${path}`, en: `Call isSameTree at ${path}` },
      p, q, path, status: "checking", statusText: { vi: "Bắt đầu so sánh", en: "Start comparison" },
      codeLines: [2],
      vars: [{ name: "p", value: nodeValue(p) }, { name: "q", value: nodeValue(q) }, { name: "path", value: path }],
      note: { vi: `Đặt p và q vào đúng vị trí ${path} của hai cây.`, en: `Place p and q at the same ${path} position in both trees.` },
    });

    const bothNone = !p && !q;
    addStep({
      title: { vi: `Kiểm tra: p và q đều None? → ${pythonBool(bothNone)}`, en: `Check: are p and q both None? → ${pythonBool(bothNone)}` },
      p, q, path, status: bothNone ? "match" : "checking",
      statusText: bothNone ? { vi: "Cùng rỗng", en: "Both empty" } : { vi: "Không cùng rỗng", en: "Not both empty" },
      relation: bothNone ? "=" : "↔", codeLines: [3],
      vars: [{ name: "not p and not q", value: bothNone }],
      note: bothNone
        ? { vi: "Hai vị trí đều không có node nên cấu trúc tại đây giống nhau.", en: "Both positions have no node, so their structure matches here." }
        : { vi: "Ít nhất một bên còn node, tiếp tục điều kiện kế tiếp.", en: "At least one side has a node, so continue to the next condition." },
    });
    if (bothNone) {
      addStep({
        title: { vi: `return True cho ${path}`, en: `return True for ${path}` },
        p, q, path, status: "match", statusText: { vi: "Trả về True", en: "Return True" },
        relation: "=", codeLines: [4], result: true,
        vars: [{ name: "return", value: true }, { name: "path", value: path }],
        note: { vi: "Dòng 4 trả True cho cặp None, None này.", en: "Line 4 returns True for this None, None pair." },
      });
      return true;
    }

    const oneNone = !p || !q;
    addStep({
      title: { vi: `Kiểm tra: chỉ một bên là None? → ${pythonBool(oneNone)}`, en: `Check: is exactly one side None? → ${pythonBool(oneNone)}` },
      p, q, path, status: oneNone ? "mismatch" : "checking",
      statusText: oneNone ? { vi: "Khác cấu trúc", en: "Different structure" } : { vi: "Cả hai đều có node", en: "Both nodes exist" },
      relation: oneNone ? "≠" : "↔", codeLines: [5],
      vars: [{ name: "not p or not q", value: oneNone }],
      note: oneNone
        ? { vi: "Một cây có node nhưng cây kia không có node ở cùng vị trí.", en: "One tree has a node while the other does not at the same position." }
        : { vi: "Cả p và q đều tồn tại, bây giờ mới an toàn đọc .val.", en: "Both p and q exist, so it is now safe to read .val." },
    });
    if (oneNone) {
      addStep({
        title: { vi: `return False: cấu trúc khác tại ${path}`, en: `return False: structure differs at ${path}` },
        p, q, path, status: "mismatch", statusText: { vi: "Trả về False", en: "Return False" },
        relation: "≠", codeLines: [6], result: false,
        vars: [{ name: "return", value: false }, { name: "path", value: path }],
        note: { vi: "Dòng 6 trả False ngay vì cấu trúc hai cây không giống nhau.", en: "Line 6 returns False immediately because the tree structures differ." },
      });
      return false;
    }

    const sameValue = p.val === q.val;
    if (sameValue) {
      matchedP.add(p.id);
      matchedQ.add(q.id);
    }
    addStep({
      title: { vi: `So sánh giá trị: ${p.val} != ${q.val} → ${pythonBool(!sameValue)}`, en: `Compare values: ${p.val} != ${q.val} → ${pythonBool(!sameValue)}` },
      p, q, path, status: sameValue ? "match" : "mismatch",
      statusText: sameValue ? { vi: "Giá trị khớp", en: "Values match" } : { vi: "Giá trị khác nhau", en: "Values differ" },
      relation: sameValue ? "=" : "≠", codeLines: [7],
      vars: [{ name: "p.val", value: p.val }, { name: "q.val", value: q.val }, { name: "p.val != q.val", value: !sameValue }],
      note: sameValue
        ? { vi: `Hai node tại ${path} cùng giá trị ${p.val}; đánh dấu cặp này đã khớp.`, en: `Both nodes at ${path} have value ${p.val}; mark this pair as matched.` }
        : { vi: `Hai node cùng vị trí nhưng ${p.val} khác ${q.val}.`, en: `The nodes share a position, but ${p.val} differs from ${q.val}.` },
    });
    if (!sameValue) {
      addStep({
        title: { vi: `return False: giá trị khác tại ${path}`, en: `return False: values differ at ${path}` },
        p, q, path, status: "mismatch", statusText: { vi: "Trả về False", en: "Return False" },
        relation: "≠", codeLines: [8], result: false,
        vars: [{ name: "return", value: false }, { name: "path", value: path }],
        note: { vi: "Dòng 8 trả False ngay; không cần kiểm tra các node con.", en: "Line 8 returns False immediately; child nodes do not need to be checked." },
      });
      return false;
    }

    addStep({
      title: { vi: `So sánh hai node con trái của ${path}`, en: `Compare the left children of ${path}` },
      p, q, path, status: "checking", statusText: { vi: "Đi vào nhánh trái", en: "Descend left" },
      relation: "=", codeLines: [9],
      vars: [{ name: "next p", value: nodeValue(p.left) }, { name: "next q", value: nodeValue(q.left) }],
      note: { vi: "Dòng 9 gọi đệ quy với p.left và q.left.", en: "Line 9 recursively calls p.left and q.left." },
    });
    const leftSame = compare(p.left, q.left, `${path}.left`);
    if (!leftSame) {
      addStep({
        title: { vi: `Nhánh trái False → bỏ qua nhánh phải`, en: `Left branch is False → skip the right branch` },
        p, q, path, status: "mismatch", statusText: { vi: "and dừng sớm", en: "and short-circuits" },
        relation: "≠", codeLines: [9], result: false,
        vars: [{ name: "left result", value: false }, { name: "right call", value: "skipped" }],
        note: { vi: "Toán tử and dừng ngay khi vế trái False, nên dòng 10 không được gọi tại cặp này.", en: "The and operator stops when its left side is False, so line 10 is not called for this pair." },
      });
      return false;
    }

    addStep({
      title: { vi: `Nhánh trái True → so sánh hai node con phải`, en: `Left branch is True → compare the right children` },
      p, q, path, status: "checking", statusText: { vi: "Đi vào nhánh phải", en: "Descend right" },
      relation: "=", codeLines: [10],
      vars: [{ name: "left result", value: true }, { name: "next p", value: nodeValue(p.right) }, { name: "next q", value: nodeValue(q.right) }],
      note: { vi: "Vế trái của and là True, nên dòng 10 tiếp tục gọi p.right và q.right.", en: "The left side of and is True, so line 10 continues with p.right and q.right." },
    });
    const rightSame = compare(p.right, q.right, `${path}.right`);

    addStep({
      title: {
        vi: `Hai nhánh tại ${path}: True and ${pythonBool(rightSame)} → ${pythonBool(rightSame)}`,
        en: `Both branches at ${path}: True and ${pythonBool(rightSame)} → ${pythonBool(rightSame)}`,
      },
      p, q, path, status: rightSame ? "match" : "mismatch",
      statusText: rightSame ? { vi: "Cây con giống nhau", en: "Subtrees match" } : { vi: "Cây con khác nhau", en: "Subtrees differ" },
      relation: rightSame ? "=" : "≠", codeLines: [9, 10], result: rightSame,
      vars: [{ name: "left result", value: true }, { name: "right result", value: rightSame }, { name: "return", value: rightSame }],
      note: rightSame
        ? { vi: `Cả nhánh trái và phải của ${path} đều True, trả True lên lời gọi cha.`, en: `Both branches of ${path} are True, so return True to the parent call.` }
        : { vi: `Nhánh phải của ${path} là False, nên cây con này trả False.`, en: `The right branch of ${path} is False, so this subtree returns False.` },
    });
    return rightSame;
  }

  const answer = compare(pRoot, qRoot, "root");
  addStep({
    title: { vi: answer ? "Hai cây giống hệt nhau" : "Hai cây không giống nhau", en: answer ? "The two trees are identical" : "The two trees are different" },
    p: null, q: null, pDisplay: { vi: "cây", en: "tree" }, qDisplay: { vi: "cây", en: "tree" },
    path: "done", status: answer ? "match" : "mismatch",
    statusText: answer ? { vi: "Kết quả: True", en: "Result: True" } : { vi: "Kết quả: False", en: "Result: False" },
    relation: answer ? "=" : "≠", result: answer,
    vars: [{ name: "answer", value: answer }],
    note: answer
      ? { vi: "Mọi cặp vị trí đều có cùng cấu trúc và cùng giá trị.", en: "Every corresponding position has the same structure and value." }
      : { vi: "Đã tìm thấy ít nhất một vị trí khác cấu trúc hoặc khác giá trị.", en: "At least one position differs in structure or value." },
  });
  steps[steps.length - 1].final = true;
  return { input, answer, steps };
}

// ─── 637: Average of Levels in Binary Tree ───
function buildSteps637(input) {
  const root = parseTree(input); const steps = []; const averages = [];
  steps.push(snapshot(root, {
    title: { vi: "Trung bình mỗi tầng", en: "Average of each level" },
    codeLines: [2, 3], vars: [{ name: "result", value: "[]" }],
    note: { vi: `BFS theo tầng. Mỗi tầng: tổng giá trị / số nút = trung bình.`, en: `BFS by level. For each level: sum of values / count = average.` },
  }));
  if (root) {
    let queue = [root]; const visited = new Set(); let lvl = 0;
    while (queue.length) {
      const vals = queue.map((n) => n.val); const sum = vals.reduce((a, b) => a + b, 0); const avg = sum / vals.length;
      averages.push(avg); queue.forEach((n) => visited.add(n.id));
      steps.push(snapshot(root, {
        title: { vi: `Tầng ${lvl}: avg = ${avg}`, en: `Level ${lvl}: avg = ${avg}` },
        hlSet: new Set(queue.map((n) => n.id)), wordSet: new Set(visited), codeLines: [4, 5, 6],
        vars: [{ name: "level", value: lvl }, { name: "values", value: `[${vals.join(",")}]` }, { name: "avg", value: `${sum}/${vals.length} = ${avg}` }],
        note: { vi: `Trung bình tầng ${lvl} = ${sum}/${vals.length} = ${avg}.`, en: `Average of level ${lvl} = ${sum}/${vals.length} = ${avg}.` },
      }));
      const next = []; for (const n of queue) { if (n.left) next.push(n.left); if (n.right) next.push(n.right); } queue = next; lvl++;
    }
  }
  const fs = snapshot(root, {
    title: { vi: `Kết quả: [${averages.join(",")}]`, en: `Result: [${averages.join(",")}]` },
    vars: [{ name: "answer", value: `[${averages.join(",")}]` }],
    note: { vi: `Trung bình các tầng hoàn tất.`, en: `Level averages complete.` },
  }); fs.final = true; steps.push(fs);
  return { input, answer: `[${averages.join(",")}]`, steps };
}

// ─── 199: Binary Tree Right Side View ───
function buildSteps199(input) {
  const root = parseTree(input);
  const steps = [];
  const res = [];
  const visible = new Set();
  const values = (nodes) => `[${nodes.map((node) => node.val).join(",")}]`;

  steps.push(snapshot(root, {
    title: { vi: "Bắt đầu rightSideView", en: "Enter rightSideView" },
    codeLines: [2],
    vars: [{ name: "root", value: root ? root.val : "None" }, { name: "res", value: "not initialized" }, { name: "queue", value: "not initialized" }],
    note: { vi: "Nhận root và bắt đầu hàm.", en: "Receive root and enter the function." },
  }));

  steps.push(snapshot(root, {
    title: { vi: root ? "root khác None" : "Cây rỗng → trả []", en: root ? "root is not None" : "Empty tree → return []" },
    codeLines: [3],
    vars: [{ name: "root", value: root ? root.val : "None" }, { name: "res", value: "[]" }, { name: "queue", value: "[]" }],
    note: root
      ? { vi: "Điều kiện `not root` là False nên tiếp tục BFS.", en: "The `not root` condition is false, so continue with BFS." }
      : { vi: "Điều kiện `not root` là True; hàm kết thúc ngay với [].", en: "The `not root` condition is true; return [] immediately." },
  }));

  if (!root) {
    steps[steps.length - 1].final = true;
    return { input, answer: "[]", steps };
  }

  let queue = [root];
  let level = 0;
  steps.push(snapshot(root, {
    title: { vi: "Khởi tạo res và queue", en: "Initialize res and queue" },
    hlSet: new Set([root.id]), wordSet: new Set(visible), codeLines: [4],
    vars: [{ name: "res", value: "[]" }, { name: "queue", value: values(queue) }, { name: "nxt", value: "not initialized" }],
    note: { vi: `res = []; queue = [${root.val}].`, en: `res = []; queue = [${root.val}].` },
  }));

  while (queue.length) {
    steps.push(snapshot(root, {
      title: { vi: `Tầng ${level}: queue còn phần tử`, en: `Level ${level}: queue is not empty` },
      wordSet: new Set(visible), codeLines: [5],
      vars: [{ name: "level", value: level }, { name: "res", value: `[${res.join(",")}]` }, { name: "queue", value: values(queue) }, { name: "nxt", value: "not initialized" }],
      note: { vi: `queue = ${values(queue)} nên tiếp tục vòng while.`, en: `queue = ${values(queue)}, so enter the while loop.` },
    }));

    const rightmost = queue[queue.length - 1];
    res.push(rightmost.val);
    visible.add(rightmost.id);
    steps.push(snapshot(root, {
      title: { vi: `Tầng ${level}: nhìn thấy ${rightmost.val}`, en: `Level ${level}: see ${rightmost.val}` },
      hlSet: new Set([rightmost.id]), wordSet: new Set(visible), codeLines: [6],
      vars: [{ name: "level", value: level }, { name: "queue[-1]", value: rightmost.val }, { name: "res", value: `[${res.join(",")}]` }, { name: "queue", value: values(queue) }],
      note: { vi: `Node cuối queue là ${rightmost.val}; thêm nó vào res.`, en: `The last queue node is ${rightmost.val}; append it to res.` },
    }));

    const nxt = [];
    steps.push(snapshot(root, {
      title: { vi: `Tạo nxt cho tầng ${level + 1}`, en: `Create nxt for level ${level + 1}` },
      wordSet: new Set(visible), codeLines: [7],
      vars: [{ name: "res", value: `[${res.join(",")}]` }, { name: "queue", value: values(queue) }, { name: "nxt", value: "[]" }],
      note: { vi: "nxt bắt đầu rỗng và sẽ nhận các node con.", en: "nxt starts empty and will collect child nodes." },
    }));

    for (const n of queue) {
      steps.push(snapshot(root, {
        title: { vi: `Xử lý node ${n.val}`, en: `Process node ${n.val}` },
        hlSet: new Set([n.id]), wordSet: new Set(visible), codeLines: [8],
        vars: [{ name: "n", value: n.val }, { name: "queue", value: values(queue) }, { name: "nxt", value: values(nxt) }, { name: "res", value: `[${res.join(",")}]` }],
        note: { vi: `Lấy node ${n.val} từ queue của tầng hiện tại.`, en: `Take node ${n.val} from the current level queue.` },
      }));

      if (n.left) nxt.push(n.left);
      steps.push(snapshot(root, {
        title: { vi: n.left ? `Thêm con trái ${n.left.val}` : `${n.val} không có con trái`, en: n.left ? `Append left child ${n.left.val}` : `${n.val} has no left child` },
        hlSet: new Set([n.id]), wordSet: new Set(visible), codeLines: [9],
        vars: [{ name: "n", value: n.val }, { name: "n.left", value: n.left ? n.left.val : "None" }, { name: "nxt", value: values(nxt) }, { name: "res", value: `[${res.join(",")}]` }],
        note: n.left ? { vi: `nxt = ${values(nxt)}.`, en: `nxt = ${values(nxt)}.` } : { vi: "Điều kiện False; nxt không đổi.", en: "The condition is false; nxt is unchanged." },
      }));

      if (n.right) nxt.push(n.right);
      steps.push(snapshot(root, {
        title: { vi: n.right ? `Thêm con phải ${n.right.val}` : `${n.val} không có con phải`, en: n.right ? `Append right child ${n.right.val}` : `${n.val} has no right child` },
        hlSet: new Set([n.id]), wordSet: new Set(visible), codeLines: [10],
        vars: [{ name: "n", value: n.val }, { name: "n.right", value: n.right ? n.right.val : "None" }, { name: "nxt", value: values(nxt) }, { name: "res", value: `[${res.join(",")}]` }],
        note: n.right ? { vi: `nxt = ${values(nxt)}.`, en: `nxt = ${values(nxt)}.` } : { vi: "Điều kiện False; nxt không đổi.", en: "The condition is false; nxt is unchanged." },
      }));
    }

    queue = nxt;
    level++;
    steps.push(snapshot(root, {
      title: { vi: `Chuyển sang tầng ${level}`, en: `Move to level ${level}` },
      wordSet: new Set(visible), codeLines: [11],
      vars: [{ name: "level", value: level }, { name: "res", value: `[${res.join(",")}]` }, { name: "queue", value: values(queue) }, { name: "nxt", value: values(nxt) }],
      note: { vi: `Gán queue = nxt = ${values(queue)}.`, en: `Assign queue = nxt = ${values(queue)}.` },
    }));
  }

  steps.push(snapshot(root, {
    title: { vi: "queue rỗng → thoát while", en: "queue is empty → exit while" },
    wordSet: new Set(visible), codeLines: [5],
    vars: [{ name: "level", value: level }, { name: "res", value: `[${res.join(",")}]` }, { name: "queue", value: "[]" }],
    note: { vi: "Điều kiện while là False; BFS hoàn tất.", en: "The while condition is false; BFS is complete." },
  }));

  const fs = snapshot(root, {
    title: { vi: `Kết quả: [${res.join(",")}]`, en: `Result: [${res.join(",")}]` },
    wordSet: new Set(visible), codeLines: [12],
    vars: [{ name: "res", value: `[${res.join(",")}]` }, { name: "answer", value: `[${res.join(",")}]` }],
    note: { vi: `Trả về right side view = [${res.join(",")}].`, en: `Return the right side view = [${res.join(",")}].` },
  });
  fs.final = true;
  steps.push(fs);
  return { input, answer: `[${res.join(",")}]`, steps };
}

// ─── 199 Approach 2: deque + fixed level size, fully line-by-line ───
function buildSteps199v2(input) {
  const root = parseTree(input);
  const steps = [];
  const res = [];
  const visible = new Set();
  let queue = null;
  let level = 0;
  let levelSize = 0;
  let currentLevel = [];
  let processedCount = 0;
  let currentIndex = -1;
  let currentNode = null;
  const formatNodes = (nodes) => nodes === null ? "not initialized" : `[${nodes.map((node) => node.val).join(",")}]`;

  function makeQueueView(opts = {}) {
    const items = queue === null ? [] : queue.map((node) => node.val);
    return {
      title: "Queue / Deque",
      items,
      capacity: Math.max(4, items.length),
      active: Number.isInteger(opts.queueActive) ? opts.queueActive : -1,
      status: [
        { label: "operation", value: opts.queueOperation || "—" },
        { label: "popped", value: opts.popped ?? "—" },
        { label: "appended", value: opts.appended ?? "—" },
        { label: "level size", value: opts.levelSize ?? "—" },
      ],
    };
  }

  function makeRightSideBfsView(opts = {}) {
    const line = Array.isArray(opts.codeLines) ? opts.codeLines[0] : null;
    const operation = opts.queueOperation || "";
    let phase = opts.bfsPhase || "initialize";
    if (!opts.bfsPhase) {
      if (line === 7) phase = "enqueue-root";
      else if (line === 8) phase = operation === "queue empty" ? "done-levels" : "while-queue";
      else if (line === 9) phase = "lock-level";
      else if (line === 10) phase = "level-index";
      else if (line === 11) phase = "dequeue";
      else if (line === 12) phase = "check-left";
      else if (line === 13) phase = "enqueue-left";
      else if (line === 14) phase = "check-right";
      else if (line === 15) phase = "enqueue-right";
      else if (line === 16) phase = "check-rightmost";
      else if (line === 17) phase = "save-rightmost";
      else if (line === 18 || line === 5) phase = "done";
    }

    const remainingCurrent = currentLevel.slice(processedCount);
    const nextLevel = queue === null ? [] : queue.slice(remainingCurrent.length);
    const rightmostIndex = levelSize > 0 ? levelSize - 1 : -1;
    return {
      phase,
      level,
      size: levelSize,
      index: currentIndex,
      current: currentNode ? { id: currentNode.id, val: currentNode.val } : null,
      currentLevel: currentLevel.map((node) => ({ id: node.id, val: node.val })),
      processedCount,
      remainingCurrent: remainingCurrent.map((node) => ({ id: node.id, val: node.val })),
      nextLevel: nextLevel.map((node) => ({ id: node.id, val: node.val })),
      queue: queue === null ? [] : queue.map((node) => ({ id: node.id, val: node.val })),
      rightmostIndex,
      isRightmost: currentIndex >= 0 && currentIndex === rightmostIndex,
      result: [...res],
      selectedIds: [...visible],
      childSide: opts.childSide || null,
      child: opts.child || null,
      operation,
    };
  }

  function snap(opts) {
    const vars = [...(opts.vars || [])];
    if (!vars.some((item) => item.name === "res")) vars.push({ name: "res", value: `[${res.join(",")}]` });
    if (!vars.some((item) => item.name === "queue")) vars.push({ name: "queue", value: formatNodes(queue) });
    steps.push(snapshot(root, Object.assign({}, opts, {
      vars,
      codeBlock: 2,
      wordSet: opts.wordSet || new Set(visible),
      queueView: makeQueueView(opts),
      rightSideBfsView: makeRightSideBfsView(opts),
    })));
  }

  snap({
    title: { vi: "Bắt đầu rightSideView", en: "Enter rightSideView" },
    codeLines: [2],
    queueOperation: "enter function",
    vars: [{ name: "root", value: root ? root.val : "None" }],
    note: { vi: "Bắt đầu cách 2: deque và số node cố định của từng tầng.", en: "Start approach 2: deque with a fixed node count for each level." },
  });

  snap({
    title: { vi: "res = []", en: "res = []" },
    codeLines: [3],
    queueOperation: "initialize res",
    note: { vi: "res sẽ lưu node ngoài cùng bên phải của mỗi tầng.", en: "res will store the rightmost node from each level." },
  });

  snap({
    title: { vi: root ? "root is None → False" : "root is None → True", en: root ? "root is None → False" : "root is None → True" },
    codeLines: [4],
    queueOperation: root ? "check root" : "empty tree",
    vars: [{ name: "root", value: root ? root.val : "None" }],
    note: root
      ? { vi: "Cây không rỗng nên tiếp tục tạo queue.", en: "The tree is not empty, so continue to create the queue." }
      : { vi: "Cây rỗng nên thực hiện return sớm.", en: "The tree is empty, so take the early return." },
  });

  if (!root) {
    const emptyStep = snapshot(root, {
      title: { vi: "return res → []", en: "return res → []" },
      codeLines: [5], codeBlock: 2,
      queueView: makeQueueView({ queueOperation: "early return" }),
      rightSideBfsView: makeRightSideBfsView({ codeLines: [5], queueOperation: "early return" }),
      vars: [{ name: "res", value: "[]" }, { name: "queue", value: "not initialized" }, { name: "answer", value: "[]" }],
      note: { vi: "Trả về [] ngay vì root là None.", en: "Return [] immediately because root is None." },
    });
    emptyStep.final = true;
    steps.push(emptyStep);
    return { input, answer: "[]", steps };
  }

  queue = [];
  snap({
    title: { vi: "Tạo collections.deque()", en: "Create collections.deque()" },
    codeLines: [6],
    queueOperation: "create deque",
    vars: [{ name: "queue", value: "[]" }],
    note: { vi: "Tạo deque rỗng để BFS.", en: "Create an empty deque for BFS." },
  });

  queue.push(root);
  snap({
    title: { vi: `queue.append(root) → [${root.val}]`, en: `queue.append(root) → [${root.val}]` },
    hlSet: new Set([root.id]), codeLines: [7],
    queueOperation: `append ${root.val}`, queueActive: 0, appended: root.val,
    note: { vi: `Đưa root ${root.val} vào queue.`, en: `Append root ${root.val} to the queue.` },
  });

  while (queue.length) {
    currentLevel = [...queue];
    levelSize = queue.length;
    processedCount = 0;
    currentIndex = -1;
    currentNode = null;
    snap({
      title: { vi: `Tầng ${level}: queue không rỗng`, en: `Level ${level}: queue is not empty` },
      hlSet: new Set(queue.map((node) => node.id)), codeLines: [8],
      queueOperation: "while queue", queueActive: 0,
      vars: [{ name: "level", value: level }],
      note: { vi: `Bắt đầu xử lý tầng ${level}.`, en: `Begin processing level ${level}.` },
    });

    const size = queue.length;
    levelSize = size;
    snap({
      title: { vi: `size = len(queue) = ${size}`, en: `size = len(queue) = ${size}` },
      hlSet: new Set(queue.slice(0, size).map((node) => node.id)), codeLines: [9],
      queueOperation: "read level size", levelSize: size,
      vars: [{ name: "level", value: level }, { name: "size", value: size }],
      note: { vi: `Chốt ${size} node thuộc tầng hiện tại trước khi thêm node con.`, en: `Lock in the ${size} nodes belonging to this level before appending children.` },
    });

    for (let i = 0; i < size; i++) {
      currentIndex = i;
      currentNode = null;
      processedCount = i;
      snap({
        title: { vi: `for i=${i} trong range(${size})`, en: `for i=${i} in range(${size})` },
        codeLines: [10],
        queueOperation: "next popleft", queueActive: 0, levelSize: size,
        vars: [{ name: "level", value: level }, { name: "i", value: i }, { name: "size", value: size }],
        note: { vi: `Xử lý node thứ ${i + 1}/${size} của tầng ${level}.`, en: `Process node ${i + 1}/${size} from level ${level}.` },
      });

      const curr = queue.shift();
      currentNode = curr;
      processedCount = i + 1;
      snap({
        title: { vi: `curr = queue.popleft() → ${curr.val}`, en: `curr = queue.popleft() → ${curr.val}` },
        hlSet: new Set([curr.id]), codeLines: [11],
        queueOperation: `popleft ${curr.val}`, popped: curr.val, levelSize: size,
        vars: [{ name: "curr", value: curr.val }, { name: "i", value: i }, { name: "size", value: size }, { name: "queue", value: formatNodes(queue) }],
        note: { vi: `Lấy ${curr.val} ở đầu deque; queue còn ${formatNodes(queue)}.`, en: `Pop ${curr.val} from the deque front; remaining queue is ${formatNodes(queue)}.` },
      });

      snap({
        title: { vi: curr.left ? `curr.left = ${curr.left.val}` : "curr.left = None", en: curr.left ? `curr.left = ${curr.left.val}` : "curr.left = None" },
        hlSet: new Set([curr.id]), codeLines: [12],
        queueOperation: "check left child", popped: curr.val, levelSize: size,
        childSide: "left", child: curr.left ? curr.left.val : null,
        vars: [{ name: "curr", value: curr.val }, { name: "curr.left", value: curr.left ? curr.left.val : "None" }, { name: "i", value: i }, { name: "size", value: size }],
        note: curr.left
          ? { vi: "Điều kiện True nên sẽ append con trái.", en: "The condition is true, so append the left child." }
          : { vi: "Điều kiện False; queue không đổi.", en: "The condition is false; queue is unchanged." },
      });
      if (curr.left) {
        queue.push(curr.left);
        snap({
          title: { vi: `queue.append(${curr.left.val})`, en: `queue.append(${curr.left.val})` },
          hlSet: new Set([curr.left.id]), codeLines: [13],
          queueOperation: `append ${curr.left.val}`, queueActive: queue.length - 1, popped: curr.val, appended: curr.left.val, levelSize: size,
          childSide: "left", child: curr.left.val,
          vars: [{ name: "curr", value: curr.val }, { name: "i", value: i }, { name: "size", value: size }],
          note: { vi: `Thêm con trái; queue = ${formatNodes(queue)}.`, en: `Append the left child; queue = ${formatNodes(queue)}.` },
        });
      }

      snap({
        title: { vi: curr.right ? `curr.right = ${curr.right.val}` : "curr.right = None", en: curr.right ? `curr.right = ${curr.right.val}` : "curr.right = None" },
        hlSet: new Set([curr.id]), codeLines: [14],
        queueOperation: "check right child", popped: curr.val, levelSize: size,
        childSide: "right", child: curr.right ? curr.right.val : null,
        vars: [{ name: "curr", value: curr.val }, { name: "curr.right", value: curr.right ? curr.right.val : "None" }, { name: "i", value: i }, { name: "size", value: size }],
        note: curr.right
          ? { vi: "Điều kiện True nên sẽ append con phải.", en: "The condition is true, so append the right child." }
          : { vi: "Điều kiện False; queue không đổi.", en: "The condition is false; queue is unchanged." },
      });
      if (curr.right) {
        queue.push(curr.right);
        snap({
          title: { vi: `queue.append(${curr.right.val})`, en: `queue.append(${curr.right.val})` },
          hlSet: new Set([curr.right.id]), codeLines: [15],
          queueOperation: `append ${curr.right.val}`, queueActive: queue.length - 1, popped: curr.val, appended: curr.right.val, levelSize: size,
          childSide: "right", child: curr.right.val,
          vars: [{ name: "curr", value: curr.val }, { name: "i", value: i }, { name: "size", value: size }],
          note: { vi: `Thêm con phải; queue = ${formatNodes(queue)}.`, en: `Append the right child; queue = ${formatNodes(queue)}.` },
        });
      }

      const isRightmost = i === size - 1;
      snap({
        title: { vi: `i == size - 1 → ${isRightmost}`, en: `i == size - 1 → ${isRightmost}` },
        hlSet: new Set([curr.id]), codeLines: [16],
        queueOperation: "check rightmost", popped: curr.val, levelSize: size,
        vars: [{ name: "curr", value: curr.val }, { name: "i", value: i }, { name: "size", value: size }, { name: "is rightmost", value: isRightmost }],
        note: isRightmost
          ? { vi: `${curr.val} là node cuối của tầng nên nhìn thấy từ bên phải.`, en: `${curr.val} is the level's last node, so it is visible from the right.` }
          : { vi: `${curr.val} chưa phải node cuối của tầng.`, en: `${curr.val} is not the level's last node.` },
      });
      if (isRightmost) {
        res.push(curr.val);
        visible.add(curr.id);
        snap({
          title: { vi: `res.append(${curr.val})`, en: `res.append(${curr.val})` },
          hlSet: new Set([curr.id]), codeLines: [17],
          queueOperation: `save rightmost ${curr.val}`, popped: curr.val, levelSize: size,
          vars: [{ name: "curr", value: curr.val }, { name: "i", value: i }, { name: "size", value: size }],
          note: { vi: `res = [${res.join(",")}].`, en: `res = [${res.join(",")}].` },
        });
      }
    }
    level++;
  }

  currentLevel = [];
  levelSize = 0;
  processedCount = 0;
  currentIndex = -1;
  currentNode = null;
  snap({
    title: { vi: "queue rỗng → thoát while", en: "queue is empty → exit while" },
    codeLines: [8],
    queueOperation: "queue empty",
    vars: [{ name: "level", value: level }, { name: "queue", value: "[]" }],
    note: { vi: "Đã xử lý hết các tầng.", en: "All levels have been processed." },
  });

  const finalStep = snapshot(root, {
    title: { vi: `Kết quả: [${res.join(",")}]`, en: `Result: [${res.join(",")}]` },
    wordSet: new Set(visible), codeLines: [18], codeBlock: 2,
    queueView: makeQueueView({ queueOperation: "done" }),
    rightSideBfsView: makeRightSideBfsView({ codeLines: [18], queueOperation: "done" }),
    vars: [{ name: "res", value: `[${res.join(",")}]` }, { name: "queue", value: "[]" }, { name: "answer", value: `[${res.join(",")}]` }],
    note: { vi: `Trả về right side view = [${res.join(",")}].`, en: `Return the right side view = [${res.join(",")}].` },
  });
  finalStep.final = true;
  steps.push(finalStep);
  return { input, answer: `[${res.join(",")}]`, steps };
}

// ─── 199 Approach 3: right-first DFS, fully line-by-line ───
function buildSteps199v3(input) {
  const root = parseTree(input);
  const steps = [];
  const res = [];
  const visible = new Set();
  const selectedDepth = new Map();
  const callStack = [];
  const visitOrder = [];

  function treeDepth(node, depth = 0) {
    if (!node) return depth - 1;
    return Math.max(treeDepth(node.left, depth + 1), treeDepth(node.right, depth + 1));
  }
  const maxDepth = Math.max(0, treeDepth(root));

  function annotationsFor(current, nextCall) {
    const annotations = {};
    visible.forEach((id) => {
      annotations[id] = {
        labels: [{ label: `VIEW d=${selectedDepth.get(id)}`, kind: "rsv-dfs-answer" }],
      };
    });
    if (current) {
      const frame = callStack[callStack.length - 1];
      const via = frame && frame.via !== "root" ? ` · ${frame.via.toUpperCase()}` : "";
      const labels = annotations[current.id] && annotations[current.id].labels
        ? [...annotations[current.id].labels]
        : [];
      labels.push({ label: `CURRENT${via}`, kind: "rsv-dfs-current" });
      annotations[current.id] = { labels };
    }
    if (nextCall && nextCall.node) {
      const labels = annotations[nextCall.node.id] && annotations[nextCall.node.id].labels
        ? [...annotations[nextCall.node.id].labels]
        : [];
      labels.push({ label: `NEXT ${nextCall.side.toUpperCase()}`, kind: "rsv-dfs-next" });
      annotations[nextCall.node.id] = { labels };
    }
    return annotations;
  }

  function makeDfsView(opts = {}) {
    const frame = callStack[callStack.length - 1] || null;
    const current = Object.prototype.hasOwnProperty.call(opts, "current")
      ? opts.current
      : frame && frame.node;
    return {
      phase: opts.phase || "initialize",
      current: current ? { id: current.id, val: current.val } : null,
      isNullCall: Boolean(frame && frame.node === null),
      depth: frame ? frame.depth : null,
      via: frame ? frame.via : null,
      stack: callStack.map((item) => ({
        node: item.node ? item.node.val : null,
        depth: item.depth,
        via: item.via,
      })),
      result: [...res],
      maxDepth,
      decision: Object.prototype.hasOwnProperty.call(opts, "decision") ? opts.decision : null,
      nextCall: opts.nextCall
        ? {
          node: opts.nextCall.node ? opts.nextCall.node.val : null,
          depth: opts.nextCall.depth,
          side: opts.nextCall.side,
        }
        : null,
      visitOrder: visitOrder.map((item) => ({ ...item })),
      selectedIds: [...visible],
      action: opts.action,
    };
  }

  function snap(opts) {
    const frame = callStack[callStack.length - 1] || null;
    const current = Object.prototype.hasOwnProperty.call(opts, "current")
      ? opts.current
      : frame && frame.node;
    const nextNode = opts.nextCall && opts.nextCall.node;
    const highlighted = new Set();
    if (current) highlighted.add(current.id);
    if (nextNode) highlighted.add(nextNode.id);
    const vars = [...(opts.vars || [])];
    if (!vars.some((item) => item.name === "node")) vars.push({ name: "node", value: current ? current.val : frame ? "None" : "not called" });
    if (!vars.some((item) => item.name === "depth")) vars.push({ name: "depth", value: frame ? frame.depth : "not initialized" });
    if (!vars.some((item) => item.name === "res")) vars.push({ name: "res", value: `[${res.join(",")}]` });
    steps.push(snapshot(root, {
      title: opts.title,
      hlSet: opts.hlSet || highlighted,
      wordSet: new Set(visible),
      annotations: annotationsFor(current, opts.nextCall),
      codeLines: opts.codeLines || [],
      codeBlock: 3,
      rightSideDfsView: makeDfsView({ ...opts, current }),
      vars,
      note: opts.note,
    }));
  }

  snap({
    title: { vi: "Bắt đầu rightSideView", en: "Enter rightSideView" },
    codeLines: [2], phase: "initialize", current: null,
    vars: [{ name: "root", value: root ? root.val : "None" }],
    action: { vi: "Vào hàm; DFS chưa được gọi và call stack còn rỗng.", en: "Enter the function; DFS has not been called and the call stack is empty." },
    note: { vi: "Cách 3 dùng DFS, luôn đi sang phải trước sang trái.", en: "Approach 3 uses DFS and always explores right before left." },
  });

  snap({
    title: { vi: "res = []", en: "res = []" },
    codeLines: [3], phase: "initialize", current: null,
    action: { vi: "Khởi tạo res rỗng; res[depth] sẽ là node đầu tiên DFS gặp ở depth đó.", en: "Initialize an empty res; res[depth] will be the first node DFS reaches at that depth." },
    note: { vi: "Mỗi depth chỉ được thêm đúng một lần.", en: "Each depth is appended exactly once." },
  });

  snap({
    title: { vi: "Định nghĩa hàm dfs(node, depth)", en: "Define dfs(node, depth)" },
    codeLines: [4], phase: "initialize", current: null,
    action: { vi: "Tạo hàm đệ quy nhận node hiện tại và depth của node.", en: "Define the recursive helper with the current node and its depth." },
    note: { vi: "Thân hàm chỉ chạy khi dfs được gọi.", en: "The helper body runs only when dfs is called." },
  });

  const rootCall = { node: root, depth: 0, side: "root" };
  snap({
    title: { vi: `Gọi dfs(${root ? root.val : "None"}, 0)`, en: `Call dfs(${root ? root.val : "None"}, 0)` },
    codeLines: [11], phase: "call-root", current: null, nextCall: rootCall,
    vars: [{ name: "root", value: root ? root.val : "None" }],
    action: { vi: "Bắt đầu từ root ở depth 0.", en: "Start from root at depth 0." },
    note: { vi: "Bước kế tiếp sẽ tạo frame đầu tiên trên call stack.", en: "The next step creates the first call-stack frame." },
  });

  function dfs(node, depth, via) {
    callStack.push({ node, depth, via });
    if (node) visitOrder.push({ id: node.id, val: node.val, depth, selected: false });

    snap({
      title: { vi: `Vào dfs(${node ? node.val : "None"}, ${depth})`, en: `Enter dfs(${node ? node.val : "None"}, ${depth})` },
      codeLines: [4], phase: "enter",
      action: node
        ? { vi: `Push frame node=${node.val}, depth=${depth} lên call stack.`, en: `Push node=${node.val}, depth=${depth} onto the call stack.` }
        : { vi: `Push frame node=None, depth=${depth} để xử lý base case.`, en: `Push node=None, depth=${depth} to handle the base case.` },
      note: { vi: "Frame ở cuối stack là lời gọi đang chạy.", en: "The last stack frame is the active call." },
    });

    const isNull = node === null;
    snap({
      title: { vi: `if not node → ${isNull}`, en: `if not node → ${isNull}` },
      codeLines: [5], phase: "check-null",
      vars: [{ name: "not node", value: isNull }],
      action: isNull
        ? { vi: "node là None nên điều kiện True; đi vào return.", en: "node is None, so the condition is true; proceed to return." }
        : { vi: `node=${node.val} tồn tại nên điều kiện False; tiếp tục kiểm tra depth.`, en: `node=${node.val} exists, so the condition is false; continue to the depth check.` },
      note: isNull
        ? { vi: "Đây là điểm dừng của một nhánh cây.", en: "This is the stopping point for a tree branch." }
        : { vi: "Không chạy dòng return của base case.", en: "Skip the base-case return line." },
    });

    if (isNull) {
      snap({
        title: { vi: "return khỏi dfs(None)", en: "Return from dfs(None)" },
        codeLines: [6], phase: "return-null",
        action: { vi: "Pop frame None và quay lại lời gọi cha; res không đổi.", en: "Pop the None frame and return to the caller; res is unchanged." },
        note: { vi: "Không có node nào được thêm vào kết quả.", en: "No node is added to the result." },
      });
      callStack.pop();
      return;
    }

    const isFirstAtDepth = depth === res.length;
    snap({
      title: { vi: `depth == len(res) → ${isFirstAtDepth}`, en: `depth == len(res) → ${isFirstAtDepth}` },
      codeLines: [7], phase: "check-depth", decision: isFirstAtDepth,
      vars: [{ name: "depth", value: depth }, { name: "len(res)", value: res.length }],
      action: isFirstAtDepth
        ? { vi: `depth=${depth} chưa có đại diện; ${node.val} là node đầu tiên gặp ở depth này.`, en: `Depth ${depth} has no representative; ${node.val} is the first node reached at this depth.` }
        : { vi: `depth=${depth} đã có res[${depth}]=${res[depth]}; không thêm ${node.val}.`, en: `Depth ${depth} already has res[${depth}]=${res[depth]}; do not add ${node.val}.` },
      note: isFirstAtDepth
        ? { vi: "Vì DFS đi phải trước, node đầu tiên của depth là node nhìn thấy từ bên phải.", en: "Because DFS goes right first, the first node at a depth is visible from the right." }
        : { vi: "Node ngoài cùng bên phải của depth này đã được lưu trước đó.", en: "The rightmost node at this depth was already stored." },
    });

    if (isFirstAtDepth) {
      res.push(node.val);
      visible.add(node.id);
      selectedDepth.set(node.id, depth);
      visitOrder[visitOrder.length - 1].selected = true;
      snap({
        title: { vi: `res.append(${node.val})`, en: `res.append(${node.val})` },
        codeLines: [8], phase: "save", decision: true,
        action: { vi: `Lưu ${node.val} cho depth ${depth}; res=[${res.join(",")}].`, en: `Save ${node.val} for depth ${depth}; res=[${res.join(",")}].` },
        note: { vi: `${node.val} được đánh dấu là node nhìn thấy bên phải.`, en: `${node.val} is marked as visible from the right.` },
      });
    }

    const rightCall = { node: node.right, depth: depth + 1, side: "right" };
    snap({
      title: { vi: `Gọi dfs(${node.right ? node.right.val : "None"}, ${depth + 1}) bên PHẢI`, en: `Call dfs(${node.right ? node.right.val : "None"}, ${depth + 1}) on the RIGHT` },
      codeLines: [9], phase: "call-right", nextCall: rightCall,
      action: node.right
        ? { vi: `Ưu tiên nhánh phải: từ ${node.val} đi tới ${node.right.val}.`, en: `Prioritize the right branch: move from ${node.val} to ${node.right.val}.` }
        : { vi: `${node.val} không có con phải; vẫn gọi dfs(None) để chạy base case.`, en: `${node.val} has no right child; still call dfs(None) to execute the base case.` },
      note: { vi: "Dòng gọi nhánh trái chỉ chạy sau khi toàn bộ nhánh phải return.", en: "The left-call line runs only after the entire right branch returns." },
    });
    dfs(node.right, depth + 1, "right");

    const leftCall = { node: node.left, depth: depth + 1, side: "left" };
    snap({
      title: { vi: `Nhánh phải đã xong; gọi dfs(${node.left ? node.left.val : "None"}, ${depth + 1}) bên TRÁI`, en: `Right branch complete; call dfs(${node.left ? node.left.val : "None"}, ${depth + 1}) on the LEFT` },
      codeLines: [10], phase: "call-left", nextCall: leftCall,
      action: node.left
        ? { vi: `Backtrack về ${node.val}, rồi mới đi sang con trái ${node.left.val}.`, en: `Backtrack to ${node.val}, then move to left child ${node.left.val}.` }
        : { vi: `Backtrack về ${node.val}; không có con trái nên gọi dfs(None).`, en: `Backtrack to ${node.val}; it has no left child, so call dfs(None).` },
      note: { vi: "Các depth đã có kết quả sẽ không bị ghi đè khi đi nhánh trái.", en: "Depths that already have a result are not overwritten while exploring left." },
    });
    dfs(node.left, depth + 1, "left");

    snap({
      title: { vi: `Hoàn tất dfs(${node.val}, ${depth})`, en: `Complete dfs(${node.val}, ${depth})` },
      codeLines: [10], phase: "return-node",
      action: { vi: `Cả nhánh phải và trái của ${node.val} đã xong; pop frame này để quay về caller.`, en: `Both branches of ${node.val} are complete; pop this frame and return to the caller.` },
      note: { vi: "Đây là bước quay lui của DFS.", en: "This is the DFS backtracking step." },
    });
    callStack.pop();
  }

  dfs(root, 0, "root");

  const finalStep = snapshot(root, {
    title: { vi: `Kết quả: [${res.join(",")}]`, en: `Result: [${res.join(",")}]` },
    wordSet: new Set(visible),
    annotations: annotationsFor(null, null),
    codeLines: [12], codeBlock: 3,
    rightSideDfsView: makeDfsView({
      phase: "done", current: null,
      action: { vi: `DFS hoàn tất; trả về [${res.join(",")}].`, en: `DFS is complete; return [${res.join(",")}].` },
    }),
    vars: [{ name: "res", value: `[${res.join(",")}]` }, { name: "answer", value: `[${res.join(",")}]` }],
    note: { vi: `Right side view từ trên xuống là [${res.join(",")}].`, en: `The top-to-bottom right side view is [${res.join(",")}].` },
  });
  finalStep.final = true;
  steps.push(finalStep);
  return { input, answer: `[${res.join(",")}]`, steps };
}

// ─── 236: Lowest Common Ancestor of a Binary Tree ───
function buildSteps236(input, params) {
  const root = parseTreeEssentialsInput(input, { minValue: -1000000000, maxValue: 1000000000, maxNodes: 31 });
  const pv = Number(params && params.p);
  const qv = Number(params && params.q);
  if (!Number.isInteger(pv) || !Number.isInteger(qv)) throw new Error("p and q must be integers");
  if (pv === qv) throw new Error("p and q must be different nodes");

  const steps = [];
  const nodesById = new Map();
  const nodesByValue = new Map();
  (function collect(node) {
    if (!node) return;
    if (nodesByValue.has(node.val)) throw new Error("Tree values must be unique for problem 236");
    nodesById.set(node.id, node);
    nodesByValue.set(node.val, node);
    collect(node.left);
    collect(node.right);
  })(root);
  if (!nodesByValue.has(pv) || !nodesByValue.has(qv)) throw new Error("Both p and q must exist in the tree");

  const pNode = nodesByValue.get(pv);
  const qNode = nodesByValue.get(qv);
  const callStack = [];
  const activePath = [];
  const visited = new Set();
  const foundTargets = new Set();
  const returned = new Map();
  const returnDetails = new Map();
  const processed = [];
  let lcaCandidate = null;

  const stages = [
    { vi: "DFS xuống cây", en: "Descend through the tree" },
    { vi: "Gặp p / q hoặc None", en: "Hit p / q or None" },
    { vi: "Nhận kết quả hai nhánh", en: "Receive both branch results" },
    { vi: "Chọn split hoặc bubble", en: "Choose split or bubble" },
  ];
  const stageFor = (phase) => {
    if (["intro", "enter", "call-left", "call-right"].includes(phase)) return 0;
    if (["return-null", "target-match"].includes(phase)) return 1;
    if (["left-return", "right-return"].includes(phase)) return 2;
    return 3;
  };
  const nodeRef = (node) => node ? { id: node.id, value: node.val } : null;
  const stackState = () => callStack.map((frame) => ({
    value: frame.node ? frame.node.val : "None",
    side: frame.side,
    stage: frame.stage,
    left: frame.leftReady ? (frame.left ? frame.left.val : "None") : "?",
    right: frame.rightReady ? (frame.right ? frame.right.val : "None") : "?",
  }));
  const pathState = () => activePath.map((node, index) => ({ id: node.id, value: node.val, current: index === activePath.length - 1 }));
  const pathTo = (target) => {
    const path = [];
    function find(node) {
      if (!node) return false;
      path.push(node.id);
      if (node === target) return true;
      if (find(node.left) || find(node.right)) return true;
      path.pop();
      return false;
    }
    find(root);
    return path;
  };
  const annotationsFor = (current) => {
    const annotations = {};
    for (const node of nodesById.values()) {
      const labels = [];
      if (node === pNode) labels.push({ label: `P = ${pv}`, kind: "lca236-p" });
      if (node === qNode) labels.push({ label: `Q = ${qv}`, kind: "lca236-q" });
      if (returned.has(node.id)) {
        const result = returned.get(node.id);
        if (result) labels.push({ label: `↩ ${result.val}`, kind: "lca236-returned" });
      }
      if (current === node) labels.push({ label: "CURRENT", kind: "lca236-current" });
      if (labels.length) annotations[node.id] = { labels };
    }
    return annotations;
  };

  const pushStep = ({
    phase, event, title, note, line, current = null,
    leftResult = undefined, rightResult = undefined,
    leftReady = false, rightReady = false, decision = "waiting",
    returnValue = undefined, final = false, routeP = [], routeQ = [],
  }) => {
    const activeIds = new Set(activePath.map((node) => node.id));
    const finalRouteIds = new Set([...routeP, ...routeQ]);
    const wordSet = final ? finalRouteIds : new Set([...activeIds, ...foundTargets]);
    const treeStep = snapshot(root, {
      title,
      hlSet: new Set(current ? [current.id] : []),
      wordSet,
      annotations: annotationsFor(current),
      codeLines: line ? [line] : [],
      vars: [
        { name: "node", value: current ? current.val : "None" },
        { name: "left", value: leftReady ? (leftResult ? leftResult.val : "None") : "—" },
        { name: "right", value: rightReady ? (rightResult ? rightResult.val : "None") : "—" },
        { name: "return", value: returnValue === undefined ? "—" : returnValue ? returnValue.val : "None" },
        { name: "LCA", value: lcaCandidate ? lcaCandidate.val : "—" },
      ],
      note,
    });
    treeStep.lca236View = {
      problemId: 236,
      stages,
      stage: stageFor(phase),
      phase,
      event,
      p: nodeRef(pNode),
      q: nodeRef(qNode),
      current: nodeRef(current),
      leftResult: leftReady ? nodeRef(leftResult) : undefined,
      rightResult: rightReady ? nodeRef(rightResult) : undefined,
      leftReady,
      rightReady,
      decision,
      returnValue: returnValue === undefined ? undefined : nodeRef(returnValue),
      lca: nodeRef(lcaCandidate),
      path: pathState(),
      stack: stackState(),
      visited: [...visited],
      foundTargets: [...foundTargets],
      processed: processed.map((item) => ({ ...item })),
      routeP: routeP.map((id) => nodesById.get(id).val),
      routeQ: routeQ.map((id) => nodesById.get(id).val),
    };
    treeStep.final = final;
    steps.push(treeStep);
  };

  pushStep({
    phase: "intro", event: "rule",
    title: { vi: `Tìm LCA của p=${pv} và q=${qv}`, en: `Find the LCA of p=${pv} and q=${qv}` },
    note: {
      vi: "Mỗi lời gọi trả None, p, q hoặc LCA đã tìm thấy. Split khi cả trái và phải đều trả node; nếu chỉ một bên có node thì bubble node đó lên.",
      en: "Each call returns None, p, q, or an LCA already found. Split when both sides return a node; when only one side does, bubble that node upward.",
    },
    line: 2,
  });

  function lca(node, side) {
    const frame = { node, side, stage: "enter", left: null, right: null, leftReady: false, rightReady: false };
    callStack.push(frame);
    if (!node) {
      pushStep({
        phase: "return-null", event: "return-null",
        title: { vi: `${side} là None → return None`, en: `${side} is None → return None` },
        note: { vi: "Nhánh rỗng không chứa p hoặc q.", en: "An empty branch contains neither p nor q." },
        line: 4, decision: "none", returnValue: null,
      });
      callStack.pop();
      return null;
    }

    activePath.push(node);
    visited.add(node.id);
    pushStep({
      phase: "enter", event: "enter",
      title: { vi: `Vào node ${node.val}`, en: `Enter node ${node.val}` },
      note: { vi: `Kiểm tra ${node.val} có phải p=${pv} hoặc q=${qv} không.`, en: `Check whether ${node.val} is p=${pv} or q=${qv}.` },
      line: 3, current: node,
    });

    if (node === pNode || node === qNode) {
      foundTargets.add(node.id);
      returned.set(node.id, node);
      const targetDecision = node === pNode ? "target-p" : "target-q";
      returnDetails.set(node.id, { left: null, right: null, leftReady: false, rightReady: false, decision: targetDecision });
      processed.push({ id: node.id, value: node.val, left: "skipped", right: "skipped", decision: node === pNode ? "return p" : "return q", returned: node.val });
      frame.stage = "target-match";
      pushStep({
        phase: "target-match", event: "target-match",
        title: node === pNode ? { vi: `Gặp p=${pv} → return p`, en: `Found p=${pv} → return p` } : { vi: `Gặp q=${qv} → return q`, en: `Found q=${qv} → return q` },
        note: {
          vi: "p hoặc q được phép là tổ tiên của node còn lại. Vì đề đảm bảo cả hai tồn tại, có thể trả target ngay mà không cần đi sâu hơn.",
          en: "Either target may be an ancestor of the other. Because both are guaranteed to exist, return the target immediately without descending farther.",
        },
        line: 6, current: node, decision: targetDecision, returnValue: node,
      });
      activePath.pop();
      callStack.pop();
      return node;
    }

    frame.stage = "call-left";
    pushStep({
      phase: "call-left", event: "call-left",
      title: { vi: `DFS nhánh trái của ${node.val}`, en: `DFS the left branch of ${node.val}` },
      note: { vi: "Tìm xem nhánh trái trả p, q, một LCA, hay None.", en: "Find whether the left branch returns p, q, an LCA, or None." },
      line: 7, current: node,
    });
    const left = lca(node.left, "left");
    frame.left = left;
    frame.leftReady = true;
    frame.stage = "left-return";
    pushStep({
      phase: "left-return", event: "left-return",
      title: { vi: `Trái của ${node.val} trả ${left ? left.val : "None"}`, en: `${node.val}'s left returns ${left ? left.val : "None"}` },
      note: left
        ? { vi: `Nhánh trái đã tìm thấy tín hiệu ${left.val}; giữ nó trong biến left.`, en: `The left branch found signal ${left.val}; keep it in left.` }
        : { vi: "Nhánh trái không chứa target nào.", en: "The left branch contains no target." },
      line: 7, current: node, leftResult: left, leftReady: true,
    });

    frame.stage = "call-right";
    pushStep({
      phase: "call-right", event: "call-right",
      title: { vi: `DFS nhánh phải của ${node.val}`, en: `DFS the right branch of ${node.val}` },
      note: { vi: "Tiếp tục lấy kết quả từ nhánh phải.", en: "Continue by obtaining the right branch result." },
      line: 8, current: node, leftResult: left, leftReady: true,
    });
    const right = lca(node.right, "right");
    frame.right = right;
    frame.rightReady = true;
    frame.stage = "right-return";
    pushStep({
      phase: "right-return", event: "right-return",
      title: { vi: `Phải của ${node.val} trả ${right ? right.val : "None"}`, en: `${node.val}'s right returns ${right ? right.val : "None"}` },
      note: right
        ? { vi: `Nhánh phải đã tìm thấy tín hiệu ${right.val}; giờ có thể quyết định tại ${node.val}.`, en: `The right branch found signal ${right.val}; now decide at ${node.val}.` }
        : { vi: `Nhánh phải trả None; giờ có thể quyết định tại ${node.val}.`, en: `The right branch returned None; now decide at ${node.val}.` },
      line: 8, current: node, leftResult: left, rightResult: right, leftReady: true, rightReady: true,
    });

    let result = null;
    let decision = "none";
    let title;
    let note;
    let line;
    if (left && right) {
      result = node;
      decision = "split";
      lcaCandidate = node;
      title = { vi: `${left.val} | ${node.val} | ${right.val} → SPLIT tại ${node.val}`, en: `${left.val} | ${node.val} | ${right.val} → SPLIT at ${node.val}` };
      note = { vi: `Hai nhánh đều trả node, nên ${node.val} là node thấp nhất gom được cả p và q.`, en: `Both branches return a node, so ${node.val} is the lowest node that combines p and q.` };
      line = 10;
    } else if (left) {
      result = left;
      decision = "bubble-left";
      title = { vi: `Chỉ trái có ${left.val} → bubble ${left.val}`, en: `Only left has ${left.val} → bubble ${left.val}` };
      note = { vi: `Không có split tại ${node.val}; chuyển nguyên kết quả trái lên cha.`, en: `There is no split at ${node.val}; pass the left result unchanged to its parent.` };
      line = 11;
    } else if (right) {
      result = right;
      decision = "bubble-right";
      title = { vi: `Chỉ phải có ${right.val} → bubble ${right.val}`, en: `Only right has ${right.val} → bubble ${right.val}` };
      note = { vi: `Không có split tại ${node.val}; chuyển nguyên kết quả phải lên cha.`, en: `There is no split at ${node.val}; pass the right result unchanged to its parent.` };
      line = 11;
    } else {
      title = { vi: "Hai nhánh đều None → return None", en: "Both branches are None → return None" };
      note = { vi: `Cây con tại ${node.val} không chứa p hoặc q.`, en: `The subtree at ${node.val} contains neither p nor q.` };
      line = 11;
    }
    returned.set(node.id, result);
    returnDetails.set(node.id, { left, right, leftReady: true, rightReady: true, decision });
    processed.push({ id: node.id, value: node.val, left: left ? left.val : "None", right: right ? right.val : "None", decision, returned: result ? result.val : "None" });
    frame.stage = decision;
    pushStep({
      phase: "decide", event: decision,
      title, note, line, current: node,
      leftResult: left, rightResult: right, leftReady: true, rightReady: true,
      decision, returnValue: result,
    });
    activePath.pop();
    callStack.pop();
    return result;
  }

  const answerNode = lca(root, "root");
  lcaCandidate = answerNode;
  const pPath = pathTo(pNode);
  const qPath = pathTo(qNode);
  const pStart = pPath.indexOf(answerNode.id);
  const qStart = qPath.indexOf(answerNode.id);
  const routeP = pPath.slice(pStart);
  const routeQ = qPath.slice(qStart);
  const finalDetails = returnDetails.get(answerNode.id);
  pushStep({
    phase: "done", event: "done",
    title: { vi: `LCA(${pv}, ${qv}) = ${answerNode.val}`, en: `LCA(${pv}, ${qv}) = ${answerNode.val}` },
    note: {
      vi: `${answerNode.val} là node thấp nhất có cả p=${pv} và q=${qv} trong cây con của nó; một target được phép là hậu duệ của chính nó.`,
      en: `${answerNode.val} is the lowest node whose subtree contains both p=${pv} and q=${qv}; a target is allowed to be its own descendant.`,
    },
    line: 11, current: answerNode,
    leftResult: finalDetails.left, rightResult: finalDetails.right,
    leftReady: finalDetails.leftReady, rightReady: finalDetails.rightReady,
    decision: finalDetails.decision, returnValue: answerNode, final: true, routeP, routeQ,
  });
  return { input, answer: answerNode.val, steps };
}

// ─── 1644: LCA of a Binary Tree II (p or q may be absent), fully line-by-line ───
function buildSteps1644(input, params) {
  const root = parseTree(input);
  const pv = Number(params.p);
  const qv = Number(params.q);
  const steps = [];

  let ans = null;
  let count = 0;

  function snap(opts) {
    const vars = [...(opts.vars || [])];
    vars.push({ name: "self.ans", value: ans === null ? "None" : ans.val });
    vars.push({ name: "self.count", value: count });
    steps.push(snapshot(root, Object.assign({}, opts, { vars })));
  }

  // Lines 3-4: self.ans = None; self.count = 0
  snap({
    title: { vi: "self.ans = None, self.count = 0", en: "self.ans = None, self.count = 0" },
    codeLines: [3, 4],
    vars: [{ name: "p", value: pv }, { name: "q", value: qv }],
    note: {
      vi: `Tìm LCA của p=${pv} và q=${qv}, nhưng KHÔNG chắc cả hai có tồn tại trong cây. self.count sẽ đếm số lần gặp p hoặc q trong lúc duyệt toàn bộ cây.`,
      en: `Find the LCA of p=${pv} and q=${qv}, but they might NOT both exist in the tree. self.count will tally how many times p or q is seen during a full traversal.`,
    },
  });

  function dfs(node, depth) {
    // Line 6: if not node: return False
    const isNull = !node;
    snap({
      title: { vi: `dfs(${isNull ? "None" : node.val}): if not node → ${isNull}`, en: `dfs(${isNull ? "None" : node.val}): if not node → ${isNull}` },
      hlSet: isNull ? undefined : new Set([node.id]),
      codeLines: [6],
      vars: [{ name: "node", value: isNull ? "None" : node.val }, { name: "depth", value: depth }],
      note: isNull
        ? { vi: "Đây là con của 1 lá (None) → return False ngay, không đi sâu hơn.", en: "This is a leaf's child (None) → return False immediately, no deeper recursion." }
        : { vi: `node = ${node.val} → tiếp tục đệ quy con trái rồi con phải.`, en: `node = ${node.val} → proceed to recurse left then right.` },
    });
    if (isNull) return false;

    // Line 7: l = dfs(node.left)
    snap({
      title: { vi: `dfs(${node.val}): l = dfs(node.left)`, en: `dfs(${node.val}): l = dfs(node.left)` },
      hlSet: new Set([node.id]),
      codeLines: [7],
      vars: [{ name: "node", value: node.val }, { name: "node.left", value: node.left ? node.left.val : "None" }],
      note: {
        vi: `Gọi đệ quy vào con trái của ${node.val} (${node.left ? node.left.val : "None"}) trước.`,
        en: `Recurse into ${node.val}'s left child (${node.left ? node.left.val : "None"}) first.`,
      },
    });
    const l = dfs(node.left, depth + 1);
    snap({
      title: { vi: `dfs(${node.val}): l = ${l}`, en: `dfs(${node.val}): l = ${l}` },
      hlSet: new Set([node.id]),
      codeLines: [7],
      vars: [{ name: "node", value: node.val }, { name: "l (result)", value: l }],
      note: {
        vi: `Đệ quy con trái của ${node.val} trả về l = ${l}.`,
        en: `The left recursion for ${node.val} returned l = ${l}.`,
      },
    });

    // Line 8: r = dfs(node.right)
    snap({
      title: { vi: `dfs(${node.val}): r = dfs(node.right)`, en: `dfs(${node.val}): r = dfs(node.right)` },
      hlSet: new Set([node.id]),
      codeLines: [8],
      vars: [{ name: "node", value: node.val }, { name: "node.right", value: node.right ? node.right.val : "None" }],
      note: {
        vi: `Gọi đệ quy vào con phải của ${node.val} (${node.right ? node.right.val : "None"}).`,
        en: `Recurse into ${node.val}'s right child (${node.right ? node.right.val : "None"}).`,
      },
    });
    const r = dfs(node.right, depth + 1);
    snap({
      title: { vi: `dfs(${node.val}): r = ${r}`, en: `dfs(${node.val}): r = ${r}` },
      hlSet: new Set([node.id]),
      codeLines: [8],
      vars: [{ name: "node", value: node.val }, { name: "r (result)", value: r }],
      note: {
        vi: `Đệ quy con phải của ${node.val} trả về r = ${r}.`,
        en: `The right recursion for ${node.val} returned r = ${r}.`,
      },
    });

    // Line 9: mid = node == p or node == q
    const mid = node.val === pv || node.val === qv;
    snap({
      title: { vi: `dfs(${node.val}): mid = (node==p or node==q) → ${mid}`, en: `dfs(${node.val}): mid = (node==p or node==q) → ${mid}` },
      hlSet: new Set([node.id]),
      codeLines: [9],
      vars: [{ name: "node.val", value: node.val }, { name: "mid", value: mid }],
      note: mid
        ? { vi: `node.val=${node.val} khớp với p hoặc q → mid=True.`, en: `node.val=${node.val} matches p or q → mid=True.` }
        : { vi: `node.val=${node.val} không khớp p hay q → mid=False.`, en: `node.val=${node.val} matches neither p nor q → mid=False.` },
    });

    // Line 10: if mid + l + r >= 2 and not self.ans
    const cnt = Number(mid) + Number(l) + Number(r);
    const willSetAns = cnt >= 2 && ans === null;
    snap({
      title: { vi: `dfs(${node.val}): mid+l+r=${cnt} >= 2 and not self.ans → ${willSetAns}`, en: `dfs(${node.val}): mid+l+r=${cnt} >= 2 and not self.ans → ${willSetAns}` },
      hlSet: new Set([node.id]),
      codeLines: [10],
      vars: [{ name: "mid+l+r", value: `${Number(mid)}+${Number(l)}+${Number(r)} = ${cnt}` }],
      note: willSetAns
        ? { vi: `${cnt} ≥ 2 và self.ans chưa gán → node ${node.val} là ứng viên LCA.`, en: `${cnt} ≥ 2 and self.ans is not set yet → node ${node.val} becomes the LCA candidate.` }
        : { vi: `Điều kiện không đủ (cnt=${cnt}, self.ans=${ans === null ? "None" : ans.val}) → không cập nhật self.ans.`, en: `Condition not met (cnt=${cnt}, self.ans=${ans === null ? "None" : ans.val}) → self.ans unchanged.` },
    });

    if (willSetAns) {
      // Line 11: self.ans = node
      ans = node;
      snap({
        title: { vi: `dfs(${node.val}): self.ans = ${node.val}`, en: `dfs(${node.val}): self.ans = ${node.val}` },
        hlSet: new Set([node.id]),
        codeLines: [11],
        vars: [{ name: "node", value: node.val }],
        note: {
          vi: `Gán self.ans = ${node.val}. Đây là ứng viên LCA — vẫn cần duyệt hết cây để xác nhận p và q đều tồn tại.`,
          en: `Set self.ans = ${node.val}. This is the LCA candidate — still need to finish the traversal to confirm both p and q exist.`,
        },
      });
    }

    // Line 12: if mid: self.count += 1
    snap({
      title: { vi: `dfs(${node.val}): if mid → ${mid}`, en: `dfs(${node.val}): if mid → ${mid}` },
      hlSet: new Set([node.id]),
      codeLines: [12],
      vars: [{ name: "mid", value: mid }],
      note: mid
        ? { vi: `mid=True → sẽ tăng self.count.`, en: `mid=True → self.count will increase.` }
        : { vi: `mid=False → không tăng self.count.`, en: `mid=False → self.count stays the same.` },
    });
    if (mid) {
      count++;
      snap({
        title: { vi: `dfs(${node.val}): self.count += 1 → ${count}`, en: `dfs(${node.val}): self.count += 1 → ${count}` },
        hlSet: new Set([node.id]),
        codeLines: [12],
        vars: [{ name: "self.count", value: count }],
        note: {
          vi: `self.count = ${count} (đã gặp ${count}/2 trong p, q).`,
          en: `self.count = ${count} (found ${count}/2 of p, q so far).`,
        },
      });
    }

    // Line 13: return l or r or mid
    const ret = l || r || mid;
    snap({
      title: { vi: `dfs(${node.val}): return l or r or mid → ${ret}`, en: `dfs(${node.val}): return l or r or mid → ${ret}` },
      hlSet: new Set([node.id]),
      codeLines: [13],
      vars: [{ name: "l", value: l }, { name: "r", value: r }, { name: "mid", value: mid }, { name: "return", value: ret }],
      note: {
        vi: `Trả về ${ret} lên lời gọi cha — báo rằng nhánh dưới ${node.val} có chứa p hoặc q.`,
        en: `Return ${ret} to the caller — reporting whether the subtree under ${node.val} contains p or q.`,
      },
    });
    return ret;
  }

  // Line 14: dfs(root)
  snap({
    title: { vi: "dfs(root)", en: "dfs(root)" },
    hlSet: root ? new Set([root.id]) : undefined,
    codeLines: [14],
    vars: [{ name: "root", value: root ? root.val : "None" }],
    note: {
      vi: "Bắt đầu đệ quy từ root.",
      en: "Start the recursion from root.",
    },
  });
  dfs(root, 0);

  // Line 15: return self.ans if self.count == 2 else None
  const valid = count === 2 && ans !== null;
  const fs = snapshot(root, {
    title: {
      vi: `return self.ans if self.count==2 else None → ${valid ? `LCA=${ans.val}` : "None"}`,
      en: `return self.ans if self.count==2 else None → ${valid ? `LCA=${ans.val}` : "None"}`,
    },
    wordSet: valid ? new Set([ans.id]) : undefined,
    codeLines: [15],
    vars: [
      { name: "self.count", value: count },
      { name: "self.ans", value: ans === null ? "None" : ans.val },
      { name: "answer", value: valid ? ans.val : "None" },
    ],
    note: valid
      ? { vi: `self.count == 2 → cả p và q đều tồn tại → trả về self.ans = ${ans.val}.`, en: `self.count == 2 → both p and q exist → return self.ans = ${ans.val}.` }
      : { vi: `self.count = ${count} ≠ 2 → thiếu p hoặc q trong cây → trả về None.`, en: `self.count = ${count} ≠ 2 → p or q is missing from the tree → return None.` },
  });
  fs.final = true;
  steps.push(fs);

  return { input, answer: valid ? ans.val : "null", steps };
}

// ─── 1644 Approach 2: post-order traversal with self.findP / self.findQ flags, fully line-by-line ───
function buildSteps1644v2(input, params) {
  const root = parseTree(input);
  const pv = Number(params.p);
  const qv = Number(params.q);
  const steps = [];

  let findP = false;
  let findQ = false;

  function nv(node) { return node ? node.val : "None"; }

  const pNode = findNode(root, pv);
  const qNode = findNode(root, qv);

  // Always label the p/q nodes on the tree so the viewer can see WHERE they
  // are without reading the note text; the label turns green (✓) once that
  // node's self.findP / self.findQ flag has actually been set to True.
  function baseAnnotations() {
    const ann = {};
    if (pNode) ann[pNode.id] = findP ? "p ✓" : "p";
    if (qNode) ann[qNode.id] = findQ ? "q ✓" : "q";
    return ann;
  }

  function snap(opts) {
    const vars = [...(opts.vars || [])];
    vars.push({ name: "self.findP", value: findP });
    vars.push({ name: "self.findQ", value: findQ });
    const annotations = Object.assign({}, baseAnnotations(), opts.annotations || {});
    // Give confirmed p/q nodes a green ring (isWord) in addition to the "p ✓"/"q ✓"
    // text annotation, so it's visually obvious the moment each one is found.
    const confirmedWordSet = new Set(opts.wordSet || []);
    if (findP && pNode) confirmedWordSet.add(pNode.id);
    if (findQ && qNode) confirmedWordSet.add(qNode.id);
    steps.push(snapshot(root, Object.assign({}, opts, { vars, codeBlock: 2, annotations, wordSet: confirmedWordSet })));
  }

  // Lines 3-4: self.findP = False; self.findQ = False
  snap({
    title: { vi: "self.findP = False, self.findQ = False", en: "self.findP = False, self.findQ = False" },
    codeLines: [3, 4],
    vars: [{ name: "p", value: pv }, { name: "q", value: qv }],
    note: {
      vi: `Tìm LCA của p=${pv} và q=${qv} bằng duyệt post-order. self.findP/self.findQ sẽ đánh dấu khi thực sự gặp p, q trong cây.`,
      en: `Find the LCA of p=${pv} and q=${qv} via a post-order traversal. self.findP/self.findQ will flag when p, q are actually seen in the tree.`,
    },
  });

  function postOrder(node, depth) {
    // Line 6: if not node:
    const isNull = !node;
    snap({
      title: { vi: `post_order(${isNull ? "None" : node.val}): if not node → ${isNull}`, en: `post_order(${isNull ? "None" : node.val}): if not node → ${isNull}` },
      hlSet: isNull ? undefined : new Set([node.id]),
      codeLines: [6],
      vars: [{ name: "node", value: isNull ? "None" : node.val }, { name: "depth", value: depth }],
      note: isNull
        ? { vi: "Đây là con của 1 lá (None) → sẽ return None ngay.", en: "This is a leaf's child (None) → will return None immediately." }
        : { vi: `node = ${node.val} → tiếp tục đệ quy con trái rồi con phải.`, en: `node = ${node.val} → proceed to recurse left then right.` },
    });

    if (isNull) {
      // Line 7: return node   (node is None here)
      snap({
        title: { vi: "return node → None", en: "return node → None" },
        codeLines: [7],
        note: {
          vi: "node = None → return None.",
          en: "node = None → return None.",
        },
      });
      return null;
    }

    // Line 8: left = post_order(node.left)
    snap({
      title: { vi: `post_order(${node.val}): left = post_order(node.left)`, en: `post_order(${node.val}): left = post_order(node.left)` },
      hlSet: new Set([node.id]),
      codeLines: [8],
      vars: [{ name: "node", value: node.val }, { name: "node.left", value: nv(node.left) }],
      note: {
        vi: `Gọi đệ quy vào con trái của ${node.val} (${nv(node.left)}) trước.`,
        en: `Recurse into ${node.val}'s left child (${nv(node.left)}) first.`,
      },
    });
    const left = postOrder(node.left, depth + 1);
    snap({
      title: { vi: `post_order(${node.val}): left = ${nv(left)}`, en: `post_order(${node.val}): left = ${nv(left)}` },
      hlSet: new Set([node.id]),
      codeLines: [8],
      vars: [{ name: "node", value: node.val }, { name: "left (result)", value: nv(left) }],
      note: {
        vi: `Đệ quy con trái của ${node.val} trả về left = ${nv(left)}.`,
        en: `The left recursion for ${node.val} returned left = ${nv(left)}.`,
      },
    });

    // Line 9: right = post_order(node.right)
    snap({
      title: { vi: `post_order(${node.val}): right = post_order(node.right)`, en: `post_order(${node.val}): right = post_order(node.right)` },
      hlSet: new Set([node.id]),
      codeLines: [9],
      vars: [{ name: "node", value: node.val }, { name: "node.right", value: nv(node.right) }],
      note: {
        vi: `Gọi đệ quy vào con phải của ${node.val} (${nv(node.right)}).`,
        en: `Recurse into ${node.val}'s right child (${nv(node.right)}).`,
      },
    });
    const right = postOrder(node.right, depth + 1);
    snap({
      title: { vi: `post_order(${node.val}): right = ${nv(right)}`, en: `post_order(${node.val}): right = ${nv(right)}` },
      hlSet: new Set([node.id]),
      codeLines: [9],
      vars: [{ name: "node", value: node.val }, { name: "right (result)", value: nv(right) }],
      note: {
        vi: `Đệ quy con phải của ${node.val} trả về right = ${nv(right)}.`,
        en: `The right recursion for ${node.val} returned right = ${nv(right)}.`,
      },
    });

    // Line 10: if node == p:
    const isP = node.val === pv;
    snap({
      title: { vi: `post_order(${node.val}): if node == p → ${isP}`, en: `post_order(${node.val}): if node == p → ${isP}` },
      hlSet: new Set([node.id]),
      codeLines: [10],
      vars: [{ name: "node.val", value: node.val }, { name: "p", value: pv }],
      note: isP
        ? { vi: `node.val=${node.val} == p=${pv} → đây chính là p.`, en: `node.val=${node.val} == p=${pv} → this is p.` }
        : { vi: `node.val=${node.val} ≠ p=${pv} → chưa phải p.`, en: `node.val=${node.val} ≠ p=${pv} → not p.` },
    });

    if (isP) {
      // Line 11: self.findP = True
      findP = true;
      snap({
        title: { vi: `post_order(${node.val}): self.findP = True`, en: `post_order(${node.val}): self.findP = True` },
        hlSet: new Set([node.id]),
        codeLines: [11],
        note: {
          vi: `Đánh dấu đã tìm thấy p=${pv} trong cây.`,
          en: `Mark that p=${pv} was found in the tree.`,
        },
      });
      // Line 12: return node
      snap({
        title: { vi: `post_order(${node.val}): return node → ${node.val}`, en: `post_order(${node.val}): return node → ${node.val}` },
        hlSet: new Set([node.id]),
        codeLines: [12],
        note: {
          vi: `Trả về node ${node.val} (chính là p) lên lời gọi cha.`,
          en: `Return node ${node.val} (which is p) to the caller.`,
        },
      });
      return node;
    }

    // Line 13: if node == q:
    const isQ = node.val === qv;
    snap({
      title: { vi: `post_order(${node.val}): if node == q → ${isQ}`, en: `post_order(${node.val}): if node == q → ${isQ}` },
      hlSet: new Set([node.id]),
      codeLines: [13],
      vars: [{ name: "node.val", value: node.val }, { name: "q", value: qv }],
      note: isQ
        ? { vi: `node.val=${node.val} == q=${qv} → đây chính là q.`, en: `node.val=${node.val} == q=${qv} → this is q.` }
        : { vi: `node.val=${node.val} ≠ q=${qv} → chưa phải q.`, en: `node.val=${node.val} ≠ q=${qv} → not q.` },
    });

    if (isQ) {
      // Line 14: self.findQ = True
      findQ = true;
      snap({
        title: { vi: `post_order(${node.val}): self.findQ = True`, en: `post_order(${node.val}): self.findQ = True` },
        hlSet: new Set([node.id]),
        codeLines: [14],
        note: {
          vi: `Đánh dấu đã tìm thấy q=${qv} trong cây.`,
          en: `Mark that q=${qv} was found in the tree.`,
        },
      });
      // Line 15: return node
      snap({
        title: { vi: `post_order(${node.val}): return node → ${node.val}`, en: `post_order(${node.val}): return node → ${node.val}` },
        hlSet: new Set([node.id]),
        codeLines: [15],
        note: {
          vi: `Trả về node ${node.val} (chính là q) lên lời gọi cha.`,
          en: `Return node ${node.val} (which is q) to the caller.`,
        },
      });
      return node;
    }

    // Line 16: if not left:
    const noLeft = !left;
    snap({
      title: { vi: `post_order(${node.val}): if not left → ${noLeft}`, en: `post_order(${node.val}): if not left → ${noLeft}` },
      hlSet: new Set([node.id]),
      codeLines: [16],
      vars: [{ name: "left", value: nv(left) }],
      note: noLeft
        ? { vi: "left = None → nhánh trái không chứa p, q → sẽ trả về right.", en: "left = None → left subtree has neither p nor q → will return right." }
        : { vi: `left = ${nv(left)} → nhánh trái có chứa ứng viên, kiểm tiếp right.`, en: `left = ${nv(left)} → left subtree has a candidate, check right next.` },
    });

    if (noLeft) {
      // Line 17: return right
      snap({
        title: { vi: `post_order(${node.val}): return right → ${nv(right)}`, en: `post_order(${node.val}): return right → ${nv(right)}` },
        hlSet: new Set([node.id]),
        codeLines: [17],
        note: {
          vi: `Trả về right = ${nv(right)} lên lời gọi cha (bỏ qua nhánh trái vì trống).`,
          en: `Return right = ${nv(right)} to the caller (left branch is empty, so it's ignored).`,
        },
      });
      return right;
    }

    // Line 18: elif not right:
    const noRight = !right;
    snap({
      title: { vi: `post_order(${node.val}): elif not right → ${noRight}`, en: `post_order(${node.val}): elif not right → ${noRight}` },
      hlSet: new Set([node.id]),
      codeLines: [18],
      vars: [{ name: "right", value: nv(right) }],
      note: noRight
        ? { vi: "right = None → nhánh phải không chứa p, q → sẽ trả về left.", en: "right = None → right subtree has neither p nor q → will return left." }
        : { vi: `right = ${nv(right)} → cả 2 nhánh đều có ứng viên → node ${node.val} chính là LCA.`, en: `right = ${nv(right)} → both branches have a candidate → node ${node.val} is the LCA.` },
    });

    if (noRight) {
      // Line 19: return left
      snap({
        title: { vi: `post_order(${node.val}): return left → ${nv(left)}`, en: `post_order(${node.val}): return left → ${nv(left)}` },
        hlSet: new Set([node.id]),
        codeLines: [19],
        note: {
          vi: `Trả về left = ${nv(left)} lên lời gọi cha (bỏ qua nhánh phải vì trống).`,
          en: `Return left = ${nv(left)} to the caller (right branch is empty, so it's ignored).`,
        },
      });
      return left;
    }

    // Lines 20-21: else: return node
    snap({
      title: { vi: `post_order(${node.val}): else → return node → ${node.val}`, en: `post_order(${node.val}): else → return node → ${node.val}` },
      hlSet: new Set([node.id]),
      codeLines: [20, 21],
      note: {
        vi: `Cả left và right đều không rỗng → node ${node.val} là tổ tiên chung thấp nhất (LCA) của 2 ứng viên.`,
        en: `Both left and right are non-empty → node ${node.val} is the lowest common ancestor of the two candidates.`,
      },
    });
    return node;
  }

  // Line 22: res = post_order(root)
  snap({
    title: { vi: "res = post_order(root)", en: "res = post_order(root)" },
    hlSet: root ? new Set([root.id]) : undefined,
    codeLines: [22],
    vars: [{ name: "root", value: nv(root) }],
    note: {
      vi: "Bắt đầu đệ quy post-order từ root.",
      en: "Start the post-order recursion from root.",
    },
  });
  const res = postOrder(root, 0);
  snap({
    title: { vi: `res = post_order(root) → ${nv(res)}`, en: `res = post_order(root) → ${nv(res)}` },
    hlSet: res ? new Set([res.id]) : undefined,
    codeLines: [22],
    vars: [{ name: "res", value: nv(res) }],
    note: {
      vi: `post_order(root) trả về res = ${nv(res)}.`,
      en: `post_order(root) returned res = ${nv(res)}.`,
    },
  });

  // Line 23: if self.findP and self.findQ:
  const valid = findP && findQ;
  snap({
    title: { vi: `if self.findP and self.findQ → ${valid}`, en: `if self.findP and self.findQ → ${valid}` },
    codeLines: [23],
    vars: [{ name: "res", value: nv(res) }],
    note: valid
      ? { vi: "Cả p và q đều tồn tại trong cây → sẽ trả về res.", en: "Both p and q exist in the tree → will return res." }
      : { vi: "Thiếu p hoặc q trong cây → sẽ trả về None.", en: "p or q is missing from the tree → will return None." },
  });

  const finalWordSet = new Set();
  if (findP && pNode) finalWordSet.add(pNode.id);
  if (findQ && qNode) finalWordSet.add(qNode.id);

  let fs;
  if (valid) {
    // Line 24: return res
    if (res) finalWordSet.add(res.id);
    fs = snapshot(root, {
      title: { vi: `return res → ${nv(res)}`, en: `return res → ${nv(res)}` },
      wordSet: finalWordSet,
      annotations: baseAnnotations(),
      codeLines: [24],
      codeBlock: 2,
      vars: [
        { name: "self.findP", value: findP },
        { name: "self.findQ", value: findQ },
        { name: "answer", value: nv(res) },
      ],
      note: { vi: `self.findP và self.findQ đều True → trả về res = ${nv(res)}.`, en: `self.findP and self.findQ are both True → return res = ${nv(res)}.` },
    });
  } else {
    // Lines 25-26: else: return None
    fs = snapshot(root, {
      title: { vi: "else: return None", en: "else: return None" },
      wordSet: finalWordSet,
      annotations: baseAnnotations(),
      codeLines: [25, 26],
      codeBlock: 2,
      vars: [
        { name: "self.findP", value: findP },
        { name: "self.findQ", value: findQ },
        { name: "answer", value: "None" },
      ],
      note: { vi: "Thiếu p hoặc q → trả về None.", en: "p or q is missing → return None." },
    });
  }
  fs.final = true;
  steps.push(fs);

  return { input, answer: valid ? nv(res) : "null", steps };
}

// ─── 1650: LCA of a Binary Tree III (parent pointers) ───
function buildSteps1650(input, params) {
  const root = parseTree(input); const parent = buildParents(root); const pv = Number(params.p); const qv = Number(params.q); const steps = [];
  const p = findNode(root, pv), q = findNode(root, qv);
  steps.push(snapshot(root, {
    title: { vi: `LCA III của ${pv} và ${qv}`, en: `LCA III of ${pv} and ${qv}` },
    codeLines: [2, 3], vars: [{ name: "p", value: pv }, { name: "q", value: qv }],
    note: { vi: `Mỗi nút có con trỏ CHA. Thu tất cả tổ tiên của p (đi lên tới gốc), rồi đi lên từ q, gặp tổ tiên chung đầu tiên → LCA.`, en: `Each node has a PARENT pointer. Collect all ancestors of p (walk up to root), then walk up from q; the first shared ancestor → LCA.` },
  }));
  const anc = new Set(); let cur = p;
  while (cur) {
    anc.add(cur.id);
    steps.push(snapshot(root, { title: { vi: `Tổ tiên của p: ${cur.val}`, en: `Ancestor of p: ${cur.val}` }, hlSet: new Set([cur.id]), wordSet: new Set(anc), codeLines: [4, 5], vars: [{ name: "node", value: cur.val }, { name: "ancestors(p)", value: `{${[...anc].map((id) => findNodeById(root, id)).join(",")}}` }], note: { vi: `Thêm ${cur.val} vào tập tổ tiên của p, đi lên cha.`, en: `Add ${cur.val} to p's ancestor set, move up to parent.` } }));
    cur = parent.get(cur.id);
  }
  cur = q; let lca = null;
  while (cur) {
    if (anc.has(cur.id)) {
      lca = cur;
      steps.push(snapshot(root, { title: { vi: `✓ ${cur.val} là tổ tiên chung`, en: `✓ ${cur.val} is common ancestor` }, hlSet: new Set([cur.id]), wordSet: new Set([cur.id]), codeLines: [6, 7], vars: [{ name: "node", value: cur.val }, { name: "LCA", value: cur.val }], note: { vi: `${cur.val} có trong tổ tiên của p → đây là LCA.`, en: `${cur.val} is in p's ancestors → this is the LCA.` } }));
      break;
    }
    steps.push(snapshot(root, { title: { vi: `${cur.val} chưa phải`, en: `${cur.val} not yet` }, hlSet: new Set([cur.id]), codeLines: [6], vars: [{ name: "node", value: cur.val }], note: { vi: `${cur.val} không thuộc tổ tiên của p → đi lên cha của q.`, en: `${cur.val} not in p's ancestors → go up from q.` } }));
    cur = parent.get(cur.id);
  }
  const fs = snapshot(root, { title: { vi: `LCA = ${lca ? lca.val : "null"}`, en: `LCA = ${lca ? lca.val : "null"}` }, wordSet: lca ? new Set([lca.id]) : undefined, vars: [{ name: "answer", value: lca ? lca.val : "null" }], note: { vi: `Tổ tiên chung thấp nhất = ${lca ? lca.val : "null"}.`, en: `Lowest common ancestor = ${lca ? lca.val : "null"}.` } }); fs.final = true; steps.push(fs);
  return { input, answer: lca ? lca.val : "null", steps };
}
function findNodeById(root, id) { let v = null; (function dfs(n) { if (!n || v !== null) return; if (n.id === id) { v = n.val; return; } dfs(n.left); dfs(n.right); })(root); return v; }

// ─── 1676: LCA of a Binary Tree IV (array of nodes) ───
function buildSteps1676(input, params) {
  const root = parseTree(input); const targets = String(params.nodes || "").split(",").map((s) => Number(s.trim())); const tset = new Set(targets); const steps = [];
  steps.push(snapshot(root, {
    title: { vi: `LCA IV của [${targets.join(",")}]`, en: `LCA IV of [${targets.join(",")}]` },
    codeLines: [2, 3], vars: [{ name: "nodes", value: `[${targets.join(",")}]` }],
    note: { vi: `Tổng quát hóa 236 cho NHIỀU nút. Đệ quy: nếu nút thuộc tập đích → trả về nút. Nếu ≥2 nhánh trả khác null → nút hiện tại là LCA.`, en: `Generalize 236 to MANY nodes. Recursion: if node is in the target set → return it. If ≥2 branches return non-null → current node is the LCA.` },
  }));
  let answer = null;
  function lca(node) {
    if (!node) return null;
    if (tset.has(node.val)) {
      steps.push(snapshot(root, { title: { vi: `Gặp đích ${node.val}`, en: `Hit target ${node.val}` }, hlSet: new Set([node.id]), codeLines: [4, 5], vars: [{ name: "node", value: node.val }], note: { vi: `${node.val} thuộc tập đích → trả về nút này.`, en: `${node.val} is a target → return this node.` } }));
      return node;
    }
    const L = lca(node.left), R = lca(node.right);
    if (L && R) {
      answer = node;
      steps.push(snapshot(root, { title: { vi: `${node.val}: điểm gộp`, en: `${node.val}: merge point` }, hlSet: new Set([node.id]), codeLines: [7, 8], vars: [{ name: "node", value: node.val }, { name: "left", value: L.val }, { name: "right", value: R.val }], note: { vi: `Có đích ở cả 2 nhánh của ${node.val} → ${node.val} là tổ tiên chung (điểm gộp cao nhất sẽ là LCA).`, en: `Targets in both branches of ${node.val} → ${node.val} is a common ancestor (the highest merge point is the LCA).` } }));
      return node;
    }
    return L || R;
  }
  const lcaNode = lca(root);
  if (lcaNode) answer = lcaNode;
  const fs = snapshot(root, { title: { vi: `LCA = ${answer ? answer.val : "null"}`, en: `LCA = ${answer ? answer.val : "null"}` }, wordSet: answer ? new Set([answer.id]) : undefined, vars: [{ name: "answer", value: answer ? answer.val : "null" }], note: { vi: `Tổ tiên chung thấp nhất của tất cả nút = ${answer ? answer.val : "null"}.`, en: `Lowest common ancestor of all nodes = ${answer ? answer.val : "null"}.` } }); fs.final = true; steps.push(fs);
  return { input, answer: answer ? answer.val : "null", steps };
}

// ─── 1123: LCA of Deepest Leaves ───
function buildSteps1123(input) {
  const root = parseTree(input);
  const steps = [];
  const callStack = [];
  const returned = new Map();
  let processed = 0;

  const allNodes = [];
  (function collect(node, depth) {
    if (!node) return;
    allNodes.push({ node, depth });
    collect(node.left, depth + 1);
    collect(node.right, depth + 1);
  })(root, 0);
  const deepestLevel = allNodes.length ? Math.max(...allNodes.map((item) => item.depth)) : 0;
  const deepestLeaves = allNodes.filter(({ node, depth }) => depth === deepestLevel && !node.left && !node.right);

  const pairText = (pair) => pair
    ? `(${pair[0]}, ${pair[1] ? pair[1].val : "None"})`
    : "?";
  const completedAnnotations = (current = null, extra = {}) => {
    const annotations = {};
    returned.forEach((pair, id) => {
      annotations[id] = { label: `↩ ${pairText(pair)}`, kind: "lca-returned" };
    });
    if (current) annotations[current.id] = { label: "CURRENT", kind: "lca-current" };
    Object.entries(extra).forEach(([id, annotation]) => { annotations[id] = annotation; });
    return annotations;
  };
  const makeView = ({ phase, node = null, left = null, right = null, decision = null, result = null }) => ({
    phase,
    current: node ? node.val : null,
    callStack: callStack.map((frame) => frame.val),
    left: left ? { height: left[0], lca: left[1] ? left[1].val : "None" } : null,
    right: right ? { height: right[0], lca: right[1] ? right[1].val : "None" } : null,
    decision,
    result: result ? { height: result[0], lca: result[1] ? result[1].val : "None" } : null,
    processed,
    total: allNodes.length,
    deepestLevel,
    deepestLeaves: phase === "done" ? deepestLeaves.map(({ node: leaf }) => leaf.val) : [],
  });

  steps.push(snapshot(root, {
    title: { vi: "Mỗi lời gọi trả về (chiều cao, LCA)", en: "Each call returns (height, LCA)" },
    codeLines: [2, 3],
    vars: [
      { name: "height", value: "subtree height" },
      { name: "dfs(None)", value: "(0, None)" },
    ],
    lcaDeepestView: makeView({ phase: "intro" }),
    note: {
      vi: "Quan trọng: giá trị đầu tiên là CHIỀU CAO của cây con, không phải độ sâu tính từ root. Lá trả về (1, chính nó).",
      en: "Important: the first value is subtree HEIGHT, not depth from the root. A leaf returns (1, itself).",
    },
  }));

  let nullCallId = 0;
  function dfs(node, parent = null, side = null) {
    if (!node) {
      const nullId = `null-${nullCallId++}`;
      steps.push(snapshot(root, {
        title: { vi: "Gặp None → trả về (0, None)", en: "Hit None → return (0, None)" },
        hlSet: parent ? new Set([parent.id]) : undefined,
        annotations: completedAnnotations(parent, parent ? {
          [parent.id]: { label: `${side === "left" ? "LEFT" : "RIGHT"} child = None`, kind: "lca-null" },
        } : {}),
        nullChildren: parent ? [{ id: nullId, parentId: parent.id, side }] : [],
        codeLines: [4, 5],
        vars: [{ name: "node", value: "None" }, { name: "return", value: "(0, None)" }],
        lcaDeepestView: makeView({ phase: "base", node: parent }),
        note: {
          vi: "None có chiều cao 0. Đây là mốc để một node lá tính được 1 + max(0, 0) = 1.",
          en: "None has height 0. This lets a leaf compute 1 + max(0, 0) = 1.",
        },
      }));
      return [0, null];
    }

    callStack.push(node);
    steps.push(snapshot(root, {
      title: { vi: `Vào dfs(${node.val}): xử lý trái trước`, en: `Enter dfs(${node.val}): process left first` },
      hlSet: new Set([node.id]),
      annotations: completedAnnotations(node),
      codeLines: [3, 4, 6],
      vars: [{ name: "node", value: node.val }, { name: "call stack", value: `[${callStack.map((frame) => frame.val).join(", ")}]` }],
      lcaDeepestView: makeView({ phase: "enter", node }),
      note: {
        vi: "DFS postorder: chưa thể quyết định tại node hiện tại cho đến khi nhận kết quả từ cả cây con trái và phải.",
        en: "Postorder DFS: the current node cannot decide until both child results are available.",
      },
    }));

    const left = dfs(node.left, node, "left");
    const right = dfs(node.right, node, "right");
    let result;
    let decision;
    let codeLines;

    if (left[0] === right[0]) {
      result = [left[0] + 1, node];
      decision = "equal";
      codeLines = [8, 9];
    } else if (left[0] > right[0]) {
      result = [left[0] + 1, left[1]];
      decision = "left";
      codeLines = [10];
    } else {
      result = [right[0] + 1, right[1]];
      decision = "right";
      codeLines = [10];
    }

    returned.set(node.id, result);
    processed += 1;
    const childAnnotations = {};
    if (node.left) childAnnotations[node.left.id] = { label: `L ${pairText(left)}`, kind: "lca-left" };
    if (node.right) childAnnotations[node.right.id] = { label: `R ${pairText(right)}`, kind: "lca-right" };
    steps.push(snapshot(root, {
      title: {
        vi: `Node ${node.val}: ${pairText(left)} và ${pairText(right)} → ${pairText(result)}`,
        en: `Node ${node.val}: ${pairText(left)} and ${pairText(right)} → ${pairText(result)}`,
      },
      hlSet: new Set([node.id]),
      wordSet: result[1] ? new Set([result[1].id]) : undefined,
      annotations: completedAnnotations(node, childAnnotations),
      codeLines,
      vars: [
        { name: "left", value: pairText(left) },
        { name: "right", value: pairText(right) },
        { name: "decision", value: decision === "equal" ? "equal → current node" : `${decision} is deeper` },
        { name: "return", value: pairText(result) },
      ],
      lcaDeepestView: makeView({ phase: "compare", node, left, right, decision, result }),
      note: decision === "equal"
        ? {
          vi: `Hai phía cao bằng nhau (${left[0]}). Lá sâu nhất xuất hiện ở cả hai phía, nên ${node.val} là điểm gặp thấp nhất của chúng.`,
          en: `Both sides have equal height (${left[0]}). Deepest leaves occur on both sides, so ${node.val} is their lowest meeting point.`,
        }
        : {
          vi: `Phía ${decision === "left" ? "trái" : "phải"} cao hơn. Mọi lá sâu nhất nằm phía đó, nên giữ LCA = ${result[1] ? result[1].val : "None"}.`,
          en: `The ${decision} side is taller. Every deepest leaf is there, so keep LCA = ${result[1] ? result[1].val : "None"}.`,
        },
    }));
    callStack.pop();
    return result;
  }

  const result = dfs(root);
  const lcaNode = result[1];
  const deepestIds = new Set(deepestLeaves.map(({ node }) => node.id));
  const finalAnnotations = completedAnnotations(null);
  deepestLeaves.forEach(({ node }) => {
    finalAnnotations[node.id] = { label: "DEEPEST", kind: "lca-deepest" };
  });
  if (lcaNode) finalAnnotations[lcaNode.id] = { label: "LCA · ANSWER", kind: "lca-answer" };
  const fs = snapshot(root, {
    title: { vi: `Kết quả: LCA = ${lcaNode ? lcaNode.val : "None"}`, en: `Result: LCA = ${lcaNode ? lcaNode.val : "None"}` },
    hlSet: deepestIds,
    wordSet: lcaNode ? new Set([lcaNode.id]) : undefined,
    annotations: finalAnnotations,
    codeLines: [11],
    vars: [
      { name: "deepest leaves", value: `[${deepestLeaves.map(({ node }) => node.val).join(", ")}]` },
      { name: "dfs(root)", value: pairText(result) },
      { name: "answer", value: lcaNode ? lcaNode.val : "None" },
    ],
    lcaDeepestView: makeView({ phase: "done", result }),
    note: {
      vi: `Các lá sâu nhất là [${deepestLeaves.map(({ node }) => node.val).join(", ")}]. Thành phần thứ hai của dfs(root) chính là đáp án.`,
      en: `The deepest leaves are [${deepestLeaves.map(({ node }) => node.val).join(", ")}]. The second component of dfs(root) is the answer.`,
    },
  });
  fs.final = true;
  steps.push(fs);
  return { input, answer: lcaNode ? lcaNode.val : "null", steps };
}

// ─── 366: Find Leaves of Binary Tree ───
// Collect the leaves, remove them, repeat. The naive reading is to literally strip
// leaves round after round; the good answer is that a node's ROUND NUMBER is
// exactly its HEIGHT measured from the leaves, so one postorder pass produces
// every group at once.
//
// Both builders feed `leaves366View`. Node positions are taken from the shared
// `snapshot` layout rather than recomputed, so the tree drawing stays consistent
// with every other tree problem in the app.

const LV366_LIMITS = { nodes: 20, depth: 5 };

function lv366Layout(root) {
  // snapshot() already assigns a non-overlapping (x, y) grid position per node.
  const laid = snapshot(root, {}).tree.nodes;
  const byId = new Map(laid.map((nd) => [nd.id, nd]));
  const nodes = laid.map((nd) => ({
    id: nd.id,
    val: Number(nd.label),
    x: nd.x,
    y: nd.y,
    parentId: nd.parentId === undefined ? null : nd.parentId,
  }));
  const cols = Math.max(...nodes.map((nd) => nd.x)) + 1;
  const rows = Math.max(...nodes.map((nd) => nd.y)) + 1;
  if (nodes.length > LV366_LIMITS.nodes) throw new Error(`visualization supports at most ${LV366_LIMITS.nodes} nodes`);
  if (rows > LV366_LIMITS.depth) throw new Error(`visualization supports a depth of at most ${LV366_LIMITS.depth}`);
  return { nodes, cols, rows, byId };
}

function lv366Base(root, approach) {
  const { nodes, cols, rows } = lv366Layout(root);
  const steps = [];
  function snap(o) {
    steps.push({
      title: o.title,
      note: o.note,
      arr: [], highlight: [], mark: [],
      final: o.final || false,
      codeLines: o.codeLines || [],
      vars: o.vars || [],
      leaves366View: {
        approach,
        nodes: nodes.map((nd) => ({ ...nd })),
        cols, rows,
        phase: o.phase,
        heights: o.heights ? { ...o.heights } : null,
        resolved: o.resolved ? [...o.resolved] : null,
        removed: o.removed ? [...o.removed] : null,
        cur: o.cur || null,
        stack: o.stack ? [...o.stack] : null,
        groups: o.groups ? o.groups.map((g) => [...g]) : null,
        roundIds: o.roundIds ? [...o.roundIds] : null,
        round: o.round === undefined ? null : o.round,
        counters: o.counters || null,
        answer: o.answer === undefined ? null : o.answer,
        decision: o.decision || null,
      },
    });
  }
  return { steps, nodes, snap };
}

// ── Approach 1: one postorder pass, group = height from the leaves ───────────
function buildSteps366(input) {
  const root = parseTree(input);
  if (!root) throw new Error("the tree must have at least one node");
  const { steps, nodes, snap } = lv366Base(root, 1);
  const heights = {};
  const resolved = [];
  const groups = [];
  let visits = 0;

  snap({
    phase: "intro",
    title: { vi: `Cây ${nodes.length} nút — nhóm của một nút = chiều cao tính từ lá`, en: `A ${nodes.length}-node tree — a node's group = its height from the leaves` },
    note: {
      vi: `Đề nói: gom hết lá, gỡ lá, lặp lại. Làm đúng theo lời thì phải quét cây nhiều vòng. Nhưng hãy để ý một nút bị gỡ ở vòng nào: một lá bị gỡ ngay vòng 0; một nút chỉ thành lá sau khi CON SÂU NHẤT của nó đã bị gỡ hết, nên nó ra đi ở vòng (chiều cao của nó tính từ lá). Vậy vòng của mỗi nút chính là h(nút) = 1 + max(h(con)), với h(null) = −1 để lá ra đúng 0. Một lượt postorder là đủ: cứ tính xong h của một nút thì đẩy giá trị nó vào nhóm thứ h.`,
      en: `The statement says: collect the leaves, remove them, repeat — which literally means scanning the tree many times. But look at WHEN a node is removed: a leaf goes in round 0, and a non-leaf only becomes a leaf once its DEEPEST descendant is gone, so it leaves in round (its height above the leaves). So a node's round is exactly h(node) = 1 + max(h(children)), with h(null) = −1 so leaves come out as 0. One postorder pass suffices: as soon as a node's h is known, append its value to group h.`,
    },
    codeLines: [2, 3],
    heights, resolved, groups,
    counters: { visits: 0, nodes: nodes.length, passes: 1 },
    decision: { vi: "Vòng gỡ của một nút = chiều cao của nó từ lá.", en: "A node's removal round = its height above the leaves." },
    vars: [{ name: "nodes", value: nodes.length }, { name: "rule", value: "h = 1 + max(h(left), h(right))" }],
  });

  // Postorder: children first, so both child heights are known before the parent.
  const stack = [];
  (function dfs(node) {
    if (!node) return -1;
    stack.push(node.id);
    const lh = dfs(node.left);
    const rh = dfs(node.right);
    const h = 1 + Math.max(lh, rh);
    visits += 1;
    heights[node.id] = h;
    resolved.push(node.id);
    if (!groups[h]) groups[h] = [];
    groups[h].push(node.val);
    stack.pop();

    const isLeaf = !node.left && !node.right;
    snap({
      phase: "visit",
      title: {
        vi: `h(${node.val}) = 1 + max(${lh}, ${rh}) = ${h} → nhóm ${h}`,
        en: `h(${node.val}) = 1 + max(${lh}, ${rh}) = ${h} → group ${h}`,
      },
      note: {
        vi: `${isLeaf
          ? `${node.val} là lá: cả hai con là null nên h = 1 + max(−1, −1) = 0. Đó là lý do dùng −1 cho null — để lá ra đúng nhóm 0.`
          : `Hai con của ${node.val} đã tính xong trước (postorder), với chiều cao ${lh} và ${rh}. Lấy max rồi cộng 1: ${node.val} chỉ thành lá sau khi nhánh sâu hơn bị gỡ sạch, nên nó ra ở vòng ${h}.`} Đẩy ${node.val} vào nhóm ${h}. Chú ý các nút CÙNG chiều cao đều ra cùng một vòng dù nằm ở nhánh khác nhau — đó là lý do một nhóm có thể chứa các nút ở độ sâu khác nhau.`,
        en: `${isLeaf
          ? `${node.val} is a leaf: both children are null so h = 1 + max(−1, −1) = 0. That is why null returns −1 — it puts leaves in group 0 exactly.`
          : `Both children of ${node.val} were finished first (postorder), with heights ${lh} and ${rh}. Take the max and add one: ${node.val} only becomes a leaf once the deeper branch has been stripped away, so it leaves in round ${h}.`} Append ${node.val} to group ${h}. Note nodes with the SAME height leave in the same round even from different branches — which is why one group can hold nodes at different depths.`,
      },
      codeLines: isLeaf ? [4, 5, 6, 7, 10, 11] : [4, 7, 8, 9, 10, 11],
      heights, resolved, groups,
      cur: { id: node.id, val: node.val, leftH: lh, rightH: rh, h, isLeaf },
      stack,
      counters: { visits, nodes: nodes.length, passes: 1 },
      decision: { vi: `${node.val} → nhóm ${h}.`, en: `${node.val} → group ${h}.` },
      vars: [
        { name: "node", value: node.val },
        { name: "h(left), h(right)", value: `${lh}, ${rh}` },
        { name: "h", value: h },
        { name: "res", value: JSON.stringify(groups) },
      ],
    });
    return h;
  })(root);

  snap({
    phase: "done",
    title: { vi: `Kết quả: ${JSON.stringify(groups)}`, en: `Result: ${JSON.stringify(groups)}` },
    note: {
      vi: `Đúng ${visits} lần thăm nút trong MỘT lượt duyệt — bằng số nút, nên O(n). Không hề gỡ nút nào, không quét lại lần nào: mọi nhóm sinh ra cùng lúc từ chiều cao. Số nhóm = chiều cao của cây + 1 = ${groups.length}.`,
      en: `Exactly ${visits} node visits in ONE traversal — equal to the node count, so O(n). Nothing is ever removed and nothing is rescanned: every group falls out of the heights at once. The number of groups is the tree's height + 1 = ${groups.length}.`,
    },
    codeLines: [12, 13],
    final: true,
    heights, resolved, groups, answer: JSON.stringify(groups),
    counters: { visits, nodes: nodes.length, passes: 1 },
    decision: { vi: `${groups.length} nhóm, ${visits} lần thăm, 1 lượt duyệt.`, en: `${groups.length} groups, ${visits} visits, 1 traversal.` },
    vars: [{ name: "answer", value: JSON.stringify(groups) }, { name: "visits", value: visits }],
  });

  return { input, answer: JSON.stringify(groups), steps };
}

// ── Approach 2: do what the statement literally says — strip leaves in rounds ─
function buildSteps366Strip(input) {
  const root = parseTree(input);
  if (!root) throw new Error("the tree must have at least one node");
  const { steps, nodes, snap } = lv366Base(root, 2);
  const removed = [];
  const groups = [];
  let visits = 0;
  let passes = 0;

  // Work on a mutable copy so the original layout ids stay valid for drawing.
  const clone = (node) => (node ? { id: node.id, val: node.val, left: clone(node.left), right: clone(node.right) } : null);
  let live = clone(root);

  snap({
    phase: "intro",
    title: { vi: `Cách 2: làm đúng như đề — gỡ lá từng vòng`, en: `Approach 2: do exactly what the statement says — strip leaves in rounds` },
    note: {
      vi: `Mỗi vòng: duyệt cây, tìm mọi lá HIỆN TẠI, ghi lại rồi cắt chúng khỏi cây. Lặp tới khi cây rỗng. Cách này đúng và dễ tin, nhưng mỗi vòng phải duyệt lại phần cây còn sống, nên số lần thăm nút là O(n·h) chứ không phải O(n). So bộ đếm ở dưới với cách 1 sẽ thấy chênh lệch.`,
      en: `Each round: walk the tree, find every CURRENT leaf, record it, then cut those leaves off. Repeat until the tree is empty. This is correct and easy to trust, but every round re-walks whatever is still alive, so the node-visit count is O(n·h) rather than O(n). Compare the counters below with approach 1.`,
    },
    codeLines: [2, 3],
    removed, groups, round: null,
    counters: { visits: 0, nodes: nodes.length, passes: 0 },
    decision: { vi: "Đúng nhưng phải quét cây nhiều lần.", en: "Correct, but it rescans the tree many times." },
    vars: [{ name: "nodes", value: nodes.length }],
  });

  while (live) {
    const roundLeaves = [];
    const roundIds = [];
    passes += 1;
    const strip = (node) => {
      if (!node) return null;
      visits += 1;
      if (!node.left && !node.right) { roundLeaves.push(node.val); roundIds.push(node.id); return null; }
      node.left = strip(node.left);
      node.right = strip(node.right);
      return node;
    };
    live = strip(live);
    groups.push(roundLeaves);
    roundIds.forEach((id) => removed.push(id));

    snap({
      phase: "round",
      title: { vi: `Vòng ${passes - 1}: gỡ [${roundLeaves.join(", ")}]`, en: `Round ${passes - 1}: strip [${roundLeaves.join(", ")}]` },
      note: {
        vi: `Duyệt hết phần cây còn sống và cắt ${roundLeaves.length} lá: ${roundLeaves.join(", ")}. Các nút này bị gỡ CÙNG LÚC nên chúng tạo thành một nhóm, kể cả khi nằm ở độ sâu khác nhau. ${live ? `Cây còn ${nodes.length - removed.length} nút; việc cắt đi vừa tạo ra lứa lá mới cho vòng sau.` : "Cây đã rỗng, dừng."} Riêng vòng này đã thăm ${visits} nút tính từ đầu.`,
        en: `Walked everything still alive and cut ${roundLeaves.length} leaf/leaves: ${roundLeaves.join(", ")}. They are removed AT THE SAME TIME so they form one group, even when they sit at different depths. ${live ? `${nodes.length - removed.length} nodes remain; cutting these just created the next crop of leaves.` : "The tree is empty, so we stop."} ${visits} node visits so far.`,
      },
      codeLines: live ? [4, 5, 6, 7, 13, 14, 15] : [4, 7, 8],
      removed, groups, round: passes - 1, roundIds,
      counters: { visits, nodes: nodes.length, passes },
      decision: { vi: `Nhóm ${passes - 1} = [${roundLeaves.join(", ")}].`, en: `Group ${passes - 1} = [${roundLeaves.join(", ")}].` },
      vars: [
        { name: "round", value: passes - 1 },
        { name: "leaves", value: `[${roundLeaves.join(", ")}]` },
        { name: "visits so far", value: visits },
        { name: "res", value: JSON.stringify(groups) },
      ],
    });
  }

  snap({
    phase: "done",
    title: { vi: `Kết quả: ${JSON.stringify(groups)}`, en: `Result: ${JSON.stringify(groups)}` },
    note: {
      vi: `Cùng kết quả với cách 1, nhưng mất ${passes} lượt duyệt và ${visits} lần thăm nút, so với ${nodes.length} lần của cách 1 — gấp ${(visits / nodes.length).toFixed(2)} lần. Chênh lệch này lớn dần theo chiều cao cây: cây càng cao (ví dụ cây suy biến thành danh sách) thì càng tệ, vì mỗi vòng chỉ cắt được một nút mà vẫn phải đi lại từ gốc.`,
      en: `Same result as approach 1, but it took ${passes} traversals and ${visits} node visits against approach 1's ${nodes.length} — a factor of ${(visits / nodes.length).toFixed(2)}. The gap widens with the tree's height: a tall tree (a degenerate list, say) is worst, because each round cuts a single node yet still walks down from the root.`,
    },
    codeLines: [8],
    final: true,
    removed, groups, round: passes - 1, answer: JSON.stringify(groups),
    counters: { visits, nodes: nodes.length, passes },
    decision: { vi: `${passes} lượt duyệt, ${visits} lần thăm (cách 1 chỉ ${nodes.length}).`, en: `${passes} traversals, ${visits} visits (approach 1 needed only ${nodes.length}).` },
    vars: [{ name: "answer", value: JSON.stringify(groups) }, { name: "visits", value: visits }, { name: "passes", value: passes }],
  });

  return { input, answer: JSON.stringify(groups), steps };
}

// ─── 863: All Nodes Distance K in Binary Tree ───
function buildSteps863(input, params) {
  const root = parseTree(input);
  const targetValue = Number(params.target);
  const k = Number(params.k);
  const target = findNode(root, targetValue);
  const parent = new Map();
  const parentEntries = [];
  const visited = new Set();
  const result = [];
  const resultIds = new Set();
  const distanceById = new Map();
  const steps = [];
  let queue = null;
  let phase = "parent";
  let currentNode = null;
  let currentDistance = null;
  let inspectedNeighbor = null;

  const formatQueue = () => queue === null
    ? "not initialized"
    : `[${queue.map(({ node, distance }) => `(${node.val},${distance})`).join(", ")}]`;
  const formatVisited = () => `[${[...visited].map((id) => {
    const value = findNodeById(root, id);
    return value !== null ? value : id;
  }).join(", ")}]`;
  const formatParents = () => `{${parentEntries.map(([child, par]) => `${child}:${par}`).join(", ")}}`;
  const addAnnotation = (annotations, nodeId, label, kind) => {
    if (nodeId === null || nodeId === undefined) return;
    if (!annotations[nodeId]) annotations[nodeId] = { labels: [] };
    annotations[nodeId].labels.push({ label, kind });
  };
  const distanceAnnotations = () => {
    const annotations = {};
    if (target) addAnnotation(annotations, target.id, "TARGET · d=0", "distance-target");
    if (queue) {
      queue.forEach(({ node, distance }) => {
        addAnnotation(annotations, node.id, `QUEUE · d=${distance}`, "distance-queue");
      });
    }
    resultIds.forEach((id) => addAnnotation(annotations, id, `ANSWER · d=${k}`, "distance-answer"));
    if (currentNode) {
      addAnnotation(annotations, currentNode.id, `CURRENT · d=${currentDistance}`, "distance-current");
    }
    if (inspectedNeighbor && inspectedNeighbor.node) {
      addAnnotation(
        annotations,
        inspectedNeighbor.node.id,
        `${inspectedNeighbor.relation.toUpperCase()} · ${inspectedNeighbor.eligible ? "NEW" : "VISITED"}`,
        inspectedNeighbor.eligible ? "distance-candidate" : "distance-rejected",
      );
    }
    return annotations;
  };
  const distanceKView = () => {
    const layers = new Map();
    distanceById.forEach((distance, id) => {
      if (!layers.has(distance)) layers.set(distance, []);
      const nodeValue = findNodeById(root, id);
      layers.get(distance).push({
        id,
        value: nodeValue === null ? id : nodeValue,
        isTarget: !!target && id === target.id,
        isCurrent: !!currentNode && id === currentNode.id,
        isQueued: !!queue && queue.some(({ node }) => node.id === id),
        isAnswer: resultIds.has(id),
      });
    });
    if (target && !distanceById.has(target.id)) {
      layers.set(0, [{
        id: target.id,
        value: target.val,
        isTarget: true,
        isCurrent: false,
        isQueued: false,
        isAnswer: false,
      }]);
    }
    return {
      phase,
      target: target ? target.val : targetValue,
      k,
      current: currentNode ? { value: currentNode.val, distance: currentDistance } : null,
      inspecting: inspectedNeighbor
        ? {
            relation: inspectedNeighbor.relation,
            value: inspectedNeighbor.node ? inspectedNeighbor.node.val : "None",
            eligible: inspectedNeighbor.eligible,
            reason: inspectedNeighbor.reason,
          }
        : null,
      layers: [...layers.entries()].sort(([a], [b]) => a - b).map(([distance, nodes]) => ({ distance, nodes })),
      queue: queue ? queue.map(({ node, distance }) => ({ value: node.val, distance })) : [],
      visited: [...visited].map((id) => findNodeById(root, id)),
      result: [...result],
      parentCount: parentEntries.length,
    };
  };
  const queueView = (operation = "—", popped = "—", appended = "—") => {
    const items = queue === null ? [] : queue.map(({ node, distance }) => `${node.val}@${distance}`);
    return {
      title: "BFS Queue (node@distance)",
      layout: "stacked",
      items,
      capacity: Math.max(5, items.length),
      active: items.length ? 0 : -1,
      status: [
        { label: "operation", value: operation },
        { label: "popped", value: popped },
        { label: "appended", value: appended },
        { label: "target distance", value: k },
      ],
    };
  };
  const addStep = (opts) => {
    const frame = snapshot(root, Object.assign({}, opts, {
      annotations: opts.annotations || distanceAnnotations(),
      queueView: queueView(opts.queueOperation, opts.popped, opts.appended),
    }));
    frame.distanceKView = distanceKView();
    steps.push(frame);
  };

  addStep({
    title: { vi: `Tìm các nút cách target=${targetValue} đúng k=${k}`, en: `Find nodes exactly k=${k} from target=${targetValue}` },
    hlSet: target ? new Set([target.id]) : new Set(), codeLines: [4],
    vars: [{ name: "root", value: root ? root.val : "None" }, { name: "target", value: target ? `TreeNode(${target.val})` : "not found" }, { name: "k", value: k }],
    queueOperation: "enter function",
    note: { vi: "Pha 1 tạo parent map để có thể đi từ con lên cha. Pha 2 BFS từ target theo ba hướng: trái, phải, cha.", en: "Phase 1 builds a parent map so traversal can move from child to parent. Phase 2 runs BFS from target in three directions: left, right, parent." },
  });

  addStep({
    title: { vi: "parent = {}", en: "parent = {}" }, codeLines: [5],
    vars: [{ name: "parent", value: "{}" }], queueOperation: "parent map phase",
    note: { vi: "Map parent[node] lưu cha của mỗi node; root sẽ có cha là None.", en: "parent[node] stores each node's parent; the root's parent is None." },
  });

  function buildParent(node, par) {
    if (!node) return;
    parent.set(node.id, par);
    parentEntries.push([node.val, par ? par.val : "None"]);
    addStep({
      title: { vi: `parent[${node.val}] = ${par ? par.val : "None"}`, en: `parent[${node.val}] = ${par ? par.val : "None"}` },
      hlSet: new Set([node.id]), codeLines: [9],
      vars: [{ name: "node", value: node.val }, { name: "par", value: par ? par.val : "None" }, { name: "parent", value: formatParents() }], queueOperation: "record parent",
      note: par
        ? { vi: `Ghi cạnh ngược ${node.val} → ${par.val}; từ ${node.val} ta có thể đi ngược lên cha.`, en: `Record reverse edge ${node.val} → ${par.val}; BFS can now move from ${node.val} back to its parent.` }
        : { vi: `${node.val} là root nên parent[${node.val}] = None.`, en: `${node.val} is the root, so parent[${node.val}] = None.` },
    });
    buildParent(node.left, node);
    buildParent(node.right, node);
  }

  if (root) buildParent(root, null);
  addStep({
    title: { vi: "Hoàn tất parent map", en: "Parent map complete" },
    hlSet: target ? new Set([target.id]) : new Set(), codeLines: [12],
    vars: [{ name: "parent", value: formatParents() }], queueOperation: "finish parent map",
    note: { vi: "Bây giờ mỗi node có tối đa ba hàng xóm: left, right và parent.", en: "Each node now has up to three neighbors: left, right, and parent." },
  });

  if (!target) {
    phase = "done";
    const missing = snapshot(root, {
      title: { vi: `Không tìm thấy target=${targetValue}`, en: `target=${targetValue} was not found` },
      annotations: distanceAnnotations(),
      codeLines: [26], queueView: queueView("stop: missing target"),
      vars: [{ name: "answer", value: "[]" }],
      note: { vi: "Input không hợp lệ: target phải là một node trong cây.", en: "Invalid input: target must be a node in the tree." },
    });
    missing.distanceKView = distanceKView();
    missing.final = true;
    steps.push(missing);
    return { input, answer: "[]", steps };
  }

  phase = "bfs";
  queue = [{ node: target, distance: 0 }];
  distanceById.set(target.id, 0);
  addStep({
    title: { vi: `queue = [(${target.val}, 0)]`, en: `queue = [(${target.val}, 0)]` },
    hlSet: new Set([target.id]), codeLines: [14],
    vars: [{ name: "queue", value: formatQueue() }], queueOperation: "enqueue target", appended: `${target.val}@0`,
    note: { vi: "BFS bắt đầu tại target với khoảng cách 0.", en: "BFS starts at target with distance 0." },
  });
  visited.add(target.id);
  addStep({
    title: { vi: `visited = {${target.val}}`, en: `visited = {${target.val}}` },
    hlSet: new Set([target.id]), wordSet: new Set(visited), codeLines: [15],
    vars: [{ name: "visited", value: formatVisited() }, { name: "queue", value: formatQueue() }], queueOperation: "mark target visited",
    note: { vi: "Đánh dấu target ngay khi enqueue để không quay lại node này qua cạnh parent/con.", en: "Mark target when it is enqueued so no parent/child edge can add it again." },
  });
  addStep({
    title: { vi: "result = []", en: "result = []" }, wordSet: new Set(visited), codeLines: [16],
    vars: [{ name: "result", value: "[]" }, { name: "queue", value: formatQueue() }], queueOperation: "initialize result",
    note: { vi: `result chỉ nhận node khi distance == ${k}.`, en: `A node enters result only when distance == ${k}.` },
  });

  while (queue.length) {
    currentNode = null;
    currentDistance = null;
    inspectedNeighbor = null;
    const { node, distance } = queue.shift();
    currentNode = node;
    currentDistance = distance;
    addStep({
      title: { vi: `popleft() → (${node.val}, ${distance})`, en: `popleft() → (${node.val}, ${distance})` },
      hlSet: new Set([node.id]), wordSet: new Set(visited), codeLines: [17, 18],
      vars: [{ name: "node", value: node.val }, { name: "distance", value: distance }, { name: "queue", value: formatQueue() }, { name: "visited", value: formatVisited() }],
      queueOperation: "popleft", popped: `${node.val}@${distance}`,
      note: { vi: `Lấy node ${node.val} ở khoảng cách ${distance} khỏi đầu queue.`, en: `Remove node ${node.val} at distance ${distance} from the front of the queue.` },
    });

    if (distance === k) {
      phase = "collect";
      result.push(node.val);
      resultIds.add(node.id);
      addStep({
        title: { vi: `distance=${distance}=k → result.append(${node.val})`, en: `distance=${distance}=k → result.append(${node.val})` },
        hlSet: new Set([node.id]), wordSet: new Set(visited), codeLines: [19, 20, 21],
        vars: [{ name: "result", value: `[${result.join(", ")}]` }, { name: "queue", value: formatQueue() }], queueOperation: "append result; continue",
        note: { vi: `${node.val} nằm đúng lớp d=${k}, nên thêm vào result. continue ngăn BFS đi xa hơn k.`, en: `${node.val} is on layer d=${k}, so add it to result. continue prevents BFS from going farther than k.` },
      });
      continue;
    }

    const neighbors = [
      { label: "left", node: node.left },
      { label: "right", node: node.right },
      { label: "parent", node: parent.get(node.id) },
    ];
    inspectedNeighbor = null;
    addStep({
      title: { vi: `Hàng xóm của ${node.val}: trái, phải, cha`, en: `Neighbors of ${node.val}: left, right, parent` },
      hlSet: new Set([node.id, ...neighbors.filter(({ node: nb }) => nb).map(({ node: nb }) => nb.id)]), wordSet: new Set(visited), codeLines: [22],
      vars: neighbors.map(({ label, node: nb }) => ({ name: label, value: nb ? nb.val : "None" })), queueOperation: "inspect neighbors",
      note: { vi: "parent map biến cạnh cha→con thành đường đi hai chiều mà không sửa cấu trúc cây.", en: "The parent map makes parent-child edges traversable in both directions without changing the tree." },
    });

    for (const { label, node: neighbor } of neighbors) {
      const eligible = !!neighbor && !visited.has(neighbor.id);
      inspectedNeighbor = {
        relation: label,
        node: neighbor,
        eligible,
        reason: !neighbor ? "none" : eligible ? "new" : "visited",
      };
      if (!eligible) {
        addStep({
          title: { vi: `${label}: ${neighbor ? neighbor.val : "None"} → bỏ qua`, en: `${label}: ${neighbor ? neighbor.val : "None"} → skip` },
          hlSet: new Set([node.id].concat(neighbor ? [neighbor.id] : [])), wordSet: new Set(visited), codeLines: [23],
          vars: [{ name: "neighbor", value: neighbor ? neighbor.val : "None" }, { name: "in visited", value: neighbor ? visited.has(neighbor.id) : "N/A" }],
          queueOperation: "skip neighbor",
          note: { vi: neighbor ? `${neighbor.val} đã có trong visited nên không enqueue lại.` : "Hàng xóm là None nên bỏ qua.", en: neighbor ? `${neighbor.val} is already in visited, so do not enqueue it again.` : "The neighbor is None, so skip it." },
        });
        continue;
      }
      visited.add(neighbor.id);
      distanceById.set(neighbor.id, distance + 1);
      queue.push({ node: neighbor, distance: distance + 1 });
      addStep({
        title: { vi: `${neighbor.val} chưa visited → đánh dấu và enqueue`, en: `${neighbor.val} not visited → mark and enqueue` },
        hlSet: new Set([node.id, neighbor.id]), wordSet: new Set(visited), codeLines: [23, 24, 25],
        vars: [{ name: "visited", value: formatVisited() }, { name: "queue", value: formatQueue() }, { name: "distance + 1", value: distance + 1 }],
        queueOperation: "append", appended: `${neighbor.val}@${distance + 1}`,
        note: { vi: `Đánh dấu trước khi enqueue để mỗi node chỉ vào queue một lần. Queue mới = ${formatQueue()}.`, en: `Mark before enqueueing so each node enters the queue once. Updated queue = ${formatQueue()}.` },
      });
    }
  }

  phase = "done";
  currentNode = null;
  currentDistance = null;
  inspectedNeighbor = null;
  const finalStep = snapshot(root, {
    title: { vi: `return [${result.join(", ")}]`, en: `return [${result.join(", ")}]` },
    hlSet: new Set(resultIds),
    wordSet: new Set(visited), annotations: distanceAnnotations(), codeLines: [26], queueView: queueView("done"),
    vars: [{ name: "result", value: `[${result.join(", ")}]` }, { name: "answer", value: `[${result.join(", ")}]` }],
    note: { vi: `Các node cách target=${targetValue} đúng ${k} cạnh là [${result.join(", ")}].`, en: `Nodes exactly ${k} edges from target=${targetValue} are [${result.join(", ")}].` },
  });
  finalStep.distanceKView = distanceKView();
  finalStep.final = true;
  steps.push(finalStep);
  return { input, answer: `[${result.join(",")}]`, steps };
}

// ─── 863 Approach 2: parent map + BFS one complete layer at a time ───
function buildSteps863v2(input, params) {
  const root = parseTree(input);
  const targetValue = Number(params.target);
  const k = Number(params.k);
  const target = findNode(root, targetValue);
  const parent = new Map();
  const parentEntries = [];
  const visited = new Set();
  const distanceById = new Map();
  const result = [];
  const resultIds = new Set();
  const steps = [];
  let queue = null;
  let distance = null;
  let size = null;
  let phase = "parent";
  let currentNode = null;
  let inspectedNeighbor = null;

  const formatQueue = () => queue === null ? "not initialized" : `[${queue.map((node) => node.val).join(", ")}]`;
  const formatVisited = () => `[${[...visited].map((id) => findNodeById(root, id)).join(", ")}]`;
  const formatParents = () => `{${parentEntries.map(([child, par]) => `${child}:${par}`).join(", ")}}`;
  const addAnnotation = (annotations, nodeId, label, kind) => {
    if (nodeId === null || nodeId === undefined) return;
    if (!annotations[nodeId]) annotations[nodeId] = { labels: [] };
    annotations[nodeId].labels.push({ label, kind });
  };
  const annotations = () => {
    const resultAnnotations = {};
    if (target) addAnnotation(resultAnnotations, target.id, "TARGET · d=0", "distance-target");
    if (queue) {
      queue.forEach((node) => {
        const nodeDistance = distanceById.get(node.id);
        addAnnotation(resultAnnotations, node.id, `QUEUE · d=${nodeDistance}`, "distance-queue");
      });
    }
    resultIds.forEach((id) => addAnnotation(resultAnnotations, id, `ANSWER · d=${k}`, "distance-answer"));
    if (currentNode) addAnnotation(resultAnnotations, currentNode.id, `CURRENT · d=${distance}`, "distance-current");
    if (inspectedNeighbor && inspectedNeighbor.node) {
      addAnnotation(
        resultAnnotations,
        inspectedNeighbor.node.id,
        `${inspectedNeighbor.relation.toUpperCase()} · ${inspectedNeighbor.eligible ? "NEW" : "VISITED"}`,
        inspectedNeighbor.eligible ? "distance-candidate" : "distance-rejected",
      );
    }
    return resultAnnotations;
  };
  const makeDistanceKView = () => {
    const layers = new Map();
    distanceById.forEach((nodeDistance, id) => {
      if (!layers.has(nodeDistance)) layers.set(nodeDistance, []);
      layers.get(nodeDistance).push({
        id,
        value: findNodeById(root, id),
        isTarget: !!target && id === target.id,
        isCurrent: !!currentNode && id === currentNode.id,
        isQueued: !!queue && queue.some((node) => node.id === id),
        isAnswer: resultIds.has(id),
      });
    });
    if (target && !distanceById.has(target.id)) {
      layers.set(0, [{
        id: target.id,
        value: target.val,
        isTarget: true,
        isCurrent: false,
        isQueued: false,
        isAnswer: false,
      }]);
    }
    return {
      phase,
      target: target ? target.val : targetValue,
      k,
      distance,
      size,
      current: currentNode ? { value: currentNode.val, distance } : null,
      inspecting: inspectedNeighbor
        ? {
            relation: inspectedNeighbor.relation,
            value: inspectedNeighbor.node ? inspectedNeighbor.node.val : "None",
            eligible: inspectedNeighbor.eligible,
            reason: inspectedNeighbor.reason,
          }
        : null,
      layers: [...layers.entries()].sort(([a], [b]) => a - b).map(([nodeDistance, nodes]) => ({ distance: nodeDistance, nodes })),
      queue: queue ? queue.map((node) => ({ value: node.val, distance: distanceById.get(node.id) })) : [],
      visited: [...visited].map((id) => findNodeById(root, id)),
      result: [...result],
      parentCount: parentEntries.length,
    };
  };
  const makeQueueView = (operation = "—", popped = "—", appended = "—") => {
    const items = queue === null ? [] : queue.map((node) => `${node.val}@${distanceById.get(node.id) ?? "?"}`);
    return {
      title: "BFS Queue (current layer first)",
      layout: "stacked",
      items,
      capacity: Math.max(5, items.length),
      active: items.length ? 0 : -1,
      status: [
        { label: "operation", value: operation },
        { label: "distance", value: distance ?? "—" },
        { label: "size", value: size ?? "—" },
        { label: "appended", value: appended },
        { label: "popped", value: popped },
      ],
    };
  };
  const addStep = (opts) => {
    const frame = snapshot(root, Object.assign({}, opts, {
      codeBlock: 2,
      annotations: opts.annotations || annotations(),
      queueView: makeQueueView(opts.queueOperation, opts.popped, opts.appended),
    }));
    frame.distanceKView = makeDistanceKView();
    steps.push(frame);
  };

  addStep({
    title: { vi: `Gọi distanceK(target=${targetValue}, k=${k})`, en: `Call distanceK(target=${targetValue}, k=${k})` },
    hlSet: target ? new Set([target.id]) : new Set(), codeLines: [5],
    vars: [{ name: "root", value: root ? root.val : "None" }, { name: "target", value: target ? `TreeNode(${target.val})` : "not found" }, { name: "k", value: k }],
    queueOperation: "enter function",
    note: { vi: "Cách 2 dựng parent map trước, sau đó BFS theo từng layer với một biến distance chung.", en: "Approach 2 builds the parent map, then runs layer-by-layer BFS with one shared distance variable." },
  });
  addStep({
    title: { vi: "parent = {}", en: "parent = {}" }, codeLines: [6],
    vars: [{ name: "parent", value: "{}" }], queueOperation: "initialize parent map",
    note: { vi: "Map này cho phép BFS đi ngược từ node con lên cha.", en: "This map lets BFS move upward from a child to its parent." },
  });
  addStep({
    title: { vi: "build_parent(root, None)", en: "build_parent(root, None)" },
    hlSet: root ? new Set([root.id]) : new Set(), codeLines: [18],
    vars: [{ name: "node", value: root ? root.val : "None" }, { name: "par", value: "None" }], queueOperation: "start parent DFS",
    note: { vi: "Bắt đầu DFS từ root; tham số par mang node cha của frame hiện tại.", en: "Start DFS at root; par carries the current frame's parent node." },
  });

  function buildParent(node, par) {
    addStep({
      title: { vi: `Gọi build_parent(${node ? node.val : "None"}, ${par ? par.val : "None"})`, en: `Call build_parent(${node ? node.val : "None"}, ${par ? par.val : "None"})` },
      hlSet: node ? new Set([node.id]) : par ? new Set([par.id]) : new Set(), codeLines: [9],
      vars: [{ name: "node", value: node ? node.val : "None" }, { name: "par", value: par ? par.val : "None" }], queueOperation: "enter build_parent",
      note: { vi: "Tạo một frame DFS để ghi parent cho node nếu node tồn tại.", en: "Create a DFS frame that records the node's parent when the node exists." },
    });
    const isNone = node === null;
    addStep({
      title: { vi: `node is None → ${isNone}`, en: `node is None → ${isNone}` },
      hlSet: node ? new Set([node.id]) : par ? new Set([par.id]) : new Set(), codeLines: [10],
      vars: [{ name: "node", value: node ? node.val : "None" }, { name: "condition", value: isNone }], queueOperation: "check node",
      note: isNone
        ? { vi: "Đã đi qua một nhánh rỗng; dòng kế tiếp return khỏi frame này.", en: "This branch is empty; the next line returns from this frame." }
        : { vi: "Node tồn tại nên tiếp tục ghi parent.", en: "The node exists, so continue and record its parent." },
    });
    if (isNone) {
      addStep({
        title: { vi: "return khỏi build_parent(None, par)", en: "return from build_parent(None, par)" },
        hlSet: par ? new Set([par.id]) : new Set(), codeLines: [11],
        vars: [{ name: "return", value: "None" }], queueOperation: "return from empty branch",
        note: { vi: "Không có node để ghi vào parent map.", en: "There is no node to add to the parent map." },
      });
      return;
    }

    parent.set(node.id, par);
    parentEntries.push([node.val, par ? par.val : "None"]);
    addStep({
      title: { vi: `parent[${node.val}] = ${par ? par.val : "None"}`, en: `parent[${node.val}] = ${par ? par.val : "None"}` },
      hlSet: new Set([node.id]), codeLines: [13],
      vars: [{ name: "node", value: node.val }, { name: "par", value: par ? par.val : "None" }, { name: "parent", value: formatParents() }], queueOperation: "record parent",
      note: par
        ? { vi: `Tạo đường đi ngược ${node.val} → ${par.val}.`, en: `Create the reverse link ${node.val} → ${par.val}.` }
        : { vi: `${node.val} là root nên parent của nó là None.`, en: `${node.val} is the root, so its parent is None.` },
    });
    addStep({
      title: { vi: `build_parent(${node.left ? node.left.val : "None"}, ${node.val})`, en: `build_parent(${node.left ? node.left.val : "None"}, ${node.val})` },
      hlSet: new Set([node.id].concat(node.left ? [node.left.id] : [])), codeLines: [15],
      vars: [{ name: "node.left", value: node.left ? node.left.val : "None" }, { name: "par", value: node.val }], queueOperation: "recurse left",
      note: { vi: "Duyệt nhánh trái và truyền node hiện tại làm par.", en: "Traverse the left branch and pass the current node as par." },
    });
    buildParent(node.left, node);
    addStep({
      title: { vi: `build_parent(${node.right ? node.right.val : "None"}, ${node.val})`, en: `build_parent(${node.right ? node.right.val : "None"}, ${node.val})` },
      hlSet: new Set([node.id].concat(node.right ? [node.right.id] : [])), codeLines: [16],
      vars: [{ name: "node.right", value: node.right ? node.right.val : "None" }, { name: "par", value: node.val }], queueOperation: "recurse right",
      note: { vi: "Sau khi nhánh trái hoàn tất, duyệt nhánh phải.", en: "After the left branch finishes, traverse the right branch." },
    });
    buildParent(node.right, node);
  }

  buildParent(root, null);
  if (!target) {
    phase = "done";
    const missingStep = snapshot(root, {
      title: { vi: `Không tìm thấy target=${targetValue} → return []`, en: `target=${targetValue} not found → return []` },
      codeLines: [43], codeBlock: 2, annotations: annotations(), queueView: makeQueueView("missing target"),
      vars: [{ name: "answer", value: "[]" }],
      note: { vi: "Target phải là một node trong cây.", en: "Target must be a node in the tree." },
    });
    missingStep.distanceKView = makeDistanceKView();
    missingStep.final = true;
    steps.push(missingStep);
    return { input, answer: "[]", steps };
  }

  phase = "bfs";
  queue = [target];
  distanceById.set(target.id, 0);
  addStep({
    title: { vi: `queue = deque([${target.val}])`, en: `queue = deque([${target.val}])` },
    hlSet: new Set([target.id]), codeLines: [21],
    vars: [{ name: "queue", value: formatQueue() }], queueOperation: "enqueue target", appended: target.val,
    note: { vi: "Queue bắt đầu với target; toàn bộ queue hiện tại thuộc layer d=0.", en: "The queue starts with target; the entire current queue belongs to layer d=0." },
  });
  visited.add(target.id);
  addStep({
    title: { vi: `visited = {${target.val}}`, en: `visited = {${target.val}}` },
    hlSet: new Set([target.id]), wordSet: new Set(visited), codeLines: [22],
    vars: [{ name: "visited", value: formatVisited() }], queueOperation: "mark target visited",
    note: { vi: "Đánh dấu target ngay khi enqueue để không quay ngược lại nó.", en: "Mark target when enqueued so traversal cannot return to it." },
  });
  distance = 0;
  addStep({
    title: { vi: "distance = 0", en: "distance = 0" },
    hlSet: new Set([target.id]), wordSet: new Set(visited), codeLines: [23],
    vars: [{ name: "distance", value: distance }, { name: "queue", value: formatQueue() }], queueOperation: "initialize distance",
    note: { vi: "Mọi node đang có trong queue đều cách target đúng distance cạnh.", en: "Every node currently in the queue is exactly distance edges from target." },
  });

  while (true) {
    currentNode = null;
    inspectedNeighbor = null;
    size = null;
    const hasNodes = queue.length > 0;
    addStep({
      title: hasNodes ? { vi: "while queue → True", en: "while queue → True" } : { vi: "while queue → False", en: "while queue → False" },
      hlSet: new Set(queue.map((node) => node.id)), wordSet: new Set(visited), codeLines: [25],
      vars: [{ name: "queue", value: formatQueue() }, { name: "distance", value: distance }, { name: "condition", value: hasNodes }], queueOperation: hasNodes ? "start layer" : "queue empty",
      note: hasNodes
        ? { vi: `Bắt đầu kiểm tra layer d=${distance}.`, en: `Begin checking layer d=${distance}.` }
        : { vi: "Không còn node để mở rộng.", en: "No nodes remain to expand." },
    });
    if (!hasNodes) break;

    const reachedK = distance === k;
    phase = reachedK ? "collect" : "bfs";
    addStep({
      title: { vi: `distance == k: ${distance} == ${k} → ${reachedK}`, en: `distance == k: ${distance} == ${k} → ${reachedK}` },
      hlSet: new Set(queue.map((node) => node.id)), wordSet: new Set(visited), codeLines: [27],
      vars: [{ name: "distance", value: distance }, { name: "k", value: k }, { name: "queue", value: formatQueue() }, { name: "condition", value: reachedK }], queueOperation: "check target layer",
      note: reachedK
        ? { vi: "Queue hiện chứa chính xác toàn bộ node ở khoảng cách k; dòng kế tiếp trả chúng ngay.", en: "The queue now contains exactly all nodes at distance k; the next line returns them immediately." }
        : { vi: "Chưa tới k nên phải mở rộng hết layer hiện tại.", en: "The target distance has not been reached, so expand the full current layer." },
    });
    if (reachedK) {
      queue.forEach((node) => {
        result.push(node.val);
        resultIds.add(node.id);
      });
      phase = "done";
      const finalStep = snapshot(root, {
        title: { vi: `return [${result.join(", ")}] từ queue`, en: `return [${result.join(", ")}] from queue` },
        hlSet: new Set(resultIds), wordSet: new Set(visited), annotations: annotations(), codeLines: [28], codeBlock: 2,
        queueView: makeQueueView("return current layer"),
        vars: [{ name: "distance", value: distance }, { name: "queue", value: formatQueue() }, { name: "return", value: `[${result.join(", ")}]` }],
        note: { vi: `List comprehension lấy mọi node đang nằm trong queue của layer d=${k}.`, en: `The list comprehension returns every node currently in the d=${k} queue layer.` },
      });
      finalStep.distanceKView = makeDistanceKView();
      finalStep.final = true;
      steps.push(finalStep);
      return { input, answer: `[${result.join(",")}]`, steps };
    }

    size = queue.length;
    addStep({
      title: { vi: `size = len(queue) = ${size}`, en: `size = len(queue) = ${size}` },
      hlSet: new Set(queue.map((node) => node.id)), wordSet: new Set(visited), codeLines: [30],
      vars: [{ name: "size", value: size }, { name: "distance", value: distance }, { name: "queue", value: formatQueue() }], queueOperation: "lock current layer",
      note: { vi: `Chốt đúng ${size} node của layer d=${distance}; node append mới thuộc layer kế tiếp.`, en: `Lock exactly ${size} nodes from layer d=${distance}; newly appended nodes belong to the next layer.` },
    });

    for (let slot = 0; slot < size; slot++) {
      addStep({
        title: { vi: `for _: lượt ${slot + 1}/${size}`, en: `for _: iteration ${slot + 1}/${size}` },
        hlSet: new Set(queue.length ? [queue[0].id] : []), wordSet: new Set(visited), codeLines: [32],
        vars: [{ name: "_", value: slot }, { name: "size", value: size }, { name: "distance", value: distance }], queueOperation: "next node in layer",
        note: { vi: `Chuẩn bị pop node thứ ${slot + 1}/${size} của layer hiện tại.`, en: `Prepare to pop node ${slot + 1}/${size} from the current layer.` },
      });
      const node = queue.shift();
      currentNode = node;
      addStep({
        title: { vi: `node = queue.popleft() → ${node.val}`, en: `node = queue.popleft() → ${node.val}` },
        hlSet: new Set([node.id]), wordSet: new Set(visited), codeLines: [33],
        vars: [{ name: "node", value: node.val }, { name: "distance", value: distance }, { name: "queue", value: formatQueue() }], queueOperation: "popleft", popped: node.val,
        note: { vi: `Lấy node ${node.val} thuộc layer d=${distance}.`, en: `Pop node ${node.val} from layer d=${distance}.` },
      });

      const neighbors = [
        { relation: "left", node: node.left },
        { relation: "right", node: node.right },
        { relation: "parent", node: parent.get(node.id) },
      ];
      for (const candidate of neighbors) {
        inspectedNeighbor = null;
        addStep({
          title: { vi: `neighbor (${candidate.relation}) = ${candidate.node ? candidate.node.val : "None"}`, en: `neighbor (${candidate.relation}) = ${candidate.node ? candidate.node.val : "None"}` },
          hlSet: new Set([node.id].concat(candidate.node ? [candidate.node.id] : [])), wordSet: new Set(visited), codeLines: [36],
          vars: [{ name: "node", value: node.val }, { name: "neighbor", value: candidate.node ? candidate.node.val : "None" }, { name: "relation", value: candidate.relation }], queueOperation: "inspect neighbor",
          note: { vi: "Mỗi node có tối đa ba hướng đi: con trái, con phải và cha.", en: "Each node has up to three directions: left child, right child, and parent." },
        });
        const eligible = !!candidate.node && !visited.has(candidate.node.id);
        inspectedNeighbor = {
          relation: candidate.relation,
          node: candidate.node,
          eligible,
          reason: !candidate.node ? "none" : eligible ? "new" : "visited",
        };
        addStep({
          title: eligible
            ? { vi: `${candidate.node.val} != None và chưa visited → True`, en: `${candidate.node.val} is not None and unvisited → True` }
            : { vi: `${candidate.node ? candidate.node.val : "None"} hợp lệ và chưa visited → False`, en: `${candidate.node ? candidate.node.val : "None"} is valid and unvisited → False` },
          hlSet: new Set([node.id].concat(candidate.node ? [candidate.node.id] : [])), wordSet: new Set(visited), codeLines: [37],
          vars: [{ name: "neighbor", value: candidate.node ? candidate.node.val : "None" }, { name: "neighbor is not None", value: !!candidate.node }, { name: "neighbor not in visited", value: candidate.node ? !visited.has(candidate.node.id) : false }, { name: "condition", value: eligible }], queueOperation: eligible ? "accept neighbor" : "skip neighbor",
          note: eligible
            ? { vi: `${candidate.node.val} sẽ được đánh dấu trước khi enqueue.`, en: `${candidate.node.val} will be marked before it is enqueued.` }
            : { vi: candidate.node ? `${candidate.node.val} đã visited nên bỏ qua.` : "Neighbor là None nên bỏ qua.", en: candidate.node ? `${candidate.node.val} is already visited, so skip it.` : "The neighbor is None, so skip it." },
        });
        if (!eligible) continue;

        visited.add(candidate.node.id);
        distanceById.set(candidate.node.id, distance + 1);
        addStep({
          title: { vi: `visited.add(${candidate.node.val})`, en: `visited.add(${candidate.node.val})` },
          hlSet: new Set([node.id, candidate.node.id]), wordSet: new Set(visited), codeLines: [38],
          vars: [{ name: "visited", value: formatVisited() }, { name: "neighbor distance", value: distance + 1 }], queueOperation: "mark visited",
          note: { vi: "Đánh dấu trước khi append để node không thể vào queue lần thứ hai.", en: "Mark before appending so the node can never enter the queue twice." },
        });
        queue.push(candidate.node);
        addStep({
          title: { vi: `queue.append(${candidate.node.val})`, en: `queue.append(${candidate.node.val})` },
          hlSet: new Set([node.id, candidate.node.id]), wordSet: new Set(visited), codeLines: [39],
          vars: [{ name: "queue", value: formatQueue() }, { name: "appended layer", value: distance + 1 }], queueOperation: "append next layer", appended: candidate.node.val,
          note: { vi: `${candidate.node.val} được thêm vào cuối queue và thuộc layer d=${distance + 1}.`, en: `${candidate.node.val} is appended to the queue tail and belongs to layer d=${distance + 1}.` },
        });
      }
    }

    currentNode = null;
    inspectedNeighbor = null;
    const previousDistance = distance;
    distance += 1;
    size = null;
    addStep({
      title: { vi: `distance += 1: ${previousDistance} → ${distance}`, en: `distance += 1: ${previousDistance} → ${distance}` },
      hlSet: new Set(queue.map((node) => node.id)), wordSet: new Set(visited), codeLines: [41],
      vars: [{ name: "distance", value: distance }, { name: "queue", value: formatQueue() }], queueOperation: "advance to next layer",
      note: { vi: `Đã xử lý hết layer d=${previousDistance}; toàn bộ queue còn lại thuộc layer d=${distance}.`, en: `Layer d=${previousDistance} is complete; the entire remaining queue belongs to layer d=${distance}.` },
    });
  }

  phase = "done";
  const emptyStep = snapshot(root, {
    title: { vi: "return []", en: "return []" },
    wordSet: new Set(visited), annotations: annotations(), codeLines: [43], codeBlock: 2, queueView: makeQueueView("queue exhausted"),
    vars: [{ name: "distance", value: distance }, { name: "answer", value: "[]" }],
    note: { vi: "Cây không có node nào ở khoảng cách k.", en: "The tree has no node at distance k." },
  });
  emptyStep.distanceKView = makeDistanceKView();
  emptyStep.final = true;
  steps.push(emptyStep);
  return { input, answer: "[]", steps };
}

// ─── 250: Count Univalue Subtrees ───
function buildSteps250(input) {
  const root = parseTree(input);
  const steps = [];
  const callStack = [];
  const status = new Map();
  const allNodes = [];
  let count = 0;

  (function collect(node) {
    if (!node) return;
    allNodes.push(node);
    collect(node.left);
    collect(node.right);
  })(root);

  function statusRows() {
    return allNodes.map((node) => ({
      id: node.id,
      value: node.val,
      state: status.has(node.id) ? (status.get(node.id) ? "univalue" : "rejected") : "pending",
    }));
  }

  function addStep(options) {
    const current = options.current || null;
    const acceptedIds = allNodes.filter((node) => status.get(node.id) === true).map((node) => node.id);
    const annotations = {};
    for (const node of allNodes) {
      if (status.get(node.id) === true) annotations[node.id] = { labels: [{ label: "UNI", kind: "answer" }] };
      if (status.get(node.id) === false) annotations[node.id] = { labels: [{ label: "NOT UNI", kind: "reject" }] };
    }
    if (current) {
      annotations[current.id] = {
        labels: [
          ...(annotations[current.id]?.labels || []),
          { label: "CURRENT", kind: "current" },
        ],
      };
    }

    const step = snapshot(root, {
      title: options.title,
      hlSet: current ? new Set([current.id]) : undefined,
      wordSet: new Set(acceptedIds),
      annotations,
      codeLines: options.codeLines,
      vars: [
        { name: "count", value: count },
        { name: "node", value: current ? current.val : "None" },
        ...(options.vars || []),
      ],
      note: options.note,
    });
    step.univalue250View = {
      phase: options.phase,
      phaseIndex: options.phaseIndex,
      operation: options.operation,
      current: current ? { id: current.id, value: current.val } : null,
      stack: callStack.map((node) => ({ id: node.id, value: node.val })),
      statuses: statusRows(),
      left: options.left || null,
      right: options.right || null,
      formula: options.formula || null,
      decision: options.decision === undefined ? null : options.decision,
      countBefore: options.countBefore === undefined ? count : options.countBefore,
      countAfter: count,
      acceptedIds,
      answer: options.final ? count : null,
    };
    if (options.final) step.final = true;
    steps.push(step);
  }

  addStep({
    title: { vi: "Postorder: hỏi hai cây con trước", en: "Postorder: ask both children first" },
    phase: "descend", phaseIndex: 0, operation: "intro", codeLines: [5, 9, 10],
    vars: [{ name: "rule", value: "left UNI ∧ right UNI ∧ child values match" }],
    note: {
      vi: "Một subtree chỉ được kết luận sau khi biết kết quả của cả hai subtree con. Vì vậy ta duyệt postorder: trái → phải → node.",
      en: "A subtree can be classified only after both child subtrees return. Therefore use postorder: left → right → node.",
    },
  });

  function dfs(node) {
    if (!node) return true;
    callStack.push(node);
    addStep({
      title: { vi: `Vào node ${node.val}: đi xuống hai con`, en: `Enter node ${node.val}: descend into both children` },
      phase: "descend", phaseIndex: 0, operation: "enter", current: node, codeLines: [7, 9, 10],
      vars: [{ name: "stack", value: `[${callStack.map((item) => item.val).join(", ")}]` }],
      note: { vi: `Chưa thể biết subtree gốc ${node.val} có đồng nhất hay không cho tới khi hai con trả về.`, en: `The subtree rooted at ${node.val} cannot be classified until both children return.` },
    });

    const leftIsUni = dfs(node.left);
    const rightIsUni = dfs(node.right);
    const leftMatches = !node.left || node.left.val === node.val;
    const rightMatches = !node.right || node.right.val === node.val;
    const isUnivalue = leftIsUni && rightIsUni && leftMatches && rightMatches;
    const left = {
      exists: Boolean(node.left),
      value: node.left ? node.left.val : null,
      isUnivalue: leftIsUni,
      matches: leftMatches,
    };
    const right = {
      exists: Boolean(node.right),
      value: node.right ? node.right.val : null,
      isUnivalue: rightIsUni,
      matches: rightMatches,
    };
    const formula = `${leftIsUni ? "T" : "F"} ∧ ${rightIsUni ? "T" : "F"} ∧ ${leftMatches ? "T" : "F"} ∧ ${rightMatches ? "T" : "F"} = ${isUnivalue ? "T" : "F"}`;

    addStep({
      title: { vi: `Kiểm tra subtree tại ${node.val}`, en: `Evaluate the subtree at ${node.val}` },
      phase: "compare", phaseIndex: 1, operation: "evaluate", current: node, left, right, formula,
      decision: isUnivalue, codeLines: [9, 10, 11, 12, 13],
      vars: [
        { name: "left_is_uni", value: leftIsUni },
        { name: "right_is_uni", value: rightIsUni },
        { name: "children match", value: leftMatches && rightMatches },
      ],
      note: {
        vi: `Cần đủ 4 điều kiện: cây trái UNI, cây phải UNI, giá trị con trái khớp, giá trị con phải khớp. ${formula}.`,
        en: `All four conditions are required: left UNI, right UNI, left value matches, and right value matches. ${formula}.`,
      },
    });

    const countBefore = count;
    status.set(node.id, isUnivalue);
    if (isUnivalue) count += 1;
    addStep({
      title: isUnivalue
        ? { vi: `✓ Subtree ${node.val} đồng nhất → count = ${count}`, en: `✓ Subtree ${node.val} is univalue → count = ${count}` }
        : { vi: `✗ Subtree ${node.val} không đồng nhất`, en: `✗ Subtree ${node.val} is not univalue` },
      phase: "decide", phaseIndex: 2, operation: isUnivalue ? "count" : "reject", current: node,
      left, right, formula, decision: isUnivalue, countBefore,
      codeLines: isUnivalue ? [14, 15, 16] : [13, 16],
      vars: [
        { name: "return", value: isUnivalue },
        { name: "count change", value: isUnivalue ? `${countBefore} → ${count}` : `${count} (unchanged)` },
      ],
      note: isUnivalue
        ? { vi: `Tất cả node trong subtree này có cùng giá trị ${node.val}; tăng bộ đếm đúng một lần.`, en: `Every node in this subtree has value ${node.val}; increment the counter exactly once.` }
        : { vi: "Ít nhất một điều kiện sai, nên không tăng count và trả False về node cha.", en: "At least one condition failed, so do not increment count and return False to the parent." },
    });

    callStack.pop();
    return isUnivalue;
  }

  dfs(root);
  addStep({
    title: { vi: `Hoàn tất: ${count} univalue subtree`, en: `Complete: ${count} univalue subtrees` },
    phase: "done", phaseIndex: 3, operation: "done", codeLines: [17, 18], final: true,
    vars: [{ name: "answer", value: count }],
    note: { vi: `Mỗi node là gốc của đúng một subtree cần kiểm tra; tổng số subtree đồng nhất là ${count}.`, en: `Each node roots exactly one subtree to classify; ${count} of them are univalue.` },
  });
  return { input, answer: count, steps };
}

// ─── 298: Binary Tree Longest Consecutive Sequence ───
function buildSteps298(input) {
  const root = parseTree(input);
  const steps = [];
  const allNodes = [];
  const callStack = [];
  let longest = 0;
  let bestChain = [];

  (function collect(node) {
    if (!node) return;
    allNodes.push(node);
    collect(node.left);
    collect(node.right);
  })(root);
  if (allNodes.some((node) => !Number.isFinite(node.val))) {
    throw new Error("Every tree value must be a finite number.");
  }

  function addStep(options) {
    const current = options.current || null;
    const parent = options.parent || null;
    const chain = Array.isArray(options.chain) ? options.chain : [];
    const annotations = {};
    for (const node of bestChain) {
      annotations[node.id] = { labels: [{ label: "BEST", kind: "answer" }] };
    }
    for (const node of chain) {
      annotations[node.id] = {
        labels: [
          ...(annotations[node.id]?.labels || []),
          { label: "CHAIN", kind: "chain" },
        ],
      };
    }
    if (parent) {
      annotations[parent.id] = {
        labels: [
          ...(annotations[parent.id]?.labels || []),
          { label: "PARENT", kind: "parent" },
        ],
      };
    }
    if (current) {
      annotations[current.id] = {
        labels: [
          ...(annotations[current.id]?.labels || []),
          { label: "CURRENT", kind: "current" },
        ],
      };
    }

    const step = snapshot(root, {
      title: options.title,
      hlSet: new Set(current ? [current.id] : []),
      wordSet: new Set(bestChain.map((node) => node.id)),
      annotations,
      codeLines: [options.codeLine],
      vars: [
        { name: "node", value: current ? current.val : "None" },
        { name: "parent_val", value: parent ? parent.val : "-inf" },
        { name: "length", value: options.currentLength === undefined ? 0 : options.currentLength },
        { name: "longest", value: longest },
        ...(options.vars || []),
      ],
      note: options.note,
    });
    step.longestConsecutive298View = {
      phase: options.phase,
      phaseIndex: options.phaseIndex,
      operation: options.operation,
      current: current ? { id: current.id, value: current.val } : null,
      parent: parent ? { id: parent.id, value: parent.val } : null,
      side: options.side || null,
      relation: options.relation || null,
      expectedValue: parent ? parent.val + 1 : null,
      incomingLength: options.incomingLength === undefined ? null : options.incomingLength,
      currentLength: options.currentLength === undefined ? 0 : options.currentLength,
      longestBefore: options.longestBefore === undefined ? longest : options.longestBefore,
      longest,
      chain: chain.map((node) => ({ id: node.id, value: node.val })),
      bestChain: bestChain.map((node) => ({ id: node.id, value: node.val })),
      stack: callStack.map((frame) => ({ id: frame.node.id, value: frame.node.val, length: frame.length })),
      next: options.next ? { id: options.next.id, value: options.next.val } : null,
      answer: options.final ? longest : null,
      final: Boolean(options.final),
    };
    step.final = Boolean(options.final);
    steps.push(step);
  }

  addStep({
    title: { vi: "Khởi tạo longest = 0", en: "Initialize longest = 0" },
    phase: "initialize", phaseIndex: 0, operation: "initialize", codeLine: 3,
    note: { vi: "longest lưu độ dài chuỗi liên tiếp tốt nhất đã gặp trên mọi đường đi từ cha xuống con.", en: "longest stores the best consecutive parent-to-child chain length seen anywhere in the tree." },
  });
  addStep({
    title: root ? { vi: `Gọi dfs từ root ${root.val}`, en: `Call dfs from root ${root.val}` } : { vi: "Gọi dfs với root rỗng", en: "Call dfs with an empty root" },
    phase: "recurse", phaseIndex: 1, operation: "start-dfs", codeLine: 16, current: root,
    next: root,
    note: { vi: "Root không có cha nên nhận parent_val = -∞ và length = 0; nó sẽ bắt đầu một chuỗi mới dài 1.", en: "The root has no parent, so it receives parent_val = -∞ and length = 0; it starts a new chain of length 1." },
  });

  function dfs(node, parentVal, incomingLength, chainBefore, parent, side) {
    if (!node) {
      addStep({
        title: { vi: `node ${side || "root"} = None`, en: `${side || "root"} node = None` },
        phase: "recurse", phaseIndex: 1, operation: "null-check", codeLine: 6,
        parent, side, chain: chainBefore, incomingLength, currentLength: incomingLength, relation: "null",
        note: { vi: "Nhánh rỗng không thể kéo dài chuỗi hiện tại.", en: "An empty branch cannot extend the current chain." },
      });
      addStep({
        title: { vi: "return khỏi nhánh rỗng", en: "Return from the empty branch" },
        phase: "recurse", phaseIndex: 1, operation: "return-null", codeLine: 7,
        parent, side, chain: chainBefore, incomingLength, currentLength: incomingLength, relation: "null",
        note: { vi: "Quay về frame cha và tiếp tục nhánh còn lại.", en: "Return to the parent frame and continue with its other branch." },
      });
      return;
    }

    callStack.push({ node, length: incomingLength });
    addStep({
      title: { vi: `Vào node ${node.val}`, en: `Enter node ${node.val}` },
      phase: "recurse", phaseIndex: 1, operation: "enter", codeLine: 6,
      current: node, parent, side, chain: chainBefore, incomingLength, currentLength: incomingLength,
      vars: [{ name: "stack", value: `[${callStack.map((frame) => frame.node.val).join(", ")}]` }],
      note: parent
        ? { vi: `Nhận length = ${incomingLength} từ parent ${parent.val}; kiểm tra ${node.val} có bằng ${parent.val} + 1 hay không.`, en: `Receive length = ${incomingLength} from parent ${parent.val}; check whether ${node.val} equals ${parent.val} + 1.` }
        : { vi: "Đây là root, nên luôn bắt đầu một chuỗi mới.", en: "This is the root, so it always starts a new chain." },
    });

    const continues = Boolean(parent) && node.val === parentVal + 1;
    const relation = parent ? (continues ? "continues" : "breaks") : "root";
    addStep({
      title: parent
        ? { vi: `Kiểm tra ${node.val} == ${parentVal} + 1`, en: `Check ${node.val} == ${parentVal} + 1` }
        : { vi: `Root ${node.val} không có parent`, en: `Root ${node.val} has no parent` },
      phase: "compare", phaseIndex: 1, operation: "compare", codeLine: 8,
      current: node, parent, side, chain: chainBefore, incomingLength, currentLength: incomingLength, relation,
      vars: [{ name: "continues?", value: continues }],
      note: continues
        ? { vi: `${node.val} đúng bằng ${parentVal + 1}; chuỗi được nối dài.`, en: `${node.val} is exactly ${parentVal + 1}; extend the chain.` }
        : parent
          ? { vi: `${node.val} khác ${parentVal + 1}; chuỗi từ parent bị đứt và phải bắt đầu lại tại node này.`, en: `${node.val} is not ${parentVal + 1}; the parent chain breaks and restarts at this node.` }
          : { vi: "Root là phần tử đầu tiên của một chuỗi mới.", en: "The root is the first value of a new chain." },
    });

    const currentLength = continues ? incomingLength + 1 : 1;
    const chain = continues ? [...chainBefore, node] : [node];
    callStack[callStack.length - 1].length = currentLength;
    addStep({
      title: continues
        ? { vi: `length += 1 → ${currentLength}`, en: `length += 1 → ${currentLength}` }
        : { vi: "Reset length = 1", en: "Reset length = 1" },
      phase: "compare", phaseIndex: 1, operation: continues ? "extend" : "reset", codeLine: continues ? 9 : 11,
      current: node, parent, side, chain, incomingLength, currentLength, relation,
      note: continues
        ? { vi: `Chuỗi hiện tại là ${chain.map((item) => item.val).join(" → ")} và có độ dài ${currentLength}.`, en: `The current chain is ${chain.map((item) => item.val).join(" → ")} with length ${currentLength}.` }
        : { vi: `Chuỗi mới bắt đầu tại ${node.val}, nên length trở về 1.`, en: `A new chain starts at ${node.val}, so length resets to 1.` },
    });

    const longestBefore = longest;
    if (currentLength > longest) {
      longest = currentLength;
      bestChain = [...chain];
    }
    addStep({
      title: currentLength > longestBefore
        ? { vi: `Cập nhật longest: ${longestBefore} → ${longest}`, en: `Update longest: ${longestBefore} → ${longest}` }
        : { vi: `Giữ longest = ${longest}`, en: `Keep longest = ${longest}` },
      phase: "update", phaseIndex: 2, operation: currentLength > longestBefore ? "update-longest" : "keep-longest", codeLine: 12,
      current: node, parent, side, chain, incomingLength, currentLength, relation, longestBefore,
      note: currentLength > longestBefore
        ? { vi: `Chuỗi ${chain.map((item) => item.val).join(" → ")} là kỷ lục mới.`, en: `Chain ${chain.map((item) => item.val).join(" → ")} is the new record.` }
        : { vi: `Độ dài ${currentLength} chưa vượt kỷ lục ${longest}.`, en: `Length ${currentLength} does not beat the record ${longest}.` },
    });

    addStep({
      title: node.left ? { vi: `DFS trái tới ${node.left.val}`, en: `DFS left to ${node.left.val}` } : { vi: "DFS trái tới None", en: "DFS left to None" },
      phase: "recurse", phaseIndex: 3, operation: "recurse-left", codeLine: 13,
      current: node, parent, side: "left", chain, incomingLength, currentLength, relation, next: node.left,
      note: { vi: `Truyền parent_val = ${node.val} và length = ${currentLength} cho con trái.`, en: `Pass parent_val = ${node.val} and length = ${currentLength} to the left child.` },
    });
    dfs(node.left, node.val, currentLength, chain, node, "left");

    addStep({
      title: node.right ? { vi: `DFS phải tới ${node.right.val}`, en: `DFS right to ${node.right.val}` } : { vi: "DFS phải tới None", en: "DFS right to None" },
      phase: "recurse", phaseIndex: 3, operation: "recurse-right", codeLine: 14,
      current: node, parent, side: "right", chain, incomingLength, currentLength, relation, next: node.right,
      note: { vi: `Truyền cùng state của node ${node.val} cho con phải; kết quả từ nhánh trái không làm thay đổi length của nhánh phải.`, en: `Pass the same state from node ${node.val} to the right child; the left branch does not change the right branch's length.` },
    });
    dfs(node.right, node.val, currentLength, chain, node, "right");
    callStack.pop();
  }

  dfs(root, Number.NEGATIVE_INFINITY, 0, [], null, "root");
  addStep({
    title: { vi: `Trả về longest = ${longest}`, en: `Return longest = ${longest}` },
    phase: "done", phaseIndex: 4, operation: "return", codeLine: 17, final: true,
    chain: bestChain, currentLength: longest,
    vars: [{ name: "answer", value: longest }, { name: "best chain", value: `[${bestChain.map((node) => node.val).join(", ")}]` }],
    note: bestChain.length
      ? { vi: `Chuỗi cha → con dài nhất là ${bestChain.map((node) => node.val).join(" → ")}, độ dài ${longest}.`, en: `The longest parent-to-child consecutive chain is ${bestChain.map((node) => node.val).join(" → ")}, length ${longest}.` }
      : { vi: "Cây rỗng nên độ dài bằng 0.", en: "The tree is empty, so the length is 0." },
  });
  return { input, answer: longest, steps };
}

// ─── 156: Binary Tree Upside Down ───
function buildSteps156(input) {
  const root = parseTree(input);
  const steps = [];
  const callStack = [];
  const rotated = [];

  function toLevelOrder(node) {
    if (!node) return [];
    const values = [];
    const queue = [node];
    while (queue.length) {
      const current = queue.shift();
      if (!current) {
        values.push(null);
        continue;
      }
      values.push(current.val);
      queue.push(current.left, current.right);
    }
    while (values.length && values[values.length - 1] === null) values.pop();
    return values;
  }

  const originalValues = toLevelOrder(root);

  function addStep(treeRoot, options) {
    const step = snapshot(treeRoot, {
      title: options.title,
      hlSet: options.highlightIds ? new Set(options.highlightIds) : undefined,
      wordSet: options.completedIds ? new Set(options.completedIds) : undefined,
      codeLines: options.codeLines,
      vars: options.vars,
      note: options.note,
    });
    step.upsideDown156View = {
      phase: options.phase,
      phaseIndex: options.phaseIndex,
      operation: options.operation,
      current: options.current ?? null,
      pivot: options.pivot || null,
      stack: callStack.slice(),
      rotated: rotated.slice(),
      originalValues: originalValues.slice(),
      currentValues: toLevelOrder(treeRoot),
      newRoot: options.newRoot ?? null,
    };
    if (options.final) step.final = true;
    steps.push(step);
  }

  addStep(root, {
    title: { vi: "Quy tắc lật cây", en: "The upside-down rule" },
    phase: "intro", phaseIndex: 0, operation: "explain",
    codeLines: [2, 3],
    vars: [
      { name: "old left", value: "new parent" },
      { name: "old right", value: "new left child" },
      { name: "old parent", value: "new right child" },
    ],
    note: {
      vi: "Đi xuống nhánh trái đến node cuối, rồi quay lui. Mỗi lần quay lui, bộ ba [con trái, cha, con phải] được nối lại theo cùng một quy tắc.",
      en: "Descend to the last node on the left, then unwind. Each return rewires the trio [left child, parent, right child] with the same rule.",
    },
  });

  if (!root) {
    addStep(null, {
      title: { vi: "Cây rỗng → trả về None", en: "Empty tree → return None" },
      phase: "done", phaseIndex: 3, operation: "done", newRoot: null,
      codeLines: [3, 4], vars: [{ name: "answer", value: "[]" }], final: true,
      note: { vi: "Không có node nào cần lật.", en: "There are no nodes to rotate." },
    });
    return { input, answer: [], steps };
  }

  function turn(node) {
    callStack.push(node.val);
    if (!node.left) {
      addStep(root, {
        title: { vi: `Chạm đáy tại ${node.val}: đây là gốc mới`, en: `Base case at ${node.val}: this is the new root` },
        phase: "base", phaseIndex: 1, operation: "base", current: node.val, newRoot: node.val,
        highlightIds: [node.id], codeLines: [3, 4],
        vars: [{ name: "root", value: node.val }, { name: "new_root", value: node.val }],
        note: { vi: `${node.val} không có con trái, nên đệ quy dừng và trả node này làm gốc mới.`, en: `${node.val} has no left child, so recursion stops and returns it as the new root.` },
      });
      callStack.pop();
      return node;
    }

    addStep(root, {
      title: { vi: `Đi trái: ${node.val} → ${node.left.val}`, en: `Descend left: ${node.val} → ${node.left.val}` },
      phase: "descend", phaseIndex: 0, operation: "descend", current: node.val,
      highlightIds: [node.id, node.left.id], codeLines: [5],
      vars: [{ name: "call", value: `turn(${node.left.val})` }, { name: "stack", value: `[${callStack.join(", ")}]` }],
      note: { vi: "Chưa đổi cạnh nào. Ta phải tìm gốc mới ở cuối nhánh trái trước.", en: "No edge changes yet. First find the new root at the end of the left spine." },
    });

    const oldLeft = node.left;
    const oldRight = node.right;
    const newRoot = turn(oldLeft);
    const pivot = {
      parent: node.val,
      parentId: node.id,
      left: oldLeft.val,
      leftId: oldLeft.id,
      right: oldRight ? oldRight.val : null,
      rightId: oldRight ? oldRight.id : null,
    };

    addStep(newRoot, {
      title: { vi: `Quay lui tới ${node.val}: chuẩn bị đổi 3 cạnh`, en: `Unwind to ${node.val}: prepare three edge changes` },
      phase: "rewire", phaseIndex: 2, operation: "prepare", current: node.val, pivot, newRoot: newRoot.val,
      highlightIds: [oldLeft.id, node.id].concat(oldRight ? [oldRight.id] : []), codeLines: [6, 7, 8, 9],
      vars: [
        { name: "new parent", value: oldLeft.val },
        { name: "new left", value: oldRight ? oldRight.val : "None" },
        { name: "new right", value: node.val },
      ],
      note: { vi: `Đặt ${oldRight ? oldRight.val : "None"} bên trái ${oldLeft.val}, đặt ${node.val} bên phải ${oldLeft.val}, rồi xóa hai cạnh cũ từ ${node.val}.`, en: `Put ${oldRight ? oldRight.val : "None"} on ${oldLeft.val}'s left, put ${node.val} on its right, then clear ${node.val}'s two old edges.` },
    });

    oldLeft.left = oldRight;
    oldLeft.right = node;
    node.left = null;
    node.right = null;
    rotated.push(node.val);

    addStep(newRoot, {
      title: { vi: `Đã lật: ${oldLeft.val} có trái=${oldRight ? oldRight.val : "None"}, phải=${node.val}`, en: `Rotated: ${oldLeft.val} now has left=${oldRight ? oldRight.val : "None"}, right=${node.val}` },
      phase: "rewire", phaseIndex: 2, operation: "rewired", current: oldLeft.val, pivot, newRoot: newRoot.val,
      highlightIds: [oldLeft.id, node.id].concat(oldRight ? [oldRight.id] : []),
      completedIds: [oldLeft.id, node.id].concat(oldRight ? [oldRight.id] : []), codeLines: [6, 7, 8, 9],
      vars: [{ name: "new_root", value: newRoot.val }, { name: "rotated parents", value: `[${rotated.join(", ")}]` }],
      note: { vi: `Cụm ${oldLeft.val} ← [${oldRight ? oldRight.val : "None"}, ${node.val}] đã hoàn tất. Tiếp tục quay lui lên một tầng.`, en: `The ${oldLeft.val} ← [${oldRight ? oldRight.val : "None"}, ${node.val}] cluster is complete. Continue unwinding one level.` },
    });

    callStack.pop();
    return newRoot;
  }

  const finalRoot = turn(root);
  const answer = toLevelOrder(finalRoot);
  const answerText = answer.map((value) => value === null ? "null" : value).join(", ");
  addStep(finalRoot, {
    title: { vi: `Hoàn tất: gốc mới = ${finalRoot.val}`, en: `Complete: new root = ${finalRoot.val}` },
    phase: "done", phaseIndex: 3, operation: "done", current: finalRoot.val, newRoot: finalRoot.val,
    completedIds: finalRoot ? treeToVizNodes(finalRoot).map((node) => node.id) : [], codeLines: [10],
    vars: [{ name: "answer", value: `[${answerText}]` }], final: true,
    note: { vi: `Mỗi node được đổi cạnh đúng một lần. Cây kết quả theo level-order là [${answerText}].`, en: `Every node is rewired once. The result in level order is [${answerText}].` },
  });
  return { input, answer, steps };
}

// ─── 337: House Robber III ───
function buildSteps337(input) {
  const root = parseTree(input);
  const steps = [];
  const computed = new Map(); // nodeId → { rob, skip }

  // Annotate every already-computed node with its (rob, skip) directly on the
  // tree so the DP values visibly bubble up from the leaves to the root.
  function decorate(step, currentId, sourceIds) {
    const sources = new Set(sourceIds || []);
    for (const node of step.tree.nodes) {
      if (node.isNull) continue;
      const state = computed.get(node.id);
      // Keep the circle clean (just the house value) and show the DP pair as a
      // compact label underneath so nothing overlaps inside the node.
      if (state) node.sub = `rob ${state.rob} · skip ${state.skip}`;
      if (node.id === currentId) node.hl = true;
      if (sources.has(node.id)) node.isWord = true; // reuse the green ring for source children
    }
    return step;
  }

  const intro = snapshot(root, {
    title: { vi: "House Robber III · DP trên cây", en: "House Robber III · tree DP" },
    codeLines: [2, 3],
    vars: [
      { name: "state mỗi nút", value: "(rob, skip)" },
      { name: "rob", value: "cướp nút này" },
      { name: "skip", value: "bỏ nút này" },
    ],
    note: {
      vi: "Mỗi nút trả về 2 giá trị: rob = tiền lớn nhất nếu CƯỚP nút này, skip = tiền lớn nhất nếu BỎ nút này. Vì không được cướp 2 nhà nối trực tiếp, ta tính từ lá lên gốc (postorder).",
      en: "Each node returns 2 values: rob = max money if we ROB this node, skip = max money if we SKIP it. Since two directly-linked houses cannot both be robbed, compute from leaves up to the root (postorder).",
    },
  });
  decorate(intro, null, null);
  steps.push(intro);

  function dfs(node) {
    if (!node) return [0, 0];
    const [lr, ls] = dfs(node.left);
    const [rr, rs] = dfs(node.right);
    const rob = node.val + ls + rs;
    const bestLeft = Math.max(lr, ls);
    const bestRight = Math.max(rr, rs);
    const skip = bestLeft + bestRight;
    computed.set(node.id, { rob, skip });

    const sourceIds = [];
    if (node.left) sourceIds.push(node.left.id);
    if (node.right) sourceIds.push(node.right.id);

    const step = snapshot(root, {
      title: { vi: `Nút ${node.val}: rob=${rob}, skip=${skip}`, en: `Node ${node.val}: rob=${rob}, skip=${skip}` },
      hlSet: new Set([node.id]),
      codeLines: [8, 9],
      vars: [
        { name: "node.val", value: node.val },
        { name: "rob = val + skip(L) + skip(R)", value: `${node.val} + ${ls} + ${rs} = ${rob}` },
        { name: "skip = max(L) + max(R)", value: `${bestLeft} + ${bestRight} = ${skip}` },
        { name: "trả về (rob, skip)", value: `(${rob}, ${skip})` },
      ],
      note: {
        vi: `CƯỚP ${node.val}: bắt buộc bỏ 2 con → ${node.val} + skip(trái)=${ls} + skip(phải)=${rs} = ${rob}. BỎ ${node.val}: mỗi con tự do chọn tốt hơn → max(trái)=${bestLeft} + max(phải)=${bestRight} = ${skip}.`,
        en: `ROB ${node.val}: must skip both children → ${node.val} + skip(left)=${ls} + skip(right)=${rs} = ${rob}. SKIP ${node.val}: each child picks its own best → max(left)=${bestLeft} + max(right)=${bestRight} = ${skip}.`,
      },
    });
    decorate(step, node.id, sourceIds);
    steps.push(step);
    return [rob, skip];
  }

  const [r, s] = dfs(root);
  const answer = Math.max(r, s);
  const finalStep = snapshot(root, {
    title: { vi: `Đáp án = max(${r}, ${s}) = ${answer}`, en: `Answer = max(${r}, ${s}) = ${answer}` },
    hlSet: root ? new Set([root.id]) : undefined,
    codeLines: [11],
    vars: [
      { name: "root rob", value: r },
      { name: "root skip", value: s },
      { name: "answer", value: answer },
    ],
    note: {
      vi: `Tại gốc, lấy phương án tốt hơn: max(rob=${r}, skip=${s}) = ${answer}. Đây là số tiền lớn nhất cướp được.`,
      en: `At the root, take the better option: max(rob=${r}, skip=${s}) = ${answer}. This is the maximum money that can be robbed.`,
    },
  });
  decorate(finalStep, root ? root.id : null, null);
  finalStep.final = true;
  steps.push(finalStep);
  return { input, answer, steps };
}

// ─── 116: Populating Next Right Pointers in Each Node ───
function buildSteps116(input) {
  const root = parseTree(input); const steps = [];
  steps.push(snapshot(root, {
    title: { vi: "Nối con trỏ next mỗi tầng", en: "Populate next pointers per level" },
    codeLines: [2, 3], vars: [{ name: "rule", value: "next = node to the right, else null" }],
    note: { vi: `Mỗi nút có con trỏ next trỏ tới nút bên PHẢI cùng tầng; nút phải nhất → null. Duyệt BFS theo tầng để nối.`, en: `Each node's next points to the node to its RIGHT on the same level; rightmost → null. BFS by level to connect.` },
  }));
  const chains = [];
  if (root) {
    let queue = [root]; const visited = new Set(); let lvl = 0;
    while (queue.length) {
      const chainStr = queue.map((n) => n.val).join(" → ") + " → null";
      chains.push(chainStr); queue.forEach((n) => visited.add(n.id));
      steps.push(snapshot(root, { title: { vi: `Tầng ${lvl}: ${chainStr}`, en: `Level ${lvl}: ${chainStr}` }, hlSet: new Set(queue.map((n) => n.id)), wordSet: new Set(visited), codeLines: [4, 5, 6], vars: [{ name: "level", value: lvl }, { name: "next chain", value: chainStr }], note: { vi: `Nối next lần lượt các nút tầng ${lvl} từ trái sang phải, cuối cùng → null.`, en: `Link next across level ${lvl} nodes left to right, last → null.` } }));
      const next = []; for (const n of queue) { if (n.left) next.push(n.left); if (n.right) next.push(n.right); } queue = next; lvl++;
    }
  }
  const fs = snapshot(root, { title: { vi: `Hoàn tất`, en: `Done` }, vars: [{ name: "answer", value: "next pointers set" }], note: { vi: `Đã nối next cho mọi tầng:\n${chains.join("\n")}`, en: `next pointers set for all levels:\n${chains.join("\n")}` } }); fs.final = true; steps.push(fs);
  return { input, answer: chains.join(" | "), steps };
}

// ─── 103: Binary Tree Zigzag Level Order Traversal ───
function buildSteps103(input) {
  const root = parseTree(input); const steps = []; const result = [];
  steps.push(snapshot(root, {
    title: { vi: "Zigzag Level Order", en: "Zigzag Level Order" },
    codeLines: [2, 3], vars: [{ name: "rule", value: "alternate L→R, R→L" }],
    note: { vi: `BFS theo tầng, nhưng ĐẢO chiều xen kẽ: tầng 0 trái→phải, tầng 1 phải→trái, tầng 2 trái→phải...`, en: `BFS by level, but ALTERNATE direction: level 0 left→right, level 1 right→left, level 2 left→right...` },
  }));
  if (root) {
    let queue = [root]; const visited = new Set(); let lvl = 0;
    while (queue.length) {
      const vals = queue.map((n) => n.val);
      const ordered = lvl % 2 === 0 ? vals.slice() : vals.slice().reverse();
      result.push(ordered); queue.forEach((n) => visited.add(n.id));
      steps.push(snapshot(root, { title: { vi: `Tầng ${lvl} (${lvl % 2 === 0 ? "→" : "←"}): [${ordered.join(",")}]`, en: `Level ${lvl} (${lvl % 2 === 0 ? "→" : "←"}): [${ordered.join(",")}]` }, hlSet: new Set(queue.map((n) => n.id)), wordSet: new Set(visited), codeLines: [4, 5, 6], vars: [{ name: "level", value: lvl }, { name: "direction", value: lvl % 2 === 0 ? "left→right" : "right→left" }, { name: "row", value: `[${ordered.join(",")}]` }], note: { vi: `Tầng ${lvl} đọc theo chiều ${lvl % 2 === 0 ? "trái→phải" : "phải→trái"}.`, en: `Level ${lvl} read ${lvl % 2 === 0 ? "left→right" : "right→left"}.` } }));
      const next = []; for (const n of queue) { if (n.left) next.push(n.left); if (n.right) next.push(n.right); } queue = next; lvl++;
    }
  }
  const fs = snapshot(root, { title: { vi: `Kết quả: ${JSON.stringify(result)}`, en: `Result: ${JSON.stringify(result)}` }, vars: [{ name: "answer", value: JSON.stringify(result) }], note: { vi: `Zigzag hoàn tất.`, en: `Zigzag complete.` } }); fs.final = true; steps.push(fs);
  return { input, answer: JSON.stringify(result), steps };
}

// ─── 103 Approach 2: deque + level%2, fully line-by-line ───
function buildSteps103v2(input) {
  const root = parseTree(input);
  const steps = [];
  const result = [];
  // Declared early so snap() can always report the queue, even for the
  // very first steps (before "queue = deque()" has run, it's just "n/a").
  let queue = null;

  function snap(opts) {
    const vars = [...(opts.vars || [])];
    const hasQueueVar = vars.some((v) => v.name === "queue");
    if (!hasQueueVar) {
      vars.push({ name: "queue", value: queue === null ? "n/a (not created yet)" : `[${queue.map((n) => n.val).join(", ")}]` });
    }
    steps.push(snapshot(root, Object.assign({}, opts, { vars, codeBlock: 2 })));
  }

  // Line 3: if not root:
  const hasRoot = !!root;
  snap({
    title: { vi: `if not root → ${!hasRoot}`, en: `if not root → ${!hasRoot}` },
    codeLines: [3],
    vars: [{ name: "root", value: hasRoot ? root.val : "None" }],
    note: hasRoot
      ? { vi: "root tồn tại → not root = False, bỏ qua return sớm.", en: "root exists → not root = False, skip the early return." }
      : { vi: "root = None → not root = True, sẽ return [] ngay.", en: "root = None → not root = True, will return [] immediately." },
  });

  if (!hasRoot) {
    // Line 4: return []
    const fs0 = snapshot(root, {
      title: { vi: "return []", en: "return []" },
      codeLines: [4],
      codeBlock: 2,
      vars: [{ name: "answer", value: "[]" }, { name: "queue", value: "n/a (not created yet)" }],
      note: {
        vi: "Cây rỗng → trả về [] ngay, không cần BFS.",
        en: "Empty tree → return [] immediately, no BFS needed.",
      },
    });
    fs0.final = true;
    steps.push(fs0);
    return { input, answer: "[]", steps };
  }

  // Line 5: queue = collections.deque()
  queue = [];
  snap({
    title: { vi: "queue = collections.deque()", en: "queue = collections.deque()" },
    codeLines: [5],
    vars: [{ name: "queue", value: "[]" }],
    note: {
      vi: "Tạo queue rỗng để BFS theo tầng.",
      en: "Create an empty queue for level-by-level BFS.",
    },
  });

  // Line 6: queue.append(root)
  queue.push(root);
  snap({
    title: { vi: `queue.append(root) → queue=[${root.val}]`, en: `queue.append(root) → queue=[${root.val}]` },
    hlSet: new Set([root.id]),
    codeLines: [6],
    vars: [{ name: "queue", value: `[${queue.map((n) => n.val).join(", ")}]` }],
    note: {
      vi: `Đẩy root=${root.val} vào queue. queue = [${queue.map((n) => n.val).join(", ")}].`,
      en: `Push root=${root.val} into the queue. queue = [${queue.map((n) => n.val).join(", ")}].`,
    },
  });

  // Line 7: level = 0
  let level = 0;
  snap({
    title: { vi: "level = 0", en: "level = 0" },
    hlSet: new Set(queue.map((n) => n.id)),
    codeLines: [7],
    vars: [{ name: "level", value: level }, { name: "queue", value: `[${queue.map((n) => n.val).join(", ")}]` }],
    note: {
      vi: "level đếm số tầng đã xử lý — dùng để quyết định chiều đọc (chẵn: trái→phải, lẻ: phải→trái).",
      en: "level counts processed levels — used to decide the reading direction (even: left→right, odd: right→left).",
    },
  });

  // Line 8: result = []
  snap({
    title: { vi: "result = []", en: "result = []" },
    hlSet: new Set(queue.map((n) => n.id)),
    codeLines: [8],
    vars: [{ name: "result", value: "[]" }],
    note: {
      vi: "result sẽ chứa danh sách các tầng, mỗi tầng là 1 list giá trị.",
      en: "result will hold the list of levels, each level being a list of values.",
    },
  });

  const visited = new Set();

  while (queue.length > 0) {
    // Line 9: while queue:
    snap({
      title: { vi: `while queue → True (queue=[${queue.map((n) => n.val).join(", ")}])`, en: `while queue → True (queue=[${queue.map((n) => n.val).join(", ")}])` },
      hlSet: new Set(queue.map((n) => n.id)),
      wordSet: new Set(visited),
      codeLines: [9],
      vars: [{ name: "queue", value: `[${queue.map((n) => n.val).join(", ")}]` }, { name: "level", value: level }],
      note: {
        vi: "queue không rỗng → còn tầng để xử lý.",
        en: "queue is not empty → there is still a level to process.",
      },
    });

    // Line 10: size = len(queue)
    const size = queue.length;
    snap({
      title: { vi: `size = len(queue) = ${size}`, en: `size = len(queue) = ${size}` },
      hlSet: new Set(queue.map((n) => n.id)),
      wordSet: new Set(visited),
      codeLines: [10],
      vars: [{ name: "size", value: size }],
      note: {
        vi: `size = ${size} — chốt số node CỦA TẦNG NÀY trước khi bắt đầu thêm node tầng sau vào queue.`,
        en: `size = ${size} — lock in how many nodes belong to THIS level before next-level nodes get appended.`,
      },
    });

    // Line 11: lst = []
    const lst = [];
    snap({
      title: { vi: "lst = []", en: "lst = []" },
      hlSet: new Set(queue.map((n) => n.id)),
      wordSet: new Set(visited),
      codeLines: [11],
      vars: [{ name: "lst", value: "[]" }],
      note: {
        vi: "lst sẽ chứa giá trị các node của tầng hiện tại, theo thứ tự trái→phải (chưa đảo).",
        en: "lst will hold this level's node values, in left→right order (not yet reversed).",
      },
    });

    for (let i = 0; i < size; i++) {
      // Line 12: for _ in range(size):
      snap({
        title: { vi: `for _=${i} (range(${size}))`, en: `for _=${i} (range(${size}))` },
        hlSet: new Set(queue.map((n) => n.id)),
        wordSet: new Set(visited),
        codeLines: [12],
        vars: [{ name: "iteration", value: `${i + 1}/${size}` }, { name: "queue", value: `[${queue.map((n) => n.val).join(", ")}]` }],
        note: {
          vi: `Vòng lặp thứ ${i + 1}/${size} để xử lý đúng ${size} node của tầng này.`,
          en: `Iteration ${i + 1}/${size} to process exactly ${size} nodes of this level.`,
        },
      });

      // Line 13: node = queue.popleft()
      const node = queue.shift();
      visited.add(node.id);
      snap({
        title: { vi: `node = queue.popleft() → node=${node.val}`, en: `node = queue.popleft() → node=${node.val}` },
        hlSet: new Set([node.id]),
        wordSet: new Set(visited),
        codeLines: [13],
        vars: [{ name: "node", value: node.val }, { name: "queue (after pop)", value: `[${queue.map((n) => n.val).join(", ")}]` }],
        note: {
          vi: `Lấy node đầu queue: ${node.val}. queue còn lại = [${queue.map((n) => n.val).join(", ")}].`,
          en: `Pop the front of the queue: ${node.val}. Remaining queue = [${queue.map((n) => n.val).join(", ")}].`,
        },
      });

      // Line 14: lst.append(node.val)
      lst.push(node.val);
      snap({
        title: { vi: `lst.append(${node.val}) → lst=[${lst.join(", ")}]`, en: `lst.append(${node.val}) → lst=[${lst.join(", ")}]` },
        hlSet: new Set([node.id]),
        wordSet: new Set(visited),
        codeLines: [14],
        vars: [{ name: "lst", value: `[${lst.join(", ")}]` }],
        note: {
          vi: `Thêm giá trị ${node.val} vào lst. lst = [${lst.join(", ")}].`,
          en: `Add value ${node.val} to lst. lst = [${lst.join(", ")}].`,
        },
      });

      // Line 15: if node.left:
      const hasLeft = !!node.left;
      snap({
        title: { vi: `if node.left → ${hasLeft}`, en: `if node.left → ${hasLeft}` },
        hlSet: new Set([node.id]),
        wordSet: new Set(visited),
        codeLines: [15],
        vars: [{ name: "node.left", value: hasLeft ? node.left.val : "None" }],
        note: hasLeft
          ? { vi: `node.left = ${node.left.val} → sẽ thêm vào queue.`, en: `node.left = ${node.left.val} → will be added to the queue.` }
          : { vi: "node.left = None → không có gì để thêm.", en: "node.left = None → nothing to add." },
      });

      if (hasLeft) {
        // Line 16: queue.append(node.left)
        queue.push(node.left);
        snap({
          title: { vi: `queue.append(node.left) → queue=[${queue.map((n) => n.val).join(", ")}]`, en: `queue.append(node.left) → queue=[${queue.map((n) => n.val).join(", ")}]` },
          hlSet: new Set([node.left.id]),
          wordSet: new Set(visited),
          codeLines: [16],
          vars: [{ name: "queue", value: `[${queue.map((n) => n.val).join(", ")}]` }],
          note: {
            vi: `Đẩy con trái (${node.left.val}) vào queue cho tầng kế tiếp.`,
            en: `Push the left child (${node.left.val}) into the queue for the next level.`,
          },
        });
      }

      // Line 17: if node.right:
      const hasRight = !!node.right;
      snap({
        title: { vi: `if node.right → ${hasRight}`, en: `if node.right → ${hasRight}` },
        hlSet: new Set([node.id]),
        wordSet: new Set(visited),
        codeLines: [17],
        vars: [{ name: "node.right", value: hasRight ? node.right.val : "None" }],
        note: hasRight
          ? { vi: `node.right = ${node.right.val} → sẽ thêm vào queue.`, en: `node.right = ${node.right.val} → will be added to the queue.` }
          : { vi: "node.right = None → không có gì để thêm.", en: "node.right = None → nothing to add." },
      });

      if (hasRight) {
        // Line 18: queue.append(node.right)
        queue.push(node.right);
        snap({
          title: { vi: `queue.append(node.right) → queue=[${queue.map((n) => n.val).join(", ")}]`, en: `queue.append(node.right) → queue=[${queue.map((n) => n.val).join(", ")}]` },
          hlSet: new Set([node.right.id]),
          wordSet: new Set(visited),
          codeLines: [18],
          vars: [{ name: "queue", value: `[${queue.map((n) => n.val).join(", ")}]` }],
          note: {
            vi: `Đẩy con phải (${node.right.val}) vào queue cho tầng kế tiếp.`,
            en: `Push the right child (${node.right.val}) into the queue for the next level.`,
          },
        });
      }
    }

    // Line 19: if level % 2 == 0:
    const evenLevel = level % 2 === 0;
    snap({
      title: { vi: `if level % 2 == 0 → ${evenLevel} (level=${level})`, en: `if level % 2 == 0 → ${evenLevel} (level=${level})` },
      hlSet: new Set(queue.map((n) => n.id)),
      wordSet: new Set(visited),
      codeLines: [19],
      vars: [{ name: "level", value: level }, { name: "level % 2", value: level % 2 }, { name: "lst", value: `[${lst.join(", ")}]` }],
      note: evenLevel
        ? { vi: `level=${level} chẵn → giữ nguyên thứ tự trái→phải.`, en: `level=${level} is even → keep left→right order.` }
        : { vi: `level=${level} lẻ → cần đảo ngược lst.`, en: `level=${level} is odd → lst needs to be reversed.` },
    });

    if (evenLevel) {
      // Line 20: result.append(lst)
      result.push([...lst]);
      snap({
        title: { vi: `result.append(lst) → +[${lst.join(", ")}]`, en: `result.append(lst) → +[${lst.join(", ")}]` },
        hlSet: new Set(queue.map((n) => n.id)),
        wordSet: new Set(visited),
        codeLines: [20],
        vars: [{ name: "result", value: JSON.stringify(result) }],
        note: {
          vi: `Thêm lst (giữ nguyên chiều) vào result. result = ${JSON.stringify(result)}.`,
          en: `Append lst (unchanged direction) to result. result = ${JSON.stringify(result)}.`,
        },
      });
    } else {
      // Line 22: result.append(lst[::-1])
      const reversed = [...lst].reverse();
      result.push(reversed);
      snap({
        title: { vi: `result.append(lst[::-1]) → +[${reversed.join(", ")}]`, en: `result.append(lst[::-1]) → +[${reversed.join(", ")}]` },
        hlSet: new Set(queue.map((n) => n.id)),
        wordSet: new Set(visited),
        codeLines: [22],
        vars: [{ name: "lst[::-1]", value: `[${reversed.join(", ")}]` }, { name: "result", value: JSON.stringify(result) }],
        note: {
          vi: `Đảo ngược lst thành [${reversed.join(", ")}] rồi thêm vào result. result = ${JSON.stringify(result)}.`,
          en: `Reverse lst to [${reversed.join(", ")}] then append to result. result = ${JSON.stringify(result)}.`,
        },
      });
    }

    // Line 23: level += 1
    const oldLevel = level;
    level++;
    snap({
      title: { vi: `level += 1 → level=${level}`, en: `level += 1 → level=${level}` },
      hlSet: new Set(queue.map((n) => n.id)),
      wordSet: new Set(visited),
      codeLines: [23],
      vars: [{ name: "level (before)", value: oldLevel }, { name: "level (after)", value: level }],
      note: {
        vi: `Chuyển sang tầng kế tiếp: level = ${level}.`,
        en: `Move to the next level: level = ${level}.`,
      },
    });
  }

  // Final while check → False
  snap({
    title: { vi: "while queue → False", en: "while queue → False" },
    wordSet: new Set(visited),
    codeLines: [9],
    vars: [{ name: "queue", value: "[]" }],
    note: {
      vi: "queue rỗng → đã xử lý hết mọi tầng. Thoát vòng lặp.",
      en: "queue is empty → every level has been processed. Exit the loop.",
    },
  });

  // Line 24: return result
  const answer = JSON.stringify(result);
  const fs = snapshot(root, {
    title: { vi: `return result = ${answer}`, en: `return result = ${answer}` },
    wordSet: new Set(visited),
    codeLines: [24],
    codeBlock: 2,
    vars: [{ name: "answer", value: answer }],
    note: {
      vi: `Kết quả zigzag cuối cùng: ${answer}.`,
      en: `Final zigzag result: ${answer}.`,
    },
  });
  fs.final = true;
  steps.push(fs);

  return { input, answer, steps };
}

// ─── 314: Binary Tree Vertical Order Traversal ───
function buildSteps314(input) {
  const root = parseTree(input);
  const steps = [];
  const allNodes = [];
  const columns = new Map();
  const positionById = new Map();
  const visited = new Set();
  let queue = [];
  let current = null;
  let currentCol = null;
  let currentRow = null;
  let minCol = 0;
  let maxCol = 0;

  (function collect(node) {
    if (!node) return;
    allNodes.push(node);
    collect(node.left);
    collect(node.right);
  })(root);
  if (allNodes.some((node) => !Number.isFinite(node.val))) {
    throw new Error("Every tree value must be a finite number.");
  }

  function columnRows() {
    const keys = [...columns.keys()].sort((a, b) => a - b);
    return keys.map((col) => ({ col, values: [...columns.get(col)] }));
  }

  function addStep(options) {
    const active = options.current === undefined ? current : options.current;
    const annotations = {};
    for (const [id, position] of positionById) {
      annotations[id] = { labels: [{ label: `C${position.col}`, kind: "column" }] };
    }
    for (const item of queue) {
      annotations[item.node.id] = {
        labels: [
          ...(annotations[item.node.id]?.labels || []),
          { label: "QUEUE", kind: "queue" },
        ],
      };
    }
    if (active) {
      annotations[active.id] = {
        labels: [
          ...(annotations[active.id]?.labels || []),
          { label: "CURRENT", kind: "current" },
        ],
      };
    }

    const step = snapshot(root, {
      title: options.title,
      hlSet: new Set(active ? [active.id] : []),
      wordSet: new Set(visited),
      annotations,
      codeLines: [options.codeLine],
      vars: [
        { name: "node", value: active ? active.val : "None" },
        { name: "column", value: options.col === undefined ? (currentCol === null ? "—" : currentCol) : options.col },
        { name: "min_col", value: minCol },
        { name: "max_col", value: maxCol },
        { name: "queue", value: `[${queue.map((item) => `(${item.node.val},${item.col})`).join(", ")}]` },
        ...(options.vars || []),
      ],
      note: options.note,
    });
    step.verticalOrder314View = {
      phase: options.phase,
      phaseIndex: options.phaseIndex,
      operation: options.operation,
      current: active ? { id: active.id, value: active.val } : null,
      currentCol: options.col === undefined ? currentCol : options.col,
      currentRow: options.row === undefined ? currentRow : options.row,
      queue: queue.map((item) => ({ id: item.node.id, value: item.node.val, col: item.col, row: item.row })),
      columns: columnRows(),
      minCol,
      maxCol,
      visitedIds: [...visited],
      childSide: options.childSide || null,
      childExists: options.childExists === undefined ? null : options.childExists,
      child: options.child ? { id: options.child.id, value: options.child.val } : null,
      childCol: options.childCol === undefined ? null : options.childCol,
      childRow: options.childRow === undefined ? null : options.childRow,
      appendedValue: options.appendedValue === undefined ? null : options.appendedValue,
      result: options.final ? columnRows().map((entry) => entry.values) : null,
      final: Boolean(options.final),
    };
    step.final = Boolean(options.final);
    steps.push(step);
  }

  addStep({
    title: root ? { vi: `Root ${root.val} khác None`, en: `Root ${root.val} is not None` } : { vi: "Root = None", en: "Root = None" },
    phase: "initialize", phaseIndex: 0, operation: "check-root", codeLine: 3, current: root,
    note: root
      ? { vi: "Cây không rỗng nên bắt đầu BFS theo cột.", en: "The tree is non-empty, so start column-aware BFS." }
      : { vi: "Cây rỗng không có cột nào để trả về.", en: "An empty tree has no columns to return." },
  });
  if (!root) {
    addStep({
      title: { vi: "Trả về []", en: "Return []" },
      phase: "done", phaseIndex: 4, operation: "return-empty", codeLine: 4, current: null, final: true,
      vars: [{ name: "answer", value: "[]" }],
      note: { vi: "Không có node nên vertical order là mảng rỗng.", en: "There are no nodes, so the vertical order is empty." },
    });
    return { input, answer: "[]", steps };
  }

  addStep({
    title: { vi: "Tạo map columns rỗng", en: "Create an empty columns map" },
    phase: "initialize", phaseIndex: 0, operation: "initialize-columns", codeLine: 6, current: null,
    note: { vi: "Mỗi key là số cột; value là danh sách node theo thứ tự BFS.", en: "Each key is a column number; its value is the nodes in BFS order." },
  });
  queue = [{ node: root, col: 0, row: 0 }];
  positionById.set(root.id, { col: 0, row: 0 });
  addStep({
    title: { vi: `Queue bắt đầu với (${root.val}, 0)`, en: `Queue starts with (${root.val}, 0)` },
    phase: "initialize", phaseIndex: 0, operation: "initialize-queue", codeLine: 7, current: root, col: 0, row: 0,
    note: { vi: "Root luôn nằm ở cột 0. Queue lưu cả node, cột và hàng để visualization dễ theo dõi.", en: "The root is always in column 0. The visual queue tracks node, column, and row." },
  });
  minCol = 0;
  maxCol = 0;
  addStep({
    title: { vi: "Khởi tạo min_col = max_col = 0", en: "Initialize min_col = max_col = 0" },
    phase: "initialize", phaseIndex: 0, operation: "initialize-bounds", codeLine: 8, current: root, col: 0, row: 0,
    note: { vi: "Hai biên giúp đọc kết quả trái → phải mà không cần sort các key.", en: "The two bounds let us read left to right without sorting map keys." },
  });

  while (queue.length) {
    addStep({
      title: { vi: `Queue có ${queue.length} phần tử`, en: `Queue has ${queue.length} item(s)` },
      phase: "bfs", phaseIndex: 1, operation: "while-check", codeLine: 9, current: null,
      vars: [{ name: "queue length", value: queue.length }],
      note: { vi: "BFS lấy node theo thứ tự trên → dưới và trái → phải trong cùng một hàng.", en: "BFS removes nodes top to bottom and left to right within the same row." },
    });

    const item = queue.shift();
    current = item.node;
    currentCol = item.col;
    currentRow = item.row;
    addStep({
      title: { vi: `popleft → node ${current.val}, cột ${currentCol}`, en: `popleft → node ${current.val}, column ${currentCol}` },
      phase: "bfs", phaseIndex: 1, operation: "dequeue", codeLine: 10, col: currentCol, row: currentRow,
      note: { vi: `Node ${current.val} ở hàng ${currentRow}, cột ${currentCol}; đây là node tiếp theo cần ghi vào map.`, en: `Node ${current.val} is at row ${currentRow}, column ${currentCol}; it is the next node written to the map.` },
    });

    if (!columns.has(currentCol)) columns.set(currentCol, []);
    columns.get(currentCol).push(current.val);
    visited.add(current.id);
    addStep({
      title: { vi: `Thêm ${current.val} vào columns[${currentCol}]`, en: `Append ${current.val} to columns[${currentCol}]` },
      phase: "group", phaseIndex: 2, operation: "append-column", codeLine: 11, col: currentCol, row: currentRow, appendedValue: current.val,
      vars: [{ name: `columns[${currentCol}]`, value: `[${columns.get(currentCol).join(", ")}]` }],
      note: { vi: `Danh sách cột ${currentCol} giữ nguyên thứ tự BFS, nên không cần sort node bên trong cột.`, en: `Column ${currentCol} preserves BFS order, so nodes inside it never need sorting.` },
    });

    const oldMin = minCol;
    minCol = Math.min(minCol, currentCol);
    addStep({
      title: { vi: `min_col = min(${oldMin}, ${currentCol}) = ${minCol}`, en: `min_col = min(${oldMin}, ${currentCol}) = ${minCol}` },
      phase: "group", phaseIndex: 2, operation: "update-min", codeLine: 12, col: currentCol, row: currentRow,
      note: { vi: "Ghi nhớ cột trái nhất đã gặp.", en: "Remember the leftmost column seen so far." },
    });
    const oldMax = maxCol;
    maxCol = Math.max(maxCol, currentCol);
    addStep({
      title: { vi: `max_col = max(${oldMax}, ${currentCol}) = ${maxCol}`, en: `max_col = max(${oldMax}, ${currentCol}) = ${maxCol}` },
      phase: "group", phaseIndex: 2, operation: "update-max", codeLine: 13, col: currentCol, row: currentRow,
      note: { vi: "Ghi nhớ cột phải nhất đã gặp.", en: "Remember the rightmost column seen so far." },
    });

    addStep({
      title: current.left ? { vi: `Kiểm tra con trái: có node ${current.left.val}`, en: `Check left child: node ${current.left.val} exists` } : { vi: "Kiểm tra con trái: None", en: "Check left child: None" },
      phase: "enqueue", phaseIndex: 3, operation: "check-left", codeLine: 14, col: currentCol, row: currentRow,
      childSide: "left", childExists: Boolean(current.left), child: current.left, childCol: currentCol - 1, childRow: currentRow + 1,
      note: current.left
        ? { vi: `Con trái đi lệch một cột sang trái: ${currentCol} - 1 = ${currentCol - 1}.`, en: `A left child moves one column left: ${currentCol} - 1 = ${currentCol - 1}.` }
        : { vi: "Không có con trái nên không enqueue.", en: "There is no left child to enqueue." },
    });
    if (current.left) {
      queue.push({ node: current.left, col: currentCol - 1, row: currentRow + 1 });
      positionById.set(current.left.id, { col: currentCol - 1, row: currentRow + 1 });
      addStep({
        title: { vi: `Enqueue trái (${current.left.val}, ${currentCol - 1})`, en: `Enqueue left (${current.left.val}, ${currentCol - 1})` },
        phase: "enqueue", phaseIndex: 3, operation: "enqueue-left", codeLine: 15, col: currentCol, row: currentRow,
        childSide: "left", childExists: true, child: current.left, childCol: currentCol - 1, childRow: currentRow + 1,
        note: { vi: "Thêm vào cuối queue để các node cùng hàng vẫn giữ thứ tự trái → phải.", en: "Append to the queue tail so same-row nodes stay left-to-right." },
      });
    }

    addStep({
      title: current.right ? { vi: `Kiểm tra con phải: có node ${current.right.val}`, en: `Check right child: node ${current.right.val} exists` } : { vi: "Kiểm tra con phải: None", en: "Check right child: None" },
      phase: "enqueue", phaseIndex: 3, operation: "check-right", codeLine: 16, col: currentCol, row: currentRow,
      childSide: "right", childExists: Boolean(current.right), child: current.right, childCol: currentCol + 1, childRow: currentRow + 1,
      note: current.right
        ? { vi: `Con phải đi lệch một cột sang phải: ${currentCol} + 1 = ${currentCol + 1}.`, en: `A right child moves one column right: ${currentCol} + 1 = ${currentCol + 1}.` }
        : { vi: "Không có con phải nên không enqueue.", en: "There is no right child to enqueue." },
    });
    if (current.right) {
      queue.push({ node: current.right, col: currentCol + 1, row: currentRow + 1 });
      positionById.set(current.right.id, { col: currentCol + 1, row: currentRow + 1 });
      addStep({
        title: { vi: `Enqueue phải (${current.right.val}, ${currentCol + 1})`, en: `Enqueue right (${current.right.val}, ${currentCol + 1})` },
        phase: "enqueue", phaseIndex: 3, operation: "enqueue-right", codeLine: 17, col: currentCol, row: currentRow,
        childSide: "right", childExists: true, child: current.right, childCol: currentCol + 1, childRow: currentRow + 1,
        note: { vi: "Con phải được thêm sau con trái, bảo toàn tie-break trái → phải trong cùng hàng/cột.", en: "The right child is appended after the left child, preserving the same-row left-to-right tie-break." },
      });
    }
  }

  current = null;
  currentCol = null;
  currentRow = null;
  addStep({
    title: { vi: "Queue rỗng → kết thúc BFS", en: "Queue is empty → BFS complete" },
    phase: "bfs", phaseIndex: 1, operation: "while-stop", codeLine: 9, current: null,
    note: { vi: "Mọi node đã được ghi vào đúng cột theo thứ tự BFS.", en: "Every node has been written to its column in BFS order." },
  });

  const result = [];
  for (let col = minCol; col <= maxCol; col += 1) result.push([...(columns.get(col) || [])]);
  addStep({
    title: { vi: `Trả về ${JSON.stringify(result)}`, en: `Return ${JSON.stringify(result)}` },
    phase: "done", phaseIndex: 4, operation: "return", codeLine: 18, current: null, final: true,
    vars: [{ name: "answer", value: JSON.stringify(result) }],
    note: { vi: `Đọc liên tục từ cột ${minCol} tới ${maxCol}: trái → phải.`, en: `Read continuously from column ${minCol} through ${maxCol}: left to right.` },
  });
  return { input, answer: JSON.stringify(result), steps };
}

// ─── 297: Serialize and Deserialize Binary Tree ───
function buildSteps297(input) {
  const root = parseTree(input); const steps = []; const tokens = [];
  steps.push(snapshot(root, {
    title: { vi: "Serialize (preorder + null)", en: "Serialize (preorder + null)" },
    codeLines: [2, 3], vars: [{ name: "result", value: "" }],
    note: { vi: `SERIALIZE: duyệt preorder, ghi giá trị nút, ghi '#' cho null. Chuỗi này đủ để khôi phục cây.`, en: `SERIALIZE: preorder traversal, write node value, write '#' for null. This string is enough to rebuild the tree.` },
  }));
  function ser(node) {
    if (!node) {
      tokens.push("#");
      steps.push(snapshot(root, { title: { vi: `null → '#'`, en: `null → '#'` }, codeLines: [4, 5], vars: [{ name: "serialized", value: tokens.join(",") }], note: { vi: `Gặp null → ghi '#'.`, en: `Reached null → write '#'.` } }));
      return;
    }
    tokens.push(String(node.val));
    steps.push(snapshot(root, { title: { vi: `Ghi ${node.val}`, en: `Write ${node.val}` }, hlSet: new Set([node.id]), codeLines: [6, 7], vars: [{ name: "node", value: node.val }, { name: "serialized", value: tokens.join(",") }], note: { vi: `Ghi giá trị ${node.val}, rồi đệ quy con trái → con phải.`, en: `Write value ${node.val}, then recurse left → right.` } }));
    ser(node.left); ser(node.right);
  }
  ser(root);
  const serialized = tokens.join(",");
  const fs = snapshot(root, { title: { vi: `Chuỗi: ${serialized}`, en: `String: ${serialized}` }, vars: [{ name: "answer", value: serialized }], note: { vi: `DESERIALIZE: đọc token theo thứ tự; '#' → null, số → tạo nút rồi đệ quy dựng con trái, con phải. Khôi phục lại đúng cây ban đầu.`, en: `DESERIALIZE: read tokens in order; '#' → null, number → create node then recursively build left, right. Rebuilds the exact original tree.` } }); fs.final = true; steps.push(fs);
  return { input, answer: serialized, steps };
}

// ─── 987: Vertical Order Traversal of a Binary Tree ───
// Difference from 314: within the same (col, row), nodes are ordered by VALUE.
function buildSteps987(input) {
  const root = parseTree(input);
  const steps = [];
  // gather (col, row, val, id)
  const entries = [];
  (function dfs(node, row, col) {
    if (!node) return;
    entries.push({ row, col, val: node.val, id: node.id });
    dfs(node.left, row + 1, col - 1);
    dfs(node.right, row + 1, col + 1);
  })(root, 0, 0);

  const colsMap = () => {
    const m = {};
    for (const e of entries) {
      if (!(e.col in m)) m[e.col] = [];
      m[e.col].push(e);
    }
    return m;
  };
  const summaryStr = () => {
    const m = colsMap();
    return Object.keys(m).map(Number).sort((a, b) => a - b)
      .map((c) => `col${c}:[${m[c].map((e) => e.val).join(",")}]`).join("  ");
  };

  steps.push(snapshot(root, {
    title: { vi: "Gán (hàng, cột) cho mỗi nút", en: "Assign (row, col) to each node" },
    codeLines: [3, 4],
    vars: [{ name: "root col", value: 0 }],
    note: {
      vi:
        "Gốc ở cột 0, con trái cột-1, con phải cột+1; hàng tăng dần khi xuống.\n" +
        "Gom theo cột (trái→phải). Trong cùng cột: sắp theo HÀNG, và nếu CÙNG hàng thì theo GIÁ TRỊ tăng dần (đây là điểm khác 314).",
      en:
        "Root at col 0, left child col-1, right child col+1; row increases going down.\n" +
        "Group by column (left→right). Within a column: sort by ROW, and if SAME row, by VALUE ascending (this is the difference from 314).",
    },
  }));

  // Show assignment per node in DFS order
  const assigned = [];
  for (const e of entries) {
    assigned.push(e);
    steps.push(snapshot(root, {
      title: { vi: `Nút ${e.val}: (hàng ${e.row}, cột ${e.col})`, en: `Node ${e.val}: (row ${e.row}, col ${e.col})` },
      hlSet: new Set([e.id]),
      codeLines: [5, 6, 7],
      vars: [
        { name: "node", value: e.val },
        { name: "row", value: e.row },
        { name: "col", value: e.col },
      ],
      note: {
        vi: `Nút ${e.val} có vị trí (hàng=${e.row}, cột=${e.col}). Lưu vào nhóm cột ${e.col}.`,
        en: `Node ${e.val} is at (row=${e.row}, col=${e.col}). Add it to column ${e.col}'s group.`,
      },
    }));
  }

  // Sort within columns and build result
  const m = colsMap();
  const sortedCols = Object.keys(m).map(Number).sort((a, b) => a - b);
  const result = [];
  for (const c of sortedCols) {
    const group = [...m[c]].sort((a, b) => (a.row - b.row) || (a.val - b.val));
    const vals = group.map((e) => e.val);
    result.push(vals);
    steps.push(snapshot(root, {
      title: { vi: `Cột ${c} → [${vals.join(", ")}]`, en: `Column ${c} → [${vals.join(", ")}]` },
      hlSet: new Set(group.map((e) => e.id)),
      codeLines: [8, 9],
      vars: [
        { name: "column", value: c },
        { name: "sorted (row, value)", value: `[${vals.join(", ")}]` },
        { name: "result so far", value: JSON.stringify(result) },
      ],
      note: {
        vi: `Sắp các nút cột ${c} theo (hàng, giá trị): [${vals.join(", ")}].`,
        en: `Sort column ${c}'s nodes by (row, value): [${vals.join(", ")}].`,
      },
    }));
  }

  const fs = snapshot(root, {
    title: { vi: `Kết quả: ${JSON.stringify(result)}`, en: `Result: ${JSON.stringify(result)}` },
    codeLines: [10],
    vars: [{ name: "answer", value: JSON.stringify(result) }],
    note: {
      vi: `Duyệt theo cột dọc (tie-break bằng giá trị): ${JSON.stringify(result)}. Tổng cột: ${summaryStr()}.`,
      en: `Vertical order traversal (value tie-break): ${JSON.stringify(result)}. Columns: ${summaryStr()}.`,
    },
  });
  fs.final = true;
  steps.push(fs);

  return { input, answer: result, steps };
}

// ─── 110: Balanced Binary Tree ───
function buildSteps110(input) {
  const root = parseTree(input);
  const steps = [];
  let answer = true;
  function height(node) {
    if (!node) return 0;
    const lh = height(node.left);
    if (lh === -1) return -1;
    const rh = height(node.right);
    if (rh === -1) return -1;
    const bal = Math.abs(lh - rh) <= 1;
    if (!bal) {
      answer = false;
      steps.push(snapshot(root, { title: { vi: `Node ${node.val}: |${lh}-${rh}|>1 → mất cân bằng`, en: `Node ${node.val}: |${lh}-${rh}|>1 → unbalanced` }, hlSet: new Set([node.id]), codeLines: [8, 9], vars: [{ name: "node", value: node.val }, { name: "leftH", value: lh }, { name: "rightH", value: rh }], note: { vi: `Chênh lệch chiều cao 2 cây con > 1 → cây KHÔNG cân bằng.`, en: `Height difference of the two subtrees > 1 → tree is NOT balanced.` } }));
      return -1;
    }
    steps.push(snapshot(root, { title: { vi: `Node ${node.val}: height=${1 + Math.max(lh, rh)} (|${lh}-${rh}|≤1)`, en: `Node ${node.val}: height=${1 + Math.max(lh, rh)} (|${lh}-${rh}|≤1)` }, hlSet: new Set([node.id]), codeLines: [4, 5, 6, 7, 10], vars: [{ name: "node", value: node.val }, { name: "leftH", value: lh }, { name: "rightH", value: rh }, { name: "height", value: 1 + Math.max(lh, rh) }], note: { vi: `Cây con cân bằng. Chiều cao = 1 + max(${lh},${rh}) = ${1 + Math.max(lh, rh)}.`, en: `Subtree balanced. Height = 1 + max(${lh},${rh}) = ${1 + Math.max(lh, rh)}.` } }));
    return 1 + Math.max(lh, rh);
  }
  steps.push(snapshot(root, { title: { vi: "Kiểm tra cân bằng (post-order)", en: "Check balance (post-order)" }, codeLines: [3], vars: [], note: { vi: "Tính chiều cao mỗi cây con; trả -1 nếu mất cân bằng. |leftH - rightH| ≤ 1 tại mọi node.", en: "Compute each subtree height; return -1 if unbalanced. |leftH - rightH| ≤ 1 at every node." } }));
  height(root);
  const fs = snapshot(root, { title: { vi: `Đáp án: ${answer}`, en: `Answer: ${answer}` }, codeLines: [11], vars: [{ name: "answer", value: answer }], note: { vi: answer ? "Mọi node đều cân bằng → True." : "Có node mất cân bằng → False.", en: answer ? "Every node is balanced → True." : "A node is unbalanced → False." } });
  fs.final = true; steps.push(fs);
  return { input, answer, steps };
}

// ─── 113: Path Sum II ───
function buildSteps113(input, params) {
  const root = parseTree(input);
  const target = params && params.target !== undefined ? Number(params.target) : 22;
  const steps = [];
  const result = [];
  function dfs(node, remaining, path) {
    if (!node) return;
    path.push(node.val);
    remaining -= node.val;
    const leaf = !node.left && !node.right;
    if (leaf && remaining === 0) {
      result.push([...path]);
      steps.push(snapshot(root, { title: { vi: `Lá ${node.val}, tổng khớp → lưu [${path.join(",")}]`, en: `Leaf ${node.val}, sum matches → save [${path.join(",")}]` }, hlSet: new Set([node.id]), codeLines: [6, 7], vars: [{ name: "path", value: `[${path.join(",")}]` }, { name: "result", value: JSON.stringify(result) }], note: { vi: `Đến lá và tổng còn lại = 0 → đường đi hợp lệ.`, en: `Reached a leaf with remaining sum 0 → valid path.` } }));
    } else {
      steps.push(snapshot(root, { title: { vi: `Node ${node.val}: còn thiếu ${remaining}`, en: `Node ${node.val}: remaining ${remaining}` }, hlSet: new Set([node.id]), codeLines: [4, 5, 8, 9], vars: [{ name: "node", value: node.val }, { name: "remaining", value: remaining }, { name: "path", value: `[${path.join(",")}]` }], note: { vi: `Trừ ${node.val} khỏi target. Đệ quy con trái/phải.`, en: `Subtract ${node.val} from target. Recurse left/right.` } }));
      dfs(node.left, remaining, path);
      dfs(node.right, remaining, path);
    }
    path.pop();
  }
  steps.push(snapshot(root, { title: { vi: `Tìm đường root→lá có tổng = ${target}`, en: `Find root→leaf paths summing to ${target}` }, codeLines: [3], vars: [{ name: "target", value: target }], note: { vi: "DFS backtracking: cộng dồn giá trị, khi tới lá và tổng khớp thì lưu đường đi.", en: "Backtracking DFS: accumulate values; at a leaf whose sum matches, save the path." } }));
  dfs(root, target, []);
  const fs = snapshot(root, { title: { vi: `Kết quả: ${JSON.stringify(result)}`, en: `Result: ${JSON.stringify(result)}` }, codeLines: [10], vars: [{ name: "answer", value: JSON.stringify(result) }], note: { vi: `Mọi đường root→lá có tổng = ${target}.`, en: `All root→leaf paths summing to ${target}.` } });
  fs.final = true; steps.push(fs);
  return { input, answer: result, steps };
}

// ─── 437: Path Sum III ───
function buildSteps437(input, params = {}, options = {}) {
  const root = parseTreeEssentialsInput(input, {
    allowEmpty: true,
    minValue: -1000000000,
    maxValue: 1000000000,
    maxNodes: 31,
  });
  const target = Number(params.target ?? 8);
  if (!Number.isInteger(target) || target < -1000000000 || target > 1000000000) {
    throw new Error("targetSum must be an integer from -1000000000 to 1000000000");
  }
  const listMode = options.collectPaths === true;
  const codeLine = listMode
    ? { rule: 16, init: 6, enter: 10, null: 12, add: 15, lookup: 19, store: 21, left: 23, right: 24, backtrack: 26, returned: 29, done: 32 }
    : { rule: 14, init: 6, enter: 8, null: 10, add: 12, lookup: 14, store: 16, left: 18, right: 19, backtrack: 21, returned: 23, done: 25 };

  const steps = [];
  const callStack = [];
  const pathNodes = [];
  const pathPrefixes = [];
  const prefixCount = new Map([[0, 1]]);
  const prefixSources = new Map([[0, [{ nodeId: null, pathIndex: -1, label: "before root" }]]]);
  const foundPaths = [];
  let answer = 0;

  const phaseIndex = (phase) => {
    if (["rule", "init", "enter", "null"].includes(phase)) return 0;
    if (phase === "add") return 1;
    if (["need", "lookup"].includes(phase)) return 2;
    if (["store", "call-left", "call-right"].includes(phase)) return 3;
    return 4;
  };
  const stages = [
    { vi: "Vào DFS", en: "Enter DFS" },
    { vi: "Cộng node", en: "Add node" },
    { vi: "Tìm prefix cần", en: "Find needed prefix" },
    { vi: "Duyệt hai con", en: "Visit children" },
    { vi: "Backtrack", en: "Backtrack" },
  ];
  const mapEntries = () => [...prefixCount.entries()]
    .filter(([, count]) => count > 0)
    .sort((a, b) => a[0] - b[0])
    .map(([sum, count]) => ({
      sum,
      count,
      sources: (prefixSources.get(sum) || []).map((source) => source.label),
      ...(listMode ? { positions: (prefixSources.get(sum) || []).map((source) => source.pathIndex) } : {}),
    }));
  const pathState = () => pathNodes.map((node, index) => ({
    id: node.id,
    value: node.val,
    prefix: pathPrefixes[index],
    current: index === pathNodes.length - 1,
  }));
  const stackState = () => callStack.map((frame) => ({
    value: frame.node ? frame.node.val : "None",
    side: frame.side,
    incoming: frame.incoming,
    running: frame.running,
    stage: frame.stage,
  }));
  const annotationsFor = (current, matches) => {
    const annotations = {};
    if (current) annotations[current.id] = { label: "CURRENT", kind: "ps437-current" };
    const matchingIds = new Set((matches || []).flatMap((match) => match.ids));
    if (matchingIds.size) {
      const matchingNodes = pathNodes.filter((node) => matchingIds.has(node.id));
      if (matchingNodes[0]) annotations[matchingNodes[0].id] = { label: "PATH START", kind: "ps437-match" };
      if (current) annotations[current.id] = { label: `PATH END · +${matches.length}`, kind: "ps437-match" };
    }
    return annotations;
  };
  const addStep = ({
    phase, event, title, note, line, current = null, running = null, needed = null,
    matches = [], added = 0, subtreeCount = null, final = false,
  }) => {
    const matchIds = new Set(matches.flatMap((match) => match.ids));
    const activePathIds = new Set(pathNodes.map((node) => node.id));
    const highlightIds = new Set(current ? [current.id] : []);
    const treeStep = snapshot(root, {
      title,
      hlSet: highlightIds,
      wordSet: matchIds.size ? matchIds : activePathIds,
      annotations: annotationsFor(current, matches),
      codeLines: line ? [line] : [],
      codeBlock: listMode ? 2 : 1,
      vars: [
        { name: "curr_sum", value: running ?? "—" },
        { name: "needed", value: needed ?? "—" },
        { name: listMode ? "positions" : "prefix", value: listMode
          ? `{${mapEntries().map((entry) => `${entry.sum}:[${entry.positions.join(",")}]`).join(", ")}}`
          : `{${mapEntries().map((entry) => `${entry.sum}:${entry.count}`).join(", ")}}` },
        { name: listMode ? "result" : "answer", value: listMode ? JSON.stringify(foundPaths.map((path) => path.values)) : answer },
      ],
      note,
    });
    treeStep.pathSumIIIView = {
      problemId: 437,
      approach: listMode ? 2 : 1,
      stages,
      stage: phaseIndex(phase),
      phase,
      event,
      target,
      current: current ? { id: current.id, value: current.val } : null,
      running,
      needed,
      added,
      subtreeCount,
      matches: matches.map((match) => ({
        values: [...match.values],
        ids: [...match.ids],
        from: match.from,
      })),
      path: pathState(),
      prefixEntries: mapEntries(),
      stack: stackState(),
      foundPaths: foundPaths.map((path) => ({ values: [...path.values], from: path.from, end: path.end })),
      resultPaths: foundPaths.map((path) => [...path.values]),
      answer,
    };
    treeStep.final = final;
    steps.push(treeStep);
  };

  addStep({
    phase: "rule",
    event: "rule",
    title: { vi: "Biến path sum thành hiệu hai prefix", en: "Turn a path sum into two prefix sums" },
    note: {
      vi: `Tại node hiện tại, cần một prefix cũ = curr_sum − target. Mỗi lần prefix cũ xuất hiện trên đường từ root sẽ tạo một path có tổng ${target}.`,
      en: `At the current node, we need an old prefix = curr_sum − target. Every occurrence of that old prefix on the root path creates one path summing to ${target}.`,
    },
    line: codeLine.rule,
  });
  addStep({
    phase: "init",
    event: "init-map",
    title: listMode ? { vi: "positions[0] = [-1]", en: "positions[0] = [-1]" } : { vi: "prefix[0] = 1", en: "prefix[0] = 1" },
    note: listMode
      ? { vi: "Vị trí -1 nằm trước root, để cắt được path bắt đầu ngay tại root.", en: "Position -1 sits before the root so a path beginning at the root can be sliced out." }
      : { vi: "Prefix 0 ảo nằm trước root, để path bắt đầu từ root cũng được đếm.", en: "A virtual prefix 0 sits before the root so paths starting at the root are counted too." },
    line: codeLine.init,
  });

  function dfs(node, running, side) {
    const frame = { node, side, incoming: running, running, stage: "enter" };
    callStack.push(frame);
    addStep({
      phase: node ? "enter" : "null",
      event: node ? "enter" : "return-null",
      title: node
        ? { vi: `Vào node ${node.val}`, en: `Enter node ${node.val}` }
        : { vi: `Nhánh ${side} là None → return 0`, en: `${side} branch is None → return 0` },
      note: node
        ? { vi: `running trước khi cộng node là ${running}.`, en: `running is ${running} before adding this node.` }
        : { vi: "Nhánh rỗng không thể kết thúc path mới.", en: "An empty branch cannot end a new path." },
      line: node ? codeLine.enter : codeLine.null,
      current: node,
      running,
      subtreeCount: node ? null : 0,
    });
    if (!node) {
      callStack.pop();
      return 0;
    }

    const before = running;
    running += node.val;
    frame.running = running;
    frame.stage = "add";
    pathNodes.push(node);
    pathPrefixes.push(running);
    addStep({
      phase: "add",
      event: "add-node",
      title: { vi: `curr_sum = ${before} + (${node.val}) = ${running}`, en: `curr_sum = ${before} + (${node.val}) = ${running}` },
      note: { vi: "curr_sum là tổng từ root đến node hiện tại, không phải chỉ path cần tìm.", en: "curr_sum is the sum from the root to the current node, not only the path we are looking for." },
      line: codeLine.add,
      current: node,
      running,
    });

    const needed = running - target;
    frame.stage = "need";
    addStep({
      phase: "need",
      event: "compute-needed",
      title: { vi: `curr_sum − targetSum = ${running} − (${target}) = ${needed}`, en: `curr_sum − targetSum = ${running} − (${target}) = ${needed}` },
      note: { vi: `Nếu prefix cũ bằng ${needed}, phần path sau prefix đó có tổng ${running} − (${needed}) = ${target}.`, en: `If an old prefix equals ${needed}, the path after it sums to ${running} − (${needed}) = ${target}.` },
      line: codeLine.rule,
      current: node,
      running,
      needed,
    });

    const sources = [...(prefixSources.get(needed) || [])];
    const matches = sources.map((source) => {
      const segment = pathNodes.slice(source.pathIndex + 1);
      return {
        ids: segment.map((item) => item.id),
        values: segment.map((item) => item.val),
        from: source.label,
      };
    });
    const added = matches.length;
    answer += added;
    for (const match of matches) {
      foundPaths.push({ values: [...match.values], from: match.from, end: node.val });
    }
    frame.stage = "lookup";
    addStep({
      phase: "lookup",
      event: added ? "found" : "not-found",
      title: added
        ? listMode
          ? { vi: `Append ${added} path vào result`, en: `Append ${added} path(s) to result` }
          : { vi: `prefix[${needed}] = ${added} → thêm ${added} path`, en: `prefix[${needed}] = ${added} → add ${added} path(s)` }
        : listMode
          ? { vi: `positions[${needed}] rỗng → không append`, en: `positions[${needed}] is empty → append nothing` }
          : { vi: `prefix[${needed}] = 0 → chưa có path mới`, en: `prefix[${needed}] = 0 → no new path` },
      note: added
        ? listMode
          ? { vi: `Cắt ${added} đoạn path[start + 1:] và lưu bản sao; result hiện có ${answer} path.`, en: `Slice and copy ${added} path[start + 1:] segment(s); result now contains ${answer} path(s).` }
          : { vi: `Tìm thấy ${added} prefix khớp; answer tăng lên ${answer}.`, en: `Found ${added} matching prefix(es); answer increases to ${answer}.` }
        : { vi: "Không có prefix cũ cần thiết trên path root→current.", en: "The needed old prefix is absent from the root-to-current path." },
      line: codeLine.lookup,
      current: node,
      running,
      needed,
      matches,
      added,
    });

    const oldCount = prefixCount.get(running) || 0;
    prefixCount.set(running, oldCount + 1);
    if (!prefixSources.has(running)) prefixSources.set(running, []);
    prefixSources.get(running).push({
      nodeId: node.id,
      pathIndex: pathNodes.length - 1,
      label: `after node ${node.val}`,
    });
    frame.stage = "store";
    addStep({
      phase: "store",
      event: "store-prefix",
      title: listMode
        ? { vi: `positions[${running}].append(${pathNodes.length - 1})`, en: `positions[${running}].append(${pathNodes.length - 1})` }
        : { vi: `prefix[${running}] = ${oldCount + 1}`, en: `prefix[${running}] = ${oldCount + 1}` },
      note: listMode
        ? { vi: "Lưu index cuối của path để lần sau có thể cắt đúng danh sách node values.", en: "Store the path-end index so a later match can slice out the exact node-value list." }
        : { vi: "Chỉ lưu prefix hiện tại SAU khi lookup, tránh ghép nó với chính nó thành path rỗng.", en: "Store the current prefix only AFTER lookup so it cannot pair with itself as an empty path." },
      line: codeLine.store,
      current: node,
      running,
      needed,
      matches,
      added,
    });

    frame.stage = "call-left";
    addStep({
      phase: "call-left",
      event: "call-left",
      title: { vi: `DFS con trái của ${node.val}`, en: `DFS the left child of ${node.val}` },
      note: { vi: `Con trái nhận curr_sum=${running} và prefix map hiện tại.`, en: `The left child receives curr_sum=${running} and the current prefix map.` },
      line: codeLine.left,
      current: node,
      running,
      needed,
      matches,
      added,
    });
    const leftCount = dfs(node.left, running, "left");

    frame.stage = "call-right";
    addStep({
      phase: "call-right",
      event: "call-right",
      title: { vi: `DFS con phải của ${node.val}`, en: `DFS the right child of ${node.val}` },
      note: { vi: `Nhánh trái đã tìm ${leftCount} path; tiếp tục nhánh phải với cùng curr_sum=${running}.`, en: `The left branch found ${leftCount} path(s); continue right with the same curr_sum=${running}.` },
      line: codeLine.right,
      current: node,
      running,
      needed,
      matches,
      added,
      subtreeCount: added + leftCount,
    });
    const rightCount = dfs(node.right, running, "right");
    const subtreeCount = added + leftCount + rightCount;

    const currentSources = prefixSources.get(running) || [];
    currentSources.pop();
    if (currentSources.length) prefixSources.set(running, currentSources);
    else prefixSources.delete(running);
    if (oldCount) prefixCount.set(running, oldCount);
    else prefixCount.delete(running);
    frame.stage = "backtrack";
    addStep({
      phase: "backtrack",
      event: "remove-prefix",
      title: listMode
        ? { vi: `Backtrack: positions[${running}].pop()`, en: `Backtrack: positions[${running}].pop()` }
        : { vi: `Backtrack: xóa một prefix ${running}`, en: `Backtrack: remove one prefix ${running}` },
      note: listMode
        ? { vi: `Rời node ${node.val}; bỏ index của nhánh này trước khi sang nhánh anh em.`, en: `Leave node ${node.val}; remove this branch's index before visiting a sibling branch.` }
        : { vi: `Rời node ${node.val}; xóa prefix của nhánh này để nhánh anh em không dùng nhầm.`, en: `Leave node ${node.val}; remove this branch's prefix so a sibling branch cannot reuse it.` },
      line: codeLine.backtrack,
      current: node,
      running,
      needed,
      matches,
      added,
      subtreeCount,
    });
    pathNodes.pop();
    pathPrefixes.pop();

    frame.stage = "return";
    addStep({
      phase: "return",
      event: "return-subtree",
      title: { vi: `Node ${node.val} trả ${subtreeCount} path`, en: `Node ${node.val} returns ${subtreeCount} path(s)` },
      note: { vi: `${added} tại node + ${leftCount} bên trái + ${rightCount} bên phải = ${subtreeCount}.`, en: `${added} at this node + ${leftCount} left + ${rightCount} right = ${subtreeCount}.` },
      line: codeLine.returned,
      current: node,
      running,
      needed,
      subtreeCount,
    });
    callStack.pop();
    return subtreeCount;
  }

  dfs(root, 0, "root");
  const resultPaths = foundPaths.map((path) => [...path.values]);
  addStep({
    phase: "done",
    event: "done",
    title: listMode
      ? { vi: `Kết quả: ${JSON.stringify(resultPaths)}`, en: `Result: ${JSON.stringify(resultPaths)}` }
      : { vi: `Kết quả: ${answer} path có tổng ${target}`, en: `Result: ${answer} path(s) sum to ${target}` },
    note: listMode
      ? { vi: "result là list các list node.val; positions trở lại chỉ còn checkpoint -1.", en: "result is a list of node-value lists; positions is back to only the -1 checkpoint." }
      : { vi: "Prefix map đã trở lại {0:1}; mọi nhánh đều backtrack sạch.", en: "The prefix map is back to {0:1}; every branch was backtracked cleanly." },
    line: codeLine.done,
    subtreeCount: answer,
    final: true,
  });
  return { input, target, answer: listMode ? resultPaths : answer, steps };
}

function buildSteps437Paths(input, params = {}) {
  return buildSteps437(input, params, { collectPaths: true });
}

// ─── 129: Sum Root to Leaf Numbers ───
function buildSteps129(input) {
  const root = parseTreeEssentialsInput(input, {
    allowEmpty: true,
    minValue: 0,
    maxValue: 9,
    maxNodes: 31,
  });
  let maxDepth = 0;
  (function measureDepth(node, depth) {
    if (!node) return;
    maxDepth = Math.max(maxDepth, depth);
    measureDepth(node.left, depth + 1);
    measureDepth(node.right, depth + 1);
  })(root, 1);
  if (maxDepth > 10) throw new Error("Root-to-leaf depth must be at most 10");

  const steps = [];
  const callStack = [];
  const path = [];
  const leafNumbers = [];
  const returned = new Map();
  let leafTotal = 0;

  const stages = [
    { vi: "Tạo số", en: "Build number" },
    { vi: "Kiểm tra lá", en: "Check leaf" },
    { vi: "Duyệt hai con", en: "Visit children" },
    { vi: "Cộng kết quả", en: "Add returns" },
  ];
  const stageFor = (phase) => {
    if (["intro", "enter", "append-digit"].includes(phase)) return 0;
    if (["check-leaf", "leaf-return"].includes(phase)) return 1;
    if (["call-left", "left-return", "call-right", "right-return", "null"].includes(phase)) return 2;
    return 3;
  };
  const pathState = () => path.map((item, index) => ({
    id: item.node.id,
    digit: item.node.val,
    number: item.number,
    current: index === path.length - 1,
  }));
  const stackState = () => callStack.map((frame) => ({
    value: frame.node ? frame.node.val : "None",
    side: frame.side,
    incoming: frame.incoming,
    number: frame.number,
    stage: frame.stage,
  }));
  const annotationsFor = (current, freshLeaf) => {
    const annotations = {};
    returned.forEach((value, id) => {
      annotations[id] = { label: `↩ ${value}`, kind: "rln129-returned" };
    });
    for (const leaf of leafNumbers) {
      annotations[leaf.id] = {
        label: `${freshLeaf && freshLeaf.id === leaf.id ? "NEW " : ""}LEAF · ${leaf.number}`,
        kind: freshLeaf && freshLeaf.id === leaf.id ? "rln129-fresh-leaf" : "rln129-leaf",
      };
    }
    if (current && !(freshLeaf && freshLeaf.id === current.id)) {
      annotations[current.id] = { label: "CURRENT", kind: "rln129-current" };
    }
    return annotations;
  };
  const pushStep = ({
    phase, event, title, note, line, current = null, incoming = null, number = null,
    leftResult = null, rightResult = null, returnValue = null, isLeaf = false,
    freshLeaf = null, final = false,
  }) => {
    const activeIds = new Set(path.map((item) => item.node.id));
    const finishedIds = new Set(leafNumbers.map((leaf) => leaf.id));
    const treeStep = snapshot(root, {
      title,
      hlSet: new Set(current ? [current.id] : []),
      wordSet: activeIds.size ? activeIds : finishedIds,
      annotations: annotationsFor(current, freshLeaf),
      codeLines: line ? [line] : [],
      vars: [
        { name: "incoming", value: incoming ?? "—" },
        { name: "current", value: number ?? "—" },
        { name: "leaf total", value: leafTotal },
        { name: "return", value: returnValue ?? "—" },
      ],
      note,
    });
    treeStep.rootLeafNumber129View = {
      problemId: 129,
      stages,
      stage: stageFor(phase),
      phase,
      event,
      current: current ? { id: current.id, value: current.val } : null,
      incoming,
      number,
      digit: current ? current.val : null,
      isLeaf,
      leftResult,
      rightResult,
      returnValue,
      path: pathState(),
      stack: stackState(),
      leaves: leafNumbers.map((leaf) => ({
        id: leaf.id,
        digits: leaf.digits,
        number: leaf.number,
        fresh: Boolean(freshLeaf && freshLeaf.id === leaf.id),
      })),
      leafTotal,
    };
    treeStep.final = final;
    steps.push(treeStep);
  };

  pushStep({
    phase: "intro",
    event: "rule",
    title: { vi: "Mỗi cạnh nối thêm một chữ số", en: "Each edge appends one digit" },
    note: {
      vi: "Nhân số hiện tại với 10 để dịch các chữ số sang trái, rồi cộng digit ở node mới. Chỉ node lá mới tạo ra một số hoàn chỉnh.",
      en: "Multiply the current number by 10 to shift its digits left, then add the new node's digit. Only a leaf completes a number.",
    },
    line: 3,
  });

  function dfs(node, incoming, side) {
    const frame = { node, side, incoming, number: incoming, stage: "enter" };
    callStack.push(frame);
    pushStep({
      phase: node ? "enter" : "null",
      event: node ? "enter" : "return-zero",
      title: node
        ? { vi: `Vào node digit ${node.val}`, en: `Enter digit node ${node.val}` }
        : { vi: `Nhánh ${side} là None → trả 0`, en: `${side} branch is None → return 0` },
      note: node
        ? { vi: `Số nhận từ cha là ${incoming}.`, en: `The number received from the parent is ${incoming}.` }
        : { vi: "Nhánh rỗng không tạo thêm số root→leaf.", en: "An empty branch creates no root-to-leaf number." },
      line: 4,
      current: node,
      incoming,
      number: incoming,
      returnValue: node ? null : 0,
    });
    if (!node) {
      callStack.pop();
      return 0;
    }

    const number = incoming * 10 + node.val;
    frame.number = number;
    frame.stage = "append-digit";
    path.push({ node, number });
    pushStep({
      phase: "append-digit",
      event: "append-digit",
      title: { vi: `${incoming} × 10 + ${node.val} = ${number}`, en: `${incoming} × 10 + ${node.val} = ${number}` },
      note: {
        vi: `Digit ${node.val} được nối vào cuối: path [${path.map((item) => item.node.val).join(", ")}] tạo số ${number}.`,
        en: `Digit ${node.val} is appended: path [${path.map((item) => item.node.val).join(", ")}] forms ${number}.`,
      },
      line: 6,
      current: node,
      incoming,
      number,
    });

    const isLeaf = !node.left && !node.right;
    frame.stage = "check-leaf";
    pushStep({
      phase: "check-leaf",
      event: "check-leaf",
      title: isLeaf
        ? { vi: `Node ${node.val} là lá`, en: `Node ${node.val} is a leaf` }
        : { vi: `Node ${node.val} chưa phải lá`, en: `Node ${node.val} is not a leaf` },
      note: isLeaf
        ? { vi: `Cả left và right đều None, nên ${number} là một số hoàn chỉnh.`, en: `Both left and right are None, so ${number} is a complete number.` }
        : { vi: "Cần tiếp tục DFS xuống con trái và con phải.", en: "Continue DFS into the left and right children." },
      line: 7,
      current: node,
      incoming,
      number,
      isLeaf,
    });

    if (isLeaf) {
      const digits = path.map((item) => item.node.val).join("");
      const leaf = { id: node.id, digits, number };
      leafNumbers.push(leaf);
      leafTotal += number;
      returned.set(node.id, number);
      frame.stage = "leaf-return";
      pushStep({
        phase: "leaf-return",
        event: "leaf-return",
        title: { vi: `Lá trả ${number}; tổng lá = ${leafTotal}`, en: `Leaf returns ${number}; leaf total = ${leafTotal}` },
        note: {
          vi: `Lưu số ${digits} = ${number}. Giá trị này được trả lên node cha để cộng với các lá khác.`,
          en: `Save ${digits} = ${number}. This value returns to the parent to be added to the other leaves.`,
        },
        line: 8,
        current: node,
        incoming,
        number,
        isLeaf: true,
        returnValue: number,
        freshLeaf: leaf,
      });
      path.pop();
      callStack.pop();
      return number;
    }

    frame.stage = "call-left";
    pushStep({
      phase: "call-left",
      event: "call-left",
      title: { vi: `DFS con trái của ${node.val}`, en: `DFS the left child of ${node.val}` },
      note: { vi: `Truyền số ${number} xuống con trái.`, en: `Pass ${number} to the left child.` },
      line: 9,
      current: node,
      incoming,
      number,
    });
    const leftResult = dfs(node.left, number, "left");
    frame.stage = "left-return";
    pushStep({
      phase: "left-return",
      event: "left-return",
      title: { vi: `Nhánh trái trả ${leftResult}`, en: `Left branch returns ${leftResult}` },
      note: { vi: `Tổng các số hoàn chỉnh trong nhánh trái của ${node.val} là ${leftResult}.`, en: `The completed numbers in ${node.val}'s left subtree sum to ${leftResult}.` },
      line: 9,
      current: node,
      incoming,
      number,
      leftResult,
    });

    frame.stage = "call-right";
    pushStep({
      phase: "call-right",
      event: "call-right",
      title: { vi: `DFS con phải của ${node.val}`, en: `DFS the right child of ${node.val}` },
      note: { vi: `Giữ nguyên prefix ${number} và truyền xuống con phải.`, en: `Keep prefix ${number} and pass it to the right child.` },
      line: 10,
      current: node,
      incoming,
      number,
      leftResult,
    });
    const rightResult = dfs(node.right, number, "right");
    frame.stage = "right-return";
    pushStep({
      phase: "right-return",
      event: "right-return",
      title: { vi: `Nhánh phải trả ${rightResult}`, en: `Right branch returns ${rightResult}` },
      note: { vi: `Tổng các số hoàn chỉnh trong nhánh phải của ${node.val} là ${rightResult}.`, en: `The completed numbers in ${node.val}'s right subtree sum to ${rightResult}.` },
      line: 10,
      current: node,
      incoming,
      number,
      leftResult,
      rightResult,
    });

    const returnValue = leftResult + rightResult;
    returned.set(node.id, returnValue);
    frame.stage = "combine";
    pushStep({
      phase: "combine",
      event: "combine",
      title: { vi: `${leftResult} + ${rightResult} = ${returnValue}`, en: `${leftResult} + ${rightResult} = ${returnValue}` },
      note: {
        vi: `Node ${node.val} trả tổng hai cây con: ${leftResult} + ${rightResult} = ${returnValue}. Khi rời node, path quay lại trạng thái của cha.`,
        en: `Node ${node.val} returns both subtree totals: ${leftResult} + ${rightResult} = ${returnValue}. Leaving the node restores the parent's path.`,
      },
      line: 11,
      current: node,
      incoming,
      number,
      leftResult,
      rightResult,
      returnValue,
    });
    path.pop();
    callStack.pop();
    return returnValue;
  }

  const answer = dfs(root, 0, "root");
  pushStep({
    phase: "done",
    event: "done",
    title: { vi: `Kết quả: ${answer}`, en: `Result: ${answer}` },
    note: {
      vi: leafNumbers.length
        ? `Cộng ${leafNumbers.map((leaf) => leaf.number).join(" + ")} = ${answer}.`
        : "Cây rỗng nên tổng bằng 0.",
      en: leafNumbers.length
        ? `Add ${leafNumbers.map((leaf) => leaf.number).join(" + ")} = ${answer}.`
        : "The tree is empty, so the sum is 0.",
    },
    line: 12,
    returnValue: answer,
    final: true,
  });
  return { input, answer, steps };
}

// ─── 988: Smallest String Starting From Leaf ───
function buildSteps988(input) {
  const root = parseTreeEssentialsInput(input, {
    allowEmpty: true,
    minValue: 0,
    maxValue: 25,
    maxNodes: 31,
  });
  const letterFor = (value) => String.fromCharCode(97 + value);
  const nodesById = new Map();
  (function collect(node) {
    if (!node) return;
    nodesById.set(node.id, node);
    collect(node.left);
    collect(node.right);
  })(root);

  const steps = [];
  const callStack = [];
  const rootPath = [];
  const candidates = [];
  let best = null;
  let bestLeafId = null;
  let bestPathIds = [];

  const stages = [
    { vi: "Prepend ký tự", en: "Prepend letter" },
    { vi: "Kiểm tra lá", en: "Check leaf" },
    { vi: "So sánh từ điển", en: "Lexicographic compare" },
    { vi: "Duyệt hai con", en: "Visit children" },
  ];
  const stageFor = (phase) => {
    if (["intro", "enter", "prepend"].includes(phase)) return 0;
    if (["check-leaf", "candidate"].includes(phase)) return 1;
    if (["compare", "update-best", "keep-best", "leaf-return"].includes(phase)) return 2;
    return 3;
  };
  const pathState = () => rootPath.map((node, index) => ({
    id: node.id,
    value: node.val,
    letter: letterFor(node.val),
    current: index === rootPath.length - 1,
  }));
  const stackState = () => callStack.map((frame) => ({
    value: frame.node ? frame.node.val : "None",
    letter: frame.node ? letterFor(frame.node.val) : "∅",
    side: frame.side,
    incoming: frame.incoming,
    path: frame.path,
    stage: frame.stage,
  }));
  const comparisonIndex = (candidate, previousBest) => {
    if (candidate === null || previousBest === null) return -1;
    const limit = Math.min(candidate.length, previousBest.length);
    for (let index = 0; index < limit; index++) {
      if (candidate[index] !== previousBest[index]) return index;
    }
    return limit;
  };
  const annotationsFor = (current, candidate, freshDecision) => {
    const annotations = {};
    for (const record of candidates) {
      const isBest = record.id === bestLeafId;
      annotations[record.id] = {
        label: `${isBest ? "BEST" : "TRIED"} · ${record.candidate}`,
        kind: isBest ? "sl988-best" : "sl988-tried",
      };
    }
    if (candidate && current) {
      annotations[current.id] = {
        label: `${freshDecision === "update" ? "NEW BEST" : freshDecision === "keep" ? "CANDIDATE" : "LEAF"} · ${candidate}`,
        kind: freshDecision === "update" ? "sl988-best" : "sl988-candidate",
      };
    } else if (current) {
      annotations[current.id] = { label: "CURRENT", kind: "sl988-current" };
    }
    return annotations;
  };
  const pushStep = ({
    phase, event, title, note, line, current = null, incoming = null, pathString = null,
    candidate = null, previousBest = null, decision = null, final = false,
  }) => {
    const activeIds = new Set(rootPath.map((node) => node.id));
    const finalBestIds = final ? new Set(bestPathIds) : null;
    const treeStep = snapshot(root, {
      title,
      hlSet: new Set(current ? [current.id] : []),
      wordSet: finalBestIds && finalBestIds.size ? finalBestIds : activeIds,
      annotations: annotationsFor(current, candidate, decision),
      codeLines: line ? [line] : [],
      vars: [
        { name: "path (leaf→root)", value: pathString ?? "—" },
        { name: "candidate", value: candidate ?? "—" },
        { name: "best", value: best ?? "None" },
      ],
      note,
    });
    treeStep.tree.nodes.forEach((vizNode) => {
      const source = nodesById.get(vizNode.id);
      if (!source) return;
      vizNode.label = letterFor(source.val);
      vizNode.sub = String(source.val);
    });
    treeStep.smallestLeaf988View = {
      problemId: 988,
      stages,
      stage: stageFor(phase),
      phase,
      event,
      current: current ? { id: current.id, value: current.val, letter: letterFor(current.val) } : null,
      incoming,
      pathString,
      candidate,
      previousBest,
      best,
      decision,
      compareIndex: comparisonIndex(candidate, previousBest),
      rootPath: pathState(),
      stack: stackState(),
      candidates: candidates.map((record) => ({
        id: record.id,
        rootToLeaf: record.rootToLeaf,
        candidate: record.candidate,
        decision: record.decision,
        isBest: record.id === bestLeafId,
      })),
    };
    treeStep.final = final;
    steps.push(treeStep);
  };

  pushStep({
    phase: "intro",
    event: "rule",
    title: { vi: "Chuỗi phải đọc từ lá lên root", en: "The string must read from leaf to root" },
    note: {
      vi: "Khi đi xuống một node, prepend chữ cái mới vào đầu path. Vì vậy tới lá, path đã đúng chiều leaf→root và có thể so sánh ngay.",
      en: "When descending into a node, prepend its letter to the path. At a leaf, the path already reads leaf→root and can be compared immediately.",
    },
    line: 3,
  });

  function dfs(node, incoming, side) {
    const frame = { node, side, incoming, path: incoming, stage: "enter" };
    callStack.push(frame);
    pushStep({
      phase: node ? "enter" : "null",
      event: node ? "enter" : "return-null",
      title: node
        ? { vi: `Vào node ${node.val} = '${letterFor(node.val)}'`, en: `Enter node ${node.val} = '${letterFor(node.val)}'` }
        : { vi: `Nhánh ${side} là None → return`, en: `${side} branch is None → return` },
      note: node
        ? { vi: `Path leaf→root nhận từ cha: "${incoming}".`, en: `Leaf-to-root path received from the parent: "${incoming}".` }
        : { vi: "Nhánh rỗng không tạo candidate.", en: "An empty branch creates no candidate." },
      line: 6,
      current: node,
      incoming,
      pathString: incoming,
    });
    if (!node) {
      callStack.pop();
      return;
    }

    rootPath.push(node);
    const letter = letterFor(node.val);
    const pathString = letter + incoming;
    frame.path = pathString;
    frame.stage = "prepend";
    pushStep({
      phase: "prepend",
      event: "prepend-letter",
      title: { vi: `path = '${letter}' + '${incoming}' = '${pathString}'`, en: `path = '${letter}' + '${incoming}' = '${pathString}'` },
      note: {
        vi: `Thêm '${letter}' vào ĐẦU chuỗi để giữ đúng chiều từ node hiện tại đi ngược lên root.`,
        en: `Put '${letter}' at the FRONT so the string reads from the current node upward to the root.`,
      },
      line: 7,
      current: node,
      incoming,
      pathString,
    });

    const isLeaf = !node.left && !node.right;
    frame.stage = "check-leaf";
    pushStep({
      phase: "check-leaf",
      event: "check-leaf",
      title: isLeaf
        ? { vi: `Node '${letter}' là lá`, en: `Node '${letter}' is a leaf` }
        : { vi: `Node '${letter}' chưa phải lá`, en: `Node '${letter}' is not a leaf` },
      note: isLeaf
        ? { vi: `Path "${pathString}" là một candidate hoàn chỉnh.`, en: `Path "${pathString}" is a complete candidate.` }
        : { vi: "Chưa thể so sánh; tiếp tục xuống hai cây con.", en: "It is not ready to compare; continue into both subtrees." },
      line: 8,
      current: node,
      incoming,
      pathString,
      candidate: isLeaf ? pathString : null,
    });

    if (isLeaf) {
      const candidate = pathString;
      const previousBest = best;
      const shouldUpdate = best === null || candidate < best;
      frame.stage = "compare";
      pushStep({
        phase: "compare",
        event: "compare",
        title: previousBest === null
          ? { vi: `Chưa có best → '${candidate}' thắng`, en: `No best yet → '${candidate}' wins` }
          : { vi: `So '${candidate}' với '${previousBest}'`, en: `Compare '${candidate}' with '${previousBest}'` },
        note: previousBest === null
          ? { vi: "Candidate đầu tiên luôn trở thành best.", en: "The first candidate always becomes the best." }
          : shouldUpdate
            ? { vi: `'${candidate}' nhỏ hơn '${previousBest}' tại ký tự khác nhau đầu tiên.`, en: `'${candidate}' is smaller than '${previousBest}' at the first differing character.` }
            : { vi: `'${candidate}' không nhỏ hơn '${previousBest}', nên best không đổi.`, en: `'${candidate}' is not smaller than '${previousBest}', so the best stays unchanged.` },
        line: 9,
        current: node,
        incoming,
        pathString,
        candidate,
        previousBest,
        decision: shouldUpdate ? "update" : "keep",
      });

      if (shouldUpdate) {
        best = candidate;
        bestLeafId = node.id;
        bestPathIds = rootPath.map((item) => item.id);
      }
      const decision = shouldUpdate ? "update" : "keep";
      candidates.push({
        id: node.id,
        rootToLeaf: rootPath.map((item) => letterFor(item.val)).join(""),
        candidate,
        decision,
      });
      frame.stage = decision === "update" ? "update-best" : "keep-best";
      pushStep({
        phase: decision === "update" ? "update-best" : "keep-best",
        event: decision === "update" ? "update-best" : "keep-best",
        title: decision === "update"
          ? { vi: `best = '${candidate}'`, en: `best = '${candidate}'` }
          : { vi: `Giữ best = '${best}'`, en: `Keep best = '${best}'` },
        note: decision === "update"
          ? { vi: `Đánh dấu path ${rootPath.map((item) => letterFor(item.val)).join(" → ")} là best mới.`, en: `Mark ${rootPath.map((item) => letterFor(item.val)).join(" → ")} as the new best path.` }
          : { vi: `Candidate '${candidate}' đã được xét nhưng không thay thế '${best}'.`, en: `Candidate '${candidate}' was checked but does not replace '${best}'.` },
        line: decision === "update" ? 10 : 9,
        current: node,
        incoming,
        pathString,
        candidate,
        previousBest,
        decision,
      });

      frame.stage = "leaf-return";
      pushStep({
        phase: "leaf-return",
        event: "leaf-return",
        title: { vi: `Lá '${letter}' hoàn tất → return`, en: `Leaf '${letter}' is complete → return` },
        note: { vi: "Chuỗi path là immutable, nên lời gọi cha vẫn giữ nguyên path của nó.", en: "The path string is immutable, so the parent call keeps its own path unchanged." },
        line: 11,
        current: node,
        incoming,
        pathString,
        candidate,
        previousBest,
        decision,
      });
      rootPath.pop();
      callStack.pop();
      return;
    }

    frame.stage = "call-left";
    pushStep({
      phase: "call-left",
      event: "call-left",
      title: { vi: `DFS con trái của '${letter}'`, en: `DFS the left child of '${letter}'` },
      note: { vi: `Truyền path "${pathString}" xuống con trái.`, en: `Pass path "${pathString}" to the left child.` },
      line: 12,
      current: node,
      incoming,
      pathString,
    });
    dfs(node.left, pathString, "left");

    frame.stage = "call-right";
    pushStep({
      phase: "call-right",
      event: "call-right",
      title: { vi: `DFS con phải của '${letter}'`, en: `DFS the right child of '${letter}'` },
      note: { vi: `Nhánh trái xong; con phải cũng nhận path "${pathString}".`, en: `The left branch is done; the right child receives the same path "${pathString}".` },
      line: 13,
      current: node,
      incoming,
      pathString,
    });
    dfs(node.right, pathString, "right");
    rootPath.pop();
    callStack.pop();
  }

  dfs(root, "", "root");
  pushStep({
    phase: "done",
    event: "done",
    title: { vi: `Kết quả: '${best || ""}'`, en: `Result: '${best || ""}'` },
    note: best
      ? { vi: `'${best}' là chuỗi leaf→root nhỏ nhất trong ${candidates.length} candidate.`, en: `'${best}' is the smallest leaf-to-root string among ${candidates.length} candidates.` }
      : { vi: "Cây rỗng nên trả chuỗi rỗng.", en: "The tree is empty, so return an empty string." },
    line: 15,
    final: true,
  });
  return { input, answer: best || "", steps };
}

// ─── 1457: Pseudo-Palindromic Paths in a Binary Tree ───
function buildSteps1457(input) {
  const root = parseTreeEssentialsInput(input, {
    allowEmpty: true,
    minValue: 1,
    maxValue: 9,
    maxNodes: 31,
  });
  const steps = [];
  const callStack = [];
  const path = [];
  const leaves = [];
  const returned = new Map();
  const acceptedPathIds = new Set();
  let acceptedTotal = 0;

  const stages = [
    { vi: "Toggle chữ số", en: "Toggle digit" },
    { vi: "Xem chữ số lẻ", en: "Inspect odd digits" },
    { vi: "Kiểm tra tại lá", en: "Test at a leaf" },
    { vi: "Cộng kết quả", en: "Add returns" },
  ];
  const stageFor = (phase) => {
    if (["intro", "enter", "toggle-bit"].includes(phase)) return 0;
    if (phase === "inspect-parity") return 1;
    if (["check-leaf", "leaf-pass", "leaf-fail"].includes(phase)) return 2;
    return 3;
  };
  const binaryMask = (mask) => mask.toString(2).padStart(10, "0");
  const oddDigitsFor = (mask) => {
    const digits = [];
    for (let digit = 1; digit <= 9; digit += 1) {
      if (mask & (1 << digit)) digits.push(digit);
    }
    return digits;
  };
  const frequencies = () => {
    const counts = Array(10).fill(0);
    for (const item of path) counts[item.node.val] += 1;
    return counts.slice(1).map((count, index) => ({
      digit: index + 1,
      count,
      odd: count % 2 === 1,
      active: Boolean(path.length && path[path.length - 1].node.val === index + 1),
    }));
  };
  const palindromeFor = () => {
    const counts = Array(10).fill(0);
    for (const item of path) counts[item.node.val] += 1;
    let half = "";
    let center = "";
    for (let digit = 1; digit <= 9; digit += 1) {
      half += String(digit).repeat(Math.floor(counts[digit] / 2));
      if (counts[digit] % 2 === 1) center = String(digit);
    }
    return half + center + [...half].reverse().join("");
  };
  const pathState = () => path.map((item, index) => ({
    id: item.node.id,
    value: item.node.val,
    mask: item.mask,
    binaryMask: binaryMask(item.mask),
    current: index === path.length - 1,
  }));
  const stackState = () => callStack.map((frame) => ({
    value: frame.node ? frame.node.val : "None",
    side: frame.side,
    incomingMask: frame.incomingMask,
    mask: frame.mask,
    stage: frame.stage,
  }));
  const annotationsFor = (current, freshLeaf) => {
    const annotations = {};
    returned.forEach((value, id) => {
      annotations[id] = { label: `↩ ${value}`, kind: "pp1457-returned" };
    });
    for (const leaf of leaves) {
      annotations[leaf.id] = {
        label: `${leaf.valid ? "✓ PSEUDO" : "✕ NO"} · ${leaf.path.join("→")}`,
        kind: leaf.valid ? "pp1457-pass" : "pp1457-fail",
      };
    }
    if (current && !(freshLeaf && freshLeaf.id === current.id)) {
      annotations[current.id] = { label: "CURRENT", kind: "pp1457-current" };
    }
    return annotations;
  };
  const pushStep = ({
    phase, event, title, note, line, current = null, incomingMask = 0, mask = 0,
    isLeaf = false, valid = null, leftResult = null, rightResult = null,
    returnValue = null, freshLeaf = null, final = false,
  }) => {
    const activeIds = new Set(path.map((item) => item.node.id));
    const treeStep = snapshot(root, {
      title,
      hlSet: new Set(current ? [current.id] : []),
      wordSet: final ? new Set(acceptedPathIds) : activeIds,
      annotations: annotationsFor(current, freshLeaf),
      codeLines: line ? [line] : [],
      vars: [
        { name: "mask", value: mask },
        { name: "odd digits", value: oddDigitsFor(mask).join(",") || "none" },
        { name: "valid leaves", value: acceptedTotal },
        { name: "return", value: returnValue ?? "—" },
      ],
      note,
    });
    treeStep.pseudoPalindrome1457View = {
      problemId: 1457,
      stages,
      stage: stageFor(phase),
      phase,
      event,
      current: current ? { id: current.id, value: current.val } : null,
      incomingMask,
      mask,
      binaryMask: binaryMask(mask),
      toggledDigit: current ? current.val : null,
      oddDigits: oddDigitsFor(mask),
      oddCount: oddDigitsFor(mask).length,
      frequencies: frequencies(),
      isLeaf,
      valid,
      leftResult,
      rightResult,
      returnValue,
      path: pathState(),
      stack: stackState(),
      leaves: leaves.map((leaf) => ({
        id: leaf.id,
        path: [...leaf.path],
        mask: leaf.mask,
        binaryMask: binaryMask(leaf.mask),
        oddDigits: [...leaf.oddDigits],
        valid: leaf.valid,
        palindrome: leaf.palindrome,
        fresh: Boolean(freshLeaf && freshLeaf.id === leaf.id),
      })),
      acceptedTotal,
    };
    treeStep.final = final;
    steps.push(treeStep);
  };

  pushStep({
    phase: "intro",
    event: "rule",
    title: { vi: "Chỉ cần nhớ chẵn hay lẻ", en: "Only parity matters" },
    note: {
      vi: "Mỗi chữ số toggle một bit. Ở node lá, mask có 0 hoặc 1 bit bật thì các chữ số có thể sắp xếp thành palindrome.",
      en: "Each digit toggles one bit. At a leaf, zero or one set bit means the digits can be rearranged into a palindrome.",
    },
    line: 3,
  });

  function dfs(node, incomingMask, side) {
    const frame = { node, side, incomingMask, mask: incomingMask, stage: "enter" };
    callStack.push(frame);
    pushStep({
      phase: node ? "enter" : "null",
      event: node ? "enter" : "return-zero",
      title: node
        ? { vi: `Vào node ${node.val}`, en: `Enter node ${node.val}` }
        : { vi: `Nhánh ${side} là None → trả 0`, en: `${side} branch is None → return 0` },
      note: node
        ? { vi: `Mask nhận từ cha là ${binaryMask(incomingMask)}.`, en: `The mask received from the parent is ${binaryMask(incomingMask)}.` }
        : { vi: "Nhánh rỗng không có path root→leaf.", en: "An empty branch has no root-to-leaf path." },
      line: 4,
      current: node,
      incomingMask,
      mask: incomingMask,
      returnValue: node ? null : 0,
    });
    if (!node) {
      callStack.pop();
      return 0;
    }

    const mask = incomingMask ^ (1 << node.val);
    frame.mask = mask;
    frame.stage = "toggle-bit";
    path.push({ node, mask });
    const bitWasOn = Boolean(incomingMask & (1 << node.val));
    pushStep({
      phase: "toggle-bit",
      event: "toggle-bit",
      title: {
        vi: `Digit ${node.val}: bit ${bitWasOn ? "1 → 0" : "0 → 1"}`,
        en: `Digit ${node.val}: bit ${bitWasOn ? "1 → 0" : "0 → 1"}`,
      },
      note: {
        vi: `mask ^= 1 << ${node.val}. Bit bật nghĩa là digit ${node.val} đang xuất hiện số lần lẻ.`,
        en: `mask ^= 1 << ${node.val}. A set bit means digit ${node.val} currently occurs an odd number of times.`,
      },
      line: 6,
      current: node,
      incomingMask,
      mask,
    });

    const oddDigits = oddDigitsFor(mask);
    frame.stage = "inspect-parity";
    pushStep({
      phase: "inspect-parity",
      event: "inspect-parity",
      title: oddDigits.length
        ? { vi: `Đang lẻ: ${oddDigits.join(", ")}`, en: `Currently odd: ${oddDigits.join(", ")}` }
        : { vi: "Mọi chữ số đang chẵn", en: "Every digit is currently even" },
      note: {
        vi: "Không cần giữ toàn bộ frequency trong thuật toán; các bit trong mask đã lưu đủ thông tin chẵn/lẻ.",
        en: "The algorithm does not need every full frequency; the mask bits retain all parity information.",
      },
      line: 6,
      current: node,
      incomingMask,
      mask,
    });

    const isLeaf = !node.left && !node.right;
    frame.stage = "check-leaf";
    pushStep({
      phase: "check-leaf",
      event: "check-leaf",
      title: isLeaf
        ? { vi: `Node ${node.val} là lá → kiểm tra mask`, en: `Node ${node.val} is a leaf → test the mask` }
        : { vi: `Node ${node.val} chưa phải lá`, en: `Node ${node.val} is not a leaf` },
      note: isLeaf
        ? { vi: "Đây là lúc duy nhất cần quyết định path có pseudo-palindrome hay không.", en: "This is the only point where the path needs a pseudo-palindrome decision." }
        : { vi: "Tiếp tục DFS; chưa cộng kết quả tại node ở giữa.", en: "Continue DFS; do not count an internal-node path." },
      line: 7,
      current: node,
      incomingMask,
      mask,
      isLeaf,
    });

    if (isLeaf) {
      const valid = (mask & (mask - 1)) === 0;
      const leaf = {
        id: node.id,
        path: path.map((item) => item.node.val),
        pathIds: path.map((item) => item.node.id),
        mask,
        oddDigits,
        valid,
        palindrome: valid ? palindromeFor() : null,
      };
      leaves.push(leaf);
      if (valid) {
        acceptedTotal += 1;
        for (const id of leaf.pathIds) acceptedPathIds.add(id);
      }
      returned.set(node.id, valid ? 1 : 0);
      frame.stage = valid ? "leaf-pass" : "leaf-fail";
      pushStep({
        phase: valid ? "leaf-pass" : "leaf-fail",
        event: valid ? "leaf-pass" : "leaf-fail",
        title: valid
          ? { vi: `PASS: ${oddDigits.length} chữ số lẻ`, en: `PASS: ${oddDigits.length} odd digit${oddDigits.length === 1 ? "" : "s"}` }
          : { vi: `FAIL: ${oddDigits.length} chữ số lẻ`, en: `FAIL: ${oddDigits.length} odd digits` },
        note: valid
          ? { vi: `mask & (mask − 1) = 0. Path có thể sắp thành ${leaf.palindrome}.`, en: `mask & (mask − 1) = 0. The path can be rearranged as ${leaf.palindrome}.` }
          : { vi: `Cần tối đa 1 chữ số lẻ, nhưng path có ${oddDigits.length}: ${oddDigits.join(", ")}.`, en: `At most one odd digit is allowed, but this path has ${oddDigits.length}: ${oddDigits.join(", ")}.` },
        line: 8,
        current: node,
        incomingMask,
        mask,
        isLeaf: true,
        valid,
        returnValue: valid ? 1 : 0,
        freshLeaf: leaf,
      });
      path.pop();
      callStack.pop();
      return valid ? 1 : 0;
    }

    frame.stage = "call-left";
    pushStep({
      phase: "call-left",
      event: "call-left",
      title: { vi: `DFS con trái của ${node.val}`, en: `DFS the left child of ${node.val}` },
      note: { vi: `Truyền mask ${binaryMask(mask)} xuống con trái.`, en: `Pass mask ${binaryMask(mask)} to the left child.` },
      line: 9,
      current: node,
      incomingMask,
      mask,
    });
    const leftResult = dfs(node.left, mask, "left");
    frame.stage = "left-return";
    pushStep({
      phase: "left-return",
      event: "left-return",
      title: { vi: `Nhánh trái trả ${leftResult}`, en: `Left subtree returns ${leftResult}` },
      note: { vi: `Có ${leftResult} path hợp lệ trong cây con trái.`, en: `The left subtree contains ${leftResult} valid path(s).` },
      line: 9,
      current: node,
      incomingMask,
      mask,
      leftResult,
    });

    frame.stage = "call-right";
    pushStep({
      phase: "call-right",
      event: "call-right",
      title: { vi: `DFS con phải của ${node.val}`, en: `DFS the right child of ${node.val}` },
      note: { vi: `Con phải nhận cùng mask ${binaryMask(mask)}.`, en: `The right child receives the same mask ${binaryMask(mask)}.` },
      line: 10,
      current: node,
      incomingMask,
      mask,
      leftResult,
    });
    const rightResult = dfs(node.right, mask, "right");
    frame.stage = "right-return";
    pushStep({
      phase: "right-return",
      event: "right-return",
      title: { vi: `Nhánh phải trả ${rightResult}`, en: `Right subtree returns ${rightResult}` },
      note: { vi: `Có ${rightResult} path hợp lệ trong cây con phải.`, en: `The right subtree contains ${rightResult} valid path(s).` },
      line: 10,
      current: node,
      incomingMask,
      mask,
      leftResult,
      rightResult,
    });

    const returnValue = leftResult + rightResult;
    returned.set(node.id, returnValue);
    frame.stage = "combine";
    pushStep({
      phase: "combine",
      event: "combine",
      title: { vi: `${leftResult} + ${rightResult} = ${returnValue}`, en: `${leftResult} + ${rightResult} = ${returnValue}` },
      note: {
        vi: `Node ${node.val} trả tổng path hợp lệ của hai cây con cho cha.`,
        en: `Node ${node.val} returns the total valid paths from both subtrees to its parent.`,
      },
      line: 11,
      current: node,
      incomingMask,
      mask,
      leftResult,
      rightResult,
      returnValue,
    });
    path.pop();
    callStack.pop();
    return returnValue;
  }

  const answer = dfs(root, 0, "root");
  pushStep({
    phase: "done",
    event: "done",
    title: { vi: `Kết quả: ${answer} path`, en: `Result: ${answer} path${answer === 1 ? "" : "s"}` },
    note: leaves.length
      ? { vi: `${leaves.filter((leaf) => leaf.valid).length}/${leaves.length} path root→leaf có thể sắp xếp thành palindrome.`, en: `${leaves.filter((leaf) => leaf.valid).length}/${leaves.length} root-to-leaf paths can be rearranged into palindromes.` }
      : { vi: "Cây rỗng nên kết quả bằng 0.", en: "The tree is empty, so the result is 0." },
    line: 12,
    returnValue: answer,
    final: true,
  });
  return { input, answer, steps };
}

// ─── 687: Longest Univalue Path ───
function buildSteps687(input) {
  const root = parseTreeEssentialsInput(input, {
    allowEmpty: true,
    minValue: -1000,
    maxValue: 1000,
    maxNodes: 31,
  });
  const steps = [];
  const callStack = [];
  const activePath = [];
  const returned = new Map();
  const processed = [];
  const nodesById = new Map();
  (function collect(node) {
    if (!node) return;
    nodesById.set(node.id, node);
    collect(node.left);
    collect(node.right);
  })(root);

  let best = 0;
  let bestPathIds = [];
  let bestPathValues = [];

  const stages = [
    { vi: "DFS xuống lá", en: "Descend to leaves" },
    { vi: "Nhận gain hai con", en: "Receive child gains" },
    { vi: "Lọc cạnh cùng giá trị", en: "Keep equal-value edges" },
    { vi: "Cập nhật và return", en: "Update and return" },
  ];
  const stageFor = (phase) => {
    if (["intro", "enter", "return-zero", "call-left", "call-right"].includes(phase)) return 0;
    if (["left-return", "right-return"].includes(phase)) return 1;
    if (["filter-left", "filter-right"].includes(phase)) return 2;
    return 3;
  };
  const stackState = () => callStack.map((frame) => ({
    value: frame.node ? frame.node.val : "None",
    side: frame.side,
    stage: frame.stage,
    leftRaw: frame.leftRaw,
    rightRaw: frame.rightRaw,
  }));
  const pathState = () => activePath.map((node, index) => ({
    id: node.id,
    value: node.val,
    current: index === activePath.length - 1,
  }));
  const annotationsFor = (current) => {
    const annotations = {};
    returned.forEach((gain, id) => {
      annotations[id] = { label: `↩ gain ${gain}`, kind: "uv687-returned" };
    });
    if (current) annotations[current.id] = { label: "CURRENT", kind: "uv687-current" };
    return annotations;
  };
  const childState = (child, raw, arrow, match, ready) => child ? {
    id: child.id,
    value: child.val,
    raw: ready ? raw : null,
    arrow: ready ? arrow : null,
    match: ready ? match : null,
  } : {
    id: null,
    value: null,
    raw: ready ? 0 : null,
    arrow: ready ? 0 : null,
    match: ready ? false : null,
  };
  const pushStep = ({
    phase, event, title, note, line, current = null,
    leftRaw = null, rightRaw = null, leftArrow = null, rightArrow = null,
    leftReady = false, rightReady = false, through = null, bestBefore = null,
    bestUpdated = false, returnGain = null, chosenArm = null, final = false,
  }) => {
    const activeIds = new Set(activePath.map((node) => node.id));
    const treeStep = snapshot(root, {
      title,
      hlSet: new Set(current ? [current.id] : []),
      wordSet: final ? new Set(bestPathIds) : activeIds,
      annotations: annotationsFor(current),
      codeLines: line ? [line] : [],
      vars: [
        { name: "left_arrow", value: leftArrow ?? "—" },
        { name: "right_arrow", value: rightArrow ?? "—" },
        { name: "through", value: through ?? "—" },
        { name: "best", value: best },
        { name: "return", value: returnGain ?? "—" },
      ],
      note,
    });
    treeStep.univaluePath687View = {
      problemId: 687,
      stages,
      stage: stageFor(phase),
      phase,
      event,
      current: current ? { id: current.id, value: current.val } : null,
      left: current ? childState(current.left, leftRaw, leftArrow, Boolean(current.left && current.left.val === current.val), leftReady) : null,
      right: current ? childState(current.right, rightRaw, rightArrow, Boolean(current.right && current.right.val === current.val), rightReady) : null,
      leftRaw,
      rightRaw,
      leftArrow,
      rightArrow,
      through,
      bestBefore,
      best,
      bestUpdated,
      returnGain,
      chosenArm,
      path: pathState(),
      stack: stackState(),
      processed: processed.map((item) => ({ ...item })),
      bestPath: [...bestPathValues],
    };
    treeStep.final = final;
    steps.push(treeStep);
  };

  pushStep({
    phase: "intro",
    event: "rule",
    title: { vi: "Gain chỉ đi xuống một nhánh cùng giá trị", en: "A gain follows one equal-value branch" },
    note: {
      vi: "Postorder tính từ lá lên. Mỗi node có thể nối cả hai nhánh để cập nhật best, nhưng chỉ được trả một nhánh lên cha.",
      en: "Postorder works from leaves upward. A node may join both arms to update best, but it can return only one arm to its parent.",
    },
    line: 3,
  });

  function dfs(node, side) {
    const frame = { node, side, stage: "enter", leftRaw: null, rightRaw: null };
    callStack.push(frame);
    if (!node) {
      pushStep({
        phase: "return-zero",
        event: "return-zero",
        title: { vi: `Nhánh ${side} là None → gain 0`, en: `${side} branch is None → gain 0` },
        note: { vi: "Nhánh rỗng không đóng góp cạnh cùng giá trị.", en: "An empty branch contributes no equal-value edge." },
        line: 5,
        returnGain: 0,
      });
      callStack.pop();
      return { gain: 0, armIds: [] };
    }

    activePath.push(node);
    pushStep({
      phase: "enter",
      event: "enter",
      title: { vi: `Vào node ${node.val}`, en: `Enter node ${node.val}` },
      note: { vi: "Chưa thể tính gain trước khi hai cây con return.", en: "The gain cannot be computed until both children return." },
      line: 4,
      current: node,
    });

    frame.stage = "call-left";
    pushStep({
      phase: "call-left",
      event: "call-left",
      title: { vi: `DFS con trái của ${node.val}`, en: `DFS the left child of ${node.val}` },
      note: { vi: "Đi xuống nhánh trái trước theo postorder.", en: "Descend into the left subtree first in postorder." },
      line: 6,
      current: node,
    });
    const leftResult = dfs(node.left, "left");
    const leftRaw = leftResult.gain;
    frame.leftRaw = leftRaw;
    frame.stage = "left-return";
    pushStep({
      phase: "left-return",
      event: "left-return",
      title: { vi: `Con trái trả raw gain ${leftRaw}`, en: `Left child returns raw gain ${leftRaw}` },
      note: node.left
        ? { vi: `Đây là gain dài nhất bắt đầu tại node con ${node.left.val}; bước sau mới kiểm tra có nối được qua cạnh hay không.`, en: `This is the longest gain starting at child ${node.left.val}; the next step checks whether the edge can connect.` }
        : { vi: "Không có con trái nên raw gain bằng 0.", en: "There is no left child, so the raw gain is 0." },
      line: 6,
      current: node,
      leftRaw,
      leftReady: true,
    });

    frame.stage = "call-right";
    pushStep({
      phase: "call-right",
      event: "call-right",
      title: { vi: `DFS con phải của ${node.val}`, en: `DFS the right child of ${node.val}` },
      note: { vi: "Giữ raw gain bên trái và tiếp tục tính nhánh phải.", en: "Keep the left raw gain and compute the right subtree." },
      line: 7,
      current: node,
      leftRaw,
      leftReady: true,
    });
    const rightResult = dfs(node.right, "right");
    const rightRaw = rightResult.gain;
    frame.rightRaw = rightRaw;
    frame.stage = "right-return";
    pushStep({
      phase: "right-return",
      event: "right-return",
      title: { vi: `Con phải trả raw gain ${rightRaw}`, en: `Right child returns raw gain ${rightRaw}` },
      note: node.right
        ? { vi: `Hai raw gain đã sẵn sàng: left=${leftRaw}, right=${rightRaw}.`, en: `Both raw gains are ready: left=${leftRaw}, right=${rightRaw}.` }
        : { vi: "Không có con phải nên raw gain bằng 0.", en: "There is no right child, so the raw gain is 0." },
      line: 7,
      current: node,
      leftRaw,
      rightRaw,
      leftReady: true,
      rightReady: true,
    });

    const leftMatch = Boolean(node.left && node.left.val === node.val);
    const leftArrow = leftMatch ? leftRaw + 1 : 0;
    frame.stage = "filter-left";
    pushStep({
      phase: "filter-left",
      event: "filter-left",
      title: leftMatch
        ? { vi: `${node.left.val} = ${node.val} → left_arrow = ${leftRaw} + 1`, en: `${node.left.val} = ${node.val} → left_arrow = ${leftRaw} + 1` }
        : { vi: `${node.left ? node.left.val : "None"} ≠ ${node.val} → left_arrow = 0`, en: `${node.left ? node.left.val : "None"} ≠ ${node.val} → left_arrow = 0` },
      note: leftMatch
        ? { vi: `Cạnh trái cùng giá trị nên nối thêm 1 cạnh: ${leftArrow}.`, en: `The left edge has the same value, so extend it by one edge: ${leftArrow}.` }
        : { vi: "Giá trị khác nhau (hoặc không có con) nên cạnh trái bị chặn.", en: "A different value (or no child) blocks the left edge." },
      line: 8,
      current: node,
      leftRaw,
      rightRaw,
      leftArrow,
      leftReady: true,
      rightReady: true,
    });

    const rightMatch = Boolean(node.right && node.right.val === node.val);
    const rightArrow = rightMatch ? rightRaw + 1 : 0;
    frame.stage = "filter-right";
    pushStep({
      phase: "filter-right",
      event: "filter-right",
      title: rightMatch
        ? { vi: `${node.right.val} = ${node.val} → right_arrow = ${rightRaw} + 1`, en: `${node.right.val} = ${node.val} → right_arrow = ${rightRaw} + 1` }
        : { vi: `${node.right ? node.right.val : "None"} ≠ ${node.val} → right_arrow = 0`, en: `${node.right ? node.right.val : "None"} ≠ ${node.val} → right_arrow = 0` },
      note: rightMatch
        ? { vi: `Cạnh phải cùng giá trị nên nối thêm 1 cạnh: ${rightArrow}.`, en: `The right edge has the same value, so extend it by one edge: ${rightArrow}.` }
        : { vi: "Giá trị khác nhau (hoặc không có con) nên cạnh phải bị chặn.", en: "A different value (or no child) blocks the right edge." },
      line: 9,
      current: node,
      leftRaw,
      rightRaw,
      leftArrow,
      rightArrow,
      leftReady: true,
      rightReady: true,
    });

    const through = leftArrow + rightArrow;
    const bestBefore = best;
    const bestUpdated = through > best;
    const leftArmIds = leftMatch ? leftResult.armIds : [];
    const rightArmIds = rightMatch ? rightResult.armIds : [];
    if (bestUpdated) {
      best = through;
      bestPathIds = [...leftArmIds, node.id, ...rightArmIds];
      bestPathValues = [
        ...[...leftArmIds].reverse().map((id) => nodesById.get(id).val),
        node.val,
        ...rightArmIds.map((id) => nodesById.get(id).val),
      ];
    }
    frame.stage = bestUpdated ? "best-update" : "best-keep";
    pushStep({
      phase: bestUpdated ? "best-update" : "best-keep",
      event: bestUpdated ? "best-update" : "best-keep",
      title: bestUpdated
        ? { vi: `best: ${bestBefore} → ${best}`, en: `best: ${bestBefore} → ${best}` }
        : { vi: `Giữ best = ${best}`, en: `Keep best = ${best}` },
      note: {
        vi: `Path đi qua node ${node.val} dùng được cả hai tay: ${leftArrow} + ${rightArrow} = ${through} cạnh.`,
        en: `The path through node ${node.val} may use both arms: ${leftArrow} + ${rightArrow} = ${through} edges.`,
      },
      line: 10,
      current: node,
      leftRaw,
      rightRaw,
      leftArrow,
      rightArrow,
      leftReady: true,
      rightReady: true,
      through,
      bestBefore,
      bestUpdated,
    });

    const chooseLeft = leftArrow >= rightArrow;
    const returnGain = Math.max(leftArrow, rightArrow);
    const chosenArm = returnGain === 0 ? "none" : chooseLeft ? "left" : "right";
    const armIds = returnGain === 0
      ? [node.id]
      : [node.id, ...(chooseLeft ? leftArmIds : rightArmIds)];
    returned.set(node.id, returnGain);
    processed.push({
      id: node.id,
      value: node.val,
      leftArrow,
      rightArrow,
      through,
      returnGain,
      bestAfter: best,
    });
    frame.stage = "return-gain";
    pushStep({
      phase: "return-gain",
      event: "return-gain",
      title: { vi: `Return max(${leftArrow}, ${rightArrow}) = ${returnGain}`, en: `Return max(${leftArrow}, ${rightArrow}) = ${returnGain}` },
      note: returnGain
        ? { vi: `Cha chỉ có thể tiếp tục qua một phía, nên chọn tay ${chosenArm === "left" ? "trái" : "phải"}.`, en: `The parent can continue through only one side, so choose the ${chosenArm} arm.` }
        : { vi: "Không có cạnh cùng giá trị để kéo dài lên cha.", en: "There is no equal-value edge to extend to the parent." },
      line: 11,
      current: node,
      leftRaw,
      rightRaw,
      leftArrow,
      rightArrow,
      leftReady: true,
      rightReady: true,
      through,
      bestBefore,
      bestUpdated,
      returnGain,
      chosenArm,
    });
    activePath.pop();
    callStack.pop();
    return { gain: returnGain, armIds };
  }

  dfs(root, "root");
  if (root && bestPathIds.length === 0) {
    bestPathIds = [root.id];
    bestPathValues = [root.val];
  }
  pushStep({
    phase: "done",
    event: "done",
    title: { vi: `Longest univalue path = ${best}`, en: `Longest univalue path = ${best}` },
    note: bestPathValues.length
      ? { vi: `Path tốt nhất: ${bestPathValues.join(" → ")} (${best} cạnh).`, en: `Best path: ${bestPathValues.join(" → ")} (${best} edges).` }
      : { vi: "Cây rỗng nên kết quả bằng 0.", en: "The tree is empty, so the result is 0." },
    line: 13,
    through: best,
    returnGain: root ? returned.get(root.id) : 0,
    final: true,
  });
  return { input, answer: best, steps };
}

// ─── 1372: Longest ZigZag Path in a Binary Tree ───
function buildSteps1372(input) {
  const root = parseTreeEssentialsInput(input, { allowEmpty: true, minValue: 1, maxValue: 100, maxNodes: 31 });
  const steps = [];
  const callStack = [];
  const activePath = [];
  const returned = new Map();
  const processed = [];
  const nodesById = new Map();
  (function collect(node) {
    if (!node) return;
    nodesById.set(node.id, node);
    collect(node.left);
    collect(node.right);
  })(root);

  let best = 0;
  let bestPathIds = [];
  let bestPathValues = [];
  let bestDirections = [];
  const stages = [
    { vi: "DFS xuống lá", en: "Descend to leaves" },
    { vi: "Nhận cặp L / R", en: "Receive the L / R pair" },
    { vi: "Đổi hướng", en: "Switch direction" },
    { vi: "Cập nhật best", en: "Update the best" },
  ];
  const stageFor = (phase) => {
    if (["intro", "enter", "return-null", "call-left", "call-right"].includes(phase)) return 0;
    if (["left-return", "right-return"].includes(phase)) return 1;
    if (["build-left", "build-right"].includes(phase)) return 2;
    return 3;
  };
  const directionsFor = (ids) => {
    const directions = [];
    for (let index = 0; index + 1 < ids.length; index++) {
      const parent = nodesById.get(ids[index]);
      directions.push(parent && parent.left && parent.left.id === ids[index + 1] ? "L" : "R");
    }
    return directions;
  };
  const stackState = () => callStack.map((frame) => ({
    value: frame.node ? frame.node.val : "None",
    side: frame.side,
    stage: frame.stage,
    leftPair: frame.leftPair ? { ...frame.leftPair } : null,
    rightPair: frame.rightPair ? { ...frame.rightPair } : null,
  }));
  const pathState = () => activePath.map((node, index) => ({ id: node.id, value: node.val, current: index === activePath.length - 1 }));
  const annotationsFor = (current) => {
    const annotations = {};
    returned.forEach((pair, id) => {
      annotations[id] = { label: `L${pair.left} · R${pair.right}`, kind: "zz1372-returned" };
    });
    if (current) annotations[current.id] = { label: "CURRENT", kind: "zz1372-current" };
    return annotations;
  };
  const childState = (child, pair, ready) => ({
    id: child ? child.id : null,
    value: child ? child.val : null,
    ready,
    left: ready && pair ? pair.left : null,
    right: ready && pair ? pair.right : null,
  });
  const pushStep = ({
    phase, event, title, note, line, current = null,
    leftPair = null, rightPair = null, leftReady = false, rightReady = false,
    goLeft = null, goRight = null, localBest = null, bestBefore = null,
    bestUpdated = false, returnPair = null, candidatePathIds = [], final = false,
  }) => {
    const activeIds = new Set(activePath.map((node) => node.id));
    const treeStep = snapshot(root, {
      title,
      hlSet: new Set(current ? [current.id] : []),
      wordSet: final ? new Set(bestPathIds) : activeIds,
      annotations: annotationsFor(current),
      codeLines: line ? [line] : [],
      vars: [
        { name: "go_left", value: goLeft ?? "—" },
        { name: "go_right", value: goRight ?? "—" },
        { name: "local_best", value: localBest ?? "—" },
        { name: "best", value: best },
        { name: "return", value: returnPair ? `(${returnPair.left}, ${returnPair.right})` : "—" },
      ],
      note,
    });
    treeStep.zigzag1372View = {
      problemId: 1372,
      stages,
      stage: stageFor(phase),
      phase,
      event,
      current: current ? { id: current.id, value: current.val } : null,
      leftChild: current ? childState(current.left, leftPair, leftReady) : null,
      rightChild: current ? childState(current.right, rightPair, rightReady) : null,
      leftPair: leftPair ? { ...leftPair } : null,
      rightPair: rightPair ? { ...rightPair } : null,
      goLeft,
      goRight,
      localBest,
      bestBefore,
      best,
      bestUpdated,
      returnPair: returnPair ? { ...returnPair } : null,
      candidatePath: candidatePathIds.map((id) => nodesById.get(id).val),
      candidateDirections: directionsFor(candidatePathIds),
      path: pathState(),
      stack: stackState(),
      processed: processed.map((item) => ({ ...item })),
      bestPath: [...bestPathValues],
      bestDirections: [...bestDirections],
    };
    treeStep.final = final;
    steps.push(treeStep);
  };

  pushStep({
    phase: "intro", event: "rule",
    title: { vi: "Sau L phải là R; sau R phải là L", en: "After L must come R; after R must come L" },
    note: {
      vi: "Mỗi node trả một cặp: độ dài nếu cạnh đầu tiên đi trái (L) và nếu cạnh đầu tiên đi phải (R). None trả (-1, -1) để lá tự nhiên nhận (0, 0).",
      en: "Each node returns a pair: the length when the first edge goes left (L) and when it goes right (R). None returns (-1, -1), so a leaf naturally gets (0, 0).",
    },
    line: 3,
  });

  function dfs(node, side) {
    const frame = { node, side, stage: "enter", leftPair: null, rightPair: null };
    callStack.push(frame);
    if (!node) {
      pushStep({
        phase: "return-null", event: "return-null",
        title: { vi: `${side} là None → trả (-1, -1)`, en: `${side} is None → return (-1, -1)` },
        note: { vi: "Cộng một cạnh vào -1 sẽ cho 0, đúng với hướng không có child.", en: "Adding one edge to -1 gives 0, which is correct for a direction with no child." },
        line: 6,
        returnPair: { left: -1, right: -1 },
      });
      callStack.pop();
      return { left: -1, right: -1, leftPath: [], rightPath: [] };
    }

    activePath.push(node);
    pushStep({
      phase: "enter", event: "enter",
      title: { vi: `Vào node ${node.val}`, en: `Enter node ${node.val}` },
      note: { vi: "Tính hai cây con trước theo postorder.", en: "Compute both children first in postorder." },
      line: 4, current: node,
    });

    frame.stage = "call-left";
    pushStep({
      phase: "call-left", event: "call-left",
      title: { vi: `DFS con trái của ${node.val}`, en: `DFS the left child of ${node.val}` },
      note: { vi: "Cần cặp (L, R) của con trái.", en: "We need the left child's (L, R) pair." },
      line: 7, current: node,
    });
    const leftResult = dfs(node.left, "left");
    const leftPair = { left: leftResult.left, right: leftResult.right };
    frame.leftPair = leftPair;
    frame.stage = "left-return";
    pushStep({
      phase: "left-return", event: "left-return",
      title: { vi: `Con trái trả (L=${leftPair.left}, R=${leftPair.right})`, en: `Left child returns (L=${leftPair.left}, R=${leftPair.right})` },
      note: { vi: "Đi trái bây giờ thì tại child phải đổi sang phải, nên dùng R của child.", en: "Going left now means the child must switch right, so use the child's R value." },
      line: 7, current: node, leftPair, leftReady: true,
    });

    frame.stage = "call-right";
    pushStep({
      phase: "call-right", event: "call-right",
      title: { vi: `DFS con phải của ${node.val}`, en: `DFS the right child of ${node.val}` },
      note: { vi: "Giữ cặp bên trái và tính cặp của con phải.", en: "Keep the left pair and compute the right child's pair." },
      line: 8, current: node, leftPair, leftReady: true,
    });
    const rightResult = dfs(node.right, "right");
    const rightPair = { left: rightResult.left, right: rightResult.right };
    frame.rightPair = rightPair;
    frame.stage = "right-return";
    pushStep({
      phase: "right-return", event: "right-return",
      title: { vi: `Con phải trả (L=${rightPair.left}, R=${rightPair.right})`, en: `Right child returns (L=${rightPair.left}, R=${rightPair.right})` },
      note: { vi: "Đã có đủ hai cặp để xây hai lựa chọn tại node hiện tại.", en: "Both pairs are ready, so we can build the two choices at this node." },
      line: 8, current: node, leftPair, rightPair, leftReady: true, rightReady: true,
    });

    const goLeft = 1 + leftPair.right;
    const leftPath = node.left ? [node.id, ...leftResult.rightPath] : [node.id];
    frame.stage = "build-left";
    pushStep({
      phase: "build-left", event: "build-left",
      title: { vi: `Đi L trước: 1 + child.R(${leftPair.right}) = ${goLeft}`, en: `Start L: 1 + child.R(${leftPair.right}) = ${goLeft}` },
      note: { vi: "Cạnh đầu là L, vì vậy hướng cần dùng ở con trái là R.", en: "The first edge is L, so the required direction at the left child is R." },
      line: 9, current: node, leftPair, rightPair, leftReady: true, rightReady: true,
      goLeft, candidatePathIds: leftPath,
    });

    const goRight = 1 + rightPair.left;
    const rightPath = node.right ? [node.id, ...rightResult.leftPath] : [node.id];
    frame.stage = "build-right";
    pushStep({
      phase: "build-right", event: "build-right",
      title: { vi: `Đi R trước: 1 + child.L(${rightPair.left}) = ${goRight}`, en: `Start R: 1 + child.L(${rightPair.left}) = ${goRight}` },
      note: { vi: "Cạnh đầu là R, vì vậy hướng cần dùng ở con phải là L.", en: "The first edge is R, so the required direction at the right child is L." },
      line: 10, current: node, leftPair, rightPair, leftReady: true, rightReady: true,
      goLeft, goRight, candidatePathIds: goLeft >= goRight ? leftPath : rightPath,
    });

    const localBest = Math.max(goLeft, goRight);
    const candidatePathIds = goLeft >= goRight ? leftPath : rightPath;
    const bestBefore = best;
    const bestUpdated = localBest > best;
    if (bestUpdated) {
      best = localBest;
      bestPathIds = [...candidatePathIds];
      bestPathValues = bestPathIds.map((id) => nodesById.get(id).val);
      bestDirections = directionsFor(bestPathIds);
    }
    frame.stage = bestUpdated ? "best-update" : "best-keep";
    pushStep({
      phase: bestUpdated ? "best-update" : "best-keep",
      event: bestUpdated ? "best-update" : "best-keep",
      title: bestUpdated ? { vi: `best: ${bestBefore} → ${best}`, en: `best: ${bestBefore} → ${best}` } : { vi: `Giữ best = ${best}`, en: `Keep best = ${best}` },
      note: { vi: `Node ${node.val}: local best = max(${goLeft}, ${goRight}) = ${localBest} cạnh.`, en: `Node ${node.val}: local best = max(${goLeft}, ${goRight}) = ${localBest} edges.` },
      line: 11, current: node, leftPair, rightPair, leftReady: true, rightReady: true,
      goLeft, goRight, localBest, bestBefore, bestUpdated, candidatePathIds,
    });

    const returnPair = { left: goLeft, right: goRight };
    returned.set(node.id, returnPair);
    processed.push({ id: node.id, value: node.val, goLeft, goRight, localBest, bestAfter: best });
    frame.stage = "return-pair";
    pushStep({
      phase: "return-pair", event: "return-pair",
      title: { vi: `Return (L=${goLeft}, R=${goRight})`, en: `Return (L=${goLeft}, R=${goRight})` },
      note: { vi: "Trả cả hai lựa chọn vì cha chưa biết nó sẽ đi vào node này từ phía nào.", en: "Return both choices because the parent does not yet know from which direction it will enter this node." },
      line: 12, current: node, leftPair, rightPair, leftReady: true, rightReady: true,
      goLeft, goRight, localBest, bestBefore, bestUpdated, returnPair, candidatePathIds,
    });
    activePath.pop();
    callStack.pop();
    return { left: goLeft, right: goRight, leftPath, rightPath };
  }

  const rootPair = dfs(root, "root");
  if (root && bestPathIds.length === 0) {
    bestPathIds = [root.id];
    bestPathValues = [root.val];
  }
  pushStep({
    phase: "done", event: "done",
    title: { vi: `Longest ZigZag = ${best}`, en: `Longest ZigZag = ${best}` },
    note: bestPathValues.length
      ? { vi: `Path tốt nhất: ${bestPathValues.join(" → ")} · hướng ${bestDirections.join(" → ") || "không có cạnh"} · ${best} cạnh.`, en: `Best path: ${bestPathValues.join(" → ")} · directions ${bestDirections.join(" → ") || "no edge"} · ${best} edges.` }
      : { vi: "Cây rỗng nên kết quả bằng 0.", en: "The tree is empty, so the result is 0." },
    line: 14, localBest: best, returnPair: { left: rootPair.left, right: rootPair.right }, final: true,
  });
  return { input, answer: best, steps };
}

// ─── 111: Minimum Depth of Binary Tree ───
function buildSteps111(input) {
  const root = parseTree(input);
  const steps = [];
  steps.push(snapshot(root, {
    title: { vi: "Độ sâu nhỏ nhất của cây", en: "Minimum depth of binary tree" },
    codeLines: [2, 3],
    vars: [{ name: "rule", value: "depth = 1 + min(left, right) if both exist" }],
    note: {
      vi: `Tìm đường NGẮN NHẤT từ gốc xuống lá. Lưu ý: nếu node CHỈ có 1 con, không được lấy min với 0 (vì phía null không phải lá).`,
      en: `Find the SHORTEST path from root to leaf. Note: if a node has ONLY one child, don't min with 0 (the null side is not a leaf).`,
    },
  }));
  let answer = 0;
  function dfs(node) {
    if (!node) return 0;
    const l = dfs(node.left);
    const r = dfs(node.right);
    let d;
    if (l === 0 && r === 0) {
      d = 1; // leaf node
    } else if (l === 0) {
      d = 1 + r; // only right child exists
    } else if (r === 0) {
      d = 1 + l; // only left child exists
    } else {
      d = 1 + Math.min(l, r); // both children exist
    }
    const reason = (l === 0 && r === 0)
      ? { vi: `Lá → depth = 1.`, en: `Leaf → depth = 1.` }
      : (l === 0)
        ? { vi: `Chỉ có con phải (depth ${r}), bỏ qua null trái → depth = 1 + ${r} = ${d}.`, en: `Only right child (depth ${r}), skip null left → depth = 1 + ${r} = ${d}.` }
        : (r === 0)
          ? { vi: `Chỉ có con trái (depth ${l}), bỏ qua null phải → depth = 1 + ${l} = ${d}.`, en: `Only left child (depth ${l}), skip null right → depth = 1 + ${l} = ${d}.` }
          : { vi: `Hai con: depth = 1 + min(${l}, ${r}) = ${d}.`, en: `Both children: depth = 1 + min(${l}, ${r}) = ${d}.` };
    steps.push(snapshot(root, {
      title: { vi: `Nút ${node.val}: minDepth = ${d}`, en: `Node ${node.val}: minDepth = ${d}` },
      hlSet: new Set([node.id]),
      codeLines: [4, 5, 6, 7],
      vars: [
        { name: "node", value: node.val },
        { name: "left depth", value: l },
        { name: "right depth", value: r },
        { name: "minDepth", value: d },
      ],
      note: reason,
    }));
    return d;
  }
  const ans = dfs(root);
  answer = ans;
  const fs = snapshot(root, {
    title: { vi: `Min depth = ${answer}`, en: `Min depth = ${answer}` },
    vars: [{ name: "answer", value: answer }],
    note: {
      vi: `Độ sâu nhỏ nhất (đường ngắn nhất gốc→lá) = ${answer}.`,
      en: `Minimum depth (shortest root→leaf path) = ${answer}.`,
    },
  });
  fs.final = true;
  steps.push(fs);
  return { input, answer, steps };
}

/**
 * LeetCode 114: Flatten Binary Tree to Linked List.
 * Iteratively splice each left subtree between the current node and its
 * original right subtree. The result follows preorder through right pointers.
 */
function buildSteps114(input) {
  const root = parseTree(input);
  const steps = [];

  function chainIds() {
    const ids = new Set();
    let node = root;
    while (node) {
      ids.add(node.id);
      node = node.right;
    }
    return ids;
  }

  function snap(opts) {
    const annotations = {};
    if (opts.cur) annotations[opts.cur.id] = { label: "cur", kind: "current" };
    if (opts.predecessor) annotations[opts.predecessor.id] = { label: "pred", kind: "predecessor" };
    const step = snapshot(root, {
      title: opts.title,
      hlSet: new Set([opts.cur, opts.predecessor].filter(Boolean).map((node) => node.id)),
      wordSet: opts.wordSet || chainIds(),
      annotations,
      nullChildren: opts.nullChildren || [],
      codeLines: opts.codeLines,
      vars: opts.vars || [],
      note: opts.note,
    });
    if (opts.final) step.final = true;
    steps.push(step);
  }

  if (!root) {
    snap({
      title: { vi: "Cây rỗng → không cần thay đổi", en: "Empty tree → no changes needed" },
      codeLines: [2], final: true,
      vars: [{ name: "root", value: "None" }],
      note: { vi: "Không có node để flatten.", en: "There is no node to flatten." },
    });
    return { input, answer: [], steps };
  }

  let cur = root;
  snap({
    title: { vi: `cur = root (${cur.val})`, en: `cur = root (${cur.val})` },
    codeLines: [3], cur,
    vars: [{ name: "cur", value: cur.val }],
    note: { vi: "Bắt đầu tại root. Chuỗi kết quả cuối cùng sẽ đi qua các con trỏ right theo preorder.", en: "Start at root. The final chain follows right pointers in preorder." },
  });

  while (cur) {
    snap({
      title: { vi: `while cur: cur = ${cur.val}`, en: `while cur: cur = ${cur.val}` },
      codeLines: [4], cur,
      vars: [{ name: "cur", value: cur.val }],
      note: { vi: "cur tồn tại, xử lý node này.", en: "cur exists, so process this node." },
    });

    const hasLeft = Boolean(cur.left);
    snap({
      title: { vi: `if cur.left → ${hasLeft}`, en: `if cur.left → ${hasLeft}` },
      codeLines: [5], cur,
      vars: [{ name: "cur.left", value: hasLeft ? cur.left.val : "None" }],
      note: hasLeft
        ? { vi: `Có cây con trái bắt đầu tại ${cur.left.val}; cần chèn nó sau cur.`, en: `A left subtree starts at ${cur.left.val}; splice it after cur.` }
        : { vi: "Không có cây con trái, liên kết right hiện tại đã đúng; chỉ cần tiến cur.", en: "There is no left subtree, so the current right link is already correct; advance cur." },
    });

    if (hasLeft) {
      let predecessor = cur.left;
      snap({
        title: { vi: `predecessor = cur.left → ${predecessor.val}`, en: `predecessor = cur.left → ${predecessor.val}` },
        codeLines: [6], cur, predecessor,
        vars: [{ name: "cur", value: cur.val }, { name: "predecessor", value: predecessor.val }],
        note: { vi: "Tìm node ngoài cùng bên phải của cây con trái. Node này sẽ nối lại với cây con phải cũ.", en: "Find the rightmost node of the left subtree. It will reconnect to the old right subtree." },
      });

      while (predecessor.right) {
        snap({
          title: { vi: `while predecessor.right: ${predecessor.val}.right = ${predecessor.right.val}`, en: `while predecessor.right: ${predecessor.val}.right = ${predecessor.right.val}` },
          codeLines: [7], cur, predecessor,
          vars: [{ name: "predecessor", value: predecessor.val }, { name: "predecessor.right", value: predecessor.right.val }],
          note: { vi: "Chưa phải node phải nhất của cây con trái, tiếp tục đi sang phải.", en: "This is not yet the rightmost node of the left subtree, so continue rightward." },
        });
        predecessor = predecessor.right;
        snap({
          title: { vi: `predecessor = predecessor.right → ${predecessor.val}`, en: `predecessor = predecessor.right → ${predecessor.val}` },
          codeLines: [8], cur, predecessor,
          vars: [{ name: "predecessor", value: predecessor.val }],
          note: { vi: "Cập nhật predecessor sang node kế tiếp bên phải.", en: "Advance predecessor to the next right node." },
        });
      }

      const oldRight = cur.right;
      // Detach the old right edge in the visual model before showing its new
      // owner. This avoids a temporary two-parent DAG in the tree renderer.
      cur.right = null;
      predecessor.right = oldRight;
      snap({
        title: { vi: `${predecessor.val}.right = cur.right (${oldRight ? oldRight.val : "None"})`, en: `${predecessor.val}.right = cur.right (${oldRight ? oldRight.val : "None"})` },
        codeLines: [9], cur, predecessor,
        vars: [{ name: "predecessor", value: predecessor.val }, { name: "old right subtree", value: oldRight ? oldRight.val : "None" }],
        note: { vi: "Nối đuôi của cây trái với cây phải cũ để không mất bất kỳ node nào.", en: "Connect the left subtree's tail to the old right subtree so no node is lost." },
      });

      const leftRoot = cur.left;
      // Likewise, detach the old left edge before it becomes cur.right so
      // each snapshot remains a renderable tree rather than a shared subtree.
      cur.left = null;
      cur.right = leftRoot;
      snap({
        title: { vi: `cur.right = cur.left → ${cur.val}.right = ${leftRoot.val}`, en: `cur.right = cur.left → ${cur.val}.right = ${leftRoot.val}` },
        codeLines: [10], cur, predecessor,
        vars: [{ name: "cur.right", value: leftRoot.val }],
        note: { vi: "Đưa cả cây trái sang right, đúng thứ tự preorder: cur → left subtree → right subtree cũ.", en: "Move the full left subtree to right, yielding preorder: cur → left subtree → old right subtree." },
      });

      cur.left = null;
      snap({
        title: { vi: `${cur.val}.left = None`, en: `${cur.val}.left = None` },
        codeLines: [11], cur, predecessor,
        nullChildren: [{ id: `null-left-${cur.id}`, parentId: cur.id, side: "left" }],
        vars: [{ name: "cur.left", value: "None" }],
        note: { vi: "Xóa con trỏ left. Mỗi node của linked list kết quả chỉ còn right (next).", en: "Clear left. Each node in the final linked list has only right (next)." },
      });
    }

    cur = cur.right;
    snap({
      title: { vi: `cur = cur.right → ${cur ? cur.val : "None"}`, en: `cur = cur.right → ${cur ? cur.val : "None"}` },
      codeLines: [12], cur,
      vars: [{ name: "cur", value: cur ? cur.val : "None" }],
      note: { vi: cur ? "Tiến theo liên kết right vừa được xác lập để xử lý node kế tiếp." : "Đã đi qua cuối chuỗi right." , en: cur ? "Advance through the newly established right link to process the next node." : "Reached the end of the right chain." },
    });
  }

  const order = [];
  let node = root;
  while (node) {
    order.push(node.val);
    node = node.right;
  }
  snap({
    title: { vi: `return → ${order.join(" → ")}`, en: `return → ${order.join(" → ")}` },
    codeLines: [13], final: true,
    vars: [{ name: "right-only chain", value: order.join(" → ") }],
    note: { vi: `Cây đã được flatten thành linked list theo preorder: ${order.join(" → ")}. Tất cả left đều là None.`, en: `The tree is flattened into a preorder linked list: ${order.join(" → ")}. Every left pointer is None.` },
  });
  return { input, answer: order, steps };
}

function parsePalindromePathInput(input) {
  const raw = String(input || "").trim();
  const parts = raw.split("|").map((part) => part.trim());
  if (parts.length !== 2 || !parts[0] || !parts[1]) {
    throw new Error("Input format: parent array | s. Example: -1,0,0,1,1,2|acaabc");
  }
  const parent = parts[0].split(",").map((token) => {
    const value = Number(token.trim());
    if (!Number.isInteger(value)) throw new Error("parent must contain integers.");
    return value;
  });
  const s = parts[1];
  if (parent.length !== s.length) {
    throw new Error("parent.length must equal s.length.");
  }
  if (parent[0] !== -1) {
    throw new Error("parent[0] must be -1.");
  }
  for (let i = 1; i < parent.length; i++) {
    if (parent[i] < 0 || parent[i] >= parent.length) {
      throw new Error(`parent[${i}] is outside the node range.`);
    }
  }
  if (!/^[a-z]+$/.test(s)) {
    throw new Error("s must contain lowercase English letters only.");
  }
  return { parent, s };
}

function buildSteps2791(input) {
  const { parent, s } = parsePalindromePathInput(input);
  const n = parent.length;
  const children = Array.from({ length: n }, () => []);
  for (let node = 1; node < n; node++) children[parent[node]].push(node);

  const bitName = (bit) => String.fromCharCode(97 + bit);
  const letterBit = (ch) => ch.charCodeAt(0) - 97;
  // Only letters that actually label an edge can ever appear in a mask, so the
  // visualization shows a compact parity row over those letters instead of 26 bits.
  const alphabet = [...new Set(s.slice(1).split(""))].sort();
  const oddLetters = (mask) => {
    const letters = [];
    for (let bit = 0; bit < 26; bit++) if (mask & (1 << bit)) letters.push(bitName(bit));
    return letters;
  };
  const oddText = (mask) => oddLetters(mask).join("") || "∅";
  const parityRow = (mask) => alphabet.map((ch) => ({ letter: ch, odd: Boolean(mask & (1 << letterBit(ch))) }));
  const popcount = (mask) => oddLetters(mask).length;

  // depth + masks in index order so the walkthrough matches `for mask in masks`.
  const masks = Array(n).fill(0);
  const depth = Array(n).fill(0);
  const dfsOrder = [];
  (function dfsMask(node) {
    dfsOrder.push(node);
    for (const child of children[node]) {
      masks[child] = masks[node] ^ (1 << letterBit(s[child]));
      depth[child] = depth[node] + 1;
      dfsMask(child);
    }
  })(0);

  const xPos = Array(n).fill(0);
  let nextX = 0;
  (function assignX(node) {
    if (children[node].length === 0) {
      xPos[node] = nextX++;
      return;
    }
    children[node].forEach(assignX);
    xPos[node] = children[node].reduce((sum, child) => sum + xPos[child], 0) / children[node].length;
  })(0);

  // Real letters along u ↔ v, used to prove the pair really is a palindrome.
  function pathLetters(u, v) {
    const fromU = [];
    const fromV = [];
    let a = u;
    let b = v;
    while (depth[a] > depth[b]) { fromU.push(s[a]); a = parent[a]; }
    while (depth[b] > depth[a]) { fromV.push(s[b]); b = parent[b]; }
    while (a !== b) { fromU.push(s[a]); a = parent[a]; fromV.push(s[b]); b = parent[b]; }
    return { letters: [...fromU, ...fromV.reverse()], lca: a };
  }

  function palindromeArrangement(letters) {
    const counts = new Map();
    for (const ch of letters) counts.set(ch, (counts.get(ch) || 0) + 1);
    let middle = "";
    let half = "";
    for (const ch of [...counts.keys()].sort()) {
      if (counts.get(ch) % 2) middle = ch;
      half += ch.repeat(Math.floor(counts.get(ch) / 2));
    }
    return half + middle + [...half].reverse().join("");
  }

  const counterText = (counter) => {
    const entries = Object.keys(counter).map(Number).filter((mask) => counter[mask] > 0)
      .sort((a, b) => a - b).slice(0, 8).map((mask) => `${oddText(mask)}:${counter[mask]}`);
    return `{${entries.join(", ")}}`;
  };
  const counterItems = (counter, nodesByMask, highlightMasks) => Object.keys(counter)
    .map(Number).filter((mask) => counter[mask] > 0).sort((a, b) => a - b)
    .map((mask) => ({
      mask,
      odd: oddText(mask),
      parity: parityRow(mask),
      count: counter[mask],
      nodes: [...(nodesByMask[mask] || [])],
      matched: Boolean(highlightMasks && highlightMasks.has(mask)),
    }));

  const makeTree = (active, processed, partners, pathNodes) => ({
    nodes: Array.from({ length: n }, (_, node) => ({
      id: node,
      // Keep each node on one measured line so the shared tree renderer can
      // size a readable pill instead of squeezing variable text into a circle.
      label: node === 0
        ? `#0 · ROOT · odd:{${oddText(masks[node])}}`
        : `#${node} · +${s[node]} · odd:{${oddText(masks[node])}}`,
      x: xPos[node],
      y: depth[node],
      parentId: parent[node] === -1 ? null : parent[node],
      hl: node === active,
      isWord: processed.has(node) || node === active,
    })),
    annotations: Object.fromEntries(
      (pathNodes || []).map((node) => [node, { label: "PATH", kind: "md-next" }])
        .concat((partners || []).map((node) => [node, { label: "PAIR ✓", kind: "md-next" }]))
        .concat(active === null ? [] : [[active, { label: "CURRENT", kind: "md-current" }]]),
    ),
    showLevels: true,
  });

  const steps = [];
  const processed = new Set();
  const seenByMask = {};
  const nodesByMask = {};
  const allPairs = [];
  let answer = 0;

  const baseView = (extra) => ({
    alphabet,
    answerBefore: answer,
    add: 0,
    answerAfter: answer,
    lookups: [],
    matches: [],
    pairsFound: [],
    totalPairs: allPairs.length,
    recentPairs: allPairs.slice(-6),
    counter: counterItems(seenByMask, nodesByMask, null),
    ...extra,
  });

  steps.push({
    title: { vi: "Ý tưởng: parity mask thay vì liệt kê mọi đường", en: "Idea: parity masks instead of listing every path" },
    arr: [],
    tree: makeTree(0, processed, [], []),
    highlight: [],
    mark: [],
    codeLines: [9, 10],
    vars: [
      { name: "parent", value: `[${parent.join(",")}]` },
      { name: "s", value: `"${s}"` },
      { name: "letters in tree", value: alphabet.join("") || "∅" },
    ],
    palPathView: baseView({
      phase: "idea",
      current: { node: 0, mask: 0, odd: oddText(0), parity: parityRow(0), edge: "root", popcount: 0 },
    }),
    note: {
      vi: `Một dãy chữ hoán vị được thành palindrome khi có tối đa 1 chữ xuất hiện lẻ lần. Vì vậy chỉ cần lưu tính chẵn/lẻ (parity) của mỗi chữ, không cần lưu số lượng. mask[node] = tập chữ xuất hiện LẺ lần trên đường root → node. Cây này dùng ${alphabet.length} chữ: ${alphabet.join(", ")}.`,
      en: `Letters can be rearranged into a palindrome when at most one letter occurs an odd number of times. So we only need each letter's parity, not its count. mask[node] = the set of letters appearing an ODD number of times on root → node. This tree uses ${alphabet.length} letters: ${alphabet.join(", ")}.`,
    },
  });

  for (const node of dfsOrder) {
    if (node === 0) continue;
    const bit = letterBit(s[node]);
    steps.push({
      title: { vi: `mask[${node}] = mask[${parent[node]}] XOR '${s[node]}'`, en: `mask[${node}] = mask[${parent[node]}] XOR '${s[node]}'` },
      arr: [],
      tree: makeTree(node, new Set(dfsOrder.slice(0, dfsOrder.indexOf(node))), [], []),
      highlight: [],
      mark: [],
      codeLines: [14, 15],
      vars: [
        { name: `mask[${parent[node]}]`, value: oddText(masks[parent[node]]) },
        { name: "edge letter", value: `'${s[node]}'` },
        { name: `mask[${node}]`, value: oddText(masks[node]) },
      ],
      palPathView: baseView({
        phase: "build",
        current: { node, mask: masks[node], odd: oddText(masks[node]), parity: parityRow(masks[node]), edge: `${parent[node]} → ${node}: '${s[node]}'`, popcount: popcount(masks[node]) },
        xorStep: {
          parentNode: parent[node],
          parentOdd: oddText(masks[parent[node]]),
          parentParity: parityRow(masks[parent[node]]),
          letter: s[node],
          flipped: Boolean(masks[node] & (1 << bit)),
        },
      }),
      note: {
        vi: `Thêm cạnh '${s[node]}' chỉ đảo parity của đúng chữ đó: '${s[node]}' chuyển từ ${(masks[parent[node]] & (1 << bit)) ? "lẻ sang chẵn" : "chẵn sang lẻ"}. mask[${node}] = {${oddText(masks[node])}}.`,
        en: `Adding edge '${s[node]}' flips only that letter's parity: '${s[node]}' goes from ${(masks[parent[node]] & (1 << bit)) ? "odd to even" : "even to odd"}. mask[${node}] = {${oddText(masks[node])}}.`,
      },
    });
  }

  steps.push({
    title: { vi: "Vì sao XOR hai mask cho đúng parity của đường u ↔ v", en: "Why XOR of two masks gives the path parity" },
    arr: [],
    tree: makeTree(null, new Set(dfsOrder), [], []),
    highlight: [],
    mark: [],
    codeLines: [18, 19],
    vars: [{ name: "rule", value: "path(u,v) = mask[u] XOR mask[v]" }],
    palPathView: baseView({ phase: "rule", current: null }),
    note: {
      vi: "Đường root → u và root → v cùng đi qua đoạn root → LCA. Khi XOR, đoạn chung đó xuất hiện 2 lần nên tự triệt tiêu, chỉ còn đúng các cạnh trên đường u ↔ v. Do đó chỉ cần tìm cặp mask có XOR chứa 0 hoặc 1 bit lẻ.",
      en: "Both root → u and root → v share the root → LCA prefix. XOR makes that shared prefix appear twice and cancel, leaving exactly the edges on u ↔ v. So we just need mask pairs whose XOR has 0 or 1 odd bit.",
    },
  });

  for (let node = 0; node < n; node++) {
    const mask = masks[node];
    const currentEdge = node === 0 ? "root" : `${parent[node]} → ${node}: '${s[node]}'`;
    const currentInfo = { node, mask, odd: oddText(mask), parity: parityRow(mask), edge: currentEdge, popcount: popcount(mask) };

    // Probe 1: identical mask (XOR = 0 bits). Probes 2..k: flip one used letter.
    const lookups = [{
      kind: "exact",
      mask,
      label: oddText(mask),
      count: seenByMask[mask] || 0,
      nodes: [...(nodesByMask[mask] || [])],
    }];
    for (const ch of alphabet) {
      const probe = mask ^ (1 << letterBit(ch));
      lookups.push({
        kind: "flip",
        flipLetter: ch,
        mask: probe,
        label: oddText(probe),
        count: seenByMask[probe] || 0,
        nodes: [...(nodesByMask[probe] || [])],
      });
    }
    const add = lookups.reduce((sum, item) => sum + item.count, 0);
    const matchedMasks = new Set(lookups.filter((item) => item.count > 0).map((item) => item.mask));
    const partners = lookups.flatMap((item) => item.nodes);

    const pairsFound = lookups.flatMap((item) => item.nodes.map((other) => {
      const { letters, lca } = pathLetters(other, node);
      const xor = masks[other] ^ mask;
      return {
        u: Math.min(other, node),
        v: Math.max(other, node),
        lca,
        letters: letters.join(""),
        xorOdd: oddText(xor),
        xorPopcount: popcount(xor),
        palindrome: palindromeArrangement(letters),
        kind: item.kind === "exact" ? "even" : "one-odd",
      };
    }));

    steps.push({
      title: { vi: `Node ${node}: thử 1 mask giống + ${alphabet.length} mask lệch 1 chữ`, en: `Node ${node}: probe 1 equal mask + ${alphabet.length} one-letter flips` },
      arr: [],
      tree: makeTree(node, new Set(processed), partners, []),
      highlight: [],
      mark: [],
      codeLines: [21, 22, 23],
      vars: [
        { name: "mask", value: oddText(mask) },
        { name: "seen[mask]", value: seenByMask[mask] || 0 },
        { name: "flip hits", value: lookups.filter((item) => item.kind === "flip" && item.count > 0).map((item) => `${item.flipLetter}:${item.count}`).join(", ") || "none" },
        { name: "add", value: add },
        { name: "ans", value: `${answer} + ${add} = ${answer + add}` },
      ],
      palPathView: baseView({
        phase: "count",
        current: currentInfo,
        add,
        answerAfter: answer + add,
        lookups,
        skippedFlips: 26 - alphabet.length,
        pairsFound,
        matches: lookups.filter((item) => item.count > 0).map((item) => ({
          mask: item.mask,
          odd: oddText(item.mask),
          parity: parityRow(item.mask),
          count: item.count,
          nodes: item.nodes,
          kind: item.kind === "exact" ? "same" : "one-bit",
          flipLetter: item.flipLetter || null,
        })),
        counter: counterItems(seenByMask, nodesByMask, matchedMasks),
      }),
      note: {
        vi: add
          ? `Tìm được ${add} node đã lưu ghép được với node ${node}: ${pairsFound.map((pair) => `(${pair.u},${pair.v}) "${pair.letters}" → "${pair.palindrome}"`).join("; ")}.`
          : `Chưa có mask nào trong counter khớp, nên node ${node} chưa tạo được cặp. ${26 - alphabet.length} phép lật còn lại dùng chữ không có trong cây nên chắc chắn trượt.`,
        en: add
          ? `Found ${add} stored node(s) pairing with node ${node}: ${pairsFound.map((pair) => `(${pair.u},${pair.v}) "${pair.letters}" → "${pair.palindrome}"`).join("; ")}.`
          : `No counter mask matches yet, so node ${node} forms no pair. The other ${26 - alphabet.length} flips use letters absent from the tree and always miss.`,
      },
    });

    answer += add;
    allPairs.push(...pairsFound);
    seenByMask[mask] = (seenByMask[mask] || 0) + 1;
    if (!nodesByMask[mask]) nodesByMask[mask] = [];
    nodesByMask[mask].push(node);
    processed.add(node);

    steps.push({
      title: { vi: `Lưu mask của node ${node} vào counter`, en: `Store node ${node}'s mask in the counter` },
      arr: [],
      tree: makeTree(node, new Set(processed), [], []),
      highlight: [],
      mark: [],
      codeLines: [24],
      vars: [
        { name: "seen[mask]", value: seenByMask[mask] },
        { name: "seen", value: counterText(seenByMask) },
        { name: "ans", value: answer },
      ],
      palPathView: baseView({
        phase: "store",
        current: currentInfo,
        counter: counterItems(seenByMask, nodesByMask, new Set([mask])),
      }),
      note: {
        vi: `Đếm trước rồi lưu sau, nhờ vậy mỗi cặp (u, v) chỉ được tính đúng một lần và node không tự ghép với chính nó. Counter giờ có ${oddText(mask)} với số lượng ${seenByMask[mask]}.`,
        en: `Counting before storing ensures each pair (u, v) is counted exactly once and no node pairs with itself. The counter now holds ${oddText(mask)} with count ${seenByMask[mask]}.`,
      },
    });
  }

  steps.push({
    title: { vi: `Kết quả: ${answer} đường`, en: `Result: ${answer} paths` },
    arr: [],
    tree: makeTree(null, processed, [], []),
    highlight: [],
    mark: [],
    final: true,
    codeLines: [25],
    vars: [
      { name: "answer", value: answer },
      { name: "seen", value: counterText(seenByMask) },
    ],
    palPathView: baseView({
      phase: "done",
      current: null,
      totalPairs: allPairs.length,
      recentPairs: allPairs.slice(-6),
      allPairsList: allPairs.map((pair) => ({ ...pair })),
    }),
    note: {
      vi: `Có ${answer} cặp (u, v) mà các chữ trên đường u ↔ v hoán vị được thành palindrome. Cách này chỉ mất O(26n) thay vì O(n²) khi thử mọi cặp.`,
      en: `There are ${answer} pairs (u, v) whose path letters can be rearranged into a palindrome. This costs O(26n) instead of O(n²) for testing every pair.`,
    },
  });

  // Expand the compact teaching walkthrough into source-faithful debugger
  // frames. Every executable frame highlights exactly one Python line and
  // snapshots the state immediately after (or while entering) that line.
  const debugSteps = [];
  const allEdges = new Set(Array.from({ length: Math.max(0, n - 1) }, (_, index) => index + 1));
  const allReady = new Set(Array.from({ length: n }, (_, node) => node));
  const edgeText = (node) => node === 0 ? "root" : `${parent[node]} → ${node}: '${s[node]}'`;
  const childrenText = (lists) => `[${lists.map((list) => `[${list.join(",")}]`).join(", ")}]`;
  const stackText = (stack) => `[${stack.join(", ")}]`;

  const debugCurrent = (node, maskValues, ready) => {
    const known = ready.has(node);
    const mask = known ? maskValues[node] : null;
    return {
      node,
      mask,
      odd: known ? oddText(mask) : "?",
      parity: known ? parityRow(mask) : [],
      edge: edgeText(node),
      popcount: known ? popcount(mask) : "?",
      pending: !known,
    };
  };

  const debugTree = ({
    active = null,
    processedSet = new Set(),
    partners = [],
    ready = allReady,
    visibleEdges = allEdges,
    maskValues = masks,
  } = {}) => {
    const tree = makeTree(active, processedSet, partners, []);
    tree.nodes = tree.nodes.map((node) => {
      const known = ready.has(node.id);
      const mask = known ? maskValues[node.id] : null;
      return {
        ...node,
        label: node.id === 0
          ? `#0 · ROOT · odd:{${known ? oddText(mask) : "?"}}`
          : `#${node.id} · +${s[node.id]} · odd:{${known ? oddText(mask) : "?"}}`,
        parentId: node.id === 0 || visibleEdges.has(node.id) ? node.parentId : null,
        hl: node.id === active,
        isWord: processedSet.has(node.id),
        isNull: !known,
      };
    });
    tree.annotations = Object.fromEntries(
      partners.map((node) => [node, { label: "PAIR ✓", kind: "md-next" }])
        .concat(active === null ? [] : [[active, { label: "CURRENT", kind: "md-current" }]]),
    );
    return tree;
  };

  const emptyView = (phase, current, extra = {}) => ({
    alphabet,
    phase,
    current,
    answerBefore: 0,
    add: 0,
    answerAfter: 0,
    lookups: [],
    matches: [],
    pairsFound: [],
    totalPairs: 0,
    recentPairs: [],
    counter: [],
    ...extra,
  });

  const pushDebug = ({ title, line = null, tree, vars = [], view, note, final = false }) => {
    debugSteps.push({
      title,
      arr: [],
      tree,
      highlight: [],
      mark: [],
      codeLines: Number.isInteger(line) ? [line] : [],
      vars,
      palPathView: view,
      note,
      final,
    });
  };

  const runtimeChildren = Array.from({ length: n }, () => []);
  const visibleEdges = new Set();
  const runtimeMasks = Array(n).fill(0);
  const ready = new Set([0]);
  const noProcessed = new Set();

  pushDebug({
    title: { vi: "Tạo danh sách con rỗng cho mỗi node", en: "Create an empty child list for every node" },
    line: 5,
    tree: debugTree({ ready, visibleEdges, maskValues: runtimeMasks }),
    vars: [{ name: "children", value: childrenText(runtimeChildren) }, { name: "n", value: n }],
    view: emptyView("idea", debugCurrent(0, runtimeMasks, ready)),
    note: {
      vi: "Dòng 5 tạo adjacency list. Chưa có cạnh nào được thêm nên các node con vẫn ở trạng thái chờ.",
      en: "Line 5 creates the adjacency list. No edge has been added yet, so child nodes remain pending.",
    },
  });

  for (let node = 1; node < n; node++) {
    pushDebug({
      title: { vi: `Vòng for chọn node ${node}`, en: `The for loop selects node ${node}` },
      line: 6,
      tree: debugTree({ active: node, ready, visibleEdges, maskValues: runtimeMasks }),
      vars: [{ name: "node", value: node }, { name: `parent[${node}]`, value: parent[node] }, { name: "children", value: childrenText(runtimeChildren) }],
      view: emptyView("idea", debugCurrent(node, runtimeMasks, ready)),
      note: {
        vi: `Dòng 6 chọn node ${node}; cạnh ${parent[node]} → ${node} chưa được ghi vào children.`,
        en: `Line 6 selects node ${node}; edge ${parent[node]} → ${node} has not been stored yet.`,
      },
    });

    runtimeChildren[parent[node]].push(node);
    visibleEdges.add(node);
    pushDebug({
      title: { vi: `Thêm ${node} vào children[${parent[node]}]`, en: `Append ${node} to children[${parent[node]}]` },
      line: 7,
      tree: debugTree({ active: node, ready, visibleEdges, maskValues: runtimeMasks }),
      vars: [{ name: "node", value: node }, { name: `children[${parent[node]}]`, value: `[${runtimeChildren[parent[node]].join(", ")}]` }, { name: "children", value: childrenText(runtimeChildren) }],
      view: emptyView("idea", debugCurrent(node, runtimeMasks, ready)),
      note: {
        vi: `Dòng 7 lưu cạnh ${parent[node]} → ${node}; đường nối vừa xuất hiện trên cây.`,
        en: `Line 7 stores edge ${parent[node]} → ${node}; the connection now appears in the tree.`,
      },
    });
  }

  pushDebug({
    title: { vi: "Khởi tạo mọi mask bằng 0", en: "Initialize every mask to zero" },
    line: 9,
    tree: debugTree({ ready, visibleEdges, maskValues: runtimeMasks }),
    vars: [{ name: "masks", value: `[${runtimeMasks.join(", ")}]` }],
    view: emptyView("build", debugCurrent(0, runtimeMasks, ready)),
    note: {
      vi: "Dòng 9 cấp mảng masks. Chỉ mask của root đã có ý nghĩa; các node khác sẽ được tính khi duyệt cạnh.",
      en: "Line 9 allocates masks. Only the root mask is meaningful yet; every other node is computed while traversing an edge.",
    },
  });

  const runtimeStack = [0];
  pushDebug({
    title: { vi: "Đưa root 0 vào stack", en: "Push root 0 onto the stack" },
    line: 10,
    tree: debugTree({ active: 0, ready, visibleEdges, maskValues: runtimeMasks }),
    vars: [{ name: "stack", value: stackText(runtimeStack) }, { name: "masks", value: `[${runtimeMasks.join(", ")}]` }],
    view: emptyView("build", debugCurrent(0, runtimeMasks, ready)),
    note: { vi: "Dòng 10 bắt đầu DFS lặp từ root.", en: "Line 10 starts iterative DFS from the root." },
  });

  while (runtimeStack.length) {
    pushDebug({
      title: { vi: `Kiểm tra while: stack còn ${runtimeStack.length} node`, en: `Check while: ${runtimeStack.length} node(s) remain` },
      line: 11,
      tree: debugTree({ active: runtimeStack[runtimeStack.length - 1], ready, visibleEdges, maskValues: runtimeMasks }),
      vars: [{ name: "stack", value: stackText(runtimeStack) }, { name: "condition", value: "True" }],
      view: emptyView("build", debugCurrent(runtimeStack[runtimeStack.length - 1], runtimeMasks, ready)),
      note: { vi: "Stack chưa rỗng nên đi vào một vòng lặp DFS.", en: "The stack is not empty, so DFS enters another iteration." },
    });

    const node = runtimeStack.pop();
    pushDebug({
      title: { vi: `Pop node ${node} khỏi stack`, en: `Pop node ${node} from the stack` },
      line: 12,
      tree: debugTree({ active: node, ready, visibleEdges, maskValues: runtimeMasks }),
      vars: [{ name: "node", value: node }, { name: "stack", value: stackText(runtimeStack) }],
      view: emptyView("build", debugCurrent(node, runtimeMasks, ready)),
      note: { vi: `Dòng 12 chọn node ${node} để duyệt các con.`, en: `Line 12 selects node ${node} so its children can be traversed.` },
    });

    for (const child of runtimeChildren[node]) {
      pushDebug({
        title: { vi: `Chọn child ${child} của node ${node}`, en: `Select child ${child} of node ${node}` },
        line: 13,
        tree: debugTree({ active: child, ready, visibleEdges, maskValues: runtimeMasks }),
        vars: [{ name: "node", value: node }, { name: "child", value: child }, { name: `children[${node}]`, value: `[${runtimeChildren[node].join(", ")}]` }],
        view: emptyView("build", debugCurrent(child, runtimeMasks, ready)),
        note: { vi: `Dòng 13 bắt đầu xử lý cạnh ${node} → ${child}.`, en: `Line 13 begins processing edge ${node} → ${child}.` },
      });

      const bitIndex = letterBit(s[child]);
      const bitValue = 1 << bitIndex;
      pushDebug({
        title: { vi: `Đổi '${s[child]}' thành bit ${bitIndex}`, en: `Convert '${s[child]}' to bit ${bitIndex}` },
        line: 14,
        tree: debugTree({ active: child, ready, visibleEdges, maskValues: runtimeMasks }),
        vars: [{ name: "child", value: child }, { name: `s[${child}]`, value: `'${s[child]}'` }, { name: "bit", value: `${bitValue} (1 << ${bitIndex})` }],
        view: emptyView("build", debugCurrent(child, runtimeMasks, ready), {
          xorStep: {
            stage: "bit",
            parentNode: node,
            parentParity: parityRow(runtimeMasks[node]),
            letter: s[child],
            bitIndex,
            bitValue,
          },
        }),
        note: { vi: `Dòng 14 tạo bit riêng cho chữ '${s[child]}': 1 << ${bitIndex} = ${bitValue}.`, en: `Line 14 creates the bit for '${s[child]}': 1 << ${bitIndex} = ${bitValue}.` },
      });

      runtimeMasks[child] = runtimeMasks[node] ^ bitValue;
      ready.add(child);
      pushDebug({
        title: { vi: `Gán mask[${child}] = {${oddText(runtimeMasks[child])}}`, en: `Assign mask[${child}] = {${oddText(runtimeMasks[child])}}` },
        line: 15,
        tree: debugTree({ active: child, ready, visibleEdges, maskValues: runtimeMasks }),
        vars: [{ name: `mask[${node}]`, value: oddText(runtimeMasks[node]) }, { name: "bit", value: bitValue }, { name: `mask[${child}]`, value: oddText(runtimeMasks[child]) }],
        view: emptyView("build", debugCurrent(child, runtimeMasks, ready), {
          xorStep: {
            stage: "assign",
            parentNode: node,
            parentParity: parityRow(runtimeMasks[node]),
            letter: s[child],
            bitIndex,
            bitValue,
          },
        }),
        note: {
          vi: `Dòng 15 XOR mask của cha với bit '${s[child]}', nên parity '${s[child]}' bị đảo và mask[${child}] = {${oddText(runtimeMasks[child])}}.`,
          en: `Line 15 XORs the parent mask with '${s[child]}', flipping that parity and producing mask[${child}] = {${oddText(runtimeMasks[child])}}.`,
        },
      });

      runtimeStack.push(child);
      pushDebug({
        title: { vi: `Push child ${child} vào stack`, en: `Push child ${child} onto the stack` },
        line: 16,
        tree: debugTree({ active: child, ready, visibleEdges, maskValues: runtimeMasks }),
        vars: [{ name: "child", value: child }, { name: "stack", value: stackText(runtimeStack) }],
        view: emptyView("build", debugCurrent(child, runtimeMasks, ready)),
        note: { vi: `Dòng 16 lên lịch duyệt các con của node ${child}.`, en: `Line 16 schedules node ${child}'s children for traversal.` },
      });
    }
  }

  pushDebug({
    title: { vi: "Stack rỗng — kết thúc DFS", en: "The stack is empty — DFS ends" },
    line: 11,
    tree: debugTree({ ready, visibleEdges, maskValues: runtimeMasks }),
    vars: [{ name: "stack", value: "[]" }, { name: "condition", value: "False" }, { name: "masks", value: `[${runtimeMasks.join(", ")}]` }],
    view: emptyView("build", null),
    note: { vi: "Điều kiện dòng 11 là False; mask của mọi node đã hoàn tất.", en: "The condition on line 11 is false; every node mask is complete." },
  });

  pushDebug({
    title: { vi: "Quy tắc nối hai root-mask", en: "How two root masks form one path mask" },
    tree: debugTree({ ready: allReady, visibleEdges: allEdges, maskValues: masks }),
    vars: [{ name: "rule", value: "path(u,v) = mask[u] XOR mask[v]" }],
    view: emptyView("rule", null),
    note: {
      vi: "Khung giải thích: đoạn root → LCA xuất hiện hai lần trong XOR nên triệt tiêu. Đây là ý tưởng, không phải một dòng Python riêng.",
      en: "Concept frame: root → LCA appears twice in the XOR and cancels. This is an explanation, not a separate Python statement.",
    },
  });

  pushDebug({
    title: { vi: "Khởi tạo ans = 0", en: "Initialize ans = 0" },
    line: 18,
    tree: debugTree({ ready: allReady, visibleEdges: allEdges, maskValues: masks }),
    vars: [{ name: "ans", value: 0 }],
    view: emptyView("count", null),
    note: { vi: "Dòng 18 đặt bộ đếm số cặp về 0.", en: "Line 18 initializes the pair count to zero." },
  });

  pushDebug({
    title: { vi: "Khởi tạo Counter seen rỗng", en: "Initialize an empty seen Counter" },
    line: 19,
    tree: debugTree({ ready: allReady, visibleEdges: allEdges, maskValues: masks }),
    vars: [{ name: "ans", value: 0 }, { name: "seen", value: "{}" }],
    view: emptyView("count", null),
    note: { vi: "Dòng 19 tạo Counter chứa mask của các node đã xử lý.", en: "Line 19 creates the Counter of masks from already processed nodes." },
  });

  const countFrames = steps.filter((step) => step.palPathView && step.palPathView.phase === "count");
  const storeFrames = steps.filter((step) => step.palPathView && step.palPathView.phase === "store");
  const debugProcessed = new Set();

  for (let node = 0; node < n; node++) {
    const countFrame = countFrames[node];
    const storeFrame = storeFrames[node];
    const sourceView = countFrame.palPathView;
    const mask = masks[node];
    let runningAnswer = sourceView.answerBefore;
    const counterSnapshot = sourceView.counter.map((item) => ({ ...item, nodes: [...item.nodes], matched: false }));
    const counterByMask = new Map(counterSnapshot.map((item) => [item.mask, item]));
    const current = sourceView.current;
    const pairsFor = (probeMask) => sourceView.pairsFound.filter((pair) => (masks[pair.u] ^ masks[pair.v]) === probeMask);
    const viewForLookup = (lookup, add, pairsFound, caption, before = runningAnswer) => ({
      ...sourceView,
      answerBefore: before,
      add,
      answerAfter: before + add,
      lookups: lookup ? [lookup] : [],
      lookupCaption: caption,
      skippedFlips: 0,
      pairsFound,
      matches: [],
      counter: counterSnapshot.map((item) => ({
        ...item,
        nodes: [...item.nodes],
        matched: Boolean(lookup && !lookup.pending && lookup.count > 0 && item.mask === lookup.mask),
      })),
    });

    pushDebug({
      title: { vi: `Vòng for chọn mask của node ${node}`, en: `The for loop selects node ${node}'s mask` },
      line: 20,
      tree: debugTree({ active: node, processedSet: debugProcessed, ready: allReady, visibleEdges: allEdges, maskValues: masks }),
      vars: [{ name: "node index", value: node }, { name: "mask", value: `${mask} → {${oddText(mask)}}` }, { name: "ans", value: runningAnswer }],
      view: viewForLookup(null, 0, [], ""),
      note: { vi: `Dòng 20 lấy mask[${node}] = {${oddText(mask)}}. Chỉ các node trước ${node} đã có trong seen.`, en: `Line 20 reads mask[${node}] = {${oddText(mask)}}. Only nodes before ${node} are in seen.` },
    });

    const exactItem = counterByMask.get(mask);
    const exactLookup = {
      kind: "exact",
      mask,
      label: oddText(mask),
      count: exactItem ? exactItem.count : 0,
      nodes: exactItem ? [...exactItem.nodes] : [],
    };
    const exactPairs = pairsFor(0);
    pushDebug({
      title: { vi: `Cộng seen[mask] = ${exactLookup.count}`, en: `Add seen[mask] = ${exactLookup.count}` },
      line: 21,
      tree: debugTree({ active: node, processedSet: debugProcessed, partners: exactLookup.nodes, ready: allReady, visibleEdges: allEdges, maskValues: masks }),
      vars: [{ name: "mask", value: oddText(mask) }, { name: "seen[mask]", value: exactLookup.count }, { name: "ans", value: `${runningAnswer} + ${exactLookup.count} = ${runningAnswer + exactLookup.count}` }],
      view: viewForLookup(exactLookup, exactLookup.count, exactPairs, "same mask → XOR has 0 odd bits"),
      note: exactLookup.count
        ? { vi: `Dòng 21 tìm thấy ${exactLookup.count} mask giống hệt; XOR = 0 nên tạo palindrome chẵn.`, en: `Line 21 finds ${exactLookup.count} identical mask(s); XOR = 0, so they form even palindromes.` }
        : { vi: "Dòng 21 không có mask giống hệt trong seen.", en: "Line 21 finds no identical mask in seen." },
    });
    runningAnswer += exactLookup.count;

    for (let bit = 0; bit < 26; bit++) {
      const ch = bitName(bit);
      const probeMask = mask ^ (1 << bit);
      const counterItem = counterByMask.get(probeMask);
      const lookup = {
        kind: "flip",
        flipLetter: ch,
        mask: probeMask,
        label: oddText(probeMask),
        count: counterItem ? counterItem.count : 0,
        nodes: counterItem ? [...counterItem.nodes] : [],
      };
      const caption = `bit ${bit} ('${ch}') · probe {${oddText(probeMask)}}`;
      pushDebug({
        title: { vi: `Vòng bit chọn ${bit} ('${ch}')`, en: `The bit loop selects ${bit} ('${ch}')` },
        line: 22,
        tree: debugTree({ active: node, processedSet: debugProcessed, ready: allReady, visibleEdges: allEdges, maskValues: masks }),
        vars: [{ name: "bit", value: `${bit} ('${ch}')` }, { name: "probe", value: `${probeMask} → {${oddText(probeMask)}}` }, { name: "ans", value: runningAnswer }],
        view: viewForLookup({ ...lookup, pending: true }, 0, [], caption),
        note: { vi: `Dòng 22 chọn bit ${bit}. Chưa đọc Counter; dòng 23 mới tra seen[mask XOR (1 << ${bit})].`, en: `Line 22 selects bit ${bit}. The Counter is not read until line 23 probes seen[mask XOR (1 << ${bit})].` },
      });

      const flipPairs = pairsFor(1 << bit);
      pushDebug({
        title: { vi: `Tra flip '${ch}': cộng ${lookup.count}`, en: `Probe flip '${ch}': add ${lookup.count}` },
        line: 23,
        tree: debugTree({ active: node, processedSet: debugProcessed, partners: lookup.nodes, ready: allReady, visibleEdges: allEdges, maskValues: masks }),
        vars: [{ name: "bit", value: `${bit} ('${ch}')` }, { name: "seen[probe]", value: lookup.count }, { name: "ans", value: `${runningAnswer} + ${lookup.count} = ${runningAnswer + lookup.count}` }],
        view: viewForLookup(lookup, lookup.count, flipPairs, caption),
        note: lookup.count
          ? { vi: `Dòng 23 tìm thấy ${lookup.count} mask lệch đúng chữ '${ch}', nên đường có đúng 1 chữ lẻ và vẫn tạo được palindrome.`, en: `Line 23 finds ${lookup.count} mask(s) differing only at '${ch}', so the path has exactly one odd letter and can form a palindrome.` }
          : { vi: `Dòng 23 không tìm thấy probe {${oddText(probeMask)}} trong seen.`, en: `Line 23 does not find probe {${oddText(probeMask)}} in seen.` },
      });
      runningAnswer += lookup.count;
    }

    if (runningAnswer !== sourceView.answerAfter) {
      throw new Error(`2791 debug answer drift at node ${node}: ${runningAnswer} != ${sourceView.answerAfter}`);
    }

    debugProcessed.add(node);
    const storedView = {
      ...storeFrame.palPathView,
      answerBefore: runningAnswer,
      add: 0,
      answerAfter: runningAnswer,
    };
    pushDebug({
      title: { vi: `Lưu mask của node ${node} vào seen`, en: `Store node ${node}'s mask in seen` },
      line: 24,
      tree: debugTree({ active: node, processedSet: debugProcessed, ready: allReady, visibleEdges: allEdges, maskValues: masks }),
      vars: storeFrame.vars,
      view: storedView,
      note: storeFrame.note,
    });
  }

  const finalFrame = steps[steps.length - 1];
  pushDebug({
    title: finalFrame.title,
    line: 25,
    tree: debugTree({ processedSet: debugProcessed, ready: allReady, visibleEdges: allEdges, maskValues: masks }),
    vars: finalFrame.vars,
    view: finalFrame.palPathView,
    note: finalFrame.note,
    final: true,
  });

  return { input, answer, steps: debugSteps };
}

// ─── 2096: Step-By-Step Directions From a Binary Tree Node to Another ───
// Two root-to-node direction strings share a prefix exactly as far as the LCA.
// Drop that prefix and the answer is "climb out of start, descend into dest".
function buildSteps2096(input, params) {
  const root = parseTreeEssentialsInput(input, { minValue: 1, maxValue: 100000, maxNodes: 31 });
  const startValue = Number(params && params.startValue);
  const destValue = Number(params && params.destValue);
  if (!Number.isInteger(startValue) || !Number.isInteger(destValue)) {
    throw new Error("startValue and destValue must be integers");
  }
  if (startValue === destValue) throw new Error("startValue and destValue must be different nodes");

  const nodesById = new Map();
  const nodesByValue = new Map();
  (function collect(node) {
    if (!node) return;
    if (nodesByValue.has(node.val)) throw new Error("Tree values must be unique for problem 2096");
    nodesById.set(node.id, node);
    nodesByValue.set(node.val, node);
    collect(node.left);
    collect(node.right);
  })(root);
  if (!nodesByValue.has(startValue) || !nodesByValue.has(destValue)) {
    throw new Error("Both startValue and destValue must exist in the tree");
  }

  const startNode = nodesByValue.get(startValue);
  const destNode = nodesByValue.get(destValue);
  const steps = [];
  const stages = [
    { vi: "Path root → start", en: "Path root → start" },
    { vi: "Path root → dest", en: "Path root → dest" },
    { vi: "Bỏ tiền tố chung = LCA", en: "Drop the shared prefix = LCA" },
    { vi: "Ghép U + phần còn lại", en: "Join U's with the rest" },
  ];

  // Walk state, rebuilt into the view on every step.
  const callStack = [];
  const trailNodes = [];
  let letters = [];
  let which = null;
  let target = null;
  let startPath = null;
  let destPath = null;
  let startPathIds = [];
  let destPathIds = [];
  let common = null;
  let compareIndex = -1;
  let compareResult = null;
  let lcaNode = null;
  let upCount = null;
  let downLetters = null;
  let answer = null;

  const letterFromParent = new Map();
  const stackState = () => callStack.map((frame) => ({
    value: frame.node ? frame.node.val : "None",
    side: frame.side,
    stage: frame.stage,
    trail: frame.trail.join("") || "(root)",
    left: frame.leftReady ? (frame.left === null ? "None" : `[${frame.left.join(",")}]`) : "?",
    right: frame.rightReady ? (frame.right === null ? "None" : `[${frame.right.join(",")}]`) : "?",
  }));

  const annotationsFor = (current) => {
    const annotations = {};
    for (const node of nodesById.values()) {
      const labels = [];
      if (node === startNode) labels.push({ label: `START ${startValue}`, kind: "dir2096-start" });
      if (node === destNode) labels.push({ label: `DEST ${destValue}`, kind: "dir2096-dest" });
      if (lcaNode && node === lcaNode) labels.push({ label: "LCA", kind: "dir2096-lca" });
      if (current && node === current) labels.push({ label: "CURRENT", kind: "dir2096-current" });
      if (labels.length) annotations[node.id] = { labels };
    }
    return annotations;
  };

  const pushStep = ({ stage, phase, event, title, note, line, current = null, final = false }) => {
    const trailIds = new Set(trailNodes.map((node) => node.id));
    const foundIds = new Set([...startPathIds, ...destPathIds]);
    const treeStep = snapshot(root, {
      title,
      hlSet: new Set(current ? [current.id] : []),
      wordSet: new Set([...foundIds, ...trailIds]),
      annotations: annotationsFor(current),
      codeLines: line ? [line] : [],
      vars: [
        { name: "target", value: target === null ? "—" : target },
        { name: "trail", value: letters.length ? letters.join("") : '""' },
        { name: "start_path", value: startPath ? `[${startPath.join(",")}]` : "—" },
        { name: "dest_path", value: destPath ? `[${destPath.join(",")}]` : "—" },
        { name: "common", value: common === null ? "—" : common },
        { name: "answer", value: answer === null ? "—" : `"${answer}"` },
      ],
      note,
    });
    // Show the direction letter that reaches each node, right under the node.
    treeStep.tree.nodes.forEach((vizNode) => {
      const letter = letterFromParent.get(vizNode.id);
      if (letter) vizNode.sub = letter;
    });
    treeStep.directions2096View = {
      problemId: 2096,
      stages,
      stage,
      phase,
      event,
      startValue,
      destValue,
      which,
      target,
      trail: [...letters],
      current: current ? { id: current.id, value: current.val } : null,
      startPath: startPath ? [...startPath] : null,
      destPath: destPath ? [...destPath] : null,
      common,
      compareIndex,
      compareResult,
      lca: lcaNode ? { id: lcaNode.id, value: lcaNode.val } : null,
      upCount,
      downLetters: downLetters ? [...downLetters] : null,
      answer,
      stack: stackState(),
      final,
    };
    treeStep.final = final;
    steps.push(treeStep);
  };

  pushStep({
    stage: 0,
    phase: "intro",
    event: "rule",
    title: { vi: `Đi từ ${startValue} tới ${destValue}`, en: `Travel from ${startValue} to ${destValue}` },
    note: {
      vi: "Trong cây chỉ có đúng một đường đi giữa hai node, và nó luôn qua LCA: leo lên tới LCA rồi đi xuống. Hai path từ root giống nhau đúng tới LCA, nên chỉ cần bỏ tiền tố chung.",
      en: "A tree has exactly one route between two nodes and it always goes through the LCA: climb up to it, then descend. The two root paths agree exactly up to the LCA, so dropping the shared prefix is enough.",
    },
    line: 2,
  });

  // Mirrors path_to(node, target): one step per executed source line.
  function pathTo(node, side) {
    const frame = { node, side, stage: "enter", trail: [...letters], left: undefined, right: undefined, leftReady: false, rightReady: false };
    callStack.push(frame);

    pushStep({
      stage: which === "start" ? 0 : 1,
      phase: "walk",
      event: node ? "check-null" : "is-null",
      title: node
        ? { vi: `path_to(${node.val}): node tồn tại`, en: `path_to(${node.val}): node exists` }
        : { vi: `path_to(None) từ nhánh ${side}`, en: `path_to(None) from the ${side} branch` },
      note: node
        ? { vi: `Đang ở node ${node.val}, trail từ root là "${letters.join("") || "(rỗng)"}".`, en: `At node ${node.val}, the trail from the root is "${letters.join("") || "(empty)"}".` }
        : { vi: "Nhánh rỗng: không thể chứa target.", en: "An empty branch cannot contain the target." },
      line: 4,
      current: node,
    });

    if (!node) {
      frame.stage = "return-none";
      pushStep({
        stage: which === "start" ? 0 : 1,
        phase: "walk",
        event: "return-none",
        title: { vi: "return None", en: "return None" },
        note: { vi: "Trả None để cha biết nhánh này không có target.", en: "Return None so the parent knows this branch has no target." },
        line: 5,
      });
      callStack.pop();
      return null;
    }

    trailNodes.push(node);
    frame.stage = "check-match";
    const matched = node.val === target;
    pushStep({
      stage: which === "start" ? 0 : 1,
      phase: "walk",
      event: matched ? "match" : "no-match",
      title: matched
        ? { vi: `${node.val} == target ${target} ✓`, en: `${node.val} == target ${target} ✓` }
        : { vi: `${node.val} ≠ target ${target}`, en: `${node.val} != target ${target}` },
      note: matched
        ? { vi: "Tìm thấy target; trả [] rồi để các cha gắn chữ cái vào đầu.", en: "Target found; return [] and let the ancestors prepend their letters." }
        : { vi: `${node.val} không phải target, phải đi sâu hơn.`, en: `${node.val} is not the target, so descend further.` },
      line: 6,
      current: node,
    });

    if (matched) {
      frame.stage = "return-empty";
      pushStep({
        stage: which === "start" ? 0 : 1,
        phase: "walk",
        event: "return-empty",
        title: { vi: "return [] (danh sách rỗng)", en: "return [] (empty list)" },
        note: {
          vi: "Chú ý: [] là falsy trong Python. Vì vậy mọi phép kiểm tra phía trên đều dùng `is not None`, không dùng `if left:`.",
          en: "Careful: [] is falsy in Python. That is why every check above uses `is not None` rather than `if left:`.",
        },
        line: 7,
        current: node,
      });
      trailNodes.pop();
      callStack.pop();
      return [];
    }

    frame.stage = "call-left";
    pushStep({
      stage: which === "start" ? 0 : 1,
      phase: "walk",
      event: "call-left",
      title: { vi: `Thử nhánh trái của ${node.val}`, en: `Try the left branch of ${node.val}` },
      note: { vi: "Đi xuống bên trái trước; nếu thất bại mới thử bên phải.", en: "Descend left first; only try right if that fails." },
      line: 8,
      current: node,
    });
    letters.push("L");
    if (node.left) letterFromParent.set(node.left.id, "L");
    const left = pathTo(node.left, "left");
    letters.pop();
    frame.left = left;
    frame.leftReady = true;
    frame.stage = "left-return";
    pushStep({
      stage: which === "start" ? 0 : 1,
      phase: "walk",
      event: left === null ? "left-miss" : "left-hit",
      title: left === null
        ? { vi: `Trái của ${node.val} trả None`, en: `${node.val}'s left returned None` }
        : { vi: `Trái của ${node.val} trả [${left.join(",")}]`, en: `${node.val}'s left returned [${left.join(",")}]` },
      note: left === null
        ? { vi: "`left is not None` là False, nên bỏ qua nhánh trái.", en: "`left is not None` is False, so skip the left branch." }
        : { vi: "`left is not None` là True kể cả khi list rỗng — đó là lý do phải so với None.", en: "`left is not None` is True even for an empty list — exactly why the check compares against None." },
      line: 9,
      current: node,
    });

    if (left !== null) {
      const result = ["L", ...left];
      frame.stage = "return-left";
      pushStep({
        stage: which === "start" ? 0 : 1,
        phase: "walk",
        event: "return-left",
        title: { vi: `return ["L"] + [${left.join(",")}] = [${result.join(",")}]`, en: `return ["L"] + [${left.join(",")}] = [${result.join(",")}]` },
        note: { vi: "Gắn 'L' vào ĐẦU để chuỗi luôn đọc từ root đi xuống.", en: "Prepend 'L' so the list always reads from the root downward." },
        line: 10,
        current: node,
      });
      trailNodes.pop();
      callStack.pop();
      return result;
    }

    frame.stage = "call-right";
    pushStep({
      stage: which === "start" ? 0 : 1,
      phase: "walk",
      event: "call-right",
      title: { vi: `Thử nhánh phải của ${node.val}`, en: `Try the right branch of ${node.val}` },
      note: { vi: "Nhánh trái không có target, chuyển sang phải.", en: "The left branch has no target, so move to the right." },
      line: 11,
      current: node,
    });
    letters.push("R");
    if (node.right) letterFromParent.set(node.right.id, "R");
    const right = pathTo(node.right, "right");
    letters.pop();
    frame.right = right;
    frame.rightReady = true;
    frame.stage = "right-return";
    pushStep({
      stage: which === "start" ? 0 : 1,
      phase: "walk",
      event: right === null ? "right-miss" : "right-hit",
      title: right === null
        ? { vi: `Phải của ${node.val} trả None`, en: `${node.val}'s right returned None` }
        : { vi: `Phải của ${node.val} trả [${right.join(",")}]`, en: `${node.val}'s right returned [${right.join(",")}]` },
      note: right === null
        ? { vi: "Cả hai nhánh đều không có target.", en: "Neither branch contains the target." }
        : { vi: "Nhánh phải tìm được đường tới target.", en: "The right branch found a route to the target." },
      line: 12,
      current: node,
    });

    if (right !== null) {
      const result = ["R", ...right];
      frame.stage = "return-right";
      pushStep({
        stage: which === "start" ? 0 : 1,
        phase: "walk",
        event: "return-right",
        title: { vi: `return ["R"] + [${right.join(",")}] = [${result.join(",")}]`, en: `return ["R"] + [${right.join(",")}] = [${result.join(",")}]` },
        note: { vi: "Gắn 'R' vào đầu, giống nhánh trái.", en: "Prepend 'R', mirroring the left branch." },
        line: 13,
        current: node,
      });
      trailNodes.pop();
      callStack.pop();
      return result;
    }

    frame.stage = "dead-end";
    pushStep({
      stage: which === "start" ? 0 : 1,
      phase: "walk",
      event: "dead-end",
      title: { vi: `Cây con tại ${node.val} không có target → return None`, en: `The subtree at ${node.val} has no target → return None` },
      note: { vi: "Quay lui để cha thử nhánh khác.", en: "Backtrack so the parent can try another branch." },
      line: 14,
      current: node,
    });
    trailNodes.pop();
    callStack.pop();
    return null;
  }

  const idsAlong = (path) => {
    const ids = [root.id];
    let node = root;
    for (const letter of path) {
      node = letter === "L" ? node.left : node.right;
      ids.push(node.id);
    }
    return ids;
  };

  which = "start";
  target = startValue;
  letters = [];
  startPath = pathTo(root, "root");
  startPathIds = idsAlong(startPath);
  pushStep({
    stage: 0,
    phase: "start-done",
    event: "start-path",
    title: { vi: `start_path = [${startPath.join(",")}]`, en: `start_path = [${startPath.join(",")}]` },
    note: {
      vi: `Từ root đi "${startPath.join("") || "(không bước nào)"}" là tới ${startValue}.`,
      en: `Walking "${startPath.join("") || "(no steps)"}" from the root reaches ${startValue}.`,
    },
    line: 15,
    current: startNode,
  });

  which = "dest";
  target = destValue;
  letters = [];
  destPath = pathTo(root, "root");
  destPathIds = idsAlong(destPath);
  pushStep({
    stage: 1,
    phase: "dest-done",
    event: "dest-path",
    title: { vi: `dest_path = [${destPath.join(",")}]`, en: `dest_path = [${destPath.join(",")}]` },
    note: {
      vi: `Từ root đi "${destPath.join("") || "(không bước nào)"}" là tới ${destValue}.`,
      en: `Walking "${destPath.join("") || "(no steps)"}" from the root reaches ${destValue}.`,
    },
    line: 16,
    current: destNode,
  });

  which = null;
  target = null;
  common = 0;
  lcaNode = root;
  pushStep({
    stage: 2,
    phase: "common",
    event: "common-init",
    title: { vi: "common = 0", en: "common = 0" },
    note: {
      vi: "common đếm số bước giống nhau ở đầu hai path. Ở bước 0, cả hai đều đang đứng tại root, nên LCA tạm thời là root.",
      en: "common counts how many leading steps the two paths share. At 0 both still sit at the root, so the LCA so far is the root.",
    },
    line: 17,
    current: root,
  });

  while (true) {
    const inRange = common < startPath.length && common < destPath.length;
    const sameLetter = inRange && startPath[common] === destPath[common];
    compareIndex = common;
    compareResult = sameLetter;
    pushStep({
      stage: 2,
      phase: "common",
      event: sameLetter ? "compare-same" : "compare-stop",
      title: !inRange
        ? { vi: `Hết path tại common = ${common} → dừng`, en: `A path ended at common = ${common} → stop` }
        : sameLetter
          ? { vi: `Bước ${common}: '${startPath[common]}' == '${destPath[common]}' → còn chung`, en: `Step ${common}: '${startPath[common]}' == '${destPath[common]}' → still shared` }
          : { vi: `Bước ${common}: '${startPath[common]}' ≠ '${destPath[common]}' → rẽ nhánh`, en: `Step ${common}: '${startPath[common]}' != '${destPath[common]}' → the paths split` },
      note: !inRange
        ? { vi: "Một path là tiền tố của path kia, nghĩa là một node là tổ tiên của node kia và LCA chính là node đó.", en: "One path is a prefix of the other, so one node is an ancestor of the other and it is the LCA itself." }
        : sameLetter
          ? { vi: "Hai đường vẫn đi cùng một bước, nên LCA còn ở sâu hơn.", en: "Both routes still take the same step, so the LCA lies deeper." }
          : { vi: "Đây là chỗ hai đường tách nhau, nên node hiện tại chính là LCA.", en: "This is where the routes diverge, so the current node is the LCA." },
      line: 18,
      current: lcaNode,
    });
    if (!inRange || !sameLetter) break;

    common += 1;
    lcaNode = nodesById.get(startPathIds[common]);
    pushStep({
      stage: 2,
      phase: "common",
      event: "common-advance",
      title: { vi: `common = ${common}`, en: `common = ${common}` },
      note: {
        vi: `Tiến thêm một bước chung; LCA tạm thời giờ là ${lcaNode.val}.`,
        en: `Advance one shared step; the LCA so far is now ${lcaNode.val}.`,
      },
      line: 19,
      current: lcaNode,
    });
  }

  compareIndex = -1;
  compareResult = null;
  upCount = startPath.length - common;
  downLetters = destPath.slice(common);
  answer = "U".repeat(upCount) + downLetters.join("");
  pushStep({
    stage: 3,
    phase: "answer",
    event: "answer",
    title: { vi: `Đáp án = "${answer}"`, en: `Answer = "${answer}"` },
    note: {
      vi: `Còn ${upCount} bước từ ${startValue} lên LCA ${lcaNode.val} → ${upCount} chữ 'U'; rồi đi xuống "${downLetters.join("") || "(không bước nào)"}" là tới ${destValue}.`,
      en: `${upCount} steps remain from ${startValue} up to LCA ${lcaNode.val} → ${upCount} 'U' letters; then descending "${downLetters.join("") || "(no steps)"}" reaches ${destValue}.`,
    },
    line: 20,
    current: lcaNode,
    final: true,
  });

  return { input, answer, steps };
}

module.exports = {
  __meta: {
    order: [114, 144, 94, 145, 104, 102, 107, 103, 199, 637, 671, 515, 513, 662, 116, 117, 1609, 2415, 2471, 2583, 2641, 429, 543, 545, 549, 742, 110, 111, 124, 226, 100, 101, 257, 404, 617, 572, 965, 872, 951, 113, 437, 129, 988, 1457, 687, 1372, 236, 1644, 1650, 1676, 2096, 366, 863, 156, 337, 333, 314, 987, 297, 1120, 1973, 2265, 979, 1373, 2791],
    label: {
      vi: "Tag Binary Tree",
      en: "Binary Tree tag",
    },
  },
  114: {
    id: 114,
    difficulty: "medium",
    slug: "flatten-binary-tree-to-linked-list",
    category: TREE_CAT,
    tags: [{ key: "linked-list", vi: "Danh sách liên kết", en: "Linked List" }],
    title: { vi: "Flatten Binary Tree to Linked List", en: "Flatten Binary Tree to Linked List" },
    titleVi: { vi: "Làm phẳng cây nhị phân thành linked list", en: "Flatten binary tree into a linked list" },
    statement: {
      vi: "Biến đổi cây tại chỗ thành linked list theo thứ tự preorder. Mỗi node chỉ dùng con trỏ right làm next và mọi con trỏ left phải là null.",
      en: "Transform the tree in-place into a preorder linked list. Each node uses only right as next and every left pointer must be null.",
    },
    defaultInput: "1,2,5,3,4,null,6",
    inputKind: "string",
    inputLabel: { vi: "Tree (level-order; null cho node rỗng)", en: "Tree (level-order; null for empty)" },
    extraParams: [],
    approach: [
      { vi: "Duyệt cur theo right. Nếu cur không có left, liên kết right đã đúng và chỉ cần đi tiếp.", en: "Walk cur through right. If cur has no left, its right link is already correct, so continue." },
      { vi: "Nếu có left, tìm predecessor: node ngoài cùng bên phải của cây trái.", en: "If left exists, find the predecessor: the rightmost node in the left subtree." },
      { vi: "Nối predecessor.right với cur.right cũ, chuyển cur.left sang cur.right, rồi đặt cur.left = None.", en: "Link predecessor.right to old cur.right, move cur.left to cur.right, then set cur.left = None." },
    ],
    complexity: { time: "O(n)", space: "O(1)", note: { vi: "Mỗi liên kết được đi qua hoặc đổi hướng số lần hằng số; không cần stack/đệ quy phụ.", en: "Each link is traversed or redirected a constant number of times; no auxiliary stack or recursion is needed." } },
    code: [
      "class Solution:",
      "    def flatten(self, root):",
      "        cur = root",
      "        while cur:",
      "            if cur.left:",
      "                predecessor = cur.left",
      "                while predecessor.right:",
      "                    predecessor = predecessor.right",
      "                predecessor.right = cur.right",
      "                cur.right = cur.left",
      "                cur.left = None",
      "            cur = cur.right",
      "        return",
    ],
    builder: buildSteps114,
  },
  144: {
    id: 144, difficulty: "easy", slug: "binary-tree-preorder-traversal",
    category: TREE_CAT,
    title: { vi: "Binary Tree Preorder Traversal", en: "Binary Tree Preorder Traversal" },
    titleVi: { vi: "Duyệt cây tiền thứ tự (Preorder)", en: "Preorder traversal" },
    statement: { vi: "Cho root của cây nhị phân, trả về duyệt PREORDER (Gốc → Trái → Phải). Nhập level-order, null cho nút rỗng.", en: "Given the root of a binary tree, return its PREORDER traversal (Root → Left → Right). Enter as level-order, null for empty." },
    defaultInput: "1,2,3,4,5,6,7",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "Thăm gốc trước → thêm node.val, rồi đệ quy con trái, rồi con phải.", en: "Visit root first → add node.val, then recurse left, then right." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi nút thăm 1 lần. Stack O(h).", en: "Each node visited once. Stack O(h)." } },
    code: ["class Solution:", "    def preorderTraversal(self, root):", "        res = []", "        def dfs(node):", "            if not node: return", "            res.append(node.val)   # visit root", "            dfs(node.left)", "            dfs(node.right)", "        dfs(root)", "        return res"],
    builder: buildSteps144,
  },
  112: {
    id: 112, difficulty: "easy", slug: "path-sum",
    category: TREE_CAT,
    title: { vi: "Path Sum", en: "Path Sum" },
    titleVi: { vi: "Tổng đường đi root → leaf", en: "Root-to-leaf path sum" },
    statement: { vi: "Cho root và targetSum, kiểm tra có đường từ GỐC đến LÁ với tổng giá trị = targetSum không. Nhập level-order.", en: "Given root and targetSum, check if there is a ROOT-to-LEAF path whose values sum to targetSum. Enter as level-order." },
    defaultInput: "5,4,8,11,null,13,4",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [{ key: "target", label: { vi: "targetSum", en: "targetSum" }, allowNegative: true, default: 20 }],
    approach: [
      { vi: "DFS, trừ dần node.val khỏi target. Khi tới lá: nếu remaining = 0 → tìm thấy.", en: "DFS, subtract node.val from target. At a leaf: if remaining = 0 → found." },
      { vi: "Chỉ tính đường đến LÁ (cả 2 con đều null), không dừng giữa chừng.", en: "Only count paths ending at a LEAF (both children null), not partial paths." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Duyệt mỗi nút tối đa 1 lần. Stack O(h).", en: "Visit each node at most once. Stack O(h)." } },
    code: ["class Solution:", "    def hasPathSum(self, root, targetSum):", "        if not root: return False", "        remaining = targetSum - root.val", "        if not root.left and not root.right:", "            return remaining == 0", "        return (self.hasPathSum(root.left, remaining) or", "                self.hasPathSum(root.right, remaining))"],
    builder: buildSteps112,
  },
  94: {
    id: 94, difficulty: "easy", slug: "binary-tree-inorder-traversal",
    category: TREE_CAT,
    title: { vi: "Binary Tree Inorder Traversal", en: "Binary Tree Inorder Traversal" },
    titleVi: { vi: "Duyệt cây trung thứ tự (Inorder)", en: "Inorder traversal" },
    statement: { vi: "Cho root của cây nhị phân, trả về duyệt INORDER (Trái → Gốc → Phải). Với BST, inorder cho thứ tự tăng dần. Nhập level-order.", en: "Given the root of a binary tree, return its INORDER traversal (Left → Root → Right). For a BST, inorder gives ascending order. Enter as level-order." },
    defaultInput: "1,2,3,4,5,6,7",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "Đệ quy con trái trước, rồi thăm gốc (thêm node.val), rồi con phải.", en: "Recurse left first, then visit root (add node.val), then right." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi nút thăm 1 lần. Stack O(h).", en: "Each node visited once. Stack O(h)." } },
    code: ["class Solution:", "    def inorderTraversal(self, root):", "        res = []", "        def dfs(node):", "            if not node: return", "            dfs(node.left)", "            res.append(node.val)   # visit root", "            dfs(node.right)", "        dfs(root)", "        return res"],
    builder: buildSteps94,
  },
  145: {
    id: 145, difficulty: "easy", slug: "binary-tree-postorder-traversal",
    category: TREE_CAT,
    title: { vi: "Binary Tree Postorder Traversal", en: "Binary Tree Postorder Traversal" },
    titleVi: { vi: "Duyệt cây hậu thứ tự (Postorder)", en: "Postorder traversal" },
    statement: { vi: "Cho root của cây nhị phân, trả về duyệt POSTORDER (Trái → Phải → Gốc). Nhập level-order.", en: "Given the root of a binary tree, return its POSTORDER traversal (Left → Right → Root). Enter as level-order." },
    defaultInput: "1,2,3,4,5,6,7",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "Đệ quy con trái, rồi con phải, CUỐI CÙNG mới thăm gốc (thêm node.val).", en: "Recurse left, then right, FINALLY visit root (add node.val)." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi nút thăm 1 lần. Stack O(h).", en: "Each node visited once. Stack O(h)." } },
    code: ["class Solution:", "    def postorderTraversal(self, root):", "        res = []", "        def dfs(node):", "            if not node: return", "            dfs(node.left)", "            dfs(node.right)", "            res.append(node.val)   # visit root last", "        dfs(root)", "        return res"],
    builder: buildSteps145,
  },
  104: {
    id: 104, difficulty: "easy", slug: "maximum-depth-of-binary-tree",
    category: TREE_CAT,
    title: { vi: "Maximum Depth of Binary Tree", en: "Maximum Depth of Binary Tree" },
    titleVi: { vi: "Độ sâu lớn nhất của cây", en: "Max depth of tree" },
    statement: { vi: "Cho root của cây nhị phân, trả về độ sâu lớn nhất (số nút trên đường dài nhất từ gốc xuống lá). Nhập level-order.", en: "Given the root of a binary tree, return its maximum depth (number of nodes along the longest root-to-leaf path). Enter as level-order." },
    defaultInput: "3,9,20,15,7",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "Đệ quy: depth(node) = 1 + max(depth(trái), depth(phải)). null → 0.", en: "Recursion: depth(node) = 1 + max(depth(left), depth(right)). null → 0." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Duyệt mỗi nút 1 lần. Stack O(h).", en: "Visit each node once. Stack O(h)." } },
    code: ["class Solution:", "    def maxDepth(self, root):", "        if not root:", "            return 0", "        left = self.maxDepth(root.left)", "        right = self.maxDepth(root.right)", "        return 1 + max(left, right)"],
    builder: buildSteps104,
  },
  102: {
    id: 102, difficulty: "medium", slug: "binary-tree-level-order-traversal",
    category: TREE_CAT,
    tags: [{ key: "bfs", vi: "BFS / Theo tầng", en: "BFS / Level Order" }],
    title: { vi: "Binary Tree Level Order Traversal", en: "Binary Tree Level Order Traversal" },
    titleVi: { vi: "Duyệt cây theo tầng (Level order)", en: "Level order traversal" },
    statement: { vi: "Cho root của cây nhị phân, trả về duyệt theo TẦNG (từ trái sang phải, mỗi tầng 1 mảng). Nhập level-order.", en: "Given the root of a binary tree, return its LEVEL ORDER traversal (left to right, one list per level). Enter as level-order." },
    defaultInput: "3,9,20,15,7,1,2",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "BFS với queue. Mỗi vòng lặp xử lý hết số nút hiện có trong queue = 1 tầng.", en: "BFS with a queue. Each loop processes the current queue size = one level." },
      { vi: "Thu giá trị tầng vào 1 mảng con, rồi đưa con của chúng vào queue.", en: "Collect the level's values into a sublist, then enqueue their children." },
    ],
    complexity: { time: "O(n)", space: "O(n)", note: { vi: "Queue chứa tối đa 1 tầng → O(n).", en: "Queue holds at most one level → O(n)." } },
    code: ["class Solution:", "    def levelOrder(self, root):", "        if not root: return []", "        res, queue = [], [root]", "        while queue:", "            level = [n.val for n in queue]", "            res.append(level)", "            nxt = []", "            for n in queue:", "                if n.left: nxt.append(n.left)", "                if n.right: nxt.append(n.right)", "            queue = nxt", "        return res"],
    builder: buildSteps102,
  },
  429: {
    id: 429, difficulty: "medium", slug: "n-ary-tree-level-order-traversal",
    category: TREE_CAT,
    title: { vi: "N-ary Tree Level Order Traversal", en: "N-ary Tree Level Order Traversal" },
    titleVi: { vi: "Duyệt cây N-ary theo tầng", en: "N-ary tree level-order traversal" },
    statement: { vi: "Cho gốc của cây N-ary, trả về các giá trị theo từng tầng từ trái sang phải. Nhập theo level-order của LeetCode: null ngăn cách nhóm con của mỗi node, ví dụ 1,null,3,2,4,null,5,6.", en: "Given the root of an N-ary tree, return its values level by level from left to right. Use LeetCode N-ary level order: null separates each node's child group, for example 1,null,3,2,4,null,5,6." },
    defaultInput: "1,null,3,2,4,null,5,6",
    inputKind: "string",
    inputLabel: { vi: "N-ary level-order (null ngăn nhóm con)", en: "N-ary level-order (null separates child groups)" },
    extraParams: [],
    approach: [
      { vi: "Dùng queue BFS. Lưu level_size trước khi xử lý để biết chính xác bao nhiêu node thuộc tầng hiện tại.", en: "Use a BFS queue. Save level_size before processing so the current level has an exact node count." },
      { vi: "Mỗi node rời queue sẽ thêm giá trị vào level và đưa tất cả children vào cuối queue cho tầng sau.", en: "Each dequeued node appends its value to level and enqueues all children for the next level." },
      { vi: "Xử lý xong level_size node thì append level vào result.", en: "After processing level_size nodes, append level to result." },
    ],
    complexity: { time: "O(n)", space: "O(n)", note: { vi: "Mỗi node vào và ra queue đúng một lần; queue có thể chứa một tầng rộng nhất.", en: "Each node enters and leaves the queue once; the queue can hold the widest level." } },
    code: [
      "from collections import deque",
      "class Solution:",
      "    def levelOrder(self, root):",
      "        if not root:",
      "            return []",
      "        result = []",
      "        queue = deque([root])",
      "        while queue:",
      "            level_size = len(queue)",
      "            level = []",
      "            for _ in range(level_size):",
      "                node = queue.popleft()",
      "                level.append(node.val)",
      "                queue.extend(node.children)",
      "            result.append(level)",
      "        return result",
    ],
    builder: buildSteps429,
  },
  543: {
    id: 543, difficulty: "easy", slug: "diameter-of-binary-tree",
    category: TREE_CAT,
    title: { vi: "Diameter of Binary Tree", en: "Diameter of Binary Tree" },
    titleVi: { vi: "Đường kính của cây nhị phân", en: "Diameter of binary tree" },
    statement: { vi: "Cho root, trả về ĐƯỜNG KÍNH = độ dài (số cạnh) của đường dài nhất giữa 2 nút bất kỳ. Nhập level-order.", en: "Given root, return the DIAMETER = length (in edges) of the longest path between any two nodes. Enter as level-order." },
    defaultInput: "1,2,3,4,5",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "Tại mỗi nút, đường dài nhất ĐI QUA nó = leftDepth + rightDepth (số cạnh).", en: "At each node, the longest path THROUGH it = leftDepth + rightDepth (edges)." },
      { vi: "Dùng postorder tính depth, đồng thời cập nhật best = max(best, leftDepth + rightDepth).", en: "Use postorder to compute depth while updating best = max(best, leftDepth + rightDepth)." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "1 lần duyệt postorder. Stack O(h).", en: "One postorder pass. Stack O(h)." } },
    code: ["class Solution:", "    def diameterOfBinaryTree(self, root):", "        self.best = 0", "        def depth(node):", "            if not node: return 0", "            l = depth(node.left)", "            r = depth(node.right)", "            self.best = max(self.best, l + r)", "            return 1 + max(l, r)", "        depth(root)", "        return self.best"],
    builder: buildSteps543,
  },
  545: {
    id: 545, difficulty: "medium", slug: "boundary-of-binary-tree", category: TREE_CAT,
    title: { vi: "Boundary of Binary Tree", en: "Boundary of Binary Tree" },
    titleVi: { vi: "Biên của cây nhị phân", en: "Anti-clockwise tree boundary" },
    statement: { vi: "Trả về đường biên ngược chiều kim đồng hồ: root, biên trái (không lấy lá), toàn bộ lá trái → phải, rồi biên phải đảo ngược.", en: "Return the anti-clockwise boundary: root, left boundary (excluding leaves), all leaves left-to-right, then the reversed right boundary." },
    defaultInput: "1,2,3,4,5,6,7", inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" }, extraParams: [],
    tags: [{ key: "boundary", vi: "Boundary", en: "Boundary" }, { key: "tree", vi: "Cây", en: "Tree" }], debugMode: "semantic",
    approach: [{ vi: "Tách boundary thành 4 phần: root, biên trái, lá, biên phải đảo ngược.", en: "Split the boundary into four parts: root, left boundary, leaves, and reversed right boundary." }, { vi: "Bỏ qua lá khi đi biên trái/phải để không trùng với phần lá.", en: "Skip leaves on the side boundaries so they are not duplicated in the leaf pass." }],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi node được xét tối đa một lần.", en: "Each node is considered at most once." } },
    code: ["class Solution:", "    def boundaryOfBinaryTree(self, root):", "        boundary = [root.val]", "        add_left_boundary()", "        add_leaves(root)", "        add_right_boundary_reversed()", "        return boundary", "    # leaves are appended left-to-right", "    # side boundaries exclude leaves"],
    builder: buildSteps545,
  },
  549: {
    id: 549, difficulty: "hard", slug: "binary-tree-longest-consecutive-sequence-ii", category: TREE_CAT,
    title: { vi: "Binary Tree Longest Consecutive Sequence II", en: "Binary Tree Longest Consecutive Sequence II" },
    titleVi: { vi: "Chuỗi liên tiếp dài nhất (hai hướng)", en: "Longest increasing/decreasing path" },
    statement: { vi: "Tìm chuỗi liên tiếp dài nhất trong cây; được phép tăng hoặc giảm từng 1 và đổi hướng tại một node.", en: "Find the longest consecutive path in a binary tree; values may increase or decrease by one and the direction may turn at a node." },
    defaultInput: "1,2,3,3,4,2,4", inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" }, extraParams: [],
    tags: [{ key: "tree-dp", vi: "Tree DP", en: "Tree DP" }, { key: "postorder", vi: "Postorder", en: "Postorder" }], debugMode: "semantic",
    approach: [{ vi: "Postorder trả về inc và dec bắt đầu tại node.", en: "Postorder returns increasing and decreasing lengths starting at each node." }, { vi: "Nếu con lệch đúng 1, nối độ dài của con; best = inc + dec - 1.", en: "When a child differs by exactly one, extend its length; best = inc + dec - 1." }],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Một lần DFS hậu tự.", en: "One postorder DFS." } },
    code: ["class Solution:", "    def longestConsecutive(self, root):", "        self.best = 0", "        def dfs(node):", "            if not node: return 0, 0", "            left = dfs(node.left); right = dfs(node.right)", "            inc = dec = 1", "            self.best = max(self.best, inc + dec - 1)", "            return inc, dec", "        dfs(root)", "        return self.best"],
    builder: buildSteps549,
  },
  742: {
    id: 742, difficulty: "hard", premium: true, slug: "closest-leaf-in-a-binary-tree", category: TREE_CAT,
    title: { vi: "Closest Leaf in a Binary Tree", en: "Closest Leaf in a Binary Tree" },
    titleVi: { vi: "Lá gần nhất trong cây nhị phân", en: "Nearest leaf from target" },
    statement: { vi: "Cho cây và giá trị k tồn tại trong cây, tìm lá gần k nhất theo số cạnh.", en: "Given a binary tree and a value k present in it, find the closest leaf to k by edge distance." },
    defaultInput: "1,2,3,null,4,5,6", inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" }, extraParams: [{ key: "k", label: { vi: "k (target)", en: "k (target)" }, default: 2 }],
    tags: [{ key: "bfs", vi: "BFS", en: "BFS" }, { key: "parent-pointer", vi: "Parent pointer", en: "Parent pointer" }], debugMode: "semantic",
    approach: [{ vi: "Tạo parent map rồi BFS từ k trên đồ thị gồm left, right và parent.", en: "Build a parent map, then BFS from k over left, right, and parent edges." }, { vi: "Lá đầu tiên được dequeue là lá gần nhất.", en: "The first leaf dequeued is the closest leaf." }],
    complexity: { time: "O(n)", space: "O(n)", note: { vi: "BFS cần parent map và visited để tránh đi vòng.", en: "BFS uses a parent map and visited set to avoid cycles." } },
    code: ["from collections import deque", "class Solution:", "    def findClosestLeaf(self, root, k):", "        parent = build_parent_map(root)", "        queue = deque([next(node for node in parent if node.val == k)])", "        seen = {queue[0]}", "        while queue:", "            node = queue.popleft()", "            if not node.left and not node.right: return node.val", "            for nxt in (node.left, node.right, parent[node]):",
      "                if nxt and nxt not in seen:",
      "                    seen.add(nxt)",
      "                    queue.append(nxt)",
      "        return None",
      "",
      "def build_parent_map(root):",
      "    parent = {root: None}",
      "    stack = [root]",
      "    while stack:",
      "        node = stack.pop()",
      "        for child in (node.left, node.right):",
      "            if child:",
      "                parent[child] = node",
      "                stack.append(child)",
      "    return parent"],
    builder: buildSteps742,
  },
  110: {
    id: 110, difficulty: "easy", slug: "balanced-binary-tree",
    category: TREE_CAT,
    title: { vi: "Balanced Binary Tree", en: "Balanced Binary Tree" },
    titleVi: { vi: "Cây nhị phân cân bằng (post-order)", en: "Height-balanced binary tree (post-order)" },
    statement: { vi: "Cây có cân bằng chiều cao không (|leftH-rightH|≤1 tại mọi node)? Nhập level-order.", en: "Is the tree height-balanced (|leftH-rightH|≤1 at every node)? Enter level-order." },
    defaultInput: "3,9,20,null,null,15,7", inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" }, extraParams: [],
    approach: [{ vi: "Đệ quy post-order tính chiều cao.", en: "Post-order recursion computing height." }, { vi: "Trả -1 nếu cây con mất cân bằng (lan lên trên).", en: "Return -1 if a subtree is unbalanced (propagate up)." }, { vi: "Cân bằng ⟺ height(root) ≠ -1.", en: "Balanced ⟺ height(root) ≠ -1." }],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi node thăm 1 lần.", en: "Each node visited once." } },
    code: ["class Solution:", "    def isBalanced(self, root):", "        def height(node):", "            if not node: return 0", "            lh = height(node.left)", "            if lh == -1: return -1", "            rh = height(node.right)", "            if rh == -1: return -1", "            if abs(lh - rh) > 1: return -1", "            return 1 + max(lh, rh)", "        return height(root) != -1"],
    builder: buildSteps110,
  },
  111: {
    id: 111, difficulty: "easy", slug: "minimum-depth-of-binary-tree",
    category: TREE_CAT,
    title: { vi: "Minimum Depth of Binary Tree", en: "Minimum Depth of Binary Tree" },
    titleVi: { vi: "Độ sâu nhỏ nhất của cây", en: "Minimum depth of tree" },
    statement: { vi: "Cho root của cây nhị phân, trả về độ sâu nhỏ nhất (số nút trên đường ngắn nhất từ gốc xuống lá). Lưu ý: node chỉ có 1 con KHÔNG phải lá. Nhập level-order.", en: "Given the root of a binary tree, return its minimum depth (number of nodes along the shortest root-to-leaf path). Note: a node with only one child is NOT a leaf. Enter as level-order." },
    defaultInput: "3,9,20,null,null,15,7",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "Đệ quy: nếu node null → 0. Nếu lá → 1.", en: "Recursion: if null → 0. If leaf → 1." },
      { vi: "Nếu chỉ có 1 con → đi theo con đó (KHÔNG lấy min với 0).", en: "If only one child → follow that child (do NOT min with 0)." },
      { vi: "Cả 2 con → 1 + min(left, right).", en: "Both children → 1 + min(left, right)." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Duyệt mỗi nút 1 lần. Stack O(h).", en: "Visit each node once. Stack O(h)." } },
    code: ["class Solution:", "    def minDepth(self, root):", "        if not root:", "            return 0", "        left = self.minDepth(root.left)", "        right = self.minDepth(root.right)", "        if not root.left: return 1 + right", "        if not root.right: return 1 + left", "        return 1 + min(left, right)"],
    builder: buildSteps111,
  },
  113: {
    id: 113, difficulty: "medium", slug: "path-sum-ii",
    category: TREE_CAT,
    title: { vi: "Path Sum II", en: "Path Sum II" },
    titleVi: { vi: "Mọi đường root→lá có tổng = target", en: "All root→leaf paths summing to target" },
    statement: { vi: "Tìm mọi đường từ gốc đến lá có tổng giá trị = target. Nhập level-order; target trong tham số.", en: "Find all root-to-leaf paths whose values sum to target. Enter level-order; target as a parameter." },
    defaultInput: "5,4,8,11,null,13,4,7,2,null,null,5,1", inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [{ key: "target", label: { vi: "target", en: "target" }, default: 22 }],
    approach: [{ vi: "DFS backtracking, giữ đường đi hiện tại.", en: "Backtracking DFS keeping the current path." }, { vi: "Trừ giá trị node khỏi remaining.", en: "Subtract the node value from remaining." }, { vi: "Tại lá và remaining==0 → lưu bản sao đường đi.", en: "At a leaf with remaining==0 → save a copy of the path." }, { vi: "Quay lui: pop node khỏi đường đi.", en: "Backtrack: pop the node from the path." }],
    complexity: { time: "O(n²)", space: "O(h)", note: { vi: "Sao chép đường đi khi tìm thấy.", en: "Copy the path when found." } },
    code: ["class Solution:", "    def pathSum(self, root, targetSum):", "        res = []", "        def dfs(node, rem, path):", "            if not node: return", "            path.append(node.val); rem -= node.val", "            if not node.left and not node.right and rem == 0: res.append(list(path))", "            else:", "                dfs(node.left, rem, path); dfs(node.right, rem, path)", "            path.pop()", "        dfs(root, targetSum, []); return res"],
    builder: buildSteps113,
  },
  437: {
    id: 437, difficulty: "medium", slug: "path-sum-iii",
    category: TREE_CAT,
    tags: [{ key: "prefix-sum", vi: "Tổng tiền tố", en: "Prefix Sum" }, { key: "dfs", vi: "DFS", en: "DFS" }],
    title: { vi: "Path Sum III", en: "Path Sum III" },
    titleVi: { vi: "Đếm path xuống có tổng bằng target", en: "Count downward paths summing to target" },
    statement: {
      vi: "Cho cây nhị phân và targetSum. Đếm các path đi xuống theo cạnh cha→con có tổng bằng targetSum. Path có thể bắt đầu và kết thúc ở bất kỳ node nào.",
      en: "Given a binary tree and targetSum, count downward parent-to-child paths whose values sum to targetSum. A path may start and end at any nodes.",
    },
    defaultInput: "10,5,-3,3,2,null,11,3,-2,null,1",
    inputKind: "string",
    inputLabel: { vi: "Tree (level-order; null cho node rỗng)", en: "Tree (level-order; null for empty)" },
    extraParams: [
      {
        key: "approach",
        label: { vi: "Cách giải", en: "Approach" },
        type: "select",
        default: 1,
        options: [
          { value: 1, label: { vi: "Cách 1: Đếm path bằng prefix frequency", en: "Approach 1: Count paths with prefix frequencies" } },
          { value: 2, label: { vi: "Cách 2 (follow-up): Trả về List[List[int]]", en: "Approach 2 (follow-up): Return List[List[int]]" } },
        ],
      },
      { key: "target", label: { vi: "targetSum", en: "targetSum" }, default: 8, allowNegative: true },
    ],
    approach: [
      { vi: "DFS mang curr_sum từ root. Tại node, path có tổng target khi tồn tại prefix cũ = curr_sum − target.", en: "DFS carries curr_sum from the root. At a node, a path sums to target when an old prefix equals curr_sum − target." },
      { vi: "prefix chỉ chứa các tổng tiền tố trên path root→node hiện tại; tăng trước khi đi xuống và giảm khi backtrack.", en: "prefix contains only prefix sums on the current root-to-node path; increment before descending and decrement while backtracking." },
      { vi: "Khởi tạo {0:1} để đếm path bắt đầu ngay từ root.", en: "Initialize {0:1} to count paths that begin at the root." },
      { vi: "Follow-up: thay frequency bằng danh sách vị trí của từng prefix sum. Với mỗi start hợp lệ, append bản sao path[start+1:] vào result.", en: "Follow-up: replace each prefix frequency with its list of path positions. For every valid start, append a copy of path[start+1:] to result." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi node được duyệt một lần; map và call stack chứa tối đa một root-path.", en: "Each node is visited once; the map and call stack hold at most one root path." } },
    complexity2: { time: "O(n + R)", space: "O(h + R)", note: { vi: "R là tổng số node values được sao chép vào mọi path kết quả; không thể tránh chi phí này khi phải trả toàn bộ path.", en: "R is the total number of node values copied into all returned paths; this output cost is unavoidable when every path must be returned." } },
    code: [
      "from collections import defaultdict",
      "",
      "class Solution:",
      "    def pathSum(self, root, targetSum):",
      "        prefix = defaultdict(int)",
      "        prefix[0] = 1",
      "",
      "        def dfs(node, curr_sum):",
      "            if not node:",
      "                return 0",
      "",
      "            curr_sum += node.val",
      "",
      "            count = prefix[curr_sum - targetSum]",
      "",
      "            prefix[curr_sum] += 1",
      "",
      "            count += dfs(node.left, curr_sum)",
      "            count += dfs(node.right, curr_sum)",
      "",
      "            prefix[curr_sum] -= 1",
      "",
      "            return count",
      "",
      "        return dfs(root, 0)",
    ],
    codeLabel: { vi: "Cách 1: Đếm số path", en: "Approach 1: Count paths" },
    code2Label: { vi: "Cách 2 · Follow-up: Trả về mọi path", en: "Approach 2 · Follow-up: Return every path" },
    code2: [
      "from collections import defaultdict",
      "",
      "class Solution:",
      "    def pathSumPaths(self, root, targetSum):",
      "        positions = defaultdict(list)",
      "        positions[0].append(-1)",
      "        path = []",
      "        result = []",
      "",
      "        def dfs(node, curr_sum):",
      "            if not node:",
      "                return",
      "",
      "            path.append(node.val)",
      "            curr_sum += node.val",
      "            need = curr_sum - targetSum",
      "",
      "            for start in positions.get(need, []):",
      "                result.append(path[start + 1:].copy())",
      "",
      "            positions[curr_sum].append(len(path) - 1)",
      "",
      "            dfs(node.left, curr_sum)",
      "            dfs(node.right, curr_sum)",
      "",
      "            positions[curr_sum].pop()",
      "            if not positions[curr_sum]:",
      "                del positions[curr_sum]",
      "            path.pop()",
      "",
      "        dfs(root, 0)",
      "        return result",
    ],
    builder: buildSteps437,
    builder2: buildSteps437Paths,
  },
  129: {
    id: 129, difficulty: "medium", slug: "sum-root-to-leaf-numbers",
    category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS", en: "DFS" }],
    title: { vi: "Sum Root to Leaf Numbers", en: "Sum Root to Leaf Numbers" },
    titleVi: { vi: "Tổng các số tạo bởi đường root→leaf", en: "Sum numbers formed by root-to-leaf paths" },
    statement: {
      vi: "Mỗi node của cây chứa một chữ số từ 0 đến 9. Mỗi đường từ root đến lá tạo thành một số; trả về tổng của tất cả các số đó.",
      en: "Each tree node contains a digit from 0 to 9. Every root-to-leaf path forms a number; return the sum of all those numbers.",
    },
    defaultInput: "4,9,0,5,1",
    inputKind: "string",
    inputLabel: { vi: "Tree (level-order; mỗi node là digit 0–9)", en: "Tree (level-order; each node is a digit 0–9)" },
    extraParams: [],
    approach: [
      { vi: "DFS mang theo số current đã tạo. Khi tới node mới: current = current × 10 + node.val.", en: "DFS carries the number built so far. At each new node: current = current × 10 + node.val." },
      { vi: "Nếu node là lá, trả current vì đây là một số root→leaf hoàn chỉnh.", en: "If the node is a leaf, return current because it is one complete root-to-leaf number." },
      { vi: "Node không phải lá trả tổng kết quả từ cây con trái và phải.", en: "A non-leaf node returns the sum from its left and right subtrees." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi node được duyệt một lần; stack DFS cao tối đa h.", en: "Each node is visited once; the DFS stack is at most h deep." } },
    code: [
      "class Solution:",
      "    def sumNumbers(self, root):",
      "        def dfs(node, current):",
      "            if not node:",
      "                return 0",
      "            current = current * 10 + node.val",
      "            if not node.left and not node.right:",
      "                return current",
      "            left = dfs(node.left, current)",
      "            right = dfs(node.right, current)",
      "            return left + right",
      "        return dfs(root, 0)",
    ],
    builder: buildSteps129,
  },
  988: {
    id: 988, difficulty: "medium", slug: "smallest-string-starting-from-leaf",
    category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS", en: "DFS" }],
    title: { vi: "Smallest String Starting From Leaf", en: "Smallest String Starting From Leaf" },
    titleVi: { vi: "Chuỗi nhỏ nhất đọc từ lá lên root", en: "Smallest string read from leaf to root" },
    statement: {
      vi: "Mỗi node chứa số 0–25, tương ứng với 'a'–'z'. Mỗi đường từ lá lên root tạo một chuỗi; trả về chuỗi nhỏ nhất theo thứ tự từ điển.",
      en: "Each node stores 0–25, corresponding to 'a'–'z'. Every leaf-to-root path forms a string; return the lexicographically smallest one.",
    },
    defaultInput: "0,1,2,3,4,3,4",
    inputKind: "string",
    inputLabel: { vi: "Tree (level-order; 0=a, …, 25=z)", en: "Tree (level-order; 0=a, …, 25=z)" },
    extraParams: [],
    approach: [
      { vi: "DFS mang chuỗi path theo chiều node hiện tại→root. Tại mỗi node, prepend ký tự mới: path = letter + path.", en: "DFS carries a current-node-to-root path. At each node, prepend its letter: path = letter + path." },
      { vi: "Chỉ khi tới lá, path mới là candidate hoàn chỉnh để so sánh với best.", en: "Only at a leaf is path a complete candidate that can be compared with best." },
      { vi: "So sánh từ điển từ trái sang phải; ký tự khác nhau đầu tiên quyết định chuỗi nhỏ hơn.", en: "Compare lexicographically from left to right; the first differing character decides the smaller string." },
    ],
    complexity: { time: "O(nh)", space: "O(h)", note: { vi: "Mỗi node tạo một chuỗi dài tối đa h; stack DFS và path dùng O(h).", en: "Each node creates a string of length at most h; the DFS stack and path use O(h)." } },
    code: [
      "class Solution:",
      "    def smallestFromLeaf(self, root):",
      "        best = None",
      "        def dfs(node, path):",
      "            nonlocal best",
      "            if not node: return",
      "            path = chr(ord('a') + node.val) + path",
      "            if not node.left and not node.right:",
      "                if best is None or path < best:",
      "                    best = path",
      "                return",
      "            dfs(node.left, path)",
      "            dfs(node.right, path)",
      "        dfs(root, '')",
      "        return best or ''",
    ],
    builder: buildSteps988,
  },
  1457: {
    id: 1457, difficulty: "medium", slug: "pseudo-palindromic-paths-in-a-binary-tree",
    category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS", en: "DFS" }, { key: "bitmask", vi: "Bitmask", en: "Bitmask" }],
    title: { vi: "Pseudo-Palindromic Paths in a Binary Tree", en: "Pseudo-Palindromic Paths in a Binary Tree" },
    titleVi: { vi: "Đếm path có thể sắp thành palindrome", en: "Count paths that can form a palindrome" },
    statement: {
      vi: "Mỗi node chứa một chữ số 1–9. Đếm số đường root→leaf mà các chữ số có thể được sắp xếp lại để tạo thành một palindrome.",
      en: "Each node contains a digit from 1 to 9. Count root-to-leaf paths whose digits can be rearranged to form a palindrome.",
    },
    defaultInput: "2,3,1,3,1,null,1",
    inputKind: "string",
    inputLabel: { vi: "Tree (level-order; mỗi node là digit 1–9)", en: "Tree (level-order; each node is a digit 1–9)" },
    extraParams: [],
    approach: [
      { vi: "DFS mang một bitmask chẵn/lẻ. Gặp digit d thì toggle bit d bằng mask ^= 1 << d.", en: "DFS carries a parity bitmask. At digit d, toggle bit d with mask ^= 1 << d." },
      { vi: "Tại lá, path tạo được palindrome khi có nhiều nhất một digit xuất hiện lẻ.", en: "At a leaf, the path can form a palindrome when at most one digit occurs an odd number of times." },
      { vi: "Mask có tối đa một bit bật khi mask & (mask − 1) == 0; lá hợp lệ trả 1, lá còn lại trả 0.", en: "A mask has at most one set bit when mask & (mask − 1) == 0; a valid leaf returns 1, otherwise 0." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi node được duyệt một lần; bitmask dùng O(1), stack DFS cao tối đa h.", en: "Each node is visited once; the bitmask uses O(1), and the DFS stack is at most h deep." } },
    code: [
      "class Solution:",
      "    def pseudoPalindromicPaths(self, root):",
      "        def dfs(node, mask):",
      "            if not node:",
      "                return 0",
      "            mask ^= 1 << node.val",
      "            if not node.left and not node.right:",
      "                return 1 if mask & (mask - 1) == 0 else 0",
      "            left = dfs(node.left, mask)",
      "            right = dfs(node.right, mask)",
      "            return left + right",
      "        return dfs(root, 0)",
    ],
    builder: buildSteps1457,
  },
  687: {
    id: 687, difficulty: "medium", slug: "longest-univalue-path",
    category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS", en: "DFS" }, { key: "tree-dp", vi: "Tree DP", en: "Tree DP" }],
    title: { vi: "Longest Univalue Path", en: "Longest Univalue Path" },
    titleVi: { vi: "Đường dài nhất có cùng giá trị", en: "Longest path with one value" },
    statement: {
      vi: "Cho một cây nhị phân. Trả về số cạnh của đường dài nhất mà mọi node trên đường đều có cùng giá trị. Đường này không nhất thiết đi qua root.",
      en: "Given a binary tree, return the number of edges in the longest path where every node has the same value. The path does not need to pass through the root.",
    },
    defaultInput: "5,4,5,1,1,null,5",
    inputKind: "string",
    inputLabel: { vi: "Tree (level-order; null cho node rỗng)", en: "Tree (level-order; null for empty)" },
    extraParams: [],
    approach: [
      { vi: "Dùng postorder để nhận gain dài nhất đi xuống từ con trái và con phải.", en: "Use postorder to receive the longest downward gain from the left and right children." },
      { vi: "Chỉ nối qua một cạnh khi giá trị của child bằng node; khi đó arrow = child_gain + 1, ngược lại arrow = 0.", en: "Keep an edge only when the child value equals the node; then arrow = child_gain + 1, otherwise arrow = 0." },
      { vi: "Cập nhật best bằng left_arrow + right_arrow. Trả về max(left_arrow, right_arrow) vì cha chỉ tiếp tục được qua một nhánh.", en: "Update best with left_arrow + right_arrow. Return max(left_arrow, right_arrow) because the parent can continue through only one branch." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi node được xử lý đúng một lần; stack DFS cao tối đa h.", en: "Each node is processed exactly once; the DFS stack is at most h deep." } },
    code: [
      "class Solution:",
      "    def longestUnivaluePath(self, root):",
      "        self.best = 0",
      "        def dfs(node):",
      "            if not node: return 0",
      "            left = dfs(node.left)",
      "            right = dfs(node.right)",
      "            left_arrow = left + 1 if node.left and node.left.val == node.val else 0",
      "            right_arrow = right + 1 if node.right and node.right.val == node.val else 0",
      "            self.best = max(self.best, left_arrow + right_arrow)",
      "            return max(left_arrow, right_arrow)",
      "        dfs(root)",
      "        return self.best",
    ],
    builder: buildSteps687,
  },
  1372: {
    id: 1372, difficulty: "medium", slug: "longest-zigzag-path-in-a-binary-tree",
    category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS", en: "DFS" }, { key: "tree-dp", vi: "Tree DP", en: "Tree DP" }],
    title: { vi: "Longest ZigZag Path in a Binary Tree", en: "Longest ZigZag Path in a Binary Tree" },
    titleVi: { vi: "Đường ZigZag dài nhất trong cây", en: "Longest alternating path in a tree" },
    statement: {
      vi: "Cho một cây nhị phân. Một path ZigZag đổi hướng trái/phải sau mỗi cạnh. Trả về số cạnh của path ZigZag dài nhất; path có thể bắt đầu tại bất kỳ node nào.",
      en: "Given a binary tree, a ZigZag path alternates left and right after every edge. Return the number of edges in the longest ZigZag path; it may start at any node.",
    },
    defaultInput: "1,2,3,null,4,7,null,5,null,null,null,null,6",
    inputKind: "string",
    inputLabel: { vi: "Tree (level-order; giá trị 1–100)", en: "Tree (level-order; values 1–100)" },
    extraParams: [],
    approach: [
      { vi: "Postorder: mỗi node trả cặp (go_left, go_right), là độ dài khi cạnh đầu tiên đi trái hoặc đi phải.", en: "Postorder: each node returns (go_left, go_right), the lengths when the first edge goes left or right." },
      { vi: "Đi trái trước thì bước kế tiếp phải đi phải: go_left = 1 + left_child.go_right. Tương tự go_right = 1 + right_child.go_left.", en: "Starting left means the next edge must go right: go_left = 1 + left_child.go_right. Likewise, go_right = 1 + right_child.go_left." },
      { vi: "None trả (-1, -1), giúp hướng không có child cho kết quả 0. Cập nhật best bằng max(go_left, go_right) tại mọi node.", en: "None returns (-1, -1), making a missing-child direction equal 0. Update best with max(go_left, go_right) at every node." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi node được xử lý một lần; stack DFS cao tối đa h.", en: "Each node is processed once; the DFS stack is at most h deep." } },
    code: [
      "class Solution:",
      "    def longestZigZag(self, root):",
      "        self.best = 0",
      "        def dfs(node):",
      "            if not node:",
      "                return -1, -1",
      "            left_l, left_r = dfs(node.left)",
      "            right_l, right_r = dfs(node.right)",
      "            go_left = 1 + left_r",
      "            go_right = 1 + right_l",
      "            self.best = max(self.best, go_left, go_right)",
      "            return go_left, go_right",
      "        dfs(root)",
      "        return self.best",
    ],
    builder: buildSteps1372,
  },
  124: {
    id: 124, difficulty: "hard", slug: "binary-tree-maximum-path-sum",
    category: TREE_CAT,
    title: { vi: "Binary Tree Maximum Path Sum", en: "Binary Tree Maximum Path Sum" },
    titleVi: { vi: "Tong duong di lon nhat trong cay", en: "Maximum path sum in a binary tree" },
    statement: { vi: "Cho root cua cay nhi phan, tim tong lon nhat cua mot duong di bat ky. Duong di phai noi cac node ke nhau theo canh cha-con, va moi node xuat hien toi da 1 lan. Nhap level-order.", en: "Given the root of a binary tree, return the maximum path sum of any non-empty path. A path follows parent-child edges and each node appears at most once. Enter level-order." },
    defaultInput: "-10,9,20,null,null,15,7",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    debugMode: "line-by-line",
    approach: [
      { vi: "Postorder tu duoi len. Tai moi node, lay left_gain = max(gain(left), 0), right_gain = max(gain(right), 0).", en: "Postorder bottom-up. At each node, use left_gain = max(gain(left), 0), right_gain = max(gain(right), 0)." },
      { vi: "Duong di tot nhat DI QUA node = node.val + left_gain + right_gain; dung gia tri nay de cap nhat max_sum.", en: "Best path THROUGH a node = node.val + left_gain + right_gain; use it to update max_sum." },
      { vi: "Gia tri tra ve cho cha chi duoc chon 1 nhanh: node.val + max(left_gain, right_gain).", en: "The value returned to the parent can choose only one branch: node.val + max(left_gain, right_gain)." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Duyet moi node 1 lan. Stack de quy O(h).", en: "Visit each node once. Recursion stack O(h)." } },
    code: [
      "class Solution:",
      "    def maxPathSum(self, root):",
      "        self.max_sum = float('-inf')",
      "        def gain(node):",
      "            if not node: return 0",
      "            left_gain = max(gain(node.left), 0)",
      "            right_gain = max(gain(node.right), 0)",
      "            self.max_sum = max(self.max_sum, node.val + left_gain + right_gain)",
      "            return node.val + max(left_gain, right_gain)",
      "        gain(root)",
      "        return self.max_sum",
    ],
    builder: buildSteps124,
  },
  1080: {
    id: 1080, difficulty: "medium", slug: "insufficient-nodes-in-root-to-leaf-paths",
    category: TREE_CAT,
    title: { vi: "Insufficient Nodes in Root to Leaf Paths", en: "Insufficient Nodes in Root to Leaf Paths" },
    titleVi: { vi: "Cắt các node không đủ tổng root-to-leaf", en: "Prune nodes without a sufficient root-to-leaf sum" },
    statement: {
      vi: "Cho root và limit. Một node là không đủ nếu mọi đường root-to-leaf đi qua node đó đều có tổng nhỏ hơn limit. Xóa mọi node không đủ và trả về cây còn lại. Nhập cây theo level-order.",
      en: "Given root and limit, a node is insufficient when every root-to-leaf path through it has sum less than limit. Delete all insufficient nodes and return the remaining tree. Enter the tree in level order.",
    },
    defaultInput: "1,2,-3,-5,null,4,null",
    inputKind: "string",
    inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [{ key: "limit", label: { vi: "limit", en: "limit" }, default: -1, allowNegative: true }],
    approach: [
      { vi: "DFS hậu tự mang theo path_sum từ root. Tại lá: giữ khi path_sum ≥ limit, ngược lại trả None.", en: "Use postorder DFS carrying the root-to-node path_sum. At a leaf, keep it when path_sum ≥ limit; otherwise return None." },
      { vi: "Gán lại left và right bằng kết quả đệ quy. Nếu cả hai đều None, node hiện tại không thuộc đường hợp lệ nào nên cũng trả None.", en: "Assign left and right to their recursive results. If both are None, the current node belongs to no sufficient path and also returns None." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi node được duyệt một lần; h là chiều cao cây do stack đệ quy.", en: "Each node is visited once; h is the tree height used by the recursion stack." } },
    code: [
      "class Solution:",
      "    def sufficientSubset(self, root, limit):",
      "        def dfs(node, path_sum):",
      "            if not node:",
      "                return None",
      "            path_sum += node.val",
      "            if not node.left and not node.right:",
      "                return node if path_sum >= limit else None",
      "            node.left = dfs(node.left, path_sum)",
      "            node.right = dfs(node.right, path_sum)",
      "            return node if node.left or node.right else None",
      "        return dfs(root, 0)",
    ],
    builder: buildSteps1080,
  },
  1022: {
    id: 1022, difficulty: "easy", slug: "sum-of-root-to-leaf-binary-numbers",
    category: TREE_CAT,
    title: { vi: "Sum of Root To Leaf Binary Numbers", en: "Sum of Root To Leaf Binary Numbers" },
    titleVi: { vi: "Tổng các số nhị phân root→leaf", en: "Sum root-to-leaf binary numbers" },
    statement: { vi: "Mỗi nút mang bit 0/1. Mỗi đường root→leaf tạo 1 số nhị phân (bit cao ở gốc). Trả về tổng tất cả. Nhập level-order (chỉ 0/1).", en: "Each node holds bit 0/1. Each root→leaf path forms a binary number (MSB at root). Return the sum of all. Enter level-order (0/1 only)." },
    defaultInput: "1,0,1,0,1,0,1",
    inputKind: "string", inputLabel: { vi: "Tree (level-order, 0/1)", en: "Tree (level-order, 0/1)" },
    extraParams: [],
    approach: [
      { vi: "DFS mang theo curr. Mỗi nút: curr = curr*2 + node.val (dịch trái 1 bit rồi thêm bit mới).", en: "DFS carrying curr. At each node: curr = curr*2 + node.val (shift left 1 bit, add new bit)." },
      { vi: "Tới lá → cộng curr vào tổng.", en: "At a leaf → add curr to the total." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Duyệt mỗi nút 1 lần. Stack O(h).", en: "Visit each node once. Stack O(h)." } },
    code: ["class Solution:", "    def sumRootToLeaf(self, root):", "        def dfs(node, curr):", "            if not node: return 0", "            curr = curr * 2 + node.val", "            if not node.left and not node.right:", "                return curr", "            return dfs(node.left, curr) + dfs(node.right, curr)", "        return dfs(root, 0)"],
    builder: buildSteps1022,
  },
  226: {
    id: 226, difficulty: "easy", slug: "invert-binary-tree",
    category: TREE_CAT,
    title: { vi: "Invert Binary Tree", en: "Invert Binary Tree" },
    titleVi: { vi: "Lật cây nhị phân", en: "Invert (mirror) the tree" },
    statement: { vi: "Cho root, lật cây (hoán đổi con trái ↔ phải ở mọi nút) và trả về root. Nhập level-order.", en: "Given root, invert the tree (swap left ↔ right child at every node) and return root. Enter as level-order." },
    defaultInput: "4,2,7,1,3,6,9",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "Đệ quy: tại mỗi nút hoán đổi con trái ↔ phải, rồi đệ quy 2 con.", en: "Recursion: at each node swap left ↔ right child, then recurse on both children." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Duyệt mỗi nút 1 lần. Stack O(h).", en: "Visit each node once. Stack O(h)." } },
    code: ["class Solution:", "    def invertTree(self, root):", "        if not root:", "            return None", "        root.left, root.right = root.right, root.left", "        self.invertTree(root.left)", "        self.invertTree(root.right)", "        return root"],
    builder: buildSteps226,
  },
  100: {
    id: 100, difficulty: "easy", slug: "same-tree",
    category: TREE_CAT,
    title: { vi: "Same Tree", en: "Same Tree" },
    titleVi: { vi: "Hai cây có giống nhau không", en: "Are the two trees identical" },
    statement: { vi: "Cho hai cây nhị phân p và q. Trả về True khi chúng có cùng cấu trúc và các node tương ứng có cùng giá trị. Nhập mỗi cây theo level-order, dùng null cho vị trí rỗng.", en: "Given two binary trees p and q, return True when they have the same structure and every corresponding node has the same value. Enter each tree in level order, using null for empty positions." },
    defaultInput: "1,2,3,null,4",
    inputKind: "string", inputLabel: { vi: "Cây p (level-order)", en: "Tree p (level-order)" },
    extraParams: [{ key: "q", label: { vi: "Cây q (level-order)", en: "Tree q (level-order)" }, type: "string", default: "1,2,3,null,4" }],
    approach: [
      { vi: "So sánh đúng cùng một vị trí của p và q: cả hai None thì True; chỉ một bên None thì False.", en: "Compare the same position in p and q: both None is True; exactly one None is False." },
      { vi: "Nếu cả hai node tồn tại, giá trị phải bằng nhau; sau đó so sánh cặp con trái và cặp con phải.", en: "If both nodes exist, their values must match; then compare the left-child pair and the right-child pair." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi cặp node tương ứng được kiểm tra tối đa một lần; stack đệ quy cao h.", en: "Each corresponding node pair is checked at most once; the recursion stack has height h." } },
    code: [
      "class Solution:",
      "    def isSameTree(self, p, q):",
      "        if not p and not q:",
      "            return True",
      "        if not p or not q:",
      "            return False",
      "        if p.val != q.val:",
      "            return False",
      "        return (self.isSameTree(p.left, q.left) and",
      "                self.isSameTree(p.right, q.right))",
    ],
    builder: buildSteps100,
  },
  101: {
    id: 101, difficulty: "easy", slug: "symmetric-tree",
    category: TREE_CAT,
    title: { vi: "Symmetric Tree", en: "Symmetric Tree" },
    titleVi: { vi: "Cây đối xứng", en: "Is the tree symmetric" },
    statement: { vi: "Cho root, kiểm tra cây có đối xứng qua trục giữa (là ảnh gương của chính nó) không. Nhập level-order.", en: "Given root, check whether the tree is symmetric about its center (a mirror of itself). Enter as level-order." },
    defaultInput: "1,2,2,3,4,4,3",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "So sánh 2 cây con: con trái và con phải phải là ảnh gương.", en: "Compare two subtrees: left and right must be mirror images." },
      { vi: "mirror(L, R): L.val == R.val và mirror(L.left, R.right) và mirror(L.right, R.left).", en: "mirror(L, R): L.val == R.val and mirror(L.left, R.right) and mirror(L.right, R.left)." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Duyệt mỗi cặp nút 1 lần.", en: "Visit each node pair once." } },
    code: ["class Solution:", "    def isSymmetric(self, root):", "        def mirror(a, b):", "            if not a and not b:", "                return True", "            if not a or not b or a.val != b.val:", "                return False", "            return (mirror(a.left, b.right) and", "                    mirror(a.right, b.left))", "        return mirror(root.left, root.right) if root else True"],
    builder: buildSteps101,
  },
  637: {
    id: 637, difficulty: "easy", slug: "average-of-levels-in-binary-tree",
    category: TREE_CAT,
    tags: [{ key: "bfs", vi: "BFS / Theo tầng", en: "BFS / Level Order" }],
    title: { vi: "Average of Levels in Binary Tree", en: "Average of Levels in Binary Tree" },
    titleVi: { vi: "Trung bình mỗi tầng", en: "Average of each level" },
    statement: { vi: "Cho root, trả về mảng trung bình giá trị các nút trên MỖI tầng (từ gốc xuống). Nhập level-order.", en: "Given root, return an array of the average value of the nodes on EACH level (top to bottom). Enter as level-order." },
    defaultInput: "3,9,20,15,7",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "BFS theo tầng. Mỗi tầng: cộng tổng giá trị rồi chia số nút.", en: "BFS by level. For each level: sum the values then divide by the count." },
    ],
    complexity: { time: "O(n)", space: "O(n)", note: { vi: "Queue chứa tối đa 1 tầng.", en: "Queue holds at most one level." } },
    code: ["class Solution:", "    def averageOfLevels(self, root):", "        res, queue = [], [root]", "        while queue:", "            vals = [n.val for n in queue]", "            res.append(sum(vals) / len(vals))", "            nxt = []", "            for n in queue:", "                if n.left: nxt.append(n.left)", "                if n.right: nxt.append(n.right)", "            queue = nxt", "        return res"],
    builder: buildSteps637,
  },
  199: {
    id: 199, difficulty: "medium", slug: "binary-tree-right-side-view",
    category: TREE_CAT,
    tags: [{ key: "bfs", vi: "BFS / Theo tầng", en: "BFS / Level Order" }],
    title: { vi: "Binary Tree Right Side View", en: "Binary Tree Right Side View" },
    titleVi: { vi: "Góc nhìn bên phải của cây", en: "Right side view of tree" },
    statement: { vi: "Cho root, tưởng tượng đứng bên PHẢI cây, trả về các nút nhìn thấy từ trên xuống dưới (nút phải nhất mỗi tầng). Nhập level-order.", en: "Given root, imagine standing on the RIGHT side, return the nodes you can see top to bottom (rightmost node of each level). Enter as level-order." },
    defaultInput: "1,2,3,null,5,null,4",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [
      {
        key: "approach", label: { vi: "Cách giải", en: "Approach" }, type: "select", default: "1",
        options: [
          { value: "1", label: { vi: "Cách 1: BFS queue theo tầng", en: "Approach 1: BFS queue by level" } },
          { value: "2", label: { vi: "Cách 2: BFS deque + size", en: "Approach 2: BFS deque + size" } },
          { value: "3", label: { vi: "Cách 3: DFS ưu tiên nhánh phải", en: "Approach 3: right-first DFS" } },
        ],
      },
    ],
    approach: [
      { vi: "Cách 1: BFS theo tầng, lấy node cuối của queue hiện tại trước khi tạo queue tầng kế tiếp.", en: "Approach 1: BFS by level, taking the current queue's last node before building the next level." },
      { vi: "Cách 2: Dùng deque, chốt size của tầng rồi popleft đúng size node; node có i == size - 1 là node nhìn thấy bên phải.", en: "Approach 2: Use a deque, lock in the level size, then popleft exactly that many nodes; the node with i == size - 1 is visible from the right." },
      { vi: "Cách 3: DFS đi nhánh phải trước; node đầu tiên gặp tại mỗi depth được thêm vào res vì đó là node ngoài cùng bên phải.", en: "Approach 3: DFS explores right first; the first node reached at each depth enters res because it is the rightmost node." },
    ],
    complexity: { time: "O(n)", space: "O(n)", note: { vi: "BFS dùng queue tối đa O(n); DFS dùng call stack O(h).", en: "BFS uses up to O(n) queue space; DFS uses O(h) call-stack space." } },
    codeLabel: { vi: "Cách 1: BFS queue theo tầng", en: "Approach 1: BFS queue by level" },
    code2Label: { vi: "Cách 2: BFS deque + size", en: "Approach 2: BFS deque + size" },
    code3Label: { vi: "Cách 3: DFS ưu tiên nhánh phải", en: "Approach 3: right-first DFS" },
    code: ["class Solution:", "    def rightSideView(self, root):", "        if not root: return []", "        res, queue = [], [root]", "        while queue:", "            res.append(queue[-1].val)   # rightmost", "            nxt = []", "            for n in queue:", "                if n.left: nxt.append(n.left)", "                if n.right: nxt.append(n.right)", "            queue = nxt", "        return res"],
    code2: [
      "class Solution:",
      "    def rightSideView(self, root):",
      "        res = []",
      "        if root is None:",
      "            return res",
      "        queue = collections.deque()",
      "        queue.append(root)",
      "        while queue:",
      "            size = len(queue)",
      "            for i in range(size):",
      "                curr = queue.popleft()",
      "                if curr.left:",
      "                    queue.append(curr.left)",
      "                if curr.right:",
      "                    queue.append(curr.right)",
      "                if i == size - 1:",
      "                    res.append(curr.val)",
      "        return res",
    ],
    code3: [
      "class Solution:",
      "    def rightSideView(self, root):",
      "        res = []",
      "        def dfs(node, depth):",
      "            if not node:",
      "                return",
      "            if depth == len(res):",
      "                res.append(node.val)",
      "            dfs(node.right, depth + 1)",
      "            dfs(node.left, depth + 1)",
      "        dfs(root, 0)",
      "        return res",
    ],
    builder: (input, params) => {
      const approach = Number(params && params.approach) || 1;
      if (approach === 3) return buildSteps199v3(input);
      return approach === 2 ? buildSteps199v2(input) : buildSteps199(input);
    },
  },
  236: {
    id: 236, difficulty: "medium", slug: "lowest-common-ancestor-of-a-binary-tree",
    category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS", en: "DFS" }, { key: "lowest-common-ancestor", vi: "Lowest Common Ancestor", en: "Lowest Common Ancestor" }],
    title: { vi: "Lowest Common Ancestor of a Binary Tree", en: "Lowest Common Ancestor of a Binary Tree" },
    titleVi: { vi: "Tổ tiên chung thấp nhất", en: "LCA of a binary tree" },
    statement: { vi: "Cho root và 2 giá trị p, q (đảm bảo tồn tại), tìm tổ tiên chung THẤP NHẤT. Nhập level-order.", en: "Given root and two values p, q (guaranteed to exist), find their LOWEST common ancestor. Enter as level-order." },
    defaultInput: "3,5,1,6,2,0,8,null,null,7,4",
    inputKind: "string", inputLabel: { vi: "Tree (level-order; giá trị duy nhất)", en: "Tree (level-order; unique values)" },
    extraParams: [{ key: "p", label: { vi: "p", en: "p" }, allowNegative: true, default: 5 }, { key: "q", label: { vi: "q", en: "q" }, allowNegative: true, default: 1 }],
    approach: [
      { vi: "Base case: None trả None; nếu node là p hoặc q thì trả chính node đó ngay.", en: "Base case: None returns None; if a node is p or q, return that node immediately." },
      { vi: "Dùng postorder nhận kết quả left và right. Nếu cả hai đều khác None, node hiện tại là điểm split và chính là LCA.", en: "Use postorder to receive left and right results. If both are non-null, the current node is the split point and therefore the LCA." },
      { vi: "Nếu chỉ một nhánh có kết quả, bubble kết quả đó lên cha; nếu cả hai None thì trả None.", en: "If only one branch has a result, bubble it up to the parent; if both are None, return None." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Duyệt mỗi nút 1 lần.", en: "Visit each node once." } },
    code: ["class Solution:", "    def lowestCommonAncestor(self, root, p, q):", "        if not root:", "            return None", "        if root == p or root == q:", "            return root", "        left = self.lowestCommonAncestor(root.left, p, q)", "        right = self.lowestCommonAncestor(root.right, p, q)", "        if left and right:", "            return root", "        return left or right"],
    builder: buildSteps236,
  },
  2096: {
    id: 2096, difficulty: "medium", slug: "step-by-step-directions-from-a-binary-tree-node-to-another",
    category: TREE_CAT,
    tags: [
      { key: "dfs", vi: "DFS", en: "DFS" },
      { key: "lowest-common-ancestor", vi: "Lowest Common Ancestor", en: "Lowest Common Ancestor" },
      { key: "string", vi: "Chuỗi", en: "String" },
    ],
    title: { vi: "Step-By-Step Directions From a Binary Tree Node to Another", en: "Step-By-Step Directions From a Binary Tree Node to Another" },
    titleVi: { vi: "Chỉ đường giữa hai node bằng U/L/R", en: "Directions between two nodes using U/L/R" },
    statement: {
      vi: "Cho root của cây nhị phân có các giá trị đôi một khác nhau, cùng startValue và destValue. Trả về chuỗi ngắn nhất gồm 'L' (sang con trái), 'R' (sang con phải) và 'U' (lên cha) để đi từ node start tới node dest.",
      en: "Given the root of a binary tree with unique values, plus startValue and destValue, return the shortest string of 'L' (go to the left child), 'R' (go to the right child), and 'U' (go to the parent) that walks from the start node to the dest node.",
    },
    defaultInput: "5,1,2,3,null,6,4",
    inputKind: "string",
    inputLabel: { vi: "Tree (level-order; giá trị duy nhất)", en: "Tree (level-order; unique values)" },
    extraParams: [
      { key: "startValue", label: { vi: "startValue", en: "startValue" }, default: 3, min: 1 },
      { key: "destValue", label: { vi: "destValue", en: "destValue" }, default: 6, min: 1 },
    ],
    approach: [
      { vi: "Trong cây chỉ có đúng một đường đi giữa hai node, và nó bắt buộc đi qua LCA: leo lên tới LCA rồi đi xuống. Nên chỉ cần biết đường từ root tới từng node.", en: "A tree has exactly one route between two nodes and it must pass through their LCA: climb up to it, then descend. So it is enough to know the route from the root to each node." },
      { vi: "path_to(node, target) trả về danh sách 'L'/'R' từ root xuống target, hoặc None nếu cây con không chứa target. Khi tìm thấy thì trả [] và các node cha gắn chữ cái của mình vào ĐẦU danh sách.", en: "path_to(node, target) returns the list of 'L'/'R' steps from the root down to target, or None when the subtree has no target. On a hit it returns [] and each ancestor prepends its own letter." },
      { vi: "Hai path từ root giống nhau đúng tới LCA rồi tách ra. Vì vậy độ dài tiền tố chung chính là độ sâu của LCA — không cần chạy thuật toán LCA riêng.", en: "The two root paths agree exactly as far as the LCA and then diverge. The length of the shared prefix is therefore the LCA's depth — no separate LCA pass is needed." },
      { vi: "Bỏ tiền tố chung: phần còn lại của start_path chỉ cần biết ĐỘ DÀI (mỗi bước thành một chữ 'U', vì leo lên thì không cần biết trái hay phải), còn phần còn lại của dest_path giữ nguyên chữ cái.", en: "Drop the shared prefix: only the LENGTH of the leftover start_path matters (each step becomes one 'U', since climbing up needs no left/right), while the leftover dest_path keeps its letters." },
      { vi: "Bẫy cài trong code: khi tìm thấy target, hàm trả [] — mà [] là falsy trong Python. Nếu viết `if left:` thì trường hợp target nằm ngay tại node con sẽ bị bỏ sót, nên phải dùng `if left is not None:`.", en: "The trap hiding in the code: a hit returns [], and [] is falsy in Python. Writing `if left:` would silently miss the case where the target is the child itself, so the check must be `if left is not None:`." },
    ],
    complexity: {
      time: "O(n)",
      space: "O(n)",
      note: {
        vi: "Mỗi lần path_to thăm mỗi node tối đa một lần → O(n); chạy hai lần vẫn là O(n). Bộ nhớ O(n) cho hai danh sách hướng đi cộng ngăn xếp đệ quy sâu tối đa O(h).",
        en: "Each path_to visits every node at most once → O(n); running it twice is still O(n). Space is O(n) for the two direction lists plus a recursion stack of depth O(h).",
      },
    },
    debugMode: "semantic",
    code: [
      "class Solution:",
      "    def getDirections(self, root, startValue: int, destValue: int) -> str:",
      "        def path_to(node, target):",
      "            if not node:",
      "                return None",
      "            if node.val == target:",
      "                return []",
      "            left = path_to(node.left, target)",
      "            if left is not None:",
      "                return [\"L\"] + left",
      "            right = path_to(node.right, target)",
      "            if right is not None:",
      "                return [\"R\"] + right",
      "            return None",
      "        start_path = path_to(root, startValue)",
      "        dest_path = path_to(root, destValue)",
      "        common = 0",
      "        while common < len(start_path) and common < len(dest_path) and start_path[common] == dest_path[common]:",
      "            common += 1",
      "        return \"U\" * (len(start_path) - common) + \"\".join(dest_path[common:])",
    ],
    builder: buildSteps2096,
  },
  1644: {
    id: 1644, difficulty: "medium", slug: "lowest-common-ancestor-of-a-binary-tree-ii",
    category: TREE_CAT,
    title: { vi: "LCA of a Binary Tree II", en: "Lowest Common Ancestor of a Binary Tree II" },
    titleVi: { vi: "LCA II (p/q có thể vắng)", en: "LCA II (p/q may be absent)" },
    statement: { vi: "Như bài 236 nhưng p hoặc q CÓ THỂ không tồn tại trong cây. Nếu thiếu một trong hai → trả null. Nhập level-order.", en: "Like 236 but p or q MAY not exist in the tree. If either is missing → return null. Enter as level-order." },
    defaultInput: "3,5,1,6,2,0,8",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [
      { key: "p", label: { vi: "p", en: "p" }, allowNegative: true, default: 5 },
      { key: "q", label: { vi: "q (thử 9 = vắng)", en: "q (try 9 = absent)" }, allowNegative: true, default: 1 },
      {
        key: "approach", label: { vi: "Cách giải", en: "Approach" }, type: "select", default: "1",
        options: [
          { value: "1", label: { vi: "Cách 1: đếm mid+l+r", en: "Approach 1: count mid+l+r" } },
          { value: "2", label: { vi: "Cách 2: post-order + findP/findQ", en: "Approach 2: post-order + findP/findQ" } },
        ],
      },
    ],
    approach: [
      { vi: "Cách 1: Phải duyệt HẾT cây để xác nhận cả p và q tồn tại. Đếm số phía khớp (con trái, con phải, chính nút). Nút đầu tiên có ≥2 phía khớp là ứng viên LCA; chỉ hợp lệ nếu cả p và q đều được tìm thấy.", en: "Approach 1: Must traverse the WHOLE tree to confirm both p and q exist. Count matched sides (left, right, self). First node with ≥2 matched sides is the LCA candidate; valid only if both p and q were found." },
      { vi: "Cách 2: Duyệt post-order (giống bài 236) nhưng dùng self.findP/self.findQ để tự xác nhận p, q có thực sự tồn tại trong cây hay không, thay vì đếm số lần khớp.", en: "Approach 2: Post-order traversal (like problem 236) but uses self.findP/self.findQ to confirm p, q actually exist in the tree, instead of counting matches." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Duyệt toàn bộ cây 1 lần.", en: "Full traversal once." } },
    codeLabel: { vi: "Cách 1: đếm mid+l+r", en: "Approach 1: count mid+l+r" },
    code2Label: { vi: "Cách 2: post-order + findP/findQ", en: "Approach 2: post-order + findP/findQ" },
    code: ["class Solution:", "    def lowestCommonAncestor(self, root, p, q):", "        self.ans = None", "        self.count = 0", "        def dfs(node):", "            if not node: return False", "            l = dfs(node.left)", "            r = dfs(node.right)", "            mid = node == p or node == q", "            if mid + l + r >= 2 and not self.ans:", "                self.ans = node", "            if mid: self.count += 1", "            return l or r or mid", "        dfs(root)", "        return self.ans if self.count == 2 else None"],
    code2: [
      "class Solution:",
      "    def lowestCommonAncestor(self, root, p, q):",
      "        self.findP = False",
      "        self.findQ = False",
      "        def post_order(node):",
      "            if not node:",
      "                return node",
      "            left = post_order(node.left)",
      "            right = post_order(node.right)",
      "            if node == p:",
      "                self.findP = True",
      "                return node",
      "            if node == q:",
      "                self.findQ = True",
      "                return node",
      "            if not left:",
      "                return right",
      "            elif not right:",
      "                return left",
      "            else:",
      "                return node",
      "        res = post_order(root)",
      "        if self.findP and self.findQ:",
      "            return res",
      "        else:",
      "            return None",
    ],
    builder: (input, params) => {
      const approach = Number(params && params.approach) || 1;
      return approach === 2 ? buildSteps1644v2(input, params) : buildSteps1644(input, params);
    },
  },
  1650: {
    id: 1650, difficulty: "medium", slug: "lowest-common-ancestor-of-a-binary-tree-iii",
    category: TREE_CAT,
    title: { vi: "LCA of a Binary Tree III", en: "Lowest Common Ancestor of a Binary Tree III" },
    titleVi: { vi: "LCA III (có con trỏ cha)", en: "LCA III (with parent pointers)" },
    statement: { vi: "Mỗi nút có con trỏ tới CHA. Cho 2 nút p, q, tìm LCA mà không cần root. Nhập level-order (mô phỏng parent qua cấu trúc).", en: "Each node has a pointer to its PARENT. Given two nodes p, q, find LCA without the root. Enter as level-order (parents simulated from structure)." },
    defaultInput: "3,5,1,6,2,0,8",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [{ key: "p", label: { vi: "p", en: "p" }, allowNegative: true, default: 6 }, { key: "q", label: { vi: "q", en: "q" }, allowNegative: true, default: 0 }],
    approach: [
      { vi: "Thu tập tổ tiên của p (đi lên qua parent). Đi lên từ q, nút đầu tiên có trong tập đó là LCA.", en: "Collect p's ancestors (walk up via parent). Walk up from q; the first node in that set is the LCA." },
      { vi: "Hoặc dùng 2 con trỏ kiểu giao 2 danh sách liên kết: a=a.parent or q, b=b.parent or p.", en: "Or use two pointers like linked-list intersection: a=a.parent or q, b=b.parent or p." },
    ],
    complexity: { time: "O(h)", space: "O(h)", note: { vi: "Đi lên 2 đường tới gốc.", en: "Two upward walks to the root." } },
    code: ["class Solution:", "    def lowestCommonAncestor(self, p, q):", "        ancestors = set()", "        node = p", "        while node:", "            ancestors.add(node)", "            node = node.parent", "        node = q", "        while node:", "            if node in ancestors:", "                return node", "            node = node.parent", "        return None"],
    builder: buildSteps1650,
  },
  1676: {
    id: 1676, difficulty: "medium", slug: "lowest-common-ancestor-of-a-binary-tree-iv",
    category: TREE_CAT,
    title: { vi: "LCA of a Binary Tree IV", en: "Lowest Common Ancestor of a Binary Tree IV" },
    titleVi: { vi: "LCA IV (mảng nút)", en: "LCA IV (array of nodes)" },
    statement: { vi: "Cho root và một MẢNG các nút, tìm LCA của tất cả chúng. Nhập level-order; nhập danh sách giá trị nút cần tìm LCA.", en: "Given root and an ARRAY of nodes, find their LCA. Enter as level-order; provide the list of node values." },
    defaultInput: "3,5,1,6,2,0,8",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [{ key: "nodes", label: { vi: "nodes (vd: 6,2,0)", en: "nodes (e.g. 6,2,0)" }, type: "string", default: "6,2,0" }],
    approach: [
      { vi: "Tổng quát hóa 236: đệ quy, nếu nút thuộc tập đích → trả nút; nếu 2 nhánh đều khác null → LCA.", en: "Generalize 236: recursion, if node is in target set → return it; if both branches non-null → LCA." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Duyệt mỗi nút 1 lần.", en: "Visit each node once." } },
    code: ["class Solution:", "    def lowestCommonAncestor(self, root, nodes):", "        targets = set(nodes)", "        def dfs(node):", "            if not node:", "                return None", "            if node in targets:", "                return node", "            left = dfs(node.left)", "            right = dfs(node.right)", "            if left and right:", "                return node", "            return left or right", "        return dfs(root)"],
    builder: buildSteps1676,
  },
  1123: {
    id: 1123, difficulty: "medium", slug: "lowest-common-ancestor-of-deepest-leaves",
    category: TREE_CAT,
    title: { vi: "LCA of Deepest Leaves", en: "Lowest Common Ancestor of Deepest Leaves" },
    titleVi: { vi: "LCA của các lá sâu nhất", en: "LCA of the deepest leaves" },
    statement: { vi: "Cho root, tìm tổ tiên chung thấp nhất của TẤT CẢ các lá sâu nhất. Nhập level-order.", en: "Given root, find the lowest common ancestor of ALL the deepest leaves. Enter as level-order." },
    defaultInput: "3,5,1,6,2,0,8,null,null,7,4",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "Mỗi dfs trả về (chiều cao cây con, LCA của các lá sâu nhất trong cây con đó). None có chiều cao 0; lá có chiều cao 1.", en: "Each dfs returns (subtree height, LCA of that subtree's deepest leaves). None has height 0; a leaf has height 1." },
      { vi: "Nếu hai phía cao bằng nhau, lá sâu nhất nằm ở cả hai phía nên node hiện tại là điểm gặp thấp nhất. Nếu lệch, chỉ giữ kết quả của phía cao hơn.", en: "If both sides have equal height, deepest leaves occur on both sides, so the current node is their lowest meeting point. Otherwise keep the taller side's result." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi node được xử lý đúng một lần bằng postorder; h là chiều cao cây.", en: "Each node is processed once in postorder; h is the tree height." } },
    code: ["class Solution:", "    def lcaDeepestLeaves(self, root):", "        def dfs(node):", "            if not node:", "                return (0, None)", "            ld, ln = dfs(node.left)", "            rd, rn = dfs(node.right)", "            if ld == rd:", "                return (ld + 1, node)", "            return (ld + 1, ln) if ld > rd else (rd + 1, rn)", "        return dfs(root)[1]"],
    builder: buildSteps1123,
  },
  366: {
    id: 366, difficulty: "medium", slug: "find-leaves-of-binary-tree",
    category: TREE_CAT,
    title: { vi: "Find Leaves of Binary Tree", en: "Find Leaves of Binary Tree" },
    titleVi: { vi: "Gỡ lá theo vòng", en: "Collect leaves round by round" },
    statement: { vi: "Lần lượt thu các lá rồi gỡ chúng, lặp lại cho tới khi cây rỗng. Trả về danh sách các vòng. Nhập level-order.", en: "Repeatedly collect leaves and remove them until the tree is empty. Return the list of rounds. Enter as level-order." },
    defaultInput: "1,2,3,4,5",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "Nhóm của mỗi nút = chiều cao từ dưới lên (lá = 0). height(node) = 1 + max(con).", en: "Each node's group = its height from the bottom (leaf = 0). height(node) = 1 + max(children)." },
    ],
    complexity: {
      time: "O(n)",
      space: "O(h)",
      note: {
        vi: "Cách 1: một lượt postorder, thăm mỗi nút đúng một lần → O(n) thời gian, O(h) bộ nhớ cho ngăn xếp đệ quy. Cách 2 làm đúng theo lời đề: mỗi vòng duyệt lại phần cây còn sống nên tổng số lần thăm là O(n·h) — cây càng cao càng tệ.",
        en: "Approach 1: one postorder pass visiting each node exactly once → O(n) time and O(h) space for the recursion stack. Approach 2 follows the statement literally: each round re-walks whatever is still alive, so the total visit count is O(n·h) — the taller the tree, the worse it gets.",
      },
    },
    codeLabel: { vi: "Cách 1 · Postorder, nhóm = chiều cao từ lá", en: "Approach 1 · Postorder, group = height above the leaves" },
    code: ["class Solution:", "    def findLeaves(self, root):", "        res = []", "        def dfs(node):", "            if not node:", "                return -1", "            h = 1 + max(dfs(node.left), dfs(node.right))", "            if h == len(res):", "                res.append([])", "            res[h].append(node.val)", "            return h", "        dfs(root)", "        return res"],
    code2Label: { vi: "Cách 2 · Gỡ lá từng vòng (đúng như đề)", en: "Approach 2 · Strip leaves round by round (the literal reading)" },
    code2: [
      "class Solution:",
      "    def findLeaves(self, root):",
      "        res = []",
      "        while root:",
      "            leaves = []",
      "            root = self.strip(root, leaves)",
      "            res.append(leaves)",
      "        return res",
      "",
      "    def strip(self, node, leaves):",
      "        if not node:",
      "            return None",
      "        if not node.left and not node.right:",
      "            leaves.append(node.val)      # a current leaf: record and cut",
      "            return None",
      "        node.left = self.strip(node.left, leaves)",
      "        node.right = self.strip(node.right, leaves)",
      "        return node",
    ],
    builder: buildSteps366,
    builder2: buildSteps366Strip,
  },
  863: {
    id: 863, difficulty: "medium", slug: "all-nodes-distance-k-in-binary-tree",
    category: TREE_CAT,
    title: { vi: "All Nodes Distance K in Binary Tree", en: "All Nodes Distance K in Binary Tree" },
    titleVi: { vi: "Các nút cách target K bước", en: "Nodes at distance K from target" },
    statement: { vi: "Cho root, một nút target và số k, trả về giá trị tất cả nút cách target đúng k cạnh. Nhập level-order.", en: "Given root, a target node, and k, return values of all nodes exactly k edges from target. Enter as level-order." },
    defaultInput: "3,5,1,6,2,0,8,null,null,7,4",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [
      {
        key: "approach", label: { vi: "Cách giải", en: "Approach" }, type: "select", default: "1",
        options: [
          { value: "1", label: { vi: "Cách 1: queue lưu (node, distance)", en: "Approach 1: queue stores (node, distance)" } },
          { value: "2", label: { vi: "Cách 2: BFS theo từng layer", en: "Approach 2: layer-by-layer BFS" } },
        ],
      },
      { key: "target", label: { vi: "target", en: "target" }, allowNegative: true, default: 5 },
      { key: "k", label: { vi: "k", en: "k" }, default: 2 },
    ],
    approach: [
      { vi: "Cách 1: queue lưu cả node và distance; node có distance == k được thêm vào result.", en: "Approach 1: store both node and distance in the queue; append nodes whose distance equals k." },
      { vi: "Cách 2: queue chỉ lưu node của các layer; khi distance == k, toàn bộ queue chính là đáp án.", en: "Approach 2: the queue stores layer nodes only; when distance == k, the entire queue is the answer." },
      { vi: "Cả hai cách đều xây map con→cha để có thể đi trái, phải hoặc ngược lên cha.", en: "Both approaches build a child→parent map so traversal can move left, right, or upward to the parent." },
    ],
    complexity: { time: "O(n)", space: "O(n)", note: { vi: "Map cha + BFS đều O(n).", en: "Parent map + BFS both O(n)." } },
    codeLabel: { vi: "Cách 1: queue lưu (node, distance)", en: "Approach 1: queue stores (node, distance)" },
    code2Label: { vi: "Cách 2: BFS theo từng layer", en: "Approach 2: layer-by-layer BFS" },
    code: [
      "from collections import deque",
      "",
      "class Solution:",
      "    def distanceK(self, root, target, k):",
      "        parent = {}",
      "        def build_parent(node, par):",
      "            if not node:",
      "                return",
      "            parent[node] = par",
      "            build_parent(node.left, node)",
      "            build_parent(node.right, node)",
      "        build_parent(root, None)",
      "",
      "        queue = deque([(target, 0)])",
      "        visited = {target}",
      "        result = []",
      "        while queue:",
      "            node, distance = queue.popleft()",
      "            if distance == k:",
      "                result.append(node.val)",
      "                continue",
      "            for neighbor in (node.left, node.right, parent[node]):",
      "                if neighbor and neighbor not in visited:",
      "                    visited.add(neighbor)",
      "                    queue.append((neighbor, distance + 1))",
      "        return result",
    ],
    code2: [
      "from collections import deque",
      "",
      "",
      "class Solution:",
      "    def distanceK(self, root, target, k):",
      "        parent = {}",
      "",
      "        # Bước 1: lưu parent của mỗi node",
      "        def build_parent(node, par):",
      "            if node is None:",
      "                return",
      "",
      "            parent[node] = par",
      "",
      "            build_parent(node.left, node)",
      "            build_parent(node.right, node)",
      "",
      "        build_parent(root, None)",
      "",
      "        # Bước 2: BFS bắt đầu từ target",
      "        queue = deque([target])",
      "        visited = {target}",
      "        distance = 0",
      "",
      "        while queue:",
      "            # Khi đã đi đúng k cạnh",
      "            if distance == k:",
      "                return [node.val for node in queue]",
      "",
      "            size = len(queue)",
      "",
      "            for _ in range(size):",
      "                node = queue.popleft()",
      "",
      "                # Có thể đi trái, phải hoặc lên cha",
      "                for neighbor in (node.left, node.right, parent[node]):",
      "                    if neighbor is not None and neighbor not in visited:",
      "                        visited.add(neighbor)",
      "                        queue.append(neighbor)",
      "",
      "            distance += 1",
      "",
      "        return []",
    ],
    builder: (input, params) => {
      const approach = Number(params && params.approach) || 1;
      return approach === 2 ? buildSteps863v2(input, params) : buildSteps863(input, params);
    },
  },
  250: {
    id: 250, difficulty: "medium", slug: "count-univalue-subtrees",
    category: TREE_CAT,
    tags: [
      { key: "dfs", vi: "Postorder DFS", en: "Postorder DFS" },
      { key: "tree-dp", vi: "DP trên cây", en: "Tree DP" },
    ],
    title: { vi: "Count Univalue Subtrees", en: "Count Univalue Subtrees" },
    titleVi: { vi: "Đếm subtree đồng nhất", en: "Count subtrees with one value" },
    statement: { vi: "Đếm số subtree mà mọi node đều có cùng một giá trị. Mỗi node là gốc của một subtree cần kiểm tra.", en: "Count the subtrees whose nodes all share one value. Every node roots exactly one subtree to classify." },
    defaultInput: "5,1,5,5,5,null,5",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "Duyệt postorder để hai subtree con trả kết quả trước node cha.", en: "Use postorder so both child subtrees return before their parent is classified." },
      { vi: "Subtree tại node là univalue khi hai subtree con đều univalue và giá trị của mỗi con hiện hữu bằng node.val.", en: "A node's subtree is univalue when both child subtrees are univalue and each existing child value equals node.val." },
      { vi: "Mỗi khi điều kiện đúng, tăng count một lần rồi trả True về cha.", en: "Whenever the condition holds, increment count once and return True to the parent." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi node được kết luận đúng một lần; stack đệ quy cao h.", en: "Each node is classified once; the recursion stack has height h." } },
    code: [
      "class Solution:",
      "    def countUnivalSubtrees(self, root):",
      "        count = 0",
      "",
      "        def dfs(node):",
      "            nonlocal count",
      "            if not node:",
      "                return True",
      "            left_is_uni = dfs(node.left)",
      "            right_is_uni = dfs(node.right)",
      "            left_matches = not node.left or node.left.val == node.val",
      "            right_matches = not node.right or node.right.val == node.val",
      "            is_uni = left_is_uni and right_is_uni and left_matches and right_matches",
      "            if is_uni:",
      "                count += 1",
      "            return is_uni",
      "        dfs(root)",
      "        return count",
    ],
    builder: buildSteps250,
    debugMode: "semantic",
  },
  298: {
    id: 298, difficulty: "medium", slug: "binary-tree-longest-consecutive-sequence",
    premium: true,
    category: TREE_CAT,
    tags: [
      { key: "dfs", vi: "DFS", en: "DFS" },
      { key: "tree-dp", vi: "State trên đường đi", en: "Path State" },
    ],
    title: { vi: "Binary Tree Longest Consecutive Sequence", en: "Binary Tree Longest Consecutive Sequence" },
    titleVi: { vi: "Chuỗi tăng liên tiếp dài nhất trong cây", en: "Longest consecutive sequence in a binary tree" },
    statement: { vi: "Tìm đường đi cha → con dài nhất mà mỗi node con có giá trị đúng bằng node cha + 1. Đường đi chỉ được đi xuống.", en: "Find the longest parent-to-child path where every child value is exactly its parent value plus one. The path may only move downward." },
    defaultInput: "1,2,9,3,8,10,11,4",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    debugMode: "semantic",
    approach: [
      { vi: "DFS mang theo parent_val và length của chuỗi kết thúc tại node cha.", en: "DFS carries parent_val and the chain length ending at the parent." },
      { vi: "Nếu node.val == parent_val + 1 thì tăng length; nếu không, reset length = 1 tại node hiện tại.", en: "If node.val == parent_val + 1, increment length; otherwise reset length to 1 at the current node." },
      { vi: "Sau mỗi node, cập nhật longest rồi truyền state hiện tại độc lập xuống cả hai con.", en: "At every node, update longest, then pass the current state independently to both children." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi node được thăm một lần; stack DFS cao h.", en: "Each node is visited once; the DFS stack has height h." } },
    code: [
      "class Solution:",
      "    def longestConsecutive(self, root):",
      "        self.longest = 0",
      "",
      "        def dfs(node, parent_val, length):",
      "            if not node:",
      "                return",
      "            if node.val == parent_val + 1:",
      "                length += 1",
      "            else:",
      "                length = 1",
      "            self.longest = max(self.longest, length)",
      "            dfs(node.left, node.val, length)",
      "            dfs(node.right, node.val, length)",
      "",
      "        dfs(root, float('-inf'), 0)",
      "        return self.longest",
    ],
    builder: buildSteps298,
  },
  156: {
    id: 156, difficulty: "medium", slug: "binary-tree-upside-down",
    category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS + Đệ quy", en: "DFS + Recursion" }],
    title: { vi: "Binary Tree Upside Down", en: "Binary Tree Upside Down" },
    titleVi: { vi: "Lật ngược cây", en: "Turn the tree upside down" },
    statement: { vi: "Lật cây theo nhánh trái: node trái nhất thành gốc mới; tại mỗi tầng, con phải cũ thành con trái mới và cha cũ thành con phải mới. Nhập cây theo level-order.", en: "Turn the tree upside down along its left spine: the leftmost node becomes the new root; at each level, the old right child becomes the new left child and the old parent becomes the new right child. Enter the tree in level order." },
    defaultInput: "1,2,3,4,5",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "Đi hết nhánh trái trước; node trái nhất là base case và trở thành gốc mới.", en: "Descend the entire left spine first; the leftmost node is the base case and becomes the new root." },
      { vi: "Khi quay lui tại node: left.left = right và left.right = node.", en: "While unwinding at a node: set left.left = right and left.right = node." },
      { vi: "Xóa node.left và node.right để bỏ các cạnh cũ, tránh tạo chu trình.", en: "Clear node.left and node.right to remove the old edges and avoid a cycle." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Đi theo 1 nhánh trái.", en: "Follow one left spine." } },
    code: ["class Solution:", "    def upsideDownBinaryTree(self, root):", "        if not root or not root.left:", "            return root", "        new_root = self.upsideDownBinaryTree(root.left)", "        root.left.left = root.right", "        root.left.right = root", "        root.left = None", "        root.right = None", "        return new_root"],
    builder: buildSteps156,
    debugMode: "semantic",
  },
  337: {
    id: 337, difficulty: "medium", slug: "house-robber-iii",
    category: TREE_CAT,
    title: { vi: "House Robber III", en: "House Robber III" },
    titleVi: { vi: "Trộm nhà III (trên cây)", en: "Rob houses arranged in a tree" },
    statement: { vi: "Nhà xếp thành cây. Không được trộm 2 nhà nối trực tiếp (cha-con). Tìm số tiền tối đa. Nhập level-order.", en: "Houses form a tree. Cannot rob two directly-linked houses (parent-child). Find the maximum money. Enter as level-order." },
    defaultInput: "3,2,3,null,3,null,1",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "DP trên cây: mỗi nút trả [rob, skip]. rob = val + skip(trái) + skip(phải). skip = max(trái) + max(phải).", en: "Tree DP: each node returns [rob, skip]. rob = val + skip(left) + skip(right). skip = max(left) + max(right)." },
    ],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "1 lần duyệt postorder.", en: "One postorder pass." } },
    code: ["class Solution:", "    def rob(self, root):", "        def dfs(node):", "            if not node:", "                return (0, 0)", "            l = dfs(node.left)", "            r = dfs(node.right)", "            rob = node.val + l[1] + r[1]", "            skip = max(l) + max(r)", "            return (rob, skip)", "        return max(dfs(root))"],
    builder: buildSteps337,
  },
  333: {
    id: 333,
    difficulty: "medium",
    slug: "largest-bst-subtree",
    category: TREE_CAT,
    tags: [
      { key: "tree", vi: "Cây", en: "Tree" },
      { key: "dfs", vi: "DFS hậu thứ tự", en: "Postorder DFS" },
      { key: "bst", vi: "Cây tìm kiếm nhị phân", en: "Binary Search Tree" },
      { key: "tree-dp", vi: "State trên cây", en: "Tree State" },
    ],
    title: { vi: "Largest BST Subtree", en: "Largest BST Subtree" },
    titleVi: { vi: "Subtree BST lớn nhất", en: "Largest BST subtree" },
    statement: {
      vi: "Tìm số node lớn nhất của một subtree đồng thời là cây tìm kiếm nhị phân nghiêm ngặt.",
      en: "Return the size of the largest subtree that is also a strict binary search tree.",
    },
    defaultInput: "10,5,15,1,8,null,7",
    inputKind: "string",
    inputLabel: { vi: "Cây level-order (null cho node rỗng)", en: "Level-order tree (null for an empty node)" },
    extraParams: [],
    debugMode: "semantic",
    approach: [
      { vi: "DFS hậu thứ tự để nhận state (is_bst, min, max, size) từ hai cây con.", en: "Use postorder DFS to receive (is_bst, min, max, size) from both child subtrees." },
      { vi: "Subtree hiện tại là BST khi hai con đều là BST và left.max < node.val < right.min.", en: "The current subtree is a BST when both children are BSTs and left.max < node.val < right.min." },
      { vi: "Nếu hợp lệ, size = left.size + 1 + right.size; cập nhật best rồi trả state lên cha.", en: "When valid, size = left.size + 1 + right.size; update best and return the state to the parent." },
    ],
    complexity: {
      time: "O(n)",
      space: "O(h)",
      note: { vi: "Mỗi node được xử lý một lần; h là chiều cao stack đệ quy.", en: "Each node is processed once; h is the recursive stack height." },
    },
    code: [
      "class Solution:",
      "    def largestBSTSubtree(self, root):",
      "        best = 0",
      "",
      "        def dfs(node):",
      "            nonlocal best",
      "            if not node:",
      "                return (True, float('inf'), float('-inf'), 0)",
      "",
      "            left_bst, left_min, left_max, left_size = dfs(node.left)",
      "            right_bst, right_min, right_max, right_size = dfs(node.right)",
      "            if left_bst and right_bst and left_max < node.val < right_min:",
      "                size = left_size + 1 + right_size",
      "                best = max(best, size)",
      "                return (True, min(left_min, node.val), max(right_max, node.val), size)",
      "",
      "            return (False, 0, 0, 0)",
      "",
      "        dfs(root)",
      "        return best",
    ],
    builder: buildSteps333,
  },
  116: {
    id: 116, difficulty: "medium", slug: "populating-next-right-pointers-in-each-node",
    category: TREE_CAT,
    tags: [{ key: "bfs", vi: "BFS / Theo tầng", en: "BFS / Level Order" }],
    title: { vi: "Populating Next Right Pointers in Each Node", en: "Populating Next Right Pointers in Each Node" },
    titleVi: { vi: "Nối con trỏ next mỗi tầng", en: "Populate next right pointers" },
    statement: { vi: "Cho cây nhị phân HOÀN HẢO, nối mỗi nút tới nút bên phải cùng tầng (next); nút phải nhất → null. Nhập level-order.", en: "Given a PERFECT binary tree, connect each node to its right neighbor on the same level (next); rightmost → null. Enter as level-order." },
    defaultInput: "1,2,3,4,5,6,7",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "BFS theo tầng, nối lần lượt các nút. Hoặc O(1) bộ nhớ: dùng next của tầng trên để đi ngang tầng dưới.", en: "BFS by level, link nodes in order. Or O(1) memory: use the parent level's next to traverse the next level." },
    ],
    complexity: { time: "O(n)", space: "O(n)", note: { vi: "BFS O(n) (O(1) nếu dùng next có sẵn).", en: "BFS O(n) (O(1) if reusing next pointers)." } },
    code: ["class Solution:", "    def connect(self, root):", "        if not root: return root", "        leftmost = root", "        while leftmost.left:", "            node = leftmost", "            while node:", "                node.left.next = node.right", "                if node.next:", "                    node.right.next = node.next.left", "                node = node.next", "            leftmost = leftmost.left", "        return root"],
    builder: buildSteps116,
  },
  103: {
    id: 103, difficulty: "medium", slug: "binary-tree-zigzag-level-order-traversal",
    category: TREE_CAT,
    tags: [{ key: "bfs", vi: "BFS / Theo tầng", en: "BFS / Level Order" }],
    title: { vi: "Binary Tree Zigzag Level Order Traversal", en: "Binary Tree Zigzag Level Order Traversal" },
    titleVi: { vi: "Duyệt tầng kiểu zigzag", en: "Zigzag level order" },
    statement: { vi: "Cho root, duyệt theo tầng nhưng đảo chiều xen kẽ (trái→phải, rồi phải→trái...). Nhập level-order.", en: "Given root, traverse by level but alternate direction (left→right, then right→left...). Enter as level-order." },
    defaultInput: "1,2,3,4,5,6,7",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [
      {
        key: "approach", label: { vi: "Cách giải", en: "Approach" }, type: "select", default: "1",
        options: [
          { value: "1", label: { vi: "Cách 1: queue + cờ ltr", en: "Approach 1: queue + ltr flag" } },
          { value: "2", label: { vi: "Cách 2: deque + level%2 (chi tiết)", en: "Approach 2: deque + level%2 (detailed)" } },
        ],
      },
    ],
    approach: [
      { vi: "Cách 1: BFS theo tầng, đảo ngược tầng nếu cờ ltr là False.", en: "Approach 1: BFS by level, reverse the level if the ltr flag is False." },
      { vi: "Cách 2: deque + popleft, xác định chiều bằng level % 2, debug từng dòng chi tiết bao gồm mỗi lần append/pop.", en: "Approach 2: deque + popleft, direction decided by level % 2, fully detailed line-by-line debug including every append/pop." },
    ],
    complexity: { time: "O(n)", space: "O(n)", note: { vi: "Queue chứa tối đa 1 tầng.", en: "Queue holds at most one level." } },
    codeLabel: { vi: "Cách 1: queue + cờ ltr", en: "Approach 1: queue + ltr flag" },
    code2Label: { vi: "Cách 2: deque + level%2", en: "Approach 2: deque + level%2" },
    code: ["class Solution:", "    def zigzagLevelOrder(self, root):", "        if not root: return []", "        res, queue, ltr = [], [root], True", "        while queue:", "            vals = [n.val for n in queue]", "            res.append(vals if ltr else vals[::-1])", "            ltr = not ltr", "            nxt = []", "            for n in queue:", "                if n.left: nxt.append(n.left)", "                if n.right: nxt.append(n.right)", "            queue = nxt", "        return res"],
    code2: [
      "class Solution:",
      "    def zigzagLevelOrder(self, root):",
      "        if not root:",
      "            return []",
      "        queue = collections.deque()",
      "        queue.append(root)",
      "        level = 0",
      "        result = []",
      "        while queue:",
      "            size = len(queue)",
      "            lst = []",
      "            for _ in range(size):",
      "                node = queue.popleft()",
      "                lst.append(node.val)",
      "                if node.left:",
      "                    queue.append(node.left)",
      "                if node.right:",
      "                    queue.append(node.right)",
      "            if level % 2 == 0:",
      "                result.append(lst)",
      "            else:",
      "                result.append(lst[::-1])",
      "            level += 1",
      "        return result",
    ],
    builder: (input, params) => {
      const approach = Number(params && params.approach) || 1;
      return approach === 2 ? buildSteps103v2(input) : buildSteps103(input);
    },
  },
  314: {
    id: 314, difficulty: "medium", slug: "binary-tree-vertical-order-traversal",
    category: TREE_CAT,
    title: { vi: "Binary Tree Vertical Order Traversal", en: "Binary Tree Vertical Order Traversal" },
    titleVi: { vi: "Duyệt theo cột dọc", en: "Vertical order traversal" },
    statement: { vi: "Cho root, trả về duyệt theo CỘT từ trái sang phải; trong cùng cột, theo thứ tự trên→dưới (cùng hàng thì trái→phải). Nhập level-order.", en: "Given root, return the VERTICAL order (columns left to right); within a column, top→bottom (same row → left→right). Enter as level-order." },
    defaultInput: "3,9,20,4,5,15,7",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    tags: [
      { key: "bfs", vi: "BFS / Theo tầng", en: "BFS / Level Order" },
      { key: "column-map", vi: "Hash map theo cột", en: "Column Hash Map" },
    ],
    debugMode: "semantic",
    approach: [
      { vi: "Đặt root ở cột 0; con trái ở col - 1 và con phải ở col + 1.", en: "Place the root in column 0; a left child uses col - 1 and a right child uses col + 1." },
      { vi: "Duyệt BFS để giữ thứ tự trên → dưới; các node cùng hàng được lấy từ trái → phải.", en: "Use BFS to preserve top-to-bottom order; nodes on the same row are removed left to right." },
      { vi: "Gom giá trị vào columns[col], đồng thời giữ min_col và max_col để đọc kết quả từ trái sang phải.", en: "Append values to columns[col] while tracking min_col and max_col, then read the result left to right." },
    ],
    complexity: { time: "O(n)", space: "O(n)", note: { vi: "Mỗi node vào/ra queue đúng một lần; map và queue cùng dùng tối đa O(n).", en: "Each node enters and leaves the queue once; the map and queue together use O(n) space." } },
    code: [
      "class Solution:",
      "    def verticalOrder(self, root):",
      "        if not root:",
      "            return []",
      "        from collections import defaultdict, deque",
      "        cols = defaultdict(list)",
      "        queue = deque([(root, 0)])",
      "        min_col = max_col = 0",
      "        while queue:",
      "            node, col = queue.popleft()",
      "            cols[col].append(node.val)",
      "            min_col = min(min_col, col)",
      "            max_col = max(max_col, col)",
      "            if node.left:",
      "                queue.append((node.left, col - 1))",
      "            if node.right:",
      "                queue.append((node.right, col + 1))",
      "        return [cols[col] for col in range(min_col, max_col + 1)]",
    ],
    builder: buildSteps314,
  },
  987: {
    id: 987, difficulty: "hard", slug: "vertical-order-traversal-of-a-binary-tree",
    category: TREE_CAT,
    title: { vi: "Vertical Order Traversal of a Binary Tree", en: "Vertical Order Traversal of a Binary Tree" },
    titleVi: { vi: "Duyệt theo cột dọc (tie-break bằng giá trị)", en: "Vertical order traversal (value tie-break)" },
    statement: {
      vi: "Cho root, trả về duyệt theo CỘT (trái→phải). Trong cùng cột: theo HÀNG (trên→dưới); nếu CÙNG hàng thì theo GIÁ TRỊ tăng dần. Đây là điểm khác bài 314. Nhập level-order.",
      en: "Given root, return the VERTICAL order (columns left→right). Within a column: by ROW (top→bottom); if SAME row, by VALUE ascending. This is the difference from 314. Enter as level-order.",
    },
    defaultInput: "3,9,20,null,null,15,7",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "DFS gán (hàng, cột): gốc (0,0), trái (row+1, col-1), phải (row+1, col+1).", en: "DFS assign (row, col): root (0,0), left (row+1, col-1), right (row+1, col+1)." },
      { vi: "Gom các nút theo cột.", en: "Group nodes by column." },
      { vi: "Sắp mỗi cột theo (hàng, GIÁ TRỊ) — khác 314 ở việc tie-break bằng giá trị.", en: "Sort each column by (row, VALUE) — differs from 314 by breaking ties with value." },
      { vi: "Ghép các cột từ trái sang phải.", en: "Concatenate columns left to right." },
    ],
    complexity: { time: "O(n log n)", space: "O(n)", note: { vi: "Sắp xếp trong từng cột tốn n log n.", en: "Sorting within columns costs n log n." } },
    code: [
      "class Solution:",
      "    def verticalTraversal(self, root):",
      "        cols = defaultdict(list)",
      "        def dfs(node, row, col):",
      "            if not node: return",
      "            cols[col].append((row, node.val))",
      "            dfs(node.left, row+1, col-1)",
      "            dfs(node.right, row+1, col+1)",
      "        dfs(root, 0, 0)",
      "        return [[v for _, v in sorted(cols[c])] for c in sorted(cols)]",
    ],
    builder: buildSteps987,
  },
  297: {
    id: 297, difficulty: "hard", slug: "serialize-and-deserialize-binary-tree",
    category: TREE_CAT,
    title: { vi: "Serialize and Deserialize Binary Tree", en: "Serialize and Deserialize Binary Tree" },
    titleVi: { vi: "Mã hóa & giải mã cây", en: "Serialize / deserialize a tree" },
    statement: { vi: "Thiết kế thuật toán mã hóa cây thành chuỗi và giải mã chuỗi về lại cây. Dùng preorder + ký hiệu null. Nhập level-order.", en: "Design an algorithm to encode a tree to a string and decode it back. Use preorder + null markers. Enter as level-order." },
    defaultInput: "1,2,3,null,null,4,5",
    inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" },
    extraParams: [],
    approach: [
      { vi: "SERIALIZE: preorder, ghi giá trị, ghi '#' cho null → chuỗi duy nhất.", en: "SERIALIZE: preorder, write value, write '#' for null → a unique string." },
      { vi: "DESERIALIZE: đọc token theo thứ tự; '#' → null, số → tạo nút rồi dựng con trái, con phải.", en: "DESERIALIZE: read tokens in order; '#' → null, number → create node then build left, right." },
    ],
    complexity: { time: "O(n)", space: "O(n)", note: { vi: "Mỗi nút ghi/đọc 1 lần.", en: "Each node written/read once." } },
    code: ["class Codec:", "    def serialize(self, root):", "        res = []", "        def dfs(node):", "            if not node:", "                res.append('#'); return", "            res.append(str(node.val))", "            dfs(node.left); dfs(node.right)", "        dfs(root)", "        return ','.join(res)", "    def deserialize(self, data):", "        vals = iter(data.split(','))", "        def build():", "            v = next(vals)", "            if v == '#': return None", "            node = TreeNode(int(v))", "            node.left = build(); node.right = build()", "            return node", "        return build()"],
    builder: buildSteps297,
  },
  2791: {
    id: 2791,
    difficulty: "hard",
    slug: "count-paths-that-can-form-a-palindrome-in-a-tree",
    category: TREE_CAT,
    tags: [{ key: "bitmask", vi: "Bitmask", en: "Bitmask" }, { key: "hashmap", vi: "Hash Map", en: "Hash Map" }],
    title: { vi: "Count Paths That Can Form a Palindrome in a Tree", en: "Count Paths That Can Form a Palindrome in a Tree" },
    titleVi: { vi: "Đếm đường đi có thể tạo palindrome trong cây", en: "Count tree paths that can form a palindrome" },
    statement: {
      vi: "Cho cây gốc 0 bằng mảng parent và chuỗi s, trong đó s[i] là ký tự trên cạnh parent[i] → i. Đếm số cặp node (u, v), u < v, sao cho các ký tự trên đường u ↔ v có thể hoán vị thành palindrome. Nhập dạng parent|s.",
      en: "Given a rooted tree at 0 as parent and string s, where s[i] labels edge parent[i] → i. Count pairs (u, v), u < v, whose path letters can be rearranged into a palindrome. Input as parent|s.",
    },
    defaultInput: "-1,0,0,1,1,2|acaabc",
    inputKind: "string",
    inputLabel: { vi: "parent|s", en: "parent|s" },
    extraParams: [],
    approach: [
      {
        vi: "Gán mask 26-bit cho mỗi node: bit bật nghĩa là chữ đó xuất hiện lẻ lần trên đường root → node.",
        en: "Assign each node a 26-bit mask: an enabled bit means that letter appears an odd number of times on root → node.",
      },
      {
        vi: "Đường u ↔ v có parity mask = mask[u] XOR mask[v]. Có thể thành palindrome khi XOR này có 0 hoặc 1 bit bật.",
        en: "Path u ↔ v has parity mask = mask[u] XOR mask[v]. It can form a palindrome when this XOR has 0 or 1 enabled bit.",
      },
      {
        vi: "Duyệt các mask, dùng Counter đếm các mask đã gặp: cộng seen[mask] và seen[mask XOR (1<<bit)] cho 26 bit.",
        en: "Scan masks with a Counter of earlier masks: add seen[mask] and seen[mask XOR (1<<bit)] for all 26 bits.",
      },
    ],
    complexity: { time: "O(26n)", space: "O(n)", note: { vi: "Mỗi node kiểm tra 27 mask.", en: "Each node checks 27 masks." } },
    code: [
      "from collections import Counter",
      "",
      "class Solution:",
      "    def countPalindromePaths(self, parent, s):",
      "        children = [[] for _ in parent]",
      "        for node in range(1, len(parent)):",
      "            children[parent[node]].append(node)",
      "",
      "        masks = [0] * len(parent)",
      "        stack = [0]",
      "        while stack:",
      "            node = stack.pop()",
      "            for child in children[node]:",
      "                bit = 1 << (ord(s[child]) - ord('a'))",
      "                masks[child] = masks[node] ^ bit",
      "                stack.append(child)",
      "",
      "        ans = 0",
      "        seen = Counter()",
      "        for mask in masks:",
      "            ans += seen[mask]",
      "            for bit in range(26):",
      "                ans += seen[mask ^ (1 << bit)]",
      "            seen[mask] += 1",
      "        return ans",
    ],
    liveArgs: (input) => {
      const { parent, s } = parsePalindromePathInput(input);
      return [parent, s];
    },
    builder: buildSteps2791,
  },
};

// ─── 968: Binary Tree Cameras ───
// Faithful LINE-BY-LINE trace of the greedy post-order DFS shown in the UI.
// States follow problem.code: 0 = needs a camera, 1 = has a camera, 2 = covered.
function buildSteps968(input) {
  const root = parseTree(input);
  const nodes = [];
  const collect = (node, parentId = null, depth = 0) => {
    if (!node) return;
    nodes.push({ id: node.id, val: node.val, parentId, depth,
      leftId: node.left ? node.left.id : null, rightId: node.right ? node.right.id : null });
    collect(node.left, node.id, depth + 1);
    collect(node.right, node.id, depth + 1);
  };
  collect(root);
  if (!nodes.length) throw new Error("Enter a tree with at least one node.");
  if (nodes.length > 15) throw new Error("Use a tree with at most 15 nodes for this visualization.");

  const steps = [];
  let cameras = 0;
  const camSet = new Set();
  const stateMap = new Map(); // id -> 0 | 1 | 2

  function coveredList() {
    const covered = new Set();
    for (const id of camSet) {
      covered.add(id);
      const me = nodes.find((nd) => nd.id === id);
      if (me.parentId != null) covered.add(me.parentId);
      if (me.leftId != null) covered.add(me.leftId);
      if (me.rightId != null) covered.add(me.rightId);
    }
    return [...covered];
  }

  function snapshot(line, phase, currentNode, retState, extraVars, title, note, final = false) {
    steps.push({
      title,
      note,
      final,
      arr: [],
      sub: [],
      highlight: [],
      mark: [],
      codeLines: [line],
      vars: [
        ...(currentNode ? [{ name: "node", value: currentNode.val }] : []),
        ...(extraVars || []),
        ...(retState !== null ? [{ name: "return", value: retState }] : []),
        { name: "cameras", value: cameras },
        ...(final ? [{ name: "result", value: cameras }] : []),
      ],
      camera968View: {
        nodes: nodes.map(({ id, val, parentId, leftId, rightId }) => ({ id, val, parentId, leftId, rightId })),
        cameraIds: [...camSet],
        coveredIds: coveredList(),
        states: Object.fromEntries(stateMap),
        currentId: currentNode ? currentNode.id : null,
        phase,
        answer: cameras,
      },
    });
  }

  snapshot(3, "init", null, null, null, {
    vi: "cameras = 0",
    en: "cameras = 0",
  }, {
    vi: "Chiến lược tham lam: xử lý TỪ DƯỚI LÊN (hậu tự). Trạng thái mỗi node: 0=cần camera, 1=có camera, 2=được cover.",
    en: "Greedy strategy: process BOTTOM-UP (post-order). Each node returns 0=needs camera, 1=has camera, 2=covered.",
  });

  function dfs(node) {
    if (!node) {
      snapshot(6, "base", null, 2, null, {
        vi: "node rỗng → return 2",
        en: "null node → return 2",
      }, {
        vi: "Node null coi như ĐÃ được cover nên không bao giờ ép cha đặt camera.",
        en: "A null child counts as COVERED so it never forces the parent to host a camera.",
      });
      return 2;
    }

    snapshot(4, "call", node, null, null, {
      vi: `dfs(${node.val})`,
      en: `dfs(${node.val})`,
    }, {
      vi: "Giải quyết hai cây con TRƯỚC rồi mới quyết định tại node này.",
      en: "Resolve both subtrees FIRST, only then decide at this node.",
    });

    const leftState = dfs(node.left);
    const rightState = dfs(node.right);
    snapshot(7, "states", node, null, [
      { name: "left", value: leftState },
      { name: "right", value: rightState },
    ], {
      vi: `left=${leftState}, right=${rightState}`,
      en: `left=${leftState}, right=${rightState}`,
    }, {
      vi: "Trạng thái nghĩa: 0 cần camera · 1 có camera · 2 được cover. Dựa vào đó chọn một trong ba nhánh bên dưới.",
      en: "Meaning: 0 needs a camera · 1 has one · 2 covered. These decide which branch runs next.",
    });

    if (leftState === 0 || rightState === 0) {
      cameras += 1;
      camSet.add(node.id);
      stateMap.set(node.id, 1);
      snapshot(9, "place", node, 1, null, {
        vi: `${leftState === 0 ? "left" : "right"}=0 → đặt camera tại ${node.val}, return 1`,
        en: `${leftState === 0 ? "left" : "right"}=0 → place camera at ${node.val}, return 1`,
      }, {
        vi: "Có con CHƯA được ai cover nên buộc phải đặt camera ngay đây (tối ưu nhất vì camera ở cha không thể cứu con sâu hơn).",
        en: "One child is UNCOVERED by anybody, so a camera must go here (a grandparent camera could never reach it).",
      });
      return 1;
    }
    if (leftState === 1 || rightState === 1) {
      stateMap.set(node.id, 2);
      snapshot(12, "covered", node, 2, null, {
        vi: `Con có camera → ${node.val} được cover, return 2`,
        en: `A child owns a camera → ${node.val} is covered, return 2`,
      }, {
        vi: "Tiết kiệm nhất: dùng lại camera của con, KHÔNG đặt thêm.",
        en: "Cheapest option: reuse the child's camera, place nothing.",
      });
      return 2;
    }
    stateMap.set(node.id, 0);
    snapshot(13, "needs", node, 0, null, {
      vi: `Hai con đều được cover → ${node.val} return 0`,
      en: `Both children covered → ${node.val} returns 0`,
    }, {
      vi: "Chưa ai phủ node này: đẩy quyết định lên CHO CHA xử lý (tham lam để camera càng cao càng ít).",
      en: "Nobody covers this node yet: defer the choice to ITS PARENT (greedy keeps cameras higher and fewer).",
    });
    return 0;
  }

  const rootState = dfs(root);
  snapshot(14, "root-check", root, rootState, null, {
    vi: `dfs(root) = ${rootState}`,
    en: `dfs(root) = ${rootState}`,
  }, {
    vi: rootState === 0
      ? "Gốc trả về 0 tức chưa được ai phủ."
      : "Gốc đã được phủ hoặc tự có camera nên kết thúc.",
    en: rootState === 0
      ? "The root returned 0, meaning nobody covers it yet."
      : "The root is already covered or hosts a camera, so we are done.",
  });

  if (rootState === 0) {
    cameras += 1;
    camSet.add(root.id);
    stateMap.set(root.id, 1);
    snapshot(15, "place-root", root, null, null, {
      vi: `Gốc cần camera → đặt tại ${root.val}`,
      en: `Root needs one → place a camera at ${root.val}`,
    }, {
      vi: "Trường hợp duy nhất camera bị đếm sau vòng DFS.",
      en: "The only case where a camera is added after the DFS finishes.",
    });
  }

  snapshot(16, "done", null, null, null, {
    vi: `Kết quả: ${cameras} camera`,
    en: `Result: ${cameras} camera${cameras === 1 ? "" : "s"}`,
  }, {
    vi: `Toàn bộ ${nodes.length} node đều được quan sát bởi chính nó, cha hoặc con — tối thiểu ${cameras} camera.`,
    en: `All ${nodes.length} nodes are watched by themselves, a parent, or a child — ${cameras} is minimal.`,
  }, true);

  return { steps, answer: cameras };
}

Object.assign(module.exports, {
  968: {
    id: 968, difficulty: "hard", slug: "binary-tree-cameras", category: TREE_CAT,
    title: { vi: "Binary Tree Cameras", en: "Binary Tree Cameras" },
    titleVi: { vi: "Camera cho cây nhị phân", en: "Binary Tree Cameras" },
    statement: { vi: "Đặt số camera ít nhất để mọi node được camera ở chính nó, node cha hoặc node con quan sát.", en: "Place the fewest cameras so every node is monitored by itself, its parent, or a child." },
    defaultInput: "0,0,null,0,0", inputKind: "string", inputLabel: { vi: "cây level-order (null cho node rỗng)", en: "level-order tree (null for an empty node)" },
    approach: [{ vi: "DFS hậu tự trả về ba trạng thái: cần camera, có camera, hoặc đã được cover. Node chỉ đặt camera khi một con cần nó.", en: "Postorder DFS returns needs-camera, has-camera, or covered. A node gets a camera only when a child needs one." }],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "h là chiều cao cây do stack đệ quy.", en: "h is the tree height used by recursion." } },
    code: ["class Solution:", "    def minCameraCover(self, root):", "        cameras = 0", "        def dfs(node):", "            nonlocal cameras", "            if not node: return 2  # covered", "            left, right = dfs(node.left), dfs(node.right)", "            if left == 0 or right == 0:", "                cameras += 1", "                return 1  # camera here", "            if left == 1 or right == 1:", "                return 2  # covered by child", "            return 0  # parent must cover me", "        if dfs(root) == 0:", "            cameras += 1", "        return cameras"],
    builder: buildSteps968,
  },
});

function parseAverageSubtreeInput(input, { maxValue = 1000, maxNodes = 31 } = {}) {
  const raw = Array.isArray(input)
    ? input
    : String(input ?? "").trim().replace(/^\[|\]$/g, "").split(",").map((item) => item.trim());
  if (!raw.length || raw.every((item) => item === "")) throw new Error("Enter a non-empty binary tree");
  const values = raw.map((item) => {
    if (item === null || String(item).toLowerCase() === "null" || String(item) === "") return null;
    const value = Number(item);
    if (!Number.isInteger(value) || value < 0 || value > maxValue) throw new Error(`Tree values must be integers from 0 to ${maxValue}, or null`);
    return value;
  });
  if (values[0] === null) throw new Error("The root cannot be null");

  let nextId = 0;
  const root = { id: nextId++, val: values[0], left: null, right: null };
  const queue = [root];
  let index = 1;
  while (queue.length && index < values.length) {
    const parent = queue.shift();
    if (values[index] !== null) {
      parent.left = { id: nextId++, val: values[index], left: null, right: null };
      queue.push(parent.left);
    }
    index++;
    if (index < values.length && values[index] !== null) {
      parent.right = { id: nextId++, val: values[index], left: null, right: null };
      queue.push(parent.right);
    }
    index++;
  }
  if (index < values.length && values.slice(index).some((value) => value !== null)) throw new Error("Invalid level-order tree: values remain after all parents are null");
  if (nextId > maxNodes) throw new Error(`Visualization supports at most ${maxNodes} tree nodes`);
  return root;
}

// ─── 671: Second Minimum Node In a Binary Tree ──────────────────────────────
function parseSecondMinimum671Input(input) {
  const root = parseAverageSubtreeInput(input, { maxValue: 100000, maxNodes: 31 });
  (function validate(node) {
    if (!node) return;
    if (node.val < 1) throw new Error("Tree values must be integers from 1 to 100000, or null");
    const hasLeft = Boolean(node.left);
    const hasRight = Boolean(node.right);
    if (hasLeft !== hasRight) throw new Error("Every non-leaf node must have exactly two children");
    if (hasLeft && node.val !== Math.min(node.left.val, node.right.val)) {
      throw new Error("Each parent must equal the smaller value of its two children");
    }
    validate(node.left);
    validate(node.right);
  })(root);
  return root;
}

function findNodeById671(root, id) {
  if (!root) return null;
  if (root.id === id) return root;
  return findNodeById671(root.left, id) || findNodeById671(root.right, id);
}

function buildSteps671(input) {
  const root = parseSecondMinimum671Input(input);
  const steps = [];
  const visited = new Set();
  const candidates = new Set();
  const pruned = new Set();
  const first = root.val;

  const addStep = ({ title, note, codeLines, current = null, left = null, right = null, answer = null, final = false }) => {
    const annotations = {};
    candidates.forEach((id) => { annotations[id] = { label: "candidate", tone: "good" }; });
    pruned.forEach((id) => { annotations[id] = { label: "pruned", tone: "muted" }; });
    if (current) annotations[current.id] = { label: "current", tone: "warn" };
    const step = snapshot(root, {
      title,
      note,
      hlSet: current ? new Set([current.id]) : new Set(),
      wordSet: visited,
      annotations,
      codeLines,
      vars: [
        { name: "first", value: first },
        { name: "current", value: current ? current.val : "—" },
        { name: "left, right", value: left === null && right === null ? "—" : `${left}, ${right}` },
        { name: "candidates", value: `[${[...candidates].map((id) => findNodeById671(root, id).val).join(", ")}]` },
      ],
    });
    step.secondMinimum671View = {
      first,
      current: current ? current.id : null,
      visited: [...visited],
      candidates: [...candidates],
      pruned: [...pruned],
      left,
      right,
      answer,
    };
    step.final = final;
    steps.push(step);
  };

  addStep({
    title: { vi: `root = ${first}: giá trị nhỏ nhất toàn cây`, en: `root = ${first}: the global minimum` },
    note: {
      vi: "Cây này có tính chất đặc biệt: mỗi node không phải lá bằng min(hai con). Vì vậy root là giá trị nhỏ nhất. Ta chỉ cần tìm giá trị nhỏ nhất LỚN HƠN root.",
      en: "This tree has a special property: every non-leaf equals min(its two children). Therefore the root is the global minimum. We only need the smallest value STRICTLY greater than root.",
    },
    codeLines: [2, 3, 5],
  });

  function dfs(node) {
    if (!node) return -1;
    visited.add(node.id);
    if (node.val > first) {
      candidates.add(node.id);
      (function markPruned(descendant) {
        if (!descendant) return;
        if (descendant.id !== node.id) pruned.add(descendant.id);
        markPruned(descendant.left);
        markPruned(descendant.right);
      })(node);
      addStep({
        title: { vi: `${node.val} > ${first}: candidate, dừng cả subtree`, en: `${node.val} > ${first}: candidate, prune its subtree` },
        note: {
          vi: `Vì mọi node con không nhỏ hơn ${node.val}, ${node.val} đã là giá trị nhỏ nhất của subtree này. Không cần đi sâu hơn; chỉ so candidate này với candidate từ nhánh còn lại.`,
          en: `Every descendant is at least ${node.val}, so ${node.val} is already this subtree's minimum. Do not descend further; only compare this candidate with one from the other branch.`,
        },
        codeLines: [8, 9],
        current: node,
      });
      return node.val;
    }

    addStep({
      title: { vi: `${node.val} = root: phải xét cả hai con`, en: `${node.val} = root: inspect both children` },
      note: {
        vi: `Node ${node.val} vẫn bằng minimum ${first}, nên chưa thể là đáp án. Duyệt tiếp cả hai nhánh để tìm nơi giá trị tăng lần đầu.`,
        en: `Node ${node.val} still equals the minimum ${first}, so it cannot be the answer. Continue down both branches to find where a value first increases.`,
      },
      codeLines: [10, 11],
      current: node,
    });
    const left = dfs(node.left);
    const right = dfs(node.right);
    const best = left === -1 ? right : right === -1 ? left : Math.min(left, right);
    addStep({
      title: { vi: `Gộp hai nhánh: min(${left}, ${right}) = ${best}`, en: `Combine branches: min(${left}, ${right}) = ${best}` },
      note: best === -1
        ? { vi: `Cả hai nhánh dưới ${node.val} chỉ có giá trị ${first}; chưa có second minimum.`, en: `Both branches below ${node.val} contain only ${first}; no second minimum exists here.` }
        : { vi: `Giữ candidate nhỏ hơn ${best}.`, en: `Keep the smaller candidate ${best}.` },
      codeLines: best === left && right === -1 ? [12, 13] : best === right && left === -1 ? [14, 15] : [16],
      current: node,
      left,
      right,
    });
    return best;
  }

  const answer = dfs(root);
  addStep({
    title: answer === -1
      ? { vi: "Không có giá trị lớn thứ hai", en: "No second minimum exists" }
      : { vi: `Đáp án: ${answer}`, en: `Answer: ${answer}` },
    note: answer === -1
      ? { vi: `Mọi node đều bằng ${first}, nên không có giá trị nào lớn hơn minimum.`, en: `Every node equals ${first}, so no value is greater than the minimum.` }
      : { vi: `${answer} là candidate nhỏ nhất lớn hơn ${first}.`, en: `${answer} is the smallest candidate greater than ${first}.` },
    codeLines: [18],
    answer,
    final: true,
  });
  return { input, answer, steps };
}

function buildSteps1120(input) {
  const root = parseAverageSubtreeInput(input, { maxValue: 100000, maxNodes: 31 });
  const layout = treeToVizNodes(root, null, null);
  const nodeById = new Map();
  (function indexNodes(node) {
    if (!node) return;
    nodeById.set(node.id, node);
    indexNodes(node.left);
    indexNodes(node.right);
  })(root);

  const steps = [];
  const stack = [];
  const stats = new Map();
  let best = 0;
  let bestNode = null;

  const subtreeIds = (node) => {
    const ids = [];
    (function collect(current) {
      if (!current) return;
      ids.push(current.id);
      collect(current.left);
      collect(current.right);
    })(node);
    return ids;
  };

  const makeView = ({ phase = "postorder", phaseIndex = 0, event = "start", current = null, formula = null } = {}) => ({
    phase,
    phaseIndex,
    event,
    nodes: layout.map((item) => {
      const node = nodeById.get(item.id);
      const stat = stats.get(item.id) || {};
      return {
        id: item.id,
        parentId: item.parentId,
        x: item.x,
        y: item.y,
        value: node.val,
        sum: stat.sum ?? null,
        count: stat.count ?? null,
        average: stat.average ?? null,
        state: stat.state || (stack.includes(item.id) ? "waiting" : "unvisited"),
      };
    }),
    stack: [...stack],
    current: current === null ? null : current.id,
    formula,
    best,
    bestNode: bestNode === null ? null : bestNode.id,
    bestSubtreeIds: bestNode === null ? [] : subtreeIds(bestNode),
    processed: [...stats.values()].filter((stat) => stat.average !== null).length,
    totalNodes: layout.length,
    ranking: [...stats.entries()]
      .filter(([, stat]) => stat.average !== null)
      .map(([id, stat]) => ({ id, value: nodeById.get(id).val, sum: stat.sum, count: stat.count, average: stat.average }))
      .sort((a, b) => b.average - a.average || a.id - b.id),
  });

  const push = ({ title, note, codeLines, final = false, ...viewOptions }) => {
    steps.push({
      title,
      arr: [],
      highlight: [],
      mark: [],
      codeLines,
      vars: [
        { name: "stack", value: `[${stack.map((id) => nodeById.get(id).val).join(", ")}]` },
        { name: "best", value: Number(best.toFixed(5)) },
      ],
      note,
      maximumAverage1120View: makeView(viewOptions),
      final,
    });
  };

  push({
    title: { vi: "Tìm average của mọi subtree từ dưới lên", en: "Compute every subtree average from the bottom up" },
    note: { vi: "DFS hậu thứ tự trả về (sum, count). Mỗi node tạo ra đúng một ứng viên average để so với best.", en: "Postorder DFS returns (sum, count). Every node produces one average candidate to compare with best." },
    codeLines: [3, 5],
    event: "start",
  });

  function dfs(node) {
    if (!node) return { sum: 0, count: 0 };
    stack.push(node.id);
    stats.set(node.id, { state: "waiting", sum: null, count: null, average: null });
    push({
      title: { vi: `Vào node ${node.val}: chờ hai subtree con`, en: `Enter node ${node.val}: wait for both child subtrees` },
      note: { vi: `Chưa thể tính average tại ${node.val} cho đến khi cây trái và cây phải trả về sum, count.`, en: `The average at ${node.val} cannot be computed until both children return their sum and count.` },
      codeLines: [5, 7, 10],
      event: "enter",
      current: node,
    });

    const left = dfs(node.left);
    const right = dfs(node.right);
    const sum = left.sum + node.val + right.sum;
    const count = left.count + 1 + right.count;
    const average = sum / count;
    const bestBefore = best;
    const formula = {
      nodeValue: node.val,
      leftSum: left.sum,
      leftCount: left.count,
      rightSum: right.sum,
      rightCount: right.count,
      sum,
      count,
      average,
      bestBefore,
      bestAfter: best,
      firstCandidate: bestNode === null,
      updated: null,
    };
    stats.set(node.id, { state: "combine", sum, count, average });
    push({
      title: { vi: `Subtree ${node.val}: average = ${sum} / ${count}`, en: `Subtree ${node.val}: average = ${sum} / ${count}` },
      note: { vi: `Gộp hai con với node ${node.val}: sum = ${sum}, count = ${count}, average = ${average.toFixed(5)}.`, en: `Combine both children with node ${node.val}: sum = ${sum}, count = ${count}, average = ${average.toFixed(5)}.` },
      codeLines: [10, 11, 12, 13, 14],
      phase: "combine",
      phaseIndex: 1,
      event: "combine",
      current: node,
      formula,
    });

    const firstCandidate = bestNode === null;
    const updated = firstCandidate || average > best;
    if (updated) {
      if (bestNode !== null) {
        const oldBest = stats.get(bestNode.id);
        stats.set(bestNode.id, { ...oldBest, state: "checked" });
      }
      best = average;
      bestNode = node;
    }
    stats.set(node.id, { state: updated ? "best" : "checked", sum, count, average });
    push({
      title: updated
        ? firstCandidate
          ? { vi: `Ứng viên đầu tiên ${average.toFixed(5)} → khởi tạo best`, en: `First candidate ${average.toFixed(5)} → initialize best` }
          : { vi: `${average.toFixed(5)} > best ${bestBefore.toFixed(5)} → cập nhật`, en: `${average.toFixed(5)} > best ${bestBefore.toFixed(5)} → update` }
        : { vi: `${average.toFixed(5)} ≤ best ${bestBefore.toFixed(5)} → giữ nguyên`, en: `${average.toFixed(5)} ≤ best ${bestBefore.toFixed(5)} → keep it` },
      note: updated
        ? { vi: `Subtree gốc ${node.val} đang có average lớn nhất: ${best.toFixed(5)}.`, en: `The subtree rooted at ${node.val} now has the largest average: ${best.toFixed(5)}.` }
        : { vi: `Ứng viên ${average.toFixed(5)} không vượt qua best ${best.toFixed(5)}.`, en: `Candidate ${average.toFixed(5)} does not beat best ${best.toFixed(5)}.` },
      codeLines: [14, 15],
      phase: "compare",
      phaseIndex: 2,
      event: updated ? "new-best" : "keep-best",
      current: node,
      formula: { ...formula, bestAfter: best, firstCandidate, updated },
    });
    stack.pop();
    return { sum, count };
  }

  dfs(root);
  push({
    title: { vi: `Maximum average = ${best.toFixed(5)}`, en: `Maximum average = ${best.toFixed(5)}` },
    note: { vi: `Subtree màu vàng có gốc ${bestNode.val} và average lớn nhất ${best.toFixed(5)}.`, en: `The gold subtree rooted at ${bestNode.val} has the maximum average ${best.toFixed(5)}.` },
    codeLines: [19, 20],
    phase: "done",
    phaseIndex: 3,
    event: "done",
    final: true,
  });
  return { input, answer: best, steps };
}

function buildSteps1973(input) {
  const root = parseAverageSubtreeInput(input, { maxValue: 100000, maxNodes: 31 });
  const layout = treeToVizNodes(root, null, null);
  const nodeById = new Map();
  (function indexNodes(node) {
    if (!node) return;
    nodeById.set(node.id, node);
    indexNodes(node.left);
    indexNodes(node.right);
  })(root);

  const steps = [];
  const stack = [];
  const stats = new Map();
  let answer = 0;

  const makeView = ({ phase = "postorder", phaseIndex = 0, event = "start", current = null, formula = null } = {}) => ({
    phase,
    phaseIndex,
    event,
    nodes: layout.map((item) => {
      const node = nodeById.get(item.id);
      const stat = stats.get(item.id) || {};
      return {
        id: item.id,
        parentId: item.parentId,
        x: item.x,
        y: item.y,
        value: node.val,
        leftSum: stat.leftSum ?? null,
        rightSum: stat.rightSum ?? null,
        descendantSum: stat.descendantSum ?? null,
        subtreeSum: stat.subtreeSum ?? null,
        match: stat.match ?? null,
        state: stat.state || (stack.includes(item.id) ? "waiting" : "unvisited"),
      };
    }),
    stack: [...stack],
    current: current === null ? null : current.id,
    formula,
    answer,
    processed: [...stats.values()].filter((stat) => stat.match !== null).length,
    totalNodes: layout.length,
    results: [...stats.entries()]
      .filter(([, stat]) => stat.match !== null)
      .map(([id, stat]) => ({
        id,
        value: nodeById.get(id).val,
        descendantSum: stat.descendantSum,
        subtreeSum: stat.subtreeSum,
        match: stat.match,
      })),
  });

  const push = ({ title, note, codeLines, final = false, ...viewOptions }) => {
    steps.push({
      title,
      arr: [],
      highlight: [],
      mark: [],
      codeLines,
      vars: [
        { name: "stack", value: `[${stack.map((id) => nodeById.get(id).val).join(", ")}]` },
        { name: "answer", value: answer },
      ],
      note,
      descendantSum1973View: makeView(viewOptions),
      final,
    });
  };

  push({
    title: { vi: "Tính tổng subtree từ lá lên gốc", en: "Compute subtree sums from leaves to root" },
    note: {
      vi: "DFS hậu thứ tự để mỗi node nhận tổng của cây trái và cây phải. Tổng hậu duệ không bao gồm chính node hiện tại.",
      en: "Postorder DFS lets each node receive its left and right subtree sums. The descendant sum excludes the current node itself.",
    },
    codeLines: [4, 7],
    event: "start",
  });

  function dfs(node) {
    if (!node) return 0;
    stack.push(node.id);
    stats.set(node.id, { state: "waiting", leftSum: null, rightSum: null, descendantSum: null, subtreeSum: null, match: null });
    push({
      title: { vi: `Node ${node.val} chờ tổng từ hai cây con`, en: `Node ${node.val} waits for both child sums` },
      note: {
        vi: `Chưa thể kiểm tra ${node.val}; cần chạy DFS bên trái và bên phải trước.`,
        en: `${node.val} cannot be checked yet; run DFS on the left and right children first.`,
      },
      codeLines: [4, 7, 8],
      event: "enter",
      current: node,
    });

    const leftSum = dfs(node.left);
    const rightSum = dfs(node.right);
    const descendantSum = leftSum + rightSum;
    const subtreeSum = node.val + descendantSum;
    const formula = { nodeValue: node.val, leftSum, rightSum, descendantSum, subtreeSum, match: null };
    stats.set(node.id, { state: "combine", leftSum, rightSum, descendantSum, subtreeSum, match: null });
    push({
      title: { vi: `Hậu duệ của ${node.val}: ${leftSum} + ${rightSum} = ${descendantSum}`, en: `Descendants of ${node.val}: ${leftSum} + ${rightSum} = ${descendantSum}` },
      note: {
        vi: `Cây trái trả ${leftSum}, cây phải trả ${rightSum}. Vì không tính chính node ${node.val}, descendant_sum = ${descendantSum}.`,
        en: `The left subtree returns ${leftSum} and the right returns ${rightSum}. Excluding node ${node.val}, descendant_sum = ${descendantSum}.`,
      },
      codeLines: [8, 9, 10],
      phase: "combine",
      phaseIndex: 1,
      event: "combine",
      current: node,
      formula,
    });

    const match = node.val === descendantSum;
    if (match) answer++;
    stats.set(node.id, { state: match ? "match" : "miss", leftSum, rightSum, descendantSum, subtreeSum, match });
    push({
      title: match
        ? { vi: `${node.val} = ${descendantSum} → MATCH, cộng 1`, en: `${node.val} = ${descendantSum} → MATCH, add 1` }
        : { vi: `${node.val} ≠ ${descendantSum} → không cộng`, en: `${node.val} ≠ ${descendantSum} → do not add` },
      note: match
        ? { vi: `Giá trị node bằng đúng tổng tất cả hậu duệ; answer = ${answer}.`, en: `The node value equals the sum of every descendant; answer = ${answer}.` }
        : { vi: `Giá trị node ${node.val} khác descendant_sum ${descendantSum}.`, en: `Node value ${node.val} differs from descendant_sum ${descendantSum}.` },
      codeLines: match ? [10, 11, 12] : [10, 11],
      phase: "compare",
      phaseIndex: 2,
      event: match ? "match" : "miss",
      current: node,
      formula: { ...formula, match },
    });
    stack.pop();
    return subtreeSum;
  }

  dfs(root);
  push({
    title: { vi: `Hoàn tất: ${answer} node thỏa điều kiện`, en: `Complete: ${answer} matching nodes` },
    note: {
      vi: "Các node màu xanh có node.val bằng tổng của toàn bộ hậu duệ bên dưới.",
      en: "Green nodes have node.val equal to the sum of every descendant below them.",
    },
    codeLines: [15, 16],
    phase: "done",
    phaseIndex: 3,
    event: "done",
    final: true,
  });
  return { input, answer, steps };
}

function buildSteps2265(input) {
  const root = parseAverageSubtreeInput(input, { maxValue: 1000, maxNodes: 31 });
  const layout = treeToVizNodes(root, null, null);
  const nodeById = new Map();
  (function indexNodes(node) {
    if (!node) return;
    nodeById.set(node.id, node);
    indexNodes(node.left);
    indexNodes(node.right);
  })(root);

  const steps = [];
  const stack = [];
  const stats = new Map();
  let answer = 0;

  const makeView = ({ phase = "postorder", phaseIndex = 0, event = "start", current = null, formula = null } = {}) => ({
    phase,
    phaseIndex,
    event,
    nodes: layout.map((item) => {
      const node = nodeById.get(item.id);
      const stat = stats.get(item.id) || {};
      return {
        id: item.id,
        parentId: item.parentId,
        x: item.x,
        y: item.y,
        value: node.val,
        sum: stat.sum ?? null,
        count: stat.count ?? null,
        average: stat.average ?? null,
        match: stat.match ?? null,
        state: stat.state || (stack.includes(item.id) ? "waiting" : "unvisited"),
      };
    }),
    stack: [...stack],
    current: current === null ? null : current.id,
    formula,
    answer,
    processed: [...stats.values()].filter((stat) => stat.match !== null).length,
    totalNodes: layout.length,
  });

  const push = ({ title, note, codeLines, final = false, ...viewOptions }) => {
    steps.push({
      title,
      arr: [],
      highlight: [],
      mark: [],
      codeLines,
      vars: [
        { name: "stack", value: `[${stack.map((id) => nodeById.get(id).val).join(", ")}]` },
        { name: "answer", value: answer },
      ],
      note,
      averageSubtree2265View: makeView(viewOptions),
      final,
    });
  };

  push({
    title: { vi: "Mục tiêu: tính từ lá lên gốc", en: "Goal: compute from leaves up to the root" },
    note: { vi: "Mỗi node cần tổng và số node của cả hai cây con, vì vậy ta dùng DFS hậu thứ tự: trái → phải → node.", en: "Each node needs the sum and size of both child subtrees, so use postorder DFS: left → right → node." },
    codeLines: [3, 5],
    event: "start",
  });

  function dfs(node) {
    if (!node) return { sum: 0, count: 0 };
    stack.push(node.id);
    stats.set(node.id, { state: "waiting", sum: null, count: null, average: null, match: null });
    push({
      title: { vi: `Vào node ${node.val}: tính hai cây con trước`, en: `Enter node ${node.val}: compute both children first` },
      note: { vi: `Node ${node.val} đang chờ kết quả từ bên trái và bên phải.`, en: `Node ${node.val} waits for results from its left and right children.` },
      codeLines: [5, 7, 10],
      event: "enter",
      current: node,
    });

    const left = dfs(node.left);
    const right = dfs(node.right);
    const sum = left.sum + right.sum + node.val;
    const count = left.count + right.count + 1;
    const average = Math.floor(sum / count);
    const formula = {
      nodeValue: node.val,
      leftSum: left.sum,
      leftCount: left.count,
      rightSum: right.sum,
      rightCount: right.count,
      sum,
      count,
      average,
      match: null,
    };
    stats.set(node.id, { state: "combine", sum, count, average, match: null });
    push({
      title: { vi: `Gộp subtree của node ${node.val}`, en: `Combine node ${node.val}'s subtree` },
      note: { vi: `Tổng = ${left.sum} + ${node.val} + ${right.sum} = ${sum}; số node = ${left.count} + 1 + ${right.count} = ${count}.`, en: `Sum = ${left.sum} + ${node.val} + ${right.sum} = ${sum}; count = ${left.count} + 1 + ${right.count} = ${count}.` },
      codeLines: [10, 11, 12, 13, 14],
      phase: "combine",
      phaseIndex: 1,
      event: "combine",
      current: node,
      formula,
    });

    const match = node.val === average;
    if (match) answer++;
    stats.set(node.id, { state: match ? "match" : "miss", sum, count, average, match });
    push({
      title: match
        ? { vi: `${node.val} = floor(${sum}/${count}) = ${average} → cộng 1`, en: `${node.val} = floor(${sum}/${count}) = ${average} → add 1` }
        : { vi: `${node.val} ≠ floor(${sum}/${count}) = ${average} → không cộng`, en: `${node.val} ≠ floor(${sum}/${count}) = ${average} → do not add` },
      note: match
        ? { vi: `Node ${node.val} thỏa điều kiện; answer tăng thành ${answer}.`, en: `Node ${node.val} matches; answer increases to ${answer}.` }
        : { vi: `Trung bình làm tròn xuống là ${average}, khác giá trị node ${node.val}.`, en: `The floor average is ${average}, different from node value ${node.val}.` },
      codeLines: match ? [14, 16, 17] : [14, 16],
      phase: "compare",
      phaseIndex: 2,
      event: match ? "match" : "miss",
      current: node,
      formula: { ...formula, match },
    });
    stack.pop();
    return { sum, count };
  }

  dfs(root);
  push({
    title: { vi: `Hoàn tất: ${answer} node thỏa điều kiện`, en: `Done: ${answer} matching nodes` },
    note: { vi: "Mỗi node được tính đúng một lần; các node màu xanh là những node có giá trị bằng trung bình subtree của chính nó.", en: "Each node is computed once; green nodes have a value equal to their own subtree average." },
    codeLines: [21, 22],
    phase: "done",
    phaseIndex: 3,
    event: "done",
    final: true,
  });
  return { input, answer, steps };
}

function buildSteps979(input) {
  const root = parseAverageSubtreeInput(input, { maxValue: 100, maxNodes: 31 });
  const layout = treeToVizNodes(root, null, null);
  const nodeById = new Map();
  (function indexNodes(node) {
    if (!node) return;
    nodeById.set(node.id, node);
    indexNodes(node.left);
    indexNodes(node.right);
  })(root);
  const totalCoins = [...nodeById.values()].reduce((sum, node) => sum + node.val, 0);
  if (totalCoins !== nodeById.size) {
    throw new Error(`Total coins (${totalCoins}) must equal number of nodes (${nodeById.size})`);
  }

  const steps = [];
  const stack = [];
  const stats = new Map();
  const history = [];
  let moves = 0;

  const makeView = ({ phase = "initialize", phaseIndex = 0, operation = "initialize", current = null, parent = null, side = null, nextCall = null, formula = null, returnBalance = null, final = false } = {}) => ({
    phase,
    phaseIndex,
    operation,
    nodes: layout.map((item) => {
      const node = nodeById.get(item.id);
      const stat = stats.get(item.id) || {};
      return {
        id: item.id,
        parentId: item.parentId,
        x: item.x,
        y: item.y,
        value: node.val,
        balance: stat.balance ?? null,
        leftBalance: stat.leftBalance ?? null,
        rightBalance: stat.rightBalance ?? null,
        movesAdded: stat.movesAdded ?? null,
        state: stat.state || (stack.some((frame) => frame.id === item.id) ? "waiting" : "unvisited"),
      };
    }),
    stack: stack.map((frame) => ({ ...frame })),
    current: current ? current.id : null,
    parent: parent ? parent.id : null,
    side,
    nextCall: nextCall ? { value: nextCall.node ? nextCall.node.val : null, side: nextCall.side } : null,
    formula,
    returnBalance,
    moves,
    history: history.map((item) => ({ ...item })),
    processed: history.length,
    totalNodes: layout.length,
    totalCoins,
    answer: final ? moves : null,
    final,
  });

  function addStep({ title, note, codeLine, ...viewOptions }) {
    const view = makeView(viewOptions);
    const currentNode = view.current === null ? null : nodeById.get(view.current);
    const step = snapshot(root, {
      title,
      hlSet: currentNode ? new Set([currentNode.id]) : undefined,
      wordSet: new Set(history.map((item) => item.id)),
      codeLines: [codeLine],
      vars: [
        { name: "node", value: currentNode ? currentNode.val : "None" },
        { name: "moves", value: moves },
        { name: "balance", value: view.returnBalance === null ? "—" : view.returnBalance },
        { name: "stack", value: `[${stack.map((frame) => frame.value === null ? "None" : frame.value).join(" → ")}]` },
      ],
      note,
    });
    step.distributeCoins979View = view;
    step.final = Boolean(viewOptions.final);
    steps.push(step);
  }

  addStep({
    title: { vi: "Khởi tạo moves = 0", en: "Initialize moves = 0" },
    note: { vi: "Mỗi lần một đồng coin đi qua một cạnh, moves tăng 1.", en: "Every time one coin crosses one edge, moves increases by 1." },
    codeLine: 3, phase: "initialize", phaseIndex: 0, operation: "initialize",
  });
  addStep({
    title: { vi: `Gọi dfs từ root ${root.val}`, en: `Call dfs from root ${root.val}` },
    note: { vi: "DFS hậu thứ tự xử lý hai cây con trước rồi mới cân bằng node hiện tại.", en: "Postorder DFS balances both child subtrees before the current node." },
    codeLine: 13, phase: "descend", phaseIndex: 1, operation: "call-root", nextCall: { node: root, side: "root" },
  });

  function dfs(node, parent = null, side = "root") {
    stack.push({ id: node ? node.id : null, value: node ? node.val : null, side, stage: "enter" });
    addStep({
      title: { vi: `Vào dfs(${node ? node.val : "None"})`, en: `Enter dfs(${node ? node.val : "None"})` },
      note: node
        ? { vi: `Node ${node.val} cần giữ lại đúng 1 coin; mọi coin dư hoặc thiếu sẽ đi qua cạnh nối với cha.`, en: `Node ${node.val} must keep exactly 1 coin; every surplus or deficit crosses its parent edge.` }
        : { vi: "Nhánh rỗng không có coin và không cần coin.", en: "An empty branch owns no coin and needs no coin." },
      codeLine: 5, phase: "descend", phaseIndex: 1, operation: "enter", current: node, parent, side,
    });

    stack[stack.length - 1].stage = "check-null";
    addStep({
      title: { vi: `if not node → ${node ? "False" : "True"}`, en: `if not node → ${node ? "False" : "True"}` },
      note: node
        ? { vi: "Node tồn tại nên tiếp tục gọi hai cây con.", en: "The node exists, so continue into both child subtrees." }
        : { vi: "Đây là base case của đệ quy.", en: "This is the recursion base case." },
      codeLine: 6, phase: "descend", phaseIndex: 1, operation: "check-null", current: node, parent, side,
    });
    if (!node) {
      stack[stack.length - 1].stage = "return-zero";
      addStep({
        title: { vi: "Nhánh None trả balance = 0", en: "None returns balance = 0" },
        note: { vi: "Không có cạnh thật nào cần di chuyển coin ở nhánh rỗng.", en: "No real edge needs a coin transfer for an empty branch." },
        codeLine: 7, phase: "return", phaseIndex: 4, operation: "return-null", current: null, parent, side, returnBalance: 0,
      });
      stack.pop();
      return 0;
    }

    stack[stack.length - 1].stage = "call-left";
    addStep({
      title: node.left ? { vi: `Gọi con trái ${node.left.val}`, en: `Call left child ${node.left.val}` } : { vi: "Gọi con trái None", en: "Call left child None" },
      note: { vi: "Cần balance của cây trái trước khi tính node hiện tại.", en: "The current node needs the left subtree balance first." },
      codeLine: 8, phase: "descend", phaseIndex: 1, operation: "call-left", current: node, parent, side, nextCall: { node: node.left, side: "left" },
    });
    const leftBalance = dfs(node.left, node, "left");
    stack[stack.length - 1].stage = "left-returned";
    addStep({
      title: { vi: `Cây trái trả balance ${leftBalance}`, en: `Left subtree returns balance ${leftBalance}` },
      note: leftBalance >= 0
        ? { vi: `Cây trái dư ${leftBalance} coin để gửi lên node ${node.val}.`, en: `The left subtree has ${leftBalance} surplus coin(s) to send up to node ${node.val}.` }
        : { vi: `Cây trái thiếu ${Math.abs(leftBalance)} coin; node ${node.val} phải gửi xuống.`, en: `The left subtree needs ${Math.abs(leftBalance)} coin(s) from node ${node.val}.` },
      codeLine: 8, phase: "receive", phaseIndex: 2, operation: "left-return", current: node, parent, side, returnBalance: leftBalance,
      formula: { nodeValue: node.val, leftBalance, rightBalance: null, movesBefore: moves, movesAdded: null, balance: null },
    });

    stack[stack.length - 1].stage = "call-right";
    addStep({
      title: node.right ? { vi: `Gọi con phải ${node.right.val}`, en: `Call right child ${node.right.val}` } : { vi: "Gọi con phải None", en: "Call right child None" },
      note: { vi: "Tiếp tục lấy balance của cây phải.", en: "Next, obtain the right subtree balance." },
      codeLine: 9, phase: "descend", phaseIndex: 1, operation: "call-right", current: node, parent, side, nextCall: { node: node.right, side: "right" },
      formula: { nodeValue: node.val, leftBalance, rightBalance: null, movesBefore: moves, movesAdded: null, balance: null },
    });
    const rightBalance = dfs(node.right, node, "right");
    stack[stack.length - 1].stage = "right-returned";
    addStep({
      title: { vi: `Cây phải trả balance ${rightBalance}`, en: `Right subtree returns balance ${rightBalance}` },
      note: rightBalance >= 0
        ? { vi: `Cây phải dư ${rightBalance} coin để gửi lên node ${node.val}.`, en: `The right subtree has ${rightBalance} surplus coin(s) to send up to node ${node.val}.` }
        : { vi: `Cây phải thiếu ${Math.abs(rightBalance)} coin; node ${node.val} phải gửi xuống.`, en: `The right subtree needs ${Math.abs(rightBalance)} coin(s) from node ${node.val}.` },
      codeLine: 9, phase: "receive", phaseIndex: 2, operation: "right-return", current: node, parent, side, returnBalance: rightBalance,
      formula: { nodeValue: node.val, leftBalance, rightBalance, movesBefore: moves, movesAdded: null, balance: null },
    });

    const movesBefore = moves;
    const movesAdded = Math.abs(leftBalance) + Math.abs(rightBalance);
    moves += movesAdded;
    stats.set(node.id, { state: "moving", balance: null, leftBalance, rightBalance, movesAdded });
    stack[stack.length - 1].stage = "move-coins";
    addStep({
      title: { vi: `moves += |${leftBalance}| + |${rightBalance}| → ${moves}`, en: `moves += |${leftBalance}| + |${rightBalance}| → ${moves}` },
      note: { vi: `Cạnh trái cần ${Math.abs(leftBalance)} lượt và cạnh phải cần ${Math.abs(rightBalance)} lượt di chuyển coin.`, en: `The left edge needs ${Math.abs(leftBalance)} move(s), and the right edge needs ${Math.abs(rightBalance)} move(s).` },
      codeLine: 10, phase: "move", phaseIndex: 3, operation: "add-moves", current: node, parent, side,
      formula: { nodeValue: node.val, leftBalance, rightBalance, movesBefore, movesAdded, movesAfter: moves, balance: null },
    });

    const balance = node.val + leftBalance + rightBalance - 1;
    stats.set(node.id, { state: "returned", balance, leftBalance, rightBalance, movesAdded });
    history.push({ id: node.id, value: node.val, balance, movesAdded, movesAfter: moves });
    stack[stack.length - 1].stage = "return-balance";
    addStep({
      title: { vi: `return balance = ${balance}`, en: `return balance = ${balance}` },
      note: balance > 0
        ? { vi: `${node.val} + ${leftBalance} + ${rightBalance} - 1 = ${balance}: subtree này gửi ${balance} coin lên cha.`, en: `${node.val} + ${leftBalance} + ${rightBalance} - 1 = ${balance}: this subtree sends ${balance} coin(s) to its parent.` }
        : balance < 0
          ? { vi: `${node.val} + ${leftBalance} + ${rightBalance} - 1 = ${balance}: subtree này cần ${Math.abs(balance)} coin từ cha.`, en: `${node.val} + ${leftBalance} + ${rightBalance} - 1 = ${balance}: this subtree needs ${Math.abs(balance)} coin(s) from its parent.` }
          : { vi: `${node.val} + ${leftBalance} + ${rightBalance} - 1 = 0: subtree đã cân bằng hoàn toàn.`, en: `${node.val} + ${leftBalance} + ${rightBalance} - 1 = 0: this subtree is fully balanced.` },
      codeLine: 11, phase: "return", phaseIndex: 4, operation: "return-balance", current: node, parent, side, returnBalance: balance,
      formula: { nodeValue: node.val, leftBalance, rightBalance, movesBefore, movesAdded, movesAfter: moves, balance },
    });
    stack.pop();
    return balance;
  }

  const rootBalance = dfs(root);
  addStep({
    title: { vi: `dfs(root) hoàn tất với balance ${rootBalance}`, en: `dfs(root) completes with balance ${rootBalance}` },
    note: { vi: "Tổng coin bằng số node nên balance cuối cùng của root phải bằng 0.", en: "Because total coins equal total nodes, the root's final balance must be 0." },
    codeLine: 13, phase: "return", phaseIndex: 4, operation: "root-return", current: root, returnBalance: rootBalance,
    formula: { nodeValue: root.val, leftBalance: stats.get(root.id).leftBalance, rightBalance: stats.get(root.id).rightBalance, movesBefore: moves - stats.get(root.id).movesAdded, movesAdded: stats.get(root.id).movesAdded, movesAfter: moves, balance: rootBalance },
  });
  addStep({
    title: { vi: `Trả về moves = ${moves}`, en: `Return moves = ${moves}` },
    note: { vi: `Cần tối thiểu ${moves} lượt đi qua cạnh để mỗi node có đúng 1 coin.`, en: `A minimum of ${moves} edge-crossing moves gives every node exactly 1 coin.` },
    codeLine: 14, phase: "done", phaseIndex: 5, operation: "return-answer", current: null, returnBalance: rootBalance, final: true,
  });
  return { input, answer: moves, steps };
}

function buildSteps1373(input) {
  const root = parseTreeEssentialsInput(input, {
    allowEmpty: true,
    minValue: -40000,
    maxValue: 40000,
    maxNodes: 31,
  });
  const layout = treeToVizNodes(root, null, null);
  const nodeById = new Map();
  (function indexNodes(node) {
    if (!node) return;
    nodeById.set(node.id, node);
    indexNodes(node.left);
    indexNodes(node.right);
  })(root);

  const steps = [];
  const stack = [];
  const stats = new Map();
  const history = [];
  let best = 0;
  let bestNode = null;
  let bestSubtreeIds = [];

  const collectSubtreeIds = node => {
    if (!node) return [];
    return [node.id, ...collectSubtreeIds(node.left), ...collectSubtreeIds(node.right)];
  };
  const safeState = state => ({
    isBst: state.isBst,
    empty: Boolean(state.empty),
    min: Number.isFinite(state.min) ? state.min : null,
    max: Number.isFinite(state.max) ? state.max : null,
    sum: state.sum,
  });
  const makeView = ({ phase = "descend", phaseIndex = 0, operation = "start", current = null, formula = null, final = false } = {}) => ({
    phase,
    phaseIndex,
    operation,
    nodes: layout.map(item => {
      const node = nodeById.get(item.id);
      const stat = stats.get(item.id) || {};
      return {
        id: item.id,
        parentId: item.parentId,
        x: item.x,
        y: item.y,
        value: node.val,
        isBst: stat.isBst ?? null,
        min: stat.min ?? null,
        max: stat.max ?? null,
        sum: stat.sum ?? null,
        candidateSum: stat.candidateSum ?? null,
        state: stat.state || (stack.includes(item.id) ? "waiting" : "unvisited"),
      };
    }),
    stack: [...stack],
    current: current ? current.id : null,
    formula,
    best,
    bestNode,
    bestSubtreeIds: [...bestSubtreeIds],
    history: history.map(item => ({ ...item })),
    processed: history.length,
    totalNodes: layout.length,
    answer: final ? best : null,
    final,
  });

  function addStep({ title, note, codeLines, ...viewOptions }) {
    const view = makeView(viewOptions);
    steps.push({
      title,
      arr: [],
      highlight: [],
      mark: [],
      codeLines,
      vars: [
        { name: "stack", value: `[${stack.map(id => nodeById.get(id).val).join(" → ")}]` },
        { name: "best", value: best },
      ],
      note,
      maximumSumBst1373View: view,
      final: Boolean(viewOptions.final),
    });
  }

  addStep({
    title: { vi: "Tìm BST subtree có tổng lớn nhất", en: "Find the BST subtree with the largest sum" },
    note: {
      vi: "DFS hậu thứ tự trả về bốn thông tin cho cha: subtree có phải BST không, min, max và sum.",
      en: "Postorder DFS returns four facts to the parent: whether the subtree is a BST, its min, max, and sum.",
    },
    codeLines: [2, 3, 5],
    operation: "start",
  });

  function dfs(node) {
    if (!node) return { isBst: true, min: Infinity, max: -Infinity, sum: 0, empty: true };

    stack.push(node.id);
    stats.set(node.id, { state: "waiting", isBst: null, min: null, max: null, sum: null, candidateSum: null });
    addStep({
      title: { vi: `Vào node ${node.val}: xử lý hai cây con trước`, en: `Enter node ${node.val}: process both children first` },
      note: {
        vi: `Node ${node.val} chưa thể quyết định BST cho đến khi nhận state từ cả hai con.`,
        en: `Node ${node.val} cannot decide whether it forms a BST until both child states return.`,
      },
      codeLines: [5, 7, 10, 11],
      operation: "enter",
      current: node,
    });

    const left = dfs(node.left);
    const right = dfs(node.right);
    const candidateSum = left.sum + node.val + right.sum;
    const leftOk = left.isBst && left.max < node.val;
    const rightOk = right.isBst && node.val < right.min;
    const valid = leftOk && rightOk;
    const formula = {
      nodeValue: node.val,
      left: safeState(left),
      right: safeState(right),
      leftOk,
      rightOk,
      valid: null,
      candidateSum,
      bestBefore: best,
      bestAfter: best,
      updated: null,
    };

    stats.set(node.id, { state: "combine", isBst: null, min: null, max: null, sum: null, candidateSum });
    addStep({
      title: { vi: `Nhận state của hai con tại node ${node.val}`, en: `Receive both child states at node ${node.val}` },
      note: {
        vi: `Kiểm tra strict ordering: left.max < ${node.val} < right.min, đồng thời cả hai cây con phải là BST.`,
        en: `Check strict ordering: left.max < ${node.val} < right.min, and both child subtrees must already be BSTs.`,
      },
      codeLines: [10, 11, 13],
      phase: "combine",
      phaseIndex: 1,
      operation: "combine",
      current: node,
      formula,
    });

    if (valid) {
      const min = Math.min(left.min, node.val);
      const max = Math.max(right.max, node.val);
      const bestBefore = best;
      const updated = candidateSum > best;
      stats.set(node.id, { state: "validating", isBst: true, min, max, sum: candidateSum, candidateSum });
      addStep({
        title: { vi: `${left.empty ? "−∞" : left.max} < ${node.val} < ${right.empty ? "+∞" : right.min} → BST hợp lệ`, en: `${left.empty ? "−∞" : left.max} < ${node.val} < ${right.empty ? "+∞" : right.min} → valid BST` },
        note: {
          vi: `Subtree gốc ${node.val} là BST và có tổng ${candidateSum}.`,
          en: `The subtree rooted at ${node.val} is a BST with sum ${candidateSum}.`,
        },
        codeLines: [13, 14],
        phase: "validate",
        phaseIndex: 2,
        operation: "valid",
        current: node,
        formula: { ...formula, valid: true },
      });

      if (updated) {
        best = candidateSum;
        bestNode = node.id;
        bestSubtreeIds = collectSubtreeIds(node);
      }
      const finalFormula = { ...formula, valid: true, bestBefore, bestAfter: best, updated };
      stats.set(node.id, { state: updated ? "best" : "bst", isBst: true, min, max, sum: candidateSum, candidateSum });
      addStep({
        title: updated
          ? { vi: `Cập nhật best: ${bestBefore} → ${best}`, en: `Update best: ${bestBefore} → ${best}` }
          : { vi: `Giữ best = ${best}`, en: `Keep best = ${best}` },
        note: updated
          ? { vi: `Tổng ${candidateSum} lớn hơn best cũ; subtree gốc ${node.val} trở thành đáp án tốt nhất.`, en: `Sum ${candidateSum} beats the previous best; the subtree rooted at ${node.val} becomes the best candidate.` }
          : { vi: `Tổng ${candidateSum} không lớn hơn best hiện tại ${best}.`, en: `Sum ${candidateSum} does not exceed the current best ${best}.` },
        codeLines: [15],
        phase: "update",
        phaseIndex: 3,
        operation: updated ? "update-best" : "keep-best",
        current: node,
        formula: finalFormula,
      });
      history.push({ id: node.id, value: node.val, isBst: true, sum: candidateSum, min, max, bestAfter: best });
      addStep({
        title: { vi: `Trả (BST, min=${min}, max=${max}, sum=${candidateSum})`, en: `Return (BST, min=${min}, max=${max}, sum=${candidateSum})` },
        note: {
          vi: "Cha chỉ cần bốn giá trị này để kiểm tra subtree lớn hơn của nó.",
          en: "The parent needs only these four values to validate its larger subtree.",
        },
        codeLines: [16],
        phase: "return",
        phaseIndex: 4,
        operation: "return-bst",
        current: node,
        formula: finalFormula,
      });
      stack.pop();
      return { isBst: true, min, max, sum: candidateSum, empty: false };
    }

    stats.set(node.id, { state: "invalid", isBst: false, min: null, max: null, sum: 0, candidateSum });
    addStep({
      title: { vi: `Subtree gốc ${node.val} không phải BST`, en: `The subtree rooted at ${node.val} is not a BST` },
      note: {
        vi: !left.isBst || !right.isBst
          ? "Ít nhất một cây con đã không phải BST, nên subtree hiện tại cũng không thể là BST."
          : `Điều kiện strict ordering thất bại: cần left.max < ${node.val} < right.min.`,
        en: !left.isBst || !right.isBst
          ? "At least one child subtree is not a BST, so the current subtree cannot be a BST either."
          : `Strict ordering fails: we need left.max < ${node.val} < right.min.`,
      },
      codeLines: [13, 18],
      phase: "validate",
      phaseIndex: 2,
      operation: "invalid",
      current: node,
      formula: { ...formula, valid: false, updated: false, bestAfter: best },
    });
    history.push({ id: node.id, value: node.val, isBst: false, sum: null, min: null, max: null, bestAfter: best });
    addStep({
      title: { vi: "Trả state invalid lên cha", en: "Return an invalid state to the parent" },
      note: {
        vi: "State invalid ngăn mọi ancestor chứa node này bị nhận nhầm là BST.",
        en: "The invalid state prevents any ancestor containing this node from being mistaken for a BST.",
      },
      codeLines: [18],
      phase: "return",
      phaseIndex: 4,
      operation: "return-invalid",
      current: node,
      formula: { ...formula, valid: false, updated: false, bestAfter: best },
    });
    stack.pop();
    return { isBst: false, min: -Infinity, max: Infinity, sum: 0, empty: false };
  }

  dfs(root);
  addStep({
    title: { vi: `Tổng BST subtree lớn nhất = ${best}`, en: `Maximum BST subtree sum = ${best}` },
    note: bestNode === null
      ? { vi: "Không có BST subtree có tổng dương, nên chọn empty subtree với tổng 0.", en: "No BST subtree has a positive sum, so the empty subtree contributes 0." }
      : { vi: `Subtree tốt nhất có gốc ${nodeById.get(bestNode).val} và tổng ${best}.`, en: `The best subtree is rooted at ${nodeById.get(bestNode).val} with sum ${best}.` },
    codeLines: [20, 21],
    phase: "done",
    phaseIndex: 4,
    operation: "done",
    final: true,
  });
  return { input, answer: best, steps };
}

function buildSteps333(input) {
  const root = parseTreeEssentialsInput(input, {
    allowEmpty: true,
    minValue: -40000,
    maxValue: 40000,
    maxNodes: 31,
  });
  const layout = treeToVizNodes(root, null, null);
  const nodeById = new Map();
  (function indexNodes(node) {
    if (!node) return;
    nodeById.set(node.id, node);
    indexNodes(node.left);
    indexNodes(node.right);
  })(root);

  const steps = [];
  const stack = [];
  const stats = new Map();
  const history = [];
  let best = 0;
  let bestNode = null;
  let bestSubtreeIds = [];

  const collectSubtreeIds = node => {
    if (!node) return [];
    return [node.id, ...collectSubtreeIds(node.left), ...collectSubtreeIds(node.right)];
  };
  const safeState = state => ({
    isBst: state.isBst,
    empty: Boolean(state.empty),
    min: Number.isFinite(state.min) ? state.min : null,
    max: Number.isFinite(state.max) ? state.max : null,
    size: state.size,
  });
  const makeView = ({ phase = "descend", phaseIndex = 0, operation = "start", current = null, formula = null, final = false } = {}) => ({
    phase,
    phaseIndex,
    operation,
    nodes: layout.map(item => {
      const node = nodeById.get(item.id);
      const stat = stats.get(item.id) || {};
      return {
        id: item.id,
        parentId: item.parentId,
        x: item.x,
        y: item.y,
        value: node.val,
        isBst: stat.isBst ?? null,
        min: stat.min ?? null,
        max: stat.max ?? null,
        size: stat.size ?? null,
        candidateSize: stat.candidateSize ?? null,
        state: stat.state || (stack.includes(item.id) ? "waiting" : "unvisited"),
      };
    }),
    stack: [...stack],
    current: current ? current.id : null,
    formula,
    best,
    bestNode,
    bestSubtreeIds: [...bestSubtreeIds],
    history: history.map(item => ({ ...item })),
    processed: history.length,
    totalNodes: layout.length,
    answer: final ? best : null,
    final,
  });

  function addStep({ title, note, codeLines, ...viewOptions }) {
    const view = makeView(viewOptions);
    steps.push({
      title,
      arr: [],
      highlight: [],
      mark: [],
      codeLines,
      vars: [
        { name: "stack", value: `[${stack.map(id => nodeById.get(id).val).join(" → ")}]` },
        { name: "best", value: best },
      ],
      note,
      largestBst333View: view,
      final: Boolean(viewOptions.final),
    });
  }

  addStep({
    title: { vi: "Tìm subtree BST có nhiều node nhất", en: "Find the largest BST subtree" },
    note: {
      vi: "DFS hậu thứ tự trả về bốn thông tin: subtree có phải BST không, min, max và số node.",
      en: "Postorder DFS returns four facts: whether the subtree is a BST, its min, max, and node count.",
    },
    codeLines: [2, 3, 5],
    operation: "start",
  });

  function dfs(node) {
    if (!node) return { isBst: true, min: Infinity, max: -Infinity, size: 0, empty: true };

    stack.push(node.id);
    stats.set(node.id, { state: "waiting", isBst: null, min: null, max: null, size: null, candidateSize: null });
    addStep({
      title: { vi: `Vào node ${node.val}: xử lý hai cây con trước`, en: `Enter node ${node.val}: process both children first` },
      note: {
        vi: `Node ${node.val} phải chờ state từ cả hai con trước khi quyết định kích thước BST.`,
        en: `Node ${node.val} must wait for both child states before deciding the BST size.`,
      },
      codeLines: [5, 7, 8, 9],
      operation: "enter",
      current: node,
    });

    const left = dfs(node.left);
    const right = dfs(node.right);
    const candidateSize = left.size + 1 + right.size;
    const leftOk = left.isBst && left.max < node.val;
    const rightOk = right.isBst && node.val < right.min;
    const valid = leftOk && rightOk;
    const formula = {
      nodeValue: node.val,
      left: safeState(left),
      right: safeState(right),
      leftOk,
      rightOk,
      valid: null,
      candidateSize,
      bestBefore: best,
      bestAfter: best,
      updated: null,
    };

    stats.set(node.id, { state: "combine", isBst: null, min: null, max: null, size: null, candidateSize });
    addStep({
      title: { vi: `Gộp state hai con tại node ${node.val}`, en: `Combine both child states at node ${node.val}` },
      note: {
        vi: `Kiểm tra strict ordering: left.max < ${node.val} < right.min và cả hai con phải là BST.`,
        en: `Check strict ordering: left.max < ${node.val} < right.min and both child subtrees must be BSTs.`,
      },
      codeLines: [7, 8, 10],
      phase: "combine",
      phaseIndex: 1,
      operation: "combine",
      current: node,
      formula,
    });

    if (valid) {
      const min = Math.min(left.min, node.val);
      const max = Math.max(right.max, node.val);
      const bestBefore = best;
      const updated = candidateSize > best;
      stats.set(node.id, { state: "validating", isBst: true, min, max, size: candidateSize, candidateSize });
      addStep({
        title: { vi: `BST hợp lệ tại ${node.val}: size = ${candidateSize}`, en: `Valid BST at ${node.val}: size = ${candidateSize}` },
        note: {
          vi: `Subtree gốc ${node.val} thỏa ${left.empty ? "−∞" : left.max} < ${node.val} < ${right.empty ? "+∞" : right.min}.`,
          en: `The subtree rooted at ${node.val} satisfies ${left.empty ? "−∞" : left.max} < ${node.val} < ${right.empty ? "+∞" : right.min}.`,
        },
        codeLines: [10, 11],
        phase: "validate",
        phaseIndex: 2,
        operation: "valid",
        current: node,
        formula: { ...formula, valid: true },
      });

      if (updated) {
        best = candidateSize;
        bestNode = node.id;
        bestSubtreeIds = collectSubtreeIds(node);
      }
      const finalFormula = { ...formula, valid: true, bestBefore, bestAfter: best, updated };
      stats.set(node.id, { state: updated ? "best" : "bst", isBst: true, min, max, size: candidateSize, candidateSize });
      addStep({
        title: updated
          ? { vi: `Cập nhật best: ${bestBefore} → ${best}`, en: `Update best: ${bestBefore} → ${best}` }
          : { vi: `Giữ best = ${best}`, en: `Keep best = ${best}` },
        note: updated
          ? { vi: `Subtree gốc ${node.val} có ${candidateSize} node, lớn hơn best cũ.`, en: `The subtree rooted at ${node.val} has ${candidateSize} nodes, beating the previous best.` }
          : { vi: `Size ${candidateSize} không lớn hơn best hiện tại ${best}.`, en: `Size ${candidateSize} does not exceed the current best ${best}.` },
        codeLines: [12],
        phase: "update",
        phaseIndex: 3,
        operation: updated ? "update-best" : "keep-best",
        current: node,
        formula: finalFormula,
      });
      history.push({ id: node.id, value: node.val, isBst: true, size: candidateSize, min, max, bestAfter: best });
      addStep({
        title: { vi: `Trả (BST, min=${min}, max=${max}, size=${candidateSize})`, en: `Return (BST, min=${min}, max=${max}, size=${candidateSize})` },
        note: {
          vi: "Cha chỉ cần bốn giá trị này để kiểm tra subtree lớn hơn.",
          en: "The parent needs only these four values to validate its larger subtree.",
        },
        codeLines: [13],
        phase: "return",
        phaseIndex: 4,
        operation: "return-bst",
        current: node,
        formula: finalFormula,
      });
      stack.pop();
      return { isBst: true, min, max, size: candidateSize, empty: false };
    }

    stats.set(node.id, { state: "invalid", isBst: false, min: null, max: null, size: 0, candidateSize });
    addStep({
      title: { vi: `Subtree gốc ${node.val} không phải BST`, en: `The subtree rooted at ${node.val} is not a BST` },
      note: {
        vi: !left.isBst || !right.isBst
          ? "Ít nhất một cây con đã invalid, nên subtree hiện tại cũng invalid."
          : `Ordering thất bại: cần left.max < ${node.val} < right.min.`,
        en: !left.isBst || !right.isBst
          ? "At least one child subtree is invalid, so the current subtree is invalid too."
          : `Ordering fails: we need left.max < ${node.val} < right.min.`,
      },
      codeLines: [10, 15],
      phase: "validate",
      phaseIndex: 2,
      operation: "invalid",
      current: node,
      formula: { ...formula, valid: false, updated: false, bestAfter: best },
    });
    history.push({ id: node.id, value: node.val, isBst: false, size: null, min: null, max: null, bestAfter: best });
    addStep({
      title: { vi: "Trả state invalid lên cha", en: "Return an invalid state to the parent" },
      note: {
        vi: "State invalid ngăn ancestor chứa node này bị nhận nhầm là BST.",
        en: "The invalid state prevents ancestors containing this node from being mistaken for BSTs.",
      },
      codeLines: [15],
      phase: "return",
      phaseIndex: 4,
      operation: "return-invalid",
      current: node,
      formula: { ...formula, valid: false, updated: false, bestAfter: best },
    });
    stack.pop();
    return { isBst: false, min: -Infinity, max: Infinity, size: 0, empty: false };
  }

  dfs(root);
  addStep({
    title: { vi: `BST subtree lớn nhất có ${best} node`, en: `Largest BST subtree has ${best} nodes` },
    note: bestNode === null
      ? { vi: "Cây rỗng nên đáp án là 0.", en: "The tree is empty, so the answer is 0." }
      : { vi: `Subtree tốt nhất có gốc ${nodeById.get(bestNode).val}.`, en: `The best subtree is rooted at ${nodeById.get(bestNode).val}.` },
    codeLines: [17, 18],
    phase: "done",
    phaseIndex: 4,
    operation: "done",
    final: true,
  });
  return { input, answer: best, steps };
}

Object.assign(module.exports, {
  671: {
    id: 671,
    difficulty: "easy",
    slug: "second-minimum-node-in-a-binary-tree",
    category: TREE_CAT,
    tags: [
      { key: "tree", vi: "Cây", en: "Tree" },
      { key: "dfs", vi: "DFS", en: "DFS" },
      { key: "divide-and-conquer", vi: "Chia để trị", en: "Divide and Conquer" },
    ],
    title: { vi: "Second Minimum Node In a Binary Tree", en: "Second Minimum Node In a Binary Tree" },
    titleVi: { vi: "Giá trị nhỏ thứ hai trong cây nhị phân đặc biệt", en: "Second minimum in a special binary tree" },
    statement: {
      vi: "Cho một cây nhị phân đặc biệt: mỗi node không phải lá có đúng hai con và node.val = min(node.left.val, node.right.val). Trả về giá trị nhỏ thứ hai khác biệt trong cây, hoặc -1 nếu không có.",
      en: "Given a special binary tree where every non-leaf has exactly two children and node.val = min(node.left.val, node.right.val), return the second distinct minimum value, or -1 when it does not exist.",
    },
    defaultInput: "2,2,5,null,null,5,7",
    inputKind: "string",
    inputLabel: { vi: "Cây level-order (null cho node rỗng)", en: "Level-order tree (null for an empty node)" },
    extraParams: [],
    debugMode: "line-by-line",
    approach: [
      { vi: "Do tính chất đặc biệt, root.val là minimum toàn cây. Đáp án là giá trị nhỏ nhất lớn hơn root.val.", en: "By the special property, root.val is the tree-wide minimum. The answer is the smallest value greater than root.val." },
      { vi: "Nếu node.val > root.val, node đó đã là giá trị nhỏ nhất trong subtree của nó; không cần thăm con — prune cả subtree.", en: "If node.val > root.val, that node is already its subtree's minimum; do not visit its children — prune the entire subtree." },
      { vi: "Nếu node.val = root.val, phải xét cả hai con rồi chọn candidate nhỏ hơn khác -1.", en: "If node.val = root.val, inspect both children and choose the smaller candidate that is not -1." },
    ],
    complexity: {
      time: "O(n)",
      space: "O(h)",
      note: { vi: "Trong trường hợp xấu nhất mọi node đều bằng root nên phải thăm cả cây. Nhờ pruning, nhiều cây dừng sớm hơn; h là chiều cao cây.", en: "In the worst case every node equals root, so every node is visited. Pruning often stops sooner; h is the tree height." },
    },
    code: [
      "class Solution:",
      "    def findSecondMinimumValue(self, root):",
      "        first = root.val",
      "",
      "        def dfs(node):",
      "            if not node:",
      "                return -1",
      "            if node.val > first:",
      "                return node.val",
      "            left = dfs(node.left)",
      "            right = dfs(node.right)",
      "            if left == -1:",
      "                return right",
      "            if right == -1:",
      "                return left",
      "            return min(left, right)",
      "",
      "        return dfs(root)",
    ],
    builder: buildSteps671,
  },
  1973: {
    id: 1973,
    difficulty: "medium",
    premium: true,
    slug: "count-nodes-equal-to-sum-of-descendants",
    category: TREE_CAT,
    tags: [
      { key: "tree", vi: "Cây", en: "Tree" },
      { key: "dfs", vi: "DFS hậu thứ tự", en: "Postorder DFS" },
    ],
    title: { vi: "Count Nodes Equal to Sum of Descendants", en: "Count Nodes Equal to Sum of Descendants" },
    titleVi: { vi: "Đếm node bằng tổng các hậu duệ", en: "Count nodes equal to descendant sum" },
    statement: {
      vi: "Cho gốc của cây nhị phân, đếm số node có giá trị bằng tổng giá trị của tất cả hậu duệ. Tổng hậu duệ không bao gồm chính node đó.",
      en: "Given the root of a binary tree, count nodes whose value equals the sum of all descendant values. The descendant sum excludes the node itself.",
    },
    defaultInput: "10,3,4,2,1",
    inputKind: "string",
    inputLabel: { vi: "Cây level-order (null cho node rỗng)", en: "Level-order tree (null for an empty node)" },
    extraParams: [],
    approach: [
      { vi: "DFS hậu thứ tự: tính tổng subtree trái và phải trước.", en: "Use postorder DFS: compute the left and right subtree sums first." },
      { vi: "descendant_sum = left_sum + right_sum; không cộng node hiện tại vào phép so sánh.", en: "descendant_sum = left_sum + right_sum; do not include the current node in the comparison." },
      { vi: "Nếu node.val == descendant_sum thì tăng answer, sau đó trả node.val + descendant_sum cho cha.", en: "If node.val == descendant_sum, increment answer, then return node.val + descendant_sum to the parent." },
    ],
    complexity: {
      time: "O(n)",
      space: "O(h)",
      note: { vi: "Mỗi node được xử lý một lần; h là chiều cao stack đệ quy.", en: "Each node is processed once; h is the recursive stack height." },
    },
    code: [
      "class Solution:",
      "    def equalToDescendants(self, root):",
      "        answer = 0",
      "        def dfs(node):",
      "            nonlocal answer",
      "            if not node:",
      "                return 0",
      "            left_sum = dfs(node.left)",
      "            right_sum = dfs(node.right)",
      "            descendant_sum = left_sum + right_sum",
      "            if node.val == descendant_sum:",
      "                answer += 1",
      "            return node.val + descendant_sum",
      "",
      "        dfs(root)",
      "        return answer",
    ],
    builder: buildSteps1973,
  },
  1120: {
    id: 1120,
    difficulty: "medium",
    premium: true,
    slug: "maximum-average-subtree",
    category: TREE_CAT,
    tags: [
      { key: "tree", vi: "Cây", en: "Tree" },
      { key: "dfs", vi: "DFS hậu thứ tự", en: "Postorder DFS" },
    ],
    title: { vi: "Maximum Average Subtree", en: "Maximum Average Subtree" },
    titleVi: { vi: "Subtree có trung bình lớn nhất", en: "Maximum average subtree" },
    statement: {
      vi: "Cho gốc của cây nhị phân, trả về giá trị trung bình lớn nhất trong tất cả các subtree. Trung bình của subtree bằng tổng giá trị chia cho số node của subtree đó.",
      en: "Given the root of a binary tree, return the maximum average value among all of its subtrees. A subtree average is its value sum divided by its node count.",
    },
    defaultInput: "5,6,1",
    inputKind: "string",
    inputLabel: { vi: "Cây level-order (null cho node rỗng)", en: "Level-order tree (null for an empty node)" },
    extraParams: [],
    approach: [
      { vi: "Dùng DFS hậu thứ tự để lấy (sum, count) của cây trái và cây phải trước.", en: "Use postorder DFS to obtain the left and right (sum, count) pairs first." },
      { vi: "Tại mỗi node, gộp subtree_sum và subtree_count rồi tính average = subtree_sum / subtree_count.", en: "At each node, combine subtree_sum and subtree_count, then compute average = subtree_sum / subtree_count." },
      { vi: "So sánh average của mỗi subtree với best toàn cục và giữ giá trị lớn nhất.", en: "Compare each subtree average with the global best and keep the maximum." },
    ],
    complexity: {
      time: "O(n)",
      space: "O(h)",
      note: { vi: "Mỗi node được xử lý một lần; h là chiều cao stack đệ quy.", en: "Each node is processed once; h is the recursive stack height." },
    },
    code: [
      "class Solution:",
      "    def maximumAverageSubtree(self, root):",
      "        best = 0.0",
      "",
      "        def dfs(node):",
      "            nonlocal best",
      "            if not node:",
      "                return (0, 0)",
      "",
      "            left_sum, left_count = dfs(node.left)",
      "            right_sum, right_count = dfs(node.right)",
      "            subtree_sum = left_sum + node.val + right_sum",
      "            subtree_count = left_count + 1 + right_count",
      "            average = subtree_sum / subtree_count",
      "            best = max(best, average)",
      "",
      "            return (subtree_sum, subtree_count)",
      "",
      "        dfs(root)",
      "        return best",
    ],
    builder: buildSteps1120,
  },
  2265: {
    id: 2265,
    difficulty: "medium",
    slug: "count-nodes-equal-to-average-of-subtree",
    category: TREE_CAT,
    tags: [
      { key: "tree", vi: "Cây", en: "Tree" },
      { key: "dfs", vi: "DFS hậu thứ tự", en: "Postorder DFS" },
    ],
    title: { vi: "Count Nodes Equal to Average of Subtree", en: "Count Nodes Equal to Average of Subtree" },
    titleVi: { vi: "Đếm node bằng trung bình subtree", en: "Count nodes equal to subtree average" },
    statement: {
      vi: "Đếm số node có giá trị bằng trung bình làm tròn xuống của mọi giá trị trong subtree gốc tại node đó.",
      en: "Count nodes whose value equals the floor average of every value in the subtree rooted at that node.",
    },
    defaultInput: "4,8,5,0,1,null,6",
    inputKind: "string",
    inputLabel: { vi: "Cây level-order (null cho node rỗng)", en: "Level-order tree (null for an empty node)" },
    extraParams: [],
    approach: [
      { vi: "DFS hậu thứ tự để nhận (sum, count) từ cây trái và cây phải trước khi xử lý node hiện tại.", en: "Run postorder DFS to receive (sum, count) from the left and right subtrees before processing the current node." },
      { vi: "Gộp: subtree_sum = left_sum + node.val + right_sum; subtree_count = left_count + 1 + right_count.", en: "Combine: subtree_sum = left_sum + node.val + right_sum; subtree_count = left_count + 1 + right_count." },
      { vi: "So sánh node.val với subtree_sum // subtree_count; nếu bằng nhau thì tăng answer.", en: "Compare node.val with subtree_sum // subtree_count; increment answer when they are equal." },
    ],
    complexity: {
      time: "O(n)",
      space: "O(h)",
      note: { vi: "Mỗi node được thăm một lần; h là chiều cao stack đệ quy.", en: "Each node is visited once; h is the recursive stack height." },
    },
    code: [
      "class Solution:",
      "    def averageOfSubtree(self, root):",
      "        answer = 0",
      "",
      "        def dfs(node):",
      "            nonlocal answer",
      "            if not node:",
      "                return (0, 0)",
      "",
      "            left_sum, left_count = dfs(node.left)",
      "            right_sum, right_count = dfs(node.right)",
      "            subtree_sum = left_sum + node.val + right_sum",
      "            subtree_count = left_count + 1 + right_count",
      "            average = subtree_sum // subtree_count",
      "",
      "            if node.val == average:",
      "                answer += 1",
      "",
      "            return (subtree_sum, subtree_count)",
      "",
      "        dfs(root)",
      "        return answer",
    ],
    builder: buildSteps2265,
  },
  979: {
    id: 979,
    difficulty: "medium",
    slug: "distribute-coins-in-binary-tree",
    category: TREE_CAT,
    tags: [
      { key: "tree", vi: "Cây", en: "Tree" },
      { key: "dfs", vi: "DFS hậu thứ tự", en: "Postorder DFS" },
      { key: "tree-dp", vi: "State trên cây", en: "Tree State" },
    ],
    title: { vi: "Distribute Coins in Binary Tree", en: "Distribute Coins in Binary Tree" },
    titleVi: { vi: "Phân phối coin trong cây nhị phân", en: "Distribute coins in a binary tree" },
    statement: {
      vi: "Mỗi node chứa một số coin; tổng số coin bằng tổng số node. Trong một lượt, chuyển một coin giữa hai node kề nhau. Trả về số lượt ít nhất để mỗi node có đúng một coin.",
      en: "Each node contains some coins, and the total number of coins equals the number of nodes. One move transfers one coin between adjacent nodes. Return the minimum moves needed so every node has exactly one coin.",
    },
    defaultInput: "3,0,0",
    inputKind: "string",
    inputLabel: { vi: "Cây level-order (giá trị = số coin)", en: "Level-order tree (value = coin count)" },
    extraParams: [],
    debugMode: "semantic",
    approach: [
      { vi: "DFS hậu thứ tự để lấy balance từ hai cây con trước. balance dương là coin dư; âm là số coin còn thiếu.", en: "Use postorder DFS to receive both child balances first. A positive balance is surplus; a negative balance is a deficit." },
      { vi: "Mỗi |child_balance| chính là số coin phải đi qua cạnh nối child với node, nên cộng |left| + |right| vào moves.", en: "Each |child_balance| is exactly the number of coins crossing that child edge, so add |left| + |right| to moves." },
      { vi: "Trả lên cha: node.val + left_balance + right_balance - 1, vì node hiện tại phải giữ lại một coin.", en: "Return node.val + left_balance + right_balance - 1 to the parent because the current node keeps one coin." },
    ],
    complexity: {
      time: "O(n)",
      space: "O(h)",
      note: { vi: "Mỗi node được xử lý một lần; h là chiều cao stack đệ quy.", en: "Each node is processed once; h is the recursive stack height." },
    },
    code: [
      "class Solution:",
      "    def distributeCoins(self, root):",
      "        self.moves = 0",
      "",
      "        def dfs(node):",
      "            if not node:",
      "                return 0",
      "            left = dfs(node.left)",
      "            right = dfs(node.right)",
      "            self.moves += abs(left) + abs(right)",
      "            return node.val + left + right - 1",
      "",
      "        dfs(root)",
      "        return self.moves",
    ],
    builder: buildSteps979,
  },
  1373: {
    id: 1373,
    difficulty: "hard",
    slug: "maximum-sum-bst-in-binary-tree",
    category: TREE_CAT,
    tags: [
      { key: "tree", vi: "Cây", en: "Tree" },
      { key: "dfs", vi: "DFS hậu thứ tự", en: "Postorder DFS" },
      { key: "bst", vi: "Cây tìm kiếm nhị phân", en: "Binary Search Tree" },
      { key: "tree-dp", vi: "State trên cây", en: "Tree State" },
    ],
    title: { vi: "Maximum Sum BST in Binary Tree", en: "Maximum Sum BST in Binary Tree" },
    titleVi: { vi: "BST subtree có tổng lớn nhất", en: "Maximum-sum BST subtree" },
    statement: {
      vi: "Tìm tổng lớn nhất trong mọi subtree đồng thời là cây tìm kiếm nhị phân nghiêm ngặt. Nếu mọi tổng hợp lệ đều âm, trả về 0.",
      en: "Return the maximum sum among all subtrees that are strict binary search trees. Return 0 when every valid sum is negative.",
    },
    defaultInput: "1,4,3,2,4,2,5,null,null,null,null,null,null,4,6",
    inputKind: "string",
    inputLabel: { vi: "Cây level-order (null cho node rỗng)", en: "Level-order tree (null for an empty node)" },
    extraParams: [],
    approach: [
      { vi: "DFS hậu thứ tự để nhận state (is_bst, min, max, sum) từ hai cây con.", en: "Use postorder DFS to receive (is_bst, min, max, sum) from both children." },
      { vi: "Subtree hiện tại là BST khi hai con đều là BST và left.max < node.val < right.min.", en: "The current subtree is a BST when both children are BSTs and left.max < node.val < right.min." },
      { vi: "Nếu hợp lệ, cộng tổng hai con với node, cập nhật best, rồi trả min/max/sum mới lên cha.", en: "When valid, combine both child sums with the node, update best, and return the new min/max/sum to the parent." },
    ],
    complexity: {
      time: "O(n)",
      space: "O(h)",
      note: { vi: "Mỗi node được xử lý một lần; h là chiều cao stack đệ quy.", en: "Each node is processed once; h is the recursive stack height." },
    },
    code: [
      "class Solution:",
      "    def maxSumBST(self, root):",
      "        best = 0",
      "",
      "        def dfs(node):",
      "            nonlocal best",
      "            if not node:",
      "                return (True, float('inf'), float('-inf'), 0)",
      "",
      "            left_bst, left_min, left_max, left_sum = dfs(node.left)",
      "            right_bst, right_min, right_max, right_sum = dfs(node.right)",
      "",
      "            if left_bst and right_bst and left_max < node.val < right_min:",
      "                total = left_sum + node.val + right_sum",
      "                best = max(best, total)",
      "                return (True, min(left_min, node.val), max(right_max, node.val), total)",
      "",
      "            return (False, 0, 0, 0)",
      "",
      "        dfs(root)",
      "        return best",
    ],
    builder: buildSteps1373,
  },
});

function parseThrone1600Operations(input) {
  const parts = String(input ?? "").split(/\s*[|;\n]\s*/).map((part) => part.trim()).filter(Boolean);
  if (!parts.length) throw new Error("Enter at least one birth, death, or get operation");
  if (parts.length > 30) throw new Error("Visualization supports up to 30 operations");

  return parts.map((raw) => {
    const tokens = raw.replace(/[(),]/g, " ").trim().split(/\s+/).filter(Boolean);
    const command = String(tokens[0] || "").toLowerCase();
    if (command === "birth" && tokens.length === 3) return { type: "birth", parent: tokens[1], child: tokens[2], raw };
    if (command === "death" && tokens.length === 2) return { type: "death", name: tokens[1], raw };
    if ((command === "get" || command === "getinheritanceorder") && tokens.length === 1) return { type: "get", raw };
    throw new Error(`Invalid operation: ${raw}`);
  });
}

function buildSteps1600(input, params) {
  const kingName = String(params?.kingName ?? "").trim();
  if (!/^[a-z]{1,15}$/.test(kingName)) throw new Error("kingName must contain 1 to 15 lowercase letters");
  const operations = parseThrone1600Operations(input);
  const people = new Map();
  const dead = new Set();
  const results = new Array(operations.length).fill(null);
  const queryOutputs = [];
  const steps = [];
  let nextBirthOrder = 0;

  const createPerson = (name, parent = null) => {
    const parentNode = parent === null ? null : people.get(parent);
    const person = {
      name,
      parent,
      children: [],
      depth: parentNode ? parentNode.depth + 1 : 0,
      birthOrder: nextBirthOrder++,
    };
    people.set(name, person);
    if (parentNode) parentNode.children.push(name);
    return person;
  };
  createPerson(kingName);

  const currentOrder = () => {
    const order = [];
    const dfs = (name) => {
      if (!dead.has(name)) order.push(name);
      const person = people.get(name);
      for (const child of person.children) dfs(child);
    };
    dfs(kingName);
    return order;
  };
  const peopleSnapshot = () => [...people.values()].map((person) => ({
    name: person.name,
    parent: person.parent,
    children: [...person.children],
    depth: person.depth,
    birthOrder: person.birthOrder,
    dead: dead.has(person.name),
  }));
  const operationLabels = operations.map((operation) => operation.type === "birth"
    ? `birth(${operation.parent}, ${operation.child})`
    : operation.type === "death"
      ? `death(${operation.name})`
      : "getInheritanceOrder()");

  const push = ({ title, line, note, phase, opIndex = -1, activeName = null, newbornName = null, visited = [], stack = [], order = null, final = false, vars = [] }) => {
    const shownOrder = order === null ? currentOrder() : [...order];
    steps.push({
      title,
      arr: [],
      highlight: [],
      mark: [],
      codeLines: [line],
      vars: [
        { name: "dead", value: `{${[...dead].join(", ")}}` },
        { name: "order", value: JSON.stringify(shownOrder) },
        ...vars,
      ],
      note,
      final,
      throne1600View: {
        kingName,
        nodes: peopleSnapshot(),
        operations: operationLabels,
        activeOpIndex: opIndex,
        completedOps: Math.max(0, opIndex),
        phase,
        activeName,
        newbornName,
        visited: [...visited],
        stack: [...stack],
        order: shownOrder,
        orderIsPartial: order !== null && ["query-start", "visit", "alive-check", "append", "skip", "child", "recurse"].includes(phase),
        queryOutputs: queryOutputs.map((output) => [...output]),
      },
    });
  };

  push({
    title: { vi: `Lưu king = '${kingName}'`, en: `Store king = '${kingName}'` },
    line: 5,
    phase: "constructor",
    activeName: kingName,
    note: { vi: "Nhà vua là gốc của cây gia phả và luôn đứng đầu phép duyệt preorder.", en: "The king is the family-tree root and always starts the preorder traversal." },
    vars: [{ name: "king", value: kingName }],
  });
  push({
    title: { vi: "Tạo children = defaultdict(list)", en: "Create children = defaultdict(list)" },
    line: 6,
    phase: "constructor",
    activeName: kingName,
    note: { vi: "Danh sách con giữ đúng thứ tự sinh: con lớn tuổi đứng trước.", en: "Each child list preserves birth order: older children come first." },
  });
  push({
    title: { vi: "Tạo dead = set()", en: "Create dead = set()" },
    line: 7,
    phase: "constructor",
    activeName: kingName,
    note: { vi: "Người mất chỉ bị đánh dấu; họ và hậu duệ vẫn nằm trong cây.", en: "A death only marks the person; they and their descendants stay in the tree." },
  });

  for (let opIndex = 0; opIndex < operations.length; opIndex++) {
    const operation = operations[opIndex];
    if (operation.type === "birth") {
      const parent = people.get(operation.parent);
      if (!parent) throw new Error(`Unknown parent: ${operation.parent}`);
      if (dead.has(operation.parent)) throw new Error(`Parent is not alive: ${operation.parent}`);
      if (!/^[a-z]{1,15}$/.test(operation.child)) throw new Error(`Invalid child name: ${operation.child}`);
      if (people.has(operation.child)) throw new Error(`Duplicate person: ${operation.child}`);

      push({
        title: { vi: `birth('${operation.parent}', '${operation.child}')`, en: `birth('${operation.parent}', '${operation.child}')` },
        line: 9,
        phase: "birth-call",
        opIndex,
        activeName: operation.parent,
        note: { vi: `Tìm ${operation.parent} trong cây; con mới sẽ được thêm cuối danh sách children để giữ thứ tự tuổi.`, en: `Find ${operation.parent}; the new child is appended to preserve sibling age order.` },
      });
      createPerson(operation.child, operation.parent);
      push({
        title: { vi: `Thêm '${operation.child}' sau các con hiện có`, en: `Append '${operation.child}' after existing children` },
        line: 10,
        phase: "birth-add",
        opIndex,
        activeName: operation.parent,
        newbornName: operation.child,
        note: { vi: `${operation.child} trở thành con thứ ${parent.children.length} của ${operation.parent}.`, en: `${operation.child} becomes child ${parent.children.length} of ${operation.parent}.` },
        vars: [{ name: `children[${operation.parent}]`, value: JSON.stringify(parent.children) }],
      });
      continue;
    }

    if (operation.type === "death") {
      if (!people.has(operation.name)) throw new Error(`Unknown person: ${operation.name}`);
      push({
        title: { vi: `death('${operation.name}')`, en: `death('${operation.name}')` },
        line: 12,
        phase: "death-call",
        opIndex,
        activeName: operation.name,
        note: { vi: "Không xóa node khỏi cây vì hậu duệ vẫn giữ vị trí kế vị của nhánh này.", en: "Do not remove the node because descendants keep this branch's place in succession." },
      });
      dead.add(operation.name);
      push({
        title: { vi: `Đánh dấu '${operation.name}' đã mất`, en: `Mark '${operation.name}' as dead` },
        line: 13,
        phase: "death-mark",
        opIndex,
        activeName: operation.name,
        note: { vi: `${operation.name} sẽ bị bỏ qua trong output, nhưng DFS vẫn đi qua các con của họ.`, en: `${operation.name} is skipped in the output, but DFS still visits their children.` },
      });
      continue;
    }

    const order = [];
    const visited = [];
    const stack = [];
    push({
      title: { vi: "getInheritanceOrder()", en: "getInheritanceOrder()" },
      line: 15,
      phase: "query-call",
      opIndex,
      note: { vi: "Tạo lại thứ tự hiện tại bằng preorder trên cây gia phả.", en: "Rebuild the current order with a preorder traversal of the family tree." },
    });
    push({
      title: { vi: "order = []", en: "order = []" },
      line: 16,
      phase: "query-start",
      opIndex,
      order,
      note: { vi: "Order sẽ nhận người còn sống ngay khi DFS thăm node của họ.", en: "Order receives each living person as soon as DFS visits their node." },
    });
    push({
      title: { vi: `dfs('${kingName}')`, en: `dfs('${kingName}')` },
      line: 24,
      phase: "recurse",
      opIndex,
      activeName: kingName,
      stack: [kingName],
      order,
      note: { vi: "Preorder luôn bắt đầu từ nhà vua.", en: "Preorder always begins at the king." },
    });

    const dfs = (name) => {
      stack.push(name);
      visited.push(name);
      push({
        title: { vi: `Vào dfs('${name}')`, en: `Enter dfs('${name}')` },
        line: 18,
        phase: "visit",
        opIndex,
        activeName: name,
        visited,
        stack,
        order,
        note: { vi: `Thăm ${name} trước rồi mới đi qua các con từ lớn đến nhỏ tuổi.`, en: `Visit ${name} before traversing children from oldest to youngest.` },
      });
      const alive = !dead.has(name);
      push({
        title: { vi: `'${name}' còn sống: ${alive}`, en: `'${name}' is alive: ${alive}` },
        line: 19,
        phase: alive ? "alive-check" : "skip",
        opIndex,
        activeName: name,
        visited,
        stack,
        order,
        note: alive
          ? { vi: "Người này được thêm vào thứ tự kế vị.", en: "This person belongs in the inheritance order." }
          : { vi: "Bỏ qua tên này trong output, nhưng vẫn phải duyệt các con.", en: "Skip this name in output, but still traverse the children." },
      });
      if (alive) {
        order.push(name);
        push({
          title: { vi: `order.append('${name}')`, en: `order.append('${name}')` },
          line: 20,
          phase: "append",
          opIndex,
          activeName: name,
          visited,
          stack,
          order,
          note: { vi: `${name} nhận hạng kế vị #${order.length}.`, en: `${name} receives succession rank #${order.length}.` },
        });
      }
      const person = people.get(name);
      for (const child of person.children) {
        push({
          title: { vi: `Con tiếp theo của ${name}: '${child}'`, en: `Next child of ${name}: '${child}'` },
          line: 21,
          phase: "child",
          opIndex,
          activeName: name,
          newbornName: child,
          visited,
          stack,
          order,
          note: { vi: "Danh sách children giữ thứ tự sinh nên DFS tự tạo đúng thứ tự kế vị.", en: "The child list preserves birth order, so DFS naturally produces the correct succession order." },
        });
        push({
          title: { vi: `dfs('${child}')`, en: `dfs('${child}')` },
          line: 22,
          phase: "recurse",
          opIndex,
          activeName: child,
          visited,
          stack: [...stack, child],
          order,
          note: { vi: `Đi hết nhánh của ${child} trước khi quay lại anh/chị/em kế tiếp.`, en: `Finish ${child}'s entire branch before returning to the next sibling.` },
        });
        dfs(child);
      }
      stack.pop();
    };
    dfs(kingName);
    results[opIndex] = [...order];
    queryOutputs.push([...order]);
    push({
      title: { vi: `return [${order.join(", ")}]`, en: `return [${order.join(", ")}]` },
      line: 25,
      phase: "query-done",
      opIndex,
      visited,
      order,
      note: { vi: "Preorder hoàn tất; người đã mất không xuất hiện nhưng nhánh con của họ vẫn giữ nguyên.", en: "Preorder is complete; dead people are absent while their descendant branches remain in place." },
      vars: [{ name: "return", value: JSON.stringify(order) }],
    });
  }

  push({
    title: { vi: "Hoàn tất toàn bộ operations", en: "All operations complete" },
    line: 25,
    phase: "done",
    opIndex: operations.length,
    note: { vi: "Cây gia phả, tập dead và các kết quả query đã được cập nhật đầy đủ.", en: "The family tree, dead set, and query results are fully updated." },
    final: true,
    vars: [{ name: "results", value: JSON.stringify(results) }],
  });
  return { original: input, operations, answer: results, steps };
}

Object.assign(module.exports, {
  1600: {
    id: 1600,
    difficulty: "medium",
    slug: "throne-inheritance",
    category: { key: "binary-tree", vi: "Cây / Thiết kế", en: "Tree / Design" },
    tags: [
      { key: "tree", vi: "Cây", en: "Tree" },
      { key: "dfs", vi: "DFS", en: "DFS" },
      { key: "design", vi: "Thiết kế", en: "Design" },
    ],
    title: { vi: "Throne Inheritance", en: "Throne Inheritance" },
    titleVi: { vi: "Thứ tự kế vị ngai vàng", en: "Throne inheritance order" },
    statement: {
      vi: "Thiết kế hệ thống gia phả hỗ trợ birth, death và trả về thứ tự kế vị hiện tại. Người đã mất bị loại khỏi kết quả nhưng hậu duệ vẫn giữ vị trí trong cây.",
      en: "Design a family tree supporting birth, death, and the current inheritance order. Dead people are excluded from the result while descendants keep their place in the tree.",
    },
    defaultInput: "birth king andy | birth king bob | birth king catherine | birth andy matthew | birth bob alex | birth bob asha | get | death bob | get",
    inputKind: "string",
    inputLabel: { vi: "Operations, ngăn cách bằng |", en: "Operations separated by |" },
    extraParams: [{ key: "kingName", type: "string", label: { vi: "Tên nhà vua", en: "King name" }, default: "king" }],
    approach: [
      { vi: "children[parent] lưu các con theo đúng thứ tự sinh. birth chỉ append vào cuối danh sách nên O(1).", en: "children[parent] stores children in birth order. birth appends to the list in O(1)." },
      { vi: "death chỉ thêm tên vào set dead; không xóa node vì hậu duệ vẫn phải được duyệt.", en: "death only adds a name to the dead set; the node stays because descendants must still be traversed." },
      { vi: "getInheritanceOrder chạy preorder DFS từ king, thêm người còn sống rồi duyệt từng nhánh con theo thứ tự sinh.", en: "getInheritanceOrder runs preorder DFS from the king, adding living people before traversing child branches in birth order." },
    ],
    complexity: {
      time: "birth O(1), death O(1), get O(n)",
      space: "O(n)",
      note: { vi: "Cây và dead set lưu tối đa n người; DFS dùng O(h) stack và output O(n).", en: "The tree and dead set store up to n people; DFS uses O(h) stack and O(n) output." },
    },
    code: [
      "from collections import defaultdict",
      "",
      "class ThroneInheritance:",
      "    def __init__(self, kingName: str):",
      "        self.king = kingName",
      "        self.children = defaultdict(list)",
      "        self.dead = set()",
      "",
      "    def birth(self, parentName: str, childName: str) -> None:",
      "        self.children[parentName].append(childName)",
      "",
      "    def death(self, name: str) -> None:",
      "        self.dead.add(name)",
      "",
      "    def getInheritanceOrder(self):",
      "        order = []",
      "",
      "        def dfs(name):",
      "            if name not in self.dead:",
      "                order.append(name)",
      "            for child in self.children[name]:",
      "                dfs(child)",
      "",
      "        dfs(self.king)",
      "        return order",
    ],
    builder: buildSteps1600,
  },
});

// ─── Tree essentials: shared, readable traces for #257/#404/#617/#572/#965/#872/#951 ───
function parseTreeEssentialsInput(input, { allowEmpty = false, minValue = -10000, maxValue = 10000, maxNodes = 31 } = {}) {
  const rawText = Array.isArray(input) ? null : String(input ?? "").trim();
  if (!Array.isArray(input) && (rawText === "" || rawText === "[]" || rawText.toLowerCase() === "null")) {
    if (allowEmpty) return null;
    throw new Error("Enter a non-empty binary tree");
  }
  const raw = Array.isArray(input)
    ? [...input]
    : rawText.replace(/^\[|\]$/g, "").split(",").map((item) => item.trim());
  const values = raw.map((item) => {
    if (item === null || String(item).trim().toLowerCase() === "null" || String(item).trim() === "") return null;
    const value = Number(item);
    if (!Number.isInteger(value) || value < minValue || value > maxValue) {
      throw new Error(`Tree values must be integers from ${minValue} to ${maxValue}, or null`);
    }
    return value;
  });
  if (!values.length || values[0] === null) {
    if (allowEmpty && values.slice(1).every((value) => value === null)) return null;
    throw new Error("The root must be an integer");
  }
  if (values.filter((value) => value !== null).length > maxNodes) {
    throw new Error(`Visualization supports up to ${maxNodes} nodes per tree`);
  }

  let nextId = 0;
  const root = { id: nextId++, val: values[0], left: null, right: null };
  const queue = [root];
  let index = 1;
  while (queue.length && index < values.length) {
    const parent = queue.shift();
    const leftValue = values[index++];
    if (leftValue !== undefined && leftValue !== null) {
      parent.left = { id: nextId++, val: leftValue, left: null, right: null };
      queue.push(parent.left);
    }
    if (index >= values.length) break;
    const rightValue = values[index++];
    if (rightValue !== null) {
      parent.right = { id: nextId++, val: rightValue, left: null, right: null };
      queue.push(parent.right);
    }
  }
  if (values.slice(index).some((value) => value !== null)) {
    throw new Error("Invalid level-order tree: a value has no parent");
  }
  return root;
}

function serializeTreeEssentials(root) {
  if (!root) return [];
  const values = [];
  const queue = [root];
  while (queue.length) {
    const node = queue.shift();
    if (!node) {
      values.push(null);
      continue;
    }
    values.push(node.val);
    queue.push(node.left, node.right);
  }
  while (values.length && values[values.length - 1] === null) values.pop();
  return values;
}

function treeEssentialsState(root, { active = [], done = [], bad = [], annotations = {} } = {}) {
  const toIds = (items) => new Set([...items].map((item) => (item && typeof item === "object" ? item.id : item)));
  const activeIds = toIds(active);
  const doneIds = toIds(done);
  const badIds = toIds(bad);
  const nodes = treeToVizNodes(root, activeIds, doneIds);
  nodes.forEach((node) => {
    if (badIds.has(node.id)) node.isPruned = true;
  });
  return { nodes, annotations: { ...annotations }, showLevels: false };
}

function treeEssentialsStep({
  problemId, mode, stages, stage, event, title, note, codeLines, panels, cards = [], sequences = [], status = "checking", statusText, mirror = null, final = false,
}) {
  return {
    title,
    arr: [],
    treeEssentialsView: {
      problemId, mode, stages, stage, event, panels, cards, sequences, status, statusText, mirror,
    },
    highlight: [],
    mark: [],
    codeLines: codeLines || [],
    vars: cards.map((card) => ({ name: card.label && card.label.en ? card.label.en : card.label, value: card.value })),
    note,
    final,
  };
}

function buildSteps257(input) {
  const root = parseTreeEssentialsInput(input, { minValue: -100, maxValue: 100 });
  const steps = [];
  const path = [];
  const pathNodes = [];
  const completed = [];
  const visited = new Set();
  const stages = [
    { vi: "Mở path", en: "Start path" }, { vi: "Đi DFS", en: "Walk DFS" },
    { vi: "Gặp leaf: lưu", en: "Leaf: save" }, { vi: "Backtrack", en: "Backtrack" },
  ];
  const panels = (active = null) => [{
    label: { vi: "CÂY VÀ ĐƯỜNG ĐANG ĐI", en: "TREE AND ACTIVE PATH" },
    caption: { vi: "xanh = path hiện tại · cam = node hiện tại", en: "green = active path · amber = current node" },
    tree: treeEssentialsState(root, { active: active ? [active] : [], done: pathNodes }),
  }];
  const sequences = () => [
    { label: { vi: "path hiện tại", en: "current path" }, values: [...path], tone: "active" },
    { label: { vi: "paths đã lưu", en: "saved paths" }, values: completed.map((item) => item.join(" → ")), tone: "done" },
  ];
  steps.push(treeEssentialsStep({
    problemId: 257, mode: "paths", stages, stage: 0, event: "intro", panels: panels(), sequences: sequences(),
    title: { vi: "Mỗi lần DFS giữ một path từ root", en: "DFS carries one path from the root" }, codeLines: [3, 4],
    cards: [{ label: { vi: "QUY TẮC LƯU", en: "SAVE RULE" }, value: "node is leaf", detail: { vi: "chỉ node không có cả hai con", en: "only a node with no children" } }],
    note: { vi: "Thêm node khi đi xuống; chỉ lưu path khi chạm lá; sau đó pop để thử nhánh khác.", en: "Append while descending; save only at a leaf; then pop to explore another branch." },
  }));
  function dfs(node) {
    if (!node) return;
    path.push(node.val);
    pathNodes.push(node);
    steps.push(treeEssentialsStep({
      problemId: 257, mode: "paths", stages, stage: 1, event: "visit", panels: panels(node), sequences: sequences(),
      title: { vi: `Thêm ${node.val} vào path`, en: `Append ${node.val} to path` }, codeLines: [5],
      cards: [{ label: { vi: "NODE", en: "NODE" }, value: node.val }, { label: { vi: "ĐỘ DÀI PATH", en: "PATH LENGTH" }, value: path.length }],
      note: { vi: `Path hiện tại là ${path.join(" → ")}.`, en: `The current path is ${path.join(" → ")}.` },
    }));
    if (!node.left && !node.right) {
      completed.push([...path]);
      visited.add(node.id);
      steps.push(treeEssentialsStep({
        problemId: 257, mode: "paths", stages, stage: 2, event: "save", panels: panels(node), sequences: sequences(), status: "match",
        statusText: { vi: "Đã lưu một root-to-leaf path", en: "Saved one root-to-leaf path" },
        title: { vi: `Leaf ${node.val} → lưu path`, en: `Leaf ${node.val} → save path` }, codeLines: [6, 7],
        cards: [{ label: { vi: "PATH MỚI", en: "NEW PATH" }, value: path.join(" → "), tone: "success" }, { label: { vi: "TỔNG PATHS", en: "PATH COUNT" }, value: completed.length }],
        note: { vi: "Đây là leaf nên path từ root tới node này là một đáp án hoàn chỉnh.", en: "This is a leaf, so the path from root to this node is a complete answer." },
      }));
    } else {
      dfs(node.left);
      dfs(node.right);
    }
    path.pop();
    pathNodes.pop();
    visited.add(node.id);
    steps.push(treeEssentialsStep({
      problemId: 257, mode: "paths", stages, stage: 3, event: "backtrack", panels: panels(path.length ? null : node), sequences: sequences(),
      title: { vi: `Rời ${node.val} → pop khỏi path`, en: `Leave ${node.val} → pop from path` }, codeLines: [11],
      cards: [{ label: { vi: "ĐÃ POP", en: "POPPED" }, value: node.val }, { label: { vi: "QUAY LẠI PATH", en: "RESTORED PATH" }, value: path.length ? path.join(" → ") : "∅" }],
      note: { vi: "Backtrack khôi phục path đúng cho nhánh kế tiếp.", en: "Backtracking restores the correct path for the next branch." },
    }));
  }
  dfs(root);
  steps.push(treeEssentialsStep({
    problemId: 257, mode: "paths", stages, stage: 3, event: "done",
    panels: [{ label: { vi: "MỌI ROOT-TO-LEAF PATH", en: "ALL ROOT-TO-LEAF PATHS" }, caption: { vi: "tất cả node đã được duyệt", en: "every node has been visited" }, tree: treeEssentialsState(root, { done: visited }) }],
    sequences: sequences(), status: "match", statusText: { vi: "Hoàn tất", en: "Complete" }, final: true,
    title: { vi: `Tìm được ${completed.length} path`, en: `Found ${completed.length} path(s)` }, codeLines: [13],
    cards: [{ label: { vi: "ĐÁP ÁN", en: "ANSWER" }, value: JSON.stringify(completed.map((item) => item.join("->"))), tone: "success" }],
    note: { vi: "Mỗi path kết thúc đúng tại một leaf.", en: "Every saved path ends at exactly one leaf." },
  }));
  return { input, answer: completed.map((item) => item.join("->")), steps };
}

function buildSteps404(input) {
  const root = parseTreeEssentialsInput(input, { minValue: -1000, maxValue: 1000 });
  const steps = [];
  const checked = new Set();
  const leftLeaves = new Set();
  let total = 0;
  const stages = [
    { vi: "Duyệt DFS", en: "Walk DFS" }, { vi: "Kiểm tra leaf", en: "Check leaf" },
    { vi: "Cộng left leaf", en: "Add left leaf" }, { vi: "Kết quả", en: "Result" },
  ];
  const makePanels = (active = null, bad = []) => [{
    label: { vi: "LEFT LEAF NẰM Ở ĐÂU?", en: "WHERE ARE THE LEFT LEAVES?" },
    caption: { vi: "phải vừa là con trái, vừa không có con", en: "must be a left child and have no children" },
    tree: treeEssentialsState(root, { active: active ? [active] : [], done: leftLeaves, bad }),
  }];
  const makeSequences = () => [{ label: { vi: "left leaves đã tìm", en: "left leaves found" }, values: [...leftLeaves].map((id) => {
    let found = null;
    (function find(node) { if (!node || found) return; if (node.id === id) found = node.val; else { find(node.left); find(node.right); } })(root);
    return found;
  }), tone: "done" }];
  steps.push(treeEssentialsStep({
    problemId: 404, mode: "left-leaves", stages, stage: 0, event: "intro", panels: makePanels(), sequences: makeSequences(),
    title: { vi: "Mang theo hướng đi vào node", en: "Carry the incoming side" }, codeLines: [3],
    cards: [{ label: { vi: "ĐIỀU KIỆN", en: "CONDITION" }, value: "is_left AND is_leaf" }, { label: { vi: "SUM", en: "SUM" }, value: total }],
    note: { vi: "Một leaf ở bên phải không được cộng; node bên trái nhưng còn con cũng không được cộng.", en: "A right leaf does not count; a left child with children does not count either." },
  }));
  function dfs(node, isLeft) {
    if (!node) return;
    const isLeaf = !node.left && !node.right;
    const qualifies = isLeft && isLeaf;
    steps.push(treeEssentialsStep({
      problemId: 404, mode: "left-leaves", stages, stage: isLeaf ? 1 : 0, event: "check", panels: makePanels(node, isLeaf && !qualifies ? [node] : []), sequences: makeSequences(),
      title: { vi: `Node ${node.val}: ${isLeft ? "con trái" : "không phải con trái"}${isLeaf ? " + leaf" : " + còn con"}`, en: `Node ${node.val}: ${isLeft ? "left child" : "not a left child"}${isLeaf ? " + leaf" : " + has children"}` },
      codeLines: [6], status: qualifies ? "match" : isLeaf ? "mismatch" : "checking",
      statusText: qualifies ? { vi: "Đây là left leaf", en: "This is a left leaf" } : isLeaf ? { vi: "Leaf nhưng không nằm bên trái", en: "A leaf, but not on the left" } : { vi: "Tiếp tục xuống các con", en: "Continue to its children" },
      cards: [
        { label: { vi: "is_left", en: "is_left" }, value: isLeft }, { label: { vi: "is_leaf", en: "is_leaf" }, value: isLeaf },
        { label: { vi: "ĐÓNG GÓP", en: "CONTRIBUTION" }, value: qualifies ? `+${node.val}` : "+0", tone: qualifies ? "success" : "neutral" },
      ],
      note: qualifies
        ? { vi: `Node ${node.val} thỏa cả hai điều kiện nên được cộng.`, en: `Node ${node.val} satisfies both conditions, so add it.` }
        : { vi: "Thiếu ít nhất một điều kiện nên đóng góp 0.", en: "At least one condition is missing, so the contribution is 0." },
    }));
    if (qualifies) {
      total += node.val;
      leftLeaves.add(node.id);
      checked.add(node.id);
      steps.push(treeEssentialsStep({
        problemId: 404, mode: "left-leaves", stages, stage: 2, event: "add", panels: makePanels(node), sequences: makeSequences(), status: "match",
        title: { vi: `Cộng ${node.val} vào tổng`, en: `Add ${node.val} to the sum` }, codeLines: [7],
        cards: [{ label: { vi: "PHÉP CỘNG", en: "ADDITION" }, value: `${total - node.val} + ${node.val} = ${total}`, tone: "success" }],
        note: { vi: `Tổng left leaves hiện tại là ${total}.`, en: `The running left-leaf sum is now ${total}.` },
      }));
    }
    checked.add(node.id);
    dfs(node.left, true);
    dfs(node.right, false);
  }
  dfs(root, false);
  steps.push(treeEssentialsStep({
    problemId: 404, mode: "left-leaves", stages, stage: 3, event: "done", panels: makePanels(), sequences: makeSequences(), status: "match", statusText: { vi: "Hoàn tất", en: "Complete" }, final: true,
    title: { vi: `Tổng các left leaves = ${total}`, en: `Sum of left leaves = ${total}` }, codeLines: [10],
    cards: [{ label: { vi: "ĐÁP ÁN", en: "ANSWER" }, value: total, tone: "success" }],
    note: { vi: "Chỉ các leaf là con trái trực tiếp của cha mới xuất hiện trong tổng.", en: "Only leaves that are a parent's direct left child appear in the sum." },
  }));
  return { input, answer: total, steps };
}

function buildSteps617(input, params) {
  const root1 = parseTreeEssentialsInput(input, { allowEmpty: true });
  const root2 = parseTreeEssentialsInput(params?.root2 ?? "", { allowEmpty: true });
  const steps = [];
  const done1 = new Set(), done2 = new Set(), doneResult = new Set();
  let resultRoot = null;
  let nextId = 0;
  const stages = [
    { vi: "Ghép cặp node", en: "Pair nodes" }, { vi: "Cộng / lấy node", en: "Add / take node" },
    { vi: "Ghép hai nhánh", en: "Merge children" }, { vi: "Cây kết quả", en: "Result tree" },
  ];
  const panels = (a = null, b = null, result = null) => [
    { label: "root1", caption: { vi: "cây thứ nhất", en: "first tree" }, tree: treeEssentialsState(root1, { active: a ? [a] : [], done: done1 }) },
    { label: "root2", caption: { vi: "cây thứ hai", en: "second tree" }, tree: treeEssentialsState(root2, { active: b ? [b] : [], done: done2 }) },
    { label: { vi: "MERGED", en: "MERGED" }, caption: { vi: "được tạo dần", en: "built step by step" }, tree: treeEssentialsState(resultRoot, { active: result ? [result] : [], done: doneResult }) },
  ];
  steps.push(treeEssentialsStep({
    problemId: 617, mode: "merge", stages, stage: 0, event: "intro", panels: panels(),
    title: { vi: "Đặt hai cây chồng lên nhau", en: "Overlay the two trees" }, codeLines: [3, 5],
    cards: [{ label: { vi: "QUY TẮC", en: "RULE" }, value: "a + b" }, { label: { vi: "NẾU MỘT BÊN NULL", en: "IF ONE SIDE IS NULL" }, value: "0 + value" }],
    note: { vi: "Hai node cùng vị trí được cộng; nếu chỉ một node tồn tại thì giữ giá trị node đó.", en: "Add overlapping nodes; if only one node exists, keep that node's value." },
  }));
  function merge(a, b, path, parent = null, side = null) {
    if (!a && !b) return null;
    const leftValue = a ? a.val : 0;
    const rightValue = b ? b.val : 0;
    const node = { id: nextId++, val: leftValue + rightValue, left: null, right: null };
    if (parent && side) parent[side] = node;
    else resultRoot = node;
    if (a) done1.add(a.id);
    if (b) done2.add(b.id);
    steps.push(treeEssentialsStep({
      problemId: 617, mode: "merge", stages, stage: 1, event: "combine", panels: panels(a, b, node), status: "match",
      title: { vi: `Vị trí ${path}: ${leftValue} + ${rightValue} = ${node.val}`, en: `At ${path}: ${leftValue} + ${rightValue} = ${node.val}` }, codeLines: [6],
      cards: [{ label: { vi: "VỊ TRÍ", en: "PATH" }, value: path }, { label: { vi: "PHÉP GHÉP", en: "MERGE" }, value: `${leftValue} + ${rightValue} = ${node.val}`, tone: "success" }],
      note: { vi: "Tạo node kết quả trước, rồi đệ quy ghép con trái và con phải.", en: "Create the result node first, then recursively merge its left and right children." },
    }));
    node.left = merge(a && a.left, b && b.left, `${path}.left`, node, "left");
    node.right = merge(a && a.right, b && b.right, `${path}.right`, node, "right");
    doneResult.add(node.id);
    steps.push(treeEssentialsStep({
      problemId: 617, mode: "merge", stages, stage: 2, event: "return", panels: panels(null, null, node), status: "match",
      title: { vi: `Subtree ${path} đã ghép xong`, en: `Merged subtree ${path}` }, codeLines: [7, 8, 9],
      cards: [{ label: { vi: "NODE TRẢ VỀ", en: "RETURN NODE" }, value: node.val }, { label: { vi: "SUBTREE", en: "SUBTREE" }, value: JSON.stringify(serializeTreeEssentials(node)) }],
      note: { vi: "Cả hai nhánh con đã sẵn sàng; trả node này lên lời gọi cha.", en: "Both child branches are ready; return this node to its parent call." },
    }));
    return node;
  }
  resultRoot = merge(root1, root2, "root");
  const answer = serializeTreeEssentials(resultRoot);
  steps.push(treeEssentialsStep({
    problemId: 617, mode: "merge", stages, stage: 3, event: "done", panels: panels(), status: "match", statusText: { vi: "Cây mới hoàn tất", en: "New tree complete" }, final: true,
    title: { vi: "Hoàn tất cây merged", en: "Merged tree complete" }, codeLines: [10],
    cards: [{ label: { vi: "ĐÁP ÁN LEVEL-ORDER", en: "LEVEL-ORDER ANSWER" }, value: JSON.stringify(answer), tone: "success" }],
    note: { vi: "Mỗi vị trí trong cây kết quả là tổng của hai node chồng lên nhau, coi null là 0.", en: "Every result position is the sum of the overlapping nodes, treating null as 0." },
  }));
  return { input, root2: params?.root2, answer, steps };
}

function buildSteps572(input, params) {
  const root = parseTreeEssentialsInput(input);
  const subRoot = parseTreeEssentialsInput(params?.subRoot ?? "");
  const candidates = [];
  (function preorder(node) { if (!node) return; candidates.push(node); preorder(node.left); preorder(node.right); })(root);
  const steps = [];
  const rejected = new Set();
  let attemptRoot = null;
  let matchedA = new Set(), matchedB = new Set(), badA = new Set(), badB = new Set();
  let found = false;
  const stages = [
    { vi: "Chọn candidate", en: "Choose candidate" }, { vi: "So cấu trúc", en: "Compare shape" },
    { vi: "So giá trị", en: "Compare values" }, { vi: "Kết luận", en: "Conclusion" },
  ];
  const panels = (a = null, b = null) => [
    { label: { vi: "ROOT · thử từng node", en: "ROOT · TRY EACH NODE" }, caption: { vi: "đỏ = candidate đã loại", en: "red = rejected candidate" }, tree: treeEssentialsState(root, { active: a ? [a] : attemptRoot ? [attemptRoot] : [], done: matchedA, bad: new Set([...rejected, ...badA]) }) },
    { label: "subRoot", caption: { vi: "phải khớp toàn bộ", en: "must match completely" }, tree: treeEssentialsState(subRoot, { active: b ? [b] : [], done: matchedB, bad: badB }) },
  ];
  steps.push(treeEssentialsStep({
    problemId: 572, mode: "subtree", stages, stage: 0, event: "intro", panels: panels(),
    title: { vi: "Mỗi node của root là một candidate", en: "Every root node is a candidate" }, codeLines: [3, 4],
    cards: [{ label: { vi: "BƯỚC 1", en: "STEP 1" }, value: "scan root" }, { label: { vi: "BƯỚC 2", en: "STEP 2" }, value: "sameTree(candidate, subRoot)" }],
    note: { vi: "Chỉ candidate có cùng giá trị gốc mới có cơ hội; sau đó toàn bộ cấu trúc và giá trị phải khớp.", en: "Only a candidate with the same root value can work; then every shape and value must match." },
  }));
  function sameTree(a, b, path) {
    if (!a && !b) return true;
    if (!a || !b) {
      if (a) badA.add(a.id);
      if (b) badB.add(b.id);
      steps.push(treeEssentialsStep({
        problemId: 572, mode: "subtree", stages, stage: 1, event: "shape-mismatch", panels: panels(a, b), status: "mismatch",
        title: { vi: `Khác cấu trúc tại ${path}`, en: `Shape mismatch at ${path}` }, codeLines: [9, 10],
        cards: [{ label: "root", value: a ? a.val : "None" }, { label: "subRoot", value: b ? b.val : "None" }, { label: { vi: "KẾT QUẢ CẶP", en: "PAIR RESULT" }, value: false, tone: "danger" }],
        note: { vi: "Một bên có node còn bên kia là None nên hai subtree không thể giống nhau.", en: "One side has a node while the other is None, so the subtrees cannot match." },
      }));
      return false;
    }
    if (a.val !== b.val) {
      badA.add(a.id); badB.add(b.id);
      steps.push(treeEssentialsStep({
        problemId: 572, mode: "subtree", stages, stage: 2, event: "value-mismatch", panels: panels(a, b), status: "mismatch",
        title: { vi: `${a.val} ≠ ${b.val} tại ${path}`, en: `${a.val} ≠ ${b.val} at ${path}` }, codeLines: [11, 12],
        cards: [{ label: "root", value: a.val }, { label: "subRoot", value: b.val }, { label: { vi: "SO SÁNH", en: "COMPARE" }, value: `${a.val} ≠ ${b.val}`, tone: "danger" }],
        note: { vi: "Giá trị khác nhau nên loại candidate hiện tại.", en: "Different values reject the current candidate." },
      }));
      return false;
    }
    matchedA.add(a.id); matchedB.add(b.id);
    steps.push(treeEssentialsStep({
      problemId: 572, mode: "subtree", stages, stage: 2, event: "match", panels: panels(a, b), status: "match",
      title: { vi: `${a.val} = ${b.val} tại ${path}`, en: `${a.val} = ${b.val} at ${path}` }, codeLines: [11, 13],
      cards: [{ label: { vi: "VỊ TRÍ TƯƠNG ĐỐI", en: "RELATIVE PATH" }, value: path }, { label: { vi: "SO SÁNH", en: "COMPARE" }, value: `${a.val} = ${b.val}`, tone: "success" }],
      note: { vi: "Cặp này khớp; tiếp tục so cả nhánh trái và nhánh phải.", en: "This pair matches; continue with both left and right branches." },
    }));
    return sameTree(a.left, b.left, `${path}.left`) && sameTree(a.right, b.right, `${path}.right`);
  }
  for (const candidate of candidates) {
    attemptRoot = candidate;
    matchedA = new Set(); matchedB = new Set(); badA = new Set(); badB = new Set();
    steps.push(treeEssentialsStep({
      problemId: 572, mode: "subtree", stages, stage: 0, event: "candidate", panels: panels(candidate, subRoot),
      title: { vi: `Thử candidate ${candidate.val}`, en: `Try candidate ${candidate.val}` }, codeLines: [4, 5],
      cards: [{ label: { vi: "CANDIDATE", en: "CANDIDATE" }, value: candidate.val }, { label: { vi: "GỐC CẦN KHỚP", en: "TARGET ROOT" }, value: subRoot.val }],
      note: { vi: "Gọi sameTree từ candidate này với toàn bộ subRoot.", en: "Call sameTree from this candidate against the entire subRoot." },
    }));
    if (sameTree(candidate, subRoot, "root")) { found = true; break; }
    rejected.add(candidate.id);
  }
  steps.push(treeEssentialsStep({
    problemId: 572, mode: "subtree", stages, stage: 3, event: "done", panels: panels(found ? attemptRoot : null, found ? subRoot : null), status: found ? "match" : "mismatch",
    statusText: found ? { vi: "Tìm thấy subtree", en: "Subtree found" } : { vi: "Không có candidate nào khớp", en: "No candidate matched" }, final: true,
    title: { vi: `Kết quả: ${found}`, en: `Result: ${found}` }, codeLines: [6],
    cards: [{ label: { vi: "ĐÁP ÁN", en: "ANSWER" }, value: found, tone: found ? "success" : "danger" }, { label: { vi: "CANDIDATES ĐÃ THỬ", en: "CANDIDATES TRIED" }, value: found ? rejected.size + 1 : rejected.size }],
    note: found
      ? { vi: "Một candidate khớp toàn bộ cấu trúc và giá trị của subRoot.", en: "One candidate matches the complete structure and values of subRoot." }
      : { vi: "Mọi candidate đều sai cấu trúc hoặc sai ít nhất một giá trị.", en: "Every candidate has a shape mismatch or at least one different value." },
  }));
  return { input, subRoot: params?.subRoot, answer: found, steps };
}

function buildSteps965(input) {
  const root = parseTreeEssentialsInput(input, { minValue: 0, maxValue: 99 });
  const steps = [];
  const checked = new Set();
  const bad = new Set();
  const target = root.val;
  let answer = true;
  const stages = [
    { vi: "Chọn giá trị gốc", en: "Choose root value" }, { vi: "Duyệt từng node", en: "Check each node" },
    { vi: "Dừng khi khác", en: "Stop on mismatch" }, { vi: "Kết luận", en: "Conclusion" },
  ];
  const panels = (active = null) => [{
    label: { vi: `MỌI NODE PHẢI BẰNG ${target}`, en: `EVERY NODE MUST EQUAL ${target}` },
    caption: { vi: "xanh = đã khớp · đỏ = khác", en: "green = matched · red = different" },
    tree: treeEssentialsState(root, { active: active ? [active] : [], done: checked, bad }),
  }];
  steps.push(treeEssentialsStep({
    problemId: 965, mode: "unival", stages, stage: 0, event: "intro", panels: panels(),
    title: { vi: `Dùng giá trị root ${target} làm chuẩn`, en: `Use root value ${target} as the target` }, codeLines: [3],
    cards: [{ label: { vi: "TARGET", en: "TARGET" }, value: target }, { label: { vi: "QUY TẮC", en: "RULE" }, value: "node.val == target" }],
    note: { vi: "Chỉ cần gặp một node khác target là có thể trả False ngay.", en: "The first node different from target lets us return False immediately." },
  }));
  function dfs(node) {
    if (!node || !answer) return;
    const match = node.val === target;
    if (match) checked.add(node.id); else { bad.add(node.id); answer = false; }
    steps.push(treeEssentialsStep({
      problemId: 965, mode: "unival", stages, stage: match ? 1 : 2, event: match ? "match" : "mismatch", panels: panels(node), status: match ? "match" : "mismatch",
      title: { vi: `${node.val} ${match ? "=" : "≠"} ${target}`, en: `${node.val} ${match ? "=" : "≠"} ${target}` }, codeLines: match ? [7, 9] : [7, 8],
      cards: [{ label: { vi: "NODE", en: "NODE" }, value: node.val }, { label: { vi: "TARGET", en: "TARGET" }, value: target }, { label: { vi: "KẾT QUẢ", en: "RESULT" }, value: match, tone: match ? "success" : "danger" }],
      note: match
        ? { vi: "Node này khớp; tiếp tục DFS.", en: "This node matches; keep walking." }
        : { vi: "Node khác giá trị gốc nên cây không phải uni-valued; dừng sớm.", en: "This node differs from the root value, so the tree is not uni-valued; stop early." },
    }));
    dfs(node.left);
    dfs(node.right);
  }
  dfs(root);
  steps.push(treeEssentialsStep({
    problemId: 965, mode: "unival", stages, stage: 3, event: "done", panels: panels(), status: answer ? "match" : "mismatch", final: true,
    statusText: answer ? { vi: "Mọi node đều giống nhau", en: "Every node has the same value" } : { vi: "Có node khác target", en: "A node differs from target" },
    title: { vi: `Kết quả: ${answer}`, en: `Result: ${answer}` }, codeLines: [8],
    cards: [{ label: { vi: "ĐÁP ÁN", en: "ANSWER" }, value: answer, tone: answer ? "success" : "danger" }, { label: { vi: "NODE ĐÃ KIỂM TRA", en: "NODES CHECKED" }, value: checked.size + bad.size }],
    note: answer
      ? { vi: `Tất cả node đều có giá trị ${target}.`, en: `Every node has value ${target}.` }
      : { vi: "DFS dừng ngay tại mismatch đầu tiên.", en: "DFS stopped at the first mismatch." },
  }));
  return { input, answer, steps };
}

function buildSteps872(input, params) {
  const root1 = parseTreeEssentialsInput(input, { minValue: 0, maxValue: 200 });
  const root2 = parseTreeEssentialsInput(params?.root2 ?? "", { minValue: 0, maxValue: 200 });
  const steps = [];
  const leaves1 = [], leaves2 = [];
  const visited1 = new Set(), visited2 = new Set();
  let current1 = null, current2 = null;
  const stages = [
    { vi: "Lấy leaves cây 1", en: "Collect tree 1" }, { vi: "Lấy leaves cây 2", en: "Collect tree 2" },
    { vi: "So sequence", en: "Compare sequences" }, { vi: "Kết luận", en: "Conclusion" },
  ];
  const panels = () => [
    { label: "root1", caption: { vi: "đọc leaf từ trái sang phải", en: "read leaves left to right" }, tree: treeEssentialsState(root1, { active: current1 ? [current1] : [], done: visited1 }) },
    { label: "root2", caption: { vi: "đọc leaf từ trái sang phải", en: "read leaves left to right" }, tree: treeEssentialsState(root2, { active: current2 ? [current2] : [], done: visited2 }) },
  ];
  const sequences = (activeIndex = null) => [
    { label: { vi: "leaf sequence 1", en: "leaf sequence 1" }, values: [...leaves1], activeIndex, tone: "first" },
    { label: { vi: "leaf sequence 2", en: "leaf sequence 2" }, values: [...leaves2], activeIndex, tone: "second" },
  ];
  steps.push(treeEssentialsStep({
    problemId: 872, mode: "leaf-sequence", stages, stage: 0, event: "intro", panels: panels(), sequences: sequences(),
    title: { vi: "Chỉ ghi lại leaf, theo thứ tự trái → phải", en: "Record only leaves, from left → right" }, codeLines: [3, 4],
    cards: [{ label: { vi: "BỎ QUA", en: "IGNORE" }, value: "internal nodes" }, { label: { vi: "SO SÁNH", en: "COMPARE" }, value: "leaf sequence 1 == 2" }],
    note: { vi: "Hình dạng hai cây có thể khác; chỉ dãy giá trị tại lá cần giống hệt nhau.", en: "The tree shapes may differ; only their leaf-value sequences must be identical." },
  }));
  function collect(node, which) {
    if (!node) return;
    if (which === 1) current1 = node; else current2 = node;
    const leaves = which === 1 ? leaves1 : leaves2;
    const visited = which === 1 ? visited1 : visited2;
    const isLeaf = !node.left && !node.right;
    if (isLeaf) leaves.push(node.val);
    steps.push(treeEssentialsStep({
      problemId: 872, mode: "leaf-sequence", stages, stage: which - 1, event: isLeaf ? "leaf" : "walk", panels: panels(), sequences: sequences(), status: isLeaf ? "match" : "checking",
      title: isLeaf ? { vi: `Cây ${which}: gặp leaf ${node.val}`, en: `Tree ${which}: found leaf ${node.val}` } : { vi: `Cây ${which}: đi qua node ${node.val}`, en: `Tree ${which}: walk through node ${node.val}` },
      codeLines: isLeaf ? [5, 6] : [7, 8],
      cards: [{ label: { vi: "CÂY", en: "TREE" }, value: `root${which}` }, { label: { vi: "NODE", en: "NODE" }, value: node.val }, { label: { vi: "LÀ LEAF?", en: "IS LEAF?" }, value: isLeaf, tone: isLeaf ? "success" : "neutral" }],
      note: isLeaf
        ? { vi: `Append ${node.val} vào cuối sequence ${which}.`, en: `Append ${node.val} to sequence ${which}.` }
        : { vi: "Node còn con nên không thuộc leaf sequence; tiếp tục đi trái trước.", en: "This node has children, so it is not in the leaf sequence; continue left first." },
    }));
    visited.add(node.id);
    collect(node.left, which);
    collect(node.right, which);
  }
  collect(root1, 1); current1 = null;
  collect(root2, 2); current2 = null;
  const length = Math.max(leaves1.length, leaves2.length);
  let answer = leaves1.length === leaves2.length;
  for (let index = 0; index < length; index++) {
    const a = leaves1[index];
    const b = leaves2[index];
    const match = a === b;
    if (!match) answer = false;
    steps.push(treeEssentialsStep({
      problemId: 872, mode: "leaf-sequence", stages, stage: 2, event: "compare", panels: panels(), sequences: sequences(index), status: match ? "match" : "mismatch",
      title: { vi: `Vị trí ${index}: ${a ?? "∅"} ${match ? "=" : "≠"} ${b ?? "∅"}`, en: `Index ${index}: ${a ?? "∅"} ${match ? "=" : "≠"} ${b ?? "∅"}` }, codeLines: [13],
      cards: [{ label: { vi: "INDEX", en: "INDEX" }, value: index }, { label: "root1", value: a ?? "∅" }, { label: "root2", value: b ?? "∅" }, { label: { vi: "KHỚP?", en: "MATCH?" }, value: match, tone: match ? "success" : "danger" }],
      note: match
        ? { vi: "Hai leaf ở cùng vị trí khớp nhau.", en: "The leaves at this position match." }
        : { vi: "Một vị trí khác nhau là đủ để kết luận hai cây không leaf-similar.", en: "One different position is enough to prove the trees are not leaf-similar." },
    }));
  }
  steps.push(treeEssentialsStep({
    problemId: 872, mode: "leaf-sequence", stages, stage: 3, event: "done", panels: panels(), sequences: sequences(), status: answer ? "match" : "mismatch", final: true,
    title: { vi: `Hai leaf sequence ${answer ? "giống nhau" : "khác nhau"}`, en: `The leaf sequences are ${answer ? "identical" : "different"}` }, codeLines: [13],
    cards: [{ label: { vi: "ĐÁP ÁN", en: "ANSWER" }, value: answer, tone: answer ? "success" : "danger" }, { label: { vi: "SỐ LEAVES", en: "LEAF COUNTS" }, value: `${leaves1.length} / ${leaves2.length}` }],
    note: answer
      ? { vi: "Cùng số leaf và mọi giá trị cùng vị trí đều bằng nhau.", en: "The counts match and every value at the same position is equal." }
      : { vi: "Hai dãy khác độ dài hoặc khác ít nhất một giá trị.", en: "The sequences differ in length or at least one value." },
  }));
  return { input, root2: params?.root2, answer, steps };
}

function buildSteps951(input, params) {
  const root1 = parseTreeEssentialsInput(input, { allowEmpty: true, minValue: 0, maxValue: 99 });
  const root2 = parseTreeEssentialsInput(params?.root2 ?? "", { allowEmpty: true, minValue: 0, maxValue: 99 });
  const steps = [];
  const matched1 = new Set(), matched2 = new Set(), bad1 = new Set(), bad2 = new Set();
  const stages = [
    { vi: "So node hiện tại", en: "Compare nodes" }, { vi: "Xem hướng con", en: "Inspect children" },
    { vi: "Giữ / flip", en: "Keep / flip" }, { vi: "Kết luận", en: "Conclusion" },
  ];
  const panels = (a = null, b = null) => [
    { label: "root1", caption: { vi: "cây cần biến đổi", en: "tree that may be flipped" }, tree: treeEssentialsState(root1, { active: a ? [a] : [], done: matched1, bad: bad1 }) },
    { label: "root2", caption: { vi: "cây mục tiêu", en: "target tree" }, tree: treeEssentialsState(root2, { active: b ? [b] : [], done: matched2, bad: bad2 }) },
  ];
  const nodeValue = (node) => node ? node.val : "∅";
  steps.push(treeEssentialsStep({
    problemId: 951, mode: "flip-equiv", stages, stage: 0, event: "intro", panels: panels(),
    title: { vi: "Tại mỗi node: giữ hướng hoặc flip hai con", en: "At each node: keep or flip its children" }, codeLines: [3, 4],
    cards: [{ label: { vi: "KHÔNG FLIP", en: "NO FLIP" }, value: "L↔L, R↔R" }, { label: "FLIP", value: "L↔R, R↔L" }],
    note: { vi: "Giá trị node hiện tại phải bằng nhau trước; sau đó chọn cách ghép hai nhánh con.", en: "Current node values must match first; then choose how to pair their child branches." },
  }));
  function compare(a, b, path) {
    if (!a && !b) return true;
    if (!a || !b || a.val !== b.val) {
      if (a) bad1.add(a.id);
      if (b) bad2.add(b.id);
      steps.push(treeEssentialsStep({
        problemId: 951, mode: "flip-equiv", stages, stage: 0, event: "mismatch", panels: panels(a, b), status: "mismatch",
        title: { vi: `Cặp ${path} không khớp`, en: `Pair ${path} does not match` }, codeLines: [3, 4],
        cards: [{ label: "root1", value: nodeValue(a) }, { label: "root2", value: nodeValue(b) }, { label: { vi: "KẾT QUẢ CẶP", en: "PAIR RESULT" }, value: false, tone: "danger" }],
        note: { vi: "Một bên thiếu node hoặc hai giá trị khác nhau; flip không thể sửa giá trị gốc của subtree này.", en: "One node is missing or the values differ; a flip cannot repair this subtree root." },
      }));
      return false;
    }
    matched1.add(a.id); matched2.add(b.id);
    steps.push(treeEssentialsStep({
      problemId: 951, mode: "flip-equiv", stages, stage: 0, event: "match", panels: panels(a, b), status: "match",
      title: { vi: `${a.val} = ${b.val}: so hướng hai con`, en: `${a.val} = ${b.val}: inspect child orientation` }, codeLines: [5],
      cards: [{ label: { vi: "VỊ TRÍ", en: "PATH" }, value: path }, { label: { vi: "NODE KHỚP", en: "MATCHED NODE" }, value: a.val, tone: "success" }],
      note: { vi: "Giá trị gốc khớp; giờ xác định con trái của root1 nằm bên trái hay bên phải root2.", en: "The roots match; now determine whether root1's left child appears on root2's left or right." },
    }));
    const straight = nodeValue(a.left) === nodeValue(b.left);
    const orientation = straight ? "NO FLIP · L↔L, R↔R" : "FLIP · L↔R, R↔L";
    steps.push(treeEssentialsStep({
      problemId: 951, mode: "flip-equiv", stages, stage: straight ? 1 : 2, event: straight ? "straight" : "flip", panels: panels(a, b), status: "checking",
      title: straight ? { vi: `Node ${a.val}: giữ nguyên hướng`, en: `Node ${a.val}: keep orientation` } : { vi: `Node ${a.val}: flip hai nhánh`, en: `Node ${a.val}: flip child branches` },
      codeLines: straight ? [7, 8, 9, 10] : [7, 8, 9, 11],
      cards: [
        { label: { vi: "CON TRÁI root1", en: "root1 LEFT" }, value: nodeValue(a.left) },
        { label: { vi: "CON TRÁI root2", en: "root2 LEFT" }, value: nodeValue(b.left) },
        { label: { vi: "CÁCH GHÉP", en: "PAIRING" }, value: orientation, tone: straight ? "neutral" : "warning" },
      ],
      note: straight
        ? { vi: "Hai con trái có cùng gốc nên ghép thẳng các nhánh tương ứng.", en: "The left-child roots match, so pair corresponding branches directly." }
        : { vi: "Con trái không cùng gốc; đổi chéo trái ↔ phải tại node này.", en: "The left-child roots differ; cross left ↔ right at this node." },
    }));
    if (straight) return compare(a.left, b.left, `${path}.left`) && compare(a.right, b.right, `${path}.right`);
    return compare(a.left, b.right, `${path}.left↔right`) && compare(a.right, b.left, `${path}.right↔left`);
  }
  const answer = compare(root1, root2, "root");
  steps.push(treeEssentialsStep({
    problemId: 951, mode: "flip-equiv", stages, stage: 3, event: "done", panels: panels(), status: answer ? "match" : "mismatch", final: true,
    title: { vi: `Kết quả: ${answer}`, en: `Result: ${answer}` }, codeLines: [10],
    cards: [{ label: { vi: "ĐÁP ÁN", en: "ANSWER" }, value: answer, tone: answer ? "success" : "danger" }, { label: { vi: "CẶP NODE ĐÃ KHỚP", en: "MATCHED NODE PAIRS" }, value: Math.min(matched1.size, matched2.size) }],
    note: answer
      ? { vi: "Mọi cặp subtree đều khớp sau khi giữ hoặc flip hướng phù hợp.", en: "Every subtree pair matches after keeping or flipping the appropriate orientation." }
      : { vi: "Có ít nhất một cặp subtree không thể khớp bằng phép flip.", en: "At least one subtree pair cannot be matched by flipping." },
  }));
  return { input, root2: params?.root2, answer, steps };
}

Object.assign(module.exports, {
  257: {
    id: 257, difficulty: "easy", slug: "binary-tree-paths", category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS + Backtracking", en: "DFS + Backtracking" }],
    title: { vi: "Binary Tree Paths", en: "Binary Tree Paths" }, titleVi: { vi: "Mọi đường đi từ root đến leaf", en: "All root-to-leaf paths" },
    statement: { vi: "Trả về mọi đường đi từ root đến leaf. Một leaf là node không có con.", en: "Return every root-to-leaf path. A leaf is a node with no children." },
    defaultInput: "1,2,3,null,5", inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" }, extraParams: [],
    approach: [
      { vi: "DFS mang theo path hiện tại; append node khi đi xuống.", en: "DFS carries the current path and appends each node while descending." },
      { vi: "Khi gặp leaf, chuyển path thành chuỗi và lưu vào kết quả.", en: "At a leaf, convert the path to a string and save it." },
      { vi: "Pop khi quay lui để path không lẫn node của nhánh trước.", en: "Pop while backtracking so the next branch does not inherit the previous branch's nodes." },
    ], complexity: { time: "O(n²) worst case", space: "O(h)", note: { vi: "Có thể cần O(n) để tạo mỗi chuỗi path; stack/path cao h.", en: "Creating each path string may cost O(n); stack/path height is h." } },
    code: ["class Solution:", "    def binaryTreePaths(self, root):", "        paths = []", "        def dfs(node, path):", "            path.append(str(node.val))", "            if not node.left and not node.right:", "                paths.append('->'.join(path))", "            else:", "                if node.left: dfs(node.left, path)", "                if node.right: dfs(node.right, path)", "            path.pop()", "        dfs(root, [])", "        return paths"],
    builder: buildSteps257,
  },
  404: {
    id: 404, difficulty: "easy", slug: "sum-of-left-leaves", category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS", en: "DFS" }], title: { vi: "Sum of Left Leaves", en: "Sum of Left Leaves" }, titleVi: { vi: "Tổng các leaf bên trái", en: "Sum all left leaves" },
    statement: { vi: "Trả về tổng của mọi left leaf: node vừa là con trái của cha, vừa không có con.", en: "Return the sum of every left leaf: a node that is both a left child and has no children." },
    defaultInput: "3,9,20,null,null,15,7", inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" }, extraParams: [],
    approach: [{ vi: "DFS truyền cờ is_left cho từng node.", en: "DFS passes an is_left flag to each node." }, { vi: "Chỉ cộng node.val khi is_left và node là leaf.", en: "Add node.val only when is_left and the node is a leaf." }],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi node được kiểm tra một lần; stack đệ quy cao h.", en: "Each node is checked once; the recursion stack has height h." } },
    code: ["class Solution:", "    def sumOfLeftLeaves(self, root):", "        def dfs(node, is_left):", "            if not node:", "                return 0", "            if is_left and not node.left and not node.right:", "                return node.val", "            return dfs(node.left, True) + dfs(node.right, False)", "", "        return dfs(root, False)"],
    builder: buildSteps404,
  },
  617: {
    id: 617, difficulty: "easy", slug: "merge-two-binary-trees", category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS hai cây", en: "Two-tree DFS" }], title: { vi: "Merge Two Binary Trees", en: "Merge Two Binary Trees" }, titleVi: { vi: "Ghép hai cây nhị phân", en: "Merge two binary trees" },
    statement: { vi: "Chồng hai cây từ root. Node trùng vị trí được cộng; nếu một bên null thì dùng node còn lại.", en: "Overlay two trees from their roots. Add overlapping nodes; if one side is null, use the other node." },
    defaultInput: "1,3,2,5", inputKind: "string", inputLabel: { vi: "root1 (level-order)", en: "root1 (level-order)" },
    extraParams: [{ key: "root2", type: "string", label: { vi: "root2 (level-order)", en: "root2 (level-order)" }, default: "2,1,3,null,4,null,7" }],
    approach: [{ vi: "Tại mỗi vị trí, coi null là 0 và tạo node có tổng hai giá trị.", en: "At every position, treat null as 0 and create a node with the two-value sum." }, { vi: "Đệ quy ghép cặp con trái, rồi cặp con phải.", en: "Recursively merge the left-child pair, then the right-child pair." }],
    complexity: { time: "O(n + m)", space: "O(h)", note: { vi: "Mỗi node của hai cây được chạm tối đa một lần; h là độ cao lớn hơn.", en: "Each node across both trees is touched at most once; h is the larger height." } },
    code: ["class Solution:", "    def mergeTrees(self, root1, root2):", "        if not root1 and not root2:", "            return None", "        a = root1.val if root1 else 0", "        b = root2.val if root2 else 0", "        node = TreeNode(a + b)", "        node.left = self.mergeTrees(root1.left if root1 else None, root2.left if root2 else None)", "        node.right = self.mergeTrees(root1.right if root1 else None, root2.right if root2 else None)", "        return node"],
    builder: buildSteps617,
  },
  572: {
    id: 572, difficulty: "easy", slug: "subtree-of-another-tree", category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS hai cây", en: "Two-tree DFS" }], title: { vi: "Subtree of Another Tree", en: "Subtree of Another Tree" }, titleVi: { vi: "Một cây có nằm trọn trong cây kia", en: "Is one tree a complete subtree of another" },
    statement: { vi: "Trả về True nếu tồn tại một node trong root mà toàn bộ subtree tại đó có cùng cấu trúc và giá trị với subRoot.", en: "Return True if some node in root begins a subtree with exactly the same structure and values as subRoot." },
    defaultInput: "3,4,5,1,2", inputKind: "string", inputLabel: { vi: "root (level-order)", en: "root (level-order)" },
    extraParams: [{ key: "subRoot", type: "string", label: { vi: "subRoot (level-order)", en: "subRoot (level-order)" }, default: "4,1,2" }],
    approach: [{ vi: "Duyệt từng node của root như một candidate.", en: "Visit every root node as a candidate." }, { vi: "Với mỗi candidate, sameTree kiểm tra toàn bộ cấu trúc và giá trị với subRoot.", en: "For each candidate, sameTree checks the complete shape and values against subRoot." }],
    complexity: { time: "O(mn) worst case", space: "O(h)", note: { vi: "Có thể so tối đa n node của subRoot tại mỗi trong m candidates.", en: "Up to n subRoot nodes may be compared at each of m candidates." } },
    code: ["class Solution:", "    def isSubtree(self, root, subRoot):", "        if not root:", "            return False", "        if self.same(root, subRoot):", "            return True", "        return self.isSubtree(root.left, subRoot) or self.isSubtree(root.right, subRoot)", "", "    def same(self, a, b):", "        if not a and not b:", "            return True", "        if not a or not b or a.val != b.val:", "            return False", "        return self.same(a.left, b.left) and self.same(a.right, b.right)"],
    builder: buildSteps572,
  },
  965: {
    id: 965, difficulty: "easy", slug: "univalued-binary-tree", category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS", en: "DFS" }], title: { vi: "Univalued Binary Tree", en: "Univalued Binary Tree" }, titleVi: { vi: "Mọi node có cùng giá trị", en: "Does every node have one value" },
    statement: { vi: "Cây là uni-valued khi mọi node có cùng giá trị. Trả về True nếu cây đã cho là uni-valued.", en: "A tree is uni-valued when every node has the same value. Return True if the given tree is uni-valued." },
    defaultInput: "1,1,1,1,1,null,1", inputKind: "string", inputLabel: { vi: "Tree (level-order)", en: "Tree (level-order)" }, extraParams: [],
    approach: [{ vi: "Lấy root.val làm target rồi DFS toàn cây.", en: "Use root.val as the target, then DFS the tree." }, { vi: "Nếu một node khác target, trả False ngay; nếu duyệt hết thì True.", en: "Return False at the first node different from target; reaching the end means True." }],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Duyệt tối đa mỗi node một lần, có thể dừng sớm.", en: "Visit each node at most once, with possible early exit." } },
    code: ["class Solution:", "    def isUnivalTree(self, root):", "        target = root.val", "        def dfs(node):", "            if not node:", "                return True", "            if node.val != target:", "                return False", "            return dfs(node.left) and dfs(node.right)", "        return dfs(root)"],
    builder: buildSteps965,
  },
  872: {
    id: 872, difficulty: "easy", slug: "leaf-similar-trees", category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS hai cây", en: "Two-tree DFS" }], title: { vi: "Leaf-Similar Trees", en: "Leaf-Similar Trees" }, titleVi: { vi: "Hai cây có cùng dãy leaf", en: "Do two trees share a leaf sequence" },
    statement: { vi: "Đọc giá trị các leaf từ trái sang phải ở mỗi cây. Trả về True khi hai dãy giống hệt nhau.", en: "Read each tree's leaf values from left to right. Return True when the two sequences are identical." },
    defaultInput: "3,5,1,6,2,9,8,null,null,7,4", inputKind: "string", inputLabel: { vi: "root1 (level-order)", en: "root1 (level-order)" },
    extraParams: [{ key: "root2", type: "string", label: { vi: "root2 (level-order)", en: "root2 (level-order)" }, default: "3,5,1,6,7,4,2,null,null,null,null,null,null,9,8" }],
    approach: [{ vi: "DFS trái trước để thu leaf sequence của từng cây.", en: "Use left-first DFS to collect each tree's leaf sequence." }, { vi: "So sánh hai mảng về cả độ dài lẫn từng giá trị.", en: "Compare the arrays by both length and every value." }],
    complexity: { time: "O(n + m)", space: "O(h1 + h2)", note: { vi: "Mỗi node được duyệt một lần; lưu tối đa số leaf của hai cây.", en: "Each node is visited once; store at most all leaves from both trees." } },
    code: ["class Solution:", "    def leafSimilar(self, root1, root2):", "        def leaves(root):", "            result = []", "            def dfs(node):", "                if not node.left and not node.right:", "                    result.append(node.val)", "                    return", "                if node.left: dfs(node.left)", "                if node.right: dfs(node.right)", "            dfs(root)", "            return result", "        return leaves(root1) == leaves(root2)"],
    builder: buildSteps872,
  },
  951: {
    id: 951, difficulty: "medium", slug: "flip-equivalent-binary-trees", category: TREE_CAT,
    tags: [{ key: "dfs", vi: "DFS hai cây", en: "Two-tree DFS" }], title: { vi: "Flip Equivalent Binary Trees", en: "Flip Equivalent Binary Trees" }, titleVi: { vi: "Hai cây tương đương sau các phép flip", en: "Are two trees equivalent after flips" },
    statement: { vi: "Một phép flip đổi chỗ subtree trái và phải tại một node. Trả về True nếu một số phép flip có thể làm hai cây giống nhau.", en: "A flip swaps a node's left and right subtrees. Return True if some flips can make the two trees equal." },
    defaultInput: "1,2,3,4,5,6,null,null,null,7,8", inputKind: "string", inputLabel: { vi: "root1 (level-order; [] nếu rỗng)", en: "root1 (level-order; [] for empty)" },
    extraParams: [{ key: "root2", type: "string", label: { vi: "root2 (level-order; [] nếu rỗng)", en: "root2 (level-order; [] for empty)" }, default: "1,3,2,null,6,4,5,null,null,null,null,8,7" }],
    approach: [{ vi: "Hai node hiện tại phải cùng rỗng hoặc có cùng giá trị.", en: "Current nodes must both be empty or have the same value." }, { vi: "Vì giá trị trong mỗi cây là duy nhất, nhìn gốc con trái để chọn ghép thẳng (L-L, R-R) hay flip (L-R, R-L).", en: "Because each tree has unique values, inspect the left-child root to choose straight pairing (L-L, R-R) or flipped pairing (L-R, R-L)." }],
    complexity: { time: "O(n)", space: "O(h)", note: { vi: "Mỗi cặp node được xét một lần; stack đệ quy cao h.", en: "Each node pair is checked once; the recursion stack has height h." } },
    code: ["class Solution:", "    def flipEquiv(self, root1, root2):", "        if not root1 or not root2:", "            return root1 is root2", "        if root1.val != root2.val:", "            return False", "        left1 = root1.left.val if root1.left else -1", "        left2 = root2.left.val if root2.left else -1", "        if left1 == left2:", "            return self.flipEquiv(root1.left, root2.left) and self.flipEquiv(root1.right, root2.right)", "        return self.flipEquiv(root1.left, root2.right) and self.flipEquiv(root1.right, root2.left)"],
    builder: buildSteps951,
  },
});

// Keep the BFS / level-order family in a focused module while exposing every
// entry through the existing Binary Tree catalog.
Object.assign(module.exports, require("./tree-bfs"));
