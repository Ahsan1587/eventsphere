const mongoose = require("mongoose");
const s = new mongoose.Schema({
  expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
  booth: { type: mongoose.Schema.Types.ObjectId, ref: "Booth", required: true },
  attendee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  visitedAt: { type: Date, default: Date.now },
}, { timestamps: true, versionKey: false });
s.index({ expo: 1, visitedAt: -1 });
s.index({ booth: 1, visitedAt: -1 });
s.index({ attendee: 1, expo: 1 });
module.exports = mongoose.model("BoothVisit", s);
