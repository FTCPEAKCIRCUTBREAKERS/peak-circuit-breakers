import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Copies the local Team HQ database (or the full private starter seed) to a
// hosted Team HQ server. Use it once to load the starter data, or later to
// restore a backup. It signs in with the codes from .env and never prints them.
//
// Usage:
//   npm run sync:hq -- https://your-hq-server
//   npm run sync:hq -- https://your-hq-server path/to/backup.json

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
try {
  process.loadEnvFile(path.join(ROOT, ".env"));
} catch {
  // .env is optional when the codes are already in the environment.
}

const target = String(process.argv[2] || process.env.HQ_URL || "").trim().replace(/\/+$/, "");
if (!/^https?:\/\//.test(target)) {
  console.error("Usage: npm run sync:hq -- https://your-hq-server [path/to/data.json]");
  process.exit(1);
}

const teamCode = process.env.TEAM_CODE || "";
const execCode = process.env.EXEC_CODE || "";
if (!teamCode || !execCode) {
  console.error("Set TEAM_CODE and EXEC_CODE in .env before syncing.");
  process.exit(1);
}

const sourceArg = process.argv[3];
const sources = [sourceArg, path.join(ROOT, "server", "seed.private.json"), path.join(ROOT, "data", "db.json")]
  .filter(Boolean)
  .map((file) => path.resolve(ROOT, file));
const source = sources.find((file) => fs.existsSync(file));
if (!source) {
  console.error("No data file found. Pass a backup JSON file, or add server/seed.private.json or data/db.json.");
  process.exit(1);
}

let db;
try {
  db = JSON.parse(fs.readFileSync(source, "utf8"));
} catch (error) {
  console.error(`Could not read ${path.relative(ROOT, source)}: ${error.message}`);
  process.exit(1);
}

async function request(pathname, { method = "POST", body, token } = {}) {
  const headers = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers["x-hq-session"] = token;
  let response;
  try {
    response = await fetch(`${target}${pathname}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new Error(`Could not reach ${target}. Check the address and your connection.`);
  }
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `Request failed (${response.status})`);
  return payload;
}

let token = "";
try {
  const auth = await request("/api/auth/signin", {
    body: { name: "HQ Sync", code: teamCode, master_code: execCode },
  });
  token = auth.token;
  const result = await request("/api/hq/import", { body: { data: db }, token });
  const counts = Object.entries(result.tables || {})
    .filter(([, count]) => count > 0)
    .map(([table, count]) => `${table}=${count}`)
    .join(", ");
  console.log(`Synced ${path.relative(ROOT, source)} to ${target}`);
  console.log(`  ${counts}`);
} catch (error) {
  console.error(`Sync failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  if (token) {
    await request("/api/auth/signout", { body: {}, token }).catch(() => {});
  }
}
