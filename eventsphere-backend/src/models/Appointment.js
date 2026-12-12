const mongoose = require("mongoose");
const s = new mongoose.Schema({
  expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
  booth: { type: mongoose.Schema.Types.ObjectId, ref: "Booth", required: true },
  attendee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  exhibitor: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  message: { type: String, trim: true, maxlength: 1000, default: "" },
  status: { type: String, enum: ["pending", "approved", "rejected", "cancelled", "completed"], default: "pending" },
  reviewedAt: { type: Date, default: null },
}, { timestamps: true, versionKey: false });
s.index({ attendee: 1, startTime: 1 });
s.index({ exhibitor: 1, startTime: 1 });
s.index({ expo: 1, status: 1 });
module.exports = mongoose.model("Appointment", s);
