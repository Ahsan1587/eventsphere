const jwt = require("jsonwebtoken");
const mongoose = require("mongoose");
const User = require("../models/User");
const Expo = require("../models/Expo");
const Conversation = require("../models/Conversation");
const Registration = require("../models/Registration");
const Application = require("../models/Application");
const Booth = require("../models/Booth");
const { canManageExpo } = require("../utils/helpers");
const messageController = require("../controllers/messageController");
let ioInstance = null;
const emitExpoUpdate = (expoId, eventName, data = {}) => {
  try {
    if (!expoId || !mongoose.isValidObjectId(expoId)) return;
    if (typeof eventName !== "string" || !eventName.trim()) return;
    if (!ioInstance) return;
    ioInstance.to(`expo:${expoId.toString()}`).emit(eventName.trim(), { ...data, expoId: expoId.toString(), updatedAt: new Date() });
  } catch (e) { console.error("Expo Live Update Error:", e); }
};
const initSocket = (io) => {
  ioInstance = io;
  messageController.setIO(io);
  io.use(async (socket, next) => {
    try {
      let token = socket.handshake.auth?.token;
      if (typeof token !== "string" || !token.trim()) return next(new Error("Authentication token required"));
      if (token.startsWith("Bearer ")) token = token.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (!user || !user.isActive) return next(new Error("Invalid user account"));
      socket.user = user;
      next();
    } catch (e) { next(new Error("Invalid or expired socket token")); }
  });
  io.on("connection", (socket) => {
    socket.join(`user:${socket.user._id.toString()}`);
    console.log("User connected:", socket.user._id.toString());
    socket.on("join_conversation", async (conversationId, callback) => {
      try {
        if (!mongoose.isValidObjectId(conversationId)) { if (typeof callback === "function") callback({ success: false, message: "Invalid conversation ID" }); return; }
        const conv = await Conversation.findOne({ _id: conversationId, participants: socket.user._id, isActive: true }).select("_id");
        if (!conv) { if (typeof callback === "function") callback({ success: false, message: "You are not a participant" }); return; }
        socket.join(`conversation:${conv._id.toString()}`);
        if (typeof callback === "function") callback({ success: true, message: "Conversation joined" });
      } catch (e) { if (typeof callback === "function") callback({ success: false, message: "Unable to join conversation" }); }
    });
    socket.on("leave_conversation", (conversationId) => { if (mongoose.isValidObjectId(conversationId)) socket.leave(`conversation:${conversationId.toString()}`); });
    socket.on("join_expo", async (expoId) => {
      try {
        if (typeof expoId !== "string" || !mongoose.isValidObjectId(expoId)) return socket.emit("expo_join_error", { message: "Invalid expo ID" });
        const expo = await Expo.findById(expoId);
        if (!expo) return socket.emit("expo_join_error", { message: "Expo not found" });
        const user = socket.user;
        let hasAccess = false;
        if (["admin", "organizer"].includes(user.role)) hasAccess = canManageExpo(user, expo);
        else if (user.role === "attendee") { const r = await Registration.findOne({ expo: expo._id, attendee: user._id, status: "registered" }); hasAccess = Boolean(r); }
        else if (user.role === "exhibitor") { const app = await Application.findOne({ expo: expo._id, exhibitor: user._id, status: "approved" }); if (app) { const booth = await Booth.findOne({ expo: expo._id, exhibitor: user._id, status: "reserved" }); hasAccess = Boolean(booth); } }
        if (!hasAccess) return socket.emit("expo_join_error", { message: "You do not have access to this expo" });
        socket.join(`expo:${expo._id.toString()}`);
        return socket.emit("expo_joined", { message: "Joined expo updates", expoId: expo._id.toString() });
      } catch (e) { return socket.emit("expo_join_error", { message: "Unable to join expo updates" }); }
    });
    socket.on("leave_expo", (expoId) => { if (typeof expoId === "string" && mongoose.isValidObjectId(expoId)) { socket.leave(`expo:${expoId}`); socket.emit("expo_left", { message: "Left expo updates", expoId }); } });
    socket.on("disconnect", () => { console.log("User disconnected:", socket.user._id.toString()); });
  });
};
module.exports = { initSocket, emitExpoUpdate };
