/* ==========================================================================
   PM SHRI Government Adarsha Vidyalaya — Advanced Public JS v4
   • No top blue bar • Zero public Admin links • Static vector icons only
   • Global Ctrl+K Search • Dark Mode • Font Size A-/A/A+ • Back to Top
   ========================================================================== */

(function () {
  "use strict";

  const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = (val === undefined || val === null) ? "" : String(val); };

  // Crisp static inline vector icons (zero SVG animations)
  const SVG_PATHS = {
    cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/>',
    laptop: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M2 20h20"/>',
    award: '<circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
    bell: '<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    flask: '<path d="M9 3h6M10 3v6.5L4.5 19a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9.5V3"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    school: '<path d="m4 6 8-4 8 4"/><path d="m18 10 4 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8l4-2"/><path d="M14 22v-4a2 2 0 0 0-4 0v4"/><path d="M18 5v17"/><path d="M6 5v17"/><circle cx="12" cy="9" r="2"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
    moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
    menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
    chevronDown: '<path d="m6 9 6 6 6-6"/>',
    chevronUp: '<path d="m18 15-6-6-6 6"/>',
    chevronLeft: '<path d="m15 18-6-6 6-6"/>',
    chevronRight: '<path d="m9 18 6-6-6-6"/>',
    arrowRight: '<path d="M5 12h14M13 5l7 7-7 7"/>',
    close: '<path d="M18 6 6 18M6 6l12 12"/>',
    paperclip: '<path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.57a2 2 0 0 1-2.83-2.83l8.49-8.48"/>',
    share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    graduation: '<path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 2 3 3 6 3s6-1 6-3v-5"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>',
    star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  };

  function icon(name, cls = "") {
    const path = SVG_PATHS[name] || SVG_PATHS.school;
    return `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${path}</svg>`;
  }

  let galleryItemsCache = [];
  let lightboxIndex = 0;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function formatDate(d) {
    if (!d) return "";
    const parts = d.split("-");
    if (parts.length === 3) {
      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const m = parseInt(parts[1], 10) - 1;
      return `${parts[2]} ${months[m] || parts[1]} ${parts[0]}`;
    }
    return d;
  }

  async function apiGet(url) {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  function currentPageName() {
    const p = window.location.pathname;
    if (p === "/" || p.endsWith("/index.html") || p === "/home") return "index.html";
    return p.split("/").pop();
  }

  // ---------- Theme & Font Accessibility ----------
  function applySavedPrefs() {
    const savedTheme = localStorage.getItem("pmshri_theme") || "light";
    document.documentElement.setAttribute("data-theme", savedTheme);
    const savedScale = localStorage.getItem("pmshri_font_scale") || "1";
    document.documentElement.style.setProperty("--font-scale", savedScale);
  }
  applySavedPrefs();

  window.__setFontScale = function (scale) {
    localStorage.setItem("pmshri_font_scale", String(scale));
    document.documentElement.style.setProperty("--font-scale", String(scale));
  };

  function toggleTheme() {
    const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("pmshri_theme", next);
    const btn = document.getElementById("theme-toggle-btn");
    if (btn) btn.innerHTML = icon(next === "dark" ? "sun" : "moon");
  }

  // ---------- Scroll Progress, Parallax & Back-to-Top ----------
  function initScrollEnhancements() {
    let bar = document.getElementById("scroll-progress");
    if (!bar) {
      bar = document.createElement("div");
      bar.id = "scroll-progress";
      bar.className = "scroll-progress";
      document.body.prepend(bar);
    }
    let topBtn = document.getElementById("back-to-top");
    if (!topBtn) {
      topBtn = document.createElement("button");
      topBtn.id = "back-to-top";
      topBtn.className = "back-to-top no-print";
      topBtn.setAttribute("aria-label", "Back to top");
      topBtn.innerHTML = icon("chevronUp");
      topBtn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
      document.body.appendChild(topBtn);
    }
    const header = document.querySelector(".site-header");
    const a1 = document.querySelector(".hero-aurora-1");
    const a2 = document.querySelector(".hero-aurora-2");
    window.addEventListener(
      "scroll",
      () => {
        const y = window.scrollY;
        const max = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        bar.style.width = max > 0 ? `${(y / max) * 100}%` : "0%";
        header?.classList.toggle("scrolled", y > 16);
        topBtn.classList.toggle("show", y > 360);
        if (a1 && y < 700) a1.style.transform = `translateY(${y * 0.14}px)`;
        if (a2 && y < 700) a2.style.transform = `translateY(${-y * 0.1}px)`;
      },
      { passive: true }
    );
  }

  // ---------- Scroll Reveals ----------
  let revealObserver = null;
  function observeReveals(root = document) {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: "0px 0px -24px 0px" }
      );
    }
    root.querySelectorAll(".reveal:not(.is-visible)").forEach((el) => revealObserver.observe(el));
  }

  // ---------- Animated Counter ----------
  function animateCounter(el, targetVal) {
    const num = parseInt(targetVal, 10);
    if (isNaN(num)) { el.textContent = targetVal; return; }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = num; return; }
    const start = performance.now();
    const duration = 1100;
    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      el.textContent = Math.round((1 - Math.pow(1 - t, 3)) * num);
      if (t < 1) requestAnimationFrame(step);
      else el.textContent = num;
    }
    requestAnimationFrame(step);
  }

  // ---------- Global Site Search Modal (Ctrl + K) ----------
  function ensureSearchModal() {
    let modal = document.getElementById("search-modal");
    if (modal) return modal;
    modal = document.createElement("div");
    modal.id = "search-modal";
    modal.className = "search-modal";
    modal.setAttribute("role", "dialog");
    modal.setAttribute("aria-modal", "true");
    modal.innerHTML = `
      <div class="search-dialog">
        <div class="search-dialog-head">
          ${icon("search")}
          <input type="search" id="global-search-input" placeholder="Search notices, events, teachers, or pages..." autocomplete="off" />
          <button class="icon-btn" id="search-close-btn" aria-label="Close search">${icon("close")}</button>
        </div>
        <div class="search-results" id="global-search-results">
          <div style="color:var(--text-muted);font-size:.88rem;padding:12px;">Type a keyword to search across the school portal. Tip: press <strong>Ctrl + K</strong> anytime.</div>
        </div>
      </div>
    `;
    document.body.appendChild(modal);
    const close = () => modal.classList.remove("open");
    modal.addEventListener("click", (e) => { if (e.target === modal) close(); });
    modal.querySelector("#search-close-btn").onclick = close;

    let timer;
    const inp = modal.querySelector("#global-search-input");
    const resBox = modal.querySelector("#global-search-results");
    inp.addEventListener("input", () => {
      clearTimeout(timer);
      const q = inp.value.trim();
      if (!q) {
        resBox.innerHTML = `<div style="color:var(--text-muted);font-size:.88rem;padding:12px;">Type a keyword to search notices, events, faculty, or custom pages.</div>`;
        return;
      }
      timer = setTimeout(async () => {
        try {
          const data = await apiGet(`/api/public/search?q=${encodeURIComponent(q)}`);
          let html = "";
          if (data.notices?.length) {
            html += `<div class="search-group-lbl">Notices</div>` +
              data.notices.map((n) => `<a class="search-result-row" href="/notices.html#notice-${n.id}"><span>${esc(n.title)}</span><small>${esc(formatDate(n.date_str))}</small></a>`).join("");
          }
          if (data.pages?.length) {
            html += `<div class="search-group-lbl">Pages</div>` +
              data.pages.map((p) => `<a class="search-result-row" href="/page.html?slug=${encodeURIComponent(p.slug)}"><span>${esc(p.title)}</span>${icon("arrowRight")}</a>`).join("");
          }
          if (data.events?.length) {
            html += `<div class="search-group-lbl">Events</div>` +
              data.events.map((e) => `<a class="search-result-row" href="/events.html"><span>${esc(e.title)}</span><small>${esc(formatDate(e.event_date))}</small></a>`).join("");
          }
          if (data.faculty?.length) {
            html += `<div class="search-group-lbl">Faculty</div>` +
              data.faculty.map((f) => `<a class="search-result-row" href="/faculty.html"><span>${esc(f.name)} — ${esc(f.designation)}</span><small>${esc(f.department)}</small></a>`).join("");
          }
          resBox.innerHTML = html || `<div style="color:var(--text-muted);padding:16px;text-align:center;">No results found for "${esc(q)}".</div>`;
        } catch {
          resBox.innerHTML = `<div style="color:var(--danger);padding:14px;">Search unavailable right now.</div>`;
        }
      }, 220);
    });
    return modal;
  }

  function openSearch() {
    const m = ensureSearchModal();
    m.classList.add("open");
    setTimeout(() => document.getElementById("global-search-input")?.focus(), 40);
  }

  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearch();
    } else if (e.key === "Escape") {
      document.getElementById("search-modal")?.classList.remove("open");
    }
  });

  // ---------- Inject Header (NO top blue bar, ZERO Admin links!) ----------
  function injectChrome(bootstrap) {
    const s = bootstrap.settings || {};
    const ticker = bootstrap.ticker || [];
    const navPages = bootstrap.nav_pages || [];
    const activeFile = currentPageName();
    const activeSlug = new URLSearchParams(window.location.search).get("slug") || "";

    const root = document.documentElement;
    root.style.setProperty("--primary", s.theme_primary || "#102a56");
    // Dynamic per-element typography & layout customization (v6)
    const fontMap = {
      system: '"Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, Roboto, Arial, sans-serif',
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
    const widthMap = { narrow: "1100px", normal: "1320px", wide: "min(96vw, 1920px)", full: "100%" };
    const spaceMap = { compact: "clamp(24px, 3vw, 42px)", normal: "clamp(32px, 4.5vw, 68px)", spacious: "clamp(48px, 6.5vw, 96px)" };
    const shadowMap = {
      none: "none",
      soft: "0 10px 30px rgba(15, 23, 42, 0.08)",
      medium: "0 14px 36px rgba(15, 23, 42, 0.14)",
      strong: "0 20px 48px rgba(15, 23, 42, 0.22)",
    };
    if (s.container_width && widthMap[s.container_width]) root.style.setProperty("--site-max-w", widthMap[s.container_width]);
    if (s.section_spacing && spaceMap[s.section_spacing]) root.style.setProperty("--sec-pad-y", spaceMap[s.section_spacing]);
    if (s.card_shadow && shadowMap[s.card_shadow]) root.style.setProperty("--card-shadow", shadowMap[s.card_shadow]);
    if (s.line_height) root.style.setProperty("--site-line-h", String(s.line_height));
    if (s.letter_spacing !== undefined && s.letter_spacing !== "") root.style.setProperty("--site-letter-sp", `${s.letter_spacing}em`);
    if (s.font_family && fontMap[s.font_family]) {
      root.style.setProperty("--font-sans", fontMap[s.font_family]);
      root.style.setProperty("--font-serif", fontMap[s.font_family]);
    }
    const pxVars = [
      ["fs_nav_brand", "--fs-nav-brand"],
      ["fs_ticker", "--fs-ticker"],
      ["fs_hero_eyebrow", "--fs-hero-eyebrow"],
      ["fs_hero_title", "--fs-hero-title"],
      ["fs_hero_sub", "--fs-hero-sub"],
      ["fs_section_title", "--fs-section-title"],
      ["fs_card_title", "--fs-card-title"],
      ["fs_body", "--fs-body"],
      ["fs_stat_number", "--fs-stat-number"],
      ["fs_button", "--fs-button"],
      ["fs_footer", "--fs-footer"],
      ["border_radius", "--radius-ui"],
    ];
    pxVars.forEach(([key, cssVar]) => {
      if (s[key] !== undefined && s[key] !== "" && !isNaN(Number(s[key]))) {
        root.style.setProperty(cssVar, `${Number(s[key])}px`);
      }
    });
    if (s.button_style === "pill") root.style.setProperty("--radius-btn", "999px");
    else if (s.button_style === "sharp") root.style.setProperty("--radius-btn", "4px");
    else root.style.setProperty("--radius-btn", "10px");

    // Hero text alignment override
    if (s.hero_align === "center") {
      document.body.classList.add("hero-align-center");
    } else {
      document.body.classList.remove("hero-align-center");
    }

    // Optional announcement ribbon (OFF by default unless enabled in Admin)
    const oldRib = document.getElementById("admin-ribbon");
    if (oldRib) oldRib.remove();
    if (s.ribbon_enabled === "1" && (s.ribbon_text || "").trim()) {
      const rib = document.createElement("div");
      rib.id = "admin-ribbon";
      rib.className = "admin-ribbon";
      rib.style.background = s.ribbon_bg || "#b45309";
      rib.textContent = s.ribbon_text.trim();
      document.body.insertBefore(rib, document.body.firstChild);
    }

    // Optional social links injected into footer bottom when configured
    const fSocial = document.getElementById("footer-social-links");
    if (!fSocial) {
      const socials = [
        ["YouTube", s.social_youtube],
        ["Facebook", s.social_facebook],
        ["Instagram", s.social_instagram],
      ].filter(([, url]) => url && /^https?:\/\//i.test(url.trim()));
      if (socials.length) {
        const fb = document.querySelector(".footer-bottom") || document.querySelector("footer .container");
        if (fb) {
          const wrap = document.createElement("div");
          wrap.id = "footer-social-links";
          wrap.className = "footer-social-links";
          wrap.innerHTML = socials.map(([name, url]) => `<a href="${esc(url)}" target="_blank" rel="noopener">${name}</a>`).join("");
          fb.appendChild(wrap);
        }
      }
    }
    document.documentElement.style.setProperty("--accent", s.theme_accent || "#e07b00");
    document.documentElement.style.setProperty("--ticker-duration", `${Math.max(15, parseInt(s.ticker_speed || "38", 10))}s`);

    if (s.school_name && !document.title.includes(s.school_name)) {
      document.title = `${document.title} | ${s.school_name}`;
    }

    const navbarCustomLinks = navPages.filter((p) => (p.nav_placement || "dropdown") === "navbar").map((p) => `<a href="/page.html?slug=${encodeURIComponent(p.slug)}">${esc(p.title)}</a>`).join("");
    const customLinksDropdown = navPages.filter((p) => (p.nav_placement || "dropdown") === "dropdown")
      .map(
        (p) =>
          `<a href="/page.html?slug=${encodeURIComponent(p.slug)}" class="${
            activeFile === "page.html" && activeSlug === p.slug ? "active" : ""
          }">${esc(p.title)} ${icon("arrowRight")}</a>`
      )
      .join("");

    const tickerEnabled = s.ticker_enabled !== "0" && ticker.length > 0;
    const tickerItemsHtml = ticker
      .map((n) => {
        const tagClass = n.priority === "urgent" ? "urgent" : n.priority === "important" ? "important" : "";
        const tagLabel = n.is_pinned ? "PINNED" : n.priority === "urgent" ? "URGENT" : n.category;
        return `<a class="ticker-item" href="/notices.html#notice-${n.id}">
          <span class="ticker-tag ${tagClass}">${esc(tagLabel)}</span>
          <span>${esc(n.title)}</span>
          <small style="opacity:.62">(${esc(formatDate(n.date_str))})</small>
        </a>`;
      })
      .join("");

    const curTheme = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    const darkToggleHtml = s.allow_dark_mode !== "0"
      ? `<button type="button" class="icon-btn" id="theme-toggle-btn" aria-label="Toggle dark mode" title="Switch Light/Dark Theme">${icon(curTheme === "dark" ? "sun" : "moon")}</button>`
      : "";

    const headerMount = document.getElementById("site-chrome");
    if (headerMount) {
      headerMount.innerHTML = `
        <a class="skip-link" href="#main-content">Skip to main content</a>
        <header class="site-header">
          <div class="header-inner">
            <a href="/index.html" class="brand">
              <img class="brand-logo" src="${esc(s.logo_url || "/images/school-emblem.svg")}" alt="${esc(s.school_name || "School Logo")}" onerror="this.src='/images/school-emblem.svg'"/>
              <div class="brand-text">
                <div class="brand-name">${esc(s.school_name || "PM SHRI Government Adarsha Vidyalaya")}</div>
                <div class="brand-sub">${esc(s.tagline || "Karnataka, India")}</div>
              </div>
            </a>
            <button type="button" class="nav-toggle" id="nav-toggle" aria-label="Open menu" aria-expanded="false">${icon("menu")}</button>
            <nav class="main-nav" id="main-nav" aria-label="Main navigation">
              <a href="/index.html" class="${activeFile === "index.html" ? "active" : ""}">Home</a>
              <a href="/about.html" class="${activeFile === "about.html" ? "active" : ""}">About</a>
              <a href="/academics.html" class="${activeFile === "academics.html" ? "active" : ""}">Academics</a>
              <a href="/labs.html" class="${activeFile === "labs.html" ? "active" : ""}">Labs</a>
              <a href="/clubs.html" class="${activeFile === "clubs.html" ? "active" : ""}">Clubs</a>
              <a href="/results.html" class="${activeFile === "results.html" ? "active" : ""}">Results</a>
              <a href="/facilities.html" class="${activeFile === "facilities.html" ? "active" : ""}">Facilities</a>
              <a href="/achievements.html" class="${activeFile === "achievements.html" ? "active" : ""}">Achievements</a>
              ${navbarCustomLinks}
              <div class="nav-dropdown" id="campus-dropdown">
                <button type="button" class="nav-dropdown-trigger" aria-haspopup="true" aria-expanded="false">
                  Campus <svg class="ico caret-ico" viewBox="0 0 24 24" aria-hidden="true">${SVG_PATHS.chevronDown}</svg>
                </button>
                <div class="nav-dropdown-menu" role="menu">
                  <a href="/faculty.html" class="${activeFile === "faculty.html" ? "active" : ""}">Faculty &amp; Staff ${icon("arrowRight")}</a>
                  <a href="/results.html" class="${activeFile === "results.html" ? "active" : ""}">SSLC Results &amp; Strength ${icon("arrowRight")}</a>
                  <a href="/facilities.html" class="${activeFile === "facilities.html" ? "active" : ""}">Student Facilities ${icon("arrowRight")}</a>
                  <a href="/achievements.html" class="${activeFile === "achievements.html" ? "active" : ""}">Achievements &amp; Honors ${icon("arrowRight")}</a>
                  <a href="/gallery.html" class="${activeFile === "gallery.html" ? "active" : ""}">Photo Gallery ${icon("arrowRight")}</a>
                  <a href="/labs.html" class="${activeFile === "labs.html" ? "active" : ""}">Labs &amp; Sims ${icon("arrowRight")}</a>
                  <a href="/clubs.html" class="${activeFile === "clubs.html" ? "active" : ""}">School Clubs ${icon("arrowRight")}</a>
                  ${customLinksDropdown ? `<div class="nav-dropdown-divider"></div>${customLinksDropdown}` : ""}
                </div>
              </div>
              <a href="/notices.html" class="${activeFile === "notices.html" ? "active" : ""}">Notices</a>
              <a href="/contact.html" class="${activeFile === "contact.html" ? "active" : ""}">Contact</a>
              <div class="header-tools">
                <button type="button" class="lang-toggle-btn" id="lang-toggle-btn" title="Switch Kannada / English">ಕನ್ನಡ</button>
                <button type="button" class="icon-btn" id="open-search-btn" aria-label="Search site" title="Search (Ctrl+K)">${icon("search")}</button>
                ${darkToggleHtml}
              </div>
            </nav>
          </div>
        </header>
        <div class="nav-backdrop" id="nav-backdrop"></div>
        <div class="ticker-bar ${tickerEnabled ? "" : "hidden"}" role="region" aria-label="Scrolling school notifications">
          <div class="ticker-inner">
            <div class="ticker-badge"><span class="ticker-dot"></span> ${esc(s.ticker_label || "LATEST NOTICES")}</div>
            <div class="ticker-viewport"><div class="ticker-track">${tickerItemsHtml}</div></div>
            <a href="/notices.html" class="ticker-all-link">All Notices ${icon("arrowRight")}</a>
          </div>
        </div>
      `;

      const toggle = document.getElementById("nav-toggle");
      const nav = document.getElementById("main-nav");
      const backdrop = document.getElementById("nav-backdrop");
      const closeNav = () => {
        nav?.classList.remove("open");
        backdrop?.classList.remove("open");
        toggle?.setAttribute("aria-expanded", "false");
      };
      toggle?.addEventListener("click", () => {
        const isOpen = nav.classList.toggle("open");
        backdrop.classList.toggle("open", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
      });
      backdrop?.addEventListener("click", closeNav);

      const dd = document.getElementById("campus-dropdown");
      const ddBtn = dd?.querySelector(".nav-dropdown-trigger");
      ddBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = dd.classList.toggle("open");
        ddBtn.setAttribute("aria-expanded", String(open));
      });
      document.addEventListener("click", () => {
        dd?.classList.remove("open");
        ddBtn?.setAttribute("aria-expanded", "false");
      });

      document.getElementById("open-search-btn")?.addEventListener("click", openSearch);
      document.getElementById("theme-toggle-btn")?.addEventListener("click", toggleTheme);
    }

    const footerMount = document.getElementById("site-footer");
    if (footerMount) {
      const footerCustom = navPages
        .map((p) => `<li><a href="/page.html?slug=${encodeURIComponent(p.slug)}">${esc(p.title)}</a></li>`)
        .join("");
      footerMount.innerHTML = `
        <footer class="site-footer">
          <div class="container">
            <div class="footer-grid">
              <div>
                <h4>${esc(s.school_name || "PM SHRI Government Adarsha Vidyalaya")}</h4>
                <p style="font-size:.9rem;margin:0 0 12px;">${esc(s.footer_text || "")}</p>
                <div style="font-size:.82rem;color:#fde68a;font-weight:700;">UDISE: ${esc(s.udise_code || "[Add UDISE Code]")}</div>
              </div>
              <div>
                <h4>Academics</h4>
                <ul class="footer-links">
                  <li><a href="/about.html">About School</a></li>
                  <li><a href="/academics.html">Academics &amp; Labs</a></li>
                  <li><a href="/faculty.html">Faculty &amp; Staff</a></li>
                  <li><a href="/notices.html">Notices &amp; Circulars</a></li>
                </ul>
              </div>
              <div>
                <h4>Campus Life</h4>
                <ul class="footer-links">
                  <li><a href="/labs.html">Labs &amp; Sims</a></li>
                  <li><a href="/clubs.html">School Clubs</a></li>
                  <li><a href="/results.html">SSLC Results &amp; Strength</a></li>
                  <li><a href="/facilities.html">Student Facilities</a></li>
                  <li><a href="/achievements.html">Achievements &amp; Honors</a></li>
                  <li><a href="/gallery.html">Photo Gallery</a></li>
                  ${footerCustom}
                  <li><a href="/contact.html">Contact &amp; Inquiry</a></li>
                </ul>
              </div>
              <div>
                <h4>Reach Us</h4>
                <p style="font-size:.88rem;margin:0 0 8px;display:flex;gap:8px;">${icon("pin")} <span>${esc(s.address || "")}</span></p>
                <p style="font-size:.88rem;margin:0 0 8px;display:flex;gap:8px;">${icon("phone")} <span>${esc(s.phone || "")}</span></p>
                <p style="font-size:.88rem;margin:0 0 8px;display:flex;gap:8px;">${icon("mail")} <span>${esc(s.email || "")}</span></p>
                <p style="font-size:.84rem;margin:0;color:rgba(255,255,255,.72);display:flex;gap:8px;">${icon("clock")} <span>${esc(s.office_hours || "")}</span></p>
              </div>
            </div>
            <div class="footer-bottom">
              <span>&copy; ${new Date().getFullYear()} ${esc(s.school_name || "PM SHRI Government Adarsha Vidyalaya")}.</span>
              <div class="font-controls" aria-label="Text size accessibility controls">
                <button type="button" onclick="__setFontScale(0.92)" title="Smaller text">A-</button>
                <button type="button" onclick="__setFontScale(1)" title="Normal text">A</button>
                <button type="button" onclick="__setFontScale(1.12)" title="Larger text">A+</button>
              </div>
            </div>
          </div>
        </footer>
      `;
    }
    initScrollEnhancements();
  }

  // ---------- Lightbox ----------
  function ensureLightbox() {
    let box = document.getElementById("global-lightbox");
    if (!box) {
      box = document.createElement("div");
      box.id = "global-lightbox";
      box.className = "lightbox";
      box.setAttribute("role", "dialog");
      box.setAttribute("aria-modal", "true");
      box.innerHTML = `
        <div class="lightbox-inner">
          <button class="lightbox-close" aria-label="Close">${icon("close")}</button>
          <button class="lightbox-nav lightbox-prev" aria-label="Previous">${icon("chevronLeft")}</button>
          <button class="lightbox-nav lightbox-next" aria-label="Next">${icon("chevronRight")}</button>
          <img id="lb-img" src="" alt="" />
          <div id="lb-title" style="font-family:var(--font-serif);font-weight:700;font-size:1.2rem;"></div>
          <div id="lb-cap" style="font-size:.9rem;opacity:.85;margin-top:4px;"></div>
        </div>
      `;
      document.body.appendChild(box);
      box.addEventListener("click", (e) => {
        if (e.target === box || e.target.closest(".lightbox-close")) box.classList.remove("open");
      });
      box.querySelector(".lightbox-prev").onclick = () => stepLightbox(-1);
      box.querySelector(".lightbox-next").onclick = () => stepLightbox(1);
      document.addEventListener("keydown", (e) => {
        if (!box.classList.contains("open")) return;
        if (e.key === "Escape") box.classList.remove("open");
        if (e.key === "ArrowLeft") stepLightbox(-1);
        if (e.key === "ArrowRight") stepLightbox(1);
      });
    }
    return box;
  }

  function stepLightbox(delta) {
    if (!galleryItemsCache.length) return;
    lightboxIndex = (lightboxIndex + delta + galleryItemsCache.length) % galleryItemsCache.length;
    const item = galleryItemsCache[lightboxIndex];
    document.getElementById("lb-img").src = item.image_url;
    document.getElementById("lb-title").textContent = item.title || "";
    document.getElementById("lb-cap").textContent = item.caption || item.category || "";
  }

  window.openLightboxByIndex = function (idx) {
    const box = ensureLightbox();
    lightboxIndex = idx;
    stepLightbox(0);
    const showNav = galleryItemsCache.length > 1;
    box.querySelector(".lightbox-prev").style.display = showNav ? "flex" : "none";
    box.querySelector(".lightbox-next").style.display = showNav ? "flex" : "none";
    box.classList.add("open");
  };

  window.copyNoticeLink = function (id, btn) {
    const url = `${window.location.origin}/notices.html#notice-${id}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    const old = btn.innerHTML;
    btn.innerHTML = `${icon("shield")} Copied`;
    setTimeout(() => (btn.innerHTML = old), 1600);
  };

  function renderNoticeCard(n, delayIdx = 0) {
    const pClass = n.priority === "urgent" ? "urgent" : n.priority === "important" ? "important" : "";
    const badgeClass = n.priority === "urgent" ? "badge-urgent" : n.priority === "important" ? "badge-important" : "badge-primary";
    const attachHtml = n.attachment_url
      ? `<a class="btn btn-outline" style="padding:7px 14px;font-size:.82rem;" href="${esc(n.attachment_url)}" target="_blank" rel="noopener">${icon("paperclip")} Attachment</a>`
      : "";
    return `
      <article class="notice-item ${pClass} reveal reveal-delay-${(delayIdx % 4) + 1}" id="notice-${n.id}">
        <div class="notice-meta">
          <span class="badge ${badgeClass}">${esc(n.priority)}</span>
          <span class="badge badge-teal">${esc(n.category)}</span>
          ${n.is_pinned ? `<span class="badge badge-urgent">Pinned</span>` : ""}
          <span>${icon("calendar")} ${esc(formatDate(n.date_str))}</span>
        </div>
        <h3>${esc(n.title)}</h3>
        <p>${esc(n.content)}</p>
        <div class="notice-actions">
          ${attachHtml}
          <button type="button" class="btn btn-outline" style="padding:7px 14px;font-size:.82rem;" onclick="copyNoticeLink(${n.id}, this)">${icon("share")} Copy Link</button>
        </div>
      </article>
    `;
  }

  function renderEventCard(ev, delayIdx = 0) {
    const cover = ev.image_url
      ? `<div style="overflow:hidden;height:180px;"><img class="event-cover" src="${esc(ev.image_url)}" alt="${esc(ev.title)}" /></div>`
      : `<div style="overflow:hidden;height:180px;"><div class="event-cover">${esc(ev.category || "School Event")}</div></div>`;
    return `
      <article class="card event-card reveal reveal-delay-${(delayIdx % 4) + 1}">
        ${cover}
        <div class="event-body">
          <div class="event-date-pill">${icon("calendar")} ${esc(formatDate(ev.event_date))}${ev.event_time ? ` • ${esc(ev.event_time)}` : ""}</div>
          <h3>${esc(ev.title)}</h3>
          <p style="margin-bottom:10px;flex:1;">${esc(ev.description)}</p>
          ${ev.venue ? `<div style="font-size:.82rem;color:var(--text-muted);font-weight:700;display:flex;align-items:center;gap:5px;">${icon("pin")} ${esc(ev.venue)}</div>` : ""}
        </div>
      </article>
    `;
  }

  function renderGalleryCard(g, idx) {
    return `
      <div class="gallery-item reveal reveal-scale reveal-delay-${(idx % 3) + 1}" role="button" tabindex="0" onclick="openLightboxByIndex(${idx})" onkeydown="if(event.key==='Enter')openLightboxByIndex(${idx})">
        <img src="${esc(g.image_url)}" alt="${esc(g.title)}" loading="lazy" />
        <div class="gallery-caption">
          <strong>${esc(g.title)}</strong>
          <span>${esc(g.category)}${g.caption ? ` — ${esc(g.caption)}` : ""}</span>
        </div>
      </div>
    `;
  }

  // ---------- Page Initializers ----------
  async function initHomePage() {
    const data = await apiGet("/api/public/home");
    const s = data.settings || {};
    const c = data.counts || {};

    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setText("hero-badge", s.hero_badge || "PM SHRI Model School • Karnataka");
    setText("hero-headline", s.hero_headline || s.school_name);
    setText("hero-subheadline", s.hero_subheadline || "");
    setText("hero-card-title", s.school_name || "");
    setText("hero-card-sub", s.tagline || "");
    setText("principal-msg", s.principal_message || "");
    setText("principal-name", s.principal_name || "[Principal Name]");
    const heroLogo = document.getElementById("hero-logo");
    if (heroLogo) heroLogo.src = s.logo_url || "/images/school-emblem.svg";

    // Optional custom CTA labels
    const cta1 = document.getElementById("hero-cta-1");
    if (cta1 && s.hero_cta_label) { cta1.innerHTML = `${icon("bell")} ${esc(s.hero_cta_label)}`; cta1.href = s.hero_cta_url || "/notices.html"; }
    const cta2 = document.getElementById("hero-cta-2");
    if (cta2 && s.hero_secondary_label) { cta2.innerHTML = `${icon("cpu")} ${esc(s.hero_secondary_label)}`; cta2.href = s.hero_secondary_url || "/page.html?slug=atl-lab"; }

    // Section visibility toggles controlled from Admin
    const toggleSec = (id, key) => {
      const el = document.getElementById(id);
      if (el && s[key] === "0") el.style.display = "none";
    };
    toggleSec("hero-glass-card", "show_hero_card");
    toggleSec("sec-stats", "show_stats_band");
    toggleSec("sec-highlights", "show_highlights_section");
    toggleSec("sec-principal", "show_principal_section");
    toggleSec("sec-achievements", "show_achievements_section");
    toggleSec("sec-notices-events", "show_notices_events_section");
    toggleSec("sec-downloads", "show_quick_links");
    toggleSec("sec-gallery-preview", "show_gallery_preview");
    toggleSec("sec-faqs", "show_faq_section");

    // Hero Smooth-Morph Multi-Image Slideshow + Dynamic Text Color & Transparency (v16)
    const heroEl = document.getElementById("hero-section");
    const slideA = document.getElementById("hero-slide-a");
    const slideB = document.getElementById("hero-slide-b");
    const bgLayer = document.getElementById("hero-bg-layer");
    const cardAlpha = (s.hero_card_opacity !== undefined && s.hero_card_opacity !== "") ? Number(s.hero_card_opacity) : 0.55;
    const cardBlur = (s.hero_card_blur !== undefined && s.hero_card_blur !== "") ? Number(s.hero_card_blur) : 18;
    const overlayAlpha = (s.hero_overlay_opacity !== undefined && s.hero_overlay_opacity !== "") ? Number(s.hero_overlay_opacity) : 0.45;
    const textMode = (s.hero_text_mode || "auto").toLowerCase();
    const slideIntervalMs = Math.max(3, Math.min(20, Number(s.hero_slide_interval || 6) || 6)) * 1000;

    if (heroEl) {
      heroEl.style.setProperty("--hero-card-alpha", String(Math.max(0.05, Math.min(0.95, isNaN(cardAlpha) ? 0.55 : cardAlpha))));
      heroEl.style.setProperty("--hero-card-blur", `${Math.max(0, Math.min(32, isNaN(cardBlur) ? 18 : cardBlur))}px`);
    }

    const applyHeroTheme = (isLightBg) => {
      if (!heroEl) return;
      heroEl.classList.remove("hero-theme-light", "hero-theme-dark");
      heroEl.classList.add(isLightBg ? "hero-theme-light" : "hero-theme-dark");
    };

    const detectSlideContrast = (imgUrl) => {
      if (textMode === "dark") { applyHeroTheme(true); return; }
      if (textMode === "light") { applyHeroTheme(false); return; }
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = 48; canvas.height = 24;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, 48, 24);
          const d = ctx.getImageData(0, 0, 32, 24).data;
          let lum = 0, cnt = 0;
          for (let i = 0; i < d.length; i += 4) {
            lum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
            cnt++;
          }
          const avg = cnt ? lum / cnt : 80;
          const eff = Math.max(0, Math.min(0.95, isNaN(overlayAlpha) ? 0.45 : overlayAlpha));
          const darkComp = avg * (1 - eff) + 20 * eff;
          applyHeroTheme(avg >= 125 && darkComp >= 65);
        } catch (_) { applyHeroTheme(false); }
      };
      img.onerror = () => applyHeroTheme(false);
      img.src = imgUrl;
    };

    // Collect slides from hero_bg_slides (newline-separated) + fallback hero_bg_image
    const rawSlides = String(s.hero_bg_slides || "")
      .split(/\r?\n/)
      .map((u) => u.trim())
      .filter(Boolean);
    if (s.hero_bg_image && s.hero_bg_image.trim() && !rawSlides.includes(s.hero_bg_image.trim())) {
      rawSlides.unshift(s.hero_bg_image.trim());
    }

    if (heroEl && rawSlides.length > 0 && slideA && slideB) {
      let ov = document.getElementById("hero-bg-overlay");
      if (!ov) {
        ov = document.createElement("div");
        ov.id = "hero-bg-overlay";
        ov.className = "hero-bg-overlay";
        heroEl.insertBefore(ov, bgLayer ? bgLayer.nextSibling : slideB.nextSibling);
      }
      ov.style.opacity = String(Math.max(0, Math.min(0.95, isNaN(overlayAlpha) ? 0.45 : overlayAlpha)));

      let currentIdx = 0;
      let activeLayer = slideA;
      let nextLayer = slideB;
      let slideTimer = null;

      const ctrlWrap = document.getElementById("hero-slide-controls");
      const dotsWrap = document.getElementById("hero-slide-dots");
      const renderDots = () => {
        if (!dotsWrap) return;
        dotsWrap.innerHTML = rawSlides.map((_, i) => `<button type="button" class="hero-slide-dot ${i === currentIdx ? "active" : ""}" data-sidx="${i}" aria-label="Slide ${i + 1}"></button>`).join("");
        dotsWrap.querySelectorAll(".hero-slide-dot").forEach((b) => {
          b.onclick = () => goToSlide(Number(b.dataset.sidx));
        });
      };

      const showSlide = (idx, immediate) => {
        const url = rawSlides[idx];
        if (immediate) {
          activeLayer.style.backgroundImage = `url('${url}')`;
          activeLayer.classList.add("is-active");
          nextLayer.classList.remove("is-active");
        } else {
          // Smooth crossfade morph (zero flash)
          nextLayer.classList.remove("is-active");
          nextLayer.style.backgroundImage = `url('${url}')`;
          void nextLayer.offsetWidth;
          nextLayer.classList.add("is-active");
          activeLayer.classList.remove("is-active");
          const tmp = activeLayer;
          activeLayer = nextLayer;
          nextLayer = tmp;
        }
        detectSlideContrast(url);
        renderDots();
      };

      const goToSlide = (idx) => {
        currentIdx = (idx + rawSlides.length) % rawSlides.length;
        showSlide(currentIdx, false);
        if (slideTimer) { clearInterval(slideTimer); slideTimer = setInterval(() => goToSlide(currentIdx + 1), slideIntervalMs); }
      };

      showSlide(0, true);
      if (rawSlides.length > 1) {
        if (ctrlWrap) ctrlWrap.style.display = "flex";
        const prevBtn = document.getElementById("hero-prev-btn");
        const nextBtn = document.getElementById("hero-next-btn");
        if (prevBtn) prevBtn.onclick = () => goToSlide(currentIdx - 1);
        if (nextBtn) nextBtn.onclick = () => goToSlide(currentIdx + 1);
        slideTimer = setInterval(() => goToSlide(currentIdx + 1), slideIntervalMs);
      }
    } else if (heroEl) {
      if (textMode === "dark") applyHeroTheme(true);
      else applyHeroTheme(false);
    }

    // Editable hero pillar labels
    if (s.pillar_1_title) setText("p1-title", s.pillar_1_title);
    if (s.pillar_1_sub) setText("p1-sub", s.pillar_1_sub);
    if (s.pillar_2_title) setText("p2-title", s.pillar_2_title);
    if (s.pillar_2_sub) setText("p2-sub", s.pillar_2_sub);
    if (s.pillar_3_title) setText("p3-title", s.pillar_3_title);
    if (s.pillar_3_sub) setText("p3-sub", s.pillar_3_sub);

    // Editable principal photo
    const pBox = document.getElementById("principal-avatar-box");
    if (pBox && s.principal_photo_url) {
      pBox.innerHTML = `<img src="${esc(s.principal_photo_url)}" alt="${esc(s.principal_name || "Principal")}" />`;
    }

    // Custom stat labels & auto-upgrade legacy v1..v15 labels to v18 Strength/SSLC/Facilities
    const upgradeStatLbl = (val, legacy, modern) => (!val || val.trim().toLowerCase() === legacy.toLowerCase()) ? modern : val;
    setText("stat-1-lbl", s.stat_1_label || "Classes Offered");
    setText("stat-2-lbl", upgradeStatLbl(s.stat_2_label, "Active Notices", "Total Student Strength"));
    setText("stat-3-lbl", upgradeStatLbl(s.stat_3_label, "School Events", "Latest SSLC Pass %"));
    setText("stat-4-lbl", upgradeStatLbl(s.stat_4_label, "Portal Pages", "Student Facilities"));

    // Downloads section
    const dGrid = document.getElementById("home-downloads");
    if (dGrid) {
      const dls = data.downloads || [];
      dGrid.innerHTML = dls.length
        ? dls.map((d, i) => `
          <div class="card download-card reveal reveal-delay-${(i % 3) + 1}">
            <div class="download-meta">${esc(d.category)}</div>
            <h3 style="margin:0;">${esc(d.title)}</h3>
            <p style="flex:1;">${esc(d.description || "Download official school document or resource.")}</p>
            <div><a class="btn btn-outline" style="padding:8px 16px;font-size:.84rem;" href="${esc(d.file_url)}" target="_blank" rel="noopener">${icon("paperclip")} Open / Download</a></div>
          </div>`).join("")
        : `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-state-icon">${icon("file", "ico-xl")}</div><div>No downloads uploaded yet. Add syllabus PDFs or forms in Admin &rarr; Downloads.</div></div>`;
    }

    // FAQs accordion
    const fList = document.getElementById("home-faqs");
    if (fList) {
      const faqs = data.faqs || [];
      fList.innerHTML = faqs.length
        ? faqs.map((f, i) => `
          <div class="faq-item reveal reveal-delay-${(i % 3) + 1}">
            <button type="button" class="faq-q" aria-expanded="false">
              <span>${esc(f.question)}</span>
              ${icon("chevronDown")}
            </button>
            <div class="faq-a">${esc(f.answer)}</div>
          </div>`).join("")
        : `<div class="empty-state">No FAQs added yet.</div>`;
      fList.querySelectorAll(".faq-q").forEach((btn) => {
        btn.onclick = () => {
          const item = btn.closest(".faq-item");
          const isOpen = item.classList.toggle("open");
          btn.setAttribute("aria-expanded", String(isOpen));
        };
      });
    }

    // Optional Welcome Popup (only once per session if enabled by Admin)
    const popup = document.getElementById("welcome-popup");
    if (popup && s.popup_enabled === "1" && !sessionStorage.getItem("pmshri_popup_seen")) {
      setText("popup-title", s.popup_title || "Announcement");
      setText("popup-msg", s.popup_message || "");
      popup.classList.add("open");
      const closePop = () => { popup.classList.remove("open"); sessionStorage.setItem("pmshri_popup_seen", "1"); };
      document.getElementById("popup-close-btn").onclick = closePop;
      document.getElementById("popup-ok-btn").onclick = closePop;
      popup.addEventListener("click", (e) => { if (e.target === popup) closePop(); });
    }

    if (document.getElementById("stat-classes")) document.getElementById("stat-classes").textContent = s.stat_1_value || s.school_classes || "6–10";
    if (document.getElementById("stat-notices")) animateCounter(document.getElementById("stat-notices"), s.stat_2_value || (c.notices ?? 0));
    if (document.getElementById("stat-events")) animateCounter(document.getElementById("stat-events"), s.stat_3_value || (c.events ?? 0));
    if (document.getElementById("stat-pages")) animateCounter(document.getElementById("stat-pages"), s.stat_4_value || ((c.pages ?? 0) + 8));

    const hGrid = document.getElementById("highlights-grid");
    if (hGrid) {
      hGrid.innerHTML = (data.highlights || [])
        .map(
          (h, i) => `
          <div class="card reveal reveal-delay-${(i % 3) + 1}">
            <div class="icon-box">${icon(h.icon || "school", "ico-lg")}</div>
            <h3>${esc(h.title)}</h3>
            <p>${esc(h.description)}</p>
          </div>`
        )
        .join("");
    }

    const nList = document.getElementById("home-notices");
    if (nList) {
      nList.innerHTML = data.notices?.length
        ? data.notices.map((n, i) => renderNoticeCard(n, i)).join("")
        : `<div class="empty-state"><div class="empty-state-icon">${icon("bell", "ico-xl")}</div><div>No notices published yet.</div></div>`;
    }

    const eGrid = document.getElementById("home-events");
    if (eGrid) {
      eGrid.innerHTML = data.events?.length
        ? data.events.map((ev, i) => renderEventCard(ev, i)).join("")
        : `<div class="empty-state"><div class="empty-state-icon">${icon("calendar", "ico-xl")}</div><div>No upcoming events yet.</div></div>`;
    }

    const gGrid = document.getElementById("home-gallery");
    if (gGrid) {
      galleryItemsCache = data.gallery || [];
      gGrid.innerHTML = galleryItemsCache.length
        ? galleryItemsCache.map((g, i) => renderGalleryCard(g, i)).join("")
        : `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-state-icon">${icon("image", "ico-xl")}</div><div>Upload campus &amp; ATL Lab photos from the gallery manager to showcase them here.</div></div>`;
    }
    observeReveals();
  }

  async function initAboutPage(bootstrap) {
    const s = bootstrap.settings || {};
    const map = {
      "about-history": s.about_history, "about-vision": s.vision, "about-mission": s.mission,
      "about-principal-msg": s.principal_message, "about-principal-name": s.principal_name,
      "about-udise": s.udise_code, "about-classes": s.school_classes, "about-timings": s.school_timings, "about-address": s.address,
    };
    Object.entries(map).forEach(([id, val]) => { const el = document.getElementById(id); if (el) el.textContent = val || ""; });
    observeReveals();
  }

  async function initAcademicsPage(bootstrap) {
    const s = bootstrap.settings || {};
    const el = document.getElementById("acad-timings");
    if (el) el.textContent = s.school_timings || "Update timings from Admin Panel";
    const data = await apiGet("/api/public/home");
    const grid = document.getElementById("acad-highlights");
    if (grid) {
      grid.innerHTML = (data.highlights || [])
        .map(
          (h, i) => `
          <div class="card reveal reveal-delay-${(i % 3) + 1}">
            <div class="icon-box">${icon(h.icon || "book", "ico-lg")}</div>
            <h3>${esc(h.title)}</h3>
            <p>${esc(h.description)}</p>
          </div>`
        )
        .join("");
    }
    observeReveals();
  }

  async function initNoticesPage() {
    const container = document.getElementById("notices-container");
    container.innerHTML = `<div class="skeleton"></div><div class="skeleton"></div>`;
    const list = await apiGet("/api/public/notices");
    const search = document.getElementById("notice-search");
    const filterWrap = document.getElementById("notice-filters");
    let currentCat = "All";
    const cats = ["All", ...new Set(list.map((n) => n.category || "General"))];
    if (filterWrap) {
      filterWrap.innerHTML = cats.map((c) => `<button class="filter-btn ${c === "All" ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
      filterWrap.querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", () => {
          filterWrap.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          currentCat = btn.dataset.cat;
          render();
        });
      });
    }
    function render() {
      const q = (search?.value || "").trim().toLowerCase();
      const filtered = list.filter((n) => (currentCat === "All" || n.category === currentCat) && (!q || n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)));
      container.innerHTML = filtered.length
        ? filtered.map((n, i) => renderNoticeCard(n, i)).join("")
        : `<div class="empty-state"><div class="empty-state-icon">${icon("search", "ico-xl")}</div><div>No matching notices found.</div></div>`;
      observeReveals(container);
    }
    search?.addEventListener("input", render);
    render();
  }

  async function initEventsPage() {
    const container = document.getElementById("events-container");
    container.innerHTML = `<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>`;
    const list = await apiGet("/api/public/events");
    container.innerHTML = list.length
      ? list.map((ev, i) => renderEventCard(ev, i)).join("")
      : `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-state-icon">${icon("calendar", "ico-xl")}</div><div>No events added yet.</div></div>`;
    observeReveals(container);
  }

  async function initFacultyPage() {
    const container = document.getElementById("faculty-container");
    container.innerHTML = `<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>`;
    const list = await apiGet("/api/public/faculty");
    const search = document.getElementById("faculty-search");
    function render() {
      const q = (search?.value || "").trim().toLowerCase();
      const filtered = list.filter((f) => !q || f.name.toLowerCase().includes(q) || f.department.toLowerCase().includes(q) || f.designation.toLowerCase().includes(q));
      if (!filtered.length) {
        container.innerHTML = `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-state-icon">${icon("users", "ico-xl")}</div><div>No matching staff profiles found.</div></div>`;
        return;
      }
      container.innerHTML = filtered
        .map((f, i) => {
          const initial = (f.name || "S").replace(/[^A-Za-z]/g, "").charAt(0).toUpperCase() || "S";
          const avatar = f.photo_url ? `<img class="faculty-photo" src="${esc(f.photo_url)}" alt="${esc(f.name)}" />` : `<div class="faculty-photo">${esc(initial)}</div>`;
          return `<div class="card faculty-card reveal reveal-delay-${(i % 3) + 1}">
            ${avatar}
            <h3 style="margin-bottom:4px;">${esc(f.name)}</h3>
            <div style="color:var(--accent);font-weight:700;font-size:.86rem;margin-bottom:8px;">${esc(f.designation)}</div>
            <span class="badge badge-primary" style="margin-bottom:10px;">${esc(f.department)}</span>
            ${f.qualification ? `<p style="font-size:.84rem;"><strong>Qualification:</strong> ${esc(f.qualification)}</p>` : ""}
            ${f.experience ? `<p style="font-size:.84rem;"><strong>Experience:</strong> ${esc(f.experience)}</p>` : ""}
            ${f.bio ? `<p style="font-size:.85rem;margin-top:8px;">${esc(f.bio)}</p>` : ""}
          </div>`;
        })
        .join("");
      observeReveals(container);
    }
    search?.addEventListener("input", render);
    render();
  }

  async function initGalleryPage() {
    const container = document.getElementById("gallery-container");
    container.innerHTML = `<div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div>`;
    const list = await apiGet("/api/public/gallery");
    const filterWrap = document.getElementById("gallery-filters");
    let currentCat = "All";
    const cats = ["All", ...new Set(list.map((g) => g.category || "Campus"))];
    if (filterWrap) {
      filterWrap.innerHTML = cats.map((c) => `<button class="filter-btn ${c === "All" ? "active" : ""}" data-cat="${esc(c)}">${esc(c)}</button>`).join("");
      filterWrap.querySelectorAll("button").forEach((btn) => {
        btn.addEventListener("click", () => {
          filterWrap.querySelectorAll("button").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          currentCat = btn.dataset.cat;
          render();
        });
      });
    }
    function render() {
      galleryItemsCache = list.filter((g) => currentCat === "All" || g.category === currentCat);
      container.innerHTML = galleryItemsCache.length
        ? galleryItemsCache.map((g, i) => renderGalleryCard(g, i)).join("")
        : `<div class="empty-state" style="grid-column:1/-1;"><div class="empty-state-icon">${icon("image", "ico-xl")}</div><div>No photos uploaded yet.</div></div>`;
      observeReveals(container);
    }
    render();
  }

  async function initCustomPage() {
    const slug = new URLSearchParams(window.location.search).get("slug") || "";
    const titleEl = document.getElementById("dyn-page-title");
    const subEl = document.getElementById("dyn-page-subtitle");
    const crumbEl = document.getElementById("dyn-page-crumb");
    const bodyEl = document.getElementById("dyn-page-content");
    if (!slug) { titleEl.textContent = "Page Not Specified"; bodyEl.innerHTML = `<p>Please select a page from the Campus menu.</p>`; return; }
    try {
      const page = await apiGet(`/api/public/page/${encodeURIComponent(slug)}`);
      titleEl.textContent = page.title;
      subEl.textContent = page.subtitle || "";
      crumbEl.textContent = page.title;
      document.title = `${page.title} | PM SHRI Government Adarsha Vidyalaya`;
      bodyEl.innerHTML = page.content_html || "<p></p>";
    } catch {
      titleEl.textContent = "Page Not Found";
      bodyEl.innerHTML = `<div class="empty-state"><div class="empty-state-icon">${icon("file", "ico-xl")}</div><div>This page does not exist or is saved as a draft.</div><br/><a class="btn btn-primary" href="/index.html">Back to Home</a></div>`;
    }
    observeReveals();
  }

  async function initContactPage(bootstrap) {
    const s = bootstrap.settings || {};
    const setText = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val || ""; };
    setText("contact-address", s.address);
    setText("contact-phone", s.phone);
    setText("contact-email", s.email);
    setText("contact-hours", s.office_hours);

    const form = document.getElementById("inquiry-form");
    const msgBox = document.getElementById("inquiry-status");
    form?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      const oldText = btn.textContent;
      btn.disabled = true; btn.textContent = "Sending..."; msgBox.innerHTML = "";
      try {
        const res = await fetch("/api/public/inquiry", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: form.name.value.trim(), phone: form.phone.value.trim(), email: form.email.value.trim(),
            subject: form.subject.value.trim(), message: form.message.value.trim(),
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Submission failed");
        msgBox.innerHTML = `<div class="alert alert-success">Submitted: ${esc(data.message)}</div>`;
        form.reset();
      } catch (err) {
        msgBox.innerHTML = `<div class="alert alert-error">${esc(err.message)}</div>`;
      } finally {
        btn.disabled = false; btn.textContent = oldText;
      }
    });
    observeReveals();
  }

  document.addEventListener("DOMContentLoaded", async () => {
    try {
      const bootstrap = await apiGet("/api/public/bootstrap");
      injectChrome(bootstrap);
      const page = document.body.dataset.page;
      if (page === "home") await initHomePage();
      else if (page === "about") await initAboutPage(bootstrap);
      else if (page === "academics") await initAcademicsPage(bootstrap);
      else if (page === "notices") await initNoticesPage();
      else if (page === "events") await initEventsPage();
      else if (page === "faculty") await initFacultyPage();
      else if (page === "gallery") await initGalleryPage();
      else if (page === "custom") await initCustomPage();
      else if (page === "contact") await initContactPage(bootstrap);
      observeReveals();
    } catch (err) {
      console.error("Failed to load school data:", err);
    }
  });

  // v7 Interactive Enhancements: Scroll Progress Bar + Subtle 3D Card Tilt (desktop)
  function initV7Motion() {
    if (!document.getElementById("scroll-progress-bar")) {
      const bar = document.createElement("div");
      bar.id = "scroll-progress-bar";
      bar.className = "scroll-progress-bar";
      document.body.appendChild(bar);
      window.addEventListener("scroll", () => {
        const h = document.documentElement.scrollHeight - window.innerHeight;
        const pct = h > 0 ? Math.min(100, (window.scrollY / h) * 100) : 0;
        bar.style.width = pct + "%";
      }, { passive: true });
    }
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      document.querySelectorAll(".highlight-card, .stat-card, .download-card, .dept-card").forEach((card) => {
        if (card.dataset.tiltBound) return;
        card.dataset.tiltBound = "1";
        card.addEventListener("mousemove", (e) => {
          const r = card.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width - 0.5;
          const y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform = `perspective(700px) rotateX(${(-y * 5).toFixed(2)}deg) rotateY(${(x * 5).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener("mouseleave", () => { card.style.transform = ""; });
      });
    }
  }
  document.addEventListener("DOMContentLoaded", () => setTimeout(initV7Motion, 250));


  // ================= V8: KANNADA <-> ENGLISH SWITCHER, SVYM, CONTACT STRIP & SEO =================
  const V8_ICONS = {
    phone: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>`,
    mail: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>`,
    youtube: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17"/><path d="m10 15 5-3-5-3v6Z"/></svg>`,
    facebook: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg>`,
    instagram: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>`,
    x: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4l11.733 16h4.267l-11.733-16z"/><path d="M4 20l6.768-6.768m2.46-2.46L20 4"/></svg>`,
  };

  const I18N_MAP = {
    kn: {
      "Home": "ಮುಖಪುಟ",
      "About": "ನಮ್ಮ ಬಗ್ಗೆ",
      "Academics": "ಶೈಕ್ಷಣಿಕ",
      "Labs & Sims": "ಪ್ರಯೋಗಾಲಯಗಳು",
      "Clubs": "ಕ್ಲಬ್‌ಗಳು",
      "Faculty": "ಶಿಕ್ಷಕರು",
      "Notices": "ಸೂಚನೆಗಳು",
      "Events": "ಕಾರ್ಯಕ್ರಮಗಳು",
      "Gallery": "ಗ್ಯಾಲರಿ",
      "Contact": "ಸಂಪರ್ಕಿಸಿ",
      "btn_open_svym": "ಡಿಜಿಟಲ್ ತರಗತಿ ತೆರೆಯಿರಿ",
      "btn_all_labs": "ಎಲ್ಲಾ ಪ್ರಯೋಗಾಲಯಗಳನ್ನು ನೋಡಿ",
      "svym_eyebrow": "ಡಿಜಿಟಲ್ ಕಲಿಕಾ ಉಪಕ್ರಮ",
      "phone_lbl": "ದೂರವಾಣಿ",
      "email_lbl": "ಇಮೇಲ್",
    },
    en: {
      "btn_open_svym": "Open Digital Classroom",
      "btn_all_labs": "Explore All Labs & Sims",
      "svym_eyebrow": "Digital Learning Initiative",
      "phone_lbl": "Phone",
      "email_lbl": "Email",
    },
  };

  function applyLang(lang) {
    if (typeof window.__applySiteLang === "function") {
      window.__applySiteLang(lang);
      return;
    }
    document.body.classList.toggle("lang-kn", lang === "kn");
    localStorage.setItem("pmshri_lang", lang);
    const btn = document.getElementById("lang-toggle-btn");
    if (btn) btn.textContent = lang === "kn" ? "English" : "ಕನ್ನಡ";
  }

  function injectLangToggle() {
    const bind = () => {
      const btn = document.getElementById("lang-toggle-btn");
      if (!btn || btn.dataset.bound) return false;
      btn.dataset.bound = "1";
      const cur = localStorage.getItem("pmshri_lang") || "en";
      btn.textContent = cur === "kn" ? "English" : "ಕನ್ನಡ";
      btn.onclick = () => {
        const next = (localStorage.getItem("pmshri_lang") || "en") === "en" ? "kn" : "en";
        applyLang(next);
      };
      if (cur === "kn") applyLang("kn");
      return true;
    };
    if (!bind()) setTimeout(bind, 180);
  }

  async function initV8Features() {
    injectLangToggle();
    // Lazy-load high quality images without layout shift
    document.querySelectorAll("img").forEach((img) => {
      if (!img.hasAttribute("loading")) img.setAttribute("loading", "lazy");
      if (!img.hasAttribute("decoding")) img.setAttribute("decoding", "async");
    });

    try {
      const res = await fetch("/api/public/home", { cache: "no-store" });
      const data = await res.json();
      const s = data.settings || {};

      // Apply SEO meta tags dynamically
      if (s.seo_title && document.body.dataset.page === "home") document.title = s.seo_title;
      const descMeta = document.querySelector('meta[name="description"]');
      if (descMeta && s.seo_description) descMeta.setAttribute("content", s.seo_description);
      if (s.seo_keywords && !document.querySelector('meta[name="keywords"]')) {
        const km = document.createElement("meta");
        km.name = "keywords"; km.content = s.seo_keywords;
        document.head.appendChild(km);
      }
      if (!document.getElementById("ld-json-school")) {
        const ld = document.createElement("script");
        ld.id = "ld-json-school";
        ld.type = "application/ld+json";
        ld.textContent = JSON.stringify({
          "@context": "https://schema.org",
          "@type": "EducationalOrganization",
          "name": s.school_name || "PM SHRI Government Adarsha Vidyalaya",
          "description": s.seo_description || "",
          "address": { "@type": "PostalAddress", "addressLocality": "Chamarajanagar", "addressRegion": "Karnataka", "addressCountry": "IN" },
        });
        document.head.appendChild(ld);
      }

      // SVYM Digital Classroom section
      const svymSec = document.getElementById("sec-svym");
      if (svymSec) {
        if (s.show_svym_section === "0") {
          svymSec.style.display = "none";
        } else {
          if (s.svym_title) document.getElementById("svym-title").textContent = s.svym_title;
          if (s.svym_subtitle) document.getElementById("svym-subtitle").textContent = s.svym_subtitle;
          if (s.svym_description) document.getElementById("svym-description").textContent = s.svym_description;
          const pills = (s.svym_highlights || "Smart Board Lessons|Science & Maths Visuals|Interactive Assessments").split("|").map((x) => x.trim()).filter(Boolean);
          const pBox = document.getElementById("svym-highlights");
          if (pBox) pBox.innerHTML = pills.map((p) => `<span class="svym-pill">${esc(p)}</span>`).join("");
          if (s.svym_image_url) {
            const mBox = document.getElementById("svym-media");
            if (mBox) mBox.innerHTML = `<img src="${esc(s.svym_image_url)}" alt="${esc(s.svym_title || "SVYM Digital Classroom")}" loading="lazy" decoding="async" />`;
          }
        }
      }

      // Contact & Social Media strip with crisp vector icons
      const cStrip = document.getElementById("home-contact-strip");
      if (cStrip) {
        const phone = (s.contact_phone_display || s.phone || "[Add School Phone Number]").trim();
        const email = (s.contact_email_display || s.email || "[Add School Email Address]").trim();
        const phoneHref = /^\+?[\d\s\-()]{7,}$/.test(phone) ? `tel:${phone.replace(/\s+/g, "")}` : "/contact.html";
        const emailHref = email.includes("@") ? `mailto:${email}` : "/contact.html";
        const cards = [
          { ico: V8_ICONS.phone, label: "Phone", val: phone, href: phoneHref },
          { ico: V8_ICONS.mail, label: "Email", val: email, href: emailHref },
        ];
        [
          ["YouTube", V8_ICONS.youtube, s.social_youtube, s.social_youtube_handle],
          ["Facebook", V8_ICONS.facebook, s.social_facebook, s.social_facebook_handle],
          ["Instagram", V8_ICONS.instagram, s.social_instagram, s.social_instagram_handle],
          ["X / Twitter", V8_ICONS.x, s.social_x, s.social_x_handle],
        ].forEach(([name, ico, url, handle]) => {
          if ((url && url.trim()) || (handle && handle.trim())) {
            cards.push({
              ico,
              label: name,
              val: (handle || name).trim(),
              href: url && /^https?:\/\//i.test(url.trim()) ? url.trim() : "#",
              ext: true,
            });
          }
        });
        cStrip.innerHTML = cards.map((c) => `
          <a class="contact-chip-card" href="${esc(c.href)}" ${c.ext ? 'target="_blank" rel="noopener"' : ""}>
            <span class="contact-ico-wrap">${c.ico}</span>
            <span class="contact-chip-meta"><small>${esc(c.label)}</small><strong>${esc(c.val)}</strong></span>
          </a>`).join("");
      }

      // Default language on very first visit
      if (!localStorage.getItem("pmshri_lang") && s.default_lang === "kn") {
        applyLang("kn");
      } else {
        applyLang(localStorage.getItem("pmshri_lang") || "en");
      }
    } catch (_) {}
  }
  document.addEventListener("DOMContentLoaded", () => setTimeout(initV8Features, 320));


  // V11 Vector Icon Enhancer: Crisp static thin-stroke icons on section headings & quick actions
  function enhanceVectorIcons() {
    const map = [
      ["sec-svym", `<svg class="v-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="3" width="20" height="14" rx="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>`],
      ["sec-downloads", `<svg class="v-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`],
      ["sec-faqs", `<svg class="v-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`],
      ["sec-gallery-preview", `<svg class="v-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>`],
      ["sec-principal", `<svg class="v-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`],
      ["sec-achievements", `<svg class="v-ico" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`],
    ];
    map.forEach(([id, svg]) => {
      const sec = document.getElementById(id);
      if (!sec) return;
      const h = sec.querySelector(".section-title, h2");
      if (h && !h.querySelector(".v-ico")) {
        h.insertAdjacentHTML("afterbegin", `<span class="v-ico-3d">${svg}</span> `);
        h.style.display = "flex";
        h.style.alignItems = "center";
        h.style.gap = "10px";
        h.style.flexWrap = "wrap";
      }
    });
  }
  document.addEventListener("DOMContentLoaded", () => setTimeout(enhanceVectorIcons, 200));


  // ================= V16 FACILITIES, ACHIEVEMENTS, RESULTS & DYNAMIC CLUBS =================
  const FAC_ICONS = {
    book: `<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>`,
    shoe: `<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 15c0-2 2-3 4-3l3-4 4 3c2 1 5 1 7 2v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2z"/><path d="M7 15h10"/></svg>`,
    shirt: `<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>`,
    milk: `<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2h8"/><path d="M9 2v2.789a4 4 0 0 1-.672 2.219l-.656.984A4 4 0 0 0 7 10.212V20a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2v-9.789a4 4 0 0 0-.672-2.219l-.656-.984A4 4 0 0 1 15 4.788V2"/><path d="M7 15a6.472 6.472 0 0 1 5 0 6.47 6.47 0 0 0 5 0"/></svg>`,
    nutrition: `<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22c4.5 0 7-4 7-9 0-5.5-3.2-11-7-11S5 7.5 5 13c0 5 2.5 9 7 9z"/><path d="M9.5 14.5c.8 1.2 2 1.8 3.5 1.5"/></svg>`,
    meal: `<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11h18"/><path d="M4 11a8 8 0 0 0 16 0"/><path d="M8 21h8"/><path d="M12 19v2"/><path d="M8 7c0-1.5 1-2.5 1-4"/><path d="M12 7c0-1.5 1-2.5 1-4"/><path d="M16 7c0-1.5 1-2.5 1-4"/></svg>`,
    water: `<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z"/></svg>`,
    lab: `<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6.5L4.5 19a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9.5V3"/></svg>`,
    hostel: `<svg class="ico ico-lg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 21h18"/><path d="M5 21V7l7-4 7 4v14"/><path d="M9 9h1"/><path d="M14 9h1"/><path d="M9 13h1"/><path d="M14 13h1"/><path d="M10 21v-4h4v4"/></svg>`,
  };
  const CHECK_SVG = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>`;

  function renderFacilityCard(f) {
    const ico = FAC_ICONS[f.icon_key] || FAC_ICONS.book;
    const bullets = String(f.highlights || "").split("|").map((x) => x.trim()).filter(Boolean);
    return `
      <article class="nie-facility-card">
        <div class="nie-fac-head">
          <span class="nie-fac-ico">${ico}</span>
          <span class="nie-fac-badge">${esc(f.schedule_badge || f.category || "Facility")}</span>
        </div>
        ${f.image_url ? `<img class="nie-fac-photo" src="${esc(f.image_url)}" alt="${esc(f.title)}" loading="lazy" />` : ""}
        <h3 class="nie-fac-card-title">${esc(f.title)}</h3>
        <p style="margin:0;font-size:.92rem;color:var(--text-muted);line-height:1.6;">${esc(f.description)}</p>
        ${bullets.length ? `<ul class="nie-fac-checks">${bullets.map((b) => `<li>${CHECK_SVG}<span>${esc(b)}</span></li>`).join("")}</ul>` : ""}
      </article>`;
  }

  function syncDynamicFavicon(logoUrl) {
    if (!logoUrl) return;
    let link = document.getElementById("dynamic-favicon") || document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.href = logoUrl;
    const apple = document.getElementById("dynamic-apple-icon");
    if (apple) apple.href = logoUrl;
  }

  async function initV16Features() {
    const page = document.body.dataset.page || "";
    try {
      // Always sync browser tab favicon with uploaded school logo
      fetch("/api/public/bootstrap", { cache: "no-store" }).then((r) => r.ok ? r.json() : null).then((b) => {
        if (b && b.settings && b.settings.logo_url) syncDynamicFavicon(b.settings.logo_url);
        if (b && b.settings && b.settings.established_year) setText("about-est", b.settings.established_year);
      }).catch(() => {});

      if (page === "about") {
        const res = await fetch("/api/public/milestones", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          const rm = document.getElementById("about-roadmap");
          if (rm && data.milestones) {
            rm.innerHTML = data.milestones.map((m) => `
              <div class="roadmap-item">
                <span class="roadmap-dot" aria-hidden="true"></span>
                <div class="roadmap-card">
                  <div class="roadmap-head">
                    <span class="roadmap-year">${esc(m.year_str)}</span>
                    <span class="nie-fac-badge">${esc(m.category || "Milestone")}</span>
                  </div>
                  <h3 class="roadmap-title">${esc(m.title)}</h3>
                  <p style="margin:0;font-size:.93rem;color:var(--text-muted);line-height:1.65;">${esc(m.description)}</p>
                </div>
              </div>`).join("");
          }
        }
      }
      if (page === "home") {
        const res = await fetch("/api/public/home", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();

        // Update NIE-style overlapping stats strip
        const tot = (data.strength_totals && data.strength_totals.total) ? data.strength_totals.total : 0;
        const latestSslc = (data.sslc_results && data.sslc_results[0]) ? data.sslc_results[0].pass_percent : "—";
        const facCount = (data.facilities || []).length;
        const elStr = document.getElementById("stat-strength");
        const elSslc = document.getElementById("stat-sslc");
        const elFac = document.getElementById("stat-facilities");
        if (elStr) elStr.textContent = String(tot);
        if (elSslc) elSslc.textContent = String(latestSslc);
        if (elFac) elFac.textContent = `${facCount}+`;

        // Render Home Facilities (top 6 welfare & nutrition cards)
        const hf = document.getElementById("home-facilities");
        if (hf && data.facilities) {
          const nonHostels = data.facilities.filter((f) => (f.category || "").toLowerCase() !== "hostels");
          hf.innerHTML = nonHostels.slice(0, 6).map(renderFacilityCard).join("");
        }
        // Render NIE-Style Two-Column Hostels Spotlight (Girls & Boys)
        const hh = document.getElementById("home-hostels");
        if (hh && data.facilities) {
          const hostels = data.facilities.filter((f) => (f.category || "").toLowerCase() === "hostels");
          hh.innerHTML = hostels.map((h) => {
            const bullets = String(h.highlights || "").split("|").map((x) => x.trim()).filter(Boolean);
            return `
              <article class="nie-hostel-card">
                <div class="nie-hostel-head">
                  <div style="display:flex;align-items:center;gap:14px;">
                    <span class="nie-hostel-ico">${FAC_ICONS.hostel}</span>
                    <div>
                      <h3 class="nie-hostel-title">${esc(h.title)}</h3>
                      <span class="nie-fac-badge" style="margin-top:4px;display:inline-block;">${esc(h.schedule_badge || "Residential Hostel")}</span>
                    </div>
                  </div>
                </div>
                ${h.image_url ? `<img class="nie-fac-photo" src="${esc(h.image_url)}" alt="${esc(h.title)}" loading="lazy" />` : ""}
                <p style="margin:0;font-size:.94rem;color:var(--text-muted);line-height:1.65;">${esc(h.description)}</p>
                ${bullets.length ? `<ul class="nie-fac-checks">${bullets.map((b) => `<li>${CHECK_SVG}<span>${esc(b)}</span></li>`).join("")}</ul>` : ""}
              </article>`;
          }).join("");
        }

        // Render Dynamic Achievements
        const ha = document.getElementById("home-achievements");
        if (ha && data.achievements) {
          ha.innerHTML = data.achievements.length
            ? data.achievements.map((a) => `
              <div class="achievement-card">
                ${a.image_url ? `<img class="achievement-photo" src="${esc(a.image_url)}" alt="${esc(a.title)}" loading="lazy" />` : `<span class="achievement-ico"><svg class="ico ico-lg" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg></span>`}
                <div class="achievement-meta"><span>${esc(a.category || "Achievement")}</span><span>${esc(a.year_str || "")}</span></div>
                <h3>${esc(a.title)}</h3>
                ${a.student_or_team ? `<div style="font-size:.82rem;color:#bfdbfe;font-weight:600;margin-bottom:6px;">${esc(a.student_or_team)}</div>` : ""}
                <p>${esc(a.description)}</p>
              </div>`).join("")
            : `<div class="empty-state" style="grid-column:1/-1;color:#fff;">Add achievements from Admin Panel &rarr; Achievements.</div>`;
        }

        // Render SSLC Results & Strength Snapshot (replacing School Events on homepage)
        const hrs = document.getElementById("home-results-snapshot");
        if (hrs) {
          const rows = (data.sslc_results || []).slice(0, 3);
          const st = data.strength_totals || { boys: 0, girls: 0, total: 0 };
          hrs.innerHTML = `
            <div class="nie-table-card" style="padding:20px;">
              <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:18px;text-align:center;">
                <div style="background:rgba(16,42,86,0.06);padding:12px 8px;border-radius:10px;">
                  <div style="font-size:1.45rem;font-weight:800;color:var(--primary-deep);">${st.total}</div>
                  <div style="font-size:.76rem;color:var(--text-muted);font-weight:700;">Total Students</div>
                </div>
                <div style="background:rgba(37,99,235,0.08);padding:12px 8px;border-radius:10px;">
                  <div style="font-size:1.45rem;font-weight:800;color:#1d4ed8;">${st.boys}</div>
                  <div style="font-size:.76rem;color:var(--text-muted);font-weight:700;">Boys</div>
                </div>
                <div style="background:rgba(219,39,119,0.08);padding:12px 8px;border-radius:10px;">
                  <div style="font-size:1.45rem;font-weight:800;color:#be185d;">${st.girls}</div>
                  <div style="font-size:.76rem;color:var(--text-muted);font-weight:700;">Girls</div>
                </div>
              </div>
              <div style="font-weight:700;font-size:.86rem;color:var(--text-muted);text-transform:uppercase;letter-spacing:.05em;margin-bottom:10px;">Recent SSLC Board Results</div>
              <div style="display:flex;flex-direction:column;gap:10px;">
                ${rows.map((r) => {
                  const num = parseFloat(String(r.pass_percent).replace(/[^0-9.]/g, "")) || 0;
                  return `
                    <div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border:1px solid var(--border);border-radius:10px;">
                      <div><strong>${esc(r.academic_year)}</strong> <span style="font-size:.82rem;color:var(--text-muted);">(${r.passed}/${r.appeared} passed)</span></div>
                      <div class="pass-bar-wrap" style="max-width:155px;">
                        <div class="pass-bar"><div class="pass-bar-fill" style="width:${Math.min(100, num)}%;"></div></div>
                        <strong style="color:#047857;font-size:.88rem;">${esc(r.pass_percent)}</strong>
                      </div>
                    </div>`;
                }).join("")}
              </div>
            </div>`;
        }
      }

      if (page === "results") {
        const res = await fetch("/api/public/results", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const sslc = data.sslc_results || [];
        const strength = data.student_strength || [];
        const tot = data.totals || { boys: 0, girls: 0, total: 0 };

        setText("kpi-latest-pass", sslc[0] ? sslc[0].pass_percent : "—");
        setText("kpi-total-strength", String(tot.total));
        setText("kpi-total-boys", String(tot.boys));
        setText("kpi-total-girls", String(tot.girls));

        const sBody = document.getElementById("sslc-results-body");
        if (sBody) {
          sBody.innerHTML = sslc.length
            ? sslc.map((r) => {
              const num = parseFloat(String(r.pass_percent).replace(/[^0-9.]/g, "")) || 0;
              return `
                <tr>
                  <td><strong>${esc(r.academic_year)}</strong></td>
                  <td>${r.appeared}</td>
                  <td>${r.passed}</td>
                  <td>
                    <div class="pass-bar-wrap">
                      <div class="pass-bar"><div class="pass-bar-fill" style="width:${Math.min(100, num)}%;"></div></div>
                      <strong style="color:#047857;">${esc(r.pass_percent)}</strong>
                    </div>
                  </td>
                  <td><span class="badge badge-accent">${r.distinctions}</span></td>
                  <td>${r.first_class}</td>
                  <td style="font-size:.86rem;color:var(--text-muted);">${esc(r.topper_info || "—")}</td>
                </tr>`;
            }).join("")
            : `<tr><td colspan="7" style="text-align:center;padding:24px;">No SSLC results added yet.</td></tr>`;
        }

        const stBody = document.getElementById("strength-body");
        const stFoot = document.getElementById("strength-foot");
        if (stBody) {
          stBody.innerHTML = strength.map((r) => {
            const b = Number(r.boys || 0), g = Number(r.girls || 0), t = b + g;
            const bPct = t ? Math.round((b / t) * 100) : 50;
            const gPct = 100 - bPct;
            return `
              <tr>
                <td><strong>${esc(r.class_name)}</strong></td>
                <td>${r.sections}</td>
                <td>${b}</td>
                <td>${g}</td>
                <td><strong>${t}</strong></td>
                <td>
                  <div class="ratio-bar" title="Boys ${bPct}% / Girls ${gPct}%">
                    <div class="ratio-boys" style="width:${bPct}%;"></div>
                    <div class="ratio-girls" style="width:${gPct}%;"></div>
                  </div>
                  <div style="font-size:.74rem;color:var(--text-muted);margin-top:4px;">Boys ${bPct}% &bull; Girls ${gPct}%</div>
                </td>
              </tr>`;
          }).join("");
        }
        if (stFoot) {
          const totalSec = strength.reduce((acc, r) => acc + Number(r.sections || 0), 0);
          stFoot.innerHTML = `<tr><td>Grand Total (Classes 6–10)</td><td>${totalSec}</td><td>${tot.boys}</td><td>${tot.girls}</td><td>${tot.total}</td><td>100% Enrolled</td></tr>`;
        }
      }

      if (page === "facilities") {
        const res = await fetch("/api/public/facilities", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const allFac = data.facilities || [];
        const grid = document.getElementById("facilities-grid");
        const render = (cat) => {
          const list = cat === "all" ? allFac : allFac.filter((f) => (f.category || "").toLowerCase() === cat.toLowerCase());
          if (grid) grid.innerHTML = list.length ? list.map(renderFacilityCard).join("") : `<div class="empty-state">No facilities found in this category.</div>`;
        };
        render("all");
        document.querySelectorAll("#facilities-filters .filter-pill").forEach((btn) => {
          btn.onclick = () => {
            document.querySelectorAll("#facilities-filters .filter-pill").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            render(btn.dataset.cat);
          };
        });
      }


      if (page === "achievements") {
        const [resAch, resMil] = await Promise.all([
          fetch("/api/public/achievements", { cache: "no-store" }),
          fetch("/api/public/milestones", { cache: "no-store" })
        ]);
        const achData = resAch.ok ? await resAch.json() : { achievements: [] };
        const milData = resMil.ok ? await resMil.json() : { milestones: [] };
        const allAch = achData.achievements || [];

        const acadCount = allAch.filter((a) => /acad|stem|atl|science|math|robot/i.test(`${a.category || ""} ${a.title || ""}`)).length;
        const sportsCount = allAch.filter((a) => /sport|cultur|art|music|dance|athlet|yoga/i.test(`${a.category || ""} ${a.title || ""}`)).length;
        setText("ach-kpi-total", String(allAch.length));
        setText("ach-kpi-acad", String(acadCount));
        setText("ach-kpi-sports", String(sportsCount));

        const ACH_3D_ICONS = {
          academics: `<svg class="ico ico-lg" viewBox="0 0 24 24"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>`,
          stem: `<svg class="ico ico-lg" viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M9 1v3M15 1v3M9 20v3M15 20v3M20 9h3M20 14h3M1 9h3M1 14h3"/></svg>`,
          sports: `<svg class="ico ico-lg" viewBox="0 0 24 24"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55-.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>`,
          culture: `<svg class="ico ico-lg" viewBox="0 0 24 24"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>`,
          school: `<svg class="ico ico-lg" viewBox="0 0 24 24"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`
        };
        const pickAchIcon = (cat) => {
          const c = String(cat || "").toLowerCase();
          if (c.includes("stem") || c.includes("atl") || c.includes("tech")) return ACH_3D_ICONS.stem;
          if (c.includes("sport") || c.includes("athlet")) return ACH_3D_ICONS.sports;
          if (c.includes("cultur") || c.includes("art")) return ACH_3D_ICONS.culture;
          if (c.includes("acad") || c.includes("sslc")) return ACH_3D_ICONS.academics;
          return ACH_3D_ICONS.school;
        };

        const grid = document.getElementById("achievements-page-grid");
        const renderAch = (cat) => {
          const list = cat === "all"
            ? allAch
            : allAch.filter((a) => `${a.category || ""} ${a.title || ""}`.toLowerCase().includes(cat.toLowerCase()));
          if (!grid) return;
          grid.innerHTML = list.length ? list.map((a) => `
            <article class="nie-fac-card">
              <div class="nie-fac-top">
                <span class="nie-fac-ico" aria-hidden="true">${pickAchIcon(a.category)}</span>
                <div style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;">
                  <span class="nie-fac-badge">${esc(a.category || "Achievement")}</span>
                  ${a.year_str ? `<span class="nie-fac-badge" style="background:rgba(11,34,61,.08);color:#0b223d;">${esc(a.year_str)}</span>` : ""}
                </div>
              </div>
              ${a.image_url ? `<img class="nie-fac-photo" src="${esc(a.image_url)}" alt="${esc(a.title)}" loading="lazy" />` : ""}
              <h3 class="nie-fac-card-title">${esc(a.title)}</h3>
              ${a.student_or_team ? `<div style="font-size:.86rem;color:#9b1c2c;font-weight:700;">${esc(a.student_or_team)}</div>` : ""}
              <p style="margin:0;font-size:.93rem;color:var(--text-muted);line-height:1.65;">${esc(a.description)}</p>
            </article>`).join("") : `<div class="empty-state" style="grid-column:1/-1;">No achievements found in this category yet.</div>`;
        };
        renderAch("all");

        document.querySelectorAll("#achievements-filters .filter-pill").forEach((btn) => {
          btn.onclick = () => {
            document.querySelectorAll("#achievements-filters .filter-pill").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            renderAch(btn.dataset.cat);
          };
        });

        const rm = document.getElementById("achievements-roadmap");
        if (rm && milData.milestones) {
          rm.innerHTML = milData.milestones.map((m) => `
            <div class="roadmap-item">
              <span class="roadmap-dot" aria-hidden="true"></span>
              <div class="roadmap-card">
                <div class="roadmap-head">
                  <span class="roadmap-year">${esc(m.year_str)}</span>
                  <span class="nie-fac-badge">${esc(m.category || "Milestone")}</span>
                </div>
                <h3 class="roadmap-title">${esc(m.title)}</h3>
                <p style="margin:0;font-size:.93rem;color:var(--text-muted);line-height:1.65;">${esc(m.description)}</p>
              </div>
            </div>`).join("");
        }
      }

      if (page === "clubs") {
        const res = await fetch("/api/public/clubs", { cache: "no-store" });
        if (!res.ok) return;
        const data = await res.json();
        const grid = document.getElementById("dynamic-clubs-grid");
        if (grid && data.clubs) {
          grid.innerHTML = data.clubs.map((c) => {
            const tags = String(c.activities || "").split("|").map((x) => x.trim()).filter(Boolean);
            return `
              <article class="nie-club-card">
                ${c.image_url ? `<img class="nie-club-photo" src="${esc(c.image_url)}" alt="${esc(c.name)}" loading="lazy" />` : ""}
                <div class="nie-club-body">
                  <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                    <span class="nie-fac-badge">${esc(c.category || "Club")}</span>
                    ${c.meeting_schedule ? `<span style="font-size:.78rem;color:var(--text-muted);font-weight:600;">${esc(c.meeting_schedule)}</span>` : ""}
                  </div>
                  <h3 class="nie-fac-card-title">${esc(c.name)}</h3>
                  ${c.tagline ? `<div style="font-size:.84rem;color:#9b1c2c;font-weight:600;">${esc(c.tagline)}</div>` : ""}
                  <p style="margin:0;font-size:.91rem;color:var(--text-muted);line-height:1.6;">${esc(c.description)}</p>
                  ${c.coordinator ? `<div style="font-size:.82rem;color:var(--text);font-weight:600;">Coordinator: ${esc(c.coordinator)}</div>` : ""}
                  ${tags.length ? `<div class="nie-club-tags">${tags.map((t) => `<span class="nie-club-tag">${esc(t)}</span>`).join("")}</div>` : ""}
                </div>
              </article>`;
          }).join("");
        }
      }
      if (typeof window.__retranslateIfKn === "function") window.__retranslateIfKn();
    } catch (_) {}
  }
  document.addEventListener("DOMContentLoaded", () => setTimeout(initV16Features, 200));


  // ================= V19 VISUAL PAGE STUDIO RUNTIME, LIVE PREVIEW & EXTRA UX =================
  function renderCustomSectionHTML(sec) {
    const imgHtml = sec.image_url ? `<img class="custom-sec-img" src="${esc(sec.image_url)}" alt="${esc(sec.title)}" loading="lazy" decoding="async" />` : "";
    const ctaHtml = (sec.cta_label && sec.cta_url) ? `<div style="margin-top:16px;"><a class="btn ${sec.block_type === "callout" ? "btn-accent" : "btn-primary"}" href="${esc(sec.cta_url)}">${esc(sec.cta_label)}</a></div>` : "";
    const kickerHtml = sec.kicker ? `<span class="section-kicker">${esc(sec.kicker)}</span>` : "";

    if (sec.block_type === "callout") {
      return `
        <section class="custom-page-section" data-custom-sec-id="${sec.id || "draft"}">
          <div class="container">
            <div class="custom-sec-callout">
              ${kickerHtml}
              <h2 class="section-title" style="margin:6px 0 10px;">${esc(sec.title)}</h2>
              <p style="margin:0;opacity:.92;line-height:1.7;max-width:78ch;">${esc(sec.body || "")}</p>
              ${imgHtml ? `<div style="margin-top:18px;max-width:560px;">${imgHtml}</div>` : ""}
              ${ctaHtml}
            </div>
          </div>
        </section>`;
    }

    if (sec.block_type === "split") {
      return `
        <section class="custom-page-section" data-custom-sec-id="${sec.id || "draft"}">
          <div class="container">
            <div class="custom-sec-card custom-sec-split">
              <div>
                ${kickerHtml}
                <h2 class="section-title" style="margin:6px 0 10px;">${esc(sec.title)}</h2>
                <p style="margin:0;color:var(--text-muted);line-height:1.75;white-space:pre-line;">${esc(sec.body || "")}</p>
                ${ctaHtml}
              </div>
              <div>${imgHtml || `<div class="nie-kpi-card" style="padding:36px;"><strong>${esc(sec.title)}</strong></div>`}</div>
            </div>
          </div>
        </section>`;
    }

    if (sec.block_type === "checklist") {
      const items = String(sec.body || "").split(/\r?\n|\|/).map((x) => x.trim()).filter(Boolean);
      return `
        <section class="custom-page-section" data-custom-sec-id="${sec.id || "draft"}">
          <div class="container">
            <div class="custom-sec-card">
              ${kickerHtml}
              <h2 class="section-title" style="margin:6px 0 14px;">${esc(sec.title)}</h2>
              <ul class="nie-fac-checks" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:12px;">
                ${items.map((it) => `<li>${CHECK_SVG}<span>${esc(it)}</span></li>`).join("")}
              </ul>
              ${ctaHtml}
            </div>
          </div>
        </section>`;
    }

    return `
      <section class="custom-page-section" data-custom-sec-id="${sec.id || "draft"}">
        <div class="container">
          <div class="custom-sec-card">
            ${kickerHtml}
            <h2 class="section-title" style="margin:6px 0 10px;">${esc(sec.title)}</h2>
            ${imgHtml ? `<div style="margin:14px 0;max-width:680px;">${imgHtml}</div>` : ""}
            <p style="margin:0;color:var(--text-muted);line-height:1.75;white-space:pre-line;">${esc(sec.body || "")}</p>
            ${ctaHtml}
          </div>
        </div>
      </section>`;
  }

  function applyBannerOverride(ov) {
    if (!ov) return;
    const isHome = (document.body.dataset.page || "") === "home";
    const banner = isHome ? document.getElementById("hero-section") : document.querySelector(".page-banner");
    if (!banner) return;
    if (ov.banner_kicker) {
      const k = banner.querySelector(".hero-badge, .section-kicker, .eyebrow");
      if (k) k.textContent = ov.banner_kicker;
    }
    if (ov.banner_title) {
      const h1 = banner.querySelector("h1");
      if (h1) h1.textContent = ov.banner_title;
    }
    if (ov.banner_subtitle) {
      const p = banner.querySelector("p.lead, p");
      if (p) p.textContent = ov.banner_subtitle;
    }
    if (ov.banner_image && !isHome) {
      banner.style.backgroundImage = `linear-gradient(135deg, rgba(7,27,54,0.82), rgba(127,29,45,0.72)), url('${ov.banner_image}')`;
      banner.style.backgroundSize = "cover";
      banner.style.backgroundPosition = "center";
    }
  }

  function mountCustomSections(sections) {
    document.querySelectorAll(".custom-page-section[data-studio-injected='1']").forEach((el) => el.remove());
    if (!sections || !sections.length) return;
    const main = document.querySelector("main") || document.getElementById("main-content");
    const banner = document.querySelector(".page-banner, #hero-section");
    const footer = document.getElementById("site-footer");
    const topSecs = sections.filter((s) => (s.placement || "bottom") === "top");
    const midSecs = sections.filter((s) => s.placement === "middle");
    const botSecs = sections.filter((s) => (s.placement || "bottom") === "bottom");

    const injectHTML = (htmlStr, fn) => {
      const wrap = document.createElement("div");
      wrap.innerHTML = htmlStr.trim();
      const node = wrap.firstElementChild;
      if (node) { node.setAttribute("data-studio-injected", "1"); fn(node); }
    };

    topSecs.reverse().forEach((s) => {
      if (banner && banner.parentNode) injectHTML(renderCustomSectionHTML(s), (n) => banner.parentNode.insertBefore(n, banner.nextSibling));
      else if (main) injectHTML(renderCustomSectionHTML(s), (n) => main.prepend(n));
    });
    midSecs.forEach((s) => {
      if (main && main.children.length > 1) {
        const midIdx = Math.floor(main.children.length / 2);
        injectHTML(renderCustomSectionHTML(s), (n) => main.insertBefore(n, main.children[midIdx]));
      } else if (main) {
        injectHTML(renderCustomSectionHTML(s), (n) => main.appendChild(n));
      }
    });
    botSecs.forEach((s) => {
      if (footer && footer.parentNode) injectHTML(renderCustomSectionHTML(s), (n) => footer.parentNode.insertBefore(n, footer));
      else if (main) injectHTML(renderCustomSectionHTML(s), (n) => main.appendChild(n));
    });
  }

  async function initV19StudioAndUX() {
    // 1. Load Page Overrides & Custom Sections for current page
    const pageKey = (document.body.dataset.page || "").trim().toLowerCase();
    if (pageKey) {
      try {
        const res = await fetch(`/api/public/page-config?page=${encodeURIComponent(pageKey)}`);
        if (res.ok) {
          const cfg = await res.json();
          if (cfg.override) applyBannerOverride(cfg.override);
          const getEditableBlocks = () => {
            const mainEl = document.querySelector("main") || document.body;
            const nodes = Array.from(mainEl.querySelectorAll("h1, h2, h3, h4, p, .section-kicker"))
              .filter((el) => !el.closest(".page-banner, #hero-section, .custom-page-section, script, style, .modal, .lightbox"))
              .filter((el) => el.childElementCount === 0 || (el.children.length <= 2 && el.textContent.trim().length > 2));
            nodes.forEach((el, idx) => { el.dataset.editBlock = `blk_${idx}`; });
            return nodes;
          };
          const applyContentBlocks = (blocksObj) => {
            if (!blocksObj || typeof blocksObj !== "object") return;
            const nodes = getEditableBlocks();
            nodes.forEach((el) => {
              const k = el.dataset.editBlock;
              if (k && typeof blocksObj[k] === "string" && blocksObj[k].trim() !== "") {
                el.textContent = blocksObj[k];
              }
            });
          };
          window.__v25GetEditableBlocks = getEditableBlocks;
          if (cfg.override && cfg.override.content_blocks_json) {
            try {
              const parsed = JSON.parse(cfg.override.content_blocks_json);
              setTimeout(() => applyContentBlocks(parsed), 240);
              setTimeout(() => applyContentBlocks(parsed), 850);
            } catch (_) {}
          }
          if (cfg.sections && cfg.sections.length) mountCustomSections(cfg.sections);
        }
      } catch (_) {}
    }

    // 2. Reading Progress Bar & Floating Back-to-Top Button
    if (!document.getElementById("scroll-progress-bar")) {
      const bar = document.createElement("div");
      bar.id = "scroll-progress-bar";
      document.body.appendChild(bar);
    }
    if (!document.getElementById("back-to-top-btn")) {
      const btn = document.createElement("button");
      btn.id = "back-to-top-btn";
      btn.type = "button";
      btn.title = "Back to Top";
      btn.setAttribute("aria-label", "Back to Top");
      btn.innerHTML = `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m18 15-6-6-6 6"/></svg>`;
      btn.onclick = () => window.scrollTo({ top: 0, behavior: "smooth" });
      document.body.appendChild(btn);
    }
    let scrollTicking = false;
    window.addEventListener("scroll", () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        scrollTicking = false;
        const docH = document.documentElement.scrollHeight - window.innerHeight;
        const ratio = docH > 0 ? Math.min(1, Math.max(0, window.scrollY / docH)) : 0;
        const bar = document.getElementById("scroll-progress-bar");
        if (bar) bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
        const btn = document.getElementById("back-to-top-btn");
        if (btn) btn.classList.toggle("show", window.scrollY > 360);
      });
    }, { passive: true });

    // 3. Click-to-zoom lightbox on facility/club/achievement/custom photos
    document.addEventListener("click", (e) => {
      const img = e.target.closest(".nie-fac-photo, .nie-club-photo, .achievement-photo, .custom-sec-img");
      if (img && img.src && typeof openLightbox === "function") {
        openLightbox(img.src, img.alt || "");
      }
    });

    // 4. Live Admin Page Studio PostMessage Receiver (Instant Live Preview + Section Highlight)
    window.addEventListener("message", (ev) => {
      if (ev.origin !== window.location.origin) return;
      const msg = ev.data || {};
      if (msg.type === "STUDIO_SCAN_BLOCKS") {
        const fn = window.__v25GetEditableBlocks || (() => {
          const mainEl = document.querySelector("main") || document.body;
          const nodes = Array.from(mainEl.querySelectorAll("h1, h2, h3, h4, p, .section-kicker"))
            .filter((el) => !el.closest(".page-banner, #hero-section, .custom-page-section, script, style, .modal, .lightbox"))
            .filter((el) => el.childElementCount === 0 || (el.children.length <= 2 && el.textContent.trim().length > 2));
          nodes.forEach((el, idx) => { el.dataset.editBlock = `blk_${idx}`; });
          return nodes;
        });
        const items = fn().slice(0, 45).map((el) => ({
          id: el.dataset.editBlock,
          tag: el.tagName.toLowerCase(),
          text: el.textContent.replace(/\s+/g, " ").trim(),
        })).filter((x) => x.text.length >= 2);
        ev.source && ev.source.postMessage({ type: "STUDIO_BLOCKS_LIST", blocks: items }, window.location.origin);
        return;
      }
      if (msg.type === "STUDIO_PREVIEW_CONTENT_BLOCK") {
        if (window.__v25GetEditableBlocks) window.__v25GetEditableBlocks();
        const el = document.querySelector(`[data-edit-block="${CSS.escape(msg.blockId || "")}"]`);
        if (el) {
          el.textContent = msg.text || "";
          document.querySelectorAll(".preview-highlight-ring").forEach((x) => x.classList.remove("preview-highlight-ring"));
          el.classList.add("preview-highlight-ring");
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
        return;
      }
      if (msg.type === "STUDIO_PREVIEW_BANNER") {
        applyBannerOverride(msg.override || {});
        document.querySelectorAll(".preview-highlight-ring").forEach((x) => x.classList.remove("preview-highlight-ring"));
        const target = document.querySelector(".page-banner, #hero-section");
        if (target) { target.classList.add("preview-highlight-ring"); target.scrollIntoView({ behavior: "smooth", block: "center" }); }
      } else if (msg.type === "STUDIO_PREVIEW_SECTION") {
        document.querySelectorAll(".preview-highlight-ring").forEach((x) => x.classList.remove("preview-highlight-ring"));
        document.querySelectorAll(".custom-page-section[data-custom-sec-id='draft']").forEach((x) => x.remove());
        if (msg.section && msg.section.title) {
          const sec = Object.assign({ id: "draft" }, msg.section);
          mountCustomSections([sec]);
          const el = document.querySelector(".custom-page-section[data-custom-sec-id='draft']");
          if (el) {
            el.classList.add("preview-highlight-ring");
            el.scrollIntoView({ behavior: "smooth", block: "center" });
          }
        }
      } else if (msg.type === "STUDIO_HIGHLIGHT_SELECTOR" && msg.selector) {
        document.querySelectorAll(".preview-highlight-ring").forEach((x) => x.classList.remove("preview-highlight-ring"));
        const el = document.querySelector(msg.selector);
        if (el) { el.classList.add("preview-highlight-ring"); el.scrollIntoView({ behavior: "smooth", block: "center" }); }
      }
    });
  }
  document.addEventListener("DOMContentLoaded", () => setTimeout(initV19StudioAndUX, 300));


  // ================= V21 UNIVERSAL RISING NUMBER COUNTERS, CASCADE ANIMATIONS & EXTRA FEATURES =================
  function animateNumberText(el, finalText, duration = 1350) {
    if (!el) return;
    const str = String(finalText ?? "").trim();
    const m = str.match(/^([^0-9.-]*)(-?\d+(?:\.\d+)?)(.*)$/);
    if (!m) { el.textContent = str; return; }
    const prefix = m[1] || "";
    const target = parseFloat(m[2]);
    const suffix = m[3] || "";
    const decimals = (m[2].split(".")[1] || "").length;
    if (isNaN(target) || target === 0) { el.textContent = str; return; }

    el.classList.add("count-up");
    const run = () => {
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - p, 3);
        const cur = target * eased;
        el.textContent = prefix + (decimals > 0 ? cur.toFixed(decimals) : Math.round(cur).toLocaleString("en-IN")) + suffix;
        if (p < 1) requestAnimationFrame(step);
        else el.textContent = str;
      };
      requestAnimationFrame(step);
    };

    if ("IntersectionObserver" in window) {
      const obs = new IntersectionObserver((entries, ob) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) { ob.unobserve(entry.target); run(); }
        });
      }, { threshold: 0.15 });
      obs.observe(el);
    } else {
      run();
    }
  }

  function animateAllVisibleCountersAndBars() {
    // 1. Animate all KPIs, homepage stats, and numeric table cells marked or detected
    const targets = document.querySelectorAll(
      "#stat-strength, #stat-sslc, #stat-facilities, #kpi-latest-pass, #kpi-total-strength, #kpi-total-boys, #kpi-total-girls, #home-results-snapshot [style*='font-size:1.45rem']"
    );
    targets.forEach((el) => {
      if (el.dataset.counted === "1") return;
      const txt = (el.textContent || "").trim();
      if (!/\d/.test(txt)) return;
      el.dataset.counted = "1";
      animateNumberText(el, txt, 1400);
    });

    // Also animate numeric cells inside SSLC & Strength tables
    document.querySelectorAll("#sslc-results-body td, #strength-body td, #strength-foot td").forEach((td) => {
      if (td.dataset.counted === "1") return;
      if (td.children.length === 0) {
        const txt = (td.textContent || "").trim();
        if (/^\d+(\.\d+)?%?$/.test(txt) && Number(txt.replace("%", "")) > 0) {
          td.dataset.counted = "1";
          animateNumberText(td, txt, 1200);
        }
      } else {
        const strong = td.querySelector("strong");
        if (strong && strong.dataset.counted !== "1") {
          const txt = (strong.textContent || "").trim();
          if (/^\d+(\.\d+)?%?$/.test(txt) && Number(txt.replace("%", "")) > 0) {
            strong.dataset.counted = "1";
            animateNumberText(strong, txt, 1250);
          }
        }
      }
    });

    // 2. Smoothly grow progress & ratio bars from 0% to target width on scroll
    document.querySelectorAll(".pass-bar-fill, .ratio-boys, .ratio-girls").forEach((bar) => {
      if (bar.dataset.barAnim === "1") return;
      const targetW = bar.style.width;
      if (!targetW || targetW === "0%") return;
      bar.dataset.barAnim = "1";
      bar.style.width = "0%";
      const trigger = () => requestAnimationFrame(() => { bar.style.width = targetW; });
      if ("IntersectionObserver" in window) {
        const obs = new IntersectionObserver((entries, ob) => {
          entries.forEach((en) => { if (en.isIntersecting) { ob.unobserve(en.target); setTimeout(trigger, 80); } });
        }, { threshold: 0.15 });
        obs.observe(bar);
      } else {
        setTimeout(trigger, 120);
      }
    });

    // 3. Staggered cascade reveal for cards & roadmap items
    const cards = document.querySelectorAll(".nie-facility-card, .nie-hostel-card, .nie-club-card, .nie-kpi-card, .roadmap-item, .achievement-card");
    cards.forEach((c, idx) => {
      if (c.dataset.cascaded === "1") return;
      c.dataset.cascaded = "1";
      c.classList.add("cascade-item");
      c.style.transitionDelay = `${(idx % 6) * 65}ms`;
      if ("IntersectionObserver" in window) {
        const obs = new IntersectionObserver((entries, ob) => {
          entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("in-view"); ob.unobserve(en.target); } });
        }, { threshold: 0.08 });
        obs.observe(c);
      } else {
        c.classList.add("in-view");
      }
    });
  }

  function showV21Toast(msg) {
    let t = document.getElementById("v21-toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "v21-toast";
      t.className = "v21-toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(t._tid);
    t._tid = setTimeout(() => t.classList.remove("show"), 2600);
  }

  function initV21Extras() {
    // 1. Floating Quick Action Dock (Share Page Link + Contact Office)
    if (!document.getElementById("v21-quick-dock")) {
      const dock = document.createElement("div");
      dock.id = "v21-quick-dock";
      dock.className = "quick-dock no-print";
      dock.innerHTML = `
        <button type="button" class="quick-dock-btn" id="v21-share-btn" title="Share this page" aria-label="Share this page">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.59 13.51 6.83 3.98M15.41 6.51l-6.82 3.98"/></svg>
        </button>
        <a href="/contact.html" class="quick-dock-btn" title="Contact School Office" aria-label="Contact School Office">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        </a>`;
      document.body.appendChild(dock);
      const shareBtn = document.getElementById("v21-share-btn");
      if (shareBtn) {
        shareBtn.onclick = async () => {
          const url = window.location.href;
          try {
            if (navigator.share) { await navigator.share({ title: document.title, url }); return; }
            await navigator.clipboard.writeText(url);
            showV21Toast("Page link copied! Ready to share.");
          } catch (_) { showV21Toast("Share URL: " + url); }
        };
      }
    }

    // 2. Live Campus Office Open/Closed Indicator in Footer
    const footerCol = document.querySelector(".site-footer .footer-grid > div:last-child");
    if (footerCol && !footerCol.querySelector(".office-status-pill")) {
      const now = new Date();
      const day = now.getDay(); // 0=Sun, 1..6=Mon..Sat
      const mins = now.getHours() * 60 + now.getMinutes();
      const isOpen = day >= 1 && day <= 6 && mins >= (9 * 60 + 30) && mins <= (16 * 60 + 30);
      footerCol.insertAdjacentHTML(
        "beforeend",
        `<div class="office-status-pill"><span class="office-status-dot ${isOpen ? "open" : "closed"}"></span><span>${isOpen ? "School Office Open Now (Mon–Sat)" : "Office Hours: Mon–Sat, 9:30 AM – 4:30 PM"}</span></div>`
      );
    }

    // 3. Run rising counters & bar animations after async data finishes rendering
    animateAllVisibleCountersAndBars();
    setTimeout(animateAllVisibleCountersAndBars, 550);
    setTimeout(animateAllVisibleCountersAndBars, 1200);
  }
  document.addEventListener("DOMContentLoaded", () => setTimeout(initV21Extras, 420));


  // ================= V22 ANIMATED 3D ENROLLMENT PIE CHART & SSLC RESULT VS. YEAR GRAPH =================
  function setupHiDPICanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(280, Math.round(rect.width));
    const h = Math.max(240, Math.round(rect.height));
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function renderAnimated3DPie(canvas, slices, legendEl, tipEl) {
    if (!canvas || !slices.length) return;
    const total = slices.reduce((a, s) => a + s.value, 0) || 1;
    let hoverIdx = -1;
    let progress = 0;

    if (legendEl) {
      legendEl.innerHTML = slices.map((s) => {
        const pct = ((s.value / total) * 100).toFixed(1);
        return `<span class="chart-legend-item"><span class="chart-legend-swatch" style="background:${s.top};"></span><span>${esc(s.label)}: ${s.value} (${pct}%)</span></span>`;
      }).join("");
    }

    const draw = () => {
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      ctx.clearRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h * 0.46;
      const rx = Math.min(w * 0.36, h * 0.42);
      const ry = rx * 0.62; // 3D tilt perspective
      const depth = Math.max(18, rx * 0.22);

      // Soft ground shadow beneath 3D pie
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(cx, cy + depth + 8, rx * 1.03, ry * 1.02, 0, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? "rgba(0,0,0,0.45)" : "rgba(10,31,68,0.14)";
      ctx.filter = "blur(10px)";
      ctx.fill();
      ctx.restore();

      const maxAngle = Math.PI * 2 * progress;
      let startA = -Math.PI / 2;
      const arcs = [];
      slices.forEach((s, idx) => {
        const span = (s.value / total) * maxAngle;
        arcs.push({ ...s, idx, start: startA, end: startA + span, mid: startA + span / 2 });
        startA += span;
      });

      // 1. Draw 3D extruded side walls (back to front)
      arcs.forEach((a) => {
        if (a.end <= a.start) return;
        const pop = a.idx === hoverIdx ? 10 : 0;
        const ox = Math.cos(a.mid) * pop;
        const oy = Math.sin(a.mid) * pop * 0.65;
        for (let d = depth; d >= 1; d -= 1.5) {
          ctx.beginPath();
          ctx.moveTo(cx + ox, cy + oy + d);
          ctx.ellipse(cx + ox, cy + oy + d, rx, ry, 0, a.start, a.end);
          ctx.closePath();
          ctx.fillStyle = a.side;
          ctx.fill();
        }
      });

      // 2. Draw glossy top faces with specular highlight & percentage labels
      arcs.forEach((a) => {
        if (a.end <= a.start) return;
        const pop = a.idx === hoverIdx ? 10 : 0;
        const ox = Math.cos(a.mid) * pop;
        const oy = Math.sin(a.mid) * pop * 0.65;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx + ox, cy + oy);
        ctx.ellipse(cx + ox, cy + oy, rx, ry, 0, a.start, a.end);
        ctx.closePath();
        const grad = ctx.createRadialGradient(cx + ox - rx * 0.25, cy + oy - ry * 0.3, rx * 0.08, cx + ox, cy + oy, rx * 1.05);
        grad.addColorStop(0, a.light);
        grad.addColorStop(0.65, a.top);
        grad.addColorStop(1, a.side);
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Slice % label
        const pct = (a.value / total) * 100;
        if (progress > 0.85 && pct >= 7) {
          const lx = cx + ox + Math.cos(a.mid) * (rx * 0.6);
          const ly = cy + oy + Math.sin(a.mid) * (ry * 0.6);
          ctx.fillStyle = "#ffffff";
          ctx.font = "700 12px system-ui, sans-serif";
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.shadowColor = "rgba(0,0,0,0.45)";
          ctx.shadowBlur = 4;
          ctx.fillText(`${pct.toFixed(0)}%`, lx, ly);
        }
        ctx.restore();
      });

      // Store arc hit geometry for hover tooltip
      canvas._pieHit = { cx, cy, rx, ry, arcs, total };
    };

    const startTime = performance.now();
    const animate = (now) => {
      const t = Math.min(1, (now - startTime) / 1150);
      progress = 1 - Math.pow(1 - t, 3);
      draw();
      if (t < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);

    canvas.onmousemove = (e) => {
      const hit = canvas._pieHit;
      if (!hit) return;
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const dx = (mx - hit.cx) / hit.rx;
      const dy = (my - hit.cy) / hit.ry;
      if (dx * dx + dy * dy <= 1.05) {
        let ang = Math.atan2(dy, dx);
        if (ang < -Math.PI / 2) ang += Math.PI * 2;
        const found = hit.arcs.find((a) => ang >= a.start && ang <= a.end);
        if (found) {
          hoverIdx = found.idx;
          draw();
          if (tipEl) {
            const pct = ((found.value / hit.total) * 100).toFixed(1);
            tipEl.innerHTML = `<strong>${esc(found.label)}</strong><br/>Students: ${found.value} (${pct}%)`;
            tipEl.style.left = `${mx}px`;
            tipEl.style.top = `${my}px`;
            tipEl.classList.add("show");
          }
          return;
        }
      }
      if (hoverIdx !== -1) { hoverIdx = -1; draw(); }
      if (tipEl) tipEl.classList.remove("show");
    };
    canvas.onmouseleave = () => { hoverIdx = -1; draw(); if (tipEl) tipEl.classList.remove("show"); };
  }

  function renderAnimatedSSLCGraph(canvas, sslcRows, tipEl) {
    if (!canvas || !sslcRows.length) return;
    // Plot chronologically left-to-right (oldest -> newest)
    const rows = [...sslcRows].reverse();
    let progress = 0;
    let hoverIdx = -1;

    const draw = () => {
      const { ctx, w, h } = setupHiDPICanvas(canvas);
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      ctx.clearRect(0, 0, w, h);

      const pad = { top: 30, right: 24, bottom: 44, left: 46 };
      const plotW = w - pad.left - pad.right;
      const plotH = h - pad.top - pad.bottom;

      // Grid lines (0% to 100%)
      ctx.strokeStyle = isDark ? "rgba(255,255,255,0.1)" : "rgba(15,23,42,0.08)";
      ctx.fillStyle = isDark ? "#94a3b8" : "#64748b";
      ctx.font = "600 11px system-ui, sans-serif";
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      [0, 25, 50, 75, 100].forEach((val) => {
        const y = pad.top + plotH - (val / 100) * plotH;
        ctx.beginPath(); ctx.moveTo(pad.left, y); ctx.lineTo(pad.left + plotW, y); ctx.stroke();
        ctx.fillText(`${val}%`, pad.left - 8, y);
      });

      const step = plotW / rows.length;
      const barW = Math.min(48, step * 0.46);
      const pts = [];

      rows.forEach((r, idx) => {
        const pct = Math.max(0, Math.min(100, parseFloat(String(r.pass_percent).replace(/[^0-9.]/g, "")) || 0));
        const animPct = pct * progress;
        const cx = pad.left + step * idx + step / 2;
        const barH = (animPct / 100) * plotH;
        const x = cx - barW / 2;
        const y = pad.top + plotH - barH;
        pts.push({ cx, y, x, barW, barH, pct, r, idx });

        // 3D side bevel on bar
        const d3 = 7;
        if (barH > 2) {
          ctx.fillStyle = idx === hoverIdx ? "#7f1d2d" : "#071734";
          ctx.beginPath();
          ctx.moveTo(x + barW, y);
          ctx.lineTo(x + barW + d3, y - d3 * 0.65);
          ctx.lineTo(x + barW + d3, pad.top + plotH - d3 * 0.65);
          ctx.lineTo(x + barW, pad.top + plotH);
          ctx.closePath();
          ctx.fill();

          // 3D top cap
          ctx.fillStyle = idx === hoverIdx ? "#fbbf24" : "#3b82f6";
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + d3, y - d3 * 0.65);
          ctx.lineTo(x + barW + d3, y - d3 * 0.65);
          ctx.lineTo(x + barW, y);
          ctx.closePath();
          ctx.fill();

          // Main front glossy gradient bar
          const grad = ctx.createLinearGradient(x, y, x, pad.top + plotH);
          if (idx === hoverIdx) {
            grad.addColorStop(0, "#f59e0b");
            grad.addColorStop(1, "#9b1c2c");
          } else {
            grad.addColorStop(0, "#2563eb");
            grad.addColorStop(0.55, "#102a56");
            grad.addColorStop(1, "#9b1c2c");
          }
          ctx.fillStyle = grad;
          ctx.fillRect(x, y, barW, barH);
        }

        // Value label above bar
        ctx.fillStyle = isDark ? "#fde68a" : "#0a1f44";
        ctx.font = "800 12px system-ui, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(`${animPct.toFixed(1)}%`, cx + 2, Math.max(14, y - 12));

        // Year X-axis label
        ctx.fillStyle = isDark ? "#cbd5e1" : "#334155";
        ctx.font = "700 11.5px system-ui, sans-serif";
        ctx.fillText(String(r.academic_year), cx, pad.top + plotH + 20);
      });

      // Glowing golden trend line across top centers
      if (pts.length > 1) {
        ctx.save();
        ctx.beginPath();
        pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.cx, p.y - 3) : ctx.lineTo(p.cx, p.y - 3)));
        ctx.strokeStyle = "#f59e0b";
        ctx.lineWidth = 3;
        ctx.shadowColor = "rgba(245,158,11,0.55)";
        ctx.shadowBlur = 8;
        ctx.stroke();
        pts.forEach((p) => {
          ctx.beginPath();
          ctx.arc(p.cx, p.y - 3, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = "#fff";
          ctx.fill();
          ctx.strokeStyle = "#9b1c2c";
          ctx.lineWidth = 2.2;
          ctx.stroke();
        });
        ctx.restore();
      }
      canvas._barPts = pts;
    };

    const startTime = performance.now();
    const animate = (now) => {
      const t = Math.min(1, (now - startTime) / 1200);
      progress = 1 - Math.pow(1 - t, 3);
      draw();
      if (t < 1) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);

    canvas.onmousemove = (e) => {
      const pts = canvas._barPts || [];
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      const found = pts.find((p) => mx >= p.x - 6 && mx <= p.x + p.barW + 12);
      if (found) {
        if (hoverIdx !== found.idx) { hoverIdx = found.idx; draw(); }
        if (tipEl) {
          const r = found.r;
          tipEl.innerHTML = `<strong>SSLC ${esc(r.academic_year)}</strong><br/>Pass Rate: <b>${esc(r.pass_percent)}</b> (${r.passed}/${r.appeared})<br/>Distinctions: ${r.distinctions} &bull; First Class: ${r.first_class}`;
          tipEl.style.left = `${Math.min(rect.width - 95, Math.max(95, mx))}px`;
          tipEl.style.top = `${Math.max(58, my)}px`;
          tipEl.classList.add("show");
        }
      } else {
        if (hoverIdx !== -1) { hoverIdx = -1; draw(); }
        if (tipEl) tipEl.classList.remove("show");
      }
    };
    canvas.onmouseleave = () => { hoverIdx = -1; draw(); if (tipEl) tipEl.classList.remove("show"); };
  }

  async function initV22ResultsCharts() {
    if ((document.body.dataset.page || "") !== "results") return;
    const pieCanvas = document.getElementById("enrollment-pie-canvas");
    const barCanvas = document.getElementById("sslc-trend-canvas");
    if (!pieCanvas && !barCanvas) return;
    try {
      const res = await fetch("/api/public/results", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const sslc = data.sslc_results || [];
      const strength = data.student_strength || [];
      const tot = data.totals || { boys: 0, girls: 0, total: 0 };

      if (barCanvas && sslc.length) {
        renderAnimatedSSLCGraph(barCanvas, sslc, document.getElementById("sslc-chart-tip"));
      }

      const genderSlices = [
        { label: "Boys", value: tot.boys, light: "#60a5fa", top: "#2563eb", side: "#1e3a8a" },
        { label: "Girls", value: tot.girls, light: "#f472b6", top: "#db2777", side: "#831843" },
      ];
      const palette = [
        { light: "#60a5fa", top: "#2563eb", side: "#1e3a8a" },
        { light: "#f472b6", top: "#db2777", side: "#831843" },
        { light: "#34d399", top: "#059669", side: "#064e3b" },
        { light: "#fbbf24", top: "#d97706", side: "#78350f" },
        { light: "#a78bfa", top: "#7c3aed", side: "#4c1d95" },
      ];
      const classSlices = strength.map((r, i) => ({
        label: r.class_name,
        value: Number(r.boys || 0) + Number(r.girls || 0),
        ...palette[i % palette.length],
      }));

      const legendEl = document.getElementById("enrollment-pie-legend");
      const pieTip = document.getElementById("pie-chart-tip");
      let currentMode = "gender";
      const drawMode = (mode) => {
        currentMode = mode;
        renderAnimated3DPie(pieCanvas, mode === "class" ? classSlices : genderSlices, legendEl, pieTip);
      };
      drawMode("gender");

      document.querySelectorAll("#pie-mode-toggle .chart-toggle-btn").forEach((btn) => {
        btn.onclick = () => {
          document.querySelectorAll("#pie-mode-toggle .chart-toggle-btn").forEach((b) => b.classList.remove("active"));
          btn.classList.add("active");
          drawMode(btn.dataset.mode);
        };
      });

      window.addEventListener("resize", () => {
        if (barCanvas && sslc.length) renderAnimatedSSLCGraph(barCanvas, sslc, document.getElementById("sslc-chart-tip"));
        if (pieCanvas) drawMode(currentMode);
      });
    } catch (_) {}
  }
  document.addEventListener("DOMContentLoaded", () => setTimeout(initV22ResultsCharts, 340));

})();
