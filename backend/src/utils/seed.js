/**
 * Optional helper: creates one demo user and one demo site so you can
 * try the API immediately.
 *
 * Usage: npm run seed
 */
require("dotenv").config();
const connectDB = require("../config/db");
const User = require("../models/User");
const Site = require("../models/Site");

async function seed() {
  await connectDB();

  const email = "demo@example.com";
  let user = await User.findOne({ email });

  if (!user) {
    user = await User.create({
      name: "Demo User",
      email,
      password: "password123",
    });
    console.log(`Created demo user: ${email} / password123`);
  } else {
    console.log(`Demo user already exists: ${email}`);
  }

  const existingSite = await Site.findOne({ owner: user._id });
  if (!existingSite) {
    await Site.create({
      owner: user._id,
      title: "Third Wave Coffee",
      pageTitle: "Slow mornings, good coffee.",
      heroColor: "#3e2723",
      thumb: "cafe",
      blocks: [],
      siteBgColor: "#ffffff",
    });
    console.log("Created demo site: Third Wave Coffee");
  } else {
    console.log("Demo site already exists");
  }

  console.log("Seed complete.");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
