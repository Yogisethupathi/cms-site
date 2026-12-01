const express = require("express");
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const rateLimit = require("express-rate-limit");
const asyncHandler = require("express-async-handler");
const Enquiry = require("../models/Enquiry");
const { protectOrApiKey, authorize } = require("../middleware/auth");
const { validate, rules } = require("../middleware/validate");

const router = express.Router();
const enquiriesFilePath = path.resolve(__dirname, "../../../shared/data/enquiries.json");

const publicEnquiryLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.PUBLIC_WRITE_LIMIT || 30),
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: "Too many enquiry submissions, try again later" },
});

function readEnquiriesFile() {
  try {
    if (fs.existsSync(enquiriesFilePath)) return JSON.parse(fs.readFileSync(enquiriesFilePath, "utf8"));
  } catch {}
  return [];
}

function writeEnquiriesFile(data) {
  try {
    fs.mkdirSync(path.dirname(enquiriesFilePath), { recursive: true });
    fs.writeFileSync(enquiriesFilePath, JSON.stringify(data, null, 2), "utf8");
  } catch {}
}

function serializeEnquiry(doc) {
  const obj = typeof doc.toObject === "function" ? doc.toObject() : doc;
  return {
    id: obj.enquiryId || obj.id,
    referenceId: obj.referenceId,
    firstName: obj.firstName,
    lastName: obj.lastName,
    customerName: obj.customerName,
    customerEmail: obj.customerEmail,
    customerPhone: obj.customerPhone,
    businessName: obj.businessName,
    subject: obj.subject,
    message: obj.message,
    type: obj.type,
    receivedAt: obj.receivedAt || obj.createdAt,
    status: obj.status,
    adminNotes: obj.adminNotes || "",
    updatedAt: obj.updatedAt,
  };
}

const guardAdmin = [
  protectOrApiKey,
  (req, res, next) => {
    if (req.apiClient) return next();
    return authorize("super_admin", "admin", "site_admin", "customer")(req, res, next);
  },
];

// GET /api/enquiries (Protected: contains customer PII)
router.get(
  "/",
  ...guardAdmin,
  asyncHandler(async (req, res) => {
    if (mongoose.connection.readyState !== 1) {
      return res.json(readEnquiriesFile());
    }
    const docs = await Enquiry.find().sort({ createdAt: -1 }).limit(200);
    return res.json(docs.map(serializeEnquiry));
  })
);

// POST /api/enquiries (Public storefront / contact form submission)
router.post(
  "/",
  publicEnquiryLimiter,
  validate(rules.enquiryCreate),
  asyncHandler(async (req, res) => {
    const payload = req.body || {};
    const enquiryId = String(payload.id || `enq_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`).trim();
    const referenceId = String(payload.referenceId || `ENQ-${Math.floor(1000 + Math.random() * 9000)}`).trim();
    const firstName = String(payload.firstName || "").slice(0, 60);
    const lastName = String(payload.lastName || "").slice(0, 60);
    const customerName = String(payload.customerName || `${firstName} ${lastName}`.trim() || "Website Visitor").slice(0, 100);
    const customerEmail = String(payload.customerEmail || payload.email || "inquiry@client.com").slice(0, 140);
    const customerPhone = String(payload.customerPhone || payload.phone || "N/A").slice(0, 30);
    const businessName = String(payload.businessName || "Individual / Startup").slice(0, 120);
    const subject = String(payload.subject || "Website & Solutions Inquiry").slice(0, 160);
    const message = String(payload.message || "").slice(0, 3000);
    const type = String(payload.type || "general_contact").slice(0, 50);

    if (mongoose.connection.readyState !== 1) {
      const item = {
        id: enquiryId,
        referenceId,
        firstName,
        lastName,
        customerName,
        customerEmail,
        customerPhone,
        businessName,
        subject,
        message,
        type,
        receivedAt: new Date().toISOString(),
        status: "New",
        adminNotes: "",
        updatedAt: new Date().toISOString(),
      };
      const enquiries = readEnquiriesFile();
      writeEnquiriesFile([item, ...enquiries.filter((e) => e.id !== item.id)]);
      return res.status(201).json(item);
    }

    const created = await Enquiry.create({
      enquiryId,
      referenceId,
      firstName,
      lastName,
      customerName,
      customerEmail,
      customerPhone,
      businessName,
      subject,
      message,
      type,
      status: "New",
    });
    return res.status(201).json(serializeEnquiry(created));
  })
);

// PATCH /api/enquiries/:id
router.patch(
  "/:id",
  ...guardAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    const updates = {};
    if (typeof req.body.status === "string") updates.status = req.body.status.slice(0, 40);
    if (typeof req.body.adminNotes === "string") updates.adminNotes = req.body.adminNotes.slice(0, 1000);

    if (mongoose.connection.readyState !== 1) {
      const enquiries = readEnquiriesFile();
      const idx = enquiries.findIndex((e) => e.id === id);
      if (idx === -1) return res.status(404).json({ error: "Enquiry not found" });
      enquiries[idx] = { ...enquiries[idx], ...updates, updatedAt: new Date().toISOString() };
      writeEnquiriesFile(enquiries);
      return res.json(enquiries[idx]);
    }

    const doc = await Enquiry.findOneAndUpdate({ enquiryId: id }, { $set: updates }, { new: true });
    if (!doc) return res.status(404).json({ error: "Enquiry not found" });
    return res.json(serializeEnquiry(doc));
  })
);

// DELETE /api/enquiries/:id
router.delete(
  "/:id",
  ...guardAdmin,
  asyncHandler(async (req, res) => {
    const { id } = req.params;
    if (mongoose.connection.readyState !== 1) {
      writeEnquiriesFile(readEnquiriesFile().filter((e) => e.id !== id));
      return res.json({ success: true, id });
    }
    await Enquiry.deleteOne({ enquiryId: id });
    return res.json({ success: true, id });
  })
);

module.exports = router;
