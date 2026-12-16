# CareReport AI — Doctor / Hospital & Walk-in Patient Report Analyzer

A clean, standalone Next.js App Router platform designed for two seamless flows:

1. **Walk-in / Random Users (No Login Required)** at `/`:
   - Upload any medical report (`PDF`, `JPG`, `PNG`) in **English**, **Hindi**, or **Gujarati**.
   - Get a plain-language **AI Report Summary**, **Main High/Low Highlights**, **Meal-by-Meal Diet Chart**, and **Detailed Follow-up & Daily Action Plan**, plus 1-click **Print / Save PDF**.
2. **Single Hospital / Doctor Portal** at `/login` & `/portal`:
   - One unified staff login for **Doctors & Hospitals** (no separate patient/admin login complexity).
   - Manage patients user-wise (add patient, search, view history).
   - Upload reports under a specific patient, generate AI Summary + Diet Chart + Follow-up Plan, add doctor clinical notes, and print/share.

## Setup (No Docker)

```bash
npm install
cp .env.example .env.local
# Add your GEMINI_API_KEY in .env.local
npm run dev
```

Open `http://localhost:3001`.
