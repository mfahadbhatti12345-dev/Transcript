# Pharm-D Student Transcript Template (Excel Export)

A clean 3-column Pharm-D student transcript form where students enter their details, upload their photo at original quality, enter **Obtained Marks** against the fixed 5-year curriculum (`4700` total marks), and download a formatted Excel (`.xlsx`) transcript.

## Features
- **Top Header:** `Name:`, `F. Name:`, `CNIC:`, `Reg. No`, and **Student Photo**, followed by the **TRANSCRIPT OF DOCTOR OF PHARMACY (Pharm-D)** banner.
- **Locked Subjects & Max Marks:** All 28 subjects and max marks (`1000`, `1000`, `1000`, `900`, `800` → `4700` total) are fixed—students only enter their **Obtained Marks**.
- **Validation & Error Alerts:** Flags invalid CNIC length, marks exceeding max or below zero, and missing required fields before Excel export.
- **Auto-Calculations:** Yearly `Total:`, overall `G. Total`, and `Percentage`.
- **Excel Export (`.xlsx`):**
  - Embeds the student photo at its **original uploaded image quality**.
  - Names the downloaded file `<RegNo> - <Name>.xlsx` (e.g. `2020-jil-59 - Ali Ahmad.xlsx`).

## Deploy on GitHub Pages
1. Push `index.html`, `styles.css`, `app.js`, and `README.md` to your GitHub repository (`main` branch).
2. Open **Settings → Pages** in GitHub.
3. Under **Build and deployment**, select **Deploy from a branch** → `main` → `/ (root)` and click **Save**.
