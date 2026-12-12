const express = require("express");
const router = express.Router();
const { protect, authorize } = require("../middleware/auth");
const c = require("../controllers/adminController");
router.get("/users", protect, authorize("admin"), c.getAllUsers);
router.patch("/users/:userId", protect, authorize("admin"), c.updateUserStatus);
router.patch(
  "/users/:userId/status",
  protect,
  authorize("admin"),
  c.updateUserStatus,
);
router.get("/dashboard", protect, authorize("admin"), c.getDashboard);
module.exports = router;
