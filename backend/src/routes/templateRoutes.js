const express = require("express");
const { protect, authorize, requireWriteAccess } = require("../middleware/auth");
const c = require("../controllers/templateController");

const router = express.Router();
router.use(protect);

router.get("/", c.list);
router.get("/categories", c.categories);

// admin
router.post("/", authorize("admin", "super_admin"), c.create);
router.post("/import", authorize("admin", "super_admin"), c.importTemplates);
router.post("/reseed", authorize("admin", "super_admin"), c.reseed);

// use / apply
router.post("/home/:templateId/use", requireWriteAccess, c.useHome);
router.post("/website/:templateId/apply", requireWriteAccess, c.applyWebsite);

router.get("/:kind/:templateId", c.getOne);
router.patch("/:kind/:templateId", authorize("admin", "super_admin"), c.update);
router.delete("/:kind/:templateId", authorize("admin", "super_admin"), c.remove);

module.exports = router;
