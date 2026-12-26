#!/usr/bin/env python3
"""
PM SHRI Government Adarsha Vidyalaya - Local School Website & CMS Server
Zero external dependencies: runs on pure Python 3 + SQLite3 (works 100% offline).
"""

import hashlib
import hmac
import gzip
import json
import mimetypes
import os
import re
import secrets
import socket
import sqlite3
import platform
import shutil
import threading
import time
from collections import deque, Counter

# ---------- V23 LIVE SERVER STATUS, USAGE, ACCESS & PERFORMANCE TELEMETRY ----------
SERVER_START_TIME = time.time()
METRICS_LOCK = threading.Lock()
METRICS = {
    "total_requests": 0,
    "status_counts": Counter(),
    "page_hits": Counter(),
    "unique_ips": set(),
    "recent_logs": deque(maxlen=60),
    "latencies_ms": deque(maxlen=60),
    "req_timestamps": deque(maxlen=500),
}

def _read_system_usage():
    # Disk usage (cross-platform)
    try:
        du = shutil.disk_usage(str(BASE_DIR))
        disk_total_gb = round(du.total / (1024 ** 3), 2)
        disk_used_gb = round(du.used / (1024 ** 3), 2)
        disk_free_gb = round(du.free / (1024 ** 3), 2)
        disk_pct = round((du.used / du.total) * 100, 1) if du.total else 0.0
    except Exception:
        disk_total_gb = disk_used_gb = disk_free_gb = disk_pct = 0.0

    # RAM usage (Linux/Raspberry Pi via /proc/meminfo, Windows via ctypes GlobalMemoryStatusEx)
    ram_total_mb = ram_used_mb = ram_pct = 0.0
    try:
        if os.path.exists("/proc/meminfo"):
            info = {}
            with open("/proc/meminfo", "r", encoding="utf-8") as f:
                for line in f:
                    parts = line.split(":")
                    if len(parts) == 2:
                        info[parts[0].strip()] = int(parts[1].strip().split()[0])
            tot_kb = info.get("MemTotal", 0)
            avail_kb = info.get("MemAvailable", info.get("MemFree", 0))
            if tot_kb > 0:
                ram_total_mb = round(tot_kb / 1024, 1)
                ram_used_mb = round((tot_kb - avail_kb) / 1024, 1)
                ram_pct = round(((tot_kb - avail_kb) / tot_kb) * 100, 1)
        elif os.name == "nt":
            import ctypes
            class MEMORYSTATUSEX(ctypes.Structure):
                _fields_ = [
                    ("dwLength", ctypes.c_ulong), ("dwMemoryLoad", ctypes.c_ulong),
                    ("ullTotalPhys", ctypes.c_ulonglong), ("ullAvailPhys", ctypes.c_ulonglong),
                    ("ullTotalPageFile", ctypes.c_ulonglong), ("ullAvailPageFile", ctypes.c_ulonglong),
                    ("ullTotalVirtual", ctypes.c_ulonglong), ("ullAvailVirtual", ctypes.c_ulonglong),
                    ("ullAvailExtendedVirtual", ctypes.c_ulonglong),
                ]
            stat = MEMORYSTATUSEX()
            stat.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
            if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(stat)):
                ram_total_mb = round(stat.ullTotalPhys / (1024 ** 2), 1)
                ram_used_mb = round((stat.ullTotalPhys - stat.ullAvailPhys) / (1024 ** 2), 1)
                ram_pct = float(stat.dwMemoryLoad)
    except Exception:
        pass

    # CPU load & Raspberry Pi temperature (if available)
    cpu_cores = os.cpu_count() or 1
    load_1m = None
    try:
        load_1m = round(os.getloadavg()[0], 2)
    except Exception:
        load_1m = None
    cpu_temp_c = None
    try:
        tpath = Path("/sys/class/thermal/thermal_zone0/temp")
        if tpath.exists():
            cpu_temp_c = round(int(tpath.read_text().strip()) / 1000.0, 1)
    except Exception:
        pass

    # DB & Uploads storage sizes
    db_kb = round(DB_PATH.stat().st_size / 1024, 1) if DB_PATH.exists() else 0.0
    upload_files = [p for p in UPLOAD_DIR.glob("*") if p.is_file() and not p.name.startswith(".")] if UPLOAD_DIR.exists() else []
    uploads_mb = round(sum(p.stat().st_size for p in upload_files) / (1024 ** 2), 2)

    return {
        "os": f"{platform.system()} {platform.release()}",
        "machine": platform.machine(),
        "python": platform.python_version(),
        "cpu_cores": cpu_cores,
        "load_1m": load_1m,
        "cpu_temp_c": cpu_temp_c,
        "ram_total_mb": ram_total_mb,
        "ram_used_mb": ram_used_mb,
        "ram_pct": ram_pct,
        "disk_total_gb": disk_total_gb,
        "disk_used_gb": disk_used_gb,
        "disk_free_gb": disk_free_gb,
        "disk_pct": disk_pct,
        "db_size_kb": db_kb,
        "uploads_count": len(upload_files),
        "uploads_size_mb": uploads_mb,
        "active_threads": threading.active_count(),
    }

import sys
import threading
import time
from datetime import datetime, timedelta
from email.parser import BytesParser
from email.policy import default as email_default_policy
from http import cookies
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

BASE_DIR = Path(__file__).resolve().parent
STATIC_DIR = BASE_DIR / "static"
DATA_DIR = BASE_DIR / "data"
UPLOAD_DIR = BASE_DIR / "uploads"
DB_PATH = DATA_DIR / "school.db"

DATA_DIR.mkdir(parents=True, exist_ok=True)
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

ALLOWED_UPLOAD_EXTENSIONS = {
    ".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".pdf", ".doc", ".docx", ".txt"
}
MAX_UPLOAD_SIZE = 15 * 1024 * 1024  # 15 MB
SESSION_TTL_HOURS = 12
DB_LOCK = threading.Lock()

# Ensure modern MIME types are registered
mimetypes.add_type("image/webp", ".webp")
mimetypes.add_type("image/svg+xml", ".svg")
mimetypes.add_type("application/javascript", ".js")
mimetypes.add_type("text/css", ".css")
mimetypes.add_type("font/woff2", ".woff2")


def hash_password(password: str, salt: str | None = None) -> tuple[str, str]:
    if salt is None:
        salt = secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac(
        "sha256", password.encode("utf-8"), bytes.fromhex(salt), 150_000
    ).hex()
    return salt, digest


def verify_password(password: str, salt: str, expected_digest: str) -> bool:
    _, candidate = hash_password(password, salt)
    return hmac.compare_digest(candidate, expected_digest)


def slugify(text: str) -> str:
    text = text.strip().lower()
    text = re.sub(r"[^a-z0-9\s-]", "", text)
    text = re.sub(r"[\s_-]+", "-", text).strip("-")
    return text or f"page-{int(time.time())}"


def safe_filename(original: str) -> str:
    name = os.path.basename(original).strip()
    stem, ext = os.path.splitext(name)
    ext = ext.lower()
    stem = re.sub(r"[^a-zA-Z0-9_-]", "_", stem)[:60] or "file"
    return f"{int(time.time())}_{secrets.token_hex(4)}_{stem}{ext}"


def get_lan_ip() -> str:
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("10.255.255.255", 1))
            return s.getsockname()[0]
    except Exception:
        return "127.0.0.1"


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH), timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    return conn


def init_db() -> None:
    with DB_LOCK:
        conn = get_db()
        cur = conn.cursor()

        cur.executescript(
            """
            CREATE TABLE IF NOT EXISTS settings (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                full_name TEXT NOT NULL,
                password_salt TEXT NOT NULL,
                password_hash TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'admin',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS sessions (
                token TEXT PRIMARY KEY,
                user_id INTEGER NOT NULL,
                expires_at TEXT NOT NULL,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            );

            CREATE TABLE IF NOT EXISTS notices (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                content TEXT NOT NULL,
                category TEXT NOT NULL DEFAULT 'General',
                priority TEXT NOT NULL DEFAULT 'normal',
                date_str TEXT NOT NULL,
                show_in_ticker INTEGER NOT NULL DEFAULT 1,
                is_pinned INTEGER NOT NULL DEFAULT 0,
                attachment_url TEXT DEFAULT '',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS pages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT UNIQUE NOT NULL,
                title TEXT NOT NULL,
                subtitle TEXT DEFAULT '',
                content_html TEXT NOT NULL,
                show_in_nav INTEGER NOT NULL DEFAULT 1,
                nav_order INTEGER NOT NULL DEFAULT 10,
                is_published INTEGER NOT NULL DEFAULT 1,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS faculty (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                designation TEXT NOT NULL,
                department TEXT NOT NULL,
                qualification TEXT DEFAULT '',
                experience TEXT DEFAULT '',
                photo_url TEXT DEFAULT '',
                bio TEXT DEFAULT '',
                display_order INTEGER NOT NULL DEFAULT 10
            );

            CREATE TABLE IF NOT EXISTS events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                event_date TEXT NOT NULL,
                event_time TEXT DEFAULT '',
                venue TEXT DEFAULT '',
                category TEXT NOT NULL DEFAULT 'Academic',
                description TEXT NOT NULL,
                image_url TEXT DEFAULT '',
                is_featured INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS gallery (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                category TEXT NOT NULL DEFAULT 'Campus',
                caption TEXT DEFAULT '',
                image_url TEXT NOT NULL,
                uploaded_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS highlights (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                icon TEXT NOT NULL DEFAULT 'school',
                display_order INTEGER NOT NULL DEFAULT 10
            );

            CREATE TABLE IF NOT EXISTS downloads (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                category TEXT NOT NULL DEFAULT 'General',
                file_url TEXT NOT NULL,
                description TEXT DEFAULT '',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS faqs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                question TEXT NOT NULL,
                answer TEXT NOT NULL,
                display_order INTEGER NOT NULL DEFAULT 10
            );

            CREATE TABLE IF NOT EXISTS departments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                slug TEXT NOT NULL UNIQUE,
                name TEXT NOT NULL,
                category TEXT DEFAULT 'Science Department',
                tagline TEXT DEFAULT '',
                overview TEXT DEFAULT '',
                activities TEXT DEFAULT '',
                teacher_in_charge TEXT DEFAULT '[Assign Teacher]',
                room_location TEXT DEFAULT '',
                color TEXT DEFAULT '#102a56',
                icon TEXT DEFAULT 'flask',
                display_order INTEGER DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS simulations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                department_slug TEXT NOT NULL,
                title TEXT NOT NULL,
                description TEXT DEFAULT '',
                sim_type TEXT DEFAULT 'builtin',
                sim_key TEXT DEFAULT '',
                embed_url TEXT DEFAULT '',
                custom_html TEXT DEFAULT '',
                class_level TEXT DEFAULT 'Classes 6–10',
                difficulty TEXT DEFAULT 'Interactive',
                is_active INTEGER DEFAULT 1,
                display_order INTEGER DEFAULT 0,
                created_at TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS inquiries (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                phone TEXT DEFAULT '',
                email TEXT DEFAULT '',
                subject TEXT NOT NULL,
                message TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'new',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS clubs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                tagline TEXT DEFAULT '',
                category TEXT DEFAULT 'Co-Curricular',
                coordinator TEXT DEFAULT '',
                meeting_schedule TEXT DEFAULT '',
                description TEXT NOT NULL,
                activities TEXT DEFAULT '',
                image_url TEXT DEFAULT '',
                display_order INTEGER DEFAULT 0,
                created_at TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS achievements (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                category TEXT DEFAULT 'Academic',
                year_str TEXT DEFAULT '2025-26',
                student_or_team TEXT DEFAULT '',
                description TEXT NOT NULL,
                image_url TEXT DEFAULT '',
                display_order INTEGER DEFAULT 0,
                created_at TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS sslc_results (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                academic_year TEXT NOT NULL,
                appeared INTEGER DEFAULT 0,
                passed INTEGER DEFAULT 0,
                pass_percent TEXT DEFAULT '0%',
                distinctions INTEGER DEFAULT 0,
                first_class INTEGER DEFAULT 0,
                topper_info TEXT DEFAULT '',
                display_order INTEGER DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS student_strength (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                class_name TEXT NOT NULL,
                sections INTEGER DEFAULT 1,
                boys INTEGER DEFAULT 0,
                girls INTEGER DEFAULT 0,
                display_order INTEGER DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS facilities (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                category TEXT DEFAULT 'Welfare',
                schedule_badge TEXT DEFAULT '',
                icon_key TEXT DEFAULT 'book',
                description TEXT NOT NULL,
                highlights TEXT DEFAULT '',
                image_url TEXT DEFAULT '',
                display_order INTEGER DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS milestones (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                year_str TEXT NOT NULL,
                title TEXT NOT NULL,
                category TEXT DEFAULT 'Milestone',
                description TEXT NOT NULL,
                display_order INTEGER DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS page_overrides (
                page_key TEXT PRIMARY KEY,
                banner_kicker TEXT DEFAULT '',
                banner_title TEXT DEFAULT '',
                banner_subtitle TEXT DEFAULT '',
                banner_image TEXT DEFAULT '',
                content_blocks_json TEXT DEFAULT '{}',
                updated_at TEXT DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS page_sections (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                page_key TEXT NOT NULL,
                placement TEXT DEFAULT 'bottom',
                block_type TEXT DEFAULT 'card',
                kicker TEXT DEFAULT '',
                title TEXT NOT NULL,
                body TEXT DEFAULT '',
                image_url TEXT DEFAULT '',
                cta_label TEXT DEFAULT '',
                cta_url TEXT DEFAULT '',
                display_order INTEGER DEFAULT 10,
                is_active INTEGER DEFAULT 1
            );
            """
        )

        # Seed default settings if missing
        default_settings = {
            "school_name": "PM SHRI Government Adarsha Vidyalaya",
            "school_short": "PM SHRI GAV",
            "tagline": "Mallainahapura, Chamarajanagara - 571313, Karnataka",
            "academic_year": "2026–27",
            "established_year": "2011",
            "udise_code": "[Add UDISE Code]",
            "school_classes": "Classes 6 to 10",
            "principal_name": "[Principal Name]",
            "principal_message": (
                "Welcome to PM SHRI Government Adarsha Vidyalaya. Our commitment is to nurture "
                "curious minds, strong values, and practical 21st-century skills so every student "
                "steps forward with confidence and pride. Edit this message anytime from the Admin Panel."
            ),
            "hero_badge": "PM SHRI Model School • Karnataka",
            "hero_headline": "Inspiring Excellence Through Knowledge, Innovation & Character",
            "hero_subheadline": (
                "A welcoming government model school dedicated to Classes 6–10, experiential science, "
                "computer literacy, and hands-on innovation through our Atal Tinkering Lab."
            ),
            "about_history": (
                "PM SHRI Government Adarsha Vidyalaya, Mallayyanapura serves students across Classes 6 to 10 "
                "in Chamarajanagar Taluk, Karnataka. As a PM SHRI (Pradhan Mantri Schools for Rising India) "
                "institution, the school focuses on joyful, competency-based learning, digital classrooms, "
                "and community engagement. Update this section with your school's founding year and milestones "
                "in the Admin Panel."
            ),
            "vision": (
                "To empower every learner with strong academic foundations, scientific temper, creativity, "
                "and ethical citizenship in a supportive, inclusive school environment."
            ),
            "mission": (
                "Provide quality government education integrating modern technology, Atal Tinkering Lab "
                "projects, sports, arts, and life skills for holistic student growth."
            ),
            "address": "Mallayyanapura, Chamarajanagar Taluk, Chamarajanagar District, Karnataka",
            "phone": "[Add School Phone Number]",
            "email": "[Add School Email Address]",
            "office_hours": "Monday – Saturday: 9:30 AM – 4:00 PM (Edit as needed)",
            "school_timings": "Update daily bell timings from Admin Panel",
            "ticker_enabled": "1",
            "ticker_label": "LATEST NOTICES",
            "ticker_speed": "38",
            "logo_url": "/images/school-logo.webp",
            "footer_text": "Official Local Campus Portal — PM SHRI Government Adarsha Vidyalaya, Mallayyanapura.",
            "theme_accent": "#d97706",
            "theme_primary": "#102a56",
            "theme_preset": "royal_navy",
            "allow_dark_mode": "1",
            "show_principal_section": "1",
            "show_achievements_section": "1",
            "show_gallery_preview": "1",
            "hero_cta_label": "Latest Notices",
            "hero_cta_url": "/notices.html",
            "hero_secondary_label": "Explore ATL Lab",
            "hero_secondary_url": "/page.html?slug=atl-lab",
            "hero_bg_image": "",
            "hero_overlay_opacity": "0.45",
            "hero_card_opacity": "0.55",
            "hero_card_blur": "18",
            "hero_text_mode": "auto",
            "hero_bg_slides": "",
            "hero_slide_interval": "6",
            "show_hero_card": "1",
            "show_stats_band": "1",
            "show_highlights_section": "1",
            "show_notices_events_section": "1",
            "show_quick_links": "1",
            "show_faq_section": "1",
            "principal_photo_url": "",
            "pillar_1_title": "Atal Tinkering Lab (ATL)",
            "pillar_1_sub": "Robotics, IoT, 3D Printing & Electronics",
            "pillar_2_title": "Digital & Smart Learning",
            "pillar_2_sub": "Hands-on Computer Science for Classes 6–10",
            "pillar_3_title": "Holistic Student Growth",
            "pillar_3_sub": "Academics, Sports, Arts & Values",
            "stat_1_label": "Classes Offered",
            "stat_1_value": "",
            "stat_2_label": "Total Student Strength",
            "stat_2_value": "",
            "stat_3_label": "Latest SSLC Pass %",
            "stat_3_value": "",
            "stat_4_label": "Student Facilities",
            "stat_4_value": "",
            "popup_enabled": "0",
            "popup_title": "Important School Announcement",
            "popup_message": "Welcome to PM SHRI Government Adarsha Vidyalaya. Edit this popup message in Admin → Homepage Builder.",
            "font_family": "system",
            "fs_nav_brand": "17",
            "fs_ticker": "13",
            "fs_hero_eyebrow": "12",
            "fs_hero_title": "48",
            "fs_hero_sub": "17",
            "fs_section_title": "34",
            "fs_card_title": "19",
            "fs_body": "15.5",
            "fs_stat_number": "38",
            "fs_button": "14.5",
            "fs_footer": "14",
            "border_radius": "14",
            "button_style": "rounded",
            "hero_align": "left",
            "ribbon_enabled": "0",
            "ribbon_text": "",
            "ribbon_bg": "#b45309",
            "social_youtube": "",
            "social_facebook": "",
            "social_instagram": "",
            "social_x": "",
            "social_youtube_handle": "",
            "social_facebook_handle": "",
            "social_instagram_handle": "",
            "social_x_handle": "",
            "contact_phone_display": "[Add School Phone Number]",
            "contact_email_display": "[Add School Email Address]",
            "container_width": "full",
            "line_height": "1.6",
            "letter_spacing": "0",
            "section_spacing": "normal",
            "card_shadow": "soft",
            "default_lang": "en",
            "show_svym_section": "1",
            "svym_title": "SVYM Digital Classroom",
            "svym_subtitle": "Smart Visual Learning & Digital Pedagogy",
            "svym_description": "Swami Vivekananda Youth Movement (SVYM) Digital Classroom brings interactive multimedia lessons, science visualizations, and smart-board teaching to students of Classes 6–10 at PM SHRI Government Adarsha Vidyalaya.",
            "svym_image_url": "",
            "svym_highlights": "Smart Board Lessons|Science & Maths Visuals|Interactive Assessments|Recorded Revision Support",
            "seo_title": "PM SHRI Government Adarsha Vidyalaya | Mallayyanapura, Chamarajanagar",
            "seo_description": "Official campus portal of PM SHRI Government Adarsha Vidyalaya, Mallayyanapura, Chamarajanagar. Explore academics, ATL lab, SVYM Digital Classroom, virtual labs, notices, events, and gallery.",
            "seo_keywords": "PM SHRI, Government Adarsha Vidyalaya, Mallayyanapura, Chamarajanagar, Karnataka, ATL Lab, SVYM Digital Classroom, School Website",
        }
        for k, v in default_settings.items():
            cur.execute("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)", (k, v))

        # Seed departments & clubs if empty
        cur.execute("SELECT COUNT(*) AS cnt FROM departments")
        if cur.fetchone()["cnt"] == 0:
            seed_depts = [
                ("physics", "Physics Lab", "Science Department", "Force, Motion, Electricity & Optics",
                 "Hands-on experimentation in mechanics, electricity, magnetism, sound, and light aligned with Classes 6–10 curriculum.",
                 "Circuit building, Ohm's law verification, prism dispersion, pendulum experiments, magnetism demos",
                 "[Assign Physics Teacher]", "Science Block", "#1d4ed8", "bolt", 1),
                ("chemistry", "Chemistry Lab", "Science Department", "Reactions, Acids, Bases & Matter",
                 "Safe student-friendly chemistry exploration covering acids and bases, indicators, chemical reactions, solutions, and atomic models.",
                 "pH paper & litmus testing, crystallization, neutralization, molecular model building, safety drills",
                 "[Assign Chemistry Teacher]", "Science Block", "#0f766e", "flask", 2),
                ("biology", "Biology Lab", "Science Department", "Cells, Ecosystems & Life Science",
                 "Interactive study of plant and animal cells, microscopy, human systems, biodiversity, and environmental observations.",
                 "Slide preparation, microscope focus lab, plant vs animal cell study, leaf venation, seed germination",
                 "[Assign Biology Teacher]", "Science Block", "#15803d", "leaf", 3),
                ("atl", "ATL Electrical & Electronics", "Atal Tinkering Lab", "Robotics, IoT, PCB & 3D Printing",
                 "Atal Tinkering Lab workspace empowering students to prototype electronic circuits, Arduino/ESP32 projects, robotics, PCB design, and 3D printed innovations.",
                 "LED & resistor circuits, sensor kits, Arduino/ESP32 coding, soldering safety, 3D printing, innovation challenges",
                 "[Assign ATL Mentor]", "ATL Innovation Room", "#d97706", "cpu", 4),
                ("computer", "Computer Lab", "Technology Lab", "Coding, Digital Logic & Computing",
                 "Modern computer literacy and programming lab introducing students to binary systems, logic gates, web design, spreadsheets, and cyber safety.",
                 "Binary arithmetic, logic gate circuits, HTML/CSS basics, Python coding, office productivity",
                 "[Assign Computer Teacher]", "Computer Lab", "#0369a1", "monitor", 5),
                ("ai-lab", "AI Lab", "Technology Lab", "Artificial Intelligence & Machine Learning",
                 "Exploratory AI workspace helping Classes 6–10 understand how perceptrons, datasets, classification, and responsible AI work in real life.",
                 "Perceptron neuron playground, pattern recognition, data bias demos, Edge AI showcase, ethics discussions",
                 "[Assign AI Mentor]", "AI & Robotics Corner", "#6d28d9", "sparkles", 6),
                ("maths", "Maths Lab", "Academic Lab", "Visual Geometry, Algebra & Graphing",
                 "Activity-based mathematics lab transforming formulas into visual graphs, interactive geometry models, and everyday problem solving.",
                 "Quadratic curve plotting, Pythagoras proofs, origami geometry, statistics games, Vedic math tricks",
                 "[Assign Maths Teacher]", "Maths Activity Room", "#b45309", "compass", 7),
                ("eco-club", "C.V. Raman Eco Club", "School Club", "Science Spirit & Green Campus",
                 "Inspired by Sir C.V. Raman, the Eco Club drives campus sustainability, energy saving, rainwater awareness, waste segregation, and student science fairs.",
                 "Tree plantation drives, carbon footprint audits, compost pits, energy conservation, science quiz & exhibition",
                 "[Assign Eco Club Coordinator]", "Campus Garden & Hall", "#047857", "globe", 8),
                ("kannada-club", "Kannada Club (ಕನ್ನಡ ಸಂಘ)", "School Club", "Language, Literature & Culture",
                 "Celebrating the richness of Kannada script, poetry, folk traditions, storytelling, debate, and creative writing across all grades.",
                 "Varnamala learning, Vachana recitation, essay & debate contests, drama, Kannada Rajyotsava programs",
                 "[Assign Kannada Teacher]", "Language Room", "#9f1239", "book", 9),
            ]
            cur.executemany(
                """
                INSERT INTO departments (slug, name, category, tagline, overview, activities, teacher_in_charge, room_location, color, icon, display_order)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                seed_depts,
            )

        # Seed built-in interactive 3D-like simulations (2 per lab = 16 total)
        extra_sims = [
            ("physics", "3D Ohm's Law & Glowing Circuit", "Adjust Voltage (V) and Resistance (Ω) with glowing plasma electron flow, 3D glass bulb bloom, and live I/P meters.", "builtin", "ohms-law", "", "", "Classes 8–10", "3D Interactive", 1, 1),
            ("physics", "3D Simple Pendulum & Harmonics", "Shaded metallic pendulum bob with glowing motion trail, length and gravity sliders, and live period T = 2π√(L/g).", "builtin", "pendulum-3d", "", "", "Classes 8–10", "3D Physics", 1, 2),
            ("chemistry", "3D Volumetric pH Flask Lab", "Animated bubbling reaction flask across pH 0–14 with specular glass shading, litmus indicator, and substance presets.", "builtin", "ph-scale", "", "", "Classes 7–10", "3D Lab", 1, 1),
            ("chemistry", "3D Atomic Orbital & Bohr Model", "Rotating 3D tilted electron orbits around a glowing nucleus — switch between Hydrogen, Carbon, Oxygen, and Neon.", "builtin", "atom-3d", "", "", "Classes 8–10", "3D Atom", 1, 2),
            ("biology", "3D Shaded Cell & Microscope Explorer", "Switch Plant vs Animal cell with layered depth-shaded organelles, zoom 40×–400×, and clickable notes.", "builtin", "cell-explorer", "", "", "Classes 6–10", "3D Bio", 1, 1),
            ("biology", "3D Rotating DNA Double Helix", "Live rotating 3D perspective double helix with A-T / G-C base-pair rungs, speed and twist sliders.", "builtin", "dna-3d", "", "", "Classes 8–10", "3D Helix", 1, 2),
            ("atl", "3D Resistor Color Code & LED Lab", "Realistic shaded ceramic resistor body with live 4-band decoder, glowing LED beam cone, and current safety check.", "builtin", "resistor-led", "", "", "Classes 6–10", "3D Electronics", 1, 1),
            ("atl", "3D Servo Motor & PWM Wave Lab", "Rotate a 3D shaded servo horn from 0° to 180° with a real-time PWM oscilloscope pulse graph.", "builtin", "servo-pwm", "", "", "Classes 7–10", "3D Robotics", 1, 2),
            ("computer", "3D Logic Gates & Binary Converter", "Neon illuminated AND/OR/XOR/NAND/NOR/NOT gates with live LED output plus Decimal–Binary–Hex conversion.", "builtin", "logic-binary", "", "", "Classes 6–10", "Interactive", 1, 1),
            ("computer", "3D Sorting Algorithm Visualizer", "Watch 3D gradient bars sort in real time using Bubble Sort or Selection Sort with adjustable speed.", "builtin", "sorting-3d", "", "", "Classes 8–10", "3D Algo", 1, 2),
            ("ai-lab", "3D Neural Perceptron Surface Lab", "Tune weights, bias, and inputs to watch an artificial neuron draw a live glowing decision boundary.", "builtin", "perceptron", "", "", "Classes 8–10", "3D AI", 1, 1),
            ("ai-lab", "3D Neural Network Signal Flow", "Animated 3-layer glowing neural network showing live weighted pulse propagation from inputs to outputs.", "builtin", "nn-flow", "", "", "Classes 8–10", "3D Network", 1, 2),
            ("maths", "3D Luminous Quadratic Plotter", "Plot y = ax² + bx + c on a glowing depth grid with vertex halo, discriminant, and live real roots.", "builtin", "quadratic-graph", "", "", "Classes 8–10", "Interactive", 1, 1),
            ("maths", "3D Rotating Geometry Solid Lab", "Explore rotating 3D Cube, Pyramid, and Octahedron with live shaded faces, volume, and surface area.", "builtin", "geometry-3d", "", "", "Classes 6–10", "3D Solid", 1, 2),
            ("svym-digital", "3D Solar System Orbit Explorer", "Interactive shaded 3D planets orbiting a glowing sun at real relative speeds with zoom and speed sliders.", "builtin", "solar-3d", "", "", "Classes 6–10", "3D Space", 1, 1),
            ("svym-digital", "SVYM Interactive Lesson Quiz", "Quick self-check quiz covering Science, Maths, and Digital Literacy taught in the SVYM Digital Classroom.", "builtin", "svym-quiz", "", "", "Classes 6–10", "Quiz", 1, 2),
        ]
        now_ts = datetime.now().isoformat()
        for row in extra_sims:
            cur.execute("SELECT COUNT(*) AS cnt FROM simulations WHERE sim_key = ?", (row[4],))
            if cur.fetchone()["cnt"] == 0:
                cur.execute(
                    """
                    INSERT INTO simulations (department_slug, title, description, sim_type, sim_key, embed_url, custom_html, class_level, difficulty, is_active, display_order, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (*row, now_ts),
                )
        # Remove Eco & Kannada from built-in labs simulations (they live on the dedicated Clubs page now)
        cur.execute("DELETE FROM simulations WHERE sim_key IN ('eco-calc', 'kannada-cards')")

        # Ensure SVYM Digital Classroom department exists
        cur.execute(
            """
            INSERT OR IGNORE INTO departments (slug, name, category, tagline, overview, activities, teacher_in_charge, room_location, color, icon, display_order)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                "svym-digital",
                "SVYM Digital Classroom",
                "Digital Learning",
                "Swami Vivekananda Youth Movement Smart Classroom",
                "Interactive digital classroom powered in partnership with SVYM, bringing rich visual explanations, multimedia science and maths lessons, and blended learning to Classes 6–10.",
                "Smart-board visual lessons, concept videos, interactive quizzes, digital revision sessions, teacher-guided multimedia labs",
                "[Assign Digital Classroom Coordinator]",
                "SVYM Smart Room",
                "#0284c7",
                "monitor",
                10,
            ),
        )
        cur.execute(
            "SELECT COUNT(*) AS cnt FROM simulations WHERE department_slug = 'svym-digital'"
        )
        if cur.fetchone()["cnt"] == 0:
            cur.execute(
                """
                INSERT INTO simulations (department_slug, title, description, sim_type, sim_key, embed_url, custom_html, class_level, difficulty, is_active, display_order, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    "svym-digital",
                    "SVYM Interactive Lesson Quiz",
                    "Quick self-check quiz covering Science, Maths, and Digital Literacy topics taught in the SVYM Digital Classroom.",
                    "builtin",
                    "svym-quiz",
                    "",
                    "",
                    "Classes 6–10",
                    "Interactive",
                    1,
                    1,
                    datetime.now().isoformat(),
                ),
            )

        # Seed default admin user if no users exist
        cur.execute("SELECT COUNT(*) AS cnt FROM users")
        if cur.fetchone()["cnt"] == 0:
            salt, pw_hash = hash_password("Admin@PMSHRI2026")
            cur.execute(
                """
                INSERT INTO users (username, full_name, password_salt, password_hash, role, created_at)
                VALUES (?, ?, ?, ?, 'admin', ?)
                """,
                ("admin", "School Administrator", salt, pw_hash, datetime.now().isoformat()),
            )

        # Seed initial notices
        cur.execute("SELECT COUNT(*) AS cnt FROM notices")
        if cur.fetchone()["cnt"] == 0:
            today = datetime.now().strftime("%Y-%m-%d")
            seed_notices = [
                (
                    "Welcome to the New School Website — Connected on Campus Network",
                    "This local portal is now live on our school router. Teachers and students can check notices, events, academics, and gallery updates from any phone or computer connected to the school Wi-Fi.",
                    "Announcement",
                    "important",
                    today,
                    1,
                    1,
                ),
                (
                    "Atal Tinkering Lab (ATL) Student Project Submissions Open",
                    "Students of Classes 6–10 interested in electronics, robotics, 3D printing, and IoT prototypes are invited to register their project ideas with the ATL mentor.",
                    "ATL Lab",
                    "normal",
                    today,
                    1,
                    0,
                ),
                (
                    "Update Admission & Examination Schedules via Admin Panel",
                    "Administrators can log in to the Admin Panel to publish urgent circulars, upload PDF notices, add new content pages, and toggle scrolling ticker alerts immediately.",
                    "Admin Tip",
                    "urgent",
                    today,
                    1,
                    0,
                ),
            ]
            for title, content, cat, prio, dstr, ticker, pinned in seed_notices:
                cur.execute(
                    """
                    INSERT INTO notices (title, content, category, priority, date_str, show_in_ticker, is_pinned, attachment_url, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, '', ?)
                    """,
                    (title, content, cat, prio, dstr, ticker, pinned, datetime.now().isoformat()),
                )

        # Seed starter highlights
        cur.execute("SELECT COUNT(*) AS cnt FROM highlights")
        if cur.fetchone()["cnt"] == 0:
            seed_highlights = [
                ("Atal Tinkering Lab (ATL)", "Hands-on innovation lab exploring electronics, robotics, 3D printing, PCB design, AI/ML, and IoT for Classes 6–10.", "cpu", 1),
                ("Smart & Digital Learning", "Technology-supported classrooms designed to make science, mathematics, and computer education engaging and practical.", "laptop", 2),
                ("Experienced Guidance", "Dedicated teaching staff focused on foundational literacy, numeracy, exam readiness, and personal mentorship.", "award", 3),
                ("Holistic Development", "Sports, cultural programs, science exhibitions, and community initiatives that build teamwork and leadership.", "users", 4),
                ("Safe & Inclusive Campus", "Supportive government model school environment encouraging curiosity, discipline, and equal opportunity for every child.", "shield", 5),
                ("Parent–School Connect", "Regular updates through the scrolling notice bar, event calendar, and campus inquiry portal.", "bell", 6),
            ]
            for title, desc, icon, order in seed_highlights:
                cur.execute(
                    "INSERT INTO highlights (title, description, icon, display_order) VALUES (?, ?, ?, ?)",
                    (title, desc, icon, order),
                )

        # Seed example custom pages
        cur.execute("SELECT COUNT(*) AS cnt FROM pages")
        if cur.fetchone()["cnt"] == 0:
            now = datetime.now().isoformat()
            seed_pages = [
                (
                    "atl-lab",
                    "Atal Tinkering Lab (ATL)",
                    "Hands-on STEM, Robotics, Electronics & Innovation Workspace",
                    (
                        "<h2>About Our Atal Tinkering Lab</h2>"
                        "<p>The Atal Tinkering Lab (ATL) at PM SHRI Government Adarsha Vidyalaya gives students of "
                        "Classes 6 to 10 a dedicated space to experiment, build prototypes, and solve real-world problems.</p>"
                        "<h3>Key Learning Areas</h3>"
                        "<ul>"
                        "<li><strong>Electronics &amp; Circuits:</strong> Sensors, microcontrollers, soldering, and PCB design basics.</li>"
                        "<li><strong>Robotics &amp; Automation:</strong> Obstacle-avoiding bots, smart school utilities, and IoT systems.</li>"
                        "<li><strong>3D Printing &amp; Design:</strong> Turning digital CAD ideas into physical models.</li>"
                        "<li><strong>Coding &amp; AI/ML:</strong> Logic building, computer science fundamentals, and creative projects.</li>"
                        "</ul>"
                        "<p><em>Teachers can add student projects, workshop photos, and lab schedules directly from the Admin Panel &rarr; Custom Pages.</em></p>"
                    ),
                    1,
                    1,
                    1,
                    now,
                ),
                (
                    "admissions",
                    "Admissions",
                    "Information for Prospective Students & Parents (Classes 6–10)",
                    (
                        "<h2>Admission Guidelines</h2>"
                        "<p>PM SHRI Government Adarsha Vidyalaya welcomes applications as per Government of Karnataka "
                        "school admission norms for Classes 6 to 10.</p>"
                        "<h3>How to Enquire</h3>"
                        "<ol>"
                        "<li>Visit the school office during working hours or submit an inquiry via the Contact page.</li>"
                        "<li>Check the Notices page for official admission dates and circular announcements.</li>"
                        "<li>Keep student transfer certificate and required government documents ready as notified.</li>"
                        "</ol>"
                        "<p><em>Update exact admission dates, required documents, and seat details anytime from Admin Panel &rarr; Custom Pages.</em></p>"
                    ),
                    0,
                    2,
                    1,
                    now,
                ),
            ]
            for slug, title, sub, html, nav, order, pub, ts in seed_pages:
                cur.execute(
                    """
                    INSERT INTO pages (slug, title, subtitle, content_html, show_in_nav, nav_order, is_published, updated_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (slug, title, sub, html, nav, order, pub, ts),
                )

        # Seed starter events
        cur.execute("SELECT COUNT(*) AS cnt FROM events")
        if cur.fetchone()["cnt"] == 0:
            today = datetime.now().strftime("%Y-%m-%d")
            seed_events = [
                (
                    "Annual Science & ATL Innovation Exhibition",
                    today,
                    "10:00 AM",
                    "School Campus / ATL Hall",
                    "ATL Lab",
                    "Update this sample event from the Admin Panel with your upcoming exhibition date, participating classes, and guest details.",
                    1,
                ),
                (
                    "Parents & Teachers Meeting (PTM)",
                    today,
                    "11:00 AM",
                    "Main Assembly Area",
                    "Academic",
                    "Sample event entry. Edit the date, time, venue, and description inside Admin Panel → Events.",
                    0,
                ),
            ]
            for title, edate, etime, venue, cat, desc, feat in seed_events:
                cur.execute(
                    """
                    INSERT INTO events (title, event_date, event_time, venue, category, description, image_url, is_featured, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, '', ?, ?)
                    """,
                    (title, edate, etime, venue, cat, desc, feat, datetime.now().isoformat()),
                )

        # Seed placeholder faculty entry to guide admin
        cur.execute("SELECT COUNT(*) AS cnt FROM faculty")
        if cur.fetchone()["cnt"] == 0:
            cur.execute(
                """
                INSERT INTO faculty (name, designation, department, qualification, experience, photo_url, bio, display_order)
                VALUES (?, ?, ?, ?, ?, '', ?, ?)
                """,
                (
                    "[Add Principal Name]",
                    "Principal / Head of Institution",
                    "Administration",
                    "",
                    "",
                    "Sample entry. Replace with your real principal and teacher profiles in Admin Panel → Faculty.",
                    1,
                ),
            )

        # Seed starter FAQs
        cur.execute("SELECT COUNT(*) AS cnt FROM faqs")
        if cur.fetchone()["cnt"] == 0:
            seed_faqs = [
                ("Which classes are offered at PM SHRI Government Adarsha Vidyalaya?", "The school offers Classes 6 to 10 following Karnataka State curriculum standards.", 1),
                ("How can parents check notices and holiday updates?", "Open this website on any phone or computer connected to the school Wi-Fi to view the top scrolling notice bar and full Notices page.", 2),
                ("What facilities are available in the Atal Tinkering Lab (ATL)?", "Students explore electronics, robotics, sensors, 3D printing, PCB design, and IoT projects under teacher mentorship.", 3),
                ("How do I submit an inquiry or request information?", "Use the Contact page form to send your question directly to the school admin inbox.", 4),
            ]
            for q, a, ord_i in seed_faqs:
                cur.execute("INSERT INTO faqs (question, answer, display_order) VALUES (?, ?, ?)", (q, a, ord_i))


        # Seed v16 Clubs if empty
        if conn.execute("SELECT COUNT(*) FROM clubs").fetchone()[0] == 0:
            now_s = datetime.now().isoformat()
            conn.executemany(
                "INSERT INTO clubs (name, tagline, category, coordinator, meeting_schedule, description, activities, image_url, display_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                [
                    ("C.V. Raman Eco Club", "Science Spirit, Sustainability & Green Campus", "Environment & Science", "Science Faculty Coordinator", "Every Saturday • 2:30 PM",
                     "Inspired by Sir C.V. Raman, the Eco Club leads campus tree plantation drives, waste segregation, energy conservation, rainwater awareness, and science exhibitions.",
                     "Tree Plantation Drives | Compost Pits | Energy Audits | National Science Day", "", 1, now_s),
                    ("Kannada Club (ಕನ್ನಡ ಸಂಘ)", "Language Pride, Literature & Cultural Heritage", "Language & Culture", "Kannada Department Coordinator", "Every Friday • 3:00 PM",
                     "Celebrates Karnataka's rich literary heritage through Kannada Rajyotsava programs, poetry recitations, folk songs, essay writing, and wall magazines.",
                     "Poetry & Essay Contests | Kannada Rajyotsava | Folk Arts | Reading Circle", "", 2, now_s),
                    ("ATL Robotics & Innovation Club", "Tinkering, Coding, IoT & 3D Prototyping", "STEM & Innovation", "ATL In-Charge Teacher", "Tue & Thu • 3:30 PM",
                     "Hands-on student makerspace for Arduino, ESP32, sensors, 3D printing, and district/state innovation challenges.",
                     "Arduino & ESP32 Projects | 3D Design | Science Fairs | School Innovation Council", "", 3, now_s),
                    ("Sports, Yoga & Wellness Club", "Fitness, Team Spirit & Daily Yoga", "Sports & Health", "Physical Education Teacher", "Morning & Evening Practice",
                     "Encourages athletics, kabaddi, kho-kho, volleyball, yoga, and inter-school taluk and district tournaments.",
                     "Athletics & Relay | Kabaddi & Kho-Kho | Morning Yoga | Taluk Sports Meet", "", 4, now_s),
                ],
            )

        # Seed v16 Achievements if empty
        if conn.execute("SELECT COUNT(*) FROM achievements").fetchone()[0] == 0:
            now_s = datetime.now().isoformat()
            conn.executemany(
                "INSERT INTO achievements (title, category, year_str, student_or_team, description, image_url, display_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                [
                    ("District Level Science & ATL Innovation Award", "STEM & ATL", "2025-26", "Class 9 & 10 ATL Team",
                     "Recognized at the Chamarajanagar District Science Exhibition for smart IoT safety and agricultural automation prototypes built in our Atal Tinkering Lab.", "", 1, now_s),
                    ("Consistent Excellence in SSLC Board Examinations", "Academics", "2025-26", "SSLC Batch",
                     "Strong pass percentage and distinction awards earned through dedicated faculty mentorship, SVYM digital lessons, and structured revision tests.", "", 2, now_s),
                    ("Taluk Level Athletics & Sports Honours", "Sports", "2025-26", "School Athletics Squad",
                     "Medals in track events, kho-kho, and kabaddi at the Chamarajanagar Taluk Inter-School Sports Meet.", "", 3, now_s),
                    ("Pratibha Karanji & Kannada Sahitya Recognition", "Culture & Arts", "2025-26", "Cultural & Literary Team",
                     "Top prizes in Pratibha Karanji folk singing, debate, elocution, and Kannada creative writing competitions.", "", 4, now_s),
                ],
            )

        # Seed v16 SSLC Results if empty
        if conn.execute("SELECT COUNT(*) FROM sslc_results").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO sslc_results (academic_year, appeared, passed, pass_percent, distinctions, first_class, topper_info, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                [
                    ("2025–26", 82, 80, "97.6%", 24, 42, "Update exact toppers & scores via Admin -> SSLC Results", 1),
                    ("2024–25", 78, 75, "96.2%", 20, 39, "Strong improvement in Science & Mathematics", 2),
                    ("2023–24", 75, 71, "94.7%", 18, 36, "District recognition for Government Adarsha Vidyalaya", 3),
                    ("2022–23", 72, 68, "94.4%", 15, 34, "Consistent above-state-average pass rate", 4),
                ],
            )

        # Seed v16 Student Strength if empty
        if conn.execute("SELECT COUNT(*) FROM student_strength").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO student_strength (class_name, sections, boys, girls, display_order) VALUES (?, ?, ?, ?, ?)",
                [
                    ("Class 6", 2, 42, 40, 1),
                    ("Class 7", 2, 40, 42, 2),
                    ("Class 8", 2, 41, 39, 3),
                    ("Class 9", 2, 39, 41, 4),
                    ("Class 10 (SSLC)", 2, 40, 42, 5),
                ],
            )

        # Seed v16 Student Facilities & Welfare Schemes if empty
        if conn.execute("SELECT COUNT(*) FROM facilities").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO facilities (title, category, schedule_badge, icon_key, description, highlights, image_url, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                [
                    ("Free Textbooks & Notebooks", "Welfare", "Every Academic Year", "book",
                     "Complete sets of Karnataka State syllabus textbooks and exercise notebooks are distributed free of cost to every student from Classes 6 to 10 at the start of the academic year.",
                     "100% Free State Textbooks | Subject Workbooks | Timely Distribution at Reopening", "", 1),
                    ("Free Shoes & Socks", "Welfare", "Annual Distribution", "shoe",
                     "Durable, comfortable school shoes and pairs of socks are provided free to all enrolled students under the Vidya Vikas / Karnataka Government student welfare initiative.",
                     "Sized for Every Student | Durable Everyday Footwear | Includes Matching Socks", "", 2),
                    ("Free School Uniforms", "Welfare", "2 Sets Per Year", "shirt",
                     "Neatly tailored government school uniforms are supplied free to every boy and girl, promoting equality, discipline, and pride across the campus.",
                     "Two Complete Uniform Sets | Equal Campus Identity | Quality Breathable Fabric", "", 3),
                    ("Ksheera Bhagya — Hot Milk", "Nutrition", "5 Days a Week", "milk",
                     "Under Karnataka's flagship Ksheera Bhagya scheme, warm, nutritious milk is served to students to support healthy bone growth, immunity, and active classroom focus.",
                     "Freshly Prepared Warm Milk | Hygienic Serving Utensils | Boosts Daily Nutrition", "", 4),
                    ("Egg & Banana Nutrition Supplement", "Nutrition", "Weekly Nutrition", "nutrition",
                     "Boiled eggs (or ripe bananas / chikki for vegetarian students) are distributed regularly to combat malnutrition and provide essential protein, vitamins, and energy.",
                     "Boiled Eggs for Protein | Banana / Chikki Option | Balanced Student Health", "", 5),
                    ("PM POSHAN — Mid-Day Meals", "Nutrition", "Daily Hot Lunch", "meal",
                     "Fresh, wholesome, hygienically cooked hot mid-day meals (rice, sambar, vegetable pulao, and seasonal specials) are served daily to every student on campus.",
                     "Freshly Cooked Daily | Clean Kitchen & Dining Area | Nutritious Weekly Menu", "", 6),
                    ("RO Safe Drinking Water & Clean Campus", "Campus", "24x7 Campus Facility", "water",
                     "Purified RO drinking water stations, clean separate sanitation blocks for boys and girls, and a lush green campus maintained with student eco-clubs.",
                     "Purified RO Water | Clean Restrooms | Green Eco-Friendly Grounds", "", 7),
                    ("Smart Classrooms, ATL & Library", "Academic", "Classes 6–10", "lab",
                     "Modern learning infrastructure featuring the Atal Tinkering Lab, SVYM Digital Classroom, Computer Lab, Science Labs, and a well-stocked bilingual library.",
                     "Atal Tinkering Lab | SVYM Smart Board | Bilingual Library & Reading Room", "", 8),
                    ("Boys Hostel Facility", "Hostels", "Safe Residential Care", "hostel",
                     "Well-ventilated, clean residential hostel facility for boys with dedicated warden supervision, structured evening study hours, nutritious meals, and sports access.",
                     "24x7 Warden Supervision | Dedicated Study Hall | Nutritious Meals & RO Water | Safe Campus Environment", "", 9),
                    ("Girls Hostel Facility", "Hostels", "24x7 Female Warden & Security", "hostel",
                     "Safe, comfortable, and supportive residential hostel for girl students with full-time female warden, round-the-clock security, hygienic dining, and peaceful study environment.",
                     "Full-Time Female Warden | 24x7 Security & Safe Compound | Hygienic Dining & RO Water | Quiet Study & Recreation Room", "", 10),
                ],
            )


        # Seed v18 Yearly Achievements Roadmap (2011–2026) if empty
        if conn.execute("SELECT COUNT(*) FROM milestones").fetchone()[0] == 0:
            conn.executemany(
                "INSERT INTO milestones (year_str, title, category, description, display_order) VALUES (?, ?, ?, ?, ?)",
                [
                    ("2011", "Foundation of Government Adarsha Vidyalaya", "Established",
                     "Established in 2011 at Mallayyanapura, Chamarajanagar Taluk as a model government English-medium residential/day school serving Classes 6 to 10.", 1),
                    ("2014", "First SSLC Batch & Strong Academic Footing", "Academics",
                     "Graduated our early SSLC batches with strong pass percentages and district-level recognition for rural student excellence.", 2),
                    ("2017", "Expansion of Science Labs, Library & Sports Grounds", "Infrastructure",
                     "Strengthened dedicated Physics, Chemistry, Biology laboratories, school library, and active taluk-level sports participation.", 3),
                    ("2020", "Digital Continuity & Smart Learning Adoption", "Digital",
                     "Introduced digital learning resources, smart classroom modules, and student eco & cultural club initiatives across Classes 6–10.", 4),
                    ("2023", "Selected as PM SHRI Model School", "National Recognition",
                     "Upgraded under the PM SHRI (PM Schools for Rising India) initiative with holistic NEP-aligned pedagogy, green campus drives, and modern labs.", 5),
                    ("2024", "Atal Tinkering Lab (ATL) & SVYM Digital Classroom", "Innovation",
                     "Launched hands-on Robotics, IoT, 3D printing, and SVYM Digital Classroom smart-board learning for experiential STEM readiness.", 6),
                    ("2025–26", "District STEM Awards, 97.6% SSLC & Digital Campus Portal", "Excellence",
                     "Achieved top district science exhibition honors, consistent SSLC distinctions, complete student welfare & hostel care, and launched our bilingual school portal.", 7),
                ],
            )


        # Safe migration: add nav_placement to pages table if missing
        try:
            cols = [r[1] for r in conn.execute("PRAGMA table_info(pages)").fetchall()]
            if "nav_placement" not in cols:
                conn.execute("ALTER TABLE pages ADD COLUMN nav_placement TEXT DEFAULT 'dropdown'")
        except Exception:
            pass

        try:
            cols_ov = [r[1] for r in conn.execute("PRAGMA table_info(page_overrides)").fetchall()]
            if "content_blocks_json" not in cols_ov:
                conn.execute("ALTER TABLE page_overrides ADD COLUMN content_blocks_json TEXT DEFAULT '{}'")
        except Exception:
            pass
        conn.commit()
        conn.close()


class SchoolRequestHandler(BaseHTTPRequestHandler):
    def parse_request(self):
        self._req_t0 = time.perf_counter()
        return super().parse_request()

    def send_response(self, code, message=None):
        super().send_response(code, message)
        try:
            t0 = getattr(self, "_req_t0", None)
            ms = round((time.perf_counter() - t0) * 1000, 2) if t0 else 0.0
            raw_path = (getattr(self, "path", "/") or "/").split("?")[0]
            ip = (self.headers.get("CF-Connecting-IP") or self.headers.get("X-Forwarded-For") or (self.client_address[0] if self.client_address else "local")).split(",")[0].strip()
            now_ts = time.time()
            with METRICS_LOCK:
                METRICS["total_requests"] += 1
                bucket = f"{code // 100}xx"
                METRICS["status_counts"][bucket] += 1
                METRICS["unique_ips"].add(ip)
                METRICS["req_timestamps"].append(now_ts)
                METRICS["latencies_ms"].append(ms)
                if raw_path == "/" or raw_path.endswith(".html"):
                    METRICS["page_hits"][raw_path] += 1
                if raw_path != "/api/admin/server-status":
                    METRICS["recent_logs"].appendleft({
                        "time": datetime.now().strftime("%H:%M:%S"),
                        "ip": ip,
                        "method": getattr(self, "command", "GET"),
                        "path": raw_path,
                        "status": code,
                        "ms": ms,
                    })
        except Exception:
            pass

    server_version = "PMSHRISchoolServer/1.0"

    def log_message(self, format: str, *args) -> None:
        ts = datetime.now().strftime("%H:%M:%S")
        sys.stderr.write(f"[{ts}] {self.address_string()} - {format % args}\n")

    # ---------- Helpers ----------
    def _send_json(self, payload: dict | list, status: int = 200, set_cookie: str | None = None) -> None:
        data = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        if set_cookie:
            self.send_header("Set-Cookie", set_cookie)
        self.end_headers()
        self.wfile.write(data)

    def _send_error_json(self, message: str, status: int = 400) -> None:
        self._send_json({"error": message}, status=status)

    def _read_json_body(self) -> dict | None:
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0 or length > 5 * 1024 * 1024:
            return {}
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode("utf-8"))
        except Exception:
            return None

    def _get_session_token(self) -> str | None:
        auth = self.headers.get("Authorization", "")
        if auth.startswith("Bearer "):
            return auth[7:].strip()
        cookie_header = self.headers.get("Cookie", "")
        if cookie_header:
            jar = cookies.SimpleCookie()
            jar.load(cookie_header)
            if "pmshri_session" in jar:
                return jar["pmshri_session"].value
        return None

    def _get_current_user(self) -> dict | None:
        token = self._get_session_token()
        if not token:
            return None
        with DB_LOCK:
            conn = get_db()
            row = conn.execute(
                """
                SELECT u.id, u.username, u.full_name, u.role, s.expires_at
                FROM sessions s
                JOIN users u ON u.id = s.user_id
                WHERE s.token = ?
                """,
                (token,),
            ).fetchone()
            if not row:
                conn.close()
                return None
            if datetime.fromisoformat(row["expires_at"]) < datetime.now():
                conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
                conn.commit()
                conn.close()
                return None
            conn.close()
            return {
                "id": row["id"],
                "username": row["username"],
                "full_name": row["full_name"],
                "role": row["role"],
                "token": token,
            }

    def _require_admin(self) -> dict | None:
        user = self._get_current_user()
        if not user:
            self._send_error_json("Unauthorized. Please log in as admin.", status=401)
            return None
        return user

    def _parse_multipart(self) -> tuple[dict[str, str], dict[str, tuple[str, bytes]]]:
        content_type = self.headers.get("Content-Type", "")
        if "multipart/form-data" not in content_type:
            return {}, {}
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0 or length > MAX_UPLOAD_SIZE:
            raise ValueError("File is too large or empty (max 15 MB).")
        body = self.rfile.read(length)
        raw_msg = f"Content-Type: {content_type}\r\nMIME-Version: 1.0\r\n\r\n".encode("utf-8") + body
        msg = BytesParser(policy=email_default_policy).parsebytes(raw_msg)
        fields: dict[str, str] = {}
        files: dict[str, tuple[str, bytes]] = {}
        if msg.is_multipart():
            for part in msg.iter_parts():
                name = part.get_param("name", header="Content-Disposition")
                filename = part.get_filename()
                payload = part.get_payload(decode=True) or b""
                if not name:
                    continue
                if filename:
                    files[name] = (filename, payload)
                else:
                    fields[name] = payload.decode("utf-8", errors="replace")
        return fields, files

    def _serve_file(self, file_path: Path, cache_seconds: int = 300) -> None:
        if not file_path.exists() or not file_path.is_file():
            self.send_response(404)
            self.send_header("Content-Type", "text/html; charset=utf-8")
            self.end_headers()
            self.wfile.write(
                b"<!DOCTYPE html><html><head><title>404 Not Found</title></head>"
                b"<body style='font-family:sans-serif;text-align:center;padding:60px'>"
                b"<h1>404 - Page Not Found</h1><p><a href='/'>Return to School Home</a></p></body></html>"
            )
            return

        mime, _ = mimetypes.guess_type(str(file_path))
        if not mime:
            mime = "application/octet-stream"
        data = file_path.read_bytes()
        is_compressible = mime.startswith("text/") or mime in ("application/javascript", "application/json", "image/svg+xml")
        accept_enc = self.headers.get("Accept-Encoding", "") if hasattr(self, "headers") and self.headers else ""
        use_gzip = is_compressible and "gzip" in accept_enc and len(data) > 1024
        if use_gzip:
            data = gzip.compress(data, compresslevel=5)
        self.send_response(200)
        self.send_header("Content-Type", f"{mime}; charset=utf-8" if mime.startswith("text/") or mime == "application/javascript" else mime)
        if use_gzip:
            self.send_header("Content-Encoding", "gzip")
            self.send_header("Vary", "Accept-Encoding")
        self.send_header("Content-Length", str(len(data)))
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "strict-origin-when-cross-origin")
        if cache_seconds > 0:
            self.send_header("Cache-Control", f"public, max-age={cache_seconds}")
        else:
            self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    # ---------- HTTP Verb Dispatch ----------
    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        qs = parse_qs(parsed.query)

        if path == "/robots.txt":
            body = b"User-agent: *\nAllow: /\nDisallow: /admin.html\nDisallow: /api/admin/\nSitemap: /sitemap.xml\n"
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.send_header("Content-Length", str(len(body)))
            self.end_headers()
            self.wfile.write(body)
            return

        if path == "/sitemap.xml":
            pages_list = ["/", "/about.html", "/academics.html", "/labs.html", "/faculty.html", "/notices.html", "/results.html", "/facilities.html", "/achievements.html", "/clubs.html", "/gallery.html", "/contact.html"]
            host_hdr = self.headers.get("Host", "localhost:8080")
            proto = "https" if self.headers.get("X-Forwarded-Proto", "") == "https" else "http"
            urls = "".join(f"<url><loc>{proto}://{host_hdr}{u}</loc></url>" for u in pages_list)
            xml = f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{urls}</urlset>'.encode("utf-8")
            self.send_response(200)
            self.send_header("Content-Type", "application/xml; charset=utf-8")
            self.send_header("Content-Length", str(len(xml)))
            self.end_headers()
            self.wfile.write(xml)
            return

        if path.startswith("/api/"):
            self._handle_api_get(path, qs)
            return

        if path.startswith("/uploads/"):
            rel = path[len("/uploads/"):]
            target = (UPLOAD_DIR / rel).resolve()
            if UPLOAD_DIR.resolve() not in target.parents and target != UPLOAD_DIR.resolve():
                self._send_error_json("Forbidden", 403)
                return
            self._serve_file(target, cache_seconds=600)
            return

        # Clean route aliases
        aliases = {
            "/": "index.html",
            "/home": "index.html",
            "/about": "about.html",
            "/academics": "academics.html",
            "/faculty": "faculty.html",
            "/notices": "notices.html",
            "/events": "events.html",
            "/gallery": "gallery.html",
            "/contact": "contact.html",
            "/admin": "admin.html",
            "/page": "page.html",
            "/labs": "labs.html",
            "/clubs": "clubs.html",
        }
        if path in aliases:
            self._serve_file(STATIC_DIR / aliases[path], cache_seconds=0)
            return

        # Static file lookup with path traversal guard
        rel = path.lstrip("/")
        target = (STATIC_DIR / rel).resolve()
        if STATIC_DIR.resolve() not in target.parents:
            self._send_error_json("Forbidden", 403)
            return
        cache = 0 if target.suffix.lower() in (".html", ".css", ".js") else 300
        self._serve_file(target, cache_seconds=cache)

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        if not path.startswith("/api/"):
            self._send_error_json("Not found", 404)
            return
        self._handle_api_post(path)

    def do_PUT(self) -> None:
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        if not path.startswith("/api/"):
            self._send_error_json("Not found", 404)
            return
        self._handle_api_put(path)

    def do_DELETE(self) -> None:
        parsed = urlparse(self.path)
        path = unquote(parsed.path)
        if not path.startswith("/api/"):
            self._send_error_json("Not found", 404)
            return
        self._handle_api_delete(path)

    # ---------- Public & Admin GET API ----------
    def _handle_api_get(self, path: str, qs: dict) -> None:
        if path == "/api/public/bootstrap":
            with DB_LOCK:
                conn = get_db()
                settings = {r["key"]: r["value"] for r in conn.execute("SELECT key, value FROM settings").fetchall()}
                ticker_notices = [
                    dict(r) for r in conn.execute(
                        "SELECT id, title, category, priority, date_str, is_pinned FROM notices "
                        "WHERE show_in_ticker = 1 ORDER BY is_pinned DESC, date_str DESC, id DESC LIMIT 15"
                    ).fetchall()
                ]
                nav_pages = [
                    dict(r) for r in conn.execute(
                        "SELECT id, slug, title, nav_order FROM pages "
                        "WHERE is_published = 1 AND show_in_nav = 1 ORDER BY nav_order ASC, title ASC"
                    ).fetchall()
                ]
                conn.close()
            self._send_json({"settings": settings, "ticker": ticker_notices, "nav_pages": nav_pages})
            return

        if path == "/api/public/home":
            with DB_LOCK:
                conn = get_db()
                settings = {r["key"]: r["value"] for r in conn.execute("SELECT key, value FROM settings").fetchall()}
                highlights = [dict(r) for r in conn.execute("SELECT * FROM highlights ORDER BY display_order ASC, id ASC").fetchall()]
                notices = [dict(r) for r in conn.execute("SELECT * FROM notices ORDER BY is_pinned DESC, date_str DESC, id DESC LIMIT 6").fetchall()]
                events = [dict(r) for r in conn.execute("SELECT * FROM events ORDER BY is_featured DESC, event_date DESC, id DESC LIMIT 4").fetchall()]
                gallery = [dict(r) for r in conn.execute("SELECT * FROM gallery ORDER BY id DESC LIMIT 6").fetchall()]
                pages_count = conn.execute("SELECT COUNT(*) FROM pages WHERE is_published = 1").fetchone()[0]
                faculty_count = conn.execute("SELECT COUNT(*) FROM faculty").fetchone()[0]
                notices_count = conn.execute("SELECT COUNT(*) FROM notices").fetchone()[0]
                events_count = conn.execute("SELECT COUNT(*) FROM events").fetchone()[0]
                downloads_home = [dict(r) for r in conn.execute("SELECT * FROM downloads ORDER BY id DESC LIMIT 6").fetchall()]
                faqs_home = [dict(r) for r in conn.execute("SELECT * FROM faqs ORDER BY display_order ASC, id ASC").fetchall()]
                achievements_home = [dict(r) for r in conn.execute("SELECT * FROM achievements ORDER BY display_order ASC, id DESC LIMIT 6").fetchall()]
                facilities_home = [dict(r) for r in conn.execute("SELECT * FROM facilities ORDER BY display_order ASC, id ASC").fetchall()]
                sslc_home = [dict(r) for r in conn.execute("SELECT * FROM sslc_results ORDER BY display_order ASC, academic_year DESC").fetchall()]
                strength_home = [dict(r) for r in conn.execute("SELECT * FROM student_strength ORDER BY display_order ASC, id ASC").fetchall()]
                clubs_home = [dict(r) for r in conn.execute("SELECT * FROM clubs ORDER BY display_order ASC, id ASC").fetchall()]
                total_boys = sum(int(r.get("boys") or 0) for r in strength_home)
                total_girls = sum(int(r.get("girls") or 0) for r in strength_home)
                conn.close()
            self._send_json({
                "settings": settings,
                "highlights": highlights,
                "notices": notices,
                "events": events,
                "gallery": gallery,
                "downloads": downloads_home,
                "faqs": faqs_home,
                "achievements": achievements_home,
                "facilities": facilities_home,
                "sslc_results": sslc_home,
                "student_strength": strength_home,
                "clubs": clubs_home,
                "strength_totals": {"boys": total_boys, "girls": total_girls, "total": total_boys + total_girls},
                "counts": {
                    "pages": pages_count,
                    "faculty": faculty_count,
                    "notices": notices_count,
                    "events": events_count,
                    "facilities": len(facilities_home),
                    "clubs": len(clubs_home),
                    "achievements": len(achievements_home),
                    "total_students": total_boys + total_girls,
                },
            })
            return

        if path == "/api/public/search":
            q = (qs.get("q", [""])[0] or "").strip().lower()
            if not q:
                self._send_json({"notices": [], "events": [], "faculty": [], "pages": []})
                return
            like = f"%{q}%"
            with DB_LOCK:
                conn = get_db()
                notices = [dict(r) for r in conn.execute(
                    "SELECT id, title, category, date_str FROM notices WHERE lower(title) LIKE ? OR lower(content) LIKE ? LIMIT 6", (like, like)
                ).fetchall()]
                events = [dict(r) for r in conn.execute(
                    "SELECT id, title, event_date, category FROM events WHERE lower(title) LIKE ? OR lower(description) LIKE ? LIMIT 6", (like, like)
                ).fetchall()]
                faculty = [dict(r) for r in conn.execute(
                    "SELECT id, name, designation, department FROM faculty WHERE lower(name) LIKE ? OR lower(department) LIKE ? OR lower(designation) LIKE ? LIMIT 6", (like, like, like)
                ).fetchall()]
                pages = [dict(r) for r in conn.execute(
                    "SELECT id, slug, title, subtitle FROM pages WHERE is_published = 1 AND (lower(title) LIKE ? OR lower(content_html) LIKE ?) LIMIT 6", (like, like)
                ).fetchall()]
                conn.close()
            self._send_json({"notices": notices, "events": events, "faculty": faculty, "pages": pages})
            return

        if path == "/api/public/notices":
            with DB_LOCK:
                conn = get_db()
                rows = [dict(r) for r in conn.execute("SELECT * FROM notices ORDER BY is_pinned DESC, date_str DESC, id DESC").fetchall()]
                conn.close()
            self._send_json(rows)
            return

        if path == "/api/public/events":
            with DB_LOCK:
                conn = get_db()
                rows = [dict(r) for r in conn.execute("SELECT * FROM events ORDER BY event_date DESC, id DESC").fetchall()]
                conn.close()
            self._send_json(rows)
            return

        if path == "/api/public/faculty":
            with DB_LOCK:
                conn = get_db()
                rows = [dict(r) for r in conn.execute("SELECT * FROM faculty ORDER BY display_order ASC, name ASC").fetchall()]
                conn.close()
            self._send_json(rows)
            return

        if path == "/api/public/downloads":
            with DB_LOCK:
                conn = get_db()
                rows = [dict(r) for r in conn.execute("SELECT * FROM downloads ORDER BY id DESC").fetchall()]
                conn.close()
            self._send_json(rows)
            return

        if path == "/api/public/labs":
            with DB_LOCK:
                conn = get_db()
                depts = [dict(r) for r in conn.execute("SELECT * FROM departments ORDER BY display_order ASC, id ASC").fetchall()]
                sims = [dict(r) for r in conn.execute("SELECT * FROM simulations WHERE is_active = 1 ORDER BY display_order ASC, id ASC").fetchall()]
                conn.close()
            self._send_json({"departments": depts, "simulations": sims})
            return

        if path == "/api/public/faqs":
            with DB_LOCK:
                conn = get_db()
                rows = [dict(r) for r in conn.execute("SELECT * FROM faqs ORDER BY display_order ASC, id ASC").fetchall()]
                conn.close()
            self._send_json(rows)
            return

        if path == "/api/public/gallery":
            with DB_LOCK:
                conn = get_db()
                rows = [dict(r) for r in conn.execute("SELECT * FROM gallery ORDER BY id DESC").fetchall()]
                conn.close()
            self._send_json(rows)
            return

        if path == "/api/public/results":
            with DB_LOCK:
                conn = get_db()
                sslc = [dict(r) for r in conn.execute("SELECT * FROM sslc_results ORDER BY display_order ASC, academic_year DESC").fetchall()]
                strength = [dict(r) for r in conn.execute("SELECT * FROM student_strength ORDER BY display_order ASC, id ASC").fetchall()]
                conn.close()
            boys = sum(int(r.get("boys") or 0) for r in strength)
            girls = sum(int(r.get("girls") or 0) for r in strength)
            self._send_json({"sslc_results": sslc, "student_strength": strength, "totals": {"boys": boys, "girls": girls, "total": boys + girls}})
            return

        if path == "/api/public/facilities":
            with DB_LOCK:
                conn = get_db()
                rows = [dict(r) for r in conn.execute("SELECT * FROM facilities ORDER BY display_order ASC, id ASC").fetchall()]
                conn.close()
            self._send_json({"facilities": rows})
            return

        if path == "/api/public/clubs":
            with DB_LOCK:
                conn = get_db()
                rows = [dict(r) for r in conn.execute("SELECT * FROM clubs ORDER BY display_order ASC, id ASC").fetchall()]
                conn.close()
            self._send_json({"clubs": rows})
            return

        if path == "/api/public/achievements":
            with DB_LOCK:
                conn = get_db()
                rows = [dict(r) for r in conn.execute("SELECT * FROM achievements ORDER BY display_order ASC, id DESC").fetchall()]
                conn.close()
            self._send_json({"achievements": rows})
            return

        if path == "/api/public/milestones":
            with DB_LOCK:
                conn = get_db()
                rows = [dict(r) for r in conn.execute("SELECT * FROM milestones ORDER BY display_order ASC, id ASC").fetchall()]
                conn.close()
            self._send_json({"milestones": rows})
            return

        if path == "/api/public/page-config":
            pkey = (qs.get("page", [""])[0] or "").strip().lower()
            with DB_LOCK:
                conn = get_db()
                ov = conn.execute("SELECT * FROM page_overrides WHERE page_key = ?", (pkey,)).fetchone()
                secs = [dict(r) for r in conn.execute(
                    "SELECT * FROM page_sections WHERE page_key = ? AND is_active = 1 ORDER BY display_order ASC, id ASC",
                    (pkey,),
                ).fetchall()]
                conn.close()
            self._send_json({"override": dict(ov) if ov else {}, "sections": secs})
            return

        if path == "/api/public/pages":
            with DB_LOCK:
                conn = get_db()
                rows = [dict(r) for r in conn.execute("SELECT id, slug, title, subtitle, show_in_nav, nav_order, COALESCE(nav_placement, 'dropdown') AS nav_placement, updated_at FROM pages WHERE is_published = 1 ORDER BY nav_order ASC, title ASC").fetchall()]
                conn.close()
            self._send_json(rows)
            return

        if path.startswith("/api/public/page/"):
            slug = path[len("/api/public/page/"):].strip("/")
            with DB_LOCK:
                conn = get_db()
                row = conn.execute("SELECT * FROM pages WHERE slug = ? AND is_published = 1", (slug,)).fetchone()
                conn.close()
            if not row:
                self._send_error_json("Page not found", 404)
                return
            self._send_json(dict(row))
            return

        # Auth status check
        if path == "/api/auth/me":
            user = self._get_current_user()
            if not user:
                self._send_json({"authenticated": False})
                return
            self._send_json({"authenticated": True, "user": {"id": user["id"], "username": user["username"], "full_name": user["full_name"], "role": user["role"]}})
            return

        # Admin GET endpoints
        if path.startswith("/api/admin/"):
            if not self._require_admin():
                return
            with DB_LOCK:
                conn = get_db()
                if path == "/api/admin/export-backup":
                    backup = {
                        "exported_at": datetime.now().isoformat(),
                        "settings": {r["key"]: r["value"] for r in conn.execute("SELECT key, value FROM settings").fetchall()},
                        "notices": [dict(r) for r in conn.execute("SELECT * FROM notices").fetchall()],
                        "pages": [dict(r) for r in conn.execute("SELECT * FROM pages").fetchall()],
                        "faculty": [dict(r) for r in conn.execute("SELECT * FROM faculty").fetchall()],
                        "events": [dict(r) for r in conn.execute("SELECT * FROM events").fetchall()],
                        "highlights": [dict(r) for r in conn.execute("SELECT * FROM highlights").fetchall()],
                        "gallery": [dict(r) for r in conn.execute("SELECT * FROM gallery").fetchall()],
                        "inquiries": [dict(r) for r in conn.execute("SELECT * FROM inquiries").fetchall()],
                        "downloads": [dict(r) for r in conn.execute("SELECT * FROM downloads").fetchall()],
                        "faqs": [dict(r) for r in conn.execute("SELECT * FROM faqs").fetchall()],
                        "departments": [dict(r) for r in conn.execute("SELECT * FROM departments").fetchall()],
                        "simulations": [dict(r) for r in conn.execute("SELECT * FROM simulations").fetchall()],
                    }
                    conn.close()
                    self._send_json(backup)
                    return

                if path == "/api/admin/server-status":
                    sys_info = _read_system_usage()
                    uptime_s = int(time.time() - SERVER_START_TIME)
                    active_sessions = conn.execute("SELECT COUNT(*) FROM sessions WHERE expires_at > ?", (datetime.now().isoformat(),)).fetchone()[0]
                    now_ts = time.time()
                    with METRICS_LOCK:
                        lats = list(METRICS["latencies_ms"])
                        rpm = sum(1 for ts in METRICS["req_timestamps"] if now_ts - ts <= 60)
                        top_pages = [{"path": k, "hits": v} for k, v in METRICS["page_hits"].most_common(10)]
                        status_counts = dict(METRICS["status_counts"])
                        recent_logs = list(METRICS["recent_logs"])[:35]
                        total_req = METRICS["total_requests"]
                        uniq_ips = len(METRICS["unique_ips"])
                    avg_ms = round(sum(lats) / len(lats), 2) if lats else 0.0
                    min_ms = round(min(lats), 2) if lats else 0.0
                    max_ms = round(max(lats), 2) if lats else 0.0
                    conn.close()
                    self._send_json({
                        "status": "online",
                        "uptime_seconds": uptime_s,
                        "lan_ip": get_lan_ip(),
                        "port": int(os.environ.get("PORT", "8080")),
                        "system": sys_info,
                        "traffic": {
                            "total_requests": total_req,
                            "requests_per_min": rpm,
                            "unique_visitors": uniq_ips,
                            "active_admin_sessions": active_sessions,
                            "status_counts": status_counts,
                            "top_pages": top_pages,
                        },
                        "performance": {
                            "avg_ms": avg_ms,
                            "min_ms": min_ms,
                            "max_ms": max_ms,
                            "recent_latencies": lats[-25:],
                            "gzip_enabled": True,
                            "db_engine": "SQLite3 (WAL / Offline-First)",
                        },
                        "recent_logs": recent_logs,
                    })
                    return

                if path == "/api/admin/summary":
                    summary = {
                        "notices": conn.execute("SELECT COUNT(*) FROM notices").fetchone()[0],
                        "pages": conn.execute("SELECT COUNT(*) FROM pages").fetchone()[0],
                        "faculty": conn.execute("SELECT COUNT(*) FROM faculty").fetchone()[0],
                        "events": conn.execute("SELECT COUNT(*) FROM events").fetchone()[0],
                        "gallery": conn.execute("SELECT COUNT(*) FROM gallery").fetchone()[0],
                        "highlights": conn.execute("SELECT COUNT(*) FROM highlights").fetchone()[0],
                        "inquiries_new": conn.execute("SELECT COUNT(*) FROM inquiries WHERE status = 'new'").fetchone()[0],
                        "inquiries_total": conn.execute("SELECT COUNT(*) FROM inquiries").fetchone()[0],
                        "lan_ip": get_lan_ip(),
                    }
                    conn.close()
                    self._send_json(summary)
                    return

                table_queries = {
                    "/api/admin/settings": None,
                    "/api/admin/notices": "SELECT * FROM notices ORDER BY is_pinned DESC, date_str DESC, id DESC",
                    "/api/admin/pages": "SELECT * FROM pages ORDER BY nav_order ASC, id DESC",
                    "/api/admin/faculty": "SELECT * FROM faculty ORDER BY display_order ASC, id ASC",
                    "/api/admin/events": "SELECT * FROM events ORDER BY event_date DESC, id DESC",
                    "/api/admin/gallery": "SELECT * FROM gallery ORDER BY id DESC",
                    "/api/admin/highlights": "SELECT * FROM highlights ORDER BY display_order ASC, id ASC",
                    "/api/admin/inquiries": "SELECT * FROM inquiries ORDER BY id DESC",
                    "/api/admin/downloads": "SELECT * FROM downloads ORDER BY id DESC",
                    "/api/admin/faqs": "SELECT * FROM faqs ORDER BY display_order ASC, id ASC",
                    "/api/admin/departments": "SELECT * FROM departments ORDER BY display_order ASC, id ASC",
                    "/api/admin/simulations": "SELECT * FROM simulations ORDER BY department_slug ASC, display_order ASC, id ASC",
                    "/api/admin/clubs": "SELECT * FROM clubs ORDER BY display_order ASC, id ASC",
                    "/api/admin/achievements": "SELECT * FROM achievements ORDER BY display_order ASC, id DESC",
                    "/api/admin/sslc-results": "SELECT * FROM sslc_results ORDER BY display_order ASC, academic_year DESC",
                    "/api/admin/student-strength": "SELECT * FROM student_strength ORDER BY display_order ASC, id ASC",
                    "/api/admin/facilities": "SELECT * FROM facilities ORDER BY display_order ASC, id ASC",
                    "/api/admin/milestones": "SELECT * FROM milestones ORDER BY display_order ASC, id ASC",
                    "/api/admin/page-overrides": "SELECT * FROM page_overrides ORDER BY page_key ASC",
                    "/api/admin/page-sections": "SELECT * FROM page_sections ORDER BY page_key ASC, placement ASC, display_order ASC, id ASC",
                }
                if path == "/api/admin/settings":
                    settings = {r["key"]: r["value"] for r in conn.execute("SELECT key, value FROM settings").fetchall()}
                    conn.close()
                    self._send_json(settings)
                    return

                if path == "/api/admin/uploads":
                    refs = {}
                    def add_ref(u, label):
                        u = str(u or "").strip()
                        if u.startswith("/uploads/"):
                            refs.setdefault(u, []).append(label)
                    for r in conn.execute("SELECT key, value FROM settings").fetchall():
                        val = str(r["value"] or "")
                        if r["key"] == "hero_bg_slides":
                            for ln in val.splitlines():
                                add_ref(ln.strip(), "Homepage Slideshow")
                        elif val.startswith("/uploads/"):
                            add_ref(val, f"Setting: {r['key']}")
                    for r in conn.execute("SELECT page_key, banner_image FROM page_overrides").fetchall():
                        add_ref(r["banner_image"], f"Page Banner ({r['page_key']})")
                    for r in conn.execute("SELECT page_key, title, image_url FROM page_sections").fetchall():
                        add_ref(r["image_url"], f"Section ({r['page_key']}: {r['title']})")
                    for r in conn.execute("SELECT title, image_url FROM facilities").fetchall():
                        add_ref(r["image_url"], f"Facility: {r['title']}")
                    for r in conn.execute("SELECT name, image_url FROM clubs").fetchall():
                        add_ref(r["image_url"], f"Club: {r['name']}")
                    for r in conn.execute("SELECT title, image_url FROM achievements").fetchall():
                        add_ref(r["image_url"], f"Achievement: {r['title']}")
                    for r in conn.execute("SELECT name, photo_url FROM faculty").fetchall():
                        add_ref(r["photo_url"], f"Faculty: {r['name']}")
                    for r in conn.execute("SELECT title, image_url FROM events").fetchall():
                        add_ref(r["image_url"], f"Event: {r['title']}")
                    for r in conn.execute("SELECT title, image_url FROM gallery").fetchall():
                        add_ref(r["image_url"], f"Gallery: {r['title']}")
                    conn.close()
                    files_out = []
                    if UPLOAD_DIR.exists():
                        for fp in sorted(UPLOAD_DIR.iterdir(), key=lambda x: x.stat().st_mtime, reverse=True):
                            if not fp.is_file():
                                continue
                            st = fp.stat()
                            url = f"/uploads/{fp.name}"
                            files_out.append({
                                "filename": fp.name,
                                "url": url,
                                "size_kb": round(st.st_size / 1024.0, 1),
                                "modified": datetime.fromtimestamp(st.st_mtime).strftime("%Y-%m-%d %H:%M"),
                                "is_image": fp.suffix.lower() in (".jpg", ".jpeg", ".png", ".webp", ".gif", ".svg"),
                                "used_in": refs.get(url, []),
                            })
                    self._send_json({"uploads": files_out})
                    return
                if path in table_queries and table_queries[path]:
                    rows = [dict(r) for r in conn.execute(table_queries[path]).fetchall()]
                    conn.close()
                    self._send_json(rows)
                    return
                conn.close()

        self._send_error_json("Endpoint not found", 404)

    # ---------- POST API ----------
    def _handle_api_post(self, path: str) -> None:
        # Public contact inquiry submission
        if path == "/api/public/inquiry":
            data = self._read_json_body()
            if data is None:
                self._send_error_json("Invalid JSON")
                return
            name = str(data.get("name", "")).strip()
            phone = str(data.get("phone", "")).strip()
            email = str(data.get("email", "")).strip()
            subject = str(data.get("subject", "")).strip()
            message = str(data.get("message", "")).strip()
            if not name or not subject or not message:
                self._send_error_json("Name, subject, and message are required.")
                return
            with DB_LOCK:
                conn = get_db()
                conn.execute(
                    "INSERT INTO inquiries (name, phone, email, subject, message, status, created_at) VALUES (?, ?, ?, ?, ?, 'new', ?)",
                    (name, phone, email, subject, message, datetime.now().isoformat()),
                )
                conn.commit()
                conn.close()
            self._send_json({"ok": True, "message": "Your message has been submitted successfully."}, 201)
            return

        # Login
        if path == "/api/auth/login":
            data = self._read_json_body()
            if data is None:
                self._send_error_json("Invalid JSON")
                return
            username = str(data.get("username", "")).strip()
            password = str(data.get("password", ""))
            if not username or not password:
                self._send_error_json("Username and password are required.")
                return
            with DB_LOCK:
                conn = get_db()
                user = conn.execute("SELECT * FROM users WHERE username = ?", (username,)).fetchone()
                if not user or not verify_password(password, user["password_salt"], user["password_hash"]):
                    conn.close()
                    self._send_error_json("Invalid username or password.", 401)
                    return
                token = secrets.token_urlsafe(32)
                expires = (datetime.now() + timedelta(hours=SESSION_TTL_HOURS)).isoformat()
                conn.execute("INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)", (token, user["id"], expires))
                conn.commit()
                conn.close()
            cookie_val = f"pmshri_session={token}; Path=/; HttpOnly; SameSite=Lax; Max-Age={SESSION_TTL_HOURS * 3600}"
            self._send_json(
                {
                    "ok": True,
                    "user": {"id": user["id"], "username": user["username"], "full_name": user["full_name"], "role": user["role"]},
                },
                status=200,
                set_cookie=cookie_val,
            )
            return

        # Logout
        if path == "/api/auth/logout":
            token = self._get_session_token()
            if token:
                with DB_LOCK:
                    conn = get_db()
                    conn.execute("DELETE FROM sessions WHERE token = ?", (token,))
                    conn.commit()
                    conn.close()
            self._send_json({"ok": True}, set_cookie="pmshri_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT")
            return

        # Admin protected POST routes
        if not path.startswith("/api/admin/"):
            self._send_error_json("Endpoint not found", 404)
            return
        user = self._require_admin()
        if not user:
            return

        # File upload (multipart/form-data)
        if path == "/api/admin/upload":
            try:
                _, files = self._parse_multipart()
            except ValueError as e:
                self._send_error_json(str(e), 400)
                return
            if "file" not in files:
                self._send_error_json("No file provided.")
                return
            filename, content = files["file"]
            ext = os.path.splitext(filename)[1].lower()
            if ext not in ALLOWED_UPLOAD_EXTENSIONS:
                self._send_error_json(f"Unsupported file type: {ext}. Allowed: {', '.join(sorted(ALLOWED_UPLOAD_EXTENSIONS))}")
                return
            stored_name = safe_filename(filename)
            dest = UPLOAD_DIR / stored_name
            dest.write_bytes(content)
            self._send_json({"ok": True, "url": f"/uploads/{stored_name}", "filename": stored_name}, 201)
            return

        # Change admin password / username
        if path == "/api/admin/change-password":
            data = self._read_json_body()
            if data is None:
                self._send_error_json("Invalid JSON")
                return
            current_pw = str(data.get("current_password", ""))
            new_pw = str(data.get("new_password", ""))
            new_username = str(data.get("new_username", "")).strip()
            new_full_name = str(data.get("full_name", "")).strip()
            if len(new_pw) < 6:
                self._send_error_json("New password must be at least 6 characters long.")
                return
            with DB_LOCK:
                conn = get_db()
                row = conn.execute("SELECT * FROM users WHERE id = ?", (user["id"],)).fetchone()
                if not row or not verify_password(current_pw, row["password_salt"], row["password_hash"]):
                    conn.close()
                    self._send_error_json("Current password is incorrect.", 403)
                    return
                salt, pw_hash = hash_password(new_pw)
                uname = new_username or row["username"]
                fname = new_full_name or row["full_name"]
                try:
                    conn.execute(
                        "UPDATE users SET username = ?, full_name = ?, password_salt = ?, password_hash = ? WHERE id = ?",
                        (uname, fname, salt, pw_hash, user["id"]),
                    )
                    conn.commit()
                except sqlite3.IntegrityError:
                    conn.close()
                    self._send_error_json("That username is already taken.")
                    return
                conn.close()
            self._send_json({"ok": True, "message": "Account credentials updated successfully."})
            return

        data = self._read_json_body()
        if data is None:
            self._send_error_json("Invalid JSON")
            return

        with DB_LOCK:
            conn = get_db()
            now = datetime.now().isoformat()

            if path == "/api/admin/import-backup":
                restored = {}
                if isinstance(data.get("settings"), dict):
                    for k, v in data["settings"].items():
                        conn.execute(
                            "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                            (str(k), str(v) if v is not None else ""),
                        )
                    restored["settings"] = len(data["settings"])
                table_specs = {
                    "notices": ["title", "content", "category", "priority", "date_str", "show_in_ticker", "is_pinned", "attachment_url", "created_at"],
                    "pages": ["slug", "title", "subtitle", "content_html", "hero_image", "category", "nav_order", "show_in_nav", "is_published", "updated_at"],
                    "faculty": ["name", "designation", "department", "qualification", "photo_url", "bio", "display_order"],
                    "events": ["title", "event_date", "location", "description", "image_url", "status", "created_at"],
                    "highlights": ["title", "description", "icon", "link_url", "display_order"],
                    "gallery": ["title", "category", "image_url", "caption", "uploaded_at"],
                    "downloads": ["title", "category", "file_url", "description", "created_at"],
                    "faqs": ["question", "answer", "display_order"],
                    "departments": ["slug", "name", "category", "tagline", "overview", "activities", "teacher_in_charge", "room_location", "color", "icon", "display_order"],
                    "simulations": ["department_slug", "title", "description", "sim_type", "sim_key", "embed_url", "custom_html", "class_level", "difficulty", "is_active", "display_order", "created_at"],
                }
                for tbl, cols in table_specs.items():
                    rows = data.get(tbl)
                    if isinstance(rows, list):
                        conn.execute(f"DELETE FROM {tbl}")
                        placeholders = ", ".join(["?"] * len(cols))
                        col_sql = ", ".join(cols)
                        count = 0
                        for row in rows:
                            if not isinstance(row, dict):
                                continue
                            vals = [row.get(c, now if c in ("created_at", "updated_at", "uploaded_at") else "") for c in cols]
                            try:
                                conn.execute(f"INSERT INTO {tbl} ({col_sql}) VALUES ({placeholders})", vals)
                                count += 1
                            except Exception:
                                pass
                        restored[tbl] = count
                conn.commit()
                conn.close()
                self._send_json({"ok": True, "restored": restored, "message": "Backup restored successfully."})
                return

            if path == "/api/admin/notices":
                title = str(data.get("title", "")).strip()
                content = str(data.get("content", "")).strip()
                if not title or not content:
                    conn.close()
                    self._send_error_json("Notice title and content are required.")
                    return
                cur = conn.execute(
                    """
                    INSERT INTO notices (title, content, category, priority, date_str, show_in_ticker, is_pinned, attachment_url, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        title,
                        content,
                        str(data.get("category", "General")).strip() or "General",
                        str(data.get("priority", "normal")).strip() or "normal",
                        str(data.get("date_str", datetime.now().strftime("%Y-%m-%d"))).strip(),
                        1 if data.get("show_in_ticker", True) else 0,
                        1 if data.get("is_pinned", False) else 0,
                        str(data.get("attachment_url", "")).strip(),
                        now,
                    ),
                )
                conn.commit()
                new_id = cur.lastrowid
                conn.close()
                self._send_json({"ok": True, "id": new_id}, 201)
                return

            if path == "/api/admin/pages":
                title = str(data.get("title", "")).strip()
                slug = slugify(str(data.get("slug", "")).strip() or title)
                content_html = str(data.get("content_html", "")).strip()
                if not title:
                    conn.close()
                    self._send_error_json("Page title is required.")
                    return
                try:
                    cur = conn.execute(
                        """
                        INSERT INTO pages (slug, title, subtitle, content_html, show_in_nav, nav_order, is_published, updated_at)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            slug,
                            title,
                            str(data.get("subtitle", "")).strip(),
                            content_html or "<p></p>",
                            1 if data.get("show_in_nav", True) else 0,
                            int(data.get("nav_order", 10)),
                            1 if data.get("is_published", True) else 0,
                            now,
                        ),
                    )
                    conn.commit()
                    new_id = cur.lastrowid
                except sqlite3.IntegrityError:
                    conn.close()
                    self._send_error_json(f"A page with URL slug '{slug}' already exists.")
                    return
                conn.close()
                self._send_json({"ok": True, "id": new_id, "slug": slug}, 201)
                return

            if path == "/api/admin/faculty":
                name = str(data.get("name", "")).strip()
                designation = str(data.get("designation", "")).strip()
                if not name or not designation:
                    conn.close()
                    self._send_error_json("Name and designation are required.")
                    return
                cur = conn.execute(
                    """
                    INSERT INTO faculty (name, designation, department, qualification, experience, photo_url, bio, display_order)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        name,
                        designation,
                        str(data.get("department", "General")).strip() or "General",
                        str(data.get("qualification", "")).strip(),
                        str(data.get("experience", "")).strip(),
                        str(data.get("photo_url", "")).strip(),
                        str(data.get("bio", "")).strip(),
                        int(data.get("display_order", 10)),
                    ),
                )
                conn.commit()
                new_id = cur.lastrowid
                conn.close()
                self._send_json({"ok": True, "id": new_id}, 201)
                return

            if path == "/api/admin/events":
                title = str(data.get("title", "")).strip()
                event_date = str(data.get("event_date", "")).strip()
                description = str(data.get("description", "")).strip()
                if not title or not event_date:
                    conn.close()
                    self._send_error_json("Event title and date are required.")
                    return
                cur = conn.execute(
                    """
                    INSERT INTO events (title, event_date, event_time, venue, category, description, image_url, is_featured, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        title,
                        event_date,
                        str(data.get("event_time", "")).strip(),
                        str(data.get("venue", "")).strip(),
                        str(data.get("category", "Academic")).strip() or "Academic",
                        description,
                        str(data.get("image_url", "")).strip(),
                        1 if data.get("is_featured", False) else 0,
                        now,
                    ),
                )
                conn.commit()
                new_id = cur.lastrowid
                conn.close()
                self._send_json({"ok": True, "id": new_id}, 201)
                return

            if path == "/api/admin/gallery":
                title = str(data.get("title", "")).strip()
                image_url = str(data.get("image_url", "")).strip()
                if not title or not image_url:
                    conn.close()
                    self._send_error_json("Title and image are required.")
                    return
                cur = conn.execute(
                    """
                    INSERT INTO gallery (title, category, caption, image_url, uploaded_at)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (
                        title,
                        str(data.get("category", "Campus")).strip() or "Campus",
                        str(data.get("caption", "")).strip(),
                        image_url,
                        now,
                    ),
                )
                conn.commit()
                new_id = cur.lastrowid
                conn.close()
                self._send_json({"ok": True, "id": new_id}, 201)
                return

            if path == "/api/admin/downloads":
                title = str(data.get("title", "")).strip()
                file_url = str(data.get("file_url", "")).strip()
                if not title or not file_url:
                    conn.close()
                    self._send_error_json("Title and file URL are required.")
                    return
                cur = conn.execute(
                    "INSERT INTO downloads (title, category, file_url, description, created_at) VALUES (?, ?, ?, ?, ?)",
                    (title, str(data.get("category", "General")).strip() or "General", file_url, str(data.get("description", "")).strip(), now),
                )
                conn.commit()
                new_id = cur.lastrowid
                conn.close()
                self._send_json({"ok": True, "id": new_id}, 201)
                return

            if path == "/api/admin/departments":
                name = str(data.get("name", "")).strip()
                slug = str(data.get("slug", "")).strip().lower().replace(" ", "-")
                if not name or not slug:
                    conn.close()
                    self._send_error_json("Department name and slug are required.")
                    return
                try:
                    cur = conn.execute(
                        """
                        INSERT INTO departments (slug, name, category, tagline, overview, activities, teacher_in_charge, room_location, color, icon, display_order)
                        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                        """,
                        (
                            slug, name,
                            str(data.get("category", "Science Department")).strip(),
                            str(data.get("tagline", "")).strip(),
                            str(data.get("overview", "")).strip(),
                            str(data.get("activities", "")).strip(),
                            str(data.get("teacher_in_charge", "[Assign Teacher]")).strip(),
                            str(data.get("room_location", "")).strip(),
                            str(data.get("color", "#102a56")).strip(),
                            str(data.get("icon", "flask")).strip(),
                            int(data.get("display_order", 10) or 10),
                        ),
                    )
                    conn.commit()
                    new_id = cur.lastrowid
                except sqlite3.IntegrityError:
                    conn.close()
                    self._send_error_json("A department with that slug already exists.")
                    return
                conn.close()
                self._send_json({"ok": True, "id": new_id}, 201)
                return

            if path == "/api/admin/simulations":
                dept_slug = str(data.get("department_slug", "")).strip()
                title = str(data.get("title", "")).strip()
                if not dept_slug or not title:
                    conn.close()
                    self._send_error_json("Department and simulation title are required.")
                    return
                cur = conn.execute(
                    """
                    INSERT INTO simulations (department_slug, title, description, sim_type, sim_key, embed_url, custom_html, class_level, difficulty, is_active, display_order, created_at)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    """,
                    (
                        dept_slug, title,
                        str(data.get("description", "")).strip(),
                        str(data.get("sim_type", "embed")).strip(),
                        str(data.get("sim_key", "")).strip(),
                        str(data.get("embed_url", "")).strip(),
                        str(data.get("custom_html", "")).strip(),
                        str(data.get("class_level", "Classes 6–10")).strip(),
                        str(data.get("difficulty", "Interactive")).strip(),
                        1 if data.get("is_active", True) else 0,
                        int(data.get("display_order", 10) or 10),
                        now,
                    ),
                )
                conn.commit()
                new_id = cur.lastrowid
                conn.close()
                self._send_json({"ok": True, "id": new_id}, 201)
                return

            if path == "/api/admin/faqs":
                question = str(data.get("question", "")).strip()
                answer = str(data.get("answer", "")).strip()
                if not question or not answer:
                    conn.close()
                    self._send_error_json("Question and answer are required.")
                    return
                cur = conn.execute(
                    "INSERT INTO faqs (question, answer, display_order) VALUES (?, ?, ?)",
                    (question, answer, int(data.get("display_order", 10))),
                )
                conn.commit()
                new_id = cur.lastrowid
                conn.close()
                self._send_json({"ok": True, "id": new_id}, 201)
                return

            if path == "/api/admin/highlights":
                title = str(data.get("title", "")).strip()
                description = str(data.get("description", "")).strip()
                if not title or not description:
                    conn.close()
                    self._send_error_json("Title and description are required.")
                    return
                cur = conn.execute(
                    "INSERT INTO highlights (title, description, icon, display_order) VALUES (?, ?, ?, ?)",
                    (title, description, str(data.get("icon", "school")).strip() or "school", int(data.get("display_order", 10))),
                )
                conn.commit()
                new_id = cur.lastrowid
                conn.close()
                self._send_json({"ok": True, "id": new_id}, 201)
                return

            if path == "/api/admin/clubs":
                name = str(data.get("name", "")).strip()
                desc = str(data.get("description", "")).strip()
                if not name or not desc:
                    conn.close(); self._send_error_json("Club name and description are required."); return
                cur = conn.execute(
                    "INSERT INTO clubs (name, tagline, category, coordinator, meeting_schedule, description, activities, image_url, display_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    (name, str(data.get("tagline", "")).strip(), str(data.get("category", "Co-Curricular")).strip(),
                     str(data.get("coordinator", "")).strip(), str(data.get("meeting_schedule", "")).strip(),
                     desc, str(data.get("activities", "")).strip(), str(data.get("image_url", "")).strip(),
                     int(data.get("display_order", 10)), now),
                )
                conn.commit(); nid = cur.lastrowid; conn.close()
                self._send_json({"ok": True, "id": nid}, 201); return

            if path == "/api/admin/achievements":
                title = str(data.get("title", "")).strip()
                desc = str(data.get("description", "")).strip()
                if not title or not desc:
                    conn.close(); self._send_error_json("Achievement title and description are required."); return
                cur = conn.execute(
                    "INSERT INTO achievements (title, category, year_str, student_or_team, description, image_url, display_order, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    (title, str(data.get("category", "Academic")).strip(), str(data.get("year_str", "2025-26")).strip(),
                     str(data.get("student_or_team", "")).strip(), desc, str(data.get("image_url", "")).strip(),
                     int(data.get("display_order", 10)), now),
                )
                conn.commit(); nid = cur.lastrowid; conn.close()
                self._send_json({"ok": True, "id": nid}, 201); return

            if path == "/api/admin/sslc-results":
                yr = str(data.get("academic_year", "")).strip()
                if not yr:
                    conn.close(); self._send_error_json("Academic year is required."); return
                appeared = int(data.get("appeared", 0) or 0)
                passed = int(data.get("passed", 0) or 0)
                pct = str(data.get("pass_percent", "")).strip() or (f"{(passed/appeared*100):.1f}%" if appeared > 0 else "0%")
                cur = conn.execute(
                    "INSERT INTO sslc_results (academic_year, appeared, passed, pass_percent, distinctions, first_class, topper_info, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    (yr, appeared, passed, pct, int(data.get("distinctions", 0) or 0), int(data.get("first_class", 0) or 0),
                     str(data.get("topper_info", "")).strip(), int(data.get("display_order", 10))),
                )
                conn.commit(); nid = cur.lastrowid; conn.close()
                self._send_json({"ok": True, "id": nid}, 201); return

            if path == "/api/admin/student-strength":
                cname = str(data.get("class_name", "")).strip()
                if not cname:
                    conn.close(); self._send_error_json("Class name is required."); return
                cur = conn.execute(
                    "INSERT INTO student_strength (class_name, sections, boys, girls, display_order) VALUES (?, ?, ?, ?, ?)",
                    (cname, int(data.get("sections", 1) or 1), int(data.get("boys", 0) or 0), int(data.get("girls", 0) or 0), int(data.get("display_order", 10))),
                )
                conn.commit(); nid = cur.lastrowid; conn.close()
                self._send_json({"ok": True, "id": nid}, 201); return

            if path == "/api/admin/facilities":
                title = str(data.get("title", "")).strip()
                desc = str(data.get("description", "")).strip()
                if not title or not desc:
                    conn.close(); self._send_error_json("Facility title and description are required."); return
                cur = conn.execute(
                    "INSERT INTO facilities (title, category, schedule_badge, icon_key, description, highlights, image_url, display_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    (title, str(data.get("category", "Welfare")).strip(), str(data.get("schedule_badge", "")).strip(),
                     str(data.get("icon_key", "book")).strip() or "book", desc, str(data.get("highlights", "")).strip(),
                     str(data.get("image_url", "")).strip(), int(data.get("display_order", 10))),
                )
                conn.commit(); nid = cur.lastrowid; conn.close()
                self._send_json({"ok": True, "id": nid}, 201); return

            if path == "/api/admin/milestones":
                yr = str(data.get("year_str", "")).strip()
                title = str(data.get("title", "")).strip()
                desc = str(data.get("description", "")).strip()
                if not yr or not title or not desc:
                    conn.close(); self._send_error_json("Year, title, and description are required."); return
                cur = conn.execute(
                    "INSERT INTO milestones (year_str, title, category, description, display_order) VALUES (?, ?, ?, ?, ?)",
                    (yr, title, str(data.get("category", "Milestone")).strip(), desc, int(data.get("display_order", 10))),
                )
                conn.commit(); nid = cur.lastrowid; conn.close()
                self._send_json({"ok": True, "id": nid}, 201); return

            if path == "/api/admin/page-sections":
                pkey = str(data.get("page_key", "")).strip().lower()
                title = str(data.get("title", "")).strip()
                if not pkey or not title:
                    conn.close(); self._send_error_json("Page and section title are required."); return
                cur = conn.execute(
                    "INSERT INTO page_sections (page_key, placement, block_type, kicker, title, body, image_url, cta_label, cta_url, display_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
                    (pkey, str(data.get("placement", "bottom")).strip().lower(), str(data.get("block_type", "card")).strip().lower(),
                     str(data.get("kicker", "")).strip(), title, str(data.get("body", "")).strip(), str(data.get("image_url", "")).strip(),
                     str(data.get("cta_label", "")).strip(), str(data.get("cta_url", "")).strip(),
                     int(data.get("display_order", 10) or 10), 1 if str(data.get("is_active", "1")) not in ("0", "false", "False") else 0),
                )
                conn.commit(); nid = cur.lastrowid; conn.close()
                self._send_json({"ok": True, "id": nid}, 201); return

            conn.close()
        self._send_error_json("Endpoint not found", 404)

    # ---------- PUT API ----------
    def _handle_api_put(self, path: str) -> None:
        if not path.startswith("/api/admin/"):
            self._send_error_json("Endpoint not found", 404)
            return
        if not self._require_admin():
            return

        data = self._read_json_body()
        if data is None:
            self._send_error_json("Invalid JSON")
            return

        with DB_LOCK:
            conn = get_db()
            now = datetime.now().isoformat()

            if path == "/api/admin/settings":
                for k, v in data.items():
                    conn.execute(
                        "INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value",
                        (str(k), str(v)),
                    )
                conn.commit()
                conn.close()
                self._send_json({"ok": True})
                return

            if path.startswith("/api/admin/page-overrides/"):
                pkey = path[len("/api/admin/page-overrides/"):].strip().lower()
                if not pkey:
                    conn.close(); self._send_error_json("Invalid page key"); return
                existing = conn.execute("SELECT * FROM page_overrides WHERE page_key = ?", (pkey,)).fetchone()
                ex = dict(existing) if existing else {}
                bk = str(data["banner_kicker"]).strip() if "banner_kicker" in data else ex.get("banner_kicker", "")
                bt = str(data["banner_title"]).strip() if "banner_title" in data else ex.get("banner_title", "")
                bs = str(data["banner_subtitle"]).strip() if "banner_subtitle" in data else ex.get("banner_subtitle", "")
                bi = str(data["banner_image"]).strip() if "banner_image" in data else ex.get("banner_image", "")
                if "content_blocks" in data and isinstance(data["content_blocks"], dict):
                    cbj = json.dumps(data["content_blocks"], ensure_ascii=False)
                elif "content_blocks_json" in data:
                    cbj = str(data["content_blocks_json"] or "{}")
                else:
                    cbj = ex.get("content_blocks_json", "{}") or "{}"
                conn.execute(
                    """INSERT INTO page_overrides (page_key, banner_kicker, banner_title, banner_subtitle, banner_image, content_blocks_json, updated_at)
                       VALUES (?, ?, ?, ?, ?, ?, ?)
                       ON CONFLICT(page_key) DO UPDATE SET
                         banner_kicker=excluded.banner_kicker,
                         banner_title=excluded.banner_title,
                         banner_subtitle=excluded.banner_subtitle,
                         banner_image=excluded.banner_image,
                         content_blocks_json=excluded.content_blocks_json,
                         updated_at=excluded.updated_at""",
                    (pkey, bk, bt, bs, bi, cbj, now),
                )
                conn.commit(); conn.close(); self._send_json({"ok": True}); return

            parts = [p for p in path.split("/") if p]
            if len(parts) == 4 and parts[0] == "api" and parts[1] == "admin":
                resource, item_id_str = parts[2], parts[3]
                if not item_id_str.isdigit():
                    conn.close()
                    self._send_error_json("Invalid ID")
                    return
                item_id = int(item_id_str)

                if resource == "notices":
                    conn.execute(
                        """
                        UPDATE notices
                        SET title=?, content=?, category=?, priority=?, date_str=?, show_in_ticker=?, is_pinned=?, attachment_url=?
                        WHERE id=?
                        """,
                        (
                            str(data.get("title", "")).strip(),
                            str(data.get("content", "")).strip(),
                            str(data.get("category", "General")).strip(),
                            str(data.get("priority", "normal")).strip(),
                            str(data.get("date_str", "")).strip(),
                            1 if data.get("show_in_ticker", True) else 0,
                            1 if data.get("is_pinned", False) else 0,
                            str(data.get("attachment_url", "")).strip(),
                            item_id,
                        ),
                    )
                    conn.commit()
                    conn.close()
                    self._send_json({"ok": True})
                    return

                if resource == "pages":
                    title = str(data.get("title", "")).strip()
                    slug = slugify(str(data.get("slug", "")).strip() or title)
                    try:
                        conn.execute(
                            """
                            UPDATE pages
                            SET slug=?, title=?, subtitle=?, content_html=?, show_in_nav=?, nav_order=?, is_published=?, updated_at=?
                            WHERE id=?
                            """,
                            (
                                slug,
                                title,
                                str(data.get("subtitle", "")).strip(),
                                str(data.get("content_html", "")).strip(),
                                1 if data.get("show_in_nav", True) else 0,
                                int(data.get("nav_order", 10)),
                                1 if data.get("is_published", True) else 0,
                                now,
                                item_id,
                            ),
                        )
                        conn.commit()
                    except sqlite3.IntegrityError:
                        conn.close()
                        self._send_error_json(f"Slug '{slug}' is already used by another page.")
                        return
                    conn.close()
                    self._send_json({"ok": True, "slug": slug})
                    return

                if resource == "faculty":
                    conn.execute(
                        """
                        UPDATE faculty
                        SET name=?, designation=?, department=?, qualification=?, experience=?, photo_url=?, bio=?, display_order=?
                        WHERE id=?
                        """,
                        (
                            str(data.get("name", "")).strip(),
                            str(data.get("designation", "")).strip(),
                            str(data.get("department", "General")).strip(),
                            str(data.get("qualification", "")).strip(),
                            str(data.get("experience", "")).strip(),
                            str(data.get("photo_url", "")).strip(),
                            str(data.get("bio", "")).strip(),
                            int(data.get("display_order", 10)),
                            item_id,
                        ),
                    )
                    conn.commit()
                    conn.close()
                    self._send_json({"ok": True})
                    return

                if resource == "events":
                    conn.execute(
                        """
                        UPDATE events
                        SET title=?, event_date=?, event_time=?, venue=?, category=?, description=?, image_url=?, is_featured=?
                        WHERE id=?
                        """,
                        (
                            str(data.get("title", "")).strip(),
                            str(data.get("event_date", "")).strip(),
                            str(data.get("event_time", "")).strip(),
                            str(data.get("venue", "")).strip(),
                            str(data.get("category", "Academic")).strip(),
                            str(data.get("description", "")).strip(),
                            str(data.get("image_url", "")).strip(),
                            1 if data.get("is_featured", False) else 0,
                            item_id,
                        ),
                    )
                    conn.commit()
                    conn.close()
                    self._send_json({"ok": True})
                    return

                if resource == "downloads":
                    conn.execute(
                        "UPDATE downloads SET title=?, category=?, file_url=?, description=? WHERE id=?",
                        (str(data.get("title", "")).strip(), str(data.get("category", "General")).strip(), str(data.get("file_url", "")).strip(), str(data.get("description", "")).strip(), item_id),
                    )
                    conn.commit()
                    conn.close()
                    self._send_json({"ok": True})
                    return

                if resource == "departments":
                    conn.execute(
                        """
                        UPDATE departments
                        SET name=?, category=?, tagline=?, overview=?, activities=?, teacher_in_charge=?, room_location=?, color=?, icon=?, display_order=?
                        WHERE id=?
                        """,
                        (
                            str(data.get("name", "")).strip(),
                            str(data.get("category", "Science Department")).strip(),
                            str(data.get("tagline", "")).strip(),
                            str(data.get("overview", "")).strip(),
                            str(data.get("activities", "")).strip(),
                            str(data.get("teacher_in_charge", "[Assign Teacher]")).strip(),
                            str(data.get("room_location", "")).strip(),
                            str(data.get("color", "#102a56")).strip(),
                            str(data.get("icon", "flask")).strip(),
                            int(data.get("display_order", 10) or 10),
                            item_id,
                        ),
                    )
                    conn.commit()
                    conn.close()
                    self._send_json({"ok": True})
                    return

                if resource == "simulations":
                    conn.execute(
                        """
                        UPDATE simulations
                        SET department_slug=?, title=?, description=?, sim_type=?, sim_key=?, embed_url=?, custom_html=?, class_level=?, difficulty=?, is_active=?, display_order=?
                        WHERE id=?
                        """,
                        (
                            str(data.get("department_slug", "")).strip(),
                            str(data.get("title", "")).strip(),
                            str(data.get("description", "")).strip(),
                            str(data.get("sim_type", "embed")).strip(),
                            str(data.get("sim_key", "")).strip(),
                            str(data.get("embed_url", "")).strip(),
                            str(data.get("custom_html", "")).strip(),
                            str(data.get("class_level", "Classes 6–10")).strip(),
                            str(data.get("difficulty", "Interactive")).strip(),
                            1 if data.get("is_active", True) else 0,
                            int(data.get("display_order", 10) or 10),
                            item_id,
                        ),
                    )
                    conn.commit()
                    conn.close()
                    self._send_json({"ok": True})
                    return

                if resource == "faqs":
                    conn.execute(
                        "UPDATE faqs SET question=?, answer=?, display_order=? WHERE id=?",
                        (str(data.get("question", "")).strip(), str(data.get("answer", "")).strip(), int(data.get("display_order", 10)), item_id),
                    )
                    conn.commit()
                    conn.close()
                    self._send_json({"ok": True})
                    return

                if resource == "highlights":
                    conn.execute(
                        "UPDATE highlights SET title=?, description=?, icon=?, display_order=? WHERE id=?",
                        (
                            str(data.get("title", "")).strip(),
                            str(data.get("description", "")).strip(),
                            str(data.get("icon", "school")).strip(),
                            int(data.get("display_order", 10)),
                            item_id,
                        ),
                    )
                    conn.commit()
                    conn.close()
                    self._send_json({"ok": True})
                    return

                if resource == "inquiries":
                    status_val = str(data.get("status", "read")).strip()
                    if status_val not in ("new", "read", "resolved"):
                        status_val = "read"
                    conn.execute("UPDATE inquiries SET status=? WHERE id=?", (status_val, item_id))
                    conn.commit()
                    conn.close()
                    self._send_json({"ok": True})
                    return

                if resource == "clubs":
                    conn.execute(
                        "UPDATE clubs SET name=?, tagline=?, category=?, coordinator=?, meeting_schedule=?, description=?, activities=?, image_url=?, display_order=? WHERE id=?",
                        (str(data.get("name", "")).strip(), str(data.get("tagline", "")).strip(), str(data.get("category", "Co-Curricular")).strip(),
                         str(data.get("coordinator", "")).strip(), str(data.get("meeting_schedule", "")).strip(), str(data.get("description", "")).strip(),
                         str(data.get("activities", "")).strip(), str(data.get("image_url", "")).strip(), int(data.get("display_order", 10)), item_id),
                    )
                    conn.commit(); conn.close(); self._send_json({"ok": True}); return

                if resource == "achievements":
                    conn.execute(
                        "UPDATE achievements SET title=?, category=?, year_str=?, student_or_team=?, description=?, image_url=?, display_order=? WHERE id=?",
                        (str(data.get("title", "")).strip(), str(data.get("category", "Academic")).strip(), str(data.get("year_str", "2025-26")).strip(),
                         str(data.get("student_or_team", "")).strip(), str(data.get("description", "")).strip(), str(data.get("image_url", "")).strip(),
                         int(data.get("display_order", 10)), item_id),
                    )
                    conn.commit(); conn.close(); self._send_json({"ok": True}); return

                if resource == "sslc-results":
                    appeared = int(data.get("appeared", 0) or 0)
                    passed = int(data.get("passed", 0) or 0)
                    pct = str(data.get("pass_percent", "")).strip() or (f"{(passed/appeared*100):.1f}%" if appeared > 0 else "0%")
                    conn.execute(
                        "UPDATE sslc_results SET academic_year=?, appeared=?, passed=?, pass_percent=?, distinctions=?, first_class=?, topper_info=?, display_order=? WHERE id=?",
                        (str(data.get("academic_year", "")).strip(), appeared, passed, pct, int(data.get("distinctions", 0) or 0),
                         int(data.get("first_class", 0) or 0), str(data.get("topper_info", "")).strip(), int(data.get("display_order", 10)), item_id),
                    )
                    conn.commit(); conn.close(); self._send_json({"ok": True}); return

                if resource == "student-strength":
                    conn.execute(
                        "UPDATE student_strength SET class_name=?, sections=?, boys=?, girls=?, display_order=? WHERE id=?",
                        (str(data.get("class_name", "")).strip(), int(data.get("sections", 1) or 1), int(data.get("boys", 0) or 0),
                         int(data.get("girls", 0) or 0), int(data.get("display_order", 10)), item_id),
                    )
                    conn.commit(); conn.close(); self._send_json({"ok": True}); return

                if resource == "facilities":
                    conn.execute(
                        "UPDATE facilities SET title=?, category=?, schedule_badge=?, icon_key=?, description=?, highlights=?, image_url=?, display_order=? WHERE id=?",
                        (str(data.get("title", "")).strip(), str(data.get("category", "Welfare")).strip(), str(data.get("schedule_badge", "")).strip(),
                         str(data.get("icon_key", "book")).strip() or "book", str(data.get("description", "")).strip(), str(data.get("highlights", "")).strip(),
                         str(data.get("image_url", "")).strip(), int(data.get("display_order", 10)), item_id),
                    )
                    conn.commit(); conn.close(); self._send_json({"ok": True}); return

                if resource == "milestones":
                    conn.execute(
                        "UPDATE milestones SET year_str=?, title=?, category=?, description=?, display_order=? WHERE id=?",
                        (str(data.get("year_str", "")).strip(), str(data.get("title", "")).strip(), str(data.get("category", "Milestone")).strip(),
                         str(data.get("description", "")).strip(), int(data.get("display_order", 10)), item_id),
                    )
                    conn.commit(); conn.close(); self._send_json({"ok": True}); return

                if resource == "page-sections":
                    conn.execute(
                        "UPDATE page_sections SET page_key=?, placement=?, block_type=?, kicker=?, title=?, body=?, image_url=?, cta_label=?, cta_url=?, display_order=?, is_active=? WHERE id=?",
                        (str(data.get("page_key", "")).strip().lower(), str(data.get("placement", "bottom")).strip().lower(),
                         str(data.get("block_type", "card")).strip().lower(), str(data.get("kicker", "")).strip(),
                         str(data.get("title", "")).strip(), str(data.get("body", "")).strip(), str(data.get("image_url", "")).strip(),
                         str(data.get("cta_label", "")).strip(), str(data.get("cta_url", "")).strip(),
                         int(data.get("display_order", 10) or 10), 1 if str(data.get("is_active", "1")) not in ("0", "false", "False") else 0, item_id),
                    )
                    conn.commit(); conn.close(); self._send_json({"ok": True}); return

            conn.close()
        self._send_error_json("Endpoint not found", 404)

    # ---------- DELETE API ----------
    def _handle_api_delete(self, path: str) -> None:
        if not path.startswith("/api/admin/"):
            self._send_error_json("Endpoint not found", 404)
            return
        if not self._require_admin():
            return

        if path.startswith("/api/admin/uploads/"):
            raw_name = unquote(path[len("/api/admin/uploads/"):]).strip()
            safe_name = os.path.basename(raw_name)
            if not safe_name or safe_name != raw_name or safe_name in (".", ".."):
                self._send_error_json("Invalid filename", 400)
                return
            target = (UPLOAD_DIR / safe_name).resolve()
            if UPLOAD_DIR.resolve() not in target.parents:
                self._send_error_json("Invalid path", 400)
                return
            url = f"/uploads/{safe_name}"
            cleared = 0
            with DB_LOCK:
                conn = get_db()
                for r in conn.execute("SELECT key, value FROM settings").fetchall():
                    k, v = r["key"], str(r["value"] or "")
                    if k == "hero_bg_slides" and url in v:
                        lines = [ln for ln in v.splitlines() if ln.strip() != url]
                        conn.execute("UPDATE settings SET value = ? WHERE key = ?", ("\n".join(lines), k))
                        cleared += 1
                    elif v.strip() == url:
                        new_v = "/images/school-emblem.svg" if k == "logo_url" else ""
                        conn.execute("UPDATE settings SET value = ? WHERE key = ?", (new_v, k))
                        cleared += 1
                for tbl, col in [
                    ("page_overrides", "banner_image"),
                    ("page_sections", "image_url"),
                    ("facilities", "image_url"),
                    ("clubs", "image_url"),
                    ("achievements", "image_url"),
                    ("events", "image_url"),
                    ("faculty", "photo_url"),
                ]:
                    cur = conn.execute(f"UPDATE {tbl} SET {col} = '' WHERE {col} = ?", (url,))
                    cleared += cur.rowcount
                cur = conn.execute("DELETE FROM gallery WHERE image_url = ?", (url,))
                cleared += cur.rowcount
                conn.commit()
                conn.close()
            if target.exists() and target.is_file():
                try:
                    target.unlink()
                except Exception:
                    pass
            self._send_json({"ok": True, "deleted": safe_name, "cleared_refs": cleared})
            return

        parts = [p for p in path.split("/") if p]
        allowed_tables = {
            "notices": "notices", "pages": "pages", "faculty": "faculty", "events": "events",
            "gallery": "gallery", "highlights": "highlights", "inquiries": "inquiries",
            "downloads": "downloads", "faqs": "faqs", "departments": "departments", "simulations": "simulations",
            "clubs": "clubs", "achievements": "achievements", "sslc-results": "sslc_results",
            "student-strength": "student_strength", "facilities": "facilities", "milestones": "milestones", "page-sections": "page_sections",
        }
        if len(parts) == 4 and parts[2] in allowed_tables and parts[3].isdigit():
            table = allowed_tables[parts[2]]
            item_id = int(parts[3])
            with DB_LOCK:
                conn = get_db()
                conn.execute(f"DELETE FROM {table} WHERE id = ?", (item_id,))
                conn.commit()
                conn.close()
            self._send_json({"ok": True})
            return

        self._send_error_json("Endpoint not found", 404)


def main() -> None:
    init_db()
    port = int(os.environ.get("PORT", "8080"))
    host = os.environ.get("HOST", "0.0.0.0")
    lan_ip = get_lan_ip()
    server = ThreadingHTTPServer((host, port), SchoolRequestHandler)
    print("=" * 64)
    print("  PM SHRI Government Adarsha Vidyalaya — Local School Server")
    print("=" * 64)
    print(f"  Local PC Access  : http://localhost:{port}")
    print(f"  Same Router/Wi-Fi: http://{lan_ip}:{port}")
    print(f"  Admin Login Panel: http://{lan_ip}:{port}/admin.html")
    print(f"  Default Login    : username=admin | password=Admin@PMSHRI2026")
    print("  (Change the password right after logging in!)")
    print("=" * 64)
    print("  Press Ctrl+C to stop the server.")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
        server.server_close()


if __name__ == "__main__":
    main()
