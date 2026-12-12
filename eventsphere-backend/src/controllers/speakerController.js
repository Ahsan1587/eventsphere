const mongoose = require("mongoose");
const Speaker = require("../models/Speaker");
const Expo = require("../models/Expo");
const sendResponse = require("../utils/sendResponse");
const { canManageExpo } = require("../utils/helpers");
const createSpeaker = async (req, res) => {
  try {
    const { expoId } = req.params;
    const { name, bio, expertise, email } = req.body || {};
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    const expo = await Expo.findById(expoId);
    if (!expo) return sendResponse(res, 404, "Expo not found");
    if (!canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
    if (typeof name !== "string" || !name.trim()) return sendResponse(res, 400, "Speaker name is required");
    if (typeof bio !== "string" || !bio.trim()) return sendResponse(res, 400, "Speaker bio is required");
    const sp = await Speaker.create({ expo: expoId, name: name.trim(), bio: bio.trim(), expertise: expertise || "", email: email || "" });
    return sendResponse(res, 201, "Speaker added", { speaker: sp });
  } catch (e) { return sendResponse(res, 500, "Unable to add speaker"); }
};
const getExpoSpeakers = async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    const speakers = await Speaker.find({ expo: expoId, isActive: true }).sort({ name: 1 });
    return sendResponse(res, 200, "Speakers fetched", { total: speakers.length, speakers });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch speakers"); }
};
const updateSpeaker = async (req, res) => {
  try {
    const { speakerId } = req.params;
    if (!mongoose.isValidObjectId(speakerId)) return sendResponse(res, 400, "Invalid speaker ID");
    const sp = await Speaker.findById(speakerId);
    if (!sp) return sendResponse(res, 404, "Speaker not found");
    const expo = await Expo.findById(sp.expo);
    if (!expo || !canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
    const { name, bio, expertise, email, isActive } = req.body || {};
    if (name !== undefined) sp.name = String(name).trim();
    if (bio !== undefined) sp.bio = String(bio).trim();
    if (expertise !== undefined) sp.expertise = String(expertise).trim();
    if (email !== undefined) sp.email = String(email).trim();
    if (isActive !== undefined) sp.isActive = Boolean(isActive);
    await sp.save();
    return sendResponse(res, 200, "Speaker updated", { speaker: sp });
  } catch (e) { return sendResponse(res, 500, "Speaker update failed"); }
};
const deleteSpeaker = async (req, res) => {
  try {
    const { speakerId } = req.params;
    if (!mongoose.isValidObjectId(speakerId)) return sendResponse(res, 400, "Invalid speaker ID");
    const sp = await Speaker.findById(speakerId);
    if (!sp) return sendResponse(res, 404, "Speaker not found");
    const expo = await Expo.findById(sp.expo);
    if (!expo || !canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
    sp.isActive = false; await sp.save();
    return sendResponse(res, 200, "Speaker removed");
  } catch (e) { return sendResponse(res, 500, "Speaker delete failed"); }
};
module.exports = { createSpeaker, getExpoSpeakers, updateSpeaker, deleteSpeaker };
