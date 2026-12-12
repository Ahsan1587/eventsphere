const mongoose = require("mongoose");
const Conversation = require("../models/Conversation");
const Message = require("../models/Message");
const Expo = require("../models/Expo");
const User = require("../models/User");
const Registration = require("../models/Registration");
const Application = require("../models/Application");
const Booth = require("../models/Booth");
const sendResponse = require("../utils/sendResponse");
const { canManageExpo } = require("../utils/helpers");
let ioRef = null;
const setIO = (io) => { ioRef = io; };
const createKey = (expoId, type, ids) => `${expoId.toString()}:${type}:${ids.map((x) => x.toString()).sort().join(":")}`;
const isExpoParticipant = async (userId, role, expoId) => {
  if (role === "attendee") { const r = await Registration.findOne({ expo: expoId, attendee: userId, status: "registered" }).select("_id"); return Boolean(r); }
  if (role === "exhibitor") { const a = await Application.findOne({ expo: expoId, exhibitor: userId, status: "approved" }).select("_id"); return Boolean(a); }
  return false;
};
const createConversation = async (req, res) => {
  try {
    const { expoId, recipientId, type } = req.body || {};
    if (!mongoose.isValidObjectId(expoId) || !mongoose.isValidObjectId(recipientId)) return sendResponse(res, 400, "Valid expo and recipient are required");
    if (!["attendee_exhibitor", "exhibitor_collaboration", "organizer_support"].includes(type)) return sendResponse(res, 400, "Invalid conversation type");
    if (req.user._id.toString() === recipientId.toString()) return sendResponse(res, 400, "You cannot chat with yourself");
    const expo = await Expo.findById(expoId);
    if (!expo || expo.status !== "published") return sendResponse(res, 404, "Published expo not found");
    const recipient = await User.findOne({ _id: recipientId, isActive: true }).select("_id name email role");
    if (!recipient) return sendResponse(res, 404, "Recipient not found");
    const senderRole = req.user.role, recipientRole = recipient.role;
    if (type === "attendee_exhibitor") {
      if (senderRole !== "attendee" || recipientRole !== "exhibitor") return sendResponse(res, 403, "Only attendee can start this with exhibitor");
      const a = await isExpoParticipant(req.user._id, "attendee", expo._id);
      const b = await isExpoParticipant(recipient._id, "exhibitor", expo._id);
      if (!a || !b) return sendResponse(res, 403, "Registration and approval required for this expo");
    }
    if (type === "exhibitor_collaboration") {
      if (senderRole !== "exhibitor" || recipientRole !== "exhibitor") return sendResponse(res, 403, "Only exhibitors can collaborate");
      const a = await isExpoParticipant(req.user._id, "exhibitor", expo._id);
      const b = await isExpoParticipant(recipient._id, "exhibitor", expo._id);
      if (!a || !b) return sendResponse(res, 403, "Both exhibitors must be approved");
      const booths = await Booth.countDocuments({ expo: expo._id, exhibitor: { $in: [req.user._id, recipient._id] }, status: "reserved" });
      if (booths !== 2) return sendResponse(res, 403, "Both exhibitors must have a reserved booth");
    }
    if (type === "organizer_support") {
      const senderIsManager = ["admin", "organizer"].includes(senderRole);
      const recipientIsManager = ["admin", "organizer"].includes(recipientRole);
      if (senderIsManager === recipientIsManager) return sendResponse(res, 403, "Support chat needs one manager and one attendee/exhibitor");
      if (senderIsManager) {
        if (!canManageExpo(req.user, expo)) return sendResponse(res, 403, "You cannot manage this expo");
        const ok = await isExpoParticipant(recipient._id, recipientRole, expo._id);
        if (!ok) return sendResponse(res, 403, "Recipient is not part of this expo");
      } else {
        const ok = await isExpoParticipant(req.user._id, senderRole, expo._id);
        if (!ok) return sendResponse(res, 403, "You must be part of this expo");
        const can = recipientRole === "admin" || (recipientRole === "organizer" && expo.createdBy.toString() === recipient._id.toString());
        if (!can) return sendResponse(res, 403, "Recipient is not organizer for this expo");
      }
    }
    const participantIds = [req.user._id, recipient._id];
    const participantKey = createKey(expo._id, type, participantIds);
    let conversation;
    try {
      conversation = await Conversation.findOneAndUpdate({ participantKey }, { $setOnInsert: { expo: expo._id, type, participants: participantIds, participantKey, createdBy: req.user._id } }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
    } catch (e) { if (e.code !== 11000) throw e; conversation = await Conversation.findOne({ participantKey }); }
    if (!conversation) return sendResponse(res, 500, "Unable to open conversation");
    await conversation.populate("participants", "name email role");
    await conversation.populate("expo", "title slug");
    return sendResponse(res, 200, "Conversation opened", { conversation });
  } catch (e) { if (e.code === 11000) return sendResponse(res, 409, "Conversation already exists"); return sendResponse(res, 500, "Messaging failed"); }
};
const getMyConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find({ participants: req.user._id, isActive: true }).populate("participants", "name email role").populate("expo", "title slug").sort({ lastMessageAt: -1 });
    return sendResponse(res, 200, "Conversations fetched", { total: conversations.length, conversations });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch conversations"); }
};
const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;
    if (!mongoose.isValidObjectId(conversationId)) return sendResponse(res, 400, "Invalid conversation ID");
    const conversation = await Conversation.findOne({ _id: conversationId, participants: req.user._id, isActive: true });
    if (!conversation) return sendResponse(res, 404, "Conversation not found");
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 30));
    const total = await Message.countDocuments({ conversation: conversation._id });
    const messages = await Message.find({ conversation: conversation._id }).populate("sender", "name role").sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);
    return sendResponse(res, 200, "Messages fetched", { conversationId: conversation._id, messages, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (e) { return sendResponse(res, 500, "Unable to fetch messages"); }
};
const sendMessage = async (req, res) => {
  try {
    const { conversationId } = req.params;
    const { text } = req.body || {};
    if (!mongoose.isValidObjectId(conversationId)) return sendResponse(res, 400, "Invalid conversation ID");
    if (typeof text !== "string" || !text.trim() || text.trim().length > 5000) return sendResponse(res, 400, "Message must be 1 to 5000 characters");
    const conversation = await Conversation.findOne({ _id: conversationId, participants: req.user._id, isActive: true });
    if (!conversation) return sendResponse(res, 404, "Conversation not found");
    const message = await Message.create({ conversation: conversation._id, sender: req.user._id, text: text.trim(), readBy: [req.user._id] });
    await message.populate("sender", "name role");
    conversation.lastMessage = text.trim(); conversation.lastMessageAt = new Date(); await conversation.save();
    if (ioRef) {
      ioRef.to(`conversation:${conversation._id}`).emit("new_message", { message });
      for (const pid of conversation.participants) ioRef.to(`user:${pid.toString()}`).emit("conversation_updated", { conversationId: conversation._id, lastMessage: conversation.lastMessage, lastMessageAt: conversation.lastMessageAt });
    }
    return sendResponse(res, 201, "Message sent", { message });
  } catch (e) { return sendResponse(res, 500, "Unable to send message"); }
};
const markRead = async (req, res) => {
  try {
    const { conversationId } = req.params;
    if (!mongoose.isValidObjectId(conversationId)) return sendResponse(res, 400, "Invalid conversation ID");
    const conversation = await Conversation.findOne({ _id: conversationId, participants: req.user._id, isActive: true });
    if (!conversation) return sendResponse(res, 404, "Conversation not found");
    const result = await Message.updateMany({ conversation: conversation._id, sender: { $ne: req.user._id }, readBy: { $ne: req.user._id } }, { $addToSet: { readBy: req.user._id } });
    if (ioRef) ioRef.to(`conversation:${conversation._id}`).emit("messages_read", { conversationId: conversation._id, userId: req.user._id });
    return sendResponse(res, 200, "Messages marked as read", { updatedCount: result.modifiedCount });
  } catch (e) { return sendResponse(res, 500, "Unable to mark as read"); }
};
module.exports = { setIO, createConversation, getMyConversations, getMessages, sendMessage, markRead };
