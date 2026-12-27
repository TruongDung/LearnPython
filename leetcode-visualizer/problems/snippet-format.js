"use strict";

const { parser } = require("@lezer/python");

// A trace, its breakpoints and the sample in Practice share line numbers.
// Edit horizontal whitespace only. Strings (including f-strings) are opaque.
const cache = new WeakMap();
const operators = new Set(["AssignOp", "UpdateOp", "ArithOp", "CompareOp", "BitOp", "LogicOp"]);
const keywords = new Set(["if", "elif", "else", "while", "for", "in", "is", "and", "or", "not",
  "return", "yield", "raise", "assert", "with", "as", "from", "import", "except"]);
const literals = new Set(["String", "FormatString", "Comment"]);

function spacing(left, right, gap) {
  if (right.name === "Comment") return "  ";
  if (",;:)]}".includes(right.text) || "([{".includes(left.text)) return "";
  if (left.text === "," || left.text === ";") return " ";
  if (left.text === ":") return left.parent === "Slice" ? "" : " ";
  if (left.tight || right.tight) return "";
  if (left.spaced || right.spaced) return " ";
  if (left.unary) return "";
  if (left.text === "." || right.text === ".") return "";
  return gap;
}

function formatPython(lines) {
  if (cache.has(lines)) return cache.get(lines);
  const source = lines.join("\n");
  const tree = parser.parse(source);
  let last, invalid = false, formatted = "";
  function token(name, from, to, parent, annotated = false) {
    const text = source.slice(from, to);
    const unary = parent === "UnaryExpression" && name !== "not";
    const tight = name === "AssignOp" && (parent === "ArgList" || parent === "ParamList" && !annotated);
    const spaced = keywords.has(name) || name === "->" || (operators.has(name) && !unary && !tight);
    const next = {name, text, parent, to, unary, tight, spaced};
    const gap = source.slice(last?.to ?? 0, from);
    formatted += last && /^[ \t]*$/.test(gap) ? spacing(last, next, gap) : gap;
    formatted += text;
    last = next;
  }
  tree.iterate({
    enter(ref) {
      if (ref.type.isError) invalid = true;
      const {name, from, to, node} = ref;
      // Lezer includes the return arrow in TypeDef but has no separate leaf for it.
      if (name === "TypeDef" && source.startsWith("->", from)) token("->", from, from + 2, name);
      if (node.firstChild && !operators.has(name) && !literals.has(name)) return;
      if (to > from) token(name, from, to, node.parent?.name, name === "AssignOp" && node.prevSibling?.name === "TypeDef");
      return false;
    },
  });
  formatted += source.slice(last?.to ?? 0);
  const result = invalid || formatted === source ? lines : formatted.split("\n");
  cache.set(lines, result);
  return result;
}

function snippetLines(problem, key) {
  const lines = problem[key];
  if (!lines?.length || key === "codeCsharp" || problem.sourceLanguage === "javascript") return lines;
  // The secondary blocks also contain SQL, shell commands and reference links.
  if (!lines.some(line => /^(?:class|(?:async )?def)\s/.test(line))) return lines;
  return formatPython(lines);
}

module.exports = {snippetLines};
