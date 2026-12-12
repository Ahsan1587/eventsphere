const mongoose = require("mongoose");
const ExhibitorProfile = require("../models/ExhibitorProfile");
const ExhibitorProduct = require("../models/ExhibitorProduct");
const Booth = require("../models/Booth");
const BoothVisit = require("../models/BoothVisit");
const BoothStaff = require("../models/BoothStaff");
const Appointment = require("../models/Appointment");
const User = require("../models/User");
const Expo = require("../models/Expo");
const Application = require("../models/Application");
const sendResponse = require("../utils/sendResponse");
const { isValidEmail, escapeRegex } = require("../utils/helpers");
const { uploadToCloudinary } = require("../config/cloudinary");

const saveProfile = async (req, res) => {
  try {
    const { companyName, industry, description, logo, contactName, contactEmail, contactPhone, website, productsServices } = req.body || {};
    if (typeof companyName !== "string" || companyName.trim().length < 2) return sendResponse(res, 400, "Invalid company name");
    if (typeof description !== "string" || !description.trim()) return sendResponse(res, 400, "Invalid description");
    if (typeof contactName !== "string" || !contactName.trim()) return sendResponse(res, 400, "Invalid contact name");
    if (!isValidEmail(contactEmail)) return sendResponse(res, 400, "Invalid contact email");
    if (typeof contactPhone !== "string" || !contactPhone.trim()) return sendResponse(res, 400, "Invalid contact phone");
    const profile = await ExhibitorProfile.findOneAndUpdate({ exhibitor: req.user._id }, { $set: { companyName: companyName.trim(), industry: industry ? String(industry).trim() : "", description: description.trim(), logo: logo || "", contactName: contactName.trim(), contactEmail: contactEmail.trim().toLowerCase(), contactPhone: contactPhone.trim(), website: website || "", productsServices: Array.isArray(productsServices) ? productsServices.map((x) => String(x).trim()) : [] }, $setOnInsert: { exhibitor: req.user._id } }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
    return sendResponse(res, 200, "Company profile saved", { profile });
  } catch (e) { return sendResponse(res, 500, "Unable to save profile"); }
};
const getMyProfile = async (req, res) => {
  try {
    const profile = await ExhibitorProfile.findOne({ exhibitor: req.user._id }).populate("exhibitor", "name email phone");
    if (!profile) return sendResponse(res, 404, "Company profile not found");
    return sendResponse(res, 200, "Company profile fetched", { profile });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch profile"); }
};
const getPublicProfile = async (req, res) => {
  try {
    const { exhibitorId } = req.params;
    const { expoId } = req.query;
    if (!mongoose.isValidObjectId(exhibitorId)) return sendResponse(res, 400, "Invalid exhibitor ID");
    const exhibitor = await User.findOne({ _id: exhibitorId, role: "exhibitor", isActive: true }).select("name");
    if (!exhibitor) return sendResponse(res, 404, "Exhibitor not found");
    const profile = await ExhibitorProfile.findOne({ exhibitor: exhibitor._id }).select("-exhibitor");
    if (!profile) return sendResponse(res, 404, "Company profile not found");
    let booth = null;
    if (expoId) {
      if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
      const expo = await Expo.findOne({ _id: expoId, status: "published" }).select("_id");
      if (!expo) return sendResponse(res, 404, "Published expo not found");
      const app = await Application.findOne({ expo: expoId, exhibitor: exhibitorId, status: "approved" }).select("_id");
      if (!app) return sendResponse(res, 404, "Exhibitor is not approved for this expo");
      booth = await Booth.findOne({ expo: expoId, exhibitor: exhibitorId, status: "reserved" }).select("boothNumber size location");
    }
    return sendResponse(res, 200, "Exhibitor profile fetched", { exhibitor: { id: exhibitor._id, name: exhibitor.name }, profile, booth });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch profile"); }
};
const uploadLogo = async (req, res) => {
  try {
    if (!req.file) return sendResponse(res, 400, "Company logo is required");
    if (!process.env.CLOUDINARY_CLOUD_NAME) return sendResponse(res, 503, "Cloudinary is not configured");
    const profile = await ExhibitorProfile.findOne({ exhibitor: req.user._id });
    if (!profile) return sendResponse(res, 404, "Create your company profile before uploading a logo");
    const result = await uploadToCloudinary(req.file.buffer, { folder: "eventsphere/company-logos", resource_type: "image" });
    profile.logo = result.secure_url; await profile.save();
    return sendResponse(res, 200, "Company logo uploaded", { logo: profile.logo, profile });
  } catch (e) { return sendResponse(res, 500, "Unable to upload logo"); }
};
const uploadDocument = async (req, res) => {
  try {
    const { documentName } = req.body || {};
    if (typeof documentName !== "string" || !documentName.trim()) return sendResponse(res, 400, "Valid document name is required");
    if (!req.file) return sendResponse(res, 400, "Document file is required");
    if (!process.env.CLOUDINARY_CLOUD_NAME) return sendResponse(res, 503, "Cloudinary is not configured");
    const result = await uploadToCloudinary(req.file.buffer, { folder: "eventsphere/exhibitor-documents", resource_type: "raw" });
    return sendResponse(res, 201, "Document uploaded", { document: { documentName: documentName.trim(), documentUrl: result.secure_url, fileName: req.file.originalname } });
  } catch (e) { return sendResponse(res, 500, "Unable to upload document"); }
};
const getDirectory = async (req, res) => {
  try {
    const { search, industry, expoId } = req.query;
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 10));
    const profileQuery = {};
    if (search && typeof search === "string" && search.trim()) { const s = escapeRegex(search); const r = new RegExp(s, "i"); profileQuery.$or = [{ companyName: r }, { description: r }, { productsServices: r }]; }
    if (industry && typeof industry === "string" && industry.trim()) profileQuery.industry = { $regex: escapeRegex(industry), $options: "i" };
    let selectedExpo = null;
    if (expoId) {
      if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
      selectedExpo = await Expo.findOne({ _id: expoId, status: "published" }).select("_id");
      if (!selectedExpo) return sendResponse(res, 404, "Published expo not found");
      const apps = await Application.find({ expo: expoId, status: "approved" }).select("exhibitor");
      const ids = apps.map((a) => a.exhibitor);
      if (ids.length === 0) return sendResponse(res, 200, "No exhibitors found", { exhibitors: [], pagination: { page, limit, total: 0, totalPages: 0 } });
      profileQuery.exhibitor = { $in: ids };
    }
    const total = await ExhibitorProfile.countDocuments(profileQuery);
    const profiles = await ExhibitorProfile.find(profileQuery).populate("exhibitor", "name").sort({ companyName: 1 }).skip((page - 1) * limit).limit(limit).lean();
    let boothMap = new Map();
    if (selectedExpo && profiles.length > 0) {
      const ids = profiles.filter((p) => p.exhibitor).map((p) => p.exhibitor._id);
      const booths = await Booth.find({ expo: selectedExpo._id, exhibitor: { $in: ids }, status: "reserved" }).select("exhibitor boothNumber size location");
      boothMap = new Map(booths.map((b) => [b.exhibitor.toString(), { boothNumber: b.boothNumber, size: b.size, location: b.location }]));
    }
    const exhibitors = profiles.map((p) => ({ ...p, booth: selectedExpo && p.exhibitor ? boothMap.get(p.exhibitor._id.toString()) || null : null }));
    return sendResponse(res, 200, "Exhibitors fetched", { exhibitors, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch exhibitors"); }
};
const getIndustries = async (req, res) => {
  try {
    const industries = await ExhibitorProfile.distinct("industry", { industry: { $exists: true, $ne: "" } });
    return sendResponse(res, 200, "Industries fetched", { industries: industries.sort((a, b) => a.localeCompare(b)) });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch industries"); }
};
const getDashboard = async (req, res) => {
  try {
    const myBooths = await Booth.find({ exhibitor: req.user._id, status: "reserved" }).select("_id expo");
    const boothIds = myBooths.map((b) => b._id);
    const [totalBooths, totalVisits, totalProducts, totalAppointments, pendingAppointments, totalStaff] = await Promise.all([
      Booth.countDocuments({ exhibitor: req.user._id, status: "reserved" }),
      BoothVisit.countDocuments({ booth: { $in: boothIds } }),
      ExhibitorProduct.countDocuments({ exhibitor: req.user._id, isActive: true }),
      Appointment.countDocuments({ exhibitor: req.user._id }),
      Appointment.countDocuments({ exhibitor: req.user._id, status: "pending" }),
      BoothStaff.countDocuments({ exhibitor: req.user._id, isActive: true }),
    ]);
    return sendResponse(res, 200, "Exhibitor dashboard fetched", { totalBooths, totalVisits, totalProducts, totalAppointments, pendingAppointments, totalStaff });
  } catch (e) { return sendResponse(res, 500, "Dashboard failed"); }
};
module.exports = { saveProfile, getMyProfile, getPublicProfile, uploadLogo, uploadDocument, getDirectory, getIndustries, getDashboard };
