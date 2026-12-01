/**
 * Housekeeping: deletes raw page views older than PAGEVIEW_RETENTION_DAYS (default 90),
 * read notifications older than 60 days and expired password-reset tokens.
 *   npm run cleanup      (run it daily from cron / your host's scheduler)
 */
require("dotenv").config();
const connectDB = require("../config/db");
const PageView = require("../models/PageView");
const Notification = require("../models/Notification");
const User = require("../models/User");

async function run() {
  await connectDB();
  const days = Number(process.env.PAGEVIEW_RETENTION_DAYS || 90);
  const cutoffDay = new Date(Date.now() - days * 86400000).toISOString().slice(0, 10);
  const pv = await PageView.deleteMany({ day: { $lt: cutoffDay } });
  const nt = await Notification.deleteMany({ read: true, createdAt: { $lt: new Date(Date.now() - 60 * 86400000) } });
  const us = await User.updateMany({ passwordResetExpires: { $lt: new Date() } }, { $unset: { passwordResetToken: 1, passwordResetExpires: 1 } });
  console.log(`Removed ${pv.deletedCount} page views, ${nt.deletedCount} old notifications; cleared ${us.modifiedCount ?? 0} expired reset tokens.`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});