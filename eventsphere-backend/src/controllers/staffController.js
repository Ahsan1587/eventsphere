const mongoose = require("mongoose");
const BoothStaff = require("../models/BoothStaff");
const Booth = require("../models/Booth");
const Application = require("../models/Application");
const sendResponse = require("../utils/sendResponse");
const { isValidEmail } = require("../utils/helpers");
const addStaff = async (req, res) => {
  try {
    const { boothId } = req.params;
    const { name, email, phone, designation } = req.body || {};
    if (!mongoose.isValidObjectId(boothId)) return sendResponse(res, 400, "Invalid booth ID");
    if (typeof name !== "string" || name.trim().length < 2) return sendResponse(res, 400, "Invalid staff name");
    if (!isValidEmail(email)) return sendResponse(res, 400, "Valid staff email is required");
    if (typeof phone !== "string" || !phone.trim()) return sendResponse(res, 400, "Valid staff phone is required");
    const booth = await Booth.findOne({ _id: boothId, exhibitor: req.user._id, status: "reserved" });
    if (!booth) return sendResponse(res, 404, "Your reserved booth was not found");
    const app = await Application.findOne({ _id: booth.application, expo: booth.expo, exhibitor: req.user._id, status: "approved" });
    if (!app) return sendResponse(res, 403, "Approved application required");
    const staff = await BoothStaff.create({ expo: booth.expo, booth: booth._id, exhibitor: req.user._id, name: name.trim(), email: email.trim().toLowerCase(), phone: phone.trim(), designation: designation ? String(designation).trim() : "" });
    return sendResponse(res, 201, "Booth staff added", { staff });
  } catch (e) { return sendResponse(res, 500, "Unable to add staff"); }
};
const getStaff = async (req, res) => {
  try {
    const { boothId } = req.params;
    if (!mongoose.isValidObjectId(boothId)) return sendResponse(res, 400, "Invalid booth ID");
    const booth = await Booth.findOne({ _id: boothId, exhibitor: req.user._id, status: "reserved" });
    if (!booth) return sendResponse(res, 404, "Your reserved booth was not found");
    const staff = await BoothStaff.find({ booth: booth._id, exhibitor: req.user._id, isActive: true }).sort({ createdAt: -1 });
    return sendResponse(res, 200, "Booth staff fetched", { total: staff.length, staff });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch staff"); }
};
const updateStaff = async (req, res) => {
  try {
    const { staffId } = req.params;
    if (!mongoose.isValidObjectId(staffId)) return sendResponse(res, 400, "Invalid staff ID");
    const { name, email, phone, designation } = req.body || {};
    const updateData = {};
    if (name !== undefined) { if (typeof name !== "string" || name.trim().length < 2) return sendResponse(res, 400, "Invalid name"); updateData.name = name.trim(); }
    if (email !== undefined) { if (!isValidEmail(email)) return sendResponse(res, 400, "Invalid email"); updateData.email = email.trim().toLowerCase(); }
    if (phone !== undefined) { if (typeof phone !== "string" || !phone.trim()) return sendResponse(res, 400, "Invalid phone"); updateData.phone = phone.trim(); }
    if (designation !== undefined) updateData.designation = String(designation).trim();
    if (Object.keys(updateData).length === 0) return sendResponse(res, 400, "No valid fields provided");
    const staff = await BoothStaff.findOneAndUpdate({ _id: staffId, exhibitor: req.user._id, isActive: true }, { $set: updateData }, { new: true, runValidators: true });
    if (!staff) return sendResponse(res, 404, "Staff not found");
    return sendResponse(res, 200, "Staff updated", { staff });
  } catch (e) { return sendResponse(res, 500, "Unable to update staff"); }
};
const removeStaff = async (req, res) => {
  try {
    const { staffId } = req.params;
    if (!mongoose.isValidObjectId(staffId)) return sendResponse(res, 400, "Invalid staff ID");
    const staff = await BoothStaff.findOneAndUpdate({ _id: staffId, exhibitor: req.user._id, isActive: true }, { $set: { isActive: false } }, { new: true });
    if (!staff) return sendResponse(res, 404, "Staff not found or already removed");
    return sendResponse(res, 200, "Staff removed");
  } catch (e) { return sendResponse(res, 500, "Unable to remove staff"); }
};
module.exports = { addStaff, getStaff, updateStaff, removeStaff };
