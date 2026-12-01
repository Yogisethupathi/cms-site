// Brings this backend's collections' indexes in line with the schemas.
//
//   npm run migrate:indexes            -> DRY RUN: shows what would be created / dropped
//   npm run migrate:indexes -- --apply -> actually does it
//
// "Dropped" means indexes that exist in the database but are not in our schemas.
// If another app shares this database, read the dry-run output before applying.
require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
require("../models/User");
require("../models/Site");
require("../models/FormSubmission");
require("../models/Order");
require("../models/Design");
require("../models/Asset");
require("../models/SyncItem");

const apply = process.argv.includes("--apply");

(async () => {
  await connectDB();
  for (const m of Object.values(mongoose.models)) {
    const exists = (await mongoose.connection.db.listCollections({ name: m.collection.name }).toArray()).length > 0;
    if (!exists) {
      console.log(`${m.modelName.padEnd(15)} collection not created yet`);
      if (apply) await m.createCollection().then(() => m.createIndexes());
      continue;
    }
    const diff = await m.diffIndexes();
    const toDrop = diff.toDrop || [];
    const toCreate = (diff.toCreate || []).map((i) => JSON.stringify(i));
    console.log(`${m.modelName.padEnd(15)} create: ${toCreate.length ? toCreate.join(" ") : "-"}   drop: ${toDrop.length ? toDrop.join(", ") : "-"}`);
    if (apply) await m.syncIndexes();
  }
  console.log(apply ? "\nApplied." : "\nDry run only. Re-run with:  npm run migrate:indexes -- --apply");
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });