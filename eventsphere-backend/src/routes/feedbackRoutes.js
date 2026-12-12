const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const c = require("../controllers/feedbackController");
router.get("/my", protect, c.getMyFeedback);
router.get("/all", protect, authorize("admin"), c.getAllFeedback);
router.get(
  "/expo/:expoId",
  protect,
  authorize("admin", "organizer"),
  c.getExpoFeedback,
);
router.get(
  "/:expoId",
  protect,
  authorize("admin", "organizer"),
  c.getExpoFeedback,
);
router.post(
  "/:expoId",
  protect,
  authorize("attendee", "exhibitor"),
  c.submitFeedback,
);
router.patch(
  "/:feedbackId",
  protect,
  authorize("admin", "organizer"),
  c.updateFeedback,
);
module.exports = router;
