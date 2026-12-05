// ============================================================================
// data.js — 90-Day Desk — single source of truth
// Dec 5th 2026. This file is the SEED. The UI (app.js) layers your changes
// (checkboxes, notes, queue entries, funnel counts, cash) from localStorage
// on top of it. "Export" writes one JSON file = seed + your changes;
// "Import" loads a previous export; "Reset" goes back to this seed.
// Plain JS, no build, no server — works over file:// (double-click index.html).
// ============================================================================

const SEED = {
  version: 1,

  meta: {
    name: "90-Day Desk — $1M by Mar 4th 2027",
    window: "Dec 4th 2026 → Mar 4th 2027 (90 days)",
    stop: "2027-03-04",
    target: 1000000,
    basis: "Cash received + receivables at book value (lesser of cost / verified attachable value)",
    updated: "2026-12-05",
  },

  cash: {
    // start = budget at window opening (not revenue). items = events after that
    // (+ deposit/fee, - buy/deposit). Booked progress counts only positive items.
    start: 25000,
    items: [],
  },

  gates: [
    { id: "g-det", kind: "contingency", date: "2026-12-12", label: "Detroit day trigger",
      detail: "0 signed retainers AND 0 meetings by Dec 12th → one Detroit office day Dec 13th–16th (3–4 offices, ~$300). Clean start = zero travel all quarter.",
      needs: [
        { who: "Coder", text: "Check the trigger Dec 12th (signed + meetings from the funnel above); if triggered, draft the Detroit office list (3–4, ~$300 budget, drive times)" },
        { who: "Mike", text: "If triggered: pick the 3–4 offices from the list and block the drive days. Not triggered: do nothing (zero travel all quarter)" },
      ] },
    { id: "g-gate", kind: "gate", date: "2026-12-17", label: "Retainer gate",
      detail: "No retainer signed by Dec 17th → target drops to $500–600K (~$600–800K with book value). Not $1M.",
      needs: [
        { who: "Coder", text: "Pull retainer status; if no signature, recompute the floor and the book-value position; write the re-priced plan in one page" },
        { who: "Mike", text: "Decide on the floor: press on at $500–800K (book value rule) or stop. Either way the work done stands (proof-of-work, target list, first buy)" },
      ] },
    { id: "g-buy", kind: "buy", date: "2026-12-19", label: "Buy #1 window closes",
      detail: "Retainer deposit + own cash → first judgment: young (≤8 yrs on the MI 10-yr clock), asset-verified, priced off verified attachable value. Register + lien + first garnish.",
      needs: [
        { who: "Coder", text: "Prep the buy package on the chosen judgment: assign agreement, MI registration (starts the 10-yr clock), judgment lien (both printed expirations), first garnishment draft" },
        { who: "Mike", text: "Approve the price (we negotiate from verified attachable × 1–7¢, never face) and release funds (retainer deposit + own cash; seller financing OK)" },
      ] },
    { id: "g-sponsor", kind: "ops", date: "2026-12-21", label: "Sponsor pitch (day ~21)",
      detail: "Non-recourse profit share, 90-day stop, book-value rule stated in the one-page terms. Pitch with a signed deal in hand — earned, not assumed.",
      needs: [
        { who: "Coder", text: "Write the one-page terms: non-recourse profit share, 90-day stop, book-value rule (lesser of cost / verified attachable), face cap" },
        { who: "Mike", text: "Pick the sponsor from the candidate list; the first call is 15 min — the signed deal is the whole pitch" },
      ] },
    { id: "g-stop", kind: "gate", date: "2027-03-04", label: "Stop date",
      detail: "Window ends. Book value: receivables count at lesser of cost / verified attachable value. Post-stop collection tail is upside we keep.",
      needs: [
        { who: "Coder", text: "Book tally (cost / verified attachable per receivable), final activity log, archive the CRM export" },
        { who: "Mike", text: "Decide: keep the post-stop collection tail (upside we own) or sell the book" },
      ] },
  ],

  funnel: [
    { id: "outreach", label: "Cold outreaches", target: 300, count: 0,
      note: "MI-first (~95 names: docket filers, bar sections, directories). 100% cold — zero warm intros (Q2)." },
    { id: "screens", label: "Free screens run", target: 30, count: 0,
      note: "The hook: they send a name, we return findings in 24h." },
    { id: "meeting", label: "Meetings / calls", target: 20, count: 0 },
    { id: "retainer", label: "Retainers signed", target: 3, count: 0,
      note: "50% deposit, fixed scope, no guaranteed outcome. First dollars in 3–14 days (Q1 shape)." },
    { id: "bought", label: "Judgments bought", target: 2, count: 0,
      note: "Priced off verified attachable value (1–7¢ of face, median ~1.2¢), never face." },
  ],

  sources: [
    { name: "Livingston Co. Circuit Court docket (Howell)", pull: "Civil dockets $25K+ → filers (creditor's-rights first) + young judgments to buy", cost: "$0 online", status: "mapped", last: "2026-12-05" },
    { name: "Wayne / Oakland / Washtenaw / Kent dockets", pull: "Same — the name source for the ~95-name MI target list", cost: "$0 online", status: "mapped", last: "2026-12-05" },
    { name: "MI SOS — MiBusiness Registry (mibusinessregistry.lara.state.mi.us)", pull: "Entity searches (free, no login); UCC-1s when the UCC section is back", cost: "$0 (search)", status: "partial — UCC section down Dec 5th", last: "2026-12-05" },
    { name: "RECAP / CourtListener (no login)", pull: "Bankruptcy check on every debtor before we buy: name + state", cost: "$0", status: "active", last: "2026-12-05" },
    { name: "Judgment marketplaces (JDBuySell etc.)", pull: "Single judgments and portfolios, MI bias", cost: "$0 to browse; fees per deal", status: "not started", last: null },
    { name: "News / press (judgment announcements)", pull: "New $100K+ verdicts and affirmations — fresh targets with a paper trail", cost: "$0", status: "ongoing", last: null },
    { name: "Referral asks (cold-adjacent)", pull: "\"Anyone you know with money owed to them?\" — week 2. Still cold: we do the work, they name the person.", cost: "$0", status: "week 2", last: null },
  ],

  // Candidate queue: scored 0–9 by app.js. Flags: ageYears ≤ 8 (+4),
  // attachable asset verified (+2), MI-docketable/registrable (+2), no blocking bk (+1).
  // Promote at ≥6.
  candidates: [
    { name: "Leestma Management LLC — M.D. Fla. Ch. 11 (filed 2026-04-01)", county: "M.D. Fla.", face: null, ageYears: 0.7, attachable: true, miDocketable: false, noBkBlock: false,
      note: "Dredging co \"purchased by its owner David Killian\". If it's our Killian: a 2026 business bk = payment source / red flag. PACER identity check Dec 6th." },
    { name: "David Killian — 2011 M.D. Fla. individual bk (6:11-bk-07243)", county: "M.D. Fla.", face: null, ageYears: 15, attachable: false, miDocketable: false, noBkBlock: true,
      note: "Name match, discharged 2011 — predates the 2020 debt, so it does NOT block the judgment if it's him. PACER confirm identity Dec 6th." },
  ],

  cases: [
    {
      id: "killian-demo",
      title: "Demo case #1 — MVE v. Killian",
      kind: "demo",
      debtor: "David Killian (Holland, MI — Leelanua Co.)",
      creditor: "Mississippi Valley Equipment Co. (MO)",
      face: 222435.40,
      jurisdiction: "MO (Jackson Co. 21SL-CC03110) → register in MI",
      stage: "Demo / proof-of-work",
      steps: [
        { text: "Find the judgment + full opinion (free sources)", done: true, when: "2026-12-05", who: "Coder",
          note: "ott.law / FindLaw / Justia / courts.mo.gov slip (id=222435.40 → $222,435.40: 106,386.20 + 60,858.46 + 55,190.74). Affirmed 2025-10-21." },
        { text: "MI statewide case search — is it docketed here?", done: true, when: "2026-12-05", who: "Coder",
          note: "20 hits for KILLIAN, all different people → NOT docketed in MI. 10-yr clock unstarted; first to register controls the clock." },
        { text: "Bankruptcy check (RECAP, no login)", done: true, when: "2026-12-05", who: "Coder",
          note: "No MI/MO case. 2 threads → PACER: 2011 FL individual bk; 2026 Leestma Ch. 11." },
        { text: "Entity web (MI SOS — new LARA portal)", done: true, when: "2026-12-05", who: "Coder",
          note: "3 LLCs, all 13229 Riley St Holland. Elite Seawalls (2020): agent = his mother Cindy Boersema; restored to good standing 2025-09-09. Nautical Needle (2005, mom's shop): same agent. Elite Lifts & Automated Covers (2016): agent = David Killian himself; NOT in good standing since Feb 2018." },
        { text: "UCC-1s on the 3 entities + David Killian", done: false, due: "2026-12-06", who: "Coder",
          note: "SOS UCC system down Dec 5th (apps1; new portal doesn't host UCC yet). Retry Dec 6th." },
        { text: "Leelanau ROD — KILLIAN as grantee (free index 1962→2026)", done: true, when: "2026-12-05", who: "Coder",
          note: "0 deeds for David; family lot Lee Point Sub L11, Bingham Twp (1971→1974, parents' generation); 0 for Boersema / Nautical Needle → shop likely leased. His attachables = bank accounts, equipment, income." },
        { text: "Mini-report published (proof-of-work)", done: true, when: "2026-12-05", who: "Coder",
          note: "notes/2026-12-05-demo-case-killian.md" },
        { text: "Run the 30-min live dig on Zoom (primer §10) — the pitch, performed", done: false, due: "2026-12-06", who: "Mike",
          note: "This case is the demo. Walk one real judgment live; the dossier is the product, this is the sample." },
      ],
      log: [
        { date: "2026-12-05", text: "Full OSINT pass. $222,435.40 judgment (entered 2024-07-24, affirmed 2025-10-21). Not docketed in MI. 3 LLCs located — two with his mother as registered agent at the same address, one with himself (out of good standing since 2018). No Leelanau land in his name. UCC pending Dec 6th." },
      ],
    },
    {
      id: "llc-ops",
      title: "LLC + bank + EIN (MI)",
      kind: "ops",
      debtor: "—",
      creditor: "—",
      face: 0,
      jurisdiction: "MI",
      stage: "In progress — filing Dec 5th",
      steps: [
        { text: "Pick name (LLC) + availability check on the new portal", done: false, due: "2026-12-05", who: "Mike",
          note: "Tell me 2–3 candidates; I'll run availability on mibusinessregistry.lara.state.mi.us before you file." },
        { text: "Create MiLogin for Business (old credentials did NOT transfer)", done: false, due: "2026-12-05", who: "Mike" },
        { text: "File Articles of Organization — $25 (mibusinessregistry.lara.state.mi.us)", done: false, due: "2026-12-05", who: "Mike",
          note: "Self-agent = home address public (see LLC instructions). Filing backlog: processed through 11/30 as of Dec 5th — expect a few days to certificate." },
        { text: "EIN — SS-4 online, free, instant letter", done: false, due: "2026-12-05", who: "Mike",
          note: "irs.gov SS-4 online = immediate PDF letter (phone = 4–5 weeks by mail — don't)." },
        { text: "Business bank (remote onboarding, no personal guarantee)", done: false, due: "2026-12-07", who: "Mike",
          note: "Bring: certified Articles copy (order after approval) or filing receipt + EIN letter + ID + operating agreement. Pick no-min, no-guarantee." },
        { text: "Operating agreement (single-member; keep in files\\llc\\, never filed)", done: false, due: "2026-12-07", who: "Coder",
          note: "I draft; you review (attorney review optional ~$500–1K, in the contract-pack budget)." },
        { text: "Calendar it: LLC annual report due Feb 15, 2027 — $25, online only", done: false, due: "2026-12-07", who: "Coder",
          note: "Lives in this CRM (gates) + Todoist." },
      ],
      log: [
        { date: "2026-12-05", text: "Portal migration: old apps1.michigan.gov timing out; businessonline.michigan.gov dead (DNS gone). New: mibusinessregistry.lara.state.mi.us (live since June 23, 2025). Instructions: notes/2026-12-05-llc-instructions.md." },
      ],
    },
  ],

  // =====================================================================
  // states — the unlock packages. Each one is PREPARED, not just ranked:
  // verified duration + statutory cite, lien rule, a working docket-search
  // URL (tested Dec 5th 2026), the concrete steps to run it, and a real
  // sample case pulled live that day as proof.
  // prep: "ready" = everything above verified live; "planned" = URL mapped,
  //        not yet exercised end-to-end.
  // =====================================================================
  states: [
    {
      id: "mi", abbr: "MI", name: "Michigan", tier: "Home base",
      prep: "ready",
      unlock: "Home base — every out-of-state judgment we buy gets registered here to start a fresh clock; Livingston/Wayne dockets are the name source for the whole retainer machine.",
      duration: "10 yrs, courts of record (MCL 600.5809(3)), renewable (SCAO MC 390); 6 yrs non-record/small-claims",
      lien: "Judgment lien 5 yrs + one re-recording; both expiration dates must print on the lien (MCL 600.2805)",
      search: { name: "MI statewide case search (courts.michigan.gov)", url: "https://courts.michigan.gov/casework", access: "Free, no login. 20 hits for KILLIAN Dec 5th — all different people = not docketed." },
      steps: [
        "Buy young: entered ≤ ~8 yrs on the 10-yr clock, asset-verified",
        "Register the foreign judgment in the MI circuit court (starts the 10-yr clock — first to register controls it)",
        "Record the judgment lien (both printed expirations; 5 yrs + one re-recording)",
        "Garnish / settle; log recovery → book value at lesser of cost / verified attachable",
      ],
      sample: { case: "MVE v. Killian (the demo)", no: "21SL-CC03110 (Jackson Co., MO) — $222,435.40, affirmed 2025-10-21", court: "MO → MI", detail: "NOT docketed in MI (20 KILLIAN hits, all different people). Clock unstarted — the pattern every buy follows." },
      found: "2026-12-05",
    },
    {
      id: "nc", abbr: "NC", name: "North Carolina", tier: "T1 — flagship",
      prep: "ready",
      unlock: "A statewide JUDGMENT INDEX (N.C.G.S. 7A-109(b)(6)): every new judgment from every county lands in one free searchable register — name, business name, case number, or date range, no login. Pipeline before we spend a dollar.",
      duration: "10 yrs, renewable (N.C.G.S. 1-47(1)); fresh pro-creditor tolling ruling, NC Supreme Court, Oct 23rd 2026",
      lien: "10-yr lien on real property (N.C.G.S. 1-234)",
      search: { name: "NC Judgment Search — statewide index", url: "https://portal-nc.tylertech.cloud/app/NCJudgmentSearch", access: "Free, no login. CAPTCHA challenge every 10 min for anonymous users — pace the queries." },
      steps: [
        "Query the Judgment Index by party name / business name / case number (date range from/to available)",
        "Confirm age on the 10-yr clock + lien eligibility; cross-check the county docket via the NC eCourts Portal (portal-nc.tylertech.cloud/Portal)",
        "Register the foreign judgment in the NC district court; record the 10-yr real-property lien",
        "Wage garnishment / execution; log recovery",
      ],
      sample: { case: "Niche Suites, LLC v. Mattie A. Smith", no: "25CV003828-000", court: "Alamance County", detail: "Indexed Jul 30th 2025, status Active, $1,838.50 itemized on the record view. The index held 8,543 active judgments under this one common name." },
      found: "2026-12-05",
    },
    {
      id: "tx", abbr: "TX", name: "Texas", tier: "T1 — volume",
      prep: "ready",
      unlock: "The only state with a FREE statewide docket search across ALL 254 counties (re:SearchTX Basic plan) plus a free appellate portal (TAMES). Biggest civil docket on the map — volume + free search = the buy machine's second engine.",
      duration: "10 yrs; judgment goes dormant without a writ of execution (Tex. Civ. Prac. & Rem. Code §34.001), revival allowed",
      lien: "Judgment lien on real property per county (recorded in the county clerk's office where the real property sits)",
      search: { name: "re:SearchTX — all 254 counties (Tyler)", url: "https://research.txcourts.gov/CourtRecordsSearch/ui/Home/searchAllCounties", access: "Basic plan = FREE (search + advanced search; Premium $8/mo); all district & county courts mandated integrated by Nov 2025. Appellate: TAMES (search.txcourts.gov/Case.aspx) free, no login." },
      steps: [
        "Search re:SearchTX by party name / case number across all counties",
        "Verify age; keep the clock alive with a writ or renewal (revival available if it goes dormant)",
        "Register the foreign judgment in the TX district court (registration starts a fresh 10-yr period)",
        "Writ of execution / garnishment; log recovery",
      ],
      sample: { case: "Cassandra Elaine Smith v. Coventry Neighborhood Association", no: "COA 02-26-00735-CV (2nd Ct. App., Fort Worth)", court: "Appeal from 24-3579-CV, 232nd Dist. Ct., Tarrant County", detail: "Filed Nov 6th 2026 (contract); docketing statement Nov 16th; record due Dec 7th 2026. Full trial→appellate chain visible in TAMES, free." },
      found: "2026-12-05",
    },
    {
      id: "fl", abbr: "FL", name: "Florida", tier: "T1 — duration",
      prep: "ready",
      unlock: "The longest judgment life in the unlock list — 20 years for courts-of-record judgments (Fla. Stat. §95.11(1)) plus a 10+10-year lien (Fla. Stat. §55.10). Buy a 20-year asset; the lien outlives most competitors' efforts.",
      duration: "20 yrs, courts of record (Fla. Stat. §95.11(1)); 5 yrs non-record / foreign unless docketed as a domestic action (95.11(2)(a))",
      lien: "Recorded 10-yr judgment lien, renewable once for 10 more (Fla. Stat. §55.10)",
      search: { name: "ACIS — FL appellate docket (1st–6th DCA + SCOTUS)", url: "https://acis.flcourts.gov/portal/search/case", access: "Free, no registration. Court dropdown + filed-date presets ('in the last month'), 'Limit to Open Cases'. Trial level: per-county eFLECC sites." },
      steps: [
        "ACIS: pick a district (e.g. 3rd DCA Fort Lauderdale), filed-date window, 'Limit to Open Cases' — fresh civil judgments with a paper trail",
        "Verify the court of record + 20-yr period; for our MO/MI buys, foreign-judgment docketing (Fla. Stat. §55.101) gives a 5-yr period here",
        "Record the 10-yr lien (renewable +10); garnish / execute; log recovery",
      ],
      sample: { case: "3rd DCA last-month open civil docket = 221 cases (Nov 5th–Dec 5th 2026)", no: "3D2026-2602 · 3D2026-2611", court: "3rd DCA (Fort Lauderdale)", detail: "PMI Mortgage Ins. Co. v. Osmani Ramirez (docketed Dec 3rd, Open) and Donna M. Smith v. SafePoint Ins. Co. (Dec 4th, Open) — two live civil samples from one query. The Killian FL bankruptcy threads (2011 individual Ch. 7; 2026 Leestma Ch. 11) live in this state's docket." },
      found: "2026-12-05",
    },
    {
      id: "oh", abbr: "OH", name: "Ohio", tier: "T2 — revival",
      prep: "ready",
      unlock: "The revival state: 5-yr dormancy for private judgments (R.C. 2329.07(A)(1)) but you can revive within 10 yrs of dormancy (R.C. 2325.15 / 2325.18) — a judgment can live ~15 yrs total. Dead-looking judgments come back to life; that's the edge.",
      duration: "5-yr dormancy for private judgments (R.C. 2329.07(A)(1)); revivable within 10 yrs of dormancy (R.C. 2325.15 / 2325.18) → ~15 yrs total",
      lien: "Judgment lien / execution per R.C. 2329 / 2325 series; revival restarts collection authority",
      search: { name: "Per-county clerk sites (Hamilton = courtclerk.org)", url: "https://www.courtclerk.org/records-search/name/", access: "Free, no login. Hamilton name search: court checkboxes (Common Pleas Civil), last/first name, date range. Site warns against bulk-mining — pace queries (1–2/day). Also: Franklin (fcdcfcjs.co.franklin.oh.us), Greene (courts.greenecountyohio.gov), re:SearchOH (Tyler, subset of counties)." },
      steps: [
        "County clerk name search (courtclerk.org for Hamilton): Common Pleas Civil checkbox + name + date range → recent case numbers",
        "Open the case summary (free) for filing date, type, parties; look for 'CJ — Certificate of Judgment' types",
        "Before buying anything here, check revival status (dormant? within the 10-yr revival window?)",
        "Register foreign judgment (R.C. 2329.02 et seq.); revive if applicable; execute; log recovery",
      ],
      sample: { case: "State of Ohio v. Sha Kim J Smith et al.", no: "CJ26034273", court: "Common Pleas Civil, Hamilton County (Cincinnati)", detail: "Case type 'CJ — Certificate of Judgment', filed Nov 20th 2026 — a judgment document 15 days old, found by one name query. 4 new 2026 Common Pleas civil hits for the same search." },
      found: "2026-12-05",
    },
    {
      id: "il", abbr: "IL", name: "Illinois", tier: "T2 — big docket",
      prep: "ready",
      unlock: "Chicago's civil docket + a revivable 7+7: 7-yr period revivable for another 7 (735 ILCS 5/12-108; revival via 2-1601). re:SearchIL (Tyler) is the statewide index; every county clerk has a free e-search (DuPage verified).",
      duration: "7 yrs (735 ILCS 5/12-108), revivable for another 7 (2-1601); foreign judgments register under 735 ILCS 5/11-211 et seq. (Uniform Enforcement of Foreign Judgments Act)",
      lien: "Judgment lien recorded with the county recorder (735 ILCS 5/12-110); revives with the judgment",
      search: { name: "re:SearchIL (Tyler, statewide) + county clerk e-search", url: "https://researchil.tylerhost.net/CourtRecordsSearch/Home", access: "re:SearchIL: free registration (same Tyler platform as re:SearchTX). County level verified: DuPage (epay.dupagecircuitclerk.gov) — name search, 179 pages of defendants under one common name, per-defendant case lists with number/type/status, free no login." },
      steps: [
        "re:SearchIL (register free) for statewide coverage, or go county-by-county via clerk e-search (DuPage verified working Dec 5th)",
        "Second District Appellate (Elgin) covers DuPage — opinions portal (illinoiscourts.gov/Opinions) filters by 90 days / district / slip-final",
        "Verify the 7-yr period + revival eligibility; register the foreign judgment (735 ILCS 5/11-211 et seq.) for a fresh period",
        "Record the judgment lien; garnish; log recovery",
      ],
      sample: { case: "Litke v. Minsky · U.S. Bank Trust N.A. v. Middaugh", no: "2026 IL App (2d) 260299-U · 2026 IL App (2d) 250435-U", court: "2nd District Appellate (Elgin) — DuPage's appellate court", detail: "Filed Oct 21st 2026 (7 weeks ago) and May 20th 2026 — both civil, both live on the state's own opinions portal (Rule 23, slip). U.S. Bank as creditor = exactly the profile of judgments we buy." },
      found: "2026-12-05",
    },
    {
      id: "ga", abbr: "GA", name: "Georgia", tier: "T2 — docket-reset",
      prep: "ready",
      unlock: "The docket-reset state: each docket entry restarts the 7-yr dormancy clock (O.C.G.A. 9-12-60(a),(b)) and a dormant judgment still has a 3-yr revival window (9-12-61). Actively-litigated judgments stay young — and the GA Court of Appeals docket search is free and public since 2003.",
      duration: "7-yr dormancy, each docket entry restarts it (O.C.G.A. 9-12-60(a),(b)); 3-yr revival window once dormant (9-12-61)",
      lien: "Judgment lien / execution per O.C.G.A. 9-11 / 9-12; foreign judgments registered under O.C.G.A. 9-12-11 et seq.",
      search: { name: "GA Court of Appeals docket search + re:SearchGA (Tyler)", url: "https://www.gaappeals.gov/docket-search", access: "Docket search: free, no login, cases since 2003 (965 hits for 'Smith v.' — 33 of them 2026). No statewide trial-level case search; re:SearchGA covers a subset of counties (Cherokee, Clayton, Fulton, Gwinnett…); PeachCourt (paid) for wider trial coverage." },
      steps: [
        "GA Court of Appeals docket search: party text, case number, or trial-court number — free, since 2003",
        "Trial level: re:SearchGA (Tyler, free) for covered counties; per-county clerk sites otherwise",
        "Check the dormancy math: last docket entry + 7 yrs; if dormant, is it inside the 3-yr revival window?",
        "Register foreign judgment (O.C.G.A. 9-12-11 et seq.); execute / revive; log recovery",
      ],
      sample: { case: "Geraldine (Jerri) Smith v. Board of Zoning Appeals et al.", no: "A27D0347 (trial 2026CV01082)", court: "GA Court of Appeals", detail: "Docketed Nov 9th 2026, status 'Disposition Made' — a 4-week-old appeal on the public docket, no login. 33 'Smith v.' cases docketed at the GA Court of Appeals in 2026 alone." },
      found: "2026-12-05",
    },
  ],

  workflows: {
    retainer: {
      title: "Retainer (pre-sold) — 7 steps, first dollars in 3–14 days",
      intro: "Q1 shape: 50% deposit, fixed scope, no guaranteed outcome. \"Not a lawyer = fixed price, no billable hours.\"",
      steps: [
        "Free screen — they send a name; we return findings in 24h (the hook)",
        "15-min call — assets, timeline, what they actually need",
        "One-page scope + fixed price (Standard $15K/10d · Deep $40K/20d · War-Room $75–150K/10d)",
        "Sign MSA + SOW; take 50% deposit (cash in)",
        "Dig days 1–3: dockets, entities, UCC, property, bankruptcy",
        "Interim memo: attachable value + recommended collection path",
        "Full dossier + (if scoped) register / lien / first garnish; final invoice (50%)",
      ],
    },
    buy: {
      title: "Buy-to-collect — 9 steps",
      intro: "Young (≤8 yrs on the MI 10-yr clock), asset-verified, priced off verified attachable value (1–7¢ of face, median ~1.2¢).",
      steps: [
        "Source the judgment (docket / marketplace / news)",
        "Verify: court of record (circuit 6th+), age ≤8 yrs, no renewal trap",
        "Docket check: home state + MI registration status (clock)",
        "Bankruptcy check (RECAP) — nothing that blocks or wipes it",
        "Obligor OSINT: entity web, UCC-1s, real property, business activity → verified attachable value",
        "Price: attachable value × 1–7¢ anchor; negotiate from the number, never the face",
        "Pay (retainer deposit + own cash; seller financing OK) — only after obligor verified (guardrail #4)",
        "Assign + register in MI (starts the 10-yr clock) + record judgment lien (both printed expirations — MCL 600.2805; 5 yrs + one re-recording)",
        "First garnishment / settlement demand; log recovery → book value at lesser of cost / verified attachable",
      ],
    },
    pe: {
      title: "PE pre-acq DD — 5 steps (the durable engine)",
      intro: "Sells to $5–50M deals; $75–300K per deal; recurring and predictable; the deal signs after our memo.",
      steps: [
        "Deal announcement → target name (trade press, 8-K, state filings)",
        "Entity web: all entities, owners, cross-holdings (SOS)",
        "Litigation both directions (state + federal dockets)",
        "On-paper liabilities: UCCs, judgments, leases, founder side ventures",
        "Pre-acq memo (fixed fee, delivered before signing) + optional close-out follow-on",
      ],
    },
    demo: {
      title: "Demo case playbook (the Killian pattern) — 7 steps",
      intro: "Turn a stranger's public judgment into proof-of-work. Any affirmed appellate opinion works.",
      steps: [
        "Find the judgment on appeal (the opinion = full fact pattern, free: ott.law / FindLaw / Justia / courts.mo.gov)",
        "Home-state docket check (MI case search) — registered? (clock status)",
        "Bankruptcy check (RECAP, no login)",
        "Entity web (all LLCs/corporations: agents, addresses, good standing)",
        "Property (county ROD index) + UCC-1s (SOS)",
        "Publish the mini-report (facts, records checked, what we'd do next, what it's worth)",
        "Use as the retainer pitch: the dossier IS the product — this is the sample",
      ],
    },
    ops: {
      title: "Ops (the unglamorous) — recurring",
      intro: "Infrastructure that keeps the machine running.",
      steps: [
        "LLC + bank + EIN (case: LLC ops)",
        "CRM hygiene: export JSON every Friday; everything written down (guardrail #6)",
        "Todoist weekly review = CRM gates + case next-steps (MCP)",
        "Records: every purchase receipted; every collection step in writing",
        "Feb 15: LLC annual report ($25, online only)",
      ],
    },
  },
};
