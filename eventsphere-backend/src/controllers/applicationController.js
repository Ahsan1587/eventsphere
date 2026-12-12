const mongoose = require("mongoose");
const Application = require("../models/Application");
const Expo = require("../models/Expo");
const Notification = require("../models/Notification");
const sendResponse = require("../utils/sendResponse");
const { canManageExpo, isValidEmail } = require("../utils/helpers");

const apply = async (req, res) => {
  try {
    const { expoId } = req.params;
    const { companyName, contactName, contactEmail, contactPhone, description, documentName, documentUrl } = req.body || {};
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    const expo = await Expo.findOne({ _id: expoId, status: "published" });
    if (!expo) return sendResponse(res, 404, "Published expo not found");
    if (!companyName || !contactName || !description) return sendResponse(res, 400, "Company, contact and description are required");
    if (!isValidEmail(contactEmail)) return sendResponse(res, 400, "Valid contact email is required");
    const exists = await Application.findOne({ expo: expoId, exhibitor: req.user._id });
    if (exists) return sendResponse(res, 409, "You have already applied for this expo");
    const app = await Application.create({ expo: expoId, exhibitor: req.user._id, companyName: companyName.trim(), contactName: contactName.trim(), contactEmail: contactEmail.trim().toLowerCase(), contactPhone: String(contactPhone || "").trim() || "Not provided", description: description.trim(), documentName: documentName || "", documentUrl: documentUrl || "" });
    return sendResponse(res, 201, "Application submitted successfully", { application: app });
  } catch (e) { if (e.code === 11000) return sendResponse(res, 409, "Already applied"); return sendResponse(res, 500, "Unable to submit application"); }
};
const getMyApplications = async (req, res) => {
  try {
    const apps = await Application.find({ exhibitor: req.user._id }).populate("expo", "title startDate endDate location status").sort({ createdAt: -1 });
    return sendResponse(res, 200, "Your applications fetched", { total: apps.length, applications: apps });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch applications"); }
};
const getExpoApplications = async (req, res) => {
  try {
    const { expoId } = req.params;
    if (!mongoose.isValidObjectId(expoId)) return sendResponse(res, 400, "Invalid expo ID");
    const expo = await Expo.findById(expoId);
    if (!expo) return sendResponse(res, 404, "Expo not found");
    if (!canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
    const { status } = req.query;
    const filter = { expo: expoId };
    if (status) { if (!["pending", "approved", "rejected"].includes(status)) return sendResponse(res, 400, "Invalid status"); filter.status = status; }
    const apps = await Application.find(filter).populate("exhibitor", "name email phone").sort({ createdAt: -1 });
    return sendResponse(res, 200, "Applications fetched", { total: apps.length, applications: apps });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch applications"); }
};
const reviewApplication = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const { status, adminNote } = req.body || {};
    if (!mongoose.isValidObjectId(applicationId)) return sendResponse(res, 400, "Invalid application ID");
    if (!["approved", "rejected"].includes(status)) return sendResponse(res, 400, "Status must be approved or rejected");
    const app = await Application.findById(applicationId);
    if (!app) return sendResponse(res, 404, "Application not found");
    if (app.status !== "pending") return sendResponse(res, 400, "Only pending applications can be reviewed");
    const expo = await Expo.findById(app.expo);
    if (!expo || !canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
    app.status = status;
    if (adminNote !== undefined) app.adminNote = String(adminNote).trim();
    await app.save();
    await Notification.create({ user: app.exhibitor, expo: app.expo, title: status === "approved" ? "Application Approved" : "Application Rejected", message: `Your application for ${expo.title} has been ${status}.`, type: "application" });
    return sendResponse(res, 200, `Application ${status} successfully`, { application: app });
  } catch (e) { return sendResponse(res, 500, "Unable to review application"); }
};
module.exports = { apply, getMyApplications, getExpoApplications, reviewApplication };
