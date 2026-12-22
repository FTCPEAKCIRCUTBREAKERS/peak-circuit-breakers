import express from "express";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPublicContent } from "./public-content.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const DEV = process.argv.includes("--dev");

try {
  process.loadEnvFile(path.join(ROOT, ".env"));
} catch {
  // .env is optional. Hosting providers can supply environment variables.
}

const PORT = Number(process.env.PORT || (DEV ? 8787 : 3000));
const DATA_DIR = path.resolve(ROOT, process.env.DATA_DIR || "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const SESSION_DAYS = Number(process.env.SESSION_DAYS || 7);
const TEAM_CODE = process.env.TEAM_CODE || "";
const EXEC_CODE = process.env.EXEC_CODE || "";
// Web origins allowed to call this API from a separately hosted Team HQ UI.
const CORS_ORIGINS = String(process.env.CORS_ORIGIN || "")
  .split(",")
  .map((value) => value.trim().replace(/\/+$/, ""))
  .filter(Boolean);

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const TABLES = [
  "tasks",
  "meetings",
  "attendance",
  "events",
  "match_results",
  "build_log",
  "programs",
  "members",
  "seasons",
  "robot_specs",
  "subsystems",
  "awards",
  "tags",
  "site_settings",
  "journal_posts",
  "judge_qa",
  "media_items",
  "outreach_events",
  "alumni",
  "parts_inventory",
  "scouting_teams",
  "budget_entries",
  "alliance_codes",
  "alliance_submissions",
  "sessions",
];

// seed.private.json is optional and ignored by git. It holds the full local HQ
// starter data. The committed seed.json holds public content only.
const privateSeedFile = path.join(__dirname, "seed.private.json");
const seedFile = fs.existsSync(privateSeedFile) ? privateSeedFile : path.join(__dirname, "seed.json");

function loadDb() {
  if (!fs.existsSync(DB_FILE)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.copyFileSync(seedFile, DB_FILE);
  }
  const raw = JSON.parse(fs.readFileSync(DB_FILE, "utf8"));
  const db = {};
  for (const table of TABLES) db[table] = Array.isArray(raw[table]) ? raw[table] : [];
  return db;
}

const db = loadDb();

function saveDb() {
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 1));
  fs.renameSync(tmp, DB_FILE);
}

const now = () => new Date().toISOString();
const uid = () => crypto.randomUUID();

function publicContent() {
  return buildPublicContent(db);
}

function getSession(req) {
  const token = req.get("x-hq-session") || "";
  if (!token) return null;
  const session = db.sessions.find((s) => s.token === token);
  if (!session) return null;
  if (new Date(session.expires_at).getTime() < Date.now()) {
    db.sessions = db.sessions.filter((s) => s.token !== token);
    saveDb();
    return null;
  }
  return session;
}

function requireSession(req, res, next) {
  const session = getSession(req);
  if (!session) return res.status(401).json({ error: "Not signed in" });
  req.session = session;
  next();
}

function cleanRow(input) {
  const row = {};
  for (const [key, value] of Object.entries(input || {})) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
    row[key] = value;
  }
  return row;
}

const app = express();
app.disable("x-powered-by");

// CORS for a GitHub Pages (or other static) UI that uses this server for HQ.
if (CORS_ORIGINS.length) {
  app.use((req, res, next) => {
    const origin = req.get("origin");
    const allowed = Boolean(origin && CORS_ORIGINS.includes(origin));
    res.setHeader("Vary", "Origin");
    if (allowed) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
      res.setHeader("Access-Control-Allow-Headers", "Accept, Content-Type, x-hq-session");
      res.setHeader("Access-Control-Max-Age", "600");
    }
    if (req.method === "OPTIONS") {
      res.sendStatus(allowed ? 204 : 403);
      return;
    }
    next();
  });
}

app.use(express.json({ limit: "30mb" }));

// ---------- Auth ----------
app.post("/api/auth/signin", (req, res) => {
  if (!TEAM_CODE || !EXEC_CODE) {
    return res.status(503).json({
      error: "Team login is not configured. Set TEAM_CODE and EXEC_CODE on the server.",
    });
  }
  const { name, code, master_code: masterCode } = req.body || {};
  const cleanName = String(name || "").trim();
  if (!cleanName) return res.status(400).json({ error: "Enter your name." });
  if (String(code || "") !== TEAM_CODE) return res.status(401).json({ error: "Invalid team code." });
  const wantsExec = String(masterCode || "").length > 0;
  if (wantsExec && String(masterCode) !== EXEC_CODE) {
    return res.status(401).json({ error: "Invalid executive code." });
  }
  const token = crypto.randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
  db.sessions.push({ token, member_name: cleanName, is_exec: wantsExec, expires_at: expiresAt, created_at: now() });
  saveDb();
  res.json({ token, member_name: cleanName, is_exec: wantsExec, expires_at: expiresAt });
});

app.post("/api/auth/signout", requireSession, (req, res) => {
  db.sessions = db.sessions.filter((s) => s.token !== req.session.token);
  saveDb();
  res.json({ ok: true });
});

app.get("/api/auth/session", requireSession, (req, res) => {
  res.json({
    authenticated: true,
    member_name: req.session.member_name,
    is_exec: req.session.is_exec,
    expires_at: req.session.expires_at,
  });
});

// ---------- Public data ----------
app.get("/api/content", (_req, res) => {
  res.json(publicContent());
});

app.get("/api/alliance/:code", (req, res) => {
  const code = String(req.params.code || "").toUpperCase();
  const row = db.alliance_codes.find((c) => String(c.code || "").toUpperCase() === code);
  if (!row) return res.status(404).json({ error: "Code invalid" });
  res.json({
    code: row.code,
    event_label: row.event_label || "",
    event_date: row.event_date || null,
    notes: row.notes || "",
  });
});

app.post("/api/alliance/:code/submit", (req, res) => {
  const code = String(req.params.code || "").toUpperCase();
  const row = db.alliance_codes.find((c) => String(c.code || "").toUpperCase() === code);
  if (!row) return res.status(404).json({ error: "Code invalid" });
  const { team_number, notes } = req.body || {};
  const teamNumber = Number(team_number);
  if (!Number.isInteger(teamNumber) || teamNumber < 1 || teamNumber > 99999) {
    return res.status(400).json({ error: "Team number must be 1-99999" });
  }
  const submission = {
    id: uid(),
    code: row.code,
    team_number: teamNumber,
    notes: String(notes || ""),
    created_at: now(),
  };
  db.alliance_submissions.push(submission);
  saveDb();
  res.json({ ok: true, submission });
});

// ---------- Team HQ ----------
app.get("/api/hq/data", requireSession, (_req, res) => {
  const { sessions: _sessions, ...safe } = db;
  res.json({ ...safe, public: publicContent() });
});

app.put("/api/hq/site_settings/:id", requireSession, (req, res) => {
  const id = String(req.params.id || "");
  if (!/^[a-z0-9_]+$/i.test(id)) return res.status(400).json({ error: "Bad setting id" });
  const value = req.body?.value ?? {};
  const existing = db.site_settings.find((row) => row.id === id);
  if (existing) {
    existing.value = value;
    existing.updated_at = now();
    saveDb();
    return res.json(existing);
  }
  const row = { id, value, updated_at: now() };
  db.site_settings.push(row);
  saveDb();
  res.json(row);
});

app.put("/api/hq/attendance", requireSession, (req, res) => {
  const { meeting_id: meetingId, member_id: memberId, present } = req.body || {};
  if (!meetingId || !memberId) return res.status(400).json({ error: "meeting_id and member_id are required" });
  const existing = db.attendance.find((a) => a.meeting_id === meetingId && a.member_id === memberId);
  if (existing) {
    existing.present = Boolean(present);
    saveDb();
    return res.json(existing);
  }
  const row = { id: uid(), meeting_id: meetingId, member_id: memberId, present: Boolean(present), created_at: now() };
  db.attendance.push(row);
  saveDb();
  res.json(row);
});

app.post("/api/hq/upload", requireSession, (req, res) => {
  const { dataUrl, folder } = req.body || {};
  const match = String(dataUrl || "").match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,(.+)$/);
  if (!match) return res.status(400).json({ error: "Upload a PNG, JPEG, WebP, or GIF image." });
  const extMap = { "image/png": "png", "image/jpeg": "jpg", "image/jpg": "jpg", "image/webp": "webp", "image/gif": "gif" };
  const ext = extMap[match[1]];
  const safeFolder = String(folder || "misc").replace(/[^a-z0-9_-]/gi, "").slice(0, 30) || "misc";
  const buffer = Buffer.from(match[2], "base64");
  if (buffer.length > 20 * 1024 * 1024) return res.status(413).json({ error: "Image is too large." });
  const dir = path.join(UPLOAD_DIR, safeFolder);
  fs.mkdirSync(dir, { recursive: true });
  const filename = `${Date.now()}_${crypto.randomBytes(4).toString("hex")}.${ext}`;
  fs.writeFileSync(path.join(dir, filename), buffer);
  res.json({ url: `/uploads/${safeFolder}/${filename}` });
});

app.post("/api/hq/:table", requireSession, (req, res) => {
  const table = req.params.table;
  if (!TABLES.includes(table) || table === "sessions" || table === "site_settings") {
    return res.status(400).json({ error: "Bad table" });
  }
  const row = cleanRow(req.body);
  row.id = row.id || uid();
  if (table === "programs" && row.is_featured === true) {
    const featured = db.programs.filter((p) => p.is_featured).length;
    if (featured >= 3) return res.status(400).json({ error: "Only 3 programs can be featured." });
  }
  row.created_at = row.created_at || now();
  row.updated_at = now();
  db[table].push(row);
  saveDb();
  res.json({ data: row });
});

app.patch("/api/hq/:table/:id", requireSession, (req, res) => {
  const { table, id } = req.params;
  if (!TABLES.includes(table) || table === "sessions" || table === "site_settings") {
    return res.status(400).json({ error: "Bad table" });
  }
  const row = db[table].find((r) => r.id === id);
  if (!row) return res.status(404).json({ error: "Not found" });
  const patch = cleanRow(req.body);
  delete patch.id;
  if (table === "programs" && patch.is_featured === true && !row.is_featured) {
    const featured = db.programs.filter((p) => p.is_featured).length;
    if (featured >= 3) return res.status(400).json({ error: "Only 3 programs can be featured." });
  }
  Object.assign(row, patch, { updated_at: now() });
  saveDb();
  res.json({ data: row });
});

app.delete("/api/hq/:table/:id", requireSession, (req, res) => {
  const { table, id } = req.params;
  if (!TABLES.includes(table) || table === "sessions" || table === "site_settings") {
    return res.status(400).json({ error: "Bad table" });
  }
  const before = db[table].length;
  db[table] = db[table].filter((r) => r.id !== id);
  if (db[table].length === before) return res.status(404).json({ error: "Not found" });
  if (table === "meetings") db.attendance = db.attendance.filter((a) => a.meeting_id !== id);
  if (table === "members") db.attendance = db.attendance.filter((a) => a.member_id !== id);
  saveDb();
  res.json({ ok: true });
});

app.get("/api/health", (_req, res) => res.json({ ok: true, time: now() }));

// ---------- Uploads and static frontend ----------
app.use("/uploads", express.static(UPLOAD_DIR, { maxAge: "30d" }));

const distDir = path.join(ROOT, "dist");
if (!DEV && fs.existsSync(distDir)) {
  app.use(express.static(distDir, { index: false }));
  app.get("*", (req, res, next) => {
    if (req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) return next();
    res.sendFile(path.join(distDir, "index.html"));
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Server error" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Peak Circuit Breakers ${DEV ? "API" : "server"} listening on http://0.0.0.0:${PORT}`);
});
