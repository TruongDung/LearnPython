"use strict";

// The preview reads only the submitted example. Its local selections do not
// change the solver trace, the learner's answer or the Debug cursor.
function learnDiagram(model, quiz, tr, esc) {
  const { id, variables: args } = model;
  const fmt = v => typeof v === "string" ? v || '""' : JSON.stringify(v) ?? "—";
  const text = v => esc(fmt(v));
  const hint = s => `<div class="lp-caption">${esc(s)}</div>`;
  const list = v => Array.isArray(v) ? v : [v];

  function strip(values, mode = "array", masked = false) {
    const join = mode === "links" || mode === "operations";
    const range = !masked && [3,5,53,76,152,560,904].includes(id);
    const tiles = values.map((value, i) => {
      const marked = masked && i === quiz.missing || !masked && [238,1480].includes(id) && i === quiz.missing;
      const active = !masked && id === 303 && i >= args.left && i <= args.right;
      const tile = range ? `<button data-range="${i}" aria-pressed="false">${text(value)}</button>` : `<b>${text(value)}</b>`;
      return `${join && i ? '<i aria-hidden="true">→</i>' : ""}<span class="${marked || active ? "marked" : ""}">
        ${join || masked ? "" : `<small>${i}</small>`}${tile}</span>`;
    }).join("");
    return `<div class="lp-strip lp-${mode}${masked ? " lp-mask" : ""}">${tiles || "∅"}</div>` +
      (range && values.length ? hint(tr("Chọn hai đầu để thử một đoạn.", "Pick two endpoints to test a range.")) : "");
  }

  function bars(values) {
    if (!values.length || values.some(v => !Number.isFinite(v))) return strip(values);
    const top = Math.max(1, ...values);
    const compare = [11,121].includes(id);
    return `<div class="lp-bars">${values.map((v,i) => {
      const inside = `<strong>${v}</strong><i style="height:${Math.max(2, 102 * v / top)}px"></i><small>${i}</small>`;
      return compare ? `<button data-range="${i}" aria-pressed="false">${inside}</button>` : `<span>${inside}</span>`;
    }).join("")}</div>` + (compare ? hint(id === 11 ? tr("Chọn hai cột để thử sức chứa.", "Pick two walls to measure the water.")
      : tr("Chọn ngày mua và ngày bán để tính lãi.", "Pick a buy day and a sell day to measure profit.")) : "");
  }

  function matrix(rows) {
    const width = Math.max(0, ...rows.map(row => row.length));
    if (!width) return strip(rows);
    const islands = [463,695,1020,1162,1254,1905,2658].includes(id);
    const legend = id === 994 ? tr("● Cam tươi   × Cam thối   · Ô trống", "● Fresh   × Rotten   · Empty")
      : islands ? (id === 1254 ? tr("0 Đất · 1 Nước", "0 Land · 1 Water") : tr("1 Đất · 0 Nước", "1 Land · 0 Water"))
      : id === 63 ? tr("× Vật cản · Đi → hoặc ↓", "× Obstacle · Move → or ↓")
      : id === 1091 ? tr("0 Đường đi · 1 Vật cản", "0 Open · 1 Blocked")
      : id === 733 ? tr(`Tô các ô cùng màu nối theo cạnh bằng màu ${args.color}.`, `Fill matching edge-connected cells with color ${args.color}.`) : "";
    const colors = new Map();
    const tiles = rows.map((row,r) => Array.from({ length: width }, (_,c) => {
      if (c >= row.length) return "<span></span>";
      const value = String(row[c]);
      const focus = quiz.cell?.[0] === r && quiz.cell[1] === c ||
        id === 733 && r === +args.start_row && c === +args.start_col ||
        id === 529 && r === +args.sr && c === +args.sc;
      if (!colors.has(value)) colors.set(value, colors.size % 6);
      let style = `shade-${colors.get(value)}`;
      let content = text(row[c]);
      if (islands) style = value === (id === 1254 ? "0" : "1") ? "land" : "water";
      if (id === 994) {
        style = ["blank","fresh","rotten"][Number(value)];
        content = ["·","●","×"][Number(value)] || content;
      }
      if (id === 63 && value === "1") { style = "wall"; content = "×"; }
      if ([36,37,79].includes(id)) style = value === "." ? "blank" : "";
      if (id === 130) style = value === "O" ? "water" : "wall";
      if (id === 529) style = value === "M" ? "rotten" : "blank";
      if (id === 1091 && value === "1") style = "wall";
      return `<b class="${style}${focus ? " marked" : ""}" title="${r}, ${c}">${content}</b>`;
    }).join("")).join("");
    return `<div class="lp-map" style="--columns:${width}">${tiles}</div>` + (legend ? hint(legend) : "");
  }

  function plot(nodes, edges, width, height, directed = false) {
    const radius = 17;
    const paths = edges.map(([a,b,cost]) => {
      const u = nodes[a], v = nodes[b];
      if (!u || !v || u === v) return "";
      const dx = v.x-u.x, dy = v.y-u.y;
      const f = (radius + 1) / Math.hypot(dx,dy);
      const x = v.x - f*dx, y = v.y - f*dy;
      const cap = directed ? `<path transform="translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI})" d="M0 0L-9 -4V4Z"/>` : "";
      return `<line x1="${u.x}" y1="${u.y}" x2="${x}" y2="${y}"/>${cap}${cost == null ? "" : `<text class="cost" x="${(u.x+v.x)/2}" y="${(u.y+v.y)/2}">${text(cost)}</text>`}`;
    }).join("");
    const circles = nodes.map(n => `<g transform="translate(${n.x} ${n.y})">
      <circle r="${radius}" class="${n.mark ? "marked" : ""}"/><text font-size="${fmt(n.v).length>3?10:14}">${text(n.v)}</text></g>`).join("");
    return `<svg class="lp-nodes" viewBox="0 0 ${width} ${height}" width="${width}" role="img"
      aria-label="${esc(nodes.map(n=>fmt(n.v)).join(", "))}">${paths}${circles}</svg>`;
  }

  function tree(values) {
    if (!values.length || values[0] == null) return "∅";
    if (values.length > 70 || values.some(v => typeof v === "object" && v !== null || fmt(v).length>6)) return strip(values);
    const nodes = [{v:values[0],y:22}], edges = [];
    let cursor = 1;
    for (let i=0; i<nodes.length && cursor<values.length; i++) {
      for (const side of ["left","right"]) {
        const v = values[cursor++];
        if (v == null) continue;
        nodes[i][side] = nodes.length;
        edges.push([i,nodes.length]);
        nodes.push({v, y:nodes[i].y + 52, mark: [235,236].includes(id) && [args.p,args.q].includes(v)});
      }
    }
    let x = 23;
    function place(i) {
      if (i == null) return;
      place(nodes[i].left);
      nodes[i].x = x;
      x += 41;
      place(nodes[i].right);
    }
    place(0);
    return plot(nodes, edges, x-17, nodes.at(-1).y + 23);
  }

  function graph(value, adjacency) {
    const directed = [207,210,685,743,797,802,841,2097].includes(id);
    const edges = adjacency ? value.flatMap((row,i) => row.map(j => [i,j])) :
      [207,210].includes(id) ? value.map(([a,b]) => [b,a]) : value;
    const n = adjacency ? value.length : Number(args.n || args.numCourses || 0);
    const start = [133,684,685,743].includes(id) ? 1 : 0;
    if (n > 16 || edges.length > 24 || edges.some(e => e.length < 2 || e.length > 3 || e.some(v => typeof v === "object"))) return matrix(value);
    const ids = [...new Set([...Array.from({length:n}, (_,i)=>i+start), ...edges.flatMap(e => e.slice(0,2))])];
    if (!ids.length || ids.length>16 || ids.some(v=>fmt(v).length>4)) return matrix(value);
    const radius = Math.max(53,ids.length*9);
    const nodes = ids.map((v,i) => {
      const angle = 2 * Math.PI * i / ids.length - Math.PI / 2;
      return {v, x:radius+24+radius*Math.cos(angle), y:radius+24+radius*Math.sin(angle),
        mark: v === args.source || v === args.destination};
    });
    const links = edges.map(([u,v,w]) => [ids.indexOf(u),ids.indexOf(v),w]);
    const caption = [207,210].includes(id) ? tr("A → B nghĩa là học A trước B.", "A → B means take A before B.") : "";
    return plot(nodes, links, 2*radius+48, 2*radius+48, directed) + (caption ? hint(caption) : "");
  }

  function table(rows) {
    if (!Array.isArray(rows)) {
      if (rows && typeof rows === "object") return Object.entries(rows).map(([k,v]) =>
        `<div class="lp-table-name">${esc(k)}</div>${table(v)}`).join("");
      return text(rows);
    }
    if (!rows.length || !rows[0] || typeof rows[0] !== "object") return strip(rows);
    const fields = Object.keys(rows[0]);
    return `<table><thead><tr>${fields.map(k=>`<th>${esc(k)}</th>`).join("")}</tr></thead>
      <tbody>${rows.map(row=>`<tr>${fields.map(k=>`<td class="${row?.[k] === "?" ? "marked" : ""}">${text(row?.[k])}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }

  function intervals(rows) {
    if (!rows.length || rows.some(r => !Array.isArray(r) || !Number.isFinite(r[0]) || !Number.isFinite(r[1]))) return strip(rows);
    const min = Math.min(...rows.map(r=>r[0])), max = Math.max(...rows.map(r=>r[1]));
    const span = Math.max(1, max - min);
    return `<div class="lp-timeline">${rows.map(([a,b]) =>
      `<div><span style="margin-left:${(a-min)/span*100}%;width:${Math.max(1,(b-a)/span*100)}%"><b>${a}</b><b>${b}</b></span></div>`).join("")}</div>`;
  }

  function picture({kind,value}) {
    switch (kind) {
      case "bars": return bars(value);
      case "tree": return tree(list(value));
      case "grid": return matrix(value);
      case "edges": case "adjacency": return graph(value, kind === "adjacency");
      case "intervals": return intervals(value);
      case "table": return table(value);
      case "paths": {
        const [r,c] = value;
        if (r*c > 100 || r < 1 || c < 1) return text(r) + " × " + text(c);
        return matrix(Array.from({length:r}, (_,i) => Array.from({length:c}, (_,j) =>
          !i && !j ? "↘" : i === r-1 && j === c-1 ? "⚑" : "·")));
      }
      case "words": return value.map(word=>strip(Array.from(String(word)), "word")).join("");
      case "street": return strip(Array.from(String(value), c => c === "H" ? "⌂" : "·")) +
        hint(tr("⌂ nhà · chỗ đặt xô", "⌂ house · space for a bucket"));
      case "bulbs": {
        const bulbs = id === 672 && value <= 24 ? Array.from({length:value},(_,i)=>i+1) : list(value);
        return strip(bulbs, "bulbs") + hint(id === 672 ? tr("Ban đầu tất cả đèn đều sáng.", "All bulbs start on.") :
          tr("Mỗi ô là một lần bật hoặc tắt đèn mang số đó.", "Each tile toggles the light with that number."));
      }
      case "links": case "operations": case "coins": return strip(list(value), kind);
      case "array": return strip(value);
      case "text": return value.length <= 40 && !value.includes("://") ? strip(Array.from(value), "letters") : `<b>${text(value)}</b>`;
      default: return typeof value === "object" && value ? table(value) : `<b class="lp-scalar">${text(value)}</b>`;
    }
  }
  const items = model.items.map(item => `<div class="lp-arg">
    ${item.name ? `<div class="lp-label">${esc(item.name)}</div>` : ""}${picture(item)}</div>`).join("");
  const blank = quiz.strip ? strip(quiz.strip,"array",true) : quiz.row ? table([quiz.row]) : "";
  return `<div class="learn-picture">${items}${blank ? `<div class="lp-target">↓${blank}</div>` : ""}</div>`;
}
