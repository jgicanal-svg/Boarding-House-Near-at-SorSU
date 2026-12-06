# SSU Bulan Campus Housing Portal — Complete Figma Prototype Code

This folder contains a standalone **Figma Plugin** (`manifest.json` + `code.js`) that programmatically generates **all 24 interactive desktop screens (`1440×900`)** and clickable prototype connections (`NAVIGATE`, `SMART_ANIMATE`, and `BACK`) covering every feature of the **Sorsogon State University – Bulan Campus Verified Student Housing & Boarding House Portal**.

## Full 24-Screen Feature Coverage

### Row 0 — Home, Verification & Shared Security Modals
1. `01 - Home Hero & Value Props` (`/`) — Sticky Navbar with SSU 1907 seal, `#4d0000` Hero, Query + Area Search Bar, 3 Trust Checkmarks, and 3 Value Proposition Cards.
2. `02 - Home Listings, Weather, FAQ & Footer` (`/`) — Featured Verified Listings, Open-Meteo `Bulan, Sorsogon Realtime Weather` widget, interactive Student FAQ accordion, and `#4d0000` Footer with Newsletter Banner.
3. `03 - How Boarding House Verification Works` (`/how-it-works`) — 3-step inspection pipeline and all 5 status badges (`AWAITING_VERIFICATION`, `VERIFIED`, `REJECTED`, `RESERVED & TAKEN`, `EXPIRED`).
4. `04 - Select Your Portal Access` (`/login`) — Role selection cards for Student, Owner, and Admin Verifier Portals.
5. `05 - Forgot & Reset Password (Brevo)` — Password recovery modal + `/reset-password` screen with `PasswordStrengthMeter`.
6. `06 - Google Sign-In Email Code Modal` — Email verification modal (6-digit code dispatched strictly via email via Brevo).

### Row 1 — Student Portal (Auth, Directory, Campus Map & Compare/Report)
7. `07 - Student Sign In` (`/student/login`)
8. `08 - Student Register & Password Meter` (`/student/login?mode=register`) — Live 4-bar `PasswordStrengthMeter` & 3 criteria rules.
9. `09 - Mandatory 6-Digit Email Activation` — Brevo OTP confirmation step.
10. `10 - Verified Listings (Grid + Filters)` (`/listings`) — Grid/Map switcher, `Recent Searches`, `Persistent Filters` sidebar, 8 amenities multi-select, and floating `Comparing 2 / 3 Boarding Houses` bar.
11. `11 - Verified Listings (Interactive Campus Map)` (`/listings` Map View) — Centered on SSU Bulan Campus Gate (`12.6712, 123.8721`) with 500m radius and clickable price pins.
12. `12 - Side-by-Side Compare & Report Modals` — 3-column comparison modal + `Report Inaccurate Listing` modal.

### Row 2 — Listing Detail Tabs, Print/Lightbox, Messages & Profile
13. `13 - Listing Detail: Overview & Facilities` (`/listings/:id`) — Photo carousel, Facebook/Messenger/Copy/Print/Report/Save actions, Checklist record, and Owner Inquiry form.
14. `14 - Listing Detail: Nearby & 500m Map` (`/listings/:id` Nearby Tab) — Walking (`~5 mins`), Tricycle (`~2 mins`), and Leaflet 500m radius map.
15. `15 - Listing Detail: Student Reviews & Ratings` (`/listings/:id` Reviews Tab) — Overall Score + Safety, Cleanliness, Responsiveness breakdown + student reviews.
16. `16 - Print Verification Record & Lightbox` — Printable accreditation sheet + fullscreen photo lightbox.
17. `17 - Messages & Schedule Viewing` (`/messages`) — Student/Owner threads, viewing appointments (`PENDING`/`ACCEPTED`), and `Schedule Boarding House Viewing` modal.
18. `18 - User Profile & Role Badge` (`/profile`) — Role badge, preset avatars, upload option, and profile form.

### Row 3 — Owner Portal & Admin Verifier Portal
19. `19 - Owner Sign In & Owner Registration` (`/owner/login`) — Both Sign In (`maria@bulanowner.com`) and Owner Registration with `PasswordStrengthMeter`.
20. `20 - Submit Boarding House & Owner Banner` (`/submit` + `OwnerBanner`) — Full owner/property form with all 9 amenities and `#4d0000` `OwnerBanner`.
21. `21 - Admin & Verifier Portal Sign In` (`/verifier/login`) — Official SSU 1907 circular seal, Google sign-in, and admin credentials (`verifier@sorsu.edu.ph`).
22. `22 - Verifier Dashboard: Stats & Analytics` (`/verifier/dashboard`) — 6 stat cards + Registration Trends, Active Listings by Status, and Cumulative User Growth charts.
23. `23 - Verifier Dashboard: Pending & Reports` (`/verifier/dashboard`) — `Pending Submissions Awaiting Verification` queue & `Student Flagged Listing Reports` table.
24. `24 - Verifier Checklist Inspection & Status` (`/verifier/listings/:id/verify`) — 3-point physical inspection checklist, Quick Status Management (`VERIFIED`, `RESERVED`, `TAKEN`, `EXPIRED`), Approve & Reject controls.

## How to Run in Figma Desktop

1. Open **Figma Desktop** and open a Figma Design file.
2. Go to **Plugins → Development → Import plugin from manifest...**
3. Select `figma-prototype/manifest.json`.
4. Run **Plugins → Development → SSU Bulan Housing Portal — Prototype Generator**.
5. Click **Present (▶)** in the top-right corner of Figma to launch the complete interactive prototype.
