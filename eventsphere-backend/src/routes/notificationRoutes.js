const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const c = require("../controllers/notificationController");
router.get("/", protect, c.getMyNotifications);
router.patch("/read-all", protect, c.markAllRead);
router.patch("/:notificationId/read", protect, c.markAsRead);
module.exports = router;
