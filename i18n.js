(() => {
  "use strict";

  // Comprehensive, glitch-free offline Kannada dictionary (WeakMap-backed DOM translator)
  // Covers navbar, homepage, SVYM, contact strip, footer, Labs (16 3D sims), Clubs, and subpages.
  const EN_TO_KN = {
    // V22 3D Pie Chart & SSLC vs Year Graph
    "Performance Trend": "ಸಾಧನೆಯ ಪ್ರವೃತ್ತಿ",
    "SSLC Result % vs. Year": "ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಫಲಿತಾಂಶ % ಮತ್ತು ವರ್ಷ",
    "Year-Wise Graph": "ವರ್ಷವಾರು ನಕ್ಷೆ",
    "3D Enrollment Analytics": "3D ದಾಖಲಾತಿ ವಿಶ್ಲೇಷಣೆ",
    "Student Enrollment 3D Pie Chart": "ವಿದ್ಯಾರ್ಥಿ ದಾಖಲಾತಿ 3D ಪೈ ಚಾರ್ಟ್",
    "Boys vs. Girls": "ಬಾಲಕರು ಮತ್ತು ಬಾಲಕಿಯರು",
    "Class-Wise": "ತರಗತಿವಾರು",
    "Print / Save PDF": "ಮುದ್ರಿಸಿ / ಪಿಡಿಎಫ್ ಉಳಿಸಿ",
    "Print Brochure": "ಬ್ರೋಷರ್ ಮುದ್ರಿಸಿ",

    // V18 Established 2011 & Yearly Roadmap
    "PM SHRI Model School • Est. 2011 • Karnataka": "ಪಿಎಂ ಶ್ರೀ ಮಾದರಿ ಶಾಲೆ • ಸ್ಥಾಪನೆ 2011 • ಕರ್ನಾಟಕ",
    "ESTABLISHED": "ಸ್ಥಾಪನೆ",
    "Our Journey Since 2011": "2011 ರಿಂದ ನಮ್ಮ ಪಯಣ",
    "Yearly Achievements & Growth Roadmap (2011–2026)": "ವಾರ್ಷಿಕ ಸಾಧನೆಗಳು ಮತ್ತು ಬೆಳವಣಿಗೆಯ ಮಾರ್ಗಸೂಚಿ (2011–2026)",
    "Milestones marking our steady progress from foundation in 2011 to a flagship PM SHRI Model School.": "2011 ರಲ್ಲಿ ಸ್ಥಾಪನೆಯಾದಾಗಿನಿಂದ ಪ್ರಮುಖ ಪಿಎಂ ಶ್ರೀ ಮಾದರಿ ಶಾಲೆಯವರೆಗಿನ ನಮ್ಮ ನಿರಂತರ ಪ್ರಗತಿಯ ಮೈಲಿಗಲ್ಲುಗಳು.",
    "Foundation of Government Adarsha Vidyalaya": "ಸರ್ಕಾರಿ ಆದರ್ಶ ವಿದ್ಯಾಲಯದ ಸ್ಥಾಪನೆ",
    "Selected as PM SHRI Model School": "ಪಿಎಂ ಶ್ರೀ ಮಾದರಿ ಶಾಲೆಯಾಗಿ ಆಯ್ಕೆ",
    "Atal Tinkering Lab (ATL) & SVYM Digital Classroom": "ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್ (ಎಟಿಎಲ್) ಮತ್ತು ಎಸ್‌ವಿವೈಎಂ ಡಿಜಿಟಲ್ ತರಗತಿ",

    // V17 Compact Nav + Hostels (Girls & Boys) + NIE Style
    "Results": "ಫಲಿತಾಂಶ",
    "Hostels (Boys & Girls)": "ವಸತಿ ನಿಲಯಗಳು (ಬಾಲಕರು ಮತ್ತು ಬಾಲಕಿಯರು)",
    "Accommodation & Student Care": "ವಸತಿ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿ ಆರೈಕೆ",
    "Residential Hostels for Girls & Boys": "ಬಾಲಕಿಯರ ಮತ್ತು ಬಾಲಕರ ವಸತಿ ನಿಲಯಗಳು",
    "Explore Hostels & Facilities →": "ವಸತಿ ನಿಲಯ ಮತ್ತು ಸೌಲಭ್ಯಗಳನ್ನು ನೋಡಿ →",
    "Boys Hostel Facility": "ಬಾಲಕರ ವಸತಿ ನಿಲಯ ಸೌಲಭ್ಯ",
    "Girls Hostel Facility": "ಬಾಲಕಿಯರ ವಸತಿ ನಿಲಯ ಸೌಲಭ್ಯ",
    "Safe Residential Care": "ಸುರಕ್ಷಿತ ವಸತಿ ಆರೈಕೆ",
    "24x7 Female Warden & Security": "24x7 ಮಹಿಳಾ ವಾರ್ಡನ್ ಮತ್ತು ಭದ್ರತೆ",
    "24x7 Warden Supervision": "24x7 ವಾರ್ಡನ್ ಮೇಲ್ವಿಚಾರಣೆ",
    "Dedicated Study Hall": "ಪ್ರತ್ಯೇಕ ಅಧ್ಯಯನ ಕೊಠಡಿ",
    "Nutritious Meals & RO Water": "ಪೌಷ್ಟಿಕ ಊಟ ಮತ್ತು ಶುದ್ಧ ಕುಡಿಯುವ ನೀರು",
    "Safe Campus Environment": "ಸುರಕ್ಷಿತ ಕ್ಯಾಂಪಸ್ ಪರಿಸರ",
    "Full-Time Female Warden": "ಪೂರ್ಣಕಾಲಿಕ ಮಹಿಳಾ ವಾರ್ಡನ್",
    "24x7 Security & Safe Compound": "24x7 ಭದ್ರತೆ ಮತ್ತು ಸುರಕ್ಷಿತ ಆವರಣ",
    "Hygienic Dining & RO Water": "ಸ್ವಚ್ಛ ಭೋಜನಾಲಯ ಮತ್ತು ಶುದ್ಧ ನೀರು",
    "Quiet Study & Recreation Room": "ಶಾಂತ ಅಧ್ಯಯನ ಮತ್ತು ಮನರಂಜನಾ ಕೊಠಡಿ",

    // V16 Results, Strength, Facilities, Clubs & Achievements
    "Results & Strength": "ಫಲಿತಾಂಶ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿ ಸಂಖ್ಯೆ",
    "SSLC Results & Strength": "ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಫಲಿತಾಂಶ ಮತ್ತು ಸಂಖ್ಯೆ",
    "SSLC Results & Total Student Strength": "ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಫಲಿತಾಂಶ ಮತ್ತು ಒಟ್ಟು ವಿದ್ಯಾರ್ಥಿ ಸಂಖ್ಯೆ",
    "Facilities": "ಸೌಲಭ್ಯಗಳು",
    "Student Facilities": "ವಿದ್ಯಾರ್ಥಿ ಸೌಲಭ್ಯಗಳು",
    "Student Facilities & Welfare": "ವಿದ್ಯಾರ್ಥಿ ಸೌಲಭ್ಯಗಳು ಮತ್ತು ಕಲ್ಯಾಣ ಯೋಜನೆಗಳು",
    "Student Facilities & Free Schemes": "ವಿದ್ಯಾರ್ಥಿ ಸೌಲಭ್ಯಗಳು ಮತ್ತು ಉಚಿತ ಯೋಜನೆಗಳು",
    "Government Welfare & Nutrition": "ಸರ್ಕಾರಿ ಕಲ್ಯಾಣ ಮತ್ತು ಪೌಷ್ಟಿಕ ಆಹಾರ",
    "All Facilities": "ಎಲ್ಲಾ ಸೌಲಭ್ಯಗಳು",
    "All Facilities →": "ಎಲ್ಲಾ ಸೌಲಭ್ಯಗಳು →",
    "Free Welfare Kits": "ಉಚಿತ ಕಲ್ಯಾಣ ಕಿಟ್‌ಗಳು",
    "Milk, Egg, Banana & Meals": "ಹಾಲು, ಮೊಟ್ಟೆ, ಬಾಳೆಹಣ್ಣು ಮತ್ತು ಬಿಸಿಯೂಟ",
    "Campus Amenities": "ಕ್ಯಾಂಪಸ್ ಸೌಲಭ್ಯಗಳು",
    "Academic Labs": "ಶೈಕ್ಷಣಿಕ ಪ್ರಯೋಗಾಲಯಗಳು",
    "Free Textbooks & Notebooks": "ಉಚಿತ ಪಠ್ಯಪುಸ್ತಕಗಳು ಮತ್ತು ನೋಟ್‌ಬುಕ್‌ಗಳು",
    "Free Shoes & Socks": "ಉಚಿತ ಶೂ ಮತ್ತು ಸಾಕ್ಸ್",
    "Free School Uniforms": "ಉಚಿತ ಶಾಲಾ ಸಮವಸ್ತ್ರ",
    "Ksheera Bhagya — Hot Milk": "ಕ್ಷೀರ ಭಾಗ್ಯ — ಬಿಸಿ ಹಾಲು",
    "Egg & Banana Nutrition Supplement": "ಮೊಟ್ಟೆ ಮತ್ತು ಬಾಳೆಹಣ್ಣು ಪೌಷ್ಟಿಕ ಆಹಾರ",
    "PM POSHAN — Mid-Day Meals": "ಪಿಎಂ ಪೋಷಣ್ — ಮಧ್ಯಾಹ್ನದ ಬಿಸಿಯೂಟ",
    "RO Safe Drinking Water & Clean Campus": "ಶುದ್ಧ ಆರ್‌ಒ ಕುಡಿಯುವ ನೀರು ಮತ್ತು ಸ್ವಚ್ಛ ಕ್ಯಾಂಪಸ್",
    "Smart Classrooms, ATL & Library": "ಸ್ಮಾರ್ಟ್ ತರಗತಿಗಳು, ಎಟಿಎಲ್ ಮತ್ತು ಗ್ರಂಥಾಲಯ",
    "Total Student Strength": "ಒಟ್ಟು ವಿದ್ಯಾರ್ಥಿ ಸಂಖ್ಯೆ",
    "Total Students": "ಒಟ್ಟು ವಿದ್ಯಾರ್ಥಿಗಳು",
    "Latest SSLC Pass %": "ಇತ್ತೀಚಿನ ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಉತ್ತೀರ್ಣ %",
    "Latest SSLC Pass Rate": "ಇತ್ತೀಚಿನ ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಉತ್ತೀರ್ಣ ದರ",
    "Free Welfare Facilities": "ಉಚಿತ ಕಲ್ಯಾಣ ಸೌಲಭ್ಯಗಳು",
    "Previous SSLC (Class 10) Results": "ಹಿಂದಿನ ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ (10ನೇ ತರಗತಿ) ಫಲಿತಾಂಶಗಳು",
    "Class-Wise Student Strength (Classes 6–10)": "ತರಗತಿವಾರು ವಿದ್ಯಾರ್ಥಿ ಸಂಖ್ಯೆ (6–10ನೇ ತರಗತಿ)",
    "Academic Year": "ಶೈಕ್ಷಣಿಕ ವರ್ಷ",
    "Appeared": "ಹಾಜರಾದವರು",
    "Passed": "ಉತ್ತೀರ್ಣರಾದವರು",
    "Pass Percentage": "ಉತ್ತೀರ್ಣ ಶೇಕಡಾವಾರು",
    "Distinctions": "ಅತ್ಯುನ್ನತ ಶ್ರೇಣಿ",
    "First Class": "ಪ್ರಥಮ ಶ್ರೇಣಿ",
    "Highlights / Toppers": "ವಿಶೇಷಾಂಶಗಳು / ಅಗ್ರಸ್ಥಾನಿಗಳು",
    "Class": "ತರಗತಿ",
    "Sections": "ವಿಭಾಗಗಳು",
    "Boys": "ಬಾಲಕರು",
    "Girls": "ಬಾಲಕಿಯರು",
    "Total Boys": "ಒಟ್ಟು ಬಾಲಕರು",
    "Total Girls": "ಒಟ್ಟು ಬಾಲಕಿಯರು",
    "Boys / Girls Ratio": "ಬಾಲಕರು / ಬಾಲಕಿಯರ ಅನುಪಾತ",
    "Grand Total (Classes 6–10)": "ಒಟ್ಟು ಮೊತ್ತ (6–10ನೇ ತರಗತಿ)",
    "School & Student Achievements": "ಶಾಲೆ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿಗಳ ಸಾಧನೆಗಳು",
    "Pride of Our Campus": "ನಮ್ಮ ಶಾಲೆಯ ಹೆಮ್ಮೆ",
    "Our School Clubs & Activities": "ನಮ್ಮ ಶಾಲಾ ಸಂಘಗಳು ಮತ್ತು ಚಟುವಟಿಕೆಗಳು",
    "Active Student Clubs": "ಸಕ್ರಿಯ ವಿದ್ಯಾರ್ಥಿ ಸಂಘಗಳು",
    "Explore Clubs →": "ಸಂಘಗಳನ್ನು ನೋಡಿ →",
    "Full Report →": "ಪೂರ್ಣ ವರದಿ →",
    "View Strength →": "ಸಂಖ್ಯೆ ನೋಡಿ →",
    "SSLC Results →": "ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಫಲಿತಾಂಶ →",
    "View Facilities →": "ಸೌಲಭ್ಯಗಳನ್ನು ನೋಡಿ →",
    "Recent SSLC Board Results": "ಇತ್ತೀಚಿನ ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಬೋರ್ಡ್ ಫಲಿತಾಂಶಗಳು",
    "Academic Performance & Enrollment": "ಶೈಕ್ಷಣಿಕ ಸಾಧನೆ ಮತ್ತು ದಾಖಲಾತಿ",
    "Board Examination Track Record": "ಬೋರ್ಡ್ ಪರೀಕ್ಷಾ ದಾಖಲೆ",
    "Current Enrollment": "ಪ್ರಸ್ತುತ ದಾಖಲಾತಿ",

    // Brand & Navbar
    "PM SHRI Government Adarsha Vidyalaya": "ಪಿಎಂ ಶ್ರೀ ಸರ್ಕಾರಿ ಆದರ್ಶ ವಿದ್ಯಾಲಯ",
    "Government Adarsha Vidyalaya": "ಸರ್ಕಾರಿ ಆದರ್ಶ ವಿದ್ಯಾಲಯ",
    "Mallayyanapura, Chamarajanagar": "ಮಲ್ಲಯ್ಯನಪುರ, ಚಾಮರಾಜನಗರ",
    "Mallayyanapura, Chamarajanagar Taluk, Karnataka": "ಮಲ್ಲಯ್ಯನಪುರ, ಚಾಮರಾಜನಗರ ತಾಲ್ಲೂಕು, ಕರ್ನಾಟಕ",
    "Home": "ಮುಖಪುಟ",
    "About": "ನಮ್ಮ ಬಗ್ಗೆ",
    "About Us": "ನಮ್ಮ ಬಗ್ಗೆ",
    "Academics": "ಶೈಕ್ಷಣಿಕ",
    "Labs & Sims": "ಪ್ರಯೋಗಾಲಯಗಳು",
    "Labs": "ಪ್ರಯೋಗಾಲಯಗಳು",
    "Clubs": "ಕ್ಲಬ್‌ಗಳು",
    "Faculty": "ಶಿಕ್ಷಕರು",
    "Faculty & Staff": "ಶಿಕ್ಷಕರು ಮತ್ತು ಸಿಬ್ಬಂದಿ",
    "Notices": "ಸೂಚನೆಗಳು",
    "Events": "ಕಾರ್ಯಕ್ರಮಗಳು",
    "Gallery": "ಗ್ಯಾಲರಿ",
    "Photo Gallery": "ಫೋಟೋ ಗ್ಯಾಲರಿ",
    "Contact": "ಸಂಪರ್ಕಿಸಿ",
    "Contact Us": "ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ",
    "LATEST NOTICES": "ಇತ್ತೀಚಿನ ಸೂಚನೆಗಳು",
    "Search": "ಹುಡುಕಿ",

    // Hero & Common CTAs
    "Classes 6–10": "6 ರಿಂದ 10ನೇ ತರಗತಿಗಳು",
    "Classes 6–10 · State Syllabus": "6–10ನೇ ತರಗತಿಗಳು · ರಾಜ್ಯ ಪಠ್ಯಕ್ರಮ",
    "Classes 7–10": "7 ರಿಂದ 10ನೇ ತರಗತಿಗಳು",
    "Classes 8–10": "8 ರಿಂದ 10ನೇ ತರಗತಿಗಳು",
    "Latest Notices": "ಇತ್ತೀಚಿನ ಸೂಚನೆಗಳು",
    "Explore ATL Lab": "ಎಟಿಎಲ್ ಪ್ರಯೋಗಾಲಯ ನೋಡಿ",
    "Explore All Labs & Sims": "ಎಲ್ಲಾ ಪ್ರಯೋಗಾಲಯಗಳು & ಸಿಮ್ಯುಲೇಶನ್ ನೋಡಿ",
    "Open Digital Classroom": "ಡಿಜಿಟಲ್ ತರಗತಿ ತೆರೆಯಿರಿ",
    "View All Notices": "ಎಲ್ಲಾ ಸೂಚನೆಗಳನ್ನು ನೋಡಿ",
    "View All Events": "ಎಲ್ಲಾ ಕಾರ್ಯಕ್ರಮಗಳನ್ನು ನೋಡಿ",
    "View Full Gallery": "ಪೂರ್ಣ ಗ್ಯಾಲರಿ ನೋಡಿ",
    "Open Lab": "ಪ್ರಯೋಗಾಲಯ ತೆರೆಯಿರಿ",
    "Open Lab →": "ಪ್ರಯೋಗಾಲಯ ತೆರೆಯಿರಿ →",
    "Learn More": "ಇನ್ನಷ್ಟು ತಿಳಿಯಿರಿ",
    "Read More": "ಇನ್ನಷ್ಟು ಓದಿ",
    "Send Message": "ಸಂದೇಶ ಕಳುಹಿಸಿ",
    "Download": "ಡೌನ್‌ಲೋಡ್",
    "Copy Link": "ಲಿಂಕ್ ನಕಲಿಸಿ",
    "Print": "ಮುದ್ರಿಸಿ",

    // Hero Pillars
    "Atal Tinkering Lab (ATL)": "ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್ (ATL)",
    "Robotics, IoT, 3D Printing & Electronics": "ರೋಬೋಟಿಕ್ಸ್, ಐಒಟಿ, 3ಡಿ ಪ್ರಿಂಟಿಂಗ್ ಮತ್ತು ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್",
    "Digital & Smart Learning": "ಡಿಜಿಟಲ್ ಮತ್ತು ಸ್ಮಾರ್ಟ್ ಕಲಿಕೆ",
    "Hands-on Computer Science for Classes 6–10": "6–10ನೇ ತರಗತಿಗಳಿಗೆ ಪ್ರಾಯೋಗಿಕ ಕಂಪ್ಯೂಟರ್ ವಿಜ್ಞಾನ",
    "Holistic Student Growth": "ವಿದ್ಯಾರ್ಥಿಗಳ ಸರ್ವಾಂಗೀಣ ಬೆಳವಣಿಗೆ",
    "Academics, Sports, Arts & Values": "ಶಿಕ್ಷಣ, ಕ್ರೀಡೆ, ಕಲೆ ಮತ್ತು ಮೌಲ್ಯಗಳು",

    // Homepage Sections & Stats
    "Classes Offered": "ಲಭ್ಯವಿರುವ ತರಗತಿಗಳು",
    "Active Notices": "ಸಕ್ರಿಯ ಸೂಚನೆಗಳು",
    "School Events": "ಶಾಲಾ ಕಾರ್ಯಕ್ರಮಗಳು",
    "Portal Pages": "ಪೋರ್ಟಲ್ ಪುಟಗಳು",
    "Learning Highlights": "ಕಲಿಕಾ ಮುಖ್ಯಾಂಶಗಳು",
    "Why Choose Our School": "ನಮ್ಮ ಶಾಲೆಯ ವಿಶೇಷತೆಗಳು",
    "Principal's Message": "ಮುಖ್ಯೋಪಾಧ್ಯಾಯರ ಸಂದೇಶ",
    "Message from the Principal": "ಮುಖ್ಯೋಪಾಧ್ಯಾಯರ ಸಂದೇಶ",
    "Key Achievements": "ಪ್ರಮುಖ ಸಾಧನೆಗಳು",
    "Achievements & Recognition": "ಸಾಧನೆಗಳು ಮತ್ತು ಗೌರವಗಳು",
    "Notices & Events": "ಸೂಚನೆಗಳು ಮತ್ತು ಕಾರ್ಯಕ್ರಮಗಳು",
    "Latest Announcements": "ಇತ್ತೀಚಿನ ಪ್ರಕಟಣೆಗಳು",
    "Upcoming Events": "ಮುಂಬರುವ ಕಾರ್ಯಕ್ರಮಗಳು",
    "Downloads & Forms": "ಡೌನ್‌ಲೋಡ್‌ಗಳು ಮತ್ತು ಅರ್ಜಿಗಳು",
    "School FAQs": "ಶಾಲೆಯ ಕುರಿತು ಸಾಮಾನ್ಯ ಪ್ರಶ್ನೆಗಳು",
    "Frequently Asked Questions": "ಸಾಮಾನ್ಯವಾಗಿ ಕೇಳಲಾಗುವ ಪ್ರಶ್ನೆಗಳು",

    // SVYM Digital Classroom
    "Digital Learning Initiative": "ಡಿಜಿಟಲ್ ಕಲಿಕಾ ಉಪಕ್ರಮ",
    "Digital Learning": "ಡಿಜಿಟಲ್ ಕಲಿಕೆ",
    "SVYM Digital Classroom": "SVYM ಡಿಜಿಟಲ್ ತರಗತಿ",
    "Smart Visual Learning & Digital Pedagogy": "ಸ್ಮಾರ್ಟ್ ದೃಶ್ಯ ಕಲಿಕೆ ಮತ್ತು ಡಿಜಿಟಲ್ ಬೋಧನೆ",
    "SVYM Smart Classroom": "SVYM ಸ್ಮಾರ್ಟ್ ತರಗತಿ",
    "Smart Board Lessons": "ಸ್ಮಾರ್ಟ್ ಬೋರ್ಡ್ ಪಾಠಗಳು",
    "Science & Maths Visuals": "ವಿಜ್ಞಾನ & ಗಣಿತ ದೃಶ್ಯಗಳು",
    "Interactive Assessments": "ಸಂವಾದಾತ್ಮಕ ಮೌಲ್ಯಮಾಪನಗಳು",
    "Recorded Revision Support": "ಪುನರಾವರ್ತನೆ ಬೆಂಬಲ",

    // Contact Strip & Footer
    "Phone": "ದೂರವಾಣಿ",
    "Email": "ಇಮೇಲ್",
    "YouTube": "ಯೂಟ್ಯೂಬ್",
    "Facebook": "ಫೇಸ್‌ಬುಕ್",
    "Instagram": "ಇನ್‌ಸ್ಟಾಗ್ರಾಮ್",
    "X / Twitter": "ಎಕ್ಸ್ / ಟ್ವಿಟ್ಟರ್",
    "Address": "ವಿಳಾಸ",
    "Office Hours": "ಕಚೇರಿ ಸಮಯ",
    "School Timings": "ಶಾಲಾ ಸಮಯ",
    "Quick Links": "ತ್ವರಿತ ಲಿಂಕ್‌ಗಳು",
    "Connect With Us": "ನಮ್ಮೊಂದಿಗೆ ಸಂಪರ್ಕದಲ್ಲಿರಿ",
    "Official Local Campus Portal — PM SHRI Government Adarsha Vidyalaya, Mallayyanapura.": "ಅಧಿಕೃತ ಕ್ಯಾಂಪಸ್ ಪೋರ್ಟಲ್ — ಪಿಎಂ ಶ್ರೀ ಸರ್ಕಾರಿ ಆದರ್ಶ ವಿದ್ಯಾಲಯ, ಮಲ್ಲಯ್ಯನಪುರ.",

    // Labs Hub & Departments
    "Hands-On Learning & Virtual Labs": "ಪ್ರಾಯೋಗಿಕ ಕಲಿಕೆ ಮತ್ತು ವರ್ಚುವಲ್ ಪ್ರಯೋಗಾಲಯಗಳು",
    "Department Labs, Clubs & Interactive Simulations": "ವಿಭಾಗೀಯ ಪ್ರಯೋಗಾಲಯಗಳು ಮತ್ತು 3ಡಿ ಸಿಮ್ಯುಲೇಶನ್‌ಗಳು",
    "All": "ಎಲ್ಲಾ",
    "Science Department": "ವಿಜ್ಞಾನ ವಿಭಾಗ",
    "Atal Tinkering Lab": "ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್",
    "Technology Lab": "ತಂತ್ರಜ್ಞಾನ ಪ್ರಯೋಗಾಲಯ",
    "Academic Lab": "ಶೈಕ್ಷಣಿಕ ಪ್ರಯೋಗಾಲಯ",
    "School Club": "ಶಾಲಾ ಕ್ಲಬ್",
    "Physics Lab": "ಭೌತಶಾಸ್ತ್ರ ಪ್ರಯೋಗಾಲಯ",
    "Chemistry Lab": "ರಸಾಯನಶಾಸ್ತ್ರ ಪ್ರಯೋಗಾಲಯ",
    "Biology Lab": "ಜೀವಶಾಸ್ತ್ರ ಪ್ರಯೋಗಾಲಯ",
    "ATL Electrical & Electronics": "ATL ವಿದ್ಯುತ್ ಮತ್ತು ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್",
    "Computer Lab": "ಕಂಪ್ಯೂಟರ್ ಪ್ರಯೋಗಾಲಯ",
    "AI Lab": "ಎಐ (ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆ) ಲ್ಯಾಬ್",
    "Maths Lab": "ಗಣಿತ ಪ್ರಯೋಗಾಲಯ",
    "About This Lab / Club": "ಈ ಪ್ರಯೋಗಾಲಯದ ಬಗ್ಗೆ",
    "Key Activities & Details": "ಪ್ರಮುಖ ಚಟುವಟಿಕೆಗಳು ಮತ್ತು ವಿವರಗಳು",
    "Interactive Simulations & Experiments": "ಸಂವಾದಾತ್ಮಕ 3ಡಿ ಸಿಮ್ಯುಲೇಶನ್‌ಗಳು ಮತ್ತು ಪ್ರಯೋಗಗಳು",
    "← Back to All Labs": "← ಎಲ್ಲಾ ಪ್ರಯೋಗಾಲಯಗಳಿಗೆ ಹಿಂತಿರುಗಿ",

    // 16 Simulation Titles & Controls
    "3D Ohm's Law & Glowing Circuit": "3ಡಿ ಓಮ್ ನಿಯಮ ಮತ್ತು ವಿದ್ಯುತ್ ಮಂಡಲ",
    "3D Simple Pendulum & Harmonics": "3ಡಿ ಸರಳ ಲೋಲಕ ಮತ್ತು ಆವರ್ತನ",
    "3D Volumetric pH Flask Lab": "3ಡಿ pH ಫ್ಲಾಸ್ಕ್ ಪ್ರಯೋಗ",
    "3D Atomic Orbital & Bohr Model": "3ಡಿ ಪರಮಾಣು ಮತ್ತು ಬೋರ್ ಮಾದರಿ",
    "3D Shaded Cell & Microscope Explorer": "3ಡಿ ಜೀವಕೋಶ ಮತ್ತು ಸೂಕ್ಷ್ಮದರ್ಶಕ",
    "3D Rotating DNA Double Helix": "3ಡಿ ತಿರುಗುವ ಡಿಎನ್‌ಎ ರಚನೆ",
    "3D Resistor Color Code & LED Lab": "3ಡಿ ರೆಸಿಸ್ಟರ್ ಬಣ್ಣ ಸಂಕೇತ ಮತ್ತು LED",
    "3D Servo Motor & PWM Wave Lab": "3ಡಿ ಸರ್ವೋ ಮೋಟಾರ್ ಮತ್ತು PWM ಅಲೆ",
    "3D Logic Gates & Binary Converter": "3ಡಿ ಲಾಜಿಕ್ ಗೇಟ್‌ಗಳು ಮತ್ತು ಬೈನರಿ",
    "3D Sorting Algorithm Visualizer": "3ಡಿ ಸಾರ್ಟಿಂಗ್ ಅಲ್ಗಾರಿದಮ್",
    "3D Neural Perceptron Surface Lab": "3ಡಿ ನ್ಯೂರಲ್ ಪರ್ಸೆಪ್ಟ್ರಾನ್",
    "3D Neural Network Signal Flow": "3ಡಿ ನ್ಯೂರಲ್ ನೆಟ್‌ವರ್ಕ್ ಸಂಕೇತ ಹರಿವು",
    "3D Luminous Quadratic Plotter": "3ಡಿ ವರ್ಗ ಸಮೀಕರಣ ಗ್ರಾಫ್",
    "3D Rotating Geometry Solid Lab": "3ಡಿ ಘನಾಕೃತಿಗಳ ಅಧ್ಯಯನ",
    "3D Solar System Orbit Explorer": "3ಡಿ ಸೌರವ್ಯೂಹ ಕಕ್ಷೆಗಳ ಅಧ್ಯಯನ",
    "SVYM Interactive Lesson Quiz": "SVYM ಸಂವಾದಾತ್ಮಕ ಪಾಠ ರಸಪ್ರಶ್ನೆ",
    "Voltage (V)": "ವೋಲ್ಟೇಜ್ (V)",
    "Resistance (R)": "ಪ್ರತಿರೋಧ (R)",
    "Current (I)": "ವಿದ್ಯುತ್ ಪ್ರವಾಹ (I)",
    "Power (P)": "ಶಕ್ತಿ (P)",
    "Start / Sort": "ಪ್ರಾರಂಭಿಸಿ / ವಿಂಗಡಿಸಿ",
    "Shuffle": "ಮಿಶ್ರಣ ಮಾಡಿ",
    "Play Again": "ಮತ್ತೆ ಆಡಿ",
    "Plant Cell": "ಸಸ್ಯ ಜೀವಕೋಶ",
    "Animal Cell": "ಪ್ರಾಣಿ ಜೀವಕೋಶ",
    "Microscope Zoom": "ಸೂಕ್ಷ್ಮದರ್ಶಕ ಜೂಮ್",
    "Orbit Speed": "ಕಕ್ಷೆಯ ವೇಗ",
    "Rotation Speed": "ತಿರುಗುವ ವೇಗ",
    "Signal Speed": "ಸಂಕೇತದ ವೇಗ",

    // Clubs Page
    "Student Life & Co-Curriculars": "ವಿದ್ಯಾರ್ಥಿ ಜೀವನ ಮತ್ತು ಸಹಪಠ್ಯ ಚಟುವಟಿಕೆಗಳು",
    "School Clubs": "ಶಾಲಾ ಕ್ಲಬ್‌ಗಳು",
    "C.V. Raman Eco Club": "ಸಿ.ವಿ. ರಾಮನ್ ಇಕೋ ಕ್ಲಬ್",
    "Kannada Club (ಕನ್ನಡ ಸಂಘ)": "ಕನ್ನಡ ಸಂಘ",
    "About the Club": "ಕ್ಲಬ್‌ನ ಬಗ್ಗೆ",
    "Key Activities": "ಪ್ರಮುಖ ಚಟುವಟಿಕೆಗಳು",
    "Interactive Eco Carbon Footprint & Tree Offset Calculator": "ಪರಿಸರ ಕಾರ್ಬನ್ ಪ್ರಮಾಣ ಮತ್ತು ಮರ ನೆಡುವ ಲೆಕ್ಕಾಚಾರ",
    "Interactive Kannada Varnamala & Proverb Explorer": "ಕನ್ನಡ ವರ್ಣಮಾಲೆ ಮತ್ತು ಗಾದೆಗಳ ಅಧ್ಯಯನ",
    "Next Proverb →": "ಮುಂದಿನ ಗಾದೆ →",
    "Est. Yearly CO₂": "ವಾರ್ಷಿಕ ಅಂದಾಜು CO₂",
    "Trees to Offset": "ಸಮತೋಲನಕ್ಕೆ ಬೇಕಾದ ಮರಗಳು",
    // === V11 COMPLETE ALL-PAGE COVERAGE (about, academics, contact, events, faculty, gallery, index, labs, clubs, notices, page) ===
    "/ About Us": "/ ನಮ್ಮ ಬಗ್ಗೆ",
    "About Our School": "ನಮ್ಮ ಶಾಲೆಯ ಬಗ್ಗೆ",
    "At a Glance": "ಒಂದು ನೋಟದಲ್ಲಿ",
    "CLASSES": "ತರಗತಿಗಳು",
    "Institutional Heritage": "ಸಂಸ್ಥೆಯ ಪರಂಪರೆ",
    "LOCATION": "ಸ್ಥಳ",
    "Leadership Message": "ನಾಯಕತ್ವದ ಸಂದೇಶ",
    "Official School Information": "ಅಧಿಕೃತ ಶಾಲಾ ಮಾಹಿತಿ",
    "Our Mission": "ನಮ್ಮ ಧ್ಯೇಯ",
    "Our Vision": "ನಮ್ಮ ದೃಷ್ಟಿ",
    "Our mission, vision, heritage, and commitment to holistic government education.": "ನಮ್ಮ ಧ್ಯೇಯ, ದೃಷ್ಟಿ, ಪರಂಪರೆ ಮತ್ತು ಸಮಗ್ರ ಸರ್ಕಾರಿ ಶಿಕ್ಷಣದ ಬದ್ಧತೆ.",
    "SCHOOL TIMINGS": "ಶಾಲಾ ಸಮಯ",
    "School Profile & History": "ಶಾಲೆಯ ವಿವರ ಮತ್ತು ಇತಿಹಾಸ",
    "UDISE CODE": "ಯುಡೈಸ್ ಕೋಡ್",
    "/ Academics": "/ ಶೈಕ್ಷಣಿಕ",
    "Academics & Innovation Labs": "ಶೈಕ್ಷಣಿಕ ಮತ್ತು ನಾವೀನ್ಯತಾ ಪ್ರಯೋಗಾಲಯಗಳು",
    "Aligned with Karnataka State curriculum standards with a strong emphasis on Languages, Mathematics, Science, Computer Education, Social Studies, and experiential tinkering.": "ಭಾಷೆಗಳು, ಗಣಿತ, ವಿಜ್ಞಾನ, ಕಂಪ್ಯೂಟರ್ ಶಿಕ್ಷಣ, ಸಮಾಜ ವಿಜ್ಞಾನ ಮತ್ತು ಪ್ರಾಯೋಗಿಕ ಕಲಿಕೆಗೆ ಒತ್ತು ನೀಡುವ ಕರ್ನಾಟಕ ರಾಜ್ಯ ಪಠ್ಯಕ್ರಮ.",
    "Campus Resources": "ಕ್ಯಾಂಪಸ್ ಸಂಪನ್ಮೂಲಗಳು",
    "Comprehensive education for Classes 6–10 integrating technology, laboratories, and practical innovation.": "ತಂತ್ರಜ್ಞಾನ, ಪ್ರಯೋಗಾಲಯಗಳು ಮತ್ತು ಪ್ರಾಯೋಗಿಕ ನಾವೀನ್ಯತೆಯನ್ನು ಒಳಗೊಂಡ 6–10ನೇ ತರಗತಿಗಳ ಸಮಗ್ರ ಶಿಕ್ಷಣ.",
    "Curriculum Overview (Classes 6–10)": "ಪಠ್ಯಕ್ರಮದ ಅವಲೋಕನ (6–10ನೇ ತರಗತಿಗಳು)",
    "Daily School Timings": "ದೈನಂದಿನ ಶಾಲಾ ಸಮಯ",
    "Labs, Facilities & Highlights": "ಪ್ರಯೋಗಾಲಯಗಳು, ಸೌಲಭ್ಯಗಳು ಮತ್ತು ಮುಖ್ಯಾಂಶಗಳು",
    "Visit Atal Tinkering Lab →": "ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್ ನೋಡಿ →",
    "0 Trees": "0 ಮರಗಳು",
    "0 kg": "0 ಕೆ.ಜಿ",
    "4 km": "4 ಕಿ.ಮೀ",
    "6 h": "6 ಗಂಟೆ",
    "Building scientific temper, green responsibility, and pride in Kannada literature and culture across Classes 6–10.": "6–10ನೇ ತರಗತಿಗಳಲ್ಲಿ ವೈಜ್ಞಾನಿಕ ಮನೋಭಾವ, ಪರಿಸರ ಜವಾಬ್ದಾರಿ ಮತ್ತು ಕನ್ನಡ ಸಾಹಿತ್ಯ-ಸಂಸ್ಕೃತಿಯ ಹೆಮ್ಮೆ ಬೆಳೆಸುವಿಕೆ.",
    "Campus Garden & Hall": "ಕ್ಯಾಂಪಸ್ ಉದ್ಯಾನ ಮತ್ತು ಸಭಾಂಗಣ",
    "Celebrating the heritage of Kannada script, poetry, folk traditions, debate, and creative writing across Classes 6–10.": "6–10ನೇ ತರಗತಿಗಳಲ್ಲಿ ಕನ್ನಡ ಲಿಪಿ, ಕಾವ್ಯ, ಜಾನಪದ ಸಂಸ್ಕೃತಿ, ಚರ್ಚೆ ಮತ್ತು ಸೃಜನಶೀಲ ಬರವಣಿಗೆಯ ಆಚರಣೆ.",
    "Click any Kannada vowel (ಸ್ವರ) above to explore its sound and example word!": "ಯಾವುದೇ ಕನ್ನಡ ಸ್ವರದ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ ಅದರ ಉಚ್ಚಾರಣೆ ಮತ್ತು ಉದಾಹರಣೆ ಪದವನ್ನು ತಿಳಿಯಿರಿ!",
    "Daily Bike/Car Travel": "ದೈನಂದಿನ ಬೈಕ್/ಕಾರ್ ಪ್ರಯಾಣ",
    "Daily Fan/Light Usage": "ದೈನಂದಿನ ಫ್ಯಾನ್/ಲೈಟ್ ಬಳಕೆ",
    "Hard work brings sweet rewards.": "ಕಠಿಣ ಪರಿಶ್ರಮಕ್ಕೆ ಸಿಹಿ ಫಲ.",
    "In-charge: [Assign Eco Club Coordinator]": "ಉಸ್ತುವಾರಿ: [ಇಕೋ ಕ್ಲಬ್ ಸಂಯೋಜಕರ ಹೆಸರು]",
    "In-charge: [Assign Kannada Teacher]": "ಉಸ್ತುವಾರಿ: [ಕನ್ನಡ ಶಿಕ್ಷಕರ ಹೆಸರು]",
    "Inspired by Sir C.V. Raman, the Eco Club leads campus tree plantation drives, waste segregation, energy saving, rainwater awareness, and student science exhibitions.": "ಸರ್ ಸಿ.ವಿ. ರಾಮನ್ ಅವರಿಂದ ಪ್ರೇರಿತವಾದ ಇಕೋ ಕ್ಲಬ್ ಶಾಲೆಯಲ್ಲಿ ಗಿಡ ನೆಡುವಿಕೆ, ತ್ಯಾಜ್ಯ ವಿಂಗಡಣೆ, ಇಂಧನ ಉಳಿತಾಯ ಮತ್ತು ವಿಜ್ಞಾನ ಪ್ರದರ್ಶನಗಳನ್ನು ನಡೆಸುತ್ತದೆ.",
    "Language Room": "ಭಾಷಾ ಕೊಠಡಿ",
    "Language, Literature, Poetry & Culture": "ಭಾಷೆ, ಸಾಹಿತ್ಯ, ಕಾವ್ಯ ಮತ್ತು ಸಂಸ್ಕೃತಿ",
    "Plastic Bottles / Week": "ವಾರಕ್ಕೆ ಪ್ಲಾಸ್ಟಿಕ್ ಬಾಟಲಿಗಳು",
    "Science Spirit, Sustainability & Green Campus": "ವಿಜ್ಞಾನ ಮನೋಭಾವ, ಸುಸ್ಥಿರತೆ ಮತ್ತು ಹಸಿರು ಕ್ಯಾಂಪಸ್",
    "Tree plantation drives, compost pits, energy audits, eco-quizzes, and National Science Day celebrations.": "ಗಿಡ ನೆಡುವಿಕೆ, ಕಾಂಪೋಸ್ಟ್ ತಯಾರಿಕೆ, ಇಂಧನ ಪರಿಶೀಲನೆ, ಪರಿಸರ ರಸಪ್ರಶ್ನೆ ಮತ್ತು ರಾಷ್ಟ್ರೀಯ ವಿಜ್ಞಾನ ದಿನಾಚರಣೆ.",
    "Varnamala learning, Vachana recitation, essay & debate contests, drama, and Kannada Rajyotsava programs.": "ವರ್ಣಮಾಲೆ ಕಲಿಕೆ, ವಚನ ಪಠಣ, ಪ್ರಬಂಧ ಮತ್ತು ಚರ್ಚಾ ಸ್ಪರ್ಧೆಗಳು, ನಾಟಕ ಮತ್ತು ಕನ್ನಡ ರಾಜ್ಯೋತ್ಸವ ಕಾರ್ಯಕ್ರಮಗಳು.",
    "Address:": "ವಿಳಾಸ:",
    "Contact & Inquiry": "ಸಂಪರ್ಕ ಮತ್ತು ವಿಚಾರಣೆ",
    "Email Address": "ಇಮೇಲ್ ವಿಳಾಸ",
    "Email:": "ಇಮೇಲ್:",
    "Get In Touch": "ಸಂಪರ್ಕಿಸಿ",
    "Message *": "ಸಂದೇಶ *",
    "Message Box": "ಸಂದೇಶ ಪೆಟ್ಟಿಗೆ",
    "Office Hours:": "ಕಚೇರಿ ಸಮಯ:",
    "Phone Number": "ದೂರವಾಣಿ ಸಂಖ್ಯೆ",
    "Phone:": "ದೂರವಾಣಿ:",
    "Reach out to the school office or submit an admission or general inquiry directly to our admin inbox.": "ಶಾಲಾ ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ ಅಥವಾ ಪ್ರವೇಶ ಹಾಗೂ ಸಾಮಾನ್ಯ ವಿಚಾರಣೆಯನ್ನು ನೇರವಾಗಿ ಕಳುಹಿಸಿ.",
    "School Office": "ಶಾಲಾ ಕಚೇರಿ",
    "Send an Inquiry": "ವಿಚಾರಣೆ ಕಳುಹಿಸಿ",
    "Subject *": "ವಿಷಯ *",
    "Submit Inquiry →": "ವಿಚಾರಣೆ ಸಲ್ಲಿಸಿ →",
    "Your Full Name *": "ನಿಮ್ಮ ಪೂರ್ಣ ಹೆಸರು *",
    "/ Events": "/ ಕಾರ್ಯಕ್ರಮಗಳು",
    "School Events & Activities": "ಶಾಲಾ ಕಾರ್ಯಕ್ರಮಗಳು ಮತ್ತು ಚಟುವಟಿಕೆಗಳು",
    "Science exhibitions, ATL workshops, sports meets, cultural celebrations, and parent-teacher meetings.": "ವಿಜ್ಞಾನ ಪ್ರದರ್ಶನಗಳು, ATL ಕಾರ್ಯಾಗಾರಗಳು, ಕ್ರೀಡಾಕೂಟಗಳು, ಸಾಂಸ್ಕೃತಿಕ ಹಬ್ಬಗಳು ಮತ್ತು ಪೋಷಕರ ಸಭೆಗಳು.",
    "/ Faculty": "/ ಶಿಕ್ಷಕರು",
    "Faculty & Staff Directory": "ಶಿಕ್ಷಕರು ಮತ್ತು ಸಿಬ್ಬಂದಿ ವಿವರ",
    "Meet the educators and mentors dedicated to student learning and character building.": "ವಿದ್ಯಾರ್ಥಿಗಳ ಕಲಿಕೆ ಮತ್ತು ವ್ಯಕ್ತಿತ್ವ ನಿರ್ಮಾಣಕ್ಕೆ ಶ್ರಮಿಸುವ ನಮ್ಮ ಶಿಕ್ಷಕರು ಮತ್ತು ಮಾರ್ಗದರ್ಶಕರನ್ನು ಭೇಟಿ ಮಾಡಿ.",
    "/ Gallery": "/ ಗ್ಯಾಲರಿ",
    "Campus Photo Gallery": "ಕ್ಯಾಂಪಸ್ ಫೋಟೋ ಗ್ಯಾಲರಿ",
    "Click any photo for a full-screen lightbox view with keyboard arrow navigation.": "ಪೂರ್ಣ ಪರದೆಯಲ್ಲಿ ನೋಡಲು ಯಾವುದೇ ಫೋಟೋ ಮೇಲೆ ಕ್ಲಿಕ್ ಮಾಡಿ.",
    "A welcoming government model school dedicated to Classes 6–10, experiential science, computer literacy, and holistic growth.": "6–10ನೇ ತರಗತಿಗಳ ಶಿಕ್ಷಣ, ಪ್ರಾಯೋಗಿಕ ವಿಜ್ಞಾನ, ಕಂಪ್ಯೂಟರ್ ಸಾಕ್ಷರತೆ ಮತ್ತು ಸರ್ವಾಂಗೀಣ ಬೆಳವಣಿಗೆಗೆ ಸಮರ್ಪಿತ ಸರ್ಕಾರಿ ಮಾದರಿ ಶಾಲೆ.",
    "Aligned with modern, inclusive, competency-based government school education standards.": "ಆಧುನಿಕ, ಸಮಗ್ರ ಮತ್ತು ಸಾಮರ್ಥ್ಯ ಆಧಾರಿತ ಸರ್ಕಾರಿ ಶಾಲಾ ಶಿಕ್ಷಣ ಮಾನದಂಡಗಳಿಗೆ ಅನುಗುಣವಾಗಿದೆ.",
    "Bulletin Board": "ಸೂಚನಾ ಫಲಕ",
    "Campus Calendar": "ಕ್ಯಾಂಪಸ್ ಕ್ಯಾಲೆಂಡರ್",
    "Circulars, timetables, study guides, and school forms published for students and parents.": "ವಿದ್ಯಾರ್ಥಿಗಳು ಮತ್ತು ಪೋಷಕರಿಗಾಗಿ ಪ್ರಕಟಿಸಲಾದ ಸುತ್ತೋಲೆಗಳು, ವೇಳಾಪಟ್ಟಿಗಳು, ಮಾರ್ಗದರ್ಶಿಗಳು ಮತ್ತು ಅರ್ಜಿಗಳು.",
    "Connected Campus": "ಸಂಪರ್ಕಿತ ಕ್ಯಾಂಪಸ್",
    "Contact Office": "ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ",
    "Downloads, Syllabus & Forms": "ಡೌನ್‌ಲೋಡ್‌ಗಳು, ಪಠ್ಯಕ್ರಮ ಮತ್ತು ಅರ್ಜಿಗಳು",
    "Experiential STEM": "ಪ್ರಾಯೋಗಿಕ STEM ಶಿಕ್ಷಣ",
    "Explore Academics →": "ಶೈಕ್ಷಣಿಕ ವಿಭಾಗ ನೋಡಿ →",
    "From the Principal's Desk": "ಮುಖ್ಯೋಪಾಧ್ಯಾಯರ ಕಚೇರಿಯಿಂದ",
    "Full Gallery →": "ಪೂರ್ಣ ಗ್ಯಾಲರಿ →",
    "Got It": "ತಿಳಿಯಿತು",
    "Help & Information": "ಸಹಾಯ ಮತ್ತು ಮಾಹಿತಿ",
    "Innovation & Student Readiness": "ನಾವೀನ್ಯತೆ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿ ಸಿದ್ಧತೆ",
    "Inspiring Excellence Through Knowledge, Innovation & Character": "ಜ್ಞಾನ, ನಾವೀನ್ಯತೆ ಮತ್ತು ಮೌಲ್ಯಗಳ ಮೂಲಕ ಶ್ರೇಷ್ಠತೆಯನ್ನು ಪ್ರೇರೇಪಿಸುತ್ತಿದ್ದೇವೆ",
    "Learning Highlights & Facilities": "ಕಲಿಕಾ ಮುಖ್ಯಾಂಶಗಳು ಮತ್ತು ಸೌಲಭ್ಯಗಳು",
    "Live local portal keeping students, teachers, and parents informed through real-time notices.": "ವಿದ್ಯಾರ್ಥಿಗಳು, ಶಿಕ್ಷಕರು ಮತ್ತು ಪೋಷಕರಿಗೆ ತಕ್ಷಣದ ಸೂಚನೆಗಳನ್ನು ತಲುಪಿಸುವ ಶಾಲಾ ಪೋರ್ಟಲ್.",
    "Modern government education blending strong academic foundations with practical STEM and life skills.": "ಬಲವಾದ ಶೈಕ್ಷಣಿಕ ತಳಹದಿ, ಪ್ರಾಯೋಗಿಕ STEM ಮತ್ತು ಜೀವನ ಕೌಶಲ್ಯಗಳನ್ನು ಒಳಗೊಂಡ ಆಧುನಿಕ ಸರ್ಕಾರಿ ಶಿಕ್ಷಣ.",
    "PM SHRI Model School • Karnataka": "ಪಿಎಂ ಶ್ರೀ ಮಾದರಿ ಶಾಲೆ • ಕರ್ನಾಟಕ",
    "PM SHRI Vision": "ಪಿಎಂ ಶ್ರೀ ದೃಷ್ಟಿಕೋನ",
    "Pillars of Excellence": "ಶ್ರೇಷ್ಠತೆಯ ಆಧಾರ ಸ್ತಂಭಗಳು",
    "Practical project-based science, electronics, and prototyping activities empowering curious minds.": "ಕುತೂಹಲಕಾರಿ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಪ್ರಾಯೋಗಿಕ ವಿಜ್ಞಾನ, ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್ ಮತ್ತು ಯೋಜನಾ ಆಧಾರಿತ ಕಲಿಕೆ.",
    "Principal / Head of Institution": "ಮುಖ್ಯೋಪಾಧ್ಯಾಯರು / ಸಂಸ್ಥೆಯ ಮುಖ್ಯಸ್ಥರು",
    "Resources": "ಸಂಪನ್ಮೂಲಗಳು",
    "School Notice": "ಶಾಲಾ ಸೂಚನೆ",
    "Snapshots from classrooms, Atal Tinkering Lab activities, sports, and celebrations.": "ತರಗತಿಗಳು, ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್, ಕ್ರೀಡೆ ಮತ್ತು ಸಂಭ್ರಮಾಚರಣೆಗಳ ಕ್ಷಣಚಿತ್ರಗಳು.",
    "View All →": "ಎಲ್ಲಾ ನೋಡಿ →",
    "Visit ATL Page →": "ATL ಪುಟ ನೋಡಿ →",
    "Visual Showcase": "ದೃಶ್ಯ ಗ್ಯಾಲರಿ",
    "[Principal Name]": "[ಮುಖ್ಯೋಪಾಧ್ಯಾಯರ ಹೆಸರು]",
    "Aligned with Karnataka State curriculum standards with a strong emphasis on Languages, Mathematics, Science, Social Science, Computer Education, Physical Education, and Arts.": "ಭಾಷೆಗಳು, ಗಣಿತ, ವಿಜ್ಞಾನ, ಸಮಾಜ ವಿಜ್ಞಾನ, ಕಂಪ್ಯೂಟರ್ ಶಿಕ್ಷಣ, ದೈಹಿಕ ಶಿಕ್ಷಣ ಮತ್ತು ಕಲೆಗಳಿಗೆ ಒತ್ತು ನೀಡುವ ಕರ್ನಾಟಕ ರಾಜ್ಯ ಪಠ್ಯಕ್ರಮ.",
    "A welcoming government model school dedicated to Classes 6–10, experiential science, computer literacy, and hands-on innovation through our Atal Tinkering Lab.": "6–10ನೇ ತರಗತಿಗಳ ಶಿಕ್ಷಣ, ಪ್ರಾಯೋಗಿಕ ವಿಜ್ಞಾನ, ಕಂಪ್ಯೂಟರ್ ಸಾಕ್ಷರತೆ ಮತ್ತು ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್ ಮೂಲಕ ನಾವೀನ್ಯತೆಗೆ ಸಮರ್ಪಿತ ಸರ್ಕಾರಿ ಮಾದರಿ ಶಾಲೆ.",

    // === V12 COMPLETE COVERAGE OF EVERY STRING FROM USER VIDEO ===
    "Campus": "ಕ್ಯಾಂಪಸ್",
    "Events & Calendar": "ಕಾರ್ಯಕ್ರಮಗಳು ಮತ್ತು ಕ್ಯಾಲೆಂಡರ್",
    "About School": "ಶಾಲೆಯ ಬಗ್ಗೆ",
    "Academics & Labs": "ಶೈಕ್ಷಣಿಕ & ಪ್ರಯೋಗಾಲಯಗಳು",
    "Events & Activities": "ಕಾರ್ಯಕ್ರಮಗಳು & ಚಟುವಟಿಕೆಗಳು",
    "Campus Life": "ಕ್ಯಾಂಪಸ್ ಜೀವನ",
    "CAMPUS LIFE": "ಕ್ಯಾಂಪಸ್ ಜೀವನ",
    "Reach Us": "ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ",
    "REACH US": "ನಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ",
    "All Notices": "ಎಲ್ಲಾ ಸೂಚನೆಗಳು",
    "Contact & Inquiry": "ಸಂಪರ್ಕ ಮತ್ತು ವಿಚಾರಣೆ",
    "PINNED": "ಮುಖ್ಯ",
    "URGENT": "ತುರ್ತು",
    "NORMAL": "ಸಾಮಾನ್ಯ",
    "Announcement": "ಪ್ರಕಟಣೆ",
    "Admin Tip": "ನಿರ್ವಾಹಕರ ಸೂಚನೆ",
    "ATL Lab": "ATL ಪ್ರಯೋಗಾಲಯ",
    "Academic": "ಶೈಕ್ಷಣಿಕ",
    "General": "ಸಾಮಾನ್ಯ",

    // All 6 Learning Highlights Cards + Descriptions
    "Smart & Digital Learning": "ಸ್ಮಾರ್ಟ್ ಮತ್ತು ಡಿಜಿಟಲ್ ಕಲಿಕೆ",
    "Experienced Guidance": "ಅನುಭವಿ ಮಾರ್ಗದರ್ಶನ",
    "Holistic Development": "ಸರ್ವಾಂಗೀಣ ಬೆಳವಣಿಗೆ",
    "Safe & Inclusive Campus": "ಸುರಕ್ಷಿತ ಮತ್ತು ಸಮಗ್ರ ಕ್ಯಾಂಪಸ್",
    "Parent-School Connect": "ಪೋಷಕರು-ಶಾಲಾ ಸಂಪರ್ಕ",
    "Hands-on innovation lab exploring electronics, robotics, 3D printing, PCB design, AI/ML, and IoT for Classes 6–10.": "6–10ನೇ ತರಗತಿಗಳಿಗೆ ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್, ರೋಬೋಟಿಕ್ಸ್, 3ಡಿ ಪ್ರಿಂಟಿಂಗ್, PCB ವಿನ್ಯಾಸ, AI/ML ಮತ್ತು IoT ಪ್ರಾಯೋಗಿಕ ಲ್ಯಾಬ್.",
    "Technology-supported classrooms designed to make science, mathematics, and computer education engaging and practical.": "ವಿಜ್ಞಾನ, ಗಣಿತ ಮತ್ತು ಕಂಪ್ಯೂಟರ್ ಶಿಕ್ಷಣವನ್ನು ಆಕರ್ಷಕ ಹಾಗೂ ಪ್ರಾಯೋಗಿಕವಾಗಿಸುವ ತಂತ್ರಜ್ಞಾನ ಬೆಂಬಲಿತ ತರಗತಿಗಳು.",
    "Dedicated teaching staff focused on foundational literacy, numeracy, exam readiness, and personal mentorship.": "ಮೂಲಭೂತ ಸಾಕ್ಷರತೆ, ಸಂಖ್ಯಾಶಾಸ್ತ್ರ, ಪರೀಕ್ಷಾ ಸಿದ್ಧತೆ ಮತ್ತು ವೈಯಕ್ತಿಕ ಮಾರ್ಗದರ್ಶನದ ಮೇಲೆ ಗಮನಹರಿಸುವ ಶಿಕ್ಷಕರು.",
    "Sports, cultural programs, science exhibitions, and community initiatives that build teamwork and leadership.": "ತಂಡದ ಮನೋಭಾವ ಮತ್ತು ನಾಯಕತ್ವ ಬೆಳೆಸುವ ಕ್ರೀಡೆ, ಸಾಂಸ್ಕೃತಿಕ ಕಾರ್ಯಕ್ರಮಗಳು ಮತ್ತು ವಿಜ್ಞಾನ ಪ್ರದರ್ಶನಗಳು.",
    "Supportive government model school environment encouraging curiosity, discipline, and equal opportunity for every child.": "ಪ್ರತಿ ಮಗುವಿಗೂ ಕುತೂಹಲ, ಶಿಸ್ತು ಮತ್ತು ಸಮಾನ ಅವಕಾಶ ನೀಡುವ ಸುರಕ್ಷಿತ ಸರ್ಕಾರಿ ಮಾದರಿ ಶಾಲಾ ಪರಿಸರ.",
    "Regular updates through the scrolling notice bar, event calendar, and campus inquiry portal.": "ಸೂಚನಾ ಫಲಕ, ಕಾರ್ಯಕ್ರಮ ಕ್ಯಾಲೆಂಡರ್ ಮತ್ತು ವಿಚಾರಣಾ ಪೋರ್ಟಲ್ ಮೂಲಕ ನಿರಂತರ ಮಾಹಿತಿ.",

    // 4 Starter FAQs
    "Which classes are offered at PM SHRI Government Adarsha Vidyalaya?": "ಪಿಎಂ ಶ್ರೀ ಸರ್ಕಾರಿ ಆದರ್ಶ ವಿದ್ಯಾಲಯದಲ್ಲಿ ಯಾವ ತರಗತಿಗಳಿವೆ?",
    "How can parents check notices and holiday updates?": "ಪೋಷಕರು ಸೂಚನೆಗಳು ಮತ್ತು ರಜಾ ಮಾಹಿತಿಯನ್ನು ಹೇಗೆ ಪರಿಶೀಲಿಸಬಹುದು?",
    "What facilities are available in the Atal Tinkering Lab (ATL)?": "ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್‌ನಲ್ಲಿ (ATL) ಯಾವ ಸೌಲಭ್ಯಗಳಿವೆ?",
    "How do I submit an inquiry or request information?": "ವಿಚಾರಣೆ ಅಥವಾ ಮಾಹಿತಿಯನ್ನು ಹೇಗೆ ಕಳುಹಿಸಬಹುದು?",

    // Starter Downloads Empty State
    "No downloads uploaded yet. Add syllabus PDFs or forms in Admin → Downloads.": "ಇನ್ನೂ ಯಾವುದೇ ಡೌನ್‌ಲೋಡ್‌ಗಳು ಅಪ್‌ಲೋಡ್ ಆಗಿಲ್ಲ. ನಿರ್ವಾಹಕ ಪ್ಯಾನೆಲ್‌ನಲ್ಲಿ PDF ಅಥವಾ ಅರ್ಜಿಗಳನ್ನು ಸೇರಿಸಿ.",

    // Starter Notices & Events
    "Welcome to the New School Website — Connected on Campus Network": "ಹೊಸ ಶಾಲಾ ವೆಬ್‌ಸೈಟ್‌ಗೆ ಸ್ವಾಗತ — ಕ್ಯಾಂಪಸ್ ನೆಟ್‌ವರ್ಕ್‌ನಲ್ಲಿ ಸಂಪರ್ಕಿತವಾಗಿದೆ",
    "Update Admission & Examination Schedules via Admin Panel": "ನಿರ್ವಾಹಕ ಪ್ಯಾನೆಲ್ ಮೂಲಕ ಪ್ರವೇಶ ಮತ್ತು ಪರೀಕ್ಷಾ ವೇಳಾಪಟ್ಟಿಗಳನ್ನು ನವೀಕರಿಸಿ",
    "Atal Tinkering Lab (ATL) Student Project Submissions Open": "ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್ (ATL) ವಿದ್ಯಾರ್ಥಿ ಯೋಜನೆಗಳ ಸಲ್ಲಿಕೆ ಆರಂಭ",
    "Annual Science & ATL Innovation Exhibition": "ವಾರ್ಷಿಕ ವಿಜ್ಞಾನ ಮತ್ತು ATL ನಾವೀನ್ಯತಾ ಪ್ರದರ್ಶನ",
    "Parents & Teachers Meeting (PTM)": "ಪೋಷಕರು ಮತ್ತು ಶಿಕ್ಷಕರ ಸಭೆ (PTM)",
    "Main Assembly Area": "ಮುಖ್ಯ ಸಭಾಂಗಣ",
    "School Campus / ATL Hall": "ಶಾಲಾ ಕ್ಯಾಂಪಸ್ / ATL ಸಭಾಂಗಣ",

    // About Page Paragraphs & Placeholders
    "Update daily bell timings from Admin Panel": "ನಿರ್ವಾಹಕ ಪ್ಯಾನೆಲ್‌ನಿಂದ ದೈನಂದಿನ ಶಾಲಾ ಸಮಯವನ್ನು ನವೀಕರಿಸಿ",
    "Monday – Saturday: 9:30 AM – 4:00 PM (Edit as needed)": "ಸೋಮವಾರ – ಶನಿವಾರ: ಬೆಳಿಗ್ಗೆ 9:30 – ಸಂಜೆ 4:00",
    "[Add UDISE Code]": "[UDISE ಕೋಡ್ ಸೇರಿಸಿ]",
    "[Add School Phone Number]": "[ಶಾಲಾ ದೂರವಾಣಿ ಸಂಖ್ಯೆ ಸೇರಿಸಿ]",
    "[Add School Email Address]": "[ಶಾಲಾ ಇಮೇಲ್ ವಿಳಾಸ ಸೇರಿಸಿ]",
    "Parent / Student / Visitor Name": "ಪೋಷಕರು / ವಿದ್ಯಾರ್ಥಿ / ಸಂದರ್ಶಕರ ಹೆಸರು",
    "Optional": "ಐಚ್ಛಿಕ",
    "e.g., Admission Inquiry / TC Request": "ಉದಾ: ಪ್ರವೇಶ ವಿಚಾರಣೆ / TC ಕೋರಿಕೆ",
    "Write your question or message...": "ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಅಥವಾ ಸಂದೇಶವನ್ನು ಇಲ್ಲಿ ಬರೆಯಿರಿ...",
    "Search notices...": "ಸೂಚನೆಗಳನ್ನು ಹುಡುಕಿ...",
    "All": "ಎಲ್ಲಾ",
    "Department Name": "ವಿಭಾಗದ ಹೆಸರು",
    "Loading labs & simulations...": "ಪ್ರಯೋಗಾಲಯಗಳು ಲೋಡ್ ಆಗುತ್ತಿವೆ...",
    "/ Notices": "/ ಸೂಚನೆಗಳು",
    "Notices & Circulars": "ಸೂಚನೆಗಳು ಮತ್ತು ಸುತ್ತೋಲೆಗಳು",
    "Official school announcements, examination updates, holiday alerts, and downloadable circulars.": "ಅಧಿಕೃತ ಶಾಲಾ ಪ್ರಕಟಣೆಗಳು, ಪರೀಕ್ಷಾ ಮಾಹಿತಿ, ರಜಾ ಸೂಚನೆಗಳು ಮತ್ತು ಡೌನ್‌ಲೋಡ್ ಸುತ್ತೋಲೆಗಳು.",
    "Loading...": "ಲೋಡ್ ಆಗುತ್ತಿದೆ...",
    "Print This Page": "ಈ ಪುಟವನ್ನು ಮುದ್ರಿಸಿ",
    "Important School Announcement": "ಮುಖ್ಯ ಶಾಲಾ ಪ್ರಕಟಣೆ",
    "Explore Physics, Chemistry, Biology, ATL Electronics, Computer Lab, AI Lab, Maths Lab, and SVYM Digital Classroom — right from any phone, tablet, or computer.": "ಭೌತಶಾಸ್ತ್ರ, ರಸಾಯನಶಾಸ್ತ್ರ, ಜೀವಶಾಸ್ತ್ರ, ATL ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್, ಕಂಪ್ಯೂಟರ್, AI, ಗಣಿತ ಮತ್ತು SVYM ಡಿಜಿಟಲ್ ತರಗತಿಯನ್ನು ಯಾವುದೇ ಫೋನ್, ಟ್ಯಾಬ್ಲೆಟ್ ಅಥವಾ ಕಂಪ್ಯೂಟರ್‌ನಿಂದ ಅನ್ವೇಷಿಸಿ.",
    "Swami Vivekananda Youth Movement (SVYM) Digital Classroom brings interactive multimedia lessons, science visualizations, and smart-board teaching to students of Classes 6–10.": "ಸ್ವಾಮಿ ವಿವೇಕಾನಂದ ಯೂತ್ ಮೂವ್‌ಮೆಂಟ್ (SVYM) ಡಿಜಿಟಲ್ ತರಗತಿಯು 6–10ನೇ ತರಗತಿಯ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಸ್ಮಾರ್ಟ್ ಬೋರ್ಡ್ ಪಾಠಗಳು ಮತ್ತು ದೃಶ್ಯ ವಿಜ್ಞಾನ-ಗಣಿತ ಕಲಿಕೆಯನ್ನು ತರುತ್ತದೆ.",
    "Achievements": "ಸಾಧನೆಗಳು",
    "Achievements & Honors": "ಸಾಧನೆಗಳು ಮತ್ತು ಗೌರವಗಳು",
    "All Achievements": "ಎಲ್ಲಾ ಸಾಧನೆಗಳು",
    "View All Achievements →": "ಎಲ್ಲಾ ಸಾಧನೆಗಳನ್ನು ನೋಡಿ →",
    "Total Achievements": "ಒಟ್ಟು ಸಾಧನೆಗಳು",
    "Academic & STEM": "ಶೈಕ್ಷಣಿಕ ಮತ್ತು ಸ್ಟೆಮ್",
    "Sports & Culture": "ಕ್ರೀಡೆ ಮತ್ತು ಸಂಸ್ಕೃತಿ",
    "School Established": "ಶಾಲೆ ಸ್ಥಾಪನೆ",
    "STEM & ATL": "ಸ್ಟೆಮ್ ಮತ್ತು ಎಟಿಎಲ್",
    "Sports": "ಕ್ರೀಡೆ",
    "Culture & Arts": "ಸಂಸ್ಕೃತಿ ಮತ್ತು ಕಲೆ",
    "School Award": "ಶಾಲಾ ಪ್ರಶಸ್ತಿ",
    "Journey Since 2011": "2011 ರಿಂದ ನಮ್ಮ ಪಯಣ",
    "View SSLC Results →": "ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಫಲಿತಾಂಶ ನೋಡಿ →",
    // V24 Complete Page & Database Kannada Coverage
    "Pride of Our Campus • Est. 2011": "ನಮ್ಮ ಕ್ಯಾಂಪಸ್‌ನ ಹೆಮ್ಮೆ • ಸ್ಥಾಪನೆ 2011",
    "Celebrating academic excellence, Atal Tinkering Lab (ATL) robotics & STEM innovations, district & state sports championships, cultural honors, and institutional milestones.": "ಶೈಕ್ಷಣಿಕ ಶ್ರೇಷ್ಠತೆ, ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್ (ಎಟಿಎಲ್) ರೊಬೊಟಿಕ್ಸ್ ಮತ್ತು ಸ್ಟೆಮ್ ನಾವೀನ್ಯತೆ, ಜಿಲ್ಲಾ ಹಾಗೂ ರಾಜ್ಯ ಮಟ್ಟದ ಕ್ರೀಡಾ ಚಾಂಪಿಯನ್‌ಶಿಪ್‌ಗಳು, ಸಾಂಸ್ಕೃತಿಕ ಗೌರವಗಳು ಮತ್ತು ಶಾಲೆಯ ಮೈಲಿಗಲ್ಲುಗಳನ್ನು ಸಂಭ್ರಮಿಸುತ್ತಿದ್ದೇವೆ.",
    "Yearly Achievements & Growth Roadmap": "ವಾರ್ಷಿಕ ಸಾಧನೆಗಳು ಮತ್ತು ಬೆಳವಣಿಗೆಯ ಮಾರ್ಗಸೂಚಿ",
    "Established in 2011 • Our mission, vision, yearly achievements roadmap, and commitment to holistic government education.": "2011 ರಲ್ಲಿ ಸ್ಥಾಪಿತ • ನಮ್ಮ ಧ್ಯೇಯ, ದೃಷ್ಟಿಕೋನ, ವಾರ್ಷಿಕ ಸಾಧನೆಗಳ ಮಾರ್ಗಸೂಚಿ ಮತ್ತು ಸಮಗ್ರ ಸರ್ಕಾರಿ ಶಿಕ್ಷಣದ ಬದ್ಧತೆ.",
    "Student Support & Government Schemes": "ವಿದ್ಯಾರ್ಥಿ ಬೆಂಬಲ ಮತ್ತು ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು",
    "Empowering every child with 100% free textbooks, shoes & socks, uniforms, Ksheera Bhagya hot milk, egg & banana nutrition, daily PM POSHAN mid-day meals, and safe residential hostels for girls and boys.": "ಪ್ರತಿ ಮಗುವಿಗೂ 100% ಉಚಿತ ಪಠ್ಯಪುಸ್ತಕಗಳು, ಶೂ ಮತ್ತು ಸಾಕ್ಸ್, ಸಮವಸ್ತ್ರ, ಕ್ಷೀರ ಭಾಗ್ಯ ಬಿಸಿ ಹಾಲು, ಮೊಟ್ಟೆ ಮತ್ತು ಬಾಳೆಹಣ್ಣು ಪೌಷ್ಟಿಕ ಆಹಾರ, ದೈನಂದಿನ ಪಿಎಂ ಪೋಷಣ್ ಬಿಸಿಯೂಟ ಹಾಗೂ ಬಾಲಕಿಯರು ಮತ್ತು ಬಾಲಕರಿಗೆ ಸುರಕ್ಷಿತ ವಸತಿ ನಿಲಯಗಳ ಸೌಲಭ್ಯ.",
    "Free textbooks, shoes & socks, uniforms, Ksheera Bhagya hot milk, egg & banana nutrition, and daily PM POSHAN mid-day meals for every student.": "ಪ್ರತಿ ವಿದ್ಯಾರ್ಥಿಗೂ ಉಚಿತ ಪಠ್ಯಪುಸ್ತಕಗಳು, ಶೂ ಮತ್ತು ಸಾಕ್ಸ್, ಸಮವಸ್ತ್ರ, ಕ್ಷೀರ ಭಾಗ್ಯ ಬಿಸಿ ಹಾಲು, ಮೊಟ್ಟೆ ಮತ್ತು ಬಾಳೆಹಣ್ಣು ಹಾಗೂ ದೈನಂದಿನ ಪಿಎಂ ಪೋಷಣ್ ಬಿಸಿಯೂಟ.",
    "Experience a safe, disciplined, and supportive residential environment with dedicated wardens, nutritious meals, and structured study hours.": "ಸಮರ್ಪಿತ ವಾರ್ಡನ್‌ಗಳು, ಪೌಷ್ಟಿಕ ಊಟ ಮತ್ತು ವ್ಯವಸ್ಥಿತ ಅಧ್ಯಯನ ವೇಳಾಪಟ್ಟಿಯೊಂದಿಗೆ ಸುರಕ್ಷಿತ, ಶಿಸ್ತುಬದ್ಧ ಮತ್ತು ಪೂರಕ ವಸತಿ ಪರಿಸರವನ್ನು ಅನುಭವಿಸಿ.",
    "Academic Track Record": "ಶೈಕ್ಷಣಿಕ ಸಾಧನೆಯ ದಾಖಲೆ",
    "Year-wise Class 10 SSLC board examination track record and current class-wise student enrollment across Classes 6 to 10.": "ವರ್ಷವಾರು 10ನೇ ತರಗತಿ ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಬೋರ್ಡ್ ಪರೀಕ್ಷೆಯ ಸಾಧನೆ ಮತ್ತು 6 ರಿಂದ 10ನೇ ತರಗತಿಯ ಪ್ರಸ್ತುತ ವಿದ್ಯಾರ್ಥಿಗಳ ದಾಖಲಾತಿ ವಿವರ.",
    "Consistent academic excellence achieved through dedicated faculty guidance, smart digital classes, and structured revision.": "ಸಮರ್ಪಿತ ಶಿಕ್ಷಕರ ಮಾರ್ಗದರ್ಶನ, ಸ್ಮಾರ್ಟ್ ಡಿಜಿಟಲ್ ತರಗತಿಗಳು ಮತ್ತು ವ್ಯವಸ್ಥಿತ ಪುನರಾವರ್ತನೆಯ ಮೂಲಕ ನಿರಂತರ ಶೈಕ್ಷಣಿಕ ಶ್ರೇಷ್ಠತೆ.",
    "Transparent class-wise and gender-wise enrollment breakdown across all sections.": "ಎಲ್ಲಾ ವಿಭಾಗಗಳಲ್ಲಿ ತರಗತಿವಾರು ಮತ್ತು ಲಿಂಗವಾರು ವಿದ್ಯಾರ್ಥಿ ದಾಖಲಾತಿಯ ಪಾರದರ್ಶಕ ವಿವರ.",
    "Explore →": "ವೀಕ್ಷಿಸಿ →",
    "Department": "ವಿಭಾಗ",
    "Page": "ಪುಟ",
    "/ Contact": "/ ಸಂಪರ್ಕ",
    "Search by teacher name, subject, or department...": "ಶಿಕ್ಷಕರ ಹೆಸರು, ವಿಷಯ ಅಥವಾ ವಿಭಾಗದ ಮೂಲಕ ಹುಡುಕಿ...",
    "Back to Top": "ಮೇಲಕ್ಕೆ ಹೋಗಿ",
    "Share Page": "ಪುಟ ಹಂಚಿಕೊಳ್ಳಿ",
    "Quick Contact": "ತ್ವರಿತ ಸಂಪರ್ಕ",
    "School Office Open": "ಶಾಲಾ ಕಚೇರಿ ತೆರೆದಿದೆ",
    "School Office Closed": "ಶಾಲಾ ಕಚೇರಿ ಮುಚ್ಚಿದೆ",
    "Every Academic Year": "ಪ್ರತಿ ಶೈಕ್ಷಣಿಕ ವರ್ಷ",
    "Complete sets of Karnataka State syllabus textbooks and exercise notebooks are distributed free of cost to every student from Classes 6 to 10 at the start of the academic year.": "ಶೈಕ್ಷಣಿಕ ವರ್ಷದ ಆರಂಭದಲ್ಲಿ 6 ರಿಂದ 10ನೇ ತರಗತಿಯ ಪ್ರತಿ ವಿದ್ಯಾರ್ಥಿಗೂ ಕರ್ನಾಟಕ ರಾಜ್ಯ ಪಠ್ಯಕ್ರಮದ ಪಠ್ಯಪುಸ್ತಕಗಳು ಮತ್ತು ನೋಟ್‌ಬುಕ್‌ಗಳನ್ನು ಸಂಪೂರ್ಣ ಉಚಿತವಾಗಿ ವಿತರಿಸಲಾಗುತ್ತದೆ.",
    "100% Free State Textbooks": "100% ಉಚಿತ ರಾಜ್ಯ ಪಠ್ಯಪುಸ್ತಕಗಳು",
    "Subject Workbooks": "ವಿಷಯದ ಅಭ್ಯಾಸ ಪುಸ್ತಕಗಳು",
    "Timely Distribution at Reopening": "ಶಾಲೆ ಪ್ರಾರಂಭದಲ್ಲಿ ಸಮಯಕ್ಕೆ ಸರಿಯಾಗಿ ವಿತರಣೆ",
    "Annual Distribution": "ವಾರ್ಷಿಕ ವಿತರಣೆ",
    "Durable, comfortable school shoes and pairs of socks are provided free to all enrolled students under the Vidya Vikas / Karnataka Government student welfare initiative.": "ವಿದ್ಯಾ ವಿಕಾಸ / ಕರ್ನಾಟಕ ಸರ್ಕಾರದ ವಿದ್ಯಾರ್ಥಿ ಕಲ್ಯಾಣ ಯೋಜನೆಯಡಿ ದಾಖಲಾದ ಎಲ್ಲಾ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಬಾಳಿಕೆ ಬರುವ, ಆರಾಮದಾಯಕ ಶಾಲಾ ಶೂ ಮತ್ತು ಸಾಕ್ಸ್‌ಗಳನ್ನು ಉಚಿತವಾಗಿ ನೀಡಲಾಗುತ್ತದೆ.",
    "Sized for Every Student": "ಪ್ರತಿ ವಿದ್ಯಾರ್ಥಿಗೆ ಸೂಕ್ತ ಅಳತೆ",
    "Durable Everyday Footwear": "ಬಾಳಿಕೆ ಬರುವ ದೈನಂದಿನ ಪಾದರಕ್ಷೆ",
    "Includes Matching Socks": "ಹೊಂದಾಣಿಕೆಯ ಸಾಕ್ಸ್ ಒಳಗೊಂಡಿದೆ",
    "2 Sets Per Year": "ವರ್ಷಕ್ಕೆ 2 ಜತೆ",
    "Neatly tailored government school uniforms are supplied free to every boy and girl, promoting equality, discipline, and pride across the campus.": "ಕ್ಯಾಂಪಸ್‌ನಲ್ಲಿ ಸಮಾನತೆ, ಶಿಸ್ತು ಮತ್ತು ಹೆಮ್ಮೆಯನ್ನು ಬೆಳೆಸಲು ಪ್ರತಿ ಬಾಲಕ ಮತ್ತು ಬಾಲಕಿಗೆ ಅಚ್ಚುಕಟ್ಟಾದ ಸರ್ಕಾರಿ ಶಾಲಾ ಸಮವಸ್ತ್ರಗಳನ್ನು ಉಚಿತವಾಗಿ ನೀಡಲಾಗುತ್ತದೆ.",
    "Two Complete Uniform Sets": "ಎರಡು ಸಂಪೂರ್ಣ ಸಮವಸ್ತ್ರ ಜತೆಗಳು",
    "Equal Campus Identity": "ಸಮಾನ ಕ್ಯಾಂಪಸ್ ಗುರುತು",
    "Quality Breathable Fabric": "ಉತ್ತಮ ಗುಣಮಟ್ಟದ ಆರಾಮದಾಯಕ ಬಟ್ಟೆ",
    "5 Days a Week": "ವಾರದಲ್ಲಿ 5 ದಿನಗಳು",
    "Under Karnataka's flagship Ksheera Bhagya scheme, warm, nutritious milk is served to students to support healthy bone growth, immunity, and active classroom focus.": "ಕರ್ನಾಟಕದ ಪ್ರಮುಖ ಕ್ಷೀರ ಭಾಗ್ಯ ಯೋಜನೆಯಡಿ, ವಿದ್ಯಾರ್ಥಿಗಳ ಆರೋಗ್ಯಕರ ಬೆಳವಣಿಗೆ, ರೋಗನಿರೋಧಕ ಶಕ್ತಿ ಮತ್ತು ತರಗತಿಯ ಏಕಾಗ್ರತೆಗಾಗಿ ಬಿಸಿ ಮತ್ತು ಪೌಷ್ಟಿಕ ಹಾಲನ್ನು ನೀಡಲಾಗುತ್ತದೆ.",
    "Freshly Prepared Warm Milk": "ತಾಜಾ ತಯಾರಿಸಿದ ಬಿಸಿ ಹಾಲು",
    "Hygienic Serving Utensils": "ಸ್ವಚ್ಛ ವಿತರಣಾ ಪಾತ್ರೆಗಳು",
    "Boosts Daily Nutrition": "ದೈನಂದಿನ ಪೌಷ್ಟಿಕಾಂಶ ಹೆಚ್ಚಿಸುತ್ತದೆ",
    "Weekly Nutrition": "ವಾರದ ಪೌಷ್ಟಿಕಾಂಶ",
    "Boiled eggs (or ripe bananas / chikki for vegetarian students) are distributed regularly to combat malnutrition and provide essential protein, vitamins, and energy.": "ಅಪೌಷ್ಟಿಕತೆ ನಿವಾರಿಸಲು ಮತ್ತು ಅಗತ್ಯ ಪ್ರೋಟೀನ್, ವಿಟಮಿನ್ ಹಾಗೂ ಶಕ್ತಿಯನ್ನು ನೀಡಲು ಬೇಯಿಸಿದ ಮೊಟ್ಟೆಗಳನ್ನು (ಸಸ್ಯಾಹಾರಿ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಬಾಳೆಹಣ್ಣು / ಚಿಕ್ಕಿ) ನಿಯಮಿತವಾಗಿ ವಿತರಿಸಲಾಗುತ್ತದೆ.",
    "Boiled Eggs for Protein": "ಪ್ರೋಟೀನ್‌ಗಾಗಿ ಬೇಯಿಸಿದ ಮೊಟ್ಟೆ",
    "Banana / Chikki Option": "ಬಾಳೆಹಣ್ಣು / ಚಿಕ್ಕಿ ಆಯ್ಕೆ",
    "Balanced Student Health": "ಸಮತೋಲಿತ ವಿದ್ಯಾರ್ಥಿ ಆರೋಗ್ಯ",
    "Daily Hot Lunch": "ದೈನಂದಿನ ಬಿಸಿ ಊಟ",
    "Fresh, wholesome, hygienically cooked hot mid-day meals (rice, sambar, vegetable pulao, and seasonal specials) are served daily to every student on campus.": "ಕ್ಯಾಂಪಸ್‌ನಲ್ಲಿರುವ ಪ್ರತಿ ವಿದ್ಯಾರ್ಥಿಗೆ ಪ್ರತಿದಿನ ತಾಜಾ, ಪೌಷ್ಟಿಕ ಮತ್ತು ಸ್ವಚ್ಛವಾಗಿ ಬೇಯಿಸಿದ ಬಿಸಿ ಮಧ್ಯಾಹ್ನದ ಊಟವನ್ನು (ಅನ್ನ, ಸಾಂಬಾರ್, ತರಕಾರಿ ಪಲಾವ್) ಬಡಿಸಲಾಗುತ್ತದೆ.",
    "Freshly Cooked Daily": "ಪ್ರತಿದಿನ ತಾಜಾ ತಯಾರಿಕೆ",
    "Hygienic Kitchen Standards": "ಸ್ವಚ್ಛ ಅಡುಗೆಮನೆ ಮಾನದಂಡ",
    "Balanced Nutritional Menu": "ಸಮತೋಲಿತ ಪೌಷ್ಟಿಕ ಆಹಾರ ಪಟ್ಟಿ",
    "Safe, comfortable, and supportive residential hostel for girl students with full-time female warden, round-the-clock security, hygienic dining, and peaceful study environment.": "ಪೂರ್ಣಕಾಲಿಕ ಮಹಿಳಾ ವಾರ್ಡನ್, 24x7 ಭದ್ರತೆ, ಸ್ವಚ್ಛ ಭೋಜನಾಲಯ ಮತ್ತು ಶಾಂತ ಅಧ್ಯಯನ ಪರಿಸರದೊಂದಿಗೆ ಬಾಲಕಿಯರಿಗಾಗಿ ಸುರಕ್ಷಿತ ಮತ್ತು ಆರಾಮದಾಯಕ ವಸತಿ ನಿಲಯ.",
    "Well-maintained residential hostel for boys offering disciplined daily routines, warden supervision, nutritious meals, dedicated study halls, and clean dormitories.": "ಶಿಸ್ತುಬದ್ಧ ದೈನಂದಿನ ದಿನಚರಿ, ವಾರ್ಡನ್ ಮೇಲ್ವಿಚಾರಣೆ, ಪೌಷ್ಟಿಕ ಊಟ, ಪ್ರತ್ಯೇಕ ಅಧ್ಯಯನ ಕೊಠಡಿ ಮತ್ತು ಸ್ವಚ್ಛ ವಸತಿ ಸೌಲಭ್ಯವಿರುವ ಬಾಲಕರ ವಸತಿ ನಿಲಯ.",
    "RO Drinking Water & Clean Campus": "ಆರ್‌ಒ ಶುದ್ಧ ಕುಡಿಯುವ ನೀರು ಮತ್ತು ಸ್ವಚ್ಛ ಕ್ಯಾಂಪಸ್",
    "Smart Classrooms & Atal Tinkering Lab": "ಸ್ಮಾರ್ಟ್ ತರಗತಿಗಳು ಮತ್ತು ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್",
    "District Level Science & ATL Innovation Award": "ಜಿಲ್ಲಾ ಮಟ್ಟದ ವಿಜ್ಞಾನ ಮತ್ತು ಎಟಿಎಲ್ ನಾವೀನ್ಯತೆ ಪ್ರಶಸ್ತಿ",
    "Class 9 & 10 ATL Team": "9 ಮತ್ತು 10ನೇ ತರಗತಿ ಎಟಿಎಲ್ ತಂಡ",
    "Recognized at the Chamarajanagar District Science Exhibition for smart IoT safety and agricultural automation prototypes built in our Atal Tinkering Lab.": "ನಮ್ಮ ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್‌ನಲ್ಲಿ ನಿರ್ಮಿಸಿದ ಸ್ಮಾರ್ಟ್ ಐಒಟಿ ಸುರಕ್ಷತೆ ಮತ್ತು ಕೃಷಿ ಸ್ವಯಂಚಾಲಿತ ಮಾದರಿಗಳಿಗಾಗಿ ಚಾಮರಾಜನಗರ ಜಿಲ್ಲಾ ವಿಜ್ಞಾನ ವಸ್ತುಪ್ರದರ್ಶನದಲ್ಲಿ ಪ್ರಶಸ್ತಿ.",
    "Consistent Excellence in SSLC Board Examinations": "ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಬೋರ್ಡ್ ಪರೀಕ್ಷೆಗಳಲ್ಲಿ ನಿರಂತರ ಶ್ರೇಷ್ಠತೆ",
    "SSLC Batch": "ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ತಂಡ",
    "Strong pass percentage and distinction awards earned through dedicated faculty mentorship, SVYM digital lessons, and structured revision tests.": "ಸಮರ್ಪಿತ ಶಿಕ್ಷಕರ ಮಾರ್ಗದರ್ಶನ, ಎಸ್‌ವಿವೈಎಂ ಡಿಜಿಟಲ್ ಪಾಠಗಳು ಮತ್ತು ವ್ಯವಸ್ಥಿತ ಪುನರಾವರ್ತನೆ ಪರೀಕ್ಷೆಗಳ ಮೂಲಕ ಉತ್ತಮ ಉತ್ತೀರ್ಣ ಶೇಕಡಾವಾರು ಮತ್ತು ಉನ್ನತ ಶ್ರೇಣಿ.",
    "Taluk Level Athletics & Sports Honours": "ತಾಲೂಕು ಮಟ್ಟದ ಅಥ್ಲೆಟಿಕ್ಸ್ ಮತ್ತು ಕ್ರೀಡಾ ಗೌರವಗಳು",
    "School Athletics Squad": "ಶಾಲಾ ಅಥ್ಲೆಟಿಕ್ಸ್ ತಂಡ",
    "Medals in track events, kho-kho, and kabaddi at the Chamarajanagar Taluk Inter-School Sports Meet.": "ಚಾಮರಾಜನಗರ ತಾಲೂಕು ಅಂತರ-ಶಾಲಾ ಕ್ರೀಡಾಕೂಟದಲ್ಲಿ ಓಟದ ಸ್ಪರ್ಧೆ, ಖೋ-ಖೋ ಮತ್ತು ಕಬಡ್ಡಿಯಲ್ಲಿ ಪದಕಗಳು.",
    "Pratibha Karanji & Kannada Sahitya Recognition": "ಪ್ರತಿಭಾ ಕಾರಂಜಿ ಮತ್ತು ಕನ್ನಡ ಸಾಹಿತ್ಯ ಗೌರವ",
    "Cultural & Literary Team": "ಸಾಂಸ್ಕೃತಿಕ ಮತ್ತು ಸಾಹಿತ್ಯ ತಂಡ",
    "Top prizes in Pratibha Karanji folk singing, debate, elocution, and Kannada creative writing competitions.": "ಪ್ರತಿಭಾ ಕಾರಂಜಿ ಜಾನಪದ ಗಾಯನ, ಚರ್ಚೆ, ಭಾಷಣ ಮತ್ತು ಕನ್ನಡ ಸೃಜನಶೀಲ ಬರವಣಿಗೆ ಸ್ಪರ್ಧೆಗಳಲ್ಲಿ ಪ್ರಥಮ ಬಹುಮಾನಗಳು.",
    "Established": "ಸ್ಥಾಪನೆ",
    "Infrastructure": "ಮೂಲಸೌಕರ್ಯ",
    "Digital": "ಡಿಜಿಟಲ್",
    "National Recognition": "ರಾಷ್ಟ್ರೀಯ ಮನ್ನಣೆ",
    "Innovation": "ನಾವೀನ್ಯತೆ",
    "Excellence": "ಶ್ರೇಷ್ಠತೆ",
    "Milestone": "ಮೈಲಿಗಲ್ಲು",
    "Established in 2011 at Mallayyanapura, Chamarajanagar Taluk as a model government English-medium residential/day school serving Classes 6 to 10.": "6 ರಿಂದ 10ನೇ ತರಗತಿಗಳಿಗೆ ಮಾದರಿ ಸರ್ಕಾರಿ ಇಂಗ್ಲಿಷ್ ಮಾಧ್ಯಮ ವಸತಿ/ದೈನಂದಿನ ಶಾಲೆಯಾಗಿ 2011 ರಲ್ಲಿ ಚಾಮರಾಜನಗರ ತಾಲೂಕಿನ ಮಲ್ಲಯ್ಯನಪುರದಲ್ಲಿ ಸ್ಥಾಪಿಸಲಾಯಿತು.",
    "First SSLC Batch & Strong Academic Footing": "ಮೊದಲ ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಬ್ಯಾಚ್ ಮತ್ತು ಬಲವಾದ ಶೈಕ್ಷಣಿಕ ಅಡಿಪಾಯ",
    "Graduated our early SSLC batches with strong pass percentages and district-level recognition for rural student excellence.": "ಗ್ರಾಮೀಣ ವಿದ್ಯಾರ್ಥಿಗಳ ಶ್ರೇಷ್ಠತೆಗಾಗಿ ಜಿಲ್ಲಾ ಮಟ್ಟದ ಮನ್ನಣೆ ಮತ್ತು ಉತ್ತಮ ಉತ್ತೀರ್ಣ ಶೇಕಡಾವಾರಿನೊಂದಿಗೆ ನಮ್ಮ ಆರಂಭಿಕ ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ತಂಡಗಳು ಉತ್ತೀರ್ಣವಾದವು.",
    "Expansion of Science Labs, Library & Sports Grounds": "ವಿಜ್ಞಾನ ಪ್ರಯೋಗಾಲಯ, ಗ್ರಂಥಾಲಯ ಮತ್ತು ಕ್ರೀಡಾಂಗಣಗಳ ವಿಸ್ತರಣೆ",
    "Strengthened dedicated Physics, Chemistry, Biology laboratories, school library, and active taluk-level sports participation.": "ಪ್ರತ್ಯೇಕ ಭೌತಶಾಸ್ತ್ರ, ರಸಾಯನಶಾಸ್ತ್ರ, ಜೀವಶಾಸ್ತ್ರ ಪ್ರಯೋಗಾಲಯಗಳು, ಶಾಲಾ ಗ್ರಂಥಾಲಯ ಮತ್ತು ತಾಲೂಕು ಮಟ್ಟದ ಕ್ರೀಡಾ ಭಾಗವಹಿಸುವಿಕೆಯನ್ನು ಬಲಪಡಿಸಲಾಯಿತು.",
    "Digital Continuity & Smart Learning Adoption": "ಡಿಜಿಟಲ್ ಶಿಕ್ಷಣ ಮತ್ತು ಸ್ಮಾರ್ಟ್ ಕಲಿಕೆಯ ಅಳವಡಿಕೆ",
    "Introduced digital learning resources, smart classroom modules, and student eco & cultural club initiatives across Classes 6–10.": "6 ರಿಂದ 10ನೇ ತರಗತಿಗಳಲ್ಲಿ ಡಿಜಿಟಲ್ ಕಲಿಕಾ ಸಂಪನ್ಮೂಲಗಳು, ಸ್ಮಾರ್ಟ್ ತರಗತಿ ಘಟಕಗಳು ಮತ್ತು ವಿದ್ಯಾರ್ಥಿ ಪರಿಸರ ಹಾಗೂ ಸಾಂಸ್ಕೃತಿಕ ಕ್ಲಬ್‌ಗಳನ್ನು ಪ್ರಾರಂಭಿಸಲಾಯಿತು.",
    "Upgraded under the PM SHRI (PM Schools for Rising India) initiative with holistic NEP-aligned pedagogy, green campus drives, and modern labs.": "ಸಮಗ್ರ ಎನ್‌ಇಪಿ ಆಧಾರಿತ ಬೋಧನೆ, ಹಸಿರು ಕ್ಯಾಂಪಸ್ ಅಭಿಯಾನ ಮತ್ತು ಆಧುನಿಕ ಪ್ರಯೋಗಾಲಯಗಳೊಂದಿಗೆ ಪಿಎಂ ಶ್ರೀ ಯೋಜನೆಯಡಿ ಮೇಲ್ದರ್ಜೆಗೇರಿಸಲಾಯಿತು.",
    "Launched hands-on Robotics, IoT, 3D printing, and SVYM Digital Classroom smart-board learning for experiential STEM readiness.": "ಪ್ರಾಯೋಗಿಕ ಸ್ಟೆಮ್ ಸಿದ್ಧತೆಗಾಗಿ ರೊಬೊಟಿಕ್ಸ್, ಐಒಟಿ, 3D ಪ್ರಿಂಟಿಂಗ್ ಮತ್ತು ಎಸ್‌ವಿವೈಎಂ ಡಿಜಿಟಲ್ ತರಗತಿ ಸ್ಮಾರ್ಟ್-ಬೋರ್ಡ್ ಕಲಿಕೆಯನ್ನು ಪ್ರಾರಂಭಿಸಲಾಯಿತು.",
    "District STEM Awards, 97.6% SSLC & Digital Campus Portal": "ಜಿಲ್ಲಾ ಸ್ಟೆಮ್ ಪ್ರಶಸ್ತಿಗಳು, 97.6% ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಮತ್ತು ಡಿಜಿಟಲ್ ಕ್ಯಾಂಪಸ್ ಪೋರ್ಟಲ್",
    "Achieved top district science exhibition honors, consistent SSLC distinctions, complete student welfare & hostel care, and launched our bilingual school portal.": "ಜಿಲ್ಲಾ ವಿಜ್ಞಾನ ಪ್ರದರ್ಶನದಲ್ಲಿ ಉನ್ನತ ಗೌರವ, ನಿರಂತರ ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಉನ್ನತ ಶ್ರೇಣಿ, ಸಂಪೂರ್ಣ ವಿದ್ಯಾರ್ಥಿ ಕಲ್ಯಾಣ ಹಾಗೂ ವಸತಿ ನಿಲಯ ಸೌಲಭ್ಯ ಮತ್ತು ದ್ವಿಭಾಷಾ ಶಾಲಾ ಪೋರ್ಟಲ್ ಆರಂಭ.",
    "Environment & Science": "ಪರಿಸರ ಮತ್ತು ವಿಜ್ಞಾನ",
    "Language & Culture": "ಭಾಷೆ ಮತ್ತು ಸಂಸ್ಕೃತಿ",
    "STEM & Innovation": "ಸ್ಟೆಮ್ ಮತ್ತು ನಾವೀನ್ಯತೆ",
    "Sports & Health": "ಕ್ರೀಡೆ ಮತ್ತು ಆರೋಗ್ಯ",
    "Language Pride, Literature & Cultural Heritage": "ಭಾಷಾಭಿಮಾನ, ಸಾಹಿತ್ಯ ಮತ್ತು ಸಾಂಸ್ಕೃತಿಕ ಪರಂಪರೆ",
    "Tinkering, Coding, IoT & 3D Prototyping": "ಟಿಂಕರಿಂಗ್, ಕೋಡಿಂಗ್, ಐಒಟಿ ಮತ್ತು 3D ಮಾದರಿ",
    "Fitness, Team Spirit & Daily Yoga": "ಆರೋಗ್ಯ, ತಂಡದ ಮನೋಭಾವ ಮತ್ತು ದೈನಂದಿನ ಯೋಗ",
    "ATL Robotics & Innovation Club": "ಎಟಿಎಲ್ ರೊಬೊಟಿಕ್ಸ್ ಮತ್ತು ನಾವೀನ್ಯತೆ ಕ್ಲಬ್",
    "Sports, Yoga & Wellness Club": "ಕ್ರೀಡೆ, ಯೋಗ ಮತ್ತು ಆರೋಗ್ಯ ಕ್ಲಬ್",
    "Every Saturday • 2:30 PM": "ಪ್ರತಿ ಶನಿವಾರ • ಮಧ್ಯಾಹ್ನ 2:30",
    "Every Friday • 3:00 PM": "ಪ್ರತಿ ಶುಕ್ರವಾರ • ಮಧ್ಯಾಹ್ನ 3:00",
    "Tue & Thu • 3:30 PM": "ಮಂಗಳ ಮತ್ತು ಗುರು • ಮಧ್ಯಾಹ್ನ 3:30",
    "Morning & Evening Practice": "ಬೆಳಿಗ್ಗೆ ಮತ್ತು ಸಂಜೆ ಅಭ್ಯಾಸ",
    "Tree Plantation Drives": "ಸಸಿ ನೆಡುವ ಅಭಿಯಾನ",
    "Compost Pits": "ಗೊಬ್ಬರ ಗುಂಡಿಗಳು",
    "Energy Audits": "ಶಕ್ತಿ ಉಳಿತಾಯ ತಪಾಸಣೆ",
    "National Science Day": "ರಾಷ್ಟ್ರೀಯ ವಿಜ್ಞಾನ ದಿನ",
    "Poetry & Essay Contests": "ಕವಿತೆ ಮತ್ತು ಪ್ರಬಂಧ ಸ್ಪರ್ಧೆಗಳು",
    "Kannada Rajyotsava": "ಕನ್ನಡ ರಾಜ್ಯೋತ್ಸವ",
    "Folk Arts": "ಜಾನಪದ ಕಲೆಗಳು",
    "Reading Circle": "ವಾಚನ ಬಳಗ",
    "Arduino & ESP32 Projects": "ಆರ್ಡುನೊ ಮತ್ತು ಇಎಸ್‌ಪಿ32 ಯೋಜನೆಗಳು",
    "3D Design": "3D ವಿನ್ಯಾಸ",
    "Science Fairs": "ವಿಜ್ಞಾನ ಮೇಳಗಳು",
    "School Innovation Council": "ಶಾಲಾ ನಾವೀನ್ಯತೆ ಮಂಡಳಿ",
    "Athletics & Relay": "ಅಥ್ಲೆಟಿಕ್ಸ್ ಮತ್ತು ರಿಲೇ",
    "Kabaddi & Kho-Kho": "ಕಬಡ್ಡಿ ಮತ್ತು ಖೋ-ಖೋ",
    "Morning Yoga": "ಬೆಳಗಿನ ಯೋಗ",
    "Taluk Sports Meet": "ತಾಲೂಕು ಕ್ರೀಡಾಕೂಟ",
    "Inspired by Sir C.V. Raman, the Eco Club leads campus tree plantation drives, waste segregation, energy conservation, rainwater awareness, and science exhibitions.": "ಸರ್ ಸಿ.ವಿ. ರಾಮನ್ ಅವರಿಂದ ಪ್ರೇರಿತವಾದ ಇಕೋ ಕ್ಲಬ್ ಕ್ಯಾಂಪಸ್‌ನಲ್ಲಿ ಸಸಿ ನೆಡುವಿಕೆ, ತ್ಯಾಜ್ಯ ವಿಂಗಡಣೆ, ಶಕ್ತಿ ಉಳಿತಾಯ, ಮಳೆನೀರು ಕೊಯ್ಲು ಜಾಗೃತಿ ಮತ್ತು ವಿಜ್ಞಾನ ಪ್ರದರ್ಶನಗಳನ್ನು ನಡೆಸುತ್ತದೆ.",
    "Celebrates Karnataka's rich literary heritage through Kannada Rajyotsava programs, poetry recitations, folk songs, essay writing, and wall magazines.": "ಕನ್ನಡ ರಾಜ್ಯೋತ್ಸವ ಕಾರ್ಯಕ್ರಮಗಳು, ಕವನ ವಾಚನ, ಜಾನಪದ ಗೀತೆಗಳು, ಪ್ರಬಂಧ ಬರವಣಿಗೆ ಮತ್ತು ಭಿತ್ತಿ ಪತ್ರಿಕೆಗಳ ಮೂಲಕ ಕರ್ನಾಟಕದ ಶ್ರೀಮಂತ ಸಾಹಿತ್ಯ ಪರಂಪರೆಯನ್ನು ಸಂಭ್ರಮಿಸುತ್ತದೆ.",
    "Hands-on student makerspace for Arduino, ESP32, sensors, 3D printing, and district/state innovation challenges.": "ಆರ್ಡುನೊ, ಇಎಸ್‌ಪಿ32, ಸೆನ್ಸಾರ್‌ಗಳು, 3D ಪ್ರಿಂಟಿಂಗ್ ಮತ್ತು ಜಿಲ್ಲಾ/ರಾಜ್ಯ ನಾವೀನ್ಯತೆ ಸ್ಪರ್ಧೆಗಳಿಗಾಗಿ ಪ್ರಾಯೋಗಿಕ ವಿದ್ಯಾರ್ಥಿ ಕಾರ್ಯಾಗಾರ.",
    "Encourages athletics, kabaddi, kho-kho, volleyball, yoga, and inter-school taluk and district tournaments.": "ಅಥ್ಲೆಟಿಕ್ಸ್, ಕಬಡ್ಡಿ, ಖೋ-ಖೋ, ವಾಲಿಬಾಲ್, ಯೋಗ ಮತ್ತು ಅಂತರ-ಶಾಲಾ ತಾಲೂಕು ಹಾಗೂ ಜಿಲ್ಲಾ ಕ್ರೀಡಾಕೂಟಗಳನ್ನು ಪ್ರೋತ್ಸಾಹಿಸುತ್ತದೆ.",
    "Class 6": "6ನೇ ತರಗತಿ",
    "Class 7": "7ನೇ ತರಗತಿ",
    "Class 8": "8ನೇ ತರಗತಿ",
    "Class 9": "9ನೇ ತರಗತಿ",
    "Class 10 (SSLC)": "10ನೇ ತರಗತಿ (ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ)",
    "Total": "ಒಟ್ಟು",
    "Update exact toppers & scores via Admin -> SSLC Results": "ನಿಖರ ಅಗ್ರಶ್ರೇಣಿ ಮತ್ತು ಅಂಕಗಳನ್ನು ಅಡ್ಮಿನ್ -> ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ ಫಲಿತಾಂಶದಲ್ಲಿ ನವೀಕರಿಸಿ",
    "Strong improvement in Science & Mathematics": "ವಿಜ್ಞಾನ ಮತ್ತು ಗಣಿತದಲ್ಲಿ ಉತ್ತಮ ಪ್ರಗತಿ",
    "District recognition for Government Adarsha Vidyalaya": "ಸರ್ಕಾರಿ ಆದರ್ಶ ವಿದ್ಯಾಲಯಕ್ಕೆ ಜಿಲ್ಲಾ ಮಟ್ಟದ ಮನ್ನಣೆ",
    "Consistent above-state-average pass rate": "ರಾಜ್ಯ ಸರಾಸರಿಗಿಂತ ನಿರಂತರವಾಗಿ ಹೆಚ್ಚಿನ ಉತ್ತೀರ್ಣ ದರ",
    "No achievements found in this category yet.": "ಈ ವಿಭಾಗದಲ್ಲಿ ಇನ್ನೂ ಯಾವುದೇ ಸಾಧನೆಗಳು ದಾಖಲಾಗಿಲ್ಲ.",
    "No facilities found in this category.": "ಈ ವಿಭಾಗದಲ್ಲಿ ಯಾವುದೇ ಸೌಲಭ್ಯಗಳು ಕಂಡುಬಂದಿಲ್ಲ.",
  };

  // Partial phrase rules for dynamic labels (e.g., "2 Simulations", "In-charge: ...")
  const REGEX_TO_KN = [
    [/^Welcome to PM SHRI Government Adarsha Vidyalaya\. Our commitment.*$/i, "ಪಿಎಂ ಶ್ರೀ ಸರ್ಕಾರಿ ಆದರ್ಶ ವಿದ್ಯಾಲಯಕ್ಕೆ ಸ್ವಾಗತ. ಪ್ರತಿ ವಿದ್ಯಾರ್ಥಿಯೂ ಜ್ಞಾನ, ಮೌಲ್ಯಗಳು ಮತ್ತು 21ನೇ ಶತಮಾನದ ಕೌಶಲ್ಯಗಳೊಂದಿಗೆ ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಮುಂದುವರಿಯುವಂತೆ ಬೆಳೆಸುವುದು ನಮ್ಮ ಧ್ಯೇಯ."],
    [/^PM SHRI Government Adarsha Vidyalaya, Mallayyanapura serves students.*$/i, "ಪಿಎಂ ಶ್ರೀ ಸರ್ಕಾರಿ ಆದರ್ಶ ವಿದ್ಯಾಲಯ, ಮಲ್ಲಯ್ಯನಪುರವು ಚಾಮರಾಜನಗರ ತಾಲ್ಲೂಕಿನ 6–10ನೇ ತರಗತಿ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಡಿಜಿಟಲ್ ತರಗತಿಗಳು, ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್ ಮತ್ತು ಸಮಗ್ರ ಶಿಕ್ಷಣವನ್ನು ಒದಗಿಸುತ್ತದೆ."],
    [/^To empower every learner with strong academic foundations.*$/i, "ಪ್ರತಿ ವಿದ್ಯಾರ್ಥಿಗೂ ಬಲವಾದ ಶೈಕ್ಷಣಿಕ ತಳಹದಿ, ವೈಜ್ಞಾನಿಕ ಮನೋಭಾವ, ಸೃಜನಶೀಲತೆ ಮತ್ತು ನೈತಿಕ ನಾಗರಿಕತೆಯನ್ನು ಬೆಳೆಸುವುದು."],
    [/^Provide quality government education integrating modern technology.*$/i, "ಆಧುನಿಕ ತಂತ್ರಜ್ಞಾನ, ಅಟಲ್ ಟಿಂಕರಿಂಗ್ ಲ್ಯಾಬ್ ಯೋಜನೆಗಳು, ಕ್ರೀಡೆ, ಕಲೆ ಮತ್ತು ಜೀವನ ಕೌಶಲ್ಯಗಳನ್ನು ಒಳಗೊಂಡ ಗುಣಮಟ್ಟದ ಸರ್ಕಾರಿ ಶಿಕ್ಷಣ."],
    [/^This local portal is now live on our school router\..*$/i, "ಈ ಶಾಲಾ ಪೋರ್ಟಲ್ ನಮ್ಮ ಶಾಲಾ ನೆಟ್‌ವರ್ಕ್‌ನಲ್ಲಿ ಲಭ್ಯವಿದೆ. ಶಿಕ್ಷಕರು ಮತ್ತು ವಿದ್ಯಾರ್ಥಿಗಳು ಯಾವುದೇ ಫೋನ್ ಅಥವಾ ಕಂಪ್ಯೂಟರ್‌ನಿಂದ ಸೂಚನೆಗಳು, ಕಾರ್ಯಕ್ರಮಗಳು ಮತ್ತು ಗ್ಯಾಲರಿಯನ್ನು ವೀಕ್ಷಿಸಬಹುದು."],
    [/^Administrators can log in to the Admin Panel to publish urgent circulars.*$/i, "ನಿರ್ವಾಹಕರು ಅಡ್ಮಿನ್ ಪ್ಯಾನೆಲ್ ಮೂಲಕ ಸುತ್ತೋಲೆಗಳು, PDF ಸೂಚನೆಗಳು ಮತ್ತು ಹೊಸ ಪುಟಗಳನ್ನು ತಕ್ಷಣವೇ ಪ್ರಕಟಿಸಬಹುದು."],
    [/^Students of Classes 6–10 interested in electronics, robotics, 3D printing.*$/i, "ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್, ರೋಬೋಟಿಕ್ಸ್, 3ಡಿ ಪ್ರಿಂಟಿಂಗ್ ಮತ್ತು IoT ಆಸಕ್ತ 6–10ನೇ ತರಗತಿ ವಿದ್ಯಾರ್ಥಿಗಳು ತಮ್ಮ ಯೋಜನಾ ಕಲ್ಪನೆಗಳನ್ನು ATL ಮಾರ್ಗದರ್ಶಕರೊಂದಿಗೆ ಹಂಚಿಕೊಳ್ಳಬಹುದು."],
    [/^Update this sample event from the Admin Panel.*$/i, "ನಿರ್ವಾಹಕ ಪ್ಯಾನೆಲ್‌ನಿಂದ ಈ ಮಾದರಿ ಕಾರ್ಯಕ್ರಮದ ದಿನಾಂಕ, ಸಮಯ, ಸ್ಥಳ ಮತ್ತು ವಿವರಗಳನ್ನು ನವೀಕರಿಸಿ."],
    [/^Sample event entry\..*$/i, "ಮಾದರಿ ಕಾರ್ಯಕ್ರಮ — ನಿರ್ವಾಹಕ ಪ್ಯಾನೆಲ್ → ಕಾರ್ಯಕ್ರಮಗಳು ವಿಭಾಗದಲ್ಲಿ ವಿವರಗಳನ್ನು ಬದಲಾಯಿಸಿ."],
    [/^(\d+)\s+Simulations?$/i, "$1 ಸಿಮ್ಯುಲೇಶನ್‌ಗಳು"],
    [/^In-charge:\s*(.+)$/i, "ಉಸ್ತುವಾರಿ: $1"],
    [/^Location:\s*(.+)$/i, "ಸ್ಥಳ: $1"],
    [/^Question\s+(\d+)\s+of\s+(\d+)/i, "ಪ್ರಶ್ನೆ $1 / $2"],
    [/^Your Score$/i, "ನಿಮ್ಮ ಅಂಕ"],
    [/^All Rights Reserved\.?$/i, "ಎಲ್ಲಾ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ."],
    [/^Explore Physics, Chemistry, Biology.*$/i, "ಭೌತಶಾಸ್ತ್ರ, ರಸಾಯನಶಾಸ್ತ್ರ, ಜೀವಶಾಸ್ತ್ರ, ATL ಎಲೆಕ್ಟ್ರಾನಿಕ್ಸ್, ಕಂಪ್ಯೂಟರ್, AI, ಗಣಿತ ಮತ್ತು SVYM ಡಿಜಿಟಲ್ ತರಗತಿಗಳನ್ನು ಅನುಭವಿಸಿ."],
    [/^Swami Vivekananda Youth Movement \(SVYM\) Digital Classroom.*$/i, "ಸ್ವಾಮಿ ವಿವೇಕಾನಂದ ಯೂತ್ ಮೂವ್‌ಮೆಂಟ್ (SVYM) ಡಿಜಿಟಲ್ ತರಗತಿಯು 6 ರಿಂದ 10ನೇ ತರಗತಿಯ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಸ್ಮಾರ್ಟ್ ಬೋರ್ಡ್ ಪಾಠಗಳು ಮತ್ತು ದೃಶ್ಯ ವಿಜ್ಞಾನ-ಗಣಿತ ಕಲಿಕೆಯನ್ನು ಒದಗಿಸುತ್ತದೆ."],
    [/^Building scientific temper, green responsibility.*$/i, "ವೈಜ್ಞಾನಿಕ ಮನೋಭಾವ, ಪರಿಸರ ಜಾಗೃತಿ ಮತ್ತು ಕನ್ನಡ ಸಾಹಿತ್ಯ-ಸಂಸ್ಕೃತಿಯ ಹೆಮ್ಮೆಯನ್ನು ಬೆಳೆಸುತ್ತಿದ್ದೇವೆ."],
    [/^Inspired by Sir C\.V\. Raman.*$/i, "ಸರ್ ಸಿ.ವಿ. ರಾಮನ್ ಅವರಿಂದ ಪ್ರೇರಿತವಾದ ಇಕೋ ಕ್ಲಬ್ ಶಾಲೆಯಲ್ಲಿ ಗಿಡ ನೆಡುವಿಕೆ, ತ್ಯಾಜ್ಯ ವಿಂಗಡಣೆ, ಇಂಧನ ಉಳಿತಾಯ ಮತ್ತು ವಿಜ್ಞಾನ ಪ್ರದರ್ಶನಗಳನ್ನು ನಡೆಸುತ್ತದೆ."],
    [/^Celebrating the heritage of Kannada.*$/i, "6–10ನೇ ತರಗತಿಗಳಲ್ಲಿ ಕನ್ನಡ ಲಿಪಿ, ಕಾವ್ಯ, ಜಾನಪದ ಸಂಸ್ಕೃತಿ, ಚರ್ಚೆ ಮತ್ತು ಸೃಜನಶೀಲ ಬರವಣಿಗೆಯನ್ನು ಉತ್ತೇಜಿಸುವ ಸಂಘ."],
    [/^Hands-on experimentation in mechanics.*$/i, "6–10ನೇ ತರಗತಿಗಳ ಪಠ್ಯಕ್ರಮಕ್ಕೆ ಅನುಗುಣವಾಗಿ ಯಂತ್ರಶಾಸ್ತ್ರ, ವಿದ್ಯುತ್, ಕಾಂತೀಯತೆ, ಧ್ವನಿ ಮತ್ತು ಬೆಳಕಿನ ಪ್ರಾಯೋಗಿಕ ಕಲಿಕೆ."],
    [/^Safe student-friendly chemistry exploration.*$/i, "ಆಮ್ಲಗಳು, ಪ್ರತ್ಯಾಮ್ಲಗಳು, ಸೂಚಕಗಳು, ರಾಸಾಯನಿಕ ಕ್ರಿಯೆಗಳು ಮತ್ತು ಪರಮಾಣು ಮಾದರಿಗಳ ಸುರಕ್ಷಿತ ಪ್ರಾಯೋಗಿಕ ಅಧ್ಯಯನ."],
    [/^Interactive study of plant and animal cells.*$/i, "ಸಸ್ಯ ಮತ್ತು ಪ್ರಾಣಿ ಜೀವಕೋಶಗಳು, ಸೂಕ್ಷ್ಮದರ್ಶಕ ಅಧ್ಯಯನ, ಜೀವವೈವಿಧ್ಯ ಮತ್ತು ಪರಿಸರ ವೀಕ್ಷಣೆ."],
    [/^Atal Tinkering Lab workspace empowering students.*$/i, "ಎಲೆಕ್ಟ್ರಾನಿಕ್ ಮಂಡಲಗಳು, Arduino/ESP32 ಯೋಜನೆಗಳು, ರೋಬೋಟಿಕ್ಸ್, PCB ವಿನ್ಯಾಸ ಮತ್ತು 3ಡಿ ಪ್ರಿಂಟಿಂಗ್ ಕಲಿಕಾ ವೇದಿಕೆ."],
    [/^Modern computer literacy and programming lab.*$/i, "ಬೈನರಿ ಪದ್ಧತಿ, ಲಾಜಿಕ್ ಗೇಟ್‌ಗಳು, ವೆಬ್ ವಿನ್ಯಾಸ, ಪೈಥಾನ್ ಕೋಡಿಂಗ್ ಮತ್ತು ಸೈಬರ್ ಸುರಕ್ಷತೆ ಕಲಿಸುವ ಆಧುನಿಕ ಕಂಪ್ಯೂಟರ್ ಲ್ಯಾಬ್."],
    [/^Exploratory AI workspace helping Classes 6–10.*$/i, "ಪರ್ಸೆಪ್ಟ್ರಾನ್, ಡೇಟಾ ವಿಜ್ಞಾನ, ವರ್ಗೀಕರಣ ಮತ್ತು ಜವಾಬ್ದಾರಿಯುತ ಕೃತಕ ಬುದ್ಧಿಮತ್ತೆಯನ್ನು ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ಪರಿಚಯಿಸುವ ಎಐ ಲ್ಯಾಬ್."],
    [/^Activity-based mathematics lab transforming.*$/i, "ಸೂತ್ರಗಳನ್ನು ಗ್ರಾಫ್‌ಗಳು, ಜ್ಯಾಮಿತಿ ಮಾದರಿಗಳು ಮತ್ತು ದೈನಂದಿನ ಸಮಸ್ಯೆ ಪರಿಹಾರವಾಗಿ ಪರಿವರ್ತಿಸುವ ಗಣಿತ ಪ್ರಯೋಗಾಲಯ."],
  ];

  // Bidirectional + Case/Whitespace-Normalized lookup (V24 Complete Kannada Engine)
  const normKey = (s) => String(s || "").replace(/\s+/g, " ").trim().toLowerCase();
  const EN_TO_KN_NORM = {};
  const KN_TO_EN = {};
  Object.entries(EN_TO_KN).forEach(([en, kn]) => {
    const nk = normKey(en);
    if (nk && !EN_TO_KN_NORM[nk]) EN_TO_KN_NORM[nk] = kn;
    const k = String(kn).trim();
    if (k && !KN_TO_EN[k]) KN_TO_EN[k] = en;
  });

  const EXTRA_REGEX_V24 = [
    [/^Coordinator:\s*(.+)$/i, (_, v) => `ಸಂಯೋಜಕರು: ${EN_TO_KN_NORM[normKey(v)] || v}`],
    [/^Class\s+(\d+)\s*\(SSLC\)$/i, (_, n) => `${n}ನೇ ತರಗತಿ (ಎಸ್‌ಎಸ್‌ಎಲ್‌ಸಿ)`],
    [/^Class\s+(\d+)$/i, (_, n) => `${n}ನೇ ತರಗತಿ`],
    [/^Boys:\s*(\d+)\s*\|\s*Girls:\s*(\d+)$/i, (_, b, g) => `ಬಾಲಕರು: ${b} | ಬಾಲಕಿಯರು: ${g}`],
    [/^(\d+)\s+Boys\s*[•|/]\s*(\d+)\s+Girls$/i, (_, b, g) => `${b} ಬಾಲಕರು • ${g} ಬಾಲಕಿಯರು`],
    [/^(\d+)\s+Students$/i, (_, n) => `${n} ವಿದ್ಯಾರ್ಥಿಗಳು`],
    [/^(\d+)\s+Distinctions$/i, (_, n) => `${n} ಉನ್ನತ ಶ್ರೇಣಿ`],
    [/^(\d+)\s+First Class$/i, (_, n) => `${n} ಪ್ರಥಮ ದರ್ಜೆ`],
    [/^(\d+)\s+Sections?$/i, (_, n) => `${n} ವಿಭಾಗಗಳು`],
    [/^Est\.\s*(\d{4})$/i, (_, y) => `ಸ್ಥಾಪನೆ ${y}`],
    [/^Established in\s*(\d{4})$/i, (_, y) => `${y} ರಲ್ಲಿ ಸ್ಥಾಪಿತ`],
    [/^Total\s*\(([^)]+)\)$/i, (_, s) => `ಒಟ್ಟು (${EN_TO_KN_NORM[normKey(s)] || s})`],
    [/^Showing\s+(\d+)\s+of\s+(\d+)/i, (_, a, b) => `${b} ರಲ್ಲಿ ${a} ತೋರಿಸಲಾಗುತ್ತಿದೆ`],
  ];

  const origTextMap = new WeakMap();
  const origAttrMap = new WeakMap();
  let isApplying = false;
  let rafId = null;

  function translateToKn(raw) {
    const leading = raw.match(/^\s*/)[0];
    const trailing = raw.match(/\s*$/)[0];
    const trimmed = raw.trim();
    if (!trimmed) return raw;
    if (/^[\d\s.%+\-–—:/()]+$/.test(trimmed)) return raw;
    if (EN_TO_KN[trimmed]) return leading + EN_TO_KN[trimmed] + trailing;
    const nk = normKey(trimmed);
    if (EN_TO_KN_NORM[nk]) return leading + EN_TO_KN_NORM[nk] + trailing;
    // Match phrase with optional trailing arrow
    if (trimmed.endsWith("→") || trimmed.endsWith("->")) {
      const base = normKey(trimmed.replace(/(→|->)\s*$/, ""));
      if (EN_TO_KN_NORM[base]) return leading + EN_TO_KN_NORM[base] + " →" + trailing;
    }
    for (const [re, rep] of EXTRA_REGEX_V24) {
      if (re.test(trimmed)) return leading + trimmed.replace(re, rep) + trailing;
    }
    for (const [re, rep] of REGEX_TO_KN) {
      if (re.test(trimmed)) return leading + trimmed.replace(re, rep) + trailing;
    }
    return raw;
  }

  function translateToEn(node, currentVal) {
    if (origTextMap.has(node)) {
      const orig = origTextMap.get(node);
      if (orig && !/[\u0C80-\u0CFF]/.test(orig)) return orig;
    }
    const leading = currentVal.match(/^\s*/)[0];
    const trailing = currentVal.match(/\s*$/)[0];
    const trimmed = currentVal.trim();
    if (KN_TO_EN[trimmed]) return leading + KN_TO_EN[trimmed] + trailing;
    return currentVal;
  }

  function translateAttr(el, attrName, targetKn) {
    const cur = el.getAttribute(attrName);
    if (!cur || !cur.trim()) return;
    let store = origAttrMap.get(el);
    if (!store) { store = {}; origAttrMap.set(el, store); }
    if (targetKn) {
      if (!store[attrName] && !/[\u0C80-\u0CFF]/.test(cur)) store[attrName] = cur;
      const next = translateToKn(cur);
      if (cur !== next) el.setAttribute(attrName, next);
    } else if (store[attrName]) {
      if (cur !== store[attrName]) el.setAttribute(attrName, store[attrName]);
    }
  }

  function applyLanguageToDOM(lang, withFade = false) {
    if (rafId) { cancelAnimationFrame(rafId); rafId = null; }
    if (isApplying) return;
    const run = () => {
      isApplying = true;
      try {
        const targetKn = lang === "kn";
        document.body.classList.toggle("lang-kn", targetKn);
        document.documentElement.lang = targetKn ? "kn" : "en";
        localStorage.setItem("pmshri_lang", lang);

        if (targetKn && document.title) {
          if (!document.documentElement.dataset.origTitle) document.documentElement.dataset.origTitle = document.title;
          const parts = document.documentElement.dataset.origTitle.split("|").map((p) => p.trim());
          document.title = parts.map((p) => translateToKn(p)).join(" | ");
        } else if (!targetKn && document.documentElement.dataset.origTitle) {
          document.title = document.documentElement.dataset.origTitle;
        }

        const toggleBtn = document.getElementById("lang-toggle-btn");
        if (toggleBtn) toggleBtn.textContent = targetKn ? "English" : "ಕನ್ನಡ";

        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
          acceptNode(node) {
            const p = node.parentElement;
            if (!p) return NodeFilter.FILTER_REJECT;
            const tag = p.tagName;
            if (tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT" || tag === "CODE" || tag === "TEXTAREA") return NodeFilter.FILTER_REJECT;
            if (p.id === "lang-toggle-btn") return NodeFilter.FILTER_REJECT;
            return node.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
          },
        });

        let n;
        while ((n = walker.nextNode())) {
          const cur = n.nodeValue;
          if (targetKn) {
            if (!origTextMap.has(n) && !/[\u0C80-\u0CFF]/.test(cur)) origTextMap.set(n, cur);
            const nextVal = translateToKn(cur);
            if (cur !== nextVal) n.nodeValue = nextVal;
          } else {
            const nextVal = translateToEn(n, cur);
            if (cur !== nextVal) n.nodeValue = nextVal;
          }
        }

        document.querySelectorAll("input[placeholder], textarea[placeholder]").forEach((el) => {
          translateAttr(el, "placeholder", targetKn);
        });
        document.querySelectorAll("[title], [aria-label]").forEach((el) => {
          if (el.id === "lang-toggle-btn") return;
          if (el.hasAttribute("title")) translateAttr(el, "title", targetKn);
          if (el.hasAttribute("aria-label")) translateAttr(el, "aria-label", targetKn);
        });
      } finally {
        isApplying = false;
        document.body.classList.remove("lang-switching");
      }
    };

    if (withFade) {
      document.body.classList.add("lang-switching");
      requestAnimationFrame(() => setTimeout(run, 90));
    } else {
      run();
    }
  }

  window.__applySiteLang = (lang) => applyLanguageToDOM(lang, true);
  window.__retranslateIfKn = () => {
    if ((localStorage.getItem("pmshri_lang") || "en") === "kn") {
      applyLanguageToDOM("kn", false);
    }
  };

  // Event delegation guarantees the toggle button ALWAYS responds even after dynamic nav re-renders
  document.addEventListener("click", (e) => {
    const btn = e.target && e.target.closest && e.target.closest("#lang-toggle-btn");
    if (!btn) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    const cur = localStorage.getItem("pmshri_lang") || "en";
    const next = cur === "kn" ? "en" : "kn";
    applyLanguageToDOM(next, true);
  }, true);

  const obs = new MutationObserver(() => {
    if (isApplying) return;
    if ((localStorage.getItem("pmshri_lang") || "en") !== "kn") return;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(() => {
      rafId = null;
      applyLanguageToDOM("kn", false);
    });
  });

  document.addEventListener("DOMContentLoaded", () => {
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
    const cur = localStorage.getItem("pmshri_lang") || "en";
    if (cur === "kn") {
      applyLanguageToDOM("kn", false);
      setTimeout(() => applyLanguageToDOM("kn", false), 220);
      setTimeout(() => applyLanguageToDOM("kn", false), 750);
      setTimeout(() => applyLanguageToDOM("kn", false), 1600);
    }
  });
  window.addEventListener("load", () => {
    if ((localStorage.getItem("pmshri_lang") || "en") === "kn") {
      applyLanguageToDOM("kn", false);
    }
  });
})();
