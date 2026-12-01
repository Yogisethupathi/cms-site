/**
 * Optional helper: creates a super-admin and an editor demo account.
 *
 *   npm run seed
 *
 * Credentials come from SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD (defaults are for local
 * development only — never run the defaults against a production database).
 */
require("dotenv").config();
const connectDB = require("../config/db");
const User = require("../models/User");

async function ensure(email, name, password, role) {
  let user = await User.findOne({ email });
  if (user) {
    console.log(`Already exists: ${email} (${user.role})`);
    return user;
  }
  user = await User.create({ name, email, password, role });
  console.log(`Created ${role}: ${email}`);
  return user;
}

async function seed() {
  if (process.env.NODE_ENV === "production" && !process.env.SEED_ADMIN_PASSWORD) {
    console.error("Refusing to seed production with the default password. Set SEED_ADMIN_PASSWORD.");
    process.exit(1);
  }
  await connectDB();

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@example.com").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || "password123";

  await ensure(adminEmail, "Super Admin", adminPassword, "super_admin");
  if (process.env.NODE_ENV !== "production") {
    await ensure("demo@example.com", "Demo User", "password123", "editor");
  }

  console.log("Seed complete. Demo sites/CRM data are created by the app itself on first login.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});