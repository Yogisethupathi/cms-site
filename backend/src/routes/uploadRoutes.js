const express = require("express");
const { protect } = require("../middleware/auth");
const { upload } = require("../config/multer");
const { uploadImage } = require("../controllers/uploadController");

const router = express.Router();

router.post("/", protect, upload.single("image"), uploadImage);

module.exports = router;
