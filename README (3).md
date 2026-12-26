# PM SHRI Government Adarsha Vidyalaya — Official School Portal

**Address:** Mallainahapura, Chamarajanagara - 571313, Karnataka, India  
**DISE Code:** `29270126505` | **Established:** `2011` | **Classes:** `6 to 10`  
**Headmaster:** `THAYAGARAJA MURTHY V G`  
**Web Developed By:** **ATAL Team**

---

## Repository Structure

```text
pm-shri-gav-portal/
├── index.html                    # Zero-lag GitHub Pages "Launching Soon" landing page (EN/KN + SEO)
├── css/landing.css               # Lightweight 60fps CSS (zero GPU blur lag)
├── js/landing.js                 # Bilingual EN/KN switcher & one-shot progress animation
├── assets/
│   ├── logo.webp                 # Official school emblem
│   └── favicon.png               # Browser tab favicon
├── robots.txt                    # Search engine crawling rules
├── deploy/
│   └── pmshri-school.service     # Ubuntu systemd auto-start & auto-restart service
└── backend/                      # Full-fledged Offline-First School Portal + CMS Server (v25)
    ├── server.py                 # Pure Python 3 + SQLite3 server (zero pip dependencies)
    └── static/                   # All 15 pages, 16 3D Virtual Labs, Clubs, Results, Facilities,
                                  # Achievements, Bilingual Kannada/English, & Admin Panel CMS
```

---

## 1. Host the Landing Page on GitHub Pages (Static Frontend)
1. Upload all files from `pm-shri-gav-portal/` to your GitHub repository root.
2. Go to **Settings → Pages → Branch: `main` (`/ root`) → Save**.
3. Your live landing page (`index.html`) will be online in ~1 minute.

## 2. Run the Full-Fledged Dynamic School Portal & CMS Backend
Requires only **Python 3** (no `pip install` needed).

### Windows (Command Prompt)
```cmd
cd backend
python server.py
```

### Ubuntu Desktop (Auto-Start & Auto-Restart on Power On/Off)
```bash
sudo cp -r . /opt/pm-shri-gav-portal
sudo sed -i "s/YOUR_UBUNTU_USERNAME/$USER/g" /opt/pm-shri-gav-portal/deploy/pmshri-school.service
sudo cp /opt/pm-shri-gav-portal/deploy/pmshri-school.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now pmshri-school.service
```

- **Public Portal:** `http://localhost:8080`
- **Admin CMS Panel:** `http://localhost:8080/admin.html` (Default: `admin` / `Admin@PMSHRI2026`)
