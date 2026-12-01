/**
 * Read-only database health check.   Usage:  npm run check:db
 *
 * - connects with MONGO_URI from .env
 * - for every collection this backend uses: document count, how many look like
 *   they were written by THIS backend, and whether the expected indexes exist
 * - lists collections that belong to something else (so you can spot clashes)
 * - proves read/write works using its own temporary collection (removed afterwards)
 *
 * It never modifies, drops or re-indexes any of your real collections.
 */
require("dotenv").config();
const mongoose = require("mongoose");

const User = require("../models/User");
const Site = require("../models/Site");
const FormSubmission = require("../models/FormSubmission");
const Order = require("../models/Order");
const Design = require("../models/Design");
const Asset = require("../models/Asset");
const SyncItem = require("../models/SyncItem");

// A document "looks like ours" if it has these fields (type-checked).
const OURS = [
  [User, { email: { $type: "string" }, password: { $type: "string" } }],
  [Site, { owner: { $type: "objectId" }, title: { $type: "string" } }],
  [Order, { orderNumber: { $type: "string" }, items: { $type: "array" } }],
  [FormSubmission, { blockId: { $type: "string" }, answers: { $type: "array" } }],
  [Design, { owner: { $type: "objectId" }, title: { $type: "string" } }],
  [Asset, { filename: { $type: "string" }, url: { $type: "string" } }],
  [SyncItem, { owner: { $type: "objectId" }, key: { $type: "string" } }],
];

const OK = "  \u2714";
const WARN = "  \u26A0";
const BAD = "  \u2716";
let problems = 0;
let warnings = 0;

const keyOf = (spec) => JSON.stringify(spec);

(async () => {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    console.error("MONGO_URI is not set (check backend/.env)");
    process.exit(1);
  }
  if (process.env.DNS_SERVERS) require("dns").setServers(process.env.DNS_SERVERS.split(",").map((s) => s.trim()));

  await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
  const db = mongoose.connection.db;
  console.log(`\nConnected to database "${db.databaseName}" on ${mongoose.connection.host}`);
  console.log(`${OK} connection works`);

  if (db.databaseName === "test") {
    warnings++;
    console.log(`${WARN} database is called "test" (MongoDB's default). Put a name in MONGO_URI, e.g. .../cms_sites?retryWrites=true...`);
  }

  const existing = new Map((await db.listCollections().toArray()).map((c) => [c.name, c]));

  console.log("\nCollections used by this backend");
  console.log("--------------------------------");
  for (const [Model, signature] of OURS) {
    const name = Model.collection.name;
    if (!existing.has(name)) {
      console.log(`${WARN} ${name.padEnd(16)} does not exist yet (created on first write — normal for a new feature)`);
      warnings++;
      continue;
    }
    const col = db.collection(name);
    const [total, ours] = await Promise.all([col.estimatedDocumentCount(), col.countDocuments(signature)]);
    const foreign = total - ours;
    if (foreign > 0) {
      problems++;
      console.log(`${BAD} ${name.padEnd(16)} ${total} docs, but ${foreign} do NOT match this backend's schema — another app is using this collection name`);
    } else {
      console.log(`${OK} ${name.padEnd(16)} ${total} docs, all match`);
    }

    // indexes this backend expects vs what exists
    const have = (await col.indexes()).map((i) => keyOf(i.key));
    const missing = Model.schema.indexes().map(([spec]) => keyOf(spec)).filter((k) => !have.includes(k));
    if (missing.length) {
      warnings++;
      console.log(`${WARN}   missing index(es): ${missing.join(" ")}   -> run: npm run migrate:indexes`);
    }
  }

  const mine = new Set(OURS.map(([M]) => M.collection.name));
  const others = [...existing.keys()].filter((n) => !mine.has(n) && !n.startsWith("system.") && n !== "__healthcheck");
  console.log("\nOther collections in this database (not created by this backend)");
  console.log("-----------------------------------------------------------------");
  if (!others.length) console.log(`${OK} none`);
  else {
    for (const n of others.sort()) console.log(`     ${n.padEnd(22)} ${await db.collection(n).estimatedDocumentCount()} docs`);
    warnings++;
    console.log(`${WARN} ${others.length} collections belong to another app/backend. Use a separate database name for this one to avoid clashes.`);
  }

  console.log("\nRead/write test (temporary collection)");
  console.log("--------------------------------------");
  try {
    const tmp = db.collection("__healthcheck");
    const { insertedId } = await tmp.insertOne({ at: new Date(), note: "check:db" });
    const back = await tmp.findOne({ _id: insertedId });
    await tmp.deleteOne({ _id: insertedId });
    await tmp.drop().catch(() => {});
    if (back) console.log(`${OK} insert, read and delete all work`);
    else throw new Error("document not found after insert");
  } catch (e) {
    problems++;
    console.log(`${BAD} write test failed: ${e.message} (does the database user have read/write permission?)`);
  }

  console.log(`\nResult: ${problems ? `${problems} PROBLEM(S)` : "no problems"}${warnings ? `, ${warnings} warning(s)` : ""}\n`);
  await mongoose.disconnect();
  process.exit(problems ? 1 : 0);
})().catch((e) => {
  console.error(`${BAD} cannot check: ${e.message}`);
  process.exit(1);
});