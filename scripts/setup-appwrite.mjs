/**
 * Idempotent Appwrite schema builder for Slotly.
 *
 *   npm run setup:appwrite        # reads .env via `node --env-file`
 *
 * Safe to re-run: anything that already exists is reported as "= (exists)" and
 * skipped, so this doubles as a verifier. Reads its config from ./schema.mjs.
 *
 * Requires three env vars (see .env.example):
 *   APPWRITE_ENDPOINT, APPWRITE_PROJECT_ID, APPWRITE_API_KEY
 *
 * The API key is a server secret — keep it in .env only (git-ignored), never in
 * source or the browser.
 */
import { Client, TablesDB, AppwriteException } from "node-appwrite";
import { DATABASE, TABLES } from "./schema.mjs";

// ── env ────────────────────────────────────────────────────────────────────
// Prefer the app's public var names, falling back to the standalone ones.
const APPWRITE_ENDPOINT =
  process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT ?? process.env.APPWRITE_ENDPOINT;
const APPWRITE_PROJECT_ID =
  process.env.NEXT_PUBLIC_APPWRITE_PROJECT_ID ?? process.env.APPWRITE_PROJECT_ID;
const APPWRITE_API_KEY = process.env.APPWRITE_API_KEY;

const missing = Object.entries({
  "NEXT_PUBLIC_APPWRITE_ENDPOINT": APPWRITE_ENDPOINT,
  "NEXT_PUBLIC_APPWRITE_PROJECT_ID": APPWRITE_PROJECT_ID,
  "APPWRITE_API_KEY": APPWRITE_API_KEY,
})
  .filter(([, v]) => !v)
  .map(([k]) => k);

if (missing.length) {
  console.error(`Missing required env var(s): ${missing.join(", ")}`);
  console.error("Copy .env.example to .env and fill it in, then re-run `npm run setup:appwrite`.");
  process.exit(1);
}

const client = new Client()
  .setEndpoint(APPWRITE_ENDPOINT)
  .setProject(APPWRITE_PROJECT_ID)
  .setKey(APPWRITE_API_KEY);

const db = new TablesDB(client);

// ── helpers ──────────────────────────────────────────────────────────────────
const ALREADY_EXISTS = 409;
const isAlreadyExists = (e) => e instanceof AppwriteException && e.code === ALREADY_EXISTS;

/** Run a create call, tolerating "already exists" so the script is idempotent. */
async function ensure(label, fn) {
  try {
    await fn();
    console.log(`  + ${label}`);
  } catch (e) {
    if (isAlreadyExists(e)) {
      console.log(`  = ${label} (exists)`);
    } else {
      throw e;
    }
  }
}

/** Create one column. Defaults are only sent for non-required columns (Appwrite rejects a default on a required column). */
function createColumn(tableId, col) {
  const base = { databaseId: DATABASE.id, tableId, key: col.key, required: col.required };
  const xdefault = col.required ? undefined : col.default;

  switch (col.type) {
    case "string":
      return db.createStringColumn({ ...base, size: col.size, xdefault, encrypt: col.encrypt });
    case "email":
      return db.createEmailColumn({ ...base, xdefault });
    case "url":
      return db.createUrlColumn({ ...base, xdefault });
    case "integer":
      return db.createIntegerColumn({ ...base, min: col.min, max: col.max, xdefault });
    case "float":
      return db.createFloatColumn({ ...base, min: col.min, max: col.max, xdefault });
    case "boolean":
      return db.createBooleanColumn({ ...base, xdefault });
    case "enum":
      return db.createEnumColumn({ ...base, elements: col.elements, xdefault });
    case "datetime":
      return db.createDatetimeColumn({ ...base, xdefault });
    default:
      throw new Error(`Unknown column type "${col.type}" for key "${col.key}"`);
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Columns are created asynchronously by Appwrite (status: processing → available).
 * Indexes can only be built on `available` columns, so wait for them first.
 */
async function waitForColumns(tableId, keys, { timeoutMs = 90_000, intervalMs = 1_000 } = {}) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const { columns } = await db.listColumns({ databaseId: DATABASE.id, tableId });
    const status = Object.fromEntries(columns.map((c) => [c.key, c.status]));

    const broken = keys.filter((k) => status[k] === "failed" || status[k] === "stuck");
    if (broken.length) {
      throw new Error(`Column(s) failed to provision on "${tableId}": ${broken.join(", ")}`);
    }

    const pending = keys.filter((k) => status[k] !== "available");
    if (pending.length === 0) return;

    if (Date.now() > deadline) {
      throw new Error(`Timed out waiting for columns on "${tableId}": ${pending.join(", ")}`);
    }
    await sleep(intervalMs);
  }
}

// ── main ─────────────────────────────────────────────────────────────────────
async function main() {
  console.log(`Endpoint : ${APPWRITE_ENDPOINT}`);
  console.log(`Project  : ${APPWRITE_PROJECT_ID}\n`);

  console.log(`Database "${DATABASE.name}" (${DATABASE.id})`);
  await ensure(`database ${DATABASE.id}`, () =>
    db.create({ databaseId: DATABASE.id, name: DATABASE.name })
  );

  for (const table of TABLES) {
    console.log(`\nTable "${table.name}" (${table.id})`);

    await ensure(`table ${table.id}`, () =>
      db.createTable({
        databaseId: DATABASE.id,
        tableId: table.id,
        name: table.name,
        permissions: table.permissions,
        rowSecurity: table.rowSecurity,
      })
    );

    for (const col of table.columns) {
      await ensure(`column ${col.key} (${col.type})`, () => createColumn(table.id, col));
    }

    process.stdout.write("  … waiting for columns to become available");
    await waitForColumns(table.id, table.columns.map((c) => c.key));
    console.log(" ✓");

    for (const idx of table.indexes) {
      await ensure(`index ${idx.key} [${idx.columns.join(", ")}]`, () =>
        db.createIndex({
          databaseId: DATABASE.id,
          tableId: table.id,
          key: idx.key,
          type: idx.type,
          columns: idx.columns,
        })
      );
    }
  }

  console.log("\n✅ Schema construction complete.");
}

main().catch((e) => {
  console.error(`\n❌ Failed: ${e?.message ?? e}`);
  if (e instanceof AppwriteException) {
    console.error(`   type=${e.type} code=${e.code}`);
    if (e.code === 401) console.error("   → Check the API key value and that it has the Database scopes.");
  }
  process.exit(1);
});
