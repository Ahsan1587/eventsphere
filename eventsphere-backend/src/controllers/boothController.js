const mongoose = require("mongoose");
const Booth = require("../models/Booth");
const Expo = require("../models/Expo");
const Application = require("../models/Application");
const Registration = require("../models/Registration");
const BoothVisit = require("../models/BoothVisit");
const sendResponse = require("../utils/sendResponse");
const { canManageExpo } = require("../utils/helpers");
const { emitExpoUpdate } = require("../socket/socket");

const createBooth = async (req, res) => {
  try {
    const { expoId } = req.params;
    const { boothNumber, size, location, price } = req.body || {};
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    const expo = await Expo.findById(expoId);
    if (!expo) return sendResponse(res, 404, "Expo not found");
    if (!canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
    if (typeof boothNumber !== "string" || !boothNumber.trim()) return sendResponse(res, 400, "Booth number is required");
    if (!["small", "medium", "large"].includes(size)) return sendResponse(res, 400, "Invalid booth size");
    if (typeof location !== "string" || !location.trim()) return sendResponse(res, 400, "Location is required");
    const booth = await Booth.create({ expo: expoId, boothNumber: boothNumber.trim(), size, location: location.trim(), price: price ? Number(price) : 0 });
    emitExpoUpdate(expoId, "booth_updated", { action: "created", booth });
    return sendResponse(res, 201, "Booth created successfully", { booth });
  } catch (e) { if (e.code === 11000) return sendResponse(res, 409, "Booth number already exists"); return sendResponse(res, 500, "Booth create failed"); }
};
const getExpoBooths = async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    const booths = await Booth.find({ expo: expoId }).populate("exhibitor", "name email").sort({ boothNumber: 1 });
    return sendResponse(res, 200, "Booths fetched", { total: booths.length, booths });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch booths"); }
};
const getBoothById = async (req, res) => {
  try {
    const { boothId } = req.params;
    if (!mongoose.isValidObjectId(boothId)) return sendResponse(res, 400, "Invalid booth ID");
    const booth = await Booth.findById(boothId).populate("exhibitor", "name email").populate("expo", "title slug status");
    if (!booth) return sendResponse(res, 404, "Booth not found");
    return sendResponse(res, 200, "Booth fetched", { booth });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch booth"); }
};
const updateBooth = async (req, res) => {
  try {
    const { boothId } = req.params;
    const { boothNumber, size, location } = req.body || {};
    if (!mongoose.isValidObjectId(boothId)) return sendResponse(res, 400, "Invalid booth ID");
    const booth = await Booth.findById(boothId);
    if (!booth) return sendResponse(res, 404, "Booth not found");
    const expo = await Expo.findById(booth.expo);
    if (!expo || !canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
    if (booth.status === "reserved") return sendResponse(res, 400, "Release booth before updating");
    if (boothNumber !== undefined) { if (typeof boothNumber !== "string" || !boothNumber.trim()) return sendResponse(res, 400, "Invalid booth number"); booth.boothNumber = boothNumber.trim(); }
    if (size !== undefined) { if (!["small", "medium", "large"].includes(size)) return sendResponse(res, 400, "Invalid booth size"); booth.size = size; }
    if (location !== undefined) { if (typeof location !== "string" || !location.trim()) return sendResponse(res, 400, "Invalid location"); booth.location = location.trim(); }
    await booth.save();
    emitExpoUpdate(expo._id, "booth_updated", { action: "updated", booth });
    return sendResponse(res, 200, "Booth updated successfully", { booth });
  } catch (e) { if (e.code === 11000) return sendResponse(res, 409, "Booth number already exists"); return sendResponse(res, 500, "Booth update failed"); }
};
const deleteBooth = async (req, res) => {
  try {
    const { boothId } = req.params;
    if (!mongoose.isValidObjectId(boothId)) return sendResponse(res, 400, "Invalid booth ID");
    const booth = await Booth.findById(boothId);
    if (!booth) return sendResponse(res, 404, "Booth not found");
    const expo = await Expo.findById(booth.expo);
    if (!expo || !canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
    if (booth.status === "reserved") return sendResponse(res, 400, "Release booth before deleting");
    await Booth.findByIdAndDelete(boothId);
    emitExpoUpdate(expo._id, "booth_updated", { action: "deleted", boothId });
    return sendResponse(res, 200, "Booth deleted successfully");
  } catch (e) { return sendResponse(res, 500, "Booth delete failed"); }
};
const reserveBooth = async (req, res) => {
  try {
    const { boothId } = req.params;
    if (!mongoose.isValidObjectId(boothId)) return sendResponse(res, 400, "Invalid booth ID");
    const booth = await Booth.findById(boothId);
    if (!booth) return sendResponse(res, 404, "Booth not found");
    if (booth.status === "reserved") return sendResponse(res, 409, "Booth already reserved");
    const app = await Application.findOne({ expo: booth.expo, exhibitor: req.user._id, status: "approved" });
    if (!app) return sendResponse(res, 403, "Approved application required to reserve booth");
    const already = await Booth.findOne({ expo: booth.expo, exhibitor: req.user._id, status: "reserved" });
    if (already) return sendResponse(res, 409, "You already have a reserved booth in this expo");
    booth.status = "reserved"; booth.exhibitor = req.user._id; booth.application = app._id;
    await booth.save();
    emitExpoUpdate(booth.expo, "booth_updated", { action: "reserved", booth });
    return sendResponse(res, 200, "Booth reserved successfully", { booth });
  } catch (e) { return sendResponse(res, 500, "Booth reserve failed"); }
};
const releaseBooth = async (req, res) => {
  try {
    const { boothId } = req.params;
    if (!mongoose.isValidObjectId(boothId)) return sendResponse(res, 400, "Invalid booth ID");
    const booth = await Booth.findById(boothId);
    if (!booth) return sendResponse(res, 404, "Booth not found");
    const expo = await Expo.findById(booth.expo);
    if (!expo || !canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
    if (booth.status !== "reserved") return sendResponse(res, 400, "Booth is not reserved");
    booth.status = "available"; booth.exhibitor = null; booth.application = null;
    await booth.save();
    emitExpoUpdate(expo._id, "booth_updated", { action: "released", booth });
    return sendResponse(res, 200, "Booth released successfully", { booth });
  } catch (e) { return sendResponse(res, 500, "Booth release failed"); }
};
const getMyBooths = async (req, res) => {
  try {
    const booths = await Booth.find({ exhibitor: req.user._id }).populate("expo", "title slug startDate endDate").sort({ createdAt: -1 });
    return sendResponse(res, 200, "Your booths fetched", { total: booths.length, booths });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch booths"); }
};
const visitBooth = async (req, res) => {
  try {
    const { boothId } = req.params;
    if (!mongoose.isValidObjectId(boothId)) return sendResponse(res, 400, "Invalid booth ID");
    const booth = await Booth.findOne({ _id: boothId, status: "reserved" });
    if (!booth) return sendResponse(res, 404, "Reserved booth not found");
    const expo = await Expo.findOne({ _id: booth.expo, status: "published" });
    if (!expo) return sendResponse(res, 404, "Published expo not found");
    const reg = await Registration.findOne({ expo: expo._id, attendee: req.user._id, status: "registered" });
    if (!reg) return sendResponse(res, 403, "Register for this expo before visiting booths");
    const visit = await BoothVisit.create({ expo: expo._id, booth: booth._id, attendee: req.user._id });
    return sendResponse(res, 201, "Booth visit recorded", { visit });
  } catch (e) { return sendResponse(res, 500, "Unable to record booth visit"); }
};
module.exports = { createBooth, getExpoBooths, getBoothById, updateBooth, deleteBooth, reserveBooth, releaseBooth, getMyBooths, visitBooth };
