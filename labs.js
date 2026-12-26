(() => {
  "use strict";

  const ICONS = {
    bolt: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>`,
    flask: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 2v7.31"/><path d="M14 9.3V1.99"/><path d="M8.5 2h7"/><path d="M14 9.3a6.5 6.5 0 1 1-4 0"/><path d="M5.52 16h12.96"/></svg>`,
    leaf: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/></svg>`,
    cpu: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/></svg>`,
    monitor: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`,
    sparkles: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2L12 3z"/></svg>`,
    compass: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>`,
    globe: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
    book: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
  };

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  let state = { departments: [], simulations: [], activeCat: "All", activeAnim: null };

  function stopAnim() {
    if (state.activeAnim) {
      cancelAnimationFrame(state.activeAnim);
      state.activeAnim = null;
    }
  }

  async function init() {
    try {
      const res = await fetch("/api/public/labs");
      const data = await res.json();
      state.departments = (data.departments || []).filter((d) => d.category !== "School Club" && d.slug !== "eco-club" && d.slug !== "kannada-club");
      state.simulations = data.simulations || [];
    } catch (e) {
      document.getElementById("labs-dept-grid").innerHTML = `<div class="loading-box">Could not load labs right now.</div>`;
      return;
    }
    renderFilters();
    renderGrid();

    document.getElementById("ws-close-btn").onclick = () => {
      stopAnim();
      document.getElementById("labs-workspace").classList.add("hidden");
      document.getElementById("labs-dept-grid").classList.remove("hidden");
      document.getElementById("labs-filter-bar").classList.remove("hidden");
      window.scrollTo({ top: 140, behavior: "smooth" });
    };

    const params = new URLSearchParams(window.location.search);
    const deptParam = params.get("dept");
    if (deptParam) {
      const found = state.departments.find((d) => d.slug === deptParam);
      if (found) openDept(found);
    }
  }

  function renderFilters() {
    const cats = ["All", ...new Set(state.departments.map((d) => d.category))];
    const bar = document.getElementById("labs-filter-bar");
    bar.innerHTML = cats.map((c) => `<button type="button" class="labs-chip ${c === state.activeCat ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
    bar.querySelectorAll(".labs-chip").forEach((btn) => {
      btn.onclick = () => {
        state.activeCat = btn.dataset.cat;
        renderFilters();
        renderGrid();
      };
    });
  }

  function renderGrid() {
    const grid = document.getElementById("labs-dept-grid");
    const items = state.activeCat === "All"
      ? state.departments
      : state.departments.filter((d) => d.category === state.activeCat);

    grid.innerHTML = items.map((d) => {
      const simCount = state.simulations.filter((s) => s.department_slug === d.slug).length;
      const ico = ICONS[d.icon] || ICONS.flask;
      return `
        <article class="dept-card" style="--dept-color:${esc(d.color || "#102a56")}" data-slug="${esc(d.slug)}">
          <div class="dept-card-top">
            <div class="dept-icon-box">${ico}</div>
            <span class="dept-cat-badge">${esc(d.category)}</span>
          </div>
          <h3>${esc(d.name)}</h3>
          <p>${esc(d.tagline || d.overview || "")}</p>
          <div class="dept-card-foot">
            <span>${simCount} Simulation${simCount === 1 ? "" : "s"}</span>
            <span>Open Lab &rarr;</span>
          </div>
        </article>`;
    }).join("");

    grid.querySelectorAll(".dept-card").forEach((card) => {
      card.onclick = () => {
        const d = state.departments.find((x) => x.slug === card.dataset.slug);
        if (d) openDept(d);
      };
    });
  }

  function openDept(dept) {
    stopAnim();
    document.getElementById("labs-dept-grid").classList.add("hidden");
    document.getElementById("labs-filter-bar").classList.add("hidden");
    const ws = document.getElementById("labs-workspace");
    ws.classList.remove("hidden");

    document.getElementById("ws-cat").textContent = dept.category;
    document.getElementById("ws-cat").style.background = dept.color || "#102a56";
    document.getElementById("ws-title").textContent = dept.name;
    document.getElementById("ws-tagline").textContent = dept.tagline || "";
    document.getElementById("ws-overview").textContent = dept.overview || "";
    document.getElementById("ws-activities").textContent = dept.activities || "Add activities from Admin → Labs, Clubs & Sims.";
    document.getElementById("ws-teacher").textContent = "In-charge: " + (dept.teacher_in_charge || "[Assign Teacher]");
    document.getElementById("ws-room").textContent = "Location: " + (dept.room_location || "Campus");

    const sims = state.simulations.filter((s) => s.department_slug === dept.slug);
    const tabs = document.getElementById("ws-sim-tabs");
    const stage = document.getElementById("ws-sim-stage");

    if (!sims.length) {
      tabs.innerHTML = "";
      stage.innerHTML = `<p class="sim-desc">No simulations added for this department yet. Add one anytime in the Admin Panel under <strong>Labs, Clubs &amp; Sims</strong>.</p>`;
      return;
    }

    tabs.innerHTML = sims.map((s, idx) => `<button type="button" class="sim-tab ${idx === 0 ? "active" : ""}" data-idx="${idx}">${esc(s.title)}</button>`).join("");
    const selectSim = (idx) => {
      tabs.querySelectorAll(".sim-tab").forEach((b, i) => b.classList.toggle("active", i === idx));
      renderSimulation(sims[idx], stage);
    };
    tabs.querySelectorAll(".sim-tab").forEach((b) => {
      b.onclick = () => selectSim(Number(b.dataset.idx));
    });
    selectSim(0);
    ws.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderSimulation(sim, stage) {
    stopAnim();
    const header = `<p class="sim-desc"><strong>${esc(sim.class_level)}</strong> · ${esc(sim.difficulty)} — ${esc(sim.description)}</p>`;

    if (sim.sim_type === "embed" && sim.embed_url) {
      stage.innerHTML = `${header}<iframe class="sim-embed-frame" src="${esc(sim.embed_url)}" title="${esc(sim.title)}" loading="lazy" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe>`;
      return;
    }
    if (sim.sim_type === "custom_html" && sim.custom_html) {
      stage.innerHTML = `${header}<iframe class="sim-embed-frame" title="${esc(sim.title)}" sandbox="allow-scripts allow-forms" id="custom-sim-frame"></iframe>`;
      document.getElementById("custom-sim-frame").srcdoc = sim.custom_html;
      return;
    }

    const k = sim.sim_key;
    if (k === "ohms-law") return simOhmsLaw(stage, header);
    if (k === "ph-scale") return simPhScale(stage, header);
    if (k === "cell-explorer") return simCellExplorer(stage, header);
    if (k === "resistor-led") return simResistorLed(stage, header);
    if (k === "logic-binary") return simLogicBinary(stage, header);
    if (k === "perceptron") return simPerceptron(stage, header);
    if (k === "quadratic-graph") return simQuadratic(stage, header);
    if (k === "eco-calc") return simEcoCalc(stage, header);
    if (k === "kannada-cards") return simKannada(stage, header);
    if (k === "svym-quiz") return simSvymQuiz(stage, header);
    if (k === "pendulum-3d") return simPendulum3D(stage, header);
    if (k === "atom-3d") return simAtom3D(stage, header);
    if (k === "dna-3d") return simDna3D(stage, header);
    if (k === "servo-pwm") return simServoPwm3D(stage, header);
    if (k === "sorting-3d") return simSorting3D(stage, header);
    if (k === "nn-flow") return simNnFlow3D(stage, header);
    if (k === "geometry-3d") return simGeometry3D(stage, header);
    if (k === "solar-3d") return simSolar3D(stage, header);

    stage.innerHTML = `${header}<p>Simulation key "${esc(k)}" ready.</p>`;
  }

  // 1. PHYSICS: Ohm's Law Circuit Simulator
  function simOhmsLaw(stage, header) {
    stage.innerHTML = `${header}
      <div class="sim-grid">
        <div class="sim-controls">
          <div class="sim-ctrl-row"><label><span>Voltage (V)</span><span id="ohm-v-lbl">9 V</span></label><input type="range" id="ohm-v" min="1" max="24" step="1" value="9" /></div>
          <div class="sim-ctrl-row"><label><span>Resistance (R)</span><span id="ohm-r-lbl">100 Ω</span></label><input type="range" id="ohm-r" min="10" max="500" step="10" value="100" /></div>
          <div class="sim-ctrl-row"><small style="color:#475569;">Formula: <strong>I = V / R</strong> &nbsp;|&nbsp; <strong>P = V × I</strong></small></div>
        </div>
        <div class="sim-visual">
          <canvas id="ohm-cv" width="460" height="220"></canvas>
          <div class="sim-metrics">
            <div class="sim-metric"><small>Current (I)</small><strong id="ohm-i">0.09 A</strong></div>
            <div class="sim-metric"><small>Power (P)</small><strong id="ohm-p">0.81 W</strong></div>
            <div class="sim-metric"><small>Bulb Brightness</small><strong id="ohm-b">Medium</strong></div>
          </div>
        </div>
      </div>`;
    const cv = document.getElementById("ohm-cv");
    const ctx = cv.getContext("2d");
    const vEl = document.getElementById("ohm-v");
    const rEl = document.getElementById("ohm-r");
    let phase = 0;

    function draw() {
      const V = Number(vEl.value);
      const R = Number(rEl.value);
      const I = V / R;
      const P = V * I;
      document.getElementById("ohm-v-lbl").textContent = V + " V";
      document.getElementById("ohm-r-lbl").textContent = R + " Ω";
      document.getElementById("ohm-i").textContent = I.toFixed(2) + " A";
      document.getElementById("ohm-p").textContent = P.toFixed(2) + " W";
      document.getElementById("ohm-b").textContent = I > 0.35 ? "Very Bright" : I > 0.15 ? "Bright" : I > 0.06 ? "Medium" : "Dim";

      phase += Math.min(0.8 + I * 8, 5);
      ctx.clearRect(0, 0, cv.width, cv.height);
      // Wire loop
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 4;
      ctx.strokeRect(55, 45, 350, 130);

      // Animated electrons
      ctx.fillStyle = "#fde047";
      const perim = 2 * (350 + 130);
      for (let k = 0; k < 16; k++) {
        let d = (phase + (k * perim) / 16) % perim;
        let x, y;
        if (d < 350) { x = 55 + d; y = 45; }
        else if (d < 480) { x = 405; y = 45 + (d - 350); }
        else if (d < 830) { x = 405 - (d - 480); y = 175; }
        else { x = 55; y = 175 - (d - 830); }
        ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill();
      }

      // Battery (left)
      ctx.fillStyle = "#0f172a"; ctx.fillRect(36, 84, 38, 52);
      ctx.fillStyle = "#f97316"; ctx.fillRect(42, 92, 26, 36);
      ctx.fillStyle = "#fff"; ctx.font = "bold 12px sans-serif"; ctx.textAlign = "center";
      ctx.fillText(V + "V", 55, 114);

      // Bulb (top center)
      const glow = Math.min(1, I * 2.5);
      const grad = ctx.createRadialGradient(230, 45, 4, 230, 45, 22 + glow * 34);
      grad.addColorStop(0, `rgba(253,224,71,${0.55 + glow * 0.45})`);
      grad.addColorStop(1, "rgba(253,224,71,0)");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(230, 45, 56, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = glow > 0.2 ? "#fef08a" : "#94a3b8";
      ctx.beginPath(); ctx.arc(230, 45, 16, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 2; ctx.stroke();

      // Resistor (bottom center)
      ctx.fillStyle = "#1e293b"; ctx.fillRect(190, 160, 80, 30);
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 2.5; ctx.strokeRect(190, 160, 80, 30);
      ctx.fillStyle = "#fff"; ctx.fillText(R + "Ω", 230, 180);

      state.activeAnim = requestAnimationFrame(draw);
    }
    draw();
  }

  // 2. CHEMISTRY: pH Scale & Acid-Base Lab
  function simPhScale(stage, header) {
    const samples = [
      [1, "Battery / Stomach Acid"], [2, "Lemon Juice"], [3, "Vinegar"],
      [5, "Rainwater / Coffee"], [6, "Milk"], [7, "Pure Water (Neutral)"],
      [8, "Baking Soda / Sea Water"], [10, "Milk of Magnesia"], [12, "Soapy Water / Bleach"], [14, "Strong Alkali (NaOH)"]
    ];
    stage.innerHTML = `${header}
      <div class="sim-grid">
        <div class="sim-controls">
          <div class="sim-ctrl-row"><label><span>pH Value</span><span id="ph-val-lbl">7.0</span></label><input type="range" id="ph-sl" min="0" max="14" step="0.5" value="7" /></div>
          <div class="sim-btn-row">${samples.map(([v, n]) => `<button type="button" class="sim-toggle-btn ph-preset" data-v="${v}">${n} (${v})</button>`).join("")}</div>
        </div>
        <div class="sim-visual">
          <div id="ph-flask" style="width:130px;height:130px;border-radius:18px 18px 50% 50%;border:4px solid rgba(255,255,255,.7);transition:background .25s ease;display:grid;place-items:center;font-weight:900;font-size:2rem;">7.0</div>
          <div class="sim-metrics">
            <div class="sim-metric"><small>Nature</small><strong id="ph-nature">Neutral</strong></div>
            <div class="sim-metric"><small>Litmus Test</small><strong id="ph-litmus">No Change</strong></div>
            <div class="sim-metric"><small>Common Example</small><strong id="ph-ex">Pure Water</strong></div>
          </div>
        </div>
      </div>`;
    const sl = document.getElementById("ph-sl");
    const update = () => {
      const ph = Number(sl.value);
      const hue = ph < 7 ? (ph / 7) * 55 : ph === 7 ? 120 : 120 + ((ph - 7) / 7) * 165;
      const flask = document.getElementById("ph-flask");
      flask.style.background = `hsl(${hue}, 82%, 45%)`;
      flask.textContent = ph.toFixed(1);
      document.getElementById("ph-val-lbl").textContent = ph.toFixed(1);
      document.getElementById("ph-nature").textContent = ph < 3 ? "Strong Acid" : ph < 7 ? "Weak Acid" : ph === 7 ? "Neutral" : ph < 11 ? "Weak Base" : "Strong Base";
      document.getElementById("ph-litmus").textContent = ph < 7 ? "Blue → Red" : ph > 7 ? "Red → Blue" : "No Change";
      const nearest = samples.reduce((a, b) => Math.abs(b[0] - ph) < Math.abs(a[0] - ph) ? b : a);
      document.getElementById("ph-ex").textContent = nearest[1];
    };
    sl.oninput = update;
    stage.querySelectorAll(".ph-preset").forEach((b) => { b.onclick = () => { sl.value = b.dataset.v; update(); }; });
    update();
  }

  // 3. BIOLOGY: Plant & Animal Cell Explorer
  function simCellExplorer(stage, header) {
    const orgs = {
      plant: [
        ["Cell Wall", "Rigid outer cellulose layer that protects and supports the plant cell.", "#15803d"],
        ["Cell Membrane", "Controls which substances enter and leave the cell.", "#0ea5e9"],
        ["Nucleus", "Control center storing DNA and guiding cell growth.", "#7c3aed"],
        ["Chloroplast", "Captures sunlight for photosynthesis to make glucose.", "#16a34a"],
        ["Central Vacuole", "Large water storage sac that keeps the plant firm.", "#38bdf8"],
        ["Mitochondria", "Powerhouse generating ATP energy from food.", "#f97316"],
      ],
      animal: [
        ["Cell Membrane", "Flexible outer layer controlling what enters and exits.", "#0ea5e9"],
        ["Nucleus", "Brain of the cell containing genetic material (DNA).", "#7c3aed"],
        ["Mitochondria", "Releases usable energy (ATP) during respiration.", "#f97316"],
        ["Cytoplasm", "Jelly-like fluid holding organelles inside the cell.", "#14b8a6"],
        ["Ribosomes", "Tiny factories that build proteins for growth and repair.", "#eab308"],
      ],
    };
    let mode = "plant", zoom = 1;
    stage.innerHTML = `${header}
      <div class="sim-grid">
        <div class="sim-controls">
          <div class="sim-btn-row">
            <button type="button" class="sim-toggle-btn active" id="cell-plant-btn">Plant Cell</button>
            <button type="button" class="sim-toggle-btn" id="cell-animal-btn">Animal Cell</button>
          </div>
          <div class="sim-ctrl-row">
            <label><span>Microscope Zoom</span><span id="zoom-lbl">100×</span></label>
            <input type="range" id="zoom-sl" min="1" max="3" step="1" value="2" />
          </div>
          <div class="org-btn-grid" id="org-btns"></div>
        </div>
        <div class="sim-visual">
          <div id="cell-view" style="width:200px;height:150px;display:grid;place-items:center;transition:all .25s ease;border:6px solid #16a34a;background:#dcfce7;color:#0f172a;font-weight:800;border-radius:20px;">
            <span id="cell-focus-label">Click an organelle →</span>
          </div>
          <div id="org-info" style="font-size:.94rem;color:#e2e8f0;max-width:440px;">Select any organelle on the left to inspect its function.</div>
        </div>
      </div>`;
    const renderOrgs = () => {
      const box = document.getElementById("org-btns");
      box.innerHTML = orgs[mode].map(([name, desc, col], i) => `<button type="button" class="sim-toggle-btn" data-i="${i}">${name}</button>`).join("");
      box.querySelectorAll("button").forEach((b) => {
        b.onclick = () => {
          const [name, desc, col] = orgs[mode][Number(b.dataset.i)];
          document.getElementById("cell-focus-label").textContent = name;
          document.getElementById("cell-view").style.borderColor = col;
          document.getElementById("org-info").innerHTML = `<strong>${name}:</strong> ${desc}`;
        };
      });
      const cv = document.getElementById("cell-view");
      cv.style.borderRadius = mode === "plant" ? "20px" : "50%";
      cv.style.background = mode === "plant" ? "#dcfce7" : "#fee2e2";
      cv.style.transform = `scale(${zoom === 1 ? 0.8 : zoom === 2 ? 1 : 1.18})`;
    };
    document.getElementById("cell-plant-btn").onclick = (e) => { mode = "plant"; e.target.classList.add("active"); document.getElementById("cell-animal-btn").classList.remove("active"); renderOrgs(); };
    document.getElementById("cell-animal-btn").onclick = (e) => { mode = "animal"; e.target.classList.add("active"); document.getElementById("cell-plant-btn").classList.remove("active"); renderOrgs(); };
    document.getElementById("zoom-sl").oninput = (e) => {
      zoom = Number(e.target.value);
      document.getElementById("zoom-lbl").textContent = zoom === 1 ? "40×" : zoom === 2 ? "100×" : "400×";
      renderOrgs();
    };
    renderOrgs();
  }

  // 4. ATL: Resistor Color Code & LED Circuit Builder
  function simResistorLed(stage, header) {
    const colors = [
      ["Black", "#000000", 0], ["Brown", "#78350f", 1], ["Red", "#dc2626", 2],
      ["Orange", "#f97316", 3], ["Yellow", "#eab308", 4], ["Green", "#16a34a", 5],
      ["Blue", "#2563eb", 6], ["Violet", "#7c3aed", 7], ["Grey", "#64748b", 8], ["White", "#f8fafc", 9]
    ];
    const opt = colors.map(([n, , v]) => `<option value="${v}">${n} (${v})</option>`).join("");
    stage.innerHTML = `${header}
      <div class="sim-grid">
        <div class="sim-controls">
          <div class="sim-ctrl-row"><label>Band 1 (1st Digit)</label><select id="rb1">${opt}</select></div>
          <div class="sim-ctrl-row"><label>Band 2 (2nd Digit)</label><select id="rb2">${opt}</select></div>
          <div class="sim-ctrl-row"><label>Band 3 (Multiplier)</label><select id="rb3">${colors.slice(0, 7).map(([n, , v]) => `<option value="${v}">${n} (×10^${v})</option>`).join("")}</select></div>
          <div class="sim-ctrl-row"><label><span>Supply Voltage (for LED)</span><span id="led-v-lbl">5 V</span></label><input type="range" id="led-v" min="3" max="12" step="1" value="5" /></div>
        </div>
        <div class="sim-visual">
          <div style="display:flex;align-items:center;gap:0;">
            <div style="width:45px;height:6px;background:#cbd5e1;"></div>
            <div style="width:190px;height:54px;background:#e7c9a1;border-radius:20px;display:flex;justify-content:space-evenly;align-items:center;padding:0 18px;">
              <div id="b1-vis" style="width:14px;height:100%;"></div>
              <div id="b2-vis" style="width:14px;height:100%;"></div>
              <div id="b3-vis" style="width:14px;height:100%;"></div>
              <div style="width:14px;height:100%;background:#d4af37;"></div>
            </div>
            <div style="width:45px;height:6px;background:#cbd5e1;"></div>
          </div>
          <div class="sim-metrics">
            <div class="sim-metric"><small>Resistance</small><strong id="res-val">220 Ω</strong></div>
            <div class="sim-metric"><small>LED Current (2V LED)</small><strong id="led-ma">13.6 mA</strong></div>
            <div class="sim-metric"><small>LED Safety</small><strong id="led-stat">Safe ✓</strong></div>
          </div>
        </div>
      </div>`;
    document.getElementById("rb1").value = "2";
    document.getElementById("rb2").value = "2";
    document.getElementById("rb3").value = "1";
    const update = () => {
      const b1 = Number(document.getElementById("rb1").value);
      const b2 = Number(document.getElementById("rb2").value);
      const b3 = Number(document.getElementById("rb3").value);
      const Vs = Number(document.getElementById("led-v").value);
      document.getElementById("b1-vis").style.background = colors[b1][1];
      document.getElementById("b2-vis").style.background = colors[b2][1];
      document.getElementById("b3-vis").style.background = colors[b3][1];
      document.getElementById("led-v-lbl").textContent = Vs + " V";
      const R = (b1 * 10 + b2) * Math.pow(10, b3);
      const fmtR = R >= 1000000 ? (R / 1e6).toFixed(2) + " MΩ" : R >= 1000 ? (R / 1000).toFixed(2) + " kΩ" : R + " Ω";
      const mA = R > 0 ? Math.max(0, ((Vs - 2) / R) * 1000) : 999;
      document.getElementById("res-val").textContent = fmtR;
      document.getElementById("led-ma").textContent = mA > 500 ? ">500 mA" : mA.toFixed(1) + " mA";
      document.getElementById("led-stat").textContent = mA > 25 ? "Too High!" : mA < 2 ? "Very Dim" : "Safe ✓";
    };
    ["rb1", "rb2", "rb3", "led-v"].forEach((id) => { document.getElementById(id).oninput = update; });
    update();
  }

  // 5. COMPUTER LAB: Logic Gates & Binary Converter
  function simLogicBinary(stage, header) {
    let A = 1, B = 0;
    stage.innerHTML = `${header}
      <div class="sim-grid">
        <div class="sim-controls">
          <div class="sim-btn-row">
            <button type="button" class="sim-toggle-btn active" id="lg-a">Input A = 1</button>
            <button type="button" class="sim-toggle-btn" id="lg-b">Input B = 0</button>
          </div>
          <div class="sim-ctrl-row"><label>Logic Gate</label><select id="lg-gate"><option>AND</option><option>OR</option><option>XOR</option><option>NAND</option><option>NOR</option><option>NOT (A)</option></select></div>
          <div class="sim-ctrl-row"><label>Decimal → Binary / Hex Converter</label><input type="number" id="bin-dec" min="0" max="65535" value="42" /></div>
        </div>
        <div class="sim-visual">
          <div id="lg-led" style="width:92px;height:92px;border-radius:50%;display:grid;place-items:center;font-weight:900;font-size:1.5rem;transition:all .2s ease;">0</div>
          <div class="sim-metrics">
            <div class="sim-metric"><small>Binary (Base 2)</small><strong id="bin-out">101010</strong></div>
            <div class="sim-metric"><small>Hex (Base 16)</small><strong id="hex-out">2A</strong></div>
          </div>
        </div>
      </div>`;
    const update = () => {
      const g = document.getElementById("lg-gate").value;
      let out = 0;
      if (g === "AND") out = A & B;
      else if (g === "OR") out = A | B;
      else if (g === "XOR") out = A ^ B;
      else if (g === "NAND") out = (A & B) ? 0 : 1;
      else if (g === "NOR") out = (A | B) ? 0 : 1;
      else out = A ? 0 : 1;
      const led = document.getElementById("lg-led");
      led.textContent = out ? "1 (ON)" : "0 (OFF)";
      led.style.background = out ? "#22c55e" : "#334155";
      led.style.boxShadow = out ? "0 0 28px #22c55e" : "none";
      const dec = Math.max(0, parseInt(document.getElementById("bin-dec").value || "0", 10));
      document.getElementById("bin-out").textContent = dec.toString(2);
      document.getElementById("hex-out").textContent = dec.toString(16).toUpperCase();
    };
    document.getElementById("lg-a").onclick = (e) => { A = A ? 0 : 1; e.target.textContent = `Input A = ${A}`; e.target.classList.toggle("active", !!A); update(); };
    document.getElementById("lg-b").onclick = (e) => { B = B ? 0 : 1; e.target.textContent = `Input B = ${B}`; e.target.classList.toggle("active", !!B); update(); };
    document.getElementById("lg-gate").onchange = update;
    document.getElementById("bin-dec").oninput = update;
    update();
  }

  // 6. AI LAB: Neural Perceptron Decision Lab
  function simPerceptron(stage, header) {
    stage.innerHTML = `${header}
      <div class="sim-grid">
        <div class="sim-controls">
          <div class="sim-ctrl-row"><label><span>Input x₁ (Hours Studied)</span><span id="ai-x1-l">0.7</span></label><input type="range" id="ai-x1" min="0" max="1" step="0.05" value="0.7" /></div>
          <div class="sim-ctrl-row"><label><span>Input x₂ (Attendance)</span><span id="ai-x2-l">0.6</span></label><input type="range" id="ai-x2" min="0" max="1" step="0.05" value="0.6" /></div>
          <div class="sim-ctrl-row"><label><span>Weight w₁</span><span id="ai-w1-l">1.0</span></label><input type="range" id="ai-w1" min="-2" max="2" step="0.1" value="1.0" /></div>
          <div class="sim-ctrl-row"><label><span>Weight w₂</span><span id="ai-w2-l">1.0</span></label><input type="range" id="ai-w2" min="-2" max="2" step="0.1" value="1.0" /></div>
          <div class="sim-ctrl-row"><label><span>Bias (b)</span><span id="ai-b-l">-1.0</span></label><input type="range" id="ai-b" min="-2" max="2" step="0.1" value="-1.0" /></div>
        </div>
        <div class="sim-visual">
          <canvas id="ai-cv" width="320" height="220"></canvas>
          <div class="sim-metrics">
            <div class="sim-metric"><small>Weighted Sum z</small><strong id="ai-z">0.30</strong></div>
            <div class="sim-metric"><small>Prediction</small><strong id="ai-out">Class 1 ✓</strong></div>
          </div>
        </div>
      </div>`;
    const cv = document.getElementById("ai-cv");
    const ctx = cv.getContext("2d");
    const ids = ["ai-x1", "ai-x2", "ai-w1", "ai-w2", "ai-b"];
    const draw = () => {
      const [x1, x2, w1, w2, b] = ids.map((id) => Number(document.getElementById(id).value));
      document.getElementById("ai-x1-l").textContent = x1.toFixed(2);
      document.getElementById("ai-x2-l").textContent = x2.toFixed(2);
      document.getElementById("ai-w1-l").textContent = w1.toFixed(1);
      document.getElementById("ai-w2-l").textContent = w2.toFixed(1);
      document.getElementById("ai-b-l").textContent = b.toFixed(1);
      const z = w1 * x1 + w2 * x2 + b;
      document.getElementById("ai-z").textContent = z.toFixed(2);
      document.getElementById("ai-out").textContent = z >= 0 ? "Class 1 ✓" : "Class 0";
      for (let px = 0; px < cv.width; px += 8) {
        for (let py = 0; py < cv.height; py += 8) {
          const gx = px / cv.width;
          const gy = 1 - py / cv.height;
          ctx.fillStyle = (w1 * gx + w2 * gy + b) >= 0 ? "rgba(34,197,94,.42)" : "rgba(239,68,68,.38)";
          ctx.fillRect(px, py, 8, 8);
        }
      }
      ctx.fillStyle = "#fde047";
      ctx.beginPath(); ctx.arc(x1 * cv.width, (1 - x2) * cv.height, 9, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#000"; ctx.lineWidth = 2; ctx.stroke();
    };
    ids.forEach((id) => { document.getElementById(id).oninput = draw; });
    draw();
  }

  // 7. MATHS LAB: Quadratic Graph Plotter
  function simQuadratic(stage, header) {
    stage.innerHTML = `${header}
      <div class="sim-grid">
        <div class="sim-controls">
          <div class="sim-ctrl-row"><label><span>a (curvature)</span><span id="qa-l">1</span></label><input type="range" id="qa" min="-3" max="3" step="0.5" value="1" /></div>
          <div class="sim-ctrl-row"><label><span>b (slope shift)</span><span id="qb-l">0</span></label><input type="range" id="qb" min="-6" max="6" step="0.5" value="0" /></div>
          <div class="sim-ctrl-row"><label><span>c (y-intercept)</span><span id="qc-l">-2</span></label><input type="range" id="qc" min="-6" max="6" step="0.5" value="-2" /></div>
          <div id="q-eq" style="font-weight:800;color:#0b223d;">y = 1x² + 0x - 2</div>
        </div>
        <div class="sim-visual">
          <canvas id="q-cv" width="380" height="240"></canvas>
          <div class="sim-metrics">
            <div class="sim-metric"><small>Vertex</small><strong id="q-vert">(0, -2)</strong></div>
            <div class="sim-metric"><small>Discriminant (Δ)</small><strong id="q-disc">8</strong></div>
            <div class="sim-metric"><small>Real Roots</small><strong id="q-roots">±1.41</strong></div>
          </div>
        </div>
      </div>`;
    const cv = document.getElementById("q-cv");
    const ctx = cv.getContext("2d");
    const draw = () => {
      const a = Number(document.getElementById("qa").value);
      const b = Number(document.getElementById("qb").value);
      const c = Number(document.getElementById("qc").value);
      document.getElementById("qa-l").textContent = a;
      document.getElementById("qb-l").textContent = b;
      document.getElementById("qc-l").textContent = c;
      document.getElementById("q-eq").textContent = `y = ${a}x² ${b >= 0 ? "+" : "-"} ${Math.abs(b)}x ${c >= 0 ? "+" : "-"} ${Math.abs(c)}`;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const ox = cv.width / 2, oy = cv.height / 2, sc = 22;
      ctx.strokeStyle = "rgba(255,255,255,.15)"; ctx.lineWidth = 1;
      for (let x = -8; x <= 8; x++) { ctx.beginPath(); ctx.moveTo(ox + x * sc, 0); ctx.lineTo(ox + x * sc, cv.height); ctx.stroke(); }
      for (let y = -5; y <= 5; y++) { ctx.beginPath(); ctx.moveTo(0, oy + y * sc); ctx.lineTo(cv.width, oy + y * sc); ctx.stroke(); }
      ctx.strokeStyle = "rgba(255,255,255,.6)"; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(cv.width, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, cv.height); ctx.stroke();
      ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 2.8; ctx.beginPath();
      for (let px = 0; px <= cv.width; px += 2) {
        const x = (px - ox) / sc;
        const y = a * x * x + b * x + c;
        const py = oy - y * sc;
        if (px === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      if (a !== 0) {
        const vx = -b / (2 * a), vy = a * vx * vx + b * vx + c;
        const disc = b * b - 4 * a * c;
        document.getElementById("q-vert").textContent = `(${vx.toFixed(1)}, ${vy.toFixed(1)})`;
        document.getElementById("q-disc").textContent = disc.toFixed(1);
        document.getElementById("q-roots").textContent = disc > 0
          ? `${((-b + Math.sqrt(disc)) / (2 * a)).toFixed(2)}, ${((-b - Math.sqrt(disc)) / (2 * a)).toFixed(2)}`
          : disc === 0 ? `${vx.toFixed(2)}` : "None (complex)";
      } else {
        document.getElementById("q-vert").textContent = "Linear";
        document.getElementById("q-disc").textContent = "—";
        document.getElementById("q-roots").textContent = b !== 0 ? (-c / b).toFixed(2) : "—";
      }
    };
    ["qa", "qb", "qc"].forEach((id) => { document.getElementById(id).oninput = draw; });
    draw();
  }

  // 8. C.V. RAMAN ECO CLUB: Carbon Footprint Calculator
  function simEcoCalc(stage, header) {
    stage.innerHTML = `${header}
      <div class="sim-grid">
        <div class="sim-controls">
          <div class="sim-ctrl-row"><label><span>Daily Fan/Light Usage (hours)</span><span id="ec-e-l">6 h</span></label><input type="range" id="ec-e" min="1" max="16" value="6" /></div>
          <div class="sim-ctrl-row"><label><span>Daily Bike/Car Travel (km)</span><span id="ec-t-l">4 km</span></label><input type="range" id="ec-t" min="0" max="40" value="4" /></div>
          <div class="sim-ctrl-row"><label><span>Plastic Bottles / Week</span><span id="ec-p-l">2</span></label><input type="range" id="ec-p" min="0" max="20" value="2" /></div>
        </div>
        <div class="sim-visual">
          <div class="sim-metrics">
            <div class="sim-metric"><small>Est. Yearly CO₂</small><strong id="ec-co2">0 kg</strong></div>
            <div class="sim-metric"><small>Trees to Offset</small><strong id="ec-trees">0 Trees</strong></div>
          </div>
          <p id="ec-tip" style="color:#86efac;font-size:.94rem;margin:8px 0 0;"></p>
        </div>
      </div>`;
    const update = () => {
      const e = Number(document.getElementById("ec-e").value);
      const t = Number(document.getElementById("ec-t").value);
      const p = Number(document.getElementById("ec-p").value);
      document.getElementById("ec-e-l").textContent = e + " h";
      document.getElementById("ec-t-l").textContent = t + " km";
      document.getElementById("ec-p-l").textContent = p;
      const co2 = Math.round((e * 0.08 * 365) + (t * 0.14 * 365) + (p * 0.08 * 52));
      const trees = Math.max(1, Math.ceil(co2 / 21));
      document.getElementById("ec-co2").textContent = co2 + " kg";
      document.getElementById("ec-trees").textContent = trees + " Tree" + (trees === 1 ? "" : "s");
      document.getElementById("ec-tip").textContent = co2 > 900 ? "Tip: Try walking/cycling or switching off idle fans to reduce emissions!" : "Great job! Your footprint is low. Keep using reusable bottles and saving power.";
    };
    ["ec-e", "ec-t", "ec-p"].forEach((id) => { document.getElementById(id).oninput = update; });
    update();
  }

  // 9. KANNADA CLUB: Varnamala & Proverb Explorer
  function simKannada(stage, header) {
    const swara = [
      ["ಅ", "a", "ಅಮ್ಮ (Mother)"], ["ಆ", "ā", "ಆನೆ (Elephant)"], ["ಇ", "i", "ಇಲಿ (Mouse)"], ["ಈ", "ī", "ಈಜು (Swim)"],
      ["ಉ", "u", "ಉಂಗುರ (Ring)"], ["ಊ", "ū", "ಊರು (Village)"], ["ಋ", "ṛ", "ಋಷಿ (Sage)"], ["ಎ", "e", "ಎಲೆ (Leaf)"],
      ["ಏ", "ē", "ಏಣಿ (Ladder)"], ["ಐ", "ai", "ಐದು (Five)"], ["ಒ", "o", "ಒಂಟೆ (Camel)"], ["ಓ", "ō", "ಓದು (Read)"],
      ["ಔ", "au", "ಔಷಧ (Medicine)"], ["ಅಂ", "am", "ಅಂಗಿ (Shirt)"], ["ಅಃ", "aḥ", "ನಮಃ (Salute)"]
    ];
    const proverbs = [
      ["ಕೈ ಕೆಸರಾದರೆ ಬಾಯಿ ಮೊಸರು", "Hard work brings sweet rewards."],
      ["ಹನಿ ಹನಿಗೂಡಿದರೆ ಹಳ್ಳ", "Little drops make a mighty ocean."],
      ["ವಿದ್ಯೆಯೇ ಧನ", "Knowledge is the greatest wealth."],
    ];
    let pIdx = 0;
    stage.innerHTML = `${header}
      <div class="sim-visual" style="background:linear-gradient(135deg,#4c0519 0%,#881337 100%);">
        <div class="kn-grid" id="kn-grid">${swara.map(([ch, rom], i) => `<button type="button" class="kn-card" data-i="${i}"><div class="kn-char">${ch}</div><div class="kn-rom">${rom}</div></button>`).join("")}</div>
        <div id="kn-info" style="font-size:1.1rem;font-weight:700;padding:8px 14px;background:rgba(0,0,0,.25);border-radius:10px;width:100%;">Click any Kannada vowel (ಸ್ವರ) above to see a word example!</div>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;width:100%;flex-wrap:wrap;border-top:1px solid rgba(255,255,255,.2);padding-top:10px;">
          <div style="text-align:left;"><strong id="kn-prov">${proverbs[0][0]}</strong><div id="kn-prov-m" style="font-size:.86rem;opacity:.88;">${proverbs[0][1]}</div></div>
          <button type="button" class="sim-toggle-btn" id="kn-next-prov">Next Proverb &rarr;</button>
        </div>
      </div>`;
    stage.querySelectorAll(".kn-card").forEach((c) => {
      c.onclick = () => {
        stage.querySelectorAll(".kn-card").forEach((x) => x.classList.remove("active"));
        c.classList.add("active");
        const [ch, rom, ex] = swara[Number(c.dataset.i)];
        document.getElementById("kn-info").textContent = `${ch} (${rom}) — Example: ${ex}`;
      };
    });
    document.getElementById("kn-next-prov").onclick = () => {
      pIdx = (pIdx + 1) % proverbs.length;
      document.getElementById("kn-prov").textContent = proverbs[pIdx][0];
      document.getElementById("kn-prov-m").textContent = proverbs[pIdx][1];
    };
  }

  document.addEventListener("DOMContentLoaded", init);

  // 10. SVYM DIGITAL CLASSROOM: Interactive Lesson Quiz
  function simSvymQuiz(stage, header) {
    const qs = [
      { q: "What is the SI unit of electrical resistance?", opts: ["Volt", "Ampere", "Ohm", "Watt"], a: 2 },
      { q: "Which organelle performs photosynthesis in plant cells?", opts: ["Mitochondria", "Chloroplast", "Nucleus", "Ribosome"], a: 1 },
      { q: "A neutral solution (pure water) has a pH value of:", opts: ["0", "5", "7", "14"], a: 2 },
      { q: "What is decimal 10 written in binary?", opts: ["1010", "1100", "1001", "0110"], a: 0 },
      { q: "For y = x² − 4, what are the real roots?", opts: ["±1", "±2", "±4", "0 and 4"], a: 1 },
    ];
    let idx = 0, score = 0;
    const render = () => {
      if (idx >= qs.length) {
        stage.innerHTML = `${header}<div class="sim-visual"><h3>Quiz Complete!</h3><div class="sim-metric" style="max-width:260px;"><small>Your Score</small><strong>${score} / ${qs.length}</strong></div><button type="button" class="sim-toggle-btn active" id="svym-restart">Play Again</button></div>`;
        document.getElementById("svym-restart").onclick = () => { idx = 0; score = 0; render(); };
        return;
      }
      const cur = qs[idx];
      stage.innerHTML = `${header}<div class="sim-visual" style="align-items:stretch;text-align:left;padding:22px;">
        <div style="font-size:.82rem;opacity:.8;">Question ${idx + 1} of ${qs.length} · Score: ${score}</div>
        <h3 style="margin:6px 0 12px;color:#fff;">${cur.q}</h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;">
          ${cur.opts.map((o, i) => `<button type="button" class="sim-toggle-btn svym-opt" data-i="${i}">${o}</button>`).join("")}
        </div>
        <div id="svym-fb" style="margin-top:10px;font-weight:700;"></div>
      </div>`;
      stage.querySelectorAll(".svym-opt").forEach((b) => {
        b.onclick = () => {
          const picked = Number(b.dataset.i);
          const ok = picked === cur.a;
          if (ok) score++;
          document.getElementById("svym-fb").textContent = ok ? "Correct! Great job." : `Not quite — answer: ${cur.opts[cur.a]}`;
          setTimeout(() => { idx++; render(); }, 950);
        };
      });
    };
    render();
  }


  // ============== V9 SMOOTH 3D-LIKE ANIMATED SIMULATIONS ==============

  // Physics 2: 3D Simple Pendulum & Harmonics
  function simPendulum3D(stage, header) {
    stage.innerHTML = `${header}<div class="sim-grid">
      <div class="sim-controls">
        <div class="sim-ctrl-row"><label><span>Length (L)</span><span id="pd-l-v">1.2 m</span></label><input type="range" id="pd-l" min="0.4" max="2.2" step="0.1" value="1.2" /></div>
        <div class="sim-ctrl-row"><label><span>Gravity (g)</span><span id="pd-g-v">9.8 m/s²</span></label><input type="range" id="pd-g" min="1.6" max="20" step="0.2" value="9.8" /></div>
        <div class="sim-ctrl-row"><label><span>Release Angle</span><span id="pd-a-v">38°</span></label><input type="range" id="pd-a" min="10" max="65" step="1" value="38" /></div>
      </div>
      <div class="sim-visual">
        <canvas id="pd-cv" width="420" height="250"></canvas>
        <div class="sim-metrics">
          <div class="sim-metric"><small>Period (T)</small><strong id="pd-t">2.20 s</strong></div>
          <div class="sim-metric"><small>Frequency</small><strong id="pd-f">0.45 Hz</strong></div>
        </div>
      </div>
    </div>`;
    const cv = document.getElementById("pd-cv"), ctx = cv.getContext("2d");
    let t = 0, trail = [];
    function draw() {
      const L = Number(document.getElementById("pd-l").value);
      const g = Number(document.getElementById("pd-g").value);
      const amp = Number(document.getElementById("pd-a").value) * Math.PI / 180;
      const T = 2 * Math.PI * Math.sqrt(L / g);
      const omega = Math.sqrt(g / L);
      document.getElementById("pd-l-v").textContent = L.toFixed(1) + " m";
      document.getElementById("pd-g-v").textContent = g.toFixed(1) + " m/s²";
      document.getElementById("pd-a-v").textContent = Math.round(amp * 180 / Math.PI) + "°";
      document.getElementById("pd-t").textContent = T.toFixed(2) + " s";
      document.getElementById("pd-f").textContent = (1 / T).toFixed(2) + " Hz";
      t += 0.025;
      const theta = amp * Math.cos(omega * t);
      const pxLen = 58 + L * 58;
      const ox = 210, oy = 26;
      const bx = ox + Math.sin(theta) * pxLen;
      const by = oy + Math.cos(theta) * pxLen;
      trail.push([bx, by]);
      if (trail.length > 26) trail.shift();
      ctx.clearRect(0, 0, cv.width, cv.height);
      // Pivot beam
      const bg = ctx.createLinearGradient(130, 0, 290, 0);
      bg.addColorStop(0, "#334155"); bg.addColorStop(0.5, "#94a3b8"); bg.addColorStop(1, "#334155");
      ctx.fillStyle = bg; ctx.fillRect(130, 14, 160, 10);
      // Motion trail
      trail.forEach((pt, i) => {
        ctx.fillStyle = `rgba(56,189,248,${(i / trail.length) * 0.5})`;
        ctx.beginPath(); ctx.arc(pt[0], pt[1], 4 + (i / trail.length) * 6, 0, Math.PI * 2); ctx.fill();
      });
      // Rod
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(bx, by); ctx.stroke();
      // 3D metallic bob
      const bobG = ctx.createRadialGradient(bx - 7, by - 7, 3, bx, by, 22);
      bobG.addColorStop(0, "#ffffff"); bobG.addColorStop(0.35, "#38bdf8"); bobG.addColorStop(1, "#0c4a6e");
      ctx.fillStyle = bobG;
      ctx.beginPath(); ctx.arc(bx, by, 20, 0, Math.PI * 2); ctx.fill();
      state.activeAnim = requestAnimationFrame(draw);
    }
    draw();
  }

  // Chemistry 2: 3D Atomic Orbital & Bohr Model
  function simAtom3D(stage, header) {
    const elems = { H: [1, "Hydrogen", "#38bdf8"], He: [2, "Helium", "#a78bfa"], C: [6, "Carbon", "#34d399"], O: [8, "Oxygen", "#f87171"], Ne: [10, "Neon", "#fbbf24"] };
    stage.innerHTML = `${header}<div class="sim-grid">
      <div class="sim-controls">
        <div class="sim-ctrl-row"><label>Select Element</label><select id="at-el">${Object.entries(elems).map(([k, v]) => `<option value="${k}">${v[1]} (${k}) — ${v[0]} e⁻</option>`).join("")}</select></div>
        <div class="sim-ctrl-row"><label><span>Orbit Speed</span><span id="at-s-v">1.0×</span></label><input type="range" id="at-s" min="0.2" max="2.5" step="0.1" value="1" /></div>
      </div>
      <div class="sim-visual">
        <canvas id="at-cv" width="380" height="250"></canvas>
        <div class="sim-metrics">
          <div class="sim-metric"><small>Electrons</small><strong id="at-e">6</strong></div>
          <div class="sim-metric"><small>Element</small><strong id="at-n">Carbon</strong></div>
        </div>
      </div>
    </div>`;
    document.getElementById("at-el").value = "C";
    const cv = document.getElementById("at-cv"), ctx = cv.getContext("2d");
    let ang = 0;
    function draw() {
      const key = document.getElementById("at-el").value;
      const spd = Number(document.getElementById("at-s").value);
      const [count, name, col] = elems[key];
      document.getElementById("at-s-v").textContent = spd.toFixed(1) + "×";
      document.getElementById("at-e").textContent = count;
      document.getElementById("at-n").textContent = name;
      ang += 0.03 * spd;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const cx = 190, cy = 125;
      // Glowing nucleus
      const ng = ctx.createRadialGradient(cx - 5, cy - 5, 2, cx, cy, 24);
      ng.addColorStop(0, "#fff"); ng.addColorStop(0.4, col); ng.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = ng; ctx.beginPath(); ctx.arc(cx, cy, 26, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, 13, 0, Math.PI * 2); ctx.fill();
      const rings = Math.min(4, Math.max(1, Math.ceil(count / 2)));
      for (let r = 0; r < rings; r++) {
        const tilt = (r * Math.PI) / rings;
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(tilt);
        ctx.strokeStyle = "rgba(148,163,184,.45)"; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.ellipse(0, 0, 118, 42, 0, 0, Math.PI * 2); ctx.stroke();
        const ePerRing = Math.ceil(count / rings);
        for (let j = 0; j < ePerRing; j++) {
          const a = ang * (1 + r * 0.18) + (j * Math.PI * 2) / ePerRing;
          const ex = Math.cos(a) * 118, ey = Math.sin(a) * 42;
          const eg = ctx.createRadialGradient(ex - 2, ey - 2, 1, ex, ey, 9);
          eg.addColorStop(0, "#fff"); eg.addColorStop(0.5, "#38bdf8"); eg.addColorStop(1, "rgba(56,189,248,0)");
          ctx.fillStyle = eg; ctx.beginPath(); ctx.arc(ex, ey, 9, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
      }
      state.activeAnim = requestAnimationFrame(draw);
    }
    draw();
  }

  // Biology 2: 3D Rotating DNA Double Helix
  function simDna3D(stage, header) {
    stage.innerHTML = `${header}<div class="sim-grid">
      <div class="sim-controls">
        <div class="sim-ctrl-row"><label><span>Rotation Speed</span><span id="dn-s-v">1.0×</span></label><input type="range" id="dn-s" min="0.2" max="3" step="0.1" value="1" /></div>
        <div class="sim-ctrl-row"><label><span>Helix Twist</span><span id="dn-t-v">0.45</span></label><input type="range" id="dn-t" min="0.2" max="0.8" step="0.05" value="0.45" /></div>
        <div class="sim-ctrl-row"><small style="color:#475569;">Base Pairs: <strong style="color:#38bdf8;">A–T</strong> &nbsp;|&nbsp; <strong style="color:#f472b6;">G–C</strong></small></div>
      </div>
      <div class="sim-visual"><canvas id="dn-cv" width="420" height="250"></canvas></div>
    </div>`;
    const cv = document.getElementById("dn-cv"), ctx = cv.getContext("2d");
    let ph = 0;
    function draw() {
      const spd = Number(document.getElementById("dn-s").value);
      const twist = Number(document.getElementById("dn-t").value);
      document.getElementById("dn-s-v").textContent = spd.toFixed(1) + "×";
      document.getElementById("dn-t-v").textContent = twist.toFixed(2);
      ph += 0.035 * spd;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const n = 20;
      for (let i = 0; i < n; i++) {
        const y = 20 + i * 11;
        const a = ph + i * twist;
        const x1 = 210 + Math.sin(a) * 90;
        const x2 = 210 - Math.sin(a) * 90;
        const z1 = Math.cos(a), z2 = -z1;
        ctx.strokeStyle = i % 2 === 0 ? "rgba(56,189,248,.6)" : "rgba(244,114,182,.6)";
        ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x2, y); ctx.stroke();
        const r1 = 5.5 + (z1 + 1) * 3.5;
        const r2 = 5.5 + (z2 + 1) * 3.5;
        const g1 = ctx.createRadialGradient(x1 - 2, y - 2, 1, x1, y, r1);
        g1.addColorStop(0, "#fff"); g1.addColorStop(1, "#0284c7");
        ctx.fillStyle = g1; ctx.beginPath(); ctx.arc(x1, y, r1, 0, Math.PI * 2); ctx.fill();
        const g2 = ctx.createRadialGradient(x2 - 2, y - 2, 1, x2, y, r2);
        g2.addColorStop(0, "#fff"); g2.addColorStop(1, "#db2777");
        ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(x2, y, r2, 0, Math.PI * 2); ctx.fill();
      }
      state.activeAnim = requestAnimationFrame(draw);
    }
    draw();
  }

  // ATL 2: 3D Servo Motor & PWM Oscilloscope
  function simServoPwm3D(stage, header) {
    stage.innerHTML = `${header}<div class="sim-grid">
      <div class="sim-controls">
        <div class="sim-ctrl-row"><label><span>Target Angle</span><span id="sv-a-v">90°</span></label><input type="range" id="sv-a" min="0" max="180" step="1" value="90" /></div>
      </div>
      <div class="sim-visual">
        <canvas id="sv-cv" width="440" height="230"></canvas>
        <div class="sim-metrics">
          <div class="sim-metric"><small>Pulse Width</small><strong id="sv-pw">1.50 ms</strong></div>
          <div class="sim-metric"><small>Duty Cycle (50Hz)</small><strong id="sv-dc">7.5%</strong></div>
        </div>
      </div>
    </div>`;
    const cv = document.getElementById("sv-cv"), ctx = cv.getContext("2d");
    let curAng = 90;
    function draw() {
      const target = Number(document.getElementById("sv-a").value);
      curAng += (target - curAng) * 0.14;
      const pw = 1.0 + (curAng / 180) * 1.0;
      const dc = (pw / 20) * 100;
      document.getElementById("sv-a-v").textContent = Math.round(target) + "°";
      document.getElementById("sv-pw").textContent = pw.toFixed(2) + " ms";
      document.getElementById("sv-dc").textContent = dc.toFixed(1) + "%";
      ctx.clearRect(0, 0, cv.width, cv.height);
      // 3D Servo body (left)
      const bg = ctx.createLinearGradient(40, 60, 180, 180);
      bg.addColorStop(0, "#1e3a8a"); bg.addColorStop(1, "#0f172a");
      ctx.fillStyle = bg; ctx.fillRect(45, 75, 130, 88);
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2; ctx.strokeRect(45, 75, 130, 88);
      // Rotating horn
      const cx = 110, cy = 119;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate((curAng - 90) * Math.PI / 180);
      const hg = ctx.createLinearGradient(-12, 0, 12, -72);
      hg.addColorStop(0, "#f59e0b"); hg.addColorStop(1, "#fef08a");
      ctx.fillStyle = hg; ctx.beginPath(); ctx.roundRect(-10, -72, 20, 80, 10); ctx.fill();
      ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      // PWM oscilloscope (right)
      ctx.strokeStyle = "rgba(148,163,184,.25)"; ctx.strokeRect(210, 50, 205, 130);
      ctx.strokeStyle = "#22c55e"; ctx.lineWidth = 3; ctx.beginPath();
      const hiW = 14 + (curAng / 180) * 58;
      for (let rep = 0; rep < 2; rep++) {
        const sx = 216 + rep * 98;
        ctx.moveTo(sx, 155); ctx.lineTo(sx, 78); ctx.lineTo(sx + hiW, 78); ctx.lineTo(sx + hiW, 155); ctx.lineTo(sx + 92, 155);
      }
      ctx.stroke();
      ctx.fillStyle = "#94a3b8"; ctx.font = "12px sans-serif"; ctx.fillText("PWM Signal (50 Hz)", 255, 198);
      state.activeAnim = requestAnimationFrame(draw);
    }
    draw();
  }

  // Computer 2: 3D Sorting Algorithm Visualizer
  function simSorting3D(stage, header) {
    stage.innerHTML = `${header}<div class="sim-grid">
      <div class="sim-controls">
        <div class="sim-ctrl-row"><label>Algorithm</label><select id="so-alg"><option value="bubble">Bubble Sort</option><option value="selection">Selection Sort</option></select></div>
        <div class="sim-btn-row">
          <button type="button" class="sim-toggle-btn active" id="so-start">Start / Sort</button>
          <button type="button" class="sim-toggle-btn" id="so-shuf">Shuffle</button>
        </div>
      </div>
      <div class="sim-visual"><canvas id="so-cv" width="440" height="220"></canvas></div>
    </div>`;
    const cv = document.getElementById("so-cv"), ctx = cv.getContext("2d");
    let arr = Array.from({ length: 16 }, () => 25 + Math.floor(Math.random() * 155));
    let activeA = -1, activeB = -1, running = false;
    function drawBars() {
      ctx.clearRect(0, 0, cv.width, cv.height);
      const w = 22, gap = 5, startX = 10;
      arr.forEach((v, i) => {
        const x = startX + i * (w + gap), y = cv.height - v - 12;
        const g = ctx.createLinearGradient(x, y, x + w, cv.height);
        if (i === activeA || i === activeB) { g.addColorStop(0, "#fef08a"); g.addColorStop(1, "#f97316"); }
        else { g.addColorStop(0, "#38bdf8"); g.addColorStop(1, "#1e3a8a"); }
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.roundRect(x, y, w, v, [6, 6, 0, 0]); ctx.fill();
      });
    }
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    async function runSort() {
      if (running) return; running = true;
      const alg = document.getElementById("so-alg").value;
      if (alg === "bubble") {
        for (let i = 0; i < arr.length; i++) {
          for (let j = 0; j < arr.length - i - 1; j++) {
            activeA = j; activeB = j + 1;
            if (arr[j] > arr[j + 1]) { [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]; }
            drawBars(); await sleep(45);
          }
        }
      } else {
        for (let i = 0; i < arr.length; i++) {
          let m = i;
          for (let j = i + 1; j < arr.length; j++) {
            activeA = m; activeB = j;
            if (arr[j] < arr[m]) m = j;
            drawBars(); await sleep(40);
          }
          [arr[i], arr[m]] = [arr[m], arr[i]]; drawBars();
        }
      }
      activeA = -1; activeB = -1; running = false; drawBars();
    }
    document.getElementById("so-start").onclick = runSort;
    document.getElementById("so-shuf").onclick = () => { if (running) return; arr = Array.from({ length: 16 }, () => 25 + Math.floor(Math.random() * 155)); drawBars(); };
    drawBars();
  }

  // AI Lab 2: 3D Neural Network Forward-Pass Flow
  function simNnFlow3D(stage, header) {
    stage.innerHTML = `${header}<div class="sim-grid">
      <div class="sim-controls">
        <div class="sim-ctrl-row"><label><span>Signal Speed</span><span id="nn-s-v">1.0×</span></label><input type="range" id="nn-s" min="0.4" max="2.5" step="0.1" value="1" /></div>
        <div class="sim-ctrl-row"><small style="color:#475569;">Input Layer (3) → Hidden Layer (4) → Output Layer (2)</small></div>
      </div>
      <div class="sim-visual"><canvas id="nn-cv" width="440" height="230"></canvas></div>
    </div>`;
    const cv = document.getElementById("nn-cv"), ctx = cv.getContext("2d");
    const layers = [
      [[65, 55], [65, 115], [65, 175]],
      [[220, 35], [220, 88], [220, 142], [220, 195]],
      [[375, 80], [375, 150]],
    ];
    let t = 0;
    function draw() {
      const spd = Number(document.getElementById("nn-s").value);
      document.getElementById("nn-s-v").textContent = spd.toFixed(1) + "×";
      t = (t + 0.018 * spd) % 1;
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (let l = 0; l < layers.length - 1; l++) {
        layers[l].forEach(([x1, y1], i) => {
          layers[l + 1].forEach(([x2, y2], j) => {
            ctx.strokeStyle = "rgba(148,163,184,.25)"; ctx.lineWidth = 1.5;
            ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
            const p = (t + (i * 0.17 + j * 0.23)) % 1;
            const px = x1 + (x2 - x1) * p, py = y1 + (y2 - y1) * p;
            ctx.fillStyle = l === 0 ? "#38bdf8" : "#a855f7";
            ctx.beginPath(); ctx.arc(px, py, 3.6, 0, Math.PI * 2); ctx.fill();
          });
        });
      }
      layers.forEach((layer, li) => layer.forEach(([x, y]) => {
        const g = ctx.createRadialGradient(x - 4, y - 4, 2, x, y, 16);
        g.addColorStop(0, "#fff");
        g.addColorStop(0.5, li === 0 ? "#38bdf8" : li === 1 ? "#a855f7" : "#22c55e");
        g.addColorStop(1, "#0f172a");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 15, 0, Math.PI * 2); ctx.fill();
      }));
      state.activeAnim = requestAnimationFrame(draw);
    }
    draw();
  }

  // Maths 2: 3D Rotating Geometry Solid Explorer
  function simGeometry3D(stage, header) {
    stage.innerHTML = `${header}<div class="sim-grid">
      <div class="sim-controls">
        <div class="sim-ctrl-row"><label>3D Solid Shape</label><select id="gm-sh"><option value="cube">Cube</option><option value="pyramid">Square Pyramid</option><option value="octa">Octahedron</option></select></div>
        <div class="sim-ctrl-row"><label><span>Edge Length (a)</span><span id="gm-e-v">4 cm</span></label><input type="range" id="gm-e" min="1" max="10" step="0.5" value="4" /></div>
      </div>
      <div class="sim-visual">
        <canvas id="gm-cv" width="380" height="230"></canvas>
        <div class="sim-metrics">
          <div class="sim-metric"><small>Volume</small><strong id="gm-vol">64.0 cm³</strong></div>
          <div class="sim-metric"><small>Surface Area</small><strong id="gm-sa">96.0 cm²</strong></div>
        </div>
      </div>
    </div>`;
    const cv = document.getElementById("gm-cv"), ctx = cv.getContext("2d");
    let ang = 0;
    const shapes = {
      cube: { v: [[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]], e: [[0,1],[1,2],[2,3],[3,0],[4,5],[5,6],[6,7],[7,4],[0,4],[1,5],[2,6],[3,7]] },
      pyramid: { v: [[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1],[0,-1.3,0]], e: [[0,1],[1,2],[2,3],[3,0],[0,4],[1,4],[2,4],[3,4]] },
      octa: { v: [[0,-1.4,0],[1.2,0,0],[0,0,1.2],[-1.2,0,0],[0,0,-1.2],[0,1.4,0]], e: [[0,1],[0,2],[0,3],[0,4],[5,1],[5,2],[5,3],[5,4],[1,2],[2,3],[3,4],[4,1]] },
    };
    function proj([x, y, z], ax, ay) {
      const x1 = x * Math.cos(ay) + z * Math.sin(ay);
      const z1 = -x * Math.sin(ay) + z * Math.cos(ay);
      const y1 = y * Math.cos(ax) - z1 * Math.sin(ax);
      const z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
      const sc = 220 / (4.2 + z2);
      return [190 + x1 * sc, 115 + y1 * sc];
    }
    function draw() {
      const sk = document.getElementById("gm-sh").value;
      const a = Number(document.getElementById("gm-e").value);
      document.getElementById("gm-e-v").textContent = a.toFixed(1) + " cm";
      const vol = sk === "cube" ? a ** 3 : sk === "pyramid" ? (a ** 3) / 3 : (Math.SQRT2 / 3) * a ** 3;
      const sa = sk === "cube" ? 6 * a ** 2 : sk === "pyramid" ? a ** 2 + 2 * a * Math.sqrt((a / 2) ** 2 + a ** 2) : 2 * Math.sqrt(3) * a ** 2;
      document.getElementById("gm-vol").textContent = vol.toFixed(1) + " cm³";
      document.getElementById("gm-sa").textContent = sa.toFixed(1) + " cm²";
      ang += 0.018;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const sh = shapes[sk];
      const pts = sh.v.map((p) => proj(p, 0.45, ang));
      ctx.strokeStyle = "#38bdf8"; ctx.lineWidth = 2.6;
      sh.e.forEach(([i, j]) => { ctx.beginPath(); ctx.moveTo(pts[i][0], pts[i][1]); ctx.lineTo(pts[j][0], pts[j][1]); ctx.stroke(); });
      pts.forEach(([x, y]) => { ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(x, y, 4.5, 0, Math.PI * 2); ctx.fill(); });
      state.activeAnim = requestAnimationFrame(draw);
    }
    draw();
  }

  // SVYM 2: 3D Solar System Orbit Explorer
  function simSolar3D(stage, header) {
    stage.innerHTML = `${header}<div class="sim-grid">
      <div class="sim-controls">
        <div class="sim-ctrl-row"><label><span>Orbit Speed</span><span id="sl-sp-v">1.0×</span></label><input type="range" id="sl-sp" min="0.2" max="3" step="0.1" value="1" /></div>
        <div class="sim-ctrl-row"><small style="color:#475569;">Shaded 3D planets orbiting the Sun at scaled relative speeds.</small></div>
      </div>
      <div class="sim-visual"><canvas id="sl-cv" width="460" height="250"></canvas></div>
    </div>`;
    const cv = document.getElementById("sl-cv"), ctx = cv.getContext("2d");
    const planets = [
      { r: 42, sz: 4.5, spd: 2.2, col: "#94a3b8" },
      { r: 68, sz: 7, spd: 1.6, col: "#f59e0b" },
      { r: 96, sz: 8, spd: 1.2, col: "#38bdf8" },
      { r: 126, sz: 6, spd: 0.9, col: "#ef4444" },
      { r: 162, sz: 12, spd: 0.55, col: "#fbbf24" },
      { r: 196, sz: 9.5, spd: 0.38, col: "#d97706" },
    ];
    let t = 0;
    function draw() {
      const spd = Number(document.getElementById("sl-sp").value);
      document.getElementById("sl-sp-v").textContent = spd.toFixed(1) + "×";
      t += 0.015 * spd;
      ctx.clearRect(0, 0, cv.width, cv.height);
      const cx = 230, cy = 125;
      const sg = ctx.createRadialGradient(cx, cy, 4, cx, cy, 34);
      sg.addColorStop(0, "#fff"); sg.addColorStop(0.4, "#fbbf24"); sg.addColorStop(1, "rgba(251,191,36,0)");
      ctx.fillStyle = sg; ctx.beginPath(); ctx.arc(cx, cy, 34, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fde047"; ctx.beginPath(); ctx.arc(cx, cy, 18, 0, Math.PI * 2); ctx.fill();
      planets.forEach((p, idx) => {
        ctx.strokeStyle = "rgba(148,163,184,.25)"; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.ellipse(cx, cy, p.r, p.r * 0.48, 0, 0, Math.PI * 2); ctx.stroke();
        const a = t * p.spd + idx * 1.1;
        const px = cx + Math.cos(a) * p.r, py = cy + Math.sin(a) * p.r * 0.48;
        const pg = ctx.createRadialGradient(px - 2, py - 2, 1, px, py, p.sz);
        pg.addColorStop(0, "#fff"); pg.addColorStop(1, p.col);
        ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(px, py, p.sz, 0, Math.PI * 2); ctx.fill();
      });
      state.activeAnim = requestAnimationFrame(draw);
    }
    draw();
  }

})();
