const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const c = require("../controllers/appointmentController");
router.post("/expos/:expoId", protect, authorize("attendee"), c.createAppointment);
router.get("/my", protect, authorize("attendee"), c.getMyAppointments);
router.patch("/:appointmentId/cancel", protect, authorize("attendee"), c.cancelAppointment);
module.exports = router;
