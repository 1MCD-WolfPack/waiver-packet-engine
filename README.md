# USMC MEPS Pre-Flight & Waiver Packet Engine

**Location:** `C:\Users\Ronnie.Reyes\Desktop\Waiver Packet Engine`  
**Primary Authority:** DoWI 6130.03, Volume 1 (*Medical Standards for Military Service: Appointment, Enlistment, or Induction*, Change 7, effective October 19, 2026)  
**USMEPCOM Guidance:** OPS MSG (M) Update 4 — *Supplemental Medical Policy Guidance (SMPG), October 2026 Version* (`ID# USMEPCOM-261013-FRM6`, USMEPCOM Accessions Community Portal)  
**Privacy Architecture:** 100% Client-Side / Offline / Zero-PII & Zero-PHI (UMR 25-53 compliant)

---

## 1. Quick Start (On This Computer)

1. Open the `Waiver Packet Engine` folder on your Desktop.
2. Double-click **`index.html`** to launch the app in Microsoft Edge or Chrome (no internet connection, login, or server required).
3. Read the brief **"What This Is"** startup banner and click **OK**.
4. Search any medication, surgery, or diagnosis (e.g., *Adderall*, *Asthma*, *IEP*, *ACL*, *Eczema*, *Concussion*), answer the 2–3 lookback questions, and click **+ Add to Applicant Packet** (or use the sticky bottom bar on mobile).
5. Use **Copy SMS / Email Checklist** to paste a clean, Zero-PII record-gathering list to an applicant/parent, or click **Print / Save PDF**.

---

## 2. How It Works on a Phone (Gov Phone vs. Personal Phone)

### Is it restricted to a Government Phone only?
**No.** It works safely on **both MCRC Government iPhones (GFE) and personal iPhones/Androids** because:
- **Zero PII / Zero PHI:** The app has no name, SSN, EDIPI, or DOB fields, and actively strips 9–10 digit numbers if typed by mistake.
- **Public Unclassified Standards:** DoWI 6130.03 Volume 1 is a public DoW issuance; operational SMPG cross-check flags remind the recruiter what clinical notes MEPS providers verify without exposing restricted internal networks.
- **Zero Cloud / Zero Telemetry:** Nothing is transmitted over the internet or stored on an external server.

### Best Ways to Put It on Recruiters' Phones
- **Option A — Single-File Offline Drop (`Waiver_Packet_Engine_Mobile.html`):** Send the single-file mobile edition via Teams, Outlook email, or AirDrop. On iPhone, tap the attachment -> **Save to Files** -> tap to open in Safari/Edge offline anytime.
- **Option B — 1MCD SharePoint / Teams Tab (Instant Updates):** Upload the folder to a 1MCD SharePoint library or GitHub Pages static link. Recruiters open the link in Safari/Chrome and tap **Share -> Add to Home Screen** so it launches like a native daylight app icon.

---

## 3. Project Files

| File | Purpose |
|---|---|
| `index.html` | Main daylight-light application entry page + startup "What This Is" modal banner |
| `1MCD_logo.png` | Official 1st Marine Corps District crest (header logo + mobile Home Screen icon) |
| `styles.css` | Clean, high-contrast daylight visual theme + responsive mobile & print styling |
| `rules-data.js` | Core DoWI 6130.03-V1 (Chg 7) & Oct 2026 SMPG rules (Psych/ADHD, Asthma/Airway) |
| `rules-data-extra.js` | Extended DoWI 6130.03-V1 (Chg 7) & Oct 2026 SMPG rules (Ortho, Eyes/ENT, Skin/Allergy, Cardio/GI/Endo) |
| `app.js` | Triage engine, Zero-PII input guard, deduplicated BUMED/MedRead checklist builder |
| `Waiver_Packet_Engine_Mobile.html` | All-in-one portable single-file edition for 1-tap offline phone sharing |

---

*Disclaimer: Field pre-screening and document-preparation aid only. Only a MEPS Chief Medical Officer (qualification) or BUMED/Service Waiver Authority (medical waiver) can render an official medical determination.*
