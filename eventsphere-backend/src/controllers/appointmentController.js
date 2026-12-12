const mongoose = require("mongoose");
const Appointment = require("../models/Appointment");
const Expo = require("../models/Expo");
const Registration = require("../models/Registration");
const Application = require("../models/Application");
const Booth = require("../models/Booth");
const sendResponse = require("../utils/sendResponse");
const createAppointment = async (req, res) => {
  try {
    const { expoId } = req.params;
    const { exhibitorId, startTime, endTime, message } = req.body || {};
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    if (!mongoose.isValidObjectId(exhibitorId)) return sendResponse(res, 400, "Valid exhibitor ID is required");
    const start = new Date(startTime), end = new Date(endTime);
    if (!startTime || !endTime || isNaN(start.getTime()) || isNaN(end.getTime()) || end <= start) return sendResponse(res, 400, "Valid start and end times are required");
    if (start <= new Date()) return sendResponse(res, 400, "Appointment must be in the future");
    const expo = await Expo.findOne({ _id: expoId, status: "published" });
    if (!expo) return sendResponse(res, 404, "Published expo not found");
    const expoEnd = new Date(expo.endDate); expoEnd.setHours(23, 59, 59, 999);
    if (start < new Date(expo.startDate) || end > expoEnd) return sendResponse(res, 400, "Appointment must be within expo dates");
    const reg = await Registration.findOne({ expo: expo._id, attendee: req.user._id, status: "registered" });
    if (!reg) return sendResponse(res, 403, "You must be registered for this expo");
    const app = await Application.findOne({ expo: expo._id, exhibitor: exhibitorId, status: "approved" });
    if (!app) return sendResponse(res, 404, "Approved exhibitor not found");
    const booth = await Booth.findOne({ expo: expo._id, exhibitor: exhibitorId, status: "reserved" });
    if (!booth) return sendResponse(res, 404, "Exhibitor does not have a reserved booth");
    const attendeeConflict = await Appointment.findOne({ attendee: req.user._id, status: { $in: ["pending", "approved"] }, startTime: { $lt: end }, endTime: { $gt: start } });
    if (attendeeConflict) return sendResponse(res, 409, "You already have an appointment during this time");
    const exhibitorConflict = await Appointment.findOne({ exhibitor: exhibitorId, status: { $in: ["pending", "approved"] }, startTime: { $lt: end }, endTime: { $gt: start } });
    if (exhibitorConflict) return sendResponse(res, 409, "Exhibitor is not available during this time");
    const appointment = await Appointment.create({ expo: expo._id, booth: booth._id, attendee: req.user._id, exhibitor: exhibitorId, startTime: start, endTime: end, message: message ? String(message).trim() : "" });
    return sendResponse(res, 201, "Appointment request sent", { appointment });
  } catch (e) { return sendResponse(res, 500, "Unable to create appointment"); }
};
const getMyAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ attendee: req.user._id }).populate("expo", "title startDate endDate location").populate("exhibitor", "name email").populate("booth", "boothNumber location").sort({ startTime: 1 });
    return sendResponse(res, 200, "Your appointments fetched", { total: appointments.length, appointments });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch appointments"); }
};
const getExhibitorAppointments = async (req, res) => {
  try {
    const { status, expoId } = req.query;
    const filter = { exhibitor: req.user._id };
    if (status) { if (!["pending", "approved", "rejected", "cancelled", "completed"].includes(status)) return sendResponse(res, 400, "Invalid status"); filter.status = status; }
    if (expoId) { if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID"); filter.expo = expoId; }
    const appointments = await Appointment.find(filter).populate("expo", "title startDate endDate").populate("attendee", "name email").populate("booth", "boothNumber location").sort({ startTime: 1 });
    return sendResponse(res, 200, "Appointment requests fetched", { total: appointments.length, appointments });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch appointments"); }
};
const reviewAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { status } = req.body || {};
    if (!mongoose.isValidObjectId(appointmentId)) return sendResponse(res, 400, "Invalid appointment ID");
    if (!["approved", "rejected"].includes(status)) return sendResponse(res, 400, "Status must be approved or rejected");
    const appointment = await Appointment.findOne({ _id: appointmentId, exhibitor: req.user._id });
    if (!appointment) return sendResponse(res, 404, "Appointment not found");
    if (appointment.status !== "pending") return sendResponse(res, 400, "Only pending appointments can be reviewed");
    if (status === "approved") {
      const conflict = await Appointment.findOne({ _id: { $ne: appointment._id }, exhibitor: req.user._id, status: "approved", startTime: { $lt: appointment.endTime }, endTime: { $gt: appointment.startTime } });
      if (conflict) return sendResponse(res, 409, "Another approved appointment overlaps this time");
      const aConflict = await Appointment.findOne({ _id: { $ne: appointment._id }, attendee: appointment.attendee, status: "approved", startTime: { $lt: appointment.endTime }, endTime: { $gt: appointment.startTime } });
      if (aConflict) return sendResponse(res, 409, "Attendee already has another approved appointment");
    }
    appointment.status = status; appointment.reviewedAt = new Date(); await appointment.save();
    return sendResponse(res, 200, `Appointment ${status} successfully`, { appointment });
  } catch (e) { return sendResponse(res, 500, "Unable to review appointment"); }
};
const cancelAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    if (!mongoose.isValidObjectId(appointmentId)) return sendResponse(res, 400, "Invalid appointment ID");
    const appointment = await Appointment.findOne({ _id: appointmentId, attendee: req.user._id });
    if (!appointment) return sendResponse(res, 404, "Appointment not found");
    if (!["pending", "approved"].includes(appointment.status)) return sendResponse(res, 400, "This appointment cannot be cancelled");
    appointment.status = "cancelled"; await appointment.save();
    return sendResponse(res, 200, "Appointment cancelled", { appointment });
  } catch (e) { return sendResponse(res, 500, "Unable to cancel appointment"); }
};
const completeAppointment = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    if (!mongoose.isValidObjectId(appointmentId)) return sendResponse(res, 400, "Invalid appointment ID");
    const appointment = await Appointment.findOne({ _id: appointmentId, exhibitor: req.user._id });
    if (!appointment) return sendResponse(res, 404, "Appointment not found");
    if (appointment.status !== "approved") return sendResponse(res, 400, "Only approved appointments can be completed");
    appointment.status = "completed"; await appointment.save();
    return sendResponse(res, 200, "Appointment completed", { appointment });
  } catch (e) { return sendResponse(res, 500, "Unable to complete appointment"); }
};
module.exports = { createAppointment, getMyAppointments, getExhibitorAppointments, reviewAppointment, cancelAppointment, completeAppointment };
