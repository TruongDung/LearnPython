"use strict";
const { define } = require("./catalog-lesson");

// Reuse the catalog's identity-aware ListNode tracer, preserving the original input formats.
function linked(id, title, source) {
  const lesson = define(id, title, "list", [[]], [], source, { kinds: ["list"], answerKind: "list" });
  const args = (input) => {
    const values = Array.isArray(input)
      ? input
      : String(input)
          .trim()
          .replace(/^\[|\]$/g, "")
          .split(",")
          .filter(Boolean)
          .map(Number);
    if (!values.every(Number.isSafeInteger)) throw new TypeError("Use integer node values");
    return JSON.stringify([values]);
  };
  return {
    code: lesson.code,
    debugMode: "line-by-line",
    liveArgs: (input) => lesson.liveArgs(args(input)),
    builder: (input) => lesson.builder(args(input)),
  };
}
module.exports = {
  143: linked(
    143,
    "Reorder List",
    `class Solution:
    def reorderList(self, head):
        if not head:
            return head

        slow, fast = head, head.next
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next

        cur = slow.next
        slow.next = None
        prev = None
        while cur:
            nxt = cur.next
            cur.next = prev
            prev = cur
            cur = nxt

        first, second = head, prev
        while second:
            nxt = first.next
            first.next = second
            first = nxt
            nxt = second.next
            second.next = first
            second = nxt

        return head`,
  ),
  148: linked(
    148,
    "Sort List",
    `class Solution:
    def sortList(self, head):
        if not head or not head.next:
            return head

        slow, fast = head, head.next
        while fast and fast.next:
            slow = slow.next
            fast = fast.next.next

        mid = slow.next
        slow.next = None
        left = self.sortList(head)
        right = self.sortList(mid)

        dummy = tail = ListNode()
        while left and right:
            if left.val <= right.val:
                tail.next = left
                left = left.next
            else:
                tail.next = right
                right = right.next
            tail = tail.next

        tail.next = left or right
        return dummy.next`,
  ),
};
