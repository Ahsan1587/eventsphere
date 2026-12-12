const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const c = require("../controllers/speakerController");
router.post("/expo/:expoId", protect, authorize("admin", "organizer"), c.createSpeaker);
router.get("/expo/:expoId", c.getExpoSpeakers);
router.patch("/:speakerId", protect, authorize("admin", "organizer"), c.updateSpeaker);
router.delete("/:speakerId", protect, authorize("admin", "organizer"), c.deleteSpeaker);
module.exports = router;
