# Dhara-Drop (धारा-ड्रॉप)
## Crowd-Sourced AI Health Mapping & Revival System for Traditional Mountain Springs

**Region:** Uttarakhand (Garhwal & Kumaon), India  
**Theme:** Environment, Water Conservation, Climate Action  
**United Nations Sustainable Development Goal:** **SDG 6 — Clean Water and Sanitation**

---

## Live Vercel Production Deployment

- **Production URL:** **[https://code-xi-indol.vercel.app](https://code-xi-indol.vercel.app)**
- **API Health Check:** **[https://code-xi-indol.vercel.app/api/health](https://code-xi-indol.vercel.app/api/health)**
- **Springs API Endpoint:** **[https://code-xi-indol.vercel.app/api/springs](https://code-xi-indol.vercel.app/api/springs)**

---

## 1. Executive Summary

In the central Himalayan state of Uttarakhand, traditional mountain springs known as **Dharas** (धारा - gravity flow spouts) and **Naulas** (नौला - sacred subterranean step-well aquifers) supply over 80% of domestic drinking and household water to rural communities. Due to seismic shifts, erratic monsoon precipitation, deforestation, and upslope road cutting, thousands of these perennial mountain springs are rapidly drying or turning seasonal.

**Dhara-Drop** is a production-ready, mobile-first, community-powered platform that enables villagers, students, Panchayats, NGOs, and the Uttarakhand Jal Sansthan to:
1. Photograph spring outlets safely from stable ground.
2. Select current water-flow conditions (**Normal**, **Trickling**, **Completely Dried**, or **Unable to determine**).
3. Capture accurate GPS coordinates with accuracy metrics and manual pin fallback.
4. Submit observations to a canonical database with guaranteed persistence and duplicate protection.
5. Display color-coded spring health markers on an interactive Leaflet map across Garhwal and Kumaon.
6. Empower authorized reviewers to triage submissions with **AI Advisory Vision Analysis**.
7. Schedule field inspections, log calibrated discharge measurements (L/min), and track spring-shed catchment revival actions.

---

## 2. System Architecture & Tech Stack

```
┌────────────────────────────────────────────────────────────────────────┐
│                          Dhara-Drop Frontend                           │
│     React 18/19 • TypeScript • Tailwind CSS • Leaflet • Lucide Icons   │
│     Mobile-First Responsive UI • English & Hindi (द्विभाषी i18n)       │
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ HTTPS / REST API
┌───────────────────────────────────▼────────────────────────────────────┐
│                       Dhara-Drop Node.js API                           │
│         Express 5 • TypeScript • Helmet • CORS • Rate Limiting         │
│          JWT & RBAC • Multer Image Upload • Input Sanitization         │
└───────┬───────────────────────────┬────────────────────────────┬───────┘
        │                           │                            │
┌───────▼──────────────┐   ┌────────▼─────────────┐   ┌──────────▼───────┐
│ SQLite DB (WAL Mode) │   │ Cloud / Drive Store  │   │ Google Sheets &  │
│ Tables: Springs,     │   │ Local Protected      │   │ AI Vision Engine │
│ Reports, Users,      │   │ Storage with Fallback│   │ 6 Sheets Tabs,   │
│ Field Visits, Audit  │   │ Tokenized Web Access │   │ Gemini Multimodal│
└──────────────────────┘   └──────────────────────┘   └──────────────────┘
```

- **Frontend:** React, TypeScript, Tailwind CSS, Leaflet, Canvas Confetti, Lucide React, QR Code SVG.
- **Backend:** Node.js, Express, TypeScript, Better-SQLite3, Multer, Helmet, Express-Rate-Limit, Bcrypt.js, JsonWebToken.
- **Database:** SQLite in WAL (Write-Ahead-Logging) mode with foreign keys, compound indexes, and audit logging.
- **Image Storage:** Secure file storage abstraction supporting Google Drive and protected local storage with MIME type verification.
- **Google Sheets:** Automated synchronization module with 6 documented tabs and CSV formula injection escaping.
- **Mapping:** Leaflet with OpenStreetMap and Esri Satellite tile layer support, color-coded health markers, clustering, and coordinate privacy fuzzing.
- **AI Advisory Vision:** Multimodal advisory analysis using Gemini 1.5 Flash with fallback heuristics and strict hydrological safety guardrails.

---

## 3. End-to-End Workflow Implementation

| Step | Workflow Stage | Implementation in Dhara-Drop |
| :--- | :--- | :--- |
| **1** | **Safety Reminder** | Interactive mountain hazard checklist. Explicit warning not to approach unstable slopes, landslides, or flood waters. |
| **2** | **Open Platform** | Responsive web application accessible on Android, iOS, tablets, and desktops via QR code or direct URL. |
| **3** | **Spring Identity** | Select from existing registered springs or propose a new spring. Automatic duplicate detection catches matching names or locations within 500 meters. |
| **4** | **Ground Photograph** | Camera capture (`capture="environment"`) or file upload with live preview, retake, and remove options. |
| **5** | **Water-Flow Condition** | Required dropdown: `Normal`, `Trickling`, `Completely Dried`, `Unable to determine`. Categorical qualitative state (not converted into numerical flow). |
| **6** | **GPS Coordinates** | HTML5 Geolocation API capturing latitude, longitude, and accuracy in metres. Interactive map pin fallback if GPS is unavailable. |
| **7** | **Field Observations** | Checkboxes for visible erosion, uphill construction, discoloration/debris, recent rainfall, and observer notes. |
| **8** | **Review & Consent** | Full summary preview and DPDP-aligned consent confirmation before submission. |
| **9** | **Cloud Submission** | Uploads image and metadata over HTTPS. Stores photo reference and saves canonical record with idempotency protection. |
| **10**| **Confirm Persistence** | Confirms only after backend writes to SQLite. Generates permanent Report ID (e.g. `RPT-DEMO-001`) with initial status "Awaiting Verification". |
| **11**| **Dashboard & Map Update** | Real-time queries re-render the Leaflet map and analytics counters directly from stored database rows. |
| **12**| **Field Action & Revival** | Reviewer triage queue, inspection scheduling, calibrated discharge measurement (L/min), and spring-shed restoration tracking. |

---

## 4. Map Marker Classification & Color System

Markers on the Interactive Spring Health Map follow strict environmental criteria:

- 🟢 **Green (Verified Normal Flow):** Verified recent observation (&lt;30 days) confirming normal, healthy water flow.
- 🟡 **Yellow (Vulnerable / Needs Review):** Trickling flow condition, aging observation (30–60 days), or unverified normal flow requiring review.
- 🔴 **Red (Critical / Dried):** Verified completely dry spring or authorized urgent report requiring immediate hydrogeological intervention.
- ⚪ **Grey (Stale / Undetermined):** Stale observation (&gt;60 days old) requiring seasonal reassessment, or undetermined flow condition.

---

## 5. Security, Ethics & Privacy Safeguards

1. **Coordinate Privacy Fuzzing:**  
   To prevent commercial exploitation of remote mountain springs and protect fragile ecological recharge zones, public map coordinates are fuzzed to ~0.01° (~1.1 km precision). Exact coordinates are restricted to authenticated Reviewers and Field Officers.
2. **CSV Formula Injection Neutralization:**  
   In compliance with OWASP guidelines, any exported spreadsheet cell beginning with dangerous formula triggers (`=`, `+`, `-`, `@`, `\t`, `\r`) is automatically prepended with a single quote (`'`).
3. **Role-Based Access Control (RBAC):**  
   Strict backend authorization for sensitive verification, inspection scheduling, and user management routes (`requireRole(['reviewer', 'field_officer', 'administrator'])`).
4. **Idempotency Protection:**  
   Network retries and double-clicks submit a client-generated UUID idempotency key. The backend safely returns the existing canonical record without creating duplicate entries.
5. **AI Hydrological Safety Boundaries:**  
   The AI advisory engine strictly enforces that photograph analysis **never** claims:
   - Biological or chemical water potability (certified lab testing is mandatory).
   - Numerical spring discharge or groundwater table depth.
   - Landslide probability or slope failure risks (geotechnical engineering required).

---

## 6. Google Sheets & Google Drive Integration Architecture

The platform architecture defines 6 standardized spreadsheet tabs:

1. `Springs`: Master census of traditional springs (ID, Name, Village, District, Source Type, Coordinates, Elevation, Status).
2. `Reports`: Complete crowdsourced observation stream with all 24 required fields.
3. `ReviewLog`: Immutable log of verification decisions, risk ratings, and reviewer notes.
4. `FieldVisits`: On-site inspections, calibrated discharge (L/min), measurement methods, water pH, and lab sample references.
5. `RestorationActions`: Catchment interventions, contour trenches, native oak afforestation, and before/after flow recovery.
6. `IntegrationStatus`: Heartbeat, sync timestamps, and diagnostics for external cloud connectors.

---

## 7. Automated Testing Suite

The repository includes a comprehensive 23-test automated test suite across two test files:
- `server/src/__tests__/dhara_drop.test.ts` (16 Unit & Validation Tests)
- `server/src/__tests__/e2e_workflow.test.ts` (7 End-to-End Workflow Tests)

### Running Automated Tests:
```bash
npm test
```

### Test Output:
```
 ✓ src/__tests__/e2e_workflow.test.ts (7 tests) 230ms
 ✓ src/__tests__/dhara_drop.test.ts (16 tests) 283ms

 Test Files  2 passed (2)
      Tests  23 passed (23)
   Duration  797ms
```

---

## 8. Quick Start & Local Development

### Prerequisites:
- Node.js v18+ (tested on Node v24.19.0)
- npm v9+

### 1. Install Dependencies:
```bash
# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Seed Database with Required Demo Data:
```bash
cd server
npm run seed
```
*Seeds the 8 mandatory demo records: normal-flow spring, trickling spring, dry spring, awaiting verification, verified report, stale observation (>60d), example field visit with 4.2 L/min discharge, and example restoration action.*

### 3. Start Development Servers:
```bash
# In terminal 1 (Backend API on port 5000):
cd server
npm run dev

# In terminal 2 (Frontend Client on port 5173 with proxy):
cd client
npm run dev
```

### 4. Build for Production:
```bash
npm run build
```
*Compiles TypeScript server to `dist/` and Vite client to `client/dist/`. The Node server serves the static single-page app and API routes together on port 5000.*

---

## 9. Demo Login Accounts

| Role | Email | Password | Scope |
| :--- | :--- | :--- | :--- |
| **Administrator** | `admin@dharadrop.uk.gov.in` | `Password123!` | Statewide system management & audit logs |
| **Reviewer** | `reviewer.almora@dharadrop.uk.gov.in` | `Password123!` | Almora district triage & verification |
| **Field Officer** | `field.officer@dharadrop.uk.gov.in` | `Password123!` | Kumaon division discharge inspections |
| **Community Volunteer** | `volunteer.kamlesh@gmail.com` | `Password123!` | Chamoli Gram Sangathan reporting |

*Tip: You can also toggle between roles instantly using the active role switcher pill in the navigation bar.*

---

## 10. Honest Summary of Configured Integrations & Remaining Setup

| Component | Status | Operational Details |
| :--- | :--- | :--- |
| **SQLite Canonical Database** | ✅ **Live & Verified** | WAL mode, foreign keys, constraints, compound indexes, and zero-latency local queries. |
| **Interactive Map & GIS** | ✅ **Live & Verified** | Centered on Uttarakhand with color coding (Green, Yellow, Red, Grey), tile switching, and coordinate privacy fuzzing. |
| **Full Bilingual i18n** | ✅ **Live & Verified** | Instant toggle between English and Hindi (हिन्दी) across all pages, forms, and safety alerts. |
| **Duplicate Spring Detection** | ✅ **Live & Verified** | Haversine distance (&lt;500m) and name matching in the same village/district. |
| **Field Inspections & Flow Trends** | ✅ **Live & Verified** | Discharge recording in L/min, measurement method, water pH, and historical trend tables. |
| **Catchment Revival Tracking** | ✅ **Live & Verified** | Intervention catalog (contour trenches, oak planting) and pre/post flow comparisons. |
| **In-App Notification Center** | ✅ **Live & Verified** | Auto-alerts for dry springs, trickling flow, and overdue inspections. |
| **CSV Formula Injection Defense** | ✅ **Live & Verified** | Sanitizes all export cells starting with `=`, `+`, `-`, `@`. |
| **Google Sheets & Google Drive** | ⚠️ **Architected with Local Storage Fallback** | All 6 tab schemas and export generators are fully implemented. To stream rows live to an external Google Sheet, provide `GOOGLE_SERVICE_ACCOUNT_EMAIL`, `GOOGLE_PRIVATE_KEY`, and `GOOGLE_SPREADSHEET_ID` in `.env`. |
| **Gemini AI Multimodal Vision** | ⚠️ **Architected with Advisory Heuristics Fallback** | Built-in advisory engine runs visual analysis with strict safety caveats. To connect Google Gemini Vision API, supply `GEMINI_API_KEY` in `.env`. |
