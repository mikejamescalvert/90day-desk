# 90-Day Desk (CRM)

Dec 5th 2026. The working site for the $1M-by-Mar-4th plan. One folder, no server, no build, no dependencies.

**Two ways in, one app, one data file:**
1. **Hosted (always on, with login wall):** **https://desk.darkascensionlabs.com/** — the repo `mikejamescalvert/90day-desk` on GitHub Pages, in front of which stands a **Cloudflare Access wall** (free tier, $0, on his own Cloudflare): sign in with **Google — mikejamescalvert@gmail.com only** (Access app "90-Day Desk CRM"; anyone else gets the sign-in page, no new accounts). The subdomain is orange-proxied in his studio zone (CNAME → the Pages site, commit 8531455). No server to start; open it in Chrome/Edge on any machine, sign in once, and it's just there. The repo stays public (Pages on a *private* repo needs a paid GitHub plan, his is free) — the wall is what stands in front of it; the on-disk data file stays the private copy either way (whatever isn't in the seed is never in the repo). Second factor (TOTP/passkey) is a one-toggle upgrade in the app's MFA tab — off for now. The LLC domain (`desk.calvertconsultingllc.com`) is the intended permanent home once filing + NS swap happen — then the Access app's destination just moves.
2. **Local:** double-click `index.html` (file://) — same app, fully offline, no wall.

Both entry points connect to the same on-disk data file via the **Data file** button (below).

> Lives in `files\crm\` in the Dirty Work folder at Mike's explicit request (deviation from the "code goes in K:\Code\DirtyWork" rule, noted in `log\2026-12-05-crm-demo-todoist.md`).

## Views

- **Dashboard** — $1M progress (booked = cash received + receivables at book value), cash on hand (add/remove money events), the five dated gates (Dec 12th contingency, Dec 17th retainer gate, Dec 19th buy #1, Dec 21st sponsor pitch, Mar 4th stop) **each with its "who does what" walkthrough** (Coder vs Mike), funnel counters (outreach → screens → meetings → retainers → judgments bought), **next 7 days** (auto-assembled from gates + case-step due dates), and a global activity log.
- **Cases** — each case: stage dropdown, face value, **book value** (counts toward $1M per the Q10 rule), step checklist with per-step notes/due dates **and a who-badge (Coder vs Mike)** (due dates feed the dashboard), a per-case log, add/delete steps (new steps get a who), and "new case from template."
- **Intake** — the source list (dockets, SOS/RECAP, marketplaces, news, referral asks) with editable status/last-checked, plus a **candidate queue** auto-scored 0–9 (≤8 yrs old +4, verified attachable +2, MI-docketable +2, no blocking bk +1; promote at ≥6). Promoting a candidate creates a case from the chosen workflow template.
- **States** — the unlock packages. Not a ranking: a prepared package per state. MI (home base) + six unlock states (NC, TX, FL, OH, IL, GA), each with verified duration + statutory cite, lien rule, a docket-search URL that was run live on Dec 5th 2026, the steps to run it, and a **real sample case pulled that day as proof** (e.g. NC's statewide judgment index, TX's free all-254-county search, FL's 20-yr period, OH's revival, IL's 7+7, GA's docket-reset).
- **Workflows** — the five playbooks: retainer (7 steps), buy-to-collect (9), PE pre-acq (5), demo case (the Killian pattern, 7), ops (recurring). Each has a "new case from this template" button.

## Where data lives

Three layers, in order of durability:

1. **The data file on disk — the durable copy.** The **Data file** button (top right): first click, pick a JSON file (suggested: `files\crm\90day-desk-data.json`). From then on, every change (checkboxes, notes, log entries, queue, counts) **auto-saves to that file** — dot: green = saved, amber = saving, red = needs re-pick — and the page **reconnects to the same file automatically** on every open (the handle is persisted in IndexedDB, per browser/origin). A browser that has never connected shows the seed until you click the button once and pick the file. The file wins over the browser cache; clicking the button again re-reads it from disk. Needs Chrome/Edge (File System Access API). The suggested file name is in `.gitignore`.
2. **localStorage** (key `dw-90day-desk-v1`) — the working cache, per browser. Instant and offline, but if you switch browsers or clear site data without a connected data file, changes stay with that browser.
3. **`data.js` — the seed**: meta, cash, gates (with needs), funnel, sources, candidate queue, the two seeded cases (Killian demo + LLC ops), the seven state packages (MI + six unlock states), the five workflow templates. Edit it to change the plan's shape. **Reset** goes back to it.

**Export** (top right) still works: downloads `90day-desk-YYYY-MM-DD.json` = seed + your changes — the travel file for another machine/browser (Import it there). **Import** restores from such a file and, with a data file connected, auto-saves it into the file too.

Rule of thumb: the data file is the durable copy now; still export a dated copy every Friday (ops step) as the point-in-time archive.

## Seeded as of Dec 5th

- Case **Demo #1 — MVE v. Killian** ($222,435.40, Holland MI, fully public — see `notes\2026-12-05-demo-case-killian.md`).
- Case **LLC + bank + EIN (MI)** (filing day; new portal `mibusinessregistry.lara.state.mi.us`).
- Candidate queue: the two RECAP threads (2011 FL individual bk, 2026 Leestma Ch. 11) pending PACER identity check.
