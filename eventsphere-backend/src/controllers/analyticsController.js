const mongoose = require("mongoose");
const Expo = require("../models/Expo");
const Registration = require("../models/Registration");
const Application = require("../models/Application");
const Booth = require("../models/Booth");
const BoothVisit = require("../models/BoothVisit");
const Session = require("../models/Session");
const SessionRegistration = require("../models/SessionRegistration");
const SessionBookmark = require("../models/SessionBookmark");
const sendResponse = require("../utils/sendResponse");
const { canManageExpo } = require("../utils/helpers");
const getExpoAnalytics = async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    const expo = await Expo.findById(expoId);
    if (!expo) return sendResponse(res, 404, "Expo not found");
    if (!canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot view this analytics");
    const totalRegistrations = await Registration.countDocuments({ expo: expo._id, status: "registered" });
    const cancelledRegistrations = await Registration.countDocuments({ expo: expo._id, status: "cancelled" });
    const totalApplications = await Application.countDocuments({ expo: expo._id });
    const approvedApplications = await Application.countDocuments({ expo: expo._id, status: "approved" });
    const pendingApplications = await Application.countDocuments({ expo: expo._id, status: "pending" });
    const rejectedApplications = await Application.countDocuments({ expo: expo._id, status: "rejected" });
    const totalBooths = await Booth.countDocuments({ expo: expo._id });
    const reservedBooths = await Booth.countDocuments({ expo: expo._id, status: "reserved" });
    const availableBooths = await Booth.countDocuments({ expo: expo._id, status: "available" });
    const totalBoothVisits = await BoothVisit.countDocuments({ expo: expo._id });
    const boothTraffic = await BoothVisit.aggregate([{ $match: { expo: expo._id } }, { $group: { _id: "$booth", totalVisits: { $sum: 1 }, uniqueVisitors: { $addToSet: "$attendee" } } }, { $project: { _id: 1, totalVisits: 1, uniqueVisitors: { $size: "$uniqueVisitors" } } }, { $sort: { totalVisits: -1 } }, { $limit: 10 }]);
    const populatedBoothTraffic = await BoothVisit.populate(boothTraffic, { path: "_id", select: "boothNumber size location exhibitor", populate: { path: "exhibitor", select: "name" } });
    const sessions = await Session.find({ expo: expo._id }).select("title type startTime endTime status capacity").lean();
    const sessionPopularity = await Promise.all(sessions.map(async (s) => {
      const registrations = await SessionRegistration.countDocuments({ session: s._id, status: "registered" });
      const bookmarks = await SessionBookmark.countDocuments({ session: s._id });
      return { sessionId: s._id, title: s.title, type: s.type, status: s.status, capacity: s.capacity, totalRegistrations: registrations, totalBookmarks: bookmarks };
    }));
    sessionPopularity.sort((a, b) => b.totalRegistrations - a.totalRegistrations);
    const totalSessions = await Session.countDocuments({ expo: expo._id, type: "session" });
    const totalWorkshops = await Session.countDocuments({ expo: expo._id, type: "workshop" });
    const totalSessionRegistrations = await SessionRegistration.countDocuments({ session: { $in: sessions.map((s) => s._id) }, status: "registered" });
    const totalBookmarks = await SessionBookmark.countDocuments({ session: { $in: sessions.map((s) => s._id) } });
    return sendResponse(res, 200, "Analytics fetched", { expo: { id: expo._id, title: expo.title, status: expo.status, startDate: expo.startDate, endDate: expo.endDate }, attendeeEngagement: { totalRegistrations, cancelledRegistrations }, exhibitorPerformance: { totalApplications, approvedApplications, pendingApplications, rejectedApplications }, boothPerformance: { totalBooths, reservedBooths, availableBooths, totalVisits: totalBoothVisits, mostVisitedBooths: populatedBoothTraffic }, sessionPerformance: { totalSessions, totalWorkshops, totalSessionRegistrations, totalBookmarks, popularSessions: sessionPopularity } });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch analytics"); }
};
module.exports = { getExpoAnalytics };
