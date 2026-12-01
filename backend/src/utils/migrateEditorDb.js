/**
 * Moves editor settings that were stored as loose key/value rows (SiteSetting) into the typed
 * SiteTheme / Page tables. Safe to run any number of times; it also runs automatically at startup.
 *
 *   npm run migrate:editor
 *
 * A legacy row never overwrites a value that already exists in the typed tables (the typed value
 * is newer). Rows that can't be converted are left in place and reported.
 */
const SiteSetting = require("../models/SiteSetting");
const SiteTheme = require("../models/SiteTheme");
const Page = require("../models/Page");
const editorStore = require("../services/editorStore");

const getPath = (obj, path) => path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), obj);

async function migrateEditorData() {
  const keys = [...Object.keys(editorStore.THEME_FIELDS), "pages"];
  const rows = await SiteSetting.find({ key: { $in: keys } }).lean();
  const result = { rows: rows.length, migrated: 0, skippedNewer: 0, failed: [] };
  if (!rows.length) return result;

  for (const r of rows) {
    try {
      if (r.key === "pages") {
        if (await Page.exists({ owner: r.owner, siteClientId: r.siteClientId })) result.skippedNewer++;
        else {
          await editorStore.setSettingBySuffix(r.owner, r.siteClientId, "pages", r.value);
          result.migrated++;
        }
      } else {
        const theme = await SiteTheme.findOne({ owner: r.owner, siteClientId: r.siteClientId }).lean();
        const f = editorStore.THEME_FIELDS[r.key];
        if (theme && getPath(theme, f.path) !== undefined) result.skippedNewer++;
        else {
          await editorStore.setSettingBySuffix(r.owner, r.siteClientId, r.key, r.value);
          result.migrated++;
        }
      }
      await SiteSetting.deleteOne({ _id: r._id });
    } catch (err) {
      result.failed.push({ siteClientId: r.siteClientId, key: r.key, error: err.message });
    }
  }
  return result;
}

module.exports = { migrateEditorData };

if (require.main === module) {
  require("dotenv").config();
  const connectDB = require("../config/db");
  connectDB()
    .then(() => migrateEditorData())
    .then((r) => {
      console.log(`Editor data migration: ${r.migrated} migrated, ${r.skippedNewer} skipped (newer data exists), ${r.failed.length} failed.`);
      r.failed.forEach((f) => console.log("  failed:", f));
      process.exit(0);
    })
    .catch((e) => {
      console.error(e);
      process.exit(1);
    });
}
