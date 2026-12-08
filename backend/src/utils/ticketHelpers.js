const MAX_ATTACHMENTS = 5;
const MAX_URL_LENGTH = 2048;
const MAX_DATA_URL_LENGTH = 7 * 1024 * 1024;
const DATA_IMAGE_RE = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;

/**
 * Validate and normalize ticket screenshot/image attachments.
 * Accepts string URLs or { url, name, mimetype, size } objects.
 */
function normalizeTicketAttachments(raw) {
  if (!Array.isArray(raw)) return [];
  const normalized = [];

  for (const item of raw) {
    if (normalized.length >= MAX_ATTACHMENTS) break;
    if (!item) continue;

    const rawUrl = typeof item === "string" ? item : item.url;
    if (typeof rawUrl !== "string") continue;

    const url = rawUrl.trim();
    if (!url) continue;

    const isHttp = /^https?:\/\/.+/i.test(url) && url.length <= MAX_URL_LENGTH;
    const isRelativeUpload = url.startsWith("/uploads/") && url.length <= MAX_URL_LENGTH;
    const isSafeDataImage = DATA_IMAGE_RE.test(url) && url.length <= MAX_DATA_URL_LENGTH;

    if (!isHttp && !isRelativeUpload && !isSafeDataImage) continue;

    const name = typeof item === "object" && typeof item.name === "string" ? item.name.trim().slice(0, 200) : "";
    const mimetype =
      typeof item === "object" && typeof item.mimetype === "string" ? item.mimetype.trim().slice(0, 80) : "";
    const size =
      typeof item === "object" && Number.isFinite(Number(item.size)) && Number(item.size) >= 0
        ? Math.round(Number(item.size))
        : 0;

    normalized.push({ url, name, mimetype, size });
  }

  return normalized;
}

/**
 * Serialize a Ticket document or plain object into the API response shape.
 */
function serializeTicket(doc) {
  const obj = typeof doc?.toObject === "function" ? doc.toObject() : doc;
  return {
    id: obj.ticketId || obj.id,
    fromName: obj.fromName,
    issue: obj.issue,
    description: obj.description,
    severity: obj.severity,
    status: obj.status,
    category: obj.category,
    attachments: Array.isArray(obj.attachments)
      ? obj.attachments.map((att) => ({
          url: att.url,
          name: att.name || "",
          mimetype: att.mimetype || "",
          size: att.size || 0,
        }))
      : [],
    resolutionNotes: obj.resolutionNotes || "",
    history: obj.history || [],
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

module.exports = {
  MAX_ATTACHMENTS,
  normalizeTicketAttachments,
  serializeTicket,
};
