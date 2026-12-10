// NAVSIM v2+ project page: day / night sliders, charts and tables from static/data.js (generated from the paper tex).
(function () {
  "use strict";
  const D = window.PAGE_DATA;
  const NS = "http://www.w3.org/2000/svg";
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const COL = { C: css("--c"), "C+L": css("--cl"), ours: css("--accent"), gray: css("--gray") };
  const tip = document.getElementById("tip");

  function el(tag, attrs, parent, text) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (text !== undefined) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }
  function showTip(evt, html) {
    tip.innerHTML = html; tip.hidden = false;
    const x = Math.min(evt.clientX + 14, window.innerWidth - tip.offsetWidth - 8);
    tip.style.left = x + "px"; tip.style.top = (evt.clientY + 14) + "px";
  }
  function hideTip() { tip.hidden = true; }
  const fmt = (v) => v.toFixed(1);
  const sign = (v) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1);

  // ---------- before / after slider ----------
  function buildCompare(box, day, night, label) {
    box.innerHTML = "";
    const a = document.createElement("img"); a.src = day; a.alt = label + ", recorded day image";
    const b = document.createElement("img"); b.src = night; b.alt = label + ", synthetic night"; b.className = "top";
    const bar = document.createElement("div"); bar.className = "bar";
    const r = document.createElement("input"); r.type = "range"; r.min = 0; r.max = 100; r.value = 50; r.setAttribute("aria-label", "Day / night split");
    const knob = document.createElement("div"); knob.className = "knob"; knob.textContent = "↔";
    const tl = document.createElement("span"); tl.className = "tag l"; tl.textContent = "DAY";
    const tr = document.createElement("span"); tr.className = "tag r"; tr.textContent = "SYNTHETIC NIGHT";
    box.append(a, b, bar, r, knob, tl, tr);
    const set = (v) => box.style.setProperty("--pos", v + "%");
    r.addEventListener("input", () => set(r.value));
    set(50);
  }
  document.querySelectorAll(".hero .compare").forEach((c) => buildCompare(c, c.dataset.day, c.dataset.night, c.dataset.label));

  // ---------- night gallery ----------
  const SCENES = [
    { id: "navtest_3bc729311a8a5d48", name: "navtest · Las Vegas" },
    { id: "navtest_f36969fd00f15050", name: "navtest · Boston" },
    { id: "navtest_0e60a3a86ce2570d", name: "navtest · Pittsburgh" },
    { id: "navtest_da928b52410d5da6", name: "navtest · Singapore" },
    { id: "navhard_s2_38d50c91468fbe6e5", name: "navhard stage 2 · Pittsburgh", s2: true },
    { id: "navhard_s2_8779ba759ea792fbc", name: "navhard stage 2 · Boston", s2: true },
  ];
  const CAMS = [["CAM_L0", "Front-left"], ["CAM_F0", "Front"], ["CAM_R0", "Front-right"], ["CAM_B0", "Rear"]];
  let gScene = 0, gCam = 1;
  function tabs(host, items, sel, onPick) {
    host.innerHTML = "";
    items.forEach((t, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.role = "tab"; b.textContent = t; b.setAttribute("aria-selected", i === sel);
      b.addEventListener("click", () => { onPick(i); [...host.children].forEach((c, j) => c.setAttribute("aria-selected", j === i)); });
      host.appendChild(b);
    });
  }
  function drawGallery() {
    const s = SCENES[gScene], c = CAMS[gCam];
    const base = "static/img/night/" + s.id + "_" + c[0] + "_";
    buildCompare(document.getElementById("gallery-compare"), base + "day.jpg", base + "night.jpg", s.name + ", " + c[1] + " camera");
    document.getElementById("gallery-note").textContent = s.s2
      ? "navhard stage 2: the day image is the rendered stage-2 camera of NAVSIM v2; the night image is its conversion."
      : "navtest: the day image is the recorded camera image; the night image is its conversion.";
  }
  tabs(document.getElementById("scene-tabs"), SCENES.map((s) => s.name), gScene, (i) => { gScene = i; drawGallery(); });
  tabs(document.getElementById("cam-tabs"), CAMS.map((c) => c[1]), gCam, (i) => { gCam = i; drawGallery(); });
  drawGallery();

  // ---------- chart 1: day -> night dumbbell (paired planners) ----------
  function drawDrop() {
    const host = document.getElementById("chart-drop");
    const rows = D.paired.map((r) => ({
      name: r.method === "LTF" ? "LTF" : r.method, input: r.input,
      day: r.navtest_pdms_day.v, night: r.navtest_pdms_night.v,
    }));
    const W = 760, L = 190, R = 90, rowH = 46, top = 26, H = top + rows.length * rowH + 30;
    const lo = 75, hi = 90, x = (v) => L + (v - lo) / (hi - lo) * (W - L - R);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}` }, null);
    const g = el("g", { class: "grid axis" }, svg);
    for (let t = lo; t <= hi; t += 2.5) {
      el("line", { x1: x(t), x2: x(t), y1: top - 8, y2: H - 26 }, g);
      el("text", { x: x(t), y: H - 8, "text-anchor": "middle" }, g, t % 5 === 0 ? t : "");
    }
    rows.forEach((r, i) => {
      const y = top + i * rowH + rowH / 2, col = COL[r.input];
      const row = el("g", { class: "row" }, svg);
      el("rect", { class: "hl", x: 0, y: y - rowH / 2 + 2, width: W, height: rowH - 4, rx: 6, fill: "transparent" }, row);
      el("text", { class: "lab", x: 8, y: y + 4 }, row, r.name);
      el("text", { class: "lab muted", x: L - 14, y: y + 4, "text-anchor": "end" }, row, r.input);
      el("line", { x1: x(r.night), x2: x(r.day), y1: y, y2: y, stroke: col, "stroke-width": 3, "stroke-linecap": "round" }, row);
      el("circle", { cx: x(r.day), cy: y, r: 6.5, fill: "#fff", stroke: col, "stroke-width": 2.5 }, row);
      el("circle", { cx: x(r.night), cy: y, r: 6.5, fill: col, stroke: "#fff", "stroke-width": 2 }, row);
      el("text", { class: "val strong", x: W - R + 12, y: y + 4 }, row, sign(r.night - r.day));
      const hit = el("rect", { class: "hit", x: 0, y: y - rowH / 2, width: W, height: rowH }, row);
      const html = `<b>${r.name} (${r.input})</b><br>Day ${fmt(r.day)} → night ${fmt(r.night)}<br>Change ${sign(r.night - r.day)} PDMS`;
      hit.addEventListener("mousemove", (e) => showTip(e, html));
      hit.addEventListener("mouseleave", hideTip);
    });
    el("text", { class: "val", x: W - R + 12, y: top - 10 }, svg, "night − day");
    host.appendChild(svg);
  }
  drawDrop();

  // ---------- tables (table view of both charts) ----------
  const COLS = [
    ["navtest_pdms_day", "PDMS"], ["navtest_epdms_day", "EPDMS"], ["navhard_s1_day", "S1"], ["navhard_s2_day", "S2"], ["navhard_epdms_day", "EPDMS"],
    ["navtest_pdms_night", "PDMS"], ["navtest_epdms_night", "EPDMS"], ["navhard_s1_night", "S1"], ["navhard_s2_night", "S2"], ["navhard_epdms_night", "EPDMS"],
  ];
  function table(host, rows, withMean, deltas) {
    const cols = withMean ? COLS.concat([["navtest_pdms_mean", "PDMS"], ["navtest_epdms_mean", "EPDMS"]]) : COLS;
    let h = '<div class="tbl"><table><thead><tr><th></th><th></th><th colspan="2">Day navtest</th><th colspan="3">Day navhard</th><th colspan="2">Night navtest</th><th colspan="3">Night navhard</th>' +
      (withMean ? '<th colspan="2">Mean navtest</th>' : "") + "</tr><tr><th>Method</th><th>Input</th>" + cols.map((c) => `<th>${c[1]} ↑</th>`).join("") + "</tr></thead><tbody>";
    rows.forEach((r, i) => {
      const cls = r.method === "Ours" ? "ours" : r.gray ? "gray" : "";
      h += `<tr class="${cls}"><td>${r.method === "Ours" ? "FuseDrive (Ours)" : r.method}</td><td>${r.input}</td>` +
        cols.map((c) => `<td class="${r[c[0]].best ? "b" : ""} ${r[c[0]].second ? "u" : ""}">${fmt(r[c[0]].v)}</td>`).join("") + "</tr>";
      if (deltas && i % 2 === 1) {
        const p = rows[i - 1];
        h += `<tr class="delta"><td>Δ (C+L − C)</td><td></td>` + cols.map((c) => `<td>${sign(r[c[0]].v - p[c[0]].v)}</td>`).join("") + "</tr>";
      }
    });
    host.innerHTML = h + "</tbody></table></div>" + (withMean ? '<p style="margin-top:8px">Bold: best, underlined: second best. †: trained with additional SimScale synthetic data, not ranked. S1 / S2: stage-wise EPDMS of navhard.</p>' : "");
  }
  table(document.getElementById("table-paired"), D.paired, false, true);
  table(document.getElementById("table-sota"), D.sota, true, false);

  // ---------- chart 2: comparison dot plot ----------
  const METRICS = [
    ["navtest_pdms_mean", "navtest PDMS, mean of day and night"],
    ["navtest_pdms_night", "navtest PDMS, synthetic night"],
    ["navtest_pdms_day", "navtest PDMS, day"],
    ["navhard_epdms_day", "navhard EPDMS, day"],
  ];
  let metric = 0;
  function drawSota() {
    const host = document.getElementById("chart-sota");
    host.innerHTML = "";
    const key = METRICS[metric][0];
    const rows = D.sota.map((r) => ({ name: r.method === "Ours" ? "FuseDrive (ours)" : r.method, input: r.input, gray: r.gray, ours: r.method === "Ours", v: r[key].v }))
      .sort((a, b) => b.v - a.v);
    const vals = rows.map((r) => r.v);
    const lo = Math.floor((Math.min(...vals) - 2) / 5) * 5, hi = Math.ceil((Math.max(...vals) + 1) / 5) * 5;
    const W = 760, L = 190, R = 60, rowH = 30, top = 10, H = top + rows.length * rowH + 30;
    const x = (v) => L + (v - lo) / (hi - lo) * (W - L - R);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}` }, null);
    const g = el("g", { class: "grid axis" }, svg);
    const step = hi - lo > 30 ? 10 : 5;
    for (let t = lo; t <= hi; t += step) {
      el("line", { x1: x(t), x2: x(t), y1: top, y2: H - 26 }, g);
      el("text", { x: x(t), y: H - 8, "text-anchor": "middle" }, g, t);
    }
    rows.forEach((r, i) => {
      const y = top + i * rowH + rowH / 2;
      const col = r.ours ? COL.ours : r.gray ? COL.gray : COL[r.input];
      const row = el("g", { class: "row" }, svg);
      el("rect", { class: "hl", x: 0, y: y - rowH / 2 + 1, width: W, height: rowH - 2, rx: 5, fill: "transparent" }, row);
      el("text", { class: "lab" + (r.gray ? " muted" : ""), x: 8, y: y + 4, "font-weight": r.ours ? 700 : 400 }, row, r.name);
      el("line", { x1: x(lo), x2: x(hi), y1: y, y2: y, stroke: "#e6e9ef", "stroke-width": 1 }, row);  // row guide; no stem: the axis does not start at 0
      el("circle", { cx: x(r.v), cy: y, r: r.ours ? 7.5 : 6, fill: col, stroke: "#fff", "stroke-width": 2 }, row);
      el("text", { class: "val" + (r.ours ? " strong" : ""), x: x(r.v) + 12, y: y + 4 }, row, fmt(r.v));
      const hit = el("rect", { class: "hit", x: 0, y: y - rowH / 2, width: W, height: rowH }, row);
      const html = `<b>${r.name}</b> (${r.input})${r.gray ? "<br>trained with SimScale data, not ranked" : ""}<br>${METRICS[metric][1]}: ${fmt(r.v)}`;
      hit.addEventListener("mousemove", (e) => showTip(e, html));
      hit.addEventListener("mouseleave", hideTip);
    });
    host.appendChild(svg);
  }
  tabs(document.getElementById("metric-tabs"), METRICS.map((m) => m[1]), metric, (i) => { metric = i; drawSota(); });
  drawSota();

  // ---------- stat, abstract, BibTeX, nav ----------
  const ours = D.sota.find((r) => r.method === "Ours");
  document.getElementById("stat-ours").textContent = fmt(ours.navtest_pdms_mean.v);
  const abBtn = document.getElementById("abstract-toggle"), ab = document.getElementById("abstract");
  abBtn.addEventListener("click", () => {
    ab.hidden = !ab.hidden; abBtn.setAttribute("aria-expanded", !ab.hidden);
    if (!ab.hidden) ab.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  document.getElementById("copy-bib").addEventListener("click", (e) => {
    navigator.clipboard.writeText(document.getElementById("bib-text").textContent).then(() => {
      e.target.textContent = "Copied"; setTimeout(() => (e.target.textContent = "Copy"), 1500);
    });
  });
  const links = [...document.querySelectorAll(".navlinks a")];
  const obs = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-40% 0px -55% 0px" });
  links.forEach((a) => { const t = document.querySelector(a.getAttribute("href")); if (t) obs.observe(t); });
})();
