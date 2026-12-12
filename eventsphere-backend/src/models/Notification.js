const mongoose = require("mongoose");
const s = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", default: null },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  message: { type: String, required: true, trim: true, maxlength: 1000 },
  type: { type: String, default: "info", trim: true },
  isRead: { type: Boolean, default: false },
}, { timestamps: true, versionKey: false });
s.index({ user: 1, isRead: 1, createdAt: -1 });
module.exports = mongoose.model("Notification", s);
