# Case Watch CRM: working context

This file is a handover. It records what was built in the Claude Code session that turned the attorney side of the Case Watch design into a working app, how the project is set up, and the rules that came out of the user's feedback. It was last updated on Dec 7, 2026.

---

## 1. Goal

Build the **attorney side** of the Case Watch CRM design as a working web app for **client review**. Every screen must be built from the design artifact. No layout is invented.

- **Design artifact:** https://claude.ai/artifact/MgVsKT1hg81RMWn3YTFDFs (the same artifact as https://claude.ai/code/artifact/a77a920b-ba41-44a8-9ca4-c1566b2b9b3e). The working page is **"[NMN] Attorney Role"** (page-1).
- **Live app for the client:** https://case-watch-crm.vercel.app
- **Local project:** `/Users/mac/Case Watch CRM`
- **Two-way sync:** when the user asks, changes made in the app are mirrored into the design artifact, and changes in the design are mirrored into the app.

---

## 2. Ground rules from the user (must follow)

1. **Always build from the design artifact.** Before building any screen, find its board in the artifact and port its markup and CSS. The user objected strongly to invented screens ("From where are you picking all these screens?"). This is also saved as a memory: `follow-design-artifact`.
2. **Use modals where the design uses modals.** For example, Create case is the simple "add patient, step 2" modal with a Patient field. A full-page Create case version was built and then **deleted** at the user's request.
3. **Compliance labels are "On track / At risk / Off track".** Never use colour names such as red or yellow.
4. **Everything belongs to the selected treatment.** Overview, appointments, compliance, treating providers and notifications all change when the treatment changes.
5. **No horizontal scroll anywhere in the app.**
6. **Mirror app changes into the design when asked.** Attorney-only CSS in the design goes in `project/attorney-sync.css`, linked only from attorney boards. Never change revamp.css or the other shared sheets in the design.
7. **Comment threads on the artifact:** read the comment, make the change, then reply in the thread. Don't resolve threads.

---

## 3. Tech stack and structure

- **Framework:** Vite 8, React 19, TypeScript, react-router-dom 7. No Tailwind.
- **Design CSS is used as is:**
  - `src/design/sheets/*.css` holds the design's shared sheets (tokens, bundle, revamp, flows, treatment, review, and others).
  - `src/design/pages/<Board>.css` holds each board's own CSS.
  - `src/design/sheets.json` maps each board to the sheets it links.
  - `DesignStyles({ board, extra })` in `src/design/DesignStyles.tsx` injects the right CSS for the current page.
  - `attorney-sync.css` is mapped to an empty string; its rules already live in `src/index.css`.
  - `dialogBoards(kind)` returns the extra boards a dialog needs.
- **Icons:** a sprite in `src/design/sprite.svg.txt`, used as `<Icon name="..."/>`.
- **Global overrides:** `src/index.css` holds the sidebar, tooltips, drawers, scrims, "All caught up" animation, avatar colours (`data-pc` 0 to 5), compliance dots, and similar.
- **`src/design/search-panel.css`** holds the global search styles, for boards that don't load revamp.css.
- **Converter for design boards:** `scratchpad/tool/convert.js` (`node convert.js <srcDir> <outDir>`). It downloads boards and outputs css/, jsx text, the sprite and sheets.json. The scratchpad is temporary, so keep a copy if you need it again.

### Data layer (demo data, resets on reload)

**`src/lib/patients-data.ts`** holds the seed patients.
- Each treatment owns its own appointments, requests, records, bills, settlement and to-dos.
- Overview, compliance, alerts and list summaries are worked out from that data by `hydrate()`.
- Helpers: `viewOf`, `overviewOf`, `complianceOf`, `historyOf`, `visitsOf`, `providersOf(p, tid)`, `treatmentsOf`, `primaryOf`, `TODAY = Nov 18 2026`, `fmtShort`, `parseApptDate`, `addDays`, `DIRECTORY`, `CMS` (the case managers).
- Invited patients carry `invitedOn`. Seeds include Grace Liu, Sofia Ramirez and Priya Shah.

**`src/lib/patients-context.tsx`** holds the actions:
- `addPatient`, `editPatient`, `setStatus`, `removePatient`
- `addCase` (optional code and case manager), `startTreatment` (returns the treatment id)
- `toggleTodo`, `decideRequest`, `decideAppointment`
- `tagRecord`, `addRecords`, `saveBill`, `setSettlement`
- **`createRequest`** (new in this session): creates a referral, order or procedure from a document and marks the document reviewed.

**`src/lib/review-data.ts`** (new in this session) builds the feeds for the Review pages:
- `reviewDocs` lists documents with their type, date and time.
- `approvalRows` splits requests into waiting and decided.
- `updatesOf` builds the Notifications activity feed.
- `pcOf` gives each name a stable avatar colour.
- `useIdSet` keeps read and completed states for the session.
- Form options: specialties, facilities and body parts.

### Routes (`src/App.tsx`)

| Route | Page | Design boards |
|---|---|---|
| `/sign-in`, `/create-account`, `/firm-details`, `/two-factor`, … | Auth pages | Auth boards |
| `/dashboard` | `Dashboard.tsx` | AT-01-Dashboard-v3-7jxm ("AT-01 Dashboard v3 copy") |
| `/patients` | `PatientsList.tsx` | FL-P01-Patients-list (All / Active / Invited chips) |
| `/patients/:id?t=&tab=&req=&bill=` | `PatientDetail.tsx`, `tabs.tsx` | Patient detail boards |
| `/cases` (`?tab=treatments`) | `CasesTreatments.tsx` | FL-P00a (cases), FL-P00b (treatments) |
| `/notifications` (`?tab=updates`) | `Notifications.tsx` | V2-02-Alerts, V2-02b-Alerts-reviewed |
| `/approvals` (`?tab=decided`) | `Approvals.tsx` | FL-AP01-Approvals |
| `/documents-to-review` (`?tab=reviewed&view=grid`) | `DocumentsToReview.tsx` | FL-R01, FL-R01b, FL-R08 |
| `/documents-to-review/:pid/:tid/:docId` | `ReviewDocument.tsx` | FL-R02, FL-R04, FL-R05, FL-R07 |
| `/providers`, `/case-managers`, `/settings` | ComingSoon placeholder | **not built yet** |

**Demo sign-in:** any email and password, then any 6-digit code.

---

## 4. What was built, in order

### Shell and sidebar
- The sidebar toggle is always visible, and the pinned state is saved.
- The sidebar has three groups:
  - **Workspace:** Dashboard, Cases, Treatments
  - **Review:** Notifications, Approvals, Documents to review
  - **People:** Patients, Providers, Case managers
- Help was removed.
- **Collapsed rail:** tooltips on hover and no ⌘K hint. A request for an open/close animation was rejected by the user, so it was not added.
- **Global search** (⌘K):
  - Uses real data, grouped into Patients, Providers, Documents and Alerts.
  - Keyboard: ↑ ↓ ↵ esc.
  - The selected row shows a chevron instead of the word "Open".
  - No Filters button and no Sort.

### Patients and the patient drawer
- No underline on patient names. Avatar colours stay the same for each patient.
- **Treating providers:** one Assigned provider; the rest are Referrals; at most 3 in total.
- **Drawers:** no scrim, except the notification detail drawer, which has a darker scrim and the × on the right.
- **Drawer header:** Call, Email and Edit icon buttons. Edit has no label, matching the patient detail page.
- **Needs attention items:**
  - Stacked, with no red or yellow labels.
  - The date shows first; the action button appears on hover.
  - The background tint follows severity.
  - The "<treatment> only" subtitle was removed.
  - The empty state is an animated "All caught up", centred.
- **Case tree dots** show the treatment's compliance colour.
- **Appointment tracker squares** show the date and status in a tooltip on hover.
- **Invited patients:**
  - Invited badge.
  - "Invite pending" panel with Resend invite and Create case.
  - Compliance shows "No track record".
  - Assign provider and case manager stay locked until a case exists.
  - Mirrored to the design as board **V2-01c-Invited-patient-drawer**.

### Cases and Treatments
- The page is ported from FL-P00a and FL-P00b, with expandable case rows and a treatments table and tracker view.
- **Treatments Status column:** status tags, from comment thread 21785c84.
- **"Alert" filter renamed "Compliance"**, with On track / At risk / Off track, from comment thread af3cdce7. Done in the design and the app.
- **Start case** opens the Create case modal with a Patient select. After the case is created, the Create treatment modal opens.

### Dashboard
- Rebuilt from "AT-01 Dashboard v3 copy":
  - KPIs with a week-over-week trend
  - Compliance boxes and donut
  - Needs attention tabs: Treatment gaps, Waiting on you, Docs, Providers
- The two bottom cards are **"Patients with no case"** and **"Patients with no treatment"**.
- The **"Today's batch"** change was synced to the design (version 683).

### Patients list
- The status filter became **All / Active / Invited chips**, from comment thread c1de8793. Done in the design and the app.

### Review flows (latest work, deployed)

**Notifications**
- **Alerts tab:** all patients' alerts, grouped into This week and Earlier.
  - Red or amber dot, plus an unread state.
  - Filter by patient; search.
  - Row actions: Open (goes to the patient on that treatment), Mark completed, Mark as unread.
- **Updates tab:** an activity feed for the last 10 days, grouped into Today, Yesterday and Earlier. It covers:
  - provider uploads
  - approval requests
  - bookings
  - check-ins
  - shipments
  - invites
- The Updates tab has All / Unread / Read chips, Mark all as read, and paging (8 per page).

**Approvals**
- **Waiting on you:** requests needing a decision, with how long each has waited.
- **Decided:** provider requests that were approved, rejected, shipped, completed or assigned.
- Filters: Patient, Provider and Type. Sort: Waiting longest or Latest. Search.
- A row opens the request drawer in the patient's Approvals tab.

**Documents to review**
- **Pending review / Reviewed tabs**, list or grid view.
- Filters: Patient, Provider and Document type. Sort and search.
- A row opens the document details dialog; "Review document" opens the review screen.
- **Review screen** (split view):
  - **Left:** the document, generated from the patient's own case. Page and zoom controls; Download shows a confirmation message only.
  - **Right:** Create requests, with Referral, Order and Procedure forms. Required fields are checked before submit.
  - Each form has a Records to attach section with "Attach more records".
- **Submit** creates the request on that treatment, marks the document reviewed, and opens the next pending document.
- **Mark as reviewed** asks for confirmation first, using the FL-R07 dialog.
- **Empty queue** shows the FL-R08 illustration: "All caught up" with Go to patients.

---

## 5. Design artifact edits made in this session

- Added `project/attorney-sync.css` and linked it from the attorney boards (88 boards).
- Updated these boards:
  - FL-P00c-Start-case
  - FL-P00b-Treatments-tab (status tags, Compliance filter)
  - FL-P01-Patients-list-1828 (chips and script)
  - Dashboard "Today's batch"
- New board V2-01c-Invited-patient-drawer (version 711), with its canvas.json entry.
- **Rules when editing the design:**
  - Write only under `project/`.
  - Re-read canvas.json right before sending the index.
  - Publish only the changed files.
  - Never overlap frames.
  - Don't verify unless asked.
- The Review flows (Notifications, Approvals, Documents to review) were built **from** the design. No design changes were needed for them.

---

## 6. Deployment (Vercel)

- **Project:** `case-watch-crm`, on the Vercel account `nauman-1084` (team nauman-staunchcos-projects). The project is linked through the `.vercel` folder.
- **`vercel.json`:** Vite framework, `npm run build`, output folder `dist`, and an SPA rewrite to `/index.html` for everything except `assets/`, `ds/` and `favicon`.
- **CLI:** installed in the session scratchpad at `scratchpad/vtool/node_modules/.bin/vercel`. That folder is temporary; if it's gone, reinstall the CLI or use `npx vercel`.
- **Deploy command:**

```bash
CI=1 vercel deploy --prod --yes
```

- **GitHub auto-deploy is not connected.** Vercel needs a GitHub Login Connection on the account first, so every update needs a manual deploy.
- **Last deploy:** the Review flows. All routes return 200.

---

## 7. Current state and open items

- **Git:** nothing is committed beyond "Initial commit"; all work is still untracked. Commit only when asked.
- **Not built yet:** Providers, Case managers and Settings (still ComingSoon placeholders).
- **Demo data** resets on page reload. There is no backend.
- **Known data quirk:** one seed request shows "-2 days ago" (a Hinged brace order with a future date).
- **Forked session:** "Attorney app auth flow (fork)" (`local_0a8c1fe3-…`) was forked from this chat.
- **The user's global rule for new visual design work** (websites, landing pages, new UI):
  1. Ask questions with options first.
  2. Show three rough directions.
  3. Polish only the chosen one.
  4. Run QA only on the approved final.

  For this app, the design artifact is the source of truth, so screens are ported rather than designed from scratch.

---

## 8. How to continue

1. Find the board for the screen in the "[NMN] Attorney Role" page of the artifact.
2. Download and convert it: CSS goes to `src/design/pages/`, sheets get merged into `src/design/sheets.json`, and the board's JSX is read to port its markup.
3. Build the page with `DesignStyles board="…"`, wrap it in `AppShell`, and connect it to `usePatients()` data.
4. Add the route in `src/App.tsx` and check it in the browser at 1440 width.
5. Run `npm run build`, then deploy (`CI=1 vercel deploy --prod --yes`).
6. If the user asks, mirror the change into the design artifact, following the rules in section 5.
