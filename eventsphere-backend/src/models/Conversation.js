const mongoose = require("mongoose");
const s = new mongoose.Schema({
  expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
  type: { type: String, enum: ["attendee_exhibitor", "exhibitor_collaboration", "organizer_support"], required: true },
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }],
  participantKey: { type: String, required: true, unique: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  lastMessage: { type: String, default: "", maxlength: 5000 },
  lastMessageAt: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true },
}, { timestamps: true, versionKey: false });
s.index({ participants: 1, lastMessageAt: -1 });
s.index({ expo: 1, type: 1 });
module.exports = mongoose.model("Conversation", s);
