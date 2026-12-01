const crypto = require("crypto");

/**
 * Lightweight zero-dependency cookie parser and serializer.
 */
function parseCookies(req) {
  const header = req && req.headers ? req.headers.cookie : "";
  const out = {};
  if (!header || typeof header !== "string") return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (!k) continue;
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function serializeCookie(name, value, options = {}) {
  const parts = [`${name}=${encodeURIComponent(value == null ? "" : String(value))}`];
  parts.push(`Path=${options.path || "/"}`);
  if (options.maxAge !== undefined) parts.push(`Max-Age=${Math.floor(options.maxAge)}`);
  if (options.httpOnly) parts.push("HttpOnly");
  if (options.sameSite) parts.push(`SameSite=${options.sameSite}`);
  if (options.secure) parts.push("Secure");
  return parts.join("; ");
}

function appendSetCookie(res, cookieStr) {
  const prev = res.getHeader("Set-Cookie");
  if (!prev) {
    res.setHeader("Set-Cookie", cookieStr);
  } else if (Array.isArray(prev)) {
    res.setHeader("Set-Cookie", [...prev, cookieStr]);
  } else {
    res.setHeader("Set-Cookie", [prev, cookieStr]);
  }
}

function getOrCreateGuestKey(req, res) {
  const cookies = parseCookies(req);
  let gid =
    (typeof req.headers["x-guest-id"] === "string" && req.headers["x-guest-id"].trim()) ||
    cookies.mq_guest_id ||
    "";
  gid = gid.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 80);
  if (!gid) {
    gid = `g_${crypto.randomBytes(12).toString("hex")}`;
    if (res) {
      appendSetCookie(
        res,
        serializeCookie("mq_guest_id", gid, {
          path: "/",
          maxAge: 30 * 24 * 60 * 60,
          httpOnly: false,
          sameSite: "Lax",
          secure: process.env.NODE_ENV === "production",
        })
      );
    }
  }
  return gid;
}

module.exports = {
  parseCookies,
  serializeCookie,
  appendSetCookie,
  getOrCreateGuestKey,
};
