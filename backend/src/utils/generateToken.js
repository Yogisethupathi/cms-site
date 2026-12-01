const jwt = require("jsonwebtoken");

/** Signs a JWT for the user. Accepts either a user document/object or a userId. */
function generateToken(userOrId) {
  const id = userOrId && (userOrId._id || userOrId.id || userOrId);
  const v = userOrId && typeof userOrId === "object" ? userOrId.tokenVersion || 0 : 0;
  return jwt.sign({ id, v }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });
}

module.exports = generateToken;
