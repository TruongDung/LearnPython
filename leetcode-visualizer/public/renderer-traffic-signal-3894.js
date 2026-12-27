"use strict";

window.traffic3894 = (() => {
  const names = ["Green", "Orange", "Red", "Invalid"];
  const lamps = ["#36ec99", "#ff9d28", "#ff4e58"];

  function street(timer, lit, prefix, tr) {
    // The three lenses show physical signal colors. Only the rule badges
    // show whether a check passed or failed.
    const town = [78,112,86,60,98,123,88,112,82,62,102,130,86];
    const skyline = town.map((y,i) => `<g transform="translate(${i*25-7} ${y})">
      <rect width="24" height="134" rx="2" fill="var(--sg-tower)"/>
      ${[0,1,2,3].map(j=>`<path d="M5 ${8+j*11}h5 m4 0h5" stroke="var(--sg-window)" stroke-width="4" opacity="${(i+j)%3 ? .36 : .8}"/>`).join("")}
    </g>`).join("");
    const lights = [2,1,0].map((index,i)=>{
      const on = lit === index;
      return `<g transform="translate(91 ${49+i*55})" data-light="${names[index]}" data-on="${on}">
        <circle r="24" fill="#0a1220" stroke="#505e71" stroke-width="1.5"/>
        <circle r="19" fill="${on ? lamps[index] : '#253346'}" class="sg-lens" style="--glow:${lamps[index]}"/>
        <circle r="19" fill="url(#${prefix}-mesh)"/>
        <path d="M-12 -6 Q-7 -16 5 -13" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="${on ? .68 : .12}"/>
      </g>`;
    }).join("");
    const alt = tr(`Còn ${timer} giây`,`${timer} seconds left`) + (lit >= 0 ? ` · ${names[lit]}` : "");
    return `<svg class="sg-street" viewBox="0 0 300 232" role="img" aria-label="${alt}">
      <defs>
        <linearGradient id="${prefix}-sky" x2="0" y2="1">
          <stop stop-color="var(--sg-sky)"/><stop offset="1" stop-color="var(--sg-horizon)"/>
        </linearGradient>
        <linearGradient id="${prefix}-pole">
          <stop stop-color="#344155"/><stop offset=".45" stop-color="#818fa2"/><stop offset="1" stop-color="#28374c"/>
        </linearGradient>
        <pattern id="${prefix}-mesh" width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r=".95" fill="#081424" opacity=".26"/>
        </pattern>
      </defs>
      <rect width="300" height="232" fill="url(#${prefix}-sky)"/>
      <circle cx="247" cy="39" r="16" fill="var(--sg-sun)"/>
      <path d="M8 62h44m-30-7h18m131-24h34m-24-6h11" stroke="white" opacity=".48" stroke-width="4" stroke-linecap="round"/>
      ${skyline}
      <path d="M0 172H300V232H0Z" fill="#39485e"/>
      <path d="M0 174H300" stroke="#96a8b7" stroke-width="4"/>
      <path d="M0 199H300" stroke="#dde4f2" stroke-width="2" stroke-dasharray="18 13"/>
      <path d="M156 183h16l9 8h-20zm9 14h21l11 10h-25zm11 17h28l14 14h-33z" fill="#e8eef9"/>
      <path d="M0 229H300" stroke="#9daec2" stroke-width="5"/>
      <rect x="82" y="147" width="18" height="85" fill="url(#${prefix}-pole)"/>
      <path d="M112 94h49m-49 26h49" stroke="#344155" stroke-width="9"/>
      <rect x="55" y="15" width="72" height="178" rx="18" fill="#172235" stroke="#748196" stroke-width="3"/>
      ${lights}
      <rect x="141" y="65" width="128" height="86" rx="12" fill="#101b29" stroke="#748196" stroke-width="3"/>
      <text x="205" y="113" fill="#ffdc78" font-family="ui-monospace, monospace" font-size="${timer>=1000?36:44}" font-weight="700" text-anchor="middle">${timer}</text>
      <text x="205" y="136" fill="#c9d6e7" font-size="11" font-weight="700" letter-spacing="1.5" text-anchor="middle">${tr("GIÂY","SECONDS")}</text>
    </svg>`;
  }

  function board(view, language, mode, guess, answer) {
    const tr = (vi,en) => language === "vi" ? vi : en;
    const timer = view.args[0];
    const predict = mode === "predict";
    const checks = predict ? [] : view.signalChecks;
    const done = !predict && view.final;
    const selected = predict && guess !== undefined;
    const correct = selected && names[guess] === answer;
    const lit = done ? names.indexOf(view.result) : correct ? guess : -1;
    const active = predict || done ? -1 : checks.length - 1;
    const rules = ["0 s", "30 s", "31–90 s", tr("Còn lại","Other")];
    const rows = names.map((name,i)=>{
      const picked = selected && guess === i;
      const match = checks[i] ?? (done && lit === i);
      const state = picked ? (correct ? "correct" : "invalid")
        : i === active ? "current" : match ? "correct" : i < checks.length ? "visited" : "";
      const badge = picked ? (correct ? "✓" : "×") : i === active ? "→" : match ? "✓" : i < checks.length ? "–" : "";
      const tag = predict ? "button" : "div";
      const attrs = predict ? `type="button" data-action="guess" data-value="${i}" aria-pressed="${picked}"` : "";
      return `<${tag} class="sg-row" ${attrs} ${state ? `data-study-state="${state}"` : ""}>
        <span class="sg-dot" style="--lens:${lamps[i] || 'transparent'}">${i===3?'∅':''}</span>
        <b>${name}</b><span class="sg-range">${rules[i]}</span><span class="sg-check" aria-hidden="true">${badge}</span>
      </${tag}>`;
    }).join("");
    let message, status = "";
    if (predict) {
      message = tr(`Còn ${timer} giây, đèn báo gì?`,`With ${timer} seconds left, what does the signal show?`);
      if (selected) {
        status = correct ? "correct" : "invalid";
        message = correct ? tr("Đúng rồi!", "Correct!") + " · " + names[guess]
          : tr(`${timer} giây không khớp. Thử lại nhé!`,`${timer} seconds doesn't match. Try again!`);
      }
    } else if (done) {
      status = "correct";
      message = `${timer} s → ${names[lit]}`;
    } else {
      const comparison = [`${timer} = 0`,`${timer} = 30`,`30 < ${timer} ≤ 90`][active];
      status = checks[active] ? "correct" : "invalid";
      message = comparison + (checks[active] ? tr("   ✓ Đúng","   ✓ True") : tr("   × Sai","   × False"));
    }
    const presets = [0,5,30,31,60,90,91,1000].map(n=>
      `<button type="button" data-seconds="${n}" aria-pressed="${timer===n}" aria-label="${n} ${tr('giây','seconds')}">${n}</button>`
    ).join("");
    return `<section class="sg3894" data-guided-id="3894" ${predict ? "" : `data-code-line="${view.line}"`}>
      <div class="sg-message" role="status" ${status ? `data-study-state="${status}"` : ""}>${message}</div>
      <div class="sg-body">
        ${street(timer,lit,mode==="debug"?"sg-debug":"sg-learn",tr)}
        <div class="sg-options" role="group" aria-label="${tr('Các trạng thái đèn','Signal states')}">${rows}</div>
      </div>
      <div class="sg-presets" role="group" aria-label="${tr('Thử số giây khác','Try another time')}"><small>${tr("Thử (s)","Try (s)")}</small>${presets}</div>
    </section>`;
  }
  return {board};
})();

document.getElementById("vizPanel").addEventListener("click", event => {
  const button = event.target.closest(".sg3894 [data-seconds]");
  if (!button || currentProblemId !== 3894 || button.getAttribute("aria-pressed") === "true") return;
  $("arrInput").value = `[${button.dataset.seconds}]`;
  runViz();
});
