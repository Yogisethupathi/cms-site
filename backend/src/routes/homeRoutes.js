const express = require("express");
const { protect } = require("../middleware/auth");
const { overview, search } = require("../controllers/homeController");

const router = express.Router();
router.use(protect);

router.get("/", overview);
router.get("/search", search);

module.exports = router;
