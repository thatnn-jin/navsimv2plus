// NAVSIM v2+ project page: sliders, viewers, charts and tables. All numbers come from static/data.js (generated from the paper tex / json).
(function () {
  "use strict";
  const D = window.PAGE_DATA;
  const NS = "http://www.w3.org/2000/svg";
  const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const COL = { C: css("--c"), "C+L": css("--cl"), ours: css("--amber"), gray: css("--gray"), ink3: css("--ink-3") };
  const tip = document.getElementById("tip");
  const $ = (id) => document.getElementById(id);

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
    const y = Math.min(evt.clientY + 14, window.innerHeight - tip.offsetHeight - 8);
    tip.style.left = x + "px"; tip.style.top = y + "px";
  }
  const hideTip = () => { tip.hidden = true; };
  function hover(node, html) { node.addEventListener("mousemove", (e) => showTip(e, html)); node.addEventListener("mouseleave", hideTip); }
  const fmt = (v) => v.toFixed(1);
  const sign = (v) => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1);
  // labels of the paper's mechanism figure (one decimal, cut toward zero, e.g. 3.17 -> +3.1)
  const cut = (v) => { const t = Math.trunc(v * 10) / 10; return (t >= 0 ? "+" : "−") + Math.abs(t).toFixed(1); };
  const name = (r) => (r.method === "Ours" ? "FuseDrive (ours)" : r.method);

  // ---------- before / after slider ----------
  const ARROWS = '<svg viewBox="0 0 24 24"><path d="M9 6l-6 6 6 6M15 6l6 6-6 6"/></svg>';
  function buildCompare(box, a, b, la, lb, label) {
    const keep = box.style.getPropertyValue("--pos") || "50%";
    box.innerHTML = "";
    const i1 = document.createElement("img"); i1.src = a; i1.alt = label + ", " + la;
    const i2 = document.createElement("img"); i2.src = b; i2.alt = label + ", " + lb; i2.className = "top";
    const bar = document.createElement("div"); bar.className = "bar";
    const r = document.createElement("input"); r.type = "range"; r.min = 0; r.max = 100; r.step = 0.5; r.value = parseFloat(keep);
    r.setAttribute("aria-label", la + " / " + lb + " split");
    const knob = document.createElement("div"); knob.className = "knob"; knob.innerHTML = ARROWS;
    const t1 = document.createElement("span"); t1.className = "tag l"; t1.textContent = la;
    const t2 = document.createElement("span"); t2.className = "tag r"; t2.textContent = lb;
    box.append(i1, i2, bar, r, knob, t1, t2);
    r.addEventListener("input", () => box.style.setProperty("--pos", r.value + "%"));
    box.style.setProperty("--pos", keep);
  }
  document.querySelectorAll(".glance .compare").forEach((c) => buildCompare(c, c.dataset.day, c.dataset.night, c.dataset.a, c.dataset.b, c.dataset.label));

  function tabs(host, items, sel, onPick) {
    host.innerHTML = "";
    items.forEach((t, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.setAttribute("role", "tab"); b.textContent = t; b.setAttribute("aria-selected", i === sel);
      b.addEventListener("click", () => { onPick(i); [...host.children].forEach((c, j) => c.setAttribute("aria-selected", j === i)); });
      host.appendChild(b);
    });
  }

  // ---------- LiDAR viewer ----------
  let lf = 0, lm = 0;
  function drawLidar() {
    const p = "static/img/lidar/f" + lf + "_";
    $("lidar-cam").src = p + "camera.jpg";
    const cmp = $("lidar-compare"), err = $("lidar-error");
    $("lidar-explain-a").hidden = lm !== 0; $("lidar-explain-b").hidden = lm === 0;
    if (lm === 0) {
      cmp.hidden = false; err.hidden = true;
      buildCompare(cmp, p + "real.png", p + "synthetic.png", "Real", "Synthetic", "Held-out frame " + (lf + 1) + ", bird's-eye view");
    } else {
      cmp.hidden = true; err.hidden = false; $("lidar-err-img").src = p + "error.png";
    }
  }
  tabs($("lidar-frames"), ["Frame 1", "Frame 2", "Frame 3", "Frame 4"], lf, (i) => { lf = i; drawLidar(); });
  tabs($("lidar-mode"), ["Real ↔ synthetic", "Error of synthetic points"], lm, (i) => { lm = i; drawLidar(); });
  drawLidar();

  // ---------- night gallery ----------
  const SCENES = [
    { id: "navtest_3bc729311a8a5d48", name: "navtest · Las Vegas" },
    { id: "navtest_f36969fd00f15050", name: "navtest · Boston" },
    { id: "navtest_0e60a3a86ce2570d", name: "navtest · Pittsburgh" },
    { id: "navtest_da928b52410d5da6", name: "navtest · Singapore" },
    { id: "navhard_s2_38d50c91468fbe6e5", name: "navhard S2 · Pittsburgh" },
    { id: "navhard_s2_8779ba759ea792fbc", name: "navhard S2 · Boston" },
  ];
  const CAMS = [["CAM_L0", "Front-left"], ["CAM_F0", "Front"], ["CAM_R0", "Front-right"], ["CAM_B0", "Rear"]];
  let gs = 1, gc = 1;  // Boston first: the Las Vegas scene is already in the glance row
  function drawGallery() {
    const s = SCENES[gs], c = CAMS[gc], base = "static/img/night/" + s.id + "_" + c[0] + "_";
    buildCompare($("gallery-compare"), base + "day.jpg", base + "night.jpg", "Day", "Synthetic night", s.name + ", " + c[1] + " camera");
  }
  tabs($("scene-tabs"), SCENES.map((s) => s.name), gs, (i) => { gs = i; drawGallery(); });
  tabs($("cam-tabs"), CAMS.map((c) => c[1]), gc, (i) => { gc = i; drawGallery(); });
  drawGallery();

  // ---------- scatter: day vs night PDMS (teaser panel b) ----------
  function drawScatter() {
    const pts = D.sota.map((r) => ({ name: name(r), input: r.input, gray: r.gray, ours: r.method === "Ours", x: r.navtest_pdms_day.v, y: r.navtest_pdms_night.v }));
    D.paired.filter((r) => r.input === "C").forEach((r) => pts.push({ name: r.method === "DiffusionDrive" ? "DiffusionDrive (C)" : r.method, input: "C", gray: false, ours: false, x: r.navtest_pdms_day.v, y: r.navtest_pdms_night.v }));
    const W = 400, H = 300, L = 40, R = 12, T = 10, B = 34, lo = 76, hi = 96;
    const sx = (v) => L + (v - lo) / (hi - lo) * (W - L - R), sy = (v) => H - B - (v - lo) / (hi - lo) * (H - T - B);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}` });
    const g = el("g", { class: "grid axis" }, svg);
    for (let t = lo; t <= hi; t += 4) {
      el("line", { x1: sx(t), x2: sx(t), y1: T, y2: H - B }, g); el("line", { x1: L, x2: W - R, y1: sy(t), y2: sy(t) }, g);
      el("text", { x: sx(t), y: H - B + 15, "text-anchor": "middle" }, g, t); el("text", { x: L - 6, y: sy(t) + 4, "text-anchor": "end" }, g, t);
    }
    el("line", { x1: sx(lo), y1: sy(lo), x2: sx(hi), y2: sy(hi), stroke: "#c9c4b8", "stroke-dasharray": "4 4" }, svg);
    el("text", { class: "axt", x: sx(hi) - 4, y: sy(hi) + 14, "text-anchor": "end" }, svg, "no drop");
    el("text", { class: "axt", x: (L + W - R) / 2, y: H - 4, "text-anchor": "middle" }, svg, "day PDMS ↑");
    el("text", { class: "axt", x: 10, y: (T + H - B) / 2, "text-anchor": "middle", transform: `rotate(-90 10 ${(T + H - B) / 2})` }, svg, "night PDMS ↑");
    pts.sort((a, b) => a.ours - b.ours).forEach((p) => {
      const col = p.ours ? COL.ours : p.gray ? COL.gray : COL[p.input];
      const c = el("circle", { cx: sx(p.x), cy: sy(p.y), r: p.ours ? 7 : 5, fill: col, stroke: "#fff", "stroke-width": 1.5 }, svg);
      const hit = el("circle", { cx: sx(p.x), cy: sy(p.y), r: 11, class: "hit" }, svg);
      hover(hit, `<b>${p.name}</b> (${p.input})${p.gray ? "<br>SimScale data, not ranked" : ""}<br>day ${fmt(p.x)} · night ${fmt(p.y)}`);
      if (p.ours) el("text", { class: "val strong", x: sx(p.x) - 10, y: sy(p.y) - 10, "text-anchor": "end" }, svg, "FuseDrive");
    });
    $("chart-scatter").appendChild(svg);
    const lg = document.createElement("div"); lg.className = "legend"; lg.setAttribute("aria-hidden", "true");
    lg.innerHTML = '<span><i class="sw c"></i>C</span><span><i class="sw cl"></i>C+L</span><span><i class="sw ours"></i>Ours</span><span><i class="sw gray"></i>&dagger; SimScale data</span>';
    $("chart-scatter").after(lg);
  }
  drawScatter();

  // ---------- dumbbell: paired planners, day -> night ----------
  function drawDrop() {
    const rows = D.paired.map((r) => ({ name: r.method, input: r.input, day: r.navtest_pdms_day.v, night: r.navtest_pdms_night.v }));
    const W = 760, L = 190, R = 96, rowH = 44, top = 24, H = top + rows.length * rowH + 30, lo = 75, hi = 90;
    const x = (v) => L + (v - lo) / (hi - lo) * (W - L - R);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}` });
    const g = el("g", { class: "grid axis" }, svg);
    for (let t = lo; t <= hi; t += 2.5) {
      el("line", { x1: x(t), x2: x(t), y1: top - 6, y2: H - 26 }, g);
      if (t % 5 === 0) el("text", { x: x(t), y: H - 8, "text-anchor": "middle" }, g, t);
    }
    el("text", { class: "val", x: W - R + 14, y: top - 8 }, svg, "night − day");
    rows.forEach((r, i) => {
      const y = top + i * rowH + rowH / 2, col = COL[r.input];
      const row = el("g", { class: "row" }, svg);
      el("rect", { class: "hl", x: 0, y: y - rowH / 2 + 2, width: W, height: rowH - 4, rx: 6, fill: "transparent" }, row);
      el("text", { class: "lab", x: 8, y: y + 4 }, row, r.name);
      el("text", { class: "lab muted", x: L - 16, y: y + 4, "text-anchor": "end" }, row, r.input);
      el("line", { x1: x(r.night), x2: x(r.day), y1: y, y2: y, stroke: col, "stroke-width": 3, "stroke-linecap": "round" }, row);
      el("circle", { cx: x(r.day), cy: y, r: 6.5, fill: "#fff", stroke: col, "stroke-width": 2.5 }, row);
      el("circle", { cx: x(r.night), cy: y, r: 6.5, fill: col, stroke: "#fff", "stroke-width": 2 }, row);
      el("text", { class: "val strong", x: W - R + 14, y: y + 4 }, row, sign(r.night - r.day));
      hover(el("rect", { class: "hit", x: 0, y: y - rowH / 2, width: W, height: rowH }, row),
        `<b>${r.name} (${r.input})</b><br>day ${fmt(r.day)} → night ${fmt(r.night)}<br>${sign(r.night - r.day)} PDMS`);
    });
    $("chart-drop").appendChild(svg);
  }
  drawDrop();

  // ---------- mechanism trio (paper Fig. 5) ----------
  function drawQuint() {
    const q = D.mechanism.quintiles, W = 300, H = 210, L = 30, R = 6, T = 18, B = 40, lo = -0.5, hi = 3.5;
    const bw = (W - L - R) / q.length, y = (v) => T + (hi - v) / (hi - lo) * (H - T - B);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}` });
    const g = el("g", { class: "grid axis" }, svg);
    for (let t = 0; t <= 3; t++) { el("line", { x1: L, x2: W - R, y1: y(t), y2: y(t) }, g); el("text", { x: L - 6, y: y(t) + 4, "text-anchor": "end" }, g, t); }
    el("line", { x1: L, x2: W - R, y1: y(0), y2: y(0), stroke: "#9aa3b2" }, svg);
    const labels = ["tightest", "", "", "", "widest"];
    q.forEach((d, i) => {
      const x0 = L + i * bw + 5, w = bw - 10, top = Math.min(y(d.gap), y(0)), h = Math.abs(y(d.gap) - y(0));
      el("rect", { x: x0, y: top, width: w, height: Math.max(h, 1), rx: 3, fill: COL["C+L"] }, svg);
      el("text", { class: "val strong", x: x0 + w / 2, y: d.gap >= 0 ? top - 5 : top + h + 12, "text-anchor": "middle" }, svg, cut(d.gap));
      el("text", { class: "axt", x: x0 + w / 2, y: H - B + 15, "text-anchor": "middle" }, svg, d.median_m.toFixed(1) + " m");
      if (labels[i]) el("text", { class: "axt", x: x0 + w / 2, y: H - B + 29, "text-anchor": "middle" }, svg, labels[i]);
      hover(el("rect", { class: "hit", x: L + i * bw, y: T, width: bw, height: H - T - B }, svg),
        `<b>Fifth ${i + 1} of 5</b> (${d.n.toLocaleString()} scenes)<br>median road-edge clearance ${d.median_m.toFixed(2)} m<br>EPDMS gain of C+L ${cut(d.gap)}`);
    });
    $("chart-quint").appendChild(svg);
  }
  function drawBoundary() {
    const b = D.mechanism.boundary, W = 300, H = 210, L = 34, R = 40, T = 14, B = 40, lo = 0.5, hi = 1.5;
    const mid = (k) => { const [a, c] = k.replace(" m", "").split("-").map(Number); return (a + c) / 2; };
    const x = (v) => L + v / 32 * (W - L - R), y = (v) => T + (hi - v) / (hi - lo) * (H - T - B);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}` });
    const g = el("g", { class: "grid axis" }, svg);
    [0.6, 0.8, 1.0, 1.2, 1.4].forEach((t) => { el("line", { x1: L, x2: W - R, y1: y(t), y2: y(t) }, g); el("text", { x: L - 6, y: y(t) + 4, "text-anchor": "end" }, g, t.toFixed(1)); });
    [0, 8, 16, 24, 32].forEach((t) => el("text", { x: x(t), y: H - B + 15, "text-anchor": "middle" }, g, t));
    el("text", { class: "axt", x: (L + W - R) / 2, y: H - B + 31, "text-anchor": "middle" }, svg, "distance from the vehicle (m)");
    [["C", COL.C], ["CL", COL["C+L"]]].forEach(([k, col]) => {
      el("polyline", { points: b.map((d) => x(mid(d.range)) + "," + y(d[k])).join(" "), fill: "none", stroke: col, "stroke-width": 2 }, svg);
      b.forEach((d) => el("circle", { cx: x(mid(d.range)), cy: y(d[k]), r: 3, fill: col }, svg));
      const last = b[b.length - 1];
      el("text", { class: "val strong", x: x(mid(last.range)) + 7, y: y(last[k]) + 4 }, svg, k === "C" ? "C" : "C+L");
    });
    const cross = el("line", { x1: 0, x2: 0, y1: T, y2: H - B, stroke: "#9aa3b2", "stroke-dasharray": "3 3", visibility: "hidden" }, svg);
    b.forEach((d) => {
      const cx = x(mid(d.range)), w = (W - L - R) / b.length;
      const hit = el("rect", { class: "hit", x: cx - w / 2, y: T, width: w, height: H - T - B }, svg);
      hit.addEventListener("mouseenter", () => { cross.setAttribute("x1", cx); cross.setAttribute("x2", cx); cross.setAttribute("visibility", "visible"); });
      hit.addEventListener("mouseleave", () => cross.setAttribute("visibility", "hidden"));
      hover(hit, `<b>${d.range}</b><br>C ${d.C.toFixed(2)} m · C+L ${d.CL.toFixed(2)} m<br>C+L − C ${(d.CL - d.C >= 0 ? "+" : "−") + Math.abs(d.CL - d.C).toFixed(2)} m`);
    });
    $("chart-boundary").appendChild(svg);
  }
  function drawDac() {
    const f = D.mechanism.dac_failures, W = 300, H = 210, L = 40, R = 10, T = 26, B = 40, hi = 700;
    const y = (v) => T + (hi - v) / hi * (H - T - B);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}` });
    const g = el("g", { class: "grid axis" }, svg);
    [0, 200, 400, 600].forEach((t) => { el("line", { x1: L, x2: W - R, y1: y(t), y2: y(t) }, g); el("text", { x: L - 6, y: y(t) + 4, "text-anchor": "end" }, g, t); });
    const bars = [["C", f.C, COL.C], ["C+L", f["C+L"], COL["C+L"]]], bw = 64, gap = 60, x0 = L + ((W - L - R) - 2 * bw - gap) / 2;
    bars.forEach(([k, v, col], i) => {
      const xx = x0 + i * (bw + gap);
      el("rect", { x: xx, y: y(v), width: bw, height: y(0) - y(v), rx: 3, fill: col }, svg);
      el("text", { class: "val strong", x: xx + bw / 2, y: y(v) - 6, "text-anchor": "middle" }, svg, v);
      el("text", { class: "axt", x: xx + bw / 2, y: H - B + 15, "text-anchor": "middle" }, svg, k);
      hover(el("rect", { class: "hit", x: xx - 10, y: T, width: bw + 20, height: H - T - B }, svg), `<b>${k}</b><br>${v} of 12,146 scenes fail DAC`);
    });
    const red = Math.round((1 - f["C+L"] / f.C) * 100);
    el("text", { class: "val strong", x: x0 + bw + gap / 2, y: y(f.C) - 4, "text-anchor": "middle", fill: COL.ours }, svg, "−" + red + "%");
    $("chart-dac").appendChild(svg);
  }
  drawQuint(); drawBoundary(); drawDac();

  // ---------- inside the network: own BEV map of DiffusionDrive C vs C+L (static/img/bev, tools/make_bev_cases.py) ----------
  const BEV = [{ id: "af682242313853cb", name: "navtest scene 1" }, { id: "68df055f82485e95", name: "navtest scene 2" }];
  const offNote = (k) => (k ? `footprint leaves the road at ${k * 0.5} s` : "stays on the road");
  let bs = 0;
  fetch("static/img/bev/meta.json").then((r) => r.json()).then((meta) => {
    const M = Object.fromEntries(meta.map((m) => [m.token, m]));
    function drawBev() {
      const t = BEV[bs].id, p = "static/img/bev/" + t + "_";
      $("bev-cam").src = p + "camera.jpg"; $("bev-lidar").src = p + "lidar.png"; $("bev-c").src = p + "c.png"; $("bev-cl").src = p + "cl.png";
      $("bev-cmd").textContent = "Command: " + { left: "turn left", straight: "go straight", right: "turn right", unknown: "none" }[M[t].command];
      $("bev-c-note").textContent = offNote(M[t].c.first_off_road_pose); $("bev-cl-note").textContent = offNote(M[t].cl.first_off_road_pose);
    }
    tabs($("bev-tabs"), BEV.map((b) => b.name), bs, (i) => { bs = i; drawBev(); });
    drawBev();
  });

  // ---------- tables ----------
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
      h += `<tr class="${cls}"><td>${name(r)}</td><td>${r.input}</td>` + cols.map((c) => `<td class="${r[c[0]].best ? "b" : ""} ${r[c[0]].second ? "u" : ""}">${fmt(r[c[0]].v)}</td>`).join("") + "</tr>";
      if (deltas && i % 2 === 1) {
        const p = rows[i - 1];
        h += `<tr class="delta"><td>Δ (C+L − C)</td><td></td>` + cols.map((c) => `<td>${sign(r[c[0]].v - p[c[0]].v)}</td>`).join("") + "</tr>";
      }
    });
    host.innerHTML = h + "</tbody></table></div>" + (withMean ? '<p class="tbl-note">Bold: best, underlined: second best. †: trained with additional SimScale synthetic data, not ranked. S1 / S2: stage-wise EPDMS of navhard.</p>' : "");
  }
  table($("table-paired"), D.paired, false, true);
  table($("table-sota"), D.sota, true, false);

  // ---------- comparison: day -> night dumbbell for every planner ----------
  const METRICS = [["navtest_pdms", "navtest PDMS"], ["navtest_epdms", "navtest EPDMS"], ["navhard_epdms", "navhard EPDMS"]];
  let metric = 0;
  function drawSota() {
    const host = $("chart-sota"); host.innerHTML = "";
    const k = METRICS[metric][0];
    const rows = D.sota.map((r) => ({ name: name(r), input: r.input, gray: r.gray, ours: r.method === "Ours", day: r[k + "_day"].v, night: r[k + "_night"].v, mean: r[k + "_mean"] ? r[k + "_mean"].v : null }))
      .sort((a, b) => b.night - a.night);
    const vals = rows.flatMap((r) => [r.day, r.night]), lo = Math.floor((Math.min(...vals) - 1) / 5) * 5, hi = Math.ceil((Math.max(...vals) + 1) / 5) * 5;
    const W = 760, L = 200, R = 120, rowH = 32, top = 22, H = top + rows.length * rowH + 30;
    const x = (v) => L + (v - lo) / (hi - lo) * (W - L - R);
    const svg = el("svg", { viewBox: `0 0 ${W} ${H}` });
    const g = el("g", { class: "grid axis" }, svg), step = hi - lo > 30 ? 10 : 5;
    for (let t = lo; t <= hi; t += step) { el("line", { x1: x(t), x2: x(t), y1: top - 6, y2: H - 26 }, g); el("text", { x: x(t), y: H - 8, "text-anchor": "middle" }, g, t); }
    el("text", { class: "val", x: W - R + 14, y: top - 8 }, svg, "night");
    if (rows[0].mean !== null) el("text", { class: "val", x: W - R + 66, y: top - 8 }, svg, "mean");
    rows.forEach((r, i) => {
      const y = top + i * rowH + rowH / 2, col = r.ours ? COL.ours : r.gray ? COL.gray : COL[r.input];
      const row = el("g", { class: "row" }, svg);
      el("rect", { class: "hl", x: 0, y: y - rowH / 2 + 1, width: W, height: rowH - 2, rx: 5, fill: r.ours ? "rgba(200,97,28,0.07)" : "transparent" }, row);
      el("text", { class: "lab" + (r.gray ? " muted" : ""), x: 8, y: y + 4, "font-weight": r.ours ? 700 : 400 }, row, r.name);
      el("text", { class: "lab muted", x: L - 16, y: y + 4, "text-anchor": "end" }, row, r.input);
      el("line", { x1: x(r.night), x2: x(r.day), y1: y, y2: y, stroke: col, "stroke-width": 2.5, "stroke-linecap": "round", opacity: 0.55 }, row);
      el("circle", { cx: x(r.day), cy: y, r: 5.5, fill: "#fff", stroke: col, "stroke-width": 2 }, row);
      el("circle", { cx: x(r.night), cy: y, r: r.ours ? 7 : 6, fill: col, stroke: "#fff", "stroke-width": 2 }, row);
      el("text", { class: "val" + (r.ours ? " strong" : ""), x: W - R + 14, y: y + 4 }, row, fmt(r.night));
      if (r.mean !== null) el("text", { class: "val" + (r.ours ? " strong" : ""), x: W - R + 66, y: y + 4 }, row, fmt(r.mean));
      hover(el("rect", { class: "hit", x: 0, y: y - rowH / 2, width: W, height: rowH }, row),
        `<b>${r.name}</b> (${r.input})${r.gray ? "<br>SimScale data, not ranked" : ""}<br>${METRICS[metric][1]}: day ${fmt(r.day)} → night ${fmt(r.night)} (${sign(r.night - r.day)})`);
    });
    host.appendChild(svg);
  }
  tabs($("metric-tabs"), METRICS.map((m) => m[1]), metric, (i) => { metric = i; drawSota(); });
  drawSota();

  // ---------- scene gallery: others fail, FuseDrive passes (static/img/cases, tools/make_fd_cases.py) ----------
  const SPLIT = { day: "navtest, day", night: "navtest, synthetic night", s2: "navhard stage 2, day" };
  const CITY = { "us-ma-boston": "Boston", "sg-one-north": "Singapore", "us-pa-pittsburgh-hazelwood": "Pittsburgh", "us-nv-las-vegas-strip": "Las Vegas" };
  const OTHER = "#8f9aa8", FAIL = "#d0213b";
  const flat = (a) => a.flat ? a.flat() : [].concat(...a);
  const center = (pts) => [pts.reduce((s, q) => s + q[0], 0) / pts.length, pts.reduce((s, q) => s + q[1], 0) / pts.length];
  const firstFail = (p) => {  // earliest failure of a planner: its footprint in the BEV and the camera, and the time
    const f = [p.nc && { t: p.nc.t, bev: p.nc.ego, cam: p.nc.ego_cam }, p.dac && { t: p.dac.t, bev: p.dac.first, cam: p.dac.first_cam }].filter(Boolean);
    return f.sort((a, b) => a.t - b.t)[0];
  };
  fetch("static/img/cases/cases.json").then((r) => r.json()).then((cases) => {
    let ci = 0, hot = null;
    const lab = (c) => (c.split === "night" ? "Night" : c.split === "s2" ? "navhard S2" : "Day") + " · " + (CITY[c.city] || c.city);
    function paint() {
      const c = cases[ci];
      ["cam", "bev"].forEach((v) => {
        const svg = $("case-" + v + "-svg"), [w, h] = c[v + "_size"];
        svg.innerHTML = "";
        if (v === "cam") svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
        else {  // zoom to the paths: square window around every path and the ego, 4 m margin, at least 30 m wide
          const pts = c.planners.flatMap((p) => p.bev.concat(p.nc ? p.nc.ego.concat(p.nc.agent || []) : [], p.dac ? flat(p.dac.steps) : []))
            .concat(c.human || [], [[w / 2, h - 120]]);
          const us = pts.map((q) => q[0]), vs = pts.map((q) => q[1]), m = 80;
          let u0 = Math.min(...us) - m, u1 = Math.max(...us) + m, v0 = Math.min(...vs) - m, v1 = Math.max(...vs) + m + 40;
          const side = Math.min(Math.max(u1 - u0, v1 - v0, 600), w), cu = (u0 + u1) / 2, cv = (v0 + v1) / 2;
          const x0 = Math.min(Math.max(cu - side / 2, 0), w - side), y0 = Math.min(cv - side / 2, h - side);
          svg.setAttribute("viewBox", `${x0} ${y0} ${side} ${side}`);
          el("rect", { x: x0, y: y0, width: side, height: side, fill: "#f7f5f0" }, svg);
          el("image", { href: "static/img/cases/" + c.id + "_bev.png", x: 0, y: 0, width: w, height: h }, svg);
        }
        if (v === "bev" && c.human) el("polyline", { points: c.human.map((p) => p.join(",")).join(" "), fill: "none", stroke: "#17212a", "stroke-width": 2, "stroke-dasharray": "6 5", opacity: 0.7, "vector-effect": "non-scaling-stroke" }, svg);
        const order = c.planners.slice().sort((a, b) => (a.ours - b.ours) || ((a.key === hot) - (b.key === hot)));
        order.forEach((p) => {
          const on = hot === null || hot === p.key, col = p.ours ? COL.ours : OTHER;
          const sw = p.ours ? (v === "bev" ? 5 : 4) : (v === "bev" ? 2.5 : 2.5);
          const op = on ? 1 : 0.18;
          const stroke = hot === p.key && !p.ours ? "#17212a" : col;
          if (v === "cam" && p.cam.length) {
            el("polygon", { points: p.cam.map((q) => q.join(",")).join(" "), fill: col, "fill-opacity": (p.ours ? 0.22 : 0.1) * op, stroke, "stroke-width": sw, "stroke-opacity": op, "stroke-linejoin": "round" }, svg);
          } else if (v === "bev") {
            el("polyline", { points: p.bev.map((q) => q.join(",")).join(" "), fill: "none", stroke, "stroke-width": sw, "stroke-linecap": "round", "stroke-linejoin": "round", opacity: op, "vector-effect": "non-scaling-stroke" }, svg);
          }
        });
        // what the scorer flags: × at each failure when nothing is selected; for the selected planner its simulated footprints and the failure itself
        const vb = svg.getAttribute("viewBox").split(" ").map(Number), u = vb[2] / 100;  // 1 % of the visible width
        const poly = (pts, a) => pts && pts.length > 2 && el("polygon", Object.assign({ points: pts.map((q) => q.join(",")).join(" "), "stroke-linejoin": "round", "vector-effect": "non-scaling-stroke" }, a), svg);
        const label = (xy, txt) => el("text", { x: Math.min(Math.max(xy[0] + 2.2 * u, vb[0] + u), vb[0] + vb[2] - u), y: Math.min(Math.max(xy[1] - 1.6 * u, vb[1] + 6 * u), vb[1] + vb[3] - u),
          "text-anchor": xy[0] + 2.2 * u > vb[0] + vb[2] * 0.7 ? "end" : "start", "font-size": 2.6 * u, "font-weight": 700, fill: FAIL, stroke: "#fff", "stroke-width": 0.6 * u, "paint-order": "stroke", "stroke-linejoin": "round" }, svg, txt);
        const cross = (xy, r) => [[-1, -1, 1, 1], [-1, 1, 1, -1]].forEach((d) => el("line", { x1: xy[0] + d[0] * r, y1: xy[1] + d[1] * r, x2: xy[0] + d[2] * r, y2: xy[1] + d[3] * r, stroke: FAIL, "stroke-width": 3, "stroke-linecap": "round", "vector-effect": "non-scaling-stroke" }, svg));
        const hp = c.planners.find((p) => p.key === hot), cam = v === "cam";
        if (!hp) {
          c.planners.forEach((p) => { const f = firstFail(p), pts = f && (cam ? f.cam : f.bev); if (pts && pts.length > 2) cross(center(pts), 1.1 * u); });
        } else {
          if (!cam) hp.fps.forEach((f) => poly(f, { fill: "none", stroke: "#17212a", "stroke-width": 1, "stroke-opacity": 0.55 }));
          if (hp.dac) {
            (cam ? hp.dac.steps_cam : hp.dac.steps).forEach((f) => poly(f, { fill: FAIL, "fill-opacity": 0.1, stroke: FAIL, "stroke-width": 1.5 }));
            const f0 = cam ? hp.dac.first_cam : hp.dac.first;
            poly(f0, { fill: FAIL, "fill-opacity": 0.3, stroke: FAIL, "stroke-width": 2.5 });
            if (!cam) hp.dac.corners.forEach((q) => el("circle", { cx: q[0], cy: q[1], r: 1.3 * u, fill: FAIL, stroke: "#fff", "stroke-width": 1.5, "vector-effect": "non-scaling-stroke" }, svg));
            if (f0 && f0.length > 2) label(center(f0), `off road ${hp.dac.t} s`);
          }
          if (hp.nc) {
            poly(cam ? hp.nc.agent_cam : hp.nc.agent, { fill: FAIL, "fill-opacity": 0.15, stroke: FAIL, "stroke-width": 3, "stroke-dasharray": "7 4" });
            const e0 = cam ? hp.nc.ego_cam : hp.nc.ego;
            poly(e0, { fill: FAIL, "fill-opacity": 0.4, stroke: FAIL, "stroke-width": 2.5 });
            if (e0 && e0.length > 2) label(center(e0), `collision ${hp.nc.t} s`);
          }
        }
      });
      [...$("case-list").children].forEach((li) => li.classList.toggle("on", li.dataset.key === hot));
      const hp = c.planners.find((p) => p.key === hot), why = $("case-why");
      if (!hp) why.innerHTML = "<b class=\"x\">×</b> marks where the official scorer flags each planner. Hover or tap a planner to see why.";
      else if (!hp.nc && !hp.dac) why.innerHTML = `<b>${hp.name}</b>: every simulated footprint (outlines, one per 0.5 s) stays on the map's drivable area and clear of the other agents where they are at that moment (the boxes show them now; they move).`;
      else why.innerHTML = `<b>${hp.name}</b>: ` + [
        hp.nc && `<b>collision at ${hp.nc.t} s</b>: ` + ({
          STOPPED_TRACK_COLLISION: "it drives into a vehicle that has (almost) stopped, without braking",
          ACTIVE_FRONT_COLLISION: "the front of the vehicle runs into the agent",
          ACTIVE_LATERAL_COLLISION: "side contact while it straddles two lanes, which the scorer counts as its fault",
        }[hp.nc.type] || "the vehicle body meets the agent") + `. Red: the body; dashed red: that agent where it will be at ${hp.nc.t} s, not where it is now`,
        hp.dac && `<b>leaves the drivable area at ${hp.dac.t} s</b>: one corner of the body (red dot) is outside the drivable area of the HD map (darker shading in the bird's-eye view); ` +
          "pavement the map does not mark as drivable counts as off-road. Red: the first step off it and every 0.5 s after that is still off",
      ].filter(Boolean).join("; ") + ".";
      why.innerHTML += " <span class=\"sim\">Why a path that looks fine can fail: the line shows neither the vehicle body nor the speed. The official scorer drives a vehicle model " +
        "(LQR controller, kinematic bicycle) along it at the planned timing and checks the whole body (5.2 m × 2.3 m) every 0.1 s against the map's drivable area and the other agents where they are at that moment.</span>";
    }
    function draw() {
      const c = cases[ci], b = "static/img/cases/" + c.id;
      $("case-cam").src = b + "_cam.jpg";
      $("case-cmd").textContent = "Command: " + { left: "turn left", straight: "go straight", right: "turn right", unknown: "none" }[c.command];
      $("case-cam-tag").textContent = c.split === "night" ? "Front camera, synthetic night" : c.split === "s2" ? "Front camera, rendered stage-2 view" : "Front camera";
      const ul = $("case-list"); ul.innerHTML = "";
      c.planners.forEach((p) => {
        const li = document.createElement("li"); li.dataset.key = p.key; li.tabIndex = 0;
        li.innerHTML = `<i style="background:${p.ours ? COL.ours : OTHER}"></i><span>${p.ours ? "<b>" + p.name + "</b>" : p.name}</span><span class="inp">${p.input}</span>` +
          (p.fail ? `<span class="st bad">✗ ` + [p.nc && `NC ${p.nc.t} s`, p.dac && `DAC ${p.dac.t} s`].filter(Boolean).sort((a, b) => parseFloat(a.split(" ")[1]) - parseFloat(b.split(" ")[1])).join(" · ") + `</span>` : `<span class="st ok">✓ passes</span>`);
        const on = () => { hot = p.key; paint(); }, off = () => { hot = null; paint(); };
        li.addEventListener("mouseenter", on); li.addEventListener("mouseleave", off); li.addEventListener("focus", on); li.addEventListener("blur", off);
        ul.appendChild(li);
      });
      $("case-note").textContent = `${SPLIT[c.split]}, scene ${c.token}. Command: the NAVSIM driving command (left / straight / right) that every planner receives with the sensors. ✗: the official NAVSIM scorer marks a collision (NC) or leaving the drivable area (DAC) for that planner. ` +
        (c.split === "s2" ? "Bird's-eye view with our synthetic LiDAR; " : "Bird's-eye view with the recorded LiDAR; ") +
        "darker shading: drivable area of the HD map; map and boxes at the current frame" + (c.human ? ", dashed: human driver." : ".") + " Bands on the camera: vehicle width (2.3 m) on the ground along the rear-axle path. ✗ times: when the scorer first flags each check. " +
        "Footprints, collisions and off-road steps are those of the official scorer re-run on the same trajectories (" +
        (c.split === "s2" ? "reactive agents, as the navhard scorer" : "recorded agents, as the navtest scorer") + "); its NC and DAC match the score files.";
      paint();
    }
    tabs($("case-tabs"), cases.map(lab), ci, (i) => { ci = i; hot = null; draw(); });
    draw();
  });

  // ---------- abstract, BibTeX, nav ----------
  const abBtn = $("abstract-toggle"), ab = $("abstract");
  abBtn.addEventListener("click", () => { ab.hidden = !ab.hidden; abBtn.setAttribute("aria-expanded", !ab.hidden); });
  document.querySelectorAll(".bib .copy").forEach((btn) => btn.addEventListener("click", () => {
    navigator.clipboard.writeText(btn.parentElement.querySelector("code").textContent).then(() => { btn.textContent = "Copied"; setTimeout(() => (btn.textContent = "Copy"), 1500); });
  }));
  const nav = document.querySelector(".topnav");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 10), { passive: true });
  const links = [...document.querySelectorAll(".navlinks a")];
  const obs = new IntersectionObserver((ents) => ents.forEach((en) => {
    if (en.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + en.target.id));
  }), { rootMargin: "-40% 0px -55% 0px" });
  links.forEach((a) => { const t = document.querySelector(a.getAttribute("href")); if (t) obs.observe(t); });
})();
