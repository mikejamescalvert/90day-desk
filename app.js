// ============================================================================
// app.js — 90-Day Desk. Plain JS, no dependencies, works over file://.
// SEED (data.js) + overlay in localStorage. All mutations save immediately.
// ============================================================================
"use strict";

const CRM_KEY = "dw-90day-desk-v1";
const main = document.getElementById("main");
const navEl = document.getElementById("nav");
let S = load();
let view = "dashboard";

// ---------- persistence ----------
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function load() {
  try {
    const raw = localStorage.getItem(CRM_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && p.meta && Array.isArray(p.cases)) return p;
    }
  } catch (e) { console.warn("overlay load failed:", e); }
  return clone(SEED);
}
function save() {
  try { localStorage.setItem(CRM_KEY, JSON.stringify(S)); }
  catch (e) { console.warn("save failed:", e); }
  saveToFile();
}

// ---------- data file: a real JSON on disk, auto-saved (File System Access) ----------
// One click on "Data file" picks a JSON file (suggested: files\crm\90day-desk-data.json).
// From then on every save() also writes there, and the file handle is persisted in
// IndexedDB so the page reconnects to the same file on the next open. The file is
// the durable copy; localStorage is the cache. Needs Chrome/Edge.

const IDB_NAME = "dw-90day-desk";
const IDB_STORE = "handles";
let dataFileHandle = null;
let writeChain = Promise.resolve();

function openIDB() {
  return new Promise((res, rej) => {
    const r = indexedDB.open(IDB_NAME, 1);
    r.onupgradeneeded = () => { try { r.result.createObjectStore(IDB_STORE); } catch (e) { /* exists */ } };
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  });
}
async function idbPut(key, val) {
  const db = await openIDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(IDB_STORE, "readwrite");
    tx.objectStore(IDB_STORE).put(val, key);
    tx.oncomplete = () => { db.close(); res(); };
    tx.onerror = () => { db.close(); rej(tx.error); };
  });
}
async function idbGet(key) {
  const db = await openIDB();
  return new Promise((res, rej) => {
    const tx = db.transaction(IDB_STORE, "readonly");
    const rq = tx.objectStore(IDB_STORE).get(key);
    rq.onsuccess = () => { db.close(); res(rq.result); };
    rq.onerror = () => { db.close(); rej(rq.error); };
  });
}

function toast(msg) {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove("show"), 6000);
}

function setDot(state) {
  const d = document.getElementById("df-dot");
  if (d) d.className = "df-dot" + (state ? " " + state : "");
}

function dfButtonTitle() {
  const btn = document.getElementById("btn-datafile");
  if (btn && dataFileHandle) btn.title = "Connected: " + dataFileHandle.name + " — every change auto-saves there. Click to re-read from disk.";
}

function saveToFile() {
  if (!dataFileHandle) return;
  const handle = dataFileHandle;
  const snap = JSON.stringify(clone(S), null, 2);
  setDot("pending");
  writeChain = writeChain.then(async () => {
    try {
      const w = await handle.createWritable();
      await w.write(snap);
      await w.close();
      setDot("saved");
    } catch (e) {
      setDot("error");
      toast("Data file save failed (" + e.message + ") — click \u201cData file\u201d to reconnect.");
    }
  });
}

async function reloadFromFile(adopted) {
  let p = null;
  try {
    const f = await dataFileHandle.getFile();
    const text = await f.text();
    if (text.trim()) p = JSON.parse(text);
  } catch (e) {
    if (adopted) { toast("\u201c" + dataFileHandle.name + "\u201d is empty or unreadable \u2014 writing the current data into it."); saveToFile(); }
    else { setDot("error"); toast("Data file read failed (" + e.message + ") \u2014 click \u201cData file\u201d to reconnect."); }
    return;
  }
  if (p && p.meta && Array.isArray(p.cases)) {
    S = p; save();
    if (adopted) toast("\u201c" + dataFileHandle.name + "\u201d connected \u2014 it\u2019s now the source of truth; changes auto-save there.");
  } else if (adopted) {
    toast("\u201c" + dataFileHandle.name + "\u201d isn\u2019t a Desk file \u2014 seeded it with the current data.");
    saveToFile();
  } else {
    setDot("error");
    toast("Data file \u201c" + dataFileHandle.name + "\u201d isn\u2019t a Desk file \u2014 click \u201cData file\u201d to re-pick it.");
  }
}

async function connectDataFile() {
  if (dataFileHandle) { await reloadFromFile(false); return; }
  if (!window.showOpenFilePicker) {
    toast("Auto-saving to a file needs Chrome or Edge (File System Access). On this browser, use Export/Import as the travel file.");
    return;
  }
  try {
    const handles = await window.showOpenFilePicker({
      modes: "readwrite", multiple: false,
      types: [{ description: "JSON", accept: { "application/json": [".json"] } }],
    });
    dataFileHandle = handles[0];
    await idbPut("file", dataFileHandle);
    dfButtonTitle();
    await reloadFromFile(true);
  } catch (e) {
    if (e && e.name !== "AbortError") toast("Data file: " + e.message);
  }
}

async function initDataFile() {
  if (!window.indexedDB) return;
  try {
    const h = await idbGet("file");
    if (!h) return;
    dataFileHandle = h;
    dfButtonTitle();
    try { window.dispatchEvent(new CustomEvent("desk-datafile", { detail: { handle: dataFileHandle } })); } catch (e) { /* debug hook */ }
    await reloadFromFile(false);
    saveToFile();
  } catch (e) { /* no persisted handle yet */ }
}
function todayISO() {
  const d = new Date();
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}
// Mike's date style: "Dec 5th"
function fmtDate(iso) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return iso;
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const suffix = d === 1 ? "st" : d === 2 ? "nd" : d === 3 ? "rd" : "th";
  return months[m - 1] + " " + d + suffix;
}
function money(n) {
  if (n == null || isNaN(n)) return "—";
  return "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });
}
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ---------- derived numbers ----------
function cashBalance() {
  return S.cash.start + S.cash.items.reduce((a, i) => a + (Number(i.amount) || 0), 0);
}
function booked() {
  // cash RECEIVED (positive items only) + book value of cases
  const cashIn = S.cash.items.reduce((a, i) => a + (Number(i.amount) > 0 ? Number(i.amount) : 0), 0);
  const book = S.cases.reduce((a, c) => a + (Number(c.bookValue) || 0), 0);
  return { cashIn, book, total: cashIn + book };
}
function daysUntil(iso) {
  if (!iso) return null;
  const t = new Date(); t.setHours(0, 0, 0, 0);
  const d = new Date(iso + "T00:00:00");
  return Math.round((d - t) / 86400000);
}

// ---------- nav ----------
function setView(v) {
  view = v;
  Array.from(navEl.children).forEach(b => b.classList.toggle("active", b.dataset.view === v));
  render();
}
navEl.addEventListener("click", e => {
  const b = e.target.closest("button[data-view]");
  if (b) setView(b.dataset.view);
});

// ---------- dashboard ----------
function renderDashboard() {
  const b = booked();
  const target = S.meta.target;
  const pct = Math.min(100, (b.total / target) * 100);

  const gates = S.gates
    .slice()
    .sort((a, z) => a.date < z.date ? -1 : 1)
    .map(g => {
      const d = daysUntil(g.date);
      let tag = "", cls = "ops";
      if (d !== null) {
        if (d < 0) { tag = "passed"; cls = g.kind; }
        else if (d <= 2) { tag = d === 0 ? "TODAY" : "in " + d + "d"; cls = "today"; }
      }
      const needs = (g.needs || []).map(n =>
        '<div class="need"><span class="who ' + (String(n.who || "").indexOf("Mike") >= 0 ? "mike" : "coder") + '">' +
          esc(n.who || "?") + "</span><span>" + esc(n.text) + "</span></div>"
      ).join("");
      return '<div class="gate-row"><div class="gate-date">' + fmtDate(g.date) + "</div>" +
        '<div class="gate-main">' +
          '<span class="badge ' + cls + '">' + esc(g.label) + "</span>" +
          (tag ? ' <span class="badge ' + (tag === "TODAY" ? "today" : "done") + '">' + tag + "</span>" : "") +
          '<div class="muted">' + esc(g.detail) + "</div>" +
          (needs ? '<div class="needs">' + needs + "</div>" : "") +
        "</div></div>";
    }).join("");

  const funnel = S.funnel.map((f, i) => {
    const p = Math.min(100, (f.count / f.target) * 100);
    return '<div class="funnel-row"><div class="funnel-title">' + esc(f.label) +
      (f.note ? '<div class="muted">' + esc(f.note) + "</div>" : "") +
      '</div><div class="funnel-bar"><i style="width:' + p + '%"></i></div>' +
      '<div class="funnel-count"><input class="count" data-funnel="' + i + '" type="number" value="' +
      f.count + '" min="0"> / ' + f.target + "</div></div>";
  }).join("");

  // next 7 days: gates in window + open case steps due in window + due today anywhere
  const items = [];
  const win7 = (iso) => { const d = daysUntil(iso); return d !== null && d >= 0 && d <= 7; };
  S.gates.forEach(g => { if (win7(g.date)) items.push({ date: g.date, text: "GATE — " + g.label }); });
  S.cases.forEach(c => c.steps.forEach(s => {
    if (s.due && win7(s.due)) items.push({ date: s.due, text: c.title + " — " + s.text });
  }));
  items.sort((a, z) => a.date < z.date ? -1 : 1);
  const next7 = items.length
    ? items.map(i => '<div class="log-entry"><span class="log-date">' + (fmtDate(i.date) +
        (daysUntil(i.date) === 0 ? " (today)" : "")) + "</span>" + esc(i.text) + "</div>").join("")
    : '<div class="muted">Nothing scheduled in the next 7 days — set due dates on case steps.</div>';

  const startRow = '<tr><td class="num">' + fmtDate("2026-12-04") + '</td><td>Start (Q1 budget)</td><td class="num">' + money(S.cash.start) + '</td><td></td></tr>';
  const cashRows = S.cash.items.map((i, idx) =>
    '<tr><td class="num">' + fmtDate(i.date) + '</td><td>' + esc(i.label) +
    '</td><td class="num" style="color:' + (i.amount < 0 ? "var(--red)" : "var(--green)") + '">' +
    (i.amount > 0 ? "+" : "") + money(i.amount) +
    '</td><td><button class="mini-btn" data-del-cash="' + idx + '">del</button></td></tr>'
  ).join("");

  const logRows = (S.log || []).slice().reverse().map(l =>
    '<div class="log-entry"><span class="log-date">' + fmtDate(l.date) + "</span>" + esc(l.text) + "</div>"
  ).join("") || '<div class="muted">No entries yet.</div>';

  const bookRows = S.cases.filter(c => (Number(c.bookValue) || 0) > 0).map(c =>
    '<tr><td>' + esc(c.title) + '</td><td class="num">' + money(c.bookValue) + "</td></tr>"
  ).join("");

  main.innerHTML =
    '<div class="grid cols-3">' +
      '<div>' +
        '<div class="card">' +
          "<h2>Target — " + esc(S.meta.window) + "</h2>" +
          '<div class="progress-wrap">' +
            '<div class="progress-labels"><span>Booked toward $1M</span><b>' + money(b.total) + "</b></div>" +
            '<div class="bar"><div class="bar-fill" style="width:' + pct.toFixed(1) + '%"></div></div>' +
            '<div class="progress-labels" style="margin-top:4px"><span>' + pct.toFixed(1) +
              "% · " + esc(S.meta.basis) + "</span></div>" +
          "</div>" +
          "<h2 style='margin-top:14px'>Breakdown</h2>" +
          "<table><tr><th>Source</th><th class='num'>Amount</th></tr>" +
          "<tr><td>Cash received (deposits, fees)</td><td class='num'>" + money(b.cashIn) + "</td></tr>" +
          (bookRows ? "<tr><td>Receivables at book value</td><td class='num'>" + money(b.book) + "</td></tr>" : "") +
          "</table>" +
        "</div>" +
        '<div class="card" style="margin-top:14px">' +
          "<h2>Cash on hand — " + money(cashBalance()) + "</h2>" +
          "<table><tr><th>Date</th><th>Label</th><th class='num'>Amount</th><th></th></tr>" + startRow + cashRows + "</table>" +
          '<div class="add-row">' +
            '<input type="date" id="cash-date" value="' + todayISO() + '">' +
            '<input type="text" id="cash-label" placeholder="e.g. Retainer 1 deposit 50%">' +
            '<input type="number" id="cash-amt" placeholder="±$" style="flex:0 0 110px" step="0.01">' +
            '<button class="btn2" data-add-cash="1">Add</button>' +
          "</div>" +
        "</div>" +
        '<div class="card" style="margin-top:14px"><h2>Activity log</h2>' + logRows +
          '<div class="log-add"><textarea id="log-text" rows="2" placeholder="What happened (one line, past tense)"></textarea>' +
          '<button class="btn2" data-add-log="1">Add</button></div>' +
        "</div>" +
      "</div>" +
      '<div>' +
        '<div class="card"><h2>Gates</h2>' + gates + "</div>" +
        '<div class="card" style="margin-top:14px"><h2>Funnel</h2>' + funnel + "</div>" +
        '<div class="card" style="margin-top:14px"><h2>Next 7 days</h2>' + next7 + "</div>" +
      "</div>" +
    "</div>";
}

// ---------- cases ----------
function renderCases() {
  const cards = S.cases.map((c, ci) => {
    const steps = c.steps.map((s, si) =>
      '<div class="step' + (s.done ? " done" : "") + '">' +
        '<input type="checkbox" data-step="' + ci + "-" + si + '"' + (s.done ? " checked" : "") + ">" +
        '<div class="step-body">' +
          '<div class="step-text">' + esc(s.text) +
          (s.who ? ' <span class="who ' + (String(s.who).indexOf("Mike") >= 0 ? "mike" : "coder") + '">' + esc(s.who) + "</span>" : "") +
          (s.due ? ' <span class="step-when">due ' + fmtDate(s.due) + "</span>" :
           s.when ? ' <span class="step-when">done ' + fmtDate(s.when) + "</span>" : "") +
          "</div>" +
          (s.note ? '<div class="step-note">' + esc(s.note) + "</div>" : "") +
        "</div>" +
        '<div class="step-actions">' +
          '<button class="mini-btn" data-note="' + ci + "-" + si + '">note</button>' +
          '<button class="mini-btn" data-dued="' + ci + "-" + si + '">due</button>' +
          '<button class="mini-btn" data-delstep="' + ci + "-" + si + '">del</button>' +
        "</div>" +
      "</div>"
    ).join("");

    const log = (c.log || []).slice().reverse().map(l =>
      '<div class="log-entry"><span class="log-date">' + fmtDate(l.date) + "</span>" + esc(l.text) + "</div>"
    ).join("") || '<div class="muted">No entries yet.</div>';

    return '<div class="card case-card">' +
      '<div class="case-head">' +
        "<h3>" + esc(c.title) + "</h3>" +
        ' <span class="badge">' + esc(c.kind) + "</span>" +
        ' <select class="stage" data-stage="' + ci + '">' +
          ["Lead","Screened","Meeting","Retainer signed","In dig","Delivering","Bought","Collecting","Demo / proof-of-work","In progress","Done","Dropped"]
            .map(o => '<option' + (c.stage === o ? " selected" : "") + ">" + o + "</option>").join("") +
        "</select>" +
      "</div>" +
      '<div class="case-meta">' +
        "<b>Debtor:</b> " + esc(c.debtor) + " · <b>Creditor:</b> " + esc(c.creditor) +
        " · <b>Jurisdiction:</b> " + esc(c.jurisdiction) +
        ' · <b>Face:</b> <span class="num">' + money(c.face) + "</span>" +
        ' · <b>Book value:</b> <input class="count" data-book="' + ci + '" type="number" step="0.01" value="' +
          (c.bookValue || 0) + '" style="width:90px">' +
      "</div>" +
      "<div style='margin-top:12px'>" + steps + "</div>" +
      '<div class="add-row"><input type="text" id="addstep-' + ci + '" placeholder="New step…">' +
        '<select id="addstepwho-' + ci + '" class="stage" style="font-size:11px"><option>Mike</option><option>Coder</option></select>' +
        '<button class="mini-btn" data-dued-new="' + ci + '">+ due</button>' +
        '<button class="btn2" data-addstep="' + ci + '">Add step</button></div>' +
      '<div class="log-box"><h2 style="font-size:11px;letter-spacing:.1em;color:var(--dim);margin:14px 0 4px">Case log</h2>' +
        log +
        '<div class="log-add"><textarea id="caselog-' + ci + '" rows="2" placeholder="Log a finding / action (one line)"></textarea>' +
        '<button class="btn2" data-addcl="' + ci + '">Add</button></div>' +
      "</div>" +
      "</div>";
  }).join("");

  main.innerHTML =
    '<div class="card" style="margin-bottom:14px"><h2>Cases</h2>' +
    '<div class="muted">Check off steps as you go; everything saves to this browser. "note" = findings attached to a step, "due" = sets a due date (shows on Dashboard next-7-days).</div></div>' +
    cards +
    '<div class="card"><h2>New case</h2>' +
    '<div class="add-row"><input type="text" id="newcase-title" placeholder="Case title, e.g. Judgment #2 — Smith v. Jones">' +
    '<select id="newcase-kind">' +
      Object.keys(S.workflows).map(k => '<option value="' + k + '">Template: ' + k + "</option>").join("") +
    "</select>" +
    '<button class="btn2" data-newcase="1">Create</button></div>' +
    '<div class="muted" style="margin-top:6px">Creating copies the selected workflow template as the step list.</div></div>';
}

// ---------- intake ----------
function scoreOf(c) {
  let s = 0;
  if (c.ageYears != null && !isNaN(c.ageYears) && c.ageYears <= 8) s += 4;
  if (c.attachable) s += 2;
  if (c.miDocketable) s += 2;
  if (c.noBkBlock) s += 1;
  return s;
}
function renderIntake() {
  const srcRows = S.sources.map((s, i) =>
    "<tr><td>" + esc(s.name) + '<div class="muted">' + esc(s.pull) + "</div></td>" +
    "<td>" + esc(s.cost) + "</td>" +
    '<td><input type="text" data-srcstat="' + i + '" value="' + esc(s.status) + '" style="width:170px;background:var(--panel2);border:1px solid var(--line);color:var(--text);font-size:12px;padding:2px 6px"></td>' +
    '<td class="num">' + (s.last ? fmtDate(s.last) : "—") + "</td></tr>"
  ).join("");

  const queue = S.candidates.map((c, i) => {
    const sc = scoreOf(c);
    const cls = sc >= 6 ? "good" : sc >= 4 ? "mid" : "low";
    return '<div class="queue-item">' +
      '<div class="queue-head">' +
        '<span class="qname">' + esc(c.name) + "</span>" +
        ' <span class="badge">' + esc(c.county || "?") + "</span>" +
        (c.face ? ' <span class="muted">face ' + money(c.face) + "</span>" : "") +
        ' <span class="score ' + cls + '">' + sc + "/9</span>" +
        '<div class="queue-actions">' +
          '<select data-wftpl="' + i + '" style="background:var(--panel2);border:1px solid var(--line);color:var(--dim);font-size:11px">' +
            Object.keys(S.workflows).map(k => '<option value="' + k + '">' + k + "</option>").join("") +
          "</select>" +
          '<button class="mini-btn" data-promote="' + i + '">→ new case</button>' +
          '<button class="mini-btn" data-delcand="' + i + '">del</button>' +
        "</div>" +
      "</div>" +
      '<div class="queue-note">' + esc(c.note || "") + "</div>" +
      "</div>";
  }).join("") || '<div class="muted">Queue is empty — add a candidate below.</div>';

  main.innerHTML =
    '<div class="card"><h2>Intake sources</h2>' +
    "<table><tr><th>Source</th><th>Cost</th><th>Status (edit me)</th><th>Last checked</th></tr>" + srcRows + "</table></div>" +
    '<div class="card" style="margin-top:14px"><h2>Candidate queue — scored 0–9</h2>' +
    '<div class="muted">Scoring: judgment ≤8 yrs old +4 · verified attachable asset +2 · MI-docketable/registrable +2 · no blocking bankruptcy +1. Promote at ≥6.</div>' +
    queue +
    '<div class="queue-form">' +
      '<div class="span2"><label>Name / judgment</label><input id="q-name" placeholder="e.g. Acme Mfg v. Doe — 2024 Wayne Co. 6th Circuit"></div>' +
      '<div><label>County / district</label><input id="q-county" placeholder="e.g. Wayne, MI"></div>' +
      '<div class="span2"><label>Face value ($)</label><input id="q-face" type="number" step="0.01" placeholder="0"></div>' +
      '<div><label>Age (years)</label><input id="q-age" type="number" step="0.1" placeholder="0"></div>' +
      '<div class="span3 chk-row">' +
        "<label><input type='checkbox' id='q-att'> verified attachable asset</label>" +
        "<label><input type='checkbox' id='q-mi'> MI-docketable / registrable</label>" +
        "<label><input type='checkbox' id='q-nobk'> no blocking bankruptcy</label>" +
      "</div>" +
      '<div class="span3"><label>Notes</label><textarea id="q-note" rows="2"></textarea></div>' +
      '<div class="span3"><button class="btn2" data-addcand="1">Add to queue</button></div>' +
    "</div></div>";
}

// ---------- workflows ----------
function renderWorkflows() {
  const cards = Object.keys(S.workflows).map(k => {
    const w = S.workflows[k];
    const steps = w.steps.map((s, i) =>
      '<div class="wf-step"><span class="wf-num">' + String(i + 1).padStart(2, "0") + "</span><span>" + esc(s) + "</span></div>"
    ).join("");
    return '<div class="card wf-card"><h3>' + esc(w.title) + '</h3><p class="wf-intro">' + esc(w.intro) + "</p>" +
      steps +
      '<div class="wf-use"><button class="btn2" data-wfnew="' + k + '">New case from this template</button></div></div>';
  }).join("");
  main.innerHTML = '<div class="card" style="margin-bottom:14px"><h2>Workflow templates</h2>' +
    '<div class="muted">The five playbooks. "New case from this template" copies the steps into a fresh case (all unchecked).</div></div>' + cards;
}

// ---------- states ----------
function renderStates() {
  const cards = (S.states || []).map(st => {
    const isT1 = /^T1/.test(st.tier || "");
    const prepChip = st.prep === "ready"
      ? '<span class="badge good">prepped ' + (st.found ? fmtDate(st.found) : "") + '</span>'
      : '<span class="badge">' + esc(st.prep) + '</span>';
    const steps = (st.steps || []).map((s, i) =>
      '<li><span class="st-num">' + String(i + 1) + "</span>" + esc(s) + "</li>"
    ).join("");
    return '<div class="card state-card' + (isT1 ? " t1" : "") + '">' +
      '<div class="state-head">' +
        '<span class="state-abbr">' + esc(st.abbr) + "</span>" +
        '<h3>' + esc(st.name) + "</h3>" +
        ' <span class="badge ' + (isT1 ? "t1" : "t2") + '">' + esc(st.tier) + "</span>" +
        ' <span class="state-prep">' + prepChip + "</span>" +
      "</div>" +
      '<div class="unlock"><b>Unlock:</b> ' + esc(st.unlock) + "</div>" +
      '<div class="state-facts">' +
        '<div><span class="fact-label">Duration</span>' + esc(st.duration) + "</div>" +
        '<div><span class="fact-label">Lien</span>' + esc(st.lien) + "</div>" +
        '<div><span class="fact-label">Docket search</span>' + esc(st.search.name) +
          ' — <a href="' + esc(st.search.url) + '" target="_blank" rel="noopener">' + esc(st.search.url) + "</a>" +
          '<div class="muted">' + esc(st.search.access) + "</div></div>" +
      "</div>" +
      '<div class="state-steps-head">How to run it</div>' +
      '<ol class="state-steps">' + steps + "</ol>" +
      '<div class="sample-box">' +
        '<div class="sample-label">Verified live — ' + fmtDate(st.found) + "</div>" +
        '<div class="sample-case">' + esc(st.sample.case) + "</div>" +
        '<div class="muted">' + esc(st.sample.no) + " · " + esc(st.sample.court) + "</div>" +
        '<div class="muted">' + esc(st.sample.detail) + "</div>" +
      "</div>" +
    "</div>";
  }).join("");

  main.innerHTML =
    '<div class="card" style="margin-bottom:14px"><h2>States — the unlock packages</h2>' +
    '<div class="muted">Not a ranking: a package. Each state below is prepped — duration and statutory cite verified, lien rule, a docket search we ran live, the steps, and a real case pulled on ' +
    fmtDate("2026-12-05") +
    ' as proof. T1 = the three we build the machine on (flagship index, volume, duration). T2 = ready, secondary. The MI card is the home base everything registers into.</div></div>' +
    cards;
}

// ---------- render ----------
function render() {
  if (view === "dashboard") renderDashboard();
  else if (view === "cases") renderCases();
  else if (view === "intake") renderIntake();
  else if (view === "states") renderStates();
  else renderWorkflows();
  document.getElementById("brand-sub").textContent =
    S.meta.name + " · updated " + fmtDate(S.meta.updated);
}

// ---------- interactions (delegated) ----------
function splitRef(ref) { const p = ref.split("-"); return { ci: +p[0], si: +p[1] }; }

main.addEventListener("change", e => {
  const t = e.target;
  if (t.classList.contains("count") && t.dataset.funnel !== undefined) {
    S.funnel[+t.dataset.funnel].count = Math.max(0, parseInt(t.value || "0", 10));
    save(); if (view === "dashboard") render();
  } else if (t.classList.contains("count") && t.dataset.book !== undefined) {
    S.cases[+t.dataset.book].bookValue = Number(t.value || 0);
    save();
  } else if (t.dataset.stage !== undefined) {
    S.cases[+t.dataset.stage].stage = t.value; save();
  } else if (t.type === "checkbox" && t.dataset.step) {
    const { ci, si } = splitRef(t.dataset.step);
    const s = S.cases[ci].steps[si];
    s.done = t.checked;
    if (t.checked) { s.when = todayISO(); delete s.due; }
    else { delete s.when; }
    save(); render();
  } else if (t.dataset.srcstat !== undefined) {
    S.sources[+t.dataset.srcstat].status = t.value;
    S.sources[+t.dataset.srcstat].last = todayISO();
    save();
  }
});

main.addEventListener("click", e => {
  const t = e.target;
  let d;
  if ((d = t.dataset.addcash)) {
    const date = document.getElementById("cash-date").value || todayISO();
    const label = document.getElementById("cash-label").value.trim();
    const amt = parseFloat(document.getElementById("cash-amt").value);
    if (label && !isNaN(amt)) { S.cash.items.push({ date, label, amount: amt }); save(); render(); }
    return;
  }
  if (t.dataset.delcash !== undefined) {
    S.cash.items.splice(+t.dataset.delcash, 1); save(); render();
    return;
  }
  if ((d = t.dataset.addlog)) {
    const el = document.getElementById("log-text");
    const text = el.value.trim();
    if (text) { (S.log = S.log || []).push({ date: todayISO(), text }); el.value = ""; save(); render(); }
    return;
  }
  if (t.dataset.note !== undefined) {
    const { ci, si } = splitRef(t.dataset.note);
    const s = S.cases[ci].steps[si];
    const v = prompt("Note for: " + s.text, s.note || "");
    if (v !== null) { s.note = v.trim() || null; save(); render(); }
    return;
  }
  if (t.dataset.dued !== undefined) {
    const { ci, si } = splitRef(t.dataset.dued);
    const s = S.cases[ci].steps[si];
    const v = prompt("Due date (YYYY-MM-DD), blank to clear:", s.due || "");
    if (v !== null) {
      if (v.trim()) { if (!/^\d{4}-\d{2}-\d{2}$/.test(v.trim())) alert("Use YYYY-MM-DD"); else s.due = v.trim(); }
      else delete s.due;
      save(); render();
    }
    return;
  }
  if (t.dataset.delstep !== undefined) {
    const { ci, si } = splitRef(t.dataset.delstep);
    if (confirm("Delete step: " + S.cases[ci].steps[si].text)) {
      S.cases[ci].steps.splice(si, 1); save(); render();
    }
    return;
  }
  if (t.dataset.addstep !== undefined) {
    const ci = +t.dataset.addstep;
    const el = document.getElementById("addstep-" + ci);
    const text = el.value.trim();
    const whoSel = document.getElementById("addstepwho-" + ci);
    if (text) { S.cases[ci].steps.push({ text, done: false, who: whoSel ? whoSel.value : "Mike" }); save(); render(); }
    return;
  }
  if (t.dataset.addcl !== undefined) {
    const ci = +t.dataset.addcl;
    const el = document.getElementById("caselog-" + ci);
    const text = el.value.trim();
    if (text) { (S.cases[ci].log = S.cases[ci].log || []).push({ date: todayISO(), text }); el.value = ""; save(); render(); }
    return;
  }
  if ((d = t.dataset.newcase)) {
    const title = document.getElementById("newcase-title").value.trim();
    const kind = document.getElementById("newcase-kind").value;
    if (!title) { alert("Give it a title."); return; }
    const w = S.workflows[kind];
    S.cases.push({
      id: "case-" + Date.now(), title, kind,
      debtor: "—", creditor: "—", face: 0, jurisdiction: "",
      stage: "Lead", bookValue: 0,
      steps: w.steps.map(x => ({ text: x, done: false })),
      log: [{ date: todayISO(), text: "Created from '" + w.title + "' template." }],
    });
    save(); render();
    return;
  }
  if (t.dataset.addcand !== undefined) {
    const name = document.getElementById("q-name").value.trim();
    if (!name) { alert("Name it."); return; }
    S.candidates.push({
      name,
      county: document.getElementById("q-county").value.trim() || "?",
      face: parseFloat(document.getElementById("q-face").value) || null,
      ageYears: parseFloat(document.getElementById("q-age").value) || null,
      attachable: document.getElementById("q-att").checked,
      miDocketable: document.getElementById("q-mi").checked,
      noBkBlock: document.getElementById("q-nobk").checked,
      note: document.getElementById("q-note").value.trim() || null,
    });
    save(); render();
    return;
  }
  if (t.dataset.delcand !== undefined) {
    S.candidates.splice(+t.dataset.delcand, 1); save(); render();
    return;
  }
  if (t.dataset.promote !== undefined) {
    const i = +t.dataset.promote;
    const c = S.candidates[i];
    const sel = main.querySelector('[data-wftpl="' + i + '"]');
    const kind = sel ? sel.value : "buy";
    const w = S.workflows[kind];
    const sc = scoreOf(c);
    S.cases.push({
      id: "case-" + Date.now(),
      title: c.name, kind,
      debtor: c.name, creditor: "TBD", face: c.face || 0,
      jurisdiction: c.county || "", stage: "Lead", bookValue: 0,
      steps: w.steps.map(x => ({ text: x, done: false })),
      log: [{ date: todayISO(), text: "Promoted from intake queue (score " + sc + "/9). " + (c.note || "") }],
    });
    S.candidates.splice(i, 1);
    save(); setView("cases");
    return;
  }
  if (t.dataset.wfnew !== undefined) {
    const kind = t.dataset.wfnew;
    const w = S.workflows[kind];
    const title = prompt("Case title:", w.title.split("—")[0].trim() + " — #?");
    if (!title) return;
    S.cases.push({
      id: "case-" + Date.now(), title, kind,
      debtor: "—", creditor: "—", face: 0, jurisdiction: "",
      stage: "Lead", bookValue: 0,
      steps: w.steps.map(x => ({ text: x, done: false })),
      log: [{ date: todayISO(), text: "Created from '" + w.title + "' template." }],
    });
    save(); setView("cases");
    return;
  }
});

// ---------- top actions ----------
document.getElementById("btn-datafile").addEventListener("click", connectDataFile);
document.getElementById("btn-export").addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(S, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "90day-desk-" + todayISO() + ".json";
  a.click();
  URL.revokeObjectURL(a.href);
});
document.getElementById("file-import").addEventListener("change", e => {
  const f = e.target.files[0];
  if (!f) return;
  const r = new FileReader();
  r.onload = () => {
    try {
      const p = JSON.parse(r.result);
      if (p && p.meta && Array.isArray(p.cases)) { S = p; save(); render(); alert("Imported " + p.meta.name); }
      else alert("That file doesn't look like a desk export.");
    } catch (err) { alert("Import failed: " + err.message); }
    e.target.value = "";
  };
  r.readAsText(f);
});
document.getElementById("btn-reset").addEventListener("click", () => {
  if (confirm("Reset everything to the seed in data.js? Your changes in this browser are cleared (export first if unsure).")) {
    S = clone(SEED); save(); render();
  }
});

initDataFile(); // reconnect to the data file picked last time (if any), before first paint of changes

render();
