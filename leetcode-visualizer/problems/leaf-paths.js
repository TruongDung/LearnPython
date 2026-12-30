"use strict";

// These snippets run through the shared binary-tree Python tracer.
const bi = (vi, en) => ({ vi, en });
const target = (value) => [
  { key: "target", label: bi("targetSum", "targetSum"), default: value, allowNegative: true },
];
const bfs = { key: "bfs", vi: "BFS / Theo tầng", en: "BFS / Level Order" };
const dfs = { key: "dfs", vi: "DFS", en: "DFS" };

module.exports = {
  111: {
    tags: [bfs, dfs],
    extraParams: [
      {
        key: "approach",
        type: "select",
        label: bi("Cách giải", "Approach"),
        default: 1,
        options: [
          { value: 1, label: bi("BFS · Lá đầu tiên", "BFS · First leaf") },
          { value: 2, label: bi("DFS · Độ sâu hai nhánh", "DFS · Compare depths") },
        ],
      },
    ],
    complexity: {
      time: "O(n)",
      space: "O(w)",
      note: bi("w là chiều rộng lớn nhất của cây.", "w is the maximum tree width."),
    },
    complexity2: {
      time: "O(n)",
      space: "O(h)",
      note: bi("h là chiều cao của cây.", "h is the height of the tree."),
    },
    approach: [
      bi(
        "Cách 1 · Lá đầu tiên theo thứ tự BFS cho độ sâu nhỏ nhất.",
        "Approach 1 · The first leaf in BFS gives the minimum depth.",
      ),
      bi(
        "Cách 2 · Nếu thiếu một nhánh, chỉ tính nhánh có thật.",
        "Approach 2 · If one branch is missing, use the other branch.",
      ),
    ],
    code: `from collections import deque

class Solution:
    def minDepth(self, root):
        if not root:
            return 0

        queue = deque([(root, 1)])
        while queue:
            node, depth = queue.popleft()
            if not node.left and not node.right:
                return depth

            if node.left:
                queue.append((node.left, depth + 1))
            if node.right:
                queue.append((node.right, depth + 1))`.split("\n"),
    code2: `class Solution:
    def minDepth(self, root):
        def dfs(node):
            if not node:
                return 0

            left = dfs(node.left)
            right = dfs(node.right)
            if not node.left:
                return 1 + right
            if not node.right:
                return 1 + left
            return 1 + min(left, right)

        return dfs(root)`.split("\n"),
  },
  112: {
    tags: [dfs],
    extraParams: target(20),
    approach: [
      bi(
        "Trừ giá trị từng nút. Chỉ dừng thành công khi tới lá và còn lại 0.",
        "Subtract each node. Stop successfully only at a leaf with zero remaining.",
      ),
    ],
    code: `class Solution:
    def hasPathSum(self, root, targetSum):
        def dfs(node, remaining):
            if not node:
                return False

            remaining -= node.val
            if not node.left and not node.right:
                return remaining == 0

            if dfs(node.left, remaining):
                return True
            return dfs(node.right, remaining)

        return dfs(root, targetSum)`.split("\n"),
  },
  113: {
    tags: [dfs, { key: "backtracking", vi: "Quay lui", en: "Backtracking" }],
    extraParams: target(22),
    approach: [
      bi(
        "Lưu bản sao của đường đúng. Bỏ nút cuối trước khi thử nhánh khác.",
        "Save a copy of each match. Pop the last node before trying another branch.",
      ),
    ],
    code: `class Solution:
    def pathSum(self, root, targetSum):
        paths = []
        path = []

        def dfs(node, remaining):
            if not node:
                return

            path.append(node.val)
            remaining -= node.val
            if not node.left and not node.right:
                if remaining == 0:
                    paths.append(path.copy())
            else:
                dfs(node.left, remaining)
                dfs(node.right, remaining)
            path.pop()

        dfs(root, targetSum)
        return paths`.split("\n"),
  },
};
