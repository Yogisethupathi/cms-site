const User = require("../models/User");

const SUPERADMIN_EMAIL = "superaccess@cms.com";
const DEVELOPER_EMAIL = "developeracess@cms.com";

const FIXED_PRIVILEGED_ACCOUNTS = [
  {
    name: "Super Admin",
    email: SUPERADMIN_EMAIL,
    password: "marqwon123",
    role: "superadmin",
  },
  {
    name: "Developer",
    email: DEVELOPER_EMAIL,
    password: "marqwon123",
    role: "developer",
  },
];

/**
 * Ensures ONLY the two fixed privileged accounts hold superadmin/developer roles,
 * hashes their passwords with bcrypt, and demotes any legacy privileged accounts
 * (excluding Store User "customer" accounts) to "admin".
 */
async function ensureDefaultAccounts() {
  // 1. Demote any non-designated account holding superadmin/super_admin/developer to "admin"
  const strayPrivileged = await User.find({
    role: { $in: ["superadmin", "super_admin", "developer"] },
    email: { $nin: [SUPERADMIN_EMAIL, DEVELOPER_EMAIL] },
  });
  for (const u of strayPrivileged) {
    u.role = "admin";
    u.tokenVersion = (u.tokenVersion || 0) + 1;
    await u.save();
  }

  // 2. Initialize or enforce the two fixed privileged accounts
  for (const spec of FIXED_PRIVILEGED_ACCOUNTS) {
    const email = spec.email.toLowerCase().trim();
    const existing = await User.findOne({ email }).select("+password");

    if (!existing) {
      await User.create({
        name: spec.name,
        email,
        password: spec.password,
        role: spec.role,
        status: "active",
      });
      continue;
    }

    let dirty = false;
    if (existing.role !== spec.role) {
      existing.role = spec.role;
      dirty = true;
    }
    if (existing.status !== "active") {
      existing.status = "active";
      dirty = true;
    }
    const passwordMatches = existing.password
      ? await existing.comparePassword(spec.password).catch(() => false)
      : false;
    if (!passwordMatches) {
      existing.password = spec.password; // hashed via User pre("save") bcrypt hook
      dirty = true;
    }
    if (dirty) {
      await existing.save();
    }
  }
}

module.exports = ensureDefaultAccounts;
module.exports.FIXED_PRIVILEGED_ACCOUNTS = FIXED_PRIVILEGED_ACCOUNTS;
module.exports.SUPERADMIN_EMAIL = SUPERADMIN_EMAIL;
module.exports.DEVELOPER_EMAIL = DEVELOPER_EMAIL;
