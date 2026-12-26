"use strict";

// Read the solver's parsed arguments when available. The older lessons encode
// grids, edge lists and multiple arrays with their own separators.
function learnInputs(problem, input, params, view) {
  const id = problem.id;
  const category = problem.category?.key;
  const raw = value => {
    if (typeof value !== "string") return value;
    if (/^\s*[[{]/.test(value)) {
      try { return JSON.parse(value); } catch { /* bracket strings are valid input */ }
    }
    return value;
  };
  const row = text => text.split(",").map(s => s.trim()).map(x =>
    /^(null|None|#)$/i.test(x) ? null : /^-?(?:0|[1-9]\d{0,14})$/.test(x) ? Number(x) : x);
  const names = view?.names || [];
  const extra = Object.entries(params).filter(([key]) => key !== "approach");
  const split = value => {
    if (typeof value !== "string") return value;
    if ([155,460,622,641,933].includes(id)) return value.split(/;\s*|(?<=\)),\s*/);
    if ([56,252,253,207,210,1334].includes(id) && /^\d+-\d+/.test(value)) {
      return value.split(",").map(pair => pair.split("-").map(Number));
    }
    if (/[;|]/.test(value)) {
      const parts = value.split(/[;|]/).map(s => s.trim());
      if (parts.every(s => s.includes(",") || !s || /^-?\d+$/.test(s)) && value.includes(",")) {
        return parts.map(s => s ? row(s) : []);
      }
      if (parts.every(s => /^[01.XOEM#A-Za-z\d]+$/.test(s) && s.length === parts[0].length)) {
        return parts.map(s => Array.from(s));
      }
      return parts;
    }
    if (value.includes(",") && !value.includes("(")) return row(value);
    return value;
  };
  const data = [3,5,20,32,76].includes(id) ? input : raw(input);
  const labels = problem.inputLabel?.en?.match(/^(?:JSON arguments: )?\[([\w, ]+)\]/)?.[1].split(/\s*,\s*/);
  let entries;
  if (view?.args?.length) entries = view.args.map((value, i) => [names[i] || "", value]);
  else if (Array.isArray(data) && labels?.length === data.length && labels.every(k => /^[A-Za-z_]\w*$/.test(k))) {
    entries = data.map((value, i) => [labels[i], value]);
  }
  else if (id === 1905 && typeof data === "string") {
    entries = data.split(";").map((v,i) => [`grid${i+1}`, split(v)]);
  }
  else if (data && typeof data === "object" && !Array.isArray(data)) entries = Object.entries(data);
  else {
    const parsed = typeof data !== "string" || [3,5,20,32,76].includes(id) ? data : split(data);
    const grouped = Array.isArray(parsed) && (
      [2,21,23,97,160,445,1570].includes(id) || category === "sql" ||
      (typeof input === "string" && input.startsWith("[") && parsed.length === 1 &&
        (Array.isArray(parsed[0]) || typeof parsed[0] === "string")));
    entries = grouped ? parsed.map((v,i) => [parsed.length > 1 ? String.fromCharCode(65+i) : "", v]) : [["", parsed]];
  }
  const variables = Object.fromEntries([...entries, ...extra]);
  const first = entries[0]?.[1];
  const list = value => Array.isArray(value) ? value : [value];
  const simple = v => v == null || typeof v !== "object";
  const items = [...entries, ...extra.map(([k,v]) => [k, split(raw(v))])].map(([name, value], index) => {
    const leading = index === 0;
    const flat = Array.isArray(value) && value.every(simple);
    const table = Array.isArray(value) && value.length && value.every(v => v && typeof v === "object" && !Array.isArray(v));
    const nested = Array.isArray(value) && value.length && value.every(Array.isArray);
    let kind = typeof value === "string" ? "text" : flat ? "array" : "scalar";
    if (category === "sql" || table) kind = "table";
    else if (leading && [51,52].includes(id)) kind = "queens";
    else if (leading && id === 70) kind = "stairs";
    else if (leading && [190,191,231,461,476,693,868,1009].includes(id)) kind = "bits";
    else if (leading && [146,155,460,622,641,707,933,1472,1352].includes(id)) kind = "operations";
    else if ((leading || id === 1905) && !nested && [63,79,130,463,529,694,695,711,733,994,1020,1091,1162,1254,1905,2658].includes(id)) {
      kind = "grid";
      value = [flat ? value : Array.from(String(value))];
    }
    else if (leading && [322,518].includes(id)) kind = "coins";
    else if (id === 62 && leading) { kind = "paths"; value = [Number(list(value)[0]), Number(params.n)]; }
    else if ([11,42,84,121,122,123,188,309,739,852].includes(id) && leading && flat) kind = "bars";
    else if (id === 2086 && leading) kind = "street";
    else if ([672,3842].includes(id) && leading) kind = "bulbs";
    else if (nested && (/interval/i.test(name) || [56,57,252,253,435,452,986,1288,2406].includes(id))) kind = "intervals";
    else if (nested && ([785,797,802,841].includes(id) || /^(graph|adjList)$/.test(name))) kind = "adjacency";
    else if (nested && (/^(edges|roads|connections|prerequisites|flights|times)$/.test(name) ||
      [133,207,210,261,310,323,684,685,743,1334,1971,2097,2493].includes(id))) kind = "edges";
    else if (nested && value.every(r => typeof r[0] === "string" && /^[A-Za-z]+$/.test(r[0])) &&
      (category === "design" || /^(operations|ops|calls)$/.test(name))) kind = "operations";
    else if (nested) kind = "grid";
    else if ((flat || leading) && (/^root\d*$/.test(name) ||
      ([100,617].includes(id) && (leading || name === "q")) ||
      (leading && ["binary-tree","bst","tree"].includes(category) && !name && ![95,96,105,106,108,109,889].includes(id)))) kind = "tree";
    else if (flat && /^(operations|ops|calls)$/.test(name)) kind = "operations";
    else if (flat && (["linked-list","doubly-linked-list"].includes(category) || [109,141,142].includes(id))) kind = "links";
    else if (flat && value.every(x => typeof x === "string") && [14,49,126,127,139,1639].includes(id)) kind = "words";
    else if (flat && /^(grid|board|matrix|picture)$/.test(name) && typeof value[0] === "string" && value.every(x => x.length === value[0].length)) {
      kind = "grid";
      value = value.map(x => Array.from(x));
    }
    return { name, value, kind };
  });
  return { items, first, variables, category, id };
}

function learnTopic(problem, tr) {
  const title = problem.title.en || problem.title;
  const local = problem.titleVi?.vi;
  const clean = text => String(text).replace(/[?.]+$/, "").trim();
  const english = clean(title).replace(/^(?:Find (?:the )?|Check (?:If |Whether )?|Determine (?:If |Whether )?|Calculate |Compute |Design )/i, "");
  const lower = s => s.replace(/\b[A-Z][a-z]+\b/g, w => w.toLowerCase());
  const noun = lower(english);
  const vi = local && local !== title && local.length < 90 ? clean(local) : "";
  return { title, noun, vi, topic: tr(vi || clean(title), noun) };
}

// Older catalog entries often have only an English title. Use the objective
// from that title or the solution method, and bind it to the actual example.
function learnMeasure(problem, model, topic, tr) {
  const title = problem.title.en || problem.title;
  const method = problem.code?.join("\n").match(/def (\w+)\(/)?.[1] || "";
  const words = method.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  const terms = `${title} ${words}`;
  const param = Object.entries(model.variables).find(([name, v]) =>
    /^(k|target|limit|budget|goal|threshold|n|m|x|t|amount|days|time|distance|start|num)$/i.test(name) &&
    (typeof v === "number" || typeof v === "string" && v.length <= 12));
  const scope = param ? `${param[0]} = ${param[1]}` : "";
  const withTopic = prompt => `“${topic}” · ${prompt}${scope ? tr(" với ", " for ") + scope : ""}?`;
  const count = /^(?:count |number of |counting |how many )/i.test(title);
  const min = /^(?:min(?:imum|imize)?|smallest|least|lowest|fewest)\b/i;
  const max = /^(?:max(?:imum|imize)?|largest|highest|most|greatest)\b/i;
  const objective = [title,words].find(x => min.test(x) || max.test(x));
  const items = [
    [/\bpairs?\b/i,"cặp"], [/\bsubarrays?\b/i,"đoạn con liên tiếp"],
    [/\bsubstrings?\b/i,"chuỗi con liên tiếp"], [/\bsubsequences?\b/i,"dãy con"],
    [/\bsubsets?\b/i,"tập con"], [/\bways\b/i,"cách"], [/\bpaths?\b/i,"đường đi"],
    [/\btriplets?\b/i,"bộ ba"], [/\bwords?\b/i,"từ"], [/\bstrings?\b/i,"chuỗi"],
    [/\bpoints?\b/i,"điểm"], [/\barrays?\b/i,"mảng"], [/\brectangles?\b/i,"hình chữ nhật"],
    [/\bnodes?\b/i,"nút"], [/\bsequences?\b/i,"dãy"], [/\b(?:numbers?|integers?)\b/i,"số"],
    [/\belements?\b/i,"phần tử"], [/\bcharacters?\b/i,"ký tự"],
  ];
  if (count || /^(?:num|number|count) /i.test(words) && !objective) {
    const item = items.find(([match]) => match.test(title))?.[1];
    if (item) return withTopic(tr(`Có bao nhiêu ${item} thỏa điều kiện`, "How many entries qualify"));
  }
  const measures = [
    [/\b(?:operations?|moves?|steps?)\b/i, "số bước", "number of steps"],
    [/\bcost\b/i, "chi phí", "cost"], [/\bscore\b/i, "số điểm", "score"],
    [/\bprofit\b/i, "lợi nhuận", "profit"], [/\bdistance\b/i, "khoảng cách", "distance"],
    [/\blength\b/i, "độ dài", "length"], [/\btime\b/i, "thời gian", "time"],
    [/\bdifference\b/i, "độ chênh lệch", "difference"], [/\barea\b/i, "diện tích", "area"],
    [/\bheight\b/i, "chiều cao", "height"], [/\bsum\b/i, "tổng", "sum"],
    [/\bproduct\b/i, "tích", "product"], [/\bindex\b/i, "chỉ số", "index"],
  ];
  if (objective) {
    const metric = measures.find(([match]) => match.test(objective)) ||
      measures.find(([match]) => match.test(terms));
    const low = min.test(objective);
    const vi = metric?.[1] || "giá trị";
    return withTopic(tr(`${vi[0].toUpperCase() + vi.slice(1)} ${low ? "nhỏ" : "lớn"} nhất là bao nhiêu`,
      `What is the ${low ? "minimum" : "maximum"} ${metric?.[2] || "value"}`));
  }
  if (/^sum\b/i.test(terms) || /\bsum$/.test(words)) return withTopic(tr("Tổng cần tính là bao nhiêu", "What is the sum"));
  if (/^how many /i.test(title)) return title + "?";
  if (/^(?:count|num|number) /.test(words)) return withTopic(tr("Có bao nhiêu trường hợp thỏa điều kiện", "How many cases qualify"));
  if (/^find |^get /.test(words) && /index|position|first|last/i.test(terms)) return withTopic(tr("Vị trí cần tìm là bao nhiêu", "Which position matches"));
  return null;
}

// Preserve the operation (count, optimize, compare, search…) in the question.
// A field or a masked position is used for structured answers.
function learnTask(problem, model, value, tr) {
  const { id, category, variables } = model;
  const { title, noun, topic, vi } = learnTopic(problem, tr);
  const text = learnPrompts[id];
  if (text) {
    const prompt = tr(text[1], text[2]).replace(/\{(\w+)\}/g, (_, k) => String(variables[k] ?? k))
      .replace(/\b1 presses\b/, "1 press");
    return [text[0], prompt];
  }
  if (Array.isArray(value) && (category === "sql" || value[0] && typeof value[0] === "object" && !Array.isArray(value[0]))) {
    const row = value[0];
    if (row && typeof row === "object" && !Array.isArray(row)) {
      const fields = Object.keys(row);
      const field = fields.findLast(k => row[k] != null && typeof row[k] !== "object" && String(row[k]).length < 35) || fields.at(-1);
      const key = fields[0];
      if (field && key !== field) return ["column", tr(
        `“${topic}” · Khi ${key} = ${row[key]}, ô ${field} chứa gì?`,
        `“${title}” · For ${key} = ${row[key]}, what goes in ${field}?`), field];
      if (field) return ["length", tr(`Có bao nhiêu hàng ${field} thỏa điều kiện “${topic}”?`, `How many ${field} rows match “${title}”?`)];
    }
    return ["length", tr(`Sau truy vấn “${topic}”, bảng có mấy hàng?`, `How many rows does the “${title}” query select?`)];
  }
  if (Array.isArray(value)) {
    const main = model.items.find(item => item.kind === "operations");
    if (main && value.length) {
      const index = value.findLastIndex(v => v != null);
      const op = main.value.at(index);
      if (index >= 0 && op != null && main.value.length === value.length) {
        const call = learnOperation(op);
        return ["read", tr(`Ở bước ${index+1} của “${topic}”, ${call} trả về gì?`, `In “${title}”, what does ${call} return at step ${index+1}?`), index];
      }
    }
    if (value.length && value.every(row => Array.isArray(row) && row.length && row.every(n => typeof n === "number")) &&
        model.items.some(item => item.kind === "grid" && item.value.length === value.length && item.value.every((row,i) => row.length === value[i].length))) {
      return ["cell", tr(`Sau bước “${topic}”, ô khoanh tròn chứa số nào?`, `Which number fills the highlighted cell after “${title}”?`)];
    }
    if (category === "linked-list" && value.length) return ["head", tr(`Sau thao tác “${topic}”, nút nào đứng đầu danh sách?`, `Which node heads the list after “${title}”?`)];
    if ((category === "binary-tree" || category === "bst") && value.length && /traversal|view|order/i.test(title)) {
      return ["head", tr(`Duyệt theo “${topic}”, giá trị nào được đọc trước?`, `Which value comes first in the ${noun}?`)];
    }
    if (!value.length || Array.isArray(value[0]) || /^(All |Find All |List |Generate |Distinct |Unique )/i.test(title)) {
      return ["length", tr(`Có bao nhiêu mục thỏa yêu cầu “${topic}”?`, `How many entries match “${title}”?`)];
    }
    if (/queries|query|operations|requests|calls/i.test(title)) return ["tail", tr(`Với “${topic}”, lần hỏi cuối nhận giá trị nào?`, `What does the final query in “${title}” return?`)];
    return ["slot", tr(`Sau thao tác “${topic}”, ô dấu hỏi chứa gì?`, `Which value fills the missing slot after “${title}”?`)];
  }
  if (value && typeof value === "object") {
    const field = Object.keys(value).find(k => value[k] != null && typeof value[k] !== "object") || Object.keys(value)[0];
    if (value[field] && typeof value[field] === "object" && !Array.isArray(value[field])) {
      const column = Object.keys(value[field]).find(k => typeof value[field][k] === "number");
      if (column) return ["metric", tr(`Với “${field}”, ${column} bằng bao nhiêu?`, `For “${field}”, how many ${column} are recorded?`), [field,column]];
    }
    if (field) return ["field", tr(`Với “${topic}”, trường ${field} chứa gì?`, `Which value goes in ${field} for “${title}”?`), field];
  }
  if (typeof value === "boolean") {
    const check = title.match(/^(?:Check|Determine) (?:if|whether) (.*)/i);
    const predicate = check?.[1].match(/^(.+?) (is|are|can|has|have|must|will) (.+)$/i);
    let question = `Does this example satisfy “${title}”?`;
    if (predicate && !/^(has|have)$/i.test(predicate[2])) {
      question = `${predicate[2]} ${predicate[1]} ${predicate[3]}?`.toLowerCase().replace(/^./, c => c.toUpperCase());
    } else if (/^(can|is|are|does) /i.test(noun)) question = noun[0].toUpperCase() + noun.slice(1) + "?";
    else if (/^valid /i.test(noun)) question = `Is this a ${noun}?`;
    const local = vi.replace(/^Kiểm tra (?:xem )?/i, "");
    return ["value", tr(local ? local[0].toUpperCase() + local.slice(1) + "?" : `Ví dụ này có thỏa điều kiện “${topic}” không?`, question)];
  }
  if (typeof value === "string") {
    if (/longest|shortest|minimum window/i.test(title)) return ["length", tr(`“${topic}” dài bao nhiêu ký tự?`, `How many characters are in the ${noun}?`)];
    return ["value", tr(`Áp dụng “${topic}” cho ví dụ này, chuỗi nào đúng?`, `Which string matches “${title}” for this input?`)];
  }
  const count = noun.match(/^(?:count (?:the )?(?:number of )?|number of )(.+)/i);
  const measure = learnMeasure(problem, model, topic, tr);
  if (count) {
    const metric = /^(?:đếm |số |tìm số )/i.test(vi) ? vi.replace(/^(?:đếm |tìm )?(?:số lượng |số |đếm )/i,"") : "";
    return ["value", tr(metric ? `Có bao nhiêu ${metric} trong ví dụ này?` :
      measure || `Có bao nhiêu trường hợp thỏa yêu cầu “${topic}”?`, `How many ${count[1]} are there?`)];
  }
  if (/^(?:longest|shortest) /.test(noun)) return ["value", tr(`Độ dài của “${topic}” là bao nhiêu?`, `How long is the ${noun}?`)];
  if (/^(minimum|maximum|smallest|largest|lowest|highest|max|min) /.test(noun)) {
    return ["value", tr(vi && /nhất|tối đa|tối thiểu/i.test(vi) ? `${vi} là bao nhiêu?` :
      measure || `Giá trị cần tìm trong “${topic}” là bao nhiêu?`, `What is the ${noun}?`)];
  }
  if (/^(maximize|minimize) /.test(noun)) {
    const goal = noun.replace(/^(?:maximize|minimize) (?:the )?/,"");
    return ["value", tr(measure || `Giá trị tối ưu của “${topic}” là bao nhiêu?`,
      `What is the ${noun.startsWith("maxi") ? "greatest" : "least"} possible ${goal}?`)];
  }
  if (measure) return ["value", measure];
  return ["value", tr(`Trong “${topic}”, giá trị nào khớp với ví dụ trên?`, `Which value matches the example in “${title}”?`)];
}

// Answer positions stay stable when a learner changes language or revisits a step.
function learnChoices(value, alternatives = [], unsigned = false, seed = 0) {
  const format = x => typeof x === "string" ? (x || '""') : JSON.stringify(x) ?? "—";
  const expected = format(value);
  if (typeof value === "boolean") return { expected, options: ["false", "true"] };
  const near = [];
  if (typeof value === "number" && Number.isFinite(value)) {
    const delta = Math.max(1, Math.abs(value) * Number.EPSILON * 2);
    near.push(value - delta, value + delta, value + 2 * delta, value - 2 * delta);
  } else if (typeof value === "string") {
    const letters = Array.from(value);
    near.push(letters.slice().reverse().join(""), letters.slice(1).join(""), value + (letters[0] || "a"));
  }
  const options = [...new Set([expected, ...[...alternatives, ...near, 0, 1, 2]
    .filter(v => v !== undefined && (typeof v !== "number" || Number.isFinite(v) && (!unsigned || v >= 0)))
    .map(format)])].slice(0, 3);
  const offset = (Math.abs(seed) + Array.from(expected).reduce((n, c) => n + c.codePointAt(0), 0)) % options.length;
  options.push(...options.splice(0, offset));
  return { expected, options };
}

function learnQuestion(problem, model, answer, tr) {
  let value = answer;
  if (typeof value === "string" && /^\s*\[/.test(value)) {
    try { value = JSON.parse(value); } catch {
      if (model.id === 692) value = value.slice(1,-1).split(/,\s*/);
    }
  }
  let [kind, prompt, key] = learnTask(problem, model, value, tr);
  const quiz = { prompt, kind };
  const grid = model.items.find(item => item.kind === "grid")?.value;
  const list = Array.isArray(value) ? value : [];
  let alternatives = [];
  if (kind === "length") {
    const string = typeof value === "string";
    value = string ? Array.from(value).length : list.length;
    quiz.unit = string
      ? tr("ký tự", value === 1 ? "character" : "characters") : "";
  } else if (kind === "changed" && grid) {
    const cells = grid.flat();
    value = list.flat().reduce((n,v,i) => n + Number(String(v) !== String(cells[i])), 0);
    alternatives = [cells.length];
  } else if (kind === "cell" && list.length && Array.isArray(list[0])) {
    const rows = list.length, cols = list[0].length;
    let r = Math.floor(rows / 2), c = Math.floor(cols / 2);
    if (model.id === 37 && grid) {
      const blank = grid.flat().indexOf(".");
      if (blank !== -1) { r = Math.floor(blank / cols); c = blank % cols; }
    }
    quiz.cell = [r,c];
    value = list[r]?.[c] ?? null;
    alternatives = list.flat().filter(v => v != null && typeof v !== "object");
  } else if (kind === "metric") value = value[key[0]][key[1]];
  else if (kind === "search") value = value?.search;
  else if (kind === "invert") {
    const tree = model.items[0]?.value;
    value = tree?.[2] ?? null;
    alternatives = tree?.slice?.(0,2) || [];
  } else if (kind === "column") {
    value = list[0][key];
    quiz.row = { ...list[0], [key]: "?" };
    alternatives = list.map(row => row?.[key]);
  } else if (kind === "field") {
    value = value[key];
    if (Array.isArray(value)) {
      quiz.prompt = tr(`Trong “${problem.title.en}”, danh sách ${key} có mấy mục?`, `How many entries are in ${key} for “${problem.title.en}”?`);
      value = value.length;
    }
  } else if (["head","tail","slot","read"].includes(kind)) {
    if (list.length) {
      const last = list.findLastIndex(x => x != null);
      const middle = Math.floor(list.length / 2);
      const index = kind === "read" ? key : kind === "slot" ? (list[middle] == null && last >= 0 ? last : middle)
        : kind === "head" ? 0 : Math.max(0,last);
      value = list[index];
      if (kind === "read") quiz.operation = index;
      if (kind === "slot") {
        quiz.missing = index;
        quiz.strip = list.map((v,i) => i === index ? "?" : v);
      }
      alternatives = list.filter(v => v != null && typeof v !== "object");
    } else {
      quiz.prompt = tr(`Sau “${problem.title.en}”, còn phần tử nào không?`, `Are any entries left after “${problem.title.en}”?`);
      value = false;
    }
  }
  const picks = learnChoices(value, alternatives, ["length","changed"].includes(kind), problem.id);
  return { ...quiz, ...picks, numeric: typeof value === "number" };
}

function learnOperation(op) {
  return Array.isArray(op) ? `${op[0]}(${op.slice(1).join(", ")})` : String(op);
}
