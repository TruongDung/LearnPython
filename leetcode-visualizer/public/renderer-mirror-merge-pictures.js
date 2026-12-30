'use strict';

(() => {
  const examples = {
    2330:[
      [['abcdba'],'Một cặp lệch','One mismatch'],
      [['abxyca'],'Hai cặp lệch','Two mismatches'],
      [['abcdef'],'Quá giới hạn','Over limit'],
      [['racecar'],'Đối xứng','Palindrome'],
      [['z'],'Một chữ','One letter'],
    ],
    3066:[
      [[[2,11,10,1,3],10],'Ví dụ 1','Example 1'],
      [[[1,1,2,4,9],20],'Trùng số','Duplicates'],
      [[[7,9,8],7],'Đã đạt k','Already ≥ k'],
      [[[2,4],8],'Hai số','Two numbers'],
    ],
  };

  function menu(id,input,t) {
    const selected=examples[id].findIndex(([args])=>JSON.stringify(input)===JSON.stringify(args));
    const options = examples[id].map(([args,vi,en],i)=>{
      const preview=id===2330?args[0]:`[${args[0].join(',')}]`;
      return `<option value="${i}" data-preview="${preview}" ${i===selected?'selected':''}>${t(vi,en)}</option>`;
    }).join('');
    return `<select data-mm-case="${id}" aria-label="${t('Ví dụ','Examples')}">
      <option disabled hidden value="" ${selected<0?'selected':''}>${t('Tùy chỉnh','Custom')}</option>${options}</select>`;
  }

  // The two windows always include both current pointers, even for long strings.
  function visibleIndices(n,checked,errors) {
    if (n<=12) return Array.from({length:n},(_,i)=>i);
    const mid=Math.floor(n/2);
    const left=new Set([...errors,0,mid-1]);
    for (let i=checked-2;i<=checked+1;i++) if (i>=0 && i<mid) left.add(i);
    const sorted=[...left].sort((a,b)=>a-b);
    const all=sorted.concat(n%2?[mid]:[],sorted.slice().reverse().map(i=>n-1-i));
    return all.flatMap((v,i)=>i && v-all[i-1]>1?[null,v]:[v]);
  }

  function mirror(step,t,choice) {
    const {line,branch,locals:{s,left,right,changes}}=step.catalogLessonView;
    const {checked,mismatches}=step.mirror2330View;
    const indices=visibleIndices(s.length,checked,mismatches);
    const predict=line===4 && choice!==undefined;
    const done=step.final, ok=done && line===14;
    const twin=i=>s.length-1-i;
    const arcs=[], cells=[], fixes=[];
    const pending=line===8 && branch;
    const idx=choice==null?null:Math.min(choice,twin(choice));
    indices.forEach((i,j)=>{
      if (i==null) {
        cells.push('<div class="mm-cell gap">…</div>');
        fixes.push('<span>…</span>');
        return;
      }
      const other=twin(i), a=Math.min(i,other);
      const tried=predict && a===idx;
      const compared=a<checked || tried;
      const diff=compared && s[i]!==s[other];
      const current=!done && (i===left || i===right);
      const state=diff?'bad':compared?'good':current?'focus':'';
      if (i<other && (compared || (i===left && other===right && !done))) {
        const distance=indices.length-1-2*j;
        const height=14+distance*8;
        arcs.push(`<i class="mm-link ${state}" style="left:${100*(j+.5)/indices.length}%;width:${100*distance/indices.length}%;height:${height}px">
          <span>${compared?diff?'×':'✓':'?'}</span></i>`);
      }
      const tag=predict?'button':'div';
      const pointer=!done && !predict?(i===left && i===right?'L R':i===left?'L':i===right?'R':''):'';
      cells.push(`<${tag} class="mm-cell ${state} ${current||tried?'pointer':''}" ${predict?`type="button" data-picture-move="${i}" aria-pressed="${tried}"`:''}>
        <small>${i}</small><b>${s[i]}</b><em>${pointer}</em></${tag}>`);
      const replace=diff && i>other;
      fixes.push(`<b class="${replace?'fixed':''}">${s[replace?other:i]}</b>`);
    });
    const slots=[0,1].map(i=>`<b class="${changes>i?'bad':''}">${changes>i?'×':'·'}</b>`).join('');
    function detail() {
      if (predict && choice==null) return t('Chọn một chữ để xem chữ đối diện','Pick a letter to see its mirror');
      if (predict) return idx===twin(idx)?t('Chữ giữa · không cần đổi','Center · no change'):
        `${s[idx]} ${s[idx]===s[twin(idx)]?'=':'≠'} ${s[twin(idx)]}`;
      switch (line) {
        case 4: return 'changes = 0';
        case 5: return 'left = 0';
        case 6: return `right = ${right}`;
        case 7: return `${left} &lt; ${right} → ${branch?'True':'False'}`;
        case 8: return `${s[left]} ${pending?'≠':'='} ${s[right]} · ${pending?t('Lệch','Mismatch'):t('Khớp','Match')}`;
        case 9: return `changes = ${changes-1} + 1 = ${changes}`;
        case 10: return `${changes} &gt; 2 → ${branch?'True':'False'}`;
        case 11: return '3 > 2 → False';
        case 12: return `left · ${left-1} → ${left}`;
        case 13: return `right · ${right+1} → ${right}`;
        case 14: return `${changes} ≤ 2 → True`;
      }
    }
    return `<div class="mm-board mm-mirror">
      <div class="mm-head">${menu(2330,[s],t)}
        <span class="mm-budget">${t('Số lần đổi','Changes')} ${slots} <strong class="${changes>2?'bad':''}">${changes} / 2</strong></span>
      </div>
      <div class="mm-scroll"><div class="mm-strip" style="--n:${indices.length};--min:${indices.length*(s.length>100?33:25)}px">
        <div class="mm-arcs" style="height:${line<6 && !arcs.length?6:18+indices.length*8}px">${arcs.join('')}</div>
        <div class="mm-letters">${cells.join('')}</div>
        ${ok && changes?`<div class="mm-fix">${fixes.join('')}</div>`:''}
      </div></div>
      <div class="mm-result ${done?ok?'good':'bad':pending?'bad':''}">${detail()}</div>
      ${ok && changes?`<small class="mm-note">${t('Một cách sửa · đổi bên phải','One fix · replace the right letters')}</small>`:''}
    </div>`;
  }

  function heapPicture(heap,k,line,predict,choice) {
    if (!heap.length) return '<div class="mm-empty">∅</div>';
    const tree=line>=6 && heap.length<=15;
    const levels=Math.floor(Math.log2(heap.length))+1;
    const min=Math.max(50,...heap.map(n=>String(n).length*9+24));
    const coords=heap.map((_,i)=>{
      const depth=Math.floor(Math.log2(i+1)), width=2**depth;
      return [(i+1-width+.5)*100/width,depth*60+24];
    });
    const edges=tree?coords.slice(1).map(([x,y],i)=>{
      const [px,py]=coords[Math.floor(i/2)];
      return `<line x1="${px}%" y1="${py}" x2="${x}%" y2="${y}"/>`;
    }).join(''):'';
    const nodes=heap.map((n,i)=>{
      const [x,y]=coords[i];
      const tag=predict?'button':'div';
      const select=predict?choice===i:line>=6 && i===0;
      return `<${tag} class="mm-node ${n>=k?'good':'low'} ${select?'mm-ring':''}"
        ${tree?`style="left:${x}%;top:${y}px"`:''} ${predict?`type="button" data-picture-move="${i}" aria-pressed="${select}"`:''}>
        ${n}<small>${n>=k?'✓':'↓'}</small></${tag}>`;
    }).join('');
    return tree?`<div class="mm-tree" style="height:${levels*60-9}px;min-width:${min*2**(levels-1)}px"><svg aria-hidden="true">${edges}</svg>${nodes}</div>`:
      `<div class="mm-array">${nodes}</div>`;
  }

  function merge(step,t,choice) {
    const {line,branch,locals:{nums,k,heap=nums,ops=0}}=step.catalogLessonView;
    const {x,y,merged}=step.merge3066View;
    const predict=choice!==undefined && line===4;
    const ready=heap.length>0 && heap[0]>=k;
    function detail() {
      if (predict && choice==null) return t('Chọn số nhỏ nhất','Pick the minimum');
      if (predict) return nums[choice]===Math.min(...nums)?`✓ min = ${nums[choice]}`:t('Thử số nhỏ hơn','Try a smaller value');
      switch (line) {
        case 4: return `k = ${k}`;
        case 5: return 'heap = nums.copy()';
        case 6: return `min = heap[0] = ${heap[0]}`;
        case 7: return 'ops = 0';
        case 8: return heap.length===1?`len(heap) = 1 · ${t('Dừng','Stop')}`:
          `${heap[0]} ${branch?'&lt;':'≥'} ${k} → ${branch?t('Ghép','Merge'):t('Dừng','Stop')}`;
        case 9: return `pop → x = ${x}`;
        case 10: return `pop → y = ${y}`;
        case 11: return `${merged} ${merged>=k?'≥':'&lt;'} ${k}`;
        case 12: return `push(${merged})`;
        case 13: return `ops = ${ops-1} + 1 = ${ops}`;
        case 14: return `min = ${heap[0]} ≥ ${k} · return ${ops}`;
      }
    }
    return `<div class="mm-board mm-merge">
      <div class="mm-head">${menu(3066,[nums,k],t)}<b>k = ${k}</b><b>${t('Lượt','Ops')} ${ops}</b></div>
      <div class="mm-scroll">${heapPicture(heap,k,line,predict,choice)}</div>
      ${step.final || (line===8 && !branch)?'':`<div class="mm-formula">2 × <b>${x??'x'}</b> + <b>${y??'y'}</b> → <b class="${merged==null?'':merged>=k?'good':'low'}">${merged??'?'}</b></div>`}
      <div class="mm-result ${ready && (line===8||step.final)?'good':''}">${detail()}</div>
      ${choice===undefined && line>=6?`<div class="mm-raw">heap <span>[${heap.join(', ')}]</span></div>`:''}
    </div>`;
  }

  function createLesson(id,draw) {
    function render(step,lang,choice) {
      return draw(step,(vi,en)=>lang==='vi'?vi:en,choice);
    }
    function center(root) {
      const scroll=root.querySelector('.mm-scroll');
      if (scroll && scroll.scrollWidth>scroll.clientWidth) {
        scroll.scrollLeft=(scroll.scrollWidth-scroll.clientWidth)/2;
      }
    }
    function lesson(trace) {
      let choice=null;
      const frames=[];
      const lines=id===2330?[4,6,8,9]:[4,6,9,10,11,13];
      trace.forEach((s,index)=>{
        const {line,branch}=s.catalogLessonView;
        if (s.final || lines.includes(line) || (id===3066 && line===8 && !branch)) {
          frames.push({index,kind:s.final?'result':index?'walk':'predict'});
        }
      });
      return {
        frames,center,board:(frame,guess,lang)=>render(trace[frame.index],lang,choice),
        move:i=>{choice=Number(i);},reset:()=>{choice=null;},
      };
    }
    return {lesson,debug(step,lang){
      const host=$('treeView');
      host.innerHTML=render(step,lang);
      center(host);
    }};
  }
  window.mirror2330=createLesson(2330,mirror);
  window.merge3066=createLesson(3066,merge);
  const panel=document.getElementById('vizPanel');
  panel.addEventListener('keydown',event=>{
    if (event.target.closest?.('select[data-mm-case]') && event.key!=='F10') event.stopPropagation();
  });
  panel.addEventListener('change',event=>{
    const id=event.target.dataset.mmCase;
    if (!id) return;
    stopPlay();
    $('arrInput').value=JSON.stringify(examples[id][Number(event.target.value)][0]);
    runViz();
  });
})();
