const express = require("express");
const { protect } = require("../middleware/auth");
const c = require("../controllers/preferencesController");

const router = express.Router();
router.use(protect);

router.get("/", c.get);
router.patch("/", c.patch);
router.post("/favorites/:kind/:id", c.toggleFavorite);
router.delete("/searches", c.clearSearches);

module.exports = router;
