const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const ROLES = ["superadmin", "super_admin", "developer", "admin", "site_admin", "editor", "customer", "viewer"];

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      maxlength: 80,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    password: {
      type: String,
      required: [true, "Password is required"],
      minlength: 6,
      select: false,
    },
    avatar: { type: String, default: null },
    // replaces localStorage "sites_clone_favorite_templates"
    favoriteTemplates: { type: [String], default: [] },

    // Access control & CMS
    role: { type: String, enum: ROLES, default: "editor", index: true },
    status: { type: String, enum: ["active", "suspended"], default: "active" },
    company: { type: String, default: "" },
    phone: { type: String, default: "" },

    // Bumping this number invalidates every JWT issued before it
    // (used for "force logout" / "log out everywhere").
    tokenVersion: { type: Number, default: 0 },
    lastLoginAt: { type: Date, default: null },

    // Password reset (token stored hashed)
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },
  },
  { timestamps: true }
);

userSchema.pre("save", async function hashPassword(next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidate) {
  return bcrypt.compare(candidate, this.password);
};

userSchema.methods.toJSON = function toJSON() {
  const obj = this.toObject();
  delete obj.password;
  delete obj.tokenVersion;
  delete obj.passwordResetToken;
  delete obj.passwordResetExpires;
  delete obj.__v;
  return obj;
};

module.exports = mongoose.model("User", userSchema);
module.exports.ROLES = ROLES;
