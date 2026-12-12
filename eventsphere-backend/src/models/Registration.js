const mongoose = require("mongoose");
const registrationSchema = new mongoose.Schema({
  expo: { type: mongoose.Schema.Types.ObjectId, ref: "Expo", required: true },
  attendee: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["registered", "cancelled"], default: "registered" },
}, { timestamps: true, versionKey: false });
registrationSchema.index({ expo: 1, attendee: 1 }, { unique: true });
module.exports = mongoose.model("Registration", registrationSchema);
