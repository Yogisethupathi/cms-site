const Notification = require("../models/Notification");

/** Creates an in-app notification. Never throws (a notification must not break an order). */
async function notify(userIdOrObj, maybeOptions = {}) {
  try {
    let user, type, title, body, link, data;
    if (typeof userIdOrObj === "object" && userIdOrObj !== null && !maybeOptions?.title) {
      user = userIdOrObj.user || userIdOrObj.userId;
      type = userIdOrObj.type || "system";
      title = userIdOrObj.title;
      body = userIdOrObj.body || userIdOrObj.message || "";
      link = userIdOrObj.link || "";
      data = userIdOrObj.data || userIdOrObj.meta || {};
    } else {
      user = userIdOrObj;
      const opts = maybeOptions || {};
      type = opts.type || "system";
      title = opts.title;
      body = opts.body || opts.message || "";
      link = opts.link || "";
      data = opts.data || opts.meta || {};
    }
    if (!user || !title) return null;
    return await Notification.create({ user, type, title, body, link, data });
  } catch (err) {
    console.error("[notify] failed:", err.message);
    return null;
  }
}

module.exports = { notify };
