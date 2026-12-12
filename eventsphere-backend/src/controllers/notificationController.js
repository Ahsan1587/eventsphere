const Notification = require("../models/Notification");
const sendResponse = require("../utils/sendResponse");
const mongoose = require("mongoose");
const getMyNotifications = async (req, res) => {
  try {
    const notifs = await Notification.find({ user: req.user._id }).populate("expo", "title").sort({ createdAt: -1 }).limit(100);
    const unread = await Notification.countDocuments({ user: req.user._id, isRead: false });
    return sendResponse(res, 200, "Notifications fetched", { total: notifs.length, unread, notifications: notifs });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch notifications"); }
};
const markAsRead = async (req, res) => {
  try {
    const { notificationId } = req.params;
    if (!mongoose.isValidObjectId(notificationId)) return sendResponse(res, 400, "Invalid notification ID");
    const n = await Notification.findOne({ _id: notificationId, user: req.user._id });
    if (!n) return sendResponse(res, 404, "Notification not found");
    n.isRead = true; await n.save();
    return sendResponse(res, 200, "Notification marked as read", { notification: n });
  } catch (e) { return sendResponse(res, 500, "Update failed"); }
};
const markAllRead = async (req, res) => {
  try { await Notification.updateMany({ user: req.user._id, isRead: false }, { isRead: true }); return sendResponse(res, 200, "All notifications marked as read"); } catch (e) { return sendResponse(res, 500, "Update failed"); }
};
module.exports = { getMyNotifications, markAsRead, markAllRead };
