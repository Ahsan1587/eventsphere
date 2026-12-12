const mongoose = require("mongoose");
const Session = require("../models/Session");
const SessionRegistration = require("../models/SessionRegistration");
const SessionBookmark = require("../models/SessionBookmark");
const Registration = require("../models/Registration");
const Expo = require("../models/Expo");
const Speaker = require("../models/Speaker");
const Notification = require("../models/Notification");
const sendResponse = require("../utils/sendResponse");
const { canManageExpo } = require("../utils/helpers");

const createSession = async (req, res) => {
  try {
    const { expoId } = req.params;
    const {
      title,
      description,
      type,
      speaker,
      startTime,
      endTime,
      capacity,
      location,
    } = req.body || {};
    if (!mongoose.isValidObjectId(expoId))
      return sendResponse(res, 400, "Invalid expo ID");
    const expo = await Expo.findById(expoId);
    if (!expo) return sendResponse(res, 404, "Expo not found");
    if (!canManageExpo(req.user, expo))
      return sendResponse(res, 403, "You cannot manage this expo");
    if (typeof title !== "string" || !title.trim())
      return sendResponse(res, 400, "Title is required");
    if (!["session", "workshop"].includes(type))
      return sendResponse(res, 400, "Invalid session type");
    const start = new Date(startTime),
      end = new Date(endTime);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start)
      return sendResponse(res, 400, "Valid start and end time required");
    if (!capacity || Number(capacity) < 1)
      return sendResponse(res, 400, "Valid capacity required");
    if (speaker) {
      if (!mongoose.isValidObjectId(speaker))
        return sendResponse(res, 400, "Invalid speaker ID");
      const sp = await Speaker.findOne({ _id: speaker, expo: expoId });
      if (!sp) return sendResponse(res, 404, "Speaker not found");
    }
    const sess = await Session.create({
      expo: expoId,
      title: title.trim(),
      description: description || "",
      type,
      speaker: speaker || null,
      startTime: start,
      endTime: end,
      capacity: Number(capacity),
      location: location || "",
    });
    try {
      const regs = await Registration.find({
        expo: expoId,
        status: "registered",
      }).select("attendee");
      if (regs.length > 0) {
        const notifs = regs.map((r) => ({
          user: r.attendee,
          expo: expoId,
          title: `New Session in ${expo.title}`,
          message: `New session "${title.trim()}" added in ${expo.title}. Book your seat now.`,
          type: "session",
          isRead: false,
        }));
        await Notification.insertMany(notifs);
      }
    } catch {}
    return sendResponse(res, 201, "Session created", { session: sess });
  } catch (e) {
    return sendResponse(res, 500, "Session create failed");
  }
};
const getExpoSessions = async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.isValidObjectId(expoId))
      return sendResponse(res, 400, "Invalid expo ID");
    const sessions = await Session.find({ expo: expoId })
      .populate("speaker", "name expertise photo")
      .sort({ startTime: 1 });
    return sendResponse(res, 200, "Sessions fetched", {
      total: sessions.length,
      sessions,
    });
  } catch (e) {
    return sendResponse(res, 500, "Unable to fetch sessions");
  }
};
const updateSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!mongoose.isValidObjectId(sessionId))
      return sendResponse(res, 400, "Invalid session ID");
    const sess = await Session.findById(sessionId);
    if (!sess) return sendResponse(res, 404, "Session not found");
    const expo = await Expo.findById(sess.expo);
    if (!expo || !canManageExpo(req.user, expo))
      return sendResponse(res, 403, "You cannot manage this expo");
    const {
      title,
      description,
      type,
      speaker,
      startTime,
      endTime,
      capacity,
      location,
      status,
    } = req.body || {};
    if (title !== undefined) sess.title = String(title).trim();
    if (description !== undefined)
      sess.description = String(description).trim();
    if (type !== undefined) {
      if (!["session", "workshop"].includes(type))
        return sendResponse(res, 400, "Invalid type");
      sess.type = type;
    }
    if (speaker !== undefined) sess.speaker = speaker || null;
    if (startTime !== undefined) sess.startTime = new Date(startTime);
    if (endTime !== undefined) sess.endTime = new Date(endTime);
    if (capacity !== undefined) sess.capacity = Number(capacity);
    if (location !== undefined) sess.location = String(location);
    if (status !== undefined) {
      if (!["scheduled", "cancelled", "completed"].includes(status))
        return sendResponse(res, 400, "Invalid status");
      sess.status = status;
    }
    await sess.save();
    return sendResponse(res, 200, "Session updated", { session: sess });
  } catch (e) {
    return sendResponse(res, 500, "Session update failed");
  }
};
const deleteSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!mongoose.isValidObjectId(sessionId))
      return sendResponse(res, 400, "Invalid session ID");
    const sess = await Session.findById(sessionId);
    if (!sess) return sendResponse(res, 404, "Session not found");
    const expo = await Expo.findById(sess.expo);
    if (!expo || !canManageExpo(req.user, expo))
      return sendResponse(res, 403, "You cannot manage this expo");
    await Session.findByIdAndDelete(sessionId);
    return sendResponse(res, 200, "Session deleted");
  } catch (e) {
    return sendResponse(res, 500, "Session delete failed");
  }
};
const registerSession = async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!mongoose.isValidObjectId(sessionId))
      return sendResponse(res, 400, "Invalid session ID");
    const sess = await Session.findById(sessionId);
    if (!sess) return sendResponse(res, 404, "Session not found");
    if (sess.status !== "scheduled")
      return sendResponse(res, 400, "Session is not open for registration");
    let isParticipant = false;
    if (req.user.role === "exhibitor") {
      const Application = require("../models/Application");
      const a = await Application.findOne({
        expo: sess.expo,
        exhibitor: req.user._id,
        status: "approved",
      });
      isParticipant = Boolean(a);
    } else {
      const reg = await Registration.findOne({
        expo: sess.expo,
        attendee: req.user._id,
        status: "registered",
      });
      isParticipant = Boolean(reg);
    }
    if (!isParticipant)
      return sendResponse(res, 403, "Register for expo first");
    const count = await SessionRegistration.countDocuments({
      session: sessionId,
      status: "registered",
    });
    if (count >= sess.capacity)
      return sendResponse(res, 409, "Session is full");
    const exists = await SessionRegistration.findOne({
      session: sessionId,
      attendee: req.user._id,
    });
    if (exists && exists.status === "registered")
      return sendResponse(res, 409, "Already registered for this session");
    if (exists) {
      exists.status = "registered";
      await exists.save();
      return sendResponse(res, 200, "Session registered", {
        registration: exists,
      });
    }
    const sr = await SessionRegistration.create({
      session: sessionId,
      expo: sess.expo,
      attendee: req.user._id,
    });
    return sendResponse(res, 201, "Session registered", { registration: sr });
  } catch (e) {
    if (e.code === 11000) return sendResponse(res, 409, "Already registered");
    return sendResponse(res, 500, "Session registration failed");
  }
};
const cancelSessionRegistration = async (req, res) => {
  try {
    const { sessionId } = req.params;
    const sr = await SessionRegistration.findOne({
      session: sessionId,
      attendee: req.user._id,
    });
    if (!sr) return sendResponse(res, 404, "Session registration not found");
    sr.status = "cancelled";
    await sr.save();
    return sendResponse(res, 200, "Session registration cancelled");
  } catch (e) {
    return sendResponse(res, 500, "Cancel failed");
  }
};
const getMySessionRegistrations = async (req, res) => {
  try {
    const regs = await SessionRegistration.find({
      attendee: req.user._id,
      status: "registered",
    })
      .populate({
        path: "session",
        populate: { path: "speaker", select: "name" },
      })
      .populate("expo", "title")
      .sort({ createdAt: -1 });
    return sendResponse(res, 200, "Your session registrations fetched", {
      total: regs.length,
      registrations: regs,
    });
  } catch (e) {
    return sendResponse(res, 500, "Unable to fetch");
  }
};
const toggleBookmark = async (req, res) => {
  try {
    const { sessionId } = req.params;
    if (!mongoose.isValidObjectId(sessionId))
      return sendResponse(res, 400, "Invalid session ID");
    const sess = await Session.findById(sessionId);
    if (!sess) return sendResponse(res, 404, "Session not found");
    const exists = await SessionBookmark.findOne({
      session: sessionId,
      attendee: req.user._id,
    });
    if (exists) {
      await SessionBookmark.findByIdAndDelete(exists._id);
      return sendResponse(res, 200, "Bookmark removed", { bookmarked: false });
    }
    const bm = await SessionBookmark.create({
      session: sessionId,
      expo: sess.expo,
      attendee: req.user._id,
    });
    return sendResponse(res, 201, "Session bookmarked", {
      bookmarked: true,
      bookmark: bm,
    });
  } catch (e) {
    if (e.code === 11000) return sendResponse(res, 409, "Already bookmarked");
    return sendResponse(res, 500, "Bookmark failed");
  }
};
const getMyBookmarks = async (req, res) => {
  try {
    const bms = await SessionBookmark.find({ attendee: req.user._id })
      .populate("session")
      .populate("expo", "title")
      .sort({ createdAt: -1 });
    return sendResponse(res, 200, "Bookmarks fetched", {
      total: bms.length,
      bookmarks: bms,
    });
  } catch (e) {
    return sendResponse(res, 500, "Unable to fetch bookmarks");
  }
};
module.exports = {
  createSession,
  getExpoSessions,
  updateSession,
  deleteSession,
  registerSession,
  cancelSessionRegistration,
  getMySessionRegistrations,
  toggleBookmark,
  getMyBookmarks,
};
