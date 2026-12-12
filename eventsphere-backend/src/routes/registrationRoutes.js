const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const c = require("../controllers/registrationController");
router.post("/expo/:expoId", protect, authorize("attendee"), c.registerForExpo);
router.patch("/expo/:expoId/cancel", protect, authorize("attendee"), c.cancelRegistration);
router.get("/my", protect, authorize("attendee"), c.getMyRegistrations);
router.get("/expo/:expoId", protect, authorize("admin", "organizer"), c.getExpoAttendees);
module.exports = router;
