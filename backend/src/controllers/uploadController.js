const asyncHandler = require("express-async-handler");

// @route  POST /api/uploads
// @desc   Upload a single image (hero image, header logo, block image, etc)
// @access Private
const uploadImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    res.status(400);
    throw new Error("No file was uploaded");
  }

  const fileUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;

  res.status(201).json({
    success: true,
    file: {
      url: fileUrl,
      filename: req.file.filename,
      size: req.file.size,
      mimetype: req.file.mimetype,
    },
  });
});

module.exports = { uploadImage };
