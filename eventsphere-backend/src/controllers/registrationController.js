const mongoose = require("mongoose");
const Registration = require("../models/Registration");
const Expo = require("../models/Expo");
const sendResponse = require("../utils/sendResponse");
const registerForExpo = async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    const expo = await Expo.findOne({ _id: expoId, status: "published" });
    if (!expo) return sendResponse(res, 404, "Published expo not found");
    const exists = await Registration.findOne({ expo: expoId, attendee: req.user._id });
    if (exists && exists.status === "registered") return sendResponse(res, 409, "Already registered for this expo");
    if (exists) { exists.status = "registered"; await exists.save(); return sendResponse(res, 200, "Registered successfully", { registration: exists }); }
    const reg = await Registration.create({ expo: expoId, attendee: req.user._id });
    return sendResponse(res, 201, "Registered successfully", { registration: reg });
  } catch (e) { if (e.code === 11000) return sendResponse(res, 409, "Already registered"); return sendResponse(res, 500, "Registration failed"); }
};
const cancelRegistration = async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    const reg = await Registration.findOne({ expo: expoId, attendee: req.user._id });
    if (!reg) return sendResponse(res, 404, "Registration not found");
    reg.status = "cancelled"; await reg.save();
    return sendResponse(res, 200, "Registration cancelled", { registration: reg });
  } catch (e) { return sendResponse(res, 500, "Cancel failed"); }
};
const getMyRegistrations = async (req, res) => {
  try {
    const regs = await Registration.find({ attendee: req.user._id, status: "registered" }).populate("expo", "title startDate endDate location status bannerImage").sort({ createdAt: -1 });
    return sendResponse(res, 200, "Your registrations fetched", { total: regs.length, registrations: regs });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch registrations"); }
};
const getExpoAttendees = async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    const ExpoModel = require("../models/Expo");
    const expo = await ExpoModel.findById(expoId);
    if (!expo) return sendResponse(res, 404, "Expo not found");
    const { canManageExpo } = require("../utils/helpers");
    if (!canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
    const regs = await Registration.find({ expo: expoId, status: "registered" }).populate("attendee", "name email phone").sort({ createdAt: -1 });
    return sendResponse(res, 200, "Attendees fetched", { total: regs.length, attendees: regs });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch attendees"); }
};
module.exports = { registerForExpo, cancelRegistration, getMyRegistrations, getExpoAttendees };
