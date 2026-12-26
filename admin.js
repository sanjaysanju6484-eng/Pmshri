/* ==========================================================================
   PM SHRI Government Adarsha Vidyalaya — SaaS CMS Admin Panel Controller
   Includes Split-Screen Live Website Preview inside Custom Pages Editor!
   100% compatible with existing Python/SQLite backend & API endpoints.
   ========================================================================== */

(function () {
  "use strict";

  let currentTab = "dashboard";
  let cache = {};

  const esc = (s) =>
    String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");

  function toast(msg, type = "success") {
    let t = document.getElementById("toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      t.className = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.className = `toast show ${type}`;
    clearTimeout(window.__toastTimer);
    window.__toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      credentials: "same-origin",
      ...opts,
      headers: opts.body instanceof FormData ? {} : { "Content-Type": "application/json", ...(opts.headers || {}) },
    });
    const data = await res.json().catch(() => ({}));
    if (res.status === 401) {
      showLogin();
      throw new Error("Session expired. Please log in again.");
    }
    if (!res.ok) throw new Error(data.error || `Error ${res.status}`);
    return data;
  }

  async function optimizeImageIfNeeded(file) {
    if (!file || !file.type || !/^image\/(jpeg|jpg|png|webp)$/i.test(file.type)) return file;
    if (file.size < 220 * 1024) return file; // already compact
    return new Promise((resolve) => {
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        try {
          const maxW = 1600;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxW) { h = Math.round(h * (maxW / w)); w = maxW; }
          const canvas = document.createElement("canvas");
          canvas.width = w; canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          const outType = file.type === "image/png" ? "image/png" : "image/jpeg";
          canvas.toBlob((blob) => {
            URL.revokeObjectURL(url);
            if (blob && blob.size < file.size) {
              resolve(new File([blob], file.name, { type: outType }));
            } else {
              resolve(file);
            }
          }, outType, 0.86);
        } catch (_) { URL.revokeObjectURL(url); resolve(file); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  }

  async function uploadFile(inputEl) {
    const rawFile = inputEl.files[0];
    if (!rawFile) throw new Error("Please select a file first.");
    const file = await optimizeImageIfNeeded(rawFile);
    const fd = new FormData();
    fd.append("file", file);
    const data = await api("/api/admin/upload", { method: "POST", body: fd });
    return data.url;
  }

  function showLogin() {
    document.getElementById("login-view").classList.remove("hidden");
    document.getElementById("admin-app").classList.add("hidden");
  }

  function showApp(user) {
    document.getElementById("login-view").classList.add("hidden");
    document.getElementById("admin-app").classList.remove("hidden");
    document.getElementById("admin-user-label").textContent = user.full_name || user.username;
    loadTab(currentTab);
  }

  const TITLES = {
    dashboard: "Dashboard Overview",
    server_monitor: "Server Status, Usage, Access & Performance",
    page_studio: "Visual Page Studio — Live Editor & Preview",
    notices: "Scrolling Notices & Circulars",
    pages: "Custom Pages Builder (Live Preview)",
    events: "Events & Activities",
    faculty: "Faculty & Staff Directory",
    gallery: "Photo Gallery Uploads",
    media_library: "Manage & Remove Uploaded Images",
    highlights: "Homepage Highlights & Labs",
    inquiries: "Parent & Student Inquiries",
    homepage: "Homepage Builder & Main Page Customizer",
    downloads: "Downloads, Syllabus & Forms",
    faqs: "School FAQ Accordion Manager",
    settings: "School Info, Ticker & Theme",
    security: "Account & Password Security",
  };

  let serverMonitorTimer = null;
  async function loadTab(tab) {
    if (serverMonitorTimer) { clearInterval(serverMonitorTimer); serverMonitorTimer = null; }
    currentTab = tab;
    document.querySelectorAll(".side-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
    document.getElementById("page-title").textContent = TITLES[tab] || "Admin Panel";
    document.getElementById("sidebar").classList.remove("open");
    document.getElementById("sidebar-backdrop")?.classList.remove("open");

    const mount = document.getElementById("tab-content");
    mount.innerHTML = `<div class="panel" style="text-align:center;color:#64748b;padding:40px;">Loading ${esc(TITLES[tab] || "")}...</div>`;

    try {
      if (tab === "dashboard") await renderDashboard(mount);
      else if (tab === "server_monitor") await renderServerMonitor(mount);
      else if (tab === "page_studio") await renderPageStudio(mount);
      else if (tab === "notices") await renderNotices(mount);
      else if (tab === "pages") await renderPages(mount);
      else if (tab === "results") await renderResultsManager(mount);
      else if (tab === "facilities") await renderFacilitiesManager(mount);
      else if (tab === "clubs") await renderClubsManager(mount);
      else if (tab === "achievements") await renderAchievementsManager(mount);
      else if (tab === "events") await renderEvents(mount);
      else if (tab === "faculty") await renderFaculty(mount);
      else if (tab === "gallery") await renderGallery(mount);
      else if (tab === "media_library") await renderMediaLibrary(mount);
      else if (tab === "highlights") await renderHighlights(mount);
      else if (tab === "inquiries") await renderInquiries(mount);
      else if (tab === "homepage") await renderHomepageBuilder(mount);
      else if (tab === "labs") await renderLabsManager(mount);
      else if (tab === "downloads") await renderDownloads(mount);
      else if (tab === "faqs") await renderFaqs(mount);
      else if (tab === "settings") await renderSettings(mount);
      else if (tab === "security") renderSecurity(mount);
    } catch (err) {
      mount.innerHTML = `<div class="panel" style="color:#dc2626;font-weight:700;">❌ ${esc(err.message)}</div>`;
    }
  }

  function fmtUptime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const d = Math.floor(s / 86400);
    const h = Math.floor((s % 86400) / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return (d ? `${d}d ` : "") + (h || d ? `${h}h ` : "") + `${m}m ${r}s`;
  }

  // ---------- 1. DASHBOARD ----------
  async function renderDashboard(mount) {
    const [s, srv] = await Promise.all([
      api("/api/admin/summary"),
      api("/api/admin/server-status").catch(() => null),
    ]);
    const port = window.location.port ? `:${window.location.port}` : "";
    const lanUrl = `http://${s.lan_ip}${port}`;
    const healthStrip = srv ? `
      <div class="panel adm-dark-hero-panel">
        <div class="panel-head" style="border-bottom-color:rgba(255,255,255,.12);">
          <h3 style="color:#fff;display:flex;align-items:center;gap:10px;">
            <span style="width:10px;height:10px;border-radius:50%;background:#34d399;box-shadow:0 0 0 4px rgba(52,211,153,.28);display:inline-block;"></span>
            Live Server Status &amp; Performance
          </h3>
          <button class="btn btn-accent btn-sm" onclick="window.__goTab('server_monitor')">Open Full Monitor &rarr;</button>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(145px,1fr));gap:12px;">
          <div style="background:rgba(255,255,255,.08);padding:12px 14px;border-radius:12px;">
            <div style="font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:#93c5fd;font-weight:700;">Uptime</div>
            <div style="font-size:1.18rem;font-weight:800;margin-top:3px;">${esc(fmtUptime(srv.uptime_seconds))}</div>
          </div>
          <div style="background:rgba(255,255,255,.08);padding:12px 14px;border-radius:12px;">
            <div style="font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:#93c5fd;font-weight:700;">RAM Usage</div>
            <div style="font-size:1.18rem;font-weight:800;margin-top:3px;">${srv.system && srv.system.ram_pct != null ? srv.system.ram_pct + "%" : "N/A"}</div>
          </div>
          <div style="background:rgba(255,255,255,.08);padding:12px 14px;border-radius:12px;">
            <div style="font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:#93c5fd;font-weight:700;">Disk Usage</div>
            <div style="font-size:1.18rem;font-weight:800;margin-top:3px;">${srv.system && srv.system.disk_pct != null ? srv.system.disk_pct + "%" : "N/A"}</div>
          </div>
          <div style="background:rgba(255,255,255,.08);padding:12px 14px;border-radius:12px;">
            <div style="font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:#93c5fd;font-weight:700;">Total Requests</div>
            <div style="font-size:1.18rem;font-weight:800;margin-top:3px;">${srv.traffic ? srv.traffic.total_requests : 0}</div>
          </div>
          <div style="background:rgba(255,255,255,.08);padding:12px 14px;border-radius:12px;">
            <div style="font-size:.72rem;text-transform:uppercase;letter-spacing:.08em;color:#93c5fd;font-weight:700;">Avg Latency</div>
            <div style="font-size:1.18rem;font-weight:800;margin-top:3px;">${srv.performance ? srv.performance.avg_ms : 0} ms</div>
          </div>
        </div>
      </div>` : "";
    mount.innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card"><div class="kpi-val">${s.notices}</div><div class="kpi-lbl">Published Notices</div></div>
        <div class="kpi-card amber"><div class="kpi-val">${s.pages}</div><div class="kpi-lbl">Custom Content Pages</div></div>
        <div class="kpi-card teal"><div class="kpi-val">${s.gallery}</div><div class="kpi-lbl">Gallery Photos</div></div>
        <div class="kpi-card red"><div class="kpi-val">${s.inquiries_new}</div><div class="kpi-lbl">New Inquiries (${s.inquiries_total} total)</div></div>
      </div>
      ${healthStrip}
      <div class="panel">
        <div class="panel-head"><h3>Campus Router Live Address</h3><span class="status-chip">Online • Same Wi-Fi</span></div>
        <p style="margin-top:0;color:#475569;">Share this link with any phone, tablet, or computer connected to the <strong>same school router</strong>:</p>
        <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#f8fafc;border:1.5px solid #cbd5e1;padding:14px 18px;border-radius:14px;">
          <code style="font-size:1.12rem;font-weight:800;color:#0b223d;">${esc(lanUrl)}</code>
          <a class="btn btn-primary btn-sm" href="/" target="_blank">Open Website &rarr;</a>
        </div>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Quick Create</h3></div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-accent" onclick="window.__goTab('notices')">+ Scrolling Notice</button>
          <button class="btn btn-primary" onclick="window.__goTab('pages')">+ New Page (Live Preview)</button>
          <button class="btn btn-light" onclick="window.__goTab('gallery')">+ Upload Photo</button>
          <button class="btn btn-light" onclick="window.__goTab('events')">+ School Event</button>
          <button class="btn btn-light" onclick="window.__goTab('faculty')">+ Teacher Profile</button>
          <button class="btn btn-accent" onclick="window.__goTab('homepage')">🎨 Homepage &amp; Font Sizes</button>
          <button class="btn btn-primary" onclick="window.__goTab('labs')">🧪 Labs, Clubs &amp; Sims</button>
          <button class="btn btn-light" onclick="window.__goTab('downloads')">+ Downloads &amp; Forms</button>
          <button class="btn btn-light" onclick="window.__goTab('faqs')">+ School FAQs</button>
          <button class="btn btn-light" onclick="window.__goTab('settings')">School Details</button>
          <a class="btn btn-light" href="/api/admin/export-backup" download="school_backup.json">Export JSON Backup</a>
          <button class="btn btn-light" type="button" onclick="document.getElementById('import-backup-input').click()">Restore JSON Backup</button>
          <input type="file" id="import-backup-input" accept=".json,application/json" style="display:none;" onchange="window.__importBackup(this)" />
        </div>
      </div>
    `;
  }


  // ---------- 1B. SERVER STATUS, USAGE, ACCESS & PERFORMANCE MONITOR (V23) ----------
  async function renderServerMonitor(mount) {
    let autoRefresh = true;

    const drawSparkline = (canvas, values) => {
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(260, Math.floor(rect.width || 520));
      const h = 150;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.height = `${h}px`;
      const ctx = canvas.getContext("2d");
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      const pts = (values && values.length) ? values : [0];
      const maxV = Math.max(5, ...pts) * 1.15;
      const padL = 38, padR = 14, padT = 16, padB = 24;
      const plotW = w - padL - padR;
      const plotH = h - padT - padB;

      // Grid lines
      ctx.strokeStyle = "rgba(148,163,184,0.22)";
      ctx.lineWidth = 1;
      ctx.fillStyle = "#64748b";
      ctx.font = "600 10px system-ui, sans-serif";
      for (let i = 0; i <= 3; i++) {
        const y = padT + (plotH * i) / 3;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(w - padR, y);
        ctx.stroke();
        const label = `${(maxV * (1 - i / 3)).toFixed(1)}ms`;
        ctx.fillText(label, 2, y + 3);
      }

      if (pts.length === 1) {
        const y = padT + plotH * (1 - pts[0] / maxV);
        ctx.fillStyle = "#0ea5e9";
        ctx.beginPath();
        ctx.arc(padL + plotW / 2, y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      const stepX = plotW / Math.max(1, pts.length - 1);
      const coords = pts.map((v, idx) => ({
        x: padL + idx * stepX,
        y: padT + plotH * (1 - Math.min(v, maxV) / maxV),
      }));

      // Area fill
      const grad = ctx.createLinearGradient(0, padT, 0, padT + plotH);
      grad.addColorStop(0, "rgba(14,165,233,0.34)");
      grad.addColorStop(1, "rgba(14,165,233,0.02)");
      ctx.beginPath();
      ctx.moveTo(coords[0].x, padT + plotH);
      coords.forEach((c) => ctx.lineTo(c.x, c.y));
      ctx.lineTo(coords[coords.length - 1].x, padT + plotH);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      // Line stroke
      ctx.beginPath();
      coords.forEach((c, i) => (i === 0 ? ctx.moveTo(c.x, c.y) : ctx.lineTo(c.x, c.y)));
      ctx.strokeStyle = "#0284c7";
      ctx.lineWidth = 2.4;
      ctx.lineJoin = "round";
      ctx.stroke();

      // Latest point glow
      const last = coords[coords.length - 1];
      ctx.fillStyle = "#0b223d";
      ctx.beginPath();
      ctx.arc(last.x, last.y, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.stroke();
    };

    const barColor = (pct) => {
      if (pct >= 85) return "linear-gradient(90deg,#ef4444,#b91c1c)";
      if (pct >= 65) return "linear-gradient(90deg,#f59e0b,#d97706)";
      return "linear-gradient(90deg,#10b981,#0284c7)";
    };

    const statusBadge = (code) => {
      const n = Number(code || 0);
      if (n >= 500) return `<span style="background:#fee2e2;color:#b91c1c;padding:2px 8px;border-radius:999px;font-weight:800;font-size:.76rem;">${n}</span>`;
      if (n >= 400) return `<span style="background:#fef3c7;color:#b45309;padding:2px 8px;border-radius:999px;font-weight:800;font-size:.76rem;">${n}</span>`;
      if (n >= 300) return `<span style="background:#e0f2fe;color:#0369a1;padding:2px 8px;border-radius:999px;font-weight:800;font-size:.76rem;">${n}</span>`;
      return `<span style="background:#dcfce7;color:#15803d;padding:2px 8px;border-radius:999px;font-weight:800;font-size:.76rem;">${n}</span>`;
    };

    const render = async () => {
      if (currentTab !== "server_monitor") return;
      const d = await api("/api/admin/server-status");
      const sys = d.system || {};
      const tr = d.traffic || {};
      const pf = d.performance || {};
      const sc = tr.status_counts || {};
      const ramPct = sys.ram_pct != null ? sys.ram_pct : 0;
      const diskPct = sys.disk_pct != null ? sys.disk_pct : 0;
      const topPages = tr.top_pages || [];
      const maxHits = Math.max(1, ...topPages.map((p) => p.hits || 0));
      const logs = d.recent_logs || [];

      mount.innerHTML = `
        <div class="panel adm-dark-hero-panel">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap;">
            <div>
              <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
                <span style="display:inline-flex;align-items:center;gap:7px;background:rgba(16,185,129,.22);border:1px solid rgba(52,211,153,.5);color:#6ee7b7;padding:4px 12px;border-radius:999px;font-size:.78rem;font-weight:800;letter-spacing:.06em;">
                  <span style="width:8px;height:8px;border-radius:50%;background:#34d399;box-shadow:0 0 8px #34d399;"></span>
                  SERVER ONLINE
                </span>
                <span style="font-size:.86rem;color:#cbd5e1;font-weight:600;">Uptime: <strong style="color:#fff;">${esc(fmtUptime(d.uptime_seconds))}</strong></span>
                <span style="font-size:.86rem;color:#cbd5e1;font-weight:600;">LAN: <code style="background:rgba(255,255,255,.12);padding:2px 8px;border-radius:6px;color:#fde68a;">http://${esc(d.lan_ip)}:${esc(d.port)}</code></span>
              </div>
              <div style="margin-top:10px;font-size:.84rem;color:#cbd5e1;display:flex;gap:14px;flex-wrap:wrap;">
                <span>Engine: <strong style="color:#fff;">${esc(pf.db_engine || "SQLite3")}</strong></span>
                <span>OS: <strong style="color:#fff;">${esc(sys.os || "")} (${esc(sys.machine || "")})</strong></span>
                <span>Python: <strong style="color:#fff;">${esc(sys.python || "")}</strong></span>
                <span>CPU Cores: <strong style="color:#fff;">${esc(sys.cpu_cores || 1)}</strong></span>
                <span>Threads: <strong style="color:#fff;">${esc(sys.active_threads || 1)}</strong></span>
                ${sys.cpu_temp_c != null ? `<span>CPU Temp: <strong style="color:#fde68a;">${sys.cpu_temp_c}&deg;C</strong></span>` : ""}
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
              <label style="display:inline-flex;align-items:center;gap:7px;font-size:.83rem;color:#e2e8f0;cursor:pointer;background:rgba(255,255,255,.09);padding:7px 12px;border-radius:10px;">
                <input type="checkbox" id="srv-auto-refresh" ${autoRefresh ? "checked" : ""} />
                Auto-refresh (5s)
              </label>
              <button type="button" class="btn btn-accent btn-sm" id="srv-refresh-btn">Refresh Now</button>
            </div>
          </div>
        </div>

        <div class="kpi-grid">
          <div class="kpi-card">
            <div class="kpi-val">${tr.total_requests || 0}</div>
            <div class="kpi-lbl">Total Requests (${tr.requests_per_min || 0} req/min)</div>
          </div>
          <div class="kpi-card teal">
            <div class="kpi-val">${tr.unique_visitors || 0}</div>
            <div class="kpi-lbl">Unique Visitor IPs</div>
          </div>
          <div class="kpi-card amber">
            <div class="kpi-val">${tr.active_admin_sessions || 0}</div>
            <div class="kpi-lbl">Active Admin Sessions</div>
          </div>
          <div class="kpi-card red">
            <div class="kpi-val">${pf.avg_ms || 0} ms</div>
            <div class="kpi-lbl">Avg Latency (Min ${pf.min_ms || 0} / Max ${pf.max_ms || 0} ms)</div>
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <h3>System Resource &amp; Storage Usage</h3>
            <span class="status-chip">${esc(pf.db_engine || "SQLite3")} &bull; ${pf.gzip_enabled ? "Gzip Active" : "Uncompressed"}</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px;">
            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:15px;">
              <div style="display:flex;justify-content:space-between;font-weight:700;font-size:.88rem;color:#0b223d;">
                <span>Memory (RAM)</span>
                <span>${sys.ram_pct != null ? `${sys.ram_pct}%` : "N/A"}</span>
              </div>
              <div style="height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin:9px 0;">
                <div style="height:100%;width:${Math.min(100, ramPct)}%;background:${barColor(ramPct)};border-radius:999px;transition:width .5s ease;"></div>
              </div>
              <div style="font-size:.8rem;color:#64748b;">${sys.ram_used_mb != null ? `${sys.ram_used_mb} MB used of ${sys.ram_total_mb} MB` : "OS memory telemetry unavailable"}</div>
            </div>

            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:15px;">
              <div style="display:flex;justify-content:space-between;font-weight:700;font-size:.88rem;color:#0b223d;">
                <span>Disk Storage</span>
                <span>${sys.disk_pct != null ? `${sys.disk_pct}%` : "N/A"}</span>
              </div>
              <div style="height:10px;background:#e2e8f0;border-radius:999px;overflow:hidden;margin:9px 0;">
                <div style="height:100%;width:${Math.min(100, diskPct)}%;background:${barColor(diskPct)};border-radius:999px;transition:width .5s ease;"></div>
              </div>
              <div style="font-size:.8rem;color:#64748b;">${sys.disk_used_gb != null ? `${sys.disk_used_gb} GB used of ${sys.disk_total_gb} GB (${sys.disk_free_gb} GB free)` : "Disk telemetry unavailable"}</div>
            </div>

            <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:15px;">
              <div style="display:flex;justify-content:space-between;font-weight:700;font-size:.88rem;color:#0b223d;">
                <span>Database &amp; Media</span>
                <span>${sys.db_size_kb || 0} KB DB</span>
              </div>
              <div style="margin-top:10px;display:flex;flex-direction:column;gap:5px;font-size:.82rem;color:#475569;">
                <div>Uploaded Files: <strong style="color:#0b223d;">${sys.uploads_count || 0} files (${sys.uploads_size_mb || 0} MB)</strong></div>
                <div>CPU 1m Load Avg: <strong style="color:#0b223d;">${sys.load_1m != null ? sys.load_1m : "N/A (Windows)"}</strong></div>
              </div>
            </div>
          </div>
        </div>

        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:18px;margin-bottom:18px;">
          <div class="panel" style="margin-bottom:0;">
            <div class="panel-head">
              <h3>Response Performance (Last ${pf.recent_latencies ? pf.recent_latencies.length : 0} Requests)</h3>
            </div>
            <canvas id="srv-latency-canvas" style="width:100%;display:block;"></canvas>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
              <span style="background:#dcfce7;color:#15803d;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;">2xx OK: ${sc["2xx"] || 0}</span>
              <span style="background:#e0f2fe;color:#0369a1;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;">3xx Redirect: ${sc["3xx"] || 0}</span>
              <span style="background:#fef3c7;color:#b45309;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;">4xx Client: ${sc["4xx"] || 0}</span>
              <span style="background:#fee2e2;color:#b91c1c;padding:4px 10px;border-radius:999px;font-size:.78rem;font-weight:700;">5xx Error: ${sc["5xx"] || 0}</span>
            </div>
          </div>

          <div class="panel" style="margin-bottom:0;">
            <div class="panel-head">
              <h3>Top Accessed Pages</h3>
              <span style="font-size:.78rem;color:#64748b;font-weight:600;">Since server start</span>
            </div>
            ${topPages.length ? `
              <div style="display:flex;flex-direction:column;gap:10px;">
                ${topPages.map((p) => {
                  const pct = Math.round(((p.hits || 0) / maxHits) * 100);
                  return `
                    <div>
                      <div style="display:flex;justify-content:space-between;font-size:.84rem;font-weight:700;color:#0b223d;margin-bottom:4px;">
                        <span>${esc(p.path)}</span>
                        <span>${p.hits} hits</span>
                      </div>
                      <div style="height:8px;background:#e2e8f0;border-radius:999px;overflow:hidden;">
                        <div style="height:100%;width:${pct}%;background:linear-gradient(90deg,#0b223d,#0284c7);border-radius:999px;"></div>
                      </div>
                    </div>`;
                }).join("")}
              </div>` : `<div style="color:#64748b;font-size:.88rem;padding:24px 0;text-align:center;">Browse public pages to see live page-hit distribution here.</div>`}
          </div>
        </div>

        <div class="panel">
          <div class="panel-head">
            <h3>Live Access Log (Latest ${logs.length} Requests)</h3>
            <span style="font-size:.78rem;color:#64748b;">Auto-captured live per request</span>
          </div>
          <div style="overflow-x:auto;">
            <table class="data-table">
              <thead>
                <tr>
                  <th>Time</th>
                  <th>Client IP</th>
                  <th>Method</th>
                  <th>Path</th>
                  <th>Status</th>
                  <th>Latency</th>
                </tr>
              </thead>
              <tbody>
                ${logs.length ? logs.map((l) => `
                  <tr>
                    <td style="white-space:nowrap;font-family:monospace;font-size:.82rem;">${esc(l.time)}</td>
                    <td style="white-space:nowrap;font-family:monospace;font-size:.82rem;">${esc(l.ip)}</td>
                    <td><strong>${esc(l.method)}</strong></td>
                    <td style="font-family:monospace;font-size:.82rem;max-width:340px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;" title="${esc(l.path)}">${esc(l.path)}</td>
                    <td>${statusBadge(l.status)}</td>
                    <td style="white-space:nowrap;font-weight:700;color:#0b223d;">${l.ms} ms</td>
                  </tr>`).join("") : `<tr><td colspan="6" style="text-align:center;color:#64748b;">No requests logged yet.</td></tr>`}
              </tbody>
            </table>
          </div>
        </div>
      `;

      drawSparkline(document.getElementById("srv-latency-canvas"), pf.recent_latencies || []);

      const refBtn = document.getElementById("srv-refresh-btn");
      if (refBtn) refBtn.onclick = () => render().catch(() => {});
      const autoCb = document.getElementById("srv-auto-refresh");
      if (autoCb) {
        autoCb.onchange = () => {
          autoRefresh = autoCb.checked;
          if (serverMonitorTimer) { clearInterval(serverMonitorTimer); serverMonitorTimer = null; }
          if (autoRefresh) serverMonitorTimer = setInterval(() => render().catch(() => {}), 5000);
        };
      }
    };

    await render();
    if (autoRefresh) {
      serverMonitorTimer = setInterval(() => render().catch(() => {}), 5000);
    }
  }

  // ---------- 2. NOTICES ----------
  async function renderNotices(mount) {
    const list = await api("/api/admin/notices");
    cache.notices = list;
    const today = new Date().toISOString().slice(0, 10);
    mount.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3 id="notice-form-title">Add Notice / Scrolling Ticker Alert</h3></div>
        <form id="notice-form">
          <input type="hidden" name="id" />
          <div class="form-grid">
            <div class="form-group full"><label>Notice Title *</label><input class="input" name="title" required placeholder="e.g., Unit Test Schedule Released" /></div>
            <div class="form-group"><label>Category</label><input class="input" name="category" value="General" /></div>
            <div class="form-group"><label>Priority</label>
              <select name="priority">
                <option value="normal">Normal</option>
                <option value="important">Important (Amber)</option>
                <option value="urgent">Urgent (Red Alert)</option>
              </select>
            </div>
            <div class="form-group"><label>Date</label><input class="input" type="date" name="date_str" value="${today}" required /></div>
            <div class="form-group"><label>Attachment (PDF / Image)</label>
              <div style="display:flex;gap:8px;">
                <input class="input" name="attachment_url" id="notice-attach-url" placeholder="Upload or paste /uploads/..." />
                <input type="file" id="notice-file-input" style="display:none;" accept=".pdf,.jpg,.jpeg,.png,.webp,.doc,.docx" />
                <button type="button" class="btn btn-light btn-sm" id="notice-upload-btn">Upload</button>
              </div>
            </div>
            <div class="form-group full"><label>Notice Details *</label><textarea name="content" rows="3" required></textarea></div>
            <div class="form-group full checkbox-row">
              <label><input type="checkbox" name="show_in_ticker" checked /> Show in Top Scrolling Notification Bar</label>
              <label><input type="checkbox" name="is_pinned" /> Pin to Top</label>
            </div>
          </div>
          <div style="display:flex;gap:10px;">
            <button type="submit" class="btn btn-accent">Save Notice</button>
            <button type="button" class="btn btn-light" id="notice-reset-btn">Clear</button>
          </div>
        </form>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>All Notices (${list.length})</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Category</th><th>Ticker</th><th>Date</th><th>Actions</th></tr></thead>
            <tbody>
              ${list
                .map(
                  (n) => `<tr>
                    <td><strong>${esc(n.title)}</strong> ${n.is_pinned ? '<span class="pill pill-red">PIN</span>' : ''}</td>
                    <td><span class="pill ${n.priority === "urgent" ? "pill-red" : n.priority === "important" ? "pill-amber" : ""}">${esc(n.category)}</span></td>
                    <td>${n.show_in_ticker ? '<span class="pill pill-green">Scrolling</span>' : '<span class="pill">Hidden</span>'}</td>
                    <td>${esc(n.date_str)}</td>
                    <td class="actions">
                      <button class="btn btn-light btn-sm" onclick="window.__editNotice(${n.id})">Edit</button>
                      <button class="btn btn-danger btn-sm" onclick="window.__del('notices',${n.id})">Delete</button>
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const form = document.getElementById("notice-form");
    document.getElementById("notice-upload-btn").onclick = () => document.getElementById("notice-file-input").click();
    document.getElementById("notice-file-input").onchange = async function () {
      try {
        document.getElementById("notice-attach-url").value = await uploadFile(this);
        toast("File uploaded!");
      } catch (e) { toast(e.message, "error"); }
    };
    document.getElementById("notice-reset-btn").onclick = () => {
      form.reset();
      form.id.value = "";
      document.getElementById("notice-form-title").textContent = "Add Notice / Scrolling Ticker Alert";
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const id = form.id.value;
      const payload = {
        title: form.title.value.trim(),
        category: form.category.value.trim(),
        priority: form.priority.value,
        date_str: form.date_str.value,
        attachment_url: form.attachment_url.value.trim(),
        content: form.content.value.trim(),
        show_in_ticker: form.show_in_ticker.checked,
        is_pinned: form.is_pinned.checked,
      };
      try {
        await api(id ? `/api/admin/notices/${id}` : "/api/admin/notices", { method: id ? "PUT" : "POST", body: JSON.stringify(payload) });
        toast(id ? "Notice updated!" : "Notice published!");
        renderNotices(mount);
      } catch (err) { toast(err.message, "error"); }
    };
    window.__editNotice = (id) => {
      const n = cache.notices.find((x) => x.id === id);
      if (!n) return;
      form.id.value = n.id;
      form.title.value = n.title;
      form.category.value = n.category;
      form.priority.value = n.priority;
      form.date_str.value = n.date_str;
      form.attachment_url.value = n.attachment_url || "";
      form.content.value = n.content;
      form.show_in_ticker.checked = !!n.show_in_ticker;
      form.is_pinned.checked = !!n.is_pinned;
      document.getElementById("notice-form-title").textContent = `Editing Notice #${n.id}`;
      form.scrollIntoView({ behavior: "smooth" });
    };
  }

  // ---------- 3. CUSTOM PAGES + LIVE SPLIT-SCREEN PREVIEW ----------
  async function renderPages(mount) {
    const list = await api("/api/admin/pages");
    cache.pages = list;
    mount.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3 id="page-form-title">Create New Page</h3>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-light btn-sm" id="pv-desktop">💻 Desktop</button>
            <button type="button" class="btn btn-light btn-sm" id="pv-mobile">📱 Mobile</button>
          </div>
        </div>
        <div class="editor-split">
          <form id="page-form">
            <input type="hidden" name="id" />
            <div class="form-grid">
              <div class="form-group"><label>Page Title *</label><input class="input" id="pg-title-in" name="title" required placeholder="e.g., Mid-Day Meal / Scholarships" /></div>
              <div class="form-group"><label>URL Slug (auto if blank)</label><input class="input" name="slug" placeholder="e.g., mid-day-meal" /></div>
              <div class="form-group full"><label>Subtitle</label><input class="input" id="pg-sub-in" name="subtitle" placeholder="Short description under the page banner" /></div>
              <div class="form-group full">
                <label>Page Content</label>
                <div class="rte-toolbar">
                  <button type="button" data-cmd="bold"><b>B</b></button>
                  <button type="button" data-cmd="italic"><i>I</i></button>
                  <button type="button" data-cmd="underline"><u>U</u></button>
                  <button type="button" data-cmd="formatBlock" data-val="H2">H2</button>
                  <button type="button" data-cmd="formatBlock" data-val="H3">H3</button>
                  <button type="button" data-cmd="formatBlock" data-val="P">P</button>
                  <button type="button" data-cmd="insertUnorderedList">&bull; List</button>
                  <button type="button" data-cmd="insertOrderedList">1. List</button>
                  <button type="button" id="rte-link-btn">🔗 Link</button>
                  <button type="button" id="rte-img-btn">🖼️ Image</button>
                  <button type="button" data-cmd="insertHorizontalRule">—</button>
                  <input type="file" id="rte-img-input" style="display:none;" accept="image/*" />
                </div>
                <div class="rte-editor" id="rte-editor" contenteditable="true"><h2>Section Heading</h2><p>Start typing to see your live preview update automatically on the right.</p></div>
              </div>
              <div class="form-group"><label>Menu Order</label><input class="input" type="number" name="nav_order" value="5" /></div>
              <div class="form-group checkbox-row">
                <label>Where to Add Page:
                <select class="input" name="nav_placement" style="margin-top:4px;">
                  <option value="dropdown">Campus Dropdown Menu</option>
                  <option value="navbar">Top Main Navbar</option>
                  <option value="footer">Footer Links Only</option>
                  <option value="hidden">Direct Link Only (Hidden from Menu)</option>
                </select>
              </label>
              <label><input type="checkbox" name="show_in_nav" checked /> Show in Menu</label>
                <label><input type="checkbox" name="is_published" checked /> Published</label>
              </div>
            </div>
            <div style="display:flex;gap:10px;">
              <button type="submit" class="btn btn-accent">Save Page</button>
              <button type="button" class="btn btn-light" id="page-reset-btn">Clear</button>
            </div>
          </form>

          <!-- LIVE WEBSITE PREVIEW -->
          <div>
            <div style="font-size:.76rem;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#64748b;margin-bottom:8px;">● Live Website Preview</div>
            <div class="preview-shell" id="preview-shell">
              <div class="preview-chrome">
                <div class="preview-dots"><span></span><span></span><span></span></div>
                <span id="pv-url">/page.html?slug=new-page</span>
                <span>Live</span>
              </div>
              <div class="preview-banner">
                <h4 id="pv-title">Your Page Title</h4>
                <p id="pv-sub">Your page subtitle appears here</p>
              </div>
              <div class="preview-body" id="pv-body"></div>
            </div>
          </div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><h3>Custom Pages (${list.length})</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>URL</th><th>Menu</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${list
                .map(
                  (p) => `<tr>
                    <td><strong>${esc(p.title)}</strong></td>
                    <td><a href="/page.html?slug=${encodeURIComponent(p.slug)}" target="_blank">/page.html?slug=${esc(p.slug)}</a></td>
                    <td>${p.show_in_nav ? '<span class="pill pill-green">Shown</span>' : '<span class="pill">Hidden</span>'}</td>
                    <td>${p.is_published ? '<span class="pill pill-green">Published</span>' : '<span class="pill pill-amber">Draft</span>'}</td>
                    <td class="actions">
                      <button class="btn btn-light btn-sm" onclick="window.__editPage(${p.id})">Edit</button>
                      <button class="btn btn-danger btn-sm" onclick="window.__del('pages',${p.id})">Delete</button>
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const rte = document.getElementById("rte-editor");
    const form = document.getElementById("page-form");
    const titleIn = document.getElementById("pg-title-in");
    const subIn = document.getElementById("pg-sub-in");
    const shell = document.getElementById("preview-shell");

    function updatePreview() {
      const t = titleIn.value.trim() || "Your Page Title";
      document.getElementById("pv-title").textContent = t;
      document.getElementById("pv-sub").textContent = subIn.value.trim() || "Your page subtitle appears here";
      const slug = form.slug.value.trim() || t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "new-page";
      document.getElementById("pv-url").textContent = `/page.html?slug=${slug}`;
      document.getElementById("pv-body").innerHTML = rte.innerHTML;
    }

    titleIn.addEventListener("input", updatePreview);
    subIn.addEventListener("input", updatePreview);
    form.slug.addEventListener("input", updatePreview);
    rte.addEventListener("input", updatePreview);
    document.getElementById("pv-desktop").onclick = () => shell.classList.remove("mobile-mode");
    document.getElementById("pv-mobile").onclick = () => shell.classList.add("mobile-mode");
    updatePreview();

    mount.querySelectorAll(".rte-toolbar button[data-cmd]").forEach((btn) => {
      btn.onclick = () => {
        rte.focus();
        document.execCommand(btn.dataset.cmd, false, btn.dataset.val || null);
        updatePreview();
      };
    });
    document.getElementById("rte-link-btn").onclick = () => {
      const url = prompt("Enter link URL (https://... or /notices.html):");
      if (url) { rte.focus(); document.execCommand("createLink", false, url); updatePreview(); }
    };
    document.getElementById("rte-img-btn").onclick = () => document.getElementById("rte-img-input").click();
    document.getElementById("rte-img-input").onchange = async function () {
      try {
        const url = await uploadFile(this);
        rte.focus();
        document.execCommand("insertImage", false, url);
        updatePreview();
        toast("Image inserted!");
      } catch (e) { toast(e.message, "error"); }
    };

    document.getElementById("page-reset-btn").onclick = () => {
      form.reset();
      form.id.value = "";
      rte.innerHTML = "<h2>Section Heading</h2><p>Start typing to see your live preview update automatically on the right.</p>";
      document.getElementById("page-form-title").textContent = "Create New Page";
      updatePreview();
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const id = form.id.value;
      const payload = {
        title: form.title.value.trim(),
        slug: form.slug.value.trim(),
        subtitle: form.subtitle.value.trim(),
        content_html: rte.innerHTML,
        nav_order: parseInt(form.nav_order.value || "5", 10),
        show_in_nav: form.show_in_nav.checked,
        nav_placement: form.nav_placement ? form.nav_placement.value : "dropdown",
        is_published: form.is_published.checked,
      };
      try {
        await api(id ? `/api/admin/pages/${id}` : "/api/admin/pages", { method: id ? "PUT" : "POST", body: JSON.stringify(payload) });
        toast(id ? "Page updated!" : "New page published!");
        renderPages(mount);
      } catch (err) { toast(err.message, "error"); }
    };
    window.__editPage = (id) => {
      const p = cache.pages.find((x) => x.id === id);
      if (!p) return;
      form.id.value = p.id;
      form.title.value = p.title;
      form.slug.value = p.slug;
      form.subtitle.value = p.subtitle || "";
      form.nav_order.value = p.nav_order;
      form.show_in_nav.checked = !!p.show_in_nav;
      if (form.nav_placement) form.nav_placement.value = p.nav_placement || "dropdown";
      form.is_published.checked = !!p.is_published;
      rte.innerHTML = p.content_html || "";
      document.getElementById("page-form-title").textContent = `Editing Page: ${p.title}`;
      updatePreview();
      form.scrollIntoView({ behavior: "smooth" });
    };
  }

  // ---------- 4. EVENTS ----------
  async function renderEvents(mount) {
    const list = await api("/api/admin/events");
    cache.events = list;
    const today = new Date().toISOString().slice(0, 10);
    mount.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3 id="event-form-title">Add School Event / Activity</h3></div>
        <form id="event-form">
          <input type="hidden" name="id" />
          <div class="form-grid">
            <div class="form-group"><label>Event Title *</label><input class="input" name="title" required /></div>
            <div class="form-group"><label>Category</label><input class="input" name="category" value="Academic" /></div>
            <div class="form-group"><label>Event Date *</label><input class="input" type="date" name="event_date" value="${today}" required /></div>
            <div class="form-group"><label>Time</label><input class="input" name="event_time" placeholder="e.g., 10:00 AM" /></div>
            <div class="form-group"><label>Venue</label><input class="input" name="venue" placeholder="e.g., Assembly Hall" /></div>
            <div class="form-group"><label>Cover Image</label>
              <div style="display:flex;gap:8px;">
                <input class="input" name="image_url" id="ev-img-url" placeholder="/uploads/..." />
                <input type="file" id="ev-file-input" style="display:none;" accept="image/*" />
                <button type="button" class="btn btn-light btn-sm" id="ev-upload-btn">Upload</button>
              </div>
            </div>
            <div class="form-group full"><label>Description</label><textarea name="description" rows="3"></textarea></div>
            <div class="form-group full checkbox-row"><label><input type="checkbox" name="is_featured" /> Feature on Home Page</label></div>
          </div>
          <div style="display:flex;gap:10px;">
            <button type="submit" class="btn btn-accent">Save Event</button>
            <button type="button" class="btn btn-light" id="ev-reset-btn">Clear</button>
          </div>
        </form>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Events (${list.length})</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Date</th><th>Venue</th><th>Category</th><th>Actions</th></tr></thead>
            <tbody>
              ${list
                .map(
                  (ev) => `<tr>
                    <td><strong>${esc(ev.title)}</strong> ${ev.is_featured ? '<span class="pill pill-amber">Featured</span>' : ''}</td>
                    <td>${esc(ev.event_date)} ${esc(ev.event_time)}</td>
                    <td>${esc(ev.venue)}</td>
                    <td><span class="pill">${esc(ev.category)}</span></td>
                    <td class="actions">
                      <button class="btn btn-light btn-sm" onclick="window.__editEvent(${ev.id})">Edit</button>
                      <button class="btn btn-danger btn-sm" onclick="window.__del('events',${ev.id})">Delete</button>
                    </td>
                  </tr>`
                )
                .join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
    const form = document.getElementById("event-form");
    document.getElementById("ev-upload-btn").onclick = () => document.getElementById("ev-file-input").click();
    document.getElementById("ev-file-input").onchange = async function () {
      try { document.getElementById("ev-img-url").value = await uploadFile(this); toast("Image uploaded!"); }
      catch (e) { toast(e.message, "error"); }
    };
    document.getElementById("ev-reset-btn").onclick = () => { form.reset(); form.id.value = ""; document.getElementById("event-form-title").textContent = "Add School Event / Activity"; };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const id = form.id.value;
      const payload = {
        title: form.title.value.trim(), category: form.category.value.trim(),
        event_date: form.event_date.value, event_time: form.event_time.value.trim(),
        venue: form.venue.value.trim(), image_url: form.image_url.value.trim(),
        description: form.description.value.trim(), is_featured: form.is_featured.checked,
      };
      try {
        await api(id ? `/api/admin/events/${id}` : "/api/admin/events", { method: id ? "PUT" : "POST", body: JSON.stringify(payload) });
        toast("Event saved!");
        renderEvents(mount);
      } catch (err) { toast(err.message, "error"); }
    };
    window.__editEvent = (id) => {
      const ev = cache.events.find((x) => x.id === id);
      if (!ev) return;
      form.id.value = ev.id; form.title.value = ev.title; form.category.value = ev.category;
      form.event_date.value = ev.event_date; form.event_time.value = ev.event_time || "";
      form.venue.value = ev.venue || ""; form.image_url.value = ev.image_url || "";
      form.description.value = ev.description || ""; form.is_featured.checked = !!ev.is_featured;
      document.getElementById("event-form-title").textContent = `Editing Event #${ev.id}`;
      form.scrollIntoView({ behavior: "smooth" });
    };
  }

  // ---------- 5. FACULTY ----------
  async function renderFaculty(mount) {
    const list = await api("/api/admin/faculty");
    cache.faculty = list;
    mount.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3 id="fac-form-title">Add Teacher / Staff Member</h3></div>
        <form id="fac-form">
          <input type="hidden" name="id" />
          <div class="form-grid">
            <div class="form-group"><label>Full Name *</label><input class="input" name="name" required /></div>
            <div class="form-group"><label>Designation *</label><input class="input" name="designation" required /></div>
            <div class="form-group"><label>Department</label><input class="input" name="department" value="General" /></div>
            <div class="form-group"><label>Qualification</label><input class="input" name="qualification" /></div>
            <div class="form-group"><label>Experience</label><input class="input" name="experience" /></div>
            <div class="form-group"><label>Display Order</label><input class="input" type="number" name="display_order" value="10" /></div>
            <div class="form-group full"><label>Photo (optional)</label>
              <div style="display:flex;gap:8px;">
                <input class="input" name="photo_url" id="fac-photo-url" placeholder="/uploads/..." />
                <input type="file" id="fac-file-input" style="display:none;" accept="image/*" />
                <button type="button" class="btn btn-light btn-sm" id="fac-upload-btn">Upload</button>
              </div>
            </div>
            <div class="form-group full"><label>Short Bio</label><textarea name="bio" rows="2"></textarea></div>
          </div>
          <div style="display:flex;gap:10px;">
            <button type="submit" class="btn btn-accent">Save Profile</button>
            <button type="button" class="btn btn-light" id="fac-reset-btn">Clear</button>
          </div>
        </form>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Faculty &amp; Staff (${list.length})</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Name</th><th>Designation</th><th>Department</th><th>Order</th><th>Actions</th></tr></thead>
            <tbody>
              ${list.map((f) => `<tr>
                <td><strong>${esc(f.name)}</strong></td><td>${esc(f.designation)}</td>
                <td><span class="pill">${esc(f.department)}</span></td><td>${f.display_order}</td>
                <td class="actions">
                  <button class="btn btn-light btn-sm" onclick="window.__editFac(${f.id})">Edit</button>
                  <button class="btn btn-danger btn-sm" onclick="window.__del('faculty',${f.id})">Delete</button>
                </td></tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;
    const form = document.getElementById("fac-form");
    document.getElementById("fac-upload-btn").onclick = () => document.getElementById("fac-file-input").click();
    document.getElementById("fac-file-input").onchange = async function () {
      try { document.getElementById("fac-photo-url").value = await uploadFile(this); toast("Photo uploaded!"); }
      catch (e) { toast(e.message, "error"); }
    };
    document.getElementById("fac-reset-btn").onclick = () => { form.reset(); form.id.value = ""; document.getElementById("fac-form-title").textContent = "Add Teacher / Staff Member"; };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const id = form.id.value;
      const payload = {
        name: form.name.value.trim(), designation: form.designation.value.trim(),
        department: form.department.value.trim(), qualification: form.qualification.value.trim(),
        experience: form.experience.value.trim(), display_order: parseInt(form.display_order.value || "10", 10),
        photo_url: form.photo_url.value.trim(), bio: form.bio.value.trim(),
      };
      try {
        await api(id ? `/api/admin/faculty/${id}` : "/api/admin/faculty", { method: id ? "PUT" : "POST", body: JSON.stringify(payload) });
        toast("Faculty profile saved!");
        renderFaculty(mount);
      } catch (err) { toast(err.message, "error"); }
    };
    window.__editFac = (id) => {
      const f = cache.faculty.find((x) => x.id === id);
      if (!f) return;
      form.id.value = f.id; form.name.value = f.name; form.designation.value = f.designation;
      form.department.value = f.department; form.qualification.value = f.qualification || "";
      form.experience.value = f.experience || ""; form.display_order.value = f.display_order;
      form.photo_url.value = f.photo_url || ""; form.bio.value = f.bio || "";
      document.getElementById("fac-form-title").textContent = `Editing: ${f.name}`;
      form.scrollIntoView({ behavior: "smooth" });
    };
  }

  // ---------- 6. GALLERY ----------
  async function renderGallery(mount) {
    const list = await api("/api/admin/gallery");
    mount.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3>Upload Photo to School Gallery</h3></div>
        <form id="gallery-form">
          <div class="form-grid">
            <div class="form-group"><label>Photo Title *</label><input class="input" name="title" required placeholder="e.g., ATL Robotics Workshop" /></div>
            <div class="form-group"><label>Category</label>
              <select name="category">
                <option>Campus</option><option>ATL Lab</option><option>Events</option>
                <option>Sports</option><option>Cultural</option><option>Classrooms</option>
              </select>
            </div>
            <div class="form-group"><label>Select Photo File *</label><input class="input" type="file" id="gal-file" accept="image/*" required /></div>
            <div class="form-group"><label>Caption (optional)</label><input class="input" name="caption" /></div>
          </div>
          <button type="submit" class="btn btn-accent">Upload &amp; Publish Photo</button>
        </form>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Uploaded Photos (${list.length})</h3></div>
        <div class="gallery-admin-grid">
          ${list.map((g) => `<div class="gallery-admin-card">
            <img src="${esc(g.image_url)}" alt="${esc(g.title)}" />
            <div class="meta"><strong>${esc(g.title)}</strong><div style="color:#64748b;margin:2px 0 8px;">${esc(g.category)}</div>
            <button class="btn btn-danger btn-sm" onclick="window.__del('gallery',${g.id})">Delete</button></div></div>`).join("") || '<p style="color:#64748b;">No photos uploaded yet.</p>'}
        </div>
      </div>
    `;
    document.getElementById("gallery-form").onsubmit = async (e) => {
      e.preventDefault();
      const form = e.target;
      try {
        const url = await uploadFile(document.getElementById("gal-file"));
        await api("/api/admin/gallery", {
          method: "POST",
          body: JSON.stringify({ title: form.title.value.trim(), category: form.category.value, caption: form.caption.value.trim(), image_url: url }),
        });
        toast("Photo added to gallery!");
        renderGallery(mount);
      } catch (err) { toast(err.message, "error"); }
    };
  }

  // ---------- 7. HIGHLIGHTS ----------
  async function renderHighlights(mount) {
    const list = await api("/api/admin/highlights");
    cache.highlights = list;
    mount.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3>Add / Edit Highlight Card</h3></div>
        <form id="hl-form">
          <input type="hidden" name="id" />
          <div class="form-grid">
            <div class="form-group"><label>Title *</label><input class="input" name="title" required /></div>
            <div class="form-group"><label>Icon</label>
              <select name="icon">
                <option value="cpu">🤖 ATL / Robotics</option><option value="laptop">💻 Computer / Digital</option>
                <option value="award">🏆 Achievement / Guidance</option><option value="users">🤝 Community / Students</option>
                <option value="shield">🛡️ Safe Campus</option><option value="bell">🔔 Notices / Bell</option>
                <option value="book">📚 Library / Books</option><option value="flask">🧪 Science Lab</option>
                <option value="school">🏫 School</option>
              </select>
            </div>
            <div class="form-group full"><label>Description *</label><textarea name="description" rows="2" required></textarea></div>
            <div class="form-group"><label>Display Order</label><input class="input" type="number" name="display_order" value="10" /></div>
          </div>
          <div style="display:flex;gap:10px;"><button type="submit" class="btn btn-accent">Save Highlight</button><button type="button" class="btn btn-light" id="hl-reset-btn">Clear</button></div>
        </form>
      </div>
      <div class="panel"><div class="table-wrap"><table><thead><tr><th>Title</th><th>Order</th><th>Actions</th></tr></thead><tbody>
        ${list.map((h) => `<tr><td><strong>${esc(h.title)}</strong><div style="font-size:.82rem;color:#64748b;">${esc(h.description)}</div></td><td>${h.display_order}</td>
          <td class="actions"><button class="btn btn-light btn-sm" onclick="window.__editHl(${h.id})">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="window.__del('highlights',${h.id})">Delete</button></td></tr>`).join("")}
      </tbody></table></div></div>
    `;
    const form = document.getElementById("hl-form");
    document.getElementById("hl-reset-btn").onclick = () => { form.reset(); form.id.value = ""; };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const id = form.id.value;
      const payload = { title: form.title.value.trim(), icon: form.icon.value, description: form.description.value.trim(), display_order: parseInt(form.display_order.value || "10", 10) };
      try {
        await api(id ? `/api/admin/highlights/${id}` : "/api/admin/highlights", { method: id ? "PUT" : "POST", body: JSON.stringify(payload) });
        toast("Highlight saved!");
        renderHighlights(mount);
      } catch (err) { toast(err.message, "error"); }
    };
    window.__editHl = (id) => {
      const h = cache.highlights.find((x) => x.id === id);
      if (!h) return;
      form.id.value = h.id; form.title.value = h.title; form.icon.value = h.icon;
      form.description.value = h.description; form.display_order.value = h.display_order;
      form.scrollIntoView({ behavior: "smooth" });
    };
  }

  // ---------- 8. INQUIRIES ----------
  async function renderInquiries(mount) {
    const list = await api("/api/admin/inquiries");
    mount.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3>Contact &amp; Admission Inquiries (${list.length})</h3></div>
        <div class="table-wrap"><table><thead><tr><th>Sender</th><th>Subject &amp; Message</th><th>Status</th><th>Actions</th></tr></thead><tbody>
          ${list.map((m) => `<tr>
            <td><strong>${esc(m.name)}</strong><div style="font-size:.8rem;color:#64748b;">${esc(m.phone)} ${esc(m.email)}</div></td>
            <td><strong>${esc(m.subject)}</strong><div>${esc(m.message)}</div><small style="color:#64748b;">${esc((m.created_at || "").slice(0, 16).replace("T", " "))}</small></td>
            <td><span class="pill ${m.status === "new" ? "pill-amber" : "pill-green"}">${esc(m.status)}</span></td>
            <td class="actions"><button class="btn btn-light btn-sm" onclick="window.__markInq(${m.id},'resolved')">Resolve</button>
            <button class="btn btn-danger btn-sm" onclick="window.__del('inquiries',${m.id})">Delete</button></td></tr>`).join("") || '<tr><td colspan="4" style="text-align:center;color:#64748b;">No inquiries submitted yet.</td></tr>'}
        </tbody></table></div>
      </div>
    `;
    window.__markInq = async (id, status) => {
      try { await api(`/api/admin/inquiries/${id}`, { method: "PUT", body: JSON.stringify({ status }) }); toast("Marked resolved!"); renderInquiries(mount); }
      catch (e) { toast(e.message, "error"); }
    };
  }

  // ---------- 9. SETTINGS ----------
  async function renderSettings(mount) {
    const s = await api("/api/admin/settings");
    const fields = [
      ["school_name", "School Name", "text"], ["tagline", "Subtitle / Location Tagline", "text"],
      ["academic_year", "Academic Year", "text"], ["udise_code", "UDISE Code", "text"],
      ["school_classes", "Classes Offered", "text"], ["principal_name", "Principal Name", "text"],
      ["phone", "School Phone Number", "text"], ["email", "School Email Address", "text"],
      ["office_hours", "Office Hours", "text"], ["school_timings", "Daily School Timings", "text"],
      ["address", "Full School Address", "textarea"], ["hero_badge", "Hero Top Badge Text", "text"],
      ["hero_headline", "Home Hero Headline", "text"], ["hero_subheadline", "Home Hero Subheadline", "textarea"],
      ["principal_message", "Principal's Message", "textarea"], ["about_history", "About School / History", "textarea"],
      ["vision", "Vision Statement", "textarea"], ["mission", "Mission Statement", "textarea"],
      ["ticker_label", "Scrolling Bar Label", "text"], ["ticker_speed", "Scrolling Speed (seconds)", "number"],
      ["theme_primary", "Primary Color (Hex)", "color"], ["theme_accent", "Accent Color (Hex)", "color"],
      ["footer_text", "Footer Text", "text"],
      ["hero_cta_label", "Hero Primary Button Label", "text"],
      ["hero_cta_url", "Hero Primary Button Link", "text"],
      ["hero_secondary_label", "Hero Secondary Button Label", "text"],
      ["hero_secondary_url", "Hero Secondary Button Link", "text"],
    ];
    mount.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3>School Identity, Logo, Scrolling Bar &amp; Content Settings</h3></div>
        <form id="settings-form"><div class="form-grid">
          <div class="form-group full">
            <label>One-Click Color Theme Presets</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-light btn-sm" onclick="window.__applyTheme('#102a56','#e07b00')">Royal Navy &amp; Gold</button>
              <button type="button" class="btn btn-light btn-sm" onclick="window.__applyTheme('#064e3b','#d97706')">Emerald Forest &amp; Amber</button>
              <button type="button" class="btn btn-light btn-sm" onclick="window.__applyTheme('#4c0519','#d97706')">Deep Maroon &amp; Gold</button>
              <button type="button" class="btn btn-light btn-sm" onclick="window.__applyTheme('#1e293b','#0891b2')">Slate &amp; Cyan</button>
            </div>
          </div>
          <div class="form-group full"><label>School Logo / Emblem</label>
            <div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;">
              <img id="logo-preview" src="${esc(s.logo_url || "/images/school-emblem.svg")}" style="width:56px;height:56px;border-radius:50%;border:1px solid #cbd5e1;" />
              <input class="input" style="max-width:340px;" name="logo_url" id="logo-url-input" value="${esc(s.logo_url || "/images/school-emblem.svg")}" />
              <input type="file" id="logo-file-input" style="display:none;" accept="image/*" />
              <button type="button" class="btn btn-light btn-sm" id="logo-upload-btn">Upload Logo</button>
            </div>
          </div>
          <div class="form-group full checkbox-row"><label><input type="checkbox" name="ticker_enabled" ${s.ticker_enabled !== "0" ? "checked" : ""} /> Scrolling Notice Bar</label>
            <label><input type="checkbox" name="allow_dark_mode" ${s.allow_dark_mode !== "0" ? "checked" : ""} /> Allow Dark Mode Button</label>
            <label><input type="checkbox" name="show_principal_section" ${s.show_principal_section !== "0" ? "checked" : ""} /> Show Principal Message</label>
            <label><input type="checkbox" name="show_achievements_section" ${s.show_achievements_section !== "0" ? "checked" : ""} /> Show Achievements Band</label>
            <label><input type="checkbox" name="show_gallery_preview" ${s.show_gallery_preview !== "0" ? "checked" : ""} /> Show Home Gallery</label></div>
          ${fields.map(([k, lbl, type]) => type === "textarea"
            ? `<div class="form-group full"><label>${lbl}</label><textarea name="${k}" rows="3">${esc(s[k] || "")}</textarea></div>`
            : `<div class="form-group"><label>${lbl}</label><input class="input" type="${type}" name="${k}" value="${esc(s[k] || "")}" /></div>`).join("")}
        </div><button type="submit" class="btn btn-accent">Save All Settings</button></form>
      </div>
    `;
    document.getElementById("logo-upload-btn").onclick = () => document.getElementById("logo-file-input").click();
    document.getElementById("logo-file-input").onchange = async function () {
      try {
        const url = await uploadFile(this);
        document.getElementById("logo-url-input").value = url;
        document.getElementById("logo-preview").src = url;
        toast("Logo uploaded! Click Save All Settings.");
      } catch (e) { toast(e.message, "error"); }
    };
    document.getElementById("settings-form").onsubmit = async (e) => {
      e.preventDefault();
      const form = e.target;
      const payload = {
        logo_url: form.logo_url.value.trim(),
        ticker_enabled: form.ticker_enabled.checked ? "1" : "0",
        allow_dark_mode: form.allow_dark_mode.checked ? "1" : "0",
        show_principal_section: form.show_principal_section.checked ? "1" : "0",
        show_achievements_section: form.show_achievements_section.checked ? "1" : "0",
        show_gallery_preview: form.show_gallery_preview.checked ? "1" : "0",
      };
      fields.forEach(([k]) => { payload[k] = form[k].value; });
      try { await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(payload) }); toast("All settings saved!"); }
      catch (err) { toast(err.message, "error"); }
    };
  }


  // ---------- HOMEPAGE BUILDER & FONT SIZE STUDIO ----------
  const FONT_DEFAULTS = {
    font_family: "system",
    fs_nav_brand: "17",
    fs_ticker: "13",
    fs_hero_eyebrow: "12",
    fs_hero_title: "48",
    fs_hero_sub: "17",
    fs_section_title: "34",
    fs_card_title: "19",
    fs_body: "15.5",
    fs_stat_number: "38",
    fs_button: "14.5",
    fs_footer: "14",
    border_radius: "14",
    button_style: "rounded",
    hero_align: "left",
  };

  const FONT_MAP = {
    system: '"Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif',
    editorial: 'Georgia, "Palatino Linotype", "Book Antiqua", serif',
    modern: '"Trebuchet MS", "Segoe UI", system-ui, sans-serif',
    classic: '"Times New Roman", Times, Georgia, serif',
    compact: 'Verdana, "Segoe UI", Arial, sans-serif',
    humanist: 'Calibri, Candara, "Segoe UI", Optima, Arial, sans-serif',
    rounded: '"Arial Rounded MT Bold", "Helvetica Rounded", "Segoe UI", Arial, sans-serif',
    slab: 'Rockwell, "Courier Bold", Georgia, serif',
    mono: '"Cascadia Mono", Consolas, "Courier New", monospace',
    kannada_clean: '"Noto Sans Kannada", "Nirmala UI", "Lohit Kannada", "Segoe UI", sans-serif',
  };

  async function renderHomepageBuilder(mount) {
    const s = await api("/api/admin/settings");
    const chk = (k, def = "1") => (s[k] ?? def) !== "0" ? "checked" : "";
    const fv = (k) => (s[k] !== undefined && s[k] !== "") ? s[k] : FONT_DEFAULTS[k];

    const sliderRow = (name, label, min, max, step = "1") => `
      <div class="form-group">
        <label style="display:flex;justify-content:space-between;align-items:center;">
          <span>${label}</span>
          <strong id="lbl-${name}" style="color:#0b223d;background:#e2e8f0;padding:1px 8px;border-radius:999px;font-size:.78rem;">${esc(fv(name))}px</strong>
        </label>
        <input class="input typo-slider" type="range" name="${name}" min="${min}" max="${max}" step="${step}" value="${esc(fv(name))}" style="padding:4px 0;border:none;background:transparent;" />
      </div>`;

    mount.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>Typography, Font Sizes &amp; Layout Style (Per Element)</h3>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-light btn-sm" id="hp-reset-fonts">Reset Font Sizes</button>
            <a class="btn btn-primary btn-sm" href="/" target="_blank">Preview Live Website &rarr;</a>
          </div>
        </div>
        <form id="hp-form">
          <div id="typo-preview" style="padding:18px 20px;border-radius:${esc(fv("border_radius"))}px;background:linear-gradient(135deg,#0b223d 0%,#1d4ed8 100%);color:#fff;margin-bottom:18px;text-align:${esc(fv("hero_align"))};transition:all .2s ease;">
            <div id="pv-eyebrow" style="text-transform:uppercase;letter-spacing:.1em;opacity:.85;font-size:${esc(fv("fs_hero_eyebrow"))}px;font-weight:700;">PM SHRI GOVERNMENT ADARSHA VIDYALAYA</div>
            <div id="pv-title" style="font-weight:800;line-height:1.15;margin:6px 0;font-size:${Math.min(Number(fv("fs_hero_title")), 44)}px;">Live Typography Preview</div>
            <div id="pv-sub" style="opacity:.9;font-size:${esc(fv("fs_hero_sub"))}px;max-width:640px;margin:${fv("hero_align") === "center" ? "0 auto 12px" : "0 0 12px"};">Adjust any slider below to see how your school website text sizes scale together.</div>
            <span id="pv-btn" style="display:inline-block;background:#f59e0b;color:#0b223d;font-weight:800;padding:8px 18px;font-size:${esc(fv("fs_button"))}px;border-radius:${fv("button_style") === "pill" ? "999px" : fv("button_style") === "sharp" ? "4px" : "10px"};">Sample Button</span>
          </div>

          <div class="form-grid">
            <div class="form-group">
              <label>Global Font Family</label>
              <select class="input" name="font_family" id="hp-font-family">
                <option value="system" ${fv("font_family") === "system" ? "selected" : ""}>System Modern (Default)</option>
                <option value="editorial" ${fv("font_family") === "editorial" ? "selected" : ""}>Editorial Serif (Georgia)</option>
                <option value="modern" ${fv("font_family") === "modern" ? "selected" : ""}>Clean Geometric (Trebuchet)</option>
                <option value="classic" ${fv("font_family") === "classic" ? "selected" : ""}>Classic Academic (Times)</option>
                <option value="compact" ${fv("font_family") === "compact" ? "selected" : ""}>Compact Readable (Verdana)</option>
                <option value="humanist" ${fv("font_family") === "humanist" ? "selected" : ""}>Humanist Clean (Calibri)</option>
                <option value="rounded" ${fv("font_family") === "rounded" ? "selected" : ""}>Friendly Rounded</option>
                <option value="slab" ${fv("font_family") === "slab" ? "selected" : ""}>Academic Slab Serif</option>
                <option value="mono" ${fv("font_family") === "mono" ? "selected" : ""}>Technical Monospace</option>
                <option value="kannada_clean" ${fv("font_family") === "kannada_clean" ? "selected" : ""}>Kannada Clean (Noto Sans Kannada)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Button Shape Style</label>
              <select class="input" name="button_style" id="hp-btn-style">
                <option value="rounded" ${fv("button_style") === "rounded" ? "selected" : ""}>Rounded (Default)</option>
                <option value="pill" ${fv("button_style") === "pill" ? "selected" : ""}>Full Pill</option>
                <option value="sharp" ${fv("button_style") === "sharp" ? "selected" : ""}>Sharp Corporate</option>
              </select>
            </div>
            <div class="form-group">
              <label>Hero Text Alignment</label>
              <select class="input" name="hero_align" id="hp-hero-align">
                <option value="left" ${fv("hero_align") === "left" ? "selected" : ""}>Left Aligned</option>
                <option value="center" ${fv("hero_align") === "center" ? "selected" : ""}>Center Aligned</option>
              </select>
            </div>
            ${sliderRow("border_radius", "Card Corner Radius", 0, 28, "1")}
            ${sliderRow("fs_nav_brand", "Navbar School Name", 13, 28, "1")}
            ${sliderRow("fs_ticker", "Scrolling Ticker Bar", 11, 20, "0.5")}
            ${sliderRow("fs_hero_eyebrow", "Hero Eyebrow Label", 10, 18, "0.5")}
            ${sliderRow("fs_hero_title", "Hero Main Title", 28, 72, "1")}
            ${sliderRow("fs_hero_sub", "Hero Subtitle Text", 13, 26, "0.5")}
            ${sliderRow("fs_section_title", "Section Headings", 20, 52, "1")}
            ${sliderRow("fs_card_title", "Card Titles", 14, 28, "0.5")}
            ${sliderRow("fs_body", "Body Paragraph Text", 13, 22, "0.5")}
            ${sliderRow("fs_stat_number", "Stat Counter Numbers", 22, 60, "1")}
            ${sliderRow("fs_button", "Button Text Size", 12, 20, "0.5")}
            ${sliderRow("fs_footer", "Footer Text Size", 11, 18, "0.5")}
          </div>

          <hr style="border:none;border-top:1px solid #e2e8f0;margin:22px 0;" />

          <div class="form-group full">
            <label>Show / Hide Homepage Sections</label>
            <div class="checkbox-row">
              <label><input type="checkbox" name="show_hero_card" ${chk("show_hero_card")} /> Hero Glass Card</label>
              <label><input type="checkbox" name="show_stats_band" ${chk("show_stats_band")} /> Overlapping Stats Bar</label>
              <label><input type="checkbox" name="show_highlights_section" ${chk("show_highlights_section")} /> Learning Highlights</label>
              <label><input type="checkbox" name="show_principal_section" ${chk("show_principal_section")} /> Principal Message</label>
              <label><input type="checkbox" name="show_achievements_section" ${chk("show_achievements_section")} /> Achievements Band</label>
              <label><input type="checkbox" name="show_notices_events_section" ${chk("show_notices_events_section")} /> Notices &amp; Events</label>
              <label><input type="checkbox" name="show_quick_links" ${chk("show_quick_links")} /> Downloads &amp; Forms</label>
              <label><input type="checkbox" name="show_gallery_preview" ${chk("show_gallery_preview")} /> Photo Gallery</label>
              <label><input type="checkbox" name="show_faq_section" ${chk("show_faq_section")} /> School FAQs</label>
            </div>
          </div>

          <div class="form-grid" style="margin-top:14px;">
            <div class="form-group">
              <label>Primary Hero Background Photo (optional)</label>
              <div style="display:flex;gap:8px;">
                <input class="input" name="hero_bg_image" id="hp-hero-bg" value="${esc(s.hero_bg_image || "")}" placeholder="Leave blank for gradient" />
                <input type="file" id="hp-hero-file" style="display:none;" accept="image/*" />
                <button type="button" class="btn btn-light btn-sm" id="hp-hero-up">Upload</button>
              </div>
            </div>
            <div class="form-group full">
              <label>Hero Smooth-Morph Slideshow Images (one URL per line — click "+ Add Slide Photo" to upload multiple images)</label>
              <div style="display:flex;gap:8px;align-items:flex-start;flex-wrap:wrap;">
                <textarea class="textarea" name="hero_bg_slides" id="hp-hero-slides" rows="3" style="flex:1;min-width:280px;" placeholder="/uploads/campus1.jpg&#10;/uploads/campus2.jpg">${esc(s.hero_bg_slides || "")}</textarea>
                <div id="hp-slide-chips" class="slide-chip-list"></div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  <input type="file" id="hp-slide-file" style="display:none;" accept="image/*" />
                  <button type="button" class="btn btn-primary btn-sm" id="hp-slide-up">+ Add Slide Photo</button>
                  <label style="font-size:.78rem;margin:0;">Morph Interval (sec):
                    <input class="input" type="number" min="3" max="20" name="hero_slide_interval" value="${esc(s.hero_slide_interval || "6")}" style="width:84px;margin-top:4px;" />
                  </label>
                </div>
              </div>
            </div>
            <div class="form-group">
              <label>Hero Overlay Transparency / Darkness (<span id="lbl-hero-ov">${Math.round(Number(s.hero_overlay_opacity ?? 0.45) * 100)}%</span>)</label>
              <input class="input" type="range" step="0.05" min="0" max="0.95" name="hero_overlay_opacity" id="rng-hero-ov" value="${esc(s.hero_overlay_opacity ?? "0.45")}" oninput="document.getElementById('lbl-hero-ov').textContent=Math.round(this.value*100)+'%'" style="padding:6px 0;cursor:pointer;" />
            </div>
            <div class="form-group">
              <label>Hero Glass Card Transparency (<span id="lbl-hero-card">${Math.round(Number(s.hero_card_opacity ?? 0.55) * 100)}%</span>)</label>
              <input class="input" type="range" step="0.05" min="0.05" max="0.95" name="hero_card_opacity" id="rng-hero-card" value="${esc(s.hero_card_opacity ?? "0.55")}" oninput="document.getElementById('lbl-hero-card').textContent=Math.round(this.value*100)+'%'" style="padding:6px 0;cursor:pointer;" />
            </div>
            <div class="form-group">
              <label>Hero Glass Card Blur (<span id="lbl-hero-blur">${esc(s.hero_card_blur ?? "18")}px</span>)</label>
              <input class="input" type="range" step="1" min="0" max="32" name="hero_card_blur" id="rng-hero-blur" value="${esc(s.hero_card_blur ?? "18")}" oninput="document.getElementById('lbl-hero-blur').textContent=this.value+'px'" style="padding:6px 0;cursor:pointer;" />
            </div>
            <div class="form-group">
              <label>Hero Text Color Mode (Dynamic Contrast)</label>
              <select class="input" name="hero_text_mode">
                <option value="auto" ${(s.hero_text_mode || "auto") === "auto" ? "selected" : ""}>Auto-Detect from Background Image (Dynamic)</option>
                <option value="light" ${s.hero_text_mode === "light" ? "selected" : ""}>Always White Text (Dark Overlay)</option>
                <option value="dark" ${s.hero_text_mode === "dark" ? "selected" : ""}>Always Dark Navy Text (Bright Photo)</option>
              </select>
            </div>
            <div class="form-group full">
              <label>Principal Portrait Photo (optional)</label>
              <div style="display:flex;gap:8px;max-width:520px;">
                <input class="input" name="principal_photo_url" id="hp-prin-url" value="${esc(s.principal_photo_url || "")}" placeholder="/uploads/..." />
                <input type="file" id="hp-prin-file" style="display:none;" accept="image/*" />
                <button type="button" class="btn btn-light btn-sm" id="hp-prin-up">Upload</button>
              </div>
            </div>
            <div class="form-group"><label>Hero Card Pillar 1 Title</label><input class="input" name="pillar_1_title" value="${esc(s.pillar_1_title || "")}" /></div>
            <div class="form-group"><label>Hero Card Pillar 1 Subtitle</label><input class="input" name="pillar_1_sub" value="${esc(s.pillar_1_sub || "")}" /></div>
            <div class="form-group"><label>Hero Card Pillar 2 Title</label><input class="input" name="pillar_2_title" value="${esc(s.pillar_2_title || "")}" /></div>
            <div class="form-group"><label>Hero Card Pillar 2 Subtitle</label><input class="input" name="pillar_2_sub" value="${esc(s.pillar_2_sub || "")}" /></div>
            <div class="form-group"><label>Hero Card Pillar 3 Title</label><input class="input" name="pillar_3_title" value="${esc(s.pillar_3_title || "")}" /></div>
            <div class="form-group"><label>Hero Card Pillar 3 Subtitle</label><input class="input" name="pillar_3_sub" value="${esc(s.pillar_3_sub || "")}" /></div>
            <div class="form-group"><label>Stat 1 Label / Custom Value (blank=auto)</label><div style="display:flex;gap:8px;"><input class="input" name="stat_1_label" value="${esc(s.stat_1_label || "Classes Offered")}" /><input class="input" style="max-width:120px;" name="stat_1_value" value="${esc(s.stat_1_value || "")}" placeholder="Auto" /></div></div>
            <div class="form-group"><label>Stat 2 Label / Custom Value</label><div style="display:flex;gap:8px;"><input class="input" name="stat_2_label" value="${esc(s.stat_2_label || "Active Notices")}" /><input class="input" style="max-width:120px;" name="stat_2_value" value="${esc(s.stat_2_value || "")}" placeholder="Auto" /></div></div>
            <div class="form-group"><label>Stat 3 Label / Custom Value</label><div style="display:flex;gap:8px;"><input class="input" name="stat_3_label" value="${esc(s.stat_3_label || "School Events")}" /><input class="input" style="max-width:120px;" name="stat_3_value" value="${esc(s.stat_3_value || "")}" placeholder="Auto" /></div></div>
            <div class="form-group"><label>Stat 4 Label / Custom Value</label><div style="display:flex;gap:8px;"><input class="input" name="stat_4_label" value="${esc(s.stat_4_label || "Portal Pages")}" /><input class="input" style="max-width:120px;" name="stat_4_value" value="${esc(s.stat_4_value || "")}" placeholder="Auto" /></div></div>
          </div>

          <hr style="border:none;border-top:1px solid #e2e8f0;margin:22px 0;" />

          <div class="form-grid">
            <div class="form-group full checkbox-row"><label><input type="checkbox" name="ribbon_enabled" ${s.ribbon_enabled === "1" ? "checked" : ""} /> Show Optional Notice Ribbon Above Header (off by default)</label></div>
            <div class="form-group"><label>Ribbon Text</label><input class="input" name="ribbon_text" value="${esc(s.ribbon_text || "")}" placeholder="e.g., Admissions open for 2026–27 academic year" /></div>
            <div class="form-group"><label>Ribbon Color</label><input class="input" type="color" name="ribbon_bg" value="${esc(s.ribbon_bg || "#b45309")}" style="height:40px;padding:4px;" /></div>

            <div class="form-group full checkbox-row"><label><input type="checkbox" name="popup_enabled" ${s.popup_enabled === "1" ? "checked" : ""} /> Show Welcome Announcement Popup on First Visit</label></div>
            <div class="form-group"><label>Popup Title</label><input class="input" name="popup_title" value="${esc(s.popup_title || "")}" /></div>
            <div class="form-group"><label>Popup Message</label><input class="input" name="popup_message" value="${esc(s.popup_message || "")}" /></div>

            <div class="form-group"><label>YouTube Channel URL (optional)</label><input class="input" name="social_youtube" value="${esc(s.social_youtube || "")}" placeholder="https://youtube.com/..." /></div>
            <div class="form-group"><label>Facebook Page URL (optional)</label><input class="input" name="social_facebook" value="${esc(s.social_facebook || "")}" placeholder="https://facebook.com/..." /></div>
            <div class="form-group full"><label>Instagram URL (optional)</label><input class="input" name="social_instagram" value="${esc(s.social_instagram || "")}" placeholder="https://instagram.com/..." /></div>
          </div>
          <div class="section-divider">Deep Layout, Spacing, Language &amp; Readability (v8)</div>
          <div class="form-grid">
            <div class="form-group">
              <label>Wide Display Width Mode</label>
              <select class="input" name="container_width">
                <option value="narrow" ${(s.container_width || "wide") === "narrow" ? "selected" : ""}>Narrow (1100px)</option>
                <option value="normal" ${(s.container_width || "wide") === "normal" ? "selected" : ""}>Normal (1320px)</option>
                <option value="wide" ${(s.container_width || "wide") === "wide" ? "selected" : ""}>Wide Auto-Fill (1760px — Recommended)</option>
                <option value="full" ${(s.container_width || "wide") === "full" ? "selected" : ""}>Full Edge-to-Edge (98% width)</option>
              </select>
            </div>
            <div class="form-group">
              <label>Section Vertical Spacing</label>
              <select class="input" name="section_spacing">
                <option value="compact" ${(s.section_spacing || "normal") === "compact" ? "selected" : ""}>Compact</option>
                <option value="normal" ${(s.section_spacing || "normal") === "normal" ? "selected" : ""}>Balanced (Default)</option>
                <option value="spacious" ${(s.section_spacing || "normal") === "spacious" ? "selected" : ""}>Spacious Editorial</option>
              </select>
            </div>
            <div class="form-group">
              <label>Card Shadow Depth</label>
              <select class="input" name="card_shadow">
                <option value="none" ${(s.card_shadow || "soft") === "none" ? "selected" : ""}>Flat (No Shadow)</option>
                <option value="soft" ${(s.card_shadow || "soft") === "soft" ? "selected" : ""}>Soft Elevation (Default)</option>
                <option value="medium" ${(s.card_shadow || "soft") === "medium" ? "selected" : ""}>Medium Depth</option>
                <option value="strong" ${(s.card_shadow || "soft") === "strong" ? "selected" : ""}>Strong 3D Lift</option>
              </select>
            </div>
            <div class="form-group">
              <label>Default Website Language</label>
              <select class="input" name="default_lang">
                <option value="en" ${(s.default_lang || "en") === "en" ? "selected" : ""}>English (with ಕನ್ನಡ switch)</option>
                <option value="kn" ${(s.default_lang || "en") === "kn" ? "selected" : ""}>ಕನ್ನಡ (with EN switch)</option>
              </select>
            </div>
            <div class="form-group"><label>Line Height (1.3 to 2.0)</label><input class="input" type="number" step="0.05" min="1.3" max="2.0" name="line_height" value="${esc(s.line_height || "1.6")}" /></div>
            <div class="form-group"><label>Letter Spacing (em, -0.02 to 0.06)</label><input class="input" type="number" step="0.005" min="-0.02" max="0.06" name="letter_spacing" value="${esc(s.letter_spacing || "0")}" /></div>
          </div>

          <div class="section-divider">SVYM Digital Classroom Showcase (Main Page)</div>
          <div class="form-grid">
            <div class="form-group full checkbox-row"><label><input type="checkbox" name="show_svym_section" ${(s.show_svym_section ?? "1") !== "0" ? "checked" : ""} /> Show SVYM Digital Classroom section on Homepage</label></div>
            <div class="form-group"><label>Section Title</label><input class="input" name="svym_title" value="${esc(s.svym_title || "SVYM Digital Classroom")}" /></div>
            <div class="form-group"><label>Subtitle</label><input class="input" name="svym_subtitle" value="${esc(s.svym_subtitle || "Smart Visual Learning & Digital Pedagogy")}" /></div>
            <div class="form-group full"><label>Description</label><textarea class="input" name="svym_description" rows="2">${esc(s.svym_description || "")}</textarea></div>
            <div class="form-group"><label>Highlight Pills (separate with | )</label><input class="input" name="svym_highlights" value="${esc(s.svym_highlights || "Smart Board Lessons|Science & Maths Visuals|Interactive Assessments")}" /></div>
            <div class="form-group"><label>Classroom Photo URL (optional)</label><div style="display:flex;gap:8px;"><input class="input" name="svym_image_url" id="hp-svym-img" value="${esc(s.svym_image_url || "")}" placeholder="/uploads/..." /><button type="button" class="btn btn-remove-img btn-sm" onclick="window.__clearImgField('hp-svym-img')">Remove</button></div></div>
          </div>

          <div class="section-divider">Contact Info &amp; Social Media Handles (Main Page Vector Icons)</div>
          <div class="form-grid">
            <div class="form-group"><label>Phone Number</label><input class="input" name="contact_phone_display" value="${esc(s.contact_phone_display || "[Add School Phone Number]")}" /></div>
            <div class="form-group"><label>Email Address</label><input class="input" name="contact_email_display" value="${esc(s.contact_email_display || "[Add School Email Address]")}" /></div>
            <div class="form-group"><label>YouTube Username / Handle</label><input class="input" name="social_youtube_handle" value="${esc(s.social_youtube_handle || "")}" placeholder="@schoolchannel" /></div>
            <div class="form-group"><label>Facebook Username / Handle</label><input class="input" name="social_facebook_handle" value="${esc(s.social_facebook_handle || "")}" placeholder="@schoolpage" /></div>
            <div class="form-group"><label>Instagram Username / Handle</label><input class="input" name="social_instagram_handle" value="${esc(s.social_instagram_handle || "")}" placeholder="@schoolinsta" /></div>
            <div class="form-group"><label>X / Twitter Username / URL</label><div style="display:flex;gap:8px;"><input class="input" name="social_x_handle" value="${esc(s.social_x_handle || "")}" placeholder="@schoolx" /><input class="input" name="social_x" value="${esc(s.social_x || "")}" placeholder="https://x.com/..." /></div></div>
          </div>

          <div class="section-divider">SEO &amp; Fast Search Indexing</div>
          <div class="form-grid">
            <div class="form-group full"><label>SEO Page Title</label><input class="input" name="seo_title" value="${esc(s.seo_title || "")}" /></div>
            <div class="form-group full"><label>SEO Meta Description</label><textarea class="input" name="seo_description" rows="2">${esc(s.seo_description || "")}</textarea></div>
            <div class="form-group full"><label>SEO Keywords (comma separated)</label><input class="input" name="seo_keywords" value="${esc(s.seo_keywords || "")}" /></div>
          </div>

          <div class="sticky-save-bar">
            <span>Changes update live immediately across phones, tablets, laptops &amp; wide monitors.</span>
            <button type="submit" class="btn btn-accent" style="padding:11px 24px;">Save All Settings Instantly</button>
          </div>
        </form>
      </div>
    `;

    const form = document.getElementById("hp-form");
    const updatePreview = () => {
      const pv = document.getElementById("typo-preview");
      const fam = form.font_family.value;
      pv.style.fontFamily = FONT_MAP[fam] || FONT_MAP.system;
      pv.style.borderRadius = form.border_radius.value + "px";
      pv.style.textAlign = form.hero_align.value;
      document.getElementById("pv-eyebrow").style.fontSize = form.fs_hero_eyebrow.value + "px";
      document.getElementById("pv-title").style.fontSize = Math.min(Number(form.fs_hero_title.value), 44) + "px";
      const sub = document.getElementById("pv-sub");
      sub.style.fontSize = form.fs_hero_sub.value + "px";
      sub.style.margin = form.hero_align.value === "center" ? "0 auto 12px" : "0 0 12px";
      const btn = document.getElementById("pv-btn");
      btn.style.fontSize = form.fs_button.value + "px";
      btn.style.borderRadius = form.button_style.value === "pill" ? "999px" : form.button_style.value === "sharp" ? "4px" : "10px";
    };

    form.querySelectorAll(".typo-slider").forEach((el) => {
      el.addEventListener("input", () => {
        const lbl = document.getElementById("lbl-" + el.name);
        if (lbl) lbl.textContent = el.value + "px";
        updatePreview();
      });
    });
    ["hp-font-family", "hp-btn-style", "hp-hero-align"].forEach((id) => {
      document.getElementById(id).addEventListener("change", updatePreview);
    });
    document.getElementById("hp-reset-fonts").onclick = () => {
      Object.entries(FONT_DEFAULTS).forEach(([k, v]) => {
        if (form[k]) form[k].value = v;
        const lbl = document.getElementById("lbl-" + k);
        if (lbl) lbl.textContent = v + "px";
      });
      updatePreview();
      toast("Font sizes reset to default (click Save to apply).");
    };

    document.getElementById("hp-hero-up").onclick = () => document.getElementById("hp-hero-file").click();
    document.getElementById("hp-hero-file").onchange = async function () {
      try { document.getElementById("hp-hero-bg").value = await uploadFile(this); toast("Hero photo uploaded!"); } catch (e) { toast(e.message, "error"); }
    };
    const slideUpBtn = document.getElementById("hp-slide-up");
    const slideUpFile = document.getElementById("hp-slide-file");
    if (slideUpBtn && slideUpFile) {
      slideUpBtn.onclick = () => slideUpFile.click();
      slideUpFile.onchange = async function () {
        if (!this.files[0]) return;
        try {
          const url = await uploadFile(this);
          const ta = document.getElementById("hp-hero-slides");
          ta.value = (ta.value.trim() ? ta.value.trim() + "\n" : "") + url;
          toast("Slide photo added! Click Save All Homepage & Design Settings.");
        } catch (e) { toast(e.message, "error"); }
      };
    }
    document.getElementById("hp-prin-up").onclick = () => document.getElementById("hp-prin-file").click();
    document.getElementById("hp-prin-file").onchange = async function () {
      try { document.getElementById("hp-prin-url").value = await uploadFile(this); toast("Principal photo uploaded!"); } catch (e) { toast(e.message, "error"); }
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const payload = {
        show_hero_card: form.show_hero_card.checked ? "1" : "0",
        show_stats_band: form.show_stats_band.checked ? "1" : "0",
        show_highlights_section: form.show_highlights_section.checked ? "1" : "0",
        show_principal_section: form.show_principal_section.checked ? "1" : "0",
        show_achievements_section: form.show_achievements_section.checked ? "1" : "0",
        show_notices_events_section: form.show_notices_events_section.checked ? "1" : "0",
        show_quick_links: form.show_quick_links.checked ? "1" : "0",
        show_gallery_preview: form.show_gallery_preview.checked ? "1" : "0",
        show_faq_section: form.show_faq_section.checked ? "1" : "0",
        popup_enabled: form.popup_enabled.checked ? "1" : "0",
        ribbon_enabled: form.ribbon_enabled.checked ? "1" : "0",
        show_svym_section: form.show_svym_section.checked ? "1" : "0",
      };
      [
        "font_family","fs_nav_brand","fs_ticker","fs_hero_eyebrow","fs_hero_title","fs_hero_sub",
        "fs_section_title","fs_card_title","fs_body","fs_stat_number","fs_button","fs_footer",
        "border_radius","button_style","hero_align",
        "hero_bg_image","hero_bg_slides","hero_slide_interval","hero_overlay_opacity","hero_card_opacity","hero_card_blur","hero_text_mode","principal_photo_url",
        "pillar_1_title","pillar_1_sub","pillar_2_title","pillar_2_sub","pillar_3_title","pillar_3_sub",
        "stat_1_label","stat_1_value","stat_2_label","stat_2_value","stat_3_label","stat_3_value","stat_4_label","stat_4_value",
        "ribbon_text","ribbon_bg","popup_title","popup_message",
        "social_youtube","social_facebook","social_instagram","social_x",
        "social_youtube_handle","social_facebook_handle","social_instagram_handle","social_x_handle",
        "contact_phone_display","contact_email_display",
        "container_width","line_height","letter_spacing","section_spacing","card_shadow","default_lang",
        "svym_title","svym_subtitle","svym_description","svym_highlights","svym_image_url",
        "seo_title","seo_description","seo_keywords",
      ].forEach((k) => { payload[k] = form[k].value; });
      try {
        await api("/api/admin/settings", { method: "PUT", body: JSON.stringify(payload) });
        toast("All homepage & font size settings saved!");
      } catch (err) {
        toast(err.message, "error");
      }
    };
  }

  window.__importBackup = async (input) => {
    const file = input.files && input.files[0];
    if (!file) return;
    if (!confirm("Restore backup from " + file.name + "? Existing tables included in the backup will be replaced.")) {
      input.value = "";
      return;
    }
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      await api("/api/admin/import-backup", { method: "POST", body: JSON.stringify(parsed) });
      toast("Backup restored successfully!");
      loadTab("dashboard");
    } catch (err) {
      toast("Restore failed: " + err.message, "error");
    } finally {
      input.value = "";
    }
  };

  // ---------- DOWNLOADS & FORMS ----------
  async function renderDownloads(mount) {
    const list = await api("/api/admin/downloads");
    mount.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3>Upload Syllabus, Timetable or Form</h3></div>
        <form id="dl-form">
          <div class="form-grid">
            <div class="form-group"><label>Title *</label><input class="input" name="title" required placeholder="e.g., Class 10 Exam Timetable" /></div>
            <div class="form-group"><label>Category</label><input class="input" name="category" value="Circular" placeholder="Syllabus / Timetable / Form / Circular" /></div>
            <div class="form-group full"><label>File URL or Upload PDF/Image *</label>
              <div style="display:flex;gap:8px;">
                <input class="input" name="file_url" id="dl-file-url" required placeholder="Upload file or paste URL" />
                <input type="file" id="dl-file-input" style="display:none;" accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.txt" />
                <button type="button" class="btn btn-light btn-sm" id="dl-up-btn">Upload</button>
              </div>
            </div>
            <div class="form-group full"><label>Short Description</label><input class="input" name="description" /></div>
          </div>
          <button type="submit" class="btn btn-accent">Publish Download</button>
        </form>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>Published Downloads (${list.length})</h3></div>
        <div class="table-wrap"><table><thead><tr><th>Title</th><th>Category</th><th>File</th><th>Actions</th></tr></thead><tbody>
          ${list.map((d) => `<tr><td><strong>${esc(d.title)}</strong></td><td><span class="pill">${esc(d.category)}</span></td><td><a href="${esc(d.file_url)}" target="_blank">Open</a></td><td><button class="btn btn-danger btn-sm" onclick="window.__del('downloads',${d.id})">Delete</button></td></tr>`).join("") || '<tr><td colspan="4" style="text-align:center;color:#64748b;">No downloads added yet.</td></tr>'}
        </tbody></table></div>
      </div>
    `;
    document.getElementById("dl-up-btn").onclick = () => document.getElementById("dl-file-input").click();
    document.getElementById("dl-file-input").onchange = async function () {
      try { document.getElementById("dl-file-url").value = await uploadFile(this); toast("File uploaded!"); } catch (e) { toast(e.message, "error"); }
    };
    document.getElementById("dl-form").onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        await api("/api/admin/downloads", { method: "POST", body: JSON.stringify({ title: f.title.value.trim(), category: f.category.value.trim(), file_url: f.file_url.value.trim(), description: f.description.value.trim() }) });
        toast("Download published!");
        renderDownloads(mount);
      } catch (err) { toast(err.message, "error"); }
    };
  }

  // ---------- SCHOOL FAQS ----------
  async function renderFaqs(mount) {
    const list = await api("/api/admin/faqs");
    mount.innerHTML = `
      <div class="panel">
        <div class="panel-head"><h3>Add Frequently Asked Question</h3></div>
        <form id="faq-form">
          <div class="form-grid">
            <div class="form-group full"><label>Question *</label><input class="input" name="question" required /></div>
            <div class="form-group full"><label>Answer *</label><textarea name="answer" rows="3" required></textarea></div>
            <div class="form-group"><label>Display Order</label><input class="input" type="number" name="display_order" value="10" /></div>
          </div>
          <button type="submit" class="btn btn-accent">Add FAQ</button>
        </form>
      </div>
      <div class="panel">
        <div class="panel-head"><h3>FAQs (${list.length})</h3></div>
        <div class="table-wrap"><table><thead><tr><th>Question &amp; Answer</th><th>Order</th><th>Actions</th></tr></thead><tbody>
          ${list.map((q) => `<tr><td><strong>${esc(q.question)}</strong><div style="font-size:.82rem;color:#64748b;margin-top:4px;">${esc(q.answer)}</div></td><td>${q.display_order}</td><td><button class="btn btn-danger btn-sm" onclick="window.__del('faqs',${q.id})">Delete</button></td></tr>`).join("")}
        </tbody></table></div>
      </div>
    `;
    document.getElementById("faq-form").onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        await api("/api/admin/faqs", { method: "POST", body: JSON.stringify({ question: f.question.value.trim(), answer: f.answer.value.trim(), display_order: parseInt(f.display_order.value || "10", 10) }) });
        toast("FAQ added!");
        renderFaqs(mount);
      } catch (err) { toast(err.message, "error"); }
    };
  }

  // ---------- 10. SECURITY ----------
  function renderSecurity(mount) {
    mount.innerHTML = `
      <div class="panel" style="max-width:560px;">
        <div class="panel-head"><h3>Change Admin Username &amp; Password</h3></div>
        <p style="font-size:.88rem;color:#64748b;margin-top:0;">Change the default password (<code>Admin@PMSHRI2026</code>) right away to keep your school portal secure.</p>
        <form id="sec-form">
          <div class="form-group"><label>New Display Name (optional)</label><input class="input" name="full_name" placeholder="School Administrator" /></div>
          <div class="form-group"><label>New Username (optional)</label><input class="input" name="new_username" /></div>
          <div class="form-group"><label>Current Password *</label><input class="input" type="password" name="current_password" required /></div>
          <div class="form-group"><label>New Password * (min 6 chars)</label><input class="input" type="password" name="new_password" required minlength="6" /></div>
          <button type="submit" class="btn btn-primary">Update Credentials</button>
        </form>
      </div>
    `;
    document.getElementById("sec-form").onsubmit = async (e) => {
      e.preventDefault();
      const f = e.target;
      try {
        await api("/api/admin/change-password", {
          method: "POST",
          body: JSON.stringify({ full_name: f.full_name.value.trim(), new_username: f.new_username.value.trim(), current_password: f.current_password.value, new_password: f.new_password.value }),
        });
        toast("Credentials updated!");
        f.reset();
      } catch (err) { toast(err.message, "error"); }
    };
  }

  window.__applyTheme = (p, a) => {
    const f = document.getElementById("settings-form");
    if (!f) return;
    f.theme_primary.value = p;
    f.theme_accent.value = a;
    toast("Preset selected! Click Save All Settings to apply.");
  };
  window.__goTab = (t) => loadTab(t);
  window.__del = async (table, id) => {
    if (!confirm("Delete this item? This cannot be undone.")) return;
    try { await api(`/api/admin/${table}/${id}`, { method: "DELETE" }); toast("Deleted."); loadTab(currentTab); }
    catch (err) { toast(err.message, "error"); }
  };


  // ---------- V25: CLEAR / REMOVE IMAGE FIELD HELPER + UPLOADED MEDIA LIBRARY ----------
  window.__clearImgField = (inputId, defaultVal = "", previewImgId = "") => {
    const el = document.getElementById(inputId);
    if (!el) return;
    el.value = defaultVal;
    el.dispatchEvent(new Event("input", { bubbles: true }));
    el.dispatchEvent(new Event("change", { bubbles: true }));
    if (previewImgId) {
      const img = document.getElementById(previewImgId);
      if (img) img.src = defaultVal || "/images/school-emblem.svg";
    }
    toast(defaultVal ? "Reset to default image — click Save to apply!" : "Image removed from field — click Save to apply!");
  };

  async function renderMediaLibrary(mount) {
    const data = await api("/api/admin/uploads");
    const files = data.uploads || [];
    const totalKb = files.reduce((s, f) => s + (f.size_kb || 0), 0);

    mount.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <div>
            <h3>Uploaded Images &amp; Media Manager (${files.length} files &bull; ${(totalKb / 1024).toFixed(2)} MB)</h3>
            <p style="margin:4px 0 0;font-size:.84rem;color:#64748b;">View every image uploaded anywhere on your website. Clicking <strong>Remove &amp; Delete</strong> deletes the file permanently and automatically clears it from every page, banner, slideshow, facility, club, or gallery that used it.</p>
          </div>
          <button type="button" class="btn btn-light btn-sm" id="media-lib-refresh">Refresh List</button>
        </div>
        ${files.length ? `
          <div class="media-lib-grid">
            ${files.map((f) => `
              <div class="media-lib-card">
                ${f.is_image
                  ? `<img class="media-lib-thumb" src="${esc(f.url)}" alt="${esc(f.filename)}" loading="lazy" />`
                  : `<div class="media-lib-thumb" style="display:flex;align-items:center;justify-content:center;font-weight:800;color:#475569;font-size:.9rem;">FILE (${esc(f.filename.split(".").pop().toUpperCase())})</div>`}
                <div class="media-lib-body">
                  <div style="font-size:.82rem;font-weight:700;color:#0b223d;word-break:break-all;">${esc(f.filename)}</div>
                  <div style="font-size:.76rem;color:#64748b;">${f.size_kb} KB &bull; ${esc(f.modified)}</div>
                  <div style="font-size:.75rem;color:#0369a1;background:#f0f9ff;padding:5px 8px;border-radius:8px;min-height:28px;">
                    ${f.used_in && f.used_in.length
                      ? `<strong>Used in:</strong> ${f.used_in.map((u) => esc(u)).join(", ")}`
                      : `<span style="color:#64748b;">Not currently linked on any page</span>`}
                  </div>
                  <div style="display:flex;gap:6px;margin-top:auto;padding-top:6px;">
                    <a href="${esc(f.url)}" target="_blank" class="btn btn-light btn-sm" style="flex:1;text-align:center;">View</a>
                    <button type="button" class="btn btn-danger btn-sm" style="flex:1;" data-del-upload="${esc(f.filename)}">Remove &amp; Delete</button>
                  </div>
                </div>
              </div>`).join("")}
          </div>` : `<div style="text-align:center;padding:36px 12px;color:#64748b;">No uploaded files yet. Upload photos via Gallery, Homepage, Facilities, Clubs, Achievements, or Visual Page Studio.</div>`}
      </div>
    `;

    document.getElementById("media-lib-refresh").onclick = () => renderMediaLibrary(mount);
    mount.querySelectorAll("[data-del-upload]").forEach((btn) => {
      btn.onclick = async () => {
        const fname = btn.dataset.delUpload;
        if (!confirm(`Permanently delete "${fname}" and remove it from every website page using it?`)) return;
        const res = await api(`/api/admin/uploads/${encodeURIComponent(fname)}`, { method: "DELETE" });
        toast(`Deleted ${fname} (cleared ${res.cleared_refs || 0} page reference(s))!`);
        renderMediaLibrary(mount);
      };
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    document.querySelectorAll(".side-btn[data-tab]").forEach((btn) => btn.addEventListener("click", () => loadTab(btn.dataset.tab)));
    const sb = document.getElementById("sidebar");
    const bd = document.getElementById("sidebar-backdrop");
    document.getElementById("mobile-menu-btn").onclick = () => { sb.classList.toggle("open"); bd?.classList.toggle("open"); };
    bd?.addEventListener("click", () => { sb.classList.remove("open"); bd.classList.remove("open"); });
    document.getElementById("logout-btn").onclick = async () => {
      try {
        await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin" });
      } catch (e) {
        console.warn("Logout request warning:", e);
      } finally {
        const lf = document.getElementById("login-form");
        if (lf) lf.reset();
        const le = document.getElementById("login-error");
        if (le) le.textContent = "";
        currentTab = "dashboard";
        showLogin();
        toast("Logged out successfully.");
      }
    };
    document.getElementById("login-form").onsubmit = async (e) => {
      e.preventDefault();
      const errBox = document.getElementById("login-error");
      errBox.textContent = "";
      try {
        const res = await fetch("/api/auth/login", {
          credentials: "same-origin",
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: e.target.username.value.trim(), password: e.target.password.value }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Login failed");
        showApp(data.user);
      } catch (err) { errBox.textContent = err.message; }
    };
    try {
      const me = await fetch("/api/auth/me", { credentials: "same-origin", cache: "no-store" }).then((r) => r.json());
      if (me.authenticated) showApp(me.user);
      else showLogin();
    } catch { showLogin(); }
  });

  // ---------- LABS, CLUBS & SIMULATIONS MANAGER ----------
  async function renderLabsManager(mount) {
    const [depts, sims] = await Promise.all([
      api("/api/admin/departments"),
      api("/api/admin/simulations"),
    ]);
    const deptOpts = depts.map((d) => `<option value="${esc(d.slug)}">${esc(d.name)}</option>`).join("");

    mount.innerHTML = `
      <div class="panel">
        <div class="panel-head">
          <h3>Add / Edit Additional Simulation for Any Department</h3>
          <a class="btn btn-primary btn-sm" href="/labs.html" target="_blank">Open Live Labs Hub &rarr;</a>
        </div>
        <form id="sim-form">
          <input type="hidden" name="id" />
          <div class="form-grid">
            <div class="form-group"><label>Department / Club *</label><select class="input" name="department_slug" required>${deptOpts}</select></div>
            <div class="form-group"><label>Simulation Title *</label><input class="input" name="title" required placeholder="e.g., Pendulum Motion Lab" /></div>
            <div class="form-group"><label>Simulation Type</label>
              <select class="input" name="sim_type" id="sim-type-sel">
                <option value="embed">External Embed URL (PhET, Falstad, Web Sim)</option>
                <option value="custom_html">Custom Offline HTML/JS Code</option>
                <option value="builtin">Built-in Offline Simulator</option>
              </select>
            </div>
            <div class="form-group"><label>Class Level</label><input class="input" name="class_level" value="Classes 6–10" /></div>
            <div class="form-group"><label>Difficulty / Tag</label><input class="input" name="difficulty" value="Interactive" /></div>
            <div class="form-group"><label>Display Order</label><input class="input" type="number" name="display_order" value="10" /></div>
            <div class="form-group full"><label>Description</label><input class="input" name="description" placeholder="Short student instruction for this simulation" /></div>
            <div class="form-group full" id="sim-embed-wrap"><label>Embed URL (for External Embed type)</label><input class="input" name="embed_url" placeholder="https://phet.colorado.edu/sims/html/..." /></div>
            <div class="form-group full" id="sim-key-wrap" style="display:none;"><label>Built-in Key (ohms-law, pendulum-3d, ph-scale, atom-3d, cell-explorer, dna-3d, resistor-led, servo-pwm, logic-binary, sorting-3d, perceptron, nn-flow, quadratic-graph, geometry-3d, solar-3d, svym-quiz)</label><input class="input" name="sim_key" /></div>
            <div class="form-group full" id="sim-html-wrap" style="display:none;"><label>Custom Offline HTML/JS Code (runs safely offline inside iframe)</label><textarea class="input" name="custom_html" rows="6" placeholder="<!DOCTYPE html><html>..."></textarea></div>
            <div class="form-group full checkbox-row"><label><input type="checkbox" name="is_active" checked /> Active (visible on /labs.html)</label></div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="submit" class="btn btn-accent">Save Simulation</button>
            <button type="button" class="btn btn-light" id="sim-reset-btn">Clear Form</button>
          </div>
        </form>
      </div>

      <div class="panel">
        <div class="panel-head"><h3>All Simulations (${sims.length})</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Department</th><th>Simulation Title</th><th>Type</th><th>Class</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              ${sims.map((s) => `
                <tr>
                  <td><strong>${esc(s.department_slug)}</strong></td>
                  <td>${esc(s.title)}</td>
                  <td>${esc(s.sim_type)}</td>
                  <td>${esc(s.class_level)}</td>
                  <td>${s.is_active ? '<span class="badge ok">Active</span>' : '<span class="badge">Hidden</span>'}</td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-light btn-sm" data-edit-sim="${s.id}">Edit</button>
                    <button type="button" class="btn btn-danger btn-sm" data-del-sim="${s.id}">Delete</button>
                  </td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel">
        <div class="panel-head"><h3>Edit / Add Department &amp; Club Content (${depts.length})</h3></div>
        <form id="dept-form">
          <input type="hidden" name="id" />
          <div class="form-grid">
            <div class="form-group"><label>Department Name *</label><input class="input" name="name" required placeholder="e.g., Robotics Club" /></div>
            <div class="form-group"><label>Slug (unique ID) *</label><input class="input" name="slug" required placeholder="e.g., robotics-club" /></div>
            <div class="form-group"><label>Category</label><input class="input" name="category" value="Science Department" /></div>
            <div class="form-group"><label>Tagline</label><input class="input" name="tagline" /></div>
            <div class="form-group"><label>Teacher In-charge</label><input class="input" name="teacher_in_charge" value="[Assign Teacher]" /></div>
            <div class="form-group"><label>Room / Location</label><input class="input" name="room_location" /></div>
            <div class="form-group"><label>Accent Color</label><input class="input" type="color" name="color" value="#102a56" style="height:40px;padding:4px;" /></div>
            <div class="form-group"><label>Icon</label>
              <select class="input" name="icon">
                <option value="flask">Flask (Chemistry)</option><option value="bolt">Bolt (Physics)</option><option value="leaf">Leaf (Biology)</option>
                <option value="cpu">CPU (ATL)</option><option value="monitor">Monitor (Computer)</option><option value="sparkles">Sparkles (AI)</option>
                <option value="compass">Compass (Maths)</option><option value="globe">Globe (Eco)</option><option value="book">Book (Kannada)</option>
              </select>
            </div>
            <div class="form-group full"><label>Overview</label><textarea class="input" name="overview" rows="2"></textarea></div>
            <div class="form-group full"><label>Key Activities</label><textarea class="input" name="activities" rows="2"></textarea></div>
            <div class="form-group"><label>Display Order</label><input class="input" type="number" name="display_order" value="10" /></div>
          </div>
          <div style="display:flex;gap:10px;flex-wrap:wrap;">
            <button type="submit" class="btn btn-primary">Save Department / Club</button>
            <button type="button" class="btn btn-light" id="dept-reset-btn">Clear Form</button>
          </div>
        </form>
        <div class="table-wrap" style="margin-top:16px;">
          <table>
            <thead><tr><th>Name</th><th>Slug</th><th>Category</th><th>In-charge</th><th>Actions</th></tr></thead>
            <tbody>
              ${depts.map((d) => `
                <tr>
                  <td><strong>${esc(d.name)}</strong></td>
                  <td><code>${esc(d.slug)}</code></td>
                  <td>${esc(d.category)}</td>
                  <td>${esc(d.teacher_in_charge)}</td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-light btn-sm" data-edit-dept="${d.id}">Edit</button>
                    <button type="button" class="btn btn-danger btn-sm" data-del-dept="${d.id}">Delete</button>
                  </td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>
    `;

    const simForm = document.getElementById("sim-form");
    const syncSimType = () => {
      const t = simForm.sim_type.value;
      document.getElementById("sim-embed-wrap").style.display = t === "embed" ? "" : "none";
      document.getElementById("sim-html-wrap").style.display = t === "custom_html" ? "" : "none";
      document.getElementById("sim-key-wrap").style.display = t === "builtin" ? "" : "none";
    };
    simForm.sim_type.onchange = syncSimType;
    syncSimType();

    document.getElementById("sim-reset-btn").onclick = () => { simForm.reset(); simForm.id.value = ""; simForm.is_active.checked = true; syncSimType(); };
    simForm.onsubmit = async (e) => {
      e.preventDefault();
      const id = simForm.id.value;
      const body = {
        department_slug: simForm.department_slug.value,
        title: simForm.title.value,
        sim_type: simForm.sim_type.value,
        sim_key: simForm.sim_key.value,
        embed_url: simForm.embed_url.value,
        custom_html: simForm.custom_html.value,
        class_level: simForm.class_level.value,
        difficulty: simForm.difficulty.value,
        description: simForm.description.value,
        display_order: Number(simForm.display_order.value || 10),
        is_active: simForm.is_active.checked,
      };
      try {
        await api(id ? `/api/admin/simulations/${id}` : "/api/admin/simulations", { method: id ? "PUT" : "POST", body: JSON.stringify(body) });
        toast(id ? "Simulation updated!" : "Simulation added!");
        renderLabsManager(mount);
      } catch (err) { toast(err.message, "error"); }
    };

    mount.querySelectorAll("[data-edit-sim]").forEach((btn) => {
      btn.onclick = () => {
        const s = sims.find((x) => x.id === Number(btn.dataset.editSim));
        if (!s) return;
        ["id","department_slug","title","sim_type","sim_key","embed_url","custom_html","class_level","difficulty","description","display_order"].forEach((k) => { if (simForm[k]) simForm[k].value = s[k] ?? ""; });
        simForm.is_active.checked = !!s.is_active;
        syncSimType();
        simForm.scrollIntoView({ behavior: "smooth" });
      };
    });
    mount.querySelectorAll("[data-del-sim]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("Delete this simulation?")) return;
        await api(`/api/admin/simulations/${btn.dataset.delSim}`, { method: "DELETE" });
        toast("Simulation deleted.");
        renderLabsManager(mount);
      };
    });

    const deptForm = document.getElementById("dept-form");
    document.getElementById("dept-reset-btn").onclick = () => { deptForm.reset(); deptForm.id.value = ""; deptForm.slug.readOnly = false; };
    deptForm.onsubmit = async (e) => {
      e.preventDefault();
      const id = deptForm.id.value;
      const body = {
        name: deptForm.name.value,
        slug: deptForm.slug.value,
        category: deptForm.category.value,
        tagline: deptForm.tagline.value,
        teacher_in_charge: deptForm.teacher_in_charge.value,
        room_location: deptForm.room_location.value,
        color: deptForm.color.value,
        icon: deptForm.icon.value,
        overview: deptForm.overview.value,
        activities: deptForm.activities.value,
        display_order: Number(deptForm.display_order.value || 10),
      };
      try {
        await api(id ? `/api/admin/departments/${id}` : "/api/admin/departments", { method: id ? "PUT" : "POST", body: JSON.stringify(body) });
        toast(id ? "Department updated!" : "Department added!");
        renderLabsManager(mount);
      } catch (err) { toast(err.message, "error"); }
    };
    mount.querySelectorAll("[data-edit-dept]").forEach((btn) => {
      btn.onclick = () => {
        const d = depts.find((x) => x.id === Number(btn.dataset.editDept));
        if (!d) return;
        ["id","name","slug","category","tagline","teacher_in_charge","room_location","color","icon","overview","activities","display_order"].forEach((k) => { if (deptForm[k]) deptForm[k].value = d[k] ?? ""; });
        deptForm.slug.readOnly = true;
        deptForm.scrollIntoView({ behavior: "smooth" });
      };
    });
    mount.querySelectorAll("[data-del-dept]").forEach((btn) => {
      btn.onclick = async () => {
        if (!confirm("Delete this department?")) return;
        await api(`/api/admin/departments/${btn.dataset.delDept}`, { method: "DELETE" });
        toast("Department deleted.");
        renderLabsManager(mount);
      };
    });
  }


  // ---------- V16: SSLC RESULTS & STUDENT STRENGTH MANAGER ----------
  async function renderResultsManager(mount) {
    const [sslcRows, strRows] = await Promise.all([
      api("/api/admin/sslc-results"),
      api("/api/admin/student-strength"),
    ]);
    const totBoys = strRows.reduce((a, r) => a + Number(r.boys || 0), 0);
    const totGirls = strRows.reduce((a, r) => a + Number(r.girls || 0), 0);

    mount.innerHTML = `
      <div class="panel">
        <div class="panel-header"><h3>Previous SSLC (Class 10) Results</h3></div>
        <form id="sslc-form" class="form-grid" style="margin-bottom:18px;">
          <input type="hidden" name="id" />
          <div class="form-group"><label>Academic Year *</label><input class="input" name="academic_year" placeholder="2025–26" required /></div>
          <div class="form-group"><label>Students Appeared</label><input class="input" type="number" name="appeared" value="80" /></div>
          <div class="form-group"><label>Students Passed</label><input class="input" type="number" name="passed" value="78" /></div>
          <div class="form-group"><label>Pass % (auto if blank)</label><input class="input" name="pass_percent" placeholder="97.5%" /></div>
          <div class="form-group"><label>Distinctions</label><input class="input" type="number" name="distinctions" value="20" /></div>
          <div class="form-group"><label>First Class</label><input class="input" type="number" name="first_class" value="40" /></div>
          <div class="form-group full"><label>Toppers / Highlights</label><input class="input" name="topper_info" placeholder="School topper name, score, or district highlight" /></div>
          <div class="form-group"><label>Display Order</label><input class="input" type="number" name="display_order" value="1" /></div>
          <div class="form-group full" style="display:flex;gap:10px;">
            <button type="submit" class="btn btn-primary">Save SSLC Result</button>
            <button type="button" class="btn btn-light" id="sslc-reset">Clear</button>
          </div>
        </form>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Year</th><th>Appeared</th><th>Passed</th><th>Pass %</th><th>Distinction</th><th>First Class</th><th>Highlights</th><th>Actions</th></tr></thead>
            <tbody>
              ${sslcRows.map((r) => `
                <tr>
                  <td><strong>${esc(r.academic_year)}</strong></td>
                  <td>${r.appeared}</td><td>${r.passed}</td><td><strong>${esc(r.pass_percent)}</strong></td>
                  <td>${r.distinctions}</td><td>${r.first_class}</td><td style="font-size:.82rem;">${esc(r.topper_info || "")}</td>
                  <td>
                    <button type="button" class="btn btn-light btn-sm" data-edit-sslc="${r.id}">Edit</button>
                    <button type="button" class="btn btn-danger btn-sm" data-del-sslc="${r.id}">Delete</button>
                  </td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>

      <div class="panel" style="margin-top:20px;">
        <div class="panel-header"><h3>Class-Wise Student Strength (Total: ${totBoys + totGirls} &bull; Boys: ${totBoys} &bull; Girls: ${totGirls})</h3></div>
        <form id="str-form" class="form-grid" style="margin-bottom:18px;">
          <input type="hidden" name="id" />
          <div class="form-group"><label>Class Name *</label><input class="input" name="class_name" placeholder="Class 6" required /></div>
          <div class="form-group"><label>Sections</label><input class="input" type="number" name="sections" value="2" /></div>
          <div class="form-group"><label>Boys</label><input class="input" type="number" name="boys" value="40" /></div>
          <div class="form-group"><label>Girls</label><input class="input" type="number" name="girls" value="40" /></div>
          <div class="form-group"><label>Display Order</label><input class="input" type="number" name="display_order" value="1" /></div>
          <div class="form-group full" style="display:flex;gap:10px;">
            <button type="submit" class="btn btn-primary">Save Class Strength</button>
            <button type="button" class="btn btn-light" id="str-reset">Clear</button>
          </div>
        </form>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Class</th><th>Sections</th><th>Boys</th><th>Girls</th><th>Total</th><th>Actions</th></tr></thead>
            <tbody>
              ${strRows.map((r) => `
                <tr>
                  <td><strong>${esc(r.class_name)}</strong></td><td>${r.sections}</td>
                  <td>${r.boys}</td><td>${r.girls}</td><td><strong>${Number(r.boys) + Number(r.girls)}</strong></td>
                  <td>
                    <button type="button" class="btn btn-light btn-sm" data-edit-str="${r.id}">Edit</button>
                    <button type="button" class="btn btn-danger btn-sm" data-del-str="${r.id}">Delete</button>
                  </td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>`;

    const sslcForm = document.getElementById("sslc-form");
    document.getElementById("sslc-reset").onclick = () => { sslcForm.reset(); sslcForm.id.value = ""; };
    sslcForm.onsubmit = async (e) => {
      e.preventDefault();
      const id = sslcForm.id.value;
      const body = Object.fromEntries(new FormData(sslcForm).entries());
      try {
        await api(id ? `/api/admin/sslc-results/${id}` : "/api/admin/sslc-results", { method: id ? "PUT" : "POST", body: JSON.stringify(body) });
        toast("SSLC result saved!"); renderResultsManager(mount);
      } catch (err) { toast(err.message, "error"); }
    };
    mount.querySelectorAll("[data-edit-sslc]").forEach((b) => {
      b.onclick = () => {
        const r = sslcRows.find((x) => x.id === Number(b.dataset.editSslc));
        if (!r) return;
        ["id","academic_year","appeared","passed","pass_percent","distinctions","first_class","topper_info","display_order"].forEach((k) => { if (sslcForm[k]) sslcForm[k].value = r[k] ?? ""; });
        sslcForm.scrollIntoView({ behavior: "smooth" });
      };
    });
    mount.querySelectorAll("[data-del-sslc]").forEach((b) => {
      b.onclick = async () => { if (!confirm("Delete this SSLC year?")) return; await api(`/api/admin/sslc-results/${b.dataset.delSslc}`, { method: "DELETE" }); toast("Deleted."); renderResultsManager(mount); };
    });

    const strForm = document.getElementById("str-form");
    document.getElementById("str-reset").onclick = () => { strForm.reset(); strForm.id.value = ""; };
    strForm.onsubmit = async (e) => {
      e.preventDefault();
      const id = strForm.id.value;
      const body = Object.fromEntries(new FormData(strForm).entries());
      try {
        await api(id ? `/api/admin/student-strength/${id}` : "/api/admin/student-strength", { method: id ? "PUT" : "POST", body: JSON.stringify(body) });
        toast("Class strength saved!"); renderResultsManager(mount);
      } catch (err) { toast(err.message, "error"); }
    };
    mount.querySelectorAll("[data-edit-str]").forEach((b) => {
      b.onclick = () => {
        const r = strRows.find((x) => x.id === Number(b.dataset.editStr));
        if (!r) return;
        ["id","class_name","sections","boys","girls","display_order"].forEach((k) => { if (strForm[k]) strForm[k].value = r[k] ?? ""; });
        strForm.scrollIntoView({ behavior: "smooth" });
      };
    });
    mount.querySelectorAll("[data-del-str]").forEach((b) => {
      b.onclick = async () => { if (!confirm("Delete this class strength row?")) return; await api(`/api/admin/student-strength/${b.dataset.delStr}`, { method: "DELETE" }); toast("Deleted."); renderResultsManager(mount); };
    });
  }

  // ---------- V16: STUDENT FACILITIES & WELFARE MANAGER ----------
  async function renderFacilitiesManager(mount) {
    const rows = await api("/api/admin/facilities");
    mount.innerHTML = `
      <div class="panel">
        <div class="panel-header"><h3>Add / Edit Student Facility (Textbooks, Shoes, Uniforms, Milk, Egg &amp; Banana, Mid-Day Meals)</h3></div>
        <form id="fac-form" class="form-grid" style="margin-bottom:18px;">
          <input type="hidden" name="id" />
          <div class="form-group"><label>Facility Title *</label><input class="input" name="title" placeholder="e.g., Free Textbooks & Notebooks" required /></div>
          <div class="form-group"><label>Category</label>
            <select class="input" name="category">
              <option value="Welfare">Welfare (Books / Shoes / Uniforms)</option>
              <option value="Nutrition">Nutrition (Milk / Egg &amp; Banana / Mid-Day Meals)</option>
              <option value="Hostels">Hostels (Boys &amp; Girls)</option>
              <option value="Campus">Campus</option>
              <option value="Academic">Academic</option>
            </select>
          </div>
          <div class="form-group"><label>Schedule / Frequency Badge</label><input class="input" name="schedule_badge" placeholder="Daily Hot Lunch / Every Year" /></div>
          <div class="form-group"><label>Vector Icon</label>
            <select class="input" name="icon_key">
              <option value="book">Book (Textbooks)</option>
              <option value="shoe">Shoe (Shoes &amp; Socks)</option>
              <option value="shirt">Uniform (Free Uniforms)</option>
              <option value="milk">Milk (Ksheera Bhagya)</option>
              <option value="nutrition">Nutrition (Egg &amp; Banana)</option>
              <option value="meal">Meal Bowl (Mid-Day Meals)</option>
              <option value="water">Water (RO Drinking Water)</option>
              <option value="lab">Lab (Smart Classroom / ATL)</option>
              <option value="hostel">Hostel (Boys &amp; Girls Hostel)</option>
            </select>
          </div>
          <div class="form-group full"><label>Description *</label><textarea class="textarea" name="description" rows="2" required></textarea></div>
          <div class="form-group full"><label>Key Benefits (separate with | )</label><input class="input" name="highlights" placeholder="100% Free | Quality Checked | Distributed on Time" /></div>
          <div class="form-group"><label>Optional Photo URL</label>
            <div style="display:flex;gap:8px;">
              <input class="input" name="image_url" id="fac-img" placeholder="/uploads/..." />
              <input type="file" id="fac-file" style="display:none;" accept="image/*" />
              <button type="button" class="btn btn-light btn-sm" id="fac-up">Upload</button><button type="button" class="btn btn-remove-img btn-sm" onclick="window.__clearImgField('fac-img')">Remove</button>
            </div>
          </div>
          <div class="form-group"><label>Display Order</label><input class="input" type="number" name="display_order" value="1" /></div>
          <div class="form-group full" style="display:flex;gap:10px;">
            <button type="submit" class="btn btn-primary">Save Facility</button>
            <button type="button" class="btn btn-light" id="fac-reset">Clear</button>
          </div>
        </form>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Category</th><th>Badge</th><th>Actions</th></tr></thead>
            <tbody>
              ${rows.map((r) => `
                <tr>
                  <td><strong>${esc(r.title)}</strong></td><td>${esc(r.category)}</td><td>${esc(r.schedule_badge || "")}</td>
                  <td>
                    <button type="button" class="btn btn-light btn-sm" data-edit-fac="${r.id}">Edit</button>
                    <button type="button" class="btn btn-danger btn-sm" data-del-fac="${r.id}">Delete</button>
                  </td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
    const form = document.getElementById("fac-form");
    document.getElementById("fac-reset").onclick = () => { form.reset(); form.id.value = ""; };
    document.getElementById("fac-up").onclick = () => document.getElementById("fac-file").click();
    document.getElementById("fac-file").onchange = async function () {
      if (!this.files[0]) return;
      try { document.getElementById("fac-img").value = await uploadFile(this); toast("Facility photo uploaded!"); } catch (e) { toast(e.message, "error"); }
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const id = form.id.value;
      const body = Object.fromEntries(new FormData(form).entries());
      try {
        await api(id ? `/api/admin/facilities/${id}` : "/api/admin/facilities", { method: id ? "PUT" : "POST", body: JSON.stringify(body) });
        toast("Facility saved!"); renderFacilitiesManager(mount);
      } catch (err) { toast(err.message, "error"); }
    };
    mount.querySelectorAll("[data-edit-fac]").forEach((b) => {
      b.onclick = () => {
        const r = rows.find((x) => x.id === Number(b.dataset.editFac));
        if (!r) return;
        ["id","title","category","schedule_badge","icon_key","description","highlights","image_url","display_order"].forEach((k) => { if (form[k]) form[k].value = r[k] ?? ""; });
        form.scrollIntoView({ behavior: "smooth" });
      };
    });
    mount.querySelectorAll("[data-del-fac]").forEach((b) => {
      b.onclick = async () => { if (!confirm("Delete this facility?")) return; await api(`/api/admin/facilities/${b.dataset.delFac}`, { method: "DELETE" }); toast("Deleted."); renderFacilitiesManager(mount); };
    });
  }

  // ---------- V16: SCHOOL CLUBS MANAGER ----------
  async function renderClubsManager(mount) {
    const rows = await api("/api/admin/clubs");
    mount.innerHTML = `
      <div class="panel">
        <div class="panel-header"><h3>Add / Edit School Club Content</h3></div>
        <form id="club-form" class="form-grid" style="margin-bottom:18px;">
          <input type="hidden" name="id" />
          <div class="form-group"><label>Club Name *</label><input class="input" name="name" placeholder="e.g., C.V. Raman Eco Club" required /></div>
          <div class="form-group"><label>Tagline</label><input class="input" name="tagline" placeholder="Science Spirit & Green Campus" /></div>
          <div class="form-group"><label>Category</label><input class="input" name="category" placeholder="Science / Culture / Sports" value="Co-Curricular" /></div>
          <div class="form-group"><label>Coordinator / Teacher In-Charge</label><input class="input" name="coordinator" placeholder="Teacher Name" /></div>
          <div class="form-group"><label>Meeting Schedule</label><input class="input" name="meeting_schedule" placeholder="Every Saturday • 2:30 PM" /></div>
          <div class="form-group"><label>Club Photo (optional)</label>
            <div style="display:flex;gap:8px;">
              <input class="input" name="image_url" id="club-img" placeholder="/uploads/..." />
              <input type="file" id="club-file" style="display:none;" accept="image/*" />
              <button type="button" class="btn btn-light btn-sm" id="club-up">Upload</button><button type="button" class="btn btn-remove-img btn-sm" onclick="window.__clearImgField('club-img')">Remove</button>
            </div>
          </div>
          <div class="form-group full"><label>About Club / Description *</label><textarea class="textarea" name="description" rows="3" required></textarea></div>
          <div class="form-group full"><label>Key Activities (separate with | )</label><input class="input" name="activities" placeholder="Tree Plantation | Quiz | Exhibitions" /></div>
          <div class="form-group"><label>Display Order</label><input class="input" type="number" name="display_order" value="1" /></div>
          <div class="form-group full" style="display:flex;gap:10px;">
            <button type="submit" class="btn btn-primary">Save Club</button>
            <button type="button" class="btn btn-light" id="club-reset">Clear</button>
          </div>
        </form>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Club Name</th><th>Category</th><th>Coordinator</th><th>Schedule</th><th>Actions</th></tr></thead>
            <tbody>
              ${rows.map((r) => `
                <tr>
                  <td><strong>${esc(r.name)}</strong></td><td>${esc(r.category || "")}</td><td>${esc(r.coordinator || "")}</td><td>${esc(r.meeting_schedule || "")}</td>
                  <td>
                    <button type="button" class="btn btn-light btn-sm" data-edit-club="${r.id}">Edit</button>
                    <button type="button" class="btn btn-danger btn-sm" data-del-club="${r.id}">Delete</button>
                  </td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
    const form = document.getElementById("club-form");
    document.getElementById("club-reset").onclick = () => { form.reset(); form.id.value = ""; };
    document.getElementById("club-up").onclick = () => document.getElementById("club-file").click();
    document.getElementById("club-file").onchange = async function () {
      if (!this.files[0]) return;
      try { document.getElementById("club-img").value = await uploadFile(this); toast("Club photo uploaded!"); } catch (e) { toast(e.message, "error"); }
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const id = form.id.value;
      const body = Object.fromEntries(new FormData(form).entries());
      try {
        await api(id ? `/api/admin/clubs/${id}` : "/api/admin/clubs", { method: id ? "PUT" : "POST", body: JSON.stringify(body) });
        toast("Club saved!"); renderClubsManager(mount);
      } catch (err) { toast(err.message, "error"); }
    };
    mount.querySelectorAll("[data-edit-club]").forEach((b) => {
      b.onclick = () => {
        const r = rows.find((x) => x.id === Number(b.dataset.editClub));
        if (!r) return;
        ["id","name","tagline","category","coordinator","meeting_schedule","description","activities","image_url","display_order"].forEach((k) => { if (form[k]) form[k].value = r[k] ?? ""; });
        form.scrollIntoView({ behavior: "smooth" });
      };
    });
    mount.querySelectorAll("[data-del-club]").forEach((b) => {
      b.onclick = async () => { if (!confirm("Delete this club?")) return; await api(`/api/admin/clubs/${b.dataset.delClub}`, { method: "DELETE" }); toast("Club deleted."); renderClubsManager(mount); };
    });
  }

  // ---------- V16/V18: ACHIEVEMENTS & YEARLY ROADMAP MANAGER ----------
  async function renderAchievementsManager(mount) {
    const [rows, milestones] = await Promise.all([
      api("/api/admin/achievements"),
      api("/api/admin/milestones"),
    ]);
    mount.innerHTML = `
      <div class="panel">
        <div class="panel-header"><h3>Add / Edit School &amp; Student Achievements</h3></div>
        <form id="ach-form" class="form-grid" style="margin-bottom:18px;">
          <input type="hidden" name="id" />
          <div class="form-group"><label>Achievement Title *</label><input class="input" name="title" placeholder="e.g., District Science Exhibition 1st Prize" required /></div>
          <div class="form-group"><label>Category</label>
            <select class="input" name="category">
              <option value="Academics">Academics</option>
              <option value="STEM & ATL">STEM &amp; ATL</option>
              <option value="Sports">Sports</option>
              <option value="Culture & Arts">Culture &amp; Arts</option>
              <option value="School Award">School Award</option>
            </select>
          </div>
          <div class="form-group"><label>Year</label><input class="input" name="year_str" value="2025-26" /></div>
          <div class="form-group"><label>Student / Team Name</label><input class="input" name="student_or_team" placeholder="e.g., Class 9 ATL Team" /></div>
          <div class="form-group full"><label>Description *</label><textarea class="textarea" name="description" rows="2" required></textarea></div>
          <div class="form-group"><label>Photo (optional)</label>
            <div style="display:flex;gap:8px;">
              <input class="input" name="image_url" id="ach-img" placeholder="/uploads/..." />
              <input type="file" id="ach-file" style="display:none;" accept="image/*" />
              <button type="button" class="btn btn-light btn-sm" id="ach-up">Upload</button><button type="button" class="btn btn-remove-img btn-sm" onclick="window.__clearImgField('ach-img')">Remove</button>
            </div>
          </div>
          <div class="form-group"><label>Display Order</label><input class="input" type="number" name="display_order" value="1" /></div>
          <div class="form-group full" style="display:flex;gap:10px;">
            <button type="submit" class="btn btn-primary">Save Achievement</button>
            <button type="button" class="btn btn-light" id="ach-reset">Clear</button>
          </div>
        </form>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Title</th><th>Category</th><th>Year</th><th>Winner / Team</th><th>Actions</th></tr></thead>
            <tbody>
              ${rows.map((r) => `
                <tr>
                  <td><strong>${esc(r.title)}</strong></td><td>${esc(r.category || "")}</td><td>${esc(r.year_str || "")}</td><td>${esc(r.student_or_team || "")}</td>
                  <td>
                    <button type="button" class="btn btn-light btn-sm" data-edit-ach="${r.id}">Edit</button>
                    <button type="button" class="btn btn-danger btn-sm" data-del-ach="${r.id}">Delete</button>
                  </td>
                </tr>`).join("")}
            </tbody>
          </table>
        </div>
      </div>`;
    const form = document.getElementById("ach-form");
    document.getElementById("ach-reset").onclick = () => { form.reset(); form.id.value = ""; };
    document.getElementById("ach-up").onclick = () => document.getElementById("ach-file").click();
    document.getElementById("ach-file").onchange = async function () {
      if (!this.files[0]) return;
      try { document.getElementById("ach-img").value = await uploadFile(this); toast("Achievement photo uploaded!"); } catch (e) { toast(e.message, "error"); }
    };
    form.onsubmit = async (e) => {
      e.preventDefault();
      const id = form.id.value;
      const body = Object.fromEntries(new FormData(form).entries());
      try {
        await api(id ? `/api/admin/achievements/${id}` : "/api/admin/achievements", { method: id ? "PUT" : "POST", body: JSON.stringify(body) });
        toast("Achievement saved!"); renderAchievementsManager(mount);
      } catch (err) { toast(err.message, "error"); }
    };
    mount.querySelectorAll("[data-edit-ach]").forEach((b) => {
      b.onclick = () => {
        const r = rows.find((x) => x.id === Number(b.dataset.editAch));
        if (!r) return;
        ["id","title","category","year_str","student_or_team","description","image_url","display_order"].forEach((k) => { if (form[k]) form[k].value = r[k] ?? ""; });
        form.scrollIntoView({ behavior: "smooth" });
      };
    });
    mount.querySelectorAll("[data-del-ach]").forEach((b) => {
      b.onclick = async () => { if (!confirm("Delete this achievement?")) return; await api(`/api/admin/achievements/${b.dataset.delAch}`, { method: "DELETE" }); toast("Deleted."); renderAchievementsManager(mount); };
    });

    // Append Yearly Achievements Roadmap (2011–Present) Editor
    const rmWrap = document.createElement("div");
    rmWrap.className = "panel";
    rmWrap.style.marginTop = "20px";
    rmWrap.innerHTML = `
      <div class="panel-header"><h3>School Journey &amp; Yearly Achievements Roadmap (Est. 2011 – Present, shown on About Us)</h3></div>
      <form id="rm-form" class="form-grid" style="margin-bottom:18px;">
        <input type="hidden" name="id" />
        <div class="form-group"><label>Year *</label><input class="input" name="year_str" placeholder="2011 or 2025–26" required /></div>
        <div class="form-group"><label>Milestone Title *</label><input class="input" name="title" placeholder="e.g., School Established in 2011" required /></div>
        <div class="form-group"><label>Category</label><input class="input" name="category" placeholder="Established / Academics / Innovation" value="Milestone" /></div>
        <div class="form-group"><label>Display Order</label><input class="input" type="number" name="display_order" value="1" /></div>
        <div class="form-group full"><label>Description *</label><textarea class="textarea" name="description" rows="2" required></textarea></div>
        <div class="form-group full" style="display:flex;gap:10px;">
          <button type="submit" class="btn btn-primary">Save Roadmap Milestone</button>
          <button type="button" class="btn btn-light" id="rm-reset">Clear</button>
        </div>
      </form>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Year</th><th>Milestone</th><th>Category</th><th>Actions</th></tr></thead>
          <tbody>
            ${milestones.map((m) => `
              <tr>
                <td><strong>${esc(m.year_str)}</strong></td><td>${esc(m.title)}</td><td>${esc(m.category || "")}</td>
                <td>
                  <button type="button" class="btn btn-light btn-sm" data-edit-rm="${m.id}">Edit</button>
                  <button type="button" class="btn btn-danger btn-sm" data-del-rm="${m.id}">Delete</button>
                </td>
              </tr>`).join("")}
          </tbody>
        </table>
      </div>`;
    mount.appendChild(rmWrap);

    const rmForm = rmWrap.querySelector("#rm-form");
    rmWrap.querySelector("#rm-reset").onclick = () => { rmForm.reset(); rmForm.id.value = ""; };
    rmForm.onsubmit = async (e) => {
      e.preventDefault();
      const id = rmForm.id.value;
      const body = Object.fromEntries(new FormData(rmForm).entries());
      try {
        await api(id ? `/api/admin/milestones/${id}` : "/api/admin/milestones", { method: id ? "PUT" : "POST", body: JSON.stringify(body) });
        toast("Roadmap milestone saved!"); renderAchievementsManager(mount);
      } catch (err) { toast(err.message, "error"); }
    };
    rmWrap.querySelectorAll("[data-edit-rm]").forEach((b) => {
      b.onclick = () => {
        const m = milestones.find((x) => x.id === Number(b.dataset.editRm));
        if (!m) return;
        ["id","year_str","title","category","description","display_order"].forEach((k) => { if (rmForm[k]) rmForm[k].value = m[k] ?? ""; });
        rmForm.scrollIntoView({ behavior: "smooth" });
      };
    });
    rmWrap.querySelectorAll("[data-del-rm]").forEach((b) => {
      b.onclick = async () => { if (!confirm("Delete this roadmap year?")) return; await api(`/api/admin/milestones/${b.dataset.delRm}`, { method: "DELETE" }); toast("Deleted."); renderAchievementsManager(mount); };
    });
  }

  // V18: Sync browser tab favicon on Admin Panel with uploaded school logo
  fetch("/api/public/bootstrap").then((r) => r.ok ? r.json() : null).then((b) => {
    const logo = b && b.settings && b.settings.logo_url;
    if (!logo) return;
    let link = document.getElementById("dynamic-favicon") || document.querySelector("link[rel~='icon']");
    if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.appendChild(link); }
    link.href = logo;
  }).catch(() => {});



  // ---------- V19: VISUAL PAGE STUDIO (EDIT EVERY EXISTING PAGE + LIVE PC/TABLET/PHONE PREVIEW) ----------
  const STUDIO_PAGES = [
    { key: "home", label: "Home Page", path: "/index.html" },
    { key: "about", label: "About Us (Est. 2011 & Roadmap)", path: "/about.html" },
    { key: "academics", label: "Academics", path: "/academics.html" },
    { key: "labs", label: "Labs & 3D Simulations", path: "/labs.html" },
    { key: "clubs", label: "School Clubs", path: "/clubs.html" },
    { key: "results", label: "SSLC Results & Student Strength", path: "/results.html" },
    { key: "facilities", label: "Student Facilities & Hostels", path: "/facilities.html" },
    { key: "achievements", label: "Achievements & Honors", path: "/achievements.html" },
    { key: "faculty", label: "Faculty & Staff", path: "/faculty.html" },
    { key: "notices", label: "Notices & Circulars", path: "/notices.html" },
    { key: "gallery", label: "Photo Gallery", path: "/gallery.html" },
    { key: "contact", label: "Contact Office", path: "/contact.html" },
  ];

  async function renderPageStudio(mount, selectedKey = "home") {
    const [overridesList, allSections] = await Promise.all([
      api("/api/admin/page-overrides"),
      api("/api/admin/page-sections"),
    ]);
    const pageMeta = STUDIO_PAGES.find((p) => p.key === selectedKey) || STUDIO_PAGES[0];
    const ov = overridesList.find((o) => o.page_key === selectedKey) || {};
    const pageSecs = allSections.filter((s) => s.page_key === selectedKey);

    mount.innerHTML = `
      <div class="studio-split">
        <!-- LEFT: EDITOR CONTROLS -->
        <div class="studio-editor-col" style="display:flex;flex-direction:column;gap:18px;">
          <div class="panel">
            <div class="panel-header" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <h3>1. Choose Page to Edit</h3>
              <a href="${pageMeta.path}" target="_blank" class="btn btn-light btn-sm">Open Live Page &rarr;</a>
            </div>
            <div class="form-group">
              <label>Select Any Existing Website Page</label>
              <select class="input" id="studio-page-select" style="font-weight:700;">
                ${STUDIO_PAGES.map((p) => `<option value="${p.key}" ${p.key === selectedKey ? "selected" : ""}>${esc(p.label)} (${p.path})</option>`).join("")}
              </select>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header"><h3>2. Customize Page Banner / Header (Live Preview)</h3></div>
            <form id="studio-banner-form" class="form-grid">
              <div class="form-group full"><label>Banner Eyebrow / Kicker</label><input class="input" name="banner_kicker" value="${esc(ov.banner_kicker || "")}" placeholder="Leave blank to keep default" /></div>
              <div class="form-group full"><label>Banner Main Headline (H1)</label><input class="input" name="banner_title" value="${esc(ov.banner_title || "")}" placeholder="Leave blank to keep default" /></div>
              <div class="form-group full"><label>Banner Subtitle / Description</label><textarea class="textarea" name="banner_subtitle" rows="2" placeholder="Leave blank to keep default">${esc(ov.banner_subtitle || "")}</textarea></div>
              <div class="form-group full">
                <label>Custom Banner Background Photo (optional)</label>
                <div style="display:flex;gap:8px;">
                  <input class="input" name="banner_image" id="studio-banner-img" value="${esc(ov.banner_image || "")}" placeholder="/uploads/..." />
                  <input type="file" id="studio-banner-file" style="display:none;" accept="image/*" />
                  <button type="button" class="btn btn-light btn-sm" id="studio-banner-up">Upload</button><button type="button" class="btn btn-remove-img btn-sm" onclick="window.__clearImgField('studio-banner-img')">Remove</button>
                </div>
              </div>
              <div class="form-group full" style="display:flex;gap:10px;">
                <button type="submit" class="btn btn-primary">Save Banner Changes</button>
                <button type="button" class="btn btn-light" id="studio-banner-clear">Reset to Default</button>
              </div>
            </form>
          </div>

          <div class="panel">
            <div class="panel-header" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
              <h3>2B. Edit Existing Page Content (All Headings &amp; Paragraphs)</h3>
              <button type="button" class="btn btn-light btn-sm" id="studio-rescan-blocks">Scan Page Text</button>
            </div>
            <p style="margin:0 0 12px;font-size:.83rem;color:#64748b;">Edit any existing heading or paragraph on <strong>${esc(pageMeta.label)}</strong> and watch it update live in the preview on the right.</p>
            <div id="studio-blocks-wrap" style="max-height:360px;overflow-y:auto;padding-right:4px;">
              <div style="color:#64748b;font-size:.85rem;padding:12px 0;">Loading editable text blocks from live preview...</div>
            </div>
            <div style="display:flex;gap:10px;margin-top:12px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary" id="studio-blocks-save">Save All Page Content</button>
              <button type="button" class="btn btn-light" id="studio-blocks-reset">Reset Page Content</button>
            </div>
          </div>

          <div class="panel">
            <div class="panel-header"><h3>3. Add / Edit Custom Section on This Page</h3></div>
            <form id="studio-sec-form" class="form-grid">
              <input type="hidden" name="id" />
              <input type="hidden" name="page_key" value="${esc(selectedKey)}" />
              <div class="form-group">
                <label>Where to Place Section *</label>
                <select class="input" name="placement">
                  <option value="top">Top (Right Below Banner)</option>
                  <option value="middle">Middle (Inside Main Content)</option>
                  <option value="bottom" selected>Bottom (Above Footer)</option>
                </select>
              </div>
              <div class="form-group">
                <label>Section Layout Style *</label>
                <select class="input" name="block_type">
                  <option value="card">Glossy Info Card</option>
                  <option value="split">Image + Text Split Showcase</option>
                  <option value="callout">Dark Navy-Crimson Callout Banner</option>
                  <option value="checklist">Checkmarked Key Points Grid</option>
                </select>
              </div>
              <div class="form-group"><label>Section Eyebrow / Tag</label><input class="input" name="kicker" placeholder="e.g., Special Highlight" /></div>
              <div class="form-group"><label>Order</label><input class="input" type="number" name="display_order" value="10" /></div>
              <div class="form-group full"><label>Section Title *</label><input class="input" name="title" placeholder="Enter section heading..." required /></div>
              <div class="form-group full"><label>Section Content (for Checklist, put one point per line or separate with |)</label><textarea class="textarea" name="body" rows="3" placeholder="Write content here — watch it appear live in the preview!"></textarea></div>
              <div class="form-group full">
                <label>Section Image (auto-optimized for PC, Tablet &amp; Phone)</label>
                <div style="display:flex;gap:8px;">
                  <input class="input" name="image_url" id="studio-sec-img" placeholder="/uploads/..." />
                  <input type="file" id="studio-sec-file" style="display:none;" accept="image/*" />
                  <button type="button" class="btn btn-light btn-sm" id="studio-sec-up">Upload Photo</button><button type="button" class="btn btn-remove-img btn-sm" onclick="window.__clearImgField('studio-sec-img')">Remove</button>
                </div>
              </div>
              <div class="form-group"><label>Optional Button Text</label><input class="input" name="cta_label" placeholder="e.g., Contact Office" /></div>
              <div class="form-group"><label>Optional Button URL</label><input class="input" name="cta_url" placeholder="/contact.html" /></div>
              <div class="form-group full" style="display:flex;gap:10px;">
                <button type="submit" class="btn btn-primary">Save Section to Page</button>
                <button type="button" class="btn btn-light" id="studio-sec-reset">Clear</button>
              </div>
            </form>

            ${pageSecs.length ? `
              <div style="margin-top:18px;">
                <h4 style="margin:0 0 10px;font-size:.9rem;color:#334155;">Custom Sections Added to ${esc(pageMeta.label)} (${pageSecs.length})</h4>
                <div class="table-wrap">
                  <table>
                    <thead><tr><th>Title</th><th>Where</th><th>Style</th><th>Actions</th></tr></thead>
                    <tbody>
                      ${pageSecs.map((s) => `
                        <tr>
                          <td><strong>${esc(s.title)}</strong></td>
                          <td><span class="pill">${esc(s.placement)}</span></td>
                          <td>${esc(s.block_type)}</td>
                          <td>
                            <button type="button" class="btn btn-light btn-sm" data-edit-psec="${s.id}">Edit</button>
                            <button type="button" class="btn btn-danger btn-sm" data-del-psec="${s.id}">Delete</button>
                          </td>
                        </tr>`).join("")}
                    </tbody>
                  </table>
                </div>
              </div>` : `<p style="margin:14px 0 0;font-size:.84rem;color:#64748b;">No custom sections added to this page yet. Use the form above to add one at Top, Middle, or Bottom.</p>`}
          </div>
        </div>

        <!-- RIGHT: LIVE RESPONSIVE PREVIEW IFRAME -->
        <div class="studio-preview-col">
          <div class="studio-preview-bar">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <span>Live Preview: ${esc(pageMeta.label)}</span>
              <span class="studio-hint-pill">Editing Section Highlighted in Gold</span>
            </div>
            <div class="device-bar">
              <button type="button" class="device-btn active" data-dev="desktop">PC</button>
              <button type="button" class="device-btn" data-dev="tablet">Tablet</button>
              <button type="button" class="device-btn" data-dev="mobile">Phone</button>
              <button type="button" class="device-btn" id="studio-reload-btn" title="Reload preview">Reload</button>
            </div>
          </div>
          <div class="preview-frame-shell" id="studio-frame-shell">
            <iframe id="studio-iframe" src="${pageMeta.path}?preview=${Date.now()}" title="Live Page Preview"></iframe>
          </div>
        </div>
      </div>`;

    const iframe = document.getElementById("studio-iframe");
    const shell = document.getElementById("studio-frame-shell");
    const postToPreview = (payload) => {
      try { iframe.contentWindow.postMessage(payload, window.location.origin); } catch (_) {}
    };

    // Page switcher
    document.getElementById("studio-page-select").onchange = function () {
      renderPageStudio(mount, this.value);
    };

    // Device viewport switcher (PC / Tablet / Smartphone)
    mount.querySelectorAll(".device-btn[data-dev]").forEach((btn) => {
      btn.onclick = () => {
        mount.querySelectorAll(".device-btn[data-dev]").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        shell.classList.remove("tablet", "mobile");
        if (btn.dataset.dev === "tablet") shell.classList.add("tablet");
        if (btn.dataset.dev === "mobile") shell.classList.add("mobile");
      };
    });
    document.getElementById("studio-reload-btn").onclick = () => {
      iframe.src = `${pageMeta.path}?preview=${Date.now()}`;
    };

    // Banner live preview & save
    const bForm = document.getElementById("studio-banner-form");
    const pushBannerPreview = () => {
      const fd = Object.fromEntries(new FormData(bForm).entries());
      postToPreview({ type: "STUDIO_PREVIEW_BANNER", override: fd });
    };
    bForm.querySelectorAll("input, textarea").forEach((el) => {
      el.addEventListener("input", pushBannerPreview);
      el.addEventListener("focus", pushBannerPreview);
    });
    document.getElementById("studio-banner-up").onclick = () => document.getElementById("studio-banner-file").click();
    document.getElementById("studio-banner-file").onchange = async function () {
      if (!this.files[0]) return;
      try { document.getElementById("studio-banner-img").value = await uploadFile(this); pushBannerPreview(); toast("Banner photo optimized & uploaded!"); } catch (e) { toast(e.message, "error"); }
    };
    // V25: Existing Page Content Blocks Editor (Live Sync with Preview Iframe)
    let savedBlocksMap = {};
    try { savedBlocksMap = JSON.parse(ov.content_blocks_json || "{}"); } catch (_) { savedBlocksMap = {}; }
    let currentBlocksState = Object.assign({}, savedBlocksMap);

    const requestScan = () => {
      const fr = document.getElementById("studio-preview-iframe");
      if (fr && fr.contentWindow) {
        fr.contentWindow.postMessage({ type: "STUDIO_SCAN_BLOCKS" }, window.location.origin);
      }
    };
    const renderBlocksList = (blocks) => {
      const wrap = document.getElementById("studio-blocks-wrap");
      if (!wrap) return;
      if (!blocks || !blocks.length) {
        wrap.innerHTML = `<div style="color:#64748b;font-size:.84rem;">No static text blocks detected yet. Click "Scan Page Text" once preview finishes loading.</div>`;
        return;
      }
      wrap.innerHTML = blocks.map((b) => {
        const val = (currentBlocksState[b.id] !== undefined && currentBlocksState[b.id] !== "") ? currentBlocksState[b.id] : b.text;
        const isLong = val.length > 75 || b.tag === "p";
        return `
          <div class="studio-block-row">
            <label><span>&lt;${esc(b.tag.toUpperCase())}&gt; Block</span><span style="color:#94a3b8;">${esc(b.id)}</span></label>
            ${isLong
              ? `<textarea class="textarea" rows="2" data-edit-blk="${esc(b.id)}">${esc(val)}</textarea>`
              : `<input class="input" data-edit-blk="${esc(b.id)}" value="${esc(val)}" />`}
          </div>`;
      }).join("");
      wrap.querySelectorAll("[data-edit-blk]").forEach((inp) => {
        inp.oninput = () => {
          const bid = inp.dataset.editBlk;
          currentBlocksState[bid] = inp.value;
          const fr = document.getElementById("studio-preview-iframe");
          if (fr && fr.contentWindow) {
            fr.contentWindow.postMessage({ type: "STUDIO_PREVIEW_CONTENT_BLOCK", blockId: bid, text: inp.value }, window.location.origin);
          }
        };
      });
    };

    if (window.__v25BlocksMsgHandler) window.removeEventListener("message", window.__v25BlocksMsgHandler);
    window.__v25BlocksMsgHandler = (ev) => {
      if (ev.origin !== window.location.origin) return;
      if (ev.data && ev.data.type === "STUDIO_BLOCKS_LIST") {
        renderBlocksList(ev.data.blocks || []);
      }
    };
    window.addEventListener("message", window.__v25BlocksMsgHandler);

    const previewFrame = document.getElementById("studio-preview-iframe");
    if (previewFrame) {
      previewFrame.addEventListener("load", () => { setTimeout(requestScan, 450); setTimeout(requestScan, 1100); });
    }
    document.getElementById("studio-rescan-blocks").onclick = () => requestScan();
    document.getElementById("studio-blocks-save").onclick = async () => {
      await api(`/api/admin/page-overrides/${selectedKey}`, {
        method: "PUT",
        body: JSON.stringify({ content_blocks: currentBlocksState }),
      });
      toast("All edited page content saved!");
      const fr = document.getElementById("studio-preview-iframe");
      if (fr) fr.src = `${pageMeta.path}?preview=${Date.now()}`;
    };
    document.getElementById("studio-blocks-reset").onclick = async () => {
      if (!confirm("Reset all edited text blocks on this page back to default?")) return;
      currentBlocksState = {};
      await api(`/api/admin/page-overrides/${selectedKey}`, {
        method: "PUT",
        body: JSON.stringify({ content_blocks: {} }),
      });
      toast("Page content reset to default!");
      renderPageStudio(mount, selectedKey);
    };

    document.getElementById("studio-banner-clear").onclick = async () => {
      await api(`/api/admin/page-overrides/${selectedKey}`, { method: "PUT", body: JSON.stringify({ banner_kicker: "", banner_title: "", banner_subtitle: "", banner_image: "" }) });
      toast("Banner reset to default.");
      renderPageStudio(mount, selectedKey);
    };
    bForm.onsubmit = async (e) => {
      e.preventDefault();
      const body = Object.fromEntries(new FormData(bForm).entries());
      await api(`/api/admin/page-overrides/${selectedKey}`, { method: "PUT", body: JSON.stringify(body) });
      toast("Page banner saved!");
      iframe.src = `${pageMeta.path}?preview=${Date.now()}`;
    };

    // Custom section live preview & CRUD
    const sForm = document.getElementById("studio-sec-form");
    const pushSecPreview = () => {
      const fd = Object.fromEntries(new FormData(sForm).entries());
      if (fd.title || fd.body) postToPreview({ type: "STUDIO_PREVIEW_SECTION", section: fd });
    };
    sForm.querySelectorAll("input, textarea, select").forEach((el) => {
      el.addEventListener("input", pushSecPreview);
      el.addEventListener("change", pushSecPreview);
    });
    document.getElementById("studio-sec-up").onclick = () => document.getElementById("studio-sec-file").click();
    document.getElementById("studio-sec-file").onchange = async function () {
      if (!this.files[0]) return;
      try { document.getElementById("studio-sec-img").value = await uploadFile(this); pushSecPreview(); toast("Photo optimized & uploaded!"); } catch (e) { toast(e.message, "error"); }
    };
    document.getElementById("studio-sec-reset").onclick = () => { sForm.reset(); sForm.id.value = ""; sForm.page_key.value = selectedKey; };
    sForm.onsubmit = async (e) => {
      e.preventDefault();
      const id = sForm.id.value;
      const body = Object.fromEntries(new FormData(sForm).entries());
      try {
        await api(id ? `/api/admin/page-sections/${id}` : "/api/admin/page-sections", { method: id ? "PUT" : "POST", body: JSON.stringify(body) });
        toast(id ? "Section updated!" : "Section added to page!");
        renderPageStudio(mount, selectedKey);
      } catch (err) { toast(err.message, "error"); }
    };
    mount.querySelectorAll("[data-edit-psec]").forEach((b) => {
      b.onclick = () => {
        const s = pageSecs.find((x) => x.id === Number(b.dataset.editPsec));
        if (!s) return;
        ["id","placement","block_type","kicker","title","body","image_url","cta_label","cta_url","display_order"].forEach((k) => { if (sForm[k]) sForm[k].value = s[k] ?? ""; });
        postToPreview({ type: "STUDIO_HIGHLIGHT_SELECTOR", selector: `[data-custom-sec-id="${s.id}"]` });
        sForm.scrollIntoView({ behavior: "smooth" });
      };
    });
    mount.querySelectorAll("[data-del-psec]").forEach((b) => {
      b.onclick = async () => {
        if (!confirm("Delete this custom section?")) return;
        await api(`/api/admin/page-sections/${b.dataset.delPsec}`, { method: "DELETE" });
        toast("Section removed.");
        renderPageStudio(mount, selectedKey);
      };
    });
  }

})();
