/**
 * QURAN LÄSNING – öppen version
 * ==============================
 * Du behöver inte ändra något i den här filen.
 * Allt (elever, dagar, ditt namn, formaten) ändrar du direkt på webbsidan.
 *
 * Dina anteckningar sparas i ett Google-kalkylark på DITT konto.
 * Kalkylarket skapas automatiskt första gången du öppnar sidan.
 */

const TABS = { students: "Elever", notes: "Anteckningar", changes: "Ändringar", settings: "Inställningar" };
const COLS = {
  students: ["id", "name", "desc", "days", "helg", "split", "labels", "order", "start"],
  notes: ["id", "student", "track", "date", "text"],
  changes: ["id", "student", "type", "date", "to", "base"],
  settings: ["id", "title", "teacher", "group", "per", "missed", "att", "attLine", "absLine", "hw", "hwLabel", "hwSep"],
};
const JSON_KEYS = ["days", "helg", "split", "labels", "order", "base", "per", "missed"];
const PALETTE = ["#5E8A72", "#5B7396", "#86637F", "#937F4F", "#4E8387", "#956A58", "#74804F", "#62707E", "#876874", "#637F5E", "#857452"];
const TZ = "Europe/Stockholm";

/* ---------- kalkylarket ---------- */
function book_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("SHEET_ID");
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) { /* borttaget – skapa nytt */ } }
  const ss = SpreadsheetApp.create("Quran Läsning – anteckningar");
  ss.setSpreadsheetTimeZone(TZ);
  props.setProperty("SHEET_ID", ss.getId());
  Object.keys(TABS).forEach(c => sheet_(c, ss));
  const first = ss.getSheetByName("Blad1") || ss.getSheetByName("Sheet1");
  if (first && ss.getSheets().length > 1) ss.deleteSheet(first);
  return ss;
}

/** Kör gärna en gång från redigeraren (inte nödvändigt): skapar kalkylarket och visar länken i loggen. */
function setup() { Logger.log("Ditt kalkylark: " + book_().getUrl()); }

function doGet(e) {
  const t = HtmlService.createTemplateFromFile("Index");
  t.cfg = JSON.stringify({ sheet: book_().getUrl() });
  return t.evaluate().setTitle("Quran Läsning").addMetaTag("viewport", "width=device-width, initial-scale=1")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.DEFAULT);
}

function sheet_(coll, ss) {
  ss = ss || book_();
  let sh = ss.getSheetByName(TABS[coll]);
  if (!sh) {
    sh = ss.insertSheet(TABS[coll]);
    sh.getRange(1, 1, 1, COLS[coll].length).setValues([COLS[coll]]).setFontWeight("bold");
    sh.setFrozenRows(1);
    sh.getRange(1, 1, sh.getMaxRows(), COLS[coll].length).setNumberFormat("@");
  }
  return sh;
}
function toCell_(k, v) { if (v === undefined || v === null) return ""; return JSON_KEYS.indexOf(k) >= 0 ? JSON.stringify(v) : String(v); }
function fromCell_(k, v) {
  if (v === "" || v === null) return undefined;
  if (v instanceof Date) return Utilities.formatDate(v, TZ, "yyyy-MM-dd");
  if (JSON_KEYS.indexOf(k) >= 0) { try { return JSON.parse(v); } catch (e) { return v; } }
  return String(v);
}
function read_(coll, ss) {
  const sh = sheet_(coll, ss), n = sh.getLastRow(); if (n < 2) return [];
  const keys = COLS[coll];
  return sh.getRange(2, 1, n - 1, keys.length).getValues().filter(r => r[0] !== "").map(r => {
    const o = {}; keys.forEach((k, i) => { const v = fromCell_(k, r[i]); if (v !== undefined) o[k] = v; }); return o;
  });
}

/* ---------- används av webbsidan ---------- */
function getAll() {
  const ss = book_(), out = {};
  Object.keys(TABS).forEach(c => out[c] = read_(c, ss));
  return out;
}
function setDoc(coll, id, obj) {
  if (!COLS[coll]) throw new Error("Okänd samling");
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = sheet_(coll), keys = COLS[coll], row = keys.map(k => toCell_(k, k === "id" ? id : obj[k]));
    const n = sh.getLastRow(), ids = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues().map(r => String(r[0])) : [];
    const i = ids.indexOf(String(id));
    if (i >= 0) sh.getRange(i + 2, 1, 1, keys.length).setValues([row]); else sh.appendRow(row);
  } finally { lock.releaseLock(); }
  if (coll !== "settings") { try { buildTable(); } catch (e) { console.error(e); } }
  return true;
}
function deleteDoc(coll, id) {
  if (!COLS[coll]) throw new Error("Okänd samling");
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    const sh = sheet_(coll), n = sh.getLastRow(); if (n < 2) return true;
    const ids = sh.getRange(2, 1, n - 1, 1).getValues().map(r => String(r[0]));
    for (let i = ids.length - 1; i >= 0; i--) if (ids[i] === String(id)) sh.deleteRow(i + 2);
  } finally { lock.releaseLock(); }
  try { buildTable(); } catch (e) { console.error(e); }
  return true;
}
/** Tar bort en elev och allt som hör till eleven. */
function deleteStudent(id) {
  const lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    ["notes", "changes"].forEach(coll => {
      const sh = sheet_(coll), n = sh.getLastRow(); if (n < 2) return;
      const vals = sh.getRange(2, 1, n - 1, 2).getValues();
      for (let i = vals.length - 1; i >= 0; i--) if (String(vals[i][1]) === String(id)) sh.deleteRow(i + 2);
    });
    const sh = sheet_("students"), n = sh.getLastRow();
    if (n > 1) { const ids = sh.getRange(2, 1, n - 1, 1).getValues().map(r => String(r[0]));
      for (let i = ids.length - 1; i >= 0; i--) if (ids[i] === String(id)) sh.deleteRow(i + 2); }
  } finally { lock.releaseLock(); }
  try { buildTable(); } catch (e) { console.error(e); }
  return true;
}

/* ---------- fliken "Tabell": lättläst översikt ---------- */
const DAYNAMES = ["Söndag", "Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag"];
function buildTable() {
  const ss = book_(); let sh = ss.getSheetByName("Tabell");
  if (!sh) sh = ss.insertSheet("Tabell", 0);
  sh.clear(); sh.setColumnWidth(1, 150); sh.setColumnWidth(2, 640);
  const d = getAll(), students = d.students.sort((a, b) => (a.order || 0) - (b.order || 0));
  const label = n => n.date ? Utilities.formatDate(new Date(n.date + "T12:00:00"), TZ, "EEE d MMM yyyy") : "";
  const rows = [["Datum", "Anteckning"]], styles = [];
  students.forEach((s, si) => {
    const col = PALETTE[si % PALETTE.length];
    const items = d.notes.filter(n => n.student === s.id).concat(d.changes.filter(c => c.student === s.id).map(c => ({
      date: c.date, change: true, track: s.split ? String(new Date(c.date + "T12:00:00").getDay()) : "alla",
      text: c.type === "move" ? "Uppskjuten till " + c.to : c.type === "paid" ? "Betalt ✓" : "Inställd lektion" })));
    const sort = a => a.slice().sort((x, y) => ((x.date || "") < (y.date || "") ? -1 : (x.date || "") > (y.date || "") ? 1 : 0));
    const count = items.filter(n => !n.change).length;
    rows.push([s.name + (s.desc ? "  ·  " + s.desc : "") + "  ·  " + count + " anteckningar", ""]); styles.push([rows.length, "head", col]);
    const parts = s.split ? (s.days || []).map(day => [DAYNAMES[day] + (s.labels && s.labels[day] ? " · " + s.labels[day] : ""), sort(items.filter(n => n.track === String(day)))])
      : [[null, sort(items)]];
    parts.forEach(([title, list]) => {
      if (title) { rows.push([title, ""]); styles.push([rows.length, "sub", col]); }
      list.forEach(n => { rows.push([label(n), n.text]); styles.push([rows.length, n.change ? "chg" : "row", col]); });
    });
    rows.push(["", ""]);
  });
  sh.getRange(1, 1, rows.length, 2).setNumberFormat("@").setValues(rows).setFontFamily("Arial").setFontSize(11).setWrap(true).setVerticalAlignment("top");
  sh.getRange(1, 1, 1, 2).setBackground("#0E3B2C").setFontColor("#EAD08E").setFontWeight("bold");
  sh.setFrozenRows(1);
  styles.forEach(([r, kind, col]) => {
    const g = sh.getRange(r, 1, 1, 2);
    if (kind === "head") { g.merge().setBackground(col).setFontColor("#FFFFFF").setFontWeight("bold").setFontSize(13); sh.setRowHeight(r, 28); }
    else if (kind === "sub") g.merge().setFontColor(col).setFontWeight("bold").setFontSize(12);
    else if (kind === "chg") g.setFontColor("#8A8A8A").setFontStyle("italic");
    else sh.getRange(r, 1).setFontColor(col).setFontWeight("bold");
  });
}
