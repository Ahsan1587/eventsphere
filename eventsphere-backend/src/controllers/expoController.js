const mongoose = require("mongoose");
const Expo = require("../models/Expo");
const sendResponse = require("../utils/sendResponse");
const { canManageExpo, escapeRegex } = require("../utils/helpers");
const { uploadToCloudinary } = require("../config/cloudinary");
const { emitExpoUpdate } = require("../socket/socket");

const makeSlug = (title) => title.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "expo";

const getAllExpos = async (req, res) => {
  try {
    const { search, category, status } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const filter = {};
    if (search && typeof search === "string" && search.trim()) {
      const safe = escapeRegex(search);
      filter.$or = [{ title: { $regex: safe, $options: "i" } }, { description: { $regex: safe, $options: "i" } }, { location: { $regex: safe, $options: "i" } }];
    }
    if (category) filter.category = category;
    if (status) filter.status = status;
    else filter.status = "published";
    const total = await Expo.countDocuments(filter);
    const expos = await Expo.find(filter).populate("createdBy", "name email").sort({ startDate: 1 }).skip((page - 1) * limit).limit(limit);
    return sendResponse(res, 200, "Expos fetched successfully", { expos, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch expos"); }
};
const getExpoById = async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    const expo = await Expo.findById(expoId).populate("createdBy", "name email");
    if (!expo) return sendResponse(res, 404, "Expo not found");
    return sendResponse(res, 200, "Expo fetched successfully", { expo });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch expo"); }
};
const getMyExpos = async (req, res) => {
  try {
    const expos = await Expo.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    return sendResponse(res, 200, "Your expos fetched", { total: expos.length, expos });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch expos"); }
};
const createExpo = async (req, res) => {
  try {
    const { title, description, location, startDate, endDate, category, bannerImage } = req.body || {};
    if (typeof title !== "string" || !title.trim()) return sendResponse(res, 400, "Title is required");
    if (typeof description !== "string" || !description.trim()) return sendResponse(res, 400, "Description is required");
    if (typeof location !== "string" || !location.trim()) return sendResponse(res, 400, "Location is required");
    if (typeof category !== "string" || !category.trim()) return sendResponse(res, 400, "Category is required");
    const start = new Date(startDate), end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) return sendResponse(res, 400, "Valid start and end dates are required");
    let slug = makeSlug(title), n = 1;
    while (await Expo.findOne({ slug })) slug = `${makeSlug(title)}-${n++}`;
    const expo = await Expo.create({ title: title.trim(), slug, description: description.trim(), location: location.trim(), startDate: start, endDate: end, category: category.trim(), bannerImage: typeof bannerImage === "string" ? bannerImage.trim() : "", createdBy: req.user._id });
    emitExpoUpdate(expo._id, "expo_updated", { action: "created", expo });
    return sendResponse(res, 201, "Expo created successfully", { expo });
  } catch (e) { if (e.code === 11000) return sendResponse(res, 409, "Expo slug already exists"); return sendResponse(res, 500, "Unable to create expo"); }
};
const updateExpo = async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    const expo = await Expo.findById(expoId);
    if (!expo) return sendResponse(res, 404, "Expo not found");
    if (!canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
    const { title, description, location, startDate, endDate, category, status, bannerImage } = req.body || {};
    if (title !== undefined) { if (typeof title !== "string" || !title.trim()) return sendResponse(res, 400, "Invalid title"); expo.title = title.trim(); }
    if (description !== undefined) expo.description = String(description).trim();
    if (location !== undefined) expo.location = String(location).trim();
    if (category !== undefined) expo.category = String(category).trim();
    if (startDate !== undefined) expo.startDate = new Date(startDate);
    if (endDate !== undefined) expo.endDate = new Date(endDate);
    if (bannerImage !== undefined) expo.bannerImage = String(bannerImage).trim();
    if (status !== undefined) { if (!["draft", "published", "cancelled", "completed"].includes(status)) return sendResponse(res, 400, "Invalid status"); expo.status = status; }
    await expo.save();
    emitExpoUpdate(expo._id, "expo_updated", { action: "updated", expo });
    return sendResponse(res, 200, "Expo updated successfully", { expo });
  } catch (e) { return sendResponse(res, 500, "Expo update failed"); }
};
const deleteExpo = async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    const expo = await Expo.findById(expoId);
    if (!expo) return sendResponse(res, 404, "Expo not found");
    if (!canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
    await Expo.findByIdAndDelete(expoId);
    return sendResponse(res, 200, "Expo deleted successfully");
  } catch (e) { return sendResponse(res, 500, "Expo delete failed"); }
};
const uploadBanner = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.expoId)) return sendResponse(res, 400, "Invalid expo ID");
    if (!req.file) return sendResponse(res, 400, "Banner image is required");
    const expo = await Expo.findById(req.params.expoId);
    if (!expo) return sendResponse(res, 404, "Expo not found");
    if (!canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
    if (!process.env.CLOUDINARY_CLOUD_NAME) return sendResponse(res, 503, "Cloudinary is not configured");
    const result = await uploadToCloudinary(req.file.buffer, { folder: "eventsphere/expo-banners", resource_type: "image" });
    expo.bannerImage = result.secure_url;
    await expo.save();
    return sendResponse(res, 200, "Banner uploaded successfully", { bannerImage: expo.bannerImage, expo });
  } catch (e) { return sendResponse(res, 500, "Banner upload failed"); }
};
module.exports = { getAllExpos, getExpoById, getMyExpos, createExpo, updateExpo, deleteExpo, uploadBanner };
