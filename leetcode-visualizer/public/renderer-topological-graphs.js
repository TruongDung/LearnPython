"use strict";

window.topoGraphs = (() => {
  const presets = {
    210: [
      ["1-0,2-0,3-1,3-2",4,"Hai nhánh","Two branches"],
      ["1-0,2-1,0-2",3,"Chu trình","Cycle"],
      ["[]",3,"Độc lập","Independent"],
    ],
    269: [
      ["wrt,wrf,er,ett,rftt",null,"Từ điển","Dictionary"],
      ["abc,ab",null,"Sai tiền tố","Invalid prefix"],
      ["z,x,z",null,"Chu trình","Cycle"],
      ["za,zb,ca,cb",null,"Cặp lặp","Repeated pair"],
    ],
    310: [
      ["0-1,1-2,1-3,3-4,3-5",6,"Hai tâm","Two centers"],
      ["0-1,0-2,0-3",4,"Hình sao","Star"],
      ["0-1,1-2,2-3,3-4,4-5,5-6",7,"Nhiều lớp","Multiple layers"],
      ["[]",1,"Một đỉnh","Single node"],
    ],
    444: [
      ["1,2,3,4","1,2; 2,3; 3,4","Ví dụ 1","Example 1"],
      ["1,2,3","1,2; 1,3","Ví dụ 2","Example 2"],
      ["1,2,3","1,2","Ví dụ 3","Example 3"],
      ["1,2,3","1,3; 3,2","Ví dụ 4","Example 4"],
    ],
  };
  const goals = {
    210: ["Học A trước B nếu có A → B. Xếp đủ các môn.", "A → B means take A before B. Schedule every course."],
    269: ["So hai từ kề nhau. Chỉ cặp chữ khác nhau đầu tiên quyết định thứ tự.",
      "Compare neighboring words. Only the first differing letters determine the order."],
    310: ["Chọn gốc sao cho đường xa nhất từ gốc ngắn nhất.", "Pick a root that minimizes the longest path from it."],
    444: ["Các dãy con có buộc ta xếp đúng một cách như dãy đích không?", "Do the subsequences force exactly the target order?"],
  };
  const cache = new WeakMap();
  const state = tone => tone ? `data-study-state="${tone}"` : "";
  const chip = (x,tone) => `<b ${state(tone)}>${x}</b>`;
  const strip = (label,items,tone) => `<div class="tg-strip"><small>${label}</small>${items.length ?
    items.map(x => chip(x,tone)).join("") : "∅"}</div>`;
  const choice = (value,label,tone) => `<button type="button" data-picture-move="${value}" ${state(tone)}>${label}</button>`;

  // The same positions are used for prediction, graph construction and traversal.
  function positions(nodes, edges, tree) {
    const graph = new Map(nodes.map(x => [x,[]]));
    const degree = new Map(nodes.map(x => [x,0]));
    for (const [a,b] of edges) {
      graph.get(a).push(b);
      if (tree) graph.get(b).push(a);
      degree.set(b, degree.get(b)+1);
    }
    const rank = new Map();
    const queue = nodes.filter(x => !degree.get(x));
    if (tree) {
      const walk = start => {
        const path = [start];
        rank.clear();
        rank.set(start,0);
        for (const x of path) for (const y of graph.get(x)) {
          if (!rank.has(y)) {
            rank.set(y,rank.get(x)+1);
            path.push(y);
          }
        }
        return path.at(-1);
      };
      const end = walk(walk(nodes[0]));
      // Split a two-center tree along its middle edge for a symmetric view.
      const diameter = rank.get(end);
      if (diameter % 2 === 1) {
        let right = end;
        const parent = x => graph.get(x).find(y=>rank.get(y)===rank.get(x)-1);
        while (rank.get(right) > (diameter+1)/2) right = parent(right);
        const left = parent(right);
        const sides = [[left,right,-1],[right,left,1]];
        for (const [x,prev,delta] of sides) for (const y of graph.get(x)) {
          if (y===prev) continue;
          rank.set(y,rank.get(x)+delta);
          sides.push([y,x,delta]);
        }
      }
    } else {
      for (const x of queue) {
        if (!rank.has(x)) rank.set(x,0);
        for (const y of graph.get(x)) {
          rank.set(y,Math.max(rank.get(y) || 0,rank.get(x)+1));
          degree.set(y,degree.get(y)-1);
          if (!degree.get(y)) queue.push(y);
        }
      }
    }
    const points = new Map();
    if (!tree && queue.length !== nodes.length) {
      const radius = Math.max(68,nodes.length*14);
      nodes.forEach((x,i) => {
        const angle = 2*Math.PI*i/nodes.length;
        points.set(x,[radius+44-radius*Math.cos(angle),radius+44+radius*Math.sin(angle)]);
      });
      return {points, width:2*radius+88, height:2*radius+88};
    }
    const groups = [];
    for (const x of nodes) (groups[rank.get(x)] ??= []).push(x);
    const height = Math.max(138,Math.max(...groups.map(g=>g.length))*78+12);
    const gap = groups.length <= 3 ? 132 : groups.length === 4 ? 110 : 94;
    groups.forEach((g,i) => g.forEach((x,j) => points.set(x,[42+i*gap,height/2+(j-(g.length-1)/2)*78])));
    return {points, width:84+(groups.length-1)*gap, height};
  }

  function model(trace) {
    if (cache.has(trace)) return cache.get(trace);
    const first = trace[0].topoView || trace[0].floodBatchView;
    const {id,truncated} = first, args = first.args || first.input;
    const tree = id === 310;
    const nodes = id === 444 ? args[0] : id === 269 ? [...new Set(args[0].join(""))] :
      Array.from({length:Math.min(args[0],26)},(_,i)=>i);
    const partial = id === 210 && args[0] > nodes.length;
    const edges = [], jumps = new Map(), frames = [{kind:"predict",index:0}];
    const rows = trace.map((step,index) => {
      const v = step.topoView || step.floodBatchView, l = v.locals;
      const source = tree ? v.source.text : v.source;
      const {branch} = v;
      const row = {l,index,source,branch,line:step.codeLines[0],final:index===trace.length-1,
        removed:v.state?.removed || [],layer:v.state?.layer, queue:l.queue || l["list(queue)[:16]"] || [],
        order:l.order || l["list(order)[:16]"] || [], degree:l.indegree || l["list(indegree)[:16]"] || {}};
      const add = /^graph\[.+\]\.(append|add)/.test(source);
      if (tree) {
        if (add) row.edge = [l.a,l.b];
        if (source.includes(".remove(leaf)") || source.includes(".pop()")) row.edge = [l.leaf,l.neighbor];
        if (source.includes(".remove(leaf)")) jumps.set(l.leaf,index);
        if (/^leaves = |\.remove\(leaf\)|^next_leaves\.append/.test(source)) row.walk = true;
      } else {
        if (add || /^indegree\[.+\] \+=/.test(source) || source.startsWith("if b not")) {
          row.edge = id === 210 ? [l.prereq,l.course] : [l.a,l.b];
          if (add && row.edge.every(x=>nodes.includes(x))) edges.push([...row.edge,index]);
          row.walk = source.includes("+=") || branch === false;
        }
        if (/^indegree\[nxt\] -=|^if indegree\[nxt\]|^queue.append\(nxt\)/.test(source)) row.edge = [l.cur,l.nxt];
        if (source === "order.append(cur)") jumps.set(l.cur,index);
        if (source === "order = []" || source === "order.append(cur)" || source === "queue.append(nxt)" ||
            (branch && /^if (len\(queue\)|len\(first\)|len\(seen\))/.test(source))) row.walk = true;
      }
      if (row.final || row.walk) frames.push({index,kind:row.final?"result":"walk"});
      return row;
    });
    if (tree) for (const [a,b] of args[1]) edges.push([a,b,0]);
    const answer = (trace.at(-1).topoView || trace.at(-1).floodBatchView).answer;
    const m = {id,args,tree,nodes,edges,jumps,rows,answer,frames,partial,truncated,...positions(nodes,edges,tree)};
    cache.set(trace,m);
    return m;
  }

  function menu(m,t) {
    const [a,b] = m.args;
    const input = m.id === 444 || m.id === 269 ? a.join(",") : b.map(x=>x.join("-")).join(",") || "[]";
    const param = m.id === 444 ? b.map(x=>x.join(",")).join("; ") : m.id === 269 ? null : a;
    const preset = presets[m.id].findIndex(([value,p])=>input===value && p===param);
    return `<select data-tg-case="${m.id}" aria-label="${t("Ví dụ","Example")}">
      <option disabled hidden ${preset<0?"selected":""}>${t("Tùy chỉnh","Custom")}</option>
      ${presets[m.id].map(([value,p,vi,en],i)=>`<option value="${i}" data-preview="${m.id===444?p:value}" ${i===preset?"selected":""}>${t(vi,en)}</option>`).join("")}
    </select>`;
  }

  function compare(words) {
    const [a,b=""] = words;
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    return {a,b,i, diff:i < Math.min(a.length,b.length), bad:i===b.length && i<a.length};
  }

  function letters({a,b,i,bad},at) {
    const offset = Math.max(0,at-5);
    return `<div class="tg-words">${[a,b].map(word=>`<div>${offset?"…":""}${[...word].slice(offset,offset+10)
      .map((c,j)=>chip(c,j+offset===at ? bad?"invalid":"current" : j+offset<Math.min(i,at)?"visited":"")).join("")}${word.length>offset+10?"…":""}</div>`).join("")}</div>`;
  }

  function longest(m,root) {
    const paths = [[root]];
    for (const path of paths) for (const [a,b] of m.edges) {
      const next = path.at(-1) === a ? b : path.at(-1) === b ? a : null;
      if (next != null && next !== path.at(-2)) paths.push([...path,next]);
    }
    return paths.at(-1);
  }

  function diagram(m,row,trial,t) {
    const {l,order,queue,degree,final,removed,source,edge} = row;
    const path = trial?.path || [];
    const done = trial ? trial.order : order;
    const blocked = final && (m.id===210 || m.id===269) && !m.answer.length && l.order!=null;
    const failed = m.id === 444 && (final && !m.answer || source.includes("len(queue)") && row.branch);
    function color(x) {
      if (trial) {
        if (m.tree && x === trial.pick) return m.answer.includes(x) ? "correct" : "current";
        if (path.includes(x) || done.includes(x)) return "visited";
        if (trial.blocked === x) return "invalid";
        return "";
      }
      if (m.tree) {
        if (final && m.answer.includes(x)) return "best";
        if (removed.includes(x)) return "visited";
        if (/leaf|neighbor/.test(source) && x===l.leaf) return "current";
        if (l.next_leaves?.includes(x)) return "correct";
        if (l.leaves?.includes(x)) return "current";
      }
      if (failed && (queue.includes(x) || !l.seen.includes(x) || order.length === m.nodes.length && order.indexOf(x)!==m.nodes.indexOf(x))) return "invalid";
      if ((blocked || (failed && !queue.length && l.order)) && !done.includes(x)) return "invalid";
      if (final && done.includes(x) && !failed && !blocked) return "best";
      if (m.id===444 && queue.length>1 && queue.includes(x)) return "invalid";
      if (edge?.includes(x) && !done.includes(x)) return "current";
      if (source.includes("cur") && l.cur===x && !final && row.branch!==false) return "current";
      if (done.includes(x)) return "visited";
      if (queue.includes(x)) return "correct";
      if (source.includes("node") && l.node===x && row.branch!==false) return "current";
      return "";
    }
    const arrows = m.edges.map(([a,b,at])=>{
      if (m.id===269 && (trial || row.index<at)) return "";
      const [x,y] = m.points.get(a), [u,v] = m.points.get(b);
      const active = edge?.[0]===a && edge[1]===b || (path.includes(a) && path.includes(b));
      const dim = removed.includes(a) || removed.includes(b) || done.includes(a);
      const reverse = !m.tree && m.edges.some(([c,d])=>a===d && b===c);
      const len = Math.hypot(u-x,v-y) || 1, dx = (u-x)/len, dy = (v-y)/len;
      const bend = reverse ? 38 : len>150 && y===v ? -56 : 0;
      const curve = a===b ? `M${x-17},${y-16} c-39,-44 73,-44 34,0` :
        `M${x},${y} Q${(x+u)/2-dy*bend},${(y+v)/2+dx*bend} ${u},${v}`;
      const angle = Math.atan2((v-y)/2-dx*bend,(u-x)/2+dy*bend);
      const tip = a===b ? `${x+17} ${y-16}` : `${u-24*Math.cos(angle)} ${v-24*Math.sin(angle)}`;
      const tone = active ? "current" : dim ? "visited" : blocked ? "invalid" : "";
      return `<g ${state(tone)} opacity="${dim && !active ? .48 : trial || row.index>=at ? 1 : .25}">
        <path d="${curve}" fill="none" stroke="currentColor" stroke-width="${active?4:2}"/>
        ${m.tree?"":`<path transform="translate(${tip}) rotate(${a===b?132:angle*180/Math.PI})" d="M0 0L-10 -5V5Z" fill="currentColor"/>`}
      </g>`;
    }).join("");
    const vertices = m.nodes.map(x=>{
      const [x0,y0] = m.points.get(x);
      const click = trial && (m.tree || m.id===210) ? `data-picture-move="${x}"` :
        !trial && m.jumps.has(x) ? `data-tg-jump="${m.jumps.get(x)}"` : "";
      const tag = click ? "button" : "span";
      const tone = color(x);
      const badge = !trial && !m.tree && degree[x]!=null && !done.includes(x) && !final;
      return `<${tag} class="tg-node ${removed.includes(x)?"tg-gone":""}" ${click} ${state(tone)}
        style="left:${x0}px;top:${y0}px" ${tone==="current"?"data-focus":""}>${x}${badge?`<small>${degree[x]}</small>`:""}</${tag}>`;
    }).join("");
    return `<div class="tg-scroll"><div class="tg-canvas" data-width="${m.width}" style="width:${m.width}px;height:${m.height}px">
      <svg aria-hidden="true" viewBox="0 0 ${m.width} ${m.height}">${arrows}</svg>${vertices}</div></div>`;
  }

  function predict(m,trial,t) {
    const {pick,order,blocked,path} = trial;
    if (m.tree) {
      if (pick == null) return t("Bấm thử một gốc để đo chiều cao","Pick a root to measure its height");
      return chip(`${t("Gốc","Root")} ${pick} · h = ${path.length-1}`,"current") +
        (m.answer.includes(pick) ? chip(t("✓ Thấp nhất","✓ Minimum"),"correct") : t("Thử gần tâm hơn","Try closer to the center"));
    }
    if (m.id===210) {
      const unmet = m.edges.filter(([a,b])=>b===blocked && !order.includes(a)).map(([a])=>a);
      const stuck = !m.nodes.some(x=>!order.includes(x) && !m.edges.some(([a,b])=>b===x && !order.includes(a)));
      const feedback = blocked != null ? chip(`${unmet.join(", ")} → ${blocked}`,"invalid") :
        order.length===m.nodes.length ? chip("✓","correct") :
        stuck ? chip(t("Chu trình → []","Cycle → []"),"invalid") : t("Chọn môn học tiếp","Pick the next course");
      return feedback + (order.length ? strip(t("Đã học","Taken"),order,"visited") : "") +
        (order.length || blocked!=null ? choice("reset","↺") : "");
    }
    let options, correct;
    if (m.id===269) {
      const pair = compare(m.args[0]);
      const {a,b,i,diff,bad} = pair;
      options = diff ? [`${a[i]} → ${b[i]}`,`${b[i]} → ${a[i]}`] :
        [t("Đúng tiền tố","Valid prefix"),t("Sai tiền tố","Invalid prefix")];
      correct = bad ? 1 : 0;
      if (m.args[0].length===1) return t("Một từ chưa xác định thứ tự chữ","One word gives no letter constraints");
    } else {
      options = [t("Có","Yes"),t("Không","No")];
      correct = m.answer ? 0 : 1;
    }
    return options.map((x,i)=>choice(i,x,pick===i ? i===correct?"correct":"invalid" : "")).join("") +
      (pick==null?"":pick===correct?"✓":t("Thử lại","Try again"));
  }

  function caption(m,row,t) {
    const {source,edge,l,queue,branch,final,layer} = row;
    if (final) {
      if (m.tree) return strip(t("Gốc tối ưu","Best roots"),m.answer,"best");
      if (m.id===444) {
        if (m.answer) return chip("✓ True","best");
        const reason = queue.length>1 ? t("Nhiều lựa chọn","Multiple choices") :
          l.seen.length<m.nodes.length ? t("Thiếu số","Missing values") :
          row.order.length<m.nodes.length ? t("Chu trình","Cycle") : t("Sai thứ tự","Order mismatch");
        return chip(reason+" → False","invalid");
      }
      if (!m.answer.length) return chip((l.order ? t("Chu trình","Cycle") : t("Sai tiền tố","Invalid prefix"))+
        (m.id===269?' → ""':" → []"),"invalid");
      return strip(t("Kết quả","Result"),[...m.answer],"best");
    }
    if (m.tree) {
      if (edge) return chip(edge.join(source.includes("leaf") ? " ✂ " : " — "),"current");
      if (source.startsWith("next_leaves.append")) return chip(`+ ${l.neighbor}`,"correct");
      return l.leaves ? `${t("Lớp","Layer")} ${layer || 1} · ${t("Còn","Left")} ${m.nodes.length-row.removed.length}` :
        t("Nối các đỉnh","Connect nodes");
    }
    if (source.startsWith("if len(queue)") && branch) return chip(`${queue.length} ≠ 1`,"invalid");
    if (source.startsWith("if len(first)") && branch) return chip(t("Sai tiền tố","Invalid prefix"),"invalid");
    if (source.startsWith("if len(seen)") && branch) return chip(`${l.seen.length} ≠ ${m.nodes.length}`,"invalid");
    if (source.includes("queue.append")) return chip(`+ ${source.includes("nxt") ? l.nxt : l.node}`,"correct");
    if (edge) {
      const x = edge[1], d = row.degree[x];
      return chip(edge.join(" → "),"current") + (branch===false && source.startsWith("if b") ? t("Đã có","Already linked") :
        d!=null && source.includes("=") && !source.startsWith("if") ? `${d+(source.includes("-=")?1:-1)} → ${d}` : "");
    }
    if (source==="if a != b:") return chip(`${l.a} ${branch?"≠":"="} ${l.b}`,"current");
    if (source.includes("cur") && branch!==false) return chip(`cur = ${l.cur}`,"current");
    if (m.id===444 && l.queue) return t("Mỗi lượt chỉ được có 1 lựa chọn","Exactly one choice per turn");
    return l.queue ? t("Chọn đỉnh có bậc vào 0","Pick a node with indegree 0") :
      t("Tạo các mũi tên","Build arrows");
  }

  // Show two concrete completions in Learn. The Python debugger still stops at the ambiguity.
  function alternatives(m,row,t) {
    return row.queue.slice(0,2).map((first,i) => {
      const order = [...row.order,first];
      while (order.length < m.nodes.length) {
        const next = m.nodes.find(x=>!order.includes(x) && !m.edges.some(([a,b])=>b===x && !order.includes(a)));
        if (next==null) break;
        order.push(next);
      }
      const complete = order.length===m.nodes.length;
      const label = complete ? t("Cách","Order")+" "+(i+1) : t("Bị kẹt","Blocked");
      return `<div class="tg-strip"><small>${label}</small>${order.map(x=>chip(x,x===first?"current":"visited")).join("")}</div>`;
    }).join("");
  }

  function scene(m,row,t,trial=null,debug=false) {
    const {l,source,final} = row;
    let top = "", bottom = "";
    if (m.id===269 && !l.queue) {
      const pair = compare(l.first ? [l.first,l.second] : m.args[0]);
      const at = trial || source.startsWith("for first") || source.startsWith("if len(first)") ||
        l.i==null || pair.bad ? pair.i : l.i;
      top = letters(pair,at);
      if (trial && m.args[0].length>1) top += `<strong>${t("Cặp này cho biết điều gì?","What does this pair tell us?")}</strong>`;
    } else if (m.id===444) {
      top = strip(t("Đích","Target"),m.nodes,"") + (!l.queue ? `<div class="tg-seqs">${m.args[1].map(seq=>
        chip(seq.join(" → "),l.seq?.join()===seq.join()?"current":"")).join("")}</div>` : "");
    } else if (m.tree) {
      top = trial ? t("Gốc nào cho cây thấp nhất?","Which root gives the shortest tree?") :
        t("Bỏ lá theo từng lớp","Remove leaves layer by layer");
    } else if (trial) top = t("Môn trước → Môn sau","Prerequisite → Course");
    if (!trial && !m.tree && !final) top += `<small>${t("Số nhỏ = mũi tên đi vào còn lại","Badge = remaining incoming arrows")}</small>`;
    if (!trial && m.tree && l.leaves && !final) {
      const leaves = l.leaves.filter(x=>!row.removed.includes(x));
      bottom = strip(debug?"leaves":t("Lá","Leaves"),debug ? l.leaves : leaves,"current");
      if (debug || (l.next_leaves?.length && source!=="leaves = next_leaves")) {
        bottom += strip(debug?"next_leaves":t("Lớp sau","Next layer"),l.next_leaves || [],"correct");
      }
    } else if (!trial && !m.tree && (l.queue || l["len(queue)"]!=null) && (!final || m.id===444)) {
      bottom = strip(debug?"queue":t("Sẵn sàng","Ready"),row.queue,m.id===444 && row.queue.length>1?"invalid":"correct") +
        strip(debug?"order":t("Đã xếp","Placed"),row.order,"visited");
    }
    if (!debug && m.id===444 && final && row.queue.length>1) {
      bottom = alternatives(m,row,t);
    }
    return `<section class="tg-view" data-source-line="${row.line}">
      <header>${menu(m,t)}${top}</header>
      ${trial && m.id===269 ? "" : diagram(m,row,trial,t)}
      <div class="tg-status" role="status">${trial ? predict(m,trial,t) : caption(m,row,t)}</div>
      <div class="tg-bottom">${bottom}</div>
      ${m.partial || m.truncated ? `<small>${t("Minh hoạ rút gọn","Partial visualization")}</small>` : ""}
    </section>`;
  }

  function center(root) {
    const box = root.querySelector(".tg-scroll");
    const node = box?.querySelector("[data-focus]");
    if (!box) return;
    box.scrollLeft = (node?.offsetLeft ?? box.scrollWidth/2)-box.clientWidth/2;
    box.scrollTop = (node?.offsetTop ?? box.scrollHeight/2)-box.clientHeight/2;
  }

  const translate = language => (vi,en) => language==="vi"?vi:en;
  function lesson(trace) {
    const m = model(trace);
    let trial = {order:[]};
    return {
      goal:t=>t(...goals[m.id]), frames:m.frames, snapToMilestones:true,
      board(frame,guess,language) {
        return scene(m,m.rows[frame.index],translate(language),frame.kind==="predict" && !m.partial ? trial : null);
      },
      move(value) {
        if (value==="reset") { trial={order:[]}; return; }
        const x = Number(value);
        trial.pick = x;
        if (m.tree) trial.path = longest(m,x);
        if (m.id===210) {
          const used = trial.order;
          trial.blocked = m.edges.some(([a,b])=>b===x && !used.includes(a)) ? x : null;
          if (trial.blocked==null && !used.includes(x)) used.push(x);
        }
      },
      reset(){trial={order:[]};}, center,
    };
  }

  function debug() {
    const root = document.getElementById("treeView"), m = model(steps);
    root.innerHTML = scene(m,m.rows[stepIndex],translate(lang),null,true);
    center(root);
  }

  const panel = document.getElementById("vizPanel");
  panel.addEventListener("click",event=>{
    const button = event.target.closest("[data-tg-jump]");
    if (!button) return;
    stopPlay();
    stepIndex = Number(button.dataset.tgJump);
    renderStep();
  });
  panel.addEventListener("change",event=>{
    const el = event.target;
    if (!el.matches("[data-tg-case]")) return;
    stopPlay();
    const id = Number(el.dataset.tgCase), [input,param] = presets[id][Number(el.value)];
    document.getElementById("arrInput").value = input;
    if (param!=null) document.getElementById(id===444?"param-sequences":"param-n").value = param;
    runViz();
  });
  return {lesson,debug};
})();
