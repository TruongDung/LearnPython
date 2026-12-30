const express = require("express");
const compression = require("compression");
const path = require("path");

const { snippetLines } = require("./problems/snippet-format");

const app = express();
const PORT = process.env.PORT || 3000;

// 524 allows up to 1,000 dictionary words of 1,000 ASCII letters each.
app.use(compression());
app.use(express.json({ limit: "2mb" }));
// Practice runs locally in a browser worker, using the project's pinned runtime.
app.use("/practice-python", express.static(path.join(__dirname, "public/vendor"), { index: false }));
app.use("/practice-python", express.static(path.join(__dirname, "node_modules/pyodide"), {
  index: false, maxAge: "1d",
}));
app.use(express.static(path.join(__dirname, "public"), {
  maxAge: "1y",
  immutable: true,
  setHeaders(res, filePath) {
    if (path.basename(filePath) === "index.html") {
      res.setHeader("Cache-Control", "no-cache");
    }
  },
}));

const {
  SUPPORTED,
  CATEGORY_ORDER,
  FLOOD_FILL_SUBTABS,
  FLOOD_FILL_TAG,
  PREFIX_MAX_TAG,
  PREFIX_MAX_SUBTABS,
  FENWICK_TREE_TAG,
  FENWICK_TREE_SUBTABS,
  COMPANY_SUBTABS,
  COMPANY_TAG,
  KNAPSACK_SUBTABS,
  KNAPSACK_TAG,
  KNAPSACK_ORDER_LABEL,
  KNAPSACK_GUIDE,
  SEGMENT_TREE_SUBTABS,
  SEGMENT_TREE_TAG,
  TOPOLOGICAL_SORT_SUBTABS,
  TOPOLOGICAL_SORT_TAG,
} = require("./problems");
const { prepareDesignLiveRun, prepareGenericLiveArgs } = require("./live-args");

const PREMIUM_PROBLEM_IDS = new Set([
  156, 246, 253, 269, 270, 276, 285, 314, 317, 323, 359, 366, 370, 426, 487,
  505, 588, 642, 734, 760, 1101, 1136, 1166, 1197, 1216, 1236, 1245, 1258, 1644,
  1650, 1676, 1804,
]);

function isPremium(problem) {
  return Boolean(problem.premium || PREMIUM_PROBLEM_IDS.has(problem.id));
}

app.get("/api/problems", (req, res) => {
  // Group problems by algorithm category
  const groupsMap = {};
  for (const key of Object.keys(SUPPORTED)) {
    const p = SUPPORTED[key];
    const primary = p.category || { key: "other", vi: "Khác", en: "Other" };
    const categories = [primary, ...(Array.isArray(p.tags) ? p.tags : [])];
    const seenCategoryKeys = new Set();
    for (const cat of categories) {
      if (!cat || !cat.key || seenCategoryKeys.has(cat.key)) continue;
      seenCategoryKeys.add(cat.key);
      if (!groupsMap[cat.key]) {
        groupsMap[cat.key] = { key: cat.key, vi: cat.vi, en: cat.en, problems: [] };
      }
      groupsMap[cat.key].problems.push({
        id: p.id,
        title: p.title,
        titleVi: p.titleVi,
        difficulty: p.difficulty || null,
        premium: isPremium(p),
        tags: Array.isArray(p.tags) ? p.tags : [],
        companies: Array.isArray(p.companies) ? p.companies : [],
      });
    }
  }
  const groups = Object.values(groupsMap);
  groups.forEach((g) => {
    const ordering = CATEGORY_ORDER[g.key];
    if (ordering) {
      const orderMap = new Map(ordering.order.map((id, idx) => [id, idx]));
      g.problems.sort((a, b) => {
        const ai = orderMap.has(a.id) ? orderMap.get(a.id) : Infinity;
        const bi = orderMap.has(b.id) ? orderMap.get(b.id) : Infinity;
        if (ai !== bi) return ai - bi;
        return a.id - b.id;
      });
      g.recommendedOrderLabel = ordering.label;
      if (ordering.guide) g.guide = ordering.guide;
    } else {
      g.problems.sort((a, b) => a.id - b.id);
    }
  });
  // The Company group is built here rather than falling out of `problem.tags`,
  // because "Google" is not an algorithm tag. It is driven by sub-tabs rather
  // than a flat list, and each tab carries its whole roster so the UI can also
  // show problems that are listed for that company but not implemented yet.
  const companyGroup = (COMPANY_SUBTABS || []).length
    ? { key: COMPANY_TAG.key, vi: COMPANY_TAG.vi, en: COMPANY_TAG.en, problems: [] }
    : null;
  if (companyGroup) {
    const seenIds = new Set();
    for (const tab of COMPANY_SUBTABS) {
      for (const entry of tab.roster || []) {
        const p = SUPPORTED[entry.id];
        if (!p || seenIds.has(entry.id)) continue;
        seenIds.add(entry.id);
        companyGroup.problems.push({
          id: p.id,
          title: p.title,
          titleVi: p.titleVi,
          difficulty: p.difficulty || null,
          premium: isPremium(p),
          tags: Array.isArray(p.tags) ? p.tags : [],
          companies: Array.isArray(p.companies) ? p.companies : [],
        });
      }
    }
    companyGroup.problems.sort((a, b) => a.id - b.id);
    groups.push(companyGroup);
    companyGroup.subTabs = (COMPANY_SUBTABS || []).map((tab) => {
      const roster = (tab.roster || []).map((entry) => ({
        ...entry,
        premium: entry.available && SUPPORTED[entry.id] ? isPremium(SUPPORTED[entry.id]) : false,
      }));
      return {
        key: tab.key,
        vi: tab.vi,
        en: tab.en,
        roster,
        count: roster.filter((entry) => entry.available).length,
        total: roster.length,
      };
    });
  }

  // The 0/1 Knapsack group is built the same way as the Company group: it uses
  // a roster so the catalog can show all 24 pattern problems — including those
  // not yet implemented — as dimmed chips.
  const existingKnapsackGroup = groups.find((group) => group.key === KNAPSACK_TAG.key);
  const knapsackGroup = (KNAPSACK_SUBTABS || []).length
    ? existingKnapsackGroup || { key: KNAPSACK_TAG.key, vi: KNAPSACK_TAG.vi, en: KNAPSACK_TAG.en, problems: [] }
    : null;
  if (knapsackGroup) {
    knapsackGroup.vi = KNAPSACK_TAG.vi;
    knapsackGroup.en = KNAPSACK_TAG.en;
    knapsackGroup.recommendedOrderLabel = KNAPSACK_ORDER_LABEL;
    knapsackGroup.guide = KNAPSACK_GUIDE;
    const seenIds = new Set(knapsackGroup.problems.map((problem) => problem.id));
    for (const tab of KNAPSACK_SUBTABS) {
      for (const entry of tab.roster || []) {
        const p = SUPPORTED[entry.id];
        if (!p || seenIds.has(entry.id)) continue;
        seenIds.add(entry.id);
        knapsackGroup.problems.push({
          id: p.id,
          title: p.title,
          titleVi: p.titleVi,
          difficulty: p.difficulty || null,
          premium: isPremium(p),
          tags: Array.isArray(p.tags) ? p.tags : [],
        });
      }
    }
    knapsackGroup.problems.sort((a, b) => a.id - b.id);
    if (!existingKnapsackGroup) groups.push(knapsackGroup);
    knapsackGroup.subTabs = (KNAPSACK_SUBTABS || []).map((tab) => {
      const roster = (tab.roster || []).map((entry) => ({
        ...entry,
        premium: entry.available && SUPPORTED[entry.id] ? isPremium(SUPPORTED[entry.id]) : false,
      }));
      return {
        key: tab.key,
        vi: tab.vi,
        en: tab.en,
        roster,
        count: roster.filter((entry) => entry.available).length,
        total: roster.length,
      };
    });
  }

  // Segment Tree keeps the complete requested roster visible. Supported
  // problems are clickable; entries without a visualization are dimmed.
  const existingSegmentTreeGroup = groups.find((group) => group.key === SEGMENT_TREE_TAG.key);
  const segmentTreeGroup = (SEGMENT_TREE_SUBTABS || []).length
    ? existingSegmentTreeGroup || {
        key: SEGMENT_TREE_TAG.key,
        vi: SEGMENT_TREE_TAG.vi,
        en: SEGMENT_TREE_TAG.en,
        problems: [],
      }
    : null;
  if (segmentTreeGroup) {
    segmentTreeGroup.vi = SEGMENT_TREE_TAG.vi;
    segmentTreeGroup.en = SEGMENT_TREE_TAG.en;
    const seenIds = new Set(segmentTreeGroup.problems.map((problem) => problem.id));
    for (const tab of SEGMENT_TREE_SUBTABS) {
      for (const entry of tab.roster || []) {
        const p = SUPPORTED[entry.id];
        if (!p || seenIds.has(entry.id)) continue;
        seenIds.add(entry.id);
        segmentTreeGroup.problems.push({
          id: p.id,
          title: p.title,
          titleVi: p.titleVi,
          difficulty: p.difficulty || null,
          premium: isPremium(p),
          tags: Array.isArray(p.tags) ? p.tags : [],
        });
      }
    }
    segmentTreeGroup.problems.sort((a, b) => a.id - b.id);
    if (!existingSegmentTreeGroup) groups.push(segmentTreeGroup);
    segmentTreeGroup.subTabs = SEGMENT_TREE_SUBTABS.map((tab) => {
      const roster = (tab.roster || []).map((entry) => ({
        ...entry,
        premium: entry.available && SUPPORTED[entry.id] ? isPremium(SUPPORTED[entry.id]) : false,
      }));
      return {
        key: tab.key,
        vi: tab.vi,
        en: tab.en,
        roster,
        count: roster.filter((entry) => entry.available).length,
        total: roster.length,
      };
    });
  }

  // Topological Sort keeps the complete 40-problem study roster visible.
  // Entries without a visualization are sent as unavailable placeholders and
  // the shared catalog renderer displays them as disabled, dimmed chips.
  const existingTopologicalGroup = groups.find((group) => group.key === TOPOLOGICAL_SORT_TAG.key);
  const topologicalGroup = (TOPOLOGICAL_SORT_SUBTABS || []).length
    ? existingTopologicalGroup || {
        key: TOPOLOGICAL_SORT_TAG.key,
        vi: TOPOLOGICAL_SORT_TAG.vi,
        en: TOPOLOGICAL_SORT_TAG.en,
        problems: [],
      }
    : null;
  if (topologicalGroup) {
    topologicalGroup.vi = TOPOLOGICAL_SORT_TAG.vi;
    topologicalGroup.en = TOPOLOGICAL_SORT_TAG.en;
    const seenIds = new Set(topologicalGroup.problems.map((problem) => problem.id));
    for (const tab of TOPOLOGICAL_SORT_SUBTABS) {
      for (const entry of tab.roster || []) {
        const p = SUPPORTED[entry.id];
        if (!p || seenIds.has(entry.id)) continue;
        seenIds.add(entry.id);
        topologicalGroup.problems.push({
          id: p.id,
          title: p.title,
          titleVi: p.titleVi,
          difficulty: p.difficulty || null,
          premium: isPremium(p),
          tags: Array.isArray(p.tags) ? p.tags : [],
        });
      }
    }
    topologicalGroup.problems.sort((a, b) => a.id - b.id);
    if (!existingTopologicalGroup) groups.push(topologicalGroup);
    topologicalGroup.subTabs = TOPOLOGICAL_SORT_SUBTABS.map((tab) => {
      const roster = (tab.roster || []).map((entry) => ({
        ...entry,
        premium: entry.available && SUPPORTED[entry.id] ? isPremium(SUPPORTED[entry.id]) : false,
      }));
      return {
        key: tab.key,
        vi: tab.vi,
        en: tab.en,
        roster,
        count: roster.filter((entry) => entry.available).length,
        total: roster.length,
      };
    });
  }
  const floodFillGroup = groups.find((group) => group.key === FLOOD_FILL_TAG.key) || {
    key: FLOOD_FILL_TAG.key,
    vi: FLOOD_FILL_TAG.vi,
    en: FLOOD_FILL_TAG.en,
    problems: [],
  };
  if (!groups.includes(floodFillGroup)) groups.push(floodFillGroup);
  floodFillGroup.vi = FLOOD_FILL_TAG.vi;
  floodFillGroup.en = FLOOD_FILL_TAG.en;
  floodFillGroup.recommendedOrderLabel = CATEGORY_ORDER[FLOOD_FILL_TAG.key].label;
  floodFillGroup.subTabs = FLOOD_FILL_SUBTABS.map((tab) => {
    const roster = tab.roster.map((entry) => ({
      ...entry,
      premium: entry.available ? isPremium(SUPPORTED[entry.id]) : false,
    }));
    return { ...tab, roster, count: roster.filter((entry) => entry.available).length, total: roster.length };
  });
  // Reuse the catalog's sub-tab roster support so every requested lesson is
  // visible, with missing visualizations shown as disabled entries.
  const prefixGroup = groups.find(group => group.key === PREFIX_MAX_TAG.key) || {
    ...PREFIX_MAX_TAG, problems: [],
    recommendedOrderLabel: CATEGORY_ORDER[PREFIX_MAX_TAG.key].label,
    guide: CATEGORY_ORDER[PREFIX_MAX_TAG.key].guide,
  };
  if (!groups.includes(prefixGroup)) groups.push(prefixGroup);
  prefixGroup.subTabs = PREFIX_MAX_SUBTABS.map(tab => {
    const roster = tab.roster.map(entry => ({
      ...entry,
      premium: entry.available ? isPremium(SUPPORTED[entry.id]) : false,
    }));
    return { ...tab, roster, count: roster.filter(entry => entry.available).length, total: roster.length };
  });
  const fenwickGroup = groups.find(group => group.key === FENWICK_TREE_TAG.key) || {
    ...FENWICK_TREE_TAG, problems: [],
    recommendedOrderLabel: CATEGORY_ORDER[FENWICK_TREE_TAG.key].label,
    guide: CATEGORY_ORDER[FENWICK_TREE_TAG.key].guide,
  };
  if (!groups.includes(fenwickGroup)) groups.push(fenwickGroup);
  fenwickGroup.subTabs = FENWICK_TREE_SUBTABS.map(tab => {
    const roster = tab.roster.map(entry => ({...entry, premium:entry.available ? isPremium(SUPPORTED[entry.id]) : false}));
    return {...tab, roster, count:roster.filter(entry => entry.available).length, total:roster.length};
  });
  groups.sort((a, b) => a.key.localeCompare(b.key));
  res.json({ groups });
});

app.get("/api/problem/:id", (req, res) => {
  const id = Number(req.params.id);
  const problem = SUPPORTED[id];
  if (!problem) {
    return res.status(404).json({
      code: "UNSUPPORTED_PROBLEM",
      problemId: id,
      error: `Problem ${id} is not supported yet.`,
    });
  }
  res.json({
    id: problem.id,
    difficulty: problem.difficulty || null,
    premium: isPremium(problem),
    slug: problem.slug || null,
    category: problem.category || null,
    tags: problem.tags || [],
    title: problem.title,
    titleVi: problem.titleVi,
    statement: problem.statement,
    defaultInput: problem.defaultInput,
    inputKind: problem.inputKind,
    preserveInputWhitespace: Boolean(problem.preserveInputWhitespace),
    allowEmptyInput: Boolean(problem.allowEmptyInput),
    extraParams: problem.extraParams || [],
    inputLabel: problem.inputLabel || null,
    complexity: problem.complexity || null,
    complexity2: problem.complexity2 || null,
    complexity3: problem.complexity3 || null,
    complexity4: problem.complexity4 || null,
    complexity5: problem.complexity5 || null,
    complexity6: problem.complexity6 || null,
    complexity7: problem.complexity7 || null,
    code: snippetLines(problem, "code") || [],
    codeVi: snippetLines(problem, "codeVi") || null,
    codeEn: snippetLines(problem, "codeEn") || null,
    code2: snippetLines(problem, "code2") || null,
    code3: snippetLines(problem, "code3") || null,
    code4: snippetLines(problem, "code4") || null,
    code5: snippetLines(problem, "code5") || null,
    code6: snippetLines(problem, "code6") || null,
    code7: snippetLines(problem, "code7") || null,
    codeCsharp: snippetLines(problem, "codeCsharp") || null,
    codeLabel: problem.codeLabel || null,
    code2Label: problem.code2Label || null,
    code3Label: problem.code3Label || null,
    code4Label: problem.code4Label || null,
    code5Label: problem.code5Label || null,
    code6Label: problem.code6Label || null,
    code7Label: problem.code7Label || null,
    approach: problem.approach || null,
    debugMode: problem.debugMode || null,
    hasLiveArgs: typeof problem.liveArgs === "function",
    liveEditorDisabled: Boolean(problem.liveEditorDisabled),
    sourceLanguage: problem.sourceLanguage || 'python',
  });
});

// Compute ready-to-call Python argument values (JSON-safe) for the live code
// editor, using the same input/params the canned visualizer already accepts.
// Falls back to a generic best-effort binding when a problem hasn't opted in
// with an explicit `liveArgs` converter.
app.post("/api/problem/:id/live-args", (req, res) => {
  const id = Number(req.params.id);
  const problem = SUPPORTED[id];
  if (!problem) {
    return res.status(404).json({ error: `Bài ${id} chưa được hỗ trợ.` });
  }
  const input = req.body.input;
  const params = req.body.params || {};

  if (typeof problem.liveArgs === "function") {
    try {
      const args = problem.liveArgs(input, params);
      const oracle = typeof problem.liveOracle === "function" ? problem.liveOracle(input, params) : null;
      if (req.body.practice && problem.__catalog) {
        const { method, prelude, harness } = problem.__catalog;
        return res.json({ args, oracle, method, prelude, harness });
      }
      return res.json(oracle ? { args, oracle } : { args });
    } catch (err) {
      return res.status(400).json({ error: String((err && err.message) || err) });
    }
  }

  try {
    const design = prepareDesignLiveRun(problem, input, params, req.body.codeBlock || 1);
    if (design) return res.json({ args: [], design });
    const args = prepareGenericLiveArgs(problem, input, params, req.body.codeBlock || 1);
    res.json({ args, generic: true });
  } catch (err) {
    res.status(400).json({ error: String((err && err.message) || err) });
  }
});

app.post("/api/problem/:id/solve", (req, res) => {
  const id = Number(req.params.id);
  const problem = SUPPORTED[id];
  if (!problem) {
    return res.status(404).json({ error: `Bài ${id} chưa được hỗ trợ.` });
  }

  const input = req.body.input;
  const params = req.body.params || {};

  if (problem.inputKind === "string") {
    if (typeof input !== "string" || (!problem.allowEmptyInput && input.length === 0)) {
      return res.status(400).json({
        error: "Đầu vào s phải là một chuỗi không rỗng.",
      });
    }
  } else if (problem.inputKind === "stringArray") {
    if (!Array.isArray(input) || input.length === 0 || !input.every((s) => typeof s === "string")) {
      return res.status(400).json({
        error: "Input must be an array of strings, e.g. [\"10\",\"0001\",\"1\",\"0\"].",
      });
    }
  } else {
    if (!Array.isArray(input) || input.length === 0 || !input.every((n) => Number.isInteger(n))) {
      return res.status(400).json({
        error: "Đầu vào phải là mảng các số nguyên.",
      });
    }

    if (problem.inputKind === "positive" && !input.every((n) => n > 0)) {
      return res.status(400).json({
        error: "Đầu vào phải là mảng các số nguyên dương, ví dụ: 2,2,1,2,1",
      });
    }

    if (problem.inputKind === "binary" && !input.every((n) => n === 0 || n === 1)) {
      return res.status(400).json({
        error: "Đầu vào phải là mảng nhị phân chỉ gồm 0 và 1, ví dụ: 1,1,1,0,0,1",
      });
    }

    if (problem.inputKind === "nonneg" && !input.every((n) => n >= 0)) {
      return res.status(400).json({
        error: "Đầu vào phải là mảng các số nguyên không âm, ví dụ: 1,100,1,1,1",
      });
    }

    if (problem.singleInput) {
      if (input.length !== 1) {
        return res.status(400).json({ error: "Bài này chỉ nhận đúng một số." });
      }
      if (problem.maxInput && input[0] > problem.maxInput) {
        return res.status(400).json({ error: `Giá trị tối đa cho phép là ${problem.maxInput}.` });
      }
    }
  }

  // Validate extra parameters
  for (const p of problem.extraParams || []) {
    const v = params[p.key];
    if (p.type === "string") {
      if (v === undefined && p.allowEmpty) {
        params[p.key] = "";
      } else if (typeof v !== "string" || (!p.allowEmpty && v.length === 0)) {
        const requirement = p.allowEmpty ? "chuỗi" : "chuỗi không rỗng";
        return res.status(400).json({ error: `Tham số "${p.key}" phải là ${requirement}.` });
      }
    } else if (p.type === "float") {
      if (typeof v !== "number" || !isFinite(v)) {
        return res.status(400).json({ error: `Tham số "${p.key}" phải là một số.` });
      }
    } else if (p.type === "select") {
      // select params are sent as numbers; accept any finite number or skip if undefined
      if (v !== undefined && typeof v !== "number" && typeof v !== "string") {
        return res.status(400).json({ error: `Tham số "${p.key}" không hợp lệ.` });
      }
    } else if (!Number.isInteger(v) || (!p.allowNegative && v < 0)) {
      return res.status(400).json({
        error: `Tham số "${p.key}" phải là số nguyên${p.allowNegative ? "" : " không âm"}.`,
      });
    }

    if (typeof v === "number" && p.min !== undefined && v < p.min) {
      return res.status(400).json({ error: `Tham số "${p.key}" phải lớn hơn hoặc bằng ${p.min}.` });
    }
    if (typeof v === "number" && p.max !== undefined && v > p.max) {
      return res.status(400).json({ error: `Tham số "${p.key}" phải nhỏ hơn hoặc bằng ${p.max}.` });
    }
  }

  // Only some string problems require s and t to have equal length.
  if (problem.requireEqualLength && typeof params.t === "string" && params.t.length !== input.length) {
    return res.status(400).json({ error: "Chuỗi s và t phải có cùng độ dài." });
  }

  try {
    const requestedApproach = Number(params.approach) || 1;
    const codeBlock = requestedApproach === 7 && problem.code7
      ? 7
      : requestedApproach === 6 && problem.code6
      ? 6
      : requestedApproach === 5 && problem.code5
      ? 5
      : requestedApproach === 4 && problem.code4
      ? 4
      : requestedApproach === 3 && problem.code3
      ? 3
      : requestedApproach === 2 && problem.code2
        ? 2
        : 1;
    const result = requestedApproach === 7 && typeof problem.builder7 === "function"
      ? problem.builder7(input, params)
      : requestedApproach === 6 && typeof problem.builder6 === "function"
      ? problem.builder6(input, params)
      : requestedApproach === 5 && typeof problem.builder5 === "function"
      ? problem.builder5(input, params)
      : requestedApproach === 4 && typeof problem.builder4 === "function"
      ? problem.builder4(input, params)
      : requestedApproach === 3 && typeof problem.builder3 === "function"
      ? problem.builder3(input, params)
      : requestedApproach === 2 && typeof problem.builder2 === "function"
        ? problem.builder2(input, params)
        : problem.builder(input, params);
    if (Array.isArray(result.steps)) {
      result.steps.forEach((step) => {
        step.codeBlock = step.codeBlock || codeBlock;
      });
    }
    res.json(result);
  } catch (err) {
    res.status(400).json({ error: String((err && err.message) || err) });
  }
});

app.listen(PORT, () => {
  console.log(`LeetCode Visualizer chạy tại http://localhost:${PORT}`);
});
