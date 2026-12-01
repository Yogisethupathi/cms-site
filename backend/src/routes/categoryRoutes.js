const express = require("express");
const { protect, requireWriteAccess } = require("../middleware/auth");
const {
  listCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/categoryController");

const router = express.Router();

// Allow public or protected listing with optional user context
router.get("/", (req, res, next) => {
  // Try protect middleware if Authorization header present, else continue
  if (req.headers.authorization) {
    return protect(req, res, () => listCategories(req, res, next));
  }
  return listCategories(req, res, next);
});

router.post("/", protect, requireWriteAccess, createCategory);
router.patch("/:id", protect, requireWriteAccess, updateCategory);
router.delete("/:id", protect, requireWriteAccess, deleteCategory);

module.exports = router;

