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
Copy-Item .env.example .env.local
# Set GEMINI_API_KEY, MONGODB_URI, and a long random SESSION_SECRET in .env.local
npm run dev
```

Open `http://localhost:3001`.

The app creates the required MongoDB indexes when it first connects. The database
name defaults to `carereport`; override it with `MONGODB_DB` if needed. Never
commit `.env.local` or share a MongoDB connection string.

If you have data in the old local `data/store.json`, back it up and import it
once into the configured MongoDB database with:

```bash
npm run db:import-json
```

The import is idempotent by record ID and does not overwrite existing MongoDB
records. The local JSON file is not deleted. The built-in demo clinic and any
records attached to that demo account are intentionally skipped.

For production, set `SESSION_SECRET` to a strong random secret. Public clinic
registration is disabled unless `ALLOW_PUBLIC_REGISTRATION=true` is explicitly
configured. Rotate any Gemini API key that has been exposed and update the
server-side `GEMINI_API_KEY` value.
