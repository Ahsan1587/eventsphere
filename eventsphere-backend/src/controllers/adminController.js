const mongoose = require("mongoose");
const User = require("../models/User");
const Expo = require("../models/Expo");
const Application = require("../models/Application");
const Registration = require("../models/Registration");
const sendResponse = require("../utils/sendResponse");
const { escapeRegex } = require("../utils/helpers");
const getAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 20),
    );
    const filter = {};
    if (role) {
      if (!["admin", "organizer", "exhibitor", "attendee"].includes(role))
        return sendResponse(res, 400, "Invalid role");
      filter.role = role;
    }
    if (search && typeof search === "string" && search.trim()) {
      const s = escapeRegex(search);
      filter.$or = [
        { name: { $regex: s, $options: "i" } },
        { email: { $regex: s, $options: "i" } },
      ];
    }
    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select("-password")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);
    return sendResponse(res, 200, "Users fetched", {
      total,
      users,
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (e) {
    return sendResponse(res, 500, "Unable to fetch users");
  }
};
const updateUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    const { isActive } = req.body || {};
    if (!mongoose.isValidObjectId(userId))
      return sendResponse(res, 400, "Invalid user ID");
    if (typeof isActive !== "boolean")
      return sendResponse(res, 400, "isActive must be boolean");
    if (userId === req.user._id.toString())
      return sendResponse(res, 400, "You cannot deactivate yourself");
    const user = await User.findByIdAndUpdate(
      userId,
      { isActive },
      { new: true },
    ).select("-password");
    if (!user) return sendResponse(res, 404, "User not found");
    return sendResponse(res, 200, "User status updated", { user });
  } catch (e) {
    return sendResponse(res, 500, "Status update failed");
  }
};
const getDashboard = async (req, res) => {
  try {
    const [totalUsers, totalExpos, totalApplications, totalRegistrations] =
      await Promise.all([
        User.countDocuments(),
        Expo.countDocuments(),
        Application.countDocuments(),
        Registration.countDocuments({ status: "registered" }),
      ]);
    const usersByRole = await User.aggregate([
      { $group: { _id: "$role", count: { $sum: 1 } } },
    ]);
    const exposByStatus = await Expo.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    return sendResponse(res, 200, "Admin dashboard fetched", {
      totalUsers,
      totalExpos,
      totalApplications,
      totalRegistrations,
      usersByRole,
      exposByStatus,
    });
  } catch (e) {
    return sendResponse(res, 500, "Dashboard failed");
  }
};
module.exports = { getAllUsers, updateUserStatus, getDashboard };
