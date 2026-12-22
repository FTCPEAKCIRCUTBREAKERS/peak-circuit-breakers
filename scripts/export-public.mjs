import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildPublicContent, buildPublicSeed } from "../server/public-content.mjs";

// Copies the public part of the current database (or seed) into:
//   - src/data/seedPublic.json  (content bundled into the static site)
//   - server/seed.json          (public-only starter data that is safe to commit)
//   - public/uploads/...        (only uploads used by public content)
// It also removes files in public/uploads/ that public content no longer uses.
// Run it after editing public content in Team HQ, then commit and push.

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_FILE = path.join(ROOT, "data", "db.json");
const PRIVATE_SEED = path.join(ROOT, "server", "seed.private.json");
const PUBLIC_SEED = path.join(ROOT, "server", "seed.json");
const PUBLIC_CONTENT = path.join(ROOT, "src", "data", "seedPublic.json");
const UPLOAD_DIR = path.join(ROOT, "data", "uploads");
const PUBLIC_UPLOAD_DIR = path.join(ROOT, "public", "uploads");

const source = [DATA_FILE, PRIVATE_SEED, PUBLIC_SEED].find((file) => fs.existsSync(file));
if (!source) {
  console.error("No data/db.json, server/seed.private.json, or server/seed.json was found.");
  process.exit(1);
}

const db = JSON.parse(fs.readFileSync(source, "utf8"));
const content = buildPublicContent(db);
const publicSeed = buildPublicSeed(db);

// Safety net: the public seed must produce the same public content as the full database.
if (JSON.stringify(buildPublicContent(publicSeed)) !== JSON.stringify(content)) {
  console.error("The public seed would not match the public content. Nothing was written.");
  process.exit(1);
}

function collectUploadUrls(value, found = new Set()) {
  if (typeof value === "string") {
    if (value.startsWith("/uploads/")) found.add(value);
  } else if (Array.isArray(value)) {
    for (const item of value) collectUploadUrls(item, found);
  } else if (value && typeof value === "object") {
    for (const item of Object.values(value)) collectUploadUrls(item, found);
  }
  return found;
}

let copied = 0;
const missing = [];
const keep = new Set();
for (const url of collectUploadUrls(content)) {
  const relative = url.slice("/uploads/".length).split(/[?#]/)[0];
  const from = path.resolve(UPLOAD_DIR, relative);
  if (!from.startsWith(UPLOAD_DIR + path.sep)) continue;
  const to = path.resolve(PUBLIC_UPLOAD_DIR, relative);
  keep.add(to);
  if (fs.existsSync(from) && fs.statSync(from).isFile()) {
    fs.mkdirSync(path.dirname(to), { recursive: true });
    fs.copyFileSync(from, to);
    copied += 1;
  } else {
    missing.push(url);
  }
}

// public/uploads/ mirrors the uploads used by public content. Remove the rest.
let removed = 0;
function prune(dir) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const target = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      prune(target);
      if (fs.readdirSync(target).length === 0) fs.rmdirSync(target);
    } else if (!keep.has(target)) {
      fs.rmSync(target);
      removed += 1;
    }
  }
}
prune(PUBLIC_UPLOAD_DIR);

fs.writeFileSync(PUBLIC_CONTENT, `${JSON.stringify(content, null, 1)}\n`);
fs.writeFileSync(PUBLIC_SEED, `${JSON.stringify(publicSeed, null, 1)}\n`);

const size = (file) => `${(fs.statSync(file).size / 1024).toFixed(1)} KB`;
console.log(`Exported public content from ${path.relative(ROOT, source)}`);
console.log(`  src/data/seedPublic.json (${size(PUBLIC_CONTENT)})`);
console.log(`  server/seed.json         (${size(PUBLIC_SEED)})`);
console.log(`  public/uploads           (${copied} copied, ${removed} removed)`);
if (missing.length) {
  console.warn(`Warning: ${missing.length} uploaded image${missing.length === 1 ? " was" : "s were"} not found in data/uploads:`);
  for (const url of missing) console.warn(`  ${url}`);
}
