"use strict";

window.excel631 = (() => {
  const examples = [
    ["Set(A1,2); Set(A2,3); Sum(B1,A1:A2); Get(B1); Set(A2,5); Get(B1)", "Đổi ô nguồn","Change a source"],
    ["Set(A1,2); Sum(C3,A1,A1:B2); Set(B2,2); Get(C3)", "Vùng trùng","Overlap"],
    ["Set(A1,3); Sum(B1,A1); Sum(C1,A1,B1); Set(A1,5); Get(C1)", "Nhiều tầng","Chained sums"],
    ["Set(A1,8); Sum(B1,A1); Set(B1,2); Set(A1,4); Get(B1)", "Ghi đè","Overwrite"],
  ];
  const cache = new WeakMap();
  const state = tone=>tone ? `data-study-state="${tone}"` : "";
  const badge = (label,tone)=>`<b ${state(tone)}>${label}</b>`;
  // Resolve display values only on writes. Python's memo and running totals stay separate.
  function display(cells) {
    const values = {};
    function read(key) {
      if (key in values) return values[key];
      const cell = cells[key];
      const value = cell?.counts ? Object.entries(cell.counts).reduce((s,[k,n])=>s+n*read(k),0) : cell?.val ?? 0;
      values[key] = value;
      return value;
    }
    Object.keys(cells).forEach(read);
    return values;
  }
  function model(trace) {
    if (cache.has(trace)) return cache.get(trace);
    const sheet = trace[0].excel631View.sheet;
    const frames = [{kind:"predict",index:0}], jumps = {}, outputs = [];
    let cells = {}, values = {}, preview;
    const rows = trace.map((step,index)=>{
      const v = step.excel631View, op = sheet.operations[v.current];
      const l = Object.fromEntries(step.vars.map(x=>[x.name,x.value]));
      const store = v.source==="self.formulas[cell] = counts";
      const previous = values;
      if (store || v.source.startsWith("self.formulas.pop") || v.scope==="set" && v.complete) {
        if (store && !preview) preview = {cells,values,op,counts:l.counts};
        cells = {...cells};
        if (store) cells[l.cell] = {counts:l.counts,refs:op.refs};
        else if (v.complete) cells[l.cell] = {val:l.val};
        else if (cells[l.cell]?.counts) delete cells[l.cell];
        values = display(cells);
        if (store || v.complete) (jumps[l.cell] ??= []).push(index);
      }
      if (v.complete && v.returned!=null) outputs.push([op.cell,v.returned]);
      if (v.complete || store || (v.source.startsWith("total +=") && v.stack.length===1 && Object.keys(cells[l.cell].counts).length<=6)) {
        frames.push({kind:step.final?"result":"walk",index});
      }
      return {v,l,op,cells,values,previous,outputs:outputs.slice(),index};
    });
    const data = {sheet,frames,rows,jumps,preview};
    cache.set(trace,data);
    return data;
  }

  function scene(m,row,t,trial=null,debug=false) {
    const {v,l,index} = row;
    const {op,cells,values} = trial ? m.preview : row;
    const dest = op?.cell;
    const target = v.stack[0] || dest;
    const formula = cells[target];
    const counts = trial ? m.preview.counts : l.counts ?? formula?.counts ?? {};
    const focus = v.stack.at(-1) || target;
    const src = /^counts\[|^src =|^total \+=|^value =|^for src/.test(v.source) && v.branch!==false ? l.src : null;
    const selected = trial?.selected;
    const ready = trial && selected.size===Object.keys(counts).length;
    const text = m.sheet.operations.map(x=>x.text).join("; ");
    const preset = examples.findIndex(([input])=>text===input);
    const menu = `<select data-ex-case aria-label="${t("Ví dụ","Example")}"><option disabled hidden ${preset<0?"selected":""}>${t("Tùy chỉnh","Custom")}</option>${examples.map(([input,vi,en],i)=>
      `<option value="${i}" data-preview="${input.split("; ").at(-1)} · ${input.split("; ").length} ops" ${i===preset?"selected":""}>${t(vi,en)}</option>`).join("")}</select>`;
    const cols = [..."ABCDEFGH"].slice(0,m.sheet.width);
    const grid = cols.map(c=>`<small>${c}</small>`);
    for (let r=1; r<=m.sheet.height; r++) {
      grid.push(`<small>${r}</small>`);
      for (const col of cols) {
        const key = col+r, n = counts[key], val = values[key] ?? 0;
        const changed = !trial && row.previous[key]!==values[key] && key!==dest;
        let tone = cells[key] ? "visited" : "";
        if (trial) {
          if (selected.has(key)) tone="correct";
          if (trial.wrong===key) tone="invalid";
          else if (key===dest) tone=ready?"best":"current";
        } else if (key===src || key===focus && !v.complete) tone="current";
        else if (key===dest && v.complete) tone=op.type==="set"?"correct":"best";
        else if (changed) tone="best";
        else if (n) tone="correct";
        const label = trial && key===dest ? ready ? trial.total : "?" :
          changed && row.previous[key]!=null ? `${row.previous[key]}→${val}` : cells[key] || n && !trial || key===focus ? val : "·";
        const jump = m.jumps[key]?.find(i=>i>index) ?? m.jumps[key]?.[0];
        const action = trial && !ready ? `data-picture-move="${key}"` : debug && jump!=null ? `data-ex-jump="${jump}"` : "";
        const tag = action?"button":"span";
        grid.push(`<${tag} class="ex-cell" ${state(tone)} ${action} aria-label="${key} · ${label}" ${key===focus?"data-focus":""}>
          <i>${cells[key]?.counts || trial && key===dest ? "Σ" : ""}</i>${label}
          ${n>1 && (!trial || selected.has(key)) ? `<em>×${n}</em>` : ""}</${tag}>`);
      }
    }
    let formulaText = op ? op.type==="sum" ? `${dest} = SUM(${op.refs.join(", ")})` :
      op.type==="set" ? `${dest} ← ${op.value}` : `GET(${dest})` : "Excel()";
    if (op?.type==="get" && formula?.refs) formulaText += ` = SUM(${formula.refs.join(", ")})`;
    let status = "";
    if (trial) {
      status = trial.wrong ? badge(`${trial.wrong} ✕`,"invalid") :
        ready ? badge(`${dest} = ${trial.total} ✓`,"best") : t("Chọn các ô nguồn","Select the source cells");
      status += badge(`${selected.size}/${Object.keys(counts).length}`,"visited");
    } else if (v.source.startsWith("total +=")) {
      status = badge(l.src,"current")+`${l.total-l.value*l.count} + ${l.value} × ${l.count} = `+badge(l.total,"correct");
    } else if (v.complete && v.returned!=null) {
      status = Object.entries(counts).slice(0,5).map(([k,n])=>badge(`${values[k]??0}${n>1?" × "+n:""}`,"correct")).join(" + ");
      if (Object.keys(counts).length>5) status+=" + …";
      status += (status?" = ":"")+badge(`${dest} · ${v.returned}`,"best");
    } else if (v.stack.length) {
      status = v.stack.map(x=>badge(x,x===focus?"current":"visited")).join(" → ");
      if (v.returning) status+=` = ${v.returned}`;
      else if (v.source==="if cell in memo:" && v.branch) status+=badge("memo ✓","correct");
    } else if (op?.type==="sum") {
      status = Object.entries(counts).slice(0,6).map(([k,n])=>badge(k+(n>1?" × "+n:""),k===src?"current":"correct")).join(" + ");
      status += (Object.keys(counts).length>6?" …":"")+" → "+badge(dest,"current");
    } else if (op?.type==="set" && v.complete) {
      status = badge(`${dest} = ${op.value}`,"correct");
      for (const [k,num] of Object.entries(values)) if (k!==dest && num!==row.previous[k]) status+= " → "+badge(`${k} = ${num}`,"best");
    } else status = op ? badge(dest,"current") : t("Bảng trống","Empty sheet");
    return `<section class="ex631" data-source-line="${v.line}">
      <header>${menu}<strong>${trial?"":`${v.current+1}/${m.sheet.operations.length} · `}${formulaText}</strong></header>
      <div class="ex-scroll"><div class="ex-grid" style="--cols:${cols.length}"><small>ƒx</small>${grid.join("")}</div></div>
      <div class="ex-status" role="status">${status}</div>
      ${!trial && row.outputs.length ? `<footer>${row.outputs.map(([k,x])=>badge(k+" · "+x,"visited")).join(" → ")}</footer>` : ""}
    </section>`;
  }
  function center(root) {
    const box = root.querySelector(".ex-scroll"), cell = box?.querySelector("[data-focus]");
    if (cell) {
      box.scrollLeft = cell.offsetLeft - box.clientWidth/2 + cell.clientWidth/2;
      box.scrollTop = cell.offsetTop - box.clientHeight/2 + cell.clientHeight/2;
    }
  }
  function lesson(trace) {
    const m = model(trace);
    let trial = {selected:new Set(),total:0};
    return {
      frames:m.frames,snapToMilestones:true,center,
      goal:t=>m.preview ? t("Bấm các ô được SUM cộng vào "+m.preview.op.cell+".","Tap the cells that contribute to "+m.preview.op.cell+".") :
        t("SET ghi số. GET đọc số.","SET writes. GET reads."),
      board(frame,guess,language) {
        return scene(m,m.rows[frame.index],(vi,en)=>language==="vi"?vi:en,frame.kind==="predict" && m.preview ? trial : null);
      },
      move(key) {
        const n = m.preview.counts[key];
        trial.wrong = n ? null : key;
        if (n && !trial.selected.has(key)) {
          trial.selected.add(key);
          trial.total += (m.preview.values[key]??0)*n;
        }
      },
      reset(){trial={selected:new Set(),total:0};},
    };
  }
  function debug() {
    const m = model(steps), root = document.getElementById("treeView");
    root.innerHTML = scene(m,m.rows[stepIndex],(vi,en)=>lang==="vi"?vi:en,null,true);
    center(root);
  }
  const panel = document.getElementById("vizPanel");
  panel.addEventListener("change",e=>{
    if (!e.target.matches("[data-ex-case]")) return;
    stopPlay();
    document.getElementById("arrInput").value=examples[Number(e.target.value)][0];
    document.getElementById("param-H").value=4;
    document.getElementById("param-W").value="D";
    runViz();
  });
  panel.addEventListener("click",e=>{
    const btn=e.target.closest("[data-ex-jump]");
    if (!btn) return;
    stopPlay();
    stepIndex=Number(btn.dataset.exJump);
    renderStep();
  });
  return {lesson,debug};
})();

function renderDesignExcel631View() { window.excel631.debug(); }
