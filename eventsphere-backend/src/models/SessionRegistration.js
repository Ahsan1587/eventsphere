const mongoose = require("mongoose");
const s = new mongoose.Schema({
  session: { type: mongoose.Schema.Types.ObjectId, ref: "Session", required: true },
  expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
  attendee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["registered", "cancelled"], default: "registered" },
}, { timestamps: true, versionKey: false });
s.index({ session: 1, attendee: 1 }, { unique: true });
module.exports = mongoose.model("SessionRegistration", s);
