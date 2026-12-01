const express = require("express");
const { protect } = require("../middleware/auth");
const c = require("../controllers/designController");

const router = express.Router();
router.use(protect);

router.route("/").get(c.listDesigns).post(c.createDesign);
router.get("/trash", c.listTrashed);
router.route("/:id").get(c.getDesign).put(c.updateDesign).delete(c.trashDesign);
router.put("/:id/favorite", c.setFavorite);
router.post("/:id/restore", c.restoreDesign);
router.delete("/:id/permanent", c.deleteDesignPermanently);

module.exports = router;
