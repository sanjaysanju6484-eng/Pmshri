(() => {
  "use strict";

  const DICT = {
    en: {
      pill: "PM SHRI Model School • DISE: 29270126505 • Est. 2011",
      welcomeBadge: "Welcome • Official Portal Launching Soon",
      schoolName: "PM SHRI Government Adarsha Vidyalaya",
      addrLabel: "School Address",
      addressMain: "Mallainahapura, Chamarajanagara - 571313",
      addressSub: "Karnataka, India • DISE Code: 29270126505",
      hmLabel: "Headmaster",
      hmName: "THAYAGARAJA MURTHY V G",
      hmSub: "Department of School Education, Karnataka",
      soonHeadline: "We Are Building Our New Digital School Website",
      soonDesc: "Our official online campus is currently under active development. Soon you can explore SSLC results, class-wise student strength, Atal Tinkering Lab (ATL) innovations, interactive virtual science labs, student welfare schemes, residential hostels, school clubs, notices, and achievements—in both English and Kannada.",
      progressLabel: "Website Launch Readiness",
      f1Title: "ATL & Virtual Labs",
      f1Desc: "Hands-on robotics, IoT, 3D prototyping, and interactive STEM simulations for Classes 6–10.",
      f2Title: "SSLC Results & Growth",
      f2Desc: "Transparent board exam track record, enrollment analytics, and yearly milestones since 2011.",
      f3Title: "Student Welfare & Hostels",
      f3Desc: "Free textbooks, uniforms, shoes, Ksheera Bhagya milk, PM POSHAN meals, and girls & boys hostels.",
      f4Title: "Clubs & Achievements",
      f4Desc: "C.V. Raman Eco Club, Kannada Sangha, district sports honors, and student innovation awards.",
      footerLeft: "© 2026 PM SHRI Government Adarsha Vidyalaya, Mallainahapura, Chamarajanagara - 571313",
      devByHtml: "Web Developed by <strong>ATAL Team</strong>",
      btnLabel: "ಕನ್ನಡ"
    },
    kn: {
      pill: "ಪಿ.ಎಂ. ಶ್ರೀ ಮಾದರಿ ಶಾಲೆ • ಡೈಸ್: 29270126505 • ಸ್ಥಾಪನೆ 2011",
      welcomeBadge: "ಸ್ವಾಗತ • ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಶೀಘ್ರದಲ್ಲೇ ಪ್ರಾರಂಭ",
      schoolName: "ಪಿ. ಎಂ. ಶ್ರೀ. ಸರ್ಕಾರಿ ಆದರ್ಶ ವಿದ್ಯಾಲಯ",
      addrLabel: "ಶಾಲೆಯ ವಿಳಾಸ",
      addressMain: "ಮಲ್ಲಯ್ಯನಪುರ, ಚಾಮರಾಜನಗರ - 571313",
      addressSub: "ಕರ್ನಾಟಕ, ಭಾರತ • ಡೈಸ್ ಕೋಡ್: 29270126505",
      hmLabel: "ಮುಖ್ಯ ಶಿಕ್ಷಕರು",
      hmName: "ತ್ಯಾಗರಾಜ ಮೂರ್ತಿ ವಿ. ಜಿ.",
      hmSub: "ಶಾಲಾ ಶಿಕ್ಷಣ ಇಲಾಖೆ, ಕರ್ನಾಟಕ ಸರ್ಕಾರ",
      soonHeadline: "ನಮ್ಮ ಹೊಸ ಡಿಜಿಟಲ್ ಶಾಲಾ ವೆಬ್‌ಸೈಟ್ ಶೀಘ್ರದಲ್ಲೇ ಬರುತ್ತಿದೆ",
      soonDesc: "ನಮ್ಮ ಶಾಲೆಯ ಅಧಿಕೃತ ಡಿಜಿಟಲ್ ಪೋರ್ಟಲ್ ಪ್ರಸ್ತುತ ನಿರ್ಮಾಣ ಹಂತದಲ್ಲಿದೆ. ಶೀಘ್ರದಲ್ಲೇ ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಫಲಿತಾಂಶಗಳು, ವಿದ್ಯಾರ್ಥಿಗಳ ಸಂಖ್ಯೆ, ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್ (ಎಟಿಎಲ್), ವರ್ಚುವಲ್ ವಿಜ್ಞಾನ ಪ್ರಯೋಗಾಲಯಗಳು, ವಿದ್ಯಾರ್ಥಿ ಕಲ್ಯಾಣ ಸೌಲಭ್ಯಗಳು, ವಸತಿ ನಿಲಯಗಳು ಮತ್ತು ಸಾಧನೆಗಳನ್ನು ಇಂಗ್ಲಿಷ್ ಹಾಗೂ ಕನ್ನಡದಲ್ಲಿ ವೀಕ್ಷಿಸಬಹುದು.",
      progressLabel: "ವೆಬ್‌ಸೈಟ್ ನಿರ್ಮಾಣ ಪ್ರಗತಿ",
      f1Title: "ಎಟಿಎಲ್ ಮತ್ತು ವರ್ಚುವಲ್ ಲ್ಯಾಬ್",
      f1Desc: "6 ರಿಂದ 10ನೇ ತರಗತಿಗೆ ರೊಬೊಟಿಕ್ಸ್, ಐಒಟಿ, 3D ಮಾದರಿ ಮತ್ತು ಸ್ಟೆಮ್ ಪ್ರಯೋಗಗಳು.",
      f2Title: "ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಫಲಿತಾಂಶ ಮತ್ತು ಪ್ರಗತಿ",
      f2Desc: "2011 ರಿಂದ ಶಾಲೆಯ ಶೈಕ್ಷಣಿಕ ಸಾಧನೆ, ವಿದ್ಯಾರ್ಥಿ ದಾಖಲಾತಿ ಮತ್ತು ವಾರ್ಷಿಕ ಮೈಲಿಗಲ್ಲುಗಳು.",
      f3Title: "ವಿದ್ಯಾರ್ಥಿ ಕಲ್ಯಾಣ ಮತ್ತು ವಸತಿ ನಿಲಯ",
      f3Desc: "ಉಚಿತ ಪಠ್ಯಪುಸ್ತಕ, ಸಮವಸ್ತ್ರ, ಶೂ, ಕ್ಷೀರ ಭಾಗ್ಯ ಹಾಲು, ಬಿಸಿಯೂಟ ಹಾಗೂ ಬಾಲಕ-ಬಾಲಕಿಯರ ವಸತಿ ನಿಲಯ.",
      f4Title: "ಕ್ಲಬ್‌ಗಳು ಮತ್ತು ಸಾಧನೆಗಳು",
      f4Desc: "ಸಿ.ವಿ. ರಾಮನ್ ಇಕೋ ಕ್ಲಬ್, ಕನ್ನಡ ಸಂಘ, ಕ್ರೀಡಾ ಗೌರವಗಳು ಮತ್ತು ವಿದ್ಯಾರ್ಥಿ ನಾವೀನ್ಯತೆ ಪ್ರಶಸ್ತಿಗಳು.",
      footerLeft: "© 2026 ಪಿ. ಎಂ. ಶ್ರೀ. ಸರ್ಕಾರಿ ಆದರ್ಶ ವಿದ್ಯಾಲಯ, ಮಲ್ಲಯ್ಯನಪುರ, ಚಾಮರಾಜನಗರ - 571313",
      devByHtml: "ವೆಬ್ ಅಭಿವೃದ್ಧಿ: <strong>ATAL ತಂಡ</strong>",
      btnLabel: "English"
    }
  };

  let lang = "en";
  const toggleBtn = document.getElementById("lang-toggle");
  const btnLabel = document.getElementById("lang-btn-label");
  const applyLang = (next) => {
    lang = next;
    document.documentElement.lang = lang;
    const t = DICT[lang];
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const k = el.getAttribute("data-i18n");
      if (k === "devBy") el.innerHTML = t.devByHtml;
      else if (t[k]) el.textContent = t[k];
    });
    if (btnLabel) btnLabel.textContent = t.btnLabel;
  };
  if (toggleBtn) toggleBtn.addEventListener("click", () => applyLang(lang === "en" ? "kn" : "en"));

  // One-shot smooth 60fps progress counter (stops completely at 90% -> 0% idle CPU)
  const pctEl = document.getElementById("progress-counter");
  if (pctEl) {
    const target = 90;
    const start = performance.now();
    const dur = 1250;
    let lastShown = -1;
    const step = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const val = Math.round(target * (1 - Math.pow(1 - p, 4)));
      if (val !== lastShown) {
        lastShown = val;
        pctEl.textContent = val + "%";
      }
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
})();
