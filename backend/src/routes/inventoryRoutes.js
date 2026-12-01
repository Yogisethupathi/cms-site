const express = require("express");
const { protect, authorize } = require("../middleware/auth");
const c = require("../controllers/inventoryController");

const router = express.Router();

router.use(protect);
router.get("/", c.listInventory);
router.post("/", authorize("super_admin", "admin", "site_admin", "editor"), c.upsertInventoryItem);
router.post("/seed", authorize("super_admin", "admin", "site_admin"), c.seedInventory);
router.patch("/:id/stock", authorize("super_admin", "admin", "site_admin", "editor"), c.updateInventoryStock);
router.delete("/:id", authorize("super_admin", "admin", "site_admin"), c.deleteInventoryItem);

module.exports = router;
