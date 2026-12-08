### FloraFix
Okay so whenever a plant starts dying, most people either guess what's wrong, dump random fertilizer on it, or run around to three different local nurseries just to find out none of them have the right fungicide. So I decided to build an app that actually connects the diagnosis to real local stock lol.

It's a two-sided marketplace built with React Native (Expo) and a Python FastAPI backend. You snap a photo of a sick leaf, the AI figures out what's killing it, gives u a treatment checklist, and points u straight to nearby shops that actually have the meds in stock.

---

### What is this?

Basically a plant care & local nursery marketplace with two sides to it:

* **For Plant Owners:** Snap or upload a leaf photo, run it through the AI disease scanner, get a step-by-step treatment checklist, compare prices across nearby verified nurseries, and pay using in-app wallet credits.
* **For Shop / Nursery Owners:** A dedicated role-based dashboard where local vendors can manage live inventory, list fertilizers/pesticides/supplies, and get matched with nearby buyers (built around a retailer subscription model).

### Stuff powering this
### The Stack
---

| Tech | Purpose | Why I picked it |
| :-- | :-- | :-- |
| React Native + Expo | Cross-platform mobile app | Way faster to test camera & UI on an actual phone without wrestling with native builds every 5 minutes |
| Glassmorphism UI + Native Camera | Frontend polish & leaf capture | Plain white forms are boring, plus u need direct camera integration to scan leaves cleanly |
| Python FastAPI | Backend API & ML diagnostic pipeline | Pivoted to FastAPI because handling image inference and async endpoints in Python is just way cleaner |
| PostgreSQL + PostGIS | Database & geolocation matching | Needed proper spatial queries to match sick plants with verified local inventory by distance |
| In-App Wallet & Offline Search | Credits, price comparison & caching | So u can compare shop prices and still browse cached searches when mobile data acts up |

### IMPORTANT RANT ABOUT LEAF PHOTOS

Do NOT take blurry, shadowed photos of a leaf from three feet away in terrible indoor lighting and expect the ML pipeline to magically save your monstera. Get close, use decent daylight, and focus on the actual spots or discoloration. Garbage input = garbage diagnosis.

### Software stuff

The frontend is built with Expo so you can run it straight on Android/iOS via Expo Go. The backend is written in Python using FastAPI and structured to stay stateless for easy deployment (like on Render), while PostgreSQL + PostGIS handles users, stores, products, disease treatments, and live inventory queries.

---

Note: Most local nurseries don't keep proper digital catalogs, which is the whole reason the vendor inventory portal and offline-friendly search exist alongside the AI scanner.

---

### How to run this

1) Clone the repo.

2) Spin up the FastAPI backend (install the Python dependencies, connect your PostgreSQL/PostGIS database, and start `uvicorn`).

3) `cd` into the frontend directory, install packages, and run `npx expo start`.

4) Open it on your phone, snap a photo of a leaf, and check the generated treatment checklist.

5) Pray your plant isn't already beyond saving.

---

### Images

<!-- Paste your GitHub drag-and-drop <img> tags here -->

---
If u haven't taken care of plants before, start with something practically unkillable like a pothos before buying expensive ones and blaming the app when they die.

---
(Disclaimer: the AI disease scan and treatment checklists are meant to guide u, not replace actual botanical or agricultural advice—don't overdose your soil with random chemicals and blame me).

Have fun ✌️

### ~GODSPEED
