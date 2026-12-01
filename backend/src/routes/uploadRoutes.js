const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const { upload } = require("../config/multer");
const {
  uploadImage,
  uploadBase64,
  listUploads,
  deleteUpload,
} = require("../controllers/uploadController");

const router = express.Router();
router.use(protect);

router.get("/", listUploads);
router.post("/", requireWriteAccess, upload.single("image"), uploadImage);
router.post("/base64", requireWriteAccess, uploadBase64);
router.delete("/:id", requireWriteAccess, deleteUpload);
router.delete("/filename/:filename", requireWriteAccess, deleteUpload);

module.exports = router;
