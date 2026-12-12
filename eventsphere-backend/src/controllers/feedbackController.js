const mongoose = require("mongoose");
const Feedback = require("../models/Feedback");
const Expo = require("../models/Expo");
const Registration = require("../models/Registration");
const Application = require("../models/Application");
const sendResponse = require("../utils/sendResponse");
const { canManageExpo } = require("../utils/helpers");

const submitFeedback = async (req, res) => {
  try {
    const { expoId } = req.params;
    const { type, subject, message, rating } = req.body || {};
    if (!mongoose.isValidObjectId(expoId))
      return sendResponse(res, 400, "Invalid expo ID");
    const expo = await Expo.findOne({ _id: expoId, status: "published" });
    if (!expo) return sendResponse(res, 404, "Published expo not found");
    if (!["attendee", "exhibitor"].includes(req.user.role))
      return sendResponse(
        res,
        403,
        "Only attendees and exhibitors can submit feedback",
      );
    let isParticipant = false;
    if (req.user.role === "attendee") {
      const r = await Registration.findOne({
        expo: expo._id,
        attendee: req.user._id,
        status: "registered",
      });
      isParticipant = Boolean(r);
    }
    if (req.user.role === "exhibitor") {
      const a = await Application.findOne({
        expo: expo._id,
        exhibitor: req.user._id,
        status: "approved",
      });
      isParticipant = Boolean(a);
    }
    if (!isParticipant)
      return sendResponse(
        res,
        403,
        "You must be registered or approved for this expo",
      );
    if (!["feedback", "issue"].includes(type))
      return sendResponse(res, 400, "Invalid feedback type");
    if (
      typeof subject !== "string" ||
      !subject.trim() ||
      subject.trim().length > 150
    )
      return sendResponse(res, 400, "Valid subject is required");
    if (
      typeof message !== "string" ||
      !message.trim() ||
      message.trim().length > 2000
    )
      return sendResponse(res, 400, "Valid message is required");
    if (
      rating !== undefined &&
      rating !== null &&
      (!Number.isInteger(Number(rating)) ||
        Number(rating) < 1 ||
        Number(rating) > 5)
    )
      return sendResponse(res, 400, "Rating must be between 1 and 5");
    if (type === "feedback" && rating === undefined)
      return sendResponse(res, 400, "Rating is required for feedback");

    // DUPLICATE CHECK - NAYA RULE - Sirf Expo + User dekhenge, Subject nahi dekhenge
    const already = await Feedback.findOne({
      expo: expo._id,
      user: req.user._id,
    });
    if (already)
      return sendResponse(
        res,
        409,
        "You have already submitted this feedback for this expo",
      );

    const feedback = await Feedback.create({
      expo: expo._id,
      user: req.user._id,
      type,
      subject: subject.trim(),
      message: message.trim(),
      rating: rating === undefined ? null : Number(rating),
    });
    return sendResponse(res, 201, "Feedback submitted", { feedback });
  } catch (e) {
    if (e.code === 11000)
      return sendResponse(
        res,
        409,
        "You have already submitted this feedback for this expo",
      );
    return sendResponse(res, 500, "Unable to submit feedback");
  }
};

const getExpoFeedback = async (req, res) => {
  try {
    const { expoId } = req.params;
    const { type, status } = req.query;
    if (!mongoose.isValidObjectId(expoId))
      return sendResponse(res, 400, "Invalid expo ID");
    const expo = await Expo.findById(expoId);
    if (!expo) return sendResponse(res, 404, "Expo not found");
    if (!canManageExpo(req.user, expo))
      return sendResponse(res, 403, "You cannot manage this expo");
    if (type && !["feedback", "issue"].includes(type))
      return sendResponse(res, 400, "Invalid type");
    if (status && !["open", "in_review", "resolved", "closed"].includes(status))
      return sendResponse(res, 400, "Invalid status");
    const filter = { expo: expo._id };
    if (type) filter.type = type;
    if (status) filter.status = status;
    const feedback = await Feedback.find(filter)
      .populate("user", "name email role")
      .populate("reviewedBy", "name email")
      .sort({ createdAt: -1 });
    return sendResponse(res, 200, "Feedback fetched", {
      total: feedback.length,
      feedback,
    });
  } catch (e) {
    return sendResponse(res, 500, "Unable to fetch feedback");
  }
};

const updateFeedback = async (req, res) => {
  try {
    const { feedbackId } = req.params;
    const { status, adminResponse } = req.body || {};
    if (!mongoose.isValidObjectId(feedbackId))
      return sendResponse(res, 400, "Invalid feedback ID");
    if (
      status !== undefined &&
      !["open", "in_review", "resolved", "closed"].includes(status)
    )
      return sendResponse(res, 400, "Invalid status");
    if (
      adminResponse !== undefined &&
      (typeof adminResponse !== "string" || adminResponse.trim().length > 2000)
    )
      return sendResponse(res, 400, "Invalid admin response");
    if (status === undefined && adminResponse === undefined)
      return sendResponse(res, 400, "At least one field is required");
    const feedback = await Feedback.findById(feedbackId);
    if (!feedback) return sendResponse(res, 404, "Feedback not found");
    const expo = await Expo.findById(feedback.expo);
    if (!expo || !canManageExpo(req.user, expo))
      return sendResponse(res, 403, "You cannot manage this feedback");
    if (status !== undefined) feedback.status = status;
    if (adminResponse !== undefined)
      feedback.adminResponse = adminResponse.trim();
    feedback.reviewedBy = req.user._id;
    feedback.reviewedAt = new Date();
    await feedback.save();
    return sendResponse(res, 200, "Feedback updated", { feedback });
  } catch (e) {
    return sendResponse(res, 500, "Unable to update feedback");
  }
};

const getMyFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find({ user: req.user._id })
      .populate("expo", "title startDate endDate")
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 });
    return sendResponse(res, 200, "Your feedback fetched", {
      total: feedback.length,
      feedback,
    });
  } catch (e) {
    return sendResponse(res, 500, "Unable to fetch feedback");
  }
};

const getAllFeedback = async (req, res) => {
  try {
    const feedback = await Feedback.find()
      .populate("user", "name email role")
      .populate("expo", "title")
      .populate("reviewedBy", "name")
      .sort({ createdAt: -1 });
    return sendResponse(res, 200, "All feedback fetched", {
      total: feedback.length,
      feedback,
    });
  } catch (e) {
    return sendResponse(res, 500, "Unable to fetch feedback");
  }
};

module.exports = {
  submitFeedback,
  getExpoFeedback,
  getAllFeedback,
  updateFeedback,
  getMyFeedback,
};
