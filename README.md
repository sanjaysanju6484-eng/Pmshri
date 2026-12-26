# PM SHRI Government Adarsha Vidyalaya — Local School Website Guide

This package is a **complete, offline-ready multi-page school website + Admin CMS Panel** built specifically for your Ubuntu CPU on a local school router.

It needs **zero internet downloads**, **zero `pip install`**, and **zero `npm install`** — Ubuntu's built-in Python 3 runs everything automatically!

---

## Step 1: Copy & Unzip on Your Ubuntu CPU

1. Copy `pm_shri_school_website.zip` onto your Ubuntu CPU (using a USB pen drive or SCP).
   - If copying via **USB pen drive**: plug it into the Ubuntu CPU and copy the zip file to your Home folder (`/home/YOUR_USERNAME/`).
   - If copying from a **Windows laptop on the same Wi-Fi**: open Windows PowerShell and run:
     ```powershell
     scp pm_shri_school_website.zip YOUR_USERNAME@UBUNTU_IP:~
     ```
2. Open the **Terminal** on Ubuntu (`Ctrl + Alt + T`, or connect via SSH).
3. Run these commands one by one:
   ```bash
   sudo apt update
   sudo apt install -y unzip python3
   cd ~
   unzip pm_shri_school_website.zip
   cd ~/pm_shri_school_website
   chmod +x start.sh setup_autostart.sh
   ```

---

## Step 2: Find Your Ubuntu CPU's Router IP Address

Run:
```bash
hostname -I
```
You will see a number like `192.168.1.45` (your local IP on the school router). Write this number down!

---

## Step 3: Start the Website (Quick Test)

Run:
```bash
cd ~/pm_shri_school_website
./start.sh
```
Now open a browser on **any phone, tablet, or laptop connected to the SAME school Wi-Fi/router** and visit:
- **Public School Website**: `http://192.168.1.45:8080` (replace with your IP from Step 2)
- **Admin Login Panel**: `http://192.168.1.45:8080/admin.html`

Default Admin Login:
- **Username:** `admin`
- **Password:** `Admin@PMSHRI2026`

> **Important:** Right after logging in, go to **Account & Password** in the left menu and change the default password.

---

## Step 4: Allow Through Ubuntu Firewall (If Other Phones Can't Open It)

If the website works on the Ubuntu CPU itself but **not** on other phones on the same Wi-Fi, run:
```bash
sudo ufw allow 8080/tcp
sudo ufw reload
```

---

## Step 5: Make It Run 24/7 Automatically on Boot (Recommended!)

To keep the website running even after you close the Terminal or restart the Ubuntu CPU, run:
```bash
cd ~/pm_shri_school_website
./setup_autostart.sh
```
That's it! From now on, whenever the Ubuntu CPU turns on, the website starts automatically in the background.

### Useful Commands Anytime
- Check status: `sudo systemctl status pm-shri-school`
- Restart server: `sudo systemctl restart pm-shri-school`
- Stop server: `sudo systemctl stop pm-shri-school`
- View live logs: `sudo journalctl -u pm-shri-school -f`

---

## How to Backup Your School Website Data

All your pages, notices, settings, faculty profiles, and inquiries live in **one folder**: `data/school.db`.
All uploaded photos and PDFs live in: `uploads/`.

To back up anytime:
```bash
cp -r ~/pm_shri_school_website/data ~/school_backup_data
cp -r ~/pm_shri_school_website/uploads ~/school_backup_uploads
```

---

## What You Can Edit in the Admin Panel
- **Scrolling Notices:** Add/edit/delete notices, mark urgent/pinned, attach PDFs/images, toggle scrolling ticker bar.
- **Custom Pages:** Create unlimited new pages (e.g., Mid-Day Meal, SSLC Results, Scholarships, Rules) with a built-in rich formatting toolbar and image insertion. Pages automatically appear in the top menu!
- **Events:** Add upcoming and past school events with photos.
- **Faculty & Staff:** Add teachers, subjects, designations, qualifications, and photos.
- **Photo Gallery:** Upload photos directly from phone or PC with categories and full-screen lightbox viewer.
- **Highlights & Labs:** Edit homepage facility cards (ATL Lab, Smart Classrooms, etc.).
- **Inquiries Inbox:** Read and resolve parent/student messages from the Contact page.
- **School Info & Ticker:** Edit school name, address, phone, email, UDISE code, principal message, logo, colors, and scrolling ticker speed.
