"use strict";
const { runTrace } = require("./wasm-picture-trace");
const stock = `class Solution:
    def maxProfit(self, prices):
        profit = 0

        for i in range(1, len(prices)):
            if prices[i] > prices[i - 1]:
                profit += prices[i] - prices[i - 1]

        return profit`;
const trading = `class Solution:
    def maxProfit(self, prices):
        hold = -prices[0]
        cash = 0

        for i in range(1, len(prices)):
            hold = max(hold, cash - prices[i])
            cash = max(cash, hold + prices[i])

        return cash`;
const palindrome = `class Solution:
    def isPalindrome(self, s):
        left, right = 0, len(s) - 1

        while left < right:
            if not s[left].isalnum():
                left += 1
                continue
            if not s[right].isalnum():
                right -= 1
                continue

            if s[left].lower() != s[right].lower():
                return False

            left += 1
            right -= 1

        return True`;

const rpn = `class Solution:
    def evalRPN(self, tokens):
        stack = []
        for token in tokens:
            if token not in ("+", "-", "*", "/"):
                stack.append(int(token))
                continue

            b = stack.pop()
            a = stack.pop()
            if token == "+":
                stack.append(a + b)
            elif token == "-":
                stack.append(a - b)
            elif token == "*":
                stack.append(a * b)
            else:
                stack.append(int(a / b))

        return stack[-1]`;

const words = `class Solution:
    def wordBreak(self, s, wordDict):
        words = set(wordDict)
        n = len(s)
        dp = [False] * (n + 1)
        dp[0] = True

        for i in range(1, n + 1):
            for j in range(i):
                if dp[j] and s[j:i] in words:
                    dp[i] = True
                    break

        return dp[n]`;

function walk(id, method, codes) {
  const args = (input, params = {}) =>
    id === 139
      ? [
          input,
          String(params.wordDict ?? "leet,code")
            .split(",")
            .map((w) => w.trim())
            .filter(Boolean),
        ]
      : [input];
  return {
    code: codes[0].split("\n"),
    ...(codes[1] && { code2: codes[1].split("\n") }),
    debugMode: "line-by-line",
    liveArgs: args,
    builder(input, params = {}) {
      const codeBlock = codes[1] && Number(params.approach) === 2 ? 2 : 1;
      const code = codes[codeBlock - 1],
        lines = code.split("\n");
      if (id === 122 && (!Array.isArray(input) || !input.length || !input.every(Number.isSafeInteger)))
        throw new Error("Enter a list of prices");
      if (id === 125 && typeof input !== "string") throw new Error("Enter a string");
      if (id === 150) {
        input = (Array.isArray(input) ? input : String(input).split(",")).map((t) => String(t).trim());
        let size = 0;
        for (const token of input) {
          if (/^-?\d+$/.test(token)) size++;
          else if (!["+", "-", "*", "/"].includes(token) || --size < 1) throw new Error("Invalid RPN");
        }
        if (size !== 1) throw new Error("Invalid RPN");
      }
      const inputs = args(input, params);
      const { events, answer } = runTrace({
        code,
        method,
        args: inputs,
        summarizeLocals: { [id === 122 ? "prices" : "s"]: 0 },
      });
      const steps = events.map(({ line, locals, branch, returning }) => {
        const source = lines[line - 1].trim();
        const title = returning ? { vi: "Kết quả", en: "Result" } : { vi: source, en: source };
        return {
          arr: [],
          codeLines: [line],
          codeBlock,
          final: returning,
          title,
          note: { vi: "", en: "" },
          vars: Object.entries(locals).map(([name, value]) => ({ name, value, rawValue: value })),
          linearWalk: {
            id,
            input,
            words: inputs[1],
            source,
            locals,
            branch,
            answer: returning ? answer : null,
          },
        };
      });
      return { original: input, answer, steps };
    },
  };
}
module.exports = {
  122: walk(122, "maxProfit", [stock, trading]),
  150: walk(150, "evalRPN", [rpn]),
  139: walk(139, "wordBreak", [words]),
  125: walk(125, "isPalindrome", [palindrome]),
};
