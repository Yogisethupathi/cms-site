const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const asyncHandler = require("express-async-handler");
const Asset = require("../models/Asset");
const Upload = require("../models/Upload");
const { uploadDir, EXT_BY_MIME, ALLOWED_MIME_TYPES, maxBytes } = require("../config/multer");
const { HttpError, assertValidId } = require("../utils/validators");

const baseUrl = (req) =>
  (process.env.PUBLIC_API_URL || process.env.PUBLIC_BASE_URL || `${req.protocol}://${req.get("host")}`).replace(/\/+$/, "");

const kindOf = (v) => (v === "logo" ? "logo" : "image");
const MAX_LOGOS = 20;

async function trimLogos(ownerId) {
  const extra = await Asset.find({ owner: ownerId, kind: "logo" }).sort({ createdAt: -1 }).skip(MAX_LOGOS);
  for (const a of extra) {
    fs.promises.unlink(path.join(uploadDir, a.filename)).catch(() => {});
    await a.deleteOne();
    await Upload.deleteOne({ filename: a.filename }).catch(() => {});
  }
}

// POST /api/uploads (multipart field "image")
const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) throw new HttpError(400, "No file was uploaded");

  const filename = req.file.filename;
  const mimetype = req.file.mimetype;
  const size = req.file.size;
  const name = String(req.body.name || req.file.originalname || "").slice(0, 200);
  const kind = kindOf(req.body.kind);
  const url = `${baseUrl(req)}/uploads/${filename}`;
  const fileBuffer =
    req.file.buffer ||
    (req.file.path ? await fs.promises.readFile(req.file.path).catch(() => Buffer.alloc(0)) : Buffer.alloc(0));

  const [asset] = await Promise.all([
    Asset.create({
      owner: req.user._id,
      kind,
      name,
      filename,
      url,
      mimetype,
      size,
    }),
    Upload.create({
      owner: req.user._id,
      filename,
      originalName: name,
      mimetype,
      size,
      data: fileBuffer,
    }).catch(() => null),
  ]);

  if (kind === "logo") await trimLogos(req.user._id);

  res.status(201).json({
    success: true,
    file: {
      id: asset._id,
      url: asset.url,
      filename: asset.filename,
      size: asset.size,
      mimetype: asset.mimetype,
      createdAt: asset.createdAt,
    },
  });
});

// POST /api/uploads/base64 { dataUrl, name?, kind? }
const uploadBase64 = asyncHandler(async (req, res) => {
  const m = /^data:([\w.+/-]+);base64,([A-Za-z0-9+/=\s]+)$/.exec(String(req.body.dataUrl || ""));
  if (!m) throw new HttpError(400, "dataUrl must be a base64 data URL");
  const mimetype = m[1].toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(mimetype)) {
    throw new HttpError(400, "Unsupported file type. Allowed: png, jpg, webp, svg, gif");
  }
  const buf = Buffer.from(m[2], "base64");
  if (!buf.length) throw new HttpError(400, "Empty image");
  if (buf.length > maxBytes) throw new HttpError(413, "Image is too large");

  const ext = EXT_BY_MIME[mimetype] || ".bin";
  const filename = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}${ext}`;
  await fs.promises.writeFile(path.join(uploadDir, filename), buf);

  const kind = kindOf(req.body.kind);
  const name = String(req.body.name || "Upload").slice(0, 200);
  const url = `${baseUrl(req)}/uploads/${filename}`;

  const [asset] = await Promise.all([
    Asset.create({
      owner: req.user._id,
      kind,
      name,
      filename,
      url,
      mimetype,
      size: buf.length,
    }),
    Upload.create({
      owner: req.user._id,
      filename,
      originalName: name,
      mimetype,
      size: buf.length,
      data: buf,
    }).catch(() => null),
  ]);

  if (kind === "logo") await trimLogos(req.user._id);

  res.status(201).json({
    success: true,
    file: {
      id: asset._id,
      url: asset.url,
      filename,
      size: asset.size,
      mimetype,
      createdAt: asset.createdAt,
    },
  });
});

// GET /api/uploads?kind=logo
const listUploads = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.kind) filter.kind = kindOf(req.query.kind);

  let assets = await Asset.find(filter).sort({ createdAt: -1 }).limit(200);

  // If no Asset documents found, fall back to Upload model
  if (!assets.length && !req.query.kind) {
    const legacy = await Upload.find({ owner: req.user._id }).sort({ createdAt: -1 }).limit(200);
    assets = legacy.map((f) => ({
      _id: f._id,
      id: f._id,
      url: `${baseUrl(req)}/uploads/${f.filename}`,
      filename: f.filename,
      size: f.size,
      mimetype: f.mimetype,
      createdAt: f.createdAt,
    }));
  }

  res.json({
    success: true,
    count: assets.length,
    assets,
    files: assets.map((a) => ({
      id: a._id || a.id,
      url: a.url || `${baseUrl(req)}/uploads/${a.filename}`,
      filename: a.filename,
      size: a.size,
      mimetype: a.mimetype,
      createdAt: a.createdAt,
    })),
  });
});

// DELETE /api/uploads/:id or :filename
const deleteUpload = asyncHandler(async (req, res) => {
  const param = req.params.id || req.params.filename;
  const isMongoId = mongoose.Types.ObjectId.isValid(param);

  let deleted = null;
  if (isMongoId) {
    deleted = await Asset.findOneAndDelete({ _id: param, owner: req.user._id });
  }
  if (!deleted) {
    deleted = await Asset.findOneAndDelete({ filename: param, owner: req.user._id });
  }
  if (!deleted) {
    deleted = await Upload.findOneAndDelete({
      owner: req.user._id,
      ...(isMongoId ? { _id: param } : { filename: param }),
    });
  }

  if (!deleted) {
    throw new HttpError(404, "File not found");
  }

  if (deleted.filename) {
    fs.promises.unlink(path.join(uploadDir, deleted.filename)).catch(() => {});
  }

  res.json({ success: true, message: "File deleted" });
});

// GET /uploads/:filename (public image serving)
const serveUpload = asyncHandler(async (req, res) => {
  const filename = path.basename(req.params.filename);
  const diskPath = path.join(uploadDir, filename);

  if (fs.existsSync(diskPath)) {
    return res.sendFile(diskPath, {
      headers: {
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Cross-Origin-Resource-Policy": "cross-origin",
        "Content-Security-Policy": "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",
      },
    });
  }

  // Fallback to database Upload
  const doc = await Upload.findOne({ filename }).select("+data");
  if (!doc || !doc.data) {
    res.status(404);
    throw new Error("File not found");
  }

  res.set({
    "Content-Type": doc.mimetype,
    "Content-Length": doc.data.length,
    "Cache-Control": "public, max-age=31536000, immutable",
    "X-Content-Type-Options": "nosniff",
    "Cross-Origin-Resource-Policy": "cross-origin",
    "Content-Security-Policy": "default-src 'none'; img-src data:; style-src 'unsafe-inline'; sandbox",
  });
  res.send(doc.data);
});

module.exports = {
  uploadImage,
  uploadBase64,
  listUploads,
  deleteUpload,
  serveUpload,
};
