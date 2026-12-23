import { buildPublicContent } from "./public-content.mjs";
import seedPublic from "./seed-public.mjs";

// Hosted Team HQ API for Freebuff Sites (Cloudflare Workers).
// The Express server in server/index.mjs has the same routes for local use.
// D1 stores the Team HQ database as one JSON row; R2 stores uploaded images.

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

const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;
const MAX_BODY_CHARS = 32 * 1024 * 1024;

const DEFAULT_CORS_ORIGINS = [
  "https://ftcpeakcircutbreakers.github.io",
  "https://peak-circuit-breakers-team-hq-hbqq0o.freebuff.site",
  "https://peak-circuit-breakers-team-hq-hbqq0o-preview.freebuff.site",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
];

let schemaPromise = null;
const REV = Symbol("revision");

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

class ConflictError extends Error {}

const now = () => new Date().toISOString();
const uid = () => crypto.randomUUID();

function normalizeDb(raw) {
  const db = {};
  for (const table of TABLES) {
    db[table] = Array.isArray(raw?.[table]) ? raw[table] : [];
  }
  return db;
}

async function ensureSchema(env) {
  if (!schemaPromise) {
    schemaPromise = (async () => {
      await env.DB.prepare(
        "CREATE TABLE IF NOT EXISTS app_state (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL, updated_at TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 0)",
      ).run();
      const info = await env.DB.prepare("PRAGMA table_info(app_state)").all();
      const hasVersion = (info.results || []).some((column) => column.name === "version");
      if (!hasVersion) {
        try {
          await env.DB.prepare("ALTER TABLE app_state ADD COLUMN version INTEGER NOT NULL DEFAULT 0").run();
        } catch (error) {
          // Another isolate may have added the column at the same time.
          const again = await env.DB.prepare("PRAGMA table_info(app_state)").all();
          if (!(again.results || []).some((column) => column.name === "version")) throw error;
        }
      }
      const existing = await env.DB.prepare("SELECT data FROM app_state WHERE id = 1").first();
      if (!existing) {
        await env.DB.prepare("INSERT INTO app_state (id, data, updated_at, version) VALUES (1, ?, ?, 0)")
          .bind(JSON.stringify(normalizeDb(seedPublic)), now())
          .run();
      }
    })().catch((error) => {
      schemaPromise = null;
      throw error;
    });
  }
  return schemaPromise;
}

async function loadDb(env) {
  await ensureSchema(env);
  const row = await env.DB.prepare("SELECT data, version FROM app_state WHERE id = 1").first();
  if (!row) throw new Error("Database row is missing.");
  let raw;
  try {
    raw = JSON.parse(row.data);
  } catch {
    throw new Error("Database data is not valid JSON.");
  }
  const db = normalizeDb(raw);
  Object.defineProperty(db, REV, { value: Number(row.version || 0), writable: true, enumerable: false });
  return db;
}

async function saveDb(env, db) {
  const current = Number(db[REV] || 0);
  const next = current + 1;
  const result = await env.DB.prepare(
    "UPDATE app_state SET data = ?, version = ?, updated_at = ? WHERE id = 1 AND version = ?",
  )
    .bind(JSON.stringify(db), next, now(), current)
    .run();
  if (Number(result.meta?.changes ?? 0) !== 1) throw new ConflictError("Team HQ data changed by another save.");
  db[REV] = next;
}

function cleanRow(input) {
  const row = {};
  if (!input || typeof input !== "object" || Array.isArray(input)) return row;
  for (const [key, value] of Object.entries(input)) {
    if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
    row[key] = value;
  }
  return row;
}

function safeEqual(a, b) {
  const encoder = new TextEncoder();
  const left = encoder.encode(String(a ?? ""));
  const right = encoder.encode(String(b ?? ""));
  return Promise.all([crypto.subtle.digest("SHA-256", left), crypto.subtle.digest("SHA-256", right)]).then(
    ([digestA, digestB]) => {
      const bytesA = new Uint8Array(digestA);
      const bytesB = new Uint8Array(digestB);
      let diff = 0;
      for (let i = 0; i < bytesA.length; i += 1) diff |= bytesA[i] ^ bytesB[i];
      return diff === 0;
    },
  );
}

function randomToken() {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function sessionDays(env) {
  const value = Number(env.SESSION_DAYS || 7);
  return Number.isFinite(value) && value > 0 ? value : 7;
}

async function getSession(request, env, db) {
  const token = request.headers.get("x-hq-session") || "";
  if (!token) return null;
  const session = db.sessions.find((item) => item.token === token);
  if (!session) return null;
  if (new Date(session.expires_at).getTime() < Date.now()) {
    db.sessions = db.sessions.filter((item) => item.token !== token);
    await saveDb(env, db);
    return null;
  }
  return session;
}

function corsHeadersFor(request, env) {
  const origin = request.headers.get("origin");
  const configured = String(env.CORS_ORIGIN || "")
    .split(",")
    .map((value) => value.trim().replace(/\/+$/, ""))
    .filter(Boolean);
  const allowedOrigins = new Set([...DEFAULT_CORS_ORIGINS, ...configured]);
  const headers = new Headers({ Vary: "Origin" });
  const allowed = Boolean(origin && allowedOrigins.has(origin));
  if (allowed) {
    headers.set("Access-Control-Allow-Origin", origin);
    headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Accept, Content-Type, x-hq-session");
    headers.set("Access-Control-Max-Age", "600");
  }
  return { headers, allowed };
}

function makeResponder(corsHeaders) {
  return (payload, status = 200) => {
    const headers = new Headers(corsHeaders);
    headers.set("Content-Type", "application/json; charset=utf-8");
    headers.set("Cache-Control", "no-store");
    headers.set("X-Content-Type-Options", "nosniff");
    return new Response(JSON.stringify(payload), { status, headers });
  };
}

async function readJson(request) {
  const text = await request.text();
  if (text.length > MAX_BODY_CHARS) throw new HttpError(413, "Payload is too large.");
  if (!text) return {};
  let value;
  try {
    value = JSON.parse(text);
  } catch {
    throw new HttpError(400, "Invalid JSON body.");
  }
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function decodeSegment(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function contentTypeForKey(key) {
  const ext = String(key).split(".").pop()?.toLowerCase() || "";
  return (
    {
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      webp: "image/webp",
      gif: "image/gif",
      svg: "image/svg+xml",
      pdf: "application/pdf",
    }[ext] || "application/octet-stream"
  );
}

async function handleRequest(request, env, respond, corsHeaders) {
  const url = new URL(request.url);
  const path = url.pathname;
  const method = request.method.toUpperCase();

  // ---------- Health ----------
      if (path === "/api/health" && method === "GET") {
        return respond({ ok: true, time: now(), hosted: true });
      }
      if (path === "/" && method === "GET") {
        return respond({ name: "Peak Circuit Breakers Team HQ API", ok: true, health: "/api/health" });
      }

      // ---------- Uploaded files (R2) ----------
      if (path.startsWith("/uploads/") && (method === "GET" || method === "HEAD")) {
        const key = path.slice(1);
        if (key.includes("..")) return respond({ error: "Not found" }, 404);
        const object = method === "HEAD" ? await env.FILES.head(key) : await env.FILES.get(key);
        if (!object) {
          const headers = new Headers(corsHeaders);
          headers.set("Content-Type", "text/plain; charset=utf-8");
          headers.set("Cache-Control", "no-store");
          return new Response("Not found", { status: 404, headers });
        }
        const headers = new Headers(corsHeaders);
        headers.set("Content-Type", object.httpMetadata?.contentType || contentTypeForKey(key));
        headers.set("Cache-Control", "public, max-age=2592000, immutable");
        headers.set("X-Content-Type-Options", "nosniff");
        return new Response(method === "HEAD" ? null : object.body, { status: 200, headers });
      }

      // ---------- Public data ----------
      if (path === "/api/content" && method === "GET") {
        const db = await loadDb(env);
        return respond(buildPublicContent(db));
      }

      const segments = path.split("/").filter(Boolean).map(decodeSegment);

      if (segments[0] === "api" && segments[1] === "alliance") {
        const code = String(segments[2] || "").toUpperCase();

        if (segments.length === 3 && method === "GET") {
          const db = await loadDb(env);
          const row = db.alliance_codes.find((item) => String(item.code || "").toUpperCase() === code);
          if (!row) return respond({ error: "Code invalid" }, 404);
          return respond({
            code: row.code,
            event_label: row.event_label || "",
            event_date: row.event_date || null,
            notes: row.notes || "",
          });
        }

        if (segments.length === 4 && segments[3] === "submit" && method === "POST") {
          const db = await loadDb(env);
          const row = db.alliance_codes.find((item) => String(item.code || "").toUpperCase() === code);
          if (!row) return respond({ error: "Code invalid" }, 404);
          const body = await readJson(request);
          const teamNumber = Number(body.team_number);
          if (!Number.isInteger(teamNumber) || teamNumber < 1 || teamNumber > 99999) {
            return respond({ error: "Team number must be 1-99999" }, 400);
          }
          const submission = {
            id: uid(),
            code: row.code,
            team_number: teamNumber,
            notes: String(body.notes || ""),
            created_at: now(),
          };
          db.alliance_submissions.push(submission);
          await saveDb(env, db);
          return respond({ ok: true, submission });
        }

        return respond({ error: "Not found" }, 404);
      }

      // ---------- Auth ----------
      if (path === "/api/auth/signin" && method === "POST") {
        if (!env.TEAM_CODE || !env.EXEC_CODE) {
          return respond({ error: "Team login is not configured. Set TEAM_CODE and EXEC_CODE on the server." }, 503);
        }
        const body = await readJson(request);
        const cleanName = String(body.name || "").trim();
        if (!cleanName) return respond({ error: "Enter your name." }, 400);
        if (!(await safeEqual(body.code || "", env.TEAM_CODE))) {
          return respond({ error: "Invalid team code." }, 401);
        }
        const wantsExec = String(body.master_code || "").length > 0;
        if (wantsExec && !(await safeEqual(body.master_code || "", env.EXEC_CODE))) {
          return respond({ error: "Invalid executive code." }, 401);
        }
        const token = randomToken();
        const expiresAt = new Date(Date.now() + sessionDays(env) * 864e5).toISOString();
        const db = await loadDb(env);
        db.sessions.push({
          token,
          member_name: cleanName,
          is_exec: wantsExec,
          expires_at: expiresAt,
          created_at: now(),
        });
        await saveDb(env, db);
        return respond({ token, member_name: cleanName, is_exec: wantsExec, expires_at: expiresAt });
      }

      if (path === "/api/auth/signout" && method === "POST") {
        const db = await loadDb(env);
        const session = await getSession(request, env, db);
        if (!session) return respond({ error: "Not signed in" }, 401);
        db.sessions = db.sessions.filter((item) => item.token !== session.token);
        await saveDb(env, db);
        return respond({ ok: true });
      }

      if (path === "/api/auth/session" && method === "GET") {
        const db = await loadDb(env);
        const session = await getSession(request, env, db);
        if (!session) return respond({ error: "Not signed in" }, 401);
        return respond({
          authenticated: true,
          member_name: session.member_name,
          is_exec: session.is_exec,
          expires_at: session.expires_at,
        });
      }

      // ---------- Team HQ ----------
      if (segments[0] === "api" && segments[1] === "hq") {
        const db = await loadDb(env);
        const session = await getSession(request, env, db);
        if (!session) return respond({ error: "Not signed in" }, 401);

        if (segments.length === 3 && segments[2] === "data" && method === "GET") {
          const { sessions: _sessions, ...safe } = db;
          return respond({ ...safe, public: buildPublicContent(db) });
        }

        if (segments.length === 3 && segments[2] === "upload" && method === "POST") {
          const body = await readJson(request);
          const match = String(body.dataUrl || "").match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,(.+)$/);
          if (!match) return respond({ error: "Upload a PNG, JPEG, WebP, or GIF image." }, 400);
          const extMap = { "image/png": "png", "image/jpeg": "jpg", "image/jpg": "jpg", "image/webp": "webp", "image/gif": "gif" };
          const ext = extMap[match[1]];
          const safeFolder = String(body.folder || "misc").replace(/[^a-z0-9_-]/gi, "").slice(0, 30) || "misc";
          if (match[2].length * 0.75 > MAX_UPLOAD_BYTES) return respond({ error: "Image is too large." }, 413);
          const binary = atob(match[2]);
          if (binary.length > MAX_UPLOAD_BYTES) return respond({ error: "Image is too large." }, 413);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
          const filename = `${Date.now()}_${randomToken().slice(0, 8)}.${ext}`;
          const key = `uploads/${safeFolder}/${filename}`;
          await env.FILES.put(key, bytes, { httpMetadata: { contentType: match[1] === "image/jpg" ? "image/jpeg" : match[1] } });
          return respond({ url: `/${key}` });
        }

        if (segments.length === 3 && segments[2] === "import" && method === "POST") {
          if (!session.is_exec) return respond({ error: "Executive access is required to import data." }, 403);
          const body = await readJson(request);
          const input = body.data && typeof body.data === "object" && !Array.isArray(body.data) ? body.data : body;
          const next = normalizeDb(input);
          for (const table of TABLES) {
            if (table === "sessions") continue;
            next[table] = (Array.isArray(input[table]) ? input[table] : [])
              .map((row) => cleanRow(row))
              .filter((row) => Object.keys(row).length > 0);
          }
          next.sessions = db.sessions;
          await saveDb(env, next);
          const counts = {};
          for (const table of TABLES) {
            if (table !== "sessions") counts[table] = next[table].length;
          }
          return respond({ ok: true, tables: counts });
        }

        if (segments[2] === "site_settings" && segments.length === 4 && method === "PUT") {
          const id = String(segments[3] || "");
          if (!/^[a-z0-9_]+$/i.test(id)) return respond({ error: "Bad setting id" }, 400);
          const body = await readJson(request);
          const value = body.value ?? {};
          const existing = db.site_settings.find((row) => row.id === id);
          if (existing) {
            existing.value = value;
            existing.updated_at = now();
            await saveDb(env, db);
            return respond(existing);
          }
          const row = { id, value, updated_at: now() };
          db.site_settings.push(row);
          await saveDb(env, db);
          return respond(row);
        }

        if (segments.length === 3 && segments[2] === "attendance" && method === "PUT") {
          const body = await readJson(request);
          const meetingId = body.meeting_id;
          const memberId = body.member_id;
          if (!meetingId || !memberId) return respond({ error: "meeting_id and member_id are required" }, 400);
          const existing = db.attendance.find((item) => item.meeting_id === meetingId && item.member_id === memberId);
          if (existing) {
            existing.present = Boolean(body.present);
            await saveDb(env, db);
            return respond(existing);
          }
          const row = { id: uid(), meeting_id: meetingId, member_id: memberId, present: Boolean(body.present), created_at: now() };
          db.attendance.push(row);
          await saveDb(env, db);
          return respond(row);
        }

        const table = String(segments[2] || "");

        if (segments.length === 3 && method === "POST") {
          if (!TABLES.includes(table) || table === "sessions" || table === "site_settings") {
            return respond({ error: "Bad table" }, 400);
          }
          const body = await readJson(request);
          const row = cleanRow(body);
          row.id = row.id || uid();
          if (table === "programs" && row.is_featured === true) {
            const featured = db.programs.filter((item) => item.is_featured).length;
            if (featured >= 3) return respond({ error: "Only 3 programs can be featured." }, 400);
          }
          row.created_at = row.created_at || now();
          row.updated_at = now();
          db[table].push(row);
          await saveDb(env, db);
          return respond({ data: row });
        }

        if (segments.length === 4 && (method === "PATCH" || method === "DELETE")) {
          if (!TABLES.includes(table) || table === "sessions" || table === "site_settings") {
            return respond({ error: "Bad table" }, 400);
          }
          const id = String(segments[3] || "");

          if (method === "PATCH") {
            const row = db[table].find((item) => item.id === id);
            if (!row) return respond({ error: "Not found" }, 404);
            const body = await readJson(request);
            const patch = cleanRow(body);
            delete patch.id;
            if (table === "programs" && patch.is_featured === true && !row.is_featured) {
              const featured = db.programs.filter((item) => item.is_featured).length;
              if (featured >= 3) return respond({ error: "Only 3 programs can be featured." }, 400);
            }
            Object.assign(row, patch, { updated_at: now() });
            await saveDb(env, db);
            return respond({ data: row });
          }

          const before = db[table].length;
          db[table] = db[table].filter((item) => item.id !== id);
          if (db[table].length === before) return respond({ error: "Not found" }, 404);
          if (table === "meetings") db.attendance = db.attendance.filter((item) => item.meeting_id !== id);
          if (table === "members") db.attendance = db.attendance.filter((item) => item.member_id !== id);
          await saveDb(env, db);
          return respond({ ok: true });
        }

        return respond({ error: "Not found" }, 404);
      }

  return respond({ error: "Not found" }, 404);
}

export default {
  async fetch(request, env) {
    const method = request.method.toUpperCase();
    const { headers: corsHeaders, allowed: corsAllowed } = corsHeadersFor(request, env);
    const respond = makeResponder(corsHeaders);

    if (method === "OPTIONS") {
      return new Response(null, { status: corsAllowed ? 204 : 403, headers: corsHeaders });
    }

    try {
      for (let attempt = 0; ; attempt += 1) {
        try {
          return await handleRequest(request.clone(), env, respond, corsHeaders);
        } catch (error) {
          if (!(error instanceof ConflictError)) throw error;
          if (attempt >= 24) return respond({ error: "Team HQ is busy. Please try again." }, 503);
          const delay = Math.min(250, 10 + Math.floor(Math.random() * 30) * (attempt + 1));
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    } catch (error) {
      if (error instanceof HttpError) return respond({ error: error.message }, error.status);
      console.error("HQ API error:", error?.stack || error);
      return respond({ error: "Server error" }, 500);
    }
  },
};
