'use strict';

function renderPalindrome3503(step) {
  const host = $('treeView');
  const tr = (vi, en) => lang === 'vi' ? vi : en;
  const { args: [s,t], line, locals: x, branch } = step.catalogLessonView;
  const { phase, i, j, l, r, start, end, selection: pick, winner, rolling, row } = step.palindrome3503View;
  const samples = [
    ['abc + ba', ['abcde','ecdba']],
    ['ab + cccba', ['ab','cccba']],
    ['a + a', ['a','a']],
    ['∅ + aaaa', ['b','aaaa']],
    [tr('Không trùng','Disjoint'), ['abc','def']],
  ];
  const nextPair = steps.findIndex((v, at) => at > stepIndex &&
    (rolling ? v.codeLines[0] === 28 && v.catalogLessonView.locals.pairs : v.codeLines[0] === 30));
  const nextBest = steps.findIndex((v, at) => at > stepIndex && v.palindrome3503View.winner?.at === at);
  const tabs = [
    ['s', 's'], ['t', 't'], ['join', tr('Ghép s + t','Join s + t')], ['done',tr('Kết quả','Result')],
  ].map(([key,label]) => pictureReplayButton(label, steps.findIndex(v => v.palindrome3503View.phase === key), key === phase)).join('');
  const rejected = rolling ?
    (line >= 13 && line <= 17 && (!x.same || line >= 14 && !x.inner)) || (j !== null && line >= 28 && !x.pairs) :
    [14,16,29].includes(line) || ([13,15,28].includes(line) && branch);
  const pending = line === 12 || line === 27 || (line === 13 && r-l > 1 && !rejected);

  function rollingRow() {
    if (!row) return '';
    const join = phase === 'join';
    const dest = join ? j : r;
    // Short centers and mismatches skip the lookup in Python.
    const src = join ? (j !== null && s[i] === t[j] ? j+1 : null) : (r-l >= 2 ? r-1 : null);
    const cells = row.map((val,idx) => {
      const style = idx === dest ? 'cursor t' : idx === src ? 's' : '';
      const label = idx === src ? (join ? 'j+1' : 'r−1') : idx === dest ? (join ? 'j' : 'r') : idx;
      return `<div class="pm-tile ${style}"><small>${label}</small><b>${join ? val : val ? '✓' : '·'}</b></div>`;
    }).join('');
    return `<div class="pm-source pm-row">
      <div class="pm-key"><small>${join ? '←' : '→'}</small><strong>${join ? 'dp' : 'pal'}</strong></div>
      <div class="pm-track">${cells}</div></div>`;
  }
  function source(name, text) {
    const first = name === 's';
    const lo = first ? pick?.a : pick?.c;
    const hi = first ? pick?.b : pick?.d;
    const cursor = phase === name ? [l,r] : [first ? i : j];
    const items = [...text].map((ch,pos) => {
      const selected = pos >= lo && pos < hi;
      const outer = selected && (first ? pos < lo + pick.pairs : pos >= hi - pick.pairs);
      const color = !selected ? '' : rejected ? 'bad' : outer ? name : 'mid';
      const count = first ? start?.[pos] : end?.[pos+1];
      return `<div class="pm-tile ${color} ${cursor.includes(pos) ? 'cursor' : ''}">
        <small>${pos}</small><b>${ch}</b>
        <small title="${first ? 'start[' + pos + ']' : 'end[' + (pos+1) + ']'}">${count ?? '·'}</small></div>`;
    }).join('');
    return `<div class="pm-source">
      <div class="pm-key ${name}"><strong>${name}</strong><small>${first ? 'start' : 'end'}</small></div>
      <div class="pm-track">${items}</div></div>`;
  }

  function mirror() {
    if (!pick) return `<div class="pm-idle">${phase === 'join' ? 's → &nbsp; + &nbsp; ← t' : phase + '[l … r]'}</div>`;
    const { a,b,c,d,pairs } = pick;
    const value = s.slice(a,b) + t.slice(c,d);
    const n = value.length;
    const cells = [...value].map((ch, pos) => {
      const color = pos < pairs ? 's' : pos >= n-pairs ? 't' : 'mid';
      const mismatch = rejected && ch !== value[n-1-pos];
      return `<b class="${mismatch ? 'bad' : color}">${ch}</b>`;
    }).join('');
    const arcs = Array.from({length:Math.floor(n/2)}, (_, k) => {
      const x1 = 20 + 40*k, x2 = 40*n - x1;
      const depth = 12 + 34 * (1 - 2*k/n);
      const style = pending ? 'pending' : value[k] !== value[n-1-k] ? 'bad' : k < pairs ? 'link' : 'mid';
      return `<path class="${style}" d="M${x1} 49 V${53-depth} Q${x1} ${49-depth} ${x1+4} ${49-depth} H${x2-4} Q${x2} ${49-depth} ${x2} ${53-depth} V49"/>`;
    }).join('');
    return `<div class="pm-mirror" style="--len:${n}">
      <svg aria-hidden="true" viewBox="0 0 ${40*n} 50" preserveAspectRatio="none">${arcs}</svg>
      <div>${cells}</div></div>`;
  }

  function formula() {
    if (step.final) return `return ${x.best}`;
    if ([8,11,12,26,27].includes(line) && !branch) return tr('Hết lượt','Scan complete') + ' ✓';
    if (rolling) {
      switch (line) {
        case 10: return `pal = [False] × ${x.size}`;
        case 14: return r-l < 2 ? 'r − l < 2 ✓' : `inner = pal[${r-1}] = ${x.inner ? 'True' : 'False'}`;
        case 15: return `pal[${r}] = ${x.same ? 'True' : 'False'} and ${x.inner ? 'True' : 'False'}`;
        case 16: return `pal[${r}] ${rejected ? '✕' : '✓'}`;
        case 17: case 31: return 'continue →';
        case 25: return `dp = [0] × ${t.length+1}`;
        case 28: return rejected ? `${s[i]} ≠ ${t[j]} → 0` : `dp[${j+1}] + 1 = ${row[j+1]} + 1 = ${x.pairs}`;
        case 29: return `dp[${j}] = ${x.pairs}`;
        case 30: return `pairs = ${x.pairs} ${rejected ? '✕' : '✓'}`;
      }
    }
    switch (line) {
      case 3: return `m = ${s.length} · n = ${t.length}`;
      case 4: return `start = [0] × ${s.length+1}`;
      case 5: return `end = [0] × ${t.length+1}`;
      case 6: return 'best = 0';
      case 8: return 'text = ' + phase;
      case 9: return 'size = ' + x.size;
      case 10: return `pal · ${x.size} × ${x.size}`;
      case 11: return 'l = ' + l;
      case 12: return `[l, r] = [${l}, ${r}]`;
      case 13: case 14: return `${x.text[l]} ${rejected ? '≠' : '='} ${x.text[r]} ${rejected ? '✕' : '✓'}`;
      case 15: case 16: return r-l < 2 ? 'r − l ≤ 1 ✓' : `pal[${l+1}][${r-1}] ${rejected ? '✕' : '✓'}`;
      case 17: return `pal[${l}][${r}] = True`;
      case 18: return `${r} − ${l} + 1 = ${x.length}`;
      case 19: return phase === 's' ? 's → start' : 't → end';
      case 20: return `start[${l}] = ${start[l]}`;
      case 22: return `end[${r+1}] = ${end[r+1]}`;
      case 23: case 34: return `best = max(${steps[stepIndex-1].catalogLessonView.locals.best}, ${x.length}) = ${x.best}`;
      case 25: return `dp · ${s.length+1} × ${t.length+1}`;
      case 26: return `s[${i}] = ${s[i]}`;
      case 27: return `s[${i}] ↔ t[${j}]`;
      case 28: case 29: return `${s[i]} ${rejected ? '≠' : '='} ${t[j]} ${rejected ? '✕' : '✓'}`;
      case 30: return `pairs = 1 + ${x.pairs-1} = ${x.pairs}`;
      case 31: return `dp[${i+1}][${j}] = ${x.pairs}`;
      case 32: return `middle = max(${start[i+1]}, ${end[j]}) = ${x.middle}`;
      case 33: return `<b class="s">${x.pairs}</b> + <b class="mid">${x.middle}</b> + <b class="t">${x.pairs}</b> = ${x.length}`;
    }
  }
  const best = winner ? s.slice(winner.a,winner.b) + t.slice(winner.c,winner.d) : '·';
  host.innerHTML = `<div class="tp-viz pm3503" data-line="${line}">
    <nav class="pm-tabs">${tabs}</nav>
    <section>
      ${source('s',s)}${source('t',t)}
      ${rollingRow()}
      <div class="pm-stage">${mirror()}</div>
      <div class="pm-math ${rejected ? 'bad' : ''}">${formula()}</div>
      ${pictureReplayButton(`<span>best</span><b>${best}</b><strong>${x.best ?? '·'}</strong>`,winner?.at)}
    </section>
    <nav class="pm-actions">
      ${pictureReplayButton(tr('Dòng tiếp','Next line')+' <kbd>F10</kbd>',step.final ? null : stepIndex+1)}
      ${pictureReplayButton(tr('Cặp tiếp','Next pair')+' →',nextPair)}
      ${pictureReplayButton(tr('Kỷ lục tiếp','Next best')+' ↑',nextBest)}
    </nav>
    ${pictureReplayExamples(samples.map(([label]) => label))}
  </div>`;
  pictureReplayBind(host, samples.map(([,values]) => () => {
    stopPlay();
    $('arrInput').value = JSON.stringify(values);
  }));
  host.querySelectorAll('[data-replay-example]').forEach((button, k) => {
    const [a,b] = samples[k][1];
    button.setAttribute('aria-pressed', String(a === s && b === t));
  });
  host.querySelectorAll('.pm-track').forEach(track => {
    const node = track.querySelector('.cursor') || track.querySelector('.s, .t, .mid');
    if (node) track.scrollLeft = node.offsetLeft - (track.clientWidth - node.offsetWidth) / 2;
  });
}
