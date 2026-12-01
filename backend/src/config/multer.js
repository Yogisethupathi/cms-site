const path = require("path");
const fs = require("fs");
const multer = require("multer");

const uploadDir = path.join(__dirname, "..", "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const EXT_BY_MIME = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/webp": ".webp",
  "image/svg+xml": ".svg",
  "image/gif": ".gif",
};

const ALLOWED_MIME_TYPES = new Set(Object.keys(EXT_BY_MIME));
const maxSizeMb = Number(process.env.MAX_UPLOAD_SIZE_MB || 5);
const maxBytes = maxSizeMb * 1024 * 1024;

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = EXT_BY_MIME[file.mimetype] || ".bin";
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  if (ALLOWED_MIME_TYPES.has(file.mimetype)) return cb(null, true);
  const err = new Error("Unsupported file type. Allowed: png, jpg, webp, svg, gif");
  err.statusCode = 400;
  cb(err);
}

const upload = multer({ storage, fileFilter, limits: { fileSize: maxBytes } });
const memoryUpload = multer({ storage: multer.memoryStorage(), fileFilter, limits: { fileSize: maxBytes } });

module.exports = {
  upload,
  memoryUpload,
  uploadDir,
  EXT_BY_MIME,
  ALLOWED_MIME_TYPES,
  maxBytes,
};
