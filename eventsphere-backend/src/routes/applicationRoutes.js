const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const c = require("../controllers/applicationController");
router.post("/expo/:expoId", protect, authorize("exhibitor"), c.apply);
router.get("/my", protect, authorize("exhibitor"), c.getMyApplications);
router.get("/expo/:expoId", protect, authorize("admin", "organizer"), c.getExpoApplications);
router.patch("/:applicationId/review", protect, authorize("admin", "organizer"), c.reviewApplication);
module.exports = router;
